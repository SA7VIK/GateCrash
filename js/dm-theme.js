/* The Standing Stones scene: nine carved stones on a green hill at sunrise, and some sheep. Cleared topics light up */
{
const { $, $$, C, T } = GC, K = C.navy, N = `stroke="${K}" stroke-width="3" stroke-linejoin="round"`, W = '#fff', Y = C.yel, R = C.red, GR = '#4F7F22', ST = '#B4BDB0', SD = '#8E9A8B';
/* a sheep, standing at x, y (its feet). m: awake, asleep or glad */
const sheep = GC.sheep = (x, y, o = {}) => { const k = o.k || 1, F = `stroke="${K}" stroke-width="${3 / k}" stroke-linejoin="round" stroke-linecap="round"`; return `<g transform="translate(${x} ${y}) scale(${o.flip ? -k : k} ${k})"><path d="M-17 0v-16M-7 0v-14M9 0v-14M18 0v-16" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M-30-22q-8-12 4-18 2-14 16-12 8-9 18-2 13-3 15 9 11 6 4 18 2 13-13 13-8 8-18 2-10 6-17-1-10 1-9-9z" fill="${W}" ${F}/><g class="nod"><path d="M22-50q-6-14 10-15 18-1 18 15-1 15-13 15-11-1-15-15z" fill="${K}"/><path d="M22-56l-10-5 4 11zM48-58l11-4-5 11z" fill="${K}" ${F}/>${o.m === 'glad' ? `<path d="M29-52q3-5 6 0M39-52q3-5 6 0" fill="none" stroke="${W}" stroke-width="2.4" stroke-linecap="round"/>` : o.m === 'asleep' ? `<path d="M29-52h6M39-52h6" stroke="${W}" stroke-width="2.4" stroke-linecap="round"/>` : `<circle cx="32" cy="-52" r="3.4" fill="${W}"/><circle cx="42" cy="-52" r="3.4" fill="${W}"/><circle cx="33" cy="-52" r="1.5" fill="${K}"/><circle cx="43" cy="-52" r="1.5" fill="${K}"/>`}</g></g>`; };
/* the carvings, 200 x 110. f is the colour inside the lines */
const dot = (x, y, f, r = 12) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, G = (f, s) => `<g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${s}</g>`;
const RUNE = {
  'dm-prop': f => G(f, `${dot(46, 55, f, 26)}${dot(154, 55, 'none', 26)}<path d="M84 55h32M106 45l11 10-11 10"/>`),
  'dm-pred': f => G(f, `<path d="M30 14l30 80 30-80M42 46h36" /><path d="M116 14h48v80h-48M124 54h40" /><circle cx="60" cy="4" r="0"/>`),
  'dm-set': f => G(f, `<path d="M100 22a38 38 0 0 1 0 66a38 38 0 0 1 0-66z" fill="${f}"/><circle cx="80" cy="55" r="38"/><circle cx="120" cy="55" r="38"/>`),
  'dm-pos': f => G(f, `<path d="M100 98L56 55L100 12L144 55Z"/>${[[100, 98], [56, 55], [144, 55], [100, 12]].map(([x, y]) => dot(x, y, f, 10)).join('')}`),
  'dm-grp': f => G(f, `<circle cx="100" cy="55" r="46" fill="${f}"/><path d="M100 55V24M100 55l22 14M100 9v6M100 95v6M54 55h6M140 55h6"/>`),
  'dm-gr': f => G(f, `<path d="M66 96h68V48H66zM66 48l34-34 34 34M66 96l68-48M134 96L66 48"/>${[[66, 96], [134, 96], [66, 48], [134, 48], [100, 14]].map(([x, y]) => dot(x, y, f, 8)).join('')}`),
  'dm-mc': f => G(f, `${[20, 55, 90].map((y, i) => `<path d="M56 ${y}L144 ${[55, 20, 90][i]}"/>`).join('')}${[20, 55, 90].map((y, i) => dot(56, y, f, 11) + dot(144, y, f, 11)).join('')}`),
  'dm-cnt': f => G(f, `<path d="M52 12h96v86H52zM84 12v86M116 12v86M52 41h96M52 70h96" stroke-width="3.5"/><path d="M52 98h32V70h32V41h32V12" stroke-width="9"/>${dot(148, 12, f, 9)}${dot(52, 98, f, 9)}`),
  'dm-rec': f => G(f, `<path d="M36 98h26V78h26V58h26V38h26V18h26v80z" fill="${f}"/>`)
};
const tuft = (x, y) => `<path d="M${x} ${y}q-2-12-9-17M${x} ${y}q0-14 1-22M${x} ${y}q3-11 11-15" fill="none" stroke="${GR}" stroke-width="4" stroke-linecap="round"/>`;
const bloom = (x, y, f) => `<path d="M${x} ${y}v16" stroke="${GR}" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="8" fill="${f}" ${N}/><circle cx="${x}" cy="${y}" r="2.6" fill="${K}"/>`;
const hill = `<svg class="dawn" viewBox="0 0 1400 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="700" cy="196" r="128" fill="${Y}" stroke="${K}" stroke-width="4"/>${Array.from({ length: 13 }, (_, i) => { const a = Math.PI + i * Math.PI / 12; return `<path d="M${700 + Math.cos(a) * 146} ${196 + Math.sin(a) * 146}L${700 + Math.cos(a) * 168} ${196 + Math.sin(a) * 168}" stroke="${Y}" stroke-width="9" stroke-linecap="round"/>`; }).join('')}<path d="M0 170q190-74 420-16 210 50 420-6 260-66 560 16v70H0z" fill="#9CC46A" stroke="${K}" stroke-width="4"/><path d="M0 214q340-58 700-40t700 30v30H0z" fill="#7BAF3A" stroke="${K}" stroke-width="4"/>${[[210, 150, 24], [250, 148, 34], [292, 152, 22], [1090, 138, 30], [1136, 140, 22]].map(([x, y, h]) => `<path d="M${x} ${y + 6}v${-h}q10-9 20 0v${h}z" fill="${SD}" stroke="${K}" stroke-width="3"/>`).join('')}</svg>`;
const stone = ({ t, i, p, done, next }) => `<li><a class="slab${done ? ' lit' : next ? ' nextup' : ''}" href="#${t.id}"><span class="carv" aria-hidden="true"><svg viewBox="0 0 200 110">${RUNE[t.id](done ? Y : next ? W : ST)}</svg></span><span class="ttl">${i + 1}. ${t.name}</span><span class="sub">${t.tag}</span><span class="foot">${t.hot ? '<em class="hot">Asked often</em>' : '<em class="lite">Good to know</em>'}<span class="st">${done ? 'It glows' : next ? 'Next up' : p.pct + '%'}</span></span></a><svg class="turf" viewBox="0 0 260 64" aria-hidden="true">${tuft(22, 58)}${tuft(236, 60)}${done ? bloom(48, 40, R) + bloom(70, 46, Y) + bloom(212, 42, W) : ''}</svg></li>`;

GC.content.dm.theme = {
  exam: 'The riddle of the giant', examThe: 'the riddle of the giant', bossName: 'the Old Stone Giant', bossShort: 'The Old Stone Giant', unlock: 'the middle of the circle wakes up', winLine: 'You solved its last riddle. The giant laughs so loudly that the moss falls off, and then it lets the sheep climb on its head.', winBtn: 'Back to the stones',
  clearPic: t => GC.fig(300, 170, `${t.name}: the carving on the stone glows`, `<rect x="4" y="4" width="292" height="162" rx="8" fill="#CBE8E4" ${N}/><path d="M6 130q140-34 288 0v28q0 6-8 6H14q-8 0-8-8z" fill="#7BAF3A" ${N}/><path d="M58 150Q48 30 104 18q52-12 92 4 50 18 42 128z" fill="${ST}" ${N}/><g style="color:${K}"><svg x="78" y="30" width="144" height="84" viewBox="0 0 200 110">${RUNE[t.id](Y)}</svg></g>${tuft(50, 154)}${tuft(246, 156)}${bloom(268, 132, R)}${sheep(44, 158, { k: .62, m: 'glad' })}`),
  clearLine: (n, all) => `${n} of ${all} stones glow.`,
  ground: hill + '<i class="lawn"></i>',
  scene: L => `<div class="henge"><ol class="slabs">${L.map(stone).join('')}</ol></div>`,
  /* one sheep walks the circle: it waits at the stone that is next up, hops to any stone you point at or tab to, and grazes when it gets there */
  after: app => {
    const box = $('.slabs', app), L = $$('.slabs li', app); if (!box || !L.length) return;
    const w = document.createElement('div'); w.className = 'walker'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = `<div class="w-flip"><svg viewBox="-34 -70 96 72">${sheep(0, 0)}</svg></div>`; box.append(w);
    let at = -1, x0 = 0, y0 = 0, done;
    const spot = i => { const b = box.getBoundingClientRect(), r = L[i].getBoundingClientRect(); return [r.left - b.left + (r.width > 170 && innerWidth > 700 ? r.width - 24 : r.width * .5 - 34), r.bottom - b.top - 72]; };
    const go = (i, now) => {
      if (!box.isConnected) return; const [x, y] = spot(i), d = Math.hypot(x - x0, y - y0);
      if (!now && Math.abs(x - x0) > 4) w.classList.toggle('left', x < x0);
      const ms = now || GC.calm ? 0 : Math.min(1500, 320 + d * .9);
      w.style.transitionDuration = ms + 'ms'; w.style.transform = `translate(${x}px, ${y}px)`;
      clearTimeout(done); w.style.setProperty('--ms', ms + 'ms'); w.classList.toggle('leap', Math.abs(y - y0) > 20); w.classList.toggle('walking', ms > 0); done = setTimeout(() => w.classList.remove('walking'), ms);
      at = i; x0 = x; y0 = y;
    };
    const start = Math.max(0, L.findIndex(li => li.querySelector('.nextup')));
    L.forEach((li, i) => { li.addEventListener('pointerenter', () => go(i)); li.addEventListener('focusin', () => go(i)); });
    requestAnimationFrame(() => go(start, true));
    const ro = new ResizeObserver(() => { if (box.isConnected) go(at < 0 ? start : at, true); else ro.disconnect(); }); ro.observe(box);
  },
  bossPic: won => GC.fig(440, 300, won ? 'The Old Stone Giant smiles. A sheep stands on its head' : 'The Old Stone Giant: a giant built from standing stones, with glowing eyes', `
  <rect width="440" height="300" fill="${won ? '#CBE8E4' : '#223A4A'}"/>${won ? `<circle cx="360" cy="62" r="34" fill="${Y}" ${N}/>` : `<circle cx="366" cy="56" r="26" fill="#FFF3DC"/><circle cx="378" cy="48" r="23" fill="#223A4A"/>${[[40, 40], [92, 22], [70, 92], [412, 120], [318, 24]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join('')}`}
  <path d="M0 262q110-34 220-22t220 10v50H0z" fill="${won ? '#7BAF3A' : '#3E6234'}" ${N}/>
  <path d="M150 284q-6-42 4-60h46q8 26 2 60zM238 284q-4-40 2-60h48q8 26 2 60z" fill="${SD}" stroke="${K}" stroke-width="4"/>
  <path d="${won ? 'M112 134q-40-30-54-84 14-16 34-6 20 48 46 62zM328 134q40-30 54-84-14-16-34-6-20 48-46 62z' : 'M122 128q-56 30-54 104 16 14 36 4 6-58 42-76zM318 128q56 30 54 104-16 14-36 4-6-58-42-76z'}" fill="${SD}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M116 236q-12-82 12-122 92-22 184 0 24 40 12 122-100 16-208 0z" fill="${ST}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M138 128q-12-74 24-96 58-16 116 0 36 22 24 96-82 14-164 0z" fill="#C6CEC2" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M152 58q6-30 34-34-2 14 10 16 2-14 14-19 4 14 18 14 4-10 18-12-2 16 14 18-2-8 4-14 18 10 24 32-18 10-30 2-12 12-26 0-14 10-26-1-14 12-28 2-12 8-26-4z" fill="#7BAF3A" ${N}/>
  ${won ? `<path d="M172 88q12-14 26 0M242 88q12-14 26 0" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M186 106q34 26 68 0z" fill="${K}"/>` : `<path d="M166 74l36 10M274 74l-36 10" stroke="${K}" stroke-width="8" stroke-linecap="round"/><g class="stare"><circle cx="186" cy="92" r="11" fill="${Y}" stroke="${K}" stroke-width="4"/><circle cx="254" cy="92" r="11" fill="${Y}" stroke="${K}" stroke-width="4"/></g><path d="M186 118h68" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`}
  ${['∀', '∃', '∑'].map((t, i) => T(160 + i * 60, 196, t, { s: 40, f: won ? K : Y })).join('')}${won ? sheep(212, 42, { k: .5, m: 'glad' }) + sheep(60, 284, { m: 'glad', k: .9 }) + sheep(376, 288, { m: 'glad', flip: 1, k: .9 }) + bloom(120, 270, R) + bloom(312, 272, Y) : sheep(52, 284, { m: 'asleep', k: .8 })}${tuft(26, 292)}${tuft(404, 292)}`)
};
}
