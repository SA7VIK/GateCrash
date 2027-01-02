/* Feedback on lesson pages, worked examples and puzzles: helpful or not, and if not, why. Below it: the flag on a question.
   Votes live in the progress (s.fb) and, for a signed-in student, in feedback/<uid>, which only
   the site's owner reads (Firebase console, or the "Feedback tally" workflow in tools/feedback). */
{
const { esc } = GC;
const WHY = { dc: 'Hard to follow', dm: 'Something is wrong', dt: 'Too short', dl: 'Too long', ds: 'Too easy' };
const reasons = what => ['dc', 'dm', ...(/explanation|example/.test(what) ? ['dt', 'dl'] : ['dl', 'ds'])];
const UP = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 10v10H4V10zM7 10l4-7c1.6 0 2.6 1.2 2.2 2.8L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const DOWN = UP.replace('<svg ', '<svg style="transform:rotate(180deg)" ');
const vote = k => (GC.state().fb || {})[k];

/* what: 'page', 'example', 'puzzle' or 'explanation', so the question reads naturally. Yes and No never move.
   After Yes, or after a reason, one line says what was saved, and "Change" opens the question again (open).
   Under a solution "No" puts up a flag: one window for everything that can be wrong with a question */
const tick = '<path d="M5 12.5l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>';
const said = (icon, t, more) => `<p class="fb-ok" role="status"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${icon}</svg><span>${t}</span></p><button type="button" class="linky" ${more}>Change</button></div>`;
GC.fbBar = (key, what = 'page', open) => { const v = vote(key), down = v && v[0] === 'd', id = what === 'explanation' && key.slice(4), f = id && GC.flagOf(id), head = `<div class="fb" data-fb="${esc(key)}" role="group" aria-label="Feedback on this ${what}">`;
  if (f) return head + said(PENNANT, `Flagged: ${f.c.length ? f.c.map(c => FLAG[c][1]).join(', ') : 'see your note'}.`, `data-flag="${esc(id)}" data-full`);
  if (v && v !== 'd' && !open) return head + said(tick, `Saved: ${down ? (WHY[v] || 'it did not help').toLowerCase() : 'it helped'}. Thank you.`, 'data-fb-open');
  return `${head}<span class="fb-q">Did this ${what} help?</span><span class="fb-two"><button type="button" class="fb-b" data-v="u" aria-pressed="${v === 'u'}" aria-label="Yes, it helped">${UP}<span>Yes</span></button><button type="button" class="fb-b" ${id ? `data-flag="${esc(id)}" data-full aria-haspopup="dialog"` : 'data-v="d"'} aria-pressed="${!!down}" aria-label="No, it did not help">${DOWN}<span>No</span></button></span>
    ${down && !id ? `<div class="fb-why"><p role="status">Saved. What was the problem?</p>${reasons(what).map(c => `<button type="button" class="chip" data-v="${c}" aria-pressed="${v === c}">${WHY[c]}</button>`).join('')}</div>` : ''}</div>`; };

/* online too, for a signed-in student. If that does not work now, the line says so; the next sign-in sends all votes again */
let timer = 0;
const later = () => document.querySelectorAll('.fb-ok span').forEach(e => { if (!/online/.test(e.textContent)) e.textContent += ' It goes online later.'; });
const send = () => { clearTimeout(timer); timer = setTimeout(() => { const c = GC.cloud, fb = GC.state().fb; if (c && c.ready && c.feedback && fb) Promise.race([c.feedback(fb), new Promise((_, no) => setTimeout(no, 9000))]).catch(later); }, 1500); };
GC.fbSend = send;

addEventListener('click', e => { const b = e.target.closest('.fb [data-v], .fb [data-fb-open]'); if (!b) return;
  const box = b.closest('.fb'), key = box.dataset.fb, what = box.getAttribute('aria-label').replace('Feedback on this ', ''), open = 'fbOpen' in b.dataset, s = GC.state(), old = (s.fb || {})[key];
  if (!open) { let v = b.dataset.v; if (v === old || (v === 'd' && old && old[0] === 'd')) v = null; /* a second press takes the vote back */
    s.fb = s.fb || {}; if (v) s.fb[key] = v; else delete s.fb[key]; GC.save(); send(); }
  GC.sfx && GC.sfx('tap');
  const t = document.createElement('div'); t.innerHTML = GC.fbBar(key, what, open); const n = t.firstElementChild; box.replaceWith(n);
  (n.querySelector(open ? '[aria-pressed=true]' : `[data-v="${b.dataset.v}"]`) || n.querySelector('[data-fb-open]') || n.querySelector('[data-v]')).focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); });

