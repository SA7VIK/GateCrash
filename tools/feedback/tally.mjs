/* Counts every student's votes in feedback/<uid> and prints one table, worst first.
   Needs FIREBASE_SERVICE_ACCOUNT (the same secret the daily reminders use).
   On GitHub the table goes to the run's summary page; locally it prints to the terminal. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const WHY = { dc: 'hard to follow', dm: 'something is wrong', dl: 'too long', ds: 'too easy' };

/* names for each item, read from the site's own content files */
export const names = () => {
  const base = { content: {}, maps: {} }, any = () => '';
  const GC = new Proxy(base, { get: (o, k) => (k in o ? o[k] : any) });
  const ctx = vm.createContext({ GC, window: {}, console });
  const order = fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/js\/[a-z]+\.js/g) || [];
  for (const f of order) { const m = f.match(/^js\/([a-z]+)\.js$/); if (!m || ['core', 'theme', 'config', 'world'].includes(m[1])) continue;
    if (/-(theme|play)$/.test(m[1])) continue;
    try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx); } catch { /* not a content file */ } }
  const N = {};
  for (const [sid, c] of Object.entries(base.content)) for (const t of c.topics || []) {
    let plain = 0;
    t.cards.forEach((k, i) => { const key = `${t.id}:${k.n || plain}`; if (!k.n) plain++; N['learn:' + key] = `${sid} / ${t.name} / page "${strip(k.h)}"`; });
    t.worked.forEach((w, j) => N[`example:${t.id}:w${j}`] = `${sid} / ${t.name} / example ${j + 1}`);
    N['puzzle:' + t.id] = `${sid} / ${t.name} / puzzle "${strip(t.puzzle?.h || '')}"`;
    for (const q of [...(t.qs || []), ...(t.sets || []).flatMap(x => x.qs)]) N['why:' + q.id] = `${sid} / ${t.name} / explanation of ${q.id} "${strip(q.q).slice(0, 60)}"`; }
  return N;
};
const strip = s => String(s).replace(/<[^>]+>/g, '').trim();

export const tally = (docs, N = {}) => {
  const T = {};
  for (const v of docs) for (const [k, x] of Object.entries(v || {})) {
    const r = T[k] || (T[k] = { up: 0, down: 0, why: {} });
    if (x === 'u') r.up++; else if (typeof x === 'string' && x[0] === 'd') { r.down++; if (WHY[x]) r.why[x] = (r.why[x] || 0) + 1; } }
  return Object.entries(T).map(([k, r]) => ({ k, name: N[k] || k, ...r }))
    .sort((a, b) => (b.down - b.up) - (a.down - a.up) || b.down - a.down);
};

export const table = rows => ['| Item | Helpful | Not helpful | Why not |', '| --- | ---: | ---: | --- |',
  ...rows.map(r => `| ${r.name.replace(/\|/g, '/')} | ${r.up} | ${r.down} | ${Object.entries(r.why).map(([c, n]) => `${WHY[c]} ${n}`).join(', ')} |`)].join('\n');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const key = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!key) { console.log('FIREBASE_SERVICE_ACCOUNT is not set, so there is nothing to read. See tools/reminders/README.md, step 2.'); process.exit(0); }
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  initializeApp({ credential: cert(JSON.parse(key)) });
  const snap = await getFirestore().collection('feedback').get();
  const rows = tally(snap.docs.map(d => d.data().v), names());
  const out = `## Feedback from ${snap.size} student${snap.size === 1 ? '' : 's'}\n\n${rows.length ? table(rows) : 'No votes yet.'}\n`;
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
  console.log(out);
}
