/* The exam hall (#mock): a full paper built like GATE CS, or a half paper, with an on-screen calculator.
   Full: General Aptitude 5 one-mark + 5 two-mark, then Computer Science 25 one-mark + 30 two-mark = 65 questions, 100 marks, 3 hours.
   Each subject gets questions in line with its marks in past papers, and the kinds of question are mixed as in the last papers.
   Warm-ups never come, questions in exam wording often do, and those not seen before come first.
   A paper in progress is saved in mockRun, so it survives a reload; the clock stops while the paper is not on screen. */
{
const { $, esc } = GC, S = () => GC.state();
const KIND = { full: { name: 'Full paper', ga: [5, 5], cs: [25, 30], secs: 10800 }, half: { name: 'Half paper', ga: [3, 2], cs: [13, 15], secs: 5400 } };
const kindWords = { mcq: 'Choose one', msq: 'Choose all that apply', nat: 'Type a number' };
const hms = s => { s = Math.max(0, Math.round(s)); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0, x = s % 60; return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };
const r2 = x => Math.round(x * 100) / 100;
let tick = null;
GC.leaveMock = () => { clearInterval(tick); tick = null; closeCalc(); };

/* ---- building a paper ---- */
const share = (n, w) => { const tot = w.reduce((a, b) => a + b, 0), raw = w.map(x => n * x / tot), out = raw.map(Math.floor); let left = n - out.reduce((a, b) => a + b, 0);
  raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } }); return out; };
const pick = (pool, n, used) => { const st = S(), fresh = GC.shuffle(pool.filter(q => !used.has(q.id) && !st.q[q.id])), old = GC.shuffle(pool.filter(q => !used.has(q.id) && st.q[q.id])), got = [...fresh, ...old].slice(0, n); got.forEach(q => used.add(q.id)); return got; };
const allOf = id => { const c = GC.content[id]; return c ? [...c.topics.flatMap(GC.topicQs), ...c.bossQs] : []; };
/* the kinds of question in the Computer Science part, as counted in the official keys of 2022 to 2026 */
const MIX = [['mcq', .39], ['msq', .305], ['nat', .305]];
/* one question for a place in the paper: the kind that is still missing most, new ones first, and more often one in exam wording than a shorter one. No warm-ups */
const place = (pool, need, used) => { const st = S(), free = pool.filter(q => q.d !== 'easy' && !used.has(q.id)); let L = free.filter(q => !st.q[q.id]); if (!L.length) L = free; if (!L.length) return null;
  const t = Object.keys(need).filter(t => L.some(q => q.t === t)).sort((a, b) => need[b] - need[a])[0]; L = L.filter(q => q.t === t); need[t]--;
  const real = L.filter(q => q.d === 'formal'), rest = L.filter(q => q.d !== 'formal'), from = real.length && (!rest.length || Math.random() < .8) ? real : rest, q = from[Math.random() * from.length | 0]; used.add(q.id); return q; };
const build = k => { const K = KIND[k], used = new Set(), cs = GC.subjects.filter(s => s.id !== 'ga' && GC.content[s.id]), ga = allOf('ga'), real = ga.filter(q => q.d !== 'easy');
  const gaQ = ga.length ? [...pick(real.filter(q => q.m === 1), K.ga[0], used), ...pick(real.filter(q => q.m === 2), K.ga[1], used)] : [];
  const part = m => { const n = m === 1 ? K.cs[0] + (ga.length ? 0 : K.ga[0]) : K.cs[1] + (ga.length ? 0 : K.ga[1]), want = share(n, cs.map(s => s.avg)), amount = share(n, MIX.map(x => x[1])), need = Object.fromEntries(MIX.map(([t], i) => [t, amount[i]]));
    const L = GC.shuffle(cs.flatMap((s, i) => Array(want[i]).fill(allOf(s.id).filter(q => q.m === m)))).map(pool => place(pool, need, used)).filter(Boolean);
    while (L.length < n) { const q = place(cs.flatMap(s => allOf(s.id)).filter(q => q.m === m), need, used); if (!q) break; L.push(q); } return GC.shuffle(L); };
  return [...gaQ, ...part(1), ...part(2)].map(q => q.id); };

