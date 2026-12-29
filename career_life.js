/* THE VERDICT v11 — 법관의 삶과 커리어 (2026-11-10, planner spec "Judicial Life & Career Update")
 *
 * Light layers over what the game already records; the trial engine is not touched and nothing here changes how a
 * verdict is scored. Everything is derived from real events in the save, computed when a screen opens or once per
 * game week inside a save — never on every render — and no AI is called.
 *   1. 문자: short texts from people the judge knows, at most two a game month, one person at most every 45 days,
 *      each tied to something that really happened (a verdict, an appeal result, a colleague leaving the bench, years
 *      on the bench). Replies are 2~3 choices; a reply nudges trust and may leave a short
 *      memory. Accepting a meal is not a meal that happened.
 *   2. 인물카드: job and workplace, the kind of tie, the last contact, up to three things worth remembering, a link to
 *      the conversation.
 *   3. 법관 성향: how this judge has worked (evidence rulings, witnesses, further hearings, grounds cited, fields),
 *      from five verdicts on; it describes choices and never rates them.
 *   4. 판결 뒤 이야기: for my verdicts, what really happened afterwards (appeal, a witness's own trial, a truth told
 *      years later, the parties' lives) — shown only where something did.
 *   5. 5년 회고: a one-page look back every five years on the bench, written from the record at that moment.
 *   6. 쟁점 태그: common legal issues of each case (identity, digital evidence, causation, intent, credibility,
 *      procedure); a new case may recall an older one with the same issue — never its outcome, never its truth.
 */
