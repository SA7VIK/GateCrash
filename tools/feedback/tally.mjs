/* Counts every student's votes in feedback/<uid> and prints one table, worst first.
   Needs FIREBASE_SERVICE_ACCOUNT (the same secret the daily reminders use).
   On GitHub the table goes to the run's summary page; locally it prints to the terminal. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/* the reasons of a flag on a question, as in js/feedback.js */
const FLAG = { q: 'question hard to follow', w: 'question has a mistake', a: 'answer wrong', e: 'solution explains too little', h: 'solution hard to follow' };
const WHY = { dc: 'hard to follow', dm: 'something is wrong', dt: 'too short', dl: 'too long', ds: 'too easy' };

/* names for each item, read from the site's own content files */
export const names = () => {
  const more = {}, keep = (t, L) => (more[t] = more[t] || []).push(...L);
  const base = { content: {}, maps: {}, sets: X => Object.entries(X).forEach(([t, L]) => L.forEach(x => Array.isArray(x) && keep(t, x))),
    hall: X => Object.entries(X).forEach(([t, L]) => keep(t, L.map(([id, , , words]) => ({ id: `${t}-${id}`, q: words })))) }, any = () => '';
  const GC = new Proxy(base, { get: (o, k) => (k in o ? o[k] : any) });
  const ctx = vm.createContext({ GC, window: {}, console });
  /* the lessons first, then the pages and question sets that were added to them */
  const order = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/js\/subjects\/[a-z]+\/(lessons|sets|hall)\.js/g) || [];
  for (const f of order) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
  const N = {};
  for (const [sid, c] of Object.entries(base.content)) for (const q of c.bossQs || []) N['why:' + q.id] = `${sid} / island exam / explanation of ${q.id} "${strip(q.q).slice(0, 60)}"`;
  for (const [sid, c] of Object.entries(base.content)) for (const t of c.topics || []) {
    let plain = 0;
    t.cards.forEach((k, i) => { const key = `${t.id}:${k.n || plain}`; if (!k.n) plain++; N['learn:' + key] = `${sid} / ${t.name} / page "${strip(k.h)}"`; });
    t.worked.forEach((w, j) => N[`example:${t.id}:w${j}`] = `${sid} / ${t.name} / example ${j + 1}`);
    N['puzzle:' + t.id] = `${sid} / ${t.name} / puzzle "${strip(t.puzzle?.h || '')}"`;
    for (const q of [...(t.qs || []), ...(t.sets || []).flatMap(x => x.qs), ...(more[t.id] || [])].filter(q => q?.id)) N['why:' + q.id] = `${sid} / ${t.name} / explanation of ${q.id} "${strip(q.q).slice(0, 60)}"`; }
  return N;
};
const strip = s => String(s).replace(/<[^>]+>/g, '').trim();

export const tally = (docs, N = {}) => {
  const T = {};
  for (const v of docs) for (const [k, x] of Object.entries(v || {})) { if (k.startsWith('flag:')) continue;
    const r = T[k] || (T[k] = { up: 0, down: 0, why: {} });
    if (x === 'u') r.up++; else if (typeof x === 'string' && x[0] === 'd') { r.down++; if (WHY[x]) r.why[x] = (r.why[x] || 0) + 1; } }
  return Object.entries(T).map(([k, r]) => ({ k, name: N[k] || k, ...r }))
    .sort((a, b) => (b.down - b.up) - (a.down - a.up) || b.down - a.down);
};

export const table = rows => ['| Item | Helpful | Not helpful | Why not |', '| --- | ---: | ---: | --- |',
  ...rows.map(r => `| ${r.name.replace(/\|/g, '/')} | ${r.up} | ${r.down} | ${Object.entries(r.why).map(([c, n]) => `${WHY[c]} ${n}`).join(', ')} |`)].join('\n');

/* the flags: 'flag:<question>' -> 'reasons|time|note'. Without reasons and note it was taken down */
export const flags = (docs, N = {}) => {
  const T = {};
  for (const v of docs) for (const [k, x] of Object.entries(v || {})) { if (!k.startsWith('flag:') || typeof x !== 'string') continue;
    const [c, , ...n] = x.split('|'), note = n.join('|').slice(0, 300), why = [...c].filter(y => FLAG[y]); if (!why.length && !note) continue;
    const id = k.slice(5), r = T[id] || (T[id] = { id, name: (N['why:' + id] || id).replace('explanation of ', ''), n: 0, why: {}, notes: [] }); r.n++; for (const y of why) r.why[y] = (r.why[y] || 0) + 1; if (note) r.notes.push(note); }
  return Object.values(T).sort((a, b) => b.n - a.n);
};
/* notes are written by students. The pages of a workflow are open to everybody, so there only their number stands */
export const flagTable = (rows, open) => ['| Question | Flags | What is wrong | Notes |', '| --- | ---: | --- | --- |',
  ...rows.map(r => `| ${r.name.replace(/\|/g, '/')} | ${r.n} | ${Object.entries(r.why).map(([c, n]) => `${FLAG[c]} ${n}`).join(', ')} | ${open ? r.notes.map(x => `“${x.replace(/[|\n]/g, ' ')}”`).join(' ') : r.notes.length || ''} |`)].join('\n');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!key) { console.log('FIREBASE_SERVICE_ACCOUNT is not set, so there is nothing to read. See tools/reminders/README.md, step 2.'); process.exit(0); }
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  initializeApp({ credential: cert(JSON.parse(key)) });
  const snap = await getFirestore().collection('feedback').get();
  const docs = snap.docs.map(d => d.data().v), N = names(), rows = tally(docs, N), F = flags(docs, N), open = !process.env.GITHUB_ACTIONS;
  const out = `## Flagged questions\n\n${F.length ? flagTable(F, open) + (open ? '' : '\n\nThe notes themselves are in the Firebase console, or in a run on your own computer.') : 'No flags are up.'}\n\n## Feedback from ${snap.size} student${snap.size === 1 ? '' : 's'}\n\n${rows.length ? table(rows) : 'No votes yet.'}\n`;
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
  console.log(out);
}