/* ---- the hall ---- */
GC.mockPage = (app, h) => { GC.leaveMock(); const st = S(), run = st.mockRun && st.mockRun.ids.every(GC.qById) ? st.mockRun : null;
  if (h === 'mock-go' && run) return paper(app);
  const M = (st.mocks || []).slice().reverse(), hasGA = !!GC.content.ga;
  const best = M[0];
  app.innerHTML = `<section class="quest-top mx-top pr-top"><div class="wrap">${GC.practiceTabs('mock')}<h1>Exam hall</h1><p class="lead">Papers built like the real GATE CS paper: the same questions per subject, the same minus marks, and a calculator on the screen.</p></div></section>
  <section class="dk dk-p"><div class="wrap mxx">
    ${run ? `<div class="dk-strip"><p><b>Your ${KIND[run.k].name.toLowerCase()} is waiting.</b> ${Object.keys(run.V).length} of ${run.ids.length} answered, ${hms(run.left)} left on the clock.</p><a class="btn sm hot" href="#mock-go">Go back to the paper</a><button class="btn sm" type="button" data-drop>Throw it away</button></div>` : ''}
    <ul class="mxx-cards">${Object.entries(KIND).map(([k, K]) => { const n = K.ga[0] + K.ga[1] + K.cs[0] + K.cs[1], mk = K.ga[0] + 2 * K.ga[1] + K.cs[0] + 2 * K.cs[1]; return `<li class="mxx-admit"><p class="mxx-kick">Admit card</p><h2>${K.name}</h2><dl><div><dt>Questions</dt><dd>${n}</dd></div><div><dt>Marks</dt><dd>${mk}</dd></div><div><dt>Time</dt><dd>${K.secs / 3600} h</dd></div></dl><p>${hasGA ? `${K.ga[0] + K.ga[1]} questions of General Aptitude, then ` : ''}${K.cs[0] + K.cs[1]} of Computer Science.</p><button class="btn ${k === 'full' && !run ? '' : 'ghost'}" type="button" data-start="${k}">Start the ${K.name.toLowerCase()}</button></li>`; }).join('')}
      <li class="mxx-real">${GC.deskThing('pyq', new Set())}<h2>Real papers</h2><p>The GATE papers from 2021 to 2026, and this year's official mock from ${GC.omocks.org}.</p><a class="btn ghost" href="#pyq">Go to the shelf</a></li></ul>
    <ul class="mxx-rules"><li><b>−1/3, −2/3</b><span>A wrong answer when you <strong>choose one</strong>, for 1 and 2 marks.</span></li><li><b>No minus</b><span>When you <strong>choose all that apply</strong> or <strong>type a number</strong>. Always answer these.</span></li><li><b>Leave any time</b><span>Your answers are kept, and the clock stops until you come back.</span></li><li><b>${best ? `${String(best.sc).replace('-', '−')} of ${best.tot}` : 'Afterwards'}</b><span>${best ? `Your last paper. <a href="#history">See every exam</a>` : 'Every answer is explained, and wrong ones go to your mistake book.'}</span></li></ul>
  </div></section>`;
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.start) { const go = () => { S().mockRun = { k: b.dataset.start, ids: build(b.dataset.start), V: {}, mk: {}, seen: {}, i: 0, left: KIND[b.dataset.start].secs, at: Date.now() }; GC.save(); location.hash = 'mock-go'; };
      if (run) { const d = GC.dialog('<h2>Start a new paper?</h2><p>The paper you have not handed in will be thrown away.</p><button class="btn" id="yes">Start a new one</button>', 'Keep the old one'); $('#yes', d).onclick = () => { d.close(); go(); }; } else go(); }
    if ('drop' in b.dataset) GC.dropRun('mockRun', 'the paper', () => GC.mockPage(app, 'mock')); }; };
/* a paper that waits is thrown away: also a real paper (js/pyq.js) and a timed set (js/drill.js) */
GC.dropRun = (key, what, then) => { const d = GC.dialog(`<h2>Throw ${what} away?</h2><p>Your answers in it are lost, and nothing is marked.</p><button class="btn red" id="yes">Throw it away</button>`, 'Keep it'); $('#yes', d).onclick = () => { d.close(); GC.endRun(key); GC.save(); then(); }; };
/* in the window that asks to hand in: the other way out of a paper */
GC.leaveRun = (href, what = 'paper') => `<p class="small">Not now? <a href="#${href}">Leave the ${what}</a>. The clock stops, and there you can go on or throw it away.</p>`;

