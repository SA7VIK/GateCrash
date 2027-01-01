/* What the toys and puzzles of all subjects share: buttons, the line that speaks, parts of a drawing that can be pressed, the dots of the rounds */
{
const { $ } = GC;
const btn = (a, t, x = '') => `<button type="button" class="btn sm ${x}" data-a="${a}" ${x === 'off' ? 'disabled' : ''}>${t}</button>`;
const say = (el, t, k = '') => { const s = $('.say', el); s.className = 'say ' + k; s.innerHTML = t; };
const on = (el, f) => el.onclick = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) f(b.dataset.a, b); };
/* make svg parts work from the keyboard too */
const keys = el => el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-a]')) { e.preventDefault(); const a = e.target.dataset.a; e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); $(`[data-a="${a}"]`, el)?.focus(); } });
const tap = (a, label, inner) => `<g data-a="${a}" class="tap" tabindex="0" role="button" aria-label="${label}">${inner}</g>`;
const pips = (n, k) => `<div class="rounds" aria-label="Round ${Math.min(k + 1, n)} of ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'done' : i === k ? 'now' : ''}"></i>`).join('')}<span>Round ${Math.min(k + 1, n)} of ${n}</span></div>`;

GC.kit = { btn, say, on, keys, tap, pips };
/* filled by js/subjects/<id>/puzzles.js. toys[name](el) runs inside a lesson, play[name](el, win) is the puzzle of a topic */
GC.toys = {}; GC.play = {};

/* ---------- question sets ----------
   Set 1 (qs of a topic, in lessons.js) teaches the idea and clears the topic. Set 2 is more practice in simple words. Set 3 is worded like the real exam. */
const S2 = { h: 'Set 2', sub: 'More practice', note: 'New kinds of questions on the same ideas. They do not change whether the topic is cleared, but each right answer earns XP and a wrong one goes to your mistake book.' };
const S3 = { h: 'Set 3', sub: 'Exam level', note: 'Long, formal and hard, the way GATE words it. Read every condition before you start. If you cannot see what is asked, press “I’m stuck”: the clue says it in plain words.' };
const topic = id => GC.content[id.split('-')[0]].topics.find(t => t.id === id);
/* js/subjects/<id>/sets.js: { topic id: [questions, more questions] } */
GC.sets = SETS => { for (const [id, L] of Object.entries(SETS)) topic(id).sets = [{ ...S2, qs: L.flat() }]; };
/* js/subjects/<id>/hall.js: { topic id: [[short id, type, marks, words, options or number, right options or tolerance], …] }.
   The solution comes later, with why.js: GC.solve({ question id: [how to work it out, the question in plain words, a reason for each option] }) */
GC.hall = H => { for (const [id, L] of Object.entries(H)) topic(id).sets.push({ ...S3, qs: L.map(([k, t, m, q, o, a]) => ({ id: `${id}-${k}`, t, m, d: 'formal', q, ...(t === 'nat' ? { a: o, ...(a ? { tol: a } : {}) } : { o, a }) })) }); };
/* a longer solution of a question outside set 3, in why.js: { question id: [[step, step, …], what to remember, a drawing or table] }. Until it is here, the short one (e) stands */
GC.worked = {}; GC.work = A => Object.assign(GC.worked, A);
/* the exam way: GC.rules[key] = [name, formula, what the letters mean], GC.how[question] = [[keys], [lines]]. Written in tools/solutions/exam, built into why.js */
GC.rules = {}; GC.how = {}; GC.method = (R, H) => { Object.assign(GC.rules, R); Object.assign(GC.how, H); };
/* the parts of a solution: drawing, steps, what to remember, and the exam way with its rule on a plate */
GC.workBits = q => { const w = GC.worked[q.id], h = GC.how[q.id], steps = w ? `<ol class="hp-steps wk">${w[0].map(s => `<li>${s}</li>`).join('')}</ol>` : q.e;
  return { fig: w?.[2] ? `<div class="wk-fig">${w[2]}</div>` : '', steps, keep: w?.[1] ? `<p class="wk-keep"><b>Remember:</b> ${w[1]}</p>` : '',
    how: h ? `<div class="hw-p${h[0].length > 1 ? ' many' : ''}">${h[0].map(k => GC.rules[k]).map(([n, f, say]) => `<div class="hw-r"><span>${n}</span><b>${f}</b>${say ? `<small>${say}</small>` : ''}</div>`).join('')}</div>` : '', lines: h ? `<ul class="hw-l">${h[1].map(l => `<li>${l}</li>`).join('')}</ul>` : '' }; };
GC.workView = q => { const b = GC.workBits(q); return b.fig + b.steps + b.keep; };
GC.solve = A => { for (const [id, [e, p, w]] of Object.entries(A)) { const q = GC.qById(id); if (!q) continue; q.e = e; q.p = p; if (w) GC.notes[id] = w; } };
}
