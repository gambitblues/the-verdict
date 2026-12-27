/* v16 the shelves: prices that live, copies that cost, nothing that prints money. Run: node tests/shelf.test.cjs */
const A=require('node:assert/strict'),P=require('../shelf.js'),M=require('../market.js');
A.equal(P.IDS.length,48);A.equal(new Set(P.IDS).size,48);for(const [k,s] of Object.entries(P.SET)){A.equal(s[3].length,6,k);for(const x of s[3]){A.ok(['up','flat','wild'].includes(x[3])&&x[2]>0);A.ok(!/[{}—]|undefined/.test(x[1]+x[4]),x[1])}}
for(const id of P.IDS)for(let s=1;s<30;s++)for(let y=2012;y<2053;y+=5){const w=P.worth(id,y,s);A.ok(w>P.ALL[id].p*.15&&w<P.ALL[id].p*30,`${id} ${y} ${w}`)}
let four=0;for(let s=1;s<200;s++)for(let m=0;m<20;m++){const L=P.stall(s,m,['pen1']);A.equal(new Set(L).size,4);A.ok(!L.includes('pen1'));four++}
/* somebody who buys whatever is there and sells it ten years on: near what an account pays, never a machine for money. Reading the price helps */
const run=(pick,ins)=>{const r=[];for(let s=1;s<400;s++){let cost=0,back=0;for(let m=0;m<60;m++){const y=2015+m/12;for(const id of P.stall(s,m)){const a=P.ask(id,m,y,s),w=P.worth(id,y,s);if(P.ALL[id].p<20||!pick(a,w))continue;const real=require('../people_facts.js').hash(s,'re',id,m)*100<P.realP(id,ins);cost+=a;back+=P.worth(id,y+10,s)*(real?1-P.FEE:P.LOSE)}}r.push(back/cost)}r.sort((a,b)=>a-b);return r[200]};
const any=run(()=>1,50),keen=run((a,w)=>a<w*.86,75);A.ok(any>.7&&any<1.5,'ten years, anything: '+any);A.ok(keen>any*1.2&&keen<2.8,'ten years, with an eye: '+keen);
A.equal(P.realP('pen1',50),100);A.ok(P.realP('cam5',80)>P.realP('cam5',40)&&P.realP('cam5',99)<100);A.deepEqual(P.setsOf(P.SET.lp[3].map(x=>[x[0],1,2015,1])),['lp']);A.equal(P.total([['pen1',3,2015,1]],2026,3)>0,true);
A.ok(M.DAYS.length>=30&&new Set(M.DAYS.map(d=>d[0])).size===M.DAYS.length);
console.log(`shelf tests passed · 48 things · ten years ×${any.toFixed(2)} for anybody, ×${keen.toFixed(2)} for an eye · ${M.DAYS.length} days off`);
