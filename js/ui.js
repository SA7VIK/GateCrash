/* What every page shares on the screen: sound, confetti, messages, windows, keys on the keyboard, the frame of a question */
{
/* ---- sound ----
   A browser may silence an open page at any time: a call, a locked phone, a sleeping laptop, other headphones. So every sound checks that it is heard:
   a channel that is paused or interrupted is started again. One that stays silent (it does not start, or its clock stands still) is replaced, and the sound is played on the new one. */
const TUNES = { tap: [[520, .05]], ok: [[660, .08], [880, .14]], no: [[220, .12], [180, .16]], clunk: [[140, .07]], win: [[523, .1], [659, .1], [784, .1], [1046, .25]], splash: [[300, .05], [420, .06], [260, .08]] };
let ac;
const channel = () => ac && ac.state !== 'closed' ? ac : (ac = new (window.AudioContext || window.webkitAudioContext)());
const start = c => Promise.resolve(c.resume());
const sound = (k, second) => {
  const c = channel(), at = c.currentTime, asked = performance.now(); let played = false;
  const play = () => { if (played || c !== ac || c.state !== 'running' || performance.now() - asked > 900) return; played = true; let t = c.currentTime + .01; const rough = k === 'clunk' || k === 'no';
    for (const [f, d] of TUNES[k] || [[440, .05]]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = rough ? 'square' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(rough ? .03 : .09, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02); t += d * .85;
    } };
  if (c.state === 'running') play(); else start(c).then(play, () => {});
  if (!second) setTimeout(() => { if (c !== ac) return; if (c.state === 'running' && c.currentTime > at) return play();
    /* before the first click or key a page has to be silent, and a new channel would not change that */
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    ac = null; try { Promise.resolve(c.close()).catch(() => {}); } catch (e) {} try { sound(k, true); } catch (e) {} }, 220);
};
GC.sfx = k => { if (GC.state().mute) return; try { sound(k); } catch (e) {} };
/* the channel opens with the press, a moment before the click that makes the sound, so the first short tap is not lost */
for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, e => { if (GC.state().mute || (ev === 'pointerdown' && e.pointerType !== 'mouse')) return; try { const c = channel(); if (c.state !== 'running') start(c).catch(() => {}); } catch (x) {} }, { capture: true, passive: true });

/* ---- confetti: paper flags in the signal-flag colours ---- */
let bits = [], raf;
GC.confetti = (count = 70) => {
  if (GC.calm) return;
  const c = GC.$('#fx'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight; c.style.display = 'block';
  for (let i = 0; i < count; i++) bits.push({ x: innerWidth * (.2 + Math.random() * .6), y: innerHeight * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 3, r: Math.random() * 6, s: 6 + Math.random() * 9, c: ['#FFC72C', '#E23B1E', '#1F5FBF', '#FFFFFF', '#0F7F86'][i % 5] });
  cancelAnimationFrame(raf);
  const step = () => {
    x.clearRect(0, 0, c.width, c.height);
    bits = bits.filter(b => b.y < innerHeight + 20);
    for (const b of bits) { b.vy += .32; b.x += b.vx; b.y += b.vy; b.vx *= .985; b.r += .12; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c; x.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * .66 * Math.abs(Math.cos(b.r * 1.7)) + 1); x.restore(); }
    if (bits.length) raf = requestAnimationFrame(step); else c.style.display = 'none';
  };
  step();
};

