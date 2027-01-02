/* Gatecrash core: saved progress, XP, time, the mistake book, cloud sync. It draws nothing: that is ui.js */
window.GC = { subjects: [], content: {}, notes: {} };
{
const KEY = 'gatecrash.v1';
const blank = () => ({ days: {}, cards: {}, solved: {}, puzzles: {}, q: {}, boss: {}, bottle: {}, cleared: {}, rev: {}, match: {}, miss: {}, beat: {}, mastery: {}, plan: {}, hp: {}, examLog: [], mocks: [], tries: [], fb: {}, chests: 0, bought: {}, wear: {}, mends: {}, jobs: {}, weak: {}, revMode: 'flip', pos: 'pds', mute: false, name: '', board: false, boardAt: 0 });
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
const QXP = { easy: 10, hard: 20, pyq: 25, formal: 30 }; /* formal: set 3, worded like the exam */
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
  { xp: 3800, name: 'Sea legend', ship: 'Dragon longship' }, { xp: 5000, name: 'Storm rider', ship: 'Flying airship' },
  /* everything on the site together gives about 87,000 XP: the last ship is for those who have done nearly all of it */
  { xp: 8000, name: 'Deep diver', ship: 'Brass submarine' }, { xp: 12000, name: 'Ice captain', ship: 'Ice breaker' },
  { xp: 17000, name: 'Lantern bearer', ship: 'Lantern junk' }, { xp: 24000, name: 'Turtle rider', ship: 'Turtle ship' },
  { xp: 33000, name: 'Whale singer', ship: 'Whale ship' }, { xp: 44000, name: 'Fire sailor', ship: 'Phoenix' },
  { xp: 58000, name: 'Star sailor', ship: 'Comet clipper' }, { xp: 75000, name: 'Legend of the Gate', ship: 'Twelve-key ark' }];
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
  if (b > a) { GC.toast('+' + (b - a) + ' XP', label); GC.chestEarned?.(a, b); }
  /* a rank-up waits until the key of a won exam has landed, so the two never cover each other */
  if (rb > ra) { S.ship = Math.max(rb, S.ship ?? 0); GC.save(); }
  if (rb > ra) setTimeout(function up() {
    const kp = document.querySelector('.kp'); if (kp && !kp.classList.contains('landed')) return setTimeout(up, 300);
    GC.sfx('win'); GC.confetti(120);
    GC.dialog(`<div class="prize">${GC.boat(rb, 220, true)}</div><h2>You are now ${/^A/.test(GC.ranks[rb].name) ? 'an' : 'a'} ${GC.ranks[rb].name}</h2><p>New ship unlocked: the ${GC.ranks[rb].ship}. It is already waiting for you on the map.</p>`, 'Take the wheel');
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
  today().q++; GC.jobTried?.(q.id);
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
  today().q++; GC.jobTried?.(q.id); if (!ok) GC.missAdd(q.id); else if (s.miss[q.id]) missStep(q.id);
  const x = s.q[q.id]; if (!x) s.q[q.id] = { ok, first: ok, n: 1 }; else { x.n++; x.ok = x.ok || (ok && x.s !== n); }
  if (!ok) s.q[q.id].s = n; /* the marked paper shows every solution */ });

/* ---- the mistake book: miss[id] = { b: right answers in a row 0-2, d: day it is due, a: day last seen, w: why it is here }. Three in a row and it moves to beat.
   w: none = wrong answer, s = solution shown, g = guessed, l = left blank in an exam, c = solved with a clue ---- */
