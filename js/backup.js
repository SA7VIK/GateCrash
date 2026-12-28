/* A copy of your progress as a file: save it, bring it back, or carry it to another device without an account.
   Bringing a file back adds to what is here (GC.merge), so nothing is lost by it. */
{
const { $ } = GC, S = () => GC.state();
const used = () => Object.keys(S().q).length + Object.keys(S().cards).length;
const signedIn = () => GC.account?.state === 'in' && GC.cloud;
/* ask the browser not to clear this site when space runs low. Firefox would open a question for it, so it is left out */
if (navigator.storage?.persist && !/Firefox/.test(navigator.userAgent)) setTimeout(() => { if (used()) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {}); }, 8000);

const save = () => { GC.save(); const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'gatecrash', v: 1, at: Date.now(), data: S() })], { type: 'application/json' }));
  a.href = url; a.download = `gatecrash-progress-${GC.day()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); GC.toast('Copy saved', 'Look in your downloads'); };

/* a file can come from anywhere: only known fields of the right kind, and no text that could act as HTML */
const clean = x => typeof x === 'string' ? x.replace(/[<>"&`]/g, '').slice(0, 400) : Array.isArray(x) ? x.map(clean) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== '__proto__').map(([k, v]) => [clean(k), clean(v)])) : x;
const kind = v => Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
const EXTRA = { drillSet: 'object', drillRun: 'object', drillOpt: 'object', mockRun: 'object', pyqRun: 'object', pyqDone: 'array', omDone: 'array', omRun: 'object', exam: 'object', missSeeded: 'number', ended: 'object' };
GC.readBackup = text => { const f = JSON.parse(text); if (f?.app !== 'gatecrash' || kind(f.data) !== 'object') throw new Error('not ours'); const like = GC.blank(), out = {};
  for (const [k, v] of Object.entries(f.data)) { const want = k in like ? kind(like[k]) : EXTRA[k]; if (want && kind(v) === want) out[k] = clean(v); }
  if (!out.q || !out.cards) throw new Error('empty'); return out; };
const bring = async file => { const say = $('.bk-msg'); let d; try { if (file.size > 3e6) throw new Error('big'); d = GC.readBackup(await file.text()); GC.takeIn(d); } catch (e) { say.textContent = 'This is not a Gatecrash copy, or the file is damaged. Nothing was changed.'; return; }
  const n = Object.values(d.q).filter(r => r?.ok).length; GC.$('dialog.gc-dlg')?.close(); GC.toast('Your progress is back', `${n} solved question${n === 1 ? '' : 's'} added`); GC.hud(); dispatchEvent(new HashChangeEvent('hashchange')); };

GC.backupDialog = () => { const inn = signedIn(), can = GC.account && GC.account.state !== 'none' && !inn;
  const d = GC.dialog(`<h2>Keep a copy of your progress</h2><p>${inn ? 'Your progress is already saved to your account. A file is an extra copy.' : 'Your progress is saved only in this browser. Clearing its data deletes it, and Safari can clear a site you have not opened for a week.'}</p>
    <div class="bk"><section><h3>Save a copy</h3><p>A small file with everything you have done. Keep it anywhere.</p><button class="btn" type="button" data-save>Save a copy</button></section>
    <section><h3>Bring a copy back</h3><p>On this device or a new one. It adds to what is here and deletes nothing.</p><label class="btn ghost">Choose the file<input type="file" class="vh" accept="application/json,.json"></label></section></div>
    <p class="bk-msg" role="alert"></p>${can ? '<p>Or <button class="linky" type="button" data-sign>sign in</button> and every device stays in step by itself.</p>' : ''}`, '');
  $('[data-save]', d).onclick = save; $('input[type=file]', d).onchange = e => { if (e.target.files[0]) bring(e.target.files[0]); };
  $('[data-sign]', d)?.addEventListener('click', () => { d.close(); GC.accountDialog(); }); };
/* on the progress page, for someone with work to lose and no account */
GC.backupNote = () => signedIn() || used() < 10 ? '' : `<p class="bk-note"><span>Your progress lives only in this browser.</span> <button class="btn sm" type="button" data-backup>Keep a copy</button></p>`;
addEventListener('click', e => { if (e.target.closest('[data-backup]')) GC.backupDialog(); });
}
