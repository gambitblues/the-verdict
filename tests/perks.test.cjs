/* v17.1 a good thing goes on helping: everything on the shelves does something, more money does more, nothing owned ever takes away. Run: node tests/perks.test.cjs */
const A=require('node:assert/strict'),K=require('../perks.js'),M=require('../market.js');
for(const g of M.GOODS){A.ok(K.P[g[0]],g[0]+' does nothing');A.equal(K.kindOf(g[0]),g[1],g[0]);const w=K.words({grow:{},...K.P[g[0]]});A.ok(w.length>=1&&w.length<=6,g[0]);A.ok(!/undefined|NaN|확률/.test(w.join()),w.join())}A.equal(Object.keys(K.P).length,M.GOODS.length);
const worth=id=>{const e=K.P[id];return (e.turn||0)*10+(e.ease||0)*30+(e.calm||0)*1.5+(e.hp||0)*1.5+(e.road||0)*4+(e.warm||0)*5+Object.values(e.grow||{}).reduce((a,b)=>a+b,0)*30};
for(const c of ['watch','bag','ring','car']){const L=M.GOODS.filter(g=>g[1]===c).sort((a,b)=>a[3]-b[3]);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(L[j][3]>=L[i][3]*1.6)A.ok(worth(L[j][0])>worth(L[i][0]),`${L[j][2]} costs more than ${L[i][2]} and does less`)}
/* one more thing never makes anything less, in any order */
const all=M.GOODS.map(g=>g[0]),flat=e=>[e.turn,e.ease,e.calm,e.hp,e.road,e.warm,...['law','insight','heart','fame'].map(k=>e.grow[k]||0)];let h=7;const r=n=>(h=(h*16807)%2147483647)%n;
for(let t=0;t<400;t++){const own=[];let was=flat(K.sum([]));for(let i=0;i<9;i++){own.push(all[r(all.length)]);const is=flat(K.sum(own));is.forEach((v,k)=>A.ok(v>=was[k]-1e-9));was=is}A.deepEqual(flat(K.sum(own)),flat(K.sum([...own].reverse())))}
const top=K.sum(all);A.equal(top.turn,4,'two on the wrist, two in the garage');A.ok(top.ease<=.4&&top.road===2);A.equal(K.sum(['casio','rolex']).turn,1);A.ok(K.sum(['rolex']).turn===1,'the planner\'s own example');
A.equal(K.ease(80,70,K.sum(['rolex'])),72.5);A.equal(K.ease(70,77,K.sum(['rolex'])),77,'rest is not cut');A.deepEqual(K.help({law:10,stress:5,heart:-3},K.sum(['chanel'])),{law:11.6,stress:5,heart:-3});
for(let d=0;d<5;d++){A.ok(M.road(d,2)<=M.road(d,1)&&M.road(d,1)<=M.road(d,0)&&M.road(d,2)>=0)}
console.log('perks tests passed · '+all.length+' things');
