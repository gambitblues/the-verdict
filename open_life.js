/* THE VERDICT v1.4 — 선택으로 이어지는 인생 (docs/OPEN_LIFE_DEV_SPEC.md; planner: "그런 갈래를 미리 각본을 쓰지 말고 선택하는 거에 따라 열린 결말").
 * No long story is dealt out at the start of a life. People have a home, a job, a purse and a character of their own; time passes for them whether or not I am looking; when one of them has a reason to
 * come to me, they come, and what I do is written down once. Everything later rests on what is written: a debt that was paid opens no lawsuit, a word that was never said is never quoted, a life in
 * which nothing of the kind happened is a whole life.
 *  F  facts   {i id, n month, by, to, a act, v value, c [causes], k 1 if I know it, kn since when if later, x the sentence I know it by}
 *  M  who knows a fact and how   {p person, f fact, h own · told · guess, n}
 *  E  events  {i, s source loan · firm, w {role: person}, st state, c [facts it rests on], nx next look, sc the scene that waits for me, end why it is over}
 *  A  what has been applied, once: "event:state:choice"
 *  P  the people themselves (home, job, purse, keeps a word, speaks up). B  the firm of an older student
 * The world moves only in tick(), called when a month, a page of the school calendar or a term turns — never by drawing a page. Every roll is a hash of the life's seed, the event and the month, so
 * the same choices from the same save give the same life. n is a month counted from the year 0 (phone.js ym).
 * Pure rules first (tests/open-life.test.cjs). Saved in S.turn.ol; S.turn.ov = 2 marks a life of this kind. Lives begun before keep their long story (saga.js). */
