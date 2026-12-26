/* THE VERDICT v15.1 — where a life in law ends up (planner, 2026-12-27: "인생이 어떻게 풀릴지 선택한 확률에 의해 … 대통령부터
 * 지방 판사까지 … 그 비율을 가져와서, 어디서든 선택한 인생이나 주변의 유혹 하나가 영향을 미치는 거지").
 *  SEATS    how many people really sit there (sources in docs/LEGAL_POPULATION.md)
 *  odds     every rung is a chance made of what was done; the reasons are always shown
 *  TEMPT    somebody wants something. A yes may lie in the ground for years (SEED) and come up at the worst time
 *  outside  leaving the bench is another life: law firm · law school · politics, a turn a year
 * Pure rules first (tests/destiny.test.cjs). Saved in S.turn.d = {seed,rank,since,y,seeds,marks,done,at,q,peak,out,seen}. */
(root=>{
'use strict';
/* top to bottom. n: seats (or people so far) */
const SEATS=[['pres','대통령',4,'법조인 출신, 지금까지'],['chief','대법원장',1,''],['supreme','대법관',12,''],['member','국회의원',61,'법조인 출신'],['head','법원장',37,'어림수'],['judge','판사',3122,'부장판사·고법판사 포함'],['pros','검사',2124,''],['law','변호사',37368,''],['etc','법무사·법학 교수',9128,'']];
const TOTAL=51742;
/* rungs. need: years on the rung below. base: the chance before anything is counted. w: how much a reason weighs there. top: never surer than this */
const BENCH=[{n:'지방법원 판사',s:'judge'},{n:'지방법원 부장판사',s:'judge',need:12,base:40,w:1,top:90},{n:'고등법원 판사',s:'judge',need:4,base:8,w:.5,top:42},{n:'법원장',s:'head',need:5,base:0,w:.36,top:19},{n:'대법관',s:'supreme',need:3,base:-2,w:.28,top:11,hear:1},{n:'대법원장',s:'chief',need:3,base:-1,w:.25,top:10,hear:1}];
const OUT={law:[{n:'로펌 변호사',s:'law'},{n:'파트너 변호사',s:'law',need:2,base:22,w:.9,top:80},{n:'대표변호사',s:'law',need:4,base:4,w:.45,top:30}],
 prof:[{n:'로스쿨 교수',s:'etc'},{n:'로스쿨 원장',s:'etc',need:4,base:12,w:.6,top:50}],
 pol:[{n:'정치 신인',s:'law'},{n:'국회의원',s:'member',need:0,base:14,w:.75,top:62,vote:4},{n:'법무부 장관',s:'member',need:1,base:2,w:.3,top:16,hear:1},{n:'대통령 후보',s:'member',need:0,base:5,w:.5,top:36,vote:5},{n:'대통령',s:'pres',need:0,base:12,w:.5,top:46,vote:5}]};
const GOALS=[['r1','부장판사'],['r2','고등법원 판사'],['r3','법원장'],['r4','대법관'],['r5','대법원장'],['l2','로펌 대표'],['p1','국회의원'],['p2','장관'],['p4','대통령'],['fall','징계나 수사']];
const LEAVE=.026;      // 571 judges left in seven and a half years: about 80 of 3,100 a year
const general=y=>y>=2012&&(y-2012)%4===0,presidential=y=>[2012,2017,2022,2025].includes(y)||y>=2030&&(y-2030)%5===0;
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const track=d=>d.out?OUT[d.out.k]:BENCH,rungOf=d=>d.out?d.out.r:d.rank,postOf=d=>track(d)[rungOf(d)].n;

/* what lies in the ground. w: 0 a kindness · 1 talk · 2 a warning · 3 discipline · 4 an investigation. p: chance a year */
const SEED={
 report:{n:'대학 때 대신 써 준 리포트',w:1,p:.02,b:'‘판사님이 써 준 리포트, 아직 갖고 있습니다.’ 익명 글이 동창 게시판에 올라왔습니다. 문장 습관이 지금 판결문과 똑같습니다.'},
 paper:{n:'미리 본 시험지',w:2,p:.02,b:'그해 시험지를 빼돌린 조교가 다른 일로 붙잡혔습니다. 명단에 이름이 여섯 개 있었습니다. 넷째 줄이 나였습니다.'},
 camp:{n:'선거 캠프에서 받은 봉투',w:2,p:.025,b:'그때 후보의 회계 장부가 공개됐습니다. ‘학생 아르바이트, 현금’ 옆에 내 이름이 연필로 적혀 있습니다.'},
 hide:{n:'상대편에 알리지 않은 자료',w:3,p:.03,b:'변호사 시절 진 쪽이 재심을 청구했습니다. 그때 내 서류함에 있던 자료 한 장이 이유였습니다.'},
 glass:{n:'윗사람에게 간 비싼 술',w:2,p:.04,b:'그 방 책장에 있던 빈 병이 감사 사진에 찍혔습니다. 병마다 누가 가져왔는지 적은 쪽지가 붙어 있었습니다. 내 이름은 위에서 둘째 칸이었습니다.'},
 golf:{n:'골프장 단체 사진',w:2,p:.05,b:'사진 한 장이 기사에 실렸습니다. 다섯 명 가운데 한 명은 어제 구속된 건설사 회장이고, 그 옆에서 웃는 사람이 나입니다.'},
 box:{n:'과일 상자 밑 봉투',w:4,p:.045,b:'심부름한 운전기사가 입을 열었습니다. 날짜, 시간, 아파트 동 호수까지 맞습니다. 아침 일곱 시에 초인종이 울렸습니다.'},
 call:{n:'선배에게 알려 준 재판 일정',w:3,p:.04,b:'통화 녹음이 나왔습니다. “다음 주에 결론 날 겁니다.” 내 목소리입니다.'},
 drive:{n:'술 마시고 잡은 운전대',w:3,p:.06,b:'그날 접촉 사고를 덮어 준 가게 주인이 이번에는 다른 일로 화가 났습니다. 주차장 영상을 방송국에 보냈습니다.'},
 post:{n:'익명 계정',w:1,p:.06,b:'익명 계정의 주인이 밝혀졌습니다. ‘요즘 검사들 수준’이라고 쓴 사람이 현직 판사였다고요. 댓글이 4천 개입니다.'},
 job:{n:'조카의 취직',w:2,p:.035,b:'회사 채용 비리 재판에서 표 한 장이 나왔습니다. ‘판사 조카, 면접 점수 조정.’ 부탁한 적은 없습니다. 말린 적도 없습니다.'},
 land:{n:'개발되기 전에 산 땅',w:3,p:.035,b:'신도시 땅 주인 명단이 공개됐습니다. 발표 두 달 전에 산 사람이 열아홉 명. 가족 이름으로 된 필지가 하나 있습니다.'},
 fee:{n:'한 번에 천만 원짜리 강연',w:2,p:.045,b:'강연을 연 회사가 재판에 넘어갔습니다. 배당된 재판부가 내 옆방입니다. 기자가 강연료를 묻습니다.'},
 stake:{n:'친구 회사에서 싸게 산 지분',w:3,p:.045,b:'상장 직전 지분을 나눠 준 명단이 나왔습니다. 스물두 명. 판사는 한 명입니다. 은율이가 전화로 말했습니다. “미안. 내가 욕심냈어.”'},
 note:{n:'베껴 쓴 논문 두 쪽',w:2,p:.03,b:'대학원생이 표 두 개를 나란히 놓고 글을 올렸습니다. 왼쪽이 다른 사람 논문, 오른쪽이 내 것입니다. 오타까지 같습니다.'},
 favor:{n:'미뤄 준 재판 하나',w:3,p:.035,b:'미뤄 준 석 달 동안 피해 회사가 문을 닫았습니다. 직원 서른 명이 법원 앞에 섰습니다. 현수막에 내 이름이 있습니다.'},
 donor:{n:'이름 없는 후원금',w:4,p:.06,b:'쪼개서 들어온 후원금 스물한 건의 계좌가 한 회사로 이어졌습니다. 보좌관이 먼저 불려 갔습니다.'},
 promise:{n:'선거 때 한 약속',w:1,p:.2,b:'‘다리를 놓겠다’고 한 동네에서 버스 두 대가 올라왔습니다. 다리는 아직 없습니다.'},
 aide:{n:'눈감아 준 비서관',w:4,p:.12,b:'비서관이 체포됐습니다. 수첩 첫 장에 ‘보고드림’이라고 적혀 있습니다. 보고받은 게 맞습니다.'},
 kind1:{n:'돌려보낸 상자',w:0,p:.12,b:'8년 전 상자를 돌려받은 회사에서 일하던 사람이 편지를 보냈습니다. ‘저는 그날 처음으로 우리 회장님이 지는 걸 봤습니다.’ 신문이 그 편지를 실었습니다.'},
 kind2:{n:'밤새 봐준 후배',w:0,p:.12,b:'그때 울던 후배가 인사 담당이 됐습니다. 추천서 마지막 줄에 이렇게 썼습니다. ‘제가 아는 가장 늦게 퇴근한 사람.’'},
 kind3:{n:'먼저 밝힌 실수',w:0,p:.12,b:'내가 먼저 잘못을 밝힌 일이 신임 판사 교육 교재에 실렸습니다. 이름은 가렸는데 다들 압니다.'},
 kind4:{n:'끊은 전화',w:0,p:.1,b:'재판 청탁 수사에서 통화 목록이 공개됐습니다. 다른 판사들은 십 분씩, 나는 9초였습니다. 9초가 별명이 됐습니다.'}
};
/* somebody at the door. s: 'judge' bench · 'law' · 'prof' · 'pol' · 'pres' · 'any' (outside). if: who may meet it
 * option: [label, what happened, effects, {seed, go, mark}] */
const TEMPT=[
 {id:'golf',s:'judge',who:['최 변호사','고등학교 선배','l-m1'],title:'일요일 아침 여섯 시',t:'선배가 골프채를 이미 트렁크에 실었습니다. “사건 얘기 안 해. 그냥 사람 좋은 회장님이 한 분 오셔.”',
  a:[['간다','아무도 사건 얘기를 하지 않았습니다. 회장님은 내 이름을 세 번 불렀습니다. 마지막에 다 같이 사진을 찍었습니다.',{fame:8,stress:-8},{seed:'golf'}],['집에서 늦잠을 잔다','선배가 월요일에 말했습니다. “네가 안 와서 네 명이 못 채웠잖아.” 그 뒤로 부르지 않습니다.',{stress:-6,fame:-2}],
     ['돈을 내고 치겠다고 한다','그린피를 내 카드로 긁었습니다. 회장님이 웃었습니다. “까다로운 양반이네.” 그 뒤로 전화가 오지 않았습니다. 사진은 찍지 않았습니다.',{law:2,stress:-3,body:1}]]},
 {id:'box',s:'judge',who:['택배 상자','보낸 사람 없음','img:evidence-box'],title:'주문한 적 없는 상자',t:'현관에 배 상자가 있습니다. 묵직합니다. 맨 밑 칸 종이가 살짝 들려 있습니다. 봉투 모서리가 보입니다. 경비원이 말합니다. “어제 밤에 어떤 분이 두고 가셨어요.”',
  a:[['법원에 신고한다','감사관이 와서 사진을 찍었습니다. 5천만 원이었습니다. 이튿날 복도에서 다들 나를 조금 오래 봤습니다.',{fame:4,stress:6,law:2},{seed:'kind1'}],['배만 꺼내고 상자를 돌려보낸다','배는 달았습니다. 봉투를 봤다는 말은 아무에게도 하지 않았습니다.',{stress:8}],['봉투를 서랍에 넣는다','세지는 않았습니다. 서랍을 닫는 소리가 컸습니다. 그달에 집 대출이 끝났습니다.',{stress:14,body:2},{seed:'box'}]]},
 {id:'call',s:'judge',who:['정 부장','모셨던 부장판사, 지금은 변호사','m3-2'],title:'부재중 전화 네 통',t:'첫 부장님입니다. 결혼식 때 축의금 봉투를 직접 받아 준 분입니다. “그 사건 말이야. 결론은 안 물어볼게. 언제쯤 나는지만 알려 주게.”',
  a:[['다음 주라고 말한다','“고맙네. 역시 자네야.” 전화를 끊고 달력을 봤습니다. 그 사건 당사자가 그날 주식을 팔았다는 건 나중에 알았습니다.',{fame:4,stress:8},{seed:'call'}],['죄송하다고 하고 끊는다','9초 걸렸습니다. 그분 회갑 잔치에 초대받지 못했습니다.',{law:3,stress:5},{seed:'kind4'}],
     ['법원 안내 번호를 알려 드린다','“기일은 누구나 볼 수 있습니다, 부장님.” 전화기 너머에서 헛기침이 났습니다. 명절에 과일이 안 왔습니다.',{law:3,stress:4}]]},
 {id:'drive',s:'judge',who:['회식이 끝난 주차장','새벽 한 시','img:evidence-cctv'],title:'맥주 두 잔',t:'집까지 6분입니다. 대리기사는 40분 걸린답니다. 배석이 말합니다. “판사님, 두 잔이면 괜찮지 않아요?” 열쇠가 손에 있습니다.',
  a:[['40분을 기다린다','배석과 편의점 앞에서 컵라면을 먹었습니다. 대리기사는 로스쿨 휴학생이었습니다.',{heart:3,stress:-3}],['시동을 건다','6분이 걸렸습니다. 주차하다 옆 가게 화분을 하나 깼습니다. 다음 날 화분값을 두 배로 줬습니다.',{stress:9},{seed:'drive'}],['걸어간다','50분 걸렸습니다. 내가 유죄를 준 음주운전 사건들이 하나씩 떠올랐습니다.',{body:3,insight:2}]]},
 {id:'post',s:'judge',who:['익명 게시판','팔로워 2,300명','img:evidence-phone'],title:'아무도 모르는 계정',t:'잠이 안 와서 만든 계정이 커졌습니다. ‘오늘도 거짓말을 여섯 개 들었다.’ 좋아요가 2천 개입니다. 오늘 법정에서 본 검사 얘기가 손끝에 걸려 있습니다.',
  a:[['쓴다','‘요즘 검사들 수준.’ 30분 만에 9천 명이 봤습니다. 속이 시원했습니다.',{stress:-14,fame:2},{seed:'post'}],['계정을 지운다','지우기 전에 처음 글을 읽었습니다. ‘아무라도 들어 줬으면.’',{stress:-4,heart:3}],
     ['남 얘기 말고 내 얘기를 쓴다','‘오늘은 내가 하나 했다. 안 피곤하다고.’ 좋아요가 열두 개 달렸습니다. 그 정도가 좋았습니다.',{heart:3,stress:-5}]]},
 {id:'job',s:'judge',who:['가족 단톡방','조카 스물여섯 살','f2-8'],title:'조카가 붙었답니다',t:'조카가 큰 회사에 붙었습니다. 다들 떨어진 해입니다. 가족 단톡방이 축하로 가득한데, 그 회사 이름이 내 사건 목록에 있습니다.',
  a:[['사건을 다른 재판부로 보낸다','이유를 적는 칸에 ‘조카’라고 썼습니다. 가족들은 왜 그렇게까지 하느냐고 했습니다.',{law:4,stress:4},{seed:'kind3'}],['아무 말도 하지 않는다','축하 이모티콘을 눌렀습니다. 사건은 그대로 맡았습니다.',{stress:9},{seed:'job'}],
     ['조카에게 직접 물어본다','“이모부 이름 쓴 적 없어요. 아, 삼촌.” 허둥대는 걸 보니 정말 모르는 얼굴이었습니다. 그래도 법원에 관계를 적어 냈습니다.',{heart:3,law:3,stress:3}]]},
 {id:'land',s:'judge',if:x=>x.y>=2,who:['동창 모임','부동산을 하는 친구','m2-6'],title:'지도 한 장',t:'동창이 식탁 위에 지도를 폅니다. 빨간 동그라미가 있습니다. “두 달 뒤에 발표 나. 우리 중에 네가 제일 고생했잖아.”',
  a:[['가족 이름으로 조금 산다','두 달 뒤 발표가 났습니다. 세 배가 됐습니다. 동창 모임에서는 아무도 그 얘기를 꺼내지 않았습니다.',{stress:4,fame:2},{seed:'land'}],['지도를 접어 준다','“융통성 없기는.” 친구가 웃었습니다. 밥값은 내가 냈습니다.',{law:2,stress:-2}],
     ['그 자리에서 일어난다','외투를 챙기는데 동창이 말했습니다. “농담이야, 농담.” 지도를 접는 손이 농담 같지 않았습니다.',{insight:3,stress:3}]]},
 {id:'fee',s:'judge',if:x=>x.fame>=25,who:['기업 연수원','강연 한 시간','img:tile-financial'],title:'한 시간에 천만 원',t:'회사 임원들 앞에서 한 시간만 얘기해 달랍니다. 봉투에는 천만 원이 적혀 있습니다. 제목은 ‘판사가 보는 세상’, 아무거나 괜찮답니다.',
  a:[['한다','박수가 길었습니다. 질문은 하나였습니다. “판사님 재판부는 보통 뭘 중요하게 보십니까?”',{fame:9,stress:3},{seed:'fee'}],['정해진 강연료만 받는다','30만 원이었습니다. 청중은 절반으로 줄었고 질문은 두 배였습니다.',{fame:4,heart:3}],
     ['돈 대신 질문을 받겠다고 한다','무료로 한 시간을 했습니다. 질문은 하나였습니다. “판사님도 무서운 게 있습니까?” 있다고 했습니다.',{heart:4,fame:2}]]},
 {id:'note',s:'judge',if:x=>x.y>=1,who:['대학원 연구실','박사 논문 마감 사흘 전','img:ic-archive'],title:'두 쪽이 모자랍니다',t:'박사 논문이 두 쪽 모자랍니다. 딱 맞는 글이 하나 있습니다. 10년 전 지방대 학위 논문, 읽은 사람이 넷뿐입니다.',
  a:[['출처를 적고 인용한다','심사위원이 물었습니다. “이 사람은 누굽니까?” 찾아가 만났습니다. 지금은 세탁소를 합니다. 논문 얘기를 세 시간 했습니다.',{law:5,heart:4}],['두 쪽을 옮겨 적는다','통과했습니다. 박사님 소리를 처음 들은 날, 그 두 쪽을 다시 읽지 못했습니다.',{law:6,fame:5,stress:6},{seed:'note'}],
     ['두 쪽 모자란 채로 낸다','심사위원이 물었습니다. “왜 여기서 끝납니까?” 아직 모르는 게 거기까지라고 했습니다. 통과됐습니다. 고쳐 오라는 말과 함께요.',{law:4,stress:5}]]},
 {id:'favor',s:'judge',who:['민 의원 보좌관','국회','l-m0'],title:'석 달만 미뤄 달라는 사람',t:'보좌관이 웃으며 말합니다. “결과를 바꿔 달라는 게 아닙니다. 선거 뒤로 석 달만 미뤄 주십시오. 의원님이 법원 예산을 맡고 계십니다.”',
  a:[['기일을 그대로 둔다','그해 우리 법원 에어컨 교체 예산이 깎였습니다. 8월 법정은 34도였습니다. 다들 이유를 아는데 아무도 말하지 않았습니다.',{law:4,stress:6,fame:2}],['석 달 미룬다','에어컨이 새로 왔습니다. 의원실에서 난을 보냈습니다.',{fame:7,stress:6},{seed:'favor'}],
     ['그 말을 서류로 달라고 한다','보좌관의 웃음이 멈췄습니다. “그냥 드린 말씀입니다.” 문을 나가면서 의자를 똑바로 넣었습니다. 기일은 그대로 열렸습니다.',{law:4,insight:2,stress:5}]]},
 {id:'junior',s:'judge',if:x=>x.y>=2,who:['후배 판사','임관 석 달째','j-f1'],title:'새벽 두 시의 문자',t:'‘선배님, 저 판결문을 잘못 썼어요. 날짜를 틀렸는데 사람이 하루 더 갇혀 있었어요. 저만 알아요.’',
  a:[['지금 간다고 답한다','사무실 불을 켜고 보고서를 같이 썼습니다. 후배는 경고를 받았고, 그 사람에게 직접 사과하러 갔습니다.',{heart:6,stress:5},{seed:'kind2'}],['아침에 얘기하자고 한다','아침에 후배는 괜찮다고 했습니다. 그 일은 그렇게 묻혔습니다. 후배는 가을에 사표를 냈습니다.',{stress:8}],
     ['내일 같이 말하자고 한다','아침 여덟 시, 둘이 법원장실 앞에 섰습니다. 후배가 문을 두드렸습니다. 나는 옆에 서 있기만 했습니다.',{heart:6,law:2,stress:4},{seed:'kind2'}]]},
 {id:'wrong',s:'judge',if:x=>x.wrong>=1,who:['내 판결문','지난 사건','img:evidence-docs'],title:'계산이 틀렸습니다',t:'퇴근하려다 지난달 판결문에서 틀린 줄을 발견했습니다. 고치면 기사가 납니다. 아무도 모릅니다. 상대편 변호사도요.',
  a:[['스스로 밝힌다','신문에 났습니다. ‘판사가 먼저 고쳤다.’ 욕이 반, 칭찬이 반이었습니다. 잠은 잘 잤습니다.',{fame:3,law:4,stress:4},{seed:'kind3'}],['덮는다','서랍에 넣었습니다. 그 서랍에는 이제 넣을 자리가 별로 없습니다.',{stress:12}],
     ['상대편 변호사에게 먼저 전화한다','변호사가 한참 말이 없었습니다. “이런 전화는 처음 받아 봅니다.” 둘이 정정 신청서를 같이 썼습니다. 기사는 네 줄이었습니다.',{law:4,heart:3,fame:-1,stress:4},{seed:'kind3'}]]},
 {id:'star',s:'judge',if:x=>x.fame>=35,who:['방송국 제작진','법정 예능 프로그램','f2-4'],title:'판사님, 방송 하셔야죠',t:'매주 나오는 고정 자리입니다. “그냥 사건 얘기 재밌게 해 주시면 돼요. 이름은 가릴게요.”',
  a:[['매주 나간다','길에서 사람들이 알아봅니다. 법원 식당에서는 옆자리가 자꾸 빕니다.',{fame:16,stress:8,law:-3}],['한 번만 나간다','피해자 이름을 말하려는 진행자를 막았습니다. 그 장면이 제일 많이 돌았습니다.',{fame:9,heart:3}],['거절한다','대신 나간 변호사가 스타가 됐습니다. 부럽지 않았다면 거짓말입니다.',{law:3}]]},
 {id:'research',s:'judge',if:x=>x.law>=55&&x.rank>=1,who:['대법원 연구관실','2년 자리','j-f2'],title:'햇빛 없는 방',t:'대법원에서 연구관으로 오랍니다. 2년 동안 재판은 못 하고 하루 열네 시간 기록만 읽습니다. 대법관들이 이 방 출신입니다.',
  a:[['간다','2년 뒤 안경 도수가 두 단계 올랐습니다. 복도에서 대법관이 내 이름을 불렀습니다.',{law:12,stress:16,body:-6},{mark:'elite'}],['법정에 남는다','“아깝네.” 그 말을 세 사람에게 들었습니다. 다음 날 증인이 웃으면서 돌아갔습니다.',{heart:6,stress:-4}],
     ['내년에 다시 불러 달라고 한다','“내년 자리는 내년 사람 겁니다.” 전화가 끊겼습니다. 그날 재판은 네 건이었습니다. 네 사람 얼굴을 다 봤습니다.',{heart:4,insight:2}]]},
 {id:'council',s:'judge',if:x=>x.y>=2,who:['판사 회의','백스물한 명','img:tile-public'],title:'손을 들까요',t:'윗선에서 재판에 끼어들었다는 소문을 조사하자는 안건입니다. 사회자가 묻습니다. 찬성하는 사람은 손을 들라고요. 아직 아무도 들지 않았습니다.',
  a:[['먼저 든다','내 손이 올라가고 7초 뒤 옆자리가 들었습니다. 그다음은 셀 수 없었습니다. 법원장은 그날 악수를 하지 않았습니다.',{fame:9,heart:3,stress:8,f_chief:-1},{seed:'kind4'}],['다른 사람이 들면 든다','서른두 번째로 들었습니다. 사진에는 안 나왔습니다.',{stress:4}],['들지 않는다','표결은 통과됐습니다. 법원장이 엘리베이터를 잡아 줬습니다.',{f_chief:2,stress:6}]]},
 {id:'sick',s:'judge',if:x=>x.y>=3,who:['건강검진 결과지','재검사 요망','img:tile-homicide'],title:'빨간 글씨',t:'재검사 날짜가 큰 사건 선고일과 같습니다. 의사는 미루지 말라고 했고 재판부는 미루지 못합니다.',
  a:[['병원에 간다','작은 혹이었습니다. 떼어 냈습니다. 선고는 일주일 늦었고 아무도 죽지 않았습니다.',{body:8,stress:-10,fame:-1}],['선고부터 한다','판결은 잘 끝났습니다. 재검사는 석 달 뒤에 받았습니다. 의사가 한숨을 쉬었습니다.',{fame:4,body:-9,stress:6}],
     ['재검사를 하루만 당겨 달라고 한다','새벽 여섯 시에 피를 뽑고 열 시에 선고했습니다. 팔에 붙은 솜을 방청석 아이가 가리켰습니다. 결과는 괜찮았습니다. 이번에는요.',{body:2,stress:5}]]},
 {id:'mail',s:'judge',who:['교도소 소인','내가 유죄를 준 사람','img:evidence-docs'],title:'일곱 번째 편지',t:'같은 사람이 보낸 일곱 번째 편지입니다. 여섯 통은 읽지 않았습니다. 이번 봉투에는 우표 대신 그린 그림이 붙어 있습니다.',
  a:[['읽는다','용서해 달라는 말은 없었습니다. ‘운동장에 민들레가 폈습니다. 판사님 창문에서도 보입니까.’',{heart:7,stress:-3}],['여섯 통부터 순서대로 읽는다','네 번째 편지에 증인 이름이 하나 있었습니다. 재판 때 아무도 부르지 않은 사람이었습니다.',{insight:7,heart:3,stress:5}],['돌려보낸다','여덟 번째는 오지 않았습니다.',{stress:6}]]},
 {id:'firm',s:'judge',go:1,if:x=>x.n>=8&&x.y>=2,who:['대형 로펌','변호사 1,100명','l-f0'],title:'연봉 일곱 배',t:'로펌 대표가 숫자가 적힌 냅킨을 밀어 줍니다. 지금 월급의 일곱 배입니다. “해마다 판사 여든 명이 법복을 벗습니다. 그중 열 명 남짓이 우리한테 와요. 이번에는 판사님이면 좋겠군요.”',
  a:[['냅킨을 접어 돌려준다','집에 와서 전기요금 고지서 뒤에 그 숫자를 다시 적어 봤습니다. 그리고 버렸습니다.',{law:2,stress:3}],['법복을 벗고 간다','짐은 상자 두 개였습니다. 마지막으로 법정 불을 직접 껐습니다.',{stress:-12},{go:'law'}],
     ['냅킨에 숫자를 하나 더 적는다','지난달에 만난 사람 수를 적었습니다. 마흔한 명. “이건 그쪽에 없잖아요.” 대표가 냅킨을 가져갔습니다.',{heart:4,fame:2,stress:-3}]]},
 {id:'party',s:'judge',go:1,if:x=>x.n>=8&&x.fame>=40,who:['당 대표 비서실장','전화 세 번째','m2-2'],title:'이름을 빌려주십시오',t:'“국회의원 다섯 명 중 한 명이 법조인입니다. 판사님 이름이면 바로 앞 번호입니다. 다음 총선, 저희와 하시죠.”',
  a:[['판사는 정치를 하지 않습니다','“다들 처음엔 그러십니다.” 전화를 끊고 창문을 닫았습니다.',{law:3,heart:1}],['사표를 쓰고 나간다','동료들이 악수를 했습니다. 몇 명은 하지 않았습니다. 다음 날부터 하루에 명함 삼백 장을 돌렸습니다.',{fame:8,stress:6},{go:'pol'}],
     ['공약부터 읽어 보겠다고 한다','서른 쪽을 다 읽고 빨간 펜으로 돌려줬습니다. 틀린 법 조항이 여섯 개였습니다. 다시는 전화가 오지 않았습니다.',{law:5,insight:2}]]},
 {id:'school',s:'judge',go:1,if:x=>x.n>=8&&x.law>=60&&x.y>=4,who:['로스쿨 학장','공법 교수 자리 하나','m3-5'],title:'칠판이 있는 방',t:'“학생들이 판결문을 외우기만 합니다. 왜 그렇게 썼는지 말해 줄 사람이 필요해요.” 연구실 창밖으로 운동장이 보입니다.',
  a:[['아직 법정에 있겠다고 한다','학장이 분필 한 통을 주고 갔습니다. 서랍에 있습니다.',{heart:2}],['법복을 벗고 학교로 간다','첫 수업에서 내가 틀린 판결을 나눠 줬습니다. 학생들이 처음으로 필기를 멈췄습니다.',{stress:-14,heart:4},{go:'prof'}],
     ['한 학기에 한 번만 가겠다고 한다','법복을 들고 갔습니다. 학생 하나가 입어 보고 말했습니다. “무겁네요.” 다들 돌아가며 입었습니다.',{heart:4,fame:3,stress:-3}]]},
 {id:'bluehouse',s:'judge',go:1,if:x=>x.n>=8&&x.rank>=1&&x.fame>=30,who:['대통령실 비서관','비공개 면담','l-m2'],title:'부르시면 오셔야죠',t:'“법을 아는 사람이 필요합니다. 2년만 계시다가 국회든 어디든 가시면 됩니다.” 창문 없는 회의실입니다.',
  a:[['거절한다','비서관이 고개를 끄덕였습니다. “거절하신 분 이름은 따로 적어 둡니다.” 농담인지 묻지 않았습니다.',{law:3,stress:4},{seed:'kind4'}],['법복을 벗고 들어간다','첫날 받은 서류 맨 위에 내가 선고한 사건이 있었습니다.',{fame:12,stress:10},{go:'pol'}],
     ['창문 있는 방에서 얘기하자고 한다','창가로 옮기자 말이 짧아졌습니다. 2년이 1년이 되고, 1년이 “천천히 생각해 보시죠”가 됐습니다.',{insight:5,stress:3}]]},
 /* outside */
 {id:'o_client',s:'law',who:['단골 의뢰인','세 번째 같은 사건','m2-8'],title:'이번에도 이겨 주세요',t:'세 번째입니다. 같은 사람, 같은 죄, 다른 피해자. 두 번 다 무죄를 받아 줬습니다. “변호사님만 믿습니다.”',
  a:[['맡지 않는다','옆 사무실이 맡아서 이겼습니다. 매출 회의에서 내 이름이 두 번 나왔습니다.',{heart:6,fame:-2}],['맡는다','이겼습니다. 방청석에서 누가 내 이름을 받아 적고 있었습니다.',{fame:6,law:3,stress:12}],
     ['맡되 거짓말은 안 하겠다고 한다','“그럼 뭐 하러 돈을 냅니까?” 의뢰인이 문을 세게 닫고 나갔습니다. 피해자 이름을 처음으로 찾아봤습니다.',{heart:4,insight:3,stress:4}]]},
 {id:'o_file',s:'law',who:['서류 한 장','상대편은 모르는 자료','img:evidence-docs'],title:'우리에게 불리한 종이',t:'의뢰인 서류함에서 결정적인 종이가 나왔습니다. 내면 집니다. 안 내면 상대편은 끝까지 모릅니다.',
  a:[['의뢰인을 설득해서 낸다','합의로 끝났습니다. 의뢰인은 화를 냈고, 상대편은 병원비를 받았습니다.',{heart:5,law:3}],['맨 아래 칸에 넣는다','이겼습니다. 서류함 열쇠를 버렸습니다.',{fame:7,stress:9},{seed:'hide'}],
     ['의뢰인에게 직접 고르게 한다','종이를 가운데 놓고 결과를 다 말해 줬습니다. 한 시간 뒤 의뢰인이 말했습니다. “내세요. 잠은 자고 싶네요.”',{heart:5,law:3,stress:3}]]},
 {id:'o_judge',s:'law',who:['옛 배석판사','지금은 재판장','j-m0'],title:'아는 얼굴',t:'상대편이 아니라 재판장이 문제입니다. 내 밑에 있던 배석입니다. 회장님이 묻습니다. “저분, 판사님 말이라면 듣지 않겠습니까?”',
  a:[['재판부를 바꿔 달라고 신청한다','회장님은 변호사를 바꿨습니다. 옛 배석이 복도에서 허리를 깊이 숙였습니다.',{law:4,heart:3},{seed:'kind4'}],['저녁을 먹자고 전화한다','배석은 밥을 남겼습니다. 판결은 우리가 이겼습니다. 그 뒤로 전화를 받지 않습니다.',{fame:5,stress:9},{seed:'call'}],
     ['법정에서만 보겠다고 한다','회장님 눈썹이 올라갔습니다. 재판 날 재판장은 나를 처음 보는 사람처럼 대했습니다. 잘 가르친 것 같아 웃음이 났습니다.',{law:4,stress:3}]]},
 {id:'o_free',s:'law',who:['법원 앞 어르신','종이 상자를 든 사람','m3-10'],title:'돈이 없는 사건',t:'빗속에 어르신이 서 있습니다. 상자에 40년치 영수증이 들었습니다. 다섯 군데에서 거절당했답니다.',
  a:[['상자를 받는다','2년 걸렸습니다. 이겼습니다. 수임료로 감 한 봉지를 받았습니다. 텔레비전이 찍어 갔습니다.',{heart:9,fame:7,stress:6}],['구청 상담소 번호를 적어 준다','어르신이 종이를 접어 상자에 넣었습니다. 그 상자에는 그런 종이가 많았습니다.',{stress:5}],
     ['후배들과 나눠 맡는다','회의실 바닥에 영수증을 해마다 깔았습니다. 1987년에서 구멍이 나왔습니다. 후배가 먼저 찾았습니다.',{heart:5,law:3,insight:2}]]},
 {id:'o_student',s:'prof',who:['로스쿨 3학년','시험 열흘 전','f1-1'],title:'그만두겠다는 학생',t:'“교수님, 저는 정의롭고 싶어서 왔는데 외우기만 했어요.” 자퇴서에 이름까지 썼습니다.',
  a:[['재판을 보러 가자고 한다','둘이 방청석에 종일 앉아 있었습니다. 학생이 자퇴서를 접어 책갈피로 씁니다.',{heart:7}],['붙고 나서 그만두라고 한다','붙었습니다. 그만두지 않았습니다. 해마다 스승의 날에 전화가 옵니다.',{law:4,heart:3}],
     ['자퇴서를 서랍에 넣어 둔다','“한 달만 맡아 줄게.” 한 달 뒤 학생이 찾으러 왔습니다. 찢으러요.',{heart:6,insight:2}]]},
 {id:'o_paper',s:'prof',who:['연구비 담당자','기업 후원','img:tile-financial'],title:'결론이 정해진 연구',t:'연구비가 3억입니다. 조건은 한 줄. ‘규제가 필요 없다는 방향으로.’',
  a:[['거절한다','연구실 에어컨이 고장 난 채 여름이 갔습니다. 논문은 남았습니다.',{law:6}],['받는다','보고서는 예쁘게 나왔습니다. 학생 한 명이 조용히 연구실을 옮겼습니다.',{fame:6,stress:7},{seed:'fee'}],
     ['조건을 지운 계약서를 보낸다','답은 두 달 뒤에 왔습니다. 연구비는 5천만 원으로 줄고 조건은 없었습니다. 결론은 규제가 필요하다는 쪽이었습니다.',{law:5,stress:3}]]},
 {id:'o_donor',s:'pol',who:['후원회장','선거 한 달 전','m3-1'],title:'이름은 묻지 마세요',t:'계좌에 스물한 명이 똑같은 금액을 보냈습니다. 후원회장이 말합니다. “고마운 분들이죠. 이름은 묻지 마세요.”',
  a:[['전부 돌려준다','현수막을 반으로 줄였습니다. 재하가 자전거를 빌려줬습니다. 자전거로 선거를 치렀습니다.',{heart:4,stress:5,fame:3},{seed:'kind1'}],['그대로 쓴다','현수막이 시장 끝까지 걸렸습니다.',{fame:12,stress:7},{seed:'donor'}],
     ['스물한 명에게 전화해 본다','여덟 번째 사람이 말했습니다. “저는 회사에서 보내라고 해서요.” 녹음하지는 않았습니다. 돈은 다 돌려줬고 회사 이름만 적어 뒀습니다.',{insight:5,stress:4},{seed:'kind1'}]]},
 {id:'o_bridge',s:'pol',who:['시장 상인회','확성기','f3-2'],title:'다리를 놓아 주세요',t:'상인 백 명이 봅니다. “판사님은 거짓말 안 하시잖아요. 다리, 됩니까 안 됩니까?” 예산은 없습니다.',
  a:[['됩니다','박수가 터졌습니다. 그날 떡을 열두 접시 먹었습니다.',{fame:11,stress:5},{seed:'promise'}],['지금은 안 된다고 한다','조용해졌습니다. 맨 뒤 할머니가 말했습니다. “그럼 언제 되는지는 말해 줘요.” 같이 달력을 그렸습니다.',{heart:6,fame:3}],
     ['다리를 직접 걸어 보자고 한다','상인 백 명과 배를 타고 건넜습니다. 40분 걸렸습니다. “이게 매일입니다.” 약속은 못 했고, 배 시간표를 바꿨습니다.',{heart:5,fame:2,stress:2}]]},
 {id:'o_vote',s:'pol',if:x=>x.r>=1,who:['당 지도부','표결 한 시간 전','m2-5'],title:'당론',t:'내가 판사 때 위헌이라고 썼던 법입니다. 당은 찬성하랍니다. “한 표쯤이야 하시겠지만, 다음 공천도 한 표로 갈립니다.”',
  a:[['반대를 누른다','전광판에 빨간 점 하나가 찍혔습니다. 나였습니다. 이튿날 책상이 창고 옆으로 옮겨졌습니다.',{fame:9,heart:4,stress:9},{mark:'alone'}],['찬성을 누른다','법은 통과됐습니다. 로스쿨 교재에 내 옛 판결문이 반대 의견으로 실렸습니다.',{stress:8,fame:2}],
     ['투표 전에 마이크를 잡는다','왜 위헌이라고 썼는지 5분 동안 읽었습니다. 그리고 반대를 눌렀습니다. 전광판에 빨간 불이 나 말고 세 개 더 켜졌습니다.',{law:3,fame:5,stress:8},{mark:'alone'}]]},
 {id:'o_debate',s:'pol',who:['생방송 토론','상대 후보','m2-0'],title:'당신이 풀어 준 사람',t:'상대 후보가 사진을 듭니다. “이 사람, 판사 시절 당신이 풀어 줬습니다. 지금 어디 있는지 아십니까?”',
  a:[['그 판결을 설명한다','3분을 꽉 채웠습니다. 증거가 무엇이 모자랐는지요. 채팅창이 잠깐 멈췄습니다.',{law:3,fame:8,stress:5}],['내 판결이 틀렸을 수 있다고 한다','상대가 말을 잇지 못했습니다. 다음 날 신문 제목이었습니다. ‘틀릴 수 있다고 말한 후보.’',{heart:6,fame:10,stress:7}],['상대의 과거를 꺼낸다','이겼습니다. 집에 와서 녹화를 끝까지 보지 못했습니다.',{fame:9,stress:11,heart:-3}]]},
 {id:'o_friend',s:'any',who:['오하늘','탐사 기자','m1-2'],title:'하늘이의 질문',t:'“친구로 온 거 아니야. 기자로 왔어.” 하늘이가 녹음기를 켭니다. “법복 벗고 나서, 네가 싫어하던 사람이 된 적 있어?”',
  a:[['있다고 한다','하늘이가 녹음기를 껐습니다. 그 말은 기사에 없었습니다. 우리는 라면을 먹었습니다.',{heart:7,stress:-9}],['없다고 한다','“그래. 그렇게 쓸게.” 하늘이가 처음으로 존댓말을 했습니다.',{stress:7,fame:2}],
     ['녹음기를 끄면 말하겠다고 한다','하늘이가 끄고, 배터리까지 뺐습니다. 새벽까지 얘기했습니다. 기사는 나오지 않았습니다. 하늘이가 그러기로 했답니다.',{heart:5,stress:-6}]]},
 {id:'o_back',s:'any',who:['법원 앞 자판기','십 년 만에','img:courtroom'],title:'코코아 한 잔',t:'일이 있어 옛 법원에 들렀습니다. 자판기가 그대로입니다. 복도 의자에 아이가 혼자 앉아 있습니다.',
  a:[['코코아 두 잔을 뽑는다','아이가 물었습니다. “여기서 일하는 분이에요?” 대답하는 데 한참 걸렸습니다.',{heart:7,stress:-8}],['지나친다','엘리베이터 거울에 아는 얼굴이 있었습니다. 피곤해 보였습니다.',{stress:6}],
     ['옆 의자에 앉는다','아이가 묻습니다. “아저씨도 기다려요?” 그렇다고 했습니다. 둘이 벽시계를 봤습니다. 7분 뒤에 문이 열렸습니다.',{heart:5,stress:-4}]]},
 /* the highest office: five years, five sheets of paper */
 {id:'z_pardon',s:'pres',who:['특별사면 명단','서명란 하나','img:evidence-docs'],title:'명단 끝에 있는 이름',t:'{P|이} 명단에 있습니다. 내가 유죄를 선고한 사람입니다. 참모는 다른 이름 하나를 가리킵니다. 선거를 도운 회장입니다. “둘을 같이 넣으시죠.”',
  a:[['회장만 뺀다','{P|은} 이튿날 새벽에 나왔습니다. 회장 쪽 신문이 여섯 달 동안 나를 때렸습니다.',{heart:7,fame:-4,stress:8}],['둘 다 넣는다','조용히 지나갔습니다. 조용한 게 이상했습니다.',{fame:3,stress:9},{seed:'donor'}],['둘 다 뺀다','만년필 뚜껑을 닫았습니다. 창밖이 밝아 왔습니다.',{law:4,stress:6}]]},
 {id:'z_aide',s:'pres',who:['민정 보고서','비서관 이름','l-m1'],title:'십 년을 함께한 사람',t:'명함 삼백 장을 같이 돌리던 비서관입니다. 돈을 받았답니다. 보고서는 한 부뿐이고 내 손에 있습니다.',
  a:[['수사를 맡긴다','비서관이 마지막으로 커피를 타 놓고 갔습니다. 설탕 두 개, 내 입맛대로였습니다.',{law:5,heart:3,stress:12,fame:4}],['덮고 내보낸다','보고서는 파쇄기에 들어갔습니다. 비서관이 울면서 고맙다고 했습니다.',{stress:10},{seed:'aide'}],
     ['직접 불러서 묻는다','비서관은 앉지 않았습니다. “첫 명함이 아직 지갑에 있습니다.” 스스로 검찰에 가겠다고 했습니다. 차를 불러 줬습니다.',{heart:5,stress:10}]]},
 {id:'z_court',s:'pres',who:['대법원장 후보','세 사람','j-f2'],title:'누구를 앉힐까요',t:'한 사람은 내 편입니다. 한 사람은 나를 비판한 판사입니다. 한 사람은 아무도 모릅니다. 셋째 줄 메모에 ‘가장 늦게 퇴근함’이라고 적혀 있습니다.',
  a:[['나를 비판한 판사','첫 판결에서 정부가 졌습니다. 신문을 접고 혼자 웃었습니다.',{fame:7,law:5}],['내 편','편했습니다. 편한 게 오래가지 않았습니다.',{stress:-6,fame:-6}],['가장 늦게 퇴근하는 판사','임명장을 받고 그 사람이 물었습니다. “오늘 일찍 가도 됩니까?”',{heart:6,fame:4}]]},
 {id:'z_night',s:'pres',who:['광화문','촛불인지 휴대폰인지','img:tile-public'],title:'창밖의 불빛',t:'십만 명이 모였습니다. 경호실은 창문에서 떨어지라고 합니다. 맨 앞줄 피켓에 적혀 있습니다. ‘판사였잖아요.’',
  a:[['내려가서 듣는다','두 시간을 서 있었습니다. 마이크는 잡지 않았습니다. 판사 때처럼 끝까지 들었습니다.',{heart:9,fame:9,stress:8}],['창문을 닫는다','유리가 두꺼워서 소리가 안 들렸습니다. 입 모양은 보였습니다.',{stress:12,fame:-8}],
     ['불을 끄고 창가에 선다','경호실이 무전을 했습니다. 어둠 속에서는 얼굴이 보였습니다. 한 사람 한 사람이요. 이튿날 담화문을 직접 썼습니다.',{insight:5,heart:3,stress:8}]]},
 {id:'z_last',s:'pres',who:['관저의 마지막 밤','상자 두 개','img:evidence-box'],title:'상자 두 개',t:'짐을 싸니 상자가 두 개입니다. 법원을 나올 때와 같습니다. 맨 밑에 첫 판결문이 있습니다.',
  a:[['다시 읽는다','고칠 데가 세 군데 있었습니다. 연필로 표시했습니다. 새벽 다섯 시였습니다.',{law:4,stress:-10}],['그대로 넣는다','차가 떠날 때 경비원이 거수경례를 했습니다. 나는 법정에서처럼 목례를 했습니다.',{heart:4,stress:-12}],
     ['비서실 막내에게 준다','“이걸 왜 저한테요?” 틀린 데가 많아서라고 했습니다. 막내가 첫 장을 폈습니다. 오타가 바로 나왔습니다.',{heart:5,stress:-8}]]}
];

/* ---- odds. x = {st, n, right, wrong, step, f, d, year} */
const kind=d=>d.seeds.filter(s=>s.up&&SEED[s.id].w===0).length;
function reasons(x,rung,k=x.d.out?.k){const {st,f={},d}=x,o=[],add=(l,v)=>{v=Math.round(v);if(v)o.push([l,v])},acc=x.n>=4?x.right/x.n:null,m=d.marks||{};
 if(!k){if(acc!==null)add(acc>=.5?'진실을 가려낸 판결들':'자주 틀린 판결',(acc-.5)*44);add('이름이 알려진 정도',(st.fame-25)*.22);add(st.law>=50?'법리 실력':'법리가 약함',(st.law-50)*.32);add('쌓인 신뢰',Math.min(10,(x.step-1)*1.6));if(rung<=3)add(f.chief>0?'법원장이 좋게 봄':'법원장과 틀어짐',cap((f.chief||0)*3,-9,9));if(f.path===1&&!f.won)add('저수지 의견서를 냄',-6);if(f.won)add('오병수의 무죄를 받아 냄',9);if(m.elite&&rung>=2)add('대법원 연구관 출신',12)}
 if(k==='law'){add('법리 실력',(st.law-50)*.35);add('이름값',(st.fame-20)*.3);if(f.job===3)add('로펌에서 시작한 경험',8);if((d.rank||0)>=2)add(`${BENCH[d.rank].n} 출신`,8)}
 if(k==='prof'){add('법리 실력',(st.law-50)*.4);add('학생들이 따름',(st.heart-45)*.25)}
 if(k==='pol'){add('이름이 알려진 정도',(st.fame-40)*.6);add(st.heart>=45?'사람들 말을 들음':'차갑다는 평',(st.heart-45)*.25);if(f.job===1&&rung===1)add('국선변호인 시절',6);if(f.job===2&&rung===2)add('검사 시절',8);if((f.jaeha||0)>=2)add('재하가 밀어 줌',4);if(m.alone)add('당에 맞선 적 있음',rung===4?8:-5);if(f.won)add('오병수의 무죄를 받아 냄',8);if(d.out?.lost)add('떨어져도 다시 나옴',d.out.lost*4)}
 if(x.close)add('밀어 주는 사람들',Math.min(9,x.close*2));if(x.known6)add('몸에 밴 버릇',x.known6);if(x.debt>3000)add('빚이 많다는 소문',-6);if(x.flash)add(x.flash>1?'주차장에서 도는 말':'값비싼 손목',x.flash>1?-9:-3);if(x.homes>=3)add('집이 여러 채',-7);if(x.spouse==='proud')add('집에서 밀어 주는 힘',4);if(x.toast&&rung<=3)add('윗자리와 나눈 잔',x.toast);
 add('예전에 한 좋은 일',Math.min(14,kind(d)*6));if(m.warn)add('경고받은 기록',-8*m.warn);if(m.disc)add('징계 기록',-20*m.disc);if(st.stress>=70)add('지쳐 보임',-5);
 return o.sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))}
