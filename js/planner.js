/* Your plan: pick a daily time and a few goals (or keep the suggested ones). The plan works out whether it fits before the exam,
   draws it as a timeline, and turns each day into a short checklist that ticks itself as you study. Estimates switch to your own
   pace once you have cleared a few topics. Missed days are simply spread over the days that are left. */
{
const { $, esc } = GC, S = () => GC.state();
const CALM = 2, UPKEEP = 15, EXAM = 25, PAPER = 270, CARD = 1 / 3, TOPIC = 45, CHIPS = [30, 60, 90, 120, 180, 240], MAXMIN = 16 * 60;
const P = () => S().plan || (S().plan = {});
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const up = (x, s) => Math.ceil(x / s) * s;
GC.fmtMin = m => { m = Math.round(m); if (m < 60) return m + ' min'; const h = m / 60 | 0, r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); };
const level = m => m <= 45 ? 'Light' : m <= 90 ? 'Steady' : m <= 150 ? 'Serious' : m <= 300 ? 'Intense' : 'Full-time';
const long = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' });
const dateOf = n => { const d = new Date(); d.setDate(d.getDate() + (n - GC.dayN())); return d; };
const topics = () => GC.subjects.filter(s => s.open && GC.content[s.id]).flatMap(s => GC.content[s.id].topics.map(t => ({ s, t })));
const subs = () => GC.subjects.filter(s => s.open && GC.content[s.id]);

/* ---------- what has been done ---------- */
const examsDone = id => Math.max((S().examLog || []).filter(e => e.id === id).length, S().boss[id]?.won ? 1 : 0);
const papersDone = () => (S().mocks || []).filter(m => m.full).length + (GC.pyqCount ? GC.pyqCount() : 0);
const cards = id => GC.formula ? GC.formula.by[id] || [] : [];
const passOf = () => { const p = P(); return p.pass || (p.pass = { n: 0, from: GC.dayN() }); };
const subPassed = id => { const L = cards(id), from = passOf().from; return L.length && L.filter(c => (S().rev[c.id]?.a ?? -1) >= from).length >= L.length * .8; };
/* your own pace: minutes on days you cleared topics, shared over those topics, once there are three */
GC.topicPace = () => { const st = S(), by = {}; for (const v of Object.values(st.cleared)) if (typeof v === 'number' && Date.now() - v < 28 * 864e5) { const k = GC.day(new Date(v)); by[k] = (by[k] || 0) + 1; }
  let n = 0, secs = 0; for (const [k, c] of Object.entries(by)) { const d = st.days[k]; if (d) { n += c; secs += d.s; } }
  return n >= 3 && secs > 0 ? { min: clamp(up(secs / 60 / n, 5), 20, 120), own: true, n } : { min: TOPIC, own: false, n }; };

/* ---------- settings, with suggestions that depend on the days left ---------- */
GC.planRec = days => ({ exams: days > 30 ? 2 : 1, papers: clamp(Math.round(days / 8), 2, 8), passes: days > 75 ? 2 : 1 });
const settings = E => { const p = P(), r = GC.planRec(E ? E.days : 60);
  return { mins: p.mins || null, rest: p.rest ?? true, syllabus: p.syllabus ?? true, exams: p.exams ?? r.exams, papers: p.papers ?? r.papers, passes: p.passes ?? r.passes, rec: r }; };

/* ---------- the arithmetic ---------- */
const work = (o, pace) => { const T = o.syllabus ? topics().filter(x => !S().cleared[x.t.id]).length : 0, exams = subs().reduce((a, s) => a + Math.max(0, o.exams - examsDone(s.id)), 0),
    papers = Math.max(0, o.papers - papersDone()), passMin = subs().reduce((a, s) => a + cards(s.id).length * CARD, 0), passFrac = subs().filter(s => subPassed(s.id)).length / Math.max(1, subs().length),
    passes = Math.max(0, o.passes - passOf().n - (o.passes > passOf().n ? passFrac : 0));
  return { T, exams, papers, passes, passMin, learn: T * pace + exams * EXAM, end: papers * PAPER + passes * passMin }; };
