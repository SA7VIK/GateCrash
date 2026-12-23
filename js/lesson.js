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

/* The frame of a topic never grows with its title. A title that needs more room is set a little smaller, half a pixel at a time, until nothing sticks out,
   nothing is covered and no handle or door is pushed away. The titles of an island keep one size as long as that size is big enough to read well */
const FRAME = '.plaque,.label,.word,.plate2,.board3,.hface,.slab,.pit,.stall,.box';
const crowded = a => { const t = $('.ttl', a), g = document.createRange(), B = e => e.getBoundingClientRect(); g.selectNodeContents(t); const L = [...g.getClientRects()].filter(r => r.width > 1); if (!L.length) return false; const f = B(t.closest(FRAME) || a);
  if (Math.max(...L.map(r => r.bottom)) > f.bottom - 3 || Math.max(...L.map(r => r.right)) > f.right - 3 || f.bottom > B(a).bottom + 1) return true;
  return $$('.pull,.door,.hot,.st,.pc,.meter,.stamp', a).some(o => { const q = B(o); if (q.width < 3) return false; if (o.matches('.pull,.door') && q.bottom > B(o.parentElement).bottom + 1) return true;
    return L.some(r => Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 && Math.min(r.bottom - 4, q.bottom) - Math.max(r.top + 4, q.top) > 1); }); };
GC.fitTitles = app => { const box = $('.yd-scene', app), A = $$('.yd-scene li>a', app).filter(a => $('.ttl', a)), T = A.map(a => $('.ttl', a)); if (!A.length) return;
  const fit = () => { if (!box.isConnected) return; T.forEach(t => { t.style.fontSize = t.style.hyphens = ''; }); const base = parseFloat(getComputedStyle(T[0]).fontSize), low = 14;
    const own = A.map((a, i) => { let v = base; while (v > low && crowded(a)) { v -= .5; T[i].style.fontSize = v + 'px'; } if (v <= low && crowded(a)) T[i].style.hyphens = 'auto'; return v; }), all = Math.max(Math.min(base, 17.5), Math.min(...own)); T.forEach((t, i) => { const v = Math.min(all, own[i]); t.style.fontSize = v < base ? v + 'px' : ''; }); };
  let w = 0, h = 0; fit(); document.fonts?.ready.then(fit); const ro = new ResizeObserver(() => { if (!box.isConnected) return ro.disconnect(); const x = box.clientWidth, y = innerWidth > 700 ? box.clientHeight : 0; if (x === w && y === h) return; w = x; h = y; requestAnimationFrame(fit); }); ro.observe(box); };
/* The doodle of an island. It waits at the topic that is next, and comes to the topic you point at or tab to.
   svg faces right, box is its viewBox, w its width as a share of the scene. at(a, h) is where it stands at a topic: left and top in the window, h its height.
   home: where it lives while nobody points (Databases). fly: it flies instead of hopping. on(a): something else that answers */
GC.runner = (app, o) => { const box = $('.yd-scene', app), A = $$('.yd-scene li>a', app); if (!box || !A.length) return;
  const w = document.createElement('div'); w.className = `walker${o.fly ? ' fly' : ''}`; w.setAttribute('aria-hidden', 'true'); w.innerHTML = `<div class="w-flip"><svg viewBox="${o.box}">${o.svg}</svg></div>`; box.append(w);
  const start = Math.max(0, A.findIndex(a => a.matches('.nextup,.up'))); let at = -1, x0 = 0, y0 = 0, done, back;
  const go = (i, now) => { if (!box.isConnected) return; clearTimeout(back); const b = box.getBoundingClientRect(); w.style.width = Math.max(o.min || 40, Math.min(o.max || 64, b.width * o.w)) + 'px';
    const [px, py] = i < 0 ? o.home() : o.at(A[i], w.offsetHeight), x = Math.min(px - b.left, b.width - w.offsetWidth + (o.over || 16)), y = py - b.top, d = Math.hypot(x - x0, y - y0), ms = now || GC.calm ? 0 : Math.min(1500, 300 + d * (o.fly ? 1.1 : .9));
    if (!now && Math.abs(x - x0) > 4) w.classList.toggle('left', x < x0);
    w.style.transitionDuration = ms + 'ms'; w.style.transform = `translate(${x}px, ${y}px)`; w.style.setProperty('--ms', ms + 'ms'); w.classList.toggle('leap', !o.fly && Math.abs(y - y0) > 20); w.classList.toggle('walking', ms > 0);
    clearTimeout(done); done = setTimeout(() => { w.classList.remove('walking'); if (i < 0) o.asleep(true); }, ms); at = i; x0 = x; y0 = y; if (i >= 0 && o.on) o.on(A[i], now); };
  const come = i => { if (o.home && at < 0) o.asleep(false); if (i !== at) go(i); else clearTimeout(back); };
  A.forEach((a, i) => { a.addEventListener('pointerenter', () => come(i)); a.addEventListener('focus', () => come(i)); });
  if (o.home) box.addEventListener('pointerleave', () => { clearTimeout(back); back = setTimeout(() => go(-1), 1400); });
  const first = o.home ? -1 : start; if (o.home) o.asleep(true); requestAnimationFrame(() => go(first, true)); const ro = new ResizeObserver(() => { if (box.isConnected) requestAnimationFrame(() => go(at < 0 ? first : at, true)); else ro.disconnect(); }); ro.observe(box); };
