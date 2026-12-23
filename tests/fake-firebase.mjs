/* A stand-in for Firebase: signed in as "me", everything in memory. Lets the tests see the leaderboard and the online copy without any account.
     serve(ROOT, withFirebase)   ?n=30 puts 30 people on the leaderboard, window.__off = true cuts the line, window.__db is the database */
const lite = `
const D = window.__db = { progress: {}, crew: {}, feedback: {}, reminders: {} }, N = +(new URLSearchParams(location.search).get('n') || 0);
for (let i = 0; i < N; i++) D.crew['u' + i] = { name: i === 2 ? '<img src=x onerror=window.__hit=1>' : 'Sailor ' + i, xp: 9000 - i * 30, solved: (i * 37) % 700, secs: (i * 7919) % 300000, cleared: 3 };
window.__off = false; const go = v => window.__off ? Promise.reject(new Error('offline')) : Promise.resolve(v);
export const getFirestore = () => ({}), doc = (d, c, id) => ({ c, id }), collection = (d, c) => ({ c, w: [] }), orderBy = (k, o) => ({ t: 'o', k, o }), limit = n => ({ t: 'l', n }), where = (k, op, v) => ({ t: 'w', k, op, v }), query = (q, ...w) => ({ c: q.c, w: [...q.w, ...w] });
const run = q => { let L = Object.entries(D[q.c]); for (const w of q.w) if (w.t === 'w') L = L.filter(([, r]) => w.op === '>' ? r[w.k] > w.v : r[w.k] === w.v); for (const w of q.w) if (w.t === 'o') L.sort((a, b) => b[1][w.k] - a[1][w.k]); for (const w of q.w) if (w.t === 'l') L = L.slice(0, w.n); return L; };
const snap = r => ({ id: r.id, ref: r, exists: () => !!(D[r.c] || {})[r.id], data: () => D[r.c][r.id] });
export const getDocs = q => go({ docs: run(q).map(([id, r]) => ({ id, ref: { c: q.c, id }, data: () => r })) }), getCount = q => go({ data: () => ({ count: run(q).length }) }), getDoc = r => go(snap(r));
export const setDoc = (r, v) => go().then(() => { (D[r.c] ||= {})[r.id] = v; }), deleteDoc = r => go().then(() => { delete D[r.c][r.id]; });
export const runTransaction = (d, f) => go().then(() => f({ get: async r => snap(r), set: (r, v) => { (D[r.c] ||= {})[r.id] = v; } }));`;
export const withFirebase = {
  swap: (f, t) => f === '/js/config.js' ? t.replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\//, '/fake/') : undefined,
  extra: { '/fake/firebase-app.js': 'export const initializeApp = c => ({ c });', '/fake/firebase-firestore-lite.js': lite,
    '/fake/firebase-auth.js': "export const getAuth = () => ({}); export const onAuthStateChanged = (a, f) => { window.__auth = f; f({ uid: 'me', email: 'sam@example.test', emailVerified: true, providerData: [{ providerId: 'google.com' }] }); };" } };
