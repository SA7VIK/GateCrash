/* Real papers (#pyq): the last GATE CS papers, sat like the real exam and marked with the official keys.
   The paper itself is the official PDF. The student downloads it once from the GATE site and opens it here; it is drawn on the
   page with PDF.js and kept only in this browser (IndexedDB), never uploaded. Gatecrash adds the clock, the palette, the answer
   panel, the calculator and the marking. */
{
const { $, $$, esc } = GC, S = () => GC.state();
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/', SECS = 10800, L4 = ['A', 'B', 'C', 'D'];
const hms = s => { s = Math.max(0, Math.round(s)); return `${s / 3600 | 0}:${String((s % 3600) / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const byId = id => GC.pyqs.find(p => p.id === id);
const done = () => S().pyqDone || (S().pyqDone = []);

/* ---------- the key: one token per question ---------- */
const marks = i => i < 5 ? 1 : i < 10 ? 2 : i < 35 ? 1 : 2;
const parse = p => p._q || (p._q = p.k.split(' ').map((tok, i) => { const t = { m: 'mcq', s: 'msq', n: 'nat' }[tok[0]], body = tok.slice(1);
  const q = { i, t, m: marks(i), ga: i < 10, label: p.split ? (i < 10 ? `GA ${i + 1}` : `CS ${i - 9}`) : `Q.${i + 1}` };
  if (body === 'X') q.all = true; else if (t === 'nat') q.ok = body.split('|').map(r => { const [a, b] = r.split(':').map(Number); return [a, b ?? a]; }); else q.ok = body.split('|');
  return q; }));
/* the answer as typed: mcq 'B', msq 'ACD' (sorted), nat a number */
const right = (q, v) => { if (q.all) return true; if (v == null || v === '') return false;
  if (q.t === 'nat') { const x = +v; return q.ok.some(([a, b]) => x >= Math.min(a, b) - 1e-9 && x <= Math.max(a, b) + 1e-9); }
  return q.ok.includes(String(v)); };
const score = (q, v) => q.all ? q.m : v == null || v === '' ? 0 : right(q, v) ? q.m : q.t === 'mcq' ? -q.m / 3 : 0;
const keyText = q => q.all ? 'Marks to all' : q.t === 'nat' ? q.ok.map(([a, b]) => a === b ? String(a) : `${a} to ${b}`).join(' or ') : q.ok.map(x => x.split('').join(', ')).join(' or ');
const kindWord = { mcq: 'Choose one', msq: 'Choose one or more', nat: 'Type a number' };

/* ---------- the student's own copy of the paper, kept in this browser ---------- */
const db = () => new Promise((ok, no) => { const r = indexedDB.open('gatecrash-papers', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const put = async (k, v) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('files', 'readwrite'); t.objectStore('files').put(v, k); t.oncomplete = () => ok(); t.onerror = () => no(t.error); }); };
const get = async k => { const d = await db(); return new Promise((ok, no) => { const r = d.transaction('files').objectStore('files').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
const fileKey = p => 'qp:' + p.qp; /* both 2021 sessions share one official file */
let lib; const pdfjs = async () => { if (lib) return lib; lib = await import(PDFJS + 'pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs'; return lib; };

/* where each question starts: walk the text in reading order and accept only the next number, so stray "Q.5"s are ignored.
   In a file that holds two sessions, the second session starts again at Q.1 */
const mapQuestions = async (doc, p) => { if (p.at) { if (doc.numPages < p.pages[1]) return []; const H = (await doc.getPage(p.pages[0])).getViewport({ scale: 1 }).height; return p.at.split(' ').map(x => { const [page, y] = x.split(':').map(Number); return page ? { page, y: Math.max(0, y / 1000 * H - 10) } : undefined; }); } const found = [], pages = doc.numPages; let prev = 0, offset = 0, session = 1; const want = p.split && p.id.endsWith('-2') ? 2 : 1;
  for (let n = 1; n <= pages; n++) { const page = await doc.getPage(n), vp = page.getViewport({ scale: 1 }), it = (await page.getTextContent()).items.filter(x => x.str != null);
    /* the numbers come in pieces ("Q." then "4", or "Q.1" then "1"), so search the page's joined text and map each hit back to its piece */
    let text = ''; const at = []; it.forEach((x, j) => { at.push([text.length, j]); text += x.str; });
    for (const m of text.matchAll(/Q\s*\.\s*(\d{1,2})(?!\d)/g)) { const k = +m[1]; let j = 0; for (const [pos, idx] of at) { if (pos > m.index) break; j = idx; }
      if (k === 1 && prev >= 10) { if (p.split && offset === 0 && prev === 10) offset = 10; else if (prev - offset >= 55 || prev === 65) { session++; offset = 0; prev = 0; } }
      const idx = k + offset; if (idx === prev + 1 && idx <= 65) { if (session === want) found[idx - 1] = { page: n, y: vp.height - it[j].transform[5] - 14 }; prev = idx; } } }
  return found; };

/* ---------- the list of papers ---------- */
let wants = null;
GC.pyqPage = (app, h) => { const sub = h.split('-').slice(1).join('-'); if (sub === 'go') return exam(app); if (sub.startsWith('mock')) return GC.omPage(app, sub); if (sub.startsWith('result')) return result(app, +sub.split('result')[1] || 0); if (sub && byId(sub)) return ready(app, byId(sub));
  const run = S().pyqRun, D = done(), next = GC.pyqs.find(p => !D.some(d => d.id === p.id));
  app.innerHTML = `<section class="quest-top mx-top pr-top"><div class="wrap">${GC.practiceTabs('pyq')}<h1>Real papers</h1><p class="lead">The last ${GC.pyqs.length} GATE CS papers, exactly as they were set, marked with the official answer keys.</p></div></section>
  <section class="dk dk-p"><div class="wrap pyx">
    ${run ? `<div class="dk-strip"><p><b>${esc(byId(run.id).name)} is waiting.</b> ${Object.keys(run.V).length} of 65 answered, ${hms(run.left)} left on the clock.</p><a class="btn sm hot" href="#pyq-go">Go back to the paper</a><button class="btn sm" type="button" data-drop>Throw it away</button></div>` : ''}
    <div class="px-years">${[...new Set(GC.pyqs.map(p => p.year))].map((y, i) => { const ps = GC.pyqs.filter(p => p.year === y);
      return `<section class="px-year" style="--c:${['#14284B', '#8F2D3B', '#C2410C', '#1769B0', '#5B3A7A', '#1F6F62'][i % 6]}"><h2>${y}</h2><p class="px-org">${esc(ps[0].org)}</p><ul>${ps.map(p => { const mine = D.filter(d => d.id === p.id), best = mine.length ? Math.max(...mine.map(d => d.sc)) : null, first = p === next, open = run?.id === p.id;
        return `<li><div><b>${ps.length > 1 ? 'Session ' + p.id.split('-')[1] : 'The paper'}</b><span>${open ? 'Waiting for you' : best != null ? `Best: ${Math.round(best * 100) / 100} of 100` : 'Not sat yet'}</span></div><a class="btn sm${first && !run ? ' hot' : ''}" href="#pyq-${open ? 'go' : p.id}" aria-label="${open ? 'Go back to' : best != null ? 'Sit again:' : 'Sit:'} ${esc(p.name)}">${open ? 'Go back' : best != null ? 'Sit again' : first && !run ? 'Start here' : 'Sit it'}</a></li>`; }).join('')}</ul></section>`; }).join('')}</div>
    <div class="pyx-last">${GC.omBand()}<div class="pyx-foot"><button class="btn sm" type="button" data-papers hidden>Add your papers</button><button class="btn sm" type="button" data-how>How it works</button></div></div></div></section>`;
  const again = () => GC.pyqPage(app, 'pyq'); $('[data-drop]', app)?.addEventListener('click', () => GC.dropRun('pyqRun', esc(byId(run.id).name), again));
  /* another paper was chosen while this one waits: only one can be open */
  if (wants && run) { const p = wants, d = GC.dialog(`<h2>${esc(byId(run.id).name)} is still open</h2><p>One real paper at a time. Go back to it, or throw it away and take ${esc(p.name)}. A paper you throw away is not marked.</p><a class="btn" href="#pyq-go">Go back to it</a> <button class="btn red" id="yes" type="button">Throw it away</button>`, 'Not now'); $('#yes', d).onclick = () => { d.close(); GC.endRun('pyqRun'); GC.save(); location.hash = 'pyq-' + p.id; }; }
  wants = null;
  askLess(); app.querySelector('[data-papers]').onclick = () => { GC.sfx('tap'); GC.paperBox(); }; app.querySelector('[data-how]').onclick = async () => { const all = (await missing()).length === 0, d = GC.dialog('<h2>How a real paper works</h2><ol class="mx-rules"><li>Download the official question paper from the GATE site. It is a free PDF, and you only need it once.</li><li>Open it here. Gatecrash shows it page by page beside your answer panel and jumps to each question. The file stays in this browser.</li><li>Answer as in the real hall: 65 questions, 100 marks, 3 hours. A wrong answer to a choose-one question loses a third of its marks; the others never lose marks.</li><li>Hand in, and see your score from the official key, question by question.</li></ol>' + (all ? '<p class="small">All nine papers are in this browser. <button class="linky" type="button" data-other>Use other copies</button></p>' : ''), 'Got it'); $('[data-other]', d)?.addEventListener('click', () => GC.paperBox(null, null, true)); }; };

/* ---------- getting the paper ready ---------- */
const ready = async (app, p, other) => { const run = S().pyqRun; if (run && run.id !== p.id) { wants = p; history.replaceState(null, '', '#pyq'); return GC.pyqPage(app, 'pyq'); }
  const have = await get(fileKey(p)).catch(() => null);
  const start = () => { if (!S().pyqRun) { S().pyqRun = { id: p.id, V: {}, mk: {}, seen: {}, i: 0, left: SECS, at: Date.now() }; GC.save(); } location.hash = 'pyq-go'; };
  /* the paper is here: nothing to download or to choose any more, only the admit card */
  if (have && !other) { app.innerHTML = `<section class="quest-top mx-top pr-top"><div class="wrap"><a class="back" href="#pyq">Back to real papers</a><h1>${esc(p.name)}</h1></div></section>
  <section class="dk dk-p"><div class="wrap px-go"><ul class="mxx-cards"><li class="mxx-admit"><h2>Admit card</h2><p class="px-org">Set by ${esc(p.org)}</p><dl><div><dt>Questions</dt><dd>65</dd></div><div><dt>Marks</dt><dd>100</dd></div><div><dt>Time</dt><dd>3 h</dd></div></dl><p>10 questions of General Aptitude, then 55 of Computer Science. The clock stops when you leave, and your answers are kept.</p><button class="btn big" type="button" data-start>${run ? 'Go back to the paper' : 'Start the paper'}</button><p class="px-fine"><a href="${p.key}" target="_blank" rel="noopener">Official answer key</a><button class="linky" type="button" data-other>Use another copy</button></p></li></ul></div></section>`;
    $('[data-start]', app).onclick = start; $('[data-other]', app).onclick = () => ready(app, p, true); return; }
  app.innerHTML = `<section class="quest-top mx-top pr-top"><div class="wrap"><a class="back" href="#pyq">Back to real papers</a><h1>${esc(p.name)}</h1><p class="lead">Set by ${esc(p.org)}. 65 questions, 100 marks, 3 hours. Questions 1 to 10 are General Aptitude.</p></div></section>
  <section class="quest"><div class="wrap px-ready"><ol class="px-steps"><li class="${have ? 'ok' : ''}"><h2>1. Get the official paper</h2><p>${have ? 'Done. Your copy is kept in this browser.' : 'A free PDF from the GATE site. Save it, then come back to this page.'}</p><p><a class="btn ${have ? 'ghost sm' : ''}" href="${p.qp}" target="_blank" rel="noopener" download>Download the paper</a>${p.split ? ' <span class="small">This one file holds both 2021 sessions. Gatecrash shows only the session you choose.</span>' : ''}</p></li>
    <li class="${have ? 'ok' : ''}"><h2>2. Open it here</h2><p>${have ? 'Ready. You can swap it for another copy any time.' : 'Choose the file you just saved. Nothing is uploaded.'}</p><label class="btn ${have ? 'ghost sm' : ''} px-file">Choose the PDF<input type="file" accept="application/pdf,.pdf" hidden></label><p class="px-msg" aria-live="polite"></p></li>
    <li><h2>3. Start the clock</h2><p>Three hours. The clock pauses while this page is closed or hidden, and your answers are saved as you go.</p><button class="btn big" data-start ${have ? '' : 'disabled'}>${run ? 'Go back to the paper' : 'Start the paper'}</button></li></ol>
    <p class="small">Answer key: <a href="${p.key}" target="_blank" rel="noopener">official final key</a>. Gatecrash is not connected to GATE or the IITs.</p></div></section>`;
  $('input[type=file]', app).onchange = async e => { const f = e.target.files[0], msg = $('.px-msg', app); if (!f) return; msg.textContent = 'Reading the paper…';
    try { const L = await pdfjs(), doc = await L.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise, map = await mapQuestions(doc, p), n = p.scan ? (doc.numPages >= p.pages[1] ? 65 : 0) : map.filter(Boolean).length;
      if (n < 20 && !confirm(`This file does not look like ${p.name}: ${p.scan ? 'it is shorter than the official scan' : `only ${n} of 65 questions were found in it`}. Use it anyway?`)) { msg.textContent = 'Not saved. Choose the official file for this paper.'; return; }
      await put(fileKey(p), f); await put('map:' + p.id, map); GC.sfx('ok'); ready(app, p); } catch (err) { msg.textContent = 'That file could not be opened as a PDF. Try downloading it again.'; } };
  $('[data-start]', app).onclick = start; };

/* ---------- the paper on the page ---------- */
let viewer = null;
const openViewer = async (host, p, onReady) => { host.innerHTML = '<p class="px-load">Opening the paper…</p>';
  const blob = await get(fileKey(p)).catch(() => null); if (!blob) { host.innerHTML = `<div class="px-load"><p>The paper is not in this browser any more.</p><a class="btn sm" href="#pyq-${p.id}">Open it again</a></div>`; return null; }
  const L = await pdfjs(), doc = await L.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise; let map = await get('map:' + p.id).catch(() => null); if (!map?.some(Boolean)) { map = await mapQuestions(doc, p); put('map:' + p.id, map); }
  host.innerHTML = ''; const W = () => host.clientWidth - 2, pages = [], seen = new Map();
  /* phones start a little closer, so the white margins fall outside; the two buttons change it */
  const ZOOM = [1, 1.25, 1.6, 2.1, 2.8]; let z = GC.phone() ? 1 : 0; host.style.setProperty('--z', ZOOM[z]);
  /* in a two-session file, show only this session's pages */
  const first = (map.find(Boolean) || { page: 1 }).page, lastQ = [...map].reverse().find(Boolean), from = p.pages ? p.pages[0] : p.split ? Math.max(1, first - 1) : 1, last = Math.min(doc.numPages, p.pages ? p.pages[1] : p.split ? (lastQ ? lastQ.page : doc.numPages) + 1 : doc.numPages);
  for (let n = from; n <= last; n++) { const box = document.createElement('div'); box.className = 'px-page'; box.dataset.n = n; const pg = await doc.getPage(n), vp = pg.getViewport({ scale: 1 }); box.style.aspectRatio = `${vp.width} / ${vp.height}`; box.dataset.h = vp.height; host.append(box); pages.push(box); }
  const draw = async box => { const n = +box.dataset.n, me = {}; if (seen.has(n)) return; seen.set(n, me); const pg = await doc.getPage(n), base = pg.getViewport({ scale: 1 }), w = W() * ZOOM[z], k = w / base.width, dpr = Math.min(2, devicePixelRatio || 1, 1800 / w), vp = pg.getViewport({ scale: k * dpr }), c = document.createElement('canvas');
    c.width = vp.width; c.height = vp.height; c.setAttribute('aria-label', `Page ${n} of the official paper`); c.setAttribute('role', 'img'); if (seen.get(n) !== me) return; box.replaceChildren(c); await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; };
  /* pages far out of sight give their memory back: phones close a tab that keeps forty pages drawn */
  const drop = box => { if (seen.delete(+box.dataset.n)) box.replaceChildren(); };
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? draw(e.target) : drop(e.target)), { root: host, rootMargin: '900px 0px' }); pages.forEach(b => io.observe(b));
  const zoom = d => { const to = Math.max(0, Math.min(ZOOM.length - 1, z + d)); if (to === z) return; const y = (host.scrollTop + host.clientHeight / 2) / host.scrollHeight, x = (host.scrollLeft + host.clientWidth / 2) / host.scrollWidth; z = to; host.style.setProperty('--z', ZOOM[z]);
    pages.forEach(b => { drop(b); io.unobserve(b); io.observe(b); }); host.scrollTop = y * host.scrollHeight - host.clientHeight / 2; host.scrollLeft = x * host.scrollWidth - host.clientWidth / 2; lab(); };
  const bar = document.createElement('div'); bar.className = 'px-zoom'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Size of the paper'); bar.innerHTML = '<button type="button" data-z="-1" aria-label="Smaller">−</button><button type="button" data-z="1" aria-label="Larger">+</button>';
  const lab = () => { bar.firstChild.disabled = z === 0; bar.lastChild.disabled = z === ZOOM.length - 1; }; lab(); host.parentElement.querySelector('.px-zoom')?.remove(); host.after(bar); bar.onclick = e => { const b = e.target.closest('[data-z]'); if (b) { e.stopPropagation(); zoom(+b.dataset.z); } };
  host.scrollLeft = (host.scrollWidth - host.clientWidth) / 2;
  viewer = { host, map, go: i => { const m = map[i]; if (!m) return; const box = pages.find(b => +b.dataset.n === m.page); if (!box) return; host.scrollTo({ top: box.offsetTop + m.y * (box.clientHeight / box.dataset.h) - 20, behavior: GC.calm ? 'auto' : 'smooth' }); }, close: () => io.disconnect() };
  onReady && onReady(viewer); return viewer; };

/* ---------- the original of a question that stands in simpler words in a lesson ----------
   Cut out of the student's own copy of the paper. A paper that is not there yet can be opened right here, once. */
let FROM; const origin = id => { if (!FROM) { FROM = {}; for (const p of GC.pyqs) for (const x of (p.from || '').split(' ').filter(Boolean)) { const [q, n] = x.split(':'); FROM[q] = { p, i: n - 1 }; } } return FROM[id]; };
/* what stands beside the year of a previous-year question */
GC.pyqNote = q => origin(q.id) ? `<button type="button" class="linky px-see" data-original="${q.id}">See the original wording</button>` : '<span>in simpler words</span>';
/* which paper is this? Every page names the institute and the session, and the scan of 2021 is known by its length */
const which = async doc => { let t = ''; for (let n = 1; n <= Math.min(6, doc.numPages); n++) t += (await (await doc.getPage(n)).getTextContent()).items.map(x => x.str).join('') + ' '; const flat = t.replace(/[\s,]/g, ''), set = /\(CS-?([12])\)/.exec(flat)?.[1], year = /GATE(20\d\d)/.exec(flat)?.[1];
  if (flat.length < 300) return GC.pyqs.filter(p => p.scan && doc.numPages >= p.pages[1]); return GC.pyqs.filter(p => !p.scan && (flat.includes(p.org.replace(/[\s,]/g, '')) || year === String(p.year)) && (!/-\d$/.test(p.id) || p.id.slice(-1) === set)); };
/* takes in any number of files and tells for each one what it was. One file can hold two sessions */
const takeIn = async (files, say) => { const got = [], no = []; for (const f of files) { say?.(`Reading ${f.name}…`); try { const L = await pdfjs(), doc = await L.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise, P = await which(doc); if (!P.length) { no.push(f.name); continue; }
    for (const p of P) { await put(fileKey(p), f); await put('map:' + p.id, await mapQuestions(doc, p)); got.push(p); } } catch { no.push(f.name); } } return { got, no }; };
/* the official files, and those that are not in this browser yet. Once all are here, nothing asks for them again */
const FILES = GC.pyqs.filter((p, i, L) => L.findIndex(x => x.qp === p.qp) === i), missing = async () => { const out = []; for (const p of FILES) if (!await get(fileKey(p)).catch(() => null)) out.push(p); return out; };
const askLess = async () => { const n = (await missing()).length, b = $('.pyx-foot [data-papers]'); if (!b) return; b.hidden = !n; b.textContent = n === FILES.length ? 'Add your papers' : `Add ${n} more paper${n === 1 ? '' : 's'}`; };
/* all papers at once: a list of links, and one button for all files. other: choose again although all are here */
GC.paperBox = async (then, need, other) => { const no = new Set((await missing()).map(p => p.id)), files = FILES, have = { has: id => !no.has(id) }; askLess();
  if (!no.size && !other) return GC.dialog(`<div class="px-orig px-box"><h2>All nine papers are here</h2><p>Every original question and every full paper opens at once now. They stay in this browser.</p><ul class="px-have">${files.map(p => `<li class="ok">${nameOf(p)}<span>Here</span></li>`).join('')}</ul><p class="px-msg" role="status"></p></div>`, 'Done');
  const d = GC.dialog(`<div class="px-orig px-box"><h2>Your official papers</h2><p>Download the papers from the GATE site, then choose all the files together. Gatecrash finds out by itself which is which. You do this once: they stay in this browser and are not uploaded.</p><ul class="px-have">${files.map(p => `<li class="${have.has(p.id) ? 'ok' : ''}${need === p.id ? ' need' : ''}">${have.has(p.id) && !other ? nameOf(p) : `<a href="${p.qp}" target="_blank" rel="noopener" download>${nameOf(p)}</a>`}<span>${have.has(p.id) ? 'Here' : 'Missing'}</span></li>`).join('')}</ul><div class="row"><label class="btn px-file">Choose the PDFs<input type="file" accept="application/pdf,.pdf" multiple hidden></label></div><p class="px-msg" role="status"></p></div>`, 'Close');
  $('input[type=file]', d).onchange = async e => { const L = [...e.target.files]; if (!L.length) return; const msg = $('.px-msg', d), { got, no } = await takeIn(L, t => { msg.textContent = t; }); if (got.length) GC.sfx('ok');
    if (got.length && then && !no.length && (!need || got.some(p => p.id === need))) { d.close(); return then(); } if (got.length) { const e2 = await GC.paperBox(then, need); if (no.length || $('input', e2)) $('.px-msg', e2).textContent = tell(got, no); } else msg.textContent = tell(got, no); }; return d; };
const nameOf = p => esc(p.scan ? 'GATE 2021 CS, both' : p.name).replace('-', '\u2011');
const tell = (got, no) => [got.length ? `Added: ${got.map(p => p.name).join(', ')}.` : '', no.length ? `Not an official GATE CS paper of 2021 to 2026: ${no.join(', ')}.` : ''].filter(Boolean).join(' ');
const EDGE = /Page\s*\d+\s*of|Organi[sz]ing\s*Institute|Computer Science and Information|^\s*GATE\s*20\d\d/i;
const cut = async (host, p, i) => { const blob = await get(fileKey(p)), L = await pdfjs(), doc = await L.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise; let map = await get('map:' + p.id).catch(() => null); if (!map?.some(Boolean)) { map = await mapQuestions(doc, p); put('map:' + p.id, map); }
  const a = map[i], b = map.slice(i + 1).find(Boolean); if (!a) throw new Error('not found'); host.replaceChildren(); const wide = host.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
  for (let n = a.page; n <= Math.min(doc.numPages, b ? b.page : a.page); n++) { const pg = await doc.getPage(n), base = pg.getViewport({ scale: 1 }), words = (await pg.getTextContent()).items.filter(x => x.str?.trim()).map(x => ({ s: x.str, y: base.height - x.transform[5] })); let top = n === a.page ? Math.max(0, a.y) : 0, low = b && n === b.page ? b.y : base.height;
    /* the foot of the page, and on a further page also its head, do not belong to the question */
    low = Math.min(low, ...words.filter(x => x.y > base.height * .8 && EDGE.test(x.s)).map(x => x.y - 24)); if (n > a.page) { const mine = words.filter(x => x.y < low - 4 && !EDGE.test(x.s) && x.y > 70); if (!mine.length) continue; top = Math.min(...mine.map(x => x.y)) - 22; } if (low - top < 16) continue;
    const vp = pg.getViewport({ scale: wide / base.width * dpr }), k = vp.width / base.width, all = document.createElement('canvas'), c = document.createElement('canvas'); all.width = vp.width; all.height = vp.height; await pg.render({ canvasContext: all.getContext('2d'), viewport: vp }).promise;
    c.width = vp.width; c.height = Math.round((low - top) * k); c.getContext('2d').drawImage(all, 0, -Math.round(top * k)); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Question ${i + 1} in the official paper`); host.append(c); } };