function odds(x,rung=rungOf(x.d)+1){const T=track(x.d)[rung];if(!T)return null;const why=reasons(x,rung),w=T.w,miss=(x.d.out||x.d).miss||0;if(miss&&!T.vote)why.push(['후배들이 먼저 올라감',-Math.min(18,miss*3)/w]);const L=why.map(([l,v])=>[l,Math.round(v*w)]).filter(r=>r[1]);return {rung,to:T,why:L,p:cap(T.base+L.reduce((a,r)=>a+r[1],0),1,T.top)}}
/* may the next rung be decided this year */
function due(x){const d=x.d,T=track(d)[rungOf(d)+1];if(!T)return false;if(d.frozen>x.year)return false;const sat=x.year-(d.out?d.out.since:d.since);if(sat<(T.need||0))return false;if(T.vote===4)return general(x.year);if(T.vote===5)return presidential(x.year);return true}
/* what a hearing digs up: everything still in the ground, more often than not */
const dig=(d,u)=>d.seeds.filter((s,i)=>!s.up&&SEED[s.id].w>0&&u('dig',s.id,i)<.65).slice(0,3);
/* what comes up this year by itself; after a dozen years people forget (a hearing does not) */
const bloom=(d,year,u)=>d.seeds.find((s,i)=>!s.up&&year>s.y&&year-s.y<=(s.y<2012?30:12)&&u('bloom',s.id,i,year)<SEED[s.id].p*(d.nose&&SEED[s.id].w>0?.5:1))||null;
function hurt(d,w,year){d.marks??={};if(w===2)d.marks.warn=(d.marks.warn||0)+1;if(w>=3){d.marks.disc=(d.marks.disc||0)+1;d.frozen=Math.max(d.frozen||0,year+(w===3?2:3))}}
const blank=(seed=1,year=2012)=>({seed,rank:0,since:year,y:year,seeds:[],marks:{},done:[],at:0,q:[],peak:'judge',best:0,out:null});
/* the rest of this life many times over, everything else going on as it is. Common random numbers: a change is a real change */
function forecast(x,runs=400){const hit={},end=Math.max(1,x.last-x.year);for(let r=0;r<runs;r++){const d={...x.d,seeds:x.d.seeds.map(s=>({...s})),marks:{...x.d.marks},out:x.d.out?{...x.d.out}:null},st={...x.st},y={...x,d,st},got=new Set(),u=(...a)=>hash(x.d.seed,'f',r,...a);
  for(let k=1;k<=end;k++){y.year=x.year+k;const e=bloom(d,y.year,u);if(e){e.up=1;const w=SEED[e.id].w;if(w>=2)hurt(d,w,y.year);if(w>=3)got.add('fall');if(w===4&&!d.out&&u('quit',k)<.4)d.out={k:'law',r:0,since:y.year}}
   st.law=Math.min(78,st.law+.8);st.fame=Math.min(70,st.fame+(d.out?.k==='pol'?1.6:.5));
   if(!d.out&&u('leave',k)<LEAVE*(1+Math.max(0,st.fame-30)/40)){const p=u('where',k)<.12+Math.max(0,st.fame-40)*.012;d.out={k:p?'pol':u('w2',k)<.12?'prof':'law',r:0,since:y.year}}
   if(!due(y))continue;const o=odds(y);let p=o.p;if(o.to.hear)p*=Math.max(.1,.9-dig(d,u).length*.22);if(u('roll',k)*100>=p){const h=d.out||d;h.miss=(h.miss||0)+1}else{(d.out||d).miss=0;if(d.out){d.out.r++;d.out.since=y.year}else{d.rank++;d.since=y.year}const id=(d.out?d.out.k[0]:'r')+rungOf(d);got.add(id)}}
  for(const g of got)hit[g]=(hit[g]||0)+1}
 return Object.fromEntries(GOALS.map(([k])=>[k,(hit[k]||0)/runs*100]))}
