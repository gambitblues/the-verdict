/* v15.17 who a person can be (planner: "인물 npc의 나이 성별 직업들 고증 잘해주고 시간이 걸리더라도 제대로 만들자").
 * One place decides what age, schooling, sex and family fit a job, and what job fits somebody of whom a story only says "a neighbour".
 * Pure and deterministic: the same id gives the same person. Shares are drawn from Korean census anchors (docs/REAL_EVENTS.md '사람'),
 * smoothed by hand; they are likelihoods for made-up people, not statements about anybody. Tests: tests/people-facts.test.cjs */
(function(root){'use strict';
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return ((h^h>>>16)>>>0)/4294967296};
const draw=(L,u)=>{let s=L.reduce((n,x)=>n+x[1],0)*u;for(const x of L){s-=x[1];if(s<0)return x[0]}return L.at(-1)[0]};
const H='고졸',J='전문학사',B='학사',M='석사',D='박사';

/* ---- jobs a story names: [pattern, name shown ('' = the words themselves), youngest, oldest, schooling, field, share of women (null = even)] ---- */
const JOBS=[
 /* v18 the bench and the prosecution: missing here, a judge could be somebody with a school diploma */
 [/^(?:.*(?:부|부장|차장|담당|전직|현직|법원|검찰청) ?)?(?:판사|검사|부장판사|부장검사)$|검사장$|검찰총장|대법관|법원장$|재판연구원/,'법관',27,65,[B,M],'법학',.3],
 [/(은퇴|퇴직|전직).*(교사|공무원)/,'',60,84,[B,J],'',null],[/전 (기술 임원|스타트업)/,'',44,62,[B,M],'',.08],[/^은퇴|^퇴직|^전직|정년퇴직/,'',57,84,null,'',null],[/무직/,'',19,84,null,'',null],
 [/선정 ?위원/,'공공기관 간부',46,60,[M,B],'행정학',.3],[/맘카페/,'온라인 카페 운영자',30,47,[B,J],'',.97],[/^이웃 농부$/,'농부',50,78,[H],'',.35],[/인테리어 업체 사장|인쇄 외주/,'',38,66,[H,J],'',.08],[/준법감시인/,'회사 준법감시인',38,58,[B,M],'법학',.3],[/소음 측정/,'소음 측정 기사',29,60,[J,B],'환경공학',.1],
 [/치과위생사/,'치과위생사',22,55,[J,B],'보건',.98],
 [/법의관|부검/,'국과수 법의관',36,60,[M,D],'의학',.3],
 [/(의대|병원|법원 감정).*교수/,'대학병원 교수',40,64,[D],'의학',.3],
 [/치과의사/,'치과의사',28,68,[B,M],'의학',.3],
 [/수의사/,'수의사',26,66,[B,M],'수의학',.45],
 [/간호조무사/,'간호조무사',21,62,[H,J],'보건',.95],
 [/간호사/,'간호사',23,58,[B,J],'보건',.94],
 [/간병인|요양보호사/,'간병인',48,70,[H],'',.93],
 [/약사/,'약사',26,70,[B,M],'약학',.63],
 [/의사|전문의|주치의|병원장|병원 원장|의원 (실장|원장)|감정의|현장 의료진/,'',32,68,[M,D,B],'의학',.3],
 [/원무과장/,'병원 원무과장',40,59,[B,J],'경영',.45],
 [/원무과/,'병원 원무과 직원',23,50,[J,B],'경영',.75],
 [/응급구조/,'응급구조대원',23,56,[J,B],'보건',.2],
 [/상담실장/,'병원 상담실장',30,56,[J,B],'보건',.93],
 [/공증인|변호사(?! 사무실)/,'변호사',28,72,[B,M],'법학',.28],
 [/변호사 사무실/,'변호사 사무실 직원',24,58,[J,B],'법학',.75],
 [/회계사/,'회계사',26,66,[B,M],'회계학',.2],[/세무사/,'세무사',28,68,[B],'세무학',.18],
 [/노무/,'공인노무사',29,65,[B],'법학',.35],
 [/감정평가|감정인|감정관|감정 전문가|기술사|분석 전문가|환경 전문가|감정사|연구자|예보관/,'',36,64,[M,D,B],'공학',.2],
 [/박사과정|박사 과정/,'박사과정 대학원생',27,38,[M],'',.5],[/대학원|연구실 동료|조교/,'대학원생',24,33,[B],'',.5],
 [/성악 전공|대학교? ?[1-4]학년|공대 [1-4]학년|대학생|신입 부원|동아리|옆방 학생/,'',20,26,['대학 재학'],'',.5],
 [/교수/,'',40,64,[D],'',.28],
 [/교감|교장/,'',52,61,[B,M],'교육',.4],[/부장 교사/,'중학교 교사',40,60,[B,M],'교육',.65],[/담임|교사/,'',26,61,[B,M],'교육',.68],
 [/학원 사무/,'',23,58,[J,B],'',.75],[/학원 (강사|운영)/,'',28,62,[B],'교육',.55],
 [/사감|생활지도원/,'',35,62,[J,B],'교육',.5],
 [/사회복지사|상담원|아동 상담/,'',26,60,[B,M],'사회복지학',.75],[/시설장|시설 운영|단체 대표|복지단체/,'',44,66,[B,M],'사회복지학',.45],
 [/해양경찰.*지휘관/,'',42,58,[B],'해양경찰학',.02],[/해양경찰|구조대원/,'',26,54,[J,B],'해양경찰학',.06],
 [/소방 화재|산불 감식/,'',38,59,[B,M],'소방학',.06],[/소방/,'소방관',25,59,[J,B],'소방학',.08],
 [/포렌식/,'',29,52,[B,M],'컴퓨터공학',.25],[/검찰 수사관/,'검찰 수사관',32,59,[B],'법학',.2],
 [/경찰서 행정/,'경찰서 행정 직원',26,59,[B],'행정학',.6],[/경찰|형사/,'경찰관',26,59,[B],'경찰행정학',.1],
 [/가사조사관/,'가사조사관',32,59,[M,B],'심리학',.7],[/감독관/,'',32,59,[B],'행정학',.25],[/조사관|조사원/,'',34,60,[B,M],'',.35],
 [/9급/,'구청 9급 공무원',24,34,[B],'행정학',.5],[/(구청|시청|군청).*과장|환경과 팀장|안전과장/,'',52,59,[B],'행정학',.18],[/주무관|공무원|구청|시청|보건소|위생 담당/,'공무원',26,59,[B],'행정학',.48],
 [/역무원/,'역무원',26,60,[J,B],'',.2],
 [/은행|신협|증권|여신/,'',27,56,[B],'경제학',.45],[/보험사|보상 담당/,'보험사 직원',27,56,[B],'경영',.4],[/보험/,'',30,64,[H,J,B],'',.7],
 [/공인중개사/,'공인중개사',32,72,[H,J,B],'부동산학',.48],
 [/전무|상무|임원|대표이사|이사$/,'',50,66,[B,M],'경영',.08],
 [/분식집|국숫집|덮밥집|한복집|식당 사장|가게 주인|침구류|포차|노래방|상점|상인|철물점|자전거 가게/,'',34,70,[H,J],'',.5],
 [/건설사 대표|제조업체 대표|부품 ?회사 대표|배터리 회사|유통회사|공장 (사장|운영)|업체 대표|물류센터 운영사|개발 사업가|판매점 대표|드림테크 대표/,'',40,68,[J,B,M],'',.1],
 [/제작사 대표|스타트업|블록체인|양조장 공동 대표|토큰/,'',30,50,[B,M],'경영',.2],
 [/건물주|임대업|땅 주인|부지 소유자/,'',50,78,[H,B],'',.45],
 [/개인택시|택시 기사|목격 택시/,'택시 기사',42,69,[H],'',.02],[/타워크레인/,'타워크레인 기사',32,60,[H],'',.05],[/신호수/,'크레인 신호수',28,62,[H],'',.15],
 [/대리운전|택배 (기사|배송)|트럭|납품 .*기사|운전기사/,'',28,62,[H,J],'',.04],[/배달/,'배달 기사',21,55,[H],'',.05],
 [/정비|설비|수리|용접|배관|잠금장치|리프트|폐수/,'',27,62,[H,J],'기계',.03],[/철근|현장소장|시공|하청 반장|반장/,'',34,63,[H,J,B],'건축',.03],
 [/건축사|구조물 설계/,'건축사',34,68,[B,M],'건축학',.2],
 [/상하차|피킹|작업자|생산직|근로자|야간조|라인|절단기/,'',23,62,[H,J],'',.3],
 [/청소/,'청소 노동자',50,72,[H],'',.8],[/경비|건물 관리인|시설 관리|빌딩 관리|관리사무소|펜션|당직자/,'',46,71,[H],'',.12],
 [/농부|이장|농업인/,'',48,76,[H],'',.35],[/산림 감시원/,'산림 감시원',52,70,[H],'',.08],
 [/코치|지도자|트레이너|관장|주심/,'',27,56,[J,B],'체육학',.2],
 [/격투기|선수/,'',20,34,[H,'대학 재학',J],'체육학',.3],
 [/가수|배우|방송인|유튜버|채널|방송/,'',23,48,[H,J,B],'예체능',.5],
 [/디자이너|일러스트|영상 편집|복원가|번역가|작가|편집|촬영/,'',26,58,[J,B],'',.6],[/기자/,'',27,58,[B],'언론학',.35],
 [/연구원/,'',29,58,[M,D],'공학',.35],[/딜러|도매업|유통업|납품업|병원 영업/,'',32,64,[H,J,B],'',.12],[/공직·정책/,'공공기관 직원',30,59,[B],'행정학',.45],[/회계 관련/,'회계 담당 직원',27,58,[B,J],'회계학',.6],[/개발자|전산|정보보|보안|복구|시스템|기술자/,'',27,55,[B,J],'컴퓨터공학',.15],
 [/과장|부장|팀장|차장|책임자|국장|점장|소장|매니저|관리자/,'',36,58,[B,J],'',.25],
 [/신입|(?<!회)사원|대리$/,'',25,33,[B],'',.5],[/편의점 (점주|야간|점원)/,'',24,64,[H,J],'',.45],
 [/콜센터|고객센터|상담/,'',24,56,[H,J,B],'',.8],[/프런트|매장|판매점|점원|카페|주방/,'',22,58,[H,J],'',.55],
 [/활동가|시민단체/,'시민단체 활동가',28,62,[B],'사회학',.5],
 [/직원|담당|직장인|스태프|서비스업|회사원|사무|경리|디자인|광고|홍보/,'',25,57,[B,J],'',.45]
].map(([re,name,lo,hi,deg,field,f])=>({re,name,lo,hi,deg,field,f}));
/* words that say how somebody is tied to the case, not what they do for a living */
const TIE=/이웃|주민|손님|회원|승객|행인|목격자|목격 상인|임차인|세입자|구매자|배우자|형제|자녀|(?<!공)동생(?!활)|둘째|할머니|할아버지|친척|친구|(?<!냉)동창|동기|동행|일행|지인|주선자|투자자|투자 참여|거래 참여|수집가|발견한 사람|받은 사람|피해자|채권자|의뢰인|운전자|동승자|학부모|봉사자|후원|당사자 업무|동문회|상대방|혐의자|시청자|열람자|신고자|신고 학생|순위가 올라간|매수 희망|입소자|퇴사자|부하 직원|휴면 고객|녹음을 맡|사회자|통화를 받은|커뮤니티 운영자|맘카페|선정 ?위원|입건/;
/* what they do say about a living even so: "같이 탄 승객 (도서관 사서)" */
const HINT=[[/도서관 사서/,'도서관 사서',26,59,[B],'문헌정보학',.8],[/대학생/,'대학생',20,25,['대학 재학'],'',.5],[/철근공/,'철근공',28,62,[H],'',.02]].map(([re,name,lo,hi,deg,field,f])=>({re,name,lo,hi,deg,field,f}));
const jobRule=text=>{const s=String(text||'');const h=HINT.find(r=>r.re.test(s));if(h&&TIE.test(s))return h;if(/청소년|1[0-8]세/.test(s)&&!/성인/.test(s))return {re:/./,name:'고등학생',lo:17,hi:17,deg:['고교 재학'],field:'',f:.5,minor:true};
 const bare=s.replace(/\([^)]*\)/g,' ');if(/(^|\s)전 (?!기술 임원|스타트업)/.test(bare))return null;if(TIE.test(bare)&&!/주치의|담임|상담원|맘카페|선정 ?위원|코치|농부|인쇄|준법|측정|인테리어 업체|기사(?!의)|교사|직원|건설사|업체|합병/.test(bare.replace(/택시 기사의|\S+의 친구/g,'')))return null;return JOBS.find(r=>r.re.test(bare))||JOBS.find(r=>r.re.test(s))||null};