/* ---------- a flag on a question: something in it, its answer or its solution is not right ----------
   s.fb['flag:' + question id] = 'reasons|minutes since 2027|note'. A flag that was taken down keeps its time ('|time|'), so that it does not come back from another device (js/core.js merges by this time).
   It travels with the votes, so the same private record holds it, and tools/feedback counts it */
const FLAG = { q: ['The question is hard to follow', 'the question is hard to follow'], w: ['The question has a mistake', 'the question has a mistake'], a: ['The answer is wrong', 'the answer is wrong'],
  e: ['The solution explains too little', 'the solution explains too little'], h: ['The solution is hard to follow', 'the solution is hard to follow'] };
const PENNANT = '<path d="M6 21.500V3.200" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><path d="M6 4l13.500 4.800L6 13.600z" class="fl-p" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>', NOTE = 300, T0 = Date.UTC(2027, 0, 1);
GC.flagOf = id => { const v = vote('flag:' + id); if (!v) return null; const [c, t, ...n] = v.split('|'), L = [...c].filter(x => FLAG[x]), note = n.join('|'); return L.length || note ? { c: L, note, at: T0 + parseInt(t, 36) * 6e4 } : null; };
GC.flagged = () => Object.keys(GC.state().fb || {}).filter(k => k.startsWith('flag:')).map(k => ({ id: k.slice(5), ...GC.flagOf(k.slice(5)) })).filter(f => f.at && GC.qById(f.id)).sort((a, b) => b.at - a.at);
const put = (id, c, note) => { const s = GC.state(); s.fb = s.fb || {}; s.fb['flag:' + id] = `${c}|${Math.max(0, Math.round((Date.now() - T0) / 6e4)).toString(36)}|${note}`; GC.save(); send(); show(id); };
/* the pennant in the line of the marks. full: the solution is on the screen, so it can be flagged as well */
const name = on => on ? 'You flagged this question. Change or take down the flag' : 'Flag this question: something is wrong or unclear';
GC.flagBtn = (q, full) => { const on = !!GC.flagOf(q.id); return `<button type="button" class="fl-b" data-flag="${esc(q.id)}"${full ? ' data-full' : ''} aria-haspopup="dialog" aria-pressed="${on}" aria-label="${name(on)}" title="${on ? 'Flagged' : 'Flag this question'}"><svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true">${PENNANT}</svg></button>`; };
/* what stands on the page follows at once, without drawing the question again */
const show = id => { const on = !!GC.flagOf(id); document.querySelectorAll(`.fl-b[data-flag="${CSS.escape(id)}"]`).forEach(b => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', name(on)); b.title = on ? 'Flagged' : 'Flag this question'; });
  document.querySelectorAll(`.fb[data-fb="${CSS.escape('why:' + id)}"]`).forEach(b => { const t = document.createElement('div'); t.innerHTML = GC.fbBar('why:' + id, 'explanation'); b.replaceWith(t.firstElementChild); }); };
const online = () => !!(GC.cloud && GC.cloud.ready), goes = () => online() ? 'It is saved in your list and goes to the people who run Gatecrash. Nobody else sees it.' : GC.account?.state === 'none' ? 'It is saved in your list, on this device.' : 'It is saved in your list, on this device. Once you sign in, it also goes to the people who run Gatecrash.';
GC.flagAsk = (id, full) => { const f = GC.flagOf(id), on = new Set(f?.c), L = Object.keys(FLAG).filter(c => full || 'qw'.includes(c) || on.has(c));
  const d = GC.dialog(`<h2>Flag this question</h2><p>What is wrong? Choose all that fit.</p><div class="fl-why" role="group" aria-label="What is wrong">${L.map(c => `<button type="button" class="chip" data-c="${c}" aria-pressed="${on.has(c)}">${FLAG[c][0]}</button>`).join('')}</div>
    <label class="fl-note">Tell more, if you like<textarea rows="3" maxlength="${NOTE}" placeholder="For example: option B is right as well, because …"></textarea></label><p class="nudge fl-say" role="alert" hidden>Choose what is wrong, or write a few words.</p><p class="fl-to">${goes()}</p>
    <div class="row fl-go"><button type="button" class="btn" data-save>Save the flag</button>${f ? '<button type="button" class="btn ghost" data-off>Take the flag down</button>' : ''}</div>`, '', null, true);
  d.classList.add('fl-dlg'); const t = d.querySelector('textarea'), say = d.querySelector('.fl-say'); t.value = f?.note || '';
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.c) { const k = b.dataset.c; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); say.hidden = true; GC.sfx('tap'); }
    else if ('save' in b.dataset) { const note = t.value.replace(/\s+/g, ' ').trim().slice(0, NOTE); if (!on.size && !note) { say.hidden = false; return; } put(id, Object.keys(FLAG).filter(k => on.has(k)).join(''), note); d.close(); GC.sfx('clunk'); GC.toast(f ? 'Flag changed' : 'Flag is up', 'Your menu has the list of your flags'); }
    else if ('off' in b.dataset) { put(id, '', ''); d.close(); GC.sfx('tap'); GC.toast('Flag taken down'); } }); };
