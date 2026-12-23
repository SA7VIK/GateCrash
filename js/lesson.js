/* Subject yard, topic quest (learn, examples, puzzle, questions), quiz engine and the final exam */
{
const { $, $$, esc, C, crate, T } = GC;
const S = () => GC.state();

/* a picture in steps: film = { h, alt, s: [[drawing, words], …] }, 440 wide */
GC.film = (el, F) => { let i = 0; const N = F.s.length;
  const draw = a => { el.innerHTML = `${GC.fig(440, F.h, `${F.alt}, step ${i + 1} of ${N}`, F.s[i][0])}<div class="row film"><button type="button" class="btn sm" data-a="b" ${i ? '' : 'disabled'}>Step back</button><button type="button" class="btn sm ${i === N - 1 ? '' : 'hot'}" data-a="n">${i === N - 1 ? 'Watch again' : 'Next step'}</button><span class="small">${i + 1} of ${N}</span></div><p class="say ${i === N - 1 ? 'good' : ''}" aria-live="polite">${F.s[i][1]}</p>`; if (a) ($(`[data-a=${a}]:not(:disabled)`, el) || $('[data-a=n]', el)).focus({ preventScroll: true }); };
  el.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; i = b.dataset.a === 'b' ? i - 1 : (i + 1) % N; GC.sfx('tap'); draw(b.dataset.a); }; draw(); };

/* the read mark of a lesson page. Pages added later carry their own name n, so the marks of the older pages stay where they were */
GC.pageKey = (t, i) => `${t.id}:${t.cards[i].n || t.cards.slice(0, i).filter(c => !c.n).length}`;
/* a cleared topic counts as fully done, even when its solved examples or its puzzle (neither is needed to clear it) are still open */
GC.tp = t => { const s = S(), cards = t.cards.filter((_, i) => s.cards[GC.pageKey(t, i)]).length, worked = t.worked.filter((_, i) => s.solved[t.id + ':w' + i]).length, right = t.qs.filter(q => s.q[q.id]?.ok).length, puzzle = !!s.puzzles[t.id], need = Math.ceil(t.qs.length * .7);
  return { cards, worked, right, puzzle, need, full: cards === t.cards.length && right >= need, pct: s.cleared[t.id] ? 100 : Math.round((cards / t.cards.length + worked / t.worked.length + Math.min(1, right / need)) / 3 * 100) }; };

const checkClear = (t, sub) => { if (S().cleared[t.id] || !GC.tp(t).full) return; const c = GC.content[sub], n = c.topics.filter(x => S().cleared[x.id]).length + 1;
  setTimeout(() => { GC.earn(s => s.cleared[t.id] = Date.now(), 'Topic cleared'); GC.sfx('win'); GC.confetti(90);
    const th = c.theme; GC.dialog(`<div class="stamped">${th.clearPic(t)}</div><h2>${esc(t.name)} is cleared</h2><p>${th.clearLine(n, c.topics.length)} ${n >= 6 ? `${th.bossShort} is ready for you now.` : `Clear ${6 - n} more to open ${th.examThe}.`}</p>`, 'Keep going'); }, 900); };

