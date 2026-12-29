/* Planning: the mistake book (#mistakes), "Study next" (#focus) and the plan for today on the map page.
   Topic worth = the subject's marks per paper shared over its topics; topics asked often count one and a half times. */
{
const { $, esc } = GC, S = () => GC.state();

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

/* ================= the plan for today, on the map page ================= */
GC.todayPanel = () => { GC.missSeed(); const st = S(), F = GC.focus(), ph = GC.phase(), sharp = ph !== 'voyage', weak = F.find(f => !f.fresh && (f.acc != null ? f.acc < .7 : f.p.pct < 100)) || (sharp && F.find(f => !f.fresh)) || F[0], M = GC.mend(), due = M.left.length, wait = Object.keys(st.miss).length, last = (st.mocks || []).slice(-1)[0], run = st.mockRun;
  const row = (pic, h, p, a) => `<li><span class="td-pic" aria-hidden="true">${pic}</span><div><h3>${h}</h3><p>${p}</p></div>${a}</li>`;
  const ic = d => `<svg viewBox="0 0 32 32" width="32">${d}</svg>`;
  if (ph === 'day' || ph === 'calm') return `<section class="today" id="today"><div class="wrap"><div class="td-head"><h2>${ph === 'day' ? 'Exam day' : 'Your plan for today'}</h2></div>${GC.voyageBand()}</div></section>`;
  const planned = GC.planToday ? GC.planToday() : null;
  const mocks = (st.mocks || []).slice(-6), trend = mocks.length >= 2 ? spark(mocks) : '', up = mocks.length >= 2 && mocks[mocks.length - 1].sc / mocks[mocks.length - 1].tot > mocks[mocks.length - 2].sc / mocks[mocks.length - 2].tot;
  return `<section class="today" id="today"><div class="wrap"><div class="td-head"><h2>Your plan for today</h2><p class="td-links"><a href="#focus">${GC.two('See every topic ranked', 'All topics')}</a></p></div>${GC.voyageBand()}${planned ? `${GC.planBlock()}${planned}${trend ? `<p class="pl-more"><a href="#practice">Your last papers ${trend}</a></p>` : ''}</div></section>` : `${trialNote()}<ol class="td-list">
    ${weak ? row(ic('<circle cx="16" cy="16" r="13" fill="#FFC72C" stroke="#14284B" stroke-width="3"/><circle cx="16" cy="16" r="6" fill="#E23B1E"/>'), `${weak.fresh ? 'Start' : sharp ? 'Sharpen' : 'Work on'}: ${esc(weak.t.name)}`, `${esc(weak.s.name)}. ${reason(weak)}`, `<a class="btn sm" href="#${weak.t.id}">Open the topic</a>`) : ''}
    ${row(ic('<path d="M5 5h17l5 5v17H5z" fill="#fff" stroke="#14284B" stroke-width="3" stroke-linejoin="round"/><path d="M10 13l8 8M18 13l-8 8" stroke="#E23B1E" stroke-width="3.500" stroke-linecap="round"/>'), due ? 'Repair your ship' : 'Mistake book', due ? `${GC.mendWord(M)} ${per(due)} from your mistake book, about ${M.mins} minutes, for ${GC.MENDPAY} coins.` : M.done ? 'Repaired today. The rest of the book can wait.' : wait ? `Nothing is due today. ${per(wait)} come${wait === 1 ? 's' : ''} back later.` : 'Every question you get wrong or need help with lands here, and comes back after 1, 3 and 7 days.', `<a class="btn sm ${due ? 'hot' : ''}" href="#mistakes${due ? '-fix' : ''}">${due ? 'Repair now' : 'Open the book'}</a>`)}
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
  app.innerHTML = `<section class="quest-top fc-top pr-top"><div class="wrap">${GC.practiceTabs('focus')}<h1>Study next</h1><p class="lead">Ranked by the marks you can still win: what a topic is worth in the paper, and how far you are from knowing it.${focusNote()}</p></div></section>
  <section class="dk dk-p"><div class="wrap dk-cols fcx">
    <div class="dk-sheet"><h2>Your next twelve</h2><ol class="fcx-list dk-roll">${top.map((f, i) => `<li style="--c:${f.s.col}" data-s="${f.s.id}"><a href="#${f.t.id}"><b class="fcx-n">${i + 1}</b><span class="fcx-t"><b>${esc(f.t.name)}</b><span>${i < 3 ? reason(f) : esc(f.s.short || f.s.name)}</span></span><span class="fcx-bar" aria-hidden="true"><i style="width:${Math.max(4, f.gain / max * 100)}%"></i></span></a></li>`).join('')}</ol></div>
    <div class="dk-sheet"><h2>By subject</h2><div class="dk-roll"><table class="fcx-tab"><tr><th>Subject</th><th>In a paper</th><th>You know</th><th>First try</th><th>To win</th></tr>${sub.map(r => `<tr style="--c:${r.s.col}" data-s="${r.s.id}"><td><a href="#${r.s.id}">${esc(r.s.short || r.s.name)}</a></td><td>${m1(r.s.avg).replace('about ', '').replace(/ marks?/, '')}</td><td><span class="fcx-know"><i style="width:${Math.round(r.kn * 100)}%"></i></span>${Math.round(r.kn * 100)}%</td><td>${r.tr ? `${r.fi} of ${r.tr}` : ''}</td><td><b>${(Math.round(r.gain * 10) / 10).toString()}</b></td></tr>`).join('')}</table></div>
      <p class="fcx-note">All numbers are marks in one paper, averaged over past years. A topic GATE asks often counts one and a half times.</p></div></div></section>`;
  /* a topic and its subject light up together */
  const desk = app.querySelector('.fcx'), light = e => { const id = e.target.closest?.('[data-s]')?.dataset.s; desk.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('hi', x.dataset.s === id)); };
  desk.addEventListener('pointerover', light); desk.addEventListener('focusin', light); desk.addEventListener('pointerleave', light); };