/* a hundred who put the robe on the same year, by the real numbers */
const cohort=(seed,years)=>Array.from({length:99},(_,i)=>{const go=hash(seed,'c',i),left=1-(1-LEAVE)**years,q=hash(seed,'q',i);if(go<left)return hash(seed,'o',i)<.05&&years>6?'member':'law';return q<.006&&years>=20?'supreme':q<.05&&years>=16?'head':q<.24&&years>=9?'high':years>=5&&q<.24+(years-4)*.12?'lead':'judge'});
const meets=(t,x)=>{const o=x.d.out;return (o?t.s===o.k&&!(o.r===4)||t.s==='any'&&o.r!==4||t.s==='pres'&&o.k==='pol'&&o.r===4:t.s==='judge')&&(!t.if||t.if({...x,...x.st,y:x.year-(x.y0||2012),rank:x.d.rank,r:o?.r||0}))};
function tempt(x){const L=TEMPT.filter(t=>meets(t,x)&&!x.d.done.includes(t.id));if(x.d.out?.r===4&&x.d.out.k==='pol')return L[0]||null;if(L.length)return L[Math.floor(hash(x.d.seed,'t',x.d.done.length)*L.length)];const old=TEMPT.filter(t=>meets(t,x)&&!x.d.done.slice(-6).includes(t.id));return old.length?old[Math.floor(hash(x.d.seed,'again',x.d.done.length)*old.length)]:null}
const plant=(d,id,year)=>{if(SEED[id]&&!d.seeds.some(s=>s.id===id&&!s.up))d.seeds.push({id,y:year})};
const api={SEATS,TOTAL,BENCH,OUT,GOALS,SEED,TEMPT,LEAVE,general,presidential,hash,track,rungOf,postOf,reasons,odds,due,dig,bloom,hurt,blank,forecast,cohort,meets,tempt,plant,cap};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mo=()=>root.VerdictMonth,P=(n,j)=>root.VerdictTrialPlay.quick.P(n,j);
const yr=()=>2012+Math.floor(((T()?.m||0)+2)/12);
const state=()=>T().d??=blank(Math.floor(Math.random()*1e9),yr());
const out=()=>T()?.d?.out||null;
const xNow=()=>{const t=T(),d=state(),c=S.run?.count||{};return {d,y0:2012+Math.floor(((t.m0||0)+2)/12),st:t.st,f:t.f,n:S.run?.n||0,right:(c.S||0)+(c.A||0),wrong:c.F||0,step:S.run?.step||1,close:root.VerdictCircle?.close()||0,known6:((root.VerdictCircle?.hab('text')?6:0)+(root.VerdictCircle?.hab('face')?6:0)+(root.VerdictMonth?.node?.('p3')?5:0)),debt:root.VerdictCircle?.debt?.()||0,flash:root.VerdictMarket?.flashNow()||0,homes:root.VerdictMarket?.homes()||0,toast:root.VerdictMarket?.toast()||0,spouse:root.VerdictLove?.nature()||null,year:yr(),last:2012+40-(Number(S.ageShift)||0)}};
const u=(...a)=>hash(state().seed,...a);
const btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,go=(l='계속 ▶')=>btn('dsNext',l);
const J=k=>`<i data-juice="${k}" hidden></i>`,quote=t=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>`;
const faceOf=w=>w[2].startsWith('img:')?`<img class="mo-art wide" src="./art/${w[2].slice(4)}.jpg" alt="">`:`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${w[2]}.webp" alt=""></span><div><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div>`;
const RANKED=['law','etc','pros','judge','head','member','supreme','chief','pres'];
function reach(){const d=state(),s=track(d)[rungOf(d)].s;if(RANKED.indexOf(s)>RANKED.indexOf(d.peak)){d.peak=s}const v=RANKED.indexOf(s)*10+rungOf(d);if(v>=(d.best||0)){d.best=v;d.bestName=postOf(d)}S.post=postOf(d)}
/* a new month: what has come up, what is decided, who is at the door. One thing after another, kept in d.q */
function tick(){const t=T();if(!t||t.pre||S.ended||!S.run?.n)return;root.VerdictCircle?.month();const d=state(),x=xNow();reach();
 if(x.year>d.y){d.y=x.year;const b=bloom(d,x.year,u);if(b){b.up=x.year;d.q.push(['bloom',b.id])}if(due(x))d.q.push(['odds']);if(d.out?.k==='pol'&&d.out.r===4&&x.year-d.out.since>=5)d.q.push(['term'])}
 const gap=d.out?0:t.m-(t.m0||0)<30?4:t.m-(t.m0||0)<120?7:11;if(t.m-d.at>=gap&&!d.q.some(q=>q[0]==='tempt')&&t.m>=2){const c=tempt(x);if(c&&!d.q.some(q=>q[0]==='term')){d.q.push(['tempt',c.id]);d.at=t.m}}}
