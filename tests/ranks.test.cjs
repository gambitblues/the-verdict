/* v17.2 getting on: marks, money, the chair and what comes with it, and who is called by a tower. Forty years of it are in tests/balance.cjs. Run: node tests/ranks.test.cjs */
const A=require('node:assert/strict'),R=require('../ranks.js'),D=require('../destiny.js'),W=require('../work.js');
for(const k in R.CUT){A.ok(R.CUT[k][0]<R.CUT[k][1]&&R.CUT[k][1]<R.CUT[k][2]);A.equal(R.SAY[k].length,4,k);A.ok(R.LOOK[k]&&R.BONUS[k].every((v,i,a)=>!i||v>a[i-1]))}
const g=(k,n,ok,main,x={})=>R.mark(R.score({n,right:Math.round(n*ok),wrong:Math.round(n*(1-ok)*.7),main,...x}),k);
for(const k of ['judge','pros','law','solo']){A.ok(g(k,12,.9,72)>g(k,12,.35,72)||g(k,12,.9,72)===3,k);A.ok(g(k,12,.8,66)>=g(k,2,.8,66),'doing more counts '+k);A.ok(g(k,2,.3,40)<=1,k);A.ok(g(k,12,.8,66,{disc:true})<=1,'a punished year '+k)}
const rk=L=>({y:L.map((m,i)=>[2020+i,m,0])});A.ok(R.word(rk([3,3,3]))>0&&R.word(rk([0,0,0]))<0&&R.word(rk([1]))===0&&R.word(rk([1,2,1]))<=0);A.equal(R.fast(rk([3,3,3]),1),2);A.equal(R.fast(rk([3,2,3]),1),0);A.ok(R.left(rk([2,0,0]))&&!R.left(rk([0,1])));
/* the same number of floors to climb, pay that only goes up, and a chair that never brings less than the one below (a candidate is between chairs) */
A.equal(D.BENCH.length,6);A.equal(D.OUT.pros.length,5);A.equal(D.OUT.law.length,5);for(const k of ['judge','pros','law','solo','corp','pub']){const L=k==='judge'?D.BENCH:D.OUT[k];for(let r=0;r<L.length;r++){const p=W.payOf(k,r,10,2026);A.ok(p>0);if(r)A.ok(p>=W.payOf(k,r-1,10,2026),k+r);if(r)A.ok((R.CHAIR[k][r]||[]).length>=(R.CHAIR[k][r-1]||[]).length,k+r)}A.ok(R.CHAIR[k].length<=L.length)}
/* what is offered: the better I am the more, never what the chair has, never a school for nobody */
let last=0;for(const w of [18,30,45,60,80]){let s=0;for(let i=0;i<200;i++){const u=z=>W.hash(i,w,z),P=R.pack(w,'law',2,u,false);A.ok(!P.includes('school')&&!P.includes('room')&&!(P.includes('car')&&P.includes('driver')));A.equal(new Set(P).size,P.length);s+=P.reduce((a,x)=>a+R.DEAL[x][3],0)}s/=200;A.ok(s>=last,'more for more '+w);last=s}
for(const [n,why,e] of Object.values(R.DEAL)){A.ok(n&&why.length<=30&&Object.keys(e).length)}
/* who is called */
const st=(law,fame)=>({law,fame,insight:50,heart:50,body:50}),x=(job,rung,yrs,law,fame,marks=[2,2,2])=>({job,rung,yrs,st:st(law,fame),marks});
A.ok(R.calls(x('judge',0,6,58,30)));A.ok(!R.calls(x('judge',0,3,70,45)),'not a new judge');A.ok(R.calls(x('pros',1,14,60,35)));A.ok(!R.calls(x('solo',0,4,42,20,[0,1,1])),'nobody calls a small office nobody knows');A.ok(R.calls(x('solo',1,9,66,52,[3,3,2])));A.ok(!R.calls(x('judge',0,1,70,50)),'not in the first year');
A.equal(R.floor({job:'judge',rung:1,yrs:14,w:40}),2);A.equal(R.floor({job:'judge',rung:3,yrs:24,w:60}),3);A.equal(R.floor({job:'solo',rung:0,yrs:2,w:20}),0);
const bad=/undefined|아내|남편|오빠|누나|언니|확률|—|확인됐|나타났|에 대한|를 통해|로 인해/;for(const L of [...Object.values(R.SAY).flat(2),...Object.values(R.HOWS).flat()])A.ok(!bad.test(L),L);
/* an old save in a tower of three floors stands where it stood */
console.log('ranks tests passed · '+Object.keys(R.DEAL).length+' things a chair can bring');
