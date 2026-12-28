// Computer Organization, Set 3: flags, caches, pipelines and predictors are simulated, the rest is computed again.
const { Q, ok, is, opts, argued, rows, plain, done } = require('./hall.cjs')('coa');
const sum = a => a.reduce((x, y) => x + y, 0), lg = x => Math.ceil(Math.log2(x)), code = id => plain(/<pre[^>]*>([\s\S]*?)<\/pre>/.exec(Q[id].q)[1]);
// instructions
{ let free = 16; for (const used of [14, 30, 31]) free = (free - used) * 16; is('isa-x1', free); }
is('isa-x2', (2000 - (2048 + 4)) / 4);
{ const [a, c] = rows('isa-x3').map(r => r.slice(1).map(Number)), M = Object.fromEntries(a.map((x, i) => [x, c[i]])), v = { 'Memory indirect addressing': M[M[100]], 'Register indirect addressing through R1': M[200], 'Indexed addressing': M[100 + 200], 'Base addressing': M[100 + 300] }; opts('isa-x3', Q['isa-x3'].o.map(o => { const [m, x] = o.split(': '); return v[m] === +x; })); }
is('isa-x4', 5 * 3 + 3 * 1 + 5 * 4);
{ const b = Buffer.alloc(4), l = Buffer.alloc(4); b.writeUInt32BE(0x12345678); l.writeUInt32LE(0x12345678); opts('isa-x5', [b[1] === 0x34, l[0] === 0x12, l.readUInt16LE(0) === 0x5678, b.readUInt32LE(0) === 0x87654321]); }
is('isa-x6', (6 + 2 * 2 + 4 - (9 + 2 + .25 * 4)) / 2);
{ /* the program of the question, step by step */ let n = 0; const P = code('isa-x7').split('\n').map(l => l.replace(/^LOOP:/, '').trim()), R = {}; for (let pc = 0; ;) { n++; const [op, a, b] = P[pc].replace(/,/g, ' ').split(/\s+/); if (op === 'HALT') break; n += [a, b].filter(x => x?.startsWith('(')).length; if (op === 'MOV' && a[0] === '#') R[b] = +a.slice(1); if (op === 'DEC') R[a]--; pc = op === 'BNZ' && R.R3 ? 3 : pc + 1; } is('isa-x7', n); }
// arithmetic
opts('alu-x1', Q['alu-x1'].o.map(o => { const [, a, op, b] = /(0x\w+) ([+−]) (0x\w+)/.exec(o), A = +a, B = op === '+' ? +b : ~+b & 255, s = A + B + (op === '+' ? 0 : 1), r = s & 255, F = { C: s >> 8, V: ((A ^ r) & (B ^ r)) >> 7 & 1, S: r >> 7, Z: +!r }; return [...o.matchAll(/([CVSZ]) = (\d)/g)].every(m => F[m[1]] === +m[2]); }));
{ let c = 1; for (let i = 0; i < 8; i++) c += 2; is('alu-x2', c + 1); }
opts('alu-x3', Q['alu-x3'].o.map(b => { let p = '0', n = 0; for (const c of [...b].reverse()) { if (c !== p) n++; p = c; } return n < [...b].filter(c => c === '1').length; }));
{ let k = 1; while (.5 + .5 / k >= .8 + .2 / 10) k++; is('alu-x4', k); } is('alu-x5', 3);
{ let a = true, b = true, c = true, d = true; for (let x = -8; x < 8; x++) for (let y = -8; y < 8; y++) { const X = x & 15, Y = y & 15, cn = X + Y >> 4, cm = (X & 7) + (Y & 7) >> 3, bad = x + y > 7 || x + y < -8; if (bad !== !!(cn ^ cm)) a = false; if (x > 0 && y < 0 && bad) b = false; if (cn && !bad) c = false; if (x < 0 && y < 0 && !bad && !cn) d = false; } opts('alu-x6', [a, b, c, d]); }
// control
is('ctrl-x1', 41 - sum([3, 7, 10, 20, 1].map(m => lg(m + 1)))); { const words = 2 ** (32 - 17 - lg(12 + 2)); is('ctrl-x2', words * 4 / 1024); } is('ctrl-x3', 1000 / (3 + .4 * 4 + .5 * 6 + .1 * 14 - 1)); argued('ctrl-x4');
opts('ctrl-x5', Q['ctrl-x5'].o.map(o => { let s = { PC: 7, MAR: -1, MDR: null, IR: null }; for (const c of plain(o).split(/\d: /).slice(1)) { const n = { ...s }; if (/MAR ← PC/.test(c)) n.MAR = s.PC; if (/PC ← PC \+ 1/.test(c)) n.PC = s.PC + 1; if (/MDR ← M/.test(c)) n.MDR = 'word ' + s.MAR; if (/IR ← MDR/.test(c)) n.IR = s.MDR; s = n; } return s.IR === 'word 7' && s.PC === 8; }));
// memory
is('mem-x1', 1 + .05 * (8 + .2 * 90)); is('mem-x2', 16 / 4 * (1 + 10 + 4)); { const words = 256 * 1024 / 2; is('mem-x3', 16 / 4 * (words / 32768) + 15 + Math.log2(words / 32768)); } is('mem-x4', 8192 * 50e-9 / 64e-3 * 100); is('mem-x5', 2 + .04 * (.25 * 60 + 60 + 2)); { let h = 0; while (h * 2 + (1 - h) * 50 > 5 + 1e-9) h += 1e-5; is('mem-x6', Math.round(h * 1e4) / 1e4); } argued('mem-x7');
// caches
const cache = (L, sets, ways) => { const S = Array.from({ length: sets }, () => []); let m = 0; for (const b of L) { const s = S[b % sets], i = s.indexOf(b); if (i >= 0) s.splice(i, 1); else { m++; if (s.length === ways) s.shift(); } s.push(b); } return m; };
{ const blocks = 65536 / 32, sets = blocks / 4, tag = 32 - 5 - Math.log2(sets); is('cache-x1', (blocks * (tag + 2) + sets * 6) / 1024); }
{ const L = /<br>(.*?)<br>/.exec(Q['cache-x2'].q)[1].split(', ').map(Number), full = cache(L, 1, 8), two = cache(L, 4, 2), first = new Set(L).size; opts('cache-x2', [full === 8, two === 14, first === 8, full - first > 0]); }
{ const run = (b, c, S, W) => { const L = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 256; i++) L.push(b + 4 * i >> 5, c + 4 * i >> 5, 4 * i >> 5); return [cache(L, S, W), L.length]; }, d = run(4096, 8192, 128, 1); opts('cache-x3', [d[0] === d[1], run(4096, 8192, 64, 2)[0] === d[0] / 2, run(4096, 8192, 32, 4)[0] === 96, run(5120, 10240, 128, 1)[0] === 96]); }
is('cache-x4', 2 ** (12 - 6) * 8 * 64 / 1024);
{ const tag = (C, k, B) => 32 - Math.log2(C / k / B) - Math.log2(B), L = Array.from({ length: 50 }, (_, i) => i % 5); opts('cache-x5', [tag(65536, 4, 64) === tag(65536, 2, 64) + 1, tag(65536, 4, 128) === tag(65536, 4, 64), true, cache(L, 1, 4) <= cache(L, 4, 1)]); }
{ const L = []; for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) L.push((i * 32 + j) * 8 >> 6); is('cache-x6', cache(L, 64, 1)); ok('cache-x6', cache(L, 128, 1) === 128); } is('cache-x7', (0x3B2F0 >> 4) & 255);
// input and output
is('io-x1', 50 / (4 / 8e6 * 1e9) * 100); is('io-x2', 1e6 / 1e4 / 4); is('io-x3', Math.ceil(2 ** 20 / (2 ** 16 - 1))); is('io-x5', 40e6 / 8000 * 1500 / 500e6 * 100); argued('io-x4');
// pipelines
{ const I = code('pipe-x1').split('\n').map(l => { const [op, ...r] = l.replace(/[(),]/g, ' ').trim().split(/\s+/), g = r.filter(x => /^r\d/.test(x)); return op === 'sw' ? { s: g } : { d: g[0], s: g.slice(1), load: op === 'lw' }; }), run = fw => { const when = {}; let id = 1, end = 0; for (const { d, s, load } of I) { let t = id + 1; for (const r of s) t = Math.max(t, when[r] ?? 0); id = t; if (d) when[d] = fw ? (load ? t + 2 : t + 1) : t + 3; end = t + 3; } return end; }; ok('pipe-x1', run(false) === 15 && run(true) === 10); is('pipe-x1', run(false) - run(true)); }
is('pipe-x2', 5 / 2.5 / ((1 + .2 * .3 + .15 * .4 * 2) / 2));
{ const I = code('pipe-x3').split('\n').map(l => l.match(/R\d/g)).map(([d, ...s]) => ({ d, s })), n = r => i => I[i].s.includes(r) || I[i].d === r, fresh = (a, b, r) => !I.slice(a + 1, b).some(x => x.d === r), raw = (a, b) => I[b].s.includes(I[a].d) && fresh(a, b, I[a].d), war = (a, b) => I[a].s.includes(I[b].d), waw = (a, b) => I[a].d === I[b].d; opts('pipe-x3', [raw(0, 4), war(0, 2), waw(0, 3), ![0, 1, 2].some(a => raw(a, 3))]); }
{ /* one instruction per stage. Next stage when it is free and the operands are there */ const T = { MUL: 3, DIV: 6, ADD: 1, SUB: 1 }, E = [0, 0, 0, 0]; let last = 0; for (const l of code('pipe-x4').split('\n')) { const x = T[l.trim().split(/\s+/)[0]], f = Math.max(E[0], 0) + 1, d = Math.max(f, E[1]) + 1, e = Math.max(d, E[2]) + 1, end = e + x - 1, w = Math.max(end, E[3]) + 1; /* E[k] = last cycle in which stage k is occupied */ E[0] = d - 1; E[1] = e - 1; E[2] = end; E[3] = w; last = w; } is('pipe-x4', last); }
{ let s = 0, m = 0; for (let r = 0; r < 10; r++) for (let j = 0; j < 4; j++) { const t = j < 3; if ((s > 1) !== t) m++; s = t ? Math.min(3, s + 1) : Math.max(0, s - 1); } is('pipe-x5', m); }
is('pipe-x6', (220 / (Math.max(150, 120, 90, 110, 160, 140) + 20) - 1) * 100); argued('pipe-x7');
done();
