/* v18 the same case before somebody else (planner: "같은사건도 누가 배정되느냐에따라 서로의 성향에 따라 결과가 달라져야된다"): the truth never moves, the ending does;
 * whoever minds who is on the bench does better than whoever does not; nobody on the bench makes a case hopeless. And the three trades learn as much as each other. Run: node tests/bench.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path'),W=require('../work.js'),C=require('../counsel.js'),B=require('../bench.js'),D=require('../days.js'),Sh=require('../short.js');
global.window=global;global.localStorage={getItem:()=>null};require('../curated_cases.js');require('../world_sheets.js');global.S={casePacks:[]};const V=window.VerdictCurated;
const all=[...V.ids.map(i=>V.cases[i]),...JSON.parse(fs.readFileSync('case-data/short.json')).map(Sh.toCur)],crim=all.filter(c=>c.charge&&!c.decision),H=W.hash,f=x=>Math.round(x*100)+'%';
/* somebody of every kind sits in every year */
for(let y=2012;y<=2052;y++){const L=B.sits(y);A.ok(L.length>=4,y+': '+L.length);A.ok(new Set(L.map(i=>B.BENCH[i][2])).size>=3,y+' three ways of reading');A.ok(L.some(i=>B.BENCH[i][3]>1)&&L.some(i=>B.BENCH[i][3]<1),y+' a heavy hand and a light one')}
for(const p of [...B.BENCH,...B.ACROSS])A.ok(fs.existsSync(path.join('art/people',p[1]+'.webp')),p[1]);A.equal(new Set([...B.BENCH,...B.ACROSS].map(p=>p[1])).size,B.BENCH.length+B.ACROSS.length,'a face each');
/* a prosecutor who has read the file right, before each of the ten */
const by=B.BENCH.map(()=>[0,0]);let swing=0,n=0,mind=0,blind=0,years=0;
for(const c of crim)for(const t of ['did','reason']){if(t==='reason'&&!(c.short?c.partial:c.partial))continue;const T=W.table(c,t,'b'),L=[...T.open,...T.more],good=L.filter(x=>C.shows(x,t)),v=t==='did'?'charge':'less',part=t==='reason';
 const any=good.slice().sort((a,b)=>H(c.id,a.k)-H(c.id,b.k)).slice(0,2),res=B.BENCH.map((b,j)=>{const best=good.slice().sort((x,y)=>B.weigh(j,y)-B.weigh(j,x)).slice(0,2),g=C.charge({v,t,part,use:best,j,all:L}).g,h=C.charge({v,t,part,use:any,j,all:L}).g;by[j][0]++;by[j][1]+=g!=='L';mind+=g!=='L';blind+=h!=='L';return h==='L'});
 n++;if(new Set(res).size>1)swing++;const z=B.BENCH.map((b,j)=>C.said(C.given(c.charge,c.demand,part,0,B.hand(j))));if(new Set(z).size>1)years++}
console.log(`the same file, ten judges: proved before some and not before others ${f(swing/n)} · another sentence ${f(years/n)} · proved when I mind who sits ${f(mind/n/10)}, when I do not ${f(blind/n/10)}`);
A.ok(swing/n>.2,'who sits matters '+swing/n);A.ok(years/n>.6,'the sentence too '+years/n);A.ok(mind/n/10>.99,'nobody makes it hopeless');A.ok(mind-blind>n*10*.06,'it pays to mind');A.ok(blind/n/10>.6,'and it is not a trap');for(const [i,b] of by.entries())A.ok(b[1]/b[0]>.98,B.BENCH[i][0]);
/* a lawyer: the same two records and the same aim */
let sp=0,k=0,up=0,low=99,hi=-99;for(const c of all){const t=W.truthOf(c.id,'q'),T=W.table(c,t,'q'),L=[...T.open,...T.more],use=L.slice().sort((a,b)=>H(c.id,a.k)-H(c.id,b.k)).slice(0,2),cr=!!c.charge&&!c.decision;for(const goal of ['win','part','deal']){const v=[];for(let j=0;j<10;j++)for(let a=0;a<8;a++){const x=B.lean({j,a,goal,L:use,crim:cr});v.push(x);low=Math.min(low,x);hi=Math.max(hi,x)}sp+=Math.max(...v)-Math.min(...v);up+=v.reduce((a,b)=>a+b,0)/v.length;k++}}
console.log(`a lawyer's day moves ${Math.round(sp/k)} points between the kindest pair and the hardest, ${(up/k).toFixed(1)} on the whole (${low} to ${hi})`);A.ok(sp/k>14&&sp/k<34,sp/k);A.ok(Math.abs(up/k)<4,'nobody gains by the change as such '+up/k);
/* when I am the judge: who asks changes what is asked, and what is shown */
{const o=new Set(),m={};for(let i=0;i<900;i++){const r=B.room(i,'x',true);o.add(r.a+':'+r.d);const v=B.more(r);m[v]=(m[v]||0)+1}A.equal(o.size,B.ACROSS.length*B.DEF.length);console.log('a look more or less when I judge',JSON.stringify(m));A.ok(m[1]>150&&m['-1']>50)}
/* ---- three trades, nine lessons each, at the same price; what is learnt goes along */
for(const [k,L] of Object.entries(D.ROAD)){A.equal(L.length,9,k);A.equal(new Set(L.map(n=>D.GOOD[n[0]])).size,9,k+' nine different things');A.equal(new Set(L.map(n=>n[1])).size,3,k);for(const x of L)A.ok(x[2].length<=12&&x[3].length<=26,x[2])}
const sum=k=>D.ROAD[k].reduce((a,n)=>a+n[4],0);A.ok(Math.abs(sum('pros')-sum('judge'))<40&&sum('law')===sum('pros')&&Math.abs(sum('free')-sum('pros'))<40,`prices ${sum('judge')} ${sum('pros')} ${sum('law')}`);A.equal(D.open([],'q2'),false);A.equal(D.open(['q1'],'q2'),true);A.ok(D.has(['w9'],'turn')&&!D.has(['q1'],'turn'));
/* who comes to the door, and the small things of a day: no trade has much less than another */
{const F=require('../destiny.js'),c={};for(const k of ['judge','pros','law','solo','pub'])c[k]=F.TEMPT.filter(t=>F.meets({...t,if:null},{d:{out:k==='judge'?null:{k,r:0},left:0}})).length;console.log('who comes to the door',JSON.stringify(c),'· a day at the desk',Object.entries(W.DESK).map(([k,v])=>k+' '+v.length).join(' '));const v=['judge','pros','law','solo'].map(k=>c[k]);A.ok(Math.min(...v)/Math.max(...v)>.7,'three trades '+v);for(const k in W.DESK)A.ok(W.DESK[k].length>=16,k)}
const words=JSON.stringify([B.BENCH,B.ACROSS,B.DEF,B.CIV,D.ROAD])+B.BENCH.map((b,j)=>B.why(j,[{kind:'say'}])+B.why(j,[{kind:'doc'},{kind:'doc'}],'time')).join('');A.ok(!/undefined|아내|남편|오빠|누나|언니|확률|—|에 대한|를 통해/.test(words));
console.log('bench tests passed');
