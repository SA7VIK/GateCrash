/* Mastery: a week after an island's exam is won, a trial of ten questions from memory opens. Eight right earns the island's gold star,
   200 XP, and one sailor from that island joins your crew. Gold stars, not XP, lead to the two honours past the last ship. */
{
const { $, esc } = GC, S = () => GC.state(), K = '#14284B', W = '#fff';
const WAIT = 7, AGAIN = 3, PASS = 8, LEN = 10, STARXP = 200;
const F = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${W}" ${F}/><circle cx="${x + r * .25}" cy="${y + r * .1}" r="${r * .45}" fill="${K}"/>`;
const smile = (x, y, w = 6) => `<path d="M${x - w} ${y}q${w} ${w * .8} ${w * 2} 0" fill="none" ${F}/>`;

/* one sailor per island, drawn as a head in a -40..40 box, facing the viewer */
GC.crew = {
  pds: { name: 'Pinch', kind: 'crab', job: 'rigs the sails and never drops a crate', art: `<path d="M-30-8q-10-10-2-18l6 6 4-8q10 8-2 20z" fill="#E23B1E" ${F}/><path d="M30-8q10-10 2-18l-6 6-4-8q-10 8 2 20z" fill="#E23B1E" ${F}/><path d="M-20 18l-10 8M-16 22l-6 10M20 18l10 8M16 22l6 10" ${F}/><ellipse cy="10" rx="22" ry="15" fill="#E23B1E" ${F}/><path d="M-6-2l-3-14M6-2l3-14" ${F}/>${eye(-9, -18, 5)}${eye(9, -18, 5)}${smile(0, 12, 6)}<path d="M-14 4h4M10 4h4" stroke="#FF8A6B" stroke-width="4" stroke-linecap="round"/>` },
  algo: { name: 'Dash', kind: 'hare', job: 'keeps the lookout and knows the shortest way', art: `<path d="M-14-4q-10-30-2-36 8 4 6 34zM14-4q10-30 2-36-8 4-6 34z" fill="#F2E6D8" ${F}/><path d="M-11-10q-5-18-1-24M11-10q5-18 1-24" stroke="#F3A6B5" stroke-width="4" stroke-linecap="round" fill="none"/><ellipse cy="12" rx="19" ry="18" fill="#F2E6D8" ${F}/><path d="M-19 4h38" stroke="#E23B1E" stroke-width="7"/>${eye(-8, 4, 6)}${eye(8, 4, 6)}<path d="M-3 16l3 3 3-3z" fill="#F3A6B5" ${F}/>${smile(0, 22, 5)}` },
  dm: { name: 'Woolly', kind: 'sheep', job: 'counts everything twice, just to be sure', art: `<path d="M-24-2q-10-8-2-16-4-12 10-14 6-10 16-4 10-6 16 4 14 2 10 14 8 8-2 16z" fill="${W}" ${F}/><path d="M-20 2l-12-4 4 10zM20 2l12-4-4 10z" fill="${K}" ${F}/><path d="M-14 0q-2 30 14 30t14-30q-2-6-14-6t-14 6z" fill="${K}"/><path d="M-10-14q10-8 20 0" fill="none" stroke="#E8E8EE" stroke-width="3"/><circle cx="-6" cy="8" r="3.6" fill="${W}"/><circle cx="6" cy="8" r="3.6" fill="${W}"/><circle cx="-5.400" cy="8.500" r="1.600" fill="${K}"/><circle cx="6.600" cy="8.500" r="1.600" fill="${K}"/><path d="M-4 19q4 3 8 0" fill="none" stroke="${W}" stroke-width="2.4" stroke-linecap="round"/>` },
  toc: { name: 'Beep', kind: 'robot', job: 'answers only yes or no, and is always right', art: `<path d="M0-16v-12" ${F}/><circle cy="-30" r="5" fill="#E23B1E" ${F}/><rect x="-22" y="-16" width="44" height="36" rx="9" fill="#FFD98A" ${F}/><path d="M14-16h1q7 0 7 9v18q0 9-7 9h-1z" fill="#E0A63C"/><rect x="-22" y="-16" width="44" height="36" rx="9" fill="none" ${F}/>${eye(-9, 0, 6)}${eye(9, 0, 6)}<rect x="-8" y="12" width="16" height="4" rx="2" fill="${K}"/><path d="M-12 20v8h24v-8" fill="#E8B04A" ${F}/>` },
  cd: { name: 'Ember', kind: 'dragon', job: 'translates every shout into a quiet word', art: `<path d="M-14-14l-6-14 12 8zM14-14l6-14-12 8z" fill="#FFC72C" ${F}/><ellipse cy="2" rx="20" ry="18" fill="#5FAF5A" ${F}/><ellipse cy="12" rx="13" ry="8" fill="#9AD27E" ${F}/><circle cx="-4" cy="11" r="1.600" fill="${K}"/><circle cx="4" cy="11" r="1.600" fill="${K}"/>${eye(-8, -4, 5)}${eye(8, -4, 5)}<path d="M-24 20l6-6 6 6 6-6 6 6 6-6 6 6 6-6 6 6v12h-48z" fill="${W}" ${F}/>` },
  dl: { name: 'Wick', kind: 'cat', job: 'lights the lanterns when the sun goes down', art: `<circle cx="27" cy="12" r="12" fill="#FFE27A" opacity=".55"/><path d="M-18-6l-4-22 14 10zM18-6l4-22-14 10z" fill="#F0A04B" ${F}/><ellipse cy="6" rx="20" ry="18" fill="#F0A04B" ${F}/><path d="M-4-12v6M4-12v6M0-12v8" stroke="#C26A1F" stroke-width="3" stroke-linecap="round"/>${eye(-8, 2, 5)}${eye(8, 2, 5)}<path d="M-2 11h4l-2 3z" fill="#E23B1E" ${F}/><path d="M-6 16q6 4 12 0M-24 10h-10M-24 15l-9 3M24 10h3" fill="none" ${F}/><rect x="22" y="6" width="10" height="13" rx="2" fill="#FFE27A" ${F}/><path d="M21 6h12M27 6v-5" ${F}/>` },
  coa: { name: 'Cog', kind: 'beaver', job: 'keeps the engine room running on time', art: `<circle cx="-16" cy="-6" r="6" fill="#8A5A34" ${F}/><circle cx="16" cy="-6" r="6" fill="#8A5A34" ${F}/><ellipse cy="8" rx="20" ry="19" fill="#A66A3C" ${F}/><path d="M-20-6q0-20 20-20t20 20z" fill="#FFC72C" ${F}/><path d="M-26-6h52" ${F}/><ellipse cy="15" rx="11" ry="8" fill="#D9A066" ${F}/>${eye(-8, 2, 4.500)}${eye(8, 2, 4.500)}<ellipse cy="11" rx="4" ry="3" fill="${K}"/><path d="M-4 18h8v7h-8z" fill="${W}" ${F}/><path d="M0 18v7" stroke="${K}" stroke-width="2"/>` },
  os: { name: 'Pip', kind: 'penguin', job: 'finds every guest a cabin, and nobody waits forever', art: `<ellipse cy="8" rx="21" ry="22" fill="#1E2A4A" ${F}/><path d="M-14 12q0-14 14-14t14 14q0 16-14 16t-14-16z" fill="${W}"/>${eye(-7, 6, 4.500)}${eye(7, 6, 4.500)}<path d="M-5 13l5 6 5-6z" fill="#F58A1F" ${F}/><path d="M-12-12l2-12h20l2 12z" fill="#E23B1E" ${F}/><path d="M-11-17h22" stroke="#FFC72C" stroke-width="4"/>` },
  db: { name: 'Inky', kind: 'bookworm', job: 'knows which shelf every book belongs on', art: `<path d="M-30 30h36l2-12h-36z" fill="#2E9C86" ${F}/><path d="M-26 22h30" stroke="#FFF6DF" stroke-width="3"/><circle cx="-14" cy="14" r="8" fill="#8CC152" ${F}/><circle cx="-2" cy="8" r="9" fill="#8CC152" ${F}/><circle cx="8" cy="-4" r="16" fill="#9CD15F" ${F}/><circle cx="2" cy="-6" r="6" fill="${W}" ${F}/><circle cx="16" cy="-6" r="6" fill="${W}" ${F}/><path d="M8-6h2" ${F}/><circle cx="3" cy="-6" r="2.200" fill="${K}"/><circle cx="17" cy="-6" r="2.200" fill="${K}"/>${smile(9, 4, 4)}<path d="M4-20l-4-8M12-20l4-8" ${F}/>` },
  ga: { name: 'Haggle', kind: 'parrot', job: 'checks every sum before you pay', art: `<path d="M-20-10q0-22 20-22t20 22q-10 6-20 6t-20-6z" fill="#B8409C" ${F}/><circle cy="-22" r="4" fill="#FFC72C" ${F}/><ellipse cy="8" rx="18" ry="18" fill="#E23B1E" ${F}/>${eye(-7, 2, 4.500)}${eye(7, 2, 4.500)}<path d="M-6 10q6-4 12 0q2 10-6 16q-2-8-6-16z" fill="#FFC72C" ${F}/><path d="M-16 10q-12 8-6 22 10-4 10-18zM16 10q12 8 6 22-10-4-10-18z" fill="#12805C" ${F}/>` },
  cn: { name: 'Gulp', kind: 'pelican', job: 'carries the post and sends it again if it gets lost', art: `<path d="M-22 32q-4-24 8-34 14 4 14 34z" fill="${W}" ${F}/><circle cx="-10" cy="-12" r="15" fill="${W}" ${F}/>${eye(-12, -16, 4.500)}<path d="M2-12q16 22 32-2-6 26-22 22q-8-2-10-20z" fill="#FFC072" ${F}/><path d="M0-18l34 6-34 6z" fill="#F58A1F" ${F}/><rect x="11" y="-1" width="13" height="9" rx="1" fill="#FFF6DF" ${F}/><path d="M11-1l6.500 5 6.500-5" fill="none" stroke="${K}" stroke-width="2"/>` },
  em: { name: 'Hoot', kind: 'owl', job: 'reads the stars and the odds', art: `<path d="M-18-12l-4-16 12 8zM18-12l4-16-12 8z" fill="#7A57AE" ${F}/><ellipse cy="6" rx="22" ry="22" fill="#9A78C9" ${F}/><ellipse cy="16" rx="12" ry="10" fill="#EDE4F7"/><circle cx="-9" cy="0" r="9" fill="#FFE27A" ${F}/><circle cx="9" cy="0" r="9" fill="#FFE27A" ${F}/><circle cx="-8" cy="1" r="4" fill="${K}"/><circle cx="10" cy="1" r="4" fill="${K}"/><circle cx="-7" cy="-1" r="1.400" fill="${W}"/><circle cx="11" cy="-1" r="1.400" fill="${W}"/><path d="M-3 8l3 6 3-6z" fill="#F58A1F" ${F}/><path d="M26-24l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#FFC72C"/>` }
};
const tint = (hex, a = .28) => { const n = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return '#' + n.map(v => Math.round(255 - (255 - v) * a).toString(16).padStart(2, '0')).join(''); };
/* a round portrait. on: recruited, otherwise a dark shape waiting */
GC.crewPic = (id, size = 84, on = true) => { const c = GC.crew[id], s = GC.sub(id); if (!c || !s) return '';
  return `<svg class="crewpic${on ? '' : ' off'}" viewBox="-42 -42 84 84" width="${size}" height="${size}" ${on ? `role="img" aria-label="${c.name} the ${c.kind}"` : 'aria-hidden="true"'}><circle r="39" fill="${on ? tint(s.col) : '#C9D3DE'}" stroke="${K}" stroke-width="3"/><g transform="translate(0 4) scale(.88)"${on ? '' : ' class="shade"'}>${c.art}</g></svg>`; };
/* just the head, for standing on the deck of the boat */
GC.crewHead = (id, x, y, k) => GC.crew[id] ? `<g transform="translate(${x} ${y}) scale(${k})">${GC.crew[id].art}</g>` : '';

/* ---------- the rules ---------- */
const dn = ts => { const d = new Date(ts); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
const when = n => { const d = new Date(); d.setDate(d.getDate() + (n - GC.dayN())); return n - GC.dayN() === 1 ? 'tomorrow' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' }); };
const M = () => S().mastery || (S().mastery = {});
GC.gold = id => !!(S().mastery?.[id]?.gold);
GC.golds = () => GC.subjects.filter(s => GC.gold(s.id)).length;
GC.crewIds = () => GC.subjects.filter(s => GC.gold(s.id)).map(s => s.id).sort((a, b) => M()[a].gold - M()[b].gold);
/* state: none (exam not won), wait (opens on a day), open, gold */
GC.trialState = id => { const b = S().boss[id], m = M()[id] || {}; if (m.gold) return { k: 'gold', m }; if (!b?.won) return { k: 'none', m };
  const from = Math.max(b.at ? dn(b.at) + WAIT : 0, m.last != null ? m.last + AGAIN : 0); return from > GC.dayN() ? { k: 'wait', from, m } : { k: 'open', m }; };
GC.trialsOpen = () => GC.subjects.filter(s => GC.content[s.id] && GC.trialState(s.id).k === 'open');
GC.starXP = () => GC.golds() * STARXP;

/* honours past the last ship, counted in gold stars */
GC.honours = [{ n: 6, name: 'Admiral of the Fleet' }, { n: 12, name: 'Gatekeeper' }];
GC.title = () => { const g = GC.golds(); let t = null; for (const h of GC.honours) if (g >= h.n) t = h.name; return t || GC.ranks[GC.rank()].name; };

/* ---------- the block on each island page ---------- */
GC.trialTile = sub => { const st = GC.trialState(sub.id), m = st.m; if (!GC.crew[sub.id]) return '';
  return `<button class="yd-tile yd-trial ${st.k}" type="button" data-trial>${GC.crewPic(sub.id, 52, st.k === 'gold')}<b>${st.k === 'gold' ? 'Gold star' : 'Mastery trial'}</b><span>${{ gold: `Best trial ${m.best} of ${LEN}`, open: 'Open now', none: 'Still locked' }[st.k] || `Opens ${when(st.from)}`}</span></button>`; };
/* what the trial is, and its button when it is open */
GC.trialInfo = sub => { const c = GC.crew[sub.id], st = GC.trialState(sub.id), m = st.m, who = `${esc(c.name)} the ${c.kind}`, rule = `<p>Ten questions from all over ${esc(sub.place)}, answered from memory. Get ${PASS} right for the gold star, ${STARXP} XP, and ${who} joins your crew.</p>`, best = m.best != null ? `<p>Best so far: ${m.best} of ${LEN}.</p>` : '';
  const go = t => `<a class="btn" href="#${sub.id}-trial">${t}</a>`;
  const d = GC.dialog(`${GC.crewPic(sub.id, 110, st.k === 'gold')}<h2>${st.k === 'gold' ? 'Gold star' : 'Mastery trial'}</h2>${st.k === 'gold' ? `<p>You knew it a week later, from memory. ${who} sails with you now, and ${c.job}.</p><p>Best trial: ${m.best} of ${LEN}.</p>${go('Practise the trial again')}`
    : st.k === 'open' ? `${rule}${best}<p>Once you save your first answer, the try counts. A missed trial opens again ${AGAIN} days later.</p>${go('Start the mastery trial')}`
    : st.k === 'wait' ? `${rule}${best}<p>It opens <b>${when(st.from)}</b>. ${m.best != null ? 'Read your mistake book until then.' : 'A week’s gap is the point: it checks what stays.'}</p>`
    : `${rule}<p>It opens a week after you win the exam. The gap is the point: it checks what stays.</p>`}`, 'Close');
  d.addEventListener('click', e => { if (e.target.closest('a.btn')) d.close(); }); };

/* ---------- the trial ---------- */
GC.trialPage = (app, sub) => { const c = GC.content[sub.id], st = GC.trialState(sub.id), practice = st.k === 'gold', mate = GC.crew[sub.id];
  if (!(st.k === 'open' || practice)) { location.hash = sub.id; return; }
  const hard = t => { const h = t.qs.filter(q => q.d !== 'easy'); return h.length ? h : t.qs; };
  let qs = GC.shuffle(c.topics).slice(0, 7).map(t => GC.shuffle(hard(t))[0]).filter(Boolean); qs = [...qs, ...GC.shuffle(c.bossQs).slice(0, LEN - qs.length)];
  if (qs.length < LEN) qs = [...qs, ...GC.shuffle(c.topics.flatMap(t => t.qs).filter(q => !qs.includes(q))).slice(0, LEN - qs.length)];
  qs = GC.shuffle(qs).slice(0, LEN);
  const P = GC.qParts(), V = {}, seen = {}, t0 = Date.now(); let i = 0, right = 0, over = false, counted = false;
  const top = (h, sub2, run) => `<section class="quest-top trial-top${run ? ' qz-run' : ''}"><div class="wrap"><a class="back" href="#${sub.id}">Back to ${esc(sub.place)}</a><h1>${h}</h1>${sub2}</div></section>`;
  const end = () => { if (over) return; over = true; $('dialog.gc-dlg')?.close(); right = qs.filter(q => GC.isRight(q, V[q.id])).length; const n = GC.dayN(), was = GC.gold(sub.id), win = right >= PASS && !practice, h0 = GC.title();
    if (!practice) GC.earn(s => { const x = (s.mastery || (s.mastery = {}))[sub.id] || {}; x.best = Math.max(x.best ?? 0, right); x.last = n; if (win && !x.gold) x.gold = Date.now(); s.mastery[sub.id] = x; }, win ? 'Gold star' : '');
    else { const x = M()[sub.id]; x.best = Math.max(x.best ?? 0, right); GC.save(); }
    GC.earn(s => GC.handIn(s, qs.map(q => ({ q, v: V[q.id], ok: GC.isRight(q, V[q.id]), secs: seen[q.id] ? 99 : 0 }))), 'Trial finished');
    const now = Date.now(), kept = GC.logTry({ at: now, k: 'trial', s: sub.id, ids: qs.map(q => q.id), a: qs.map(q => V[q.id] ?? null), sc: right, tot: LEN, secs: Math.round((now - t0) / 1000) });
    const h1 = GC.title();
    app.innerHTML = top(win ? 'Gold star!' : practice ? 'Practice done' : 'Not this time', `<p class="mk-count">${right} of ${LEN} right${practice ? '' : `. You needed ${PASS}.`}</p>`) +
      `<section class="quest"><div class="wrap trial-end">${win ? `<div class="trial-pic">${GC.crewPic(sub.id, 170)}</div><div><h2>${esc(mate.name)} the ${mate.kind} joins your crew</h2><p>${esc(mate.name)} ${mate.job}. Look for ${esc(mate.name)} on your boat and in your logbook.</p>${h1 !== h0 ? `<p class="big">You are now <b>${esc(h1)}</b>.</p>` : ''}`
        : `<div><p>${practice ? 'Your gold star stays, whatever the score.' : `The questions you got wrong are in your mistake book. The trial opens again ${when(n + AGAIN)}, with new questions.`}</p>`}
        <div class="row"><a class="btn" href="#${sub.id}">Back to ${esc(sub.place)}</a><a class="btn ghost" href="#crew">See my crew</a></div></div></div></section>`;
    app.onsubmit = app.onclick = null; const box = document.createElement('section'); box.className = 'quest'; box.innerHTML = '<div class="wrap an"></div>'; app.append(box); GC.reviewPart($('.an', box), kept); GC.showTry(kept);
    if (win) { GC.sfx('win'); GC.confetti(150); } scrollTo(0, 0); };
  /* like the real exam: no answer is shown until the whole trial is handed in */
  const keep = () => { if (!$('.sheet-q', app)) return; const x = P.readV(qs[i], app); if (x == null) delete V[qs[i].id]; else { V[qs[i].id] = x; if (!counted && !practice) { counted = true; const m = M()[sub.id] || (M()[sub.id] = {}); m.last = GC.dayN(); GC.save(); } } };
  const draw = () => { const q = qs[i]; seen[q.id] = 1;
    app.innerHTML = top(`${practice ? 'Practice trial' : 'Mastery trial'}: ${esc(sub.place)}`, `<p class="mk-count">Question ${i + 1} of ${LEN}. ${practice ? '' : `${PASS} right wins the gold star. `}Answers are shown after you hand in.</p>`, true) +
      `<section class="quest"><div class="wrap qz"><form class="sheet-q qz-f">${GC.qzParts(P.qBody(q, V[q.id], false, 't-' + q.id), '', `<button class="btn">${i === LEN - 1 ? 'Save' : 'Save and next'}</button><button class="btn red" type="button" data-end>Hand in</button>`, `<div class="palette" role="group" aria-label="Question list">${qs.map((x, k) => `<button type="button" data-k="${k}" ${k === i ? 'aria-current="true"' : ''} class="${V[x.id] != null ? 'set' : ''}" aria-label="Question ${k + 1}${V[x.id] != null ? ', answered' : ''}">${k + 1}</button>`).join('')}</div>`)}</form></div></section>`; GC.qzSet($('.qz', app)); };
  app.onsubmit = e => { e.preventDefault(); keep(); GC.sfx('clunk'); if (i < LEN - 1) { i++; draw(); scrollTo(0, 0); } else draw(); };
  app.onclick = e => { const b = e.target.closest('button'); if (!b || over) return; if (b.dataset.k) { keep(); i = +b.dataset.k; GC.sfx('tap'); draw(); }
    else if ('end' in b.dataset) { keep(); draw(); const n = LEN - Object.keys(V).length, d = GC.dialog(`<h2>Hand in your trial?</h2><p>${n ? `${n} question${n > 1 ? 's have' : ' has'} no answer yet.` : 'Every question has an answer.'} You see all the answers next.</p><button class="btn" id="yes">Hand in</button>`, 'Keep working'); $('#yes', d).onclick = () => { d.close(); end(); }; } };
  draw(); };

/* ---------- the crew on the progress page: twelve portholes, and one line about the sailor you point at ---------- */
const SAY = { gold: (s, st, c) => [`${c.name} the ${c.kind}`, `Sails with you now, and ${c.job}.`, `#${s.id}`, 'Visit the island'], open: s => [s.place, `The trial is open. Get ${PASS} of ${LEN} right and this sailor joins you.`, `#${s.id}-trial`, 'Start the trial'],
  wait: (s, st) => [s.place, `You won the exam. The mastery trial opens ${when(st.from)}.`, `#${s.id}`, 'Visit the island'], none: s => [s.place, 'Win its exam and, a week later, its mastery trial. Then this sailor joins you.', `#${s.id}`, 'Go to the island'] };
GC.crewCabin = () => { const g = GC.golds(), ids = GC.subjects.filter(s => GC.crew[s.id]);
  return `<section class="pgx-crew" id="crew"><div class="pgx-ch"><h2>Your crew <span>${g} of ${ids.length} aboard</span></h2><ol class="honours">${GC.honours.map(h => `<li class="${g >= h.n ? 'got' : ''}" title="${h.n} gold stars"><svg viewBox="-20 -20 40 40" width="28" aria-hidden="true"><path d="M0-17l5 10 11 1.600-8 7.800 2 11-10-5.300-10 5.300 2-11-8-7.800 11-1.600z" fill="${g >= h.n ? '#FFC72C' : 'none'}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg><b>${h.name}</b><span>${g >= h.n ? 'Yours' : `${h.n} gold stars`}</span></li>`).join('')}</ol></div>
    <ul class="pgx-holes">${ids.map(s => { const k = GC.trialState(s.id).k; return `<li><button class="pgx-hole ${k}" type="button" data-c="${s.id}" aria-label="${esc(k === 'gold' ? `${GC.crew[s.id].name} from ${s.place}` : `${s.place}: ${{ open: 'trial open now', wait: 'trial opens soon', none: 'win its exam first' }[k]}`)}">${GC.crewPic(s.id, 72, k === 'gold')}</button></li>`; }).join('')}</ul>
    <div class="pgx-say" aria-live="polite"></div></section>`; };
GC.crewCabinOn = root => { const A = [...root.querySelectorAll('.pgx-hole')], el = root.querySelector('.pgx-say'); let on = -1; if (!el) return;
  const show = i => { if (i === on) return; on = i; const s = GC.sub(A[i].dataset.c), st = GC.trialState(s.id), [h, p, to, t] = SAY[st.k](s, st, GC.crew[s.id]); el.innerHTML = `<p><b>${esc(h)}</b><span>${esc(p)}</span></p><a class="btn sm${st.k === 'open' ? '' : ' ghost'}" href="${to}">${t}</a>`; el.style.setProperty('--at', (i % 6 + .5) / 6); A.forEach((a, k) => a.classList.toggle('on', k === i)); };
  GC.pointAt(A, show); A.forEach((a, i) => a.onclick = () => { GC.sfx('tap'); show(i); });
  const st = A.map(a => GC.trialState(a.dataset.c).k), first = ['open', 'wait', 'none', 'gold'].map(k => st.indexOf(k)).find(i => i >= 0); show(Math.max(0, first)); };
}