addEventListener('click', e => { const b = e.target.closest('[data-flag]'); if (!b) return; e.preventDefault(); GC.sfx('tap'); GC.flagAsk(b.dataset.flag, 'full' in b.dataset); });

/* all flags in one list: open the question, take the flag down, or copy the list to send it to somebody */
const plain = h => { const t = document.createElement('template'); t.innerHTML = String(h).replace(/<(svg|table|pre)[\s\S]*?<\/\1>/g, ' ').replace(/<\/(p|li|td|th|tr|pre|div)>|<br>/g, ' '); return t.content.textContent.replace(/\s+/g, ' ').trim(); };
const where = id => { const H = GC.qHome(id); return H ? `${H.s.name}, ${H.t ? H.t.name : 'island exam'}` : ''; };
GC.flagText = () => { const L = GC.flagged(); return `Gatecrash: ${L.length} flagged question${L.length === 1 ? '' : 's'}\n\n` + L.map((f, i) => `${i + 1}. ${f.id} (${where(f.id)})\n   ${[...f.c.map(c => FLAG[c][0] + '.'), f.note && `Note: ${f.note}`].filter(Boolean).join('\n   ')}`).join('\n\n') + '\n'; };
GC.openFlagged = id => { const H = GC.qHome(id), q = GC.qById(id); if (!H?.t) return GC.startSet([q], 'A flagged question'); const sets = [H.t.qs, ...(H.t.sets || []).map(s => s.qs)], k = Math.max(0, sets.findIndex(s => s.includes(q))); GC._flag = [H.t.id, k, sets[k].indexOf(q)]; if (location.hash === '#' + H.t.id) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = H.t.id; };
GC.flagList = () => { const d = GC.dialog('<h2>Flagged questions</h2><div class="fl-body"></div>', ''); d.classList.add('fl-dlg', 'wide'); const box = d.querySelector('.fl-body');
  const draw = () => { const L = GC.flagged(); box.innerHTML = L.length ? `<p>${L.length === 1 ? 'One flag is' : `${L.length} flags are`} up. ${online() ? 'The people who run Gatecrash can read them.' : 'They are saved on this device.'} Copy the list to send it to somebody yourself.</p><ol class="fl-list rolls">${L.map(f => `<li><button type="button" class="fl-open" data-open="${esc(f.id)}"><b>${esc(where(f.id))}</b><span>${esc(plain(GC.qById(f.id).q).slice(0, 110))}</span></button><p>${esc(f.c.map(c => FLAG[c][0]).join('. '))}${f.c.length ? '.' : ''}${f.note ? ` <q>${esc(f.note)}</q>` : ''}</p><button type="button" class="linky" data-down="${esc(f.id)}" aria-label="Take this flag down">Take down</button></li>`).join('')}</ol><div class="row fl-go"><button type="button" class="btn" data-copy>Copy the list</button></div>`
    : '<p>No flags are up. The small pennant above a question puts one up.</p>'; GC.watchPanes(box); };
  draw(); d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.open) { d.close(); GC.sfx('tap'); GC.openFlagged(b.dataset.open); }
    else if (b.dataset.down) { put(b.dataset.down, '', ''); GC.sfx('tap'); draw(); (d.querySelector('.fl-open') || d.querySelector('.x')).focus(); }
    else if ('copy' in b.dataset) { const t = GC.flagText(), ok = () => GC.toast('Copied', 'Paste it into a message'); (navigator.clipboard?.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(ok, () => { const a = document.createElement('textarea'); a.value = t; d.append(a); a.select(); const did = document.execCommand('copy'); a.remove(); did ? ok() : GC.toast('Copying is not allowed here'); }); } }); };
}
