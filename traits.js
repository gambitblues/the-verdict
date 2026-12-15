/* THE VERDICT v12.3 — 판사의 특성 4개와 임관 시작 카드
 *   신망 = S.professional · 여론 = S.publicity · 인맥 = 관계 상위 5명 평균(파생) · 청렴 = S.integrity(숨김, 새로 추가)
 * 특성은 결과를 정하지 않고 "일어날 확률"만 조금 기울인다. 판결 점수에는 닿지 않는다.
 * 설계: docs/TRAITS_START_CARDS_PLAN.md (Codex 독립 심사 반영). 모든 함수는 state를 받아서 테스트할 수 있다.
 */
(function(root,factory){const api=factory(root&&root.VERDICT_START_CARDS||(typeof require==='function'?require('./start_cards.js'):null));if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.VerdictTraits=api;})(typeof window!=='undefined'?window:null,function(DATA){
'use strict';
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const hashOf=v=>{let x=2166136261;for(const ch of String(v))x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;return x>>>0};
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const CARDS=DATA?DATA.CARDS:[],GROUPS=DATA?DATA.GROUPS:[],TEMPERS=DATA?DATA.TEMPERS||[]:[];
const REL_DEFAULT=20,NET_TOP=5,SHIFT_MAX=0.15,P_MIN=0.03,P_MAX=0.85;

/* ---------- 특성 읽기 ---------- */
// 저장·가져오기에서 온 값이 문자열·null·빈 값이어도 숫자 0~100으로 읽는다(없으면 50).
const num=(v,d)=>(typeof v==='number'||(typeof v==='string'&&v.trim()!==''))&&Number.isFinite(Number(v))?Number(v):d;
const integrity=s=>clamp(num(s?.integrity,50),0,100);
function network(s){
 const v=Object.values(s?.relations||{}).map(Number).filter(Number.isFinite).sort((a,b)=>b-a).slice(0,NET_TOP);
 while(v.length<NET_TOP)v.push(REL_DEFAULT);
 return v.reduce((n,x)=>n+x,0)/NET_TOP;
}
function ensure(s){if(!s)return s;s.integrity=integrity(s);return s}
function addIntegrity(s,delta){ensure(s);s.integrity=clamp(s.integrity+delta,0,100);return s.integrity}

/* ---------- 판사 성향(v12.6): 시작 때 1장, 적용 뒤에는 바꾸지 않는다. 적용 전·옛 저장은 아무 영향이 없다 ---------- */
const temperById=id=>TEMPERS.find(t=>t.id===id)||null;
const temperOf=s=>s?.temper&&s.temper.applied?temperById(s.temper.picked):null;
const knob=(s,name,d)=>{const v=Number(temperOf(s)?.knobs?.[name]);return Number.isFinite(v)?v:d};
function applyFx(s,fx){
 ensure(s);fx=fx||{};
 if(fx.prof)s.professional=clamp((Number.isFinite(Number(s.professional))?Number(s.professional):50)+fx.prof,0,100);
 if(fx.pub)s.publicity=clamp((Number.isFinite(Number(s.publicity))?Number(s.publicity):0)+fx.pub,0,100);
 if(fx.integ)s.integrity=clamp(s.integrity+fx.integ,0,100);
 s.relations??={};
 for(const [id,d] of Object.entries(fx.rel||{})){
  s.relations[id]=clamp((s.relations[id]??REL_DEFAULT)+d,0,100);
  if(s.relSeen&&id in s.relSeen)s.relSeen[id]=s.relations[id];
 }
}
function temperOffer(s){
 if(!s||!TEMPERS.length)return null;
 if(!s.temper||typeof s.temper!=='object')s.temper={picked:TEMPERS[0].id,applied:false};
 if(!temperById(s.temper.picked))s.temper.picked=TEMPERS[0].id;
 return s.temper;
}
function temperPick(s,id){const t=s?.temper;if(!t||t.applied||!temperById(id))return false;t.picked=id;return true}
function temperConfirm(s){
 const t=temperOffer(s);if(!t||t.applied)return null;
 const def=temperById(t.picked);t.applied=true;applyFx(s,def.fx);return def;
}
// 하루 신문 횟수·기일 대기·겁먹은 증인 얼버무림에 쓰는 분위기 값 (성향이 없으면 기본값)
const qpdFor=(s,base)=>Math.max(3,base+knob(s,'qpd',0));
const waitFor=(s,ms)=>Math.round(ms*knob(s,'wait',1));
const vagueFor=(s,v)=>(v>0&&v<99)?clamp(v+knob(s,'vague',0),0,3):v;

/* ---------- 확률 기울이기: 효과는 모두 더한 뒤 한 번만 제한한다 ---------- */
// 청탁 문자가 올 확률 이동 폭(−0.15 ~ +0.15). 인맥이 넓을수록 +, 청렴이 높을수록 −.
function pressureShift(s){
 const net=clamp((network(s)-45)/55,-1,1),integ=clamp((50-integrity(s))/50,-1,1);
 return clamp(SHIFT_MAX*clamp(net*0.5+integ*0.5,-1,1)+knob(s,'pressure',0),-SHIFT_MAX,SHIFT_MAX);
}
const adjust=(s,base)=>clamp(base+pressureShift(s),P_MIN,P_MAX);
// 문자 발신자 가중치: 관계가 높은 사람이 조금 더 자주(최대 2:1). 후보 고정 선택은 하지 않는다.
const textWeight=(s,from)=>0.67+0.66*clamp((Number(s?.relations?.[from])||0)/100,0,1);
function weightedIndex(list,unit,weightOf){
 if(!list.length)return -1;
 const w=list.map(weightOf),total=w.reduce((n,x)=>n+x,0);let r=clamp(unit,0,0.999999)*total;
 for(let i=0;i<w.length;i++){r-=w[i];if(r<0)return i}
 return list.length-1;
}

/* ---------- 시작 카드 ---------- */
const byId=id=>CARDS.find(c=>c.id===id)||null;
// 처음 한 번만 갈래마다 1장씩 3장을 뽑아 저장한다. 화면을 다시 그려도 바뀌지 않는다.
function offer(s,seed){
 if(!s)return null;
 if(s.startCard&&Array.isArray(s.startCard.offered)&&s.startCard.offered.length)return s.startCard;
 const base=String(seed??Date.now());
 const offered=GROUPS.map(([g],i)=>{const pool=CARDS.filter(c=>c.group===g);return pool.length?pool[hashOf(base+':'+g+':'+i)%pool.length].id:null}).filter(Boolean);
 s.startCard={seed:base,offered,picked:offered[0]||null,applied:false};
 return s.startCard;
}
function pick(s,id){const sc=s?.startCard;if(!sc||sc.applied||!sc.offered.includes(id))return false;sc.picked=id;return true}
// 시작 버튼을 누를 때 한 번만 적용한다(이미 적용했으면 아무것도 하지 않는다).
function confirm(s){
 if(s&&s.temper)temperConfirm(s);   // 화면에서 성향 카드를 보여 준 상태(s.temper 있음)에서만 적용
 const sc=s?.startCard;if(!sc||sc.applied)return null;
 const valid=(Array.isArray(sc.offered)?sc.offered:[]).filter(id=>byId(id));
 if(!valid.length)return null;                                   // 깨진 카드 기록은 "적용됨"으로 굳히지 않는다
 const card=byId(valid.includes(sc.picked)?sc.picked:valid[0]);
 sc.picked=card.id;sc.applied=true;ensure(s);
 const fx=card.fx||{};
 if(fx.prof)s.professional=clamp((Number.isFinite(Number(s.professional))?Number(s.professional):50)+fx.prof,0,100);
 if(fx.pub)s.publicity=clamp((Number.isFinite(Number(s.publicity))?Number(s.publicity):0)+fx.pub,0,100);
 if(fx.integ)s.integrity=clamp(s.integrity+fx.integ,0,100);
 s.relations??={};
 for(const [id,d] of Object.entries(fx.rel||{})){
  s.relations[id]=clamp((s.relations[id]??REL_DEFAULT)+d,0,100);
  if(s.relSeen&&id in s.relSeen)s.relSeen[id]=s.relations[id];   // 카드의 시작 변화는 "새 소식"으로 보이지 않게 한다
 }
 return card;
}
// 카드가 시작값을 얼마나 바꾸는지(검사용): 항목별 숫자 벡터
const DIMS=['prof','pub','integ','hyun','senior','jiyu','soo','jun'];
const vectorOf=c=>DIMS.map(k=>k in (c.fx?.rel||{})?c.fx.rel[k]:(c.fx?.[k]||0));

/* ---------- 화면 조각 (브라우저에서만 쓴다) ---------- */
const whoName=id=>{try{const n=typeof NPC!=='undefined'&&NPC[id]?.name;return n?String(n):'가까운 사람'}catch{return '가까운 사람'}};
function words(c){
 const out=[];const f=c.fx||{};
 const tag=(v,name)=>out.push((v>0?'▲ ':'▽ ')+name);
 if(f.prof)tag(f.prof,'법원 안의 신망');
 if(f.pub)tag(f.pub,'세상의 관심');
 if(f.integ)tag(f.integ,'원칙을 지키는 힘');
 for(const [id,v] of Object.entries(f.rel||{}))tag(v,whoName(id)+' 관계');
 return out;
}
function temperHtml(s){
 const t=temperOffer(s);if(!t||t.applied)return '';
 const items=TEMPERS.map(c=>{
  const on=t.picked===c.id;
  return '<button type="button" class="start-card temper-card'+(on?' selected':'')+'" data-action="temperPick" data-id="'+esc(c.id)+'" aria-pressed="'+on+'"><small>판사 성향</small><b>'+esc(c.title)+'</b><span>'+esc(c.line)+'</span><em>'+words(c).map(esc).join(' · ')+'</em></button>';
 }).join('');
 return '<div class="start-cards"><div class="onboard-choice-head"><strong>판사 성향</strong><small>다섯 가지 중 하나 · 재판 분위기가 달라져요 · 시작 때만 고를 수 있어요</small></div><div class="start-card-list">'+items+'</div></div>';
}
function cardsHtml(s){
 const sc=offer(s);if(!sc||!sc.offered.length)return temperHtml(s);
 const items=sc.offered.map(id=>byId(id)).filter(Boolean).map(c=>{
  const on=sc.picked===c.id;
  const grp=(GROUPS.find(g=>g[0]===c.group)||[0,''])[1];
  return '<button type="button" class="start-card'+(on?' selected':'')+'" data-action="startCardPick" data-id="'+esc(c.id)+'" aria-pressed="'+on+'"><small>'+esc(grp)+'</small><b>'+esc(c.title)+'</b><span>'+esc(c.line)+'</span><em>'+words(c).map(esc).join(' · ')+'</em></button>';
 }).join('');
 return temperHtml(s)+'<div class="start-cards"><div class="onboard-choice-head"><strong>임관 배경</strong><small>세 장 중 하나 · 시작 때만 고를 수 있어요</small></div><div class="start-card-list">'+items+'</div></div>';
}

return Object.freeze({clamp,hashOf,integrity,network,ensure,addIntegrity,pressureShift,adjust,textWeight,weightedIndex,offer,pick,confirm,TEMPERS,temperById,temperOf,temperOffer,temperPick,temperConfirm,temperHtml,knob,qpdFor,waitFor,vagueFor,byId,vectorOf,DIMS,cardsHtml,words,P_MIN,P_MAX,SHIFT_MAX});
});