const clean=s=>String(s||'').replace(/\([^)]*\)/g,' ').replace(/^(같은|다른|그날( 밤)?|당시|현장에 있던|두 번째|첫 번째|사건을 맡은|살아남은|숨진 \S+의|{[AB]}의|피해자의|피고인의|피고의|원고의?|아이의|아버지의|경쟁사|경쟁|치료한|출동|본사|야간|입양 당시|더봄병원|라임치과|온메디팜|한울신협|어반빌딩|오로라체인|코드리프)\s+/,'').replace(/, .*$/,'').replace(/ \d+년(차)?$/,'').replace(/^\d+번 신청 /,'').replace(/^법원이 정한 /,'').replace(/ '[^']+'/,'').replace(/\s+/g,' ').trim();

/* short words that only make sense inside the case → what it says on their card */
const LABEL=[[/^거래처 운영자$/,'인쇄소 사장'],[/^대표$/,'회사 대표'],[/^담당 주무관$/,'공무원'],[/^팀장$|^실적 회의|^팀 대리$/,'회사원'],[/^신호 제어/,'신호 제어실 직원'],[/^편집국 책임자$/,'신문사 편집국장'],[/^편집 담당자?$/,'편집자'],[/^(조|라인|옆 라인) 작업자$|^야간조 동료$/,'공장 작업자'],[/동아리|신입 부원|옆방 학생/,'대학생'],[/^주치의$|^현장 의료진$|감정의$/,'의사'],[/^채널 편집자$/,'영상 편집자'],[/선수의 코치$/,'운동부 코치'],[/동료 선수$/,'운동선수'],[/주심$/,'대회 심판'],[/^관리 직원$/,'건물 관리인'],[/^주점 사장$/,'포차 사장'],[/^심사위원 교수$/,'대학교수'],[/^담임 ?교사$/,'초등학교 교사'],[/^(전산 관리자|전산 복구 담당)$/,'전산 담당 직원'],[/^상인$|^입구 쪽 상인$/,'시장 상인'],[/^(회계|통신) 담당자?$|^회계 담당 직원$/,'회사원'],[/^책임자$/,'회사 부장'],[/^직장인$/,'회사원']];
const cardJob=(text,r=jobRule(text))=>{if(!r)return '';if(r.name)return r.name;const c=clean(text);return LABEL.find(l=>l[0].test(c))?.[1]||c};
/* ---- somebody of whom the story only says "a neighbour": [job, youngest, oldest, weight for women, for men, schooling (null = by generation), first year] ---- */
const LIVING=[['회사원',25,56,20,26,null],['공무원',26,59,5,5,[B]],['교사',26,61,5,2,[B]],['간호사',23,56,4,.3,[B,J]],['공장 직원',22,60,5,10,[H,J]],['건설 현장 기술자',28,63,.3,7,[H,J]],['택배 기사',26,58,.2,4,[H]],
 ['버스 기사',34,62,.1,3,[H]],['식당 주인',36,68,5,4,[H,J]],['식당 직원',35,66,6,1.5,[H]],['미용사',22,62,4,.6,[H,J]],['카페 주인',28,56,2.5,1.5,[J,B]],['편의점 점주',38,66,2,2.5,[H,J]],['마트 계산원',36,60,4,.3,[H]],
 ['학원 강사',26,55,3.5,2,[B]],['어린이집 교사',23,56,4,.05,[J,B]],['요양보호사',46,66,5,.3,[H]],['은행원',26,55,2,2,[B]],['보험 설계사',32,62,3.5,1.5,[H,J]],['개발자',25,52,1,4.5,[B]],['디자이너',25,48,2.5,1,[J,B]],['중장비 기사',32,63,.05,2.5,[H]],
 ['공인중개사',35,70,2,2,[H,B]],['농업',48,82,2,3,[H]],['아파트 경비원',58,72,.05,8,[H]],['청소 노동자',54,72,7,1,[H]],['주부',30,82,16,.3,null],['프리랜서',26,56,2,2,null],['취업 준비생',23,30,8,8,[B,J]],['대학생',20,25,22,20,['대학 재학']],['은퇴',60,999,16,30,null],['배달 기사',21,50,.2,3,[H],2016],['영상 편집자',23,40,1.5,1.5,[J,B],2015]];
