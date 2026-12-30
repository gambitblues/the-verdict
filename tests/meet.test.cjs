/* v16.18 the people of a case: the same detectives for years and then others, trust that follows how they are treated, five clients of whom each opens in one way. Run: node tests/meet.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),M=require('../meet.js'),W=require('../work.js'),kinds=Object.keys(M.KIND);
/* forty years, a file a week and a half: everybody of the time comes, nobody after leaving, and 세찬 only to a friend */
for(const pal of [true,false]){const n={},late={};for(let s=1;s<=20;s++)for(let r=0;r<480;r++){const k=M.who(s,r,r,pal);n[k]=(n[k]||0)+1;A.ok(r>=M.DET[k][3]&&r<=M.DET[k][4],k+r);if(r>300)late[k]=1}A.equal(!!n.sechan,pal);A.equal(Object.keys(n).length,pal?9:8);for(const k in n)A.ok(n[k]/9600>.04,k+' '+n[k]);A.ok(Object.keys(late).length>=5)}
for(const r of [0,100,200,240,300,470]){const L=Object.keys(M.DET).filter(k=>k!=='sechan'&&r>=M.DET[k][3]&&r<=M.DET[k][4]);A.ok(L.length>=4&&new Set(L.map(k=>M.DET[k][2])).size===4,'four kinds at '+r)}
const faces=Object.values(M.DET).map(d=>d[1]);A.equal(new Set(faces).size,9);for(const f of faces)A.ok(fs.existsSync(`art/people/${f}.webp`),f);
/* trust: whoever learns what each of them is like is trusted, one way for all is not, and being curt to all ends cold */
const life=way=>{const end={};for(let s=1;s<=40;s++){const d={};for(let n=0;n<160;n++){const k=M.who(s,n,Math.floor(n*1.4),true),K=M.DET[k][2],i=way(K,n);d[k]=M.step(M.step(d[k],M.KIND[K].likes[i]),M.outcome(K,['S','A','L','F','T'][Math.floor(W.hash(s,n,'g')*5)],W.hash(s,n,'v')<.6?'charge':'drop'))}for(const k in d){const m=M.mood(d[k]);end[m]=(end[m]||0)+1}}const t=Object.values(end).reduce((a,b)=>a+b,0);return {near:(end.near||0)/t,cold:(end.cold||0)/t}};
const knows=life(K=>M.KIND[K].likes.indexOf(Math.max(...M.KIND[K].likes))),any=life((K,n)=>n%3),curt=life(()=>2),kind=life(()=>0);console.log('trusted in the end: who learns them',knows,'anyhow',any,'always curt',curt,'always kind',kind);
A.ok(knows.near>.75);A.ok(any.near<knows.near-.2);A.ok(curt.cold>.5);A.ok(kind.near<knows.near);for(const k of kinds)A.ok(new Set(M.KIND[k].likes).size===3);
/* what they lean on: the careful one is right far more often than the sure one, and nobody is always right or always wrong */
{const all=[0,1,2,3].map(i=>({k:'k'+i,g:i>1})),r={};for(const k of kinds){let ok=0;for(let s=0;s<1500;s++)ok+=M.leans({all,shows:x=>x.g,kind:k,seed:'s'+s}).g;r[k]=ok/1500}console.log('leaned on the right record',r);A.ok(r.slow>r.sure+.3&&r.pal>r.rush+.25);for(const k of kinds)A.ok(r[k]>.3&&r[k]<.95)}
/* clients: each temper about as often, one way of three opens each, all three ways are right for somebody, the innocent have nothing to open */
const T=Object.keys(M.TEMPER),c={};for(let i=0;i<5000;i++){const t=M.temper(7,i);c[t]=(c[t]||0)+1}for(const t of T)A.ok(c[t]>820&&c[t]<1180,t+c[t]);A.equal(new Set(T.map(t=>M.TEMPER[t].fit)).size,3);
for(const t of T)for(const how of [0,1,2])for(const right of [true,false]){A.equal(M.opens({t,how,hides:false,right}),0);const o=M.opens({t,how,hides:true,right});A.equal(o,how===1?right?M.TEMPER[t].fit===1?2:1:0:M.TEMPER[t].fit===how?2:0)}
/* words */
const all=JSON.stringify([M.SAY,M.WAY,M.LEAN('x'),M.GIFT,M.COLD,M.END,M.TEMPER,M.TALK,M.REPLY,M.PLACE,M.SEND]);A.ok(!/undefined|아내|남편|오빠|누나|언니|확률|—|확인됐|나타났|에 대한|를 통해|로 인해/.test(all));for(const k of kinds){A.ok(M.SAY[k].length>=6);for(const w of M.WAY)A.ok(w[1][k])}
for(const L of [M.WAY.map(w=>w[0]),M.TALK.map(w=>w[0])]){A.equal(new Set(L.map(x=>x.split('‖')[1])).size,3);for(const x of L)A.ok(x.split('‖')[0].length<=22)}for(const g of 'SATBCLF')for(const v of ['charge','less','drop','stop'])A.ok(M.END[M.endOf(g,v)],g+v);
console.log('meet tests passed');
