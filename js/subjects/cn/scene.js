/* Signal Point scene: a lighthouse whose beam turns to the flag you point at, and nine real signal flags */
{
const { $, $$, C, mail } = GC, N = `stroke="${C.navy}" stroke-width="3" stroke-linejoin="round"`, B = '#1F5FBF', R = C.red, Y = C.yel, W = '#fff', K = C.navy;
/* each topic flies the international signal flag of its first letter, drawn in a 240 x 150 space */
const flag = {
  'cn-layer': ['L', `<path d="M0 0h240v170H0z" fill="${Y}"/><path d="M120 0h120v80H120zM0 80h120v90H0z" fill="${K}"/>`],
  'cn-switch': ['S', `<path d="M0 0h240v170H0z" fill="${W}"/><path d="M62 42h116v76H62z" fill="${B}"/>`],
  'cn-error': ['E', `<path d="M0 0h240v80H0z" fill="${B}"/><path d="M0 80h240v90H0z" fill="${R}"/>`],
  'cn-mac': ['M', `<path d="M0 0h240v170H0z" fill="${B}"/><path d="M-10-4L250 164M250-4L-10 164" stroke="${W}" stroke-width="34"/>`],
  'cn-route': ['R', `<path d="M0 0h240v170H0z" fill="${R}"/><path d="M120-10v190M-10 80h260" stroke="${Y}" stroke-width="36"/>`],
  'cn-ip': ['I', `<path d="M0 0h240v170H0z" fill="${Y}"/><circle cx="120" cy="80" r="42" fill="${K}"/>`],
  'cn-tcp': ['T', `<path d="M0 0h80v170H0z" fill="${R}"/><path d="M80 0h80v170H80z" fill="${W}"/><path d="M160 0h80v170h-80z" fill="${B}"/>`],
  'cn-cong': ['C', `<path d="M0 0h240v170H0z" fill="${B}"/><path d="M0 34h240v92H0z" fill="${W}"/><path d="M0 64h240v32H0z" fill="${R}"/>`],
  'cn-web': ['W', `<path d="M0 0h240v170H0z" fill="${B}"/><path d="M36 34h168v92H36z" fill="${W}"/><path d="M78 60h84v40H78z" fill="${R}"/>`] };
const edge = 'M2 14q58-22 118 0t118 0v132q-60 22-118 0t-118 0z';
const cloth = id => `<svg class="cloth" viewBox="-4 -2 248 166" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Signal flag ${flag[id][0]}"><defs><clipPath id="fl-${id}"><path d="${edge}"/></clipPath></defs><g clip-path="url(#fl-${id})">${flag[id][1]}<path d="M62 0q44 80 0 170h44q40-90 0-170zM190 0q36 80 0 170h60V0z" fill="${K}" opacity=".13"/></g><path d="${edge}" fill="none" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></svg>`;
const gull = (x, y, s = 1) => `<path d="M${x} ${y}q${12 * s} ${-14 * s} ${22 * s} 0q${10 * s} ${-14 * s} ${22 * s} 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
const boat = (x, y, f, d = 1) => `<g transform="translate(${x} ${y}) scale(${d} 1)"><path d="M-46 0h92l-16 26h-58z" fill="${f}" ${N}/><path d="M6 0v-58" stroke="${K}" stroke-width="5"/>${mail(-32, -30, 34, 24, W)}<path d="M10-56l34 44h-34z" fill="${W}" ${N}/></g>`;

GC.content.cn.theme = {
  exam: 'The swallowed post', examThe: 'the swallowed post', bossName: 'the Pelican', bossShort: 'The Pelican', unlock: 'the Pelican lands', winLine: 'Every letter is back, and from today the Pelican flies the post for you.', winBtn: 'Take the letters',
  clearPic: t => GC.fig(300, 150, `The signal flag for ${t.name} is up`, `<path d="M34 4v144" stroke="${K}" stroke-width="8"/><path d="M34 6v140" stroke="#F2E3C2" stroke-width="3"/><g transform="translate(40 4) scale(.86)"><defs><clipPath id="clr"><path d="${edge}"/></clipPath></defs><g clip-path="url(#clr)">${flag[t.id][1]}</g><path d="${edge}" fill="none" stroke="${K}" stroke-width="5"/></g>${gull(250, 30)}${gull(262, 62, .7)}`),
  clearLine: (n, all) => `${n} of ${all} signals received.`,
  ground: `<svg class="surf" viewBox="0 0 1600 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${gull(1180, 22)}${gull(1260, 46, .7)}${boat(520, 78, C.org)}${boat(1130, 84, C.teal, -1)}<path d="M0 96q50-26 100 0${' t100 0'.repeat(15)}v120H-9z" fill="#3A93E0" ${N}/>${boat(820, 112, R)}<path d="M0 138q50-26 100 0${' t100 0'.repeat(15)}v80H-9z" fill="#1769B0" ${N}/></svg>`,
  scene: L => `<div class="point"><div class="lhouse" aria-hidden="true"><svg class="lamp" viewBox="0 0 200 170"><path d="M100 4v24" stroke="${K}" stroke-width="6"/><path d="M42 72q6-46 58-48 52 2 58 48z" fill="${R}" ${N}/><path d="M54 72h92v58H54z" fill="#FFE27A" ${N}/><path d="M84 72v58M116 72v58" stroke="${K}" stroke-width="3"/><circle cx="100" cy="101" r="17" fill="${W}" ${N}/><path d="M26 130h148v14H26zM40 144h120v26H40z" fill="${K}"/></svg><i class="stem"></i><svg class="reefs" viewBox="0 0 200 60"><path d="M0 60q4-34 34-30 14-26 44-18 30-18 56 4 34-8 44 18 20 4 22 26z" fill="#5B6B85" ${N}/></svg></div><i class="ray" aria-hidden="true"></i>
    <ol class="flags">${L.map(({ t, i, p, done, next }) => `<li><a class="sigflag${done ? ' got' : next ? ' nextup' : ''}" href="#${t.id}">${cloth(t.id)}<span class="word"><span class="ttl">${i + 1}.&nbsp;${t.name}</span><span class="sub">${t.tag}</span><span class="foot">${t.hot ? '<em class="hot">Asked often</em>' : '<em class="lite">Good to know</em>'}<span class="st">${done ? 'Received' : next ? 'Next up' : p.pct + '%'}</span></span></span></a></li>`).join('')}</ol></div>`,
  after: app => { const box = $('.point', app), ray = $('.ray', app), lamp = $('.lamp', app), L = $$('.sigflag', app); let at = Math.max(0, L.findIndex(m => m.classList.contains('nextup')));
    const put = () => { if (!box.isConnected) return ro.disconnect(); const b = box.getBoundingClientRect(), a = lamp.getBoundingClientRect(), f = $('.cloth', L[at]).getBoundingClientRect(), x = a.left + a.width / 2 - b.left, y = a.top + a.height * .59 - b.top, dx = f.left + f.width / 2 - b.left - x, dy = f.top + f.height / 2 - b.top - y; ray.style.cssText = `left:${x}px;top:${y}px;width:${Math.hypot(dx, dy) + f.width * .34}px;transform:rotate(${Math.atan2(dy, dx)}rad)`; L.forEach((m, i) => m.classList.toggle('seen', i === at)); };
    const ro = new ResizeObserver(put); ro.observe(box); L.forEach((m, i) => m.onpointerenter = m.onfocus = () => { at = i; put(); }); put(); }
};
}