const livingFor=(id,{age,female,year=2012,married=true})=>draw(LIVING.filter(j=>age>=j[1]&&age<=j[2]&&year>=(j[6]||0)&&(j[0]!=='주부'||married)).map(j=>[j[0],(female?j[3]:j[4])*(j[0]==='은퇴'?Math.min(4,.3+(age-60)*.16):1)]).concat(age<20?[['고등학생',1]]:age<60?[['무직',1.2]]:[]),hash(id,'living'));

/* ---- schooling by generation (20세 이상 2010: 대학 경험 43%, 고교 33%, 중학교 9%, 초등 11%) ---- */
const SCHOOL=[[1940,[['초졸',62],['중졸',18],[H,13],[J,1],[B,5.5],[M,.4],[D,.1]]],[1950,[['초졸',38],['중졸',22],[H,26],[J,2],[B,10],[M,1.6],[D,.4]]],[1960,[['초졸',12],['중졸',18],[H,45],[J,6],[B,16],[M,2.4],[D,.6]]],
 [1970,[['중졸',5],[H,48],[J,12],[B,29],[M,5],[D,1]]],[1980,[[H,33],[J,23],[B,36.5],[M,6.3],[D,1.2]]],[2100,[[H,22],[J,23],[B,47],[M,7],[D,1]]]];
