/* THE VERDICT — world sheets in the game (v8.1).
 * Cases written as world sheets (world_sheets.js) are tried with the SAME courtroom as every other case: trial_play.js
 * and its six pages (사건 · 기일 · 증거 · 증인 · 주문 · 판결). This module is the bridge: toCurated() turns a sheet into
 * the written-case shape trial_play.js already reads — first-day records become the evidence cards, the other records
 * become the judge's orders (with each world's text), the sheet's people become the witnesses (their answers follow the
 * locked truth: did · didnt · reason), the accused's own account becomes the party questions. Sheets that are not one of
 * the 60 written cases are added to VerdictCurated.cases and to the offer pool; written cases keep their own text.
 * The sheet's fixed timeline is shown on the case page as 다툼 없는 사실 (factsOf).
 * A trial saved in v8.0 with t.match (the match-engine screen, now only in dev/) and no verdict is restarted in the normal courtroom (reset). */
'use strict';
(()=>{
const SH=window.VerdictSheets;
if(!SH)return;
let I=null;
const sheetById=id=>{const s=SH.cases[id];return s&&!s.stub?s:null};   // an index stub (v8.2.3) is not a sheet until loaded
/* v8.2.3: with the index build, each full sheet is fetched from case-data/ when its case is assigned or opened */
const sheetLoads={};
const fetchSheet=id=>sheetLoads[id]??=fetch(`./case-data/sheet-${id}.json`).then(r=>{if(!r.ok)throw new Error('sheet '+id+' '+r.status);return r.json()}).then(g=>{/* the year is moved here, once: what toCurated makes of it is marked fromSheet and not moved again (curated_index.js) */SH.cases[id]=g=window.VerdictEra?window.VerdictEra.shift(id,g):g;return g}).finally(()=>{delete sheetLoads[id]});
const archOf=c=>c?.contentPack?.archetypeId||c?.story?.packOrigin?.id;
/* scripted-trial regression tests switch the sheet cases off for themselves (localStorage verdict_match_off=1) */
const off=(()=>{try{return localStorage.getItem('verdict_match_off')==='1'}catch{return false}})();
const sheetOf=c=>off?null:sheetById(archOf(c));
const curated=c=>!!window.VerdictCurated?.cases[archOf(c)];
const crim=s=>s.card.kind==='criminal';
const person=(s,k)=>s.people.find(p=>p.key===k);
const isToken=n=>/^\{[A-Z]\d?\}$/.test(String(n||''));
const TR=['did','didnt','reason'];

/* ---------- sheet → written-case shape (what trial_play.js reads) ---------- */
const plainLegal=x=>{const parts=String(x).split(/(?<=\.)\s+| — /).filter(p=>!/쟁점|징계 사안/.test(p));return parts.join(' — ').replace(/[.。]$/,'')};
const per=f=>{const v=Object.fromEntries(TR.map(t=>[t,f(t)]));return v.did===v.didnt&&v.did===v.reason?v.did:v};
/* the sheet's third person into what a witness would say (the same words as match_engine.js, which only dev/ loads) */
const ENDS=[[/했다는 것$/,'했습니다'],[/다는 것$/,'습니다'],[/본 것$/,'봤습니다'],[/한 것$/,'했습니다'],[/않은 것$/,'않았습니다'],[/놓친 것$/,'놓쳤습니다'],[/준 것$/,'줬습니다'],[/만진 것$/,'만졌습니다'],[/모습$/,'모습을 기억합니다'],
 [/전부$/,'전부입니다'],[/통화$/,'통화했습니다'],[/(도착|확인|발송|신고|이동|퇴실|입실|출근|퇴근)$/,'$1했습니다'],[/있음$/,'있습니다'],[/없었음$/,'없었습니다'],[/었음$/,'었습니다'],[/았음$/,'았습니다'],[/였음$/,'였습니다'],[/봄$/,'봤습니다'],[/들음$/,'들었습니다'],[/들어옴$/,'들어왔습니다'],[/나옴$/,'나왔습니다'],[/내려옴$/,'내려왔습니다'],[/올라옴$/,'올라왔습니다'],[/옴$/,'왔습니다'],[/잠$/,'잤습니다'],[/탐$/,'탔습니다'],[/감$/,'갔습니다'],[/엶$/,'열었습니다'],[/놓음$/,'놓았습니다'],[/때렸음$/,'때렸습니다'],[/줌$/,'줬습니다'],[/앎$/,'압니다'],[/느낌$/,'느꼈습니다'],
 [/없음$/,'없습니다'],[/않음$/,'않습니다'],[/못함$/,'못합니다'],[/믿음$/,'믿습니다'],[/생각함$/,'생각했습니다'],[/확인함$/,'확인했습니다'],[/진술함$/,'진술했습니다'],[/함$/,'했습니다'],[/됨$/,'됩니다'],[/임$/,'입니다'],[/것$/,'것입니다']];
function speak(text){
 return String(text||'').replace(/^자기가 /,'제가 ').replace(/([ ,])자기가 /g,'$1제가 ').split(/(?<=[.。])\s+|(?<=것),\s+/).map(s=>s.trim().replace(/[.。]$/,'')).filter(Boolean).map(s=>{const m=/([가-힣])음$/.exec(s);if(m&&(m[1].charCodeAt(0)-0xAC00)%28===20)return s.slice(0,-1)+'습니다.';   // past tense ~었음/~했음/~갔음 → ~습니다
  for(const [re,to] of ENDS)if(re.test(s))return s.replace(re,to)+'.';return /[다요]$/.test(s)?s+'.':s+'입니다.'});
}
const said=x=>speak(x);
const halfOf=(arr,first)=>{const k=Math.ceil(arr.length/2);return (first?arr.slice(0,k):arr.slice(k).length?arr.slice(k):arr).join(' ')};
const sideOfBy=by=>/검찰|원고|신청/.test(by||'')?'p':'d';
const FLAW=[[/영장|무단|몰래|동의 없이|임의제출 범위|규정 없이|알리지 않고/,'illegal'],[/사본|요약|복원|잘라|편집|캡처/,'source']];
/* v8.6.3: the three standard questions follow who the witness is — a police officer is asked what was found on
 * arrival, a doctor about the patient, an appraiser about the method, family about the household — instead of the
 * same three lines for everyone. Order matters (형사 before 형, 감정인 before 사람). */
const ASK=[
 [/경찰|경관|순경|지구대|출동/,[['현장에 도착했을 때 무엇을 확인하셨습니까?','신고를 받은 때부터 현장 조치까지 순서대로 말해 주세요.','이 사건 사람들을 출동 전에 알고 있었습니까?']]],
 [/수사관|포렌식|형사/,[['수사하면서 무엇을 확인하셨습니까?','어떤 자료를 언제, 어떤 순서로 살펴보셨습니까?','이 사건 사람들을 수사 전에 알고 있었습니까?']]],
 [/감정|감식|기술사|기술자|분석|연구자|연구원|전문가|전문의|부검|건축사|평가|개발자|복원가|예보관/,[['무엇을 살펴보고 어떤 결론을 내리셨습니까?','어떤 자료를 어떤 순서와 방법으로 살펴보셨습니까?','이 일을 누가 맡겼고, 당사자와 따로 아는 사이입니까?'],['살펴본 결과를 쉽게 설명해 주세요.','확인하는 데 무엇을 썼고, 어디까지 확인할 수 있었습니까?','당사자 어느 쪽과 일로 얽힌 적이 있습니까?']]],
 [/의사|주치의|간호사|요양보호사|구급|응급|위생사|수의사|상담사/,[['처음 봤을 때 상태가 어땠습니까?','진료하고 조치한 순서를 말해 주세요.','당사자를 진료 말고 따로 아는 사이입니까?']]],
 [/교사|담임|조교|사감|교감|교수|학과|학생|동아리|부원|후배|선배|생활지도원/,[['그 무렵 학교에서 무엇을 보고 들으셨습니까?','그 일을 언제 처음 알았고, 그 뒤 어떻게 됐습니까?','당사자와 학교에서 어떤 사이였습니까?']]],
 [/코치|선수|주심|심판|세컨드|관장/,[['그 경기(훈련) 때 무엇을 보셨습니까?','그 장면이 어떤 순서로 이어졌는지 말해 주세요.','당사자와 운동하며 어떤 사이였습니까?']]],
 [/친구|동창|동기|지인|연인|주선자|일행|동행인?/,[['그 무렵 당사자에게서 무엇을 듣거나 보셨습니까?','그 이야기를 언제, 어떤 상황에서 들으셨습니까?','당사자와 얼마나 가까운 사이입니까?']]],
 [/어머니|아버지|형제|자매|남매|누나|언니|오빠|동생|배우자|아내|남편|아들|딸|자녀|사촌|삼촌|이모|고모|조카|할머니|할아버지|가족|보호자|둘째|첫째|막내|맏이|^형$/,[['그 무렵 집안에서 어떤 일이 있었는지 말해 주세요.','그 일을 언제 처음 알게 됐고, 그 뒤 어떻게 됐습니까?','당사자들과 가족으로서 어떤 사이였습니까?']]],
 [/은행|대출|보험|주무관|공무원|구청|시청|등기|중개사|세무사|회계사|법무사|변호사|공증|조사관|감독관|원무|역무원|사회복지사|상담원|위원|준법감시인|설계사/,[['맡아 처리한 서류나 기록에 무엇이 남아 있습니까?','언제, 어떤 절차로 처리하셨습니까?','당사자를 업무 말고 따로 아는 사이입니까?'],['그 일을 맡았을 때 무엇을 확인하셨습니까?','처리한 날짜와 순서를 말해 주세요.','당사자 어느 쪽과 따로 연락한 적이 있습니까?']]],
 [/투자자|상대방|소유자|혐의자|채권자|참여자|관계인|받은 사람/,[['그 일과 관련해 직접 겪은 일을 말해 주세요.','그 일이 언제, 어떤 순서로 있었습니까?','당사자와 어떤 거래나 이해관계가 있었습니까?']]],
 [/이웃|주민|목격|행인|손님|운전자|기사|승객|경비원?|관리인|편의점|투숙객|회원|구매자|고객|세입자|열람자|시청자|이장|감시원|등산객|선장|발견한 사람/,[['그날 무엇을 보고 들으셨습니까?','몇 시쯤, 어떤 순서로 일어났습니까?','당사자들을 그 전에 본 적이 있습니까?'],['그때 어디에 계셨고, 무엇이 눈에 들어왔습니까?','그 일이 얼마 동안, 어떤 순서로 벌어졌습니까?','당사자 중에 아는 사람이 있습니까?']]],
 [/직원|동료|팀장|매니저|사장|대표|부장|과장|대리|반장|소장|점장|점주|원장|회계|경리|관리|담당|상사|작업자|영업|이사|운영자|편집자|책임자|스태프|실장|보조|활동가|미용사|국장/,[['그 일이 있을 때 일터에서 무엇을 보고 들으셨습니까?','그 업무가 어떤 순서로 처리됐는지 말해 주세요.','당사자와 일로 어떤 관계였습니까?'],['맡은 일을 하면서 무엇을 직접 확인하셨습니까?','그 무렵 일이 언제, 어떤 순서로 돌아갔습니까?','당사자와 같이 일하며 어떤 사이였습니까?']]]
];
/* match the head noun first ("아버지의 경로당 친구" is a friend, "피해자의 회사 동료" a coworker), then the whole role, then the job */
const asksFor=(role,job)=>{const r=String(role||'').replace(/\([^)]*\)/g,'').trim(),head=r.split(/\s+/).pop()||'';
 const hit=ASK.find(([re])=>re.test(head))||ASK.find(([re])=>re.test(r))||ASK.find(([re])=>re.test(String(job||'')));
 if(!hit)return ['그날 직접 보고 들은 것을 말해 주세요.','시각과 순서를 자세히 말해 주세요.','사건 사람들과는 어떤 사이입니까?'];
 let h=0;for(const ch of r)h=(h*31+ch.charCodeAt(0))>>>0;return hit[1][h%hit[1].length]};
function toCurated(s){
 const cr=crim(s),dec=!!s.card.decision,ac=s.card.accused,W=s.people.filter(p=>/^W\d+$/.test(p.key));
 const issues=dec?[{id:'i1',title:'신청한 사정이 사실인가',open:'어느 쪽 말이 기록과 맞는지 아직 정해지지 않았습니다.'},{id:'i2',title:'어떤 결정이 더 나은가',open:'같은 사실이라도 무엇을 더 무겁게 볼지 다툼이 있습니다.'}]
  :cr?[{id:'i1',title:'그 일이 실제로 있었나',open:'누구의 말과 어떤 기록이 사실에 맞는지 아직 정해지지 않았습니다.'},{id:'i2',title:'고의와 책임은 어디까지인가',open:'같은 행동이라도 고의·과실·인과의 범위가 다툼입니다.'}]
  :[{id:'i1',title:'청구한 사실이 있었나',open:'누구의 말과 어떤 기록이 사실에 맞는지 아직 정해지지 않았습니다.'},{id:'i2',title:'책임과 손해는 어디까지인가',open:'같은 사실이라도 책임의 범위와 손해액이 다툼입니다.'}];
 const devOf=r=>s.devices?.find(d=>d.id===r.device);
 const flawOf=r=>devOf(r)?.clockOffsetSec?'timing':(FLAW.find(([re])=>re.test(r.how||''))||[0,'none'])[1];
 const trapFor=r=>(s.traps||[]).find(x=>x.includes(r.title)||x.includes(r.title.split(' ')[0]));
 const content=r=>per(t=>s.worlds[t].records[r.id]);
 /* what the record says, in one line for the judgment and the news ("…"라는 장면이 찍혀 있다) — the sheet's own words,
  * per world like the excerpt; 'shows' stays the short label on the evidence card */
 const says=r=>per(t=>{let v=String(s.worlds[t].records[r.id]||'');if(v.startsWith(r.title+':'))v=v.slice(r.title.length+1);
  v=v.replace(/\s*\([^)]*확인 필요\)/g,'').trim();if(!v)return '';const parts=v.split(/\s*\/\s*/).filter(Boolean),out=[];
  for(const x of parts){if(out.length&&(out.join(' · ')+x).length>110)break;out.push(x)}
  const k=r.kind+' '+r.title,tail=/영상|CCTV|블랙박스|캠|화면|녹화/.test(k)?'장면이 찍혀 있다':/사진|캡처/.test(k)?'모습이 담겨 있다':/녹음|통화|음성/.test(k)?'내용이 녹음돼 있다':'내용이 적혀 있다';
  const q=out.join(' · ').replace(/[.。]$/,'')+(out.length<parts.length?' …':''),ch=q.slice(-1).charCodeAt(0)-0xAC00;
  return `"${q}"${ch>=0&&ch<11172&&ch%28?'이라는':'라는'} ${tail}`});
 const lean=r=>per(t=>{const v=s.worlds[t].records[r.id];return v===s.worlds.did.records[r.id]&&v!==s.worlds.didnt.records[r.id]?'p':v===s.worlds.didnt.records[r.id]&&v!==s.worlds.did.records[r.id]?'d':'n'});
 const firsts=s.records.filter(r=>r.first),rest=s.records.filter(r=>!r.first);
 while(firsts.length<3&&rest.length)firsts.push(rest.shift());
 const ev=firsts.slice(0,3),more=[...firsts.slice(3),...rest];
 const evidence=ev.map((r,i)=>({title:r.title,kind:r.kind,by:r.by,when:'',excerpt:content(r),says:says(r),
  shows:`${r.kind} — 법정에 처음 나온 자료`,caveat:devOf(r)?.note||trapFor(r)||'이 자료 하나만으로는 단정하기 어렵다',how:r.how,flaw:flawOf(r),
  issue:i===0?'i1':i===1?'i1':'i2',side:sideOfBy(r.by),check:'증인의 말과 시각·내용이 맞는지 맞춰 보세요.'}));
 const sideOfWho=w=>/^(A|피고|변호)/.test(w||'')?(cr?'d':(ac==='A'?'p':'d')):/^(B|검찰|원고)/.test(w||'')?'p':sideOfBy(w);
 /* without covers, the stake says whose side a witness is on (the victim's friend shields the victim's story) */
 const nameOf=k=>String(person(s,k)?.name||'').replace(/\{|\}/g,'');
 const leansTo=st=>{st=String(st||'');const a=nameOf('A'),b=nameOf('B');
  if(/수사에 협조|검찰에 협조/.test(st))return 'p';
  if(/피해자|고소인|원고/.test(st)||st.includes('{B')||(b.length>1&&st.includes(b)))return sideOfWho('B');
  if(/피고인|피고|가해/.test(st)||st.includes('{A')||(a.length>1&&st.includes(a)))return sideOfWho('A');return null};
 const witnesses=W.map(p=>{
  const lines=t=>said(s.worlds[t].saw[p.key]);
  const stake=p.stake&&!/^없음/.test(p.stake)?said(p.stake)[0]:'사건 사람들과 따로 아는 사이는 아닙니다.';
  const opening=per(t=>lines(t)[0]);
  /* v10.7: whom this person would shield (sheet people[].leans 'A'/'B'/null — the field the match engine uses; else read from the stake; none: no shielding) */
  const covers=p.leans!==undefined?(p.leans==='A'||p.leans==='B'?sideOfWho(p.leans):null):leansTo(p.stake);
  return {role:p.role,...(covers?{covers}:{}),...(p.separate?{separate:p.separate}:{}),story:p.job&&p.job!==p.role?p.job:'',stake:p.stake||'',says:typeof opening==='string'?opening:'제가 직접 본 것만 말씀드리겠습니다.',
   /* auto:true — questions fitted to the witness's role, with answers assembled from the sheet's notes; these are the
    * only answers the AI may re-voice (the sheet's own questions and the written cases are already in people's words) */
   q:(([q1,q2,q3])=>[{id:'q1',q:q1,issue:'i1',auto:true,a:per(t=>halfOf(lines(t),true))},
      {id:'q2',q:q2,issue:'i1',auto:true,a:per(t=>halfOf(lines(t),false))},
      {id:'q3',q:q3,issue:'i2',side:'n',auto:true,a:`${p.role}입니다. ${stake}`}])(asksFor(p.role,p.job))};
 });
 for(const w of witnesses)for(const q of w.q)if(typeof q.a==='string'&&!q.side)q.side='n';
 const followUps=more.map((r,k)=>{const sd=sideOfBy(r.by),who=cr?(sd==='p'?'검찰':'변호인'):(sd==='p'?'원고 측':'피고 측');
  return {id:'s'+(k+1),issue:k%2?'i2':'i1',type:'records',to:sd,day:1,ask:`${who}은 다음 기일까지 「${r.title}」을(를) 내 주세요.`.replace(/「([^」]+)」을\(를\)/,(m,x)=>`「${x}」${/[가-힣]/.test(x.slice(-1))&&(x.slice(-1).charCodeAt(0)-0xAC00)%28?'을':'를'}`),
   evidence:{title:r.title,kind:r.kind,by:r.by,when:'',excerpt:content(r),says:says(r),shows:`${r.kind} — 주문으로 받은 자료`,side:lean(r),caveat:devOf(r)?.note||trapFor(r)||'다른 기록과 함께 봐야 한다',how:r.how,check:'앞서 나온 자료·증언과 맞춰 보세요.',flaw:flawOf(r)},
   rebut:sd==='p'?'이 자료 하나로 모든 것을 단정할 수는 없습니다.':'이 자료는 사건의 일부만 보여 줍니다.'}});
 /* v8.3: the sheet's own orders (what each is meant to check, what comes back in each world) take over the
  * automatic order of the same record; records without one keep the automatic order */
 const nodeOf={};more.forEach((r,k)=>{nodeOf[r.id]='s'+(k+1)});
 for(const o of s.orders||[]){const f=followUps.find(x=>x.id===nodeOf[o.record]);if(!f)continue;
  if(o.ask)f.ask=o.ask;if(o.issue)f.issue=o.issue;if(o.to)f.to=sideOfWho(o.to);if(o.day)f.day=o.day;
  if(o.result){f.result=o.result;f.have=per(t=>o.result[t]!=='none')}
  if(o.none)f.none=o.none;f.own=true}
 /* v8.3: the sheet's own witness questions come first; the automatic ones stay as backup. `after` opens a question
  * only once a record has arrived (r-…) or another question has been answered (W2:<id>) */
 const wIdx=Object.fromEntries(W.map((p,i)=>[p.key,i]));
 (s.questions||[]).forEach((x,n)=>{const i=wIdx[x.w];if(i==null)return;const id='x-'+(x.id||n+1);
  let needs=null;if(x.after){const m=String(x.after).match(/^(W\d+):(.+)$/);needs=m?{heard:[wIdx[m[1]],'x-'+m[2]]}:nodeOf[x.after]?{follow:nodeOf[x.after]}:null}
  witnesses[i].q.unshift({id,q:x.q,issue:x.issue||'i1',a:x.a,...(needs?{needs}:{}),own:true})});
 /* a question unshifted later must stay in the order written */
 for(const w of witnesses){const own=w.q.filter(q=>q.own),rest=w.q.filter(q=>!q.own);own.reverse();w.q=[...own,...rest]}
 const A=person(s,ac),kn=t=>s.worlds[t].knows?.[ac];
 const partyQ=A&&kn('didnt')&&kn('didnt')!=='—'?{who:ac,role:cr?'피고인':(ac==='A'?'원고':'피고'),q:[
  {id:'p1',issue:'i1',q:'그날 무슨 일이 있었는지 직접 말해 주세요.',a:{did:'… '+said(kn('didnt'))[0],didnt:said(kn('didnt')).join(' '),reason:said(kn('reason')||kn('didnt')).join(' ')},side:{did:'d',didnt:'d',reason:'m'}},
  {id:'p2',issue:'i2',q:'지금 와서 덧붙이고 싶은 말이 있습니까?',a:{did:'… 그 부분은 변호인과 상의한 뒤 말씀드리겠습니다.',didnt:'제가 한 일은 방금 말씀드린 것이 전부입니다.',reason:said(kn('reason')||'').slice(-1)[0]||'더 드릴 말씀은 없습니다.'},side:{did:'p',didnt:'d',reason:'m'}}]}:null;
 const tl=(s.common.timeline||[]).slice(0,4);
 const cur={id:s.id,fromSheet:true,logline:s.card.title,summary:s.card.summary,...(s.card.brief?{brief:s.card.brief}:{}),
  people:{A:person(s,'A')?.state||person(s,'A')?.job||'',B:person(s,'B')?.state||person(s,'B')?.job||''},
  claims:[plainLegal(s.worlds.did.legal)+'.',plainLegal(s.worlds.didnt.legal)+'.'],
  acts:tl.map((e,i)=>({title:['발단','전개','위기','절정'][i],text:e.what})),
  evidence,witnesses,issues,followUps,
  truth:Object.fromEntries(TR.map(t=>[t,'당시 사건의 실제 사정이 확인됐다 — '+plainLegal(s.worlds[t].legal)])),
  profile:Object.fromEntries(['A','B'].map(k=>{const p=person(s,k);return [k,p&&isToken(p.name)?{job:String(p.job||'').replace(/\s*\(.*\)$/,''),age:p.age?[p.age-3,p.age+3]:[30,55]}:undefined]}).filter(([,v])=>v)),
  facts:{timeline:s.common.timeline||[],facts:s.common.facts||[]}};
 if(partyQ)cur.party=partyQ;
 /* v8.2.3: the accuser's closing and sentencing request (the verdict page and the reference range need them), whether
  * there is a victim at all (drug use, bribery: the prosecution stands alone), and the facts as the accuser alleges them */
 const B=person(s,'B'),victimless=cr&&(s.card.complainant==null||!B||/공소|검찰|국가|없음/.test(B.role||''));
 if(victimless)cur.victimless=true;
 if(cr&&!reasonAcquits(s))cur.partial=true;   // v8.4: the 'reason' world convicts of part of the charge
 else if(cr&&B?.role)cur.bRole=String(B.role).replace(/\s*\(.*\)$/,'');   // 피해자 / 고소인 / 고발인
 cur.alleged=s.worlds.did.act;
 cur.closing=cr?`피고인의 행위는 기록으로 충분히 증명됐습니다. ${plainLegal(s.worlds.did.legal).replace(/^[^—]*—\s*/,'')}. 엄히 처벌해 주십시오.`
  :dec?`신청한 사정은 기록으로 확인됩니다. ${plainLegal(s.worlds.did.legal).replace(/^[^—]*—\s*/,'')}. 신청을 받아들여 주십시오.`
  :`원고의 청구는 기록으로 충분히 뒷받침됩니다. ${plainLegal(s.worlds.did.legal).replace(/^[^—]*—\s*/,'')}. 청구를 받아들여 주십시오.`;
 if(cr){const ch=s.card.charge||{},min=ch.min||0,max=ch.max||5;
  cur.demand=s.card.demand??(ch.fine&&max<=3&&!min?{fine:Math.max(100,Math.round(ch.fine*0.3/50)*50)}:Math.max(1,Math.round((min+Math.min(max,min*2+3))/2*2)/2))}
 const sx={};for(const k of ['A','B'])if(person(s,k)?.sex)sx[k]=person(s,k).sex;
 if(cr&&(s.card.category==='sexual'||/추행|강간|성폭력|성희롱|촬영|허위영상|성매매|성착취/.test(s.card.charge?.name||''))){sx.A='남';sx.B??='여'}   // sex crimes: the accused is a man
 if(Object.keys(sx).length)cur.sex=sx;
 if(cr){const {orders,...ch}=s.card.charge||{};cur.charge={life:false,fine:0,...ch};if(orders)cur.addons=orders}
 else if(!dec){const {remedies,...cl}=s.card.claim||{};cur.claim=cl;if(remedies)cur.remedies=remedies}
 if(s.after)cur.after=s.after;   // v8.3: ancillary orders, remedies, the parties' lives after the judgment
 return cur;
}
/* register the sheet-only cases next to the 60 written ones */
if(!off&&window.VerdictCurated){const VC=window.VerdictCurated;
 for(const [id,s] of Object.entries(SH.cases))if(!VC.cases[id]){
  if(s.stub&&VC.loaders){const c=s.card;   // index entry now, the written-case shape once the sheet arrives
   VC.cases[id]={id,logline:c.title,summary:c.summary,...(c.charge?{charge:{life:false,fine:0,...c.charge}}:{}),...(c.claim&&!c.decision?{claim:c.claim}:{}),...(c.decision?{decision:c.decision}:{})};
   VC.loaders[id]=()=>fetchSheet(id).then(toCurated);
  }else VC.cases[id]=toCurated(s);
  VC.ids.push(id)}
 /* a written case's own sheet (다툼 없는 사실, 공소사실) comes with its courtroom detail */
 VC.also?.push(id=>SH.cases[id]?.stub&&!VC.loaders[id]?fetchSheet(id):null);
}
/* 다툼 없는 사실: the sheet's fixed timeline for the case page (written cases with a sheet get it too) */
function factsOf(c){const s=sheetOf(c);if(!s)return null;return {timeline:s.common.timeline||[],facts:s.common.facts||[],alleged:s.alleged||s.worlds?.did?.act||''}}
/* a v8.0 trial that ran on the match screen and has no verdict yet restarts in the normal courtroom */
function reset(st){if(st?.trial4?.match&&!st.verdict){delete st.trial4;return true}return false}

