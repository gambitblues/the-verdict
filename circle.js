/* THE VERDICT v15.3 — the life around the robe (planner, 2026-12-27: "재판만으로는 금방 안 해. 캐릭터를 키우는 맛, 그 인생에 빠져들
 * 요소. 인맥도 좋은 선택을 해야 유지되고, 동창회·골프·여행에서 나오는 소스가 망할 수도 대박 날 수도, 확률에 의해").
 *  people   everybody has a nature; the word that fits it brings them closer, silence lets them drift
 *  agenda   a month holds more invitations than strength. The ones not kept are remembered
 *  leads    somebody knows something. Money goes in, months pass, and it comes back or it does not
 *  years    a child, an old mother, a dog; one page of the album every winter
 *  growth   a habit chosen at 50 and at 75 of every ability; a room that fills up
 * Pure rules first (tests/circle.test.cjs). Saved in S.turn.k; what waits to be seen lies in S.turn.d.q as ['c', kind, …]. */
(root=>{
'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const jo=(n,j)=>{const b=(n.charCodeAt(n.length-1)-0xAC00)%28,p={이:['이','가'],은:['은','는'],을:['을','를'],과:['과','와'],아:['아','야'],이의:['이의','의']}[j];return p?p[b?0:1]:j};
const fill=(t,n='')=>String(t).replace(/\{N(?:\|([^}]+))?\}/g,(_,j)=>n+(j?jo(n,j):''));
/* nature: frank 솔직한 말 · warm 다정한 말 · fun 농담 · deed 말보다 행동 */
const NATURE={frank:'돌려 말하는 걸 싫어해요',warm:'마음을 알아주면 풀려요',fun:'웃겨 주면 다 용서해요',deed:'말보다 와 주는 걸 좋아해요'};
const PEOPLE={jaeha:['윤재하','대학 동기','l-m2','frank'],haneul:['오하늘','룸메이트, 기자','m1-2','fun'],sechan:['박세찬','강력계 형사','m1-0','deed'],narae:['고나래','포렌식 분석관','f1-1','frank'],eunyul:['차은율','기업 총수','m1-13','fun'],jinsol:['배진솔','보호소 소장','f1-3','warm'],dohyeong:['민도형','공인중개사','m2-3','deed'],sori:['이소리','인권 변호사','f1-2','frank'],danbi:['최단비','배우','f1-7','fun'],oh:['오순금','은퇴한 조리장','f3-3','warm'],
 gyuri:['문규리','고등학교 동창회 총무','f2-0','fun'],seongu:['배성우','건설회사 이사','m2-1','deed'],myeongsik:['노명식','건물이 여러 채인 회장','m3-0','frank'],sera:['진세라','출판사 대표','f2-6','warm'],jeongu:['나정우','산악구조대원','m2-7','deed'],eunju:['표은주','시장 반찬 가게 주인','f2-2','warm'],dusik:['곽두식','산에서 만난 어르신','m3-7','fun']};
const level=v=>v>=75?'평생 갈 사이':v>=50?'가까운 사이':v>=25?'아는 사이':'서먹한 사이';
/* the same talk, four ways to answer it. [what is said, frank, warm, fun, deed] */
const TALK=[
 ['{N|이} 숟가락을 내려놓습니다. “나 회사 그만두려고. 미쳤다고 해도 돼.”','미쳤다고 한다','많이 힘들었냐고 묻는다','사표에 그림을 그려 준다','같이 사직서를 부치러 간다'],
 ['{N|이} 건강검진 결과를 보여 줍니다. 빨간 글씨가 두 줄입니다.','병원부터 가라고 한다','무섭지 않으냐고 묻는다','빨간펜 선생님 같다고 한다','예약하고 데려간다'],
 ['{N|이} 세 번이나 같은 얘기를 합니다. 오늘은 네 번째입니다.','네 번째라고 말해 준다','처음 듣는 것처럼 듣는다','뒷부분을 대신 말해 버린다','말없이 자리를 옮겨 산책을 간다'],
 ['{N|이} 묻습니다. “솔직히 나, 요즘 좀 별로지?”','별로라고 한다','그럴 때도 있다고 한다','원래 별로였다고 한다','다음 날 도시락을 싸 간다'],
 ['{N|이} 이사하는 날입니다. 상자가 마흔 개입니다. 올 사람이 둘뿐이라고 합니다.','버릴 것부터 버리라고 한다','정든 집이라 서운하겠다고 한다','상자에 ‘보물’이라고 써 준다','장갑을 끼고 냉장고를 든다'],
 ['{N|이} 싸운 얘기를 합니다. 듣다 보니 {N|이} 잘못한 것 같습니다.','네가 틀렸다고 한다','속상했겠다고 한다','원고 패소라고 선고한다','둘을 불러 밥을 산다'],
 ['밤 열한 시, {N}에게 전화가 왔습니다. “아니, 그냥. 자?”','무슨 일이냐고 바로 묻는다','목소리가 왜 그러냐고 묻는다','자는 척 코를 곤다','외투를 걸치고 나간다'],
 ['{N|이} 새로 산 옷을 자랑합니다. 값표가 아직 달려 있습니다.','환불하라고 한다','잘 골랐다고 한다','값표도 멋있다고 한다','가위를 꺼내 떼어 준다']];
const KIND=['frank','warm','fun','deed'];
const YES={frank:['{N|이} 잠깐 굳었다가 크게 웃었습니다. “이래서 너한테 말하는 거야.”','“그 말 해 주는 사람이 너밖에 없다.” {N|이} 잔을 채웠습니다.'],warm:['{N}의 어깨가 내려갔습니다. 한참 뒤에 고맙다는 말이 작게 들렸습니다.','{N|이} 코를 훌쩍였습니다. 감기라고 했습니다. 감기가 아니었습니다.'],fun:['{N|이} 물을 뿜었습니다. 옆 테이블까지 웃었습니다.','“야, 진짜.” {N|이} 배를 잡았습니다. 하던 걱정을 잊어버렸습니다.'],deed:['{N|이} 아무 말도 안 했습니다. 헤어질 때 악수가 길었습니다.','이튿날 문 앞에 귤 한 봉지가 있었습니다. 쪽지는 없었습니다. {N|이} 두고 간 겁니다.']};
const NOPE={frank:['{N|이} 웃는데 눈이 안 웃었습니다. “그래, 네 말이 맞겠지.”'],warm:['{N|이} 손을 저었습니다. “위로 들으러 온 거 아니야.”'],fun:['아무도 웃지 않았습니다. {N|이} 휴대폰을 봤습니다.'],deed:['{N|이} 당황했습니다. “아니, 그렇게까지는.” 어색하게 헤어졌습니다.']};
/* gatherings: [name, where, who is there, fee, three evenings: text + [choice, what happened, everyone's closeness, effects, {one person: more}]] */
const GROUPS={
 alum:['동창회','고깃집 2층, 서른한 명',['gyuri','jaeha'],5,[
  ['20년 만에 보는 얼굴들입니다. 규리가 마이크를 잡습니다. “우리 중에 판사 있는 거 알지? 한마디 해!” 서른한 명이 봅니다.',['건배사를 한다','“재판은 짧게, 우정은 길게.” 유치했는데 다들 따라 했습니다.',6,{fame:3}],['규리한테 마이크를 돌려준다','규리가 노래를 세 곡 불렀습니다. 다들 살았다는 얼굴로 나를 봤습니다.',3,{stress:-6},{gyuri:6}]],
  ['고등학교 때 나를 괴롭히던 녀석이 옆에 앉습니다. “그때 미안했다. 근데 나 요즘 소송이 하나 있는데.”',['미안하다는 말만 받는다','소송 얘기는 다음 테이블로 넘어갔습니다. 그 녀석은 두 번 더 미안하다고 했습니다.',4,{heart:4,law:1}],['그때 얘기를 해 보라고 한다','녀석이 정말로 다 기억하고 있었습니다. 나보다 더 자세히요. 둘 다 취했습니다.',2,{heart:6,stress:-5}]],
  ['돈 많이 번 친구가 다 계산하겠다고 합니다. 갑자기 누가 묻습니다. “판사 월급은 얼마야?”',['사실대로 말한다','잠깐 조용했다가 누가 말했습니다. “그럼 오늘은 네가 얻어먹어.” 박수가 나왔습니다.',7,{stress:-4}],['내가 반을 낸다','카드가 뜨거웠습니다. 총무 규리가 엄지를 들었습니다.',5,{fame:3},{gyuri:8},30]]]],
 golf:['골프 모임','새벽 다섯 시 반, 남쪽 골프장',['seongu','myeongsik'],30,[
  ['성우가 공을 티에 올려 줍니다. 명식이 말합니다. “판사 양반, 사람은 공 칠 때 다 보여. 자네는 너무 오래 재.”',['바로 친다','공이 연못에 들어갔습니다. 명식이 처음으로 이름을 물어봤습니다.',7,{stress:-5,fame:2}],['끝까지 재고 친다','똑바로 갔습니다. 뒤에서 하품 소리가 났습니다.',3,{insight:3}]],
  ['그늘집에서 성우가 봉투를 식탁에 놓습니다. “오늘 내기한 돈이에요. 판사님이 이기셨잖아요.” 나는 꼴찌였습니다.',['꼴찌였다고 말한다','성우가 귀까지 빨개졌습니다. 명식이 배를 잡고 웃었습니다. “거봐, 안 받는다니까.”',4,{law:3,fame:1},{myeongsik:12,seongu:-6}],['그 돈으로 다 같이 밥을 산다','봉투는 갈비탕 여섯 그릇이 됐습니다. 아무도 봉투 얘기를 다시 하지 않았습니다.',6,{stress:2,fame:3}]],
  ['비가 와서 다들 클럽하우스에 갇혔습니다. 명식이 창밖을 보며 말합니다. “나는 말이야, 아들이 전화를 안 해.”',['전화를 먼저 해 보라고 한다','명식이 전화기를 한참 들고 있었습니다. 신호가 다섯 번 갔습니다. “…아빠다.”',4,{heart:6},{myeongsik:14}],['옆에 앉아 비를 본다','비는 두 시간 뒤에 그쳤습니다. 공은 하나도 못 쳤습니다.',5,{stress:-10,heart:2}]]]],
 book:['책 모임','문 닫은 뒤의 책방',['sera','haneul'],3,[
  ['이번 책은 아무도 끝까지 못 읽었습니다. 세라가 묻습니다. “판사님은요?”',['나도 못 읽었다고 한다','다들 책을 덮고 와인을 땄습니다. 역대 최고의 모임이었습니다.',7,{stress:-9}],['마지막 장만 읽었다고 한다','결말을 말하자 다들 비명을 질렀습니다. 이제 아무도 안 읽어도 됩니다.',5,{insight:3,stress:-5}]],
  ['범인이 불쌍한 소설입니다. 하늘이가 말합니다. “판사님, 이 사람 몇 년이에요?”',['소설 속에서는 무죄라고 한다','세라가 받아 적었습니다. “그 말, 책 띠지에 써도 돼요?”',5,{heart:5},{sera:8}],['7년이라고 한다','토론이 새벽까지 갔습니다. 5년까지 깎였습니다.',5,{law:4}]],
  ['처음 온 사람이 자기 얘기를 하다 웁니다. 책과 상관없는 얘기입니다.',['끝까지 듣는다','책 얘기는 한 줄도 못 했습니다. 그 사람이 다음 달에도 왔습니다.',6,{heart:7}],['휴지를 건네고 차를 끓인다','주전자 소리에 다들 숨을 돌렸습니다.',5,{heart:4,stress:-4}]]]],
 hike:['등산회','첫차, 배낭에 오이 하나',['jeongu','dusik'],2,[
  ['두식 어르신이 앞서갑니다. 일흔여섯입니다. “젊은 사람이 왜 이렇게 헉헉거려. 판결을 너무 많이 먹었나?”',['따라잡는다','정상에서 토할 뻔했습니다. 어르신이 오이를 반 잘라 줬습니다. 세상에서 제일 맛있는 오이였습니다.',6,{body:7,stress:-6}],['천천히 가자고 한다','어르신이 버섯 이름을 열한 개 알려 줬습니다. 하나도 기억 안 납니다.',5,{body:4,stress:-10},{dusik:6}]],
  ['길을 잃은 사람을 만났습니다. 정우가 배낭을 벗습니다. “두 시간은 업어야겠는데요.”',['번갈아 업는다','다리가 사흘 동안 떨렸습니다. 정우가 구조대 모자를 줬습니다.',7,{body:6,heart:4},{jeongu:12}],['내려가서 사람을 부른다','들것이 40분 만에 왔습니다. 정우가 말했습니다. “그게 제일 빠른 길이었어요.”',5,{insight:4,body:2}]],
  ['정상에서 구름이 발밑에 깔렸습니다. 아무도 사진을 찍지 않습니다.',['소리를 지른다','메아리가 두 번 돌아왔습니다. 두식 어르신이 답을 했습니다. “시끄럽다!”',6,{stress:-14}],['가만히 앉아 있는다','40분을 앉아 있었습니다. 내려올 때 다들 말이 없었습니다. 좋은 쪽으로요.',6,{stress:-12,insight:3}]]]],
 town:['시장 모임','은주네 반찬 가게 뒷방',['eunju','dohyeong'],1,[
  ['은주가 새 반찬을 내놓습니다. 다들 눈치를 봅니다. 짭니다. 많이요.',['짜다고 말한다','은주가 한 입 먹더니 물을 두 컵 마셨습니다. “왜 이제 말해!”',5,{heart:2,stress:-5}],['밥을 한 공기 더 달라고 한다','다들 따라서 밥을 더 달라고 했습니다. 은주가 다 알고 웃었습니다.',7,{stress:-7},{eunju:7}]],
  ['시장 재건축 서류가 돌아왔습니다. 글씨가 깨알입니다. 다들 도장부터 꺼냅니다.',['도장을 다시 넣게 한다','넉 달 뒤 서류가 다시 왔습니다. 보상금이 두 배였습니다. 김치가 여섯 통 왔습니다.',9,{law:4,fame:3}],['도형 선배를 부른다','선배가 돋보기를 끼고 밤새 읽었습니다. 빨간 줄이 스물네 개였습니다.',6,{law:3},{dohyeong:9}]],
  ['김장하는 날입니다. 배추가 이백 포기입니다.',['소매를 걷는다','허리가 안 펴졌습니다. 은주가 내 김치통에 이름을 써 줬습니다. ‘우리 판사님’.',8,{body:3,heart:4,stress:-4}],['무를 썬다','속도가 느려서 간 보는 일로 옮겨졌습니다. 그게 더 좋았습니다.',5,{stress:-9}]]]]
};
/* what a friend's life asks of you. go: closeness if you come · money: the envelope */
const CALLS=[
 ['장례식','{N}의 아버지가 돌아가셨습니다. 병원 장례식장 3호실입니다. 내일은 선고가 있습니다.',18,20,'새벽 두 시에 도착했습니다. {N|이} 나를 보고 처음으로 울었습니다. 육개장을 두 그릇 먹었습니다.',{heart:6,stress:5}],
 ['개업식','{N|이} 가게를 엽니다. 화환에 뭐라고 쓸지 물어봅니다.',12,10,'‘망하면 내가 판결해 줄게.’ 화환 앞에서 다들 사진을 찍었습니다.',{stress:-6,fame:2}],
 ['병문안','{N|이} 입원했습니다. 별일 아니라고 하는데 목소리가 작습니다.',16,5,'만화책을 열 권 들고 갔습니다. 둘이 나란히 앉아 읽었습니다. 별일이었습니다. 이제는 괜찮습니다.',{heart:6}],
 ['생일','오늘이 {N}의 생일입니다. 본인은 아무 말도 안 합니다. 달력에 작게 적어 둔 걸 봤습니다.',14,5,'케이크를 들고 갔습니다. “어떻게 알았어?” {N|이} 초를 끄면서 눈을 오래 감고 있었습니다.',{heart:4,stress:-5}],
 ['돌잔치','{N}네 조카가 돌입니다. 돌잡이 상에 법봉이 있습니다. {N|이} 놓은 겁니다.',10,10,'아이는 법봉을 집었다가 던지고 떡을 잡았습니다. 제일 크게 웃은 건 나였습니다.',{stress:-9}],
 ['소송','{N|이} 고소를 당했습니다. “네가 판사라서 부르는 거 아니야. 그냥 무서워서.”',18,0,'아는 변호사 번호를 주고, 경찰서 앞 벤치에 다섯 시간 앉아 있었습니다. 나는 들어갈 수 없으니까요.',{heart:6,stress:6}]];
/* somebody knows something. [who, title, what they say, chance, 대박 배수, 망했을 때 남는 몫 (below 0: a guarantee was signed, more is lost than
 * was put in), months, 대박, 망함, seed in destiny.js]. To a stranger the clean ones are a losing game; a close friend and a good eye turn it. */
const LEADS={
 cafe:['gyuri','카페 2호점','“1호점은 줄 서잖아. 2호점 자리 났어. 너 한 자리만 끼워 줄게.”',.3,3,-.7,10,'유명한 배우가 와서 사진을 찍고 갔습니다. 줄이 골목을 돌았습니다.','길 건너에 큰 커피집이 생겼습니다. 규리가 의자를 하나씩 팔고 있습니다.'],
 gye:['gyuri','동창 계','“스무 명이 매달 넣는 거야. 우리끼린데 뭐.”',.36,1.6,0,10,'첫 번째로 탔습니다. 고기를 사야 했습니다. 서른한 명 몫을요.','계주가 전화를 안 받습니다. 집에 가 보니 화분만 있었습니다.'],
 station:['myeongsik','역이 생긴다는 땅','“역이 여기 온다는 말이 20년째야. 근데 이번엔 측량 기사가 왔어.” 신문에도 난 소문입니다.',.09,4,.2,18,'빨간 깃발이 꽂혔습니다. 정확히 그 밭이었습니다. 명식이 전화를 걸어 아무 말 없이 웃었습니다.','역은 두 정거장 옆에 생겼습니다. 밭에는 고추가 잘 자랍니다.'],
 wine:['myeongsik','와인 창고','“이 술은 10년 뒤에 집 한 채야. 마시지만 않으면.”',.15,3,.1,22,'외국 손님이 상자째 사 갔습니다. 마시지 않길 잘했습니다.','여름에 냉방이 꺼졌습니다. 식초가 됐습니다. 샐러드에는 좋답니다.'],
 inside:['seongu','아직 발표 안 난 재개발','성우가 목소리를 낮춥니다. “다음 달 15일에 나옵니다. 위에서 직접 들었어요. 이건 소문이 아닙니다.”',.84,2.2,.6,6,'15일에 정말로 나왔습니다. 통장 숫자를 보고 한참 앉아 있었습니다. 기쁘지 않은 게 이상했습니다.','발표가 미뤄졌습니다. 성우는 전화를 받지 않습니다.','land'],
 yacht:['seongu','요트 회원권','“지금 사면 창립 회원이에요. 회장님도 드셨어요.”',.3,3.5,-1,12,'관광 회사가 회원권을 비싸게 되사 갔습니다. 배는 한 번도 못 타 봤습니다.','요트는 한 척뿐이었고, 그 한 척도 가라앉았습니다.'],
 book:['sera','판사님, 책 내시죠','“판결문처럼 쓰지 마시고요. 인쇄비 반은 저희가 낼게요.”',.15,3.5,0,9,'석 달 동안 서점 맨 앞에 있었습니다. 엄마 친구들이 다 한 권씩 샀습니다.','창고에 이천칠백 권이 있습니다. 세라가 미안하다며 책갈피를 줬습니다.'],
 painting:['sera','이름 없는 화가','“이 사람, 3년 안에 떠요. 아니면 제가 눈이 없는 거고요.”',.07,8,.05,30,'그 화가가 외국 미술관에 걸렸습니다. 거실에 걸어 둔 그림을 이제 똑바로 못 보겠습니다.','화가는 빵집을 열었습니다. 그림은 아직 거실에 있습니다. 볼수록 좋습니다.'],
 mushroom:['dusik','표고버섯 산','“나무에 구멍만 뚫어 놓으면 지가 알아서 커. 나만 알려 주는 거야.”',.19,2.5,.1,16,'비가 딱 알맞게 왔습니다. 어르신이 트럭을 빌려야 했습니다.','멧돼지 가족이 먼저 다녀갔습니다. 어르신은 멧돼지를 고소할 수 있냐고 물었습니다.'],
 rope:['jeongu','한 손으로 매는 구조 밧줄','정우가 밤마다 만든 겁니다. “사람 하나라도 살리면 본전이죠.”',.11,4,.1,14,'전국 구조대가 이 밧줄을 씁니다. 정우가 첫 번째 밧줄을 액자에 넣어 보냈습니다.','시험에서 자꾸 풀렸습니다. 정우는 아직도 밤마다 매 봅니다.'],
 kimchi:['eunju','반찬 공장','“시장 뒷방에서 못 해. 기계 한 대만 있으면 돼.”',.2,2.4,.1,9,'은주네 콩자반이 비행기 기내식이 됐습니다.','기계가 콩자반을 가루로 만들었습니다. 은주는 다시 손으로 볶습니다.'],
 store:['dohyeong','비 새는 상가','“비만 안 새면 좋은 건물이야. 비가 새는데.” 선배가 양동이를 들고 웃습니다.',.33,3,-.9,24,'지붕을 고치니 건물이 됐습니다. 1층에 빵집이 들어왔습니다.','비는 잡았는데 이번에는 벽이 기울었습니다.'],
 robot:['jaeha','라면 끓이는 로봇','재하가 신나서 말합니다. “고시원 라면 맛이 나. 내가 먹어 봤어. 울 뻔했다니까.”',.14,7,-.8,16,'공항마다 로봇이 라면을 끓입니다. 재하가 새벽에 벽을 두드리듯 문자를 보냈습니다. ‘똑똑.’','로봇이 계란을 껍데기째 넣었습니다. 투자자 앞에서요.'],
 channel:['haneul','하늘이의 방송국','“방송국 나왔어. 카메라 한 대, 나 혼자. 광고는 안 받을 거야.”',.11,4,.1,12,'첫 방송이 구백만 번 재생됐습니다. 하늘이가 카메라에 대고 내 라면 얘기를 했습니다.','구독자가 이백 명에서 멈췄습니다. 그중 하나가 나고, 하나가 엄마입니다.'],
 gym:['sechan','유도장','“형사 월급으로는 매트를 못 사겠더라. 동네 애들이 갈 데가 없어.”',.3,2.8,-.6,12,'첫 제자가 전국 대회에서 메달을 땄습니다. 세찬이가 운동화 끈을 풀고 울었습니다.','월세가 매트보다 비쌌습니다. 세찬이는 공원에서 가르칩니다.'],
 app:['narae','지운 사진을 찾아 주는 앱','“할아버지 목소리 찾던 그 프로그램이야. 남들도 찾고 싶은 게 있겠지.”',.07,9,0,24,'외국 회사가 나래의 앱을 샀습니다. 나래는 할아버지 산소에 노트북을 들고 갔습니다.','서버값이 먼저 떨어졌습니다. 나래는 코드를 공짜로 풀었습니다. 고맙다는 메일이 매일 옵니다.'],
 stake:['eunyul','친구에게만 파는 지분','은율이가 학생식당 식판을 밀며 말합니다. “상장 전에 조금 줄게. 다들 이렇게 해.”',.8,2.6,.5,12,'종이 한 장이 집 한 채가 됐습니다. 은율이는 아무 말도 하지 않았습니다. 나도요.','상장이 미뤄졌습니다. 은율이가 미안하다며 돈가스를 샀습니다.','stake'],
 school:['sori','수어로 가르치는 학원','‘돈은 안 될 거예요.’ 소리가 별을 하나 그립니다. ‘그래도 할래요?’',.2,1.8,.3,14,'대기자가 이백 명입니다. 소리가 별 다섯 개를 그려 보냈습니다.','문을 닫던 날 학생 열한 명이 손으로 박수를 쳤습니다. 조용하고 컸습니다.'],
 film:['danbi','제작비가 모자란 영화','“내가 감독이야. 주연도 나고. 청소도 나야.”',.07,7,0,14,'작은 영화가 큰 영화제에서 상을 받았습니다. 자막 맨 끝에 내 이름이 0.5초 나왔습니다.','극장에 관객이 여섯 명이었습니다. 나는 세 번 봤습니다.'],
 inn:['trip','바닷가 민박집','여행지 주인 할머니가 말합니다. “나 이제 힘들어. 반만 사. 반은 내가 청소할게.”',.14,2.8,.2,12,'드라마에 창문이 나왔습니다. 석 달 치 예약이 찼습니다.','태풍이 지붕을 가져갔습니다. 할머니가 전화로 “그래도 바다는 있어” 했습니다.'],
 bakery:['trip','여행지에서 먹은 단팥빵','빵집 주인이 레시피 공책을 펼칩니다. “서울에서 팔면 될까요?”',.11,4,.1,12,'백화점 지하에 줄이 생겼습니다. 주인이 첫 빵을 나한테 부쳤습니다.','서울 물로는 그 맛이 안 났습니다. 주인은 고향으로 돌아갔습니다.'],
 brew:['trip','섬마을 양조장','배를 놓친 날 얻어 마신 술입니다. “이 물이 섬 밖에는 없어.”',.15,5,-.4,18,'외국 대회에서 금상을 받았습니다. 섬에 배가 하루 네 번 다닙니다.','술은 맛있는데 배가 끊겼습니다. 섬사람들이 다 마셨습니다.']
};
const chanceOf=(L,v=40,ins=40)=>cap(Math.round((L[3]+(v+ins-90)*.005/L[4])*100),3,92);
/* what somebody without the eye for it can only feel */
const feel=p=>p>=75?'거의 될 것 같아요':p>=55?'되는 쪽 같아요':p>=40?'반반이에요':p>=28?'어려워 보여요':'도박이에요';
const roll=(L,p,u)=>u*100<p?'win':u*100<p+(100-p)*.3?'even':'lose';
const back=(L,kind,amt,calc)=>Math.round(kind==='win'?amt*L[4]:kind==='even'?amt:amt*(calc?Math.max(L[5],.3):L[5]));
const stakes=cash=>{const r=n=>Math.max(100,Math.round(n/100)*100),s=Math.min(2000,r(cash*.1)),b=Math.min(12000,r(cash*.5));return cash<100?[]:b>s?[s,b]:[s]};
/* habits: two to choose from at 50 and at 75 of an ability. Taken for life */
const HABITS={
 insight:[[['eye','사람 보는 눈','소스가 될지 안 될지 숫자로 보여요'],['calc','영수증을 모으는 버릇','돈을 날려도 셋 중 하나는 건져요']],[['nose','구린내를 맡는 코','옛일이 터질 확률이 반으로 줄어요'],['ear','말끝을 듣는 귀','재판에서 숨기는 증인을 더 잘 알아봐요']]],
 law:[[['brief','짧게 쓰는 판결문','재판이 한 차례 짧아져요'],['memo','여백에 적는 버릇','공부하면 법리가 더 올라요']],[['text','교과서에 실린 판결','인사 확률이 늘 6 높아요'],['paper','빈칸이 보이는 눈','재판에서 요구할 자료가 보여요']]],
 heart:[[['call','먼저 전화하는 버릇','사람들이 반만큼만 멀어져요'],['stay','끝까지 듣는 버릇','누굴 만나든 조금 더 가까워져요']],[['pardon','미워할 수 없는 사람','못 간 자리를 서운해하지 않아요'],['table','큰 밥상','모임에서 소스가 더 자주 나와요']]],
 body:[[['walk','두 정거장 먼저 내리기','달마다 스트레스가 2 줄어요'],['early','새벽 다섯 시','달마다 한 번 더 움직여요']],[['iron','쓰러지지 않는 몸','스트레스가 넘쳐도 쓰러지지 않아요'],['run','쉰 살의 마라톤','달마다 한 번 더 움직여요']]],
 fame:[[['card','명함이 필요 없는 사람','달마다 초대가 하나 더 와요'],['guard','아껴 하는 말','이름이 쉽게 잊히지 않아요']],[['face','다들 아는 얼굴','인사와 선거 확률이 늘 6 높아요'],['quiet','박수를 피하는 버릇','달마다 스트레스가 2 줄어요']]]};
const HOUSES=[['다섯 평 원룸','빗소리가 다 들려요',0,0],['방 둘 전셋집','베란다에서 빨래가 말라요',8000,-1],['처음 가진 내 집','문고리를 내가 골랐어요',30000,-2],['마당 있는 집','감나무가 한 그루 있어요',80000,-3]];
/* a child, by age: [age, title, text, [choice, result, bond, effects] ×2]. {C} = the name */
const CHILD=[
 [1,'첫걸음','{C|이} 소파에서 손을 뗍니다. 세 걸음 앞에 내가 있습니다. 휴대폰이 울립니다. 법원입니다.',['받지 않는다','네 걸음을 걷고 내 무릎에 부딪혔습니다. 전화는 세 번 더 울렸습니다.',10,{stress:-12,heart:4}],['받는다','돌아보니 {C|이} 이미 걷고 있었습니다. 첫 번째 걸음은 못 봤습니다.',-4,{law:3,stress:5}]],
 [4,'왜요','“판사는 나쁜 사람 잡는 거예요?” “아니, 듣는 사람이야.” “왜요?” {C}의 왜요가 여든 번째입니다.',['여든한 번째까지 답한다','마지막 왜요에는 답을 못 했습니다. 그 질문을 아직도 생각합니다.',9,{heart:5,insight:3}],['내일 말해 준다고 한다','{C|은} 내일 물어보지 않았습니다. 다른 게 궁금해졌답니다.',-2,{stress:-3}]],
 [8,'학교에서 온 전화','{C|이} 친구를 때렸답니다. 친구가 먼저 놀렸답니다. 선생님이 기다립니다. 나는 직업이 판사입니다.',['양쪽 얘기를 다 듣는다','한 시간 반이 걸렸습니다. 돌아오는 길에 {C|이} 말했습니다. “내 편 안 들어 줘서 화났는데, 이제 괜찮아.”',7,{law:3,heart:3}],['{C} 편을 든다','{C|이} 내 손을 꽉 잡았습니다. 밤에 혼자 가서 그 집 문 앞에 사과를 두고 왔습니다.',9,{stress:6}]],
 [11,'일기장','책상 위에 {C}의 일기장이 펼쳐져 있습니다. ‘우리 집 판사님은 집에서도 판사님이다.’',['읽은 척하지 않고 일찍 퇴근한다','석 달 동안 여섯 시에 왔습니다. 일기장에 한 줄이 늘었습니다. ‘요즘은 좀 덜 판사님이다.’',12,{stress:-8,fame:-2}],['밑에 답을 쓴다','‘미안. 항소해도 돼.’ 이튿날 ‘항소 기각’이라고 적혀 있었습니다.',8,{heart:5}]],
 [14,'닫힌 문','{C}의 방문이 잠겼습니다. 문 앞에 접시가 하나 나와 있습니다. 라면 국물만 남았습니다.',['문 앞에 앉아 있는다','한 시간쯤 뒤 문 밑으로 쪽지가 나왔습니다. ‘거기 있지 마. 다리 저려.’ 웃었습니다.',10,{heart:5,stress:3}],['두드린다','“나가.” 두 글자였습니다. 두 글자가 일주일 갔습니다.',-5,{stress:8}]],
 [16,'진로 상담','담임이 묻습니다. “부모님은 어떤 일을 했으면 하세요?” {C|이} 나를 봅니다.',['본인한테 물어보라고 한다','{C|이} 처음으로 자기 얘기를 20분 동안 했습니다. 나는 몰랐던 얘기였습니다.',11,{heart:5}],['법대는 아니면 좋겠다고 한다','{C|이} 웃었습니다. “그럼 가야겠네.”',5,{stress:-4}]],
 [19,'빈방','{C|이} 짐을 쌉니다. 상자 두 개입니다. 십구 년 만에 집이 조용합니다.',['상자에 뭔가 몰래 넣는다','한 달 뒤 전화가 왔습니다. “이거 뭐야. 왜 울게 만들어.” 첫걸음 떼던 날 신발이었습니다.',12,{heart:6,stress:-5}],['역까지 데려다준다','기차가 떠나고도 손을 흔들었습니다. 다른 기차였습니다.',7,{stress:4,heart:3}]],
 [26,'어른이 된 아이','{C|이} 밥을 삽니다. 첫 월급이랍니다. 영수증을 달라고 하더니 접어서 지갑에 넣습니다.',['왜 넣느냐고 묻는다','“할아버지가 그랬다며. 영수증은 버리는 거 아니라고.”',10,{heart:8,stress:-10}],['두 그릇 시킨다','{C|이} 웃었습니다. 웃는 얼굴이 나를 닮았습니다. 오래 같이 웃으면 닮는답니다.',9,{stress:-14}]]];
const NAMES=['하루','윤슬','도담'];
const grownUp=b=>b>=70?['일요일마다 전화해요','동네에서 작은 서점을 해요']:b>=45?['명절에는 꼭 와요','배 만드는 회사에 다녀요']:['생일에 문자를 보내요','다른 나라에 살아요'];
/* an old mother and a dog: month since the first day, scene */
const MOM=[[50,'가게 계단','엄마가 가게 계단에서 넘어졌습니다. 손목에 깁스를 하고도 떡볶이를 젓습니다. “왼손으로 하면 돼.”',['일주일 휴가를 내고 앞치마를 두른다','단골들이 수군거렸습니다. “저 사람 판사 아니야?” 떡볶이는 조금 짰습니다.',{heart:6,stress:-6,fame:1}],['간병인을 구해 드린다','엄마는 이틀 만에 간병인에게 떡볶이를 가르치고 있었습니다.',{stress:2}],40],
 [140,'같은 전화','엄마가 하루에 세 번 전화합니다. 세 번 다 같은 말입니다. “밥은 먹었니.” 앞에 두 번 한 걸 모릅니다.',['세 번 다 처음처럼 답한다','“응, 엄마. 먹었어.” 세 번째에는 목이 메었습니다. 엄마가 말했습니다. “목소리가 왜 그래. 감기니?”',{heart:9,stress:5}],['병원에 모시고 간다','의사가 천천히 말했습니다. 엄마는 의사 손에 데인 자국이 있는지부터 봤습니다.',{heart:6,insight:3,stress:6}],60],
 [264,'벽에 붙은 종이','엄마가 떠나셨습니다. 잠드신 줄 알았답니다. 머리맡 상자에 종이가 들어 있습니다. 장학금 안내문, 임용장 사본, 신문에서 오린 내 판결들. 뒷면마다 연필로 적혀 있습니다. ‘우리 애.’',['한 장씩 다 읽는다','삼백 장이 넘었습니다. 틀렸다고 욕먹은 판결도 있었습니다. 거기에는 이렇게 적혀 있었습니다. ‘그래도 우리 애.’',{heart:12,stress:14}],['상자를 안고 앉아 있는다','창밖이 밝아졌습니다. 어디서 튀김 냄새가 났습니다. 그럴 리가 없는데요.',{heart:10,stress:12}],0]];
const PET=[[7,'법원 뒷문의 개','비 오는 날 법원 뒷문에 개가 한 마리 앉아 있습니다. 경비원이 말합니다. “사흘째예요. 판사님 퇴근할 때만 일어나요.”'],[43,'뒤집힌 상자','{P|이} 기록 상자를 뒤집었습니다. 3년 치 종이가 거실에 깔렸습니다. 그 위에서 자고 있습니다.',['같이 눕는다','종이 냄새와 개 냄새가 섞였습니다. 눈높이에 찾던 메모가 있었습니다.',{stress:-16,insight:4}],['치운다','{P|이} 양말을 물고 따라다녔습니다. 결국 못 치웠습니다.',{stress:-10}]],[103,'느려진 산책','{P|이} 이제 계단을 못 올라갑니다. 밑에서 올려다봅니다. 꼬리는 여전히 빠릅니다.',['안고 오른다','4층까지 안고 올라갔습니다. {P|이} 내 귀를 핥았습니다. 내려올 때도 안았습니다.',{heart:6,body:2}],['계단 옆에 자리를 만든다','{P|이} 거기서 매일 기다렸습니다. 발소리만 듣고도 압니다.',{heart:5,stress:-6}]],[157,'마지막 퇴근','{P|이} 일어나지 않습니다. 현관 앞에 엎드려 있습니다. 내가 늘 들어오던 시간입니다.',['밤새 옆에 눕는다','새벽에 꼬리가 바닥을 한 번 쳤습니다. 그게 인사였습니다. 목줄은 서랍에 있습니다.',{heart:9,stress:10}]]];
const PETS=['코코아','판례','두부'];
const blank=(m=0,aff={},f={})=>{const k={m,v:{},last:{},peak:{},met:{},bond:{},miss:[],leads:[],hist:[],hab:[],house:0,pet:null,child:null,mom:0,golf:0,yl:[],photos:[],known:{},gone:{}};const put=(id,v)=>{k.v[id]=cap(v,0,100);k.met[id]=1;k.last[id]=m;k.peak[id]=k.v[id]};put('jaeha',48+(f.jaeha||0)*3);put('haneul',50+(f.haneul||0)*4);for(const [id,n] of Object.entries(aff))if(PEOPLE[id]&&n>0)put(id,28+n*14);return k};
const bump=(k,id,n,m)=>{k.v[id]=cap((k.v[id]??26)+n,0,100);k.met[id]=1;delete k.gone[id];if(m!=null)k.last[id]=m;k.peak[id]=Math.max(k.peak[id]||0,k.v[id]);return k.v[id]};
const has=(k,h)=>!!k?.hab?.includes(h);
const close=k=>Object.values(k?.v||{}).filter(v=>v>=75).length;
/* the month passes: who drifts. Returns those who are nearly gone */
function drift(k,m){const out=[];for(const id of Object.keys(k.met)){if(k.gone[id])continue;const quiet=m-(k.last[id]??m);if(quiet<2)continue;k.v[id]=cap(k.v[id]-(has(k,'call')?.6:1.2)*(quiet>18?1.4:1),0,100);if(k.v[id]<22&&k.peak[id]>=50){k.peak[id]=k.v[id];out.push(id)}}return out}
/* the invitations of a month, the same however often the page is drawn */
function agenda(k,m,seed){const g=Object.keys(GROUPS),u=(...a)=>hash(seed,'ag',m,...a),L=[],a=g[Math.floor(u('g')*g.length)];L.push({t:'group',id:a});if(has(k,'card'))L.push({t:'group',id:g[(g.indexOf(a)+1+Math.floor(u('g2')*(g.length-1)))%g.length]});
 const met=Object.keys(k.met).filter(id=>!k.gone[id]),near=met.filter(id=>k.v[id]>=30).sort((x,y)=>u('c',x)-u('c',y));if(near.length&&u('call')<.55)L.push({t:'call',id:near[0],n:Math.floor(u('cn')*CALLS.length)});
 const rest=met.filter(id=>!L.some(x=>x.id===id)).sort((x,y)=>(k.last[x]??0)-(k.last[y]??0)||u('p',x)-u('p',y)).slice(0,3).sort((x,y)=>u('pp',x)-u('pp',y));if(rest[0])L.push({t:'one',id:rest[0],n:Math.floor(u('n')*TALK.length)});return L}
/* three ways to answer, the fitting one always among them */
const answers=(id,n,seed)=>{const fit=PEOPLE[id][3],o=KIND.filter(x=>x!==fit).sort((a,b)=>hash(seed,id,n,a)-hash(seed,id,n,b)).slice(0,2);return [fit,...o].sort((a,b)=>hash(seed,'o',id,n,a)-hash(seed,'o',id,n,b)).map(x=>({k:x,l:TALK[n][1+KIND.indexOf(x)]}))};
const leadFor=(k,ids,u)=>{const busy=new Set([...k.leads.map(l=>l.id),...k.hist.slice(-12).map(h=>h[0]),...k.hist.map(h=>h[0]).filter(x=>LEADS[x]?.[9])])   /* nobody is told the same secret twice */,L=Object.keys(LEADS).filter(x=>ids.includes(LEADS[x][0])&&!busy.has(x));return L.length?L[Math.floor(u*L.length)]:null};
const api={PEOPLE,NATURE,TALK,KIND,YES,NOPE,GROUPS,CALLS,LEADS,HABITS,HOUSES,CHILD,MOM,PET,NAMES,PETS,level,fill,jo,hash,chanceOf,feel,roll,back,stakes,blank,bump,has,close,drift,agenda,answers,leadFor,grownUp};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,mon=()=>T().m;
const K=()=>T().k??=blank(mon(),T().aff||{},T().f||{}),seed=()=>Ds().state().seed,u=(...a)=>hash(seed(),...a),hab=h=>has(S.turn?.k,h);
const NOFOOT='<span hidden></span>';   // a choice is the only way on
const J=k=>`<i data-juice="${k}" hidden></i>`,quote=t=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>`,FX=d=>`<p class="mo-fx">${Mo().FXhtml(d)}</p>`;
const won=n=>{const a=Math.abs(Math.round(n)),e=Math.floor(a/10000),r=a%10000;return (e?e+'억'+(r?' ':''):'')+(r||!e?r.toLocaleString()+'만':'')+' 원'};
const btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,close_=(a,l)=>`<button class="qk-close" data-action="${a}">${l}</button>`;
const on=()=>btn('dsNext',Ds().pending()?'계속 ▶':Ds().out()?'돌아가기 ▶':'집무실로 ▶');
const opt=(a,i,l,sub='',dis)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${dis?'disabled':''}><span><span>${esc(l)}</span>${sub?`<b>${esc(sub)}</b>`:''}</span></button>`;
const ring=(id,cls='')=>`<span class="ca-ring ${cls}" style="--p:${Math.round(K().v[id]??26)}"><img src="./art/people/${PEOPLE[id][2]}.webp" alt="${esc(PEOPLE[id][0])}"></span>`;
const face=(id,sub)=>`<div class="j-face mo-talk">${ring(id,'huge')}<div><b>${esc(PEOPLE[id][0])}</b><small>${esc(sub||PEOPLE[id][1])}</small><small class="ci-lv">${level(K().v[id]??26)}</small></div></div>`;
const apply=fx=>{const d=Mo().change(T().st,fx||{});return d},note=x=>{const k=K();k.yl.push([mon(),x]);k.yl=k.yl.slice(-40)},push=(...q)=>Ds().state().q.push(['c',...q]);
const seen=(id,n)=>bump(K(),id,n+(n>0?(hab('stay')?3:0)+(Mo().node('p1')?3:0):0),mon());
const child=(t,c=K().child)=>String(t).replace(/\{C(?:\|([^}]+))?\}/g,(_,j)=>c.name+(j?jo(c.name,j):'')),pet=t=>String(t).replace(/\{P(?:\|([^}]+))?\}/g,(_,j)=>K().pet.name+(j?jo(K().pet.name,j):''));
/* ---- the month passes */
function month(){const t=T();if(!t||t.pre||S.ended||!S.run?.n)return;const k=K(),f=t.f;
 for(let m=k.m+1;m<=t.m;m++){k.m=m;for(const id of drift(k,m))push('drift',id);
  if(k.ag&&k.ag.m<m&&!k.ag.shut){k.ag.shut=1;for(const x of k.ag.L)if(x.t==='call'&&!x.done&&!hab('pardon')){k.v[x.id]=cap(k.v[x.id]-9,0,100);k.miss=[m,x.id,CALLS[x.n][0]]}}
  for(const l of k.leads)if(l.due<=m&&!l.up){l.up=1;push('lead',l.id)}
  root.VerdictMarket?.month(m);root.VerdictLove?.month(m);root.VerdictWager?.month();bills(k);debtMonth(k);let s=HOUSES[k.house][3]-(k.pet&&!k.pet.gone?2:0)-(hab('walk')?2:0)-(hab('quiet')?2:0);if(m>8&&!Object.values(k.v).some(v=>v>=50))s+=3;if(s)t.st.stress=cap(t.st.stress+s,0,100);
  if(k.mom<3&&m>=MOM[k.mom][0]){push('mom',k.mom);k.mom++}
  if(!k.pet&&m>=PET[0][0]&&!k.petAsk){k.petAsk=1;push('stray')}else if(k.pet&&!k.pet.gone&&k.pet.n<PET.length&&m-k.pet.m>=PET[k.pet.n][0]-PET[0][0]){push('pet',k.pet.n);k.pet.n++}
  if(f.married&&!S.couple&&!k.child&&!k.childAsk&&m>=16){k.childAsk=1;push('baby')}else if(k.child&&k.child.n<CHILD.length&&m-k.child.m>=CHILD[k.child.n][0]*12){push('child',k.child.n);k.child.n++}
  if(m%12===10)push('album',2027+Math.floor((m+2)/12))}
 for(const [s,tiers] of Object.entries(HABITS)){const i=[50,75].findIndex((v,i)=>t.st[s]>=v&&!(k.hd??={})[s+i]);if(i>=0){k.hd[s+i]=1;push('habit',s,i);break}}}
