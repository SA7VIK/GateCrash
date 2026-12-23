/* Gatecrash core: saved progress, XP, time tracking, sound, confetti, cloud sync */
window.GC = { subjects: [], content: {}, notes: {} };
{
const KEY = 'gatecrash.v1';
const blank = () => ({ days: {}, cards: {}, solved: {}, puzzles: {}, q: {}, boss: {}, bottle: {}, cleared: {}, rev: {}, match: {}, miss: {}, beat: {}, mastery: {}, plan: {}, examLog: [], mocks: [], tries: [], fb: {}, revMode: 'flip', pos: 'pds', mute: false, name: '', board: false, boardAt: 0 });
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

GC.answer = (q, ok) => {
  const seen = S.q[q.id];
  today().q++; if (!ok) GC.missAdd(q.id);
  if (!seen) return GC.earn(s => s.q[q.id] = { ok, first: ok, n: 1 }, ok ? 'Right on the first try' : '');
  GC.earn(s => { const r = s.q[q.id]; r.n++; if (ok) r.ok = true; }, 'Got it this time');
};

/* ---- the mistake book: miss[id] = { b: right answers in a row 0-2, d: day it is due, a: day last seen }. Three in a row and it moves to beat ---- */
GC.MREST = [1, 3, 7];
GC.missAdd = id => { if (!GC.qById(id)) return; const n = GC.dayN(); S.miss[id] = { b: 0, d: n + 1, a: n }; delete S.beat[id]; };
GC.missDue = (n = GC.dayN()) => Object.keys(S.miss).filter(id => S.miss[id].d <= n && GC.qById(id));
/* answered inside the book: right moves it on (only when it was due), wrong starts it again tomorrow. Gives 'beat', 'next' or 'again' */
GC.missTry = (id, ok) => { const n = GC.dayN(), r = S.miss[id]; if (!r) return ok ? 'next' : 'again';
  if (!ok) { S.miss[id] = { b: 0, d: n + 1, a: n }; GC.save(); return 'again'; }
  if (r.d > n) { r.a = n; GC.save(); return 'early'; }
  if (r.b + 1 >= GC.MREST.length) { GC.earn(s => { delete s.miss[id]; s.beat[id] = n; }, 'Mistake beaten'); return 'beat'; }
  r.b++; r.d = n + GC.MREST[r.b]; r.a = n; GC.save(); return 'next'; };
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

/* ---- sound ---- */
let ac;
GC.sfx = k => {
  if (S.mute) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const tune = { tap: [[520, .05]], ok: [[660, .08], [880, .14]], no: [[220, .12], [180, .16]], clunk: [[140, .07]], win: [[523, .1], [659, .1], [784, .1], [1046, .25]], splash: [[300, .05], [420, .06], [260, .08]] }[k] || [[440, .05]];
    let t = ac.currentTime;
    for (const [f, d] of tune) {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = k === 'clunk' || k === 'no' ? 'square' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(k === 'clunk' || k === 'no' ? .03 : .09, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); t += d * .85;
    }
  } catch (e) {}
};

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
GC.key = k => `<kbd class="kc" aria-hidden="true">${k}</kbd>`;
/* the rounds of a puzzle. A solved round stays on the screen, with its message, until you press Next.
   The last round counts as soon as it is solved (win.solved), and Finish shows the closing words (win) */
