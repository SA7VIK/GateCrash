/* Gatecrash core: saved progress, XP, time tracking, sound, confetti, cloud sync */
window.GC = { subjects: [], content: {}, notes: {} };
{
const KEY = 'gatecrash.v1';
const blank = () => ({ days: {}, cards: {}, solved: {}, puzzles: {}, q: {}, boss: {}, bottle: {}, cleared: {}, rev: {}, match: {}, miss: {}, beat: {}, mastery: {}, plan: {}, hp: {}, examLog: [], mocks: [], tries: [], fb: {}, revMode: 'flip', pos: 'pds', mute: false, name: '', board: false, boardAt: 0 });
let S = blank();
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

GC.state = () => S;
GC.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
GC.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
GC.day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
GC.$ = (s, r = document) => r.querySelector(s);
GC.$$ = (s, r = document) => [...r.querySelectorAll(s)];
GC.shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
GC.dur = s => { const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return h ? h + 'h ' + m + 'm' : m ? m + 'm' : (s | 0) + 's'; };

/* ---- saving ---- */
let cloudTimer, dirty = false;
GC.save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  dirty = true;
  if (GC.cloud && !cloudTimer) cloudTimer = setTimeout(() => { cloudTimer = 0; pushCloud(); }, GC.cloud.every);
};
const today = () => S.days[GC.day()] || (S.days[GC.day()] = { s: 0, q: 0 });

/* ---- XP is always worked out from what was done, so it can never drift ---- */
const QXP = { easy: 10, hard: 20, pyq: 25 };
GC.qxp = (q, first) => Math.round((QXP[q.d] || 10) * (first ? 1 : .5));
/* a topic's questions: set 1 (clears the topic) and any extra practice sets */
GC.topicQs = t => t.sets ? [...t.qs, ...t.sets.flatMap(s => s.qs)] : t.qs;
GC.allQ = () => GC._q || (GC._q = Object.values(GC.content).flatMap(c => [...c.topics.flatMap(GC.topicQs), ...c.bossQs]));
GC.xp = () => {
  let x = Object.keys(S.cards).length * 5 + Object.keys(S.solved).length * 10 + Object.keys(S.puzzles).length * 50
    + Object.keys(S.cleared).length * 40 + Object.values(S.boss).filter(b => b.won).length * 300 + Object.keys(S.bottle).length * 15 + Object.keys(S.beat).length * 15 + Object.values(S.rev).reduce((a, r) => a + (r.t || 0), 0) * 2 + (GC.starXP ? GC.starXP() : 0) + new Set((S.pyqDone || []).map(d => d.id)).size * 100;
  for (const q of GC.allQ()) { const r = S.q[q.id]; if (r && r.ok) x += GC.qxp(q, r.first); }
  return x;
};
GC.ranks = [
  { xp: 0, name: 'Stowaway', ship: 'Raft' }, { xp: 150, name: 'Deckhand', ship: 'Red dinghy' },
  { xp: 500, name: 'Navigator', ship: 'Striped sloop' }, { xp: 1100, name: 'First mate', ship: 'Twin-sail cutter' },
  { xp: 1800, name: 'Captain', ship: 'Royal galleon' }, { xp: 2600, name: 'Admiral', ship: 'Golden flagship' },
  { xp: 3800, name: 'Sea legend', ship: 'Dragon longship' }, { xp: 5000, name: 'Storm rider', ship: 'Flying airship' }];
GC.rank = (x = GC.xp()) => { let i = 0; GC.ranks.forEach((r, k) => { if (x >= r.xp) i = k; }); return i; };

GC.stats = () => {
  const q = Object.values(S.q), ok = q.filter(r => r.ok).length, first = q.filter(r => r.first).length;
  const secs = Object.values(S.days).reduce((a, d) => a + d.s, 0);
  let streak = 0; const d = new Date(), live = k => S.days[k] && (S.days[k].s >= 60 || S.days[k].q > 0);
  if (!live(GC.day(d))) d.setDate(d.getDate() - 1);
  while (live(GC.day(d))) { streak++; d.setDate(d.getDate() - 1); }
  /* a forgiving count: study days in the last seven, today included. One missed day never wipes it */
  let week = 0; const w = new Date(); for (let i = 0; i < 7; i++) { if (live(GC.day(w))) week++; w.setDate(w.getDate() - 1); }
  return { secs, todaySecs: (S.days[GC.day()] || { s: 0 }).s, solved: ok, tried: q.length, acc: q.length ? Math.round(first / q.length * 100) : null, streak, week,
    cards: Object.keys(S.cards).length, puzzles: Object.keys(S.puzzles).length, cleared: Object.keys(S.cleared).length };
};

/* one door for every reward, so rank-ups are never missed */
GC.earn = (change, label) => {
  const a = GC.xp(), ra = GC.rank(a); change(S); const b = GC.xp(), rb = GC.rank(b);
  GC.save();
  if (b > a) GC.toast('+' + (b - a) + ' XP', label);
  /* a rank-up waits until the key of a won exam has landed, so the two never cover each other */
  if (rb > ra) setTimeout(function up() {
    const kp = document.querySelector('.kp'); if (kp && !kp.classList.contains('landed')) return setTimeout(up, 300);
    GC.sfx('win'); GC.confetti(120);
    GC.dialog(`<div class="prize">${GC.boat(rb, 220)}</div><h2>You are now ${/^A/.test(GC.ranks[rb].name) ? 'an' : 'a'} ${GC.ranks[rb].name}</h2><p>New ship unlocked: the ${GC.ranks[rb].ship}. It is already waiting for you on the map.</p>`, 'Take the wheel');
  }, 700);
  GC.hud && GC.hud();
};

