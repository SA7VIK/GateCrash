/* Stackyard scene: containers under a crane */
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
  after: app => { const hook = $('.hook', app), yard = $('.crane', app); $$('.box', app).forEach(b => { const go = () => { const r = b.getBoundingClientRect(), y = yard.getBoundingClientRect(); hook.style.transform = `translateX(${r.left - y.left + r.width / 2}px)`; }; b.onpointerenter = b.onfocus = go; if (b.querySelector('.flag')) requestAnimationFrame(go); }); }
};
}