(root=>{'use strict';
const NODE=typeof module!=='undefined'&&module.exports;
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const ym=(y,m)=>y*12+m-1,yearOf=n=>Math.floor(n/12),monOf=n=>n%12+1,when=n=>`${yearOf(n)}년 ${monOf(n)}월`,UNI=ym(2005,3),cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const jong=w=>{const c=String(w).slice(-1).charCodeAt(0)-0xAC00;return c>=0&&c<11172&&c%28>0},J={이:['이','가'],은:['은','는'],을:['을','를'],과:['과','와'],이라:['이라','라'],으로:['으로','로']};
/* {N} the friend, {N|이} with its particle · {S} the older student · {V} money */
const say=(s,o)=>String(s).replace(/\{([A-Z])(?:\|([^}]+))?\}/g,(_,k,p)=>{const w=String(o[k]??'');return w+(p?J[p][jong(w)?0:1]:'')});
const won=v=>v>=10000?`${Math.floor(v/10000)}억${v%10000?` ${(v%10000).toLocaleString()}만`:''} 원`:`${Math.round(v).toLocaleString()}만 원`;
const blank=(seed,n)=>({v:1,seed,at:n,n:0,F:[],M:[],E:[],A:{},P:{},cool:0});
/* ---- what is written down */
const fact=(o,n,by,to,a,v,c,x)=>{const f={i:++o.n,n,by,to,a,...(v!=null?{v}:{}),...(c?.length?{c}:{}),...(x?{k:1,x}:{})};o.F.push(f);const own=new Set([by,to].filter(Boolean));for(const p of own)o.M.push({p,f:f.i,h:'own',n});return f.i};
const learn=(o,f,n,x,h='told')=>{const y=o.F.find(z=>z.i===f);if(!y||y.k)return;y.k=1;y.x=x;y.kn=n;o.M.push({p:'me',f,h,n})};
const known=(o,e)=>o.F.filter(f=>f.k&&(!e||e.c.includes(f.i))).sort((a,b)=>(a.kn||a.n)-(b.kn||b.n)||a.i-b.i),has=(o,e,a)=>o.F.some(f=>e.c.includes(f.i)&&f.a===a);
const note=(o,e,...f)=>{const i=fact(o,...f);e.c.push(i);return i};
/* ================= the people ================= */
const stage=n=>n<UNI?'h':n<ym(2012,3)?'u':'w';
function person(o,id){return o.P[id]??=(()=>{const r=k=>hash(o.seed,k,id),h=r('home')<.36?0:r('home')<.84?1:2;return {h,j:'school',w:Math.round([-3+r('w')*8,6+r('w')*12,22+r('w')*30][h]),cr:+(.2+.8*r('cr')).toFixed(2),op:+r('op').toFixed(2),jm:0}})()}
/* what comes in and goes out in a month, by work and home (만원) */
const NET={school:[-.4,1,2.5],uni:[-1.2,.8,3],work:[9,11,14],none:[-7,-4,-1]};
const COST={h:[12,30],u:[40,120],w:[250,1500]};
function live(o,id,n){const p=person(o,id),r=k=>hash(o.seed,k,id,n);p.jm++;p.w=cap(p.w+NET[p.j][p.h]*(.5+r('net')),-40,p.j==='work'?6000:300);
 if(n===UNI&&p.j==='school'){p.j=r('go')<[.45,.62,.8][p.h]?'uni':r('go2')<.75?'work':'none';p.jm=0}
 else if(p.j==='uni'&&p.jm>=48||p.j==='school'&&n>UNI){p.j=r('job')<.78?'work':'none';p.jm=0}
 else if(p.j==='work'&&r('out')<.008){p.j='none';p.jm=0;p.lost=n}
 else if(p.j==='none'&&r('in')<.1){p.j='work';p.jm=0}
 /* something that cannot wait: the home, a sickness, a room */
 const s=stage(n);if(r('sh')<(s==='h'?[.2,.05,.01]:[.02,.011,.006])[p.h]){const c=COST[s],v=Math.round(c[0]+(c[1]-c[0])*r('c'));p.w-=v;p.sh={k:['home','sick','rent'][Math.floor(r('k')*3)],n,v}}}
/* ================= a friend in need ================= */
const SUM={h:[10,15,20],u:[30,50,80],w:[200,500,1000,2000]};
const WHY={h:{home:'아버지 다니던 공장이 문을 닫아서 급식비가 석 달 밀렸답니다.',sick:'할머니가 입원해서 병원비를 보태야 한답니다.',rent:'집세가 밀려서 이번 주까지 내야 한답니다.'},u:{home:'집에서 보내 주던 생활비가 끊겼답니다.',sick:'동생이 다쳐서 수술비를 보태야 한답니다.',rent:'방세가 두 달 밀려 방을 빼라는 말을 들었답니다.'},w:{home:'부모님 가게가 넘어가게 생겼답니다.',sick:'수술을 받아야 하는데 보험이 안 된답니다.',rent:'전세금을 못 돌려받아 새집 계약금이 모자란답니다.'}};
const NOW=(p,n)=>p.j==='none'?(p.lost?'다니던 데가 문을 닫았답니다.':'아직 일자리를 못 구했답니다.'):p.sh&&n-p.sh.n<=4?WHY[stage(n)][p.sh.k]:p.j==='uni'?'등록금을 내고 나니 남은 게 없답니다.':'이번 달 카드값을 내고 나니 남은 게 없답니다.';
const open_=(o,s)=>o.E.filter(e=>e.s===s&&!e.end);
/* env: {met: {id: how close}, name: id → name, mom: is she there, stage, won: what I have} */
function seekLoan(o,n,env,win=2){if(o.cool>n||open_(o,'loan').some(e=>e.st==='ask'))return;const s=stage(n),min=s==='h'?8:s==='u'?15:30;
 const L=Object.entries(env.met).filter(([id,v])=>v>=min&&!open_(o,'loan').some(e=>e.w.who===id)).map(([id])=>id).filter(id=>{const p=person(o,id),last=o.E.filter(e=>e.s==='loan'&&e.w.who===id).at(-1);return p.w<0&&(p.sh&&n-p.sh.n<=win||p.j==='none'&&p.jm>=3)&&(!last||n-last.n>=36&&!/refused|order/.test(last.end||''))});
 const id=L.sort((a,b)=>hash(o.seed,'who',n,a)-hash(o.seed,'who',n,b))[0];if(!id||hash(o.seed,'ask',id,n)>.35+person(o,id).op*.5)return;
 const p=person(o,id),amt=SUM[s][Math.floor(hash(o.seed,'amt',id,n)*SUM[s].length)],due=n+(s==='h'?7:s==='u'?6:12),k=p.sh&&n-p.sh.n<=win?p.sh.k:'job',e={i:++o.n,s:'loan',w:{who:id},st:'ask',n,c:[],amt,due,k,sc:'ask'};o.E.push(e);
 note(o,e,n,id,'me','asked',amt,[],`${env.name(id)}에게서 ${won(amt)}만 빌려줄 수 있느냐는 문자를 받았다`);if(s!=='h')o.cool=n+(s==='u'?12:24)}
function stepLoan(o,e,n,env){const id=e.w.who,p=person(o,id),r=k=>hash(o.seed,k,e.i,n),N=env.name(id);if(e.sc)return;if(e.st==='leak'){e.sc='leak';return}
 if(e.st==='owe'){
  if(e.part){const v=Math.min(e.part,e.left);if(p.w>=v||p.j==='work'){p.w-=v;e.left-=v;e.miss=0;e.cnt=(e.cnt||0)+1;e.last=v;e.pay=(e.pay||0)+v;(o.pay??=[]).push([e.i+':in:'+n,v]);if(e.left<=0){note(o,e,n,id,'me','repaid',e.amt,[e.lent],`${N}${jong(N)?'이':'가'} 나눠 갚던 ${won(e.amt)}을 다 갚았다`);e.sc='paid'}}else if(++e.miss>=6){note(o,e,n,id,'me','stopped paying',e.left,[e.lent],e.cnt?`나눠 갚던 돈이 ${e.cnt}번 만에 끊겼다. ${won(e.left)}이 남았다`:`나눠 갚기로 한 돈이 여섯 달째 오지 않았다`);e.st='cut';e.nx=n+6;delete e.part}return}
  if(p.w>=e.left*1.6&&n>=e.n+2&&(n>=e.due-1||r('early')<.12)&&(p.cr>.3||e.will)){e.sc='paid';return}
  if(n<e.due-1)return;
  if(p.w>=e.left&&(p.cr>.3||e.will)){e.sc='paid';return}
  if(n<e.due&&p.op>.45&&(e.wait||0)<3){e.sc='delay';return}
  if(n>e.due){e.sc='silent'}
  return}
 if(e.st==='cut'){
  if(e.left>=200&&!e.asked&&n>=e.nx&&env.stage==='w'){e.asked=1;e.sc='claim';return}
  if(p.w>=e.left*2&&p.cr>.5&&env.reach(id)&&r('back')<.03){e.sc='back';return}
  return}
 if(e.st==='order'){if(p.j==='work'&&n>=e.nx){const v=Math.min(Math.max(10,Math.round(e.oamt/12)),e.left);p.w-=v;e.left-=v;(o.pay??=[]).push([e.i+':or:'+n,v]);if(e.left<=0){note(o,e,n,id,'me','collected',e.oamt,[e.lent],`법원 명령으로 ${N}의 월급에서 ${won(e.oamt)}을 받았다`);e.end='collected'}}else if(n-e.nx>36){e.end='order';note(o,e,n,'me',null,'unpaid',e.left,[e.lent],`${N}에게 받을 재산이 없어 ${won(e.left)}은 돌려받지 못했다`)}}}
const lines=(o,e)=>known(o,e).map(f=>[f.kn||f.n,f.x]);
/* each scene: {n title, t what is seen, q, o:[[label‖kind, cost, result, effects, what it does]]} — built from how things stand, never from what is to come */
const LOAN={
 ask:(o,e,n,env)=>{const p=person(o,e.w.who),s=stage(n),V=won(e.amt),dm=when(e.due),hs=s==='h',why=e.k==='job'?'다니던 데를 그만두고 새 일을 못 구했답니다.':WHY[s][e.k];
  return {n:'친구의 부탁',t:`{N}에게서 문자가 왔습니다. ${why} ‘${V}만 빌려줄 수 있을까? ${yearOf(e.due)===yearOf(n)?monOf(e.due)+'월':dm}까지 갚을게.’`,q:'{N}에게 어떻게 할까요?',o:[
   ['빌려준다‖care',e.amt,hs?`지갑에 있던 돈을 세어 건넸습니다. {N|이} 공책 귀퉁이에 ‘${V}, ${monOf(e.due)}월’이라고 쓰고 찢어서 줬습니다.`:`계좌로 ${V}을 보냈습니다. 바로 답이 왔습니다. ‘${dm}. 꼭 지킬게.’`,{heart:3},()=>{e.st='owe';e.left=e.amt;p.w+=e.amt;e.lent=note(o,e,n,'me',e.w.who,'lent',e.amt,[e.c[0]],`${V}을 빌려줬다. ${dm}까지 받기로 했다`);return {tr:4}}],
   ['미안, 지금은 어려워‖frank',0,'{N}에게서 금방 답이 왔습니다. ‘아니야, 괜찮아. 답해 줘서 고마워.’ 그날 돈 얘기는 거기서 끝났습니다.',{stress:2},()=>{e.end='refused';note(o,e,n,'me',e.w.who,'refused',e.amt,[e.c[0]],'돈을 빌려주기 어렵다고 답했다');away(o,e,n);return {tr:-1}}],
   hs&&env.mom?['엄마에게 얘기한다‖ask',0,p.op>=.4?'그날 저녁 엄마가 {N|을} 불러 밥을 먹였습니다. 이튿날 {N}의 집 앞에 쌀이 한 포대 놓여 있었습니다. 엄마는 모르는 일이라고 했습니다.':'엄마가 {N}의 집에 전화했습니다. {N|은} 다음 날 나를 보고도 인사하지 않았습니다.',{insight:2},()=>{const f=note(o,e,n,'me','mom','told',e.amt,[e.c[0]],'엄마에게 친구 사정을 얘기했다');p.w+=(p.sh?.v||10);if(p.op>=.4){e.end='helped';return {tr:3}}e.st='leak';e.tf=f;return {tr:-6}}]
     :!e.more?['왜 모자란지 더 묻는다‖check',0,p.j==='work'?'{N|이} 월급날과 나가는 돈을 적어 보냈습니다. 다음 달부터는 조금씩 남을 것 같다고 합니다.':p.j==='uni'?'{N|이} 주말에 일을 하나 더 구했다고 합니다. 첫 월급은 다음 달에 나온답니다.':'{N|이} 한참 뒤에 답했습니다. ‘솔직히 언제 갚을지 모르겠어. 일부터 구해야 해.’',{insight:2},()=>{e.more=1;note(o,e,n,e.w.who,'me','said',null,[e.c[0]],p.j==='none'?'언제 갚을지 모르겠다는 말을 들었다':'곧 돈이 들어온다는 말을 들었다');return {again:1}}]:null,
   ['답하지 않는다‖hide',0,'문자를 읽고 휴대폰을 덮었습니다. 그날은 문자가 더 오지 않았습니다.',{},()=>{e.end='unanswered';away(o,e,n);return {}}]].filter(Boolean)}},
 leak:(o,e,n)=>({n:'비밀이 샌 날',t:'{N|이} 교문 앞에서 기다리고 있었습니다. 엄마가 집에 전화한 뒤로 부모님이 크게 다퉜답니다. “너한테만 말한 거였는데.”',q:'{N}에게 뭐라고 할까요?',o:[
   ['먼저 물어볼걸, 미안해‖frank',0,'{N|이} 가방끈만 만지다가 말했습니다. “다음엔 나한테 먼저 말해 줘.” 버스는 같이 탔습니다.',{heart:3},()=>{e.end='helped';note(o,e,n,'me',e.w.who,'sorry',null,[e.tf],'먼저 묻지 않고 엄마에게 말한 일을 사과했다');return {tr:5}}],
   ['걱정돼서 그랬어‖care',0,'{N|이} “알아” 하고 먼저 걸어갔습니다. 한 달쯤 지나서야 다시 같이 밥을 먹었습니다.',{stress:3},()=>{e.end='helped';note(o,e,n,'me',e.w.who,'explained',null,[e.tf],'걱정돼서 엄마에게 말했다고 했다');return {tr:0}}],
   ['아무 말도 하지 않는다‖hide',0,'{N|이} 잠깐 기다리다가 돌아섰습니다.',{stress:5},()=>{e.end='told';return {tr:-8}}]]}),
 paid:(o,e,n)=>({n:n<e.due-1?'약속보다 먼저':n<=e.due+1?'약속한 날':'늦게 도착한 돈',t:e.part?`{N|이} 마지막 ${won(e.last)}을 보냈습니다. ‘이제 다 갚았다. 세어 보니까 ${e.cnt}번 보냈더라.’`:n<e.due-1?`{N|이} 약속한 날보다 먼저 ${won(e.left)}을 돌려줬습니다. ‘생각보다 빨리 모았어. 고마워.’`:n<=e.due+1?`{N|이} 약속한 날에 ${won(e.left)}을 돌려줬습니다. ‘빌린 거 보냈어. 기다려 줘서 고마워.’`:`{N|이} 약속보다 늦게 ${won(e.left)}을 보냈습니다. ‘늦어서 미안해. 잊은 적은 없었어.’`,q:'{N}에게 뭐라고 답할까요?',o:[
   ['잘 받았어‖ease',0,'‘응’ 하고 짧은 답이 왔습니다. 둘 사이에 남은 돈은 없습니다.',{stress:-4},()=>back(o,e,n)],
   ['밥이나 한 끼 하자‖care',0,'그 주말에 둘이 밥을 먹었습니다. 돈 얘기는 계산할 때 한 번 나왔습니다. {N|이} 자기가 내겠다고 우겼습니다.',{heart:3,stress:-5},()=>({...back(o,e,n),tr:6})]]}),
 delay:(o,e,n)=>{const p=person(o,e.w.who),V=won(e.left);return {n:e.wait?'한 번 더 미룬 약속':'미뤄 달라는 전화',t:`갚기로 한 ${monOf(e.due)}월을 앞두고 {N|이} 전화했습니다. ${NOW(p,n)} “${e.wait?'또 이런 말 해서 미안해. ':''}조금만 더 기다려 줄 수 있어?”`,q:'{N}에게 뭐라고 할까요?',o:[
   ['천천히 갚아도 돼‖care',0,'{N|이} 한참 말이 없다가 고맙다고 했습니다. 전화를 끊고도 문자가 한 통 더 왔습니다. ‘진짜로.’',{heart:2},()=>{e.wait=(e.wait||0)+1;e.due=n+12;note(o,e,n,'me',e.w.who,'waited',null,[e.lent],`${when(e.due)}까지 기다려 주기로 했다`);return {tr:4}}],
   ['조금씩 나눠서 갚아 줘‖rule',0,`${won(Math.max(1,Math.ceil(e.left/6)))}씩 나눠 받기로 했습니다. {N|이} 날짜를 달력에 적었다며 사진을 보냈습니다.`,{law:2},()=>{e.part=Math.max(1,Math.ceil(e.left/6));e.miss=0;note(o,e,n,'me',e.w.who,'split',e.part,[e.lent],`${won(e.part)}씩 나눠 받기로 했다`);return {tr:2}}],
   ['안 갚아도 돼‖ease',0,p.op>.6?'{N|이} 울음을 참는 소리가 들렸습니다. “그래도 언젠가 갚을 거야.”':'{N|이} 그러지 말라고 세 번 말했습니다. 나도 세 번 괜찮다고 했습니다.',{heart:4},()=>{e.end='forgiven';note(o,e,n,'me',e.w.who,'forgave',e.left,[e.lent],`남은 ${V}은 안 갚아도 된다고 했다`);return {tr:9}}],
   ['이번에는 꼭 줘‖frank',0,`이틀 뒤 {N|이} ${won(Math.ceil(e.left/2))}을 보냈습니다. 어디서 구했는지는 말하지 않았습니다.`,{stress:3},()=>{const v=Math.ceil(e.left/2);p.w-=v;e.left-=v;e.due=n+6;note(o,e,n,e.w.who,'me','half',v,[e.lent],`재촉해서 ${won(v)}을 먼저 받았다`);if(e.left<=0)e.end='repaid';return {in:v,key:'half',tr:-7}}]]}},
 silent:(o,e,n,env)=>{const p=person(o,e.w.who),talk=(e.nag||0)<2&&env.reach(e.w.who)&&(p.op>.3||env.met[e.w.who]>=50),called=()=>{e.nag=(e.nag||0)+1;if(p.w>=e.left)e.will=1};return {n:'지나간 약속 날짜',t:`갚기로 한 날이 지났는데 {N}에게서 연락이 없습니다. 돌려받지 못한 돈은 ${won(e.left)}입니다.`,q:'먼저 연락해 볼까요?',o:[
   ['돈 얘기 없이 안부를 묻는다‖care',0,talk?`{N|이} 바로 전화했습니다. “연락하려고 했는데 할 말이 없었어.” ${NOW(p,n)}`:'문자 옆의 숫자가 사라지지 않았습니다. 일주일이 지나도 그대로였습니다.',{heart:2},()=>{if(talk){called();e.due=n+8;p.op=Math.max(p.op,.5);note(o,e,n,'me',e.w.who,'asked after',null,[e.lent],'안부를 묻고 사정을 들었다');return {tr:4}}return cut(o,e,n)}],
   ['언제 갚을지 묻는다‖frank',0,talk?`{N|이} ‘${when(n+6)}까지는 어떻게든 해 볼게’라고 답했습니다.`:'답이 없었습니다. 다음 날 전화를 걸었더니 신호만 갔습니다.',{stress:2},()=>{if(talk){called();e.due=n+6;note(o,e,n,'me',e.w.who,'pressed',null,[e.lent],`언제 갚을지 묻고 ${when(e.due)}까지라는 답을 받았다`);return {tr:-3}}return cut(o,e,n)}],
   ['조금 더 기다린다‖ease',0,'달력에 아무 표시도 하지 않았습니다. 생각이 나면 그때 연락하기로 했습니다.',{},()=>{e.quiet=(e.quiet||0)+1;if(e.quiet>1){e.st='cut';e.nx=n+4;note(o,e,n,'me',null,'kept waiting',null,[e.lent],'먼저 연락하지 않고 기다렸다');return {}}e.due=n+8;return {}}],
   ['혼자 잊기로 한다‖hide',0,'종이를 찢어 버렸습니다. {N}에게는 말하지 않았습니다.',{stress:-2},()=>{note(o,e,n,'me',null,'let go',e.left,[e.lent],'돌려받을 생각을 접었다. 말하지는 않았다');e.st='cut';e.nx=n+9999;e.asked=1;return {}}]]}},
 claim:(o,e,n)=>({n:'돌려받지 못한 돈',t:`{N}에게 빌려준 ${won(e.left)}을 아직 못 받았습니다. 연락도 끊겼습니다. 보낸 기록과 문자는 모두 남아 있습니다.`,q:'이 돈을 어떻게 할까요?',o:[
   ['법원에 돈을 갚으라는 명령을 신청한다‖rule',0,'서류를 써서 다른 사람들처럼 창구에 냈습니다. 받는 사람 칸에 {N}의 이름을 적는 데 시간이 걸렸습니다.',{law:3,stress:5},()=>{e.st='order';e.nx=n+3;e.oamt=e.left;note(o,e,n,'me',e.w.who,'claimed',e.left,[e.lent],`${won(e.left)}을 갚으라는 명령을 법원에 신청했다`);return {tr:-30}}],
   ['집 앞까지 한 번 가 본다‖bold',0,'우편함에 다른 사람 이름이 붙어 있었습니다. 경비원은 지난봄에 이사했다고 했습니다.',{stress:4,insight:2},()=>{note(o,e,n,'me',null,'looked for',null,[e.lent],'찾아갔지만 이미 이사한 뒤였다');return {}}],
   ['그냥 둔다‖ease',0,'서류를 다시 봉투에 넣었습니다. 봉투 겉에는 아무것도 쓰지 않았습니다.',{stress:-2},()=>({})]]}),
 back:(o,e,n)=>{const y=Math.floor((n-e.n)/12),more=Math.round(e.left*.2);return {n:y>=1?`${y}년 만의 봉투`:'다시 온 연락',t:`{N|이} 먼저 연락해서 만났습니다. 봉투에 ${won(e.left+more)}이 들어 있습니다. “그때 빌린 거야. 조금 더 넣었어. ${has(o,e,'no answer')?'그때 답을 못 한 건 돈이 없어서였어':'먼저 연락했어야 했는데 돈이 없어서 못 했어'}.”`,q:'봉투를 어떻게 할까요?',o:[
   ['빌려준 만큼만 받는다‖rule',0,`${won(more)}을 세어 돌려줬습니다. {N|이} 그 돈으로 밥을 샀습니다.`,{heart:3,stress:-5},()=>back(o,e,n)],
   ['고맙게 다 받는다‖gain',0,'{N|이} 그제야 물을 한 컵 다 마셨습니다. “이제 편하게 연락할 수 있겠다.”',{stress:-6},()=>back(o,e,n,more)],
   ['받지 않고 돌려준다‖ease',0,'{N|이} 봉투를 한참 들고 있다가 가방에 넣었습니다. “그럼 밥은 앞으로 내가 산다.”',{heart:4},()=>{e.end='forgiven';note(o,e,n,'me',e.w.who,'forgave',e.left,[e.lent],'돌려주러 온 돈을 받지 않았다');return {tr:8}}]]}}
};
/* the friend found another way, or gave it up. I am not told */
function away(o,e,n){const p=person(o,e.w.who);if(hash(o.seed,'other',e.i)<.55){p.w+=p.sh?.v||e.amt;fact(o,n,e.w.who,null,'found another way',null,[e.c[0]])}else fact(o,n,e.w.who,null,'gave it up',null,[e.c[0]])}
function back(o,e,n,more=0){const v=e.part?0:e.left+more;if(!e.part)person(o,e.w.who).w-=v;if(!has(o,e,'repaid'))note(o,e,n,e.w.who,'me','repaid',v,[e.lent],`${won(v)}을 돌려받았다`);e.left=0;e.end='repaid';return {in:v,key:'back',tr:4}}
function cut(o,e,n){e.st='cut';e.nx=n+4;note(o,e,n,'me',e.w.who,'no answer',null,[e.lent],'연락했지만 답을 받지 못했다');return {}}
/* ================= an older student's shop ================= */
const SHOP=[['돌려보는 책','헌 교재를 모아 빌려주는 가게','책장'],['새벽도시락','아침마다 도시락을 파는 가게','밥솥'],['7번방','공부할 방을 빌려주는 가게','책상'],['졸업사진관','졸업 사진을 찍는 가게','조명']];
function seekFirm(o,n,env){if(o.B||env.stage!=='u'||!env.campus||n<UNI+4+Math.floor(hash(o.seed,'fopen')*22))return;const r=k=>hash(o.seed,k),b=o.B={k:Math.floor(r('fk')*4),hl:40+Math.round(r('fh')*35),lk:+(-1.5+r('fl')*2.4).toFixed(2),w:60+Math.round(r('fw')*200),hon:+r('fhon').toFixed(2),pr:+r('fpr').toFixed(2),v:0,rv:0};
 const e={i:++o.n,s:'firm',w:{who:'sun'},st:'shop',n,c:[],sc:'pitch'};o.E.push(e);b.e=e.i;note(o,e,n,'sun',null,'opened',null,[],`과 선배 백승우가 학교 앞에 ‘${SHOP[b.k][0]}’${jong(SHOP[b.k][0])?'을':'를'} 열었다`)}
function stepFirm(o,e,n,env){const b=o.B,r=k=>hash(o.seed,k,n),S=SHOP[b.k][0];if(e.sc)return;
 if(e.st==='shop'){b.hl=cap(b.hl+b.lk+(r('fd')-.5)*7+(b.rec&&n-b.rec<8?1.2:0),0,100);b.w+=(b.hl-47)*.9;
  if(b.inv&&!b.ret&&n>=b.due){if(b.w>b.inv*1.2){e.sc='share';return}if(n>=(b.nag||b.due)){e.sc='owing';return}}
  if(!b.asked&&n-e.n>=4&&(b.w<60||b.hl>72&&b.w<400)){b.asked=1;b.why=b.w<60?'short':'grow';e.sc='money';return}
  if(b.w<0){const adv=b.adv?.6:0,W=[['fix',b.hon+adv],['ask',b.helped?0:.55],['close',b.hon*.7+.25+adv*.5+(b.fixed||0)*.4],['cheat',(1-b.hon)*1.7*(b.pr+.4)*(b.adv?.5:1)]];let t=W.reduce((a,x)=>a+x[1],0)*r('turn'),k='close';for(const [x,w] of W)if((t-=w)<0){k=x;break}
   if(k==='fix'){b.fixed=(b.fixed||0)+1;b.hl=Math.max(b.hl,52);b.w=90;b.lk+=.5;fact(o,n,'sun',null,'cut costs',null,[e.c[0]]);if(env.reach('sun'))e.sc='fixed'}
   else if(k==='ask'){b.helped=1;b.w=0;e.sc='help'}
   else if(k==='close'){e.st='closed';note(o,e,n,'sun',null,'closed',null,[e.c[0]],`‘${S}’${jong(S)?'이':'가'} 문을 닫았다`);e.sc='closed'}
   else{e.st='cheat';b.t0=n;b.w=120;b.len=7+Math.floor(r('flen')*9);b.lie=fact(o,n,'sun',null,'promised double',null,[e.c[0]]);e.c.push(b.lie);if(!b.rec&&hash(o.seed,'forge')<.5){b.forge=fact(o,n,'sun',null,'forged my name',null,[b.lie]);e.c.push(b.forge)}}
   return}
  if(n-e.n>=96&&!(b.inv&&!b.ret)){e.end='steady';note(o,e,n,'sun',null,'still open',null,[e.c[0]],b.hl>=60?`‘${S}’${jong(S)?'은':'는'} 가게를 하나 더 냈다`:`‘${S}’${jong(S)?'은':'는'} 여전히 그 자리에 있다`)}
  return}
 if(e.st==='cheat'){const m=n-b.t0,add=Math.round((2+r('fv')*5)*(b.warned?.4:1));b.v+=add;if(b.rec&&!b.pulled){const s=Math.round(add*(b.full?.45:.2)*(.6+r('frv')*.8));b.rv+=s}b.w+=add*30;
  if(!b.home&&(b.rec||b.said)&&env.mom&&m>=2&&hash(o.seed,'folks')<.55){b.home=1;e.sc='folks';return}
  if(!b.rum&&m>=4){b.rum=1;e.sc='rumor';return}
  if(m>=b.len||b.rep&&n>=b.rep+2){e.st='fallen';b.fall=note(o,e,n,'sun',null,'fled',b.v,[b.lie],`백승우가 ${b.v}명에게 돈을 받고 갚지 못해 고소당했다`);learn(o,b.lie,n,'백승우가 석 달 뒤 두 배로 돌려준다며 돈을 받았다');if(b.forge)learn(o,b.forge,n,'전단에 내 이름으로 된 가짜 추천 글이 있었다는 걸 알았다');e.nx=n+2+Math.floor(r('fw')*4)}
  return}
 if(e.st==='fallen'&&n>=e.nx){if(!b.met){b.met=1;e.sc=env.stage==='w'&&env.job==='judge'&&!b.rec&&!b.inv&&!b.momIn&&hash(o.seed,'draw')<.5?'bench':'called';return}
  if(b.rv>0&&!b.came){b.came=1;e.sc='door';return}
  if(b.hid&&!b.out){b.out=1;if(hash(o.seed,'found')<.75){e.sc='found';return}}
  const y=b.v>=60?5:b.v>=30?3:2;e.end='judged';note(o,e,n,'sun',null,'sentenced',y,[b.fall],`백승우에게 징역 ${y}년이 선고됐다`);if(b.inv&&!b.ret)note(o,e,n,'sun','me','lost',b.inv,[b.fall],`가게에 넣은 ${won(b.inv)}은 돌려받지 못했다`)}}
/* whether being told to stop is enough: what kind of person, whether I had said so before, and the day */
const listens=o=>hash(o.seed,'stop')<.18+o.B.hon*.7+(o.B.adv?.25:0);
const FIRM={
 pitch:(o,e,n)=>{const b=o.B,[S,d,x]=SHOP[b.k],good=b.hl>=50;return {n:'선배의 가게',t:`과 선배 백승우가 학교 앞에 ‘${S}’${jong(S)?'을':'를'} 열었습니다. ${d}입니다. 선배가 카메라를 들고 옵니다. “가게 앞에 틀어 둘 거야. 한마디만 해 줘.”`,q:'카메라 앞에서 어떻게 할까요?',o:[
   ['믿고 돈을 내도 된다고 한다‖bold',0,'선배가 엄지를 들었습니다. 저녁부터 가게 앞 화면에 내 얼굴이 나왔습니다. 지나가던 동기가 따라 하며 웃었습니다.',{fame:3},()=>{b.rec=n;b.full=1;note(o,e,n,'me','sun','vouched',null,[e.c[0]],`‘${S}’ 앞에 틀 영상에서 믿고 돈을 내도 된다고 말했다`);return {}}],
   ['써 본 만큼만 말한다‖rule',0,`${x} 얘기만 짧게 했습니다. 선배가 “그게 다야?” 하고 묻더니 그대로 틀겠다고 했습니다.`,{insight:2},()=>{b.said=n;b.rec=n;note(o,e,n,'me','sun','described',null,[e.c[0]],`‘${S}’ 앞에 틀 영상에서 써 본 것만 말했다`);return {}}],
   ['안 나오겠다고 한다‖frank',0,'선배가 카메라를 내렸습니다. “그래, 억지로 할 일은 아니지.” 대신 개업 떡을 하나 쥐여 줬습니다.',{},()=>{note(o,e,n,'me','sun','declined',null,[e.c[0]],'영상에는 나가지 않겠다고 했다');return {}}],
   !b.look?['장부부터 보여 달라고 한다‖check',0,good?'장부에는 판 돈과 나간 돈이 날짜별로 적혀 있었습니다. 더해 보니 숫자가 맞았습니다.':'빌린 돈을 적은 칸이 판 돈 칸보다 길었습니다. 선배가 장부를 덮으며 웃었습니다. “처음엔 다 그래.”',{insight:3,law:1},()=>{b.look=1;note(o,e,n,'me','sun','saw the books',Math.round(b.hl),[e.c[0]],good?'장부를 봤고 숫자가 맞았다':'장부를 봤는데 빌린 돈이 더 많았다');return {again:1}}]:null].filter(Boolean)}},
 money:(o,e,n)=>{const b=o.B,S=SHOP[b.k][0],a=n<ym(2012,3)?30:500;return {n:b.why==='short'?'밀린 월세':'옆 가게까지',t:b.why==='short'?`‘${S}’에 손님이 줄었습니다. 백승우가 커피를 사 주며 말을 꺼냅니다. “월세만 넘기면 돼. ${won(a)}만 넣어 줄래? 1년 뒤에 조금 붙여서 줄게.”`:`‘${S}’ 앞에 줄이 생겼습니다. 백승우가 옆 가게까지 넓히고 싶답니다. “${won(a)}만 넣어 줄래? 1년 뒤에 조금 붙여서 줄게.”`,q:'선배에게 뭐라고 할까요?',o:[
   [`${won(a)}을 넣는다‖gain`,a,'선배가 종이에 금액과 날짜를 쓰고 도장을 찍어 줬습니다.',{},()=>{b.inv=(b.ret?0:b.inv||0)+a;b.ret=0;b.due=n+12;delete b.nag;b.w+=a;note(o,e,n,'me','sun','invested',a,[e.c[0]],`‘${S}’에 ${won(a)}을 넣었다`);return {}}],
   ['돈은 넣지 않겠다고 한다‖rule',0,'선배가 고개를 끄덕였습니다. “말해 줘서 고맙다. 다들 읽고 답을 안 하더라.”',{},()=>{note(o,e,n,'me','sun','kept out',null,[e.c[0]],'가게에 돈을 넣지 않았다');return {}}],
   [b.why==='short'?'줄이거나 닫는 것도 생각해 보라고 한다‖frank':'천천히 넓히라고 한다‖frank',0,b.hon>=.5?'선배가 한참 컵만 돌렸습니다. “그 말 해 준 사람은 너뿐이다.”':'선배가 웃으며 말을 돌렸습니다. 커피값은 내가 냈습니다.',{insight:2},()=>{b.adv=1;if(b.why!=='short')b.lk+=.4;note(o,e,n,'me','sun','advised',null,[e.c[0]],b.why==='short'?'가게를 줄이거나 닫는 것도 생각해 보라고 했다':'천천히 넓히라고 했다');return {}}]]}},
 share:(o,e,n)=>{const b=o.B,v=Math.round(b.inv*1.15);return {n:'선배가 보낸 돈',t:`백승우가 ${n<=b.due+1?'':'늦었지만 '}${won(v)}을 보냈습니다. ‘네 덕에 넘겼다. 조금 더 넣은 건 밥값이라고 생각해.’`,q:'선배에게 뭐라고 할까요?',o:[
   ['잘 받았다고 한다‖ease',0,'선배가 가게 앞에서 찍은 사진을 보내왔습니다. 간판 불이 다 켜져 있었습니다.',{stress:-3},()=>{b.ret=1;b.w-=v;note(o,e,n,'sun','me','returned',v,[e.c[0]],`넣은 돈을 ${won(v)}으로 돌려받았다`);return {in:v,key:'share'}}],
   ['원금만 받는다‖rule',0,'선배가 남은 돈으로 도시락을 사서 과방에 돌렸습니다.',{heart:2},()=>{b.ret=1;b.w-=b.inv;note(o,e,n,'sun','me','returned',b.inv,[e.c[0]],`넣은 돈 ${won(b.inv)}을 그대로 돌려받았다`);return {in:b.inv,key:'share'}}]]}},
 owing:(o,e,n)=>{const b=o.B,v=Math.max(0,Math.min(Math.round(b.inv*.5),Math.round(b.w*.4)));return {n:'미뤄진 날짜',t:`돈을 돌려받기로 한 날이 됐습니다. 백승우가 먼저 전화했습니다. “미안한데 아직 그만큼은 없어. 가게는 돌아가고 있어.”`,q:'선배에게 뭐라고 할까요?',o:[
   ['1년 더 기다린다‖ease',0,'선배가 종이에 새 날짜를 쓰고 사진을 찍어 보냈습니다.',{},()=>{b.nag=n+12;note(o,e,n,'me','sun','waited',null,[e.c[0]],`넣은 돈 ${won(b.inv)}을 1년 더 기다리기로 했다`);return {}}],
   ['지금 줄 수 있는 만큼만 달라고 한다‖rule',0,v?`선배가 그날 ${won(v)}을 보냈습니다. 나머지는 받지 않기로 했습니다.`:'선배가 통장을 보여 줬습니다. 줄 수 있는 돈이 없었습니다. 나머지도 받지 않기로 했습니다.',{law:1},()=>{b.ret=1;b.w-=v;note(o,e,n,'sun','me','returned part',v,[e.c[0]],v?`넣은 돈 가운데 ${won(v)}만 돌려받고 끝냈다`:'넣은 돈을 돌려받지 못하고 끝냈다');return {in:v,key:'part'}}],
   ['안 돌려줘도 된다고 한다‖care',0,'선배가 한참 말이 없었습니다. “그 말은 가게가 잘되면 다시 하자.”',{heart:3},()=>{b.ret=1;note(o,e,n,'me','sun','forgave',b.inv,[e.c[0]],`넣은 돈 ${won(b.inv)}은 안 돌려줘도 된다고 했다`);return {}}]]}},
 fixed:(o,e,n)=>{const S=SHOP[o.B.k][0];return {n:'반으로 줄인 가게',t:`‘${S}’가 가게를 반으로 줄였습니다. 백승우가 혼자 짐을 나르고 있습니다. “직원 둘은 다른 데 소개해 줬어. 밀린 월급부터 줬고.”`.replace(/’가/,`’${jong(S)?'이':'가'}`),q:'선배를 보고 어떻게 할까요?',o:[
   ['짐을 같이 나른다‖care',0,'두 시간 만에 다 옮겼습니다. 선배가 남은 의자 하나에 나를 앉혔습니다.',{body:1,heart:2},()=>{note(o,e,n,'me','sun','helped move',null,[e.c[0]],'가게를 줄이는 날 짐을 같이 날랐다');o.B.hl+=4;return {}}],
   ['인사만 하고 간다‖ease',0,'선배가 손을 흔들었습니다. 문 앞에 ‘더 작게, 더 오래’라고 적혀 있었습니다.',{},()=>({})]]}},
 help:(o,e,n)=>{const b=o.B,a=n<ym(2012,3)?50:500;return {n:'월급날 전날',t:'백승우가 밤늦게 전화했습니다. 내일이 직원 월급날인데 통장이 비었답니다. “두 달만 버티면 될 것 같은데.”',q:'선배에게 뭐라고 할까요?',o:[
   [`${won(a)}을 빌려준다‖care`,a,'선배가 새벽에 문자를 보냈습니다. ‘월급 다 나갔다.’ 언제 갚겠다는 말은 없었습니다.',{heart:2},()=>{b.w+=Math.round(a*.3);b.inv=(b.ret?0:b.inv||0)+a;b.ret=0;b.due=n+12;delete b.nag;note(o,e,n,'me','sun','lent',a,[e.c[0]],`백승우에게 직원 월급으로 ${won(a)}을 빌려줬다`);return {}}],
   ['장부를 놓고 같이 따져 본다‖check',0,'새벽 두 시까지 둘이 숫자를 맞췄습니다. 두 달로는 안 된다는 게 나왔습니다. 선배가 계산기를 내려놨습니다.',{insight:3,stress:2},()=>{b.adv=1;b.hl+=6;note(o,e,n,'me','sun','did the sums',null,[e.c[0]],'선배와 장부를 놓고 두 달로는 안 된다는 걸 확인했다');return {}}],
   ['도울 수 없다고 한다‖frank',0,'선배가 알겠다고 했습니다. 전화를 끊는 소리가 조금 늦게 났습니다.',{stress:2},()=>{note(o,e,n,'me','sun','could not help',null,[e.c[0]],'월급을 도와 달라는 부탁을 거절했다');return {}}]]}},
 closed:(o,e,n)=>{const b=o.B,S=SHOP[b.k][0],put=b.ret?0:b.inv||0,v=Math.round(put*(.25+hash(o.seed,'frest')*.5));return {n:'문을 닫은 가게',t:`‘${S}’ 앞에 문을 닫는다는 종이가 붙었습니다. 백승우가 이름을 하나씩 지우며 남은 돈을 나눠 주고 있습니다.${put?` “네 몫은 ${won(v)}이야. 다 못 줘서 미안하다.”`:' 받을 돈이 있는 사람들이 줄을 서 있습니다.'}`,q:'선배에게 뭐라고 할까요?',o:[
   ...(put?[['주는 만큼 받는다‖rule',0,'선배가 내 이름 옆에 줄을 그었습니다. 손에 잉크가 묻어 있었습니다.',{},()=>{e.end='closed';note(o,e,n,'sun','me','returned part',v,[e.c[0]],`넣었던 돈 가운데 ${won(v)}을 돌려받았다`);return {in:v,key:'rest'}}],['내 몫은 직원들에게 주라고 한다‖care',0,'선배가 고개를 숙이고 봉투 두 개에 나눠 담았습니다.',{heart:4},()=>{e.end='closed';note(o,e,n,'me','sun','gave up a share',v,[e.c[0]],`내 몫 ${won(v)}은 직원들에게 주라고 했다`);return {}}]]:[['고생했다고 말한다‖care',0,'선배가 웃었습니다. “망한 사람한테 고생했다는 말은 처음 듣네.”',{heart:2},()=>{e.end='closed';return {}}],['간판 내리는 걸 돕는다‖bold',0,'간판이 생각보다 무거웠습니다. 선배는 글자 하나만 떼어 가방에 넣었습니다.',{body:1},()=>{e.end='closed';note(o,e,n,'me','sun','took down the sign',null,[e.c[0]],'간판 내리는 걸 도왔다');return {}}]])]}},
 folks:(o,e,n,env)=>{const b=o.B;return {n:'엄마의 전화',who:'mom',t:'엄마가 전화했습니다. “네가 나온 영상 봤어. 거기 전화했더니 돈을 넣으면 석 달 뒤에 두 배로 준다더라. 너도 아는 데지?”',q:'엄마에게 뭐라고 할까요?',o:[
   ['절대로 넣지 마‖frank',0,'엄마가 “그래? 알았어” 하고 적어 둔 계좌 번호를 지웠습니다.',{stress:3},()=>{learnLie(o,n);note(o,e,n,'me','mom','warned',null,[b.lie],'엄마에게 돈을 넣지 말라고 했다');return {}}],
   ['나도 잘 모르는 얘기야‖ease',0,hash(o.seed,'mom')<.5?'엄마가 한참 생각하더니 100만 원만 넣어 보겠다고 했습니다.':env.dad?'엄마가 그럼 아빠와 더 얘기해 보겠다고 했습니다. 돈은 넣지 않았답니다.':'엄마가 그럼 더 생각해 보겠다고 했습니다. 돈은 넣지 않았답니다.',{},()=>{learnLie(o,n);if(hash(o.seed,'mom')<.5){b.momIn=100;b.v++;note(o,e,n,'mom','sun','invested',100,[b.lie],'엄마가 백승우에게 100만 원을 넣었다')}else note(o,e,n,'mom',null,'kept out',null,[b.lie],'엄마는 돈을 넣지 않았다');return {}}],
   ['괜찮은 선배야‖bold',0,'엄마가 그날 300만 원을 넣었습니다. 네 이름을 대니까 더 친절하더라고 했습니다.',{},()=>{learnLie(o,n);b.momIn=300;b.v++;const f=note(o,e,n,'me','mom','vouched',null,[b.lie],'엄마에게 괜찮은 선배라고 했다');note(o,e,n,'mom','sun','invested',300,[f],'엄마가 백승우에게 300만 원을 넣었다');return {}}]]}},
 rumor:(o,e,n)=>{const b=o.B;return {n:'석 달 뒤 두 배',t:`동기가 전단 한 장을 보여 줍니다. 백승우의 이름 아래 ‘석 달 뒤 두 배’라고 적혀 있습니다.${b.forge?' 맨 아래에는 내 이름으로 된 추천 글이 있습니다. 내가 쓴 적 없는 글입니다.':b.full?' 가게 앞에서는 아직도 내 영상이 나온답니다.':''}`,q:'전단을 어떻게 할까요?',o:[
   ['경찰에 가져간다‖rule',0,'경찰이 전단과 내 말을 받아 적었습니다. 이틀 뒤 돈을 넣은 사람을 찾는다는 전화가 왔습니다.',{law:2,stress:3},()=>{learnLie(o,n);b.rep=n;note(o,e,n,'me',null,'reported',null,[b.lie],'전단을 경찰에 가져갔다');return {}}],
   ['선배를 찾아가 말린다‖bold',0,listens(o)?'선배가 한참 바닥만 봤습니다. “나도 안 되는 거 알아.” 그 자리에서 받은 돈의 목록을 꺼냈습니다.':'선배는 거의 다 됐다고만 했습니다. 문을 나서는데 새로 온 사람이 봉투를 들고 들어갔습니다.',{insight:2,stress:3},()=>{learnLie(o,n);const f=note(o,e,n,'me','sun','told to stop',null,[b.lie],'백승우를 찾아가 그만두라고 했다');if(listens(o)){e.end='stopped';note(o,e,n,'sun',null,'gave it back',b.v,[f],`백승우가 ${b.v}명에게 받은 돈을 돌려주고 가게를 닫았다`);if(b.inv&&!b.ret){const v=Math.round(b.inv*.5);b.ret=1;note(o,e,n,'sun','me','returned part',v,[f],`가게에 넣었던 돈은 ${won(v)}만 돌려받았다`);return {in:v,key:'stop'}}}return {}}],
   ['아는 사람들에게 넣지 말라고 알린다‖care',0,'과 게시판에 전단 사진을 올렸습니다. 그날 밤 세 명이 고맙다고 문자를 보냈습니다.',{heart:2},()=>{learnLie(o,n);b.warned=1;if(b.rec)b.pulled=1;note(o,e,n,'me',null,'warned people',null,[b.lie],'사람들에게 돈을 넣지 말라고 알렸다');return {}}],
   ['모르는 척한다‖hide',0,'전단을 접어 가방에 넣었습니다. 동기는 더 묻지 않았습니다.',{stress:4},()=>{learnLie(o,n);note(o,e,n,'me',null,'said nothing',null,[b.lie],'전단을 봤지만 아무에게도 말하지 않았다');return {}}]]}},
 called:(o,e,n,env)=>{const b=o.B,T=b.full&&b.rv?` 그중 ${b.rv}명은 영상 속 내 말을 보고 돈을 냈다고 적었습니다.`:b.rv?` 그중 ${b.rv}명은 내가 나온 영상을 봤다고 적었습니다.`:b.forge?' 전단에 내 이름으로 된 추천 글이 있습니다. 내가 쓴 글은 아닙니다.':'';
  return {n:'참고인 전화',t:`백승우에게 돈을 넣은 ${b.v}명이 고소했습니다.${T} 조사하는 사람이 전화로 선배와 무슨 사이였는지 묻습니다.`,q:'무엇부터 말할까요?',o:[
   ['내가 한 일부터 차례로 말한다‖frank',0,b.rec?'영상을 찍은 날부터 말했습니다. 조사하는 사람이 “먼저 말해 주시네요” 하고 새 종이를 꺼냈습니다.':'가게가 열린 날부터 아는 대로 말했습니다. 조사는 한 시간 만에 끝났습니다.',{heart:2,stress:2},()=>{b.told=1;note(o,e,n,'me',null,'testified',null,[b.fall],'선배와 있었던 일을 처음부터 말했다');return {}}],
   ['묻는 것에만 답한다‖rule',0,b.rec?'영상 얘기는 묻지 않아서 하지 않았습니다. 일주일 뒤 영상 얘기로 다시 전화가 왔습니다.':'묻는 것마다 짧게 답했습니다. 더 부르지는 않았습니다.',{stress:3},()=>{note(o,e,n,'me',null,'answered briefly',null,[b.fall],'묻는 것에만 답했다');return {}}],
   ['잘 모르는 사이라고 한다‖hide',0,b.rec||b.inv?`조사하는 사람이 사진을 한 장 보내왔습니다. ${b.rec?'가게 앞 화면에 나온 내 얼굴이었습니다':'내 이름과 금액이 적힌 종이였습니다'}.`:'조사하는 사람이 알겠다고 하고 전화를 끊었습니다.',{stress:6},()=>{note(o,e,n,'me',null,'denied',null,[b.fall],'선배와 잘 모르는 사이라고 말했다');return b.rec||b.inv?{fx2:{fame:-3}}:{}}]]}},
 bench:(o,e,n)=>{const b=o.B;return {n:'배당표의 이름',t:`백승우의 재판이 우리 법원에 왔습니다. 돈을 못 돌려받은 사람은 ${b.v}명입니다. 배당표에 내 이름이 적혀 있습니다.`,q:'이 재판을 어떻게 할까요?',o:[
   ['아는 사이라고 적고 다른 재판부에 넘긴다‖rule',0,`한 장짜리 서류에 ${b.rec?'영상 얘기까지':'학교 때 일을'} 적어 냈습니다. 그날 오후 사건이 옆방으로 갔습니다.`,{law:3,stress:-2},()=>{b.told=1;note(o,e,n,'me',null,'stepped aside',null,[b.fall],'백승우의 재판을 맡지 않겠다고 적어 냈다');return {}}],
   ['아무 말 없이 맡는다‖hide',0,'첫 재판에서 백승우가 나를 보고 고개를 숙였습니다. 아무도 눈치채지 못했습니다.',{stress:9},()=>{b.hid=1;note(o,e,n,'me',null,'kept quiet and sat',null,[b.fall],'아는 사이라는 걸 말하지 않고 백승우의 재판을 맡았다');e.nx=n+7;return {}}]]}},
 found:(o,e,n)=>({n:'졸업 앨범 사진',t:'기자가 졸업 앨범 사진을 들고 찾아왔습니다. 백승우의 재판을 맡은 내가 그 옆에서 웃고 있습니다.',q:'기자에게 뭐라고 할까요?',o:[
   ['말하지 않은 건 내 잘못이라고 한다‖frank',0,'기사에 내 말이 그대로 실렸습니다. 재판은 다른 재판부에서 처음부터 다시 했습니다.',{fame:-8,stress:6},()=>{note(o,e,n,'me',null,'admitted',null,[e.c.at(-1)],'아는 사이를 숨기고 재판한 일을 인정했다');return {}}],
   ['할 말이 없다고 한다‖hide',0,'‘판사는 답하지 않았다’는 줄로 기사가 끝났습니다. 재판은 다른 재판부로 넘어갔습니다.',{fame:-12,stress:9},()=>{note(o,e,n,'me',null,'refused to answer',null,[e.c.at(-1)],'아는 사이를 숨긴 일을 묻는 기자에게 답하지 않았다');return {}}]]}),
 door:(o,e,n)=>{const b=o.B,a=n<ym(2012,3)?50:1000;return {n:'영상을 본 사람',t:`내가 나온 영상을 보고 돈을 낸 사람이 아래층에 와 있다는 전화가 왔습니다. 만나서 직접 묻고 싶은 게 있답니다.`,q:'찾아온 사람을 어떻게 할까요?',o:[
   ['내려가서 아는 게 없었다고 말한다‖frank',0,b.full?'그 사람이 물었습니다. “믿고 내도 된다고 하셨잖아요.” 아는 게 없었다고 하자 한참 뒤에 말했습니다. “그럼 그렇게 말해 주시지.”':'그 사람이 말했습니다. “거기 나오신 것만 보고 믿었어요.” 아는 게 없었다고 하자 고개를 끄덕였지만 바로 일어나지는 않았습니다.',{heart:4,stress:5},()=>{note(o,e,n,'me',null,'owned it',b.rv,[b.fall],'영상을 보고 돈을 낸 사람에게 아는 게 없었다고 말했다');return {}}],
   [`${won(a)}을 들고 내려간다‖care`,a,'그 사람은 받지 않겠다고 했습니다. 한참 얘기한 끝에 제일 급한 사람에게 전해 주기로 했습니다.',{heart:5},()=>{note(o,e,n,'me',null,'helped victims',a,[b.fall],`피해를 본 사람들에게 ${won(a)}을 보탰다`);return {}}],
   ['만나지 않는다‖hide',0,'없다고 전해 달라고 했습니다. 그 사람은 한 시간을 더 기다리다 갔습니다.',{stress:7},()=>{note(o,e,n,'me',null,'did not meet them',b.rv,[b.fall],'영상을 보고 돈을 낸 사람을 만나지 않았다');return {}}]]}}
};
const learnLie=(o,n)=>{learn(o,o.B.lie,n,'백승우가 석 달 뒤 두 배로 돌려준다며 돈을 받는 걸 알았다','own');if(o.B.forge)learn(o,o.B.forge,n,'전단에 내 이름으로 된 가짜 추천 글이 실린 걸 봤다','own')};
/* ================= time and answers ================= */
/* where things come from. Each: step(o,e,n,env), SC scenes, name; seek(o,n,env,win) looks for whoever has a reason this month; close(o,e,env) the last sentence */
const SRC={loan:{step:stepLoan,SC:LOAN,name:(e,env)=>env.name(e.w.who)},firm:{step:stepFirm,SC:FIRM,name:()=>'백승우'}},add=(k,x)=>SRC[k]=x;
const URG={bench:0,rumor:1,ask:2,delay:3,help:3};
function tick(o,n,env){let g=0;const win=Math.max(2,n-o.at-1);while(o.at<n&&g++<720){const m=++o.at,here={...env,stage:env.stage||stage(m)};for(const id of new Set([...Object.keys(env.met),...o.E.filter(e=>!e.end&&e.s==='loan').map(e=>e.w.who)]))live(o,id,m);
  for(const e of o.E)if(!e.end){SRC[e.s]?.step(o,e,m,here),e.sc&&(e.sn??=m)}/* what is asked of me is asked now, not in the middle of a term already gone */if(m===n){if(!o.old){seekLoan(o,m,here,win);seekFirm(o,m,here)}for(const k in SRC)SRC[k].seek?.(o,m,here,win)}}
 const p=o.pay||[];delete o.pay;return p}
const waiting=o=>o.E.filter(e=>!e.end&&e.sc).sort((a,b)=>(URG[a.sc]??5)-(URG[b.sc]??5)||a.i-b.i);
function scene(o,e,env){const n=e.sn??o.at,s=SRC[e.s].SC[e.sc](o,e,n,env),N={N:SRC[e.s].name(e,env)};return {id:e.i,src:e.s,n:s.n,who:s.who||e.w.who,t:say(s.t,N),q:say(s.q,N),why:lines(o,e).slice(-4),o:s.o.map(c=>({l:say(c[0],N),cost:c[1],days:c[5]||0}))}}
/* one answer, once: the key of the event, its scene and the month it was asked in */
function answer(o,id,i,env){const e=o.E.find(e=>e.i===id);if(!e||e.end||!e.sc)return null;const n=e.sn??o.at,sc=e.sc,s=SRC[e.s].SC[sc](o,e,n,env),c=s.o[i];if(!c)return null;const key=`${id}:${sc}:${n}:${c[0].slice(0,8)}`;if(o.A[key])return null;if(c[1]&&env.won<c[1]&&!env.credit)return {no:'돈이 모자라요.'};if(c[5]&&(env.ap||0)<c[5])return {no:'이번 달에는 남은 날이 없어요.'};
 e.sc=null;const N={N:SRC[e.s].name(e,env)},z=c[4]()||{},text=say(typeof c[2]==='function'?c[2]():c[2],N);if(z.again)e.sc=sc;else{delete e.sn;/* it was asked in the middle of a term: the months since then go by now, in their order */for(let m=n+1;m<=o.at&&!e.end&&!e.sc;m++){SRC[e.s].step(o,e,m,env);if(e.sc)e.sn=m}}const more=o.pay||[];delete o.pay;o.A[key]=1;return {n:say(s.n,N),x:text,l:say(c[0],N),out:c[1]||0,in:z.in||0,fx:{...c[3],...(z.fx2||{})},tr:z.tr||0,who:e.w.who,again:!!z.again,home:z.home,end:e.end||null,sc,pay:more,days:c[5]||0,act:z.act||null,src:e.s}}
/* ================= looking back: only what I know, only what is written ================= */
function closing(o,env){const R=[];for(const e of o.E){const K=known(o,e);if(!K.length)continue;if(SRC[e.s].close){const t=SRC[e.s].close(o,e,env);if(t)R.push({who:e.w.who,e:e.i,name:SRC[e.s].name(e,env),t,n:K.at(-1).n,w:K.length});continue}const N=SRC[e.s].name(e,env),at=a=>o.F.find(f=>e.c.includes(f.i)&&f.a===a&&f.k),y=f=>yearOf(f.n);let t='';
  if(e.s==='loan'){const L=at('lent'),B=at('repaid');if(e.end==='unanswered')t=`${y(K[0])}년에 온 부탁에 나는 답하지 않았다. 그 뒤 사정은 모른다.`;else if(e.end==='refused')t=`${y(K[0])}년에 돈을 빌려주기 어렵다고 답했다.`;else if(e.end==='helped')t=`${y(K[0])}년에 온 부탁을 엄마에게 얘기했다.`;else if(e.end==='told')t=`${y(K[0])}년, 부탁받은 일을 엄마에게 말했다. 친구에게는 끝내 설명하지 못했다.`;
   else if(!L)t='';else if(B)t=`${y(L)}년에 빌려준 ${won(L.v)}을 ${y(B)===y(L)?'그해에':`${y(B)}년에`} 돌려받았다.`;else if(e.end==='forgiven')t=`${y(L)}년에 빌려준 돈은 받지 않기로 했다.`;else if(e.end==='collected')t=`빌려준 돈 가운데 ${won(e.oamt)}은 법원 명령으로 받았다.`;else if(e.end==='order')t=`법원까지 갔지만 ${won(e.left)}은 돌려받지 못했다.`;else if(L)t=at('let go')?`${y(L)}년에 빌려준 돈은 혼자 잊기로 했다.`:`${y(L)}년에 빌려준 ${won(L.v)} 가운데 ${won(e.left)}은 아직 돌려받지 못했다.`;
   else if(e.st==='ask')t=''}
  else{const b=o.B,V=b.full&&at('vouched'),D=at('described'),S=SHOP[b.k][0];t=e.end==='steady'?`학교 앞 ‘${S}’${jong(S)?'은':'는'} 오래 문을 열었다.`:e.end==='closed'?`‘${S}’${jong(S)?'은':'는'} 문을 닫았고 선배는 남은 돈을 나눠 줬다.`:e.end==='stopped'?'내가 찾아간 날, 선배는 받은 돈을 돌려줬다.':e.end==='judged'?`선배는 ${b.v}명의 돈을 갚지 못하고 재판을 받았다.${V&&b.rv?` 그중 ${b.rv}명은 영상 속 내 말을 믿었다.`:D&&b.rv?` 그중 ${b.rv}명은 내가 나온 영상을 봤다.`:at('declined')?' 나는 영상에 나가지 않았다.':''}`:at('fled')?'선배의 재판은 아직 끝나지 않았다.':`‘${S}’ 소식은 여기까지 안다.`}
  if(t)R.push({who:e.w.who,name:N,t,n:K.at(-1).n,w:K.length})}
 return R.sort((a,b)=>b.w-a.w||b.n-a.n)}
/* what is still open tonight, as far as I know */
const hook=(o,env)=>{const e=o.E.filter(e=>!e.end&&!e.sc&&e.s==='loan'&&e.st==='owe').at(-1);return e?[env.name(e.w.who),`${when(e.due)}까지 ${won(e.left)}을 받기로 했다`]:null};
const api={SRC,add,note,has,cap,jong,yearOf,monOf,blank,tick,waiting,scene,answer,closing,hook,known,lines,person,stage,ym,when,won,say,SHOP,LOAN,FIRM,hash,fact,learn};
if(NODE){module.exports=api;return}
/* ================= the life on the screen ================= */
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,Mt=()=>root.VerdictMates,Pa=()=>root.VerdictParents,Bk=()=>root.VerdictBook,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),Jc=k=>`<i data-juice="${k}" hidden></i>`;
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));
const on=()=>!!T()&&(T().ov>=2||!T().pre&&!!T().ol)&&!S.ended,pre=()=>!!T()?.pre,O=()=>T().ol;
const begin=()=>{const t=T();t.ov=2;t.ol=blank(t.pre?.seed||1,root.VerdictPhone.now())};
function env(){const t=T(),hm=t.hm||{},met={};for(const id of Mt()?.MATES||[]){const v=t.pre?hm.v?.[id]||0:t.k?.met?.[id]?t.k.v[id]||0:hm.v?.[id]||0;if(v>0)met[id]=v}const fixed=i=>!!root.VerdictOpenCase?.fixed(i);const reach=id=>id==='sun'||(t.pre?(hm.v?.[id]||0)>0:!t.k?.gone?.[id]&&!t.k?.bye?.[id]);
 return {met,name:id=>Mt().nameOf(id),reach,mom:!!Pa()?.momHere(),dad:!!Pa()?.dadHere(),campus:t.pre&&!t.pre.hs&&root.VerdictPrologue.phase(t.pre.t,t.f)==='univ',stage:t.pre?t.pre.hs?'h':'u':'w',job:t.pre?null:root.VerdictWorkPlay?.job()||'judge',won:t.pre?t.won||0:Math.floor(S.cash),credit:!t.pre&&!!root.VerdictCredit,fixed,ap:t.ap||0,stress:t.st?.stress||0,insight:t.st?.insight||40,...(t.pre?{}:root.VerdictBorn?.envOf()||{}),near:t.pre?[]:root.VerdictOpenNear?.list?.()||[],cases:t.pre?[]:root.VerdictOpenCase?.list?.()||[]}}
