/* Quick revision: flip cards, fill the gap, match race, formula sheet. The cards live in js/cards/.
   Every card climbs through five boxes. The higher the box, the longer it may rest before it comes back. */
{
const { $, $$, esc } = GC, S = () => GC.state();
const COL = { pds: '#A84A06', algo: '#17613A', coa: '#5E2216', os: '#4A1430', cn: '#12456F', db: '#124B42', cd: '#4A2F66', toc: '#7A1F46', dm: '#3A5E1C', em: '#5E3F8D', dl: '#3B5AA8', ga: '#7E2468' };
GC.cardCol = COL;
const NAMES = { mu: 'μ', sigma: 'σ', L: 'λ', alpha: 'α', Tc: 'T_{c}', Tm: 'T_{m}', Tt: 'T_{t}', Tp: 'T_{p}', m1: 'm_{1}', m2: 'm_{2}', clkQ: 'clock to Q' };

/* every card as an object: { id, sid, topic, q, f, hook, wrong, live, say } */
const ALL = {}, BY = {};
for (const [sid, L] of Object.entries(GC.decks)) BY[sid] = L.map(([k, q, f, hook, wrong, live, say]) => { const id = sid + '-' + k, t = GC.content[sid].topics.find(t => t.id === id.split('.')[0]); const [ask, why] = GC.ask[id] || []; return ALL[id] = { id, sid, t, q, f, hook, wrong, live, say, ask: ask || q, why }; });
const decks = () => [...GC.subjects].sort((a, b) => b.avg - a.avg);

/* ---- the little formula language ---- */
const small = s => { let p; do { p = s; s = s.replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>'); } while (s !== p); return s.replace(/%\{([^{}]*?)\/\/([^{}]*)\}/g, '<span class="rv-frac"><span>$1</span><i> over </i><span>$2</span></span>'); };
const gapOf = c => c.f.match(/«(.*)»/)[1];
const txt = s => small(esc(s).replace(/-&gt;/g, '-&gt;'));
const full = c => txt(c.f).replace('«', '<b class="rv-key">').replace('»', '</b>');
const blank = (c, fill) => txt(c.f).replace(/«.*»/, fill ? `<b class="rv-hole done">${txt(gapOf(c))}</b>` : '<b class="rv-hole"><i>missing piece</i>?</b>');
const bigQ = c => `<p class="rv-big${c.ask.length > 64 ? ' long' : ''}">${txt(c.ask)}</p>`, why = c => c.why ? `<p class="rv-why">${txt(c.why)}</p>` : '';
const tip = c => c.f.startsWith('«') && c.f.endsWith('»') ? `<p class="rv-tip">One of these: ${GC.shuffle([gapOf(c), ...c.wrong]).map(w => `<b>${txt(w)}</b>`).join('')}</p>` : `<p class="rv-f rv-tip">${blank(c)}</p>`;
const plain = c => c.f.replace(/[«»]/g, '').replace(/[\^_%]?\{|\}/g, '').replace('//', ' / ');
GC.formula = { small, txt, plain, all: ALL, by: BY };

/* ---- what to show next ---- */
const rec = id => S().rev[id], today = GC.dayN;
const isDue = c => { const r = rec(c.id); return r && r.d <= today(); }, known = L => L.filter(c => (rec(c.id) || {}).b > 0).length, power = L => L.reduce((a, c) => a + Math.min(3, (rec(c.id) || {}).b || 0), 0) / (3 * L.length) * 100;
const seenToday = () => Object.values(S().rev).filter(r => r.a === today()).length, dueAll = () => Object.values(ALL).filter(isDue);
const pickTen = L => { const due = GC.shuffle(L.filter(isDue)).sort((a, b) => rec(a.id).d - rec(b.id).d), fresh = L.filter(c => !rec(c.id)), rest = GC.shuffle(L.filter(c => rec(c.id) && !isDue(c))).sort((a, b) => rec(a.id).d - rec(b.id).d); return [...due, ...fresh, ...rest].slice(0, 10); };
/* the daily mix: first what is due, then new cards, one subject after the other, started subjects first */
const mix = () => { const due = dueAll().sort((a, b) => rec(a.id).d - rec(b.id).d).slice(0, 10), begun = s => BY[s.id].some(c => rec(c.id) || S().cards[c.t.id + ':0']), order = [...decks().filter(begun), ...decks().filter(s => !begun(s))], out = [...due];
  for (let r = 0; out.length < 10 && r < 60; r++) for (const s of order) { const c = BY[s.id].filter(c => !rec(c.id))[r]; if (c && out.length < 10) out.push(c); }
  return out.length < 10 ? [...out, ...GC.shuffle(Object.values(ALL).filter(c => !out.includes(c))).slice(0, 10 - out.length)] : out; };
const gapText = n => n <= 0 ? 'later today' : n === 1 ? 'tomorrow' : `in ${n} days`;
const nextBox = id => { const r = rec(id); return r && r.b && r.d > today() ? r.d - today() : GC.REST[Math.min(5, ((r && r.b) || 0) + 1)]; };

/* ---- try your own numbers ---- */
const lab = k => small(NAMES[k] || k.replace(/_/g, ' '));
const tryBox = c => !c.live ? '' : `<details class="rv-try"><summary>Try it with numbers</summary><div>${Object.entries(c.live).map(([k, [a, b, v, show]]) => `<label><span>${lab(k)}</span><input type="range" data-v="${k}" min="${a}" max="${b}" value="${v}"><output>${show ? show(v) : v.toLocaleString('en-IN')}</output></label>`).join('')}<p class="rv-say"></p></div></details>`;
const tryOn = (el, c) => { if (!$('.rv-try', el)) return; const run = () => { const v = {}; for (const i of $$('.rv-try input', el)) { const s = c.live[i.dataset.v][3]; v[i.dataset.v] = +i.value; i.nextElementSibling.textContent = s ? s(+i.value) : (+i.value).toLocaleString('en-IN'); } $('.rv-say', el).innerHTML = small(c.say(v)); }; $('.rv-try', el).oninput = run; run(); };
const lesson = c => `<a class="rv-from" href="#${c.t.id}">Lesson: ${esc(c.t.name)}</a>`;

/* ---- one round: a list of { c, k } where k is flip or gap ---- */
let keyOn = null;
addEventListener('keydown', e => { if (keyOn && /^#revise/.test(location.hash) && !$('dialog[open]') && !e.target.closest('input,summary')) keyOn(e); });
const round = (el, items, o) => {
  const L = items.map(x => ({ ...x })), N = L.length; let i = 0, open = false, picked = null, opts = null, combo = 0;
  const pips = () => `<div class="rv-pips" role="img" aria-label="Card ${Math.min(i + 1, L.length)} of ${L.length}">${L.map((x, k) => `<i class="${k < i ? (x.ok ? 'ok' : 'no') : k === i ? 'now' : ''}"></i>`).join('')}</div>`;
  const top = () => `${pips()}<p class="rt-togo">${togo()}</p>`;
  /* the two piles beside the card, as a card lies at the moment: known, or once more. Each pile is as high as it has cards */
  const piles = () => { const at = new Map(); L.slice(0, i).forEach(x => at.set(x.c, x.ok)); at.delete(L[i]?.c); const V = [...at.values()], ok = V.filter(Boolean).length;
    const pile = (n, k, name) => `<div class="rt-pile ${k}"><svg viewBox="0 0 150 176" aria-hidden="true"><rect class="rt-slot" x="26" y="34" width="98" height="132" rx="12"/>${Array.from({ length: Math.min(n, 12) }, (_, j) => `<rect x="26" y="${34 - j * 2.6}" width="98" height="132" rx="12" transform="rotate(${(j * 5 + 2) % 7 - 3} 75 100)"/>`).join('')}<text x="75" y="${(n ? 112 - Math.min(n - 1, 11) * 2.6 : 112).toFixed(1)}">${n || ''}</text></svg><b>${name}</b></div>`;
    return pile(V.length - ok, 'no', 'Once more') + pile(ok, 'ok', 'Known') + `<p class="vh">${ok} known, ${V.length - ok} once more</p>`; };
  const togo = () => { const ok = new Set(L.slice(0, i).filter(x => x.ok).map(x => x.c)).size; return N - ok === 1 ? 'The last one' : `${N - ok} to go`; };
  /* the end of a round: what to look at again, and three ways on. This deck lies at the left, the next one that needs you at the right */
  const end = () => { keyOn = null; const miss = [...new Set(L.filter(x => x.ok === false).map(x => x.c))], first = N - miss.length; GC.revDone(`${first} of ${N} at once`); if (first >= N * .7) { GC.confetti(first === N ? 130 : 60); GC.sfx('win'); }
    const nx = nextDeck(o.sub?.id), B = o.sub && BY[o.sub.id];
    el.innerHTML = `<div class="rv-end">${o.sub ? `<div class="rt-side"><p>This deck</p>${deckPic(o.sub.id)}<span class="dk-tag"><b>${esc(o.sub.short)}</b><span>${known(B)} of ${B.length} known</span></span></div>` : ''}
      <div class="rt-result"><h2>${first === N ? `All ${N} at once. Wonderful!` : first >= N * .7 ? `${first} of ${N} at once. Good!` : `${first} of ${N} at once`}</h2><p>${o.daily ? 'That was your ten for today. Come back tomorrow, and the cards you need most will be on top.' : first >= N * .7 ? 'Cards you know will rest for some days. The others come back sooner.' : 'Every round makes them stick better. The ones you missed come back soon.'}</p>${miss.length ? `<h3>Look at ${miss.length > 1 ? 'these' : 'this one'} once more</h3><ul class="rv-miss rolls">${miss.map(c => `<li><span>${txt(c.q)}</span><span class="rv-f">${full(c)}</span></li>`).join('')}</ul>` : ''}
      <div class="row"><button class="btn" data-go="more">Ten more</button>${o.daily ? '' : `<button class="btn ghost" data-go="${o.race ? 'race' : 'gap'}">${o.race ? 'Race the clock' : 'Fill the gaps'}</button>`}<a class="btn ghost" href="#revise">All decks</a></div></div>
      ${nx ? `<a class="rt-side dk-thing" href="#revise-${nx.s.id}"><p>Next deck</p>${deckPic(nx.s.id)}<span class="dk-tag"><b>${esc(nx.s.short)}</b><span>${nx.d ? `${nx.d} to repeat today` : `${nx.u} new cards`}</span></span></a>` : ''}</div>`; o.hud && o.hud(); GC.watchPanes(el); $('.rt-result .btn', el).focus({ preventScroll: true }); };
  const judge = ok => { const x = L[i]; x.ok = ok; GC.rev(x.c.id, ok); o.hud && o.hud(); combo = ok ? combo + 1 : 0; if (!ok && (x.n || 0) < 2) L.splice(Math.min(L.length, i + 4), 0, { c: x.c, k: x.k, n: (x.n || 0) + 1 }); };
  /* the answer makes a card longer: move just far enough to show its end, never past its top */
  const show = () => { const c = $('.rv-card,.rv-sheet', el), a = $('.rv-ask', el), p = $('.rv-sheet .rolls', el); if (!c || !a) return; if (p && p.scrollHeight > p.clientHeight + 2 && innerWidth > 999) return p.scrollTo({ top: Math.min(p.scrollHeight, $('.rv-opts', p).offsetTop - p.offsetTop), behavior: GC.calm ? 'auto' : 'smooth' }); const r = c.getBoundingClientRect(), y = Math.min(r.bottom - a.getBoundingClientRect().top + 14, r.top - (GC.phone() ? 66 : 80)); if (y > 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
  const go = () => { i++; open = false; picked = opts = null; if (i >= L.length) return end(); draw(true); const y = el.getBoundingClientRect().top - (GC.phone() ? 66 : 80); if (y < 0) scrollBy(0, y); };
  const answer = ok => { GC.sfx(ok ? 'ok' : 'no'); judge(ok); const card = $('.rv-card', el); if (GC.calm || !card) return go(); card.style.transform = ''; card.classList.add(ok ? 'off-r' : 'off-l'); $$('button', el).forEach(b => b.disabled = true); setTimeout(go, 210); };
  const turn = () => { if (open) return; open = true; GC.sfx('tap'); const card = $('.rv-card', el); card.classList.add('open'); $('.rv-a', card).inert = false; $('.rv-q', card).setAttribute('aria-hidden', 'true'); $('.rv-ask', el).innerHTML = ask(); $('.rv-ask .btn:last-child', el).focus({ preventScroll: true }); show(); };
  const hint = () => { const h = $('.rv-help', el); if (h && !open) { GC.sfx('tap'); h.innerHTML = tip(L[i].c); $('[data-turn]', el).focus({ preventScroll: true }); } };
  const ask = () => { const c = L[i].c; return open ? `<button class="btn ghost" data-no>Not yet<small>again in this round</small>${GC.key('←')}</button><button class="btn" data-yes>I knew it<small>next time ${gapText(nextBox(c.id))}</small>${GC.key('→')}</button>` : `<button class="btn big" data-turn>Turn the card${GC.key('Space')}</button>`; };
  const draw = focus => { const { c, k } = L[i], sub = GC.sub(c.sid);
    if (k === 'flip') { el.innerHTML = `<div class="rt-play">${top()}<div class="rv-stage left${Math.min(3, L.length - i)}"><div class="rv-card" style="--c:${COL[c.sid]}"><div class="rv-in"><div class="rv-q"><p class="rv-t">${esc(o.daily ? sub.name : c.t.name)}</p>${bigQ(c)}<div class="rv-help"><button type="button" data-hint>Give me a hint${GC.key('H')}</button></div></div><div class="rv-a" inert><div class="rv-read rolls"><p class="rv-t">${txt(c.q)}</p><p class="rv-f">${full(c)}</p><p class="rv-hook">${txt(c.hook)}</p>${why(c)}${tryBox(c)}${lesson(c)}</div></div></div></div></div><div class="rv-ask row">${ask()}</div>${piles()}</div>`; swipe($('.rv-card', el)); if (focus) $('[data-turn]', el).focus({ preventScroll: true }); }
    else { opts ??= GC.shuffle([gapOf(c), ...c.wrong]); const ok = picked != null && opts[picked] === gapOf(c);
      el.innerHTML = `<div class="rt-play">${top()}<div class="rv-stage left${Math.min(3, L.length - i)}"><div class="rv-sheet ${picked == null ? '' : ok ? 'ok' : 'no'}" style="--c:${COL[c.sid]}"><div class="rv-read rolls">${picked == null ? `<p class="rv-t">${esc(o.daily ? sub.name : c.t.name)}</p>` : lesson(c)}${bigQ(c)}<p class="rv-f">${blank(c, picked != null)}</p><div class="rv-opts" role="group" aria-label="Which piece is missing?">${opts.map((w, n) => `<button data-n="${n}" ${picked != null ? 'disabled' : ''} class="${picked == null ? '' : w === gapOf(c) ? 'ok' : n === picked ? 'no' : ''}">${txt(w)}</button>`).join('')}</div><div aria-live="polite">${picked == null ? '' : `<p class="rv-hook"><b>${ok ? combo > 2 ? `Right, ${combo} in a row!` : 'Right!' : 'Not this one.'}</b> ${txt(c.hook)}</p>${why(c)}${tryBox(c)}`}</div></div></div></div><div class="rv-ask row">${picked == null ? '<p class="rv-keys">Keys: 1 to 4 choose a piece</p>' : `<button class="btn big" data-next>${i === L.length - 1 ? 'Finish' : 'Next'}</button>`}</div>${piles()}</div>`; if (focus && picked != null) $('[data-next]', el).focus({ preventScroll: true }); }
    tryOn(el, c); GC.watchPanes(el); };
  const choose = n => { picked = n; const ok = opts[n] === gapOf(L[i].c); GC.sfx(ok ? 'ok' : 'no'); judge(ok); if (combo === 5) GC.confetti(40); draw(true); show(); };
  /* drag the turned card to the right or to the left */
  const swipe = card => { let x0 = null, y0, dx = 0, drag = false;
    card.onpointerdown = e => { if (e.target.closest('input,a,button,summary,.rv-try') || e.button) return; x0 = e.clientX; y0 = e.clientY; dx = 0; drag = false; };
    card.onpointermove = e => { if (x0 == null || !open) return; dx = e.clientX - x0; if (!drag && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - y0)) { drag = true; try { card.setPointerCapture(e.pointerId); } catch (x) {} } if (drag) { card.style.transition = 'none'; card.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`; card.dataset.lean = dx > 50 ? 'r' : dx < -50 ? 'l' : ''; } };
    const up = e => { if (x0 == null) return; x0 = null; card.style.transition = ''; if (!open) { if (e.type === 'pointerup') turn(); return; } if (drag && e.type === 'pointerup' && Math.abs(dx) > 90) return answer(dx > 0); card.style.transform = ''; card.dataset.lean = ''; };
    card.onpointerup = up; card.onpointercancel = up; };
  el.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if ('hint' in d) hint(); else if ('turn' in d) turn(); else if ('yes' in d) answer(true); else if ('no' in d) answer(false); else if ('next' in d) { GC.sfx('tap'); go(); } else if ('n' in d) choose(+d.n); else if (d.go) { GC.sfx('tap'); o.go(d.go); } };
  keyOn = e => { const x = L[i]; if (!x || e.ctrlKey || e.metaKey || e.altKey) return; const wait = $('.off-r,.off-l', el); if (wait) return;
    if (x.k === 'flip') { if ((e.key === ' ' || e.key === 'Enter') && !open) { e.preventDefault(); turn(); } else if (e.key === 'h') hint(); else if (open && e.key === 'ArrowRight') answer(true); else if (open && e.key === 'ArrowLeft') answer(false); }
    else if (picked == null && /^[1-4]$/.test(e.key)) choose(+e.key - 1); else if (picked != null && e.key === 'ArrowRight') go(); };
  draw();
};

/* ---- match race: six names, six formulas, one clock ---- */
const racers = L => { const n = {}; for (const c of L) n[plain(c)] = (n[plain(c)] || 0) + 1; return L.filter(c => n[plain(c)] === 1 && plain(c).length <= 24 && c.q.replace(/[\^_]?\{|\}/g, '').length <= 46); };
let clock;
const race = (el, L, sid, o) => {
  clearInterval(clock); keyOn = null; const set = GC.shuffle(racers(L)).slice(0, 6), right = GC.shuffle(set), won = new Set(); let a = null, b = null, t0 = 0, fine = 0, over = 0; const time = () => (over || (t0 ? (Date.now() - t0) / 1000 : 0) + fine), best = () => S().match[sid];
  const draw = bad => { el.innerHTML = `<div class="rv-race"><div class="rv-clock"><p><b id="rv-t">${time().toFixed(1)}</b> seconds</p><p>${best() ? `Your best: <b>${best().toFixed(1)}</b>` : 'No best time yet'}</p></div><p class="rv-say2" aria-live="polite">${over ? o.line : bad ? 'These two do not belong together. Plus 3 seconds.' : won.size ? `${won.size} of ${set.length} pairs found` : 'Tap a name, then its formula. The clock starts with your first tap.'}</p><div class="rv-pairs"><div>${set.map((c, n) => `<button data-a="${n}" aria-pressed="${a === n}" ${won.has(c) || over ? 'disabled' : ''} class="${won.has(c) ? 'ok' : bad && bad[0] === n ? 'no' : ''}">${txt(c.q)}</button>`).join('')}</div><div>${right.map((c, n) => `<button data-b="${n}" aria-pressed="${b === n}" ${won.has(c) || over ? 'disabled' : ''} class="rv-f ${won.has(c) ? 'ok' : bad && bad[1] === n ? 'no' : ''}">${txt(c.f.replace(/[«»]/g, ''))}</button>`).join('')}</div></div><div class="row">${over ? '<button class="btn" data-again>Race again</button><a class="btn ghost" href="#revise">All decks</a>' : ''}</div></div>`; };
  const tick = () => { const t = $('#rv-t'); if (!t) return clearInterval(clock); t.textContent = time().toFixed(1); };
  el.onclick = e => { const x = e.target.closest('button'); if (!x || x.disabled) return; if ('again' in x.dataset) { GC.sfx('tap'); return race(el, L, sid, o); }
    if (!t0) { t0 = Date.now(); clock = setInterval(tick, 100); } if (x.dataset.a) a = a === +x.dataset.a ? null : +x.dataset.a; else b = b === +x.dataset.b ? null : +x.dataset.b;
    let bad = null; if (a != null && b != null) { if (set[a] === right[b]) { won.add(set[a]); GC.sfx('ok'); } else { bad = [a, b]; fine += 3; GC.sfx('no'); } a = b = null; } else GC.sfx('tap');
    if (won.size === set.length) { over = time(); clearInterval(clock); const old = best(), rec = !old || over < old; if (rec) { S().match[sid] = Math.round(over * 10) / 10; GC.save(); GC.confetti(90); } GC.sfx('win'); o.line = `<b>${over.toFixed(1)} seconds.</b> ${rec ? old ? `New best, ${(old - over).toFixed(1)} faster than before!` : 'That is your first best time. Can you beat it?' : `${(over - old).toFixed(1)} seconds behind your best.`}`; o.hud && o.hud(); }
    const f = document.activeElement?.dataset, key = f && (f.a != null ? `[data-a="${f.a}"]` : f.b != null ? `[data-b="${f.b}"]` : ''); draw(bad); (over ? $('[data-again]', el) : key ? $(key + ':not(:disabled)', el) : null)?.focus({ preventScroll: true }); };
  draw(); };

/* ---- everything on one page, the key pieces covered until you tap them ---- */
const sheetPage = (el, L, sub) => { keyOn = null; const T = [...new Set(L.map(c => c.t))]; let all = false;
  el.innerHTML = `<div class="rt-paper"><div class="rv-tools row"><button class="btn sm hot" data-all>Show all answers</button><button class="btn sm" data-print>${GC.two('Print this page', 'Print')}</button><p class="small">Tap a yellow field to see what is under it.</p></div><div class="rt-parts rolls"><div class="rt-cols">${T.map(t => `<section class="rv-part"><h3>${esc(t.name)}</h3><dl>${L.filter(c => c.t === t).map(c => `<div><dt>${txt(c.q)}</dt><dd class="rv-f">${txt(c.f).replace('«', '<button class="rv-cover" aria-label="Show the hidden piece"><span>').replace('»', '</span></button>')}</dd></div>`).join('')}</dl></section>`).join('')}</div></div></div>`; GC.watchPanes(el);
  const show = (b, on) => { b.classList.toggle('seen', on); on ? b.removeAttribute('aria-label') : b.setAttribute('aria-label', 'Show the hidden piece'); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('rv-cover')) { GC.sfx('tap'); show(b, !b.classList.contains('seen')); } else if ('all' in b.dataset) { all = !all; $$('.rv-cover', el).forEach(x => show(x, all)); b.textContent = all ? 'Cover all answers' : 'Show all answers'; GC.sfx('tap'); } else if ('print' in b.dataset) print(); }; };

/* ---- pages ---- */
/* the way back to the table with the twelve decks, or from the cards of one topic to its whole deck */
const back = (href, to) => `<a class="back rt-back" href="${href}"><svg viewBox="0 0 64 44" aria-hidden="true"><g stroke="#14284B" stroke-width="3" stroke-linejoin="round"><rect x="19" y="8" width="25" height="34" rx="5" fill="#FFC72C" transform="rotate(-20 31 44)"/><rect x="19" y="6" width="25" height="34" rx="5" fill="#9ADBF0"/><rect x="19" y="8" width="25" height="34" rx="5" fill="#fff" transform="rotate(20 32 44)"/></g></svg><b><span class="vh">Back to </span>${to}</b></a>`;
/* the deck that needs you most: cards to repeat first, then one you have begun, then the most new cards */
const nextDeck = not => GC.subjects.filter(s => s.id !== not).map(s => { const L = BY[s.id]; return { s, d: L.filter(isDue).length, u: L.length - known(L), on: L.some(c => rec(c.id)) }; }).filter(x => x.d || x.u).sort((a, b) => b.d - a.d || b.on - a.on || b.s.avg - a.s.avg)[0];
const MODES = [['flip', 'Flip cards', 'Think, peek, be honest'], ['gap', 'Fill the gap', 'Find the missing piece'], ['race', 'Match race', 'Pairs against the clock'], ['sheet', 'Formula sheet', 'All on one page']];
const deckPage = (app, sub, t) => {
  const L = t ? BY[sub.id].filter(c => c.t === t) : BY[sub.id], modes = racers(L).length >= 6 ? MODES : MODES.filter(m => m[0] !== 'race'); let mode = modes.some(m => m[0] === S().revMode) ? S().revMode : 'flip';
  const name = t ? t.name : sub.name;
  app.innerHTML = `<section class="revise rt"><header class="rv-head" style="--c:${COL[sub.id]}"><div class="wrap">${t ? back('#revise-' + sub.id, 'Whole deck') : back('#revise', 'All decks')}<div class="rt-name"><h1${name.length > 24 ? ' class="long"' : ''}>${esc(name)}</h1><div class="rv-know"><span class="meter"><i></i></span><span id="rv-n"></span></div></div><div class="rv-modes" role="tablist" aria-label="Ways to revise" style="--n:${modes.length}">${modes.map(m => `<button role="tab" data-m="${m[0]}"><b>${m[1]}</b><span>${m[2]}</span></button>`).join('')}</div></div></header><div class="rt-table"><div class="wrap rv-body" id="rv-body"></div></div></section>`;
  const hud = () => { const due = L.filter(isDue).length; $('.rv-know i', app).style.width = power(L) + '%'; $('#rv-n').textContent = `${known(L)} of ${L.length} known${due ? `, ${due} to repeat today` : ''}`; };
  const start = m => { mode = m; S().revMode = m; GC.save(); clearInterval(clock); $$('.rv-modes button', app).forEach(b => { b.setAttribute('aria-selected', b.dataset.m === m); b.tabIndex = b.dataset.m === m ? 0 : -1; }); const old = $('#rv-body'), el = old.cloneNode(false); old.replaceWith(el); hud();
    if (m === 'race') race(el, L, t ? t.id : sub.id, { hud }); else if (m === 'sheet') sheetPage(el, L, sub); else round(el, pickTen(L).map(c => ({ c, k: m })), { hud, sub, race: racers(L).length >= 6, go: x => { start(x === 'more' ? m : x === 'race' && racers(L).length < 6 ? 'gap' : x); scrollTo(0, 0); } }); };
  const tabs = $('.rv-modes', app); tabs.onclick = e => { const b = e.target.closest('button'); if (b) { GC.sfx('tap'); start(b.dataset.m); } };
  tabs.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const n = modes.findIndex(m => m[0] === mode); start(modes[(n + d + modes.length) % modes.length][0]); $('[aria-selected=true]', tabs).focus(); };
  start(mode);
};
const dailyPage = app => { app.innerHTML = `<section class="revise rt"><header class="rv-head rv-day"><div class="wrap">${back('#revise', 'All decks')}<div class="rt-name"><h1>Today’s ten</h1><p>A mix from all subjects. What you are about to forget comes first.</p></div></div></header><div class="rt-table"><div class="wrap rv-body" id="rv-body"></div></div></section>`;
  const begin = () => { const el = $('#rv-body').cloneNode(false); $('#rv-body').replaceWith(el); round(el, mix().map((c, n) => ({ c, k: (rec(c.id) || {}).b > 0 || n % 3 === 2 ? 'gap' : 'flip' })), { daily: true, go: () => { begin(); scrollTo(0, 0); } }); }; begin(); };
const teaser = L => { const p = pickTen(L).filter(c => plain(c).length < 40); return p[0] || L[0]; };
/* the card table: twelve decks, today's ten, and one card of the deck you point at. The top card of a deck shows its island */
const deckPic = id => `<svg viewBox="0 0 130 132" aria-hidden="true"><ellipse cx="65" cy="126" rx="46" ry="5" fill="#000" opacity=".22"/><g stroke="#14284B" stroke-width="3.500"><rect class="rvx-b1" x="23" y="10" width="84" height="112" rx="9" fill="#FFE08A"/><rect class="rvx-b2" x="23" y="10" width="84" height="112" rx="9" fill="#FFF6DF"/><g class="rvx-b3"><rect x="23" y="10" width="84" height="112" rx="9" fill="${COL[id]}"/><rect x="30" y="17" width="70" height="98" rx="5" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="2"/><g stroke="none"><ellipse cx="65" cy="93" rx="32" ry="9" fill="#FFE1A0"/><g transform="translate(65 92) scale(.6)">${GC.landmark(id)}</g></g></g></g></svg>`;
const hub = app => { const n = seenToday(), due = dueAll().length, total = Object.values(ALL), D = decks(), N = D.map(s => { const L = BY[s.id]; return { s, L, d: L.filter(isDue).length, k: known(L), last: Math.max(0, ...L.map(c => (rec(c.id) || {}).a || 0)) }; }), k = known(total);
  app.innerHTML = `<section class="quest-top pr-top rvx-top"><div class="wrap"><h1>Quick revision</h1><p class="lead">${k ? `You know ${k} of ${total.length} cards.` : `${total.length} short cards with every formula that matters.`} <span>A card you know rests for some days, then comes back just before you forget it.</span></p></div></section>
  <section class="dk rvx"><div class="wrap dk-one"><ul class="dk-scene">${N.map(x => `<li><a class="dk-thing" href="#revise-${x.s.id}" aria-label="${esc(x.s.name)}: ${x.k} of ${x.L.length} cards known${x.d ? `, ${x.d} to repeat today` : ''}">${deckPic(x.s.id)}<span class="dk-tag"><b>${esc(x.s.short)}</b><i class="rvx-m"><i style="width:${power(x.L)}%"></i></i>${x.d ? `<em>${x.d} today</em>` : ''}</span></a></li>`).join('')}</ul>
    <div class="rvx-side"><section class="rvx-day"><h2>${n >= 10 ? 'Today’s ten are done' : 'Today’s ten'}</h2><p>${n >= 10 ? `${n} cards seen. ${due ? `${due} more to repeat.` : 'Come back tomorrow.'}` : due ? `${due} to repeat. About two minutes.` : 'Ten cards, about two minutes.'}</p><div class="dk-act"><a class="btn" href="#revise-today">${n >= 10 ? 'Ten more' : 'Start today’s ten'}${GC.key('Enter')}</a></div></section><section class="dk-card rvx-deck" aria-label="A card from this deck"></section></div></div></section>`;
  const el = $('.rvx-deck', app), A = $$('.dk-thing', app); let on = -1, at = 0, set = [];
  const deal = () => { const c = set[at % set.length], b = $('.rvx-flip', el); b.className = 'rvx-flip'; b.innerHTML = `<span class="rvx-in"><span class="rvx-q"><span class="rvx-t${c.ask.length > 64 ? ' long' : ''}">${txt(c.ask)}</span><span class="rvx-turn">Turn it over</span></span><span class="rvx-a" aria-hidden="true"><span class="rv-f">${full(c)}</span><span class="rvx-hook">${txt(c.hook)}</span></span></span>`; };
  const show = i => { if (i === on) return; on = i; at = 0; const x = N[i], P = pickTen(x.L), easy = P.filter(c => plain(c).length < 40 && c.ask.length < 88 && c.hook.length < 88); set = easy.length ? easy : P;
    el.style.setProperty('--c', COL[x.s.id]); el.innerHTML = `<h2>${esc(x.s.short)}</h2><button class="rvx-flip"></button><p class="rvx-n">${x.k ? `You know ${x.k} of ${x.L.length}` : `${x.L.length} cards`}${x.d ? `, ${x.d} to repeat today` : ''}</p><div class="dk-act"><a class="btn sm" href="#revise-${x.s.id}">Open the deck</a><button class="btn sm ghost" data-next>Another card</button></div>`; deal(); A.forEach((a, m) => a.classList.toggle('on', m === i)); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; GC.sfx('tap'); if ('next' in b.dataset) { at++; deal(); return; } const o = b.classList.toggle('open'); $('.rvx-q', b).setAttribute('aria-hidden', o); $('.rvx-a', b).setAttribute('aria-hidden', !o); };
  const first = N.reduce((b, x, i) => x.d > N[b].d || (x.d === N[b].d && x.last > N[b].last) ? i : b, 0); GC.pointAt(A, show); show(first); };

GC.revisePage = (app, h) => { clearInterval(clock); keyOn = null; const r = h.slice(7), [sid] = r.split('-'); if (r === 'today') return dailyPage(app); const sub = GC.sub(sid); if (!sub || !BY[sid]) return hub(app); deckPage(app, sub, GC.content[sid].topics.find(t => t.id === r)); };
GC.leaveRevise = () => { clearInterval(clock); keyOn = null; GC.revDone && GC.revDone('Cards learnt'); };

/* ---- doors to this section from other pages ---- */
/* one card on the home page. The answer takes the place of the choices, so nothing around it moves */
GC.quickOne = el => { if (!el) return; const c = teaser(GC.shuffle(mix()).filter(c => c.ask.length < 110)), opts = GC.shuffle([gapOf(c), ...c.wrong]); el.style.setProperty('--c', COL[c.sid]);
  const draw = (p, focus) => { const ok = opts[p] === gapOf(c); el.innerHTML = `<h2>Two minutes?</h2><p class="hmx-k">${esc(GC.sub(c.sid).name)}</p><div class="hmx-b" tabindex="-1" aria-live="polite"><div class="hmx-i rolls">${bigQ(c)}<p class="rv-f">${blank(c, p != null)}</p>${p == null ? `<div class="rv-opts">${opts.map((w, n) => `<button data-n="${n}">${txt(w)}</button>`).join('')}</div>` : `<div class="hmx-a ${ok ? 'ok' : 'no'}"><p><b>${ok ? 'Right!' : `Not ${txt(opts[p])}.`}</b> ${txt(c.hook)}</p>${why(c)}</div>`}</div></div>
    <div class="hmx-go">${p == null ? '' : '<button class="btn sm" data-more>Another one</button>'}<a class="btn sm${p == null ? '' : ' ghost'}" href="#revise-today">${p == null ? 'Start today’s ten' : 'Today’s ten'}</a></div>`; GC.watchPanes(el); if (focus) $('.hmx-b', el).focus({ preventScroll: true }); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('more' in b.dataset) { GC.sfx('tap'); GC.quickOne(el); return $('.hmx-b', el).focus({ preventScroll: true }); }
    const p = +b.dataset.n, ok = opts[p] === gapOf(c); GC.sfx(ok ? 'ok' : 'no'); GC.rev(c.id, ok); GC.revDone('Card learnt'); draw(p, true); }; draw(null); };
GC.deckTile = sub => { const L = BY[sub.id], d = L.filter(isDue).length, k = known(L); return `<a class="yd-tile yd-deck" style="--c:${COL[sub.id]}" href="#revise-${sub.id}"><svg viewBox="0 0 64 52" aria-hidden="true"><g stroke="#14284B" stroke-width="3" stroke-linejoin="round"><rect x="8" y="9" width="28" height="38" rx="5" fill="#FFC72C" transform="rotate(-14 22 28)"/><rect x="19" y="6" width="28" height="38" rx="5" fill="#9ADBF0"/><rect x="29" y="9" width="28" height="38" rx="5" fill="#fff" transform="rotate(12 43 28)"/></g></svg><b>Formula cards</b><span>${d ? `${d} to repeat` : k ? `${k} of ${L.length} known` : `${L.length} cards`}</span></a>`; };
GC.reviseTopic = t => { const n = BY[t.id.split('-')[0]].filter(c => c.t === t).length; return `<a class="btn ghost" href="#revise-${t.id}">Revise its ${n} cards</a>`; };
GC.dueCount = () => dueAll().length;
}
