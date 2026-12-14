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
 pro:[f=>`${f.ev} 보니까 거의 확실한 것 같은데요`,f=>`${f.B} 쪽 이야기는 처음부터 일관됐어요`,f=>`이 정도면 책임을 묻는 게 맞다고 봅니다`,f=>`${f.A} 쪽 해명이 갈수록 궁색해지네요`,f=>`피해자 입장에서 생각하면 가볍게 끝내면 안 됩니다`],
 con:[f=>`${f.ev} 하나로 단정하기엔 이르지 않나요`,f=>`증거 수집 절차가 엉망이면 다 소용없죠`,f=>`아직 아무것도 확정된 거 없습니다. 무죄 추정이에요`,f=>`${f.A} 쪽 사정도 들어 봐야죠`,f=>`언론이 너무 한쪽으로 몰아가는 느낌`],
 mid:[f=>`판결문 나오기 전까지는 판단 보류합니다`,f=>`재판은 여론으로 하는 게 아니죠`,f=>`양쪽 말이 다 일리가 있어서 어렵네요`,f=>`기자님들 사실만 써 주세요`,f=>`다음 기일 기사 기다립니다`],
 late:[f=>`${f.late} 나오고 나서 생각이 좀 바뀌었어요`,f=>`막판에 ${f.late}? 타이밍이 묘하네요`],
 flip:[f=>`${f.flip} 증인 말이 바뀐 게 제일 큰 변수 같아요`,f=>`증인이 말을 바꾸면 뭘 믿어야 하나요`],
 illegal:[f=>`${f.illegal} 뺀 건 잘했다고 봅니다. 절차는 지켜야죠`,f=>`불법으로 얻은 증거라도 진실이면 써야 하는 거 아닌가`],
 /* before the verdict people guess; after it they judge the judge */
 guessP:[f=>`이건 ${f.crim?'유죄':'원고 승'} 나온다에 한 표`,f=>`${f.ev} 나온 순간 끝났다고 봅니다`,f=>`${f.A} 쪽 표정 보니 본인들도 아는 듯`,f=>`${f.crim?'구형대로 갈 것 같네요':'청구 대부분 인정될 것 같아요'}`,f=>`판사가 증거만 제대로 보면 결론은 뻔해요`],
 guessD:[f=>`${f.crim?'무죄':'원고 패소'} 가능성 꽤 있다고 봅니다`,f=>`${f.ev}만으로는 부족해 보이는데요`,f=>`판사가 절차 꼼꼼히 보면 뒤집힐 수도`,f=>`여론이랑 판결은 다를 거예요. 두고 봅시다`,f=>`${f.A} 쪽 변호인이 만만치 않던데요`],
 guessM:[f=>`이번 재판부는 어떻게 볼지 정말 궁금하네요`,f=>`다음 기일에 뭐가 나오느냐가 관건`,f=>`예상이 반반으로 갈리는 사건`,f=>`판결 나오면 이유부터 읽어 볼 생각입니다`],
 praise:[f=>`판결 이유 읽어 보니 증거를 하나하나 따졌네요. 납득됩니다`,f=>`여론에 휘둘리지 않은 판결이라 봅니다`,f=>`${f.verdict}${f.sentence?`, ${f.sentence}`:''}… 적절하다고 봐요`,f=>`이번 재판장 꼼꼼하네요. 절차를 제대로 지켰어요`,f=>`처음엔 반대였는데 판결문 보고 생각이 바뀌었습니다`],
 blame:[f=>`${f.verdict}라니 판사가 뭘 본 건지 모르겠네요`,f=>`${f.sentence||f.verdict}? 이건 아니죠`,f=>`판사가 ${f.ev}를 너무 가볍게 봤어요`,f=>`이러니 법원 판결을 못 믿는 겁니다`,f=>`재판부가 한쪽 말만 들은 것 같아요`],
 after:[f=>`${f.verdict}${f.sentence?`, ${f.sentence}`:''}… 판결문 이유를 읽어 보니 이해는 갑니다`,f=>`${f.verdict}라니 솔직히 예상 못 했어요`,f=>`${f.sentence||f.verdict}이 적당한지는 모르겠네요`,f=>`결과보다 판결 이유가 궁금했는데 꽤 자세하네요`]
};
const REPLY={pro:[`그건 결과론 아닌가요`,`증거가 그거 하나뿐이에요?`,`저도 같은 생각입니다`],con:[`그럼 피해자는요?`,`절차 얘기만 하면 끝이 없죠`,`맞아요, 아직 모르는 게 많아요`],mid:[`이게 제일 맞는 말`,`판단 보류도 하나의 의견이죠`,`그래도 여론은 이미 기울었어요`]};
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
 {name:'서은채',g:'여',outlet:'중앙사회신문',side:'p',style:'victim',bio:'피해자 지원센터 취재로 이름을 알린 사회부 12년 차',voice:'피해자의 하루가 어떻게 무너졌는지부터 쓴다'},
 {name:'이재석',g:'남',outlet:'서울법정일보',side:'p',style:'police',bio:'경찰서 출입 9년, 수사 기록을 가장 먼저 읽는 기자',voice:'수사팀이 쌓은 증거의 무게를 믿는다'},
 {name:'구태오',g:'남',outlet:'민생24',side:'p',style:'hot',bio:'조회수 1위를 놓친 적 없는 화제성 담당',voice:'방청석의 분노를 그대로 옮긴다'},
 {name:'정하린',g:'여',outlet:'한빛경제',side:'p',style:'money',bio:'소비자·노동 분쟁을 오래 쫓은 경제사회부 기자',voice:'힘이 약한 쪽의 손해가 얼마인지 묻는다'},
 {name:'오세진',g:'남',outlet:'사회안전통신',side:'p',style:'safety',bio:'산업재해와 안전사고만 8년째 쓰는 기자',voice:'같은 일이 또 일어날 수 있는지를 따진다'},
 {name:'남궁윤',g:'여',outlet:'라디오정의',side:'p',style:'voice',bio:'라디오 시사 프로그램 출신, 당사자 인터뷰를 즐겨 싣는다',voice:'당사자의 목소리를 문장 그대로 옮긴다'},
 {name:'김다온',g:'여',outlet:'청년프레스',side:'p',style:'young',bio:'2년 차 막내 기자, 같은 또래 피해자 사건에 마음이 쓰인다',voice:'청년들이 이 사건을 어떻게 보는지 묻는다'},
 {name:'류태민',g:'남',outlet:'현장타임즈',side:'p',style:'scene',bio:'사건 현장부터 가 보는 발로 뛰는 기자',voice:'현장의 모습으로 기사를 연다'},
 {name:'홍지아',g:'여',outlet:'동부종합일보',side:'p',style:'local',bio:'지역 사회를 20년째 지킨 지역 데스크',voice:'동네가 이 사건을 어떻게 겪고 있는지 쓴다'},
 {name:'황보람',g:'여',outlet:'오늘의쟁점',side:'p',style:'opinion',bio:'논설위원 출신, 단호한 문장으로 유명하다',voice:'책임을 분명히 하라고 쓴다'},
 {name:'윤도경',g:'남',outlet:'시사돋보기',side:'d',style:'probe',bio:'강압 수사 보도로 상을 받은 탐사 기자',voice:'증거를 어떻게 얻었는지부터 의심한다'},
 {name:'박서윤',g:'여',outlet:'코리아재판뉴스',side:'d',style:'rights',bio:'국선 변호인 출신으로 피고인 인권을 다뤄 온 법조 기자',voice:'"아직 증명되지 않았다"는 문장을 아끼지 않는다'},
 {name:'마지훈',g:'남',outlet:'데이터사회',side:'d',style:'data',bio:'판결문을 숫자와 구조로 읽는 데이터 기자',voice:'빈칸이 남은 증거를 하나씩 센다'},
 {name:'한민지',g:'여',outlet:'재판브리핑',side:'d',style:'court',bio:'법원 출입 10년 차, 양쪽 말을 다 들어야 쓰는 기자',voice:'여론보다 절차를 먼저 본다'},
 {name:'차은호',g:'남',outlet:'팩트노트',side:'d',style:'fact',bio:'팩트체크 전담, 기사에 출처를 다 다는 기자',voice:'확인된 것과 소문을 칸을 나눠 적는다'},
 {name:'선우진',g:'남',outlet:'산업과법',side:'d',style:'company',bio:'기업법무 담당, 계약서를 끝까지 읽는 기자',voice:'계약과 규정에 무엇이 적혀 있는지 본다'},
 {name:'제갈현',g:'남',outlet:'대한저널',side:'d',style:'history',bio:'오판 사례를 연재해 온 사법 전문기자',voice:'과거의 오판과 겹치는 지점을 찾는다'},
 {name:'민예린',g:'여',outlet:'시민포커스',side:'d',style:'family',bio:'가족과 돌봄 문제를 다루는 생활부 기자',voice:'피고인의 가족과 삶도 함께 보라고 쓴다'},
 {name:'곽도윤',g:'남',outlet:'로컬이슈',side:'d',style:'online',bio:'온라인 여론과 가짜뉴스를 추적하는 기자',voice:'인터넷의 확신이 법정의 증거보다 앞서 있지 않은지 묻는다'},
 {name:'설하준',g:'남',outlet:'오늘의법',side:'d',style:'scholar',bio:'법학 박사 출신 객원 기자',voice:'법 조문이 실제로 무엇을 요구하는지 풀어 쓴다'}
];
const STYLE_LABEL={victim:'피해자 시선',police:'수사 기록',hot:'화제성',money:'경제·생활',safety:'안전·재발 방지',voice:'당사자 인터뷰',young:'청년 시선',scene:'현장 르포',local:'지역 사회',opinion:'사설',probe:'탐사 보도',rights:'피고인 인권',data:'데이터 분석',court:'법원 출입',fact:'팩트체크',company:'기업·계약',history:'오판 연구',family:'가족·돌봄',online:'온라인 여론',scholar:'법률 해설'};
/* A reporter becomes a real person the first time the player opens their card. */
function reporterNPC(i){const r=REPORTERS[i];if(!r)return null;const id='reporter_'+i;if(NPC[id])return id;
 const tmp=freshNPC('기자',0,'media'),p=NPC[tmp];delete NPC[tmp];delete S.npcDB[tmp];S.relations[id]=S.relations[tmp];delete S.relations[tmp];S.memories[id]=S.memories[tmp]||[];delete S.memories[tmp];
 const yrs=Number((r.bio.match(/(\d+)\s*년/)||[])[1])||(/막내|2년/.test(r.bio)?2:/논설|박사/.test(r.bio)?20:10);
 Object.assign(p,{name:r.name,gender:r.g,bornYear:year()-(25+yrs+hash(r.name)%4),role:r.outlet+' 기자',career:r.outlet+' 기자',personality:r.voice,origin:r.bio,socialStatus:'언론계',bond:'내 법정을 취재하는 기자',reporter:i,jobHistory:[{year:year()-yrs,job:r.outlet+' 기자',reason:'입사'}]});
 NPC[id]=p;S.npcDB[id]=p;save();return id}