const TITLE={drift:q=>PEOPLE[q[2]][0],lead:()=>'소스의 결과',mom:q=>MOM[q[2]][1],stray:()=>PET[0][1],pet:q=>PET[q[2]][1],baby:()=>'둘이 앉은 식탁',child:q=>CHILD[q[2]][1],album:q=>`${q[2]}년 사진첩`,habit:()=>'몸에 밴 버릇',sold:()=>'집을 내놓은 날',broke:()=>'접수 번호 41번',clear:()=>'빚을 다 갚은 날',tip:q=>LEADS[q[2]][1]};
const far=q=>/^mk/.test(q[1])?root.VerdictMarket:/^lv/.test(q[1])?root.VerdictLove:/^wg/.test(q[1])?root.VerdictWager:null;
const title=q=>far(q)?far(q).title(q):TITLE[q[1]]?.(q)||'소식',sub=q=>far(q)?far(q).sub(q):({lead:'돈이 돌아왔을까',album:'한 해의 끝',habit:'하나를 골라요',tip:'소스',sold:'빚',broke:'빚',clear:'빚',drift:'멀어지는 사람'}[q[1]]||'집');
const top=()=>{const q=Ds().state().q[0];return q?.[0]==='c'?q:null},shift=()=>Ds().state().q.shift();
function show(q){if(far(q))return far(q).show(q);const k=K(),fn={
 drift:()=>{const id=q[2];modal(PEOPLE[id][0],`${J('echo')}${face(id)}<p class="fi-lead">${esc(fill('{N|과} 마지막으로 얘기한 게 언제인지 모르겠습니다. 번호를 띄워 놓고 한참 봅니다.',PEOPLE[id][0]))}</p><div class="qk-opts">${opt('ciDrift',0,'먼저 전화한다')}${opt('ciDrift',1,'그냥 둔다','다시 보기 어려워요')}</div>`,'<p class="se-note">사람은 가만히 두면 멀어져요</p>')},
 lead:()=>showBack(q),tip:()=>showLead(q[2]),
 mom:()=>{const e=MOM[q[2]];modal(e[1],`${J('witness')}<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${q[2]?'f3-3':'f2-7'}.webp" alt=""></span><div><b>엄마</b><small>${q[2]===2?'':'분식집 주인'}</small></div></div><p class="fi-lead">${esc(e[2])}</p><div class="qk-opts">${opt('ciMom',0,e[3][0])}${opt('ciMom',1,e[4][0],e[5]?`${won(e[5]*5)}쯤 들어요`:'')}</div>`,NOFOOT)},
 stray:()=>modal(PET[0][1],`${J('echo')}<p class="fi-lead">${esc(PET[0][2])}</p><div class="qk-opts">${PETS.map((n,i)=>opt('ciPet',i,`집에 데려간다. 이름은 ‘${n}’`)).join('')}${opt('ciPet',9,'보호소에 전화한다')}</div>`,'<p class="se-note">같이 살면 매달 마음이 조금 풀려요</p>'),
 pet:()=>{const e=PET[q[2]];modal(pet(e[1]),`${J('echo')}<p class="fi-lead">${esc(pet(e[2]))}</p><div class="qk-opts">${e.slice(3).map((c,i)=>opt('ciPetDo',i,c[0])).join('')}</div>`,NOFOOT)},
 baby:()=>modal('둘이 앉은 식탁',`${J('witness')}<p class="fi-lead">${esc(fill('{N|이} 숟가락을 놓고 말합니다. “우리, 셋이 되는 건 어때.” 창밖에 첫눈이 옵니다.',root.VerdictPrologue.LOVE[T().f.lover]?.[0]||'옆 사람'))}</p><div class="qk-opts">${opt('ciBaby',0,'좋다고 한다')}${opt('ciBaby',1,'아이를 입양하자고 한다')}${opt('ciBaby',2,'둘이 오래 살자고 한다')}</div>`,NOFOOT),
 child:()=>{const e=CHILD[q[2]];modal(e[1],`${J('echo')}<p class="qk-tag ci-src">${esc(k.child.name)} · ${e[0]}살</p><p class="fi-lead">${esc(child(e[2]))}</p><div class="qk-opts">${[e[3],e[4]].map((c,i)=>opt('ciChild',i,child(c[0]))).join('')}</div>`,NOFOOT)},
 sold:()=>modal('집을 내놓은 날',`${J('exclude')}<p class="fi-lead">부동산에서 사람이 와서 문고리를 돌려 봅니다. 열고 닫고 열고 닫고. 도형 선배가 전화로 말합니다. “급하면 2할은 깎아야 해.” 이삿짐은 처음보다 상자가 많습니다.</p><p class="small">남은 빚 ${won(k.debt)}</p>`,btn('ciClear','열쇠를 넘긴다 ▶')),
 broke:()=>modal('접수 번호 41번',`${J('verdict')}<p class="fi-lead">개인회생 신청서를 씁니다. 직업 칸에서 손이 멈춥니다. 창구 직원이 나를 알아보고 못 본 척합니다. 번호표는 41번입니다. 판사석에서 보던 줄에 처음 서 봅니다.</p><p class="small">빚이 줄어드는 대신 기록이 남아 인사 때 따라다녀요.</p>`,btn('ciClear','서류를 낸다 ▶')),
 clear:()=>modal('빚을 다 갚은 날',`${J('order')}<p class="cr-result">통장에 0원이 찍혔습니다. 0원이 이렇게 반가운 줄 몰랐습니다. 순대국을 시켰습니다. 특으로요.</p>`,btn('ciClear','한 숟갈 뜬다 ▶')),
 habit:()=>{const [,,s,i]=q,L=HABITS[s][i],[n,c]=Mo().STAT[s];modal('몸에 밴 버릇',`${J('season')}<p class="qk-tag" style="background:${c};color:#14181f">${n} ${i?75:50}</p><p class="fi-lead">이쯤 되면 버릇이 하나 생깁니다. 하나만 고를 수 있고, 평생 갑니다.</p><div class="cr-powers">${L.map(([id,a,b],j)=>`<button type="button" data-action="ciHabit" data-i="${j}" style="--i:${j}"><b>${a}</b><span>${b}</span></button>`).join('')}</div>`,NOFOOT)},
 album:()=>{const L=lines(q[2]);modal(`${q[2]}년 사진첩`,`${J('season')}<p class="fi-lead">${L.length?'한 해가 끝나 갑니다. 사진첩에는 한 장만 넣을 수 있습니다.':'조용한 한 해였습니다. 사진첩 한 칸이 비어 있습니다.'}</p>${grew()}<div class="qk-opts">${L.map((x,i)=>opt('ciPhoto',i,x)).join('')}</div>`,L.length?'<p class="se-note">고른 장면은 마지막 날 다시 봐요</p>':btn('ciPhoto','빈칸으로 둔다 ▶','data-i="-1"'))}}[q[1]];if(!fn){shift();return Ds().next()}fn()}
