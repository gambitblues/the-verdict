/* THE VERDICT v15 — the years of study as a place (planner, 2026-12-27: "수강신청도 하고 그래서 전문분야도 정해지고, 만나게
 * 되는 사람들, 여행"). A map with faces on it, a timetable that slowly becomes a specialty, people whose ring fills, and a
 * departures board. Plain data and pure rules (tests/prologue.test.cjs); month.js draws them. Saved in S.turn:
 *  fields {crim:n…} · aff {person:n} · seen {person:term} · won (만 원) · been [trip] · reg {term:[course]} */
(root=>{
'use strict';
const FIELD={crim:['형사','#ff7a66',['homicide','sexual','violence']],civil:['민사','#6fa8ff',['civil','property']],family:['가족','#ff9fb5',['family']],corp:['기업·금융','#d9b36a',['financial','professional']],tech:['과학수사','#5fd3c0',['reputation']],human:['인권·공공','#b79cff',['public']]};
/* slot: when it meets — two at the same time cannot be taken. hot: everybody wants it. who: somebody sits there */
const COURSES=[
 ['형법총론','정무영 교수 · 지각하면 문을 잠근다','crim','월 1',{law:7},{hot:1,who:'sechan'}],['범죄심리학','전직 프로파일러','crim','화 2',{insight:7},{hot:1,who:'danbi'}],['교정학 답사','교도소에 가는 유일한 수업','crim','금 1',{heart:5,insight:3},{}],
 ['민법총칙','법대생의 첫 번째 벽','civil','월 1',{law:8},{who:'dohyeong'}],['부동산과 법','등기부등본을 읽는다','civil','수 2',{law:5,insight:3},{who:'dohyeong'}],['계약서 쓰기','실제 계약서를 고쳐 본다','civil','목 1',{law:6},{}],
 ['가족법','이혼, 상속, 양육','family','화 2',{law:4,heart:4},{who:'jinsol'}],['아동과 법','보호소 실습이 있다','family','목 2',{heart:7},{who:'jinsol'}],['상담의 기술','듣기만 하는 연습','family','금 1',{heart:6,insight:2},{who:'danbi'}],
 ['회사법','졸면 주식 얘기가 지나간다','corp','수 1',{law:6},{who:'eunyul'}],['회계 읽는 법','숫자 속 거짓말 찾기','corp','월 2',{insight:7},{hot:1,who:'eunyul'}],['경제 범죄','보이스피싱부터 분식회계까지','corp','목 2',{insight:4,law:4},{}],
 ['디지털 증거','지운 파일을 살려 본다','tech','수 1',{insight:6,law:2},{hot:1,who:'narae'}],['법의학 입문','비위가 약하면 비추천','tech','화 1',{insight:7},{}],['통계와 재판','확률은 유죄를 말해 주지 않는다','tech','금 2',{insight:5,law:3},{who:'narae'}],
 ['헌법','한 조문을 한 달 동안 읽는다','human','화 1',{law:7},{who:'sori'}],['인권 현장','매주 다른 곳에서 만난다','human','수 2',{heart:7},{who:'sori'}],['법과 문학','소설 속 재판을 다시 한다','human','월 2',{heart:4,insight:4},{hot:1,who:'danbi'}],
 ['교양 볼링','법과 상관없음. 재미있음','','목 1',{body:6,stress:-8},{hot:1,who:'sechan'}],['새벽 요가','여덟 시 수업','','금 2',{body:4,stress:-10},{}]
].map((c,i)=>({id:i,n:c[0],d:c[1],f:c[2],slot:c[3],fx:c[4],hot:!!c[5].hot,who:c[5].who||null}));
/* outside a campus one seminar is chosen a term */
const SEMINAR=[['성범죄 전담 연구반','crim',{law:5,heart:3}],['강력사건 기록반','crim',{insight:6}],['의료소송 연구반','civil',{law:6}],['건설·부동산반','civil',{law:5,insight:2}],['소년·가정 연구반','family',{heart:7}],['금융조세반','corp',{law:5,insight:3}],['디지털 포렌식반','tech',{insight:7}],['재심·인권 연구반','human',{heart:5,law:3}]].map((c,i)=>({id:100+i,n:c[0],d:'',f:c[1],slot:'',fx:c[2],hot:false,who:null}));
/* people: [name, what they are, face, what they become, field, three scenes]. scene = [text, [choice, result, effects] ×2] */
const PEOPLE={
 sechan:['박세찬','경찰행정학과','m1-0','강력계 형사','crim',[
  ['세찬이는 신발 끈을 두 번 묶습니다. “뛰다가 풀리면 놓치거든.” 아직 아무도 쫓아 본 적은 없습니다.',['같이 뛴다','운동장 열 바퀴. 여덟 바퀴째 세찬이가 등을 밀어 줬습니다.',{body:6}],['누굴 쫓을 거냐고 묻는다','“우리 누나 가방 들고 튄 놈.” 7년 전 일이라고 했습니다.',{heart:4,insight:3}]],
  ['세찬이가 순경 시험에 떨어졌습니다. 체력은 1등이었는데 법 과목이 문제였답니다.',['매주 가르쳐 준다','세찬이가 외우는 법은 특이했습니다. 조문마다 발차기를 하나씩 붙였습니다.',{law:6,heart:3}],['고기를 사 준다','4인분을 혼자 먹고 말했습니다. “됐다. 다시 한다.”',{heart:5,stress:-5}]],
  ['경찰 제복을 처음 입은 날, 세찬이가 찾아왔습니다. 모자가 조금 큽니다. “나 체포하면 네가 재판하는 거지?”',['그땐 봐주는 거 없다고 한다','“당연하지. 나도 증거 똑바로 가져올게.” 세찬이가 경례를 했습니다. 각도가 안 맞았습니다.',{law:3,fame:3,heart:3}],['같이 사진을 찍는다','사진 속 세찬이는 신발 끈이 풀려 있었습니다.',{heart:6,stress:-6}]]]],
 narae:['고나래','컴퓨터공학과','f1-1','디지털 포렌식 분석관','tech',[
  ['나래는 노트북 두 대를 동시에 씁니다. 하나는 고장 났는데 버리지 않습니다. “얘가 지운 게 아직 다 살아 있어서.”',['뭐가 있냐고 묻는다','돌아가신 할아버지 목소리 파일이었습니다. 3초짜리. 나래는 복구에 2년 걸렸다고 했습니다.',{heart:5,insight:3}],['내 휴대폰도 봐 달라고 한다','지운 사진 400장이 나왔습니다. 하나도 지울 게 아니었습니다.',{insight:6}]],
  ['나래가 밤새 만든 프로그램을 누가 자기 이름으로 냈습니다. 증거는 저장 시각 1초 차이뿐입니다.',['같이 교수실에 간다','1초를 설명하는 데 40분 걸렸습니다. 교수가 안경을 벗었습니다. 이름이 돌아왔습니다.',{law:4,insight:5}],['로그를 더 찾는다','커피 자국까지 맞춰 봤습니다. 상대가 먼저 사과했습니다.',{insight:7}]],
  ['“나 국과수 붙었어.” 나래가 고장 난 노트북을 드디어 고쳤다고 합니다. 할아버지 파일은 7초로 늘었습니다.',['들려 달라고 한다','“나래야, 밥은.” 거기까지였습니다. 둘이 한 번 더 들었습니다.',{heart:7}],['나중에 증거로 만나자고 한다','“판사님, 제 보고서는 쉽게 쓸게요.” 나래는 약속을 지키는 사람이었습니다.',{insight:5,law:3}]]]],
 eunyul:['차은율','경영학과','m1-13','기업 총수','corp',[
  ['은율이는 학생식당에서 제일 비싼 돈가스를 시키고 반을 남깁니다. 기사가 주차장에서 기다립니다. “여기 사람들은 나한테 다 존댓말을 해. 너는 왜 안 해?”',['동갑이잖아','은율이가 남긴 돈가스를 다 먹었습니다. 그 뒤로 반말을 듣고 싶을 때마다 나를 찾았습니다.',{heart:4,fame:2}],['존댓말을 해 준다','“아, 진짜.” 은율이가 처음으로 크게 웃었습니다.',{stress:-6,heart:3}]],
  ['“우리 회사가 하청업체 돈을 안 줬대. 아버지는 관행이라는데.” 은율이가 서류를 식판 밑에 숨겨 왔습니다.',['관행이 아니라 불법이라고 한다','은율이가 오래 말이 없었습니다. 한 달 뒤 하청업체에 돈이 들어갔고, 은율이 카드는 끊겼습니다.',{law:5,heart:3}],['누가 못 받았는지 묻는다','둘이 공장에 갔습니다. 사장님은 월급을 자기 차를 팔아 줬다고 했습니다. 은율이는 돌아오는 길에 토했습니다.',{heart:6,insight:3}]],
  ['은율이가 이사회에 들어간 날 전화했습니다. “나 이제 돈가스 안 남겨.”',['언젠가 법정에서 보지 말자고 한다','“그래. 근데 혹시 보면, 봐주지 마.” 농담처럼 말했는데 농담이 아니었습니다.',{law:4,fame:3}],['학생식당에 가자고 한다','양복 입고 줄을 섰습니다. 돈가스는 500원 올라 있었습니다.',{stress:-8,heart:4}]]]],
 jinsol:['배진솔','사회복지학과','f1-3','아동보호소 소장','family',[
  ['진솔이 가방에는 늘 작은 양말이 들어 있습니다. “보호소 애들은 양말을 잘 잃어버려. 급하게 나와서.”',['같이 가 본다','여섯 살 아이가 내 손가락을 잡고 안 놨습니다. 세 시간 동안 왼손으로 그림을 그렸습니다.',{heart:7}],['양말을 한 묶음 산다','진솔이가 짝을 다 바꿔 놨습니다. “짝짝이가 더 안 잃어버려.”',{heart:5,insight:2}]],
  ['보호소에 있던 아이가 집으로 돌아가게 됐습니다. 진솔이는 반대했는데 법원이 보냈답니다. “서류에는 문제가 없었대.”',['그 서류를 같이 읽는다','‘아이가 웃지 않음’이라는 한 줄이 맨 뒤에 있었습니다. 아무도 안 읽은 줄이었습니다.',{insight:6,law:3}],['아이네 동네에 가 본다','놀이터에서 아이를 봤습니다. 한여름인데 긴소매였습니다. 진솔이가 신고했습니다.',{heart:6,insight:4}]],
  ['진솔이가 작은 보호소를 열었습니다. 벽에 양말이 만국기처럼 걸려 있습니다. 전부 짝짝이입니다.',['못을 박아 준다','비뚤어졌습니다. 진솔이가 그대로 두자고 했습니다.',{heart:6,body:2}],['후원자를 구해 온다','은행에서 거절당하고 분식집에서 구했습니다. 엄마가 매달 어묵을 보내기로 했습니다.',{heart:5,fame:3}]]]],
 dohyeong:['민도형','법학과 복학생','m2-3','공인중개사 겸 집주인','civil',[
  ['스물일곱 살 복학생 도형 선배는 수업에 등기부등본을 들고 옵니다. “책은 거짓말을 해도 등기는 안 해. 아니다, 등기도 해.”',['등기 보는 법을 배운다','빨간 줄 세 개가 그어진 집을 보여 줬습니다. 자기가 살던 집이었습니다.',{law:5,insight:4}],['밥을 얻어먹는다','순대국을 먹으며 전세 사기 당한 얘기를 들었습니다. 웃으면서 했는데 숟가락을 안 들었습니다.',{heart:6}]],
  ['도형 선배가 자기를 속인 집주인을 찾았습니다. 요양원에 있답니다. “가서 뭐라고 하지?”',['같이 간다','집주인은 선배를 못 알아봤습니다. 선배는 한참 있다가 이불을 덮어 주고 나왔습니다.',{heart:7,stress:4}],['소송을 도와준다','이겼습니다. 받을 돈은 없었습니다. 선배는 판결문을 액자에 넣었습니다.',{law:7}]],
  ['도형 선배가 부동산을 차렸습니다. 유리창에 ‘위험한 집은 안 팝니다’라고 써 붙였습니다.',['첫 손님이 된다','선배가 보여 준 네 집 중 세 집을 선배가 직접 말렸습니다.',{insight:5,heart:3}],['간판 글씨를 골라 준다','너무 커서 옆 가게 간판을 가렸습니다. 첫 분쟁이었습니다. 떡으로 풀었습니다.',{stress:-7,heart:3}]]]],
 sori:['이소리','수어 동아리 회장','f1-2','인권 변호사','human',[
  ['소리는 귀가 들리지 않습니다. 입 모양을 읽습니다. 화이트보드에 씁니다. ‘천천히 말하지 마세요. 그게 더 어려워요.’',['수어를 하나 배운다','‘고맙습니다’를 배웠는데 손목 방향이 틀려서 ‘수고했다’가 됐습니다. 소리가 배를 잡고 웃었습니다.',{heart:7}],['보드에 답을 쓴다','‘네 글씨 엉망이네.’ 소리가 별 한 개를 그려 줬습니다. 다섯 개 만점에요.',{heart:5,stress:-4}]],
  ['소리가 경찰서에 증인으로 갔는데 통역이 없어서 두 시간을 그냥 앉아 있었답니다. 조서에는 ‘진술 거부’라고 적혔습니다.',['고치러 같이 간다','조서 한 줄 바꾸는 데 엿새 걸렸습니다. ‘진술할 수 없었음.’ 소리가 그 종이를 코팅했습니다.',{law:6,heart:4}],['학교 신문에 쓴다','하늘이가 1면에 실었습니다. 다음 달 경찰서에 화상 통역기가 생겼습니다.',{fame:5,heart:4}]],
  ['소리가 변호사가 됐습니다. 첫 재판에서 통역사가 늦자 판사가 말했답니다. “그럼 기다리죠.” 소리가 보드에 씁니다. ‘너도 그런 판사 해.’',['약속한다','새끼손가락을 걸었습니다. 수어로도 똑같은 뜻이었습니다.',{heart:8}],['별 몇 개냐고 묻는다','소리가 별 네 개를 그렸습니다. ‘하나는 나중에.’',{heart:5,stress:-6}]]]],
 danbi:['최단비','연극부','f1-7','배우','human',[
  ['단비는 거짓말을 연습합니다. “무대에서 들키면 안 되잖아. 자, 셋 중에 하나는 거짓말이야. 맞혀 봐.”',['눈을 본다','틀렸습니다. “눈은 다들 연습해. 발을 봐.” 단비 발끝이 문 쪽을 향해 있었습니다.',{insight:8}],['그냥 찍는다','맞았습니다. 단비가 더 놀랐습니다. 그 뒤로 운이라고 우깁니다.',{insight:3,stress:-6}]],
  ['단비가 오디션에서 아흔아홉 번째 떨어졌습니다. 백 번째를 앞두고 대본을 던집니다. 피고인 역할입니다.',['내가 판사를 해 준다','“왜 그랬습니까.” 단비가 3분 동안 말을 안 했습니다. 연기인 줄 알았는데 울고 있었습니다.',{insight:5,heart:4}],['진짜 재판을 보러 간다','방청석에서 피고인의 손을 봤습니다. 단비는 손만 스무 장 그렸습니다. 백 번째에 붙었습니다.',{insight:6,law:2}]],
  ['단비가 텔레비전에 나옵니다. 판사 역할입니다. 전화가 옵니다. “어때, 나 진짜 같아?”',['발끝이 문 쪽이었다고 한다','수화기 너머로 비명이 들렸습니다. 다음 회부터 고쳤더군요.',{insight:6,stress:-6}],['내가 너한테 배운 거라고 한다','단비가 잠깐 조용했습니다. “아, 나 지금 우는 거 연기 아니다.”',{heart:6,fame:2}]]]],
 oh:['오순금','학생식당 조리장','f3-3','은퇴한 조리장','family',[
  ['조리장 할머니는 얼굴만 보고 밥 양을 정합니다. 나는 늘 곱빼기입니다. “시험이지? 눈이 퀭해.”',['설거지를 돕는다','식판 삼백 개. 할머니가 사위 재판 얘기를 했습니다. “법은 몰라도 사람은 알지.”',{heart:5,body:3}],['한 그릇 더 먹는다','“그래야지.” 할머니가 계란을 숨겨 줬습니다. 밥 밑에요.',{stress:-10}]],
  ['식당 외주화로 할머니들이 해고됩니다. 할머니가 종이를 내밉니다. 읽을 수가 없답니다. 글자를 모르셨던 겁니다.',['매일 글자를 가르쳐 드린다','석 달 뒤 할머니가 직접 이름을 썼습니다. 오순금. 서명란이 아니라 식단표에요.',{heart:8}],['학교와 싸운다','대자보 스물여섯 장. 마지막 날 총장이 식당에서 밥을 먹었습니다. 해고는 취소됐습니다.',{law:4,fame:5,stress:5}]],
  ['할머니가 은퇴하는 날입니다. 마지막 식단은 내가 정하랍니다.',['계란밥','모두가 이상하게 생각했습니다. 밥 밑에서 계란이 나오자 다들 웃었습니다.',{heart:6,stress:-8}],['할머니가 드시고 싶은 것','짜장면이었습니다. 30년 동안 남의 밥만 했다고요. 식당 사람들이 다 같이 시켜 먹었습니다.',{heart:8}]]]]
};
/* the map: five places a stage. x,y in per cent of the picture */
const PLACES={
 u:[['학생식당',22,34,['oh','eunyul','haneul']],['잔디광장',52,50,['sori','danbi','jaeha']],['법대 건물',76,27,['dohyeong','jaeha','sechan']],['동아리방',26,68,['danbi','sechan','sori']],['대학가',76,76,['haneul','narae','jinsol']]],
 p:[['독서실',24,30,['jaeha','dohyeong']],['고시식당',55,44,['oh','sechan','haneul']],['언덕 계단',78,26,['sori','jaeha']],['만화방',26,70,['danbi','narae']],['버스 정류장',75,74,['jinsol','eunyul','haneul']]],
 w:[['법원 앞',24,30,['sori','jaeha']],['경찰서',54,46,['sechan','narae']],['국밥집',78,28,['haneul','dohyeong','oh']],['보호소',25,70,['jinsol','danbi']],['여의도',76,74,['eunyul','haneul']]]};
/* small things that happen where nobody is waiting */
const QUIET=[['벤치에 누가 우산을 두고 갔습니다. 비는 그쳤습니다.',['맡아 둔다','한 시간 뒤 할아버지가 찾아왔습니다. 우산 말고 안에 든 편지를 찾고 있었습니다.',{heart:4}],['제자리에 둔다','돌아오는 길에 보니 다른 사람이 쓰고 갔습니다.',{insight:3}]],['고양이가 시험지 위에 앉아 있습니다.',['옆에 앉는다','30분 동안 아무것도 못 했습니다. 좋았습니다.',{stress:-10}],['비켜 달라고 말한다','고양이는 법을 모릅니다.',{stress:-6}]],['게시판에 증인을 찾는 종이가 붙어 있습니다. ‘3월 2일 밤, 정문 앞 사고를 보신 분.’',['그날 어디 있었는지 떠올린다','도서관에 있었습니다. 아무것도 못 봤습니다. 이상하게 미안했습니다.',{insight:4,heart:2}],['종이를 똑바로 붙인다','다음 주에 떼어져 있었습니다. 누가 봤다고 연락했나 봅니다.',{heart:3}]]];
/* the departures board. [name, places, 만 원, effects, what happened] */
const TRIPS=[['정동진','밤 기차 · 해돋이 · 컵라면',12,{stress:-22,heart:2},'해가 구름 뒤에서 떴습니다. 다들 박수를 치길래 같이 쳤습니다.'],['경주','왕릉 · 자전거 · 황남빵',18,{stress:-20,insight:3},'왕릉 옆에서 낮잠을 잤습니다. 천오백 년 된 무덤도 조용하더군요.'],['부산','돼지국밥 · 야구장 · 바다',22,{stress:-24,body:2},'야구장에서 모르는 사람들과 봉투를 머리에 썼습니다. 졌는데 노래는 끝까지 했습니다.'],['제주','오름 · 게스트하우스 · 귤밭',38,{stress:-28,heart:3},'귤을 따 주고 하룻밤을 얻었습니다. 손톱이 일주일 동안 노랬습니다.'],['후쿠오카','포장마차 · 노면전차',65,{stress:-26,insight:3,heart:2},'말이 안 통해서 그림으로 주문했습니다. 문어를 그렸는데 우산이 나왔습니다.'],['방콕','수상시장 · 사원 · 야시장',85,{stress:-32,body:2},'배에서 국수를 받다가 신발을 빠뜨렸습니다. 맨발로 사원에 갔더니 다들 맨발이었습니다.'],['베를린','장벽 · 법원 · 헌책방',140,{stress:-22,law:5,insight:3},'장벽 조각을 파는 할아버지가 말했습니다. “이걸 세운 것도 법이었어.”'],['파리','센강 · 재판소 · 다락방',160,{stress:-30,heart:3,insight:4},'다락방 창문으로 재판소 첨탑이 보였습니다. 비가 새서 대야를 받쳐 놓고 잤습니다.'],['뉴욕','법정 방청 · 다리 · 지하철',190,{stress:-24,law:4,fame:2,insight:3},'즉결 법정에서 3분에 한 명씩 재판을 받았습니다. 아빠의 4분이 생각났습니다.'],['시베리아 횡단열차','일주일 · 기차 안에서만',210,{stress:-36,insight:5,heart:4},'옆 침대 군인과 말 한마디 없이 일주일 동안 해바라기씨를 나눠 먹었습니다.']];
const WITH={alone:['혼자','아무한테도 말하지 않은 생각을 일기에 네 쪽 썼습니다.',{insight:3}],friends:['재하, 하늘이와','재하는 지도를 거꾸로 들었고 하늘이는 사진을 이백 장 찍었습니다. 셋이 나온 건 한 장입니다.',{heart:3,f_jaeha:1,f_haneul:1}],love:['','돌아오는 길에 둘 다 말이 없었습니다. 손은 잡고 있었습니다.',{heart:4,stress:-6,f_love:2}],one:['','밤에 어릴 때 이야기를 들었습니다. 아무한테도 안 한 얘기라고 했습니다.',{heart:4}]};
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0};
/* eight to choose from this term, the same eight however often the page is drawn */
const offer=(t,ph,seed=0)=>{if(!['univ','school'].includes(ph))return SEMINAR.map(c=>[hash(seed,t,c.id),c]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);return COURSES.map(c=>[hash(seed,t,c.id),c]).sort((a,b)=>a[0]-b[0]).slice(0,8).map(x=>x[1]).sort((a,b)=>'월화수목금'.indexOf(a.slot[0])-'월화수목금'.indexOf(b.slot[0])||a.slot.localeCompare(b.slot))};
const limit=ph=>['univ','school'].includes(ph)?3:1;
const clash=(L,c)=>c.slot&&L.some(x=>x.id!==c.id&&x.slot===c.slot);
/* the first one pressed is sure; every other popular class is a race */
const enrol=(L,t,seed=0)=>L.map((c,i)=>({c,ok:i===0||!c.hot||hash(seed,t,'in',c.id)%100<55}));
const LEFT=COURSES.filter(c=>!c.hot);
const instead=(c,L,t,seed=0)=>LEFT.map(x=>[hash(seed,t,'left',x.id,c.id),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).find(x=>!L.some(y=>y.id===x.id||y.slot&&y.slot===x.slot&&y.id!==c.id));
const major=fields=>{const L=Object.entries(fields||{}).filter(([k,n])=>FIELD[k]&&n>0).sort((a,b)=>b[1]-a[1]);return L.length&&L[0][1]>=3?L[0][0]:null};
const inField=(field,category)=>!!field&&FIELD[field][2].includes(category);
/* who stands where this term */
const crowd=(t,g,aff,seed=0)=>PLACES[g].map(([n,x,y,L],i)=>{const k=L.length>2&&hash(seed,t,g,i)%3===0?2:1+hash(seed,t,i,'k')%2,who=L.map(id=>[hash(seed,t,i,id),id]).sort((a,b)=>a[0]-b[0]).slice(0,Math.min(k,L.length)).map(z=>z[1]);return {i,n,x,y,who:hash(seed,t,i,'none')%7===0?[]:who}});
const step=(aff)=>Math.min(3,Math.floor((aff||0)));       // scenes heard: 0..3
const api={FIELD,COURSES,SEMINAR,PEOPLE,PLACES,QUIET,TRIPS,WITH,hash,offer,limit,clash,enrol,instead,major,inField,crowd,step};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VerdictCampus=api;
})(typeof window!=='undefined'?window:globalThis);