const fit = (o, E, pace) => { const usable = Math.max(0, E.days - CALM), study = o.rest ? usable - Math.floor(usable / 10) : usable, w = work(o, pace), need = w.learn + w.end + UPKEEP * study;
  const recMins = clamp(up(need / Math.max(1, study), 15), 30, 720), mins = o.mins || recMins, cap = Math.max(10, mins - UPKEEP), cal = x => o.rest ? x * 10 / 9 : x;
  const learnDays = cal(w.learn / cap), endDays = cal(w.end / cap), spare = usable - learnDays - endDays;
  return { usable, study, need, recMins, mins, w, learnDays, endDays, spare, short: spare < -.5 ? up((need - mins * study) / Math.max(1, study), 5) : 0 }; };

GC.planCalc = () => { const E = GC.examDay(); if (!E || E.days <= CALM) return null; const p = P(); if (p.start == null) { p.start = GC.dayN(); p.restFrom = p.start; GC.save(); }
  const o = settings(E), pace = GC.topicPace(), f = fit(o, E, pace.min), n = GC.dayN(), learnEnd = n + Math.min(Math.ceil(f.learnDays), Math.max(0, f.usable - 7));
  /* the plan's own suggestions when it does not fit: one change at a time, then all of them together */
  let fixes = []; if (f.short) { const tries = [{ papers: Math.max(2, o.papers - 2) }, { exams: 1 }, { passes: 0 }].filter(t => Object.entries(t).some(([k, v]) => o[k] !== v));
    fixes = tries.filter(t => fit({ ...o, ...t }, E, pace.min).spare >= -.5).slice(0, 2); if (!fixes.length && tries.length) { const all = Object.assign({}, ...tries); if (fit({ ...o, ...all }, E, pace.min).spare >= -.5) fixes = [all]; } }
  return { E, o, pace, f, n, learnEnd, phase: n < learnEnd ? 'learn' : 'end', fixes }; };
/* the voyage clock asks when the sharpening weeks begin */
GC.planSharpen = () => { const c = GC.planCalc(); return c ? clamp(c.E.days - (c.learnEnd - c.n), 7, c.E.days) : null; };

const isRest = n => { const p = P(); return (p.rest ?? true) && (((n - (p.restFrom ?? p.start ?? n)) % 10) + 10) % 10 === 9; };

/* ---------- the timeline and the verdict ---------- */
const fixText = t => Object.entries(t).map(([k, v]) => k === 'papers' ? `${v} full papers` : k === 'exams' ? `${v} island exam${v === 1 ? '' : 's'} per subject` : v ? `${v} revision pass${v === 1 ? '' : 'es'}` : 'daily cards instead of a full revision pass').join(', ');
const verdict = c => { const f = c.f; if (!f.w.learn && !f.w.end) return `<p class="pl-verdict ok">Everything in your plan is done. Keep the cards and mistakes ticking over until the exam.</p>`;
  if (!f.short) return `<p class="pl-verdict ok">${GC.fmtMin(f.mins)} a day fits${f.spare >= 1 ? `, with ${Math.floor(f.spare)} day${Math.floor(f.spare) === 1 ? '' : 's'} to spare` : ', just'}.${c.o.mins ? '' : ' This is the suggested time for your goals.'}</p>`;
  return `<p class="pl-verdict">This needs about ${GC.fmtMin(f.short)} more a day.${c.fixes.length ? ' Or keep your time and change one thing:' : ' Study next already puts the topics worth the most marks first, so the ones left over at the end are the cheapest to miss.'}</p><p class="pl-fixes">${c.fixes.map(t => `<button class="chip" data-pl-fix='${JSON.stringify(t)}'>${fixText(t)}</button>`).join('')}${c.o.mins ? `<button class="chip" data-pl-mins="0">Use the time that fits: ${GC.fmtMin(f.recMins)}</button>` : ''}</p>`; };
