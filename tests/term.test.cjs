/* v16.1 a term: the race can be won and lost, work shows in the marks, and the prize is for work. Run: node tests/term.test.cjs */
const A=require('node:assert/strict'),T=require('../term.js'),C=require('../campus.js'),M=require('../month.js');
const ok=x=>A.ok(x&&!/[{}—]|undefined/.test(x),x),fx=o=>A.ok(Object.keys(o).every(k=>k in M.STAT||['stress','hd','at','prof','won','up'].includes(k)),JSON.stringify(o));
for(const L of [...Object.values(T.SPOT).flat(),...T.HEAR]){A.equal(L.length,4);ok(L[0]);for(const o of L.slice(1)){ok(o[0]);ok(o[1]);fx(o[2])}}
for(const p of C.PLACES.u)A.ok(T.SPOT[p[0]],p[0]+' has a life of its own');
/* the race: a hand that takes 1.2 s a course gets three, but not three popular ones; somebody who looks for ten seconds does not get them */
let hot=0,quick=0,late=0;for(let s=1;s<400;s++)for(const t of [0,3,6]){const L=C.offer(t,'univ',s);A.ok(L.length>=6);const take=(from,gap)=>{const g=[];let at=from;for(const c of [...L].sort((a,b)=>b.hot-a.hot)){if(g.length<3&&!g.some(x=>x.slot===c.slot)&&T.seats(c,t,at,s)>0){g.push(c);at+=gap}}return g};const a=take(1.2,1.6),b=take(11,1.6);A.ok(a.length>=2);quick+=a.length;late+=b.filter(c=>c.hot).length;hot+=a.filter(c=>c.hot).length;for(const c of L){let w=1e9;for(let q=0;q<=30;q+=.5){const n=T.seats(c,t,q,s);A.ok(n<=w&&n>=0);w=n}}}
A.ok(quick/1197>2.9,'three with a quick hand '+quick/1197);A.equal(late,0,'the popular ones do not wait');A.ok(hot>0);
/* marks */
const st=(o={})=>({law:35,insight:32,heart:32,body:48,fame:10,stress:25,...o}),avg=(s,x,w)=>{let a=0;for(let i=0;i<200;i++)a+=T.mark(s,x,w,(i+.5)/200);return a/200};
const idle={hd:0,at:0,pals:2},hard={hd:4,at:3,pals:2};for(const w of [0,1,2])A.ok(avg(st(),hard,w)>avg(st(),idle,w)+15);A.ok(avg(st({law:55}),idle,2)>avg(st(),idle,2)+4);A.ok(avg(st({body:80}),idle,0)>avg(st({body:40}),idle,0)+8);A.ok(avg(st(),{...idle,pals:6},1)>avg(st(),{...idle,pals:0},1)+8);
const g=T.point(avg(st({law:45}),hard,2)),z=T.point(avg(st(),idle,2));A.ok(g>=3.5,'work: '+g);A.ok(z<=2.7&&z>=1,'nothing: '+z);
A.ok(T.PRIZE(4.0,0)[0]>0&&T.PRIZE(3.9,0)[0]>100&&!T.PRIZE(3.8,3));A.equal(T.PRIZE(1.2,2)[1],'학사경고');A.equal(T.letter(4.5),'A+');A.equal(T.letter(0),'F');A.equal(T.mean([[0,3],[1,4]]),3.5);
console.log(`term tests passed · ${Object.values(T.SPOT).flat().length+T.HEAR.length} scenes · worked ${g} / did nothing ${z}`);