/* ================= subject page: the whole island in one look =================
   content.theme brings the scene with every topic, and the ground that runs along the foot of the window. The scene names the topics and marks them (a star = asked often).
   Everything else about a topic is on the card beside it, which follows the pointer and the Tab key. Then the exam, the formula cards and the trial.
   On wide windows all of it fits the window exactly (css/style.css, "an island in one look"). The keys 1 to 9 open a topic, Enter opens the one on the card */
GC.subjectPage = (app, sub) => {
  const c = GC.content[sub.id], th = c.theme, s = S(), cleared = c.topics.filter(t => s.cleared[t.id]).length, boss = s.boss[sub.id], won = boss?.won, ready = cleared >= 6 || won, next = c.topics.find(t => !s.cleared[t.id]);
  const L = c.topics.map((t, i) => ({ t, i, p: GC.tp(t), done: !!s.cleared[t.id], next: t === next }));
  const about = ({ t, i, p, done, next }) => { const R = [['Learn', p.cards, t.cards.length], ['Examples', p.worked, t.worked.length], ['Questions', p.right, t.qs.length]];
    return `<p class="tc-k">${done ? 'Cleared' : next ? 'Next up' : `Topic ${i + 1}`}${t.hot ? '<span><i class="tc-star"></i>Asked often</span>' : ''}</p><h2>${t.name}</h2><p class="tc-tag">${t.tag}</p>
      <ul class="tc-bars">${R.map(([k, a, b]) => `<li>${k}<b>${a} of ${b}</b><span class="meter"><i style="width:${Math.min(100, a / b * 100)}%"></i></span></li>`).join('')}</ul>
      <a class="btn" href="#${t.id}">${done ? 'Open again' : R.some(r => r[1]) ? 'Continue' : 'Start'}${GC.key('Enter')}</a>`; };
  app.innerHTML = `<section class="yard yd">${th.ground ? `<div class="yd-ground" aria-hidden="true">${th.ground}</div>` : ''}<div class="wrap yd-one">
    <div class="yard-top"><h1>${sub.place}</h1><p class="yd-name">${sub.name}</p><p class="lead">${sub.line}</p></div>
    <dl class="plate"><div><dt>Worth about</dt><dd>${Math.round(sub.avg)} marks</dd></div><div><dt>Cleared</dt><dd>${cleared} of ${c.topics.length}</dd></div></dl>
    <div class="yd-scene">${th.scene(L)}</div>
    <div class="yd-side"><section class="yd-topic" aria-label="About this topic"></section>
      <section class="boss yd-boss ${ready ? 'ready' : ''}"><div class="yd-pic">${th.bossPic(won)}</div><div class="yd-exam"><h2>${th.exam}</h2>
        ${ready ? `<p>${won ? 'You have the golden key.' : 'Ten questions in 15 minutes. 60% wins the golden key.'}${boss ? ` Best score: ${boss.best}%.` : ''}</p><div class="row"><a class="btn sm hot" href="#${sub.id}-boss">${won ? 'Take it again' : 'Start the exam'}</a>${won ? '<button class="btn sm" id="cert">Certificate</button>' : ''}</div>`
          : `<p><b>${6 - cleared} more</b> cleared topic${6 - cleared > 1 ? 's' : ''} and ${th.unlock}.</p>`}</div></section>
      <div class="yd-tiles">${GC.deckTile(sub)}${GC.trialTile(sub)}</div></div></div></section>`;
  /* a topic nobody has started shows no "0%" */
  const A = $$('.yd-scene li>a', app); A.forEach((a, i) => { if (!L[i].p.pct) a.classList.add('fresh'); });
  const card = $('.yd-topic', app); let on = -1; const show = i => { if (i === on || !L[i]) return; on = i; card.innerHTML = about(L[i]); A.forEach((a, k) => a.classList.toggle('on', k === i)); };
  GC.pointAt(A, show); show(Math.max(0, L.findIndex(x => x.next)));
  GC.fitTitles(app);
  th.after && th.after(app);
  $('#cert', app)?.addEventListener('click', () => certificate(sub)); $('[data-trial]', app)?.addEventListener('click', () => GC.trialInfo(sub));
  /* straight after a won exam: show the boss, now beaten, and let the picture pop once */
  if (GC._justWon === sub.id) { GC._justWon = null; const b = $('.boss', app); b.classList.add('just-won'); requestAnimationFrame(() => b.scrollIntoView({ block: 'nearest', behavior: GC.calm ? 'auto' : 'smooth' })); }
};