const timeline = c => { const f = c.f, d0 = c.n, until = end => `until ${long(dateOf(d0 + Math.ceil(end)))}`, days = n => `${n} day${n === 1 ? '' : 's'}`;
  const over = Math.max(0, f.learnDays + f.endDays - f.usable), slack = Math.max(0, f.usable - f.learnDays - f.endDays);
  const segs = [['learn', f.learnDays, 'Learn', until(f.learnDays)], ['end', f.endDays, c.o.papers ? 'Papers and revision' : 'Revision', until(f.learnDays + f.endDays)],
    ['slack', slack, 'Spare', days(Math.floor(slack))], over ? ['over', over, 'Past the exam', `by ${days(Math.ceil(over))}`] : ['calm', CALM, 'Calm', `the last ${days(CALM)}`]].filter(x => x[1] > .2 && !(x[0] === 'slack' && Math.floor(slack) < 1));
  /* the bar only shows proportions; the words sit in a key below it, so nothing is ever cut off */
  return `<div class="pl-time"><div class="pl-bar" role="img" aria-label="${segs.map(x => `${x[2]} ${x[3]}`).join('; ')}">${segs.map(([k, n]) => `<i class="${k}" style="flex-grow:${n.toFixed(2)}"></i>`).join('')}</div><p class="pl-ends"><span>Today</span><span>${esc(c.E.name)}, ${long(c.E.day)}</span></p>
    <ul class="pl-key">${segs.map(([k, , t, d]) => `<li><i class="${k}" aria-hidden="true"></i><span><b>${t}</b> ${d}</span></li>`).join('')}</ul></div>`; };
const SLIDERS = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="15" cy="7" r="2.6" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="9" cy="17" r="2.6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>';
GC.planButton = () => GC.planCalc() ? `<button class="btn sm ghost pl-edit" type="button" data-pl="open" aria-haspopup="dialog">${SLIDERS}${GC.two('Change my plan', 'Change plan')}</button>` : '';
/* the plan in pieces: a one-line verdict to show, the route and full verdict to fold away */
GC.planParts = () => { const c = GC.planCalc(); if (!c) return null; const f = c.f, all = !f.w.learn && !f.w.end, sp = Math.floor(f.spare);
  const line = all ? 'Everything in your plan is done' : !f.short ? `${GC.fmtMin(f.mins)} a day fits${sp >= 1 ? `, ${sp} day${sp === 1 ? '' : 's'} to spare` : ', just'}` : `Needs about ${GC.fmtMin(f.short)} more a day`;
  return { fits: all || !f.short, line, timeline: timeline(c), verdict: verdict(c), button: GC.planButton() }; };
GC.planSummary = () => { const c = GC.planCalc(); return c ? `${timeline(c)}<div class="pl-sum"><div>${verdict(c)}</div>${GC.planButton()}</div>` : ''; };

/* ---------- the settings: a drawer that slides in beside the plan ---------- */
const step = (k, v, min, max, rec, note) => `<div class="pl-step"><span class="pl-lab">${{ exams: 'Island exams per subject', papers: 'Full-length papers', passes: 'Full revision passes' }[k]}<small>${note}</small></span><span class="pl-num"><button class="iconbtn" data-pl-step="${k}:-1" aria-label="One fewer" ${v <= min ? 'disabled' : ''}>−</button><b aria-live="polite">${v}</b><button class="iconbtn" data-pl-step="${k}:1" aria-label="One more" ${v >= max ? 'disabled' : ''}>+</button></span><span class="pl-rec">${v === rec ? 'Suggested' : `Suggested: ${rec}`}</span></div>`;
/* any daily time from 30 minutes to 16 hours, in half hours: the chips are only quick picks */
const own = (v, on) => `<div class="pl-own${on ? ' on' : ''}"><label for="pl-range">Your own time<small>Drag, or use the arrow keys. Up to ${MAXMIN / 60} hours a day</small></label>
  <output for="pl-range" id="pl-out">${GC.fmtMin(v)} <small>${level(v)}</small></output>
  <input type="range" id="pl-range" data-pl-range min="30" max="${MAXMIN}" step="30" value="${clamp(Math.round(v / 30) * 30, 30, MAXMIN)}" aria-valuetext="${GC.fmtMin(v)} a day"></div>`;