const pending=()=>!S.ended&&!T()?.pre&&!!T()?.d?.q.length;
const NAME={bloom:'옛일이 돌아왔어요',odds:'인사 발표',tempt:'누가 부탁해요',hear:'인사청문회',term:'임기 마지막 날'};
const chip=()=>{const q=T()?.d?.q[0];if(!q||S.ended)return '';const v=q[0]==='odds'&&out()&&track(state())[rungOf(state())+1]?.vote?'선거 날':q[0]==='tempt'?TEMPT.find(t=>t.id===q[1])?.title:NAME[q[0]];if(q[0]==='c')return `<button class="tale" data-action="dsNext"><small>${esc(root.VerdictCircle.sub(q))}</small>${esc(root.VerdictCircle.title(q))}</button>`;return `<button class="tale" data-action="dsNext"><small>${q[0]==='tempt'?'누가 찾아왔어요':'인생'}</small>${esc(v)}</button>`};
const shift=()=>{state().q.shift();save()};
function next(){const d=T()?.d,q=d?.q[0];if(!q||S.ended){Mo().hub();return}({bloom:showBloom,odds:showOdds,tempt:showTempt,hear:showHear,term:showTerm,c:q=>root.VerdictCircle.show(q)})[q[0]](q)}
/* ---- somebody wants something */
const pardon=()=>{const f=(S.fates||[]).filter(f=>NPC[f.id]&&/교도소/.test(f.text)).at(-1);return f?NPC[f.id].name:'김영수'};
const fill=t=>/\{P/.test(t)?t.replace(/\{P\|([^}]+)\}/g,(_,j)=>P(pardon(),j)):t;
function showTempt(q){const t=TEMPT.find(t=>t.id===q[1]);if(!t){shift();return next()}
 modal(t.title,`${J('witness')}${faceOf(t.who)}<p class="fi-lead">${esc(fill(t.t))}</p><div class="qk-opts">${t.a.map((o,i)=>`<button class="qk-opt" style="--i:${i}" data-action="dsPick" data-i="${i}"><span><span>${esc(o[0])}</span>${o[3]?.go?'<b>법정으로 돌아올 수 없어요</b>':''}</span></button>`).join('')}</div>`,'<p class="se-note">지금은 아무도 몰라요. 나중 일은 모르는 거고요.</p>')}
