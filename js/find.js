/* Search: the magnifier in the top bar, "/" or Ctrl/Cmd + K. Finds topics, lesson pages, formula cards and questions.
   The list is built once, on the first search, from the lessons themselves, so new pages and cards are found without any extra work here.
   It stays shut while an exam is on the screen. */
{
const { $, $$, esc } = GC;
/* short forms students type, and the words the lessons use */
const ALSO = { mst: 'minimum spanning tree', bst: 'binary search tree', dp: 'dynamic programming', cfg: 'context free grammar', cfl: 'context free language', pda: 'pushdown', tm: 'turing machine', dfa: 'finite automat', nfa: 'finite automat', sjf: 'shortest job first', srtf: 'shortest remaining', rr: 'round robin', demorgan: 'de morgan', fcfs: 'first come first served', lru: 'least recently used', tlb: 'translation lookaside', fd: 'functional dependenc', pyq: 'previous year', kmap: 'k map', gbn: 'go back n', sr: 'selective repeat', lcs: 'longest common subsequence', os: 'operating systems', cn: 'computer networks', coa: 'computer organisation', dbms: 'databases', toc: 'theory of computation', ll1: 'll(1)', lr0: 'lr(0)', lr1: 'lr(1)', organization: 'organisation', amat: 'average access time|memory hierarchy', emat: 'average access time|note in your pocket', syllogism: 'conclusion', subnet: 'cidr', subnetting: 'cidr', cpm: 'critical path', synchronization: 'synchronisation', normalization: 'normal form', normalisation: 'normal form', paging: 'page table', probability: 'chance', permutation: 'counting', combination: 'counting', aptitude: 'general aptitude' };
/* two words that mean one thing, and words that say nothing about the topic */
const JOIN = [[/ k map(s?) /, ' karnaugh '], [/ subnet mask(s?) /, ' cidr '], [/ time quantum /, ' quantum ']], STOP = /^(the|a|an|of|in|on|is|are|and|for|to|what|how|why|with|formula|question|questions)$/;
const GO = [['practice', 'Practice', 'practice overview scores'], ['focus', 'Study next', 'topics ranked weak plan'], ['harbour', 'The harbour', 'treasure chest coins shop ship sails flag hat finds rewards xp daily jobs exam wording weakest topic'], ['drill', 'Build a set', 'custom practice quiz msq nat previous year questions timed'], ['mistakes', 'Mistake book', 'repair ship damage wrong answers errors'], ['mock', 'Exam hall', 'mock test full paper half paper'], ['pyq', 'Real papers', 'previous year papers pyq official key'], ['history', 'Exam history', 'past exams answers results'], ['revise', 'Quick revision', 'formula cards flashcards'], ['revise-today', 'Today’s ten cards', 'daily revision formula'], ['progress', 'Your progress', 'xp streak ship time leaderboard']];

const ENT = { lt: '<', gt: '>', amp: '&', nbsp: ' ', quot: '"' };
const text = h => String(h ?? '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<(?:sup|sub|b|i|code|span)\b[^>]*>|<\/(?:sup|sub|b|i|code|span)>/g, '').replace(/<[^>]+>/g, ' ').replace(/&(lt|gt|amp|nbsp|quot);/g, (_, e) => ENT[e]).replace(/&#\d+;/g, ' ').replace(/\s+/g, ' ').trim();
const norm = s => ' ' + s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '').replace(/[-–—_/,.;:!?"“”]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';

let IX = null, WORDS;
const build = () => { const L = [];
  const add = (kind, title, body, more) => L.push({ kind, title, body, nt: norm(title), nb: norm(body), ...more });
  for (const s of GC.subjects) { const c = GC.content[s.id]; if (!c) continue;
    add('topic', s.name, s.place + ' ' + s.line, { s, href: '#' + s.id, isle: true });
    for (const t of c.topics) { add('topic', text(t.name), s.name, { s, t, href: '#' + t.id });
      t.cards.forEach((k, i) => add('page', text(k.h), text(k.b), { s, t, i, home: norm(text(t.name)) })); }
    for (const q of [...c.topics.flatMap(GC.topicQs), ...c.bossQs]) { const b = text(q.q) + ' ' + (q.o || []).map(text).join(' '); L.push({ kind: 'q', q, nt: ' ', nb: norm(b) }); } }
  /* a file can fail to load on a weak connection: search then works without the formulas */
  for (const c of Object.values(GC.formula?.all || {})) add('card', c.ask.replace(/[\^_]\{([^{}]*)\}/g, '$1'), GC.formula.plain(c) + ' ' + (c.why || '') + ' ' + c.hook, { c, s: GC.sub(c.sid), home: norm(text(c.t.name)) });
  for (const [k, n, w] of GO) add('go', n, w, { href: '#' + k });
  WORDS = new Map(); for (const e of L) for (const w of (e.nt + e.nb).split(/[^a-z0-9]+/)) if (w.length > 3) WORDS.set(w, (WORDS.get(w) || 0) + 1);
  return IX = L; };

/* every word must be there. A word in the title counts most, and a word must start where the student's word starts */
const rate = (e, W, whole) => { let n = 0;
  for (const alt of W) { let best = 0; for (const w of alt) { const p = ' ' + w + (w.length === 1 ? ' ' : ''); if (e.nt.includes(p + ' ')) best = Math.max(best, 12); else if (e.nt.includes(p) || e.nt.includes('(' + w)) best = Math.max(best, 9); else if (e.nb.includes(p + ' ')) best = Math.max(best, 4); else if (e.nb.includes(p) || e.nb.includes('(' + w)) best = Math.max(best, 3); } if (!best) return 0; n += best; }
  if (W.length > 1 && e.nt.includes(whole)) n += 10; else if (W.length > 1 && e.nb.includes(whole)) n += 4;
  if (e.nt.trim() === whole.trim()) n += 8;
  /* a page or card of the very topic that was typed goes before one that only mentions it */
  if (e.kind !== 'topic' && e.home && W.every(alt => alt.some(w => e.home.includes(' ' + w)))) n += 6 * W.length;
  return n / W.length; };
const words = q => { let s = norm(q); for (const [a, b] of JOIN) s = s.replace(a, b); const L = s.trim().split(' ').filter(Boolean), K = L.filter(w => !STOP.test(w)); return (K.length ? K : L).map(w => ALSO[w] ? [w, ...ALSO[w].split('|')] : [w]); };
/* loose: when no place has every word, the places with most of them */
const search = (q, loose) => { const W = words(q), whole = norm(q).trimEnd(); if (!W.length) return null; const out = { go: [], topic: [], page: [], card: [], q: [] };
  for (const e of IX || build()) { const n = loose ? W.reduce((a, w) => a + rate(e, [w], ' ' + w[0]), 0) : rate(e, W, whole); if (n) out[e.kind].push([n + (e.t?.hot ? .5 : 0), e]); }
  for (const k in out) out[k] = out[k].sort((a, b) => b[0] - a[0]).map(x => x[1]);
  return out; };
/* one slip of the finger: a letter too many, too few, wrong, or two swapped */
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a === b) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2)); };
const meant = q => { let hit = false; const W = norm(q).trim().split(' ').map(w => { if (w.length < 4 || WORDS.has(w)) return w; let best = null, n = 0; for (const [x, k] of WORDS) if (k > n && near(w, x)) { best = x; n = k; } if (best) hit = true; return best || w; }); return hit ? W.join(' ') : null; };