const drawerHTML = c => { const o = c.o, w = c.f.w, r = o.rec, changed = Object.keys(P()).some(k => ['mins', 'exams', 'papers', 'passes', 'rest', 'syllabus'].includes(k));
  return `<div class="pl-dw"><header class="pl-dhead"><h2 id="pl-dh">Change my plan</h2><button class="iconbtn pl-x" type="button" data-pl="close" aria-label="Close">×</button></header>
    <div class="pl-dprev" aria-live="polite">${timeline(c)}${verdict(c)}</div>
    <div class="pl-dbody"><fieldset><legend>Time each day</legend><div class="pl-chips">
      <button class="chip${o.mins ? '' : ' on'}" type="button" data-pl-mins="0" aria-pressed="${!o.mins}">Suggested: ${GC.fmtMin(c.f.recMins)}</button>${CHIPS.map(m => `<button class="chip${o.mins === m ? ' on' : ''}" type="button" data-pl-mins="${m}" aria-pressed="${o.mins === m}">${GC.fmtMin(m)} <small>${level(m)}</small></button>`).join('')}</div>
      ${own(o.mins || c.f.recMins, !!o.mins && !CHIPS.includes(o.mins))}</fieldset>
    <fieldset><legend>Goals before the exam</legend>
      <label class="pl-tog"><input type="checkbox" data-pl-tog="syllabus"${o.syllabus ? ' checked' : ''}> <span>Finish the syllabus<small>${w.T || 'No'} topic${w.T === 1 ? '' : 's'} left, about ${GC.fmtMin(c.pace.min)} each${c.pace.own ? ', your own pace' : ''}</small></span></label>
      ${step('exams', o.exams, 0, 4, r.exams, 'Each is 15 minutes, plus time to read the answers')}
      ${step('papers', o.papers, 0, 15, r.papers, `${papersDone()} done so far. Each is 3 hours, plus time to go through it`)}
      ${step('passes', o.passes, 0, 3, r.passes, 'Every card of every island, once, in the last weeks')}
      <label class="pl-tog"><input type="checkbox" data-pl-tog="rest"${o.rest ? ' checked' : ''}> <span>A rest day every 10 days<small>Rest is part of the plan, not a break from it</small></span></label></fieldset></div>
    <footer class="pl-dfoot"><button class="btn" type="button" data-pl="close">Done</button>${changed ? '<button class="linky" type="button" data-pl="reset">Back to the suggested plan</button>' : '<span class="small">Changes save as you make them.</span>'}</footer></div>`; };
let drawer = null, pageRedraw = () => {};
const paintDrawer = sel => { const c = GC.planCalc(); if (!drawer || !c) return; const y = $('.pl-dbody', drawer)?.scrollTop || 0; drawer.innerHTML = drawerHTML(c); $('.pl-dbody', drawer).scrollTop = y; if (sel) $(sel, drawer)?.focus({ preventScroll: true }); };
/* the drawer has one state at a time: closed, opening, open or closing. Every way in or out goes through here */
let dState = 'closed', dTimer = 0, dRaf = 0;
const SLIDE = () => GC.calm ? 0 : 260;
const settle = () => { clearTimeout(dTimer); cancelAnimationFrame(dRaf); };
const finishClose = (refocus = true) => { settle(); dState = 'closed'; if (!drawer) return; drawer.classList.remove('in'); if (drawer.open) drawer.close(); if (refocus) $('#today [data-pl="open"]')?.focus({ preventScroll: true }); };
const closeDrawer = () => { if (dState === 'closed' || dState === 'closing') return; settle(); dState = 'closing'; drawer.classList.remove('in'); dTimer = setTimeout(finishClose, SLIDE()); };
const makeDrawer = () => { drawer = document.createElement('dialog'); drawer.className = 'pl-drawer'; drawer.setAttribute('aria-labelledby', 'pl-dh'); bind(drawer);
  drawer.addEventListener('cancel', e => { e.preventDefault(); closeDrawer(); });
  drawer.addEventListener('click', e => { if (e.target === drawer) closeDrawer(); });
  /* closed some other way (the browser, or leaving the page): keep the state honest */
  drawer.addEventListener('close', () => { if (dState !== 'closed') finishClose(false); });
  addEventListener('hashchange', () => { if (dState !== 'closed') finishClose(false); }); };
const openDrawer = () => { if (!drawer) makeDrawer(); if (!drawer.isConnected) document.body.append(drawer);
  if (dState === 'open' || dState === 'opening') return;
  if (dState === 'closing') { settle(); dState = 'open'; drawer.classList.add('in'); return; }
  paintDrawer(); drawer.showModal(); dState = 'opening'; $('.chip.on', drawer)?.focus({ preventScroll: true });
  dRaf = requestAnimationFrame(() => { dRaf = requestAnimationFrame(() => { drawer.classList.add('in'); dTimer = setTimeout(() => { if (dState === 'opening') dState = 'open'; }, SLIDE()); }); }); };
GC.planDrawerState = () => dState;
GC.planDrawerOpen = openDrawer;

