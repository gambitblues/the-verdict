/* THE VERDICT v15.11 — two hundred firms and coins with market.js (planner: "투자 회사 한 200개 정도"; earlier: "가명이라 설명을 봐야").
 * Every name is made up. WENT follow the shape of things that happened (roughly, by memory, no real price is quoted); RUN are stories, and the seed of
 * a life decides which of them live. [id, name, first year, what is said about it, kind, curve] kind: body food chip earth tale coin */
(root=>{
'use strict';
const c=s=>Object.fromEntries(s.split(' ').map(x=>x.split(':').map(Number)));
const WENT=[
 ['blue','루멘전자',2005,'냉장고부터 전화기까지 안 만드는 게 없어요. 할머니도 이 회사 주식은 안다고 해요.','chip','2005:1 2008:.9 2012:2.4 2016:2.9 2018:4.6 2021:7.6 2022:5.4 2024:5 2026:12'],
 ['wheel','오르빗모터스',2005,'국산차 둘 중 하나는 여기 거예요. 노조가 센 걸로도 유명해요.','chip','2005:1 2008:.5 2012:2.7 2018:1.2 2021:2.5 2024:2.7 2026:5'],
 ['wheel2','벨로모터스',2005,'늘 형님 회사에 밀려요. 독일 사람을 데려다 차 얼굴을 바꾼대요.','chip','2005:1 2008:.45 2011:4.8 2014:3.6 2018:2.1 2021:5.4 2024:7 2026:9'],
 ['steel','아이론포트',2005,'바닷가에 큰 용광로가 있어요. 배도 다리도 여기 쇠로 만들어요.','earth','2005:1 2007.8:3.4 2009:1.8 2015:.9 2018:1.7 2020:1 2023:2.9 2026:1.7'],
 ['oilr','페트로온',2005,'기름을 사다가 끓여서 팔아요. 기름값이 오르면 웃고 내리면 울어요.','earth','2005:1 2007:2.6 2008.9:1 2011:3.6 2014:1.3 2018:3.4 2020:1.3 2022:3 2026:2.2'],
 ['phone1','링크텔레콤',2005,'전화 요금을 받아요. 재미는 없는데 배당금은 꼬박꼬박 줘요.','chip','2005:1 2010:.9 2015:1.3 2020:1.2 2026:1.4'],
 ['cos','설린코스메틱',2006,'화장품 가게가 골목마다 생겨요. 중국 관광객이 상자째 사 간대요.','body','2006:1 2010:2.2 2015:9.5 2017:6.5 2020:4 2024:3 2026:3'],
 ['choco','파이앤코',2005,'초코파이로 러시아까지 갔어요. 중국 공장이 네 개예요.','food','2005:1 2010:1.7 2015:4.4 2017:2.6 2021:4 2026:4'],
 ['ginseng','레드루트',2005,'명절마다 팔려요. 사 놓고 안 먹는 사람이 더 많아요. 그래도 또 사요.','food','2005:1 2010:1.8 2016:3.2 2021:2.4 2026:3.6'],
 ['card1','플랫카드',2005,'다들 지갑에 두 장씩 있어요. 몇 해 전에 한 번 크게 혼났대요.','tale','2005:1 2010:1.2 2015:.9 2020:.7 2026:1.2'],
 ['online','블레이드온라인',2005,'성을 뺏는 게임이에요. 칼 한 자루가 차 한 대 값이래요.','tale','2005:1 2009:2.4 2012:2.6 2017:5.4 2021:12 2023:3 2026:2.4'],
 ['cart','카트런게임즈',2005,'귀여운 차로 경주하는 게임이에요. 온 동네 아이들이 해요. 일본에 상장한대요.','tale','2005:1 2008:2.4 2011:4 2016:5 2020:9 2024:8 2026:9'],
 ['uk','더클로버백화점',2005,'층마다 향수 냄새가 나요. 주말이면 주차장이 꽉 차요.','food','2005:1 2008:1.2 2011:2.8 2015:1.5 2020:1.4 2026:2'],
 ['tour','플래그투어',2005,'깃발을 든 안내원이 맨 앞에 서요. 신혼부부가 단골이에요.','tale','2005:1 2007:2.6 2009:.7 2015:4 2019:1.4 2020:.9 2023:1.6 2026:1.4'],
 ['solar','솔라블랙',2007,'지붕에 까는 까만 판이에요. 독일이 다 사 간대요. 기름값이 오를수록 인기예요.','earth','2007:1 2008.3:5 2009:1.8 2011:3 2013:.4 2016:.1 2018:0 2026:0'],
 ['led','브라이트엘',2009,'전기를 덜 먹는 하얀 전구예요. 모든 집이 바꿀 거래요.','chip','2009:1 2010:4 2012:1.4 2016:.7 2020:.6 2026:.5'],
 ['pad','뎁스비전',2010,'파란 사람들 나오는 영화 봤죠? 이제 모든 텔레비전에 안경이 따라온대요.','chip','2010:1 2010.8:4 2012:.8 2014:.1 2016:0 2026:0'],
 ['outd','노스피크',2010,'고등학생들이 까만 패딩을 교복처럼 입어요. 값에 따라 계급이 있대요.','tale','2010:1 2013:5 2016:1.4 2019:2.4 2022:2 2026:1.6'],
 ['tang','스쿱하우스',2009,'동네마다 아이스크림 가게가 있어요. 드라이아이스를 더 달라는 아이들이 단골이에요.','food','2009:1 2015:1.5 2020:1.6 2026:1.7'],
 ['bungee','허니셀',2013,'벌집을 통째로 얹은 아이스크림이에요. 줄이 두 블록이에요. 텔레비전에서 뭐라고 하기 전까지는요.','food','2013:1 2014:6 2014.6:.8 2016:0 2026:0'],
 ['castella','카스테라하우스',2016,'대만에서 온 커다란 카스텔라예요. 한 골목에 세 집이 열었어요.','food','2016:1 2017:5 2017.4:.3 2018:0 2026:0'],
 ['tapioca','슈가펄',2019,'까만 알갱이가 든 우유차예요. 빨대가 굵어요.','food','2019:1 2020:2.6 2022:.4 2024:0 2026:0'],
 ['tanghu','탕탕루',2022,'과일에 설탕 유리를 입혀요. 길바닥이 꼬치로 끈적거려요.','food','2022:1 2023.6:6 2024.5:.7 2025.5:0 2026:0'],
 ['mask','에어쉴드',2019,'미세먼지 때문에 조금 팔려요. 공장장이 재고가 많다고 걱정해요.','body','2019:1 2020.3:11 2021:2.6 2023:.6 2026:.4'],
 ['test','퀵진단바이오',2018,'병을 30분 만에 알아내는 작은 플라스틱이에요. 아무도 관심이 없어요.','body','2018:1 2020:3 2020.8:27 2022:7 2024:2 2026:2'],
 ['cinema','시네팝',2005,'주말 저녁은 여기서 보내요. 영화보다 팝콘에서 더 번대요.','tale','2005:1 2010:1.5 2015:3.6 2019:1.4 2021:.7 2026:.3'],
 ['netd','레드플릭',2005,'영화 디스크를 우편으로 보내요. 늦게 내도 벌금이 없대요. 우체국 직원들만 알아요.','tale','2005:1 2010:7 2011.8:4 2015:32 2018:100 2021:190 2022.5:62 2026:310'],
 ['book','썸북',2012,'친구 소식을 보는 파란 화면이에요. 상장 첫날 다들 비싸다고 했어요.','tale','2012:1 2013:.8 2016:3 2021:9 2022.8:2.6 2024:14 2026:18'],
 ['ecar','볼트라모터스',2010,'소리 없는 자동차예요. 사장이 로켓도 만든대요. 공매도하는 사람이 제일 많아요.','chip','2010:1 2013:6 2016:11 2019:12 2021:230 2023:95 2024.9:260 2026:270'],
 ['shop1','에브리박스',2005,'책을 팔던 회사가 이제 못 파는 게 없어요. 돈은 늘 안 남는대요.','food','2005:1 2010:3.6 2015:14 2018:36 2021:76 2022.9:40 2026:100'],
 ['bank08','올드리버뱅크',2007,'미국에서 제일 오래된 은행이래요. 절대 안 망한대요. 집 빌려주는 돈으로 벌어요.','tale','2007:1 2008.6:.2 2008.8:0 2026:0'],
 ['fund','세이프알파펀드',2017,'원금은 절대 안 잃는대요. 은행 창구 직원이 자기 엄마 돈도 넣었대요.','tale','2017:1 2019:1.2 2019.8:.4 2020.5:.05 2021:0 2026:0'],
 ['bio2','카티셀바이오',2016,'무릎에 한 방 놓으면 연골이 자란대요. 허가까지 받았어요.','body','2016:1 2017.9:4 2019.4:.7 2021:.2 2024:0 2026:0'],
 ['slim','슬림노바',2017,'당뇨 약인데 맞은 사람들이 자꾸 살이 빠진대요. 덴마크 회사예요.','body','2017:1 2020:1.5 2022:2.8 2024.5:6.4 2025.6:2.6 2026:2.6'],
 ['robot2','피킹로보틱스',2021,'카이스트 사람들이 만든 로봇 팔이에요. 손님이 아직 세 곳이래요.','chip','2021:1 2023:3.4 2025:9 2026:14'],
 ['nuke','리액터중공업',2017,'원자력발전소 뚜껑을 만들어요. 나라에서 이제 안 짓는다고 했어요.','earth','2017:1 2020:.2 2021.5:1.3 2023:1 2025:3.6 2026:4.6'],
 ['kbeauty','글로우쿠션',2016,'작은 화장품 공장이에요. 이름 없는 물건을 남의 이름으로 만들어 줘요.','body','2016:1 2020:.6 2023:1.4 2025:4 2026:4.4'],
 ['kfood','씨칩',2018,'김을 구워 팔아요. 미국 아이들이 과자처럼 먹기 시작했대요.','food','2018:1 2021:1.1 2024:3 2026:3.4'],
 ['pay2','머지않아페이',2020,'뭐든 20% 싸게 사는 포인트예요. 어떻게 남기는지는 아무도 안 물어봐요.','tale','2020:1 2021:2.4 2021.6:.1 2022:0 2026:0'],
 ['silver','실버체인',2013,'모래금의 동생이래요. 더 가볍고 빠르대요.','coin','2013:1 2013.9:12 2015:.6 2017.9:55 2019:7 2021.3:52 2023:16 2026:15'],
 ['ether','이더룸',2016,'돈에 약속을 적을 수 있대요. 스무 살 청년이 만들었어요.','coin','2016:1 2017:6 2018:110 2019:14 2021.9:460 2022.6:120 2024:310 2026:300'],
 ['wave','웨이브페이',2017,'은행끼리 돈을 보낼 때 쓴대요. 진짜 쓰는 은행은 못 봤어요.','coin','2017:1 2018:260 2019:36 2020:22 2021.3:110 2023:45 2025:240 2026:200'],
 ['doge','퍼피코인',2019,'장난으로 만든 거예요. 그림이 귀여워요. 부자가 한마디 하면 뛰어요.','coin','2019:1 2021:3 2021.4:270 2022:55 2024:60 2025:140 2026:60'],
 ['sun','솔라리스체인',2020,'제일 빠르대요. 가끔 하루씩 멈춰요.','coin','2020:1 2021.8:75 2022.9:4 2024:60 2025:78 2026:60'],
 ['kcoin','루나리아',2021,'동네 사장님들이 다 받아 줄 거래요. 대표가 외제차 열두 대 앞에서 사진을 찍었어요.','coin','2021:1 2021.6:7 2022:.3 2022.8:0 2026:0'],
 ['art1','멍키스퀘어',2021,'컴퓨터에 있는 원숭이 그림이에요. 오른쪽 단추로 저장할 수 있는데 3억이래요.','coin','2021:1 2022.3:9 2023:.7 2025:.1 2026:.05']
].map(f=>[f[0],f[1],f[2],f[3],c(f[5]),f[4]==='coin'?0:0,f[4]]);
/* names are the way a listed firm or a start-up is called now, all made up (planner: "각종 네이밍 너무 올드하지 않게") */
/* the rest: what they do is all there is. Which of them live is different in every life */
const RUN=`gumtree|타이어솔|2005|버려진 타이어로 슬리퍼를 만들어요. 냄새가 조금 나요.|earth
mapcat|골목맵|2005|간판까지 그려 넣은 지도를 만들어요. 직원들이 하루에 2만 보를 걸어요.|chip
ricecup|컵밥스|2006|노량진 골목에서 시작했어요. 학원 끝나는 시간에만 붐벼요.|food
babysong|룰라바이|2006|엄마 목소리로 노래를 만들어 줘요. 아기가 3분 만에 잔대요.|tale
mudpack|머드랩|2006|보령 갯벌로 비누를 만들어요. 외국인들이 냄새를 맡아 보고 사 가요.|body
wifi|와이온|2007|선 없이 인터넷이 된대요. 카페 주인들한테 공짜로 달아 줘요.|chip
bike|따라타|2007|자전거를 한 시간에 천 원에 빌려줘요. 벌써 세 대가 한강에 빠졌어요.|earth
teeth|클리어얼라인|2007|안 보이는 이 교정기예요. 웃는 사람이 광고래요.|body
rent|퓨어렌탈|2008|물 거르는 기계를 빌려주고 두 달에 한 번 찾아가요. 커피도 얻어 마신대요.|food
screen|스윙존|2008|비 오는 날에도 칠 수 있는 골프예요. 천장이 낮아서 가끔 부딪혀요.|tale
hanji|페이퍼아머|2008|한지로 만든 방탄조끼예요. 칼은 막는데 비는 못 막아요.|chip
wind1|윈드제주|2009|제주 바다에 바람개비를 세워요. 해녀 할머니들이 반대해요.|earth
makg|막스파클|2009|캔에 담은 막걸리예요. 일본 사람들이 더 좋아한대요.|food
capsule|듀얼렌즈|2009|안경에 도수가 두 개예요. 멀리도 가까이도 보여요.|body
qr|큐스캔|2010|네모난 무늬를 찍으면 가게가 나와요. 다들 이게 뭐냐고 물어요.|chip
mush|마이셀레더|2010|버섯으로 가방 가죽을 만들어요. 소가 안 죽어도 된대요.|earth
night|야식맵|2010|새벽 두 시에 문 연 집만 모아 놨어요. 야간 근무자들이 만들었어요.|food
clinic1|문라이트키즈|2011|밤에만 여는 어린이 병원이에요. 의사가 자꾸 그만둬요.|body
diary1|답장|2011|일기를 쓰면 모르는 사람이 답장해 줘요. 답장이 꽤 다정해요.|tale
frog|드라이엄브|2011|우산 끝에서 물이 안 떨어져요. 지하철에서 덜 미안해요.|tale
laund|세탁특공|2012|새벽에 문 앞에 두면 저녁에 개어서 와요. 단추까지 달아 줘요.|chip
seaweed|씨누들|2012|미역으로 만든 국수예요. 살이 안 찐대요. 맛은 미역이에요.|food
parking|주차공유|2012|남의 집 주차장을 낮에만 빌려요. 옆집이랑 싸우는 일이 줄었대요.|earth
helmet|세이프햇|2012|위험하면 소리를 내는 안전모예요. 공사장 사람들이 시끄럽대요.|chip
pillow|딥슬립랩|2013|한숨 소리를 듣고 높이를 바꿔요. 만든 사람은 잠을 못 자요.|body
goat|고트밀크팜|2013|산양이 서른 마리예요. 이름이 다 있어요.|food
studio1|원평스테이지|2013|관객이 다섯 명만 들어가요. 가수가 땀 튀는 거리에서 불러요.|tale
fishs|피쉬태그|2013|생선마다 잡은 배 이름이 붙어요. 어부들이 이름을 짓느라 바빠요.|food
heat1|리히트|2014|지하철에서 나오는 더운 바람으로 물을 데워요.|earth
cleanb|글라스봇|2014|창에 붙어서 유리를 닦는 로봇이에요. 가끔 떨어져요.|chip
braill|닷타임|2014|만져서 시간을 봐요. 눈이 보이는 사람들도 회의 때 쓴대요.|body
candle|센트캘린더|2014|날마다 다른 향이 나요. 비 오는 날에는 흙냄새가 나요.|tale
wal|넛봇|2015|호두 껍데기를 하나도 안 깨뜨리고 까요. 천안에 공장이 있어요.|food
kidc|준비물박스|2015|어르신이 아이들 준비물을 대신 챙겨 줘요. 지우개를 꼭 하나 더 넣어요.|tale
insul|울브릭|2015|양털을 눌러 만든 벽이에요. 겨울에 보일러를 안 틀어도 된대요.|earth
hear|이어핏|2015|콩알만 한 보청기예요. 할아버지들이 자꾸 잃어버려요.|body
clothes|클로젯셰어|2016|결혼식 옷을 돌려 입어요. 주머니에서 축의금 봉투가 나온 적도 있대요.|tale
algae|알지베드|2016|바닷말로 침대를 채워요. 썩지 않는 게 비결이래요.|earth
lunch1|런치리프트|2016|회사 엘리베이터에서 도시락을 팔아요. 12시에 3분만 열어요.|food
exo|엑소핏|2016|택배 기사가 입으면 허리가 덜 아파요. 여름에는 더워요.|body
micro|찬스푼|2017|월요일마다 반찬 네 가지가 와요. 콩자반이 꼭 하나 있어요.|food
lock1|핑거포스트|2017|손가락으로 여는 우편함이에요. 고지서도 지문으로 받아요.|chip
petc|퍼피스쿨|2017|강아지가 버스를 타고 등원해요. 가정통신문도 와요.|tale
ink|이레이저잉크|2017|1년이면 사라지는 문신이에요. 헤어지면 딱 맞는대요.|body
drain|드레인체크|2018|하수구 막히기 전에 알려 줘요. 화면이 별로 보고 싶지 않아요.|earth
kick|킥런|2018|서서 타는 작은 탈것이에요. 아무 데나 세워 놓고 가요.|chip
silk|스파이실크|2018|거미줄로 수술 실을 만들어요. 거미가 2만 마리예요.|body
quietc|사일런트헤어|2018|예약할 때 ‘조용히’를 고를 수 있어요. 미용사들이 더 좋아한대요.|tale
kelp|블루포레스트|2019|바다에 숲을 심어요. 물고기가 돌아오면 돈을 받는대요.|earth
fryr|에어프라이드|2019|바람으로 튀겨요. 치킨집 사장님들이 비웃어요.|food
cctv1|파인드키즈|2019|시장에서 잃어버린 아이를 4분 만에 찾아요. 구청이 세 곳 계약했어요.|chip
grief|라스트레터|2019|떠난 뒤에 도착하는 편지를 맡아 줘요. 주소가 자주 바뀌어서 고생이래요.|tale
class1|클래스온|2020|집에서 듣는 수업이에요. 아이들 뒤로 자꾸 고양이가 지나가요.|chip
kit1|원팟|2020|재료를 다 썰어서 보내요. 물만 부으면 끝나요. 포장지가 산처럼 쌓여요.|food
airr|윈도에어|2020|창틀에 끼우는 공기청정기예요. 봄에만 팔려요.|earth
camp|밴슬립|2020|차를 방으로 바꿔 줘요. 주차장에서 자는 사람이 늘었대요.|tale
lens|나이트렌즈|2021|밤에도 보이는 렌즈예요. 야간 운전사들이 시험해 보고 있어요.|body
meat|비건그릴|2021|콩으로 만든 불고기예요. 할머니가 드시고 고기가 질기다고 했대요.|food
bookp|북버스|2021|버스가 동네를 돌며 책을 빌려줘요. 운전사가 책도 골라 줘요.|tale
hydrog|하이드로랩|2021|햇빛으로 물을 갈라 수소를 만들어요. 아직 주전자만 한 크기예요.|earth
delivr|도어봇|2022|아파트 복도에서만 다니는 배달 로봇이에요. 아이들이 자꾸 인사해요.|chip
zero|제로스위트|2022|설탕을 안 넣었는데 달아요. 어떻게 했는지는 비밀이래요.|food
pose|넥코치|2022|목이 앞으로 나가면 진동이 와요. 하루 종일 울려요.|body
senior|실버런웨이|2022|일흔 넘은 모델만 있는 회사예요. 전화가 안 끊겨요.|tale
draft|고스트라이트|2023|말만 하면 글을 써 줘요. 작가들이 화가 났어요. 몰래 쓰는 사람도 있대요.|chip
batt|세이프셀|2023|불이 안 나는 배터리예요. 시연하다가 연기는 났대요.|earth
bean|페이크사이다|2023|사과 값이 너무 올라서 사과 없이 만들어요.|food
mole|스킨스캔|2023|점을 찍어 보내면 병인지 알려 줘요. 의사들이 반대해요.|body
chat1|말벗|2024|혼자 사는 어르신과 얘기하는 인형이에요. 이름을 다들 손주 이름으로 짓는대요.|tale
data|딥데이터센터|2024|컴퓨터 창고를 바다에 넣어요. 물이 식혀 줘서 전기를 덜 써요.|chip
insect|크리킷바|2024|귀뚜라미로 만든 과자예요. 눈을 감고 먹으면 새우 맛이래요.|food
gene|패밀리진|2024|침을 뱉으면 먼 친척을 찾아 줘요. 재산 싸움이 두 건 났대요.|body
drill|지오히트|2025|땅을 5킬로미터 파서 따뜻한 물을 꺼내요. 지금 3킬로래요.|earth
air2|스카이캡|2025|도시 위를 나는 택시래요. 시험 비행에 사장이 직접 탔어요.|chip
pause|오프아일랜드|2025|전화가 안 되는 섬에서 사흘을 재워 줘요. 다들 첫날 울어요.|tale
bread|라이스게트|2025|쌀로 만든 바게트예요. 프랑스 사람이 와서 배워 갔대요.|food
glove|필글러브|2026|로봇 손이 만진 걸 내 손이 느껴요. 달걀을 열 개 중 아홉 개 안 깨요.|chip
sweat|스웨트패치|2026|땀으로 피검사를 대신해요. 운동을 해야 결과가 나와요.|body
moss|모스월|2026|벽에 이끼를 붙여요. 나무 스무 그루만큼 공기를 씻는대요.|earth
radio2|로컬에프엠|2026|반경 1킬로미터에서만 들리는 라디오예요. 잃어버린 고양이 소식이 1등이에요.|tale
stent|멜트스텐트|2027|부러진 뼈를 붙이고 2년 뒤에 녹아 없어져요.|body
ocean|오션넷|2027|바다 쓰레기를 건져 의자를 만들어요. 의자마다 어디서 건졌는지 적혀 있어요.|earth
cook|키친월|2028|벽이 저녁을 만들어요. 설거지는 아직 사람이 해요.|food
proof|트루링|2028|거짓말하면 따뜻해지는 반지래요. 변호사들이 싫어해요.|chip
silent|아이타이핑|2029|눈으로 글씨를 써요. 처음 쓴 문장이 ‘엄마 고마워’였대요.|body
lamp|루시올|2029|전기 없이 빛나는 나무예요. 아직 책을 읽을 만큼은 아니에요.|earth
theater|솔로시네마|2030|한 명만 들어가는 극장이에요. 우는 사람이 많아서 휴지가 비용의 절반이래요.|tale
egg|에그리스|2030|닭 없이 달걀을 만들어요. 노른자 색을 고를 수 있어요.|food
traffic|논스톱시티|2031|차끼리 얘기해서 신호등이 필요 없대요. 사람은 어떻게 건너냐고 물으니 연구 중이래요.|chip
kidney|포켓네프로|2032|옷 속에 차는 작은 투석기예요. 병원에 일주일에 세 번 안 가도 돼요.|body
snow|스노우뱅크|2032|겨울 눈을 모았다가 여름에 식혀요. 강원도 폐광을 빌렸어요.|earth
memoir|내이야기|2033|사흘 동안 얘기하면 책이 나와요. 표지는 스무 살 사진으로 해요.|tale
honey|시티허니|2033|옥상에서 벌을 키워요. 동네마다 꿀맛이 다르대요.|food
sign|사인글러브|2034|수어를 하면 소리로 바꿔 줘요. 듣지 못하는 분들이 직접 만들었어요.|chip
skin|리스킨바이오|2034|화상 자리에 새 피부를 길러요. 소방관들이 첫 손님이에요.|body
glacier|아이스리턴|2035|녹은 빙하에 얼음을 도로 얼려요. 정말 되느냐고 물으면 조금씩이래요.|earth
friend|한끼메이트|2036|혼자 먹는 사람끼리 식탁을 붙여 줘요. 결혼한 사람이 서른 쌍이래요.|tale
rice2|솔트라이스|2036|바닷물로 짓는 벼예요. 간이 돼 있느냐고 다들 물어요.|food
elev|스페이스리프트|2037|줄을 하늘까지 올린대요. 지금은 63빌딩만큼 올렸어요.|chip
eye|뉴아이|2038|안 보이던 사람이 빛을 봐요. 아직 흑백이에요.|body
storm|타이푼에너지|2038|태풍이 오면 돌아가는 발전기예요. 태풍이 안 오면 아무것도 안 해요.|earth
toy|토이클리닉|2039|낡은 인형을 고쳐 줘요. 어른이 더 많이 맡겨요.|tale
spice|메모리테이스트|2040|돌아가신 할머니 된장찌개 맛을 만들어 줘요. 다들 한 숟갈 먹고 말이 없어진대요.|food
trans2|트리플톡|2040|아기 울음을 문장으로 바꿔요. 절반은 ‘심심해요’래요.|chip
lungs|브리드웨어|2041|폐가 약한 사람 대신 숨을 밀어 줘요. 산에도 올라갈 수 있대요.|body
river|리버클린|2042|혼자 다니면서 강을 닦는 배예요. 오리들이 따라다녀요.|earth
echo|에코룸|2043|사라진 소리를 모아요. 공중전화 끊는 소리가 제일 인기예요.|tale
fruit|윈터멜론|2044|눈밭에서 수박을 길러요. 값은 금값이에요.|food
walk|리워크|2045|못 걷던 사람이 걸어요. 첫 손님이 뛰다가 넘어지고 웃었대요.|body
tidal|타이덜리프트|2045|파도로 건물 엘리베이터를 움직여요. 썰물에는 조금 느려요.|earth
court|동네중재|2046|이웃 싸움을 30분에 풀어 줘요. 은퇴한 판사를 찾는대요.|tale
soupb|노보일|2047|국이 늘 먹기 좋은 온도예요. 할머니들은 뜨겁지 않아서 싫대요.|food
paper|폴드북|2048|종이처럼 접어 주머니에 넣어요. 빨래를 돌려도 산대요.|chip
heart2|세컨드하트|2049|심장이 멈추면 대신 뛰어요. 한 번도 안 써야 좋은 물건이래요.|body
seed|밀레니엄시드|2050|옛 무덤에서 나온 씨앗을 키워요. 무슨 꽃인지 아직 몰라요.|earth
letter|슬로우포스트|2051|1년 뒤에 도착하는 편지예요. 이사 간 사람도 끝까지 찾아가요.|tale
moon2|문브릭|2052|달 흙으로 벽돌을 구워요. 지구에서 연습 중이에요.|chip`.split('\n').map(l=>{const [id,n,y,t,k]=l.split('|');return [id,n,+y,t,k]});
/* the kinds of the ones already in market.js */
const KIND={stem:'body',window:'chip',apple:'chip',boat:'chip',china:'coin',talk:'tale',trans:'earth',cannon:'chip',hydro:'earth',game2:'tale',berry:'tale',send:'tale',rocket:'food',rider:'food',chip:'chip',coin:'coin',seven:'tale',shoes:'tale',powder:'earth',ship:'chip',noodle:'food',memo:'chip',dollar:'coin',goldbar:'coin',half:'tale',mini:'tale',moonc:'coin',virus:'body',desk:'tale',meta:'tale'};
const BIG=['blue','wheel','wheel2','steel','oilr','phone1','shop1','apple','netd','window','coin','ether','book','ecar','chip'];
/* ---- v15.11 a market that goes on by itself (planner: "대기업, 스타트업, 유니콘, 중소기업, 중견기업, 급등기업, 부실기업 … 업종별로 … 나중 가서도 생성되게",
 * "플레이어가 과거를 알아서 무조건 성공할 수밖에 없는데 … 너무 비현실적이지 않게").
 *  eras are the ones we know, winners are not: every trade has its boom and its bad years about when they came, but how early, how strong and
 *  sometimes in whose place differs in every life. A famous name goes the way we remember in about half of them.
 *  every trade has seats, and firms are born in them, grow, fail and are replaced until the last year. Nothing here is a real price. */
const IND={chip:'반도체·전자',net:'인터넷·앱',move:'자동차·조선',food:'K푸드·먹거리',style:'K뷰티·옷',body:'병원·약',earth:'에너지·철강',chem:'화학·정유',build:'건설',fin:'은행·보험',tale:'K팝·게임·이야기',coin:'코인·금'};
const SIZE={big:'대기업',mid:'중견기업',small:'중소기업',start:'스타트업',uni:'유니콘',hot:'급등',bad:'부실',coin:'코인·금'};
const TO={oilr:'chem',algae:'chem',mush:'chem',window:'net',boat:'move',ship:'move',china:'fin',talk:'net',cannon:'move',hydro:'move',berry:'net',send:'fin',rocket:'net',rider:'net',shoes:'style',half:'net',mini:'net',desk:'build',meta:'net',wheel:'move',wheel2:'move',phone1:'net',cos:'style',card1:'fin',uk:'style',outd:'style',netd:'tale',book:'net',ecar:'move',shop1:'net',bank08:'fin',fund:'fin',pay2:'fin',kbeauty:'style',gumtree:'style',mapcat:'net',wifi:'net',bike:'move',mudpack:'style',capsule:'style',qr:'net',mush:'style',night:'net',frog:'style',laund:'net',parking:'net',candle:'style',clothes:'style',insul:'build',ink:'style',quietc:'style',kick:'move',camp:'move',lens:'style',air2:'move',silk:'body',heat1:'build',drain:'build',helmet:'build',data:'net',moss:'build',class1:'net',glove:'chip',ocean:'earth',traffic:'move',paper:'chip',tidal:'build',moon2:'build',court:'fin',friend:'net',letter:'tale',elev:'build',memoir:'tale',quiet:'build',shoe:'style',sign:'chip'};
const WAVE={chip:'2005:1 2009:.9 2012:1.5 2016:1.6 2018:2.2 2019:1.8 2021:3.6 2022.6:2.3 2024:3.4 2026:5.5',net:'2005:1 2007:2 2008.8:1.1 2012:2.2 2018:3 2021:7 2022.8:3.2 2024:3 2026:3.4',move:'2005:1 2007.7:2.6 2008.9:1 2011:3 2014:2 2016:1.3 2020:1 2021:2.1 2024:3 2026:4.6',food:'2005:1 2008:1 2015:2.6 2017:2 2020:1.7 2024:2.3 2026:2.6',style:'2005:1 2010:1.9 2015:4.2 2017:3 2020:2 2023:2 2026:3',body:'2005:1 2005.9:1.7 2008:1 2012:1.4 2015:2.6 2018:4 2019.6:2.6 2020.9:5.2 2022:3 2024:3.4 2026:4',earth:'2005:1 2007.8:2.7 2009:1.5 2011:2.7 2015:1.1 2020:1 2023.5:3.2 2024.6:1.9 2026:2.6',chem:'2005:1 2007.8:2.4 2009:1.1 2011.3:3.4 2013:1.9 2014.9:1 2017.8:2.4 2020.2:.9 2021.3:2.3 2022.8:1.4 2024.6:.9 2026:1.2',build:'2005:1 2007:2.4 2008.9:.8 2012:.9 2015:1.1 2018:1 2021:1.5 2023:.9 2026:1.3',fin:'2005:1 2007:1.6 2008.9:.6 2011:1.1 2015:1 2020.2:.7 2022:1.1 2024:1.5 2026:2.2',tale:'2005:1 2008:1 2012:2 2016:2.2 2018:2.4 2021:4.4 2022.8:2.2 2026:2.8'};
const HEAD='루멘트 오르카 벨로나 카델 세리온 노벨라 리베아 코랄 솔레아 탈로스 피오르 제피르 헤일로 그로브 플로라 바움 카론 모먼트 레이어 하이픈 도트 리듬 무드 노르디 베이크 라임 민트온 파인트 웨이브 루프 시그널 포레 글로우 메이플 버텍스 프리즈마 아틀란 델리아 엘리온 파스텔 모노 리버스 코지 앰버 시에라 니트로 베타온 올리브 토브 넥서 큐비 스텔라 이음 온도 여백 파도 쉼표 유니온트 라이트 노마드'.split(' ');
const MAKE={"chip":{"전자":["세탁기 속에 들어가는 작은 판을 만들어요","리모컨을 만들어요. 집집마다 두 개씩 있어요","밥솥 뚜껑에서 나는 목소리를 만들어요"],"프리시전":["먼지 한 톨 없는 방에서 얇은 판을 깎아요","시계 톱니를 깎던 손으로 비행기 나사를 깎아요","머리카락보다 가는 구멍을 뚫어요"],"머신":["두부 자르는 기계부터 철판 접는 기계까지 만들어요","다른 공장에 기계를 빌려줘요","포장 기계를 만들어요. 과자 봉지가 여기서 접혀요"],"센서텍":["냉장고 문이 열린 걸 알려 주는 단추를 만들어요","불이 나기 전에 냄새를 맡는 장치예요","엘리베이터가 제자리에 서게 해 줘요"],"로보틱스":["로봇 팔의 손목만 만들어요","창고에서 상자를 찾아오는 로봇을 만들어요","수술실에서 가위를 건네는 로봇을 만들어요"],"반도체":["손톱만 한 칩을 만들어요. 자동차에 이백 개가 들어가요","칩을 씻는 물을 만들어요","불량 칩만 골라내는 눈을 만들어요"]},"net":{"톡":["회사원끼리 쓰는 쪽지함이에요. 퇴근하면 저절로 꺼져요","엄마들만 들어오는 대화방이에요","외국인 친구와 말을 바꿔 주는 대화방이에요"],"닷컴":["가격을 비교해서 제일 싼 곳을 알려 줘요","동창을 찾아 줘요. 첫사랑도 찾아 준대요","이력서를 올리면 전화가 와요"],"플랫폼":["동네 가게 예약을 대신 받아 줘요","아이 돌봐 줄 사람을 찾아 줘요","이사 견적을 세 군데서 한 번에 받아 줘요"],"클라우드":["회사 서류를 하늘 위 창고에 넣어 줘요","사진을 잃어버리지 않게 맡아 줘요","병원 기록을 옮겨 담아 줘요"],"소프트":["가게 계산대에 들어가는 프로그램을 만들어요","회의 내용을 글로 옮겨 줘요","학교 성적표를 만드는 프로그램이에요"],"페이지":["책을 한 장씩 사서 읽게 해 줘요","사진을 올리면 앨범으로 묶어 줘요","맛집을 별점으로 줄 세워요"]},"move":{"모터스":["작은 트럭을 만들어요. 과일 장수들이 좋아해요","버스를 전기로 바꿔 줘요","골프장 안을 다니는 차를 만들어요"],"중공업":["크레인을 만들어요. 항구마다 서 있어요","배에 들어가는 엔진을 만들어요","공장에서 쓰는 큰 보일러를 만들어요"],"항공":["작은 섬과 섬을 잇는 비행기를 띄워요","비행기 표가 기차표보다 싼 날이 있어요","비행기 의자를 고치고 새로 끼워요"],"마린":["짐을 싣고 바다를 건너요","냉동 생선만 나르는 배가 있어요","섬에 우편과 쌀을 날라요"],"타이어":["눈길에 안 미끄러지는 바퀴를 만들어요","자전거 바퀴부터 비행기 바퀴까지 만들어요","다 쓴 바퀴로 놀이터 바닥을 깔아요"],"오토텍":["자동차 문짝을 찍어 내요","브레이크를 만들어요. 소리가 안 나는 게 자랑이에요","와이퍼를 만들어요. 비가 와야 팔려요"]},"food":{"에프앤비":["학교 급식 재료를 날라요","된장을 3년 묵혀 팔아요","편의점 삼각김밥을 밤새 싸요"],"스낵":["아이스크림콘 과자만 만들어요","생일 케이크를 새벽마다 구워요","할머니들이 좋아하는 약과를 만들어요"],"씨푸드":["참치를 잡아 통조림을 만들어요","어묵을 만들어요. 부산에 공장이 있어요","굴을 까는 손이 삼백 개예요"],"드링크":["식혜를 캔에 담아요","산속 물을 병에 담아 팔아요","잠 깨는 음료를 만들어요. 시험 때 두 배 팔려요"],"팜":["달걀에 낳은 날짜를 찍어요","상추를 물로만 길러요","한우를 이름 불러 가며 키워요"],"푸드":["군부대에 김치를 넣어요","비행기에서 주는 도시락을 만들어요","냉동 만두를 외국에 팔아요"]},"style":{"어패럴":["교복을 만들어요. 3월이면 줄을 서요","등산복을 만들어요. 산에 안 가는 사람이 더 많이 사요","간호사 옷을 만들어요. 주머니가 여섯 개예요"],"뷰티":["면세점에 크림을 넣어요","할머니 때부터 만든 분을 아직 팔아요","햇볕 막는 크림만 만들어요"],"풋웨어":["운동화 밑창을 만들어요","간호사와 요리사가 신는 안 미끄러지는 신발이에요","아이 발에 맞춰 늘어나는 신발이에요"],"백화점":["층마다 향수 냄새가 나요","지방 도시 한복판에 하나씩 있어요","지하 식품관에만 사람이 많아요"],"텍스타일":["양말을 하루에 십만 켤레 짜요","안 젖는 천을 짜요","낙하산 천을 만들던 곳이에요"],"코스메틱":["립스틱 뚜껑을 만들어요","이름 없는 크림을 남의 이름으로 만들어 줘요","눈썹 그리는 펜 하나로 버텨요"]},"body":{"제약":["감기약을 만들어요. 약국마다 있어요","파스를 만들어요. 등에 혼자 붙이는 도구도 줘요","먹는 약을 붙이는 약으로 바꿔요"],"바이오":["시험 중인 약이 하나 있어요. 그게 전부예요","김치에서 찾은 균으로 약을 만들어요","피 한 방울로 병을 찾는 종이를 만들어요"],"메디텍":["주삿바늘을 덜 아프게 깎아요","무릎 수술에 쓰는 나사를 만들어요","병원에 침대를 넣어요"],"메디컬":["시골 병원에 의사를 화면으로 이어 줘요","치과 의자를 만들어요","응급차 안에 들어가는 기계를 만들어요"],"헬스":["피트니스 센터에 기구를 넣어요","어르신 걸음걸이를 재 줘요","비타민을 아침마다 보내 줘요"],"라이프사이언스":["탯줄을 얼려 보관해 줘요","모기만 잡는 모기를 키워요","안 매운 고추 씨앗을 만들어요"]},"earth":{"에너지":["쓰레기를 태워 전기를 만들어요","바람개비 날개를 만들어요","온천물로 비닐하우스를 데워요"],"풍력":["바닷가 언덕에 바람개비를 세워요","바람개비 기둥만 만들어요. 아파트 삼십 층 높이예요","바람이 안 부는 날을 맞히는 프로그램을 팔아요"],"스틸":["철근을 뽑아요. 아파트마다 들어가요","고철을 녹여 다시 쇠로 만들어요","기차 레일을 만들어요"],"태양광":["농사를 지으면서 전기도 만드는 판을 세워요","배 위에 까는 까만 판을 만들어요","지붕을 빌려서 전기를 만들어 팔아요"],"가스":["도시가스를 집집마다 넣어 줘요","드라이아이스를 만들어요","병원에 산소통을 대요"],"배터리":["다 쓴 배터리를 다시 살려요","보청기에 들어가는 콩알만 한 전지예요","배터리 속에 들어가는 얇은 막을 만들어요"]},"chem":{"케미칼":["페트병 재료를 만들어요","빨래 세제 속 거품을 만들어요","물감 색을 만들어요. 색깔 이름이 사천 개예요"],"정유":["배로 실어 온 기름을 끓여서 나눠요","비행기에 넣는 기름만 만들어요","주유소가 전국에 삼백 곳이에요"],"폴리머":["안 깨지는 휴대폰 케이스 재료를 만들어요","김 봉지 안쪽의 은색 비닐을 만들어요","운동화 밑창 재료를 만들어요"],"페인트":["배 밑바닥에 칠하는 페인트를 만들어요. 따개비가 안 붙어요","아파트 이름을 쓰는 페인트를 만들어요","마르는 데 5분 걸리는 페인트예요"],"가스켐":["반도체 공장에 넣는 가스를 만들어요","냉장고를 차갑게 하는 가스를 만들어요","풍선 가스도 만들고 병원 가스도 만들어요"],"바이오켐":["옥수수로 비닐봉지를 만들어요","커피 찌꺼기로 숯을 만들어요","튀김 기름을 모아서 비행기 기름으로 바꿔요"]},"build":{"건설":["아파트를 지어요. 이름이 전부 영어예요","다리를 놓아요. 섬 두 개를 이었어요","지하철 터널을 파요"],"시멘트":["시멘트를 만들어요. 트럭이 새벽부터 나가요","겨울에도 굳는 시멘트를 만들어요","방파제에 놓는 큰 돌을 만들어요"],"하우징":["작은 집을 하루 만에 지어요","한옥을 고쳐요","오래된 빌라를 사서 고쳐 팔아요"],"엔지니어링":["낡은 건물을 조용히 부숴요","사막에 공장을 지어 주고 와요","둑과 수문을 살펴봐요"],"랜드스케이프":["놀이터를 만들어요","아파트에 소나무를 심어요. 한 그루에 천만 원이래요","골프장 잔디를 깔아요"],"엘리베이터":["엘리베이터를 고쳐요","계단에 앉아서 오르는 의자를 달아요","무빙워크를 만들어요. 공항마다 있어요"]},"fin":{"은행":["시골 읍내마다 지점이 있어요","월급 통장이 많아요","시장 상인들이 아침마다 동전을 바꿔 가요"],"보험":["자동차 보험을 팔아요. 전화가 자주 와요","강아지 보험을 팔아요","농작물이 우박을 맞으면 돈을 줘요"],"증권":["주식 거래를 대신 해 줘요","객장에 늘 같은 어르신 열 분이 앉아 있어요","퇴직금을 굴려 줘요"],"카드":["할인받으려고 다들 하나씩 만들어요","해외에서 쓰면 돈을 돌려줘요","아이 용돈 카드를 만들어요"],"캐피탈":["자동차 할부를 맡아요","가게 보증금을 빌려줘요","중고 트럭을 빌려줘요"],"저축은행":["이자를 조금 더 줘요. 텔레비전 광고가 많아요","동네 어르신들 적금이 많아요","아파트 짓는 데 돈을 많이 빌려줬대요"]},"tale":{"게임즈":["퍼즐 게임 하나로 버텨요","공포 게임을 만들어요. 직원들도 무서워해요","농사짓는 게임인데 어른들이 더 해요"],"엔터":["트로트 가수가 넷 있어요","연습생 서른 명이 지하에서 춤을 춰요","개그맨들이 모여 만든 회사예요"],"시네마":["시골 극장을 스무 곳 갖고 있어요","누워서 보는 극장이에요","어린이 연극만 40년째 해요"],"뮤직":["옛날 가요를 다시 찍어 내요","드라마 노래를 만들어요","빗소리 음반이 제일 많이 팔렸대요"],"북스":["어린이 만화를 그려요","문제집을 만들어요. 답이 뒤에 있어요","요리책 한 권이 30년째 팔려요"],"투어":["효도 여행을 보내 줘요","수학여행 버스를 몰아요","혼자 가는 사람들끼리 묶어 줘요"]}};
const LINE={big:['어르신들도 이름을 알아요.','해마다 배당금을 줘요.','직원 가족만 해도 작은 도시예요.','신입 사원 뽑는 날이면 학교 하나를 빌려요.'],mid:['아는 사람은 다 아는 회사예요.','외국에서 더 유명해요.','대기업에 물건을 넣어요.','사장이 아직도 공장에서 점심을 먹어요.'],small:['직원이 마흔 명쯤이에요.','거래처가 한 곳뿐이에요.','사장이 직접 배달도 해요.','건물 2층을 빌려 써요.'],start:['창업한 지 얼마 안 됐어요.','대표가 스물아홉이에요.','사무실에 침낭이 있어요.','아직 돈은 못 벌어요.']};
/* what is heard, for a firm that is already there: [good, bad] */
const HEAR=[['주문서가 내년 것까지 찼대요.','창고에 안 팔린 물건이 천장까지 쌓였대요.'],['임원들이 자기 돈으로 주식을 사요.','임원들이 조용히 주식을 팔아요.'],['빚을 다 갚았대요.','돈 갚을 날을 또 미뤘대요.'],['경쟁 회사가 손을 들었대요.','제일 큰 손님이 떠났대요.'],['공장 불이 밤에도 켜져 있어요.','공장 주차장이 비었어요.'],['새 물건이 처음 나온 날 다 팔렸대요.','새 물건이 또 미뤄졌대요.']];
const KIDS=['chip','net','move','food','style','body','earth','build','fin','tale','chem'];
function make(PAST,NEXT,hash){
 const OLD=new Set(PAST.map(f=>f[0])),HAND=Object.fromEntries([...PAST,...NEXT].map(f=>[f[0],f])),cap=(v,a,b)=>Math.max(a,Math.min(b,v)),Y0=2005,Y1=2070;
 const ind=id=>id[0]==='~'?id.split('~')[1]:TO[id]||KIND[id]||HAND[id]?.[6]||HAND[id]?.[4]?.trim?.()||NKIND[id]||'tale';
 const lerp=(H,y)=>{const K=H.k,V=H.v;if(y<=K[0])return V[0];for(let i=1;i<K.length;i++)if(y<=K[i]){const a=V[i-1],b=V[i],t=(y-K[i-1])/(K[i]-K[i-1]);return a>0&&b>0?Math.exp(Math.log(a)*(1-t)+Math.log(b)*t):a+(b-a)*t}return null};
 const table=o=>{const k=Object.keys(o).map(Number).sort((a,b)=>a-b);return {k,v:k.map(x=>o[x])}},W=Object.fromEntries(Object.entries(WAVE).map(([k,s])=>[k,table(c(s))])),CUR=Object.fromEntries(PAST.map(f=>[f[0],table(f[4])]));
 const TN=Object.fromEntries(KIDS.map(k=>[k,Object.keys(MAKE[k])]));
 const gauss=(...a)=>{const u=Math.max(1e-6,hash(...a,'u')),v=hash(...a,'v');return cap(Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v),-2.6,2.6)};
 /* what money runs to (planner: "계절별로 정답을 정해놓진 말지"). No order and no names: every one to three years something else is hot, and which it
  * is — firms, homes, coins, the dollar, gold — is drawn anew. The only habit there is: what has risen most is a little likelier to be the one that falls next.
  * Now and then everything on a screen falls together. Until 2026 things went about as they went; this is for the years nobody knows */
 const CLS=['stock','home','coin','dollar','gold'],HOT={stock:[.12,.15],home:[.06,.08],coin:[.5,.75],dollar:[.08,.1],gold:[.1,.13]},COLD={stock:[-.12,-.2],home:[-.05,-.08],coin:[-.5,-.6],dollar:[-.05,-.06],gold:[-.07,-.08]},WT={stock:.3,home:.21,coin:.2,dollar:.14,gold:.15};
 const draw=(w,x)=>{let t=Object.values(w).reduce((a,b)=>a+b,0)*x;for(const k in w){t-=w[k];if(t<0)return k}return Object.keys(w)[0]};
 const eras=seed=>{const L=life(seed);if(L.era)return L.era;const A=[];let y=2026.1+hash(seed,'e0')*.8,last=null;for(let i=0;y<Y1;i++){const h=x=>hash(seed,'era',i,x),shock=i>0&&h('s')<.2,w={...WT};if(last){w[last]*=.35}if(shock){w.stock=0;w.coin=.05;w.home*=.5}const hot=draw(w,h('h')),c={...WT};delete c[hot];if(last&&last!==hot)c[last]*=4.5;const cold=shock?'stock':draw(c,h('c')),v={};for(const k of CLS){const m=(T,x)=>T[k][0]+T[k][1]*x;v[k]=k===hot?m(HOT,h('m'+k)):k===cold||shock&&k==='coin'?m(COLD,shock?.4+h('m'+k)*.6:h('m'+k)):(h('n'+k)-.5)*HOT[k][0]*.7+({stock:-.005,coin:-.16,gold:-.02}[k]||0)}
   const n=shock?.5+h('l')*.8:.7+h('l')*1.7;A.push({y,to:y+n,hot,cold,shock,v,i});y+=n;last=hot}return L.era=A};
 const era=(y,seed)=>eras(seed).find(e=>y>=e.y&&y<e.to)||null;
 /* the pull on one kind of thing, added up quarter by quarter from 2026 on */
 const pull=(w,y,seed)=>{const L=life(seed),A=(L.pull??={})[w]??=(()=>{const a=[0];for(let q=0;q<(Y1-2026)*4;q++)a.push(a[q]+(era(2026+q/4+.125,seed)?.v[w]||0)/4);return a})();const x=cap((y-2026)*4,0,A.length-1.001),i=Math.floor(x);return A[i]+(A[i+1]-A[i])*(x-i)};
 /* everything about one life is worked out once; two lives are kept, no more */
 const LIVES=new Map();
 function life(seed){let L=LIVES.get(seed);if(L)return L;if(LIVES.size>1)LIVES.delete(LIVES.keys().next().value);L={ix:{},p:{},gen:null};LIVES.set(seed,L);
  L.swap={};for(const k of KIDS)L.swap[k]=hash(seed,'sw',k)<.22?KIDS[Math.floor(hash(seed,'sw2',k)*KIDS.length)]:k;return L}
 /* a trade as a whole: 1 in 2005. Before 2026 the shape we know, early or late, strong or weak; after it nobody knows */
 function trade(k,y,seed){if(k==='coin'||!WAVE[k])return 1;const L=life(seed);let A=L.ix[k];if(!A){const sh=(hash(seed,'sh',k)-.5)*2.4,pw=.35+hash(seed,'pw',k)*.6,w=W[L.swap[k]];A=L.ix[k]=[];for(let i=0;i<=Y1-Y0;i++){const yr=Y0+i;if(yr<=2026)A[i]=Math.pow(lerp(w,cap(yr+sh,Y0,2026)),pw)*Math.exp(gauss(seed,'ti',k,yr)*.05);else{const down=pull('stock',yr,seed)-pull('stock',yr-1,seed),boom=Math.sin((yr+hash(seed,'bo',k)*9)/(3.2+hash(seed,'bp',k)*1.6))*.09;A[i]=A[i-1]*Math.exp(.034+down*(.75+hash(seed,'cb',k,yr)*.5)+boom+gauss(seed,'ty',k,yr)*.1)}}}
  const i=cap(y-Y0,0,Y1-Y0-.001),a=Math.floor(i);return Math.exp(Math.log(A[a])*(1-(i-a))+Math.log(A[a+1])*(i-a))}
 /* how each size walks: yearly drift beside the trade, how much it follows it, its own weather, how often it ends */
 const WALK={big:[.002,.85,.13,.002],mid:[-.014,.9,.2,.009],small:[-.036,.9,.29,.022]};
 /* seats: [how many, size, years between births] */
 const SEAT=[[2,'big',24],[2,'mid',14],[2,'small',8],[2,'start',4.3]];
 function born(seed){const L=life(seed);if(L.gen)return L.gen;const G=[];KIDS.forEach((k,ki)=>{let no=0;const o=Math.floor(hash(seed,'nm',k)*HEAD.length);SEAT.forEach(([n,z,gap],si)=>{for(let j=0;j<n;j++){let y=z==='start'?Y0-1+hash(seed,'b0',k,si,j)*gap:Y0-2-hash(seed,'b0',k,si,j)*(z==='big'?30:z==='mid'?18:7);for(let q=0;y<2058&&q<40;q++){if(q===0||y>=Y0){const id=`~${k}~${si}${j}~${q}`,h=x=>hash(seed,id,x);G.push({id,k,z,y:Math.floor(y*4)/4,n:HEAD[(o+no*7)%HEAD.length]+TN[k][no%6],what:MAKE[k][TN[k][no%6]][(Math.floor(no/6)+Math.floor(hash(seed,'w0',k)*3))%3]+'. '+LINE[z][Math.floor(h('l')*LINE[z].length)],c0:Math.round({big:3e4,mid:2500,small:260,start:140}[z]*Math.exp(h('c')*{big:2.2,mid:1.8,small:1.6,start:2.3}[z]))});no++}y=Math.max(y,y<Y0?Y0+hash(seed,'bf',k,si,j)*gap*.8:0)+gap*(.7+hash(seed,'bg',k,si,j,q)*.6)}}})});
  L.by=Object.fromEntries(G.map(g=>[g.id,g]));return L.gen=G}
 const firm=(id,seed)=>{if(id?.[0]!=='~')return HAND[id];born(seed);const g=life(seed).by[id];return g?[g.id,g.n,g.y,g.what,null,0,g.k]:undefined};
 const quality=(seed,id)=>{const r=hash(seed,'q',id);return r<.1?'star':r<.4?'ok':'dud'};
 /* a young firm: most rise a little and stop; it dies, it stays, or it is the one */
 const young=(seed,id,t)=>{const q=quality(seed,id),h=hash(seed,'k',id),top={star:4.5+Math.exp(h*2.6),ok:1+h*1.2,dud:1.3+h*1.6}[q];
  return q==='star'?Math.exp(Math.log(top)*Math.min(1,t/9)**1.25)*(t<2?1-.18*Math.sin(t/2*Math.PI):1):q==='ok'?1+(top-1)*Math.min(1,t/8):t<2.2?1+(top-1)*Math.sin(t/2.2*Math.PI/2):Math.max(0,top*(1-(t-2.2)/(1.4+hash(seed,'d',id)*3)))};
 /* does a name we know go the way we know? in about four lives of ten. Else it half-succeeds, or somebody else does it instead */
 const fate=(seed,id)=>{const r=hash(seed,'fate',id);return r<.34?1:r<.67?.34:-.3};
 /* yearly path of one firm from its first year, worked out once */
 function path(id,seed){const L=life(seed);if(L.p[id])return L.p[id];const g=id[0]==='~'?(born(seed),L.by[id]):null,f=g?null:HAND[id],y0=g?g.y:f?.[2];if(y0===undefined)return null;const k=ind(id),st=Math.max(y0,Y0),A=[1];let dead=null,mx=1;
  const walk=(z,yr)=>{const [mu,be,sg,hz]=WALK[z],a=trade(k,yr,seed),b=trade(k,yr+1,seed);return [mu+be*Math.log(b/a)+gauss(seed,'wk',id,Math.floor(yr))*sg,hz]};
  const N=Math.ceil(Y1-st);for(let i=0;i<N;i++){const yr=st+i,v=A[i];if(dead!==null||v<=0){A.push(0);continue}let nx;
   if(g&&g.z!=='start'){const [d,hz]=walk(g.z,yr);nx=v*Math.exp(d+(v<.45*mx?.03:0));if(yr>2005.9&&hash(seed,'die',id,i)<hz*(v<.4*mx?7:1))nx=0}
   else if((id==='dollar'||id==='goldbar')&&yr<2026)nx=lerp(CUR[id],Math.min(yr+1,2026));   // money and gold are not a firm: no fate, only the seasons
   else if(OLD.has(id)&&yr<2026){const e=fate(seed,id),s=(hash(seed,'fs',id)-.5)*1.2,q=x=>{const w=lerp(CUR[id],cap(x+(x>y0+.5?s:0),y0,2026));return w??0},a=q(yr),b=q(yr+1);
    if(e===1)nx=b<=0?0:a>0?v*Math.exp(Math.log(b/a)*(.6+hash(seed,'fp',id)*.35)):0;else if(e>0)nx=b<=0&&hash(seed,'fd',id)<.7?0:v*Math.exp(cap(Math.log(Math.max(b,.05)/Math.max(a,.05)),-1.1,1.1)*e+gauss(seed,'fg',id,i)*.2);else{const [d]=walk('small',yr);nx=v*Math.exp(cap(Math.log(Math.max(b,.05)/Math.max(a,.05)),-1,1)*e+d*.6);if(hash(seed,'die',id,i)<.04)nx=0}}
   else{const t=yr-y0,coin=k==='coin';if(!OLD.has(id)&&t<9){const a=young(seed,id,t),b=young(seed,id,t+1);nx=b<.03?0:v*(a>0?b/a:0)*Math.exp(Math.log(trade(k,yr+1,seed)/trade(k,yr,seed))*.45+gauss(seed,'yw',id,i)*.1)}else if(coin){const w=id==='goldbar'?'gold':id==='dollar'?'dollar':'coin',d=pull(w,yr+1,seed)-pull(w,yr,seed);nx=v*Math.exp(w==='coin'?d*(.7+hash(seed,'cb',id)*.6)+.02+gauss(seed,'wk',id,i)*.3:d+(w==='gold'?.02-Math.max(0,Math.log(v/12))*.1:-Math.log(v/1.3)*.14)+gauss(seed,'wk',id,i)*.05)}else{const [d,hz]=walk(BIG.includes(id)?'big':'mid',yr);nx=v*Math.exp(d);if(hash(seed,'die',id,i)<hz*(v<.4*mx?7:1))nx=0}}
   if(!(nx>.012))nx=0;if(nx===0)dead=i+1;A.push(nx);mx=Math.max(mx,nx)}
  return L.p[id]={st,A,dead:dead===null?null:st+dead}}
 function worth(id,y,seed){if(id==='dollar'&&y<=2026){const v=lerp(CUR.dollar,y);return v*(1+(hash(seed,'w',id,Math.floor(y*4))-.5)*.06)}const P=path(id,seed);if(!P)return 0;const x=y-P.st;if(x<=0)return P.A[0];const i=Math.min(P.A.length-2,Math.floor(x)),t=x-i,a=P.A[i],b=P.A[i+1];if(a<=0)return 0;const v=b>0?Math.exp(Math.log(a)*(1-t)+Math.log(b)*t):a*(1-t)*(1-t*.6);return v<.012?0:v*(1+(hash(seed,'w',id,Math.floor(y*4))-.5)*.1)}
 /* a name we know is so big that, had it gone as we remember, it would stand at 60–270조 (the big ones) or 0.4–6조 by the end or at its best */
 const AT=Object.fromEntries(PAST.map(f=>{const v=Object.values(f[4]),e=Math.max(1,f[4][2026]||0,Math.sqrt(Math.max(...v)));return [f[0],(BIG.includes(f[0])?6e5*Math.exp(hash('c',f[0])*1.5):4e3*Math.exp(hash('c',f[0])*2.7))/e]}));
 /* how big: hundred millions of won. The line moves with prices */
 const worthOf=(id,y,seed)=>{const g=id[0]==='~'?(born(seed),life(seed).by[id]):null,c0=g?g.c0:OLD.has(id)?AT[id]:120*Math.exp(hash('c',id)*2.4);return c0*worth(id,y,seed)};
 const up1=(id,y,seed)=>{const P=path(id,seed);if(!P||y-P.st<.4)return 0;const a=worth(id,Math.max(P.st,y-1),seed),b=worth(id,y,seed);return a>0?b/a-1:0};
 function sizeOf(id,y,seed,infl=1){if(ind(id)==='coin')return 'coin';const v=worthOf(id,y,seed)/infl,g=firm(id,seed),young_=(id[0]==='~'?life(seed).by[id].z==='start':!OLD.has(id))&&y-g[2]<12;return young_?v>=5000?'uni':'start':v>=3e4?'big':v>=3000?'mid':'small'}
 /* in trouble: far under where it stood three years ago */
 const state=(id,y,seed)=>{const P=path(id,seed);if(!P)return null;const v=worth(id,y,seed),u=up1(id,y,seed),a=worth(id,Math.max(P.st,y-3),seed),n=worth(id,y+.8,seed);return u>=.6?'hot':v<a*.5||n<v*.35&&hash(seed,'sg',id)<.65?'bad':null};
 /* who can be bought: everybody who is there. The dollar is at the bank */
 const list=(y,seed)=>[...PAST,...NEXT].filter(f=>f[0]!=='dollar'&&y>=f[2]&&(f[5]||y<f[2]+(OLD.has(f[0])?14:12))).concat(born(seed).filter(g=>y>=g.y).map(g=>firm(g.id,seed))).filter(f=>worth(f[0],y,seed)>0);
 const soon=(y,seed)=>[...PAST,...NEXT].filter(f=>f[2]>y&&f[2]<=y+3).concat(born(seed).filter(g=>g.z==='start'&&g.y>y&&g.y<=y+2).map(g=>firm(g.id,seed))).sort((a,b)=>a[2]-b[2]).slice(0,5);
 /* four things that may be heard. About a young firm they tell its make; about another, the three years ahead. Right about two times in three */
 function says(seed,id,y=0){const o=(n)=>Array.from({length:n},(_,i)=>i).sort((a,b)=>hash(seed,'o',id,Math.floor(y/2),a)-hash(seed,'o',id,Math.floor(y/2),b)),P=path(id,seed),yg=!OLD.has(id)&&(id[0]!=='~'||life(seed).by[id].z==='start')&&y-(P?.st||0)<6;
  if(yg){const p={star:.8,ok:.5,dud:.27}[quality(seed,id)];return o(4).map(i=>{const good=hash(seed,'t',id,i)<p;return {good,t:TALK[i][good?0:1]}})}
  const r=worth(id,y+3,seed)/Math.max(.01,worth(id,y,seed)),p=r>1.35?.65:r>1.05?.55:r>.75?.45:.34;return o(HEAR.length).slice(0,4).map(i=>{const good=hash(seed,'t',id,Math.floor(y/2),i)<p;return {good,t:HEAR[i][good?0:1]}})}
 /* the trade everybody talks about this year, and how the whole market did */
 const wind=(y,seed)=>{const L=KIDS.map(k=>[k,trade(k,y,seed)/trade(k,y-1,seed)-1]).sort((a,b)=>b[1]-a[1]);return {k:L[0][0],r:L[0][1],low:L.at(-1)[0],lr:L.at(-1)[1],all:L.reduce((a,x)=>a+x[1],0)/L.length}};
 /* how each kind of thing really went around this day: half a year behind, half a year ahead. The street smells it; it does not know it */
 const flow=(y,seed,home)=>{const a=y-.5,b=y+.5,g=f=>{const p=f(a),q=f(b);return p>0?q/p-1:0},c=['coin','ether'].map(i=>worth(i,a,seed)>0?g(t=>worth(i,t,seed)):0);return {stock:g(t=>KIDS.reduce((s,k)=>s+trade(k,t,seed),0)),home:g(home),coin:y<2012.5?0:c[0]*.6+c[1]*.4,dollar:g(t=>worth('dollar',t,seed)),gold:g(t=>worth('goldbar',t,seed))}};
 return {flow,OLD,ind,firm,quality,fate,CLS,eras,era,pull,worth,worthOf,up1,sizeOf,state,list,soon,says,wind,trade,born,path}}
const TALK=[['대표가 월급을 제일 늦게 받아요.','대표가 회사보다 먼저 외제차를 샀어요.'],['한 번 쓴 사람 열에 여덟이 다시 써요.','광고를 끄면 손님이 끊겨요.'],['통장에 2년 버틸 돈이 있어요.','다음 달 월급을 투자금으로 줄 거래요.'],['그만둔 직원이 다시 돌아왔어요.','개발 책임자가 석 달 사이에 두 번 바뀌었어요.']];
/* the first later ones, written before there were trades */
const NKIND={knee:'body',nurse:'body',bone:'body',heartp:'body',lettuce:'food',kimchi:'food',drone:'move',tutor:'net',shoe:'style',star:'chip',tile:'build',sea:'earth',cloud:'earth',quiet:'build',sleep:'body',fur:'net',voice:'tale',memory:'tale'};
const api={WENT,RUN,KIND,BIG,IND,SIZE,KIDS,HEAD,MAKE,LINE,HEAR,TALK,make};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VerdictFirms=api;
})(typeof window!=='undefined'?window:globalThis);