/* the words around the first hit, with the hits marked */
const mark = (s, W) => { const L = W.flat().filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length); return L.length ? esc(s).replace(new RegExp(`(^|[\\s(“"'-])(${L.map(esc).join('|')})`, 'gi'), '$1<mark>$2</mark>') : esc(s); };
const around = (s, W) => { const l = s.toLowerCase(); let at = -1; for (const w of W.flat()) { const m = l.search(new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); if (m >= 0 && (at < 0 || m < at)) at = m; }
  const from = at > 60 ? s.indexOf(' ', at - 45) + 1 : 0, cut = s.slice(from, from + 130); return (from ? '… ' : '') + mark(cut.length < 130 ? cut : cut.replace(/\s\S*$/, ''), W) + (from + 130 < s.length ? ' …' : ''); };

let box, last = '';
const TRY = ['Belady', 'B+ tree', 'Bayes', 'pumping lemma', 'normal form', 'critical path'];
const draw = () => { const el = $('.fi-out', box), q = $('input', box).value; last = q;
  if (norm(q).trim().length < 2) { el.innerHTML = `<p class="fi-tip">Look up a word from your notes, a formula, or a whole topic.</p><p class="fi-try">${TRY.map(t => `<button type="button" class="chip" data-try="${t}">${t}</button>`).join('')}</p>`; return; }
  let R = search(q), used = q, said = ''; const empty = r => !Object.values(r).some(x => x.length);
  if (empty(R)) { const m = meant(q); if (m) { const r = search(m); if (!empty(r)) { R = r; used = m; said = `<p class="fi-tip">Nothing for “${esc(q)}”. Showing <b>${esc(m)}</b>.</p>`; } } }
  if (empty(R) && words(q).length > 1) { R = search(q, true); if (!empty(R)) { R.q = []; said = '<p class="fi-tip">No place has all of these words. These have some of them.</p>'; } }
  if (empty(R)) { el.innerHTML = `<p class="fi-tip">Nothing for “${esc(q)}”. Try one word of it, or another name for it.</p>`; return; }
  const W = words(used), dot = s => `<i class="fi-dot" style="background:${s.col}"></i>`, sec = (h, x) => x ? `<h3>${h}</h3><ul>${x}</ul>` : '';
  const n = R.q.length;
  el.innerHTML = said
    + sec('Topics', [...R.topic.slice(0, 4).map(e => `<li><a href="${e.href}">${dot(e.s)}<span><b>${mark(e.title, W)}</b><small>${e.isle ? 'The whole island: ' + esc(e.s.place) : esc(e.s.name)}</small></span></a></li>`), ...R.go.slice(0, 2).map(e => `<li><a href="${e.href}"><i class="fi-dot go"></i><span><b>${mark(e.title, W)}</b><small>Page</small></span></a></li>`)].join(''))
    + sec('Formulas', R.card.slice(0, 4).map(e => `<li><a href="#revise-${e.c.t.id}">${dot(e.s)}<span><small>${mark(e.title, W)}</small><b class="fi-f">${GC.formula.txt(e.c.f).replace(/[«»]/g, '')}</b><small>${esc(e.c.t.name)}</small></span></a></li>`).join(''))
    + sec('Lesson pages', R.page.slice(0, 7).map(e => `<li><a href="#${e.t.id}" data-page="${e.i}">${dot(e.s)}<span><b>${mark(e.title, W)}</b><small class="fi-bit">${around(e.body, W)}</small><small>${esc(e.t.name)}, ${esc(e.s.name)}</small></span></a></li>`).join(''))
    + (n ? `<div class="fi-q"><p><b>${n} question${n > 1 ? 's' : ''}</b> mention${n > 1 ? '' : 's'} this${R.q.some(e => e.q.d === 'pyq') ? `, ${R.q.filter(e => e.q.d === 'pyq').length} from past papers` : ''}.</p><button type="button" class="btn sm hot" data-drill>${n > 10 ? 'Practise 10 of them' : n > 1 ? 'Practise them' : 'Try it'}</button></div>` : '');
  box._q = { ids: R.q.map(e => e.q.id), name: used.trim() }; };

