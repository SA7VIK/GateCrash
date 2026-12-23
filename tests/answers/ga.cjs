// Checker for the General Aptitude island: node .claude/check-ga.js [root]. Every number is worked out again here, by brute force where it can be.
const { fs, ROOT, stub } = require('./load.cjs');
const C = GC.content.ga, D = GC.gaData, J = JSON.stringify, out = [], ok = (n, c, x = '') => out.push((c ? 'ok  ' : 'BAD ') + n + ' ' + x);
const all = [...C.topics.flatMap(t => t.qs), ...C.bossQs], Q = Object.fromEntries(all.map(q => [q.id, q])), near = (a, b, t = 1e-9) => Math.abs(a - b) <= t;
const cmp = (id, v) => { const q = Q['ga-' + id]; if (!q) return ok('ga-' + id, false, 'missing'); const good = typeof v === 'number' && q.t === 'nat' ? near(q.a, v, q.tol || 1e-9) : J(q.a) === J(v); ok('ga-' + id, good, 'says ' + J(q.a) + ' worked ' + J(v)); };
const fact = n => n <= 1 ? 1 : n * fact(n - 1), C2 = (n, r) => fact(n) / fact(r) / fact(n - r);
const perms = s => s.length <= 1 ? [s] : [...new Set([...s].flatMap((c, i) => perms(s.slice(0, i) + s.slice(i + 1)).map(p => c + p)))];
const nDiv = n => { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return c; };
const lcm = (a, b) => { for (let x = Math.max(a, b); ; x++) if (x % a === 0 && x % b === 0) return x; };
const dice = f => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (f(a, b)) c++; return c; };
const cube = (n, k) => { let c = 0; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) c += ([x, y, z].filter(v => v === 0 || v === n - 1).length === k); return c; };
const clock = (h, m) => { const d = Math.abs((30 * h + m / 2) - 6 * m) % 360; return Math.min(d, 360 - d); };

/* shape of every question */
for (const q of all) {
  const bad = [];
  if (!/^ga-[a-z]+\d+$/.test(q.id)) bad.push('id');
  if (![1, 2].includes(q.m)) bad.push('marks');
  if (q.t === 'mcq' && !(Array.isArray(q.o) && q.o.length === 4 && Number.isInteger(q.a) && q.a >= 0 && q.a < 4)) bad.push('mcq');
  if (q.t === 'msq' && !(Array.isArray(q.o) && q.o.length === 4 && Array.isArray(q.a) && q.a.length >= 1)) bad.push('msq');
  if (q.t === 'nat' && typeof q.a !== 'number') bad.push('nat');
  if (q.o && new Set(q.o).size !== q.o.length) bad.push('options repeat');
  if (!q.e || !q.q) bad.push('text');
  if (bad.length) ok(q.id, false, bad.join(', '));
}
ok('ids unique', new Set(all.map(q => q.id)).size === all.length);
const m1 = all.filter(q => q.m === 1).length, m2 = all.filter(q => q.m === 2).length; ok('enough for a full mock', m1 >= 10 && m2 >= 10, `${m1} one-mark, ${m2} two-mark`);
ok('nine topics', C.topics.length === 9 && GC.sub('ga').topics.length === 9);
for (const t of C.topics) ok(t.id + ' shape', t.cards.length >= 5 && t.worked.length >= 3 && t.qs.length >= 8 && typeof GC.play[t.puzzle.play] === 'function', `${t.cards.length} pages, ${t.qs.length} questions`);