/* ---- toasts and dialogs ---- */
GC.toast = (big, small) => {
  const t = document.createElement('div'); t.className = 'toast'; const b = document.createElement('b'); b.textContent = big; t.append(b);
  if (small) { const s = document.createElement('span'); s.textContent = small; t.append(s); }
  const box = GC.$('#toasts'); box.append(t); while (box.children.length > 3) box.firstChild.remove();
  /* an open window (sign-in, the menu) covers everything on the page. Opened again as a popover, the message comes out on top of it */
  try { if (box.matches(':popover-open')) box.hidePopover(); box.showPopover(); } catch (e) { /* older browser: the message stays on the page */ }
  setTimeout(() => { t.remove(); if (!box.children.length) try { box.hidePopover(); } catch (e) { /* never opened */ } }, Math.max(2600, 1400 + (big + (small || '')).length * 55));
};
/* the minus key next to a number answer: number keyboards on iPhones have none */
GC.signKey = '<button type="button" class="pm" data-pm aria-label="Switch between plus and minus">±</button>';
addEventListener('pointerdown', e => { if (e.target.closest?.('[data-pm]')) e.preventDefault(); });
addEventListener('click', e => { const b = e.target.closest?.('[data-pm]'); if (!b) return; const i = b.parentElement.querySelector('input'), v = i.value.trim(); i.value = /^[-−]/.test(v) ? v.slice(1) : '−' + v; i.focus({ preventScroll: true }); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
/* a key you can press instead of the button it stands in (hidden where there is no keyboard) */
/* The card beside a scene follows the pointer, but not while the pointer only passes by on its way to that card. A finger opens things at once */
GC.pointAt = (A, show) => { let t; A.forEach((a, i) => { const arm = () => { clearTimeout(t); t = setTimeout(show, 70, i); };
  a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') arm(); });
  a.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && Math.abs(e.movementX) + Math.abs(e.movementY) > 5) arm(); });
  a.addEventListener('pointerleave', () => clearTimeout(t));
  a.addEventListener('focus', () => { clearTimeout(t); show(i); }); }); };
GC.key = (k, pre) => `<kbd class="kc${pre ? ' pre' : ''}" aria-hidden="true">${k}</kbd>`;
/* the rounds of a puzzle. A solved round stays on the screen, with its message, until you press Next.
   The last round counts as soon as it is solved (win.solved), and Finish shows the closing words (win) */
