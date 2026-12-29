/* The Bazaar scene: a street of market stalls under bunting, a parrot that flies to the stall you point at */
{
const { C, T } = GC, K = C.navy, N = `stroke="${K}" stroke-width="3" stroke-linejoin="round"`, W = '#fff', R = C.red;
const FLAG = ['#B8409C', '#F58A1F', '#3A93E0', '#12805C', '#FFC72C', '#E23B1E'];
/* the parrot of the market: it sits on the awning of a stall. It faces right, its feet are at 0 0 */
const bird = `<path d="M-14-14q-22 4-34 18 20 2 38-8z" fill="#1769B0" ${N}/><path class="wing far" d="M4-26Q20-56 38-54q-6 10 0 18-14 2-20 18z" fill="#B3260F" ${N}/><path d="M-6 0v-6M6 0v-6" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M-20-16q2-26 18-34 4-20 22-20 20 2 20 22-2 12-12 16-2 28-28 28-20 0-20-12z" fill="${R}" ${N}/><path d="M36-56q14 0 14 12-2 8-8 10 0-10-10-12z" fill="#F58A1F" ${N}/><circle cx="26" cy="-54" r="8" fill="${W}" stroke="${K}" stroke-width="2.500"/><circle cx="28" cy="-54" r="3.500" fill="${K}"/><path d="M8-68q-4-14 6-20 2 6 6 6 2-8 10-8-4 10 0 16" fill="${C.yel}" ${N}/>
  <path class="wing" d="M8-34q-24 0-34 24 18 8 32-2 10-8 2-22z" fill="#12805C" ${N}/>`;
GC.content.ga.theme = {
  exam: 'The Haggler’s bargain', examThe: 'the Haggler’s bargain', bossName: 'the Haggler', bossShort: 'The Haggler', unlock: 'the stall opens', winLine: 'The Haggler pays full price for once, and the golden key is yours.', winBtn: 'Take the key',
  clearPic: t => GC.fig(300, 150, 'A shop sign that says Sold out', `<path d="M40 20h220l-14 34h-192z" fill="${(t.cols || [])[0] || '#B8409C'}" ${N}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${40 + i * 44} 20h22l-7 34h-15z" fill="#fff" opacity=".35"/>`).join('')}<path d="M60 54h180v76h-180z" fill="#F2DFC7" ${N}/><g transform="rotate(-8 150 92)"><rect x="64" y="66" width="172" height="52" fill="#fff" stroke="${R}" stroke-width="6"/>${T(150, 103, 'Sold out', { s: 32, f: R, w: 800 })}</g>`),
  clearLine: (n, all) => `${n} of ${all} stalls are sold out.`,
  ground: '<p class="ground street"></p>',
  scene: L => `<div class="bunting" aria-hidden="true"><svg viewBox="0 0 1200 70" preserveAspectRatio="none"><path d="M0 8Q300 46 600 8T1200 8" fill="none" stroke="${K}" stroke-width="3"/>${Array.from({ length: 24 }, (_, i) => { const x = 25 + i * 50, u = (x % 600) / 600, yy = 8 + 76 * u * (1 - u); return `<path d="M${x - 14} ${yy.toFixed(0)}h28l-14 26z" fill="${FLAG[i % 6]}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`; }).join('')}</svg></div>
    <ol class="bazaar">${L.map(({ t, i, p, done, next }) => `<li><a class="stall" href="#${t.id}" style="--c:${t.cols[0]};--c2:${t.cols[1]}"><span class="awning"></span><span class="num">${i + 1}</span><span class="ttl">${t.name}</span><span class="sub">${t.tag}</span><span class="foot">${t.hot ? '<em class="hot">Asked often</em>' : '<em class="lite">Good to know</em>'}<span class="meter" role="img" aria-label="${p.pct}% done"><i style="width:${p.pct}%"></i></span></span>${done ? '<span class="stamp">Sold out</span>' : next ? '<span class="flag">Next up</span>' : ''}</a></li>`).join('')}</ol>`,
  after: app => GC.runner(app, { box: '-52 -94 106 97', head: [18, -68, .66, 8], svg: bird, w: .068, min: 40, max: 56, fly: 1, at: (a, h) => { const r = a.closest('li').getBoundingClientRect(); return [r.left + r.width * .3, r.top - 7 - h + 4]; } })
};
}
