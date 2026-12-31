/* v17 where one is born (planner, 2026-12-30: "부모님이 무조건 분식집이 아니라던지 서초동 좋은 학군에서 태어날수도있고 경남 통영에도 태어날수도있고 … 부모님이 갑자기 사업에 성공한다던지, 망한다던지, 이사를 간다던지").
 *  HOME  fourteen houses: a town on the map, what the mother's place sells, what the father drives, how full the table is (tier 0·1·2), how good the schools are (sd 0·1·2·3).
 *        The start is different, the end is not decided by it: "고3때 정해지는게 아니고 결국 40년 인생을 진행하면서 순간의 선택에 따라 흐르면 좋겠다는 거지".
 *  h()   the story was written in one house (a snack bar, a taxi). Where a family scene says 분식집 · 떡볶이 · 택시, this house says its own word, with the right particle.
 *        A 분식집 that is not ours is written 분\u2060식집 (떡\u2060볶이, 택\u2060시) and stays as it is. Modules of the family pass their pages through it.
 *  LUCK  what happens to a house in forty years: it does well, it goes under, it moves. The choice is mine, how it turns out is not only mine.
 * Pure rules first (tests/birth.test.cjs). Saved in S.turn.ho = {id, tier, mv:[town now], done:[], at, g:[[month, what]]}. A save without it was born in the snack bar. */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
/* id: [town, area of the map, tier, sd, weight, shop, food, car, driver, one line about the town, one line about the house, rural] */
const HOME={
 snack:['서울 구로동','seoul',1,1,10,'분식집','떡볶이','택시','택시 기사','공장 담장을 따라 학교에 갑니다.','엄마는 분식집을 하고 아빠는 택시를 몹니다.'],
 gukbap:['대전 중앙동','chungnam',1,1,7,'국밥집','국밥','화물트럭','화물 기사','기차가 지나갈 때마다 창문이 떨립니다.','엄마는 역 앞에서 국밥집을 하고 아빠는 화물트럭을 몹니다.'],
 sea:['경남 통영','gyeongnam',0,0,7,'횟집','멍게비빔밥','활어차','활어차 기사','교실 창문으로 섬이 일곱 개 보입니다.','엄마는 항구에서 작은 횟집을 하고 아빠는 활어차로 서울까지 다닙니다.',1],
 bread:['인천 부평','gyeonggi',1,1,7,'빵집','단팥빵','시내버스','버스 기사','지하상가에서 길을 잃으면 친구를 만납니다.','엄마는 빵집을 하고 아빠는 시내버스를 몹니다.'],
 side:['서울 면목동','seoul',0,1,8,'반찬 가게','장조림','택배차','택배 기사','언덕 끝에 학교가 있어 다들 다리가 튼튼합니다.','엄마는 시장에서 반찬 가게를 하고 아빠는 택배차를 몹니다.'],
 hair:['대구 대명동','gyeongbuk',0,1,6,'미용실','비빔국수','택시','택시 기사','여름이면 아스팔트에서 김이 납니다.','엄마는 손님 셋이면 꽉 차는 미용실을 하고 아빠는 택시를 몹니다.'],
 wash:['서울 목동','seoul',1,3,6,'세탁소','누룽지','승합차','학원차 기사','밤 열 시에 학원 버스가 줄을 섭니다.','엄마는 아파트 상가에서 세탁소를 하고 아빠는 학원 승합차를 몹니다.'],
 chick:['경기 분당','gyeonggi',1,2,6,'치킨집','닭강정','통근버스','통근버스 기사','집에서 학교까지 신호등이 하나도 없습니다.','엄마는 치킨집을 하고 아빠는 회사 통근버스를 몹니다.'],
 farm:['경북 청송','gyeongbuk',0,0,6,'사과 가게','사과잼','트럭','사과 농사꾼','한 반에 열한 명입니다. 유치원 때부터 같은 반입니다.','엄마는 국도 옆에서 사과 가게를 하고 아빠는 트럭에 사과를 싣고 다닙니다.',1],
 book:['전북 전주','jeonbuk',0,1,5,'헌책방','유자차','택시','택시 기사','비가 오면 기와에서 흙냄새가 납니다.','엄마는 헌책방을 하고 아빠는 택시를 몹니다.'],
 mine:['강원 태백','gangwon',0,0,4,'국숫집','메밀국수','트럭','석탄 트럭 기사','문을 닫은 탄광 옆에 학교가 있습니다.','엄마는 국숫집을 하고 아빠는 트럭을 몹니다.',1],
 drug:['서울 서초동','seoul',2,3,8,'약국','쌍화탕','승용차','건설회사 부장','법원이 학교에서 걸어서 십 분입니다.','엄마는 법원 앞 약국의 약사이고 아빠는 건설회사에 다닙니다.'],
 cram:['서울 대치동','seoul',2,3,6,'학원','샌드위치','승용차','대학교 직원','새벽 한 시에도 편의점에 교복이 많습니다.','엄마는 작은 영어 학원을 하고 아빠는 대학교에 다닙니다.'],
 port:['부산 해운대','gyeongnam',2,2,6,'갈빗집','갈비탕','승용차','선박 회사 과장','야간 자율학습을 하면 뱃고동이 들립니다.','엄마는 줄 서는 갈빗집을 하고 아빠는 배 부품 회사에 다닙니다.']};
