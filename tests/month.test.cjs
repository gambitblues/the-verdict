/* v15 rules of a judge's month and the long story. Run: node tests/month.test.cjs */
const a=require('node:assert/strict'),fs=require('node:fs'),M=require('../month.js'),St=require('../story.js');
const s=M.start(null);a.equal(M.trialCost(s),4);a.equal(M.trialCost({...s,body:70}),3);
for(const t of ['t-principle','t-empathy','t-careful','t-swift','t-conviction'])a.notDeepEqual(M.start(t),s,t);a.equal(M.start(null,3).law,s.law+3);
// growth slows, never leaves 0–100, and is reported as it really happened
const x={...s};let last=99;for(let i=0;i<80;i++){const was=x.law,d=M.change(x,{law:8,stress:-9});a.equal(x.law-was,d.law||0);if(i<30&&d.law)a.ok(d.law<=last+1),last=d.law}a.equal(x.law,100);a.equal(x.stress,0);a.deepEqual(M.change(x,{law:5}),{});
// every card: at least two ways, a real effect, a gate only on a stat that exists, and at least one way always open
for(const A of M.ACTS){a.ok(fs.existsSync('art/'+A.img+'.jpg'),A.img);if(!A.s.length){a.ok(['meet','trip'].includes(A.id));continue}a.ok(A.s.length>=2);for(const S0 of A.s){const [t]=S0,c=require('../more.js').opts(S0);a.ok(t&&c.length===3);a.ok(c.some(v=>!v[3]));for(const [l,r,fx,need] of c){a.ok(l&&r&&Object.keys(fx).length);for(const k of [...Object.keys(fx),...Object.keys(need||{})])a.ok(k==='stress'||M.STAT[k],k)}}}
for(const L of Object.values(M.MEET))for(const [t,r] of L)a.ok(/\{N/.test(t)&&!/그녀|그는 /.test(t+r));
// the story: in order, every branch says something, every chapter has an open way, whatever was chosen before
let at=-1;for(const c of St.STORY){const w=St.when(c,{});a.ok(w>at,c.id+' '+w);a.ok(at<0||w-at<=36,c.id+' comes after a silence of '+(w-at));at=w;a.ok(c.a.length>=3,c.id)}
/* a robe that came late still sees every chapter, and the child is grown in time */
for(const y of [2015,2016,2017,2020,2021]){const f={_y:y,_end:480-(y-2012)*12},w=St.STORY.map(c=>St.when(c,f));a.ok(Math.max(...w)<f._end-6,y+' last at '+Math.max(...w));a.ok(St.caseYear(f)<=2005)}
const walk=(pick,seed)=>{const f={},done=[];for(let m=0;m<=470;m++){let c;f._m=m;f._y=2012;while((c=St.next(m,done,f))){const w=St.val(c.who,f);a.ok(w[0]&&w[1]);const src=w[2].startsWith('img:')?'art/'+w[2].slice(4)+'.jpg':'art/people/'+w[2]+'.webp';a.ok(fs.existsSync(src),src);a.ok(c.a.some(v=>!v[3]),c.id);
 const o=c.a[pick(c,seed+done.length)];const fx=St.val(o[2],f);for(const z of [St.val(c.t,f),St.val(o[0],f),St.val(o[1],f)])a.ok(z&&!/undefined|[{}]/.test(z),c.id);done.push(c.id);St.flags(f,fx)}}return {f,done}};
const ends=new Set();for(let n=0;n<400;n++){let h=n*2654435761>>>0;const r=walk((c)=>{h=Math.imul(h^h>>>15,2246822507)>>>0;return h%c.a.length},n);a.deepEqual(St.STORY.filter(s=>!s.if).map(s=>s.id).filter(x=>!r.done.includes(x)),[]);a.ok(r.f.rev&&r.done.includes('after')&&r.done.includes('eun'));ends.add([r.f.path,!!r.f.won,!!r.f.law,!!r.f.told].join());a.ok(St.childNow(r.f,r.done))}
a.ok(ends.size>=8,'choices lead to different lives: '+ends.size);
a.ok(walk(()=>0,0).f.won,'the truth can be won');a.equal(new Set(M.ACH.map(v=>v[0])).size,M.ACH.length);
/* v1.1 the reservoir: five ends, each reached; the line I wrote is the line that comes back; every room says it whole */
{const JOB=['judge','pros','solo','law','pub','prof','corp','pol'],S=id=>St.STORY.find(s=>s.id===id),how={any:0,dig:0,care:0},got={};const LINE=['','겁이 많아 시키는 대로 자백한','가족을 지키려고 자백한','아무도 묻지 않은'];
 for(const k in how)for(let n=0;n<600;n++){const j=JOB[n%8],out=j!=='judge',f={_job:j,_nj:n%16>=8&&out?(j==='pros'?2:1):0,_y:2012,seat:n%5,...(n%5===4?{gap:1}:{})},done=[];let h=(n+1)*2654435761>>>0;const rnd=x=>{h=Math.imul(h^h>>>15,2246822507)>>>0;h^=h>>>13;return (h>>>0)%x};
  for(let m=0;m<=470;m++){let c;f._m=m;f._mo=(m+2)%12+1;while((c=St.next(m,done,f,out))){a.ok(!c.bench||!out);const t=St.val(c.t,f),A=c.a.map(o=>[St.val(o[0],f),St.val(o[1],f),St.val(o[2],f)]);a.match(t,/‖.+\?[”]?$/,c.id);a.ok(t.length<=300,c.id+t.length);for(const o of A){a.ok(o[0].split('‖')[0].length<=22,o[0]);a.ok(o[1]&&!/undefined/.test(o[1]+t),c.id)}a.equal(new Set(A.map(o=>o[0].split('‖')[1])).size,A.length,c.id+' kinds');
    if(out&&f._nj)a.ok(!/법복을 벗|우리 재판부|내 법정/.test(t+A.map(o=>o[1]).join('')),c.id+j);if(c.id==='eun'){a.ok(t.includes(LINE[f.line]));for(const i of [1,2,3])if(i!==f.line)a.ok(!t.includes(LINE[i]))}
    const w=A.map((o,i)=>[k==='dig'?(o[2].f_truth||0)+(o[2].f_crack||0)*3+(o[2].f_days||0)*2+(o[2].f_ownfix||0)*2:k==='care'?(o[2].f_child||0)+(o[2].f_pen<3?1:0):0,i]).sort((p,q)=>q[0]-p[0]),i=k==='any'||rnd(4)===0||w[0][0]===0?rnd(A.length):w[0][1];done.push(c.id);St.flags(f,A[i][2])}}
  a.ok(done.includes('last'));a.equal(done.includes('early'),!!f.gap);const e=St.ending(f);a.ok(e.text&&e.later&&e.text.length<=340,e.end+e.text.length);(got[e.end]??={any:0,dig:0,care:0})[k]++}
 console.log('얼음 아래 · 끝',JSON.stringify(got));a.equal(Object.keys(got).length,5);for(const e in got)a.ok(got[e].any>=20&&got[e].any<=360,e+' '+got[e].any);
 /* a save from before these chapters were written is not sent back to them */
 const old=St.STORY.filter(s=>!s.now&&!s.bench).map(s=>s.id);a.equal(St.next(450,old,{_y:2012,gap:1,line:1,rev:1},false),null)}
console.log(`month tests passed · ${St.STORY.length} chapters, ${ends.size} different lives`);
