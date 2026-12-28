/* THE VERDICT — media outlets, one clock home, tablet. */

;/* media_editor_v31.js */
/* THE VERDICT media editor v3 — 20 fictional outlets and case-grounded public reactions */
'use strict';
(()=>{
const OUTLETS=[
'연합뉴스','한국일보','KBS','한겨레','부산일보','매일경제','한국경제','민생24','국민일보','CBS',
'SBS','세계일보','조선일보','서울신문','MBC','중앙일보','경향신문','JTBC','YTN','동아일보'
];
const categories={homicide:'강력범죄',sexual:'성범죄',violence:'폭력',financial:'금융·경제',property:'재산',reputation:'온라인 표현',civil:'민사',family:'가사',professional:'노동·의료',public:'행정'};
const fragments=['증거먼저','기록중심','동네주민','법대졸업생','청년취준','회사원','뉴스독자','자영업자','초등학부모','정말궁금','도심산책','밤샘열람','검증중','퇴근길','냉정한눈','법조꿈나무','경제생활','평범한하루','헛소문싫어','인권먼저','균형잡기','원문읽기','시간표확인','증인질문','증거보자'];
const suffix=['_01','_한강','_서울','_88','_법린이','_kt','_나무','_바다','_달','_소금','_용기','_긴급'];
const hash=v=>{let x=2166136261;for(const ch of String(v))x=Math.imul(x^ch.charCodeAt(0),16777619)>>>0;return x>>>0};
const esc=v=>h(String(v??''));
const take=(arr,key)=>arr[hash(key)%arr.length];
function react(c,idx=0){
 const st=S.cases[c.id]||{},closed=!!st.verdict;
 const ev=c.story?.evidenceDetails||[],item=ev[idx%Math.max(1,ev.length)]||{};
 const subject=item.title||'당사자 진술',matter=c.kind==='criminal'?'공소사실':'청구 원인';
 const rel=c.story?.relation||'당사자의 관계',category=c.contentPack?.category||c.story?.pack?.category||'civil';
 const opening=[
  '아직 사실관계가 밝혀지지 않았다면 누군가를 범인처럼 말하는 건 위험해.',
  '피해를 호소한 사람의 목소리를 가볍게 넘기면 안 되지.',
  '검사가 어떤 근거로 기소했는지부터 알려줬으면.',
  '고소·청구가 제기됐다고 책임이 자동 인정되는 건 아니잖아.',
  '이런 사건은 법원에서 충분히 기록을 봐야 할 것 같아.',
  '상대방의 반론이 단순 변명인지 근거 있는 반박인지 궁금하다.',
  '현장을 직접 봤다는 증인의 말도 정확한 시간을 따져야 해.',
  '사건보다 자극적인 제목만 소비하는 분위기가 걱정된다.',
  '피해 회복이 필요하다면 별개로 지원 방법도 고민해야지.',
  '법조인의 유명세와 판결의 질은 정말 별개의 문제야.',
  '증거가 부족한 사건일수록 무죄추정 원칙이 중요해.',
  '진술이 모순된다면 왜 그런 차이가 생겼는지 들어보고 싶다.'
 ];
 const inspection=[
  subject+'의 제출 여부와 원본성을 확인해 봤을까?',
  subject+'만으로 '+matter+'의 모든 요건을 설명할 수 있을까?',
  rel+'라는 사정만으로 법적 책임을 단정할 수는 없어.',
  '시간대별 이동·연락 기록이 어느 진술과 일치하는지도 중요하지.',
  '의혹이 알려지면 당사자들이 겪을 생활 변화도 생각해야 해.',
  '진술자의 직접 경험과 전해 들은 이야기는 다르다.',
  '보도 자료의 일부 발췌 때문에 해석이 달라질 수도 있겠어.',
  '반대신문을 통해 드러날 새로운 정보가 있을지 궁금하다.',
  '아직 공개되지 않은 자료가 있다면 판단을 유보하고 싶다.',
  '법정의 증거능력과 온라인 여론의 확신은 같지 않지.'
 ];
 const closing=closed?[
 '선고 이유가 구체적으로 공개됐으면 좋겠다.',
 '이 결과가 삶에 어떤 변화를 남길지 궁금하다.',
 '판결이 확정돼도 사건 자체가 사라지는 것은 아니지.',
 '법관의 검토 과정이 충분했는지 계속 보게 된다.'
 ]:[
 '기일이 진행되면 다시 판단하겠어.',
 '지금은 한쪽의 설명만 믿기 어렵다.',
 '추가 증거가 나오면 생각이 달라질 수도 있겠다.',
 '내가 판사라면 쉽게 결론 못 내릴 듯.',
 '양측 주장을 다 보고 이야기하자.'
 ];
 const seed=hash(c.id+'-'+idx),message=opening[seed%opening.length]+' '+inspection[Math.floor(seed/3)%inspection.length]+' '+closing[Math.floor(seed/11)%closing.length];
 return {text:message,frame:categories[category]||'사법'};
}
function articles(){
 const entries=[...openCases(),...completed().slice(-12)].filter(c=>c.generated||c.contentPack).slice(0,18);
 const out=[];
 for(const c of entries){
  const st=S.cases[c.id],e=c.story?.evidenceDetails||[],labels=['수사·재판 진행','원본자료 확보 쟁점','반론과 증언','피해와 회복','쟁점 정리'];
  for(let i=0;i<5;i++){
   const key=c.id+'-'+i,co=react(c,i),p=e[i%e.length],angle=take(labels,key);
   const outlet=OUTLETS[(out.length)%OUTLETS.length],proof=p?.title||'핵심 증거';
   const title=(st?.verdict?'[판결 후] ':'')+c.name.replace(/\s*·.*$/,'')+'… '+[ '재판부에 첫 배당',proof+' 원본성 쟁점','검사·원고와 피고 측 논쟁','증인신문에서 무엇이 드러날까','다음 기일과 판결 전망'][i];
   out.push({caseId:c.id,outlet,title,body:co.text,day:st?.closedWeek||c.week,index:i,frame:co.frame});
  }
 }
 return out;
}
function comments(c,qty,offset=0){
 const items=[];
 for(let i=0;i<qty;i++){
  const index=i+offset,id=c.id+'-comment-'+index,handle=fragments[hash(id)%fragments.length]+suffix[(Math.floor(hash(id)/fragments.length))%suffix.length];
  const val=react(c,index);
  items.push({id,handle,text:val.text,likes:hash(id+'likes')%302,reply:hash(id+'reply')%28});
 }
 return items;
}
const NEWS_SIZE=10;
let newsPage=0;
const card=a=>'<article class="tv-media-card"><div class="tv-media-head"><b>'+esc(a.outlet)+'</b><span>'+esc(a.frame)+'</span></div><strong class="tv-news-title">'+esc(a.title)+'</strong><p class="tv-news-summary">'+esc(a.body)+'</p></article>';
function newsFeed(limit=70){
 const list=articles().slice().sort((a,b)=>(Number(b.day)||0)-(Number(a.day)||0)).slice(0,limit);
 const total=Math.max(1,Math.ceil(list.length/NEWS_SIZE));
 newsPage=Math.max(0,Math.min(newsPage,total-1));
 const start=newsPage*NEWS_SIZE;
 const page=list.slice(start,start+NEWS_SIZE);
 return '<div class="tv-news-list">'+(page.length?page.map(card).join(''):'<p class="muted">진행 중 사건의 보도가 여기에 쌓입니다.</p>')+'</div>'+
 (total>1?'<nav class="tv-news-pagination" aria-label="기사 페이지"><button class="btn outline mini" data-action="newsPage" data-page="'+(newsPage-1)+'" '+(newsPage===0?'disabled':'')+'>이전</button><span>'+(newsPage+1)+' / '+total+' · 전체 '+list.length+'건</span><button class="btn outline mini" data-action="newsPage" data-page="'+(newsPage+1)+'" '+(newsPage===total-1?'disabled':'')+'>다음</button></nav>':'');
}
function socialFeed(limit=48){
 const cs=[...openCases(),...completed().slice(-6)].filter(c=>c.generated||c.contentPack).slice(0,10);
 const result=[];
 for(const c of cs)result.push(...comments(c,Math.max(8,Math.ceil(limit/Math.max(1,cs.length)))));
 return '<div class="tv-community">'+result.slice(0,limit).map(x=>
  '<article class="tv-post"><div class="tv-user"><b>@'+esc(x.handle)+'</b><small>커뮤니티</small></div>'+
  '<p>'+esc(x.text)+'</p><small>공감 '+x.likes+' · 답글 '+x.reply+'</small></article>').join('')+'</div>';
}
window.VerdictMedia={outlets:OUTLETS,articles,comments,newsFeed,socialFeed,setNewsPage(p){if(Number.isSafeInteger(p))newsPage=Math.max(0,p)}};
})();

