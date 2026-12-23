/* Practice (#practice): one place for Study next, the mistake book, the exam hall and the real papers.
   The overview shows where each one stands and the one thing to do there; the tabs move between them. */
{
const { esc } = GC, S = () => GC.state();
const TABS = [['practice', 'Overview'], ['focus', 'Study next'], ['drill', 'Build a set'], ['mistakes', 'Mistake book'], ['mock', 'Exam hall'], ['pyq', 'Real papers'], ['history', 'Exam history']];

/* the tabs at the top of every practice page */
GC.practiceTabs = on => { const due = GC.missDue().length;
  return `<nav class="pr-tabs" aria-label="Practice"><ul>${TABS.map(([k, name]) => `<li><a href="#${k}"${k === on ? ' aria-current="page"' : ''}>${name}${k === 'mistakes' && due ? ` <b class="pr-count" aria-label="${due} due">${due}</b>` : ''}</a></li>`).join('')}</ul></nav>`; };

const ago = t => { const n = Math.round((Date.now() - t) / 864e5); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
const short = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const ic = d => `<span class="pr-ic" aria-hidden="true"><svg viewBox="0 0 32 32" width="30">${d}</svg></span>`;
const ICON = {
  focus: ic('<circle cx="16" cy="16" r="12" fill="#fff" stroke="currentColor" stroke-width="3"/><path d="M16 7l4 9-4 9-4-9z" fill="#E23B1E"/><circle cx="16" cy="16" r="2" fill="currentColor"/>'),
  mist: ic('<path d="M6 6h14l6 6v14H6z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M11 14l8 8M19 14l-8 8" stroke="#E23B1E" stroke-width="3" stroke-linecap="round"/>'),
  mock: ic('<rect x="6" y="4" width="20" height="25" rx="2" fill="#fff" stroke="currentColor" stroke-width="3"/><path d="M11 11h10M11 16h10M11 21h6" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/>'),
  pyq: ic('<rect x="6" y="4" width="20" height="25" rx="2" fill="#fff" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="22" r="5" fill="#FFC72C" stroke="currentColor" stroke-width="2"/><path d="M11 10h10M11 15h7" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/>') };

/* every paper you have sat, oldest first: mock papers and real ones, as a share of their marks */
const papers = () => [...(S().mocks || []).filter(m => m.at && m.tot).map(m => ({ at: m.at, pct: m.sc / m.tot, sc: m.sc, tot: m.tot, kind: m.full ? 'Full paper' : 'Half paper', real: false })),
  ...(S().pyqDone || []).filter(d => d.at).map(d => ({ at: d.at, pct: d.sc / 100, sc: d.sc, tot: 100, kind: (GC.pyqs.find(p => p.id === d.id) || {}).name || 'Real paper', real: true }))].sort((a, b) => a.at - b.at);

const chart = () => { const L = papers().slice(-12); if (!L.length) return `<p class="pr-empty">Sit your first paper and its score appears here, so you can watch the trend from one paper to the next.</p>`;
  const r = x => Math.round(x * 100) / 100, last = L[L.length - 1], prev = L[L.length - 2];
  const line = prev ? (last.pct > prev.pct + .005 ? `Up from ${Math.round(prev.pct * 100)}% to ${Math.round(last.pct * 100)}% on your last paper.` : last.pct < prev.pct - .005 ? `${Math.round(last.pct * 100)}% on your last paper, down from ${Math.round(prev.pct * 100)}%. One paper is one day: look at the line, not the dot.` : 'The same score as the paper before.') : 'One paper so far. The next one starts the line.';
  return `<p class="pr-trend">${line}</p><ol class="pr-chart" aria-label="Your last ${L.length} paper scores, as a percentage of their marks">${L.map(p => `<li class="${p.real ? 'real' : ''}" style="--h:${Math.max(2, Math.round(p.pct * 100))}%"><span class="pr-v">${Math.round(p.pct * 100)}%</span><i></i><small>${esc(p.kind.replace('GATE ', ''))}<br>${short(p.at)}</small><span class="vh">${esc(p.kind)}, ${short(p.at)}: ${r(p.sc)} of ${p.tot} marks</span></li>`).join('')}</ol>
    <p class="pr-key"><span><i></i>Exam hall</span><span class="real"><i></i>Real papers</span></p>`; };

GC.practicePage = app => { GC.missSeed(); const st = S(), F = GC.focus().sort((a, b) => b.gain - a.gain).slice(0, 3), due = GC.missDue().length, all = Object.keys(st.miss).filter(GC.qById).length, beat = Object.keys(st.beat).length;
  /* where the waiting questions come from, the three biggest first */
  const from = {}; for (const id of Object.keys(st.miss)) { const w = GC.qById(id) && GC.qHome(id); if (w) (from[w.s.id] ??= { s: w.s, n: 0 }).n++; } const most = Object.values(from).sort((a, b) => b.n - a.n).slice(0, 3);
  const mocks = (st.mocks || []).filter(m => m.at), lastMock = mocks[mocks.length - 1], run = st.mockRun;
  const D = st.pyqDone || [], sat = new Set(D.map(d => d.id)), next = GC.pyqs.find(p => !sat.has(p.id)), best = D.length ? Math.max(...D.map(d => d.sc)) : null, prun = st.pyqRun && GC.pyqs.find(p => p.id === st.pyqRun.id);
  app.innerHTML = `<section class="quest-top pr-top"><div class="wrap">${GC.practiceTabs('practice')}<h1>Practice</h1><p class="lead">Find what to study next, win back the questions you got wrong, and sit papers the way the real exam runs.</p></div></section>
  <section class="quest pr-hub"><div class="wrap">
    <h2 class="pr-h">What to study</h2>
    <div class="pr-grid">
      <article class="pr-card">${ICON.focus}<h3>Study next</h3><p class="pr-what">The topics that can still win you the most marks.</p>
        <ol class="pr-top3">${F.map(f => `<li><a href="#${f.t.id}"><b>${esc(f.t.name)}</b><span>${esc(f.s.name)}</span></a></li>`).join('')}</ol>
        <div class="pr-act"><a class="btn sm" href="#focus">See every topic ranked</a></div></article>
      <article class="pr-card">${ICON.mist}<h3>Mistake book</h3><p class="pr-what">Every wrong answer comes back after 1, 3 and 7 days until you beat it.</p>
        <div class="pr-nums"><p><b>${due}</b><span>back today</span></p><p><b>${all - due}</b><span>waiting</span></p><p><b>${beat}</b><span>beaten</span></p></div>${most.length ? `<ul class="pr-most">${most.map(m => `<li><a href="#mistakes"><b>${esc(m.s.name)}</b><span>${m.n} question${m.n > 1 ? 's' : ''}</span></a></li>`).join('')}</ul>` : ''}
        <div class="pr-act">${due ? `<a class="btn sm hot" href="#mistakes-go">Try the ${due === 1 ? 'one' : due} due now</a>` : `<p class="pr-note">${all ? 'Nothing is due today.' : 'Empty so far. A wrong answer anywhere lands here.'}</p>`}<a class="btn sm" href="#mistakes">Open the book</a></div></article>
    </div>
    ${GC.drillCard()}
    <h2 class="pr-h">Sit a paper</h2>
    <div class="pr-grid">
      <article class="pr-card">${ICON.mock}<h3>Exam hall</h3><p class="pr-what">A full or half paper built like GATE CS, with minus marks and a calculator.</p>
        <p class="pr-stat">${run ? `<b>A paper is waiting.</b> The clock stopped when you left it.` : lastMock ? `Last paper: <b>${Math.round(lastMock.sc * 100) / 100} of ${lastMock.tot}</b>, ${ago(lastMock.at)}. ${mocks.length} sat in all.` : 'No paper sat yet.'}</p>
        <div class="pr-act">${run ? '<a class="btn sm hot" href="#mock-go">Go back to your paper</a>' : '<a class="btn sm hot" href="#mock">Choose a paper</a>'}</div></article>
      <article class="pr-card">${ICON.pyq}<h3>Real papers</h3><p class="pr-what">The actual GATE CS papers from ${GC.pyqs[GC.pyqs.length - 1].year} to ${GC.pyqs[0].year}, marked with the official keys.</p>
        <p class="pr-stat"><b>${sat.size} of ${GC.pyqs.length}</b> sat${best != null ? `. Best score <b>${Math.round(best * 100) / 100} of 100</b>` : ''}.</p>
        <div class="pr-act">${prun ? `<a class="btn sm hot" href="#pyq-${prun.id}">Go back to ${esc(prun.name)}</a>` : next ? `<a class="btn sm hot" href="#pyq-${next.id}">Sit ${esc(next.name)}</a>` : ''}<a class="btn sm" href="#pyq">All real papers</a><a class="btn sm" href="#pyq">GATE ${GC.omocks.year} mock test</a></div></article>
    </div>
    <h2 class="pr-h">Your paper scores</h2>
    <div class="pr-card pr-scores">${chart()}</div>
    <p class="pr-hist"><a class="btn sm" href="#history">See every exam and its answers</a></p>
  </div></section>`; };
}
