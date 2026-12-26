/* THE VERDICT v15.6 — where the money goes (planner, 2026-12-28: "시대별에 맞게 시세도 오르고", "유망한 기업에 투자, 가명이라 설명을 봐야",
 * "가방이나 차는 실제 이름으로", "부동산도 저렇게", "돈 쓸 데는 이렇게나 많아").
 *  goods    bags, watches, cars: real names, rounded prices of 2026 that move with the year. Cars lose, watches keep
 *  days     one expensive day. It costs a turn and leaves a picture
 *  firms    false names. Those of 2011–26 went the way the real ones went; the later ones are decided by the seed, and the notes about them tell
 *  estate   flats, shops, land: a price that climbs and sinks, rent, a loan the salary can carry
 *  bottles  soju to romanée-conti: for somebody, for friends, for the boss — and that last one may come back
 *  giving   with a name or without
 * v15.7 (planner: "8도로, 아파트·오피스텔·빌라를 매매·전세·월세로, 멀면 시간을 못 쓴다", "경매장은 필요 없다", "술은 관계를 위한 것") the court moves every three years.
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
/* style: plain 실속 · neat 단정 · cool 멋 · rich 과시. The same thing is charming to one and not to another */
const STYLE={plain:'실속',neat:'단정',cool:'멋',rich:'과시'};
/* [id, kind, name, price of 2026, charm, shape, colour, the day it came home, style, group, electric] */
const GOODS=[
 ['jansport','bag','잔스포츠 백팩',7,2,'backpack','#2f5d8a','지퍼가 튼튼합니다. 기록 네 권에 도시락까지 들어갔습니다. 경비 아저씨가 학생인 줄 알았답니다.','plain','백팩'],
 ['porter','bag','요시다포터 크로스백',38,4,'cross','#20242b','주머니가 열한 개입니다. 도장을 어디 넣었는지 찾는 데 5분 걸렸습니다.','cool','크로스백'],
 ['porterb','bag','요시다포터 서류가방',62,5,'brief','#2b3230','책상에 세워 두면 쓰러지지 않습니다. 부장님이 어디 거냐고 물었습니다. 부장님 겁니다, 하고 웃을 뻔했습니다.','neat','서류가방'],
 ['gucci','bag','구찌 크로스백',260,7,'cross','#8a5a34','엘리베이터에서 모르는 사람이 가방한테 인사를 했습니다.','cool','크로스백'],
 ['lvback','bag','루이 비통 백팩',390,8,'backpack','#6d4a2f','등에 메니까 나는 안 보이고 남들만 봅니다.','rich','백팩'],
 ['lvbrief','bag','루이 비통 서류가방',430,9,'brief','#5b3a22','가방이 판결문보다 비쌉니다. 비 오는 날에는 가방을 코트 안에 넣었습니다.','rich','서류가방'],
 ['chanel','bag','샤넬 플랩백',1700,12,'flap','#17181d','대기 번호는 214번이었습니다. 문을 열고 들어가는 데 여섯 시간, 고르는 데 4분 걸렸습니다.','rich','크로스백'],
 ['casio','watch','카시오 전자시계',3,2,'square','#30343c','버튼을 누르면 초록 불이 들어옵니다. 불 꺼진 법정에서 세 번 눌러 봤습니다.','plain','시계'],
 ['seiko','watch','세이코 5',62,4,'watch','#1f3f6d','흔들면 태엽이 감깁니다. 판결문을 쓰는 동안 저절로 감겼습니다.','neat','시계'],
 ['tag','watch','태그호이어 까레라',430,6,'watch','#22252c','자동차 경주에서 온 시계랍니다. 나는 지하철 환승을 쟀습니다.','cool','시계'],
 ['iwc','watch','IWC 포르투기저',980,9,'watch','#dfe4ea','숫자가 단정합니다. 변호사 한 분이 변론을 하다 말고 내 손목을 봤습니다.','neat','시계'],
 ['rolex','watch','롤렉스 서브마리너',1600,11,'watch','#1f6b4a','수심 300미터까지 버틴답니다. 세면대 앞에서 풀어 놓고 손을 씻었습니다.','rich','시계'],
 ['patek','watch','파텍 필립 칼라트라바',5200,15,'watch','#c9a45c','설명서 첫 장에 다음 세대를 위해 맡아 두는 거라고 적혀 있었습니다.','rich','시계'],
 ['casper','car','현대 캐스퍼',1750,3,'mini','#7fa06a','주차장에서 남들이 포기한 자리에 들어갔습니다. 박수가 나왔습니다.','plain','경차'],
 ['avante','car','현대 아반떼',2400,3,'sedan','#8d98a5','시동을 걸고 10분 동안 비상등만 켜 봤습니다. 첫 목적지는 엄마 집이었습니다.','plain','세단'],
 ['accord','car','혼다 어코드',4500,5,'sedan','#40576b','10년을 타도 똑같다는 말을 듣고 샀습니다. 10년 뒤에 말해 주겠습니다.','neat','세단'],
 ['e','car','벤츠 E클래스',8200,8,'sedan','#1f232a','주차장에서 경비 아저씨가 경례를 했습니다. 어제까지는 안 하셨습니다.','neat','세단'],
 ['s','car','벤츠 S클래스',16500,11,'sedan','#101216','뒷자리가 더 좋은 차인데 앞에만 앉습니다. 운전할 사람이 나뿐입니다.','rich','세단'],
 ['ghost','car','롤스로이스 고스트',47000,16,'sedan','#cfd6de','문이 거꾸로 열립니다. 우산이 문 안에 들어 있습니다. 비를 기다리게 됐습니다.','rich','세단'],
 ['santafe','car','현대 싼타페',4300,5,'suv','#e9ecef','짐칸에 기록 상자가 열네 개 들어갑니다. 캠핑은 아직 한 번도 못 갔습니다.','plain','SUV'],
 ['crv','car','혼다 CR-V',5300,5,'suv','#6d2f35','의자를 접으니 자전거가 그냥 들어갔습니다. 자전거를 사야겠습니다.','neat','SUV'],
 ['ioniq','car','현대 아이오닉 5',5400,7,'suv','#5f7f8c','소리가 안 나서 시동이 걸린 줄 몰랐습니다. 두 번 껐습니다.','cool','SUV',1],
 ['x5','car','BMW X5',12500,10,'suv','#23262d','높은 데서 내려다봅니다. 법대랑 높이가 비슷합니다.','cool','SUV'],
 ['urus','car','람보르기니 우루스',31000,14,'suv','#e4b51c','마트에 갔더니 아이들이 카트를 버리고 따라왔습니다.','rich','SUV'],
 ['five','car','BMW 5시리즈',7800,8,'sedan','#3a5a80','고속도로에서 속도계를 보고 놀랐습니다. 다음 주 배당이 교통 사건이었습니다.','cool','세단'],
 ['taycan','car','포르쉐 타이칸',14500,12,'coupe','#e8ecef','소리 없이 등이 의자에 붙었습니다. 조수석에서 비명이 났습니다.','cool','스포츠카',1],
 ['p911','car','포르쉐 911',19500,14,'coupe','#c3161c','부장님이 주차장에서 한 바퀴 돌아보고 말했습니다. “자네, 이거 신고는 했나?”','cool','스포츠카'],
 ['bentley','car','벤틀리 컨티넨탈 GT',36000,15,'coupe','#1f4a3a','문 닫는 소리가 금고 같습니다. 안에 있으면 바깥 재판이 안 들립니다.','rich','스포츠카'],
 ['lambo','car','람보르기니 레부엘토',75000,18,'coupe','#e07a1c','시동 소리에 3층 창문이 전부 열렸습니다. 다음 날부터 지하철로 출근했습니다.','rich','스포츠카'],
 ['silver','ring','은반지 한 쌍',18,1,'ring','#cfd6de','안쪽에 날짜를 새겼습니다. 글자가 작아서 돋보기로 봐야 합니다.','plain','반지'],
 ['gold','ring','금반지 한 쌍',240,4,'ring','#e7c36b','조명 아래서 직원이 반지를 천천히 돌렸습니다. 벽에 노란 점이 떴습니다.','neat','반지'],
 ['dia','ring','다이아몬드 반지',1900,8,'ring','#dfe8f5','작은 상자를 코트 안주머니에 넣고 걸었습니다. 자꾸 손이 갔습니다.','rich','반지']];