const RANK=['초졸','중졸','고교 재학',H,'대학 재학',J,B,M,D],least={[J]:21,[B]:23,[M]:26,[D]:30};
function degreeFor(id,{age,born,job}){const r=job&&jobRule(job)||null,own=LIVING.find(j=>j[0]===job)?.[5]||r?.deg;let d;
 if(age<19)return '고교 재학';if(own)d=r?.f!==undefined&&own.length>1?own[Math.floor(hash(id,'deg')**1.6*own.length)]:own[Math.floor(hash(id,'deg')*own.length)];else d=draw((SCHOOL.find(s=>born<s[0])||SCHOOL.at(-1))[1],hash(id,'deg'));
 if(least[d]&&age<least[d])d=age<=25?'대학 재학':d===D?M:B;return d}

/* ---- family: never married by age and birth year, then divorced and widowed ---- */
const line=(P,x)=>{if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0]){const [a,b]=[P[i-1],P[i]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return P.at(-1)[1]};
const SINGLE={m:[[20,1],[24,.99],[27,.88],[32,.5],[37,.27],[42,.14],[49,.075],[59,.03],[70,.01]],f:[[20,.995],[24,.95],[27,.7],[32,.29],[37,.13],[42,.062],[49,.035],[59,.018],[70,.01]]};
/* each decade marries later: 30~34세 미혼 38.7%(2010) → 56.3%(2020); 40대 미혼 남 23.6%·여 11.9%(2020) */
const singleP=(age,female,year)=>{const p=line(SINGLE[female?'f':'m'],age),k=Math.max(-1,Math.min(2.6,(year-2010)/10));return Math.max(0,Math.min(1,age<50?1-(1-p)*Math.pow(age<30?.62:age<40?.75:.885,k):p+(age<62?.045*Math.max(0,k):.02*Math.max(0,k))))*(female&&age>=40&&age<50?.85:1)};
const DIV=[[25,.004],[32,.02],[40,.055],[50,.1],[60,.095],[72,.045],[90,.02]],WID={m:[[36,0],[45,.003],[60,.02],[70,.07],[80,.2],[90,.4]],f:[[34,0],[40,.004],[50,.025],[60,.1],[70,.33],[80,.66],[90,.88]]};
const maritalFor=(id,{age,female,year})=>{if(age<20)return '미혼';const u=hash(id,'mar'),s=singleP(age,female,year),d=(1-s)*line(DIV,age),w=(1-s)*line(WID[female?'f':'m'],age);return u<s?'미혼':u<s+d?'이혼':u<s+d+w?'사별':'기혼'};
const kidsFor=(id,{age,born,marital})=>{if(marital==='미혼'||age<25)return 0;const u=hash(id,'kids'),L=born<1945?[[2,1],[3,3],[4,3],[5,1]]:born<1956?[[1,1],[2,5],[3,3],[0,.3]]:born<1975?[[0,.8],[1,2.4],[2,6],[3,1]]:born<1985?[[0,2],[1,4],[2,4],[3,.4]]:[[0,4.5],[1,4],[2,1.8]];const n=draw(L,u);return Math.min(n,age<29?1:age<33?2:9)};
const womanP=job=>{const r=jobRule(job);if(r?.f!=null)return r.f;const j=LIVING.find(x=>x[0]===job);return j?j[3]/(j[3]+j[4]):.5};

/* the job as it stands at an age: nobody hauls boxes at eighty */
const LAST=[[/판사|검사|변호사|건물주|임대업|농부|농업|이장|수집가|작가|화가|은퇴|퇴직|무직|주부|학생|대표|사장|회장|전직|투병/,99],[/의사|약사|한의|원장/,75],[/경찰|소방|형사|해양경찰|구조대/,60],[/공무원|주무관|교사|교감|감독관|조사관|수사관|예보관/,62],[/교수|연구|감정|법의관/,65],[/택시|경비|청소|간병|요양|식당|가게|중개|설계사|상인|주인|점주/,72]];
const lastAge=job=>(LAST.find(x=>x[0].test(job))||[0,63])[1];
const retired=job=>{const j=clean(job);return /교사|교감|교장/.test(j)?'은퇴한 교사':/경찰|형사/.test(j)?'퇴직 경찰관':/소방|구조/.test(j)?'퇴직 소방관':/공무원|주무관|감독관/.test(j)?'퇴직 공무원':/교수/.test(j)?'명예교수':/의사|전문의/.test(j)?'은퇴한 의사':'은퇴'};

/* ---- the people the judge comes to know: what they are at the age they are ([from age, words]) ---- */
const CAST={haneul:[[0,'룸메이트, 한겨레 수습기자'],[29,'룸메이트, 한겨레 기자'],[46,'한겨레 부장'],[60,'은퇴한 기자']],sechan:[[0,'신임 형사'],[31,'강력계 형사'],[44,'강력팀장'],[54,'형사과장'],[60,'퇴직한 형사']],
 narae:[[0,'국과수 분석관'],[45,'포렌식 센터장'],[60,'은퇴한 분석관']],eunyul:[[0,'그룹 막내, 신입 사원'],[31,'그룹 전략실 상무'],[38,'기업 총수']],jinsol:[[0,'보호소 사회복지사'],[36,'보호소 소장'],[65,'은퇴한 사회복지사']],
 sori:[[0,'새내기 인권 변호사'],[32,'인권 변호사']],danbi:[[0,'무명 배우'],[33,'배우']],oh:[[0,'학생식당 조리장'],[61,'은퇴한 조리장']],seongu:[[0,'건설회사 과장'],[42,'건설회사 부장'],[49,'건설회사 이사'],[63,'은퇴한 건설회사 이사']],
 jeongu:[[0,'산악구조대원'],[46,'산악구조대장'],[60,'퇴직한 구조대원']],munjeong:[[0,'같은 층 부장판사'],[56,'고등법원 부장판사'],[65,'정년퇴직한 판사']],sangwoo:[[0,'밥 사 주는 선배 판사'],[43,'부장판사가 된 선배'],[65,'정년퇴직한 선배']],
 chaewon:[[0,'임용 동기 판사'],[43,'부장판사가 된 동기']],eunbyeol:[[0,'후배 판사'],[43,'부장판사가 된 후배']],gicheol:[[0,'보험회사 직원'],[60,'보험회사에 다녔던 사람']],yunseul:[[0,'초등학교 선생님'],[55,'초등학교 교감'],[62,'은퇴한 선생님']],
 boram:[[0,'KBS 기자'],[50,'KBS 보도국 부장'],[60,'은퇴한 기자']],jihye:[[0,'구청 공무원'],[50,'구청 과장'],[60,'퇴직한 공무원']],minho:[[0,'버스 기사'],[63,'정년퇴직한 버스 기사']],gyutae:[[0,'유도관 관장'],[70,'유도관 원로 관장']],manseok:[[0,'국밥집 사장'],[75,'국밥집을 물려준 사장']],
 seou:[[0,'미술관 학예사'],[45,'미술관 학예실장'],[62,'은퇴한 학예사']],noeul:[[0,'CBS 라디오 피디'],[60,'은퇴한 피디']],jian:[[0,'펀드매니저'],[55,'투자회사 고문']],yeoreum:[[0,'서울아산병원 전공의'],[31,'서울아산병원 응급의학과 의사']],ideun:[[0,'소방관'],[46,'소방서 팀장'],[60,'퇴직한 소방관']]};
/* years older (+) or younger than the judge, who is born in 1986. Friends of school days are never more than four apart; whom one meets later may be any age */
const GAP={duchan:0,haerin:0,junseo:0,yuri:0,taeung:0,daeun:0,gipyo:0,saebom:0,seoha:0,jaeha:0,haneul:0,sechan:1,narae:0,eunyul:0,jinsol:2,dohyeong:4,sori:1,danbi:-1,oh:31,gyuri:0,seongu:9,myeongsik:28,sera:10,jeongu:7,eunju:12,dusik:44,munjeong:16,sangwoo:8,chaewon:0,eunbyeol:-2,eunchan:0,gicheol:2,taeo:3,yunseul:14,dogyeom:13,boram:11,manseok:22,jihye:12,hyungu:1,sunja:38,minho:15,gyutae:9,bokhee:19,taesik:11,jongho:18,youngsuk:16,seou:1,noeul:0,haram:2,jian:3,garam:-1,sion:2,daon:0,yeoreum:0,doyun:0,ideun:1};
/* month 0 is March 2012, when the judge is 26 */
const ageAt=(id,m)=>GAP[id]==null?null:26+GAP[id]+Math.floor(m/12);
/* nobody lives for ever: the month an old friend is no longer there */
const lastMonth=(id,seed)=>GAP[id]>=20?Math.round((85+hash(seed,'bye',id)*9-26-GAP[id])*12):Infinity;
const castJob=(id,age,base)=>{const L=CAST[id];if(!L||!Number.isFinite(age))return base;let r=L[0][1];for(const [a,w] of L)if(age>=a)r=w;return r};

const api={hash,JOBS,TIE,LIVING,SCHOOL,RANK,CAST,jobRule,clean,cardJob,livingFor,degreeFor,singleP,maritalFor,kidsFor,womanP,lastAge,retired,castJob,GAP,ageAt,lastMonth};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
/* put a real person right: schooling, family and card job as they must be at this age. What the story fixed stays fixed (p.pin) */
const EDUTEXT={초졸:'초등학교 졸업',중졸:'중학교 졸업','고교 재학':'고등학교 재학',고졸:'고등학교 졸업','대학 재학':'대학 재학',전문학사:'전문대 졸업',학사:'대학 졸업',석사:'대학원 졸업(석사)',박사:'대학원 졸업(박사)'};
function fit(p,year,{job,married,kids}={}){if(!p?.bornYear)return p;const age=year-p.bornYear,female=/여/.test(p.gender||''),id=p.factKey??=`${p.name}:${p.bornYear}`,pin=p.pin??={};
 if(p.gender==='남'||p.gender==='여')p.gender+='성';
 if(job){p.career=job;const h=p.jobHistory;if(h?.length)h[h.length-1].job=job}
 if(!pin.deg)p.degree=degreeFor(id,{age,born:p.bornYear,job:p.career});if(EDUTEXT[p.degree])p.education=EDUTEXT[p.degree];
 const r=jobRule(p.career);if(/졸$|고교/.test(p.degree))p.educationField='';else if(r?.field)p.educationField=r.field;
 if(!p.familyGraphVersion&&!p.life){if(married){p.maritalStatus='기혼';pin.mar=1}if(!pin.mar)p.maritalStatus=age<27&&/대학생|학년|고등학생/.test(p.career)?'미혼':maritalFor(id,{age,female,year});if(pin.kids&&p.children>0&&p.maritalStatus==='미혼')p.maritalStatus='기혼';if(!pin.kids)p.children=Math.max(kids||0,kidsFor(id,{age,born:p.bornYear,marital:p.maritalStatus}))}
 return p}
root.VerdictFacts={...api,fit};
})(typeof window!=='undefined'?window:globalThis);
