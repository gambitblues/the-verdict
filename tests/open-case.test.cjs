/* v1.5 맡은 사건의 사람들: nobody comes without a reason, nothing said that did not happen, one answer counted once, and two lives from two answers.
 * Run: node tests/open-case.test.cjs [--life N] */
const A=require('node:assert/strict'),L=require('../open_life.js'),C=require('../open_case.js'),{ym,hash}=L,T0=ym(2012,3);
const KS=['jail','loose','free','did','did','cw','cr','cr','shut','did','free','jail'],NAMES=['박준호','한소라','오민지','정태수','강유진','문하늘','서지호','노은별','황도윤','배수아'],JOB=['judge','pros','solo'];
/* a career: a case ends every two months or so */
const cases=(seed,job)=>{const R=[];for(let i=1,m=1;m<440;i++){m+=2+Math.floor(hash(seed,'g',i)*4);const k=KS[Math.floor(hash(seed,'k',i)*KS.length)];if(k==='shut'&&job==='judge')continue;R.push({i,k,n:NAMES[Math.floor(hash(seed,'n',i)*10)],t:`사건 제목 ${i}`,m:T0+m,o:['jail','did'].includes(k)?T0+m+6+Math.floor(hash(seed,'o',i)*80):T0+m,j:job,b:'골목 영상',h:['jail','loose','did'].includes(k)?['v','d',''][i%3]:'',p:'',f:'',age:24+i*7%45})}return R};
function life(seed,pick,{job='judge',to=T0+460,step=1,save=true,all=cases(seed,job)}={}){let o=L.blank(seed,T0);o.old=1;const hist=[],fixed=new Set(),done=[];let g=0;
 while(o.at<to){const n=Math.min(to,o.at+step),env=()=>({met:{},name:x=>x,reach:()=>true,mom:true,dad:false,campus:false,stage:'w',job,won:9000,credit:true,ap:9,stress:30+hash(seed,'s',o.at)*50,fixed:i=>fixed.has(i),cases:all.filter(x=>x.m<=n&&!fixed.has(x.i))});L.tick(o,n,env());if(save&&!(++g%9))o=JSON.parse(JSON.stringify(o));let k=0;
  for(let w;(w=L.waiting(o)).length;){A.ok(++k<15,'one after another');const e=w[0],E=env(),s=L.scene(o,e,E),txt=[s.n,s.t,s.q,...s.o.map(c=>c.l),...s.why.map(x=>x[1])].join('\n');A.ok(!/undefined|NaN|[{}\0]|null|  /.test(txt),e.sc+txt);A.ok(s.o.length>=2&&s.o.length<=4,e.sc);A.equal(new Set(s.o.map(c=>c.l.split('‖')[1])).size,s.o.length,e.sc+' kinds');A.ok(s.t.length<=230,e.sc+s.t.length+s.t);
   const i=pick(e.sc,s,hist.length,seed),want=e.want,ev=e.v.ev,T=e.v.T,r=L.answer(o,e.i,i,E);A.ok(r&&r.x&&!/undefined|NaN|[{}\0]|null/.test(r.x),e.sc+JSON.stringify(r));if(r.act?.clear){A.ok(!fixed.has(r.act.clear),'put right once');fixed.add(r.act.clear)}hist.push({n:o.at,e:e.i,who:e.v.nm,x:e.x,r:e.v.r,sc:r.sc,want,ev,T,t:s.t,l:r.l,a:r.x,days:r.days});if(!e.sc){const was=JSON.stringify(o);A.equal(L.answer(o,e.i,i,E),null);A.equal(JSON.stringify(o),was)}}}
 return {o,hist,fixed,all,end:L.closing(o,{name:x=>x,met:{}})}}
