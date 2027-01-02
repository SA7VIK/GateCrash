/* The profile menu: the round button at the right of the top bar.
   You (progress, leaderboard, crew), your plan (time each day, exam date), settings (night, sound, install) and your account. */
{
const { $, esc } = GC, S = () => GC.state();
const face = '<svg viewBox="0 0 24 24" width="22" aria-hidden="true"><circle cx="12" cy="8" r="4.500" fill="currentColor"/><path d="M3.500 21q0-7 8.500-7t8.500 7z" fill="currentColor"/></svg>';
const I = {
  prog: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />', board: '<path d="M8 21h8M12 17v4M6 4h12v5a6 6 0 0 1-12 0zM6 6H3v2a3 3 0 0 0 3 3M18 6h3v2a3 3 0 0 1-3 3"/>',
  crew: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20q0-6 6.500-6t6.500 6M16 5.500a3.200 3.200 0 0 1 0 6M18 14q4 1 4 6"/>',
  chest: '<path d="M3 11q0-6 5-6h8q5 0 5 6v8H3zM3 11h18M12 10v4"/>',
  plan: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  date: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  night: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>', sound: '<path d="M3 9v6h4l5 4V5L7 9zM16 9q2 3 0 6M19 6q4 6 0 12"/>',
  app: '<rect x="6" y="2" width="12" height="20" rx="2.500"/><path d="M11 18h2"/>', lamp: '<path d="M12 3q4 5 4 9a4 4 0 0 1-8 0q0-4 4-9zM9 21h6"/>',
  copy: '<path d="M12 3v11M7.500 10l4.500 4.500 4.500-4.500M4 16v4h16v-4"/>',
  flag: '<path d="M6 21V3.500M6 4.500l13 4.600L6 13.700"/>',
  acc: '<circle cx="12" cy="8" r="4"/><path d="M4 21q0-7 8-7t8 7"/>' };
const icon = k => `<svg viewBox="0 0 24 24" width="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;
const row = (k, label, more, attrs) => `<li><${attrs.startsWith('href') ? 'a' : 'button type="button"'} class="mn-row" ${attrs}>${icon(k)}<span>${label}${more ? `<small>${more}</small>` : ''}</span></${attrs.startsWith('href') ? 'a' : 'button'}></li>`;
const sw = (k, label, on, attr) => `<li><button type="button" class="mn-row" role="switch" aria-checked="${on}" ${attr}>${icon(k)}<span>${label}</span><i class="mn-sw" aria-hidden="true"></i></button></li>`;

/* the button itself: your initial once signed in, a face otherwise */
GC.menuButton = b => { if (!b) return; const A = GC.account, on = A.state === 'in' && A.user, who = on && (A.user.displayName || A.user.email || '?');
  b.hidden = false; b.className = 'me-btn' + (on ? ' on' : ''); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', on ? 'Your menu, signed in' : 'Your menu');
  b.innerHTML = on ? `<b>${esc(who.trim()[0].toUpperCase())}</b>` : face; };

let menu = null;
const close = () => menu?.open && menu.close();
const html = () => { const A = GC.account, on = A.state === 'in' && A.user, x = GC.xp(), R = GC.ranks[GC.rank(x)], P = GC.planCalc && GC.planCalc(), E = GC.examDay(), mins = S().plan?.mins;
  const name = on ? (A.user.displayName || S().name || A.user.email || 'Sailor') : S().name || 'Sailor';
  return `<div class="mn" tabindex="-1"><header class="mn-who"><span class="mn-av" aria-hidden="true">${on ? esc(name.trim()[0].toUpperCase()) : face}</span><p><b class="mn-name"></b><span>${esc(GC.title ? GC.title() : R.name)}, ${x.toLocaleString('en-IN')} XP</span></p><button type="button" class="iconbtn mn-x" data-mn="close" aria-label="Close the menu">×</button></header>
    <h3 class="mn-h">You</h3><ul>${row('board', 'Leaderboard', '', 'href="#leaderboard"')}${row('crew', 'Your crew', '', 'href="#crew"')}${row('chest', 'The harbour', (n => n ? `${n} treasure chest${n === 1 ? '' : 's'} to open` : '')(GC.chests().wait), 'href="#harbour"')}${(n => n ? row('flag', 'Flagged questions', `${n} flag${n === 1 ? '' : 's'} up`, 'data-mn="flags"') : '')(GC.flagged().length)}</ul>
    <h3 class="mn-h">Your plan</h3><ul>${P ? row('plan', 'Change my plan', mins ? `${GC.fmtMin(mins)} a day` : 'Suggested time each day', 'data-mn="plan"') : ''}${row('date', 'Exam date', E ? E.day.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Not set', 'data-mn="date"')}</ul>
    <h3 class="mn-h">Settings</h3><ul>${GC.remindOn && GC.remindOn() ? row('bell', 'Daily reminder', GC.remindLabel(), 'data-mn="remind"') : ''}${sw('night', 'Night colours', Night.on(), 'data-mn="night"')}${sw('sound', 'Sound', !S().mute, 'data-mn="sound"')}${GC.canInstall && GC.canInstall() ? row('app', 'Install the app', 'Opens like any other app, works offline', 'data-mn="install"') : ''}${row('copy', 'Keep a copy of my progress', 'Save it as a file, or bring it back', 'data-mn="copy"')}</ul>
    <ul class="mn-end">${row('lamp', 'Light a lamp', 'Help keep Gatecrash free', 'href="#lamp"')}${A.state === 'none' ? '' : row('acc', on ? 'Account' : 'Sign in', on ? 'Signed in. Sign out or delete your account' : 'Keep your progress on every device', 'data-mn="account"')}</ul></div>`; };

const paint = () => { const y = $('.mn', menu)?.scrollTop || 0; menu.innerHTML = html(); const A = GC.account, on = A.state === 'in' && A.user;
  $('.mn-name', menu).textContent = on ? (A.user.displayName || S().name || A.user.email || 'Sailor') : S().name || 'Sailor'; $('.mn', menu).scrollTop = y; };

GC.openMenu = () => { if (!menu) { menu = document.createElement('dialog'); menu.className = 'gc-menu'; menu.setAttribute('aria-label', 'Your menu'); document.body.append(menu);
    menu.addEventListener('click', e => { if (e.target === menu) return close(); const a = e.target.closest('a'); if (a) return close(); const b = e.target.closest('[data-mn]'); if (!b) return; const k = b.dataset.mn; GC.sfx('tap');
      if (k === 'close') return close();
      if (k === 'night') { Night.toggle(); setTimeout(() => { paint(); $('[data-mn="night"]', menu)?.focus(); GC.hud(); }, 60); return; }
      if (k === 'sound') { S().mute = !S().mute; GC.save(); GC.sfx('ok'); /* a note says that it works */ paint(); $('[data-mn="sound"]', menu)?.focus(); return; }
      close();
      if (k === 'install') return GC.install();
      if (k === 'copy') return GC.backupDialog();
      if (k === 'flags') return GC.flagList();
      if (k === 'account') return GC.accountDialog();
      if (k === 'remind') return GC.remindDialog();
      if (k === 'date') return GC.askExamDate(() => dispatchEvent(new HashChangeEvent('hashchange')));
      if (k === 'plan') { if (location.hash && location.hash !== '#') { location.hash = ''; setTimeout(() => GC.planDrawerOpen(), 60); } else GC.planDrawerOpen(); } });
    /* back to the button that opened it, unless another window took over */
    menu.addEventListener('close', () => setTimeout(() => { if (!document.querySelector('dialog[open]')) $('#me')?.focus({ preventScroll: true }); }, 0));
    addEventListener('hashchange', close); }
  paint(); menu.showModal(); $('.mn', menu).focus({ preventScroll: true }); };
}