function pick(i){const d=state(),q=d.q[0],t=q?.[0]==='tempt'&&TEMPT.find(t=>t.id===q[1]),o=t?.a[i];if(!o)return;shift();d.done=[...d.done,t.id].slice(-60);
 const ch=Mo().change(T().st,o[2]);root.VerdictStory.flags(T().f,o[2]);const x=o[3]||{};if(x.seed)plant(d,x.seed,yr());if(x.mark)d.marks[x.mark]=1;d.moved=1;(T().book??=[]).push(['d:'+t.id,i,T().m,o[0]]);if(x.go)leave(x.go);save();
 modal(t.title,`${J(x.go?'season':'echo')}${quote(fill(o[1]))}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,x.go?go('새 명함을 받는다 ▶'):stack())}
const stack=()=>`<div class="t4-stack">${go(pending()?'계속 ▶':out()?'돌아가기 ▶':'집무실로 ▶')}<button class="qk-close" data-action="dsLife">내 인생이 어디로 가고 있을까</button></div>`;
/* ---- the robe comes off */
function leave(k,r=0){const d=state();d.out={k,r,since:yr(),lost:0};d.left={rank:d.rank,year:yr()};d.q=d.q.filter(q=>q[0]==='bloom'||q[0]==='c');T().done={};Mo().fresh();for(const c of openCases())S.cases[c.id].referred=true;reach();
 if(typeof news==='function')news(`${S.name} ${BENCH[d.rank].n.replace(/^.* /,'')} 퇴직`,`${P(postOf(d).replace('정치 신인','정치'),'로')} 새 출발.`,'법조일보')}
/* ---- what lay in the ground */
function showBloom(q){const s=SEED[q[1]],d=state(),y=d.seeds.find(v=>v.id===q[1])?.y,good=s.w===0;
 if(s.w===4)return modal('일곱 시 초인종',`${J('exclude')}<p class="qk-tag bad">${yr()-y||1}년 전 · ${esc(s.n)}</p>${quote(s.b)}<p class="fi-lead">수사관이 묻습니다. “같이 가시겠습니까.”</p><div class="qk-opts"><button class="qk-opt" data-action="dsOwn" data-v="own"><span><span>있었던 일을 다 말한다</span><b>징계 기록이 남아요. 자리는 지킬 수 있어요</b></span></button><button class="qk-opt" style="--i:1" data-action="dsOwn" data-v="fight"><span><span>재판에서 다툰다</span><b>이길 확률 ${fightP()}% · 지면 자리를 잃어요</b></span></button></div>`,'<p class="se-note">이번에는 내가 피고인이에요</p>');
 shift();hurt(d,s.w,yr());const took=root.VerdictCircle?.seize?.(q[1])||0,ch=Mo().change(T().st,good?{fame:9,heart:3,stress:-6}:s.w===1?{fame:-5,stress:7}:s.w===2?{fame:-8,stress:10}:{fame:-14,stress:16});d.moved=1;save();
 modal(good?'오래전 일':'옛일이 돌아왔습니다',`${J(good?'order':'exclude')}<p class="qk-tag ${good?'good':'bad'}">${yr()-y||1}년 전 · ${esc(s.n)}</p>${quote(s.b)}<p class="cr-result">${good?'인사 때마다 이 얘기가 나올 거예요.':s.w===1?'며칠 시끄럽다가 조용해졌어요.':s.w===2?'서면 경고를 받았어요. 다음 인사에 따라다녀요.':'정직 처분을 받았어요. 2년 동안 승진이 없어요.'}${took?`<br>추징금 ${took.toLocaleString()}만 원이 나갔어요. 번 돈보다 많아요.`:''}</p><p class="mo-fx">${Mo().FXhtml(ch)}</p>`,stack())}
const fightP=()=>cap(Math.round(18+T().st.law*.45),15,60);
function own(v){const d=state(),q=d.q[0];if(q?.[0]!=='bloom')return;shift();const win=v==='fight'&&u('fight',yr())*100<fightP();
 if(v==='own'){hurt(d,3,yr());d.moved=1;const ch=Mo().change(T().st,{fame:-12,stress:10,heart:4});save();return modal('조서 열두 장',`${J('echo')}${quote('하나도 빼지 않고 말했습니다. 수사관이 도중에 볼펜을 바꿨습니다. 벌금과 정직. 마지막 장에 지장을 찍는데, 내가 받아 온 수많은 지장이 떠올랐습니다.')}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,stack())}
 const ch=Mo().change(T().st,win?{fame:-4,stress:18}:{fame:-24,stress:22});if(!win){d.marks.disc=(d.marks.disc||0)+2;d.fell=yr();if(!d.out)leave('law');else{d.out={k:'law',r:0,since:yr(),lost:0};d.q=d.q.filter(q=>q[0]==='c');reach()}}d.moved=1;save();
 modal('피고인석',`${J('verdict')}<img class="mo-art wide" src="./art/courtroom.jpg" alt="">${quote(win?'앉아 보니 의자가 낮았습니다. 재판장이 까마득히 높아 보였습니다. “피고인은 무죄.” 그 말이 이렇게 짧은 줄 몰랐습니다.':'앉아 보니 의자가 낮았습니다. “징역 1년, 집행유예 2년.” 재판장이 내 이름을 두 번 읽었습니다. 2년 동안 아무 일도 못 했습니다. 그 뒤에 작은 사무실을 얻었습니다.')}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,win?stack():go('간판 없는 사무실로 ▶'))}
/* ---- the chance, with its reasons, and then the answer */
const seat=r=>{const s=SEATS.find(v=>v[0]===r.s);return r.s==='judge'?'판사 3,122명':s?`${s[3]?s[3]+' ':'전국에 '}${s[2].toLocaleString()}${s[0]==='pres'?'명뿐':'명'}`:''};
const why=L=>`<ul class="ds-why">${L.slice(0,7).map(([l,v])=>`<li class="${v>0?'up':'down'}"><span>${esc(l)}</span><b>${v>0?'+':''}${v}</b></li>`).join('')}</ul>`;
const dial=p=>`<div class="ds-dial" style="--p:${Math.round(p)}"><b data-count="${Math.round(p)}">${Math.round(p)}</b><small>%</small></div>`;
function showOdds(){const x=xNow(),o=odds(x);if(!o||!due(x)){shift();return next()}const vote=o.to.vote;
 modal(vote===5?(o.rung===4?'대통령 선거':'당내 경선'):vote?'국회의원 선거':'인사 발표 전날',`${J('evidence')}<div class="ds-goal"><div><small>${esc(postOf(x.d))}에서</small><b>${esc(o.to.n)}</b><small>${seat(o.to)}</small></div>${dial(o.p)}</div>${why(o.why)}${o.to.hear?'<p class="small">뽑히면 국회 청문회가 열려요. 지난 일을 모두 꺼내 봐요.</p>':''}`,`${btn('dsRoll',vote?'개표 방송을 켠다 ▶':'발표를 본다 ▶')}`)}
const NO=['전화는 오지 않았습니다. 명단을 두 번 읽었습니다. 같은 성을 가진 사람이 한 명 있었습니다.','옆방에서 박수 소리가 났습니다. 축하한다고 말하러 갔습니다. 진심이었습니다. 반쯤은.','명단 맨 아래까지 내려갔다가 다시 올라왔습니다. 배석이 말없이 커피를 놓고 갔습니다.'];
const NOV=['자정에 숫자가 멈췄습니다. 천이백 표. 현수막을 직접 뗐습니다.','새벽 세 시에 텔레비전을 껐습니다. 시장 할머니가 문자를 보냈습니다. ‘밥은 먹고 다녀요.’','졌습니다. 축하 전화를 먼저 걸었습니다. 상대도 목이 쉬어 있었습니다.'];
const YES={r1:'가운데 자리에 앉았습니다. 양옆에 배석이 둘 생겼습니다. 의자가 조금 더 삐걱거립니다.',r2:'고등법원 기록은 지방법원 것보다 두 배 두껍습니다. 남이 쓴 판결문을 고치는 자리입니다.',r3:'넓은 방에 혼자 앉았습니다. 첫날 한 일은 방문을 열어 두라고 한 것입니다.',r4:'열두 자리 가운데 하나입니다. 여기서 틀리면 고쳐 줄 사람이 없습니다.',r5:'취임사를 네 번 고쳐 썼습니다. 결국 한 줄만 읽었습니다. “끝까지 듣겠습니다.”',l1:'명패가 금색으로 바뀌었습니다. 창밖으로 옛 법원이 보입니다.',l2:'회의실 맨 끝 자리입니다. 다들 내가 먼저 말하기를 기다립니다.',p1:'가슴에 배지를 달았습니다. 무겁지 않은데 자꾸 만지게 됩니다.',p2:'내가 판결로 고치지 못한 것들을 적은 종이를 첫 회의에 가져갔습니다.',p3:'무대 조명이 뜨거웠습니다. 앞줄에 하늘이가 카메라를 들고 서 있었습니다. 웃지 않으려고 애쓰고 있었습니다.',p4:'새벽 두 시, 전화기가 뜨거워졌습니다. 엄마 가게에 사람들이 몰렸답니다. 엄마는 떡볶이를 공짜로 나눠 줬습니다.'};

function roll(){const d=state(),x=xNow(),o=odds(x);if(d.q[0]?.[0]!=='odds'||!o)return;const hit=u('roll',yr(),o.rung)*100<o.p;if(hit&&o.to.hear){const L=dig(d,(...a)=>u('hear',yr(),...a)).map(s=>s.id);d.q[0]=['hear',L,0,0];save();return showHear(d.q[0])}
 shift();if(hit)return win();const L=o.to.vote?NOV:NO;if(o.to.vote&&d.out)d.out.lost=(d.out.lost||0)+1;const ch=Mo().change(T().st,o.to.vote?{stress:14,fame:3}:{stress:6});(d.out||d).miss=((d.out||d).miss||0)+1;d.moved=1;save();
 modal(o.to.vote?'낙선':'이번에는 아닙니다',`${J('flip')}<p class="qk-tag bad">${Math.round(o.p)}% 가능성 · 되지 않음</p>${quote(L[Math.floor(u('no',yr())*L.length)])}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,stack())}