/* ================= the mistake book ================= */
const WHY = { s: 'Solution shown', g: 'Guessed', l: 'Left blank', c: 'Solved with a clue' };
GC.mistakePage = (app, h) => { GC.missSeed(); if (/^mistakes-(fix|go|all)$/.test(h)) return session(app, h.slice(9)); const st = S(), due = GC.missDue(), M = GC.mend(), today = new Set(M.left), ids = Object.keys(st.miss).filter(GC.qById), beat = Object.keys(st.beat).length;
  const turn = (id, r) => r.d > GC.dayN() ? when(r.d) : today.has(id) ? 'one of today’s' : 'waits for its turn';
  const by = {}; for (const id of ids) { const w = GC.qHome(id); if (!w) continue; (by[w.s.id] = by[w.s.id] || { s: w.s, L: [] }).L.push(id); }
  const now = g => g.L.filter(id => today.has(id)).length, groups = Object.values(by).sort((a, b) => now(b) - now(a) || b.L.length - a.L.length);
  app.innerHTML = `<section class="quest-top mk-top pr-top"><div class="wrap">${GC.practiceTabs('mistakes')}<h1>Mistake book</h1><p class="lead">Questions you got wrong, guessed, left blank in an exam or needed help with.</p></div></section>
  <section class="dk dk-p"><div class="wrap dk-cols mkx">
    <div class="dk-sheet mkx-left"><div class="rp-sea">${GC.boat(GC.rank(), 150, true)}<p><b>${GC.mendWord(M)}</b></p>${M.goal ? GC.planks(M) : ''}</div><div class="dk-nums"><p><b>${M.left.length}</b>for today</p><p><b>${ids.length}</b>in the book</p><p><b>${beat}</b>beaten</p></div>
      <p class="mkx-rule">Ten a day keep your ship whole, the ones worth most marks first. Trying is enough. Right after 1, 3 and 7 days, and a mistake is beaten, for 15 XP.</p>
      <div class="dk-act">${M.left.length ? `<a class="btn" href="#mistakes-fix">Repair now</a>` : ''}${due.length > M.left.length ? `<a class="btn ghost" href="#mistakes-go">${M.left.length ? 'Do more' : `Do more: ${due.length}`}</a>` : ids.length > due.length ? `<a class="btn ${M.left.length ? 'ghost' : ''}" href="#mistakes-all">Practise all ${ids.length}</a>` : ''}${ids.length ? '' : '<a class="btn" href="#focus">See what to study next</a>'}</div></div>
    <div class="dk-sheet">${ids.length ? `<h2>In the book</h2><div class="dk-roll">${groups.map((g, i) => `<details class="mk-sub" style="--c:${g.s.col}"${i || innerWidth < 1000 ? '' : ' open'}><summary><b>${esc(g.s.name)}</b><span>${per(g.L.length)}</span></summary><ul>${g.L.sort((a, b) => today.has(b) - today.has(a) || st.miss[a].d - st.miss[b].d).map(id => { const q = GC.qById(id), w = GC.qHome(id), r = st.miss[id]; return `<li><p>${esc(plain(q.q))}</p><p class="small"><b class="mk-w ${r.w || 'wrong'}">${WHY[r.w] || 'Wrong answer'}</b> ${w.t ? `<a href="#${w.t.id}">${esc(w.t.name)}</a>. ` : 'From an island exam. '}${r.b ? `${r.b} right in a row, ${turn(id, r)}` : turn(id, r).replace(/^./, c => c.toUpperCase())}.</p></li>`; }).join('')}</ul></details>`).join('')}</div>` : `<div class="mk-empty"><h2>${beat ? 'All beaten. Well done!' : 'The book is empty'}</h2><p>${beat ? 'New mistakes will land here by themselves.' : 'Answer questions on any island. The ones you get wrong will wait here for you.'}</p></div>`}</div></div></section>`; };

