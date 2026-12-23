/* Planning: the mistake book (#mistakes), "Study next" (#focus) and the plan for today on the map page.
   Topic worth = the subject's marks per paper shared over its topics; topics asked often count one and a half times. */
{
const { $, $$, esc } = GC, S = () => GC.state();

/* where a question lives: { s: subject, t: topic or null for exam-only questions } */
let QI;
GC.qHome = id => { if (!QI) { QI = {}; for (const s of GC.subjects) { const c = GC.content[s.id]; if (!c) continue; for (const t of c.topics) for (const q of GC.topicQs(t)) QI[q.id] = { s, t }; for (const q of c.bossQs) QI[q.id] = { s, t: null }; } } return QI[id]; };
const plain = (h, n = 120) => { const d = document.createElement('div'); d.innerHTML = h; d.querySelectorAll('svg,pre,table,.code').forEach(x => x.replaceWith(' … ')); const t = d.textContent.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s\S*$/, '') + '…' : t; };
const when = d => { const n = d - GC.dayN(); if (n <= 0) return 'back now'; if (n === 1) return 'back tomorrow'; const x = new Date(); x.setDate(x.getDate() + n); return 'back on ' + x.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
const per = n => n === 1 ? '1 question' : n + ' questions';

/* ================= topic worth and how well each topic is known ================= */
GC.topicWorth = (s, t) => { const c = GC.content[s.id], w = x => x.hot ? 1.5 : 1, all = c.topics.reduce((a, x) => a + w(x), 0); return s.avg * w(t) / all; };
GC.focus = () => { const st = S(), out = [], V = GC.voyage && GC.voyage(), late = V && V.phase !== 'voyage';
  for (const s of GC.subjects) { const c = GC.content[s.id]; if (!c || !s.open) continue;
    for (const t of c.topics) { const p = GC.tp(t), tried = t.qs.filter(q => st.q[q.id]), first = tried.filter(q => st.q[q.id].first).length, miss = t.qs.filter(q => st.miss[q.id]).length;
      const prog = p.pct / 100, acc = tried.length >= 3 ? first / tried.length : null, know = Math.max(0, (acc == null ? prog * .6 : .4 * prog + .6 * acc) - .05 * miss), worth = GC.topicWorth(s, t);
      const fresh = !p.cards && !tried.length, sink = late && fresh && !t.hot ? .4 : 1, tri = V && V.triage && !GC.state().cleared[t.id] ? (V.triage.ids.has(t.id) ? 1 : .5) : 1;
      out.push({ s, t, p, tried: tried.length, first, acc, miss, know, worth, gain: worth * (1 - know) * sink * tri, fresh }); } }
  return out.sort((a, b) => b.gain - a.gain); };
const m1 = x => x < .95 ? 'about ' + (Math.round(x * 10) / 10).toString() : 'about ' + Math.round(x);
const reason = f => { const mv = m1(f.worth), w = `worth ${mv} mark${mv === 'about 1' ? '' : 's'} in a paper`;
  if (f.fresh) return `Not started yet, and ${w}${f.t.hot ? '. GATE asks it often' : ''}.`;
  if (f.acc != null && f.acc < .6) return `${f.first} of ${f.tried} right on the first try. It is ${w}.`;
  if (f.miss) return `${per(f.miss)} from here wait in your mistake book. It is ${w}.`;
  if (f.p.pct < 100) return `${f.p.pct}% done, and ${w}.`;
  return `You know it well${f.acc != null ? ` (${Math.round(f.acc * 100)}% on the first try)` : ''}. Keep it fresh.`; };

/* the same facts, short, for the rows below the top three */
const brief = f => { const mv = m1(f.worth).replace('about ', ''), w = `${mv} mark${mv === '1' ? '' : 's'}`;
  const st = f.fresh ? 'Not started' : f.acc != null && f.acc < .6 ? `${f.first} of ${f.tried} right first try` : f.miss ? `${per(f.miss)} in your mistake book` : f.p.pct < 100 ? `${f.p.pct}% done` : 'Known well';
  return `${st}, ${w}${f.t.hot ? ', asked often' : ''}`; };

/* ================= the plan for today, on the map page ================= */
GC.todayPanel = () => { GC.missSeed(); const st = S(), F = GC.focus(), ph = GC.phase(), sharp = ph !== 'voyage', weak = F.find(f => !f.fresh && (f.acc != null ? f.acc < .7 : f.p.pct < 100)) || (sharp && F.find(f => !f.fresh)) || F[0], due = GC.missDue().length, wait = Object.keys(st.miss).length, last = (st.mocks || []).slice(-1)[0], run = st.mockRun;
  const row = (pic, h, p, a) => `<li><span class="td-pic" aria-hidden="true">${pic}</span><div><h3>${h}</h3><p>${p}</p></div>${a}</li>`;
  const ic = d => `<svg viewBox="0 0 32 32" width="32">${d}</svg>`;
  if (ph === 'day' || ph === 'calm') return `<section class="today" id="today"><div class="wrap"><div class="td-head"><h2>${ph === 'day' ? 'Exam day' : 'Your plan for today'}</h2></div>${GC.voyageBand()}</div></section>`;
  const planned = GC.planToday ? GC.planToday() : null;
  const mocks = (st.mocks || []).slice(-6), trend = mocks.length >= 2 ? spark(mocks) : '', up = mocks.length >= 2 && mocks[mocks.length - 1].sc / mocks[mocks.length - 1].tot > mocks[mocks.length - 2].sc / mocks[mocks.length - 2].tot;
  return `<section class="today" id="today"><div class="wrap"><div class="td-head"><h2>Your plan for today</h2><p class="td-links"><a href="#focus">See every topic ranked</a></p></div>${GC.voyageBand()}${planned ? `${GC.planBlock()}${planned}${trend ? `<p class="pl-more"><a href="#practice">Your last papers ${trend}</a></p>` : ''}</div></section>` : `${trialNote()}<ol class="td-list">
    ${weak ? row(ic('<circle cx="16" cy="16" r="13" fill="#FFC72C" stroke="#14284B" stroke-width="3"/><circle cx="16" cy="16" r="6" fill="#E23B1E"/>'), `${weak.fresh ? 'Start' : sharp ? 'Sharpen' : 'Work on'}: ${esc(weak.t.name)}`, `${esc(weak.s.name)}. ${reason(weak)}`, `<a class="btn sm" href="#${weak.t.id}">Open the topic</a>`) : ''}
    ${row(ic('<path d="M5 5h17l5 5v17H5z" fill="#fff" stroke="#14284B" stroke-width="3" stroke-linejoin="round"/><path d="M10 13l8 8M18 13l-8 8" stroke="#E23B1E" stroke-width="3.500" stroke-linecap="round"/>'), 'Mistake book', due ? `${per(due)} you once got wrong ${due === 1 ? 'is' : 'are'} back for another try.` : wait ? `Nothing is due today. ${per(wait)} come${wait === 1 ? 's' : ''} back later.` : 'Every question you get wrong lands here, and comes back after 1, 3 and 7 days.', `<a class="btn sm ${due ? 'hot' : ''}" href="#mistakes">${due ? 'Try them again' : 'Open the book'}</a>`)}
    ${row(ic('<rect x="5" y="4" width="22" height="25" rx="2" fill="#fff" stroke="#14284B" stroke-width="3"/><path d="M10 11h12M10 16h12M10 21h7" stroke="#14284B" stroke-width="2.500" stroke-linecap="round"/><circle cx="24" cy="24" r="6" fill="#12805C" stroke="#14284B" stroke-width="2.500"/>'), 'Full mock test', run ? 'You have a paper half done. The clock waits for you.' : last ? `${trend}Your last paper: ${last.sc} of ${last.tot} marks${last.full ? '' : ' (half paper)'}, ${GC.ago(last.at)}.${up ? ' Up from the one before.' : ''}${sharp ? ' In the last weeks, sit one every two or three days.' : ''}` : sharp ? 'The last weeks are for full papers: one every two or three days, then go through every mistake.' : 'One full paper of 65 questions in 3 hours shows where you really stand.', `<a class="btn sm" href="#mock">${run ? 'Go back to the paper' : 'Open the exam hall'}</a>`)}
  </ol></div></section>`}`; };
/* a mastery trial that is open is the best revision there is: say so, once, above the list */
const trialNote = () => { const T = GC.trialsOpen ? GC.trialsOpen() : []; if (!T.length) return ''; const s = T[0], c = GC.crew[s.id];
  return `<p class="td-trial">${GC.crewPic(s.id, 52, false)}<span>${T.length === 1 ? `A mastery trial is open on <b>${esc(s.place)}</b>.` : `${T.length} mastery trials are open, starting with <b>${esc(s.place)}</b>.`} Ten questions from memory: get eight right and ${esc(c.name)} the ${c.kind} joins your crew.</span><a class="btn sm" href="#${s.id}-trial">Take the trial</a></p>`; };
/* the last few mock papers as a small line, each as a share of its own paper's marks */
const spark = M => { const w = 120, h = 34, P = M.map((m, i) => [M.length === 1 ? w / 2 : 4 + i * (w - 8) / (M.length - 1), h - 4 - Math.max(0, Math.min(1, m.sc / m.tot)) * (h - 8)]);
  return `<svg class="td-spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Your last ${M.length} mock papers: ${M.map(m => Math.round(Math.max(0, m.sc) / m.tot * 100) + '%').join(', ')}"><path d="M4 ${h - 4}H${w - 4}" class="sp-base"/><path d="${P.map((p, i) => (i ? 'L' : 'M') + p.map(v => v.toFixed(1)).join(' ')).join('')}" class="sp-line"/>${P.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === P.length - 1 ? 4.5 : 3}" class="${i === P.length - 1 ? 'sp-last' : 'sp-dot'}"/>`).join('')}</svg>`; };
GC.ago = at => { const d = Math.round((Date.now() - at) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; };

/* ================= Study next: every topic ranked ================= */
const focusNote = () => { const V = GC.voyage && GC.voyage(); if (!V) return ''; if (V.phase !== 'voyage') return ' With the exam this close, topics you have not started sink down the list unless GATE asks them often.';
  return V.triage ? ` There are more topics left than days to learn them, so the ${V.triage.n} worth the most come first.` : ''; };
GC.focusPage = app => { const F = GC.focus(), top = F.slice(0, 12), sub = GC.subjects.filter(s => s.open && GC.content[s.id]).map(s => { const L = F.filter(f => f.s === s), tr = L.reduce((a, f) => a + f.tried, 0), fi = L.reduce((a, f) => a + f.first, 0), kn = L.reduce((a, f) => a + f.know * f.worth, 0) / L.reduce((a, f) => a + f.worth, 0); return { s, tr, fi, kn, gain: L.reduce((a, f) => a + f.gain, 0) }; }).sort((a, b) => b.gain - a.gain);
  const max = top[0] ? top[0].gain : 1;
  app.innerHTML = `<section class="quest-top fc-top pr-top"><div class="wrap">${GC.practiceTabs('focus')}<h1>Study next</h1><p class="lead">Ranked by the marks you can still win: how much a topic is worth in the paper, and how far you are from knowing it. Questions you get right on the first try count most.${focusNote()}</p></div></section>
  <section class="quest fc-v2"><div class="wrap">
    <h2 class="fc-h fc-first">Your top three</h2>
    <ol class="fc-podium">${top.slice(0, 3).map((f, i) => `<li style="--c:${f.s.col}"><a href="#${f.t.id}"><span class="fc-rank" aria-hidden="true">${i + 1}</span><span class="fc-sub">${esc(f.s.name)}</span><b class="fc-t">${esc(f.t.name)}</b><span class="fc-why">${reason(f)}</span><span class="fc-go">Open the topic</span></a></li>`).join('')}</ol>
    ${top.length > 3 ? `<h2 class="fc-h">Then these</h2><ol class="fc-rest" start="4">${top.slice(3).map(f => `<li style="--c:${f.s.col}"><a href="#${f.t.id}"><span class="fc-name"><b>${esc(f.t.name)}</b><span>${esc(f.s.name)}. ${brief(f)}</span></span><span class="fc-bar" aria-hidden="true"><i style="width:${Math.max(4, f.gain / max * 100)}%"></i></span></a></li>`).join('')}</ol>` : ''}
  <h2 class="fc-h">By subject</h2><div class="scroll"><table class="fc-tab"><tr><th>Subject</th><th>Marks in a paper</th><th>How well you know it</th><th>Right on the first try</th><th>Marks still to win</th></tr>${sub.map(r => `<tr style="--c:${r.s.col}"><td><a href="#${r.s.id}">${esc(r.s.name)}</a></td><td>${m1(r.s.avg).replace('about ', '')}</td><td><span class="fc-know"><i style="width:${Math.round(r.kn * 100)}%"></i></span> ${Math.round(r.kn * 100)}%</td><td>${r.tr ? `${r.fi} of ${r.tr}` : 'none tried'}</td><td><b>${(Math.round(r.gain * 10) / 10).toString()}</b></td></tr>`).join('')}</table></div>
  <p class="small fc-note">Marks per subject are the average of past papers, so they are a guide and not a promise. A topic that GATE asks often counts one and a half times inside its subject.</p></div></section>`; };

/* ================= the mistake book ================= */
GC.mistakePage = (app, h) => { GC.missSeed(); if (h === 'mistakes-go' || h === 'mistakes-all') return session(app, h === 'mistakes-all'); const st = S(), due = GC.missDue(), ids = Object.keys(st.miss).filter(GC.qById), beat = Object.keys(st.beat).length;
  const by = {}; for (const id of ids) { const w = GC.qHome(id); if (!w) continue; (by[w.s.id] = by[w.s.id] || { s: w.s, L: [] }).L.push(id); }
  const groups = Object.values(by).sort((a, b) => b.L.length - a.L.length);
  app.innerHTML = `<section class="quest-top mk-top pr-top"><div class="wrap">${GC.practiceTabs('mistakes')}<h1>Mistake book</h1><p class="lead">Every question you get wrong lands here, and every one you say you guessed. It comes back after 1 day, then 3, then 7. Get it right three times in a row and it is beaten, for 15 XP.</p>
    <div class="figures mk-fig"><p><b>${due.length}</b><span>back today</span></p><p><b>${ids.length - due.length}</b><span>waiting</span></p><p><b>${beat}</b><span>beaten</span></p></div>
    <div class="row">${due.length ? `<a class="btn big" href="#mistakes-go">Try the ${due.length === 1 ? 'one' : due.length} due now</a>` : ''}${ids.length > due.length ? `<a class="btn ${due.length ? 'ghost' : 'big'}" href="#mistakes-all">Practise all ${ids.length} now</a>` : ''}</div></div></section>
  <section class="quest"><div class="wrap">${ids.length ? groups.map(g => `<details class="mk-sub" style="--c:${g.s.col}"><summary><b>${esc(g.s.name)}</b><span>${per(g.L.length)}</span></summary><ul>${g.L.sort((a, b) => st.miss[a].d - st.miss[b].d).map(id => { const q = GC.qById(id), w = GC.qHome(id), r = st.miss[id]; return `<li><p>${esc(plain(q.q))}</p><p class="small">${w.t ? `<a href="#${w.t.id}">${esc(w.t.name)}</a>. ` : 'From an island exam. '}${r.b ? `${r.b} right in a row, ` : ''}${when(r.d)}.</p></li>`; }).join('')}</ul></details>`).join('') : `<div class="mk-empty"><h2>${beat ? 'All beaten. Well done!' : 'The book is empty'}</h2><p>${beat ? 'New mistakes will land here by themselves.' : 'Answer questions on any island. The ones you get wrong will wait here for you.'}</p><a class="btn" href="#focus">See what to study next</a></div>`}</div></section>`; };

/* one try per question, then the answer and the reason */
const session = (app, all) => { const st = S(), n0 = GC.dayN(), ids = GC.shuffle(all ? Object.keys(st.miss).filter(GC.qById) : GC.missDue()); if (!ids.length) { location.hash = 'mistakes'; return; }
  const P = GC.qParts(); let i = 0, res = null, v = null, beat = 0, right = 0;
  const say = (q, r) => { const w = GC.qHome(q.id), back = w && w.t ? `<p><a href="#${w.t.id}">Read ${esc(w.t.name)} again</a></p>` : '', m = st.miss[q.id];
    if (r === 'beat') return `<h3>Beaten! Three times right in a row</h3>${GC.whyView(q)}`;
    if (r === 'next') return `<h3>Right</h3>${GC.whyView(q)}<p class="small">It comes back once more, ${when(m.d)}.</p>`;
    if (r === 'early') return `<h3>Right</h3>${GC.whyView(q)}<p class="small">It was not due yet, so it still comes back as planned, ${when(m.d)}.</p>`;
    return `<h3 class="qz-v">Not quite</h3>${GC.whyView(q)}${back}<p class="small">It comes back tomorrow.</p>`; };
  const draw = focus => { if (i >= ids.length) { app.innerHTML = `<section class="quest-top mk-top pr-top"><div class="wrap"><a class="back" href="#mistakes">Back to the mistake book</a><h1>Done for now</h1></div></section><section class="quest"><div class="wrap mk-empty"><h2>${right} of ${ids.length} right${beat ? `, ${beat} beaten for good` : ''}</h2><p>${right === ids.length ? 'Every one of them. They will come back a little later, to make sure they stay.' : 'The ones you missed come back tomorrow. Read their lessons once before then.'}</p><div class="row"><a class="btn" href="#mistakes">Back to the mistake book</a><a class="btn ghost" href="#practice">All practice</a></div></div></section>`; scrollTo(0, 0); return; }
    const q = GC.qById(ids[i]), w = GC.qHome(q.id), done = res != null, ok = done && res !== 'again';
    app.innerHTML = `<section class="quest-top mk-top pr-top"><div class="wrap"><a class="back" href="#mistakes">Back to the mistake book</a><h1>Mistake book</h1><p class="mk-count">Question ${i + 1} of ${ids.length}. ${esc(w.s.name)}${w.t ? ', ' + esc(w.t.name) : ''}</p></div></section>
      <section class="quest"><div class="wrap"><div class="qz"><form class="sheet-q ${done ? (ok ? 'ok' : 'no') : ''}">${GC.qzParts(done ? GC.qMarked(q, v) : P.qBody(q, v, false, 'm-' + q.id), done ? say(q, res) : '', done ? `<button class="btn" type="button" data-n>${i === ids.length - 1 ? 'Finish' : 'Next question'}${GC.key('Enter')}</button>` : `<button class="btn">Check my answer${GC.key('Enter')}</button>${GC.qzHint(q)}`, done)}</form></div></div></section>`;
    if (focus) { $('.qz-go .btn', app)?.focus({ preventScroll: true }); GC.qzShow($('.qz', app)); } };
  app.onsubmit = e => { e.preventDefault(); if (res != null) return; const q = GC.qById(ids[i]), x = P.readV(q, app); if (x == null) { const r = $('.res', app); r.innerHTML = `<p class="nudge">${q.t === 'nat' ? 'Type a number first.' : 'Choose an option first.'}</p>`; return; }
    v = x; const ok = GC.isRight(q, x); GC.answer(q, ok); res = GC.missTry(q.id, ok); if (ok) right++; if (res === 'beat') { beat++; GC.confetti(50); } GC.sfx(ok ? 'ok' : 'no'); draw(true); };
  app.onclick = e => { if (e.target.closest('[data-n]')) { i++; res = null; v = null; GC.sfx('tap'); draw(); scrollTo(0, 0); GC.qzFit($('.qz', app) || app); if (GC.typing()) $('.nat input', app)?.focus({ preventScroll: true }); } };
  draw(); };
}