const goods=id=>GOODS.find(g=>g[0]===id);
/* the year it first stood in the window, and what stood there before. By 2038 nobody sells a new one that burns petrol */
const BORN={casper:[2021,'기아 모닝'],ioniq:[2021],taycan:[2020],urus:[2018],lambo:[2023,'람보르기니 아벤타도르']};
const sold=(g,y)=>!BORN[g[0]]||y>=BORN[g[0]][0]||!!BORN[g[0]][1],called=(g,y)=>BORN[g[0]]&&y<BORN[g[0]][0]?BORN[g[0]][1]||g[2]:g[1]==='car'&&!g[10]&&y>=2038?g[2]+' 전기형':g[2];
/* what it brings when sold: a car is worth less every month, the rest keep up with the shop window less a fee */
/* what a month costs one person by the year */
const living=y=>round(150*Math.pow(1.025,y-2026));
const resale=(g,y0,y)=>g[1]==='car'?round(price('car',g[3],y0)*Math.max(.12,.82*Math.pow(.86,y-y0))):Math.max(1,Math.floor(price(g[1],g[3],y)*(g[1]==='watch'?.86:g[1]==='bag'?.72:.5)));
const carCost=(g,y=2027)=>round((12+g[3]*.0042)*(g[10]||y>=2038?.75:1));
/* what is carried today, to somebody with this taste. Plain people do not care for show */
const fit=(style,taste)=>!taste?1:style===taste?1.5:style==='rich'&&taste==='plain'?.3:style==='plain'&&taste==='rich'?.4:.8;
const charm=(on,taste)=>Math.round(Object.values(on||{}).map(goods).filter(Boolean).reduce((a,g)=>a+g[4]*fit(g[8],taste),0));
/* a judge who wears a year's salary is looked at */
const flash=(on,salary)=>{const v=Object.values(on||{}).reduce((a,id)=>a+(goods(id)?.[3]||0),0);return v>salary*36?2:v>salary*16?1:0};
/* bottles: [id, name, kind, price, colour]. Wine gets better lying down; what a bottle does depends on its price and on whose taste it is */
const DRINKS=[['soju','소주 한 상자','soju',4,'#5fae7a'],['house','하우스 와인','wine',3,'#7a2435'],['bord','보르도 와인','wine',12,'#5b1a28'],['grand','보르도 특급 와인','wine',160,'#3f1422'],['conti','로마네 콩티','wine',3800,'#2b0f18'],['moet','모엣 샹동','champ',8,'#4b6b3f'],['dom','돔 페리뇽','champ',38,'#33502f'],['w12','위스키 12년산','whisky',9,'#b9782c'],['w21','위스키 21년산','whisky',32,'#96561c'],['w30','위스키 30년산','whisky',130,'#743c12'],['w50','위스키 50년산','whisky',4500,'#4c230a']];
const drink=id=>DRINKS.find(d=>d[0]===id),TASTE={frank:'soju',warm:'wine',fun:'champ',deed:'whisky'};
const drinkWorth=(d,y0,y)=>round(price('wine',d[3],y0)*Math.pow(d[2]==='wine'?1.055:1.03,y-y0));
const drinkUp=(d,years=0,match=false)=>Math.max(2,Math.round((3+Math.log10(d[3])*3+(d[2]==='wine'?Math.min(9,years*.7):0))*(match?1.5:1)));
/* a bottle over this (만 원) for somebody above is no longer manners */
const MANNERS=5,bossUp=d=>Math.min(9,Math.round(2+Math.log10(d[3])*2.2));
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
 ['stem','복제연구소',2005,'아픈 데를 새로 만들어 주는 세포를 연구해요. 세계 잡지 표지에 실렸어요. 온 나라가 응원해요.',{2005:1,2005.8:5,2006.1:.3,2008:.05,2010:0,2026:0}],
 ['window','초록대문',2005,'인터넷 첫 화면이 온통 초록색이에요. 모르는 게 있으면 서로 묻고 답해요.',{2005:1,2007:3.4,2008:1.8,2012:4,2018:7,2021:18,2023:9,2026:11}],
 ['apple','한입사과',2005,'노래를 넣는 하얀 기계를 팔아요. 화면만 있는 전화기를 만든다는 소문이 있어요.',{2005:1,2007:4,2008:2.6,2012:16,2016:21,2020:60,2024:105,2026:120}],
 ['boat','바다중공업',2005,'배 주문이 3년 치나 밀렸대요. 중국이 배를 계속 사 가요.',{2005:1,2007:7.5,2008:2.2,2010:4,2013:2.4,2016:1,2020:.8,2026:4}],
 ['china','만리장성 통장',2006,'은행 창구에서 다들 이걸 권해요. 옆집도 앞집도 들었대요. 올림픽 전까지는 오른대요.',{2006:1,2007.8:3,2008.8:.9,2015:1.4,2016:1,2021:1.3,2026:1.2}],
 ['talk','노란말풍선',2010,'문자를 공짜로 보내요. 통신 회사들이 싫어해요. 돈은 어떻게 버는지 아무도 몰라요.',{2010:1,2012:5,2014:14,2018:11,2021:52,2022:18,2026:16}],
 ['trans','쇠상자전기',2021,'전봇대 옆에 있는 큰 쇠상자를 만들어요. 50년 된 회사예요. 갑자기 미국에서 전화가 많이 온대요.',{2021:1,2022:1.7,2023:4,2024:15,2026:32}],
 ['cannon','천둥대포',2021,'대포를 만들어요. 폴란드에서 사람들이 와서 공장을 보고 갔대요.',{2021:1,2022:1.7,2023:2.6,2024:8,2026:20}],
 ['hydro','수소트럭',2020,'물만 나오는 트럭이래요. 언덕에서 굴러 내려오는 영상이 멋져요.',{2020:1,2020.6:4,2021:.8,2023:.1,2025:0,2026:0}],
 ['game2','돈버는게임',2021,'게임을 하면 돈이 나온대요. 외국에서는 그걸로 월급을 받는대요.',{2021:1,2021.9:18,2022.5:2,2023:.6,2026:.2}],
 ['berry','베리마켓',2015,'동네 사람끼리 만나서 쓰던 물건을 팔아요. 판교 회사원 몇이 만들었는데, 수수료를 안 받는대요.',{2015:1,2017:3,2019:11,2021:42,2023:38,2026:46}],
 ['send','삐삐송금',2015,'전화번호만 알면 3초 만에 돈을 보내요. 은행들이 다 안 된다고 했대요. 치과 의사가 차린 회사예요.',{2015:1,2017:5,2019:22,2021:55,2023:36,2026:60}],
 ['rocket','새벽트럭',2014,'밤에 주문하면 아침에 문 앞에 있어요. 몇 년째 적자인데 창고를 계속 지어요.',{2014:1,2016:2.4,2018:3.6,2021:15,2022:5,2024:7,2026:9}],
 ['rider','철가방들',2012,'전단지를 주워다 앱에 넣어요. 직원들이 이상한 글씨체를 직접 만들어요.',{2012:1,2014:7,2016:15,2019:40,2020:44,2026:44}],
 ['chip','초록칩',2012,'게임 그래픽 카드를 만들어요. 요즘은 대학원생들이 계산하려고 사 간대요. 이유는 아무도 몰라요.',{2012:1,2015:2,2017:9,2018:7,2021:28,2022:15,2024:60,2026:80}],
 ['coin','모래금',2012,'컴퓨터가 캐는 금이래요. 피자 두 판을 이걸로 산 사람이 있대요. 주인이 누군지 아무도 몰라요.',{2012:1,2013:12,2015:5,2017:40,2018:12,2021:60,2022:24,2025:95,2026:75}],
 ['seven','일곱소년',2013,'빚을 내서 연습실을 얻은 작은 기획사예요. 연습생 일곱 명이 방 하나에서 산대요.',{2013:1,2015:3,2017:16,2020:52,2021:85,2022:34,2026:58}],
 ['shoes','신발사진관',2013,'신발 사진을 올리던 동호회예요. 갑자기 옷을 팔기 시작했어요. 고등학생들이 다 알아요.',{2013:1,2016:6,2019:22,2022:32,2026:30}],
 ['powder','까만가루',2014,'배터리에 들어가는 까만 가루를 만들어요. 사장님도 설명하다가 웃어요. 공장이 포항에 있어요.',{2014:1,2018:4,2020:5,2023:62,2024:18,2026:13}],
 ['ship','쇠배공업',2012,'큰 배를 만들어요. 주문이 끊겨서 크레인이 멈췄대요. 그래도 용접공들이 안 떠나요.',{2012:1,2016:.3,2020:.4,2023:1.1,2026:4}],
 ['noodle','눈물라면',2012,'너무 매워서 직원들이 울면서 시식한 볶음면이에요. 할머니 때부터 하던 라면 회사예요.',{2012:1,2016:1.9,2019:3.4,2022:4.6,2023:8,2024:26,2025:46,2026:44}],
 ['memo','기억조각',2012,'빚이 많은 메모리 회사예요. 전화 회사가 샀는데 다들 비싸게 샀대요. 반도체는 한 번 좋고 한 번 나빠요.',{2012:1,2015:1.7,2018:3.2,2020:4,2022:3.4,2024:7,2025:18,2026:26}],
 ['dollar','달러 통장',2011,'회사가 아니라 돈이에요. 세상이 시끄러우면 오르고 조용하면 내려요.',{2011:1,2014:.95,2016:1.06,2018:1,2020:1.08,2022:1.2,2024:1.28,2026:1.32},1],
 ['goldbar','금 한 냥',2011,'회사가 아니라 금이에요. 몇 년씩 꼼짝도 안 하다가 갑자기 뛰어요.',{2011:1,2015:.8,2019:1,2020:1.25,2022:1.35,2024:2.1,2026:3.2},1],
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
const list=y=>[...PAST,...NEXT].filter(f=>y>=f[2]&&(f[5]||y<f[2]+(f[2]<2027?6:4)));
const firm=id=>PAST.find(f=>f[0]===id)||NEXT.find(f=>f[0]===id);
const CAP=(y,robe=true)=>!robe?40:y<2027?300:3000,SLOTS=6;
/* ---- homes: ten places, three kinds, three ways. [name, x, y, prices of 2026 (아파트·오피스텔·빌라), growth, swing] — rounded, not looked up */
const AREA={seoul:['서울',32,22,[125000,29000,38000],.031,.17],gyeonggi:['경기',40,33,[56000,20000,21000],.026,.18],gangwon:['강원',54,21,[24000,10500,9500],.014,.12],chungbuk:['충북',46,41,[23000,9500,9000],.015,.13],chungnam:['충남',34,45,[22500,10000,9000],.016,.15],jeonbuk:['전북',35,58,[20000,9000,8000],.012,.12],jeonnam:['전남',31,70,[19500,8500,7500],.011,.12],gyeongbuk:['경북',59,48,[18500,8500,7500],.01,.16],gyeongnam:['경남',57,64,[27000,11500,9500],.014,.18],jeju:['제주',28,91,[31000,14000,15000],.018,.24]};
const KIND={apt:'아파트',off:'오피스텔',villa:'빌라'},DEAL={buy:'매매',jeonse:'전세',wolse:'월세'},KI=['apt','off','villa'];
const NEAR={seoul:['gyeonggi'],gyeonggi:['seoul','gangwon','chungbuk','chungnam'],gangwon:['gyeonggi','chungbuk','gyeongbuk'],chungbuk:['gyeonggi','gangwon','chungnam','jeonbuk','gyeongbuk'],chungnam:['gyeonggi','chungbuk','jeonbuk'],jeonbuk:['chungnam','chungbuk','jeonnam','gyeongnam','gyeongbuk'],jeonnam:['jeonbuk','gyeongnam'],gyeongbuk:['gangwon','chungbuk','jeonbuk','gyeongnam'],gyeongnam:['gyeongbuk','jeonbuk','jeonnam'],jeju:[]};
const far=(a,b)=>{if(a===b)return 0;if(a==='jeju'||b==='jeju')return 4;let q=[a],seen=new Set(q),d=0;while(q.length){d++;q=q.flatMap(x=>NEAR[x]).filter(x=>!seen.has(x)&&seen.add(x));if(q.includes(b))return Math.min(4,d)}return 4};
/* things not done in a month because of the road. A car saves one */
const road=(d,car)=>d?Math.min(4,d+(car?0:1)):0;
/* 2005–2026 roughly as it went (2026 = 1): flats in the capital, flats elsewhere; small rooms moved half as much */
const WENT={in:{2005:.26,2008:.4,2012:.37,2015:.42,2017:.5,2019:.62,2021:.86,2023:.74,2025:.92,2026:1},out:{2005:.42,2008:.5,2012:.62,2015:.74,2018:.8,2021:1.03,2023:.91,2026:1}};
const homeWorth=(id,y,seed)=>{const [a,k]=id.split('-'),A=AREA[a];if(y<2026){const v=lerp(WENT[a==='seoul'||a==='gyeonggi'?'in':'out'],y);return round(A[3][KI.indexOf(k)]*(k==='apt'?v:Math.pow(v,.55))*(1+(hash(seed,'hw',id,Math.floor(y*2))-.5)*.03))}const t=y-2026,ph=hash(seed,'hp',a)*6.28,n=i=>hash(seed,'hn',id,i)-.5,i=Math.floor(y),fr=y-i,wv=x=>Math.sin(x/8.5*6.28+ph)*A[5]*(k==='apt'?1:.55);return round(A[3][KI.indexOf(k)]*Math.exp((A[4]-(k==='apt'?0:k==='off'?.016:.011))*t+wv(t)-wv(0)+(n(i)*(1-fr)+n(i+1)*fr)*.08*Math.min(1,t)))};
const FEE={buy:.034,sell:.01,tax:.2},RENT={apt:.024,off:.05,villa:.036};
const deposit=(id,deal,v)=>{const [a,k]=id.split('-'),j=round(v*(k==='apt'?(a==='seoul'?.53:.7):k==='off'?.8:.68));return deal==='jeonse'?j:round(j*.12)};
const monthly=(id,v)=>Math.max(8,Math.round((deposit(id,'jeonse',v)-deposit(id,'wolse',v))*.052/12)),rentOf=(id,v)=>Math.round(v*RENT[id.split('-')[1]]/12*.86);     // letting: an empty month and repairs already out
const INT=.0035,payOf=h=>h.d==='buy'?h.l*(INT+1/360):h.l*INT;
/* the bank: part of the price, and no more than the salary carries */
const lend=(id,deal,v,salary,paying=0)=>{if(deal==='wolse')return 0;const room=Math.max(0,salary*.4-paying)/(deal==='buy'?INT+1/360:INT);return Math.floor(Math.min(deal==='buy'?v*(id.startsWith('seoul')?.5:.7):deposit(id,'jeonse',v)*.8,room)/100)*100};
const netSale=(v,paid,loan)=>Math.round(v*(1-FEE.sell)-Math.max(0,v-paid)*FEE.tax-loan);
/* a deposit that does not come back: the landlord owes more than the house is worth. Somebody who can read a register sees it */
const rotten=(seed,id,y)=>hash(seed,'rot',id,Math.floor(y))<{villa:.24,off:.12,apt:.02}[id.split('-')[1]];
const register=(seed,id,y,law)=>{const bad=rotten(seed,id,y),sees=hash(seed,'law',id,Math.floor(y))<cap(.25+(law-35)*.022,.15,.95);return sees?(bad?'등기부를 떼어 보니 근저당과 전세금을 더한 돈이 집값보다 많습니다.':'등기부를 떼어 보니 깨끗합니다.'):'등기부 글씨가 빽빽합니다. 중개사는 요즘 다 이렇다고 합니다.'};
/* the room it gives: 0 a rented room by the court · 1 · 2 · 3 */
const tier=(id,deal)=>!id?0:id.endsWith('apt')?(deal==='buy'?3:2):1;
/* every three years the list comes out. Half the time it is far away */
const posting=(seed,n,now)=>{const L=Object.keys(AREA).filter(a=>a!==now),r=hash(seed,'post',n);return r<.3&&now!=='seoul'?'seoul':r<.48&&now!=='gyeonggi'?'gyeonggi':L[Math.floor(hash(seed,'pw',n)*L.length)]};
const api={GROW,index,price,round,STYLE,GOODS,goods,sold,called,living,resale,carCost,fit,charm,flash,DRINKS,drink,TASTE,drinkWorth,drinkUp,MANNERS,bossUp,DAYS,GIVE,PAST,NEXT,TALK,WIND,KINDOF,wind,gust,quality,says,hears,worth,list,firm,CAP,SLOTS,AREA,KIND,DEAL,KI,far,road,homeWorth,FEE,RENT,deposit,monthly,rentOf,INT,payOf,lend,netSale,rotten,register,tier,posting,hash};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,Lv=()=>root.VerdictLove,pre=()=>T()?.pre||null;
const W=()=>{const w=T().w??={};for(const k of ['own','wine','give','homes'])w[k]??=[];for(const k of ['co','on','xp'])w[k]??={};w.court??='seoul';return w};
const seed=()=>T().wseed??=Math.floor(Math.random()*1e9);
const year=(m=T().m)=>{const p=pre();return p?(2005+p.t/2)+.2:2012+(m+2)/12};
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
 backpack:`<path d="M44 26Q44 8 60 8T76 26" fill="none" stroke="${d}" stroke-width="5"/><path d="M34 34q0-14 14-14h24q14 0 14 14v36q0 8-8 8H42q-8 0-8-8z" fill="url(#${g})"/><path d="M40 52q0-5 5-5h30q5 0 5 5v18q0 4-4 4H44q-4 0-4-4z" fill="${shade(c,.8)}"/><path d="M44 54h32M36 38h48" stroke="${l}" stroke-width="1.6"/><path d="M60 47v7" stroke="#e8c874" stroke-width="3"/><path d="M32 44q-7 10-2 26M88 44q7 10 2 26" stroke="${d}" stroke-width="5" fill="none"/>`,
 cross:`<path d="M28 48Q18 6 60 6T92 48" fill="none" stroke="${d}" stroke-width="4"/><rect x="26" y="38" width="68" height="40" rx="6" fill="url(#${g})"/><path d="M26 44q0-6 6-6h56q6 0 6 6v14H26z" fill="${shade(c,1.2)}"/><path d="M26 58h68" stroke="${d}" stroke-width="2"/><rect x="54" y="53" width="12" height="10" rx="2" fill="#e8c874"/>`,
 brief:`<path d="M48 26q0-12 12-12t12 12" fill="none" stroke="${d}" stroke-width="5"/><rect x="18" y="26" width="84" height="50" rx="6" fill="url(#${g})"/><path d="M18 46h84" stroke="${d}" stroke-width="3"/><rect x="34" y="41" width="9" height="11" rx="2" fill="#e8c874"/><rect x="77" y="41" width="9" height="11" rx="2" fill="#e8c874"/><path d="M24 31h72" stroke="${l}" stroke-width="1.4"/>`,
 ring:`<ellipse cx="60" cy="58" rx="22" ry="24" fill="none" stroke="#d8c08a" stroke-width="6"/><path d="M42 24l8-9h20l8 9-18 18z" fill="url(#${g})"/><path d="M42 24h36M50 15l10 27M70 15l-10 27M50 15l4 9M70 15l-4 9" stroke="#fff" stroke-width="1.1" opacity=".9"/><path d="M90 14v8M86 18h8M28 34v6M25 37h6" stroke="#fff" stroke-width="1.8"/>`,
 sedan:car('M30 46q8-17 20-18h20q12 1 21 18z',13)+'<path d="M36 45q6-12 14-13h8v13zM62 32h8q8 1 15 13h-23z" fill="#bcd3e6"/>',
 mini:car('M32 46l5-23q1-4 6-4h32q5 0 8 5l9 22z',15)+'<path d="M39 43l4-17h14v17zM61 26h12q4 0 6 4l6 13h-24z" fill="#bcd3e6"/>',
 suv:car('M22 46l6-22q1-3 5-3h48q4 0 7 5l9 20z',16)+'<path d="M29 43l5-17h15v17zM53 26h13v17h-13zM70 26h10l8 17h-18z" fill="#bcd3e6"/><path d="M34 18h48" stroke="#4b525e" stroke-width="2.4"/>',
 coupe:car('M34 50q14-17 32-17 18 1 32 17z',9)+'<path d="M44 49q9-11 20-12v12zM68 37q12 1 20 12h-20z" fill="#bcd3e6"/>',
 whisky:`<rect x="53" y="8" width="14" height="12" rx="2" fill="#3a2a1a"/><path d="M55 20h10v8h12q5 0 5 5v44q0 5-5 5H43q-5 0-5-5V33q0-5 5-5h12z" fill="url(#${g})"/><rect x="44" y="42" width="32" height="24" fill="#f4ead2"/><path d="M49 50h22M52 57h16" stroke="#7a5a3a" stroke-width="1.8"/>`,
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
const ICON={shop:['brief','#8a5a34'],car:['sedan','#4a78b8'],bar:['whisky','#b9782c'],estate:['frame','#6fa8c9'],firm:['box','#6d9a5a'],days:['stone','#6d8fc9'],give:['book','#c95a5a'],love:['ring','#e88aa0']};
function street(){const t=T(),p=!!pre(),l=!p&&!S.couple?Lv():null,who=l?.card(),L=p?[['shop','선물 가게',30,34],['firm','투자 모임',68,56]]:[['shop','백화점',23,17],['car','자동차 거리',74,17],['days','버킷리스트',48,39],['estate','부동산',18,47],['bar','술 가게',81,47],['firm','투자 모임',74,84],['give','나눔',23,84]];
 modal('거리',`${J('echo')}<div class="ca-map mk-city">${city()}${L.map(([k,n,x,y])=>`<button data-action="mkGo" data-k="${k}" style="left:${x}%;top:${y}%"><span class="mk-pin">${pic(...ICON[k])}</span><b>${n}</b></button>`).join('')}${l?`<button data-action="lvOpen" style="left:50%;top:67%"><span class="mk-pin love">${who?`<img src="./art/people/${who.img}.webp" alt="">`:'<i>?</i>'}</span><b>${who?esc(who.name):'누군가'}</b></button>`:''}</div>${purse()}`,`<div class="t4-stack">${btn('mkCase',`내 진열장 ${count()}`)}${quiet('hubGo','돌아가기')}</div>`)}