/* ================= a topic quest ================= */
GC.topicPage = (app, sub, t) => {
  const c = GC.content[sub.id], i = c.topics.indexOf(t), nx = c.topics[i + 1], p0 = GC.tp(t);
  const stages = [['learn', 'Learn'], ['worked', 'Examples'], ['puzzle', 'Puzzle'], ['qs', 'Questions']];
  let st = p0.cards < t.cards.length ? 'learn' : p0.worked < t.worked.length ? 'worked' : 'qs', card = Math.max(0, t.cards.findIndex((_, i) => !S().cards[GC.pageKey(t, i)]));
  /* opened from a search result: straight to that page */
  if (GC._page?.[0] === t.id && t.cards[GC._page[1]]) { st = 'learn'; card = GC._page[1]; } GC._page = null;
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
    if (k.toy) GC.toys[k.toy]($('.toy', el)); else if (k.film) GC.film($('.toy', el), k.film);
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
    win.solved = solved; GC.play[z.play]($('.rd', el), win); GC.watchPanes(el); };
  const qs = el => { const p = GC.tp(t), sets = [{ h: 'Set 1', sub: 'Clears the topic', qs: t.qs }, ...(t.sets || [])], k = Math.min(setOn[t.id] || 0, sets.length - 1), set = sets[k], ok = s => s.qs.filter(q => S().q[q.id]?.ok).length;
    const say = s => s.note ? s.note.split(/[.:]/)[0] + '.' : `Get ${p.need} of ${t.qs.length} right to clear the topic.`, tally = s => `${ok(s)} of ${s.qs.length}`;
    /* wide: the sets side by side. Phones: one button that opens them */
    const head = () => `${sets.length > 1 ? `<div class="qsets" role="tablist" aria-label="Question sets">${sets.map((s, j) => `<button type="button" role="tab" aria-selected="${j === k}" data-set="${j}" aria-label="${s.h}: ${s.sub}. ${tally(s)} right"><b>${s.h}</b><span>${tally(s)}</span></button>`).join('')}</div><button type="button" class="qz-pick" data-sets aria-haspopup="dialog">${set.h}</button>` : ''}`, note = () => `${set.note ? `<b>${set.sub}.</b> ` : ''}${say(set)}`;
    const pickSet = () => { const d = GC.dialog(`<h2>Question sets</h2><ul class="qz-setlist">${sets.map((s, j) => `<li><button type="button" data-j="${j}" ${j === k ? 'aria-current="true"' : ''}><b>${s.h}: ${s.sub}</b><span>${tally(s)} right. ${say(s)}</span></button></li>`).join('')}</ul>`, ''); $('.qz-setlist', d).onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; d.close(); choose(+b.dataset.j); }; };
    const choose = j => { setOn[t.id] = j; GC.sfx('tap'); qs(el); };
    el.innerHTML = '<div id="quiz"></div>';
    const more = sets[k + 1];
    GC.quiz($('#quiz', el), set.qs, { head, note, on: refresh, end: () => k ? `<h3>End of ${set.h.toLowerCase()}</h3><p>You have ${ok(set)} of ${set.qs.length} right.</p>${more ? `<button class="btn" type="button" data-set="${k + 1}">${more.h}: ${more.sub}</button>` : nx ? `<a class="btn" href="#${nx.id}">Next topic: ${nx.name}</a>` : ''}`
      : `<h3>End of the set</h3><p>You have ${GC.tp(t).right} of ${t.qs.length} right.</p>${nx ? `<a class="btn" href="#${nx.id}">Next topic: ${nx.name}</a>` : `<a class="btn" href="#${sub.id}">Back to ${sub.place}</a>`} ${more ? `<button class="btn ghost" type="button" data-set="1">Practise more: ${more.h}</button>` : ''} ${GC.reviseTopic(t)}` });
    el.onclick = e => { const b = e.target.closest('[data-set],[data-sets]'); if (!b) return; if ('sets' in b.dataset) return pickSet(); choose(+b.dataset.set); $(`.qsets [data-set="${b.dataset.set}"]`, el)?.focus({ preventScroll: true }); }; };
  go(st, false); checkClear(t, sub.id); /* clears topics that were only waiting for the now optional puzzle */
};

