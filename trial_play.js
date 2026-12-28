/* THE VERDICT — playable trial loop (v4).
 * Owns the courtroom "재판" screen: trial days, evidence decisions, witnesses, opponent cards,
 * verdict with sentence and written judgment, press/SNS reactions, delayed reviews and truth reveals.
 * Replaces the legacy 3-step hearing panel and the v3.2 trial panel.
 */
'use strict';
(()=>{
const T=window.VerdictTrialCore;
if(!T)return;

/* ---------- tuning ---------- */
const MIN=60000,HOUR=3600000,DAY=86400000;
const DAY_WAIT=0;                 // v14.0 (planner): no waiting — only the game calendar moves between hearings
const DELAY_EXTRA=20*MIN;         // extra wait when a delay request is accepted
const REVIEW_AFTER=9*HOUR;        // 3 game days (3h real = 1 game day)
const REVEAL_MIN_DAYS=7,REVEAL_MAX_DAYS=30;
const QPD=6,EXTRA_DAYS=0;   // v11.9: short trials: civil 2 sessions, criminal 3, motions 1, no optional extra sessions
const wantDays=c=>isDecision(c)?1:isCriminal(c)?3:2;          // questions per trial day; extra sessions allowed after the minimum

const esc=x=>h(String(x??''));
const now=()=>Date.now();
const shortName=c=>String(c.name||'').split(' · ')[0];
const isCriminal=c=>c.kind==='criminal';
/* v12.6 판사 성향이 하루 신문 횟수를 조금 바꾼다(성향이 없으면 기존 값) */
const qpdOf=c=>{const b=isCriminal(c)?QPD:8;return (window.VerdictTraits?.qpdFor?.(S,b)??b)+(window.VerdictRun?.power?.('ask')||0)};

/* ---------- drama pack (witness roles & knowledge) ---------- */
let cast=new Map();
fetch(new URL('./content-packs/drama-100-v1.json',location.href)).then(r=>r.ok?r.json():null).then(d=>{
 if(d?.cases)cast=new Map(d.cases.map(a=>[a.id,a.cast||[]]));
}).catch(()=>{});

/* ---------- press desk ---------- */
const REPORTERS=[
 {id:'reporter',name:null,style:'law',outlet:'법조일보',label:'법리 중심'},
 {id:'rep_victim',name:'서은채',style:'victim',outlet:'중앙사회신문',label:'피해자 중심'},
 {id:'rep_tabloid',name:'구태오',style:'tabloid',outlet:'데일리이슈',label:'화제성 중심'},
 {id:'rep_probe',name:'윤도경',style:'probe',outlet:'탐사저널K',label:'탐사 보도'},
 {id:'rep_social',name:'마지훈',style:'balance',outlet:'오늘의법',label:'사회부'}
];
function desk(){
 S.press4??={reporters:{},nickname:null,reviews:[]};
 for(const r of REPORTERS)S.press4.reporters[r.id]??={mood:50};
 return S.press4;
}
const reporterName=r=>r.name||NPC.reporter?.name||'한민지';

const HEAD={
 victim:{1:['{c}, 피해자 가족 "이제야 숨을 쉰다"','{c} 판결, 피해 회복의 첫걸음'],'-1':['또 책임 불인정… {c} 피해자 측 "법이 우리를 외면했다"','{c}, 피해자 눈물 속 선고'],'0.5':['{c} 일부만 인정… 피해자 측 "절반의 정의"']},
 law:{1:['{c}, 증거 판단 거쳐 책임 인정','{c} 판결문이 보여준 증거의 무게'],'-1':['{c}, "증거가 모자라면 책임도 없다" 원칙 지켜','{c}, 남은 의문을 무겁게 본 재판부'],'-1f':['{c} 판결, 흠 있는 증거를 걸러낸 재판부','{c}, 증거의 흠을 법정에서 짚은 재판부'],'0.5':['{c}, 증명된 범위만 인정한 재판부']},
 tabloid:{1:['[속보] {c} 결국 책임 인정!','{c}, 법정이 술렁인 선고 순간'],'-1':['[충격] {c} 뒤집힌 결말','{c}, 누리꾼 "이게 맞나?"'],'0.5':['{c} 애매한 결론에 갑론을박']},
 probe:{1:['{c} 판결 뒤에도 남은 질문들','{c}, 법정에 나오지 않은 기록'],'-1':['{c} 무엇이 증명되지 못했나','{c}, 재판부가 지적한 증거의 빈자리'],'0.5':['{c}, 인정된 것과 인정되지 않은 것']},
 balance:{1:['{c} 선고, 엇갈리는 시민 반응','{c} 판결 이후 남은 과제'],'-1':['{c} 선고, 여론과 법정 사이','{c} 판결이 던진 질문'],'0.5':['{c}, 일부 인정 판결의 의미']}
};

/* ---------- state ---------- */
function opponentOf(c){return c.side?.[1]}
function styleOf(id){const p=NPC[id];if(!p)return T.pick(T.STYLES,'none');p.trialStyle??=T.pick(T.STYLES,'style:'+id);return p.trialStyle}

/* ---------- curated story ---------- */
const archId=c=>c?.contentPack?.archetypeId||c?.story?.packOrigin?.id;
/* v8.2.3: the courtroom detail of a case is fetched when the case is assigned or opened (case-data/). Until it has
 * arrived the case reads as not-yet-ready: curOf gives null and the court screen shows a short loading line, so no
 * trial is ever built from the index alone. Cases already in the save are fetched at start. */
const VC_=()=>window.VerdictCurated;
const caseReady=c=>{const id=archId(c),V=VC_();return !V?.cases[id]||!V.isLoaded||V.isLoaded(id)};
const curOf=c=>{const id=archId(c),V=VC_(),x=V?.cases[id];return x&&(!V.isLoaded||V.isLoaded(id))?x:null};
let preloading=false,preloadAfter=0;   // after a failure (no network) the next try waits; a redraw must not ask again at once
function preloadSave(){
 const V=VC_();if(!V?.lazy||typeof S==='undefined'||!S.cases||preloading||Date.now()<preloadAfter)return;
 const ids=(typeof CASES!=='undefined'?CASES:[]).filter(c=>S.cases[c.id]).map(archId).filter(id=>id&&V.cases[id]&&!V.isLoaded(id));
 if(!ids.length)return;preloading=true;
 V.loadMany(ids).finally(()=>{preloading=false;if(ids.some(id=>!V.isLoaded(id)))preloadAfter=Date.now()+8000;if(!ui.modal)render()});
}
function namesOf(c,t){
 const n={A:NPC[c.who?.[0]]?.name,B:NPC[c.who?.[1]]?.name,L:t?NPC[t.opponent]?.name:null,_seed:c.id};   // _seed: made-up place names stay fixed per case
 (t?.witnesses||[]).forEach((w,i)=>{n['W'+(i+1)]=NPC[w.id]?.name});
 const sx=id=>NPC[id]?.gender?(/여/.test(NPC[id].gender)?'여':'남'):null;
 n._sex={A:sx(c.who?.[0]),B:sx(c.who?.[1]),L:t?sx(t.opponent):null};(t?.witnesses||[]).forEach((w,i)=>{n._sex['W'+(i+1)]=sx(w.id)});
 return n;
}
/* written text may hold one value per truth ({did, didnt, reason}: cases made from world sheets) */
const byTruth=(c,t,x)=>x&&typeof x==='object'&&!Array.isArray(x)&&('did' in x||'didnt' in x)?(x[(t||S.cases[c.id]?.trial4)?.truth||'reason']??x.reason??x.did):x;
const tell=(c,t,text)=>{text=byTruth(c,t,text);return window.VerdictCurated?window.VerdictCurated.fill(text,namesOf(c,t)):String(text||'')};
function endingKey(c,dir){const side=T.sideOf(dir);return isCriminal(c)?(side===-1?'acquit':'convict'):(side===-1?'respondent':'claimant')}

function witnessSeeds(c){
 const cur=curOf(c);
 if(cur)return cur.witnesses.map(w=>({role:w.role,knowledge:tell(c,null,w.says),interest:tell(c,null,w.stake),story:tell(c,null,w.story)}));
 const pack=cast.get(c.contentPack?.archetypeId)||[];
 if(pack.length)return pack.slice(0,3).map(p=>({role:p.role,knowledge:p.knowledge,interest:p.interest}));
 const ids=[c.story?.witness,c.story?.investigator?.detective].filter(id=>id&&NPC[id]&&!c.who?.includes(id)&&!c.side?.includes(id));
 return [...new Set(ids)].slice(0,2).map(id=>({existing:id,role:NPC[id].role||'사건 관계인',knowledge:'',interest:''}));
}
function evidenceSeeds(c){
 const cur=curOf(c);
 if(cur)return cur.evidence.map((e,i)=>({id:'e'+i,title:tell(c,null,e.title),note:tell(c,null,e.caveat),scope:tell(c,null,e.shows),hintFlaw:e.flaw}));
 const d=(c.story?.evidenceDetails||[]).filter(e=>e.available!==false).slice(0,4);
 if(d.length)return d.map((e,i)=>({id:'e'+i,title:e.title,note:e.concern||'',scope:e.scope||''}));
 return (c.evidence||['핵심 자료','상대방 제출 자료','현장 기록']).slice(0,3).map((x,i)=>({id:'e'+i,title:String(x).split(' · ')[0],note:String(x).split(' · ')[1]||'',scope:''}));
}
/* Written detail for one piece of evidence: e0..e2 from the case, e3 = evidence added between trial days. */
function evDetail(c,e){if(e?.detail)return e.detail;const cur=curOf(c);if(!cur)return null;const i=Number(String(e.id).slice(1)),d=e.late?cur.late:cur.evidence?.[i]||null;
 if(d?.side&&typeof d.side==='object')return {...d,side:d.side[S.cases[c.id]?.trial4?.truth]||'n'};   // a short record's paper points where the truth of this trial is
 return d}
function wDetail(c,i){const tw=S.cases[c.id]?.trial4?.witnesses?.[i];if(tw?.detail)return tw.detail;return curOf(c)?.witnesses?.[i]||null}
const claimOf=c=>curOf(c)?.claim||null,chargeOf=c=>curOf(c)?.charge||null,issuesOf=c=>curOf(c)?.issues||[];
const prosName=c=>NPC[c.side?.[0]]?.name||'검사';
const sideWord=(c,which)=>isCriminal(c)?(which==='p'?'검사':'변호인'):(which==='p'?'원고 대리인':'피고 대리인');

/* ---------- gender facts the story depends on (curated sex spec) ---------- */
const isF=p=>/여/.test(p?.gender||'');
function swapName(c,p,old){if(!old||old===p.name)return;
 const walk=o=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o)){const v=o[k];if(typeof v==='string'&&v.includes(old))o[k]=v.split(old).join(p.name);else if(v&&typeof v==='object')walk(v)}};
 walk(c)}
function setSex(c,id,g){const p=NPC[id];if(!p||!g||(g==='여')===isF(p))return;
 const old=p.name;p.gender=g==='여'?'여성':'남성';p.name=VerdictNames.make({gender:p.gender,bornYear:p.bornYear,rand,people:NPC});swapName(c,p,old)}
const other=p=>isF(p)?'남':'여',same=p=>isF(p)?'여':'남';
function fixSex(c){const s=curOf(c)?.sex;if(!s||!c.who||c.sexFixed===2)return;
 if(c.sexFixed&&S.cases[c.id]?.trial4)return;   // v8.5.2: a case not yet opened is checked again (sex-crime rule); a trial in progress keeps its people
 c.sexFixed=2;
 const [a,b]=c.who;setSex(c,a,s.A);setSex(c,b,s.B);
 if(s.AB==='same')setSex(c,b,same(NPC[a]));else if(s.AB==='diff')setSex(c,b,other(NPC[a]))}
function witnessSex(c,i,id){const r=curOf(c)?.sex?.W?.[i];if(!r)return;const ref=NPC[c.who?.[r.endsWith('A')?0:1]];if(!ref)return;
 setSex(c,id,r.startsWith('same')?same(ref):other(ref))}

/* ---------- who people are: ages, jobs, degrees and marriage that match the story ---------- */
const ageOf=p=>p?.bornYear?year()-p.bornYear:null;
function setAge(c,id,lo,hi,least=18){const p=NPC[id];if(!p)return;lo=Math.max(least,Math.round(lo));hi=Math.max(lo,Math.round(hi));const now=ageOf(p);
 if(now!=null&&now>=lo&&now<=hi)return;const age=lo+Math.floor(rand()*(hi-lo+1)),old=p.bornYear;p.bornYear=year()-age;p.ageAtStart=age;
 if(Math.abs((old||p.bornYear)-p.bornYear)>=8){const was=p.name;p.name=VerdictNames.make({gender:p.gender,bornYear:p.bornYear,rand,people:NPC});swapName(c,p,was)}}
const BLUE=/기사|정비공|사장|택배|간호조무사|대리운전|임대업|건물주|무직/;
function sanityDegree(p,job){const a=ageOf(p)||40;
 if(/석사|박사/.test(p.degree||'')&&(BLUE.test(job||'')||a<26))p.degree=a<23?'대학 재학':'학사'}
function setJob(p,job){if(!job)return;p.career=job;if(p.jobHistory?.length)p.jobHistory[p.jobHistory.length-1].job=job}
function fixProfile(c){const pr=curOf(c)?.profile;if(!pr||c.profileFixed||!c.who)return;c.profileFixed=true;
 ['A','B'].forEach((k,n)=>{const x=pr[k],id=c.who[n],p=NPC[id];if(!x||!p)return;
  const a0=ageOf(NPC[c.who[0]]);
  if(x.same==='A'&&a0!=null)setAge(c,id,a0,a0);else if(x.younger==='A'&&a0!=null)setAge(c,id,Math.max(x.age[0],a0-10),a0-1);else setAge(c,id,x.age[0],x.age[1]);
  setJob(p,x.job);p.pin={...(p.pin||{}),...(x.deg?{deg:1}:{}),...(x.mar?{mar:1}:{}),...(x.kids!=null?{kids:1}:{})};if(x.deg)p.degree=x.deg;if(x.mar)p.maritalStatus=x.mar;if(x.kids!=null)p.children=x.kids;sanityDegree(p,x.job)})}
/* the parties of every case, written or from a sheet: sex by trade where the story leaves it open, then schooling and family that fit (people_facts.js) */
function fitParties(c){const F=window.VerdictFacts,cur=curOf(c);if(!F||c.factsFixed||!c.who||!cur)return;c.factsFixed=true;const sheet=window.VerdictSheets?.cases?.[archId(c)];
 ['A','B'].forEach((k,n)=>{const id=c.who[n],p=NPC[id];if(!p||n===0&&c.repeatDefendant||p.legalCareer)return;const r=F.jobRule(p.career),own=sheet?.people?.find(q=>q.key===k)?.sex;
  if(!cur.sex&&!own&&r?.f!=null&&!S.cases[c.id]?.trial4)setSex(c,id,F.hash(id,'sex')<r.f?'여':'남');
  if(!cur.profile?.[k]?.age&&!sheet&&r)setAge(c,id,r.lo,r.hi);F.fit(p,year(),{job:!cur.profile?.[k]?.job&&r?.name||undefined})})}
/* Witness ages: relatives and friends follow the parties, careers follow "N년째", titles set a floor. */
const WITNESS_FLOOR=[[/퇴직금|은퇴|정년|노부부/,58],[/교수/,40],[/주치의|전문의|의사|부검의|원장/,34],[/부장|회장|대표|시설장|이장|편집국/,42],[/과장|팀장|차장|반장|감정인|감식관|조사관|예보관|지휘관|책임자/,35]];
function witnessFloor(role,txt){let f=0;for(const [re,n] of WITNESS_FLOOR)if(re.test(re===WITNESS_FLOOR[0][0]?txt:role))f=Math.max(f,n);return f}
window.VerdictWitnessFloor=witnessFloor;
function witnessProfile(c,i,id){const cur=curOf(c),w=cur?.witnesses?.[i],p=NPC[id];if(!w||!p||c.who==null)return;
 const role=String(w.role||''),story=String(w.story||'')+' '+String(w.stake||''),txt=role+' '+story;
 const A=ageOf(NPC[c.who[0]]),B=ageOf(NPC[c.who[1]]),crim=isCriminal(c);
 const refOf=()=>/\{B/.test(story)&&!/\{A/.test(story)?B:/\{A/.test(story)&&!/\{B/.test(story)?A:/피해자|원고/.test(role)&&!/피고/.test(role)?(crim?B:A):/피고인|피고/.test(role)?(crim?A:B):(/피해자/.test(story)?(crim?B:A):A);
 let r=null;
 if(/배우자/.test(role)){const x=refOf();r=[x-4,x+4];p.maritalStatus='기혼'}
 else if(/손위 형제/.test(role))r=[A+2,A+9];
 else if(/동생/.test(role)){const x=refOf();r=[x-9,x-1]}
 else if(/^둘째$/.test(role))r=[Math.min(A,B)+1,Math.max(A,B)-1];
 else if(/자녀/.test(role)){const x=refOf();r=[x-36,x-24]}
 else if(/할머니|할아버지/.test(role)){const x=crim?A:B;r=[Math.max(58,x+22),x+34]}
 else if(/동기|동갑|동창|친구|학번/.test(txt)){const x=refOf();r=[x-1,x+1]}
 else if(/후배|옆방 학생/.test(txt)){const x=refOf();r=[x-3,x-1]}
 else if(/상사|사수/.test(role+' '+story)&&/피고인|피해자|원고|피고|\{[AB]/.test(role+story)){const x=refOf();r=[x+3,x+15]}
 else if(/주선자|공통 지인/.test(txt)){r=[Math.min(A,B)-2,Math.max(A,B)+2]}
 if(!r){const m=story.match(/(\d+)\s*년\s*(?:째|차|경력|가까이|동안|을|간)/)||story.match(/경력\s*(\d+)\s*년/);
  if(m){const n=Number(m[1]);r=[Math.min(66,n+22),Math.min(72,n+40)]}}
 if(!r){if(/은퇴|노부부/.test(txt))r=[63,82];else if(/교수/.test(role))r=[42,64];else if(/대학원|연구실 동료/.test(txt))r=[25,33];else if(/조교/.test(role))r=[24,32];
  else if(/대학생|학생|부원/.test(txt))r=[19,26];else if(/주치의|원장|대표|사장|회장|팀장|과장|부장|책임자|관리자|감독관|감식관|매니저/.test(role))r=[36,62]}
 if(!r){const a=ageOf(p);if(a<21)r=[22,55];else if(a>66&&!/은퇴|노/.test(txt))r=[30,62]}
 /* job floors: a doctor, professor, manager or retiree cannot be in their twenties, whatever else applied */
 const floor=witnessFloor(role,txt);
 if(floor){r=r?[Math.max(r[0],floor),Math.max(r[1],floor+12)]:[floor,floor+22]}
 if(r&&r.every(Number.isFinite))setAge(c,id,r[0],r[1]);
 const F=window.VerdictFacts;if(!F){if(!/의 |배우자|동생|자녀|둘째|할머니|할아버지|친구/.test(role))setJob(p,role);sanityDegree(p,role);return}
 if(p.legalCareer||c.who.includes(id))return;
 /* the trade named in the role settles sex (where the story leaves it open), age and schooling; for "a neighbour" a living is found that suits them */
 const f=F.jobRule(role);
 if(f){if(!cur?.sex?.W?.[i]&&f.f!=null&&!/배우자/.test(role))setSex(c,id,F.hash(id,'sex')<f.f?'여':'남');const a=ageOf(p);if(a<f.lo||a>f.hi){const lo=Math.max(f.lo,r?Math.min(r[0],f.hi-3):f.lo);setAge(c,id,lo,Math.max(lo+1,Math.min(f.hi,r?Math.max(r[1],lo+4):f.hi)),f.lo)}}
 const kin=/배우자|학부모|할머니|할아버지|노부부/.test(role),kids=/학부모|할머니|할아버지/.test(role)?1:0;if(/학부모/.test(role)){const a=ageOf(p);if(a<33||a>54)setAge(c,id,36,52)}
 p.pin={...(p.pin||{}),deg:0};if(/할머니|할아버지/.test(role)){p.maritalStatus=F.hash(id,'gran')<.45?'사별':'기혼';p.pin.mar=1}
 F.fit(p,year(),{married:kin&&!p.pin.mar,kids,job:f?F.cardJob(role,f):F.livingFor(id,{age:ageOf(p),female:isF(p),year:year(),married:kin||ageOf(p)>=35})})}
/* ---------- v8.6.3 family ties the story states ----------
 * Siblings in a story share the family surname and the same parents; a child carries the father's surname.
 * KIN lists the cases whose two parties are family; sibling and child witnesses are found by their role.
 * The family graph (family_engine.js) reads siblingOf / parentNpc / parentDead when it builds relatives. */
const KIN={'inherit-family-records':{AB:'sib',dead:'father',only:true},'v6-family-guardian-signature':{AB:'sib',only:true,alive:'father'},'beta-homicide-010':{AB:'childOf'}};
const surOf=p=>VerdictNames.split(p?.name||'')[0];
function setSurname(c,id,sur){const p=NPC[id];if(!p||!sur||surOf(p)===sur)return;const old=p.name;
 p.name=VerdictNames.make({gender:p.gender,bornYear:p.bornYear,rand,people:NPC,surname:sur});swapName(c,p,old)}
function tieSibling(id,to){const p=NPC[id],q=NPC[to];if(!p||!q||id===to)return;p.siblingOf=to;p.id??=id;q.id??=to;
 if(p.familyGraphVersion||q.familyGraphVersion)window.FamilyEngine?.link?.(p,q,'sibling')}
function fixKin(c){const k=KIN[archId(c)];if(!k||!c.who||c.kinFixed)return;c.kinFixed=true;
 const [a,b]=c.who,A=NPC[a],B=NPC[b];if(!A||!B)return;
 if(k.AB==='sib'){setSurname(c,b,surOf(A));tieSibling(b,a)}
 else if(k.AB==='childOf'){if(!isF(B))setSurname(c,a,surOf(B));A.parentNpc=b;A.parentIds=[b];if(isF(B))B.childSurname=surOf(A);A.id??=a;B.id??=b;if(B.children)B.children=Math.max(0,B.children-1);if(A.familyGraphVersion)window.FamilyEngine?.link?.(A,B,'parent')}
 if(k.dead)A.parentDead=k.dead;if(k.alive)A.parentAlive=k.alive;if(k.only)A.noExtraSiblings=true}
/* a witness who is a party's sibling (or child of a male party) gets that family's surname and joins the family */
function witnessKin(c,id,role){if(!c.who)return;const main=String(role||'').replace(/\([^)]*\)/g,'').trim();
 const sib=/형제|자매|남매|동생|언니|오빠|누나|^둘째$|^첫째$|손위|^형$/.test(main)&&!/친구|동료|후배|선배/.test(main),child=/자녀|아들|딸/.test(main)&&!/의 (친구|동료)/.test(main);
 if(!sib&&!child)return;
 const crim=isCriminal(c),tok=main.match(/\{([AB])/),ref=tok?c.who[tok[1]==='A'?0:1]:/피고인/.test(main)?c.who[0]:/피해자/.test(main)?c.who[crim?1:0]:/원고/.test(main)?c.who[0]:/피고/.test(main)?c.who[1]:c.who[0];
 const R=NPC[ref];if(!R)return;
 if(sib){setSurname(c,id,surOf(R));tieSibling(id,ref)}
 else if(!isF(R)){setSurname(c,id,surOf(R));const p=NPC[id];if(p)p.parentNpc=ref}}
window.VerdictSex={fix:c=>{fixSex(c);fixProfile(c);decisionVerdicts(c);window.VerdictMatchPlay?.fixParties(c);fitParties(c);fixKin(c)}};

/* ---------- v6: people shape the trial ----------
 * A witness's attitude, reliability and memory come from who they are (honesty, stress control, impulsivity,
 * conscientiousness, empathy, age) and what this case puts at stake for them (a friend or relative on trial,
 * a job, fear of reprisal). The case seed only adds a little noise, so the same person stays recognisable
 * across cases and the same seed always gives the same result. The hidden truth is never changed. */
function stakeText(c,i){const w=wDetail(c,i);return [w?.stake,w?.story,w?.role].join(' ')}
function behaviour(c,i,w,seed){
 const p=NPC[w.id];if(!p)return;
 const r=T.attitudeOf({traits:p.traits||{},age:ageOf(p)||40,stake:stakeText(c,i)},seed+':'+i);
 w.attitude=r.attitude;w.reliability=r.reliability;w.memory=r.memory;w.because=r.because;
}
/* The other side's lawyer: how often their objections are sound depends on skill, not just style. */
function lawyerSkill(id){const lc=NPC[id]?.legalCareer;return lc?Math.round((lc.trialSkill+lc.evidenceSkill)/2):55}
function skilled(c,t,cards,day){
 const sk=lawyerSkill(t.opponent);
 for(const cd of cards){if(cd.skillSet||cd.type!=='objection')continue;cd.skillSet=true;cd.valid=T.objectionValid(sk,t.style,t.seed+':ov:'+day+':'+cd.id)}
 return cards;
}
/* P2: only a previous completed-case record can alter the opponent's
 * objection frequency. Legal validity remains with trial_core.objectionValid. */
function opponentCards(t,day){
 const base=T.cards(t,day,t.seed);
 return window.VerdictCourtMemory?.adaptCards(base,t.opponentMemory,t.seed,day)||base;
}
const prepWord=id=>{const s=lawyerSkill(id);return s>=78?'준비가 철저함':s>=60?'준비가 꼼꼼한 편':s>=45?'준비가 보통':'준비가 허술한 편'};

function ensure(c,st){
 window.VerdictMatchPlay?.reset(st);   // a v8.0 match-screen trial without a verdict restarts in this courtroom
 if(st.trial4){const t=upgrade(c,st.trial4);if(!t.filingMigration){t.cards=dressCards(c,t,t.cards||[]);t.filingMigration=true;}return t;}
 fixSex(c);fixProfile(c);decisionVerdicts(c);window.VerdictMatchPlay?.fixParties(c);fitParties(c);fixKin(c);
 const seed=c.id+':'+(S.rng||1);
 const strictCase=!!curOf(c);
 const witnesses=window.VerdictMatchPlay?.witnesses(c)||witnessSeeds(c).map((w,i)=>{
  let id=w.existing;
  const ex=!id&&strictCase?window.VerdictV6?.expertFor?.(w.role,c):null;
  if(ex){id=ex.id;remember(id,'관련 사건',c.name+'의 증인으로 다시 출석 ('+w.role+')',c.id)}
  if(!id){id=freshNPC(w.role,S.caseSerial||1,c.story?.deep?.key||c.contentPack?.category||'contract');NPC[id].role=w.role;NPC[id].caseWitnessRole=w.role;
   if(w.story){NPC[id].backstory=w.story;NPC[id].bond=w.interest||NPC[id].bond}
   const g0=NPC[id].gender;
   if(/할머니|어머니|딸|누나|언니|아내/.test(w.role))NPC[id].gender='여';else if(/할아버지|아버지|아들|형|오빠|남편/.test(w.role)&&!/형제/.test(w.role))NPC[id].gender='남';
   if(NPC[id].gender!==g0)NPC[id].name=VerdictNames.make({gender:NPC[id].gender,bornYear:NPC[id].bornYear,rand,people:NPC});
   witnessSex(c,i,id);witnessProfile(c,i,id);witnessKin(c,id,wDetail(c,i)?.role);window.VerdictV6?.registerExpert?.(id,w.role,c);
   remember(id,'관련 사건',c.name+'의 증인으로 출석',c.id)}
  return {id,role:w.role,knowledge:w.knowledge,interest:w.interest,story:w.story||''};
 });
 const history=S.trial4History||[],strict=!!curOf(c);
 const rolled=T.roll({id:c.id,archetypeId:c.contentPack?.archetypeId||c.id,truth:(['did','didnt','reason'].includes(c.linkedWorld)?c.linkedWorld:null)||T.truthFromStory(c.story?.privateTruth?.kind),evidence:evidenceSeeds(c),witnesses,strict},seed,history);
 rolled.witnesses.forEach((w,i)=>{w.story=witnesses[i]?.story||'';if(strict)behaviour(c,i,w,seed)});
 const opponent=opponentOf(c),style=styleOf(opponent);
 const heat=/살인|치사/.test(c.tag)?20:/연예|celebrity/.test(c.tag+(c.contentPack?.category||''))?25:/성/.test(c.tag)?10:0;
 const t={...rolled,v:5,seed,opponent,style,opponentMemory:window.VerdictCourtMemory?.snapshot(S.cases,c.id,opponent)||null,day:1,daysDone:0,minDays:wantDays(c),qLeft:qpdOf(c),qpd:qpdOf(c),cards:[],nextAt:0,heard:[],notices:[],dates:{},nextDate:today()+7,
  delayAccepted:false,twistUsed:false,log:[],media:T.pressStart(c.importance,{criminal:isCriminal(c),heatBonus:heat}),startedAt:now()};
 /* Freeze only what this judge has already experienced before this case starts. */
 const M=window.VerdictCourtMemory;
 t.participantMemory={
  prosecutor:isCriminal(c)?M?.participation(S.cases,CASES,c.id,c.side?.[0],'prosecutor')||null:null,
  witnesses:t.witnesses.map(w=>M?.participation(S.cases,CASES,c.id,w.id,'witness')||null)
 };
 t.witnesses.forEach(w=>{w.askedIds=[];w.opened=[]});
 t.cards=dressCards(c,t,skilled(c,t,opponentCards(t,1),1));t.filingMigration=true;
 st.trial4=t;
 S.trial4History=[...history,{archetypeId:rolled.archetypeId,truth:rolled.truth,firstFlaw:rolled.firstFlaw}].slice(-60);
 save();
 return t;
}
/* A trial started under the older rules keeps going under the new ones. */
/* Written cases rolled before v6.0.1 could have had their first evidence's hidden flaw rotated on a repeat. Bring any
 * unfinished trial back in line with the text the player reads; finished verdicts keep their record as scored. */
function syncFlaws(c,t){
 if(!curOf(c)||t.final||t.flawSynced)return;t.flawSynced=true;
 for(const e of t.evidence){const want=evDetail(c,e)?.flaw||(e.late?curOf(c)?.late?.flaw:null);if(!want||e.flawType===want)continue;
  e.flawType=want;if(want==='none'){e.flaw=0;e.surface=e.strength}else{e.flaw=Math.max(e.flaw||0,40);e.surface=Math.max(e.surface||0,e.strength)}
  if(want==='none')e.publicFlaw=false}
}
function upgrade(c,t){
 syncFlaws(c,t);
 t.minDays=Math.min(t.minDays||99,wantDays(c));   // trials saved before v11.9 had up to 4 sessions
 {const wq=Math.min(isCriminal(c)?QPD:8,qpdOf(c));if((t.qpd||0)<wq){t.qLeft=(t.qLeft||0)+wq-(t.qpd||0);t.qpd=wq}}   // …and the same total of questions in fewer sessions
 if(t.v>=5){t.dates??={};t.nextDate??=today();return t}
 t.v=5;t.heard??=[];t.notices??=[];t.qLeft=QPD;t.qpd=QPD;delete t.energy;t.dates??={};t.nextDate??=today();
 if(curOf(c))t.evidence.forEach(e=>{e.revealed=2});
 t.witnesses.forEach(w=>{w.askedIds??=[];w.opened??=[]});
 t.cards=dressCards(c,t,t.cards||[]);
 return t;
}
/* Questions this witness can be asked now: open ones plus those unlocked by an earlier answer. */
/* Every question a witness can be asked: the written ones plus questions a judge's order opened later
 * (follow-up node `recall`, ids prefixed with the node id so they never clash with the written ones). */
function allQ(c,t,i){
 const d=wDetail(c,i),w=t.witnesses[i];if(!w)return [];
 const fu=curOf(c)?.followUps||[];
 const extra=(w.extra||[]).flatMap(fid=>{const f=fu.find(x=>x.id===fid);return (f?.recall?.q||[]).map(q=>({...q,id:fid+'.'+q.id,next:(q.next||[]).map(n=>fid+'.'+n),hidden:!!q.hidden,ordered:fid}))});
 return [...(d?.q||[]),...extra];
}
const qById=(c,t,i,id)=>allQ(c,t,i).find(v=>v.id===id);
function questionsOf(c,t,i){
 const w=t.witnesses[i];if(!w)return [];
 return allQ(c,t,i).filter(q=>q.needs?needsMet(t,q.needs):!q.hidden||(w.opened||[]).includes(q.id));
}
/* v8.3: a case's own question that opens only after a record has arrived or another answer was heard */
function needsMet(t,n){
 if(n.follow)return t.evidence.some(e=>e.follow===n.follow)||(t.courtOrders||[]).some(o=>o.follow===n.follow&&(o.outcome==='done'||o.outcome==='partial'));
 if(n.heard)return t.heard.some(h=>h.w===n.heard[0]&&h.q===n.heard[1]);
 return true;
}
/* The answer depends on what really happened; a witness who changes their story swaps it. */
/* v10.7: a case-sheet witness answers as the person they are — the facts stay fixed (뼈대), only how much of them is
 * told changes. Someone shielding a party tells the other world's version of the same slot (a lie is always borrowed
 * from the sheet, never made up) until shown evidence or faced down; a frightened witness gives a vague first answer
 * and the facts once they settle. What a witness said is kept on the answer (heard.mode), so it never changes later. */
const VAGUE=['그게… 정확하게는 기억이 잘 안 납니다. 그때 저도 정신이 없어서요.','제가 뭘 잘못 말하면 어떻게 되는 건가요… 잘 모르겠습니다.',
 '솔직히 그날 일은 떠올리고 싶지가 않아서요. 확실한 건 말씀 못 드리겠습니다.','본 것 같기도 한데… 지금은 단정해서 말씀드리기가 어렵습니다.'];
/* v10.9: no manner gives the case away. How long a frightened witness stays vague depends on their nerve (1~3 answers,
 * some never open up until shown something); a nervous honest witness can also start vague; an honest witness with a
 * poor memory sometimes mixes up one point in good faith (another account's line from the sheet — never a new fact) and
 * corrects it when shown the record. Each choice is drawn once from the seed and the person, and kept. */
function nerve(c,t,i){const w=t.witnesses[i];if(w.nerve)return w.nerve;
 const tr=NPC[w.id]?.traits||{},sc=Number(tr.stressControl??50),u=T.unit(t.seed+':nerve:'+i);
 const vague=w.attitude==='fear'?(u<0.2?99:1+(sc<35?1:0)+(u>0.7?1:0)):w.attitude==='honest'&&sc<30&&u<0.5?1:0;
 const slip=w.attitude==='honest'?Math.max(0,Math.min(0.25,(85-Number(w.memory??85))/60)):0;   // memory 85+ never, 70 or less one answer in four
 return w.nerve={vague:window.VerdictTraits?.vagueFor?.(S,vague)??vague,slip}}
/* whom a witness would shield: the sheet's own field (match_play), else read from the stake line of a written case
 * (2026-11-10: the 60 written cases run on the same engine — planner) */
function coversOf(c,i){const d=wDetail(c,i);if(!d)return null;if(d.covers)return d.covers;const st=String(d.stake||'');
 if(/수사에 협조|검찰에 협조/.test(st))return 'p';if(/피해자|고소인|원고|유족/.test(st))return 'p';if(/피고인|피고(?!인)|가해/.test(st))return 'd';return null}
function answerMode(c,t,i,q){
 const h=(t.heard||[]).find(x=>x.w===i&&x.q===q.id&&x.mode);if(h)return h.mode;
 const w=t.witnesses[i];
 if(!w||w.detail||typeof q.a!=='object'||!('did' in q.a)||!('didnt' in q.a))return 'plain';   // a witness the court called by order answers plainly
 if(w.attitude==='protect'&&!w.owned&&coversOf(c,i))return 'cover';
 const nv=nerve(c,t,i),said=(t.heard||[]).filter(x=>x.w===i&&!x.struck&&x.q!==q.id&&!/^(cf|face):/.test(x.q));
 if(!w.owned&&said.length<nv.vague)return 'vague';
 if(nv.slip&&!w.owned&&q.a.did!==q.a.didnt&&T.unit(t.seed+':slip:'+i+':'+q.id)<nv.slip)return 'slip';
 return 'plain';
}
const sideOfKey=k=>k==='did'?'p':k==='didnt'?'d':'m';
function answerOf(c,t,i,q){
 if(typeof q.a!=='object')return {text:tell(c,t,q.a),side:q.side||'n'};
 /* v10.9: what was said stays said — the account a witness answered from is kept on the answer (heard.k), so a witness
  * who later changes their story (or goes back to it) never rewrites what the court already heard */
 const kept=(t.heard||[]).find(x=>x.w===i&&x.q===q.id&&x.k&&x.k in q.a);if(kept)return {text:tell(c,t,q.a[kept.k]),side:sideOfKey(kept.k),k:kept.k,...(kept.mode?{mode:kept.mode}:{})};
 const mode=answerMode(c,t,i,q);
 if(mode==='vague')return {text:VAGUE[T.hash(t.seed+':v:'+i+':'+q.id)%VAGUE.length],side:'n',mode};
 if(mode==='cover'){const k=coversOf(c,i)==='p'?'did':'didnt';return {text:tell(c,t,q.a[k]),side:k==='did'?'p':'d',mode,k}}
 if(mode==='slip'){const ks=['did','didnt','reason'].filter(k=>k in q.a&&k!==(t.truth in q.a?t.truth:'reason')&&q.a[k]!==q.a[t.truth]);
  if(ks.length){const k=ks[T.hash(t.seed+':slipk:'+i+':'+q.id)%ks.length];return {text:tell(c,t,q.a[k]),side:sideOfKey(k),mode,k}}}
 let key=t.truth in q.a?t.truth:'reason';
 const w=t.witnesses[i];
 if(w?.flipped&&key!=='reason')key=key==='did'?'didnt':'did';
 return {text:tell(c,t,q.a[key]),side:sideOfKey(key),k:key};
}
/* Trial dates on the game calendar. A session is dated when it opens; the next one is set two weeks later
 * (more when a delay is granted). Opening a session moves the world calendar forward to that date. */
const cal=()=>window.VerdictCalendar;
const today=()=>cal()?cal().today():0;
const dlabel=d=>cal()&&d!=null?cal().label(d):'';
/* One shared court calendar for every case. Opening a session moves the world forward by two weeks shared out
 * among the trials in progress (5 trials → about 3 days each), and the session takes today's date. So every case
 * reads the same calendar, and a case played alone still sees about two weeks between sessions. */
function openSession(c,st){
 const t=st?.trial4;if(!t||st.verdict||waiting(t)||t.dates?.[t.day]!=null)return false;
 t.dates??={};
 if(t.still){t.dates[t.day]=Math.floor(today())+(t.day-1);t.nextDate=t.dates[t.day];return true}   // the light trial fits inside its month (month.js turns the months)
 const running=Math.max(1,openCases().filter(x=>S.cases[x.id]?.trial4).length);
 const step=Math.max(2,Math.min(14,Math.round(14/running)));
 if(cal())cal().advanceTo(today()+(t.day===1&&!t.daysDone?Math.min(step,7):step));
 t.dates[t.day]=Math.floor(today());t.nextDate=t.dates[t.day];return true;
}
const sessionOpen=t=>t?.dates?.[t.day]!=null;
const dateOf=t=>t.dates?.[t.day]??Math.max(t.nextDate||0,today());
/* Decision cases (curated `decision`): one hearing, then a yes/no decision with no money. */
const isDecision=c=>!!curOf(c)?.decision;
/* v8.4: a sheet whose 'reason' world convicts of part of the charge must let the judge say so */
function partialOption(c){if(!curOf(c)?.partial||!Array.isArray(c.verdicts)||c.verdicts.some(o=>o.id==='partial'))return;
 const i=c.verdicts.findIndex(o=>T.direction(o,c.kind)==='acquit');c.verdicts.splice(i<0?c.verdicts.length:i,0,{id:'partial',label:'일부만 유죄',note:'증거로 보여준 부분만 인정한다'})}
function decisionVerdicts(c){partialOption(c);claimNotes(c);const d=curOf(c)?.decision;if(!d)return;c.verdicts=[{id:'full',label:tell(c,null,d.yes),note:tell(c,null,d.yesNote)},{id:'dismiss',label:tell(c,null,d.no),note:tell(c,null,d.noNote)}]}
/* v8.6.5: the civil options carry the amount the case itself claims (the generated story had its own figure) */
function claimNotes(c){const cl=!isCriminal(c)&&claimOf(c);if(!cl||!c.verdicts)return;
 for(const o of c.verdicts){if(o.id==='partial')o.note=`증거로 확인된 만큼만 인정한다 (청구 ${won(cl.amount)})`;else if(o.id==='full')o.note=`원고의 요구를 모두 인정한다 (청구 ${won(cl.amount)})`}}
const session=(c,n)=>isCriminal(c)?`제${n}회 공판`:isDecision(c)?`제${n}회 심리기일`:`제${n}회 변론기일`;
const clock=ms=>new Date(ms).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false});
// 재판일 1은 / 재판일 2는: particle after a spoken Korean number
const numFinal=n=>[1,1,0,1,0,0,1,1,1,1][Math.abs(n)%10]||(n%10===0&&n>0);
const dayP=(n,p)=>`재판일 ${n}${numFinal(n)?p:{'은':'는','을':'를','이':'가'}[p]}`;
const minsLeft=t=>Math.max(1,Math.ceil((t.nextAt-now())/MIN));
/* One status for every place that shows a case: header, case list, home. */
function stage(c,st){
 const t=st?.trial4;
 if(st?.verdict)return {k:'done',text:'선고 완료',short:'선고 완료'};
 if(!t||(!t.daysDone&&!t.log.length))return {k:'new',text:'재판 전 · 바로 시작할 수 있어요',short:'재판 전'};
 const pending=t.cards.filter(pend).length;
 if(t.daysDone>=t.minDays&&!(pending&&!waiting(t))){const more=waiting(t)&&!isDecision(c)&&t.daysDone<t.minDays+EXTRA_DAYS;
  return {k:'verdict',text:more?`⚖ 판결할 수 있어요 · 기일 더 열기는 ${minsLeft(t)}분 뒤`:'⚖ 판결할 수 있어요',short:more?`판결 가능 · 기일 ${minsLeft(t)}분 뒤`:'판결 가능'}}
 if(waiting(t))return {k:'wait',text:`⏳ ${session(c,t.day)} · ${dlabel(Math.max(t.nextDate||0,today()))} (${minsLeft(t)}분 뒤)`,short:`${minsLeft(t)}분 뒤 ${session(c,t.day)}`};
 if(pending)return {k:'req',text:`✋ 상대 측 신청 ${pending}건 · 답할 차례`,short:'상대 신청 답하기'};
 if(!sessionOpen(t))return {k:'ready',text:`▶ ${session(c,t.day)}을 열 수 있어요`,short:`${session(c,t.day)} 열기 전`};
 return {k:'ready',text:`▶ ${session(c,t.day)} 진행할 수 있어요`,short:`${session(c,t.day)} 진행 가능`};
}
function current(){const c=CASES.find(x=>x.id===ui.caseId),st=c&&S.cases[c.id];return c&&st?{c,st}:null}
/* v14.0: nobody waits in real time any more (a trial saved while waiting can simply go on) */
function waiting(){return false}
function addLog(t,kind,text){t.log.unshift({day:t.day,kind,text,at:now()});t.log=t.log.slice(0,60)}

/* ---------- text ---------- */
const PLAIN={'유죄 인정':['유죄','증거로 충분히 보여줬다'],'공소사실 일부만 인정':['일부만 유죄','증거로 보여준 부분만 인정한다'],
 '무죄 · 범죄의 증명 부족':['무죄','아직 남은 의문이 커서 책임을 묻기 어렵다'],'원고 청구 인용':['원고 승소','원고의 요구를 모두 인정한다'],
 '원고 청구 일부 인용':['원고 일부 승소','증거로 확인된 만큼만 인정한다'],'원고 청구 기각':['원고 패소','요구를 뒷받침할 증거가 모자라다']};
const plainLabel=v=>PLAIN[v.label]?.[0]||v.label,plainNote=v=>PLAIN[v.label]?.[1]||v.note||'';
const wName=(t,i)=>i==='party'?(NPC[t.party?.id]?.name||'당사자'):NPC[t.witnesses[i]?.id]?.name||'증인';
/* v8.6: the record shown to a witness ('cf:<evidence id>') */
const shownTitle=(t,h)=>String(h.q||'').startsWith('cf:')?t.evidence.find(e=>e.id===String(h.q).slice(3))?.title||'':'';
/* v8.6 조건부 채택: which lines of the record the judge uses, and on what condition.
 * v8.6.4 (user): 조건부 채택 = use only some lines of the record. e.cond={rows:null|[line index]}, saved with the evidence. */
const evRows=(c,t,e)=>{const d=evDetail(c,e);return d?.excerpt?String(tell(c,t,d.excerpt)).split(/\s+\/\s+/).filter(Boolean):[]};
const CHECK_STOP=new Set(['기록','내역','자료','같은','비교해','맞춰','보세요','확인해','생각해','따져','함께','그날','증인','증인에게','사람','어떤','절차','이유','방법','부분','말한','직접','처방전','누가','어떻게','언제부터','먼저','나란히','놓고','구분해','물어보세요','있는지','없는지','실제','이것','그것','다른','처음']);
/* what the bench note ('대조해 볼 것') points at: another record in this trial or a witness, by shared words */
function condLink(c,t,e){
 const d=evDetail(c,e);if(!d?.check)return null;
 const toks=String(tell(c,t,d.check)).replace(/["'“”‘’.,·()?]/g,' ').split(/\s+/)
  .map(w=>w.replace(/(으로|에게|에서|끼리|하고|이랑|와|과|가|이|를|을|은|는|의|에|로|도|만)$/,'')).filter(w=>w.length>=2&&!CHECK_STOP.has(w));
 if(!toks.length)return null;
 const score=s=>toks.filter(k=>String(s||'').includes(k)).length;let best=null;
 t.evidence.forEach(x=>{if(x.id===e.id)return;const n=score(x.title);if(n&&(!best||n>best.n))best={kind:'e',id:x.id,name:x.title,n}});
 t.witnesses.forEach((w,i)=>{const n=score(w.role);if(n&&(!best||n>best.n))best={kind:'w',id:i,name:wName(t,i),n}});
 return best;
}
const condOf=(c,t,e)=>{if(!e.cond||e.cond.how)e.cond={rows:e.cond?.rows||null};return e.cond};
/* the lines the judge chose to use (all of them unless some were left out) */
function condUsed(c,t,e){const rows=evRows(c,t,e),k=e.cond;return !k?.rows?rows:rows.filter((_,i)=>k.rows.includes(i))}
function condSet(c,t,e,choice){
 const k=condOf(c,t,e),rows=evRows(c,t,e);if(!choice.startsWith('row:'))return;
 const i=Number(choice.slice(4));if(!(i>=0&&i<rows.length))return;
 const on=k.rows?[...k.rows]:rows.map((_,j)=>j),at=on.indexOf(i);
 if(at>=0){if(on.length<=1){toast('쓸 부분을 한 줄 이상 남겨야 해요.');return}on.splice(at,1)}else on.push(i);
 k.rows=on.length===rows.length?null:on.sort((a,b)=>a-b);
 addLog(t,'증거',`${e.title}: ${k.rows?`${rows.length}줄 중 ${k.rows.length}줄만 씀`:'모든 줄을 씀'}`);
}
const short=(s,n=46)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s};
const P=(name,p)=>window.VerdictCurated?VerdictCurated.particle(name,p):name+p;
/* a quoted title with the right particle: '감정서'를 / '영상'을 (2026-11-08) */
const qt=(w,p)=>`'${w}'`+P(String(w),p).slice(String(w).length);

/* ---------- objections and delay requests ----------
 * v8.2: objections come up during questioning, not before the session (`live`). Leading and relevance objections are
 * ruled on right after the question and before the answer ('before'); hearsay is ruled on after the answer ('after').
 * A live card counts as waiting for the judge only once it has come up (`fired`). Cards from older saves keep the
 * pre-session flow. */
const pend=v=>!v.choice&&v.type!=='media'&&!(v.live&&!v.fired);
const liveWhen=card=>card.otype==='hearsay'||(card.otype==='lead'&&card.valid)?'after':'before';
const OBJ={lead:'유도신문',hearsay:'전문증거(남에게 들은 말)',relevance:'관련성 없음'};
/* Only case-authored evidence can be filed spontaneously. A filed exhibit cannot
 * be filed again in response to a judicial order. */
function filingPool(c,t){
 const cur=curOf(c),pool=[];
 if(!cur)return pool;
 if(cur.late&&!t.lateDone&&!t.lateDue&&!t.evidence?.some(e=>e.late))
  pool.push({source:'late',by:/검찰|원고/.test(cur.late.by||'')?'p':'d',title:tell(c,t,cur.late.title)});
 for(const f of cur.followUps||[]){
  if(!f.evidence||f.now||!['p','d'].includes(f.to)||!T.nodeOpen(f,nodeState(t)))continue;
  if(t.evidence?.some(e=>e.follow===f.id)||(t.courtOrders||[]).some(o=>o.follow===f.id))continue;
  // 2026-11-10: material that does not exist in this case's world (have:false, or a fixed 'none'/'declined' result) is
  // never filed on a party's own — it used to arrive as an exhibit reading '기록 없음'
  if(pick(f.have,t.truth)===false||['none','declined'].includes(f.result?pick(f.result,t.truth):''))continue;
  pool.push({source:'follow',followId:f.id,by:f.to,title:tell(c,t,f.evidence.title)});
 }
 return pool;
}
function dressCards(c,t,cards){
 let rolled=(cards||[]).filter(card=>!card.choice&&(card.type==='objection'||card.type==='delay'));
 const retained=(cards||[]).filter(card=>card.type!=='objection'&&card.type!=='delay');
 /* v11.12: with 2-3 sessions the dice may never roll a filing day, so the case's late exhibit is guaranteed by the 2nd session */
 if(!rolled.length&&!retained.some(card=>card.type==='filing')&&curOf(c)?.late&&!t.lateDone&&!t.lateDue&&!t.evidence?.some(e=>e.late)&&t.day>=Math.min(2,t.minDays)&&!isDecision(c))rolled=[{id:'d'+t.day+'-late',type:'delay',choice:null}];
 if(!rolled.length||retained.some(card=>card.type==='filing'))return retained;
 const pool=filingPool(c,t);if(!pool.length)return retained;
 const before=(t.filingHistory||[]).slice(-1)[0];
 const options=pool.some(x=>x.by!==before)?pool.filter(x=>x.by!==before):pool;
 const chosen=options[T.hash(t.seed+':filing:'+t.day)%options.length];
 return retained.concat([{id:rolled[0].id,type:'filing',choice:null,by:chosen.by,
  source:chosen.source,followId:chosen.followId||null,title:chosen.title,dressed:true}]);
}

/* a witness's answer turned into the leading question that would have put it in the witness's mouth:
 * "제가 봤어요" → "증인이 봤지요?". Returns null when the sentence does not end in a form we can turn. */
function leadOf(text){
 const ss=String(text||'').split(/(?<=[.?!])\s+/).map(v=>v.replace(/[.!?。…\s]+$/,'').trim()).filter(Boolean);
 const hedge=v=>/^(네|아뇨|아니요|글쎄|솔직히|잘 모르|기억이)|아니에요$|모르겠어요$/.test(v);
 let x=ss.find(v=>/\d/.test(v)&&!hedge(v))||ss.find(v=>!hedge(v))||ss[0];if(!x)return null;
 const core=x.length>36?x.slice(0,35)+'…':x;
 x=x.replace(/^제가\s/,'증인이 ').replace(/^저는\s/,'증인은 ').replace(/^저도\s/,'증인도 ').replace(/^제\s/,'증인의 ').replace(/^저희\s/,'증인 쪽 ');
 const R=[[/(을|ㄹ) 거예요$/,'지요?'],[/이요$/,'이었지요?'],[/(이에요|이었어요)$/,m=>m==='이었어요'?'이었지요?':'이지요?'],[/예요$/,'지요?'],[/했어요$/,'했지요?'],[/해요$/,'하지요?'],[/돼요$/,'되지요?'],
  [/(었|았|였|했|겠)(어요|습니다)$/,(m,p)=>p+'지요?'],[/(습니다|ㅂ니다)$/,'지요?'],[/(거든요|네요|는데요|어요|아요)$/,'지요?']];
 for(const [re,to] of R)if(re.test(x)){const out=x.replace(re,to);if(out!==x&&/지요\?$/.test(out))return {ask:out,core};}
 return {ask:`${x}, 맞지요?`,core};
}
function cardText(card,t,c){
 const lawyer=NPC[t.opponent]?.name||'상대';
 const crim=isCriminal(c),asker=crim?`${prosName(c)} 검사`:'원고 대리인',objector=crim?`${lawyer} 변호사`:`피고 대리인 ${lawyer} 변호사`;
 if(card.type==='media')return {title:'법정 밖 언론 플레이',who:objector,body:`${objector}가 기자들 앞에서 의뢰인의 억울함을 호소했다. 여론이 흔들린다.`};
 if(card.type==='objection'){
  const wn=wName(t,card.w),d=wDetail(c,card.w);
  let target,reason;
  /* show what was asked and, where there was one, what the witness answered, so the judge can rule on the exchange */
  let ask,answer=null,first='',prevA='';
  if(card.otype==='lead'&&card.valid){
   /* v8.6.2: the leading follow-up grows out of the question the judge actually picked — the asker repeats the
    * witness's own answer back as a "…지요?" question, so the screen shows what was asked and which answer was put in */
   const q=card.q?qById(c,t,card.w,card.q):null,a=q?answerOf(c,t,card.w,q).text:'',l=a?leadOf(a):null;
   if(l){ask=l.ask;first=tell(c,t,q.q);prevA=a;answer=card.live&&card.choice!=='reject'?null:'네, 맞습니다.';reason=`검사가 증인의 답 가운데 "${l.core}"를 질문에 그대로 넣어 '맞지요?' 하고 확인받으려 합니다. 증인이 직접 겪은 일을 스스로 말하게 해야 합니다.`}
   else{ask=tell(c,t,d?.lead||'그렇게 하신 거죠?');answer=card.live&&card.choice!=='reject'?null:'네, 그렇습니다. 그랬던 것 같아요.';reason=`질문에 이미 답이 들어 있습니다. 증인이 직접 겪은 일을 스스로 말하게 해야 합니다.`}
   if(!isCriminal(c))reason=reason.replace('검사가','원고 대리인이')}
  else if(card.otype==='hearsay'){const open=(d?.q||[]).filter(q=>!q.hidden&&q.side!=='n'),q=card.q?questionsOf(c,t,card.w).find(x=>x.id===card.q):open.length?open[(T.hash(t.seed+':'+card.id)>>>5)%open.length]:null;
   ask=tell(c,t,q?.q||'그날 무슨 일이 있었는지 말해 주세요.');answer='그 부분은 제가 직접 본 건 아니고, 그렇게 됐다고 다른 사람한테서 들었습니다.';
   reason='증인은 직접 보거나 들은 것이 아니라 남에게 전해 들은 말을 옮기고 있습니다. 원래 말한 사람을 법정에 불러야 합니다.'}
  else{const q=(d?.q||[]).find(x=>x.id===card.q);ask=tell(c,t,q?.q||'그날 무엇을 보셨습니까?');if(q&&t.witnesses[card.w]&&(!card.live||card.choice==='reject'))answer=answerOf(c,t,card.w,q).text;
   reason=card.otype==='lead'?'질문이 답을 정해 놓고 있습니다.':'이 질문은 사건과 관계가 없습니다.'}
  target=`${asker}: "${ask}"`+(answer?`\n${wn}: "${answer}"`:'');
  return {title:`이의 제기 · ${OBJ[card.otype]}`,who:objector,
   body:first?`${objector}가 ${asker}의 덧붙인 질문에 이의를 제기했습니다.`:`${objector}가 ${asker}의 신문에 ${window.VerdictCourtMemory?.strategy(t.opponentMemory)==='cautious'?'조심스럽게 ':''}이의를 제기했습니다.`,target:`${asker} → 증인 ${wn}`,quote:target,ask,answer,askBy:asker,wn,reason,prevQ:first,prevA,
   /* plain words: what each choice does to this question and answer */
   choices:card.live&&liveWhen(card)==='before'?['이의를 받아들임 — 질문을 거두고 답을 듣지 않음','이의를 받아들이지 않음 — 증인이 답함']
    :answer?['이의를 받아들임 — 이 질문과 답은 판단에서 뺌','이의를 받아들이지 않음 — 이 답을 기록에 남김']
    :['이의를 받아들임 — 이 질문은 더 할 수 없음','이의를 받아들이지 않음 — 이 질문을 계속할 수 있음']};
 }
 // delay
 const late=curOf(c)?.late,fromP=card.by==='p',who=fromP?(crim?`${prosName(c)} 검사`:'원고 대리인'):objector;
 const wn=wName(t,(T.hash(t.seed+card.id)>>>2)%Math.max(1,t.witnesses.length));
 const reason=card.valid?(fromP?`추가로 확보 중인 자료(${tell(c,t,late?.title||'감정 결과')})의 회신이 아직 오지 않았습니다. 기관에 보낸 요청 공문을 함께 냅니다.`
   :card.reasonKey?`증인 ${P(wn,'이')} 입원해 다음 기일에 나올 수 없습니다. 진단서를 제출합니다.`:`어제 받은 자료(${tell(c,t,late?.title||'상대방 제출 자료')})를 검토할 시간이 필요합니다. 자료 수령 확인서를 냅니다.`)
  :(card.reasonKey?'준비가 조금 더 필요합니다.':'의뢰인과 다시 상의할 시간이 필요합니다.');
 const other=fromP?(crim?`${lawyer} 변호사`:'피고 대리인'):(crim?`${prosName(c)} 검사`:'원고 대리인');
 const opinion=card.valid?`${other}: "필요한 범위에서만 허가해 주십시오."`:`${other}: "구체적인 사유가 없습니다. 미루면 증인의 기억만 흐려집니다."`;
 return {title:'기일 연기 신청',who,body:`${who}가 다음 기일을 ${card.weeks}주 미뤄 달라고 신청했습니다.`,reason,opinion,
  choices:['연기 허가 — 다음 기일이 늦게 열림','연기 기각 — 예정대로 진행']};
}

/* ---------- v6: showing evidence to a witness, and bringing two witnesses face to face ----------
 * Both cost questions. Outcomes come from the witness's attitude and character plus the case seed;
 * what a witness admits always follows the hidden truth, so pressure uncovers facts rather than inventing them. */
const ADMIT={
 did:['그 기록 앞에서는 더 감출 수가 없네요. 처음에 말을 줄였습니다. 실제로 본 건 더 분명했어요','솔직히 말씀드리면 그날 일은 제가 말한 것보다 더 심각했습니다'],
 didnt:['솔직히 제가 들은 건 짐작이었어요. 확실하게 본 건 없습니다','제가 의심을 키우는 쪽으로 말을 보탰습니다. 직접 본 건 아니에요'],
 reason:['다 말씀드리지 못한 사정이 있습니다. 한쪽만 탓할 일이 아니었어요','그날 일에는 제가 빼놓은 앞뒤 사정이 있습니다. 먼저 시작한 건 한 사람만이 아니었어요']};
/* evidence that contradicts what this witness has said on the same issue */
function conflicts(c,t,i){
 const mine=t.heard.filter(h=>h.w===i&&!h.struck&&!h.tainted&&(h.side==='p'||h.side==='d'));
 return t.evidence.filter(e=>{if(e.decision!=='use'&&e.decision!=='conditional')return false;const d=evDetail(c,e);
  return d&&(d.side==='p'||d.side==='d')&&!(t.witnesses[i].shown||[]).includes(e.id)&&mine.some(h=>h.issue===d.issue&&h.side!==d.side)});
}
/* v8.6.1: what the witness actually says when shown a record — the earlier words in quotes, the line of the record,
 * and (when correcting) what the record says happened. Falls back to the plain lines when the record has no text. */
function confrontWords(c,t,i,e,d){
 const said=t.heard.filter(h=>h.w===i&&h.issue===d.issue&&!h.struck&&!h.tainted&&(h.side==='p'||h.side==='d'));
 const textOf=h=>{if(!h)return '';if(h.text)return h.text;const q=qById(c,t,i,h.q);return q?answerOf(c,t,i,q).text:''};
 const clip=x=>{x=String(x||'').split(/(?<=[.?!])\s+/)[0].replace(/[.。]$/,'');return x.length>40?x.slice(0,39)+'…':x};
 const against=said.filter(h=>h.side!==d.side),earlier=clip(textOf(against[against.length-1])),first=clip(textOf(said[0]));
 const rows=evRows(c,t,e),row=clip(rows.find(r=>warnRow(r))||rows[0]||'');
 const sc=String(e.scope||'').trim().replace(/[.。]$/,''),fact=/다$/.test(sc)?sc:'';
 return {earlier,first,row,fact,pick:T.hash(t.seed+':cw:'+i+':'+e.id)%2};
}
function confront(c,t,i,eid){
 const w=t.witnesses[i],e=t.evidence.find(x=>x.id===eid),d=e&&evDetail(c,e);if(!w||!d)return '';
 if(t.qLeft<1){toast('오늘 신문 시간이 끝났어요.');return ''}
 t.qLeft--;(w.shown??=[]).push(eid);
 const against=(t.heard||[]).some(h=>h.w===i&&!h.struck&&h.issue===d.issue&&h.side!=='n'&&h.side!==d.side);
 const force=(against?1:0.45)*(0.7+0.6*Math.min(100,Number(e.strength??60))/100)*(e.publicFlaw?0.7:1);
 const name=wName(t,i),o=T.confrontOutcome({attitude:w.attitude,flipped:w.flipped,traits:NPC[w.id]?.traits||{},force},t.truth,t.seed+':cf:'+i+':'+eid);
 let text,side=o.side,label,strike=o.strike;
 const cw=confrontWords(c,t,i,e,d),at=cw.row?`${e.title}에 적힌 '${cw.row}' 부분`:P(e.title,'을');
 if(o.kind==='hold'){text=cw.earlier?(cw.pick?`${cw.row?at+'이 있어도':P(e.title,'이')+' 있어도'}, 제가 "${cw.earlier}"라고 한 건 직접 겪은 대로 말씀드린 겁니다. 바꿀 게 없습니다`
   :`기록은 기록이고요. "${cw.earlier}" — 제가 본 건 그랬습니다. 그 기록이 그날 일을 다 담고 있지는 않을 겁니다`)
   :`그 ${P(e.title,'이')} 뭘 말하든 제가 기억하는 건 그대로입니다`;label='증거를 보고도 바꾸지 않은 말'}
 else if(o.kind==='correct'){text=cw.earlier?(cw.pick?`${cw.row?at+'을 보니':P(e.title,'을')+' 보니'} 제가 잘못 기억했네요. 아까 "${cw.earlier}"라고 한 건 거두겠습니다.${cw.fact?` ${cw.fact}는 게 맞는 것 같습니다`:' 기록대로가 맞을 겁니다'}`
   :`"${cw.earlier}"라고 말씀드렸는데, 기록을 보니 아니었습니다.${cw.fact?` ${cw.fact}는 쪽이 맞겠네요. 제가 헷갈렸어요`:' 제가 헷갈렸어요'}`)
   :'제 기억이 틀렸을 수 있겠네요. 그 기록이 더 정확할 겁니다';label='증거를 보고 정정한 말'}
 else if(o.kind==='revert'){w.flipped=false;text=cw.first&&cw.first!==cw.earlier?`${cw.row?at+'을 보니':'기록을 보니'} 처음에 말씀드린 "${cw.first}"라는 말이 맞습니다. 중간에 말이 흔들렸어요`:'기록을 보니 처음에 말씀드린 게 맞습니다. 중간에 말이 흔들렸어요';label='처음 진술로 돌아온 말'}
 else{const pool=ADMIT[t.truth]||ADMIT.reason;text=(cw.earlier?`"${cw.earlier}"라고 한 건 다 말씀드린 게 아니었습니다. `:'')+pool[T.hash(t.seed+i+eid)%pool.length];label=w.attitude==='fear'?'두려움을 털어놓으며 한 말':'감싸던 것을 털어놓은 말';w.revealed=2;w.owned=true}
 if(strike)t.heard.forEach(h=>{if(h.w===i&&h.issue===d.issue&&!h.text&&(h.side==='p'||h.side==='d')&&h.side!==d.side)h.struck=true});
 t.heard.push({w:i,q:'cf:'+eid,side,issue:d.issue,day:t.day,text,label,...(against?{pressed:true}:{})});
 addLog(t,'증거 대조',`${name}에게 ${P(e.title,'을')} 보여 줌 — "${text}"`);
 remember(w.id,'법정',`${shortName(c)} 재판에서 ${P(e.title,'을')} 보고 "${short(text,30)}"라고 말함`,c.id);
 return `${name}: "${short(text,44)}"`;
}
/* two witnesses whose answers on one issue point opposite ways */
function clashPair(t,issue){const hs=t.heard.filter(h=>h.issue===issue&&!h.struck&&!h.tainted&&h.w!=='party');
 const a=hs.find(h=>h.side==='p'),b=hs.find(h=>h.side==='d'&&h.w!==a?.w);return a&&b?[a.w,b.w]:null}
function faceOff(c,t,issue){
 const pair=clashPair(t,issue);if(!pair)return '';
 if(t.qLeft<2){toast('대질 신문에는 남은 신문이 2번 필요해요.');return ''}
 t.qLeft-=2;(t.faced??=[]).push(issue);
 const wv=i=>({traits:NPC[t.witnesses[i].id]?.traits||{},reliability:t.witnesses[i].reliability,attitude:t.witnesses[i].attitude});
 const [pi,di]=pair,o=T.faceOffOutcome(wv(pi),wv(di),t.truth,t.seed+':face:'+issue),iss=issuesOf(c).find(x=>x.id===issue);
 let text;
 if(o.result==='draw'){text=`${P(wName(t,pi),'과')} ${wName(t,di)} 모두 물러서지 않았다. 누구 말이 맞는지는 다른 근거로 가려야 한다`;
  t.heard.push({w:pi,q:'face:'+issue,side:'n',issue,day:t.day,text:'저는 제가 본 대로 말했습니다. 바꿀 게 없습니다',label:'대질에서 한 말'})}
 else{const lose=o.result==='p-yields'?pi:di,win=lose===pi?di:pi,ls=lose===pi?'p':'d';
  t.heard.forEach(h=>{if(h.w===lose&&h.issue===issue&&h.side===ls&&!h.text)h.struck=true});t.witnesses[lose].owned=true;
  t.heard.push({w:lose,q:'face:'+issue,side:'n',issue,day:t.day,text:`${wName(t,win)}의 말을 들으니 제가 잘못 기억했을 수도 있겠습니다`,label:'대질에서 물러선 말'});
  text=`대질 끝에 ${P(wName(t,lose),'이')} 한발 물러섰다. ${P(wName(t,win),'은')} 처음 말을 그대로 지켰다`}
 addLog(t,'대질',`'${iss?.title||'쟁점'}' · ${text}`);
 return `⚖ 대질 · ${short(text,60)}`;
}
/* ---------- v6.2: the judge's orders between hearings ----------
 * At a hearing the judge can ask a side to explain a point, look for records, propose a witness or bring a witness back.
 * Results arrive when the next hearing opens. What can come back is written in advance (curated `followUps`, the
 * case's late evidence, witnesses' unopened questions); nothing is invented, and "there is no such record" is a
 * proper answer. In a criminal case the defence may decline: the accused never has to prove anything.
 * Every order is keyed, so the same order cannot be given twice and a reload never duplicates a result. */
const ORDER_MAX_DAY=2,ORDER_MAX_CASE=6,LATE_STAGE=5;
const ORDER_LABEL={records:'자료 제출',original:'원본 확인',witness:'증인 신청',explain:'석명 요구',expert:'보충 감정',compare:'비교표 제출',alibi:'동선 자료 확인',recall:'증인 재신문'};
const toWord=(c,to)=>to==='both'?'양측':isCriminal(c)?(to==='p'?'검찰':'변호인'):(to==='p'?'원고 측':'피고 측');
const pick=(x,truth)=>x&&typeof x==='object'&&!Array.isArray(x)&&('did' in x||'didnt' in x||'reason' in x)?(x[truth]??x.reason??x.did):x;
/* Orders: between hearings in an ordinary trial; on the spot (node.now) in a one-hearing decision case. */
const quick=t=>!!t?.quick&&!t.deep;   // the light trial (quick_trial.js) orders and hears on the spot
const canOrder=(c,t)=>quick(t)?!isDecision(c)&&!t.final:sessionOpen(t)&&!waiting(t)&&(isDecision(c)?!t.daysDone:t.daysDone+1<t.minDays+EXTRA_DAYS);
const nodeState=t=>({day:t.day,heard:t.heard||[],orders:Object.fromEntries((t.courtOrders||[]).filter(o=>o.follow).map(o=>[o.follow,o.status==='pending'?'pending':o.outcome]))});
function availableOrders(c,t){
 const cur=curOf(c);if(!cur||!canOrder(c,t))return [];
 const used=new Set((t.courtOrders||[]).map(o=>o.key)),out=[],iss=id=>issuesOf(c).find(x=>x.id===id),dec=isDecision(c),st=nodeState(t);
 // 1) the case's own follow-up nodes whose trigger has happened (late hearings: only clarifying, no new facts)
 for(const f of cur.followUps||[]){
  if(!!f.now!==dec||used.has('f:'+f.id)||!T.nodeOpen(f,st)||t.evidence.some(e=>e.follow===f.id))continue;
  if(t.day>=LATE_STAGE&&!['explain','recall'].includes(f.type))continue;
  if(f.type==='recall'&&!t.witnesses[f.recall?.w])continue;
  out.push({key:'f:'+f.id,follow:f.id,issue:f.issue,type:f.type,to:f.to,w:f.recall?.w,text:tell(c,t,f.ask),own:true});
 }
 if(dec)return out;
 // 2) written material the case already has: the late document, hidden questions of the written witnesses
 if(cur.late&&!t.lateDone&&!t.lateDue&&t.day<LATE_STAGE){const to=/검찰|원고/.test(cur.late.by)?'p':'d',is=iss(cur.late.issue);
  out.push({key:'late',issue:cur.late.issue,type:'records',to,own:true,text:`${P(toWord(c,to),'은')} ${qt(is?.title||'쟁점','과')} 관련해 아직 내지 않은 자료가 있는지 확인해 다음 기일까지 제출해 주세요.`})}
 t.witnesses.forEach((w,i)=>{if(w.detail)return;const d=wDetail(c,i);for(const is of issuesOf(c)){
  const hid=(d?.q||[]).filter(q=>q.hidden&&q.issue===is.id&&!(w.opened||[]).includes(q.id)&&!(w.askedIds||[]).includes(q.id));
  if(hid.length)out.push({key:`r:${i}:${is.id}`,issue:is.id,type:'recall',to:'both',w:i,own:true,text:`증인 ${P(wName(t,i),'을')} 다음 기일에 다시 불러 '${is.title}'에 대해 더 묻겠습니다. 양측은 증인이 출석하도록 협조해 주세요.`})}});
 // 3) Grounded clarifications only. Never pad the order list with identical generic summaries.
 // Use evidence already revealed in this hearing and answers already heard, not sealed truth or future exhibits.
 if(out.filter(o=>!used.has(o.key)).length<3){
  for(const is of issuesOf(c)){
   // A second generic clarification about the same issue is not a new order.
   const prior=(t.courtOrders||[]).filter(o=>o.issue===is.id&&o.type==='explain');
   if(out.some(o=>o.issue===is.id&&o.type==='explain'))continue;
   // v10.6: one request per issue, unless the last one could not tell the stories apart and the record has grown since
   const last=prior[prior.length-1];
   if(last&&(last.status==='pending'||last.check!=='open'||explainAnchors(c,t,is.id).length<=(last.anchors||0)))continue;
   const sfx=prior.length?':'+(prior.length+1):'';
   const e=(t.evidence||[]).find(e=>e.revealed>0&&evDetail(c,e)?.issue===is.id);
   const h=(t.heard||[]).find(h=>h.issue===is.id&&!h.struck&&!h.tainted&&h.w!=='party');
   if(e&&!used.has('x:e:'+is.id+sfx)){
    const d=evDetail(c,e),content=d?.shows?short(tell(c,t,d.shows),90):short(e.scope||'',90);
    out.push({key:'x:e:'+is.id+sfx,issue:is.id,type:'explain',to:'both',target:e.title,
     text:`자료 ${qt(e.title,'을')} 확인하세요. ${content?`자료 내용: ${content}. `:''}자료에서 직접 확인되는 사실과 아직 입증되지 않은 주장을 구분하고, 그 근거를 서면으로 제출하세요.`});
   }else if(h&&!used.has('x:h:'+is.id+sfx)){
    const name=wName(t,h.w),q=qById(c,t,h.w,h.q);
    const words=h.text||h.said||(q?shownAnswer(c,t,h.w,q):'');
    out.push({key:'x:h:'+is.id+sfx,issue:is.id,type:'explain',to:'both',target:name+' 증언',
     text:`${name} 증언${words?` “${short(words,85)}”`:''}을 검토하세요. 직접 확인한 사실과 전해 듣거나 추측한 내용을 구분해 그 근거를 제출하세요.`});
   }
  }
 }
 const seen=new Set();
 return out.filter(o=>{
  if(used.has(o.key))return false;
  if(o.type!=='explain')return true;
  if(seen.has(o.issue))return false;
  seen.add(o.issue);return true;
 });
}
function issueOrder(c,t,key){
 if(!canOrder(c,t))return '';
 const today_=(t.courtOrders||[]).filter(o=>o.day===t.day).length;
 if(!quick(t)&&today_>=ORDER_MAX_DAY){toast(`한 기일에 주문은 ${ORDER_MAX_DAY}건까지예요.`);return ''}
 if((t.courtOrders||[]).length>=ORDER_MAX_CASE){toast(`이 사건에서 낼 수 있는 주문은 ${ORDER_MAX_CASE}건까지예요.`);return ''}
 const o=availableOrders(c,t).find(x=>x.key===key);if(!o)return '';
 const f=o.follow&&(curOf(c)?.followUps||[]).find(x=>x.id===o.follow),now=!!f?.now;
 (t.courtOrders??=[]).push({...o,day:t.day,due:now?t.day:t.day+1,status:'pending',outcome:null,now,delayed:now});
 addLog(t,'주문',`${toWord(c,o.to)}에게 ${ORDER_LABEL[o.type]||'요청'} — ${o.text}`);
 if(now){resolveOrders(c,t);const last=t.changes?.items?.slice(-1)[0];return `${short(last?.text||'답변을 들었어요',60)}`}
 return `주문 · ${toWord(c,o.to)}: ${short(o.text,40)} (다음 기일에 결과)`;
}
function orderSkill(c,t,to){const s=to==='p'?lawyerSkill(c.side?.[0]):to==='d'?lawyerSkill(t.opponent):(lawyerSkill(c.side?.[0])+lawyerSkill(t.opponent))/2;return s}
const LEGAL_OK='재판장 주문에 따라 제출돼 절차상 문제는 없다.';
function followEvidence(c,t,f,partial){
 const E=f.evidence,R=x=>pick(x,t.truth),tl=x=>tell(c,t,x||'');
 const ts=T.truthSide(t.truth),side=R(E.side)||(ts==='m'?'n':ts),part=partial&&E.part?R(E.part):null;
 const detail={kind:E.kind,by:E.by,when:tl(E.when),excerpt:tl(part||R(E.excerpt)),how:tl(E.how)+' '+(E.legal?tl(E.legal):LEGAL_OK)+(partial?' 요청한 범위 가운데 일부만 제출됐고, 빠진 부분은 확인되지 않았다.':''),
  issue:f.issue,side:partial&&!part?'n':side,check:tl(E.check),flaw:E.flaw||'none',title:tl(E.title)+(partial?' (일부)':''),shows:tl(R(E.shows)),...(E.says&&!partial?{says:tl(R(E.says))}:{}),caveat:tl(E.caveat)+(partial?' 일부만 나온 자료라 이것만으로 단정할 수 없다.':'')};
 const id='e'+t.evidence.length;
 const ns=T.roll({id:c.id+'-f-'+f.id,strict:true,evidence:[{id,title:detail.title,note:detail.caveat,scope:detail.shows,hintFlaw:detail.flaw}],witnesses:[],truth:t.truth},t.seed+':follow:'+f.id,[]).evidence[0];
 ns.detail=detail;ns.follow=f.id;ns.arrivedDay=t.day;ns.ordered=true;t.evidence.push(ns);return ns;
}
function followWitness(c,t,f){
 const W=f.witness,i=t.witnesses.length;
 const id=freshNPC(W.role,S.caseSerial||1,c.story?.deep?.key||c.contentPack?.category||'contract');NPC[id].role=W.role;NPC[id].caseWitnessRole=W.role;NPC[id].backstory=tell(c,t,W.story);
 const w={id,role:W.role,knowledge:'',interest:W.stake||'',attitude:'honest',reliability:60,memory:70,revealed:0,asked:0,flipped:false,askedIds:[],opened:[],story:tell(c,t,W.story),ordered:true,follow:f.id,
  detail:{role:W.role,story:W.story,stake:W.stake||'',lead:W.lead||'',q:W.q}};
 t.witnesses.push(w);witnessProfile(c,i,id);behaviour(c,i,w,t.seed+':follow');
 remember(id,'관련 사건',c.name+'의 증인으로 출석 (재판장 주문)',c.id);return w;
}
/* What each side says when asked to clarify. A party's statement is a claim, not a finding: it goes into the
 * record as what that side said. */
function explainText(c,t,f){
 const A=f.answer||{},line=k=>A[k]?`${sideWord(c,k)}: "${tell(c,t,pick(A[k],t.truth))}"`:'';
 return [line('p'),line('d')].filter(Boolean).join(' / ');
}
/* v10.6 → v10.9: what is already in court on one issue, held fact by fact against each side's own account.
 * Each side's account is the world it argues for (prosecution / plaintiff: 'did', defence: 'didnt') as written in the
 * case. A record fits a side when every line of it, as it stands in court, is what that side's account says it would
 * be; a line the account cannot hold is a concrete clash, shown word for word. A record that reads the same under both
 * accounts (the CCTV shows the accused going in — both sides agree on that) never clashes, so taking different sides is
 * not a contradiction. The hidden truth is not read: only the text in court and the two written accounts. Evidence whose
 * flaw the court has seen counts only as much as testimony; set-aside and illegal material and struck words never count. */
const ACC={p:'did',d:'didnt'};
const rowsOf=x=>String(x||'').split(/\s+\/\s+/).map(r=>r.trim()).filter(Boolean);
function rawExcerpt(c,e){const cur=curOf(c);if(!cur)return null;
 if(e.follow){const f=(cur.followUps||[]).find(x=>x.id===e.follow);return f?.evidence?.excerpt??null}
 if(e.late)return cur.late?.excerpt??null;const i=Number(String(e.id).slice(1));return cur.evidence?.[i]?.excerpt??null}
function explainAnchors(c,t,issue){
 const out=[];
 for(const e of t.evidence||[]){if(!(e.revealed>0)||e.decision==='exclude'||e.flawType==='illegal'||/\(일부\)$/.test(e.title))continue;
  const d=evDetail(c,e);if(d?.issue!==issue)continue;const raw=rawExcerpt(c,e);
  if(!raw||typeof raw!=='object'||!('did' in raw)||!('didnt' in raw))continue;   // the same text under every account: nothing to clash with
  const shown=rowsOf(tell(c,t,d.excerpt)),fits={},line={};
  for(const sd of ['p','d']){const acc=new Set(rowsOf(tell(c,t,raw[ACC[sd]])));const miss=shown.find(r=>!acc.has(r));fits[sd]=!miss;if(miss)line[sd]=miss}
  out.push({key:'e:'+e.id,label:e.title,kind:'evidence',fits,line,weight:e.publicFlaw||e.decision==='conditional'?1:2});
 }
 (t.heard||[]).forEach((h,i)=>{if(h.issue!==issue||h.struck||h.tainted||h.silent||h.text||h.mode==='vague'||h.w==='party')return;
  const q=qById(c,t,h.w,h.q);if(!q||typeof q.a!=='object'||!('did' in q.a)||!('didnt' in q.a))return;
  const said=answerOf(c,t,h.w,q).text,fits={},line={};
  for(const sd of ['p','d']){fits[sd]=tell(c,t,q.a[ACC[sd]])===said;if(!fits[sd])line[sd]=shownAnswer(c,t,h.w,q)}
  out.push({key:'h:'+i,label:`${wName(t,h.w)}의 증언`,kind:'testimony',fits,line,weight:1});
 });
 return out;
}
/* a saved check, old (v10.6: one side) or new (v10.8: a list) */
const clashesOf=ck=>ck?.clashes||(ck?.kind==='clash'&&ck.side?[{side:ck.side,anchor:ck.anchor}]:[]);
function explainCheckText(c,ck){
 const cl=clashesOf(ck),one=x=>`${P(sideWord(c,x.side),'의')} 설명은 ${qt(x.anchor.label,'의')}${x.anchor.line?` "${short(x.anchor.line,60)}" 부분`:''}과`;
 if(cl.length===2)return `기록과 견줘 보니 ${one(cl[0])}, ${one(cl[1])} 맞지 않아요. 두 기록 가운데 어느 쪽을 더 믿을 수 있는지가 관건이에요.`;
 if(cl.length===1)return `기록과 견줘 보니 ${one(cl[0])} 맞지 않아요. 설명이 틀렸는지 그 기록이 틀렸는지는 기록이 얼마나 믿을 만한지로 따져 보세요. 판결 이유로 쓸 수 있어요.`;
 if(ck?.kind==='held')return '기록과 견줘 봤지만 두 설명 모두 지금 기록과 뚜렷하게 부딪히지 않아요. 설명만으로는 어느 쪽이 맞는지 가려지지 않았어요.';
 return '기록과 견줘 봤지만 지금 법정에 나온 자료에는 두 설명 가운데 한쪽만 맞는 구체적인 사실이 없어요. 입장이 다를 뿐 기록과 어긋나는 대목은 아직 없어요. 이 쟁점의 증거나 증언이 더 나오면 다시 요구할 수 있어요.';
}
function explainResult(c,t,o,issue,said){
 const anchors=explainAnchors(c,t,issue);
 const ck=T.explainCheck({anchors,skill:{p:orderSkill(c,t,'p'),d:orderSkill(c,t,'d')},seed:t.seed+':'+o.key});
 const check={kind:ck.kind,clashes:ck.clashes.map(x=>({side:x.side,anchor:{key:x.anchor.key,label:x.anchor.label,kind:x.anchor.kind,line:x.anchor.line?.[x.side]||''}}))};
 o.check=check.kind;o.anchors=anchors.length;
 (t.writs??=[]).push({...(o.follow?{follow:o.follow}:{}),order:o.key,day:t.day,issue,text:said||'',check});
 return explainCheckText(c,check);
}
const NONE_TEXT={witness:'증인을 찾았지만 연락이 닿지 않아 출석하지 못했어요. 출석하지 않은 사람의 진술서는 그대로 증언을 대신할 수 없어요.',recall:'증인이 이번 기일에 나오지 못했어요.',expert:'감정인이 지금 자료만으로는 더 말할 수 있는 것이 없다고 회신했어요. 이 점은 확인되지 않은 채로 남아요.'};
function resolveOrders(c,t){
 const due=(t.courtOrders||[]).filter(o=>o.status==='pending'&&o.due<=t.day);if(!due.length)return;
 const cur=curOf(c),items=[];
 for(const o of due){
  const f=o.follow?(cur?.followUps||[]).find(x=>x.id===o.follow):null;
  const has=f?pick(f.have,t.truth)!==false:true;
  /* v8.3: a case's own order can say what comes back in each world (done / partial / declined / none); a 'late' roll
   * still happens once, so a delay remains possible */
  const fixed=f?.result?pick(f.result,t.truth):null;
  let outcome=T.orderOutcome({type:o.type,to:o.to,crim:isCriminal(c),has,skill:orderSkill(c,t,o.to),delayed:!!o.delayed||t.day>=t.minDays+EXTRA_DAYS},t.seed+':order:'+o.key+':'+o.due);   // v13.1.2: on the last session there is no later one to push it to
  if(fixed&&outcome!=='late')outcome=fixed==='declined'&&!(isCriminal(c)&&o.to==='d')?'none':fixed;
  if(outcome==='partial'&&f?.witness)outcome='none'; // a witness either comes or does not: not coming opens the way-forward nodes
  const who=toWord(c,o.to);let text='',kind=outcome;
  if(outcome==='late'){o.delayed=true;o.due=t.day+1;o.note='미뤄짐';text=`${P(who,'이')} ${f?.lateWhy?tell(c,t,f.lateWhy):'준비할 시간이 더 필요하다며'} 다음 기일로 미뤄 달라고 했어요. 한 번만 미룰 수 있어요.`;items.push({key:o.key,kind,text});addLog(t,'주문 결과',text);continue}
  o.status='done';o.outcome=outcome;o.doneDay=t.day;
  if(outcome==='none')text=f?.none?tell(c,t,pick(f.none,t.truth)):NONE_TEXT[o.type]||`${who}: 확인해 봤지만 낼 수 있는 자료가 없습니다. 없다는 것만으로 어느 쪽 주장이 맞다고 볼 수는 없어요.`;
  else if(outcome==='declined')text=`변호인: 피고인 쪽은 이 자료를 내지 않겠습니다. 형사재판에서 증명은 검찰이 하는 것이라 피고인에게 낼 의무는 없고, 내지 않았다는 이유로 불리하게 볼 수도 없어요.`;
  else if(o.key==='late'){addLate(c,t);text=`${P(who,'이')} 요청한 자료를 냈어요. 증거 탭에서 확인하세요.`}
  else if(o.type==='recall'&&f?.recall){const w=t.witnesses[f.recall.w];if(w){w.extra=[...new Set([...(w.extra||[]),f.id])];}
   const n=(f.recall.q||[]).filter(q=>!q.hidden).length;text=`증인 ${P(wName(t,f.recall.w),'이')} 다시 나왔어요. ${f.why?tell(c,t,f.why)+' ':''}새로 물을 수 있는 질문 ${n}개 · 증인 탭에서 물어보세요.`}
  else if(o.type==='recall'){const w=t.witnesses[o.w],d=wDetail(c,o.w);const ids=(d?.q||[]).filter(q=>q.hidden&&q.issue===o.issue).map(q=>q.id);w.opened=[...new Set([...(w.opened||[]),...ids])];
   text=`증인 ${P(wName(t,o.w),'이')} 다시 나왔어요. 새로 물을 수 있는 질문 ${ids.length}개.`}
  else if(o.type==='explain'&&f?.answer){const x=explainText(c,t,f);text=`${o.now?'그 자리에서 답했어요':'양측이 설명을 냈어요'} — ${x} ⚖ ${explainResult(c,t,o,f.issue,x)}`}
  else if(o.type==='explain'){const is=issuesOf(c).find(x=>x.id===o.issue);text=`양측이 ${qt(is?.title||'쟁점','에')} 대한 서면 설명을 냈어요. ${explainResult(c,t,o,o.issue,'')}`}
  else if(f?.witness){const w=followWitness(c,t,f);ui.t4w=null;text=`새 증인 ${P(NPC[w.id]?.name||'증인','이')} 채택돼 출석했어요(${f.witness.role}). 증인 탭에서 물어보세요.`}
  else if(f?.evidence&&t.evidence.some(e=>e.follow===f.id)){const e=t.evidence.find(x=>x.follow===f.id);text=`${qt(e.title,'은')} 이미 법정에 나와 있어요. 증거 탭에서 확인하세요.`}   // filed by a party in the meantime: never twice
  else if(f?.evidence){const e=followEvidence(c,t,f,outcome==='partial');ui.t4ev=null;text=`${P(who,'이')} ${P(e.title,'을')} ${outcome==='partial'?'일부만 ':''}냈어요. 증거 탭에서 쓸지 정하세요.`;
   if(outcome==='partial'&&f.partial)text+=' '+tell(c,t,pick(f.partial,t.truth));
   if(f.rebut)text+=` 상대방 의견: "${tell(c,t,f.rebut)}"`}
  o.result=text;items.push({key:o.key,kind,text,own:!!f});addLog(t,'주문 결과',text);
 }
 t.changes={day:t.day,items:[...((t.changes?.day===t.day&&t.changes.items)||[]),...items]};
}
function ordersBlock(c,t){
 const mine=(t.courtOrders||[]).filter(o=>o.day===t.day),dec=isDecision(c);
 const list=availableOrders(c,t),left=Math.min(ORDER_MAX_DAY-mine.length,ORDER_MAX_CASE-(t.courtOrders||[]).length);
 const pend=(t.courtOrders||[]).filter(o=>o.status==='pending'&&o.day<t.day);
 const issued=mine.length?`<ul class="t4-orders-issued">${mine.map(o=>`<li><b>${esc(toWord(c,o.to))}</b> · ${esc(ORDER_LABEL[o.type])} — ${esc(short(o.text,70))}</li>`).join('')}</ul>`:'';
 if(!canOrder(c,t))return issued?`<section class="t4-orders-panel is-done"><div class="t4-orders-top"><b>재판장 ${dec?'질문':'주문'}</b><small>오늘 낸 주문 · 다음 기일에 결과</small></div>${issued}</section>`:'';
 if(dec&&!list.length&&!mine.length)return '';
 const btn=o=>{const is=issuesOf(c).find(x=>x.id===o.issue);return `<button class="t4-q order" data-action="t4" data-kind="order" data-id="${esc(o.key)}"><span class="t4-tag">${esc(toWord(c,o.to))} · ${esc(ORDER_LABEL[o.type])}</span>${esc(o.text)}${is?`<small>쟁점 · ${esc(is.title)}</small>`:''}${worthMark(c,t,o)}</button>`};
 const show=list.slice(0,2),more=list.slice(2,8);
 const choices=left>0&&list.length?show.map(btn).join('')+(more.length?`<details class="t4-orders-more"><summary>다른 주문 ${more.length}개 더 보기</summary>${more.map(btn).join('')}</details>`:'')
  :`<p class="muted small">${list.length?'이번 기일에 낼 수 있는 주문을 다 냈어요.':'지금 낼 수 있는 주문이 없어요.'}</p>`;
 return `<section class="t4-orders-panel ${left>0&&list.length?'is-open':''}" id="t4-orders"><div class="t4-orders-top"><b>재판장 ${dec?'질문':'주문'}</b><span class="t4-orders-count">${mine.length}/${ORDER_MAX_DAY}</span></div>
 <p class="t4-orders-why">${dec?'이 자리에서 직접 묻고 바로 답을 들어요.':'판단에 모자란 것을 양측에 시키세요. 결과는 다음 기일을 열 때 와요.'}${pend.length?` · 기다리는 결과 ${pend.length}건`:''}</p>
 ${issued}${choices}</section>`;
}
/* the day page points to the orders tab; the orders themselves live there */
function ordersHint(c,t){
 if(!canOrder(c,t))return '';
 const mine=(t.courtOrders||[]).filter(o=>o.day===t.day).length,n=availableOrders(c,t).length;
 if(!n&&!mine)return '';
 return `<button class="t4-orders-hint ${mine?'':'is-open'}" data-action="t4tab" data-tab="orders"><b>재판장 ${isDecision(c)?'질문':'주문'}</b><span>${mine?`오늘 ${mine}건 냈어요 · ${ORDER_MAX_DAY-mine>0?'더 낼 수 있어요':'다음 기일에 결과'}`:`낼 수 있는 ${isDecision(c)?'질문':'주문'} ${n}개 · 판단에 모자란 것을 시키세요`}</span><i>›</i></button>`;
}
function ordersPage(c,t){
 const hist=(t.courtOrders||[]).slice().reverse();
 const ICON={done:'✅',partial:'◐',none:'∅',declined:'—'};
 const list=hist.length?`<ul class="t4-order-hist">${hist.map(o=>`<li><div><b>${esc(session(c,o.day))}</b> · ${esc(toWord(c,o.to))} · ${esc(ORDER_LABEL[o.type]||'요청')}</div><p>${esc(o.text)}</p><small>${o.status==='pending'?(o.delayed?'⏳ 미뤄짐 · 다음 기일에 결과':'⏳ 다음 기일에 결과'):`${ICON[o.outcome]||'•'} ${esc(o.result||'결과 도착')}`}</small></li>`).join('')}</ul>`:'<p class="muted small">아직 낸 주문이 없어요.</p>';
 const live=ordersBlock(c,t);
 return `<section class="panel t4 t4-orders-page"><h3>재판장 ${isDecision(c)?'질문':'주문'}</h3>
 ${live||`<p class="notice">${!sessionOpen(t)?`${esc(session(c,t.day))}을 열면 주문을 낼 수 있어요.`:waiting(t)?'다음 기일을 기다리는 중이에요.':'이 기일에는 더 낼 수 있는 주문이 없어요. 판결만 남은 기일에는 주문을 낼 수 없어요.'}</p>`}
 <h4>지금까지 낸 주문</h4>${list}</section>`;
}
function changesBlock(c,t){
 const ch=t.changes;if(!ch||ch.day!==t.day||!ch.items.length)return '';
 const icon={done:'✅',partial:'◐',none:'∅',declined:'—',late:'⏳'};
 const now=(t.courtOrders||[]).some(o=>o.now&&o.day===t.day);
 return `<div class="t4-changes"><b>${now?'📬 오늘 법정에서 들은 설명':'📬 지난 기일 이후 변화'}</b><ul>${ch.items.map(x=>`<li><span>${icon[x.kind]||'•'}</span>${esc(x.text)}</li>`).join('')}</ul></div>`;
}
/* One question to one witness (the 'ask' action; also used by tests to play hearings without the screen). */
function askQuestion(c,t,i,qid){
 const w=t.witnesses[i];if(!w||t.qLeft<=0)return '';
 const q=questionsOf(c,t,i).find(v=>v.id===qid);if(!q||w.askedIds.includes(q.id)||(w.blocked||[]).includes(q.id))return '';
 t.qLeft--;w.askedIds.push(q.id);w.asked=(w.asked||0)+1;w.revealed=T.reveal(w.revealed);
 if(w.attitude==='flip'&&w.asked>=2&&!w.flipped){w.flipped=true;w.flipAt=t.heard.length-1;addLog(t,'번복',`${P(wName(t,i),'이')} 앞서 한 말을 바꾸기 시작했다`)}
 const a=answerOf(c,t,i,q),ready=q.auto?t.ai?.[i+':'+q.id+':'+a.side]:null,said=ready||a.text;
 t.heard.push({w:i,q:q.id,side:a.side,issue:q.issue,day:t.day,...(a.k?{k:a.k}:{}),...(a.mode&&a.mode!=='plain'?{mode:a.mode}:{}),...(ready?{ai:ready,aiSide:a.side}:{})});
 for(const n of q.next||[])if(!w.opened.includes(n))w.opened.push(n);
 addLog(t,'증언',`${wName(t,i)} — 문: ${tell(c,t,q.q)} / 답: "${said}"`);
 const iss=issuesOf(c).find(v=>v.id===q.issue);
 return `${wName(t,i)}: "${short(said,40)}"${iss?` → '${iss.title}'에 기록`:''}${(q.next||[]).length?' · 이어서 물을 질문이 생겼어요':''}`;
}
/* What just happened at the witness stand, so the screen can tell an ordinary answer from a changed story, a clash
 * between witnesses, a witness giving way to evidence or a face-off. Saved per witness as a short list (`moments`). */
/* v8.7: the words shown for an answer — the AI wording when it came back (t.ai), otherwise the engine's own */
/* v8.7.4: keyed by the side of the answer too — after a witness changes their story the engine re-renders earlier
 * answers on the new side, so an AI wording of the old side must not stay on screen. Old saves' side-less keys are used
 * only for a witness who has not changed their story. */
/* 2026-11-08: an AI wording is used only if it was already there when the witness answered (kept on the heard entry);
 * one that arrives later is never swapped in — the witness said what the player read. */
const shownAnswer=(c,t,i,q)=>{const a=answerOf(c,t,i,q),h=(t.heard||[]).find(x=>x.w===i&&x.q===q.id&&x.ai);return h&&h.aiSide===a.side?h.ai:a.text};
/* v8.7.4: AI moments are triggered by the court's own events (a hearing opening, the last required hearing ending),
 * never by drawing a screen. Each asks once per record state; ai_bridge remembers a failed try in the save. */
function aiMoments(c,t){
 const cur=curOf(c);if(!cur||!window.VerdictAI?.on)return;
 if(t.daysDone===0&&sessionOpen(t)){const l=tell(c,t,cur.claims?.[0]||''),r=tell(c,t,cur.claims?.[1]||'');if(l&&r)window.VerdictAI.opening?.(c,t,l,r)}
 if(t.daysDone>=t.minDays){const a=tell(c,t,cur.closing||''),b=tell(c,t,cur.claims?.[1]||'');if(a&&b)window.VerdictAI.closing?.(c,t,a,b)}
}
/* the next answers of the witness on the stand, asked for before the questions are put (only during a session, only the
 * role-fitted questions whose answers come from the sheet's notes, at most three per witness) */
const aiPrefetch=(c,t,i)=>{if(!window.VerdictAI?.on||!sessionOpen(t)||!t.witnesses[i])return;
 const asked=t.witnesses[i].askedIds||[];
 for(const q of questionsOf(c,t,i).filter(v=>v.auto&&!asked.includes(v.id)).slice(0,3)){const a=answerOf(c,t,i,q);
  if(!t.ai?.[i+':'+q.id+':'+a.side])window.VerdictAI.npc(c,t,{w:i,q:q.id,side:a.side,mode:a.mode,question:tell(c,t,q.q),answer:a.text})}};
const heardText=(c,t,h)=>{if(!h)return '';if(h.text)return h.text;const q=qById(c,t,h.w,h.q);return q?shownAnswer(c,t,h.w,q):''};
function momentOf(c,t,kind,id,pre){
 const fresh=t.heard.slice(pre.n),h=fresh[fresh.length-1];let moment=null,wi=null,note='';
 if(kind==='ask'&&h){wi=h.w;const w=t.witnesses[wi];
  const earlier=t.heard.slice(0,pre.n).filter(x=>x.issue===h.issue&&!x.struck&&!x.tainted&&x.w!=='party'&&(x.side==='p'||x.side==='d'));
  /* v8.6.4: "own words" only when the witness has really changed story (a flip) and now says the opposite of what was
   * said before it; "another witness" names that witness and quotes both, so the player sees what does not fit */
  const before=x=>w?.flipAt!=null&&t.heard.indexOf(x)<w.flipAt;
  const mine=(h.side==='p'||h.side==='d')&&w?.flipped?earlier.filter(x=>x.w===wi&&x.side!==h.side&&before(x)).pop():null;
  const other=(h.side==='p'||h.side==='d')?earlier.filter(x=>x.w!==wi&&x.side!==h.side).pop():null;
  if(w?.flipped&&!pre.flip[wi])moment='flip';
  else if(mine){moment='shift';note=` — 앞서 한 말: "${short(heardText(c,t,mine),40)}"`}
  else if(other){moment='clash';note=` — ${P(wName(t,other.w),'은')} "${short(heardText(c,t,other),40)}"라고 했어요`}
  else moment=String(h.q).includes('.')?'recall':'answer'}
 else if(kind==='confront'&&h){wi=h.w;moment=/바꾸지 않은/.test(h.label)?'hold':/정정/.test(h.label)?'correct':/처음 진술/.test(h.label)?'revert':'admit'}
 else if(kind==='face'&&h){wi=h.w;moment=/물러선/.test(h.label)?'yield':'standoff'}
 else if(kind==='card'){const card=(t.cards||[]).find(v=>v.id===id);moment=card?.type==='delay'?'delay':'objection';
  return {moment,actor:card?.type==='delay'?(card.by==='p'?c.side?.[0]:t.opponent):t.opponent}}
 const w=wi!=null?t.witnesses[wi]:null;
 if(w&&moment&&!['answer','recall','objection'].includes(moment)){w.moments=[...new Set([...(w.moments||[]),moment])].slice(-6);save()}
 return {moment,note,actor:w?.id||(['ask','confront'].includes(kind)?t.witnesses[Number(id)]?.id:null)};
}
/* ---------- v6.9: questioning the accused / a party ----------
 * Written per case (curated `party`). The accused in a criminal trial may decline any question; declining is
 * recorded as such and never counts against them (fixed per question, unrelated to the truth). A party's own account is
 * a claim, so most answers weigh nothing either way unless they give something away (curated `side`). */
const PARTY_SILENCE=0.2;
function partyOf(c,t){const P=curOf(c)?.party;if(!P)return null;const id=c.who?.[P.who==='B'?1:0];if(!id)return null;t.party??={id,role:P.role,asked:[]};return P}
function askParty(c,t,qid){
 const P=partyOf(c,t);if(!P||t.qLeft<=0)return '';const q=P.q.find(x=>x.id===qid);if(!q||t.party.asked.includes(qid))return '';
 t.qLeft--;t.party.asked.push(qid);
 const crim=isCriminal(c),silent=crim&&T.unit(t.seed+':party:'+qid)<PARTY_SILENCE;
 const key=t.truth in q.a?t.truth:'reason',text=silent?'그 질문에는 답하지 않겠습니다.':tell(c,t,q.a[key]),side=silent?'n':(q.side?.[key]||'n');
 t.heard.push({w:'party',q:'party:'+qid,side,issue:q.issue,day:t.day,text,label:silent?`${P.role} 진술 거부`:`${P.role} 진술`,party:true,silent});
 const nm=NPC[t.party.id]?.name||P.role;
 addLog(t,'당사자 신문',`${nm}(${P.role}) — 문: ${tell(c,t,q.q)} / 답: "${text}"`);
 remember(t.party.id,'법정',`${shortName(c)} 재판에서 재판장의 질문에 ${silent?'답하지 않음':'직접 답함'}`,c.id);
 return silent?`🤐 ${nm}: 진술을 거부했어요 · 불리하게 보지 않아요`:`${nm}(${P.role}): "${short(text,40)}"`;
}
function partyCard(c,t,locked){
 const P=partyOf(c,t);if(!P)return '';const id=t.party.id,p=NPC[id],asked=t.party.asked,crim=isCriminal(c);
 const said=t.heard.filter(h=>h.w==='party').map(h=>{const q=P.q.find(x=>'party:'+x.id===h.q);return `<div class="t4-qa ${h.silent?'struck':''}"><p class="q">문. ${esc(tell(c,t,q?.q||''))}</p><p class="a">답. "${esc(h.text)}"</p>${h.silent?'<small>진술 거부 · 불리하게 보지 않음</small>':''}</div>`}).join('');
 const left=P.q.filter(q=>!asked.includes(q.id)),can=!locked&&t.qLeft>0;
 return `<details class="t4-card t4-party" ${ui.partyOpen===c.id?'open':''} data-case="${esc(c.id)}"><summary><b>⚖ ${esc(P.role)}에게 직접 묻기</b><span>${esc(p?.name||'')} · 남은 질문 ${left.length}개</span></summary><header><button class="t4-name t4-party-name" data-action="npc" data-id="${esc(id)}">${window.verdictPhoto?.(id)||'👤'} ${esc(p?.name||P.role)}</button><span class="t4-tag">${esc(P.role)}</span></header>
 <p class="small muted">${crim?'피고인은 진술을 거부할 수 있어요. 거부해도 불리하게 보지 않고, 피고인의 말은 그 자체로 증거가 되지는 않아요.':'당사자의 말은 주장이에요. 다른 증거와 맞춰 보세요.'}</p>
 ${said}${left.length?`<p class="t4-ask-head">물어볼 질문 · 신문 1번</p>${left.map(q=>`<button class="t4-q" data-action="t4" data-kind="party" data-id="${esc(q.id)}" ${can?'':'disabled'}>⚖ ${esc(tell(c,t,q.q))}</button>`).join('')}`:'<p class="muted small">준비한 질문을 모두 했어요.</p>'}</details>`;
}
/* direct number entry in the verdict window (fine, amount): applied when the field is left or Enter is pressed */
document.addEventListener('change',e=>{const el=e.target.closest?.('[data-t4input]');if(!el)return;const x=current();if(x)tweak(x.c,el.dataset.t4input,el.value)});
document.addEventListener('keydown',e=>{const el=e.target.closest?.('[data-t4input]');if(el&&e.key==='Enter'){e.preventDefault();el.blur()}});
document.addEventListener('toggle',e=>{const d=e.target;if(d?.matches?.('details.t4-party'))ui.partyOpen=d.open?d.dataset.case:null;else if(d?.matches?.('details.t4-more[data-case]'))ui.vmore=d.open?d.dataset.case:null;else if(d?.matches?.('details.t4-detail[data-detail]'))ui.caseDetail=d.open?d.dataset.detail:null},true);
/* ---------- actions ---------- */
let lastFb=null;
function courtFeedback(caseId,kind,say,m){
 lastFb={kind,say,m,caseId};
 const visuals=window.VerdictVisuals;
 if(!visuals?.record||!visuals.event)return toast(say);
 document.querySelector('#toast')?.classList.remove('visible');
 visuals.record(caseId,kind,say+(m.note||''),m.actor,m.moment);
 requestAnimationFrame(()=>{
  const event=document.querySelector('.cv-event.cv-arrive'),tabs=document.querySelector('.t4-tabs');
  if(event&&tabs&&!ui.modal&&event.getBoundingClientRect().top<tabs.getBoundingClientRect().bottom){
   event.scrollIntoView({block:'start',behavior:'instant'});
  }
 });
}
function act(kind,id,choice){
 const x=current();if(!x||x.st.verdict)return;
 if(window.VerdictMonth?.off?.())return window.VerdictMonth.tired();   // suspended: nothing is heard or decided
 const {c,st}=x,t=ensure(c,st);
 if(kind==='open'){if(waiting(t)||sessionOpen(t))return;if(!t.daysDone)window.VerdictMonth?.pay();openSession(c,st);resolveOrders(c,t);window.VerdictV6?.onSessionOpen?.(c,t);addLog(t,'개정',`${session(c,t.day)} 개정 · ${dlabel(t.dates[t.day])}`);save();aiMoments(c,t);ui.t4tab='case';render();window.scrollTo({top:0,behavior:'instant'});
  if(timelineOn()){ui.sceneFlow=true;t.scenePaused=false}if(!askRequests(true)&&!askNotices(false)&&timelineOn())kickScene();return}
 if(kind==='handoff')return handoff(c,st);
 if(kind==='cond'){const e=t.evidence.find(v=>v.id===id);if(!e||e.decision!=='conditional'||!choice)return;condSet(c,t,e,String(choice));save();render();return}
 if(!sessionOpen(t)&&!waiting(t)){toast(`먼저 ${session(c,t.day)}을 여세요.`);return}
 if(waiting(t)){toast(`${session(c,t.day)}(${dlabel(Math.max(t.nextDate||0,today()))})은 ${minsLeft(t)}분 뒤에 열려요.`);return}
 let say='';const pre={n:t.heard.length,flip:t.witnesses.map(w=>!!w.flipped)};
 if(kind==='decide'){
  const e=t.evidence.find(v=>v.id===id);if(!e||!T.LABEL.decision[choice]||e.decision===choice)return;
  e.decision=choice;if(choice==='conditional')condOf(c,t,e);
  if((choice==='exclude'||choice==='conditional')&&e.flawType!=='none')e.publicFlaw=true;
  addLog(t,'증거',`${e.title}: ${T.LABEL.decision[choice]}`);
  const iss=issuesOf(c).find(i=>i.id===evDetail(c,e)?.issue);
  say=choice==='exclude'?`${e.title} — 판단 자료에서 뺐어요`:choice==='conditional'?`${e.title} — 조건 붙여 쓴다 · 카드 아래에서 쓸 부분을 고르세요`:`${e.title} — ${T.LABEL.decision[choice]}${iss?` · 재판 현황 '${iss.title}'에 반영`:''}`;
 }else if(kind==='ask'){
  if(t.qLeft<=0){toast('오늘 신문 시간이 끝났어요. 다음 기일에 이어서 물을 수 있어요.');return}
  const wi=Number(id),nth=t.heard.filter(h=>h.day===t.day&&!h.tainted&&h.w!=='party').length+1;
  const live=t.cards.find(v=>v.type==='objection'&&v.live&&!v.fired&&!v.choice&&nth>=(v.at||1));
  const qOk=questionsOf(c,t,wi).some(v=>v.id===choice&&!(t.witnesses[wi]?.askedIds||[]).includes(v.id));
  if(live&&qOk&&liveWhen(live)==='before'){   // the other side objects to the question before the witness answers
   live.w=wi;live.q=choice;live.fired=true;addLog(t,'이의',`${cardText(live,t,c).title} — 질문 직후`);save();render();askRequests(true);return}
  say=askQuestion(c,t,wi,choice);if(!say)return;aiPrefetch(c,t,wi);
  if(live&&liveWhen(live)==='after'){live.w=wi;live.q=choice;live.fired=true;   // raised once the answer is out (hearsay) or on the follow-up (leading)
   save();const m=momentOf(c,t,kind,id,pre);courtFeedback(c.id,kind,say,m);render();askRequests(true);return}
 }else if(kind==='confront'){say=confront(c,t,Number(id),choice);if(!say)return;
 }else if(kind==='face'){say=faceOff(c,t,id);if(!say)return;
 }else if(kind==='party'){if(t.qLeft<=0){toast('오늘 신문 시간이 끝났어요.');return}say=askParty(c,t,id);if(!say)return;
 }else if(kind==='order'){say=issueOrder(c,t,id);if(!say)return;
 }else if(kind==='card'){
  const card=t.cards.find(v=>v.id===id);if(!card||card.choice||!['accept','reject'].includes(choice))return;
  card.choice=choice;
  if(card.type==='delay'){
   if(choice==='accept'){t.delayAccepted=true;t.delayWeeks=card.weeks;
    const late=curOf(c)?.late,lateSide=late&&(/검찰|원고/.test(late.by)?'p':'d');
    if(card.valid&&late&&!t.lateDone&&lateSide===card.by)t.lateDue=true;
    say=`⏳ 연기를 허가했어요 · 다음 기일이 늦게 열려요(현실 시간 20분 추가)`;}
   else say='⏳ 연기 신청을 기각했어요 · 예정대로 진행해요';
  }else{
   const wn=wName(t,card.w),xt=cardText(card,t,c);
   /* the exchange stays visible on the witness: kept or struck. An ordinary question (unsound objection types) that the
    * judge lets stand becomes normal testimony instead, as if asked from the bench, without using the judge's questions */
   const plain=card.otype==='relevance'||(card.otype==='lead'&&!card.valid),w=t.witnesses[card.w];
   if(card.live&&plain){   // ruled on before the answer: sustained = the question is withdrawn; overruled = the witness answers now
    if(choice==='accept'){if(card.q&&w){w.blocked??=[];if(!w.blocked.includes(card.q))w.blocked.push(card.q)}say=`✋ 이의를 받아들였어요 · 질문을 거뒀고 증인 ${wn}은 답하지 않았어요`}
    else{say=t.qLeft>0?askQuestion(c,t,card.w,card.q):'';if(say)aiPrefetch(c,t,card.w);if(!say)say='✋ 이의를 받아들이지 않았어요 · 오늘 신문 시간이 끝나 다음 기일에 물을 수 있어요';}
    addLog(t,'이의',`${xt.title}: ${choice==='accept'?'받아들임':'받아들이지 않음'}`);
    save();if(say){const m=momentOf(c,t,choice==='reject'?'ask':'card',choice==='reject'?String(card.w):id,pre);courtFeedback(c.id,choice==='reject'?'ask':'card',say,m)}
    if(t.cards.some(pend))return askRequests(true);ui.modal=null;render();return afterRuling()}
   if(card.live&&card.otype==='lead'&&choice==='accept'&&w){w.objections??=[];w.objections.push({id:card.id,ask:xt.ask,answer:null,by:xt.askBy,kind:OBJ[card.otype],kept:false,day:t.day})}
   if(xt.answer&&w&&!(plain&&choice!=='accept')){w.objections??=[];w.objections.push({id:card.id,ask:xt.ask,answer:xt.answer,by:xt.askBy,kind:OBJ[card.otype],kept:choice!=='accept',day:t.day})}
   if(plain&&choice!=='accept'&&w&&card.q&&!w.askedIds.includes(card.q)){const q=questionsOf(c,t,card.w).find(v=>v.id===card.q);
    if(q){w.askedIds.push(q.id);const a=answerOf(c,t,card.w,q);t.heard.push({w:card.w,q:q.id,side:a.side,issue:q.issue,day:t.day,...(a.k?{k:a.k}:{}),...(a.mode&&a.mode!=='plain'?{mode:a.mode}:{})});for(const n of q.next||[])if(!w.opened.includes(n))w.opened.push(n);
     addLog(t,'증언',`${wn} — 문: ${tell(c,t,q.q)} / 답: "${a.text}"`)}}
   if(choice==='accept'){
    if(plain){if(card.q&&w){w.blocked??=[];if(!w.blocked.includes(card.q))w.blocked.push(card.q)}say=`✋ 이의를 받아들였어요 · 그 답은 판단에서 빠졌고, 증인 ${wn}에게 그 질문은 더 할 수 없어요`}
    else say=`✋ 이의를 받아들였어요 · 그 답변은 판단 자료에서 빠졌어요`;
   }else{
    if(xt.answer&&!plain){t.heard.push({w:card.w,q:'obj:'+card.id,side:'p',issue:(wDetail(c,card.w)?.q||[])[0]?.issue||issuesOf(c)[0]?.id,day:t.day,tainted:true,label:card.otype==='lead'?'유도신문에 대한 답':'전해 들은 말',ask:xt.ask,said:xt.answer});
     say=`✋ 이의를 받아들이지 않았어요 · ${card.otype==='lead'?'유도된 답':'전해 들은 말'}이 기록에 남았어요 (증인 탭·판결 이유에서 볼 수 있어요)`}
    else say=`✋ 이의를 받아들이지 않았어요 · ${wn}의 답이 증언으로 기록에 남았어요`;
   }
  }
  addLog(t,card.type==='objection'?'이의':'연기',`${cardText(card,t,c).title}: ${choice==='accept'?'받아들임':'기각'}`);
 }
 save();
 if(say){const m=momentOf(c,t,kind,id,pre);courtFeedback(c.id,kind,say,m)}
 if(kind==='card'){if(t.cards.some(pend))return askRequests(true);ui.modal=null;render();return afterRuling()}
 render();
}

/* Hand a case to another court before its first session — once a day. Two taps, so it is never an accident. */
function handoff(c,st){
 const t=st.trial4,dk=new Date().toLocaleDateString('sv-SE');
 if(t&&(t.daysDone||sessionOpen(t))){toast('공판을 연 뒤에는 넘길 수 없어요.');return}
 if(S.handoffDay===dk){toast('다른 재판부로 넘기기는 하루 1건까지예요.');return}
 if(ui.handoffArm!==c.id){ui.handoffArm=c.id;toast('한 번 더 누르면 이 사건을 다른 재판부로 넘겨요.');setTimeout(()=>{if(ui.handoffArm===c.id)ui.handoffArm=null},6000);return}
 ui.handoffArm=null;S.handoffDay=dk;st.referred=true;
 const db=S.realtimeInbox;if(db){db.otherCourt.push({slot:'handoff-'+c.id,title:c.name,day:dk,kind:c.kind,category:c.contentPack?.category,at:Date.now()})}
 news(`${shortName(c)}, 다른 재판부로 재배당`,'담당 재판부의 요청으로 사건이 다른 재판부로 넘어갔다. 결과는 추후 전해진다.','법조일보');
 save();toast('사건을 다른 재판부로 넘겼어요.');ui.tab='courtList';render();
}
/* The record, short: one line per session with what mattered, then where each issue stands. */
function recordSummary(c,t){
 const days=[...new Set([...Object.keys(t.dates||{}).map(Number),...t.log.map(l=>l.day)])].sort((a,b)=>a-b);
 const key=['새 증거','반전','번복','이의','연기'];
 const rows=days.map(d=>{const L=t.log.filter(l=>l.day===d),q=L.filter(l=>l.kind==='증언').length,ev=L.filter(l=>l.kind==='증거').length;
  const marks=L.filter(l=>key.includes(l.kind)).map(l=>l.kind==='이의'||l.kind==='연기'?l.text.replace(/^.*?·\s*/,''):l.text);
  return `<li><div class="t4-rech"><b>${esc(session(c,d))}</b>${t.dates?.[d]!=null?`<span>${esc(dlabel(t.dates[d]))}</span>`:''}</div><span class="small">증언 ${q}건 · 증거 결정 ${ev}건${marks.length?' · '+esc(marks.join(' / ')):''}</span></li>`}).join('');
 const v=t.final?`<p class="t4-order"><b>선고</b> ${esc(t.final.judgment?.order||t.final.label)}</p>`:'';
 const ords=(t.courtOrders||[]).map(o=>`<li><b>${esc(session(c,o.day))}</b> ${esc(toWord(c,o.to))} · ${esc(ORDER_LABEL[o.type])} → ${o.status==='pending'?(o.delayed?'기한 연장, 다음 기일':'다음 기일 결과 대기'):{done:'제출·출석',partial:'일부 제출',none:'자료 없음',declined:'제출하지 않음'}[o.outcome]||o.outcome}</li>`).join('');
 return `${rows?`<ul class="t4-timeline">${rows}</ul>`:'<p class="muted small">아직 열린 공판이 없습니다.</p>'}${ords?`<h4>재판장 주문</h4><ul class="t4-rec-orders">${ords}</ul>`:''}${v}<h4>쟁점별 정리</h4><p class="muted small">법정에 나온 증거와 증언을 쟁점마다 어느 쪽 주장을 뒷받침하는지로 나눠 적었어요. 쓰기로 정한 증거와 들은 증언만 들어가요.</p>${issueView(c,t)}`;
}
/* Pop-ups when a trial day opens: the other side's requests first, then what the parties filed. */
function askRequests(force){
 const x=current();if(!x||x.st.verdict)return false;const {c}=x,t=x.st.trial4;if(!t||waiting(t))return false;
 if(!sessionOpen(t))return false;
 const card=t.cards.find(pend);if(!card)return askNotices(false);
 if(!force&&t.askedDay===t.day)return false;t.askedDay=t.day;
 if(card.type==='filing'){
  card.choice='filed';let filed=null;
  if(card.source==='late'&&!t.lateDone&&curOf(c)?.late){
   addLate(c,t);t.lateDue=false;filed=t.evidence.find(e=>e.late);
   t.notices=t.notices.filter(n=>!(n.type==='late'&&n.day===t.day));
  }else if(card.source==='follow'){
   const f=curOf(c)?.followUps?.find(x=>x.id===card.followId);
   if(f?.evidence&&!t.evidence.some(e=>e.follow===f.id))filed=followEvidence(c,t,f,false);
  }
  if(filed){
   filed.filedBy=card.by;filed.filedEvent=true;
   (t.filingHistory??=[]).push(card.by);
   addLog(t,'새 증거',`${toWord(c,card.by)} · ${filed.title} 제출`);
   t.changes={day:t.day,items:[...((t.changes?.day===t.day&&t.changes.items)||[]),
    {key:'filed:'+filed.id,kind:'done',text:`${P(toWord(c,card.by),'이')} ${qt(filed.title,'을')} 추가 제출했어요. 증거 탭에서 내용을 확인하세요.`}]};
   ui.t4ev=null;
   toast(`${toWord(c,card.by)} · 새 증거 제출: ${filed.title}`);
  }
  /* the paper is in (or was in already): the page behind still says there is something to answer, so it is drawn again */
  save();const told=askNotices(false);if(!told&&!ui.modal)render();return told;
 }
 const left=t.cards.filter(pend).length;
 modal(`${cardText(card,t,c).who}가 일어섭니다`,`${juice('objection')}${timelineOn()?tip('objection'):''}<p class="muted small">${card.live?(liveWhen(card)==='before'?'증인이 답하기 전에 이의가 나왔습니다. 지금 정해 주세요.':'증인의 답을 두고 이의가 나왔습니다. 지금 정해 주세요.'):`${session(c,t.day)}을 시작하기 전에 신청${left>1?` ${left}건`:''}에 답해 주세요.`}</p>${cardBlock(card,t,c)}`,
  timelineOn()?'<button class="btn outline full" data-action="t4scene" data-do="stop">⏸ 일시정지</button>':`<button class="btn outline full" data-action="dismiss">나중에 답하기</button>`);
 return true;
}
function afterRuling(){if(timelineOn()&&lastFb&&showReveal(lastFb.kind))return true;return askNotices(false)}
function askNotices(force){
 const x=current();if(!x||x.st.verdict)return false;const {c}=x,t=x.st.trial4;if(!t||waiting(t)||ui.modal)return false;
 if(!sessionOpen(t))return false;
 const n=(t.notices||[]).find(v=>!v.seen);if(!n)return false;
 n.seen=true;save();
 const cur=curOf(c);
 if(n.type==='filing'){
  modal(`${toWord(c,n.by)} 추가 자료 제출`,`<p><b>${esc(n.title)}</b></p><p>새 자료가 제출됐습니다. 증거 탭에서 내용과 제출 경위를 읽고 쓸지 정하세요.</p>`,
   timelineOn()?'<button class="btn primary" data-action="t4scene" data-do="next">살펴보기 ▶</button>':'<button class="btn primary" data-action="t4go" data-go="evidence">증거 확인하기</button>');
  return true;
 }
 if(n.type==='late'){
  const L=cur?.late,e=t.evidence.find(v=>v.late);if(!L||!e)return false;
  const bySide=/검찰|원고/.test(L.by)?'p':'d',reply=bySide==='p'?sideWord(c,'d'):sideWord(c,'p');
  const rebutSide=L.side==='p'?sideWord(c,'d'):L.side==='d'?sideWord(c,'p'):reply;
  modal(`${L.by} 새 증거 제출`,`<p>${esc(tell(c,t,L.reason))}</p><div class="t4-card mini"><b>${esc(tell(c,t,L.title))}</b><p class="t4-shows">${esc(tell(c,t,L.shows))}</p><p class="small">${esc(tell(c,t,L.how))}</p></div>
   <p class="t4-said"><b>${esc(rebutSide)}</b> "${esc(tell(c,t,L.rebut))}"</p><p class="muted small">증거 탭에서 이 증거를 쓸지 정하세요.</p>`,
   timelineOn()?'<button class="btn primary" data-action="t4scene" data-do="next">살펴보기 ▶</button>':`<button class="btn outline" data-action="dismiss">닫기</button><button class="btn primary" data-action="t4go" data-go="evidence">증거 보기</button>`);
  return true;
 }
 if(n.type==='rebut'&&cur?.rebut){modal(`${sideWord(c,'p')}의 반박`,`<p class="t4-said">"${esc(tell(c,t,cur.rebut))}"</p><p class="muted small">${sideWord(c,'d')}의 주장에 대한 답입니다. 재판 현황에서 쟁점별로 확인하세요.</p>`);return true}
 if(n.type==='flip'){modal('증인 진술 번복',`<p>${esc(P(wName(t,n.w),'이'))} 앞서 한 말을 바꾸겠다고 했습니다. 같은 질문이라도 이제 다른 답이 나올 수 있습니다.</p>`);return true}
 return askNotices(force);
}

/* ---------- timeline scenes (v12.6, docs/TIMELINE_TRIAL_PLAN.md) ----------
 * With the switch on, an open session runs as a chain of popup scenes instead of tab-by-tab clicking: a witness takes the
 * stand (pick one of up to three questions), then the bench may order something (pick one of up to three orders).
 * The scenes only choose WHAT the existing engine does (act('ask') / act('order')); facts and truth are untouched.
 * Whatever is skipped stays available in the tabs (기록실). Off by default; on via the chip on the case screen. */
const timelineOn=()=>S.timelineTrial===true||(()=>{try{return localStorage.getItem('verdict_timeline')==='1'}catch{return false}})();
const SCENE_CHOICES=3;
const skipKey=(t,k)=>t.day+':'+k;
const skipped=(t,k)=>(t.sceneSkip||[]).includes(skipKey(t,k));
/* v13.5: the story of the case as four short pages, one idea each, every page ending on a hook into the next —
 * 표지 · 그날 · 엇갈린 말 · 풀리지 않은 질문. It only re-frames text the case already has; nothing is invented. */
const STORY_PAGES=4;
function storyPage(c,t,page){
 const cur=curOf(c),crim=isCriminal(c),b=briefOf(c),fill=x=>tell(c,t,x),who=c.who||[];
 const F=window.VerdictMatchPlay?.factsOf?.(c),sheet=window.VerdictMatchPlay?.sheetOf?.(c);
 const nameOf=id=>NPC[id]?.name||'',pers=id=>{const p=NPC[id];if(!p)return '';const age=ageOf(p),job=String(p.career||'').trim();return [age?age+'세':'',job].filter(Boolean).join(' · ')};
 const first=x=>{const m=String(x||'').match(/^.+?[.다요]\s/);return (m?m[0]:String(x||'')).trim()};
 const iss=issuesOf(c),au=window.VerdictSheets?.story?.[c.contentPack?.archetypeId||sheet?.id];   // v13.7: authored beats and spoken claims, when the case has them
 const dots=`<div class="t4-story-dots" aria-label="${page+1}/${STORY_PAGES}">${Array.from({length:STORY_PAGES},(_,i)=>`<i class="${i===page?'on':i<page?'done':''}"></i>`).join('')}</div>`;
 const chap=(n,label)=>`<p class="t4-chap"><b>${n}</b> ${label}</p>`;
 if(page===0){
  const sum=cur?.summary||sheet?.card?.summary||c.sub||'',authored=window.VerdictSheets?.hooks?.[c.contentPack?.archetypeId||sheet?.id],hook=authored?fill(authored):first(fill(sum));   // v13.6: an authored cover line when the case has one
  const pl=crim?(who[0]?`피고인 ${nameOf(who[0])}`:'피고인'):`원고 ${nameOf(who[0])}`,pr=crim?(who[1]&&!cur?.victimless?`${cur?.bRole||'피해자'} ${nameOf(who[1])}`:'검사'):`피고 ${nameOf(who[1])}`;
  return dots+chap('①','사건')+`<h3 class="t4-story-title">${esc(String(c.name).replace(/\s*\(\d{4}\.\d{2}\.\d{2}\)\s*$/,''))}</h3><p class="t4-story-hook">${esc(short(hook,130))}</p><div class="t4-story-vs"><span>${esc(pl)}</span><b>VS</b><span>${esc(pr)}</span></div>`+
   (b?.where||b?.when?`<p class="t4-story-where">📍 ${esc([b.where&&fill(b.where),b.when&&fill(b.when)].filter(Boolean).join(' · '))}</p>`:'');
 }
 if(page===1){
  let beats=[];
  if(au?.beats?.length)beats=au.beats.map(x=>({at:x.at,what:fill(x.what)}));
  else if(F&&(F.timeline||[]).length)beats=F.timeline.map(e=>({at:e.at,what:fill(e.what)}));
  else if(b){[['언제',b.when],['일어난 일',b.what],['핵심 단서',b.key]].forEach(([k,v])=>{if(v)beats.push({at:k,what:fill(v)})})}
  if(!beats.length){   // a case with no timeline or brief: its own summary, sentence by sentence
   const sum=fill(cur?.summary||sheet?.card?.summary||c.sub||''),parts=sum.split(/(?<=[.다요])\s+/).map(x=>x.trim()).filter(Boolean).slice(0,4),L=['처음에는','이어서','그러자','지금은'];
   beats=parts.map((x,i)=>({at:L[Math.min(i,L.length-1)],what:x}))}
  if(beats.length>4){const pick=[0,Math.floor((beats.length-1)/3),Math.floor((beats.length-1)*2/3),beats.length-1];beats=[...new Set(pick)].map(i=>beats[i])}
  return dots+chap('②','그날')+`<ol class="t4-story-beats">${beats.map(x=>`<li><time>${esc(x.at)}</time><span>${esc(short(x.what,84))}</span></li>`).join('')}</ol><p class="t4-story-turn">그런데 — 같은 일을 두고 두 사람의 이야기는 전혀 달랐다.</p>`;
 }
 if(page===2){
  const A=au?.claimA?fill(au.claimA):b?fill(b.claimA):(cur?.claims?.[0]?fill(cur.claims[0]):''),B=au?.claimB?fill(au.claimB):b?fill(b.claimB):(cur?.claims?.[1]?fill(cur.claims[1]):'');
  const left=crim?'검사':`원고 ${nameOf(who[0])}`,right=crim?`피고인 ${nameOf(who[0])}`:`피고 ${nameOf(who[1])}`;
  const sub=crim?['',pers(who[0])]:[pers(who[0]),pers(who[1])];
  return dots+chap('③','엇갈린 말')+`<div class="t4-bubble p">${crim?'':avatar(who[0])}<b>${esc(left)}</b>${sub[0]?`<small>${esc(sub[0])}</small>`:''}<p>“${esc(short(A,110))}”</p></div><div class="t4-bubble d">${avatar(crim?who[0]:who[1])}<b>${esc(right)}</b>${sub[1]?`<small>${esc(sub[1])}</small>`:''}<p>“${esc(short(B,110))}”</p></div><p class="t4-story-turn">누구의 말이 맞는지, 법정은 아직 모른다.</p>`;
 }
 const q=iss[0],rest=iss.slice(1,3);
 return dots+chap('④','풀리지 않은 질문')+`<p class="t4-story-q">${q?esc(q.title)+'?':'이 사건의 진실은 무엇인가?'}</p>${b?.key?`<p class="t4-story-key">📎 <b>서기가 책갈피를 꽂아 둔 단서</b><span>${esc(short(fill(b.key),90))}</span></p>`:''}${rest.length?`<p class="t4-story-more">그 밖에 가려야 할 것 — ${rest.map(i=>'‘'+esc(i.title)+'’').join(' · ')}</p>`:''}<p class="t4-clerk-hint">💬 서기: "이제 어디서부터 파고드실 건가요, 재판장님?"</p>`;
}
/* v13.2: after a choice the scene shows what it did — the answer in the witness's own words, how the room took it, and where
 * the issue stands now — instead of silently moving on. Only reads what the engine already recorded. */
const CROWD={flip:['방청석이 술렁였어요.','누군가 숨을 들이켰어요.','기자석에서 펜 소리가 빨라졌어요.'],shift:['서기가 방금 말을 따로 적어 뒀어요.','재판장석 쪽으로 시선이 모였어요.'],
 clash:['법정이 잠시 조용해졌어요.','양쪽 변호인이 동시에 메모를 시작했어요.','방청석에서 작게 웅성거려요.'],
 answer:['증인은 고개를 끄덕이며 답했어요.','법정이 차분히 답을 기다렸어요.','서기가 조용히 받아 적었어요.'],recall:['앞서 나온 말의 뒤를 이어 가요.','서기가 앞 기록을 다시 펼쳐 봤어요.']};
const crowdLine=(t,kind,key)=>{const L=CROWD[kind]||CROWD.answer;return L[T.hash(t.seed+':crowd:'+key)%L.length]};
/* v13.5: how many contradictions this judge has brought out in this trial (each witness, each kind, once) */
const comboLine=t=>{const n=Math.max(1,t.witnesses.reduce((v,w)=>v+(w.moments||[]).filter(m=>['flip','shift','clash'].includes(m)).length,0));return `<p class="j-combo" data-n="${n}"><b>${n}</b> ${n>1?'번째 모순을 잡아냈어요':'첫 모순을 잡아냈어요'}</p>`};
/* the scales: they lean to the side with more on the record; a faint beam stays where they stood before this answer */
function scales(p,d,side,names){
 const tilt=(a,b)=>Math.max(-15,Math.min(15,(b-a)*5)),was=side==='p'?tilt(p-1,d):side==='d'?tilt(p,d-1):tilt(p,d),is=tilt(p,d);
 const arm=k=>`<g class="${k}"><path d="M26 34H134"/><path d="M26 34l-13 25h26zM134 34l-13 25h26z"/><path class="pan" d="M10 59h32q-3 10-16 10t-16-10zM118 59h32q-3 10-16 10t-16-10z"/></g>`;
 return `<div class="j-scales" style="--was:${was}deg;--is:${is}deg" aria-hidden="true"><svg viewBox="0 0 160 96"><path class="post" d="M80 26v56M58 86h44"/><circle cx="80" cy="28" r="5"/>${was===is?'':arm('ghost')}${arm('beam')}</svg><span>${esc(names[0])}</span><span>${esc(names[1])}</span>${side==='p'||side==='d'?`<em class="j-float ${side}">＋ ${esc(names[side==='p'?0:1])}</em>`:''}</div>`;
}
function leanLine(c,t,issueId,side){
 const is=issuesOf(c).find(v=>v.id===issueId);if(!is)return '';
 const s=issueStatus(c,t,is);
 return `${scales(s.p,s.d,side,[sideWord(c,'p'),sideWord(c,'d')])}<p class="t4-reveal-iss"><b>쟁점 · ${esc(is.title)}</b><span>${esc(sideWord(c,'p'))} ${s.p} · ${esc(sideWord(c,'d'))} ${s.d}${s.clash?' · ⚠ 엇갈림':''}</span></p>`;
}
/* v13.5: the person who is speaking, large, with what the last answer did to them (court_visuals moods) */
const FACE_MOOD={flip:'flip',shift:'flip',clash:'clash'};
const sceneFace=(id,name,sub,mood)=>`<div class="j-face${mood?' cv-mood-'+mood:''}"><span class="cv-portrait">${id?avatar(id):''}</span><div><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div></div>`;
/* one short line the first time a thing appears, never a manual up front (saved per career) */
const TIPS={witness:'물을 수 있는 횟수는 하루에 정해져 있어요. 가장 궁금한 것부터 물어보세요.',evidence:'쓰기로 한 증거만 판결의 근거가 돼요. 얻은 방법이 수상하면 뺄 수 있어요.',order:'주문한 자료는 다음 기일에 도착해요.',face:'두 말을 맞붙이면 한쪽이 물러서기도 해요. 다른 증거와 견주어 봐도 좋아요.',objection:'이의를 받아들이면 그 질문이나 답은 기록에서 빠져요.'};
const tip=k=>{if(S.tips?.[k])return '';(S.tips??={})[k]=1;return `<p class="j-tip">💡 ${esc(TIPS[k])}</p>`};
const juice=k=>`<i data-juice="${k}" hidden></i>`;
const witnessFace=(c,t,i,mood)=>{const w=t.witnesses[i],d=wDetail(c,i);return w?sceneFace(w.id,wName(t,i),d?.role?tell(c,t,d.role):w.role,mood):''};
function showReveal(kind){
 const x=current();if(!x||!lastFb||lastFb.caseId!==x.c.id||lastFb.kind!==kind){return false}
 const {c,st}=x,t=st.trial4,fb=lastFb;lastFb=null;
 const stop='<button class="btn outline full" data-action="t4scene" data-do="stop">⏸ 일시정지</button>';
 const next='<button class="btn primary full" data-action="t4scene" data-do="next">다음 장면 ▶</button>';
 let title,body;
 if(kind==='ask'){
  const h=[...t.heard].reverse().find(v=>!v.struck&&v.w!=='party');if(!h)return false;
  const nm=wName(t,h.w),q=allQ(c,t,h.w).find(v=>v.id===h.q),mood=fb.m?.moment||'answer';
  const tag={flip:'🔄 증인이 말을 바꿨어요',shift:'⚠ 앞서 한 말과 달라졌어요',clash:'⚡ 다른 증인의 말과 엇갈려요'}[mood]||(h.mode==='vague'?'😰 증인이 말을 흐려요':'');
  title=`${P(nm,'의')} 증언`;
  body=`${juice(mood)}${witnessFace(c,t,h.w,FACE_MOOD[mood]||(h.mode==='vague'?'hold':''))}${q?`<p class="t4-qa-q">문. ${esc(tell(c,t,q.q))}</p>`:''}<blockquote class="t4-excerpt t4-reveal-a">"${esc(heardText(c,t,h))}"</blockquote>${tag?`<p class="t4-reveal-tag">${tag}</p>`:''}${fb.m?.note?`<p class="muted small">${esc(String(fb.m.note).replace(/^ — /,''))}</p>`:''}${['flip','shift','clash'].includes(mood)?comboLine(t):''}<p class="muted small">${esc(crowdLine(t,mood,h.q))}</p>${leanLine(c,t,h.issue,h.side)}`;
 }else if(kind==='card'){
  const L=['상대 측 변호인이 말없이 자리에 앉았어요.','서기가 결정을 조서에 옮겨 적었어요.','법정이 다시 조용해졌어요.'];
  title='재판장의 결정';body=`<p>${esc(fb.say)}</p><p class="muted small">${esc(L[T.hash(t.seed+':rule:'+t.log.length)%L.length])}</p>`;
 }else if(kind==='face'||kind==='confront'){
  const h=[...t.heard].reverse().find(v=>v.text&&(String(v.q).startsWith('face:')||v.label));
  title=kind==='face'?'대질 신문 결과':'증거를 내밀었어요';
  body=`${juice(kind==='face'?'clash':'shift')}${h&&typeof h.w==='number'?witnessFace(c,t,h.w,'clash'):''}<p>${esc(fb.say)}</p>${h?`<blockquote class="t4-excerpt t4-reveal-a">"${esc(h.text)}"</blockquote><p class="muted small">${esc(wName(t,h.w))}${h.label?' · '+esc(h.label):''}</p>${leanLine(c,t,h.issue)}`:''}`;
 }else if(kind==='decide'){
  const D=[['뺀다','exclude','제외'],['조건 붙여 쓴다','conditional','조건부'],['쓴다','use','채택']].find(x=>String(t.log.find(l=>l.kind==='증거')?.text||'').endsWith(': '+x[0]))||['','use','결정'];
  title='증거 결정';body=`${juice('decide')}<div class="j-stamped"><span class="j-stamp ${D[1]}" data-c="${D[1]==='exclude'?'red':'brass'}" aria-hidden="true">${D[2]}</span></div><p>${esc(fb.say)}</p><p class="muted small">서기가 증거 번호와 함께 결정을 기록했어요.</p>`;
 }else{
  title='주문을 냈어요';body=`${juice('order')}<div class="j-stamped"><span class="j-stamp conditional" aria-hidden="true">명령</span></div><p>${esc(fb.say)}</p><p class="muted small">결과는 다음 기일을 열 때 도착해요.</p>`;
 }
 modal(title,body,`<div class="t4-stack">${next}${stop}</div>`);return true;
}
/* v13.3: the clerk's summing-up, shown once before the verdict window opens (timeline mode): per issue where the record
 * stands, the best line each side has, what clashes, and what is still unsettled. It reads the record; it never decides. */
function recapHtml(c,t){
 const P_=sideWord(c,'p'),D_=sideWord(c,'d'),clip=x=>esc(short(String(x||'').replace(/^"|"$/g,''),64));
 const used=t.evidence.filter(e=>e.decision==='use').length,cond=t.evidence.filter(e=>e.decision==='conditional').length,out=t.evidence.filter(e=>e.decision==='exclude').length;
 const heard=t.heard.filter(h=>!h.struck&&!h.tainted).length,undecided=t.evidence.filter(e=>!e.decision).length;
 const LEAN={p:`${P_} 쪽 자료가 더 많아요`,d:`${D_} 쪽 자료가 더 많아요`,clash:'양쪽 자료가 맞서요',some:'어느 쪽도 아닌 자료만 있어요',open:'아직 확인된 것이 없어요'};
 const cards=issuesOf(c).slice(0,4).map(is=>{
  const st=issueStatus(c,t,is),bp=st.f.find(x=>x.side==='p'),bd=st.f.find(x=>x.side==='d');
  const warn=[st.clash?`⚡ ${esc(st.clash.a)} ↔ ${esc(st.clash.b)} 증언이 엇갈려요`:'',st.self?`🔄 ${esc(st.self)}의 말이 바뀌었어요`:'',st.undecided?`📄 정하지 않은 증거 ${st.undecided}건`:'',st.unasked?`❓ 묻지 않은 질문 ${st.unasked}개`:''].filter(Boolean);
  return `<div class="t4-recap-iss ${st.lean}"><b>${esc(is.title)}</b><small>${esc(LEAN[st.lean]||'')} · ${esc(P_)} ${st.p} · ${esc(D_)} ${st.d}</small>
   ${bp?`<p class="t4-recap-line p"><i>${esc(P_)}</i> ${esc(bp.who)} — ${clip(bp.text||bp.note)}</p>`:''}${bd?`<p class="t4-recap-line d"><i>${esc(D_)}</i> ${esc(bd.who)} — ${clip(bd.text||bd.note)}</p>`:''}
   ${warn.length?`<ul class="t4-recap-warn">${warn.map(w=>`<li>${w}</li>`).join('')}</ul>`:''}</div>`}).join('');
 const open=issuesOf(c).slice(0,4).map(is=>({is,st:issueStatus(c,t,is)})).filter(x=>x.st.lean==='clash'||x.st.lean==='open');
 const hint=open[0]?`💬 서기: "‘${esc(open[0].is.title)}’ 쟁점이 가장 팽팽합니다. 판단이 갈릴 수 있어요, 재판장님."`:'💬 서기: "쟁점마다 기록이 어느 정도 모였습니다. 신중하게 판단하세요, 재판장님."';
 return `<p class="t4-clerk-hint">${hint}</p><p class="small">증언 ${heard}건 · 증거 사용 ${used}${cond?` (조건부 ${cond})`:''} · 뺀 증거 ${out}${undecided?` · <b>정하지 않은 증거 ${undecided}건</b>`:''}</p>${cards}<p class="muted small">이 정리는 기록에 나온 것만 모았어요. 어느 쪽이 맞는지는 재판장님이 판단합니다.</p>`;
}
/* v14.0: what was left on the table — answers nobody asked for and papers nobody ordered that pointed at what really happened */
function missedOf(c,t){
 const cur=curOf(c),want=T.truthSide(t.truth),out=[];if(!cur)return out;
 const cut=x=>short(String(x||'').replace(/\s+/g,' ').trim(),110);
 t.witnesses.forEach((w,i)=>{for(const q of allQ(c,t,i)){
  if(!q||typeof q.a!=='object'||(w.askedIds||[]).includes(q.id)||q.a.did===q.a.didnt&&q.a.did===q.a.reason||!(t.truth in q.a))continue;
  if(want!=='m'&&sideOfKey(t.truth)!==want)continue;
  out.push({own:!q.auto,head:`${wName(t,i)}에게 묻지 않은 질문 — ${tell(c,t,q.q)}`,text:`“${cut(tell(c,t,q.a[t.truth]))}”`})}});
 for(const f of cur.followUps||[]){if(f.type!=='records'||!f.evidence||t.evidence.some(e=>e.follow===f.id)||(t.courtOrders||[]).some(o=>o.follow===f.id)||pick(f.have,t.truth)===false||f.result&&['none','declined'].includes(pick(f.result,t.truth)))continue;
  const x=pick(f.evidence.excerpt,t.truth)||pick(f.evidence.shows,t.truth);if(x)out.push({own:true,paper:true,head:`요구하지 않은 자료 — ${tell(c,t,f.evidence.title)}`,text:cut(tell(c,t,x))})}
 const papers=out.filter(x=>x.paper).slice(0,1),asks=out.filter(x=>!x.paper).sort((a,b)=>b.own-a.own).slice(0,2);
 return [...papers,...asks].slice(0,2).map(({head,text})=>({head,text}));
}
function truthText(c,t){
 const s=window.VerdictMatchPlay?.sheetOf?.(c),x=s?.worlds?.[t.truth]?.act||curOf(c)?.truth?.[t.truth]||'';
 return tell(c,t,x)||(t.truth==='did'?'그 일은 실제로 있었습니다.':t.truth==='didnt'?'그 일은 없었습니다.':'일은 있었지만 사정이 달랐습니다.');
}
function showRecap(){
 const x=current();if(!x)return false;const {c,st}=x,t=st.trial4;if(!t)return false;
 document.querySelector('#toast')?.classList.remove('visible');
 const undecided=t.evidence.filter(e=>!e.decision).length;
 modal('판결 전 총정리',`<div class="t4-recap">${recapHtml(c,t)}</div>`,
  `<div class="t4-stack"><button class="btn primary full" data-action="t4scene" data-do="recapgo">⚖ 판결하러 가기</button>${undecided?'<button class="btn outline full" data-action="t4go" data-go="evidence">증거 마저 정하기</button>':''}<button class="btn outline full" data-action="dismiss">기록실에서 더 보기</button></div>`);
 return true;
}
const recapGate=()=>{const x=current();if(!x||!timelineOn())return false;const t=x.st.trial4;
 if(!t||x.st.verdict||t.recapSeen||t.daysDone<t.minDays)return false;return showRecap()};
/* v13.1: the first scene is the story of the case (what happened, who says what); the judge then chooses whether to
 * start with the witnesses or with the evidence (t.flow). Evidence comes as scenes too: read it, use it or leave it out. */
function witnessScene(c,t){
 if(!(t.qLeft>0))return null;
 for(let i=0;i<t.witnesses.length;i++){
  const w=t.witnesses[i];if(!w||skipped(t,'w'+i))continue;
  const qs=questionsOf(c,t,i).filter(q=>!(w.askedIds||[]).includes(q.id)&&!(w.blocked||[]).includes(q.id));
  if(qs.length)return {kind:'witness',i,qs:qs.slice(0,SCENE_CHOICES),more:qs.length-Math.min(qs.length,SCENE_CHOICES)};
 }
 return null;
}
function evidenceScene(c,t){
 const e=(t.evidence||[]).find(x=>!x.decision&&!skipped(t,'e'+x.id));
 return e?{kind:'evidence',e,left:t.evidence.filter(x=>!x.decision&&!skipped(t,'e'+x.id)).length}:null;
}
function faceScene(c,t){
 if(t.qLeft<2)return null;
 for(const is of issuesOf(c)){
  if((t.faced||[]).includes(is.id)||skipped(t,'f'+is.id))continue;
  const pair=clashPair(t,is.id);if(!pair)continue;
  const hs=t.heard.filter(h=>h.issue===is.id&&!h.struck&&!h.tainted&&h.w!=='party'),a=hs.find(h=>h.w===pair[0]&&h.side==='p'),b=hs.find(h=>h.w===pair[1]&&h.side==='d');
  if(a&&b)return {kind:'face',is,a,b};
 }
 return null;
}
function confrontScene(c,t){
 if(!(t.qLeft>0))return null;
 for(let i=0;i<t.witnesses.length;i++){
  for(const e of conflicts(c,t,i)){
   if(skipped(t,'c'+i+':'+e.id))continue;
   const iss=evDetail(c,e)?.issue,h=[...t.heard].reverse().find(v=>v.w===i&&!v.struck&&!v.tainted&&(!iss||v.issue===iss))||[...t.heard].reverse().find(v=>v.w===i&&!v.struck&&!v.tainted);
   return {kind:'confront',i,e,h};
  }
 }
 return null;
}
function nextScene(c,t){
 if(!sessionOpen(t)||waiting(t)||t.cards.some(pend))return null;
 if(!t.storySeen)return {kind:'story'};
 const first=[faceScene,confrontScene,...(t.flow==='evidence'?[evidenceScene,witnessScene]:[witnessScene,evidenceScene])];
 for(const f of first){const sc=f(c,t);if(sc)return sc}
 if(!skipped(t,'orders')){
  const os=availableOrders(c,t);
  if(os.length&&(t.courtOrders||[]).filter(o=>o.day===t.day).length<ORDER_MAX_DAY&&(t.courtOrders||[]).length<ORDER_MAX_CASE){os.sort((a,b)=>!!worthMark(c,t,b)-!!worthMark(c,t,a));return {kind:'order',os:os.slice(0,SCENE_CHOICES),more:os.length-Math.min(os.length,SCENE_CHOICES)}}
 }
 return null;
}
function kickScene(){
 const x=current();if(!x||x.st.verdict||!timelineOn()||ui.tab!=='court'||ui.modal){ui.sceneFlow=false;return false}
 const {c,st}=x,t=st.trial4;if(!t||!sessionOpen(t)||waiting(t))return false;
 if(t.cards.some(pend)){askRequests(true);return true}   // a pending objection or request is a scene of its own
 const sc=nextScene(c,t),left=`<p class="muted small j-left"><span class="j-pips" aria-hidden="true">${Array.from({length:Math.min(10,t.qpd||QPD)},(_,i)=>`<i class="${i<t.qLeft?'on':''}"></i>`).join('')}</span>오늘 남은 신문 ${t.qLeft}번 · ${esc(session(c,t.day))}</p>`;
 const stop='<button class="btn outline full" data-action="t4scene" data-do="stop">⏸ 일시정지</button>';
 ui.sceneFlow=true;document.querySelector('#toast')?.classList.remove('visible');   // a toast must not sit on the scene buttons
 const note=t.flowNote?(t.flow==='evidence'?'📄 서류와 기록이 먼저 펼쳐졌어요. 증거를 쥐고 증인을 만나요.':'👤 법정의 시선이 증인석으로 모였어요. 사람들의 말에서 실마리를 찾아요.'):'';
 if(note&&sc&&(sc.kind==='witness'||sc.kind==='evidence')){t.flowNote=false;save()}
 if(!sc){
  const undecided=t.evidence.filter(e=>!e.decision).length;
  ui.sceneFlow=false;
  modal(`${session(c,t.day)}, 오늘 할 일을 마쳤어요`,`<p>지금은 더 부를 증인도, 낼 주문도 없어요.${undecided?` 아직 쓸지 정하지 않은 증거가 <b>${undecided}건</b> 있어요.`:''}</p>${left}`,
   `<div class="t4-stack">${undecided?'<button class="btn primary full" data-action="t4go" data-go="evidence">증거 정하러 가기</button>':''}<button class="btn ${undecided?'outline':'primary'} full" data-action="t4end">${esc(session(c,t.day))} 마치기</button><button class="btn outline full" data-action="dismiss">기록실에서 더 보기</button></div>`);
  return true;
 }
 if(sc.kind==='story'){
  const pg=Math.max(0,Math.min(STORY_PAGES-1,t.storyPage||0)),last=pg===STORY_PAGES-1;
  modal('사건의 내막',`<div class="t4-story">${storyPage(c,t,pg)}</div>`,
   `<div class="t4-stack">${last?'<button class="btn primary full" data-action="t4scene" data-do="flow" data-v="witness">👤 증인부터 보기</button><button class="btn primary full" data-action="t4scene" data-do="flow" data-v="evidence">📄 증거부터 보기</button>':'<button class="btn primary full" data-action="t4scene" data-do="storynext">다음 ▶</button>'}${pg>0?'<button class="btn outline full" data-action="t4scene" data-do="storyprev">◀ 이전</button>':''}${stop}</div>`);
  return true;
 }
 if(sc.kind==='face'){
  const q=h=>`<blockquote class="t4-excerpt"><b>${esc(wName(t,h.w))}</b> "${esc(heardText(c,t,h))}"</blockquote>`;
  modal('증언이 엇갈려요',`${tip('face')}<p class="t4-flownote">⚡ ‘${esc(sc.is.title)}’ — 두 증인이 정반대로 말했어요.</p>${q(sc.a)}${q(sc.b)}<p class="muted small">대질 신문을 하면 한쪽이 물러서거나 둘 다 버텨요. 누가 물러설지는 알 수 없어요. 신문 2번이 들어요(남은 ${t.qLeft}번).</p>`,
   `<div class="t4-stack"><button class="btn primary full" data-action="t4scene" data-do="face" data-id="${esc(sc.is.id)}">⚖ 대질 신문 하기</button><button class="btn outline full" data-action="t4scene" data-do="skipf" data-id="${esc(sc.is.id)}">그냥 넘어가기</button>${stop}</div>`);
  return true;
 }
 if(sc.kind==='confront'){
  const nm=wName(t,sc.i),d=evDetail(c,sc.e);
  modal('말과 어긋나는 증거가 있어요',`<p class="t4-flownote">📁 ${esc(P(nm,'의'))} 말이 기록과 맞지 않아요.</p>${sc.h?`<blockquote class="t4-excerpt"><b>${esc(nm)}</b> "${esc(heardText(c,t,sc.h))}"</blockquote>`:''}<div class="t4-card mini"><b>${esc(sc.e.title)}</b>${sc.e.scope?`<p class="t4-shows">${esc(sc.e.scope)}</p>`:''}${d?.excerpt?`<p class="small">${esc(short(tell(c,t,d.excerpt),120))}</p>`:''}</div><p class="muted small">증거를 보여 주며 물으면 신문 1번이 들어요.</p>`,
   `<div class="t4-stack"><button class="btn primary full" data-action="t4scene" data-do="confront" data-w="${sc.i}" data-id="${esc(sc.e.id)}">📁 보여 주며 묻기</button><button class="btn outline full" data-action="t4scene" data-do="skipc" data-w="${sc.i}" data-id="${esc(sc.e.id)}">묻지 않고 넘어가기</button>${stop}</div>`);
  return true;
 }
 if(sc.kind==='evidence'){
  const e=sc.e,d=evDetail(c,e),iss=issuesOf(c).find(v=>v.id===d?.issue);
  modal(`증거를 살펴보세요 · ${esc(e.title)}`,`${juice('evidence')}${tip('evidence')}${note?`<p class="t4-flownote">${note}</p>`:''}<p class="muted small">${d?`${esc(d.kind||'')} · ${esc(tell(c,t,d.when||''))}`:''}${sc.left>1?` · 남은 증거 ${sc.left}건`:''}</p>${e.scope?`<p>${esc(e.scope)}</p>`:''}${d?.excerpt?`<blockquote class="t4-excerpt">${esc(tell(c,t,d.excerpt))}</blockquote>`:''}${d?.how?`<p class="small"><b>확보 경위</b> ${esc(tell(c,t,d.how))}</p>`:''}${e.note?`<p class="small"><b>한계</b> ${esc(e.note)}</p>`:''}${iss?`<p class="muted small">쟁점 · ${esc(iss.title)}</p>`:''}<p class="muted small">조건을 붙여 쓰려면 증거 탭에서 정할 수 있어요.</p>`,
   `<div class="t4-stack"><button class="btn primary full" data-action="t4scene" data-do="evd" data-id="${esc(e.id)}" data-choice="use">이 증거를 쓴다</button><button class="btn outline full" data-action="t4scene" data-do="evd" data-id="${esc(e.id)}" data-choice="exclude">이 증거를 뺀다</button><button class="btn outline full" data-action="t4scene" data-do="skipe" data-id="${esc(e.id)}">나중에 정하기</button>${stop}</div>`);
  return true;
 }
 if(sc.kind==='witness'){
  const nm=wName(t,sc.i),det=wDetail(c,sc.i),role=det?.role?String(tell(c,t,det.role)):'';
  const btns=sc.qs.map(q=>{const is=issuesOf(c).find(v=>v.id===q.issue);
   return `<button class="t4-q" data-action="t4scene" data-do="ask" data-w="${sc.i}" data-id="${esc(q.id)}">${esc(short(tell(c,t,q.q),70))}${is?`<small> · 쟁점 ${esc(is.title)}</small>`:''}</button>`}).join('');
  modal(`${P(nm,'이')} 증언대에 섰어요`,`${juice('witness')}${t.qLeft===1?'<i data-last hidden></i><p class="j-last">오늘 물을 수 있는 마지막 질문이에요</p>':''}${tip('witness')}${witnessFace(c,t,sc.i)}${sensed(t,sc.i)?'<p class="cr-sense">말하지 않은 게 있는 눈치예요.</p>':''}${note?`<p class="t4-flownote">${note}</p>`:''}<p class="muted small">물어볼 것 하나를 고르세요. 한 번 물으면 신문 1번이 줄어요.</p><div class="t4-askbox">${btns}</div>${(()=>{const m=window.VerdictTraits?.temperOf?.(S)?.mood;return m?`<p class="muted small">${esc(m)}</p>`:''})()}${sc.more?`<p class="muted small">그 밖에 ${sc.more}개 더 있어요 · 증인 탭에서 볼 수 있어요.</p>`:''}${left}`,
   `<div class="t4-stack"><button class="btn outline full" data-action="t4scene" data-do="skipw" data-w="${sc.i}">묻지 않고 돌려보내기</button>${stop}</div>`);
  return true;
 }
 const btns=sc.os.map(o=>{const is=issuesOf(c).find(v=>v.id===o.issue);
  return `<button class="t4-q order" data-action="t4scene" data-do="order" data-id="${esc(o.key)}">${esc(short(o.text,90))}${is?`<small> · 쟁점 ${esc(is.title)}</small>`:''}${worthMark(c,t,o)}</button>`}).join('');
 modal('재판장이 확인할 것이 있어요',`${tip('order')}<p class="muted small">${isDecision(c)?'질문':'주문'} 하나를 고르거나 그대로 진행하세요. 주문은 다음 기일에 결과가 도착해요.</p><div class="t4-askbox">${btns}</div>${sc.more?`<p class="muted small">그 밖에 ${sc.more}개 더 있어요 · 주문 탭에서 볼 수 있어요.</p>`:''}`,
  `<div class="t4-stack"><button class="btn outline full" data-action="t4scene" data-do="skipo">그대로 진행</button>${stop}</div>`);
 return true;
}
function sceneAct(el){
 const x=current();if(!x)return;const {c,st}=x,t=ensure(c,st),what=el.dataset.do;
 ui.modal=null;
 if(what==='resume'){t.scenePaused=false;save();ui.sceneFlow=true;kickScene();return}
 if(what==='stop'){ui.sceneFlow=false;t.scenePaused=true;ui.t4tab='case';save();render();toast('일시정지했어요 · 다시 들어와 이어하기를 누르면 이 장면부터 시작해요.');return}
 if(what==='skipw'||what==='skipo'){(t.sceneSkip??=[]).push(skipKey(t,what==='skipo'?'orders':'w'+el.dataset.w));save();render();kickScene();return}
 if(what==='flow'){t.flow=el.dataset.v==='evidence'?'evidence':'witness';t.storySeen=true;t.flowNote=true;save();render();kickScene();return}
 if(what==='storynext'||what==='storyprev'){t.storyPage=Math.max(0,Math.min(STORY_PAGES-1,(t.storyPage||0)+(what==='storynext'?1:-1)));save();ui.sceneFlow=true;kickScene();return}
 if(what==='next'){ui.sceneFlow=true;if(!askNotices(false))kickScene();return}
 if(what==='face'){ui.sceneFlow=true;act('face',el.dataset.id);if(!ui.modal&&!showReveal('face'))kickScene();return}
 if(what==='confront'){ui.sceneFlow=true;act('confront',el.dataset.w,el.dataset.id);if(!ui.modal&&!showReveal('confront'))kickScene();return}
 if(what==='skipf'){(t.sceneSkip??=[]).push(skipKey(t,'f'+el.dataset.id));save();render();kickScene();return}
 if(what==='skipc'){(t.sceneSkip??=[]).push(skipKey(t,'c'+el.dataset.w+':'+el.dataset.id));save();render();kickScene();return}
 if(what==='recapgo'){t.recapSeen=true;ui.sceneFlow=false;ui.t4tab='verdict';ui.vsheet=c.id;ui.vstep=vstate(c).opt?(ui.vstep||0):0;save();render();window.scrollTo({top:0,behavior:'instant'});return}
 if(what==='evd'){ui.sceneFlow=true;act('decide',el.dataset.id,el.dataset.choice);if(!ui.modal&&!showReveal('decide'))kickScene();return}
 if(what==='skipe'){(t.sceneSkip??=[]).push(skipKey(t,'e'+el.dataset.id));save();render();kickScene();return}
 if(what==='ask'){ui.sceneFlow=true;act('ask',el.dataset.w,el.dataset.id);if(!ui.modal&&!showReveal('ask'))kickScene();return}   // an objection popup may open first; the click hook resumes after it
 if(what==='order'){ui.sceneFlow=true;act('order',el.dataset.id);if(!ui.modal&&!showReveal('order'))kickScene();return}
}
const timelineChip=()=>`<button class="t4-chip ${timelineOn()?'on':''}" data-action="t4scene" data-do="toggle" aria-pressed="${timelineOn()}">${timelineOn()?'☑':'☐'} 장면으로 진행</button>${window.VerdictQuick?`<button class="t4-chip ${window.VerdictQuick.always()?'on':''}" data-action="courtDeep" aria-pressed="${window.VerdictQuick.always()}">${window.VerdictQuick.always()?'☑':'☐'} 늘 자세히 심리하기</button>`:''}`;
document.addEventListener('click',()=>setTimeout(()=>{if(ui.sceneFlow&&!ui.modal&&timelineOn())kickScene()},0));

/* Ending a session cannot be undone, so it asks first (v8.2.1): what is still left today, then 계속 / 마치기. */
function confirmEnd(){
 const x=current();if(!x||x.st.verdict)return;const {c,st}=x,t=ensure(c,st);
 if(waiting(t)||!sessionOpen(t))return endDay();
 if(t.cards.some(pend)){askRequests(true);return}
 const undecided=t.evidence.filter(e=>!e.decision).length,heardToday=t.heard.filter(h=>h.day===t.day&&!h.tainted).length;
 const left=[t.qLeft>0?`남은 신문 ${t.qLeft}번`:'',undecided?`아직 쓸지 정하지 않은 증거 ${undecided}건`:'',heardToday?'':'오늘 아직 아무 증언도 듣지 않았어요'].filter(Boolean);
 modal(`${session(c,t.day)}을 마칠까요?`,`<p>한 번 마치면 오늘 공판으로 돌아올 수 없어요.${t.daysDone+1>=t.minDays?' 마치면 판결할 수 있어요.':' 다음 기일은 바로 이어서 열 수 있어요.'}</p>
  ${left.length?`<ul class="t4-end-left">${left.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}`,
  `<div class="t4-stack"><button class="btn primary full" data-action="dismiss">계속 진행하기</button><button class="btn outline full" data-action="t4end" data-ok="1">${esc(session(c,t.day))} 마치기</button></div>`);
}
function endDay(){
 const x=current();if(!x||x.st.verdict)return;
 const {c,st}=x,t=ensure(c,st);
 if(waiting(t))return;
 openSession(c,st);
 if(t.cards.some(pend)){askRequests(true);return}
 const heardToday=t.heard.filter(h=>h.day===t.day&&!h.tainted).length,decided=t.evidence.filter(e=>e.decision).length;
 let twist=null;
 if(!t.twistUsed&&t.day>=2&&T.unit(t.seed+':twist:'+t.day)<T.twistChance(c.importance)){
  t.twistUsed=true;
  const flip=t.witnesses.findIndex(w=>w.attitude==='flip'&&!w.flipped);
  if(flip>=0){t.witnesses[flip].flipped=true;t.witnesses[flip].flipAt=t.heard.length;twist=`${P(wName(t,flip),'이')} 다음 기일에 진술을 바꾸겠다고 알려 왔다`;t.notices.push({type:'flip',w:flip,day:t.day+1})}
  else if(curOf(c)?.late&&!t.lateDone)t.lateDue=true;
  if(twist)addLog(t,'반전',twist);
 }
 const mediaCard=t.cards.some(v=>v.type==='media');
 t.media=T.pressDay(t.media,t,{twist:!!twist||!!t.lateDue,news:t.media.H>=60?8:0,defenseMedia:mediaCard?8:0});
 (t.mediaLog??=[]).push({s:t.day,O:t.media.O,H:t.media.H,ev:twist||(t.lateDue?'새 증거 제출':'')});
 for(const e of t.evidence)if(e.publicFlaw)e.airedCounted=true;
 t.daysDone++;
 aiMoments(c,t);
 const desk4=desk();
 addLog(t,'기일',`${session(c,t.daysDone)} 종료 · 오늘 들은 증언 ${heardToday}건 · 증거 결정 ${decided}/${t.evidence.length}`);
 const more=!isDecision(c)&&t.daysDone<t.minDays+EXTRA_DAYS;
 if(more){
  t.day++;t.qLeft=t.qpd||QPD;t.cards=dressCards(c,t,skilled(c,t,opponentCards(t,t.day),t.day));
  t.nextDate=(t.dates?.[t.day-1]??today())+14+(t.delayAccepted?(t.delayWeeks||2)*7:0);
  t.nextAt=0;t.delayAccepted=false;
  if(t.daysDone===1&&curOf(c)?.rebut)t.notices.push({type:'rebut',day:t.day});
  if(t.lateDue&&!t.lateDone){addLate(c,t);t.lateDue=false}
 }else{t.cards=[];t.qLeft=0}
 st.hearingHistory??=[];st.hearingHistory.push({kind:'resumed',week:S.week,v4:true});
 ui.t4tab='case';
 save();
 const can=t.daysDone>=t.minDays;
 modal(`${session(c,t.daysDone)} 종료`,
  `<div class="t4-result">${twist?`<p class="t4-twist">⚡ ${esc(twist)}</p>`:''}
  <p>오늘 법정에서 증언 <b>${heardToday}건</b>을 들었고, 증거 <b>${decided}/${t.evidence.length}건</b>의 사용 여부를 정했습니다.</p>
  ${issueView(c,t,true)}
  <p class="muted small">${can?'이제 판결할 수 있어요.':`${esc(session(c,t.day))}은 <b>${dlabel(Math.max(t.nextDate||0,today()))}</b>이에요. 바로 이어서 열 수 있어요.`}</p></div>`,
  `<div class="t4-stack">${can?'<button class="btn primary full" data-action="t4next" data-go="verdict">⚖ 판결하러 가기</button>':`<button class="btn primary full" data-action="t4next" data-go="open">${esc(session(c,t.day))}으로 ▶</button>`}<button class="btn outline full" data-action="dismiss">기록 보기</button></div>`);
}
/* Evidence one side files between trial days. It arrives with the next day. */
function addLate(c,t){
 const L=curOf(c)?.late;if(!L||t.lateDone)return;
 const id='e'+t.evidence.length;
 const ns=T.roll({id:c.id+'-late',strict:true,evidence:[{id,title:tell(c,t,L.title),note:tell(c,t,L.caveat),scope:tell(c,t,L.shows),hintFlaw:L.flaw||'none'}],witnesses:[],truth:t.truth},t.seed+':late',[]).evidence[0];
 ns.late=true;ns.arrivedDay=t.day;t.evidence.push(ns);t.lateDone=true;ui.t4ev=null;
 t.notices.push({type:'late',day:t.day});
 addLog(t,'새 증거',`${P(L.by,'이')} 새 증거를 제출했다: ${tell(c,t,L.title)}`);
}

/* ---------- verdict ---------- */
const CRIM_FACTORS=[['first','초범이다',-1],['remorse','반성하고 있다',-1],['repair','피해를 회복했거나 합의했다',-1],['impulse','계획 없이 벌어진 일이다',-1],['grave','피해가 무겁다',1],['plan','계획적이었다',1],['norem','반성하지 않는다',1],['vuln','피해자가 약한 처지였다',1]];
const CIVIL_FACTORS=[['proved','입증된 손해만 인정한다',-1],['fault','원고에게도 책임이 있다',-1],['pain','정신적 고통이 크다',1],['long','피해가 오래 이어졌다',1]];
const ym=m=>{const y=Math.floor(m/12),r=m%12;return y&&r?`${y}년 ${r}개월`:y?`${y}년`:`${r}개월`};
const won=n=>{n=Math.round(Number(n)||0);const e=Math.floor(n/10000),r=n%10000;return e?`${e}억${r?` ${r.toLocaleString('ko-KR')}만`:''} 원`:`${r.toLocaleString('ko-KR')}만 원`};
/* Which sentences the law allows, by charge. Data may say it (`charge.death`, `charge.both`: 'must' | 'may'); otherwise
 * a short table of the charges in the game. 병과 (prison and fine together) only where the statute provides it. */
function penaltyOf(ch){
 const law=String(ch.law||''),name=String(ch.name||'');
 const death=ch.death??((/형법 제250조/.test(law)&&/살인|살해/.test(name))||/형법 제338조/.test(law));
 const both=ch.both??(/특정범죄가중처벌법 제2조/.test(law)?'must':/자본시장(과 금융투자업에 관한 법률|법) 제44[3-5]조/.test(law)?'may':null);
 return {death:!!death,life:!!(ch.life||death),both,fineMax:ch.fine||(both?100000:0)};
}
const lawText=sp=>{const ch=sp.ch,pen=sp.pen;return `${pen.death?'사형, ':''}${pen.life?'무기 또는 ':''}${ch.min?`징역 ${ch.min}년 이상 `:'징역 '}${ch.max}년 이하${ch.fine&&pen.both!=='must'?` 또는 벌금 ${won(ch.fine)} 이하`:''}${pen.both==='must'?'(벌금을 함께 선고)':pen.both==='may'?'(벌금을 함께 선고할 수 있음)':''}`};
/* v8.3: what can be ordered besides the sentence or the money. Written per case (curated/extras.js, sheet
 * charge.orders / claim.remedies). Ancillary orders show only when the law allows them here (ok:false → shown greyed with
 * the reason); a remedy shows only when the plaintiff asked for it. Each has its own sentence for the judgment. */
const addonsOf=c=>curOf(c)?.addons||[];
const remediesOf=c=>curOf(c)?.remedies||[];
const fillN=(txt,n)=>String(txt||'').replace(/%n%/g,n);   // %n% = years / hours / 만 원 chosen
const unitOf=a=>a.unit||'년';
const fineUnit=max=>max>=3000?100:max>=1000?50:10;   // 100만 / 50만 / 10만 원 steps
/* What has to be decided after the verdict itself, and the reference range shown to the player. */
function sentenceSpec(c,dir){
 const side=T.sideOf(dir),partial=side===0.5;
 if(side<=0||isDecision(c))return null;
 if(isCriminal(c)){
  const ch=chargeOf(c);if(!ch)return null;const pen=penaltyOf(ch);
  const dm=curOf(c).demand,k=partial?0.6:1;
  if(typeof dm==='object'&&dm.fine){const f=dm.fine*k;return {mode:'crim',ch,pen,demand:dm,ref:{kind:'fine',lo:Math.round(f*0.8/10)*10,hi:Math.round(f*1.2/10)*10}}}
  const real=window.VerdictPrecedents?.rangeOf?.(c,partial);if(real)return {mode:'crim',ch,pen,demand:dm,ref:{kind:'months',lo:real.lo,hi:real.hi,label:real.label}};   // the courts' own table (precedents.js)
  const d=Math.round(dm*12*k),lo=Math.max(Math.round(ch.min*12),Math.round(d*0.8)),hi=Math.min(ch.max*12,Math.round(d*1.2));
  return {mode:'crim',ch,pen,demand:dm,ref:{kind:'months',lo:Math.min(lo,hi),hi}};
 }
 const cl=claimOf(c);if(!cl)return null;
 return {mode:'civil',cl,full:side===1,ref:{kind:'won',lo:cl.fair[0],hi:cl.fair[1]}};
}
/* amounts are kept in 만 원; the step is 100만 원 (10만 원 for claims under 1,000만 원) */
const amountUnit=sp=>(sp?.cl?.amount||0)>=1000?100:10;
function vstate(c){
 ui.t4v??={};if(ui.t4v.caseId!==c.id)ui.t4v={caseId:c.id,cites:[],factors:[]};
 return ui.t4v;
}
function setOption(c,optId){
 const v=vstate(c),opt=c.verdicts.find(o=>o.id===optId);if(!opt)return;
 v.opt=optId;const sp=sentenceSpec(c,T.direction(opt,c.kind));v.factors=[];v.addons={};v.remedies=[];
 if(sp?.mode==='crim')for(const a of addonsOf(c))if(a.ok!==false&&a.fixed)v.addons[a.id]=a.range?.[0]??1;
 if(sp?.mode==='crim'){
  if(sp.ref.kind==='fine'){v.type='fine';v.fine=Math.round((sp.ref.lo+sp.ref.hi)/2/10)*10}
  else{v.type='prison';v.months=Math.max(6,Math.round((sp.ref.lo+sp.ref.hi)/2/6)*6);v.susp=2}
  v.withFine=sp.pen.both==='must';if(v.withFine)v.fine=v.fine||fineUnit(sp.pen.fineMax)*10;
  const fm=sp.pen.fineMax||sp.ch.fine;if(v.fine&&fm)v.fine=Math.min(v.fine,fm);   // v8.7.4: never start above the statutory maximum
 }else if(sp?.mode==='civil'){const u=amountUnit(sp);v.amount=sp.full?sp.cl.amount:Math.min(sp.cl.amount,Math.round((sp.ref.lo+sp.ref.hi)/2/u)*u)}
}
/* prison terms move in 6-month steps (v8.2); a mitigating reason lets the judge go down to half the statutory minimum */
function legalMonths(sp,v){const mit=(v.factors||[]).some(f=>CRIM_FACTORS.find(x=>x[0]===f)?.[2]<0);
 const min=Math.max(6,Math.ceil(sp.ch.min*12*(mit?0.5:1)/6)*6);return {min,max:Math.max(min,Math.floor(sp.ch.max*12/6)*6),reduced:mit&&sp.ch.min>0}}
function tweak(c,k,val){
 const v=vstate(c),opt=c.verdicts.find(o=>o.id===v.opt);if(!opt)return;
 const sp=sentenceSpec(c,T.direction(opt,c.kind)),crim=sp?.mode==='crim',L=crim&&legalMonths(sp,v);
 const fineMax=crim?(sp.pen.fineMax||sp.ch.fine):0,unit=fineUnit(fineMax),clampFine=n=>Math.max(unit,Math.min(fineMax,Math.round(n/unit)*unit));
 if(k==='type'&&crim){v.type=val;if(val==='suspend'&&v.months>36)v.months=36;if((val==='prison'||val==='suspend')&&L)v.months=Math.max(L.min,v.months||12);
  if(val==='fine'&&!v.fine)v.fine=clampFine(fineMax/4)}
 else if(k==='months'&&crim){v.months=Math.max(L.min,Math.min(v.type==='suspend'?36:L.max,(v.months||12)+Number(val)))}
 else if(k==='susp')v.susp=Math.max(1,Math.min(5,Number(val)||2));
 else if(k==='withFine'&&crim&&sp.pen.both==='may'){v.withFine=!v.withFine;if(v.withFine&&!v.fine)v.fine=clampFine(unit*10)}
 else if(k==='fine'&&crim)v.fine=clampFine((v.fine||unit)+Number(val)*unit);
 else if(k==='setFine'&&crim){const n=Number(String(val).replace(/[^0-9]/g,''));if(n)v.fine=clampFine(n)}
 else if(k==='amount'&&sp?.mode==='civil'){const u=amountUnit(sp);v.amount=Math.max(0,Math.min(sp.cl.amount,Math.round(((v.amount||0)+Number(val)*u)/u)*u))}
 else if(k==='setAmount'&&sp?.mode==='civil'){const n=Number(String(val).replace(/[^0-9]/g,''));if(!Number.isNaN(n))v.amount=Math.max(0,Math.min(sp.cl.amount,n))}
 else if(k==='preset'){const p=presetOf(sp,v,val);if(p)Object.assign(v,p)}
 else if(k==='factor'){v.factors=v.factors.includes(val)?v.factors.filter(f=>f!==val):[...v.factors,val];if(crim&&v.months){const L2=legalMonths(sp,v);v.months=Math.max(L2.min,v.months)}}
 else if(k==='addon'){const a=addonsOf(c).find(x=>x.id===val);if(a&&a.ok!==false&&!a.fixed){v.addons??={};if(v.addons[val]!=null)delete v.addons[val];else v.addons[val]=a.range?.[0]??1}}
 else if(k==='addonN'){const [id,d]=String(val).split(':'),a=addonsOf(c).find(x=>x.id===id);if(a?.range&&v.addons?.[id]!=null){const st=a.step||1;v.addons[id]=Math.max(a.range[0],Math.min(a.range[1],v.addons[id]+Number(d)*st))}}
 else if(k==='remedy'){v.remedies??=[];v.remedies=v.remedies.includes(val)?v.remedies.filter(x=>x!==val):[...v.remedies,val]}
 else if(k==='cite'){v.cites=v.cites.includes(val)?v.cites.filter(f=>f!==val):[...v.cites,val]}
 render();
}
/* v11.1: one-tap sentences. 가볍게·보통·무겁게 are the low / middle / high of the reference range (the same range the
 * detailed controls show), 집행유예 is the lightest suspended term the law allows. They only fill the same fields the
 * detailed controls edit, so nothing downstream (scoring, legal checks, saved verdict) changes. */
const PRESET_LABEL={low:'가볍게',mid:'보통',high:'무겁게',susp:'집행유예',all:'청구 전부'};
/* a point of the step grid that stays inside the reference range (so a preset is never "outside the range"); when no grid
 * point fits inside, the nearest one */
function gridIn(lo,hi,step,k){
 const a=Math.ceil(lo/step)*step,b=Math.floor(hi/step)*step,mid=(lo+hi)/2;
 if(a<=b)return k==='low'?a:k==='high'?b:Math.max(a,Math.min(b,Math.round(mid/step)*step));
 return Math.round((k==='low'?lo:k==='high'?hi:mid)/step)*step;
}
function presetOf(sp,v,k){
 if(!sp)return null;
 if(sp.mode==='civil'){if(sp.full)return null;const u=amountUnit(sp),a=k==='all'?sp.cl.amount:gridIn(sp.ref.lo,sp.ref.hi,u,k);
  return {amount:Math.max(0,Math.min(sp.cl.amount,a))}}
 const fm=sp.pen.fineMax||sp.ch.fine,unit=fineUnit(fm),cf=n=>Math.max(unit,Math.min(fm||n,n));
 if(sp.ref.kind==='fine'){if(k==='susp'||k==='all')return null;return {type:'fine',fine:cf(gridIn(sp.ref.lo,sp.ref.hi,unit,k))}}
 if(k==='all')return null;
 const L=legalMonths(sp,v),lo=sp.ref.lo,hi=sp.ref.hi,fit=n=>Math.max(L.min,Math.min(L.max,n));
 /* a suspended term counts as half its length against the reference range, so the suspended preset is the term whose half lands in it */
 if(k==='susp'){if(L.min>36)return null;return {type:'suspend',months:Math.min(36,fit(gridIn(lo*2,hi*2,6,'low'))),susp:v.susp||2}}
 return {type:'prison',months:fit(gridIn(lo,hi,6,k))};
}
function presetBlock(c,sp,v,sent){
 if(!sp||(sp.mode==='civil'&&sp.full))return '';
 const keys=sp.mode==='civil'?['low','mid','high','all']:['low','mid','high','susp'],crim=sp.mode==='crim',seen=new Set(),btns=[];
 for(const k of keys){const p=presetOf(sp,v,k);if(!p)continue;
  const sub=crim?(p.type==='fine'?won(p.fine):p.type==='suspend'?`징역 ${ym(p.months)}, 집행유예 ${p.susp}년`:`징역 ${ym(p.months)}`):won(p.amount);
  if(seen.has(sub))continue;seen.add(sub);
  const on=Object.entries(p).every(([a,b])=>v[a]===b);
  btns.push({k,sub,on})}
 /* when the range is so narrow that the three levels collapse into one, call it 보통 */
 const lone=btns.filter(b=>['low','mid','high'].includes(b.k)).length===1;
 const nameOf=k=>lone&&['low','mid','high'].includes(k)?(sp.mode==='civil'?'중간':'보통'):sp.mode==='civil'?({low:'낮게',mid:'중간',high:'높게',all:'청구 전부'})[k]:PRESET_LABEL[k];
 const html=btns.map(b=>`<button class="t4-preset ${b.on?'on':''}" data-action="t4v" data-k="preset" data-v="${b.k}"><b>${nameOf(b.k)}</b><small>${esc(b.sub)}</small></button>`);
 return `<p class="t4-ask-head">${crim?'선고할 형':'인정할 금액'} <small class="muted">한 번에 고르고, 필요하면 아래에서 세부 조정</small></p>
  <div class="t4-presets">${html.join('')}</div>
  <p class="t4-now">지금 선택 · <b>${esc(sent?.text||'')}</b></p>`;
}
/* Material the player may cite: evidence they used, and testimony that stayed in the record.
 * Two separate questions for testimony (v8.2):
 *  - may it be used at all (증거능력)? No for what the judge struck on an objection and for what a witness took back;
 *    those never reach this list, the gauge or the judgment.
 *  - how far can it be trusted (신빙성)? A leading answer or hearsay kept over an objection is usable but `weak`. */
function citables(c,t){
 const out=[];
 t.evidence.forEach(e=>{if(e.decision!=='use'&&e.decision!=='conditional')return;const d=evDetail(c,e);
  const part=e.decision==='conditional'&&condOf(c,t,e).rows?condUsed(c,t,e):null;
  const order=e.follow?(t.courtOrders||[]).find(o=>o.follow===e.follow):null;
  const origin=e.filedEvent?`${toWord(c,e.filedBy||'p')} · ${e.arrivedDay||t.day}회 공판 추가 제출`
   :order?`재판장 ${ORDER_LABEL[order.type]||'자료 제출'} 주문에 따라 ${toWord(c,order.to)}이(가) ${e.arrivedDay||order.due}회 공판에 제출`
   :e.late?`${d?.by||'당사자'} · ${e.arrivedDay||t.day}회 공판 추가 제출`
   :`법정에 처음부터 나온 ${d?.kind||'자료'} · ${byWord[d?.by]||d?.by||'제출자 미상'}`;
  /* where the exhibit came from, said plainly for the judgment ("검찰이 처음부터 낸 영상") */
  const kindW=d?.kind||'자료',byW=String(d?.by||'').replace(/ 측$/,'');
  const from=e.filedEvent?`${P(toWord(c,e.filedBy||'p'),'이')} ${e.arrivedDay||t.day}회 공판에 추가로 낸 ${kindW}`
   :order?`재판장의 ${ORDER_LABEL[order.type]||'자료 제출'} 주문에 따라 ${P(toWord(c,order.to),'이')} ${e.arrivedDay||order.due}회 공판에 낸 ${kindW}`
   :e.late?`${byW?P(byW,'이')+' ':''}${e.arrivedDay||t.day}회 공판에 추가로 낸 ${kindW}`
   :`${byW?P(byW,'이')+' ':''}처음부터 낸 ${kindW}`;
  /* a sheet exhibit says what it records; one saved before v11.0.1 (only the label "영상 — 주문으로 받은 자료") reads
   * its excerpt instead */
  const label0=/ — (법정에 처음 나온|주문으로 받은) 자료$/.test(String(d?.shows||''));
  const ex0=label0&&d?.excerpt?String(tell(c,t,d.excerpt)).split(/\s*\/\s*/).filter(Boolean).slice(0,2).join(' · ').replace(/[.。]$/,''):'';
  const says=!part&&d?.says?tell(c,t,d.says):!part&&ex0?`"${ex0}"${(c0=>c0>=0&&c0<11172&&c0%28?'이라는':'라는')(ex0.slice(-1).charCodeAt(0)-0xAC00)} 내용이 담겨 있다`:'';
  out.push({key:'e:'+e.id,label:e.title,from,says:!!says,text:part?part.join(' · '):says||(d?.shows?tell(c,t,d.shows):e.scope||''),
   origin,exhibitKind:d?.kind||'자료',excerpt:d?.excerpt?tell(c,t,d.excerpt):'',
   how:d?.how?tell(c,t,d.how):'',part:!!part,cond:e.decision==='conditional',
   side:d?.side==='p'||d?.side==='d'?d.side:'n',issue:d?.issue,illegal:e.flawType==='illegal',kind:'evidence'})});
 t.heard.forEach((h,i)=>{if(h.struck||h.silent)return;
  if(h.tainted){out.push({key:'h:'+i,label:`${wName(t,h.w)}의 ${h.label} (이의가 있었던 말)`,text:h.said||'',side:h.side==='m'?'n':h.side||'p',issue:h.issue,weak:true,kind:'testimony',name:wName(t,h.w)});return}
  if(h.text){out.push({key:'h:'+i,label:`${wName(t,h.w)}의 ${h.label||'증언'}`,text:h.text,side:h.side==='m'?'n':h.side,issue:h.issue,kind:'testimony',name:wName(t,h.w)});return}
  const q=qById(c,t,h.w,h.q);if(!q)return;
  out.push({key:'h:'+i,label:`${wName(t,h.w)}의 증언`,text:shownAnswer(c,t,h.w,q),side:h.side==='m'?'n':h.side,issue:h.issue,kind:'testimony',name:wName(t,h.w)})});
 /* v10.6: an explanation that ran into the record. It points against the side that gave it. */
 (t.writs||[]).forEach((w,i)=>clashesOf(w.check).forEach((x,k)=>{const who=sideWord(c,x.side);
  out.push({key:'w:'+i+(k?':'+k:''),label:`석명 결과 · ${who} 설명이 기록과 어긋남`,text:`${P(who,'의')} 설명이 ${qt(x.anchor.label,'과')} 맞지 않았다`,
   origin:`재판장 석명 요구에 대한 ${session(c,w.day)} 답변`,side:x.side==='p'?'d':'p',issue:w.issue,kind:'writ',who,anchor:x.anchor.label,anchorKey:x.anchor.key,excerpt:x.anchor.line||''})}));
 return out;
}
function addonOrders(c,v){
 const on=addonsOf(c).filter(a=>!a.notice&&a.ok!==false&&v.addons?.[a.id]!=null),notes=addonsOf(c).filter(a=>a.notice);
 return {order:[...on.map(a=>tell(c,null,fillN(a.order,v.addons[a.id]))),...notes.map(a=>tell(c,null,a.order||''))].filter(Boolean).join(' '),
  text:on.length?' · '+on.map(a=>a.range?`${a.label} ${v.addons[a.id]}${unitOf(a)}`:a.label).join(' · '):''};
}
function addonBlock(c,v){
 const L=addonsOf(c);if(!L.length)return '';
 const row=a=>{const on=v.addons?.[a.id]!=null,n=v.addons?.[a.id];
  if(a.notice)return `<p class="small t4-addon-note">ℹ ${esc(tell(c,null,a.label))} — ${esc(tell(c,null,a.why||'법에 따라 판결이 확정되면 함께 적용돼요.'))}</p>`;
  if(a.ok===false)return `<div class="t4-addon off"><button class="t4-chip" disabled>☐ ${esc(a.label)}</button><small>${esc(a.why||'이 사건에서는 요건이 맞지 않아요')}</small></div>`;
  return `<div class="t4-addon ${on?'on':''}"><button class="t4-chip ${on?'on':''}" data-action="t4v" data-k="addon" data-v="${esc(a.id)}" ${a.fixed?'disabled':''}>${on?'☑':'☐'} ${esc(a.label)}</button>${a.needs?`<small>${esc(a.needs)}${a.fixed?' · 유죄면 반드시 함께 선고':''}</small>`:''}
   ${on&&a.range?`<div class="t4-step"><span>${esc(a.label)} ${unitOf(a)==='시간'?'시간':unitOf(a)==='만 원'?'금액':'기간'}</span><button class="t4-chip" data-action="t4v" data-k="addonN" data-v="${esc(a.id)}:-5">−${5*(a.step||1)}</button><button class="t4-chip" data-action="t4v" data-k="addonN" data-v="${esc(a.id)}:-1">−${a.step||1}</button><b>${n}${esc(unitOf(a))}</b><button class="t4-chip" data-action="t4v" data-k="addonN" data-v="${esc(a.id)}:1">+${a.step||1}</button><button class="t4-chip" data-action="t4v" data-k="addonN" data-v="${esc(a.id)}:5">+${5*(a.step||1)}</button></div><p class="muted small">${a.range[0]}~${a.range[1]}${esc(unitOf(a))}</p>`:''}</div>`};
 return `<p class="t4-ask-head">함께 선고할 명령</p><div class="t4-addons">${L.map(row).join('')}</div>`;
}
function remedyBlock(c,v){
 const L=remediesOf(c);if(!L.length)return '';
 return `<p class="t4-ask-head">돈 말고 함께 명할 것 <small class="muted">(원고가 청구한 것만)</small></p><div class="t4-addons">${L.map(r=>{const on=(v.remedies||[]).includes(r.id);
  return `<div class="t4-addon ${on?'on':''}"><button class="t4-chip ${on?'on':''}" data-action="t4v" data-k="remedy" data-v="${esc(r.id)}">${on?'☑':'☐'} ${esc(tell(c,null,r.label))}</button>${r.note?`<small>${esc(tell(c,null,r.note))}</small>`:''}</div>`}).join('')}</div>`;
}
function sentenceOf(c,sp,v){
 if(!sp)return null;
 if(sp.mode==='civil'){const amount=sp.full?sp.cl.amount:(v.amount||0),R=remediesOf(c),on=R.filter(r=>(v.remedies||[]).includes(r.id));
  const ex=on.find(r=>r.kind==='상환'),other=on.filter(r=>r.kind!=='상환');
  const money=amount>0?`피고는 원고${ex?`로부터 ${tell(c,null,ex.order)} 동시에 원고`:''}에게 ${won(amount)}을 지급하라.`:'';
  const acts=other.map(r=>tell(c,null,r.order)).join(' ');
  const rest=amount<sp.cl.amount||R.some(r=>r.kind!=='상환'&&!on.includes(r));
  const order=money||acts?[money,acts,rest?'원고의 나머지 청구를 기각한다.':''].filter(Boolean).join(' '):'원고의 청구를 기각한다.';
  return {text:[amount>0?won(amount):'',...other.map(r=>tell(c,null,r.label))].filter(Boolean).join(' · ')||'청구 기각',order,
  score:sp.full?null:{what:'배상액',value:amount,lo:sp.ref.lo,hi:sp.ref.hi}}}
 const crimLabel={prison:'징역',suspend:'징역(집행유예)',fine:'벌금',life:'무기징역',death:'사형'}[v.type];
 const fineToo=(v.type==='prison'||v.type==='suspend'||v.type==='life')&&v.withFine&&sp.pen.both&&v.fine;
 let order,text,value;
 if(v.type==='death'){order='피고인을 사형에 처한다.';text='사형';value=Infinity}
 else if(v.type==='life'){order=`피고인을 무기징역${fineToo?` 및 벌금 ${won(v.fine)}`:''}에 처한다.`;text='무기징역';value=sp.ref.kind==='months'?sp.ch.max*12+12:Infinity}
 else if(v.type==='fine'){order=`피고인을 벌금 ${won(v.fine)}에 처한다.`;text=`벌금 ${won(v.fine)}`;value=sp.ref.kind==='fine'?v.fine:0}
 else{order=`피고인을 징역 ${ym(v.months)}${fineToo?` 및 벌금 ${won(v.fine)}`:''}에 처한다.${v.type==='suspend'?` 다만 이 판결 확정일부터 ${v.susp}년간 위 징역형의 집행을 유예한다.`:''}`;
  text=`징역 ${ym(v.months)}${v.type==='suspend'?`, 집행유예 ${v.susp}년`:''}${fineToo?`, 벌금 ${won(v.fine)}`:''}`;
  value=sp.ref.kind==='months'?(v.type==='suspend'?v.months*0.5:v.months):Infinity}
 if(fineToo&&v.type!=='death')text=text.includes('벌금')?text:text+`, 벌금 ${won(v.fine)}`;
 const lo=sp.ref.lo,hi=sp.ref.hi,f=v.factors||[];
 if(v.type!=='death'||true){const add=addonOrders(c,v);if(add.order){order+=' '+add.order;text+=add.text}}
 return {text,order,label:crimLabel,score:{what:'형량',value,lo,hi,mitig:f.filter(x=>CRIM_FACTORS.find(y=>y[0]===x)?.[2]<0).length,aggr:f.filter(x=>CRIM_FACTORS.find(y=>y[0]===x)?.[2]>0).length}};
}
const demandText=c=>{const d=curOf(c)?.demand;return d==null?'':typeof d==='object'?`벌금 ${won(d.fine)}`:`징역 ${ym(Math.round(d*12))}`};
function askVerdict(optionId){
 const x=current();if(!x||x.st.verdict)return;
 const {c,st}=x,t=ensure(c,st);
 if(t.daysDone<t.minDays){toast(`기일이 ${t.minDays-t.daysDone}번 더 필요해요.`);return}
 setOption(c,optionId);render();
}
/* v8.3: remedies and ancillary orders are judged too — what the record supports (fit per truth), what the law
 * expects with a conviction (expected), what was ordered without a basis */
function extraScore(c,t,v,dir,sp){
 const out=[],side=T.sideOf(dir),fits=x=>x.fit?pick(x.fit,t.truth)!==false:true;
 if(sp?.mode==='civil'&&side>0)for(const r of remediesOf(c)){const on=(v.remedies||[]).includes(r.id),f=fits(r),l=tell(c,t,r.label);
  if(on)out.push({key:'remedy:'+r.id,points:f?3:-4,text:f?`기록에 맞는 조치를 함께 명했음(${l})`:`기록에 근거가 없는 조치를 명했음(${l})`});
  else if(f&&r.fit)out.push({key:'remedy:'+r.id,points:-2,text:`필요한 조치를 빠뜨림(${l})`})}
 if(sp?.mode==='crim'&&side>0)for(const a of addonsOf(c)){if(a.notice||a.ok===false)continue;const on=v.addons?.[a.id]!=null,f=fits(a);
  if(on&&!a.fixed)out.push({key:'addon:'+a.id,points:f?1:-3,text:f?`함께 선고한 명령이 사건에 맞음(${a.label})`:`사건에 맞지 않는 명령을 붙였음(${a.label})`});
  else if(!on&&a.expected)out.push({key:'addon:'+a.id,points:-2,text:`유죄면 원칙적으로 함께 선고하는 명령을 빠뜨림(${a.label})`})}
 return out;
}
function confirmVerdict(){
 const x=current();if(!x||x.st.verdict)return;
 const {c,st}=x,t=ensure(c,st),v=vstate(c),opt=c.verdicts.find(o=>o.id===v.opt);
 if(!opt){toast('먼저 결론을 고르세요.');return}
 if(t.daysDone<t.minDays){toast(`기일이 ${t.minDays-t.daysDone}번 더 필요해요.`);return}
 const items=citables(c,t),cites=items.filter(i=>v.cites.includes(i.key));
 if(!cites.length){toast('판결 이유로 삼을 증거나 증언을 하나 이상 고르세요.');return}
 const dir=T.direction(opt,c.kind),sp=sentenceSpec(c,dir);
 const bad=legalProblems(c,v,sp);if(bad.length){toast(bad[0]);return}
 const sent=sentenceOf(c,sp,v);
 const fs=(v.factors||[]).map(f=>(sp?.mode==='civil'?CIVIL_FACTORS:CRIM_FACTORS).find(x=>x[0]===f)).filter(Boolean);
 const score=sent?.score?{...sent.score,mitig:fs.filter(f=>f[2]<0).length,aggr:fs.filter(f=>f[2]>0).length}:null;
 /* v10.9: a 석명 result rests on a record; citing both counts that record once */
 const scored=cites.filter(i=>!(i.kind==='writ'&&cites.some(x=>x.key===i.anchorKey)));
 const res=T.skill(t,{dir,criminal:isCriminal(c),cites:scored.map(i=>({label:i.label,side:i.side,illegal:i.illegal,weak:i.weak})),sentence:score,extra:extraScore(c,t,v,dir,sp)});
 const judgment=writeJudgment(c,t,opt,dir,cites,sp,sent,fs);
 /* what was actually ordered, as plain data: the people's lives follow it (npc_life_justice.applyVerdict) */
 const side=T.sideOf(dir);
 st.sentenced=sp?.mode==='crim'?{kind:'crim',side,type:v.type,months:v.type==='prison'||v.type==='suspend'?v.months:0,susp:v.type==='suspend'?v.susp:0,
   fine:v.type==='fine'||(v.withFine&&sp.pen.both)?v.fine||0:0,charge:sp.ch.name,addons:{...(v.addons||{})}}
  :sp?.mode==='civil'?{kind:'civil',side,amount:sp.full?sp.cl.amount:v.amount||0,claim:sp.cl.amount,remedies:[...(v.remedies||[])]}
  :{kind:isDecision(c)?'decision':isCriminal(c)?'crim':'civil',side,type:'none',amount:0};
 finish(c,st,t,opt,dir,res,judgment,sent?.text||null);
}
/* Record the verdict through the career pipeline (conclude) and run the press: shared by the scripted and match trials. */
function finish(c,st,t,opt,dir,res,judgment,sentText){
 st.phase=3;st.liveHearing=null;st.nextHearingWeek=null;st.hearingHistory??=[];
 while(st.hearingHistory.filter(h=>h.kind==='resumed').length<4)st.hearingHistory.push({kind:'resumed',week:S.week,v4:true});
 S.actions=0;
 const prevEval=StoryEngine.evaluate;
 StoryEngine.evaluate=()=>({score:res.score,why:judgment.order+' '+judgment.conclusion});
 try{conclude(opt.id)}finally{StoryEngine.evaluate=prevEval}
 if(!st.verdict){toast('선고를 기록하지 못했습니다. 다시 시도해 주세요.');console.warn('v5 verdict blocked',c.id);return}
 st.grade=res.score;ui.t4v=null;
 for(const x of afterLines(c,st))if(x.id&&typeof remember==='function')remember(x.id,'판결 뒤 삶',x.text,c.id);
 after(c,st,t,opt,dir,res,{judgment,sentence:sentText});if(!quick(t))window.VerdictAI?.judgment(c,t);   // the light trial rarely opens the written judgment: it is worded when somebody does (resultPanel)
}
/* The written judgment: what happened, what it rests on, each issue, and the sentence. Only cited material is quoted. */
/* an exhibit in the judgment: what it is, where it came from, then what it records (or what the court took from it) */
const isNoun=w=>{const ch=String(w||'').trim().slice(-1).charCodeAt(0)-0xAC00;return ch>=0&&ch<11172};
const cop=w=>w+(isNoun(w)&&(String(w).trim().slice(-1).charCodeAt(0)-0xAC00)%28?'이다':'다');
const howOf=i=>i.how?` 확보 경위 — ${String(i.how).trim()}${/[.。]$/.test(String(i.how).trim())?'':'.'}`:'';
function evLine(i){const txt=String(i.text||'').replace(/[.。]$/,'');
 if(i.from&&(i.says||i.part))return `${i.label}${P(String(i.label).replace(/\s*\([^)]*\)\s*$/,''),'은').slice(String(i.label).replace(/\s*\([^)]*\)\s*$/,'').length)} ${cop(i.from)}. ${i.part?`재판부는 이 가운데 "${txt}" 부분만 증거로 썼다`:'여기에는 '+txt}.${howOf(i)}`;
 return `${i.label}에 따르면 ${txt}${i.from?`(${i.from})`:''}.${howOf(i)}`}
function writeJudgment(c,t,opt,dir,cites,sp,sent,fs){
 const crim=isCriminal(c),side=T.sideOf(dir),who=crim?'피고인':'피고',accuser=crim?'검사':'원고';
 const line=i=>i.kind==='writ'?`재판장의 석명 요구에 ${P(i.who,'이')} 낸 설명은 ${qt(i.anchor,'과')} 맞지 않았다.`:i.kind==='evidence'?evLine(i):i.weak?(i.text?`${P(i.name,'은')} "${i.text}"라고 말했다. 다만 이 말에는 이의가 있어 다른 자료와 함께 보았다.`:`${i.label}이 기록에 남아 있다.`):`${P(i.name,'은')} "${i.text}"라고 진술했다.`;
 const dec=curOf(c)?.decision;
 const order=dec?tell(c,null,side>0?dec.yesOrder:dec.noOrder):side<=0?(crim?'피고인은 무죄.':'원고의 청구를 기각한다.'):(sent?.order||(crim?'피고인을 유죄로 인정한다.':'원고의 청구를 인용한다.'));
 const facts=side===1?[`재판부는 다음 사실을 인정한다.`,...cites.map(line)]:side===0.5?[`재판부는 ${accuser}의 주장 중 증명된 부분만 인정한다.`,...cites.map(line)]
  :[`재판부는 다음 이유로 ${crim?'공소사실':'원고의 청구'}을 인정하지 않는다.`,...cites.map(line)];
 const excluded=t.evidence.filter(e=>e.decision==='exclude').map(e=>`${e.title} — ${e.flawType==='illegal'?'위법하게 수집돼 증거로 쓸 수 없다':e.flawType!=='none'?'믿기 어려운 사정이 있어 판단에서 뺐다':'판단에 필요하지 않아 뺐다'}`);
 /* v8.6.5: each issue is judged on the grounds the judge cited for it; when none were cited, on the material the judge
  * chose to use on that issue (evidence kept, testimony heard) — so the reasoning matches what was picked in court */
 const pool=citables(c,t),defense=crim?'변호인':'피고';
 const say=i=>i.kind==='writ'?`${P(i.who,'의')} 석명 설명(${short(i.anchor,24)}과 어긋남)`:i.kind==='evidence'?`${i.label}(${short(String(i.text||'').replace(/[.。]$/,''),38)})`:`${P(i.name,'의')} 증언("${short(String(i.text||'').replace(/[.。]$/,''),34)}")`;
 const list=a=>a.map(say).join(', ');
 const issues=issuesOf(c).map(is=>{
  let mine=cites.filter(i=>i.issue===is.id);const own=mine.length>0;if(!own)mine=pool.filter(i=>i.issue===is.id&&!i.illegal);
  const pro=mine.filter(i=>i.side==='p'),con=mine.filter(i=>i.side==='d'),nn=mine.filter(i=>i.side!=='p'&&i.side!=='d');
  const lead=own?'':'판결 이유로 따로 고르지는 않았지만, 재판부가 증거로 쓴 자료를 보면 ';
  let txt;
  if(pro.length&&con.length)txt=`${lead}${accuser} 쪽에는 ${list(pro)}, ${defense} 쪽에는 ${list(con)} 자료가 있어 서로 엇갈렸다. ${side===0.5?'재판부는 양쪽 자료를 함께 보아 일부만 인정한다.':`재판부는 ${side>0?accuser:defense} 쪽 자료를 더 믿을 만하다고 보았다.`}`;
  else if(pro.length)txt=side>0?`${lead}${list(pro)}에 비추어 ${accuser}의 주장이 인정된다.`:`${lead}${list(pro)}만으로는 의심을 지우기에 부족하다.`;
  else if(con.length)txt=side>0?`${lead}${list(con)} 같은 자료가 있으나 결론을 바꿀 정도는 아니다.`:`${lead}${list(con)}에 비추어 ${accuser}의 주장을 그대로 믿기 어렵다.`;
  else if(nn.length)txt=`${lead}${list(nn)} 자료가 있으나, 어느 한쪽 주장을 뒷받침하지는 않는다.${side>0?'':` ${accuser}이(가) 이 점을 증명하지 못했다.`}`;
  else txt=side>0?'이 쟁점을 직접 다룬 자료는 법정에 나오지 않았으나, 다른 쟁점의 판단에 비추어 결론에 영향이 없다.':`${accuser}이(가) 이 점을 증명하지 못했다. ${tell(c,t,is.open)}`;
  return {title:is.title,text:txt};
 });
 let conclusion,sentencing=[];
 if(sp?.mode==='crim'&&sent){
  const ref=sp.ref.kind==='fine'?`벌금 ${won(sp.ref.lo)}~${won(sp.ref.hi)}`:`징역 ${sp.ref.lo?ym(sp.ref.lo)+'~':''}${ym(sp.ref.hi)}${sp.ref.lo?'':' 이하'}${sp.ref.label?` (양형기준 · ${sp.ref.label})`:''}`;
  const that=x=>x.endsWith('이다')?x.slice(0,-2)+'이라는':x+'는';const mit=fs.filter(f=>f[2]<0).map(f=>that(f[1])),agg=fs.filter(f=>f[2]>0).map(f=>that(f[1]));
  sentencing=[`${sp.ch.name}(${sp.ch.law})의 법정형은 ${lawText(sp)}이다.`,
   `${accuser}는 ${demandText(c)}을 구형했고, 구형을 기준으로 본 참고 범위는 ${ref}이다.`,
   mit.length?`유리한 사정으로 ${mit.join(', ')} 점을 고려했다.`:'',
   agg.length?`불리한 사정으로 ${agg.join(', ')} 점을 고려했다.`:'',
   !mit.length&&!agg.length?'양형에서 따로 고려한 유리하거나 불리한 사정은 고르지 않았다.':''].filter(Boolean);
  conclusion=`이상의 사정을 종합해 ${sent.text}을 선고한다.`;
 }else if(sp?.mode==='civil'&&sent){
  const ps=fs.map(f=>f[1]);
  sentencing=[`원고는 ${won(sp.cl.amount)}(${tell(c,t,sp.cl.what)})을 청구했다.`,
   ...(sp.full?[]:[`입증된 손해의 범위는 대략 ${won(sp.ref.lo)}~${won(sp.ref.hi)}으로 보인다.`,
    ps.length?`${ps.map(x=>x.endsWith('이다')?x.slice(0,-2)+'이라는':x+'는').join(', ')} 점을 고려했다.`:''])].filter(Boolean);
  conclusion=sp.full?'재판부는 청구를 모두 받아들인다.':`이상의 사정을 종합해 ${sent.text}을 인정한다.`;
 }else conclusion=side<=0?`${accuser}의 주장은 합리적인 의심 없이 증명되지 않았다. 그러므로 주문과 같이 판결한다.`:'그러므로 주문과 같이 판결한다.';
 /* v11.1: the part of the judgment that tells the story — who the parties are, what each side claimed, what nobody disputes —
  * and what the court did not rely on, so the judgment reads like one a judge wrote and not only a list of exhibits */
 const cur=curOf(c),F=window.VerdictMatchPlay?.factsOf?.(c);
 const claimLine=(x,who)=>{const q=tell(c,t,x);return /^(검찰|검사|변호인|원고|피고|신청인|피신청인)/.test(q)?q:`${who} 주장 — ${q}`};
 const overview=[cur?.summary?tell(c,t,cur.summary):'',...(cur?.claims||[]).slice(0,2).map((x,k)=>claimLine(x,k?defense:accuser))].filter(Boolean);
 const undisputed=F?[...(F.timeline||[]).map(e=>`${e.at} ${tell(c,t,e.what)}`),...(F.facts||[]).map(x=>tell(c,t,x))]:[];
 const unused=pool.filter(i=>!i.illegal&&!cites.some(x=>x.key===i.key)).slice(0,4).map(i=>i.label);
 const notice=crim&&!c.appeal?'이 판결에 불복하는 사람은 선고일부터 7일 안에 항소할 수 있다.':'';
 return {order,facts,excluded,issues,conclusion,overview,undisputed,sentencing,unused,notice};
}

function after(c,st,t,opt,dir,res,extra={}){
 const side=T.sideOf(dir),match=T.opinionMatch(t.media.O,dir),ev=T.evaluate(res.score,match,t,dir,t.seed);
 const d=desk(),heat=t.media.H,count=heat>=70?2:1;
 const pool=[...REPORTERS].sort((a,b)=>T.hash(c.id+a.id)-T.hash(c.id+b.id));
 if(c.importance>=4&&!pool.slice(0,count).some(r=>r.style==='law')){const i=pool.findIndex(r=>r.style==='law');pool.unshift(pool.splice(i,1)[0])}
 const headlines=pool.slice(0,count).map(r=>{
  const filtered=t.evidence.some(e=>e.publicFlaw);const key=side===1?'1':side===-1?(filtered&&HEAD[r.style]['-1f']?'-1f':'-1'):'0.5',lines=HEAD[r.style][key]||HEAD[r.style]['1'];
  const mood=d.reporters[r.id];
  const delta=r.style==='victim'?(side===1?6:-6):r.style==='law'?(res.score>=70?6:-4):r.style==='tabloid'?3:r.style==='probe'?(side===-1&&T.gauge(t).D>=35?5:-2):(match>=40&&match<=60?3:0);
  mood.mood=T.clamp(mood.mood+delta);
  const text=T.pick(lines,c.id+r.id).replace('{c}',shortName(c));
  return {reporter:r.id,name:reporterName(r),outlet:r.outlet,label:r.label,text,mood:mood.mood};
 });
 // Media desk: fixed facts → anomalies → column / court beat / community, with running narratives.
 const MD=window.VerdictMediaDesk;let deskOut=null;
 if(MD){
  const g=T.gauge(t),oppNpc=NPC[t.opponent];
  deskOut=MD.react({caseId:c.id,caseName:c.name,category:c.tag+' '+(c.contentPack?.category||''),verdictLabel:plainLabel(opt),side,
   P:g.P,D:g.D,skill:res.score,match,H:t.media.H,O:t.media.O,S:t.media.S,importance:c.importance,daysDone:t.daysDone,minDays:t.minDays,
   illegalOut:t.evidence.some(e=>e.flawType==='illegal'&&e.decision==='exclude'),flip:t.witnesses.some(w=>w.flipped),twist:t.log.some(l=>l.kind==='반전'),
   judgeName:S.name||'재판장',opponent:{id:t.opponent||'none',name:oppNpc?.name||'상대',style:t.style,styleLabel:T.LABEL.style[t.style]},
   evidence:t.evidence.map(e=>({decision:e.decision,revealed:e.revealed,flawType:e.flawType}))},d.media);
  d.media=deskOut.state;
 }
 const sns=deskOut?deskOut.community.comments:[];
 const opp=NPC[t.opponent];
 if(opp){opp.vsJudge??={win:0,lose:0};if(side===-1)opp.vsJudge.win++;else if(side===1)opp.vsJudge.lose++}
 t.final={option:opt.id,label:opt.label,dir,reasons:[],judgment:extra.judgment||null,sentence:extra.sentence||null,skill:res.score,items:res.items,match,review:ev.review,evaluators:ev.scores,
  reviewAt:now()+REVIEW_AFTER,reviewShown:false,headlines,sns,desk:deskOut&&{summary:deskOut.summary,anomalies:deskOut.anomalies,column:deskOut.column,beat:deskOut.beat,community:{mode:deskOut.community.mode,label:deskOut.community.label},narratives:deskOut.narratives},proof:T.gauge(t),media:{...t.media},at:now()};
 window.VerdictV6?.onVerdict?.(c,t);
 t.final.run=window.VerdictRun?.onVerdict?.(c,t,dir,res.score)||null;
 t.revealAt=now()+T.between(REVEAL_MIN_DAYS,REVEAL_MAX_DAYS,t.seed+':reveal')*DAY;
 const curE=curOf(c);
 if(curE?.endings){const ek=endingKey(c,dir);t.final.ending=tell(c,t,curE.endings[ek]||'');}
 st.trialReview={skill:res.score,review:ev.review,proof:t.final.proof.P,doubt:t.final.proof.D,publicOpinion:{...t.media}};
 save();render();
 modal('선고 완료',`${juice('verdict')}<div class="verdict-banner"><img class="t4-gavel" width="600" height="225" src="./art/banner-gavel.jpg" alt="" loading="lazy"><span aria-hidden="true">선고</span></div><p><b>${esc(plainLabel(opt))}</b></p>
  ${extra.judgment?`<p class="t4-order"><b>주문</b> ${esc(extra.judgment.order)}</p>`:''}
  ${(()=>{const a=window.VerdictWorld?.press?.(c).find(v=>v.key==='verdict');return a?`<h4>방금 올라온 기사</h4>${pressLine(a)}`:''})()}
  `,
  `<div class="t4-stack">${t.final.run?`<button class="btn primary full" data-action="truthOpen" data-id="${esc(c.id)}">그날 실제로 있었던 일 ▶</button>`:''}${window.VerdictPlayLoop?.shareButton?.(c)||''}<button class="btn outline full" data-action="dismiss">확인</button></div>`);
}

/* ---------- time-based events ---------- */
function nickname(){
 const d=desk(),list=d.reviews;if(list.length<3)return;
 const acquit=list.filter(x=>x.side===-1).length/list.length,convict=list.filter(x=>x.side===1).length/list.length;
 const against=list.filter(x=>x.match<40).length/list.length,skill=list.reduce((a,x)=>a+x.skill,0)/list.length;
 const name=skill>=78?'원칙의 판사':against>=0.5?'여론에 흔들리지 않는 판사':acquit>=0.6?'의심의 재판장':convict>=0.7?'철벽 판사':'균형의 재판장';
 if(d.nickname!==name){d.nickname=name;news(`법조계가 부르는 이름 · "${name}"`,`${S.name||'재판장'} 판사의 판결 경향을 두고 언론이 붙인 별명이다.`,'법조일보')}
}
function tick(){
 if(!S?.name)return false;
 let changed=false;const t0=now();
 for(const c of CASES){
  const st=S.cases[c.id],t=st?.trial4;if(!t||!st.verdict||!t.final)continue;
  if(!t.final.reviewShown&&t0>=t.final.reviewAt){
   t.final.reviewShown=true;changed=true;
   const d=desk();d.reviews.push({caseId:c.id,skill:t.final.skill,review:t.final.review,match:t.final.match,side:T.sideOf(t.final.dir)});d.reviews=d.reviews.slice(-60);
   news(`판결 기록 검토 · ${shortName(c)}`,`법조계는 해당 판결의 논증과 증거 검토 과정을 살펴보고 있다. 개별 평가 점수는 공개하지 않고 정기 법관 평가에 누적한다.`,'법조일보');
   nickname();
  }
  if(!t.truthShown&&t.revealAt&&t0>=t.revealAt&&(window.VerdictV6?.yearsSince?.(t)??9)>=1){
   t.truthShown=true;changed=true;
   const crim=isCriminal(c),cur=curOf(c);
   const fact=cur?.truth?.[t.truth]?tell(c,t,cur.truth[t.truth]).replace(/[.。]$/,''):t.truth==='did'?(crim?'당시 피고인의 행위가 실제로 있었던 것으로 확인됐다':'당시 청구의 핵심 사실이 실제로 있었던 것으로 확인됐다')
    :t.truth==='didnt'?(crim?'당시 혐의가 사실이 아니었던 것으로 드러났다':'당시 주장된 사실이 없었던 것으로 드러났다')
    :'당시 알려지지 않았던 사정이 새로 확인됐다';
   window.VerdictV6?.tellTruth?.(c,t,fact);
   news(`과거 사건 재조명 · ${shortName(c)}`,`후속 취재에서 ${fact}. 당시 판결은 "${t.final.label}", 여론 방향은 ${t.final.media.O}점이었다. 판결은 그대로 확정되어 있다.`,'탐사저널K');
  }
 }
 if(changed)save();
 return changed;
}

/* ---------- views ---------- */
const byWord={검찰:'검찰 제출',변호인:'변호인 제출',원고:'원고 제출',피고:'피고 제출'};
function evKind(e,d){const x=`${e.title||''} ${d?.kind||''}`;
 return /영상|CCTV|블랙박스|촬영|사진/i.test(x)?'cctv':/문자|메신저|통화|휴대|SNS|카톡|메시지|녹음|포렌식|로그|앱/.test(x)?'phone':/계약|약정|차용|합의|영수|송금|거래|계좌|장부|입금|청구|세금/.test(x)?'contract':/감정|압수|증거물|시료|흉기|현장|물품|보관|DNA|혈액|부검/.test(x)?'box':'docs'}
function evidenceCard(e,t,locked,c){
 const d=evDetail(c,e),dis=locked?'disabled':'';
 const opt=(v,l)=>`<button class="t4-chip ${e.decision===v?'on':''}" data-action="t4" data-kind="decide" data-id="${esc(e.id)}" data-choice="${v}" ${dis||e.decision===v?'disabled':''}>${l}</button>`;
 const iss=issuesOf(c).find(i=>i.id===d?.issue);
 const docked=!locked&&sessionOpen(t);
 return `<article class="t4-card t4-ev${docked?' t4-ev-docked':''}"><header><img class="t4-evthumb" src="./art/ev-${evKind(e,d)}.jpg" alt="" width="56" height="35" loading="lazy"><b>${esc(e.title)}</b>${e.late||e.filedEvent?'<span class="t4-tag new">새로 제출됨</span>':''}</header>
 ${d&&(!window.VerdictVisuals||!d.excerpt)?`<p class="t4-meta">${esc(d.kind||'')} · ${esc(byWord[d.by]||d.by||'')} · ${esc(tell(c,t,d.when||''))}</p>`:''}
 ${e.scope?`<p class="t4-shows">${esc(e.scope)}</p>`:''}
 ${d?.excerpt?(window.VerdictVisuals?.evidence(e,d,tell(c,t,d.excerpt),tell(c,t,d.when||''))||`<blockquote class="t4-excerpt">${esc(tell(c,t,d.excerpt))}</blockquote>`):''}
 <div class="t4-row t4-choose"><span>이 증거를${e.decision?' ✔':''}</span>${opt('use','쓴다')}${opt('conditional','조건 붙여 쓴다')}${opt('exclude','뺀다')}</div>${condBox(c,t,e,locked)}
 ${d?.how||e.note||iss?`<details class="t4-more t4-src"><summary>출처와 한계 · ${d?.how?'확보 경위':'한계'}</summary>${d?.how?`<p class="small"><b>확보 경위</b> ${esc(tell(c,t,d.how))}</p>`:''}${e.note?`<p class="small"><b>한계</b> ${esc(e.note)}</p>`:''}${iss?`<p class="t4-issue-tag">쟁점 · ${esc(iss.title)}</p>`:''}</details>`:''}
 ${compareBox(c,t,e)}
 ${window.VerdictV6?.benchAdvice?.(c,t,e)||''}</article>`;
}
const warnRow=l=>/거부|실패|없음|중단|안 됨|미입금|빠짐|빠졌|불일치|체납|연체|미지급|못/.test(l);
/* v8.6: the record the bench note points at, line by line beside this one */
function compareBox(c,t,e){
 const l=condLink(c,t,e);if(!l||l.kind!=='e')return '';
 const x=t.evidence.find(v=>v.id===l.id),a=evRows(c,t,e),b=x?evRows(c,t,x):[];if(!a.length||!b.length)return '';
 const used=e.decision==='conditional'&&e.cond?.rows,n=Math.max(a.length,b.length);
 const cell=(v,on=true)=>v==null?'<td class="nil">—</td>':`<td class="${warnRow(v)?'warn':''} ${on?'':'off'}">${esc(v)}</td>`;
 return `<details class="t4-compare" ${e.decision==='conditional'?'open':''}><summary>📊 ${esc(P(x.title,'과'))} 나란히 보기</summary>
 <table><thead><tr><th>${esc(e.title)}</th><th>${esc(x.title)}</th></tr></thead><tbody>${Array.from({length:n},(_,i)=>`<tr>${cell(a[i],!used||used.includes(i))}${cell(b[i])}</tr>`).join('')}</tbody></table>
 <small>같은 줄끼리 같은 기간·같은 항목인지 맞춰 보세요.</small></details>`;
}
/* v8.6: conditional adoption — pick the lines to use and the condition, then see whether it has been met */
function condBox(c,t,e,locked){
 if(e.decision!=='conditional')return '';
 const k=condOf(c,t,e),rows=evRows(c,t,e),dis=locked?'disabled':'',on=i=>!k.rows||k.rows.includes(i);
 if(rows.length<=1)return `<div class="t4-cond"><p class="t4-cond-h">조건 붙여 쓰기</p><p class="t4-cond-sub">이 자료는 나눌 부분이 없어요. 전부 쓰되, '쓴다'보다 가볍게 판단에 넣어요.</p></div>`;
 return `<div class="t4-cond"><p class="t4-cond-h">조건 붙여 쓰기 · 증거로 쓸 부분만 고르세요</p>
 <p class="t4-cond-sub">쓸 부분 <small>${k.rows?`${rows.length}줄 중 ${k.rows.length}줄`:'아직 전부 · 뺄 줄을 누르세요'}</small></p><ul class="t4-cond-rows">${rows.map((r,i)=>`<li><button class="t4-crow ${on(i)?'on':''} ${warnRow(r)?'warn':''}" data-action="t4" data-kind="cond" data-id="${esc(e.id)}" data-choice="row:${i}" ${dis}><span>${on(i)?'☑':'☐'}</span>${esc(r)}</button></li>`).join('')}</ul>
 <p class="t4-cond-st ${k.rows?'ok':'wait'}">${k.rows?'고른 줄만 판단과 판결문에 들어가요. 뺀 줄은 쓰지 않아요.':'줄을 빼지 않으면 자료 전체를 가볍게 판단에 넣어요.'}</p></div>`;
}
/* v14.0 '눈치': who in this trial is hiding something (one of them, then all of them) — never what, or which way */
function sensed(t,i){if((t.read||[]).includes(i)&&!t.witnesses[i].owned)return true;const n=t.final?0:window.VerdictRun?.power?.('ear')||0;if(!n)return false;
 const L=t.witnesses.map((w,k)=>({w,k})).filter(x=>['protect','fear','flip'].includes(x.w.attitude)&&!x.w.owned&&!x.w.flipped).map(x=>x.k);return (n>1?L:L.slice(0,1)).includes(i)}
/* '기록 감각': the one paper worth asking for (it exists, and nobody has it yet) */
function worthAsking(c,t,o){return !!window.VerdictRun?.power?.('paper')&&exists(c,t,o)}
function exists(c,t,o){if(!o.follow)return false;const f=(curOf(c)?.followUps||[]).find(x=>x.id===o.follow);
 return !!f?.evidence&&pick(f.have,t.truth)!==false&&!(f.result&&['none','declined'].includes(pick(f.result,t.truth)))}
const worthMark=(c,t,o)=>availableOrders(c,t).find(x=>worthAsking(c,t,x))?.key===o.key?'<i class="cr-worth">꼭 봐야 할 자료 같아요</i>':'';
function witnessCard(w,t,locked,c){
 const i=t.witnesses.indexOf(w),p=NPC[w.id],qs=questionsOf(c,t,i),asked=w.askedIds||[],blocked=w.blocked||[];
 const priorWitness=t.participantMemory?.witnesses?.[i];
 const heard=asked.map(id=>{const q=qById(c,t,i,id);if(!q)return '';const a={text:shownAnswer(c,t,i,q)};
  const back=t.heard.find(h=>h.w===i&&h.q===id)?.struck;
  return `<div class="t4-qa ${back?'struck':''}"><p class="q">문. ${esc(tell(c,t,q.q))}</p><p class="a">답. "${esc(a.text)}"</p>${back?'<small>⤺ 나중에 거둬들인 말</small>':''}</div>`}).join('');
 const left=qs.filter(q=>!asked.includes(q.id)&&!blocked.includes(q.id));
 const can=!locked&&t.qLeft>0;
 const objs=(w.objections||[]).map(o=>`<div class="t4-qa ${o.kept?'':'struck'}"><p class="q">✋ 이의 (${esc(o.kind)}) · 문. ${esc(o.ask)}</p>${o.answer?`<p class="a">답. "${esc(o.answer)}"</p>`:''}<small>${!o.answer?'이의를 받아들여 답을 듣기 전에 거둔 질문':o.kept?'이의를 받아들이지 않아 기록에 남은 말 · 믿을 만한 정도는 낮아요':'이의를 받아들여 판단에서 뺀 말'}</small></div>`).join('');
 const extra=objs+t.heard.filter(h=>h.w===i&&h.text).map(h=>`<div class="t4-qa v6"><p class="q">${String(h.q).startsWith('face:')?'⚖ 대질':`📁 ${esc(shownTitle(t,h)?P(shownTitle(t,h),'을')+' 보여 줌':'증거를 보여 줌')}`}</p><p class="a">"${esc(h.text)}"</p><small>${esc(h.label||'')}</small></div>`).join('');
 const cf=locked?[]:conflicts(c,t,i);
 const confrontBox=cf.length?`<div class="t4-confront"><p class="t4-ask-head">⚠ 이 증인의 말과 어긋나는 증거 <small>· 보여 주며 물으면 신문 1번</small></p>${cf.map(e=>`<button class="t4-q cf" data-action="t4" data-kind="confront" data-id="${i}" data-choice="${esc(e.id)}" ${can?'':'disabled'}>📁 ${esc(P(e.title,'을'))} 보여 주며 묻기</button>`).join('')}</div>`:'';
 return `<article class="t4-card">${window.VerdictVisuals?.witness(w,p,asked.length)||`<header><button class="t4-name" data-action="npc" data-id="${esc(w.id)}">👤 ${esc(p?.name||'증인')}</button><span class="t4-tag">${esc(w.role)}</span></header>`}
 ${priorWitness&&!asked.length?`<p class="t4-return-line">${esc(window.VerdictCourtMemory?.participationLine(priorWitness)||'')}</p>`:''}
 ${w.story||w.interest?`<details class="t4-more t4-who"><summary>이 증인은 누구?</summary>${w.story?`<p class="t4-story">${esc(w.story)}</p>`:''}${w.interest?`<p class="small muted">이해관계 · ${esc(w.interest)}</p>`:''}</details>`:''}
 ${sensed(t,i)?'<p class="cr-sense">말하지 않은 게 있는 눈치예요.</p>':''}${heard||'<p class="muted small">아직 묻지 않았습니다.</p>'}${extra}${confrontBox}
 ${left.length?`<p class="t4-ask-head">물어볼 질문 ${locked?'':`· 오늘 남은 신문 ${t.qLeft}/${t.qpd||QPD}`}</p>${left.map(q=>`<button class="t4-q" data-action="t4" data-kind="ask" data-id="${i}" data-choice="${esc(q.id)}" ${can?'':'disabled'}><svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3h14v11H9l-5 3v-3H3zM6 7h8M6 10h5"/></svg> ${esc(tell(c,t,q.q))}${q.ordered?' <i>다시 부른 질문</i>':q.hidden?' <i>새 질문</i>':''}</button>`).join('')}`:'<p class="muted small">이 증인에게 물을 질문을 모두 물었습니다.</p>'}
 ${blocked.length?`<p class="muted small">이의가 받아들여져 할 수 없는 질문 ${blocked.length}개</p>`:''}</article>`;
}
function cardBlock(card,t,c){
 const x=cardText(card,t,c);
 const exchangeKey=c.id+':'+card.id+':'+x.reason+':'+x.opinion;
 const exchange=t.aiExchange?.[card.id]?.source===exchangeKey?t.aiExchange[card.id]:null;
 if(card.type==='media')return `<div class="t4-event media"><b>📣 ${esc(x.title)}</b><p>${esc(x.body)}</p></div>`;
 const done=card.choice;
 const rulingReply=card.type==='objection'&&done?window.VerdictCourtMemory?.rulingReaction(t.opponentMemory,done):'';
 return `<div class="t4-event ${done?'done':''}"><b>${card.type==='objection'?'✋':'⏳'} ${esc(x.title)}</b><p>${esc(x.body)}</p>
 ${x.target?`<p class="small"><b>대상</b> ${esc(x.target)}</p><blockquote class="t4-excerpt">${x.ask?`${x.prevQ?`<span class="t4-obj-line"><b>앞 질문</b> ${esc(x.askBy)}: "${esc(x.prevQ)}"</span><span class="t4-obj-line"><b>앞 답변</b> ${esc(x.wn)}: "${esc(x.prevA)}"</span>`:''}<span class="t4-obj-line"><b>${x.prevQ?'덧붙인 질문':'질문'}</b> ${esc(x.askBy)}: "${esc(x.ask)}"</span>${x.answer?`<span class="t4-obj-line"><b>답변</b> ${esc(x.wn)}: "${esc(x.answer)}"</span>`:`<span class="t4-obj-line muted small">${card.live?(card.choice==='accept'?'이의를 받아들여 증인은 답하지 않았습니다.':'증인이 답하기 전에 이의가 나왔습니다.'):'증인이 답하기 전에 이의가 나왔습니다. 받아들이지 않으면 증인 탭에서 이 질문을 할 수 있어요.'}</span>`}`:esc(x.quote)}</blockquote>`:''}
 <p class="small"><b>신청 이유</b> ${esc(exchange?.openingA||x.reason)}</p>${x.opinion?`<p class="small"><b>상대방 의견</b> ${esc(exchange?.openingB||x.opinion)}</p>`:''}
 ${x.reason&&x.opinion&&!exchange&&!done&&window.VerdictAI?.on?`<div class="t4-row"><button class="btn outline mini" data-action="t4exchange" data-id="${esc(card.id)}">양측 말 더 듣기</button></div>`:''}
 ${done?`<p class="small">→ ${esc(done==='accept'?x.choices[0]:x.choices[1])}</p>${rulingReply?`<p class="t4-counsel-reply"><b>${esc(NPC[t.opponent]?.name||'변호인')}</b> “${esc(rulingReply)}”</p>`:''}`:`<div class="t4-stack"><button class="btn mini primary" data-action="t4" data-kind="card" data-id="${esc(card.id)}" data-choice="accept">${esc(x.choices[0])}</button><button class="btn mini outline" data-action="t4" data-kind="card" data-id="${esc(card.id)}" data-choice="reject">${esc(x.choices[1])}</button></div>`}</div>`;
}
/* Where the case stands, issue by issue, from what has been shown in court so far. Nothing hidden is used.
 * Each issue reads like a judge's note: the question, then what supports each side (evidence first, then testimony),
 * what makes it harder to decide, where two witnesses contradict each other, and what is still unchecked. */
function issueFacts(c,t,is){
 const items=[];
 for(const e of t.evidence){const d=evDetail(c,e);if(d?.issue!==is.id||!(e.decision==='use'||e.decision==='conditional'))continue;
  if(e.decision!=='conditional'){items.push({kind:'증거',side:d.side||'n',who:e.title,text:e.scope||''});continue}
  const k=condOf(c,t,e),all=evRows(c,t,e).length;
  items.push({kind:'증거',side:d.side||'n',who:e.title,text:k.rows?condUsed(c,t,e).join(' · '):e.scope||'',
   note:k.rows?`조건부 · ${all}줄 중 ${k.rows.length}줄만 씀`:'조건부 · 전체를 가볍게 씀'})}
 for(const h of t.heard){if(h.issue!==is.id||h.struck||h.tainted)continue;
  if(h.text){const ev=shownTitle(t,h);items.push({kind:h.w==='party'?'진술':'증언',side:h.side||'n',who:wName(t,h.w),w:h.w,text:`"${h.text}"`,note:[h.label,ev?`${ev} 제시 뒤`:''].filter(Boolean).join(' · '),day:h.day});continue}
  const q=qById(c,t,h.w,h.q);if(!q)continue;
  items.push({kind:'증언',side:h.side||'n',who:wName(t,h.w),w:h.w,text:`"${shownAnswer(c,t,h.w,q)}"`,day:h.day})}
 return items;
}
function issueStatus(c,t,is){
 const f=issueFacts(c,t,is),p=f.filter(x=>x.side==='p').length,d=f.filter(x=>x.side==='d').length;
 const wp=f.filter(x=>x.kind==='증언'&&x.side==='p'),wd=f.filter(x=>x.kind==='증언'&&x.side==='d');
 let clash=null;for(const x of wp){const y=wd.find(v=>v.w!==x.w);if(y){clash={a:x.who,b:y.who,at:x.text,bt:y.text};break}}
 /* v8.6.4: one witness on both sides is only a changed story when that witness has actually flipped */
 const self=clash?null:(wp.find(x=>wd.some(y=>y.w===x.w)&&t.witnesses[x.w]?.flipped)?.who||null);
 const undecided=t.evidence.filter(e=>!e.decision&&evDetail(c,e)?.issue===is.id).length;
 const unasked=t.witnesses.reduce((n,w,i)=>n+questionsOf(c,t,i).filter(q=>q.issue===is.id&&!(w.askedIds||[]).includes(q.id)&&!(w.blocked||[]).includes(q.id)).length,0);
 const lean=!f.length?'open':clash||(p&&d)?'clash':p?'p':d?'d':'some';
 return {f,p,d,clash,self,undecided,unasked,lean};
}
function faceList(c,t,locked){
 if(locked)return '';const can=issuesOf(c).filter(is=>!(t.faced||[]).includes(is.id)&&clashPair(t,is.id));
 return can.length?`<div class="t4-face">${can.map(is=>{const [a,b]=clashPair(t,is.id);return `<button class="t4-q face" data-action="t4" data-kind="face" data-id="${esc(is.id)}" ${t.qLeft>=2?'':'disabled'}>⚖ 대질 신문 · ${esc(wName(t,a))} ↔ ${esc(wName(t,b))}<small>'${esc(is.title)}'에서 서로 반대쪽을 말해요 · 신문 2번</small></button>`}).join('')}</div>`:'';
}
/* v11: 핵심 쟁점 메모 — the issues in one glance, each in one of four plain states, from what is in the record only:
 * no hidden truth, no direction (which side), nothing a disputed testimony settles. Folded, on the case page. */
function issueMemo(c,t,flat){
 const F=window.VerdictMatchPlay?.factsOf?.(c),rows=[],av=canOrder(c,t)?availableOrders(c,t):[];
 const fact=F?.facts?.[0]||F?.timeline?.[0]?.what;if(fact)rows.push(['ok','기록으로 확인되는 사실',tell(c,t,fact)]);
 for(const is of issuesOf(c).slice(0,3)){const s=issueStatus(c,t,is),more=s.undecided||s.unasked||av.some(o=>o.issue===is.id);
  rows.push(s.lean==='clash'?['clash','진술·증거가 엇갈림',is.title]:s.lean==='open'?(more?['need','추가 자료가 필요함',is.title]:['open','아직 확인되지 않음',is.title]):more?['need','추가 자료가 필요함',is.title]:['ok','기록에 근거가 있음',is.title])}
 if(!rows.length)return '';
 const nIss=rows.filter(r=>r[0]!=='ok'||r[1]!=='기록으로 확인되는 사실').length,nClash=rows.filter(r=>r[0]==='clash').length,nNeed=rows.filter(r=>r[0]==='need').length;
 if(flat)return `<div class="t4-memo flat"><h4>핵심 쟁점 ${issuesOf(c).slice(0,3).length}개${nClash?` · 엇갈림 ${nClash}`:''}${nNeed?` · 자료 필요 ${nNeed}`:''}</h4><ol>${rows.map(([k,label,text])=>`<li class="${k}"><b>${esc(text)}</b><span>${label}</span></li>`).join('')}</ol></div>`;
 return `<details class="t4-memo"><summary>📌 핵심 쟁점 ${issuesOf(c).slice(0,3).length}개${nClash?` · 엇갈림 ${nClash}`:''}${nNeed?` · 자료 필요 ${nNeed}`:''}</summary><ol>${rows.map(([k,label,text])=>`<li class="${k}"><b>${esc(text)}</b><span>${label}</span></li>`).join('')}</ol><small class="muted">법정에 나온 기록만으로 정리했어요. 어느 쪽이 맞는지는 판결에서 정해요.</small></details>`;
}
function issueView(c,t,brief){
 const issues=issuesOf(c);if(!issues.length)return '';
 const P_=sideWord(c,'p')==='검사'?'검찰':'원고',D_=sideWord(c,'p')==='검사'?'변호인':'피고';
 const LEAN={open:'아직 근거 없음',clash:'양쪽 근거가 맞섬',p:`${P_} 쪽 근거만 있음`,d:`${D_} 쪽 근거만 있음`,some:'참고 사실만 있음'};
 if(brief)return `<div class="t4-iss-brief">${issues.map(is=>{const s=issueStatus(c,t,is);
  return `<button class="t4-ib ${s.lean}" data-action="t4tab" data-tab="verdict"><b>${esc(is.title)}</b><span><i class="p">${P_} ${s.p}</i><i class="d">${D_} ${s.d}</i>${s.clash?'<i class="x">⚠ 반대쪽 증언</i>':s.self?'<i class="x">⚠ 말 바뀜</i>':''}</span></button>`}).join('')}</div>`;
 const li=x=>`<li><span class="k ${x.kind==='증거'?'ev':'wt'}">${x.kind}</span><b>${esc(x.who)}</b> ${esc(x.text)}${x.note?`<small>${esc(x.note)}</small>`:''}</li>`;
 const group=(cls,label,list)=>list.length?`<div class="t4-side ${cls}"><p>${label}</p><ul>${list.sort((a,b)=>(a.kind==='증거'?0:1)-(b.kind==='증거'?0:1)).map(li).join('')}</ul></div>`:'';
 return `<div class="t4-issues">${issues.map((is,n)=>{const s=issueStatus(c,t,is),f=s.f;
  const todo=[s.undecided?`정하지 않은 증거 ${s.undecided}건`:'',s.unasked?`묻지 않은 질문 ${s.unasked}개`:''].filter(Boolean).join(' · ');
  return `<div class="t4-issue ${s.lean}"><div class="t4-ih"><span class="n">쟁점 ${n+1}</span><b>${esc(is.title)}</b><em>${LEAN[s.lean]}</em></div>
  ${f.length?group('p',`${P_} 주장을 뒷받침`,f.filter(x=>x.side==='p'))+group('d',`${D_} 주장을 뒷받침`,f.filter(x=>x.side==='d'))+group('m','판단을 어렵게 하는 사정',f.filter(x=>x.side==='m'))+group('n','양쪽 모두 다투지 않는 사실',f.filter(x=>x.side==='n'))
   :`<p class="t4-open">${esc(tell(c,t,is.open))}</p>`}
  ${s.clash?`<p class="t4-clash">⚠ ${esc(s.clash.a)}의 말은 ${P_} 쪽, ${esc(s.clash.b)}의 말은 ${D_} 쪽을 가리켜요.<small>${esc(s.clash.a)} ${esc(short(s.clash.at,46))} · ${esc(s.clash.b)} ${esc(short(s.clash.bt,46))}</small> ${(t.faced||[]).includes(is.id)?'대질 신문을 마쳤어요.':sessionOpen(t)&&!waiting(t)&&!S.cases[c.id]?.verdict?'증인 탭에서 두 사람을 대질 신문할 수 있어요.':'누구 말을 믿을지가 이 쟁점의 열쇠예요.'}</p>`:s.self?`<p class="t4-clash">⚠ ${esc(s.self)}의 말이 중간에 바뀌었어요. 처음 말과 바뀐 말 중 어느 쪽이 맞는지가 이 쟁점의 열쇠예요.</p>`:''}
  ${(()=>{const back=t.heard.filter(h=>h.issue===is.id&&h.struck&&!h.tainted).length;return back?`<p class="t4-gap">⤺ 증인이 스스로 거둬들인 말 ${back}개는 판단에서 뺐어요.</p>`:''})()}
  ${todo?`<p class="t4-gap">아직 확인할 것 · ${esc(todo)}</p>`:''}</div>`}).join('')}</div>`;
}
const HELP=`<details class="t4-help"><summary>❔ 재판은 이렇게 진행돼요</summary><ol><li><b>증거</b> 탭에서 원문과 확보 경위를 읽고 <b>쓸지, 조건 붙여 쓸지, 뺄지</b> 정하세요. 불법으로 얻은 증거는 쓸 수 없어요.</li><li><b>증인</b> 탭에서 질문을 고르세요. 한 기일에 ${QPD}번까지 물을 수 있고, 답에 따라 새 질문이 열려요. 묻지 않은 질문의 답은 판결 전까지 모를 수 있어요.</li><li>기일 중 검사·변호인이 추가 증거를 제출할 수 있어요. 증거 탭에서 자료 내용과 제출 경위를 읽고 채택 여부를 정하세요.</li><li>정해진 횟수만큼 기일을 마치면 <b>판결</b> 탭에서 결론, 형량(배상액), 판결 이유를 정해 선고하세요.</li></ol></details>`;
function tabsFor(c,st){
 const t=st.trial4;
 if(st.verdict)return [['result','선고 이후'],['case','사건'],['log','기록']];
 const pending=waiting(t)?0:t.cards.filter(pend).length,undecided=t.evidence.filter(e=>!e.decision).length,ready=t.daysDone>=t.minDays;
 const orderable=!waiting(t)&&canOrder(c,t)&&!(t.courtOrders||[]).some(o=>o.day===t.day)?availableOrders(c,t).length:0;
 const newW=t.witnesses.filter(isNewW).length,newE=t.evidence.filter(isNewEv).length;
 return [['case','사건',pending],['evidence','증거',newE||undecided],['witness','증인',newW],['orders','주문',orderable||(t.courtOrders||[]).filter(o=>o.status==='pending').length],['verdict','판결',ready?'!':0]];
}
/* New material first: evidence that arrived during the trial and is not yet decided, witnesses called by an order and
 * not yet questioned. ui.t4ev / ui.t4w keep the item's own index, so the rest of the screen is unaffected. */
const isNewEv=e=>!!(e.follow||e.late)&&!e.decision;
const isNewW=w=>!!w.follow&&!(w.askedIds||[]).length;
const isNewOf=kind=>kind==='evidence'?isNewEv:isNewW;
/* v11.0.2: a fixed order — what arrived at the latest hearing first, items of the same hearing in the order they came,
 * the first-day record last. Deciding on an item (or asking a new witness) never moves it: before, a new exhibit
 * jumped from the front to the end once it was decided, so two new ones ended up at opposite ends. */
const arrivedOf=x=>x.follow||x.late||x.filedEvent?(Number(x.arrivedDay)||1):0;
function orderOf(kind,items){
 return items.map((_,k)=>k).sort((x,y)=>arrivedOf(items[y])-arrivedOf(items[x])||x-y);
}
function pager(kind,items,render,label){
 if(!items.length)return `<p class="muted">${label}이(가) 없습니다.</p>`;
 const key=kind==='evidence'?'t4ev':'t4w',ord=orderOf(kind,items);
 let cur=ui[key];if(cur==null||cur<0||cur>=items.length)cur=ord.find(k=>isNewOf(kind)(items[k]))??ord[0];ui[key]=cur;const pos=ord.indexOf(cur);
 const isNew=kind==='evidence'?isNewEv:isNewW;
 const dots=ord.map((k,n)=>`<button class="t4-dot ${k===cur?'on':''} ${isNew(items[k])?'new':''}" data-action="t4page" data-kind="${kind}" data-i="${k}" aria-label="${n+1}번째${isNew(items[k])?' (새로 나옴)':''}"></button>`).join('');
 const newPill='<span class="t4-new-pill" lang="en">NEW</span>';
 const it=items[cur],badge=isNew(it)?`<div class="t4-newflag">${newPill} ${kind==='evidence'?(it.filedEvent?'당사자가 추가 제출한 증거':it.late?'새로 제출된 증거':'재판장 주문으로 들어온 증거'):'재판장 주문으로 새로 나온 증인'}${it.arrivedDay?` · ${esc(String(it.arrivedDay))}번째 기일`:''} — 먼저 확인하세요</div>`:'';
 const nNew=ord.filter(k=>isNew(items[k])).length;
 return `<div class="t4-pager" data-kind="${kind}" data-n="${items.length}">${nNew&&!isNew(it)?`<button class="t4-newjump" data-action="t4page" data-kind="${kind}" data-i="${ord.find(k=>isNew(items[k]))}">${newPill} 새로 나온 ${kind==='evidence'?'증거':'증인'} ${nNew}건 먼저 보기</button>`:''}${badge}${render(it)}
 <div class="t4-pagenav"><button class="t4-chip" data-action="t4page" data-kind="${kind}" data-i="${ord[pos-1]??cur}" ${pos<=0?'disabled':''}>‹ 이전</button><div class="t4-dots">${dots}<span>${pos+1} / ${items.length}</span></div><button class="t4-chip" data-action="t4page" data-kind="${kind}" data-i="${ord[pos+1]??cur}" ${pos>=items.length-1?'disabled':''}>다음 ›</button></div></div>`;
}
/* Today's checklist: what to do in this session, in order. */
function todo(c,t){
 const pending=t.cards.filter(pend).length,answered=t.cards.filter(v=>v.choice&&v.type!=='media').length;
 const decided=t.evidence.filter(e=>e.decision).length,askedToday=t.heard.filter(h=>h.day===t.day&&!h.tainted).length;
 const steps=[];
 if(!sessionOpen(t))return `<ol class="t4-todo"><li><button data-action="t4" data-kind="open">▶ ${esc(session(c,t.day))} 열기 — 새로 제출된 자료와 사건 소식을 확인하세요</button></li></ol>`;
 if(pending||answered)steps.push({done:!pending,text:pending?`상대 측 신청 ${pending}건에 답하기`:'상대 측 신청에 답했어요',go:pending?'requests':'day'});
 steps.push({done:decided===t.evidence.length,text:`증거를 읽고 쓸지 정하기 · ${decided}/${t.evidence.length}`,go:'evidence'});
 steps.push({done:t.qLeft===0,text:`증인 신문 · 오늘 ${askedToday}번 물음 (남은 ${t.qLeft}번)`,go:'witness'});
 steps.push({done:false,text:t.daysDone+1>=t.minDays?`${session(c,t.day)} 마치기 → 그다음 판결할 수 있어요`:`${session(c,t.day)} 마치기 → 다음 기일 잡기`,go:'end'});
 return `<ol class="t4-todo">${steps.map(x=>`<li class="${x.done?'done':''}"><button data-action="t4go" data-go="${x.go}">${x.done?'✔':'•'} ${esc(x.text)}</button></li>`).join('')}</ol>`;
}
/* v11.4: what to do next, as ONE card (the checklist becomes four dots) */
function todoSteps(c,t){
 const pending=t.cards.filter(pend).length,answered=t.cards.filter(v=>v.choice&&v.type!=='media').length;
 const decided=t.evidence.filter(e=>e.decision).length,askedToday=t.heard.filter(h=>h.day===t.day&&!h.tainted).length,steps=[];
 if(pending||answered)steps.push({done:!pending,text:pending?`상대 측 신청 ${pending}건에 답하기`:'상대 측 신청에 답했어요',go:pending?'requests':'day'});
 steps.push({done:decided===t.evidence.length,text:`증거를 읽고 쓸지 정하기 · ${decided}/${t.evidence.length}`,go:'evidence'});
 steps.push({done:t.qLeft===0,text:`증인 신문 · 오늘 ${askedToday}번 물음 (남은 ${t.qLeft}번)`,go:'witness'});
 steps.push({done:false,text:t.daysDone+1>=t.minDays?`${session(c,t.day)} 마치기 → 그다음 판결할 수 있어요`:`${session(c,t.day)} 마치기 → 다음 기일 잡기`,go:'end'});
 return steps;
}
function nextStep(c,t){return nextStep0(c,t)+`<div class="t4-row">${timelineChip()}${timelineOn()&&sessionOpen(t)&&!waiting(t)?`<button class="t4-chip ${t.scenePaused?'on':''}" data-action="t4scene" data-do="resume">▶ ${t.scenePaused?'이어하기':'다음 장면'}</button>`:''}${window.VerdictJuice?.chip?.()||''}</div>`}
function nextStep0(c,t){
 if(!sessionOpen(t))return `<div class="t4-next"><small>지금 할 일</small><b>${esc(session(c,t.day))}을 열어요</b><span>새로 제출된 자료와 사건 소식을 확인하세요.</span><button class="btn primary full" data-action="t4" data-kind="open">▶ ${esc(session(c,t.day))} 열기</button></div>`;
 const steps=todoSteps(c,t),cur=steps.find(s=>!s.done)||steps[steps.length-1],n=steps.filter(s=>s.done).length;
 const label={end:'기일 마치기',evidence:'증거 보러 가기',witness:'증인 신문하기',requests:'답하러 가기',day:'확인'}[cur.go]||'다음';
 return `<div class="t4-next"><small>다음 할 일 · ${n}/${steps.length}</small><b>${esc(cur.text)}</b><button class="btn primary full" data-action="t4go" data-go="${cur.go}">${label}</button><ol class="t4-dots2">${steps.map(s=>`<li class="${s.done?'done':''}${s===cur?' on':''}"></li>`).join('')}</ol></div>`;
}
/* P1: opening statements use only the case engine's already disclosed claims.
 * Rendering never calls AI, mutates the trial, or exposes any hidden truth.
 * Later wording enhancement can be applied to these same fixed statements. */
function openingStatements(c,t,cur){
 if(t.daysDone!==0||!cur?.claims)return '';
 const left=tell(c,t,cur.claims[0]||''),right=tell(c,t,cur.claims[1]||'');
 if(!left&&!right)return '';
 const key=c.id+':'+left+':'+right,ai=t.aiOpening?.source===key?t.aiOpening:null;
 /* 2026-11-08: wait a moment for the AI wording; once shown in the engine's words, that is what was said. With AI on, the
  * two sides speak when the first session opens (the wording is asked for then), not before. */
 if(!ai&&window.VerdictAI?.on&&!sessionOpen(t))return `<section class="t4-opening" aria-label="첫 기일 양측 주장"><div class="t4-subhead"><h4>첫 기일 · 양측 입장</h4></div><p class="muted small">첫 공판을 열면 양측이 처음 입장을 밝혀요.</p></section>`;
 if(!ai&&window.VerdictAI?.waitOpening?.(key)){setTimeout(()=>{if(!ui.modal)render()},1500);
  return `<section class="t4-opening" aria-label="첫 기일 양측 주장"><div class="t4-subhead"><h4>첫 기일 · 양측 입장</h4></div><p class="muted small">양측이 자리에 앉아 첫 입장을 정리하고 있어요…</p></section>`}
 if(!ai&&sessionOpen(t))t.aiOpeningLock=key;
 const card=(speaker,body,cls)=>body?`<div class="t4-closing ${cls}"><b>${esc(speaker)}</b><p>"${esc(body)}"</p></div>`:'';
 return `<section class="t4-opening" aria-label="첫 기일 양측 주장">
   <div class="t4-subhead"><h4>첫 기일 · 양측 입장</h4></div>
   <p class="muted small">두 주장은 사건 기록을 바탕으로 표시됩니다. 증거를 살피고 어느 쪽을 믿을지는 재판장이 판단합니다.</p>
   ${t.participantMemory?.prosecutor?`<p class="t4-return-line">${esc(window.VerdictCourtMemory?.participationLine(t.participantMemory.prosecutor)||'')}</p>`:''}
   ${card(sideWord(c,'p'),ai?.openingA||left,'p')}${card(sideWord(c,'d'),ai?.openingB||right,'d')}
   <div class="t4-row"><button class="btn outline mini" data-action="t4tab" data-tab="evidence">증거 검토</button><button class="btn outline mini" data-action="t4tab" data-tab="witness">증인신문</button></div>
  </section>`;
}
/* v11.8: a flight-tracker style route with a moving marker, plus game-style gauges (like Skyscanner / Ace Attorney):
 * 배당 ── 1회 ── 2회 ── … ── 판결. Pure view of the existing trial state; nothing is changed here. */
function progressTrack(c,st,t,dark){
 if(!t||st?.verdict)return '';
 const n=t.minDays,open=sessionOpen(t)&&!waiting(t),done=Math.min(t.daysDone,n),ready=t.daysDone>=n;
 const at=Math.min(n+1,done+(open&&!ready?.5:0)),pct=Math.round(at/(n+1)*100);
 const nodes=['배당',...Array.from({length:n},(_,i)=>`${i+1}회`),'판결'];
 const dots=nodes.map((l,i)=>{const k=i<=done?'done':'todo',cur=(!ready&&i===done+(open?1:0)&&i>0&&i<=n)||(ready&&i===n+1);
  return `<li class="${k}${cur?' cur':''}"><i></i><span>${l}</span></li>`}).join('');
 const dec=t.evidence.filter(e=>e.decision).length,ev=t.evidence.length,q=t.qLeft,qm=t.qpd||QPD;
 const bar=(label,v,m,cls)=>`<div class="t4-gauge ${cls}"><span>${label}</span><div><b style="width:${m?Math.round(v/m*100):0}%"></b></div><em>${v}/${m}</em></div>`;
 const last=String(t.log?.[0]?.text||'').replace(/\s*·\s*\d+월\s*\d+일\([월화수목금토일]\)/,'');
 return `<div class="t4-track${dark?' dark':''}" aria-label="재판 진행 ${done}/${n}회">
  <div class="t4-route" style="--f:${(at/(n+1)).toFixed(3)}"><u></u><s></s><img class="t4-pin" width="28" height="28" src="./art/ic-court.jpg" alt=""><ol>${dots}</ol></div>
  <div class="t4-gauges">${bar('증거 결정',dec,ev,'ev')}${bar('오늘 신문',qm-q,qm,'q')}</div>
  ${last?`<p class="t4-tick"><i></i>${esc(short(last,46))}</p>`:''}</div>`;
}
/* v11.7: the old 기일 tab is folded into the case page: one "next thing to do" card, then the case. */
function casePlay(c,st,t,cur){
 const wait=waiting(t);
 let top;
 if(wait){const can=t.daysDone>=t.minDays,when=`${session(c,t.day)}(${dlabel(Math.max(t.nextDate||0,today()))})을 ${clock(t.nextAt)}부터 열 수 있어요.`;
  top=`<div class="t4-next"><small>${esc(session(c,t.daysDone))} 끝 · ${t.daysDone}/${t.minDays}</small><b>${can?'지금 판결할 수 있어요':'다음 기일을 기다리는 중'}</b>${can?'':`<i class="j-dial" style="--p:${Math.max(0,Math.min(100,100-(t.nextAt-now())/DAY_WAIT*100)).toFixed(1)}%" aria-hidden="true"><b>${minsLeft(t)}분</b></i>`}${can?`<button class="btn primary full" data-action="t4tab" data-tab="verdict" data-sheet="1">판결하러 가기</button><span>${esc(when)}</span>`:`<span>${esc(when)}</span>`}</div>`}
 else top=nextStep(c,t);
 const media=t.cards.filter(v=>v.type==='media').map(x=>cardBlock(x,t,c)).join('');
 const act=(()=>{if(!cur?.acts?.length)return '';const i=Math.min(cur.acts.length-1,Math.floor(t.daysDone*cur.acts.length/Math.max(1,t.minDays)));const a=cur.acts[i];return `<p><small>오늘의 법정 · ${esc(a.title)}</small><br>${esc(tell(c,t,a.text))}</p>`})();
 const logs=t.log.length?t.log.slice(0,6).map(l=>`<p><small>${esc(session(c,l.day))} · ${esc(l.kind)}</small> ${esc(l.text)}</p>`).join(''):'';
 const more=(act||logs)?`<details class="t4-more t4-daymore"><summary>오늘의 법정 · 지난 기록</summary>${act}${logs}</details>`:'';
 /* v13.2: the two sides' first words belong to the first open hearing (lost when the 기일 tab was folded in, v11.7) */
 return [`${progressTrack(c,st,t,false)}${top}${!wait&&sessionOpen(t)?openingStatements(c,t,cur):''}${changesBlock(c,t)}${media}`,`${ordersHint(c,t)}${more}`];
}
function dayPage(c,st){
 const t=st.trial4,wait=waiting(t),opp=NPC[t.opponent],rec=opp?.vsJudge,cur=curOf(c);
 const recent=t.log.length?`<details class="t4-log"><summary>방금 일어난 일</summary>${t.log.slice(0,5).map(l=>`<p><small>${esc(session(c,l.day))} · ${esc(l.kind)}</small> ${esc(l.text)}</p>`).join('')}</details>`:'';
 const said=(t.notices||[]).filter(n=>n.seen&&n.type==='rebut').length&&cur?.rebut?`<p class="t4-said"><b>${esc(sideWord(c,'p'))}의 반박</b> "${esc(tell(c,t,cur.rebut))}"</p>`:'';
 const heat=t.media.H>=70?'뜨거움':t.media.H>=40?'꽤 있음':'조용한 편',mood=t.media.O>20?(isCriminal(c)?'처벌을 바라는 목소리가 큼':'원고 쪽을 응원함'):t.media.O<-20?(isCriminal(c)?'피고인을 안타까워함':'피고 쪽을 응원함'):'의견이 엇갈림';
 const outside=`<p class="t4-opp">📣 법정 밖 · 관심 ${heat} · 여론 ${mood}</p>`;
 if(wait){
  const can=t.daysDone>=t.minDays;
  return `<section class="panel t4"><div class="t4-head"><h3>${esc(session(c,t.daysDone))} 끝</h3><span class="t4-tag">${t.daysDone}/${t.minDays}</span></div>
  <div class="t4-wait big"><b>${can?'⚖ 지금 판결할 수 있어요':`⏳ ${esc(session(c,t.day))} · ${esc(dlabel(Math.max(t.nextDate||0,today())))}`}</b><span>${can?`기일을 더 열고 싶다면 ${session(c,t.day)}(${dlabel(Math.max(t.nextDate||0,today()))})을 ${clock(t.nextAt)}부터 열 수 있어요.`:`현실 시각 ${clock(t.nextAt)}, ${minsLeft(t)}분 뒤에 열려요. 그동안 다른 사건을 진행하세요. 열리면 알려 드려요.`}</span>
  <div class="t4-row">${can?'<button class="btn primary mini" data-action="t4tab" data-tab="verdict" data-sheet="1">판결하러 가기</button>':''}<button class="btn outline mini" data-action="tab" data-tab="courtList">다른 사건 보기</button></div></div>
  <div class="t4-subhead"><h4>쟁점 한눈에</h4><button class="t4-link" data-action="t4tab" data-tab="verdict">자세히 ›</button></div>${issueView(c,t,true)}${outside}${recent}</section>`;
 }
 const act=(()=>{if(!cur?.acts?.length)return '';const i=Math.min(cur.acts.length-1,Math.floor(t.daysDone*cur.acts.length/Math.max(1,t.minDays)));const a=cur.acts[i];return `<div class="t4-act"><small>오늘의 법정 · ${esc(a.title)}</small><p>${esc(tell(c,t,a.text))}</p></div>`})();
 const memoryLine=t.daysDone===0&&sessionOpen(t)&&t.opponentMemory?window.VerdictCourtMemory?.greeting(t.opponentMemory,t.style):'';
 const opponentLine=`<div class="t4-oppcard"><span>상대 ${esc(sideWord(c,'d'))}</span>${nameBtn(t.opponent,opp?.name||'변호인')}<small>${esc(T.LABEL.style[t.style])} · ${prepWord(t.opponent)}${rec&&(rec.win+rec.lose)?` · 내 법정 ${rec.win}승 ${rec.lose}패`:''}</small>${memoryLine?`<p class="t4-said">“${esc(memoryLine)}”</p>`:''}</div>`;
 return `<section class="panel t4 t4-day"><div class="t4-head"><h3>${esc(session(c,t.day))}</h3><span class="t4-tag">${esc(dlabel(dateOf(t)))} · ${t.daysDone+1}/${t.minDays}회</span></div>
 ${act}
 ${nextStep(c,t)}
 ${changesBlock(c,t)}
 ${t.cards.filter(v=>v.type==='media').map(x=>cardBlock(x,t,c)).join('')}
 ${ordersHint(c,t)}
 <details class="t4-more t4-daymore"><summary>양측 입장 · 쟁점 · 상대 변호사 · 법정 밖</summary>
 ${openingStatements(c,t,cur)}${said}
 <div class="t4-subhead"><h4>쟁점 한눈에</h4><button class="t4-link" data-action="t4tab" data-tab="verdict">자세히 ›</button></div>${issueView(c,t,true)}
 ${opponentLine}${outside}
 ${t.cards.some(v=>v.choice&&v.type!=='media')?`<h4>오늘 답한 신청</h4>${t.cards.filter(v=>v.choice&&v.type!=='media').map(x=>cardBlock(x,t,c)).join('')}`:''}
 </details>
 ${recent}</section>`;
}
/* ---------- v8.7.4 재판연구원 의견 · 판결 작성 검토 ----------
 * The clerk reads only what the court has seen (the same record the issue board shows) and never says which way to
 * decide or what really happened. The same record gives the same words. No AI: it re-states the record, so the
 * engine's own sentences are enough (AI principle 2) and nothing is spent. */
function clerkOf(){const b=window.VerdictV6?.bench?.();const id=b?.clerk?.id;return id&&NPC[id]?{id,name:NPC[id].name}:null}
function clerkNotes(c,t){
 const all=issuesOf(c).map(is=>({is,s:issueStatus(c,t,is)})),lines=[];
 const clash=all.filter(x=>x.s.lean==='clash'),open=all.filter(x=>x.s.lean==='open'||x.s.lean==='some');
 const more=n=>n>1?` 등 ${n}개 쟁점`:'';
 if(clash.length)lines.push(`${P(`'${clash[0].is.title}'${more(clash.length)}`,'은')} 양쪽 근거가 맞서 있습니다. 어느 쪽 말을 더 믿을 수 있는지가 판단의 중심이 될 것 같습니다.`);
 if(open.length)lines.push(`${P(`'${open[0].is.title}'${more(open.length)}`,'은')} 아직 어느 쪽 주장도 뒷받침할 만한 자료가 법정에 나오지 않았습니다.`);
 const cl=(t.writs||[]).flatMap(w=>clashesOf(w.check))[0];
 if(cl)lines.push(`석명 요구에서 ${P(sideWord(c,cl.side),'의')} 설명이 ${qt(cl.anchor.label,'과')} 맞지 않았습니다. 그 기록을 믿을 수 있다면 판결 이유로 쓸 수 있습니다.`);
 const weak=citables(c,t).filter(i=>i.weak).length;
 if(weak)lines.push(`이의가 있었지만 남겨 둔 말이 ${weak}개 있습니다. 그대로 믿기보다 다른 자료와 맞춰 보시는 게 좋겠습니다.`);
 if(!lines.length)lines.push('쟁점마다 법정에 나온 근거가 정리돼 있습니다. 판결 이유로 쓸 자료가 믿을 만한지만 한 번 더 확인하시면 됩니다.');
 return lines.slice(0,3);
}
function clerkGaps(c,t){
 const out=[];
 const und=t.evidence.filter(e=>!e.decision);if(und.length)out.push(`쓸지 정하지 않은 증거 ${und.length}건 · ${und.slice(0,3).map(e=>e.title).join(', ')}${und.length>3?' …':''}`);
 const pend=(t.courtOrders||[]).filter(o=>o.status==='pending').length;if(pend)out.push(`결과가 아직 오지 않은 재판장 주문 ${pend}건`);
 for(const is of issuesOf(c)){const s=issueStatus(c,t,is);if(s.unasked)out.push(`'${is.title}'에 대해 아직 묻지 않은 질문 ${s.unasked}개`)}
 const silent=t.witnesses.filter(w=>!(w.askedIds||[]).length).map((w,i)=>wName(t,t.witnesses.indexOf(w)));
 if(silent.length)out.push(`한 번도 신문하지 않은 증인 · ${silent.slice(0,3).join(', ')}${silent.length>3?' …':''}`);
 const struck=t.heard.filter(h=>h.struck).length;if(struck)out.push(`판단에서 뺀 말 ${struck}개 (이의를 받아들였거나 증인이 거둬들인 말)`);
 return out;
}
function clerkLaw(c){
 if(isDecision(c))return ['법이 정한 요건이 법정에 나온 기록으로 확인되는지를 봅니다.','이의를 받아들여 뺀 말과 쓰지 않기로 한 증거는 판단 근거가 될 수 없습니다.'];
 if(isCriminal(c)){const opt=c.verdicts.find(o=>T.sideOf(T.direction(o,c.kind))===1),sp=opt&&sentenceSpec(c,T.direction(opt,c.kind));
  return ['검사가 주장한 사실이 합리적인 의심이 남지 않을 만큼 증명돼야 유죄입니다. 증명이 모자라면 무죄를 선고합니다.',
   sp?.ch?`${sp.ch.name}(${sp.ch.law})의 법정형은 ${lawText(sp)}입니다. 형은 이 안에서만 정할 수 있습니다.`:'',
   '이의를 받아들여 뺀 말과 쓰지 않기로 한 증거는 판결 이유에 쓸 수 없습니다.'].filter(Boolean)}
 const cl=claimOf(c);
 return ['원고가 주장하는 일이 있었을 가능성이 그렇지 않을 가능성보다 높다고 보이면 그 사실을 인정합니다.',
  cl?`원고가 청구한 ${won(cl.amount)}을 넘어서는 인정할 수 없습니다.`:'원고가 청구한 범위를 넘어서는 인정할 수 없습니다.',
  '이의를 받아들여 뺀 말과 쓰지 않기로 한 증거는 판결 이유에 쓸 수 없습니다.'];
}
function clerkCard(c,t){
 const cl=clerkOf(),open=ui.clerk?.case===c.id?ui.clerk:null;
 const view=open?.view==='gaps'?`<ul class="t4-clerk-list">${(clerkGaps(c,t).map(x=>`<li>${esc(x)}</li>`).join(''))||'<li>확인하지 않고 남은 자료는 없습니다.</li>'}</ul>`
  :open?.view==='law'?`<ul class="t4-clerk-list">${clerkLaw(c).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
 const btn=(v,l)=>`<button class="t4-chip ${open?.view===v?'on':''}" data-action="t4clerk" data-v="${v}">${l}</button>`;
 return `<section class="t4-clerk ${open?'open':''}"><button class="t4-clerk-head" data-action="t4clerk" data-v="${open?'close':'open'}" aria-expanded="${open?'true':'false'}">${cl?avatar(cl.id):''} 재판연구원 의견${cl?` · ${esc(cl.name)}`:''}<span>${open?'접기':'펼치기'}</span></button>
 ${open?`<div class="t4-clerk-body">${clerkNotes(c,t).map(x=>`<p>${esc(x)}</p>`).join('')}
  <div class="t4-row wrap"><button class="t4-chip" data-action="t4tab" data-tab="evidence">증거 다시 보기</button>${btn('gaps','확인되지 않은 부분')}${btn('law','법률 기준')}</div>${view}
  <small>법정에 나온 기록만 보고 드리는 의견이에요. 어떤 결론을 낼지는 재판장님이 정합니다.</small></div>`:''}</section>`;
}
/* What the law does not allow at all — these block the sentence (the controls already keep inside them; this also
 * catches a stale or edited screen state). */
function legalProblems(c,v,sp){
 const out=[];if(!sp)return out;
 if(sp.mode==='crim'){
  const ch=sp.ch,pen=sp.pen,L=legalMonths(sp,v),fineMax=pen.fineMax||ch.fine,jail=v.type==='prison'||v.type==='suspend';
  const allowed=['prison',...(L.min<=36?['suspend']:[]),...(ch.fine&&pen.both!=='must'?['fine']:[]),...(pen.life?['life']:[]),...(pen.death?['death']:[])];
  if(!allowed.includes(v.type))out.push('이 죄의 법정형에 없는 형이에요.');
  if(jail&&!(v.months>=L.min&&v.months<=L.max))out.push(`징역은 ${ym(L.min)}~${ym(L.max)} 안에서만 정할 수 있어요.`);
  if(v.type==='suspend'&&v.months>36)out.push('집행유예는 징역 3년 이하일 때만 붙일 수 있어요.');
  if(v.type==='suspend'&&!(v.susp>=1&&v.susp<=5))out.push('집행유예 기간은 1~5년이에요.');
  const fineOn=v.type==='fine'||((jail||v.type==='life')&&v.withFine&&pen.both);
  if(fineOn&&!(v.fine>0&&v.fine<=fineMax))out.push(`벌금은 ${won(fineMax)} 이하로만 정할 수 있어요.`);
  if((jail||v.type==='life')&&pen.both==='must'&&!v.withFine)out.push('이 죄는 징역과 벌금을 함께 선고해야 해요.');
  for(const a of addonsOf(c))if(v.addons?.[a.id]!=null&&(a.ok===false||a.notice))out.push(`'${a.label}' 명령은 이 사건에서 요건이 맞지 않아요.`);
 }else if(sp.mode==='civil'){
  if(!sp.full&&!(v.amount>=0&&v.amount<=sp.cl.amount))out.push(`배상액은 원고가 청구한 ${won(sp.cl.amount)}을 넘을 수 없어요.`);
  const ids=remediesOf(c).map(r=>r.id);if((v.remedies||[]).some(r=>!ids.includes(r)))out.push('원고가 청구하지 않은 조치는 명할 수 없어요.');
 }
 return out;
}
/* Advice before the sentence: is the reasoning tied to the conclusion? Only the record the player can see is used
 * (which side each cited item supports is shown on the issue board too). The player may go ahead anyway. */
function draftAdvice(c,t,v,opt,dir,chosen){
 const out=[];if(!opt)return out;
 const side=T.sideOf(dir),want=side>0&&side<1?null:side>0?'p':side<0?'d':null;
 if(want&&chosen.length){
  const pro=chosen.filter(i=>i.side===want),con=chosen.filter(i=>i.side!==want&&i.side!=='n');
  if(!pro.length)out.push('고른 판결 이유 중에 이 결론을 뒷받침하는 자료가 없어요. 이유와 결론이 이어지지 않아요.');
  else if(con.length>pro.length)out.push('결론과 반대쪽을 가리키는 자료를 더 많이 골랐어요. 그 자료를 왜 믿지 않는지가 판결문에 드러나지 않아요.');
  else if(pro.every(i=>i.weak))out.push('결론을 뒷받침하는 근거가 이의가 있었던 말뿐이에요. 믿을 정도가 낮은 말이라 판결이 약해질 수 있어요.');
 }
 const pend=(t.courtOrders||[]).filter(o=>o.status==='pending').length;
 if(pend)out.push(`결과가 아직 오지 않은 재판장 주문이 ${pend}건 있어요. 지금 선고하면 그 결과는 판단에 들어가지 않아요.`);
 return out.slice(0,3);
}
function reviewBox(problems,advice){
 if(!problems.length&&!advice.length)return `<div class="t4-review ok"><b>재판연구원 검토</b><p>주문은 법이 허용하는 범위 안에 있고, 판결 이유도 결론과 이어져요.</p></div>`;
 return `<div class="t4-review ${problems.length?'bad':''}"><b>재판연구원 검토</b>${problems.length?`<p class="t4-review-stop">이대로는 선고할 수 없어요</p><ul>${problems.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
 ${advice.length?`<ul class="t4-review-tip">${advice.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><small>참고 의견이에요. 그대로 선고해도 돼요.</small>`:''}</div>`;
}
function verdictPage(c,st){
 const t=st.trial4,canVerdict=t.daysDone>=t.minDays,cur=curOf(c),v=vstate(c),crim=isCriminal(c);
 partialOption(c);
 const opt=c.verdicts.find(o=>o.id===v.opt),dir=opt&&T.direction(opt,c.kind),sp=opt&&sentenceSpec(c,dir);
 const first=cur?tell(c,t,cur.closing):'',second=cur?tell(c,t,cur.claims?.[1]||''):'';
 const closingKey=c.id+':'+first+':'+second;
 const aiClosing=t.aiClosing?.source===closingKey?t.aiClosing:null,closingWait=!aiClosing&&!!window.VerdictAI?.waitClosing?.(closingKey);
 if(closingWait)setTimeout(()=>{if(!ui.modal)render()},1500);else if(!aiClosing&&first)t.aiClosingLock=closingKey;
 const closing=cur?`<div class="t4-subhead"><h4>최종 변론 · 양측 입장</h4></div>
  <div class="t4-closing"><b>${esc(sideWord(c,'p'))} 최종 ${crim?'논고':'변론'}</b>${closingWait?'<p class="muted small">마지막 말을 정리하고 있어요…</p>':`<p>"${esc(aiClosing?.openingA||first)}"</p>`}${crim?`<p class="small">구형: <b>${esc(demandText(c))}</b></p>`:(cur.decision?`<p class="small">신청: <b>${esc(tell(c,t,cur.decision.what))}</b></p>`:`<p class="small">청구: <b>${won(cur.claim?.amount||0)}</b> · ${esc(tell(c,t,cur.claim?.what||''))}</p>`)}</div>
  <div class="t4-closing d"><b>${esc(sideWord(c,'d'))} 최종 변론</b>${closingWait?'<p class="muted small">마지막 말을 정리하고 있어요…</p>':`<p>"${esc(aiClosing?.openingB||second)}"</p>`}</div>`:'';
 claimNotes(c);const optBtns=c.verdicts.map(o=>`<button class="choice ${v.opt===o.id?'on':''}" data-action="t4verdict" data-id="${esc(o.id)}" ${canVerdict?'':'disabled'}><span class="choice-index">${v.opt===o.id?'✔':'⚖'}</span><span><strong>${esc(plainLabel(o))}</strong><small>${esc(plainNote(o))}</small></span></button>`).join('');
 /* the sentence or amount: only what the law allows for this case (v8.2) */
 let sentence='';
 const sent=opt&&sentenceOf(c,sp,v);
 if(sp?.mode==='crim'){
  const ch=sp.ch,pen=sp.pen,L=legalMonths(sp,v),fineMax=pen.fineMax||ch.fine,unit=fineUnit(fineMax);
  const types=[['prison','징역(실형)'],...(L.min<=36?[['suspend','징역(집행유예)']]:[]),...(ch.fine&&pen.both!=='must'?[['fine','벌금']]:[]),...(pen.life?[['life','무기징역']]:[]),...(pen.death?[['death','사형']]:[])];
  if(!types.some(x=>x[0]===v.type))v.type=types[0][0];
  const cant=[L.min>36?'집행유예: 징역 3년 이하를 선고할 때만 가능해요':'',!ch.fine?'벌금: 이 죄의 법정형에는 벌금이 없어요':'',pen.both==='must'?'벌금만 선고: 이 죄는 징역과 벌금을 함께 선고해야 해요':''].filter(Boolean);
  const ref=sp.ref.kind==='fine'?`벌금 ${won(sp.ref.lo)}~${won(sp.ref.hi)}`:`징역 ${sp.ref.lo?ym(sp.ref.lo)+'~':''}${ym(sp.ref.hi)}${sp.ref.lo?'':' 이하'}${sp.ref.label?` (양형기준 · ${sp.ref.label})`:''}`;
  const fineCtl=`<div class="t4-step"><span>벌금</span><button class="t4-chip" data-action="t4v" data-k="fine" data-v="-5">−${won(unit*5).replace(' 원','')}</button><button class="t4-chip" data-action="t4v" data-k="fine" data-v="-1">−${won(unit).replace(' 원','')}</button><b>${won(v.fine||unit)}</b><button class="t4-chip" data-action="t4v" data-k="fine" data-v="1">+${won(unit).replace(' 원','')}</button><button class="t4-chip" data-action="t4v" data-k="fine" data-v="5">+${won(unit*5).replace(' 원','')}</button></div>
   <label class="t4-direct">직접 입력 <input type="text" inputmode="numeric" data-t4input="setFine" value="${v.fine||unit}"> 만 원 <small class="muted">(${won(unit)} 단위, 최대 ${won(fineMax)})</small></label>`;
  const jail=v.type==='prison'||v.type==='suspend';
  sentence=`<p class="small">${esc(ch.name)} · ${esc(ch.law)} · 법정형 ${lawText(sp)}</p>
  <p class="small">검사 구형 <b>${esc(demandText(c))}</b> · 참고 범위 <b>${ref}</b><br><span class="muted">참고 범위는 구형을 기준으로 단순 계산한 값이에요. 법정형 안에서 자유롭게 정할 수 있어요.${L.reduced?' 감경 사유를 고르면 법정형 하한의 절반까지 내릴 수 있어요.':''}</span></p>
  ${presetBlock(c,sp,v,sent)}
  <details class="t4-more" data-case="${esc(c.id)}" ${ui.vmore===c.id?'open':''}><summary>세부 조정 · 형의 종류, 기간, 벌금</summary>
  <p class="t4-ask-head">어떤 형을 선고할까요</p><div class="t4-seg wrap t4-types">${types.map(([k,l])=>`<button class="t4-chip ${v.type===k?'on':''}" data-action="t4v" data-k="type" data-v="${k}">${l}</button>`).join('')}</div>
  ${cant.length?`<p class="muted small">고를 수 없는 형 · ${cant.map(esc).join(' / ')}</p>`:''}
  ${jail?`<div class="t4-step"><span>징역</span><button class="t4-chip" data-action="t4v" data-k="months" data-v="-12">−1년</button><button class="t4-chip" data-action="t4v" data-k="months" data-v="-6">−6개월</button><b>${ym(v.months||12)}</b><button class="t4-chip" data-action="t4v" data-k="months" data-v="6">+6개월</button><button class="t4-chip" data-action="t4v" data-k="months" data-v="12">+1년</button></div>
   <p class="muted small">6개월 단위 · 고를 수 있는 범위 ${ym(L.min)} ~ ${ym(v.type==='suspend'?Math.min(36,L.max):L.max)}</p>
   ${v.type==='suspend'?`<p class="t4-ask-head">집행유예 기간 <small class="muted">(1~5년)</small></p><div class="t4-seg t4-years">${[1,2,3,4,5].map(n=>`<button class="t4-chip ${(v.susp||2)===n?'on':''}" data-action="t4v" data-k="susp" data-v="${n}">${n}년</button>`).join('')}</div>`:''}`:''}
  ${v.type==='death'?`<p class="notice small">사형은 법정형에 사형이 있는 죄에서만 고를 수 있어요. 가장 무거운 형이라 판결 이유가 특히 단단해야 해요.</p>`:''}
  ${(jail||v.type==='life')&&pen.both==='may'?`<button class="t4-chip ${v.withFine?'on':''}" data-action="t4v" data-k="withFine" data-v="1">${v.withFine?'☑':'☐'} 벌금도 함께 선고</button>`:''}
  ${v.type==='fine'||((jail||v.type==='life')&&pen.both&&v.withFine)?fineCtl:''}
  </details>
  <p class="t4-ask-head">양형 사유</p><div class="t4-seg wrap t4-factors">${CRIM_FACTORS.filter(([k])=>!(curOf(c)?.victimless&&(k==='repair'||k==='vuln'))).map(([k,l,d])=>`<button class="t4-chip ${v.factors.includes(k)?'on':''} ${d<0?'mit':'agg'}" data-action="t4v" data-k="factor" data-v="${k}">${d<0?'↓':'↑'} ${l}</button>`).join('')}</div>${addonBlock(c,v)}`;
 }else if(sp?.mode==='civil'){
  sentence=`<p class="small">원고 청구 <b>${won(sp.cl.amount)}</b> · ${esc(tell(c,t,sp.cl.what))}${sp.full?'':`<br>입증된 손해의 참고 범위 <b>${won(sp.ref.lo)}~${won(sp.ref.hi)}</b>`}</p>
  ${sp.full?`<p class="small">전부 인용: <b>${won(sp.cl.amount)}</b> 지급</p>`:`${presetBlock(c,sp,v,sent)}<details class="t4-more" data-case="${esc(c.id)}" ${ui.vmore===c.id?'open':''}><summary>세부 조정 · 금액 직접 입력</summary><div class="t4-step"><span>배상액</span>${(u=>{const big=u*10,lb=n=>won(n).replace(/ 원$/,'');return `<button class="t4-chip" data-action="t4v" data-k="amount" data-v="-10">−${lb(big)}</button><button class="t4-chip" data-action="t4v" data-k="amount" data-v="-1">−${lb(u)}</button><b>${won(v.amount||0)}</b><button class="t4-chip" data-action="t4v" data-k="amount" data-v="1">+${lb(u)}</button><button class="t4-chip" data-action="t4v" data-k="amount" data-v="10">+${lb(big)}</button>`})(amountUnit(sp))}</div>
   <label class="t4-direct">직접 입력 <input type="text" inputmode="numeric" data-t4input="setAmount" value="${v.amount||0}"> 만 원 <small class="muted">(청구한 ${won(sp.cl.amount)}까지)</small></label>
   <p class="muted small">${(v.amount||0)<sp.cl.amount?'일부만 인정하면 판결문에 "원고의 나머지 청구를 기각한다"가 붙어요.':'청구 금액 전부를 인정해요.'}</p></details>`}
  <p class="t4-ask-head">판단 사유</p><div class="t4-seg wrap t4-factors">${CIVIL_FACTORS.map(([k,l,d])=>`<button class="t4-chip ${v.factors.includes(k)?'on':''} ${d<0?'mit':'agg'}" data-action="t4v" data-k="factor" data-v="${k}">${d<0?'↓':'↑'} ${l}</button>`).join('')}</div>${remedyBlock(c,v)}`;
 }
 const items=citables(c,t);
 const sideTag=(i)=>i.side==='p'?(crim?'검찰 쪽':'원고 쪽'):i.side==='d'?(crim?'변호인 쪽':'피고 쪽'):'';
 const oneLine=(t_,n=64)=>{const x=String(t_||'').replace(/\s+/g,' ').trim();return x.length>n?x.slice(0,n-1)+'…':x};
 /* v11.9: a citable row is title + ONE line of what it shows; origin, record excerpt and acquisition live in a fold */
 const citeList=items.length?items.map(i=>{const on=v.cites.includes(i.key),core=oneLine(i.text||(i.kind==='testimony'?'법정에서 직접 들은 증언':i.exhibitKind||'')),more=[i.origin?`<p><strong>제출 경위</strong> ${esc(i.origin)}</p>`:'',i.exhibitKind?`<p><strong>자료 종류</strong> ${esc(i.exhibitKind)}</p>`:'',i.excerpt?`<p><strong>기록 발췌</strong> ${esc(i.excerpt)}</p>`:'',i.how?`<p><strong>확보 경위</strong> ${esc(i.how)}</p>`:''].join('');
  return `<div class="t4-citerow ${on?'on':''} ${i.weak?'weak':''}"><button class="t4-cite ${on?'on':''} ${i.weak?'weak':''}" data-action="t4v" data-k="cite" data-v="${esc(i.key)}" aria-pressed="${on}">
  <span class="t4-cbox" aria-hidden="true">${on?'✓':''}</span><span class="t4-cmain"><b>${esc(i.label)}</b>${core?`<small>${esc(core)}</small>`:''}${(sideTag(i)||i.weak||i.cond)?`<em>${[sideTag(i),i.weak?'이의 있었던 말':'',i.cond?'조건부':''].filter(Boolean).map(x=>`<i>${esc(x)}</i>`).join('')}</em>`:''}</span></button>
  ${more?`<details class="t4-cmore"><summary>자세히</summary>${more}</details>`:''}</div>`}).join('')
  :'<p class="notice">쓰기로 정한 증거나 들은 증언이 없습니다. 창을 닫고 증거 탭과 증인 탭을 먼저 확인하세요.</p>';
 //
 const pend_=(t.courtOrders||[]).filter(o=>o.status==='pending').length;
 const overview=`<section class="panel t4 t4-verdict-home"><h3>⚖ 판결</h3>${canVerdict?'':`<p class="notice">기일이 ${t.minDays-t.daysDone}번 더 필요해요.${waiting(t)?` ${esc(session(c,t.day))}은 ${esc(dlabel(Math.max(t.nextDate||0,today())))}에 열려요.`:''}</p>`}
 ${pend_?`<p class="notice">아직 결과가 오지 않은 재판장 주문이 ${pend_}건 있어요. 지금 선고해도 되지만, 그 결과는 판단에 들어가지 않아요.</p>`:''}
 <button class="btn primary full t4-sheet-open" data-action="t4sheet" data-v="open" ${canVerdict?'':'disabled'}>⚖ 판결하기</button>
 <details class="t4-more"><summary>최종 변론 · 양측 입장</summary>${closing}</details>
 ${canVerdict?`${clerkCard(c,t)}`:''}
 <details class="t4-more"><summary>재판 현황 · 쟁점별 정리</summary>${issueView(c,t)}</details></section>`;
 if(!ui.vsheet||ui.vsheet!==c.id||!canVerdict)return overview;
 /* the verdict window (v11.1): 결론 → 주문·이유 (한 화면) → 판결문 확인·선고. It was five screens (결론, 주문, 판결 이유,
  * 미리보기, 선고); the sentence now starts from one-tap presets and the reasons sit under it, so a verdict is three taps of 다음. */
 const steps=sp?[['opt','결론'],['sent',sp.mode==='crim'?'형량':'배상액'],['fact','사유'],['why','근거'],['ok','선고']]:[['opt','결론'],['why','근거'],['ok','선고']];   // v11.12: one choice per screen, Skyscanner-style
 let at=Math.min(ui.vstep||0,steps.length-1);if(!opt)at=0;ui.vstep=at;
 const done={opt:!!opt,why:v.cites.length>0};
 const key=steps[at][0];
 const cutAt=String(sentence||'').search(/<p class="t4-ask-head">(양형|판단) 사유<\/p>/),sentPart=cutAt>0?sentence.slice(0,cutAt):(sentence||''),factPart=cutAt>0?sentence.slice(cutAt):'';
 const allF=[...CRIM_FACTORS,...CIVIL_FACTORS],facts=v.factors.map(k=>allF.find(f=>f[0]===k)?.[1]).filter(Boolean);
 const chosen=items.filter(i=>v.cites.includes(i.key));
 const problems=opt?legalProblems(c,v,sp):[],advice=opt&&key==='ok'?draftAdvice(c,t,v,opt,dir,chosen):[];
 const draft=key==='ok'?(()=>{const fs=(v.factors||[]).map(f=>(sp?.mode==='civil'?CIVIL_FACTORS:CRIM_FACTORS).find(x=>x[0]===f)).filter(Boolean);return writeJudgment(c,t,opt,dir,chosen,sp,sent,fs)})():null;
 const body=key==='opt'?`<p class="t4-sheet-lead">이 사건의 결론을 고르세요.</p>${optBtns}`
  :key==='sent'?`<p class="t4-sheet-lead">${crim?'어떤 형을 선고할지 정하세요.':'얼마를 인정할지 정하세요.'}</p>${sentPart}`
  :key==='fact'?`<p class="t4-sheet-lead">${crim?'양형에서 고려할 사정을 고르세요.':'판단에 반영할 사정을 고르세요.'}</p><p class="muted small">하나도 고르지 않아도 돼요.</p>${factPart}`
  :key==='why'?`<p class="t4-sheet-lead">판결문에 근거로 적을 자료를 고르세요.</p><p class="muted small">반대쪽 자료나 확인하지 못한 자료를 많이 고르면 판결이 약해져요. 이의를 받아들여 뺀 말은 목록에 없어요.</p>${citeList}`
  :`<p class="t4-sheet-lead">선고하기 전에 판결문을 읽어 보세요. 고치려면 앞 단계로 돌아가면 돼요.</p>${reviewBox(problems,advice)}${judgmentView(draft)}
   <div class="t4-sheet-sum"><p><span>결론</span><b>${esc(plainLabel(opt))}</b></p><p><span>주문</span><b>${esc(draft?.order||'')}</b></p>${facts.length?`<p><span>${crim?'양형 사유':'판단 사유'}</span><b>${esc(facts.join(' · '))}</b></p>`:''}<p><span>판결 이유</span><b>${chosen.length?esc(chosen.map(i=>i.label).join(' · ')):'아직 고르지 않음'}</b></p></div>
   <p class="muted small">선고하면 되돌릴 수 없어요. ${isCriminal(c)&&!c.appeal?'형사 사건은 진 쪽이 한 번 항소할 수 있고, 항소심은 다른 재판부가 맡아요.':c.appeal?'항소심 판결은 그대로 확정돼요.':'이 판결은 그대로 확정돼 당사자들의 삶에 남아요.'}</p>
   <button class="btn primary full mt" data-action="t4confirm" ${v.cites.length&&!problems.length?'':'disabled'}>⚖ 선고하기</button>`;
 const nextOk=key==='opt'?done.opt:key==='why'?done.why:true,reach=i=>i<=at||(done.opt&&(steps[i][0]!=='ok'||done.why));
 const sheet=`<div class="t4-sheet-veil" role="presentation"><section class="t4-sheet t4 t4-verdict" role="dialog" aria-modal="true" aria-label="판결 작성">
  <header class="t4-sheet-head"><div><small>판결 작성</small><b>${esc(shortName(c))}</b></div><button class="t4-sheet-x" data-action="t4sheet" data-v="close" aria-label="닫기">×</button></header>
  <ol class="t4-steps">${steps.map(([k,l],i)=>`<li class="${i===at?'on':''} ${i<at?'done':''}"><button data-action="t4sheet" data-v="${i}" ${reach(i)?'':'disabled'}><span>${i<at?'✓':i+1}</span>${l}</button></li>`).join('')}</ol>
  <div class="t4-sheet-body">${body}</div>
  <footer class="t4-sheet-foot">${at>0?`<button class="btn outline" data-action="t4sheet" data-v="${at-1}">← 이전</button>`:'<span></span>'}${key!=='ok'?`<button class="btn primary" data-action="t4sheet" data-v="${at+1}" ${nextOk?'':'disabled'}>${key==='why'?'판결문 보기 →':'다음 →'}</button>`:''}</footer>
 </section></div>`;
 return overview+sheet;
}
/* v11.2: the case brief ("한눈에 보기") — the six questions of the case and what each side says, one short line each, so
 * the judge gets the point before any long text. Authored in the sheet (card.brief, tests/brief-lib.cjs); for a case
 * that has none yet only what the game really knows is shown — nothing is invented. How and why are the accuser's
 * allegation, so the card says they are not established facts. The long records sit behind "자세한 기록". */
const clipAt=(txt,n)=>{const t=String(txt||'').replace(/\s+/g,' ').trim();if([...t].length<=n)return t;
 const cut=[...t].slice(0,n).join(''),end=Math.max(cut.lastIndexOf('. '),cut.lastIndexOf('다 '),cut.lastIndexOf(', '));return (end>n*0.5?cut.slice(0,end+1):cut.replace(/\s+\S*$/,'')).trim()+'…'};
const briefOf=c=>curOf(c)?.brief||window.VerdictMatchPlay?.sheetOf?.(c)?.card?.brief||null;
function briefCard(c,t){
 const cur=curOf(c),crim=isCriminal(c),who=c.who||[];
 const b=briefOf(c);
 const fill=x=>tell(c,t,x);
 const pers=id=>{const p=NPC[id];if(!p)return '';const age=ageOf(p),job=String(p.career||'').trim();return `${p.name}${age||job?` (${[age?age+'세':'',job].filter(Boolean).join(', ')})`:''}`};
 const roleA=crim?'검사':'원고',roleB=crim?'피고인':'피고';
 const rows=[];let claimA='',claimB='';
 if(b){
  [['누가','who'],['언제','when'],['어디서','where'],['무엇을','what'],['어떻게','how'],['왜','why'],['핵심 단서','key']].forEach(([k,f])=>{if(b[f])rows.push([k,fill(b[f])])});
  claimA=fill(b.claimA);claimB=fill(b.claimB);
 }else{
  const who0=crim?`피고인 ${pers(who[0])}`:`원고 ${pers(who[0])}`,who1=cur?.victimless?'':(crim?`${cur?.bRole||'피해자'} ${pers(who[1])}`:`피고 ${pers(who[1])}`);
  rows.push(['누가',[who0,who1].filter(Boolean).join(' · ')]);
  if(cur?.logline)rows.push(['무엇을',fill(cur.logline)]);
  claimA=cur?.claims?.[0]?clipAt(fill(cur.claims[0]),110):'';claimB=cur?.claims?.[1]?clipAt(fill(cur.claims[1]),110):'';
 }
 const ch=crim&&chargeOf(c),cl=!crim&&claimOf(c);
 const charge=ch?`<p class="t4-charge"><b>혐의</b> ${esc(ch.name)} <small>(${esc(ch.law)})</small></p>`:cl?`<p class="t4-charge"><b>청구</b> ${esc(won(cl.amount))} <small>(${esc(tell(c,t,cl.what||''))})</small></p>`:'';
 const sides=claimA||claimB?`<div class="t4-sides"><div class="a"><b>${roleA} 주장</b><span>${esc(claimA)}</span></div><div class="d"><b>${roleB} 주장</b><span>${esc(claimB)}</span></div></div>`:'';
 if(!rows.length&&!sides)return '';
 const note=b&&(b.how||b.why)?`<p class="muted small t4-brief-note">'어떻게'와 '왜'는 ${crim?'공소장':'소장'}에 적힌 주장이며, 법정에서 밝혀질 때까지 사실로 정해진 것이 아닙니다.</p>`:'';
 return `<div class="t4-brief"><h4>한눈에 보기</h4><dl class="t4-6w">${rows.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${charge}${sides}${note}</div>`;
}
function dock(c,st){
 const t=st.trial4;if(st.verdict)return '';
 if(window.VerdictQuick?.on(t))return `<div class="t4-dock"><button class="btn outline" data-action="qkDeep">자세히 심리하기</button><button class="btn primary" data-action="qkGo">${t.quick?'이어서 재판하기':'재판 시작'} ▶</button></div>`;
 const wait=waiting(t),pending=t.cards.filter(pend).length,moreDays=!isDecision(c)&&t.daysDone<t.minDays+EXTRA_DAYS;
 if(wait&&t.daysDone>=t.minDays)return `<div class="t4-dock"><span class="small">${moreDays?`기일 더 열기: ${clock(t.nextAt)}부터 (${minsLeft(t)}분 남음)`:`다음 기일 ${clock(t.nextAt)} (${minsLeft(t)}분 남음)`}</span><button class="btn primary" data-action="t4tab" data-tab="verdict" data-sheet="1">판결하러 가기</button></div>`;
 if(t.daysDone>=t.minDays&&!sessionOpen(t))return '<div class="t4-dock"><span class="small">심리가 끝났어요</span><button class="btn primary" data-action="t4tab" data-tab="verdict" data-sheet="1">판결하러 가기</button></div>';
 if(!wait&&!sessionOpen(t)&&ui.t4tab==='case')return ''; // casePlay already renders the opening action
 if(!wait&&!sessionOpen(t))return `<div class="t4-dock"><span class="small">${esc(session(c,t.day))} · ${esc(dlabel(dateOf(t)))}</span><button class="btn primary" data-action="t4" data-kind="open">▶ ${esc(session(c,t.day))} 열기</button></div>`;
 if(wait)return `<div class="t4-dock"><span>⏳ ${esc(session(c,t.day))} · ${clock(t.nextAt)} (${minsLeft(t)}분 뒤)</span><button class="btn outline mini" data-action="tab" data-tab="courtList">다른 사건</button></div>`;
 if(ui.t4tab==='evidence'&&t.evidence.length){const e=t.evidence[ui.t4ev]||t.evidence[0],ob=(v,l)=>`<button class="t4-chip ${e.decision===v?'on':''}" data-action="t4" data-kind="decide" data-id="${esc(e.id)}" data-choice="${v}" ${e.decision===v?'disabled':''}>${l}</button>`;
  return `<div class="t4-dock t4-dock-ev"><span>이 증거를${e.decision?' ✔':''}</span>${ob('use','쓴다')}${ob('conditional','조건부')}${ob('exclude','뺀다')}</div>`}
 const main=pending?`<button class="btn primary" data-action="t4go" data-go="requests">상대 신청 ${pending}건 답하기</button>`
  :(moreDays||t.daysDone<t.minDays)?`<button class="btn primary" data-action="t4end">${t.daysDone>=t.minDays?'기일 더 열기':`${session(c,t.day)} 마치기`}</button>`
  :`<button class="btn primary" data-action="t4tab" data-tab="verdict" data-sheet="1">판결하러 가기</button>`;
 return `<div class="t4-dock"><span class="small">신문 ${t.qLeft}/${t.qpd||QPD}</span>${t.daysDone>=t.minDays&&moreDays&&!pending?`<button class="btn outline" data-action="t4tab" data-tab="verdict" data-sheet="1">판결</button>`:''}${main}</div>`;
}
function judgmentView(j){
 if(!j)return '';
 let n=0;const h=t=>`<p><b>${++n}. ${t}</b></p>`;
 return `<div class="t4-judgment"><h4>판결문</h4><p class="t4-order"><b>주문</b> ${esc(j.order)}</p>
 ${j.overview?.length?`<details class="t4-more t4-ov"><summary>${++n}. 사건의 개요 · 다툼 없는 사실</summary>`+j.overview.map(x=>`<p class="small">${esc(x)}</p>`).join('')+(j.undisputed?.length?`<p class="small"><b>다툼 없는 사실</b></p><ul class="small">${j.undisputed.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')+'</details>':''}
 ${h('인정 사실')}<ul>${j.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
 ${j.excluded.length?`<p><b>판단에서 뺀 자료</b></p><ul>${j.excluded.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}
 ${j.unused?.length?`<p class="small muted">재판부가 판결 이유로 삼지 않은 자료: ${j.unused.map(esc).join(', ')}.</p>`:''}
 ${h('쟁점별 판단')}${j.issues.map(i=>`<p class="small"><b>${esc(i.title)}</b> — ${esc(i.text)}</p>`).join('')}
 ${h('결론'+(j.sentencing?.length||j.conclusion.includes('선고')||j.conclusion.includes('인정한다')?'과 양형':''))}${j.sentencing?.length?`<ul class="small">${j.sentencing.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}<p class="small">${esc(j.conclusion)}</p>
 ${j.notice?`<p class="small muted">${esc(j.notice)}</p>`:''}</div>`;
}

/* v8.2: what the judgment did to the people (from npc_life_justice.applySentenced) */
/* v8.3: a case can say in its own words what the judgment did to each party (after.A/B.yes|no|part) */
function afterLines(c,st){
 const A=curOf(c)?.after,z=st.sentenced;if(!A||!z)return [];const key=z.side>0&&z.side<1&&A.A?.part!=null?'part':z.side>0?'yes':'no';
 return ['A','B'].map((k,i)=>{const x=A[k]?.[key];if(!x)return null;const id=c.who?.[i];return {id,text:`${NPC[id]?.name||(k==='A'?'피고인':'상대방')} — ${tell(c,st.trial4,x)}`}}).filter(Boolean);
}
function lifeAfter(st,c){
 const own=c?afterLines(c,st):[];
 if(own.length)return `<div class="t4-act"><small>판결 뒤 당사자들의 삶</small>${own.map(r=>`<p>${esc(r.text)}</p>`).join('')}</div>`;
 const fx=st.lifeConsequence?.effects||[];if(!fx.length)return '';
 const nm=id=>NPC[id]?.name||'당사자',man=n=>won(n);
 const line=e=>({수감:`${nm(e.npcId)} — 교정시설에 수감됐어요. 직장을 잃었고 살던 집을 떠났어요.`,life:`${nm(e.npcId)} — 무기징역으로 교정시설에 수감됐어요.`,death:`${nm(e.npcId)} — 사형이 확정돼 교정시설에 수감됐어요.`,
  집행유예:`${nm(e.npcId)} — 집행유예 ${e.years}년. 교도소에는 가지 않지만 전과가 남았어요.`,벌금:`${nm(e.npcId)} — 벌금 ${man(e.amount)}을 내야 해요.`,
  지급:`${nm(e.npcId)} — ${man(e.amount)}을 지급해야 해요.`,수령:`${nm(e.npcId)} — ${man(e.amount)}을 받게 됐어요.`,무죄:`${nm(e.npcId)} — 무죄로 일상에 돌아가요.`}[e.type]||'');
 const rows=fx.map(line).filter(Boolean);
 return rows.length?`<div class="t4-act"><small>판결 뒤 당사자들의 삶</small>${rows.map(r=>`<p>${esc(r)}</p>`).join('')}</div>`:'';
}
const pressLine=a=>`<p class="t4-headline"><small>${esc(a.frame)}</small><br><b>${esc(a.title)}</b><br>${esc(a.body)}</p>`;
function resultPanel(c,st){
 const t=st.trial4,f=t?.final;if(!f)return '';
 const reviewed=f.reviewShown||now()>=f.reviewAt,dk=f.desk;
 const groups={anger:'분노',sympathy:'동정',cynic:'냉소',legal:'법리 옹호',flaw:'법리 옹호'};
 const comments=(f.sns||[]).map(x=>`<div class="t4-sns ${x.pol==='+'?'pos':x.pol==='-'||x.pol==='?'?'neg':''}"><b>${esc(x.nick)}</b>${x.cluster?` <span class="t4-tag">${groups[x.cluster]||''}</span>`:''}<p>${esc(x.text)}</p><small>▲ ${x.likes}</small>${x.reply?`<div class="t4-reply">↳ <b>${esc(x.reply.nick)}</b> ${esc(x.reply.text)}</div>`:''}</div>`).join('');
 return `<section class="panel t4"><h3>📰 선고 이후</h3>${window.VerdictPlayLoop?.afterVerdict?.(c)||''}
 ${window.VerdictRun?.truthBlock?.(c,t)||''}
 ${window.VerdictV6?.truthPanel?.(c,t)||''}${(()=>{const later=quick(t)&&window.VerdictAI?.on&&!f.judgmentAI&&!f.judgmentAITried&&!f.judgmentLock;if(later&&!ui.modal)window.VerdictAI.judgment(c,t);if(!f.judgmentAI&&window.VerdictAI?.waitJudgment?.(c.id)){setTimeout(()=>{if(!ui.modal)render()},2000);return '<section class="t4-judgment"><p class="muted small">판결문을 정리하고 있어요…</p></section>'}
  if(!f.judgmentAI&&f.judgment&&!(later&&ui.modal))f.judgmentLock=true;return judgmentView(f.judgmentAI||f.judgment)})()}${lifeAfter(st,c)}
 <!-- itemised self-check kept in the save (f.items) and in the score only; not shown (v6.9) -->
 ${dk?`<h4>📋 판결 요약</h4><div class="t4-summary">${dk.summary.map(l=>`<div>${esc(l)}</div>`).join('')}</div>`:''}
 ${(()=>{const L=window.VerdictWorld?.press?.(c)||[];return L.length?`<h4>이 재판의 보도</h4>${[...L].reverse().map(pressLine).join('')}`:''})()}
 ${f.ending?`<div class="t4-act"><small>그 후</small><p>${esc(f.ending)}</p></div>`:''}
 <h4>💬 시민광장${dk?` · <span class="t4-mode ${dk.community.mode}">${esc(dk.community.label)}</span>`:''}</h4>${comments}</section>`;
}

/* The same six-tab courtroom view contract is used by local cases and
 * server-authoritative joint cases. Action data attributes remain scoped to
 * their engine; presenting a shared case never mutates S.cases.
 */
window.VerdictCourtSurface=Object.freeze({
 navigation(tabs,active,server=false){
  const escText=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  return '<nav class="t4-tabs t4-unified-tabs" aria-label="재판 화면">'+tabs.map(([key,label,badge])=>
   '<button type="button" class="t4-tab '+(key===active?'on':'')+'" '+
   (server?'data-court-tab="'+escText(key)+'"':'data-action="t4tab" data-tab="'+escText(key)+'"')+
   ' aria-current="'+(key===active?'page':'false')+'">'+escText(label)+
   (badge?'<i>'+escText(badge)+'</i>':'')+'</button>').join('')+'</nav>';
 },
 frame(header,nav,content,source='local',footer=''){
  return '<div class="court-play t4app" data-court-source="'+source+'"'+(source==='shared'?' data-world-native-root':'')+'><div class="t4-filebar">'+(header||'')+nav+'</div>'+
   '<div class="t4-page">'+(content||'')+'</div>'+(footer||'')+'</div>';
 }
});
/* ---------- court screen takeover ---------- */
const priorCourt=court;
let lastCaseId=null;
court=function(){
 if(ui.p4NativeCourt===true&&window.VERDICT_CONFIG?.p4SharedWorld===true&&window.VerdictSharedWorld?.nativeCourt)
  return window.VerdictSharedWorld.nativeCourt();
 const html=priorCourt(),x=current();
 if(!x||!html.includes('court-screen-hearing'))return html;
 if(!caseReady(x.c)){preloadSave();VC_().load(archId(x.c)).then(()=>render(),e=>{console.warn(e);toast('사건 기록을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.')});
  return `<section class="panel t4"><h3>사건 기록을 펼치는 중…</h3><p class="muted small">이 사건의 증거와 증인 기록을 불러오고 있어요.</p></section>`}
 const {c,st}=x,tpl=document.createElement('template');tpl.innerHTML=html;
 for(const sel of ['.compact-case-witness','.witness-exams','.trial-v32','.live-hearing-panel','.action-panel'])tpl.content.querySelectorAll(sel).forEach(n=>n.remove());
 tpl.content.querySelectorAll('section.panel').forEach(s=>{if(s.querySelector('[data-action="activateWitnesses"],[data-action="dramaAsk"],[data-action="witnessQuestion"]'))s.remove()});
 const grab=sel=>{const n=tpl.content.querySelector(sel);return n?n.innerHTML:''};
 const overview=tpl.content.querySelector('.case-narrative');
 if(overview){overview.classList.remove('court-play-overview');overview.querySelectorAll('h3').forEach(h=>h.remove())}
 const overviewHtml=overview?overview.innerHTML:'';
 const argsHtml=grab('.court-screen-arguments'),evidHtml=grab('.court-screen-evidence'),histHtml=grab('.court-screen-history');
 const header=tpl.content.querySelector('.court-play-header');
 if(header){const art=window.verdictCatArt?.(c);if(art){header.classList.add('has-art');header.style.setProperty('--hero',`url(${art})`)}}
 const t=st.verdict?st.trial4:ensure(c,st);
 if(lastCaseId!==c.id){lastCaseId=c.id;ui.t4ev=null;ui.t4w=null;ui.t4tab=st.verdict?'result':'case'}
 const tabs=t?tabsFor(c,st):[['case','사건'],['log','기록']];
 if(!tabs.some(v=>v[0]===ui.t4tab))ui.t4tab=tabs[0][0];
 const status=header?.querySelector('.court-play-status');
 if(status&&t)status.innerHTML=st.verdict?`<span>선고 완료</span><span>기일 ${t.daysDone}회</span>`:`<span>${esc(stage(c,st).short)}</span><span>${t.daysDone>t.minDays?`기일 ${t.daysDone}회 · 추가 심리`:`기일 ${t.daysDone}/${t.minDays}`}</span>`;
 const crim=isCriminal(c),who=c.who||[];
 const vless=curOf(c)?.victimless;
 const facts=[[crim?'피고인':'원고',NPC[who[crim?0:0]]?.name],vless?['피해자','따로 없음 (검사가 공소를 제기한 사건)']:[crim?(curOf(c)?.bRole||'피해자'):'피고',NPC[who[1]]?.name],['분류',c.tag],['상대 변호사',t?NPC[t.opponent]?.name:null],[crim?'죄명':'청구',crim?(chargeOf(c)?`${chargeOf(c).name} (${chargeOf(c).law})`:null):(claimOf(c)?`${won(claimOf(c).amount)} · ${tell(c,t,claimOf(c).what)}`:null)],[isDecision(c)?'신청':null,isDecision(c)?tell(c,t,curOf(c).decision.what):null],[isDecision(c)?'진행':'최소 기일',t?(isDecision(c)?'심리기일 1회 뒤 바로 결정':t.minDays+'회'):null],['증거·증인',t?`증거 ${t.evidence.length}건 · 증인 ${t.witnesses.length}명`:null]].filter(v=>v[1]);
 const cur=curOf(c),crimRole=isCriminal(c);
 const people=cur?`<h4>사람들</h4><div class="t4-people">
  <div class="t4-person">${nameBtn(who[0])}<span class="t4-tag">${crimRole?'피고인':'원고'}</span><p>${esc(tell(c,t,cur.people.A))}</p></div>
  ${cur.victimless?'':`<div class="t4-person">${nameBtn(who[1])}<span class="t4-tag">${crimRole?(cur.bRole||'피해자'):'피고'}</span><p>${esc(tell(c,t,cur.people.B))}</p></div>`}
  ${(t?.witnesses||[]).map(w=>`<div class="t4-person">${nameBtn(w.id)}<span class="t4-tag">증인 · ${esc(w.role)}</span>${w.story?`<p>${esc(w.story)}</p>`:''}</div>`).join('')}</div>`:'';
 const claims=cur?`<h4>양측의 주장</h4><div class="t4-claims"><p><b>${crimRole?'검찰':'원고'}</b> ${esc(tell(c,t,cur.claims[0]))}</p><p><b>${crimRole?'변호인':'피고'}</b> ${esc(tell(c,t,cur.claims[1]))}</p></div>`:'';
 const priorNews=(c.newsLifecycle==='reported'&&Array.isArray(S.news))
  ?S.news.filter(n=>n.caseId===c.id&&['incident','investigation'].includes(n.caseStage)).slice().reverse():[];
 const newsLink=priorNews.length
  ?`<div class="t4-news-thread"><p><b>이전에 뉴스에서 봤던 사건입니다.</b> 당시 보도와 지금 법정에서 인정할 사실은 다를 수 있습니다.</p>
  <details class="t4-more"><summary>이전 기사 ${priorNews.length}건 보기</summary>${priorNews.map(n=>`<p class="small"><b>${esc(n.title)}</b> · ${esc(day(n.week))}<span class="t4-article-line">${esc(n.body)}</span></p>`).join('')}</details></div>`
  :'';
 const play=!st.verdict&&t?casePlay(c,st,t,cur):['',''];
 const casePage=`<section class="panel t4 t4-case">${!st.verdict&&t?play[0]:''}<h3>무슨 사건인가?</h3>${c.appeal?`<div class="t4-appeal"><b>⚖ 항소심</b><p>1심: 같은 법원 ${esc(c.appeal.judgeName||'다른')} 판사 · "${esc(c.appeal.first?.label||'판결')}"${c.appeal.first?.sentence?` (${esc(c.appeal.first.sentence)})`:''} · 항소한 쪽: ${c.appeal.by==='d'?'피고인':'검찰'}</p><small>1심 기록과 같은 사건을 이 재판부가 다시 판단해요.</small></div>`:''}${briefCard(c,t)}${cur?`${briefOf(c)?'':`<p class="t4-logline">${esc(tell(c,t,cur.logline))}</p>`}${window.VerdictCareerLife?.echo?.(c)||''}${briefOf(c)?'':`<p>${esc(tell(c,t,cur.summary))}</p>`}`:(overviewHtml||`<p>${esc(c.sub||'')}</p>`)}${newsLink}
  ${c.lifeConnection?.npcId===c.who?.[0]&&c.lifeConnection.detail?`<p class="t4-life-thread"><b>다시 만난 인물</b> · ${esc(NPC[c.who[0]]?.name||'원고')} — ${esc(c.lifeConnection.detail)}. 현재 청구의 성립 여부는 별도로 판단합니다.</p>`:''}
  ${c.repeatDefendant?.personId===c.who?.[0]&&c.repeatDefendant.priorCaseId?`<p class="t4-life-thread"><b>다시 법정에 선 피고인</b> · ${esc(NPC[c.who[0]]?.name||'피고인')}은 ‘${esc(c.repeatDefendant.priorCaseName||c.repeatDefendant.priorCaseId)}’ 사건에서 내게 “${esc(S.cases[c.repeatDefendant.priorCaseId]?.trial4?.final?.label||'유죄')}” 판결을 받았어요. 이번은 다른 사건이라 증거로 다시 봐야 합니다.</p>`:''}
  <details class="t4-more t4-detail" ${ui.caseDetail===c.id?'open':''} data-detail="${esc(c.id)}"><summary>자세한 기록 — 핵심 쟁점 · 사건 설명 · 사람들 · 주장</summary>
  ${cur&&t?issueMemo(c,t,true):''}
  ${cur&&briefOf(c)?`<p>${esc(tell(c,t,cur.summary))}</p>`:''}
  <dl class="t4-facts">${facts.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
  ${(()=>{const F=window.VerdictMatchPlay?.factsOf?.(c);if(!F||!(F.timeline.length+F.facts.length))return '';const al=F.alleged?`<h4>${crimRole?'공소사실 — 검사가 주장하는 범행':isDecision(c)?'신청 이유 — 신청인이 주장하는 사정':'청구 원인 — 원고가 주장하는 사실'}</h4><p class="muted small">${crimRole?'검사가 법정에서 증명하겠다는 내용입니다. 아직 사실로 정해진 것은 아니에요.':'원고 쪽 주장입니다. 아직 사실로 정해진 것은 아니에요.'}</p><blockquote class="t4-excerpt">${esc(tell(c,t,F.alleged))}</blockquote>`:'';return al+`<h4>다툼 없는 사실</h4><p class="muted small">양쪽 모두 인정하는 사실입니다. 다툼은 이 사실들 사이에서 벌어집니다.</p><ul class="small mp-facts">${F.timeline.map(e=>`<li><b>${esc(e.at)}</b> ${esc(tell(c,t,e.what))}</li>`).join('')}${F.facts.map(x=>`<li>${esc(tell(c,t,x))}</li>`).join('')}</ul>`})()}
  ${cur?claims+people:(argsHtml?`<details class="t4-more"><summary>검사·변호인 주장 자세히 보기</summary><div>${argsHtml}</div></details>`:'')}
  </details>
  ${play[1]}
  ${!st.verdict&&t&&!waiting(t)&&!sessionOpen(t)&&!t.daysDone?`<button class="btn outline full mt" data-action="t4" data-kind="handoff">다른 재판부로 넘기기 <small>(하루 1건)</small></button>`:''}</section>`;
 const logPage=`<section class="panel t4"><h3>📋 재판 기록 요약</h3>${window.VerdictV6?.officerName?.()?`<p class="muted small">기록 정리 · 참여관 ${esc(window.VerdictV6.officerName())}</p>`:''}${t?recordSummary(c,t):'<p class="muted">아직 기록이 없습니다.</p>'}
  ${t?.log?.length?`<details class="t4-more"><summary>전체 기록 ${t.log.length}건</summary>${t.log.map(l=>`<p class="small"><b>${esc(session(c,l.day))} · ${esc(l.kind)}</b> ${esc(l.text)}</p>`).join('')}</details>`:''}</section>`;
 let page='';
 const wait=t&&waiting(t);
 if(ui.t4tab==='case')page=casePage;
 else if(ui.t4tab==='log')page=logPage;
 else if(ui.t4tab==='orders')page=ordersPage(c,t);
 else if(ui.t4tab==='result')page=resultPanel(c,st);
 else if(ui.t4tab==='day')page=dayPage(c,st);
 else if(ui.t4tab==='evidence'){const done=t.evidence.filter(e=>e.decision).length;page=`<section class="panel t4"><div class="t4-head"><h3>증거</h3><span class="t4-tag">결정 ${done}/${t.evidence.length}</span></div>${pager('evidence',t.evidence,e=>evidenceCard(e,t,wait,c),'증거')}</section>`}
 else if(ui.t4tab==='witness')page=`<section class="panel t4"><div class="t4-head"><h3>증인</h3><span class="t4-tag">오늘 남은 신문 ${t.qLeft}/${t.qpd||QPD}</span></div>${faceList(c,t,wait||!sessionOpen(t))}${pager('witness',t.witnesses,w=>witnessCard(w,t,wait,c),'증인')}${partyCard(c,t,wait||!sessionOpen(t))}</section>`;
  if(ui.t4tab==='witness')setTimeout(()=>{try{aiPrefetch(c,t,ui.t4w??0)}catch{}},0);
 else if(ui.t4tab==='verdict')page=verdictPage(c,st);
 if(ui.t4tab==='case'&&t&&!st.verdict){
  const evApi=window.VerdictHearingEvents;
  const opts=(evApi?.available(c,st,sessionOpen(t)&&!wait)||[]).filter(o=>o.id!=='defendant_question'||partyOf(c,t));
  const records=(st.hearingEvents||[]).map(v=>'<div class="t4-order-hist"><p><b>'+esc(v.id==='defendant_question'?'피고인 질문':v.id==='reflection'?'반성문':'합의·피해 회복')+'</b></p><p>'+esc(v.text)+'</p></div>').join('');
  if(opts.length||records)page+='<section class="panel t4"><h3>⚖ 당사자가 낸 자료</h3><p class="muted small">'+(isCriminal(c)?'피고인':'당사자')+' 쪽이 낸 자료와 진술은 공판 기록에 남습니다. 얼마나 믿을지는 재판장이 판단합니다.</p>'+opts.map(o=>'<button class="btn outline" style="margin:4px" data-action="t4hearing" data-id="'+esc(o.id)+'">'+esc(o.label)+'</button>').join('')+(records||'<p class="muted small">아직 진행한 이벤트가 없습니다.</p>')+'</section>';
 }

 const nav=window.VerdictCourtSurface.navigation(tabs,ui.t4tab);
 return window.VerdictCourtSurface.frame((header?header.outerHTML:'')+
   (window.VerdictVisuals?.scene(c,t,ui.t4tab,st.verdict?'선고 완료':stage(c,st).short)||''),
   nav,(window.VerdictVisuals?.event(c.id)||'')+page,'local',t?dock(c,st):'');
};
function swipeInit(){
 let sx=0,sy=0,box=null;
 document.addEventListener('touchstart',e=>{box=e.target.closest('.t4-pager');if(!box)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 document.addEventListener('touchend',e=>{if(!box)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){const kind=box.dataset.kind,key=kind==='evidence'?'t4ev':'t4w',n=Number(box.dataset.n);
   const i=Math.max(0,Math.min(n-1,(ui[key]||0)+(dx<0?1:-1)));if(i!==ui[key]){ui[key]=i;render()}}box=null},{passive:true});
}
swipeInit();
const priorRender=render;
if(typeof shell==='function'){const priorShell=shell;shell=function(c){return priorShell(c).replace(/<button[^>]*data-tab="home"[^>]*>[\s\S]*?<\/button>/g,'')}}
render=function(){if(ui.tab==='home')ui.tab='courtList';
 const sb=document.querySelector('.t4-sheet-body'),keep=sb&&ui.vsheet?{top:sb.scrollTop,step:ui.vstep,id:ui.vsheet}:null;   // a re-render must not throw the open verdict sheet back to the top
 patchPeople();priorRender();hideTechInfo();decorate();
 if(keep&&ui.vsheet===keep.id&&ui.vstep===keep.step){const nb=document.querySelector('.t4-sheet-body');if(nb)nb.scrollTop=keep.top}
 preloadSave();document.body.classList.toggle('t4-court',ui.tab==='court');if(ui.tab==='courtList')document.querySelectorAll('.bottom-nav [data-tab="court"],.nav-stack [data-tab="court"]').forEach(b=>b.classList.add('active'));if(ui.tab==='court'&&ui.t4tab&&ui.t4tab!=='case'&&!ui.modal)setTimeout(()=>{if(!ui.modal&&ui.tab==='court'&&!askRequests(false))askNotices(false)},0)};
// Expose the actual native court renderer to P4; shared_world.js has its own local render().
window.VerdictNativeCourtRender=()=>render();


/* v11.13: give the tablet and the people tab a reason to be opened. Everything below only READS game state (news, texts, trust)
 * and keeps three tiny "last seen" marks on the save (newsSeen, relSeen). New things show as a red count on the tab and as a
 * "새 소식" card on the court list; each line opens the right place. */
const trustNow=id=>S.relations?.[id]??30;
function newsUnseen(){const n=(S.news||[]).length;if(S.newsSeen==null)S.newsSeen=n;return Math.max(0,Math.min(n-S.newsSeen,9))}
function msgUnread(){try{return (window.VerdictWorld?.contacts?.()||[]).reduce((a,x)=>a+(x.unread>0?1:0),0)}catch{return 0}}
function relChanges(){
 const snap=S.relSeen||(S.relSeen=Object.fromEntries(Object.keys(S.relations||{}).map(id=>[id,trustNow(id)])));
 const out=[];
 for(const id of Object.keys(S.relations||{})){if(!NPC[id]||NPC[id].alive===false)continue;const was=snap[id];if(was==null){snap[id]=trustNow(id);continue}const d=Math.round(trustNow(id)-was);if(Math.abs(d)>=1)out.push({id,name:NPC[id].name,d})}
 return out.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d));
}
function markRelSeen(){S.relSeen=Object.fromEntries(Object.keys(S.relations||{}).map(id=>[id,trustNow(id)]))}
function artUnseen(){try{return window.VerdictMedia?.unseenArticles?.()||0}catch{return 0}}
function whatsNew(){
 const news=newsUnseen(),arts=artUnseen(),msgs=msgUnread(),rel=ui.tab==='people'?(ui.pmChanges||[]):relChanges();
 return {news,arts,msgs,rel,tablet:news+arts+msgs,people:rel.length};
}
function decorate(){
 document.querySelectorAll('.tv-tablet-body h2,.tv-tablet-body h3,.pm h2,.tv-ranking h2').forEach(h=>{const t=h.firstChild;if(t&&t.nodeType===3){const n=t.nodeValue.replace(/^[^\p{L}\p{N}]+/u,'');if(n!==t.nodeValue)t.nodeValue=n}});   // titles without emoji
 const w=whatsNew(),dot=(sel,n)=>{if(!n)return;document.querySelectorAll(sel).forEach(el=>{if(el.querySelector('.nav-dot'))return;const i=document.createElement('i');i.className='nav-dot';i.textContent=n>9?'9+':String(n);i.setAttribute('aria-label',`새 소식 ${n}건`);el.appendChild(i)})};
 dot('.bottom-nav [data-tab="tablet"] span, .nav-stack [data-tab="tablet"] i',w.tablet);
 dot('.bottom-nav [data-tab="people"] span, .nav-stack [data-tab="people"] i',w.people);
 dot('.tv-tablet-app[data-sub="news"] span',w.news+w.arts);
 dot('.tv-tablet-app[data-sub="messages"] span',w.msgs);
 /* seeing it clears it (after the badge above was drawn for this visit) */
 if(ui.tab==='tablet'&&ui.tabletTab==='news'&&S.newsSeen!==(S.news||[]).length){S.newsSeen=(S.news||[]).length;try{save()}catch{}}
 if(ui.tab==='tablet'&&ui.tabletTab==='news'&&w.arts){window.VerdictMedia?.markArticlesSeen?.();try{save()}catch{}}
 if(ui.tab==='people'){if(!ui.pmChanges)ui.pmChanges=relChanges();if(ui.pmChanges.length){markRelSeen();try{save()}catch{}}}else ui.pmChanges=null;
}
function patchPeople(){if(typeof people!=='function'||people.__v13)return;const priorPeople=people;people=function(){
 if(!ui.pmChanges)ui.pmChanges=relChanges();
 const ch=ui.pmChanges,top=`<section class="panel pm-changes" aria-label="최근 변화"><div class="t4-news-head"><b>최근 변화</b>${ch.length?`<span>${ch.length}명</span>`:''}</div>${ch.length?ch.slice(0,5).map(r=>`<button type="button" class="t4-nrow" data-action="npc" data-id="${esc(r.id)}"><i class="${r.d>0?'up':'down'}">${r.d>0?'▲':'▼'} ${Math.abs(r.d)}</i><span>${esc(r.name)}${r.d>0?'과(와) 가까워졌어요':'의 신뢰가 떨어졌어요'}</span><em aria-hidden="true">›</em></button>`).join(''):'<p class="muted small">아직 달라진 관계가 없어요. 판결을 내리면 사람들의 신뢰가 달라져요.</p>'}</section>`;
 return top+priorPeople()};people.__v13=true}
function newsCard(){
 const w=whatsNew(),rows=[];
 for(const n of (S.news||[]).slice(0,Math.min(w.news,2)))rows.push(['기사',n.title||'새 기사','tablet','news']);
 if(w.arts)rows.push(['기사',`새 기사 ${w.arts}건이 올라왔어요`,'tablet','news']);
 if(w.msgs)rows.push(['메시지',`읽지 않은 대화 ${w.msgs}건`,'tablet','messages']);
 for(const r of w.rel.slice(0,2))rows.push(['인맥',`${r.name} · 신뢰 ${r.d>0?'▲':'▼'}${Math.abs(r.d)}`,'people','']);
 if(!rows.length)return '';
 return `<section class="t4-news" aria-label="새 소식"><div class="t4-news-head"><b>새 소식</b><span>${w.tablet+w.rel.length}건</span></div>${rows.map(([k,t,tab,sub])=>`<button type="button" class="t4-nrow" data-action="${sub?'tablet':'tab'}" data-tab="${tab}" ${sub?`data-sub="${sub}"`:''}><i>${k}</i><span>${esc(String(t).length>40?String(t).slice(0,39)+'…':String(t))}</span><em aria-hidden="true">›</em></button>`).join('')}</section>`;
}
/* Case numbers (proc-2027-000012), incident dates in titles and similar bookkeeping are not for players. */
function hideTechInfo(){
 const root=document.querySelector('main');if(!root)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),hits=[];
 for(let n=w.nextNode();n;n=w.nextNode()){if(/proc-\d{4}-\d+|사건번호|\(\d{4}\.\d{1,2}\.\d{1,2}\)\s*$/.test(n.nodeValue))hits.push(n)}
 for(const n of hits){n.nodeValue=n.nodeValue.replace(/\s*·?\s*사건번호\s*proc-[\w-]+\s*·?/g,' ').replace(/\s*·?\s*proc-\d{4}-\d+/g,'').replace(/^사건 ?$/,'').replace(/\s*\(\d{4}\.\d{1,2}\.\d{1,2}\)\s*$/,'')}
}
/* v11.9: the court list is the landing page, laid out like a departure board: one fixed-column row per case
 * ([기일 n/m] [사건명 · 분야] [상태 ›]) with a slim route under it. No case numbers, dates or versions: nothing a player has to read. */
const plainName=n=>String(n||'').replace(/\s*\(\d{4}\.\d{1,2}\.\d{1,2}\)\s*$/,'');
function boardRow(c,st){
 const t=st.trial4,g=stage(c,st),n=t?t.minDays:0,done=t?Math.min(t.daysDone,n):0,open=t&&sessionOpen(t)&&!waiting(t),ready=t&&t.daysDone>=n;
 const at=t?Math.min(n+1,done+(open&&!ready?.5:0)):0,cur=t?(ready?n+1:done+(open?1:0)):0;
 const dots=t?Array.from({length:n+2},(_,k)=>`<i class="${k<=done?'d':''}${k===cur&&k>0?' c':''}"></i>`).join(''):'';
 const kind=(c.kind==='criminal'?'형사':'민사·가사')+(c.tag&&!plainName(c.name).startsWith(c.tag)?` · ${String(c.tag).replace(/^(형사|민사|가사)\s*[·:]\s*/,'')}`:'');
 return `<button type="button" class="t4-brow ${g.k}" data-action="openCase" data-id="${esc(c.id)}">
  <span class="t4-bn" aria-label="기일 ${done}/${n}"><b>${t?done:'-'}</b><small>/${t?n:'-'}</small></span>
  <span class="t4-bt"><strong>${esc(plainName(c.name))}</strong><small>${esc(kind)}</small></span>
  <span class="t4-bs">${esc(g.short||g.text)}<em aria-hidden="true">›</em></span>
  ${t?`<span class="t4-lite" style="--f:${(at/(n+1)).toFixed(3)}" aria-hidden="true">${dots}</span>`:''}</button>`;
}
function landing(html){
 if(window.VerdictMonth?.pre?.()||!S.ended&&window.VerdictDestiny?.out?.())return `<div class="t4-landing">${window.VerdictMonth.home()}</div>`;
 const sum=html.match(/<p class="t4-sumline">[\s\S]*?<\/p>/),over=S.ended&&window.VerdictRun.on(),inbox=over?['']:html.match(/<div class="mt"><section class="panel tv-inbox">[\s\S]*?<\/section><\/div>/);
 if(!inbox)return html;
 const open=openCases().filter(c=>S.cases[c.id]&&!S.cases[c.id].verdict);
 const rows=open.map(c=>boardRow(c,S.cases[c.id])).join('');
 const board=`<section class="t4-board" aria-label="진행 중인 재판"><div class="t4-board-head"><b>진행 중인 재판</b><span>${open.length}건</span></div><div class="t4-bcols" aria-hidden="true"><span>기일</span><span>사건</span><span>상태</span></div>${rows||'<p class="t4-bempty">진행 중인 재판이 없어요. 아래에서 새 사건을 고르세요.</p>'}</section>`;
 const strip=`<p class="t4-strip">${sum?sum[0].replace(/^<p class="t4-sumline">|<\/p>$/g,''):''}</p>`;
 return `<div class="t4-landing">${window.VerdictPlayLoop?.firstCard?.()||''}${window.VerdictMonth?.home()||''}${window.VerdictRun?.homeCard?.()||''}${over?'':board}${inbox[0]}${over?'':window.VerdictLifeUI?.card?.()||''}${window.VerdictRun?.livesCard?.()||''}${newsCard()}${strip}</div>`;
}
/* Case list: plain words and the v4 trial-day counter. */
if(typeof courtList==='function'){
 const priorList=courtList;
 courtList=function(){
  let html=priorList();
  if(window.VerdictDockPanel){const k=html.indexOf('</h1>');if(k>0){const e=html.indexOf('</div></div>',k);const at=e>0?e+12:k+5;html=html.slice(0,at)+'<div class="mt">'+window.VerdictDockPanel()+'</div>'+html.slice(at)}}
  const reviews=(S.careerReviews||[]).filter(x=>x.endWeek<=S.week);
  const latest=reviews.at(-1);
  const line=`<p class="t4-sumline"><span>미완료 <b>${openCases().length}</b></span><span>완료 <b>${completed().length}</b></span><span>정기 평가 <b>${esc(latest?.rating||'예정')}</b></span></p>`;
  html=line+html;
  html=html.replace('접수된 사건을 확인하고 이번 주 심리할 사건을 선택하세요.','맡은 사건을 골라 재판을 이어가세요.')
   .replace(/<div class="stat-card"><label>금주 심리 여력<\/label><strong>[^<]*<\/strong><\/div>/,`<div class="stat-card"><label>9개월 정기 평가</label><strong>${esc(latest?.rating||'평가 예정')}</strong></div>`)
   .replace(/<div class="grid three mt2">(?:<div class="stat-card"><label>[^<]*<\/label><strong>[^<]*<\/strong><\/div>){3}<\/div>\s*/,'') // only the three stat cards: the summary line above replaces them
   .replace(/시간을 진행해 보세요\./,'새 사건은 언제나 기다리고 있어요.')
   .replace(/가상 시간이 진행되면/,'시간이 흐르면');
  if(window.VERDICT_CONFIG?.p4SharedWorld===true&&window.VerdictSharedWorld?.courtListEntry)
   html=html+window.VerdictSharedWorld.courtListEntry();
  html=html.replace(/data-id="([^"]+)"([\s\S]*?)심리 \d\/3/g,(m,id,mid)=>{const c=CASES.find(x=>x.id===id),st=S.cases[id],t=st?.trial4,g=c&&stage(c,st);return `data-id="${id}"${mid}<span class="t4-st ${g?.k||''}">${esc(g?.text||'재판 전')}</span>${t?` · 기일 ${t.daysDone}/${t.minDays}`:''}`});
  return landing(html);
 };
}

/* ---------- clicks ---------- */
const priorClick=clicker;
clicker=function(e){
 const el=e.target.closest('[data-action]');
 const a=el?.dataset.action;

 if(a==='t4exchange'){e.preventDefault();const x=current(),t=x?.st?.trial4;if(!t)return;
  const card=t.cards.find(v=>String(v.id)===el.dataset.id);if(!card)return;
  const lines=cardText(card,t,x.c);
  if(!lines.reason||!lines.opinion)return;
  el.disabled=true;el.textContent='양측이 말을 정리하는 중…';
  Promise.resolve(window.VerdictAI?.exchange?.(x.c,t,card.id,lines.reason,lines.opinion)).then(ok=>{if(!ok)toast('양측 모두 앞서 한 말에서 더 덧붙이지 않았어요.')}).catch(()=>toast('양측 모두 앞서 한 말에서 더 덧붙이지 않았어요.')).finally(()=>render());
  return}
 if(a==='t4hearing'&&el.dataset.id==='defendant_question'){e.preventDefault();const x=current();if(!x)return;ui.t4tab='witness';ui.partyOpen=x.c.id;render();document.querySelector('details.t4-party')?.scrollIntoView({block:'center'});return}
 if(a==='t4hearing'){e.preventDefault();const x=current();if(!x)return;try{const item=window.VerdictHearingEvents.apply(x.c,x.st,el.dataset.id,sessionOpen(x.st.trial4)&&!waiting(x.st.trial4),x.st.trial4?.seed||String(S.rng||0));save();render();toast('공판 기록에 반영했습니다.')}catch(err){toast(err.message)}return}
 if(a==='t4scene'){e.preventDefault();if(el.dataset.do==='resume'){ui.modal=null;sceneAct(el);return}if(el.dataset.do==='toggle'){S.timelineTrial=!timelineOn();save();ui.sceneFlow=false;render();if(timelineOn()){const x=current(),t=x?.st.trial4;if(t&&sessionOpen(t)&&!waiting(t))kickScene()}return}sceneAct(el);return}
 if(a==='t4next'){e.preventDefault();ui.modal=null;if(el.dataset.go==='open'){act('open');return}const x=current();if(!x)return;ui.t4tab='verdict';if(recapGate())return;ui.vsheet=x.c.id;ui.vstep=0;render();window.scrollTo({top:0,behavior:'instant'});return}
 if(a==='t4'){e.preventDefault();act(el.dataset.kind,el.dataset.id,el.dataset.choice);return}
 if(a==='t4end'){e.preventDefault();if(el.dataset.ok){ui.modal=null;endDay()}else confirmEnd();return}
 if(a==='tab'&&el.dataset.tab==='court'&&el.closest('.bottom-nav,.nav-stack')){e.preventDefault();changeTab('courtList');return}
 if(a==='t4go'){e.preventDefault();const go=el.dataset.go;if(go==='requests'){askRequests(true);return}ui.modal=null;if(go==='end'){confirmEnd();return}ui.t4tab=go;render();window.scrollTo({top:0,behavior:'instant'});return}
 if(a==='t4tab'){e.preventDefault();if(el.dataset.sheet&&recapGate())return;ui.t4tab=el.dataset.tab;
  /* '판결' after a session: straight into the verdict window, not just the tab */
  if(el.dataset.sheet){const x=current();if(x&&x.st.trial4&&x.st.trial4.daysDone>=x.st.trial4.minDays&&!x.st.verdict){ui.vsheet=x.c.id;ui.vstep=vstate(x.c).opt?(ui.vstep||0):0}}
  render();window.scrollTo({top:0,behavior:'instant'});return}
 if(a==='t4page'){e.preventDefault();const key=el.dataset.kind==='evidence'?'t4ev':'t4w';ui[key]=Number(el.dataset.i)||0;render();document.querySelector('.t4-pager')?.scrollIntoView?.({block:'nearest'});return}
 if(a==='t4clerk'){e.preventDefault();const x=current();if(!x)return;const v=el.dataset.v;
  ui.clerk=v==='close'?null:{case:x.c.id,view:v==='open'?(ui.clerk?.view||null):(ui.clerk?.view===v?null:v)};render();return}
 if(a==='t4sheet'){e.preventDefault();const x=current();if(!x)return;const v=el.dataset.v;
  if(v==='open'&&recapGate())return;
  if(v==='open'){ui.vsheet=x.c.id;ui.vstep=vstate(x.c).opt?(ui.vstep||0):0}else if(v==='close')ui.vsheet=null;else ui.vstep=Number(v)||0;
  render();document.querySelector('.t4-sheet-body')?.scrollTo?.(0,0);return}
 if(a==='t4verdict'){e.preventDefault();const cx=current();if(!cx)return;const first=!vstate(cx.c).opt;askVerdict(el.dataset.id);if(first&&ui.vsheet){ui.vstep=1;render()}return}
 if(a==='t4v'){e.preventDefault();const x=current();if(x)tweak(x.c,el.dataset.k,el.dataset.v);if(x&&el.dataset.k==='preset'&&ui.vsheet&&!el.dataset.stay){ui.vstep=(ui.vstep||0)+1;render();document.querySelector('.t4-sheet-body')?.scrollTo?.(0,0)}return}
 if(a==='t4confirm'){e.preventDefault();confirmVerdict();if(S.cases[ui.caseId]?.verdict)ui.vsheet=null;return}
 if(a==='verdict'||a==='courtStep'||a==='livePostpone'){e.preventDefault();return}
 return priorClick(e);
};

/* ---------- person cards: anyone named in court opens their card ---------- */
function nameBtn(id,fallback=''){const p=NPC[id];return p?`<button class="t4-name t4-who" data-action="npc" data-id="${esc(id)}">${esc(p.name)}<i>›</i></button>`:`<b>${esc(fallback)}</b>`}
const STYLE_NOTE={aggressive:'몰아붙이는 신문과 잦은 이의 제기로 흐름을 가져가려 한다.',delay:'기일 연기와 추가 신청으로 시간을 끄는 편이다.',meticulous:'증거 하나하나의 수집 경위를 따지는 꼼꼼한 스타일이다.',media:'법정 밖 여론과 기사까지 계산해서 움직인다.',none:''};
/* What this person has been and said in my courtroom, case by case. */
function courtRecord(id){
 const out=[];
 for(const c of CASES){const st=S.cases[c.id],t=st?.trial4;if(!t)continue;
  const crim=isCriminal(c),wi=(t.witnesses||[]).findIndex(w=>w.id===id);
  let role=null;
  if(c.who?.[0]===id)role=crim?'피고인':'원고';else if(c.who?.[1]===id)role=crim?'피해자':'피고';
  else if(t.opponent===id)role=crim?'변호인':'피고 대리인';else if(c.side?.[0]===id)role=crim?'검사':'원고 대리인';
  else if(wi>=0)role='증인 · '+(t.witnesses[wi].role||'');
  if(!role)continue;
  const cur=curOf(c),lines=[];
  if(cur&&(c.who?.[0]===id||c.who?.[1]===id)){const k=c.who[0]===id?'A':'B';if(cur.people?.[k])lines.push(`<p>${esc(tell(c,t,cur.people[k]))}</p>`)}
  if(wi>=0){const w=t.witnesses[wi];if(w.story)lines.push(`<p>${esc(w.story)}</p>`);
   const qa=(w.askedIds||[]).map(qid=>{const q=qById(c,t,wi,qid);return q?`<p class="t4-said">“${esc(answerOf(c,t,wi,q).text)}”</p>`:''}).filter(Boolean);
   lines.push(qa.length?`<p class="muted small">법정에서 한 말</p>${qa.slice(-4).join('')}`:'<p class="muted small">아직 증언대에 서지 않았습니다.</p>')}
  if(t.opponent===id){const r=NPC[id]?.vsJudge;lines.push(`<p>${esc(T.LABEL.style[t.style]||'')} — ${esc(STYLE_NOTE[t.style]||'')}</p>`);if(r&&(r.win+r.lose))lines.push(`<p class="muted small">내 법정 전적 ${r.win}승 ${r.lose}패</p>`)}
  out.push(`<div class="t4-rec"><b>${esc(shortName(c))}</b> <span class="t4-tag">${esc(role)}</span>${st.verdict?' <span class="muted small">· 선고됨</span>':''}${lines.join('')}</div>`);
 }
 return out.slice(0,3).join('');
}
function addToModal(html){if(!html||!ui.modal)return;const k=ui.modal.lastIndexOf('<div class="modal-actions">');if(k<0)return;
 const end=ui.modal.lastIndexOf('</div>',k);ui.modal=ui.modal.slice(0,end)+html+ui.modal.slice(end);render()}
const priorPopup=popupNPC;
popupNPC=function(id){priorPopup(id);const rec=courtRecord(id);if(rec)addToModal(`<h4>⚖ 내 법정에서</h4><div class="t4-recs">${rec}</div>`)};

/* ---------- heartbeat ---------- */
function opened(){
 let any=null;
 for(const c of CASES){const st=S.cases[c.id],t=st?.trial4;if(!t||st.verdict||!t.nextAt||waiting(t)||t.openedSeen===t.day)continue;
  t.openedSeen=t.day;if(t.daysDone<t.minDays+EXTRA_DAYS)any=any||c}
 if(any)toast(`🔔 ${shortName(any)} · ${session(any,S.cases[any.id].trial4.day)}이 열렸어요`);
 return !!any;
}
setInterval(()=>{
 const changed=tick()|opened();
 if(ui.modal||ui.vsheet)return;   // never redraw under an open verdict sheet
 const x=ui.tab==='court'&&current(),t=x&&x.st.trial4;
 const listWait=(ui.tab==='home'||ui.tab==='courtList')&&CASES.some(c=>{const q=S.cases[c.id]?.trial4;return q&&!S.cases[c.id].verdict&&waiting(q)});
 if(changed||listWait||(t&&(waiting(t)||(t.final&&!t.final.reviewShown))))render();
 if(x&&!ui.modal)askRequests(false);
},30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tick()&&!ui.modal)render()});
setTimeout(()=>{if(tick()&&!ui.modal)render()},1500);

window.VerdictMatchPlay?.bind({namesOf,setSex,setAge,setJob,session,dlabel,dateOf,sessionOpen,waiting,openSession,addLog,finish,DAY_WAIT,EXTRA_DAYS,minsLeft,clock,today});
window.VerdictTrialPlay={
 missedOf,truthText,
 /* what the light trial needs of the courtroom: the same functions, no copies */
 quick:{P,name:wName,role:(c,t,i)=>{const d=wDetail(c,i);return d?.role?tell(c,t,d.role):t.witnesses[i].role},rows:evRows,sensed,worthAsking,exists,partyOf,askParty,faceOff,addLate,label:plainLabel,
  decide(c,t,e,choice){e.decision=choice;if(choice==='conditional')condOf(c,t,e);if(choice!=='use'&&e.flawType!=='none')e.publicFlaw=true;addLog(t,'증거',`${e.title}: ${T.LABEL.decision[choice]}`)},
  extra:c=>Math.max(-1,Math.min(2,qpdOf(c)-(isCriminal(c)?QPD:8))),
  voices(c,t){const au=window.VerdictSheets?.story?.[c.contentPack?.archetypeId],b=briefOf(c),cur=curOf(c);return ['A','B'].map((k,i)=>tell(c,t,au?.['claim'+k]||b?.['claim'+k]||cur?.claims?.[i]||''))},
  state:vstate,setOption,spec:sentenceSpec,problems:legalProblems,sentence:sentenceOf,months:legalMonths,addons:addonsOf,remedies:remediesOf},
 /* v13.2: enter the case on screen in the scene flow — open the hearing, or go on from where it stands */
 briefOf,heardText,
 start(){const x=current();if(!x||x.st.verdict)return;const t=ensure(x.c,x.st);if(window.VerdictQuick?.on(t)){window.VerdictQuick.go(x.c);return}if(!t||waiting(t))return;if(!sessionOpen(t)){act('open');return}t.scenePaused=false;save();ui.sceneFlow=true;kickScene()},
 evLine,ensure,tick,stage,REPORTERS,session,curOf,tell,openSession,dlabel,addToModal,orders:{available:availableOrders,issue:issueOrder,resolve:resolveOrders,state:nodeState},qById,questions:(c,t,i)=>questionsOf(c,t,i),ask:askQuestion,confront,conflicts,evDetail,issuesOf,clashPair,moment:momentOf,citables,confirm:confirmVerdict,clerk:{notes:clerkNotes,gaps:clerkGaps,law:clerkLaw,legalProblems,draftAdvice}};
})();
