/* Gatecrash as an app: the offline helper (sw.js) and the "Install the app" buttons.
   Chrome, Edge and most Android browsers have their own install window; for the others the button shows short steps.
   The buttons hide once Gatecrash is open as an app. */
{
const claude = !!window.claude?.use;
const solo = () => ['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
let ask = null;

if ('serviceWorker' in navigator && !claude && location.protocol !== 'file:') addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); /* complete the offline copy once the page has settled */ setTimeout(() => navigator.serviceWorker.ready.then(r => r.active.postMessage('fill')), 5000); });

GC.canInstall = () => !claude && !solo();
const tidy = () => document.querySelectorAll('[data-install]').forEach(b => { b.hidden = !GC.canInstall(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; tidy(); });
addEventListener('appinstalled', () => { ask = null; GC.toast('Gatecrash is installed', 'Find it with your other apps'); });
matchMedia('(display-mode: standalone)').addEventListener?.('change', tidy);

const phone = '<svg viewBox="0 0 24 24" width="22" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="2.400"/><path d="M12 7v7M8.800 11l3.200 3.200 3.200-3.200" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
GC.installButton = (cls = 'btn sm get-app') => `<button type="button" class="${cls}" data-install${GC.canInstall() ? '' : ' hidden'}>${cls.includes('linky') ? '' : phone}Install the app</button>`;

/* which steps fit this browser */
const steps = () => {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) return { how: ['Tap the Share button. It is a square with an arrow pointing up, at the bottom or the top of the screen.', 'Scroll down the list and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>. Gatecrash now sits on your home screen like any other app.'],
    note: 'On iPhone and iPad the app keeps its own copy of your progress, apart from the browser. Sign in to your account in the app to bring your progress over.' };
  if (/Android/.test(ua)) return { how: ['Tap the menu button of your browser. In Chrome it is the three dots at the top right.', 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Tap <b>Install</b>. Gatecrash now shows up in your app drawer.'] };
  if (/Firefox/.test(ua)) return { how: ['Firefox on a computer cannot install web apps. Open this page in Chrome or Edge, then press <b>Install the app</b> again.'] };
  if (/Safari/.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) return { how: ['In the menu bar at the top of the screen, click <b>File</b>.', 'Click <b>Add to Dock</b>.', 'Click <b>Add</b>. Gatecrash now opens in its own window from the Dock.'] };
  return { how: ['Look at the right end of the address bar for a small install button, a screen with an arrow.', 'Or open the browser menu and look for <b>Install Gatecrash</b>. In Chrome it sits under <b>Cast, save and share</b>.', 'Click <b>Install</b>. Gatecrash now opens in its own window, like any other program.'],
    note: 'If there is no install button at all, Gatecrash may already be installed. Look for it with your other apps.' };
};

const help = () => { const s = steps();
  GC.dialog(`<div class="app-help"><img src="icons/icon-192.png" width="72" height="72" alt=""><h2>Get Gatecrash as an app</h2>
    <p>It opens from your home screen or app drawer in its own window, with no address bar. Once you have opened it, it works without internet too.</p>
    ${s.how.length > 1 ? `<ol>${s.how.map(x => `<li>${x}</li>`).join('')}</ol>` : `<p>${s.how[0]}</p>`}
    ${s.note ? `<p class="small">${s.note}</p>` : ''}</div>`, 'Got it'); };

GC.install = async () => {
  if (!ask) return help();
  const a = ask; ask = null; GC.sfx && GC.sfx('tap');
  try { await a.prompt(); await a.userChoice; } catch (e) { help(); }
};
document.addEventListener('click', e => { if (e.target.closest('[data-install]')) GC.install(); });
}
