/* The key moment: after an island exam is won, a chest opens, the golden key rises out of it and drops into its place among the Gate's keys.
   Then a button takes you back to the island, or it takes you there by itself after a short countdown. Any other choice stops the countdown. */
{
const { $, $$, esc } = GC, S = () => GC.state(), WAIT = 9;
const K = '#14284B', GOLD = '#FFC72C', DEEP = '#B98A2F';
/* a golden key lying flat, drawn around its middle */
const key = (k = 1) => `<g transform="scale(${k})"><circle cx="-38" cy="0" r="22" fill="${GOLD}" stroke="${DEEP}" stroke-width="5"/><circle cx="-38" cy="0" r="9" fill="#2A1A0C" stroke="${DEEP}" stroke-width="4"/><path d="M-16-7h66v14h-66z" fill="${GOLD}" stroke="${DEEP}" stroke-width="5" stroke-linejoin="round"/><path d="M30 7v16h10V7M44 7v12h8V7" fill="${GOLD}" stroke="${DEEP}" stroke-width="5" stroke-linejoin="round"/><path d="M-50-12q8-8 18-6M-10-3h40" stroke="#FFF3C4" stroke-width="4" stroke-linecap="round" fill="none"/></g>`;
const star = (x, y, r, d) => `<path class="kp-spark" style="animation-delay:${d}s" d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" fill="#FFF3C4"/>`;
/* back to front: rays and glow, the open lid (hidden at first), the key, the chest, the closed lid */
const scene = () => `<svg class="kp-pic" viewBox="0 0 320 250" aria-hidden="true">
  <defs><radialGradient id="kp-glow"><stop offset="0" stop-color="#FFE27A" stop-opacity=".9"/><stop offset=".55" stop-color="#FFC72C" stop-opacity=".25"/><stop offset="1" stop-color="#FFC72C" stop-opacity="0"/></radialGradient></defs>
  <g transform="translate(160 92)"><g class="kp-rays">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0 0L-13-150h26z" fill="#FFE9A8" opacity="${i % 2 ? .16 : .3}"/>`).join('')}</g></g>
  <circle class="kp-glow" cx="160" cy="92" r="100" fill="url(#kp-glow)"/>
  <g class="kp-chest">
    <g class="kp-open"><path d="M84 152l12-74h128l12 74z" fill="#5F3210" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M98 144l9-56h106l9 56z" fill="#3B1F0B"/></g>
    <path d="M86 150h148v10H86z" fill="#2A1A0C"/>
    <g class="kp-key"><g transform="translate(160 92) rotate(-16)">${key(1)}</g></g>
    <path d="M84 156h152v70q0 8-8 8H92q-8 0-8-8z" fill="#8A4A1C" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M84 176h152M84 208h152" stroke="#B9783F" stroke-width="8"/><path d="M110 156v78M210 156v78" stroke="#5F3210" stroke-width="6"/>
    <path d="M148 162h24v28h-24z" fill="${GOLD}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="160" cy="174" r="4" fill="${K}"/>
    <g class="kp-lid"><path d="M80 156q0-36 80-36t80 36z" fill="#A35A22" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M110 125v31M210 125v31" stroke="#5F3210" stroke-width="6"/><path d="M100 140q60-20 120 0" stroke="#C98445" stroke-width="5" fill="none" stroke-linecap="round"/></g>
  </g>
  ${star(58, 60, 11, 1.4)}${star(266, 48, 14, 1.6)}${star(280, 140, 9, 1.8)}${star(40, 150, 8, 1.95)}${star(214, 18, 8, 2.1)}
</svg>`;
let timer = 0;
const stop = () => { clearInterval(timer); timer = 0; };
GC.leaveKeyMoment = () => { stop(); $('.kp')?.remove(); document.body.classList.remove('kp-on'); };

GC.keyMoment = (sub, o) => {
  GC.leaveKeyMoment();
  const all = GC.subjects.length, won = Object.values(S().boss).filter(b => b.won).length, th = GC.content[sub.id].theme;
  const head = o.first ? 'The golden key is yours' : `You beat ${th.bossName} again`;
  const line = o.first ? (won >= all ? `That was the last one: all ${all} keys are yours, and the Gate is open.` : `${esc(sub.place)} is won. That is key ${won} of ${all} for the Gate.`) : o.best ? `${o.pct}% is your best score here yet.` : `${o.pct}%. Your best here is still ${o.was}%.`;
  const el = document.createElement('div');
  el.className = 'kp' + (GC.calm ? ' calm' : '') + (o.first ? ' first' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'kp-h');
  el.innerHTML = `<div class="kp-box">${scene()}
    <h2 id="kp-h">${head}</h2><p class="kp-line">${line}${o.first ? ' <b class="kp-xp">+300 XP</b>' : ''}</p>
    <ol class="kp-keys" aria-label="${won} of ${all} keys collected">${GC.subjects.map((s, i) => `<li class="${i < won ? 'got' : ''}${o.first && i === won - 1 ? ' new' : ''}"><svg viewBox="-64 -28 128 56" aria-hidden="true">${key(.92)}</svg></li>`).join('')}</ol>
    <div class="kp-btns"><a class="btn big" href="#${sub.id}" data-home>Back to ${esc(sub.place)}</a><button type="button" class="btn ghost" data-cert>See my certificate</button><button type="button" class="btn ghost" data-stay>Read my answers</button></div>
    <p class="kp-auto"><span class="kp-bar"><i></i></span><span aria-hidden="true">Going back by itself in <b>${WAIT}</b> s</span></p></div>`;
  document.body.append(el); document.body.classList.add('kp-on');
  const home = $('[data-home]', el); home.focus({ preventScroll: true });
  if (!GC.calm) setTimeout(() => el.isConnected && GC.confetti(150), 1150);
  /* the countdown starts once the key has landed */
  const quiet = () => { stop(); el.classList.add('no-auto'); };
  const back = () => { GC._justWon = sub.id; GC.leaveKeyMoment(); if (location.hash.slice(1) === sub.id) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = sub.id; };
  setTimeout(() => { if (!el.isConnected) return; el.classList.add('landed'); if (el.classList.contains('no-auto')) return; let left = WAIT; el.classList.add('counting');
    /* another window on top (certificate, a new rank) means you are busy: no more counting */
    timer = setInterval(() => { if ($('dialog[open]')) return quiet(); if (document.hidden) return; left--; const b = $('.kp-auto b', el); if (b) b.textContent = left; if (left <= 0) back(); }, 1000); }, GC.calm ? 400 : 2600);
  el.onclick = e => {
    if (e.target.closest('[data-home]')) { e.preventDefault(); return back(); }
    if (e.target.closest('[data-stay]')) return GC.leaveKeyMoment();
    if (e.target.closest('[data-cert]')) { quiet(); return GC.certificate(sub); }
  };
  el.onkeydown = e => {
    if (e.key === 'Escape') { e.preventDefault(); return GC.leaveKeyMoment(); }
    if (e.key !== 'Tab') return quiet();
    const f = $$('a,button', el), i = f.indexOf(document.activeElement); quiet();
    if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  };
};
}