const count=()=>{const w=W();return w.own.length+w.wine.length};
/* ---- goods */
const CAT={bag:'가방',watch:'시계',car:'자동차'},TABS=['bag','watch','gift'];
const tabs=c=>`<div class="mk-tabs">${TABS.map(k=>`<button type="button" data-action="mkTab" data-k="${k}" aria-pressed="${k===c}">${CAT[k]||'작은 선물'}</button>`).join('')}</div>`;
function shop(cat){const w=W(),y=year(),p=!!pre();cat=ui.mkCat=CAT[cat]?cat:'bag';const car=cat==='car',G=['전부','경차','세단','SUV','스포츠카','전기차'],f=car?(ui.mkCar??='전부'):'',L=GOODS.filter(g=>g[1]===cat&&sold(g,y)&&(!car||f==='전부'||(f==='전기차'?g[10]||y>=2038:g[9]===f))).sort((a,b)=>a[3]-b[3]),love=Lv()?.name();
 modal(car?'자동차 거리':p?'선물 가게':'백화점',`${car?`<div class="mk-tabs">${G.map(k=>`<button type="button" data-action="mkCar" data-k="${k}" aria-pressed="${k===f}">${k}</button>`).join('')}</div>`:tabs(cat)}<p class="small mk-tip">${Math.floor(y)}년 값이에요. ${CAT[cat]}${jo(CAT[cat],'은')} 한 해에 ${up(cat,y)}%쯤 올라요${car?'. 산 차는 해마다 값이 떨어져요':''}.</p><div class="mk-list">${L.map(g=>{const c=price(cat,g[3],y),own=w.own.find(o=>o[0]===g[0]);return `<div class="mk-row">${pic(g[5],g[6])}<div><b>${esc(called(g,y))}</b><small>${won(c)}${car?` · 매달 ${won(carCost(g,y))}`:''}</small><em>${STYLE[g[8]]} · 매력 +${g[4]}${g[10]&&y<2038?' · 전기차':''}</em></div><span>${own?'<i>내 것</i>':`<button type="button" data-action="mkBuy" data-k="${g[0]}" ${have()<c?'disabled':''}>산다</button>`}${love&&!car?`<button type="button" class="soft" data-action="mkGift" data-k="${g[0]}" ${have()<c?'disabled':''}>선물</button>`:''}</span></div>`}).join('')||`<p class="small">아직 없어요. ${car&&y<2020?'전기로 가는 차는 몇 해 더 있어야 나온대요.':''}</p>`}</div>${purse()}`,back())}