/* one try per question, then the answer and the reason. The same screen as in the lessons (GC.quiz) */
const session = (app, mode) => { const st = S(), fix = mode === 'fix', ids = GC.shuffle(fix ? GC.mend().left : mode === 'all' ? Object.keys(st.miss).filter(GC.qById) : GC.missDue()); if (!ids.length) { location.hash = 'mistakes'; return; }
  const qs = ids.map(GC.qById), done = {}, n = ids.length; let beat = 0; const right = () => Object.values(done).filter(Boolean).length;
  app.innerHTML = `<section class="quest-top mk-top pr-top qz-run"><div class="wrap"><a class="back" href="#mistakes">Back to the mistake book</a><h1>${fix ? 'Repair the ship' : 'Mistake book'}</h1><p class="mk-count"></p></div></section><section class="quest"><div class="wrap" id="quiz"></div></section>`;
  const why = { s: 'You saw its solution last time.', g: 'Last time you guessed it.', l: 'You left it blank in an exam.', c: 'Last time you needed a clue.' };
  GC.quiz($('#quiz', app), qs, { from: 0, one: true, mark: q => q.id in done ? { ok: done[q.id] } : null,
    note: i => { const q = qs[i]; $('.mk-count', app).innerHTML = (fix ? GC.planks(GC.mend()) : '') + `<span>${q ? `Question ${i + 1} of ${n}` : `${right()} of ${n} right`}</span>`; if (!q) return ''; const w = GC.qHome(q.id), m = st.miss[q.id]; return `<b>${esc(w.s.name)}${w.t ? `, ${w.t.name}` : ''}.</b> ${m && !(q.id in done) ? why[m.w] || 'You got it wrong last time.' : ''}`; },
    on: (ok, q, out) => { done[q.id] = ok; if (out.book === 'beat') { beat++; GC.confetti(50); } },
    say: (q, out) => { const m = st.miss[q.id], w = GC.qHome(q.id); return `<p class="qz-say">${{ beat: 'Beaten! Right three times, on three different days.', next: `Right again. It comes back once more, ${m ? when(m.d) : 'later'}.`, early: `It was not due yet, so it still comes back as planned, ${m ? when(m.d) : 'later'}.`, clue: 'It comes back tomorrow, so you can try it without the clue.', again: 'It comes back tomorrow.' }[out?.book] || ''}${out?.book === 'again' && w.t ? ` <a href="#${w.t.id}">Read ${esc(w.t.name)} again</a>` : ''}</p>`; },
    end: () => { const left = n - Object.keys(done).length, r = right(), whole = fix && !left && GC.mendEnd(r); return whole || `<h2>${r} of ${n} right${beat ? `, ${beat} beaten for good` : ''}</h2><p>${left ? `${per(left)} not answered yet. Pick ${left === 1 ? 'it' : 'one'} by its number.` : r === n ? 'Every one of them. They come back a little later, to make sure they stay.' : 'The ones you missed come back tomorrow. Read their lessons once before then.'}</p><div class="row"><a class="btn" href="#mistakes">Back to the mistake book</a><a class="btn ghost" href="#practice">All practice</a></div>`; } }); };
}