/* ---- answers */
function drifted(i){const q=top();if(q?.[1]!=='drift')return;shift();const id=q[2],n=PEOPLE[id][0],ok=i===0&&u('dr',id,mon())<.5+T().st.heart*.004;let txt;
 if(ok){K().v[id]=48;K().last[id]=mon();K().peak[id]=48;txt='신호가 일곱 번 갔습니다. “…어, 안 그래도 나도 번호 보고 있었어.” 두 시간을 통화했습니다. 귀가 뜨거웠습니다.'}else{K().gone[id]=mon();txt=i===0?'없는 번호라고 나왔습니다. {N|이} 이사한 것도 몰랐습니다.':'번호를 지우지는 않았습니다. 전화하지도 않았습니다. {N}의 이름은 연락처 맨 밑으로 내려갔습니다.'}
 const d=apply(ok?{stress:-8,heart:3}:{stress:6});save();modal(n,`${J(ok?'echo':'flip')}${quote(fill(txt,n))}${FX(d)}`,on())}
function mom(i){const q=top();if(q?.[1]!=='mom')return;shift();const e=MOM[q[2]],c=e[3+i];if(i&&e[5]){S.cash-=e[5]*5;owe()}const d=apply(c[2]);if(q[2]===2)K().momGone=1;note(e[1]==='벽에 붙은 종이'?'엄마의 상자를 열었다':`엄마: ${c[0]}`);save();modal(e[1],`${J('echo')}${quote(c[1])}${FX(d)}`,on())}
function adopt(i){if(top()?.[1]!=='stray')return;shift();if(i===9){const d=apply({stress:4});save();return modal('빈 자리',`${J('echo')}${quote('보호소 차가 왔습니다. 개는 차 뒷유리로 이쪽을 봤습니다. 이튿날 퇴근할 때 뒷문을 한 번 돌아봤습니다.')}${FX(d)}`,on())}
 K().pet={name:PETS[i],m:mon(),n:1};const d=apply({stress:-14,heart:4});note(`${PETS[i]}를 집에 데려온 날`.replace('를',jo(PETS[i],'을')));save();modal(PETS[i],`${J('order')}${quote(`${PETS[i]}${jo(PETS[i],'은')} 현관에서 신발 냄새를 전부 맡고 내 구두 위에 엎드렸습니다. 사흘 만에 처음으로 잤습니다. 나도요.`)}${FX(d)}`,on())}