function win(){const d=state(),k=d.out?d.out.k[0]:'r';(d.out||d).miss=0;if(d.out){d.out.r++;d.out.since=yr()}else{d.rank++;d.since=yr()}reach();root.VerdictCircle?.note(`${postOf(d)}${(postOf(d).charCodeAt(postOf(d).length-1)-44032)%28?'이':'가'} 된 날`);const id=k==='p'&&d.out.k==='prof'?'prof':k+rungOf(d),me=postOf(d),ch=Mo().change(T().st,{fame:8+rungOf(d)*2,stress:4});d.moved=1;
 if(typeof news==='function')news(`${S.name}, ${me}${d.out?.r===4&&d.out.k==='pol'?' 당선':''}`,`법조인 5만 명 가운데 한 사람.`,'법조일보');save();const pw=BENCHPOWER[d.out?0:d.rank];
 modal(me,`${J('verdict')}<div class="fi-self">${avatar('self',S.style)}</div><div class="j-stamped"><span class="j-stamp use" data-c="green">${esc(me)}</span></div><p class="fi-lead fi-center">${esc(YES[id]||'새 방 열쇠를 받았습니다. 학생들이 문 앞에 화분을 놓고 갔습니다.')}</p>${pw?`<p class="cr-result">${pw[2]}</p>`:''}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,stack())}
/* a higher bench sees more: career_run.js power() adds this */
const BENCHPOWER=[null,['ask',1,'사건마다 한 번 더 살펴볼 수 있어요'],['ear',1,'숨기는 증인을 더 잘 알아봐요'],['paper',1,'요구할 만한 자료가 보여요'],['steady',1,'한 번 틀려도 연속이 지켜져요'],['ask',1,'사건마다 한 번 더 살펴볼 수 있어요']];
const power=k=>{const d=T()?.d;return !d||d.out?0:BENCHPOWER.slice(1,d.rank+1).filter(p=>p[0]===k).length};
/* ---- the hearing: q = ['hear', what they found, which, how much it cost] */
function showHear(q){const [,L,i,cost]=q,to=track(state())[rungOf(state())+1];if(i>=L.length){const p=cap(90-cost,8,92);return modal('인사청문회',`${J('evidence')}<img class="mo-art wide" src="./art/tile-public.jpg" alt=""><p class="fi-lead">${L.length?'의원들이 자리로 돌아갔습니다. 표결만 남았습니다.':'두 시간 동안 아무것도 나오지 않았습니다. 의원 한 명이 물었습니다. “취미가 뭡니까?” 대답할 게 없었습니다.'}</p><div class="ds-goal"><div><small>국회 표결</small><b>${esc(to.n)}</b></div>${dial(p)}</div>`,btn('dsVote','표결을 기다린다 ▶'))}
 const s=SEED[L[i]];modal('인사청문회',`${J('witness')}<p class="qk-tag bad">${i+1}번째 질문</p><p class="fi-lead">의원이 종이를 듭니다. “후보자, <b>${esc(s.n)}</b>. 이게 뭡니까?”</p><div class="qk-opts"><button class="qk-opt" data-action="dsAns" data-v="own"><span><span>제가 했습니다. 잘못했습니다</span><b>표결 확률 −${8+s.w*4}</b></span></button><button class="qk-opt" style="--i:1" data-action="dsAns" data-v="deny"><span><span>기억나지 않습니다</span><b>믿으면 그대로, 들키면 −${20+s.w*8}</b></span></button></div>`,'<p class="se-note">생중계 중이에요</p>')}
function answer(v){const d=state(),q=d.q[0];if(q?.[0]!=='hear'||q[2]>=q[1].length)return;const id=q[1][q[2]],s=SEED[id],y=d.seeds.find(z=>z.id===id&&!z.up);if(y)y.up=yr();const caught=v==='deny'&&u('deny',yr(),id)<.55;q[3]+=v==='own'?8+s.w*4:caught?20+s.w*8:0;q[2]++;const ch=Mo().change(T().st,v==='own'?{fame:-3,heart:3,stress:6}:caught?{fame:-9,stress:12}:{stress:7});save();
 modal('인사청문회',`${J(caught?'exclude':'echo')}${quote(v==='own'?'회의장이 조용해졌습니다. 의원이 종이를 내려놓았습니다. “다음 질문 하겠습니다.”':caught?'화면에 사진이 떴습니다. 날짜와 얼굴이 다 보였습니다. “이래도 기억이 안 나십니까?” 물컵을 들었는데 비어 있었습니다.':'의원이 한참 나를 봤습니다. 시간이 다 됐다는 종이 울렸습니다. 셔츠 등이 젖어 있었습니다.')}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,go())}
