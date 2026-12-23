/* Loads the lessons, questions, puzzles and cards of every island in Node, without a browser, for the answer checks next to this file.
   The order comes from index.html, so a new file needs no change here. A line that starts with BAD, or "bad: 3", makes the check fail. */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), ROOT = path.join(__dirname, '../..');
/* answers every question with itself, so that code which only touches the page does no harm */
const any = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : any, apply: () => any, construct: () => any });
const no = () => {};
Object.assign(globalThis, { window: globalThis, matchMedia: () => ({ matches: false, addEventListener: no }), addEventListener: no, setInterval: () => 0, requestAnimationFrame: () => 0, ResizeObserver: any, MutationObserver: any, IntersectionObserver: any,
  localStorage: { getItem: () => null, setItem: no, removeItem: no }, document: { addEventListener: no, querySelector: () => null, querySelectorAll: () => [], documentElement: any, createElement: () => any } });
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), files = [...html.matchAll(/<script src="(js\/[^"?]+)/g)].map(m => m[1]);
const ids = 'pds|algo|coa|os|cn|db|cd|toc|dm|em|dl|ga', wanted = new RegExp(`/(core|config|world|(${ids})(-sets|-theme|-play)?|(lessons|sets|scene|puzzles)|cards-\\w+|why-\\w+|why)\\.js$`);
for (const f of files) if (wanted.test(f)) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f });
const log = console.log; console.log = (...a) => { if (/(^|\n)BAD|\bbad: *[1-9]/.test(a.join(' '))) process.exitCode = 1; log(...a); };
module.exports = { fs, ROOT, stub: any };
