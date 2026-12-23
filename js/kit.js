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
}
