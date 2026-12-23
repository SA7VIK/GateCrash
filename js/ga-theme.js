/* The Bazaar scene: a street of market stalls under bunting, and the Haggler, a parrot who never pays full price */
{
const { $, $$, C, T } = GC, K = C.navy, N = `stroke="${K}" stroke-width="3" stroke-linejoin="round"`, W = '#fff', Y = C.yel, R = C.red;
const FLAG = ['#B8409C', '#F58A1F', '#3A93E0', '#12805C', '#FFC72C', '#E23B1E'];
/* the Haggler: a parrot in a turban with a pair of scales. won: the scales tip to your side and it smiles */
const parrot = won => `<g transform="translate(220 44)">
  <path d="M-60 214q-30-40-10-110 20-70 70-80t70 80q20 70-10 110z" fill="#12805C" ${N}/>
  <path d="M-22 214q-12-54 22-96 34 42 22 96z" fill="#FFC72C" ${N}/>
  <path d="M60 104q40 26 36 92l-26-10q4-50-22-62z" fill="#0B6B4F" ${N}/><path d="M-60 104q-40 26-36 92l26-10q-4-50 22-62z" fill="#0B6B4F" ${N}/>
  <circle cx="-26" cy="72" r="22" fill="${W}" ${N}/><circle cx="26" cy="72" r="22" fill="${W}" ${N}/>
  ${won ? `<path d="M-38 74q12-14 24 0M14 74q12-14 24 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="-22" cy="76" r="9" fill="${K}"/><circle cx="22" cy="76" r="9" fill="${K}"/><path d="M-50 46l40 10M50 46l-40 10" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`}
  <path d="M-16 96q16-12 32 0l-6 30q-10 14-20 0z" fill="#F58A1F" ${N}/><path d="M-16 96q16 10 32 0" fill="none" stroke="${K}" stroke-width="3"/>
  <path d="M-62 30q0-50 62-50t62 50q-30-14-62-14t-62 14z" fill="#B8409C" ${N}/><path d="M-62 30q62 22 124 0" fill="none" stroke="${K}" stroke-width="3"/><path d="M-30 4q30-16 60 0" fill="none" stroke="#F7D3EA" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="12" r="9" fill="${Y}" ${N}/><path d="M0 2q14-34 34-28" fill="none" stroke="#F58A1F" stroke-width="6" stroke-linecap="round"/>
</g>`;
const scales = won => { const tilt = won ? -9 : 9; return `<g transform="translate(366 150)"><path d="M0 0v110M-24 110h48" stroke="${K}" stroke-width="6" stroke-linecap="round"/><g transform="rotate(${tilt})"><path d="M-56 0h112" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M-56 0l-16 40h32zM56 0l-16 40h32z" fill="none" stroke="${K}" stroke-width="2"/><path d="M-76 40h40q-4 14-20 14t-20-14zM36 40h40q-4 14-20 14t-20-14z" fill="${Y}" ${N}/><circle cx="-56" cy="34" r="8" fill="${won ? Y : '#C9D4E0'}" ${N}/>${T(56, 37, '₹', { s: 20, w: 800 })}</g><circle cx="0" cy="0" r="7" fill="${R}" ${N}/></g>`; };
GC.content.ga.theme = {
  exam: 'The Haggler’s bargain', examThe: 'the Haggler’s bargain', bossName: 'the Haggler', bossShort: 'The Haggler', unlock: 'the stall opens', winLine: 'The Haggler pays full price for once, and the golden key is yours.', winBtn: 'Take the key',
  clearPic: t => GC.fig(300, 150, 'A shop sign that says Sold out', `<path d="M40 20h220l-14 34h-192z" fill="${(t.cols || [])[0] || '#B8409C'}" ${N}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${40 + i * 44} 20h22l-7 34h-15z" fill="#fff" opacity=".35"/>`).join('')}<path d="M60 54h180v76h-180z" fill="#F2DFC7" ${N}/><g transform="rotate(-8 150 92)"><rect x="64" y="66" width="172" height="52" fill="#fff" stroke="${R}" stroke-width="6"/>${T(150, 103, 'Sold out', { s: 32, f: R, w: 800 })}</g>`),
  clearLine: (n, all) => `${n} of ${all} stalls are sold out.`,
  ground: '<p class="ground street"></p>',
  scene: L => `<div class="bunting" aria-hidden="true"><svg viewBox="0 0 1200 70" preserveAspectRatio="none"><path d="M0 8Q300 46 600 8T1200 8" fill="none" stroke="${K}" stroke-width="3"/>${Array.from({ length: 24 }, (_, i) => { const x = 25 + i * 50, u = (x % 600) / 600, yy = 8 + 76 * u * (1 - u); return `<path d="M${x - 14} ${yy.toFixed(0)}h28l-14 26z" fill="${FLAG[i % 6]}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`; }).join('')}</svg></div>
    <ol class="bazaar">${L.map(({ t, i, p, done, next }) => `<li><a class="stall" href="#${t.id}" style="--c:${t.cols[0]};--c2:${t.cols[1]}"><span class="awning"></span><span class="num">${i + 1}</span><span class="ttl">${t.name}</span><span class="sub">${t.tag}</span><span class="foot">${t.hot ? '<em class="hot">Asked often</em>' : '<em class="lite">Good to know</em>'}<span class="meter" role="img" aria-label="${p.pct}% done"><i style="width:${p.pct}%"></i></span></span>${done ? '<span class="stamp">Sold out</span>' : next ? '<span class="flag">Next up</span>' : ''}</a></li>`).join('')}</ol>`,
  bossPic: won => GC.fig(440, 300, won ? 'The Haggler, a parrot in a pink turban, smiling, with the scales tipped your way' : 'The Haggler, a parrot in a pink turban, frowning beside a pair of scales', `<path d="M0 260h440v40h-440z" fill="#B9783F"/><path d="M0 260h440" stroke="#8A5A34" stroke-width="8"/>${parrot(won)}${scales(won)}<path d="M20 200h90v60h-90z" fill="#F2DFC7" ${N}/>${[0, 1, 2].map(i => `<circle cx="${42 + i * 24}" cy="192" r="14" fill="${['#F58A1F', '#E23B1E', '#FFC72C'][i]}" ${N}/>`).join('')}`)
};
}