function petDo(i){const q=top();if(q?.[1]!=='pet')return;const e=PET[q[2]],c=e[3+i];if(!c)return;shift();const d=apply(c[2]);if(q[2]===PET.length-1)K().pet.gone=mon();note(pet(`{P}: ${e[1]}`));save();modal(e[1],`${J('echo')}${quote(pet(c[1]))}${FX(d)}`,on())}
function baby(i){if(top()?.[1]!=='baby')return;if(i<2&&!K().babyHow){K().babyHow=i+1;return modal('이름을 지어요',`${J('order')}<p class="fi-lead">${i?'서류에 도장을 스물세 번 찍었습니다. 아이가 내 손가락을 잡았습니다. 놓지 않습니다.':'새벽 네 시 십이 분. 울음소리가 복도까지 들렸습니다. 손가락이 열 개인지 세 번 셌습니다.'}</p><div class="qk-opts">${NAMES.map((n,j)=>opt('ciName',j,n)).join('')}</div>`,NOFOOT)}
 shift();const d=apply({stress:-8,heart:3});save();modal('둘이 앉은 식탁',`${J('echo')}${quote('“그럼 우리, 늙어서도 이 식탁에 앉자.” 식탁은 그 뒤로 두 번 바꿨습니다. 앉는 자리는 그대로입니다.')}${FX(d)}`,on())}