const F={town:0,area:1,tier:2,sd:3,w:4,shop:5,food:6,car:7,driver:8,place:9,line:10,rural:11},IDS=Object.keys(HOME);
/* the tier is thrown as it always was (gear.js), so nobody's table changes; then a house of that kind */
const old=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};   // the die of gear.js
const tierOf=seed=>{const u=old(seed,'home');return u<.4?0:u<.83?1:2},pickHome=seed=>{const t=tierOf(seed),L=IDS.filter(k=>HOME[k][2]===t);let u=hash(seed,'born')*L.reduce((a,k)=>a+HOME[k][4],0);for(const k of L)if((u-=HOME[k][4])<0)return k;return L[0]};
/* the school year by where it is lived: where the marks begin, how much a lesson or the school teaches, what a lesson costs, which lessons there are */
const SD=[{start:-5,mul:.95,cost:.8,no:['pro'],say:'이 동네에는 전문 과외 선생님이 없어요.'},{start:-1,mul:1,cost:1,no:[]},{start:2,mul:1.04,cost:1.1,no:[]},{start:4,mul:1.07,cost:1.3,no:[]}];
const RURAL=4;   // places kept for schools like this one: the line is that much lower
/* ================= the words of a house ================= */
const jong=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172?c%28:0};
const PAIR={은:0,는:0,이:1,가:1,을:2,를:2,과:3,와:3,이라:4,라:4,이에요:5,예요:5,이었:6,였:6,이나:7,나:7},BY=[['은','는'],['이','가'],['을','를'],['과','와'],['이라','라'],['이에요','예요'],['이었','였'],['이나','나']];
const put=(word,p)=>{if(!p)return word;const j=jong(word);return word+(p==='로'||p==='으로'?j&&j!==8?'으로':'로':BY[PAIR[p]][j?0:1])};
const WORDS={'택시 기사':8,'택시':7,'떡볶이집':5,'떡볶이':6,'분식집':5};
const RE=/(택시 기사|택시|떡볶이집|떡볶이|분식집)(이에요|예요|이었|였|이라|이나|으로|라(?=[는고서면])|(?:은|는|이|가|을|를|과|와|로|나)(?![가-힣]))?/g;
const words=(text,id)=>typeof text!=='string'||!id||id==='snack'||!HOME[id]?text:text.replace(RE,(_,w,p)=>put(HOME[id][WORDS[w]],p));
/* ================= what happens to a house =================
 * id: {n title, w when it may come: h last year of school · u university · a at work, t: tiers, only: houses, s scene‖question, o: three answers [label‖kind, p how often it turns out well, good, bad] and each end = [text, {tier ±1, debt 만 원 borrowed by the parents, cash 만 원 for me at work, mv: moves to a better (1) or a cheaper (-1) place, dad·mom health, v closeness, and ability}] */
