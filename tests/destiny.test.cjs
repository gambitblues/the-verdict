/* v15.1 where a life ends up: real seats, honest odds, temptations that come back. Run: node tests/destiny.test.cjs */
const D=require('../destiny.js'),M=require('../month.js'),A=require('node:assert/strict'),fs=require('fs');
A.equal(3122+2124+37368+7878+1250,D.TOTAL);
const ids=new Set();for(const t of D.TEMPT){A.ok(!ids.has(t.id));ids.add(t.id);const im=t.who[2];A.ok(fs.existsSync(im.startsWith('img:')?`art/${im.slice(4)}.jpg`:`art/people/${im}.webp`),t.id+' '+im);A.ok(t.a.length>=3);for(const o of t.a){A.ok(o[0]&&o[1]&&Object.keys(o[2]).every(k=>M.STAT[k]||k==='stress'||k.startsWith('f_')),t.id);if(o[3]?.seed)A.ok(D.SEED[o[3].seed],o[3].seed);if(o[3]?.go)A.ok(D.OUT[o[3].go])}A.doesNotMatch(t.t+t.a.flat().join(' '),/undefined|—/)}
for(const s of ['judge','law','prof','pol','pres','any'])A.ok(D.TEMPT.some(t=>t.s===s),s);
const used=new Set(D.TEMPT.flatMap(t=>t.a.map(o=>o[3]?.seed)).concat((fs.readFileSync('prologue.js','utf8')+" seed:'pump'").match(/seed:'(\w+)'/g)?.map(x=>x.slice(6,-1))||[]).concat(Object.values(require('../circle.js').LEADS).map(l=>l[9])).concat(fs.readFileSync('market.js','utf8').match(/plant\(D\.state\(\),'(\w+)'/g)?.map(x=>x.slice(17,-1))||[]).concat(require('../book.js').BILL.flatMap(b=>b.o.map(o=>o[4]?.seed)),fs.readFileSync('book.js','utf8').includes("plant(Ds().state(),'tour'")?'tour':[]).concat([...fs.readFileSync('folk.js','utf8').matchAll(/plant\('(\w+)'\)/g)].map(m=>m[1])));for(const k in D.SEED)A.ok(used.has(k),'a seed nobody can plant: '+k);
/* whole lives: how a player behaves decides where they end */
function life(seed,how){const u=(...a)=>D.hash('life',seed,...a),d=D.blank(seed),x={d,st:{...M.start(null,0),law:how.law||50,fame:18,heart:how.heart||45},n:8,right:0,wrong:0,step:2,f:{},year:2012,last:2052},got=new Set();
 for(let y=1;y<=40;y++){x.year=2012+y;if(!d.out){for(let k=0;k<6;k++){x.n++;u('v',y,k)<how.acc?x.right++:u('w',y,k)<.5&&x.wrong++}x.step=Math.min(8,2+Math.floor(y/3))}
  x.st.law=Math.min(82,x.st.law+1.2);x.st.fame=Math.min(85,x.st.fame+how.fame);
  const e=D.bloom(d,x.year,u);if(e){e.up=1;D.hurt(d,D.SEED[e.id].w,x.year);if(D.SEED[e.id].w>=3)got.add('fall');if(D.SEED[e.id].w===4&&!d.out)d.out={k:'law',r:0,since:x.year}}
  for(let i=0;i<(y<8?2:1);i++){const t=D.tempt(x);if(t){d.done.push(t.id);let o=t.a[how.pick(t,u('p',y,i))];M.change(x.st,o[2]);if(o[3]?.seed)D.plant(d,o[3].seed,x.year);if(o[3]?.go&&!d.out)d.out={k:o[3].go,r:0,since:x.year}}}
  if(!D.due(x))continue;const o=D.odds(x);let p=o.p;if(o.to.hear)p*=Math.max(.1,.9-D.dig(d,u).length*.22);if(u('r',y)*100<p){(d.out||d).miss=0;d.out?(d.out.r++,d.out.since=x.year):(d.rank++,d.since=x.year);got.add((d.out?d.out.k[0]:'r')+D.rungOf(d))}else{(d.out||d).miss=((d.out||d).miss||0)+1;if(o.to.vote&&d.out)d.out.lost=(d.out.lost||0)+1}}
 return got}
const clean=(t)=>{const i=t.a.findIndex(o=>!o[3]?.go&&(!o[3]?.seed||D.SEED[o[3].seed].w===0));return i<0?0:i},greedy=t=>{const i=t.a.findIndex(o=>o[3]?.seed&&D.SEED[o[3].seed].w>0);return i<0?0:i};
const HOW={careful:{acc:.75,law:58,fame:.9,pick:clean},'random':{acc:.5,fame:.7,pick:(t,r)=>Math.floor(r*t.a.length)},greedy:{acc:.6,fame:1.1,pick:greedy},politics:{acc:.65,fame:1.4,heart:60,pick:t=>{const i=t.a.findIndex(o=>o[3]?.go==='pol');return i>=0?i:t.a.some(o=>o[3]?.go)?0:clean(t)}}},R={};
for(const [k,h] of Object.entries(HOW)){const c={};for(let i=0;i<700;i++)for(const g of life(i,h))c[g]=(c[g]||0)+1;R[k]=g=>(c[g]||0)/7;console.log(k.padEnd(9),D.GOALS.map(([g,n])=>`${n} ${R[k](g).toFixed(1)}`).join(' · '))}
A.ok(R.careful('r4')>R.random('r4')&&R.careful('r4')>R.greedy('r4')*1.5,'clean hands reach the top court more often');A.ok(R.greedy('fall')>R.careful('fall')+30,'yes has a price');A.ok(R.politics('p4')>R.random('p4')&&R.politics('p4')<25&&R.politics('p4')>1);A.ok(R.random('r1')>8&&R.random('r4')<12&&R.random('p4')<4);A.ok(R.careful('r5')<R.careful('r4')&&R.careful('r4')<R.careful('r3'));
/* the forecast: a real change, and the same page twice says the same */
const x={d:D.blank(5),st:{...M.start(null,0),law:60,fame:35},n:20,right:14,wrong:3,step:4,f:{},year:2032,last:2052},f1=D.forecast(x);A.deepEqual(D.forecast(x),f1);const x2={...x,d:{...x.d,seeds:[{id:'box',y:2032},{id:'land',y:2032}]}},f2=D.forecast(x2);A.ok(f2.r4<f1.r4&&f2.fall>f1.fall+20);console.log('forecast',Object.entries(f1).map(([k,v])=>k+' '+v.toFixed(1)).join(' · '));
let t0=Date.now();D.forecast(x);A.ok(Date.now()-t0<400);
for(const y of [0,5,12,25,39]){const c=D.cohort(3,y),n={};for(const k of c)n[k]=(n[k]||0)+1;console.log('cohort',y,JSON.stringify(n))}
A.ok(D.general(2012)&&D.general(2032)&&!D.general(2030)&&D.presidential(2030)&&!D.presidential(2031));
console.log(`destiny tests passed · ${D.TEMPT.length} temptations · ${Object.keys(D.SEED).length} seeds`);