GC.rounds = (el, n, win, start) => { let r = 0; const pz = el.closest('.pz'), b = GC.$('[data-next]', pz), put = on => { b.innerHTML = (r + (on ? 0 : 1) >= n ? 'Finish' : 'Next round') + GC.key('Enter'); b.disabled = !on; }; pz.dataset.rounds = n;
  const go = () => { let over = false; put(false); el.closest('.toy').style.removeProperty('--fig'); start(r, () => { if (over) return; over = true; const last = ++r >= n, at = Date.now();
    if (last && win.solved) win.solved(); else GC.sfx('ok');
    b.onclick = () => { if (Date.now() - at < 350) return; /* the tap that solved it must not also skip it */ if (last) return win(); GC.sfx('tap'); go(); const pane = el.closest('.rolls'); pane.scrollTop = 0; const y = pane.getBoundingClientRect().top - 84; if (y < 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
    put(true); requestAnimationFrame(() => { if (!b.isConnected || b.disabled) return; b.focus({ preventScroll: true }); [...el.querySelectorAll('.say')].pop()?.scrollIntoView({ block: 'nearest', behavior: GC.calm ? 'auto' : 'smooth' }); }); }); };
  go(); };
/* Enter or Space presses the Next button, wherever you last clicked. 1 to 9 or A to H choose an option, and the up and down keys walk through them */
{ const NEXT = '.qz-f.done .qz-go .btn, .wx .qz-go .btn, .pz-go [data-next], .toy [data-a="next"], .an-next>.btn:first-child', shown = x => x.offsetParent || x.closest('label')?.offsetParent;
  const pane = x => { const p = x.closest('.rolls'); return p && p.matches('.long') ? p : null; };
  /* show an option that is off the screen, but move the page no further than that takes */
  const peep = o => { const r = o.closest('.opt').getBoundingClientRect(), Q = pane(o), b = Q?.getBoundingClientRect(); if (Q) { Q.scrollBy(0, r.bottom > b.bottom - 24 ? r.bottom - b.bottom + 24 : r.top < b.top + 24 ? r.top - b.top - 24 : 0); return; } const bar = o.form?.querySelector('.qz-go,.mx-btns,.xm-btns')?.getBoundingClientRect().top ?? innerHeight, low = Math.min(innerHeight, bar) - 12, y = r.bottom > low ? r.bottom - low : r.top < 130 ? r.top - 130 : 0; if (y) scrollBy(0, y); };
  addEventListener('keydown', e => { const go = e.key === 'Enter' || e.key === ' ', t = e.target, busy = t.closest?.('button,a,input,select,textarea,summary,[contenteditable],[role=button]'), tick = /^(radio|checkbox)$/.test(t.type), retry = !!document.querySelector('.qz-f.open') && !!(t.closest?.('.qz-go') || !busy); /* retry: a wrong answer waits for the next try */
    if (go && e.repeat && t.closest?.('.qz-go,.pz-go,.an-next')) return e.preventDefault(); /* a key held down is one press */
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    /* an island, and the desk of Practice: a digit opens that thing, Enter presses the first button of the card */
    if (document.querySelector('#app>:is(.yd,.dk)') && !busy && !e.repeat) { const a = /^[1-9]$/.test(e.key) ? document.querySelectorAll(':is(.yd-scene,.dk-scene) li>a')[e.key - 1] : e.key === 'Enter' ? document.querySelector('.yd-topic .btn,.dk-act .btn') : null; if (a) { e.preventDefault(); a.click(); return; } }
    /* lesson pages: Enter goes on, the left arrow goes back. A button of a drawing keeps Enter only when Tab brought you to it */
    const pager = document.querySelector('#stage .pager'); if (pager && /^(Enter|ArrowLeft|ArrowRight)$/.test(e.key)) { const type = t.closest?.('input,select,textarea,[contenteditable]'), slide = /^(range|radio|checkbox)$/.test(type?.type);
      if (e.key === 'Enter' ? type && !slide || busy && document.documentElement.dataset.by === 'tab' : type || t.closest?.('[role=tab]')) return; e.preventDefault(); if (!e.repeat) pager.querySelector(`[data-p="${e.key === 'ArrowLeft' ? -1 : 1}"]:not(:disabled)`)?.click(); return; }
    if (/^(Arrow|Page)(Up|Down)$/.test(e.key)) { const step = /Down$/.test(e.key) ? 1 : -1, P = GC.paneFor(step), free = !busy || t.closest('.qz-go,.pz-go') || t.matches('.nat input'), move = n => { e.preventDefault(); GC.glide(P, n, true); };
      if (e.key[0] === 'P') { if (P && !/^(select|textarea)$/i.test(t.tagName)) move(step * P.clientHeight * .85); return; }
      /* after an answer the keys read on through the explanation. Before it they walk through the options */
      if (document.querySelector('.qz-f.done:not(.open)') && free && P) return move(step * 90);
      const L = [...document.querySelectorAll('.sheet-q .opts input')].filter(x => !x.disabled && shown(x)); if (!L.length) { if (P && free) move(step * 90); return; }
      if (busy && !tick && !retry) return;
      let at = L.indexOf(t); if (at < 0) { const Q = pane(L[0]), f = L[0].closest('.opt').getBoundingClientRect(), b = L[0].closest('.opts').getBoundingClientRect(); at = L.findIndex(x => x.checked);
        /* a long question: the keys move the question until its options are in sight */
        if (Q) { if (step > 0 ? f.bottom > Q.getBoundingClientRect().bottom - 8 : at < 0 && Q.scrollTop > 0) { e.preventDefault(); return GC.glide(Q, step * 90, true); } } else if (b.top < 60 || b.bottom > innerHeight - 40) return;
        if (at < 0) at = step > 0 ? -1 : L.length; }
      e.preventDefault(); const o = L[Math.max(0, Math.min(L.length - 1, at + step))]; if (o.type === 'radio' && !o.checked) o.click(); o.focus({ preventScroll: true }); return peep(o); }
    /* a number typed anywhere on a number question goes into its box. A wrong one in there is replaced */
    const box = /^[\d.−-]$/.test(e.key) && document.querySelector('.qz .nat input:not(:disabled)'); if (box && box !== t && (!busy || t.closest('.qz-go,.hp'))) { box.focus({ preventScroll: true }); if (retry) box.select(); else box.setSelectionRange(box.value.length, box.value.length); return; }
    if (e.repeat) return;
    if (go && !busy) { const b = [...document.querySelectorAll(NEXT)].find(x => x.offsetParent && !x.disabled); if (b) { e.preventDefault(); b.click(); return; } const f = e.key === 'Enter' && document.querySelector('.qz form.sheet-q'); if (f && f.querySelector('.qz-go .btn')) f.requestSubmit(); return; }
    /* S turns the sheet between question and solution */
    if (/^s$/i.test(e.key) && (!busy || t.closest('.qz-go,.qv'))) { const b = [...document.querySelectorAll('.qz .qv [aria-pressed=false]')].find(shown); if (b) { e.preventDefault(); b.click(); return; } }
    const k = /^[1-9]$/.test(e.key) ? e.key - 1 : /^[a-h]$/i.test(e.key) ? 'abcdefgh'.indexOf(e.key.toLowerCase()) : -1;
    if (k >= 0 && (!busy || tick || retry)) { const o = document.querySelectorAll('.qz .opts input')[k]; if (o && !o.disabled) { e.preventDefault(); o.click(); o.focus({ preventScroll: true }); peep(o); } } }); }
/* the question screen. Its parts keep their places from the first look to the explanation: the question, one row of buttons that stays at the foot of the
   screen, and the side (sets and question numbers, then help or the explanation). Wide screens put the side on the right, small ones in one column */
GC.qzParts = (left, res, row, nav = '', cls = '') => `<div class="qz-side">${nav ? `<div class="qz-nav">${nav}</div>` : ''}<div class="qz-a rolls" aria-live="polite">${res ? `<div class="res">${res}</div>` : ''}</div></div><div class="qz-q rolls">${left}</div><div class="row qz-go ${cls}">${row}</div>`;
/* the first words of a question, for lists */
GC.brief = (h, n = 150) => { const d = document.createElement('div'); d.innerHTML = String(h).replace(/<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>/g, ' ').replace(/<\/(p|li|div|pre)>|<br\s*\/?>/g, ' $&'); const t = d.textContent.replace(/\s+/g, ' ').trim(); return GC.esc(t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)).replace(/[\s,.:;]+$/, '') + '…'); };
GC.qzHint = q => q.t === 'nat' ? '' : `<span class="qz-keys"><kbd>↑</kbd> <kbd>↓</kbd> to choose</span>`;
/* seen only while the explanation holds more than fits */
GC.qzMore = () => '<span class="qz-keys qz-read"><kbd>↑</kbd> <kbd>↓</kbd> to read on</span>';
/* the ring around the focused button is for the keyboard. The page also moves the focus by itself after a click, so note what the hand is on: Tab, the arrows, or the mouse */
{ const by = v => { document.documentElement.dataset.by = v; }; addEventListener('pointerdown', () => by('hand'), true); addEventListener('keydown', e => { if (e.key === 'Tab') by('tab'); else if (/^Arrow/.test(e.key) && !e.metaKey && !e.altKey && document.documentElement.dataset.by !== 'tab') by('arrow'); }, true); }
/* the desk: on a wide window the question screen and the puzzles fill the window exactly and the page never moves. Its parts (.rolls) scroll on their own, and only
   when they hold more than fits. The rules are in css/desk.css under "the desk" */
