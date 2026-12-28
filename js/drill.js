/* Build a set (#drill): practice across subjects, chosen by topic, kind of question, source and length.
   Two ways to sit it: "check as I go" (#drill-set, kept in s.drillSet = { ids, done: { id: 1 right | 0 wrong first time }, name, opt })
   and "timed" (#drill-go, the exam hall's own paper screen, kept in s.drillRun until it is handed in).
   s.drillOpt remembers the last choices. */
{
const { $, esc } = GC, S = () => GC.state();
const BLANK = { subs: [], tops: [], t: '', d: '', seen: '', n: 10 };
const opt = () => ({ ...BLANK, ...(S().drillOpt || {}) });
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const KIND = [['', 'Any'], ['mcq', 'Choose one'], ['msq', 'Choose all'], ['nat', 'A number']];
const FROM = [['', 'Any'], ['pyq', 'Past papers'], ['formal', 'Exam level'], ['hard', 'Tough']];
const SEEN = [['', 'New ones first'], ['new', 'Only new'], ['bad', 'Only mistakes']];
const SIZE = [5, 10, 20, 30].map(n => [n, String(n)]);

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
  { k: 'pyq', h: 'Past-paper sprint', p: '20 timed ones', o: { d: 'pyq', n: 20 }, timed: true },
  { k: 'exam', h: 'Exam wording', p: '10 formal ones', o: { d: 'formal', n: 10 } },
  { k: 'msq', h: 'Choose all that apply', p: '10 in a row', o: { t: 'msq', n: 10 } },
  { k: 'nat', h: 'Type a number', p: '10 to work out', o: { t: 'nat', n: 10 } },
  { k: 'weak', h: 'My weak topics', p: '', o: { n: 15 } }];
const readyList = () => READY.map(r => { if (r.k !== 'weak') return r; const W = weakTops(); return W.length ? { ...r, p: '15 questions', o: { ...r.o, tops: W.map(f => f.t.id) } } : null; }).filter(Boolean);
GC.drillSets = () => readyList().map(r => ({ k: r.k, h: r.h }));

/* ---------- starting ---------- */
GC.startSet = (qs, name, o) => { if (!qs.length) return; S().drillSet = { ids: qs.map(q => q.id), done: {}, name, ...(o ? { opt: o } : {}) }; GC.save(); if (location.hash === '#drill-set') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = 'drill-set'; };
const startTimed = (qs, name) => { const go = () => { S().drillRun = { k: 'set', name, ids: qs.map(q => q.id), V: {}, mk: {}, seen: {}, tm: {}, i: 0, secs: marksOf(qs) * GC.PACE, left: marksOf(qs) * GC.PACE }; GC.save(); location.hash = 'drill-go'; };
  if (!S().drillRun) return go();
  const d = GC.dialog('<h2>Start a new set?</h2><p>The timed set you have not handed in will be thrown away.</p><button class="btn" id="yes">Start the new one</button>', 'Keep the old one'); $('#yes', d).onclick = () => { d.close(); go(); }; };
const begin = (o, name, timed) => { const qs = pick(o); if (qs.length) timed ? startTimed(qs, name) : GC.startSet(qs, name, o); };
const nameOf = o => { const c = o.subs.length === 1 ? GC.sub(o.subs[0]).name : o.subs.length === 2 ? o.subs.map(x => GC.sub(x).short).join(' and ') : o.subs.length ? `Mix of ${o.subs.length} subjects` : 'All subjects', t = o.tops.length === 1 ? GC.content[o.subs[0]]?.topics.find(t => t.id === o.tops[0])?.name : ''; return `${t || c}${o.d === 'pyq' ? ', previous years' : ''}`; };

/* the papers that look out of the crate: a fair sample of the questions that fit, in the colours of their subjects.
   A: choose one, a tick: choose all that apply, 7: type a number */
const SIGN = { mcq: 'A', msq: '✓', nat: '7' }, SPOT = i => (i * 7 + 3) % 10;
GC.setSlips = (L, n) => { const by = GC.subjects.map(s => s.id), S = L.map(q => [by.indexOf(GC.qHome(q.id).s.id), q]).sort((a, b) => a[0] - b[0]), pickd = Array.from({ length: n }, (_, i) => S[Math.floor((i + .5) * S.length / n)]), step = n % 7 ? 7 : 5;
  const slip = (_, k) => { const [s, q] = pickd[k * step % n], x = n === 1 ? 130 : 12 + k * 236 / (n - 1), back = n > 12 && k % 2, y = (back ? 6 : 26) + SPOT(k) * 1.7, a = (k * 37 % 17) - 8, c = GC.cardCol[by[s]];
    return [back, `<g class="cr-slip" style="--i:${k}"><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a} 20 60)"><rect width="40" height="120" rx="6" fill="${back ? '#FFF6DF' : c}" stroke="#14284B" stroke-width="3.500"/>${back ? `<rect x="7" y="8" width="26" height="8" rx="3" fill="${c}"/>` : `<text x="${n > 7 ? 15 : 20}" y="31" text-anchor="middle" font-size="25" font-weight="800" fill="#fff">${SIGN[q.t]}</text>`}</g></g>`]; };
  const all = Array.from({ length: n }, slip); return `<svg viewBox="0 0 300 118" aria-hidden="true">${[...all.filter(x => x[0]), ...all.filter(x => !x[0])].map(x => x[1]).join('')}</svg>`; };