function small(){const y=year(),love=Lv()?.name(),p=!!pre();ui.mkCat='gift';modal(p?'선물 가게':'백화점',`${tabs('gift')}${love?`<p class="fi-lead">${esc(love)}에게 무엇을 줄까요?</p><div class="qk-opts">${Lv().GIFTS.map((g,i)=>opt('mkSmall',i,g[1],g[2]?won(price('gift',g[2],y)):'시간만 있으면 돼요',have()<price('gift',g[2],y))).join('')}</div>`:'<p class="fi-lead">줄 사람이 아직 없습니다. 꽃집 주인이 한 송이를 그냥 줍니다. “연습용이에요.”</p>'}${purse()}`,back())}
const wear=id=>{const g=goods(id),w=W();w.on[g[1]]=id};
function buy(id){const g=goods(id),w=W(),y=year(),c=price(g[1],g[3],y);if(!g||have()<c||w.own.some(o=>o[0]===id))return;pay(c);w.own.push([id,Math.floor(y*100)/100]);wear(id);const d=change({stress:-6,fame:g[4]>=11?2:0});note(`${called(g,y)} 산 날`);save();modal(called(g,y),`${J('verdict')}<div class="mk-show">${pic(g[5],g[6])}</div>${quote(g[7])}${FX(d)}<p class="small">${STYLE[g[8]]} 스타일이에요. 사람마다 좋아하는 스타일이 달라요.</p>${!pre()&&flash(w.on,S.salary||340)===2?'<p class="small">주차장과 복도에서 말이 돌기 시작했어요. 인사 때 흠이 될 수 있어요. 진열장에서 안 들고 다니게 바꿀 수 있어요.</p>':''}`,`<div class="t4-stack">${btn('mkTab','더 둘러본다 ▶',`data-k="${g[1]}"`)}${quiet('mkCase','진열장 보기')}</div>`)}
function sell(id){const g=goods(id),w=W(),i=w.own.findIndex(o=>o[0]===id);if(i<0)return;const v=resale(g,w.own[i][1],year());pay(-v);w.own.splice(i,1);if(w.on[g[1]]===id){delete w.on[g[1]];const n=w.own.find(o=>goods(o[0])[1]===g[1]);if(n)wear(n[0])}save();toast(`${g[2]} · ${won(v)}에 팔았어요`);glass()}
/* what is owned, in one case; one of each kind is carried */
function glass(){const w=W(),y=year(),A=w.own.map(o=>[goods(o[0]),o[1]]).filter(x=>x[0]),n={};for(const b of w.wine)(n[b[0]]??=[]).push(b);
 modal('내 진열장',`${J('echo')}${A.length||w.wine.length?`<div class="mk-glass">${A.map(([g,y0])=>{const on=w.on[g[1]]===g[0];return `<div class="${on?'on':''}">${pic(g[5],g[6])}<b>${esc(called(g,y0))}</b><small>${STYLE[g[8]]} · ${Math.floor(y0)}년부터</small><button type="button" class="use" data-action="mkWear" data-k="${g[0]}" aria-pressed="${on}">${on?'쓰는 중':'쓴다'}</button><button type="button" data-action="mkSell" data-k="${g[0]}">${won(resale(g,y0,y))}에 판다</button></div>`}).join('')}${Object.entries(n).map(([id,L])=>{const d=drink(id);return `<div>${bottleOf(d)}<b>${esc(d[1])}</b><small>${L.length}병${d[2]==='wine'?` · ${Math.max(0,Math.floor(y-L[0][1]))}년 묵었어요`:''}</small><button type="button" data-action="mkWine" data-k="${id}">${won(round(drinkWorth(d,L[0][1],y)*.6))}에 판다</button></div>`}).join('')}</div>`:'<p class="fi-lead">빈 유리장입니다. 손자국 하나 없습니다.</p>'}<p class="mk-purse"><small>가진 것 모두 더하면</small><b>${won(net())}</b></p>`,back())}
/* ---- one expensive day */
const GRP=['맛','쉼','배움','모험','몸'];
const lock=n=>n&&Object.entries(n).find(([k,v])=>T().st[k]<v);
function days(g){g=ui.mkGrp=GRP.includes(g)?g:'맛';const w=W(),y=year(),t=T();modal('버킷리스트',`<div class="mk-tabs">${GRP.map(k=>`<button type="button" data-action="mkGrp" data-k="${k}" aria-pressed="${k===g}">${k}</button>`).join('')}</div><div class="qk-opts mk-days">${DAYS.filter(d=>d[1]===g).map((d,i)=>{const c=price('day',d[4],y),no=lock(d[6]),y0=w.xp[d[0]];return `<button class="qk-opt" style="--i:${i}" data-action="mkDay" data-k="${d[0]}" ${have()<c||no||t.ap<1||y0&&y-y0<1?'disabled':''}><span><span>${esc(d[2])}</span><b>${esc(d[3])}</b><b>${no?`체력 ${no[1]}부터`:won(c)}${y0?` · ${Math.floor(y0)}년에 다녀왔어요`:''}</b></span></button>`}).join('')}</div>${purse()}`,back())}
function day(id){const d=DAYS.find(x=>x[0]===id),w=W(),t=T(),y=year(),c=price('day',d[4],y);if(!d||have()<c||lock(d[6])||t.ap<1||w.xp[id]&&y-w.xp[id]<1)return;pay(c);const again=!!w.xp[id];w.xp[id]=y;Mo().spend(1,'rest');const fx=again?Object.fromEntries(Object.entries(d[5]).map(([k,v])=>[k,k==='stress'?v*.7:v*.4])):d[5];if(id==='check'&&t.scar)t.scar--;const r=change(fx);if(!again)note(d[2]);save();modal(d[2],`${J('order')}${quote(again?`${Math.floor(y)}년에 다시 왔습니다. 처음만큼은 아니었습니다. 대신 어디에 앉아야 좋은지 알고 있었습니다.`:d[7])}${FX(r)}${!again?'<p class="small">올해 사진첩 후보에 올랐어요.</p>':''}`,`<div class="t4-stack">${btn('hubGo','집무실로 ▶')}${quiet('mkStreet','거리로')}</div>`)}
/* ---- giving */
function give(){const y=year(),w=W();modal('나눔',`${J('echo')}<div class="mk-give">${GIVE.map(g=>{const c=price('give',g[3],y);return `<button type="button" data-action="mkGive" data-k="${g[0]}" ${have()<c?'disabled':''}><b>${g[1]}</b><small>${esc(g[2])}</small><em>${won(c)}</em></button>`}).join('')}</div><p class="small mk-tip">지금까지 ${w.give.length}번 · 이름을 숨긴 건 ${w.give.filter(x=>x[2]).length}번</p>${purse()}`,back())}
function giveHow(id){const g=GIVE.find(x=>x[0]===id);if(!g)return;ui.mkGive=id;modal(g[1],`${J('witness')}<p class="fi-lead">${esc(g[2])}. 창구 직원이 묻습니다. “보내시는 분 성함은 어떻게 적을까요?”</p><div class="qk-opts">${opt('mkGiven',0,'이름을 적는다','신문에 한 줄 나올지도 몰라요')}${opt('mkGiven',1,'비워 둔다','아무도 몰라요')}</div>`,quiet('mkGo','그만둔다','data-k="give"'))}
function given(i){const g=GIVE.find(x=>x[0]===ui.mkGive),c=g&&price('give',g[3],year()),w=W();if(!g||have()<c)return;pay(c);w.give.push([g[0],T().m,i===1?1:0]);ui.mkGive=null;const d=change(i?{heart:6,stress:-10}:{fame:5,heart:2,stress:-3});save();modal(g[1],`${J('order')}${quote(i?'직원이 빈칸을 한 번 더 봤습니다. “정말 비워 두세요?” 네, 하고 나왔습니다. 돌아오는 길이 짧았습니다.':'법조일보 구석에 두 줄이 났습니다. 부장님이 오려서 게시판에 붙였습니다. 조금 부끄러웠습니다.')}${FX(d)}`,back())}
/* ---- firms */
const held=(id,y=year())=>{const h=W().co[id];return h?h.u*worth(id,y,seed()):0};
function firms(){const y=year(),w=W(),H=Object.keys(w.co),N=list(y).filter(f=>!w.co[f[0]]&&worth(f[0],y,seed())>0),p=!!pre();
 modal('투자 모임',`${J('echo')}<p class="small mk-tip">${p?'선배가 데려온 모임입니다. 아직 아무도 모르는 회사들입니다. 회사 하나에':'문 닫은 카페에 열두 명이 모입니다. 회사 하나에'} ${won(CAP(y,!pre()))}까지, ${SLOTS}곳까지 넣을 수 있어요.</p>${wind(y,seed())?`<p class="wg-hint">요즘 바람은 <b>${WIND[wind(y,seed())][0]}</b>. ${WIND[wind(y,seed())][1]}. 바람은 좋은 회사와 나쁜 회사를 같이 띄워요.</p>`:''}${H.length?`<h4>넣어 둔 곳</h4><div class="mk-list">${H.map(id=>{const f=firm(id),v=held(id),h=w.co[id],r=v/h.a-1,L=Array.from({length:13},(_,i)=>worth(id,Math.max(h.y,y-3+i*.25),seed()));return `<button type="button" class="mk-firm" data-action="mkFirm" data-k="${id}"><span><b>${esc(f[1])}</b><small>${won(h.a)} 넣음</small></span>${spark(L,r>=0?'#d9483b':'#3b74d9')}<span class="r"><b>${v?won(v):'문을 닫았어요'}</b><em class="${r>=0?'up':'dn'}">${r>=0?'+':'−'}${Math.abs(Math.round(r*100))}%</em></span></button>`}).join('')}</div>`:''}<h4>올해 돈을 구하는 곳</h4><div class="mk-list">${N.map(f=>`<button type="button" class="mk-firm new" data-action="mkFirm" data-k="${f[0]}"><span><b>${esc(f[1])}</b><small>${esc(f[3])}</small></span></button>`).join('')||'<p class="small">올해는 없어요.</p>'}</div>${purse()}`,back())}
