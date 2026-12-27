/* v15.13 the people one lives among (planner: "씀씀이들이 인간관계에서 평판이나 캐릭터의 매력으로 작용했으면", "부모님 형제자매, 연인, 친구, 동료",
 * "연애 때부터 파악하는 재미, 배우자는 수많은 NPC 중 플레이어의 선택, 그에 따라 인생바뀜").
 *  hand     what one's spending looks like from the other side of the table. It holds friends, or lets them go
 *  charm    body, clothes, name, house, rest: what a stranger sees first
 *  WORTH    where somebody comes from and what they own. Some of it is only what they say
 *  two      seeing two people: every month it may come out, and it is said how likely
 *  SC       scenes, one at a time, each once in a life: family, somebody loved, friends, the corridor at work
 * Chances are shown as numbers; nobody is told which way is right. Pure rules first (tests/kin.test.cjs, tests/balance.cjs). Saved in S.turn.kn. */
(function(root){'use strict';
const cap=(n,a,b)=>Math.max(a,Math.min(b,n)),hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const blank=m=>({mom:{v:62,hp:78,last:m},sib:{v:52,last:m},hand:45,done:[],at:0,tips:[],ever:[]});
/* ---- what spending says about somebody */
const HAND=[[72,'통 큰 사람','사람이 잘 떠나지 않아요. 돈 부탁도 많이 와요'],[55,'밥 잘 사는 사람','먼저 연락이 와요'],[32,'제 몫은 내는 사람','아무도 뒷말을 안 해요'],[0,'지갑이 무거운 사람','계산할 때 다들 나를 안 봐요']];
const handOf=v=>HAND.find(h=>v>=h[0]);
/* how much a good evening is worth, and what a month without one costs (added to everybody) */
const warmth=v=>v>=72?1.25:v>=55?1.12:v>=32?1:.8,hold=v=>v>=72?.35:v>=55?.18:v>=32?0:-.35;
const charm=x=>Math.round(cap(12+x.body*.22+x.fame*.16+x.heart*.12+Math.min(22,x.wear*.9)+x.house*4+(x.live-1)*5-x.stress*.14-Math.max(0,x.age-45)*.25,3,99));
const charmWord=v=>v>=75?'돌아보게 되는 사람':v>=55?'눈이 가는 사람':v>=35?'편안한 사람':'지쳐 보이는 사람';
/* ---- a parent: looked after, years are added; forgotten, they are taken away (months) */
const years=hp=>Math.round(cap((hp-52)*2,-30,54));
const momWord=hp=>hp>=72?'정정하세요':hp>=52?'조금 야위셨어요':hp>=34?'자주 누워 계세요':'병원에 자주 가세요';
/* ---- somebody loved: [house they grew up in, what they own]. 만 원 of 2026 */
const HOME=[['넉넉한 집','건물이 하나 있는 집이에요. 명절에 할 일이 많아요',9000],['평범한 집','부모님이 아직 일하세요',1500],['빠듯한 집','집에 다달이 돈을 보내요',0]];
const OWN=[['자기 집이 있어요',12000],['전세로 살아요',5500],['월세로 살아요',300]],CAR=['차가 있어요','차가 없어요'];
const worthOf=(seed,id,nat)=>{const u=k=>hash(seed,'wo',id,k),h=u('h'),fam=h<.18?0:h<.74?1:2,o=u('o')+(fam===0?-.18:fam===2?.15:0),own=o<.17?0:o<.6?1:2,car=u('c')<.55?0:1,save=Math.round((300+u('s')*4200)*(nat==='steady'?1.4:nat==='spend'?.15:1)/100)*100,debt=nat==='secret'?0:nat==='spend'?1800:u('d')<.12?1200:0;return {fam,own,car,save,debt,all:Math.round(HOME[fam][2]*.4+OWN[own][1]+save-debt)}};
/* what is known after n evenings; before a journey together money is only what they say */
const known=(n,sure)=>({fam:sure||n>=1,own:sure||n>=2,save:sure||n>=4,true:!!sure});
const says=(w,nat,sure)=>sure||!['secret','spend'].includes(nat)?w.save-w.debt:Math.max(w.save,2600);
/* what is shared at the end: by years, and by whose fault it was */
const split=(yrs,fault)=>cap((yrs<3?.16:yrs<8?.28:yrs<20?.36:.42)+(fault==='mine'?.12:fault==='theirs'?-.12:0),.05,.55);
/* ---- two at once: how likely it comes out this month */
const caught=x=>cap(.3-x.insight*.0026+(x.nat==='doubt'?.1:x.nat==='steady'?-.02:0)+(x.wed?.05:0)+Math.min(.1,(x.months||0)*.006)+(x.stress>70?.04:0),.03,.45);
/* ---- the friend asks what to buy: right as often as the eye is good */
const adviceP=i=>cap(.24+i*.0044,.25,.66);
const odds=(p,st)=>cap(p[1]+st[p[0]]*p[2],.05,.95);

/* ================= scenes ================= */
/* who: mom·nomom·sib·gran(child and mom)·near(loved, not wed)·wed·pal·mate:<id>·ex·any. An option: [label, 만 원, effects, answer, more].
 * more: mom sib pal lv hand hp(mom) seed · p:[ability,base,slope] makes it a chance and `no`:[effects, answer, more] is the other side of it */
const G={fam:'가족',love:'둘',pal:'친구',mate:'법원 복도',life:'사는 일'};
const SC=[
 /* family */
 ['job','fam',[4,60],'sib','동생의 서른두 번째 원서','동생이 원서를 서른두 번 떨어졌습니다. 전화로는 괜찮답니다. 엄마 말로는 사흘째 방에서 안 나온답니다.',
  ['밥을 사 먹이고 아무것도 안 묻는다',6,{heart:4,stress:-3},'동생이 갈비탕을 두 그릇 먹고 말했습니다. “왜 안 물어봐?” 물어보면 울 것 같아서였습니다. 둘 다요.',{sib:12,hand:2}],
  ['자기소개서를 같이 고친다',0,{law:2,heart:3},'‘성실합니다’를 일곱 번 지웠습니다. 대신 분식집에서 순대를 썬 11년을 썼습니다. 서른세 번째에 붙었습니다.',{sib:14}],
  ['아는 회사에 말해 준다고 한다',0,{fame:-2,stress:5},'동생이 전화를 끊었습니다. 5분 뒤에 문자가 왔습니다. ‘판사가 그러면 안 되지.’ 맞는 말이었습니다.',{sib:-6}]],
 ['rent','fam',[8,130],'mom','엄마 가게 집세','엄마 분식집 건물 주인이 바뀌었습니다. 집세를 두 배로 올려 달랍니다. 엄마는 말을 안 하고 튀김 값만 백 원 올렸습니다.',
  ['모자라는 만큼 보탠다',360,{heart:5},'엄마가 봉투를 세 번 돌려보냈습니다. 네 번째에는 튀김을 한 상자 보냈습니다. 받은 걸로 알았습니다.',{mom:12,hand:3}],
  ['임대차 법을 찾아 드린다',0,{law:5,heart:2},'한 번에 5%까지만 올릴 수 있는 가게였습니다. 엄마가 주인 앞에서 조문을 읽었습니다. 외워서요.',{mom:10}],
  ['가게를 접자고 한다',0,{stress:7},'엄마가 국자를 내려놨습니다. “그럼 나는 뭐 해?” 대답을 준비하지 않은 질문이었습니다.',{mom:-9,hp:-4}]],
 ['feast','fam',[12,210],'mom','명절 전날','명절입니다. 엄마는 전을 부치고 동생은 누워 있습니다. 나는 기록 두 상자를 들고 왔습니다. 엄마가 상자를 봅니다.',
  ['상자를 현관에 둔다',12,{heart:5,stress:-12},'셋이 고스톱을 쳤습니다. 엄마가 다 땄습니다. 판돈은 냉장고 자석으로 붙여 놨습니다.',{mom:9,sib:6}],
  ['동생을 일으켜 같이 부친다',5,{heart:4,stress:-8},'동생이 만든 동그랑땡은 세모였습니다. 제일 먼저 없어졌습니다.',{mom:7,sib:9}],
  ['방에 들어가 기록을 읽는다',0,{law:6,stress:3},'문틈으로 전 접시가 들어왔습니다. 식기 전에 먹으라고 쪽지가 붙어 있었습니다. 다 읽고 보니 식어 있었습니다.',{mom:-5}]],
 ['send','fam',[30,230],'mom','시장 계모임 여행','시장 사람들이 온천에 간답니다. 엄마는 안 간다고 합니다. 가게를 닫을 수가 없답니다. 전단지는 접어서 앞치마에 넣어 뒀습니다.',
  ['돈을 내고 가게는 내가 본다',95,{heart:7,body:1,stress:2},'떡볶이를 이틀 팔았습니다. 엄마는 사진 속에서 처음 보는 사람처럼 웃고 있었습니다.',{mom:16,hp:7,hand:3}],
  ['동생과 반씩 낸다',48,{heart:4},'동생이 사흘치 월급이라고 했습니다. 엄마가 달걀을 두 판 사 왔습니다. 온천에서 삶은 거랍니다.',{mom:12,sib:8,hp:5}],
  ['다음에 같이 가자고 한다',0,{stress:4},'“그래, 다음에.” 엄마가 전단지를 버렸습니다. 다음은 달력에 없는 날짜입니다.',{mom:-6}]],
 ['sibloan','fam',[48,175],'sib','동생의 창업','동생이 회사를 나왔습니다. 가게를 낸답니다. {$2000}만 있으면 된답니다. “형편 되면.” 눈은 벽지를 보고 있습니다.',
  ['돌려받을 생각 없이 준다',2000,{heart:5,stress:4},'간판에 엄마 이름이 들어갔습니다. 첫 손님은 나였고 두 번째 손님도 나였습니다. 세 번째부터는 모르는 사람이었습니다.',{sib:22,hand:6}],
  ['계약서를 쓰고 절반을 빌려준다',1000,{law:3},'동생이 도장을 찍으며 말했습니다. “정 없다.” 그래도 매달 25일에 꼬박꼬박 들어왔습니다.',{sib:4,back:1000}],
  ['장사 계획부터 같이 본다',0,{insight:3,heart:2},'셋째 줄에서 숫자가 안 맞았습니다. 동생이 밤새 고쳤습니다. 고치고 나니 절반도 안 되는 돈이면 됐습니다. 그건 자기 돈으로 했습니다.',{sib:9}]],
 ['phishmom','fam',[70,240],'mom','엄마가 받은 전화','엄마가 은행 앞에서 전화합니다. “네가 사고 냈다며. 합의금 {$800} 보내면 된다며.” 나는 법정 대기실에 있습니다.',
  ['끊지 말라고 하고 뛰어간다',2,{body:2,heart:5,stress:4},'엄마는 통장을 가슴에 안고 있었습니다. 나를 보고도 한참 못 믿었습니다. “목소리가 똑같았어.”',{mom:12}],
  ['은행 직원을 바꿔 달라고 한다',0,{insight:4},'직원이 이체를 막았습니다. 그 직원은 이번 달에 네 번째라고 했습니다. 엄마에게 우리만 아는 말을 하나 정해 뒀습니다. ‘세모 동그랑땡.’',{mom:9}],
  ['괜찮으니 집에 가시라고 한다',0,{stress:8},'엄마가 “그래도 혹시 모르니까” 하고 보냈습니다. {$800}은 외국으로 갔습니다. 엄마는 1년 동안 그 얘기를 못 했습니다.',{mom:-8,hp:-6,lose:800}]],
 ['sibwed','fam',[80,240],'sib','동생의 상대','동생이 결혼할 사람을 데려왔습니다. 말이 없고 신발을 가지런히 놓습니다. 엄마가 부엌에서 나를 부릅니다. “네가 보기엔 어떠니?”',
  ['둘이 살 집 돈을 보탠다',1500,{heart:6},'동생이 식장에서 내 이름을 부르다 말을 못 이었습니다. 신발을 가지런히 놓던 사람이 대신 읽어 줬습니다.',{sib:20,mom:8,hand:5}],
  ['좋은 사람 같다고만 한다',50,{heart:3,stress:-4},'엄마가 고개를 끄덕였습니다. “신발 봤지?” 엄마도 봤던 겁니다.',{sib:10,mom:5}],
  ['몇 가지를 물어본다',50,{insight:3},'증인 신문 같았답니다. 동생이 사흘 동안 전화를 안 받았습니다. 그 사람은 다 대답해 줬습니다.',{sib:-7}]],
 ['gran','fam',[50,262],'gran','엄마와 아이','아이가 열이 났고 나는 선고가 있습니다. 엄마가 가게 문을 닫고 왔습니다. 저녁에 가 보니 둘이 나란히 자고 있습니다. 엄마 손이 아이 이마에 있습니다.',
  ['가게 못 연 값을 드린다',30,{heart:3},'엄마가 봉투를 아이 베개 밑에 넣었습니다. 다음 날 아이가 부자가 됐다고 뛰어다녔습니다.',{mom:5,child:3}],
  ['주말마다 엄마 집에 데려간다',4,{heart:6,stress:-6},'아이가 제일 먼저 배운 글자는 ‘튀김’입니다. 메뉴판으로 배웠습니다.',{mom:15,hp:5,child:6}],
  ['이불을 덮고 옆에 눕는다',0,{heart:5,stress:-12},'셋이 한 이불에 누웠습니다. 새벽에 깨 보니 엄마가 이불을 전부 나한테 덮어 놨습니다.',{mom:10,child:4}]],
 ['niece','fam',[190,420],'sib','조카의 질문','동생네 아이가 묻습니다. “판사는 거짓말하면 다 알아요?” 거실이 조용해집니다. 동생이 웃음을 참습니다.',
  ['다는 모른다고 한다',0,{heart:4,insight:2},'“그럼 어떻게 해요?” 끝까지 들어 본다고 했습니다. 아이가 그날부터 뭐든 끝까지 들으라고 합니다.',{sib:7}],
  ['다 안다고 한다',0,{stress:-7},'아이가 방에서 깨진 화분을 들고 왔습니다. 동생은 두 달째 고양이를 의심하고 있었습니다. 고양이는 없습니다.',{sib:9}],
  ['법원 구경을 시켜 준다',5,{heart:4,fame:1},'아이가 판사석에 앉아 말했습니다. “엄마한테 숙제 없음을 선고합니다.” 경위가 땅땅 소리를 내 줬습니다.',{sib:12}]],
 ['care','fam',[185,300],'mom','번갈아 자는 밤','엄마가 밤에 자꾸 일어나십니다. 누가 옆에 있어야 합니다. 동생은 가게가 있고 나는 재판이 있습니다. 둘 다 먼저 말을 못 합니다.',
  ['돌봐 줄 사람을 쓴다',420,{heart:2},'엄마는 그분과 금방 언니 동생이 됐습니다. 밤마다 드라마 얘기를 한답니다.',{mom:5,hp:8,sib:6}],
  ['사흘씩 나누자고 한다',0,{heart:7,stress:9,body:-1},'엄마 방에 간이침대를 놨습니다. 엄마가 새벽에 내 이름을 불렀습니다. 부르기만 했답니다.',{mom:14,hp:10,sib:10}],
  ['동생에게 부탁한다',150,{stress:8},'동생이 알았다고 했습니다. 석 달 뒤에 동생이 쓰러졌습니다. 둘 다 미안하다는 말을 먼저 하려다 겹쳤습니다.',{sib:-14,hp:5}]],
 ['inherit','fam',[262,420],'nomom','분식집 열쇠','가게가 남았습니다. 작은 건물인데 값이 꽤 나갑니다. 동생이 서류를 식탁에 놓습니다. 둘 다 서류를 안 봅니다.',
  ['동생에게 다 준다',0,{heart:7},'동생이 간판을 안 바꿨습니다. 엄마가 쓰던 국자도 그대로입니다. 튀김 맛은 아직 아니랍니다.',{sib:22,hand:5}],
  ['법대로 반씩 나눈다',0,{law:3},'3분 만에 끝났습니다. 도장 두 개가 나란히 찍혔습니다. 국밥을 먹으러 갔고 계산도 반씩 했습니다.',{sib:-3,gain:4000}],
  ['팔지 말고 같이 주말에 연다',200,{heart:6,stress:-6},'첫 주에 손님이 열한 명이었습니다. 다섯은 엄마를 찾았습니다. 나머지 여섯에게는 순대를 더 줬습니다.',{sib:16}]],
 ['sibback','fam',[300,475],'sib','동생이 내민 봉투','동생이 밥을 사겠다더니 봉투를 내밉니다. “옛날에 밥 사 주고 아무것도 안 물어본 날 있잖아. 그날 값이야.”',
  ['받는다',0,{heart:5,stress:-8},'봉투에는 돈이 아니라 식권이 백 장 들어 있었습니다. 동생 가게 겁니다. 뒷면에 ‘유통 기한 없음’이라고 적혀 있습니다.',{sib:10}],
  ['그 돈으로 둘이 온천에 간다',30,{stress:-16,heart:3},'엄마가 삶아 온 달걀과 같은 달걀이 있었습니다. 둘 다 두 판을 샀습니다.',{sib:14}],
  ['그런 날이 있었냐고 한다',0,{heart:4},'동생이 말했습니다. “거짓말하는 거 다 보여.” 엄마가 하던 말이었습니다.',{sib:8}]],
 /* somebody loved */
 ['house1','love',[3,200],'near','{N}의 집에 처음 간 날','{N|이} 자기 집으로 부릅니다. 문 앞에서 신발을 벗다가 눈이 바빠집니다. 집은 사람보다 말이 많습니다.',
  ['책장을 본다',0,{insight:4},'책보다 고지서가 많이 꽂혀 있는지, 꽂힌 책을 읽었는지. 둘 다 봤습니다. {N|이} 물었습니다. “수사하세요?”',{lv:3,clue:1}],
  ['냉장고를 연다',0,{insight:3,stress:-4},'냉장고에 엄마가 보낸 반찬 통이 있는지 보면 집안이 보입니다. {N|이} 뒤에서 김치를 꺼내 줬습니다.',{lv:6,clue:1}],
  ['아무것도 안 보고 {N|만} 본다',0,{stress:-10,heart:2},'“저 뭐 묻었어요?” 아니라고 했습니다. 나중에 보니 집이 어떻게 생겼는지 하나도 기억나지 않았습니다.',{lv:11}]],
 ['meetfam','love',[10,300],'near','상견례','한정식집 방에 두 집이 마주 앉았습니다. {N}의 부모님이 묻습니다. “판사 월급이면 집은 어떻게….” 엄마가 물잔을 듭니다.',
  ['있는 그대로 말한다',28,{heart:3},'“둘이 벌어서 천천히 사겠습니다.” 잠깐 조용하다가 {N}의 아버지가 말했습니다. “우리도 그렇게 샀지.”',{lv:7,mom:6}],
  ['걱정 마시라고 하고 제일 좋은 상을 시킨다',85,{fame:2,stress:4},'접시가 스물두 개 나왔습니다. 집 얘기는 다시 안 나왔습니다. 엄마는 아까워서 세 접시를 싸 왔습니다. {N}의 부모님은 다음 날 과일을 보냈습니다.',{lv:5,hand:4}],
  ['“엄마처럼 아껴서 살겠습니다”라고 한다',28,{heart:5},'분식집 11년 동안 하루도 안 쉰 얘기를 했습니다. 엄마 귀가 빨개졌습니다. {N}의 어머니가 엄마 손을 잡았습니다.',{lv:8,mom:14}]],
 ['purse2','love',[6,220],'near','둘이 쓰는 통장','{N|이} 통장을 하나 같이 만들잡니다. 매달 똑같이 넣고 밥은 거기서 먹자고요. 월급은 서로 다릅니다.',
  ['버는 만큼 다르게 넣자고 한다',20,{insight:2,heart:2},'종이에 비율을 적었습니다. 소수점까지 나왔습니다. {N|이} 웃다가 소수점은 버리자고 했습니다.',{lv:6}],
  ['그냥 내가 다 내겠다고 한다',40,{stress:2},'{N|이} 고맙다고 했는데 표정이 반만 그랬습니다. 그 반이 무슨 뜻인지 오래 생각했습니다.',{lv:2,hand:4}],
  ['똑같이 넣는다',20,{stress:-4},'다섯 달 뒤 통장에 12만 원이 남아 있었습니다. 어디에 쓸지 정하느라 12만 원어치 밥을 먹었습니다.',{lv:7,hand:-1}]],
 ['phish2','love',[12,478],'near','{N}에게 온 문자','{N|이} 휴대폰을 보여 줍니다. ‘택배 주소가 틀렸습니다. 여기를 누르세요.’ 벌써 눌렀답니다. 화면이 까맣습니다.',
  ['은행 전화부터 돌린다',0,{law:3,insight:2},'아홉 군데를 40분 만에 막았습니다. 나간 돈은 3만 원이었습니다. {N|이} 3만 원짜리 저녁을 샀습니다.',{lv:9}],
  ['왜 눌렀냐고 한다',0,{stress:7},'맞는 질문이었고 틀린 때였습니다. {N|이} 혼자 은행에 갔습니다. 줄에서 두 시간을 서 있었답니다.',{lv:-13}],
  ['내 휴대폰으로 같이 신고한다',2,{heart:4},'경찰서 의자에서 둘이 졸았습니다. 담당 형사가 부부냐고 물었습니다. 둘 다 바로 대답을 못 했습니다.',{lv:8}]],
 ['inlaw','love',[60,478],'wed','{N}의 집안에서 온 전화','{N}의 삼촌이 전화합니다. 처음 듣는 목소리입니다. “아이고, 판사님. 우리 가게 소송이 하나 있는데요. 어느 재판부가 좋아요?”',
  ['대답할 수 없다고 한다',0,{law:4,stress:4},'명절에 삼촌이 멀리 앉았습니다. {N|이} 내 접시에 갈비를 하나 더 올렸습니다.',{lv:3}],
  ['아는 변호사 번호만 준다',0,{heart:3},'삼촌은 그 변호사와 1년을 싸우고 반쯤 이겼습니다. 과일이 왔고, 돌려보내느라 애를 먹었습니다.',{lv:5}],
  ['그 재판부 얘기를 조금 한다',0,{stress:7},'별말 아니었습니다. 삼촌은 그 별말을 온 집안에 옮겼습니다.',{lv:6,seed:'call'}]],
 ['career2','love',[50,420],'wed','{N}의 기회','{N}에게 먼 도시에서 일자리가 왔습니다. 평생 기다린 자리랍니다. 주말에만 볼 수 있습니다. {N|이} 말합니다. “안 가도 돼.” 가고 싶은 얼굴입니다.',
  ['가라고 한다',120,{heart:6,stress:7},'일요일 저녁마다 역에서 헤어졌습니다. 2년 뒤에 {N|이} 돌아와서 말했습니다. “그때 가라고 안 했으면 평생 물어봤을 거야.”',{lv:9}],
  ['내가 그쪽 법원에 신청해 본다',30,{heart:4,fame:-3},'인사 담당이 이유를 물었습니다. ‘같이 살려고’라고 적었습니다. 그 칸에 그렇게 쓴 사람은 처음이랍니다.',{lv:14}],
  ['안 가면 안 되냐고 한다',0,{stress:4},'{N|이} 알았다고 했습니다. 그 뒤로 그 도시 날씨를 혼자 찾아봤습니다.',{lv:-15}]],
 ['sick2','love',[180,470],'wed','{N}의 검사 결과','{N|이} 봉투를 냉장고 위에 올려 뒀습니다. 사흘째입니다. 병원 이름이 찍혀 있습니다.',
  ['같이 열어 보자고 한다',260,{heart:7,stress:6},'작은 혹이었습니다. 수술은 두 시간이었고 나는 복도를 이백 번 걸었습니다. 나올 때 {N|이} 물었습니다. “재판은?”',{lv:14}],
  ['모르는 척 저녁을 차린다',8,{heart:4,stress:5},'찌개를 뜨다가 {N|이} 말했습니다. “열어 봤지?” 안 열어 봤다고 했습니다. 둘이 같이 열었습니다.',{lv:10}],
  ['의사 친구에게 먼저 묻는다',0,{insight:4,stress:4},'{N|이} 나중에 알았습니다. “나한테 먼저 물어봤어야지.” 판결보다 어려운 순서였습니다.',{lv:-4}]],
 ['twoold','love',[330,478],'wed','둘만 남은 집','저녁 여섯 시인데 할 일이 없습니다. {N|이} 신문을 거꾸로 들고 있습니다. 둘 다 텔레비전 소리만 듣습니다.',
  ['춤을 배우러 간다',24,{body:4,stress:-10},'발을 서른 번 밟았습니다. 강사가 말했습니다. “두 분은 싸우면서 추시네요.” 석 달 뒤에는 칭찬이 됐습니다.',{lv:12}],
  ['처음 만난 날 얘기를 한다',0,{heart:5,stress:-8},'둘의 기억이 다섯 군데 달랐습니다. 증거가 없어서 판결은 못 내렸습니다.',{lv:11}],
  ['각자 하고 싶은 걸 한다',0,{stress:-6,insight:2},'{N|은} 화분을 키우고 나는 책을 읽었습니다. 같은 방에서요. 물 주는 소리가 좋았습니다.',{lv:5}]],
 /* friends */
 ['tip','pal',[30,478],'pal','{N|이} 묻습니다','{N|이} 적금을 깼답니다. “너는 보는 눈이 있잖아. 요즘 뭐 사면 돼?” 통장을 정말로 들고 왔습니다.',
  ['내가 보는 걸 말해 준다',0,{insight:2,stress:3},'{N|이} 받아 적었습니다. 두 번 밑줄을 그었습니다. 열 달쯤 지나면 알게 될 겁니다.',{tip:1}],
  ['나도 모른다고 한다',0,{heart:2},'“판사도 모르면 누가 알아.” {N|이} 웃으면서 통장을 넣었습니다. 조금 섭섭해 보였습니다.',{pal:-2}],
  ['깬 적금을 다시 넣게 한다',5,{insight:2,heart:3},'은행까지 같이 갔습니다. 이자가 조금 깎였습니다. {N|이} 나중에 그 돈으로 이를 고쳤습니다.',{pal:7}]],
 ['envy','pal',[60,478],'pal','들려온 말','모임에서 {N|이} 그랬답니다. “걔는 판사 되고 변했어. 밥값 낼 때 봐라.” 전해 준 사람은 말해 놓고 후회하는 얼굴입니다.',
  ['다음 모임 밥값을 낸다',42,{fame:2,stress:4},'{N|이} 제일 많이 먹었습니다. 계산하고 나오는데 {N|이} 따라 나와 담배만 만졌습니다. “들었구나.”',{pal:6,hand:6}],
  ['{N|을} 따로 만나 묻는다',8,{heart:5,stress:2},'{N|이} 한참 뒤에 말했습니다. “나 이번에 또 떨어졌거든.” 내 얘기가 아니었습니다.',{pal:14}],
  ['나도 {N} 얘기를 한다',0,{stress:-3,fame:-4},'그 말도 전해졌습니다. 전해 주는 사람은 늘 같은 사람이었습니다.',{pal:-18}]],
 ['surety','pal',[160,478],'pal','보증','{N|이} 서류를 내밉니다. “이름만 써 주면 돼. 석 달이면 끝나.” 그 석 달짜리 서류를 법정에서 얼마나 봤는지 모릅니다.',
  ['이름을 쓴다',0,{stress:8},'{N|이} 약속대로 석 달 만에 서류를 찢었습니다. 찢은 조각을 액자에 넣어 줬습니다.',{pal:26,hand:6,p:['insight',.3,.004],no:[{stress:16,law:2},'석 달째 되는 날 전화가 꺼져 있었습니다. 은행에서 온 봉투에는 내 이름이 있었습니다.',{pal:-60,lose:2600}]}],
  ['이름 대신 돈을 조금 준다',300,{heart:3,stress:3},'{N|이} 한참 보더니 받았습니다. “네가 제일 현명하다.” 칭찬인지는 모르겠습니다. 2년 뒤에 절반이 돌아왔습니다.',{pal:7,hand:4,back:150}],
  ['법정에서 본 얘기를 해 준다',0,{law:3},'이름 하나로 집을 잃은 사람 얘기를 셋 했습니다. {N|이} 서류를 가방에 넣었습니다. 다른 사람에게 갔을 겁니다.',{pal:-5}]],
 ['fired','pal',[130,440],'pal','평일 낮의 {N}','화요일 오후 두 시, 법원 앞 벤치에 {N|이} 앉아 있습니다. 양복을 입었습니다. 회사에서 나온 지 한 달 됐답니다. 집에는 말 못 했답니다.',
  ['반차를 내고 영화를 본다',6,{heart:6,stress:-6},'관객이 넷이었는데 다 양복이었습니다. {N|이} 말했습니다. “나만 그런 게 아니네.”',{pal:17}],
  ['석 달 생활비를 건넨다',450,{heart:5},'{N|이} 봉투를 안 받았습니다. 가방에 몰래 넣었습니다. 1년 뒤 같은 봉투가 두꺼워져서 돌아왔습니다.',{pal:15,hand:7,back:480}],
  ['부당한 해고인지 따져 준다',0,{law:5},'서류 여섯 장에 빨간 줄을 쳤습니다. {N|은} 두 달 치 월급을 더 받았습니다. 회사로 돌아가지는 않았습니다.',{pal:11}]],
 ['mc','pal',[24,280],'pal','결혼식 사회','{N|이} 결혼합니다. 사회를 봐 달랍니다. “판결문처럼만 하지 마.”',
  ['농담을 열 개 준비한다',10,{fame:3,stress:-6},'아홉 개가 안 웃겼습니다. 열 개째에서 내가 먼저 웃어 버렸고 그제야 다들 웃었습니다.',{pal:14}],
  ['정말 판결문처럼 한다',10,{fame:4},'“주문. 두 사람은 평생 함께 살라.” 하객 이백 명이 일어섰습니다. 지금도 그 영상이 돌아다닙니다.',{pal:16}],
  ['사회 대신 축의금을 크게 낸다',100,{stress:-2},'다른 친구가 봤습니다. 농담이 다 웃겼습니다. {N|이} 고맙다고 했는데 봉투 얘기는 아니었습니다.',{pal:2,hand:4}]],
 ['secret','pal',[170,470],'pal','{N}의 비밀','{N|이} 술을 마시다 말합니다. 오래전에 사람을 다치게 하고 그냥 간 적이 있답니다. 아무도 모른답니다. 이제 나만 압니다.',
  ['같이 경찰서에 가자고 한다',0,{law:6,heart:5,stress:9},'{N|이} 사흘 뒤에 전화했습니다. “지금 문 앞이야.” 다친 사람은 살아 있었고 20년을 기다렸답니다.',{pal:12}],
  ['그 사람을 찾아보자고 한다',20,{heart:5,insight:3,stress:5},'주소 하나로 석 달 걸렸습니다. {N|이} 무릎을 꿇었고 그 사람은 물을 한 잔 줬습니다. 용서한다고는 안 했습니다.',{pal:13}],
  ['못 들은 걸로 한다',0,{stress:13},'{N|이} 고맙다고 했습니다. 그 뒤로 뺑소니 사건을 맡을 때마다 손이 멈췄습니다.',{pal:4}]],
 ['hike9','pal',[320,478],'pal','{N}의 계단','{N|이} 지하철 계단에서 쉽니다. 예전에는 두 칸씩 뛰던 사람입니다. “먼저 가. 금방 갈게.”',
  ['옆에서 같이 쉰다',0,{heart:5,stress:-7},'사람들이 양쪽으로 갈라져 지나갔습니다. 둘이 바위가 된 것 같다고 {N|이} 웃었습니다.',{pal:11}],
  ['병원에 데려간다',35,{heart:4,insight:1},'심장에 작은 기계를 넣었습니다. {N|이} 이제 자기가 더 오래 살 거랍니다. 내기를 걸었습니다.',{pal:13}],
  ['택시만 타고 다니자고 한다',12,{stress:-5},'택시 기사가 둘 다 어디서 본 얼굴이라고 했습니다. 하나는 판사, 하나는 {N}. 못 맞혔습니다.',{pal:8,hand:2}]],
 /* the corridor */
 ['boss1','mate',[3,90],'mate:munjeong','빨간 줄 서른일곱 개','서문정 부장판사가 내 판결문을 돌려줍니다. 빨간 줄이 서른일곱 개입니다. 마지막 장에 한 줄. ‘결론은 맞음.’',
  ['서른일곱 개를 다 물어본다',0,{law:8,stress:6},'저녁 아홉 시까지 걸렸습니다. 부장판사가 말했습니다. “열두 개는 내가 틀렸네.” 세어 보니 열셋이었습니다. 말하지 않았습니다.',{pal:12}],
  ['다시 써서 문틈에 넣는다',0,{law:6},'다음 날 빨간 줄이 네 개로 줄어 돌아왔습니다. 문틈으로요.',{pal:7}],
  ['결론은 맞았으니 됐다고 한다',0,{stress:-4},'부장판사가 나를 오래 봤습니다. “진 사람은 결론 말고 이유를 읽어.” 며칠 동안 그 말이 따라다녔습니다.',{pal:-6}]],
 ['junior1','mate',[14,170],'mate:eunbyeol','화장실의 물소리','화장실에서 물소리가 20분째 납니다. 나온 사람은 후배 조은별입니다. 첫 선고였답니다. 피고인의 어머니가 쓰러졌답니다.',
  ['내 첫 선고 얘기를 해 준다',0,{heart:6,stress:-3},'나도 그날 물을 틀어 놨다고 했습니다. 은별이 물었습니다. “몇 분이요?” 40분이라고 했습니다. 웃었습니다.',{pal:16}],
  ['국밥을 먹으러 간다',3,{heart:4,stress:-5},'은별이 한 숟갈도 못 뜨다가 두 그릇을 먹었습니다. 그 뒤로 힘든 날이면 내 방 문을 두 번 두드립니다.',{pal:14,hand:2}],
  ['익숙해진다고 말한다',0,{stress:3},'은별이 물었습니다. “익숙해지면 안 되는 거 아니에요?” 대답을 못 했습니다.',{pal:-3}]],
 ['peer1','mate',[40,340],'mate:chaewon','동기가 먼저 간 자리','인사 발표가 났습니다. 동기 임채원이 먼저 갔습니다. 내가 가고 싶던 자리입니다. 채원이 복도 끝에서 머뭇거립니다.',
  ['먼저 가서 축하한다',22,{heart:5,stress:5},'채원이 한숨을 쉬었습니다. “네가 안 오면 어떡하나 했어.” 술은 내가 샀습니다. 채원은 그걸 평생 얘기합니다.',{pal:18,hand:4}],
  ['비결을 묻는다',0,{insight:4,law:2},'채원이 수첩을 보여 줬습니다. 3년 동안 매일 적은 겁니다. 비결은 없었고 수첩만 있었습니다.',{pal:7}],
  ['못 본 척 계단으로 간다',0,{stress:8,body:1},'5층을 걸어 내려왔습니다. 1층에 채원이 먼저 와 있었습니다. 엘리베이터를 탔답니다. 둘 다 웃지 못했습니다.',{pal:-13}]],
 ['senior1','mate',[40,420],'mate:sangwoo','상우 선배의 밥','길상우 선배가 늘 밥을 삽니다. 오늘은 옆에 모르는 사람이 앉아 있습니다. “인사해. 건설 하는 친구야. 그냥 밥만 먹는 거야.”',
  ['내 밥값을 내고 일어선다',4,{law:5,stress:3},'상우 선배가 복도에서 말했습니다. “너 참 어렵게 산다.” 2년 뒤 그 건설사가 뉴스에 나왔습니다. 선배가 밥을 샀습니다. 둘이서만요.',{pal:-4,hand:1}],
  ['밥만 먹고 명함은 안 받는다',0,{insight:3,stress:5},'그 사람이 명함을 식탁에 두고 갔습니다. 종업원이 뛰어나와 건네줬습니다. 받을 뻔했습니다.',{pal:4}],
  ['끝까지 어울린다',0,{fame:3,stress:-3},'노래방까지 갔습니다. 그 사람이 내 노래를 휴대폰으로 찍었습니다.',{pal:12,seed:'golf'}]],
 ['rumor','mate',[70,420],'mate:chaewon','엘리베이터 안의 침묵','내가 타자 엘리베이터가 조용해집니다. 소문이 돈답니다. 내가 윗사람에게 술을 보냈다는 소문입니다. 채원이 문자로 알려 줍니다.',
  ['감사실에 먼저 간다',0,{law:4,fame:3,stress:7},'“조사해 달라고 온 사람은 처음이네요.” 일주일 만에 끝났습니다. 소문은 열흘 더 갔습니다.',{pal:6}],
  ['소문낸 사람을 찾는다',0,{insight:5,stress:6},'세 사람을 거슬러 올라가니 자판기 앞이었습니다. 자판기 앞에서는 아무도 말한 적이 없답니다.',{pal:2}],
  ['커피를 돌린다',14,{fame:2,stress:-2},'열여덟 잔을 돌렸습니다. 누가 말했습니다. “술이 아니라 커피였네.” 소문이 웃음으로 바뀌었습니다.',{pal:7,hand:5}]],
 ['ahead','mate',[260,470],'mate:eunbyeol','은별이 부르는 호칭','조은별이 나보다 높은 자리에 앉게 됐습니다. 첫날 내 방에 와서 문을 두 번 두드립니다. “뭐라고 불러야 하죠?”',
  ['하던 대로 부르라고 한다',0,{heart:6,stress:-6},'회의에서도 “선배님”이라고 불렀습니다. 다들 눈이 커졌습니다. 은별은 바꾸지 않았습니다.',{pal:14}],
  ['내가 먼저 높여 부른다',0,{fame:3,heart:2},'은별이 얼굴을 감쌌습니다. “하지 마세요, 진짜.” 한 달은 재미있었습니다.',{pal:10}],
  ['둘이 있을 때만 이름을 부르자고 한다',0,{stress:-9,heart:3},'“네, 선배님.” 회의에서는 깍듯했고 복도 끝에서는 예전 그대로였습니다. 그날 국밥은 은별이 샀습니다. 계산하는 등이 커 보였습니다.',{pal:13}]],
 /* the rest of living */
 ['noise','life',[110,478],'any','윗집 발소리','밤 열한 시마다 윗집에서 쿵쿵 소리가 납니다. 층간 소음 사건을 스무 건 넘게 재판했습니다. 이제 내 차례입니다.',
  ['귤을 들고 올라간다',2,{heart:5,stress:-5},'문을 연 사람은 아홉 살이었습니다. 엄마가 밤에 일해서 무서워서 뛴답니다. 귤을 같이 까먹고 내려왔습니다. 그날부터 조용했습니다.',{hand:2}],
  ['쪽지를 붙인다',0,{law:1,insight:2},'답장이 붙었습니다. ‘저희도 윗집 소리입니다.’ 우리 아파트는 5층이고 윗집은 5층입니다. 옥상에 가 보니 물탱크였습니다.',{}],
  ['귀마개를 산다',1,{stress:2},'아침 알람도 안 들렸습니다. 재판에 11분 늦었습니다.',{}]],
 ['teacher','life',[140,478],'any','고등학교 담임','고등학교 담임 선생님이 법원 민원실에 앉아 계십니다. 전세 사기를 당했답니다. 내 이름을 보고도 창구에는 말하지 않았답니다.',
  ['피해자 지원 센터에 같이 간다',0,{heart:6,law:3},'선생님이 서류를 쓰다가 말했습니다. “네가 글씨 고쳐 준 선생이 누군데.” 내 글씨는 아직도 선생님 글씨입니다.',{hand:1}],
  ['한 달 방값을 봉투에 넣는다',60,{heart:5},'선생님이 봉투를 책에 끼워 돌려보냈습니다. 졸업 앨범이었습니다. 내 사진 옆에 연필로 ‘판사’라고 적혀 있었습니다. 그때 쓴 거랍니다.',{hand:4}],
  ['맡을 수 없는 사건이라고 설명한다',0,{law:4,stress:7},'선생님이 고개를 끄덕였습니다. “맞다. 그래야지.” 칭찬인데 집에 와서도 가슴이 무거웠습니다.',{}]],
 ['exback','life',[200,478],'ex','우산을 든 사람','비 오는 날 법원 앞 횡단보도 건너편에 {E|이} 서 있습니다. 오래전에 헤어진 사람입니다. 신호가 바뀝니다.',
  ['건너가서 인사한다',0,{heart:4,stress:-4},'“잘 지냈어?” 둘이 동시에 말했습니다. 신호가 두 번 더 바뀌었습니다. 번호는 서로 묻지 않았습니다.',{}],
  ['손만 흔든다',0,{heart:3},'{E|이} 우산을 조금 들어 보였습니다. 옆에 작은 아이가 있었습니다. 비가 그쳐 있었습니다.',{}],
  ['다음 신호를 기다린다',0,{stress:4,insight:2},'차가 지나가고 나니 없었습니다. 나도 우산을 안 폈다는 걸 그제야 알았습니다.',{}]],
 ['phishme','life',[100,478],'any','검찰이라는 전화','“서울중앙지검입니다. 판사님 명의 통장이 범죄에 쓰였습니다.” 말투가 진짜 같습니다. 사건 번호까지 불러 줍니다. 번호 자릿수가 하나 많습니다.',
  ['자릿수가 틀렸다고 말해 준다',0,{law:4,stress:-7},'저쪽이 조용해졌습니다. “…판사님이세요, 진짜로?” 끊겼습니다. 법원 식당에서 이 얘기로 한 달을 먹고살았습니다.',{p:['insight',.35,.007],no:[{stress:12,insight:3},'말하는 사이에 손가락은 벌써 앱을 깔고 있었습니다. {$1200}이 나갔습니다. 신고서 직업 칸에서 손이 멈췄습니다.',{lose:1200}]}],
  ['끊고 직접 검찰청에 건다',0,{insight:3},'진짜 검찰청 직원이 웃음을 참으며 말했습니다. “오늘 판사님만 세 번째예요.”',{}],
  ['시간을 끌며 녹음한다',0,{insight:4,stress:3},'47분을 통화했습니다. 그 녹음이 경찰 교육 자료가 됐습니다. 내 목소리는 바꿔 달라고 했습니다.',{}]]
].map(([id,g,m,who,t,x,...o])=>({id,g,m,who,t,x,o}));
const gapOf=r=>r<150?26:r<310?14:7;
/* next: who is there now, what is nearly too late goes first */
const nextScene=(seed,r,done,has)=>{const L=SC.filter(s=>!done.includes(s.id)&&r>=s.m[0]&&r<=s.m[1]&&has(s));if(!L.length)return null;const g=L.map(s=>[s,(s.m[1]-r<gapOf(r)*2?-1:0)+hash(seed,'kn',done.length,s.id)]).sort((a,b)=>a[1]-b[1]);return g[0][0]};
const api={HAND,handOf,warmth,hold,charm,charmWord,years,momWord,HOME,OWN,CAR,worthOf,known,says,split,caught,adviceP,odds,G,SC,gapOf,nextScene,blank,hash,cap};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= state ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=()=>S.turn,K=()=>S.turn?.k,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,Lv=()=>root.VerdictLove,Ds=()=>root.VerdictDestiny,Bk=()=>root.VerdictBook,PR=()=>root.VerdictPrologue;
const on=()=>!!T()&&!T().pre&&!!K()&&!S.ended,seed=()=>Ds().state().seed??1,mon=()=>T().m,rel=()=>mon()-(T().m0||0),P=id=>Ci().PEOPLE[id];
const N=()=>T().kn??=blank(mon()),won=n=>Mk().won(n),price=n=>n?Mk().price('day',n,Mk().year()):0,have=()=>Math.floor(S.cash);
const J=k=>`<i data-juice="${k}" hidden></i>`,quote=t=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>`,FX=d=>`<p class="mo-fx">${Mo().FXhtml(d)}</p>`,change=fx=>Mo().change(T().st,fx||{},.09);
const btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,quiet=(a,l,x='')=>`<button class="qk-close" data-action="${a}" ${x}>${l}</button>`,NO='<span hidden></span>';
const opt=(a,i,l,s='',dis)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${dis?'disabled':''}><span><span>${esc(l)}</span>${s?`<b>${esc(s)}</b>`:''}</span></button>`;
const push=(...q)=>Ds().state().q.push(['c',...q]),top=k=>{const q=Ds().state().q[0];return q?.[1]===k?q:null},shift=()=>Ds().state().q.shift(),nxt=()=>btn('dsNext',Ds().pending()?'계속 ▶':'집무실로 ▶'),skip=()=>{shift();save();return Ds().next()};
const sub=(t,k,n)=>String(t).replace(new RegExp(`\\{${k}(?:\\|([^}]+))?\\}`,'g'),(_,j)=>n+(j?Ci().jo(n,j):'')),pct=p=>`${Math.round(p*100)}%`;
const L=()=>S.couple?null:T().l||null,L2=()=>S.couple?null:T().l2||null,wed=l=>l?.wed!=null,nameOf=id=>PR().LOVE[id]?.[0]||'',img=id=>PR().lface(id),natOf=id=>Lv().natOfNow(id);
const faceOf=(src,n,s)=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${src}.webp" alt=""></span><div><b>${esc(n)}</b><small>${esc(s)}</small></div></div>`;
const MOMF=()=>rel()>140?'f3-3':'f2-7',SIBF='m1-4';
const hand=n=>{if(on())N().hand=cap(N().hand+n,0,100)};
const charmNow=()=>{const t=T(),st=t.st;return charm({body:st.body,fame:st.fame,heart:st.heart,stress:st.stress,wear:Mk().charmNow(),house:K().house||0,live:Bk()?.state()?.set.live??1,age:age()})};
const bumpPal=(id,n)=>{if(id&&P(id)&&!K().gone[id])Ci().bump(K(),id,n,mon())};
const worth=id=>worthOf(T().lseed||1,id,natOf(id));
/* ---- the month */
const PALS=()=>{const k=K();return Object.keys(k.met).filter(id=>!k.gone[id])},opposite=id=>{const me=S.judgeAvatar?.gender==='feminine'?'f':'m',g=P(id)[2],s=(g.match(/[fm]/)||[''])[0];return s!==me&&!/^[fm]3|^[fm]2-7|^j-/.test(g)&&(d=>d==null||Math.abs(d)<=(root.VerdictFolk?.SCHOOL.includes(id)?4:16))(root.VerdictFolk?.AGE[id])};   // school friends are of an age; met later, years matter less
const STRAY={cool:.022,secret:.013,proud:.007,spend:.007,doubt:.004,steady:.003,warm:.003};
function normal(){const t=T(),a=L(),b=L2();if(a&&b&&(wed(b)||!wed(a)&&t.f.lover===b.id))[t.l,t.l2]=[b,a]}
function month(m){if(!on())return;const n=N(),k=K(),t=T(),r=m-(t.m0||0),out=!!Ds().out?.(),set=Bk()?.state()?.set||{live:1,mom:0};normal();
 if(!out&&!k.met.eunbyeol&&!n.eb&&m-(T().m0||0)>=26){n.eb=1;k.v.eunbyeol=36;k.met.eunbyeol=1;k.last.eunbyeol=m;k.peak.eunbyeol=36}   // two years below: not yet a judge when I start
 if(!n.cm&&!out){n.cm=1;for(const [id,v] of [['munjeong',30],['sangwoo',34],['chaewon',44]])if(!k.met[id]){k.v[id]=v;k.met[id]=1;k.last[id]=m;k.peak[id]=v}}
 if(!k.momGone){const q=m-n.mom.last;n.mom.v=cap(n.mom.v-(q>1?.9:0)+set.mom*.4+(k.child?.2:0),0,100);n.mom.hp=cap(n.mom.hp-.12-(q>6?.09:0)+set.mom*.03,5,100);if(n.mom.v<30&&m%3===0)t.st.stress=cap(t.st.stress+2,0,100)}
 n.sib.v=cap(n.sib.v-(m-n.sib.last>2?.5:0),0,100);n.hand=cap(n.hand+([34,45,50,56][set.live]-n.hand)*.02,0,100);
 const h=hold(n.hand);if(h)for(const id of PALS())k.v[id]=cap(k.v[id]+h,0,100);for(const id of n.ever)if(k.met[id]){k.v[id]=Math.max(k.v[id],78);k.last[id]=m}
 if(r>0&&r%12===0){if(n.hand>=72)change({fame:6});else if(n.hand<20)change({fame:-3})}
 for(const x of (n.back||[]).filter(x=>x.m<=m)){S.cash+=x.n;Bk()?.line('bill',x.n)}n.back=(n.back||[]).filter(x=>x.m>m);
 for(const x of n.tips.filter(x=>x.m<=m&&!x.up)){x.up=1;push('kntip',x.id,x.ok?1:0)}n.tips=n.tips.filter(x=>!x.up);
 const l=L(),b=L2(),Q=Ds().state().q,busy=Q.filter(q=>q[0]==='c').length>1;
 if(b){b.v=cap(b.v-Lv().fade(natOf(b.id),m-b.last,false),0,100);b.two=(b.two||0)+1;if(b.v<12){(t.lh??=[]).push([b.id,'이별',m,'']);t.l2=null;Ci().note(`${nameOf(b.id)}에게서 연락이 끊긴 날`)}else if(l&&hash(seed(),'cg',m)<caughtNow())push('kncaught')}
 if(l&&!b&&l.v>=30&&t.f.lover===l.id){const p=STRAY[natOf(l.id)]*(l.v<45?2.4:l.v<70?1:.35);if(!l.str&&m-l.m0>8&&hash(seed(),'st',l.id,m)<p){if(hash(seed(),'sn',m)<cap(.3+t.st.insight*.006,.3,.9)){l.str=1;push('knstray')}else{l.v=cap(l.v-7,0,100)}}}
 if(l&&!wed(l)&&!l.deep&&l.v>=50&&m-l.m0>=3&&m>=(l.dAt||0)&&m-l.last<=1&&!busy){l.dAt=m+9;push('kndeep')}
 if(!busy&&(n.sp||0)<3&&m-(n.spAt??-20)>=16){const c=PALS().find(id=>k.v[id]>=68&&opposite(id)&&!(n.no||[]).includes(id)&&id!==l?.id&&id!==b?.id&&!(t.lh||[]).some(x=>x[0]===id));if(c&&!S.couple){n.spAt=m;n.sp=(n.sp||0)+1;push('knspark',c)}}
 if(r>=(n.at||5)&&!Q.some(q=>/^kn/.test(q[1]))&&!busy){const s=nextScene(seed(),r,n.done,has);if(s){n.done.push(s.id);n.at=r+gapOf(r);const w=s.who==='pal'?palFor(s.id):null;push('knsc',s.id,w)}else n.at=r+4}}
const palFor=id=>{const L=PALS().filter(x=>!P(x)[2].startsWith('j-')).sort((a,b)=>hash(seed(),id,a)-hash(seed(),id,b));return id==='envy'?L.sort((a,b)=>K().v[a]-K().v[b])[0]:L[0]};
const has=s=>{const k=K(),l=L(),w=s.who,out=!!Ds().out?.();return w==='mom'?!k.momGone:w==='nomom'?!!k.momGone:w==='gran'?!!k.child&&!k.momGone&&mon()-k.child.m<120:w==='near'?!!l&&!wed(l)&&l.v>=(s.id==='meetfam'?60:32)&&T().f.lover===l.id:w==='wed'?!!l&&wed(l):w==='pal'?PALS().length>1&&!(s.id==='hike9'&&rel()<320):w.startsWith('mate:')?!out&&!!k.met[w.slice(5)]&&!k.gone[w.slice(5)]:w==='ex'?!!(T().lh||[]).length&&!S.couple:true};
const caughtNow=()=>{const a=L(),b=L2();return a&&b?caught({insight:T().st.insight,nat:natOf(a.id),wed:wed(a),months:b.two||0,stress:T().st.stress}):0};

/* ================= a scene ================= */
const scOf=q=>SC.find(s=>s.id===q[2]);
const words=(t,q)=>{const s=scOf(q),w=q[3],l=L(),e=(T().lh||[]).at(-1);let x=String(t).replace(/\{\$(\d+)\}/g,(_,n)=>won(price(+n)));x=sub(x,'E',e?nameOf(e[0]):'그 사람');return sub(x,'N',w?P(w)[0]:s.g==='love'&&l?nameOf(l.id):'')};
const who=(s,q)=>{const l=L(),e=(T().lh||[]).at(-1);return q[3]?faceOf(P(q[3])[2],P(q[3])[0],P(q[3])[1]):s.who.startsWith('mate:')?faceOf(P(s.who.slice(5))[2],P(s.who.slice(5))[0],P(s.who.slice(5))[1]):s.g==='love'&&l?faceOf(img(l.id),nameOf(l.id),wed(l)?'같이 사는 사람':'만나는 사람'):s.who==='sib'?faceOf(SIBF,'동생','하나뿐인 동생'):['mom','gran'].includes(s.who)?faceOf(MOMF(),'엄마',momWord(N().mom.hp)):s.who==='ex'&&e?faceOf(img(e[0]),nameOf(e[0]),'옛사람'):''};
const fits=(s,q)=>has(s)&&(!q[3]||!K().gone[q[3]]);
const DEEP={x:'막차가 끊겼습니다. {N|이} 현관에서 우산을 든 채 묻습니다. “비 그칠 때까지 있다 갈래요?” 비가 안 그칠 걸 둘 다 압니다.',o:['있다 간다','아직은 천천히 가고 싶다고 한다','밤새 얘기만 하자고 한다'],
 a:['불을 껐습니다. 빗소리가 커졌다가 어느 순간 안 들렸습니다. 아침에 {N|이} 내 셔츠를 입고 달걀을 부치고 있었습니다. 하나는 태웠습니다.','{N|이} 우산을 쥐여 줬습니다. 한 정거장을 걸었을 때 문자가 왔습니다. ‘천천히도 좋아요.’','귤을 한 봉지 까먹었습니다. 네 시쯤 {N|이} 한 번도 안 한 얘기를 했습니다. 그치지 않던 비가 다섯 시에 그쳤습니다.']};
const AFTER_COOL='{N|이} 아침을 안 먹고 나갔습니다. 답장이 하루 늦게 왔습니다. 처음이 제일 좋다던 말이 생각났습니다.';
const SPARK={x:'{N|과} 헤어지기 싫어서 같은 정류장을 세 번 지나쳤습니다. 오래 안 사이인데 오늘은 눈을 못 마주치겠습니다.',yes:'“나는 너 두 번째 정류장에서 말할 줄 알았어.” {N|이} 내 소매를 잡았습니다. 버스가 또 한 대 지나갔습니다.',no:'{N|이} 한참 있다가 말했습니다. “못 들은 걸로 할게. 너 잃기 싫어서.” 그 뒤로 둘이서만 보는 일은 없었습니다.',stay:'“잘 가.” “응.” 버스 창으로 {N|이} 손을 흔들었습니다. 다음 주에도 똑같이 만났습니다. 똑같아서 다행이었습니다.',wait:'다음에 말하기로 했습니다. {N|은} 눈치챈 것 같기도 하고 아닌 것 같기도 합니다.'};
function show(q){const k=q[1],l=L(),b=L2();
 if(k==='knsc'){const s=scOf(q);if(!s||!fits(s,q))return skip();const h=have();return modal(words(s.t,q),`${J('witness')}${who(s,q)}<p class="fi-lead">${esc(words(s.x,q))}</p><div class="qk-opts">${s.o.map((o,i)=>{const c=price(o[1]),p=o[4]?.p?odds(o[4].p,T().st):0;return opt('knPick',i,words(o[0],q),[p?`잘될 확률 ${pct(p)}`:'',c?won(c)+(c>h&&c>30&&!dear(c,s)?' · 모자란 만큼 빚이 돼요':''):''].filter(Boolean).join(' · '),c>h&&c>30&&dear(c,s))}).join('')}</div>`,NO)}
 if(k==='kndeep'){if(!l||wed(l)||l.deep)return skip();return modal(nameOf(l.id),`${J('season')}${faceOf(img(l.id),nameOf(l.id),'연인')}<p class="fi-lead">${esc(sub(DEEP.x,'N',nameOf(l.id)))}</p><div class="qk-opts">${DEEP.o.map((o,i)=>opt('knDeep',i,o)).join('')}</div>`,NO)}
 if(k==='knspark'){const id=q[2];if(!P(id)||K().gone[id]||S.couple||b)return skip();const p=sparkP();return modal(P(id)[0],`${J('witness')}${faceOf(P(id)[2],P(id)[0],Ci().job(id))}<p class="fi-lead">${esc(sub(SPARK.x,'N',P(id)[0]))}</p>${l?`<p class="small ci-warn">${esc(nameOf(l.id))}${Ci().jo(nameOf(l.id),'이')} 집에 불을 켜 놓고 기다려요.</p>`:''}<div class="qk-opts">${opt('knSpark',0,'마음을 말한다',`잘될 확률 ${pct(p)}`)}${opt('knSpark',1,'친구로 남는다')}${opt('knSpark',2,'오늘은 그냥 버스를 탄다')}</div>`,NO)}
 if(k==='kntip'){const id=q[2];if(!P(id)||K().gone[id])return skip();const n=P(id)[0];return modal(q[3]?'그때 그 말':'전화를 안 받는 친구',`${J('flip')}${faceOf(P(id)[2],n,Ci().job(id))}<p class="fi-lead">${esc(sub(q[3]?'{N|이} 뛰어옵니다. 숨이 차서 말을 못 합니다. 내가 말해 준 게 세 배가 됐답니다. “우리 애 수술비가 됐어.”':'{N|이} 깬 적금이 반의반이 됐습니다. 내가 말해 준 대로 했답니다. 원망은 안 한다고 합니다. 목소리가 낮습니다.','N',n))}</p><div class="qk-opts">${(q[3]?['잘됐다고 안아 준다','네가 잘한 거라고 한다','밥이나 사라고 한다']:['잃은 돈을 조금 메워 준다','술을 들고 찾아간다','미안하다고 말한다']).map((o,i)=>opt('knTip',i,o,!q[3]&&i===0?won(price(400)):'',!q[3]&&i===0&&have()<price(400))).join('')}</div>`,NO)}
 if(k==='kncaught'){if(!l||!b)return skip();const a=nameOf(l.id),c=nameOf(b.id);return modal('식탁 위의 휴대폰',`${J('exclude')}${faceOf(img(l.id),a,wed(l)?'같이 사는 사람':'연인')}<p class="fi-lead">${esc(sub(sub('{N|이} 휴대폰을 식탁에 놓습니다. 화면 속에서 나와 {M|이} 우산 하나를 쓰고 있습니다. {N|은} 울지 않습니다. “언제부터야.”','N',a),'M',c))}</p><div class="qk-opts">${opt('knCaught',0,`다 말하고 ${c}${Ci().jo(c,'을')} 정리한다`,`용서받을 확률 ${pct(forgive())}`)}${opt('knCaught',1,`${a}${Ci().jo(a,'과')} 끝내고 ${c}에게 간다`,wed(l)?`${won(Lv().shareNow('mine'))}쯤 나눠요`:'')}${opt('knCaught',2,'일 때문에 만난 사람이라고 우긴다',`넘어갈 확률 ${pct(lie())}`)}</div>`,NO)}
 if(k==='knstray'){if(!l)return skip();const n=nameOf(l.id);return modal('외투 주머니의 영수증',`${J('evidence')}${faceOf(img(l.id),n,wed(l)?'같이 사는 사람':'연인')}<p class="fi-lead">${esc(sub('세탁소에 맡기려던 {N}의 외투에서 영수증이 나왔습니다. 두 사람 저녁값입니다. 내가 야근한 날입니다. 와인 한 병, 케이크 하나.','N',n))}</p><div class="qk-opts">${opt('knStray',0,'이게 뭐냐고 묻는다')}${opt('knStray',1,'말하지 않고 기록처럼 모은다')}${opt('knStray',2,'주머니에 도로 넣는다')}${opt('knStray',3,'그만 끝내자고 한다',wed(l)?`${won(Lv().shareNow())}쯤 나눠요`:'')}</div>`,'<p class="se-note">내가 아는 이 사람은 어떤 사람인가요?</p>')}
 return skip()}
const sparkP=()=>cap(.16+T().st.heart*.004+charmNow()*.0035,.1,.85),forgive=()=>cap(.12+T().st.heart*.005+(L()?.v||0)*.002,.05,.75),lie=()=>cap(.08+T().st.insight*.005-(natOf(L().id)==='doubt'?.15:0),.03,.6);
function apply(m,q){const n=N(),k=K(),l=L(),w=q[3]||(scOf(q).who.startsWith('mate:')?scOf(q).who.slice(5):null);
 if(m.mom){n.mom.v=cap(n.mom.v+m.mom,0,100);n.mom.last=mon()}if(m.hp)n.mom.hp=cap(n.mom.hp+m.hp,5,100);if(m.sib){n.sib.v=cap(n.sib.v+m.sib,0,100);n.sib.last=mon()}
 if(m.pal&&w){if(m.pal<=-50){k.v[w]=5;k.gone[w]=mon()}else bumpPal(w,m.pal);if(m.pal>=13)root.VerdictFolk?.fav(w,1,`‘${words(scOf(q).t,q)}’`)}if(m.lv&&l){l.v=cap(l.v+m.lv,0,100);if(m.lv>0)l.last=mon()}if(m.clue&&l)l.n=(l.n||0)+m.clue;if(m.hand)hand(m.hand);if(m.child&&k.child)k.child.b=cap(k.child.b+m.child,0,100);
 if(m.lose){S.cash-=price(m.lose);Ci().owe()}if(m.gain)S.cash+=price(m.gain);if(m.back)(n.back??=[]).push({m:mon()+12,n:price(m.back)});if(m.seed)Ds().plant(Ds().state(),m.seed,Ds().yr());
 if(m.tip&&w){const id=w;n.tips.push({id,m:mon()+10,ok:hash(seed(),'tp',id,mon())<adviceP(T().st.insight)?1:0})}}
/* somebody with nothing can still take the cheapest way, on credit: a scene never locks */
const dear=(c,s)=>c>Math.min(...s.o.map(o=>price(o[1])));
function pick(i){const q=top('knsc'),s=q&&scOf(q),o=s?.o[i];if(!o)return;const c=price(o[1]);if(c>have()&&c>30&&dear(c,s))return;const title=words(s.t,q);let [,,fx,txt,m={}]=o;if(m.p&&hash(seed(),'pk',s.id,mon())>=odds(m.p,T().st)){[fx,txt,m={}]=m.no}
 const line=words(txt,q);shift();S.cash-=c;Ci().owe();const d=change(fx);apply(m,q);Ci().note(title);save();modal(title,`${J('echo')}${quote(line)}${FX(d)}${m.tip?`<p class="small">맞으면 평생 가고, 틀리면 멀어져요. 내 눈이 맞을 확률은 ${pct(adviceP(T().st.insight))}쯤이에요.</p>`:m.lose?`<p class="small">${won(price(m.lose))}이 나갔어요.</p>`:m.gain?`<p class="small">${won(price(m.gain))}이 들어왔어요.</p>`:m.seed?'<p class="small">묻어 둔 일이 하나 생겼어요.</p>':''}`,nxt())}
function deep(i){if(!top('kndeep'))return;const l=L();if(!l)return skip();shift();const nt=natOf(l.id),n=nameOf(l.id);let x=DEEP.a[i],d;if(i===0){l.deep=1;l.v=cap(l.v+(nt==='cool'?2:13),0,100);if(nt==='cool')x=AFTER_COOL;d=change({stress:-16,heart:3})}else if(i===1){l.v=cap(l.v+(['steady','warm','doubt'].includes(nt)?7:nt==='cool'?-7:1),0,100);d=change({insight:3,stress:-3})}else{l.v=cap(l.v+8,0,100);l.n=(l.n||0)+1;const left=[0,1,2].find(k=>!l.s.includes(k));if(left!=null)l.s.push(left);d=change({insight:4,stress:-6})}
 l.last=mon();save();modal(n,`${J('echo')}${quote(sub(x,'N',n))}${FX(d)}${i===0?'<p class="ca-up">서로에게 조금 더 깊은 사람이 됐어요</p>':''}`,nxt())}
function spark(i){const q=top('knspark');if(!q)return;const id=q[2],n=P(id)[0],t=T();shift();const kn=N();let x,d;if(i===2){kn.sp--;x=SPARK.wait;d=change({stress:3})}else if(i===1){(kn.no??=[]).push(id);bumpPal(id,4);x=SPARK.stay;d=change({heart:3})}
 else{(kn.no??=[]).push(id);if(hash(seed(),'sk',id,mon())<sparkP()){const nw={id,v:54,m0:mon(),last:mon(),s:[0],g:[],n:4};if(t.l)t.l2=nw;else{t.l=nw;if(!t.f.lover)t.f.lover=id}x=SPARK.yes;d=change({stress:-14,heart:5});Ci().note(`${n}${Ci().jo(n,'과')} 친구가 아니게 된 날`)}else{bumpPal(id,-24);x=SPARK.no;d=change({stress:9,insight:2})}}
 save();modal(n,`${J('echo')}${quote(sub(x,'N',n))}${FX(d)}${t.l2?.id===id?'<p class="small ci-warn">이제 두 사람을 만나요. 달마다 들킬 수 있어요.</p>':''}`,nxt())}
function tip(i){const q=top('kntip');if(!q)return;const id=q[2],n=P(id)[0],k=K();shift();let x,d;if(q[3]){k.v[id]=Math.max(90,k.v[id]);N().ever.push(id);x=['{N|이} 내 어깨에 얼굴을 묻었습니다. 어깨가 다 젖었습니다. 이 사람은 평생 안 떠날 것 같습니다.','“아니야. 네가 말 안 했으면 아직도 적금이야.” {N|은} 그 뒤로 모임마다 이 얘기를 합니다. 배수가 조금씩 커집니다.','{N|이} 정말로 밥을 샀습니다. 매년 같은 날에요. 달력에 ‘판사님 밥’이라고 적혀 있답니다.'][i];d=change({heart:4,stress:-9,fame:2})}
 else{const c=price(400);if(i===0&&have()<c)i=2;if(i===0){S.cash-=c;hand(6)}bumpPal(id,[-14,-22,-38][i]);x=['{N|이} 봉투를 한참 보다가 받았습니다. “다음엔 안 물어볼게.” 농담처럼 말했습니다.','둘이 병을 비웠습니다. {N|이} 말했습니다. “네 말 들은 건 나야.” 그 말이 더 아팠습니다.','“괜찮아.” {N}의 목소리가 멀었습니다. 그 뒤로 전화가 뜸해졌습니다.'][i];d=change({stress:[4,6,8][i],insight:3})}
 save();modal(n,`${J('echo')}${quote(sub(x,'N',n))}${FX(d)}${q[3]?'<p class="ca-up">평생 갈 사이가 됐어요</p>':''}`,nxt())}
function found(i){if(!top('kncaught'))return;const t=T(),l=L(),b=L2();if(!l||!b)return skip();const a=nameOf(l.id),c=nameOf(b.id);shift();const gone2=()=>{(t.lh??=[]).push([b.id,'이별',mon(),'']);if(P(b.id)){K().v[b.id]=8;K().gone[b.id]=mon()}t.l2=null};let x,d;
 if(i===1)return Lv().end('mine');
 if(i===0){const ok=hash(seed(),'fg',mon())<forgive();gone2();if(!ok)return Lv().end('mine');l.v=cap(l.v-26,20,100);d=change({stress:12,heart:4});x='{N|이} 사흘 동안 거실에서 잤습니다. 나흘째 아침, 식탁에 숟가락이 두 개 놓여 있었습니다. 용서는 아니고 숟가락이라고 했습니다.'}
 else{const ok=hash(seed(),'li',mon())<lie();if(!ok){gone2();change({fame:-9,stress:6});return Lv().end('mine')}l.v=cap(l.v-9,0,100);d=change({stress:9,insight:2});x='{N|이} 고개를 끄덕였습니다. 믿은 건지 믿기로 한 건지는 모르겠습니다. 법정에서 이런 얼굴을 여러 번 봤습니다.'}
 save();modal(a,`${J('echo')}${quote(sub(x,'N',a))}${FX(d)}${t.l2?'':`<p class="small">${esc(c)}${Ci().jo(c,'과')}는 끝났어요.</p>`}`,nxt())}
function stray(i){if(!top('knstray'))return;const l=L();if(!l)return skip();const n=nameOf(l.id),real=!['steady','warm','doubt'].includes(natOf(l.id));shift();if(i===3)return Lv().end(real?'theirs':null);let x,d;
 if(i===0){if(real){l.fault='theirs';l.v=cap(l.v-14,0,100);x='{N|이} 변명을 하나 하다가 멈췄습니다. “몇 번 안 됐어.” 몇 번인지는 묻지 않았습니다. 그 말로 됐습니다.';d=change({stress:12,insight:4})}else{l.v=cap(l.v-5,0,100);x='{N|이} 옷장 위에서 상자를 내렸습니다. 내 생일 케이크를 미리 먹어 보고 고른 영수증이었습니다. 같이 간 사람은 내 동생이었습니다. 생일은 다음 주입니다.';d=change({stress:4,heart:5})}}
 else if(i===1){if(real){l.fault='theirs';l.proof=1;l.v=cap(l.v-6,0,100);x='석 달 동안 열한 장을 모았습니다. 날짜순으로 끼웠습니다. 남의 사건이면 결론이 쉬웠을 겁니다.';d=change({law:4,stress:10,insight:3})}else{l.v=cap(l.v-13,0,100);x='열흘째 되는 날 {N|이} 내 서랍에서 봉투를 찾았습니다. 봉투 안에는 {N}의 영수증이 날짜순으로 있었습니다. 케이크는 내 생일 거였습니다.';d=change({stress:9})}}
 else{l.v=cap(l.v-3,0,100);x=real?'주머니에 도로 넣고 단추까지 채웠습니다. 그날부터 야근한 날마다 외투가 신경 쓰였습니다.':'일주일 뒤 생일에 케이크가 나왔습니다. 영수증에 있던 그 케이크였습니다. 두 조각을 먹었습니다.';d=change({stress:real?12:-8})}
 save();modal(n,`${J('echo')}${quote(sub(x,'N',n))}${FX(d)}${l.fault?'<p class="small">갈라서게 되면 나눠 줄 몫이 줄어요.</p>':''}`,nxt())}

/* ================= seeing two people ================= */
function twoAsk(){const l=L();if(!l||L2())return;const n=nameOf(l.id),p=caught({insight:T().st.insight,nat:natOf(l.id),wed:wed(l),months:0,stress:T().st.stress});modal('돌아가는 길',`${J('witness')}<p class="fi-lead">${esc(n)}${Ci().jo(n,'이')} 먼저 잔다고 문자했습니다. 집은 왼쪽이고 불 켜진 거리는 오른쪽입니다.</p><p class="small ci-warn">두 사람을 만나면 달마다 ${pct(p)}쯤 들켜요. 오래될수록, 지칠수록 올라가요. 들키면 둘 다 잃을 수도 있어요.</p><div class="qk-opts">${opt('knTwo',0,'오른쪽으로 걷는다')}${opt('knTwo',1,`${n}에게 전화한다`)}${opt('knTwo',2,'집으로 간다')}</div>`,NO)}
function two(i){const l=L();if(!l)return;if(i===0)return Lv().second();if(i===1){l.v=cap(l.v+3,0,100);l.last=mon();const d=change({heart:3,stress:-4});save();return modal(nameOf(l.id),`${J('echo')}${quote('“왜, 무슨 일 있어?” 없다고 했습니다. 자던 목소리로 20분을 떠들었습니다. 어느새 집 앞이었습니다.')}${FX(d)}`,btn('lvOpen','전화를 끊는다 ▶'))}Lv().open()}
function swap(){const t=T();if(!t.l||!t.l2)return;[t.l,t.l2]=[t.l2,t.l];save();Lv().open()}
/* what is known about somebody, for the card in love.js */
const facts=l=>{const w=worth(l.id),n=(l.n||0)+(l.s?.length||0)*.5,f=known(n,l.sure||wed(l)),nt=natOf(l.id),pr=v=>won(Mk().price('day',v,Mk().year())),q='아직 몰라요';return `<li><b>집안</b><span>${f.fam?`${HOME[w.fam][0]}. ${HOME[w.fam][1]}`:q}</span></li><li><b>사는 곳</b><span>${f.own?`${OWN[w.own][0]} · ${CAR[w.car]}`:q}</span></li><li><b>모은 돈</b><span>${f.save?(s=>`${s<0?`빚이 ${pr(-s)}쯤 있어요`:`${pr(s)}쯤`}${f.true?'':' (본인 말로는)'}`)(says(w,nt,f.true)):q}</span></li>`};
const twoLine=()=>{const b=L2(),l=L();if(!l)return '';if(!b)return '';const n=nameOf(b.id);return `<button type="button" class="kn-two" data-action="knSwap"><img src="./art/people/${img(b.id)}.webp" alt=""><span><b>${esc(n)}에게 간다</b><small>이번 달에 들킬 확률 ${pct(caughtNow())}</small></span></button>`};
/* two purses become one */
function wedding(l){const w=worth(l.id),v=Math.round(Mk().price('day',Math.abs(w.all),Mk().year())*(w.all<0?-1:1));Bk()?.line('mate',v);S.cash+=v;Ci().owe();if(w.fam===0)hand(3);return `${HOME[w.fam][0]}에서 자란 사람이에요. 살림을 합치니 ${v>=0?`${won(v)}이 보태졌어요`:`빚 ${won(-v)}도 같이 왔어요`}.`}

/* ================= my people ================= */
const CALL={mom:['“밥은 먹었니.” 먹었다고 했습니다. 안 먹은 걸 어떻게 아셨는지 반찬이 왔습니다.','엄마가 가게 앞 고양이 얘기를 20분 했습니다. 고양이는 두 마리가 됐답니다.','“바쁜데 왜 했어.” 끊지는 않으셨습니다. 뒤에서 기름 끓는 소리가 났습니다.','엄마가 뉴스에서 판사를 봤답니다. 나인 줄 알고 손님들을 다 불렀답니다. 나는 아니었습니다.','“목소리가 왜 그래.” 아무렇지 않다고 했습니다. 엄마도 허리가 아무렇지 않답니다. 둘 다 거짓말입니다.','엄마가 새로 배운 노래를 불러 줬습니다. 음정이 두 번 나갔습니다. 앙코르를 청했습니다.'],sib:['“왜.” 동생의 첫마디는 늘 같습니다. 끊을 때는 “응, 고마워”였습니다.','동생이 엄마 흉을 봤습니다. 나도 봤습니다. 엄마가 옆에서 듣고 있었답니다.','동생이 어렸을 때 내가 부순 로봇 얘기를 꺼냅니다. 아직도 합의가 안 됐습니다.','받자마자 끊겼습니다. 5분 뒤에 왔습니다. “손님 있었어.” 손님이 있다니 다행입니다.','동생이 물었습니다. “우리 어렸을 때 진짜 가난했어?” 그랬다고 했습니다. 몰랐답니다.']};
const MEAL={mom:['엄마가 외식은 비싸다면서 두 그릇을 드셨습니다. 남은 깍두기는 싸 왔습니다.','엄마가 내 생선 가시를 발라 줬습니다. 옆자리에서 봤습니다. 그냥 먹었습니다.','엄마가 메뉴판을 멀리 들고 읽습니다. 다음 날 돋보기를 보냈습니다.','짜장면집 주인이 바뀌었습니다. 엄마가 말했습니다. “네 아빠는 여기 단무지를 좋아했어.”'],sib:['동생이 고기를 굽습니다. 한 번도 안 뒤집었습니다. 아래는 숯이고 위는 생고기였습니다.','누가 낼지 가위바위보를 했습니다. 졌습니다. 어렸을 때부터 동생은 바위만 냅니다. 나는 가위만 냅니다.','동생이 말했습니다. “나 요즘 괜찮아.” 두 번 말하지 않아서 믿었습니다.','둘이 말없이 먹었습니다. 나오면서 동생이 말했습니다. “오늘 재밌었다.”']};
const bar=v=>`<i class="kn-bar"><u style="transform:scaleX(${cap(v,0,100)/100})" class="${v<30?'low':''}"></u></i>`;
const near=v=>v>=75?'평생 갈 사이':v>=50?'가까운 사이':v>=25?'조금 서먹해요':'많이 멀어졌어요';
const nodes=tab=>{const n=N(),k=K(),l=L(),b=L2(),t=T();if(tab==='fam')return [...(k.momGone?[]:[['엄마',MOMF(),n.mom.v]]),['동생',SIBF,n.sib.v],...(l&&wed(l)?[[nameOf(l.id),img(l.id),l.v]]:[]),...(k.child?[[k.child.name,'c-f0',k.child.b]]:[])];
 if(tab==='love')return [...[l,b].filter(Boolean).map(x=>[nameOf(x.id),img(x.id),x.v]),...(t.lh||[]).slice(-6).map(x=>[nameOf(x[0]),img(x[0]),6,1])];const mate=id=>['munjeong','sangwoo','chaewon','eunbyeol'].includes(id);return Object.keys(k.met).filter(id=>mate(id)===(tab==='mate')).sort((a,b)=>!!k.gone[a]-!!k.gone[b]||k.v[b]-k.v[a]).map(id=>[P(id)[0],P(id)[2],k.gone[id]?4:k.v[id],k.gone[id]?1:0])};
/* the nearer the heart, the nearer the face */
const orbit=L=>{const me=S.judgeAvatar?.gender==='feminine'?'f':'m',a=age(),pt=L.map(([, ,v],i)=>{const r=17+(100-v)*.25,q=(L.length===2?Math.PI:-Math.PI/2)+i*2*Math.PI/L.length+(L.length>6&&i%2?.12:0);return [50+Math.cos(q)*r*1.02,50+Math.sin(q)*r]});return `<div class="kn-orbit ${L.length<4?'few':''}" role="img" aria-label="가까운 사람일수록 가운데에 있어요"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pt.map(([x,y],i)=>`<path d="M50 50L${x.toFixed(1)} ${y.toFixed(1)}" class="${L[i][3]?'off':L[i][2]>=75?'gold':''}"/>`).join('')}</svg>${pt.map(([x,y],i)=>`<span style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" class="${L[i][3]?'off':L[i][2]>=75?'gold':''}"><img src="./art/people/${L[i][1]}.webp" alt=""><small>${esc(L[i][0])}</small></span>`).join('')}<span class="me" style="left:50%;top:50%"><img src="./art/judge/${me}${a<33?'-w':a<45?0:a<57?1:2}.webp" alt="나"></span></div>`};
function open(tab){if(!on())return;const n=N(),k=K(),t=T(),l=L(),b=L2(),c=charmNow(),h=handOf(n.hand),m=mon(),no=t.ap<1,y=Mk().year();tab=ui.knTab=['fam','love','pal','mate'].includes(tab)?tab:ui.knTab||'fam';normal();
 const TABS=[['fam','가족'],...(S.couple?[]:[['love','연인']]),['pal','친구'],['mate','법원']],L_=nodes(tab),row=(src,nm,d,v,acts='',cls='')=>`<li class="${cls}"><img src="./art/people/${src}.webp" alt=""><div><b>${esc(nm)}</b><small>${esc(d)}</small>${bar(v)}</div>${acts?`<p>${acts}</p>`:''}</li>`;
 const fam=(who)=>{const x=n[who],cost=price(who==='mom'?6:8);return `<button type="button" data-action="knCall" data-k="${who}" ${x.call===m?'disabled':''}>${x.call===m?'통화했어요':'전화'}</button><button type="button" data-action="knMeal" data-k="${who}" ${no||x.meal===m||have()<cost?'disabled':''}>${x.meal===m?'먹었어요':`밥 ${won(cost)}`}</button>${who==='mom'?`<button type="button" data-action="knCheck" ${m-(x.chk??-99)<12||have()<price(45)?'disabled':''}>${m-(x.chk??-99)<12?'올해 검진 했어요':`검진 ${won(price(45))}`}</button>`:''}`};
 const list=tab==='fam'?[k.momGone?'':row(MOMF(),'엄마',`${momWord(n.mom.hp)}${m-n.mom.last>2?` · ${m-n.mom.last}달째 못 뵀어요`:''}`,n.mom.v,fam('mom')),row(SIBF,'동생',m-n.sib.last>3?`${m-n.sib.last}달째 연락을 못 했어요`:near(n.sib.v),n.sib.v,fam('sib')),l&&wed(l)?row(img(l.id),nameOf(l.id),'같이 사는 사람',l.v,'<button type="button" data-action="lvOpen">보기</button>'):'',k.child?row('c-f0',k.child.name,kidWord(),k.child.b):'']
  :tab==='love'?[l,b].filter(Boolean).map((x,i)=>row(img(x.id),nameOf(x.id),wed(x)?'같이 사는 사람':i?'아무도 모르는 사람':x.deep?'깊은 사이':'만나는 사람',x.v,i?'<button type="button" data-action="knSwap">보기</button>':'<button type="button" data-action="lvOpen">보기</button>')).concat((t.lh||[]).slice(-6).map(x=>row(img(x[0]),nameOf(x[0]),x[1]==='이혼'?'갈라선 사람':'헤어진 사람',0,'','off')))
  :L_.map(x=>{const id=Object.keys(k.met).find(i=>P(i)[0]===x[0]);return row(x[1],x[0],k.gone[id]?'연락이 끊겼어요':n.ever.includes(id)?'평생 갈 사이':`${Ci().job(id)} · ${root.VerdictFolk?.ageOf(id)||''} · ${Ci().level(k.v[id])}`,x[2],k.gone[id]?'':(root.VerdictBond?.button(id)||'')+(root.VerdictFolk?.button(id)||''),k.gone[id]?'off':'')});
 modal('내 사람들',`${J('echo')}<div class="kn-me"><div><small>매력</small><b>${c}</b><span>${charmWord(c)}</span></div><div><small>사람들이 말하는 나</small><b class="w">${h[1]}</b><span>${h[2]}</span></div></div>
 <div class="mk-tabs">${TABS.map(([k_,x])=>`<button type="button" data-action="knTab" data-k="${k_}" aria-pressed="${k_===tab}">${x}</button>`).join('')}</div>${L_.length?orbit(L_.slice(0,12)):''}<ul class="kn-list">${list.join('')||`<li class="none">${tab==='love'?'지금은 만나는 사람이 없어요.':'아직 아는 사람이 없어요.'}</li>`}</ul>${b&&tab==='love'?`<p class="small ci-warn">이번 달에 들킬 확률 ${pct(caughtNow())}</p>`:''}${tab==='pal'?root.VerdictFolk?.ledger()||'':''}`,
 `<div class="t4-stack"><button class="btn outline full" data-action="hubGo">닫기</button>${quiet('alOpen',`온라인 사진첩${root.VerdictAlbum?.fresh()?` · 새 사진 ${root.VerdictAlbum.fresh()}장`:''}`)}${tab==='love'&&!l?quiet('lvOpen','누군가를 만나러 간다'):tab==='pal'||tab==='mate'?quiet('actOpen','약속 보러 가기','data-k="meet"'):''}</div>`)}
const kidWord=()=>{const a=Math.floor((mon()-K().child.m)/12);return a<1?'아직 걷지 못해요':`${a}살`};
function call(w){const x=N()[w];if(!x||x.call===mon()||w==='mom'&&K().momGone)return;x.call=mon();x.last=mon();x.v=cap(x.v+4,0,100);const i=x.cn=(x.cn||0)+1,d=change({stress:-3});save();modal(w==='mom'?'엄마':'동생',`${J('echo')}${quote(CALL[w][i%CALL[w].length])}${FX(d)}`,btn('knOpen','전화를 끊는다 ▶'))}
function meal(w){const x=N()[w],c=price(w==='mom'?6:8);if(!x||x.meal===mon()||T().ap<1||have()<c||w==='mom'&&K().momGone)return;S.cash-=c;Mo().spend(1,'meet');x.meal=x.last=mon();x.v=cap(x.v+10,0,100);if(w==='mom')x.hp=cap(x.hp+1,0,100);hand(1);const i=x.mn=(x.mn||0)+1,d=change({heart:4,stress:-7});save();modal(w==='mom'?'엄마와 밥':'동생과 밥',`${J('echo')}${quote(MEAL[w][i%MEAL[w].length])}${FX(d)}`,btn('knOpen','집에 데려다준다 ▶'))}
function check(){const x=N().mom,c=price(45);if(K().momGone||mon()-(x.chk??-99)<12||have()<c)return;S.cash-=c;x.chk=mon();x.hp=cap(x.hp+7,0,100);x.v=cap(x.v+3,0,100);const d=change({heart:3});save();modal('엄마의 검진',`${J('echo')}${quote(x.hp>=60?'의사가 말했습니다. “혈압만 조심하세요.” 엄마가 나오면서 말했습니다. “거봐. 돈 아깝게.” 걸음은 빨랐습니다.':'의사가 약을 두 가지 더 줬습니다. 엄마는 약 봉투에 요일을 크게 적었습니다. 글씨가 조금 떨렸습니다.')}${FX(d)}`,btn('knOpen','모셔다드린다 ▶'))}

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,k=el?.dataset.k,i=+(el?.dataset.i??0);if(!a||el.disabled||!on())return before(e);if(a==='hubGo'||a==='monthNext')normal();
 const f={knOpen:()=>open(),knTab:()=>open(k),knPick:()=>pick(i),knDeep:()=>deep(i),knSpark:()=>spark(i),knTip:()=>tip(i),knCaught:()=>found(i),knStray:()=>stray(i),knAsk:twoAsk,knTwo:()=>two(i),knSwap:swap,knCall:()=>call(k),knMeal:()=>meal(k),knCheck:check}[a];
 if(!f){const out=before(e);if(a==='mkGiven'&&on())hand(4);return out}e.preventDefault();const b=Bk()?.state(),cat={knPick:'bill',knMeal:'meet',knCheck:'fam',knTip:'bill'}[a]||'love',pur=()=>S.cash-(K()?.debt||0);if(b)root.VerdictBook.sync(b,pur());f();if(b&&T()?.bk===b)root.VerdictBook.sync(b,pur(),cat)};
root.VerdictKin={...api,month,show,open,hand,charmNow,facts,twoLine,wedding,normal,mult:()=>on()?warmth(N().hand):1,extra:()=>T()?.kn?years(T().kn.mom.hp):0,state:()=>T()?.kn||null,caughtNow,
 title:q=>({knsc:()=>words(scOf(q)?.t||'',q),kndeep:()=>nameOf(L()?.id)||'늦은 밤',knspark:()=>P(q[2])[0],kntip:()=>q[3]?'그때 그 말':'전화를 안 받는 친구',kncaught:()=>'식탁 위의 휴대폰',knstray:()=>'외투 주머니의 영수증'}[q[1]]?.()||'소식'),sub:q=>q[1]==='knsc'?G[scOf(q)?.g]||'사람':'사람'};
})(typeof window!=='undefined'?window:globalThis);
