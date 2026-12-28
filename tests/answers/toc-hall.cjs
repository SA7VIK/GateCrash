// Theory of Computation, Set 3: languages are counted with the Myhill-Nerode table, grammars and machines are run.
const { Q, ok, is, opts, argued, rows, plain, done } = require('./hall.cjs')('toc');
const all = (al, n) => { const r = []; const f = w => { r.push(w); if (w.length < n) for (const c of al) f(w + c); }; f(''); return r; }, cnt = (w, c) => [...w].filter(x => x === c).length, rev = w => [...w].reverse().join('');
const size = (al, f, n, m) => { const E = all(al, m); return new Set(all(al, n).map(w => E.map(e => f(w + e) ? 1 : 0).join(''))).size; };
const mn = (al, f, n = 5, m = 5) => { const a = size(al, f, n, m); return a === size(al, f, n + 1, m) && a === size(al, f, n, m + 1) ? a : NaN; };
/* grows with the table: not regular (or at least no small automaton) */
const grows = (al, f, n = 5) => size(al, f, n - 1, n + 2) < size(al, f, n, n + 2) && size(al, f, n, n + 2) < size(al, f, n + 1, n + 2);
const val = w => w ? parseInt(w, 2) : 0, rx = s => new RegExp(`^(?:${s})$`), same = (al, f, g, n = 9) => all(al, n).every(w => !!f(w) === !!g(w));
// finite automata
{ const A = w => val(w) % 4 === 0, E = w => w.length % 2 === 0, s = f => mn('01', f), a = s(A), b = s(w => A(w) && E(w)), c = s(w => A(w) || E(w)), d = s(w => A(rev(w))); opts('fa-x1', [a === 4, b === 6, b === c, a < d]); ok('fa-x1', a === 3 && b === 4 && c === 4 && d === 4); }
is('fa-x2', mn('ab', w => w.length % 4 === 0 && ((cnt(w, 'a') - cnt(w, 'b')) % 4 + 4) % 4 === 2));
{ const T = rows('fa-x3').slice(1), set = s => [...s.matchAll(/q(\d)/g)].map(m => +m[1]), N = T.map(r => r.slice(1).map(set)), cl = S => { const s = new Set(S); for (const x of s) N[x][2].forEach(y => s.add(y)); return s; }, acc = w => { let S = cl([0]); for (const c of w) S = cl([...S].flatMap(x => N[x][c === 'a' ? 0 : 1])); return S.has(2); }; is('fa-x3', mn('ab', acc)); }
{ let k = 0; for (let t = 0; t < 16; t++) for (let F = 0; F < 4; F++) if (all('01', 7).some(w => { if (w.length < 4) return false; let q = 0; for (const c of w) q = t >> (q * 2 + +c) & 1; return F >> q & 1; })) k++; is('fa-x4', k); }
is('fa-x6', mn('01', w => { let q = 0; for (const c of w) q = (2 * q + +c) % 12; return q === 0; }));
{ const f = w => w.length >= 3 && w.at(-3) === '1', E = all('01', 4), eq = (x, y) => E.every(z => f(x + z) === f(y + z)); opts('fa-x7', [eq('', '000'), eq('10', '110'), eq('0110', '110'), mn('01', f) === 7]); }
argued('fa-x5 fa-x8');
// regular expressions
is('re-x1', all('ab', 9).filter(w => w.length === 9 && rx('(ab|ba|aab)*').test(w)).length);
{ const e = (p, q) => same('ab', w => rx(p).test(w), w => rx(q).test(w)); opts('re-x2', [e('(a*b)*', '((a|b)*b)?'), e('(a|b)*', 'a*(ba)*'), e('(ab)*a', 'a(ba)*'), e('(ab|b)*', '(a?b)*')]); }
opts('re-x3', ['(01)*|(10)*', '0?(10)*1?', '1?(01)*0?', '(01|10)*'].map(p => same('01', w => rx(p).test(w), w => !/00|11/.test(w))));
is('re-x4', mn('01', w => /0.1/.test(w)));
{ const L = w => rx('(ab|b)*').test(w), after = x => y => L(x + y), E = all('ab', 6), key = x => E.map(y => +L(x + y)).join(''); opts('re-x5', [same('ab', after('b'), L, 7), same('ab', after('a'), w => rx('b(ab|b)*').test(w), 7), !E.some(after('aa')), new Set(all('ab', 5).map(key)).size === 4]); }
is('re-x7', Math.min(...all('ab', 8).filter(w => !rx('b*(ab)*a*b*').test(w)).map(w => w.length)));
{ const P = w => rx('(a|ab)*').test(w), R = w => rx('(a|ba)*').test(w); opts('re-x8', [P('aba') && R('aba'), same('ab', w => P(w) || R(w), w => !w.includes('bb')), same('ab', R, w => P(rev(w))), same('ab', w => P(w) && !R(w), w => P(w) && w.endsWith('b'))]); }
argued('re-x6');
// regular or not
{ const AB = f => w => /^a*b*$/.test(w) && f(cnt(w, 'a'), cnt(w, 'b')), g = (a, b) => b ? g(b, a % b) : a, L = [(i, j) => (i - j) % 3 === 0, (i, j) => i - j === 3, (i, j) => i * j % 2 === 0]; opts('reg-x2', [...L.map(f => !grows('ab', AB(f), 6)), false]);
  /* gcd: for i = 2, 3, 5, 7, 11 the sets of fitting j all differ */ ok('reg-x2', new Set([2, 3, 5, 7, 11, 13].map(i => Array.from({ length: 40 }, (_, j) => +(g(i, j + 1) === 1)).join(''))).size === 6); }
{ const cut = (w, f) => { for (let i = 0; i <= w.length; i++) for (let j = i + 1; j <= w.length; j++) if (f(i, j)) return true; return false; };
  const wxw = w => cut(w, (i, j) => i === 0 && 2 * j < w.length && w.endsWith(w.slice(0, j))), xwwy = w => cut(w, (i, j) => i > 0 && 2 * j - i < w.length && w.slice(j, 2 * j - i) === w.slice(i, j)), pal = first => w => cut(w, (i, j) => (first ? i === 0 : i > 0) && 2 * j - i < w.length && w.slice(j, 2 * j - i) === rev(w.slice(i, j)));
  opts('reg-x3', [!grows('ab', wxw), !isNaN(mn('ab', xwwy)), !grows('ab', pal(true)), !isNaN(mn('ab', pal(false)))]); }
{ const L = all('ab', 9).filter(w => rx('aab*|bab').test(w)), inL = w => rx('aab*|bab').test(w), good = p => L.filter(w => w.length >= p).every(w => { for (let j = 1; j <= p; j++) for (let i = 0; i < j; i++) if ([0, 2, 3, 4].every(k => inL(w.slice(0, i) + w.slice(i, j).repeat(k) + w.slice(j)))) return true; return false; }); is('reg-x4', [1, 2, 3, 4, 5, 6].find(good)); ok('reg-x4', mn('ab', inL) === 7); }
is('reg-x7', mn('ab', w => /^a*b*$/.test(w) && (cnt(w, 'a') + 2 * cnt(w, 'b')) % 3 === 0));
argued('reg-x1 reg-x5 reg-x6 reg-x8');
// grammars
const trees = (R, v, w, M = {}) => { const k = v + ':' + w; if (k in M) return M[k]; M[k] = 0; const seq = (r, w) => !r ? +(w === '') : /[a-z0-9]/.test(r[0]) ? (w[0] === r[0] ? seq(r.slice(1), w.slice(1)) : 0) : Array.from({ length: w.length + 1 }, (_, i) => i).reduce((s, i) => { const t = trees(R, r[0], w.slice(0, i), M); return t ? s + t * seq(r.slice(1), w.slice(i)) : s; }, 0); return M[k] = R.filter(x => x[0] === v).reduce((s, x) => s + seq(x[1], w), 0); };
is('cfg-x1', trees([['S', 'aS'], ['S', 'aSbS'], ['S', '']], 'S', 'aaabb'));
{ const G = [['S', 'aSa'], ['S', 'bSb'], ['S', 'aAb'], ['S', 'bAa'], ['A', 'aA'], ['A', 'bA'], ['A', '']], T = w => trees(G, 'S', w); opts('cfg-x2', [!grows('ab', w => w !== rev(w)), same('ab', T, w => w !== rev(w), 8), !!T('abba'), all('ab', 8).every(w => T(w) < 2)]); }
{ const P = { S: ['ABAC'], A: ['aA', ''], B: ['bB', ''], C: ['c'] }, out = new Set(); for (const [v, L] of Object.entries(P)) for (const r of L) for (let m = 0; m < 1 << r.length; m++) { const drop = [...r].filter((_, i) => m >> i & 1); if (drop.every(c => c === 'A' || c === 'B')) { const s = [...r].filter((_, i) => !(m >> i & 1)).join(''); if (s) out.add(v + s); } } is('cfg-x3', out.size); }
is('cfg-x5', all('01', 7).filter(w => w === rev(w) && cnt(w, '1') % 2 === 0).length);
{ const T = w => trees([['S', 'AS'], ['S', ''], ['A', 'aAb'], ['A', 'ab']], 'S', w), dyck = w => { let h = 0; for (const c of w) if ((h += c === 'a' ? 1 : -1) < 0) return false; return !h; }, blocks = w => { const m = w.match(/a+b+/g) || []; return m.join('') === w && m.every(x => cnt(x, 'a') === cnt(x, 'b')); }; opts('cfg-x6', [blocks, dyck, w => /^a*b*$/.test(w) && cnt(w, 'a') === cnt(w, 'b'), w => cnt(w, 'a') === cnt(w, 'b')].map(f => same('ab', T, f, 8))); }
{ const H = {}; const h = n => H[n] ??= n === 1 ? new Set([1]) : new Set(Array.from({ length: n - 1 }, (_, i) => i + 1).flatMap(i => [...h(i)].flatMap(a => [...h(n - i)].map(b => 1 + Math.max(a, b))))), S = [...h(16)]; opts('cfg-x7', [2 * 16 - 1 === 31, Math.min(...S) === 5, Math.max(...S) === 16, false]); }
{ const v = L => L.length < 2 ? L : L.slice(1).flatMap((_, i) => v(L.slice(0, i + 1)).flatMap(a => v(L.slice(i + 1)).map(b => a - b))), R = v([9, 4, 3, 1]); is('cfg-x8', new Set(R).size); ok('cfg-x8', R.length === 5); }
argued('cfg-x4');
// push-down automata
{ const run = w => { const seen = new Set(), q = [['p', 'Z', 0]]; for (const [s, st, i] of q) { const k = s + st + i; if (seen.has(k)) continue; seen.add(k); if (s === 'f' && i === w.length) return true; const t = st[0], r = st.slice(1), c = w[i], go = (n, x, j) => q.push([n, x + r, j]);
    if (s === 'p' && c === 'a') go('p', t === 'Z' ? 'XZ' : 'XX', i + 1); if (s === 'p' && c === 'b' && t === 'X') go('q', '', i + 1); if (s === 'q' && t === 'X') { if (c === 'b') go('q', '', i + 1); go('q', '', i); } if (s === 'q' && t === 'Z') go('f', 'Z', i); } return false; };
  const F = f => w => /^a*b*$/.test(w) && f(cnt(w, 'a'), cnt(w, 'b')); opts('pda-x1', [(n, m) => n === m && n, (n, m) => m >= n && n, (n, m) => n >= m && m, (n, m) => n >= m].map(f => same('ab', run, F(f), 8))); }
