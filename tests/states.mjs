/* The pages and moments of the site that tests visit. Each one is [name, address, what to do there].
   What to do runs in the page: q and qa find elements, w waits. */

/* a student half way through: four subjects begun, one won, mistakes made, papers sat, a leaderboard */
export const student = () => { localStorage.clear(); const st = GC.state(), now = Date.now(), dn = GC.dayN();
  for (const sid of ['os', 'ga', 'db', 'pds']) GC.content[sid].topics.forEach((t, ti) => { if (ti > (sid === 'os' ? 99 : 3)) return; t.cards.forEach((_, i) => { st.cards[GC.pageKey(t, i)] = 1; }); t.worked.forEach((_, j) => { if (j < 1 || sid === 'os') st.solved[`${t.id}:w${j}`] = 1; }); t.qs.forEach((x, i) => GC.answer(x, (i + ti) % 4 !== 0)); if (sid === 'os' || ti === 1) st.cleared[t.id] = 1; });
  st.boss.os = { won: true, at: now - 9e9, best: 90 }; st.mastery.pds = { gold: now - 1e9, best: 9, last: dn - 9 };
  ['os', 'ga', 'db', 'cn'].forEach((s, k) => GC.formula.by[s].forEach((c, i) => { if (i < 12 - k * 2) st.rev[c.id] = { b: 1 + i % 4, d: dn + (i % 5 ? 3 : 0), t: 1 + i % 4, a: dn - 1 }; }));
  st.mocks = [[41, 1], [47, 0], [60, 1]].map(([s, f], i) => ({ at: now - (9 - i) * 864e5, sc: f ? s : s / 2, tot: f ? 100 : 50, full: !!f })); st.pyqDone = [{ id: '2023', at: now - 3 * 864e5, sc: 55.33, ga: 11, cs: 44, neg: 3, secs: 9000 }];
  for (let i = 0; i < 35; i++) { const d = new Date(now - i * 864e5); st.days[GC.day(d)] = { s: [0, 600, 1900, 5400][i * 7 % 4], q: i % 9 }; } GC.save(); };
const board = "GC.account.state='in';GC.cloud={kind:'firebase',leave:async()=>{}};GC.state().board=true;GC.boards={xp:{rows:Array.from({length:17},(_,i)=>({id:'u'+i,name:i==3?'A very long nickname xx':'Sailor '+(i+1),xp:8000-i*430,solved:(i*37)%700,secs:200000-i*9000,me:i===6})),total:17}};GC.onBoard();await w(30);";
const point = n => `qa('.yd-scene li>a')[${n}].focus();await w(120);`, thing = n => `qa('.dk-thing')[${n}].focus();await w(60);`;
const check = "q('.qz-f').requestSubmit();await w(60);";
const pick = "{const i=q('.qz-f .nat input');if(i){i.value='998877';i.dispatchEvent(new Event('input',{bubbles:true}))}else q('.qz-f .opts input').click()}";