;/* ui_experience_v31.js */
/* THE VERDICT — one clock, concise home and a player-facing tablet */
'use strict';
(()=>{
const esc=x=>h(String(x??''));
const tabletBase=tabletInner,baseShell=shell,priorClick=clicker;
const TAB_ICON={news:'<img width="46" height="46" src="./art/ic-news.jpg" alt="">',messages:'<img width="46" height="46" src="./art/ic-msg.jpg" alt="">',archives:'<img width="46" height="46" src="./art/ic-archive.jpg" alt="">',career:'<img width="46" height="46" src="./art/ic-career.jpg" alt="">'};
const APP=[['news','📰','기사'],['messages','💬','메시지'],['archives','⚖','판결 기록'],['career','🎖','나의 커리어'],];   // 2026-11-10: memo tab removed (planner)
let clockSeen={};   // the words of a clock change once a minute; the screen is drawn far more often
function clockData(){
 const d=new Date(),worldDays=Math.max(0,S.week*7+(S.realtimeInbox?.dayProgress||0));
 const gameDay=new Date(Date.UTC(2012,2,1)+worldDays*86400000);
 const gameDate=[gameDay.getUTCFullYear(),String(gameDay.getUTCMonth()+1).padStart(2,'0'),String(gameDay.getUTCDate()).padStart(2,'0')].join('.');
 const format=()=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 const seen=gameDate+format();if(clockSeen.key===seen)return clockSeen.v;
 const hour=d.getHours(),candidate=new Date(d);candidate.setMinutes(0,0,0);
 if(hour>=21)candidate.setDate(candidate.getDate()+1),candidate.setHours(10);
 else if(hour<10)candidate.setHours(10);
 else candidate.setHours(hour+1);
 return (clockSeen={key:seen,v:{time:format(),gameDate,next:candidate.toLocaleString('ko-KR',{hour:'2-digit',minute:'2-digit',hour12:false}),weekday:d.toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short'})}}).v;
}
/* Career-facing judicial identity; derives from actual recorded outcomes, never invents an alignment score. */
function judgeIdentity(){
 const done=completed().filter(c=>S.cases?.[c.id]?.verdict);
 if(done.length<3)return '사실과 기록을 쌓아가는 판사';
 const types=done.reduce((o,c)=>{const v=String(S.cases[c.id].verdict||'');if(/settle|화해|조정/.test(v))o.mediation++;else if(/acquit|denied|기각|무죄/.test(v))o.strict++;else o.affirm++;return o},{mediation:0,strict:0,affirm:0});
 if(types.mediation>=Math.max(2,Math.ceil(done.length*.4)))return '대화와 조정의 가능성을 중시하는 판사';
 if(types.strict>=Math.ceil(done.length*.55))return '입증의 빈틈을 쉽게 넘기지 않는 판사';
 if(types.affirm>=Math.ceil(done.length*.6))return '확인된 사실에 단호하게 결론 내리는 판사';
 return '사건마다 다른 사정을 세심히 살피는 판사';
}
window.VerdictJudgeStyle={describe:judgeIdentity};
/* A career chronicle is a read-only projection from saved journal records. */
function careerChronicle(){
 const entries=(S.journal||[]).filter(e=>e&&/(판결|선고|승진|인사|부임|이동|상|퇴임|은퇴|커리어|사회 경력|인간관계)/.test(String(e.type||'')+' '+String(e.title||''))
  && !/(베타|배포|QA|업데이트|버전|테스트|설치|원형|패키지|100개)/i.test(String(e.title||'')+' '+String(e.body||'')))
  .sort((a,b)=>Number(b.week||0)-Number(a.week||0)).slice(0,100);
 const years=Math.floor(Math.max(0,Number(S.week)||0)/52);
 const reviewPeriods=Math.floor(Math.max(0,Number(S.week)||0)/39);
 const official=(S.careerReviews||[]).filter(r=>r?.endWeek<=S.week).sort((a,b)=>b.period-a.period);
 const intro='<section class="tv-career-summary"><h3>'+esc(S.name||'법관')+' 판사의 법관 일대기</h3><p>'+esc(S.post||'판사')+'로 재직하며, '+completed().length+'건의 사건에 판결을 남겼습니다. '+esc(judgeIdentity())+'라는 평판은 지금까지의 판결 유형에서 조심스럽게 읽을 수 있습니다.</p><small>법관 경력 약 '+years+'년 · 기록된 주요 장면 '+entries.length+'건</small></section>';
 const evaluation=official.length?'<section class="tv-career-review"><h3>9개월 정기 법관 평가</h3>'+
  official.slice(0,8).map(r=>'<article class="tv-review-period"><b>'+esc(r.period)+'차 · '+esc(r.rating)+'</b><small>게임 제'+esc(r.startWeek)+'~'+esc(r.endWeek)+'주 · 판결 '+esc(r.caseCount)+'건</small><p>'+esc(r.narrative)+'</p></article>').join('')+
  '</section>':reviewPeriods?'<p class="muted small">정기 평가 시점이 도래했습니다. 경력 기록이 저장되면 평가 원장이 생성됩니다.</p>':'<p class="muted small">첫 정기 법관 평가는 게임 시간 9개월 뒤에 진행됩니다.</p>';
 return intro+evaluation+'<div class="tv-career-timeline">'+(entries.length?entries.map(e=>'<article><small>'+esc(typeof day==='function'?day(e.week):'경력 기록')+' · '+esc(e.type||'')+'</small><h4>'+esc(e.title||'법관 경력의 한 장면')+'</h4><p>'+esc(e.body||'')+'</p></article>').join(''):'<p>앞으로의 판결과 인연이 여기에 쌓입니다.</p>')+'</div>';
}
window.VerdictDockPanel=()=>priority();
function priority(){
 if(S.ended||S.turn?.d?.out)return '';   // a retired judge is offered nothing (finale.js)
 const db=S.realtimeInbox,now=Date.now(),D=window.VerdictDocket,cap=D?.MAX_ACTIVE||5,active=openCases().length;
 const offers=(db?.offers||[]).filter(o=>o.status==='available'&&o.expires>now).sort((a,b)=>b.created-a.created);
 return '<section class="panel tv-inbox"><div class="row between"><h3>다음 사건 고르기</h3><small>맡은 사건 '+active+'/'+cap+'</small></div>'+
 (active>=cap?'<p class="muted small">자리가 꽉 찼어요. 맡은 사건부터 선고하세요.</p>':'<p class="muted small">둘 중 하나를 맡으면 나머지는 다른 재판부로 가요.</p>')+
 (offers.length?offers.sort((a,b)=>(b.special?1:0)-(a.special?1:0)).slice(0,3).map(o=>'<div class="tv-pair'+(o.special?' big':'')+'">'+(o.special?'<div class="tv-pair-head"><b>★ 큰 사건</b><span>당신에게 맡기고 싶대요</span></div>':o.linked?'<div class="tv-pair-head"><b>동료가 넘긴 사건</b></div>':'')+
  (o.options||[]).map((x,k)=>'<div class="tv-offer"><div><b>'+esc(x.title)+'</b><small>'+(x.tag&&x.tag!==x.title?esc(x.tag):x.kind==='criminal'?'형사':'민사·가사')+'</small>'+(x.logline?'<p class="small">'+esc(x.logline)+'</p>':'')+'</div><button class="btn primary mini" data-action="acceptDocket" data-slot="'+esc(o.slot)+'" data-opt="'+k+'" '+(active>=cap?'disabled':'')+'>맡기</button></div>').join('')+'</div>').join('')
 :'<p class="muted small">지금 고를 수 있는 사건이 없어요.</p>')+'</section>';
}
tabletInner=function(){
 if(ui.tabletTab==='rank')ui.tabletTab='career';
 if(ui.tabletTab==='notes')ui.tabletTab='news';
  if(ui.tabletTab==='social')ui.tabletTab='news';
 if(ui.tabletTab==='career')return careerChronicle();
 if(ui.tabletTab==='news')return '<h2>법조·사회 뉴스 · 최신순</h2><p class="muted small">언론사 이름은 실제지만 기사와 사건은 모두 지어낸 이야기예요.</p>'+(window.VerdictMedia?.newsFeed(70)||'');
 if(ui.tabletTab==='social')return '<h2>시민광장 · 여론</h2><p class="muted small">가상 이용자들의 의견입니다. 댓글 수나 여론은 증거가 아닙니다.</p>'+(window.VerdictMedia?.socialFeed(90)||'');
 if(ui.tabletTab==='settings')return '<h2>설정 · 기기 이전</h2><div class="t4-row">'+(window.VerdictJuice?.chip?.()||'')+'</div><p>진행은 자동 저장되고, 브라우저를 닫아도 같은 기기에서 이어할 수 있어요.</p><details><summary>고급 백업 / 다른 기기로 파일 옮기기</summary><div class="save-buttons"><button class="btn outline" data-action="export">파일로 백업</button><button class="btn outline" data-action="import">백업 파일 불러오기</button></div><input id="importFile" type="file" accept="application/json,.json"></details><p class="muted small">브라우저 데이터 삭제 또는 시크릿 모드에서는 저장이 사라질 수 있습니다. 로그인하면 다른 기기에서도 이어서 할 수 있습니다.</p>';
 return tabletBase();
};
tablet=function(){
 const visible=APP.filter(a=>a[0]!=='save');
 return heading('나의 태블릿','기록과 인물, 뉴스를 확인합니다.')+
 '<div class="tv-tablet-top"><span>THE VERDICT OS</span><span>자동 저장 켜짐</span></div>'+
 '<div class="tv-tablet-apps">'+visible.map(([id,icon,label])=>'<button class="tv-tablet-app'+(ui.tabletTab===id?' selected':'')+'" data-action="tablet" data-sub="'+id+'"><span>'+(TAB_ICON[id]||icon)+'</span><b>'+label+'</b></button>').join('')+
 '</div>'+
 '<div class="tv-save-status" id="verdict-save-status">자동 저장 중 · 브라우저를 닫아도 같은 기기에서 이어할 수 있어요.</div>'+
 '<section class="panel tv-tablet-body">'+tabletInner()+'</section>'+
 '<button class="tv-settings-link" data-action="tablet" data-sub="settings">⚙ 설정 · 기기 이전</button>';
};
shell=function(content){
 let out=baseShell(content);
 out=out.replace(/<div class="quick-top">[\s\S]*?<\/div>/,'');
 out=out.replace(/<span class="date-pill">[\s\S]*?<\/span>/,'<span class="date-pill">'+esc(S.turn&&!S.turn.pre&&window.VerdictRun?.on()?window.VerdictMonth.label(S.turn.m):clockData().gameDate)+'</span>');
 out=out.replace(/<div class="side-bottom">[\s\S]*?<\/div>/,
  '<div class="side-bottom">실시간 커리어 · 자동 저장</div>');
 return out;
};
clicker=function(e){
 const el=e.target.closest('[data-action]');
 if(el?.dataset.action==='newsPage'){
   const p=Number(el.dataset.page);
   if(Number.isSafeInteger(p)){window.VerdictMedia?.setNewsPage(p);render()}
   return;
 }
 if(el?.dataset.action==='saveHub'||el?.dataset.action==='snsHub'){
   ui.tabletTab=el.dataset.action==='saveHub'?'settings':'news';changeTab('tablet');return;
 }
 return priorClick(e);
};
function updateClocks(){
 const root=document.querySelector('.tv-clock');if(!root)return;
 const data=clockData();
 const now=root.querySelector('.tv-clock-local'),next=root.querySelector('.tv-clock-next');
 if(now)now.textContent=data.time;
 if(next)next.textContent=data.next;
}
setInterval(updateClocks,60000);
})();

;/* v10.0 compact media feed: no collapsed headlines; two-line preview and 10-item pages. */
(()=>{const css=document.createElement('style');css.textContent='.tv-media-card .tv-news-title,.tv-headline .tv-news-title{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;white-space:normal}.tv-media-card .tv-news-summary,.tv-headline .tv-news-summary{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;overflow:hidden;white-space:normal;margin:6px 0 0;line-height:1.5;font-weight:400}.tv-headline{display:block;text-align:left;width:100%}.tv-news-pagination{display:flex;justify-content:center;align-items:center;gap:14px;padding:16px 0}.tv-news-pagination span{font-size:13px;color:#617184}';document.head.appendChild(css)})();
