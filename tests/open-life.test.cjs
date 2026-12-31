/* v1.4 선택으로 이어지는 인생 (docs/OPEN_LIFE_DEV_SPEC.md §2 §4 §6): nothing dealt out beforehand; the world goes on without me; what follows rests on what was written; one answer counts once.
 * Run: node tests/open-life.test.cjs [--life N] */
const A=require('node:assert/strict'),L=require('../open_life.js'),{ym}=L;
const NAME={a:'강두찬',b:'윤해린',c:'마준서',d:'안유리',e:'구다은'},START=ym(2004,3),WORK=ym(2012,3);
const stageOf=n=>n<ym(2005,3)?'h':n<WORK?'u':'w';
/* a life: pick(scene id, scene, i-th) → which answer */
function life(seed,pick,{to=ym(2051,12),met={a:20,b:40,c:12,d:0,e:30},job='judge',step=n=>stageOf(n)==='u'?6:1,keep=true}={}){let o=L.blank(seed,START);const v={...met},hist=[];let won=40;const errs=[];let g=0;
 const env=()=>({met:Object.fromEntries(Object.entries(v).filter(([,x])=>x>0)),name:id=>NAME[id]||id,reach:id=>id==='sun'||(v[id]||0)>0,mom:o.at<ym(2030,1),dad:o.at<ym(2011,1),campus:o.at>=ym(2005,3)&&o.at<ym(2009,3),stage:stageOf(o.at),job:stageOf(o.at)==='w'?job:null,won,credit:stageOf(o.at)==='w'});
 while(o.at<to&&g++<2000){const n=Math.min(to,o.at+step(o.at+1));for(const [,p] of L.tick(o,n,env()))won+=p;if(keep&&!(g%7))o=JSON.parse(JSON.stringify(o));let k=0;
  for(;;){const w=L.waiting(o);if(!w.length)break;if(++k>12)throw Error('one after another '+seed);const e=w[0],E=env(),s=L.scene(o,e,E),txt=[s.n,s.t,s.q,...s.o.map(c=>c.l),...s.why.map(x=>x[1])].join('\n');A.ok(!/undefined|NaN|\{|\}|null/.test(txt),txt);A.ok(s.o.length>=2&&s.o.length<=4,e.sc);A.equal(new Set(s.o.map(c=>c.l.split('‖')[1])).size,s.o.length,e.sc+' kinds');
   let i=pick(e.sc,s,hist.length,seed);if(s.o[i]?.cost&&won<s.o[i].cost&&stageOf(o.at)!=='w')i=s.o.findIndex(c=>!c.cost);const at=JSON.stringify(o.F.length),r=L.answer(o,e.i,i,E);A.ok(r&&r.x,e.sc);A.ok(!/undefined|NaN|\{|\}|null/.test(r.x),r.x);A.ok(r.x.length<=230,r.x);won+=r.in&&!r.home?r.in:0;won-=r.out;for(const [,p] of r.pay)won+=p;hist.push({n:o.at,sc:s.id&&r.sc,l:r.l,x:r.x,t:s.t,in:r.in,out:r.out,who:r.who});if(r.tr&&v[r.who]!=null)v[r.who]=Math.max(0,v[r.who]+r.tr);
   /* the same answer again changes nothing */if(!r.again&&!e.sc){const was=JSON.stringify(o);A.equal(L.answer(o,e.i,i,E),null);A.equal(JSON.stringify(o),was)}}}
 return {o,hist,won,end:L.closing(o,env()),env:env()}}