/* ================= questions ================= */
const kind = { mcq: 'Choose one', msq: 'Choose all that apply', nat: 'Type a number' }, level = { easy: 'Warm-up', hard: 'Tough', pyq: 'Previous year' };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
GC.isRight = (q, v) => v == null ? false : q.t === 'msq' ? same(v, q.a) : Math.abs(+v - q.a) <= (q.tol || 0) + 1e-9;
/* options are plain text, except for small marks such as powers and bold */
const rich = s => esc(s).replace(/&lt;(\/?(?:sup|sub|b|i|code|br))&gt;/g, '<$1>').replace(/&amp;(lt|gt|amp|nbsp);/g, '&$1;').replace(/&lt;span class=&quot;ov&quot;&gt;(.*?)&lt;\/span&gt;/g, '<span class="ov">$1</span>');
const ansText = q => q.t === 'nat' ? String(q.a).replace('-', '−') : [].concat(q.a).map(i => q.o[i]).join(' and ');
const qBody = (q, v, locked, uid, r = {}) => `<div class="q-meta"><span class="tag ${q.d}">${q.d === 'pyq' ? q.y : level[q.d]}</span><span>${kind[q.t]}</span><span>${q.m} mark${q.m > 1 ? 's' : ''}</span></div><div class="q">${q.q}</div>
  ${q.t === 'nat' ? `<label class="nat">Your answer <input id="${uid}" type="text" inputmode="decimal" autocomplete="off" value="${v ?? ''}" ${locked ? 'disabled' : ''}>${locked ? '' : GC.signKey}</label>` : `<div class="opts">${q.o.map((o, i) => { const old = r.tried?.includes(i), now = r.done && v === i, off = r.clue?.off === i || !locked && old && !now; return `<label class="opt${off ? ' off' : ''}"><input type="${q.t === 'mcq' ? 'radio' : 'checkbox'}" name="${uid}" value="${i}" ${(q.t === 'msq' ? (v || []).includes(i) : v === i) ? 'checked' : ''} ${locked || off || old && now ? 'disabled' : ''}><i class="lt" aria-hidden="true">${'ABCDEFGH'[i]}</i><span>${off ? `<s>${rich(o)}</s><span class="vh">, crossed out</span>` : rich(o)}</span></label>`; }).join('')}</div>`}`;
GC.qParts = () => ({ qBody, readV, rich, ansText, level, kind });
const setOn = {};
const readV = (q, el) => { if (q.t === 'nat') { const s = $('.nat input', el).value.trim().replace('−', '-'); return s === '' || isNaN(+s) ? null : +s; } const c = $$('.opts input:checked', el).map(x => +x.value); return c.length ? (q.t === 'mcq' ? c[0] : c) : null; };

