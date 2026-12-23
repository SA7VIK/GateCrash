// checks every revision card: shape, unique ids, topics covered, wrong pieces really different, sliders never break
const { fs, ROOT, stub } = require('./load.cjs');
let bad=0,n=0,tries=0;const say=(...a)=>{bad++;console.log(...a)};
for(const[sid,L]of Object.entries(GC.decks)){const T=GC.content[sid].topics.map(t=>t.id),seen=new Set,got={};
 for(const c of L){n++;const[id,q,f,hook,w,live,fn]=c,t=sid+'-'+id.split('.')[0];if(seen.has(id))say('double id',sid,id);seen.add(id);got[t]=(got[t]||0)+1;if(!T.includes(t))say('no topic',t);
  const g=f.match(/«(.*?)»/g);if(!g||g.length!==1)say('gap',sid,id,f);const gap=g[0].slice(1,-1);if(!Array.isArray(w)||w.length!==3||new Set(w).size!==3)say('wrongs',sid,id,w);if(w.includes(gap))say('wrong = right',sid,id);
  for(const s of [q,f,hook,...w])if((s.match(/\{/g)||[]).length!==(s.match(/\}/g)||[]).length||/[A-Z]{12,}/.test(s))say('braces',sid,id,s);
  if(!hook||hook.length>125)say('hook',sid,id,hook&&hook.length);if(q.length>62)say('long question',sid,id,q.length);
  if(live){const ks=Object.keys(live),run=v=>{tries++;let o;try{o=fn(v)}catch(e){return say('throws',sid,id,e.message,JSON.stringify(v))}if(typeof o!=='string'||/NaN|undefined|Infinity|null|\[object/.test(o))say('bad text',sid,id,JSON.stringify(v),o)};
   for(const k of ks){const[a,b,s]=live[k];if(!(a<=s&&s<=b))say('start outside',sid,id,k)}
   for(let i=0;i<400;i++){const v={};for(const k of ks){const[a,b,s]=live[k];v[k]=i===0?s:i===1?a:i===2?b:a+Math.floor(Math.random()*(b-a+1))}run(v)}}}
 for(const t of new Set(T))if(!got[t])say('topic without cards',t);console.log(sid,L.length,Object.entries(got).map(([k,v])=>k.split('-')[1]+' '+v).join(', '));}
console.log('cards',n,'slider tries',tries,'bad:',bad);