function named(i){if(top()?.[1]!=='baby'||!K().babyHow||!NAMES[i])return;shift();K().child={name:NAMES[i],m:mon(),n:0,b:50};const d=apply({heart:8,stress:6});note(`${NAMES[i]}${jo(NAMES[i],'이')} 온 날`);save();modal(NAMES[i],`${J('verdict')}${quote(`${NAMES[i]}. 이름을 세 번 불러 봤습니다. 판결문에 쓰던 이름들과는 소리가 달랐습니다.`)}${FX(d)}`,on())}
function kid(i){const q=top();if(q?.[1]!=='child')return;const e=CHILD[q[2]],c=e[3+i];if(!c)return;shift();const k=K();k.child.b=cap(k.child.b+c[2],0,100);const d=apply(c[3]);note(child(`{C} ${e[0]}살, ${e[1]}`));save();modal(e[1],`${J('echo')}${quote(child(c[1]))}<p class="ca-up">${esc(child(c[2]>0?'{C|과} 조금 더 가까워졌어요':'{C|이} 조금 멀어졌어요'))}</p>${FX(d)}`,on())}
function habit(i){const q=top();if(q?.[1]!=='habit')return;const h=HABITS[q[2]][q[3]][i];if(!h)return;shift();K().hab.push(h[0]);if(h[0]==='nose')Ds().state().nose=1;save();modal(h[1],`${J('order')}<p class="cr-result">${esc(h[2])}</p>`,on())}
/* the year: what happened, what grew */
const lines=y=>{const k=K(),a=(y-2027)*12-2,L=k.yl.filter(([m])=>m>=a-1).map(x=>x[1]),n=(S.run?.n||0)-(k.y0?.n||0);if(n>0)L.unshift(`판결을 ${n}번 내린 해`);return [...new Set(L)].slice(-4)};
const grew=()=>{const a=K().y0?.st,b=T().st;if(!a)return '';const d={};for(const s of Object.keys(Mo().STAT))d[s]=b[s]-a[s];return `<p class="small ca-tip">1년 동안 이만큼 자랐어요</p>${FX(d)}`};
function photo(i){const q=top();if(q?.[1]!=='album')return;const L=lines(q[2]),x=L[i];shift();const k=K();if(x)k.photos.push([q[2],x]);k.photos=k.photos.slice(-45);k.y0={n:S.run?.n||0,st:{...T().st}};k.yl=[];save();Ds().next()}
/* ================= a month's invitations ================= */
const cost=()=>1;
function invites(){const k=K(),m=mon();if(!k.ag||k.ag.m!==m)k.ag={m,L:agenda(k,m,seed())};return k.ag.L}
const nameOf=x=>x.t==='group'?GROUPS[x.id][0]:x.t==='call'?`${PEOPLE[x.id][0]} · ${CALLS[x.n][0]}`:PEOPLE[x.id][0];
function openAgenda(old){const k=K(),L=invites(),t=T(),miss=k.miss?.[0]===t.m?k.miss:null;ui.ciOld=old||ui.ciOld||null;save();
 modal('이번 달 약속',`${J('echo')}${miss?`<p class="small mo-end">지난달 ${esc(PEOPLE[miss[1]][0])}의 ${esc(miss[2])}에 못 갔어요. 조금 서운해한답니다.</p>`:''}<div class="qk-opts">${L.map((x,i)=>`<button class="qk-opt ci-in" style="--i:${i}" data-action="ciGo" data-i="${i}" ${x.done||t.ap<cost()?'disabled':''}>${x.t==='group'?`<span class="ci-pair">${GROUPS[x.id][2].map(id=>ring(id)).join('')}</span>`:ring(x.id)}<span><span>${esc(nameOf(x))}</span><b>${x.done?'다녀왔어요':x.t==='group'?esc(GROUPS[x.id][1])+(GROUPS[x.id][3]?` · 회비 ${GROUPS[x.id][3]}만 원`:''):x.t==='call'?'안 가면 서운해해요':esc(level(k.v[x.id]))}</b></span></button>`).join('')}${ui.ciOld&&!Ds().out()?ui.ciOld:''}</div><p class="small ca-tip">하나에 ${t.len||3}일 · ${t.ap}번 남음. 다 갈 수는 없어요.</p>`,close_('hubGo','그만두기'))}