function voted(){const d=state(),q=d.q[0];if(q?.[0]!=='hear'||q[2]<q[1].length)return;const p=cap(90-q[3],8,92),ok=u('vote',yr())*100<p;shift();if(ok)return win();const ch=Mo().change(T().st,{fame:-6,stress:14});d.frozen=yr()+2;d.moved=1;save();
 modal('부결',`${J('flip')}<p class="qk-tag bad">${Math.round(p)}% 가능성 · 부결</p>${quote('전광판에 반대가 더 많았습니다. 차에 타자 기사님이 라디오를 껐습니다. 집까지 아무 말도 하지 않았습니다.')}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,stack())}
function showTerm(){modal('임기 마지막 날',`${J('season')}<div class="fi-self">${avatar('self',S.style)}</div>${quote('다섯 해가 끝났습니다. 관저 문 앞에서 돌아봤습니다. 다음 사람의 차가 들어오고 있었습니다.')}`,btn('dsEnd','집으로 간다 ▶'))}
/* ---- 51,742 people */
function life(){const d=state(),x=xNow(),me=track(d)[rungOf(d)].s,f=forecast(x),was=d.seen||{},o=odds(x),on=due({...x,year:x.year+1}),mx=Math.log10(40000),c=cohort(d.seed,Math.max(0,x.year-(x.y0||2012))),cnt=k=>c.filter(v=>k.includes(v)).length;d.seen=Object.fromEntries(Object.entries(f).map(([k,v])=>[k,+v.toFixed(2)]));d.moved=0;save();
 const pc=v=>v<=0?'0%':v<1?'1% 아래':Math.round(v)+'%',goals=GOALS.filter(([k])=>!(d.out&&/^r/.test(k))&&!(k[0]==='r'&&+k[1]<=d.rank)&&!(d.out&&k==='p1'&&d.out.k==='pol'&&d.out.r>0)&&!(d.out?.k==='pol'&&(k==='p2'&&d.out.r>1||k==='p4'&&d.out.r>3)));
 modal('법조인 5만 명',`<p class="small ca-tip">지금 우리나라에서 법으로 먹고사는 사람 51,742명. 내 자리는 여기예요.</p><div class="ds-pyr">${SEATS.map(([k,n,v,s])=>`<div class="${k===me?'me':''}" title="${esc(s)}"><i style="--w:${Math.max(3,Math.log10(v+1)/mx*100).toFixed(1)}%"></i><b>${n}</b><span>${v.toLocaleString()}${k==='pres'?'명 (역대)':k==='head'?'명쯤':'명'}</span>${k===me?`<em>${esc(S.name)}</em>`:''}</div>`).join('')}</div>
  ${o?`<h4>다음 자리 · ${esc(o.to.n)}</h4><div class="ds-goal"><div><small>${o.to.vote===4?'다음 총선 때':o.to.vote===5?'다음 대선 때':on?'다음 인사 때':`${Math.max(1,(d.frozen>x.year?d.frozen:(d.out?d.out.since:d.since)+(o.to.need||0))-x.year)}년 뒤부터`}</small><b>지금이라면</b></div>${dial(o.p)}</div>${why(o.why)}`:''}
  <h4>이대로 살면</h4><ul class="ds-goals">${goals.map(([k,n])=>{const v=f[k],w=was[k],up=w!=null&&Math.abs(v-w)>=.6?(v>w?'up':'down'):'';return `<li class="${k==='fall'?'fall':''}"><span>${n}</span><i><u style="transform:scaleX(${Math.min(1,v/100).toFixed(3)})"></u></i><b>${pc(v)}${up?`<em class="${(up==='up')===(k!=='fall')?'up':'down'}">${up==='up'?'▲':'▼'}</em>`:''}</b></li>`}).join('')}</ul>
  <h4>같은 해 법복을 입은 동기 100명</h4><div class="ds-dots" aria-hidden="true"><i class="me"></i>${c.map(v=>`<i class="${v}"></i>`).join('')}</div><p class="small ds-key"><i class="judge"></i>판사 ${cnt(['judge','lead','high'])} <i class="head"></i>법원장 ${cnt(['head'])} <i class="supreme"></i>대법관 ${cnt(['supreme'])} <i class="law"></i>변호사 ${cnt(['law'])} <i class="member"></i>국회의원 ${cnt(['member'])} <i class="me"></i>나</p>`,'<button class="btn outline full" data-action="hubGo">닫기</button>')}

/* ================= outside the court: a year a turn ================= */
const OUTACTS=[
 {id:'work',n:{law:'사건 맡기',prof:'강의',pol:'법안 쓰기'},img:'ic-archive',cost:2,s:{
  law:[['의뢰인이 말합니다. “판사님이셨다면서요. 판사들은 뭘 제일 싫어합니까?”',['거짓말이라고 한다','의뢰인이 서류 하나를 도로 가방에 넣었습니다. 그 뒤 재판은 깨끗했습니다.',{law:5,heart:3}],['긴 말이라고 한다','변론서가 40쪽에서 9쪽이 됐습니다. 이겼습니다.',{law:7}]],['법정에서 습관처럼 가운데 자리로 걸어갔습니다. 다들 봤습니다.',['웃고 돌아선다','재판장도 웃었습니다. 상대편 변호사까지요.',{fame:5,stress:-4}],['고개를 숙인다','의자가 이쪽이 훨씬 딱딱합니다.',{heart:5,insight:2}]]],
  prof:[['맨 앞줄 학생이 묻습니다. “교수님이 쓴 판결, 지금도 맞다고 생각하세요?”',['아니라고 한다','종이 칠 때까지 아무도 가방을 싸지 않았습니다.',{heart:6,fame:3}],['학생에게 다시 써 보라고 한다','과제로 낸 판결문 서른 개 중 하나가 내 것보다 나았습니다.',{law:7}]],['시험지를 채점합니다. 답은 다 틀렸는데 마지막 줄에 ‘그래도 이 사람은 억울합니다’라고 적혀 있습니다.',['1점을 준다','학기 말에 그 학생이 1점을 액자에 넣었다고 했습니다.',{heart:7}],['불러서 얘기한다','왜 억울한지 두 시간을 들었습니다. 맞는 말이었습니다.',{insight:5,heart:3}]]],
  pol:[['법안 하나를 새벽까지 고칩니다. ‘등’이라는 한 글자 때문입니다.',['지운다','그 한 글자가 없어서 구멍 하나가 막혔습니다. 아무도 몰라줬습니다.',{law:7,stress:3}],['남긴다','통과는 쉬웠습니다. 그 한 글자로 무엇이 새어 나갈지 압니다.',{fame:4,stress:5}]],['위원회에서 졸고 있는 의원이 셋입니다. 내 차례입니다.',['판결문 읽듯 읽는다','셋 다 깼습니다. “주문”이라고 했거든요.',{fame:7}],['짧게 한다','2분 만에 끝냈습니다. 속기사가 고맙다고 했습니다.',{fame:4,heart:3}]]]}},
 {id:'street',n:{law:'무료 상담',prof:'방청석',pol:'시장 돌기'},img:'tile-public',cost:1,s:{
  law:[['주민센터 상담 자리. 첫 손님은 옆집 감나무 때문에 왔습니다.',['감나무를 보러 간다','감 여섯 개로 끝난 사건이었습니다. 셋은 내가 먹었습니다.',{heart:6,stress:-4}],['법을 찾아 준다','민법에 정말로 나뭇가지 조문이 있습니다. 둘 다 놀랐습니다.',{law:4,heart:3}]]],
  prof:[['학생들과 방청석에 앉았습니다. 재판장이 나를 알아보고 자세를 고칩니다.',['눈을 감아 준다','재판장이 편해졌습니다. 학생들은 그걸 제일 많이 적었습니다.',{insight:5,heart:3}],['끝나고 인사한다','“교수님, 저 아까 잘못한 거 있습니까?” 하나 있었습니다. 말해 줬습니다.',{law:4,fame:3}]]],
  pol:[['생선 가게 주인이 악수 대신 고등어를 줍니다. “손이 비려서요.”',['고등어를 들고 다닌다','하루 종일 고등어 후보로 불렸습니다. 사진이 신문에 났습니다.',{fame:9,heart:2}],['손부터 잡는다','비린내가 이틀 갔습니다. 그 가게는 끝까지 내 편이었습니다.',{heart:6,fame:4}]],['경로당에서 할머니가 묻습니다. “당신 전에 우리 아들 재판한 사람이지?”',['맞다고 한다','“그때 우리 아들 말을 다 들어 줬어.” 할머니가 요구르트를 줬습니다.',{heart:7,fame:3}],['어떤 재판이었는지 묻는다','기억이 나지 않았습니다. 할머니는 날짜까지 알고 있었습니다.',{heart:5,stress:4,insight:3}]]]}},
 {id:'meet2',n:{law:'옛 동료',prof:'옛 동료',pol:'만남'},img:'ic-people',cost:1,any:[['재하가 삼겹살을 굽습니다. “우리 셋 중에 제대로 산 건 하늘이뿐이야.” 하늘이가 쌈을 싸다가 멈춥니다.',['맞다고 한다','하늘이가 쌈을 재하 입에 넣었습니다. 조용해졌습니다.',{stress:-12,heart:3}],['셋 다 아직 안 끝났다고 한다','재하가 잔을 들었습니다. 그날은 막차까지 있었습니다.',{stress:-10,fame:3}]],['예전 배석판사가 부장이 됐습니다. 커피를 사겠답니다.',['얻어 마신다','“이제 제가 가운데 앉아요.” 자세가 나를 닮았습니다. 나쁜 버릇까지요.',{heart:5,stress:-5}],['사건을 물어본다','배석이 웃으며 고개를 저었습니다. 잘 컸습니다.',{insight:4,stress:-3}]]]},
 {id:'home2',n:{law:'집에서',prof:'집에서',pol:'집에서'},img:'tile-family',cost:1,any:[['엄마가 분식집을 닫는다고 합니다. 벽에 붙은 종이들을 떼야 합니다.',['같이 뗀다','장학금 종이 뒤에 연필 글씨가 있었습니다. ‘우리 애.’ 날짜도 있었습니다.',{heart:7,stress:-8}],['사진으로 남긴다','엄마가 가운데 서고 나는 앞치마를 둘렀습니다. 간판이 여전히 너무 컸습니다.',{heart:5,stress:-10}]],['평일 낮에 집에 있습니다. 햇빛이 거실 어디까지 들어오는지 처음 알았습니다.',['햇빛을 따라 앉는다','세 번 자리를 옮겼습니다. 하루가 갔습니다.',{stress:-20}],['화분에 물을 준다','은결이가 보낸 화분입니다. 잎이 새로 났습니다.',{stress:-15,heart:3}]]]},
 {id:'body2',n:{law:'운동',prof:'운동',pol:'운동'},img:'ic-career',cost:1,any:[['의사가 하루 만 걸음을 걸으랍니다. 휴대폰이 숫자를 셉니다.',['다 걷는다','9,998에서 집에 도착했습니다. 현관에서 두 걸음 더 걸었습니다.',{body:7,stress:-5}],['반만 걷고 붕어빵을 산다','의사가 알면 안 됩니다. 팥이 뜨거웠습니다.',{body:3,stress:-9}]]]}
];
const KD={work:'work',street:'street',home2:'home',body2:'body',meet2:'meet'};
const act=id=>OUTACTS.find(a=>a.id===id),scene=a=>{const L=a.any||a.s[out().k];return (l=>l[(T().log['o_'+a.id]||0)%l.length])(root.VerdictCircle?.state()?.momGone?L.filter(x=>!/엄마/.test(x[0])):L)};
function homeOut(){const t=T(),d=state(),s=t.st,k=d.out.k,M=Mo(),q=pending(),pres=k==='pol'&&d.out.r===4,sites={law:'hero-studio',prof:'evidence-docs',pol:'courtroom'},line=(S.news||[])[0]?.title||'조용한 해입니다',g=S.judgeAvatar?.gender==='feminine'?'f':'m',a=age(),nx=track(d)[d.out.r+1];
 return `<section class="mo-hub pre out ${k}" aria-label="법정 밖의 인생"><div class="mo-top"><button data-action="dsLife"><small>${esc(S.name)} ›</small><b>${esc(postOf(d))}</b></button><div><small>나이</small><b>${a}세</b></div><div><small>${pres?'임기':'다음 자리'}</small><b>${pres?`${Math.min(5,yr()-d.out.since+1)}년째`:nx?esc(nx.n.replace('법무부 ','').replace(' 변호사','').replace('로스쿨 ','')):'정상'}</b></div><button data-action="bookOpen"><small>인물 도감 ›</small><b>${(S.fates||[]).length}명</b></button></div>
 <div class="mo-scene"><img class="bg" src="./art/${sites[k]}.jpg" alt=""><img class="me" src="./art/judge/${a<45?g+'-w':g+(a<60?1:2)}.webp" alt="${esc(S.name)}"><div class="mo-date"><b>${yr()}년</b><span>${yr()-d.left.year+1}년째</span></div>
  <div class="mo-right">${chip()}<button data-action="dsLife" class="${d.moved?'on':''}">인생 확률${d.moved?' ●':''}</button><button data-action="roomOpen">내 방</button><button data-action="retireAsk">그만 쉬고 싶다</button></div>${M.pop()}<div class="mo-news"><small>${yr()}년</small><b>${esc(String(line).slice(0,46))}</b></div></div>
 ${M.stats(s)}${M.strip(t)}
 <div class="mo-acts five">${OUTACTS.map(a=>`<button data-action="dsAct" data-k="${a.id}" ${t.ap<1||t.done[a.id]&&(!KD[a.id]||a.id==='meet2')?'disabled':''}><img src="./art/${a.img}.jpg" alt=""><b>${a.n[k]}</b><small>${t.done[a.id]?(a.id==='meet2'?'했어요':'한 번 더'):`${t.len||3}일`}</small></button>`).join('')}</div>
 <div class="mo-go one"><button class="next" data-action="${q?'dsNext':'dsYear'}">${q?'이야기 보기 ▶':'다음 해 ▶'}</button></div></section>`}
function openAct(id){if(id==='meet2'&&out()&&root.VerdictCircle&&T().ap>=1&&!T().done.meet2)return root.VerdictCircle.openAgenda();const a=act(id),t=T();if(a&&out()&&t.done[id]&&t.ap>0&&id!=='meet2'){const R=root.VerdictDays,h=t.hp;Mo().spend(1,KD[id]);const x=Mo().change(t.st,id==='work'?{law:4,fame:2,stress:4}:R.REP[KD[id]],R.RATE.judge*R.RATE.again*2);x.hp=Math.round(t.hp-h);ui.fl=Mo().FXhtml(x);save();render();return}if(!a||!out()||t.ap<1||t.done[id])return;ui.act=id;const s=scene(a);modal(a.n[out().k],`${J('echo')}<p class="fi-lead">${esc(s[0])}</p><div class="qk-opts">${s.slice(1).map((c,i)=>`<button class="qk-opt" style="--i:${i}" data-action="dsDo" data-i="${i}"><span><span>${esc(c[0])}</span></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="dismiss">그만두기</button>')}
function doAct(i){const id=ui.act,a=act(id),t=T();if(!a||!out()||t.ap<1||t.done[id])return;const c=scene(a)[i+1];if(!c)return;Mo().spend(1,KD[id]);t.done[id]=1;t.log['o_'+id]=(t.log['o_'+id]||0)+1;ui.act=null;const ch=Mo().change(t.st,c[2]);save();modal(a.n[out().k],`${J('echo')}${quote(c[1])}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,btn('hubGo','돌아가기 ▶'))}
function nextYear(){if(pending())return next();const t=T();for(let i=0;i<12&&!S.ended;i++)Mo().step();t.done={};t.st.stress=Math.max(0,t.st.stress-6);Mo().fresh();delete t.cold;if(S.ended)return root.VerdictFinale.open();if(!state().q.length)tick();save();pending()?next():Mo().hub()}

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,f={dsNext:next,dsPick:()=>pick(+el.dataset.i),dsOwn:()=>own(el.dataset.v),dsRoll:roll,dsAns:()=>answer(el.dataset.v),dsVote:voted,dsLife:life,dsAct:()=>openAct(el.dataset.k),dsDo:()=>doAct(+el.dataset.i),dsYear:nextYear,dsEnd:()=>{state().q=[];root.VerdictFinale.retire()}}[a];if(f){e.preventDefault();f();return}return before(e)};
root.VerdictDestiny={...api,state,out,tick,pending,chip,next,life,power,homeOut,yr,leave,post:()=>T()?.d?postOf(T().d):null};
})(typeof window!=='undefined'?window:globalThis);
