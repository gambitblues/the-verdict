/* v16.7 how large a case is, and what its verdict moves: every case graded, the street first and the country later, shocks bounded and passing, nothing said that gives the truth away.
 * Run: node tests/ripple.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),R=require('../ripple.js'),M=require('../month.js'),N=require('../nature.js'),SK=require('../stocks.js'),C=require('../circle.js'),D=require('../destiny.js');
global.window=globalThis;require('../world_sheets_index.js');require('../curated_index.js');
const cases=[],L=[...fs.readdirSync('shorts').filter(f=>f.endsWith('.js')).flatMap(f=>require('../shorts/'+f))].map(r=>({id:r[0],kind:r[1]==='c'?'criminal':'civil',category:r[2],y:r[8]?.y}));
cases.push(...L,...(globalThis.VerdictSheets?.pack||window.VERDICT_WORLD_SHEETS?.pack).archetypes.map(a=>({id:a.id,kind:a.kind,category:a.category})));
const I=window.VERDICT_CURATED_INDEX;for(const k in I)cases.push({id:k,kind:I[k].kind||'criminal',category:I[k].category||k.split('-')[1]});
/* 1. every name in the table is a case, every trade is a trade, every trade has large and middling ones and somebody waiting */
const ids=new Set(cases.map(c=>c.id));for(const id in R.WORLD){A.ok(ids.has(id),'no such case '+id);const [g,k]=R.WORLD[id];A.ok(g>=1&&g<=5,id);if(k){A.ok(SK.IND[k],id+' trade '+k);A.ok(R.CAMP[k],'nobody waits '+k)}}
const by=k=>Object.entries(R.WORLD).filter(([,v])=>v[1]===k);for(const k in R.CAMP)if(k!=='none')A.ok(by(k).length>=(k==='coin'?2:2)||k==='chem'||k==='batt'||k==='power'||k==='arms'||k==='style',`only one case for ${k}`);
const n=[0,0,0,0,0,0];for(const c of cases)n[R.gradeOf(c)]++;A.ok(n[1]>=30&&n[2]>=60&&n[3]>=30&&n[4]>=25&&n[5]>=12,'grades '+n);A.ok(n[5]<n[4],'the largest are the fewest');
/* 2. what lands on the desk, by how far one is trusted */
const share=step=>{const w=[0,0,0,0,0,0];for(const c of cases)w[R.gradeOf(c)]+=R.weight(R.gradeOf(c),step);const s=w.reduce((a,b)=>a+b);return w.map(x=>x/s)},t1=share(1),t5=share(5),t12=share(12);
A.ok(t1[4]+t1[5]<.03&&t1[1]+t1[2]>.75,'a beginner has the street '+t1);A.ok(t5[5]<.02&&t5[4]>t1[4]*4,'the middle '+t5);A.ok(t12[5]>.05&&t12[4]+t12[5]>.3&&t12[1]+t12[2]>.15,'the trusted get the country, and still the street '+t12);
for(let s=1;s<14;s++){const a=share(s),b=share(s+1),m=x=>x.reduce((v,p,i)=>v+p*i,0);A.ok(m(b)>=m(a)-1e-9,'it only grows '+s)}
/* 3. the market: small cases do not touch it; a yes hurts, a no relieves by less; the firm more than its trade; it passes but not all of it */
A.equal(R.shock(1,1,1),0);for(const g of [2,3,4,5]){A.ok(R.shock(g,1,1)<0&&R.shock(g,1,-1)>0&&R.shock(g,1,-1)<-R.shock(g,1,1));A.ok(R.shock(g,1,.5)>R.shock(g,1,1));A.ok(R.shock(g,-1,1)>0);if(g>2)A.ok(R.shock(g,1,1)<R.shock(g-1,1,1))}
const Lx=[['move',2035,R.shock(5,1,1),'car']];A.equal(R.factor(Lx,'move','x',2034.9),1);A.equal(R.factor(Lx,'food','x',2035.1),1);A.ok(R.factor(Lx,'move','car',2035.1)<R.factor(Lx,'move','x',2035.1));A.ok(R.factor(Lx,'move','x',2038)>R.factor(Lx,'move','x',2035.1)&&R.factor(Lx,'move','x',2060)<1);
const many=Array.from({length:24},(_,i)=>['move',2030+i*.1,-.22,'car']);A.ok(R.factor(many,'move','car',2033)>0,'never below nothing');
/* the market itself hears it, and forgets when told to */
const EX=require('../market.js').EX,y=2020,f=EX.list(y,7).find(z=>EX.nat(z[0])==='kr'&&EX.ind(z[0])==='move'),v=EX.worth(f[0],y,7);EX.setShock((k,id,yy)=>R.factor([['move',2019.9,-.2,f[0]]],k,id,yy));A.ok(Math.abs(EX.worth(f[0],y,7)/v-.5)<.01);EX.setShock(null);A.equal(EX.worth(f[0],y,7),v);
/* 4. the words */
const STIFF=/에 대한|에 대해|를 통해|을 통해|로 인해|할 필요가|확인됐|나타났|—|아내|남편|신랑|신부|며느리|undefined/,TRUTH=/진범|사실은 (무죄|유죄)|억울한 사람이었|실제로는/,KEY=[...Object.keys(M.STAT),'stress'],kind=N.kindOf,say=(id,t)=>{A.ok(t.length>9&&t.length<200,id+' '+t);A.ok(!STIFF.test(t),id+' '+t);A.ok(!TRUTH.test(t),id+' gives it away: '+t)};
const opts=(id,L)=>{A.equal(L.length,3);A.equal(new Set(L.map(o=>kind(o[0]))).size,3,id);for(const o of L){A.ok(kind(o[0]),o[0]);say(id,o[1]);for(const k in o[2])A.ok(KEY.includes(k),id+k)}};
for(const k in R.CAMP){A.equal(R.CAMP[k].length,3);R.CAMP[k].forEach(x=>say(k,x))}for(const e of R.EVE){say(e[0],e[2]);A.match(e[3],/\?$/);opts(e[0],e.slice(4));if(!e[1].startsWith('img:'))A.ok(fs.existsSync(`art/people/${e[1]}.webp`),e[1]);for(const o of e.slice(4))if(o[3])A.ok(D.TOLD['eve:'+o[3]],'told later '+o[3])}
for(const a of R.AFTER){say(a.id,a.x);A.match(a.q,/\?$/);opts(a.id,a.o);if(/\{N/.test(a.x+a.t))A.ok(a.n,a.id)}
for(const [k] of R.WORKS)A.ok(SK.IND[k],k);A.deepEqual(R.worksIn('보험회사 직원'),['fin',true]);A.deepEqual(R.worksIn('국밥집 사장'),['food',false]);for(const j of ['은퇴한 조리장','빚을 갚는 중','초등학교 선생님','버스 기사','강력계 형사'])A.equal(R.worksIn(j),null,j);A.ok(Object.values(C.PEOPLE).filter(p=>R.worksIn(p[1])).length>=8,'enough friends live by a trade')
/* 5. years of large verdicts: each brings something, and not the same thing over and over */
let rep=0,all=0;for(let s=1;s<=200;s++){const seen=[];for(let i=0;i<14;i++){const k=i%4?'move':null,o=R.pickAfter(s,{g:3+i%3,k,dir:i%3?-.1:.05,own:false,pal:i%2===0,staff:i%4===0},seen);if(k)A.ok(o.length>=1,'nothing came of it');for(const [id,m] of o){A.ok(m>=1&&m<=18);if(seen.slice(-3).includes(id))rep++;seen.push(id);all++}}}A.ok(rep/all<.1,'told again too soon '+rep/all);
console.log(`ripple tests passed · ${cases.length} cases, grades ${n.slice(1).join('/')} · on a beginner's desk ${t1.slice(1).map(x=>Math.round(x*100)).join('/')}%, a trusted judge's ${t12.slice(1).map(x=>Math.round(x*100)).join('/')}% · ${new Set(Object.values(R.WORLD).map(v=>v[1]).filter(Boolean)).size} trades`);
