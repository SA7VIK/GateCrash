// Computer Networks, Set 3: codes, fragments, tables, windows and lost frames are worked out by programs.
const { Q, ok, is, opts, argued, rows, plain, done } = require('./hall.cjs')('cn');
const sum = a => a.reduce((x, y) => x + y, 0), bits = s => [...s].map(Number);
// layers and switching
is('layer-x1', 3 * (1000 + 40 + 18) + 3 * (1000 + 40 + 8)); is('layer-x2', (1 + 5 + 1) + 1 + (1 + 2 + 1 + 3)); argued('layer-x3 layer-x4 switch-x5');
{ const T = [1, 2, 1], free = [0, 0, 0]; let end = 0; for (let p = 0; p < 10; p++) { let t = 0; T.forEach((x, i) => { t = Math.max(t, free[i]) + x; free[i] = t; t += 2; }); end = t; } is('switch-x1', end); }
is('switch-x2', 320000 / (2.048e6 / 32) + .2); { const f = p => (27000 / p + 3) * (p + 40); let b = 1; for (let p = 1; p <= 27000; p++) if (f(p) < f(b) - 1e-9) b = p; is('switch-x3', b); }
{ let p = 0; for (let m = 0; m < 32; m++) { const k = [0, 1, 2, 3, 4].filter(i => m >> i & 1).length; if (k > 2) p += .2 ** k * .8 ** (5 - k); } is('switch-x4', p); }
// error control
const rest = (w, g) => { const a = bits(w), G = bits(g); for (let i = 0; i + G.length <= a.length; i++) if (a[i]) G.forEach((x, j) => { a[i + j] ^= x; }); return a.slice(1 - G.length).join(''); };
{ const g = '10011', w = '10110110' + rest('101101100000', g), n = w.length, hit = e => /1/.test(rest(e, g)), pat = (i, k) => '0'.repeat(i) + k + '0'.repeat(n - i - k.length); let one = true, burst = true; for (let i = 0; i < n; i++) if (!hit(pat(i, '1'))) one = false; for (let L = 1; L <= 4; L++) for (let m = 1 << L - 1; m < 1 << L; m += L > 1 ? 1 : 9) if (L === 1 || m & 1) for (let i = 0; i + L <= n; i++) if (!hit(pat(i, m.toString(2)))) burst = false; opts('error-x1', [Q['error-x1'].o[0].endsWith(w), Q['error-x1'].o[1].endsWith(w), one, burst]); }
{ let s = sum([0xA5C3, 0x7B2E, 0xF00D]); while (s >> 16) s = (s & 65535) + (s >> 16); is('error-x2', 65535 - s); }
{ const w = bits(/word (\d{12})/.exec(Q['error-x3'].q)[1]); let bad = 0; for (const p of [1, 2, 4, 8]) if (sum(w.filter((_, i) => i + 1 & p)) % 2) bad += p; is('error-x3', bad); }
{ let r = 1; while (2 ** r < 64 + r + 1) r++; is('error-x4', r + 1); }
{ const C = Q['error-x5'].q.match(/[01]{7}/g), d = (a, b) => [...a].filter((c, i) => c !== b[i]).length, D = Math.min(...C.flatMap((a, i) => C.slice(i + 1).map(b => d(a, b)))), x = (a, b) => [...a].map((c, i) => c ^ b[i]).join(''); ok('error-x5', C.length === 4); opts('error-x5', [D === 4, D - 1 >= 3, D >= 5, C.every(a => C.every(b => C.includes(x(a, b))))]); }
// medium access
is('mac-x1', Math.round(2 * (500 / 2e8 + 2 * .5e-6) * 100e6)); { let n = 0; for (let m = 0; m < 8; m++) { const c = [m & 1, m >> 1 & 1, m >> 2], lo = Math.min(...c); if (c.filter(x => x === lo).length === 1) n++; } is('mac-x2', n / 8); } is('mac-x3', 1 / (4 * .25 * .75 ** 3));
{ const port = { A: 1, B: 2, C: 3, D: 4 }, T = {}, out = {}; for (const [, s, d] of Q['mac-x4'].q.matchAll(/([A-D]) → ([A-D])/g)) { T[s] = port[s]; out[s + d] = d in T ? [T[d]] : [1, 2, 3, 4].filter(p => p !== port[s]); } opts('mac-x4', [out.AB.join() === '2,3,4', out.CA.join() === '1', out.DC.join() === '1,2,3', Object.keys(T).length === 4]); }
is('mac-x5', 10 / (1 + 5 * 25.6 / (1024 * 8 / 10))); argued('mac-x6');
// routing
{ const [h, ...V] = rows('route-x1'), c = [2, 5, 3], best = Object.fromEntries(h.slice(1).map((d, k) => { const L = V.map((r, i) => [c[i] + +r[k + 1], 'ABC'[i]]).sort((a, b) => a[0] - b[0]); return [d, L[0].join()]; })); opts('route-x1', [best.B === '4,C', best.D === '5,C', best.F === '5,A', best.A === '2,A' && best.E === '8,A']); }
{ const E = [...plain(Q['route-x2'].q).matchAll(/([u-z]) – ([u-z]): (\d)/g)].flatMap(m => [[m[1], m[2], +m[3]], [m[2], m[1], +m[3]]]), d = { u: 0 }, first = {}; for (let k = 0; k < 9; k++) for (const [a, b, w] of E) if (a in d && !(d[b] <= d[a] + w)) { d[b] = d[a] + w; first[b] = a === 'u' ? b : first[a]; } ok('route-x2', E.length === 20); is('route-x2', Object.values(first).filter(x => x === 'x').length); }
{ let b = Infinity; for (let r = 1; r <= 2500; r++) if (2500 % r === 0) b = Math.min(b, 2500 / r + r - 1); is('route-x4', b); } argued('route-x3 route-x5');
// IP
const num = a => a.split('.').reduce((x, b) => x * 256 + +b, 0), block = p => { const [a, n] = p.split('/'), s = 2 ** (32 - n), f = Math.floor(num(a) / s) * s; return [f, f + s - 1, +n]; };
{ let at = 0; const end = {}; for (const h of [60, 30, 12, 2]) { const s = 2 ** Math.ceil(Math.log2(h + 2)); at += s; end[h] = at - 1; } is('ip-x1', end[12]); }
{ const T = rows('ip-x2').slice(1), go = a => T.map(([p, i]) => [...block(p), i]).filter(([f, l]) => f <= num(a) && num(a) <= l).sort((x, y) => y[2] - x[2])[0][3]; opts('ip-x2', Q['ip-x2'].o.map(o => { const [, a, i] = /to ([\d.]+) is sent to interface (\w)/.exec(o); return go(a) === i; })); }
{ const cut = (n, mtu) => { const m = Math.floor((mtu - 20) / 8) * 8, L = []; while (n > 0) { const x = n <= mtu - 20 ? n : m; L.push(x); n -= x; } return L; }; is('ip-x3', cut(4980, 1500).flatMap(x => cut(x, 700)).length); }
{ const B = Q['ip-x4'].q.match(/[\d.]+\/22/g).map(block), lo = Math.min(...B.map(b => b[0])), hi = Math.max(...B.map(b => b[1])); let n = 32; while (block('200.10.16.0/' + n)[1] < hi) n--; ok('ip-x4', block('200.10.16.0/' + n)[0] === lo && B.length === 4); is('ip-x4', n); }
is('ip-x5', block('172.20.77.200/20')[1] - 1 - num('172.20.77.200')); argued('ip-x6');
// TCP
{ const got = new Set(), next = () => { let n = 230; while (got.has(n)) n++; return n; }, seg = (a, b) => { for (let i = a; i < b; i++) got.add(i); return next(); }; is('tcp-x1', seg(230, 290) + seg(370, 450) + seg(290, 370)); }
is('tcp-x2', Math.ceil(Math.log2(2 * Math.ceil((1 + 2 * 14.5) / 1))));
{ let t = 0, base = 1; while (base <= 9) { let next = base, want = base; const way = []; for (;;) { while (next < base + 3 && next <= 9) way.push([next++, ++t % 5 !== 0]); if (!way.length) break; const [p, good] = way.shift(); if (good && p === want) base = ++want; } } let s = 0, r = 0; while (r < 9) if (++s % 5) r++; ok('tcp-x3', t === 16 && s === 11); is('tcp-x3', t - s); }
is('tcp-x5', Math.ceil(Math.log2(1e10 / 8 * 60))); { let E = 100, D = 10; for (const S of [120, 90]) { D = .75 * D + .25 * Math.abs(S - E); E = .875 * E + .125 * S; } is('tcp-x6', E + 4 * D); } argued('tcp-x4');
// congestion
{ let w = 1, th = 8, hit = false; const L = []; while (L.length < 13) { L.push(w); if (w === 12 && !hit) { hit = true; th = 6; w = 1; } else w = w < th ? Math.min(th, 2 * w) : w + 1; } is('cong-x1', L[12]); }
{ let w = 1, left = 100, r = 0; while (left > 0) { left -= Math.min(w, 24); w *= 2; r++; } is('cong-x3', r * 50); } is('cong-x4', 30 * 1500 * 8 / .1 / 1e6); argued('cong-x2 cong-x5');
// applications
is('web-x1', 2 * 30 + 2 * 80 + Math.ceil(10 / 5) * 2 * 80); is('web-x5', 1 - .5 * 15 / 12); argued('web-x2 web-x3 web-x4');
done();