/* ================= subject page: each island brings its own scene in content.theme ================= */
GC.subjectPage = (app, sub) => {
  const c = GC.content[sub.id], th = c.theme, s = S(), cleared = c.topics.filter(t => s.cleared[t.id]).length, won = s.boss[sub.id]?.won, next = c.topics.find(t => !s.cleared[t.id]);
  app.innerHTML = `<section class="yard"><div class="wrap">
    <div class="yard-top"><div><h1>${sub.place}</h1><p class="lead">${sub.name}. ${sub.line}</p></div>
      <dl class="plate"><div><dt>Worth about</dt><dd>${Math.round(sub.avg)} marks</dd></div><div><dt>Cleared</dt><dd>${cleared} of ${c.topics.length}</dd></div></dl>${next ? `<a class="btn yd-go" href="#${next.id}">${cleared || GC.tp(next).cards ? 'Continue' : 'Start'}: ${next.name}</a>` : ''}</div>
    ${th.scene(c.topics.map((t, i) => ({ t, i, p: GC.tp(t), done: !!s.cleared[t.id], next: t === next })))}</div></section>
  ${GC.reviseLine(sub)}
  <section class="boss ${cleared >= 6 ? 'ready' : ''}"><div class="wrap two-even"><div>${th.bossPic(won)}</div><div><h2>${th.exam}</h2><p>Ten mixed questions in fifteen minutes, marked exactly like GATE. Wrong MCQs lose a third of their marks. Score 60% to win the golden key, 300 XP and your certificate.</p>
    ${cleared >= 6 || won ? `<a class="btn" href="#${sub.id}-boss">${won ? 'Take it again' : 'Start the exam'}</a>${s.boss[sub.id] ? `<p class="small">Best score so far: ${s.boss[sub.id].best}%</p>` : ''}${won ? `<button class="btn ghost" id="cert">See my certificate</button>` : ''}` : `<p class="lockline"><b>${6 - cleared} more</b> cleared topic${6 - cleared > 1 ? 's' : ''} and ${th.unlock}.</p>`}</div></div></section>`;
  app.insertAdjacentHTML('beforeend', GC.trialBlock(sub));
  th.after && th.after(app);
  $('#cert', app)?.addEventListener('click', () => certificate(sub));
  /* straight after a won exam: show the boss, now beaten, and let the picture pop once */
  if (GC._justWon === sub.id) { GC._justWon = null; const b = $('.boss', app); b.classList.add('just-won'); requestAnimationFrame(() => b.scrollIntoView({ block: 'center', behavior: GC.calm ? 'auto' : 'smooth' })); }
};

