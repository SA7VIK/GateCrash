/* What a reminder says, worked out from the person's saved progress. No network here, so it can be tested on its own. */
export const DAY = 864e5;

/* the person's own day number and date, from their time zone offset (minutes, as getTimezoneOffset gives it) */
export const dayN = (now, off) => Math.floor((now - off * 60000) / DAY);
export const dayKey = (now, off) => new Date(now - off * 60000).toISOString().slice(0, 10);

/* the slots due in this run: this quarter hour and the three before it, so a late run still catches them */
export const slotsDue = now => { const m = Math.floor((now % DAY) / 60000), base = m - (m % 15); return [0, 1, 2, 3].map(i => (((base - 15 * i) % 1440) + 1440) % 1440); };
/* when a slot happened, the most recent time not after now */
export const slotTime = (now, slot) => { const t = Math.floor(now / DAY) * DAY + slot * 60000; return t > now ? t - DAY : t; };

const fmt = m => { m = Math.round(m); if (m < 60) return m + ' min'; const h = (m / 60) | 0, r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* kind: 'daily' at the time picked, 'late' at 8:30 pm. Returns null when there is nothing worth saying. */
export const compose = (S, kind, now, off) => {
  const today = dayN(now, off), secs = S?.days?.[dayKey(now, off)]?.s || 0, mins = S?.plan?.mins || 0;
  /* ten a day at most, and none once the ship is repaired: js/repair.js */
  const due = S?.mends?.[today] === 2 ? 0 : Math.min(10, Object.values(S?.miss || {}).filter(x => x && typeof x.d === 'number' && x.d <= today).length);
  const mist = due ? `${plural(due, 'mistake keeps', 'mistakes keep')} your ship whole today.` : '';
  if (kind === 'late') {
    if (secs >= 60) return null;
    return { title: 'Nothing yet today', body: `Ten minutes of revision cards still counts.${mist ? ' ' + mist : ''}`, url: './#revise-today', tag: 'gatecrash-late' };
  }
  if (mins && secs >= mins * 60 * 0.9) return null;
  const done = secs >= 60 ? ` ${fmt(secs / 60)} done so far.` : '';
  const plan = mins ? `Your plan today: ${fmt(mins)}.${done}` : `Your plan for today is ready.${done}`;
  return { title: secs >= 60 ? 'Keep going today' : 'Time to study', body: [mist, plan].filter(Boolean).join(' '), url: './', tag: 'gatecrash-daily' };
};

/* only real push services, so a stored address can never point the sender somewhere else */
export const pushHost = url => { try { const u = new URL(url); return u.protocol === 'https:' && /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|push\.apple\.com)$/.test(u.hostname); } catch (e) { return false; } };

/* one run: find what is due and send it. db is a Firestore (admin) handle, push(sub, json, kind) sends one message.
   Kept here, free of network code, so it can be tested with a stand-in database. */
export const run = async ({ db, push, now = Date.now(), dry = false, log = console.log }) => {
  const slots = slotsDue(now), progress = new Map(), n = { sent: 0, skipped: 0, gone: 0, failed: 0 };
  const stateOf = async uid => { if (!progress.has(uid)) { const d = await db.doc(`progress/${uid}`).get(); let S = null; try { S = d.exists ? JSON.parse(d.data().json) : null; } catch (e) {} progress.set(uid, S); } return progress.get(uid); };
  for (const [field, mark, kind] of [['slot', 'sent', 'daily'], ['lslot', 'lsent', 'late']]) {
    const snap = await db.collection('reminders').where(field, 'in', slots).get();
    for (const doc of snap.docs) {
      const r = doc.data(), today = dayN(now, r.off);
      if (kind === 'late' && !r.late) continue;
      if (r[mark] === today) continue;                                        // already went out today
      if (typeof r.t === 'number' && r.t > slotTime(now, r[field])) continue;  // set after this time had passed: starts tomorrow
      if (!r.sub || !pushHost(r.sub.endpoint)) { if (!dry) await doc.ref.delete(); n.gone++; continue; }
      const msg = compose(await stateOf(r.uid), kind, now, r.off);
      if (!msg) n.skipped++;
      else if (dry) { n.sent++; log(`[dry run] ${kind}: ${msg.title} / ${msg.body}`); }
      else { try { await push(r.sub, JSON.stringify(msg), kind); n.sent++; }
        catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await doc.ref.delete(); n.gone++; continue; } n.failed++; log(`Send failed (${e.statusCode || e.message}); it is tried again next run.`); continue; } }
      if (!dry) await doc.ref.update({ [mark]: today });
    }
  }
  log(`Slots ${slots.join(', ')} (minutes after midnight UTC): ${n.sent} sent, ${n.skipped} not needed, ${n.gone} removed, ${n.failed} failed.`);
  return n;
};