/* words: the right option is the one the rule picks */
cmp('w1', 2); cmp('w2', 1); cmp('w4', 0); cmp('w6', 1); cmp('w7', 2); cmp('w9', [1, 2]); cmp('w10', 1);
/* reading: sentence orders */
cmp('r1', Q['ga-r1'].o.indexOf('RPSQ')); cmp('r8', Q['ga-r8'].o.indexOf('RPSQ'));
/* percentages */
cmp('p1', .15 * 240); cmp('p2', Math.round((1.2 * .8 - 1) * 1000) / 10); cmp('p3', Q['ga-p3'].o.indexOf(Math.round(25 / 125 * 100) + '%'));
cmp('p4', Math.round(1200 * .75 / 1.2)); cmp('p5', 1800 * 5 / 9);
{ const a = 2 * 4, b = 3 * 4, c = 3 * 5; cmp('p6', 3500 * c / (a + b + c)); }
cmp('p7', (40 * 50 + 40) / 40); cmp('p8', Math.round(10000 * 1.1 ** 2 - 10000)); cmp('p9', 120 / (60 / 30 + 60 / 60)); cmp('p10', Math.round(1000 * 1.1 ** 3));
/* numbers */
cmp('n1', 2 ** 5 * 2 ** 3 / 2 ** 6); cmp('n2', Math.log2(64)); cmp('n3', Number((7n ** 2026n) % 10n)); cmp('n4', 36); cmp('n5', 6 * 7);
cmp('n6', nDiv(360)); cmp('n7', lcm(12, 18)); cmp('n8', 1 / (1 / 10 + 1 / 15)); cmp('n9', Q['ga-n9'].o.indexOf(String(9 * 4 / 6)));
cmp('n10', String(2n ** 100n).length); cmp('n11', 2 ** 10 % 7);
/* counting and chance */
cmp('c1', 4 * 3 * 2); cmp('c2', fact(5)); cmp('c3', C2(10, 2)); cmp('c4', perms('BANANA').length); cmp('c5', Q['ga-c5'].o.indexOf(dice((a, b) => a + b === 7) / 36 === 1 / 6 ? '1/6' : '?'));
cmp('c6', 1 - 1 / 8); cmp('c7', C2(6, 2) * C2(4, 2)); cmp('c8', 6); cmp('c9', Q['ga-c9'].o.indexOf((3 / 5 * 2 / 4) === 3 / 10 ? '3/10' : '?')); cmp('c10', 5 * 6 - (2 + 4 + 6 + 8));
/* shapes */
cmp('s1', .5 * 10 * 6); cmp('s2', Math.hypot(6, 8)); cmp('s3', clock(3, 40)); cmp('s4', (8 - 2) * 180 / 8); cmp('s5', cube(5, 1)); cmp('s7', (6 / 2) ** 3); cmp('s8', 22 / 7 * 49 * 10); cmp('s9', 100 / 2);
/* charts */
{ const S = GC.gaKit.SALES.map(x => x[1]), B = Object.fromEntries(GC.gaKit.BUDGET.map(([l, p]) => [l, p])), CL = GC.gaKit.COLL, R = GC.gaKit.RAIN.map(x => x[1]);
  const tot = S.reduce((a, b) => a + b, 0); cmp('d1', tot); cmp('d2', Math.round((S[4] - S[2]) / S[2] * 10000) / 100); cmp('d3', tot / 5); cmp('d4', B.Savings * 3.6); cmp('d5', (B.Food - B.Savings) / 100 * 60000);
  cmp('d6', CL[2][1] / CL[1][3]);
  const share = CL.map(r => r[1] / (r[1] + r[2] + r[3])); cmp('d7', share.indexOf(Math.max(...share)));
  const rises = R.slice(1).map((v, i) => v - R[i]); cmp('d8', Q['ga-d8'].o.indexOf(['January and February', 'February and March', 'March and April', 'April and May', 'May and June'][rises.indexOf(Math.max(...rises))]));
  const ece = CL.reduce((a, r) => a + r[2], 0), every = CL.reduce((a, r) => a + r[1] + r[2] + r[3], 0); cmp('d9', Math.round(ece / every * 1000) / 10);
  const falls = S.slice(1).filter((v, i) => v < S[i]).length, st = [falls === 1, S[4] / S[0] > 1.8, S[3] - S[2] === S[4] - S[3], tot / 5 > 55]; cmp('d10', st.map((v, i) => v ? i : -1).filter(i => i >= 0));
  const bt = GC.gaKit.BUDGET.reduce((a, b) => a + b[1], 0); ok('budget adds to 100', bt === 100); }
/* logic */
{ const seat = (who, rules) => perms(who).filter(o => rules.every(r => r([...o])));
  const L3 = seat('PQRST', [o => o[4] === 'R', o => o[3] === 'Q', o => Math.abs(o.indexOf('P') - o.indexOf('Q')) !== 1, o => o.indexOf('T') < o.indexOf('S') && Math.abs(o.indexOf('T') - o.indexOf('S')) !== 1]);
  ok('l3 has one seating', L3.length === 1, J(L3)); cmp('l3', Q['ga-l3'].o.indexOf(L3[0][2]));
  /* truth tellers: try all 8 cases */
  const good = []; for (let m = 0; m < 8; m++) { const [A, B, Cc] = [m & 1, m & 2, m & 4].map(Boolean); if (A === !B && B === !Cc && Cc === (!A && !B)) good.push(['A', 'B', 'C'].filter((_, i) => [A, B, Cc][i]).join('')); }
  ok('l7 one answer', good.length === 1, J(good)); cmp('l7', ['A', 'B', 'C', 'AC'].indexOf(good[0]));
  cmp('l5', Math.hypot(12, 10 - 5)); cmp('l6', Q['ga-l6'].o.indexOf([...'DOG'].map(c => String.fromCharCode(c.charCodeAt(0) + 1)).join(''))); cmp('l8', 4 ** 3);
  /* worked example: five friends */
  const W = seat('ABCDE', [o => o[0] === 'C', o => o[1] === 'D', o => o[0] === 'E' || o[4] === 'E', o => o.indexOf('B') === o.indexOf('A') + 1, o => o[0] !== 'A' && o[4] !== 'A']); ok('logic worked example', W.length === 1 && W[0][2] === 'A', J(W)); }