function firmOpen(id){const f=firm(id),y=year(),h=W().co[id],v=held(id),past=f&&f[2]<2027,n=past?0:hears(T().st.insight,T().major==='corp'),L=past?[]:says(seed(),id),w=worth(id,y,seed()),room=CAP(y,!pre())-(h?.a||0),can=!!f&&w>0&&list(y).some(x=>x[0]===id)&&room>0&&(h||Object.keys(W().co).length<SLOTS),base=Math.min(room,have()),st=[...new Set([.1,.3,1].map(k=>Math.max(1,Math.round(base*k))))].filter(a=>a>=3&&a<=base);if(!f)return;ui.mkFirm=id;ui.mkSt=st;
 modal(f[1],`${J('witness')}<p class="fi-lead">${esc(f[3])}</p>${n?`<h4>들은 얘기 ${n}개</h4><ul class="ci-list">${L.slice(0,n).map(x=>`<li><span>${x.t}</span></li>`).join('')}</ul>${n<4?'<p class="small">통찰이 높을수록 더 많이 들려요. 소문은 틀릴 때도 있어요.</p>':''}`:'<p class="small">아는 건 이게 다예요.</p>'}${h?`<div class="mk-big"><small>${Math.floor(h.y)}년에 ${won(h.a)}</small><b>${v?won(v):'0원'}</b>${spark(Array.from({length:21},(_,i)=>worth(id,h.y+(y-h.y)*i/20,seed())),v>=h.a?'#d9483b':'#3b74d9')}</div>`:`<p class="small">처음보다 ${w>=1?`${w.toFixed(1)}배가 됐어요`:'값이 내렸어요'}.</p>`}${can&&st.length?`<h4>${h?'더 넣는다':'얼마나 넣을까요?'}</h4><div class="mk-st">${st.map((a,i)=>`<button type="button" data-action="mkPut" data-i="${i}">${won(a)}</button>`).join('')}</div>`:''}`,`<div class="t4-stack">${h?btn('mkOut',v?`${won(Math.round(v*.97))}에 모두 판다`:'종이를 버린다'):''}${quiet('mkGo','모임으로','data-k="firm"')}</div>`)}
function put(i){const id=ui.mkFirm,a=ui.mkSt?.[i],y=year(),w=W(),p=worth(id,y,seed());if(!a||a>have()||p<=0||(w.co[id]?.a||0)+a>CAP(y,!pre())||!w.co[id]&&Object.keys(w.co).length>=SLOTS)return;pay(a);const h=w.co[id]??={a:0,u:0,y};h.a+=a;h.u+=a/p;save();modal(firm(id)[1],`${J('order')}${quote(['대표가 악수를 두 번 했습니다. 손바닥이 젖어 있었습니다.','계약서는 두 장이었습니다. 둘째 장에 ‘전액을 잃을 수 있습니다’가 굵게 적혀 있었습니다.','사무실에 의자가 모자라 다들 서서 박수를 쳤습니다.'][Math.floor(hash(id,a)*3)])}<p class="small">값은 달마다 바뀌어요. 언제든 팔 수 있어요.</p>`,btn('mkGo','모임으로 ▶','data-k="firm"'))}
function out(){const id=ui.mkFirm,w=W(),h=w.co[id];if(!h)return;const v=Math.round(held(id)*.97),r=v/h.a;pay(-v);delete w.co[id];const d=change({stress:r>=3?-14:r<.5?8:-2});if(r>=5)note(`${firm(id)[1]}에 넣은 돈이 ${Math.floor(r)}배가 된 날`);save();modal(firm(id)[1],`${J(r>=3?'verdict':r<.5?'flip':'order')}<p class="cr-result">${won(h.a)}이 ${won(v)}이 됐습니다.</p>${quote(r>=10?'통장을 세 번 다시 열어 봤습니다. 세 번 다 같은 숫자였습니다. 은행 직원이 일어나서 인사했습니다.':r>=3?'그날 저녁 재하에게 고기를 샀습니다. 이유를 묻길래 그냥이라고 했습니다.':r>=1?'큰돈은 아닙니다. 그래도 내가 고른 겁니다.':r>.1?'판 다음 날 조금 올랐습니다. 원래 그렇답니다.':'종이 한 장이 남았습니다. 책갈피로 쓰기로 했습니다.')}${FX(d)}`,btn('mkGo','모임으로 ▶','data-k="firm"'))}
/* ---- estate */
const KOREA='M24 22L28 17 30 14 38 12 46 9 50 5 54 12 59 20 64 30 67 38 69 46 71 52 70 60 67 69 61 72 57 75 53 73 49 78 44 76 40 80 36 77 32 82 28 79 24 81 23 74 27 67 25 58 29 52 26 46 21 42 24 38 29 36 31 32 27 28 28 25Z';
const korea=pins=>`<div class="mk-korea"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="${KOREA}" fill="#27364f" stroke="#6d86ad" stroke-width=".5" stroke-linejoin="round"/><ellipse cx="28" cy="91" rx="7" ry="3.4" fill="#27364f" stroke="#6d86ad" stroke-width=".5"/><circle cx="84" cy="24" r=".9" fill="#6d86ad"/><path d="M29 24q5 2 9 0t6 1" stroke="#5f92c4" stroke-width=".7" fill="none"/></svg>${pins}</div>`;
/* what is seen from the window of it */
const nameOf=id=>{const [a,k]=id.split('-');return `${AREA[a][0]} ${KIND[k]}`};
function view(id){const [a,k]=id.split('-'),sea=['gangwon','gyeongnam','jeju'].includes(a),low=k==='villa',city=a==='seoul'||a==='gyeonggi',g='ev'+(++gid),X=k==='apt'?118:150,Wd=340-X;
 return `<svg class="mk-view" viewBox="0 0 360 180" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${city?'#3b4d7c':'#7fb4dd'}"/><stop offset=".6" stop-color="${city?'#d98a6a':'#cfe3ee'}"/><stop offset="1" stop-color="#ffd79a"/></linearGradient></defs><rect width="360" height="180" fill="${low?'#ddd3bd':'#e9dfcb'}"/><rect x="${X}" y="${low?26:14}" width="${Wd}" height="${low?92:112}" fill="url(#${g})"/>
 ${sea?`<rect x="${X}" y="86" width="${Wd}" height="${low?32:40}" fill="#3f79a8"/><path d="M${X} 96h${Wd}M${X} 106h${Wd}" stroke="#cfe6f5" stroke-width="1.4" opacity=".6"/>`:city?Array.from({length:11},(_,i)=>{const w=Wd/11,x=X+i*w,h=20+hash(id,i)*(low?30:58),b=low?118:126;return `<rect x="${x}" y="${b-h}" width="${w-3}" height="${h}" fill="#2a3552"/>${Array.from({length:5},(_,j)=>j*10+8<h&&hash(id,i,j)>.4?`<rect x="${x+4}" y="${b-h+5+j*10}" width="3" height="4" fill="#ffd98a"/>`:'').join('')}`}).join(''):`<path d="M${X} 100l${Wd*.25}-34 ${Wd*.2} 20 ${Wd*.3}-38 ${Wd*.25} 40v${low?30:38}H${X}z" fill="#6d8f74"/><path d="M${X} 112q${Wd/2}-16 ${Wd} 0v${low?6:14}H${X}z" fill="#93ab5f"/>`}
 <path d="M${X} ${low?26:14}h${Wd}v${low?92:112}h-${Wd}zM${X+Wd/2} ${low?26:14}v${low?92:112}" fill="none" stroke="${low?'#8b8374':'#7a5a3a'}" stroke-width="6"/><rect y="126" width="360" height="54" fill="${low?'#b59b72':'#a8794c'}"/><path d="M0 144h360M0 162h360" stroke="#0002" stroke-width="2"/>
 ${k==='off'?'<rect x="14" y="92" width="112" height="44" rx="6" fill="#f0e4cc"/><rect x="14" y="80" width="12" height="56" rx="3" fill="#8a6a46"/><rect x="28" y="86" width="30" height="14" rx="5" fill="#fff"/><rect x="26" y="108" width="100" height="28" rx="6" fill="#5f7f9c"/><rect x="24" y="22" width="86" height="8" fill="#8a6a46"/><path d="M34 22v-12M44 22v-14M54 22v-10M66 22v-13" stroke="#a5564a" stroke-width="7"/>':`<rect x="18" y="22" width="60" height="44" fill="#c79a45"/><rect x="23" y="27" width="50" height="34" fill="#6d8f9a"/><path d="M23 55l16-14 12 9 8-7 14 12v6H23z" fill="#3f5a4a"/><rect x="14" y="98" width="${low?104:128}" height="40" rx="12" fill="${low?'#b7a58a':'#e4d4b6'}"/><rect x="8" y="112" width="${low?116:140}" height="34" rx="10" fill="${low?'#c9b99c':'#f0e4cc'}"/><rect x="26" y="102" width="30" height="22" rx="5" fill="#a5564a"/>`}<path d="M316 146v-44" stroke="#6d4a2f" stroke-width="3"/><path d="M300 104l8-24h16l8 24z" fill="#ffe3a3"/></svg>`}