const wideQ = GC.wideQ = () => matchMedia('(min-width:1100px)').matches, DESK = matchMedia('(min-width:1100px) and (min-height:460px)'), desk = () => DESK.matches;
const deskNow = () => desk() && document.querySelector('#app .qz>.qz-f:not(.end),#app .pz'), panes = r => { const L = [...r.querySelectorAll('.rolls')]; return r.matches('.sol') ? L.reverse() : L; }; /* what is read first comes first */
/* the drawing of a puzzle shrinks until the whole toy fits, but never below two thirds. It keeps that size for the round, with one line of text to spare, so it does not breathe */
const fitToy = p => { const toy = p.matches('.pic') && p.querySelector('.toy'); if (!toy) return; if (!desk()) return toy.style.removeProperty('--fig'); const over = p.scrollHeight - p.clientHeight; if (over <= 4) return;
  const f = [...toy.querySelectorAll('svg.fig')].sort((a, b) => b.clientHeight - a.clientHeight)[0], v = f?.viewBox.baseVal; if (!v?.width) return; const now = f.clientHeight, low = f.clientWidth * v.height / v.width * .66, full = now - over - 28, room = p.clientHeight * .8;
  const h = full >= low ? full : now > room ? Math.max(low, room) : 0; if (h && h < now - 1) toy.style.setProperty('--fig', Math.floor(h) + 'px'); };
