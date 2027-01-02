/* Questions: how one is drawn, read and judged, and GC.quiz, which asks a list of them */
{
const { $, $$, esc } = GC;
const S = () => GC.state();

/* ================= questions ================= */
const kind = { mcq: 'Choose one', msq: 'Choose all that apply', nat: 'Type a number' }, level = { easy: 'Warm-up', hard: 'Tough', pyq: 'Previous year', formal: 'Exam level' };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
GC.isRight = (q, v) => v == null ? false : q.t === 'msq' ? same(v, q.a) : Math.abs(+v - q.a) <= (q.tol || 0) + 1e-9;
/* options are plain text, except for small marks such as powers and bold */
const rich = s => esc(s).replace(/&lt;(\/?(?:sup|sub|b|i|code|br))&gt;/g, '<$1>').replace(/&amp;(lt|gt|amp|nbsp);/g, '&$1;').replace(/&lt;span class=&quot;ov&quot;&gt;(.*?)&lt;\/span&gt;/g, '<span class="ov">$1</span>');
const ansText = q => q.t === 'nat' ? String(q.a).replace('-', '−') : [].concat(q.a).map(i => q.o[i]).join(' and ');
const qBody = (q, v, locked, uid, r = {}, tail = '') => `<div class="q-meta"><span class="tag ${q.d}">${q.d === 'pyq' ? q.y : level[q.d]}</span>${q.d === 'pyq' ? GC.pyqNote(q) : ''}<span>${kind[q.t]}</span><span>${q.m} mark${q.m > 1 ? 's' : ''}</span>${tail}</div><div class="q">${q.q}</div>
  ${q.t === 'nat' ? `<label class="nat">Your answer <input id="${uid}" type="text" inputmode="decimal" autocomplete="off" value="${v ?? ''}" ${locked ? 'disabled' : ''}>${locked ? '' : GC.signKey}</label>` : `<div class="opts">${q.o.map((o, i) => { const old = r.tried?.includes(i), now = r.done && v === i, off = r.clue?.off === i || !locked && old && !now; return `<label class="opt${off ? ' off' : ''}"><input type="${q.t === 'mcq' ? 'radio' : 'checkbox'}" name="${uid}" value="${i}" ${(q.t === 'msq' ? (v || []).includes(i) : v === i) ? 'checked' : ''} ${locked || off || old && now ? 'disabled' : ''}><i class="lt" aria-hidden="true">${'ABCDEFGH'[i]}</i><span>${off ? `<s>${rich(o)}</s><span class="vh">, crossed out</span>` : rich(o)}</span></label>`; }).join('')}</div>`}`;
GC.qParts = () => ({ qBody, readV, rich, ansText, level, kind });
const readV = (q, el) => { if (q.t === 'nat') { const s = $('.nat input', el).value.trim().replace('−', '-'); return s === '' || isNaN(+s) ? null : +s; } const c = $$('.opts input:checked', el).map(x => +x.value); return c.length ? (q.t === 'mcq' ? c[0] : c) : null; };

/* o: from, mark(q) for the number strip, head() and note(i) above it, end(), after(q), on(ok, q, out). one = a single try, then the answer. say(q, out, r) adds a line */
GC.quiz = (el, qs, o = {}) => {
  GC.bringWhy(qs).catch(() => {});
  let i = o.from ?? Math.max(0, qs.findIndex(q => !S().q[q.id]?.ok)), combo = 0; const ses = {}; let waited = false; const sheet = !el.closest('dialog'); if (sheet) el.classList.add('qz'); let drawn = '';
  const key = GC.key('Enter'), many = qs.length > 1, on = many || !!o.end;
  /* the row of buttons under a question that waits for an answer */
  const ask = (q, r) => `<button class="btn">Check my answer${key}</button>${r.help ? '' : GC.stuckBtn()}${r.msg ? `<p class="nudge" role="alert">${r.msg}</p>` : GC.qzHint(q)}`;
  /* the second wrong choice: the solution comes before another try */
  const spent = (q, r) => q.t === 'mcq' && r.tried?.length + (r.clue ? 1 : 0) >= Math.max(2, q.o.length - 2);
  const draw = focus => { const was = ses[qs[i]?.id], side = was?.show || was?.done && was.ok ? was.view || 'sol' : '', keep = GC.keepPane(el, drawn === i + side); drawn = i + side;
    const nav = on ? `${o.head ? o.head() : ''}<div class="qz-line"><p class="qz-note">${o.note ? o.note(i) : ''}</p>${GC.heartRow()}</div>${many ? pal() : ''}` : '';
    if (i >= qs.length) { el.innerHTML = `<div class="sheet-q qz-f end">${GC.qzParts(o.end ? o.end() : '', '', '', nav)}</div>`; return GC.qzSet(el); }
    const q = qs[i], r = ses[q.id] || (ses[q.id] = {}), over = r.show || r.done && r.ok, wrong = r.done && !over, last = wrong && spent(q, r), view = over && sheet ? r.view || 'sol' : '';
    /* a solved question has two sides: the solution lies on top, and the switch turns the sheet */
    const note = r.out?.held ? 'You saw the solution today, so this counts when you solve it on another day.' : r.ok && r.clue ? 'Right with a clue is worth half the XP. It comes back, to see if you can do it alone.' : r.gave ? 'It is in your mistake book and comes back tomorrow. Solve it then, and it counts.' : '';
    const verdict = over ? `<h3 class="qz-v">${r.gave ? 'Here is the solution' : !r.ok ? 'Not quite' : r.out?.held ? 'Right' : `Correct${combo > 2 ? `, ${combo} in a row` : ''}`}</h3>` : '', said = note ? `<p class="qz-say">${note}</p>` : '', rest = over ? () => `${said}${o.say ? o.say(q, r.out, r) : ''}${GC.whyView(q, true, () => GC.reasons(q, r.v))}${o.after ? o.after(q) : ''}` : null;
    el.innerHTML = `<form class="sheet-q qz-f${view ? ` turned${view === 'sol' ? ' sol' : ''}` : ''} ${over ? (r.ok ? 'done ok' : r.gave ? 'done gave' : 'done no') : wrong ? `done no${last ? '' : ' open'}` : ''}" ${over ? '' : `data-q="${q.id}"`}>${GC.qzParts(
      view === 'sol' ? GC.qSolved(q, r.v, verdict, rest(), view) : over ? GC.qMarked(q, r.v, r.gave, view) : qBody(q, r.v, last, 'q-' + q.id, r, GC.flagBtn(q)),
      view === 'sol' ? GC.qMini(q, r.v) : view ? verdict + said : over ? verdict + rest() : wrong || r.help ? GC.stuckPanel(q, { ...r, wrong, last }) : '',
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
    if (d.view) { ses[q.id].view = d.view; GC.sfx('tap'); draw(); $('.qz-q', el).classList.add('in'); $(`[data-view="${d.view}"]`, el).focus({ preventScroll: true }); if (!GC.wideQ()) GC.qzTurn(el); return; }
    if (d.k) { i = +d.k; GC.sfx('tap'); draw(); top(); GC.qzFit(el); }
    else if ('n' in d) { i++; GC.sfx('tap'); draw(); top(); GC.qzFit(el); if (GC.typing()) $('.nat input', el)?.focus({ preventScroll: true }); }
    else if ('again' in d) again();
    else if ('stuck' in d) { hold().help = true; GC.sfx('tap'); draw(true); }
    else if ('clue' in d) { /* the clue is made from the reasons, so it waits for them, but not for long */
      if (!GC.whyHere(q) && !waited) { waited = true; b.disabled = true; Promise.race([GC.bringWhy([q]).catch(() => {}), new Promise(r => setTimeout(r, 3000))]).then(() => { if (b.isConnected) { b.disabled = false; b.click(); } waited = false; }); return; }
      const r = hold(); r.clue = GC.clue(q, r.tried); if (r.v === r.clue?.off) r.v = undefined; else if (Array.isArray(r.v)) r.v = r.v.filter(x => x !== r.clue.off); GC.sfx('clunk'); draw(true); if (r.done) $('.qz-go .btn', el)?.focus({ preventScroll: true }); }
    else if (d.peek) { const [t, k] = d.peek.split(':'), T = GC.qHome(q.id), home = T.t?.id === t ? T.t : GC.content[T.s.id].topics.find(x => x.id === t); GC.sfx('tap'); GC.peek(home, +k); }
    else if ('show' in d) { const r = hold(), wrong = r.done; if (!GC.reveal(q, wrong)) return; if (!wrong) { r.gave = true; r.v = undefined; r.ok = false; combo = 0; GC.sfx('clunk'); o.on && o.on(false, q, { gave: true }); } r.show = true; draw(true); } };
  draw();
};
}
