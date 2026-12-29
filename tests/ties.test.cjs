/* v16.9 where somebody comes from: every school lived hundreds of times, the numbers the planner asked for. Run: node tests/ties.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),T=require('../ties.js'),D=require('../destiny.js'),M=require('../month.js'),RN=require('../real_names.js');
/* ---- the words */
const kinds=new Set(),faces=new Set();for(const s of T.SC){A.ok(s.o.length===3&&s.n&&/‖.+\?$/.test(s.t),s.id);kinds.add(s.d);A.ok(s.w.r[0]<s.w.r[1]);
 for(const o of s.o){const z=o[3]||{};A.ok(Object.keys(o[2]).every(k=>M.STAT[k]||k==='stress'),s.id);if(z.seed)A.ok(D.SEED[z.seed]&&D.TOLD[z.as],s.id);A.ok(/[.”]$/.test(o[1])&&o[1].length>24,s.id+' '+o[1])}
 A.ok(s.o.some(o=>!(o[3]?.pay<0)),s.id+' a way without money');
 for(const u of [0,1,2,3])for(const g of [0,1,2,3])for(const x of [s.t,...s.o.flatMap(o=>[o[0],o[1]])]){const y=T.fill(x,T.elders(9+u,{uni:u}),s.e,g,'강원대');A.doesNotMatch(y,/[{}]|undefined|null|이이라|가이라/,s.id);A.doesNotMatch(y,/[가-힣]은\(|을\(를/)}}
for(let i=0;i<RN.UNI.length;i++)A.ok(T.areaOf({uni:RN.UNI[i][4],sch:i}),RN.UNI[i][0]);
for(let s=0;s<400;s++)for(const u of [0,1,2,3]){const L=T.elders(s,{uni:u}),again=T.elders(s,{uni:u});A.deepEqual(L.map(e=>e.n),again.map(e=>e.n));A.equal(new Set(L.map(e=>e.n[0])).size,3);for(const e of L)for(const g of [0,1,2,3])faces.add(e.face(g))}
for(const f of faces)A.ok(fs.existsSync(`art/people/${f}.webp`),f);
/* ---- whole lives. how: acc how often right, law and fame how fast they grow */
function life(seed,uni,how){const u=(...a)=>T.hash('ts',seed,...a),d=D.blank(seed),f={uni},home=u('h')<.6&&uni<=1?T.areaOf(f):'seoul',x={d,st:{...M.start(null,0),law:how.law,fame:14,heart:48},n:0,right:0,wrong:0,step:1,f,y0:2012,year:2012,last:2052,court:home,fam:u('f')<.4?0:u('f')<.83?1:2,home:1,first:{k:'judge',court:home},ties:{},close:how.close??1},got=new Set(),at={},done=[],tie=[30,30,30],owe=[0,0,0];let nx=T.FIRST;
 for(let y=1;y<=40;y++){x.year=2012+y;if(!d.out)for(let k=0;k<6;k++){x.n++;u('v',y,k)<how.acc?x.right++:u('w',y,k)<.5&&x.wrong++}x.step=Math.min(8,1+Math.floor(x.right/14));x.st.law=Math.min(84,x.st.law+how.lg);x.st.fame=Math.min(80,x.st.fame+how.fg);
  while(nx<=y*12){const z={r:nx,j:!d.out,out:!!d.out,lawyer:d.out?.k==='law',u:uni,local:T.local(f,home),far:home!=='seoul'&&!T.local(f,home),tie,owe,n:x.n,right:x.right,wrong:x.wrong,fame:x.st.fame,fam:x.fam,inlaw:1,firm:null,home:1,rank:d.rank,poor:u('p',nx)<.1,rich:nx>150,at},id=T.pick(seed,done,z);if(id){const s=T.by[id],o=s.o[Math.floor(u('o',id)*3)],q=o[3]||{};done.push(id);at[id]=nx;if(s.e!==undefined){tie[s.e]+=q.tie||0;owe[s.e]=q.owe===0?0:owe[s.e]+(q.owe||0)}if(q.m==='turn')x.ties.fall=0;else if(q.m)x.ties[q.m]=Math.min(3,(x.ties[q.m]||0)+1);if(q.seed)D.plant(d,q.seed,x.year,q.as);nx+=T.gapOf(seed,done.length)}else nx+=5}
  const e=D.bloom(d,x.year,u);if(e){e.up=1;D.hurt(d,D.SEED[e.id].w,x.year)}
  if(!D.due(x))continue;const o=D.odds(x);let p=o.p;if(o.to.hear)p*=Math.max(.1,.9-D.dig(d,u).length*.22);if(u('r',y)*100<p){d.miss=0;d.rank++;d.since=x.year;got.add(d.rank)}else d.miss=(d.miss||0)+1}
 return {got,done}}
const good={acc:.72,law:52,lg:.9,fg:1.2},fair={acc:.6,law:48,lg:.7,fg:1},poor={acc:.46,law:44,lg:.4,fg:.7},N=1200,run=(u,h)=>{const L=Array.from({length:N},(_,i)=>life(i,u,h)),p=r=>L.filter(l=>l.got.has(r)).length/N*100;return {r1:p(1),r2:p(2),r3:p(3),r4:p(4),n:L.map(l=>l.done.length),ids:new Set(L.flatMap(l=>l.done))}};
const R={},say=(n,h)=>{R[n]=[0,1,2,3].map(u=>run(u,h));console.log(n);R[n].forEach((r,u)=>console.log('  '+['지방','경기·인천','서울','서울·연·고'][u].padEnd(8),`부장 ${r.r1.toFixed(0)}% · 고법 ${r.r2.toFixed(0)}% · 법원장 ${r.r3.toFixed(0)}% · 대법관 ${r.r4.toFixed(1)}% · 장면 ${Math.min(...r.n)}~${Math.max(...r.n)}`))};
say('잘 판단하는 사람',good);say('보통',fair);say('자주 틀리는 사람',poor);
const r4=(n,u)=>R[n][u].r4,ratio=r4('보통',3)/Math.max(.1,r4('보통',0));console.log('대법관: 서울·연·고 ÷ 지방 =',ratio.toFixed(1),'(보통) ·',(r4('잘 판단하는 사람',3)/r4('잘 판단하는 사람',0)).toFixed(1),'(잘하는 사람)');
A.ok(ratio>=2.8&&ratio<=4.6,'three or four times '+ratio);A.ok(r4('보통',2)>r4('보통',0)&&r4('보통',2)<r4('보통',3));
A.ok(r4('잘 판단하는 사람',0)>r4('자주 틀리는 사람',3)*1.3,'who grows well from the regions beats who sleeps on a name');A.ok(r4('보통',0)>.4,'rare, not impossible');
A.ok(R['보통'][0].r3>R['보통'][2].r3,'the regions keep their own courts');A.ok(R['보통'][3].r1-R['보통'][0].r1<12,'the first step is open to all');
/* the pages of a life: enough, never the same, and every one of them met by somebody */
const met=new Set(Object.values(R).flat().flatMap(r=>[...r.ids]));for(const r of Object.values(R).flat())A.ok(Math.min(...r.n)>=11&&Math.max(...r.n)<=36,Math.min(...r.n)+' '+Math.max(...r.n));
const never=T.SC.filter(s=>!met.has(s.id)&&!s.w.out&&!s.w.far&&!s.w.firm&&s.w.home===undefined&&!s.w.inlaw).map(s=>s.id);A.deepEqual(never,[]);
/* the first posting, the doors */
A.ok(T.seat({uni:3,gpa:3.6})[0][1]>T.seat({uni:0,gpa:3.6})[0][1]+20);A.equal(T.seat({uni:0,sch:23})[1][0],'gangwon');A.equal(T.seat({uni:0})[2][1],100);
A.ok(T.door({f:{uni:3},yrs:0},'law')>T.door({f:{uni:0},yrs:0},'law')+15);A.ok(Math.abs(T.door({f:{uni:0},yrs:25},'law'))<4,'a name grows quiet');A.deepEqual(T.pull({f:{},st:{fame:20},year:2020},1),[]);
console.log(`ties tests passed · ${T.SC.length} scenes · ${kinds.size} kinds`);
