// General Aptitude, Set 3: numbers are computed again, seats, orders and dice are tried completely. Words and texts rest on their arguments.
const { Q, ok, is, opts, argued, rows, plain, done } = require('./hall.cjs')('ga');
const sum = a => a.reduce((x, y) => x + y, 0), R = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map(p => [x, ...p])), subs = L => Array.from({ length: 2 ** L.length }, (_, m) => L.filter((_, i) => m >> i & 1));
argued('words-x1 words-x2 words-x3 words-x4 read-x1 read-x2 read-x3 read-x4');
// percentages, work, speed
is('pct-x1', Math.round((1 - 1.08 / 1.2) * 1e6) / 1e4); { let m = 50; for (let i = 0; i < 3; i++) m -= m / 10; is('pct-x2', m); }
{ let left = 1, d = 0; for (let i = 0; left > 1e-12; i++) { const r = i % 2 ? 1 / 18 : 1 / 12, t = Math.min(1, left / r); left -= t * r; d += t; } is('pct-x3', d); } is('pct-x4', (150 + 210) / ((72 - 54) / 3.6));
// numbers
{ let x = 1; for (let i = 0; i < 2026; i++) x = x * 7 % 100; is('num-x1', x); } { const f = p => sum(R(1, 50).map(n => { let k = 0; while (n % p === 0) { n /= p; k++; } return k; })); is('num-x2', Math.min(f(3), Math.floor(f(2) / 2))); }
is('num-x3', R(1, 500).find(x => Math.abs(Math.log2(x) * 1.75 - 5.25) < 1e-9)); is('num-x4', R(1, 999).find(n => n % 3 === 2 && n % 4 === 3 && n % 5 === 4 && n % 7 === 0));
// counting
is('count-x1', R(1000, 9999).filter(n => n % 2 === 0 && new Set(String(n)).size === 4).length); is('count-x2', subs([...'mmmmmmwwww'].map((x, i) => x + i)).filter(S => S.length === 5 && S.filter(x => x[0] === 'w').length > 1).length);
{ const B = [...'rrrrrbbbbggg'], T = R(0, 11).flatMap(a => R(a + 1, 11).flatMap(b => R(b + 1, 11).map(c => [B[a], B[b], B[c]]))); is('count-x3', T.filter(t => new Set(t).size === 3).length / T.length); } is('count-x4', perms([...'BCDEF']).filter(p => p[0] !== 'B' && p[4] !== 'B').length);
// shapes
{ const r = 6 / (2 * Math.sqrt(3)); is('shape-x1', Math.PI * ((2 * r) ** 2 - r * r)); } { let n = 0; for (const x of R(0, 4)) for (const y of R(0, 4)) for (const z of R(0, 4)) if ([x, y, z].filter(v => v === 0 || v === 4).length > 1) n++; is('shape-x2', n); } is('shape-x3', 4 / 3 * 6 ** 3 / 4 ** 2);
{ const a = R(1, 16).find(a => a * a + (17 - a) ** 2 === 169); is('shape-x4', a * (17 - a) / 2); }
// tables
{ const [, c, p, s] = rows('data-x1').map(r => r.slice(1).map(x => parseFloat(x))), rev = i => c[i] * p[i], ex = i => c[i] * s[i] / 100; is('data-x1', (rev(3) / rev(1) - 1) * 100); opts('data-x2', [ex(2) === Math.max(...[0, 1, 2, 3].map(ex)), c[0] - ex(0) === c[1] - ex(1), rev(2) > rev(1), Math.abs(1 - ex(3) / ex(2) - .15) < 1e-9]); }
is('data-x3', R(0, 100).find(g => 73 * g + 63 * (100 - g) === 40 * 62 + 60 * 72)); { const o = 360 - 90 - 108 - 54 - 36; is('data-x4', ((396 - 90 - 36 - 1.1 * (108 + 54)) / o - 1) * 100); }
// logic: all worlds with up to four persons of the 16 possible kinds
{ const good = [1, 1, 1, 1], K = R(0, 15).map(m => ({ p: m & 1, d: m >> 1 & 1, a: m >> 2 & 1, m: m >> 3 & 1 })); for (const W of subs(K)) { if (!W.every(x => !x.p || x.d) || W.some(x => x.d && x.a) || !W.some(x => x.a && x.m)) continue; [W.some(x => x.m && x.p), W.some(x => x.m && !x.p), !W.some(x => x.m && x.p), W.some(x => x.d && x.m)].forEach((v, i) => { if (!v) good[i] = 0; }); } opts('logic-x1', good); }
{ const S = perms([...'ABCDEF']).filter(p => { const a = x => p.indexOf(x); return a('D') === a('A') + 1 && [0, 5].includes(a('C')) && Math.abs(a('B') - a('C')) === 2 && a('F') === (a('B') + a('C')) / 2 && ![0, 5].includes(a('A')) && ![0, 5].includes(a('E')); }); ok('logic-x2', S.length === 1); is('logic-x2', S[0].indexOf('D') + 1); }
{ const W = R(0, 7).map(m => ({ s: m & 1, w: m >> 1 & 1, r: m >> 2 & 1 })).filter(x => !(x.s || x.w) || !x.r); opts('logic-x3', [W.every(x => !x.r || !x.s), W.every(x => !x.r || !x.w), W.every(x => x.s || x.w || x.r), W.every(x => x.r || x.s || x.w)]); }
{ const W = perms([...'PQRST']).filter(p => { const o = (a, b) => p.indexOf(a) < p.indexOf(b); return o('P', 'Q') && o('R', 'P') && o('S', 'T') && o('T', 'R'); }), f = [p => p.indexOf('P') < p.indexOf('S'), p => p[1] === 'T', p => p[0] === 'R', p => p.indexOf('Q') < p.indexOf('T')]; opts('logic-x4', f.map(g => W.every(g))); }
// space
opts('space-x1', Q['space-x1'].o.map(o => { const [h, m] = o.split(':').map(Number); return (h * 60 + m + 4 * 60 + 20) % 720 === 0; })); is('space-x2', 2 ** 3);
{ let d = { t: 1, s: 2, e: 3 }; for (const m of 'ENE') d = m === 'E' ? { t: 7 - d.e, s: d.s, e: d.t } : { t: d.s, s: 7 - d.t, e: d.e }; is('space-x3', d.t); } opts('space-x4', Q['space-x4'].o.map(w => w === [...w].reverse().join('') && [...w].every(c => 'AHIMOTUVWXY'.includes(c))));
done();
