/* v16.11 what fills a term: every course has two lectures, every term its own day and holiday, nothing comes twice. Run: node tests/uni.test.cjs */
const A=require('node:assert/strict'),U=require('../uni.js'),C=require('../campus.js'),M=require('../month.js'),N=require('../nature.js'),P=require('../prologue.js');
const seen=new Set(),text=x=>{A.ok(x&&!/[{}—]|undefined|아내|남편|신랑|신부\b/.test(x),x);A.ok(!seen.has(x),'twice: '+x);seen.add(x)},EFF=[...Object.keys(M.STAT),'stress','hd','at','prof','won','hp'];
const answer=(o,who)=>{A.ok(N.kindOf(o[0]),who+' '+o[0]);A.ok(N.plain(o[0]).length<=22,o[0]);const r=o.find((x,i)=>i&&typeof x==='string'&&x.length>30)||o[1],fx=o.find(x=>x&&typeof x==='object'&&!Array.isArray(x)&&!x.p);text(r);A.ok(r.length<130,r.length+' '+r);A.ok(Object.keys(fx).every(k=>EFF.includes(k)),JSON.stringify(fx));
 /* money that is told is money that is paid */
 const said=[...r.matchAll(/(\d+)만 원/g)].map(m=>+m[1]);if(fx.won)A.ok(!said.length||said.some(n=>n===fx.won||n===fx.won*5),r+' '+fx.won)};
const scene=(s,who)=>{A.equal(s.length,4,who);A.match(s[0],/‖[^‖]+\?”?$/,s[0]);A.ok(s[0].length<150,s[0].length+' '+s[0]);text(s[0]);A.equal(new Set(s.slice(1).map(o=>N.kindOf(o[0]))).size,3,who);for(const o of s.slice(1)){answer(o,who);if(o[3]){text(o[3].no[0]);A.ok(Object.values(o[3].no[1]).length)}}};
for(const c of C.COURSES){A.equal(U.CLASS[c.n]?.length,2,c.n);for(const s of U.CLASS[c.n]){scene(s,c.n);A.ok(s.slice(1).every(o=>o[2].at===1),c.n+' is heard')}}A.equal(Object.keys(U.CLASS).length,C.COURSES.length);
for(let k=0;k<8;k++){A.equal(U.EVENT.filter(e=>e.at===k).length,2);A.ok(U.WEEK[k][1].endsWith('?'));text(U.WEEK[k][0]);if(k<7){const v=U.VAC[k];A.equal(v.a.length,3);text(v.q);A.equal(new Set([...v.a.map(o=>N.kindOf(o[0])),'ask']).size,4,v.q);for(const o of v.a){A.equal(o.length,4);answer(o,v.q)}}}
for(const e of U.EVENT)scene(e.s,e.id);U.SUMMER.forEach(s=>scene(s,'summer'));A.equal(new Set(U.REST.map(o=>N.kindOf(o.l))).size,4);for(const o of U.REST){A.equal(o.r.length,4);o.r.forEach(text)}
/* two lives do not have the same eight days; the chance goes with what one can do and is never sure */
const lives=new Set();for(let s=1;s<200;s++)lives.add(Array.from({length:8},(_,k)=>U.eventOf(k,s).id).join());A.ok(lives.size>90,''+lives.size);
for(const e of U.EVENT)for(const o of e.s.slice(1))if(o[3]){const lo=o[3].p({law:15,insight:15,heart:15,fame:0,gpa:2}),hi=o[3].p({law:70,insight:70,heart:70,fame:40,gpa:4.4});A.ok(lo>=5&&hi<=88&&hi>lo+30,e.id+' '+lo+' '+hi)}
/* half a term is never less than four evenings and two halves are more than there were */
for(const n of [6,7,10,15])A.ok(U.half(n)>=4&&U.half(n)*2>n&&U.half(n)<=n);
/* the examiner: working through the whole term is worth as much as before, half of one is not held against anybody */
const T=require('../term.js'),st={law:35,insight:32,heart:32,body:48,fame:10,stress:25},mid=T.mark(st,U.seen({hd:2,at:3,pals:2}),2,.5),fin=T.mark(st,U.seen({hd:5,at:6,pals:2},1),2,.5);A.ok(Math.abs(mid-fin)<9,mid+' '+fin);A.ok(fin>T.mark(st,U.seen({hd:0,at:0,pals:2},1),2,.5)+25);
console.log(`uni tests passed · ${C.COURSES.length*2} lectures · ${U.EVENT.length} days · ${U.VAC.length*3} holidays · ${lives.size} different lives of 199`);
