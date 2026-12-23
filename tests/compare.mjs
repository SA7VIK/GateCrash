/* Does the working copy still look the same as an older version?
     node tests/compare.mjs            against the last commit
     node tests/compare.mjs HEAD~3     against any commit
     --deep  also every topic with its four parts and all its lesson pages
     --moments  also what comes after papers and sets, the empty site and every island untouched and cleared: slow, about 3 minutes more
     --only=text  only states whose name holds this text      --views=360x740p,1050x720,1250x745n  other windows (p: phone, n: night)
   Opens every state of tests/states.mjs in both versions side by side and compares each element: tag, words, place, size and look.
   Made for clean-ups, where nothing may change. After a change of the design it lists what the change touched. */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, serve, chrome, pool } from './browser.mjs';
import * as S from './states.mjs';

const args = process.argv.slice(2), ref = args.find(a => !a.startsWith('--')) || 'HEAD', deep = args.includes('--deep'), moments = args.includes('--moments'), only = args.find(a => a.startsWith('--only='))?.slice(7);
const git = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 1e9 });
const old = await mkdtemp(join(tmpdir(), 'gatecrash-old-')); execFileSync('tar', ['-x', '-C', old], { input: git('archive', ref) });
/* the working copy is copied too, so that work can go on while this runs */
const now = await mkdtemp(join(tmpdir(), 'gatecrash-now-')); execFileSync('tar', ['-x', '-C', now], { input: execFileSync('tar', ['-c', '--null', '-T', '-'], { cwd: ROOT, maxBuffer: 1e9, input: git('ls-files', '-z', '-co', '--exclude-standard', '--deduplicate').toString().split('\0').filter(f => f && existsSync(join(ROOT, f))).join('\0') }) });

/* runs in the page: one line per element, with everything the eye can see */
const LOOK = ['display', 'position', 'top', 'right', 'bottom', 'left', 'float', 'z-index', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'margin', 'padding', 'border-width', 'border-style', 'border-color', 'border-radius', 'border-image-source', 'outline-style', 'outline-color', 'background-color', 'background-image', 'background-size', 'background-position', 'color', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'visibility', 'box-shadow', 'filter', 'transform', 'transform-origin', 'translate', 'rotate', 'scale', 'clip-path', 'mask-image', 'overflow', 'white-space', 'text-align', 'text-decoration-line', 'text-underline-offset', 'text-overflow', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'list-style-type', 'flex', 'flex-direction', 'flex-wrap', 'justify-content', 'align-items', 'align-self', 'align-content', 'justify-self', 'justify-items', 'order', 'gap', 'grid-template-columns', 'grid-template-rows', 'grid-area', 'cursor', 'pointer-events', 'object-fit', 'aspect-ratio', 'touch-action', 'scrollbar-width', 'overscroll-behavior'];
const look = (LOOK, toasts) => { const out = [], seen = new Map(); for (const e of document.querySelectorAll('#hud,#hud *,#app,#app *,#sheet,#sheet *,#toasts *,dialog[open],dialog[open] *,body')) {
  if (e.closest('defs') || (!toasts && e.closest('#toasts'))) continue; const r = e.getBoundingClientRect(), c = getComputedStyle(e), cls = typeof e.className === 'string' ? e.className : e.className.baseVal, own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join(' ').replace(/\b\d+:\d\d\b|\b\d+s\b/g, '#');
  const name = `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${cls ? '.' + cls.trim().split(/\s+/).join('.') : ''}`; const k = name; seen.set(k, (seen.get(k) || 0) + 1);
  const L = [`text=${own.slice(0, 80)}`, `box=${/^\W*$/.test(own) && /\d/.test(e.textContent) && /#/.test(own) ? '' : [r.left, r.top, r.width, r.height].map(v => Math.round(v))}`, ...(r.width || r.height ? LOOK.map(p => `${p}=${c.getPropertyValue(p)}`) : ['hidden'])];
  for (const ps of ['::before', '::after']) { const s = getComputedStyle(e, ps); if (s.content !== 'none' && s.content !== 'normal') L.push(`${ps}=${LOOK.map(p => s.getPropertyValue(p)).join('|')}${s.content}`); }
  out.push([`${name} (${seen.get(k)})`, L]); }
  /* only a fingerprint travels; the details stay in the page until they are asked for */
  window.__look = new Map(out); return out.map(([k, L]) => { let h = 5381; for (const ch of L.join('\n')) h = (h * 33 ^ ch.charCodeAt(0)) | 0; return [k, h]; }); };
const detail = keys => keys.map(k => window.__look.get(k));

