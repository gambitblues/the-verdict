/* THE VERDICT — hearings, real-time docket, other courts, save snapshots, onboarding and case dossiers. */

;/* source: beta_realtime_v18.js */
/* THE VERDICT v1.8 — offline real-time docket and case offers */
'use strict';
(()=>{
const DAY=86400000,HOUR=3600000,OFFER_LIFE=3*HOUR,MAX_ACTIVE=5;
/* Cases come when the judge is ready for them (v14.0); the game calendar moves only when a trial session opens
 * (VerdictCalendar). Server-ready: offers come from offerPair(slot), a pure function of the slot and the case pool. */
const dateKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function initClock(){
 if(!S.name)return null;
 if(!S.realtimeInbox){S.realtimeInbox={enabled:true,startedAt:Date.now(),lastSync:Date.now(),dayProgress:0,offers:[],acceptedByDay:{},otherCourt:[],processedSlots:{}};save();}
 // In real-time mode cases only arrive by choice. The old built-in story cases (week 1–10) must not open by themselves.
 for(const c of CASES){if(c.generated)continue;const st=S.cases[c.id];if(st&&!st.verdict&&!st.referred&&!(st.actions||[]).length&&!st.trial4)st.referred=true}
 S.realtimeInbox.v??=1;
 if(S.realtimeInbox.v<2){S.realtimeInbox.v=2;for(const o of S.realtimeInbox.offers)if(o.status==='available'&&!o.options){o.options=[{title:o.title,tag:o.tag,category:o.category,kind:o.kind,archetypeId:o.archetypeId,packId:o.packId}];o.expires=Math.min(o.expires,Date.now()+OFFER_LIFE)}}
 return S.realtimeInbox;
}
function candidates(){return CasePackEngine.pool(S)}
function hashOf(s){let x=2166136261;for(const ch of String(s))x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;return x>>>0}
const busy=()=>new Set(openCases().map(c=>c.contentPack?.archetypeId).filter(Boolean));
/* v8.5.1 offer checks: a case already on the bench (in progress, decided or passed on) or already waiting in another
 * hour's offer is never offered again while fresh cases remain. Titles count too (two packs could share a story).
 * When every case has been seen (late in a long career) the oldest decided ones come back first; a case in progress
 * or in another open offer never does. */
const normTitle=s=>String(s||'').replace(/\s+/g,'');
let titles_=null,titlesOf=null;
const titleOf=id=>{const k=(S.casePacks||[]).map(p=>p.packId+p.version+(p.enabled!==false)+(p.archetypes||[]).length).join();if(k!==titlesOf){titlesOf=k;titles_=new Map(candidates().map(y=>[y.a.id,normTitle(y.a.title)]))}return titles_.get(id)||''};
function seen(){const ids=new Map(),titles=new Set();CASES.forEach((c,i)=>{const id=c.contentPack?.archetypeId;if(!id)return;ids.set(id,i);const tt=titleOf(id);if(tt)titles.add(tt)});for(const id of window.VerdictWorkPlay?.seen()||[])if(!ids.has(id))ids.set(id,0);return {ids,titles}}
function offered(exceptSlot){const ids=new Set(),titles=new Set();for(const o of S.realtimeInbox?.offers||[])if(o.status==='available'&&o.slot!==exceptSlot)for(const x of o.options||[]){if(x.archetypeId)ids.add(x.archetypeId);titles.add(normTitle(x.title))}return {ids,titles}}
/* v15.7 a case belongs to its time. The files were written about 2026: their dates are moved to the year the case came to
 * this bench (kept in S.caseYear, so a reload reads the same), and what did not exist yet is not offered yet. */
const SINCE=[[2022,/스토킹처벌|스토킹범죄|AI[ 가-힣]|인공지능|챗봇|생성형/],[2020,/딥페이크|음성 ?복제|전세 ?사기|중대재해/],[2019,/전동 ?킥보드|라이브 ?커머스|공유 ?숙박|직장 내 괴롭힘|구독 서비스/],[2017,/코인|가상자산|드론|스트리밍|배달 ?앱|배달 플랫폼|라이더|중고 ?거래 앱/],[2014,/블랙박스 클라우드|메신저|단체 ?대화방|단톡|SNS|유튜브|스마트폰/]];
const sinceOf={},sinceYear=a=>sinceOf[a.id]??=window.VerdictCurated?.cases[a.id]?.short?window.VerdictCurated.cases[a.id].since:(t=>(SINCE.find(([,re])=>re.test(t))||[0])[0])([a.title,a.tag,a.legal,a.premise,a.motive,a.trigger,window.VerdictCurated?.cases[a.id]?.logline].join(' '));
const moved={},kept={},move=(d,by)=>JSON.parse(JSON.stringify(d).replace(/(^|[^\d])(20[0-2]\d)(?=년|~\d|-\d\d|\. ?\d{1,2}\. ?\d|\.xlsx)/g,(m,a,n)=>a+(+n+by)).replace(/(\d{4})([-.] ?0?2[-.] ?)29/g,(m,y,r)=>+y%4?y+r+'28':m).replace(/(\d{4})년 2월 29일/g,(m,y)=>+y%4?y+'년 2월 28일':m));
window.VerdictEra={sinceYear,shift(id,d){const S_=typeof S!=='undefined'&&S,y=S_?((S_.caseYear??={})[id]??=typeof year==='function'?year():2012):2012,by=y-2027;if(!by)return d;
 /* the parts that came with the index: the story in short, and what the docket says */
 if(moved[id]!==by){const V=window.VerdictSheets,A=V?.pack?.archetypes,k=A?A.findIndex(a=>a.id===id):-1;moved[id]=by;const o=kept[id]??=JSON.stringify([V?.story?.[id]||null,k>=0?A[k]:null]),[st,a]=JSON.parse(o);if(st)V.story[id]=move(st,by);if(a)Object.assign(A[k],move(a,by))}
 return move(d,by)}};
function freshPool(exceptSlot){
 const ever=candidates(),now_=typeof year==='function'?year():2012,all=ever,taken=busy(),on=offered(exceptSlot),past=seen();
 const blocked=x=>taken.has(x.a.id)||on.ids.has(x.a.id)||on.titles.has(normTitle(x.a.title));
 /* cases that recently went to another bench are not offered again soon either */
 const gone=new Map();(S.realtimeInbox?.otherCourt||[]).slice(-60).forEach((x,i)=>gone.set(normTitle(x.title),CASES.length+i));
 const fresh=all.filter(x=>!blocked(x)&&!past.ids.has(x.a.id)&&!past.titles.has(normTitle(x.a.title))&&!gone.has(normTitle(x.a.title)));
 /* only what the year already knows: a case heard long ago is better than one that cannot have happened yet */
 const known=fresh.filter(x=>sinceYear(x.a)<=now_);if(known.length>=2)return known;
 /* everything has been seen: reuse the cases heard (or passed on) longest ago — the oldest third */
 const rank=x=>Math.max(past.ids.get(x.a.id)??-1,gone.get(normTitle(x.a.title))??-1);
 const old=all.filter(x=>!blocked(x)&&sinceYear(x.a)<=now_).sort((a,b)=>rank(a)-rank(b));
 const again=old.filter(x=>!known.includes(x)).slice(0,Math.max(2,Math.ceil(old.length/3)));
 return known.length+again.length>=2?[...known,...again]:fresh;   // what does not exist yet is the very last resort
}
/* v16.1 (planner: "강력사건, 성범죄를 비율을 많이 늘려줘"): weights doubled. v13.5 (planner): this is a game — the gripping cases come more often. Only how often a case is offered; never its truth. */
const HOT=/살인|치사|사망|강도|납치|감금|방화|스토킹|협박|공갈|마약|불륜|외도|유기|시신/,HEAT={homicide:7,sexual:6,violence:3};
/* v17 (planner, 2026-12-30: "형사사건이 많아야 재밌지 민사도 불륜이나 가정법원 사례들"): of the civil files it is the family court that is worth a desk; a rooster or a goldfish turns up once in a while */
const heat=a=>{const civil=!!a?.kind&&!/^(criminal|c|decision)$/.test(a.kind),home=a?.category==='family';
 return Math.max(HEAT[a?.category]||1,HOT.test(`${a?.title||''} ${a?.tag||''}`)?4:0)*(civil?home?7:.35:home?3:1.4)*(/^fam-/.test(a?.id||'')?1.6:1)};
window.VerdictHeat=heat;
function preview(item){const a=item.a,cur=window.VerdictCurated?.cases[a.id];
 return {title:a.title,tag:a.tag,category:a.category,kind:a.kind,archetypeId:a.id,packId:item.pack.packId,importance:a.importance||3,
  logline:window.VerdictMatchPlay?.logline(a.id)||(cur?window.VerdictCurated.fill(cur.logline,{}):''),legal:a.legal||''}}
/* Two contrasting cases for one hour: different archetypes, and when possible a different kind or weight. */
function offerPair(slot){
 const list=freshPool(slot);
 if(!list.length)return [{title:'사실관계 조사 사건',tag:'일반 사건',archetypeId:null}];
 const scores=Array.isArray(S.specialties)?S.specialties:[];
 const weighted=list.map(item=>({item,w:heat(item.a)*(window.VerdictRipple?.load(item.a)??1)*(window.VerdictRest?.pullOf(item.a.id)??1)*(1+Math.min(2,Math.floor((scores.find(x=>x.key===item.a.category)?.count||0)/3)))*(window.VerdictV6?.deptWeight?.(item.a)||1)*(window.VerdictCareerLife?.issueWeight?.(item.a)||1)}));
 const sum=weighted.reduce((v,x)=>v+x.w,0);let pick=(hashOf(slot)%Math.ceil(sum*2))/2,a=weighted[0].item;
 for(const x of weighted){if(pick<x.w){a=x.item;break}pick-=x.w}
 const rest=list.filter(x=>x.a.id!==a.a.id&&normTitle(x.a.title)!==normTitle(a.a.title));if(!rest.length)return [preview(a)];
 const contrast=rest.filter(x=>x.a.category!==a.a.category||Math.abs((x.a.importance||3)-(a.a.importance||3))>=2);
 /* 2026-11-10: the judge's wished-for department weighs the second case too (it used to count only for the first, so
  * the wish showed up much less than the ×3 it promises) */
 const pool2=contrast.length?contrast:rest,w2=pool2.map(x=>heat(x.a)*(window.VerdictRipple?.load(x.a)??1)*(window.VerdictV6?.deptWeight?.(x.a)||1)),sum2=w2.reduce((v,x)=>v+x,0);
 let p2=(hashOf(slot+'b')%Math.ceil(sum2*2))/2,b=pool2[0];for(let i=0;i<pool2.length;i++){if(p2<w2[i]){b=pool2[i];break}p2-=w2[i]}
 return [preview(a),preview(b)];
}
/* the pair that comes with a step of trust: the heaviest cases not yet seen */
function bigPair(slot){const L=freshPool(slot).filter(x=>heat(x.a)>=3).sort((x,y)=>{const g=a=>{const n=window.VerdictRipple?.gradeOf(a)||3;return (window.VerdictRipple?.load(a)??1)<.05?0:n};return g(y.a)*10+heat(y.a)-g(x.a)*10-heat(x.a)||hashOf(slot+x.a.id)-hashOf(slot+y.a.id)}).slice(0,6);
 const a=L[hashOf(slot)%Math.max(1,Math.min(3,L.length))],b=L.find(x=>x!==a&&x.a.category!==a?.a.category)||L.find(x=>x!==a);return [a,b].filter(Boolean).map(preview)}
/* the case generator's own random pick (used when no offer is given) follows the same checks */
if(window.CasePackEngine){const choose0=CasePackEngine.choose;CasePackEngine.choose=(save,random)=>{if(save!==S)return choose0(save,random);const all=freshPool(),near=all.filter(x=>(window.VerdictRipple?.load(x.a)??1)>=.05),L=near.length?near:all;return L.length?L[Math.floor(random()*L.length)]:null}}
/* a save from before v8.5.1 can hold the same case twice in progress: the later copy that was never opened goes to
 * another bench (once), so the docket shows each case only once */
function dedupeOpen(){let n=0;const first=new Map();
 for(const c of openCases()){const id=c.contentPack?.archetypeId;if(!id)continue;
  if(!first.has(id)){first.set(id,c);continue}
  const st=S.cases[c.id],started=st?.trial4?.daysDone>0||(st?.actions||[]).length>0;if(started)continue;
  st.referred=true;n++}
 return n}
/* an open offer made before a case was taken (or by an older version) is re-drawn when it would repeat a case */
function revalidate(db){
 const past=seen(),taken=busy();
 for(const o of db.offers){if(o.status!=='available')continue;
  const bad=(o.options||[]).some((x,i,arr)=>!x.archetypeId||taken.has(x.archetypeId)||past.ids.has(x.archetypeId)||arr.findIndex(y=>normTitle(y.title)===normTitle(x.title))!==i||
   db.offers.some(p=>p!==o&&p.status==='available'&&db.offers.indexOf(p)<db.offers.indexOf(o)&&(p.options||[]).some(y=>y.archetypeId===x.archetypeId||normTitle(y.title)===normTitle(x.title))));
  if(!bad)continue;
  /* late career: an offer of an old, already-seen case may stay — but never one now on a bench*/
  const onBench=(o.options||[]).some(x=>taken.has(x.archetypeId));
  const fresh=freshPool(o.slot).filter(x=>!past.ids.has(x.a.id));if(fresh.length<1&&!onBench)continue;
  o.options=offerPair(o.slot)}
}
function transfer(db,o,which){const opts=which==null?o.options||[]:[o.options[which]];opts.forEach((x,i)=>{if(x)db.otherCourt.push({slot:o.slot+(which==null?'-'+i:'-x'),title:x.title,day:o.day,kind:x.kind,category:x.category,at:Date.now()})})}
function sync(){
 const db=initClock();if(!db)return;
 const now=Date.now(),last=Math.max(db.startedAt,Math.min(now,db.lastSync||now));
 // the game calendar no longer follows real time; it moves when trial sessions open (VerdictCalendar)
 /* v14.0 (planner): cases no longer come by the hour. Two pairs are always on the table; taking one puts the next pair
  * there at once. Only a colleague's linked case keeps its own deadline. A step of trust brings a pair of big cases. */
 const KEEP=3650*DAY;
 for(const o of db.offers)if(o.status==='available'&&!o.linked)o.expires=now+KEEP;
 let transferred=0;for(const o of db.offers){if(o.status==='available'&&now>=o.expires){o.status='transferred';transferred+=(o.options||[]).length;transfer(db,o)}}
 const put=special=>{db.serial=(db.serial||0)+1;const slot='N'+db.serial+'-'+(S.generatedCases||[]).length+(special?'-big':''),e={slot,day:dateKey(now),created:now+db.serial,expires:now+KEEP,status:'available',options:null,...(special?{special:true}:{})};
  db.offers.push(e);const opt=special?bigPair(slot):offerPair(slot);if(opt?.length&&opt[0].archetypeId){e.options=opt;return true}db.offers.pop();return false};
 if(S.bigCase>0&&!db.offers.some(o=>o.special&&o.status==='available')&&put(true))S.bigCase--;
 for(let n=0;n<2&&db.offers.filter(o=>o.status==='available'&&!o.linked&&!o.special).length<2;n++)if(!put(false))break;
 db.offers=db.offers.filter(o=>o.status==='available'||o.status==='accepted').slice(-60);for(const o of db.offers)if(o.status==='accepted'&&o.options){delete o.options;delete o.expires}   // what was not chosen is history
 revalidate(db);
 if(dedupeOpen())news('같은 사건이 겹쳐 배당돼 한 건을 다른 재판부로 넘겼어요','같은 사건이 두 번 배당된 것을 법원 사무국이 확인했습니다.');
 db.otherCourt=db.otherCourt.slice(-300);
 const slots=Object.keys(db.processedSlots);if(slots.length>400){const keep=new Set(slots.slice(-250));for(const k of slots)if(!keep.has(k))delete db.processedSlots[k];}
 if(transferred){db.missed=(db.missed||0)+transferred;db.missedDay=dateKey(now)===db.missedDay?db.missedDay:dateKey(now);
  news('다른 재판부로 간 사건 '+transferred+'건','고르지 않은 사건이 다른 재판부에 배당됐습니다. 결과는 며칠 뒤 법조 뉴스로 전해집니다.');}
 db.lastSync=now;save();
}
/* The game calendar. Day 0 = 2012-03-01. It only moves forward, and only when a session opens or time is spent on purpose. */
const CAL0=Date.UTC(2012,2,1);
window.VerdictCalendar={
 today(){return (S.week||0)*7+(S.realtimeInbox?.dayProgress||0)},
 advanceTo(target){const db=initClock();if(!db)return 0;const diff=target-this.today();if(!(diff>0))return 0;
  db.dayProgress=(db.dayProgress||0)+diff;let weeks=Math.min(104,Math.floor(db.dayProgress/7));db.dayProgress-=weeks*7;
  for(let i=0;i<weeks&&!S.ended;i++)advanceWeek(true);return diff},
 label(day){const d=new Date(CAL0+Math.floor(day)*DAY);return `${d.getUTCMonth()+1}월 ${d.getUTCDate()}일(${'일월화수목금토'[d.getUTCDay()]})`},
 full(day){const d=new Date(CAL0+Math.floor(day)*DAY);return `${d.getUTCFullYear()}.${String(d.getUTCMonth()+1).padStart(2,'0')}.${String(d.getUTCDate()).padStart(2,'0')}`}
};
window.VerdictDocket={offerPair,freshPool,sync,MAX_ACTIVE,OFFER_LIFE};
const baseClick=clicker;
clicker=function(e){const b=e.target.closest('[data-action]');if(!b)return;
 if(b.dataset.action==='acceptDocket'){
   sync();const db=S.realtimeInbox,o=db.offers.find(x=>x.slot===b.dataset.slot),which=Number(b.dataset.opt||0),again=x=>{ui.modal=null;save();render();toast(x)};
   if(!o||o.status!=='available'||Date.now()>=o.expires)return toast('다른 재판부로 넘어갔거나 고를 수 없는 사건입니다.');
   if(openCases().length>=MAX_ACTIVE)return toast(`맡을 수 있는 사건은 ${MAX_ACTIVE}건까지예요. 진행 중인 사건을 먼저 선고하세요.`);
   const pickd=(o.options||[])[which];if(!pickd)return;
   if(b.dataset.arch&&b.dataset.arch!==pickd.archetypeId)return again('사건이 새로 배당됐어요. 다시 골라 주세요.');   // the pair changed under the finger
   if(openCases().some(c=>c.contentPack?.archetypeId===pickd.archetypeId||titleOf(c.contentPack?.archetypeId)===normTitle(pickd.title))){revalidate(db);save();render();return toast('이미 맡고 있는 사건이에요. 다른 사건으로 바꿔 드렸어요.')}
   const candidate=candidates().find(x=>x.a.id===pickd.archetypeId&&x.pack.packId===pickd.packId);
   if(!candidate){const P=window.VerdictPacks;if(P&&P.state==='loading')return toast('사건 자료를 받는 중이에요. 잠시 뒤에 다시 눌러 주세요.');const n=offerPair(o.slot);if(n?.length&&n[0].archetypeId)o.options=n;else db.offers.splice(db.offers.indexOf(o),1);return again('지금은 이 사건을 배당할 수 없어요. 다른 사건으로 바꿔 드렸어요.')}
   let c;try{c=createGeneratedCase(candidate||null)}catch(err){console.error(err);toast('사건 구성 오류로 배당하지 못했습니다.');return;}
   if(!c)return toast('현재 사건을 배당할 수 없습니다.');
   if(o.special)c.special=true;o.status='accepted';o.caseId=c.id;o.picked=which;(o.options||[]).forEach((x,i)=>{if(i!==which)transfer(db,{...o,options:o.options},i)});
   const today=dateKey(Date.now());db.acceptedByDay[today]=(db.acceptedByDay[today]||0)+1;
   remember(c.who[0],'배당 수락',c.name+'의 재판이 시작됨',c.id);sync();save();ui.caseId=c.id;changeTab('court');toast('사건을 맡았어요 · '+c.name);return;
 }
 if(['nextWeek','skip'].includes(b.dataset.action)){toast('실시간 커리어 모드에서는 주간 스킵이 비활성화됩니다.');return;}
 return baseClick(e);
};
const sty=document.createElement('style');sty.textContent='.realtime-docket{border:1px solid #c09f6f;background:#f8f6f0}.docket-entry{background:white;border:1px solid #ded8cb;border-radius:10px;margin:8px 0;padding:12px;display:flex;align-items:center;justify-content:space-between;gap:10px}.docket-entry small{display:block;color:#667786;margin-top:4px}';document.head.appendChild(sty);
function awaken(){if(!S.name)return;sync();render();}
const previousStart=clicker;
clicker=function(e){const starting=!!e.target.closest('[data-action="start"]');const card=starting?window.VerdictTraits?.confirm?.(S):null;previousStart(e);if(starting){if(card)void 0;initClock();sync();render();}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',awaken);else awaken();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)awaken()});
window.addEventListener('focus',awaken);
})();

;/* source: beta_world_v19.js */
/* v1.9 — other-court decisions and evolving judicial expertise. */
'use strict';
(()=>{
const categories={homicide:'강력·형사',sexual:'성범죄',violence:'폭력·형사',financial:'경제·금융',property:'재산범죄',reputation:'명예·정보',civil:'민사·계약',family:'가사·상속',professional:'기업·전문직',public:'공공·행정'};
function scores(){
 const tally={};for(const c of CASES){const st=S.cases[c.id];if(!st?.verdict)continue;
 const k=c.contentPack?.category||c.story?.pack?.category||c.story?.deep?.key||'civil';
 tally[k]??={cases:0,score:0};tally[k].cases++;tally[k].score+=Math.max(0,Number(st.grade)||0);
 }
 const out=Object.entries(tally).map(([key,v])=>({key,title:categories[key]||key,count:v.cases,score:Math.round(v.score/v.cases),level:Math.min(5,Math.floor(v.cases/3)+1)})).sort((a,b)=>b.count-a.count);
 S.specialties=out;return out;
}
function resolveCourts(){
 const db=S.realtimeInbox;if(!db?.enabled)return;
 db.resolvedSlots??={};db.otherCourtDecisions??=[];
 const now=Date.now();let updated=0;
 for(const entry of db.otherCourt){
  if(db.resolvedSlots[entry.slot])continue;
  const arrival=entry.at||new Date(entry.day+'T10:00:00').getTime();
  const seed=[...entry.slot].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
  const hours=8+(seed%89);if(now<arrival+hours*3600000)continue;
  const verdicts=entry.kind==='criminal'?['증거 부족으로 무죄','일부 혐의 유죄','공소사실 전부 유죄','공소기각']:['청구 일부 인용','청구 기각','청구 전부 인용','조정 성립','소송상 화해'];
  const result=verdicts[seed%verdicts.length];
  // Do not invent a relationship between unrelated NPCs and a background case.
  const connection=null;
  const record={slot:entry.slot,title:entry.title,day:entry.day,result,week:S.week,connection,category:'법원 판결'};
  db.resolvedSlots[entry.slot]=true;db.otherCourtDecisions.push(record);entry.result=result;
  if(updated<3||connection){news(entry.title.replace(/\s*·.*$/,'')+', 다른 재판부에서 '+result,'내가 고르지 않았던 사건이다. 다른 재판부의 결론은 "'+result+'"였다.','법률신문');}
  updated++;
 }
 if(updated){db.otherCourtDecisions=db.otherCourtDecisions.slice(-300);save();}
}
const oldConclude=conclude;
conclude=function(id){const c=CASES.find(x=>x.id===ui.caseId),was=c&&S.cases[c.id]?.verdict;oldConclude(id);if(c&&!was&&S.cases[c.id]?.verdict){scores();save();}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(S.name){resolveCourts();scores();render();}});else if(S.name){resolveCourts();scores();render();}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.name){resolveCourts();render();}});
})();