/* ---------- offer pool: sheets that are not one of the 60 curated cases join as a case pack ---------- */
if(!off&&typeof CasePackEngine!=='undefined'&&SH.pack?.archetypes?.length){
 const P=SH.pack,prev=CasePackEngine.pool;
 const ensurePack=save=>{if(!save)return;const cur=(save.casePacks||[]).find(p=>p.packId===P.packId);if(cur&&cur.version===P.version)return;
  if(cur)cur.version='0.0.0';CasePackEngine.install(save,P)};
 CasePackEngine.pool=save=>{ensurePack(save);const all=prev(save),ids=new Set(all.map(x=>x.a.id));
  const extra=(save?.casePacks||[]).filter(p=>p.packId===P.packId&&p.enabled!==false).flatMap(pack=>(pack.archetypes||[]).map(a=>({pack,a})));
  return all.concat(extra.filter(x=>!ids.has(x.a.id)&&SH.cases[x.a.id]))};
 /* a linked case (a witness's own trial), asked for by name when a colleague's verdict brings it */
}
/* one-line teaser for the offer card (names are not known yet: role words) */
function logline(id){const s=SH.cases[id];if(!s?.card)return '';const role={A:crim(s)?'피고인':'원고',B:crim(s)?'피해자':'피고'};
 const hook=window.VerdictSheets?.hooks?.[id];if(hook&&window.VerdictCurated)return VerdictCurated.fill(hook,role);   // v13.2: the authored cover line sells the case better than its first sentence
 if(!s.card.summary)return '';
 return window.VerdictCurated?VerdictCurated.fill(s.card.summary.split(/(?<=[.다])\s/)[0],role):s.card.summary}