is('pda-x3', 4 * [0, 1, 2, 3].reduce((s, k) => s + 2 ** k, 0));
is('pda-x7', all('abc', 5).filter(w => { if (w.length !== 5) return false; let h = 0; for (const c of w) if ((h += { a: 1, b: -1, c: 0 }[c]) < 0) return false; return !h; }).length);
argued('pda-x2 pda-x4 pda-x5 pda-x6 pda-x8');
// context-free languages
is('cfl-x3', Array.from({ length: 200 }, (_, i) => i).filter(i => !Array.from({ length: 70 }, (_, p) => i - 3 * p).some(r => r >= 0 && r % 5 === 0)).length);
is('cfl-x8', 2 ** 4 + 1);
argued('cfl-x1 cfl-x2 cfl-x4 cfl-x5 cfl-x6 cfl-x7');
// Turing machines: the tables are read from the question
const tape = (id, w, q, end) => { const [head, ...R] = rows(id), T = {}; for (const [s, ...c] of R) c.forEach((x, i) => { const m = /\((q\d), (.), (.)\)/.exec(x); if (m) T[s + head[i + 1]] = m.slice(1); }); const t = [...w]; let p = 0, n = 0; while (q !== end && T[q + (t[p] ?? 'B')]) { const [s, x, d] = T[q + (t[p] ?? 'B')]; t[p] = x; p += d === 'R' ? 1 : -1; q = s; n++; } return { q, n, t: t.join('').replace(/B+$/, '') }; };
{ const r = tape('tm-x1', '0011', 'q0', 'q4'); is('tm-x1', r.n); ok('tm-x1', r.q === 'q4'); }
{ const F = [n => ['X'.repeat(n) + 'Y'.repeat(n), n * n + 2 * n], n => ['X'.repeat(n) + 'Y'.repeat(n), 2 * n * n + n], n => ['X'.repeat(n + 1) + 'Y'.repeat(n), 2 * n * n + n], n => ['X'.repeat(n) + 'Y'.repeat(n), 2 * n * n]]; opts('tm-x7', F.map(f => [1, 2, 3, 4, 5, 6].every(n => { const r = tape('tm-x7', '1'.repeat(n), 'q0'), [t, m] = f(n); return r.t === t && r.n === m; }))); }
is('tm-x8', 5 * 4 * 3 ** 4);
argued('tm-x2 tm-x3 tm-x4 tm-x5 tm-x6');
// Post's problem: every sequence up to length 7
{ const P = [...plain(Q['und-x5'].q).matchAll(/\((\d+), (\d+)\)/g)].map(m => [m[1], m[2]]); let L = [['', '']], n = 0; for (n = 1; n < 8; n++) { L = L.flatMap(([a, b]) => P.map(([x, y]) => [a + x, b + y])).filter(([a, b]) => a.startsWith(b) || b.startsWith(a)); if (L.some(([a, b]) => a === b)) break; } is('und-x5', n); ok('und-x5', P.length === 3); }
argued('und-x1 und-x2 und-x3 und-x4 und-x6 und-x7 und-x8');
done();