/* ---------- today ---------- */
const keyOf = c => [c.o.mins, c.o.syllabus, c.o.exams, c.o.papers, c.o.passes, c.o.rest, c.phase, isRest(c.n)].join('|');
const build = c => { const n = c.n, budget = c.f.mins, items = [], st = S(), add = x => { items.push(x); return x.m; }; let used = 0;
  if (isRest(n)) return [];
  const idx = n - (P().start ?? n), M = GC.mend(), due = M.left.length, cardsDue = GC.dueCount ? GC.dueCount() : 0;
  const examPick = () => subs().filter(s => s.open && GC.content[s.id].topics.filter(t => st.cleared[t.id]).length >= 6 && examsDone(s.id) < c.o.exams).sort((a, b) => examsDone(a.id) - examsDone(b.id) || b.avg - a.avg)[0];
  const every = (left, days) => left > 0 && idx % Math.max(1, Math.floor(days / left)) === 0;
  if (c.phase === 'end' && every(c.f.w.papers, c.f.endDays * .9)) { used += add({ k: 'paper', t: 'Full-length paper', d: 'A real GATE paper, three hours, then go through every mistake', m: PAPER, href: '#pyq' });
    used += add({ k: 'cards', t: 'Revision cards', d: cardsDue ? `${Math.min(cardsDue, 20)} due today` : 'Today’s ten', m: 10, href: '#revise-today' }); return items; }
  if (due) used += add({ k: 'mist', t: 'Repair your ship', d: `${due} question${due === 1 ? '' : 's'} from your mistake book`, m: M.mins, href: '#mistakes-fix' });
  used += add({ k: 'cards', t: 'Revision cards', d: cardsDue ? `${Math.min(cardsDue, 20)} due today` : 'Today’s ten', m: 10, href: '#revise-today' });
  const tr = GC.trialsOpen ? GC.trialsOpen()[0] : null; if (tr) used += add({ k: 'trial:' + tr.id, t: `Mastery trial: ${tr.place}`, d: 'Ten questions from memory for the gold star', m: 15, href: `#${tr.id}-trial` });
  const ex = examPick(); if (ex && every(c.f.w.exams, (c.phase === 'learn' ? c.f.learnDays : c.f.endDays) * .9)) used += add({ k: 'exam:' + ex.id, t: `Island exam: ${ex.place}`, d: `${ex.name}. Fifteen minutes, marked like GATE`, m: EXAM, href: `#${ex.id}-boss` });
  if (c.phase === 'learn' && c.o.syllabus) { const left = GC.focus().filter(f => !st.cleared[f.t.id]), k = Math.max(1, Math.round((budget - used) / c.pace.min));
    const per = {}; left.filter(f => (per[f.s.id] = (per[f.s.id] || 0) + 1) <= 2).slice(0, k).forEach(f => used += add({ k: 'topic:' + f.t.id, t: `${f.fresh ? 'Learn' : 'Finish'}: ${f.t.name}`, d: f.s.name, m: c.pace.min, href: '#' + f.t.id })); }
  else { for (const s of subs().filter(s => !subPassed(s.id)).sort((a, b) => b.avg - a.avg)) { if (used >= budget || c.f.w.passes <= 0) break; const L = cards(s.id); used += add({ k: 'pass:' + s.id, t: `Revise all of ${s.short}`, d: `${L.length} cards, in one go`, m: Math.max(10, Math.round(L.length * CARD)), href: '#revise-' + s.id }); }
    for (const f of GC.focus().filter(f => !f.fresh)) { if (used >= budget - 10) break; used += add({ k: 'weak:' + f.t.id, t: `Sharpen: ${f.t.name}`, d: `${f.s.name}. Questions you got wrong come first`, m: 30, href: '#' + f.t.id }); } }
  return items; };
const auto = (it, n) => { const st = S(), [k, id] = it.k.split(':'), today = GC.day();
  if (k === 'mist') return GC.mend().left.length === 0;
  if (k === 'cards') return Object.values(st.rev).filter(r => r.a === n).length >= 10;
  if (k === 'topic') return !!st.cleared[id];
  if (k === 'exam') return (st.examLog || []).some(e => e.id === id && GC.day(new Date(e.at)) === today);
  if (k === 'trial') return st.mastery?.[id]?.last === n;
  if (k === 'paper') return (st.mocks || []).some(m => GC.day(new Date(m.at)) === today) || (GC.pyqToday && GC.pyqToday());
  if (k === 'pass') return subPassed(id);
  return false; };
const today = c => { const p = P(), key = keyOf(c); if (!p.today || p.today.day !== c.n || p.today.key !== key) { p.today = { day: c.n, key, items: build(c) }; GC.save(); } return p.today.items; };

