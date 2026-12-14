/* THE VERDICT v12.4 — 삶의 결정 엔진 (순수 함수: 저장 객체 S와 게임 달력의 날짜만 받는다)
 * 설계: docs/LIFE_DECISIONS_PLAN.md (Codex 독립 심사 반영)
 * - 시간은 게임 달력(today()) 기준이고 "정확히 그날"이 아니라 "기한이 지났는가"로 판정한다. 같은 날 여러 번 불러도 결과가 같다.
 * - 결정은 강제 팝업이 아니라 S.life.pending에 쌓이고, 홈에서 열린다. 방치하면 게임일이 지나면서 자동 선택된다.
 * - 결과 굴림은 S.life.seed(독립 고정 시드)만 쓴다. 판결 점수에는 닿지 않는다.
 */
(function(root,factory){const api=factory(root&&root.VERDICT_LIFE_DECISIONS||(typeof require==='function'?require('./life_decisions.js'):null));if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.VerdictLife=api;})(typeof window!=='undefined'?window:null,function(DATA){
'use strict';
const CARDS=DATA?DATA.CARDS:[],SLOTS=DATA?DATA.SLOTS:[];
const DAILY_GAP=60,MILESTONE_WAIT=7,DAILY_WAIT=14,CASH_FLOOR=-5000,MONTHS_CAP=6,DEFAULT_SALARY=340;
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const hashOf=v=>{let x=2166136261;for(const ch of String(v))x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;return x>>>0};
const unit=v=>(hashOf(v)%100000)/100000;
const fin=(v,d)=>(typeof v==='number'||(typeof v==='string'&&v.trim()!==''))&&Number.isFinite(Number(v))?Number(v):d;
const byId=id=>CARDS.find(c=>c.id===id)||null;
const careerYears=day=>Math.floor(Math.max(0,fin(day,0))/365);
const JOSA={'이':['이','가'],'은':['은','는'],'을':['을','를'],'과':['과','와']};
const josa=(name,kind)=>{const last=String(name).slice(-1),code=last.charCodeAt(0)-44032,has=code>=0&&code<11172&&code%28!==0;return (JOSA[kind]||[kind,kind])[has?0:1]};
// "{who}" 와 "{who|이}" 를 가까운 사람의 이름으로 바꾼다
function fill(text,whoId,npc){
 const name=(npc&&whoId&&npc[whoId]&&npc[whoId].name)||'그 사람';
 return String(text).replace(/\{who(?:\|([이은을과]))?\}/g,(m,j)=>j?name+josa(name,j):name);
}

/* ---------- 저장 칸 정리 (신규·로드·가져오기 어디서 불러도 같은 결과) ---------- */
const waitOf=id=>{const c=byId(id);return c&&c.kind==='milestone'?MILESTONE_WAIT:DAILY_WAIT};
function normalize(S,day){
 if(!S)return null;
 S.cash=Math.max(CASH_FLOOR,fin(S.cash,0));            // 깨진 값·하한 아래 값은 기존 하한으로 되돌린다
 let L=S.life;if(!L||typeof L!=='object'||Array.isArray(L))L=S.life={};
 L.v=1;
 if(!Number.isFinite(Number(L.seed)))L.seed=hashOf(String(S.rng??'')+'|'+String(S.name||'')+'|life');
 L.lastDay=fin(L.lastDay,Math.floor(fin(day,0)));
 L.auto=L.auto===true;
 if(!L.done||typeof L.done!=='object'||Array.isArray(L.done))L.done={};
 if(!L.slots||typeof L.slots!=='object'||Array.isArray(L.slots))L.slots={};
 const seenP=new Set(),here=Math.floor(fin(day,L.lastDay));
 L.pending=(Array.isArray(L.pending)?L.pending:[]).filter(p=>p&&typeof p.id==='string'&&byId(p.id)&&!L.done[p.id]&&!seenP.has(p.id)&&seenP.add(p.id)).map(p=>{const since=fin(p.since,here);return {id:p.id,since,due:fin(p.due,since+waitOf(p.id)),shown:p.shown===true}});
 // 예약은 "그 카드를 실제로 확정했고, 그 선택에 나중 결과가 있는 것"만, 카드마다 하나만 남긴다
 const seenS=new Set();
 L.scheduled=(Array.isArray(L.scheduled)?L.scheduled:[]).filter(s=>{
  if(!s||typeof s.id!=='string'||typeof s.choice!=='string'||seenS.has(s.id))return false;
  const card=byId(s.id),ch=card&&card.choices.find(c=>c.id===s.choice);
  if(!ch||!ch.later||L.done[s.id]!==s.choice)return false;
  seenS.add(s.id);return true;
 }).map(s=>({id:s.id,choice:s.choice,at:fin(s.at,0),k:Number.isInteger(s.k)?s.k:-1}));
 L.flags=(Array.isArray(L.flags)?L.flags:[]).filter(f=>typeof f==='string');
 return L;
}

/* ---------- 효과 적용: 돈은 월급 6개월분 이내, 현금은 기존 하한 아래로 내리지 않는다 ---------- */
// 돈이 있어야 열리는 선택지: 모자라면 잠겨서 고를 수 없다(보이기만 한다)
const isLocked=(S,choice)=>!!(choice&&choice.needs&&choice.needs.cash!=null&&fin(S&&S.cash,0)<choice.needs.cash);
// 알아서 정할 때: 카드가 정해 둔 선택지, 잠겨 있으면 잠기지 않은 첫 선택지
function autoChoice(S,card){
 const pick=card.choices.find(c=>c.id===(card.auto||'a'));
 return pick&&!isLocked(S,pick)?pick:card.choices.find(c=>!isLocked(S,c))||null;   // 전부 잠겼으면 null
}
// 고를 수 있는 선택지가 하나도 없으면 결정 없이 넘긴다(기다리는 결정이 영원히 남아 다음 결정을 막지 않게)
function skip(S,id){const L=normalize(S);L.done[id]='-';L.pending=L.pending.filter(p=>p.id!==id)}
function applyFx(S,fx){
 const out={trimmed:false};if(!fx)return out;
 if(fx.cash){
  const cap=MONTHS_CAP*Math.max(1,fin(S.salary,DEFAULT_SALARY));
  let d=clamp(Math.round(fx.cash),-cap,cap);
  const now=fin(S.cash,0);
  if(now+d<CASH_FLOOR){d=Math.min(0,CASH_FLOOR-now);}
  if(d!==Math.round(fx.cash))out.trimmed=true;
  S.cash=now+d;
 }
 S.relations??={};
 for(const [id,n] of Object.entries(fx.rel||{}))S.relations[id]=clamp(fin(S.relations[id],20)+n,0,100);
 const t=fx.trait||{};
 if(t.prof)S.professional=clamp(fin(S.professional,50)+t.prof,0,100);
 if(t.pub)S.publicity=clamp(fin(S.publicity,0)+t.pub,0,100);
 if(t.integ)S.integrity=clamp(fin(S.integrity,50)+t.integ,0,100);
 if(fx.flag&&fx.flag.length){const L=normalize(S);for(const f of fx.flag)if(!L.flags.includes(f))L.flags.push(f)}
 return out;
}
const journal=(S,title,body)=>{if(Array.isArray(S.journal))S.journal.unshift({week:S.week||0,type:'삶의 결정',title,body})};

/* ---------- 확정 (한 번만, 멱등) ---------- */
function choose(S,id,choiceId,day,opts){
 const L=normalize(S,day),card=byId(id);
 if(!card||L.done[id]||!L.pending.some(p=>p.id===id))return null;   // 실제로 발생한 결정만 확정할 수 있다
 const choice=card.choices.find(c=>c.id===choiceId);if(!choice||isLocked(S,choice))return null;   // 잠긴 선택지는 고를 수 없다
 const r=applyFx(S,choice.fx);
 L.done[id]=choice.id;
 L.pending=L.pending.filter(p=>p.id!==id);
 if(choice.later&&Array.isArray(choice.later.outcomes)&&choice.later.outcomes.length){
  const roll=unit(L.seed+':'+id+':'+choice.id);let acc=0,k=choice.later.outcomes.length-1;
  for(let i=0;i<choice.later.outcomes.length;i++){acc+=choice.later.outcomes[i].p;if(roll<acc){k=i;break}}
  L.scheduled.push({id,choice:choice.id,at:Math.floor(fin(day,0))+choice.later.afterDays,k});
 }
 const tag=card.kind==='milestone'?'중대 결정 · '+card.slot+'년 차':'삶의 결정';
 journal(S,tag+' · '+card.title,choice.label+(opts&&opts.auto?' (알아서 정함)':'')+(r.trimmed?' · 여유가 없어 다 하지는 못했어요.':''));
 return {card,choice,trimmed:r.trimmed,auto:!!(opts&&opts.auto)};
}

/* ---------- 때가 되었는지 한 번 살핀다 (여러 번 불러도 안전) ---------- */
function eligible(S,card,L,yrs){
 if(L.done[card.id]||L.pending.some(p=>p.id===card.id))return false;
 if(card.stage&&yrs!=null&&(yrs<card.stage[0]||yrs>card.stage[1]))return false;
 const w=card.when||{},cash=fin(S.cash,0);
 if(w.cashMin!=null&&cash<w.cashMin)return false;
 if(w.cashMax!=null&&cash>w.cashMax)return false;
 if(w.flagsAll&&!w.flagsAll.every(f=>L.flags.includes(f)))return false;
 if(w.flagsNone&&w.flagsNone.some(f=>L.flags.includes(f)))return false;
 return true;
}
function tick(S,day){
 const out={changed:false,created:[],resolved:[],fired:[]};
 if(!S||S.ended)return out;
 day=Math.floor(fin(day,0));
 const before=JSON.stringify(S.life||null);
 const L=normalize(S,day),yrs=careerYears(day);
 // 1) 알려 줄 나중 결과
 for(const s of L.scheduled.slice()){
  if(day<s.at)continue;
  const card=byId(s.id),choice=card&&card.choices.find(c=>c.id===s.choice),o=choice&&choice.later&&choice.later.outcomes[s.k>=0?s.k:choice.later.outcomes.length-1];
  L.scheduled=L.scheduled.filter(x=>x!==s);
  if(!o)continue;
  applyFx(S,o.fx);
  journal(S,'그 뒤 소식 · '+card.title,o.text);
  if(card.who&&Array.isArray(S.msgs))S.msgs.unshift({week:S.week||0,at:Date.now(),from:card.who,body:o.text});
  out.fired.push({id:card.id,text:o.text});
 }
 // 2) 기한이 지난 결정은 먼저 자동으로 정한다(새 결정을 만들기 전에)
 for(const p of L.pending.slice()){
  if(day>=p.due){const card=byId(p.id),pick=card&&autoChoice(S,card);if(card&&!pick){skip(S,p.id);continue}const res=card&&choose(S,p.id,pick.id,day,{auto:true});if(res)out.resolved.push(p.id)}
 }
 // 3) 새 결정 (한 번에 하나, 기다리는 결정이 있으면 새로 만들지 않는다)
 if(!L.pending.length){
  let made=null;
  for(const n of SLOTS){
   if(n>yrs||n>40||L.slots[n])continue;
   if(yrs>n+4){L.slots[n]='missed';continue}          // 이미 지나간 마디(옛 저장)는 한꺼번에 쏟지 않는다
   const pool=CARDS.filter(c=>c.kind==='milestone'&&c.slot===n&&eligible(S,c,L,null));
   if(!pool.length){L.slots[n]='none';continue}
   made=pool[hashOf(L.seed+':slot:'+n)%pool.length];L.slots[n]=made.id;break;
  }
  if(made){L.pending.push({id:made.id,since:day,due:day+MILESTONE_WAIT,shown:false});L.lastDay=day;out.created.push(made.id)}
  else if(day-L.lastDay>=DAILY_GAP){
   const pool=CARDS.filter(c=>c.kind==='daily'&&eligible(S,c,L,yrs));
   if(pool.length){
    const tw=pool.reduce((n,c)=>n+(c.weight||1),0);let r=unit(L.seed+':daily:'+day)*tw,pick=pool[pool.length-1];
    for(const c of pool){r-=(c.weight||1);if(r<0){pick=c;break}}
    L.pending.push({id:pick.id,since:day,due:day+DAILY_WAIT,shown:false});L.lastDay=day;out.created.push(pick.id);
   }
  }
 }
 // 4) 알아서 맡기기를 켰으면 기다리는 결정을 바로 정한다
 if(L.auto)for(const p of L.pending.slice()){
  const card=byId(p.id),pick=card&&autoChoice(S,card);if(card&&!pick){skip(S,p.id);continue}const res=card&&choose(S,p.id,pick.id,day,{auto:true});if(res)out.resolved.push(p.id);
 }
 out.changed=before!==JSON.stringify(S.life);
 return out;
}
const pendingOf=S=>(S&&S.life&&Array.isArray(S.life.pending)?S.life.pending:[]).map(p=>({...p,card:byId(p.id)})).filter(p=>p.card);
// 결정 창을 한 번 띄웠다고 표시한다(중대 결정 팝업은 한 번만)
function markShown(S,id){const L=normalize(S);const p=L.pending.find(x=>x.id===id);if(!p||p.shown)return false;p.shown=true;return true}
function setAuto(S,on,day){normalize(S,day).auto=!!on;return S.life.auto}
// 검사용: 선택지가 바꾸는 항목을 숫자 칸으로 펼친다(돈은 100만 원 단위)
const DIMS=['cash','prof','pub','integ','hyun','senior','jiyu','soo','jun','reporter'];
function flat(fx){
 fx=fx||{};const t=fx.trait||{},rel=fx.rel||{};
 return [fx.cash?fx.cash/100:0,t.prof||0,t.pub||0,t.integ||0,rel.hyun||0,rel.senior||0,rel.jiyu||0,rel.soo||0,rel.jun||0,rel.reporter||0];
}
const vectorOf=choice=>flat(choice.fx);
// 나중 결과까지 확률로 평균 낸 값(균형 검사용)
function expectedVector(choice){
 const v=flat(choice.fx);
 for(const o of (choice.later&&choice.later.outcomes)||[]){const f=flat(o.fx);for(let i=0;i<v.length;i++)v[i]+=o.p*f[i]}
 return v;
}
return Object.freeze({CARDS,SLOTS,DAILY_GAP,MILESTONE_WAIT,DAILY_WAIT,CASH_FLOOR,MONTHS_CAP,hashOf,unit,josa,fill,byId,careerYears,normalize,applyFx,choose,tick,pendingOf,setAuto,isLocked,autoChoice,skip,markShown,vectorOf,expectedVector,DIMS});
});
