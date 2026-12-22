/* Feedback on lesson pages, worked examples and puzzles: helpful or not, and if not, why.
   Votes live in the progress (s.fb) and, for a signed-in student, in feedback/<uid>, which only
   the site's owner reads (Firebase console, or the "Feedback tally" workflow in tools/feedback). */
{
const { esc } = GC;
const WHY = [['dc', 'Hard to follow'], ['dm', 'Something is wrong'], ['dl', 'Too long'], ['ds', 'Too easy']];
const UP = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 10v10H4V10zM7 10l4-7c1.6 0 2.6 1.2 2.2 2.8L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const DOWN = UP.replace('<svg ', '<svg style="transform:rotate(180deg)" ');
const vote = k => (GC.state().fb || {})[k];

/* what: 'page', 'example', 'puzzle' or 'explanation', so the question reads naturally */
GC.fbBar = (key, what = 'page') => { const v = vote(key), down = v && v[0] === 'd';
  return `<div class="fb" data-fb="${esc(key)}" role="group" aria-label="Feedback on this ${what}">
    <span class="fb-q">${v ? (down ? 'Thanks. What was the problem?' : 'Thanks, glad it helped.') : `Did this ${what} help?`}</span>
    <button type="button" class="fb-b" data-v="u" aria-pressed="${v === 'u'}" aria-label="Yes, it helped">${UP}<span>Yes</span></button>
    <button type="button" class="fb-b" data-v="d" aria-pressed="${!!down}" aria-label="No, it did not help">${DOWN}<span>No</span></button>
    ${down ? `<span class="fb-why">${WHY.map(([c, t]) => `<button type="button" class="chip" data-v="${c}" aria-pressed="${v === c}">${t}</button>`).join('')}</span>` : ''}</div>`; };

let timer = 0;
const send = () => { clearTimeout(timer); timer = setTimeout(() => { const c = GC.cloud, fb = GC.state().fb; if (c && c.ready && c.feedback && fb) c.feedback(fb).catch(() => {}); }, 1500); };
GC.fbSend = send;

addEventListener('click', e => { const b = e.target.closest('.fb [data-v]'); if (!b) return;
  const box = b.closest('.fb'), key = box.dataset.fb, s = GC.state(), old = (s.fb || {})[key];
  let v = b.dataset.v; if (v === old || (v === 'd' && old && old[0] === 'd')) v = null; /* a second press takes the vote back */
  s.fb = s.fb || {}; if (v) s.fb[key] = v; else delete s.fb[key];
  GC.save(); send(); GC.sfx && GC.sfx('tap');
  const what = box.getAttribute('aria-label').replace('Feedback on this ', ''), t = document.createElement('div');
  t.innerHTML = GC.fbBar(key, what); const n = t.firstElementChild; box.replaceWith(n);
  (n.querySelector(`[data-v="${b.dataset.v}"]`) || n.querySelector('[data-v]')).focus(); });
}