/* space */
{ cmp('x3', 2 ** 2); cmp('x4', 2 ** 3); cmp('x6', C2(5, 2)); cmp('x8', 0);
  const mirror = (h, m) => { let t = (11 * 60 + 60) - (h * 60 + m); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }; cmp('x9', Q['ga-x9'].o.indexOf(mirror(3, 15)));
  /* dice: turning about the vertical line, front 2 / right 3 becomes front 3 / right = back. So the back is 5, opposite the old front 2 */
  cmp('x5', Q['ga-x5'].o.indexOf('5')); }
/* boss */
cmp('b2', Math.round(19800 - (9900 / 1.1 + 9900 / .9))  * -1); cmp('b3', fact(6)); cmp('b4', Q['ga-b4'].o.indexOf(String(fact(3)))); cmp('b5', 1 / (1 / 6 - 1 / 12)); cmp('b7', (3 * 160 + 2 * 150) / 5); cmp('b9', 200 / 10 * 3.6);
{ let A = 0; for (let l = 1; l < 14; l++) { const w = 14 - l; if (near(l * l + w * w, 100)) A = l * w; } cmp('b12', A); }
/* worked examples with numbers */
{ const x = 4000; ok('pct worked: salaries', (3 * x + 4000) * 3 === (5 * x + 4000) * 2 && 3 * x + 4000 === 16000); ok('num worked: 3^2025', Number((3n ** 2025n) % 10n) === 3); ok('count worked: LEVEL', perms('LEVEL').length === 30); ok('count worked: dice ≥ 10', dice((a, b) => a + b >= 10) === 6); ok('shape worked: 4-cube', cube(4, 2) === 24 && cube(4, 0) === 8); }

/* puzzles */
for (const P of D.words) { const w = P.s.split(' '); ok('red pen: ' + w[P.bad], P.bad >= 0 && P.bad < w.length); }
ok('red pen words', J(D.words.map(P => P.s.split(' ')[P.bad])) === J(['have', 'since', 'than']));
D.read.forEach((S, i) => ok('story ' + i, J([...D.readStart[i]].sort()) === J([0, 1, 2, 3]) && J(D.readStart[i]) !== J([0, 1, 2, 3])));
ok('pct puzzles', J(D.pct.map(P => P.a)) === J([800 * .75 * .9, 1500 * 3 / 5, 5 * 74 - 4 * 70]));
D.num.forEach((P, i) => { const s = P.s, next = i === 0 ? s.at(-1) + (s.at(-1) - s.at(-2) + 2) : i === 1 ? s.at(-1) * 3 : s.at(-1) * 2 + 1; ok('series ' + i, P.a === next, P.a + ' vs ' + next); });
const area = p => Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0)) / 2;
D.shape.forEach((P, i) => ok('area ' + i, area(P.p) === P.a, area(P.p) + ' vs ' + P.a));
D.dice.forEach((P, i) => ok('dice ' + i, dice(P.f) > 0, String(dice(P.f))));
{ const [a, b, c] = D.bars; const v1 = a.v, v2 = b.v, v3 = c.v;
  ok('bars 1', v1[1] === v1[0] * 1.25 && v1[2] === v1[1] && v1[3] === v1[2] - 10);
  ok('bars 2', v2[1] === v2[0] / 2 && v2[2] === v2[0] && v2[3] === (v2[0] + v2[1] + v2[2]) / 3);
  ok('bars 3', v3[1] === v3[0] * .75 && v3[2] === v3[1] * 1.5 && v3[3] * 3 === v3[1] + v3[2] + v3[3]);
  ok('bars reachable', D.bars.every(B => B.v.every(x => x % 5 === 0 && x >= 0 && x <= 100))); }
D.seats.forEach((P, i) => { const sol = perms(P.who.join('')).filter(o => P.clues.every(c => c[1]([...o]))); ok('seats ' + i + ' one answer', sol.length === 1 && !P.clues.every(c => c[1](P.start)), J(sol)); });
D.fold.forEach((F, i) => { const h = D.holes(F); ok('fold ' + i, h.length === F.p.length * 2 ** F.f.length && F.p.every(([x, y]) => (!F.f.includes('v') || x >= 2) && (!F.f.includes('h') || y >= 2)), J(h)); });

const bad = out.filter(l => l.startsWith('BAD'));
console.log(out.filter(l => l.startsWith('ok')).length + ' ok'); bad.forEach(l => console.log(l)); console.log('bad: ' + bad.length);