const showOriginal = async id => { const { p, i } = origin(id), have = await get(fileKey(p)).catch(() => null); if (!have) return GC.paperBox(() => showOriginal(id), p.id);
  const d = GC.dialog(`<div class="px-orig"><h2>${esc(p.name).replace('-', '\u2011')}, question ${p.split ? (i < 10 ? i + 1 + ' (aptitude)' : i - 9) : i + 1}</h2><div class="px-cut"><p>Opening the paper…</p></div><p class="small px-hint" hidden>The options may stand in another order than here.</p></div>`), box = $('.px-cut', d);
  return cut(box, p, i).then(() => { $('.px-hint', d).hidden = false; }, () => { box.innerHTML = `<p>The question could not be shown. Check your connection, or <a href="#pyq-${p.id}">look at the whole paper</a>.</p>`; }); };
addEventListener('click', e => { const b = e.target.closest('[data-original]'); if (!b) return; e.preventDefault(); e.stopPropagation(); GC.sfx('tap'); showOriginal(b.dataset.original); }, true);

/* ---------- the exam ---------- */
let tick;
const exam = async app => { const R = S().pyqRun; if (!R) { location.hash = 'pyq'; return; } const p = byId(R.id), Q = parse(p), wide = () => innerWidth >= 1000;
  const status = (q, k) => { const a = R.V[k] != null && R.V[k] !== '', m = R.mk[k]; return m && a ? 'ma' : m ? 'mk' : a ? 'ans' : R.seen[k] || k === R.i ? 'no' : 'new'; };
  const words = { new: 'Not visited', no: 'Not answered', ans: 'Answered', mk: 'Marked for review', ma: 'Answered and marked' };
  const pal = () => { const c = {}; Q.forEach((q, k) => { const s = status(q, k); c[s] = (c[s] || 0) + 1; }); const grp = (a, b, h) => `<p class="mx-sec">${h}</p><div class="mx-grid">${Q.slice(a, b).map((q, j) => { const k = a + j, s = status(q, k); return `<button type="button" data-k="${k}" class="st-${s}" ${k === R.i ? 'aria-current="true"' : ''} aria-label="${q.label}, ${words[s]}">${p.split ? q.label.split(' ')[1] : k + 1}</button>`; }).join('')}</div>`;
    return `<details class="mx-pal" ${wide() ? 'open' : ''}><summary>All questions <span>${(c.ans || 0) + (c.ma || 0)} of 65 answered</span></summary><ul class="mx-key">${Object.entries(words).map(([k, w]) => `<li><i class="st-${k}"></i>${w} <b>${c[k] || 0}</b></li>`).join('')}</ul>${grp(0, 10, 'General Aptitude')}${grp(10, 65, 'Computer Science')}</details>`; };
  const input = (q, v) => q.t === 'nat' ? `<label class="px-nat">Your answer <input inputmode="decimal" autocomplete="off" name="nat" value="${v ?? ''}" aria-label="Your answer to ${q.label}">${GC.signKey}</label>`
    : `<div class="px-opts" role="${q.t === 'mcq' ? 'radiogroup' : 'group'}" aria-label="Options for ${q.label}">${L4.map(l => `<label class="px-opt"><input type="${q.t === 'mcq' ? 'radio' : 'checkbox'}" name="o" value="${l}"${v && String(v).includes(l) ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div>`;
  const read = () => { const q = Q[R.i], f = $('.px-panel form', app); if (!f) return; if (q.t === 'nat') { const s = f.nat.value.trim().replace('−', '-'); if (s === '' || isNaN(+s)) delete R.V[R.i]; else R.V[R.i] = s; }
    else { const c = $$('input[name=o]:checked', f).map(x => x.value).sort().join(''); if (c) R.V[R.i] = c; else delete R.V[R.i]; } };
  const panel = () => { const q = Q[R.i]; R.seen[R.i] = 1; $('.px-panel', app).innerHTML = `<form><p class="mx-meta"><b>${p.split ? q.label : 'Question ' + (R.i + 1)}</b><span>${kindWord[q.t]}</span><span>${q.m} mark${q.m > 1 ? 's' : ''}</span><span>${q.t === 'mcq' ? `wrong: −${q.m === 1 ? '1/3' : '2/3'}` : GC.two('no minus marks', 'no minus')}</span></p>
      ${viewer && !viewer.map[R.i] ? '<p class="small">Gatecrash could not find this question in the file. Scroll the paper to it.</p>' : ''}${input(q, R.V[R.i])}
      <div class="row mx-btns"><button class="btn">${R.i === 64 ? 'Save' : 'Save and next'}</button><button class="btn ghost" type="button" data-m>${R.mk[R.i] ? GC.two('Unmark and next', 'Unmark') : GC.two('Mark for review and next', 'Mark')}</button><button class="btn ghost" type="button" data-c>${GC.two('Clear answer', 'Clear')}</button>${R.i ? '<button class="btn ghost" type="button" data-b>Back</button>' : ''}</div></form>${pal()}`;
    $$('.mx-tabs [role=tab]', app).forEach(t => t.setAttribute('aria-selected', String((+t.dataset.k === 0) === (R.i < 10)))); GC.save(); };
  const go = (k, jump = true) => { read(); R.i = Math.max(0, Math.min(64, k)); panel(); if (jump && viewer) viewer.go(R.i); };
  app.innerHTML = `<section class="mx-bar"><div class="wrap"><h1>${esc(p.name)}</h1><div class="mx-tabs" role="tablist"><button role="tab" data-k="0" aria-selected="true" aria-label="General Aptitude">${GC.two('General Aptitude', 'GA')}</button><button role="tab" data-k="10" aria-selected="false" aria-label="Computer Science">${GC.two('Computer Science', 'CS')}</button></div><p class="clock mx-clock" role="timer" aria-label="Time left">${hms(R.left)}</p><div class="mx-acts"><button class="btn sm" type="button" data-calc aria-label="Calculator">${GC.two('Calculator', '<svg viewBox="0 0 24 24" width="24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><rect x="4.500" y="2.500" width="15" height="19" rx="2.500"/><path d="M8.500 7h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h.01M15.500 16.500h.01"/></svg>')}</button><button class="btn sm red" type="button" data-end>Hand in</button></div></div></section>
    <section class="px-body"><div class="px-cols"><div class="px-frame"><div class="px-pdf" tabindex="0" aria-label="The official question paper"></div></div><div class="px-panel"></div></div></section>`;
  panel(); openViewer($('.px-pdf', app), p, v => { v.go(R.i); panel(); }).catch(() => { $('.px-pdf', app).innerHTML = '<p class="px-load">The paper could not be shown. Check your connection once, so the PDF reader can load, then try again.</p>'; });
  app.onsubmit = e => { e.preventDefault(); GC.sfx('clunk'); go(R.i + 1); };
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.k) go(+b.dataset.k);
    else if ('m' in b.dataset) { read(); R.mk[R.i] = !R.mk[R.i]; if (!R.mk[R.i]) delete R.mk[R.i]; go(R.i + 1); }
    else if ('c' in b.dataset) { delete R.V[R.i]; panel(); }
    else if ('b' in b.dataset) go(R.i - 1);
    else if ('calc' in b.dataset) GC.toggleCalc && GC.toggleCalc();
    else if ('end' in b.dataset) { read(); GC.save(); const n = 65 - Object.keys(R.V).length, mk = Object.keys(R.mk).length; const d = GC.dialog(`<h2>Hand in your paper?</h2><p>${n ? `${n} question${n > 1 ? 's have' : ' has'} no answer.` : 'Every question has an answer.'}${mk ? ` ${mk} ${mk > 1 ? 'are' : 'is'} marked for review.` : ''} You have ${hms(R.left)} left.</p>${GC.leaveRun('pyq')}<button class="btn red" id="yes">Hand in</button>`, 'Keep working'); $('#yes', d).onclick = () => { d.close(); finish(app); }; } };
  app.onchange = e => { if (e.target.closest('.px-panel form')) { read(); GC.save(); } };
  clearInterval(tick); let last = Date.now(); tick = setInterval(() => { const now = Date.now(), dt = (now - last) / 1000; last = now; if (document.hidden || !S().pyqRun) return; R.left -= Math.min(dt, 2); (R.tm || (R.tm = {}))[R.i] = (R.tm[R.i] || 0) + Math.min(dt, 2);
    const c = $('.mx-clock', app); if (c) { c.textContent = hms(R.left); c.classList.toggle('low', R.left < 600); } if ((R.left | 0) % 15 === 0) { read(); GC.save(); } if (R.left <= 0) { read(); finish(app, true); } }, 1000);
  scrollTo(0, 0); };
GC.leavePyq = () => { clearInterval(tick); if (viewer) { viewer.close(); viewer = null; } };

/* ---------- marking ---------- */
const finish = (app, late) => { const R = S().pyqRun; if (!R) return; clearInterval(tick); const p = byId(R.id), Q = parse(p); let ga = 0, cs = 0, neg = 0, n = 0;
  
  const r2 = x => Math.round(x * 100) / 100, rec = { id: p.id, at: Date.now(), sc: r2(ga + cs), ga: r2(ga), cs: r2(cs), neg: r2(-neg), n, secs: Math.round(SECS - Math.max(0, R.left)), V: { ...R.V }, t: Q.map((q, i) => Math.round(R.tm?.[i] || 0)) };
  GC.earn(s => { s.pyqDone = [...(s.pyqDone || []), rec].slice(-60); GC.endRun('pyqRun', s); }, 'Real paper marked');
  GC.sfx('win'); location.hash = 'pyq-result' + (done().length - 1); };

const result = (app, k) => { const d = done()[k]; if (!d) { location.hash = 'pyq'; return; } const p = byId(d.id), Q = parse(p), best = Math.max(...done().filter(x => x.id === d.id).map(x => x.sc));
  const your = (q, v) => v == null || v === '' ? '<i>No answer</i>' : q.t === 'msq' ? String(v).split('').join(', ') : esc(v);
  const row = (q, i) => { const v = d.V[i], m = score(q, v), cls = q.all ? 'all' : v == null ? 'skip' : m > 0 ? 'ok' : 'no';
    return `<tr class="px-${cls}"><td><button class="linky" data-q="${i}">${q.label}</button></td><td>${your(q, v)}</td><td>${keyText(q)}</td><td><b>${m > 0 ? '+' : ''}${Math.round(m * 100) / 100}</b></td></tr>`; };
  app.innerHTML = `<section class="quest-top mx-top pr-top"><div class="wrap"><a class="back" href="#pyq">Back to real papers</a><h1>${esc(p.name)}</h1><p class="score">${d.sc} <span>of 100 marks</span></p><p>${d.sc >= best && done().filter(x => x.id === d.id).length > 1 ? 'Your best on this paper so far. ' : ''}Aptitude ${d.ga} of 15, computer science ${d.cs} of 85. ${d.neg ? `Minus marks took away ${d.neg}.` : 'No minus marks lost.'} Time used: ${hms(d.secs)}.</p><div class="row"><a class="btn" href="#pyq-${p.id}">Sit it again</a><a class="btn ghost" href="#pyq">All real papers</a></div></div></section>
    ${d.t && GC.timeView(d.t.map((x, i) => { const q = Q[i], v = d.V[i], m = score(q, v); return { n: i, name: '', label: q.label, s: x, m: q.m, st: m > 0 ? 'ok' : v == null ? 'left' : 'no' }; })).replace(/^(.+)$/s, '<section class="quest px-time"><div class="wrap">$1</div></section>') || ''}
    <section class="px-body"><div class="px-cols"><div class="px-frame"><div class="px-pdf" tabindex="0" aria-label="The official question paper"></div></div><div class="px-panel px-review"><h2>Question by question</h2><p class="small">${p.scan ? 'The key is the official final key.' : 'Pick a question to see it in the paper. The key is the official final key.'}</p><div class="scroll"><table class="fc-tab px-tab"><tr><th>Q</th><th>Yours</th><th>Key</th><th>Marks</th></tr>${Q.map(row).join('')}</table></div></div></div></section>`;
  openViewer($('.px-pdf', app), p).catch(() => {});
  app.onclick = e => { const b = e.target.closest('[data-q],.at-slow [data-n]'); if (b && viewer) { viewer.go(+(b.dataset.q ?? b.dataset.n)); if (innerWidth < 1000) $('.px-pdf', app).scrollIntoView({ behavior: GC.calm ? 'auto' : 'smooth' }); } };
  scrollTo(0, 0); };
GC.pyqToday = () => GC.omToday() || done().some(d => GC.day(new Date(d.at)) === GC.day());
GC.pyqCount = () => done().length + GC.omCount();
}