function reporterNote(i){const r=REPORTERS[i];if(!r)return '';
 const mine=articles().filter(a=>a.reporter===r);let up=0,down=0;
 for(const a of mine){const f=S.cases[a.caseId]?.trial4?.final;if(!f||!T)continue;const side=T.sideOf(f.dir);if(side===0.5||side===0)continue;((side===1)===(r.side==='p'))?up++:down++}
 const tone=up+down?`<p>내 판결 ${up+down}건을 다뤘고, 그중 ${up}건은 호의적으로 ${down}건은 비판적으로 썼다.</p>`:'<p>아직 내 판결을 평가한 기사는 없다.</p>';
 return `<h4>📰 기자 수첩</h4><div class="detail"><p><b>${esc(r.outlet)}</b> · ${esc(STYLE_LABEL[r.style]||'')} · ${r.side==='p'?'검찰·원고 쪽에서 보는 편':'변호인·피고 쪽에서 보는 편'}</p><p>${esc(r.bio)}. ${esc(r.voice)}.</p>${tone}</div>${mine.length?`<h4>쓴 기사</h4>${mine.slice(0,5).map(a=>`<p class="small">· ${esc(a.title)}</p>`).join('')}`:''}`}
function reporterPair(c){const Pr=REPORTERS.filter(r=>r.side==='p'),Dr=REPORTERS.filter(r=>r.side==='d');return [Pr[hash(c.id+'rp')%Pr.length],Dr[hash(c.id+'rd')%Dr.length]]}
const Pj=(w,p)=>window.VerdictCurated?VerdictCurated.particle(w,p):w+p;
const cop=x=>{x=String(x);const ch=x.charCodeAt(x.length-1);return x+(ch>=0xAC00&&ch<=0xD7A3&&(ch-0xAC00)%28?'이다':'다')};
const cut=(x,n=38)=>{x=String(x||'').replace(/[.。]$/,'');return x.length>n?x.slice(0,n-1)+'…':x};
/* Everything a reporter may use: only what has been said or shown in court, plus the public case summary. */
function material(c,t){
 const cur=TP.curOf(c),tell=x=>TP.tell(c,t,x||'');
 const evs=(cur?.evidence||[]).map((e,i)=>{const live=t?.evidence?.[i];return {title:tell(e.title),shows:tell(e.says||e.shows),caveat:tell(e.caveat),side:e.side,decision:live?.decision||null,illegal:live?.flawType==='illegal'}});
 const said=(t?.heard||[]).filter(h=>!h.tainted&&!h.struck).map(h=>{const q=TP.qById?TP.qById(c,t,h.w,h.q):(cur?.witnesses?.[h.w]?.q||[]).find(x=>x.id===h.q);if(!q)return null;
  let a=q.a;if(typeof a==='object'){let k=t.truth in a?t.truth:'reason';if(t.witnesses[h.w]?.flipped&&k!=='reason')k=k==='did'?'didnt':'did';a=a[k]}
  return {who:NPC[t.witnesses[h.w]?.id]?.name||'증인',role:cur.witnesses[h.w]?.role||'증인',text:tell(a),side:h.side}}).filter(Boolean);
 const issues=(cur?.issues||[]).map(i=>({title:i.title,open:tell(i.open)}));
 const late=t?.evidence?.find(e=>e.late);
 const crim=c.kind==='criminal',f=t?.final;
 const nA=NPC[c.who?.[0]]?.name||'피고인',nB=NPC[c.who?.[1]]?.name||'피해자';
 return {cur,tell,evs,said,issues,late,crim,f,A:nA,B:nB,hurt:crim?nB:nA,accused:crim?nA:nB,
  name:shortName(c),days:t?.daysDone||0,logline:tell(cur?.logline),claimP:tell(cur?.claims?.[0]),claimD:tell(cur?.claims?.[1]),
  demand:crim&&cur?.demand!=null?(typeof cur.demand==='object'?`벌금 ${cur.demand.fine}만 원`:(()=>{const mo=Math.round(cur.demand*12),y=Math.floor(mo/12),r=mo%12;return `징역 ${y?y+'년':''}${y&&r?' ':''}${r?r+'개월':''}`})()):'',claim:cur?.claim?`${cur.claim.amount.toLocaleString('ko-KR')}만 원`:''};
}
const HEAD={
 victim:(m,x)=>m.f?`${m.name}, ${Pj(m.hurt,'의')} 남은 시간은 누가 책임지나`:`"${cut(x.quote||m.logline,26)}" — ${m.name}`,
 police:(m,x)=>`${m.name}, 수사 기록 속 ${Pj(x.ev.title,'이')} 가리키는 것`,
 hot:(m,x)=>x.quote?`[법정 직캠] ${m.name}, "${cut(x.quote,24)}"`:`[이슈] ${m.name}, 방청석이 술렁인 이유`,
 money:(m,x)=>`${m.name}, 피해 ${m.claim||'규모'}… 숫자 뒤의 생활`,
 safety:(m,x)=>`${m.name}, 막을 수 있었던 일인가`,
 voice:(m,x)=>x.quote?`"${cut(x.quote,30)}" ${m.name} 증언대의 목소리`:`${m.name}, 당사자들이 말하지 못한 것`,
 young:(m,x)=>`${m.name}, 또래들은 이 재판을 이렇게 본다`,
 scene:(m,x)=>`${m.name}, 그날의 현장을 다시 걸어 보니`,
 local:(m,x)=>`${m.name} 이후, 동네는 아직 그날에 멈춰 있다`,
 opinion:(m,x)=>m.f?`[사설] ${m.name}, 판결이 남긴 숙제`:`[사설] ${m.name}, 책임을 흐리지 말라`,
 probe:(m,x)=>x.gap?`${m.name}, ${cut(x.gap,30)}`:`${m.name}, 수사는 어디서부터 어긋났나`,
 rights:(m,x)=>`${m.name}, "${cut(x.issue?.title||'아직 증명되지 않았다',24)}"에 답은 나왔나`,
 data:(m,x)=>`${m.name}, 쟁점 ${m.issues.length}개 중 법정에서 확인된 것은`,
 court:(m,x)=>m.days?`${m.name} ${m.days}차 공판, 양측이 맞선 지점`:`${m.name}, 첫 공판을 앞두고 정리한 쟁점`,
 fact:(m,x)=>`[팩트체크] ${m.name}, 확인된 것과 확인되지 않은 것`,
 company:(m,x)=>`${m.name}, 계약서와 규정이 말하는 것`,
 history:(m,x)=>`${m.name}, 과거 오판 사례와 닮은 세 가지`,
 family:(m,x)=>`${m.name}, ${Pj(m.accused,'의')} 가족도 재판을 받고 있다`,
 online:(m,x)=>`${m.name}, 인터넷은 이미 판결을 내렸다?`,
 scholar:(m,x)=>`${m.name}, 법은 무엇을 증명하라고 하나`
};
/* Before the verdict a reporter forecasts; after it they grade the bench. The two reporters of a case write from
 * opposite sides, so when the verdict goes against a reporter's side the article criticises the judge, and when it
 * goes their way it praises the reasoning. Only what was said or shown in court is used. */