const LUCK={
 tv:{n:'방송국에서 온 전화',w:'hua',t:[0,1],s:'점심 방송에서 엄마 분식집을 찍고 싶답니다. 찍는 데 하루가 걸리고, 그날은 손님을 못 받습니다.‖엄마가 묻습니다. “우리 해 볼까?”',o:[
  ['같이 하루 종일 도울게‖care',.6,['방송이 나간 다음 날 아침, 문 앞에 서른 명이 서 있었습니다. 엄마는 앞치마를 거꾸로 입고 나갔습니다.',{tier:1,heart:3,v:5}],['두 시간을 찍었는데 방송에는 7초 나왔습니다. 엄마 손만 나왔습니다. 엄마는 그 7초를 녹화해 뒀습니다.',{heart:3,v:4}]],
  ['계약서부터 읽어 볼게‖check',.45,['‘방송 뒤 물건을 사야 한다’는 줄을 찾아 지웠습니다. 방송은 그대로 나갔고 손님이 늘었습니다.',{tier:1,law:3}],['그 줄을 지우자고 하자 방송국에서 전화가 끊겼습니다. 석 달 뒤 옆 동네 가게가 그 물건을 삼백만 원어치 떠안았습니다.',{law:3,insight:2}]],
  ['지금 손님들로 충분해‖ease',1,['엄마는 전화를 끊고 단골 이름을 하나씩 불렀습니다. 열일곱 명이었습니다.',{heart:2,mom:3}],null]]},
 bond:{n:'도장 하나만',w:'hua',t:[1,2],s:'큰아버지가 양복을 입고 왔습니다. 은행 서류에 아빠 도장 하나만 찍어 주면 된답니다. 아빠는 형제 일이라 거절을 못 하고 있습니다.‖아빠 옆에서 뭐라고 할까요?',o:[
  ['무슨 서류인지 읽어 볼래요‖check',.85,['‘연대 보증’이라는 네 글자를 소리 내어 읽었습니다. 큰아버지가 서류를 도로 넣었습니다. 명절에 조금 서먹했습니다.',{law:5,v:3}],['읽는 사이에 아빠가 도장을 찍었습니다. 2년 뒤 큰아버지 대신 은행이 우리 집에 전화했습니다.',{tier:-1,debt:180,stress:8}]],
  ['아빠가 정하세요‖ease',.4,['아빠는 밤새 생각하고 도장을 서랍에 넣었습니다. 큰아버지 회사는 그해 문을 닫았습니다.',{dad:-2,insight:2}],['도장을 찍은 지 열한 달 만에 가게에 노란 딱지가 붙었습니다. 엄마는 딱지가 안 붙은 냄비로 저녁을 했습니다.',{tier:-1,debt:260,dad:-4,mom:-4,stress:10}]],
  ['돈으로 조금 도와드려요‖care',.7,['봉투를 받은 큰아버지가 문밖에서 한참 서 있었습니다. 3년 뒤 그 돈에 귤 한 상자를 얹어 갚았습니다.',{heart:5,v:3}],['봉투는 돌아오지 않았습니다. 그래도 집은 그대로 있습니다.',{debt:60,heart:3}]]]},
 rent:{n:'건물이 팔렸다',w:'hua',t:[0,1],s:'새 건물 주인이 다음 달까지 가게를 비우랍니다. 엄마는 이 자리에서 9년을 일했습니다.‖우리 집은 어떻게 할까요?',o:[
  ['법으로 얼마나 버틸 수 있는지 찾는다‖rule',.6,['도서관에서 찾은 법 한 줄로 1년을 더 벌었습니다. 그사이 엄마는 더 좋은 자리를 구했습니다.',{law:6,tier:1}],['1년을 버텼지만 간판 불을 끈 채였습니다. 새 자리는 버스 종점 옆입니다.',{law:5,mv:-1,stress:5}]],
  ['손님 많은 동네로 옮긴다‖bold',.45,['새 동네에서는 점심에 줄이 섰습니다. 이삿짐을 풀기도 전에 의자를 더 샀습니다.',{tier:1,mv:1,debt:120}],['새 동네 사람들은 배달을 시켰습니다. 엄마는 여섯 달 만에 권리금을 포기했습니다.',{tier:-1,mv:1,debt:240,mom:-4}]],
  ['주인을 찾아가 사정을 말한다‖frank',.5,['주인 할아버지는 엄마 떡볶이를 먹고 자란 사람이었습니다. 월세가 만 원 내렸습니다.',{heart:5,v:3}],['문을 열어 준 건 주인이 아니라 관리 회사 직원이었습니다. 직원도 미안해했습니다. 옆 골목으로 옮겼습니다.',{mv:-1,heart:2,stress:4}]]]},
 branch:{n:'2호점',w:'ua',t:[1,2],s:'단골 하나가 돈을 대겠다며 2호점을 내자고 합니다. 엄마는 계산기를 세 번 두드렸습니다.‖엄마에게 뭐라고 할까요?',o:[
  ['해 보자, 엄마‖bold',.42,['2호점이 1호점보다 잘됐습니다. 엄마는 이제 앞치마 대신 장부를 들고 다닙니다.',{tier:1,mom:-2,fame:2}],['두 가게를 오가던 엄마가 계단에서 넘어졌습니다. 2호점은 아홉 달 만에 문을 닫았습니다.',{tier:-1,debt:220,mom:-7}]],
  ['그 단골이 누군지 알아볼게‖check',.75,['같은 말로 세 집에서 돈을 받은 사람이었습니다. 엄마는 그날 처음으로 단골에게 밥값을 받았습니다.',{insight:5,v:4}],['아무 문제 없는 사람이었습니다. 그 사람은 옆 가게와 손을 잡았고, 그 집은 지금 여섯 곳입니다.',{insight:3,stress:3}]],
  ['하나만 오래 하자‖goal',1,['엄마는 계산기를 서랍에 넣었습니다. 10년 뒤에도 그 자리에 불이 켜져 있습니다.',{mom:4,heart:2}],null]]},
 land:{n:'고향 땅에 난 길',w:'ua',t:[0,1],s:'할아버지가 남긴 산비탈 옆으로 큰길이 난답니다. 부동산에서 매일 전화가 옵니다. 아빠는 팔고 싶고 엄마는 기다리자고 합니다.‖나는 누구 편을 들까요?',o:[
  ['지금 파는 게 좋겠어요‖gain',.8,['땅값으로 빚을 다 갚고 아빠 차를 바꿨습니다. 반년 뒤 길이 취소됐다는 뉴스가 나왔습니다.',{tier:1,dad:4}],['판 다음 달에 역이 들어온다는 발표가 났습니다. 아빠는 그 뉴스가 나오면 채널을 돌립니다.',{debt:-120,stress:4}]],
  ['조금 더 기다려 봐요‖hide',.38,['3년 뒤 그 산비탈은 우리 집에서 제일 비싼 것이 됐습니다. 엄마는 그 얘기를 아무에게도 안 합니다.',{tier:1,insight:3}],['길은 다른 쪽으로 났습니다. 산비탈에는 고사리가 잘 자랍니다. 봄마다 엄마가 꺾어 옵니다.',{heart:2}]],
  ['지도랑 서류를 떼어 볼게요‖check',.7,['땅의 3분의 1은 큰집 이름이었습니다. 미리 나눠 정리한 덕에 싸우지 않고 팔았습니다.',{tier:1,law:5}],['서류를 떼 보니 할아버지가 오래전에 판 땅이었습니다. 부동산 전화는 그날로 끊겼습니다.',{law:4,insight:3}]]]},
 partner:{n:'아빠의 동업자',w:'hua',t:[0,1,2],s:'아빠와 같이 일하던 친구가 회사를 차리자고 합니다. 차 다섯 대로 시작하면 3년이면 자리를 잡는답니다. 아빠 눈이 오랜만에 반짝입니다.‖아빠에게 뭐라고 할까요?',o:[
  ['아빠를 믿어요‖care',.45,['차 다섯 대가 열두 대가 됐습니다. 명함에 아빠 이름과 ‘공동 대표’가 찍혔습니다.',{tier:1,dad:-2,v:5}],['친구가 회사 통장을 들고 사라졌습니다. 아빠는 석 달 동안 그 친구 욕을 한마디도 안 했습니다.',{tier:-1,debt:280,dad:-8}]],
  ['통장은 두 사람 이름으로 하세요‖rule',.68,['친구는 서운해했지만 도장을 두 개 만들었습니다. 그 도장 덕에 2년 뒤 큰 싸움을 피했습니다.',{tier:1,law:5}],['친구는 못 믿느냐며 화를 냈습니다. 동업은 없던 일이 됐고 친구와도 멀어졌습니다.',{law:3,dad:-2}]],
  ['그 돈으로 여행 가요‖ease',.9,['셋이 제주도에 갔습니다. 아빠는 바다 앞에서 “대표는 무슨” 하고 웃었습니다.',{heart:4,dad:4,mom:3,v:6}],['여행 내내 비가 왔습니다. 그래도 아빠는 사진을 백 장 찍었습니다.',{heart:3,dad:2,v:4}]]]},
 flood:{n:'허리까지 찬 물',w:'hua',t:[0,1],s:'밤새 비가 왔고 새벽에 전화가 왔습니다. 엄마 가게에 물이 허리까지 찼답니다.‖무엇부터 할까요?',o:[
  ['양동이를 들고 뛰어간다‖bold',.6,['골목 사람들이 먼저 와 있었습니다. 저녁에 다 같이 젖은 신발로 라면을 먹었습니다.',{heart:5,body:2,v:5}],['물을 다 퍼내니 냉장고가 셋 다 죽어 있었습니다. 새로 사는 데 일 년이 걸렸습니다.',{debt:150,body:2,stress:5}]],
  ['사진부터 찍어 둔다‖check',.72,['물 높이가 찍힌 사진 덕에 보상을 받았습니다. 엄마는 새 냉장고 앞에서 나를 세워 놓고 사진을 찍었습니다.',{law:4,insight:3,debt:-60}],['보험에 물난리는 빠져 있었습니다. 작은 글씨였습니다. 사진은 아직 휴대폰에 있습니다.',{debt:150,law:3}]],
  ['옆 가게들과 같이 시청에 간다‖goal',.5,['열한 집이 같이 갔습니다. 막힌 하수구 때문이었다는 걸 시청이 인정했습니다.',{law:5,fame:3}],['담당자가 세 번 바뀌었습니다. 네 번째에는 우리도 지쳤습니다.',{debt:130,law:2,stress:5}]]]},
 layoff:{n:'회사 앞 천막',w:'hua',t:[2],only:['drug','cram','port'],s:'아빠 회사가 사람을 줄인답니다. 아빠 이름도 명단에 있습니다. 돈을 받고 나갈지, 남아서 싸울지 정해야 합니다.‖아빠가 처음으로 내 생각을 묻습니다.',o:[
  ['같이 싸워요‖bold',.4,['넉 달 뒤 법원이 아빠 편을 들었습니다. 아빠는 같은 책상으로 돌아갔습니다.',{law:5,v:6}],['넉 달을 버텼지만 회사가 먼저 문을 닫았습니다. 천막은 고물상이 가져갔습니다.',{tier:-1,dad:-7,law:3}]],
  ['돈 받고 쉬세요‖care',.55,['아빠는 석 달을 쉬고 작은 회사에 들어갔습니다. 월급은 줄었는데 저녁을 집에서 먹습니다.',{dad:6,v:4}],['받은 돈으로 차린 가게가 1년을 못 갔습니다. 아빠는 정장을 한 벌만 남겼습니다.',{tier:-1,dad:-4}]],
  ['서류를 다 모아 두세요‖check',.65,['아빠가 모은 서류를 보고 회사가 조건을 바꿨습니다. 나가는 사람들이 아빠에게 밥을 샀습니다.',{law:5,insight:3}],['서류는 다 있었지만 회사에는 돈이 없었습니다. 순서대로 조금씩 받았습니다.',{tier:-1,law:4}]]]},
 rival:{n:'길 건너 큰 간판',w:'hua',t:[0,1,2],s:'엄마 가게 건너편에 전국에 있는 큰 가게가 들어왔습니다. 문을 여는 날 풍선이 이백 개 걸렸습니다.‖엄마는 어떻게 하면 좋을까요?',o:[
  ['우리만 하는 걸 하나 만들자‖goal',.5,['엄마가 석 달 만에 만든 것 하나 때문에 사람들이 길을 건너왔습니다. 풍선은 다 터졌습니다.',{tier:1,v:4}],['만들기는 했는데 건너편이 한 달 만에 똑같은 걸 팔았습니다. 이름까지 비슷했습니다.',{stress:4,insight:3}]],
  ['값을 내려서 버티자‖bold',.35,['버티니까 건너편이 먼저 나갔습니다. 엄마 손목에는 파스가 네 장 붙어 있었습니다.',{mom:-4,heart:2}],['반값으로 여덟 달을 버텼습니다. 통장이 먼저 졌습니다.',{tier:-1,debt:200,mom:-4}]],
  ['단골 이름을 더 잘 외우자‖care',.75,['이름을 부르는 가게는 골목에 하나뿐이었습니다. 손님은 줄지 않았습니다.',{heart:5}],['단골 절반은 이름을 불러도 길 건너로 갔습니다. 엄마는 그래도 손을 흔들었습니다.',{heart:3,stress:3}]]]},
 lotto:{n:'아빠 지갑의 종이',w:'hua',t:[0,1],s:'아빠 지갑에서 석 달 지난 복권이 나왔습니다. 맞춰 보니 숫자 다섯 개가 맞습니다. 백오십만 원쯤이랍니다.‖이 돈으로 무엇을 할까요?',o:[
  ['빚부터 갚아요‖rule',1,['은행에서 나온 엄마가 영수증을 두 번 접어 지갑에 넣었습니다. 다섯 정거장을 걸어서 왔습니다.',{debt:-150,heart:3}],null],
  ['고기 먹고 남은 건 엄마 줘요‖ease',1,['아빠가 고기를 구우며 여섯 번 웃었습니다. 엄마는 남은 돈으로 아빠 신발을 샀습니다.',{dad:4,mom:4,v:6}],null],
  ['가게 의자를 바꿔요‖goal',.7,['새 의자 여덟 개에 손님들이 더 오래 앉았습니다. 한 접시씩 더 시켰습니다.',{tier:1}],['의자가 예쁘다고들 했습니다. 손님 수는 같았습니다.',{heart:2}]]]},
 recipe:{n:'비법을 사겠다는 사람',w:'ua',t:[0,1],only:['snack','gukbap','sea','bread','side','chick','farm','mine'],s:'식품 회사에서 엄마 음식 만드는 법을 사고 싶답니다. 봉투에 적힌 숫자가 엄마 일 년 벌이보다 큽니다. 대신 앞으로 같은 걸 만들어 팔 수 없답니다.‖엄마가 계약서를 내밉니다.',o:[
  ['그 줄을 빼 달라고 하자‖check',.55,['회사는 이틀을 고민하고 줄을 뺐습니다. 마트에 엄마 얼굴이 그려진 봉지가 걸렸습니다.',{tier:1,law:5}],['회사는 다른 집을 찾아갔습니다. 엄마는 “우리 손맛은 여기 있네” 하고 손을 들어 보였습니다.',{law:3,heart:3}]],
  ['팔고 쉬세요‖gain',.6,['엄마는 태어나 처음으로 한 달을 쉬었습니다. 한 달 뒤에 다른 음식으로 가게를 다시 열었습니다.',{tier:1,mom:6}],['쉬는 동안 엄마가 더 늙었습니다. 마트에서 그 봉지를 보면 돌아서 갑니다.',{tier:1,mom:-5,stress:4}]],
  ['엄마 거잖아. 팔지 말자‖care',1,['엄마는 계약서로 냄비 받침을 만들었습니다. 그해 겨울, 나에게 만드는 법을 알려 줬습니다.',{heart:6,v:6}],null]]},
 gye:{n:'계주가 사라진 날',w:'hua',t:[0,1,2],s:'시장 사람 스무 명이 달마다 돈을 모으던 모임의 대표가 전화를 받지 않습니다. 이번 달은 엄마 차례였습니다.‖엄마 옆에서 무엇을 할까요?',o:[
  ['스무 명을 다 모은다‖bold',.55,['스무 명이 같이 신고하자 사흘 만에 잡혔습니다. 돈은 3분의 2가 남아 있었습니다.',{law:5,fame:3}],['신고한 날 이미 비행기를 탔답니다. 스무 명이 시장 바닥에 앉아 있었습니다.',{debt:140,mom:-3,law:3}]],
  ['엄마가 적어 둔 장부를 찾는다‖check',.7,['엄마는 7년 치를 다 적어 놓았습니다. 그 장부가 법정에서 제일 센 증거가 됐습니다.',{law:5,insight:4}],['장부는 있었지만 대표 이름으로 된 재산이 없었습니다.',{debt:140,insight:4}]],
  ['엄마 손부터 잡는다‖care',1,['엄마가 한참 울고 나서 말했습니다. “밥 먹자.” 그날 밥이 제일 맛있었습니다.',{debt:140,heart:6,v:7}],null]]},
 town:{n:'우리 동네가 없어진대',w:'ua',t:[0,1],s:'동네가 재개발된답니다. 돈을 받고 나갈 사람과 남을 사람으로 골목이 갈라졌습니다. 옆집은 벌써 이삿짐을 쌌습니다.‖우리 집은 어떻게 할까요?',o:[
  ['먼저 돈을 받고 나간다‖gain',.7,['일찍 나간 덕에 싼값에 볕 드는 집을 구했습니다. 엄마는 새 창문을 하루에 두 번 닦습니다.',{tier:1,mv:1}],['받은 돈으로는 같은 크기 집을 못 구했습니다. 버스를 두 번 갈아타는 동네로 갔습니다.',{mv:-1,stress:4}]],
  ['끝까지 남아 조건을 본다‖check',.5,['버틴 집들이 새 아파트를 받았습니다. 13층에서 옛 골목 자리가 내려다보입니다.',{tier:1,law:4}],['공사가 9년을 끌었습니다. 불 꺼진 골목에서 우리 집만 불이 켜져 있었습니다.',{mom:-4,dad:-3,stress:6}]],
  ['세 든 집들 편에 선다‖care',.45,['모임을 만들어 이사비를 두 배로 받아 냈습니다. 떠나는 날 골목에서 잔치를 했습니다.',{heart:6,law:4,fame:3}],['모임은 석 달 만에 흩어졌습니다. 그래도 몇 집은 우리 덕에 이사비를 받았다고 했습니다.',{heart:5,mv:-1}]]]},
 school:{n:'이사 가면 어때',w:'h',t:[0,1],s:'아빠가 지도를 펴 놓고 말합니다. “학원 많은 동네로 가면 어떠냐. 월세로 가면 갈 수는 있어.” 고3 봄에 전학이라니 엄마는 고개를 젓습니다.‖아빠에게 뭐라고 할까요?',o:[
  ['가요. 해 볼게요‖bold',.5,['새 학교에는 나보다 늦게까지 남는 애가 스무 명 있었습니다. 처음엔 숨이 막혔고, 두 달 뒤에는 나도 남아 있었습니다.',{sd:1,debt:200,stress:6,law:2}],['점심을 석 달 동안 혼자 먹었습니다. 학원은 많았는데 다닐 돈이 없었습니다.',{sd:1,debt:200,stress:12}]],
  ['저는 여기가 좋아요‖care',1,['아빠가 지도를 접었습니다. 접힌 자리에 우리 동네가 있었습니다. 다음 날 친구들이 내 자리를 맡아 놨습니다.',{heart:4,stress:-6}],null],
  ['주말에만 다녀올게요‖goal',.6,['토요일마다 첫차를 타고 가서 막차를 타고 왔습니다. 버스에서 외운 건 안 잊힙니다.',{debt:60,law:3,body:-1}],['네 번 다녀오고 몸살이 났습니다. 차비를 모은 봉투를 엄마에게 돌려줬습니다.',{debt:40,body:-2}]]]},
 clinic:{n:'새 이웃',w:'a',t:[1,2],s:'엄마 가게 단골이던 젊은 사람이 회사를 크게 키워 돌아왔습니다. 배고플 때 외상으로 먹은 값을 이제 갚겠다며 봉투를 내밉니다. 두툼합니다.‖엄마가 나를 봅니다. “받아도 되니?”',o:[
  ['밥값만 받자‖rule',1,['엄마는 11만 원만 빼고 돌려줬습니다. 그 사람은 가게 앞에 나무를 한 그루 심고 갔습니다.',{heart:5,law:3}],null],
  ['고마운 마음이니 받자‖gain',.8,['엄마는 그 돈으로 배고픈 학생들 외상 장부를 새로 만들었습니다.',{tier:1,heart:4}],['한 달 뒤 그 회사가 조사를 받는다는 뉴스가 나왔습니다. 봉투를 들고 경찰서에 가서 설명했습니다.',{law:4,stress:7}]],
  ['다른 아이들 밥을 사 달라고 하자‖care',1,['그 사람 회사가 골목 아이들 점심을 맡았습니다. 가게에는 매일 열두 명이 옵니다.',{heart:7,fame:4}],null]]}};