/* ---- the paper ---- */
/* key: where the paper in progress is kept. mockRun for the exam hall, drillRun for a timed set from Build a set (js/drill.js) */
const kindOf = R => R.k === 'set' ? { name: R.name, ga: [0, 0], secs: R.secs, set: true } : KIND[R.k];
const paper = GC.paperPage = (app, key = 'mockRun') => { const st = S(), R = st[key], Q = R.ids.map(GC.qById), P = GC.qParts(), K = kindOf(R), nGA = GC.content.ga ? K.ga[0] + K.ga[1] : 0, wide = () => innerWidth >= 1000;
  const status = (q, k) => { const a = R.V[q.id] != null, m = R.mk[q.id]; return m && a ? 'ma' : m ? 'mk' : a ? 'ans' : R.seen[q.id] || k === R.i ? 'no' : 'new'; };
  const words = { new: 'Not visited', no: 'Not answered', ans: 'Answered', mk: 'Marked for review', ma: 'Answered and marked' };
  const keep = () => { const f = $('.sheet-q', app); if (!f) return; const v = P.readV(Q[R.i], f); if (v == null) delete R.V[Q[R.i].id]; else R.V[Q[R.i].id] = v; };
  const pal = () => { const c = {}; Q.forEach((q, k) => { const s = status(q, k); c[s] = (c[s] || 0) + 1; }); const grp = (a, b, h) => `<p class="mx-sec">${h}</p><div class="mx-grid">${Q.slice(a, b).map((q, j) => { const k = a + j, s = status(q, k); return `<button type="button" data-k="${k}" class="st-${s}" ${k === R.i ? 'aria-current="true"' : ''} aria-label="Question ${k + 1}, ${words[s]}">${k + 1}</button>`; }).join('')}</div>`;
    return `<details class="mx-pal" ${wide() ? 'open' : ''}><summary>All questions <span>${(c.ans || 0) + (c.ma || 0)} of ${Q.length} answered</span></summary><ul class="mx-key">${Object.entries(words).map(([k, w]) => `<li><i class="st-${k}"></i>${w} <b>${c[k] || 0}</b></li>`).join('')}</ul>${nGA ? grp(0, nGA, 'General Aptitude') + grp(nGA, Q.length, 'Computer Science') : grp(0, Q.length, K.set ? 'Your set' : 'Computer Science')}</details>`; };
  const draw = () => { const q = Q[R.i], ga = R.i < nGA; R.seen[q.id] = 1;
    app.innerHTML = `<section class="mx-bar"><div class="wrap"><h1${K.set ? ' class="mx-long"' : ''}>${esc(K.name)}</h1><div class="mx-tabs" ${nGA ? 'role="tablist"' : ''}>${nGA ? `<button role="tab" aria-selected="${ga}" data-k="0" aria-label="General Aptitude">${GC.two('General Aptitude', 'GA')}</button><button role="tab" aria-selected="${!ga}" data-k="${nGA}" aria-label="Computer Science">${GC.two('Computer Science', 'CS')}</button>` : ''}</div><p class="clock mx-clock" role="timer" aria-label="Time left">${hms(R.left)}</p><div class="mx-acts"><button class="btn sm" type="button" data-calc aria-label="Calculator">${GC.two('Calculator', '<svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><rect x="4.500" y="2.500" width="15" height="19" rx="2.500"/><path d="M8.500 7h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h.01M15.500 16.500h.01"/></svg>')}</button><button class="btn sm red" type="button" data-end>Hand in</button></div></div></section>
    <section class="quest mx-body"><div class="wrap mx-cols"><form class="sheet-q mx-q"><p class="mx-meta"><b>Question ${R.i + 1}</b><span>${kindWords[q.t]}</span><span>${q.m} mark${q.m > 1 ? 's' : ''}</span><span>${q.t === 'mcq' ? `wrong: −${q.m === 1 ? '1/3' : '2/3'}` : GC.two('no minus marks', 'no minus')}</span></p>${P.qBody(q, R.V[q.id], false, 'mx-' + q.id).replace(/^<div class="q-meta">[\s\S]*?<\/div>/, '')}
      <div class="row mx-btns"><button class="btn">${R.i === Q.length - 1 ? 'Save' : 'Save and next'}</button><button class="btn ghost" type="button" data-m>${R.mk[q.id] ? GC.two('Unmark and next', 'Unmark') : GC.two('Mark for review and next', 'Mark')}</button><button class="btn ghost" type="button" data-c>${GC.two('Clear answer', 'Clear')}</button>${R.i ? '<button class="btn ghost" type="button" data-b>Back</button>' : ''}</div></form>${pal()}</div></section>`;
    GC.save(); };
  const go = k => { keep(); R.i = Math.max(0, Math.min(Q.length - 1, k)); draw(); const top = $('.mx-body', app); if (top && scrollY > top.offsetTop - (GC.phone() ? 60 : 0)) scrollTo(0, top.offsetTop - (GC.phone() ? 58 : 70)); };
  app.onsubmit = e => { e.preventDefault(); GC.sfx('clunk'); go(R.i + 1); };
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = Q[R.i];
    if (b.dataset.k) go(+b.dataset.k);
    else if ('m' in b.dataset) { keep(); R.mk[q.id] = !R.mk[q.id]; if (!R.mk[q.id]) delete R.mk[q.id]; go(R.i + 1); }
    else if ('c' in b.dataset) { delete R.V[q.id]; draw(); }
    else if ('b' in b.dataset) go(R.i - 1);
    else if ('calc' in b.dataset) toggleCalc();
    else if ('end' in b.dataset) { keep(); GC.save(); const n = Q.length - Object.keys(R.V).length, mk = Object.keys(R.mk).length; const d = GC.dialog(`<h2>Hand in your paper?</h2><p>${n ? `${n} question${n > 1 ? 's have' : ' has'} no answer.` : 'Every question has an answer.'}${mk ? ` ${mk} ${mk > 1 ? 'are' : 'is'} marked for review.` : ''} You have ${hms(R.left)} left.</p>${GC.leaveRun(K.set ? 'drill' : 'mock', K.set ? 'set' : 'paper')}<button class="btn red" id="yes">Hand in</button>`, 'Keep working'); $('#yes', d).onclick = () => { d.close(); finish(app, false, key); }; } };
  app.onkeydown = null; clearInterval(tick);
  let last = Date.now(); tick = setInterval(() => { const now = Date.now(), dt = (now - last) / 1000; last = now; if (document.hidden || !S()[key]) return; R.left -= Math.min(dt, 2); const id = Q[R.i].id; (R.tm || (R.tm = {}))[id] = (R.tm[id] || 0) + Math.min(dt, 2);
    const c = $('.mx-clock', app); if (c) { c.textContent = hms(R.left); c.classList.toggle('low', R.left < 600); } if ((R.left | 0) % 15 === 0) { keep(); GC.save(); } if (R.left <= 0) { keep(); finish(app, true, key); } }, 1000);
  draw(); scrollTo(0, 0); };

