/* Does every name the scripts take from GC exist?
     node tests/names.mjs
   All scripts share one object, window.GC, so a name that was removed or renamed only shows up when somebody opens the page that needs it.
   This opens the site once, reads every `GC.name` and every `const { name } = GC`, and lists the ones that nothing provides.
   It also lists plain names nobody declares, and names a script declares and never uses. */
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT, serve, chrome } from './browser.mjs';

const names = L => L.replace(/\/\*.*?\*\//gs, '').split(',').map(x => x.trim().split(/[:=\s]/)[0]).filter(x => /^[\w$]+$/.test(x));
const files = readdirSync(join(ROOT, 'js'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => join(ROOT, 'js', f));
const used = new Map(), put = (n, f, how) => { if (!used.has(n)) used.set(n, []); used.get(n).push([relative(ROOT, f), how]); };
for (const f of files) { const s = readFileSync(f, 'utf8');
  /* const { a, b: c, kit: { on, pips } } = GC  and  const { lamp } = GC.dlKit */
  for (const m of s.matchAll(/\{((?:[^{}]|\{[^{}]*\})*)\}\s*=\s*(?:window\.)?GC(?:\.([\w$]+))?\s*(?=[;,\n])/g)) { const top = m[2] ? m[2] + '.' : '';
    const flat = m[1].replace(/([\w$]+)\s*:\s*\{([^{}]*)\}/g, (_, k, L) => { names(L).forEach(n => put(`${top}${k}.${n}`, f, 'taken')); return k; }); names(flat).forEach(n => put(top + n, f, 'taken')); }
  for (const m of s.matchAll(/(?<![\w$.])GC\.([\w$]+)(\?\.)?(\s*=(?![=>])\s*(?:(?:async\s*)?(?:\([^;]*?\)|[\w$]+)\s*=>|function)?)?/g)) put(m[1], f, m[3] ? (/[>n]$/.test(m[3]) || /^\s*[{[]\s*[^\s}\]]/.test(s.slice(m.index + m[0].length)) ? 'made' : 'set') : m[2] ? 'asked' : 'used'); } /* made: a function, or an object with something in it */
const A = await serve(ROOT), C = await chrome(), p = await (await C.page()).open(A.url);
await p.run("await Promise.all(GC.subjects.flatMap(s => ['puzzles', 'why'].map(k => GC.bring(s.id, k))))"); /* the files that come later, too */
const have = new Set(await p.run('return Object.keys(GC).flatMap(k => [k, ...(GC[k] && /^(object|function)$/.test(typeof GC[k]) && !Array.isArray(GC[k]) ? Object.keys(GC[k]).slice(0, 400).map(x => k + "." + x) : [])])')), wide = new Set(await p.run('const L = []; for (let o = window; o; o = Object.getPrototypeOf(o)) L.push(...Object.getOwnPropertyNames(o)); return L')); A.stop(); await C.stop();
/* a name with ?. may be missing, and one that a script sets itself appears later */
const twice = [...used].map(([n, L]) => [n, [...new Set(L.filter(x => x[1] === 'made').map(x => x[0]))]]).filter(x => x[1].length > 1);
twice.forEach(([n, L]) => console.log(`SET BY TWO SCRIPTS GC.${n}: ${L.join(', ')}`));
const lost = [...used].filter(([n, L]) => !have.has(n) && !L.some(x => x[1] === 'set' || x[1] === 'made') && L.some(x => x[1] !== 'asked'));
lost.forEach(([n, L]) => console.log(`MISSING GC.${n}: ${[...new Set(L.map(x => x[0]))].join(', ')}`));
/* plain names: declared nowhere, or declared for nothing */
const S = JSON.parse(execFileSync(process.execPath, ['--expose-internals', join(ROOT, 'tests/scope.cjs'), ...files], { maxBuffer: 1e8 })), tops = new Set(Object.values(S).flatMap(x => x.top)); let idle = 0;
for (const [f, x] of Object.entries(S)) { for (const [n, L] of Object.entries(x.free)) if (!wide.has(n) && !tops.has(n) && n !== 'claude' /* only there inside Claude; asked for with window.claude?. first */) { lost.push(n); console.log(`NOT DECLARED ${n}: ${relative(ROOT, f)}:${L.slice(0, 5)}`); }
  for (const [n, line] of x.idle) { idle++; console.log(`never used ${n}: ${relative(ROOT, f)}:${line}`); } }
console.log(`${used.size} shared names in ${files.length} scripts: ${lost.length || twice.length ? `${lost.length} missing, ${twice.length} set twice` : 'all there'}${idle ? `; ${idle} local names are never used` : ''}`); process.exit(lost.length || twice.length ? 1 : 0);