function writeArticle(c,t,r){
 const m=material(c,t),mine=r.side,judge=S.name||'재판장';
 const evPick=m.evs.filter(e=>e.side===mine&&e.decision!=='exclude');const ev=evPick[hash(c.id+r.name)%Math.max(1,evPick.length)]||m.evs[hash(c.id+r.name)%Math.max(1,m.evs.length)]||{title:'핵심 증거',shows:'',caveat:''};
 const quoteFrom=m.said.filter(x=>x.side===mine||(x.side==='m'));const q=quoteFrom[hash(r.name+c.id)%Math.max(1,quoteFrom.length)];
 const issue=m.issues[hash(r.name)%Math.max(1,m.issues.length)];
 const v=hash(c.id+r.name+'v')%3;
 const crit={
  victim:`판결문 몇 줄로는 정리할 수 없는 시간이 ${m.hurt}에게 남았다.`,police:`수사팀이 쌓은 기록을 가볍게 넘겨서는 안 된다.`,hot:`재판정 밖에서는 벌써 결론을 둘러싼 말들이 오간다.`,
  money:`잃은 돈은 숫자지만, 그 돈으로 버티던 생활은 숫자가 아니다.`,safety:`같은 구조가 그대로라면 같은 일은 또 일어난다.`,voice:`당사자의 말을 한 번 더 들어야 하는 이유다.`,
  young:`이 재판을 지켜보는 또래들이 묻는 것은 결국 "나라면 어땠을까"다.`,scene:`현장의 거리와 시간은 기록보다 많은 것을 말한다.`,local:`사건은 법정에서 끝나도 동네의 기억은 오래 남는다.`,
  opinion:m.f?`판결이 내려졌다고 질문까지 끝난 것은 아니다.`:`책임의 소재를 흐리는 재판이 되어서는 안 된다.`,
  probe:`증거가 어떻게 손에 들어왔는지부터 다시 물어야 한다.`,rights:`"${issue?.title||'핵심 쟁점'}"에 대한 답이 없다면 유죄의 문은 열리지 않는다.`,
  data:`${m.issues.length}개의 쟁점 가운데 증언과 증거로 메워진 칸이 몇 개인지 세어 보면 결론이 달리 보인다.`,court:`양측의 말이 가장 크게 엇갈린 곳은 "${issue?.title||'핵심 쟁점'}"이다.`,
  fact:`확인된 사실: ${cut(ev.shows,40)}. 확인되지 않은 사실: ${cut(issue?.open||ev.caveat,40)}.`,company:`계약서와 내부 규정에 적힌 문장이 이 사건의 무게를 정한다.`,
  history:`비슷한 정황만으로 유죄가 났다가 뒤집힌 사건이 적지 않았다.`,family:`${Pj(m.accused,'의')} 가족도 판결을 기다리며 같은 시간을 견디고 있다.`,
  online:`인터넷의 확신이 법정의 증거를 앞서 가고 있는 것은 아닌가.`,scholar:`법이 요구하는 것은 짐작이 아니라 증명이다. ${issue?`특히 "${issue.title}"가 그렇다.`:''}`
 }[r.style];
 const lines=[];
 if(!m.f){
  /* ---- forecast ---- */
  const lean=m.evs.filter(e=>e.decision&&e.decision!=='exclude').reduce((n,e)=>n+(e.side==='p'?1:e.side==='d'?-1:0),0)+m.said.reduce((n,x)=>n+(x.side==='p'?1:x.side==='d'?-1:0),0);
  const win=m.crim?'유죄':'원고 승소',lose=m.crim?'무죄':'원고 패소';
  const title=mine==='p'?[`[전망] ${m.name}, ${Pj(cut(ev.title,16),'이')} 승부를 가를까`,`[전망] ${m.name}, ${win}에 무게 싣는 법정`,`[전망] ${m.name} "${cut(issue?.title||'핵심 쟁점',18)}"… 검증대에 선 ${m.crim?'공소사실':'청구'}`][v]
   :[`[전망] ${m.name}, "${cut(issue?.title||'핵심 쟁점',18)}"에 답 못 하면 뒤집힌다`,`[전망] ${m.name}, ${lose} 가능성은 남아 있나`,`[전망] ${m.name}, ${Pj(cut(ev.title,16),'의')} 빈칸을 재판부는 볼까`][v];
  const pk=(key,arr)=>arr[hash(c.id+r.name+key)%arr.length];
  const LG=mine==='p'?m.logline:'';
  lines.push(m.days?pk('o1',[`${m.name} 재판이 ${m.days}차 공판까지 진행됐다. ${LG}`,`${m.days}차 공판을 마친 ${m.name} 재판이 반환점을 돌고 있다. ${LG}`,`${m.name} 재판정의 공기가 ${m.days}차 공판을 거치며 달라지고 있다. ${LG}`]):pk('o0',[`${m.name} 재판이 시작됐다. ${LG}`,`${LG} ${m.name} 재판의 막이 올랐다.`,`첫 공판을 앞둔 ${m.name} 사건, 쟁점은 분명하다. ${LG}`]));
  lines.push(pk('cl',[mine==='p'?m.claimP:m.claimD,`${mine==='p'?(m.crim?'검찰':'원고 측'):(m.crim?'변호인':'피고 측')}의 입장은 이렇다. ${mine==='p'?m.claimP:m.claimD}`,`${mine==='p'?m.claimP:m.claimD} 이것이 ${mine==='p'?(m.crim?'검찰':'원고 측'):(m.crim?'변호인':'피고 측')}의 논리다.`]));
  if(mine==='p')lines.push(pk('ev',[`${Pj(ev.title,'은')} ${ev.shows.replace(/[.。]$/,'')}는 점을 보여 준다.`,`눈여겨볼 자료는 ${cop(ev.title)}. ${ev.shows.replace(/[.。]$/,'')}는 대목이 핵심이다.`,`${ev.title}에 따르면 ${ev.shows.replace(/[.。]$/,'')}.`]));
  else lines.push(pk('ev',[`다만 ${ev.title}에는 한계가 있다. ${ev.caveat.replace(/[.。]$/,'')}.`,`${Pj(ev.title,'이')} 결정적이라고 보기는 이르다. ${ev.caveat.replace(/[.。]$/,'')}.`,`반대쪽이 파고드는 곳은 ${ev.title}의 빈틈이다. ${ev.caveat.replace(/[.。]$/,'')}.`]));
  if(q)lines.push(pk('q',[`${q.role} ${Pj(q.who,'은')} 법정에서 "${q.text}"라고 말했다.`,`"${q.text}" — ${q.role} ${q.who}의 증언이다.`,`증인석의 ${Pj(q.who,'은')} "${q.text}"라고 답했다.`]));
  if(m.late)lines.push(pk('lt',[`공판 사이에 ${Pj(m.late.title,'이')} 새로 제출돼 변수가 됐다.`,`뒤늦게 나온 ${Pj(m.late.title,'이')} 판을 흔들 수 있다.`]));
  const tilt=mine==='p'?lean:-lean,goal=mine==='p'?win:lose;
  lines.push(tilt>0?pk('tl',[`법조계에서는 ${goal} 쪽에 무게를 싣는 관측이 많다.`,`지금 흐름이라면 ${goal} 쪽이 유리하다는 평가가 나온다.`,`법정 주변에서는 ${Pj(goal,'을')} 점치는 목소리가 커지고 있다.`]):tilt<0?pk('tl',[`다만 지금까지 법정에 나온 것만 보면 ${Pj(goal,'을')} 장담하기는 어렵다는 말도 나온다.`,`그러나 기록만 놓고 보면 ${goal}까지는 갈 길이 멀다.`,`${Pj(goal,'을')} 기대하기엔 아직 증거가 모자라 보인다.`]):pk('tl',['지금으로서는 어느 쪽으로도 기울지 않았다는 평가가 많다.','판세는 아직 팽팽하다.','결론을 점치기엔 이르다는 말이 법정 주변의 중론이다.','양쪽 모두 결정타는 아직 내놓지 못했다.','어느 쪽 말이 맞는지 가릴 자료는 아직 법정에 다 나오지 않았다.','방청석의 예상도 반반으로 갈린다.']));
  lines.push(hash(c.id+r.name+'cr')%3?crit:pk('cr2',['결국 재판부가 무엇을 믿을지가 관건이다.','남은 공판에서 무엇이 새로 나올지 지켜볼 일이다.','법정 밖의 확신과 법정 안의 증거는 다를 수 있다.']));
  if(m.demand&&mine==='p'&&m.days)lines.push(`검찰은 결심에서 ${m.demand} 안팎을 구형할 것으로 보인다.`);
  if(hash(c.id+r.name+'jd?')%2)lines.push(pk('jd',[`판결은 ${Pj(judge,'이')} 맡은 재판부가 내린다.`,`최종 판단은 ${judge} 재판장의 몫이다.`,`선고는 ${judge} 재판장이 맡는다.`,`${judge} 재판장이 어떤 결론을 내릴지 관심이 쏠린다.`,`공은 이제 ${judge} 재판장에게 넘어갔다.`]));
  return {title,body:lines.filter(Boolean).join(' '),phase:'before'};
 }
 /* ---- evaluation ---- */
 const side=T.sideOf(m.f.dir),won=(side>0&&mine==='p')||(side<0&&mine==='d'),half=side===0.5||side===0;
 const used=m.evs.filter(e=>e.decision&&e.decision!=='exclude'),dropped=m.evs.filter(e=>e.decision==='exclude');
 const theirs=used.find(e=>e.side===mine)||ev,ignored=dropped.find(e=>e.side===mine)||used.find(e=>e.side===mine)||ev;
 const title=half?[`[평가] ${m.name}, 절반의 판결이 남긴 것`,`[평가] ${m.name}, 양쪽 모두 웃지 못한 선고`,`[평가] ${m.name} "${cut(m.f.label,14)}"… 재판부의 계산법`][v]
  :won?[`[평가] ${m.name}, 증거로 답한 재판부`,`[평가] ${m.name} "${cut(m.f.label,14)}"… ${judge} 재판장의 판단이 옳았다`,`[평가] ${m.name}, 여론보다 기록을 본 판결`][v]
  :[`[비판] ${m.name} 판결, 재판부는 "${cut(issue?.title||'핵심 쟁점',18)}"를 외면했다`,`[비판] ${m.name}, ${judge} 재판장의 판단에 묻는다`,`[비판] ${m.name} "${cut(m.f.label,14)}"… 납득하기 어려운 이유들`][v];
 const pk=(key,arr)=>arr[hash(c.id+r.name+key)%arr.length],sen=m.f.sentence?`(${m.f.sentence})`:'';
 lines.push(pk('o',[`${m.name} 사건에 "${m.f.label}"${sen} 판결이 선고됐다. 재판장은 ${judge} 판사다.`,`${judge} 재판장이 ${m.name} 사건에서 "${m.f.label}"${sen} 판결을 선고했다.`,`"${m.f.label}"${sen}. ${m.name} 사건의 결론이 나왔다.`]));
 if(half)lines.push(pk('h',[`재판부는 양쪽 주장을 일부씩만 받아들였다. ${mine==='p'?m.claimP:m.claimD}`,`어느 쪽도 완전히 이기지 못했다. ${mine==='p'?m.claimP:m.claimD}`]));
 else if(won)lines.push(pk('w',[`재판부는 ${Pj(theirs.title,'을')} 판단의 중심에 뒀다. ${theirs.shows?Pj(theirs.title,'은')+' '+theirs.shows.replace(/[.。]$/,'')+'는 점을 보여 준 자료다.':''}`,`판결의 무게중심은 ${theirs.title}에 있었다. ${theirs.shows?theirs.shows.replace(/[.。]$/,'')+'.':''}`,`${Pj(theirs.title,'이')} 결론을 이끌었다. ${theirs.shows?theirs.shows.replace(/[.。]$/,'')+'는 점이 받아들여졌다.':''}`]));
 else lines.push(pk('l',[`그러나 재판부는 ${Pj(ignored.title,'을')} 충분히 따지지 않았다. ${ignored.decision==='exclude'?'판단 자료에서 아예 빠졌다.':'판결 이유에서 그 무게는 가볍게 다뤄졌다.'}`,`${ignored.title}에 대한 판단이 아쉽다. ${ignored.decision==='exclude'?'재판부는 이 자료를 아예 쓰지 않았다.':'판결문은 이 자료를 몇 줄로 지나갔다.'}`,`가장 큰 의문은 ${cop(ignored.title)}. ${ignored.decision==='exclude'?'재판부는 이를 판단에서 뺐다.':'재판부는 그 의미를 작게 봤다.'}`]));
 if(q)lines.push(pk('q',[`법정에서 ${q.role} ${Pj(q.who,'이')} "${q.text}"라고 했던 말이 ${won?'결국 받아들여진 셈이다':'판결에 얼마나 반영됐는지는 의문이다'}.`,`"${q.text}" — ${q.role} ${q.who}의 이 증언은 ${won?'판결과 같은 방향을 가리켰다':'끝내 무게를 얻지 못했다'}.`]));
 lines.push(hash(c.id+r.name+'cr')%3?crit:pk('cr2',['판결문은 남고, 그 무게는 당사자들이 진다.','이번 선고가 남긴 질문은 법정 밖에서 계속될 것이다.','기록은 판결보다 오래 남는다.']));
 lines.push(half?pk('e',['판결은 확정됐고, 남은 쪽들은 각자의 몫을 감당하게 됐다.','누구도 웃지 못한 판결이 그대로 확정됐다.']):won?pk('e',[`${judge} 재판장의 판결 이유는 기록에 충실했다는 평가를 받는다.`,`증거를 따라간 ${judge} 재판장의 판단에 힘이 실린다.`,`${judge} 재판장은 여론이 아니라 기록으로 답했다.`]):pk('e',[`${judge} 재판장의 판단은 비판을 피하기 어렵다.${c.kind==='criminal'?' 항소심에서 다시 다퉈질지 지켜볼 일이다.':' 판결은 그대로 확정된다.'}`,`${judge} 재판장의 이 판결이 ${c.kind==='criminal'?'항소심을 견딜 수 있을지는 의문이다':'그대로 확정된다는 점이 더 아쉽다'}.`,`${judge} 재판장은 이 판결에 대한 질문에 답해야 한다. 판결은 이미 확정됐다.`]));
 return {title,body:lines.filter(Boolean).join(' '),phase:'after',tone:half?'mixed':won?'praise':'blame'};
}
/* Only cases on my own bench (assigned to me, not handed on): no coverage of cases I never took,
 * handed to another bench, or never took. Newest activity first. */