const any=(sc,s,k,seed)=>Math.floor(hash(seed,sc,k)*s.o.length),want=(...W)=>(sc,s,k,seed)=>{for(const w of W){const i=s.o.findIndex(c=>c.l.includes(w));if(i>=0)return i}return any(sc,s,k,seed)};
if(process.argv[2]==='--life'){const {hist,end}=life(+process.argv[3]||1,any,{job:process.argv[4]||'judge'});for(const x of hist)console.log(L.when(x.n),`[${x.who}/${x.sc}]`,x.t,'\n   →',x.l,'\n   ',x.a);console.log('—\n'+end.map(x=>x.t).join('\n'));process.exit()}
/* 1. looking changes nothing; saved or not, the same */
for(let s=1;s<25;s++)A.deepEqual(life(s,any).hist,life(s,any,{save:false}).hist);
{const o=L.blank(3,T0);L.tick(o,T0+100,{met:{},name:x=>x,stage:'w',cases:[]});A.equal(o.E.length,0,'no case, nobody')}
/* 2. forty years, three jobs */
const seen={},sizes=[],num=[],kinds={},firsts=[],opening={};let cleared=0,wrongs=0;
for(const job of JOB)for(let s=1;s<=200;s++){const {o,hist,fixed,all,end}=life(s,any,{job});num.push(hist.length);sizes.push(JSON.stringify(o).length);cleared+=fixed.size;wrongs+=all.filter(x=>x.k==='jail'||x.k==='cw').length;if(hist[0])firsts.push(hist[0].n-T0);
 const E=o.E.filter(e=>e.s==='case');A.equal(new Set(E.map(e=>e.x.i)).size,E.length,'one case, one thread');A.ok(E.filter(e=>!e.end).length<=4);
 for(const e of E){const H=hist.filter(x=>x.e===e.i),Q=H.map(x=>x.sc),x=e.x;kinds[x.k]=(kinds[x.k]||0)+1;opening[x.k]??={};opening[x.k][Q[0]]=(opening[x.k][Q[0]]||0)+1;for(const q of Q)seen[q]=(seen[q]||0)+1;
  A.ok(H[0].n-x.m>=3,'not the day after');/* only the wronged fight to have it opened again; only the guilty let off confess */if(Q.some(q=>['truth','go','won','lost','found'].includes(q)))A.ok(['jail','cw'].includes(x.k),x.k+Q);if(Q.includes('conf')||Q.includes('vic'))A.equal(x.k,'loose');if(Q.includes('sorry')||Q.includes('deny'))A.equal(x.k,'did');
  for(const q of ['won','news','shop','ill','soup','grown','stop','truth','waited'])A.ok(Q.filter(z=>z===q).length<=1,'twice '+q);
  if(Q.includes('won')||Q.includes('news')){A.ok(fixed.has(x.i));const k=Q.findIndex(q=>q==='won'||q==='news');A.ok(!Q.slice(k+1).some(q=>['truth','go','found','lost','stop'].includes(q)),'over is over '+Q)}
  if(Q.includes('waited'))A.ok(L.has(o,e,'broke it'));if(Q.includes('exposed'))A.ok(L.has(o,e,'said leave it out'));if(Q.includes('hope'))A.ok(L.has(o,e,'gave false hope'));
  /* what is remembered was done, before it is spoken of */
  for(const [w,a] of [[/그 집까지 찾아가 준/,'went'],[/그냥 돌려보낸/,'sent away'],[/끝까지 들어 준/,'heard out'],[/틀렸다고 말한/,'admitted']])for(const h of H)if(w.test(h.t))A.ok(o.F.some(f=>e.c.includes(f.i)&&f.a===a&&f.n<=h.n),h.t)}
 for(const x of end){A.ok(!/undefined|NaN|[{}]|null/.test(x.t),x.t)}}
const mid=L=>[...L].sort((a,b)=>a-b)[L.length>>1];console.log('찾아온 일 · 가운데',mid(num),'· 적은 쪽',[...num].sort((a,b)=>a-b)[30],'· 많은 쪽',[...num].sort((a,b)=>a-b)[570],'· 첫 사람까지',mid(firsts),'달 · 저장',mid(sizes),Math.max(...sizes));console.log('장면',JSON.stringify(seen));console.log('사건 종류',JSON.stringify(kinds));console.log('첫 장면',JSON.stringify(opening));console.log('바로잡힌 재판',cleared,'/',wrongs);
for(const k of Object.keys(C.SC))A.ok(seen[k]>=3,'never seen: '+k);A.ok(mid(firsts)<=14,'the first one comes within a year or so');A.ok(mid(num)>=35&&mid(num)<=110,mid(num));A.ok(Math.max(...sizes)<90000,Math.max(...sizes));A.ok(cleared/wrongs>.01&&cleared/wrongs<.25);
/* 3. one choice apart: the same person, two lives */
{const X=[{i:1,k:'jail',n:'한소라',t:'새벽 창고',m:T0+1,o:T0+60,j:'judge',b:'골목 영상',h:'d',age:44}];let go=0,no=0,n=0,news=0;for(let s=1;s<700;s++){const a=life(s,want('찾아가 보겠다','이번 달에 간다','신청하게 돕는다','다시 해 보자','먼저 말한다','얘기','직접'),{all:X,to:T0+240}),b=life(s,want('이미 끝난 일','끝난 일이라'),{all:X,to:T0+240});if(a.hist[0]?.sc!=='truth')continue;n++;A.equal(a.hist[0].t,b.hist[0].t);if(a.fixed.size)go++;if(b.fixed.size){no++;if(b.hist.some(h=>h.sc==='news'))news++}}console.log(`같은 사람 ${n}명 · 함께 찾아다님 → 바로잡힘 ${go} · 돌려보냄 → 바로잡힘 ${no}(신문으로 알게 됨 ${news})`);A.ok(n>100&&go>no*2&&no>0&&go<n*.95,[n,go,no].join())}
console.log('open case tests passed');