/* ================= a topic quest ================= */
GC.topicPage = (app, sub, t) => {
  const c = GC.content[sub.id], i = c.topics.indexOf(t), nx = c.topics[i + 1], p0 = GC.tp(t);
  const stages = [['learn', 'Learn'], ['worked', GC.two('Solved examples', 'Examples')], ['puzzle', GC.two('Puzzle (optional)', 'Puzzle')], ['qs', 'Questions']];
  let st = p0.cards < t.cards.length ? 'learn' : p0.worked < t.worked.length ? 'worked' : 'qs', card = Math.max(0, t.cards.findIndex((_, i) => !S().cards[GC.pageKey(t, i)]));
  /* opened from a search result: straight to that page */
  if (GC._page?.[0] === t.id && t.cards[GC._page[1]]) { st = 'learn'; card = GC._page[1]; } GC._page = null;
  app.innerHTML = `<section class="quest-top"><div class="wrap"><a class="back" href="#${sub.id}">Back to ${sub.place}</a><h1>${t.name}</h1><div class="stages" role="tablist"></div></div></section><section class="quest"><div class="wrap" id="stage"></div></section>`;
  const tabs = () => { const p = GC.tp(t), info = { learn: [p.cards + ' of ' + t.cards.length, p.cards === t.cards.length], worked: [p.worked + ' of ' + t.worked.length, p.worked === t.worked.length], puzzle: [p.puzzle ? 'Solved' : GC.two('Bonus 50 XP', 'Optional'), p.puzzle], qs: [p.right + ' of ' + t.qs.length, p.right >= p.need] };
    $('.stages', app).innerHTML = stages.map(([k, n]) => `<button role="tab" aria-selected="${st === k}" data-s="${k}" class="${info[k][1] ? 'done' : ''}"><b>${n}</b><span>${info[k][0]}</span></button>`).join(''); };
  $('.stages', app).onclick = e => { const b = e.target.closest('[data-s]'); if (b) { GC.sfx('tap'); go(b.dataset.s); } };
  const go = (k, focus) => { st = k; tabs(); const el = $('#stage', app); el.innerHTML = ''; const box = document.createElement('div'); el.append(box); ({ learn, worked, puzzle, qs })[k](box); if (focus !== false) { const y = $('.quest', app).getBoundingClientRect().top + scrollY - (GC.phone() ? 56 : 130); if (scrollY > y) scrollTo({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); } };
  const refresh = () => { tabs(); checkClear(t, sub.id); };

  const exam = GC.exam && GC.exam[t.id];
  /* phones: your own ship sails along the lesson, with a gold wake behind it. A tap opens the list of pages */
  let shipAt = card; const share = i => t.cards.length > 1 ? i / (t.cards.length - 1) * 100 : 100;
  const way = i => { const n = t.cards.length, pct = share(shipAt); return `<button type="button" class="pg-way" data-list aria-haspopup="dialog" aria-label="Page ${i + 1} of ${n}. Show all pages"><span class="pg-line" style="--x:${pct}%"><i></i>${GC.boat(GC.rank(GC.xp()), 34)}</span><span class="pg-n">${i + 1} of ${n}</span></button>`; };
  const pages = () => { const d = GC.dialog(`<h2>Pages in this lesson</h2><ol class="pg-list">${t.cards.map((x, j) => `<li><button type="button" data-j="${j}" class="${S().cards[GC.pageKey(t, j)] ? 'done' : ''}" ${j === card ? 'aria-current="true"' : ''}><b>${j + 1}</b><span>${x.h}</span></button></li>`).join('')}</ol>`, ''); GC.sfx('tap');
    $('.pg-list', d).onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; card = +b.dataset.j; d.close(); go('learn'); }; $('[aria-current]', d).focus(); };
  const learn = el => { const k = t.cards[card], last = card === t.cards.length - 1, key = GC.pageKey(t, card);
    el.innerHTML = `<article class="card ${k.toy || k.film ? 'has-toy' : ''}"><div class="words"><h2>${k.h}</h2>${k.b}</div><div class="pic">${k.toy || k.film ? '<div class="toy"></div>' : k.fig}</div></article>${GC.fbBar('learn:' + key)}${last && exam ? `<aside class="asked"><h2>What GATE asks here</h2><ul>${exam.map(x => `<li>${x}</li>`).join('')}</ul></aside>` : ''}
      <nav class="pager" aria-label="Lesson pages"><button class="btn ghost" data-p="-1" ${card ? '' : 'disabled'} aria-label="Back one page">${GC.two('Back', '<svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"><path d="M14.500 5l-7 7 7 7"/></svg>')}</button><div class="dots">${t.cards.map((x, j) => `<button data-j="${j}" aria-label="Page ${j + 1}: ${esc(x.h)}" ${j === card ? 'aria-current="true"' : ''} class="${S().cards[GC.pageKey(t, j)] ? 'done' : ''}"></button>`).join('')}</div>${way(card)}<button class="btn" data-p="1">${last ? 'See it solved' : 'Got it, next'}</button></nav>`;
    const line = $('.pg-line', el); shipAt = card; requestAnimationFrame(() => requestAnimationFrame(() => line.style.setProperty('--x', share(card) + '%')));
    if (k.toy) GC.toys[k.toy]($('.toy', el)); else if (k.film) GC.film($('.toy', el), k.film);
    $('.pager', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('list' in b.dataset) return pages(); if (b.dataset.j) { card = +b.dataset.j; GC.sfx('tap'); return go('learn'); } if (b.dataset.p === '1') { if (!S().cards[key]) GC.earn(s => s.cards[key] = 1); GC.sfx('clunk'); if (last) { go('worked'); refresh(); } else { card++; go('learn'); } } else { card--; GC.sfx('tap'); go('learn'); } };
  };
  const worked = el => { const shown = t.worked.map((_, j) => S().solved[t.id + ':w' + j] ? 99 : 0);
    const draw = () => { el.innerHTML = `<p class="intro">Try each one in your head first. Then open the steps one at a time and check your thinking.</p><div class="examples">${t.worked.map((w, j) => { const n = Math.min(shown[j], w.steps.length + 1), done = n > w.steps.length; return `<article class="ex"><h3>Example ${j + 1}</h3><div class="q">${w.q}</div><ol>${w.steps.slice(0, n).map(s => `<li>${s}</li>`).join('')}</ol>${done ? `<p class="ans">${w.ans}</p>${GC.fbBar('example:' + t.id + ':w' + j, 'example')}` : `<button class="btn sm" data-w="${j}">${n === 0 ? 'Show the first step' : n === w.steps.length ? 'Show the answer' : 'Next step'}</button>`}</article>`; }).join('')}</div><div class="onward"><button class="btn" data-go="qs">On to the questions</button><button class="btn ghost" data-go="puzzle">Try the puzzle first (optional)</button></div>`; };
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('go' in b.dataset) return go(b.dataset.go || 'qs'); if (!('w' in b.dataset)) return; const j = +b.dataset.w; shown[j]++; GC.sfx('clunk'); if (shown[j] > t.worked[j].steps.length) { GC.earn(s => s.solved[t.id + ':w' + j] = 1, 'Example finished'); refresh(); } draw(); $(`[data-w="${j}"]`, el)?.focus(); }; draw(); };
  const puzzle = el => { const z = t.puzzle; el.innerHTML = `<article class="card puzzle"><div class="words"><h2>${z.h}</h2><p>${z.b}</p>${S().puzzles[t.id] ? '<p class="key">You have already solved this one. Play again for fun.</p>' : '<p class="key">Optional: solve every round for a bonus of 50 XP. You can clear the topic without it.</p>'}<p><button class="btn ghost sm" data-skip>Skip to the questions</button></p></div><div class="pic"><div class="toy"><div class="rd"></div></div></div></article>${GC.fbBar('puzzle:' + t.id, 'puzzle')}`;
    $('[data-skip]', el).onclick = () => go('qs');
    let given = false; const solved = () => { if (given) return; given = true; const first = !S().puzzles[t.id]; GC.sfx('win'); GC.confetti(); if (first) GC.earn(s => s.puzzles[t.id] = Date.now(), 'Puzzle solved'); refresh(); };
    const win = () => { solved(); $('.toy', el).innerHTML = `<div class="won"><h3>Puzzle solved</h3><p>That was the hard part. The questions will feel lighter now.</p><button class="btn" data-go>Go to the questions${GC.key('Enter')}</button></div>`; const b = $('[data-go]', el); b.onclick = () => go('qs'); b.focus({ preventScroll: true }); };
    win.solved = solved; GC.play[z.play]($('.rd', el), win); };
  const qs = el => { const p = GC.tp(t), sets = [{ h: 'Set 1', sub: 'Clears the topic', qs: t.qs }, ...(t.sets || [])], k = Math.min(setOn[t.id] || 0, sets.length - 1), set = sets[k], ok = s => s.qs.filter(q => S().q[q.id]?.ok).length;
    el.innerHTML = `${sets.length > 1 ? `<div class="qsets" role="tablist" aria-label="Question sets">${sets.map((s, j) => `<button type="button" role="tab" aria-selected="${j === k}" data-set="${j}"><b>${s.h}: ${s.sub}</b><span>${ok(s)} of ${s.qs.length} right</span></button>`).join('')}</div>` : ''}
      <p class="intro">${k ? set.note : `Get ${p.need} of ${t.qs.length} right to clear this topic. A first-try answer earns full XP.`}</p><div id="quiz"></div>`;
    const more = sets[k + 1];
    GC.quiz($('#quiz', el), set.qs, { on: (...a) => { refresh(...a); const sp = $('.qsets [aria-selected=true] span', el); if (sp) sp.textContent = `${ok(set)} of ${set.qs.length} right`; }, end: () => k ? `<h3>End of ${set.h.toLowerCase()}</h3><p>You have ${ok(set)} of ${set.qs.length} right.</p>${more ? `<button class="btn" type="button" data-set="${k + 1}">${more.h}: ${more.sub}</button>` : nx ? `<a class="btn" href="#${nx.id}">Next topic: ${nx.name}</a>` : ''}`
      : `<h3>End of the set</h3><p>You have ${GC.tp(t).right} of ${t.qs.length} right.</p>${nx ? `<a class="btn" href="#${nx.id}">Next topic: ${nx.name}</a>` : `<a class="btn" href="#${sub.id}">Back to ${sub.place}</a>`} ${more ? `<button class="btn ghost" type="button" data-set="1">Practise more: ${more.h}</button>` : ''} ${GC.reviseTopic(t)}` });
    el.onclick = e => { const b = e.target.closest('[data-set]'); if (!b) return; setOn[t.id] = +b.dataset.set; GC.sfx('tap'); qs(el); $(`.qsets [data-set="${b.dataset.set}"]`, el)?.focus(); }; };
  go(st, false); checkClear(t, sub.id); /* clears topics that were only waiting for the now optional puzzle */
  app.onkeydown = e => { if (st === 'learn' && !e.target.closest('input,button,g,a') && /Arrow(Left|Right)/.test(e.key)) $(`.pager [data-p="${e.key === 'ArrowRight' ? 1 : -1}"]`, app)?.click(); };
};