const LIDS=Object.keys(LUCK);
/* which one next. where: h·u·a, x {tier, id, done} */
const next=(seed,where,x,n)=>{const L=LIDS.filter(k=>LUCK[k].w.includes(where)&&LUCK[k].t.includes(x.tier)&&(!LUCK[k].only||LUCK[k].only.includes(x.id))&&!x.done.includes(k));return L.length?L[Math.floor(hash(seed,'lu',where,n)*L.length)]:null};
const turns=(seed,k,i)=>{const p=LUCK[k].o[i][1],good=hash(seed,'lt',k,i)<p*(p<1&&LUCK[k].o[i][2][1].tier>0?.66:1);return {good,end:good?LUCK[k].o[i][2]:LUCK[k].o[i][3]||LUCK[k].o[i][2]}};
const api={LUCK,LIDS,next,turns,HOME,F,IDS,SD,RURAL,tierOf,pickHome,words,put,hash,cap};
if(NODE){module.exports=api;return}
/* ================= the life ================= */
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,Pa=()=>root.VerdictParents,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`;
const seed=()=>T()?.pre?.hs?.seed??T()?.pre?.seed??T()?.d?.seed??1,O=()=>T()?.ho||null,id=()=>O()?.id||'snack',house=()=>HOME[id()];
/* a page of the family in the words of this house */
const h=x=>words(x,O()?.id);
/* 0·1·2: thrown at birth, moved by what happened since */
const tier=s=>O()?O().tier:tierOf(s??seed()),sd=()=>O()?.sd??1,school=()=>O()?SD[sd()]:SD[1],rural=()=>!!O()&&!!house()[F.rural]&&O().sd===HOME[id()][F.sd];
/* the first page of a life */
function born(){const s=T().pre.hs?.seed??T().pre.seed,k=pickHome(s),H=HOME[k];T().ho={id:k,tier:H[F.tier],sd:H[F.sd],mv:null,done:[],at:0,g:[]};const st=SD[H[F.sd]].start,hs=T().pre.hs;if(hs)for(const z in hs.s)hs.s[z]=cap(hs.s[z]+st,20,100);save();page()}
const POS={sea:[0,51,74],port:[0,65,68],farm:[0,64,45],mine:[0,64,32],bread:[0,31,24],chick:[0,38,29],gukbap:[0,40,46]};
const mapOf=()=>{const A=POS[id()]||root.VerdictMarket?.AREA?.[house()[F.area]],K=root.VerdictMarket?.port?.korea;return A&&K?K(`<span class="bo-pin" style="left:${A[1]}%;top:${A[2]}%"></span>`):''};
function page(){const H=house();modal(H[F.town],`${J('season')}<div class="bo-map">${mapOf()}</div><p class="fi-lead">${esc(H[F.place])}</p><p class="fi-lead">${esc(H[F.line])}</p>`,`<button class="btn primary full" data-action="${root.VerdictFirstDay?.on()?'fdGo':'hsGo'}">2004년 3월 ▶</button>`)}
/* ---- what happens */
const faces=()=>(Pa()?.faces?.()||[]).slice(0,2).map(f=>`<span class="cv-portrait"><img src="./art/people/${f[0]}.webp" alt=""></span>`).join('');
function open(k){const L=LUCK[k];modal(L.n,`${J('witness')}<div class="bo-two">${faces()}</div><p class="fi-lead">${esc(h(L.s))}</p><div class="qk-opts">${L.o.map((o,i)=>`<button class="qk-opt" style="--i:${i}" data-action="boPick" data-i="${i}"><span><span>${esc(h(o[0]))}</span></span></button>`).join('')}</div>`,'<span hidden></span>')}
const now=()=>T()?.pre?O()?.now:(q=>q?.[1]==='boluck'?q[2]:null)(Ds()?.state().q[0]);
function choose(i){const k=now(),L=LUCK[k],o=O();if(!L?.o[i]||!o)return;const {end}=turns(seed(),k,i),[text,e]=end,pre=!!T().pre,{tier:dt,debt,mv,dad,mom,v,sd:ds,...fx}=e;o.done.push(k);o.g.push([pre?-1:T().m,k,i]);
 if(pre)delete o.now;else Ds().state().q.shift();if(dt)o.tier=cap(o.tier+dt,0,2);if(ds)o.sd=cap(o.sd+ds,0,3);if(mv){o.mv=mv;if(pre&&T().pre.hs)o.sd=cap(o.sd+mv,0,3)}
 const m=root.VerdictMates?.state();if(debt&&m){if(pre)m.debt=Math.max(0,(m.debt||0)+debt);else if(debt>0){if(m.loan&&!m.loan.end)m.loan.n+=debt;else m.loan={n:debt,m:T().m};m.had=1}else if(m.loan&&!m.loan.end){m.loan.n=Math.max(0,m.loan.n+debt);if(!m.loan.n)m.loan.end='paid'}}
 if(dad||mom||v)Pa()?.nudge?.(dad||0,mom||0,v||0);const d=Mo().change(T().st,fx,pre?.5:undefined);if(!pre)root.VerdictCircle?.note(L.n);save();
 modal(L.n,`${J(dt>0?'verdict':dt<0||debt>0?'flip':'echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(h(text))}</blockquote>${dt?`<p class="cr-result">${dt>0?'우리 집 살림이 폈습니다.':'우리 집 살림이 어려워졌습니다.'}</p>`:''}${debt&&m?`<p class="small">${debt>0?'부모님 빚이 늘었어요':'부모님 빚이 줄었어요'}</p>`:''}${Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''}`,`<button class="btn primary full" data-action="${pre?'hubGo':'dsNext'}">${pre?'돌아가기 ▶':'계속 ▶'}</button>`)}
const alive=()=>!!Pa()&&(Pa().momHere()||!!T().pre);
/* youth: one in the last year of school for most, one or two at the university. at work: every four to eight years while the mother is there */
function pop(){const t=T(),o=O();if(!t?.pre||!o)return false;if(o.now){open(o.now);return true}const hs=t.pre.hs,key=hs?'h'+hs.i:'u'+t.pre.t;if(o.at===key)return false;
 const n=o.g.length,want=hs?[1,3,4].includes(hs.i)&&!o.g.some(x=>x[3]==='h')&&!o.hd&&hash(seed(),'lh',hs.i)<.42:t.pre.t>=1&&t.pre.t<=11&&(o.ud||0)<2&&hash(seed(),'lu',t.pre.t)<.24;if(!want)return false;const k=next(seed(),hs?'h':'u',o,n);if(!k)return false;o.at=key;if(hs)o.hd=1;else o.ud=(o.ud||0)+1;o.now=k;save();open(k);return true}
function month(m){const t=T(),o=O();if(!o||t.pre||S.ended||!alive())return;if(typeof o.at!=='number')o.at=m+18+Math.floor(hash(seed(),'la',0)*30);if(m<o.at)return;const k=next(seed(),'a',o,o.g.length);o.at=m+48+Math.floor(hash(seed(),'la',o.g.length+1)*48);if(k)Ds().state().q.push(['c','boluck',k])}
function show(q){if(!LUCK[q[2]]){Ds().state().q.shift();return Ds().next()}open(q[2])}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]');if(el?.dataset.action!=='boPick'||el.disabled||!T())return before(e);e.preventDefault();choose(+el.dataset.i)};
root.VerdictBirth={...api,state:O,id,house,h,tier,sd,school,rural,born,page,pop,month,show,title:q=>LUCK[q[2]]?.n||'우리 집',sub:()=>'우리 집'};
})(typeof window!=='undefined'?window:globalThis);
