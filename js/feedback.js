/* Feedback on lesson pages, worked examples and puzzles: helpful or not, and if not, why.
   Votes live in the progress (s.fb) and, for a signed-in student, in feedback/<uid>, which only
   the site's owner reads (Firebase console, or the "Feedback tally" workflow in tools/feedback). */
{
const { esc } = GC;
const WHY = { dc: 'Hard to follow', dm: 'Something is wrong', dt: 'Too short', dl: 'Too long', ds: 'Too easy' };
const reasons = what => ['dc', 'dm', ...(/explanation|example/.test(what) ? ['dt', 'dl'] : ['dl', 'ds'])];
const UP = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 10v10H4V10zM7 10l4-7c1.6 0 2.6 1.2 2.2 2.8L12.6 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.8 20H7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const DOWN = UP.replace('<svg ', '<svg style="transform:rotate(180deg)" ');
const vote = k => (GC.state().fb || {})[k];

/* what: 'page', 'example', 'puzzle' or 'explanation', so the question reads naturally. Yes and No never move.
   After Yes, or after a reason, one line says what was saved, and "Change" opens the question again (open) */
GC.fbBar = (key, what = 'page', open) => { const v = vote(key), down = v && v[0] === 'd', head = `<div class="fb" data-fb="${esc(key)}" role="group" aria-label="Feedback on this ${what}">`;
  if (v && v !== 'd' && !open) return `${head}<p class="fb-ok" role="status"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12.5l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Saved: ${down ? (WHY[v] || 'it did not help').toLowerCase() : 'it helped'}. Thank you.</span></p><button type="button" class="linky" data-fb-open>Change</button></div>`;
  return `${head}<span class="fb-q">Did this ${what} help?</span><span class="fb-two"><button type="button" class="fb-b" data-v="u" aria-pressed="${v === 'u'}" aria-label="Yes, it helped">${UP}<span>Yes</span></button><button type="button" class="fb-b" data-v="d" aria-pressed="${!!down}" aria-label="No, it did not help">${DOWN}<span>No</span></button></span>
    ${down ? `<div class="fb-why"><p role="status">Saved. What was the problem?</p>${reasons(what).map(c => `<button type="button" class="chip" data-v="${c}" aria-pressed="${v === c}">${WHY[c]}</button>`).join('')}</div>` : ''}</div>`; };

/* online too, for a signed-in student. If that does not work now, the line says so; the next sign-in sends all votes again */
let timer = 0;
const later = () => document.querySelectorAll('.fb-ok span').forEach(e => { if (!/online/.test(e.textContent)) e.textContent += ' It goes online later.'; });
const send = () => { clearTimeout(timer); timer = setTimeout(() => { const c = GC.cloud, fb = GC.state().fb; if (c && c.ready && c.feedback && fb) Promise.race([c.feedback(fb), new Promise((_, no) => setTimeout(no, 9000))]).catch(later); }, 1500); };
GC.fbSend = send;

addEventListener('click', e => { const b = e.target.closest('.fb [data-v], .fb [data-fb-open]'); if (!b) return;
  const box = b.closest('.fb'), key = box.dataset.fb, what = box.getAttribute('aria-label').replace('Feedback on this ', ''), open = 'fbOpen' in b.dataset, s = GC.state(), old = (s.fb || {})[key];
  if (!open) { let v = b.dataset.v; if (v === old || (v === 'd' && old && old[0] === 'd')) v = null; /* a second press takes the vote back */
    s.fb = s.fb || {}; if (v) s.fb[key] = v; else delete s.fb[key]; GC.save(); send(); }
  GC.sfx && GC.sfx('tap');
  const t = document.createElement('div'); t.innerHTML = GC.fbBar(key, what, open); const n = t.firstElementChild; box.replaceWith(n);
  (n.querySelector(open ? '[aria-pressed=true]' : `[data-v="${b.dataset.v}"]`) || n.querySelector('[data-fb-open]') || n.querySelector('[data-v]')).focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); });
}