/* ================= questions ================= */
const kind = { mcq: 'Choose one', msq: 'Choose all that apply', nat: 'Type a number' }, level = { easy: 'Warm-up', hard: 'Tough', pyq: 'Previous year' };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
GC.isRight = (q, v) => v == null ? false : q.t === 'msq' ? same(v, q.a) : Math.abs(+v - q.a) <= (q.tol || 0) + 1e-9;
/* options are plain text, except for small marks such as powers and bold */
const rich = s => esc(s).replace(/&lt;(\/?(?:sup|sub|b|i|code|br))&gt;/g, '<$1>').replace(/&amp;(lt|gt|amp|nbsp);/g, '&$1;').replace(/&lt;span class=&quot;ov&quot;&gt;(.*?)&lt;\/span&gt;/g, '<span class="ov">$1</span>');
const ansText = q => q.t === 'nat' ? String(q.a).replace('-', '−') : [].concat(q.a).map(i => q.o[i]).join(' and ');
const qBody = (q, v, locked, uid) => `<div class="q-meta"><span class="tag ${q.d}">${q.d === 'pyq' ? q.y : level[q.d]}</span><span>${kind[q.t]}</span><span>${q.m} mark${q.m > 1 ? 's' : ''}</span></div><div class="q">${q.q}</div>
  ${q.t === 'nat' ? `<label class="nat">Your answer <input id="${uid}" type="text" inputmode="decimal" autocomplete="off" value="${v ?? ''}" ${locked ? 'disabled' : ''}>${locked ? '' : GC.signKey}</label>` : `<div class="opts">${q.o.map((o, i) => `<label class="opt"><input type="${q.t === 'mcq' ? 'radio' : 'checkbox'}" name="${uid}" value="${i}" ${(q.t === 'msq' ? (v || []).includes(i) : v === i) ? 'checked' : ''} ${locked ? 'disabled' : ''}><span>${rich(o)}</span></label>`).join('')}</div>`}`;