/* called when time passes, and only then */
function pass(){const t0=T();/* a life begun before keeps its long story; the people of its cases live on all the same */if(t0&&!(t0.ov>=2)&&!t0.pre&&!t0.ol&&!S.ended){t0.ol=blank(t0.d?.seed||1,root.VerdictPhone.now()-1);t0.ol.old=1}if(!on()||!O())return;const n=root.VerdictPhone.now();if(n<=O().at)return;for(const [k,v] of tick(O(),n,env()))money(v,k);const w=waiting(O());if(!pre()&&w.length){const q=Ds().state().q;for(const e of w)if(!q.some(x=>x[1]==='olgo'&&x[2]===e.i))q.push(['c','olgo',e.i])}}
function money(v,key){if(!v)return;const o=O();if(o.A['$'+key])return;o.A['$'+key]=1;if(pre())T().won=Math.max(0,(T().won||0)+v);else{S.cash+=v;Bk()?.line?.('give',v)}}
const faceOf=(w,e)=>e?.s==='near'?root.VerdictOpenNear.face(e):e?.v?.f?root.VerdictOpenCase.face(e,O().at):w==='sun'?(y=>y<2017?'m1-7':y<2034?'m2-19':'m3-14')(yearOf(O().at)):w==='mom'?(Pa()?.faces?.()||[]).find(x=>x[1]==='엄마')?.[0]||'f2-7':Mt().faceId(w);
const nameOf=w=>w==='sun'?'백승우':w==='mom'?'엄마':Mt().nameOf(w),roleOf=w=>w==='sun'?'같은 과 선배':w==='mom'?'우리 집':'고등학교 친구';
const cardOf=e=>e?.s==='case'?root.VerdictOpenCase.card(e,O().at):e?.s==='near'?root.VerdictOpenNear.card(e):e?.s==='born'?root.VerdictBorn.card(e):null,card=(w,e)=>{const c=w===e?.w.who?cardOf(e):null;return `<div class="j-face mo-talk"><span class="cv-portrait">${c?.html||`<img src="./art/people/${faceOf(w,e)}.webp" alt="">`}</span><div><b>${esc(c?.n||nameOf(w))}</b><small>${esc(c?.r||roleOf(w))}</small></div></div>`};
const whyBox=L=>L.length>1?`<details class="ol-why"><summary>왜 지금 이 일이 생겼나요?</summary><ul>${L.map(([n,x])=>`<li><small>${when(n)}</small> ${esc(x)}</li>`).join('')}</ul></details>`:'';
function show(q){const e=q?O()?.E.find(e=>e.i===q[2]):waiting(O())[0];if(!e||e.end||!e.sc){if(q){Ds().state().q.shift();save();return Ds().next()}return false}const v=env(),s=scene(O(),e,v);ui.ol=e.i;
 modal(s.n,`${Jc('witness')}${card(s.who,e)}<p class="fi-lead">${esc(s.t)}</p><p class="qk-q">${esc(s.q)}</p><div class="qk-opts">${s.o.map((c,i)=>`<button class="qk-opt" style="--i:${i}" data-action="olPick" data-i="${i}" ${c.days&&v.ap<c.days?'disabled data-why="이번 달에는 남은 날이 없어요."':c.cost&&v.won<c.cost?pre()?'disabled data-why="모은 돈이 모자라요."':root.VerdictMarket.short(c.cost):''}><span><span>${esc(c.l)}</span>${c.cost?`<b>${won(c.cost)} · 지금 ${won(Math.max(0,v.won))}</b>`:c.days?`<b>이번 달 활동 ${c.days}번을 써요</b>`:''}</span></button>`).join('')}</div>${whyBox(s.why)}`,'<span hidden></span>');return true}
