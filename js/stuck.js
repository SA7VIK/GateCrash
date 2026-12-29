/* Stuck on a question: help in three steps, instead of a blind guess.
   1. The lesson page that explains it. Free.
   2. A clue: one wrong option crossed out with its reason, or the first step of the working. The question then pays half its XP and comes back later.
   3. The solution. It costs a heart, or nothing once you have worked on the question for a fair time (GATE gives 108 seconds a mark; after a wrong
      answer a third of that is enough). The question goes to the mistake book and counts only when it is solved on a later day.
   Hearts: five every day. One comes back for three right answers in a row without help, or for a question solved again out of the mistake book.
   So nobody is ever locked out: hearts save time, and work replaces hearts. */
{
const { $ } = GC, S = () => GC.state(), MAX = 5;

/* ---------- hearts: state.hp = { d: day, u: used today, e: earned back today } ---------- */
const hp = () => { const h = S().hp, d = GC.dayN(); return h && h.d === d ? h : (S().hp = { d, u: 0, e: 0 }); };
GC.hearts = () => { const h = S().hp; return h && h.d === GC.dayN() ? Math.max(0, Math.min(MAX, MAX - h.u + h.e)) : MAX; };
GC.heartBack = () => { if (GC.hearts() >= MAX) return; hp().e++; GC.save(); GC.toast('+1 heart', `You have ${GC.hearts()} of ${MAX} now`); };
const heart = (full, w = 22) => `<svg class="ht${full ? '' : ' off'}" viewBox="0 0 24 22" width="${w}" aria-hidden="true"><path d="M12 20.300C4.800 15.300 1.800 11.500 1.800 7.500 1.800 4.200 4.300 1.900 7.100 1.900c2 0 3.800 1.100 4.900 2.900 1.100-1.800 2.900-2.900 4.900-2.900 2.800 0 5.300 2.300 5.300 5.600 0 4-3 7.800-10.200 12.800z" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round"/></svg>`;
GC.heartRow = () => { const n = GC.hearts(); return `<span class="ht-row" role="img" aria-label="${n} of ${MAX} hearts left today">${Array.from({ length: MAX }, (_, i) => heart(i < n)).join('')}</span>`; };

/* ---------- the working clock: seconds with this question open and unsolved ---------- */
const work = {}; let missed = {};
const mmss = s => `${s / 60 | 0}:${String(Math.ceil(s % 60)).padStart(2, '0')}`;
/* seconds until the solution is free */
GC.freeIn = q => Math.max(0, Math.round(GC.PACE * q.m / (missed[q.id] ? 3 : 1)) - (work[q.id] || 0));
GC.missedNow = q => { missed[q.id] = 1; };
const cost = q => { const s = GC.freeIn(q); return !s ? '<b class="hp-free">free</b>' : GC.hearts() ? `<span class="hp-1">${heart(true, 20)}<span>1</span><span class="vh"> heart</span></span>` : `<span class="hp-1">in ${mmss(s)}</span>`; };
const left = q => { const s = GC.freeIn(q); return !s ? 'You have worked on it for a fair time, so it costs nothing.' : GC.hearts() ? `Or keep working: it is free in <b>${mmss(s)}</b>.` : `No hearts left today. Keep working, and it opens in <b>${mmss(s)}</b>.`; };
const canShow = q => !GC.freeIn(q) || GC.hearts() > 0;
setInterval(() => { if (document.hidden) return; const f = document.querySelector('.qz-f[data-q]'); if (!f) return; const q = GC.qById(f.dataset.q); if (!q) return; work[q.id] = (work[q.id] || 0) + 1;
  f.querySelectorAll('[data-cost]').forEach(x => { const h = cost(q); if (x._h !== h) { x._h = h; x.innerHTML = h; } }); f.querySelectorAll('[data-left]').forEach(x => { x.innerHTML = left(q); }); f.querySelectorAll('[data-show]').forEach(x => { x.disabled = !canShow(q); }); }, 1000);
/* only for checks */ GC._work = work; GC._clearWork = () => { for (const k in work) delete work[k]; missed = {}; };

/* open the solution: takes a heart if it is not free yet. false = not possible now */
GC.reveal = (q, wrong) => { if (!canShow(q)) return false; if (GC.freeIn(q)) hp().u++;
  const s = S(), n = GC.dayN(), r = s.q[q.id]; if (r) r.s = n; else s.q[q.id] = { ok: false, first: false, n: 0, s: n };
  if (!wrong || !s.miss[q.id]) GC.missAdd(q.id, 's'); GC.jobTried(q.id); GC.save(); GC.hud && GC.hud(); return true; };

/* ---------- clues ---------- */
GC.clues = {}; /* js/clue.js: number questions whose working starts with the answer, or lists it */
const ENT = { lt: '<', gt: '>', amp: '&', nbsp: ' ', quot: '"', '#39': "'" };
const plain = h => String(h ?? '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<\/(p|li|tr|div|h\d|td|th)>|<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&(lt|gt|amp|nbsp|quot|#39);/g, (_, e) => ENT[e]).replace(/\s+/g, ' ').trim();
/* the numbers in a text: 1,000 and 10 000 are one number, "3, 5" are two */
const nums = s => [...plain(s).replace(/(\d)[, ](?=\d{3}(?!\d))/g, (m, a, o, t) => (t.slice(0, o + 1).match(/\d+$/) || [''])[0].length < 4 ? a : m).matchAll(/(?<![\d.])\d+(?:\.\d+)?/g)].map(m => +m[0]);
const says = (s, a) => nums(s).includes(Math.abs(+a));
const SENT = /(?<=[.!?](?:<\/\w+>)?)\s+(?=(?:<\w+>)?[A-Z0-9(‘“"'∀∃¬⌈⌊|Σπσρλ−½⅓])/;
/* the first step of the working, if it does not give the answer away */
const step = q => { const s = q.e.replace(/^\s*(<p[^>]*>|<ul[^>]*>|<ol[^>]*>|<li[^>]*>)+/, '').split(/<\/p>|<\/li>|<ul|<ol|<div|<table|<br/)[0].trim().split(SENT); let f = s[0];
  if (s.length > 2 && plain(f).length < 30 && !says(f + ' ' + s[1], q.a)) f += ' ' + s[1];
  const t = plain(f); return says(f, q.a) || t.length < 12 || t.length >= plain(q.e).length - 2 ? null : f.replace(/:$/, '.'); };
/* gives { html, off } : off = the option to cross out. tried = options that were already wrong */
GC.clue = (q, tried = []) => {
  /* exam wording: the first help is to say what is asked */
  if (q.d === 'formal') return q.p ? { html: `<b>In plain words.</b> ${q.p}` } : null;
  if (q.t === 'nat') { const c = GC.clues[q.id] || step(q); return c ? { html: `<b>Start here.</b> ${c}` } : null; }
  const N = GC.notes[q.id] || [], A = [].concat(q.a), W = q.o.map((_, i) => i).filter(i => !A.includes(i) && !tried.includes(i));
  if (!W.length || (q.t === 'mcq' && q.o.length - tried.length <= 2)) return null;
  /* a reason that names the right option is left out */
  const tells = i => q.t === 'mcq' && (' ' + plain(N[i]) + ' ').replace(/[.,:;]/g, ' ').includes(' ' + plain(q.o[q.a]) + ' '), len = i => N[i] && !tells(i) ? plain(N[i]).length : 0;
  const k = W.reduce((a, b) => len(b) > len(a) ? b : a), L = 'ABCDEFGH'[k];
  return { off: k, html: `<b>It is not ${L}.</b> ${len(k) ? N[k] : ''}`.trim() }; };

/* ---------- the lesson page that fits a question: the words they share, rare words first ---------- */
const STOP = new Set('the a an of in on is are and for to what how why with it its this that these those be by at as or if then so than from which one two has have can may must not no all each every you your they them there their was were will would does do did when where who after before into out up down only also more most many much same other some any number answer first second last new use used uses true false choose apply following given find'.split(' '));
const words = s => plain(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, '').split(/[^a-z0-9+*#]+/).filter(w => w.length > 1 && !/^\d+$/.test(w) && !STOP.has(w)).map(w => w.length > 4 ? w.replace(/ies$/, 'y').replace(/sses$/, 'ss').replace(/([^s])s$/, '$1').replace(/(ing|ed)$/, '') : w);
GC.pagesFor = q => { const w = GC.qHome(q.id); if (!w) return []; const T = w.t ? [w.t] : GC.content[w.s.id].topics;
  const C = T.flatMap(t => t.cards.map((k, i) => ({ t, i, h: words(k.h), b: words(k.b) }))), df = {}, qw = {};
  C.forEach(c => new Set([...c.h, ...c.b]).forEach(x => { df[x] = (df[x] || 0) + 1; }));
  for (const x of words(q.q + ' ' + (q.o || []).join(' '))) qw[x] = (qw[x] || 0) + 1; for (const x of words(q.e + ' ' + (GC.notes[q.id] || []).join(' '))) qw[x] = (qw[x] || 0) + .7;
  C.forEach(c => { const tf = {}; c.b.forEach(x => { tf[x] = (tf[x] || 0) + 1; }); c.h.forEach(x => { tf[x] = (tf[x] || 0) + 3; }); c.n = 0; for (const x in qw) if (tf[x]) { const idf = Math.log(1 + C.length / df[x]) - .6; if (idf > 0) c.n += Math.min(3, Math.sqrt(qw[x])) * idf * tf[x] / (tf[x] + 1.2 * (.4 + .6 * (c.b.length + 6) / 60)); } });
  C.sort((a, b) => b.n - a.n); return C[0].n > C[1]?.n * 1.7 ? C.slice(0, 1) : C.slice(0, 2); };
/* one lesson page over the question, so nothing typed is lost */
GC.peek = (t, i) => { const k = t.cards[i], d = GC.dialog(`<p class="small">${t.name}, page ${i + 1} of ${t.cards.length}</p><h2>${k.h}</h2><div class="words">${k.b}</div><div class="pic">${k.toy || k.film ? '<div class="toy"></div>' : k.fig || ''}</div>`, 'Back to the question'); d.classList.add('peek');
  if (k.toy) GC.start(t.id.split('-')[0], 'toys', k.toy, $('.toy', d)); else if (k.film) GC.film($('.toy', d), k.film); };

/* ---------- the panel. r = what has happened on this question: { clue, wrong } ---------- */
GC.stuckBtn = () => `<button class="btn ghost" type="button" data-stuck>I’m stuck</button>`;
GC.showBtn = (q, key) => `<button class="btn${key ? '' : ' ghost'}" type="button" data-show ${canShow(q) ? '' : 'disabled'}><span>Show me why <span data-cost>${cost(q)}</span></span>${key || ''}</button>`;
GC.stuckPanel = (q, r) => { const P = GC.pagesFor(q), c = r.clue || !r.last && GC.clue(q, r.tried);
  return `<div class="hp" tabindex="-1">${r.wrong ? `<h3 class="hp-h">Not quite</h3><p>${r.last ? 'That was the second try. See how it works before you go on.' : 'Read the question once more. What did you assume?'}</p>` : '<h3 class="hp-h">Stuck? Take one step at a time</h3>'}
    <ol class="hp-steps">
      <li>${P.map(p => `<button type="button" class="hp-b" data-peek="${p.t.id}:${p.i}"><b>${p.t.cards[p.i].h}</b><span>Lesson page, free to read</span></button>`).join('')}</li>
      ${c ? `<li>${r.clue ? `<p class="hp-clue">${c.html}</p>` : `<button type="button" class="hp-b" data-clue><b>${q.d === 'formal' ? 'Say it in plain words' : q.t === 'nat' ? 'Show the first step' : 'Cross out a wrong option'}</b><span>A clue, for half the XP</span></button>`}</li>` : ''}
      ${r.wrong ? '' : `<li><button type="button" class="hp-b" data-show ${canShow(q) ? '' : 'disabled'}><b>Show the solution <span data-cost>${cost(q)}</span></b><span data-left>${left(q)}</span></button><p class="hp-t">It comes back tomorrow, and counts once you solve it yourself.</p></li>`}
    </ol>
    ${r.clue || r.wrong ? '' : `<p class="hp-foot">${GC.heartRow()} <span>Five hearts a day. Win one back with three right in a row, or by solving a question from your mistake book.</span></p>`}</div>`; };
}