GC.qParts = () => ({ qBody, readV, rich, ansText, level, kind });
const setOn = {};
const readV = (q, el) => { if (q.t === 'nat') { const s = $('.nat input', el).value.trim().replace('−', '-'); return s === '' || isNaN(+s) ? null : +s; } const c = $$('.opts input:checked', el).map(x => +x.value); return c.length ? (q.t === 'mcq' ? c[0] : c) : null; };

GC.quiz = (el, qs, o = {}) => {
  let i = o.from ?? Math.max(0, qs.findIndex(q => !S().q[q.id]?.ok)), combo = 0; const ses = {}; if (!el.closest('dialog')) el.classList.add('qz');
  const draw = focus => {
    if (i >= qs.length) { el.innerHTML = `${pal()}<div class="sheet-q end">${o.end ? o.end() : ''}</div>`; return; }
    const q = qs[i], r = ses[q.id] || {}, key = GC.key('Enter');
    el.innerHTML = `${qs.length > 1 ? pal() : ''}<form class="sheet-q ${r.done ? (r.ok ? 'ok' : 'no') : ''}">${GC.qzParts(r.done && (r.ok || r.show) ? GC.qMarked(q, r.v) : qBody(q, r.v, r.done, 'q-' + q.id),
      !r.done ? (r.msg ? `<p class="nudge">${r.msg}</p>` : '') : r.ok ? `<h3>Correct${combo > 2 ? `, ${combo} in a row` : ''}</h3>${GC.whyView(q, true)}${more(q)}` : r.show ? `<h3 class="qz-v">Not quite</h3>${GC.whyView(q, true)}${more(q)}` : '<h3>Not quite</h3><p>Read the question once more. What did you assume?</p>',
      !r.done ? `<button class="btn">Check my answer${key}</button>${GC.qzHint(q)}` : r.ok || r.show ? (qs.length > 1 ? `<button class="btn" type="button" data-n>${i === qs.length - 1 ? 'Finish' : 'Next question'}${key}</button>` : '') + (r.ok ? GC.guessBtn(q) : '') : `<button class="btn" type="button" data-again>Try again${key}</button><button class="btn ghost" type="button" data-show>Show me why</button>`, r.done)}</form>`;
    if (focus) { $('.qz-go .btn', el)?.focus({ preventScroll: true }); GC.qzShow(el); }
  };
  /* a new question starts at its top, however far down the last explanation went */
  const top = () => { const y = el.getBoundingClientRect().top - (GC.phone() ? 66 : 84); if (y < 0 && !el.closest('dialog')) scrollBy(0, y); };
  const more = q => o.after ? o.after(q) : '';
  const pal = () => `<div class="palette" role="group" aria-label="Question list">${qs.map((q, k) => { const r = o.mark ? o.mark(q) : S().q[q.id]; return `<button type="button" data-k="${k}" ${k === i ? 'aria-current="true"' : ''} class="${r?.ok ? 'ok' : r ? 'no' : ''}" aria-label="Question ${k + 1}${r?.ok ? ', solved' : r ? ', wrong so far' : ''}">${k + 1}</button>`; }).join('')}</div>`;
  el.onsubmit = e => { e.preventDefault(); const q = qs[i], v = readV(q, el); if (v == null) { ses[q.id] = { msg: q.t === 'nat' ? 'Type a number first.' : 'Choose an option first.' }; return draw(); } const ok = GC.isRight(q, v); ses[q.id] = { v, ok, done: true }; combo = ok ? combo + 1 : 0; GC.sfx(ok ? 'ok' : 'no'); GC.answer(q, ok); if (ok && combo === 3) GC.confetti(30); draw(true); o.on && o.on(ok, q); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = qs[i]; if (b.dataset.k) { i = +b.dataset.k; GC.sfx('tap'); draw(); top(); GC.qzFit(el); } else if ('n' in b.dataset) { i++; GC.sfx('tap'); draw(); top(); GC.qzFit(el); if (GC.typing()) $('.nat input', el)?.focus({ preventScroll: true }); } else if ('again' in b.dataset) { ses[q.id] = {}; draw(); $('input', el)?.focus(); } else if ('show' in b.dataset) { ses[q.id].show = true; draw(true); } };
  draw();
};

