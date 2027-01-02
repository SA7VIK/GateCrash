/* Every table, listing and system of equations of js/tables.js holds exactly the numbers of the sentence whose place it takes, and no question still hides a list of pairs in a sentence. */
const { fs, ROOT } = require('./load.cjs'), vm = require('node:vm');
vm.runInThisContext(fs.readFileSync(ROOT + '/js/tables.js', 'utf8'), { filename: 'js/tables.js' });
const { ids, was, lost } = GC.printed, plain = h => h.replace(/<sup>/g, '^').replace(/<sub>/g, '_').replace(/<\/(td|th|tr|div|caption|p)>|<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&gt;/g, '>').replace(/&lt;/g, '<');
const nums = h => new Set((plain(h).match(/(?<![A-Za-z_\d.])\d+(?:[.,]\d+)*/g) || [])), names = h => new Set(plain(h).match(/\b[A-Z][a-z]?\d+\b|\bNULL\b/g) || []);
let bad = 0; const say = t => { bad++; console.log('BAD', t); };
for (const id of lost) say(`${id}: the words that should make room are not in the question`);
for (const id of ids) if (!was[id] && !lost.includes(id)) say(`${id}: no such question`);
/* all: the table says it in another way. A number: it is a word in the sentence */
const WORD = { 'db-txn-x1': 'all', 'dl-km-m4': 'all', 'dl-b2': 'all', 'em-ei23': '4' };
for (const [id, { old, put, table, also }] of Object.entries(was)) { if (WORD[id] === 'all') continue;
  const a = nums(old), b = nums(put + ' ' + table), ok = new Set((also + ' ' + (WORD[id] || '')).match(/\d+/g) || []);
  for (const n of a) if (!b.has(n)) say(`${id}: ${n} is missing in the table`); for (const n of b) if (!a.has(n) && !ok.has(n)) say(`${id}: ${n} is new in the table`); for (const n of ok) if (!b.has(n) || a.has(n)) say(`${id}: ${n} need not be named as new`);
  for (const n of names(old)) if (!names(put + ' ' + table).has(n)) say(`${id}: ${n} is missing in the table`);
  for (const t of table.match(/<table class="facts[\s\S]*?<\/table>/g) || []) { const w = (t.match(/<tr>[\s\S]*?<\/tr>/g) || []).map(r => (r.match(/<t[hd]>/g) || []).length); if (new Set(w).size !== 1 || w.length < 2) say(`${id}: rows of different length, ${w}`); } }
/* a list of pairs such as (2, 5), (4, 7), (1, 8) belongs into a table, unless the pairs are the objects themselves */
const FINE = /^(em-|dm-|ga-|pds-bst|toc-|dl-)/, left = [];
for (const q of GC.allQ()) { const t = plain(q.q.replace(/<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>|<pre[\s\S]*?<\/pre>/g, ' ')), p = t.match(/\((?:\d+|NULL|–)(?:, ?(?:\w+|–))+\)/g) || []; if (p.length >= 3 && !FINE.test(q.id)) left.push(`${q.id} (${p.length} pairs)`); }
for (const x of left) say(`${x}: data in a sentence`);
console.log(`${Object.keys(was).length} tables and listings compared with their sentences, bad: ${bad}`);
