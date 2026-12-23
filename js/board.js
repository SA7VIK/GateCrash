/* The leaderboard as a boat race. Everyone has a lane and sails their own ship: the further it has got, the more they have done.
   Three races: XP, questions solved, study time. GC.boards[race] = { rows, total }, filled by account.js (Firebase) or core.js (claude.ai).
   total is how many people there are; null means "more than the rows here". Names come from other people, so they are only ever set as text. */
{
const { $, $$, esc } = GC, S = () => GC.state(), num = n => (+n || 0).toLocaleString('en-IN');
const RACES = { xp: { h: 'XP', show: num, gap: d => `${num(d)} XP` }, solved: { h: 'Solved', show: num, gap: d => `${num(d)} question${d === 1 ? '' : 's'}` }, secs: { h: 'Time', show: v => GC.dur(+v || 0), gap: d => GC.dur(d) } };
const FEW = 8;
const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
let race = 'xp', drawn = '', all = false;

/* the rows of one race with everybody's place. The same score means the same place */
const first = () => (GC.boards || {}).xp;
const whole = b => b && b.total != null && b.rows.length >= b.total;
const listOf = k => { const b = whole(first()) ? first() : (GC.boards || {})[k]; if (!b) return null; const v = r => +r[k] || 0, L = [...b.rows].sort((a, c) => v(c) - v(a)); return L.map(r => ({ ...r, v: v(r), at: r.place && r.placeOf === k ? r.place : 1 + L.filter(x => v(x) > v(r)).length })); };
const count = () => { const b = first(); return !GC.cloud ? GC.account.state === 'out' ? 'Sign in to join' : '' : !b ? '' : b.total == null ? `${b.rows.length} or more` : `${num(b.total)} sailor${b.total === 1 ? '' : 's'}`; };

/* one sentence about you, one about everybody */
const about = L => { const i = L.findIndex(r => r.me), me = L[i], n = first().total, R = RACES[race]; if (!L.length) return 'No ship is on the water yet. Yours can be the first.'; if (!me) return S().board ? 'Your lane appears here in a minute.' : '';
  if (L.length === 1) return 'You are the first one aboard. Share the page and see who can catch you.';
  const of = n ? ` of ${num(n)}` : '', up = L.filter(r => r.v > me.v).pop(), down = L.find(r => r.v < me.v), tie = L.some(r => !r.me && r.v === me.v);
  if (!up) return tie ? 'You share the lead.' : `You lead${of ? of.replace(' of', ' all') : ''}${down ? `, ${R.gap(me.v - down.v)} ahead of ${down.name}` : ''}.`;
  return `You are ${ord(me.at)}${of}${me.place ? '' : `, ${R.gap(up.v - me.v)} behind ${up.name}`}.`; };
const together = L => { const n = first().total; return !whole(first()) ? `The best ${L.filter(r => !r.place).length}${n ? ` of ${num(n)}` : ''}` : L.length < 2 ? '' : `Together: ${num(L.reduce((a, r) => a + (+r.solved || 0), 0))} solved in ${num(Math.round(L.reduce((a, r) => a + (+r.secs || 0), 0) / 3600))} hours`; };

const lane = xp => `<span class="rc-l" aria-hidden="true"><i></i><span class="rc-boat">${GC.boat(GC.rank(+xp || 0), 40)}</span></span>`;
const head = () => `<div class="rc-h" role="row"><span role="columnheader" class="rc-hp">Place</span><span role="columnheader" class="rc-hn">Sailor</span><span class="rc-hl" aria-hidden="true"></span>${Object.entries(RACES).map(([k, r]) => `<span role="columnheader" aria-sort="${k === race ? 'descending' : 'none'}"><button type="button" data-race="${k}" class="${k === race ? 'on' : ''}">${r.h}</button></span>`).join('')}</div>`;
const rowEl = r => { const d = document.createElement('div'); d.className = `rc-r${r.me ? ' me' : ''}`; d.setAttribute('role', 'row'); d.dataset.id = r.id ?? r.name;
  d.innerHTML = `<span class="rc-p" role="cell"></span><b class="rc-n" role="cell"></b>${lane(r.xp)}${Object.keys(RACES).map(k => `<span class="rc-v" role="cell" data-k="${k}"></span>`).join('')}`;
  $('.rc-n', d).textContent = r.me ? `${r.name} (you)` : r.name; for (const k of Object.keys(RACES)) $(`[data-k=${k}]`, d).textContent = RACES[k].show(r[k]); return d; };
/* places, bold numbers and the ships' positions. go = false puts every ship on the start line */
const place = (box, L, go = true) => { const top = Math.max(1, ...L.map(r => r.v)); L.forEach((r, i) => { const d = box.children[i]; $('.rc-p', d).textContent = r.at; d.style.setProperty('--p', go ? (r.v / top).toFixed(4) : 0); $$('.rc-v', d).forEach(e => e.classList.toggle('on', e.dataset.k === race)); d.classList.toggle('late', i >= FEW && !r.me); }); };

const invite = () => { const st = GC.account.state, x = GC.xp(), nm = S().name || 'You';
  if (st === 'wait') return '<p class="rc-say">One moment, looking for the other sailors.</p>';
  const mine = `<div class="rc-b" aria-hidden="true"><div class="rc-r me" style="--p:0"><span class="rc-p"></span><b class="rc-n">${esc(nm)}</b>${lane(x)}<span class="rc-v on">${num(x)}</span></div>${'<div class="rc-r free"><span class="rc-l"></span></div>'.repeat(3)}</div>`;
  return st === 'out' ? `<div class="rc-in"><h3>Your lane is free</h3><p>Sign in to see everyone’s ship and to join the race. Your progress then follows you to every device.</p><button class="btn" type="button" id="b-sign">Sign in</button></div>${mine}` : `<div class="rc-in"><h3>${st === 'down' ? 'The leaderboard cannot be reached' : 'The leaderboard needs an account'}</h3><p>${st === 'down' ? 'Check your internet connection, then reload the page.' : 'There is no sign-in here.'} Your own progress is saved in this browser either way.</p></div>${mine}`; };
const joinBox = () => { const mail = GC.cloud.kind === 'firebase'; return S().board ? '' : `<form id="join" class="rc-join"><p>Join and your ${mail ? 'nickname' : 'name'}, XP, solved count and study time are shown to ${mail ? 'everyone who is signed in. Your email is never shown' : 'people who can open this page'}.</p>${mail ? `<label>Nickname <input name="nick" maxlength="24" required autocomplete="off" value="${esc(S().name)}"></label>` : ''}<button class="btn sm">Join the race</button></form>`; };

const mark = L => JSON.stringify([GC.account.state, !!GC.cloud, S().board, race, GC.boardFail, L && L.map(r => [r.id, r.name, r.xp, r.solved, r.secs, r.at]), first()?.total]);
/* draws only when something changed, so a poll never moves the list or empties the nickname box. sail = the ships start from the line */
const fill = (sail, force) => { const el = $('#board'); if (!el) return; const c = $('#rc-count'); if (c) c.textContent = count();
  const L = GC.cloud ? listOf(race) : null, sig = mark(L); if (!force && sig === drawn && el.firstChild) return; const y = $('.rc-b', el)?.scrollTop || 0; drawn = sig;
  if (!GC.cloud) { el.innerHTML = invite(); $('#b-sign', el)?.addEventListener('click', () => GC.accountDialog()); return; }
  if (!L) { el.innerHTML = joinBox() + `<p class="rc-say">${GC.boardFail ? 'The list could not be fetched. Check your connection, then open this page again.' : 'Fetching the list.'}</p>`; return bindJoin(el); }
  el.innerHTML = `${joinBox()}<div class="rc-top"><p class="rc-you"></p><p class="rc-all"></p></div><div class="rc-t${all ? ' all' : ''}" role="table" aria-label="Leaderboard">${head()}<div class="rc-b" role="rowgroup"></div></div><div class="rc-foot">${L.length > FEW + 1 ? `<button class="btn sm ghost rc-more" type="button">Show all ${L.length}</button>` : ''}${S().board ? '<button class="linky" type="button" id="leave">Leave the leaderboard</button>' : ''}</div>`;
  const box = $('.rc-b', el); L.forEach(r => box.append(rowEl(r))); say(el, L); const go = sail && !GC.calm; place(box, L, !go); if (go) { void box.offsetWidth; place(box, L); } box.scrollTop = y; bindJoin(el);
  $('.rc-h', el).onclick = e => { const b = e.target.closest('[data-race]'); if (b && b.dataset.race !== race) { GC.sfx('tap'); swap(el, b.dataset.race); } };
  $('.rc-more', el)?.addEventListener('click', () => { all = true; $('.rc-t', el).classList.add('all'); $('.rc-more', el).remove(); });
  $('#leave', el)?.addEventListener('click', async () => { try { await GC.setBoard(false); } catch (e) { S().board = true; GC.save(); return GC.toast('Still on the list', 'Check your connection and try again'); } for (const b of Object.values(GC.boards || {})) { if (b.total != null && b.rows.some(r => r.me)) b.total--; b.rows = b.rows.filter(r => !r.me); } fill(); }); };
const say = (el, L) => { $('.rc-you', el).textContent = about(L); $('.rc-all', el).textContent = together(L); };
const bindJoin = el => { const f = $('#join', el); if (f) f.onsubmit = async e => { e.preventDefault(); const n = f.nick?.value.trim(); if (f.nick && !n) return; if (n) S().name = n; await GC.setBoard(true); await GC.loadBoard?.(true); fill(true, true); }; };

/* another race: the lanes change places and the ships sail to where they stand in it */
const swap = async (el, k) => { race = k; if (!whole(first()) && GC.loadBoard && !(GC.boards || {})[k]) { await GC.loadBoard(false, k); if (race !== k) return; }
  const L = listOf(k), box = $('.rc-b', el); if (!L || !box) return fill(false, true); const by = new Map([...box.children].map(d => [d.dataset.id, d]));
  $$('[data-race]', el).forEach(b => { b.classList.toggle('on', b.dataset.race === k); b.parentElement.setAttribute('aria-sort', b.dataset.race === k ? 'descending' : 'none'); });
  const was = new Map([...by].map(([id, d]) => [id, d.offsetTop])); box.replaceChildren(...L.map(r => by.get(String(r.id ?? r.name)) || rowEl(r))); box.scrollTop = 0; place(box, L); say(el, L); drawn = mark(L);
  if (!GC.calm) for (const d of box.children) { const dy = was.has(d.dataset.id) ? was.get(d.dataset.id) - d.offsetTop : 0; if (dy) d.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.8,.3,1)' }); } };

/* ---------- the crew and the race share one place, with one switch ---------- */
const TABS = ['crew', 'leaderboard'];
GC.deck = h => { const on = TABS.includes(h) ? h : TABS.includes(S().progTab) ? S().progTab : S().board ? 'leaderboard' : 'crew';
  return `<section class="pgx-deck" data-on="${on}"><div class="pgx-tabs" role="tablist" aria-label="Crew or leaderboard">${TABS.map(k => `<button type="button" role="tab" id="tab-${k}" data-tab="${k}" aria-controls="${k}" aria-selected="${k === on}" tabindex="${k === on ? 0 : -1}">${k === 'crew' ? `<b>Your crew</b><span>${GC.golds()} of 12 aboard</span>` : `<b>Leaderboard</b><span id="rc-count">${count()}</span>`}</button>`).join('')}</div>
    <div class="pgx-crew" id="crew" role="tabpanel" aria-labelledby="tab-crew"${on === 'crew' ? '' : ' hidden'}>${GC.crewCabin()}</div><div class="pgx-race" id="leaderboard" role="tabpanel" aria-labelledby="tab-leaderboard"${on === 'crew' ? ' hidden' : ''}><div id="board"></div></div></section>`; };
GC.deckOn = root => { const D = $('.pgx-deck', root), B = $$('[data-tab]', D); drawn = '';
  const open = (k, focus) => { D.dataset.on = k; B.forEach(b => { const on = b.dataset.tab === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); }); for (const t of TABS) $('#' + t, D).hidden = t !== k; if (k === 'leaderboard') fill(true, true); };
  $('.pgx-tabs', D).onclick = e => { const b = e.target.closest('[data-tab]'); if (!b || b.dataset.tab === D.dataset.on) return; GC.sfx('tap'); S().progTab = b.dataset.tab; GC.save(); open(b.dataset.tab); };
  $('.pgx-tabs', D).onkeydown = e => { if (!/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); const k = TABS[1 - TABS.indexOf(D.dataset.on)]; S().progTab = k; GC.save(); open(k, true); };
  GC.crewCabinOn(D); fill(D.dataset.on === 'leaderboard'); GC.loadBoard && GC.loadBoard(); };
GC.onBoard = () => fill();
}