/* ================= the final exam ================= */
let examTick;
GC.leaveExam = () => clearInterval(examTick);
GC.bossPage = (app, sub) => {
  const c = GC.content[sub.id], cleared = c.topics.filter(t => S().cleared[t.id]).length;
  if (cleared < 6 && !S().boss[sub.id]?.won) { location.hash = sub.id; return; }
  const pool = GC.shuffle(c.topics).slice(0, 6).map(t => GC.shuffle(t.qs.filter(q => q.d !== 'easy'))[0]), qs = GC.shuffle([...pool, ...GC.shuffle(c.bossQs).slice(0, 4)]), V = {}, mark = {}, tm = {}; let i = 0, left = 900, over = false; const t0 = Date.now();
  const pal = () => `<div class="palette">${qs.map((q, k) => `<button type="button" data-k="${k}" ${k === i ? 'aria-current="true"' : ''} class="${V[q.id] != null ? 'ok' : ''}${mark[q.id] ? ' mk' : ''}" aria-label="Question ${k + 1}${V[q.id] != null ? ', answered' : ''}${mark[q.id] ? ', marked' : ''}">${k + 1}</button>`).join('')}</div>`;
  const clock = () => `${left / 60 | 0}:${String(left % 60).padStart(2, '0')}`;
  const keep = () => { if ($('.sheet-q', app)) { const v = readV(qs[i], app); if (v == null) delete V[qs[i].id]; else V[qs[i].id] = v; } };
  const draw = () => { const q = qs[i]; app.innerHTML = `<section class="quest-top exam"><div class="wrap exam-bar"><h1>${c.theme.exam}</h1><p class="clock" role="timer">${clock()}</p><button class="btn sm red nt" type="button" data-end>Hand in</button></div></section><section class="quest"><div class="wrap">${pal()}<form class="sheet-q"><p class="small">Question ${i + 1} of 10</p>${qBody(q, V[q.id], false, 'x-' + q.id)}<div class="row xm-btns"><button class="btn">${i === 9 ? 'Save' : 'Save and next'}</button><button class="btn ghost" type="button" data-m>${mark[q.id] ? GC.two('Remove mark', 'Unmark') : GC.two('Mark for later', 'Mark')}</button><button class="btn ghost" type="button" data-c>${GC.two('Clear answer', 'Clear')}</button><button class="btn red wt" type="button" data-end>Hand in</button></div></form></div></section>`; };
  const top = () => { const y = $('.exam', app).offsetTop; if (scrollY > y) scrollTo(0, y); };
  app.onsubmit = e => { e.preventDefault(); keep(); GC.sfx('clunk'); if (i < 9) i++; draw(); top(); };
  app.onclick = e => { const b = e.target.closest('button'); if (!b || over) return; const q = qs[i]; if (b.dataset.k) { keep(); i = +b.dataset.k; draw(); top(); } else if ('m' in b.dataset) { keep(); mark[q.id] = !mark[q.id]; draw(); } else if ('c' in b.dataset) { delete V[q.id]; draw(); } else if ('end' in b.dataset) { keep(); const n = 10 - Object.keys(V).length; const d = GC.dialog(`<h2>Hand in your paper?</h2><p>${n ? `${n} question${n > 1 ? 's have' : ' has'} no answer yet.` : 'Every question has an answer.'} You have ${clock()} left.</p><button class="btn" id="yes">Hand in</button>`, 'Keep working'); $('#yes', d).onclick = () => { d.close(); finish(); }; } };
  clearInterval(examTick); examTick = setInterval(() => { left--; tm[qs[i].id] = (tm[qs[i].id] || 0) + 1; const k = $('.clock', app); if (k) { k.textContent = clock(); k.classList.toggle('low', left < 120); } if (left <= 0) { keep(); finish(); } }, 1000);
  const finish = () => { if (over) return; over = true; const now = Date.now(); clearInterval(examTick); GC.$('dialog.gc-dlg')?.close(); let sc = 0, tot = 0; const rows = qs.map(q => { const v = V[q.id], ok = GC.isRight(q, v), m = v == null ? 0 : ok ? q.m : q.t === 'mcq' ? -q.m / 3 : 0; sc += m; tot += q.m; return { q, v, ok, m }; }); const pct = Math.round(sc / tot * 100), win = sc / tot >= .6 - 1e-9, was = S().boss[sub.id]?.won, best0 = S().boss[sub.id]?.best ?? -99;
    GC.earn(s => { const d = s.days[GC.day()] || (s.days[GC.day()] = { s: 0, q: 0 }); rows.forEach(r => { if (r.v == null) return; d.q++; if (!r.ok) GC.missAdd(r.q.id); const x = s.q[r.q.id]; if (!x) s.q[r.q.id] = { ok: r.ok, first: r.ok, n: 1 }; else { x.n++; x.ok = x.ok || r.ok; } }); s.examLog = [...(s.examLog || []), { id: sub.id, at: now }].slice(-300); const b = s.boss[sub.id] || { best: -99 }; s.boss[sub.id] = { won: !!(b.won || win), best: Math.max(b.best, pct), at: b.at || (win ? Date.now() : 0) }; }, 'Exam finished'); GC._cert = null;
    const kept = GC.logTry({ at: now, k: 'boss', s: sub.id, ids: qs.map(q => q.id), a: qs.map(q => V[q.id] ?? null), sc: Math.round(sc * 100) / 100, tot, secs: Math.round((now - t0) / 1000), t: qs.map(q => tm[q.id] || 0) });
    app.onsubmit = app.onclick = null; const num = x => (x > 0 ? '+' : '') + (Math.round(x * 100) / 100).toString().replace('-', '−');
    app.innerHTML = `<section class="quest-top exam"><div class="wrap"><h1>${win ? 'You beat ' + c.theme.bossName : 'Not this time'}</h1><p class="score">${num(sc).replace('+', '')} <span>of ${tot} marks, ${String(pct).replace('-', '−')}%</span></p><p>${win ? (was ? 'The key is already yours.' : c.theme.winLine) : 'You need 60%. Go through what you missed below, then come back. The questions will change.'}</p><div class="row">${win ? `<button class="btn" id="cert2">${c.theme.winBtn}</button>` : ''}<a class="btn${win ? ' ghost' : ''}" href="#${sub.id}">Back to ${sub.place}</a></div></div></section><section class="quest"><div class="wrap an"></div></section>`; GC.reviewPart($('.an', app), kept); GC.showTry(kept); scrollTo(0, 0);
    if (win) { GC.sfx('win'); $('#cert2', app).onclick = () => certificate(sub); GC.keyMoment(sub, { first: !was, pct, best: pct > best0, was: best0 }); } };
  draw();
};

const certificate = GC.certificate = sub => { const s = S(), st = GC.stats(), b = s.boss[sub.id], d = new Date(b.at || Date.now()).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const dlg = GC.dialog(`<div class="cert"><svg viewBox="0 0 120 60" width="120" aria-label="Golden key"><g fill="none" stroke="#F2A900" stroke-width="9"><circle cx="26" cy="30" r="17"/><path d="M43 30h66M92 30v16M106 30v13"/></g></svg><h2>${sub.place}</h2><p>This certifies that</p><p class="who"></p><p>cleared ${sub.name} with a best score of <b>${b.best}%</b>, after solving <b>${st.solved}</b> problems in <b>${GC.dur(st.secs)}</b>.</p><p class="small">${d}. A Gatecrash certificate, for pride and not for official use.</p></div><label class="num">Name on the certificate <input id="cert-name" maxlength="40" autocomplete="off"></label>`, 'Back to the voyage');
  const w = $('.who', dlg), n = $('#cert-name', dlg), put = () => w.textContent = s.name || 'Your name here'; n.value = s.name; put(); n.oninput = () => { s.name = n.value; put(); GC.save(); }; };
}