function pick(i){const id_=ui.ol,o=O(),r=answer(o,ui.ol,i,env());if(!r)return;if(r.no)return toast(r.no);if(r.out)money(-r.out,`${ui.ol}:out:${r.sc}:${o.at}`);if(r.in&&!r.home)money(r.in,`${ui.ol}:in:${r.sc}:${o.at}`);for(const [k,v] of r.pay||[])money(v,k);
 const t=T();if(r.days)Mo().spend(r.days,'field');if(r.act&&r.src==='born')root.VerdictBorn.apply(r.act);else if(r.act?.near)root.VerdictOpenNear?.apply(r.act.near);else if(r.act)root.VerdictOpenCase?.apply(r.act);if(r.tr&&r.src==='loan'){if(t.pre){const v=Mt().state().v;v[r.who]=cap((v[r.who]||0)+r.tr,0,100)}else if(t.k?.met?.[r.who])root.VerdictCircle.bump(t.k,r.who,r.tr,t.m)}
 root.VerdictLog?.add('pick',`ol:${ui.ol}:${r.sc}`,i);if(!pre()&&!r.again){const q=Ds().state().q,k=q.findIndex(x=>x[1]==='olgo'&&x[2]===ui.ol);if(k>=0)q.splice(k,1)}
 const d=Mo().change(t.st,r.fx,pre()?.5:undefined),id=ui.ol;ui.ol=null;save();
 modal(r.n,`${Jc('echo')}${card(r.who,o.E.find(e=>e.i===id_))}<blockquote class="t4-excerpt t4-reveal-a">${esc(r.x)}</blockquote>${r.out||r.in&&!r.home?`<p class="cr-result">${r.out?`나간 돈 ${won(r.out)}`:`들어온 돈 ${won(r.in)}`}</p>`:''}${Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''}`,r.again?'<button class="btn primary full" data-action="olAgain">다시 정한다 ▶</button>':`<button class="btn primary full" data-action="${T().pre?.hs?'hsGo':pre()?'olOn':'dsNext'}">${!pre()&&Ds().pending()?'계속 ▶':'돌아가기 ▶'}</button>`);if(r.again)ui.olA=id}