;/* source: save_manager_v21.js */
/* THE VERDICT v2.1 — nonintrusive saves with IndexedDB recovery snapshots */
'use strict';
(()=>{
const DB='the-verdict-saves',STORE='snapshots',KEY='the_verdict_alpha_1',ACTIVE='verdict_player_active';
const who=()=>localStorage.getItem(ACTIVE)||'1';
let dbPromise=null,writing=Promise.resolve(),lastOkay=null;
function openDB(){if(!('indexedDB'in window))return Promise.reject(Error('IndexedDB unsupported'));
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});return dbPromise;}
async function records(id){const db=await openDB();return new Promise((res,rej)=>{const t=db.transaction(STORE,'readonly');const q=t.objectStore(STORE).getAll();q.onsuccess=()=>res(q.result.filter(x=>x.player===id).sort((a,b)=>b.time-a.time));q.onerror=()=>rej(q.error)});}
async function put(data,id){const db=await openDB();const previous=await records(id);return new Promise((res,rej)=>{const tx=db.transaction(STORE,'readwrite'),s=tx.objectStore(STORE),ts=Date.now();s.put({id:id+'-'+ts,player:id,time:ts,data});for(const x of previous.slice(2))s.delete(x.id);tx.oncomplete=()=>res(ts);tx.onerror=()=>rej(tx.error)})}
function valid(raw){try{const o=VerdictStore.parse(raw);return [1,2,3,4,5].includes(Number(o.version))&&o.cases&&o.market&&Array.isArray(o.journal)}catch{return false}}
function status(s){lastOkay=s;const el=document.getElementById('verdict-save-status');if(el)el.textContent=/못|실패/.test(s)?s:''}   // only when something is wrong
function snapshot(){if(VerdictStore.flush()===false){status('저장하지 못했어요 · 백업 권장');return Promise.reject(Error('not written'))}const data=localStorage.getItem(KEY);if(!data||!valid(data))return Promise.reject(Error('invalid save'));
 const id=who(); // the active profile is not copied into its slot here; that copy doubled storage
 writing=writing.catch(()=>{}).then(()=>put(data,id)).then(ts=>{status('저장 완료 · '+new Date(ts).toLocaleTimeString('ko-KR'));return ts}).catch(e=>{status('저장 확인 실패 · 백업 권장');throw e});return writing;}
