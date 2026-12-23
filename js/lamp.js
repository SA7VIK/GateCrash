/* Light a lamp: a small, quiet page for giving to children's homes and old-age homes by UPI. The QR code is drawn here, no outside service. */
{
const { $, $$, esc } = GC, cfg = GC.config.giving;

/* ---- QR code: byte mode, error level M, versions 1 to 10 ---- */
const EX = [], LG = []; for (let i = 0, x = 1; i < 255; i++) { EX[i] = x; LG[x] = i; x <<= 1; if (x > 255) x ^= 285; }
const mul = (a, b) => a && b ? EX[(LG[a] + LG[b]) % 255] : 0;
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLK = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const raw = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = (v / 7 | 0) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r >> 3; };
GC.qr = text => {
  const bytes = [...new TextEncoder().encode(text)]; let v = 1; while (v < 11 && (raw(v) - ECC[v] * BLK[v]) * 8 < 4 + (v > 9 ? 16 : 8) + bytes.length * 8) v++;
  if (v > 10) throw new Error('QR text is too long');
  const cap = raw(v) - ECC[v] * BLK[v], bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); };
  put(4, 4); put(bytes.length, v > 9 ? 16 : 8); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0)); for (let p = 236; data.length < cap; p ^= 253) data.push(p);
  let gen = [1]; for (let i = 0; i < ECC[v]; i++) { const g = [...gen, 0]; gen.forEach((c, j) => g[j + 1] ^= mul(c, EX[i])); gen = g; }
  const nb = BLK[v], short = raw(v) / nb | 0, nShort = nb - raw(v) % nb, D = [], E = []; let k = 0;
  for (let b = 0; b < nb; b++) { const d = data.slice(k, k += short - ECC[v] + (b < nShort ? 0 : 1)), r = [...d, ...Array(ECC[v]).fill(0)]; d.forEach((_, i) => { const f = r[i]; if (f) gen.forEach((c, j) => r[i + j] ^= mul(c, f)); }); D.push(d); E.push(r.slice(d.length)); }
  const out = []; for (let i = 0; i <= short; i++) D.forEach(d => i < d.length && out.push(d[i])); for (let i = 0; i < ECC[v]; i++) E.forEach(e => out.push(e[i]));
  const n = 17 + 4 * v, M = Array.from({ length: n }, () => Array(n).fill(0)), F = M.map(r => [...r]), set = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) { M[r][c] = x ? 1 : 0; F[r][c] = 1; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [r, c] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(r + y, c + x, d !== 2 && d !== 4); }
  if (v > 1) { const cnt = (v / 7 | 0) + 2, step = Math.ceil((n - 13) / (cnt * 2 - 2)) * 2, P = [6]; for (let p = n - 7; P.length < cnt; p -= step) P.splice(1, 0, p);
    P.forEach((r, i) => P.forEach((c, j) => { if ((!i && !j) || (!i && j === cnt - 1) || (i === cnt - 1 && !j)) return; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1); })); }
  const fmt = m => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const f = (m << 10 | r) ^ 0x5412, b = i => f >> i & 1; for (let i = 0; i < 6; i++) set(i, 8, b(i)); set(7, 8, b(6)); set(8, 8, b(7)); set(8, 7, b(8)); for (let i = 9; i < 15; i++) set(8, 14 - i, b(i)); for (let i = 0; i < 8; i++) set(8, n - 1 - i, b(i)); for (let i = 8; i < 15; i++) set(n - 15 + i, 8, b(i)); set(n - 8, 8, 1); };
  fmt(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 0x1F25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = i / 3 | 0; set(a, c, b >> i & 1); set(c, a, b >> i & 1); } }
  let i = 0; for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c = 5; for (let y = 0; y < n; y++) for (let j = 0; j < 2; j++) { const x = c - j, r = (c + 1 & 2) ? y : n - 1 - y; if (!F[r][x] && i < out.length * 8) { M[r][x] = out[i >> 3] >> 7 - (i & 7) & 1; i++; } } }
  const mask = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + (c / 3 | 0)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  const flip = m => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!F[r][c] && !mask[m](r, c)) M[r][c] ^= 1; };
  const score = () => { let s = 0; for (const G of [M, M.map((_, c) => M.map(r => r[c]))]) for (const r of G) { let run = 1; for (let c = 1; c <= n; c++) if (r[c] === r[c - 1]) run++; else { if (run > 4) s += run - 2; run = 1; } const t = r.join(''); for (const p of ['10111010000', '00001011101']) s += 40 * (t.split(p).length - 1); } for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) if (M[r][c] === M[r - 1][c] && M[r][c] === M[r][c - 1] && M[r][c] === M[r - 1][c - 1]) s += 3; return s + Math.floor(Math.abs(M.flat().reduce((a, b) => a + b) * 20 - n * n * 10) / (n * n)) * 10; };
  let best = 0, low = 1 / 0; for (let m = 0; m < 8; m++) { fmt(m); flip(m); const s = score(); if (s < low) { low = s; best = m; } flip(m); } fmt(best); flip(best);
  return M;
};
const qrSvg = text => { const M = GC.qr(text), n = M.length + 8; return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="UPI QR code" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#14143A" d="${M.map((r, y) => r.map((b, x) => b ? `M${x + 4} ${y + 4}h1v1h-1z` : '').join('')).join('')}"/></svg>`; };
GC.upi = rs => `upi://pay?pa=${cfg.upi}&pn=${encodeURIComponent(cfg.name)}${rs ? `&am=${rs.toFixed(2)}` : ''}&cu=INR&tn=${encodeURIComponent('Lamp from Gatecrash')}`;

/* ---- drawing: a clay lamp on a leaf boat with marigolds ---- */
const diya = (x, y, s, o = {}) => `<g transform="translate(${x} ${y}) scale(${s})"${o.c ? ` class="${o.c}"` : ''}><ellipse cy="34" rx="62" ry="9" fill="#FFC15A" opacity=".28"/><circle cy="-22" r="52" fill="#FFB53C" opacity=".2"/><circle cy="-22" r="32" fill="#FFD36B" opacity=".3"/><path d="M-58 14q58 34 116 0-10 24-58 24t-58-24z" fill="#2C7A4B"/><path d="M-58 14q58 20 116 0-58 34-116 0z" fill="#49A368"/><path d="M-36 2q4 26 36 26t36-26q12-2 14-10-18 2-26 6-24 8-60 4z" fill="#B4552D"/><ellipse cy="1" rx="36" ry="8" fill="#7C3214"/><ellipse cy="2" rx="29" ry="5" fill="#F0A63A"/><g class="flame"><path d="M0 1q-15-13-1-46 17 31 1 46z" fill="#FF9A1F"/><path d="M0 0q-7-9 0-26 8 17 0 26z" fill="#FFF1B0"/></g>${[[-44, 14], [-31, 22], [31, 22], [44, 14]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="8" fill="${i % 2 ? '#FFC72C' : '#F58A1F'}"/><circle cx="${a}" cy="${b}" r="3.500" fill="${i % 2 ? '#F58A1F' : '#C95B0C'}"/>`).join('')}</g>`;
const river = (w, h, far) => `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D1B52"/><stop offset=".6" stop-color="#7A3C7D"/><stop offset="1" stop-color="#F28C4B"/></linearGradient><linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B85A6C"/><stop offset=".25" stop-color="#4A2F74"/><stop offset="1" stop-color="#17174A"/></linearGradient></defs><rect width="${w}" height="${h * .46}" fill="url(#dusk)"/><circle cx="${w * .56}" cy="${h * .17}" r="${h * .075}" fill="#FFF1CF"/>
  <path d="M0 ${h * .46}v-34h60v-22h26v-30l14-22 14 22v30h60v-16h50v-40h20v-26l16-26 16 26v26h20v40h70v30h120v12H${w}v22H0z" fill="#2A1C52"/><rect y="${h * .46}" width="${w}" height="${h * .54}" fill="url(#wat)"/>
  <g stroke="#FFD9A0" stroke-opacity=".35" stroke-width="3" stroke-linecap="round">${Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 173 + 40) % w} ${h * .5 + (i * 61) % (h * .46)}h${24 + i * 7 % 40}"/>`).join('')}</g>${far.map(([x, y, s]) => diya(w * x, h * y, s, { c: 'far' })).join('')}`;