const A = await serve(old), B = await serve(now), C = await chrome(), t0 = Date.now(); let bad = 0, n = 0; const broken = [];
const probe = await (await C.page({ still: true })).open(B.url), list = await probe.run(() => GC.subjects.map(s => [s.id, GC.content[s.id].topics.map(t => [t.id, t.cards.length])])); await probe.close();
const ids = list.map(x => x[0]), all = list.flatMap(x => x[1]);
const base = [...S.pages, ...S.islands(ids), ...S.windows, ...S.papers, ...S.answers, ...S.topics(all.filter((_, i) => i % 9 === 0).map(t => t[0]))], wide = [...S.pages, ...S.islands(ids), ...S.windows], more = deep ? [...S.topics(all.map(t => t[0])), ...all.flatMap(([id, k]) => S.lessonPages(id, k))] : [];
const asked = args.find(a => a.startsWith('--views='))?.slice(8).split(',').map(x => { const [w, h] = x.split('x').map(parseFloat); return { w, h, phone: x.includes('p'), dark: x.includes('n') }; });
const views = asked || [{ w: 1250, h: 745 }, { w: 390, h: 844, phone: true }, { w: 1250, h: 745, dark: true }, { w: 1366, h: 640 }, { w: 820, h: 1100 }];
const jobs = views.flatMap((v, k) => { const L = [...(k < 3 || asked ? base : wide), ...(k < 2 ? more : [])].filter(s => !only || s[0].includes(only)), size = 14; return [...Array.from({ length: Math.ceil(L.length / size) }, (_, i) => ({ v, L: L.slice(i * size, i * size + size) })), ...(moments && (k < 3 || asked) ? S.moments.filter(s => !only || s[0].includes(only)).map(s => ({ v, L: [s] })) : [])]; });
await pool(jobs, +process.env.JOBS || 6, async ({ v, L }) => {
  const P = await Promise.all([A, B].map(async s => { const p = await (await C.page({ ...v, still: true })).open(s.url); await p.run(S.student); return p; }));
  /* looks twice before it calls something different: some windows open a moment late */
  const diff = async ([name, hash, act]) => { let D = [];
    for (let go = 0; go < 3; go++) { const [x, y] = await Promise.all(P.map(async p => { await p.go(hash, 50 + go * 150); await p.run(`${act};window.__seed(11);await w(${30 + go * 250})`); return p.run(look, LOOK, name === 'toasts'); }));
      const by = new Map(y), off = x.filter(([k, h]) => by.get(k) !== h).map(e => e[0]); D = x.length === y.length ? [] : [`${x.length} elements before, ${y.length} now`]; if (!off.length && !D.length) return []; if (go < 2) continue;
      const few = off.slice(0, 40), [a, b] = await Promise.all(P.map(p => p.run(detail, few))); few.forEach((k, i) => { if (!b[i]) return D.push(`gone: ${k}`); const d = a[i].filter((l, m) => l !== b[i][m]).map(l => { const p = l.slice(0, l.indexOf('=')); return `${p}: ${l.slice(p.length + 1, p.length + 60)} -> ${(b[i].find(m => m.startsWith(p + '=')) || '').slice(p.length + 1, p.length + 60)}`; }); D.push(`${k}  ${d.slice(0, 3).join('; ')}${d.length > 3 ? ` and ${d.length - 3} more` : ''}`); }); if (off.length > 40) D.push(`${off.length - 40} more`); }
    return D; };
  for (const s of L) { n++; const where = `${s[0]} · ${v.w}x${v.h}${v.dark ? ' night' : ''}`;
    try { const D = await diff(s); if (D.length) { bad++; console.log(`DIFFERENT ${where}\n   ${D.slice(0, 5).join('\n   ')}${D.length > 5 ? `\n   and ${D.length - 5} more elements` : ''}`); } } catch (e) { broken.push(`${where}: ${e.message.slice(0, 160)}`); } }
  P.forEach((p, i) => p.errors.slice(0, 2).forEach(e => broken.push(`${i ? 'now' : 'before'}: ${e.slice(0, 160)}`))); await Promise.all(P.map(p => p.close())); });
[...new Set(broken)].slice(0, 25).forEach(b => console.log('COULD NOT CHECK', b));
console.log(`${n} states compared with ${ref} in ${Math.round((Date.now() - t0) / 1000)} s: ${bad ? `${bad} differ` : 'no difference'}${broken.length ? `, ${broken.length} could not be checked` : ''}`);
A.stop(); B.stop(); await C.stop(); await Promise.all([old, now].map(d => rm(d, { recursive: true, force: true }))); process.exit(bad || broken.length ? 1 : 0);