function begin(i){const x=invites()[i];return x&&!x.done&&T().ap>=cost()?x:null}
function go(i){const x=begin(i);if(!x)return;ui.ci=i;if(x.t==='group'){const G=GROUPS[x.id],s=G[4][(T().log['g_'+x.id]||0)%3];return modal(G[0],`${J('witness')}<div class="ci-pair big">${G[2].map(id=>ring(id,'huge')).join('')}</div><p class="fi-lead">${esc(s[0])}</p><div class="qk-opts">${s.slice(1).map((c,j)=>opt('ciPick',j,c[0],c[5]?`${c[5]}만 원`:'')).join('')}</div>`,close_('ciAgenda','다른 약속 보기'))}
 const n=PEOPLE[x.id][0];if(x.t==='call'){const c=CALLS[x.n];return modal(c[0],`${J('witness')}${face(x.id)}<p class="fi-lead">${esc(fill(c[1],n))}</p><div class="qk-opts">${opt('ciPick',0,'간다',c[3]?`봉투 ${c[3]}만 원`:'')}${opt('ciPick',1,'봉투만 보낸다',`${Math.max(10,c[3])}만 원 · 날짜는 안 들어요`)}</div>`,close_('ciAgenda','다른 약속 보기'))}
 const A=answers(x.id,x.n,seed()+x.n);modal(n,`${J('witness')}${face(x.id)}<p class="fi-lead">${esc(fill(TALK[x.n][0],n))}</p><div class="qk-opts">${A.map((a,j)=>opt('ciPick',j,a.l)).join('')}</div>`,`<p class="se-note">${K().known[x.id]?esc(NATURE[PEOPLE[x.id][3]]):'이 사람은 어떤 말을 좋아할까요?'}</p>`)}
const rest=()=>{if(!invites().some(x=>!x.done))T().done[Ds().out()?'meet2':'meet']=1};
const again=()=>invites().some(x=>!x.done)&&T().ap>=cost()?`<div class="t4-stack">${on()}${close_('ciAgenda','다른 약속도 간다')}</div>`:on();
function picked(j){const x=begin(ui.ci),k=K(),t=T();if(!x)return;let body,fx,up='',ids,n;
 if(x.t==='group'){const G=GROUPS[x.id],c=G[4][(t.log['g_'+x.id]||0)%3][1+j];if(!c)return;S.cash-=G[3]+(c[5]||0);ids=G[2];for(const id of ids)seen(id,c[2]+(c[4]?.[id]||0));t.log['g_'+x.id]=(t.log['g_'+x.id]||0)+1;body=c[1];fx=c[3];n=G[0];up=ids.map(id=>PEOPLE[id][0]).join(', ')+' · 얼굴을 봤어요';note(`${G[0]}: ${c[0]}`);if(x.id==='golf'&&++k.golf===3)Ds().plant(Ds().state(),'golf',Ds().yr())}
 else if(x.t==='call'){const c=CALLS[x.n];n=PEOPLE[x.id][0];if(j===1){x.done=1;S.cash-=Math.max(10,c[3]);seen(x.id,1);rest();save();return modal(c[0],`${J('echo')}${quote(fill('{N}에게 문자가 왔습니다. ‘바쁜데 고마워.’ 마침표까지 찍혀 있었습니다.',n))}`,again())}S.cash-=c[3];seen(x.id,c[2]);body=fill(c[4],n);fx=c[5];up=`${n}${jo(n,'과')} 더 가까워졌어요`;ids=[x.id];note(`${n}의 ${c[0]}에 간 날`)}
 else{const a=answers(x.id,x.n,seed()+x.n)[j];if(!a)return;n=PEOPLE[x.id][0];const ok=a.k===PEOPLE[x.id][3],L=(ok?YES:NOPE)[a.k];seen(x.id,ok?13:-4);if(ok)k.known[x.id]=1;body=fill(L[Math.floor(u('l',x.id,t.m)*L.length)],n);fx=ok?{stress:-6,heart:3}:{stress:3};up=ok?`${n} · ${NATURE[a.k]}`:`${n}${jo(n,'이')} 바라던 말이 아니었나 봐요`;ids=[x.id];if(ok)note(`${n}${jo(n,'과')} 오래 얘기한 날`)}
 x.done=1;Mo().spend(cost(),'meet');const d=apply(fx);const pool=[...ids,...(x.t==='group'?Object.keys(k.v).filter(id=>k.v[id]>=55&&!k.gone[id]):[])],r=u('lead',t.m,ui.ci),lead=x.t!=='call'&&t.m-(k.leadAt??-9)>=3&&r<(x.t==='group'?.5:.3)+(hab('table')?.25:0)?leadFor(k,pool,u('which',t.m,ui.ci)):null,loan=!lead&&x.t==='one'&&k.v[x.id]>=38&&r>.86&&!k.leads.some(l=>l.id==='loan:'+x.id);
 if(lead)k.leadAt=t.m;rest();save();modal(n,`${J('echo')}${quote(body)}<p class="ca-up">${esc(up)}</p>${FX(d)}`,lead?btn('ciLead',esc(fill('{N|이} 목소리를 낮춥니다 ▶',PEOPLE[LEADS[lead][0]][0])),`data-k="${lead}"`):loan?btn('ciLoan','그런데 말이야… ▶',`data-k="${x.id}"`):again())}
/* ---- somebody knows something */
const pOf=id=>{const L=LEADS[id];return chanceOf(L,K().v[L[0]]??40,T().st.insight)};
function showLead(id){const L=LEADS[id],q=top();if(!L)return;if(q?.[1]==='tip'){shift();save()}const p=pOf(id),st=stakes(S.cash),who=PEOPLE[L[0]];ui.lead=id;
 modal(L[1],`${J('evidence')}<p class="qk-tag ci-src">소스</p>${who?face(L[0]):''}<p class="fi-lead">${esc(L[2])}</p><div class="ds-goal"><div><small>잘되면 ${L[4]}배쯤 · ${L[6]}달 뒤</small><b>${hab('eye')?'될 확률':esc(feel(p))}</b></div>${hab('eye')?`<div class="ds-dial" style="--p:${p}"><b>${p}</b><small>%</small></div>`:''}</div>${L[5]<0?`<p class="small ci-warn">보증을 서야 해요. 망하면 넣은 돈에 ${Math.round(-L[5]*100)}%를 더 물어요.</p>`:''}${L[9]&&T().st.insight>=45?'<p class="small ci-warn">들으면 안 되는 얘기를 들은 것 같아요.</p>':''}<div class="qk-opts">${st.map((a,i)=>opt('ciStake',i,`${won(a)} 넣는다`,i?'크게 걸어요':'조금만')).join('')}${opt('ciStake',9,'흘려듣는다')}</div>`,`<p class="se-note">가진 돈 ${won(S.cash)}</p>`)}
