/* THE VERDICT v15.7 — the card that comes once (planner, 2026-12-28: "시대별로 중간중간 퀴즈 형식으로 배당 걸어서 … 자신 없으면 패스,
 * 확신 들면 맞추는 거야. 카드로 뜨고 그 순간 안 하면 다시 켤 수 없더라", "뜨기 전부터 설명 보고 후원이라던지").
 *  bets     among friends. Until 2026 the answer is what really happened; later it is thrown, and the talk at the table leans the right way
 *  patrons  somebody nobody knows yet. What is said about them is all there is; years later it shows
 *  winds    now and then everybody talks about one kind of firm (market.js): it lifts the good and the bad alike
 * Shown once and gone. Pure rules first (tests/wager.test.cjs). Saved in S.turn.g. Money is 만 원. Results checked: docs/REAL_EVENTS.md */
(root=>{
'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
/* [id, first year, half (0 spring · 1 autumn · 2 either), title, what is said at the table, [answer, 배당] …, which one, what was seen] */
const PAST=[
 ['pyeong',2011,1,'동계올림픽은 어디로','남아공 더반에서 2018년 개최지를 정합니다. 고시촌 식당 텔레비전에 다들 매달려 있습니다.',[['평창',2],['뮌헨',2.6],['안시',9]],0,'상자에서 종이가 나오고 두 글자가 불렸습니다. 식당 아주머니가 계란말이를 공짜로 돌렸습니다.'],
 ['ks11',2011,1,'2011년 한국시리즈','재하는 비룡, 하늘이는 사자랍니다. 진 쪽이 설거지입니다.',[['삼성',1.8],['SK',2.1]],0,'사자가 다섯 판 만에 끝냈습니다. 재하가 고무장갑을 꼈습니다.'],
 ['cl12',2012,0,'챔피언스리그 결승','뮌헨에서 뮌헨이 결승을 합니다. 상대는 감독이 시즌 중에 바뀐 팀입니다.',[['바이에른 뮌헨',1.6],['첼시',3]],1,'끝나기 2분 전에 머리로 넣고, 승부차기까지 갔습니다. 남의 집에서 우승했습니다.'],
 ['pr12',2012,1,'18대 대통령 선거','개표 방송을 틀어 놓고 다들 조용히 치킨을 먹습니다.',[['여당 후보',1.8],['야당 후보',2]],0,'밤 아홉 시쯤 화면에 유력이라는 글자가 떴습니다. 치킨이 식었습니다.'],
 ['cl13',2013,0,'챔피언스리그 결승','독일 팀끼리 런던에서 만났습니다.',[['바이에른 뮌헨',1.6],['도르트문트',2.9]],0,'89분에 골이 들어갔습니다. 하늘이가 라면 물을 엎었습니다.'],
 ['ws13',2013,1,'월드시리즈','빨간 양말과 빨간 새입니다. 보스턴 선수들은 다들 수염을 길렀습니다.',[['보스턴',1.8],['세인트루이스',2]],0,'여섯 판 만에 수염 난 사람들이 뛰어나왔습니다. 재하가 면도를 끊겠다고 했습니다.'],
 ['wc14',2014,1,'브라질 월드컵 우승','새벽 네 시 경기입니다. 옆방에서 벽을 두드립니다.',[['브라질',2.8],['독일',4],['아르헨티나',4.5],['스페인',5]],1,'준결승에서 개최국이 일곱 골을 먹었습니다. 결승 연장에서 한 골로 끝났습니다. 독일이었습니다.'],
 ['ks14',2014,1,'2014년 한국시리즈','홈런왕이 있는 팀과 3년 내리 우승한 팀입니다.',[['삼성',1.7],['넥센',2.2]],0,'4년 연속이었습니다. 하늘이는 이제 지겹다면서 웃었습니다.'],
 ['cl15',2015,0,'챔피언스리그 결승','남미 공격수 셋이 한 팀에 있습니다. 상대는 이탈리아의 늙은 문지기입니다.',[['바르셀로나',1.5],['유벤투스',3.6]],0,'셋 중 둘이 넣었습니다. 늙은 문지기는 오래 서 있었습니다.'],
 ['leic',2015,1,'영국 축구 우승팀','재하가 웃으며 말합니다. “지난 시즌 꼴찌 하다 겨우 살아남은 팀 있거든? 우승하면 50배 줄게.”',[['첼시',2.5],['아스널',5],['맨체스터 시티',3],['레스터 시티',50]],3,'이듬해 봄, 정말로 했습니다. 재하는 석 달 동안 나를 피해 다녔고, 할부로 갚았습니다.'],
 ['p12',2015,1,'프리미어12 우승','도쿄돔 준결승에서 9회에 뒤집었습니다. 이제 결승입니다.',[['한국',2],['미국',1.9]],0,'여덟 점을 내고 한 점도 안 줬습니다. 고시촌 골목에서 냄비 소리가 났습니다.'],
 ['go16',2016,0,'사람과 기계의 바둑','바둑 세계 챔피언이 컴퓨터와 다섯 판을 둡니다. 기사들은 사람이 다 이긴다고 합니다.',[['사람이 이긴다',1.4],['기계가 4승 1패',7],['기계가 5승 0패',6]],1,'네 번째 판, 78번째 수에서 기계가 흔들렸습니다. 한 판이었습니다. 그 한 판에 다들 울었습니다.'],
 ['ws16',2016,1,'월드시리즈','108년 동안 우승 못 한 팀이 올라왔습니다. 염소의 저주랍니다.',[['시카고 컵스',1.8],['클리블랜드',2.1]],0,'일곱 번째 판, 연장, 비까지 왔습니다. 108년이 끝났습니다. 관중석의 할아버지가 하늘을 봤습니다.'],
 ['us16',2016,1,'미국 대통령 선거','여론조사는 다 한쪽입니다. 신문사는 표지를 미리 만들어 놨답니다.',[['민주당 후보',1.2],['공화당 후보',4.5]],1,'점심 무렵 지도 색이 바뀌기 시작했습니다. 미리 만든 표지는 버려졌습니다.'],
 ['pr17',2017,0,'19대 대통령 선거','봄에 치르는 대선입니다. 벚꽃은 졌습니다.',[['그때 야당이던 쪽',1.2],['그때 여당이던 쪽',6]],0,'출구조사가 나오자 채널이 다 같은 얼굴이 됐습니다.'],
 ['ks17',2017,1,'2017년 한국시리즈','호랑이와 곰입니다. 하늘이가 노란 막대풍선을 샀습니다.',[['KIA',1.9],['두산',1.9]],0,'1대 0 완봉이 있었습니다. 하늘이 목소리가 사흘 동안 안 나왔습니다.'],
 ['wc18',2018,1,'한국 대 독일','조별 리그 마지막 경기입니다. 상대는 지난 대회 우승팀입니다. 아무도 기대를 안 합니다.',[['독일이 이긴다',1.2],['비긴다',7],['한국이 이긴다',18]],2,'추가 시간에 하나, 빈 골문에 또 하나. 옆 건물에서 모르는 사람이 만세를 불렀습니다.'],
 ['ks18',2018,1,'2018년 한국시리즈','정규 시즌에서 14경기 반이나 앞선 팀이 기다립니다.',[['두산',1.5],['SK',2.7]],1,'13회 연장에 홈런이 나왔습니다. 순위표는 아무 말도 하지 않았습니다.'],
 ['cl19',2019,0,'챔피언스리그 결승','한국 선수가 결승전 잔디를 밟습니다. 상대는 빨간 유니폼입니다.',[['토트넘',3.4],['리버풀',1.5]],1,'2분 만에 페널티킥이 나왔습니다. 새벽 여섯 시에 다들 말없이 출근 준비를 했습니다.'],
 ['os20',2020,0,'아카데미 작품상','반지하에 사는 가족 얘기가 후보에 올랐습니다. 자막 있는 영화가 받은 적은 한 번도 없습니다.',[['전쟁터를 달리는 영화',1.4],['반지하 영화',5],['남의 나라 다른 영화',8]],1,'봉투가 열리고 영어로 기생충이라는 제목이 불렸습니다. 부장님이 회의를 멈췄습니다.'],
 ['ks20',2020,1,'2020년 한국시리즈','창단 9년 된 팀입니다. 게임 회사가 주인입니다.',[['NC',1.8],['두산',2]],0,'우승 세리머니로 커다란 칼을 뽑았습니다. 게임에 나오는 칼이랍니다.'],
 ['vb21',2021,1,'여자 배구 8강','도쿄입니다. 주장 허벅지에 핏줄이 터졌습니다. 상대는 세계 4위입니다.',[['튀르키예',1.3],['한국',4.5]],1,'다섯 세트까지 갔습니다. “해 보자, 해 보자, 후회하지 말고.” 그 말을 다들 외웠습니다.'],
 ['eu21',2021,1,'유로 결승','집에서 하는 결승입니다. 55년 만이랍니다.',[['잉글랜드',1.9],['이탈리아',2]],1,'승부차기였습니다. 집주인이 울었습니다.'],
 ['pr22',2022,0,'20대 대통령 선거','새벽 두 시까지 아무도 모릅니다.',[['여당 후보',1.9],['야당 후보',1.9]],1,'0.7퍼센트였습니다. 택시 기사도 편의점 직원도 밤을 새운 얼굴이었습니다.'],
 ['kp22',2022,1,'한국 대 포르투갈','이겨도 다른 경기까지 봐야 합니다.',[['포르투갈',1.7],['비긴다',3.6],['한국',4.8]],2,'91분, 70미터를 달려서 다리 사이로 밀어 줬습니다. 그리고 다 같이 휴대폰 하나를 들여다봤습니다.'],
 ['wc22',2022,1,'카타르 월드컵 우승','마지막 월드컵이라는 선수가 있습니다.',[['브라질',3.6],['프랑스',4.5],['아르헨티나',5],['잉글랜드',7]],2,'3대 3, 승부차기. 서른다섯 살이 컵을 들고 이상한 검은 옷을 걸쳤습니다.'],
 ['wbc23',2023,0,'세계 야구 결승','마지막 타석에서 같은 팀 동료 둘이 투수와 타자로 만날지도 모릅니다.',[['일본',2],['미국',1.8]],0,'정말로 만났습니다. 헛스윙이었습니다. 만화도 그렇게는 안 그립니다.'],
 ['ks23',2023,1,'2023년 한국시리즈','29년 동안 못 뜯은 술이 있답니다. 구단 금고에 시계도 있답니다.',[['LG',1.7],['KT',2.2]],0,'29년 묵은 술이 열렸습니다. 다 증발해서 조금밖에 안 남았답니다.'],
 ['pa24',2024,1,'파리올림픽 금메달','48년 만에 제일 작은 선수단입니다. 목표가 다섯 개랍니다.',[['다섯 개 안팎',1.4],['아홉 개 안팎',4],['열셋 이상',14]],2,'총, 칼, 활이 다 했습니다. 열세 개였습니다. 다들 목표를 누가 정했느냐고 물었습니다.'],
 ['no24',2024,1,'노벨문학상','도박 사이트에 한국 사람 이름은 아래쪽에 있습니다.',[['중국 작가',5],['호주 작가',6],['한국 작가',20],['일본 작가',7]],2,'저녁 여덟 시에 이름이 불렸습니다. 서점 앞에 줄이 생겼습니다. 인쇄기가 주말에도 돌았습니다.'],
 ['ks24',2024,1,'2024년 한국시리즈','1차전이 비 때문에 이틀 걸렸습니다.',[['KIA',1.6],['삼성',2.4]],0,'하늘이가 7년 전 막대풍선을 꺼냈습니다. 바람이 아직 들어갔습니다.'],
 ['us24',2024,1,'미국 대통령 선거','이번에는 여론조사가 반반입니다.',[['민주당 후보',1.9],['공화당 후보',1.9]],1,'경합주 일곱 곳이 한 색으로 칠해졌습니다.'],
 ['cl25',2025,0,'챔피언스리그 결승','파리는 스타를 다 내보내고 올라왔습니다.',[['파리 생제르맹',1.7],['인터 밀란',2.3]],0,'다섯 골이었습니다. 한 골도 안 줬습니다.'],
 ['ws25',2025,1,'월드시리즈','캐나다 팀이 32년 만에 올라왔습니다.',[['다저스',1.7],['토론토',2.3]],0,'일곱 번째 판 연장까지 갔습니다. 캐나다 전체가 한숨을 쉬었답니다.'],
 ['wc26',2026,1,'북중미 월드컵 우승','48개 나라가 나왔습니다. 디펜딩 챔피언도 있습니다.',[['스페인',5],['프랑스',5.5],['아르헨티나',7],['브라질',8]],0,'연장 106분에 한 골. 스페인이었습니다. 진 팀 문지기가 열 번 넘게 막은 밤이었습니다.']];
/* later: [id, first year, every, title, talk, answers (chance 1–9), what was seen ({A} = the winner), hint for the right one] */
const NEXT=[
 ['ks',2027,2,'한국시리즈','실무관들이 돌아가며 묻습니다. “판사님은 어디예요?”',[['LG',5],['KIA',5],['한화',4],['롯데',2]],'{A} 선수들이 마운드에 쌓였습니다. 구내식당에 {A} 노래가 사흘 동안 나왔습니다.','{A} 투수들이 가을에 쉬고 올라온다'],
 ['cl',2027,3,'챔피언스리그 결승','동기 모임에서 새벽에 같이 보자고 합니다.',[['레알 마드리드',5],['파리 생제르맹',5],['아스널',4]],'종이꽃이 떨어졌습니다. {A} 주장이 컵을 거꾸로 들었습니다.','{A} 주전이 다 돌아왔다'],
 ['oly',2028,4,'여름 올림픽 한국 금메달','개막식을 틀어 놓고 배석들이 숫자를 적습니다.',[['일곱 개까지',5],['여덟에서 열한 개',5],['열두 개 이상',3]],'폐막식 날 세어 보니 {A}였습니다. 내기 종이가 냉장고에 한 달 붙어 있었습니다.','{A} 쪽이 맞다고 선수촌 식당 아주머니가 그랬다'],
 ['wc',2030,4,'월드컵 우승','온 법원이 커다란 종이에 대진표를 그렸습니다.',[['스페인',5],['브라질',5],['프랑스',5],['모로코',2]],'{A}였습니다. 대진표는 이면지가 됐습니다.','{A} 수비가 여섯 경기째 한 골만 줬다'],
 ['kwc',2030,4,'한국의 월드컵','조별 리그 마지막 경기 전날입니다.',[['16강에 간다',5],['짐을 싼다',5]],'결과는 이랬습니다. {A}. 다음 날 출근길이 조용했습니다. 다들 목이 쉬어서요.','코치가 “{A}”에 손목시계를 걸었다'],
 ['pres',2030,5,'대통령 선거','투표하고 나온 사람들이 도장 자국을 보여 줍니다.',[['여당 후보',5],['야당 후보',5]],'새벽에 결과가 나왔습니다. {A}였습니다. 아침 신문이 두꺼웠습니다.','{A} 쪽 골목에 밤늦게까지 불이 켜져 있었다'],
 ['nobel',2029,6,'올해 노벨문학상','서점 직원이 매대 하나를 비워 놓고 기다립니다.',[['칠레 시인',4],['한국 소설가',2],['케냐 극작가',4]],'{A}였습니다. 비워 둔 매대가 한 시간 만에 찼습니다.','번역가 친구가 {A} 책을 갑자기 다시 찍는다고 했다'],
 ['judge',2031,0,'사람 판사 대 기계 판사','같은 사건 백 건을 사람 셋과 기계가 따로 판결합니다. 방송국 카메라가 왔습니다.',[['사람이 더 맞힌다',5],['기계가 더 맞힌다',5]],'{A}. 사회자가 봉투를 읽었습니다. 방청석에서는 이긴 쪽보다 진 쪽에 박수가 길었습니다.','연습 때는 {A}였다고 한다'],
 ['mars',2039,0,'화성에 사람이 내린다','착륙까지 7분입니다. 통신이 끊기는 7분입니다.',[['무사히 내린다',6],['미뤄진다',4]],'7분 뒤 화면이 돌아왔습니다. {A}. 아무도 앉아 있지 않았습니다.','관제실 사람이 {A} 쪽으로 도시락을 시켰다'],
 ['uni',2036,0,'남북이 한 팀으로','탁구 결승입니다. 두 사람이 같은 셔츠를 입었습니다. 말투만 다릅니다.',[['금메달',4],['은메달',6]],'{A}이었습니다. 시상대에서 둘이 키를 맞추느라 한 명이 까치발을 들었습니다.','연습 파트너가 {A}이라고 말하고 다닌다'],
 ['whale',2033,7,'동해에 돌아온 고래','울산 앞바다에서 어미와 새끼가 보였답니다. 올해 몇 마리나 세게 될까요?',[['열 마리 아래',5],['열 마리 넘게',5]],'연구선이 돌아왔습니다. {A}였습니다. 신문 1면에 꼬리가 실렸습니다.','선장이 {A} 쪽에 건 걸 봤다']];
/* somebody unknown: [id, year, who, what is known, price, how it goes (P: fixed star/ok/none), months, the good news, a card, money back ×, fx] */
const PATRON=[
 ['film',2012,'냄새를 찍겠다는 감독','영화감독. 다음 이야기는 반지하와 언덕 위 집이랍니다. “돈이 모자라서 비 오는 장면을 하루에 찍어야 해요.”',15,'star',16,'트로피를 든 사람이 화면에서 말합니다. “끝까지 이름을 못 밝힌 투자자 여러분.” 우편함에 영화표 두 장이 와 있었습니다.',14,{heart:3,fame:1}],
 ['novel',2013,'고기를 안 먹는 여자 이야기','소설가. 6년 전 책이 다 안 팔렸답니다. 읽은 사람마다 며칠 말을 안 합니다. “번역할 돈이 조금 모자라요.”',10,'star',22,'먼 나라에서 상을 받았다는 뉴스가 나왔습니다. 초판 한 권이 왔습니다. 첫 장에 내 이름이 한자로 적혀 있었습니다.',9,{heart:5,insight:2}],
 ['idol',2014,'지하 연습실의 다섯 명','아이돌 연습생. 노래보다 사과를 더 잘합니다. 대표가 전화를 두 번에 한 번만 받습니다.',20,'none',8,'','',{heart:1}],
 ['noodle',2013,'눈물 나게 매운 라면','식품 연구원. 시식하던 직원 셋이 울었습니다. “외국 사람들이 이걸 먹고 영상을 찍을 거예요.” 다들 웃었습니다.',20,'star',20,'지구 반대편에서 고등학생들이 그 라면을 먹고 우는 영상이 돌았습니다. 상자 열두 개가 왔습니다. 물도 같이요.',12,{stress:-6}],
 ['game',2015,'혼자 만드는 게임','대학교 휴학생. 섬에서 순무를 심는 게임이랍니다. 화면을 보여 주는데 자꾸 멈춥니다.',15,'ok',10,'순무 게임이 나왔습니다. 만든 사람들 이름 맨 끝에 내 이름이 있습니다. 3,000명이 해 봤답니다.',1.4,{stress:-6}],
 ['walk',2027,'다리를 다친 무용수','무대에 다시 서고 싶답니다. 의사는 고개를 저었습니다. 연습실 바닥에 땀자국이 사람 모양입니다.',200],
 ['chef',2028,'산나물만 쓰는 요리사','스물넷입니다. 식당 자리는 버스 종점입니다. 된장이 할머니 것보다 오래됐습니다.',300],
 ['coder',2029,'말 못 하는 아이의 목소리','동생이 말을 못 해서 만들기 시작했답니다. 동생이 옆에서 고개를 끄덕입니다.',300],
 ['poet',2030,'택배 상자에 쓰는 시','낮에는 배달을 합니다. 상자 뒷면에 쓴 시가 이백 편입니다. 맞춤법이 가끔 틀립니다.',80],
 ['violin',2032,'시장 골목의 바이올린','생선 가게 아이입니다. 악기를 빌려서 켭니다. 손님들이 거스름돈 받는 걸 잊습니다.',400],
 ['swim',2034,'숨을 오래 참는 아이','섬에서 왔습니다. 물속에서 3분을 웃고 있습니다. 코치는 없습니다.',200],
 ['farm',2036,'물 없이 크는 벼','박사 과정 9년째입니다. 화분이 전부 말라 있는데 하나만 초록색입니다.',500],
 ['toon',2039,'지하철에서 그리는 만화','한 칸에 사람이 백 명씩 나옵니다. 아무도 같은 표정이 아닙니다. 연재는 거절당했답니다.',120],
 ['robot',2043,'고장 난 인형을 고치는 사람','로봇을 만들다 그만뒀답니다. 이제 아이들 인형에 심장 소리를 넣습니다.',250],
 ['song',2048,'노래를 거꾸로 만드는 사람','끝부터 만든답니다. 들어 보면 처음 듣는데 아는 노래 같습니다.',200]];
const GOOD={walk:'극장 앞에 줄이 섰습니다. 마지막 장면에서 무용수가 다친 다리로 섰습니다. 무대 인사에서 내 자리를 정확히 봤습니다.',chef:'별을 받았답니다. 종점 버스가 증편됐습니다. 식당 벽에 ‘첫 손님 자리’라고 적힌 의자가 있습니다.',coder:'전화가 왔습니다. 처음 듣는 목소리입니다. “안녕하세요. 동생이에요.” 기계 목소리인데 떨렸습니다.',poet:'시집이 석 달째 1위랍니다. 택배가 왔습니다. 상자 뒷면에 나한테 쓴 시가 있습니다. 맞춤법이 하나 틀렸습니다.',violin:'콩쿠르 결선 생중계를 시장 텔레비전으로 봤습니다. 이름이 불리자 생선 가게 주인이 앞치마로 얼굴을 덮었습니다.',swim:'세계 신기록이랍니다. 물에서 나온 아이가 카메라에 대고 말했습니다. “판사님, 저 이제 코치 있어요.”',farm:'비가 안 온 해에 그 벼만 섰습니다. 쌀 한 가마가 왔습니다. 물을 조금만 넣으라고 적혀 있습니다.',toon:'열두 나라에서 드라마가 된답니다. 3화 배경에 법복 입은 사람이 지하철에서 졸고 있습니다. 나입니다.',robot:'소아병동마다 그 인형이 하나씩 놓였답니다. 심장 소리는 만든 사람 엄마 거랍니다.',song:'라디오만 켜면 그 노래입니다. 가사 끝, 그러니까 처음에 내 사건번호가 들어 있습니다.'};
const MAYBE='엽서가 왔습니다. 크게 되지는 않았답니다. 그래도 아직 하고 있답니다. 보탠 돈은 조금 보태서 돌려줬습니다.',NONE='몇 해 만에 길에서 만났습니다. 지금은 다른 일을 한답니다. 그때가 제일 좋았다고, 고맙다고 했습니다. 돈 얘기는 서로 안 했습니다.';
/* two things heard about them; the better they are the more often it is good */
const SAY=[['연습한 날짜를 벽에 적어 뒀는데 빈칸이 없었습니다.','약속 시간에 한 시간 늦었습니다. 늘 그런답니다.'],['돈 얘기보다 만든 걸 먼저 보여 줬습니다.','만든 건 못 보여 주고 계획만 길게 말했습니다.'],['같이 하던 사람이 아직 옆에 있습니다.','같이 하던 사람 셋이 다 떠났답니다.']];
const fateOf=(seed,id)=>{const p=PATRON.find(x=>x[0]===id);if(p[5]&&typeof p[5]==='string')return p[5];const r=hash(seed,'pf',id);return r<.27?'star':r<.6?'ok':'none'};
const heard=(seed,id,insight)=>{const f=fateOf(seed,id),p={star:.88,ok:.55,none:.2}[f];return [0,1,2].sort((a,b)=>hash(seed,'po',id,a)-hash(seed,'po',id,b)).slice(0,1+(insight>=45)+(insight>=62)).map(i=>SAY[i][hash(seed,'ps',id,i)<p?0:1])};
const payBack=(seed,id,a)=>{const p=PATRON.find(x=>x[0]===id),f=fateOf(seed,id);return Math.round(a*(typeof p[8]==='number'?p[8]:f==='star'?5+hash(seed,'pb',id)*6:f==='ok'?1.15:0))};
/* a later bet: the answer thrown by its chances, the table pays a little less than fair, the hint is right more often to a good ear */
function later(seed,id,year,insight=50){const n=NEXT.find(x=>x[0]===id),sum=n[5].reduce((a,x)=>a+x[1],0);let r=hash(seed,'bet',id,year)*sum,win=0;for(;win<n[5].length-1&&(r-=n[5][win][1])>0;win++);
 const ans=n[5].map(([l,c])=>[l,Math.round(sum/c*.93*10)/10]),ok=hash(seed,'hint',id,year)<cap(.3+insight*.005,.4,.75);let h=win;if(!ok){const L=ans.map((_,i)=>i).filter(i=>i!==win);h=L[Math.floor(hash(seed,'hx',id,year)*L.length)]}
 return {id,year,title:n[3],talk:n[4],ans,win,seen:put(n[6],ans[win][0]),hint:put(n[7],ans[h][0])}}
const put=(t,a)=>t.replace(/\{A\}(였|이었)/g,(_,j)=>a+(/[가-힣]$/.test(a)&&(a.charCodeAt(a.length-1)-0xAC00)%28>0?'이었':'였')).replace(/\{A\}/g,a);
const past=id=>{const p=PAST.find(x=>x[0]===id);return p&&{id,year:p[1],title:p[3],talk:p[4],ans:p[5],win:p[6],seen:p[7]}};
/* what may come up at this moment. half: 0 spring, 1 autumn */
function pool(year,half,seen=[]){const y=Math.floor(year),L=[];for(const p of PAST)if(y<2027&&p[1]===y&&(y>=2019||p[2]===half)&&!seen.includes(p[0]))L.push(['bet',p[0]]);
 for(const n of NEXT)if(y>=n[1]&&(n[2]?(y-n[1])%n[2]===0:y<n[1]+3)&&!seen.includes(n[2]?n[0]+y:n[0]))L.push(['bet',n[0]]);
 for(const p of PATRON)if(y>=p[1]&&y<p[1]+3&&!seen.includes(p[0]))L.push(['pat',p[0]]);return L}
/* stakes: a meal, a proper bet, a lot. For a judge the last one is no longer a pastime (형법 246조: 일시오락 정도에 불과한 경우는 예외) */
const STAKE=(year,robe)=>robe?[5,30,150].map(n=>Math.round(n*Math.pow(1.025,year-2027))):[2,8,25];
const api={PAST,NEXT,PATRON,GOOD,SAY,fateOf,heard,payBack,later,past,pool,STAKE,put,hash};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,pre=()=>T()?.pre||null,G=()=>T().g??={seen:[],at:-9,n:0,w:0,sum:0,pat:[]};
const seed=()=>G().seed??=Math.floor(Math.random()*1e9),won=n=>Mk().won(n),now=()=>pre()?pre().t:T().m;
const J=k=>`<i data-juice="${k}" hidden></i>`,FX=d=>`<p class="mo-fx">${Mo().FXhtml(d)}</p>`,quote=t=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>`;
const done=()=>`<button class="btn primary full" data-action="hubGo">${pre()?'돌아가기':'집무실로'} ▶</button>`;
/* called when a month or a term has just begun and nothing else asks for attention */
function pop(){const t=T();if(!t||S.ended||root.VerdictDestiny?.out?.())return false;const g=G(),p=pre();if(!p&&!S.run?.n)return false;const n=now(),gap=p?1:5;if(g.pre!==!!p){g.pre=!!p;g.at=p?n-1:n-3}if(n-g.at<gap||hash(seed(),'pop',n,!!p)>(p?.62:.4))return false;
 const y=Mk().year(),half=p&&p.t<16?p.t%2:0,L=pool(y,half,g.seen);if(!L.length)return false;const bets=L.filter(x=>x[0]==='bet'),pats=L.filter(x=>x[0]==='pat'),from=pats.length&&(!bets.length||hash(seed(),'kind',n)<.35)?pats:bets,[k,id]=from[Math.floor(hash(seed(),'pick',n)*from.length)];
 g.at=n;const nx=NEXT.find(x=>x[0]===id);g.seen.push(k==='bet'&&nx?.[2]?id+Math.floor(y):id);g.seen=g.seen.slice(-90);ui.wg={k,id,y:Math.floor(y)};save();k==='bet'?bet():patron();return true}
const stamp=t=>`<span class="wg-once">${t}</span>`;
const cur=()=>{const x=ui.wg;if(!x)return null;return NEXT.some(n=>n[0]===x.id)?later(seed(),x.id,x.y,T().st.insight):past(x.id)};
function bet(){const b=cur();if(!b)return;const robe=!pre();modal(b.title,`${J('witness')}<div class="wg-top"><b>${b.year}</b><span>${robe?'구내식당 내기':'자취방 내기'}</span>${stamp('지금 한 번뿐')}</div><p class="fi-lead">${esc(b.talk)}</p>${b.hint?`<p class="wg-hint">${esc(b.hint)}는 말이 들립니다.</p>`:''}<div class="wg-odds">${b.ans.map(([l,o],i)=>`<button type="button" data-action="wgPick" data-i="${i}" style="--i:${i}"><span>${esc(l)}</span><b>${o}배</b></button>`).join('')}</div>`,'<button class="qk-close" data-action="wgPass">자신 없으니 넘긴다</button>')}
function pick(i){const b=cur(),y=Mk().year(),robe=!pre(),st=STAKE(y,robe);if(!b?.ans[i])return;ui.wg.i=i;const [l,o]=b.ans[i];modal(b.title,`${J('echo')}<p class="fi-lead"><b>${esc(l)}</b>에 얼마를 걸까요?</p><div class="qk-opts">${st.map((a,k)=>`<button class="qk-opt" style="--i:${k}" data-action="wgBet" data-i="${k}" ${Mk().have()<a?'disabled':''}><span><span>${won(a)}</span><b>맞히면 ${won(Math.round(a*o))}${robe&&k===2?' · 판사한테는 큰돈이에요':''}</b></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="wgPass">그만둔다</button>')}
function play(k){const b=cur(),x=ui.wg,robe=!pre(),a=STAKE(Mk().year(),robe)[k];if(!b||x.i===undefined||!a||Mk().have()<a)return;ui.wg=null;const [l,o]=b.ans[x.i],hit=x.i===b.win,back=hit?Math.round(a*o):0,g=G();Mk().pay(a-back);g.n++;if(hit)g.w++;g.sum+=back-a;const big=robe&&k===2,d=Mo().change(T().st,{stress:(hit?-6:4)+(big?3:0),...(hit&&o>=4?{insight:2}:{}),...(big?{fame:-3}:{})});if(hit&&o>=10)root.VerdictCircle?.note?.(`${b.title}, ${o}배를 맞힌 날`);save();
 modal(b.title,`${J(hit?'verdict':'flip')}<div class="wg-res ${hit?'hit':''}"><small>결과</small><b>${esc(b.ans[b.win][0])}</b><em>${hit?`+${won(back-a)}`:`−${won(a)}`}</em></div>${quote(b.seen)}${FX(d)}${big?'<p class="small">실무관이 액수를 듣고 입을 막았어요. 밥내기까지는 놀이지만 여기부터는 말이 나와요.</p>':''}<p class="small">지금까지 ${g.n}번 걸어 ${g.w}번 맞혔어요.</p>`,done())}
function pass(){const b=cur(),k=ui.wg?.k;ui.wg=null;save();if(k==='pat'||!b)return root.VerdictMonth.hub();modal(b.title,`${J('echo')}<div class="wg-res"><small>결과</small><b>${esc(b.ans[b.win][0])}</b></div>${quote(b.seen)}<p class="small">걸지 않은 내기예요.</p>`,done())}
function patron(){const p=PATRON.find(x=>x[0]===ui.wg?.id);if(!p)return;const robe=!pre(),c=cost(p),H=heard(seed(),p[0],T().st.insight);modal(p[2],`${J('witness')}<div class="wg-top pat"><b>후원</b><span>아직 아무도 모르는 사람</span>${stamp('지금 한 번뿐')}</div><p class="fi-lead">${esc(p[3])}</p><ul class="ci-list">${H.map(h=>`<li><span>${esc(h)}</span></li>`).join('')}</ul>${robe&&H.length<3?'<p class="small">통찰이 높을수록 더 많이 보여요.</p>':''}`,`<div class="t4-stack"><button class="btn primary full" data-action="wgHelp" ${Mk().have()<c?'disabled':''}>${won(c)} 보탠다 ▶</button><button class="qk-close" data-action="wgPass">악수만 하고 온다</button></div>`)}
const cost=p=>p[1]<2027?p[4]:Mk().price('give',p[4],Mk().year());
function help(){const p=PATRON.find(x=>x[0]===ui.wg?.id),c=p&&cost(p);if(!p||Mk().have()<c)return;ui.wg=null;Mk().pay(c);const g=G(),y=Mk().year();g.pat.push([p[0],c,y+(p[6]?p[6]/2:2.5+hash(seed(),'due',p[0])*5)]);const d=Mo().change(T().st,{heart:3,stress:-4});save();modal(p[2],`${J('order')}${quote('봉투를 받은 손이 두 번 고개를 숙였습니다. 이름을 물어서 말해 줬습니다. 수첩 첫 장에 적었습니다.')}${FX(d)}<p class="small">어떻게 됐는지는 몇 해 뒤에 알게 돼요.</p>`,done())}
/* years later (from circle.js, once a month) */
function month(){const g=T().g;if(!g)return;const y=Mk().year(),q=root.VerdictDestiny.state().q;const i=g.pat.findIndex(x=>!x[3]&&y>=x[2]);if(i>=0){g.pat[i][3]=1;q.push(['c','wgback',g.pat[i][0]])}}
const found=id=>G().pat.find(x=>x[0]===id);
function show(q){const id=q[2],p=PATRON.find(x=>x[0]===id),h=found(id),f=fateOf(seed(),id);root.VerdictDestiny.state().q.shift();if(!p||!h){save();return root.VerdictDestiny.next()}const back=payBack(seed(),id,h[1]);S.cash+=back;const d=Mo().change(T().st,f==='star'?{...(p[9]||{heart:5,fame:3}),stress:-12}:f==='ok'?{heart:2,stress:-5}:{heart:3}),t=f==='star'?(p[7]||GOOD[id]):f==='ok'?(p[7]||MAYBE):NONE;if(f==='star')root.VerdictCircle.note(`${p[2]}, 이름이 불린 날`);save();
 modal(p[2],`${J(f==='star'?'verdict':'echo')}${quote(t)}${back?`<p class="cr-result">${won(h[1])}이 ${won(back)}이 되어 돌아왔습니다.</p>`:''}${FX(d)}`,`<button class="btn primary full" data-action="dsNext">${root.VerdictDestiny.pending()?'계속':'집무실로'} ▶</button>`)}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+(el?.dataset.i??0);if(el?.disabled||!/^wg/.test(a||'')||!T())return before(e);const f={wgPick:()=>pick(i),wgBet:()=>play(i),wgPass:pass,wgHelp:help}[a];if(f){e.preventDefault();f();return}return before(e)};
root.VerdictWager={...api,pop,month,show,title:q=>PATRON.find(x=>x[0]===q[2])[2],sub:()=>'몇 해 전 그 사람',state:()=>S.turn?.g||null,open:(k,id,y)=>{ui.wg={k,id,y};k==='bet'?bet():patron()}};
})(typeof window!=='undefined'?window:globalThis);