const previousSave=save;
let lastBackup=0;
save=function(){previousSave();const now=Date.now();if(now-lastBackup>60000){lastBackup=now;snapshot().catch(e=>console.warn('Snapshot:',e))}};
const click=clicker;
clicker=function(e){const b=e.target.closest('[data-action]');if(!b)return;
 if(b.dataset.action==='safeSave'){status('저장 중…');snapshot().catch(()=>toast('저장에 실패했습니다. 저장 관리에서 백업을 확인하세요.'));return;}
 if(b.dataset.action==='saveRecovery'){recovery().catch(()=>toast('복구할 수 있는 기록이 없습니다.'));return;}
 if(b.dataset.action==='advancedBackup'){ui.tabletTab='backup';changeTab('tablet');return;}
 return click(e);
};
async function clearSnapshots(id){const db=await openDB();const xs=await records(id);return new Promise(res=>{const tx=db.transaction(STORE,'readwrite'),st=tx.objectStore(STORE);for(const x of xs)st.delete(x.id);tx.oncomplete=()=>res(xs.length);tx.onerror=()=>res(0)})}
async function clearAllSnapshots(){const db=await openDB();return new Promise(res=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).clear();tx.oncomplete=()=>res(true);tx.onerror=()=>res(false)})}
window.VerdictSnapshots={clear:id=>clearSnapshots(id||who()).catch(()=>0),clearAll:()=>clearAllSnapshots().catch(()=>0),count:()=>openDB().then(db=>new Promise(r=>{const q=db.transaction(STORE,'readonly').objectStore(STORE).count();q.onsuccess=()=>r(q.result);q.onerror=()=>r(-1)})).catch(()=>-1)};
async function recovery(){const xs=await records(who()),good=xs.find(x=>valid(x.data));if(!good)throw Error('no valid snapshot');if(!confirm('최근 정상 저장본으로 복구할까요? 현재 진행 상황을 덮어씁니다.'))return;localStorage.setItem(KEY,good.data);location.reload();}
const prevTablet=tabletInner;
tabletInner=function(){if(ui.tabletTab!=='backup')return prevTablet();
 return '<h2>💾 저장 관리</h2><p class="muted">판결과 사건 진행은 자동으로 저장됩니다. 기기 내 최근 정상 저장본을 보관합니다.</p><div class="save-buttons"><button class="btn primary" data-action="safeSave">지금 저장</button><button class="btn outline" data-action="saveRecovery">최근 저장 복구</button></div><details class="mt"><summary>고급 백업 · 기기 간 파일 이동</summary><div class="save-buttons"><button class="btn outline" data-action="export">백업 파일 내보내기</button><button class="btn outline" data-action="import">파일에서 불러오기</button></div><input id="importFile" type="file" accept="application/json,.json" class="hidden"><p class="muted small">파일은 직접 보관해야 합니다. 온라인 계정 동기화는 아직 지원하지 않습니다.</p></details>';
};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&S.name)snapshot().catch(()=>{})});
document.addEventListener('DOMContentLoaded',()=>{if(S.name){snapshot().catch(()=>{})}});
})();

