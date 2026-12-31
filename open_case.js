/* THE VERDICT v1.5 — 맡은 사건의 사람들 (open_life.js; planner: "맡은 사건의 사람들도 이어서 작업해줘").
 * When a case of mine is over, the people in it go on living: they look for work, fall ill, open a shop, give up, find something nobody had found. I am told nothing of it. Once in a while one of them
 * has a reason to come to me — and only then. What I say and what I do afterwards is what they know me by. Nothing here says what will become of anybody: that is worked out month by month from
 * what they are, what was decided, and what I did; many never come at all, and some end without my ever hearing how.
 *  x  the case as it was kept (again.js): i · k kind · n name · t title · m month it ended · o month prison ends · j my job then · b what I believed · h harm
 *  v  whoever comes: nm · r self·sib·kid·fr·vic · a age when it ended · j work · w purse (만원) · T what they think of me · ev what has been found (0–4) · f face
 *  want  truth 다시 봐 달라 · why 왜 그랬는지 · work 먹고살 길 · vic 피해를 입은 쪽 · conf 털어놓기 · sorry 사과 · owed 이기고도 못 받은 돈 · thanks 안부
 * A promise costs a day of mine to keep; not kept, it is remembered. Tests: tests/open-case.test.cjs, tests/open-life.mjs */
