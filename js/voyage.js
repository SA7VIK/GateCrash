/* The voyage clock: days to the exam, the phase that decides what Gatecrash recommends, and a daily pace that is always reachable.
   Phases: voyage (new topics) until three weeks out, sharpen (revise, mistakes, mocks), calm seas (last two days), exam day. */
{
const { $, esc } = GC, S = () => GC.state();
const SHARPEN = 21, CALM = 2, MAXDAY = 3; /* last three weeks; last two days; the most new topics a day we ever ask for */
const midnight = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const parse = s => { const [y, m, d] = String(s).split('-').map(Number); return y && m && d ? new Date(y, m - 1, d) : null; };
const iso = d => GC.day(d);
const long = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' });
const plus = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const ex = () => S().exam || (S().exam = {});

/* the exam day: the person's own paper date if they set one, else the first day in config.js */
GC.examDay = () => { const own = parse(ex().date), conf = GC.nextExam(), day = own || (conf && parse(conf.first)); if (!day) return null;
  const days = Math.round((day - midnight()) / 864e5); if (days < 0) return null;
  return { day, days, own: !!own, name: conf ? conf.name : 'GATE', site: conf ? conf.site : GC.config.exams[0]?.site, first: conf ? conf.first : null }; };

const topics = () => GC.subjects.filter(s => s.open && GC.content[s.id]).flatMap(s => GC.content[s.id].topics.map(t => ({ s, t })));

GC.voyage = () => { const E = GC.examDay(); if (!E) return null; const st = S(), T = topics(), total = T.length, left = T.filter(x => !st.cleared[x.t.id]),
    done = total - left.length, today = GC.day(), doneToday = Object.values(st.cleared).filter(v => typeof v === 'number' && GC.day(new Date(v)) === today).length;
  const SH = (GC.planSharpen && GC.planSharpen()) || SHARPEN; /* your plan decides when the last weeks begin */
  const phase = E.days === 0 ? 'day' : E.days <= CALM ? 'calm' : E.days <= SH ? 'sharpen' : 'voyage';
  const sharpen = plus(E.day, -SH), runway = Math.max(1, E.days - SH);
  /* the pace is measured from where the person stood when the clock first showed, or when they changed the date */
  const e = ex(), n = GC.dayN(), key = iso(E.day); if (!e.from || e.from.key !== key) { e.from = { key, n, done }; GC.save(); }
  const endN = n + runway, span = Math.max(1, endN - e.from.n), expected = Math.min(total, e.from.done + (total - e.from.done) * Math.min(1, Math.max(0, (n - e.from.n) / span)));
  const need = left.length / runway, out = { E, phase, total, done, left: left.length, doneToday, runway, sharpen, need, expected, behind: done + .5 < expected, hide: !!e.hide };
  if (phase === 'voyage' && need > MAXDAY) { const room = MAXDAY * runway, w = left.map(x => ({ ...x, w: GC.topicWorth(x.s, x.t) })).sort((a, b) => b.w - a.w), pick = w.slice(0, room), all = w.reduce((a, x) => a + x.w, 0);
    const share = all ? Math.round(pick.reduce((a, x) => a + x.w, 0) / all * 100) : 0;
    /* only worth saying when it really trims the list; a few topics over is just a brisk pace */
    if (share < 95) out.triage = { n: pick.length, share, ids: new Set(pick.map(x => x.t.id)) }; }
  out.perDay = need <= 0 ? 0 : Math.max(1, Math.round(Math.min(need, MAXDAY)));
  return out; };

/* ---------- the countdown band at the top of the plan for today ---------- */
const word = n => ['no', 'one', 'two', 'three'][n] || String(n);
const paceLine = v => {
  if (!v.left) return 'Every topic is cleared. Spend the days on revision cards, your mistake book and full mock tests.';
  if (v.triage) return `${v.left} topics left is more than ${word(MAXDAY)} a day before revision starts. So go for the ones worth the most: <a href="#focus">these ${v.triage.n}</a> carry about ${v.triage.share}% of the marks still to win.`;
  const each = v.need < .75 ? 'less than one a day' : v.need > MAXDAY ? `about ${word(MAXDAY)} a day, a brisk pace. Start with the ones <a href="#focus">worth the most</a>` : `about ${word(v.perDay)} a day`;
  return `${v.left} topic${v.left === 1 ? '' : 's'} left, ${each}. That clears ${v.left === 1 ? 'it' : 'them'} by ${long(v.sharpen)} and leaves three weeks for revision and mock tests.`; };
const todayLine = v => { if (!v.left && !v.doneToday) return ''; const goal = v.perDay || 1, got = v.doneToday;
  const pips = Array.from({ length: Math.max(goal, Math.min(got, 6)) }, (_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('');
  return `<p class="voy-today"><span class="voy-pips" aria-hidden="true">${pips}</span>${got >= goal ? `Today’s ${goal === 1 ? 'topic is' : word(goal) + ' are'} done.${got > goal ? ' The rest is a head start.' : ' Anything more is a head start.'}` : `Today: ${got} of ${goal} cleared.`}</p>`; };
const wins = all => { const st = S(), T = topics(), done = T.filter(x => st.cleared[x.t.id]).length, solved = Object.values(st.q).filter(r => r.ok).length, beat = Object.keys(st.beat).length;
  const f = [[done, `topic${done === 1 ? '' : 's'} cleared`, `of ${T.length}`], [solved, `question${solved === 1 ? '' : 's'} solved`], [beat, `mistake${beat === 1 ? '' : 's'} beaten`, 'right three times in a row']].filter((x, i) => x[0] || (all && i === 0));
  return f.length ? `<div class="voy-wins">${f.map(([n, a, b]) => `<p><b>${n}</b><span>${a}</span>${b ? `<small>${b}</small>` : ''}</p>`).join('')}</div>` : ''; };
const head = v => { const d = v.E.days, when = `${long(v.E.day)}${v.E.own ? ', your paper' : ''}`;
  return `<h3 class="voy-days"><b>${d}</b> day${d === 1 ? '' : 's'} to ${esc(v.E.name)}</h3><p class="voy-when">${when}</p>`; };
const tools = v => `<p class="voy-tools"><button class="linky" data-voy="date">Change the date</button><button class="linky" data-voy="hide">${v.hide ? 'Show the countdown' : 'Hide the countdown'}</button></p>`;

/* the route to the exam and its two buttons, in a window */
const route = redraw => { const v = GC.voyage(), P = GC.planParts && GC.planParts(); if (!v || !P) return; const d = GC.dialog(`<h2>The route and dates</h2>${P.timeline}${tools(v)}`);
  d.addEventListener('click', e => { const b = e.target.closest('[data-voy]'); if (!b) return; GC.sfx('tap'); d.close(); if (b.dataset.voy === 'hide') { ex().hide = !ex().hide; GC.save(); redraw(); } else GC.askExamDate(redraw); }); };
GC.voyageBand = () => { const v = GC.voyage(); if (!v) return ''; const T = topics(), pct = v.total ? v.done / v.total * 100 : 0;
  if (v.phase === 'day') return `<div class="voy voy-day"><h3>Good luck today. You’ve sailed this far.</h3><p>Read every question twice. Number and MSQ questions have no negative marks, so never leave one blank. Then go home and rest: the voyage is done.</p>${tools(v).replace(/<button class="linky" data-voy="hide">.*?<\/button>/, '')}</div>`;
  if (v.phase === 'calm') return calm(v);
  if (v.hide) return `<div class="voy voy-off">${wins(true)}<div class="voy-offr">${tools(v)}${GC.planButton ? GC.planButton() : ''}</div></div>`;
  const plan = GC.planSummary ? GC.planSummary() : '', body = v.phase === 'sharpen'
    ? `<p class="voy-pace">Time to sharpen. No new islands now: revision cards, your mistake book and full papers win the most marks in the last weeks.</p>${plan}`
    : plan || `<p class="voy-pace">${paceLine(v)}</p>${todayLine(v)}`;
  const P = GC.planParts && GC.planParts(), bar = `<div class="voy-sail" style="--p:${(pct / 100).toFixed(3)}">${GC.boat(GC.rank(GC.xp()), 46, true)}<div class="voy-bar" role="img" aria-label="${v.done} of ${T.length} topics cleared"><i style="width:${pct}%"></i></div></div>`;
  if (P) return `<div class="voy voy-v3"><div class="voy-row"><div class="voy-clock">${head(v)}</div><div class="voy-done">${wins(true)}${bar}</div></div>
    ${v.phase === 'sharpen' ? '<p class="voy-pace">Time to sharpen. No new islands now: revision cards, your mistake book and full papers win the most marks in the last weeks.</p>' : ''}
    ${P.fits ? `<div class="voy-act"><p class="voy-line">${P.line}</p>${P.button}</div>` : `<div class="voy-warn">${P.verdict}${P.button}</div>`}
    <button class="linky voy-route" type="button" data-voy="route" aria-haspopup="dialog">${GC.two('See the route and dates', 'Route and dates')}</button></div>`;
  return `<div class="voy"><div class="voy-row"><div class="voy-clock">${head(v)}${tools(v)}</div><div class="voy-done">${wins(true)}<div class="voy-bar" role="img" aria-label="${v.done} of ${T.length} topics cleared"><i style="width:${pct}%"></i></div>${v.done ? '' : '<p class="voy-start">Nothing cleared yet. Your first topic is one click away.</p>'}</div></div><div class="voy-plan">${body}</div></div>`; };

/* ---------- calm seas: the last two days ---------- */
const READY = [['admit', 'Admit card downloaded and printed'], ['id', 'Original photo ID: the same one you gave on your form'], ['route', 'Route to the centre, and the time you will leave'], ['calc', 'Tried the on-screen calculator GATE gives you'], ['sleep', 'An early night: seven to eight hours of sleep']];
const calm = v => { const r = ex().ready || {}, d = v.E.days;
  return `<div class="voy voy-calm"><div><h3>${d === 1 ? 'GATE is tomorrow.' : 'GATE is in two days.'} Calm seas now.</h3><p>Nothing new from here. Flip through a few revision cards, then rest. A good night’s sleep wins more marks now than one more topic.</p><div class="row"><a class="btn sm" href="#revise">Ten minutes of cards</a></div><p class="voy-tools"><button class="linky" data-voy="date">Change the date</button></p></div>
    <fieldset class="voy-ready"><legend>Ready for the morning</legend>${READY.map(([k, t]) => `<label><input type="checkbox" data-ready="${k}"${r[k] ? ' checked' : ''}> ${t}</label>`).join('')}</fieldset></div>`; };

/* ---------- the buttons inside the band ---------- */
GC.voyageOn = (host, redraw) => { if (!host) return;
  host.addEventListener('change', e => { const k = e.target.dataset?.ready; if (!k) return; const r = ex().ready || (ex().ready = {}); if (e.target.checked) r[k] = 1; else delete r[k]; GC.save(); GC.sfx('tap'); });
  host.addEventListener('click', e => { const b = e.target.closest('[data-voy]'); if (!b) return; GC.sfx('tap');
    if (b.dataset.voy === 'route') return route(redraw);
    if (b.dataset.voy === 'hide') { ex().hide = !ex().hide; GC.save(); return redraw(); }
    GC.askExamDate(redraw); }); };

/* ---------- the date of your paper: asked from the countdown and from the menu ---------- */
GC.askExamDate = redraw => { const E = GC.examDay(), conf = GC.nextExam();
  const d = GC.dialog(`<h2>When is your paper?</h2><p>GATE runs over several days. Put in the day of your own paper from your admit card, and the countdown and the plan follow it.</p>
      <form id="voy-date" class="row"><label>Paper date <input type="date" name="d" required min="${iso(new Date())}" value="${E ? iso(E.day) : ''}"></label><button class="btn">Save the date</button></form>
      ${conf && ex().date ? `<p><button class="linky" data-reset>Go back to the first exam day, ${long(parse(conf.first))}</button></p>` : ''}${conf ? `<p class="small">Dates are on the <a href="${conf.site}" target="_blank" rel="noopener">official GATE site</a>.</p>` : ''}`, '');
    $('#voy-date', d).onsubmit = e => { e.preventDefault(); const v = e.target.d.value; if (!parse(v)) return; ex().date = v; GC.save(); d.close(); redraw(); };
    $('[data-reset]', d)?.addEventListener('click', () => { delete ex().date; GC.save(); d.close(); redraw(); }); };

/* ---------- other pages ask what the phase is ---------- */
GC.phase = () => { const v = GC.voyage(); return v ? v.phase : 'voyage'; };
}
