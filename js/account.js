/* Accounts: Google or email sign-in through Firebase, so progress follows a person to any device.
   Does nothing until config.js has Firebase settings. On claude.ai the host already knows the reader, so it stays out of the way. */
{
const { $, esc } = GC, cfg = GC.config.firebase, local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
/* state: none (no sign-in here), off (not set up yet, shown to the owner on localhost only), wait, out, in, down */
const A = GC.account = { state: window.claude?.use ? 'none' : cfg ? 'wait' : local ? 'off' : 'none', user: null };
let F, box, mode = 'in', note = '', busy = false, sure = '';

const load = () => F || (F = Promise.all(['app', 'auth', 'firestore-lite'].map(n => import(GC.config.firebaseSdk + 'firebase-' + n + '.js'))).then(([a, u, s]) => { const app = a.initializeApp(cfg); return { u, s, auth: u.getAuth(app), db: s.getFirestore(app) }; }));
const adapter = ({ s, db }, user) => { const mine = s.doc(db, 'progress', user.uid), crew = s.doc(db, 'crew', user.uid);
  return { kind: 'firebase', id: user.uid, every: 60000, load: async () => { const d = await s.getDoc(mine); return d.exists() ? d.data().json : null; },
    sync: f => s.runTransaction(db, async t => { const d = await t.get(mine); t.set(mine, { json: f(d.exists() ? d.data().json : null), at: Date.now() }); }),
    post: r => s.setDoc(crew, r), leave: () => s.deleteDoc(crew),
    /* daily reminders: one record per device, named <uid>-<device> */
    feedback: v => s.setDoc(s.doc(db, 'feedback', user.uid), { v, at: Date.now() }),
    remind: (dev, r) => s.setDoc(s.doc(db, 'reminders', user.uid + '-' + dev), r, { merge: true }), unremind: dev => s.deleteDoc(s.doc(db, 'reminders', user.uid + '-' + dev)),
    wipe: async () => { for (const d of (await s.getDocs(s.query(s.collection(db, 'reminders'), s.where('uid', '==', user.uid)))).docs) await s.deleteDoc(d.ref); await s.deleteDoc(crew); await s.deleteDoc(s.doc(db, 'feedback', user.uid)); await s.deleteDoc(mine); },
    /* one race of the leaderboard: the best 50, how many people there are, and your own line with its place when you are further back */
    rows: async key => { const list = s.collection(db, 'crew'), n = async q => { try { return (await s.getCount(q)).data().count; } catch (e) { return null; } };
      const rows = (await s.getDocs(s.query(list, s.orderBy(key, 'desc'), s.limit(50)))).docs.map(d => ({ id: d.id, ...d.data(), me: d.id === user.uid })); if (rows.length < 50) return { rows, total: rows.length };
      const total = await n(list), d = rows.some(r => r.me) ? null : await s.getDoc(crew); if (d && d.exists()) { const r = d.data(), up = await n(s.query(list, s.where(key, '>', +r[key] || 0))); if (up != null) rows.push({ id: user.uid, ...r, me: true, place: up + 1, placeOf: key }); }
      return { rows, total }; } }; };

GC.initAccount = async () => {
  if (A.state !== 'wait') return;
  try { const f = await load(); f.u.onAuthStateChanged(f.auth, async user => {
    A.user = user; if (!user) { A.state = 'out'; GC.cloud = null; GC.boards = null; asked = {}; return show(); }
    try { await GC.connect(adapter(f, user)); A.state = 'in'; note = ''; GC.remindCheck && GC.remindCheck(); /* a new email account still has to read about its confirmation link, so its window stays open */
      if (box && (user.emailVerified || user.providerData?.[0]?.providerId !== 'password')) { box.closest('dialog').close(); GC.toast('Welcome aboard', 'Your progress is saved to your account'); } }
    catch (e) { A.state = 'in'; note = ''; if (!box) GC.toast('Signed in, but not saving yet', 'Your progress is safe in this browser. Reload to try again'); /* an open window says the same itself */ }
    show(); }); }
  catch (e) { F = null; A.state = 'down'; show(); }
};
/* each race is fetched at most every five minutes */
let asked = {};
GC.loadBoard = async (now, key = 'xp') => { const c = GC.cloud; if (!c || !c.rows || (!now && Date.now() - (asked[key] || 0) < 300000)) return; if (now) asked = {}; asked[key] = Date.now();
  try { const b = await c.rows(key); if (GC.cloud !== c) return; if (now) GC.boards = {}; (GC.boards || (GC.boards = {}))[key] = b; GC.boardFail = false; } catch (e) { asked[key] = 0; GC.boardFail = true; } GC.onBoard(); };

const face = '<svg viewBox="0 0 24 24" width="22" aria-hidden="true"><circle cx="12" cy="8" r="4.500" fill="currentColor"/><path d="M3.500 21q0-7 8.500-7t8.500 7z" fill="currentColor"/></svg>';
GC.accountButton = b => { if (!b) return; b.hidden = A.state === 'none'; const on = A.state === 'in' && A.user, who = on && (A.user.displayName || A.user.email || '?'); b.className = on ? 'acc on' : 'acc'; b.setAttribute('aria-label', on ? 'My account' : 'Sign in'); if (on) b.textContent = who.trim()[0].toUpperCase(); else b.innerHTML = face + '<span>Sign in</span>'; };

const WHY = { 'popup-closed-by-user': 'The Google window was closed before you finished. Try again when you are ready.', 'cancelled-popup-request': '', 'popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.', 'invalid-credential': 'That email and password do not match. Try again, or reset your password.', 'wrong-password': 'That email and password do not match. Try again, or reset your password.', 'user-not-found': 'That email and password do not match. Try again, or reset your password.', 'email-already-in-use': 'This email already has an account. Choose “I have an account” instead.', 'invalid-email': 'That does not look like an email address. Check it once more.', 'weak-password': 'Choose a longer password, with at least 8 characters.', 'too-many-requests': 'Too many tries. Wait a few minutes, or reset your password.', 'network-request-failed': 'The internet dropped out. Check your connection and try again.', 'unauthorized-domain': 'Sign-in is not allowed from this web address yet. The site owner has to add it in Firebase.', 'operation-not-allowed': 'This way of signing in is not switched on yet. Try the other one.', 'requires-recent-login': 'For safety, sign out and sign in again, then delete the account straight away.' };
const why = e => { const k = String(e && e.code || '').replace('auth/', ''); return k in WHY ? WHY[k] : /^api-key|^invalid-api|configuration-not-found/.test(k) ? 'Sign-in is not set up correctly yet. The site owner should check the Firebase settings in js/config.js.' : 'That did not work. Try again in a minute.'; };

const out = () => `<h2>${mode === 'new' ? 'Make an account' : mode === 'reset' ? 'Reset your password' : 'Keep your voyage safe'}</h2>
  <p>${mode === 'reset' ? 'Type your email and a link to choose a new password will be sent to you.' : 'Sign in and your XP, keys and study time follow you to any phone or computer. It is free. Anything you have done here already comes with you.'}</p>
  ${mode === 'reset' ? '' : `<button class="btn google" type="button" data-g ${busy ? 'disabled' : ''}><svg viewBox="0 0 48 48" width="24" aria-hidden="true"><path fill="#4285F4" d="M45 24.500c0-1.600-.1-2.700-.4-4H24v7.400h12c-.2 1.900-1.500 4.800-4.400 6.700l6.800 5.200c4-3.800 6.600-9.300 6.600-15.300z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-6.900-5.300c-1.800 1.300-4.300 2.200-7.600 2.200-5.800 0-10.700-3.800-12.500-9.100l-7.100 5.500C8 41.100 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.500 28.500c-.5-1.400-.7-2.900-.7-4.500s.3-3.100.7-4.500l-7.100-5.500C2.900 17 2 20.400 2 24s.9 7 2.400 10z"/><path fill="#EA4335" d="M24 10.400c4.100 0 6.900 1.800 8.500 3.300l6.200-6C34.900 4.200 29.900 2 24 2 15.400 2 8 6.900 4.400 14l7.100 5.500c1.800-5.300 6.700-9.100 12.500-9.100z"/></svg>Continue with Google</button><p class="or"><span>or use your email</span></p>`}
  <form class="login"><label>Email<input type="email" name="mail" autocomplete="email" required></label>${mode === 'reset' ? '' : `<label>Password<input type="password" name="pass" minlength="${mode === 'new' ? 8 : 1}" autocomplete="${mode === 'new' ? 'new-password' : 'current-password'}" required></label>${mode === 'new' ? '<p class="small">Use at least 8 characters.</p>' : ''}`}
  <button class="btn" ${busy ? 'disabled' : ''}>${busy ? 'One moment...' : mode === 'new' ? 'Make my account' : mode === 'reset' ? 'Send me the link' : 'Sign in'}</button></form>
  <p class="row swap">${mode === 'in' ? '<button class="linky" data-m="new">I am new here</button><button class="linky" data-m="reset">I forgot my password</button>' : '<button class="linky" data-m="in">I have an account</button>'}</p>
  <p class="small">Only your email address and your progress are stored. You can delete both at any time.</p>`;
const inside = () => { const c = GC.cloud, u = A.user; return sure === 'del' ? `<h2>Delete your account?</h2><p>This removes your email, your online progress and your place on the leaderboard. It cannot be undone. The copy in this browser stays.</p><div class="row"><button class="btn red" data-del ${busy ? 'disabled' : ''}>Delete my account</button><button class="btn ghost" data-sure="">Keep it</button></div>`
  : `<h2>You are signed in</h2><p class="mail"></p><p>${c && c.failed ? 'The last save did not reach your account. It will try again by itself.' : c ? 'Your progress is saved to your account about once a minute, and when you leave the page.' : '<b>But your progress is not being saved to your account yet.</b> It is safe in this browser. Reload the page to try again.'}</p>${u.emailVerified || u.providerData?.[0]?.providerId !== 'password' ? '' : '<p class="small">A confirmation link was sent to your email. Open it, so that you can always get back in.</p>'}<div class="row"><button class="btn" data-out ${busy ? 'disabled' : ''}>${sure === 'out' ? 'Sign out anyway' : 'Sign out'}</button><button class="linky" data-sure="del">Delete my account</button></div>${c ? '<p class="small">Signing out clears your progress from this browser. It stays safe in your account.</p>' : ''}`; };
const draw = () => { if (!box) return; const st = A.state, keep = box.querySelector('[name=mail]')?.value || '';
  box.innerHTML = st === 'in' ? inside() : st === 'wait' ? '<h2>One moment</h2><p>Opening the sign-in desk...</p>' : st === 'down' ? '<h2>Sign-in cannot be reached</h2><p>Check your internet connection, then reload the page. Your progress is still saved in this browser.</p>' : (st === 'off' ? '<p class="key">Only you see this, because you are on localhost. Sign-in starts working after you add your Firebase settings to js/config.js. The README has the steps.</p>' : '') + out();
  if (note) { const p = document.createElement('p'); p.className = 'note'; p.setAttribute('role', 'alert'); p.textContent = note; const h = box.querySelector('h2'); h ? h.after(p) : box.prepend(p); const s = box.closest('.dlg'); if (s) s.scrollTop = 0; }
  const m = box.querySelector('.mail'); if (m) m.textContent = A.user.email || A.user.displayName || ''; const i = box.querySelector('[name=mail]'); if (i) i.value = keep; };
const show = () => { draw(); GC.hud(); GC.onBoard && GC.onBoard(); };
const run = async f => { if (busy) return; if (A.state === 'off') { note = 'Nothing was sent. Add your Firebase settings first.'; return draw(); } busy = true; note = ''; draw(); try { await f(await load()); } catch (e) { note = why(e); } busy = false; show(); };

GC.accountDialog = () => { note = ''; sure = ''; mode = 'in'; const d = GC.dialog('<div id="account"></div>', '', () => { box = null; }); box = $('#account', d); draw(); const s = $('.dlg', d); s.tabIndex = -1; s.focus({ preventScroll: true });
  box.onsubmit = e => { e.preventDefault(); const mail = e.target.mail.value.trim(), pass = e.target.pass?.value; run(async f => {
    if (mode === 'reset') { try { await f.u.sendPasswordResetEmail(f.auth, mail); } catch (x) { if (!/user-not-found/.test(x.code)) throw x; } mode = 'in'; note = 'If that email has an account, a link is on its way. Look in your spam folder too.'; }
    else if (mode === 'new') { const c = await f.u.createUserWithEmailAndPassword(f.auth, mail, pass); f.u.sendEmailVerification(c.user).catch(() => {}); }
    else await f.u.signInWithEmailAndPassword(f.auth, mail, pass); }); };
  box.onclick = e => { const b = e.target.closest('button'); if (!b || b.type === 'submit' && b.form) return; const s = b.dataset;
    if ('g' in s) return run(f => f.u.signInWithPopup(f.auth, new f.u.GoogleAuthProvider()));
    if ('m' in s) { mode = s.m; note = ''; return draw(); }
    if ('sure' in s) { sure = s.sure; note = ''; return draw(); }
    if ('out' in s) return run(async f => { GC.save(); if (sure !== 'out' && !(GC.cloud && await GC.pushCloud())) { sure = 'out'; note = GC.cloud ? 'Your last few minutes are not saved online yet. Check your connection and try again in a moment, or sign out and lose them.' : 'Your progress is not saved to your account. If you sign out now, what you did in this browser is lost. Reload the page and try again first.'; return; } await (GC.remindForget && GC.remindForget()); GC.forget(true); await f.u.signOut(f.auth); location.reload(); });
    if ('del' in s) return run(async f => { if (Date.now() - Date.parse(A.user.metadata.lastSignInTime) > 240000) throw { code: 'auth/requires-recent-login' }; const c = adapter(f, A.user); GC.cloud = null; await c.wipe(); GC.remindForget && GC.remindForget(true); await f.u.deleteUser(A.user); GC.forget(false); sure = ''; GC.state().board = false; note = 'Your account is gone. This browser still has its own copy of your progress.'; }); }; };
}
