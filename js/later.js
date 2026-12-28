/* What a visitor does not need at once: the puzzles and toys of a subject, and the reasons for its wrong options.
   index.html names these files with <link rel="later">, which a browser does not fetch. They come when an island, a topic or a question opens.
   sw.js puts all of them into the offline copy in the background, so nothing is missing without internet. */
{
const come = {}, here = new Set(), path = (id, kind) => `js/subjects/${id}/${kind}.js`;
/* fetches a file once. After a failure the next call tries again */
GC.bring = (id, kind) => come[id + kind] ||= new Promise((ok, no) => {
  const from = document.querySelector(`link[rel=later][href^="${path(id, kind)}"]`), s = document.createElement('script');
  s.onload = () => { here.add(id + kind); s.remove(); ok(); }; s.onerror = () => { delete come[id + kind]; s.remove(); no(new Error('not here: ' + path(id, kind))); };
  s.src = from ? from.getAttribute('href') : path(id, kind); document.head.append(s); });
/* an island or a topic is open: get both, and say nothing if that fails. Whoever needs them asks again */
GC.ready = id => ['puzzles', 'why'].forEach(k => GC.bring(id, k).catch(() => {}));

/* a toy or a puzzle: list = 'toys' or 'play'. It starts at once if its file is here, otherwise it says that it is on its way */
GC.start = (id, list, name, el, ...more) => { const go = () => GC[list][name](el, ...more); if (GC[list][name]) return go();
  const what = list === 'toys' ? 'drawing' : 'puzzle', say = t => { el.innerHTML = `<p class="say" role="status">${t}</p>`; };
  const get = () => { const slow = setTimeout(() => el.isConnected && say(`The ${what} is on its way.`), 350);
    GC.bring(id, 'puzzles').then(() => { if (!GC[list][name]) throw new Error('an older file'); clearTimeout(slow); if (el.isConnected) { el.innerHTML = ''; go(); } })
      .catch(() => { clearTimeout(slow); if (!el.isConnected) return; say(`The ${what} did not load. Check your connection.`); const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = 'Try again';
        /* the file came but does not know this name: the site has changed since this page was opened */
        b.onclick = () => { if (here.has(id + 'puzzles')) return location.reload(); el.innerHTML = ''; get(); }; el.append(b); }); }; get(); };

/* the reasons for the options of a question. Real papers bring none */
const home = q => q.t === 'nat' && q.d !== 'formal' ? null : GC.qHome(q.id)?.s.id, waits = [];
GC.whyHere = q => { const id = home(q); return !id || here.has(id + 'why'); };
GC.bringWhy = qs => Promise.all([...new Set(qs.map(home))].filter(Boolean).map(id => GC.bring(id, 'why')));
/* words that need the reasons: written now, or a mark that turns into them as soon as they are here. wait = what to say until then */
GC.withWhy = (q, words, wait) => { if (GC.whyHere(q)) return words(); const n = waits.push(words) - 1;
  GC.bringWhy([q]).then(() => { document.querySelectorAll(`[data-wait="${n}"]`).forEach(e => { e.outerHTML = waits[n](); }); waits[n] = null; }, () => {}); return wait ? `<p class="why" data-wait="${n}">${wait}</p>` : `<i hidden data-wait="${n}"></i>`; };
}