/* ---- time: counts only while the tab is visible and someone is really here ---- */
let lastAct = Date.now(), lastTick = Date.now(), n = 0;
for (const ev of ['pointerdown', 'pointermove', 'keydown', 'scroll']) addEventListener(ev, () => lastAct = Date.now(), { passive: true, capture: true });
setInterval(() => {
  const now = Date.now(), dt = Math.min(2, (now - lastTick) / 1000); lastTick = now;
  if (document.hidden || now - lastAct > 120000) return;
  today().s += dt;
  if (++n % 10 === 0) { GC.save(); GC.hud && GC.hud(); }
}, 1000);
addEventListener('visibilitychange', () => { if (document.hidden) { GC.save(); pushCloud(); } });

/* q[id] = { ok: solved, first: solved alone on the first try, n: tries, s: the day its solution was last shown, c: solved with a clue }.
   After a solution is shown, a right answer counts from the next day on: copying it back proves nothing.
   Gives { held, book }: held = right, but the solution was seen today; book = what the mistake book made of it */
GC.answer = (q, ok, o = {}) => {
  const n = GC.dayN(), seen = S.q[q.id], held = ok && !!seen && !seen.ok && seen.s === n; let book = null;
  today().q++;
  if (!ok) { GC.missAdd(q.id); book = 'again'; } else if (S.miss[q.id]) book = GC.missTry(q.id, true, o.clue);
  else if (o.clue) S.miss[q.id] = { b: 1, d: n + GC.MREST[1], a: n, w: 'c' };
  if (held) { seen.n++; GC.save(); return { held, book }; }
  if (!seen) GC.earn(s => { const r = s.q[q.id] = { ok, first: ok && !o.clue, n: 1 }; if (ok && o.clue) r.c = 1; }, ok ? (o.clue ? 'Right, with a clue' : 'Right on the first try') : '');
  else GC.earn(s => { const r = s.q[q.id]; r.n++; if (ok) r.ok = true; }, 'Got it this time');
  return { held, book };
};
/* an exam handed in: every answer counts as in practice. A question with 20 seconds of work and no answer goes into the book too.
   rows = [{ q, v, ok, secs }]; call it inside GC.earn, so all the XP comes in one message */
GC.handIn = (s, rows) => rows.forEach(({ q, v, ok, secs }) => { const n = GC.dayN();
  if (v == null) { if (secs >= 20 && !s.miss[q.id]) GC.missAdd(q.id, 'l'); return; }
  today().q++; if (!ok) GC.missAdd(q.id); else if (s.miss[q.id]) missStep(q.id);
  const x = s.q[q.id]; if (!x) s.q[q.id] = { ok, first: ok, n: 1 }; else { x.n++; x.ok = x.ok || (ok && x.s !== n); }
  if (!ok) s.q[q.id].s = n; /* the marked paper shows every solution */ });

/* ---- the mistake book: miss[id] = { b: right answers in a row 0-2, d: day it is due, a: day last seen, w: why it is here }. Three in a row and it moves to beat.
   w: none = wrong answer, s = solution shown, g = guessed, l = left blank in an exam, c = solved with a clue ---- */
GC.MREST = [1, 3, 7];
GC.missAdd = (id, w) => { if (!GC.qById(id)) return; const n = GC.dayN(); S.miss[id] = { b: 0, d: n + 1, a: n, ...(w ? { w } : {}) }; delete S.beat[id]; };
GC.missDue = (n = GC.dayN()) => Object.keys(S.miss).filter(id => S.miss[id].d <= n && GC.qById(id));
/* a right answer moves a question on, but only on the day it is due, wherever it was answered. With a clue it stays where it is */
const missStep = (id, clue) => { const n = GC.dayN(), r = S.miss[id]; r.a = n; if (r.d > n) return 'early'; if (clue) { r.d = n + 1; return 'clue'; }
  if (r.b + 1 >= GC.MREST.length) { delete S.miss[id]; S.beat[id] = n; return 'beat'; }
  r.b++; r.d = n + GC.MREST[r.b]; return 'next'; };
GC.missTry = (id, ok, clue) => { if (!S.miss[id]) return ok ? 'next' : 'again'; if (!ok) { GC.missAdd(id); GC.save(); return 'again'; }
  let res; GC.earn(() => { res = missStep(id, clue); }, 'Mistake beaten'); if (res === 'next' || res === 'beat') GC.heartBack && GC.heartBack(); return res; };
GC.qById = id => (GC._qi || (GC._qi = Object.fromEntries(GC.allQ().map(q => [q.id, q]))))[id];
/* the book starts with every question that went wrong on the first try before it existed */
GC.missSeed = () => { if (S.missSeeded) return; const n = GC.dayN(); for (const [id, r] of Object.entries(S.q)) if (r.first === false && !S.miss[id] && !S.beat[id] && GC.qById(id)) S.miss[id] = { b: 0, d: n, a: n }; S.missSeeded = 1; GC.save(); };

