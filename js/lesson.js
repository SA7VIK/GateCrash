/* The page of one topic (#os-vm): learn, solved examples, puzzle, questions */
{
const { $, esc } = GC;
const S = () => GC.state();
/* the question set that is open, per topic */
const setOn = {};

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
    const th = c.theme; GC.dialog(`<div class="stamped">${n === 6 ? GC.beast(sub) : th.clearPic(t)}</div><h2>${esc(t.name)} is cleared</h2><p>${th.clearLine(n, c.topics.length)} ${n >= 6 ? `${th.bossShort} is ready for you now.` : `Clear ${6 - n} more to open ${th.examThe}.`}</p>`, 'Keep going'); }, 900); };

/* ================= a topic quest ================= */
GC.topicPage = (app, sub, t) => {
  GC.ready(sub.id);
  const c = GC.content[sub.id], i = c.topics.indexOf(t), nx = c.topics[i + 1], p0 = GC.tp(t);
  const stages = [['learn', 'Learn'], ['worked', 'Examples'], ['puzzle', 'Puzzle'], ['qs', 'Questions']];
  let st = p0.cards < t.cards.length ? 'learn' : p0.worked < t.worked.length ? 'worked' : 'qs', card = Math.max(0, t.cards.findIndex((_, i) => !S().cards[GC.pageKey(t, i)]));
  /* opened from a search result: straight to that page */
  if (GC._page?.[0] === t.id && t.cards[GC._page[1]]) { st = 'learn'; card = GC._page[1]; } GC._page = null;
  /* and so does a flagged question: [topic, set, place in it] */
  let from; if (GC._flag?.[0] === t.id) { st = 'qs'; setOn[t.id] = GC._flag[1]; from = GC._flag[2]; } GC._flag = null;
  app.innerHTML = `<section class="quest-top"><div class="wrap"><a class="back" href="#${sub.id}">Back to ${sub.place}</a><h1>${t.name}</h1><div class="stages" role="tablist"></div></div></section><section class="quest"><div class="wrap" id="stage"></div></section>`;
  const tabs = () => { const p = GC.tp(t), info = { learn: [p.cards + ' of ' + t.cards.length, p.cards === t.cards.length], worked: [p.worked + ' of ' + t.worked.length, p.worked === t.worked.length], puzzle: [p.puzzle ? 'Solved' : 'Optional', p.puzzle], qs: [p.right + ' of ' + t.qs.length, p.right >= p.need] };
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
      <nav class="pager" aria-label="Lesson pages"><button class="btn ghost" data-p="-1" ${card ? '' : 'disabled'} aria-label="Back one page">${GC.key('←', true)}${GC.two('Back', '<svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"><path d="M14.500 5l-7 7 7 7"/></svg>')}</button><div class="dots">${t.cards.map((x, j) => `<button data-j="${j}" aria-label="Page ${j + 1}: ${esc(x.h)}" ${j === card ? 'aria-current="true"' : ''} class="${S().cards[GC.pageKey(t, j)] ? 'done' : ''}"></button>`).join('')}</div>${way(card)}<button class="btn" data-p="1">${last ? 'See it solved' : 'Got it, next'}${GC.key('Enter')}</button></nav>`;
    const line = $('.pg-line', el); shipAt = card; requestAnimationFrame(() => requestAnimationFrame(() => line.style.setProperty('--x', share(card) + '%')));
    if (k.toy) GC.start(sub.id, 'toys', k.toy, $('.toy', el)); else if (k.film) GC.film($('.toy', el), k.film);
    $('.pager', el).onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('list' in b.dataset) return pages(); if (b.dataset.j) { card = +b.dataset.j; GC.sfx('tap'); return go('learn'); } if (b.dataset.p === '1') { if (!S().cards[key]) GC.earn(s => s.cards[key] = 1); GC.sfx('clunk'); if (last) { go('worked'); refresh(); } else { card++; go('learn'); } } else { card--; GC.sfx('tap'); go('learn'); } };
  };
  /* one example at a time, on the same screen as the questions: the steps climb the rope, the button stays where it is */
  const shown = t.worked.map((_, j) => S().solved[t.id + ':w' + j] ? 99 : 0); let exAt = Math.max(0, shown.indexOf(0));
  const worked = el => { el.classList.add('qz', 'wx'); const N = t.worked.length, key = GC.key('Enter');
    const draw = grew => { const j = exAt, w = t.worked[j], L = w.steps.length, n = Math.min(shown[j], L + 1), done = n > L, end = j === N - 1, keep = GC.keepPane(el, grew);
      el.innerHTML = `<form class="sheet-q qz-f">${GC.qzParts(
        `<div class="ex"><div class="q">${w.q}</div></div>${n ? `<ol class="hp-steps wx-steps${grew ? ' grew' : ''}">${w.steps.slice(0, n).map(s => `<li>${s}</li>`).join('')}</ol>` : '<p class="wx-try">Solve it in your head or on paper first. Then open the steps one at a time.</p>'}${done ? `<div class="wx-ans"><b>Answer</b><p>${w.ans}</p></div>${GC.fbBar('example:' + t.id + ':w' + j, 'example')}` : ''}`, '',
        `<button class="btn">${!done ? (!n ? 'Show the first step' : n === L ? 'Show the answer' : 'Show the next step') : end ? 'On to the questions' : 'Next example'}${key}</button>${done && end ? `<button class="btn ghost" type="button" data-go="puzzle">${GC.two('Try the puzzle first', 'Puzzle')}</button>` : ''}${n && !done ? `<span class="qz-keys">Step ${n} of ${L}</span>` : ''}`,
        N > 1 ? `<div class="palette wx-list" role="group" aria-label="Examples">${t.worked.map((x, k) => `<button type="button" data-k="${k}" ${k === j ? 'aria-current="true"' : ''} class="${S().solved[t.id + ':w' + k] ? 'ok' : ''}"><b><span class="vh">Example </span>${k + 1}</b><span>${GC.brief(x.q)}</span></button>`).join('')}</div>` : '')}</form>`;
      keep(); GC.qzSet(el); };
    const pick = k => { exAt = k; draw(); GC.qzTurn(el); $('.qz-go .btn', el).focus({ preventScroll: true }); };
    el.onsubmit = e => { e.preventDefault(); const L = t.worked[exAt].steps.length; if (shown[exAt] > L) { GC.sfx('tap'); return exAt < N - 1 ? pick(exAt + 1) : go('qs'); }
      shown[exAt]++; GC.sfx('clunk'); if (shown[exAt] > L) { GC.earn(s => s.solved[t.id + ':w' + exAt] = 1, 'Example finished'); refresh(); } draw(true); $('.qz-go .btn', el).focus({ preventScroll: true }); GC.qzFit(el, true); };
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.go) return go(b.dataset.go); if (b.dataset.k) { GC.sfx('tap'); pick(+b.dataset.k); } }; draw(); };
  /* the words on the left, the toy on the right, and one row of buttons that never moves. Next lights up when a round is solved */
  const puzzle = el => { const z = t.puzzle; el.classList.add('pz'); el.innerHTML = `<div class="words rolls"><h2>${z.h}</h2><p>${z.b}</p>${S().puzzles[t.id] ? '<p class="key">You have already solved this one. Play again for fun.</p>' : '<p class="key">Optional: solve every round for a bonus of 50 XP. You can clear the topic without it.</p>'}</div><div class="pic rolls"><div class="toy"><div class="rd"></div></div></div>${GC.fbBar('puzzle:' + t.id, 'puzzle')}<div class="row pz-go"><button class="btn" type="button" data-next disabled>Next round${GC.key('Enter')}</button><button class="btn ghost" type="button" data-skip>${GC.two('Skip to the questions', 'Skip')}</button></div>`;
    const b = $('[data-next]', el), toy = $('.toy', el), skip = $('[data-skip]', el); skip.onclick = () => go('qs');
    let given = false; const solved = () => { if (given) return; given = true; const first = !S().puzzles[t.id]; GC.sfx('win'); GC.confetti(); if (first) GC.earn(s => s.puzzles[t.id] = Date.now(), 'Puzzle solved'); refresh(); };
    const win = () => { solved(); toy.innerHTML = '<div class="won"><h3>Puzzle solved</h3><p>That was the hard part. The questions will feel lighter now.</p></div>'; skip.remove(); b.innerHTML = `Go to the questions${GC.key('Enter')}`; b.disabled = false; b.onclick = () => go('qs'); b.focus({ preventScroll: true }); };
    /* a puzzle that draws its own Next button: the one in the row stands in for it */
    new MutationObserver(() => { if (el.dataset.rounds || $('.won', toy)) return; const x = $('[data-a="next"]', toy); if (!x) { b.disabled = true; return; } b.innerHTML = x.textContent + GC.key('Enter'); b.disabled = false; b.onclick = () => { GC.sfx('tap'); x.click(); $('.pic', el).scrollTop = 0; }; b.focus({ preventScroll: true }); }).observe(toy, { childList: true, subtree: true });
    win.solved = solved; GC.start(sub.id, 'play', z.play, $('.rd', el), win); GC.watchPanes(el); };
  const qs = el => { const p = GC.tp(t), sets = [{ h: 'Set 1', sub: 'Clears the topic', qs: t.qs }, ...(t.sets || [])], k = Math.min(setOn[t.id] || 0, sets.length - 1), set = sets[k], ok = s => s.qs.filter(q => S().q[q.id]?.ok).length;
    const say = s => s.note ? s.note.split(/[.:]/)[0] + '.' : `Get ${p.need} of ${t.qs.length} right to clear the topic.`, tally = s => `${ok(s)} of ${s.qs.length}`;
    /* wide: the sets side by side. Phones: one button that opens them */
    const head = () => `${sets.length > 1 ? `<div class="qsets" role="tablist" aria-label="Question sets">${sets.map((s, j) => `<button type="button" role="tab" aria-selected="${j === k}" data-set="${j}" aria-label="${s.h}: ${s.sub}. ${tally(s)} right"><b>${s.h}</b><span>${tally(s)}</span></button>`).join('')}</div><button type="button" class="qz-pick" data-sets aria-haspopup="dialog">${set.h}</button>` : ''}`, note = () => `${set.note ? `<b>${set.sub}.</b> ` : ''}${say(set)}`;
    const pickSet = () => { const d = GC.dialog(`<h2>Question sets</h2><ul class="qz-setlist">${sets.map((s, j) => `<li><button type="button" data-j="${j}" ${j === k ? 'aria-current="true"' : ''}><b>${s.h}: ${s.sub}</b><span>${tally(s)} right. ${say(s)}</span></button></li>`).join('')}</ul>`, ''); $('.qz-setlist', d).onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; d.close(); choose(+b.dataset.j); }; };
    const choose = j => { setOn[t.id] = j; GC.sfx('tap'); qs(el); };
    el.innerHTML = '<div id="quiz"></div>';
    const more = sets[k + 1];
    const start = from; from = undefined;
    GC.quiz($('#quiz', el), set.qs, { from: start, head, note, on: refresh, end: () => k ? `<h3>End of ${set.h.toLowerCase()}</h3><p>You have ${ok(set)} of ${set.qs.length} right.</p>${more ? `<button class="btn" type="button" data-set="${k + 1}">${more.h}: ${more.sub}</button>` : nx ? `<a class="btn" href="#${nx.id}">Next topic: ${nx.name}</a>` : ''}`
      : `<h3>End of the set</h3><p>You have ${GC.tp(t).right} of ${t.qs.length} right.</p>${nx ? `<a class="btn" href="#${nx.id}">Next topic: ${nx.name}</a>` : `<a class="btn" href="#${sub.id}">Back to ${sub.place}</a>`} ${more ? `<button class="btn ghost" type="button" data-set="1">Practise more: ${more.h}</button>` : ''} ${GC.reviseTopic(t)}` });
    el.onclick = e => { const b = e.target.closest('[data-set],[data-sets]'); if (!b) return; if ('sets' in b.dataset) return pickSet(); choose(+b.dataset.set); $(`.qsets [data-set="${b.dataset.set}"]`, el)?.focus({ preventScroll: true }); }; };
  go(st, false); checkClear(t, sub.id); /* clears topics that were only waiting for the now optional puzzle */
};
}