function stake(i){const id=ui.lead,L=LEADS[id];if(!L)return;ui.lead=null;const a=stakes(S.cash)[i];if(i===9||!a){save();return Ds().next()}const k=K();if(k.leads.some(l=>l.id===id))return Ds().next();S.cash-=a;k.leads.push({id,amt:a,p:pOf(id),m:mon(),due:mon()+L[6]});if(L[9])Ds().plant(Ds().state(),L[9],Ds().yr());save();
 modal(L[1],`${J('order')}${quote(`${won(a)}을 보냈습니다. ${L[6]}달 뒤에 알게 됩니다. 그때까지는 아무도 모릅니다.`)}`,on())}
function askLoan(id){const n=PEOPLE[id]?.[0];if(!n)return;ui.loan=id;const a=Math.max(200,stakes(S.cash)[0]||0);modal(n,`${J('witness')}${face(id)}<p class="fi-lead">${esc(fill(`{N|이} 컵만 돌립니다. “${won(a)}만… 아니, 못 들은 걸로 해.”`,n))}</p><div class="qk-opts">${opt('ciLend',0,'빌려준다',`${won(a)}`,S.cash<a)}${opt('ciLend',1,'갚지 말라고 하고 준다',`${won(a)}`,S.cash<a)}${opt('ciLend',2,'못 빌려준다고 한다')}</div>`,NOFOOT)}
function lend(i){const id=ui.loan,n=PEOPLE[id]?.[0],k=K();if(!n)return;ui.loan=null;const a=Math.max(200,stakes(S.cash)[0]||0);if(i<2&&S.cash<a)return;let x,d;if(i===0){S.cash-=a;k.leads.push({id:'loan:'+id,amt:a,p:cap(Math.round(38+k.v[id]*.5),20,90),m:mon(),due:mon()+8});seen(id,6);x='{N|이} 종이에 차용증을 쓰려고 했습니다. 됐다고 했습니다. 그래도 썼습니다. 글씨가 떨렸습니다.';d={stress:2}}else if(i===1){S.cash-=a;seen(id,16);x='{N|이} 아무 말도 못 했습니다. 헤어지고 10분 뒤 문자가 왔습니다. ‘평생 갚을게.’ 갚지 말라니까요.';d={heart:5}}else{seen(id,-10);x='“그치. 미안.” {N|이} 먼저 일어났습니다. 계산은 이미 해 뒀더군요.';d={stress:6}}
 const e=apply(d);save();modal(n,`${J('echo')}${quote(fill(x,n))}${FX(e)}`,on())}
/* ---- and it comes back, or it does not */
function showBack(q){const k=K(),l=k.leads.find(v=>v.id===q[2]&&v.up);if(!l){shift();return Ds().next()}const loan=l.id.startsWith('loan:'),id=loan?l.id.slice(5):LEADS[l.id][0],n=PEOPLE[id]?.[0],L=loan?null:LEADS[l.id],kind=l.kind??=loan?(u('ln',l.id,l.m)*100<l.p?'win':'lose'):roll(L,l.p,u('roll',l.id,l.m)),got=loan?(kind==='win'?l.amt:0):back(L,kind,l.amt,hab('calc')),gain=got-l.amt;
 const text=loan?(kind==='win'?fill('{N|이} 봉투를 내밉니다. 이자라며 고구마 한 상자도 들고 왔습니다. 봉투 귀퉁이에 ‘고마워’가 두 번 적혀 있습니다.',n):fill('{N}의 번호가 바뀌었습니다. 바뀐 번호는 아무도 모른다고 합니다. 차용증 글씨는 아직도 떨리고 있습니다.',n)):kind==='win'?L[7]:kind==='lose'?L[8]:'넣은 만큼만 돌아왔습니다. 그동안 마음 졸인 값은 누가 주나 싶었습니다.';
 modal(loan?'빌려준 돈':L[1],`${J(kind==='win'?'verdict':kind==='lose'?'exclude':'echo')}<div class="j-stamped"><span class="j-stamp ${kind==='win'?'use':kind==='lose'?'exclude':'conditional'}" data-c="${kind==='win'?'green':kind==='lose'?'red':'gold'}">${loan?(kind==='win'?'갚음':'떼임'):kind==='win'?'대박':kind==='lose'?'망함':'본전'}</span></div>${quote(text)}<p class="ci-money ${gain>0?'up':gain<0?'down':''}">${gain>0?'+':gain<0?'−':''}${won(gain)}</p>${loan||!n||kind==='even'?'':`<div class="qk-opts">${kind==='win'?opt('ciAfter',0,'다 불러서 한턱낸다',`${won(Math.max(10,gain*.1))}`)+opt('ciAfter',1,'조용히 넣어 둔다'):opt('ciAfter',0,fill('{N}에게 괜찮다고 한다',n))+opt('ciAfter',1,'얼마라도 돌려 달라고 한다')}</div>`}`,loan||!n||kind==='even'?btn('ciAfter','알겠다 ▶','data-i="8"'):NOFOOT)}
function settled(i){const q=top(),k=K(),l=q?.[1]==='lead'&&k.leads.find(v=>v.id===q[2]&&v.up);if(!l?.kind)return;shift();const loan=l.id.startsWith('loan:'),id=loan?l.id.slice(5):LEADS[l.id][0],L=loan?null:LEADS[l.id],n=PEOPLE[id]?.[0];let got=loan?(l.kind==='win'?l.amt:0):back(L,l.kind,l.amt,hab('calc')),gain=got-l.amt,x='',d={};
 k.leads=k.leads.filter(v=>v!==l);k.hist.push([l.id,l.kind,gain]);k.hist=k.hist.slice(-60);if(loan){l.kind==='win'?seen(id,10):(k.gone[id]=mon(),k.v[id]=5)}
 if(i===0&&l.kind==='win'){const c=Math.max(10,Math.round(gain*.1));got-=c;const g=Object.values(GROUPS).find(G=>G[2].includes(id));for(const a of new Set([id,...(g?.[2]||[]),'jaeha','haneul']))if(!k.gone[a])seen(a,a===id?12:7);x='고깃집 불판이 여섯 번 바뀌었습니다. 다들 내 이름 대신 ‘회장님’이라고 불렀습니다. 하룻밤만요.';d={fame:3,stress:-8}}
 else if(i===1&&l.kind==='win'){seen(id,-2);x='통장을 덮었습니다. 아무에게도 말하지 않았는데 다들 아는 것 같았습니다.';d={stress:-3}}
 else if(i===0&&l.kind==='lose'){seen(id,11);x='{N|이} 전화기 너머에서 한참 말이 없었습니다. “너한테는 꼭 갚는다.” 돈 얘기가 아니었습니다.';d={heart:5,stress:5}}
 else if(i===1&&l.kind==='lose'){seen(id,-24);got+=Math.round(l.amt*.2);x='다음 날 돈이 들어왔습니다. 5분의 1이었습니다. 보낸 사람 이름 칸에 {N}이 아니라 ‘정산’이라고 적혀 있었습니다.';d={stress:7}}
 S.cash+=got;owe();if(L?.[9]&&l.kind==='win')k.dirty=(k.dirty||0)+got;note(`${loan?'빌려준 돈':L[1]}: ${l.kind==='win'?(loan?'돌려받음':'대박'):l.kind==='lose'?(loan?'떼임':'망함'):'본전'}`);if(l.kind==='win'&&['book','channel','film','school'].includes(l.id))d.fame=(d.fame||0)+8;if(l.kind==='lose')d.stress=(d.stress||0)+4;const e=apply(d);save();if(!x&&!Object.keys(e).length)return Ds().next();modal(n||L[1],`${J('echo')}${x?quote(fill(x,n)):''}${FX(e)}`,on())}
