/* Stackyard scene: containers under a crane, and the Harbour Master */
{
const { $, $$, C, crate, T } = GC;
const cols = [C.blue, C.red, C.teal, '#8F2D3B', '#27517F', '#0B6B4F', '#1F5FBF', '#C2410C', '#0F7F86'];
GC.content.pds.theme = {
  exam: 'The Harbour Master’s exam', examThe: 'the Harbour Master’s exam', bossName: 'the Harbour Master', bossShort: 'The Harbour Master', unlock: 'the door opens', winLine: 'The chest is open and the golden key is yours.', winBtn: 'Open the chest',
  clearPic: () => GC.fig(300, 150, 'A container stamped cleared', crate(30, 20, 240, 110, '', C.teal) + `<g transform="rotate(-9 150 76)"><rect x="62" y="48" width="176" height="54" fill="#fff" stroke="${C.red}" stroke-width="6"/>${T(150, 86, 'Cleared', { s: 34, f: C.red, w: 800 })}</g>`),
  clearLine: (n, all) => `${n} of ${all} containers are stamped.`,
  ground: '<p class="ground"></p>',
  scene: L => `<div class="crane" aria-hidden="true"><svg viewBox="0 0 1200 130" preserveAspectRatio="none"><path d="M0 34h1200v14h-1200z" fill="#B3360F"/><path d="${Array.from({ length: 24 }, (_, i) => `M${i * 50} 34l25-24 25 24`).join('')}M0 10h1200" stroke="#B3360F" stroke-width="5" fill="none"/></svg><div class="hook"><i></i><b></b></div></div>
    <ol class="stackyard">${L.map(({ t, i, p, done, next }) => `<li><a class="box" href="#${t.id}" style="--c:${cols[i]}"><span class="num">${i + 1}</span><span class="ttl">${t.name}</span><span class="sub">${t.tag}</span><span class="foot">${t.hot ? '<em class="hot">Asked often</em>' : '<em class="lite">Good to know</em>'}<span class="meter" role="img" aria-label="${p.pct}% done"><i style="width:${p.pct}%"></i></span></span>${done ? '<span class="stamp">Cleared</span>' : next ? '<span class="flag">Next up</span>' : ''}</a></li>`).join('')}</ol>`,
  after: app => { const hook = $('.hook', app), yard = $('.crane', app); $$('.box', app).forEach(b => { const go = () => { const r = b.getBoundingClientRect(), y = yard.getBoundingClientRect(); hook.style.transform = `translateX(${r.left - y.left + r.width / 2}px)`; }; b.onpointerenter = b.onfocus = go; if (b.querySelector('.flag')) requestAnimationFrame(go); }); },
  bossPic: won => GC.fig(440, 300, 'The Harbour Master, a stern octopus in a captain hat guarding a chest', `
  <path d="M0 250h440v50h-440z" fill="#B3360F"/><path d="M110 150q0-100 100-100t100 100q0 70 26 106h-252q26-36 26-106z" fill="#C94F7C"/><path d="M262 66q48 24 48 84 0 70 26 106h-46q-20-40-18-106 2-54-10-84z" fill="#9E3560"/>
  <path d="M90 256q-50 0-50-34 0-18 18-16M330 256q54 0 54-38 0-18-18-16M140 258q-10 30-44 26M280 258q12 30 46 24" stroke="#C94F7C" stroke-width="22" stroke-linecap="round" fill="none"/>
  <circle cx="176" cy="140" r="25" fill="#fff"/><circle cx="246" cy="140" r="25" fill="#fff"/><circle cx="182" cy="146" r="11" fill="${C.navy}"/><circle cx="240" cy="146" r="11" fill="${C.navy}"/><path d="M146 112l48 12M276 112l-48 12" stroke="${C.navy}" stroke-width="8" stroke-linecap="round"/><path d="M186 ${won ? 178 : 190}q25 ${won ? 22 : -16} 50 0" stroke="${C.navy}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M128 76q82-62 164 0l-8 22q-74-24-148 0z" fill="${C.navy}"/><path d="M142 66q0-46 68-46t68 46q-68-30-136 0z" fill="#fff"/><circle cx="210" cy="62" r="12" fill="${C.yel}"/>
  <path d="M152 238h116v54h-116z" fill="#8A4A1C"/>${won ? `<path d="M164 238q46-34 92 0z" fill="${C.yel}"/><path d="M148 212l112-16 4 18-112 18z" fill="#B9783F"/>` : `<path d="M148 222q62-18 124 0v18h-124z" fill="#B9783F"/>`}<path d="M199 ${won ? 240 : 230}h22v24h-22z" fill="${C.yel}" stroke="${C.navy}" stroke-width="3"/>`)
};
}
