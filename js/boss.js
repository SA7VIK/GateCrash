/* The final exam of an island (#os-boss) and its certificate */
{
const { $ } = GC, { qBody, readV } = GC.qParts();
const S = () => GC.state();

/* ================= the final exam ================= */
let examTick;
GC.leaveExam = () => clearInterval(examTick);
GC.bossPage = (app, sub) => {
  const c = GC.content[sub.id], cleared = c.topics.filter(t => S().cleared[t.id]).length;
  if (cleared < 6 && !S().boss[sub.id]?.won) { location.hash = sub.id; return; }
  const pool = GC.shuffle(c.topics).slice(0, 6).map(t => GC.shuffle(t.qs.filter(q => q.d !== 'easy'))[0]), qs = GC.shuffle([...pool, ...GC.shuffle(c.bossQs).slice(0, 4)]), V = {}, mark = {}, tm = {}; let i = 0, left = 900, over = false; const t0 = Date.now();
  const pal = () => `<div class="palette">${qs.map((q, k) => `<button type="button" data-k="${k}" ${k === i ? 'aria-current="true"' : ''} class="${V[q.id] != null ? 'ok' : ''}${mark[q.id] ? ' mk' : ''}" aria-label="Question ${k + 1}${V[q.id] != null ? ', answered' : ''}${mark[q.id] ? ', marked' : ''}">${k + 1}</button>`).join('')}</div>`;
  const clock = () => `${left / 60 | 0}:${String(left % 60).padStart(2, '0')}`;
  const keep = () => { if ($('.sheet-q', app)) { const v = readV(qs[i], app); if (v == null) delete V[qs[i].id]; else V[qs[i].id] = v; } };
  let drawn = -1; const draw = () => { const q = qs[i], keep = GC.keepPane(app, drawn === i); drawn = i; app.innerHTML = `<section class="quest-top exam"><div class="wrap exam-bar"><h1>${c.theme.exam}</h1><p class="clock" role="timer">${clock()}</p><button class="btn sm red nt" type="button" data-end>Hand in</button></div></section><section class="quest"><div class="wrap qz"><form class="sheet-q qz-f">${GC.qzParts(`<p class="small">Question ${i + 1} of 10</p>${qBody(q, V[q.id], false, 'x-' + q.id)}`, '', `<button class="btn">${i === 9 ? 'Save' : 'Save and next'}</button><button class="btn ghost" type="button" data-m>${mark[q.id] ? GC.two('Remove mark', 'Unmark') : GC.two('Mark for later', 'Mark')}</button><button class="btn ghost" type="button" data-c>${GC.two('Clear answer', 'Clear')}</button><button class="btn red wt" type="button" data-end>Hand in</button>`, pal(), 'xm-btns')}</form></div></section>`; keep(); GC.qzSet($('.qz', app)); };
  const top = () => { const y = $('.exam', app).offsetTop; if (scrollY > y) scrollTo(0, y); };
  app.onsubmit = e => { e.preventDefault(); keep(); GC.sfx('clunk'); if (i < 9) i++; draw(); top(); };
  app.onclick = e => { const b = e.target.closest('button'); if (!b || over) return; const q = qs[i]; if (b.dataset.k) { keep(); i = +b.dataset.k; draw(); top(); } else if ('m' in b.dataset) { keep(); mark[q.id] = !mark[q.id]; draw(); } else if ('c' in b.dataset) { delete V[q.id]; draw(); } else if ('end' in b.dataset) { keep(); const n = 10 - Object.keys(V).length; const d = GC.dialog(`<h2>Hand in your paper?</h2><p>${n ? `${n} question${n > 1 ? 's have' : ' has'} no answer yet.` : 'Every question has an answer.'} You have ${clock()} left.</p><button class="btn" id="yes">Hand in</button>`, 'Keep working'); $('#yes', d).onclick = () => { d.close(); finish(); }; } };
  clearInterval(examTick); examTick = setInterval(() => { left--; tm[qs[i].id] = (tm[qs[i].id] || 0) + 1; const k = $('.clock', app); if (k) { k.textContent = clock(); k.classList.toggle('low', left < 120); } if (left <= 0) { keep(); finish(); } }, 1000);
  const finish = () => { if (over) return; over = true; const now = Date.now(); clearInterval(examTick); GC.$('dialog.gc-dlg')?.close(); let sc = 0, tot = 0; const rows = qs.map(q => { const v = V[q.id], ok = GC.isRight(q, v), m = v == null ? 0 : ok ? q.m : q.t === 'mcq' ? -q.m / 3 : 0; sc += m; tot += q.m; return { q, v, ok, m }; }); const pct = Math.round(sc / tot * 100), win = sc / tot >= .6 - 1e-9, was = S().boss[sub.id]?.won, best0 = S().boss[sub.id]?.best ?? -99;
    GC.earn(s => { GC.handIn(s, rows.map(r => ({ ...r, secs: tm[r.q.id] || 0 }))); s.examLog = [...(s.examLog || []), { id: sub.id, at: now }].slice(-300); const b = s.boss[sub.id] || { best: -99 }; s.boss[sub.id] = { won: !!(b.won || win), best: Math.max(b.best, pct), at: b.at || (win ? Date.now() : 0) }; }, 'Exam finished');
    const kept = GC.logTry({ at: now, k: 'boss', s: sub.id, ids: qs.map(q => q.id), a: qs.map(q => V[q.id] ?? null), sc: Math.round(sc * 100) / 100, tot, secs: Math.round((now - t0) / 1000), t: qs.map(q => tm[q.id] || 0) });
    app.onsubmit = app.onclick = null; const num = x => (x > 0 ? '+' : '') + (Math.round(x * 100) / 100).toString().replace('-', '−');
    app.innerHTML = `<section class="quest-top exam"><div class="wrap"><h1>${win ? 'You beat ' + c.theme.bossName : 'Not this time'}</h1><p class="score">${num(sc).replace('+', '')} <span>of ${tot} marks, ${String(pct).replace('-', '−')}%</span></p><p>${win ? (was ? 'The key is already yours.' : c.theme.winLine) : 'You need 60%. Go through what you missed below, then come back. The questions will change.'}</p><div class="row">${win ? `<button class="btn" id="cert2">${c.theme.winBtn}</button>` : ''}<a class="btn${win ? ' ghost' : ''}" href="#${sub.id}">Back to ${sub.place}</a></div></div></section><section class="quest"><div class="wrap an"></div></section>`; GC.reviewPart($('.an', app), kept); GC.showTry(kept); scrollTo(0, 0);
    if (win) { GC.sfx('win'); $('#cert2', app).onclick = () => certificate(sub); GC.keyMoment(sub, { first: !was, pct, best: pct > best0, was: best0 }); } };
  draw();
};

const certificate = GC.certificate = sub => { const s = S(), st = GC.stats(), b = s.boss[sub.id], d = new Date(b.at || Date.now()).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  const dlg = GC.dialog(`<div class="cert"><svg viewBox="0 0 120 60" width="120" aria-label="Golden key"><g fill="none" stroke="#F2A900" stroke-width="9"><circle cx="26" cy="30" r="17"/><path d="M43 30h66M92 30v16M106 30v13"/></g></svg><h2>${sub.place}</h2><p>This certifies that</p><p class="who"></p><p>cleared ${sub.name} with a best score of <b>${b.best}%</b>, after solving <b>${st.solved}</b> problems in <b>${GC.dur(st.secs)}</b>.</p><p class="small">${d}. A Gatecrash certificate, for pride and not for official use.</p></div><label class="num">Name on the certificate <input id="cert-name" maxlength="40" autocomplete="off"></label>`, 'Back to the voyage');
  const w = $('.who', dlg), n = $('#cert-name', dlg), put = () => w.textContent = s.name || 'Your name here'; n.value = s.name; put(); n.oninput = () => { s.name = n.value; put(); GC.save(); }; };
}
