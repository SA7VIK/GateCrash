/* Three small jobs a day, paid in coins. They hang on the board in the harbour.
   1. The repair: ten mistakes (js/repair.js). 2. Five questions in exam wording (set 3) from topics that were started. 3. Five questions from the weakest topic.
   Questions pay XP only once, so the jobs keep something to win for every day. Trying is enough: a careless click lands in the mistake book, that is price enough.
   It does not matter where a question is answered: every answer, exam or shown solution reports here (GC.jobTried).
   state.job = { d: day, t: the topic of that day, f: { set 3 tried }, w: { tried in that topic } }, state.jobs = { day: 1 exam job done + 2 topic job done }, state.weak = { topic: day it was the job } */
{
const { $, esc } = GC, S = () => GC.state(), GOAL = 5, PAY = 15, REST = 3, N = '#14284B', F = `stroke="${N}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const size = o => Object.keys(o || {}).length, begun = () => GC.focus().filter(f => !f.fresh);
/* the started topic with most marks still to win. A topic that was the job lately has a rest */
const weakest = n => { const L = begun(), w = S().weak; return (L.find(f => !(n - (w[f.t.id] ?? -99) <= REST)) || L[0])?.t.id || ''; };
const now = () => { const s = S(), n = GC.dayN(); if (s.job?.d !== n) s.job = { d: n, t: weakest(n), f: {}, w: {} }; else if (!s.job.t) s.job.t = weakest(n); return s.job; };
const topic = id => GC.subjects.flatMap(s => GC.content[s.id].topics).find(t => t.id === id);
const pool = () => begun().flatMap(f => GC.topicQs(f.t).filter(q => q.d === 'formal').map(q => ({ q, f })));
const examGoal = () => Math.min(GOAL, pool().length);
GC.jobCoins = () => Object.values(S().jobs).reduce((a, b) => a + (b & 1) + (b >> 1 & 1), 0) * PAY;
/* the three of today. none: there is nothing to do for it yet */
GC.jobs = () => { const j = now(), M = GC.mend(), b = S().jobs[j.d] || 0, t = topic(j.t), ex = examGoal();
  return [{ k: 'fix', h: 'Repair the ship', p: M.goal ? `${M.goal} question${M.goal === 1 ? '' : 's'} from your mistake book.` : 'No mistake is due today. Enjoy it.', goal: M.goal, got: M.goal - M.left.length, done: M.done, none: !M.goal, pay: GC.MENDPAY, href: '#mistakes-fix' },
    { k: 'exam', h: 'Exam wording', p: ex ? `${ex} questions worded like the real paper.` : 'Open your first topic, then this job begins.', goal: ex, got: b & 1 ? ex : Math.min(ex, size(j.f)), done: !!(b & 1), none: !ex, pay: PAY, href: '#job-exam' },
    { k: 'weak', h: 'Your weakest topic', p: t ? `${GOAL} questions: ${esc(t.name)}.` : 'Open your first topic, then this job begins.', goal: t ? GOAL : 0, got: b & 2 ? GOAL : Math.min(GOAL, size(j.w)), done: !!(b & 2), none: !t, pay: PAY, href: '#job-weak' }]; };
GC.jobsLine = () => { const L = GC.jobs().filter(x => !x.none); return L.length ? `${L.filter(x => x.done).length} of ${L.length}` : 'none yet'; };
GC.jobTried = id => { const s = S(), j = now(), b = s.jobs[j.d] || 0, q = GC.qById(id), h = GC.qHome(id); if (!q || !h) return; let won = 0;
  if (q.d === 'formal' && !(b & 1)) { j.f[id] = 1; if (size(j.f) >= Math.max(1, examGoal())) won = 1; }
  else if (h.t?.id === j.t && !(b & 2)) { j.w[id] = 1; if (size(j.w) >= GOAL) { won = 2; s.weak[j.t] = j.d; } }
  if (!won) return; s.jobs[j.d] = b | won; setTimeout(() => { GC.save(); GC.sfx('win'); GC.confetti(80); GC.toast('Job done', `+${PAY} coins`); GC.hud(); }, 350); };

/* ---------- which questions ---------- */
const askExam = n => { const j = now(), s = S(), per = {}, v = ({ q, f }) => (s.miss[q.id] ? 0 : s.q[q.id]?.ok ? 1 : s.q[q.id] ? 2 : 4) * 100 + f.worth * 10;
  const L = pool().filter(x => !j.f[x.q.id]).map(x => [v(x), x]).sort((a, b) => b[0] - a[0] || (a[1].q.id < b[1].q.id ? -1 : 1)).map(x => x[1]), one = [], more = []; for (const x of L) (per[x.f.t.id] = (per[x.f.t.id] || 0) + 1) > 1 ? more.push(x) : one.push(x); return [...one, ...more].slice(0, n).map(x => x.q); };
const askWeak = n => { const j = now(), s = S(), v = q => (s.miss[q.id] ? 6 : !s.q[q.id] ? 0 : s.q[q.id].first ? 5 : 3) + (q.d === 'formal' ? 1 : 0); return GC.topicQs(topic(j.t)).filter(q => !j.w[q.id]).map((q, i) => [v(q), i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).map(x => x[2]); };

/* ---------- pictures ---------- */
const ART = {
  fix: `<path d="M-30 12l52-10 4 15-52 10z" fill="#C98445" ${F}/><circle cx="-20" cy="18" r="2" fill="${N}"/><circle cx="17" cy="11" r="2" fill="${N}"/><g transform="rotate(28 4 -8)"><path d="M0-14h8v32h-8z" fill="#FFE1A0" ${F}/><path d="M-13-28h26q10 0 13 8-6-2-11 2v4h-28z" fill="#8E99A6" ${F}/></g>`,
  exam: `<path d="M-23-29h40v56h-40z" fill="#fff" ${F}/><path d="M-15-19h24M-15-11h16" ${F}/><g ${F}><circle cx="-12" cy="0" r="3.500" fill="#fff"/><circle cx="-12" cy="11" r="3.500" fill="${N}"/></g><path d="M-3 0h12M-3 11h8" stroke="${N}" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/><path d="M28-20l5 5-19 25-9 5 3-10z" fill="#FFC72C" ${F}/><path d="M8 5l6 5" ${F}/>`,
  weak: `<circle r="28" fill="#fff" ${F}/><circle r="19" fill="#E23B1E" ${F}/><circle r="10" fill="#fff" ${F}/><circle r="3" fill="${N}"/><path d="M1-1l22-22" ${F}/><path d="M20-20l2-10 8-3 0 7 7 0-3 8-10 2z" fill="#FFC72C" ${F}/>` };
GC.jobPic = (k, w = 64) => `<svg class="jb-pic" viewBox="-36 -36 74 72" width="${w}" aria-hidden="true">${ART[k]}</svg>`;

/* ---------- the board in the harbour ---------- */
GC.jobBoard = () => GC.jobs().map(x => `<article class="jb${x.done ? ' done' : x.none ? ' none' : ''}">${GC.jobPic(x.k)}<div><h3>${x.h}</h3><p>${x.p}</p>${x.goal ? GC.planks({ goal: x.goal, left: { length: x.goal - x.got } }) : ''}</div>
  <div class="jb-act">${GC.coinsOf(x.pay)}${x.done ? '<b class="jb-ok">Done</b>' : `<a class="btn sm${x.none ? ' off' : ''}" ${x.none ? 'aria-disabled="true"' : `href="${x.href}"`}>${x.got ? 'Go on' : 'Start'}</a>`}</div></article>`).join('');

/* ---------- a round of questions for a job ---------- */
const next = k => GC.jobs().find(x => !x.done && !x.none && x.k !== k);
GC.nextJob = k => { const x = next(k); return x ? `<a class="btn" href="${x.href}">Next job: ${x.h}</a>` : ''; };
GC.jobPage = (app, h) => { const k = h.slice(4), J = GC.jobs().find(x => x.k === k); if (!J || J.none || k === 'fix') { location.hash = 'harbour'; return; }
  const get = () => GC.jobs().find(x => x.k === k), qs = (k === 'exam' ? askExam : askWeak)(J.done ? GOAL : J.goal - J.got), done = {}, n = qs.length; if (!n) { location.hash = 'harbour'; return; } const paid = J.done, right = () => Object.values(done).filter(Boolean).length;
  app.innerHTML = `<section class="quest-top mk-top pr-top qz-run"><div class="wrap"><a class="back" href="#harbour">Back to the harbour</a><h1>${J.h}</h1><p class="mk-count"></p></div></section><section class="quest"><div class="wrap" id="quiz"></div></section>`;
  GC.quiz($('#quiz', app), qs, { from: 0, one: true, mark: q => q.id in done ? { ok: done[q.id] } : null,
    note: i => { const q = qs[i], x = get(); $('.mk-count', app).innerHTML = `${GC.planks({ goal: x.goal, left: { length: x.goal - x.got } })}<span>${q ? `Question ${i + 1} of ${n}` : `${right()} of ${n} right`}</span>`; if (!q) return ''; const w = GC.qHome(q.id); return `<b>${esc(w.s.name)}, ${esc(w.t.name)}.</b>`; },
    on: (ok, q) => { done[q.id] = ok; },
    say: q => done[q.id] ? '' : `<p class="qz-say">It is in your mistake book now. <a href="#${GC.qHome(q.id).t.id}">Read ${esc(GC.qHome(q.id).t.name)} again</a></p>`,
    end: () => { const x = get(), left = n - Object.keys(done).length, r = right(); if (left || !x.done) return `<h2>${r} of ${n} right</h2><p>${left} question${left === 1 ? '' : 's'} not answered yet. Pick ${left === 1 ? 'it' : 'one'} by its number.</p><div class="row"><a class="btn" href="#harbour">Back to the harbour</a></div>`;
      const more = GC.nextJob(k), all = !next(k); return `<div class="rp-end"><div class="jb-prize">${GC.jobPic(k, 150)}</div><div><h2>${all ? 'All jobs are done' : 'Job done'}</h2><p>${r === n ? `All ${n} right.` : r ? `${r} of ${n} right. The rest is in your mistake book.` : 'None right this time. They are in your mistake book, so you get another try.'}${paid ? '' : ` <b>${PAY} coins</b> lie in your purse.`}${all ? ' New ones hang there tomorrow.' : ''}</p><div class="row">${more || '<a class="btn" href="#">Back to the map</a>'}<a class="btn ghost" href="#harbour">To the harbour</a></div></div></div>`; } }); };
}