/* ---- revision cards: rev[id] = { b: box 0-5, d: day it is due, t: best box already paid in XP, a: day last seen } ---- */
GC.dayN = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5); };
GC.REST = [0, 1, 3, 7, 16, 35];
GC.rev = (id, ok) => { const n = GC.dayN(), r = S.rev[id] || (S.rev[id] = { b: 0, d: n, t: 0, a: n });
  if (!ok) { r.b = 0; r.d = n; } else if (!r.b || r.d <= n) { r.b = Math.min(5, r.b + 1); r.d = n + GC.REST[r.b]; }
  r.a = n; today().q++; GC.save(); };
GC.revDone = label => { if (Object.values(S.rev).some(r => r.b > r.t)) GC.earn(s => { for (const r of Object.values(s.rev)) r.t = Math.max(r.t, r.b); }, label); };

/* ---- sound ----
   A browser may silence an open page at any time: a call, a locked phone, a sleeping laptop, other headphones. So every sound checks that it is heard:
   a channel that is paused or interrupted is started again. One that stays silent (it does not start, or its clock stands still) is replaced, and the sound is played on the new one. */
const TUNES = { tap: [[520, .05]], ok: [[660, .08], [880, .14]], no: [[220, .12], [180, .16]], clunk: [[140, .07]], win: [[523, .1], [659, .1], [784, .1], [1046, .25]], splash: [[300, .05], [420, .06], [260, .08]] };
let ac;
const channel = () => ac && ac.state !== 'closed' ? ac : (ac = new (window.AudioContext || window.webkitAudioContext)());
const start = c => Promise.resolve(c.resume());
const sound = (k, second) => {
  const c = channel(), at = c.currentTime, asked = performance.now(); let played = false;
  const play = () => { if (played || c !== ac || c.state !== 'running' || performance.now() - asked > 900) return; played = true; let t = c.currentTime + .01; const rough = k === 'clunk' || k === 'no';
    for (const [f, d] of TUNES[k] || [[440, .05]]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = rough ? 'square' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(rough ? .03 : .09, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02); t += d * .85;
    } };
  if (c.state === 'running') play(); else start(c).then(play, () => {});
  if (!second) setTimeout(() => { if (c !== ac) return; if (c.state === 'running' && c.currentTime > at) return play();
    /* before the first click or key a page has to be silent, and a new channel would not change that */
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    ac = null; try { Promise.resolve(c.close()).catch(() => {}); } catch (e) {} try { sound(k, true); } catch (e) {} }, 220);
};
GC.sfx = k => { if (S.mute) return; try { sound(k); } catch (e) {} };
/* the channel opens with the press, a moment before the click that makes the sound, so the first short tap is not lost */
for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, e => { if (S.mute || (ev === 'pointerdown' && e.pointerType !== 'mouse')) return; try { const c = channel(); if (c.state !== 'running') start(c).catch(() => {}); } catch (x) {} }, { capture: true, passive: true });

/* ---- confetti: paper flags in the signal-flag colours ---- */
let bits = [], raf;
GC.confetti = (count = 70) => {
  if (GC.calm) return;
  const c = GC.$('#fx'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; c.style.display = 'block';
  for (let i = 0; i < count; i++) bits.push({ x: innerWidth * (.2 + Math.random() * .6), y: innerHeight * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 3, r: Math.random() * 6, s: 6 + Math.random() * 9, c: ['#FFC72C', '#E23B1E', '#1F5FBF', '#FFFFFF', '#0F7F86'][i % 5] });
  cancelAnimationFrame(raf);
  const step = () => {
    x.clearRect(0, 0, c.width, c.height);
    bits = bits.filter(b => b.y < innerHeight + 20);
    for (const b of bits) { b.vy += .32; b.x += b.vx; b.y += b.vy; b.vx *= .985; b.r += .12; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c; x.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66 * Math.abs(Math.cos(b.r * 1.7)) + 1); x.restore(); }
    if (bits.length) raf = requestAnimationFrame(step); else c.style.display = 'none';
  };
  step();
};

/* ---- toasts and dialogs ---- */
GC.toast = (big, small) => {
  const t = document.createElement('div'); t.className = 'toast'; const b = document.createElement('b'); b.textContent = big; t.append(b);
  if (small) { const s = document.createElement('span'); s.textContent = small; t.append(s); }
  const box = GC.$('#toasts'); box.append(t); while (box.children.length > 3) box.firstChild.remove();
  /* an open window (sign-in, the menu) covers everything on the page. Opened again as a popover, the message comes out on top of it */
  try { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } catch (e) { /* older browser: the message stays on the page */ }
  setTimeout(() => { t.remove(); if (!box.children.length) try { box.hidePopover(); } catch (e) { /* never opened */ } }, Math.max(2600, 1400 + (big + (small || '')).length * 55));
};
/* the minus key next to a number answer: number keyboards on iPhones have none */
GC.signKey = '<button type="button" class="pm" data-pm aria-label="Switch between plus and minus">±</button>';
addEventListener('pointerdown', e => { if (e.target.closest?.('[data-pm]')) e.preventDefault(); });
addEventListener('click', e => { const b = e.target.closest?.('[data-pm]'); if (!b) return; const i = b.parentElement.querySelector('input'), v = i.value.trim(); i.value = /^[-−]/.test(v) ? v.slice(1) : '−' + v; i.focus({ preventScroll: true }); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
/* a key you can press instead of the button it stands in (hidden where there is no keyboard) */
/* The card beside a scene follows the pointer, but not while the pointer only passes by on its way to that card. A finger opens things at once */
GC.pointAt = (A, show) => { let t; A.forEach((a, i) => { const arm = () => { clearTimeout(t); t = setTimeout(show, 70, i); };
  a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') arm(); });
  a.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && Math.abs(e.movementX) + Math.abs(e.movementY) > 5) arm(); });
  a.addEventListener('pointerleave', () => clearTimeout(t));
  a.addEventListener('focus', () => { clearTimeout(t); show(i); }); }); };