(()=>{
'use strict';
if(typeof S==='undefined'||typeof CASES==='undefined')return;
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const hashOf=v=>{let x=2166136261;for(const ch of String(v))x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;return x>>>0};
const pick=(arr,seed)=>arr[hashOf(seed)%arr.length];
const P=(w,p)=>window.VerdictCurated?.particle?window.VerdictCurated.particle(w,p):w+p;
const today=()=>window.VerdictCalendar?.today?.()??((S.week||0)*7);
const shortName=c=>String(c?.name||'').split(' · ')[0].replace(/\s*\(\d{4}[.\-]\d{1,2}[.\-]\d{1,2}\)/g,'').trim();   // 정상봉 → 상봉
const careerYears=()=>Math.floor(today()/365);
const mine=()=>(typeof completed==='function'?completed():[]).filter(c=>S.cases[c.id]?.trial4&&!S.cases[c.id].referred);

/* ---------- 1. texts ---------- */
const SOC=()=>{S.social??={};const s=S.social;s.used??={};s.last??={};s.month??={};return s};
const MONTH_MAX=2,PERSON_GAP=45;
function candidates(){
 const s=SOC(),out=[],d=today(),yrs=careerYears(),done=mine();
 const add=(key,from,text,choices,extra={})=>{if(!NPC[from]||s.used[key])return;if(d-(s.last[from]??-999)<PERSON_GAP)return;out.push({key,from,text,choices,...extra})};
 const MEAL=[['yes','좋지. 시간 맞춰 보자.','그래, 날 잡아서 다시 연락할게.',{rel:3,memo:'식사하자는 말에 좋다고 답함 (아직 날짜는 정하지 않음)'}],['later','요즘 바빠서 다음에 보자.','알겠어. 바쁜 거 지나가면 꼭 보자.',{rel:0}]];
 // (D) years on the bench: once for each five years
 for(const n of [5,10,15,20,25,30,35,40])if(yrs>=n&&yrs<n+2)add('hyun-years-'+n,'hyun',pick([`야, 우리 판사 된 지 벌써 ${n}년이냐. 시간이 진짜 빠르다. 그동안 판사로 일해 보니 어때?`,`벌써 ${n}년 차네. 처음 발령받던 날이 엊그제 같은데. 그동안 판사로 일해 보니 어때?`],'yrs'+n),
  [['warm','그러게. 그동안 고생 많았다.','너도. 앞으로도 잘 버텨 보자.',{rel:3,memo:`판사 ${n}년 차가 된 걸 함께 돌아봄`}],['joke','정년까지 아직 한참 남았지.','ㅋㅋ 맞다. 정년까지 아직 한참이네.',{rel:1}]]);
 add('hyun-meal-'+Math.floor(d/240),'hyun','같은 법원인데 얼굴 보기가 쉽지 않네. 언제 밥 한번 먹을래?',MEAL);
 // an important verdict of mine (importance 4~5, in the last two game weeks)
 const big=done.filter(c=>(c.importance||3)>=4&&(S.week-(S.cases[c.id].closedWeek??-99))<=2).slice(-1)[0];
 if(big)add('big-'+big.id,'senior',`오늘 선고한 '${shortName(big)}' 건 소식 들었어. 쉽지 않은 사건이었을 텐데 고생했어. 판결하고 나니 마음이 좀 놓여?`,
  [['thanks','감사합니다, 선배님.','그래. 다음 사건도 지금처럼만 해.',{rel:2}],['ask','선배님 생각도 듣고 싶어요.','판결은 맡은 판사가 하는 거지. 기록 꼼꼼히 본 게 보이더라.',{rel:3,memo:`'${shortName(big)}' 판결 뒤 선배와 이야기함`}]],{caseId:big.id});
 // a decided appeal of my case
 const ap=done.find(c=>S.cases[c.id].appeal?.status==='decided'&&!s.used['ap-'+c.id]);
 if(ap){const r=S.cases[ap.id].appeal.result||{},changed=r.npc?r.changed:r.label&&r.label!==S.cases[ap.id].trial4?.final?.label;
  add('ap-'+ap.id,'hyun',`'${shortName(ap)}' 항소심 결과 나왔더라. ${changed?'1심이랑 결론이 달라졌던데, 너무 마음 쓰지 마. 그래서 1심 판결을 다시 살펴보는 거니까. 항소심 결과를 보니 어때?':'1심 판결 그대로 갔더라. 고생한 보람 있네. 항소심 결과를 보니 어때?'}`,
   [['ok','그래, 고맙다.','언제든.',{rel:2}],['fine','내 생각은 판결문에 다 썼어.','멋있는 척은. ㅋㅋ',{rel:1}]],{caseId:ap.id})}
 // someone from my bench moved on
 const b=window.VerdictV6?.bench?.(),gone=(b?.alumni||[]).slice(-1)[0];
 if(gone&&NPC[gone.id]&&gone.now!=='정년퇴직')add('move-'+gone.id+'-'+gone.year,gone.id,`부장님, 이번 인사로 ${gone.now}${/[가-힣]$/.test(gone.now)?P(gone.now,'으로').slice(gone.now.length):'로'} 가게 됐습니다. 그동안 많이 배웠습니다. 새 자리에서도 잘할 수 있겠죠?`,
  [['bless','새 자리에서도 잘할 거예요.','감사합니다. 종종 연락드리겠습니다.',{rel:4,memo:`${gone.now}${P(gone.now,'으로').slice(gone.now.length)} 옮기며 인사함`}],['short','그동안 고생 많았어요.','네, 건강하세요.',{rel:1}]]);
 // a research group, now and then
 if(done.length>=3&&yrs<20)add('study-'+Math.floor(d/365),'senior','다음 달에 법원에서 형사법 연구 모임이 있어. 발표는 안 해도 돼. 시간 되면 모임에 올래?',
  [['go','가 보겠습니다.','그래, 자리 하나 맡아 둘게.',{rel:3,memo:'연구 모임에 가겠다고 답함 (아직 다녀오지 않음)'}],['skip','이번엔 어려울 것 같습니다.','그래, 다음 기회에.',{rel:0}]]);
 // v16.6 the later years: what a phone brings at forty-five is not what it brought at thirty
 const LATE=[
  [15,'eyes','hyun','오늘 안과에서 노안이래. 메뉴판을 팔 끝까지 뻗어서 봤다. 너는 아직 괜찮냐?',[['me','나는 작년에 왔어.','역시 동지. 돋보기 어디서 샀어?',2],['no','아직은 잘 보여.','부럽다. 메뉴판은 이제 네가 읽어라.',1],['joke','뭐라고 썼어? 글씨가 작다.','ㅋㅋ 큰 글씨로 보낼게.',3]]],
  [17,'draft','hyun','요즘 후배들은 판결문 초안을 기계한테 먼저 받는다더라. 근데 그게 나보다 낫다. 이거 웃어야 되냐?',[['laugh','웃자. 울면 기계가 이긴다.','ㅋㅋㅋ 그 말 적어 둔다.',3],['serious','결론은 그래도 네가 쓰잖아.','그렇지. 그 말 들으려고 보냈다.',3],['ask','보여 줘 봐. 진짜 나아?','보냈다. 읽고 너도 상처받아라.',2]]],
  [20,'garden','senior','퇴직하고 텃밭을 시작했네. 상추는 재판보다 말을 잘 들어. 주말에 상추 가지러 올 텐가?',[['go','토요일에 가겠습니다.','장갑은 두 켤레 있네.',3],['send','보내 주시면 고기를 사겠습니다.','상추 받으려고 고기를 산다니, 판단이 좋군.',2],['ask','심심하지는 않으세요?','심심해. 그래서 문자하지.',3]]],
  [22,'college','hyun','우리 애가 법대 가겠대. 말려야 되냐, 도와줘야 되냐. 너라면 뭐라고 할래?',[['stop','하루만 법원에 데려와 봐.','데려갔더니 더 가겠대. 책임져.',3],['help','하고 싶으면 하게 둬.','우리 아버지도 그 말을 했어야 했는데.',2],['ask','왜 가고 싶대?','네 판결 기사를 읽었대. 진짜야.',4]]],
  [25,'walk','hyun','건강검진 결과 나왔다. 의사가 하루에 만 보 걸으래. 점심때 법원 한 바퀴 같이 돌래?',[['yes','내일부터 1층에서 보자.','비 오면 지하 주차장이다.',3],['later','나는 오천 보만 할게.','그럼 나는 두 바퀴 돌게. 넌 앉아 있어.',2],['joke','만 보 걷고 만 원짜리 먹자.','그러면 의사가 울어.',3]]],
  [28,'photo','senior','옛날 회식 사진이 나왔네. 자네가 노래하다 넥타이를 머리에 맸더군. 보내 줄까, 태울까?',[['send','보내 주세요. 웃고 싶습니다.','보냈네. 나도 뒤에서 졸고 있어.',3],['burn','태워 주세요. 부탁입니다.','이미 액자에 넣었네.',3],['ask','같이 찍은 사람들은 잘 지내요?','둘은 연락이 끊겼어. 자네는 끊지 말게.',4]]],
  [32,'seat','hyun','오늘 지하철에서 누가 나한테 자리를 양보했다. 처음이야. 고맙다고 해야 되는데 화가 났어. 나 이상하지?',[['same','나도 지난달에 그랬어.','그때 앉았어? 나는 안 앉았는데 다리 아팠어.',3],['sit','다음엔 그냥 앉아.','그래. 앉으니까 편하더라. 사실 앉았어.',2],['joke','흰머리값 받은 거다.','그럼 너는 두 자리 받아야 돼.',3]]],
  [36,'last','hyun','정년까지 몇 달 남았는지 세어 봤냐. 난 달력에 표시했다. 끝나면 제일 먼저 뭐 할 거야?',[['sleep','사흘 동안 잘 거야.','나흘째에 깨워 줄게.',3],['trip','처음 발령받은 데 가 볼 거야.','같이 가. 그 국숫집 아직 있대.',4],['none','아직 모르겠어.','나도. 그래서 물어봤어.',3]]]];
 for(const [n,k,from,x,o] of LATE)if(yrs>=n&&yrs<n+6)add('late-'+k,from,x,o.map(([c,a,b,r])=>[c,a,b,{rel:r}]));
 // word travels when somebody has lost it all, or has suddenly too much
 const tn=S.turn?.tn;
 if(tn?.low)add('low-'+tn.nl,'hyun','소문 들었다. 자세한 건 안 물을게. 밥은 먹고 다니지?',[['eat','먹고 다녀. 고맙다.','내일 점심 내가 산다. 토 달지 마.',{rel:4}],['no','요즘 입맛이 없어.','그럼 내가 들고 간다. 10분만 기다려.',{rel:5}],['joke','네가 사면 먹을게.','그 말 기다렸다.',{rel:4}]]);
 if(tn?.win)add('win-'+tn.nw,'hyun','야, 너 요즘 무슨 좋은 일 있냐? 다들 네 얘기만 하는데 나는 네 입으로 듣고 싶어서.',[['tell','만나서 얘기해 줄게.','그래. 밥은 평소 가던 데서 먹자. 비싼 데 싫다.',{rel:4}],['plain','똑같아. 내일도 출근해.','그럼 됐다. 그게 제일 좋은 소식이네.',{rel:3}],['hide','별일 없어.','거짓말. 그래도 말하기 싫으면 안 물을게.',{rel:0}]]);
 // a plain hello from the old classmate (rare)
 if(d>60)add('hyun-hi-'+Math.floor(d/150),'hyun',pick(['오늘 재판 길었다. 너는 오늘 하루 어땠어?','점심에 법원 앞 국숫집 갔는데 너 생각나더라. 연수원 때 자주 갔잖아. 너는 오늘 하루 어땠어?','요즘 날씨가 참 이상하네. 감기 조심해라. 너는 오늘 하루 어땠어?','기록 보다가 눈이 침침하다. 너도 쉬엄쉬엄 해. 너는 오늘 하루 어땠어?'],'hi'+Math.floor(d/150)),
  [['reply','나도 오늘 하루 길었다.','ㅋㅋ 다들 똑같구나. 힘내자.',{rel:2}],['short','ㅇㅇ 너도.','오케이.',{rel:1}]]);
 return out;
}
function socialTick(){
 if(!S?.name||!window.VerdictWorld?.addSocial)return 0;
 const s=SOC(),d=today(),m=Math.floor(d/30);if(s.lastDay===d)return 0;s.lastDay=d;
 if((s.month[m]||0)>=MONTH_MAX)return 0;
 if(hashOf(S.name+':soc:'+Math.floor(d/7))%100>=40)return 0;   // about one week in three; never a flood
 const list=candidates();if(!list.length)return 0;
 const T=window.VerdictTraits,senders=[...new Set(list.map(c=>c.from))],hs=hashOf(S.name+':socpick:'+d);
 const who=T?.weightedIndex?senders[Math.max(0,T.weightedIndex(senders,(hs%10000)/10000,f=>T.textWeight(S,f)))]:null;
 const pool=who?list.filter(c=>c.from===who):list,x=pool[hashOf(S.name+':socline:'+d)%pool.length];
 if(!window.VerdictWorld.addSocial(x))return 0;
 s.used[x.key]=d;s.last[x.from]=d;s.month[m]=(s.month[m]||0)+1;
 for(const k of Object.keys(s.month))if(Number(k)<m-12)delete s.month[k];
 return 1;
}

/* ---------- 3. 법관 성향 (cached by the number of verdicts) ---------- */
function judgeProfile(){
 const done=mine(),n=done.length;S.judgeProfile??={};
 if(S.judgeProfile.n===n&&S.judgeProfile.v===2)return S.judgeProfile;
 let ev=0,strict=0,heard=0,orders=0,cites=0,hearings=0;const field={};
 for(const c of done){const t=S.cases[c.id].trial4||{};
  for(const e of t.evidence||[])if(e.decision){ev++;if(e.decision==='exclude'||e.decision==='conditional')strict++}
  heard+=(t.heard||[]).filter(h=>!/^(cf|face):/.test(String(h.q))).length;orders+=(t.courtOrders||[]).length;hearings+=t.daysDone||0;
  cites+=t.final?.nc??(t.final?.items||[]).filter(i=>String(i.key).startsWith('cite:')).length;
  const f=c.kind==='criminal'?'형사':c.category==='family'?'가사':'민사';field[f]=(field[f]||0)+1}
 const r=n?{ev:ev?strict/ev:0,q:heard/n,o:orders/n,c:cites/n}:null;
 const top=Object.entries(field).sort((a,b)=>b[1]-a[1])[0]?.[0]||'';
 const lines=r&&n>=5?{
  evidence:r.ev>=0.25?'문제가 있는 자료는 빼거나 조건을 정해 사용함':r.ev>=0.1?'보통':'폭넓게 받아들이는 편',
  trial:r.o>=1.5?'재판에서 더 확인하라고 자주 지시함':r.o>=0.6?'필요할 때만 재판에서 더 확인함':'제출된 기록 중심',
  witness:r.q>=8?'증인에게 충분히 질문함':r.q>=4?'핵심만 신문':'증인에게 짧게 질문함',
  reasons:r.c>=3?'근거를 여럿 들어 판결함':r.c>=2?'근거 중심':'핵심 근거만 듦',
  field:top}:null;
 const title=!lines?'':r.ev>=0.25&&r.c>=2?'증거와 절차에 엄격한 법관':r.o>=1.5?'사실을 끝까지 확인하는 법관':r.q>=8?'법정 진술을 꼼꼼히 듣는 법관':'기록을 균형 있게 보는 법관';
 S.judgeProfile={n,v:2,lines,title,at:today()};return S.judgeProfile;
}
function profileHtml(){
 const p=judgeProfile();
 if(!p.lines)return `<section class="tv-career-review cl-profile"><h3>판단 성향</h3><p class="muted small">판결이 5건 이상 쌓이면 어떤 법관으로 일해 왔는지 정리돼요. 지금 ${p.n}건.</p></section>`;
 const L=p.lines;
 return `<section class="tv-career-review cl-profile"><h3>법관 ${careerYears()+1}년 차 · 판단 성향</h3><p><b>${esc(p.title)}</b></p><ul class="small">
  <li>자료를 증거로 쓸 수 있는지 판단하는 방식: ${esc(L.evidence)}</li><li>재판 진행: ${esc(L.trial)}</li><li>증인 신문: ${esc(L.witness)}</li><li>판결 이유: ${esc(L.reasons)}</li><li>주로 맡은 분야: ${esc(L.field)}</li></ul>
  </section>`;
}

/* ---------- 5. 5년 회고 (a snapshot taken when the five years are reached) ---------- */
function retroTick(){
 if(!S?.name)return 0;const y=careerYears(),k=Math.floor(y/5)*5;if(k<5)return 0;S.retros??={};if(S.retros[k])return 0;
 const done=mine(),p=judgeProfile(),field={};for(const c of done){const f=c.kind==='criminal'?'형사':c.category==='family'?'가사':'민사';field[f]=(field[f]||0)+1}
 const rep=done.slice().sort((a,b)=>(b.importance||3)-(a.importance||3)||(S.cases[b.id].closedWeek||0)-(S.cases[a.id].closedWeek||0))[0];
 const people=(window.VerdictPeopleMap?.circles?.()?.court||[]).length;
 S.retros[k]={years:k,year:typeof year==='function'?year():2012+k,verdicts:done.length,fields:Object.entries(field).sort((a,b)=>b[1]-a[1]).map(([f,n])=>`${f} ${n}건`).join(' · '),
  rep:rep?shortName(rep):'',title:p.title||'',post:S.post||'판사',court:people,line:p.title?`지난 ${k}년 동안 ${done.length}건을 판결하며 ${p.title.replace(/ 법관$/,'')} 법관으로 일해 왔습니다.`:`지난 ${k}년 동안 ${done.length}건을 판결했습니다.`};
 if(typeof log==='function')log('커리어',`법관 ${k}년 차 회고`,S.retros[k].line);
 if(typeof toast==='function')toast(`🎖 법관 ${k}년 차 회고가 '나의 커리어'에 추가됐어요`);
 return 1;
}
function retroHtml(){
 const list=Object.values(S.retros||{}).sort((a,b)=>b.years-a.years);if(!list.length)return '';
 return `<section class="tv-career-review cl-retro"><h3>5년 단위 회고</h3>${list.map(r=>`<details class="cl-retro-card"${r===list[0]?' open':''}><summary><b>${esc(r.year)}년 — 법관 ${esc(r.years)}년 차</b></summary>
  <p>${esc(r.line)}</p><ul class="small"><li>판결 ${esc(r.verdicts)}건${r.fields?` · ${esc(r.fields)}`:''}</li>${r.rep?`<li>대표 사건: ${esc(r.rep)}</li>`:''}<li>직책: ${esc(r.post)}</li><li>법원 동료 ${esc(r.court)}명과 함께</li></ul></details>`).join('')}</section>`;
}

/* ---------- 4. 판결 뒤 이야기 ---------- */
function afterEvents(c){
 const st=S.cases[c.id],t=st?.trial4,name=shortName(c),out=[];if(!st?.verdict)return out;
 const dayOf=w=>typeof day==='function'?day(Math.floor(w)):'';
 if(st.closedWeek!=null)out.push({w:st.closedWeek,text:`1심 판결 — ${t?.final?.label||'선고'}${t?.final?.sentence?` (${t.final.sentence})`:''}`});
 for(const n of S.colleagues?.news||[])if(n.court&&String(n.title||'').includes(name)&&/항소|따로 받던 재판/.test(n.title))out.push({w:n.day,text:String(n.title).replace(/^\[법원 소식\]\s*/,'')});
 if(t?.truthTold){const w=(t.truthTold.day||0)/7;out.push({w,text:`${NPC[t.truthTold.id]?.name||'사건 관계인'}에게서 오래 미뤄 둔 연락이 옴`})}
 for(const [id,list] of Object.entries(S.memories||{}))for(const m of list||[])if(m.caseId===c.id&&m.type==='판결 뒤 삶'&&NPC[id])out.push({w:m.week,text:`${NPC[id].name} — ${m.body}`});
 return out.sort((a,b)=>a.w-b.w).map(x=>({...x,when:dayOf(x.w)}));
}
function afterHtml(){
 const rows=mine().map(c=>({c,ev:afterEvents(c)})).filter(x=>x.ev.length>1).sort((a,b)=>(S.cases[b.c.id].closedWeek||0)-(S.cases[a.c.id].closedWeek||0)).slice(0,8);
 if(!rows.length)return '';
 return `<details class="panel cl-after"><summary><b>판결 뒤 이야기</b> <span class="muted small">${rows.length}건</span></summary>
  ${rows.map(({c,ev})=>`<article class="cl-after-case"><b>${esc(shortName(c))}</b><ol class="small">${ev.map(x=>`<li><span class="muted">${esc(x.when)}</span> ${esc(x.text)}</li>`).join('')}</ol></article>`).join('')}</details>`;
}

/* ---------- 6. 쟁점 태그 (foundation) ---------- */
const TAGS=[['digital_evidence','영상·디지털 기록이 무엇을 보여 주는지',/CCTV|영상|블랙박스|디지털|포렌식|메시지|로그|녹음|녹화|단말/],
 ['identity','그 사람이 누구였는지',/신원|식별|목격|지문|DNA|얼굴|누구/],
 ['causation','결과가 무엇 때문에 생겼는지',/인과|원인|사망|결과|때문/],
 ['intent','일부러 한 일이었는지',/고의|일부러|의도|미필/],
 ['procedural_fairness','법을 지켜 증거를 모았는지',/위법|영장|압수|절차|동의 없이/],
 ['credibility','진술을 얼마나 믿을 수 있는지',/진술|증언|기억|번복/]];
const tagCache=new Map();
const tagText=a=>{const ix=window.VERDICT_CURATED_INDEX?.[a.id];return [a.title,a.legal,a.tag,ix?.logline,ix?.summary,!ix&&window.VerdictMatchPlay?.logline?.(a.id)].filter(Boolean).join(' ')};
/* an offered case (index only, before its record is loaded) */
const archTags=new Map();
function tagsOfArch(a){if(!a?.id)return [];if(!archTags.has(a.id))archTags.set(a.id,TAGS.filter(([,,re])=>re.test(tagText(a))).map(([k])=>k).slice(0,3));return archTags.get(a.id)}
/* P3 supply: a case that brings back an issue I settled at least a year ago (in another case) comes up a little more
 * often — ×1.5, never forced, only once I have five verdicts */
function issueWeight(a){
 const past=mine().filter(x=>(S.week-(S.cases[x.id].closedWeek||S.week))>=52&&x.contentPack?.archetypeId!==a?.id);
 if(past.length<5)return 1;const t=tagsOfArch(a);if(!t.length)return 1;
 return past.some(x=>tagsOf(x).some(k=>t.includes(k)))?1.5:1}
function tagsOf(c){if(tagCache.has(c.id))return tagCache.get(c.id);
 const cur=window.VerdictTrialPlay?.curOf?.(c);if(!cur){const id=c.contentPack?.archetypeId;return id?tagsOfArch({id,title:c.name,legal:c.legal,tag:c.tag}):[]}
 const text=[c.name,c.legal,c.tag,cur.logline,cur.summary,...(cur.issues||[]).map(i=>i.title),...(cur.evidence||[]).map(e=>e.title+' '+e.kind)].join(' ');
 const tags=TAGS.filter(([,,re])=>re.test(text)).map(([k])=>k).slice(0,3);tagCache.set(c.id,tags);return tags}
/* a case I have now may recall one I judged at least a year (game time) ago with the same issue — no outcome, no truth */
function echo(c){
 if(!c||S.cases[c.id]?.verdict)return '';const tags=tagsOf(c);if(!tags.length)return '';
 const arch=c.contentPack?.archetypeId,past=mine().filter(x=>x.contentPack?.archetypeId!==arch&&(S.week-(S.cases[x.id].closedWeek||S.week))>=52);
 for(const [k,label] of TAGS){if(!tags.includes(k))continue;const old=past.find(x=>tagsOf(x).includes(k));
  if(old)return `<p class="cl-echo small">📎 예전에 다룬 쟁점 · '${esc(shortName(old))}'(${esc(typeof day==='function'?day(S.cases[old.id].closedWeek).slice(0,4):'')})에서도 ${esc(label)}${label.endsWith('는')?' 문제':'가 문제'}였어요. 사건이 다르니 같은 결론을 내리지 않아도 돼요.</p>`}
 return '';
}

/* ---------- 2. 인물카드 ---------- */
function lastContact(id){
 const m=(S.memories?.[id]||[]).slice(-1)[0],th=(S.threads||[]).filter(x=>x.from===id).sort((a,b)=>(b.week||0)-(a.week||0))[0];
 const w=Math.max(m?.week??-1,th?.week??-1);return w>=0&&typeof day==='function'?day(w):'';
}
function cardHtml(id){
 const p=NPC[id];if(!p||id==='self')return '';
 const keep=(S.memories?.[id]||[]).filter(m=>m.type!=='문자').slice(-3).reverse();
 const hasChat=(S.threads||[]).some(x=>x.from===id)||(S.msgs||[]).some(x=>x.from===id);
 const kind=id==='hyun'?'법원 동기':p.colleague?'같은 법원 동료':p.bond||'';
 const last=lastContact(id);
 return `<h4>🤝 인연</h4><div class="detail cl-card"><p class="small">${esc(p.career||p.role||'')}${p.legalCareer?.firmId?'':''}${kind?` · ${esc(kind)}`:''}${last?` · 마지막 교류 ${esc(last)}`:''}</p>
  ${keep.length?`<ul class="small">${keep.map(m=>`<li>${esc(typeof day==='function'?day(m.week):'')} · ${esc(m.body)}</li>`).join('')}</ul>`:''}
  ${hasChat?`<button class="btn outline mini" data-action="wfwith" data-id="${esc(id)}">💬 문자 대화 보기</button>`:''}</div>`;
}
if(typeof popupNPC==='function'){const prior=popupNPC;popupNPC=function(id){prior(id);try{const h=cardHtml(id);if(h&&window.VerdictTrialPlay?.addToModal)window.VerdictTrialPlay.addToModal(h)}catch(e){console.warn('card',e)}}}

/* ---------- career screen ---------- */
/* (the chronicle itself lives inside game_ui; the tablet router is the shared hook) — the verdict archive shows what came after */
if(typeof tabletInner==='function'){const prior=tabletInner;tabletInner=function(){const html=prior();
 try{return ui.tabletTab==='career'?profileHtml()+retroHtml()+html:ui.tabletTab==='archives'?afterHtml()+html:html}catch(e){console.warn('career life',e);return html}}}

/* ---------- once a game week, inside a save ---------- */
if(typeof save==='function'){const prior=save;save=function(...a){try{if(S?.name&&S.lifeTick!==S.week){S.lifeTick=S.week;socialTick();retroTick()}}catch(e){console.warn('career life',e)}return prior.apply(this,a)}}

const css=document.createElement('style');css.textContent=`
.cl-profile ul,.cl-retro ul,.cl-card ul{margin:6px 0 0;padding-left:18px}.cl-retro-card{margin:6px 0}.cl-retro-card summary{cursor:pointer}
.cl-after{margin-bottom:12px}.cl-after summary{cursor:pointer}.cl-after-case{margin:10px 0}.cl-after-case ol{margin:4px 0 0;padding-left:18px}
.cl-echo{background:#f4efe5;border-radius:10px;padding:8px 10px;margin:8px 0}`;
document.head.appendChild(css);
window.VerdictCareerLife={issueWeight,tagsOfArch,candidates,socialTick,judgeProfile,retroTick,afterEvents,tagsOf,echo,cardHtml};
})();