(root=>{'use strict';
const NODE=typeof module!=='undefined'&&module.exports,L=NODE?require('./open_life.js'):root.VerdictOpen,{hash,note,has,cap,jong,when,won,yearOf}=L;
const j2=(w,a,b)=>w+(jong(w)?a:b),I=w=>j2(w,'이','가'),EUL=w=>j2(w,'을','를'),EUN=w=>j2(w,'은','는'),WA=w=>j2(w,'과','와');
const GIVEN=['지안','서우','도하','은재','유빈','시우','민서','다온','해솔','규리','윤호','태린','이든','로운','세린','가온','주하','선우','예준','하율','서진','지호','다인','채원','현서','정우','소윤','태윤','나은','건우','세아','승현','아린','준영','혜인','동하','수민','라온','지율','영채'],SUR='김이박최정강조윤장임한오서신권황안송류홍';
const LAW=x=>!['judge','pros'].includes(x.j),REL={sib:'동생',kid:'자녀',fr:'친구'},did=x=>x.k==='shut'?'내가 맡지 않은':{judge:'내가 판결한',pros:['free','loose'].includes(x.k)?'내가 재판에 넘기지 않은':'내가 재판에 넘긴'}[x.j]||'내가 변호한';
const T_=x=>/사건$/.test(x.t)?`‘${x.t}’`:`‘${x.t}’ 사건`,inside=(x,n)=>['jail','did'].includes(x.k)&&n<(x.o||0);
/* who stands there, said once at the head of a scene */
const who=(e,n)=>{const x=e.x,v=e.v;return v.r==='self'?`${did(x)} ${T_(x)}의 ${v.nm}`:v.r==='vic'?`${did(x)} ${T_(x)}에서 피해를 입은 사람의 가족 ${v.nm}`:`${did(x)} ${T_(x)}에 나온 ${x.n}의 ${REL[v.r]} ${v.nm}`};
/* how long since we last spoke, and what I am to them: from what is written, never from a number */
const ago=(e,n)=>{const d=n-(e.last??e.x.m);return d>=24?`${Math.floor(d/12)}년 만에`:d>=12?'1년 만에':d>=2?`${['','','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한'][d]} 달 만에`:'다시'};
/* ---- a life that goes on by itself. The same months give the same life, looked at or not */
function begin(o,x,n){const r=k=>hash(o.seed,'cs',k,x.i),age=x.age||40,k=x.k,vic=k==='loose'&&!!x.h&&r('side')<.6,self=!vic&&(!inside(x,n)&&r('who')<(k==='did'?.45:.72));
 const rel=vic?'vic':self?'self':(L=>L[Math.floor(r('rel')*L.length)])(age>=38&&age<=60?['sib','kid','sib','fr']:['sib','fr','sib']),g=r('g')<.5?'f':'m',a=rel==='self'?age:rel==='kid'?14+Math.floor(r('a')*4):cap(Math.round(age-6+r('a')*12),19,78);
 const used=new Set(o.E.flatMap(e=>e.s==='case'?[e.v.nm.slice(1)]:[]));used.add(x.n.slice(1));let k0=Math.floor(r('n')*GIVEN.length),g0=0;while(used.has(GIVEN[k0%GIVEN.length])&&g0++<GIVEN.length)k0++;const nm=rel==='self'?x.n:(rel==='fr'||rel==='vic'?SUR[Math.floor(r('s')*20)]:x.n[0])+GIVEN[k0%GIVEN.length];
 return {nm,r:rel,a,g,j:rel==='kid'?'kid':inside(x,n)&&rel==='self'?'in':r('j')<({jail:.25,did:.25,cw:.6,cr:.75,free:.5,loose:.6,shut:.6}[k]??.6)?'work':'none',jm:0,w:Math.round(-150+r('w')*900),T:0,ev:0,mv:+r('mv').toFixed(2),n:x.m}}
function month(o,e,n){const v=e.v,x=e.x,r=k=>hash(o.seed,'cm',k,x.i,n),mark=['jail','did'].includes(x.k);v.jm++;const age=v.a+(n-x.m)/12;
 if(v.r==='kid'&&v.j==='kid'){if(age>=19){v.j=r('go')<.55?'study':'none';v.jm=0}return}if(v.j==='study'){if(v.jm>=48){v.j=r('j')<.7?'work':'none';v.jm=0}return}
 v.w=cap(v.w+(v.j==='shop'?-90+60*hash(o.seed,'luck',x.i)+r('w')*90:v.j==='work'?-8+r('w')*42:v.j==='in'?0:-12-r('w')*30),-3000,30000);
 if(v.j==='in'){if(n>=(x.o||0)){v.j='none';v.jm=0}}else if(v.j==='none'){if(r('in')<(mark&&v.r==='self'?.035:.07)*(v.help||1)){v.j='work';v.jm=0;v.got=n}}
 else if(v.j==='work'){if(r('out')<.011){v.j='none';v.jm=0;v.lost=n}else if(v.jm>30&&v.w>600&&age<62&&r('shop')<.02){v.j='shop';v.jm=0;v.open=n;v.w-=500}}
 else if(v.j==='shop'&&v.w<-400){v.j='none';v.jm=0;v.lost=n;v.shut=n}
 if(!v.ill&&r('ill')<(age>60?.004:.0011))v.ill=n;
 /* somebody who will not let it rest finds things without me too */
 if(e.want==='truth'&&!e.fl&&v.ev<4&&r('find')<.012+v.mv*.012){v.ev++;v.own=(v.own||0)+1;v.found=n}}
/* ---- who has a reason to come this month, and what it is. Usually nobody */
const reason=(o,x,v,n)=>{const y=(n-x.m)/12,r=hash(o.seed,'want',x.i),k=x.k,poor=v.j==='none'&&v.jm>=4;if(v.j==='kid'&&k!=='jail'&&k!=='did')return null;
 if(v.r==='vic')return ['vic',1.6];
 if(k==='jail')return r<.68+v.mv*.2?['truth',2.4]:poor&&v.r==='self'?['work',1.2]:['why',1];
 if(k==='cw')return r<.45+v.mv*.2?['truth',1.5]:poor?['work',1]:['why',1];
 if(k==='did')return v.r!=='self'?v.mv>.55?['deny',1]:v.j!=='kid'&&poor?['work',.8]:null:r<.35?['sorry',.9]:poor?['work',1]:null;
 if(k==='loose')return r<.4?['conf',1.4]:null;
 if(k==='free')return poor?['work',1.2]:y>1&&r<.25?['thanks',.4]:null;
 if(k==='cr')return r<.3?['owed',.8]:y>1&&r>.85?['thanks',.3]:null;
 if(k==='shut')return r<.5?['why',.9]:poor?['work',.7]:null;
 if(k==='mend')return poor?['work',1.2]:['thanks',.6];return null};
const live_=o=>o.E.filter(e=>e.s==='case'&&!e.end);
function seek(o,n,env){if((o.cc||0)>n||live_(o).length>=4||!env.cases?.length)return;if(hash(o.seed,'cc',n)>.7)return;const C=[];for(const x of env.cases){if(n-x.m<3||n-x.m>150||o.E.some(e=>e.s==='case'&&e.x.i===x.i))continue;const e={x,v:begin(o,x,n)};for(let m=x.m+1;m<=n;m++)month(o,e,m);const w=reason(o,x,e.v,n);if(w)C.push([e,w])}
 if(!C.length||hash(o.seed,'cc',n)>Math.min(.7,.22+C.length*.09))return;let t=C.reduce((a,[,w])=>a+w[1],0)*hash(o.seed,'cw',n),P=C[0];for(const c of C)if((t-=c[1][1])<0){P=c;break}
 const [{x,v},[want]]=P,{i,k,n:nm,t:tt,m,o:out,j,b,h,p,f,age}=x,e={i:++o.n,s:'case',w:{who:'c'+x.i},x:{i,k,n:nm,t:tt,m,o:out||0,j,...(b?{b}:{}),...(h?{h}:{}),...(p?{p}:{}),...(f?{f}:{}),age},v,want,n,c:[],st:'talk',nx:n,seen:{[want]:n},sc:want};e.v.f=picF(e);o.E.push(e);mark(o,e);o.cc=n+5+Math.floor(hash(o.seed,'cg',n)*7);
 note(o,e,x.m,'me','c'+x.i,'the case',null,[],`${did(x)} ${T_(x)}`);e.base=e.c[0]}
/* a young face for the young. Those of the case itself keep the face they had in it */
const picF=e=>e.v.r==='self'?e.x.f&&/^[mfl][\w-]+$/.test(e.x.f)?e.x.f:e.v.g+'#'+Math.floor(hash(e.i,'f')*17):e.v.g+'#'+Math.floor(hash(e.i,'f')*17);
const face=(e,n)=>{const f=e.v.f;if(!f.includes('#'))return f;const [g,i]=f.split('#'),a=e.v.a+(n-e.x.m)/12;return `${g}${a<37?1:a<54?2:3}-${i}`};
/* ================= month by month, once we know each other ================= */
const THING=['그날 버스 시각이 적힌 수첩','그날 찍은 사진 한 장','지워진 줄 알았던 통화 녹음','다른 사람 이름이 적힌 영수증','그날 근무자가 쓴 일지'],thing=(o,e,k=0)=>THING[Math.floor(hash(o.seed,'th',e.x.i,k)*5)];
const calm=(o,e,n,m)=>{e.nx=n+m;e.sn2=n};
const MAX={soup:2,old:3,year:4,hire:2,shop:4,ill:3,grown:3,shut:2};
const mark=(o,e)=>{if(e.sc){const c=o.cn??={};e.vn=c[e.sc]||0;c[e.sc]=e.vn+1}};
function step(o,e,n,env){if(e.sc)return walk(o,e,n,env);walk(o,e,n,env);mark(o,e)}
function walk(o,e,n,env){const v=e.v,x=e.x,r=k=>hash(o.seed,'st',k,e.i,n);month(o,e,n);if(env.fixed?.(x.i)&&!e.fixed){e.fixed=1;if(x.k==='jail'||x.k==='cw'){if(!e.wonAt)note(o,e,n,null,'c'+x.i,'cleared',null,[e.base],`${T_(x)}의 재판이 바로잡혔다`);e.want='thanks';e.fl=null;delete e.pr;if(['truth','found','stop','waited','lost','go'].includes(e.sc)){e.sc=null;delete e.sn}e.nx=n+4}}
 if(e.sc)return;
 /* what I said I would do, and the day it was to be done by */
 if(e.pr){if(n>=e.pr.n)e.sc='go';return}
 if(e.fl){if(n>=e.fl){const p=[.12,.34,.62,.84,.95][cap(v.ev,0,4)];e.fl=null;if(r('win')<p){e.wonAt=n;e.sc='won'}else e.sc='lost'}return}
 if(n<e.nx)return;const since=n-(e.last??e.n);
 if(v.T<=-5){if(!e.cold){e.cold=1;e.nx=n+30;return}/* they went on without me; a retrial is in the papers */if(e.want==='truth'&&v.ev>=3&&r('alone')<.06){e.wonAt=n;e.sc='news'}if(since>120)e.end='away';return}
 const once=k=>!e.seen[k]&&(o.cn?.[k]||0)<(MAX[k]||99),go=(k,m=0)=>{e.seen[k]=n;e.sc=k;return true};
 if(e.broke&&once('waited'))return go('waited');
 if(e.hope&&once('hope'))return go('hope');if(e.want==='made'&&once('made'))return go('made');if(e.want==='thanks'&&once('thanks'))return go('thanks');
 if(e.want==='truth'&&!e.fixed&&once('truth'))return go('truth');
 if(e.want==='truth'&&!e.fixed){if(v.found&&v.found>(e.shown||0)&&v.ev>0){e.shown=n;e.sc='found';return}if(e.tries>=1&&v.mv<.7&&since>30&&once('stop'))return go('stop')}
 if(e.hid&&v.j==='work'&&once('exposed')&&v.jm>5&&r('ex')<.06)return go('exposed');
 if(e.want==='vic'&&v.ev>=2&&once('suit'))return go('suit');
 if(since<8)return;
 if(v.T>=2&&v.open&&n-v.open<14&&once('shop'))return go('shop');
 if(v.T>=2&&v.r==='kid'&&(v.j==='study'||v.j==='none')&&v.a+(n-x.m)/12<21&&once('grown'))return go('grown');
 if(v.T>=1&&v.shut&&n-v.shut<10&&once('shut'))return go('shut');
 if(v.T>=3&&v.ill&&n-v.ill<16&&once('ill'))return go('ill');
 if(v.T>=5&&env.stress>=68&&once('soup'))return go('soup');
 {const b=v.T>=2&&v.j==='shop'&&live_(o).find(z=>z!==e&&z.v.j==='none'&&z.v.T>=2&&z.v.r!=='kid'&&!z.pr);if(b&&once('hire')){e.other=b.i;return go('hire')}}
 if(e.want==='work'&&once('after')&&(v.got&&v.got>e.n||n-e.n>18))return go('after');
 if(v.T>=3&&once('year')&&since>=20&&r('yr')<.12)return go('year');
 if(v.T>=6&&since>=40&&r('old')<.04&&(e.olds||0)<2&&(o.cn?.old||0)<MAX.old){e.olds=(e.olds||0)+1;e.sc='old';return}
 if(since>(v.T>=2?110:48)){e.end='quiet'}}
/* ---- what I do is written down; what they think of me follows from it */
const w_=(o,e,n,a,x,v)=>{note(o,e,n,'me',e.w.who,a,v??null,[e.base],x);e.last=n},T=(e,d)=>{e.v.T=cap(e.v.T+d,-10,12)};
const doc=x=>x.j==='pros'&&x.k==='free'?'결정문':x.k==='shut'?'상담 기록':'판결문',wrong=x=>['jail','cw','loose'].includes(x.k);
/* the state they are in, said by them, only what is so */
const NOW=(e,n)=>{const v=e.v,x=e.x,y=n-(e.last??x.m);return v.j==='shop'?'지금은 작은 가게를 합니다.':v.j==='work'?v.jm>24?'같은 데서 계속 일하고 있답니다.':'얼마 전에 일자리를 구했답니다.':v.j==='none'?v.shut?'가게를 닫고 새 일을 찾는 중이랍니다.':v.jm>10?'1년 가까이 일을 못 구했답니다.':'지금은 일을 쉬고 있답니다.':v.j==='study'?'지금은 학교에 다닌답니다.':v.j==='kid'?'그새 키가 훌쩍 컸습니다.':''};
/* the way we parted last time */
const MEM=(o,e)=>{const h=a=>has(o,e,a);return h('admitted')?'내가 틀렸다고 말한 적이 있는 사람입니다.':h('went')?'내가 그 집까지 찾아가 준 사람입니다.':h('sent away')?'지난번에 그냥 돌려보낸 사람입니다.':h('heard out')?'지난번에 얘기를 끝까지 들어 준 사람입니다.':h('told what I believed')?'그때 무엇을 믿었는지 내가 말해 준 사람입니다.':''};
const S_=(t,q,o)=>({t:t.replace(/ +/g,' ').trim(),q,o:o.filter(Boolean)}),nm=(n,s)=>({n,...s});
/* a life meets the same kind of moment more than once, with other people: the words go round before they come back (e.vn: how many times in this life) */
const ways=(o,e,k,L)=>L[(e.vn||0)%L.length];
/* a promise: something to be done within months, for a day of mine */
const promise=(o,e,n,k,x)=>{e.pr={k,n:n+1,by:n+3};w_(o,e,n,'promised',x)};
const SC={
 why:(o,e,n)=>{const x=e.x,b=x.b?`‘${x.b}’`:'';return nm('세 번째 쪽',S_(ways(o,e,'why',[`${who(e,n)}${jong(e.v.nm)?'이':'가'} 점심시간이 끝나도록 복도 의자에 앉아 있습니다. 무릎 위에 ${doc(x)}이 펴져 있습니다. “화내러 온 거 아니에요. 왜 그렇게 하셨는지만 듣고 싶어요.”`,`퇴근길 정류장에서 누가 내 이름을 부릅니다. ${who(e,n)}입니다. 버스를 세 대나 그냥 보냈답니다. “왜 그러셨는지 오늘은 꼭 묻고 싶었어요.”`]),`{N}에게 뭐라고 할까요?`,[
  x.k==='shut'?['맡을 자신이 없었다고 말한다‖frank',0,'{N|이} 고개를 끄덕였습니다. “그 말을 그때 해 주셨으면 다른 데를 더 빨리 찾았을 거예요.”',{heart:3,stress:2},()=>{w_(o,e,n,'told what I believed','사건을 맡을 자신이 없었다고 말했다');T(e,3);calm(o,e,n,14);return {}}]
   :[b?`그때 ${b}${jong(x.b)?'을':'를'} 믿었다고 말한다‖frank`:'그때 무엇을 보고 정했는지 말한다‖frank',0,wrong(x)?'{N|이} 한참 뒤에 말했습니다. “그거, 사실이 아니었어요.” 나는 맞는 말이라고 했습니다.':'{N|이} 끝까지 들었습니다. “그렇게 말해 주는 사람이 없었어요.”',{heart:3,stress:wrong(x)?4:0},()=>{w_(o,e,n,'told what I believed',b?`그때 ${b}${jong(x.b)?'을':'를'} 믿었다고 말했다`:'그때 무엇을 보고 정했는지 말했다');T(e,3);if(wrong(x)&&x.k!=='loose'&&x.k!=='shut')e.want='truth';calm(o,e,n,12);return {}}],
  ['하고 싶은 말부터 들어 본다‖care',0,'{N|이} 40분 동안 말했습니다. 사건 얘기는 마지막 5분뿐이었습니다. 나갈 때 의자를 제자리에 넣었습니다.',{heart:4},()=>{w_(o,e,n,'heard out','얘기를 끝까지 들었다');T(e,4);if(wrong(x)&&x.k!=='loose'&&e.v.mv>.4)e.want='truth';calm(o,e,n,14);return {}}],
  ['끝난 일이라 말할 수 없다고 한다‖rule',0,'{N|이} 알겠다고 하고 일어났습니다. 의자에 볼펜이 하나 남아 있었습니다.',{stress:4},()=>{w_(o,e,n,'sent away','끝난 일이라 말할 수 없다고 돌려보냈다');T(e,-4);calm(o,e,n,20);return {}}]]))},
 truth:(o,e,n,env)=>{const x=e.x,v=e.v,ins=inside(x,n),law=LAW(x);return nm('문을 안 열어 주는 집',S_(`${e.last!=null?'{N|이}':`${who(e,n)}${jong(v.nm)?'이':'가'}`} ${ways(o,e,'truth',['비닐에 싼 종이를 들고 찾아왔습니다. “그날 일을 아는 사람 이름이에요. 제가 가면 문을 안 열어 줘요.”','지도 한 장을 펴 놓고 기다리고 있습니다. 동그라미가 하나 쳐져 있습니다. “여기 사는 사람이 그날 거기 있었어요. 저를 보면 피해요.”','받을 사람 이름만 적힌 봉투를 내밉니다. “그날 같이 있던 사람이에요. 편지를 네 번 보냈는데 다 돌아왔어요.”','비를 맞고 서 있습니다. 가방에서 꺼낸 종이만 젖지 않았습니다. “그날 본 사람이 있대요. 이제 와서 귀찮게 하지 말래요.”'])} ${v.r!=='self'&&ins?`${EUN(x.n)} 아직 교도소에 있습니다.`:NOW(e,n)}`,`{N}에게 뭐라고 할까요?`,[
  ['내가 찾아가 보겠다고 한다‖goal',0,'이름과 동네를 받아 적었습니다. {N|이} 내가 다 적을 때까지 종이를 잡고 있었습니다.',{heart:2},()=>{promise(o,e,n,'go','그날 일을 아는 사람을 찾아가 보겠다고 약속했다');T(e,2);return {}}],
  [law?'내가 막지 못했다고 먼저 말한다‖frank':'내가 잘못 봤다고 먼저 말한다‖frank',0,'{N|이} 말했습니다. “그건 저도 알아요. 이제 어떻게 하실 건데요?” 종이는 책상 위에 두고 갔습니다. 이번에는 내가 가 보기로 했습니다.',{heart:4,stress:6},()=>{w_(o,e,n,'admitted',law?'내가 막지 못했다고 말하고 직접 찾아가 보기로 했다':'내가 잘못 봤다고 말하고 직접 찾아가 보기로 했다');T(e,4);e.pr={k:'go',n:n+1,by:n+3};return {}}],
  [`${env.job&&!['judge','pros'].includes(env.job)?'다른 ':''}변호사를 찾아가 보라고 한다‖rule`,0,'명함을 하나 건넸습니다. {N|이} 받아 들고 말했습니다. “여기도 가 봤어요.”',{stress:3},()=>{w_(o,e,n,'sent away','변호사를 찾아가 보라고 했다');T(e,-2);calm(o,e,n,14);return {}}],
  ['이미 끝난 일이라고 한다‖hide',0,'{N|이} 종이를 다시 비닐에 쌌습니다. 문은 조용히 닫고 나갔습니다.',{stress:6},()=>{w_(o,e,n,'sent away','이미 끝난 일이라고 했다');T(e,-6);calm(o,e,n,12);return {}}]]))},
 go:(o,e,n,env)=>{const x=e.x,late=n>=(e.pr?.by||0);return nm('약속한 집',S_(`${ways(o,e,'go',['{N}에게 찾아가 보겠다고 한 집이 있습니다. 여기서 세 시간 거리입니다.','{N}에게 가 보겠다고 한 날이 다가옵니다. 버스가 하루 네 번뿐인 동네입니다.','달력에 {N}의 이름이 적혀 있습니다. 그날 일을 아는 사람을 만나러 가기로 했습니다.','{N}에게서 받은 주소가 지갑에 그대로 있습니다. 가 보겠다고 한 집입니다.','{N}과 한 약속이 남아 있습니다. 그 사람은 저녁 여덟 시가 넘어야 집에 온답니다.'.replace('{N}과',WA(e.v.nm))])}${late?' 약속한 날은 벌써 지났습니다.':''}`,'언제 갈까요?',[
  ['이번 달에 간다‖care',0,()=>e.res,{insight:2},()=>{const p=.42+(e.goes||0)*.18+e.v.T*.02,got=hash(o.seed,'go',e.i,n)<p;e.goes=(e.goes||0)+1;delete e.pr;T(e,3);if(got){const k=e.v.ev;e.v.ev=Math.min(4,e.v.ev+1);const th=thing(o,e,k);e.res=`${ways(o,e,'go'+e.goes,['문이 두 뼘쯤 열렸습니다.','초인종을 세 번 눌렀습니다. 마당에서 한참 기다렸습니다.','비가 와서 처마 밑에 서 있었더니 그쪽에서 먼저 나왔습니다.','돌아가려는데 뒤에서 누가 불렀습니다.','밭에 있다고 해서 밭까지 걸어갔습니다.'])} 그 사람이 ${EUL(th)} 내줬습니다. ${ways(o,e,'g',['“이걸 물어보러 온 사람이 처음이에요.”','“버리려고 했는데 못 버렸어요.”','“그때는 무서워서 말을 못 했어요.”'])}`;w_(o,e,n,'went',`약속대로 찾아가 ${EUL(th)} 받아 왔다`);e.shown=e.v.found=n;e.nx=n+2;e.seenThing=th;e.v.found=n+1}else{e.res=ways(o,e,'no'+e.goes,['불은 켜져 있는데 아무도 나오지 않았습니다. 문틈에 연락처를 끼워 두고 막차를 탔습니다.','그 사람은 기억이 안 난다고만 했습니다. 문을 닫기 전에 잠깐 망설이는 게 보였습니다.','이사를 갔답니다. 옆집에서 새 동네 이름만 들었습니다.','그 사람은 물만 한 잔 주고 다른 얘기를 했습니다.']);w_(o,e,n,'went','약속대로 찾아갔지만 얘기를 듣지 못했다');calm(o,e,n,5);if(e.goes<3&&e.v.mv>.3)e.pr={k:'go',n:n+5,by:n+7}}return {}},1],
  !late?['다음 달로 미룬다‖ease',0,'달력에 적어 둔 날짜를 한 칸 옮겼습니다.',{stress:1},()=>{e.pr.n=n+1;return {}}]:null,
  ['못 가겠다고 전한다‖frank',0,'{N}에게서 짧은 답이 왔습니다. ‘네. 말씀해 주셔서 고맙습니다.’',{stress:3},()=>{delete e.pr;w_(o,e,n,'called it off','찾아가겠다던 약속을 못 지키겠다고 전했다');T(e,-2);calm(o,e,n,12);return {}}],
  late?['아무 말 없이 넘어간다‖hide',0,'적어 둔 주소를 서류 밑에 넣었습니다.',{stress:4},()=>{delete e.pr;note(o,e,n,'me',null,'broke it',null,[e.base],'찾아가겠다던 약속을 지키지 않았다');e.broke=1;T(e,-4);calm(o,e,n,6);return {}}]:null]))},
 waited:(o,e,n)=>nm('기다린 사람',S_(`{N|이} ${ago(e,n)} 찾아왔습니다. 내가 가 보겠다고 했던 그 집에 혼자 다녀오는 길이랍니다. “바쁘셨죠. 저도 알아요.” 목소리는 화가 난 것 같지 않았습니다.`,'{N}에게 뭐라고 할까요?',[
  ['가지 않았다고 사실대로 말한다‖frank',0,'{N|이} 신발 끝을 보다가 말했습니다. “네. 그 집에서 아무도 안 왔었다고 하더라고요.”',{heart:3,stress:4},()=>{w_(o,e,n,'owned up','약속을 지키지 않은 일을 사실대로 말했다');T(e,3);calm(o,e,n,10);return {}}],
  ['알아보는 중이었다고 한다‖hide',0,'{N|이} “그래요?” 하고 웃었습니다. 그 집에서 아무도 안 왔었다는 말을 이미 들은 뒤였습니다.',{stress:7},()=>{w_(o,e,n,'lied','알아보는 중이었다고 거짓말했다');T(e,-5);calm(o,e,n,14);return {}}],
  ['다음에는 꼭 같이 가자고 한다‖goal',0,'{N|이} 날짜를 하나 골랐습니다. 이번에는 내 달력에 직접 적어 줬습니다.',{heart:2},()=>{e.broke=0;e.pr={k:'go',n:n+1,by:n+3};w_(o,e,n,'promised','다음에는 같이 가기로 다시 약속했다');T(e,1);return {}}]])),
 found:(o,e,n)=>{const x=e.x,v=e.v,th=e.seenThing||thing(o,e,Math.max(0,v.ev-1)),mine=!!e.seenThing;return nm(mine?'가져온 것':'혼자 찾아낸 것',S_(mine?`그 집에서 받아 온 것을 {N}에게 보여 줬습니다. ${th}입니다. ${ways(o,e,'f1',['{N|이} 두 손으로 받아 들고 한참 봅니다.','{N|이} 손을 닦고 나서야 받습니다.','{N|은} 만지지 않고 가까이 와서 보기만 합니다.'])} 지금까지 모은 자료는 ${['','하나','둘','셋','넷'][v.ev]}입니다.`:`{N|이} ${ago(e,n)} 찾아왔습니다. ${MEM(o,e)} ${ways(o,e,'f2',[`혼자서 ${EUL(th)} 찾아냈답니다. “이걸로 될까요?”`,`가방에서 꺼낸 건 ${th}입니다. “혼자 찾았어요. 이게 맞는지만 봐 주세요.”`,`책상 위에 ${EUL(th)} 올려놓습니다. “석 달 걸렸어요.”`])} 지금까지 모은 자료는 ${['','하나','둘','셋','넷'][v.ev]}입니다.`,'이 자료로 무엇을 할까요?',[
  ['재판을 다시 열어 달라고 신청하게 돕는다‖rule',0,'신청서 첫 장에 {N|이} 직접 이름을 썼습니다. 나는 빠진 쪽이 없는지 두 번 셌습니다.',{law:3,stress:3},()=>{delete e.seenThing;e.fl=n+5+Math.floor(hash(o.seed,'fl',e.i,n)*7);e.tries=(e.tries||0)+1;w_(o,e,n,'helped file',`자료 ${v.ev}개로 재판을 다시 열어 달라는 신청을 도왔다`);T(e,3);return {}}],
  v.ev<4?['하나 더 찾고 나서 내자고 한다‖check',0,'{N|이} 고개를 끄덕였습니다. 자료를 다시 비닐에 싸서 가방 안쪽에 넣었습니다.',{insight:2},()=>{delete e.seenThing;w_(o,e,n,'asked to wait','하나 더 찾고 나서 신청하자고 했다');T(e,v.ev>=3?-1:1);e.pr={k:'go',n:n+4,by:n+6};return {}}]:null,
  ['기자에게 먼저 보여 준다‖bold',0,v.T>=4?'기사가 난 날 {N}에게 전화가 왔습니다. 전에 연락이 안 되던 사람이 먼저 전화했답니다.':'기사에 {N}의 사는 동네가 나왔습니다. {N|이} 전화해서 물었습니다. “저한테 먼저 물어보셨어야죠.”',{fame:4,stress:3},()=>{delete e.seenThing;const ok=v.T>=4;w_(o,e,n,'went to the press','자료를 기자에게 먼저 보여 줬다');T(e,ok?1:-4);if(ok&&v.ev<4)v.ev++;e.fl=n+8;e.tries=(e.tries||0)+1;return {}}],
  ['이걸로는 어렵다고 말한다‖frank',0,'{N|이} 자료를 도로 챙겼습니다. “어려운 건 처음부터 알았어요.”',{stress:3},()=>{delete e.seenThing;w_(o,e,n,'said it is not enough','이 자료로는 어렵다고 말했다');T(e,-1);calm(o,e,n,14);return {}}]]))},
 won:(o,e,n)=>{const x=e.x,cr=x.k==='jail';return nm(cr?'다시 열린 재판':'뒤집힌 판결',S_(`${T_(x)}의 재판이 다시 열려 ${cr?`${EUN(x.n)} 무죄를 받았습니다`:`${x.n}의 말이 맞았다고 인정받았습니다`}. ${ways(o,e,'won',['법정 밖에서 {N|이} 나를 보고 걸음을 멈춥니다.','계단 아래에서 {N|이} 꽃다발을 어디에 둘지 몰라 하고 있습니다.','복도에 {N|이} 서 있습니다. 다들 우는데 혼자 울지 않습니다.'])} ${MEM(o,e)}`,'{N}에게 어떻게 할까요?',[
  ['미안하다고 말한다‖frank',0,'{N|이} 한참 서 있다가 말했습니다. “그 말은 받을게요.” 고맙다는 말은 하지 않았습니다.',{heart:7,stress:-6},()=>{w_(o,e,n,'apologised','재판이 바로잡힌 날 미안하다고 말했다');T(e,3);win(o,e,n);return {act:{clear:x.i}}}],
  ['먼저 다가오기를 기다린다‖care',0,'{N|이} 내 앞까지 걸어와 가방에서 비닐에 싼 종이를 꺼냈습니다. “이제 필요 없으니까 가지세요.”',{heart:6,stress:-6},()=>{w_(o,e,n,'waited there','재판이 바로잡힌 날 법정 밖에서 기다렸다');T(e,2);win(o,e,n);return {act:{clear:x.i}}}],
  ['인사만 하고 돌아간다‖ease',0,'돌아오는 길에 문자가 왔습니다. ‘왜 그냥 가셨어요.’ 답은 이튿날 보냈습니다.',{stress:-3},()=>{win(o,e,n);w_(o,e,n,'left','재판이 바로잡힌 날 인사만 하고 돌아왔다');return {act:{clear:x.i}}}]]))},
 lost:(o,e,n)=>{const v=e.v;return nm('돌아온 신청서',S_(`재판을 다시 열어 달라는 신청이 받아들여지지 않았습니다. ${ways(o,e,'lost',['새로운 증거로 보기 어렵다는 이유였습니다. {N|이} 봉투를 뜯은 채로 들고 서 있습니다.','그때도 낼 수 있던 자료라는 이유였습니다. {N|은} 전화로 그 줄만 두 번 읽었습니다.','이 자료만으로는 결론이 달라지지 않는다는 이유였습니다. {N|이} 종이를 반으로 접었다가 도로 폅니다.'])}`,'{N}에게 뭐라고 할까요?',[
  ['다시 해 보자고 한다‖goal',0,v.mv>.35?'{N|이} 봉투를 접어 넣었습니다. “저는 안 그만둬요. 원래 그럴 생각이었어요.”':'{N|이} 고개를 저었습니다. “저는 여기까지인 것 같아요.”',{heart:3},()=>{w_(o,e,n,'said go on','신청이 막힌 날 다시 해 보자고 했다');if(v.mv>.35){T(e,2);e.pr={k:'go',n:n+4,by:n+6}}else{e.want='near';calm(o,e,n,16)}return {}}],
  ['여기까지 온 걸로 됐다고 한다‖care',0,v.mv>.6?'{N|이} 말했습니다. “저한테는 안 됐어요.”':'{N|이} 처음으로 의자 등받이에 기댔습니다. 한참 아무 말도 하지 않았습니다.',{heart:3},()=>{w_(o,e,n,'said enough','신청이 막힌 날 여기까지 온 걸로 됐다고 했다');if(v.mv>.6)T(e,-3);else{T(e,1);e.want='near'}calm(o,e,n,14);return {}}],
  ['이유를 같이 읽어 본다‖check',0,'두 쪽짜리 종이를 한 줄씩 짚어 가며 읽었습니다. {N|이} 어느 줄에 밑줄을 그어야 하는지 물었습니다.',{law:3},()=>{w_(o,e,n,'read it together','신청이 막힌 이유를 같이 읽었다');T(e,2);v.found=n+6;e.shown=n+5;calm(o,e,n,8);return {}}]]))},
 news:(o,e,n)=>{const x=e.x;return nm('신문에 난 이름',S_(`신문에 ${T_(x)}이 실렸습니다. 재판이 다시 열려 ${x.k==='jail'?`${EUN(x.n)} 무죄를 받았습니다`:`${x.n}의 말이 맞았다고 인정받았습니다`}. 기사에는 {N|이} 혼자 자료를 모았다고 적혀 있습니다. ${has(o,e,'sent away')?'내가 돌려보냈던 사람입니다.':''}`,'기사를 읽고 어떻게 할까요?',[
  ['편지를 쓴다‖frank',0,'세 줄을 쓰는 데 저녁이 다 갔습니다. 답장은 오지 않았습니다. 되돌아오지도 않았습니다.',{heart:4,stress:4},()=>{w_(o,e,n,'wrote','신문을 보고 편지를 썼다');T(e,2);win(o,e,n);e.end='quiet';return {act:{clear:x.i}}}],
  ['기사를 오려 둔다‖check',0,'오린 기사를 그 사건의 기록 사본 사이에 끼웠습니다.',{insight:3,stress:3},()=>{note(o,e,n,'me',null,'kept the page',null,[e.base],'재판이 바로잡혔다는 기사를 오려 뒀다');win(o,e,n);e.end='quiet';return {act:{clear:x.i}}}],
  ['신문을 덮는다‖hide',0,'신문을 접어 폐지함에 넣었습니다. 점심때 식당에서 다들 그 기사 얘기를 했습니다.',{stress:7},()=>{win(o,e,n);e.end='quiet';return {act:{clear:x.i}}}]]))},
 stop:(o,e,n)=>nm('이제 그만하려고요',S_(`{N|이} ${ago(e,n)} 찾아왔습니다. ${NOW(e,n)} “이제 그만하려고요. 그 말씀은 드려야 할 것 같아서요.” 비닐에 쌌던 종이를 책상에 올려놓습니다.`,'{N}에게 뭐라고 할까요?',[
  ['내가 맡아 두겠다고 한다‖care',0,'{N|이} 종이를 내 쪽으로 밀었습니다. “생각나면 찾으러 올게요.”',{heart:4},()=>{w_(o,e,n,'kept the papers','그만두겠다는 사람의 자료를 맡아 뒀다');T(e,2);e.want='near';calm(o,e,n,24);return {}}],
  ['고생했다고 말한다‖ease',0,'{N|이} 웃으려다 말았습니다. 나갈 때 보니 어깨가 조금 내려가 있었습니다.',{heart:3},()=>{w_(o,e,n,'said goodbye','그만두겠다는 사람에게 고생했다고 했다');e.want='near';calm(o,e,n,24);return {}}],
  ['내가 이어서 해 보겠다고 한다‖goal',0,'{N|이} 한참 나를 보다가 전화번호를 다시 적어 줬습니다. “바뀌었거든요.”',{heart:3,stress:3},()=>{promise(o,e,n,'go','내가 이어서 알아보겠다고 했다');T(e,4);e.tries=0;return {}}]])),
 deny:(o,e,n)=>{const x=e.x,ins=inside(x,n);return nm('그럴 사람이 아니에요',S_(`${who(e,n)}${jong(e.v.nm)?'이':'가'} 찾아왔습니다. ${ways(o,e,'deny',['“다들 그 사람이 그랬다는데 저는 못 믿겠어요. 한 번만 다시 봐 주시면 안 돼요?”','사진을 하나 꺼냅니다. “이렇게 웃는 사람이에요. 잘못 안 거죠? 다시 봐 주세요.”','“본인이 안 했다고 했어요. 저한테 거짓말한 적이 없거든요. 다시 좀 봐 주세요.”'])} 나는 그 사건의 기록을 기억합니다. ${x.n}이 한 일이 맞습니다.`.replace(`${x.n}이 한`,`${I(x.n)} 한`),'{N}에게 뭐라고 할까요?',[
  ['기록에 있던 대로 말해 준다‖frank',0,'{N|이} 듣다가 창밖을 봤습니다. “저한테는 안 했다고 했거든요.” 휴지를 찾기에 통째로 밀어 줬습니다.',{heart:3,stress:4},()=>{w_(o,e,n,'told the truth','기록에 있던 대로 말해 줬다');T(e,1);e.want='near';calm(o,e,n,14);return {}}],
  ['어떤 사람이었는지 묻는다‖ask',0,`{N|이} ${x.n}과 지낸 얘기를 했습니다. 사건 얘기는 둘 다 꺼내지 않았습니다.`.replace(`${x.n}과`,WA(x.n)),{heart:4},()=>{w_(o,e,n,'heard out',`${x.n}이 어떤 사람이었는지 들었다`.replace(`${x.n}이`,I(x.n)));T(e,3);e.want='near';calm(o,e,n,14);return {}}],
  ['다시 보겠다고 한다‖ease',0,'{N}의 얼굴이 환해졌습니다. 다시 봐도 달라질 게 없다는 말은 하지 못했습니다.',{stress:5},()=>{w_(o,e,n,'gave false hope','달라질 게 없는데도 다시 보겠다고 했다');T(e,2);e.want='near';calm(o,e,n,8);e.hope=1;return {}}]]))},
 work:(o,e,n)=>{const x=e.x,v=e.v,m=v.r==='self'&&['jail','did'].includes(x.k);return nm('이력서 세 장',S_(`${who(e,n)}${jong(v.nm)?'이':'가'} ${ways(o,e,'work',['복도 탁자에서 이력서를 고쳐 쓰고 있습니다. 벌써 세 장째입니다.','찾아와 손에 쥔 구인 전단을 보여 줍니다. 전화번호 여섯 개에 줄이 그어져 있습니다.','건물 앞에서 한참 서성이다 들어왔습니다. 면접을 보고 오는 길이랍니다.'])} ${NOW(e,n)} “${m?'그 사건을 적으면 연락이 없고, 안 적으면 왜 비었냐고 물어요.':'그 사건 뒤로 일이 자꾸 끊겨요. 아는 데 있으세요?'}”`,'{N}에게 어떻게 할까요?',[
  ['아는 사람에게 전화해 준다‖bold',0,'전화 두 통 만에 한 곳에서 와 보라고 했습니다. {N|이} 주소를 손바닥에 적었습니다.',{heart:3},()=>{w_(o,e,n,'made a call','일자리를 알아봐 줬다');T(e,4);v.help=5;v.sent=1;calm(o,e,n,8);return {}}],
  [m?'있는 그대로 쓰라고 한다‖frank':'할 수 있는 일을 같이 적어 본다‖check',0,m?'{N|이} 한 줄을 적었습니다. 지우개는 가방에 넣었습니다.':'열 줄을 적고 나니 {N|이} 자기 글씨를 한참 봤습니다. “이렇게 많았나.”',{heart:2,insight:1},()=>{w_(o,e,n,'said write it as it is',m?'이력서에 있는 그대로 쓰라고 했다':'할 수 있는 일을 같이 적어 줬다');T(e,2);v.help=1.8;calm(o,e,n,8);return {}}],
  m?['그 부분은 빼도 된다고 한다‖ease',0,'{N|이} 그 줄을 지웠습니다. 종이가 조금 얇아졌습니다.',{stress:2},()=>{w_(o,e,n,'said leave it out','이력서에서 그 사건을 빼도 된다고 했다');T(e,1);v.help=2.6;e.hid=1;calm(o,e,n,8);return {}}]:null,
  ['바빠서 도와줄 수 없다고 한다‖hide',0,'돌아올 때 보니 탁자는 비어 있었습니다. 틀린 이력서 두 장이 쓰레기통에 있었습니다.',{stress:4},()=>{w_(o,e,n,'sent away','바빠서 도울 수 없다고 했다');T(e,-3);calm(o,e,n,14);return {}}]]))},
 after:(o,e,n)=>{const v=e.v,ok=v.j==='work'||v.j==='shop',call=has(o,e,'made a call'),how=call?'그때 전화해 주신 덕이에요.':e.hid?'그 사건 얘기는 아직 아무도 몰라요.':'요즘은 아침에 일어날 데가 있어서 좋아요.';return nm(ok?'첫 월급':'돌아온 이력서',S_(ok?`{N}에게서 문자가 왔습니다. ‘저 일 시작했어요. ${how}’ 월급봉투를 찍은 사진이 같이 왔습니다.`:`{N|이} ${ago(e,n)} 전화했습니다. 아직 일을 못 구했답니다. ${call?'“소개해 주신 데는 두 달 만에 문을 닫았어요.” ':''}목소리가 전보다 작습니다.`,`{N}에게 뭐라고 할까요?`,ok?[
  ['잘됐다고 답한다‖ease',0,'‘네’ 하고 답이 왔습니다. 잠시 뒤에 하나가 더 왔습니다. ‘진짜로요.’',{stress:-4},()=>{w_(o,e,n,'was glad','일을 구했다는 소식에 잘됐다고 답했다');T(e,2);e.want='near';calm(o,e,n,16);return {}}],
  ['첫 월급이니 밥은 네가 사라고 한다‖care',0,'국밥 두 그릇을 놓고 {N|이} 계산대 앞에서 지갑을 두 번 확인했습니다. 거스름돈은 주머니에 따로 넣었습니다.',{heart:4,stress:-4},()=>{w_(o,e,n,'ate with them','첫 월급 받은 날 같이 밥을 먹었다');T(e,4);e.want='near';calm(o,e,n,16);return {}}]]:[
  ['다시 알아봐 준다‖goal',0,'이번에는 다섯 곳에 전화했습니다. {N|이} 받아 적다가 볼펜이 안 나온다고 했습니다.',{heart:3,stress:2},()=>{w_(o,e,n,'made a call','일자리를 다시 알아봐 줬다');T(e,3);v.help=5;delete e.seen.after;e.n=n;calm(o,e,n,12);return {}}],
  ['밥은 먹고 다니는지 묻는다‖care',0,'{N|이} 대답을 늦게 했습니다. 그날 저녁은 같이 먹었습니다.',{heart:4},()=>{w_(o,e,n,'ate with them','일을 못 구한 날 같이 밥을 먹었다');T(e,3);e.want='near';calm(o,e,n,12);return {}}],
  ['요즘 다들 어렵다고 한다‖ease',0,'{N|이} “그렇죠” 하고 전화를 끊었습니다.',{stress:3},()=>{w_(o,e,n,'brushed off','일을 못 구했다는 말에 다들 어렵다고 했다');T(e,-2);e.want='near';calm(o,e,n,16);return {}}]]))},
 exposed:(o,e,n)=>nm('들킨 한 줄',S_(`{N}에게서 전화가 왔습니다. 이력서에 안 쓴 사건을 회사에서 알게 됐답니다. “내일부터 나오지 말래요. 빼도 된다고 하셔서 뺀 건데.”`,'{N}에게 뭐라고 할까요?',[
  ['내가 잘못 말했다고 한다‖frank',0,'{N|이} 한참 말이 없었습니다. “그래도 그렇게 말해 주시니까 덜 억울하네요.”',{heart:3,stress:5},()=>{w_(o,e,n,'admitted','빼도 된다고 한 말이 잘못이었다고 했다');T(e,2);e.v.j='none';e.v.jm=0;e.hid=0;calm(o,e,n,8);return {}}],
  ['회사에 직접 전화해 본다‖bold',0,'담당자는 사정은 알겠다고 했습니다. 일주일 뒤 {N|이} 다른 부서로 출근했습니다.',{heart:3,stress:4},()=>{w_(o,e,n,'made a call','회사에 전화해 사정을 말했다');T(e,4);e.hid=0;calm(o,e,n,12);return {}}],
  ['정한 건 본인이라고 한다‖rule',0,'{N|이} “네, 맞아요” 하고 전화를 끊었습니다. 그 번호로는 다시 전화가 오지 않았습니다.',{stress:7},()=>{w_(o,e,n,'blamed them','정한 건 본인이라고 했다');T(e,-7);e.v.j='none';e.v.jm=0;e.hid=0;calm(o,e,n,12);return {}}]])),
 vic:(o,e,n)=>{const x=e.x;return nm('같은 가게',S_(`${who(e,n)}${jong(e.v.nm)?'이':'가'} 찾아왔습니다. “그 사람이 어제 저희 동네 가게에 왔어요. 아무 일도 없었다는 얼굴로요.” ${EUN(x.n)} 그 일로 벌을 받지 않았습니다.`,'{N}에게 뭐라고 할까요?',[
  [LAW(x)?'내가 그 사람을 변호했다고 말한다‖frank':'내가 놓쳤다고 말한다‖frank',0,LAW(x)?'{N|이} 말했습니다. “알고 왔어요. 그쪽은 뭐라고 하는지 듣고 싶었어요.” 변명은 하지 않았습니다.':'{N|이} 처음으로 의자에 앉았습니다. “그 말을 하는 사람은 처음이에요.”',{heart:4,stress:6},()=>{w_(o,e,n,'admitted',LAW(x)?'내가 그 사람을 변호했다고 말했다':'내가 놓쳤다고 말했다');T(e,4);calm(o,e,n,8);return {}}],
  ['벌은 못 줘도 배상은 물을 수 있다고 한다‖check',0,'민사 재판은 따로 할 수 있다고 적어 줬습니다. {N|이} 날짜와 본 사람을 적기 시작했습니다.',{law:3},()=>{w_(o,e,n,'told of another way','배상을 묻는 재판은 따로 할 수 있다고 알려 줬다');T(e,3);e.v.ev=2;calm(o,e,n,7);return {}}],
  ['이미 끝난 재판이라고 한다‖rule',0,'{N|이} 알겠다고 했습니다. 문을 닫는 소리가 조금 컸습니다.',{stress:6},()=>{w_(o,e,n,'sent away','이미 끝난 재판이라고 했다');T(e,-5);calm(o,e,n,14);return {}}]]))},
 suit:(o,e,n)=>{const p=hash(o.seed,'suit',e.i)<.62;return nm('배상 판결',S_(p?`{N|이} 찾아왔습니다. ${EUL(e.x.n)} 상대로 낸 배상 재판에서 이겼답니다. “돈은 둘째 치고요. 그 사람이 한 일이라고 적힌 종이가 생겼어요.”`:`{N|이} 찾아왔습니다. ${EUL(e.x.n)} 상대로 낸 배상 재판에서 졌답니다. “그래도 그날 일을 다 말하긴 했어요. 그 사람 앞에서요.”`,'{N}에게 뭐라고 할까요?',[
  ['그 종이를 같이 읽는다‖care',0,p?'{N|이} 한 줄을 손가락으로 짚었습니다. 거기 피해를 입은 사람의 이름이 있었습니다.':'진 이유가 적힌 쪽은 넘기고, {N|이} 법정에서 한 말이 적힌 쪽을 읽었습니다.',{heart:5},()=>{w_(o,e,n,p?'won damages':'lost damages',p?'배상 재판에서 이긴 날 판결문을 같이 읽었다':'배상 재판에서 진 날 판결문을 같이 읽었다');T(e,3);e.want='near';calm(o,e,n,20);return {}}],
  ['수고했다고 말한다‖ease',0,'{N|이} 처음으로 물을 다 마시고 일어났습니다.',{heart:2,stress:-2},()=>{w_(o,e,n,p?'won damages':'lost damages',p?'배상 재판에서 이겼다는 소식을 들었다':'배상 재판에서 졌다는 소식을 들었다');T(e,1);e.want='near';calm(o,e,n,20);return {}}]]))},
 conf:(o,e,n)=>{const x=e.x,h=!!x.h;return nm('늦은 고백',S_(`밤늦게 ${who(e,n)}${jong(e.v.nm)?'이':'가'} 찾아와 문을 닫아도 되느냐고 묻습니다. “그때 제가 한 거 맞아요. 벌을 안 받았는데 하루도 제대로 못 잤어요.”`,'{N}에게 뭐라고 할까요?',[
  [h?'피해자 쪽에 먼저 알려야 한다고 한다‖rule':'돌려줄 것부터 돌려주라고 한다‖rule',0,'{N|이} 고개를 끄덕였습니다. 문고리를 잡고 한참 서 있다가 나갔습니다.',{law:2,stress:3},()=>{w_(o,e,n,'told to make it right',h?'피해자 쪽에 먼저 알려야 한다고 했다':'돌려줄 것부터 돌려주라고 했다');T(e,1);e.urge=1;calm(o,e,n,8);e.want='made';return {}}],
  ['왜 이제 말하는지 묻는다‖ask',0,'“그 집 앞을 지나는데 불이 켜져 있었어요.” {N|은} 그 뒤로는 아무 말도 못 했습니다.',{insight:3},()=>{w_(o,e,n,'heard out','왜 이제 말하는지 들었다');T(e,2);e.want='made';calm(o,e,n,10);return {}}],
  ['내가 들을 말이 아니라고 한다‖hide',0,'{N|이} “그렇죠” 하고 일어났습니다. 계단을 내려가는 소리가 중간에 한 번 멈췄습니다.',{stress:7},()=>{w_(o,e,n,'sent away','내가 들을 말이 아니라고 했다');T(e,-4);calm(o,e,n,18);return {}}]]))},
 sorry:(o,e,n)=>{const x=e.x;return nm('부치지 못한 편지',S_(`${who(e,n)}${jong(e.v.nm)?'이':'가'} 편지 한 통을 들고 찾아왔습니다. 벌은 다 받았답니다. “${x.h==='d'?'그 집 가족한테':'그 사람한테'} 사과하고 싶은데 주소를 몰라요. 대신 전해 주시면 안 돼요?”`,'편지를 어떻게 할까요?',[
  ['받을 사람에게 먼저 물어봐야 한다고 한다‖rule',0,hash(o.seed,'sry',e.i)<.4?'한 달 뒤 상대가 읽어 보겠다고 했습니다. 답장은 없었지만 편지를 돌려보내지도 않았습니다.':'상대는 받지 않겠다고 했습니다. {N|이} 편지를 도로 넣으며 말했습니다. “그럴 만하죠.”',{law:2,heart:2},()=>{w_(o,e,n,'asked first','사과 편지를 받겠느냐고 상대에게 먼저 물었다');T(e,3);e.want='near';calm(o,e,n,14);return {}}],
  ['그냥 전해 준다‖bold',0,'이튿날 상대가 전화했습니다. “제 주소를 왜 그 사람이 알아요?” 주소는 알려 주지 않았다고 말해도 소용없었습니다.',{stress:8,fame:-2},()=>{w_(o,e,n,'passed it on','묻지 않고 사과 편지를 전했다');T(e,1);e.want='near';calm(o,e,n,14);return {}}],
  ['보내지 않는 게 낫다고 한다‖frank',0,'{N|이} 편지를 내려다봤습니다. “그럼 이건 제가 갖고 있을게요.”',{heart:2,stress:1},()=>{w_(o,e,n,'said do not send','사과 편지를 보내지 않는 게 낫다고 했다');T(e,1);e.want='near';calm(o,e,n,14);return {}}]]))},
 owed:(o,e,n)=>nm('이기고도 못 받은 돈',S_(`${who(e,n)}${jong(e.v.nm)?'이':'가'} 판결문을 들고 찾아왔습니다. “이겼는데 돈은 한 푼도 못 받았어요. 상대는 차를 새로 샀던데요.”`,'{N}에게 뭐라고 할까요?',[
  ['돈을 받아 내는 순서를 적어 준다‖check',0,hash(o.seed,'owd',e.i)<.6?'석 달 뒤 {N|이} 전화했습니다. 다는 아니지만 절반은 받았답니다.':'석 달 뒤 {N|이} 전화했습니다. 순서대로 다 했는데 상대 이름으로 된 게 하나도 없답니다.',{law:3},()=>{const y=hash(o.seed,'owd',e.i)<.6;w_(o,e,n,'showed the way',y?'돈 받는 순서를 적어 줬고 절반은 받았다고 들었다':'돈 받는 순서를 적어 줬지만 받지 못했다고 들었다');T(e,3);e.want='near';calm(o,e,n,16);return {}}],
  ['판결은 판결일 뿐이라고 한다‖frank',0,'{N|이} 판결문을 접었습니다. “그럼 저는 뭘 이긴 거예요?” 바로 대답하지 못했습니다.',{stress:4,insight:2},()=>{w_(o,e,n,'told it straight','판결만으로 돈이 나오지는 않는다고 말했다');T(e,-1);e.want='near';calm(o,e,n,18);return {}}],
  ['상대에게 한 번 연락해 본다‖bold',0,'상대는 “왜 그쪽이 전화하세요?”라고 물었습니다. 그 말이 맞아서 먼저 끊었습니다.',{stress:5,fame:-2},()=>{w_(o,e,n,'overstepped','돈을 안 준 상대에게 직접 전화했다');T(e,2);e.want='near';calm(o,e,n,18);return {}}]])),
 /* what became of a confession is their doing; what I said that night is only part of it */
 made:(o,e,n)=>{const ok=hash(o.seed,'made',e.i)<(e.urge?.62:.4),h=!!e.x.h;return nm(ok?'말하고 온 사람':'말하지 못한 사람',S_(ok?`{N|이} ${ago(e,n)} 찾아왔습니다. ${h?'피해자 쪽을 만나 자기가 했다고 말하고 왔답니다.':'가져간 것을 돌려주고 왔답니다.'} “문 앞에서 한 시간을 서 있었어요. 용서는 안 해 주셨어요.”`:`{N|이} ${ago(e,n)} 전화했습니다. 아직 아무 말도 못 했답니다. “두 번 갔는데 두 번 다 그냥 왔어요.”`,'{N}에게 뭐라고 할까요?',ok?[
  ['그 말을 하러 간 건 잘했다고 한다‖care',0,'{N|이} 고개를 숙였습니다. “잘한 건 아니죠. 늦었는데.”',{heart:4},()=>{w_(o,e,n,'told them','자기가 했다고 말하고 왔다는 얘기를 들었다');T(e,2);e.want='near';calm(o,e,n,24);return {}}],
  ['앞으로 갚을 일이 남았다고 한다‖rule',0,'{N|이} 종이를 꺼내 순서를 적었습니다. 첫 줄은 이미 지워져 있었습니다.',{law:2},()=>{w_(o,e,n,'told them','앞으로 갚을 일이 남았다고 했다');T(e,1);e.want='near';calm(o,e,n,24);return {}}]]:[
  ['세 번째는 언제 갈 건지 묻는다‖ask',0,'{N|이} 한참 있다가 날짜를 말했습니다. 그날 정말 갔는지는 듣지 못했습니다.',{heart:2,stress:2},()=>{w_(o,e,n,'asked when','언제 말하러 갈 건지 물었다');T(e,1);e.want='near';calm(o,e,n,24);return {}}],
  ['그건 내가 정해 줄 수 없다고 한다‖frank',0,'{N|이} “네, 제가 해야죠” 하고 끊었습니다.',{stress:2},()=>{w_(o,e,n,'left it to them','말하러 갈지는 스스로 정하라고 했다');e.want='near';calm(o,e,n,24);return {}}]]))},
 hope:(o,e,n)=>nm('다시 본 기록',S_(`{N|이} ${ago(e,n)} 전화했습니다. 다시 보겠다고 한 내 말을 믿고 기다렸답니다. “어떻게 됐어요?” 기록은 그대로입니다.`,'{N}에게 뭐라고 할까요?',[
  ['다시 봐도 같았다고 한다‖frank',0,'{N|이} 한참 뒤에 말했습니다. “그때 바로 말해 주시지 그랬어요.”',{heart:2,stress:5},()=>{e.hope=0;w_(o,e,n,'owned up','다시 봐도 같았다고 말했다');T(e,-1);calm(o,e,n,18);return {}}],
  ['아직 보는 중이라고 한다‖hide',0,'{N|이} 고맙다고 했습니다. 그 뒤로는 전화가 와도 받기 어려웠습니다.',{stress:8},()=>{e.hope=0;w_(o,e,n,'lied','아직 보는 중이라고 거짓말했다');T(e,-3);calm(o,e,n,24);return {}}]])),
 thanks:(o,e,n)=>nm('불 켜진 창문',S_(`${e.last!=null?`{N|이} ${ago(e,n)}`:`${who(e,n)}${jong(e.v.nm)?'이':'가'}`} 귤 한 봉지를 들고 왔습니다. ${NOW(e,n)} “고맙다는 말은 아니고요. 지나가는데 불이 켜져 있어서요.”`,'{N}에게 어떻게 할까요?',[
  ['앉아서 같이 까먹는다‖care',0,'사건 얘기는 한 번도 나오지 않았습니다. 봉지가 비었을 때 {N|이} 껍질까지 챙겨 갔습니다.',{heart:3,stress:-6},()=>{w_(o,e,n,'sat together','귤을 같이 까먹었다');T(e,4);e.want='near';calm(o,e,n,18);return {}}],
  ['귤은 받을 수 없다고 한다‖rule',0,'“그럼 여기서 먹고 갈게요.” {N|이} 의자에 앉아 혼자 여섯 개를 먹었습니다.',{law:1,stress:-2},()=>{w_(o,e,n,'did not take it','귤은 받을 수 없다고 했다');T(e,1);e.want='near';calm(o,e,n,20);return {}}],
  ['요즘 어떻게 지내는지 묻는다‖ask',0,'{N|이} 잠깐 생각하더니 말했습니다. “잠은 자요.” 그게 제일 좋은 소식이라고 했습니다.',{heart:3},()=>{w_(o,e,n,'heard out','요즘 어떻게 지내는지 들었다');T(e,3);e.want='near';calm(o,e,n,18);return {}}]])),
 shop:(o,e,n)=>nm('개업한 날',S_(`{N|이} ${ago(e,n)} 연락했습니다. 작은 가게를 열었답니다. ${MEM(o,e)} ‘바쁘시면 안 오셔도 돼요. 그냥 알려 드리고 싶었어요.’`,'가게에 갈까요?',[
  ['시간을 내서 다녀온다‖care',0,'첫 손님이 셋이었는데 내가 네 번째였습니다. {N|이} 돈을 받지 않으려고 해서 계산대에 두고 나왔습니다.',{heart:5,stress:-6},()=>{w_(o,e,n,'visited the shop','가게를 연 날 찾아갔다');T(e,4);calm(o,e,n,18);return {}},1],
  ['꽃을 보낸다‖ease',0,'리본에 뭐라고 쓸지 몰라 이름만 적었습니다. {N|이} 꽃 사진을 보내왔습니다. 리본은 안쪽으로 접혀 있었습니다.',{stress:-2},()=>{w_(o,e,n,'sent flowers','가게를 연 날 꽃을 보냈다');T(e,1);calm(o,e,n,20);return {}}],
  ['축하한다고 답한다‖frank',0,'‘고맙습니다’ 하고 답이 왔습니다. 가게 이름은 끝내 묻지 못했습니다.',{},()=>{w_(o,e,n,'wrote back','가게를 열었다는 소식에 축하한다고 답했다');calm(o,e,n,22);return {}}]])),
 shut:(o,e,n)=>nm('불 꺼진 가게',S_(`{N}의 가게 앞을 지나다 문이 닫힌 걸 봤습니다. 유리에 ‘그동안 고마웠습니다’라고 붙어 있습니다.`,'{N}에게 연락할까요?',[
  ['전화를 건다‖bold',0,'신호가 열 번 울리고 {N|이} 받았습니다. “보셨구나.” 그 말만 하고 한참 숨소리만 들렸습니다.',{heart:4,stress:2},()=>{w_(o,e,n,'called them','가게가 닫힌 걸 보고 전화했다');T(e,4);e.v.help=2;e.want='work';calm(o,e,n,8);return {}}],
  ['먼저 연락 오기를 기다린다‖ease',0,'그 앞을 지날 때마다 종이가 조금씩 바랬습니다.',{stress:2},()=>{note(o,e,n,'me',null,'saw it shut',null,[e.base],'가게가 닫힌 걸 봤지만 연락하지 않았다');calm(o,e,n,24);return {}}]])),
 ill:(o,e,n)=>nm('병원에서 온 전화',S_(`모르는 번호로 전화가 왔습니다. {N|이} 병원에 있답니다. ${e.v.r==='self'?'연락할 사람 칸에':'가족이 연락할 사람을 묻자'} 내 이름을 적었답니다.`,'병원에 갈까요?',[
  ['바로 간다‖care',0,'{N|이} 멋쩍게 웃었습니다. “적을 이름이 생각이 안 나서요.” 의자를 당겨 앉았더니 물부터 권했습니다.',{heart:6,stress:3},()=>{w_(o,e,n,'went to the hospital','병원에 있다는 전화를 받고 바로 갔다');T(e,5);calm(o,e,n,16);return {}},1],
  ['전화로 안부를 묻는다‖ask',0,'{N|이} 괜찮다고 했습니다. 옆에서 누가 식판을 치우는 소리가 났습니다.',{heart:2,stress:2},()=>{w_(o,e,n,'phoned the hospital','병원에 있는 사람에게 전화했다');T(e,1);calm(o,e,n,18);return {}}],
  ['내가 갈 자리가 아니라고 한다‖rule',0,'간호사가 알겠다고 했습니다. 그 칸은 비워 두겠다고 했습니다.',{stress:6},()=>{w_(o,e,n,'did not go','병원에서 온 전화를 거절했다');T(e,-6);calm(o,e,n,24);return {}}]])),
 grown:(o,e,n)=>{const v=e.v,x=e.x,law=v.T>=5;return nm('다 자란 아이',S_(`{N|이} ${ago(e,n)} 찾아왔습니다. ${did(x)} ${T_(x)}에 나온 ${x.n}의 자녀입니다. 이제 나만큼 큽니다. ${MEM(o,e)} “${law?'저도 이 일을 해 볼까 하는데요.':'뭘 하고 살지 모르겠어요.'}”`,'{N}에게 뭐라고 할까요?',[
  [law?'힘든 일이라고 말해 준다‖frank':'하고 싶은 것부터 말해 보라고 한다‖ask',0,law?'{N|이} 웃었습니다. “그건 보면 알아요.” 원서는 이미 가방에 있었습니다.':'{N|이} 세 가지를 말하고 두 가지를 스스로 지웠습니다. 남은 하나는 말해 주지 않았습니다.',{heart:4},()=>{w_(o,e,n,'talked it over','앞으로 뭘 할지 얘기를 나눴다');T(e,3);e.path=law?'law':'own';calm(o,e,n,40);return {}}],
  ['네 마음대로 하라고 한다‖ease',0,'{N|이} “다들 그렇게 말해요”라고 했습니다. 버스가 올 때까지 같이 서 있었습니다.',{heart:1},()=>{w_(o,e,n,'left it to them','앞으로 뭘 할지는 마음대로 하라고 했다');e.path='own';calm(o,e,n,40);return {}}]]))},
 soup:(o,e,n)=>nm('거꾸로 온 사람',S_(`${ways(o,e,'soup',['야근하는데 {N|이} 보온병을 들고 왔습니다.','늦은 저녁 {N|이} 국이 든 통을 들고 문 앞에 서 있습니다.'])} ${MEM(o,e)} ${ways(o,e,'soup',['“얼굴이 안 좋으시다고 들었어요. 저는 그 얼굴 알아요.”','“불이 며칠째 안 꺼지더라고요.”'])}`,'{N}에게 어떻게 할까요?',[
  ['앉아서 받아 먹는다‖ease',0,'국이 뜨거워서 한참 걸렸습니다. {N|이} 다 먹을 때까지 아무것도 묻지 않았습니다.',{stress:-16,heart:3},()=>{w_(o,e,n,'was looked after','힘든 날 {N}이 가져온 국을 먹었다'.replace('{N}이',I(e.v.nm)));T(e,2);calm(o,e,n,26);return {}}],
  ['괜찮다고 돌려보낸다‖hide',0,'{N|이} 국을 책상에 두고 갔습니다. “저도 맨날 괜찮다고 했어요.”',{stress:-5},()=>{w_(o,e,n,'said I was fine','힘든 날 괜찮다고 했다');calm(o,e,n,28);return {}}]])),
 hire:(o,e,n)=>{const b=o.E.find(z=>z.i===e.other),B=b?.v.nm||'그 사람';return nm('사람을 구합니다',S_(`{N|이} ${ago(e,n)} 전화했습니다. 가게에 사람이 모자란답니다. ${B}이 일을 찾고 있다는 게 떠올랐습니다. 둘은 서로 모릅니다. ${b?`${EUN(B)} ${T_(b.x)}에서 만난 사람입니다.`:''}`.replace(`${B}이 일을`,`${I(B)} 일을`),'어떻게 할까요?',[
  [`${B}에게 먼저 물어본다‖ask`,0,`${B}에게 물으니 해 보겠다고 했습니다. 한 달 뒤 가게에 가니 둘이 같은 앞치마를 두르고 있었습니다.`,{heart:5,stress:-4},()=>{w_(o,e,n,'brought together',`가게에 ${EUL(B)} 소개했다`);T(e,2);if(b){b.v.j='work';b.v.jm=0;b.v.got=n;note(o,b,n,'me',b.w.who,'brought together',null,[b.base],`${e.v.nm}의 가게에 소개해 줬다`);T(b,3);b.last=n}calm(o,e,n,20);return {}}],
  ['둘의 사정을 다 말하고 고르게 한다‖frank',0,`{N|이} 듣고 말했습니다. “그분이 그 얘기를 남이 하는 걸 알아요?” ${B}에게는 끝내 말하지 못했습니다.`,{stress:4,insight:2},()=>{w_(o,e,n,'told too much',`${B}의 사정을 허락 없이 말했다`);T(e,-1);calm(o,e,n,20);return {}}],
  ['아는 사람이 없다고 한다‖hide',0,'{N|이} 전단을 붙이겠다고 했습니다.',{stress:2},()=>{w_(o,e,n,'kept it to myself','아는 사람이 없다고 했다');calm(o,e,n,20);return {}}]]))},
 year:(o,e,n)=>nm('손으로 쓴 안부',S_(`{N}에게서 ${ways(o,e,'year',['엽서가 왔습니다.','짧은 편지가 왔습니다. 봉투에 우표가 두 장 붙어 있습니다.','사진 한 장이 왔습니다. 뒷면에 글씨가 있습니다.','새해 인사가 왔습니다. 손으로 쓴 글씨입니다.'])} ${MEM(o,e)} ‘${({shop:'저는 작은 가게를 해요.',work:'저는 요즘도 출근해요.',none:'저는 아직 일을 찾고 있어요.',study:'저는 학교에 다녀요.'})[e.v.j]||'저는 잘 있어요.'} 가끔 그때 생각이 나서요.’`,'답장을 쓸까요?',[
  ['그때 일을 나도 기억한다고 쓴다‖frank',0,'부치고 나서 보니 우표를 거꾸로 붙였습니다.',{heart:4,stress:-2},()=>{w_(o,e,n,'wrote back','그때 일을 나도 기억한다고 답장했다');T(e,2);calm(o,e,n,24);return {}}],
  ['잘 지내라고만 쓴다‖ease',0,'한 줄을 쓰고 나니 자리가 많이 남았습니다. 날짜를 크게 적었습니다.',{stress:-2},()=>{w_(o,e,n,'wrote back','잘 지내라고 답장했다');calm(o,e,n,26);return {}}],
  ['책상에 세워 둔다‖hide',0,'답장은 쓰지 않았습니다. 다음 해까지 거기 서 있었습니다.',{},()=>{note(o,e,n,'me',null,'kept the card',null,[e.base],'받은 안부를 책상에 세워 뒀다');e.last=n;calm(o,e,n,30);return {}}]])),
 old:(o,e,n)=>nm('오래 안 사람',S_(`{N|이} ${ago(e,n)} 찾아왔습니다. ${NOW(e,n)} 처음 만난 게 ${yearOf(e.n)}년이니 벌써 ${yearOf(n)-yearOf(e.n)}년입니다. ${ways(o,e,'old',['“그냥 왔어요. 이제 그래도 되죠?”','“근처에 볼일이 있었어요.” 볼일이 뭔지는 말하지 않습니다.','“얼굴 보러 왔어요. 우리 둘 다 늙었네요.”'])}`,'{N}에게 어떻게 할까요?',[
  ['그럼 밥이나 먹자고 한다‖care',0,'둘 다 메뉴를 고르지 못해 주인이 정해 줬습니다. 헤어질 때 {N|이} 먼저 손을 내밀었습니다.',{heart:4,stress:-8},()=>{w_(o,e,n,'ate with them','이유 없이 찾아온 날 같이 밥을 먹었다');T(e,2);calm(o,e,n,36);return {}}],
  ['오늘은 바쁘다고 한다‖frank',0,'{N|이} “그래도 되니까 다음에 또 올게요”라고 했습니다.',{stress:1},()=>{w_(o,e,n,'put it off','찾아온 날 바쁘다고 했다');T(e,-1);calm(o,e,n,40);return {}}]]))
};
const win=(o,e,n)=>{e.fixed=1;e.wonAt=n;note(o,e,n,null,e.w.who,'cleared',null,[e.base],e.x.k==='jail'?`${I(e.x.n)} 다시 열린 재판에서 무죄를 받았다`:`다시 열린 재판에서 ${e.x.n}의 말이 맞았다고 인정받았다`);e.want='near';calm(o,e,n,16)};
/* ---- the last sentence: only what I know, and that I do not know the rest */
function close(o,e){const x=e.x,v=e.v,h=a=>has(o,e,a),K=L.known(o,e),N=v.nm,A=v.r==='self'?EUN(N):v.r==='vic'?`‘${x.t}’ 일로 만난 ${EUN(N)}`:`${x.n}의 ${REL[v.r]} ${EUN(N)}`;if(K.length<2)return '';const last=K.at(-1),y=yearOf(last.n),met=K.length-1;
 if(h('cleared'))return h('went')&&h('helped file')?`${A} 나와 함께 모은 자료로 재판을 바로잡았다.`:h('helped file')?`${A} 재판을 바로잡았다. 신청서는 같이 썼다.`:`${A} 나 없이 재판을 바로잡았다.`;
 if(h('broke it')&&!h('owned up'))return `${N}에게 한 약속은 끝내 지키지 못했다.`;
 if(h('went to the hospital'))return `${A} 병원에서 내 이름을 적은 사람이다.`;
 if(h('visited the shop'))return `${A} 가게를 열던 날 나를 네 번째 손님으로 맞았다.`;
 if(h('helped file'))return `${N}의 신청은 받아들여지지 않았다. 다툼은 아직 끝나지 않았다.`;
 if(e.path&&v.T>=2)return e.path==='law'?`${A} 이 일을 해 보겠다고 했다.`:`${A} 자기 길을 찾아 나섰다.`;
 if(met===1&&h('sent away'))return `${A} ${y}년에 한 번 찾아왔고 나는 돌려보냈다. 그 뒤는 모른다.`;
 return e.end||v.T<=0?`${A} ${y}년에 마지막으로 소식을 들었다. 그 뒤는 모른다.`:`${A} ${yearOf(e.n)}년부터 ${met}번 나를 찾았다.`}
L.add('case',{step,SC,seek,close,name:e=>e.v.nm});
const api={SC,step,seek,begin,month,reason,close,face,who,did};if(NODE){module.exports=api;return}
/* ================= the life on the screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kept=()=>root.VerdictAgain?.list?.()||[];
/* every ended case of mine that may still have something in it (again.js). m is counted there from the first day of the calendar */
const BASE=L.ym(2012,3),list=()=>kept().filter(x=>!x.dead&&!x.sx&&!root.VerdictAgain.sexual(x.t)&&x.x!==2&&x.n&&!(x.p&&NPC[x.p]?.alive===false)&&!(S.echoes||[]).some(q=>!q.done&&q.caseId===x.id)).map(x=>({i:x.i,k:x.k,n:x.n,t:x.t,m:BASE+x.m,o:x.o>9000?99999:BASE+(x.o||0),j:x.j||'judge',b:x.b||'',h:x.h||'',p:x.p||'',f:x.f||'',age:Number(NPC[x.p]?.age)||34+x.i*7%22}));
const card=(e,n)=>{const v=e.v,x=e.x;return {html:v.r==='self'&&x.p&&NPC[x.p]?avatar(x.p):`<img src="./art/people/${face(e,n)}.webp" alt="">`,n:v.nm,r:v.r==='self'?`‘${x.t}’`:v.r==='vic'?`‘${x.t}’ 피해자의 가족`:`${x.n}의 ${REL[v.r]}`}};
root.VerdictOpenCase={...api,list,card,fixed:i=>kept().find(x=>x.i===i)?.x===2,apply:a=>{if(a.clear){const x=kept().find(x=>x.i===a.clear);if(x&&x.x!==2)root.VerdictAgain.clear(x)}}};
})(typeof window!=='undefined'?window:globalThis);
