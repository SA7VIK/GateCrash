// every card has a full question and a reason; markup is balanced; the answer does not stand in the question
const { fs, ROOT, stub } = require('./load.cjs');
// looked at by hand: here the word has to stand in the question, and knowing it is not knowing the answer
const SEEN=new Set(['coa-isa.3','coa-io.1','toc-reg.2','toc-cfl.2','toc-und.2','toc-und.3','em-int.1','em-int.6','dl-bool.4']);
let bad=0,n=0,L=[];const B=(...x)=>{bad++;console.log(...x)},plain=s=>s.replace(/[\^_%]?\{|\}/g,'').replace(/\s+/g,' ');
for(const [s,D] of Object.entries(GC.decks))for(const c of D){const id=s+'-'+c[0],a=GC.ask[id];n++;if(!a||a.length!==2){B('missing',id);continue}for(const t of a){const d=(t.match(/\{/g)||[]).length-(t.match(/\}/g)||[]).length;if(d||/undefined|  /.test(t))B('markup',id);if(/<(?![ =\/]|b>)/.test(t)&&/<[a-z]/.test(t))B('tag',id)}L.push([a[0].length,a[1].length]);const g=plain(c[2].match(/«(.*)»/)[1]);if(g.length>3&&!SEEN.has(id)&&plain(a[0]).toLowerCase().includes(g.toLowerCase()))B('gives it away?',id,'|',g,'|',a[0])}
for(const k in GC.ask)if(!Object.entries(GC.decks).some(([s,D])=>D.some(c=>s+'-'+c[0]===k)))B('no such card',k);
console.log('cards',n,'longest question',Math.max(...L.map(x=>x[0])),'longest reason',Math.max(...L.map(x=>x[1])),'bad:',bad);