/* ---- marking ---- */
const finish = (app, late, key) => { const st = S(), R = st[key]; if (!R) return; GC.leaveMock(); GC.$('dialog.gc-dlg')?.close();
  const Q = R.ids.map(GC.qById), K = kindOf(R); let sc = 0, tot = 0, neg = 0, right = 0, wrong = 0; const by = {};
  const rows = Q.map(q => { const v = R.V[q.id], ok = v != null && GC.isRight(q, v), m = v == null ? 0 : ok ? q.m : q.t === 'mcq' ? -q.m / 3 : 0, w = GC.qHome(q.id), s = w ? w.s : null;
    sc += m; tot += q.m; if (m < 0) neg += m; if (v != null) ok ? right++ : wrong++; if (s) { const b = by[s.id] || (by[s.id] = [0, 0, 0, 0]); b[0] += m; b[1] += q.m; b[2] += ok ? 1 : 0; b[3]++; } return { q, v, ok, m, w }; });
  const rec = { at: Date.now(), full: R.k === 'full', sc: r2(sc), tot, n: right + wrong, of: Q.length, neg: r2(neg), secs: Math.round(K.secs - Math.max(0, R.left)), by: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, [r2(v[0]), v[1]]])) };
  GC.earn(s => { GC.handIn(s, rows.map(r => ({ ...r, secs: R.tm?.[r.q.id] || 0 }))); if (!K.set) s.mocks = [...(s.mocks || []), rec].slice(-30); GC.endRun(key, s); }, K.set ? 'Set marked' : 'Paper marked');
  const subs = Object.entries(by).map(([id, b]) => ({ s: GC.sub(id), b })).sort((a, b) => (a.b[0] / a.b[1]) - (b.b[0] / b.b[1]));
  const kept = GC.logTry({ at: rec.at, k: R.k, ids: R.ids, a: Q.map(q => R.V[q.id] ?? null), sc: rec.sc, tot, secs: rec.secs, t: Q.map(q => Math.round(R.tm?.[q.id] || 0)), ...(K.set ? { n: K.name } : {}) });
  app.onclick = app.onsubmit = null;
  app.innerHTML = `<section class="quest-top mx-top pr-top"><div class="wrap"><a class="back" href="#${K.set ? 'drill' : 'mock'}">${K.set ? 'Back to Build a set' : 'Back to the exam hall'}</a><h1>${late ? 'Time is up' : K.set ? 'Your set is marked' : 'Your paper is marked'}</h1><p class="score">${String(r2(sc)).replace('-', '−')} <span>of ${tot} marks</span></p>
    <div class="figures mx-fig"><p><b>${right + wrong}</b><span>answered of ${Q.length}</span></p><p><b>${right}</b><span>right</span></p><p><b>${wrong}</b><span>wrong</span></p><p><b>${String(r2(neg)).replace('-', '−')}</b><span>lost to minus marks</span></p><p><b>${GC.dur(rec.secs)}</b><span>time used</span></p></div></div></section>
  <section class="quest"><div class="wrap"><div class="an"></div>${subs.length > 1 ? `<h2 class="mx-h">Subject by subject</h2><p class="small">The weakest subject comes first.</p><ul class="mx-subs">${subs.map(({ s, b }) => `<li><a href="#${s.id}">${esc(s.name)}</a><span class="fc-bar" aria-hidden="true"><i style="width:${Math.max(0, b[0] / b[1] * 100)}%;background:${s.col}"></i></span><span>${String(r2(b[0])).replace('-', '−')} of ${b[1]} marks, ${b[2]} of ${b[3]} right</span></li>`).join('')}</ul>` : ''}
    <div class="row mx-next">${K.set ? '<a class="btn" href="#drill">Build another set</a>' : ''}<a class="btn${K.set ? ' ghost' : ''}" href="#focus">See what to study next</a></div></div></section>`;
  GC.reviewPart($('.an', app), kept); GC.showTry(kept);
  scrollTo(0, 0); GC.sfx(sc / tot >= .5 ? 'win' : 'clunk'); if (sc / tot >= .6) GC.confetti(120); };

