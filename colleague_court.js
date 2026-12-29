/* THE VERDICT — 법원 동료 (2026-11-08, 기획 확정: 가벼운 공유 세계)
 *
 * 다른 플레이어는 같은 법원의 동료 판사로만 나온다.
 *  - 인맥의 '법원 동료'에 이름·재판부가 보인다(실제 사람의 판사 카드, 숨은 정보 없음).
 *  - 그가 선고한 사건은 '법원 소식' 기사로 읽는다.
 * 그게 전부다(기획자, 2026-12-28: "두 명이 연동하는 걸 없애야 하나, 게임하는 시간도 다르고" · "부부도 빼자"): 사건을 서로 넘기지 않고,
 * 같은 사건을 막지도 않고, 부부로 묶이지도 않는다. 두 게임의 달력은 따로 가기 때문이다. 연애와 결혼은 각자의 이야기에서 산다.
 * 재판 기록·세이브·숨은 진실은 서버로 가지 않는다. 판결은 사건 이름(이름 없는 제목)·결론·형량·공판 수만 보낸다.
 * 로그인하지 않았거나 서버에 037이 없으면 이 부분은 조용히 쉬고, 게임은 예전과 같다.
 *
 * 따로 기소된 증인(로그인과 무관): 내가 선고하고 몇 주 뒤, 그 증인이 따로 받던 재판의 결론이 기사로 나온다.
 * 결론 문장은 사건에 집필된 세계별 문장(`witnesses[i].separate`)만 쓰고, 내 선고 전에는 절대 나오지 않는다.
 */
