/* Daily reminder: a push message at a time you pick, saying what is waiting (mistakes due, today's plan),
   and if you like, a second one at 8:30 pm on days you have not studied yet. It arrives even when Gatecrash is closed.
   Each device keeps its own reminder. The messages are sent by tools/reminders/send.mjs, which runs on GitHub every 15 minutes. */
{
const { $ } = GC, cfg = GC.config.push || {}, KEY = 'gatecrash.remind', LATE = '20:30';
const mine = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const keep = r => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) {} };
const dev = () => { const r = mine(); if (!r.dev) { r.dev = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join(''); keep(r); } return r.dev; };
const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const solo = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const can = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
/* reminders exist on this site once the public key is in config.js */
GC.remindOn = () => !!cfg.vapidKey && !window.claude?.use && GC.account?.state !== 'none';

/* the time as a slot: minutes after midnight UTC, in steps of 15 */
const slot = (hhmm, off) => { const [h, m] = hhmm.split(':').map(Number); return (((Math.round((h * 60 + m) / 15) * 15 + off) % 1440) + 1440) % 1440; };
const round = hhmm => { const [h, m] = hhmm.split(':').map(Number), t = (Math.round((h * 60 + m) / 15) * 15) % 1440; return String(t / 60 | 0).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
const nice = hhmm => { const [h, m] = hhmm.split(':').map(Number), d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); };
GC.remindLabel = () => { const r = mine(); return r.on ? `Every day at ${nice(r.at)}` : 'Off'; };

const key = s => { const p = '='.repeat((4 - s.length % 4) % 4), raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
const reg = async () => (await navigator.serviceWorker.getRegistration()) || navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready);
const subscription = async (make = true) => { const r = await reg(), old = await r.pushManager.getSubscription(); return old || (make ? r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(cfg.vapidKey) }) : null); };

/* write this device's reminder; only what the sender needs to know */
const upload = async r => { const c = GC.cloud; if (!c || !c.remind) throw new Error('out'); const s = (await subscription()).toJSON(), off = new Date().getTimezoneOffset();
  await c.remind(dev(), { uid: c.id, sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, at: r.at, slot: slot(r.at, off), late: !!r.late, lslot: slot(LATE, off), off, t: Date.now() });
  keep({ ...mine(), ...r, on: true, end: s.endpoint, off }); };
const stop = async () => { const c = GC.cloud; if (c && c.unremind) await c.unremind(dev()); const s = await subscription(false).catch(() => null); await s?.unsubscribe().catch(() => {}); keep({ ...mine(), on: false }); };

/* on sign-out the reminder goes too: it belongs to the account */
GC.remindForget = async gone => { if (!mine().on) return; try { if (!gone) await stop(); } catch (e) {} keep({ dev: mine().dev, on: false }); };

/* each visit: if the browser renewed its push address or you crossed a time zone, tell the sender */
GC.remindCheck = async () => { const r = mine(); if (!r.on || !GC.remindOn() || !can() || Notification.permission !== 'granted' || !GC.cloud?.remind) return;
  try { const s = await subscription(); if (s.endpoint !== r.end || new Date().getTimezoneOffset() !== r.off) await upload(r); } catch (e) {} };

/* ---------- the window ---------- */
let box = null, note = '', busy = false;
const why = () => {
  if (!can()) return '<p>This browser cannot show reminders. Chrome, Edge, Firefox and Samsung Internet can, and so can Safari on a Mac.</p>';
  if (apple && !solo()) return `<p>On iPhone and iPad, reminders work once Gatecrash is on your home screen.</p><ol class="rm-steps"><li>Tap the Share button in Safari.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Open Gatecrash from your home screen and come back here.</li></ol>`;
  if (GC.account.state !== 'in' || !GC.cloud) return `<p>Reminders come from your account, so they know what is waiting for you: mistakes due, and your plan for the day.</p><div class="row"><button class="btn" type="button" data-rm="sign">Sign in</button></div>`;
  if (Notification.permission === 'denied') return '<p><b>Notifications are blocked for Gatecrash in this browser.</b> Allow them in the site settings (the icon left of the address), then open this window again.</p>';
  return ''; };
const draw = () => { if (!box) return; const r = mine(), at = r.at || '07:30', block = why();
  box.innerHTML = `<h2>Daily reminder</h2>${block || `<form id="rm-form" class="rm-form">
      <label class="pl-tog"><input type="checkbox" name="on"${r.on ? ' checked' : ''}> <span>Remind me every day<small>On this device. Each phone or computer has its own.</small></span></label>
      <label class="rm-time">At <input type="time" name="at" value="${at}" required></label>
      <label class="pl-tog"><input type="checkbox" name="late"${r.late ?? true ? ' checked' : ''}> <span>And at ${nice(LATE)} if I have not studied yet that day</span></label>
      <div class="rm-eg" aria-hidden="true"><b>Time to study</b><span>10 mistakes keep your ship whole today. Your plan today: 1 h 30 min.</span></div>
      <p class="small">The reminder says what is waiting for you. Times go to the nearest quarter hour, and the reminder arrives within about 20 minutes of it.</p>
      <div class="row"><button class="btn" ${busy ? 'disabled' : ''}>Save</button><button class="btn ghost" type="button" data-rm="test" ${busy ? 'disabled' : ''}>Send a test now</button></div></form>`}`;
  if (note) { const p = document.createElement('p'); p.className = 'note'; p.setAttribute('role', 'status'); p.textContent = note; box.append(p); } };

const run = async job => { busy = true; note = ''; draw(); try { await job(); } catch (e) { note = e.message === 'out' ? 'Sign in again, then save.' : 'That did not work. Check your connection and try again.'; } busy = false; draw(); };
GC.remindDialog = () => { note = ''; const d = GC.dialog('<div id="remind"></div>', '', () => { if (box && d.contains(box)) box = null; }); box = $('#remind', d); draw();
  box.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; GC.sfx('tap');
    if (b.dataset.rm === 'sign') { d.close(); return GC.accountDialog(); }
    if (b.dataset.rm === 'test') return run(async () => { if (await Notification.requestPermission() !== 'granted') { note = 'Notifications were not allowed, so the reminder cannot show.'; return; }
      (await reg()).showNotification('Time to study', { body: 'This is a test. Your daily reminder will look like this.', icon: 'icons/icon-192.png', tag: 'gatecrash-test', data: { url: './' } }); note = 'Sent. It should be on your screen now.'; }); });
  box.addEventListener('submit', e => { e.preventDefault(); const f = e.target, want = f.on.checked, r = { at: round(f.at.value || '07:30'), late: f.late.checked };
    /* ask first, while the tap still counts as yours: browsers only show the question right after a tap */
    const ask = want ? Notification.requestPermission() : Promise.resolve('granted');
    run(async () => { if (!want) { await stop(); note = 'Reminders are off on this device.'; return; }
      if (await ask !== 'granted') { note = 'Notifications were not allowed, so reminders stay off.'; return; }
      await upload(r); note = `Saved. Your reminder comes every day at ${nice(r.at)}${r.late ? `, and at ${nice(LATE)} on days you have not studied yet` : ''}.`; GC.hud(); }); }); };
}
