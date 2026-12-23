/* What every test needs: a small web server for a folder of the site, and a hidden Chrome that opens pages in it.
   No packages to install. Needs Node 22 and any Chrome (set CHROME to its path if it is not found). */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { existsSync, globSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, extname, normalize } from 'node:path';

export const ROOT = new URL('..', import.meta.url).pathname.replace(/%20/g, ' ');
export const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- the server. swap(path, text) may change a file on its way out, extra adds files that do not exist,
   wait(path) may return a number of ms to be slow, or 'cut' to break the connection ---------- */
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/json' };
export const serve = (dir = ROOT, { swap, extra = {}, wait } = {}) => new Promise(ok => {
  const s = createServer(async (q, a) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname), file = normalize(p === '/' ? '/index.html' : p);
    const slow = wait?.(file); if (slow === 'cut') return q.socket.destroy(); if (slow) await sleep(slow);
    try { let b = extra[file] ?? await readFile(join(dir, file)); if (swap && /\.(js|css|html)$/.test(file)) b = swap(file, b.toString()) ?? b; a.writeHead(200, { 'content-type': TYPE[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); a.end(b); }
    catch { a.writeHead(404); a.end(); } });
  s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, stop: () => { s.closeAllConnections(); s.close(); } })); });

/* ---------- Chrome ---------- */
const findChrome = () => [process.env.CHROME, ...globSync(join(homedir(), '.cache/{puppeteer,hyperframes/chrome}/chrome-headless-shell/*/*/chrome-headless-shell')), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && existsSync(p));
export const chrome = async () => {
  const bin = findChrome(); if (!bin) throw new Error('No Chrome found. Set CHROME to the path of a Chrome or chrome-headless-shell.');
  const home = await mkdtemp(join(tmpdir(), 'gatecrash-test-')), proc = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${home}`, '--hide-scrollbars', '--force-color-profile=srgb', '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((ok, no) => { let t = ''; proc.stderr.on('data', d => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); proc.on('exit', () => no(new Error('Chrome did not start'))); });
  const ws = new WebSocket(address); await new Promise(r => { ws.onopen = r; });
  let id = 0; const waits = new Map(), ears = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = waits.get(m.id); waits.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); } else ears.get(m.sessionId)?.(m); };
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waits.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  /* a page of its own: separate storage. w, h: the window; phone: a touch screen; dark: night colours of the device; net: may use the internet (fonts, Firebase) */
  const page = async ({ w = 1250, h = 745, phone = false, dark = false, calm = false, net = false, still = false } = {}) => {
    const { browserContextId } = await send('Target.createBrowserContext'), { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId, width: w, height: h }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const cmd = (m, p) => send(m, p, sessionId), errors = []; let loaded = () => {};
    ears.set(sessionId, m => { if (m.method === 'Page.loadEventFired') loaded(); if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n').slice(0, 2).join(' ')); });
    await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Network.enable');
    if (!net) await cmd('Network.setBlockedURLs', { urls: ['*googleapis.com*', '*gstatic.com*'] });
    await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: phone }); if (phone) await cmd('Emulation.setTouchEmulationEnabled', { enabled: true });
    await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: calm || still ? 'reduce' : 'no-preference' }] });
    /* still: the same page every time. Chance and the clock stand still */
    if (still) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `{let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647;window.__seed=n=>{s=n};const D=Date,T=${Date.parse('2026-12-23T10:00:00+05:30')};window.Date=class extends D{constructor(...a){a.length?super(...a):super(T)}static now(){return T}};}` });
    const run = async (js, ...args) => { const src = typeof js === 'function' ? `(${js})(...${JSON.stringify(args)})` : `(async()=>{${js}})()`, r = await cmd('Runtime.evaluate', { expression: `(async()=>{const q=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],w=ms=>new Promise(r=>setTimeout(r,ms));window.q=q;window.qa=qa;window.w=w;return await ${src}})()`, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split('\n').slice(0, 3).join(' ') || r.exceptionDetails.text); return r.result.value; };
    const spot = async sel => typeof sel === 'string' ? run(s => { const e = document.querySelector(s); if (!e) throw new Error('nothing on the page matches ' + s); e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel) : sel;
    let at = [2, 2]; const mouse = (type, [x, y], more = {}) => cmd('Input.dispatchMouseEvent', { type, x, y, ...more });
    const me = { cmd, run, errors,
      open: async url => { const p = new Promise(r => { loaded = r; }); await cmd('Page.navigate', { url }); await p; await run(async () => { for (let i = 0; i < 200 && !(window.GC && GC.stats && document.querySelector('#app')?.children.length && document.querySelector('#me')); i++) await w(25); await document.fonts?.ready; }); return me; },
      /* another page of the site, always drawn anew */
      go: (hash, ms = 60) => run(async (h, ms) => { document.querySelectorAll('dialog').forEach(d => d.close()); document.querySelector('#toasts').replaceChildren(); window.__seed?.(7); if (location.hash === '#' + h || (!h && !location.hash)) { location.hash = 'lamp'; await w(15); } location.hash = h; await w(ms); }, hash, ms),
      move: async (sel, steps = 8, ms = 12) => { const to = await spot(sel); for (let i = 1; i <= steps; i++) { await mouse('mouseMoved', [at[0] + (to[0] - at[0]) * i / steps, at[1] + (to[1] - at[1]) * i / steps]); await sleep(ms); } at = to; },
      click: async sel => { at = await spot(sel); await mouse('mouseMoved', at); await mouse('mousePressed', at, { button: 'left', clickCount: 1 }); await mouse('mouseReleased', at, { button: 'left', clickCount: 1 }); },
      wheel: async (sel, dy) => { at = await spot(sel); await mouse('mouseWheel', at, { deltaX: 0, deltaY: dy }); await sleep(120); },
      key: async (...keys) => { const K = { Enter: [13, '\r'], ' ': [32, ' '], Tab: [9], Escape: [27], Backspace: [8], ArrowDown: [40], ArrowUp: [38], ArrowLeft: [37], ArrowRight: [39] }; for (const k of keys) { const [code, text = k.length === 1 ? k : undefined] = K[k] || [k.toUpperCase().charCodeAt(0), k], b = { key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: code }; await cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...b, text }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...b }); await sleep(30); } },
      shot: async (full = false) => Buffer.from((await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full })).data, 'base64'),
      close: async () => { ears.delete(sessionId); await send('Target.closeTarget', { targetId }); await send('Target.disposeBrowserContext', { browserContextId }); } };
    return me; };
  return { page, stop: async () => { try { await Promise.race([send('Browser.close'), sleep(1500)]); } catch {} proc.kill(); await rm(home, { recursive: true, force: true, maxRetries: 5 }).catch(() => {}); } };
};

/* n jobs at a time */
export const pool = async (items, n, job) => { const left = [...items.entries()]; await Promise.all(Array.from({ length: Math.min(n, items.length) }, async (_, k) => { while (left.length) { const [i, x] = left.shift(); await job(x, i, k); } })); };
