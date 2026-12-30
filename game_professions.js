/* THE VERDICT — legal careers, law firms, first docket, fame and the focused courtroom layout. */

;/* legal_world_v25.js */
/* THE VERDICT v2.5 — persistent judiciary ecosystem, law firms and weighted representation */
'use strict';
(()=>{
const FIRMS=[
{id:'haeon',name:'김앤장 법률사무소',tier:5,kind:'대형',research:94,fee:90},
{id:'seojin',name:'법무법인 태평양',tier:5,kind:'대형',research:91,fee:87},
{id:'yulrim',name:'법무법인 광장',tier:4,kind:'중대형',research:84,fee:74},
{id:'mirae',name:'법무법인 세종',tier:4,kind:'중대형',research:79,fee:71},
{id:'jipyeong',name:'법무법인 지평',tier:3,kind:'중형',research:72,fee:54},
{id:'jungwon',name:'법률사무소 정원',tier:3,kind:'전문',research:69,fee:46},
{id:'nurim',name:'법률사무소 누림',tier:2,kind:'소형',research:58,fee:31},
{id:'sarang',name:'법률사무소 새길',tier:2,kind:'소형',research:51,fee:25},
{id:'public',name:'국선변호인 명부',tier:1,kind:'국선',research:43,fee:0}
];
const expCap=n=>Math.min(100,Math.max(0,Math.round(Number(n)||0)));
const pick=xs=>xs[Math.min(xs.length-1,Math.floor(rand()*xs.length))];
function world(){
 if(!S.legalWorld)S.legalWorld={version:1,firms:FIRMS.map(x=>({...x})),people:[],careerLog:[],cases:{},lastCareerYear:year(),firstFour:false,firstFourAttempted:false};
 return S.legalWorld;
}
function profession(id,role){
 const p=NPC[id];if(!p)return;
 p.legalCareer??={role,startedYear:year()-Math.floor(rand()*22),years:0,trialSkill:expCap(35+rand()*63),evidenceSkill:expCap(30+rand()*66),ethics:expCap(50+rand()*50),demand:expCap(28+rand()*67),careerHistory:[]};
 const lc=p.legalCareer;lc.role=role;lc.years=Math.max(0,year()-lc.startedYear);
 const relevant=role==='judge'?'판사':role==='prosecutor'?'검사':'변호사';
 p.career=relevant;p.role=relevant;p.socialStatus='법조계';
 if(role==='lawyer'&&!lc.firmId)lc.firmId=pick(FIRMS.filter(x=>x.id!=='public')).id;
 if(!lc.careerHistory.length)lc.careerHistory.push({year:year(),role,firmId:lc.firmId||null,reason:'최초 등록'});
}
function generate(role){
 const id=freshNPC(role==='judge'?'법관':role==='prosecutor'?'검사':'변호사',Math.max(1,S.caseSerial+1),'law');
 profession(id,role);world().people.push(id);
 const p=NPC[id],minAge=role==='judge'?34:role==='prosecutor'?27:26,ageNow=year()-p.bornYear;
 if(ageNow<minAge){p.bornYear=year()-(minAge+Math.floor(rand()*9));p.ageAtStart=year()-p.bornYear;}
 /* the bench and the prosecution have a last day (65 and 63); a lawyer may go on into the seventies */
 const top=role==='judge'?62:role==='prosecutor'?59:71;if(year()-p.bornYear>top){p.bornYear=year()-(top-Math.floor(rand()*18));p.ageAtStart=year()-p.bornYear}
 const maxExperience=Math.max(0,year()-p.bornYear-25);
 p.legalCareer.startedYear=year()-Math.min(maxExperience,Math.floor(rand()*20));
 p.legalCareer.years=year()-p.legalCareer.startedYear;
 p.legalCareer.trialSkill=expCap(25+p.proficiency*.72+rand()*19);
 p.legalCareer.evidenceSkill=expCap(28+p.proficiency*.65+rand()*22);
 p.legalCareer.demand=expCap(25+rand()*65);
 lawful(p);return id;
}
/* v18 nobody sits on the bench with a school diploma and a year at a shop counter: made for the law, so schooled for it (people_facts.js) */
function lawful(p){const role=p?.legalCareer?.role,job=role==='judge'?'판사':role==='prosecutor'?'검사':'변호사';if(!role||!window.VerdictFacts)return;if(p.pin?.deg&&/졸$|고교|전문/.test(p.degree||''))delete p.pin.deg;window.VerdictFacts.fit(p,year(),{job});for(const h of p.jobHistory||[])if(!/판사|검사|변호사|법원|검찰|재판연구원/.test(h.job))h.job=job}
function pool(role){const w=world();return w.people.filter(id=>NPC[id]?.legalCareer?.role===role&&NPC[id]?.alive!==false)}
window.VerdictProfessions={lawful,generate:role=>generate(role),pool:role=>pool(role),skill:id=>NPC[id]?.legalCareer};
function ensurePopulation(n){
 const active=Math.max(1,n||1),targets={judge:Math.max(0,Math.ceil(active*.6)-1),prosecutor:active,lawyer:active*2};
 for(const id of world().people){const p=NPC[id];if(p?.legalCareer&&(/초졸|중졸|고졸|전문학사/.test(p.degree||'')||p.jobHistory?.some(h=>!/판사|검사|변호사|법원|검찰|재판연구원/.test(h.job))))lawful(p)}
 for(const [role,target]of Object.entries(targets)){let list=pool(role);for(let i=list.length;i<target;i++)generate(role)}
 return targets;
}
function selectProsecutor(c){
 const list=pool('prosecutor');if(!list.length)return null;
 // Strong candidates tend to receive complex cases, but assignments still vary.
 const weighted=list.map(id=>{const skill=NPC[id].legalCareer.trialSkill;return {id,w:1+(c.importance>=4?Math.floor(skill/24):1)}}),sum=weighted.reduce((v,a)=>v+a.w,0);
 let draw=Math.floor(rand()*sum);for(const a of weighted){draw-=a.w;if(draw<0)return a.id}return list[0];
}
function defendantResources(p){
 const wealth=expCap(p?.wealth??35),parent=expCap(p?.parentWealth??p?.parentWealthScore??35);
 const social=/(기업|대표|공직|전문직|법조|연예)/.test(String(p?.socialStatus||''))?14:0;
 return Math.min(100,Math.round(wealth*.66+parent*.22+social));
}
function selectCounsel(p,excluded=[]){
 let list=pool('lawyer').filter(id=>!excluded.includes(id));if(!list.length)list=pool('lawyer');
 if(!list.length)return null;
 const budget=defendantResources(p),publicNeed=budget<27,afford=Math.max(12,budget*1.07+11);
 const candidates=list.map(id=>{
  const x=NPC[id].legalCareer,firm=FIRMS.find(f=>f.id===x.firmId)||FIRMS[8];
  const eligible=publicNeed||firm.fee<=afford;
  const fit=(eligible?5:0)+Math.max(1,Math.round(11-Math.abs(firm.fee-afford)/9))+(x.demand/24)+(Math.min(100,x.fame||0)/28)+rand()*3;
  return {id,score:fit,firm}
 }).sort((a,b)=>b.score-a.score);
 let chosen=publicNeed?candidates.filter(x=>x.firm.tier<=2)[0]||candidates[0]:candidates[0];
 const lawyer=NPC[chosen.id],lc=lawyer.legalCareer;
 const arrangement=publicNeed?'국선변호인':'사선변호인';
 // Appointment as public defender does not require that the attorney is inherently unskilled.
 return {id:chosen.id,arrangement,resources:budget,firmId:arrangement==='국선변호인'?'public':lc.firmId};
}
function defensePerformance(id,firmId){
 const x=NPC[id].legalCareer,f=FIRMS.find(z=>z.id===firmId)||FIRMS[8];
 const quality=expCap(x.trialSkill*.52+x.evidenceSkill*.27+f.research*.16+Math.min(20,x.years)*.25);
 const issues=quality>=78?3:quality>=58?2:1;
 return {quality,issues,firmName:f.name,firmTier:f.tier,experience:x.years};
}
function assign(c){
 if(!c||c.legalRepresentation)return;
 const w=world(),targets=ensurePopulation(openCases().length);
 const defendant=NPC[c.kind==='criminal'?c.who[0]:c.who[1]];
 if(!defendant)return;
 if(defendant.parentWealth==null)defendant.parentWealth=expCap(defendant.wealth*.65+rand()*45);
 const pro=c.kind==='criminal'?selectProsecutor(c):null;
 const defense=selectCounsel(defendant),claimant=c.kind==='civil'?selectCounsel(NPC[c.who[0]],[defense?.id]):null;
 if(!defense)return;
 const originalSide=[...c.side],def=defensePerformance(defense.id,defense.firmId);
 if(pro){c.side[0]=pro;c.story.prosecutor={...c.story.prosecutor,id:pro,years:NPC[pro].legalCareer.years,trialSkill:NPC[pro].legalCareer.trialSkill};c.story.lawyerA={...c.story.lawyerA,id:pro,quality:NPC[pro].legalCareer.trialSkill,years:NPC[pro].legalCareer.years};}
 else if(claimant){c.side[0]=claimant.id;c.story.lawyerA={...c.story.lawyerA,id:claimant.id,quality:defensePerformance(claimant.id,claimant.firmId).quality};}
 c.side[1]=defense.id;
 // The story engine wrote stage speakers before representation was allocated.
 // Update those speaker references atomically; otherwise old attorneys appear as witnesses.
 const replacement=new Map([[originalSide[0],c.side[0]],[originalSide[1],c.side[1]]]);
 for(const stage of c.stages||[])for(const action of stage.actions||[]){
  const mapped=replacement.get(action.who);if(mapped&&mapped!==action.who)action.who=mapped;
 }
 if(c.story?.witness&&c.side.includes(c.story.witness)){const id=freshNPC('사실관계 참고인',Math.max(1,S.caseSerial),'witness');c.story.witness=id;}
 c.story.lawyerB={...c.story.lawyerB,id:defense.id,years:def.experience,quality:def.quality,funding:defense.arrangement};
 const prosecutor=pro?NPC[pro].legalCareer:null;
 const challengePoints=(c.story?.evidenceDetails||[]).slice(0,def.issues).map((e,i)=>({
  evidence:e.title,point:i===0?'작성·획득 경위와 원본을 대조':i===1?'시간대와 진술의 불일치 지적':'대체 원인·제3자 개입 가능성 검토',strength:Math.max(20,Math.min(95,def.quality-Math.round(rand()*18)))
 }));
 c.legalRepresentation={
  judgePoolCount:targets.judge+1,prosecutor:pro,prosecutorExperience:prosecutor?.years||0,prosecutorSkill:prosecutor?.trialSkill||0,
  claimant:claimant?.id||null,defendant:defense.id,attorneyTier:def.firmTier,firmName:def.firmName,
  arrangement:defense.arrangement,clientWealth:defendant.wealth||0,parentWealth:defendant.parentWealth,
  socialStatus:defendant.socialStatus,quality:def.quality,experience:def.experience,challengePoints,
  originalSide,assignedYear:year()
 };
 w.cases[c.id]={side:[...c.side],firms:{defense:def.firmName},assignedYear:year()};
 remember(defense.id,'변론 수임',c.name+' · '+defense.arrangement+' · '+def.firmName,c.id);
 if(pro)remember(pro,'공소 유지',c.name+' · 공판 검사 배당',c.id);
}

function repairLegacyCounselRefs(){
 let changed=0;
 for(const c of CASES){
  const r=c.legalRepresentation;if(!r?.originalSide?.length||!c.stages)continue;
  const replace=new Map([[r.originalSide[0],c.side[0]],[r.originalSide[1],c.side[1]]]);
  for(const stage of c.stages)for(const a of stage.actions||[]){
   const mapped=replace.get(a.who);
   if(mapped&&mapped!==a.who){a.who=mapped;changed++}
  }
 }
 if(changed)save();
 return changed;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',repairLegacyCounselRefs);
else repairLegacyCounselRefs();
const prevGenerate=createGeneratedCase;
createGeneratedCase=function(candidate=null,planning=null,forced=null){
 if(S.name)ensurePopulation(Math.max(1,openCases().length+1));
 const c=prevGenerate(candidate,planning,forced);
 if(c){ensurePopulation(openCases().length);assign(c);save()}
 return c;
};
function yearlyCareer(){
 const w=world(),thisYear=year();if(w.lastCareerYear>=thisYear)return;
 for(const id of [...w.people]){
  const p=NPC[id];if(!p||p.alive===false)continue;const c=p.legalCareer;if(!c)continue;
  c.years=Math.max(0,thisYear-c.startedYear);c.trialSkill=expCap(c.trialSkill+Math.floor(rand()*5)-1);
  c.demand=expCap(c.demand+Math.floor(rand()*11)-5);
  c.fame=expCap((c.fame||0)-Math.max(1,Math.round((c.fame||0)/26))); // Public attention slowly fades; skill persists.
  let next=null,reason='';
  if(c.role==='judge'&&c.years>=7&&rand()<.045){next='lawyer';reason='퇴직 후 개업'}
  if(c.role==='prosecutor'&&c.years>=5&&rand()<.055){next='lawyer';reason='검찰 퇴직 후 변호사 개업'}
  if(c.role==='lawyer'){
   const firm=FIRMS.find(x=>x.id===c.firmId);
   if(c.demand<33&&c.years>=3&&rand()<.47){c.firmId='public';reason='사선 수임 감소로 국선 사건 위주 전환';}
   else if(c.firmId==='public'&&c.demand>65&&rand()<.35){c.firmId=pick(FIRMS.filter(x=>x.id!=='public'&&x.tier<=3)).id;reason='사선 수임 회복';}
   else if(c.demand>76&&firm?.tier<=3&&rand()<.21){c.firmId=pick(FIRMS.filter(x=>x.tier>=4)).id;reason='상위 로펌으로 이직'}
   if(reason){c.careerHistory.push({year:thisYear,role:'lawyer',firmId:c.firmId,reason});remember(id,'법조인 경력',reason,'legal-career-'+thisYear)}
  }
  if(next){c.role=next;c.firmId=pick(FIRMS.filter(x=>x.id!=='public')).id;c.careerHistory.push({year:thisYear,role:next,firmId:c.firmId,reason});p.career='변호사';p.role='변호사';remember(id,'법조인 이직',reason,'legal-career-'+thisYear)}
 }
 w.lastCareerYear=thisYear;ensurePopulation(Math.max(1,openCases().length));save();
}
// Courtroom skill changes how carefully the judge must examine arguments, not objective guilt.
const originalEvaluate=StoryEngine.evaluate;
StoryEngine.evaluate=function(c,selected,decision){
 const base=originalEvaluate(c,selected,decision);
 if(!base||!c.legalRepresentation)return base;
 const r=c.legalRepresentation,flags=new Set((selected||[]).map(x=>x.flag));
 const defenseDemand=Math.max(1,Math.round((r.quality-30)/13));
 const prosecutionDemand=c.kind==='criminal'?Math.max(0,Math.round((r.prosecutorSkill-40)/18)):0;
 const dueProcess=(flags.has('cross')?1:0)+(flags.has('chain')?1:0)+(flags.has('elements')?1:0);
 const bonus=dueProcess>=2?Math.min(5,Math.round(defenseDemand/2)+prosecutionDemand):0;
 const penalty=dueProcess===0?Math.min(9,defenseDemand+prosecutionDemand):dueProcess===1?Math.min(4,Math.floor((defenseDemand+prosecutionDemand)/2)):0;
 return {...base,score:Math.min(100,Math.max(10,base.score+bonus-penalty)),
   why:(base.why||'')+' 변호인의 반박력 '+r.quality+'/100, 검사의 공소수행 '+(r.prosecutorSkill||0)+'/100을 고려할 때, 주요 반증·증거 출처 심리 '+dueProcess+'/3항목이 판결의 검토 충실도 평가에 반영됐습니다.'};
};
const prevCourtStep=courtStep;
courtStep=function(index){
 const c=CASES.find(x=>x.id===ui.caseId),st=c&&S.cases[c.id];
 const previous=st?.actions?.length||0;
 const out=prevCourtStep(index);
 if(!c?.legalRepresentation||!st||st.actions.length<=previous)return out;
 const r=c.legalRepresentation,prosecutor=r.prosecutorSkill||0,defense=r.quality||0;
 const argument=r.challengePoints[Math.min(st.phase-1,r.challengePoints.length-1)];
 const criticism=argument?argument.evidence+'에 대해 '+argument.point:'주요 증거에 대한 일반 반박';
 const dStrength=defense>=75?'기록의 구체적 모순을 제시해 추가 확인을 요청했다':defense>=50?'원본과 작성 경위를 집중 추궁했다':'증거의 신빙성에 이의를 제기했으나 구체적 반증은 제한적이었다';
 const pStrength=prosecutor>=75?'검사는 원본·제출 경위를 비교하여 반대신문에 대응했다':prosecutor>=50?'검사는 기소 내용과 제출 증거의 연관성을 설명했다':'검사의 반박은 증거 연결 부분에서 추가 보완을 요구받았다';
 const note='[변론력 반영] '+criticism+'. 변호인: '+dStrength+'. '+(c.kind==='criminal'?pStrength+'. ':'');
 st.legalDynamics??={};
 st.legalDynamics.lastArgument=note;
 st.legalDynamics.defenseQuality=defense;
 st.legalDynamics.prosecutorQuality=prosecutor;
 st.actions[st.actions.length-1].says+=' '+note;
 remember(r.defendant,'법정 변론',note,c.id);
 save();render();return out;
};
const prevAdvance=advanceWeek;
advanceWeek=function(...args){const out=prevAdvance(...args);if(S.name&&out!==false)yearlyCareer();return out};
const previousLegalNPC=popupNPC;
popupNPC=function(id){
 const p=NPC[id],lc=p?.legalCareer;
 if(!lc)return previousLegalNPC(id);
 const firm=FIRMS.find(f=>f.id===lc.firmId);
 const trail=lc.careerHistory.slice(-5).reverse().map(z=>'<p class="small">'+h(z.year)+'년 · '+h(z.role==='judge'?'판사':z.role==='prosecutor'?'검사':'변호사')+' · '+h(z.reason)+'</p>').join('');
 const panel='<div class="legal-person-card"><p><strong>현재 직역</strong> '+h(p.career)+' · 경력 '+h(lc.years)+'년</p>'+
  (firm?'<p><strong>소속</strong> '+h(firm.name)+' · 로펌 등급 '+firm.tier+'/5</p>':'')+
  '<p><strong>공소·변론 능력</strong> '+lc.trialSkill+'/100 · <strong>증거 분석</strong> '+lc.evidenceSkill+'/100</p>'+
  '<p><strong>업계 수임 평판</strong> '+lc.demand+'/100 · <strong>직업 윤리</strong> '+lc.ethics+'/100</p>'+
  '<details><summary>법조인 경력 변천</summary>'+trail+'</details></div>';
 modal(p.name+' · '+p.career,panel,'<button class="btn primary full" data-action="dismiss">닫기</button>');
};
})();


;/* initial_docket_v26.js */
/* THE VERDICT v2.6 — four distinct randomly assigned cases at new career start */
'use strict';
(()=>{
const localDate=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
let launching=false;
function isNew(){
 if(!S.name||S.week!==0||S.ended)return false;
 if(S.legalWorld?.firstFour)return false;
 if((S.generatedCases||[]).some(c=>(S.cases[c.id]?.actions||[]).length||S.cases[c.id]?.verdict))return false;
 if((S.generatedCases||[]).length>4)return false;
 return true;
}
async function ensurePack(){
 await window.VerdictV6?.ensurePack?.();
 if(CasePackEngine.pool(S).length>=80)return;
 try{
 const res=await fetch(new URL('./content-packs/beta-weekend-100-v1.json',location.href),{cache:'no-cache'});
 if(!res.ok)throw Error('팩 다운로드 실패');
 const p=await res.json();if(p.archetypes?.length!==100)throw Error('100건 무결성 오류');
 const already=(S.casePacks||[]).some(x=>x.packId===p.packId&&x.version===p.version);
 if(!already){const installed=CasePackEngine.install(S,p);if(!installed.ok)throw Error(installed.error||'팩 설치 실패')}
 }catch(e){console.warn('첫 배당 사건팩 준비 중',e)}
}
async function firstFour(){
 if(launching||!isNew())return;
 launching=true;
 try{
 await ensurePack();
 // Preserve existing judge records; suppress only untouched legacy starter cases on a genuinely new game.
 for(const c of CASES){if(c.generated||c.week>0)continue;const st=S.cases[c.id];if(st&&!st.verdict&&!(st.actions||[]).length)st.referred=true;}
 // Replace untouched generic starter cases so all four come from the curated 100-case pack.
 for(const c of CASES){if(c.generated&&!c.contentPack?.archetypeId&&S.cases[c.id]&&!S.cases[c.id].verdict&&!(S.cases[c.id].actions||[]).length)S.cases[c.id].referred=true;}
 const active=CASES.filter(c=>c.generated&&c.contentPack?.archetypeId&&S.cases[c.id]&&!S.cases[c.id].verdict&&!S.cases[c.id].referred&&c.week<=S.week);
 const chosen=new Set(active.map(c=>c.contentPack?.archetypeId).filter(Boolean));
 const pool=CasePackEngine.pool(S).filter(x=>!chosen.has(x.a.id)&&!(window.VerdictEra?.sinceYear(x.a)>year()));
 const picks=[];
 /* v13.5: drawn by the same weight as the hourly offers, and the first one is always a gripping case */
 const heat=a=>(window.VerdictHeat?.(a)||1)*(window.VerdictRipple?.load(a)??1),draw=L=>{let r=rand()*L.reduce((v,x)=>v+heat(x.a),0);for(const x of L){r-=heat(x.a);if(r<0)return x}return L.at(-1)};
 while(pool.length&&picks.length<4-active.length){const hot=picks.length?[]:pool.filter(x=>heat(x.a)>=2&&(window.VerdictHeat?.(x.a)||3)>=3),x=draw(hot.length?hot:pool);picks.push(pool.splice(pool.indexOf(x),1)[0])}
 let done=active.length;
 for(const x of picks){
  try{const c=createGeneratedCase(x);if(c)done++}
  catch(e){console.warn('첫 사건 배당 오류',x.a.id,e)}
 }
 // Controlled fallbacks: do not silently fabricate duplicate archetype cases.
 if(done<4){for(const x of pool){if(done>=4)break;try{if(createGeneratedCase(x))done++}catch(e){console.warn('대체 사건 배당 오류',e)}}}
 if(done!==4){toast('사건팩 로딩에 문제가 있습니다. 첫 배당 '+done+'/4건을 확인해 주세요.');return;}
 S.legalWorld??={};
 S.legalWorld.firstFour=true;
 S.legalWorld.firstFourWeek=S.week;
 S.legalWorld.firstFourCaseIDs=CASES.filter(c=>c.generated&&!S.cases[c.id]?.referred&&!S.cases[c.id]?.verdict).slice(-4).map(c=>c.id);
 const db=S.realtimeInbox;
 if(db?.enabled){db.acceptedByDay??={};db.acceptedByDay[localDate()]=4;}
 ui.tab='home';ui.caseId=S.legalWorld.firstFourCaseIDs[0];
 log('첫 배당','새 법관 커리어 · 4건 자동 배당','100건 사건 원형에서 중복 없이 무작위 선택');
 save();render();if(!S.turn?.pre)toast('첫 사건 4건이 재판부에 배당됐습니다.');
 }finally{launching=false}
}
const formerManifest=loadPackManifest;
loadPackManifest=async function(...args){
 const result=await formerManifest(...args);
 if(isNew())await firstFour();
 return result;
};
const formerClick=clicker;
clicker=function(e){
 const action=e.target.closest('[data-action]')?.dataset.action;
 formerClick(e);
 if(action==='start'&&S.name)firstFour().catch(err=>console.warn('시작 4건 배당 오류',err));
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(isNew())firstFour().catch(err=>console.warn(err))});
else if(isNew())firstFour().catch(err=>console.warn(err));
})();


