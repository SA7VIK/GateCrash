/* After an exam: the marked paper, and the history of every exam sat.
   Answers are only ever shown here (or in practice, after an answer is checked), never while an exam is running.
   GC.notes[question id] = a reason for each option, in the order of the options ('' = nothing to add). They live in js/subjects/<id>/why.js and come when a question opens (js/later.js).
   s.tries keeps each exam that was handed in: { at, k: boss | trial | full | half | set, s: subject, n: name of a set, ids, a: answers in the same order, sc, tot, secs, t: seconds on each question }. */
{
const { $, esc } = GC, S = () => GC.state();
const r2 = x => Math.round(x * 100) / 100, neat = x => String(r2(x)).replace('-', '−'), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const KEEP = 120;

/* ---------- one question, marked: every option carries its own verdict and reason ---------- */
const flag = (c, t) => `<b class="an-flag ${c}">${t}</b>`;
GC.answerView = (q, v, gave) => { const P = GC.qParts();
  if (q.t === 'nat') { const ok = GC.isRight(q, v), num = x => String(x).replace('-', '−');
    return `<ul class="an-opts an-nat">${ok || gave ? '' : `<li class="${v == null ? 'blank' : 'bad'}">${flag(v == null ? 'blank' : 'bad', v == null ? 'You left this blank' : 'You typed')}${v == null ? '' : `<p class="an-t">${num(v)}</p>`}</li>`}<li class="good">${flag('good', ok ? 'Right, and you typed it' : 'Right answer')}<p class="an-t">${num(q.a)}${q.tol ? ` <small>anything from ${num(r2(q.a - q.tol))} to ${num(r2(q.a + q.tol))} counts</small>` : ''}</p></li></ul>`; }
  const A = [].concat(q.a), M = v == null ? [] : [].concat(v);
  return `<ol class="an-opts">${q.o.map((o, i) => { const right = A.includes(i), mine = M.includes(i), c = right ? 'good' : mine ? 'bad' : '';
    const f = right ? flag('good', mine ? 'Right, and you chose it' : q.t === 'msq' && M.length ? 'Right, but you left it out' : 'Right answer') : mine ? flag('bad', 'You chose this') : '';
    return `<li class="${c}">${f}<p class="an-t"><span class="an-l">${'ABCDEFGH'[i]}</span><span>${P.rich(o)}</span></p>${GC.withWhy(q, () => GC.notes[q.id]?.[i] ? `<p class="an-r">${GC.notes[q.id][i]}</p>` : '')}</li>`; }).join('')}</ol>`; };
/* vote: also ask whether the explanation helped, so vague ones come to light (js/feedback.js) */
const KEY = 'gatecrash.why', open = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
addEventListener('toggle', e => { if (e.target.matches?.('.hw-d')) try { localStorage.setItem(KEY, e.target.open ? '1' : '0'); } catch { /* only a wish */ } }, true);
/* the exam way first: the rule, the numbers in it, the drawing beside them. The longer explanation is folded, and stays open for those who like it open. Without an exam way the explanation stands there as before.
   more: what stands between, as a function, because it may have to wait for the reasons too */
GC.whyView = (q, vote, more = () => '') => { const formal = q.d === 'formal', plain = () => `<h3>In plain words</h3><div class="why">${q.p}</div><h3 class="an-then">How to work it out</h3><div class="why">${q.e}</div>`;
  return `<div class="an-why">${GC.withWhy(q, () => { const b = GC.workBits(q); if (!b.how) return (formal ? plain() : `<h3>How to work it out</h3><div class="why">${GC.workView(q)}</div>`) + more();
    return `<div class="hw">${b.how}<div class="hw-b${b.fig ? ' two' : ''}">${b.lines}${b.fig}</div></div>${b.keep}${more()}<details class="hw-d"${open() ? ' open' : ''}><summary>Why it works</summary>${formal ? plain() : `<div class="why">${b.steps}</div>`}</details>`; }, formal ? 'The solution is on its way. It needs the internet once.' : `<h3>How to work it out</h3>${q.e}`)}${vote ? GC.fbBar('why:' + q.id, 'explanation') : ''}</div>`; };
/* a lucky right answer is not a known one: one press sends it to the mistake book, so it comes back */
GC.guessBtn = q => S().miss[q.id] ? '' : `<button class="btn ghost an-guess" type="button" data-guess="${q.id}" data-w="g">I guessed it</button>`;
/* a question left blank in an exam, for the same book */
GC.keepBtn = q => S().miss[q.id] ? '' : `<button class="btn ghost an-guess" type="button" data-guess="${q.id}" data-w="l">Bring it back tomorrow</button>`;
addEventListener('click', e => { const b = e.target.closest('[data-guess]'); if (!b) return; GC.missAdd(b.dataset.guess, b.dataset.w); GC.save(); GC.sfx('tap');
  const p = document.createElement('p'); p.className = 'an-guessed'; p.setAttribute('role', 'status'); p.tabIndex = -1; p.innerHTML = 'It is in your <a href="#mistakes">mistake book</a> now, and comes back tomorrow.'; b.replaceWith(p); p.focus({ preventScroll: true }); });
/* the question itself with its answer, for practice */
const head = (q, view) => { const P = GC.qParts(); return `<div class="q-meta"><span class="tag ${q.d}">${q.d === 'pyq' ? q.y : P.level[q.d]}</span>${q.d === 'pyq' ? GC.pyqNote(q) : ''}${view ? '' : `<span>${P.kind[q.t]}</span>`}<span>${many(q.m, 'mark')}</span>${view ? `<div class="qv" role="group" aria-label="Question or solution">${[['q', 'Question'], ['sol', 'Solution']].map(([k, t]) => `<button type="button" data-view="${k}" aria-pressed="${view === k}">${t}</button>`).join('')}</div>` : ''}${GC.flagBtn(q, true)}</div>`; };
GC.qMarked = (q, v, gave, view) => `${head(q, view)}<div class="q">${q.q}</div>${GC.answerView(q, v, gave)}`;
/* the other side of the sheet: what came out, then the solution with all the room there is */
GC.qSolved = (q, v, top, rest, view) => { const A = [].concat(q.a), P = GC.qParts(), L = i => 'ABCDEFGH'[i], num = x => String(x).replace('-', '−'), list = I => I.map(i => `<b class="lt">${L(i)}</b>`).join(' '), one = q.t === 'mcq' && P.rich(q.o[q.a]), short = one && one.replace(/<[^>]+>/g, '').length < 64, mine = v == null || GC.isRight(q, v) ? '' : q.t === 'nat' ? `You typed ${num(v)}` : `You chose ${list([].concat(v))}`;
  return `${head(q, view)}<div class="res"><div class="qz-top">${top}<p class="qz-ans">${q.t === 'nat' ? `Answer: <b>${num(q.a)}</b>${q.tol ? ` <small>(${num(r2(q.a - q.tol))} to ${num(r2(q.a + q.tol))} counts)</small>` : ''}` : `Answer: ${list(A)}${short ? ` <span>${one}</span>` : ''}`}</p>${mine ? `<p class="qz-mine">${mine}</p>` : ''}</div>${rest}</div>`; };
/* the question, small, beside its solution: to look up a number without turning back */
GC.qMini = (q, v) => { const P = GC.qParts(), A = [].concat(q.a), M = v == null ? [] : [].concat(v); return `<div class="qz-mini"><div class="q">${q.q}</div>${q.t === 'nat' ? '' : `<ul>${q.o.map((o, i) => `<li class="${A.includes(i) ? 'good' : M.includes(i) ? 'bad' : ''}"><b class="lt">${'ABCDEFGH'[i]}</b><span>${P.rich(o)}</span></li>`).join('')}</ul>`}</div>`; };
/* wide screens: the options keep their size after an answer, so the reasons stand here, in the side */
GC.reasons = (q, v) => q.t === 'nat' ? '' : GC.withWhy(q, () => { const N = GC.notes[q.id]; if (!N?.some(Boolean)) return ''; const A = [].concat(q.a), M = v == null ? [] : [].concat(v);
  return `<div class="qz-why"><h3>Option by option</h3><ul>${N.map((n, i) => n ? `<li class="${A.includes(i) ? 'good' : M.includes(i) ? 'bad' : ''}"><b class="lt">${'ABCDEFGH'[i]}</b><span>${n}</span></li>` : '').join('')}</ul></div>`; });

/* ---------- keeping an exam ---------- */
GC.logTry = t => { const s = S(); s.tries = [...(s.tries || []), t].slice(-KEEP); /* times only for the latest 40, so the saved progress stays small */ s.tries.slice(0, -40).forEach(x => { delete x.t; }); GC.save(); return t; };
/* the address becomes the kept paper, so Back from a lesson returns to the answers and not to a new exam */
GC.showTry = t => { history.replaceState(null, '', '#history-' + t.at); document.body.dataset.solo = ''; };
const rowsOf = t => t.ids.map((id, i) => { const q = GC.qById(id), v = t.a[i]; if (!q) return null; const ok = v != null && GC.isRight(q, v); return { n: i + 1, q, v, ok, s: t.t?.[i] || 0, w: GC.qHome(id), m: v == null ? 0 : ok ? q.m : q.t === 'mcq' && t.k !== 'trial' ? -q.m / 3 : 0 }; }).filter(Boolean);
const st = r => r.v == null ? 'left' : r.ok ? 'ok' : 'no';

/* ---------- where the time went. GATE gives 180 minutes for 100 marks, so 108 seconds for each mark ---------- */
GC.PACE = 108;
GC.mmss = x => x < 60 ? `${Math.round(x)} s` : `${x / 60 | 0} min${Math.round(x % 60) ? ` ${Math.round(x % 60)} s` : ''}`;
/* L = [{ n: question number, name, s: seconds, m: marks, st: ok | no | left, label? }] */
GC.timeView = L => { const tot = L.reduce((a, r) => a + r.s, 0); if (tot < 60) return ''; const sum = k => L.filter(r => r.st === k).reduce((a, r) => a + r.s, 0), P = [['ok', 'on questions you got right', sum('ok')], ['no', 'on wrong answers', sum('no')], ['left', 'on questions left blank', sum('left')]].filter(x => x[2] >= 1), miss = sum('no') + sum('left');
  const slow = L.filter(r => r.s > 2 * GC.PACE * r.m).sort((a, b) => b.s / b.m - a.s / a.m).slice(0, 4);
  return `<section class="an-time"><h2>Where your time went</h2><div class="at-bar" role="img" aria-label="${P.map(x => `${GC.mmss(x[2])} ${x[1]}`).join(', ')}">${P.map(x => `<i class="${x[0]}" style="flex:${x[2]}"></i>`).join('')}</div><ul class="at-key">${P.map(x => `<li><i class="${x[0]}"></i><b>${GC.mmss(x[2])}</b> ${x[1]}</li>`).join('')}</ul>
    <p>${miss / tot > .4 ? `${Math.round(miss / tot * 100)}% of your time went to questions that gave you nothing. When a question is stuck after about three minutes, mark it and move on. Come back at the end.` : slow.length ? 'Most of your time went to questions you got right. The slow ones below are where minutes can be saved.' : 'A good pace: no question took more than twice its share of the time.'}</p>
    ${slow.length ? `<p class="at-slow"><b>Slow for their marks:</b> ${slow.map(r => `<button type="button" class="chip" data-n="${r.n}">${r.label || 'Question ' + r.n}<small>${GC.mmss(r.s)} for ${many(r.m, 'mark')}</small></button>`).join('')}</p>` : ''}<p class="at-note">The real exam gives you 1 min 48 s for each mark.</p></section>`; };

/* ---------- the marked paper: pick a question on the left, read it on the right ---------- */
GC.reviewPart = (el, t) => { const rows = rowsOf(t), bad = rows.filter(r => !r.ok), trial = t.k === 'trial', wrong = bad.filter(r => r.v != null).length, blank = bad.length - wrong;
  const by = {}; bad.forEach(r => { if (!r.w || !r.w.t) return; const b = by[r.w.t.id] || (by[r.w.t.id] = { t: r.w.t, n: 0, m: 0 }); b.n++; b.m += r.q.m - r.m; });
  const again = Object.values(by).sort((a, b) => b.m - a.m).slice(0, 3), lost = bad.reduce((a, r) => a + r.q.m - r.m, 0);
  const sets = [['fix', 'To fix', bad], ['ok', 'Right', rows.filter(r => r.ok)], ['all', 'All', rows]].filter(x => x[2].length); let on = sets[0][0], cur = sets[0][2][0];
  const list = () => sets.find(x => x[0] === on)[2];
  el.innerHTML = `<div class="an-sum"><h2>${bad.length ? 'What to fix' : 'Nothing to fix'}</h2><p>${bad.length ? `You missed ${trial ? many(bad.length, 'question') : `${neat(lost)} marks`}: ${[wrong ? many(wrong, 'wrong answer') : '', blank ? `${blank} left blank` : ''].filter(Boolean).join(' and ')}.${wrong ? ` The wrong ${wrong === 1 ? 'one comes' : 'ones come'} back in your <a href="#mistakes">mistake book</a>.` : ''}` : 'Every answer is right. The reasons are below if you guessed any of them.'}</p>
    ${again.length ? `<p class="an-again"><b>Read again first:</b> ${again.map(b => `<a href="#${b.t.id}">${esc(b.t.name)}</a>`).join(' ')}</p>` : ''}</div>${t.t ? GC.timeView(rows.map(r => ({ n: r.n, name: r.w?.t?.name || r.w?.s.name || '', s: r.s, m: r.q.m, st: st(r) }))) : ''}
    <div class="an-cols"><div class="an-side"><div class="an-tabs" role="group" aria-label="Which questions to show"></div><ol class="an-list"></ol></div><article class="an-q" tabindex="-1" aria-live="polite"></article></div>`;
  const word = { ok: 'right', no: 'wrong', left: 'left blank' };
  const draw = () => { const L = list(), k = L.indexOf(cur), r = cur, P = GC.qParts(), q = r.q, nx = L[k + 1], pv = L[k - 1], home = r.w;
    $('.an-tabs', el).innerHTML = sets.map(([id, name, x]) => `<button type="button" data-set="${id}" aria-pressed="${id === on}">${name} <b>${x.length}</b></button>`).join('');
    $('.an-list', el).innerHTML = L.map(x => `<li><button type="button" class="${st(x)}" data-n="${x.n}" ${x === cur ? 'aria-current="true"' : ''} aria-label="Question ${x.n}, ${word[st(x)]}"><b>${x.n}</b><span>${esc(x.w?.t?.name || x.w?.s.short || '')}</span>${trial ? '' : `<i>${x.m > 0 ? '+' : ''}${neat(x.m)}</i>`}</button></li>`).join('');
    $('.an-q', el).innerHTML = `<header class="an-head"><h2>Question ${r.n}</h2>${GC.flagBtn(q, true)}<p class="an-verdict ${st(r)}">${r.v == null ? 'Left blank' : r.ok ? 'Right' : 'Wrong'}${trial ? '' : `, ${r.m > 0 ? '+' : ''}${neat(r.m)} of ${many(q.m, 'mark')}`}${r.s ? `<span>${GC.mmss(r.s)}</span>` : ''}</p></header>
      <p class="an-from">${q.d === 'pyq' ? `${q.y} ${GC.pyqNote(q)} ` : ''}${P.kind[q.t]}. ${home ? esc(home.t ? home.t.name + ', ' + home.s.name : home.s.name) : ''}</p>
      <div class="q">${q.q}</div>${GC.answerView(q, r.v)}${GC.whyView(q, true)}
      ${(r.ok || r.v == null) && !S().miss[q.id] || home && home.t && !r.ok ? `<div class="row an-more">${r.ok ? GC.guessBtn(q) : r.v == null ? GC.keepBtn(q) : ''}${home && home.t && !r.ok ? `<a class="an-lesson" href="#${home.t.id}">Read the lesson: ${esc(home.t.name)}</a>` : ''}</div>` : ''}<div class="row an-next">${nx ? `<button class="btn" type="button" data-n="${nx.n}">${on === 'fix' ? 'Next one to fix' : 'Next question'}${GC.key('Enter')}</button>` : '<a class="btn" href="#history">See all my exams</a>'}${pv ? `<button class="btn ghost" type="button" data-n="${pv.n}">Previous</button>` : ''}</div>`; };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set) { on = b.dataset.set; if (!list().includes(cur)) cur = list()[0]; draw(); $(`[data-set=${on}]`, el).focus(); GC.sfx('tap'); return; }
    if (b.dataset.n) { cur = rows.find(r => r.n === +b.dataset.n); if (!list().includes(cur)) on = 'all'; GC.sfx('tap'); draw(); const a = $('.an-q', el); a.focus({ preventScroll: true }); if (a.getBoundingClientRect().top < 64 || b.closest('.an-next') || innerWidth < 900) a.scrollIntoView({ block: 'start', behavior: GC.calm ? 'auto' : 'smooth' }); } };
  draw(); };

