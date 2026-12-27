/* v15.12 the household book: the sum is always the truth, a ticket costs what it should, bills come to the end of a life. Run: node tests/book.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),B=require('../book.js'),M=require('../month.js'),F=require('../destiny.js'),K=require('../circle.js'),Mk=require('../market.js');
/* the book: named or not, every won is in it */
{const b=B.blank(1000);let p=1000;const go=(c,n)=>{p+=n;if(c)B.log(b,c,n)};go('pay',400);go('live',-150);go('car',-40);go(null,-33);B.close(b,p,5);A.equal(b.last.c.etc,-33);const s=B.sums(b.last.c);A.equal(s.in,400);A.equal(s.fix,-190);A.equal(s.net,400-190-33);A.equal(b.p,p);A.deepEqual(b.now,{});
 p-=500;B.sync(b,p,B.catOf('mkPut'));A.equal(b.now.inv,-500);A.equal(B.sums(b.now).net,0,'what is invested is not lost');for(let i=0;i<20;i++)B.close(b,p,i);A.equal(b.h.length,12)}
for(const [a,c] of [['mkBuy','shop'],['mkSign','est'],['mkUsd','inv'],['mkLoan','loan'],['lvPlace','love'],['ciPick','meet'],['ciStake','inv'],['bkSpot','trip'],['bkBill','bill'],['wgPick','bet'],['mkDay','fun'],['nothing','etc']]){A.equal(B.catOf(a),c,a);A.ok(B.CAT[c])}
/* every button of the street has a name */
{const src=fs.readFileSync(__dirname+'/../market.js','utf8');for(const m of src.matchAll(/\b(mk[A-Z]\w*):\(?(?:a|\()/g))A.ok(B.CAT[B.catOf(m[1])])}
/* tickets */
const way=id=>B.WAY.find(d=>d.id===id);A.ok(B.WAY.length>=24);A.equal(new Set(B.WAY.map(d=>d.id)).size,B.WAY.length);
for(const d of B.WAY){A.ok(B.KIND[d.k]&&d.sp.length===3,d.id);for(const [n,s,t] of d.sp){A.ok(M.STAT[s],n);A.ok(t.length>20&&!/[{}]/.test(t),t)}const c=(a,b,h=1)=>B.fare(d,a,b,h);A.ok(c(0,0)<c(1,0)&&c(1,0)<c(2,0));if(d.h)A.ok(c(0,0)<c(0,1)&&c(0,1)<c(0,2)&&c(0,2)<c(0,3));A.ok(c(0,1,2)>c(0,1,1)&&c(0,1,2)<=c(0,1,1)*2,'two in a room');A.ok(B.ease(d,2,3)<B.ease(d,0,0));A.ok(B.ease(d,2,3)>=-52)}
for(const d of B.WAY.filter(d=>d.k==='home'))A.ok(B.fare(d,0,0,1)<70&&B.fare(d,1,1,2)<130,d.n);{const p=way('paris');A.ok(B.fare(p,0,1,1)>220&&B.fare(p,0,1,1)<420);A.ok(B.fare(p,2,3,2)>2000&&B.fare(p,2,3,2)<3500)}
A.equal(B.share(300,3,'half'),100);A.equal(B.share(300,3,'host'),0);A.ok(B.pleased('spend','half',false)<0&&B.pleased('steady','all',true)<0&&B.pleased('steady','half',false)>0);
/* bills: three ways each, one of them cheap; nobody is asked twice; the end of a life has more of them than its start */
const src=[];for(const b of B.BILL){A.equal(b.o.length,3,b.id);A.ok(Math.min(...b.o.map(o=>o[1]))<=30||b.id==='tuition'||b.id==='knee',b.id);A.ok(b.m[0]<b.m[1]);src.push(b.t,b.x);for(const o of b.o){src.push(o[0],o[3]);for(const k in o[2])A.ok(k==='stress'||M.STAT[k],b.id+k);if(o[4]?.seed)A.ok(F.SEED[o[4].seed]);if(o[4]?.pal)A.ok(K.PEOPLE[o[4].pal[0]])}}
A.ok(F.SEED.tour);for(const id of B.HOST)A.ok(K.PEOPLE[id]);
let n=[0,0,0];for(let s=0;s<200;s++){const done=[];let at=2;for(let r=1;r<478;r++)if(r>=at){const b=B.nextBill(s,r,done,w=>w==='nomom'?r>264:w==='mom'?r<=264:true);if(b){A.ok(!done.includes(b.id));done.push(b.id);n[Math.floor(r/160)]++;at=r+B.gapOf(r)}}}n=n.map(x=>x/200);console.log('bills in the three thirds of a career:',n.map(x=>x.toFixed(1)).join(' · '));A.ok(n[2]>n[0]);
/* words */
for(const k in B.WITH)src.push(...B.WITH[k]);for(const d of B.WAY)src.push(...d.sp.map(s=>s[2]));
for(const t of src){A.ok(!/아내|남편|신랑|며느리|사위|장모|시어머니|여자친구|남자친구/.test(t),t);A.ok(!/에 대한|를 통해|로 인해|할 필요가|—/.test(t),t)}{const long=src.filter(t=>t.length>18);A.equal(new Set(long).size,long.length,'nothing said twice')};
for(const k in B.SET){A.equal(B.SET[k].L.length,4);for(let i=1;i<4;i++)A.ok(B.SET[k].L[i][1]>B.SET[k].L[i-1][1])}
console.log(`book tests passed · ${B.WAY.length} places · ${B.BILL.length} bills`);