/* ================= the calculator, like the one on the GATE screen ================= */
let calc = null;
const closeCalc = () => { if (calc) { calc.remove(); calc = null; } };
const KEYS = [['sin', 'cos', 'tan', 'log', 'ln'], ['(', ')', 'xʸ', '√', 'x²'], ['7', '8', '9', '÷', 'C'], ['4', '5', '6', '×', '⌫'], ['1', '2', '3', '−', '1/x'], ['0', '.', '±', '+', '='], ['π', 'e', 'n!', 'mod', 'Ans']];
const toggleCalc = GC.toggleCalc = () => { if (calc) return closeCalc(); calc = document.createElement('div'); calc.className = 'calc'; calc.setAttribute('role', 'dialog'); calc.setAttribute('aria-label', 'Calculator');
  calc.innerHTML = `<div class="calc-top"><b>Calculator</b><span class="calc-deg"><label><input type="radio" name="cdeg" value="1" checked> Degrees</label><label><input type="radio" name="cdeg" value="0"> Radians</label></span><button type="button" class="x" aria-label="Close the calculator">&times;</button></div><output class="calc-out"><span class="calc-ex"></span><b class="calc-res">0</b></output><div class="calc-keys">${KEYS.flat().map(k => `<button type="button" data-c="${k}" class="${/^[0-9.]$/.test(k) ? 'n' : k === '=' ? 'eq' : k === 'C' || k === '⌫' ? 'cl' : ''}">${k}</button>`).join('')}</div>`;
  document.body.append(calc); let ex = '', ans = 0, shown = false;
  const show = r => { $('.calc-ex', calc).textContent = ex || ' '; $('.calc-res', calc).textContent = r ?? (ex ? ' ' : String(ans)); };
  const put = k => { const deg = $('input[name=cdeg]:checked', calc).value === '1';
    if (shown && /^[0-9.(πe√]$|^(sin|cos|tan|log|ln)$/.test(k)) ex = ''; if (shown && /^[+−×÷^]$|^(xʸ|x²|n!|mod|1\/x)$/.test(k)) ex = 'Ans'; shown = false;
    if (k === 'C') { ex = ''; return show('0'); } if (k === '⌫') { ex = ex.replace(/(sin\(|cos\(|tan\(|log\(|ln\(|√\(|Ans| mod |.)$/, ''); return show(); }
    if (k === '=') { try { const v = GC.calcEval(ex, deg, ans); if (!isFinite(v)) throw 0; ans = v; shown = true; return show(GC.calcFmt(v)); } catch (e) { return show('Cannot work this out'); } }
    const map = { 'xʸ': '^', 'x²': '^2', '√': '√(', 'n!': '!', mod: ' mod ', '1/x': '^(−1)', '±': '(−', sin: 'sin(', cos: 'cos(', tan: 'tan(', log: 'log(', ln: 'ln(' };
    ex += map[k] ?? k; show(); };
  calc.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('x')) return closeCalc(); put(b.dataset.c); });
  calc.addEventListener('keydown', e => { const k = { '*': '×', '/': '÷', '-': '−', Enter: '=', Backspace: '⌫', Escape: 'C', '^': 'xʸ' }[e.key] || (/^[0-9.+()]$/.test(e.key) ? e.key : null); if (k && !e.target.matches('input')) { e.preventDefault(); put(k); } });
  /* drag it by its top line, like the one in the exam */
  $('.calc-top', calc).addEventListener('pointerdown', e => { if (e.target.closest('button,input,label')) return; const r = calc.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; e.currentTarget.setPointerCapture(e.pointerId);
    const mv = m => { calc.style.left = Math.max(0, Math.min(innerWidth - r.width, m.clientX - dx)) + 'px'; calc.style.top = Math.max(0, Math.min(innerHeight - 60, m.clientY - dy)) + 'px'; calc.style.right = calc.style.bottom = 'auto'; };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); });
  $('.calc-keys button', calc).focus(); };

/* a small, safe parser: + − × ÷ mod ^ ! √ sin cos tan log ln π e Ans and brackets. Brackets left open are closed at the end */
GC.calcFmt = v => { if (Math.abs(v) >= 1e12 || (Math.abs(v) < 1e-6 && v !== 0)) return v.toExponential(8).replace(/\.?0+e/, 'e'); return String(Math.round(v * 1e10) / 1e10); };
GC.calcEval = (s, deg = true, ans = 0) => {
  const T = []; let i = 0; s = s.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
  while (i < s.length) { const c = s[i]; if (c === ' ') { i++; continue; } const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/); if (m) { T.push(+m[1]); i += m[1].length; continue; }
    const w = s.slice(i).match(/^(sin|cos|tan|log|ln|mod|Ans)/); if (w) { T.push(w[1]); i += w[1].length; continue; } if ('+-*/^()!√πe'.includes(c)) { T.push(c); i++; continue; } throw new Error('bad'); }
  let p = 0; const peek = () => T[p], eat = t => { if (T[p] === t) { p++; return true; } return false; };
  const fact = n => { if (n < 0 || n !== Math.floor(n) || n > 170) throw new Error('fact'); let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; };
  const rad = x => deg ? x * Math.PI / 180 : x, F = { sin: x => Math.sin(rad(x)), cos: x => Math.cos(rad(x)), tan: x => Math.tan(rad(x)), log: Math.log10, ln: Math.log, '√': Math.sqrt };
  const expr = () => { let v = term(); for (;;) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; } };
  const term = () => { let v = unary(); for (;;) { if (eat('*')) v *= unary(); else if (eat('/')) v /= unary(); else if (eat('mod')) { const b = unary(); v = v - b * Math.floor(v / b); } else return v; } };
  const unary = () => eat('-') ? -unary() : eat('+') ? unary() : power();
  const power = () => { const b = post(); return eat('^') ? Math.pow(b, unary()) : b; };
  const post = () => { let v = prim(); while (eat('!')) v = fact(v); return v; };
  const prim = () => { const t = peek(); if (typeof t === 'number') { p++; return t; } if (eat('π')) return Math.PI; if (eat('e')) return Math.E; if (eat('Ans')) return ans;
    if (t in F) { p++; eat('('); const v = expr(); eat(')'); return F[t](v); } if (eat('(')) { const v = expr(); eat(')'); return v; } throw new Error('bad'); };
  const v = expr(); if (p < T.length) throw new Error('bad'); return v; };
}
