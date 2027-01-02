/* Longer solutions: written here, built into the end of js/subjects/<id>/why.js.
     node tools/solutions/build.cjs           after a change here, then tools/stamp.py
     exam/<subject>.cjs holds the exam way: the rule and the numbers in it. tests/answers/ways.cjs works every line out again
     node tools/solutions/build.cjs --check   only looks whether both agree (the test "files" does this)
   Each file here gives { subject: { question id: [[step, step, …], what to remember, a drawing] } }. The helpers for tables, drawings,
   long division and matrices are in lib.cjs; ^{ } raises and _{ } lowers. Every number is checked against the answer by tests/run.mjs solutions. */
const fs = require('fs'), path = require('path'), { fin } = require('./lib.cjs'), all = {}, check = process.argv.includes('--check'), ROOT = path.join(__dirname, '../..');
for (const f of fs.readdirSync(__dirname).filter(f => /\.cjs$/.test(f) && !/^(lib|build)\./.test(f)).sort()) for (const [s, o] of Object.entries(require('./' + f))) Object.assign(all[s] ||= {}, o);
const q = s => "'" + fin(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'", MARK = '\n/* longer solutions, built by tools/solutions/build.cjs. Change them there, not here */\n'; let n = 0, figs = 0, bad = 0, ways = 0;
/* exam/<subject>.cjs: { rules: { key: [name, formula, what the letters mean] }, how: { question: ['key key', `one thought per line, **answer**`] } } */
const exam = s => { const p = path.join(__dirname, 'exam', s + '.cjs'); if (!fs.existsSync(p)) return ''; const { rules, how } = require(p), strong = x => x.replace(/\*\*(.+?)\*\*(?!\*)/g, '<b>$1</b>'), used = new Set;
  const H = Object.entries(how).map(([id, [keys, lines]]) => { ways++; const K = keys.split(' '); K.forEach(k => { if (!rules[k]) { bad++; console.log(`BAD ${id}: no rule ${k}`); } used.add(k); }); return `'${id}': [[${K.map(k => `'${s}.${k}'`).join(', ')}], [${lines.trim().split('\n').map(l => q(strong(l.trim()))).join(', ')}]]`; });
  return 'GC.method({\n' + Object.entries(rules).filter(([k]) => used.has(k)).map(([k, r]) => `'${s}.${k}': [${r.map(x => q(x)).join(', ')}]`).join(',\n') + '\n}, {\n' + H.join(',\n') + '\n});\n'; };
for (const f of fs.readdirSync(path.join(__dirname, 'exam'))) all[f.replace('.cjs', '')] ||= {};
for (const [s, o] of Object.entries(all)) { const p = path.join(ROOT, 'js/subjects', s, 'why.js'), old = fs.readFileSync(p, 'utf8'), i = old.indexOf(MARK);
  const t = (i >= 0 ? old.slice(0, i) : old).trimEnd() + '\n' + MARK + 'GC.work({\n' + Object.entries(o).map(([id, [steps, keep, fig]]) => { n++; if (fig) figs++; return `'${id}': [[${steps.map(q).join(', ')}], ${q(keep || '')}${fig ? ', ' + q(fig) : ''}]`; }).join(',\n') + '\n});\n' + exam(s);
  if (t !== old) { if (check) { bad++; console.log(`BAD js/subjects/${s}/why.js does not agree with tools/solutions`); } else fs.writeFileSync(p, t); } }
console.log(`${n} solutions, ${figs} drawings, ${ways} exam ways`); process.exit(bad ? 1 : 0);
