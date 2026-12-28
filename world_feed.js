/* THE VERDICT — the world around the courtroom.
 * 1. News: every article has its own comments, and each comment can open its replies.
 * 2. Public opinion: per case, how opinion moved session by session and what people are saying now.
 *    Comments follow what has actually happened in court (evidence shown, testimony, new evidence, the verdict).
 *    Opinion is something to watch, never a hint about the right verdict.
 * 3. Messages: people in your life write to you about your cases, and you choose how to answer (Football Manager style).
 *    Your answer changes the relationship, the press, and what they say next.
 */
'use strict';
(()=>{
const TP=window.VerdictTrialPlay,T=window.VerdictTrialCore;
if(!TP||!T)return;
const esc=x=>h(String(x??''));
const hash=s=>T.hash(String(s));
const pick=(list,seed)=>list[hash(seed)%list.length];
const shortName=c=>String(c.name||'').split(' · ')[0];
const open=new Set();

/* ---------- comments that follow the trial ---------- */
const NICK_A=['법정관찰자','동네주민','퇴근길독자','정의구현','팩트체크','조용한방청객','새벽시민','판결문러','현실주의자','오늘의독자','지나가던변호사','법알못','두아이부모','시민1','커피는아아','법원앞편의점','기록읽는사람','가사사건경험자','동네사장','퇴직공무원','사회초년생','지방소식통','야간근무자','민사소송중','회의적인독자','판결문공부중','동네엄마','경제신문독자','퇴근후뉴스','검증먼저','중립독자','법학도','사회부애독자'];
const NICK_B=['','87','_k','2027','33','99','_','7','01','J'];
function nick(seed){const a=pick(NICK_A,seed+'a'),b=pick(NICK_B,seed+'b');return a+b}
/* What the public knows: evidence shown in court, testimony heard, new evidence, the verdict. Nothing hidden. */
function facts(c,t){
 const cur=TP.curOf(c),n=TP.tell;
 const shown=(t?.evidence||[]).filter(e=>e.decision==='use'||e.decision==='conditional');
 const out=(t?.evidence||[]).filter(e=>e.decision==='exclude'&&e.flawType==='illegal');
 const late=(t?.evidence||[]).find(e=>e.late);
 const flipped=(t?.witnesses||[]).findIndex(w=>w.flipped);
 return {A:NPC[c.who?.[0]]?.name||'피고인',B:NPC[c.who?.[1]]?.name||'피해자',ev:shown[0]?.title||cur?.evidence?.[0]&&n(c,t,cur.evidence[0].title)||'핵심 증거',
  ev2:shown[1]?.title||'',illegal:out[0]?.title||'',late:late?.title||'',flip:flipped>=0?NPC[t.witnesses[flipped].id]?.name:'',
  verdict:t?.final?.label||'',sentence:t?.final?.sentence||'',crim:c.kind==='criminal'};
}
const POOL={
 pro:[f=>`${f.ev} 보니까 거의 확실한 것 같은데요`,f=>`${f.B} 쪽은 처음부터 같은 말을 했어요`,f=>`이 정도면 책임을 묻는 게 맞다고 봅니다`,f=>`${f.A} 쪽 해명이 갈수록 설득력이 없네요`,f=>`피해자 입장에서 생각하면 가볍게 끝내면 안 됩니다`],
 con:[f=>`${f.ev} 하나로 단정하기엔 이르지 않나요`,f=>`증거를 모을 때 절차를 안 지키면 다 소용없죠`,f=>`아직 유죄로 확정된 게 아닙니다. 그전까진 무죄로 봐야죠`,f=>`${f.A} 쪽 사정도 들어 봐야죠`,f=>`언론이 너무 한쪽으로 몰아가는 느낌`],
 mid:[f=>`판결문을 보고 나서 판단하겠습니다`,f=>`재판은 여론으로 하는 게 아니죠`,f=>`양쪽 말이 다 일리가 있어서 어렵네요`,f=>`기자님들 사실만 써 주세요`,f=>`다음 재판 기사 기다립니다`],
 late:[f=>`${f.late} 나오고 나서 생각이 좀 바뀌었어요`,f=>`막판에 ${f.late}? 타이밍이 묘하네요`],
 flip:[f=>`${f.flip} 증인이 말을 바꾼 게 재판 결과에 제일 큰 영향을 줄 것 같아요`,f=>`증인이 말을 바꾸면 뭘 믿어야 하나요`],
 illegal:[f=>`${f.illegal} 뺀 건 잘했다고 봅니다. 절차는 지켜야죠`,f=>`불법으로 얻은 증거라도 진실이면 써야 하는 거 아닌가`],
 /* before the verdict people guess; after it they judge the judge */
 guessP:[f=>`이건 ${f.crim?'유죄':'원고 승'} 나온다에 한 표`,f=>`${f.ev} 나온 순간 재판 결과는 정해졌다고 봅니다`,f=>`${f.A} 쪽 표정을 보니 본인들도 결과를 짐작한 듯`,f=>`${f.crim?'검사가 요청한 형량대로 판결이 나올 것 같네요':'법원이 원고의 요구를 대부분 받아들일 것 같아요'}`,f=>`판사가 증거만 제대로 보면 결론은 뻔해요`],
 guessD:[f=>`${f.crim?'무죄':'원고 패소'} 가능성 꽤 있다고 봅니다`,f=>`${f.ev}만으로는 부족해 보이는데요`,f=>`판사가 절차를 꼼꼼히 따지면 예상과 다른 결과가 나올 수도 있어요`,f=>`여론이랑 판결은 다를 거예요. 두고 봅시다`,f=>`${f.A} 쪽 변호인이 만만치 않던데요`],
 guessM:[f=>`이번 재판부는 어떻게 볼지 정말 궁금하네요`,f=>`다음 재판에서 뭐가 나오느냐가 중요해요`,f=>`예상이 반반으로 갈리는 사건`,f=>`판결 나오면 이유부터 읽어 볼 생각입니다`],
 praise:[f=>`판결 이유 읽어 보니 증거를 하나하나 따졌네요. 납득됩니다`,f=>`여론에 휘둘리지 않은 판결이라 봅니다`,f=>`${f.verdict}${f.sentence?`, ${f.sentence}`:''}… 적절하다고 봐요`,f=>`이번 재판장 꼼꼼하네요. 절차를 제대로 지켰어요`,f=>`처음엔 반대였는데 판결문 보고 생각이 바뀌었습니다`],
 blame:[f=>`${f.verdict}라니 판사가 뭘 본 건지 모르겠네요`,f=>`${f.sentence||f.verdict}? 이건 아니죠`,f=>`판사가 ${f.ev}를 너무 가볍게 봤어요`,f=>`이러니 법원 판결을 못 믿는 겁니다`,f=>`재판부가 한쪽 말만 들은 것 같아요`],
 after:[f=>`${f.verdict}${f.sentence?`, ${f.sentence}`:''}… 판결문에 적힌 이유를 읽어 보니 이해는 갑니다`,f=>`${f.verdict}라니 솔직히 예상 못 했어요`,f=>`${f.sentence||f.verdict}이 적당한지는 모르겠네요`,f=>`결과보다 판결 이유가 궁금했는데 꽤 자세하네요`]
};
const REPLY={pro:[`그건 결과를 알고 나서 하는 말 아닌가요`,`증거가 그거 하나뿐이에요?`,`저도 같은 생각입니다`],con:[`그럼 피해자는요?`,`절차 얘기만 하면 끝이 없죠`,`맞아요, 아직 모르는 게 많아요`],mid:[`이게 제일 맞는 말`,`아직 판단하기 어렵다는 것도 의견이죠`,`그래도 여론은 이미 기울었어요`]};
function stanceMix(t){const O=t?.media?.O??0,pro=Math.max(5,Math.min(85,Math.round(45+O*0.45))),con=Math.max(5,Math.min(80,Math.round(35-O*0.35)));return {pro,con,mid:Math.max(5,100-pro-con)}}
function thread(c,key,count){
 const st=S.cases[c.id],t=st?.trial4,f=facts(c,t),mix=stanceMix(t),stage=t?.final?'v':String(t?.daysDone||0);
 const agree=t?.final?T.opinionMatch(t.media.O,t.final.dir):null;
 const out=[];
 for(let i=0;i<count;i++){
  const s=`${c.id}:${key}:${stage}:${i}`,r=hash(s)%100;
  let pool;
  if(t?.final){pool=r<Math.max(15,Math.min(85,agree))*0.85?'praise':r<90?'blame':'mid';if(i===0&&agree<40)pool='blame';if(i===0&&agree>=60)pool='praise'}
  else{pool=r<mix.pro?'guessP':r<mix.pro+mix.con?'guessD':'guessM';if(f.late&&i===1)pool='late';else if(f.flip&&i===2)pool='flip';else if(f.illegal&&i===3)pool='illegal'}
  const text=pick(POOL[pool],s+'t')(f);
  const base={guessP:'pro',praise:'pro',guessD:'con',blame:'con'}[pool]||(pool==='pro'||pool==='con'?pool:'mid');
  const replies=Array.from({length:hash(s+'n')%4},(_,k)=>({nick:nick(s+'r'+k),text:pick(REPLY[k%2?base:base==='pro'?'con':base==='con'?'pro':'mid'],s+'rt'+k),likes:hash(s+'rl'+k)%40}));
  out.push({id:s,nick:nick(s),text,likes:hash(s+'l')%300+(pool==='praise'||pool==='blame'?120:0),stance:base,phase:t?.final?'after':'before',pool,replies});
 }
 return out.sort((a,b)=>b.likes-a.likes);
}
function threadView(list){
 return list.map(x=>`<div class="wf-comment ${x.stance}"><b>${esc(x.nick)}</b><p>${esc(x.text)}</p><small>공감 ${x.likes}${x.replies.length?` · <button class="wf-link" data-action="wfopen" data-id="${esc(x.id)}">${open.has(x.id)?'답글 접기':`답글 ${x.replies.length}개 보기`}</button>`:''}</small>
 ${open.has(x.id)?`<div class="wf-replies">${x.replies.map(r=>`<p>↳ <b>${esc(r.nick)}</b> ${esc(r.text)} <small>공감 ${r.likes}</small></p>`).join('')}</div>`:''}</div>`).join('');
}

/* ---------- reporters: 20 people, two articles per case, one from each side ---------- */
/* side p = writes from the prosecution or claimant's side, d = from the defence or respondent's side.
 * style decides how they build a headline and which facts they reach for first. */
const REPORTERS=[
 {name:'서은채',g:'여',outlet:'중앙사회신문',side:'p',style:'victim',bio:'피해자 지원센터 취재로 이름을 알린 사회부 12년 차',voice:'사건 뒤 피해자의 일상이 어떻게 달라졌는지부터 쓴다'},
 {name:'이재석',g:'남',outlet:'서울법정일보',side:'p',style:'police',bio:'경찰서 출입 9년, 수사 기록을 가장 먼저 읽는 기자',voice:'수사팀이 모은 증거를 신뢰한다'},
 {name:'구태오',g:'남',outlet:'민생24',side:'p',style:'hot',bio:'화제가 될 만한 기사를 써서 조회수 1위를 놓친 적 없는 기자',voice:'재판을 지켜본 사람들이 왜 화가 났는지 그대로 쓴다'},
 {name:'정하린',g:'여',outlet:'한빛경제',side:'p',style:'money',bio:'소비자·노동 분쟁을 오래 취재한 경제사회부 기자',voice:'힘이 약한 쪽의 손해가 얼마인지 묻는다'},
 {name:'오세진',g:'남',outlet:'사회안전통신',side:'p',style:'safety',bio:'산업재해와 안전사고만 8년째 쓰는 기자',voice:'같은 일이 또 일어날 수 있는지를 따진다'},
 {name:'남궁윤',g:'여',outlet:'라디오정의',side:'p',style:'voice',bio:'라디오 시사 프로그램 출신, 당사자 인터뷰를 즐겨 싣는다',voice:'당사자가 한 말을 그대로 기사에 싣는다'},
 {name:'김다온',g:'여',outlet:'청년프레스',side:'p',style:'young',bio:'2년 차 막내 기자, 같은 또래 피해자 사건에 마음이 쓰인다',voice:'청년들이 이 사건을 어떻게 보는지 묻는다'},
 {name:'류태민',g:'남',outlet:'현장타임즈',side:'p',style:'scene',bio:'사건이 나면 현장부터 찾아가는 기자',voice:'기사 첫머리에 현장 모습을 묘사한다'},
 {name:'홍지아',g:'여',outlet:'동부종합일보',side:'p',style:'local',bio:'20년째 지역 소식을 다루는 편집 책임자',voice:'사건이 동네 사람들의 생활에 어떤 영향을 줬는지 쓴다'},
 {name:'황보람',g:'여',outlet:'오늘의쟁점',side:'p',style:'opinion',bio:'논설위원 출신, 단호한 문장으로 유명하다',voice:'누구에게 책임이 있는지 분명히 밝히라고 쓴다'},
 {name:'윤도경',g:'남',outlet:'시사돋보기',side:'d',style:'probe',bio:'수사 과정에서 억지로 진술을 받아낸 일을 보도해 상을 받은 탐사 기자',voice:'증거를 어떻게 얻었는지부터 의심한다'},
 {name:'박서윤',g:'여',outlet:'코리아재판뉴스',side:'d',style:'rights',bio:'국선 변호인 출신으로 피고인 인권을 다뤄 온 법조 기자',voice:'“아직 증명되지 않았다”는 말을 자주 쓴다'},
 {name:'마지훈',g:'남',outlet:'데이터사회',side:'d',style:'data',bio:'판결문에 나온 수치와 판단 과정을 분석하는 데이터 기자',voice:'증거마다 아직 확인되지 않은 부분이 몇 개인지 센다'},
 {name:'한민지',g:'여',outlet:'재판브리핑',side:'d',style:'court',bio:'법원 출입 10년 차, 양쪽 말을 다 들어야 쓰는 기자',voice:'여론보다 절차를 먼저 본다'},
 {name:'차은호',g:'남',outlet:'팩트노트',side:'d',style:'fact',bio:'사실 확인을 맡아 기사에 정보의 출처를 빠짐없이 밝히는 기자',voice:'확인된 사실과 소문을 따로 구분해 적는다'},
 {name:'선우진',g:'남',outlet:'산업과법',side:'d',style:'company',bio:'기업의 법률 문제를 맡아 계약서를 끝까지 읽는 기자',voice:'계약과 규정에 무엇이 적혀 있는지 본다'},
 {name:'제갈현',g:'남',outlet:'대한저널',side:'d',style:'history',bio:'법원이 잘못 내린 판결을 꾸준히 소개해 온 사법 전문기자',voice:'과거에 법원이 잘못 판단한 사건과 비슷한 점을 찾는다'},
 {name:'민예린',g:'여',outlet:'시민포커스',side:'d',style:'family',bio:'가족과 돌봄 문제를 다루는 생활부 기자',voice:'피고인의 가족과 삶도 함께 보라고 쓴다'},
 {name:'곽도윤',g:'남',outlet:'로컬이슈',side:'d',style:'online',bio:'온라인 여론과 가짜뉴스를 추적하는 기자',voice:'인터넷에서 사람들이 확신하는 내용이 법정에서도 증거로 확인됐는지 묻는다'},
 {name:'설하준',g:'남',outlet:'오늘의법',side:'d',style:'scholar',bio:'법학 박사 출신 객원 기자',voice:'법에 적힌 내용을 실제로 어떻게 지켜야 하는지 쉽게 쓴다'}
];
const STYLE_LABEL={victim:'피해자 시선',police:'수사 기록',hot:'화제성',money:'경제·생활',safety:'안전·재발 방지',voice:'당사자 인터뷰',young:'청년 시선',scene:'현장 르포',local:'지역 사회',opinion:'사설',probe:'탐사 보도',rights:'피고인 인권',data:'데이터 분석',court:'법원 출입',fact:'팩트체크',company:'기업·계약',history:'오판 연구',family:'가족·돌봄',online:'온라인 여론',scholar:'법률 해설'};
/* A reporter becomes a real person the first time the player opens their card. */
function reporterNPC(i){const r=REPORTERS[i];if(!r)return null;const id='reporter_'+i;if(NPC[id])return id;
 const tmp=freshNPC('기자',0,'media'),p=NPC[tmp];delete NPC[tmp];delete S.npcDB[tmp];S.relations[id]=S.relations[tmp];delete S.relations[tmp];S.memories[id]=S.memories[tmp]||[];delete S.memories[tmp];
 const yrs=Number((r.bio.match(/(\d+)\s*년/)||[])[1])||(/막내|2년/.test(r.bio)?2:/논설|박사/.test(r.bio)?20:10);
 Object.assign(p,{name:r.name,gender:r.g,bornYear:year()-(25+yrs+hash(r.name)%4),role:r.outlet+' 기자',career:r.outlet+' 기자',personality:r.voice,origin:r.bio,socialStatus:'언론계',bond:'내 법정을 취재하는 기자',reporter:i,jobHistory:[{year:year()-yrs,job:r.outlet+' 기자',reason:'입사'}]});
 NPC[id]=p;S.npcDB[id]=p;save();return id}
function reporterNote(i){const r=REPORTERS[i];if(!r)return '';
 const mine=articles().filter(a=>a.reporter===r);
 const tone=`<p>내 재판 기사 ${mine.length}편을 썼다.</p>`;
 return `<h4>📰 기자 수첩</h4><div class="detail"><p><b>${esc(r.outlet)}</b> · ${esc(STYLE_LABEL[r.style]||'')} · ${r.side==='p'?'검찰·원고 쪽에서 보는 편':'변호인·피고 쪽에서 보는 편'}</p><p>${esc(r.bio)}. ${esc(r.voice)}.</p>${tone}</div>${mine.length?`<h4>쓴 기사</h4>${mine.slice(0,5).map(a=>`<p class="small">· ${esc(a.title)}</p>`).join('')}`:''}`}
function reporterPair(c){const Pr=REPORTERS.filter(r=>r.side==='p'),Dr=REPORTERS.filter(r=>r.side==='d');return [Pr[hash(c.id+'rp')%Pr.length],Dr[hash(c.id+'rd')%Dr.length]]}
const Pj=(w,p)=>window.VerdictCurated?VerdictCurated.particle(w,p):w+p;
const cop=x=>{x=String(x);const ch=x.charCodeAt(x.length-1);return x+(ch>=0xAC00&&ch<=0xD7A3&&(ch-0xAC00)%28?'이다':'다')};
const cut=(x,n=38)=>{x=String(x||'').replace(/[.。]$/,'');return x.length>n?x.slice(0,n-1)+'…':x};
/* Only cases on my own bench (assigned to me, not handed on): no coverage of cases I never took,
 * handed to another bench, or never took. Newest activity first. */
/* My bench: cases assigned to me and not handed on. Before the first hearing they already draw forecast articles. */
function mine(c){const st=S.cases[c.id];return !!st&&!st.referred&&!!TP.curOf(c)&&(!!st.verdict||c.week<=S.week)}
/* v13.5: a report exists only once the thing it reports has happened in court (court_press.js), and is kept in the save
 * exactly as first printed. The two reporters of a case take turns; they no longer take sides in the text. */
function record(c,t){
 const cur=TP.curOf(c),tell=x=>TP.tell(c,t,x||''),b=TP.briefOf(c),st=S.cases[c.id],f=t?.final,crim=c.kind==='criminal'&&!cur?.decision;
 const person=id=>{const p=NPC[id];if(!p)return '';const age=p.bornYear?year()-p.bornYear:0;return p.name+(age?`(${age}세)`:'')};
 const dm=cur?.demand,demand=crim&&dm!=null?(typeof dm==='object'?`벌금 ${dm.fine}만 원`:(()=>{const mo=Math.round(dm*12),y=Math.floor(mo/12),r=mo%12;return `징역 ${y?y+'년':''}${y&&r?' ':''}${r?r+'개월':''}`})()):'';
 const says=x=>b?tell(x):'';
 return {name:compactCaseName(c),kind:cur?.decision?'decision':c.kind,accused:person(c.who?.[0])||'피고인',plaintiff:person(c.who?.[0])||'원고',
  charge:crim?cur?.charge?.name||'':'',claim:!crim&&cur?.claim?`${Number(cur.claim.amount).toLocaleString('ko-KR')}만 원`:'',
  claimA:b?says(b.claimA):cur?.claims?.[0]?`${crim?'검찰':'원고'} 쪽 주장은 이렇다. ${tell(cur.claims[0])}`:'',claimB:b?says(b.claimB):cur?.claims?.[1]?`${crim?'변호인':'피고'} 쪽은 다르게 말한다. ${tell(cur.claims[1])}`:'',
  startedAt:st.pressAt??=t?.startedAt||Date.now(),session:n=>TP.session(c,n),log:[...(t?.log||[])].reverse(),
  heard:(t?.heard||[]).filter(h=>!h.struck&&!h.tainted&&typeof h.w==='number').map(h=>({day:h.day,who:NPC[t.witnesses[h.w]?.id]?.name||'증인',role:tell(cur?.witnesses?.[h.w]?.role||t.witnesses[h.w]?.role||'증인'),text:h.ai||TP.heardText(c,t,h)})),
  final:f&&{at:f.at||Date.now(),label:f.label,sentence:f.sentence||'',demand,judge:S.name||'담당',ending:f.ending||'',
   basis:(t.evidence||[]).filter(e=>e.decision!=='exclude'&&e.decision&&JSON.stringify(f.judgment?.facts||'').includes(e.title)).map(e=>e.title)}};
}
/* add what has happened since the last look; what is already printed stays word for word */
function press(c){
 const st=S.cases[c.id],t=st?.trial4;if(!st)return [];
 const kept=st.press??=[],have=new Set(kept.map(a=>a.key));
 if(TP.curOf(c)&&window.VerdictCourtPress)for(const a of VerdictCourtPress.reports(record(c,t)))if(!have.has(a.key)&&a.at<=Date.now()+5000)kept.push({...a,week:S.week});
 return kept;
}
function articleSet(){
 const cs=CASES.filter(c=>(c.generated||c.contentPack)&&mine(c))
  .sort((a,b)=>(!!S.cases[a.id].verdict-!!S.cases[b.id].verdict)||((S.cases[b.id].trial4?.daysDone||0)-(S.cases[a.id].trial4?.daysDone||0)))
  .slice(0,14);
 const out=[];
 for(const c of cs){
  const t=S.cases[c.id]?.trial4,pair=reporterPair(c);
  for(const iv of t?.final?.interviews||[])out.push({caseId:c.id,outlet:iv.outlet,title:iv.title,body:iv.body,day:S.cases[c.id]?.closedWeek||c.week,at:t.final.at,index:'iv'+out.length,phase:'after',tone:iv.tone==='논란'?'blame':'praise',frame:'인터뷰',lean:''});
  press(c).forEach((a,i)=>out.push({caseId:c.id,at:a.at,day:a.week??c.week,index:i,outlet:pair[i%2].outlet,reporter:pair[i%2],title:a.title,body:a.body,frame:a.frame,phase:a.key==='verdict'||a.key==='later'?'after':'before',tone:null,lean:''}));
 }
 // (2026-11-08) court news: a colleague judge's verdict, a separately indicted witness's own trial (colleague_court.js)
 out.push(...(window.VerdictColleagues?.articles?.()||[]));
 /* other news of my world (a case moved to another bench, a nickname in the press …) */
 (S.news||[]).slice(0,12).forEach((n,i)=>out.push({outlet:n.category||'법조일보',title:n.title,body:n.body,day:n.week,index:'n'+i,frame:'소식',lean:''}));
 return {out,pending:[]};
}
const articles=()=>articleSet().out;
/* Released articles the player has not seen yet (the tablet news icon shows this as a count). Cached for a few seconds
 * because the tab bar asks on every render. Seeing the news tab marks them read. */
let unseenMemo={t:0,n:0};
function unseenArticles(){
 if(S.artSeenAt==null){S.artSeenAt=Date.now();return 0}
 const t=Date.now();if(t-unseenMemo.t<4000)return unseenMemo.n;
 const n=articles().filter(a=>a.at&&a.at>S.artSeenAt).length;unseenMemo={t,n};return Math.min(n,9);
}
function markArticlesSeen(){S.artSeenAt=Date.now();unseenMemo={t:0,n:0}}
/* ---------- news with comments and case-specific opinion ---------- */
function compactCaseName(c){
 return shortName(c).replace(/\s*\(\d{4}[.\-]\d{1,2}[.\-]\d{1,2}\)/g,'').trim();
}
const articlePreview=a=>({headline:a.title,summary:a.body});
/* Headlines and two-line article previews are visible without opening a disclosure.
 * Page state is per browser visit and is never written into career saves. */
const NEWS_PAGE_SIZE=10;
let newsPage=0;
function setNewsPage(page){if(Number.isSafeInteger(page))newsPage=Math.max(0,page)}
function byline(reporter){
 if(!reporter)return '';
 const index=REPORTERS.indexOf(reporter),id='reporter_'+index;
 // Rendering a byline must not create a contact or consume game RNG.
 const face=window.VerdictPeopleArt?.compact(id,NPC[id]||reporter)||'';
 return `<button class="tv-reporter" data-action="reporter" data-i="${index}">${face} ${esc(reporter.name)} 기자</button>`;
}
function newsFeed(limit=60){
 const {out}=articleSet(),seenAt=S.artSeenAt;
 const list=out.slice().sort((a,b)=>(Number(b.day)||0)-(Number(a.day)||0)||(Number(b.at)||0)-(Number(a.at)||0)||(Number(b.index)||0)-(Number(a.index)||0)).slice(0,limit);
 const pages=Math.max(1,Math.ceil(list.length/NEWS_PAGE_SIZE));
 newsPage=Math.max(0,Math.min(newsPage,pages-1));
 if(!list.length)return '<p class="muted">내가 맡은 사건이 생기면 기사가 실려요.</p>';
 const page=list.slice(newsPage*NEWS_PAGE_SIZE,(newsPage+1)*NEWS_PAGE_SIZE);
 return '<div class="tv-news-list">'+page.map(a=>{
  const id=a.caseId+':art'+a.index,n=6+hash(id)%11,c=CASES.find(x=>x.id===a.caseId);
  return `<article class="tv-media-card wf-news-compact"><div class="tv-media-head"><b>${esc(a.outlet)}</b>${a.at&&seenAt!=null&&a.at>seenAt?'<i class="wf-new">NEW</i>':''}<span class="lean ${a.lean||''}">${esc(a.frame)}</span></div>
   <strong class="tv-news-title">${esc(a.title)}</strong><p class="tv-news-summary">${esc(a.body)}</p>
   ${byline(a.reporter)}
   ${c?`<button class="wf-link" data-action="wfopen" data-id="${esc(id)}">💬 ${open.has(id)?'댓글 접기':`댓글 ${n}개`}</button>`:''}
   ${open.has(id)&&c?`<div class="wf-thread">${threadView(thread(c,'art'+a.index,n))}</div>`:''}</article>`;
 }).join('')+'</div>'+
 (pages>1?`<nav class="tv-news-pagination" aria-label="기사 페이지"><button class="btn outline mini" data-action="newsPage" data-page="${newsPage-1}" ${newsPage===0?'disabled':''}>이전</button><span>${newsPage+1} / ${pages} · 전체 ${list.length}건</span><button class="btn outline mini" data-action="newsPage" data-page="${newsPage+1}" ${newsPage===pages-1?'disabled':''}>다음</button></nav>`:'');
}
/* ---------- public opinion, case by case ---------- */
function opinionFeed(){
 const cs=CASES.filter(mine).sort((a,b)=>!!S.cases[a.id].verdict-!!S.cases[b.id].verdict).slice(0,8);
 if(!cs.length)return '<p class="muted">재판이 시작되면 여기서 사건을 두고 사람들이 나눈 말을 볼 수 있어요.</p>';
 return cs.map(c=>{
  const t=S.cases[c.id].trial4,mix=stanceMix(t),f=t?.final,log=t?.mediaLog||[];
  const labels=f?['판결 지지','판결 반대','판단 보류']:[c.kind==='criminal'?'처벌 요구':'원고 지지',c.kind==='criminal'?'피고인 동정':'피고 지지','판단 보류'];
  const agree=f?T.opinionMatch(t.media.O,f.dir):null;
  const dist=f?{a:Math.round(agree*0.8),b:Math.round((100-agree)*0.8),m:0}:{a:mix.pro,b:mix.con,m:mix.mid};if(f)dist.m=100-dist.a-dist.b;
  const steps=log.map(l=>`<li>${esc(TP.session(c,l.s))} 뒤 · ${labels[0]} ${Math.max(5,Math.min(85,Math.round(45+l.O*0.45)))}%${l.ev?` · <b>${esc(l.ev)}</b>`:''}</li>`).join('');
  return `<section class="wf-case"><h4>${esc(shortName(c))} ${f?'· 선고 후 · 판결을 두고':t?.daysDone?'· 재판 중 · 결과를 두고':'· 재판 전 · 예상'}</h4>
  <div class="wf-legend"><span><i style="background:#c8442f"></i>${labels[0]} ${dist.a}%</span><span><i style="background:#2f62a8"></i>${labels[1]} ${dist.b}%</span><span><i style="background:#9a9790"></i>${labels[2]} ${dist.m}%</span></div>
  <div class="wf-bar"><span class="a" style="width:${dist.a}%"></span><span class="b" style="width:${dist.b}%"></span><span class="m" style="width:${dist.m}%"></span></div>
  ${steps?`<details class="wf-steps"><summary>재판이 열릴 때마다 달라진 여론</summary><ul>${steps}</ul></details>`:''}
  <div class="wf-thread">${threadView(thread(c,'plaza',5))}</div></section>`;
 }).join('')+'<p class="muted small">사람들의 반응만으로 판결이 옳았는지 알 수는 없어요.</p>';
}

/* ---------- messages you can answer ----------
 * Each kind has several openings and replies; which one a thread uses is fixed by the thread id, so the same case reads
 * the same after a reload while different cases read differently. `{c}` = case short name, `{v}` = verdict label. */
const V=(arr,seed)=>arr[hash(seed)%arr.length];
const fillT=(x,c)=>String(x).replace(/\{c\}/g,shortName(c)).replace(/\{v\}/g,S.cases[c.id]?.trial4?.final?.label||'판결');
const TPL={
 press:{from:'hyun',text:[
   '이번 {c} 때문에 기자들이 계속 연락해 와. 기자들한테 뭐라고 답할 거야?',
   '야, {c} 기사 때문에 우리 법원 기자실이 난리야. 너한테도 연락 갔을 텐데. 기자들한테 어떻게 답할 거야?',
   '{c} 선고 뒤로 기자들이 내 방까지 찾아오더라. 네 걱정도 돼. 기자들이 연락하면 어떻게 할 거야?',
   '{c} 얘기가 단톡방에도 돌아. 나도 한마디 해야 하나 고민돼서 연락했어. 넌 기자들한테 뭐라고 할 거야?',
   '동기들끼리 {c} 얘기 많이 했어. “{v}” 두고 의견이 갈리더라. 기자들한테 어떻게 답할 거야?'],
  choices:[['silent','아무 답도 하지 않는다',['그래, 판결문에 이유를 다 썼으니 됐지. 다만 기자들이 더 캐물을 수도 있어.','너답다. 기자들이 판결문 내용을 물어볼 테니 한 번 더 읽어 둬.','알겠어. 나도 누가 물으면 모른다고 할게.'],{rel:2,press:-3}],
   ['official','공식 입장만 전달한다',['법원에서 언론을 맡은 공보판사한테 짧게 발표해 달라고 하자. 내가 연결해 줄게.','좋은 생각이야. 꾸미는 말은 빼고 사실만 짧게 전해.','그게 제일 덜 시끄러워. 공보실 번호 보낼게.'],{rel:1,press:3,news:c=>[`재판부, 공보판사에게 입장 전달 “${shortName(c)} 판결 이유는 판결문에 담았다”`,'재판부는 따로 인터뷰를 하지 않고 판결문을 공개해 입장을 밝혔다.']}],
   ['wait','상황을 더 지켜본다',['너무 오래 기다리면 소문이 더 퍼질 수 있어. 필요하면 언제든 연락해.','그래, 며칠 지나면 잦아들 거야. 그래도 밤에 기사 검색은 하지 마.','그러다 일 커지면 나한테 바로 말해.'],{rel:0,press:-1,heat:5}]]},
 late:{from:'senior',text:[
   '{c} 재판이 끝날 무렵 새 증거가 들어왔다며. 상대방한테 반박할 시간을 더 줄 거야?',
   '{c}에 뒤늦게 나온 자료 하나로 재판 결과가 달라질 수도 있다더라. 어디서 나온 자료인지도 확인해 봐. 상대방한테 반박할 시간을 더 줄 거야?',
   '요즘 {c} 기록 보느라 늦게 퇴근한다며. 새로 들어온 자료는 원본까지 확인해 봐. 상대방한테 반박할 시간을 더 줄 거야?',
   '법원 복도에서도 {c} 새 증거 얘기를 하더라. 나도 초임 때 늦게 나온 증거만 믿었다가 혼난 적이 있어. 상대방한테 반박할 시간을 더 줄 거야?',
   '{c} 재판이 다음에 열리기 전에 자료가 하나 더 들어왔다며. 난 그럴 때 왜 이제야 냈는지부터 물어봐. 상대방한테 반박할 시간을 더 줄 거야?'],
  choices:[['time','반박할 시간을 더 주겠습니다',['좋아. 늦게 나온 증거일수록 양쪽 말을 다 들어야 탈이 없어.','그래, 재판을 한 번 더 열면 나중에 판결문에서 길게 해명할 일도 줄어들 거야.','그렇게 해. 서둘러 판결하면 판결문에서도 티가 나.'],{rel:3}],
   ['enough','지금까지 준 시간으로 충분합니다',['네가 판단했다면 됐다. 판결문에 그 이유만 분명히 남겨.','그래, 기록은 네가 제일 많이 봤겠지.','알았다. 대신 판결문에 왜 충분했는지 한 줄은 써 둬.'],{rel:0}],
   ['thanks','조언대로 더 생각해 보겠습니다',['그래, 혼자 끙끙대지 말고.','언제든 물어봐. 나도 그렇게 배웠다.','밥은 챙겨 먹고 해라.'],{rel:2}]]},
 interview:{text:[
   '{o} {r} 기자입니다. {c} 재판을 처음부터 보도해 와서 판사님께 직접 판결 이유를 듣고 싶습니다. 잠깐 인터뷰해 주실 수 있을까요?',
   '안녕하세요, {o} {r} 기자입니다. {c} 선고 뒤 독자들이 판결 이유를 많이 물어봐서 연락드렸습니다. 직접 판결 이유를 말씀해 주실 수 있을까요?',
   '{o}의 {r}입니다. {c} 판결이 지역에서 큰 화제라 판사님 답변을 그대로 기사에 싣고 싶습니다. 질문 두 개만 드려도 될까요?'],
  choices:[['accept','짧게 인터뷰에 응한다',['감사합니다. 판사님 말씀은 왜곡 없이 그대로 싣겠습니다.'],{rel:6}],
   ['decline','정중히 거절한다',['알겠습니다. 그래도 다음 판결도 계속 지켜보겠습니다.','아쉽지만 이해합니다. 판결문을 다시 읽어 보겠습니다.'],{rel:-3}],
   ['office','공보판사에게 요청하라고 한다',['법원에서 언론을 맡은 분께 다시 요청드리겠습니다.','알겠습니다. 공식 절차로 다시 연락드리겠습니다.'],{rel:1,press:2}]]},
 pressure:{text:()=>'',
  choices:[['refuse','정중히 거절한다','… 알겠습니다. 제가 괜한 말씀을 드렸네요.',{}],
   ['report','법원 감사 담당자에게 보고한다','(답장이 오지 않는다)',{}],
   ['ignore','답하지 않고 넘어간다','(읽음 표시만 남았다)',{}]]},
 truth:{text:()=>'',
  choices:[['thanks','말해 줘서 고맙다고 답한다','들어 주셔서 감사합니다. 이제야 조금 마음이 놓여요.',{rel:6}],
   ['final','판결은 이미 확정됐다고 답한다','네, 압니다. 그래도 판사님은 아셔야 할 것 같았어요.',{rel:0}],
   ['where','필요하면 어디에 알릴지 안내한다','알려 주신 곳에 정식으로 말해 보겠습니다. 용기를 내 볼게요.',{rel:3}]]},
 mentor:{from:'senior',text:[
   '{c} 재판 기록을 읽어 봤네. 자네도 이제 재판장 경험이 쌓였으니 신임 판사들에게 재판 절차를 설명해 주면 좋겠어. 이번 모임에 함께하겠나?',
   '{c} 판결 뒤에 후배 판사들이 재판 기록을 같이 읽는 모임을 연다네. 모임에서 뭐가 어려웠는지 얘기해 주겠나?',
   '동료 판사들이 {c} 재판을 어떻게 진행했는지 듣고 싶어 하네. 모임에서 자네 경험을 나눠 주겠나?'],
  choices:[['join','재판을 진행한 경험을 들려준다',['좋아. 자네가 재판 기록을 어떻게 살폈는지 들려주면 되네.','후배들에게도 좋은 배움이 될 걸세.'],{rel:5}],
   ['observe','모임에 가서 다른 사람 얘기를 듣는다',['다른 사람 얘기를 잘 듣는 것도 중요하지. 다음엔 자네 경험도 들려주게.'],{rel:2}],
   ['decline','재판에 집중하겠다고 답한다',['알겠네. 여유가 생기면 다시 이야기하세.'],{rel:0}]]},
 colleague:{from:'hyun',text:[
   '{c} 건으로 고생 많았지. 동기 몇 명이랑 끝난 사건의 공개 판결문을 읽고 얘기하려고 해. 너도 같이 읽어 볼래?',
   '이번에 동기들이 {c} 판결문을 함께 읽고 각자 어떻게 생각하는지 얘기하기로 했어. 너도 같이 읽어 볼래?',
   '{c} 판결 이유를 읽다 보니 같이 고민해 보고 싶은 게 많더라. 비공개 기록은 빼고 얘기하려고 해. 공개된 판결문을 같이 살펴볼래?'],
  choices:[['discuss','공개 판결문을 함께 검토한다',['좋아. 판결문에서 어떤 근거로 결론을 내렸는지 얘기해 보자.'],{rel:4}],
   ['listen','동료들 생각을 먼저 듣는다',['좋아, 서로 배울 점이 있지.'],{rel:2}],
   ['later','다음에 참석하겠다고 한다',['알겠어. 다음에 다시 연락할게.'],{rel:0}]]},
 review:{from:'senior',text:[
   '{c} 평가 봤다. 너무 신경 쓰지 마. 이번 평가를 보니 어떤 생각이 들어?',
   '{c} 평가가 꽤 나쁘게 나왔더라. 나도 그런 해가 있었다. 이번 평가를 보니 어떤 생각이 들어?',
   '{c} 평가에서 지적한 내용을 잘 읽어 봐. 다음에 판결할 때 도움이 될 거야. 이번 평가를 어떻게 받아들이고 있어?',
   '퇴근 전에 {c} 평가를 읽었다. 할 말이 많을 텐데. 평가를 보고 제일 먼저 무슨 생각이 들었어?'],
  choices:[['proc','증거를 모은 절차를 더 살피겠습니다',['그게 제일 중요하지. 증거를 잘못된 방법으로 모으면 판결도 달라질 수 있어.','좋아. 증거 목록 옆에 각 증거를 어떻게 얻었는지 한 줄씩 적어 봐.'],{rel:3}],
   ['crowd','여론은 신경 쓰지 않겠습니다',['그래야지. 대신 판결 이유는 누구나 읽을 수 있게 써.','맞아. 그래도 사람들이 왜 화났는지는 한 번 읽어 봐. 거기서 배울 게 있어.'],{rel:1}],
   ['unfair','솔직히 억울합니다',['그럴 수 있어. 리뷰가 늘 맞는 것도 아니고. 술 한잔하자.','억울한 건 억울한 거지. 다음 주에 점심 먹자, 내가 살게.'],{rel:4}]]}
};
const textOf=(tp,c,r,seed)=>{const x=typeof tp.text==='function'?tp.text(c,r):V(tp.text,seed);return fillT(x,c).replace(/\{o\}/g,r?.outlet||'').replace(/\{r\}/g,r?.name||'')};
const replyOf=(x,seed)=>Array.isArray(x)?V(x,seed):x;
/* the interview: two questions, three ways to answer each; the answers become an article and move public opinion */
const IQ=[
 {q:['판결에서 가장 무게를 둔 것은 무엇이었습니까?','판결 이유를 한 문장으로 말씀해 주신다면요?','이번 판결의 출발점은 어디였나요?'],
  a:[['record','기록과 증거로 확인한 사실만 봤다',{trust:6,rel:2}],['law','법에서 정한 증명 기준을 지켰다',{trust:4,rel:1}],['people','양쪽 사정을 끝까지 들었다',{trust:3,rel:3}]]},
 {q:['이번 판결을 비판하는 사람들이 많습니다. 이런 비판을 어떻게 받아들이십니까?','“상식과 다르다”는 반응도 있습니다. 이런 반응에 하실 말씀이 있나요?','판결에 동의하지 않는 독자들에게 하실 말씀이 있습니까?'],
  a:[['humble','비판도 받아들인다',{trust:5,rel:3}],['firm','여론과 판결은 다를 수 있다',{trust:1,rel:0}],['blame','일부 보도가 사실과 다르다',{trust:-8,rel:-8}]]}];
const SAY={record:c=>`재판 기록과 증거로 확인할 수 있는 사실만 놓고 판단했습니다.`,law:()=>'형사 재판이든 민사 재판이든 사실을 어느 정도까지 증명해야 하는지 법으로 정해 놨습니다. 저는 그 기준을 지켰습니다.',people:()=>'양쪽 당사자의 사정을 끝까지 들었습니다. 판결문에 다 담지 못한 이야기도 있습니다.',
 humble:()=>'판결을 내린 판사로서 비판도 받아들이겠습니다. 판결문을 다시 읽어 봐 주셨으면 합니다.',firm:()=>'여론과 판결이 늘 같을 수는 없습니다. 판사는 법정에 나온 증거와 진술을 바탕으로 판단합니다.',blame:()=>'일부 보도는 법정에서 확인된 사실과 다릅니다. 그 점은 바로잡고 싶습니다.'};
function interviewStep(th,choiceId,c){
 const r=NPC[th.from]?.reporter!=null?REPORTERS[NPC[th.from].reporter]:null,t=c&&S.cases[c.id]?.trial4;
 th.answers??=[];
 if(th.stage==null){ // the first reply: accept or not
  if(choiceId!=='accept')return false;
  th.stage=0;th.lines.push({me:false,text:V(IQ[0].q,th.id+':q0')});return true}
 const step=IQ[th.stage],a=step.a.find(x=>x[0]===choiceId);if(!a)return true;
 th.answers.push(choiceId);th.lines.push({me:true,text:SAY[choiceId](c)});
 S.relations[th.from]=Math.max(0,Math.min(100,(S.relations[th.from]??30)+(a[2].rel||0)));
 if(th.stage+1<IQ.length){th.stage++;th.lines.push({me:false,text:V(IQ[th.stage].q,th.id+':q'+th.stage)});return true}
 // finished: the article, its effect on opinion and on the press
 th.stage='done';th.picked='accept';
 const trust=th.answers.reduce((n,k)=>n+(IQ.flatMap(x=>x.a).find(x=>x[0]===k)?.[2].trust||0),0);
 const f=t?.final,side=f?T.sideOf(f.dir):0;
 if(t?.media&&side)t.media.O=Math.max(-100,Math.min(100,t.media.O+Math.sign(side)*trust*2));
 if(S.press4?.reporters)for(const x of Object.values(S.press4.reporters))x.mood=Math.max(0,Math.min(100,(x.mood??50)+Math.round(trust/2)));
 const tone=trust>=8?'공감':trust>=3?'담담':'논란';
 const title=tone==='공감'?`[인터뷰] ${S.name||'재판장'} 판사 "${cutQ(SAY[th.answers[0]](c))}"`:tone==='담담'?`[인터뷰] ${shortName(c)} 재판장이 말한 판결의 이유`:`[인터뷰] ${shortName(c)} 재판장 “보도가 사실과 달라”… 법조계 “부적절”`;
 const body=`${r?.outlet||'법조일보'} ${r?.name||''} 기자가 ${shortName(c)} 사건을 맡은 ${S.name||'재판장'} 판사를 만났다. 판결할 때 무엇을 가장 중요하게 봤느냐고 묻자 “${SAY[th.answers[0]](c)}”라고 답했다. 판결을 비판하는 사람들에게는 “${SAY[th.answers[1]](c)}"라고 말했다. ${tone==='공감'?'인터뷰가 실린 뒤 판결을 다시 읽어 보겠다는 반응이 이어졌다.':tone==='담담'?'짧은 인터뷰였지만 판사에게 직접 판결 이유를 들어서 좋았다는 반응이 나왔다.':'판사가 직접 언론을 비판한 건 적절하지 않았다는 지적이 나온다.'}`;
 if(f){f.interviews??=[];f.interviews.push({outlet:r?.outlet||'법조일보',reporter:r?.name||'',title,body,tone,trust})}
 news(title,body,r?.outlet||'법조일보');
 th.lines.push({me:false,text:tone==='논란'?'말씀 그대로 싣겠습니다. 반응이 클 것 같습니다.':'감사합니다. 내일 아침 기사로 나갑니다.'});
 if(typeof remember==='function')remember(th.from,'인터뷰',`${shortName(c)} 판결 인터뷰 · ${tone}`,c.id);
 return true;
}
const cutQ=(x,n=24)=>{x=String(x).replace(/[.。]$/,'');return x.length>n?x.slice(0,n-1)+'…':x};
function threads(){S.threads??=[];return S.threads}
function addThread(kind,c,from){
 const tp=TPL[kind],who=from||tp?.from;if(!tp||!NPC[who])return;const r=NPC[who].reporter!=null?REPORTERS[NPC[who].reporter]:null;
 const tid=kind+':'+c.id+(from?':'+from:'');threads().unshift({id:tid,kind,caseId:c.id,from:who,week:S.week,at:Date.now(),lines:[{me:false,text:textOf(tp,c,r,tid)}],picked:null});
 threads().splice(40);
 if(typeof toast==='function')toast(`💬 ${NPC[who].name}${r?' 기자':''}에게서 문자가 왔어요`);
}
function addCustom(kind,c,from,text,note){
 const id=kind+':'+c.id;if(!NPC[from]||threads().some(x=>x.id===id))return false;
 threads().unshift({id,kind,caseId:c.id,from,week:S.week,at:Date.now(),lines:[{me:false,text}],picked:null});threads().splice(40);
 if(typeof toast==='function')toast(note||`💬 ${NPC[from].name}에게서 문자가 왔어요`);return true;
}
const addTruth=(c,from,text)=>addCustom('truth',c,from,text,`💬 ${NPC[from]?.name}에게서 오래 미뤄 둔 연락이 왔어요`);
function scan(){
 if(!S?.name)return false;let added=false;
 for(const c of CASES){const t=S.cases[c.id]?.trial4;if(!t)continue;
  const has=k=>threads().some(x=>x.id===k+':'+c.id);
  if(t.final&&!has('press')&&(t.final.media?.H??0)>=50){addThread('press',c);added=true}
  if(t.lateDone&&!t.final&&!has('late')){addThread('late',c);added=true}
  if(t.final?.reviewShown&&t.final.review<60&&Number(S.week)>=Number(S.cases[c.id]?.closedWeek??S.week)+39&&!has('review')){addThread('review',c);added=true}
  // Relationship benefits are social/professional only. No private case records or outcome modifiers.
  if(t.final&&(S.relations?.senior??0)>=65&&!has('mentor')&&hash(c.id+'mentor')%4===0){addThread('mentor',c);added=true}
  if(t.final&&(S.relations?.hyun??0)>=65&&!has('colleague')&&hash(c.id+'colleague')%4===0){addThread('colleague',c);added=true}
  if(t.final&&!t.final.pressDone){t.final.pressDone=true;added=true;const side=T.sideOf(t.final.dir);
   if(side===1||side===-1)for(const r of reporterPair(c)){const i=REPORTERS.indexOf(r),id=reporterNPC(i);if(!id)continue;
    const up=(side===1)===(r.side==='p');S.relations[id]=Math.max(0,Math.min(100,(S.relations[id]??30)+(up?6:-6)));
    S.pressBook??={};const b=S.pressBook[i]??={up:0,down:0,asked:false};up?b.up++:b.down++;
    remember(id,'기사',`${shortName(c)} 판결을 ${up?'호의적으로':'비판적으로'} 보도`,c.id);
    if(!up&&!b.asked&&(b.down>=2||c.importance>=4)){b.asked=true;addThread('interview',c,id)}}
   // any verdict in a case people care about draws one interview request (v6.9), the critical outlet first
   if(c.importance>=3&&!threads().some(x=>x.kind==='interview'&&x.caseId===c.id)){const pr=reporterPair(c),crit=side===1?pr[1]:side===-1?pr[0]:pr[hash(c.id+'iv')%2],i=REPORTERS.indexOf(crit),id=reporterNPC(i);if(id)addThread('interview',c,id)}}
 }
 if(added)save();return added;
}
function answer(id,choiceId){
 const th=threads().find(x=>x.id===id);if(!th||th.picked)return;
 const c=CASES.find(x=>x.id===th.caseId);
 if(th.kind==='interview'&&(th.stage!=null||choiceId==='accept')){
  if(th.stage==null){th.lines.push({me:true,text:'짧게 인터뷰에 응한다'},{me:false,text:'감사합니다. 판사님 말씀은 왜곡 없이 그대로 싣겠습니다.'})}
  if(interviewStep(th,choiceId,c)){save();render();return}}
 const ch=choicesOf(th).find(x=>x[0]===choiceId);if(!ch)return;
 const eff=ch[3]||{};
 th.picked=choiceId;th.lines.push({me:true,text:ch[1]},{me:false,text:replyOf(ch[2],th.id+':'+choiceId)});
 S.relations[th.from]=Math.max(0,Math.min(100,(S.relations[th.from]??30)+(eff.rel||0)));
 if(eff.press&&S.press4?.reporters)for(const r of Object.values(S.press4.reporters))r.mood=Math.max(0,Math.min(100,(r.mood??50)+eff.press));
 const t=c&&S.cases[c.id]?.trial4;if(eff.heat&&t)t.media.H=Math.min(100,t.media.H+eff.heat);
 if(eff.news&&c){const rr=NPC[th.from]?.reporter!=null?REPORTERS[NPC[th.from].reporter]:null;const [title,body]=eff.news(c,rr);news(title,body,rr?.outlet||'법조일보')}
 window.VerdictV6?.onReply?.(th,choiceId,c);
 if(typeof remember==='function'){if(eff.memo)remember(th.from,'인연',eff.memo,c?.id||null);else remember(th.from,'문자',c?`${shortName(c)}에 대해 "${ch[1]}"라고 답함`:`"${ch[1]}"라고 답함`,c?.id||null)}
 save();render();
}
/* v11: texts grouped by person — a list of contacts (latest line, unread mark) and one conversation at a time, with the
 * person's card one tap away. Threads tied to a case and plain notices from the same person read as one conversation.
 * A thread waiting for a reply always counts as unread; anything newer than the last time the conversation was opened
 * does too. Nothing here is needed to play a trial. */
const seenAt=id=>(S.msgSeen||{})[id]||0;
function contacts(){
 const map=new Map(),touch=(id,at,text,unread)=>{if(!id||!NPC[id])return;const x=map.get(id)||{id,at:-1,last:'',unread:0};if(at>=x.at){x.at=at;x.last=text}if(unread)x.unread++;map.set(id,x)};
 for(const th of threads()){const at=th.at||0,l=th.lines[th.lines.length-1];touch(th.from,at,l?.text||'',!th.picked||at>seenAt(th.from))}
 for(const m of S.msgs||[]){const at=m.at||0;touch(m.from,at,m.body,!!m.at&&at>seenAt(m.from))}
 return [...map.values()].sort((a,b)=>(b.unread>0)-(a.unread>0)||b.at-a.at);
}
function conversation(id){
 const items=[];
 for(const th of threads().filter(x=>x.from===id))items.push({at:th.at||0,th});
 for(const m of (S.msgs||[]).filter(x=>x.from===id))items.push({at:m.at||0,m});
 items.sort((a,b)=>a.at-b.at);
 /* only the newest unanswered text offers replies; older ones simply stay unanswered (no pile of buttons) */
 const open=[...items].reverse().find(x=>x.th&&!x.th.picked)?.th;
 return items.slice(-30).map(({th,m})=>m?`<p class="wf-bubble">${esc(m.body)}</p>`:`${th.lines.map(l=>`<p class="wf-bubble ${l.me?'me':''}">${esc(l.text)}</p>`).join('')}
  ${th.picked||th!==open?'':`<div class="wf-choices">${choicesOf(th).map(([k,l])=>`<button class="btn outline mini" data-action="wfreply" data-id="${esc(th.id)}" data-choice="${k}">${esc(l)}</button>`).join('')}</div>`}`).join('');
}
const choicesOf=th=>th.kind==='interview'&&typeof th.stage==='number'?IQ[th.stage].a.map(x=>[x[0],x[1]]):(th.choices||TPL[th.kind]?.choices||[]);
function messagesView(){
 const who=ui.msgWith&&NPC[ui.msgWith]?ui.msgWith:null;
 if(who){(S.msgSeen??={})[who]=Date.now();const p=NPC[who];
  return `<div class="wf-convo-head"><button class="btn ghost mini" data-action="wfwith" data-id="">‹ 목록</button>${avatar(who)}<div><b>${esc(p.name)}</b><div class="xs muted">${esc(p.role||'')}</div></div><button class="btn outline mini" data-action="npc" data-id="${esc(who)}">인물카드</button></div>
  <div class="wf-convo">${conversation(who)||'<p class="muted">주고받은 문자가 없어요.</p>'}</div>`}
 const list=contacts();
 return `<h2>💬 문자</h2><p class="muted small">답장은 하지 않아도 괜찮아요. 답에 따라 관계가 조금 달라질 수 있어요.</p>
 ${list.length?`<div class="wf-contacts">${list.map(x=>`<button class="wf-contact" data-action="wfwith" data-id="${esc(x.id)}">${avatar(x.id)}<span><b>${esc(NPC[x.id].name)}</b><small>${esc(String(x.last).slice(0,46))}</small></span>${x.unread?`<i class="wf-unread">${x.unread}</i>`:''}</button>`).join('')}</div>`:'<p class="muted">아직 주고받은 문자가 없어요.</p>'}`;
}
/* v11: an everyday text (not tied to a case) with its own 2~3 replies: [id, my words, their answer, {rel, memo}] */
function addSocial(x){
 if(!NPC[x.from]||threads().some(t=>t.id==='social:'+x.key))return false;
 threads().unshift({id:'social:'+x.key,kind:'social',caseId:x.caseId||null,from:x.from,week:S.week,at:Date.now(),lines:[{me:false,text:x.text}],choices:x.choices,picked:null});threads().splice(40);
 if(typeof toast==='function')toast(`💬 ${NPC[x.from].name}에게서 문자가 왔어요`);return true;
}


// The same one-line title and two-line text in home and tablet news, regardless of older CSS.
const articleStyle=document.createElement('style');
/* v10.1.1: CSS line clamps must always clip. Previous -webkit-line-clamp with
 * overflow:visible and line-clamp:initial made lines paint over following cards
 * on iOS Safari. Tablet articles expand naturally; only HOME previews clamp. */
articleStyle.textContent=`
.tv-media-card.wf-news-compact,.tv-headlines,.tv-headline{height:auto!important;min-height:0!important;max-height:none!important}
.tv-media-card.wf-news-compact .tv-news-title,.tv-media-card.wf-news-compact .tv-news-summary{
 display:block!important;-webkit-line-clamp:unset!important;line-clamp:unset!important;
 -webkit-box-orient:initial!important;overflow:visible!important;
 white-space:normal!important;overflow-wrap:anywhere;word-break:keep-all;
 height:auto!important;max-height:none!important;position:static!important
}
.tv-media-card.wf-news-compact .tv-news-title{font-size:15px;line-height:1.5!important;margin:10px 0 6px}
.tv-media-card.wf-news-compact .tv-news-summary{font-size:13px;line-height:1.65!important;margin:6px 0 10px!important}
.tv-headlines .tv-headline{display:block!important;padding:14px 0!important;overflow:hidden;position:relative}
.tv-headlines .tv-headline .tv-news-title,.tv-headlines .tv-headline .tv-news-summary{
 display:-webkit-box!important;-webkit-box-orient:vertical!important;
 overflow:hidden!important;white-space:normal!important;overflow-wrap:anywhere;word-break:keep-all;
 height:auto!important;position:static!important
}
.tv-headlines .tv-headline .tv-news-title{-webkit-line-clamp:2!important;line-clamp:2!important;line-height:1.5!important;margin:5px 0!important}
.tv-headlines .tv-headline .tv-news-summary{-webkit-line-clamp:3!important;line-clamp:3!important;line-height:1.6!important;margin:6px 0 0!important}
.wf-article-full{display:block;margin:9px 0 11px;color:#39465a;font-size:13px;clear:both}
.wf-article-full summary{display:list-item;cursor:pointer;color:#41617f;font-weight:650;line-height:1.5}
.wf-article-full p{display:block!important;-webkit-line-clamp:unset!important;line-clamp:unset!important;
 overflow:visible!important;white-space:normal;overflow-wrap:anywhere;line-height:1.7;margin:10px 0!important}
.wf-news-compact .tv-reporter{display:block;margin-top:9px;clear:both}
.wf-contacts{display:flex;flex-direction:column;gap:6px}.wf-contact{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fffdf8;border:1px solid #e6ddcf;border-radius:12px;padding:8px 10px}
.wf-contact span{flex:1;min-width:0}.wf-contact b{display:block}.wf-contact small{display:block;color:#6b7280;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wf-contact .avatar,.wf-convo-head .avatar{width:38px;height:38px;flex:none}.wf-unread{font-style:normal;background:#c8442f;color:#fff;border-radius:10px;padding:1px 7px;font-size:12px}
.wf-convo-head{display:flex;align-items:center;gap:8px;margin-bottom:10px}.wf-convo-head>div{flex:1;min-width:0}.wf-convo{display:flex;flex-direction:column;gap:6px}
.wf-news-opinion{display:flex;flex-wrap:wrap;gap:5px 14px;margin:12px 0 8px;padding:9px 0;border-top:1px solid #e6ddcf;font-size:12px;color:#5c6572;clear:both}
.wf-news-opinion span{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.wf-opinion-dot{width:7px;height:7px;border-radius:50%;display:inline-block;background:#c8442f}
.wf-opinion-1{background:#2f62a8}.wf-opinion-2{background:#9a9790}
.tv-news-pagination{display:flex;align-items:center;justify-content:center;gap:14px;padding:15px 0}
`;
document.head.appendChild(articleStyle);

/* ---------- hooks ---------- */
if(window.VerdictMedia){window.VerdictMedia.articles=articles;window.VerdictMedia.unseenArticles=unseenArticles;window.VerdictMedia.markArticlesSeen=markArticlesSeen;window.VerdictMedia.newsFeed=newsFeed;window.VerdictMedia.setNewsPage=setNewsPage;window.VerdictMedia.socialFeed=()=>opinionFeed();window.VerdictMedia.previewArticle=a=>{const c=CASES.find(x=>x.id===a.caseId);return c?articlePreview(a,c):{headline:a.title,summary:a.body}}}
/* Read-only P4 bridge: the native news tablet receives the same canonical
 * public chronology as the shared courtroom. Local personal articles are kept
 * separate and personal relations/saves never become shared world authority.
 * Every field is escaped and every event came through the invited-player API.
 */
function sharedWorldTabletNews(){
 if(window.VERDICT_CONFIG?.p4SharedWorld!==true||
    !window.VerdictAuth?.online||!window.VerdictSharedWorld)return '';
 const shared=window.VerdictSharedWorld;
 const news=(shared.events||[]).filter(ev=>ev&&
  ['incident_reported','investigation_opened','indictment_filed','case_assigned',
   'hearing_opened','judgment_published','appeal_reported','aftermath_published',
   'npc_public_update'].includes(ev.event_type)).slice(-30).reverse();
 const people=(shared.npcs||[]).slice(0,18);
 if(!news.length&&!people.length)return '';
 const titles={incident_reported:'사건 발생',investigation_opened:'수사 개시',
  indictment_filed:'기소',case_assigned:'사건 배당',hearing_opened:'공판 개정',
  judgment_published:'판결 선고',appeal_reported:'항소',aftermath_published:'후일담',
  npc_public_update:'인물 변화'};
 return '<section class="wf-shared-chronology" aria-label="공유 세계 공식 기록">'+
  '<h3>🌐 공유 세계 공식 기록</h3><p class="muted small">두 판사에게 공통으로 일어난 일이에요. 각자 맡은 재판 기사·인물 관계는 따로 기록돼요.</p>'+
  news.map(ev=>{
   const title=String(ev.public_data?.title||ev.public_data?.eventLabel||titles[ev.event_type]);
   const summary=String(ev.public_data?.summary||ev.public_data?.judgment||'');
   return '<article class="feed"><small>세계 '+esc(ev.game_day)+'일 · '+
    esc(titles[ev.event_type])+'</small><b>'+esc(title)+'</b>'+
    (summary?'<p>'+esc(summary)+'</p>':'')+'</article>';
  }).join('')+
  (people.length?'<details><summary>공통 세계 인물 '+esc(people.length)+'명 · 공개 근황</summary>'+
   people.map(p=>'<p>'+esc(p.public_profile?.name||p.npc_id)+' · '+
    esc(p.public_profile?.profession||p.public_profile?.publicRole||'')+' · '+
    esc(p.life_status==='dead'?'사망':p.life_status==='alive'?'생존':'상태 미상')+'</p>').join('')+
   '</details>':'')+'</section>';
}
const priorTablet=tabletInner;
tabletInner=function(){
 if(ui.tabletTab==='messages')return messagesView();
 if(ui.tabletTab==='social'){ui.tabletTab='news';}
 if(ui.tabletTab==='news')return '<h2>기사</h2><p class="muted small">내 법정에서 일이 있을 때마다 올라옵니다.</p>'+sharedWorldTabletNews()+newsFeed(60);
 return priorTablet();
};
const priorHome=home;
home=function(){
 const waiting=threads().filter(x=>!x.picked).length;
 return (waiting?`<button class="wf-home" data-action="tablet" data-sub="messages">💬 답장을 기다리는 문자 ${waiting}건</button>`:'')+priorHome();
};
const priorPopup=popupNPC;
popupNPC=function(id){priorPopup(id);const p=NPC[id];if(p&&p.reporter!=null&&window.VerdictTrialPlay?.addToModal)VerdictTrialPlay.addToModal(reporterNote(p.reporter))};
const priorClick=clicker;
clicker=function(e){
 const el=e.target.closest('[data-action]'),a=el?.dataset.action;
 if(a==='wfopen'){e.preventDefault();const id=el.dataset.id;open.has(id)?open.delete(id):open.add(id);render();return}
 if(a==='reporter'){e.preventDefault();const id=reporterNPC(Number(el.dataset.i));if(id)popupNPC(id);return}
 /* v11.0.3: tapping 메시지 again (or any tablet app) goes back to the list of people, not the last open conversation */
 if(a==='tablet')ui.msgWith=null;
 if(a==='wfreply'){e.preventDefault();answer(el.dataset.id,el.dataset.choice);return}
 if(a==='wfwith'){e.preventDefault();ui.msgWith=el.dataset.id||null;if(ui.modal&&typeof closeModal==='function')closeModal();else if(ui.modal){ui.modal=null;const r=document.getElementById('modal-root');if(r)r.innerHTML=''}
  ui.tabletTab='messages';if(typeof changeTab==='function'&&ui.tab!=='tablet')changeTab('tablet');else render();return}
 return priorClick(e);
};
/* leaving the tablet closes the open conversation too, so the next visit starts at the list */
if(typeof changeTab==='function'){const priorTab=changeTab;changeTab=function(tab){if(tab!=='tablet')ui.msgWith=null;return priorTab.apply(this,arguments)}}
setInterval(()=>{if(scan()&&!ui.modal&&(ui.tab==='home'||ui.tab==='tablet'))render()},30000);
setTimeout(()=>{if(scan()&&!ui.modal)render()},2500);
window.VerdictWorld={addSocial,contacts,addTruth,addCustom,scan,thread,opinionFeed,newsFeed,answer,reporters:()=>REPORTERS,reporterNPC,press};
})();