/* o: from, mark(q) for the number strip, head() and note(i) above it, end(), after(q), on(ok, q, out). one = a single try, then the answer. say(q, out, r) adds a line */
GC.quiz = (el, qs, o = {}) => {
  let i = o.from ?? Math.max(0, qs.findIndex(q => !S().q[q.id]?.ok)), combo = 0; const ses = {}; if (!el.closest('dialog')) el.classList.add('qz'); let drawn = -1;
  const key = GC.key('Enter'), many = qs.length > 1, on = many || !!o.end;
  /* the row of buttons under a question that waits for an answer */
  const ask = (q, r) => `<button class="btn">Check my answer${key}</button>${r.help ? '' : GC.stuckBtn()}${r.msg ? `<p class="nudge" role="alert">${r.msg}</p>` : GC.qzHint(q)}`;
  /* the second wrong choice: the solution comes before another try */
  const spent = (q, r) => q.t === 'mcq' && r.tried?.length + (r.clue ? 1 : 0) >= Math.max(2, q.o.length - 2);
  const draw = focus => { const keep = GC.keepPane(el, drawn === i); drawn = i;
    const nav = on ? `${o.head ? o.head() : ''}<div class="qz-line"><p class="qz-note">${o.note ? o.note(i) : ''}</p>${GC.heartRow()}</div>${many ? pal() : ''}` : '';
    if (i >= qs.length) { el.innerHTML = `<div class="sheet-q qz-f end">${GC.qzParts(o.end ? o.end() : '', '', '', nav)}</div>`; return GC.qzSet(el); }
    const q = qs[i], r = ses[q.id] || (ses[q.id] = {}), over = r.show || r.done && r.ok, wrong = r.done && !over, last = wrong && spent(q, r);
    const note = r.out?.held ? 'You saw the solution today, so this counts when you solve it on another day.' : r.ok && r.clue ? 'Right with a clue is worth half the XP. It comes back, to see if you can do it alone.' : r.gave ? 'It is in your mistake book and comes back tomorrow. Solve it then, and it counts.' : '';
    el.innerHTML = `<form class="sheet-q qz-f ${over ? (r.ok ? 'done ok' : r.gave ? 'done gave' : 'done no') : wrong ? `done no${last ? '' : ' open'}` : ''}" ${over ? '' : `data-q="${q.id}"`}>${GC.qzParts(
      over ? GC.qMarked(q, r.v, r.gave) : qBody(q, r.v, last, 'q-' + q.id, r),
      over ? `<h3 class="qz-v">${r.gave ? 'Here is the solution' : !r.ok ? 'Not quite' : r.out?.held ? 'Right' : `Correct${combo > 2 ? `, ${combo} in a row` : ''}`}</h3>${note ? `<p class="qz-say">${note}</p>` : ''}${o.say ? o.say(q, r.out, r) : ''}${GC.whyView(q, true, GC.reasons(q, r.v))}${o.after ? o.after(q) : ''}` : wrong || r.help ? GC.stuckPanel(q, { ...r, wrong, last }) : '',
      over ? (on ? `<button class="btn" type="button" data-n>${i === qs.length - 1 ? 'Finish' : 'Next question'}${key}</button>` : '') + (r.ok ? GC.guessBtn(q) : '') + GC.qzMore()
        : last ? `${GC.showBtn(q, key)}${on ? `<button class="btn ghost" type="button" data-n>${i === qs.length - 1 ? 'Finish' : GC.two('Leave it for now', 'Leave it')}</button>` : ''}`
        : wrong ? `<button class="btn" type="button" data-again>Try again${key}</button>${GC.showBtn(q)}`
        : ask(q, r), nav)}</form>`;
    r.msg = ''; keep(); GC.qzSet(el);
    if (focus) { (r.help && !r.done ? $('.hp', el) : $('.qz-go .btn', el))?.focus({ preventScroll: true }); GC.qzShow(el); }
  };
  /* a new question starts at its top, however far down the last explanation went */
  const top = () => { const y = el.getBoundingClientRect().top - (GC.phone() ? 66 : 80); if (y < 0 && !el.closest('dialog')) scrollBy(0, y); };
  const pal = () => `<div class="palette" role="group" aria-label="Question list">${qs.map((q, k) => { const x = S().q[q.id], r = o.mark ? o.mark(q) : x, c = r?.ok ? 'ok' : !r ? '' : !o.mark && S().miss[q.id]?.w === 's' ? 'gave' : 'no'; return `<button type="button" data-k="${k}" ${k === i ? 'aria-current="true"' : ''} class="${c}" aria-label="Question ${k + 1}${{ ok: ', solved', no: ', wrong so far', gave: ', solution shown' }[c] || ''}">${k + 1}</button>`; }).join('')}</div>`;
  /* what is chosen or typed stays when help is opened */
  const hold = () => { const q = qs[i], r = ses[q.id]; if (!r.done) r.v = readV(q, el) ?? undefined; return r; };
  const again = () => { const r = ses[qs[i].id]; Object.assign(r, { done: false, v: undefined, help: !!r.clue }); draw(); $('.opts input:not(:disabled),.nat input', el)?.focus({ preventScroll: true }); };
  /* after a wrong answer the box and the options stay open: a new number or another choice starts the next try, and the help stays where it is.
     The box itself is not drawn again, so the caret and the keyboard of a phone stay */
  el.oninput = e => { const q = qs[i], r = q && ses[q.id], t = e.target; if (!r?.done || r.show || spent(q, r) || !t.closest('.nat,.opts')) return; const y = $('.qz-a', el).scrollTop; Object.assign(r, { done: false, help: true, v: readV(q, el) ?? undefined });
    if (q.t === 'nat') { $('.qz-f', el).className = 'sheet-q qz-f'; $('.qz-a', el).innerHTML = `<div class="res">${GC.stuckPanel(q, r)}</div>`; $('.qz-go', el).innerHTML = ask(q, r); GC.qzSet(el); }
    else { draw(); $(`.opts input[value="${t.value}"]`, el)?.focus({ preventScroll: true }); } $('.qz-a', el).scrollTop = y; };
  /* a click into the box marks the wrong number, so typing replaces it */
  el.addEventListener('focusin', e => { const wrong = () => e.target.matches('.nat input') && ses[qs[i]?.id]?.done; if (wrong()) requestAnimationFrame(() => { if (wrong()) e.target.select(); }); });
  el.onsubmit = e => { e.preventDefault(); const q = qs[i], r = ses[q.id], v = readV(q, el); if (r.show) return; if (r.done) { if (!spent(q, r)) again(); return; } if (v == null) { hold(); r.msg = q.t === 'nat' ? 'Type a number first.' : 'Choose an option first.'; return draw(); }
    const ok = GC.isRight(q, v), out = GC.answer(q, ok, { clue: !!r.clue }), alone = ok && !r.clue && !out.held; Object.assign(r, { v, ok, out, done: true, show: ok || !!o.one, help: false }); combo = alone ? combo + 1 : ok ? combo : 0; GC.sfx(ok ? 'ok' : 'no');
    if (!ok && o.one) { S().q[q.id].s = GC.dayN(); GC.save(); } if (!ok) { GC.missedNow(q); if (q.t === 'mcq') r.tried = [...(r.tried || []), v]; } if (alone && combo === 3) GC.confetti(30); if (alone && combo % 3 === 0) GC.heartBack(); o.on && o.on(ok, q, out); draw(true); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = qs[i], d = b.dataset;
    if (d.k) { i = +d.k; GC.sfx('tap'); draw(); top(); GC.qzFit(el); }
    else if ('n' in d) { i++; GC.sfx('tap'); draw(); top(); GC.qzFit(el); if (GC.typing()) $('.nat input', el)?.focus({ preventScroll: true }); }
    else if ('again' in d) again();
    else if ('stuck' in d) { hold().help = true; GC.sfx('tap'); draw(true); }
    else if ('clue' in d) { const r = hold(); r.clue = GC.clue(q, r.tried); if (r.v === r.clue?.off) r.v = undefined; else if (Array.isArray(r.v)) r.v = r.v.filter(x => x !== r.clue.off); GC.sfx('clunk'); draw(true); if (r.done) $('.qz-go .btn', el)?.focus({ preventScroll: true }); }
    else if (d.peek) { const [t, k] = d.peek.split(':'), T = GC.qHome(q.id), home = T.t?.id === t ? T.t : GC.content[T.s.id].topics.find(x => x.id === t); GC.sfx('tap'); GC.peek(home, +k); }
    else if ('show' in d) { const r = hold(), wrong = r.done; if (!GC.reveal(q, wrong)) return; if (!wrong) { r.gave = true; r.v = undefined; r.ok = false; combo = 0; GC.sfx('clunk'); o.on && o.on(false, q, { gave: true }); } r.show = true; draw(true); } };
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
  let drawn = -1; const draw = () => { const q = qs[i], keep = GC.keepPane(app, drawn === i); drawn = i; app.innerHTML = `<section class="quest-top exam"><div class="wrap exam-bar"><h1>${c.theme.exam}</h1><p class="clock" role="timer">${clock()}</p><button class="btn sm red nt" type="button" data-end>Hand in</button></div></section><section class="quest"><div class="wrap qz"><form class="sheet-q qz-f">${GC.qzParts(`<p class="small">Question ${i + 1} of 10</p>${qBody(q, V[q.id], false, 'x-' + q.id)}`, '', `<button class="btn">${i === 9 ? 'Save' : 'Save and next'}</button><button class="btn ghost" type="button" data-m>${mark[q.id] ? GC.two('Remove mark', 'Unmark') : GC.two('Mark for later', 'Mark')}</button><button class="btn ghost" type="button" data-c>${GC.two('Clear answer', 'Clear')}</button><button class="btn red wt" type="button" data-end>Hand in</button>`, pal(), 'xm-btns')}</form></div></section>`; keep(); GC.qzSet($('.qz', app)); };
  const top = () => { const y = $('.exam', app).offsetTop; if (scrollY > y) scrollTo(0, y); };
  app.onsubmit = e => { e.preventDefault(); keep(); GC.sfx('clunk'); if (i < 9) i++; draw(); top(); };
  app.onclick = e => { const b = e.target.closest('button'); if (!b || over) return; const q = qs[i]; if (b.dataset.k) { keep(); i = +b.dataset.k; draw(); top(); } else if ('m' in b.dataset) { keep(); mark[q.id] = !mark[q.id]; draw(); } else if ('c' in b.dataset) { delete V[q.id]; draw(); } else if ('end' in b.dataset) { keep(); const n = 10 - Object.keys(V).length; const d = GC.dialog(`<h2>Hand in your paper?</h2><p>${n ? `${n} question${n > 1 ? 's have' : ' has'} no answer yet.` : 'Every question has an answer.'} You have ${clock()} left.</p><button class="btn" id="yes">Hand in</button>`, 'Keep working'); $('#yes', d).onclick = () => { d.close(); finish(); }; } };
  clearInterval(examTick); examTick = setInterval(() => { left--; tm[qs[i].id] = (tm[qs[i].id] || 0) + 1; const k = $('.clock', app); if (k) { k.textContent = clock(); k.classList.toggle('low', left < 120); } if (left <= 0) { keep(); finish(); } }, 1000);
  const finish = () => { if (over) return; over = true; const now = Date.now(); clearInterval(examTick); GC.$('dialog.gc-dlg')?.close(); let sc = 0, tot = 0; const rows = qs.map(q => { const v = V[q.id], ok = GC.isRight(q, v), m = v == null ? 0 : ok ? q.m : q.t === 'mcq' ? -q.m / 3 : 0; sc += m; tot += q.m; return { q, v, ok, m }; }); const pct = Math.round(sc / tot * 100), win = sc / tot >= .6 - 1e-9, was = S().boss[sub.id]?.won, best0 = S().boss[sub.id]?.best ?? -99;
    GC.earn(s => { GC.handIn(s, rows.map(r => ({ ...r, secs: tm[r.q.id] || 0 }))); s.examLog = [...(s.examLog || []), { id: sub.id, at: now }].slice(-300); const b = s.boss[sub.id] || { best: -99 }; s.boss[sub.id] = { won: !!(b.won || win), best: Math.max(b.best, pct), at: b.at || (win ? Date.now() : 0) }; }, 'Exam finished'); GC._cert = null;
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