/* ---------- people: parties fit the sheet, witnesses are made from the sheet ---------- */
function fixParties(c){
 const s=sheetOf(c);if(!s||!I||c.sheetFixed||!c.who)return;c.sheetFixed=true;
 c.name=String(c.name||'').replace(/ · [^·()]+ (\(\d{4}\.\d{1,2}\.\d{1,2}\))$/,' $1');   // the sheet has its own place
 if(curated(c))return;                         // curated cases already follow their own sex/profile tables
 ['A','B'].forEach((k,n)=>{const p=person(s,k),id=c.who[n];if(!p||!NPC[id]||!isToken(p.name)||n===0&&c.repeatDefendant)return;   // someone I tried before keeps their own age and sex
  if(p.sex)I.setSex(c,id,p.sex);
  if(p.age)I.setAge(c,id,p.age-3,p.age+3);
  if(p.job)I.setJob(NPC[id],p.job.replace(/\s*\(.*\)$/,''))});
}
/* in the third world, is the accused let go? */
function reasonAcquits(s){return s.card.decision?s.worlds.reason.decide!=='yes':crim(s)&&/불성립|살해하지 않았음|고의 없음|고의가 아닌/.test(s.worlds.reason.legal)&&!/해당|일부|준강제추행\)/.test(s.worlds.reason.legal)}
window.VerdictMatchPlay={bind(api){I=api},factsOf,reset,has:c=>!!sheetOf(c),sheetOf,reasonAcquits,logline,fixParties};
})();