GC.MREST = [1, 3, 7];
GC.missAdd = (id, w) => { if (!GC.qById(id)) return; const n = GC.dayN(), due = S.miss[id]?.d <= n; S.miss[id] = { b: 0, d: n + 1, a: n, ...(w ? { w } : {}) }; delete S.beat[id]; if (due) GC.mended?.(); };
GC.missDue = (n = GC.dayN()) => Object.keys(S.miss).filter(id => S.miss[id].d <= n && GC.qById(id));
/* a right answer moves a question on, but only on the day it is due, wherever it was answered. With a clue it stays where it is */
const missStep = (id, clue) => { const n = GC.dayN(), r = S.miss[id]; r.a = n; if (r.d > n) return 'early'; let res = 'next';
  if (clue) { r.d = n + 1; res = 'clue'; } else if (r.b + 1 >= GC.MREST.length) { delete S.miss[id]; S.beat[id] = n; res = 'beat'; } else { r.b++; r.d = n + GC.MREST[r.b]; }
  GC.mended?.(); return res; };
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
  const seen = new Set(); o.mocks = [...(a.mocks || []), ...(b.mocks || [])].filter(m => !seen.has(m.at) && seen.add(m.at)).sort((x, y) => x.at - y.at).slice(-30); o.missSeeded = a.missSeeded || b.missSeeded;
  o.fb = { ...b.fb, ...a.fb }; for (const k in b.fb || {}) if (k.startsWith('flag:') && a.fb?.[k] && parseInt(b.fb[k].split('|')[1], 36) > parseInt(a.fb[k].split('|')[1], 36)) o.fb[k] = b.fb[k]; /* of two flags the later one counts */
  /* the daily repair (js/repair.js) */
  o.mends = { ...b.mends, ...a.mends }; for (const [k, v] of Object.entries(b.mends || {})) o.mends[k] = Math.max(o.mends[k], v); { const f = [a.mend0, b.mend0].filter(x => x != null); if (f.length) o.mend0 = Math.min(...f); const l = Math.max(a.sailOn ?? -1, b.sailOn ?? -1); if (l >= 0) o.sailOn = l; if ((b.mend?.d ?? -1) > (a.mend?.d ?? -1)) o.mend = b.mend; }
  /* the daily jobs (js/jobs.js) */
  o.jobs = { ...b.jobs, ...a.jobs }; for (const [k, v] of Object.entries(b.jobs || {})) o.jobs[k] |= v; o.weak = { ...b.weak, ...a.weak }; for (const [k, v] of Object.entries(b.weak || {})) o.weak[k] = Math.max(o.weak[k], v);
  { const x = a.job, y = b.job; if (y && (!x || y.d > x.d)) o.job = y; else if (x && y && x.d === y.d) o.job = { ...x, t: x.t || y.t, f: { ...y.f, ...x.f }, w: { ...(x.t && y.t !== x.t ? {} : y.w), ...x.w } }; }
  /* the harbour: chests are opened in order, so the larger number holds both. Of two sets of clothes the newer one counts */
  o.chests = Math.max(a.chests || 0, b.chests || 0); o.bought = { ...b.bought, ...a.bought }; o.wear = { ...((b.wear?.at || 0) > (a.wear?.at || 0) ? b.wear : a.wear) }; o.ship = Math.max(a.ship ?? -1, b.ship ?? -1); if (o.ship < 0) delete o.ship;
  o.match = { ...b.match, ...a.match }; for (const [k, v] of Object.entries(b.match || {})) o.match[k] = Math.min(v, o.match[k]);
  o.mastery = { ...a.mastery }; for (const [k, v] of Object.entries(b.mastery || {})) { const m = o.mastery[k] || {}, g = [m.gold, v.gold].filter(Boolean); o.mastery[k] = { gold: g.length ? Math.min(...g) : 0, best: Math.max(m.best ?? 0, v.best ?? 0), last: Math.max(m.last ?? -1, v.last ?? -1) }; if (o.mastery[k].last < 0) delete o.mastery[k].last; }
  { const x = a.plan || {}, y = b.plan || {}, w = (y.at || 0) > (x.at || 0) ? y : x; o.plan = { ...w, ticks: { ...y.ticks, ...x.ticks }, pass: [x.pass, y.pass].filter(Boolean).sort((p, q) => q.n - p.n || q.from - p.from)[0] }; if (!o.plan.pass) delete o.plan.pass; }
  { const seen = new Set(); o.examLog = [...(a.examLog || []), ...(b.examLog || [])].filter(e => !seen.has(e.id + e.at) && seen.add(e.id + e.at)).sort((p, q) => p.at - q.at).slice(-300); }
  { const seen = new Set(); o.tries = [...(a.tries || []), ...(b.tries || [])].filter(t => !seen.has(t.at) && seen.add(t.at)).sort((p, q) => p.at - q.at).slice(-120); }
  { const seen = new Set(); o.pyqDone = [...(a.pyqDone || []), ...(b.pyqDone || [])].filter(d => !seen.has(d.at) && seen.add(d.at)).sort((p, q) => p.at - q.at).slice(-60); }
  /* a paper in progress. One that was handed in or thrown away must not come back from the online copy or another device */
  o.ended = { ...a.ended }; for (const [k, v] of Object.entries(b.ended || {})) o.ended[k] = Math.max(o.ended[k] || 0, v);
  for (const k of ['mockRun', 'pyqRun']) { const live = r => r && !((r.at || 0) < (o.ended[k] || 0)) && !(k === 'pyqRun' && o.pyqDone.some(d => d.id === r.id && d.at > (r.at || 0))); o[k] = [a[k], b[k]].find(live); if (!o[k]) delete o[k]; }
  { const m = new Map(); for (const d of [...(a.omDone || []), ...(b.omDone || [])]) if (!m.has(d.at) || (d.up || 0) > (m.get(d.at).up || 0)) m.set(d.at, d); if (m.size) o.omDone = [...m.values()].sort((p, q) => p.at - q.at).slice(-40);
    const r = (b.omRun?.at || 0) > (a.omRun?.at || 0) ? b.omRun : a.omRun; if (r) o.omRun = r; }
  o.exam = { ...b.exam, ...a.exam, ready: { ...b.exam?.ready, ...a.exam?.ready } };
  o.name = a.name || b.name || ''; const t = (b.boardAt || 0) > (a.boardAt || 0) ? b : a; o.board = !!t.board; o.boardAt = t.boardAt || 0;
  if (!a.boardAt && !b.boardAt) o.board = !!(a.board || b.board);
  return o;
};
GC.merge = merge; GC.blank = blank;
/* a paper leaves the desk, handed in or thrown away: mockRun, pyqRun or drillRun */
GC.endRun = (k, s = S) => { delete s[k]; s.ended = { ...s.ended, [k]: Date.now() }; };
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
    if (S.board) { const s = GC.stats(); await c.post({ name: (S.name || 'A sailor').slice(0, 24), xp: Math.min(99999, GC.xp()), solved: s.solved, secs: Math.round(s.secs), cleared: s.cleared }); }
    c.savedAt = Date.now();
  } catch (e) { dirty = true; ok = false; }
  c.failed = !ok; writing = false; return ok;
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