;/* source: judge_avatar_v23.js */
/* THE VERDICT — unified judge ID portrait (gender, face, complexion, hair, glasses, outfit). */
'use strict';
(()=>{
const oldAvatar=avatar,oldClick=clicker,oldShell=shell;
const choices={
 ink:[['0','신임'],['1','중견'],['2','원로'],['vector','직접 꾸미기']],
 gender:[['masculine','남성형'],['feminine','여성형'],['neutral','중성형']],
 face:[['oval','계란형'],['round','둥근형'],['square','각진형']],
 skin:[['fair','밝음'],['medium','중간'],['deep','어두움']],
 hair:[['part','가르마'],['crop','숏컷'],['bob','단발'],['ponytail','묶음'],['wave','웨이브'],['slick','올백']],
 glasses:[['no','안경 없음'],['yes','안경']],
 outfit:[['robe','법복'],['suit','정장']]
};
const skinMap={fair:'#f1c9a9',medium:'#d6a07c',deep:'#9d644d'};
const darkMap={fair:'#ca9279',medium:'#ad7054',deep:'#7e4b39'};
const hairMap={part:'#302b30',crop:'#28292d',bob:'#3f2d2d',ponytail:'#332b31',wave:'#453338',slick:'#242b31'};
function avatarState(){
 if(!S.judgeAvatar){S.judgeAvatar={ink:'0',gender:S.style===4?'feminine':'masculine',face:'oval',skin:'medium',hair:['crop','part','slick','wave','bob'][Math.max(0,Math.min(4,S.style||0))],glasses:false,outfit:'robe'};}
 S.judgeAvatar.ink??='vector'; // keep customized portraits in existing careers
 return S.judgeAvatar;
}
function portrait(settings,klass){
 const art=window.VerdictPeopleArt,file=art?.judgeSrc(settings);
 if(file)return '<span class="judge-id-portrait pa-photo '+klass+'" role="img" aria-label="판사 초상화">'+art.image(file,'self')+'</span>';
 const g=settings||avatarState(),color=skinMap[g.skin]||skinMap.medium,shade=darkMap[g.skin]||darkMap.medium,hair=hairMap[g.hair]||hairMap.part;
 const shapes={round:'M42 60 Q42 27 81 26 Q120 27 120 61 Q120 115 82 119 Q42 113 42 60Z',oval:'M42 60 Q43 18 81 21 Q120 21 120 60 Q119 119 81 125 Q41 119 42 60Z',square:'M43 53 Q45 23 81 24 Q116 24 118 51 L118 103 Q106 122 81 123 Q54 120 44 104Z'};
 const silhouette=shapes[g.face]||shapes.oval;
 const wide=g.gender==='feminine',neutral=g.gender==='neutral',longHair=wide&&['bob','ponytail','wave'].includes(g.hair);
 const back=longHair?'<path d="M36 64Q25 5 81 11 Q135 8 126 67 L134 155 Q103 175 84 125 L62 128 Q36 170 27 147Z" fill="'+hair+'"/>':'';
 const hairFront={
  part:'<path d="M39 64 Q27 29 51 16 Q72 6 84 21 Q112 6 124 52 Q109 41 91 32 Q67 42 39 64Z" fill="'+hair+'"/>',
  crop:'<path d="M39 64 Q33 22 70 17 Q112 11 125 55 Q94 39 74 42 Q49 38 39 64Z" fill="'+hair+'"/>',
  bob:'<path d="M33 82 Q28 18 75 15 Q128 9 127 84 L119 118 L111 76 Q105 42 80 37 Q50 41 43 78 L42 117Z" fill="'+hair+'"/>',
  ponytail:'<path d="M39 68 Q26 24 71 17 Q112 8 124 56 Q96 33 74 35 Q48 40 39 68Z" fill="'+hair+'"/><path d="M119 44 Q148 61 129 125" stroke="'+hair+'" stroke-width="19" fill="none"/>',
  wave:'<path d="M34 76 Q23 38 48 20 Q65 6 80 19 Q103 5 122 26 L129 88 Q117 63 111 45 Q91 51 75 38 Q54 44 43 77Z" fill="'+hair+'"/>',
  slick:'<path d="M40 60 Q36 25 76 17 Q118 11 123 53 Q100 27 77 28 Q54 34 40 60Z" fill="'+hair+'"/>'
 }[g.hair]||'';
 const eyes=neutral?20:wide?18:14;
 const glasses=g.glasses?'<rect x="49" y="68" width="28" height="20" rx="7" fill="none" stroke="#28323e" stroke-width="3"/><rect x="87" y="68" width="28" height="20" rx="7" fill="none" stroke="#28323e" stroke-width="3"/><path d="M77 76 Q82 73 87 76" fill="none" stroke="#28323e" stroke-width="3"/>':'';
 const jacket=g.outfit==='robe'?'#1b2536':'#344c68',shirt=g.outfit==='robe'?'#f8f6ee':'#f3f3ef';
 return '<span class="judge-id-portrait '+(klass||'')+'" role="img" aria-label="선택한 판사의 증명사진"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 184" preserveAspectRatio="xMidYMid meet">'+
 '<defs><linearGradient id="judge-photo-bg" x2="0" y2="1"><stop stop-color="#e4ded5"/><stop offset="1" stop-color="#c5c0ba"/></linearGradient></defs><rect width="160" height="184" fill="#dadbd9"/><rect x="5" y="5" width="150" height="174" fill="#f0ece5"/>'+
 '<path d="M0 180 Q10 132 56 131 L107 131 Q151 137 160 180Z" fill="'+jacket+'"/><path d="M61 130 L81 160 L99 130 L94 119 L67 119Z" fill="'+shirt+'"/><path d="M81 140 l-7 14 7 24 7-24Z" fill="#a98350"/>'+
 back+'<rect x="69" y="111" width="24" height="29" rx="10" fill="'+color+'"/><path d="'+silhouette+'" fill="'+color+'" stroke="'+shade+'" stroke-width="1.1"/>'+
 '<ellipse cx="41" cy="78" rx="7" ry="10" fill="'+color+'"/><ellipse cx="120" cy="78" rx="7" ry="10" fill="'+color+'"/>'+hairFront+
 '<path d="M52 65 Q62 '+(eyes+40)+' 74 65 M89 65 Q103 '+(eyes+40)+' 113 65" fill="none" stroke="'+hair+'" stroke-width="'+(wide?'2.4':'3.4')+'" stroke-linecap="round"/>'+
 '<ellipse cx="63" cy="79" rx="3.5" ry="4.1" fill="#2b3340"/><ellipse cx="101" cy="79" rx="3.5" ry="4.1" fill="#2b3340"/>'+
 '<path d="M82 85 L79 99 L84 101" fill="none" stroke="'+shade+'" stroke-width="1.8"/><path d="M70 108 Q82 '+(wide?'114':'112')+' 94 108" fill="none" stroke="#995d56" stroke-width="2"/>'+glasses+
 '<path d="M12 182 H148" stroke="#9a9993" stroke-width="1"/></svg></span>';
}
window.VerdictJudgePortrait={get:avatarState,picture:portrait,choices};
avatar=function(id,style){return id==='self'||id===undefined?portrait(avatarState(),'judge-avatar'):oldAvatar(id,style)};
shell=function(content){let html=oldShell(content);return html.replace('class="sidebar-user">','class="sidebar-user"><button class="judge-edit" data-action="judgeEdit" title="판사 얼굴 수정">프로필 수정</button>')};
function controls(group,label){
 return '<div class="judge-control"><b>'+label+'</b><div class="judge-control-items">'+choices[group].filter(p=>group!=='gender'||p[0]!=='neutral'||avatarState().ink==='vector').map(p=>'<button type="button" class="judge-option" data-action="judgeOption" data-key="'+group+'" data-value="'+p[0]+'" aria-pressed="'+((group==='glasses'?(avatarState().glasses?'yes':'no'):avatarState()[group])===p[0])+'">'+p[1]+'</button>').join('')+'</div></div>';
}
/* before the first day nobody wears a robe */
function preview(editing){const a=avatarState();return !editing&&a.ink!=='vector'?'<span class="judge-id-portrait pa-photo young judge-preview-image" role="img" aria-label="내 얼굴"><img src="./art/judge/'+(a.gender==='feminine'?'f':'m')+'-u.webp" alt=""></span>':portrait(a,'judge-preview-image')}
function drawEditor(editing){
 const body='<div class="judge-creator">'+(editing?'':(window.VerdictFinale?.note?.()||''))+'<div class="judge-preview">'+preview(editing)+'<div><b>'+(editing?'나':'열여덟 살의 나')+'</b></div></div>'+
 '<div class="judge-name-field"><label for="playerName">이름</label><input class="control" id="playerName" maxlength="16" value="'+h(S.name||'')+'" placeholder="이름을 입력하세요" autocomplete="off"></div>'+(editing?'':(window.VerdictTraits?.cardsHtml?.(S)||''))+
 controls('ink','초상화')+controls('gender','외모 유형')+(avatarState().ink==='vector'?controls('face','얼굴형')+controls('skin','피부톤')+controls('hair','헤어스타일')+controls('glasses','안경')+controls('outfit','복장'):'')+'</div>';
 modal(editing?'프로필 변경':'나는 누구인가요?',body,'<button class="btn primary full" data-action="'+(editing?'judgeSaveEdit':'start')+'">'+(editing?'프로필 저장':'2004년 3월로 ▶')+'</button>');
}
setup=function(){drawEditor(false)};
clicker=function(e){
 const el=e.target.closest('[data-action]');if(!el)return oldClick(e);
 if(el.dataset.action==='judgeOption'){
  const k=el.dataset.key,v=el.dataset.value;if(!(k in choices)||!choices[k].some(x=>x[0]===v))return;
  avatarState()[k]=k==='glasses'?v==='yes':v;
  if(k==='ink'){
   if(v!=='vector'&&avatarState().gender==='neutral')avatarState().gender='masculine';
   const name=document.querySelector('#playerName').value;
   drawEditor(!!document.querySelector('[data-action="judgeSaveEdit"]'));
   document.querySelector('#playerName').value=name;
   save();return;
  }
  const view=document.querySelector('.judge-preview-image');if(view)view.outerHTML=preview(!!document.querySelector('[data-action="judgeSaveEdit"]'));
  document.querySelectorAll('.judge-option[data-key="'+k+'"]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.value===v)));
  save();return;
 }
 if(el.dataset.action==='temperPick'){
  if(window.VerdictTraits?.temperPick(S,el.dataset.id)){
   document.querySelectorAll('.temper-card').forEach(x=>{const on=x.dataset.id===el.dataset.id;x.classList.toggle('selected',on);x.setAttribute('aria-pressed',String(on))});
   save();
  }
  return;
 }
 if(el.dataset.action==='judgeEdit'){drawEditor(true);return}
 if(el.dataset.action==='judgeSaveEdit'){const inp=document.querySelector('#playerName');if(inp)S.name=inp.value.trim().slice(0,16)||S.name;save();ui.modal=null;render();toast('프로필 변경 저장');return}
 return oldClick(e);
};
avatarState();
})();