GC.key = (k, pre) => `<kbd class="kc${pre ? ' pre' : ''}" aria-hidden="true">${k}</kbd>`;
/* the rounds of a puzzle. A solved round stays on the screen, with its message, until you press Next.
   The last round counts as soon as it is solved (win.solved), and Finish shows the closing words (win) */
GC.rounds = (el, n, win, start) => { let r = 0; const pz = el.closest('.pz'), b = GC.$('[data-next]', pz), put = on => { b.innerHTML = (r + (on ? 0 : 1) >= n ? 'Finish the puzzle' : 'Next round') + GC.key('Enter'); b.disabled = !on; }; pz.dataset.rounds = n;
  const go = () => { let over = false; put(false); el.closest('.toy').style.removeProperty('--fig'); start(r, () => { if (over) return; over = true; const last = ++r >= n, at = Date.now();
    if (last && win.solved) win.solved(); else GC.sfx('ok');
    b.onclick = () => { if (Date.now() - at < 350) return; /* the tap that solved it must not also skip it */ if (last) return win(); GC.sfx('tap'); go(); const pane = el.closest('.rolls'); pane.scrollTop = 0; const y = pane.getBoundingClientRect().top - 84; if (y < 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
    put(true); requestAnimationFrame(() => { if (!b.isConnected || b.disabled) return; b.focus({ preventScroll: true }); [...el.querySelectorAll('.say')].pop()?.scrollIntoView({ block: 'nearest', behavior: GC.calm ? 'auto' : 'smooth' }); }); }); };
  go(); };
/* Enter or Space presses the Next button, wherever you last clicked. 1 to 9 or A to H choose an option, and the up and down keys walk through them */
{ const NEXT = '.qz-f.done .qz-go .btn, .wx .qz-go .btn, .pz-go [data-next], .toy [data-a="next"], .an-next>.btn:first-child', shown = x => x.offsetParent || x.closest('label')?.offsetParent;
  const pane = x => { const p = x.closest('.rolls'); return p && p.matches('.long') ? p : null; };
  /* show an option that is off the screen, but move the page no further than that takes */
  const peep = o => { const r = o.closest('.opt').getBoundingClientRect(), Q = pane(o), b = Q?.getBoundingClientRect(); if (Q) { Q.scrollBy(0, r.bottom > b.bottom - 24 ? r.bottom - b.bottom + 24 : r.top < b.top + 24 ? r.top - b.top - 24 : 0); return; } const bar = o.form?.querySelector('.qz-go,.mx-btns,.xm-btns')?.getBoundingClientRect().top ?? innerHeight, low = Math.min(innerHeight, bar) - 12, y = r.bottom > low ? r.bottom - low : r.top < 130 ? r.top - 130 : 0; if (y) scrollBy(0, y); };
  addEventListener('keydown', e => { const go = e.key === 'Enter' || e.key === ' ', t = e.target, busy = t.closest?.('button,a,input,select,textarea,summary,[contenteditable],[role=button]'), tick = /^(radio|checkbox)$/.test(t.type), retry = !!document.querySelector('.qz-f.open') && !!(t.closest?.('.qz-go') || !busy); /* retry: a wrong answer waits for the next try */
    if (go && e.repeat && t.closest?.('.qz-go,.pz-go,.an-next')) return e.preventDefault(); /* a key held down is one press */
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    /* an island, and the desk of Practice: a digit opens that thing, Enter presses the first button of the card */
    if (document.querySelector('#app>:is(.yd,.dk)') && !busy && !e.repeat) { const a = /^[1-9]$/.test(e.key) ? document.querySelectorAll(':is(.yd-scene,.dk-scene) li>a')[e.key - 1] : e.key === 'Enter' ? document.querySelector('.yd-topic .btn,.dk-act .btn') : null; if (a) { e.preventDefault(); a.click(); return; } }
    /* lesson pages: Enter goes on, the left arrow goes back. A button of a drawing keeps Enter only when Tab brought you to it */
    const pager = document.querySelector('#stage .pager'); if (pager && /^(Enter|ArrowLeft|ArrowRight)$/.test(e.key)) { const type = t.closest?.('input,select,textarea,[contenteditable]'), slide = /^(range|radio|checkbox)$/.test(type?.type);
      if (e.key === 'Enter' ? type && !slide || busy && document.documentElement.dataset.by === 'tab' : type || t.closest?.('[role=tab]')) return; e.preventDefault(); if (!e.repeat) pager.querySelector(`[data-p="${e.key === 'ArrowLeft' ? -1 : 1}"]:not(:disabled)`)?.click(); return; }
    if (/^(Arrow|Page)(Up|Down)$/.test(e.key)) { const step = /Down$/.test(e.key) ? 1 : -1, P = GC.paneFor(step), free = !busy || t.closest('.qz-go,.pz-go') || t.matches('.nat input'), move = n => { e.preventDefault(); GC.glide(P, n, true); };
      if (e.key[0] === 'P') { if (P && !/^(select|textarea)$/i.test(t.tagName)) move(step * P.clientHeight * .85); return; }
      /* after an answer the keys read on through the explanation. Before it they walk through the options */
      if (document.querySelector('.qz-f.done:not(.open)') && free && P) return move(step * 90);
      const L = [...document.querySelectorAll('.sheet-q .opts input')].filter(x => !x.disabled && shown(x)); if (!L.length) { if (P && free) move(step * 90); return; }
      if (busy && !tick && !retry) return;
      let at = L.indexOf(t); if (at < 0) { const Q = pane(L[0]), f = L[0].closest('.opt').getBoundingClientRect(), b = L[0].closest('.opts').getBoundingClientRect(); at = L.findIndex(x => x.checked);
        /* a long question: the keys move the question until its options are in sight */
        if (Q) { if (step > 0 ? f.bottom > Q.getBoundingClientRect().bottom - 8 : at < 0 && Q.scrollTop > 0) { e.preventDefault(); return GC.glide(Q, step * 90, true); } } else if (b.top < 60 || b.bottom > innerHeight - 40) return;
        if (at < 0) at = step > 0 ? -1 : L.length; }
      e.preventDefault(); const o = L[Math.max(0, Math.min(L.length - 1, at + step))]; if (o.type === 'radio' && !o.checked) o.click(); o.focus({ preventScroll: true }); return peep(o); }
    /* a number typed anywhere on a number question goes into its box. A wrong one in there is replaced */
    const box = /^[\d.−-]$/.test(e.key) && document.querySelector('.qz .nat input:not(:disabled)'); if (box && box !== t && (!busy || t.closest('.qz-go,.hp'))) { box.focus({ preventScroll: true }); if (retry) box.select(); else box.setSelectionRange(box.value.length, box.value.length); return; }
    if (e.repeat) return;
    if (go && !busy) { const b = [...document.querySelectorAll(NEXT)].find(x => x.offsetParent && !x.disabled); if (b) { e.preventDefault(); b.click(); return; } const f = e.key === 'Enter' && document.querySelector('.qz form.sheet-q'); if (f && f.querySelector('.qz-go .btn')) f.requestSubmit(); return; }
    const k = /^[1-9]$/.test(e.key) ? e.key - 1 : /^[a-h]$/i.test(e.key) ? 'abcdefgh'.indexOf(e.key.toLowerCase()) : -1;
    if (k >= 0 && (!busy || tick || retry)) { const o = document.querySelectorAll('.qz .opts input')[k]; if (o && !o.disabled) { e.preventDefault(); o.click(); o.focus({ preventScroll: true }); peep(o); } } }); }
/* the question screen. Its parts keep their places from the first look to the explanation: the question, one row of buttons that stays at the foot of the
   screen, and the side (sets and question numbers, then help or the explanation). Wide screens put the side on the right, small ones in one column */
GC.qzParts = (left, res, row, nav = '', cls = '') => `<div class="qz-side">${nav ? `<div class="qz-nav">${nav}</div>` : ''}<div class="qz-a rolls" aria-live="polite">${res ? `<div class="res">${res}</div>` : ''}</div></div><div class="qz-q rolls">${left}</div><div class="row qz-go ${cls}">${row}</div>`;
/* the first words of a question, for lists */
GC.brief = (h, n = 150) => { const d = document.createElement('div'); d.innerHTML = String(h).replace(/<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>/g, ' ').replace(/<\/(p|li|div|pre)>|<br\s*\/?>/g, ' $&'); const t = d.textContent.replace(/\s+/g, ' ').trim(); return GC.esc(t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)).replace(/[\s,.:;]+$/, '') + '…'); };
GC.qzHint = q => q.t === 'nat' ? '' : `<span class="qz-keys"><kbd>↑</kbd> <kbd>↓</kbd> to choose</span>`;
/* seen only while the explanation holds more than fits */
GC.qzMore = () => '<span class="qz-keys qz-read"><kbd>↑</kbd> <kbd>↓</kbd> to read on</span>';
/* the ring around the focused button is for the keyboard. The page also moves the focus by itself after a click, so note what the hand is on: Tab, the arrows, or the mouse */
{ const by = v => { document.documentElement.dataset.by = v; }; addEventListener('pointerdown', () => by('hand'), true); addEventListener('keydown', e => { if (e.key === 'Tab') by('tab'); else if (/^Arrow/.test(e.key) && !e.metaKey && !e.altKey && document.documentElement.dataset.by !== 'tab') by('arrow'); }, true); }
/* the desk: on a wide window the question screen and the puzzles fill the window exactly and the page never moves. Its parts (.rolls) scroll on their own, and only
   when they hold more than fits. The rules are in css/style.css under "the desk" */