const pop=()=>on()&&!!O()&&!!waiting(O()).length&&show();
/* the record: what was asked, what I answered, what I heard afterwards */
function record(){if(!T()||!O())return '';const o=O(),L=o.E.filter(e=>known(o,e).length).slice(-12).reverse();if(!L.length)return '';return `<h4>이어지는 일</h4><div class="ol-rec">${L.map(e=>{const K=lines(o,e);return `<details><summary>${cardOf(e)?cardOf(e).html||`<img src="./art/people/${faceOf(e.w.who,e)}.webp" alt="">`:`<img src="./art/people/${faceOf(e.w.who)}.webp" alt="">`}<span><b>${esc(SRC[e.s].name(e,env()))}</b><small>${esc(K.at(-1)[1])}</small></span></summary><ol>${K.map(([n,x])=>`<li><small>${when(n)}</small> ${esc(x)}</li>`).join('')}</ol></details>`}).join('')}</div>`}
const later=()=>{if(!T()||!O())return [];return closing(O(),env()).filter((x,i,L)=>L.findIndex(y=>y.who===x.who)===i).sort((a,b)=>b.w-a.w).slice(0,5).map(x=>({name:x.name,img:faceOf(x.who,O().E.find(e=>e.i===x.e)),text:x.t}))};
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action;if(!/^ol[A-Z]/.test(a||'')||el.disabled||!T())return before(e);e.preventDefault();({olPick:()=>pick(+el.dataset.i),olAgain:()=>{const q=!pre()&&Ds().state().q[0];show(q&&q[1]==='olgo'?q:null)},olOn:()=>{if(!pop()){if(root.VerdictService?.duty())root.VerdictBorn.serve();else Mo().arrive()}}})[a]?.()};
root.VerdictOpen={...api,on,taken:i=>!!T()?.ol?.E.some(e=>e.s==='case'&&e.x.i===i),begin,pass,pop,show,record,later,hook:()=>on()&&O()?hook(O(),env()):null,title:q=>{const e=O()?.E.find(e=>e.i===q[2]);return e?.sc?scene(O(),e,env()).n:'소식'},sub:q=>{const e=O()?.E.find(e=>e.i===q[2]);return e?e.s==='case'?'내가 맡았던 사건':e.s==='near'?'내 주변 사람':e.s==='born'?({come:'먼저 온 사람',child:'우리 집',army:'옛날 사람'})[e.mt]||'일터':nameOf(e.w.who):''}};
})(typeof window!=='undefined'?window:globalThis);