const ring = (done, all) => { const r = 26, L = 2 * Math.PI * r, f = all ? Math.min(1, done / all) : 0;
  return `<svg class="pl-ring" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="rg-base"/>${f > 0 ? `<circle cx="32" cy="32" r="${r}" class="rg-fill" stroke-dasharray="${(f * L).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 32 32)"/>` : ''}${f >= 1 ? '<path d="M22 33l7 7 13-14" class="rg-tick"/>' : ''}</svg>`; };
const checkin = c => { const p = P(), n = c.n; if (!p.mins || n - (p.checkin ?? p.start ?? n) < 7) return '';
  let s = 0; for (let i = 1; i <= 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); s += (S().days[GC.day(d)]?.s || 0); } const avg = Math.round(s / 7 / 60), near = clamp(Math.round(avg / 30) * 30, 30, MAXMIN), more = p.mins < MAXMIN ? Math.min(MAXMIN, CHIPS.find(m => m > p.mins) || p.mins + 60) : 0;
  const met = avg >= p.mins * .9;
  return `<div class="pl-check"><p><b>Your week at sea.</b> The last 7 days you studied about ${GC.fmtMin(avg)} a day, against a goal of ${GC.fmtMin(p.mins)}. ${met ? 'You kept your word.' : 'That is fine: the plan has already spread the rest over the days left.'}</p><div class="row"><button class="chip on" data-pl-check="${p.mins}">Keep ${GC.fmtMin(p.mins)}</button>${met ? (more ? `<button class="chip" data-pl-check="${more}">Step up to ${GC.fmtMin(more)}</button>` : '') : near !== p.mins && near > 0 ? `<button class="chip" data-pl-check="${Math.max(30, near)}">Set it to ${GC.fmtMin(Math.max(30, near))}</button>` : ''}</div></div>`; };

let doneOpen = false, restOpen = false;
const li = (r, next) => `<li class="${r.done ? 'done' : next ? 'next' : ''}"><label class="pl-box"><input type="checkbox" data-pl-tick="${esc(r.k)}"${r.done ? ' checked' : ''}${r.auto ? ' disabled' : ''} aria-label="${r.auto ? 'Done' : 'Mark as done'}: ${esc(r.t)}"></label><div><b>${esc(r.t)}</b><span>${esc(r.d)}, ${GC.fmtMin(r.m)}</span></div><a class="btn sm${r.done ? ' ghost' : next ? ' hot' : ''}" href="${r.href}">${r.done ? 'Again' : next ? 'Start' : 'Go'}</a></li>`;
addEventListener('toggle', e => { if (e.target.matches?.('.pl-late details')) restOpen = e.target.open; else if (e.target.matches?.('.pl-fold details')) doneOpen = e.target.open; }, true);
GC.planToday = () => { const c = GC.planCalc(); if (!c) return null; const n = c.n, items = today(c), ticks = (P().ticks || {})[n] || {};
  if (isRest(n)) return `<div class="pl-today pl-rest"><div><h3>Rest day</h3><p>The plan already counts it. Sleep, walk, see people. If you like, flip a few cards, but nothing is due from you today.</p></div><button class="linky" data-pl-rest="tomorrow">Study today and rest tomorrow instead</button></div>`;
  const rows = items.map(it => ({ ...it, done: auto(it, n) || !!ticks[it.k], auto: auto(it, n) })), all = rows.reduce((a, r) => a + r.m, 0), got = rows.filter(r => r.done).reduce((a, r) => a + r.m, 0), fin = rows.length && rows.every(r => r.done), todo = rows.filter(r => !r.done), cut = todo.length > 6 ? 5 : 6;
  return `<div class="pl-today${fin ? ' fin' : ''}"><div class="pl-top">${ring(got, all)}<div><h3>${fin ? 'Today’s plan is done' : `Today: ${GC.fmtMin(all)}`}</h3><p>${fin ? 'Anything more is a head start, and the plan will notice.' : `${GC.fmtMin(got)} of ${GC.fmtMin(all)} done. Items tick themselves as you study.`}</p></div></div>
    <ul class="pl-list">${todo.slice(0, cut).map((r, i) => li(r, !i)).join('')}${todo.length > cut ? `<li class="pl-fold pl-late"><details${restOpen ? ' open' : ''}><summary>${todo.length - cut} more for today, ${GC.fmtMin(todo.slice(cut).reduce((a, r) => a + r.m, 0))}</summary><ul class="pl-list">${todo.slice(cut).map(r => li(r, false)).join('')}</ul></details></li>` : ''}${rows.some(r => r.done) ? `<li class="pl-fold"><details${doneOpen ? ' open' : ''}><summary>${rows.filter(r => r.done).length} done today</summary><ul class="pl-list">${rows.filter(r => r.done).map(r => li(r, false)).join('')}</ul></details></li>` : ''}</ul>
    <p class="pl-foot">${c.pace.own ? `Times use your own pace: a topic takes you about ${GC.fmtMin(c.pace.min)}.` : `Times are a first guess. After three cleared topics they follow your own pace.`} <button class="linky" data-pl-rest="today">Make today my rest day</button><a class="pl-jobs" href="#harbour">Jobs for coins: ${GC.jobsLine()} done</a></p></div>`; };