const wideQ = () => matchMedia('(min-width:1100px)').matches, DESK = matchMedia('(min-width:1100px) and (min-height:460px)'), desk = () => DESK.matches;
const deskNow = () => desk() && document.querySelector('#app .qz>.qz-f:not(.end),#app .pz'), panes = r => [...r.querySelectorAll('.rolls')];
/* the drawing of a puzzle shrinks until the whole toy fits, but never below two thirds. It keeps that size for the round, with one line of text to spare, so it does not breathe */
const fitToy = p => { const toy = p.matches('.pic') && p.querySelector('.toy'); if (!toy) return; if (!desk()) return toy.style.removeProperty('--fig'); const over = p.scrollHeight - p.clientHeight; if (over <= 4) return;
  const f = [...toy.querySelectorAll('svg.fig')].sort((a, b) => b.clientHeight - a.clientHeight)[0], v = f?.viewBox.baseVal; if (!v?.width) return; const now = f.clientHeight, low = f.clientWidth * v.height / v.width * .66, full = now - over - 28, room = p.clientHeight * .8;
  const h = full >= low ? full : now > room ? Math.max(low, room) : 0; if (h && h < now - 1) toy.style.setProperty('--fig', Math.floor(h) + 'px'); };
/* .long = holds more than fits, .up and .more = there is text above or below (its edge fades out) */
const mark = p => { fitToy(p); const d = desk(), max = p.scrollHeight - p.clientHeight, long = d && max > 4; p.classList.toggle('long', long); p.classList.toggle('up', long && p.scrollTop > 4); const rest = max - p.scrollTop; p.classList.toggle('more', long && rest > 4); p.style.setProperty('--lift', Math.min(22, Math.max(6, p.scrollTop)) + 'px'); p.style.setProperty('--fade', Math.min(46, Math.max(14, rest)) + 'px'); };
const eyes = new ResizeObserver(L => { const P = new Set(L.map(e => e.target.closest('.rolls'))); requestAnimationFrame(() => P.forEach(p => p?.isConnected && mark(p))); });
GC.watchPanes = el => panes(el).forEach(p => { eyes.observe(p); [...p.children].forEach(x => eyes.observe(x)); mark(p); });
addEventListener('scroll', e => { if (e.target.matches?.('.rolls')) mark(e.target); }, { capture: true, passive: true });
/* the part that can still move this way: the explanation before the question */
GC.paneFor = step => { const r = deskNow(); return r && panes(r).find(p => p.matches('.long') && (step > 0 ? p.scrollHeight - p.clientHeight - p.scrollTop > 2 : p.scrollTop > 0)); };
let aim = 0, aimAt = 0, aimP = null;
GC.glide = (p, dy, smooth) => { const now = performance.now(); if (aimP !== p || now - aimAt > 220) aim = p.scrollTop; aimP = p; aimAt = now; aim = Math.max(0, Math.min(p.scrollHeight - p.clientHeight, aim + dy)); p.scrollTo({ top: aim, behavior: smooth && !GC.calm ? 'smooth' : 'auto' }); };
/* the wheel moves the part that has more to read, wherever the pointer rests: after "Check my answer" it rests on the button, far from the explanation */
addEventListener('wheel', e => { if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || !e.target.closest?.('#app,#hud') || document.querySelector('dialog[open]')) return; const r = deskNow(); if (!r) return;
  for (let n = e.target; n && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return; /* this part scrolls by itself */
  const p = panes(r).find(x => x.matches('.long')); if (p) GC.glide(p, e.deltaY * [1, 32, innerHeight * .8][e.deltaMode], Math.abs(e.deltaY) >= 90 && Math.abs(e.wheelDeltaY || 0) % 120 === 0); }, { passive: true });