/* .long = holds more than fits, .up and .more = there is text above or below (its edge fades out) */
const mark = p => { fitToy(p); const d = desk(), max = p.scrollHeight - p.clientHeight, long = d && max > 4; p.classList.toggle('long', long); p.classList.toggle('up', long && p.scrollTop > 4); const rest = max - p.scrollTop; p.classList.toggle('more', long && rest > 4); p.style.setProperty('--lift', Math.min(22, Math.max(6, p.scrollTop)) + 'px'); p.style.setProperty('--fade', Math.min(46, Math.max(14, rest)) + 'px'); };
const eyes = new ResizeObserver(L => { const P = new Set(L.map(e => e.target.closest('.rolls'))); requestAnimationFrame(() => P.forEach(p => p?.isConnected && mark(p))); });
GC.watchPanes = el => panes(el).forEach(p => { eyes.observe(p); [...p.children].forEach(x => eyes.observe(x)); mark(p); });
addEventListener('scroll', e => { if (e.target.matches?.('.rolls')) mark(e.target); }, { capture: true, passive: true });
/* the part that can still move this way: the explanation before the question */
GC.paneFor = step => { const r = deskNow(); return r && panes(r).find(p => p.matches('.long') && (step > 0 ? p.scrollHeight - p.clientHeight - p.scrollTop > 2 : p.scrollTop > 0)); };
let aim = 0, aimAt = 0, aimP = null;
GC.glide = (p, dy, smooth) => { const now = performance.now(); if (aimP !== p || now - aimAt > 220) aim = p.scrollTop; aimP = p; aimAt = now; aim = Math.max(0, Math.min(p.scrollHeight - p.clientHeight, aim + dy)); p.scrollTo({ top: aim, behavior: smooth && !GC.calm ? 'smooth' : 'auto' }); };
/* the wheel moves the part that has more to read, wherever the pointer rests: after "Check my answer" it rests on the button, far from the explanation */
addEventListener('wheel', e => { if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || !e.target.closest?.('#app,#hud') || document.querySelector('dialog[open]')) return; const r = deskNow(); if (!r) return;
  for (let n = e.target; n && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return; /* this part scrolls by itself */
  const p = panes(r).find(x => x.matches('.long')); if (p) GC.glide(p, e.deltaY * [1, 32, innerHeight * .8][e.deltaMode], Math.abs(e.deltaY) >= 90 && Math.abs(e.wheelDeltaY || 0) % 120 === 0); }, { passive: true });
