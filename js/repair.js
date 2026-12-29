/* The daily repair: ten questions from the mistake book keep the ship whole.
   Why ten: every mistake comes back at least three times, so with 40 new questions a day about 60 are due every day. Nobody does that, and a red 180 only scares people away.
   So the site picks the ten that are worth most marks, and only skipping counts: a day on which you studied, mistakes were due, and not one of them was tried.
   Days without study never count. Trying is enough, a wrong answer repairs as well. One full repair makes everything good again.
   state.mend = { d: day, ids: the ten of that day }, state.mends = { day: 1 some tried, 2 all }, state.mend0 = the first day that counts, state.sailOn = the day on which "Sail on anyway" was pressed.
   Whether one of the ten is done is not saved: every try moves it to a later day (js/core.js), and that is enough to know */
{
const { $, esc } = GC, S = () => GC.state(), GOAL = 10, STEPS = [1, 3, 5], STUDY = 600, ASKED = 5;
GC.MENDPAY = 25;
const keyOf = n => { const d = new Date(); d.setDate(d.getDate() + n - GC.dayN()); return GC.day(d); };
/* worth most marks first, a little more for those that wait long or are nearly beaten. Never more than three from one topic while others wait. The same list on every device */
const pick = (L, n) => { const s = S(), v = id => { const { s: sub, t } = GC.qHome(id), r = s.miss[id]; return (t ? GC.topicWorth(sub, t) : sub.avg / 9) * (1 + Math.min(14, n - r.d) / 14) * (r.b ? 1.2 : 1) * (GC.qById(id).m === 2 ? 1.1 : 1); };
  const by = L.filter(id => GC.qHome(id)).map(id => [v(id), id]).sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1)).map(x => x[1]), n3 = {}, first = [], rest = []; for (const id of by) { const k = GC.qHome(id).t?.id || id.split('-')[0]; (n3[k] = (n3[k] || 0) + 1) > 3 ? rest.push(id) : first.push(id); }
  return [...first, ...rest].slice(0, GOAL); };
/* goal: how many today, left: which are still open, done: all tried today, skip: study days without a try, k: 0 whole, 1 a patch, 2 a leak, 3 leaning */
GC.mend = () => { const s = S(), n = GC.dayN(), due = GC.missDue(), M = s.mends; s.mend0 ??= n; if (s.mend?.d !== n || (!s.mend.ids.length && due.length)) s.mend = { d: n, ids: pick(due, n) };
  const left = s.mend.ids.filter(id => s.miss[id]?.d <= n), done = M[n] === 2 || (s.mend.ids.length > 0 && !left.length), oldest = Math.min(...due.map(id => s.miss[id].d)); let skip = 0;
  if (due.length && !done && !['calm', 'day'].includes(GC.phase())) for (let d = n - 1; d >= s.mend0 && d >= oldest && M[d] !== 2; d--) { const x = s.days[keyOf(d)]; if (!M[d] && x && (x.s >= STUDY || x.q >= ASKED)) skip++; }
  return { goal: s.mend.ids.length, left, done, due: due.length, skip, k: STEPS.filter(x => skip >= x).length, mins: Math.max(5, Math.round(left.length * 1.5 / 5) * 5) }; };
GC.mendCoins = () => Object.values(S().mends).filter(x => x === 2).length * GC.MENDPAY;
/* called by core.js after a mistake that was due has been tried, wherever that was */
GC.mended = () => { const s = S(), n = GC.dayN(); if (s.mends[n] === 2) return; const ids = s.mend?.d === n ? s.mend.ids : [], open = ids.some(id => s.miss[id]?.d <= n); if (!ids.length || open) { s.mends[n] = 1; return; }
  s.mends[n] = 2; setTimeout(() => { GC.save(); GC.sfx('win'); GC.confetti(110); GC.toast('Ship repaired', `+${GC.MENDPAY} coins`); GC.hud(); }, 350); };

/* ---------- words ---------- */
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
GC.mendWord = (m = GC.mend()) => m.done ? 'Repaired today. The rest of the book can wait.' : !m.goal ? 'Your ship is in good shape.' : ['Your ship is in good shape. Keep it that way.', 'Your ship needed a patch.', 'Your ship has a leak, and the chests stay shut.', 'Your ship leans to one side.'][m.k];
GC.planks = m => `<span class="planks" role="img" aria-label="${m.goal - m.left.length} of ${m.goal} repaired">${Array.from({ length: m.goal }, (_, i) => `<i${i < m.goal - m.left.length ? ' class="on"' : ''}></i>`).join('')}</span>`;

/* ---------- a new topic while the ship leans: first the repair is offered. Nobody is locked out ---------- */
const fresh = t => { const p = GC.tp(t); return !p.cards && !p.worked && !S().cleared[t.id] && !t.qs.some(q => S().q[q.id]); };
GC.mendFirst = t => fresh(t) && S().sailOn !== GC.dayN() && GC.mend().k === 3;
GC.mendStop = (app, sub, t) => { const m = GC.mend(); GC.mendThen = t.id; document.body.dataset.isle = ''; document.body.dataset.page = 'mistakes'; /* not in the clothes of the island */
  app.innerHTML = `<section class="quest-top pr-top"><div class="wrap"><a class="back" href="#${sub.id}">Back to ${esc(sub.place)}</a><h1>First a quick repair</h1></div></section>
  <section class="quest rp-stop"><div class="wrap"><div class="rp-sea">${GC.boat(GC.rank(), 260, true)}</div><div class="rp-say"><p class="big">You studied on ${m.skip} days without a look into your mistake book. Your ship has taken in water.</p><p><b>${many(m.left.length, 'question')}, about ${m.mins} minutes,</b> and it is whole again. Trying is enough: a wrong answer counts as well. Then ${esc(t.name)} waits for you.</p>
    <div class="row"><a class="btn big" href="#mistakes-fix">Repair now</a><button class="btn ghost" type="button" data-sail>Sail on anyway</button></div></div></div></section>`;
  $('[data-sail]', app).onclick = () => { S().sailOn = GC.dayN(); GC.save(); GC.sfx('splash'); dispatchEvent(new HashChangeEvent('hashchange')); }; };
/* what comes after the last question of a repair */
GC.mendEnd = r => { const m = GC.mend(), t = GC.mendThen && GC.subjects.flatMap(s => GC.content[s.id].topics).find(t => t.id === GC.mendThen); if (!m.done) return '';
  return `<div class="rp-end"><div class="prize">${GC.boat(GC.rank(), 170, true)}</div><div><h2>Your ship is whole again</h2><p>${r >= m.goal ? `All ${m.goal} right. They come back a little later, to make sure they stay.` : `${r} right, and the rest comes back tomorrow.`} <b>${GC.MENDPAY} coins</b> lie in your purse.</p><div class="row">${t ? `<a class="btn" href="#${t.id}">On to ${esc(t.name)}</a><a class="btn ghost" href="#harbour">To the harbour</a>` : `${GC.nextJob('fix') || '<a class="btn" href="#">Back to the map</a>'}<a class="btn ghost" href="#harbour">To the harbour</a>`}</div></div></div>`; };
}