/* My bench: cases assigned to me and not handed on. Before the first hearing they already draw forecast articles. */
function mine(c){const st=S.cases[c.id];return !!st&&!st.referred&&!!TP.curOf(c)&&(!!st.verdict||c.week<=S.week)}
/* v12.2: articles are written ahead of time but PUBLISHED over time, so the paper fills up as you play.
 * Each article gets a stable publish moment = a base moment plus a lag. The base is when the case first drew press
 * (forecasts) or when the verdict was given (evaluations); the lag is a per-reporter jitter, so the first reporter is
 * out almost at once and the other side follows later. Nothing is stored except the base moment and the last forecast
 * read, so old saves just work. Until an evaluation is due, the forecast that was already read stays on the page. */
const NMIN=60000,NHOUR=3600000,NREVIEW=9*NHOUR;          // NREVIEW mirrors REVIEW_AFTER in trial_play.js
const LAG={before:[[0,0],[15,60]],after:[[2,10],[40,110]]};   // minutes after the base moment: [first reporter, second]
function lagMs(c,r,phase,idx){const [lo,hi]=LAG[phase][idx];return (lo+Math.floor(hash(c.id+r.name+'lag')%1000/1000*(hi-lo+1)))*NMIN}
function baseMoment(st,t,phase){
 if(phase==='after'){const f=t?.final;return f?(f.at||((f.reviewAt||Date.now())-NREVIEW)):Date.now()}
 if(st.pressAt==null)st.pressAt=t?.startedAt||Date.now();
 return st.pressAt;
}
function articleSet(){
 const cs=CASES.filter(c=>(c.generated||c.contentPack)&&mine(c))
  .sort((a,b)=>(!!S.cases[a.id].verdict-!!S.cases[b.id].verdict)||((S.cases[b.id].trial4?.daysDone||0)-(S.cases[a.id].trial4?.daysDone||0)))
  .slice(0,14);
 const out=[],pending=[];
 for(const c of cs){
  const st=S.cases[c.id],t=st?.trial4,crim=c.kind==='criminal';
  for(const iv of t?.final?.interviews||[])out.push({caseId:c.id,outlet:iv.outlet,title:iv.title,body:iv.body,day:st?.closedWeek||c.week,index:'iv'+out.length,phase:'after',tone:iv.tone==='논란'?'blame':'praise',frame:'인터뷰 · ',lean:''});
  if(!TP.curOf(c))continue;
  const [rp,rd]=reporterPair(c);
  for(const [r,lean,idx] of [[rp,'p',0],[rd,'d',1]]){const a=writeArticle(c,t,r);
   const at=baseMoment(st,t,a.phase)+lagMs(c,r,a.phase,idx),due=at<=Date.now();
   if(!due){
    // an evaluation that is not out yet: keep showing the forecast that was already read (if any); otherwise nothing
    const seen=a.phase==='after'?st.pressRead?.[idx]:null;
    if(seen)out.push({...seen,reporter:r,lean,index:idx,caseId:c.id,day:st?.closedWeek||c.week});
    pending.push({caseId:c.id,at,phase:a.phase});
    continue;
   }
   if(a.phase==='before'){(st.pressRead??={})[idx]={outlet:r.outlet,title:a.title,body:a.body,base:{title:a.title,body:a.body},phase:'before',tone:null,frame:'재판 전망 · '+(lean==='p'?(crim?'검찰 측 시각':'원고 측 시각'):(crim?'변호인 측 시각':'피고 측 시각')),at}}
   out.push({at,caseId:c.id,outlet:r.outlet,title:a.title,body:a.body,base:{title:a.title,body:a.body},day:st?.closedWeek||c.week,index:idx,phase:a.phase,tone:a.tone||null,frame:(a.phase==='after'?(a.tone==='praise'?'판결 호평 · ':a.tone==='blame'?'판결 비판 · ':'판결 평가 · '):'재판 전망 · ')+(lean==='p'?(crim?'검찰 측 시각':'원고 측 시각'):(crim?'변호인 측 시각':'피고 측 시각')),reporter:r,lean})}
 }
 // (2026-11-08) court news: a colleague judge's verdict, a separately indicted witness's own trial (colleague_court.js)
 out.push(...(window.VerdictColleagues?.articles?.()||[]));
 return {out,pending:pending.sort((a,b)=>a.at-b.at)};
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
/* The card copy is editorially summarized from actual case facts, never a CSS-clipped article. */
function compactCaseName(c){
 return shortName(c).replace(/\s*\(\d{4}[.\-]\d{1,2}[.\-]\d{1,2}\)/g,'').trim();
}
function articlePreview(a,c){
 const source=a.base?.body||a.body||'';
 const facts=material(c,S.cases[c.id]?.trial4);
 const e=facts.evs.find(x=>x.decision!=='exclude'&&x.shows)||facts.evs.find(x=>x.title)||null;
 const issue=facts.issues.find(x=>x.title)||null;
 const side=a.lean==='p'?(c.kind==='criminal'?'검찰':'원고'):(c.kind==='criminal'?'변호인':'피고');
 const name=compactCaseName(c);
 const angle=issue?.title||e?.title||'핵심 쟁점';
 const headline=a.phase==='after'
  ? `[판결] ${name} · ${facts.f?.label||'선고 결과'}`
  : `[전망] ${name} · ${angle}`;
 // Summarize in full sentences from the public claims and courtroom record, not by cutting characters.
 const evidence=e?.shows?.replace(/[.。]$/,'')||'';
 const sideStatement=(a.lean==='p'?facts.claimP:facts.claimD)||'';
 const context=sideStatement|| (evidence?`법정 자료 '${e.title}'의 내용은 ${evidence}.`:`'${angle}'에 대한 심리가 이어지고 있다.`);
 const summary=a.phase==='after'
  ? `${facts.f?.label||'선고'} 판결이 나왔다. ${side} 측 보도는 '${angle}'에 대한 판단을 중심으로 평가한다.`
  : `주요 쟁점은 '${angle}'${Pj(angle,'이').slice(angle.length)}다. ${side} 측 입장: ${context}`;
 return {headline,summary};
}
function opinionStats(c){
 const t=S.cases[c.id]?.trial4,mix=stanceMix(t),f=t?.final;
 if(!f)return {labels:[c.kind==='criminal'?'처벌 요구':'원고 지지',c.kind==='criminal'?'피고인 동정':'피고 지지','판단 보류'],values:[mix.pro,mix.con,mix.mid]};
 const agree=T.opinionMatch(t?.media?.O||0,f.dir);
 const a=Math.round(agree*0.8),b=Math.round((100-agree)*0.8);
 return {labels:['판결 지지','판결 반대','판단 보류'],values:[a,b,100-a-b]};
}
function opinionLine(c){
 const o=opinionStats(c);
 return `<div class="wf-news-opinion" aria-label="사건 여론 통계">${o.labels.map((label,i)=>`<span><i class="wf-opinion-dot wf-opinion-${i}"></i>${esc(label)} <b>${o.values[i]}%</b></span>`).join('')}</div>`;
}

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
function soonLine(pending){
 if(!pending.length)return '';
 const mins=Math.max(1,Math.ceil((pending[0].at-Date.now())/NMIN));
 return `<p class="wf-soon" role="status"><b>⏳ 기사 ${pending.length}건을 쓰는 중</b> · 가장 빠른 기사는 약 ${mins>=60?Math.round(mins/60)+'시간':mins+'분'} 뒤에 올라와요</p>`;
}
function newsFeed(limit=60){
 const {out,pending}=articleSet(),seenAt=S.artSeenAt;
 const list=out.slice().sort((a,b)=>(Number(b.day)||0)-(Number(a.day)||0)||(Number(b.at)||0)-(Number(a.at)||0)||(Number(b.index)||0)-(Number(a.index)||0)).slice(0,limit);
 const pages=Math.max(1,Math.ceil(list.length/NEWS_PAGE_SIZE));
 newsPage=Math.max(0,Math.min(newsPage,pages-1));
 if(!list.length)return soonLine(pending)||'<p class="muted">내가 맡은 사건이 생기면 재판 전 전망 기사부터 실려요.</p>';
 const page=list.slice(newsPage*NEWS_PAGE_SIZE,(newsPage+1)*NEWS_PAGE_SIZE);
 return soonLine(pending)+'<div class="tv-news-list">'+page.map(a=>{
  const id=a.caseId+':art'+a.index,n=6+hash(id)%11,c=CASES.find(x=>x.id===a.caseId);
  return `<article class="tv-media-card wf-news-compact"><div class="tv-media-head"><b>${esc(a.outlet)}</b>${a.at&&seenAt!=null&&a.at>seenAt?'<i class="wf-new">NEW</i>':''}<span class="lean ${a.lean||''}">${esc(a.frame)}</span></div>
   ${c?(()=>{const copy=articlePreview(a,c);return `<strong class="tv-news-title">${esc(copy.headline)}</strong><p class="tv-news-summary">${esc(copy.summary)}</p><details class="wf-article-full"><summary>기사 전문 보기</summary><p>${esc(a.body)}</p></details>`})():`<strong class="tv-news-title">${esc(a.title)}</strong><p class="tv-news-summary">${esc(a.body)}</p>`}
   ${c?opinionLine(c):''}
   ${byline(a.reporter)}
   ${c?`<button class="wf-link" data-action="wfopen" data-id="${esc(id)}">💬 ${open.has(id)?'댓글 접기':`댓글 ${n}개`}</button>`:''}
   ${open.has(id)&&c?`<div class="wf-thread">${threadView(thread(c,'art'+a.index,n))}</div>`:''}</article>`;
 }).join('')+'</div>'+
 (pages>1?`<nav class="tv-news-pagination" aria-label="기사 페이지"><button class="btn outline mini" data-action="newsPage" data-page="${newsPage-1}" ${newsPage===0?'disabled':''}>이전</button><span>${newsPage+1} / ${pages} · 전체 ${list.length}건</span><button class="btn outline mini" data-action="newsPage" data-page="${newsPage+1}" ${newsPage===pages-1?'disabled':''}>다음</button></nav>`:'');
}
/* ---------- public opinion, case by case ---------- */
function opinionFeed(){
 const cs=CASES.filter(mine).sort((a,b)=>!!S.cases[a.id].verdict-!!S.cases[b.id].verdict).slice(0,8);
 if(!cs.length)return '<p class="muted">재판이 시작된 사건의 여론이 여기에 모입니다.</p>';
 return cs.map(c=>{
  const t=S.cases[c.id].trial4,mix=stanceMix(t),f=t?.final,log=t?.mediaLog||[];
  const labels=f?['판결 지지','판결 반대','판단 보류']:[c.kind==='criminal'?'처벌 요구':'원고 지지',c.kind==='criminal'?'피고인 동정':'피고 지지','판단 보류'];
  const agree=f?T.opinionMatch(t.media.O,f.dir):null;
  const dist=f?{a:Math.round(agree*0.8),b:Math.round((100-agree)*0.8),m:0}:{a:mix.pro,b:mix.con,m:mix.mid};if(f)dist.m=100-dist.a-dist.b;
  const steps=log.map(l=>`<li>${esc(TP.session(c,l.s))} 뒤 · ${labels[0]} ${Math.max(5,Math.min(85,Math.round(45+l.O*0.45)))}%${l.ev?` · <b>${esc(l.ev)}</b>`:''}</li>`).join('');
  return `<section class="wf-case"><h4>${esc(shortName(c))} ${f?'· 선고 후 · 판결을 두고':t?.daysDone?'· 재판 중 · 결과를 두고':'· 재판 전 · 예상'}</h4>
  <div class="wf-legend"><span><i style="background:#c8442f"></i>${labels[0]} ${dist.a}%</span><span><i style="background:#2f62a8"></i>${labels[1]} ${dist.b}%</span><span><i style="background:#9a9790"></i>${labels[2]} ${dist.m}%</span></div>
  <div class="wf-bar"><span class="a" style="width:${dist.a}%"></span><span class="b" style="width:${dist.b}%"></span><span class="m" style="width:${dist.m}%"></span></div>
  ${steps?`<details class="wf-steps"><summary>기일마다 여론 변화</summary><ul>${steps}</ul></details>`:''}
  <div class="wf-thread">${threadView(thread(c,'plaza',5))}</div></section>`;
 }).join('')+'<p class="muted small">여론은 사회의 반응일 뿐, 판결의 정답이 아닙니다.</p>';
}

/* ---------- messages you can answer ----------
 * Each kind has several openings and replies; which one a thread uses is fixed by the thread id, so the same case reads
 * the same after a reload while different cases read differently. `{c}` = case short name, `{v}` = verdict label. */
const V=(arr,seed)=>arr[hash(seed)%arr.length];
const fillT=(x,c)=>String(x).replace(/\{c\}/g,shortName(c)).replace(/\{v\}/g,S.cases[c.id]?.trial4?.final?.label||'판결');
const TPL={
 press:{from:'hyun',text:[
   '이번 {c} 때문에 언론에서 계속 연락이 오는데, 어떻게 할 생각이야?',
   '야, {c} 기사 봤어? 우리 법원 기자실이 난리야. 너한테도 연락 갔지?',
   '{c} 선고 뒤로 기자들이 내 방까지 찾아오더라. 너는 괜찮아?',
   '{c} 얘기가 단톡방에도 돌아. 한마디 해야 하나 고민돼서 연락했어.',
   '동기들끼리 {c} 얘기 많이 했어. "{v}" 두고 의견이 갈리더라. 언론 대응은 어떻게 할 거야?'],
  choices:[['silent','일절 대응하지 않는다',['그래, 판결문으로 말하는 게 맞지. 다만 기자들이 더 캐고 들 수도 있어.','너답다. 대신 판결문은 한 번 더 읽어 둬. 질문은 결국 거기로 오니까.','알겠어. 나도 누가 물으면 모른다고 할게.'],{rel:2,press:-3}],
   ['official','공식 입장만 전달한다',['공보판사 통해서 짧게 내는 게 깔끔하겠다. 내가 담당자 연결해 줄게.','좋은 생각이야. 짧고 건조하게. 형용사는 빼고.','그게 제일 덜 시끄러워. 공보실 번호 보낼게.'],{rel:1,press:3,news:c=>[`재판부, 공보판사 통해 "${shortName(c)} 판결 이유는 판결문에 담았다"`,'재판부는 개별 인터뷰 없이 판결문 공개로 입장을 대신했다.']}],
   ['wait','상황을 더 지켜본다',['너무 오래 끌면 말이 더 커질 수 있어. 필요하면 언제든 연락해.','그래, 며칠 지나면 잦아들 거야. 그래도 밤에 기사 검색은 하지 마.','그러다 일 커지면 나한테 바로 말해.'],{rel:0,press:-1,heat:5}]]},
 late:{from:'senior',text:[
   '{c}에 막판 증거가 들어왔다며? 상대방한테 반박할 시간은 충분히 줬어?',
   '{c}, 늦게 들어온 자료 하나로 판이 흔들린다는 얘기 들었다. 그 자료 어디서 나왔는지는 확인했어?',
   '요즘 {c} 기록 보느라 늦게 퇴근한다며. 새로 들어온 자료는 원본까지 봤고?',
   '{c} 새 증거 얘기가 복도까지 들려. 내가 초임 때 늦게 낸 증거만 믿었다가 혼난 적이 있어서 하는 말이야.',
   '{c} 기일 사이에 자료가 하나 더 들어왔다고? 그럴 땐 그 자료보다 왜 이제 나왔는지를 먼저 묻는 게 내 버릇이야.'],
  choices:[['time','반박 기회를 충분히 주겠다',['좋아. 늦게 나온 증거일수록 양쪽 말을 다 들어야 탈이 없어.','그래, 한 기일 더 쓰는 게 나중에 판결문 한 장 덜 쓰는 길이다.','그렇게 해. 서두른 판결은 꼭 티가 나.'],{rel:3}],
   ['enough','지금으로 충분하다',['네가 판단했다면 됐다. 판결문에 그 이유만 분명히 남겨.','그래, 기록은 네가 제일 많이 봤겠지.','알았다. 대신 판결문에 왜 충분했는지 한 줄은 써 둬.'],{rel:0}],
   ['thanks','조언 고맙습니다, 더 생각해 보겠습니다',['그래, 혼자 끙끙대지 말고.','언제든 물어봐. 나도 그렇게 배웠다.','밥은 챙겨 먹고 해라.'],{rel:2}]]},
 interview:{text:[
   '{o} {r} 기자입니다. 저희는 {c} 재판을 처음부터 보도해 왔습니다. 판사님이 왜 그렇게 판단하셨는지 직접 듣고 싶습니다. 짧게 인터뷰 가능하실까요?',
   '안녕하세요, {o} {r} 기자입니다. {c} 선고를 두고 독자 문의가 많습니다. 판결 이유를 판사님 말로 듣고 싶어 연락드렸습니다.',
   '{o}의 {r}입니다. {c} 판결이 지역에서 큰 화제입니다. 질문 두 개만 드려도 될까요? 답변은 그대로 싣겠습니다.'],
  choices:[['accept','짧게 인터뷰에 응한다',['감사합니다. 판사님 말씀은 왜곡 없이 그대로 싣겠습니다.'],{rel:6}],
   ['decline','정중히 거절한다',['알겠습니다. 그래도 다음 판결도 계속 지켜보겠습니다.','아쉽지만 이해합니다. 판결문을 다시 읽어 보겠습니다.'],{rel:-3}],
   ['office','공보판사를 통해 달라고 한다',['공보 창구로 다시 요청드리겠습니다.','알겠습니다. 공식 절차로 다시 연락드리겠습니다.'],{rel:1,press:2}]]},
 pressure:{text:()=>'',
  choices:[['refuse','정중히 거절한다','… 알겠습니다. 제가 괜한 말씀을 드렸네요.',{}],
   ['report','법원 감사 담당에 보고한다','(답장이 오지 않는다)',{}],
   ['ignore','답하지 않고 넘어간다','(읽음 표시만 남았다)',{}]]},
 truth:{text:()=>'',
  choices:[['thanks','말해 줘서 고맙다고 답한다','들어 주셔서 감사합니다. 이제야 조금 마음이 놓여요.',{rel:6}],
   ['final','판결은 이미 확정됐다고 답한다','네, 압니다. 그래도 판사님은 아셔야 할 것 같았어요.',{rel:0}],
   ['where','필요하면 알려야 할 곳을 안내한다','알려 주신 곳에 정식으로 말해 보겠습니다. 용기를 내 볼게요.',{rel:3}]]},
 mentor:{from:'senior',text:[
   '{c} 재판 기록을 읽어 봤네. 이제는 재판장으로서 경험이 쌓였으니, 신임 판사들에게 절차를 설명하는 자리에 함께하지 않겠나?',
   '{c} 판결 뒤에 후배 법관들끼리 기록 검토 모임을 연다네. 자네가 어려웠던 지점을 이야기해 주면 도움이 될 것 같아.',
   '{c} 사건을 맡으며 느낀 점을 동료 판사들과 나눠 보게. 결론이 아니라 절차와 경험에 관한 이야기일세.'],
  choices:[['join','동료 판사들과 실무 경험을 공유한다',['좋아. 정답을 알려 주려는 게 아니라 어떻게 기록을 살폈는지 나누면 되네.','후배들에게도 좋은 배움이 될 걸세.'],{rel:5}],
   ['observe','이번에는 모임에 참석해 듣는다',['경청하는 것도 훌륭한 태도지. 다음엔 자네 경험도 들려주게.'],{rel:2}],
   ['decline','재판 업무에 집중하겠다고 답한다',['알겠네. 여유가 생기면 다시 이야기하세.'],{rel:0}]]},
 colleague:{from:'hyun',text:[
   '{c} 건으로 고생 많았지? 종결 사건의 공개 판결문을 주제로 동기들과 조촐하게 이야기해 보려고 해. 올래?',
   '이번에 동기들이 {c} 판결문을 함께 읽어 보기로 했어. 서로 다른 시각을 들어 보는 자리야.',
   '{c} 판결 이유를 보면서 고민할 부분이 많더라. 비공개 기록은 빼고 판결문에 있는 것만 함께 살펴보자.'],
  choices:[['discuss','공개 판결문을 함께 검토한다',['좋아. 판결 결론보다 논증 방식을 놓고 이야기해 보자.'],{rel:4}],
   ['listen','동료들의 견해를 먼저 듣는다',['좋아, 서로 배울 점이 있지.'],{rel:2}],
   ['later','다음에 참석하겠다고 한다',['알겠어. 다음에 다시 연락할게.'],{rel:0}]]},
 review:{from:'senior',text:[
   '{c} 리뷰 봤다. 너무 신경 쓰지 마. 다음엔 뭘 다르게 해 볼 생각이야?',
   '{c} 평가가 박하게 나왔더라. 나도 그런 해가 있었다. 뭐가 제일 아쉬웠어?',
   '{c} 리뷰, 점수보다 지적한 내용을 봐. 거기 다음 판결이 있어. 어떻게 받아들이고 있어?',
   '퇴근 전에 {c} 리뷰 읽었다. 할 말이 많을 텐데, 하나만 꼽으면 뭐야?'],
  choices:[['proc','증거 절차를 더 꼼꼼히 보겠습니다',['그게 제일 중요하지. 절차가 무너지면 결론도 같이 무너져.','좋아. 증거 목록 옆에 확보 경위를 한 줄씩 써 보는 습관을 들여 봐.'],{rel:3}],
   ['crowd','여론은 신경 쓰지 않겠습니다',['그래야지. 대신 판결 이유는 누구나 읽을 수 있게 써.','맞아. 그래도 사람들이 왜 화났는지는 한 번 읽어 봐. 거기서 배울 게 있어.'],{rel:1}],
   ['unfair','솔직히 억울합니다',['그럴 수 있어. 리뷰가 늘 맞는 것도 아니고. 술 한잔하자.','억울한 건 억울한 거지. 다음 주에 점심 먹자, 내가 살게.'],{rel:4}]]}
};
const textOf=(tp,c,r,seed)=>{const x=typeof tp.text==='function'?tp.text(c,r):V(tp.text,seed);return fillT(x,c).replace(/\{o\}/g,r?.outlet||'').replace(/\{r\}/g,r?.name||'')};
const replyOf=(x,seed)=>Array.isArray(x)?V(x,seed):x;
/* the interview: two questions, three ways to answer each; the answers become an article and move public opinion */
const IQ=[
 {q:['판결에서 가장 무게를 둔 것은 무엇이었습니까?','판결 이유를 한 문장으로 말씀해 주신다면요?','이번 판결의 출발점은 어디였나요?'],
  a:[['record','기록과 증거가 말한 만큼만 판단했다',{trust:6,rel:2}],['law','법이 요구하는 증명의 기준을 지켰다',{trust:4,rel:1}],['people','당사자들의 사정을 끝까지 들었다',{trust:3,rel:3}]]},
 {q:['판결을 두고 비판이 큽니다. 어떻게 받아들이십니까?','"상식과 다르다"는 반응도 있습니다. 하실 말씀이 있나요?','판결에 동의하지 않는 독자들에게 하실 말씀이 있습니까?'],
  a:[['humble','비판도 판결의 일부로 받아들인다',{trust:5,rel:3}],['firm','여론과 판결은 다를 수 있다',{trust:1,rel:0}],['blame','보도가 사실을 왜곡한 면이 있다',{trust:-8,rel:-8}]]}];
const SAY={record:c=>`증거 기록이 말한 만큼만 판단했습니다. 그 이상도 그 이하도 아닙니다.`,law:()=>'형사든 민사든 법이 요구하는 증명의 기준이 있습니다. 저는 그 선을 지켰습니다.',people:()=>'양쪽 당사자의 사정을 끝까지 들었습니다. 판결문에 다 담지 못한 이야기도 있습니다.',
 humble:()=>'비판도 판결의 일부라고 생각합니다. 판결문을 다시 읽어 봐 주셨으면 합니다.',firm:()=>'여론과 판결이 늘 같을 수는 없습니다. 판결은 법정에 나온 것으로만 합니다.',blame:()=>'일부 보도는 법정에서 확인된 사실과 다릅니다. 그 점은 바로잡고 싶습니다.'};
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
 const title=tone==='공감'?`[인터뷰] ${S.name||'재판장'} 판사 "${cutQ(SAY[th.answers[0]](c))}"`:tone==='담담'?`[인터뷰] ${shortName(c)} 재판장이 말한 판결의 이유`:`[인터뷰] ${shortName(c)} 재판장 "보도가 왜곡" 발언… 법조계 "부적절"`;
 const body=`${r?.outlet||'법조일보'} ${r?.name||''} 기자가 ${shortName(c)} 사건을 맡은 ${S.name||'재판장'} 판사를 만났다. 판결의 무게를 어디에 뒀느냐는 질문에 "${SAY[th.answers[0]](c)}"라고 답했다. 판결을 둘러싼 비판에 대해서는 "${SAY[th.answers[1]](c)}"라고 말했다. ${tone==='공감'?'인터뷰가 실린 뒤 판결을 다시 읽어 보겠다는 반응이 이어졌다.':tone==='담담'?'짧은 인터뷰였지만 판결의 이유를 직접 들었다는 점에서 의미가 있다는 평가다.':'판사가 언론을 직접 비판한 것을 두고 적절하지 않았다는 목소리가 나온다.'}`;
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
if(window.VerdictMedia){window.VerdictMedia.articles=articles;window.VerdictMedia.unseenArticles=unseenArticles;window.VerdictMedia.markArticlesSeen=markArticlesSeen;window.VerdictMedia.pendingArticles=()=>articleSet().pending;window.VerdictMedia.newsFeed=newsFeed;window.VerdictMedia.setNewsPage=setNewsPage;window.VerdictMedia.socialFeed=()=>opinionFeed();window.VerdictMedia.previewArticle=a=>{const c=CASES.find(x=>x.id===a.caseId);return c?articlePreview(a,c):{headline:a.title,summary:a.body}}}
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
  '<h3>🌐 공유 세계 공식 기록</h3><p class="muted small">두 판사가 공유하는 확정 사실입니다. 개인 재판 기사·관계와는 구분됩니다.</p>'+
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
 if(ui.tabletTab==='news')return '<h2>기사</h2><p class="muted small">내 사건의 기사와 서버 공통 세계의 공개 기록을 구분해 볼 수 있습니다.</p>'+sharedWorldTabletNews()+newsFeed(60);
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
window.VerdictWorld={addSocial,contacts,addTruth,addCustom,scan,thread,opinionFeed,newsFeed,answer,reporters:()=>REPORTERS,reporterNPC};
})();