;/* legal_fame_v28.js */
/* THE VERDICT v2.8 — fame, career legacy, media visibility and reputation */
'use strict';
(()=>{
 const priorConclude=conclude,priorNPC=popupNPC;
 const cap=v=>Math.min(100,Math.max(0,Math.round(v)));
 const htm=v=>h(String(v??''));
 function award(id,caseObj,grade,role,success){
  const p=NPC[id],lc=p?.legalCareer;if(!lc)return;
  lc.fame=cap((lc.fame||0)+Math.max(2,Math.round(caseObj.importance*2.2+(grade>=80?3:0)+(success===true?3:0))));
  lc.caseCount=(lc.caseCount||0)+1;
  lc.notableCases??=[];
  const entry={caseId:caseObj.id,title:caseObj.name,year:year(),importance:caseObj.importance,role,verdict:S.cases[caseObj.id]?.verdict,grade};
  lc.notableCases.unshift(entry);lc.notableCases=lc.notableCases.slice(0,30);
  if(success===true)lc.goodOutcomes=(lc.goodOutcomes||0)+1;
  if(success===false)lc.unsuccessfulOutcomes=(lc.unsuccessfulOutcomes||0)+1;
  const old=lc.fameLabel||'무명';
  lc.fameLabel=lc.fame>=80?'전국적 인지도':lc.fame>=55?'법조계 유명인':lc.fame>=30?'지역 법조계 주목':'일반 법조인';
  if(old!==lc.fameLabel&&lc.fame>=30){
    remember(id,'법조계 평판',lc.fameLabel+' · '+caseObj.name,caseObj.id);
    if(caseObj.importance>=4)news('법조계 인물 · '+p.name,p.name+' '+p.career+'이(가) '+caseObj.name+'으로 언론의 주목을 받았다. 법률적 실력과 대중 인지도는 구별해야 한다.','법조 뉴스');
  }
 }
 conclude=function(choice){
  const c=CASES.find(x=>x.id===ui.caseId),had=c&&S.cases[c.id]?.verdict;
  const ret=priorConclude(choice);
  if(!c||had||!S.cases[c.id]?.verdict||!c.legalRepresentation)return ret;
  const st=S.cases[c.id],r=c.legalRepresentation,criminal=c.kind==='criminal';
  const winPro=criminal?st.verdict==='guilty':st.verdict==='full';
  const winDef=criminal?st.verdict==='notguilty':st.verdict==='dismiss';
  if(r.prosecutor)award(r.prosecutor,c,st.grade,'검사',winPro);
  if(r.claimant)award(r.claimant,c,st.grade,'원고 대리인',winPro);
  if(r.defendant)award(r.defendant,c,st.grade,'피고 측 변호사',winDef);
  S.legalWorld??={};window.VerdictCareerBalance.fame(S,c.id,st.grade,c.importance);
  S.legalWorld.playerNotableCases??=[];
  S.legalWorld.playerNotableCases.unshift({id:c.id,title:c.name,year:year(),grade:st.grade});
  S.legalWorld.playerNotableCases=S.legalWorld.playerNotableCases.slice(0,60);
  save();return ret;
 };
 popupNPC=function(id){
  const p=NPC[id],lc=p?.legalCareer;
  if(!lc)return priorNPC(id);
  const recent=(lc.notableCases||[]).slice(0,4).map(x=>'<p class="small">'+htm(x.year)+' · '+htm(x.title)+' · '+htm(x.role)+'</p>').join('');
  const firmRecord=(S.legalWorld?.firms||[]).find(x=>x.id===lc.firmId);const firm=p.career==='변호사'?'<p>소속 '+htm(firmRecord?.name||'개인 법률사무소')+' · 등급 '+(firmRecord?.tier||1)+'/5</p>':'';
  modal(p.name+' · '+p.career,
    '<div class="court-fame-profile"><b>'+htm(lc.fameLabel||'일반 법조인')+'</b><p>대중 인지도 '+(lc.fame||0)+'/100 · 관여 사건 '+(lc.caseCount||0)+'건</p>'+
    '<p>공판·변론 능력 '+lc.trialSkill+'/100 · 증거 분석 '+lc.evidenceSkill+'/100 · 경력 '+lc.years+'년</p>'+
    firm+'<details><summary>대표 사건과 과거 경력</summary>'+recent+
    (lc.careerHistory||[]).slice(-5).reverse().map(x=>'<p class="small">'+htm(x.year)+' · '+htm(x.reason)+'</p>').join('')+
    '</details></div>','<button class="btn primary full" data-action="dismiss">닫기</button>');
 };
})();