GC.planBlock = () => { const c = GC.planCalc(); if (!c) return ''; return checkin(c); };

/* ---------- every button of the plan ---------- */
const again = sel => { pageRedraw(); if (drawer && drawer.open) paintDrawer(sel); else if (sel) $(sel)?.focus({ preventScroll: true }); };
const bind = host => { const p = () => P(), touch = () => { const q = p(); q.at = Date.now(); delete q.today; GC.save(); };
  host.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, q = p();
    if (d.pl === 'open') { GC.sfx('tap'); return openDrawer(); }
    if (d.pl === 'close') { GC.sfx('tap'); return closeDrawer(); }
    if (d.pl === 'reset') { for (const k of ['mins', 'exams', 'papers', 'passes', 'rest', 'syllabus']) delete q[k]; touch(); GC.sfx('tap'); return again('.chip.on'); }
    if (d.plMins != null) { q.mins = +d.plMins || null; if (!q.mins) delete q.mins; q.checkin = GC.dayN(); touch(); GC.sfx('tap'); return again(`[data-pl-mins="${d.plMins}"]`); }
    if (d.plStep) { const [k, x] = d.plStep.split(':'), E = GC.examDay(), cur = settings(E)[k]; q[k] = Math.max(0, cur + +x); touch(); GC.sfx('tap'); return again(`[data-pl-step="${d.plStep}"]:not([disabled])`); }
    if (d.plFix) { Object.assign(q, JSON.parse(d.plFix)); touch(); GC.sfx('ok'); return again('.pl-verdict'); }
    if (d.plCheck) { q.mins = +d.plCheck; q.checkin = GC.dayN(); touch(); GC.sfx('ok'); return again(); }
    if (d.plRest) { const n = GC.dayN(); q.restFrom = d.plRest === 'today' ? n - 9 : n - 8; touch(); GC.sfx('tap'); return again(); } });
  /* the slider: the words follow while dragging, the plan redraws once it is let go */
  host.addEventListener('input', e => { if (!('plRange' in e.target.dataset)) return; const v = +e.target.value, o = $('#pl-out', host); if (o) o.innerHTML = `${GC.fmtMin(v)} <small>${level(v)}</small>`; e.target.setAttribute('aria-valuetext', GC.fmtMin(v) + ' a day'); });
  host.addEventListener('change', e => { const x = e.target, d = x.dataset, q = p();
    if ('plRange' in d) { q.mins = +x.value; q.checkin = GC.dayN(); touch(); GC.sfx('tap'); return again('#pl-range'); }
    if (d.plTog) { q[d.plTog] = x.checked; touch(); GC.sfx('tap'); return again(`[data-pl-tog="${d.plTog}"]`); }
    if (d.plTick) { const n = GC.dayN(), t = (q.ticks || (q.ticks = {})); for (const k of Object.keys(t)) if (+k < n - 14) delete t[k]; const m = t[n] || (t[n] = {}); if (x.checked) m[d.plTick] = 1; else delete m[d.plTick]; q.at = Date.now(); GC.save(); GC.sfx(x.checked ? 'ok' : 'tap');
      const was = $('#today .pl-today')?.classList.contains('fin'); again(`[data-pl-tick="${CSS.escape(d.plTick)}"]`); if (!was && $('#today .pl-today.fin')) GC.confetti(60); } }); };
GC.planOn = (host, redraw) => { if (!host) return; pageRedraw = redraw; bind(host); };
}