/* a question drawn again (checked, helped, marked) keeps its place: GC.keepPane(el, true) before drawing, call what it returns after */
GC.keepPane = (el, same) => { const y = same && el.querySelector('.qz-q')?.scrollTop || 0; return () => { const q = el.querySelector('.qz-q'); if (q && y) q.scrollTop = y; }; };
/* after every drawing: where the screen starts in the window (for low windows), the fades, and the current number in sight */
GC.qzSet = el => { if (el.closest('dialog')) return; el.style.setProperty('--qt', Math.round(el.getBoundingClientRect().top) + 'px'); GC.watchPanes(el); const p = el.querySelector('.qz-nav .palette'), c = p?.querySelector('[aria-current]'); if (c && p.scrollWidth > p.clientWidth) p.scrollLeft = c.offsetLeft - p.offsetLeft - (p.clientWidth - c.offsetWidth) / 2;
  if (c && p.scrollHeight > p.clientHeight + 4) p.scrollTop += c.getBoundingClientRect().top - p.getBoundingClientRect().top - (p.clientHeight - c.offsetHeight) / 2; };
addEventListener('resize', () => { document.querySelectorAll('.qz').forEach(GC.qzSet); document.querySelectorAll('.pz').forEach(el => { el.querySelector('.toy').style.removeProperty('--fig'); GC.watchPanes(el); }); });
addEventListener('scroll', () => { if (wideQ() && !desk()) document.querySelectorAll('.qz').forEach(el => el.style.setProperty('--qt', Math.round(el.getBoundingClientRect().top) + 'px')); }, { passive: true });
/* a new question: if its last option hides behind the buttons, move the page up, but never past the top of the question. deep = something has just been added at the end, so show that */
GC.qzFit = (el, deep) => { const b = el.querySelector('.qz-q'), g = el.querySelector('.qz-go'); if (!b || !g || el.closest('dialog')) return; if (desk()) { if (deep) b.scrollTo({ top: b.scrollHeight, behavior: GC.calm ? 'auto' : 'smooth' }); return; }
  const y = Math.min(b.lastElementChild.getBoundingClientRect().bottom - g.getBoundingClientRect().top + 14, deep ? 9999 : el.getBoundingClientRect().top - (GC.phone() ? 66 : 80)); if (y > 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
/* another question on the same screen: start at its top, however far down the last one went */
GC.qzTurn = el => { if (desk()) return; const y = el.getBoundingClientRect().top - (GC.phone() ? 66 : 80); if (y < 0) scrollBy(0, y); GC.qzFit(el); };
/* help or an explanation has come: on wide screens it is in view already, and a clue moves to the top of its part. In one column, move just far enough to show where it begins */
GC.qzShow = el => { const a = el.querySelector('.qz-a'); if (!a || !a.firstChild) return; a.classList.add('in'); if (el.closest('dialog')) return;
  if (wideQ()) { const c = a.querySelector('.hp-clue'); if (c && desk()) a.scrollTop += c.getBoundingClientRect().top - a.getBoundingClientRect().top - 30; return; }
  const y = a.getBoundingClientRect().top - innerHeight * .5; if (y > 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
GC.typing = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
/* phones: the same width as in css/style.css */
GC.two = (wide, narrow) => `<span class="wt">${wide}</span><span class="nt">${narrow}</span>`;
GC.phone = () => matchMedia('(max-width:700px)').matches;
GC.dialog = (html, btn = 'Close', then) => {
  /* only replace an earlier one of these; never other dialogs such as the plan drawer */
  GC.$('dialog.gc-dlg')?.remove();
  const d = document.createElement('dialog'); d.className = 'gc-dlg'; d.innerHTML = `<div class="dlg">${html}${btn ? `<button class="btn${/class="btn[ "]/.test(html) ? ' ghost' : ''}" data-x>${btn}</button>` : ''}<button class="x" data-x aria-label="Close">&times;</button></div>`;
  document.body.append(d); d.showModal();
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); });
  d.addEventListener('close', () => { d.remove(); then && then(); });
  return d;
};

/* ---- cloud: a private online copy of progress + an opt-in crew list.
   A host plugs in an adapter { id, every, load, sync, post, leave, rows }: claude.ai below, Firebase in account.js ---- */
const merge = (a, b) => {
  const o = Object.assign(blank(), a);
  for (const k of ['cards', 'solved', 'puzzles', 'cleared', 'bottle']) o[k] = { ...b[k], ...a[k] };
  o.days = { ...a.days }; for (const [k, v] of Object.entries(b.days || {})) { const m = o.days[k] || { s: 0, q: 0 }; o.days[k] = { s: Math.max(m.s, v.s), q: Math.max(m.q, v.q) }; }
  o.q = { ...a.q }; for (const [k, v] of Object.entries(b.q || {})) { const m = o.q[k]; if (!m) { o.q[k] = v; continue; } const r = o.q[k] = { ok: m.ok || v.ok, first: v.first && m.first, n: Math.max(m.n, v.n) }; if (m.s || v.s) r.s = Math.max(m.s || 0, v.s || 0); if (m.c || v.c) r.c = 1; }
  { const x = a.hp || {}, y = b.hp || {}; o.hp = { ...(x.d === y.d ? { ...x, ...(x.d ? { u: Math.max(x.u, y.u), e: Math.max(x.e, y.e) } : {}) } : (y.d || 0) > (x.d || 0) ? y : x) }; }
  o.boss = { ...a.boss }; for (const [k, v] of Object.entries(b.boss || {})) { const m = o.boss[k] || {}; o.boss[k] = { won: !!(m.won || v.won), best: Math.max(m.best ?? -99, v.best ?? -99), at: m.at || v.at }; }
  o.rev = { ...a.rev }; for (const [k, v] of Object.entries(b.rev || {})) { const m = o.rev[k]; o.rev[k] = m ? { ...(v.a > m.a || (v.a === m.a && v.b > m.b) ? v : m), t: Math.max(m.t, v.t) } : v; }
  o.beat = { ...b.beat, ...a.beat }; o.miss = {}; for (const [k, v] of Object.entries({ ...b.miss, ...a.miss })) { const x = a.miss?.[k], y = b.miss?.[k], m = x && y ? (y.a > x.a ? y : x) : v; if (!o.beat[k]) o.miss[k] = m; }
  const seen = new Set(); o.mocks = [...(a.mocks || []), ...(b.mocks || [])].filter(m => !seen.has(m.at) && seen.add(m.at)).sort((x, y) => x.at - y.at).slice(-30); o.missSeeded = a.missSeeded || b.missSeeded; o.mockRun = a.mockRun || b.mockRun;
  o.fb = { ...b.fb, ...a.fb };
  o.match = { ...b.match, ...a.match }; for (const [k, v] of Object.entries(b.match || {})) o.match[k] = Math.min(v, o.match[k]);
  o.mastery = { ...a.mastery }; for (const [k, v] of Object.entries(b.mastery || {})) { const m = o.mastery[k] || {}, g = [m.gold, v.gold].filter(Boolean); o.mastery[k] = { gold: g.length ? Math.min(...g) : 0, best: Math.max(m.best ?? 0, v.best ?? 0), last: Math.max(m.last ?? -1, v.last ?? -1) }; if (o.mastery[k].last < 0) delete o.mastery[k].last; }
  { const x = a.plan || {}, y = b.plan || {}, w = (y.at || 0) > (x.at || 0) ? y : x; o.plan = { ...w, ticks: { ...y.ticks, ...x.ticks }, pass: [x.pass, y.pass].filter(Boolean).sort((p, q) => q.n - p.n || q.from - p.from)[0] }; if (!o.plan.pass) delete o.plan.pass; }
  { const seen = new Set(); o.examLog = [...(a.examLog || []), ...(b.examLog || [])].filter(e => !seen.has(e.id + e.at) && seen.add(e.id + e.at)).sort((p, q) => p.at - q.at).slice(-300); }
  { const seen = new Set(); o.tries = [...(a.tries || []), ...(b.tries || [])].filter(t => !seen.has(t.at) && seen.add(t.at)).sort((p, q) => p.at - q.at).slice(-120); }
  { const seen = new Set(); o.pyqDone = [...(a.pyqDone || []), ...(b.pyqDone || [])].filter(d => !seen.has(d.at) && seen.add(d.at)).sort((p, q) => p.at - q.at).slice(-60); o.pyqRun = a.pyqRun || b.pyqRun; if (!o.pyqRun) delete o.pyqRun; }
  { const m = new Map(); for (const d of [...(a.omDone || []), ...(b.omDone || [])]) if (!m.has(d.at) || (d.up || 0) > (m.get(d.at).up || 0)) m.set(d.at, d); if (m.size) o.omDone = [...m.values()].sort((p, q) => p.at - q.at).slice(-40);
    const r = (b.omRun?.at || 0) > (a.omRun?.at || 0) ? b.omRun : a.omRun; if (r) o.omRun = r; }
  o.exam = { ...b.exam, ...a.exam, ready: { ...b.exam?.ready, ...a.exam?.ready } };
  o.name = a.name || b.name || ''; const t = (b.boardAt || 0) > (a.boardAt || 0) ? b : a; o.board = !!t.board; o.boardAt = t.boardAt || 0;
  if (!a.boardAt && !b.boardAt) o.board = !!(a.board || b.board);
  return o;
};
GC.merge = merge; GC.blank = blank;
/* a copy from a file (js/backup.js) joins what is here; a paper or set in progress here stays */
GC.takeIn = d => { S = merge(S, d); GC.save(); };
const OWNER = KEY + '.owner';
let writing = false;
/* always read the online copy and merge before writing, so two open devices can never wipe each other */
async function pushCloud() {
  const c = GC.cloud; if (!c || !c.ready || writing) return false; if (!dirty) return true;
  writing = true; clearTimeout(cloudTimer); cloudTimer = 0; dirty = false; let ok = true;
  try {
    await c.sync(old => { if (old) S = merge(S, JSON.parse(old)); return JSON.stringify(S); });
    localStorage.setItem(KEY, JSON.stringify(S));
    if (S.board) { const s = GC.stats(); await c.post({ name: (S.name || 'A sailor').slice(0, 24), xp: GC.xp(), solved: s.solved, secs: Math.round(s.secs), cleared: s.cleared }); }
    c.savedAt = Date.now();
  } catch (e) { dirty = true; ok = false; }
  c.failed = !ok; writing = false; GC.onSaved && GC.onSaved(); return ok;
}
GC.pushCloud = pushCloud;
/* join this browser's progress with the account's. If the browser still holds someone else's progress, theirs is never mixed in. */
GC.connect = async c => {
  const old = await c.load(), owner = localStorage.getItem(OWNER);
  if (owner && owner !== c.id) S = blank();
  if (old) S = merge(S, JSON.parse(old));
  localStorage.setItem(OWNER, c.id); c.ready = true; GC.cloud = c; GC.save(); pushCloud(); if (Object.keys(S.fb || {}).length && GC.fbSend) GC.fbSend(); GC.hud && GC.hud(); GC.onCloud && GC.onCloud();
};
GC.forget = wipe => { GC.cloud = null; localStorage.removeItem(OWNER); if (wipe) { S = blank(); localStorage.removeItem(KEY); } };
GC.setBoard = on => { S.board = on; S.boardAt = Date.now(); GC.save(); return on ? pushCloud() : GC.cloud.leave(); };
GC.initCloud = async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/progress'), mine = db.doc('board/' + id), load = async () => { const s = await ref.get(); if (s.metadata?.fromCache) throw new Error('offline'); return s.exists ? s.data().json : null; };
    await GC.connect({ kind: 'claude', id, every: 6000, load, sync: async f => ref.set({ json: f(await load()) }), post: ({ name, ...r }) => mine.set(r), leave: () => mine.delete() });
    db.collection('board').orderBy('xp', 'desc').limit(50).onSnapshot(async s => {
      const rows = s.docs.map(d => ({ id: d.id, ...d.data() })); const ps = rows.length ? await user.profiles(rows.map(r => r.id)) : {};
      GC.boards = { xp: { rows: rows.map(r => ({ ...r, name: (ps[r.id] && ps[r.id].name) || 'A sailor', me: r.id === id })), total: rows.length < 50 ? rows.length : null } }; GC.onBoard && GC.onBoard();
    }, () => {});
  } catch (e) {}
};
}
