/* The official GATE mock test (#pyq-mock27-1, #pyq-mock27-2): the organising IIT's own practice paper for this year.
   It runs on the official exam site, which gives no score and no key, so Gatecrash only opens it, times the sitting and keeps it
   in the exam history, with the student's own score if they work one out.
   State: omRun = { id, at } while one is open ({ at } alone means none), omDone = [{ id, at, secs, sc, up }].
   For a new year, change OM: the links come from the "Mock Test Links" page of that year's GATE site. */
{
const { $, esc } = GC, S = () => GC.state(), FULL = 10800;
const OM = GC.omocks = { year: 2027, org: 'IIT Madras', page: 'https://gate2027.iitm.ac.in/mock_test_links', L: [
  { id: 'mock27-1', set: 'CS-1', name: 'GATE 2027 mock CS-1', url: 'https://cdn4.digialm.com//OnlineAssessment/index.html?585@@M537' },
  { id: 'mock27-2', set: 'CS-2', name: 'GATE 2027 mock CS-2', url: 'https://cdn4.digialm.com//OnlineAssessment/index.html?585@@M536' }] };
const byId = id => OM.L.find(m => m.id === id), done = id => (S().omDone || []).filter(d => !id || d.id === id);
const run = () => { const r = S().omRun; return r && byId(r.id) ? r : null; };
const r2 = x => String(Math.round(x * 100) / 100).replace('-', '−'), many = n => `${n} ${n === 1 ? 'time' : 'times'}`;
const when = at => new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), clock = at => new Date(at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const since = r => (Date.now() - r.at) / 1000;

/* the slot at the top of the real papers page */
GC.omBand = () => { const R = run();
  return `<section class="om-band"><div><h2>GATE ${OM.year} official mock test</h2><p>Released by ${OM.org}, this year's organiser. It runs on a practice copy of the exam screen: 65 questions, 100 marks, 3 hours.</p></div><ul>${OM.L.map(m => { const D = done(m.id), sc = D.map(d => d.sc).filter(x => x != null), on = R && R.id === m.id;
    return `<li><div><b>${m.set}</b><span>${on ? `Started at ${clock(R.at)}` : D.length ? `Sat ${many(D.length)}${sc.length ? `, best ${r2(Math.max(...sc))} of 100` : ''}` : 'Not sat yet'}</span></div><a class="btn sm${on ? ' hot' : ''}" href="#pyq-${m.id}" aria-label="${on ? 'Go back to' : 'Open'} ${esc(m.name)}">${on ? 'Go back' : D.length ? 'Sit again' : 'Sit it'}</a></li>`; }).join('')}</ul></section>`; };

/* one box for the score: used when a sitting is saved and when the score is added later */
const askScore = (d, title, then) => { const dlg = GC.dialog(`<form class="om-form" novalidate><h2>${title}</h2><p>The official mock does not mark itself. If you have checked your answers, type your marks. Otherwise leave this empty and add them later.</p><label>Your marks out of 100 <input name="sc" inputmode="decimal" autocomplete="off" value="${d.sc ?? ''}"></label><p class="om-err" role="alert"></p><button class="btn">Save</button></form>`, '');
  $('form', dlg).onsubmit = e => { e.preventDefault(); const v = e.target.sc.value.trim().replace('−', '-'), n = +v; if (v !== '' && !(n >= -34 && n <= 100)) { $('.om-err', dlg).textContent = 'Type a number up to 100, or leave it empty.'; return; }
    dlg.close(); then(v === '' ? null : Math.round(n * 100) / 100); }; };

GC.omPage = (app, id) => { const m = byId(id); if (!m) { location.hash = 'pyq'; return; }
  const R = run(), mine = R && R.id === id, other = R && !mine ? byId(R.id) : null, D = done(id).slice().sort((a, b) => b.at - a.at);
  app.innerHTML = `<section class="quest-top mx-top pr-top"><div class="wrap"><a class="back" href="#pyq">Back to real papers</a><h1>${esc(m.name)}</h1><p class="lead">The official practice paper from ${OM.org}. 65 questions, 100 marks, 3 hours, on a practice copy of the exam screen.</p></div></section>
  <section class="quest"><div class="wrap px-ready">${other ? `<div class="mx-run"><h2>${esc(other.name)} is still open</h2><p>You started it at ${clock(R.at)}. Finish that one first, or cancel it.</p><div class="row"><a class="btn" href="#pyq-${other.id}">Go to ${esc(other.set)}</a></div></div>` : ''}
    <ol class="px-steps"><li class="${mine ? 'ok' : ''}"><h2>1. Open the official mock</h2><p>It opens in a new tab with a practice login already filled in. Press Sign In, read the instructions, then begin.</p><p>${other ? '' : `<a class="btn ${mine ? 'ghost sm' : ''}" href="${m.url}" target="_blank" rel="noopener" data-open>${mine ? 'Open it again' : 'Open the mock and start'}</a>`}</p>
      <p class="small om-tip"><b>If you get an error page:</b> allow pop-ups and notifications for that site in your browser, then open it again. A computer works better than a phone.</p></li>
    <li><h2>2. Sit it in one go</h2><p>The official screen has its own clock, question list and calculator. It gives no score and no answers at the end, so write your answers on paper as you go.</p>${mine ? `<p class="om-time" role="status">Started at <b>${clock(R.at)}</b>, <b data-since>${GC.dur(since(R))}</b> ago.</p>` : ''}</li>
    <li><h2>3. Come back and save it</h2><p>Your sitting goes into your exam history, and you can add your marks now or later.</p><button class="btn" type="button" data-fin ${mine ? '' : 'disabled'}>I have finished</button>${mine ? ' <button class="btn ghost" type="button" data-drop>Cancel this sitting</button>' : ''}</li></ol>
    ${D.length ? `<h2 class="mx-h">Your sittings</h2><div class="scroll"><table class="fc-tab om-tab"><tr><th>When</th><th>Time used</th><th>Your marks</th></tr>${D.map(d => `<tr><td>${when(d.at)}</td><td>${d.secs ? GC.dur(d.secs) : 'Not known'}</td><td>${d.sc == null ? '' : `<b>${r2(d.sc)}</b> of 100 `}<button class="linky" type="button" data-sc="${d.at}">${d.sc == null ? 'Add your marks' : 'Change'}</button></td></tr>`).join('')}</table></div>` : ''}
    <p class="small om-tip">Links from the <a href="${OM.page}" target="_blank" rel="noopener">official mock test page</a>. ${OM.org} says the mock does not show which topics will come in the exam. Gatecrash is not connected to GATE or the IITs.</p></div></section>`;
  const again = () => { if (location.hash === '#pyq-' + id) GC.omPage(app, id); };
  app.onclick = e => { const b = e.target.closest('[data-open],[data-fin],[data-drop],[data-sc]'); if (!b) return;
    if ('open' in b.dataset) { if (!run()) { S().omRun = { id, at: Date.now() }; GC.save(); setTimeout(again, 50); } }
    else if ('drop' in b.dataset) { const d = GC.dialog('<h2>Cancel this sitting?</h2><p>Nothing is saved in your exam history.</p><button class="btn red" id="yes">Cancel the sitting</button>', 'Keep it'); $('#yes', d).onclick = () => { d.close(); S().omRun = { at: Date.now() }; GC.save(); again(); }; }
    else if ('fin' in b.dataset) { const r = run(); if (!r) return again(); const used = since(r);
      askScore({}, 'Save this sitting', sc => { const now = Date.now(); /* back much later than the paper lasts: the time used is not known */
        S().omDone = [...done(), { id, at: now, secs: used < FULL * 1.25 ? Math.round(Math.min(used, FULL)) : 0, sc, up: now }].slice(-40); S().omRun = { at: now }; GC.save(); GC.sfx('win'); again(); }); }
    else { const d = done().find(x => x.at === +b.dataset.sc); if (d) askScore(d, 'Your marks', sc => { d.sc = sc; d.up = Date.now(); GC.save(); again(); }); } };
  const t = setInterval(() => { const el = $('[data-since]', app), r = run(); if (!el || !r) return clearInterval(t); el.textContent = GC.dur(since(r)); }, 20000); };
GC.omToday = () => done().some(d => GC.day(new Date(d.at)) === GC.day());
GC.omCount = () => done().length;
}