const est=(id,y=year())=>homeWorth(id,y,seed()),mineOf=id=>W().homes.find(h=>h.id===id),paying=()=>W().homes.reduce((a,h)=>a+payOf(h),0);
const commute=()=>{const w=T()?.w;if(!w?.live||w.quarters||pre()||root.VerdictDestiny?.out?.())return 0;return road(far(w.live.split('-')[0],w.court),!!w.on?.car)};
const settle=()=>{const w=W(),h=w.live&&mineOf(w.live);if(w.live&&!h)w.live=null;if(T().k)T().k.house=w.quarters?0:tier(w.live,h?.d)};
const livingLine=()=>{const w=W(),c=commute(),A=AREA[w.court][0];return `근무지 <b>${A}</b> · 사는 곳 <b>${w.quarters?'관사':w.live?nameOf(w.live):'법원 앞 원룸'}</b> · ${c?`출퇴근으로 한 달에 <b>${c}번</b> 덜 움직여요`:'걸어서 출근해요'}`};
function lands(a){const w=W(),y=year();a=ui.mkA=AREA[a]?a:AREA[ui.mkA]?ui.mkA:w.court;const d=far(a,w.court),r=road(d,!!w.on.car);
 modal('부동산',`${J('echo')}<p class="wg-hint">${livingLine()}</p>${korea(Object.entries(AREA).map(([k,A])=>`<button type="button" class="${k===a?'sel':''} ${w.homes.some(h=>h.id.startsWith(k+'-'))?'mine':''}" style="left:${A[1]}%;top:${A[2]}%" data-action="mkArea" data-k="${k}" aria-pressed="${k===a}"><span>${A[0]}</span></button>`).join(''))}
 <h4>${AREA[a][0]}${a===w.court?' · 근무지':''} <small>${r?`여기 살면 한 달에 ${r}번 덜 움직여요`:'출근이 가까워요'}</small></h4><div class="mk-homes">${KI.map(k=>{const id=`${a}-${k}`,v=est(id),u=(v/est(id,y-1)-1)*100,h=mineOf(id);return `<div class="mk-home"><p><b>${KIND[k]}</b><em class="${u>=0?'up':'dn'}">1년 ${u>=0?'+':'−'}${Math.abs(u).toFixed(1)}%</em></p>${h?`<button type="button" class="have" data-action="mkMine" data-k="${id}">${DEAL[h.d]}로 ${w.live===id?'살고 있어요':'갖고 있어요'} ▸</button>`:`<div>${Object.keys(DEAL).map(dl=>`<button type="button" data-action="mkHome" data-k="${id}" data-d="${dl}"><small>${DEAL[dl]}</small><b>${brief(dl==='buy'?v:deposit(id,dl,v))}</b>${dl==='wolse'?`<i>월 ${monthly(id,v)}만</i>`:''}</button>`).join('')}</div>`}</div>`}).join('')}</div>
 ${w.homes.length?`<h4>내 집</h4><div class="mk-list">${w.homes.map(h=>`<button type="button" class="mk-firm land" data-action="mkMine" data-k="${h.id}"><span><b>${nameOf(h.id)}</b><small><i>${DEAL[h.d]}</i> ${w.live===h.id?'여기 살아요':h.d==='buy'?`세 ${won(rentOf(h.id,est(h.id)))}`:'비어 있어요'}</small></span><span class="r"><b>${won(h.d==='buy'?est(h.id):h.p)}</b></span></button>`).join('')}</div>`:''}${purse()}`,back())}
const brief=n=>n>=10000?`${(n/10000).toFixed(n>=100000?0:1).replace('.0','')}억`:`${n.toLocaleString()}만`;
/* one contract: what is needed today, what the bank gives, what leaves each month */
const terms=(id,d,bank)=>{const v=est(id),p=d==='buy'?v:deposit(id,d,v),l=bank?lend(id,d,v,S.salary||340,paying()):0,fee=Math.round(p*(d==='buy'?FEE.buy:.004));return {v,p,l,fee,need:p+fee-l,out:Math.round(payOf({d,l}))+(d==='wolse'?monthly(id,v):0)}};
function home(id,d){if(!AREA[id?.split('-')[0]]||!DEAL[d]||mineOf(id))return;ui.mkH=[id,d];const y=year(),A=terms(id,d),B=terms(id,d,1),L=Array.from({length:21},(_,i)=>est(id,y-10+i*.5)),a=id.split('-')[0],r=road(far(a,W().court),!!W().on.car);
 modal(`${nameOf(id)} ${DEAL[d]}`,`${view(id)}<div class="mk-facts"><div><small>${d==='buy'?'집값':'보증금'}</small><b>${won(A.p)}</b></div><div><small>${d==='buy'?'지난 10년':'집값 10년'}</small>${spark(L,L[20]>=L[0]?'#d9483b':'#3b74d9')}</div><div><small>${d==='wolse'?'월세':d==='buy'?'세를 놓으면':'나갈 때'}</small><b>${d==='wolse'?`−${won(monthly(id,A.v))}/월`:d==='buy'?`+${won(rentOf(id,A.v))}/월`:'보증금을 돌려받아요'}</b></div><div><small>출퇴근</small><b>${r?`한 달 ${r}번 덜 움직여요`:'가까워요'}</b></div></div>${d==='jeonse'?`<p class="wg-hint">${register(seed(),id,y,T().st.law)}</p>`:''}${B.l<A.p*.3&&d!=='wolse'?'<p class="small">은행은 월급으로 갚을 수 있는 만큼만 빌려줘요.</p>':''}`,`<div class="t4-stack"><button class="btn primary full" data-action="mkSign" data-i="0" ${have()<A.need?'disabled':''}>${won(A.need)} 내고 계약한다</button>${B.l>=300?`<button class="btn outline full" data-action="mkSign" data-i="1" ${have()<B.need?'disabled':''}>내 돈 ${won(B.need)} + 대출 ${won(B.l)} (매달 ${won(B.out)})</button>`:''}${quiet('mkGo','지도로','data-k="estate"')}</div>`)}
function sign(i){const [id,d]=ui.mkH||[],w=W();if(!id||mineOf(id))return;const X=terms(id,d,i===1);if(have()<X.need||i===1&&X.l<300)return;ui.mkH=null;pay(X.need);w.homes.push({id,d,p:X.p,l:X.l,y:Math.floor(year()*100)/100,m:T().m,...(d==='jeonse'&&rotten(seed(),id,year())?{bad:1}:{}),...(d==='wolse'?{r:monthly(id,X.v)}:{})});const move=d!=='buy'||!w.live;if(move)into(id);const c=change({stress:X.l?3:-6,heart:move?1:0});note(`${nameOf(id)} 계약한 날`);save();
 modal(nameOf(id),`${J('verdict')}${view(id)}${quote(d==='buy'?'중개사가 도장 찍을 자리를 연필로 표시해 줬습니다. 열한 군데였습니다. 마지막 도장은 조금 삐뚤어졌습니다.':d==='jeonse'?'집주인이 손을 내밀었습니다. 내 돈 전부가 그 손으로 건너갔습니다. 2년 뒤에 돌려받는답니다.':'열쇠와 함께 규칙 다섯 줄을 받았습니다. 못은 두 개까지만 박을 수 있답니다.')}${FX(c)}<p class="small">${move?livingLine():'세를 놓았어요. 들어가 살려면 내 집에서 바꿀 수 있어요.'}</p>`,btn('mkGo','지도로 ▶','data-k="estate"'))}