/* a question drawn again (checked, helped, marked) keeps its place: GC.keepPane(el, true) before drawing, call what it returns after */
GC.keepPane = (el, same) => { const y = same && el.querySelector('.qz-q')?.scrollTop || 0; return () => { const q = el.querySelector('.qz-q'); if (q && y) q.scrollTop = y; }; };
/* after every drawing: where the screen starts in the window (for low windows), the fades, and the current number in sight */
GC.qzSet = el => { if (el.closest('dialog')) return; el.style.setProperty('--qt', Math.round(el.getBoundingClientRect().top) + 'px'); GC.watchPanes(el); const p = el.querySelector('.qz-nav .palette'), c = p?.querySelector('[aria-current]'); if (c && p.scrollWidth > p.clientWidth) p.scrollLeft = c.offsetLeft - p.offsetLeft - (p.clientWidth - c.offsetWidth) / 2;
  if (c && p.scrollHeight > p.clientHeight + 4) p.scrollTop += c.getBoundingClientRect().top - p.getBoundingClientRect().top - (p.clientHeight - c.offsetHeight) / 2; };
addEventListener('resize', () => { document.querySelectorAll('.qz').forEach(GC.qzSet); document.querySelectorAll('.pz').forEach(el => { el.querySelector('.toy').style.removeProperty('--fig'); GC.watchPanes(el); }); });
addEventListener('scroll', () => { if (wideQ() && !desk()) document.querySelectorAll('.qz').forEach(el => el.style.setProperty('--qt', Math.round(el.getBoundingClientRect().top) + 'px')); }, { passive: true });
/* a new question: if its last option hides behind the buttons, move the page up, but never past the top of the question. deep = something has just been added at the end, so show that */
GC.qzFit = (el, deep) => { const b = el.querySelector('.qz-q'), g = el.querySelector('.qz-go'); if (!b || !g || el.closest('dialog')) return; if (desk()) { if (deep) b.scrollTo({ top: b.scrollHeight, behavior: GC.calm ? 'auto' : 'smooth' }); return; }
  const y = Math.min(b.lastElementChild.getBoundingClientRect().bottom - g.getBoundingClientRect().top + 14, deep ? 9999 : el.getBoundingClientRect().top - (GC.phone() ? 66 : 80)); if (y > 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
/* another question on the same screen: start at its top, however far down the last one went */
GC.qzTurn = el => { if (desk()) return; const y = el.getBoundingClientRect().top - (GC.phone() ? 66 : 80); if (y < 0) scrollBy(0, y); GC.qzFit(el); };
/* help or an explanation has come: on wide screens it is in view already, and a clue moves to the top of its part. In one column, move just far enough to show where it begins */
GC.qzShow = el => { if (el.querySelector('.qz-f.sol')) { el.querySelector('.qz-q').classList.add('in'); if (!wideQ()) scrollBy(0, el.getBoundingClientRect().top - (GC.phone() ? 66 : 80)); return; } const a = el.querySelector('.qz-a'); if (!a || !a.firstChild) return; a.classList.add('in'); if (el.closest('dialog')) return;
  if (wideQ()) { const c = a.querySelector('.hp-clue'); if (c && desk()) a.scrollTop += c.getBoundingClientRect().top - a.getBoundingClientRect().top - 30; return; }
  const y = a.getBoundingClientRect().top - innerHeight * .5; if (y > 0) scrollBy({ top: y, behavior: GC.calm ? 'auto' : 'smooth' }); };
GC.typing = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
/* phones: the same width as in css/pages.css */
GC.two = (wide, narrow) => `<span class="wt">${wide}</span><span class="nt">${narrow}</span>`;
GC.phone = () => matchMedia('(max-width:700px)').matches;
GC.dialog = (html, btn = 'Close', then, over) => {
  /* only replace an earlier one of these; never other dialogs such as the plan drawer */
  if (!over) GC.$('dialog.gc-dlg')?.remove(); /* over: on top of it */
  const d = document.createElement('dialog'); d.className = 'gc-dlg'; d.innerHTML = `<div class="dlg">${html}${btn ? `<button class="btn${/class="btn[ "]/.test(html) ? ' ghost' : ''}" data-x>${btn}</button>` : ''}<button class="x" data-x aria-label="Close">&times;</button></div>`;
  document.body.append(d); d.showModal();
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x], a[href^="#"]')) d.close(); });
  d.addEventListener('close', () => { d.remove(); then && then(); });
  return d;
};
}