/* ---------- the page ---------- */
GC.drillPage = (app, h) => { const st = S(), okIds = L => L?.ids?.length && L.ids.every(GC.qById);
  if (st.drillRun && !okIds(st.drillRun)) delete st.drillRun; if (st.drillSet && !okIds(st.drillSet)) delete st.drillSet;
  if (h === 'drill-go') { if (st.drillRun) return GC.paperPage(app, 'drillRun'); history.replaceState(null, '', '#drill'); document.body.dataset.solo = ''; }
  if (h === 'drill-set') { if (st.drillSet) return sit(app); history.replaceState(null, '', '#drill'); }
  const quick = READY.find(r => h === 'drill-' + r.k);
  if (quick) { history.replaceState(null, '', '#drill'); const r = readyList().find(r => r.k === quick.k); if (r) { const qs = pick({ ...BLANK, ...r.o }); if (qs.length) { if (!r.timed) return GC.startSet(qs, r.h, { ...BLANK, ...r.o }); if (!st.drillRun) return startTimed(qs, r.h); setTimeout(() => startTimed(qs, r.h), 0); } } }
  const o = opt(), run = st.drillRun, set = st.drillSet, setLeft = set ? set.ids.length - Object.keys(set.done).length : 0;
  const keep = () => { S().drillOpt = { ...o }; GC.save(); };
  /* one row of joined buttons. The chosen one is yellow */
  const seg = (key, name, L, more = '') => `<div class="cr-set${more}"><p id="cr-${key}${more.trim()}">${name}</p><div class="cr-seg" role="group" aria-labelledby="cr-${key}${more.trim()}">${L.map(([v, t]) => `<button type="button" data-o="${key}" data-v="${v}" aria-pressed="${o[key] === v}">${t}</button>`).join('')}</div></div>`;
  app.innerHTML = `<section class="quest-top pr-top dr-top"><div class="wrap">${GC.practiceTabs('drill')}<h1>Build a set</h1><p class="lead">Take a set that is ready, or pack a crate of your own from ${GC.allQ().length.toLocaleString('en-IN')} questions.</p></div></section>
  <section class="dk dk-p"><div class="wrap dk-cols drx">
    <div class="drx-main">
    ${run || (setLeft && setLeft < set.ids.length) ? `<div class="drx-wait">${run ? `<div class="dk-strip"><p><b>${Object.keys(run.V).length} of ${run.ids.length}:</b> ${esc(run.name)}</p><a class="btn sm hot" href="#drill-go">Go back</a><button class="btn sm" type="button" data-drop>Throw it away</button></div>` : ''}
    ${setLeft && setLeft < set.ids.length ? `<div class="dk-strip"><p><b>${setLeft} left:</b> ${esc(set.name)}</p><a class="btn sm hot" href="#drill-set">Carry on</a></div>` : ''}</div>` : ''}
    <ul class="drx-ready">${readyList().map(r => `<li><button type="button" data-r="${r.k}" aria-label="Start: ${r.h}, ${esc(r.p)}"><b>${r.h}</b><span>${esc(r.p)}</span></button></li>`).join('')}</ul>
    <div class="dk-sheet dr-form"></div></div>
    <aside class="cr" aria-label="Your set"></aside></div></section>`;
  const form = $('.dr-form', app), box = $('.cr', app); let tops = false, was = '';
  const draw = () => { const one = o.subs.length === 1 ? GC.content[o.subs[0]] : null, sub = one && GC.sub(o.subs[0]), bare = t => t.name.replace(/<[^>]+>/g, ''); if (!one) tops = false;
    form.innerHTML = `<div class="cr-h"><h2>${tops ? `Topics in ${esc(sub.name)}` : 'Pick your subjects'}</h2>${tops ? '<button type="button" class="cr-all" data-tops>Back to the subjects</button>' : `<button type="button" class="cr-all" data-o="subs" data-v="" aria-pressed="${!o.subs.length}">All twelve</button>`}</div>
      ${tops ? `<div class="cr-tops dk-roll" role="group" aria-label="Topics">${[['', 'All of them'], ...one.topics.map(t => [t.id, bare(t)])].map(([v, t]) => `<button type="button" data-o="tops" data-v="${v}" aria-pressed="${v ? o.tops.includes(v) : !o.tops.length}">${esc(t)}</button>`).join('')}</div>`
      : `<div class="cr-subs" role="group" aria-label="Subjects">${GC.subjects.map(s => `<button type="button" data-o="subs" data-v="${s.id}" aria-pressed="${o.subs.includes(s.id)}" style="--c:${GC.cardCol[s.id]}"><svg viewBox="-62 -101 124 113" aria-hidden="true"><ellipse cx="0" cy="1" rx="58" ry="11" fill="#FFE1A0"/>${GC.landmark(s.id)}</svg><span>${esc(s.short || s.name).replace('&amp; ', '&amp;\u00a0')}</span></button>`).join('')}</div>`}
      <div class="cr-sets"><div class="cr-set"><p id="cr-topics">Topics</p><button type="button" class="cr-open" data-tops aria-labelledby="cr-topics cr-which" aria-expanded="${tops}"${one ? '' : ' disabled'}><span id="cr-which">${!one ? 'Pick one subject to choose its topics' : !o.tops.length ? `All ${one.topics.length} topics of ${esc(sub.short || sub.name)}` : o.tops.length === 1 ? esc(bare(one.topics.find(t => t.id === o.tops[0]))) : `${o.tops.length} of ${one.topics.length} topics`}</span>${one ? `<b>${tops ? 'Done' : 'Choose'}</b>` : ''}</button></div>
      ${seg('t', 'Kind of answer', KIND)}${seg('d', 'Where from', FROM)}${seg('seen', 'Seen before', SEEN)}${seg('n', 'How many', SIZE, ' cr-low')}</div>`;
    const L = pool(o), n = Math.min(o.n, L.length), m = L.length ? marksOf(L) / L.length * n : 0, slips = GC.setSlips(L, n);
    box.innerHTML = `<div class="cr-papers">${slips}</div><div class="cr-box"><div class="cr-label"><p class="dr-n" aria-live="polite"><b>${n}</b> question${n === 1 ? '' : 's'}</p>${L.length ? `<p class="cr-fit">${L.length < o.n ? `Only ${L.length} fit${n === 1 ? 's' : ''}.` : `From ${L.length.toLocaleString('en-IN')}.`} About ${mins(m)} minutes.</p>` : `<p class="cr-none">${o.seen === 'bad' ? 'You have no wrong answers that fit.' : o.seen === 'new' ? 'You have tried every question that fits.' : 'No question fits all of these.'} Widen a choice, or start over.</p>`}${seg('n', 'How many', SIZE)}</div>
      ${L.length ? `<button type="button" class="btn cr-go" data-go="set"><b>Check as I go</b><span>The reason after each answer</span></button><button type="button" class="btn ghost cr-go" data-go="run"><b>Sit it timed</b><span>With a clock and minus marks</span></button>` : '<button type="button" class="btn cr-go" data-clear><b>Clear my choices</b></button>'}</div>`;
    if (was && was !== slips) $('.cr-papers', box).classList.add('new'); was = slips; };
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return; const { o: key, v } = b.dataset;
    if (key) { GC.sfx('tap');
      if (key === 'subs' || key === 'tops') { o[key] = !v ? [] : o[key].includes(v) ? o[key].filter(x => x !== v) : [...o[key], v]; if (key === 'subs') { if (o.subs.length === GC.subjects.length) o.subs = []; o.tops = []; } }
      else o[key] = key === 'n' ? +v : v;
      keep(); draw(); [...app.querySelectorAll(`[data-o="${key}"][data-v="${v}"]`)].find(e => e.offsetParent)?.focus({ preventScroll: true }); }
    else if ('tops' in b.dataset) { GC.sfx('tap'); tops = !tops; draw(); $('.cr-open', form).focus({ preventScroll: true }); if (GC.phone()) form.scrollIntoView({ block: 'start' }); }
    else if (b.dataset.r) { const r = readyList().find(r => r.k === b.dataset.r); begin({ ...BLANK, ...r.o }, r.h, r.timed); }
    else if (b.dataset.go) begin({ ...o }, nameOf(o), b.dataset.go === 'run');
    else if ('clear' in b.dataset) { Object.assign(o, BLANK, { n: o.n }); keep(); draw(); }
    else if ('drop' in b.dataset) GC.dropRun('drillRun', 'the set', () => GC.drillPage(app, 'drill')); };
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