/* one lives in one place: a rented one is given back on the way out */
function into(id){const w=W(),old=w.live&&mineOf(w.live);w.live=id;w.quarters=0;if(old&&old.id!==id&&old.d!=='buy')giveBack(old);settle()}
function giveBack(h){const w=W(),lost=h.bad?Math.round(h.p*.55):0;w.homes=w.homes.filter(x=>x!==h);pay(-(h.p-lost-h.l));if(S.cash<0)Ci().owe();if(lost){w.lost=lost;root.VerdictDestiny.state().q.push(['c','mkrot',h.id,lost])}return lost}
function mine(id){const h=mineOf(id),w=W();if(!h)return lands();const v=est(id),liv=w.live===id;modal(nameOf(id),`${view(id)}<div class="mk-facts"><div><small>계약</small><b>${DEAL[h.d]} · ${Math.floor(h.y)}년</b></div><div><small>${h.d==='buy'?'산 값':'보증금'}</small><b>${won(h.p)}</b></div><div><small>남은 대출</small><b>${won(h.l)}</b></div><div><small>${h.d==='buy'?'지금 팔면 손에':h.d==='wolse'?'월세':'매달 이자'}</small><b>${won(h.d==='buy'?netSale(v,h.p,h.l):h.d==='wolse'?h.r:payOf(h))}</b></div></div><p class="small">${liv?livingLine():h.d==='buy'?`세를 놓아서 매달 ${won(rentOf(id,v))} 들어와요.`:''}</p>`,`<div class="t4-stack">${!liv?btn('mkLive','여기로 이사한다 ▶',`data-k="${id}"`):''}<button class="btn outline full" data-action="mkLeave" data-k="${id}">${h.d==='buy'?'판다':'방을 뺀다'}</button>${quiet('mkGo','지도로','data-k="estate"')}</div>`)}
function live(id){if(!mineOf(id))return;into(id);const d=change({stress:-6});note(`${nameOf(id)}${jo(nameOf(id),'으로')==='으로'?((nameOf(id).charCodeAt(nameOf(id).length-1)-44032)%28?'으로':'로'):''} 이사한 날`);save();modal(nameOf(id),`${J('order')}${view(id)}${quote('첫날 밤, 상자를 뜯지 않고 바닥에서 잤습니다. 냉장고 소리가 낯설었습니다. 일주일이면 안 들린답니다.')}${FX(d)}<p class="small">${livingLine()}</p>`,btn('mkGo','지도로 ▶','data-k="estate"'))}
function leave(id){const h=mineOf(id),w=W();if(!h)return;let t;if(h.d==='buy'){const v=est(id),g=netSale(v,h.p,h.l);w.homes=w.homes.filter(x=>x!==h);pay(-g);if(S.cash<0)Ci().owe();t=`<p class="cr-result">${won(h.p)}에 사서 ${won(v)}에 팔았습니다.</p><p class="small">세금${h.l?'과 대출':''}을 빼고 ${won(g)}이 ${g<0?'모자랐어요':'들어왔어요'}.</p>`}else{const lost=giveBack(h);t=lost?quote('집주인 전화기가 꺼져 있습니다.'):`<p class="cr-result">보증금 ${won(h.p)}을 돌려받았습니다.</p>${h.l?`<p class="small">대출 ${won(h.l)}을 갚았어요.</p>`:''}`}settle();save();modal(nameOf(id),`${J('order')}${t}<p class="small">${livingLine()}</p>`,btn(root.VerdictDestiny.pending()?'dsNext':'mkGo',root.VerdictDestiny.pending()?'계속 ▶':'지도로 ▶','data-k="estate"'))}
/* ---- bottles, and who they are for */
const bottleOf=d=>pic(d[2]==='whisky'?'whisky':'bottle',d[4]);
function bar(){const y=year(),w=W();modal('술 가게',`${J('echo')}<p class="small mk-tip">혼자 마시려고 사는 술이 아니에요. 누구와 따느냐에 따라 값을 해요. 와인은 묵힐수록 좋아져요.</p><div class="mk-list">${DRINKS.map(d=>{const c=price('wine',d[3],y),n=w.wine.filter(b=>b[0]===d[0]).length;return `<div class="mk-row">${bottleOf(d)}<div><b>${d[1]}</b><small>${won(c)}${n?` · ${n}병 있어요`:''}</small></div><span><button type="button" data-action="mkBottle" data-k="${d[0]}" ${have()<c||w.wine.length>=30?'disabled':''}>산다</button></span></div>`}).join('')}</div>${purse()}`,`<div class="t4-stack"><button class="btn primary full" data-action="mkTable" ${w.wine.length?'':'disabled'}>술자리를 만든다 ▶</button>${quiet('mkStreet','거리로')}</div>`)}
function bottle(id){const x=drink(id),c=x&&price('wine',x[3],year()),w=W();if(!x||have()<c||w.wine.length>=30)return;pay(c);w.wine.push([id,Math.floor(year()*100)/100]);save();toast(`${x[1]}${jo(x[1],'을')} 챙겨 뒀어요`);bar()}
/* who sits across: friends by how long it has been, and somebody above */
const guests=()=>{const k=T().k;return k?Object.keys(k.met).filter(x=>!k.gone[x]).sort((a,b)=>(k.last[a]??0)-(k.last[b]??0)).slice(0,4):[]};
function table(){const t=T(),P=Ci().PEOPLE,l=!S.couple&&Lv()?.card(),no=t.ap<1;modal('누구와 마실까요?',`${J('echo')}<div class="qk-opts">${l?`<button class="qk-opt" data-action="lvWine" ${no?'disabled':''}><img class="avatar" src="./art/people/${l.img}.webp" alt=""><span><span>${esc(l.name)}</span><b>${l.wed?'부부':'만나는 사람'}</b></span></button>`:''}${guests().map((id,i)=>`<button class="qk-opt" style="--i:${i+1}" data-action="mkPour" data-k="${id}" ${no?'disabled':''}><img class="avatar" src="./art/people/${P[id][2]}.webp" alt=""><span><span>${esc(P[id][0])}</span><b>${esc(P[id][1])}</b></span></button>`).join('')}<button class="qk-opt" style="--i:6" data-action="mkPour" data-k="boss" ${no||root.VerdictDestiny.out?.()?'disabled':''}><img class="avatar" src="./art/people/j-m1.webp" alt=""><span><span>윗자리</span><b>인사에 말을 보태는 부장판사</b></span></button></div>${no?'<p class="small">이번 달은 남은 날이 없어요.</p>':''}`,quiet('mkGo','술 가게로','data-k="bar"'))}
function pour(who){if(who!=='boss'&&!Ci().PEOPLE[who])return;ui.mkWho=who;const w=W(),ids=[...new Set(w.wine.map(b=>b[0]))].sort((a,b)=>drink(a)[3]-drink(b)[3]),boss=who==='boss',n=boss?'윗자리':Ci().PEOPLE[who][0];modal(`${n}${jo(n,'과')} 마실 술`,`${J('witness')}<div class="qk-opts">${ids.map((id,i)=>opt('mkOpen',i,drink(id)[1],boss&&drink(id)[3]>MANNERS?'선물로 줄 수 있는 값을 넘어요. 알려지면 곤란해요':`${w.wine.filter(b=>b[0]===id).length}병`,false,`data-k="${id}"`)).join('')}</div>${boss?'<p class="small">비싼 술일수록 오래 기억하지만, 그만큼 뒤가 남아요.</p>':''}`,quiet('mkTable','다른 사람과'))}
const SIP={soju:['소주잔이 두 바퀴 돌자 다들 본론부터 말했습니다. 내일 아침에는 아무도 기억 못 하기로 했습니다.'],wine:['코르크가 반쯤 부서졌습니다. 거름망으로 걸러 마셨습니다. 그 얘기로 한 시간을 웃었습니다.'],champ:['뚜껑이 천장을 때렸습니다. 아래층에서 전화가 왔습니다. 불러서 같이 마셨습니다.'],whisky:['얼음 녹는 소리만 났습니다. 세 모금째에 {N|이} 처음으로 자기 얘기를 했습니다.']};
function uncork(id){const w=W(),who=ui.mkWho,t=T(),d=drink(id),i=w.wine.findIndex(b=>b[0]===id);if(!d||i<0||!who||t.ap<1)return;ui.mkWho=null;const y0=w.wine[i][1],y=year();w.wine.splice(i,1);Mo().spend(1,'meet');
 if(who==='boss'){const up=bossUp(d);w.toast=[y,Math.min(10,Math.max(up,w.toast&&y-w.toast[0]<3?w.toast[1]+1:0))];const bad=d[3]>MANNERS,D=root.VerdictDestiny;if(bad)D.plant(D.state(),'glass',D.yr());const c=change({stress:bad?7:2,fame:1});save();return modal('윗자리',`${J('echo')}<div class="mk-show">${bottleOf(d)}</div>${quote(bad?'부장판사가 병을 돌려 이름표를 읽었습니다. “이런 걸 다.” 병은 비었고, 빈 병은 그 방 책장에 남았습니다. 누가 가져왔는지 묻는 사람마다 내 이름을 듣게 됐습니다.':'“요즘 젊은 판사들은 이런 거 안 마시지 않나?” 부장판사가 잔을 비우고 내 이름을 두 번 불렀습니다.')}${FX(c)}<p class="small">3년 동안 인사 때 말을 보태 줄 거예요.${bad?' 대신 묻어 둔 일이 하나 생겼어요.':''}</p>`,btn('hubGo','집무실로 ▶'))}
 const P=Ci().PEOPLE[who],k=t.k,m=TASTE[P[3]]===d[2],up=drinkUp(d,y-y0,m);Ci().bump(k,who,up,t.m);const c=change({stress:-9,heart:1}),chance=d[3]>=100?.6:d[3]>=20?.4:.12,tip=t.m-(k.leadAt??-9)>=3&&hash(seed(),'sip',t.m,who)<chance?Ci().leadFor(k,[who],hash(seed(),'sl',t.m)):null;if(tip){k.leadAt=t.m;root.VerdictDestiny.state().q.push(['c','tip',tip])}note(`${P[0]}${jo(P[0],'과')} ${d[1]} 딴 날`);save();
 modal(P[0],`${J('order')}<div class="mk-show">${bottleOf(d)}</div>${quote(Ci().fill(SIP[d[2]][0],P[0]))}${FX(c)}<p class="ca-up">${m?`${esc(P[0])}${jo(P[0],'이')} 제일 좋아하는 술이었어요`:`${esc(P[0])}${jo(P[0],'과')} 가까워졌어요`}</p>`,tip?btn('dsNext','한 잔 더, 목소리가 낮아집니다 ▶'):btn('hubGo','집무실로 ▶'))}
/* ---- everything there is */
function net(){const w=W(),y=year(),k=T().k||{};let n=have()-(k.debt||0);for(const o of w.own){const g=goods(o[0]);if(g)n+=resale(g,o[1],y)}for(const b of w.wine)n+=drinkWorth(drink(b[0]),b[1],y)*.6;for(const id in w.co)n+=held(id);for(const h of w.homes)n+=(h.d==='buy'?est(h.id):h.p)-h.l;return Math.round(n)}
/* the month passes (called from circle.js before the bills are counted) */
function month(m){const w=W(),y=year(m),t=T(),D=root.VerdictDestiny,out_=D.out?.(),push=(...q)=>D.state().q.push(['c',...q]);let c=0,rent=0;
 if(w.on.car)c-=carCost(goods(w.on.car),y);
 for(const h of w.homes){const v=est(h.id,y);if(h.d==='buy'){if(w.live!==h.id||w.quarters)c+=rentOf(h.id,v);if(h.l>0){const p=Math.min(h.l,Math.max(1,Math.round(h.l/360)));c-=p+Math.round(h.l*INT);h.l-=p}}else{c-=Math.round(h.l*INT);if(h.d==='wolse'){if(m>h.m&&(m-h.m)%24===0)h.r=Math.round(h.r*1.05);rent+=h.r}else if(h.bad&&m-h.m>=24){if(w.live===h.id)w.live=null;giveBack(h);settle()}}}
 S.cash+=c-rent;w.flow=c;w.rent=rent;
 if(!t.k.house&&(t.f.married||t.k.child))t.st.stress=cap(t.st.stress+2,0,100);if(w.quarters)t.st.stress=cap(t.st.stress+1,0,100);
 if(!out_&&m>0&&m%36===35&&(D.state().rank||0)<4){w.pn=(w.pn||0)+1;push('mkmove',posting(seed(),w.pn,w.court))}else if((D.state().rank||0)>=4&&w.court!=='seoul')w.court='seoul';
 for(const id in w.co){const h=w.co[id],v=h.u*worth(id,y,seed());if(v<=0&&!h.x){h.x=1;push('mkbust',id)}else if(v>=h.a*10&&!h.t){h.t=1;push('mkten',id)}}
 for(const g of w.give)if(!g[3]&&m-g[1]>=GIVE.find(x=>x[0]===g[0])[4]){g[3]=1;push('mkback',g[0]);break}
 if(!out_&&m%17===11&&(w.bags||0)<3&&hash(seed(),'br',m)<.3){push('mkbribe',(w.bags||0)%2?'dom':'w30',w.bags||0);w.bags=(w.bags||0)+1}
 if(t.k.debt>4000&&w.homes.length&&!w.force){w.force=1;push('mkforce',w.homes.slice().sort((a,b)=>worthOf(b)-worthOf(a))[0].id)}}
