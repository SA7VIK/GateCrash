/* Dark mode. Two parts:
   1. Reading areas (lessons, questions, dialogs, revision): every colour in style.css gets a night version by rule, so new islands need no extra work.
   2. Drawings inside those areas: pale shapes turn dark, bright shapes stay bright, and each label is checked against the shape below it.
   The big scenes (sea, island yards) have hand-made night colours at the end of style.css. */
{
const root = document.documentElement, KEY = 'gatecrash.theme', sys = matchMedia('(prefers-color-scheme: dark)');
const NAVY = '#14284B', LIGHT = '#E9EFFB', CARD = '#1B2946', NIGHT = '#0A1225', SLATE = '#42598D', LINE = '#B4C3E2', GRID = '#3B4C74';
const READ = ['.quest', '.dlg', '.sheet', '.log', '.marks', '.revise'], ART = ['.cert', '.prize', '.stamped', '.google', '.artful'];

/* ---- colours ---- */
const clamp = v => Math.max(0, Math.min(1, v)), lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
const VARS = { ink: NAVY, sea: '#1CA9B7', deep: '#0B5563', sand: '#FFE1A0', yel: '#FFC72C', red: '#E23B1E', org: '#F58A1F', paper: '#FFFFFF', soft: '#EAF6F6', line: NAVY, ok: '#12805C' };
const memo = new Map();
const parse = s => { if (memo.has(s)) return memo.get(s); let c = null, m; const t = s.trim().toLowerCase();
  if (t === 'white') c = [1, 1, 1, 1]; else if (t === 'black') c = [0, 0, 0, 1];
  else if ((m = t.match(/^var\(--(\w+)\)$/))) { c = VARS[m[1]] ? parse(VARS[m[1]]) : null; memo.set(s, c); return c; }
  else if ((m = t.match(/^#([0-9a-f]{3,8})$/))) { const h = m[1].length < 5 ? [...m[1]].map(x => x + x).join('') : m[1]; c = [0, 2, 4, 6].map(i => i < h.length ? parseInt(h.slice(i, i + 2), 16) / 255 : 1); }
  else if ((m = t.match(/^rgba?\(([^)]+)\)$/))) { const v = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); c = [v[0] / 255, v[1] / 255, v[2] / 255, v[3] ?? 1]; }
  if (c) { const [r, g, b] = c.map(lin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), p = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), q = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    const L = .2104542553 * l + .793617785 * p - .0040720468 * q, A = 1.9779984951 * l - 2.428592205 * p + .4505937099 * q, B = .0259040371 * l + .7827717662 * p - .808675766 * q; c = { a: c[3], L, C: Math.hypot(A, B), h: Math.atan2(B, A), Y: .2126 * r + .7152 * g + .0722 * b }; }
  memo.set(s, c); return c; };
const hex = (L, C, h, a = 1) => { const A = C * Math.cos(h), B = C * Math.sin(h), l = (L + .3963377774 * A + .2158037573 * B) ** 3, p = (L - .1055613458 * A - .0638541728 * B) ** 3, q = (L - .0894841775 * A - 1.291485548 * B) ** 3;
  return '#' + [4.0767416621 * l - 3.3077115913 * p + .2309699292 * q, -1.2684380046 * l + 2.6097574011 * p - .3413193965 * q, -.0041960863 * l - .7034186147 * p + 1.707614701 * q, ...(a < 1 ? [a] : [])].map((v, i) => Math.round(clamp(i < 3 ? gam(clamp(v)) : v) * 255).toString(16).padStart(2, '0')).join(''); };
const NY = .0212, litOn = c => (c.Y + .05) / (NY + .05) >= 4.4;
/* what a colour is used for: pale paper, dark ink, or a bright colour of its own */
const kind = c => c.L > .86 && c.C < .118 ? 'pale' : c.L < .4 ? 'dark' : litOn(c) ? 'lit' : 'vivid';
const surface = c => c.C < .006 && c.L > .99 ? CARD : hex(.3 + (1 - c.L) * .7, Math.min(.055, .012 + c.C * .42), c.C < .006 ? 4.6 : c.h);
const bright = c => c.L >= .68 ? null : c.C < .09 ? LIGHT : hex(.82, Math.min(.12, c.C * .75), c.h);

/* ---- 1. night versions of the style rules ---- */
const TOKEN = /var\(--\w+\)|#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g;
const swap = (v, f) => v.replace(TOKEN, t => { const c = parse(t); return (c && f(c, t)) || t; });
const onBg = c => c.a < .5 ? (c.L < .45 && c.a ? `rgba(200,215,255,${c.a})` : null) : kind(c) === 'pale' ? surface(c) : kind(c) === 'dark' && c.L < .33 ? NIGHT : null;
const onLine = c => c.L < .45 ? (c.a < .9 ? `rgba(200,215,255,${c.a + .06})` : c.C < .09 ? 'var(--ink)' : hex(.78, c.C * .7, c.h)) : c.L > .86 && c.C < .118 && c.a > .5 ? GRID : null;
const decls = css => css.split(/;(?=(?:[^"]*"[^"]*")*[^"]*$)(?![^(]*\))/).map(d => { const i = d.indexOf(':'); return i < 0 ? null : [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }).filter(Boolean);
const nightRule = css => { const D = decls(css), out = []; let lit = false, pale = false, ownText = D.some(([p]) => p === 'color');
  for (const [p, v] of D) if (/^background(-color|-image)?$/.test(p) && !v.includes('url(')) { const T = (v.match(TOKEN) || []).map(parse).filter(c => c && c.a > .5), n = swap(v, onBg); out.push([p, n]); if (T.length && T.every(c => kind(c) === 'lit')) lit = true; if (T.length && T.every(c => kind(c) === 'pale')) pale = true; }
  if (lit) { out.push(['--ink', NAVY]); if (!ownText) out.push(['color', NAVY]); } else if (pale) { out.push(['--ink', LIGHT]); if (!ownText) out.push(['color', LIGHT]); }
  for (const [p, v] of D) { if (/^background/.test(p)) continue; let n = v;
    if (p === 'color' && !lit) n = swap(v, c => bright(c)); else if (p === 'fill') n = swap(v, onBg); else if (/^(border|outline)/.test(p) || p === 'stroke') n = lit ? v : swap(v, onLine); else if (p === 'box-shadow') n = swap(v, c => c.L < .45 ? NIGHT : null);
    if (n !== v || p === 'color' || p === 'fill') out.push([p, n]); }
  return out.map(([p, v]) => `${p}:${v}`).join(';'); };
const where = `:where(${READ.flatMap(s => [s, s + ' *'])}):not(:where(${ART.flatMap(s => [s, s + ' *'])}))`;
const nightSel = text => { const L = []; let d = 0, s = ''; for (const ch of text) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { L.push(s); s = ''; } else s += ch; } L.push(s);
  return L.map(x => x.trim()).filter(x => !/^(:root|html|body|\*)/.test(x)).map(x => { const m = x.match(/::?(before|after|placeholder|backdrop|marker|-webkit[\w-]*|-moz[\w-]*)\b.*$/), k = m ? m.index : x.length; return `html[data-theme=dark] ${x.slice(0, k)}${where}${x.slice(k)}`; }).join(','); };
const nightSheet = () => { let out = ''; const walk = (rules, wrap) => { let s = ''; for (const r of rules) { if (r.selectorText) { const css = nightRule(r.style.cssText), sel = css && nightSel(r.selectorText); if (css && sel) s += `${sel}{${css}}\n`; } else if (r.media && r.cssRules) s += walk(r.cssRules, r.media.mediaText); } return wrap && s ? `@media ${wrap}{${s}}` : s; };
  for (const sh of document.styleSheets) { if (!/style\.css/.test(sh.href || '')) continue; try { const R = [...sh.cssRules], cut = R.findIndex(r => r.selectorText === '.night-starts-here'); out += walk(cut < 0 ? R : R.slice(0, cut)); } catch (e) {} } return out; };
let sheet;
const makeSheet = () => { if (sheet) return; sheet = document.createElement('style'); sheet.id = 'night'; sheet.textContent = nightSheet(); const own = [...document.querySelectorAll('link[rel=stylesheet]')].pop(); own.before(sheet); };

/* ---- 2. drawings ---- */
const SHAPES = 'rect,circle,ellipse,path,polygon,polyline,line,text,g,tspan';
const paint = svg => {
  const R = [], box = svg.getBoundingClientRect(); if (!box.width) return;
  const set = (el, k, v) => { if (v) { el.style[k] = v; el.setAttribute('data-dusk', ''); } };
  const inh = (el, k) => { const p = el.closest(`[${k}]`); return p && svg.contains(p) ? p.getAttribute(k) : null; };
  const hits = (s, x, y) => { const r = s.r; if (x < r.left - .5 || x > r.right + .5 || y < r.top - .5 || y > r.bottom + .5) return false; if (!/^(path|polygon)$/.test(s.el.tagName)) return true; try { const p = new DOMPoint(x, y).matrixTransform(s.el.getScreenCTM().inverse()); return s.el.isPointInFill(p); } catch (e) { return true; } };
  const under = r => { const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2; for (let i = R.length; i--;) if (hits(R[i], x, y)) return R[i]; return null; };
  const late = [];
  for (const el of svg.querySelectorAll(SHAPES)) {
    if (el.closest('defs,.artful')) continue;
    const tag = el.tagName, fs = inh(el, 'fill'), ss = inh(el, 'stroke'), f = fs && fs !== 'none' ? parse(fs) : null, k = ss && ss !== 'none' ? parse(ss) : null;
    if (tag === 'g') continue;
    const r = el.getBoundingClientRect();
    if (tag === 'text' || tag === 'tspan') { if (tag === 'tspan' && !el.hasAttribute('fill')) continue; const u = under(r), on = u ? u.on : 'night', c = f || { L: .25, C: .08, h: 4.6, a: 1 };
      if (u && kind(c) !== 'dark' && u.late) u.late.text = true;
      if (on === 'lit') set(el, 'fill', fs || NAVY); else if (!fs && getComputedStyle(el).fill === 'rgb(255, 255, 255)') ; else set(el, 'fill', bright(c) || fs);
      if (k && on !== 'lit' && k.L > .8) set(el, 'stroke', CARD); continue; }
    const u = under(r), on = u ? u.on : 'night', solid = f && (parseFloat(inh(el, 'opacity') ?? 1) * parseFloat(inh(el, 'fill-opacity') ?? 1)) >= .5 && f.a > .5, area = r.width * r.height; let mine = null;
    if (f && !solid) { if (f.L < .4) set(el, 'fill', LINE); else set(el, 'fill', fs); }
    else if (f) { const kd = kind(f);
      if (kd === 'pale') { if (on === 'lit' || on === 'vivid') { mine = 'lit'; set(el, 'fill', fs); } else { mine = 'night'; set(el, 'fill', surface(f)); } }
      else if (kd === 'dark') { if (on === 'lit') { mine = 'dark'; set(el, 'fill', fs); } else { mine = 'dark'; } }
      else { mine = kd; set(el, 'fill', fs); } }
    const me = { el, r, on: mine }; if (mine) { R.push(me); if (mine === 'dark' && on !== 'lit') { me.late = { el, area, c: f, text: false }; late.push(me.late); } }
    if (k) { const lit = mine === 'lit' || mine === 'vivid' || (!mine && on === 'lit' && area < 2600);
      if (k.L < .4) set(el, 'stroke', lit ? ss : k.C > .12 ? hex(.78, k.C * .7, k.h) : LINE); else if (k.L > .86 && k.C < .118 && on === 'night' && !lit) set(el, 'stroke', mine ? LINE : GRID); else set(el, 'stroke', ss); }
  }
  for (const d of late) set(d.el, 'fill', d.text || d.area > 2400 ? (d.c.C > .09 ? hex(.42, d.c.C, d.c.h) : SLATE) : bright(d.c) === LIGHT ? LINE : bright(d.c));
};
const reading = el => el.closest(READ.join()) && !el.closest(ART.join());
const outer = el => { let s = el.closest('svg'); while (s && s.parentElement && s.parentElement.closest('svg')) s = s.parentElement.closest('svg'); return s; };
/* colours written straight into a style="" */
const inline = el => { if (!reading(el) || el.closest('svg') || el.hasAttribute('data-os')) return; const s = el.getAttribute('style'), n = nightRule(s); if (n) { el.setAttribute('data-os', s); el.setAttribute('style', s + ';' + n); } };
const work = nodes => { const S = new Set(); for (const n of nodes) { if (n.nodeType !== 1) continue; const o = n.closest('svg') && outer(n); if (o) S.add(o); else { for (const s of n.querySelectorAll('svg')) S.add(outer(s)); if (n.matches('[style*="background"],[style*="color"]')) inline(n); n.querySelectorAll('[style*="background"],[style*="color"]').forEach(inline); } }
  for (const s of S) if (s.isConnected && reading(s)) paint(s); };
const eye = new MutationObserver(L => { const N = new Set(); for (const m of L) { if (m.type === 'attributes') N.add(m.target); else for (const n of m.addedNodes) N.add(n); } work(N); eye.takeRecords(); });
const clean = () => { document.querySelectorAll('[data-dusk]').forEach(e => { e.style.removeProperty('fill'); e.style.removeProperty('stroke'); e.removeAttribute('data-dusk'); }); document.querySelectorAll('[data-os]').forEach(e => { e.setAttribute('style', e.getAttribute('data-os')); e.removeAttribute('data-os'); }); };

/* ---- the switch ---- */
let mode = null; try { mode = localStorage.getItem(KEY); } catch (e) {}
const dark = () => mode ? mode === 'dark' : sys.matches;
const apply = () => { const d = dark(); if (d) makeSheet(); root.dataset.theme = d ? 'dark' : 'light'; root.style.colorScheme = d ? 'dark' : 'light';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = d ? NIGHT : NAVY;
  eye.disconnect(); if (document.body) { if (d) { work([document.body]); eye.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['fill', 'stroke'] }); } else clean(); } };
window.Night = { on: dark, toggle() { mode = dark() ? 'light' : 'dark'; try { localStorage.setItem(KEY, mode); } catch (e) {} const go = () => { apply(); }; if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(go); else go(); } };
sys.addEventListener('change', () => { if (!mode) { apply(); window.GC && GC.hud && GC.hud(); } });
apply(); addEventListener('DOMContentLoaded', apply);
}