(()=>{
'use strict';
if(typeof S==='undefined'||typeof CASES==='undefined')return;
const CFG=window.VERDICT_CONFIG||{};
const KEY=/^[A-Za-z0-9_.:-]{1,80}$/;
const SYNC_MS=90000,TICK_MS=20000,FIRST_LINK_DAYS=3,MAX_NEWS=40;
let judges=new Map(),missing=false,running=false,lastSync=0,inflight=null;

const A=()=>window.VerdictAuth;
const linked=()=>!missing&&CFG.colleagueCourt!==false&&!!A()?.user&&A().online===true&&typeof A().db==='function';
const TP=()=>window.VerdictTrialPlay;
const keyOf=c=>{const k=c?.contentPack?.archetypeId;return typeof k==='string'&&KEY.test(k)?k:null};
const mem=()=>{S.colleagues??={};const s=S.colleagues;s.sent??={};s.seen??={};s.npc??={};s.news??=[];s.sep??={};return s};
const hashOf=v=>{let x=2166136261;for(const ch of String(v))x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;return x>>>0};
const pick=(arr,seed)=>arr[hashOf(seed)%arr.length];
const P=(w,p)=>window.VerdictCurated?.particle?window.VerdictCurated.particle(w,p):w+p;
const shortName=c=>String(c?.name||'').split(' · ')[0].replace(/\s*\(\d{4}[.\-]\d{1,2}[.\-]\d{1,2}\)/g,'').trim();
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

/* ---------- my bench ---------- */
const myJudged=()=>CASES.filter(c=>{const x=S.cases[c.id];return !!x?.verdict&&!x.referred&&!!x.trial4?.final&&!!keyOf(c)});
/* the case's own title, without the names of my world (the colleague's world has other people in it) */
function titleOf(c){
 const k=keyOf(c);
 try{const x=(typeof CasePackEngine!=='undefined'?CasePackEngine.pool(S):[]).find(y=>y.a?.id===k);if(x?.a?.title)return String(x.a.title)}catch{}
 const sheet=window.VerdictSheets?.cases?.[k]?.card?.title;if(sheet)return String(sheet);
 return c.kind==='criminal'?'형사 사건':c.kind==='civil'?'민사 사건':'한 사건';
}
function summary(c){
 const t=S.cases[c.id].trial4,f=t.final||{};
 return {title:titleOf(c).slice(0,60),kind:['criminal','civil'].includes(c.kind)?c.kind:'other',
  label:String(f.label||'판결').slice(0,60),sentence:typeof f.sentence==='string'?f.sentence.slice(0,60):'',days:Number(t.daysDone)||0};
}
/* ---------- criminal appeals (2026-11-08, planner: criminal cases only, once) ----------
 * After a criminal verdict the side that lost may appeal (decided once, from the case's own seed; more likely when the
 * verdict went against what really happened). The appeal is heard by another bench of this court a few
 * game weeks later. An appellate case (one taken from a colleague before v16.3) is never appealed again. */
const sideOf=f=>window.VerdictTrialCore?.sideOf?.(f?.dir)??0;
const truthSide=t=>t==='did'?'p':t==='didnt'?'d':'m';
function decideAppeals(){
 let n=0;const m=mem();m.appealsFrom??=Date.now();   // verdicts given before appeals existed stay final (no flood on an old save)
 for(const c of CASES){
  const x=S.cases[c.id],t=x?.trial4,f=t?.final;
  if(c.kind!=='criminal'||!x?.verdict||x.referred||!f||x.appeal!==undefined)continue;
  if(c.appeal||!(Number(f.at)>=m.appealsFrom)){x.appeal=false;continue}   // the appellate judgment is final; so is a verdict from before appeals
  const side=sideOf(f),by=side<0?'p':'d',ts=truthSide(t.truth),wrong=(side>0&&ts==='d')||(side<0&&ts==='p');
  const chance=(by==='d'?50:30)+(wrong?(by==='d'?25:30):0);
  if(hashOf(c.id+':appeal')%100>=chance){x.appeal=false;continue}
  x.appeal={by,week:S.week,at:Date.now(),status:'filed'};n++;
  addNews({outlet:'법률신문',title:`[법원 소식] ${shortName(c)}, ${by==='d'?'피고인':'검찰'} 쪽 항소`,day:S.week+0.5,index:'ap'+hashOf(c.id),phase:'after',frame:'법원 소식 · 항소',lean:'',court:true,
   body:`${by==='d'?'피고인 쪽이':'검찰이'} 1심 판결 "${String(f.label||'판결').slice(0,40)}"에 불복해 항소했다. 항소심은 같은 법원의 다른 재판부가 맡는다.`});
 }
 return n;
}
/* a shorter sentence is a shorter sentence: the gate opens sooner, and whoever comes back later comes back sooner (again.js) */
function lighter(c){const p=NPC[c.who?.[0]],s=(p?.custodyHistory||[]).filter(x=>x.caseId===c.id&&!x.releasedWeek&&x.termWeeks).at(-1);if(s){const cut=Math.round(s.termWeeks/4);s.releaseWeek-=cut;s.termWeeks-=cut;if(s.months)s.months=Math.round(s.months*.75)}window.VerdictAgain?.shorter?.(c.id)}
/* my appealed verdicts: another bench decides after a while */
function appealTick(){
 let added=0;
 for(const c of CASES){
  const x=S.cases[c.id],ap=x?.appeal,t=x?.trial4,f=t?.final;if(!ap?.by||ap.status==='decided'||!f)continue;
  if(S.week<(ap.week||0)+6+hashOf(c.id+':ap')%7)continue;
  // an NPC appellate bench: more likely to change a verdict that went against what really happened
  const side=sideOf(f),ts=truthSide(t.truth),wrong=(side>0&&ts==='d')||(side<0&&ts==='p');
  const change=hashOf(c.id+':apr')%100<(wrong?70:20),judge=judgeNpcName(c.id+':apj');
  const how=!change?'항소를 기각했다. 1심 판결이 그대로 확정됐다.':side>0?(ts==='d'?'1심 판결을 깨고 무죄를 선고했다.':'1심 판결을 깨고 형을 4분의 1 낮췄다.'):'1심 판결을 깨고 유죄로 판단했다.';
  ap.status='decided';ap.result={judge,npc:true,changed:change};if(change&&side>0&&ts!=='d')lighter(c);if(change&&(side<=0||ts==='d'))window.VerdictAgain?.overturned(c.id,side>0);
  if(addNews({outlet:'법률신문',title:`[법원 소식] ${shortName(c)} 항소심 — ${change?'1심 판결 바뀜':'1심 판결 유지'}`,day:S.week+0.5,index:'apr'+hashOf(c.id),phase:'after',frame:'법원 소식 · 항소심',lean:'',court:true,
   body:`${ap.by==='d'?'피고인':'검찰'} 쪽이 항소한 ${shortName(c)} 사건에서 ${judge?`항소심 재판부(${judge} 판사)`:'항소심 재판부'}는 ${how}`}))added++;
 }
 return added;
}

/* ---------- colleagues as people I know ---------- */
const roleOf=j=>'판사'+(j.bench?' · '+j.bench:'')+' · 같은 법원';
function colleagueNpc(uid,j){
 const s=mem();let id=s.npc[uid];
 if(id&&NPC[id]){NPC[id].name=j.judge_name;NPC[id].role=roleOf(j);if(j.gender)NPC[id].gender=j.gender;return id}
 if(typeof freshNPC!=='function')return null;
 const tmp=freshNPC('판사',0,'court'),p=NPC[tmp];
 id='colleague_'+String(uid).replace(/[^a-z0-9]/gi,'').slice(0,12);
 delete NPC[tmp];if(S.npcDB)delete S.npcDB[tmp];
 S.relations[id]=S.relations[tmp]??40;delete S.relations[tmp];S.memories[id]=S.memories[tmp]||[];delete S.memories[tmp];
 Object.assign(p,{name:j.judge_name,role:roleOf(j),career:'판사',socialStatus:'법조계',bond:'같은 법원에서 일하는 동료 판사',
  schedule:'법정과 판사실 근무',colleague:true,...(j.gender?{gender:j.gender}:{})});
 NPC[id]=p;if(S.npcDB)S.npcDB[id]=p;s.npc[uid]=id;return id;
}
function people(){const s=mem();return Object.entries(s.npc).filter(([uid,id])=>NPC[id]&&(judges.size===0||judges.has(uid))).map(([,id])=>({id,role:NPC[id].role}))}

/* A career that was tied to the other player as a couple (v10.10~v16.2) is untied once: the colleague is a colleague again, the children made
 * from the two accounts are gone, and love and marriage go on in this judge's own story. The age already lived stays. */
function untie(){
 const c=S.couple;if(!c&&!Object.values(NPC).some(p=>p?.spouseOfPlayer))return false;
 for(const [pid,p] of Object.entries(NPC))if(p?.spouseOfPlayer){delete p.spouseOfPlayer;delete p.coupleOwned;delete p.coupleAgeSince;p.partnerId=null;p.maritalStatus='미혼';p.role=String(p.role||'').replace(/^배우자 · /,'');p.bond='같은 법원에서 일하는 동료 판사';p.children=0;if(p.life)Object.assign(p.life,{marital:'미혼',partner:null,children:0});
  S.relations[pid]=Math.min(60,S.relations[pid]??50);p.familyIds=(p.familyIds||[]).filter(id=>!/^couple_child_/.test(id));for(const k of Object.keys(p.relationships||{}))if(/^couple_child_/.test(k))delete p.relationships[k];
  if(NPC.self?.partnerId===pid)NPC.self.partnerId=null}
 for(const id of Object.keys(NPC))if(/^couple_child_/.test(id)){delete NPC[id];if(S.npcDB)delete S.npcDB[id];delete S.relations[id];delete S.memories?.[id]}
 delete S.couple;delete S.selfGender;return true}
/* offers that came from a colleague's bench are taken off the table; one already accepted is heard to its end */
function dropLinked(){const db=S.realtimeInbox;if(!db?.offers?.some(o=>o.linked&&o.status==='available'))return false;db.offers=db.offers.filter(o=>!(o.linked&&o.status==='available'));return true}

/* ---------- court news ---------- */
function addNews(item){const s=mem();if(s.news.some(x=>x.index===item.index))return false;s.news.unshift(item);s.news=s.news.slice(0,MAX_NEWS);return true}
function colleagueArticle(r,j){
 const x=r.summary||{},name=j.judge_name,npc=mem().npc[r.judge_id];
 const title=String(x.title||'한 사건').slice(0,40),label=String(x.label||'판결').slice(0,40);
 const kindWord=x.kind==='criminal'?'형사 재판':x.kind==='civil'?'민사 재판':'재판';
 const days=Number(x.days)||0,seed=r.case_key+r.judge_id;
 const body=[`같은 법원 ${j.bench?j.bench+' ':''}${name} 판사가 '${title}' 사건에서 "${label}"${x.sentence?` (${x.sentence})`:''} 판결을 선고했다.`,
  days?`${P(kindWord,'은')} 공판 ${days}번 끝에 마무리됐다.`:`${P(kindWord,'이')} 마무리됐다.`,
  pick(['판결 이유는 판결문이 공개된 뒤 법조계에서 다시 읽힐 전망이다.','선고가 끝난 뒤 당사자들은 말없이 법정을 나섰다.',
   '같은 법원 판사들 사이에서도 이 사건의 결론을 두고 이야기가 오갔다.','선고 날 법정 방청석은 일찍부터 가득 찼다.'],seed)].join(' ');
 return {outlet:'법률신문',title:`[법원 소식] ${name} 판사, '${title}' 사건 선고`,body,day:S.week+0.5,index:'cc'+hashOf(seed+r.judged_at),
  phase:'after',frame:'법원 소식 · 옆 재판부',lean:'',from:npc||null,court:true};
}
function articles(){return mem().news.map(x=>({...x}))}

/* ---------- separately indicted witnesses (no login needed) ---------- */
function judgeNpcName(seed){
 const ids=(S.legalWorld?.people||[]).filter(id=>NPC[id]?.legalCareer?.role==='judge');
 return ids.length?NPC[pick(ids,seed)].name:'';
}
function separateTick(){
 const s=mem();let added=0;
 for(const c of CASES){
  const x=S.cases[c.id],t=x?.trial4;if(!x?.verdict||x.referred||!t?.final)continue;
  const cur=TP()?.curOf?.(c);if(!cur?.witnesses)continue;            // case record not loaded yet: try again later
  cur.witnesses.forEach((w,i)=>{
   const sep=w?.separate;if(!sep?.worlds)return;
   const k=c.id+':'+i;s.sep[k]??={due:(Number.isFinite(x.closedWeek)?x.closedWeek:S.week)+3+hashOf(k)%6};
   const e=s.sep[k];if(e.done)return;
   const wid=t.witnesses?.[i]?.id,name=NPC[wid]?.name;if(!name){e.done=true;return}
   const role0=String(w.role||'증인').replace(/\s*\([^)]*\)\s*/g,'').trim()||'증인';
   if(S.week<e.due)return;
   e.done=true;
   const raw=String(sep.worlds[t.truth]||sep.worlds.reason||'').replace(/\{W(?=[|}])/g,'{W'+(i+1));
   const told=TP()?.tell?TP().tell(c,t,raw):raw;if(!told||/\{/.test(told))return;
   const role=role0;
   const judge=judgeNpcName(k);
   const body=`${shortName(c)} 재판에 증인으로 나왔던 ${role} ${P(name,'이')} 따로 받아 온 ${String(sep.charge||'').trim()} 재판의 결론이 나왔다. `+
    (judge?`같은 법원 ${judge} 판사가 선고했다. `:'')+told;
   if(addNews({outlet:'법률신문',title:`[법원 소식] ${shortName(c)} 증인 ${name}, 따로 받던 재판 결론`,body,day:S.week+0.5,index:'sep'+hashOf(k),
    phase:'after',frame:'법원 소식 · 그 뒤 이야기',lean:'',court:true}))added++;
   if(typeof remember==='function')try{remember(wid,'관련 사건',`따로 받던 ${sep.charge} 재판의 선고`,c.id)}catch{}
  });
 }
 return added;
}

/* ---------- sync with the server (signed in only) ---------- */
async function sync(force){
 if(!linked())return false;
 if(running){await inflight;return sync(force)}   // a round already running may have read my bench before a change
 let release;inflight=new Promise(r=>release=r);
 if(!force&&Date.now()-lastSync<SYNC_MS)return false;
 running=true;lastSync=Date.now();
 const s=mem(),db=A().db,me=A().user.id;let changed=false;
 try{
  if(S.name){   // my own rows only once I am a judge; reading the colleagues works from the profile screen on
  const g=NPC.self?.gender,card={p_name:String(S.name).slice(0,20),p_bench:String(window.VerdictV6?.deptLabel?.()||'').slice(0,40),p_gender:g==='남'||g==='여'?g:''};
  const ck=JSON.stringify(card);if(s.card!==ck){await db('rpc/court_judge_put',{method:'POST',body:card});s.card=ck;changed=true}
  for(const c of myJudged()){if(s.sent[c.id])continue;
   await db('rpc/court_case_judge',{method:'POST',body:{p_key:keyOf(c),p_summary:summary(c)}});s.sent[c.id]=Date.now();changed=true}
  /* cases this bench held on the server (before v16.3) are let go, once */
  if(!s.freed){await db('rpc/court_case_sync',{method:'POST',body:{p_open:[]}});s.freed=true;changed=true}
  }
  const [rows,js]=await Promise.all([
   db(`court_cases?select=case_key,judge_id,state,judged_at,summary&judge_id=neq.${me}&state=eq.judged&order=judged_at.desc.nullslast&limit=300`),
   db('court_judges?select=user_id,judge_name,bench,gender')]);
  judges=new Map((js||[]).filter(j=>j.user_id!==me).map(j=>[j.user_id,j]));
  if(S.name)for(const [uid,j] of judges){const had=!!(s.npc[uid]&&NPC[s.npc[uid]]);if(colleagueNpc(uid,j)&&!had)changed=true}
  if(!S.name)return false;
  s.since??=Date.now()-FIRST_LINK_DAYS*86400000;   // the first link brings only the last few days' verdicts
  let n=0;
  for(const r of (rows||[]).filter(r=>r.state==='judged').reverse()){
   const tag=r.case_key+':'+r.judge_id+':'+r.judged_at;if(s.seen[tag])continue;s.seen[tag]=1;changed=true;
   const j=judges.get(r.judge_id);if(!j||Date.parse(r.judged_at)<s.since)continue;
   if(n<3&&addNews(colleagueArticle(r,j)))n++;
  }
  const tags=Object.keys(s.seen);if(tags.length>600)for(const k of tags.slice(0,tags.length-400))delete s.seen[k];
 }catch(e){if(e?.status===404)missing=true}   // the server has no 037 yet: stay quiet, the game goes on as before
 finally{running=false;release()}
 return changed;
}

function refresh(){if(typeof render==='function'&&typeof ui!=='undefined'&&!ui.modal&&['home','tablet','people'].includes(ui.tab))render()}
let lastSig='';
async function tick(force){
 let changed=false;
 // a verdict delivered: tell the colleagues now, not at the next round
 if(S.name){const sig=String(myJudged().length);if(sig!==lastSig){lastSig=sig;force=true}}
 if(S.name)try{if(decideAppeals()>0)changed=true}catch(e){console.warn('appeals',e)}
 try{if(await sync(force))changed=true}catch{}
 if(S.name)try{if(separateTick()>0)changed=true;if(appealTick()>0)changed=true}catch(e){console.warn('court news',e)}
 if(S.name)try{if(untie())changed=true;if(dropLinked())changed=true}catch(e){console.warn('untie',e)}
 if(changed){if(typeof save==='function')save();refresh()}
}

/* a colleague's card shows their recent verdicts */
if(typeof popupNPC==='function'){
 const prior=popupNPC;
 popupNPC=function(id){prior(id);if(!NPC[id]?.colleague||!TP()?.addToModal)return;
  const mine=mem().news.filter(x=>x.from===id).slice(0,5);
  TP().addToModal(`<h4>⚖ 같은 법원 동료 판사</h4><div class="detail"><p>${esc(NPC[id].role)}</p>${mine.length?mine.map(x=>`<p class="small">· ${esc(x.title.replace(/^\[법원 소식\]\s*/,''))}</p>`).join(''):'<p class="small">아직 선고 소식이 없어요.</p>'}</div>`);
 };
}

window.VerdictColleagues={untie,decideAppeals,appealTick,people,articles,sync:()=>tick(true),separateTick,keyOf};
const start=()=>{if(S.name)try{if(untie()|dropLinked())save?.()}catch(e){console.warn('untie',e)}
 setTimeout(()=>tick(true),1500);setInterval(()=>tick(false),TICK_MS);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick(false)})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