const worthOf=h=>(h.d==='buy'?est(h.id)*.88:h.p)-h.l;
const TITLE={mkbust:q=>firm(q[2])[1],mkten:q=>firm(q[2])[1],mkback:()=>'몇 해 뒤',mkforce:()=>'급하게 내놓은 집',mkmove:()=>'인사 발령',mkrot:()=>'꺼진 전화기',mkbribe:()=>'문 앞의 종이 가방'},SUB={mkbust:'투자',mkten:'투자',mkback:'나눔',mkforce:'빚',mkmove:'2월',mkrot:'전세',mkbribe:'누가 두고 갔어요'};
const top=k=>{const q=root.VerdictDestiny.state().q[0];return q?.[1]===k?q:null};
function show(q){const [,k,id]=q,d=root.VerdictDestiny.state(),w=W();let fx,b;
 if(k==='mkmove'){const A=AREA[id],h=w.live&&mineOf(w.live),r=h?road(far(w.live.split('-')[0],id),!!w.on.car):0;return modal('인사 발령',`${J('witness')}<div class="wg-top"><b>${A[0]}</b><span>다음 달부터 3년</span></div><p class="fi-lead">${r?`발령장에 ${A[0]}${jo(A[0],'이')} 적혀 있습니다. 지금 집에서는 ${r>=4?'비행기나 첫차를 타야 하는':r>=3?'왕복 다섯 시간':'왕복 세 시간'} 거리입니다.`:`발령장에 ${A[0]}${jo(A[0],'이')} 적혀 있습니다. 짐이 상자 네 개로 끝났습니다.`}</p><div class="qk-opts">${h?opt('mkQuarters',0,'지금 집에서 다닌다',r?`한 달에 ${r}번 덜 움직여요`:'가까워요'):opt('mkQuarters',0,'법원 앞에 방을 얻는다','다섯 평이에요')}${r?opt('mkQuarters',1,'관사에 들어간다',`가깝지만 다섯 평이에요${T().f.married?'. 주말부부가 돼요':''}`):''}</div>`,'<p class="se-note">부동산에서 새 집을 구할 수도 있어요</p>')}
 if(k==='mkbribe'){const x=drink(id);return modal('문 앞의 종이 가방',`${J('witness')}<div class="mk-show">${bottleOf(x)}</div><p class="fi-lead">${esc([`집에 오니 문고리에 종이 가방이 걸려 있습니다. ${x[1]}. 쪽지에는 “다음 주 화요일, 잘 부탁드립니다.” 다음 주 화요일은 선고 날입니다.`,`경비실에서 물건을 맡아 뒀답니다. ${x[1]}. 보낸 사람 칸에 ‘제자 올림’이라고 적혀 있습니다. 제자를 둔 적이 없습니다.`,`차 뒷좌석에 못 보던 가방이 있습니다. ${x[1]}. 문은 잠겨 있었습니다. 영수증에 이번 달 내 사건 번호가 적혀 있습니다.`][q[3]||0])}</p><div class="qk-opts">${opt('mkBribe',0,'적힌 번호로 돌려보내고 신고서를 쓴다')}${opt('mkBribe',1,'일단 진열장에 넣는다')}${opt('mkBribe',2,'배석판사들 앞에서 뜯어 본다')}</div>`,'<span hidden></span>')}
 d.q.shift();
 if(k==='mkbust'){delete w.co[id];fx=change({stress:12,insight:1});b=quote(`${firm(id)[1]} 사무실에 갔습니다. 문에 종이가 붙어 있고 화분만 남아 있었습니다. 화분을 들고 왔습니다. 내가 가진 전부입니다.`)}
 else if(k==='mkten'){fx=change({stress:-10});b=quote(firm(id)[5]?'은행 직원이 숫자를 돌려 보여 줬습니다. 넣은 돈의 열 배입니다. 아직 팔지 않았습니다.':'대표가 전화했습니다. “처음에 믿어 주신 열두 분께만 전화드리는 거예요.” 넣은 돈이 열 배가 됐습니다. 아직 팔지 않았습니다.')+'<p class="small">투자 모임에서 언제든 팔 수 있어요.</p>'}
 else if(k==='mkback'){fx=change({heart:4,stress:-10});b=quote(GIVE.find(g=>g[0]===id)[5]);note(`${GIVE.find(g=>g[0]===id)[1]}, 몇 해 뒤`)}
 else if(k==='mkrot'){fx=change({stress:20,law:3});b=quote(`${nameOf(id)} 집주인 전화가 꺼져 있습니다. 같은 건물 열아홉 집이 다 같은 번호를 누르고 있었습니다. 법원에 갔습니다. 이번에는 원고석입니다.`)+`<p class="cr-result">보증금 가운데 ${won(q[3])}을 못 받았습니다.</p>`;note('원고석에 앉은 날')}
 else{const h=mineOf(id);w.force=0;if(h){if(h.d==='buy'){const v=Math.round(est(id)*.88);S.cash+=netSale(v,h.p,h.l);w.homes=w.homes.filter(x=>x!==h)}else giveBack(h);const c=T().k,p=Math.min(c.debt,Math.max(0,S.cash));c.debt-=p;S.cash-=p;Ci().owe();settle()}fx=change({stress:8});b=quote('빚 때문에 급하게 내놨습니다. 보러 온 사람이 벽을 두드려 보더니 말했습니다. “급하시죠?” 이삿짐은 처음보다 상자가 많았습니다.')}
 save();modal(TITLE[k](q),`${J(k==='mkbust'||k==='mkrot'?'flip':k==='mkforce'?'exclude':'echo')}${b}${FX(fx)}`,go())}
function moved(i){const q=top('mkmove'),w=W();if(!q)return;root.VerdictDestiny.state().q.shift();w.court=q[2];w.quarters=i===1?1:0;settle();const A=AREA[w.court][0],d=change({stress:i?4:3});note(`${A}${(A.charCodeAt(A.length-1)-44032)%28&&(A.charCodeAt(A.length-1)-44032)%28!==8?'으로':'로'} 발령 난 날`);save();modal(`${A} 법원`,`${J('order')}${quote(i?'관사 502호. 전에 살던 판사가 냉장고에 쪽지를 붙여 놓았습니다. ‘보일러는 두 번 눌러야 켜집니다. 힘내세요.’':'첫날, 구내식당 아주머니가 물었습니다. “새로 오셨어요? 여기는 수요일이 맛있어요.”')}<p class="small">${livingLine()}</p>${FX(d)}`,go())}
function bribed(i){const q=top('mkbribe'),w=W(),D=root.VerdictDestiny;if(!q)return;D.state().q.shift();let d;if(i===2)d=change({insight:3,stress:2,fame:2});else if(i){w.wine.push([q[2],Math.floor(year()*100)/100]);D.plant(D.state(),'glass',D.yr());d=change({stress:8})}else d=change({law:3,stress:-3,fame:1});save();modal('문 앞의 종이 가방',`${J('echo')}${quote(i===2?'상자 바닥에 명함이 한 장 더 있었습니다. 셋이 사진을 찍고 그대로 감사실에 넘겼습니다. 막내 배석이 아쉬운 얼굴로 병을 한 번 더 봤습니다.':i?'병은 진열장 맨 뒤에 넣었습니다. 화요일이 왔고, 방청석 셋째 줄에서 누가 고개를 숙였습니다. 나는 기록만 봤습니다.':'신고서 양식은 두 장이었습니다. 받은 물건 칸에 술 이름을 적는데 손이 조금 아까웠습니다. 그게 다였습니다.')}${FX(d)}`,go())}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,k=el?.dataset.k,i=+(el?.dataset.i??0);if(el?.disabled||!/^mk/.test(a||'')||!T()||S.ended)return before(e);
 const f={mkStreet:street,mkGo:()=>({shop:()=>pre()?small():shop('bag'),car:()=>shop('car'),days:()=>days(),estate:()=>lands(),bar,firm:firms,give})[k]?.(),mkTab:()=>k==='gift'?small():shop(k),mkCar:()=>{ui.mkCar=k;shop('car')},mkBuy:()=>buy(k),mkSell:()=>sell(k),mkWear:()=>{wear(k);save();glass()},mkCase:glass,mkGrp:()=>days(k),mkDay:()=>day(k),mkGive:()=>giveHow(k),mkGiven:()=>given(i),mkFirm:()=>firmOpen(k),mkPut:()=>put(i),mkOut:out,
  mkArea:()=>lands(k),mkHome:()=>home(k,el.dataset.d),mkSign:()=>sign(i),mkMine:()=>mine(k),mkLive:()=>live(k),mkLeave:()=>leave(k),mkQuarters:()=>moved(i),mkBottle:()=>bottle(k),mkTable:table,mkPour:()=>pour(k),mkOpen:()=>uncork(k),mkBribe:()=>bribed(i),
  mkWine:()=>{const w=W(),j=w.wine.findIndex(b=>b[0]===k);if(j<0)return;const v=round(drinkWorth(drink(k),w.wine[j][1],year())*.6);pay(-v);w.wine.splice(j,1);save();toast(`${won(v)}에 팔았어요`);glass()},
  mkGift:()=>{const g=goods(k),c=price(g[1],g[3],year());if(have()<c)return;pay(c);Lv().gift(g[1],c,g[2],pic(g[5],g[6]),g[8])},
  mkSmall:()=>{const g=Lv().GIFTS[i],c=price('gift',g[2],year());if(have()<c)return;pay(c);Lv().gift(g[0],c,g[1],'')}}[a];if(f){e.preventDefault();f();return}return before(e)};
root.VerdictMarket={...api,living,street,month,show,title:q=>TITLE[q[1]](q),sub:q=>SUB[q[1]],net,won,pic,bottleOf,year,have,pay,state:()=>S.turn?.w||null,lands,commute,hasHome:()=>!!S.turn?.w?.homes?.length,homeName:()=>{const w=S.turn?.w;return w?.live?nameOf(w.live):w?.quarters?'관사 5층':''},rentNow:()=>-(S.turn?.w?.rent||0),
 charmNow:taste=>charm(S.turn?.w?.on,taste)+[0,1,3,4][S.turn?.k?.house||0],flashNow:()=>flash(S.turn?.w?.on,S.salary||340),homes:()=>(S.turn?.w?.homes||[]).filter(h=>h.d==='buy').length,toast:()=>{const t=S.turn?.w?.toast;return t&&year()-t[0]<3?t[1]:0},away:()=>!!S.turn?.w?.quarters,flow:()=>S.turn?.w?.flow||0};
})(typeof window!=='undefined'?window:globalThis);
