/* Build a set (#drill): practice across subjects, chosen by topic, kind of question, source and length.
   Two ways to sit it: "check as I go" (#drill-set, kept in s.drillSet = { ids, done: { id: 1 right | 0 wrong first time }, name, opt })
   and "timed" (#drill-go, the exam hall's own paper screen, kept in s.drillRun until it is handed in).
   s.drillOpt remembers the last choices. */
{
const { $, $$, esc } = GC, S = () => GC.state();
const BLANK = { subs: [], tops: [], t: '', d: '', seen: '', n: 10 };
const opt = () => ({ ...BLANK, ...(S().drillOpt || {}) });
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const KIND = [['', 'Any kind'], ['mcq', 'Choose one'], ['msq', 'Choose all that apply'], ['nat', 'Type a number']];
const FROM = [['', 'Any source'], ['pyq', 'Previous years only'], ['hard', 'Tough only']];
const SEEN = [['', 'New ones first'], ['new', 'Only new to me'], ['bad', 'Only ones I got wrong']];
const SIZE = [5, 10, 20, 30];

/* questions never tried come first, then the ones tried longest ago in no fixed order */
GC.freshFirst = L => { const q = S().q; return [...GC.shuffle(L.filter(x => !q[x.id])), ...GC.shuffle(L.filter(x => q[x.id]))]; };
const pool = o => { const st = S(); return GC.allQ().filter(q => { const w = GC.qHome(q.id); if (!w) return false;
  if (o.subs.length && !o.subs.includes(w.s.id)) return false;
  if (o.tops.length && !(w.t && o.tops.includes(w.t.id))) return false;
  if (o.t && q.t !== o.t) return false; if (o.d && q.d !== o.d) return false;
  return o.seen === 'new' ? !st.q[q.id] : o.seen === 'bad' ? !!st.miss[q.id] || st.q[q.id]?.first === false : true; }); };
const pick = o => GC.shuffle(GC.freshFirst(pool(o)).slice(0, o.n));
const marksOf = L => L.reduce((a, q) => a + q.m, 0), mins = m => Math.max(1, Math.round(m * GC.PACE / 60));

/* ---------- sets that need no choosing ---------- */
const weakTops = () => GC.focus().filter(f => f.tried >= 3 && f.know < .75).slice(0, 5);
const READY = [
  { k: 'pyq', h: 'Past-paper sprint', p: '20 previous-year questions from all over the syllabus, against the clock.', o: { d: 'pyq', n: 20 }, timed: true },
  { k: 'msq', h: 'Choose all that apply', p: 'Ten in a row. A half-right answer earns nothing here, so check every option.', o: { t: 'msq', n: 10 } },
  { k: 'nat', h: 'Type a number', p: 'Ten to work out on paper, with no options to lean on.', o: { t: 'nat', n: 10 } },
  { k: 'weak', h: 'My weak topics', p: '', o: { n: 15 } }];
const readyList = () => READY.map(r => { if (r.k !== 'weak') return r; const W = weakTops(); return W.length ? { ...r, p: `15 questions from ${W.length === 1 ? W[0].t.name : `${W.slice(0, 2).map(f => f.t.name).join(', ')}${W.length > 2 ? ` and ${W.length - 2} more` : ''}`}.`, o: { ...r.o, tops: W.map(f => f.t.id) } } : null; }).filter(Boolean);
GC.drillCard = () => `<div class="pr-card dr-card"><h3>Build a set</h3><p class="pr-what">Mix any subjects, pick the kind of question, and sit it with or without a clock.</p><div class="pr-act">${readyList().map(r => `<a class="btn sm${r.k === 'pyq' ? ' hot' : ''}" href="#drill-${r.k}">${r.h}</a>`).join('')}<a class="btn sm" href="#drill">Choose my own</a></div></div>`;

/* ---------- starting ---------- */
GC.startSet = (qs, name, o) => { if (!qs.length) return; S().drillSet = { ids: qs.map(q => q.id), done: {}, name, ...(o ? { opt: o } : {}) }; GC.save(); if (location.hash === '#drill-set') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = 'drill-set'; };
const startTimed = (qs, name) => { const go = () => { S().drillRun = { k: 'set', name, ids: qs.map(q => q.id), V: {}, mk: {}, seen: {}, tm: {}, i: 0, secs: marksOf(qs) * GC.PACE, left: marksOf(qs) * GC.PACE }; GC.save(); location.hash = 'drill-go'; };
  if (!S().drillRun) return go();
  const d = GC.dialog('<h2>Start a new set?</h2><p>The timed set you have not handed in will be thrown away.</p><button class="btn" id="yes">Start the new one</button>', 'Keep the old one'); $('#yes', d).onclick = () => { d.close(); go(); }; };
const begin = (o, name, timed) => { const qs = pick(o); if (qs.length) timed ? startTimed(qs, name) : GC.startSet(qs, name, o); };
const nameOf = o => { const c = o.subs.length === 1 ? GC.sub(o.subs[0]).name : o.subs.length === 2 ? o.subs.map(x => GC.sub(x).short).join(' and ') : o.subs.length ? `Mix of ${o.subs.length} subjects` : 'All subjects', t = o.tops.length === 1 ? GC.content[o.subs[0]]?.topics.find(t => t.id === o.tops[0])?.name : ''; return `${t || c}${o.d === 'pyq' ? ', previous years' : ''}`; };

/* ---------- the page ---------- */
GC.drillPage = (app, h) => { const st = S(), okIds = L => L?.ids?.length && L.ids.every(GC.qById);
  if (st.drillRun && !okIds(st.drillRun)) delete st.drillRun; if (st.drillSet && !okIds(st.drillSet)) delete st.drillSet;
  if (h === 'drill-go') { if (st.drillRun) return GC.paperPage(app, 'drillRun'); history.replaceState(null, '', '#drill'); document.body.dataset.solo = ''; }
  if (h === 'drill-set') { if (st.drillSet) return sit(app); history.replaceState(null, '', '#drill'); }
  const quick = READY.find(r => h === 'drill-' + r.k);
  if (quick) { history.replaceState(null, '', '#drill'); const r = readyList().find(r => r.k === quick.k); if (r) { const qs = pick({ ...BLANK, ...r.o }); if (qs.length) { if (!r.timed) return GC.startSet(qs, r.h, { ...BLANK, ...r.o }); if (!st.drillRun) return startTimed(qs, r.h); setTimeout(() => startTimed(qs, r.h), 0); } } }
  const o = opt(), run = st.drillRun, set = st.drillSet, setLeft = set ? set.ids.length - Object.keys(set.done).length : 0;
  const keep = () => { S().drillOpt = { ...o }; GC.save(); };
  const chips = (key, L, on) => L.map(([v, name, extra]) => `<button type="button" class="chip" data-o="${key}" data-v="${v}" aria-pressed="${on(v)}">${esc(name)}${extra ?? ''}</button>`).join('');
  app.innerHTML = `<section class="quest-top pr-top dr-top"><div class="wrap">${GC.practiceTabs('drill')}<h1>Build a set</h1><p class="lead">Practise across subjects from ${GC.allQ().length.toLocaleString('en-IN')} questions. Pick a ready-made set, or choose exactly what goes in.</p></div></section>
  <section class="quest"><div class="wrap">
    ${run ? `<div class="mx-run"><h2>Your timed set is waiting</h2><p>${esc(run.name)}. ${Object.keys(run.V).length} of ${run.ids.length} answered, ${GC.mmss(run.left)} left on the clock.</p><div class="row"><a class="btn" href="#drill-go">Go back to it</a><button class="btn ghost" type="button" data-drop>Throw it away</button></div></div>` : ''}
    ${setLeft && setLeft < set.ids.length ? `<p class="dr-left"><span><b>${esc(set.name)}:</b> ${many(setLeft, 'question')} left in this set.</span> <a class="btn sm" href="#drill-set">Carry on</a></p>` : ''}
    <h2 class="dr-h">Ready to start</h2><ul class="dr-ready">${readyList().map(r => `<li><div><h3>${r.h}</h3><p>${esc(r.p)}</p></div><button type="button" class="btn sm${r.k === 'pyq' ? ' hot' : ''}" data-r="${r.k}" aria-label="Start: ${r.h}">Start</button></li>`).join('')}</ul>
    <h2 class="dr-h">Choose what goes in</h2>
    <div class="dr-cols"><div class="dr-form"></div><aside class="dr-sum" aria-live="polite"></aside></div></div></section>`;
  const form = $('.dr-form', app), sum = $('.dr-sum', app);
  const draw = () => { const one = o.subs.length === 1 ? GC.content[o.subs[0]] : null;
    form.innerHTML = `<fieldset><legend>Subjects</legend><div class="dr-chips">${chips('subs', [['', 'All subjects'], ...GC.subjects.map(s => [s.id, s.short || s.name])], v => v ? o.subs.includes(v) : !o.subs.length)}</div></fieldset>
      ${one ? `<fieldset><legend>Topics in ${esc(GC.sub(o.subs[0]).name)}</legend><div class="dr-chips">${chips('tops', [['', 'All of them'], ...one.topics.map(t => [t.id, t.name.replace(/<[^>]+>/g, '')])], v => v ? o.tops.includes(v) : !o.tops.length)}</div></fieldset>` : ''}
      <fieldset><legend>Kind of question</legend><div class="dr-chips">${chips('t', KIND, v => o.t === v)}</div></fieldset>
      <fieldset><legend>Where they come from</legend><div class="dr-chips">${chips('d', FROM, v => o.d === v)}</div></fieldset>
      <fieldset><legend>Seen before?</legend><div class="dr-chips">${chips('seen', SEEN, v => o.seen === v)}</div></fieldset>
      <fieldset><legend>How many</legend><div class="dr-chips">${chips('n', SIZE.map(n => [n, String(n)]), v => o.n === v)}</div></fieldset>`;
    const L = pool(o), n = Math.min(o.n, L.length), m = L.length ? marksOf(L) / L.length * n : 0;
    sum.innerHTML = L.length ? `<p class="dr-n"><b>${n}</b> question${n === 1 ? '' : 's'}</p><p>From ${L.length.toLocaleString('en-IN')} that fit${L.length < o.n ? ', which is all there are' : ''}. About ${mins(m)} minutes at exam pace.</p>
        <button type="button" class="btn" data-go="set">Check as I go</button><p class="small">See the answer and the reason after each question.</p>
        <button type="button" class="btn ghost" data-go="run">Sit it timed</button><p class="small">Clock, minus marks and calculator. Answers come after you hand in.</p>`
      : `<p class="dr-n"><b>0</b> questions</p><p>${o.seen === 'bad' ? 'You have no wrong answers that fit these choices.' : o.seen === 'new' ? 'You have already tried every question that fits.' : 'No question fits all of these choices.'} Widen one of them.</p><button type="button" class="btn ghost" data-clear>Clear my choices</button>`; };
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return; const { o: key, v } = b.dataset;
    if (key) { GC.sfx('tap');
      if (key === 'subs' || key === 'tops') { o[key] = !v ? [] : o[key].includes(v) ? o[key].filter(x => x !== v) : [...o[key], v]; if (key === 'subs') { if (o.subs.length === GC.subjects.length) o.subs = []; o.tops = []; } }
      else o[key] = key === 'n' ? +v : v;
      keep(); draw(); $(`[data-o="${key}"][data-v="${v}"]`, form)?.focus({ preventScroll: true }); }
    else if (b.dataset.r) { const r = readyList().find(r => r.k === b.dataset.r); begin({ ...BLANK, ...r.o }, r.h, r.timed); }
    else if (b.dataset.go) begin({ ...o }, nameOf(o), b.dataset.go === 'run');
    else if ('clear' in b.dataset) { Object.assign(o, BLANK, { n: o.n }); keep(); draw(); }
    else if ('drop' in b.dataset) { const d = GC.dialog('<h2>Throw the set away?</h2><p>Your answers in it are lost, and nothing is marked.</p><button class="btn red" id="yes">Throw it away</button>', 'Keep it'); $('#yes', d).onclick = () => { d.close(); delete S().drillRun; GC.save(); GC.drillPage(app, 'drill'); }; } };
  draw(); const tab = $('.pr-tabs [aria-current]', app); if (tab) tab.closest('nav').scrollLeft = tab.offsetLeft - 20; };