/* ================= my people, my room ================= */
function people(){const k=K(),L=Object.keys(k.met).sort((a,b)=>!!k.gone[a]-!!k.gone[b]||k.v[b]-k.v[a]);return `<div class="mo-book ci-ppl">${L.map(id=>`<div class="${k.gone[id]?'un':''}">${ring(id,'huge')}<b>${PEOPLE[id][0]}</b><small>${k.gone[id]?'연락이 끊겼어요':level(k.v[id])}</small>${k.known[id]&&!k.gone[id]?`<small class="ci-n">${NATURE[PEOPLE[id][3]]}</small>`:''}</div>`).join('')}</div>`}
const KEEP=()=>{const f=T().f,k=K(),a=T().aff||{},t=T().tale,L=[],add=(c,n,x)=>c&&L.push([n,x]);add(f.dad,'8만 4천 원 영수증','아빠의 마지막 손님은 나였다');add(f.f_seven||f.seven,'7분이 빈 기록','처음으로 진 게 후련했던 날');add(!f.married&&f.love,'열쇠고리','열쇠는 돌려줬고 고리만 남았다');add(f.married,'열쇠 두 개','하나는 빈집이었다');add(t.includes('drawer'),'얼어붙은 저수지 사진','뒷면: 내가 틀렸다');add(t.includes('letter'),'천 원짜리 한 장','코코아값, 이자까지');add((a.sori||0)>=3,'별 다섯 개','하나는 나중에 받았다');add((a.jinsol||0)>=3,'짝짝이 양말','급하게 나온 아이들의 것');add((a.oh||0)>=3,'삐뚤빼뚤한 식단표','오순금, 처음 쓴 이름');add((a.narae||0)>=3,'7초짜리 녹음','나래야, 밥은');add((a.danbi||0)>=3,'대본 한 장','손만 스무 장 그린 뒷면');add(k.v.jeongu>=60,'구조대 모자','다리가 사흘 떨렸다');add(k.v.eunju>=60,'이름 적힌 김치통','우리 판사님');add(k.v.dusik>=60,'버섯 도감','열한 개, 하나도 기억 안 남');add(k.pet?.gone,'빨간 목줄',`${k.pet?.name}, 마지막 퇴근`);add(k.child?.n>0,'작은 신발 한 켤레',`${k.child?.name}의 첫걸음`);add(k.momGone,'종이가 든 상자','뒷면마다: 우리 애');add(k.hist.some(h=>h[0]==='painting'),'이름 없던 그림','볼수록 좋다');add(k.hist.some(h=>h[0]==='book'&&h[1]==='lose'),'내 책 2,700권','책갈피는 예쁘다');add((T().been||[]).length>=5,'기차표 묶음',`${(T().been||[]).length}군데`);return L};
/* a house costs what the year says (2027 = the price in the table) */
const houseCost=n=>{const M=root.VerdictMarket;return M?M.round(HOUSES[n][2]*M.index('home',M.year())/M.index('home',2027)):HOUSES[n][2]},stepUp=k=>houseCost(k.house+1)-houseCost(k.house);
function room(){const k=K(),h=HOUSES[k.house],nx=HOUSES[k.house+1],keep=KEEP(),habs=Object.entries(HABITS).flatMap(([s,t])=>t.flat().filter(x=>k.hab.includes(x[0])).map(x=>[Mo().STAT[s],x])),r=k.leads.filter(l=>!l.up);
 modal('내 방',`${J('echo')}<div class="ci-house h${k.house}">${house(k.house,k.pet&&!k.pet.gone,k.child)}<div><b>${h[0]}</b><small>${h[1]}</small></div></div><div class="ci-cash"><span><small>가진 돈</small><b>${won(S.cash)}</b></span>${nx?`<button type="button" data-action="ciHouse" ${S.cash<stepUp(k)?'disabled':''}><small>${nx[0]}</small><b>${won(stepUp(k))}</b></button>${S.cash<stepUp(k)&&S.cash>=stepUp(k)*.4&&!(k.loan>0)&&!(k.debt>0)?`<button type="button" class="wide" data-action="ciLoanHome"><small>모자란 돈은 은행에서 · 매달 이자 ${won(Dy().interest(0,stepUp(k)-Math.round(S.cash*.9)))}</small><b>대출을 끼고 산다</b></button>`:''}`:'<span><small>더 바랄 게 없어요</small><b>집</b></span>'}</div>
  ${k.debt>0?`<p class="small ci-warn">빚 ${won(k.debt)} · 이번 달 이자 ${won(Dy().interest(k.debt,0))}</p>`:''}<ul class="ci-list ci-bill"><li><b>한 달 살림</b><span>월급 ${won(S.salary||340)} · 생활비 ${won(145)}${upkeep(k)?` · 집과 식구 ${won(upkeep(k))}`:''}${k.loan>0?` · 집 대출 ${won(k.loan)}, 이자 ${won(Dy().interest(0,k.loan))}`:''}${root.VerdictMarket?.flow()?` · 차와 세놓은 집 ${root.VerdictMarket.won(root.VerdictMarket.flow())}`:''}${root.VerdictLove?.nature()?` · 배우자 ${root.VerdictMarket.won(root.VerdictLove.NAT[root.VerdictLove.nature()][3])}`:''}</span></li></ul>${r.length?`<h4>기다리는 소스</h4><ul class="ci-list">${r.map(l=>`<li><b>${esc(l.id.startsWith('loan:')?PEOPLE[l.id.slice(5)][0]+'에게 빌려준 돈':LEADS[l.id][1])}</b><span>${won(l.amt)} · ${Math.max(1,l.due-mon())}달 남음</span></li>`).join('')}</ul>`:''}
  <h4>몸에 밴 버릇</h4>${habs.length?`<ul class="ci-list">${habs.map(([[n,c],x])=>`<li style="border-left:5px solid ${c}"><b>${x[1]}</b><span>${x[2]}</span></li>`).join('')}</ul>`:'<p class="small">능력치가 50이 되면 버릇이 하나 생겨요.</p>'}
  ${k.child||k.pet?`<h4>식구</h4><ul class="ci-list">${k.child?`<li><b>${esc(k.child.name)}</b><span>${mon()-k.child.m<12?'아직 걷지 못해요':Math.floor((mon()-k.child.m)/12)+'살'}${k.child.n>=CHILD.length?' · '+grownUp(k.child.b)[1]:k.child.b>=65?' · 나를 잘 따라요':k.child.b<40?' · 요즘 말이 없어요':''}</span></li>`:''}${k.pet?`<li><b>${esc(k.pet.name)}</b><span>${k.pet.gone?'목줄은 서랍에 있어요':'현관에서 기다려요'}</span></li>`:''}</ul>`:''}
  <h4>버리지 못한 물건 ${keep.length}</h4>${keep.length?`<div class="ci-keep">${keep.map(([n,x])=>`<div><b>${esc(n)}</b><small>${esc(x)}</small></div>`).join('')}</div>`:'<p class="small">아직 서랍이 비어 있어요.</p>'}
  ${k.photos.length?`<h4>사진첩</h4><ol class="mo-past">${k.photos.slice().reverse().map(([y,x])=>`<li><small>${y}년</small><b>${esc(x)}</b></li>`).join('')}</ol>`:''}`,`<div class="t4-stack"><button class="btn outline full" data-action="hubGo">닫기</button>${close_('mkCase','진열장 보기')}${close_('achOpen',`업적 ${T().ach.length}개 보기`)}</div>`)}
/* the room drawn in place: bigger windows, warmer light, whoever lives there */
function house(n,dog,kid){const w=['#4b5468','#5b6272','#6d6552','#5e6d53'][n],win=[60,96,130,170][n];return `<svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="150" fill="${w}"/><rect y="112" width="360" height="38" fill="#7a5a3a"/><rect x="${180-win/2}" y="18" width="${win}" height="62" rx="4" fill="#182338"/><circle cx="${180+win/2-20}" cy="34" r="8" fill="#ffe9b0"/><path d="M180 18v62M${180-win/2} 49h${win}" stroke="#e8dcc0" stroke-width="3"/>${n?`<rect x="22" y="70" width="74" height="42" rx="8" fill="#a5564a"/><rect x="16" y="88" width="86" height="26" rx="8" fill="#8f463c"/>`:'<rect x="20" y="98" width="96" height="16" rx="5" fill="#c9bfa8"/>'}${n>1?'<rect x="286" y="28" width="52" height="84" fill="#5b4028"/><path d="M292 40h40M292 58h40M292 76h40M292 94h40" stroke="#d9b36a" stroke-width="7" stroke-dasharray="5 2"/>':''}${n>2?'<path d="M260 112v-46" stroke="#5b4028" stroke-width="6"/><circle cx="260" cy="56" r="24" fill="#5f8a4f"/><circle cx="252" cy="52" r="5" fill="#f08a3c"/><circle cx="268" cy="62" r="5" fill="#f08a3c"/>':''}<path d="M140 112h70v-14h-70z" fill="#9c7447"/><circle cx="196" cy="93" r="6" fill="#f0c869"/>${dog?'<ellipse cx="236" cy="122" rx="19" ry="9" fill="#e6c08a"/><circle cx="254" cy="116" r="8" fill="#e6c08a"/><path d="M217 120q-9-9-5-15" stroke="#e6c08a" stroke-width="4" fill="none"/>':''}${kid?'<circle cx="122" cy="90" r="9" fill="#f3d3b3"/><path d="M111 118q11-26 22 0z" fill="#6fa8ff"/>':''}<rect width="360" height="150" fill="#ffcf7a" opacity="${.05+n*.05}"/></svg>`}
function move(loan){const k=K(),nx=HOUSES[k.house+1],c=nx?stepUp(k):0;if(!nx)return;if(loan===true){if(k.loan>0||k.debt>0||S.cash>=c||S.cash<c*.4)return;const own=Math.round(S.cash*.9);k.loan=c-own;S.cash-=own}else{if(S.cash<c)return;S.cash-=c}k.house++;const d=apply({stress:-15,heart:2});note(`${nx[0]}으로 이사한 날`.replace('으로',(nx[0].charCodeAt(nx[0].length-1)-44032)%28?'으로':'로'));save();modal(nx[0],`${J('verdict')}<div class="ci-house">${house(k.house,k.pet&&!k.pet.gone,k.child)}</div>${quote(['','빨래를 널 데가 생겼습니다. 첫날 밤에는 방 두 개를 번갈아 가며 잤습니다.','문고리를 돌려 봤습니다. 열고 닫고 열고 닫고. 아무도 뭐라고 하지 않았습니다.','감나무에서 감이 하나 떨어졌습니다. 주웠습니다. 내 감입니다.'][k.house])}${FX(d)}`,btn('roomOpen','방을 둘러본다 ▶'))}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+(el?.dataset.i??0),f={ciAgenda:()=>openAgenda(),ciGo:()=>go(i),ciPick:()=>picked(i),ciLead:()=>showLead(el.dataset.k),ciStake:()=>stake(i),ciLoan:()=>askLoan(el.dataset.k),ciLend:()=>lend(i),ciAfter:()=>settled(i),ciDrift:()=>drifted(i),ciMom:()=>mom(i),ciPet:()=>adopt(i),ciPetDo:()=>petDo(i),ciBaby:()=>baby(i),ciName:()=>named(i),ciChild:()=>kid(i),ciHabit:()=>habit(i),ciPhoto:()=>photo(i),ciHouse:()=>move(),ciLoanHome:()=>move(true),ciClear:clearing,roomOpen:room}[a];if(f){e.preventDefault();f();return}return before(e)};
/* money below nothing is a debt: interest, a slice of the salary, sleep, and in the end the house */
const owe=()=>{const k=K();if(S.cash<0){k.debt=(k.debt||0)-S.cash;S.cash=0}};
/* what leaves every month by itself */
const Dy=()=>root.VerdictDays,upkeep=k=>Dy().keep({house:k.house,child:k.child?Math.floor((k.m-k.child.m)/12):-1,pet:!!k.pet&&!k.pet.gone}),interestOf=k=>Dy().interest(k.debt||0,k.loan||0);
function bills(k){S.cash-=upkeep(k);if(k.loan>0){const i=Dy().interest(0,k.loan),p=Math.min(k.loan,Math.max(20,Math.round(k.loan/200)));S.cash-=i+p;k.loan-=p}owe()}
/* what was gained by a secret is taken back, and half again */
function seize(id){const k=K();if(!['land','stake'].includes(id)||!(k.dirty>0))return 0;const a=Math.round(k.dirty*1.5);k.dirty=0;S.cash-=a;owe();save();return a}
function debtMonth(k){if(!(k.debt>0))return;k.debt+=Dy().interest(k.debt,0);const pay=Math.min(k.debt,Math.max(0,Math.round(Math.min(S.cash,Math.max((S.salary||340)*.45,S.cash*.3)))));k.debt-=pay;S.cash-=pay;T().st.stress=cap(T().st.stress+(k.debt>5000?4:2),0,100);
 if(k.debt>9000&&k.house>0&&!k.selling){k.selling=1;push('sold')}else if(k.debt>18000&&!k.house&&!k.court){k.court=1;push('broke')}if(!k.debt){k.court=0;push('clear')}}
function clearing(){const q=top(),k=K();if(!['sold','broke','clear'].includes(q?.[1]))return;shift();if(q[1]==='sold'){k.selling=0;const v=houseCost(k.house)-houseCost(k.house-1);k.house--;const got=Math.round(v*.8),ln=Math.min(k.loan||0,got),p=Math.min(k.debt,got-ln);k.loan=(k.loan||0)-ln;k.debt-=p;S.cash+=got-ln-p;note('집을 내놓은 날')}if(q[1]==='broke'){k.debt=Math.round(k.debt*.4);const d=Ds().state();d.marks.warn=(d.marks.warn||0)+1;note('내 이름으로 법원에 간 날')}save();Ds().next()}
const tripTip=()=>{const k=K();if(u('tt',mon())<.6){const id=leadFor(k,['trip'],u('tw',mon()));if(id)push('tip',id)}};
const power=x=>hab(x)?1:0;
root.VerdictCircle={...api,owe,houseCost,debt:()=>S.turn?.k?.debt||0,seize,state:()=>S.turn?.k||null,month,show,title,sub,openAgenda,hab,power,people,room,note:x=>{if(S.turn&&!S.turn.pre&&S.run?.n)note(x)},tripTip,close:()=>close(S.turn?.k),family:()=>{const k=S.turn?.k;return k?.child?{name:k.child.name,text:k.child.n>=CHILD.length?grownUp(k.child.b)[0]:mon()-k.child.m<12?'아직 걷지 못해요':`${Math.floor((mon()-k.child.m)/12)}살이에요`}:null},photos:()=>S.turn?.k?.photos||[]};
})(typeof window!=='undefined'?window:globalThis);