export const pages = [
  ['home', '', ''], ['practice', 'practice', ''], ...[1, 2, 3, 4, 5].map(i => [`practice thing ${i}`, 'practice', thing(i)]),
  ...['focus', 'drill', 'mistakes', 'mock', 'pyq', 'history', 'revise', 'revise-today', 'revise-os', 'revise-os-vm', 'progress', 'lamp'].map(h => [h, h, '']),
  ['revise card', 'revise', "q('.rvx-flip').click();await w(40);q('[data-next]').click();await w(40)"], ...[1, 2, 3].map(i => [`revise way ${i}`, 'revise-os', `qa('.rv-modes button')[${i}].click();await w(80)`]),
  ['leaderboard', 'leaderboard', board], ['leaderboard time', 'leaderboard', board + "q('[data-race=secs]').click();await w(60)"], ['leaderboard to join', 'leaderboard', board.replace('board=true', 'board=false')], ['crew', 'crew', "qa('.pgx-hole')[0].click()"]
];
export const islands = ids => ids.flatMap(id => [[`island ${id}`, id, ''], [`island ${id}, topic 5`, id, point(4)], [`exam ${id}`, `${id}-boss`, '']]);
export const windows = [
  ['menu', '', "q('#me').click()"], ['search', '', "q('#find').click();await w(40);{const i=q('dialog input');i.value='deadlock';i.dispatchEvent(new Event('input',{bubbles:true}))}await w(80)"], ['the marks', '', "q('#see-all').click()"], ['the route', '', "q('.voy-route').click()"],
  ['the plan', '', "GC.planDrawerOpen();await w(60)"], ['exam date', '', "GC.askExamDate(()=>{})"], ['quick question', '', "q('.hmx-q .rv-opts button').click()"], ['an island on the map', '', "q('.isle').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(60)"],
  ['bottle', '', "q('.bottle').dispatchEvent(new MouseEvent('click',{bubbles:true}));await w(60)"], ['whale', '', "q('.whale').dispatchEvent(new MouseEvent('click',{bubbles:true}))"], ['the gate', '', "q('.gate').dispatchEvent(new MouseEvent('click',{bubbles:true}))"],
  ['ships', 'progress', "q('#fleet').click()"], ['keep a copy', '', 'GC.backupDialog()'], ['sign in', '', "GC.account.state='out';GC.accountDialog()"], ['new account', '', "GC.account.state='out';GC.accountDialog();q('[data-m=new]').click()"], ['trial', 'os', "q('[data-trial]').click()"], ['certificate', 'os', "q('#cert').click();await w(60)"], ['where the lamp goes', 'lamp', "q('[data-where]').click()"], ['a real paper', 'pyq', "q('[data-how]').click()"], ['toasts', '', "GC.toast('Welcome aboard','Your progress is saved to your account');await w(30)"], ['reminder', '', "GC.remindDialog?.()"]
];
/* papers, exams and sets while they run, and what comes after */
export const papers = [
  ['half paper', 'mock', "q('[data-start=half]').click();await w(120)"], ['half paper, calculator', 'mock', "q('[data-start=half]')?.click();await w(120);if(!q('.mx-grid'))location.hash='mock-go';await w(100);qa('.mx-top button').find(b=>/alc/.test(b.textContent+b.getAttribute('aria-label')))?.click();await w(60)"],
  ['set', 'drill', "q('[data-go=set]').click();await w(120)"], ['timed set', 'drill', "q('[data-r=pyq]').click();await w(120)"], ['mistakes again', 'mistakes', "q('.mkx .dk-act .btn').click();await w(120)"], ['trial runs', 'os-trial', ''], ['a real paper starts', 'pyq-2024-1', ''], ['this year’s mock', 'pyq-mock27-1', '']
];
const stage = n => `qa('.stages button')[${n}].click();await w(70);`;
export const topics = ids => ids.flatMap(id => [[`${id} learn`, id, ''], [`${id} examples`, id, stage(1)], [`${id} puzzle`, id, stage(2)], [`${id} questions`, id, stage(3)]]);
export const answers = ['os-vm', 'ga-num', 'db-sql', 'dl-map', 'toc-fa', 'em-eig'].flatMap(id => [
  [`${id} wrong answer`, id, stage(3) + pick + check], [`${id} stuck`, id, stage(3) + "q('[data-stuck]').click();await w(50);q('[data-clue]')?.click();await w(50)"], [`${id} solution`, id, stage(3) + "q('[data-stuck]').click();await w(50);q('[data-clue]')?.click();await w(50);q('[data-sol],[data-show]')?.click();await w(50)"],
  [`${id} example steps`, id, stage(1) + "for(let i=0;i<4;i++){const b=qa('#stage .pager .btn,#stage .qz-go .btn,#stage .btn').find(b=>/step|show|next/i.test(b.textContent));if(b)b.click();await w(30)}"], [`${id} set 2`, id, stage(3) + "qa('.qsets button')[1]?.click();await w(60)"]]);
/* every page of a lesson, one after the other: for a deep look */
export const lessonPages = (id, n) => Array.from({ length: n - 1 }, (_, i) => [`${id} page ${i + 2}`, id, `${stage(0)}q('.pager .dots [data-j="${i + 1}"]').click();await w(40)`]);