/* ---------- every exam sat, newest first ---------- */
const NAME = t => t.k === 'boss' ? 'Island exam' : t.k === 'trial' ? 'Mastery trial' : t.k === 'set' ? t.n || 'Your own set' : t.k === 'full' ? 'Full paper' : 'Half paper';
const kindOf = t => ['boss', 'trial', 'set'].includes(t.k) ? t.k : 'paper';
const all = () => { const s = S(), T = (s.tries || []).map(t => { const R = rowsOf(t); return { at: t.at, kind: kindOf(t), name: GC.sub(t.s)?.name || NAME(t), what: t.k === 'set' ? 'Your own set' : NAME(t), sc: t.sc, tot: t.tot, n: [R.filter(r => r.ok).length, R.filter(r => !r.ok && r.v != null).length, R.filter(r => r.v == null).length], unit: t.k === 'trial' ? 'right' : 'marks', href: '#history-' + t.at }; }), has = new Set(T.map(t => t.at));
  /* exams from before answers were kept: only what was saved then */
  (s.mocks || []).forEach(m => { if (!has.has(m.at)) T.push({ at: m.at, kind: 'paper', name: m.full ? 'Full paper' : 'Half paper', what: 'Exam hall', sc: m.sc, tot: m.tot, unit: 'marks' }); });
  (s.examLog || []).forEach(e => { if (!has.has(e.at) && GC.sub(e.id)) T.push({ at: e.at, kind: 'boss', name: GC.sub(e.id).name, what: 'Island exam' }); });
  (s.pyqDone || []).forEach((d, i) => T.push({ at: d.at, kind: 'real', name: (GC.pyqs.find(p => p.id === d.id) || {}).name || 'Real paper', what: 'Real paper', sc: d.sc, tot: 100, unit: 'marks', href: '#pyq-result' + i }));
  (s.omDone || []).forEach(d => T.push({ at: d.at, kind: 'real', name: (GC.omocks.L.find(m => m.id === d.id) || {}).name || 'Official mock', what: 'Official mock test', sc: d.sc, tot: d.sc == null ? 0 : 100, unit: 'marks', href: '#pyq-' + d.id, go: 'Open', none: 'No marks added' }));
  return T.sort((a, b) => b.at - a.at); };