/* ---------- a set, checked question by question ---------- */
const sit = app => { const D = S().drillSet, qs = D.ids.map(GC.qById), n = qs.length, from = qs.findIndex(q => !(q.id in D.done)), right = () => Object.values(D.done).filter(Boolean).length;
  app.innerHTML = `<section class="quest-top pr-top dr-top qz-run"><div class="wrap"><a class="back" href="#drill">Back to Build a set</a><h1 class="mx-long">${esc(D.name)}</h1><p class="mk-count"></p></div></section><section class="quest"><div class="wrap" id="quiz"></div></section>`;
  const count = () => { const k = Object.keys(D.done).length; $('.mk-count', app).textContent = k ? `${k} of ${n} answered, ${right()} right on the first try` : `${many(n, 'question')}, checked one by one`; };
  const end = () => { const bad = {}; qs.forEach(q => { const w = GC.qHome(q.id); if (D.done[q.id] === 0 && w.t) (bad[w.t.id] = bad[w.t.id] || { t: w.t, n: 0 }).n++; }); const L = Object.values(bad).sort((a, b) => b.n - a.n).slice(0, 4), left = n - Object.keys(D.done).length;
    return `<h2>${right()} of ${n} right on the first try</h2><p>${left ? `${many(left, 'question')} not answered yet. Pick ${left === 1 ? 'it' : 'one'} above.` : L.length ? 'The ones you missed are in your mistake book, and come back tomorrow.' : 'A clean sheet.'}</p>${L.length ? `<p class="an-again"><b>Read again first:</b> ${L.map(x => `<a href="#${x.t.id}">${x.t.name}</a>`).join(' ')}</p>` : ''}<div class="row">${D.opt ? '<button class="btn" type="button" data-more>Another set like this</button>' : ''}<a class="btn${D.opt ? ' ghost' : ''}" href="#drill">Build a different set</a></div>`; };
  GC.quiz($('#quiz', app), qs, { from: from < 0 ? n : from, end, mark: q => q.id in D.done ? { ok: !!D.done[q.id] } : null,
    after: q => { const w = GC.qHome(q.id); return `<p class="dr-from">From ${w.t ? `<a href="#${w.t.id}">${w.t.name}</a>, ` : ''}${esc(w.s.name)}</p>`; },
    on: (ok, q) => { if (!(q.id in D.done)) { D.done[q.id] = ok ? 1 : 0; GC.save(); count(); } } });
  app.onclick = e => { if (e.target.closest('[data-more]')) { const next = pick({ ...BLANK, ...D.opt }); GC.startSet(next, D.name, D.opt); } };
  count(); };
}
