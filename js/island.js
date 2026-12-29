/* The page of one island (#os): the drawing with its topics, the titles that stay in their frames, the doodle that comes to the topic you point at, the card beside it */
{
const { $, $$ } = GC;
const S = () => GC.state();

/* The frame of a topic never grows with its title. A title that needs more room is set a little smaller, half a pixel at a time, until nothing sticks out,
   nothing is covered and no handle or door is pushed away. The titles of an island keep one size as long as that size is big enough to read well */
const FRAME = '.plaque,.label,.word,.plate2,.board3,.hface,.slab,.pit,.stall,.box';
const crowded = a => { const t = $('.ttl', a), g = document.createRange(), B = e => e.getBoundingClientRect(); g.selectNodeContents(t); const L = [...g.getClientRects()].filter(r => r.width > 1); if (!L.length) return false; const f = B(t.closest(FRAME) || a);
  if (Math.max(...L.map(r => r.bottom)) > f.bottom - 3 || Math.max(...L.map(r => r.right)) > f.right - 3 || f.bottom > B(a).bottom + 1) return true;
  return $$('.pull,.door,.hot,.st,.pc,.meter,.stamp', a).some(o => { const q = B(o); if (q.width < 3) return false; if (o.matches('.pull,.door') && q.bottom > B(o.parentElement).bottom + 1) return true;
    return L.some(r => Math.min(r.right, q.right) - Math.max(r.left, q.left) > 2 && Math.min(r.bottom - 4, q.bottom) - Math.max(r.top + 4, q.top) > 1); }); };
GC.fitTitles = app => { const box = $('.yd-scene', app), A = $$('.yd-scene li>a', app).filter(a => $('.ttl', a)), T = A.map(a => $('.ttl', a)); if (!A.length) return;
  const fit = () => { if (!box.isConnected) return; T.forEach(t => { t.style.fontSize = t.style.hyphens = ''; }); const base = parseFloat(getComputedStyle(T[0]).fontSize), low = 14;
    const own = A.map((a, i) => { let v = base; while (v > low && crowded(a)) { v -= .5; T[i].style.fontSize = v + 'px'; } if (v <= low && crowded(a)) T[i].style.hyphens = 'auto'; return v; }), all = Math.max(Math.min(base, 17.5), Math.min(...own)); T.forEach((t, i) => { const v = Math.min(all, own[i]); t.style.fontSize = v < base ? v + 'px' : ''; }); };
  let w = 0, h = 0; fit(); document.fonts?.ready.then(fit); const ro = new ResizeObserver(() => { if (!box.isConnected) return ro.disconnect(); const x = box.clientWidth, y = innerWidth > 700 ? box.clientHeight : 0; if (x === w && y === h) return; w = x; h = y; requestAnimationFrame(fit); }); ro.observe(box); };
/* The doodle of an island. It waits at the topic that is next, and comes to the topic you point at or tab to.
   svg faces right, box is its viewBox, head the top of its head for a hat from the harbour: [x, y, size, turn], w its width as a share of the scene. at(a, h) is where it stands at a topic: left and top in the window, h its height.
   home: where it lives while nobody points (Databases). fly: it flies instead of hopping. on(a): something else that answers */
GC.runner = (app, o) => { const box = $('.yd-scene', app), A = $$('.yd-scene li>a', app); if (!box || !A.length) return;
  const w = document.createElement('div'); w.className = `walker${o.fly ? ' fly' : ''}`; w.setAttribute('aria-hidden', 'true'); w.innerHTML = `<div class="w-flip"><svg viewBox="${o.box}">${o.svg}${GC.hatOn(o.head)}</svg></div>`; box.append(w);
  const start = Math.max(0, A.findIndex(a => a.matches('.nextup,.up'))); let at = -1, x0 = 0, y0 = 0, done, back;
  const go = (i, now) => { if (!box.isConnected) return; clearTimeout(back); const b = box.getBoundingClientRect(); w.style.width = Math.max(o.min || 40, Math.min(o.max || 64, b.width * o.w)) + 'px';
    const [px, py] = i < 0 ? o.home() : o.at(A[i], w.offsetHeight), x = Math.min(px - b.left, b.width - w.offsetWidth + (o.over || 16)), y = py - b.top, d = Math.hypot(x - x0, y - y0), ms = now || GC.calm ? 0 : Math.min(1500, 300 + d * (o.fly ? 1.1 : .9));
    if (!now && Math.abs(x - x0) > 4) w.classList.toggle('left', x < x0);
    w.style.transitionDuration = ms + 'ms'; w.style.transform = `translate(${x}px, ${y}px)`; w.style.setProperty('--ms', ms + 'ms'); w.classList.toggle('leap', !o.fly && Math.abs(y - y0) > 20); w.classList.toggle('walking', ms > 0);
    clearTimeout(done); done = setTimeout(() => { w.classList.remove('walking'); if (i < 0) o.asleep(true); }, ms); at = i; x0 = x; y0 = y; if (i >= 0 && o.on) o.on(A[i], now); };
  const come = i => { if (o.home && at < 0) o.asleep(false); if (i !== at) go(i); else clearTimeout(back); };
  A.forEach((a, i) => { a.addEventListener('pointerenter', () => come(i)); a.addEventListener('focus', () => come(i)); });
  if (o.home) box.addEventListener('pointerleave', () => { clearTimeout(back); back = setTimeout(() => go(-1), 1400); });
  const first = o.home ? -1 : start; if (o.home) o.asleep(true); requestAnimationFrame(() => go(first, true)); const ro = new ResizeObserver(() => { if (box.isConnected) requestAnimationFrame(() => go(at < 0 ? first : at, true)); else ro.disconnect(); }); ro.observe(box); };
/* ================= subject page: the whole island in one look =================
   content.theme brings the scene with every topic, and the ground that runs along the foot of the window. The scene names the topics and marks them (a star = asked often).
   Everything else about a topic is on the card beside it, which follows the pointer and the Tab key. Then the exam, the formula cards and the trial.
   On wide windows all of it fits the window exactly (css/island.css). The keys 1 to 9 open a topic, Enter opens the one on the card */
GC.subjectPage = (app, sub) => {
  GC.ready(sub.id);
  const c = GC.content[sub.id], th = c.theme, s = S(), cleared = c.topics.filter(t => s.cleared[t.id]).length, boss = s.boss[sub.id], won = boss?.won, ready = cleared >= 6 || won, next = c.topics.find(t => !s.cleared[t.id]);
  const L = c.topics.map((t, i) => ({ t, i, p: GC.tp(t), done: !!s.cleared[t.id], next: t === next }));
  const about = ({ t, i, p, done, next }) => { const R = [['Learn', p.cards, t.cards.length], ['Examples', p.worked, t.worked.length], ['Questions', p.right, t.qs.length]];
    return `<p class="tc-k">${done ? 'Cleared' : next ? 'Next up' : `Topic ${i + 1}`}${t.hot ? '<span><i class="tc-star"></i>Asked often</span>' : ''}</p><h2>${t.name}</h2><p class="tc-tag">${t.tag}</p>
      <ul class="tc-bars">${R.map(([k, a, b]) => `<li>${k}<b>${a} of ${b}</b><span class="meter"><i style="width:${Math.min(100, a / b * 100)}%"></i></span></li>`).join('')}</ul>
      <a class="btn" href="#${t.id}">${done ? 'Open again' : R.some(r => r[1]) ? 'Continue' : 'Start'}${GC.key('Enter')}</a>`; };
  app.innerHTML = `<section class="yard yd">${th.ground ? `<div class="yd-ground" aria-hidden="true">${th.ground}</div>` : ''}<div class="wrap yd-one">
    <div class="yard-top"><a class="yd-back" href="#"><span aria-hidden="true">${GC.boat(GC.rank(GC.xp()), 46, true)}</span><b><i>Back to </i>the sea</b></a><div><h1>${sub.place}</h1><p class="yd-name">${sub.name}</p></div><p class="lead">${sub.line}</p></div>
    <dl class="plate"><div><dt>Worth about</dt><dd>${Math.round(sub.avg)} marks</dd></div><div><dt>Cleared</dt><dd>${cleared} of ${c.topics.length}</dd></div></dl>
    <div class="yd-scene">${th.scene(L)}</div>
    <div class="yd-side"><section class="yd-topic" aria-label="About this topic"></section>
      <section class="boss yd-boss ${ready ? 'ready' : ''}"><div class="yd-exam"><h2>${th.exam}</h2>
        ${ready ? `<p>${won ? `Golden key won, ${boss.best}%.<br><button type="button" class="linky" id="cert">Certificate</button>` : `10 questions, 15 min.<br>${boss ? `Best ${boss.best}%, 60% wins.` : '60% wins the key.'}`}</p><a class="btn sm hot" href="#${sub.id}-boss">${won ? 'Take it again' : 'Start the exam'}</a>`
          : `<p><b>${6 - cleared} more</b> cleared topic${6 - cleared > 1 ? 's' : ''} and ${th.unlock}.</p>`}</div><div class="yd-pic">${GC.beast(sub.id, won ? 'tame' : ready ? 'wild' : 'hidden')}</div></section>
      <div class="yd-tiles">${GC.deckTile(sub)}${GC.trialTile(sub)}</div></div></div></section>`;
  /* a topic nobody has started shows no "0%" */
  const A = $$('.yd-scene li>a', app); A.forEach((a, i) => { if (!L[i].p.pct) a.classList.add('fresh'); });
  const card = $('.yd-topic', app); let on = -1; const show = i => { if (i === on || !L[i]) return; on = i; card.innerHTML = about(L[i]); A.forEach((a, k) => a.classList.toggle('on', k === i)); };
  GC.pointAt(A, show); show(Math.max(0, L.findIndex(x => x.next)));
  GC.fitTitles(app);
  th.after && th.after(app);
  $('#cert', app)?.addEventListener('click', () => GC.certificate(sub)); $('[data-trial]', app)?.addEventListener('click', () => GC.trialInfo(sub));
  /* straight after a won exam: show the boss, now beaten, and let the picture pop once */
  if (GC._justWon === sub.id) { GC._justWon = null; const b = $('.boss', app); b.classList.add('just-won'); requestAnimationFrame(() => b.scrollIntoView({ block: 'nearest', behavior: GC.calm ? 'auto' : 'smooth' })); }
};
}
