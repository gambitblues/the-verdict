/* THE VERDICT v15.6 — where the money goes (planner, 2026-12-28: "시대별에 맞게 시세도 오르고", "유망한 기업에 투자, 가명이라 설명을 봐야",
 * "가방이나 차는 실제 이름으로", "부동산도 저렇게", "돈 쓸 데는 이렇게나 많아").
 *  goods    bags, watches, cars: real names, rounded prices of 2026 that move with the year. Cars lose, watches keep
 *  days     one expensive day. It costs a turn and leaves a picture
 *  firms    false names. Those of 2011–26 went the way the real ones went; the later ones are decided by the seed, and the notes about them tell
 *  estate   flats, shops, land: a price that climbs and sinks, rent, a loan the salary can carry
 *  auction  one thing a season, one rival. giving: with a name or without
 * Money is 만 원. Pure rules first (tests/market.test.cjs). Saved in S.turn.w; the street is the way in. */
(root=>{
'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
/* ---- prices by year: what 100 of 2026 costs then */
const GROW={bag:.052,watch:.045,ring:.035,car:.022,day:.028,give:.025,wine:.05,art:.04,home:.026,gift:.025};
const index=(kind,y)=>Math.pow(1+(GROW[kind]||.025),y-2026);
const round=n=>n>=1000?Math.round(n/10)*10:n>=100?Math.round(n/5)*5:Math.max(1,Math.round(n));
const price=(kind,base,y)=>base?round(base*index(kind,y)):0;
/* [id, kind, name, price of 2026, charm, shape, colour, the day it came home] */
const GOODS=[
 ['tabby','bag','코치 태비 숄더백',75,3,'flap','#a5672f','상자를 열 때 종이 소리가 났습니다. 그 소리까지 값에 들어 있는 것 같았습니다.'],
 ['neverfull','bag','루이 비통 네버풀',290,5,'tote','#7a4f2a','기록 세 권이 들어갔습니다. 정말로 안 찼습니다. 실무관이 이름값을 한다고 했습니다.'],
 ['ladydior','bag','디올 레이디 백',980,8,'boston','#2b2b33','엘리베이터에서 모르는 사람이 가방한테 인사를 했습니다.'],
 ['classic','bag','샤넬 클래식 플랩백',1750,10,'flap','#17181d','대기 번호는 214번이었습니다. 문을 열고 들어가는 데 여섯 시간, 고르는 데 4분 걸렸습니다.'],
 ['birkin','bag','에르메스 버킨 30',2600,13,'boston','#c06a2c','매장 직원이 장갑을 끼고 꺼냈습니다. 나도 모르게 두 손으로 받았습니다.'],
 ['prx','watch','티쏘 PRX',98,3,'watch','#2f6ea8','초침이 흐르는 걸 3분 동안 봤습니다. 휴정이 끝난 줄도 몰랐습니다.'],
 ['tank','watch','까르띠에 탱크',560,6,'square','#8a5a34','네모난 시계입니다. 변호사 한 분이 변론을 하다 말고 내 손목을 봤습니다.'],
 ['speed','watch','오메가 스피드마스터',1080,8,'watch','#22252c','달에 다녀온 시계라고 합니다. 나는 서초동까지만 다녀옵니다.'],
 ['sub','watch','롤렉스 서브마리너',1550,10,'watch','#1f6b4a','수심 300미터까지 버틴답니다. 세면대 앞에서 풀어 놓고 손을 씻었습니다.'],
 ['patek','watch','파텍 필립 칼라트라바',4900,14,'watch','#c9a45c','설명서 첫 장에 다음 세대를 위해 맡아 두는 거라고 적혀 있었습니다.'],
 ['avante','car','현대 아반떼',2350,2,'sedan','#8d98a5','시동을 걸고 10분 동안 비상등만 켜 봤습니다. 첫 목적지는 엄마 집이었습니다.'],
 ['k5','car','기아 K5',3150,3,'sedan','#b3262e','빨간색을 골랐습니다. 법원 주차장에서 내 차만 빨간색이었습니다.'],
 ['sorento','car','기아 쏘렌토',4200,4,'suv','#e9ecef','짐칸에 기록 상자가 열두 개 들어갑니다. 캠핑은 아직 한 번도 못 갔습니다.'],
 ['grandeur','car','현대 그랜저',4700,5,'sedan','#23262d','주차장에서 경비 아저씨가 경례를 했습니다. 어제까지는 안 하셨습니다.'],
 ['g80','car','제네시스 G80',6900,7,'sedan','#27406b','문이 닫히는 소리가 두꺼웠습니다. 괜히 세 번 여닫았습니다.'],
 ['five','car','BMW 5시리즈',7800,8,'sedan','#3a3f4a','고속도로에서 속도계를 보고 놀랐습니다. 다음 주 배당이 교통 사건이었습니다.'],
 ['s','car','벤츠 S클래스',16500,11,'sedan','#101216','뒷자리가 더 좋은 차인데 앞에만 앉습니다. 운전할 사람이 나뿐입니다.'],
 ['p911','car','포르쉐 911',19500,13,'coupe','#e4b51c','부장님이 주차장에서 한 바퀴 돌아보고 말했습니다. “자네, 이거 신고는 했나?”'],
 ['roma','car','페라리 로마',36000,16,'coupe','#c3161c','시동 소리에 3층 창문이 열렸습니다. 다음 날부터 지하철로 출근했습니다.'],
 ['wedding','ring','14K 커플링',60,1,'ring','#e7c36b','안쪽에 날짜를 새겼습니다. 글자가 작아서 돋보기로 봐야 합니다.'],
 ['tiff','ring','티파니 솔리테어 반지',1150,6,'ring','#9fd8d3','파란 상자를 코트 안주머니에 넣고 걸었습니다. 자꾸 손이 갔습니다.'],
 ['dia','ring','까르띠에 다이아몬드 반지',3200,9,'ring','#dfe8f5','조명 아래서 직원이 반지를 천천히 돌렸습니다. 벽에 별이 떴습니다.']];
const goods=id=>GOODS.find(g=>g[0]===id);
/* what it brings when sold: a car is worth less every month, the rest keep up with the shop window less a fee */
const resale=(g,y0,y)=>g[1]==='car'?round(price('car',g[3],y0)*Math.max(.12,.82*Math.pow(.86,y-y0))):round(price(g[1],g[3],y)*(g[1]==='watch'?.86:g[1]==='bag'?.72:.5));
const carCost=g=>round(12+g[3]*.0042);
const charm=own=>['bag','watch','car','ring'].reduce((a,k)=>a+Math.max(0,...own.map(o=>goods(o[0])).filter(g=>g?.[1]===k).map(g=>g[4])),0);
/* a judge who wears a year's salary is looked at */
const flash=(own,salary)=>{const v=own.reduce((a,o)=>a+(goods(o[0])?.[3]||0),0);return v>salary*36?2:v>salary*16?1:0};
/* bottles: the longer they lie the more they do on the evening they are opened */
const WINES=[['talbot','샤토 딸보',13,'#5b1a28'],['barolo','바롤로',16,'#6d2430'],['dom','돔 페리뇽',38,'#3c5a3a'],['margaux','샤토 마고',130,'#3f1422'],['conti','로마네 콩티',3800,'#2b0f18']];
const wineWorth=(base,y0,y)=>round(price('wine',base,y0)*Math.pow(1.055,y-y0));
const wineUp=(base,years)=>Math.round(3+Math.log10(base)*3+Math.min(9,years*.7));
/* one expensive day: [id, group, name, what it is, price, effects, need, what is left] */
const DAYS=[
 ['omakase','맛','스시 오마카세, 카운터석','열두 점, 말은 셰프만 해요',28,{stress:-10,insight:1},,'열한 번째 점에서 배가 찼습니다. 열두 번째는 존경심으로 먹었습니다.'],
 ['hotel','쉼','한강이 보이는 호텔에서 하룻밤','휴대폰은 금고에 넣어요',55,{stress:-20},,'금고 비밀번호를 사건번호로 했다가 잊어버렸습니다. 덕분에 하루 더 쉬었습니다.'],
 ['yacht','쉼','한강 요트','반포대교 불빛 아래',70,{stress:-16,heart:2},,'물 위에서 법원 쪽을 봤습니다. 내 방 창문만 켜져 있었습니다. 불을 안 끄고 왔습니다.'],
 ['concert','맛','빈 필하모닉 내한, R석','앞에서 여섯 번째 줄',45,{heart:4,stress:-12},,'2악장에서 옆자리 어르신이 울었습니다. 휴지를 건네다 나도 한 장 썼습니다.'],
 ['class','배움','첼로 배우기 석 달','송진 냄새, 굳은살 하나',90,{insight:3,stress:-12},,'석 달 만에 ‘나비야’를 켰습니다. 개가 다른 방으로 갔습니다.'],
 ['pottery','배움','도자기 굽기','이천, 가마 앞에서 하루',25,{heart:2,stress:-12},,'그릇이 한쪽으로 기울었습니다. 그 그릇에만 밥을 담게 됩니다.'],
 ['pilot','모험','경비행기 조종 체험','화성 하늘 40분',60,{body:2,insight:2,stress:-10},{body:40},'교관이 손을 뗐습니다. 20초 동안 정말로 내가 날렸습니다. 소리를 질렀습니다.'],
 ['aurora','모험','오로라 보러 가기','캐나다 옐로나이프, 영하 31도',780,{heart:6,stress:-32},,'사흘째 밤에 하늘이 초록색으로 흘렀습니다. 속눈썹이 얼어서 눈을 못 감았습니다.'],
 ['base','모험','히말라야 베이스캠프','열이틀을 걸어 5,364미터',650,{body:8,insight:4,stress:-26},{body:60},'숨이 안 쉬어져서 열 걸음마다 섰습니다. 고민이 하나씩 떨어져 나갔습니다. 무거운 것부터요.'],
 ['desert','모험','사하라 250킬로미터','엿새 동안 짐을 지고 뛰어요',720,{body:10,fame:4,stress:-14},{body:72},'발톱이 세 개 빠졌습니다. 결승선에서 준 건 찬물 한 컵이었습니다. 제일 비싼 물이었습니다.'],
 ['antarctic','모험','남극 가는 배','드레이크 해협, 파도 9미터',2900,{insight:6,heart:4,stress:-40},{body:45},'펭귄이 내 장화를 쪼았습니다. 여기서는 아무도 판사님이라고 부르지 않습니다.'],
 ['moon','모험','지구를 내려다보는 11분','로켓 표 한 장',62000,{insight:9,heart:6,fame:9,stress:-40},{body:60},'창밖에 검은 하늘과 얇은 파란 선이 있었습니다. 저 선 안에서 다들 싸우고 있었습니다.'],
 ['check','몸','전신 정밀검진','하루 종일 누워 있어요',320,{hp:14},,'의사가 화면을 가리켰습니다. “여기 이거, 작년에 오셨으면 없었을 겁니다. 내년에 오셨으면 늦었고요.”'],
 ['pt','몸','개인 트레이너 석 달','일주일에 세 번, 아침 여섯 시',210,{body:6,hp:8,stress:-4},,'트레이너가 매번 “마지막 하나”라고 했습니다. 마지막이 스물일곱 번이었습니다.'],
 ['retreat','몸','산속 절에서 열흘','새벽 네 시 종소리',60,{stress:-34,hp:10},,'첫날은 말이 하고 싶어 죽을 뻔했습니다. 열흘째에는 아무 말도 하기 싫었습니다.']];
/* giving: [id, name, for whom, price, months until something comes back, what comes back] */
const GIVE=[
 ['scholar','장학금','공부를 그만두려던 아이 한 명의 4년',480,52,'졸업장 사본이 왔습니다. 뒷면에 연필로 적혀 있습니다. ‘누군지 모르지만, 4년 동안 매일 고마웠습니다. 저도 그런 사람이 되려고요.’'],
 ['ward','소아병동','수술비를 못 낸 아이의 병원비',620,20,'병원 앞에서 아이가 뛰다가 내 다리에 부딪혔습니다. 가슴에 긴 흉터가 있었습니다. “죄송합니다!” 하고 또 뛰어갔습니다.'],
 ['meal','무료 급식소','동네 어르신 한 달 밥값',110,8,'급식소 앞을 지나는데 할머니가 귤을 하나 쥐여 줍니다. 누구인지 모르고 주는 겁니다. 다들 하나씩 받았습니다.'],
 ['rent','청년 월세','반지하에서 버티는 사람의 1년',360,28,'동네에 작은 빵집이 생겼습니다. 벽에 적혀 있습니다. ‘월세를 내 준 분께. 언제든 공짜입니다. 얼굴을 몰라서 모두에게 친절하겠습니다.’'],
 ['layoff','문 닫은 공장','여섯 식구의 반년 생활비',900,34,'택시 기사가 거울로 봅니다. “공장이 문 닫고 죽으려고 했는데, 누가 반년을 살려 줬어요. 그래서 저는 신호를 잘 지켜요.”'],
 ['dogs','유기견 보호소','겨울 사료와 견사 지붕',90,10,'진솔이 사진을 보내왔습니다. 지붕 아래 개가 열한 마리입니다. 한 마리는 입에 내 장갑을 물고 있습니다.']];
/* ---- firms. H: what became of them year by year. Bought at the price of the day */
const PAST=[
 ['berry','베리마켓',2015,'동네 사람끼리 만나서 쓰던 물건을 팔아요. 판교 회사원 몇이 만들었는데, 수수료를 안 받는대요.',{2015:1,2017:3,2019:11,2021:42,2023:38,2026:46}],
 ['send','삐삐송금',2015,'전화번호만 알면 3초 만에 돈을 보내요. 은행들이 다 안 된다고 했대요. 치과 의사가 차린 회사예요.',{2015:1,2017:5,2019:22,2021:55,2023:36,2026:60}],
 ['rocket','새벽트럭',2014,'밤에 주문하면 아침에 문 앞에 있어요. 몇 년째 적자인데 창고를 계속 지어요.',{2014:1,2016:2.4,2018:3.6,2021:15,2022:5,2024:7,2026:9}],
 ['rider','철가방들',2012,'전단지를 주워다 앱에 넣어요. 직원들이 이상한 글씨체를 직접 만들어요.',{2012:1,2014:7,2016:15,2019:40,2020:44,2026:44}],
 ['chip','초록칩',2012,'게임 그래픽 카드를 만들어요. 요즘은 대학원생들이 계산하려고 사 간대요. 이유는 아무도 몰라요.',{2012:1,2015:2,2017:9,2018:7,2021:34,2022:18,2024:95,2026:125}],
 ['coin','모래금',2012,'컴퓨터가 캐는 금이래요. 피자 두 판을 이걸로 산 사람이 있대요. 주인이 누군지 아무도 몰라요.',{2012:1,2013:18,2015:7,2017:85,2018:26,2021:170,2022:70,2025:300,2026:240}],
 ['seven','일곱소년',2013,'빚을 내서 연습실을 얻은 작은 기획사예요. 연습생 일곱 명이 방 하나에서 산대요.',{2013:1,2015:3,2017:16,2020:52,2021:85,2022:34,2026:58}],
 ['shoes','신발사진관',2013,'신발 사진을 올리던 동호회예요. 갑자기 옷을 팔기 시작했어요. 고등학생들이 다 알아요.',{2013:1,2016:6,2019:22,2022:32,2026:30}],
 ['powder','까만가루',2014,'배터리에 들어가는 까만 가루를 만들어요. 사장님도 설명하다가 웃어요. 공장이 포항에 있어요.',{2014:1,2018:4,2020:5,2023:62,2024:18,2026:13}],
 ['ship','쇠배공업',2012,'큰 배를 만들어요. 주문이 끊겨서 크레인이 멈췄대요. 그래도 용접공들이 안 떠나요.',{2012:1,2016:.3,2020:.4,2023:1.1,2026:4}],
 ['noodle','눈물라면',2012,'너무 매워서 직원들이 울면서 시식한 볶음면이에요. 할머니 때부터 하던 라면 회사예요.',{2012:1,2016:1.9,2019:3.4,2022:4.6,2023:8,2024:26,2025:46,2026:44}],
 ['memo','기억조각',2012,'빚이 많은 메모리 회사예요. 전화 회사가 샀는데 다들 비싸게 샀대요. 반도체는 한 번 좋고 한 번 나빠요.',{2012:1,2015:1.7,2018:3.2,2020:4,2022:3.4,2024:7,2025:18,2026:26}],
 ['half','반값장터',2011,'무엇이든 반값에 팔아요. 지하철 광고가 온통 이 회사예요. 연예인이 노래를 불러요.',{2011:1,2013:2.3,2016:1.2,2020:.5,2024:0,2026:0}],
 ['mini','도토리마을',2011,'작은 방을 꾸미고 배경 음악을 사요. 모르는 사람이 없어요. 요즘은 조금 조용해졌어요.',{2011:1,2012:.7,2014:.1,2019:0,2026:0}],
 ['moonc','달님코인',2019,'천 원이 늘 천 원이래요. 맡기면 1년에 이자를 20% 줘요. 만든 사람이 자신만만해요.',{2019:1,2021:12,2022:48,2023:0,2026:0}],
 ['virus','착한바이러스',2015,'암세포만 골라 잡는 바이러스를 시험해요. 마지막 시험 결과만 남았대요. 상장하고 주가가 계속 올라요.',{2015:1,2017:9,2018:6,2019:1.6,2021:.5,2026:.3}],
 ['desk','맥주사무실',2016,'책상을 빌려주고 맥주를 공짜로 줘요. 사장이 맨발로 다녀요. 세상을 바꾼대요.',{2016:1,2019:3.2,2020:.5,2023:0,2026:0}],
 ['meta','아바타광장',2021,'안경을 쓰고 들어가서 살아요. 가상의 땅을 진짜 돈으로 팔아요. 대기업이 줄을 섰대요.',{2021:1,2022:4.6,2023:.7,2026:.2}]];
/* later ones: nobody knows. [id, name, year, what it does] */
const NEXT=[
 ['knee','무릎친구',2027,'어르신 무릎에 차는 얇은 로봇이에요. 계단을 오를 때만 밀어 줘요.'],['lettuce','지하상추',2027,'문 닫은 지하상가에서 상추를 길러요. 하루에 두 번 따요.'],['sleep','잠은행',2028,'잠을 못 잔 만큼 기록했다가 언제 자야 하는지 알려 줘요.'],
 ['fur','털봉투',2029,'개가 짖는 소리를 문장으로 바꿔 줘요. 반은 배고프다는 말이래요.'],['tile','빛기와',2029,'지붕 기와가 전기를 만들어요. 한옥에도 붙일 수 있대요.'],['nurse','밤간호',2030,'혼자 사는 사람이 넘어지면 냉장고가 119에 전화해요.'],
 ['kimchi','발효탱크',2031,'김치 유산균으로 약을 만들어요. 연구소가 광주에 있어요.'],['drone','섬택배',2031,'다리가 없는 섬에 약과 우편을 날라요. 바람이 불면 쉬어요.'],['voice','목소리방',2032,'돌아가신 분의 목소리로 책을 읽어 줘요. 좋다는 사람과 무섭다는 사람이 반반이에요.'],
 ['sea','짠물정수',2033,'바닷물을 컵 하나로 걸러요. 필터를 만드는 법은 비밀이래요.'],['shoe','걷는전기',2034,'걸으면 충전되는 신발이에요. 만 보에 휴대폰 반 칸이에요.'],['tutor','옆자리쌤',2035,'아이 옆에 앉아서 답을 안 알려 주는 인공지능이에요. 엄마들이 싫어해요.'],
 ['bone','뼈프린터',2037,'부러진 뼈를 찍어서 끼워요. 병원 세 곳에서 시험 중이에요.'],['cloud','비주문',2039,'구름에 소금을 뿌려서 비를 내려요. 농협이 계약했다는 소문이 있어요.'],['memory','기억사진',2041,'눈을 감고 떠올린 장면을 흐릿하게 인화해 줘요.'],
 ['quiet','조용한도로',2044,'소리를 먹는 아스팔트를 깔아요. 병원 앞부터 깐대요.'],['heartp','심장스티커',2047,'붙이면 심장 소리를 의사에게 보내요. 한 장에 3년 가요.'],['star','별청소',2051,'하늘에 떠다니는 부서진 위성을 주워요. 자석이 아니라 그물이래요.']];
/* a wind: for two years everybody talks about one kind of firm. It lifts the good and the bad alike, and then it stops */
const WIND={body:['몸','아픈 데를 고치는 회사만 찾아요'],food:['먹거리','다들 밥상 얘기만 해요. 외국에서도 한국 음식을 찾는대요'],chip:['기계','기계가 다 한대요. 반도체 값이 하늘로 갔어요'],earth:['땅과 하늘','가뭄이 길어서 물과 전기 얘기뿐이에요'],tale:['마음','사람들이 외롭대요. 마음을 다루는 회사에 줄을 서요']};
const KINDOF={knee:'body',nurse:'body',bone:'body',heartp:'body',lettuce:'food',kimchi:'food',drone:'chip',tutor:'chip',shoe:'chip',star:'chip',tile:'earth',sea:'earth',cloud:'earth',quiet:'earth',sleep:'tale',fur:'tale',voice:'tale',memory:'tale'};
const wind=(y,seed)=>y<2028?null:Object.keys(WIND)[Math.floor(hash(seed,'wind',Math.floor((y-2028)/3))*5)];
const gust=(id,y,seed)=>{const k=KINDOF[id];if(!k||y<2028)return 1;const t=((y-2028)%3)/3;return wind(y,seed)===k?1+.55*Math.sin(t*Math.PI)**2:1};
/* what is heard about them: [good, bad]. The better the firm the more often the good one is said */
const TALK=[['대표가 월급을 제일 늦게 받아요.','대표가 회사보다 먼저 외제차를 샀어요.'],['한 번 쓴 사람 열에 여덟이 다시 써요.','광고를 끄면 손님이 끊겨요.'],['통장에 2년 버틸 돈이 있어요.','다음 달 월급을 투자금으로 줄 거래요.'],['그만둔 직원이 다시 돌아왔어요.','개발 책임자가 석 달 사이에 두 번 바뀌었어요.']];
const quality=(seed,id)=>{const r=hash(seed,'q',id);return r<.11?'star':r<.4?'ok':'dud'};
const says=(seed,id)=>{const q=quality(seed,id),p={star:.86,ok:.5,dud:.2}[q],o=[0,1,2,3].sort((a,b)=>hash(seed,'o',id,a)-hash(seed,'o',id,b));return o.map(i=>{const good=hash(seed,'t',id,i)<p;return {good,t:TALK[i][good?0:1]}})};
const hears=(insight,corp)=>1+(insight>=42)+(insight>=56)+(insight>=70||corp?1:0);
const lerp=(H,y)=>{const K=Object.keys(H).map(Number).sort((a,b)=>a-b);if(y<=K[0])return H[K[0]];for(let i=1;i<K.length;i++)if(y<=K[i]){const a=H[K[i-1]],b=H[K[i]],t=(y-K[i-1])/(K[i]-K[i-1]);return a>0&&b>0?Math.exp(Math.log(a)*(1-t)+Math.log(b)*t):a+(b-a)*t}return null};
/* the price of a share in the year y (1 on the first day). Never the future: only what the day shows */
function worth(id,y,seed){const p=PAST.find(x=>x[0]===id),n=NEXT.find(x=>x[0]===id);if(!p&&!n)return 0;const wob=(s=.07)=>1+(hash(seed,'w',id,Math.floor(y*4))-.5)*2*s;
 if(p){const v=lerp(p[4],y);if(v!==null)return Math.max(0,v*(v<.02?1:wob()));const last=p[4][2026];if(!last)return 0;const t=y-2026;return Math.max(.02,last*Math.exp(.015*t+Math.sin((y+hash(seed,'ph',id)*9)/1.7)*.22-Math.sin((2026+hash(seed,'ph',id)*9)/1.7)*.22)*wob())}
 const t=Math.max(0,y-n[2]),q=quality(seed,id),top={star:5+hash(seed,'k',id)*7,ok:1+hash(seed,'k',id)*1.2,dud:1.3+hash(seed,'k',id)*1.6}[q];
 const v=q==='star'?Math.exp(Math.log(top)*Math.min(1,t/9)**1.25)*(t<2?1-.18*Math.sin(t/2*Math.PI):1):q==='ok'?1+(top-1)*Math.min(1,t/8):t<2.2?1+(top-1)*Math.sin(t/2.2*Math.PI/2):Math.max(0,top*(1-(t-2.2)/(1.4+hash(seed,'d',id)*3)));return v<.03?0:v*wob()*gust(id,y,seed)}
const list=y=>[...PAST,...NEXT].filter(f=>y>=f[2]&&y<f[2]+(f[2]<2027?6:4));
const firm=id=>PAST.find(f=>f[0]===id)||NEXT.find(f=>f[0]===id);
const CAP=y=>y<2027?60:3000,SLOTS=6;
/* ---- estate: [id, name, where, kind, price of 2026, growth a year, swing, rent a year, x, y, a line] */
const ESTATE=[
 ['apgu','압구정 한강변 낡은 아파트','서울','재건축',620000,.036,.2,.011,35,25,'녹물이 나오는데 아무도 이사를 안 가요.'],['daechi','대치동 재건축 아파트','서울','재건축',345000,.035,.19,.014,37,26.5,'밤 열 시에 학원 버스가 줄을 서요.'],
 ['mokdong','목동 학군 아파트','서울','학군',205000,.029,.15,.019,31,25.5,'단풍나무가 5층까지 자랐어요.'],['mapo','마포 역세권 아파트','서울','역세권',185000,.03,.15,.021,33,23.5,'지하철에서 현관까지 4분이에요.'],
 ['nowon','노원 소형 아파트','서울','소형',61000,.024,.2,.03,38,21.5,'베란다에서 산이 보여요.'],['sillim','신림동 오피스텔','서울','월세',16500,.004,.06,.054,32.5,28,'빈방이 나면 일주일 안에 차요.'],
 ['seongsu','성수동 작은 빌딩','서울','빌딩',780000,.038,.24,.024,39,24.5,'1층에서 신발을 만들던 자리예요.'],['bundang','분당 신도시 아파트','경기','신도시',158000,.028,.17,.021,38.5,30,'첫 삽을 뜬 지 서른 해가 넘었어요.'],
 ['pyeong','평택 새 아파트','경기','새집',41000,.014,.22,.035,35.5,35,'공장이 다 지어지면 오른대요. 5년째 그 말이에요.'],['songdo','송도 바다 쪽 아파트','인천','새집',84000,.022,.24,.026,28.5,28,'안개가 끼면 구름 위에 사는 것 같아요.'],
 ['sejong','세종 1층 상가','세종','상가',43000,-.006,.12,.038,38,43,'유리에 임대라고 붙어 있던 자리예요.'],['dunsan','대전 둔산 아파트','대전','학군',69000,.022,.14,.028,40.5,47,'법원까지 걸어서 7분이에요.'],
 ['suseong','대구 수성구 아파트','대구','학군',88000,.018,.24,.025,58,56,'한 번 오르고 한 번 내린 동네예요.'],['haeundae','해운대 바다 앞 아파트','부산','바다',132000,.027,.22,.025,66,68,'창문을 열면 소금 냄새가 나요.'],
 ['gangneung','강릉 바다 오피스텔','강원','바다',21000,.012,.16,.045,57,21,'여름에만 꽉 차요.'],['yangpyeong','양평 땅 100평','경기','땅',14500,.015,.1,0,42.5,26,'고속도로가 난다는 말이 있어요.'],['aewol','제주 애월 땅 80평','제주','땅',21500,.018,.28,0,28,91,'돌담 안에 유채꽃이 피어 있어요.'],['haenam','해남 땅 500평','전남','땅',6200,.008,.08,0,27,72,'고구마가 잘 되는 흙이에요.']];
const estate=id=>ESTATE.find(e=>e[0]===id);
/* land may have a road, or a rule, laid over it once in a life */
const fate=(e,seed)=>{if(e[3]!=='땅')return null;const r=hash(seed,'fate',e[0]),y=2030+Math.floor(hash(seed,'fy',e[0])*24);return r<.3?[y,2.6,'길이 났어요']:r<.55?[y,.55,'개발을 못 하게 묶였어요']:null};
function homeWorth(id,y,seed){const e=estate(id),t=y-2026,ph=hash(seed,'hp',e[3]==='땅'?id:e[2])*6.28,n=k=>hash(seed,'hn',id,k)-.5,k=Math.floor(y),fr=y-k,no=(n(k)*(1-fr)+n(k+1)*fr)*.09,wv=x=>Math.sin(x/8.5*6.28+ph)*e[6],f=fate(e,seed);return round(e[4]*Math.exp(e[5]*t+wv(t)-wv(0)+no)*(f&&y>=f[0]?f[1]:1))}
const FEE={buy:.034,sell:.01,tax:.22},rentOf=(id,v)=>Math.round(v*estate(id)[7]/12*.86);          // an empty month and the repairs are already out of it
const lend=(id,v,salary,has=0)=>{const pay=l=>l*(.0035+1/360);const room=Math.max(0,salary*.4-pay(has))/(.0035+1/360);return Math.floor(Math.min(v*(estate(id)[3]==='땅'?.4:.5),room)/100)*100};
const netSale=(v,paid,loan)=>Math.round(v*(1-FEE.sell)-Math.max(0,v-paid)*FEE.tax-loan);
/* ---- auction: one thing a season */
const ART=[['law','1953년에 나온 낡은 법전',260,'book','#6d4a2f'],['poster','1988년 올림픽 포스터 원본',140,'frame','#3d74b8'],['phono','소리 나는 축음기',480,'box','#8a5a2f'],['watchp','은 회중시계',760,'watch','#c4c9d1'],['poem','젊은 시인의 초판 시집',980,'book','#3f5a4a'],['tooth','공룡 이빨',640,'stone','#7b6a4f'],['tiger','까치와 호랑이 민화',1700,'frame','#c98a2f'],['meteor','강원도에 떨어진 운석',1250,'stone','#3a3d45'],['sketch','이름난 화가의 습작',3100,'frame','#8d5a5a'],['ink','귀양 간 선비의 글씨',4600,'frame','#40454d'],['celadon','고려청자 잔',8800,'jar','#7fae9d'],['moonjar','조선 백자 달항아리',98000,'jar','#eef0ec']];
const RIVAL=['myeongsik','eunyul'];
const lot=(m,seed,had=[])=>{const q=Math.floor(m/3),L=ART.filter(a=>!had.includes(a[0]));if(!L.length)return null;const a=L[Math.floor(hash(seed,'lot',q)*L.length)];return {q,id:a[0],a,who:RIVAL[Math.floor(hash(seed,'riv',q)*2)],max:.62+hash(seed,'max',q)*.7}};
const MOOD=r=>r<.72?'번호판을 부채처럼 흔들고 있어요':r<.9?'다리를 바꿔 꼬았어요':r<1?'안경을 벗어 닦아요':'번호판을 무릎에 내려놨다가 다시 들어요';
const api={GROW,index,price,round,GOODS,goods,resale,carCost,charm,flash,WINES,wineWorth,wineUp,DAYS,GIVE,PAST,NEXT,TALK,WIND,KINDOF,wind,gust,quality,says,hears,worth,list,firm,CAP,SLOTS,ESTATE,estate,fate,homeWorth,FEE,rentOf,lend,netSale,ART,lot,MOOD,hash};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,Lv=()=>root.VerdictLove,pre=()=>T()?.pre||null;
const W=()=>{const w=T().w??={};for(const k of ['own','wine','give','art'])w[k]??=[];for(const k of ['co','pr','xp'])w[k]??={};return w};
const seed=()=>T().wseed??=Math.floor(Math.random()*1e9);
const year=(m=T().m)=>{const p=pre();return p?(p.t<16?2011+p.t/2:2019+p.t-16)+.2:2027+(m+2)/12};
const have=()=>Math.floor(pre()?T().won||0:S.cash),pay=n=>{if(pre())T().won=(T().won||0)-n;else S.cash-=n};
const won=n=>{const a=Math.abs(Math.round(n)),e=Math.floor(a/10000),r=a%10000;return (n<0?'−':'')+(e?e+'억'+(r?' ':''):'')+(r||!e?r.toLocaleString()+'만':'')+' 원'};
const J=k=>`<i data-juice="${k}" hidden></i>`,quote=t=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>`,FX=d=>`<p class="mo-fx">${Mo().FXhtml(d)}</p>`;
const btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,quiet=(a,l,x='')=>`<button class="qk-close" data-action="${a}" ${x}>${l}</button>`,back=()=>'<button class="btn outline full" data-action="mkStreet">거리로</button>';
const opt=(a,i,l,sub='',dis,x='')=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${x} ${dis?'disabled':''}><span><span>${esc(l)}</span>${sub?`<b>${esc(sub)}</b>`:''}</span></button>`;
const purse=()=>`<p class="mk-purse"><small>가진 돈</small><b>${won(have())}</b></p>`;
const go=()=>btn('dsNext',root.VerdictDestiny.pending()?'계속 ▶':'집무실로 ▶');
const jo=(n,j)=>Ci().jo(n,j),change=fx=>Mo().change(T().st,fx||{}),note=t=>Ci().note(t);
const up=(kind,y)=>Math.round((index(kind,y)/index(kind,y-1)-1)*1000)/10;
/* ---- drawn in place, no picture files */
const shade=(c,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
let gid=0;
function pic(s,c){const d=shade(c,.62),l=shade(c,1.35),g='mg'+(++gid),b=c==='#101216'||c==='#17181d'||c==='#2b2b33';
 const car=(roof,h)=>`<ellipse cx="60" cy="73" rx="48" ry="5" fill="#0003"/><path d="${roof}" fill="${shade(c,.8)}"/><path d="M12 62q-2-${h} 12-${h+2}h72q13 3 12 ${h+2}q0 6-6 6h-84q-6 0-6-6z" fill="url(#${g})"/><path d="M16 56h88" stroke="${l}" stroke-width="1.5" opacity=".7"/><path d="M102 54l6 1v5h-6z" fill="#ffe9a8"/><path d="M12 55h5v5h-5z" fill="#ff6b5a"/>${[32,88].map(x=>`<circle cx="${x}" cy="67" r="10" fill="#15181e"/><circle cx="${x}" cy="67" r="5.5" fill="#aab3bf"/><circle cx="${x}" cy="67" r="2" fill="#4a515c"/>`).join('')}`;
 const strap=`<path d="M48 4h24l-3 24h-18zM51 62h18l3 24h-24z" fill="${b?'#444b58':d}"/>`;
 const o={
 flap:`<path d="M30 40Q60-10 90 40" fill="none" stroke="#d6b15e" stroke-width="3" stroke-dasharray="5 2"/><rect x="24" y="36" width="72" height="42" rx="7" fill="url(#${g})"/><path d="M24 43q0-7 7-7h58q7 0 7 7v10q-36 18-72 0z" fill="${shade(c,1.18)}"/><path d="M30 60l14 14M46 64l12 12M90 60l-14 14M74 64l-12 12" stroke="${d}" stroke-width="1.2"/><circle cx="60" cy="59" r="5" fill="none" stroke="#e8c874" stroke-width="2.6"/>`,
 tote:`<path d="M40 34Q42 8 52 8T62 34M58 34Q60 8 70 8T80 34" fill="none" stroke="${shade(c,1.5)}" stroke-width="3.4"/><path d="M20 32h80l-7 46h-66z" fill="url(#${g})"/><path d="M20 32h80l-1 6h-78z" fill="${shade(c,1.5)}"/>${[0,1,2].map(r=>[0,1,2,3,4].map(i=>`<path d="M${32+i*14+(r%2)*6} ${46+r*10}l3 3-3 3-3-3z" fill="#e6c98e" opacity=".75"/>`).join('')).join('')}`,
 boston:`<path d="M44 38Q44 12 60 12T76 38" fill="none" stroke="${d}" stroke-width="4.5"/><path d="M22 40q0-6 6-6h64q6 0 6 6l4 32q0 6-6 6h-72q-6 0-6-6z" fill="url(#${g})"/><path d="M21 48h78" stroke="${d}" stroke-width="5"/><rect x="54" y="43" width="12" height="12" rx="2" fill="#e8c874"/><path d="M60 55v7" stroke="#e8c874" stroke-width="3"/><path d="M34 34v14M86 34v14" stroke="${d}" stroke-width="4"/>`,
 watch:`${strap}<circle cx="60" cy="45" r="24" fill="#c9ced6"/><circle cx="60" cy="45" r="19" fill="url(#${g})"/>${Array.from({length:12},(_,i)=>`<path d="M60 29v3.6" stroke="#fff" stroke-width="1.6" transform="rotate(${i*30} 60 45)"/>`).join('')}<path d="M60 45V34M60 45l8 5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><rect x="84" y="42" width="5" height="6" rx="1.5" fill="#c9ced6"/>`,
 square:`${strap}<rect x="42" y="22" width="36" height="46" rx="4" fill="#e4c67c"/><rect x="46" y="27" width="28" height="36" rx="2" fill="#fbf6e8"/><path d="M60 45V33M60 45l7 6" stroke="#22304a" stroke-width="2.2" stroke-linecap="round"/><path d="M60 29v3M60 58v3M48 45h3M69 45h3" stroke="#22304a" stroke-width="1.6"/><circle cx="80" cy="45" r="3" fill="#4b79c4"/>`,
 ring:`<ellipse cx="60" cy="58" rx="22" ry="24" fill="none" stroke="#d8c08a" stroke-width="6"/><path d="M42 24l8-9h20l8 9-18 18z" fill="url(#${g})"/><path d="M42 24h36M50 15l10 27M70 15l-10 27M50 15l4 9M70 15l-4 9" stroke="#fff" stroke-width="1.1" opacity=".9"/><path d="M90 14v8M86 18h8M28 34v6M25 37h6" stroke="#fff" stroke-width="1.8"/>`,
 sedan:car('M30 46q8-17 20-18h20q12 1 21 18z',13)+'<path d="M36 45q6-12 14-13h8v13zM62 32h8q8 1 15 13h-23z" fill="#bcd3e6"/>',
 suv:car('M22 46l6-22q1-3 5-3h48q4 0 7 5l9 20z',16)+'<path d="M29 43l5-17h15v17zM53 26h13v17h-13zM70 26h10l8 17h-18z" fill="#bcd3e6"/><path d="M34 18h48" stroke="#4b525e" stroke-width="2.4"/>',
 coupe:car('M34 50q14-17 32-17 18 1 32 17z',9)+'<path d="M44 49q9-11 20-12v12zM68 37q12 1 20 12h-20z" fill="#bcd3e6"/>',
 bottle:`<path d="M53 8h14v18q10 6 10 18v34q0 4-4 4h-26q-4 0-4-4v-34q0-12 10-18z" fill="url(#${g})"/><rect x="53" y="6" width="14" height="13" rx="2" fill="#c9a04c"/><rect x="45" y="48" width="30" height="20" fill="#f4ead2"/><path d="M50 55h20M53 61h14" stroke="#7a5a3a" stroke-width="1.6"/><path d="M48 40v36" stroke="#fff" stroke-width="2" opacity=".25"/>`,
 jar:`<ellipse cx="60" cy="80" rx="26" ry="4" fill="#0003"/><path d="M48 12h24l-2 9q24 10 24 30 0 20-22 28h-24q-22-8-22-28 0-20 24-30z" fill="url(#${g})"/><path d="M42 34q-10 14-3 28" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>`,
 frame:`<rect x="18" y="12" width="84" height="66" rx="2" fill="#c79a45"/><rect x="24" y="18" width="72" height="54" fill="#8a6426"/><rect x="28" y="22" width="64" height="46" fill="url(#${g})"/><path d="M28 60l18-20 12 12 12-18 22 26v8h-64z" fill="${d}"/><circle cx="80" cy="32" r="5" fill="#fff3c4"/>`,
 book:`<path d="M30 16h54q6 0 6 6v52h-54q-6 0-6-6z" fill="url(#${g})"/><path d="M36 74h54v6h-54q-6 0-6-6 0-4 6-4h54" fill="#f1e7cf"/><path d="M44 28h32M50 36h20" stroke="#e8c874" stroke-width="2.4"/>`,
 stone:`<ellipse cx="60" cy="76" rx="32" ry="4" fill="#0003"/><path d="M30 70l6-30 18-20 22 6 14 24-6 22z" fill="url(#${g})"/><path d="M54 20l-6 24 14 28M48 44l-12-4M76 26l-10 22 18 22" stroke="${l}" stroke-width="1.4" fill="none" opacity=".7"/>`,
 box:`<path d="M66 40q6-26 34-32l2 26q-16 4-28 12z" fill="#d6b15e"/><rect x="26" y="46" width="58" height="30" rx="3" fill="url(#${g})"/><ellipse cx="55" cy="46" rx="24" ry="5" fill="#1c1f26"/><rect x="34" y="56" width="42" height="12" fill="${d}"/>`,
 }[s]||'';
 return `<svg class="mk-pic" viewBox="0 0 120 90" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${l}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>${o}</svg>`}
const spark=(L,c='#2f9d63')=>{const a=Math.min(...L),b=Math.max(...L),p=L.map((v,i)=>`${(i/(L.length-1)*100).toFixed(1)},${(26-(b>a?(v-a)/(b-a):.5)*22).toFixed(1)}`);return `<svg class="mk-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${p.join(' ')}" fill="none" stroke="${c}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`};
/* the city at night, the river across it */
function city(){let o='<rect width="360" height="400" fill="#141c2b"/><path d="M-10 250C60 214 118 300 188 262S300 206 372 236v48C300 252 258 300 190 312S66 268-10 300z" fill="#1f3f63"/><path d="M-10 270C60 236 118 318 188 284S300 228 372 258" stroke="#5f92c4" stroke-width="1.2" fill="none" opacity=".5"/>';
 for(const [x,y,r] of [[60,60,58],[318,96,62],[300,366,66],[34,372,46]])o+=`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.62}" fill="#1d3b2a"/>`;
 for(let i=0;i<11;i++){const y=hash('r',i)*400,x=hash('c',i)*360;o+=`<path d="M-5 ${y}Q180 ${y+hash('q',i)*70-35} 365 ${y+hash('e',i)*50-25}" stroke="#34445f" stroke-width="${i%3?1.4:3}" fill="none"/><path d="M${x} -5Q${x+hash('w',i)*60-30} 200 ${x+hash('v',i)*70-35} 405" stroke="#34445f" stroke-width="${i%3?1.4:3}" fill="none"/>`}
 for(let i=0;i<80;i++)o+=`<rect x="${hash('bx',i)*354}" y="${hash('by',i)*394}" width="${2+hash('bw',i)*4}" height="${2+hash('bh',i)*4}" fill="#ffd98a" opacity="${.12+hash('bo',i)*.4}"/>`;
 return `<svg viewBox="0 0 360 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`}
const ICON={shop:['flap','#c06a2c'],car:['sedan','#4a78b8'],hall:['jar','#eef0ec'],estate:['frame','#6fa8c9'],firm:['box','#6d9a5a'],days:['stone','#6d8fc9'],give:['book','#c95a5a'],love:['ring','#e88aa0']};
function street(){const t=T(),p=!!pre(),l=!p&&!S.couple?Lv():null,who=l?.card(),L=p?[['shop','선물 가게',30,34],['firm','투자 모임',68,56]]:[['shop','백화점',23,17],['car','자동차 거리',74,17],['days','하루 쓰기',49,37],['estate','부동산',18,47],['hall','경매장',81,47],['firm','투자 모임',74,84],['give','나눔',23,84]];
 modal('거리',`${J('echo')}<div class="ca-map mk-city">${city()}${L.map(([k,n,x,y])=>`<button data-action="mkGo" data-k="${k}" style="left:${x}%;top:${y}%"><span class="mk-pin">${pic(...ICON[k])}</span><b>${n}</b></button>`).join('')}${l?`<button data-action="lvOpen" style="left:50%;top:65%"><span class="mk-pin love">${who?`<img src="./art/people/${who.img}.webp" alt="">`:'<i>?</i>'}</span><b>${who?esc(who.name):'누군가'}</b></button>`:''}</div>${purse()}`,`<div class="t4-stack">${btn('mkCase',`내 진열장 ${count()}`)}${quiet('hubGo','돌아가기')}</div>`)}
const count=()=>{const w=W();return w.own.length+w.art.length+w.wine.length};
/* ---- goods */
const CAT={bag:'가방',watch:'시계',ring:'반지',car:'자동차'};
function shop(cat){const w=W(),y=year(),p=!!pre();cat=ui.mkCat=CAT[cat]?cat:'bag';const L=GOODS.filter(g=>g[1]===cat),tabs=cat==='car'?'':`<div class="mk-tabs">${(p?['gift','bag','watch','ring']:['bag','watch','ring','gift']).map(k=>`<button type="button" data-action="mkTab" data-k="${k}" aria-pressed="${k===cat}">${CAT[k]||'작은 선물'}</button>`).join('')}</div>`,love=Lv()?.name();
 modal(cat==='car'?'자동차 거리':p?'선물 가게':'백화점',`${tabs}<p class="small mk-tip">${Math.floor(y)}년 값이에요. ${CAT[cat]}${jo(CAT[cat],'은')} 한 해에 ${up(cat,y)}%쯤 올라요${cat==='car'?'. 산 차는 해마다 값이 떨어져요':''}.</p><div class="mk-list">${L.map(g=>{const c=price(cat,g[3],y),own=w.own.find(o=>o[0]===g[0]);return `<div class="mk-row">${pic(g[5],g[6])}<div><b>${esc(g[2])}</b><small>${won(c)}${cat==='car'?` · 매달 ${won(carCost(g))}`:''}</small><em>매력 +${g[4]}</em></div><span>${own?'<i>내 것</i>':`<button type="button" data-action="mkBuy" data-k="${g[0]}" ${have()<c?'disabled':''}>산다</button>`}${love&&cat!=='car'?`<button type="button" class="soft" data-action="mkGift" data-k="${g[0]}" ${have()<c?'disabled':''}>선물</button>`:''}</span></div>`}).join('')}</div>${purse()}`,back())}
function small(){const y=year(),love=Lv()?.name(),p=!!pre();ui.mkCat='gift';modal(p?'선물 가게':'백화점',`<div class="mk-tabs">${(p?['gift','bag','watch','ring']:['bag','watch','ring','gift']).map(k=>`<button type="button" data-action="mkTab" data-k="${k}" aria-pressed="${k==='gift'}">${CAT[k]||'작은 선물'}</button>`).join('')}</div>${love?`<p class="fi-lead">${esc(love)}에게 무엇을 줄까요?</p><div class="qk-opts">${Lv().GIFTS.map((g,i)=>opt('mkSmall',i,g[1],g[2]?won(price('gift',g[2],y)):'시간만 있으면 돼요',have()<price('gift',g[2],y))).join('')}</div>`:'<p class="fi-lead">줄 사람이 아직 없습니다. 꽃집 주인이 한 송이를 그냥 줍니다. “연습용이에요.”</p>'}${purse()}`,back())}
function buy(id){const g=goods(id),w=W(),c=price(g[1],g[3],year());if(!g||have()<c||w.own.some(o=>o[0]===id))return;pay(c);w.own.push([id,Math.floor(year()*100)/100]);const d=change({stress:-6,fame:g[4]>=10?2:0});note(`${g[2]} 산 날`);save();modal(g[2],`${J('verdict')}<div class="mk-show">${pic(g[5],g[6])}</div>${quote(g[7])}${FX(d)}${!pre()&&flash(w.own,S.salary||340)===2?'<p class="small">주차장과 복도에서 말이 돌기 시작했어요. 인사 때 흠이 될 수 있어요.</p>':''}`,`<div class="t4-stack">${btn('mkTab','더 둘러본다 ▶',`data-k="${g[1]}"`)}${quiet('mkCase','진열장에 넣는다')}</div>`)}
function sell(id){const g=goods(id),w=W(),i=w.own.findIndex(o=>o[0]===id);if(i<0)return;const v=resale(g,w.own[i][1],year());pay(-v);w.own.splice(i,1);save();toast(`${g[2]} · ${won(v)}에 팔았어요`);glass()}
/* what is owned, in one case */
function glass(){const w=W(),y=year(),rows=[...w.own.map(o=>{const g=goods(o[0]);return [pic(g[5],g[6]),g[2],`${Math.floor(o[1])}년부터`,resale(g,o[1],y),'mkSell',g[0]]}),...w.art.map(a=>{const x=ART.find(z=>z[0]===a[0]);return [pic(x[3],x[4]),x[1],`${Math.floor(a[1])}년 낙찰`,round(price('art',x[2],y)*.85),'mkArt',x[0]]}),...w.wine.map((b,i)=>{const x=WINES.find(z=>z[0]===b[0]);return [pic('bottle',x[3]),x[1],`${Math.max(0,Math.floor(y-b[1]))}년 묵었어요`,round(wineWorth(x[2],b[1],y)*.6),'mkWine',i]})];
 modal('내 진열장',`${J('echo')}${rows.length?`<div class="mk-glass">${rows.map(([p,n,s,v,a,k])=>`<div>${p}<b>${esc(n)}</b><small>${s}</small><button type="button" data-action="${a}" data-k="${k}">${won(v)}에 판다</button></div>`).join('')}</div><p class="small mk-tip">차는 해마다 값이 떨어지고, 시계와 옛 물건은 버텨요. 와인은 팔 때보다 딸 때가 값져요.</p>`:'<p class="fi-lead">빈 유리장입니다. 손자국 하나 없습니다.</p>'}<p class="mk-purse"><small>가진 것 모두 더하면</small><b>${won(net())}</b></p>`,back())}
/* ---- one expensive day */
const GRP=['맛','쉼','배움','모험','몸'];
const lock=n=>n&&Object.entries(n).find(([k,v])=>T().st[k]<v);
function days(g){g=ui.mkGrp=GRP.includes(g)?g:'맛';const w=W(),y=year(),t=T();modal('하루 쓰기',`<div class="mk-tabs">${GRP.map(k=>`<button type="button" data-action="mkGrp" data-k="${k}" aria-pressed="${k===g}">${k}</button>`).join('')}</div><div class="qk-opts mk-days">${DAYS.filter(d=>d[1]===g).map((d,i)=>{const c=price('day',d[4],y),no=lock(d[6]),y0=w.xp[d[0]];return `<button class="qk-opt" style="--i:${i}" data-action="mkDay" data-k="${d[0]}" ${have()<c||no||t.ap<1||y0&&y-y0<1?'disabled':''}><span><span>${esc(d[2])}</span><b>${esc(d[3])}</b><b>${no?`체력 ${no[1]}부터`:won(c)}${y0?` · ${Math.floor(y0)}년에 다녀왔어요`:''}</b></span></button>`}).join('')}</div>${purse()}`,back())}
function day(id){const d=DAYS.find(x=>x[0]===id),w=W(),t=T(),y=year(),c=price('day',d[4],y);if(!d||have()<c||lock(d[6])||t.ap<1||w.xp[id]&&y-w.xp[id]<1)return;pay(c);const again=!!w.xp[id];w.xp[id]=y;Mo().spend(1,'rest');const fx=again?Object.fromEntries(Object.entries(d[5]).map(([k,v])=>[k,k==='stress'?v*.7:v*.4])):d[5];if(id==='check'&&t.scar)t.scar--;const r=change(fx);if(!again)note(d[2]);save();modal(d[2],`${J('order')}${quote(again?`${Math.floor(y)}년에 다시 왔습니다. 처음만큼은 아니었습니다. 대신 어디에 앉아야 좋은지 알고 있었습니다.`:d[7])}${FX(r)}${!again?'<p class="small">올해 사진첩 후보에 올랐어요.</p>':''}`,`<div class="t4-stack">${btn('hubGo','집무실로 ▶')}${quiet('mkStreet','거리로')}</div>`)}
/* ---- giving */
function give(){const y=year(),w=W();modal('나눔',`${J('echo')}<div class="mk-give">${GIVE.map(g=>{const c=price('give',g[3],y);return `<button type="button" data-action="mkGive" data-k="${g[0]}" ${have()<c?'disabled':''}><b>${g[1]}</b><small>${esc(g[2])}</small><em>${won(c)}</em></button>`}).join('')}</div><p class="small mk-tip">지금까지 ${w.give.length}번 · 이름을 숨긴 건 ${w.give.filter(x=>x[2]).length}번</p>${purse()}`,back())}
function giveHow(id){const g=GIVE.find(x=>x[0]===id);if(!g)return;ui.mkGive=id;modal(g[1],`${J('witness')}<p class="fi-lead">${esc(g[2])}. 창구 직원이 묻습니다. “보내시는 분 성함은 어떻게 적을까요?”</p><div class="qk-opts">${opt('mkGiven',0,'이름을 적는다','신문에 한 줄 나올지도 몰라요')}${opt('mkGiven',1,'비워 둔다','아무도 몰라요')}</div>`,quiet('mkGo','그만둔다','data-k="give"'))}
function given(i){const g=GIVE.find(x=>x[0]===ui.mkGive),c=g&&price('give',g[3],year()),w=W();if(!g||have()<c)return;pay(c);w.give.push([g[0],T().m,i===1?1:0]);ui.mkGive=null;const d=change(i?{heart:6,stress:-10}:{fame:5,heart:2,stress:-3});save();modal(g[1],`${J('order')}${quote(i?'직원이 빈칸을 한 번 더 봤습니다. “정말 비워 두세요?” 네, 하고 나왔습니다. 돌아오는 길이 짧았습니다.':'법조일보 구석에 두 줄이 났습니다. 부장님이 오려서 게시판에 붙였습니다. 조금 부끄러웠습니다.')}${FX(d)}`,back())}
/* ---- firms */
const held=(id,y=year())=>{const h=W().co[id];return h?h.u*worth(id,y,seed()):0};
function firms(){const y=year(),w=W(),H=Object.keys(w.co),N=list(y).filter(f=>!w.co[f[0]]&&worth(f[0],y,seed())>0),p=!!pre();
 modal('투자 모임',`${J('echo')}<p class="small mk-tip">${p?'선배가 데려온 모임입니다. 아직 아무도 모르는 회사들입니다. 회사 하나에':'문 닫은 카페에 열두 명이 모입니다. 회사 하나에'} ${won(CAP(y))}까지, ${SLOTS}곳까지 넣을 수 있어요.</p>${wind(y,seed())?`<p class="wg-hint">요즘 바람은 <b>${WIND[wind(y,seed())][0]}</b>. ${WIND[wind(y,seed())][1]}. 바람은 좋은 회사와 나쁜 회사를 같이 띄워요.</p>`:''}${H.length?`<h4>넣어 둔 곳</h4><div class="mk-list">${H.map(id=>{const f=firm(id),v=held(id),h=w.co[id],r=v/h.a-1,L=Array.from({length:13},(_,i)=>worth(id,Math.max(h.y,y-3+i*.25),seed()));return `<button type="button" class="mk-firm" data-action="mkFirm" data-k="${id}"><span><b>${esc(f[1])}</b><small>${won(h.a)} 넣음</small></span>${spark(L,r>=0?'#d9483b':'#3b74d9')}<span class="r"><b>${v?won(v):'문을 닫았어요'}</b><em class="${r>=0?'up':'dn'}">${r>=0?'+':'−'}${Math.abs(Math.round(r*100))}%</em></span></button>`}).join('')}</div>`:''}<h4>올해 돈을 구하는 곳</h4><div class="mk-list">${N.map(f=>`<button type="button" class="mk-firm new" data-action="mkFirm" data-k="${f[0]}"><span><b>${esc(f[1])}</b><small>${esc(f[3])}</small></span></button>`).join('')||'<p class="small">올해는 없어요.</p>'}</div>${purse()}`,back())}
function firmOpen(id){const f=firm(id),y=year(),h=W().co[id],v=held(id),past=f&&f[2]<2027,n=past?0:hears(T().st.insight,T().major==='corp'),L=past?[]:says(seed(),id),w=worth(id,y,seed()),room=CAP(y)-(h?.a||0),can=!!f&&w>0&&list(y).some(x=>x[0]===id)&&room>0&&(h||Object.keys(W().co).length<SLOTS),base=Math.min(room,have()),st=[...new Set([.1,.3,1].map(k=>Math.max(1,Math.round(base*k))))].filter(a=>a>=3&&a<=base);if(!f)return;ui.mkFirm=id;ui.mkSt=st;
 modal(f[1],`${J('witness')}<p class="fi-lead">${esc(f[3])}</p>${n?`<h4>들은 얘기 ${n}개</h4><ul class="ci-list">${L.slice(0,n).map(x=>`<li><span>${x.t}</span></li>`).join('')}</ul>${n<4?'<p class="small">통찰이 높을수록 더 많이 들려요. 소문은 틀릴 때도 있어요.</p>':''}`:'<p class="small">아는 건 이게 다예요.</p>'}${h?`<div class="mk-big"><small>${Math.floor(h.y)}년에 ${won(h.a)}</small><b>${v?won(v):'0원'}</b>${spark(Array.from({length:21},(_,i)=>worth(id,h.y+(y-h.y)*i/20,seed())),v>=h.a?'#d9483b':'#3b74d9')}</div>`:`<p class="small">처음보다 ${w>=1?`${w.toFixed(1)}배가 됐어요`:'값이 내렸어요'}.</p>`}${can&&st.length?`<h4>${h?'더 넣는다':'얼마나 넣을까요?'}</h4><div class="mk-st">${st.map((a,i)=>`<button type="button" data-action="mkPut" data-i="${i}">${won(a)}</button>`).join('')}</div>`:''}`,`<div class="t4-stack">${h?btn('mkOut',v?`${won(Math.round(v*.97))}에 모두 판다`:'종이를 버린다'):''}${quiet('mkGo','모임으로','data-k="firm"')}</div>`)}
function put(i){const id=ui.mkFirm,a=ui.mkSt?.[i],y=year(),w=W(),p=worth(id,y,seed());if(!a||a>have()||p<=0||(w.co[id]?.a||0)+a>CAP(y)||!w.co[id]&&Object.keys(w.co).length>=SLOTS)return;pay(a);const h=w.co[id]??={a:0,u:0,y};h.a+=a;h.u+=a/p;save();modal(firm(id)[1],`${J('order')}${quote(['대표가 악수를 두 번 했습니다. 손바닥이 젖어 있었습니다.','계약서는 두 장이었습니다. 둘째 장에 ‘전액을 잃을 수 있습니다’가 굵게 적혀 있었습니다.','사무실에 의자가 모자라 다들 서서 박수를 쳤습니다.'][Math.floor(hash(id,a)*3)])}<p class="small">값은 달마다 바뀌어요. 언제든 팔 수 있어요.</p>`,btn('mkGo','모임으로 ▶','data-k="firm"'))}
function out(){const id=ui.mkFirm,w=W(),h=w.co[id];if(!h)return;const v=Math.round(held(id)*.97),r=v/h.a;pay(-v);delete w.co[id];const d=change({stress:r>=3?-14:r<.5?8:-2});if(r>=5)note(`${firm(id)[1]}에 넣은 돈이 ${Math.floor(r)}배가 된 날`);save();modal(firm(id)[1],`${J(r>=3?'verdict':r<.5?'flip':'order')}<p class="cr-result">${won(h.a)}이 ${won(v)}이 됐습니다.</p>${quote(r>=10?'통장을 세 번 다시 열어 봤습니다. 세 번 다 같은 숫자였습니다. 은행 직원이 일어나서 인사했습니다.':r>=3?'그날 저녁 재하에게 고기를 샀습니다. 이유를 묻길래 그냥이라고 했습니다.':r>=1?'큰돈은 아닙니다. 그래도 내가 고른 겁니다.':r>.1?'판 다음 날 조금 올랐습니다. 원래 그렇답니다.':'종이 한 장이 남았습니다. 책갈피로 쓰기로 했습니다.')}${FX(d)}`,btn('mkGo','모임으로 ▶','data-k="firm"'))}
/* ---- estate */
const KOREA='M24 22L28 17 30 14 38 12 46 9 50 5 54 12 59 20 64 30 67 38 69 46 71 52 70 60 67 69 61 72 57 75 53 73 49 78 44 76 40 80 36 77 32 82 28 79 24 81 23 74 27 67 25 58 29 52 26 46 21 42 24 38 29 36 31 32 27 28 28 25Z';
const korea=pins=>`<div class="mk-korea"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="${KOREA}" fill="#27364f" stroke="#6d86ad" stroke-width=".5" stroke-linejoin="round"/><ellipse cx="28" cy="91" rx="7" ry="3.4" fill="#27364f" stroke="#6d86ad" stroke-width=".5"/><circle cx="84" cy="24" r=".9" fill="#6d86ad"/><path d="M29 24q5 2 9 0t6 1" stroke="#5f92c4" stroke-width=".7" fill="none"/></svg>${pins}</div>`;
/* what is seen from the window of it */
function view(e){const [,,,k]=e,sea=/바다/.test(e[1])||k==='바다',land=k==='땅',g='ev'+(++gid);if(land)return `<svg class="mk-view" viewBox="0 0 360 180" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb4dd"/><stop offset="1" stop-color="#f6dcae"/></linearGradient></defs><rect width="360" height="180" fill="url(#${g})"/><path d="M0 96l70-40 60 30 80-50 70 44 80-20v120H0z" fill="#6d8f74"/><path d="M0 120q180-26 360 0v60H0z" fill="${e[0]==='aewol'?'#e2b93a':e[0]==='haenam'?'#a5673f':'#8fae5a'}"/><path d="M0 142q180-24 360 0M0 162q180-22 360 0" stroke="#0002" stroke-width="5" fill="none"/><path d="M30 150v-26M330 150v-26" stroke="#7a5a3a" stroke-width="5"/><path d="M30 132q150-14 300 0" stroke="#e8dcc0" stroke-width="2" fill="none"/></svg>`;
 const tall=['빌딩','상가'].includes(k);return `<svg class="mk-view" viewBox="0 0 360 180" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4d7c"/><stop offset=".6" stop-color="#d98a6a"/><stop offset="1" stop-color="#ffd79a"/></linearGradient></defs><rect width="360" height="180" fill="#e9dfcb"/><rect x="${tall?20:118}" y="14" width="${tall?320:222}" height="112" fill="url(#${g})"/>${sea?`<rect x="118" y="86" width="222" height="40" fill="#3f79a8"/><path d="M118 96h222M118 108h222" stroke="#cfe6f5" stroke-width="1.4" opacity=".6"/>`:Array.from({length:13},(_,i)=>{const x=(tall?22:120)+i*(tall?25:17),h=22+hash(e[0],i)*58;return `<rect x="${x}" y="${126-h}" width="${tall?21:14}" height="${h}" fill="#2a3552"/>${Array.from({length:5},(_,j)=>`<rect x="${x+3}" y="${126-h+5+j*10}" width="3" height="4" fill="#ffd98a" opacity="${j*10+8<h&&hash(e[0],i,j)>.4?.9:0}"/>`).join('')}`}).join('')}<path d="M${tall?20:118} 14h${tall?320:222}v112h-${tall?320:222}zM229 14v112" fill="none" stroke="#7a5a3a" stroke-width="6"/><rect y="126" width="360" height="54" fill="#a8794c"/><path d="M0 144h360M0 162h360" stroke="#0002" stroke-width="2"/>${tall?`<rect x="60" y="112" width="240" height="10" rx="2" fill="#5b4028"/><rect x="70" y="122" width="8" height="34" fill="#5b4028"/><rect x="282" y="122" width="8" height="34" fill="#5b4028"/>`:`<rect x="18" y="22" width="60" height="44" fill="#c79a45"/><rect x="23" y="27" width="50" height="34" fill="#6d8f9a"/><path d="M23 55l16-14 12 9 8-7 14 12v6H23z" fill="#3f5a4a"/><rect x="14" y="98" width="128" height="40" rx="12" fill="#e4d4b6"/><rect x="8" y="112" width="140" height="34" rx="10" fill="#f0e4cc"/><rect x="26" y="102" width="30" height="22" rx="5" fill="#a5564a"/><rect x="190" y="140" width="92" height="8" rx="4" fill="#6d4a2f"/><path d="M198 148v18M274 148v18" stroke="#6d4a2f" stroke-width="5"/><path d="M316 146v-44" stroke="#6d4a2f" stroke-width="3"/><path d="M300 104l8-24h16l8 24z" fill="#ffe3a3"/>`}</svg>`}
const est=(id,y=year())=>homeWorth(id,y,seed());
const loans=()=>Object.values(W().pr).reduce((a,h)=>a+(h.l||0),0)+(T().k?.loan||0);
function lands(){const y=year(),w=W(),own=ui.mkOwn&&Object.keys(w.pr).length;const L=ESTATE.filter(e=>!own||w.pr[e[0]]).sort((a,b)=>!!w.pr[b[0]]-!!w.pr[a[0]]||est(a[0])-est(b[0]));
 modal('부동산',`${J('echo')}${korea(ESTATE.map(e=>`<button type="button" class="${w.pr[e[0]]?'mine':''}" style="left:${e[8]}%;top:${e[9]}%" data-action="mkLand" data-k="${e[0]}" aria-label="${esc(e[1])}"></button>`).join(''))}<div class="mk-list">${L.map(e=>{const v=est(e[0]),u=(v/est(e[0],y-1)-1)*100,h=w.pr[e[0]];return `<button type="button" class="mk-firm land" data-action="mkLand" data-k="${e[0]}"><span><b>${esc(e[1])}</b><small><i>${e[3]}</i> ${e[2]}${h?` · ${won(netSale(v,h.p,h.l))} 남아요`:e[7]?` · 월세 ${won(rentOf(e[0],v))}`:''}</small></span><span class="r"><b>${won(v)}</b><em class="${u>=0?'up':'dn'}">1년 ${u>=0?'+':'−'}${Math.abs(u).toFixed(1)}%</em></span></button>`}).join('')}</div>${purse()}`,back())}
function land(id){const e=estate(id),y=year(),w=W(),v=est(id),h=w.pr[id],l=lend(id,v,S.salary||340,loans()),tax=Math.round(v*FEE.buy),need=v+tax,f=fate(e,seed()),L=Array.from({length:21},(_,i)=>est(id,y-10+i*.5));if(!e)return;ui.mkLand=id;const r=rentOf(id,v),mon=x=>Math.round(x*(.0035+1/360));
 modal(e[1],`${view(e)}<p class="fi-lead">${esc(e[10])}</p>${f&&y>=f[0]?`<p class="small ci-warn">${f[0]}년에 ${f[2]}.</p>`:''}<div class="mk-facts"><div><small>시세</small><b>${won(v)}</b></div><div><small>지난 10년</small>${spark(L,L[20]>=L[0]?'#d9483b':'#3b74d9')}</div><div><small>${e[7]?'세를 놓으면':'세'}</small><b>${r?`+${won(r)}/월`:'없어요'}</b></div><div><small>${h?'남은 대출':'취득세와 수수료'}</small><b>${won(h?h.l:tax)}</b></div>${h?`<div><small>지금 팔면 손에</small><b>${won(netSale(v,h.p,h.l))}</b></div><div><small>산 값</small><b>${won(h.p)}</b></div>`:''}</div>${!h&&l<v*.3?'<p class="small">은행은 월급으로 갚을 수 있는 만큼만 빌려줘요.</p>':''}`,`<div class="t4-stack">${h?btn('mkLandSell','판다'):`<button class="btn primary full" data-action="mkLandBuy" data-i="0" ${have()<need?'disabled':''}>${won(need)}에 산다</button>${l>=500?`<button class="btn outline full" data-action="mkLandBuy" data-i="1" ${have()<need-l?'disabled':''}>내 돈 ${won(need-l)} + 대출 ${won(l)} (매달 ${won(mon(l))})</button>`:''}`}${quiet('mkGo','목록으로','data-k="estate"')}</div>`)}
function landBuy(i){const id=ui.mkLand,e=estate(id),v=est(id),w=W(),l=i?lend(id,v,S.salary||340,loans()):0,c=v+Math.round(v*FEE.buy)-l;if(!e||w.pr[id]||have()<c||i&&l<500)return;pay(c);w.pr[id]={p:v,l,y:year()};const d=change({stress:l?6:-4});note(`${e[1]} 도장 찍은 날`);save();const n=Object.keys(w.pr).length;modal(e[1],`${J('verdict')}${view(e)}${quote(e[3]==='땅'?'측량 기사가 말뚝을 네 개 박았습니다. 네 말뚝 안이 내 땅입니다. 한가운데 서서 위를 봤습니다. 하늘은 내 게 아니랍니다.':'중개사가 도장 찍을 자리를 연필로 표시해 줬습니다. 열한 군데였습니다. 마지막 도장은 조금 삐뚤어졌습니다.')}${FX(d)}${n===3?'<p class="small">세 채째입니다. 재산이 공개되는 자리에 오를 때 말이 나올 수 있어요.</p>':''}`,btn('mkGo','목록으로 ▶','data-k="estate"'))}
function landSell(){const id=ui.mkLand,h=W().pr[id];if(!h)return;const v=est(id),g=netSale(v,h.p,h.l);pay(-g);delete W().pr[id];const d=change({stress:v>h.p?-6:5});if(S.cash<0)Ci().owe();save();modal(estate(id)[1],`${J('order')}<p class="cr-result">${won(h.p)}에 사서 ${won(v)}에 팔았습니다.</p><p class="small">세금${h.l?'과 대출':''}을 빼고 ${won(g)}이 ${g<0?'모자랐어요':'들어왔어요'}.</p>${FX(d)}`,btn('mkGo','목록으로 ▶','data-k="estate"'))}
/* ---- the hall: one lot a season, and bottles */
const hallLot=()=>{const w=W(),L=lot(T().m,seed(),w.art.map(a=>a[0]));return L&&w.q!==L.q?L:null};
function hall(){const y=year(),L=hallLot(),w=W(),v=L&&price('art',L.a[2],y),st=v&&round(v*.6);modal('경매장',`${J('echo')}${L?`<div class="mk-lot">${pic(L.a[3],L.a[4])}<div><small>이번 계절의 물건</small><b>${esc(L.a[1])}</b><span>시작 ${won(st)}</span></div></div>`:'<p class="fi-lead">망치가 상자에 들어 있습니다. 다음 경매는 다음 계절에 열립니다.</p>'}<h4>와인 상인</h4><div class="mk-list">${WINES.map(x=>{const c=price('wine',x[2],y);return `<div class="mk-row">${pic('bottle',x[3])}<div><b>${x[1]}</b><small>${won(c)}</small></div><span><button type="button" data-action="mkBottle" data-k="${x[0]}" ${have()<c||w.wine.length>=24?'disabled':''}>한 병</button></span></div>`}).join('')}</div><p class="small mk-tip">묵힐수록 값이 오르고, 누군가와 딸 때 제일 값져요.</p>${purse()}`,`<div class="t4-stack">${L?`<button class="btn primary full" data-action="mkBid" ${have()<st?'disabled':''}>번호판을 든다 ▶</button>`:''}${quiet('mkStreet','거리로')}</div>`)}
function bidding(){const L=hallLot();if(!L)return hall();const v=price('art',L.a[2],year()),n=ui.mkBid??=0,p=round(v*.6*Math.pow(1.13,n)),who=Ci().PEOPLE[L.who];ui.mkBid=n;
 if(n&&p/v>L.max){ui.mkBid=null;const c=round(v*.6*Math.pow(1.13,n-1));pay(c);const w=W();w.q=L.q;w.art.push([L.id,year()]);const d=change({stress:-8,insight:2});note(`${L.a[1]} 낙찰받은 날`);save();return modal(L.a[1],`${J('verdict')}<div class="mk-show">${pic(L.a[3],L.a[4])}</div><p class="cr-result">${won(c)}에 망치가 떨어졌습니다.</p>${quote(`${who[0]}${jo(who[0],'이')} 번호판을 내려놓고 박수를 쳤습니다. “판사님, 나중에 파실 거면 나한테 먼저 전화해요.”`)}<p class="small">${c<v?`전문가들은 ${won(v)}쯤으로 봐요.`:`전문가들은 ${won(v)}이면 된다고 했어요.`}</p>${FX(d)}`,btn('mkCase','진열장에 넣는다 ▶'))}
 modal(L.a[1],`${J('order')}<div class="mk-show">${pic(L.a[3],L.a[4])}</div><div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${who[2]}.webp" alt=""></span><div><b>${who[0]}</b><small>${MOOD(p/v/L.max)}</small></div></div><p class="fi-lead">${n?`${who[0]}${jo(who[0],'이')} 값을 올렸습니다. `:''}지금 부를 값은 <b>${won(p)}</b>입니다.</p>`,`<div class="t4-stack"><button class="btn primary full" data-action="mkRaise" ${have()<p?'disabled':''}>${won(p)} 부른다</button>${quiet('mkFold','여기서 멈춘다')}</div>`)}
function fold(){const L=hallLot();if(!L)return hall();W().q=L.q;ui.mkBid=null;const n=Ci().PEOPLE[L.who][0];save();modal(L.a[1],`${J('echo')}${quote(`망치가 세 번 울렸습니다. ${n}${jo(n,'이')} 가져갔습니다. 물건은 돌고 돌아 언젠가 다시 나온답니다.`)}`,btn('mkGo','경매장으로 ▶','data-k="hall"'))}
function bottle(id){const x=WINES.find(z=>z[0]===id),c=price('wine',x[2],year()),w=W();if(!x||have()<c||w.wine.length>=24)return;pay(c);w.wine.push([id,Math.floor(year()*100)/100]);save();toast(`${x[1]}${jo(x[1],'을')} 눕혀 뒀어요`);hall()}
/* ---- everything there is */
function net(){const w=W(),y=year(),k=T().k||{};let n=have()-(k.debt||0)-(k.loan||0)+(k.house&&Ci()?.HOUSES?Ci().houseCost(k.house):0);for(const o of w.own)n+=resale(goods(o[0]),o[1],y);for(const a of w.art)n+=price('art',ART.find(z=>z[0]===a[0])[2],y)*.85;for(const b of w.wine)n+=wineWorth(WINES.find(z=>z[0]===b[0])[2],b[1],y)*.6;for(const id in w.co)n+=held(id);for(const id in w.pr)n+=est(id)-w.pr[id].l;return Math.round(n)}
/* the month passes (called from circle.js before the bills are counted) */
function month(m){const w=T().w;if(!w)return;W();const y=year(m),push=(...q)=>root.VerdictDestiny.state().q.push(['c',...q]);let c=0;
 for(const o of w.own){const g=goods(o[0]);if(g[1]==='car')c-=carCost(g)}
 for(const id in w.pr){const h=w.pr[id],e=estate(id);c+=rentOf(id,est(id,y));if(h.l>0){const p=Math.min(h.l,Math.max(1,Math.round(h.l/360)));c-=p+Math.round(h.l*.0035);h.l-=p}const f=fate(e,seed());if(f&&!h.f&&y>=f[0]&&y-1/12<f[0]+.01&&h.y<f[0]){h.f=1;push('mkfate',id)}}
 S.cash+=c;w.flow=c;
 for(const id in w.co){const h=w.co[id],v=h.u*worth(id,y,seed());if(v<=0&&!h.x){h.x=1;push('mkbust',id)}else if(v>=h.a*10&&!h.t){h.t=1;push('mkten',id)}}
 for(const g of w.give)if(!g[3]&&m-g[1]>=GIVE.find(x=>x[0]===g[0])[4]){g[3]=1;push('mkback',g[0],g[2]);break}
 const k=T().k;if(k?.debt>4000&&Object.keys(w.pr).length&&!w.force){w.force=1;push('mkforce',Object.keys(w.pr).sort((a,b)=>est(b)-w.pr[b].l-est(a)+w.pr[a].l)[0])}}
const TITLE={mkfate:q=>estate(q[2])[1],mkbust:q=>firm(q[2])[1],mkten:q=>firm(q[2])[1],mkback:()=>'몇 해 뒤',mkforce:()=>'급하게 내놓은 집'},SUB={mkfate:'부동산',mkbust:'투자',mkten:'투자',mkback:'나눔',mkforce:'빚'};
function show(q){const [,k,id]=q,d=root.VerdictDestiny.state(),end=()=>{d.q.shift();save()};let fx,b;
 if(k==='mkfate'){const f=fate(estate(id),seed());fx=change({stress:f[1]>1?-12:9});b=`${view(estate(id))}${quote(f[1]>1?'이장님이 전화했습니다. “판사님, 앞으로 4차선이 난답니다. 소도 압니다.” 땅값이 하루 사이에 두 배를 넘었습니다.':'면사무소에서 편지가 왔습니다. 여기는 앞으로 아무것도 지을 수 없답니다. 풀은 계속 자랄 수 있답니다.')}`}
 else if(k==='mkbust'){delete W().co[id];fx=change({stress:12,insight:1});b=quote(`${firm(id)[1]} 사무실에 갔습니다. 문에 종이가 붙어 있고 화분만 남아 있었습니다. 화분을 들고 왔습니다. 내가 가진 전부입니다.`)}
 else if(k==='mkten'){fx=change({stress:-10});b=quote(`대표가 전화했습니다. “처음에 믿어 주신 열두 분께만 전화드리는 거예요.” 넣은 돈이 열 배가 됐습니다. 아직 팔지 않았습니다.`)+'<p class="small">투자 모임에서 언제든 팔 수 있어요.</p>'}
 else if(k==='mkback'){fx=change({heart:4,stress:-10});b=quote(GIVE.find(g=>g[0]===id)[5]);note(`${GIVE.find(g=>g[0]===id)[1]}, 몇 해 뒤`)}
 else{const h=W().pr[id];W().force=0;if(h){const v=Math.round(est(id)*.88),g=netSale(v,h.p,h.l);S.cash+=g;delete W().pr[id];const c=T().k;const p=Math.min(c.debt,Math.max(0,S.cash));c.debt-=p;S.cash-=p;Ci().owe()}fx=change({stress:8});b=quote('빚 때문에 급하게 내놨습니다. 보러 온 사람이 벽을 두드려 보더니 말했습니다. “급하시죠?” 1할 넘게 깎였습니다.')}
 end();modal(TITLE[k](q),`${J(k==='mkbust'?'flip':k==='mkforce'?'exclude':'echo')}${b}${FX(fx)}`,go())}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,k=el?.dataset.k,i=+(el?.dataset.i??0);if(el?.disabled||!/^mk/.test(a||'')||!T()||S.ended)return before(e);
 const f={mkStreet:street,mkGo:()=>({shop:()=>pre()?small():shop('bag'),car:()=>shop('car'),days:()=>days(),estate:lands,hall,firm:firms,give})[k]?.(),mkTab:()=>k==='gift'?small():shop(k),mkBuy:()=>buy(k),mkSell:()=>sell(k),mkCase:glass,mkGrp:()=>days(k),mkDay:()=>day(k),mkGive:()=>giveHow(k),mkGiven:()=>given(i),mkFirm:()=>firmOpen(k),mkPut:()=>put(i),mkOut:out,mkLand:()=>land(k),mkLandBuy:()=>landBuy(i),mkLandSell:landSell,mkBottle:()=>bottle(k),mkBid:()=>{ui.mkBid=0;bidding()},mkRaise:()=>{ui.mkBid=(ui.mkBid||0)+1;bidding()},mkFold:fold,
  mkArt:()=>{const w=W(),j=w.art.findIndex(x=>x[0]===k);if(j<0)return;const v=round(price('art',ART.find(z=>z[0]===k)[2],year())*.85);pay(-v);w.art.splice(j,1);save();toast(`${won(v)}에 넘겼어요`);glass()},
  mkWine:()=>{const w=W(),b=w.wine[+k];if(!b)return;const v=round(wineWorth(WINES.find(z=>z[0]===b[0])[2],b[1],year())*.6);pay(-v);w.wine.splice(+k,1);save();toast(`${won(v)}에 팔았어요`);glass()},
  mkGift:()=>{const g=goods(k),c=price(g[1],g[3],year());if(have()<c)return;pay(c);Lv().gift(g[1],c,g[2],pic(g[5],g[6]))},
  mkSmall:()=>{const g=Lv().GIFTS[i],c=price('gift',g[2],year());if(have()<c)return;pay(c);Lv().gift(g[0],c,g[1],'')}}[a];if(f){e.preventDefault();f();return}return before(e)};
root.VerdictMarket={...api,street,month,show,title:q=>TITLE[q[1]](q),sub:q=>SUB[q[1]],net,won,pic,year,have,pay,state:()=>S.turn?.w||null,charmNow:()=>charm(S.turn?.w?.own||[]),flashNow:()=>flash(S.turn?.w?.own||[],S.salary||340),homes:()=>Object.keys(S.turn?.w?.pr||{}).length,flow:()=>S.turn?.w?.flow||0};
})(typeof window!=='undefined'?window:globalThis);