GC.lampArt = () => `<svg class="hmx-art" viewBox="0 0 300 170" aria-hidden="true">${diya(70, 70, .5, { c: 'far' })}${diya(240, 58, .42, { c: 'far' })}${diya(155, 108, 1.05)}</svg>`;

/* where the money goes, and what has been handed over so far */
const where = inr => GC.dialog(`<h2>Where your lamp goes</h2><p>The money reaches the UPI ID <b>${esc(cfg.upi)}</b>. It belongs to the person who makes Gatecrash, who hands it on to a children’s home or an old-age home (vridhashram).</p><p>Gatecrash is one person’s project and not a registered charity, so there is no tax receipt. Giving never earns XP and never unlocks anything. Every lesson stays free.</p>
  <h3>Lamps that have arrived</h3>${cfg.passedOn.length ? `<ul class="arrived">${cfg.passedOn.map(g => `<li><b>${inr(+g.amount)}</b><span>${esc(g.place)}<br>${esc(g.date)}${g.note ? '. ' + esc(g.note) : ''}</span></li>`).join('')}</ul>` : '<p>Nothing has been handed over yet. The first gift will be written here, with the date, the place and the amount, so that you can see where the light went.</p>'}`);
GC.lampPage = app => {
  let rs = 11, own = false; const AM = [1, 11, 51, 101], phone = matchMedia('(pointer:coarse)').matches, inr = n => '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const size = () => .95 + Math.min(1, Math.log10(Math.max(1, rs)) / 3) * .75;
  app.innerHTML = `<section class="lamps"><div class="lampscene"><svg viewBox="0 0 1400 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A river at dusk with small oil lamps floating on it">${river(1400, 520, [[.28, .56, .3], [.42, .6, .36], [.62, .55, .28], [.7, .66, .42], [.34, .74, .5], [.86, .6, .34]])}<g id="mine"></g></svg></div>
  <div class="wrap lampgrid"><div class="lampwords"><h1>Light a lamp for someone</h1>
    <p class="lead">Tonight a child somewhere will fall asleep without a mother or father nearby. Somewhere else, an old woman will look at the door, though nobody is coming.</p><p class="lead">You cannot fix all of it. But you can send one small light. Even one rupee is a lamp.</p>
    <fieldset><legend>How bright should your lamp be?</legend><div class="row">${AM.map(a => `<button type="button" class="chip big" data-r="${a}">₹${a}</button>`).join('')}<label class="num">or ₹ <input id="own" type="text" inputmode="decimal" autocomplete="off" maxlength="8" placeholder="any" aria-label="Your own amount in rupees"></label></div></fieldset>
    <p class="note" id="lampnote" role="status"></p>
    <p class="lamptrust">The money goes to the person who makes Gatecrash, who hands it on to a children’s home or an old-age home. This is not a registered charity. <button type="button" class="linky" data-where aria-haspopup="dialog">Where your lamp goes</button></p></div>
  <div class="paper"><div id="pay"></div></div></div></section>`;
  const note = t => $('#lampnote', app).textContent = t;
  const draw = () => { $$('[data-r]', app).forEach(b => b.setAttribute('aria-pressed', !own && +b.dataset.r === rs)); const low = innerWidth > 999 && innerHeight < 700; $('#mine', app).innerHTML = diya(low ? 850 : 700, low ? 322 : 400, size() * (low ? .85 : 1.15), { c: 'near' });
    $('#pay', app).innerHTML = `<h2>${inr(rs)}</h2>${phone ? `<a class="btn" href="${esc(GC.upi(rs))}">Open my UPI app</a><p class="small">If your app says no, copy the UPI ID below and pay from inside the app. Some apps block payment links.</p>` : `<p>Scan this with any UPI app on your phone.</p>`}${phone ? '<details class="qrmore"><summary>Show the code for another phone</summary>' : ''}<div class="qrbox">${qrSvg(GC.upi(rs))}</div>${phone ? '</details>' : ''}<p class="upi"><span>${esc(cfg.upi)}</span><button type="button" class="linky" data-copy>Copy the UPI ID</button></p><button type="button" class="btn ${phone ? 'ghost' : ''}" data-sent>I have sent my lamp</button>`; };
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.r) { rs = +b.dataset.r; own = false; $('#own', app).value = ''; note(''); GC.sfx('tap'); draw(); }
    else if ('where' in b.dataset) { GC.sfx('tap'); where(inr); }
    else if ('copy' in b.dataset) { const done = t => { b.textContent = t; }; navigator.clipboard ? navigator.clipboard.writeText(cfg.upi).then(() => done('Copied'), () => done('Press and hold the ID to copy it')) : done('Press and hold the ID to copy it'); }
    else if ('sent' in b.dataset) { GC.sfx('win'); const m = $('.near', app); m && m.classList.add('go'); $('#pay', app).innerHTML = `<h2>Thank you</h2><p class="lead">Your lamp is on the water. Someone you will never meet is a little less alone because of you.</p><p class="small">This page cannot see payments, so your UPI app is the place to check that yours went through.</p><a class="btn" href="#">Back to the voyage</a>`; $('.lampscene', app).scrollIntoView({ behavior: GC.calm ? 'auto' : 'smooth', block: 'start' }); } };
  $('#own', app).oninput = e => { const t = e.target.value.trim(), n = Math.round(parseFloat(t) * 100) / 100; if (t === '') { own = false; note(''); return draw(); } if (!/^\d+(\.\d{0,2})?$/.test(t) || !(n >= 1)) return note('Type any amount from ₹1 upwards.'); if (n > 100000) return note('UPI does not usually allow more than ₹1,00,000 at once. Please choose a smaller amount.'); note(''); own = true; rs = n; draw(); };
  app.onsubmit = e => e.preventDefault(); draw();
};
}
