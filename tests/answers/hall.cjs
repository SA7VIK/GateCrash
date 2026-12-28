// Shared by the checkers of the exam-level questions (<id>-hall.cjs): node tests/answers/toc-hall.cjs. Every checker works its answers out again without looking at them.
module.exports = (sub, load = require('./load.cjs')) => {
  const J = JSON.stringify, Q = Object.fromEntries(GC.content[sub].topics.flatMap(t => (t.sets || []).flatMap(s => s.qs)).filter(q => q.d === 'formal').map(q => [q.id.slice(sub.length + 1), q])), seen = new Set(), out = [];
  const ok = (id, c, x = '') => { seen.add(id); out.push((c ? 'ok  ' : 'BAD ') + id + ' ' + x); };
  /* a number, or the list of right options */
  const is = (id, v) => { const q = Q[id]; if (!q) return ok(id, false, 'no such question'); const w = q.t === 'nat' ? v : [].concat(v).sort(); ok(id, q.t === 'nat' ? Math.abs(q.a - v) <= (q.tol || 0) + 1e-9 : J([].concat(q.a).sort()) === J(w), `says ${J(q.a)}, worked out ${J(w)}`); };
  /* one truth value for each option */
  const opts = (id, L) => is(id, L.map((x, i) => x ? i : -1).filter(i => i >= 0));
  /* settled by an argument that no program can replace: the argument stands in the solution */
  const argued = s => s.split(' ').forEach(id => { seen.add(id); if (!Q[id]) out.push('BAD ' + id + ' no such question'); });
  const plain = h => h.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const rows = id => [...Q[id].q.matchAll(/<tr>(.*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<t[hd]>(.*?)<\/t[hd]>/g)].map(x => plain(x[1])));
  const done = () => { const all = Object.keys(Q), left = all.filter(id => !seen.has(id)); for (const id of all) { const q = Q[id]; if (!q.e || !q.p || q.t !== 'nat' && (GC.notes[q.id] || []).length !== 4) out.push('BAD ' + id + ' has no full solution'); if (/undefined|\[object|:null/.test(J(q))) out.push('BAD ' + id + ' broken text'); }
    if (left.length) out.push('BAD not checked: ' + left.join(' ')); console.log(out.filter(x => process.argv.includes('all') || x.startsWith('BAD')).join('\n')); console.log(sub, all.length, 'exam-level questions, bad:', out.filter(x => x.startsWith('BAD')).length); };
  return { Q, ok, is, opts, argued, plain, rows, done };
};