GC.rounds = (el, n, win, start) => { let r = 0; const foot = document.createElement('div'); foot.className = 'rd-next'; foot.hidden = true; el.after(foot);
  const go = () => { let over = false; foot.hidden = true; foot.innerHTML = ''; start(r, () => { if (over) return; over = true; const last = ++r >= n, at = Date.now();
    if (last && win.solved) win.solved(); else GC.sfx('ok');
    foot.innerHTML = `<button type="button" class="btn">${last ? 'Finish the puzzle' : 'Next round'}${GC.key('Enter')}</button>`; foot.hidden = false; const b = foot.firstChild;
    b.onclick = () => { if (Date.now() - at < 350) return; /* the tap that solved it must not also skip it */ if (last) return win(); GC.sfx('tap'); go(); const y = el.parentElement.getBoundingClientRect().top - 84; if (y < 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
    requestAnimationFrame(() => { if (!b.isConnected) return; b.focus({ preventScroll: true }); foot.scrollIntoView({ block: 'nearest', behavior: GC.calm ? 'auto' : 'smooth' }); }); }); };
  go(); };
/* Enter or Space presses the Next button, wherever you last clicked, and 1 to 9 choose an option */
{ const NEXT = '.qz-a .qz-go .btn, .rd-next .btn, .toy [data-a="next"], .won [data-go], .an-next>.btn:first-child';
  addEventListener('keydown', e => { const go = e.key === 'Enter' || e.key === ' ', t = e.target, busy = t.closest?.('button,a,input,select,textarea,summary,[contenteditable],[role=button]');
    if (go && e.repeat && t.closest?.('.qz-go,.rd-next,.won,.an-next')) return e.preventDefault(); /* a key held down is one press */
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (go && !busy) { const b = [...document.querySelectorAll(NEXT)].find(x => x.offsetParent && !x.disabled); if (b) { e.preventDefault(); b.click(); return; } const f = e.key === 'Enter' && document.querySelector('.qz form.sheet-q'); if (f && f.querySelector('.qz-go .btn')) f.requestSubmit(); return; }
    if (/^[1-9]$/.test(e.key) && (!busy || /^(radio|checkbox)$/.test(t.type))) { const o = document.querySelectorAll('.qz .opts input')[e.key - 1]; if (o && !o.disabled) { o.click(); o.focus({ preventScroll: true }); } } }); }
/* a question on the left, its explanation on the right (below it on small screens). The button stands with whichever part comes last */
GC.qzParts = (left, res, row, done) => { const go = `<div class="row qz-go">${row}</div>`, r = `<div class="res" aria-live="polite">${res}</div>`; return `<div class="qz-q">${left}${done ? '' : r + go}</div>${done ? `<div class="qz-a">${r}${go}</div>` : ''}`; };
GC.qzHint = q => q.t === 'nat' ? '' : `<span class="qz-keys">Keys: 1 to ${q.o.length} to choose, Enter to check</span>`;
/* a new question: bring all of it into view, down to its button, if the screen is tall enough */
GC.qzFit = el => { const b = el.querySelector('.qz-q .qz-go'); if (!b || !matchMedia('(min-width:1100px)').matches || el.closest('dialog')) return; const y = Math.min(b.getBoundingClientRect().bottom - innerHeight + 20, el.getBoundingClientRect().top - 84); if (y > 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
/* after an answer: move the page only as far as it takes to show the explanation and its button */
GC.qzShow = el => { const a = el.querySelector('.qz-a'); if (!a) return; a.classList.add('in'); if (el.closest('dialog')) return;
  const wide = matchMedia('(min-width:1100px)').matches, r = a.querySelector('.res').getBoundingClientRect(), y = wide ? Math.min(a.getBoundingClientRect().bottom - innerHeight + 16, el.getBoundingClientRect().top - 84) : r.top - innerHeight * .55;
  if (y > 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
GC.typing = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
/* phones: the same width as in css/style.css */
GC.two = (wide, narrow) => `<span class="wt">${wide}</span><span class="nt">${narrow}</span>`;
GC.phone = () => matchMedia('(max-width:700px)').matches;
GC.dialog = (html, btn = 'Close', then) => {
  /* only replace an earlier one of these; never other dialogs such as the plan drawer */
  GC.$('dialog.gc-dlg')?.remove();
  const d = document.createElement('dialog'); d.className = 'gc-dlg'; d.innerHTML = `<div class="dlg">${html}${btn ? `<button class="btn" data-x>${btn}</button>` : ''}<button class="x" data-x aria-label="Close">&times;</button></div>`;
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
  o.q = { ...a.q }; for (const [k, v] of Object.entries(b.q || {})) { const m = o.q[k]; o.q[k] = m ? { ok: m.ok || v.ok, first: v.first && m.first, n: Math.max(m.n, v.n) } : v; }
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
    db.collection('board').orderBy('xp', 'desc').limit(20).onSnapshot(async s => {
      const rows = s.docs.map(d => ({ id: d.id, ...d.data() })); const ps = rows.length ? await user.profiles(rows.map(r => r.id)) : {};
      GC.boardRows = rows.map(r => ({ ...r, name: (ps[r.id] && ps[r.id].name) || 'A sailor', me: r.id === id })); GC.onBoard && GC.onBoard();
    }, () => {});
  } catch (e) {}
};
}
