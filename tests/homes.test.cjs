/* v23.1 nine kinds of home and eight of building: each is good for something else, none is simply the best, and the words are clean. Run: node tests/homes.test.cjs */
const A=require('node:assert/strict'),H=require('../homes.js'),M=require('../market.js'),O=require('../offices.js'),N=require('../nature.js'),Mo=require('../month.js'),G=require('../gear.js'),mean=L=>L.reduce((a,b)=>a+b,0)/L.length,med=L=>L.sort((a,b)=>a-b)[L.length>>1];
const bad=/undefined|(?<![가-힣])아내|남편|오빠|(?<![가-힣])누나|언니|며느리|확률|—|확인됐|나타났|에 대한|를 통해|로 인해|[{}]/;
A.equal(H.KI.length,9);A.equal(O.KIND.length,8);for(const k of H.KI){const n=M.HOMES.filter(i=>i.endsWith('-'+k)).length;A.ok(n>=6,k+n);A.ok(H.KIND[k].deals.includes('buy'));if(!['apt','off','villa'].includes(k)){A.ok(H.view(k).length>200,k);A.ok(H.KIND[k].say.length<=30&&!bad.test(H.KIND[k].say+H.KIND[k].first),k);A.equal(H.SC.filter(s=>s.k===k).length,2,k)}}
A.equal(new Set(H.SC.map(s=>s.id)).size,H.SC.length);
/* a home of an older save still opens, and nothing stands where it could not */
for(const id of ['seoul-apt','jeju-villa','gongdeok-off'])A.ok(M.homeWorth(id,2030,3)>0&&M.stands(id));for(const id of ['apgu-sea','gangwon3-pent','apgu-hanok','seoul-room','nope-apt'])A.ok(!M.stands(id),id);
for(const [s,all] of [...H.SC.map(s=>[s,0]),...O.SC.map(s=>[s,1])]){A.equal(s.o.length,3,s.id);A.ok(/‖.+[?]$/.test(s.x)||/‖“.+”$/.test(s.x),s.id+' asks');A.ok(s.x.length<=190,s.id+s.x.length);A.equal(new Set(s.o.map(o=>N.kindOf(o[0]))).size,3,s.id);A.ok(s.o.some(o=>o[3]<=300),s.id+' a way without much money');for(const o of s.o){A.ok(!bad.test(s.x+o[0]+o[1]),s.id+o[1]);A.ok(o[1].length<=130,s.id+o[1].length);for(const k in o[2])A.ok(k==='stress'||Mo.STAT[k],s.id+k)}}
for(let k=0;k<8;k++)A.ok(O.SC.filter(s=>(s.k||[0,1,2,3]).includes(k)).length>=2,'a building where nothing happens '+k);
/* the same money for ten years, rent and price together: the kinds lie near each other, and rest is paid for */
const year=(id,s,f)=>{const v=M.homeWorth(id,2028,s);let n=-v*(1+M.FEE.buy);for(let y=2028;y<2038;y++)n+=f*M.rentOf(id,M.homeWorth(id,y,s))*12;n+=M.netSale(M.homeWorth(id,2038,s),v,0);return Math.pow(Math.max(.05,(n+v)/v),.1)-1},R={};
for(const k of H.KI)R[k]=med(M.HOMES.filter(i=>i.endsWith('-'+k)).flatMap(id=>Array.from({length:40},(_,s)=>year(id,s+1,1))))*100;
console.log('let for ten years, % a year: '+Object.entries(R).map(([k,v])=>H.KIND[k].n+' '+v.toFixed(1)).join(' · '));A.ok(Math.max(...Object.values(R))-Math.min(...Object.values(R))<2.6);A.ok(Math.max(...Object.values(R))<6);
const B=O.KIND.map((x,k)=>med(O.IDS.filter(i=>O.parse(i)[1]===k).flatMap(id=>Array.from({length:60},(_,s)=>{const v=O.worth(id,2028,s+1);let n=-v*(1+O.BUY);for(let m=0;m<120;m++)n+=O.income(id,2028+m/12,s+1);n+=O.back(O.worth(id,2038,s+1),v,0);return Math.pow((n+v)/v,.1)-1})))*100);
console.log('buildings, % a year: '+O.KIND.map((x,k)=>x[0]+' '+B[k].toFixed(1)).join(' · '));A.ok(Math.max(...B)-Math.min(...B)<2.4,'one building is the answer');
{const y=Array.from({length:12},(_,m)=>O.season(6,2030+m/12));A.ok(Math.abs(mean(y)-1)<.01&&Math.max(...y)>1.2&&y.indexOf(Math.max(...y))>=5&&y.indexOf(Math.max(...y))<=8,'full in summer');A.equal(O.season(0,2030.5),1)}
/* shelves */
const n=k=>M.GOODS.filter(g=>g[1]===k).length;A.equal(n('car'),30);A.ok(n('bag')>=14&&n('watch')>=13&&n('ring')>=7);A.ok(M.DRINKS.length>=24);for(const d of M.DRINKS)A.ok(M.SHELF[d[2]],d[0]);A.equal(Object.keys(G.GEAR).length,12);A.deepEqual(G.ROOM.flatMap(r=>r[2]).sort(),Object.keys(G.GEAR).sort());for(const g of M.GOODS)A.ok(!bad.test(g[7])&&g[7].length<=80,g[0]+g[7].length);
{const all=Object.fromEntries(Object.keys(G.GEAR).map(k=>[k,[2,0]])),b=G.boost(all,1);for(const k in b)A.ok(b[k]<=.19,k+b[k])}
console.log(`homes tests passed · ${M.HOMES.length} homes · ${O.IDS.length} buildings · ${M.GOODS.length} things · ${M.DRINKS.length} bottles · ${H.SC.length+O.SC.length} scenes`);