const day = at => new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), clock = at => new Date(at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
let show = 'all';
GC.historyPage = (app, h) => { const at = +h.split('-')[1], t = at && (S().tries || []).find(x => x.at === at);
  if (t) { const s = GC.sub(t.s);
    app.innerHTML = `<section class="quest-top mx-top pr-top"><div class="wrap"><a class="back" href="#history">Back to exam history</a><h1>${s ? `${esc(s.name)}: ${NAME(t).toLowerCase()}` : esc(NAME(t))}</h1><p class="score">${neat(t.sc)} <span>of ${t.tot} ${t.k === 'trial' ? 'right' : 'marks'}</span></p><p class="an-when">${new Date(t.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}, ${clock(t.at)}${t.secs ? `. Time used: ${GC.dur(t.secs)}` : ''}</p></div></section><section class="quest"><div class="wrap an"></div></section>`;
    GC.reviewPart($('.an', app), t); return; }
  if (at) { history.replaceState(null, '', '#history'); }
  const T = all(), K = [['all', 'All'], ['boss', 'Island exams'], ['trial', 'Mastery trials'], ['paper', 'Exam hall'], ['set', 'My sets'], ['real', 'Real papers']].filter(([k]) => k === 'all' || T.some(t => t.kind === k));
  const draw = () => { if (!K.some(k => k[0] === show)) show = 'all'; const L = T.filter(t => show === 'all' || t.kind === show), months = {};
    L.forEach(t => { const m = new Date(t.at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }); (months[m] = months[m] || []).push(t); });
    app.innerHTML = `<section class="quest-top pr-top hs-top"><div class="wrap">${GC.practiceTabs('history')}<h1>Exam history</h1><p class="lead">Every exam you have handed in. Open one to see your answers, the right ones, and the reasons.</p></div></section>
    <section class="dk dk-p"><div class="wrap hsx"><div class="dk-sheet hs">${T.length ? `<div class="hs-kinds" role="group" aria-label="Kind of exam">${K.map(([k, n]) => `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === show}">${n}</button>`).join('')}</div><div class="dk-roll">${Object.entries(months).map(([m, X]) => `<h2>${m}</h2><ul class="hs-list">${X.map(row).join('')}</ul>`).join('')}</div>`
      : GC.deskThing('history', []) + '<div class="mk-empty"><h2>No exams yet</h2><p>Sit an island exam or a paper in the exam hall. It is kept here with every answer, so you can come back to it.</p><a class="btn" href="#mock">Go to the exam hall</a></div>'}</div></div></section>`; };
  const row = t => { const pct = t.tot ? Math.max(0, Math.round(t.sc / t.tot * 100)) : null, tag = t.href ? 'a' : 'div';
    return `<li><${tag} class="hs-row"${t.href ? ` href="${t.href}"` : ''}><span class="hs-day"><b>${day(t.at)}</b>${clock(t.at)}</span><span class="hs-name"><b>${esc(t.name)}</b>${t.name === t.what ? 'Exam hall' : t.what}${t.n ? `. ${[[t.n[0], 'right'], [t.n[1], 'wrong'], [t.n[2], 'blank']].filter(x => x[0]).map(x => x.join(' ')).join(', ')}` : t.href ? '' : '. Sat before answers were kept'}</span>${pct == null ? `<span class="hs-score">${t.none || 'No score kept'}</span>` : `<span class="hs-score"><b>${neat(t.sc)}</b> of ${t.tot} ${t.unit}<span class="hs-bar" aria-hidden="true"><i style="width:${pct}%"></i></span></span>`}${t.href ? `<span class="hs-go">${t.go || 'Open answers'}</span>` : '<span></span>'}</${tag}></li>`; };
  app.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; show = b.dataset.k; GC.sfx('tap'); draw(); $(`[data-k=${show}]`, app).focus(); };
  draw(); const tab = $('.pr-tabs [aria-current]', app); if (tab) tab.closest('nav').scrollLeft = tab.offsetLeft - 20; };
}