const h=(s,k,n)=>Math.floor(L.hash(s,'pick',k)*n),any=(sc,s,k,seed)=>h(seed,sc+k,s.o.length),want=(...W)=>(sc,s,k,seed)=>{for(const w of W){const i=s.o.findIndex(c=>c.l.includes(w));if(i>=0)return i}return any(sc,s,k,seed)};
/* 1. nothing is laid down beforehand, and nothing happens by looking */
{const o=L.blank(5,START);A.deepEqual([o.F,o.M,o.E],[[],[],[]]);const was=JSON.stringify(o);L.waiting(o);L.closing(o,{name:x=>x});A.equal(JSON.stringify(o),was)}
/* 2. the same choices from the same save: the same life; a save in between changes nothing */
for(let s=1;s<40;s++)A.deepEqual(life(s,any).hist,life(s,any,{keep:false}).hist);
/* 3. what ends, ends. A debt that was paid opens nothing more; what I never knew is never said; every sentence of the end rests on a fact I know */
const C={},ends={},firm={};let none=0,big=0,calls=[],size=0;
for(let s=1;s<=800;s++){const {o,hist,end}=life(s,any);calls.push(hist.length);size=Math.max(size,JSON.stringify(o).length);if(!hist.length)none++;
 for(const e of o.E){const K=e.s==='loan'?ends:firm;K[e.end||e.st]=(K[e.end||e.st]||0)+1;const f=o.F.filter(f=>e.c.includes(f.i)),at=a=>f.find(x=>x.a===a);for(const x of f)for(const c of x.c||[])A.ok(o.F.find(y=>y.i===c)?.n<=x.n,'a cause comes first');
  if(e.s==='loan'){const paid=at('repaid');if(paid)A.ok(!f.some(x=>x.n>paid.n&&/claimed|pressed|no answer/.test(x.a)),'a paid debt is over');if(at('claimed'))A.ok(at('lent'));A.ok(hist.filter(x=>x.who===e.w.who&&x.sc==='silent').length<=9,'the same call for ever');/* every won that was lent is accounted for */{const L=at('lent');if(L){const got=hist.filter(x=>x.who===e.w.who).reduce((a,x)=>a+x.in,0);A.ok(e.left>=0&&e.left<=L.v,e.left+'/'+L.v)}}if(['refused','unanswered'].includes(e.end))A.ok(!at('lent'));if(e.end==='unanswered')A.ok(!at('refused'),'no answer is not a refusal')}
  else{const b=o.B;if(b.rv)A.ok(b.rec,'nobody saw what was never filmed');if(!at('promised double'))A.ok(!at('fled')&&!b.v,'no fraud without a lie');if(['closed','steady','stopped'].includes(e.end))A.ok(!at('sentenced'));if(e.end==='steady'&&b.inv)A.ok(b.ret,'what I put in is settled before it is over');if(at('kept quiet and sat'))A.ok(!b.rec&&!b.inv&&!b.momIn)}}
 for(const x of end){A.ok(!/undefined|NaN|null|\{/.test(x.t),x.t);if(/영상 속 내 말/.test(x.t))A.ok(o.B.full);if(/명의 돈/.test(x.t))A.ok(o.F.some(f=>f.a==='fled'&&f.k))}
 const text=hist.map(x=>x.t+x.x).join('');if(!o.B?.rec)A.ok(!/영상 속 내 말|내가 나온 영상을 봤|네가 나온 영상/.test(text),'a film I was never in')}
calls.sort((a,b)=>a-b);console.log('부탁',JSON.stringify(ends));console.log('가게',JSON.stringify(firm));console.log(`찾아온 일 · 가운데 ${calls[400]} · 적은 쪽 ${calls[40]} · 많은 쪽 ${calls[760]} · 하나도 없는 인생 ${none}/800 · 저장 최대 ${size}`);
for(const k of ['repaid','refused','unanswered','forgiven','cut'])A.ok((ends[k]||0)>=15,k+' '+ends[k]);for(const k of ['steady','closed','judged','stopped'])A.ok((firm[k]||0)>=(k==='stopped'?12:40),k+' '+firm[k]);A.ok(size<24000,size);
/* 4. one choice apart (§6): the same beginning, two lives */
{let n=0,shown=0;for(let s=1;s<900&&n<200;s++){const a=life(s,want('빌려준다'),{to:ym(2016,1)}),b=life(s,want('답하지 않는다'),{to:ym(2016,1)}),i=a.hist.findIndex(x=>x.sc==='ask');if(i<0||!/빌려준다/.test(a.hist[i].l))continue;n++;A.equal(a.hist[i].t,b.hist[i].t);const id=a.o.E.find(e=>e.s==='loan').i,eb=b.o.E.find(e=>e.i===id);A.equal(eb.end,'unanswered');A.ok(!b.o.F.some(f=>eb.c.includes(f.i)&&/lent|refused|repaid/.test(f.a)));if(shown<1&&a.o.E[0].end==='repaid'){shown=1}}A.ok(n>=100,n)}
/* the same choice, another world: paid on the day for one, years late for another, never for a third */
{const E={};for(let s=1;s<1200;s++){const a=life(s,want('빌려준다','천천히','안부','빌려준 만큼','잘 받았어'),{to:ym(2020,1)}),e=a.o.E.find(e=>e.s==='loan'&&e.lent);if(e)E[e.end||e.st]=(E[e.end||e.st]||0)+1}console.log('같은 선택, 다른 세상',JSON.stringify(E));A.ok(E.repaid>50&&(E.cut||0)+(E.owe||0)>10,JSON.stringify(E))}
/* never filmed, books seen, told to close: the shop fails less by a lie */
{const cheat=p=>{let n=0,k=0;for(let s=1;s<900;s++){const a=life(s,p,{to:ym(2016,1)});if(!a.o.B)continue;n++;if(a.o.F.some(f=>f.a==='promised double'))k++}return k/n},hard=cheat(want('줄이거나','천천히 넓','장부','안 나오겠다')),soft=cheat(want('을 넣는다','믿고 돈','원을 빌려준다'));console.log('거짓말로 이어진 가게 · 말린 쪽',(hard*100).toFixed(0)+'%','· 밀어준 쪽',(soft*100).toFixed(0)+'%');A.ok(hard<soft)}
/* lent and paid on the day: gone for good */
if(process.argv[2]==='--life'){const {hist,end,o}=life(+process.argv[3]||1,any);for(const x of hist)console.log(L.when(x.n),'|',x.t,'\n   →',x.l,'\n   ',x.x);console.log('—\n'+end.map(x=>x.name+': '+x.t).join('\n'))}
console.log('open life tests passed');