const solo = () => document.body.dataset.solo === '1';
GC.openFind = () => { if (solo() || document.querySelector('dialog[open]')) return;
  if (!box) { box = document.createElement('dialog'); box.className = 'gc-find'; box.setAttribute('aria-label', 'Search');
    box.innerHTML = `<form class="fi" method="dialog"><div class="fi-top"><svg viewBox="0 0 24 24" width="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg><input type="search" aria-label="Search lessons, formulas and questions" placeholder="Search lessons, formulas, questions" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="button" class="linky" data-x>Close</button></div><div class="fi-out" aria-live="polite"></div></form>`;
    document.body.append(box); let wait = 0; const input = $('input', box);
    input.oninput = () => { clearTimeout(wait); wait = setTimeout(draw, 90); };
    $('form', box).onsubmit = e => { e.preventDefault(); clearTimeout(wait); if (last !== input.value) draw(); $('.fi-out a, .fi-out [data-drill]', box)?.click(); };
    box.onclick = e => { if (e.target === box || e.target.closest('[data-x]')) return box.close(); const b = e.target.closest('button,a'); if (!b) return;
      if (b.dataset.try) { input.value = b.dataset.try; draw(); input.focus(); }
      else if ('drill' in b.dataset) { const { ids, name } = box._q; box.close(); GC.startSet(GC.freshFirst(ids.map(GC.qById)).slice(0, 10), `Questions about “${name}”`); }
      else if (b.matches('a')) { if (b.dataset.page) { GC._page = [b.getAttribute('href').slice(1), +b.dataset.page]; if (location.hash === b.getAttribute('href')) dispatchEvent(new HashChangeEvent('hashchange')); } box.close(); } };
    /* arrow keys walk through the results */
    box.onkeydown = e => { if (!/^Arrow(Up|Down)$/.test(e.key)) return; const L = [input, ...$$('.fi-out a, .fi-out button', box)], i = L.indexOf(document.activeElement), n = L[Math.max(0, Math.min(L.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; e.preventDefault(); n.focus(); }; }
  box.showModal(); const i = $('input', box); i.value = last; i.focus(); i.select(); draw(); };
addEventListener('keydown', e => { const typing = e.target.closest?.('input,textarea,select,[contenteditable]'); if ((e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k')) { if (solo()) return; e.preventDefault(); GC.openFind(); } });
GC._find = q => { const r = search(q); return { ...Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.slice(0, 3).map(e => e.title || e.q.id)])), n: r.q.length, meant: meant(q) }; };
}
