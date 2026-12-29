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
const HAND=[[72,'통 큰 사람','한번 친해지면 오래 가요. 돈을 빌려 달라는 부탁도 자주 받아요'],[55,'밥 잘 사는 사람','먼저 연락이 와요'],[32,'제 몫은 내는 사람','아무도 뒷말을 안 해요'],[0,'지갑이 무거운 사람','계산할 때 아무도 내가 돈을 낼 거라고 기대하지 않아요']];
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
 ['job','fam',[4,60],'sib','동생의 서른두 번째 원서','동생이 서른두 번째 입사 지원에서도 떨어지고 사흘째 방에서 나오지 않는다고 엄마가 알려 줬습니다. 동생은 전화로 괜찮다고 합니다.‖취업에 지친 동생을 어떻게 도울까요?',
  ['아무것도 묻지 않고 밥을 산다‖care',6,{heart:4,stress:-3},'말없이 밥을 사 줬더니 동생이 갈비탕 두 그릇을 먹고 물었습니다. “왜 안 물어봐?” 물어보면 둘 다 울 것 같아 그랬습니다.',{sib:12,hand:2}],
  ['자기소개서를 같이 고친다‖check',0,{law:2,heart:3},'자기소개서에서 ‘성실합니다’를 일곱 번 지우고 분식집에서 11년 동안 순대를 썬 이야기를 썼습니다. 동생은 서른세 번째에 붙었습니다.',{sib:14}],
  ['아는 회사에 부탁해 본다‖bold',0,{fame:-2,stress:5},'아는 회사에 부탁해 보겠다고 하자 동생이 전화를 끊었습니다. 5분 뒤에 ‘판사가 그러면 안 되지’라고 문자가 왔습니다.',{sib:-6}]],
 ['rent','fam',[8,130],'mom','엄마 가게 집세','엄마가 운영하는 분식집의 새 건물 주인이 집세를 두 배로 올려 달라고 합니다. 엄마는 아무 말 없이 튀김 값만 백 원 올렸습니다.‖집세 걱정을 하는 엄마를 어떻게 도울까요?',
  ['모자란 집세를 보탠다‖care',360,{heart:5},'집세를 보태려고 보낸 봉투를 엄마가 세 번이나 돌려보냈습니다. 네 번째에는 봉투 대신 튀김 한 상자가 왔습니다. 이번엔 돈을 받으셨나 봅니다.',{mom:12,hand:3}],
  ['법으로 정한 집세 인상 한도를 본다‖rule',0,{law:5,heart:2},'법을 찾아보니 엄마 가게는 집세를 한 번에 5%까지만 올릴 수 있었습니다. 엄마는 그 법 조항을 외워서 건물 주인 앞에서 말했습니다.',{mom:10}],
  ['가게를 접자고 한다‖frank',0,{stress:7},'가게를 접자고 하자 엄마가 국자를 내려놓고 물었습니다. “그럼 나는 뭐 해?” 뭐라고 대답해야 할지 몰랐습니다.',{mom:-9,hp:-4}]],
 ['feast','fam',[12,210],'mom','명절 전날','명절을 맞아 재판 기록 두 상자를 들고 엄마 집에 왔습니다. 동생은 누워 있고 혼자 전을 부치던 엄마가 상자를 보고 묻습니다.‖오늘도 일하려고 그걸 가져왔니?',
  ['오늘은 일 안 하고 같이 놀게요‖ease',12,{heart:5,stress:-12},'기록 상자를 현관에 두고 셋이 고스톱을 쳤습니다. 엄마가 판돈을 다 따서 냉장고에 자석으로 붙여 놨습니다.',{mom:9,sib:6}],
  ['동생이랑 전부터 부칠게요‖care',5,{heart:4,stress:-8},'동생을 일으켜 같이 전을 부쳤습니다. 동생이 만든 동그랑땡은 세모였는데 접시에서 제일 먼저 없어졌습니다.',{mom:7,sib:9}],
  ['방에서 기록 좀 읽을게요‖goal',0,{law:6,stress:3},'방에서 기록을 읽는데 문틈으로 전 한 접시가 들어왔습니다. 식기 전에 먹으라는 쪽지가 붙어 있었지만 다 읽고 보니 이미 식었습니다.',{mom:-5}]],
 ['send','fam',[30,230],'mom','시장 계모임 여행','시장에서 함께 장사하는 사람들이 온천 여행을 간답니다. 엄마는 분식집을 비울 수 없어 못 간다면서도 여행 전단지를 접어 앞치마에 넣어 뒀습니다.‖온천 여행 얘기를 듣고 어떻게 할까요?',
  ['여행비를 내고 가게도 맡는다‖care',95,{heart:7,body:1,stress:2},'엄마 여행비를 내고 이틀 동안 대신 떡볶이를 팔았습니다. 온천에서 찍은 사진 속 엄마가 그렇게 활짝 웃는 모습은 처음 봤습니다.',{mom:16,hp:7,hand:3}],
  ['동생과 여행비를 반씩 낸다‖rule',48,{heart:4},'여행비를 반씩 내자 동생은 자기 몫이 사흘치 월급이라고 했습니다. 엄마는 온천에서 삶은 달걀을 두 판이나 사 왔습니다.',{mom:12,sib:8,hp:5}],
  ['다음에 같이 가자며 말을 돌린다‖hide',0,{stress:4},'다음에 나랑 같이 가자고 하니 엄마가 “그래, 다음에” 하고 전단지를 버렸습니다. 그 뒤로도 여행 날짜를 잡지 못했습니다.',{mom:-6}]],
 ['sibloan','fam',[48,175],'sib','동생의 창업','회사를 그만둔 동생이 집에 찾아와 가게를 열려면 {$2000}만 있으면 된다고 합니다. 내 눈을 피하고 벽지만 보며 묻습니다.‖형편 되면 가게 낼 돈 좀 보태 줄래?',
  ['갚지 않아도 돼, 다 줄게‖care',2000,{heart:5,stress:4},'돈을 다 줬더니 동생은 엄마 이름을 넣은 간판을 달고 가게를 열었습니다. 첫 손님과 두 번째 손님은 나였고 세 번째부터는 모르는 사람이었습니다.',{sib:22,hand:6}],
  ['계약서 쓰고 절반 빌려줄게‖rule',1000,{law:3},'절반을 빌려주자 동생은 계약서에 도장을 찍으며 “정 없다”라고 했습니다. 그래도 매달 25일에 꼬박꼬박 돈을 갚았습니다.',{sib:4,back:1000}],
  ['가게 낼 계획부터 같이 보자‖check',0,{insight:3,heart:2},'계획서 셋째 줄에서 계산이 틀린 걸 찾았습니다. 동생이 밤새 고쳐 보니 처음 말한 돈의 절반도 안 들어서 자기 돈으로 가게를 냈습니다.',{sib:9}]],
 ['phishmom','fam',[70,240],'mom','엄마가 받은 전화','법정 대기실에 있는데 은행 앞에 계신 엄마한테서 전화가 왔습니다. “네가 사고를 냈다고 전화가 왔어. 합의금으로 {$800}을 보내라는데…”‖엄마에게 뭐라고 할까요?',
  ['전화 끊지 마세요, 지금 갈게요‖bold',2,{body:2,heart:5,stress:4},'전화를 끊지 않고 뛰어가니 엄마가 통장을 가슴에 안고 있었습니다. 나를 보고도 한참 못 믿더니 말했습니다. “목소리가 똑같았어.”',{mom:12}],
  ['은행 직원 좀 바꿔 주세요‖check',0,{insight:4},'전화를 넘겨받은 직원이 송금을 막았습니다. 이번 달에만 네 번째라기에 엄마와 나만 아는 암호를 ‘세모 동그랑땡’으로 정했습니다.',{mom:9}],
  ['에이, 저 멀쩡해요. 집에 가세요‖ease',0,{stress:8},'괜찮다고 했지만 엄마는 “그래도 혹시 모르니까” 하며 돈을 보냈습니다. {$800}은 외국으로 넘어갔고 엄마는 1년 동안 그 얘기를 꺼내지 못했습니다.',{mom:-8,hp:-6,lose:800}]],
 ['sibwed','fam',[80,240],'sib','동생이 결혼할 사람','동생이 결혼할 사람을 집에 데려왔습니다. 말수가 적고 현관에 신발을 가지런히 놓는 사람입니다. 엄마가 부엌으로 나를 불러 그 사람이 어떤 것 같냐고 묻습니다.‖엄마에게 뭐라고 할까요?',
  ['마음에 들어요. 집값도 보탤게요‖care',1500,{heart:6},'둘이 살 집에 돈을 보탰더니 동생이 결혼식에서 감사 인사를 읽다가 내 이름에서 목이 메었습니다. 신발을 가지런히 놓던 그 사람이 나머지를 읽어 줬습니다.',{sib:20,mom:8,hand:5}],
  ['글쎄요, 좋아 보이긴 해요‖hide',50,{heart:3,stress:-4},'좋은 사람 같다고만 하니 엄마가 고개를 끄덕이며 물었습니다. “신발 봤지?” 엄마도 신발을 눈여겨봤던 겁니다.',{sib:10,mom:5}],
  ['몇 가지 직접 물어볼게요‖check',50,{insight:3},'그 사람은 내 질문에 다 대답해 줬지만 동생은 법정에서 증인한테 따져 묻는 줄 알았답니다. 사흘 동안 내 전화를 받지 않았습니다.',{sib:-7}]],
 ['gran','fam',[50,262],'gran','엄마와 아이','내가 법원에서 판결을 선고하는 동안 엄마가 가게를 닫고 집에 와서 열이 난 아이를 돌봐 줬습니다. 저녁에 보니 엄마는 아이 이마에 손을 얹은 채 잠들었습니다.‖아이를 돌봐 준 엄마에게 어떻게 고마움을 전할까요?',
  ['하루치 매상을 계산해 드린다‖check',30,{heart:3},'하루 장사 못 한 만큼 돈을 드렸더니 엄마가 봉투를 아이 베개 밑에 넣었습니다. 다음 날 아이는 부자가 됐다며 뛰어다녔습니다.',{mom:5,child:3}],
  ['주말마다 아이와 찾아뵙는다‖care',4,{heart:6,stress:-6},'주말마다 아이를 데리고 엄마 집에 갔더니 아이가 분식집 메뉴판을 보며 글자를 배웠습니다. 제일 먼저 읽은 말은 ‘튀김’입니다.',{mom:15,hp:5,child:6}],
  ['말없이 이불을 덮어 주고 눕는다‖hide',0,{heart:5,stress:-12},'두 사람에게 이불을 덮어 주고 나도 옆에 누웠습니다. 새벽에 깨 보니 엄마가 이불을 전부 내 쪽으로 끌어다 덮어 놨습니다.',{mom:10,child:4}]],
 ['niece','fam',[190,420],'sib','조카의 질문','거실에서 조카가 판사인 내게 거짓말 이야기를 꺼냅니다. 다들 조용해지고 동생은 웃음을 참습니다.‖판사는 누가 거짓말하면 다 알아요?',
  ['다 알 수는 없지‖frank',0,{heart:4,insight:2},'다 알 수는 없다고 하자 조카가 “그럼 어떻게 해요?”라고 물었습니다. 끝까지 들어 본다고 했더니 그날부터 뭐든 끝까지 들으라고 합니다.',{sib:7}],
  ['그럼, 다 알지‖ease',0,{stress:-7},'다 안다고 하자 조카가 방에서 깨진 화분을 들고 나왔습니다. 동생은 두 달째 집에서 키우지도 않는 고양이를 의심하고 있었습니다.',{sib:9}],
  ['법원에 가서 직접 볼래?‖bold',5,{heart:4,fame:1},'법원에 데려갔더니 조카가 판사석에 앉아 말했습니다. “엄마한테 숙제 없음을 선고합니다.” 법원 경위가 입으로 땅땅 소리를 내 줬습니다.',{sib:12}]],
 ['care','fam',[185,300],'mom','밤마다 깨시는 엄마','엄마가 밤마다 자꾸 깨셔서 누군가 곁을 지켜야 합니다. 동생은 가게를 열어야 하고 나는 재판이 있어 둘 다 먼저 말을 꺼내지 못합니다.‖밤에 엄마를 돌볼 일은 어떻게 할까요?',
  ['밤에 돌봐 줄 사람을 구한다‖care',420,{heart:2},'밤에 엄마를 돌봐 줄 분을 구했더니 두 분은 금세 말을 놓을 만큼 가까워졌습니다. 밤마다 함께 드라마 이야기를 한답니다.',{mom:5,hp:8,sib:6}],
  ['동생과 사흘씩 번갈아 맡는다‖rule',0,{heart:7,stress:9,body:-1},'동생과 사흘씩 번갈아 엄마 곁을 지키기로 하고 엄마 방에 간이침대를 놨습니다. 새벽에 엄마가 내 이름을 불러서 일어났더니 그냥 한번 불러 봤다고 하셨습니다.',{mom:14,hp:10,sib:10}],
  ['난 재판이 있으니 동생에게 맡긴다‖gain',150,{stress:8},'부탁을 받아들인 동생이 혼자 엄마를 돌보다 석 달 만에 쓰러졌습니다. 둘 다 먼저 미안하다고 하려다 말이 겹쳤습니다.',{sib:-14,hp:5}]],
 ['inherit','fam',[262,420],'nomom','분식집 열쇠','엄마가 남긴 분식집 건물을 어떻게 나눌지 정하려고 동생과 식탁에 앉았습니다. 작은 건물이지만 값이 꽤 나가는데 둘 다 식탁 위 서류를 보지 못합니다.‖엄마가 남긴 분식집 건물을 어떻게 할까요?',
  ['동생에게 전부 준다‖care',0,{heart:7},'분식집을 넘겨받은 동생은 간판도 엄마가 쓰던 국자도 그대로 뒀습니다. 아직 엄마가 만든 튀김 맛은 못 낸답니다.',{sib:22,hand:5}],
  ['법대로 반씩 나눈다‖rule',0,{law:3},'법대로 반씩 나누기로 하니 3분 만에 서류에 도장 두 개가 나란히 찍혔습니다. 같이 국밥을 먹으러 가서 밥값도 반씩 냈습니다.',{sib:-3,gain:4000}],
  ['팔지 않고 주말마다 같이 장사한다‖bold',200,{heart:6,stress:-6},'가게를 팔지 않고 둘이 문을 열었더니 첫 주에 손님이 열한 명 왔습니다. 다섯 명은 엄마를 찾았고 나머지 여섯 명에게는 순대를 더 줬습니다.',{sib:16}]],
 ['sibback','fam',[300,475],'sib','동생이 내민 봉투','밥을 사겠다던 동생이 식당에서 봉투를 내밉니다. “옛날에 아무것도 안 묻고 밥 사 준 날 있잖아. 그날 밥값이야.”‖이제 내가 갚아도 되지?',
  ['그래, 잘 받을게‖frank',0,{heart:5,stress:-8},'봉투를 열어 보니 돈 대신 동생 가게 식권이 백 장 들어 있었습니다. 뒷면에는 ‘유통 기한 없음’이라고 적혀 있었습니다.',{sib:10}],
  ['그 돈으로 둘이 온천 가자‖care',30,{stress:-16,heart:3},'동생과 간 온천에 엄마가 삶아 오던 것과 똑같은 달걀이 있었습니다. 둘 다 두 판씩 샀습니다.',{sib:14}],
  ['내가 언제 밥을 사 줬지?‖hide',0,{heart:4},'모르는 척하자 동생이 엄마가 하던 말을 그대로 했습니다. “거짓말하는 거 다 보여.”',{sib:8}]],
 /* somebody loved */
 ['house1','love',[3,200],'near','{N}의 집에 처음 간 날','{N|이} 처음으로 나를 집에 초대했습니다. 현관에서 신발을 벗는데 평소에 어떻게 사는지 궁금해집니다.‖집에 들어가서 뭘 볼까요?',
  ['책장을 살펴본다‖check',0,{insight:4},'책장에 책보다 고지서가 많은지, 책에 읽은 흔적이 있는지 살폈습니다. {N|이} 물었습니다. “수사하세요?”',{lv:3,clue:1}],
  ['냉장고를 열어 본다‖bold',0,{insight:3,stress:-4},'엄마가 보내 준 반찬이 있나 냉장고를 열어 봤습니다. 뒤에서 {N|이} 김치를 꺼내 줬습니다.',{lv:6,clue:1}],
  ['집은 안 보고 {N|만} 본다‖care',0,{stress:-10,heart:2},'계속 쳐다보자 “저 뭐 묻었어요?” 하길래 아니라고 했습니다. 나중엔 집이 어떻게 생겼는지 하나도 기억나지 않았습니다.',{lv:11}]],
 ['meetfam','love',[10,300],'near','상견례','한정식집에서 두 집안이 상견례를 합니다. 옆에서 엄마가 물잔을 드는데 {N}의 부모님이 내게 묻습니다.‖판사 월급으로 집은 어떻게 살 건가요?',
  ['둘이 벌어서 천천히 사겠습니다‖frank',28,{heart:3},'둘이 벌어 집을 사겠다고 하자 잠깐 조용해졌습니다. 그러다 {N}의 아버지가 말했습니다. “우리도 그렇게 샀지.”',{lv:7,mom:6}],
  ['우선 제일 좋은 상으로 시킬까요?‖hide',85,{fame:2,stress:4},'제일 좋은 상을 시키니 접시가 스물두 개 나오고 집 얘기는 그쳤습니다. 엄마는 아깝다며 세 접시를 싸 왔고 다음 날 {N}의 부모님이 과일을 보내셨습니다.',{lv:5,hand:4}],
  ['엄마처럼 아껴서 꼭 사겠습니다‖goal',28,{heart:5},'엄마가 분식집에서 11년 동안 하루도 안 쉬고 일한 얘기를 하자 엄마 귀가 빨개졌습니다. {N}의 어머니가 엄마 손을 잡았습니다.',{lv:8,mom:14}]],
 ['purse2','love',[6,220],'near','둘이 쓰는 통장','{N|이} 둘이 먹는 밥값을 낼 통장을 같이 만들자고 합니다. 둘이 받는 월급은 서로 다릅니다.‖매달 같은 금액을 넣을까?',
  ['각자 버는 만큼 나눠 내자‖check',20,{insight:2,heart:2},'월급에 맞춰 각자 낼 비율을 계산하니 소수점까지 나왔습니다. {N|이} 웃다가 소수점 아래는 빼자고 했습니다.',{lv:6}],
  ['밥값은 내가 다 낼게‖care',40,{stress:2},'밥값을 다 내겠다고 하자 {N|이} 고맙다고 했지만 표정은 어색했습니다. 뭐가 마음에 걸렸을지 오래 생각했습니다.',{lv:2,hand:4}],
  ['그래, 똑같이 넣자‖rule',20,{stress:-4},'같은 금액을 넣고 다섯 달이 지나니 12만 원이 남았습니다. 그 돈을 어디에 쓸지 의논하며 밥을 먹다 12만 원을 다 썼습니다.',{lv:7,hand:-1}]],
 ['phish2','love',[12,478],'near','{N}에게 온 문자','{N|이} 화면이 까맣게 변한 휴대폰을 보여 줍니다. ‘택배 주소가 틀렸습니다. 여기를 누르세요.’라는 문자에 적힌 링크를 눌렀답니다.‖나 벌써 눌렀는데 이제 어떡해?',
  ['은행에 전화해서 출금부터 막자‖goal',0,{law:3,insight:2},'은행 아홉 군데에 전화해 40분 만에 돈이 더 빠져나가지 않게 막았습니다. 이미 나간 돈은 3만 원이었고 {N|이} 3만 원짜리 저녁을 샀습니다.',{lv:9}],
  ['난 같이 못 가. 은행에 가 봐‖frank',0,{stress:7},'같이 갈 수 없다고 하자 {N|이} 혼자 은행에 갔습니다. 거기서 두 시간이나 줄을 섰답니다.',{lv:-13}],
  ['내 휴대폰으로 같이 신고하자‖care',2,{heart:4},'같이 신고하고 경찰서 의자에 앉아 기다리다 둘 다 졸았습니다. 담당 형사가 부부냐고 묻자 둘 다 바로 대답을 못 했습니다.',{lv:8}]],
 ['inlaw','love',[60,478],'wed','{N}의 삼촌이 건 전화','{N}의 삼촌이 처음으로 내게 전화해 가게 소송 얘기를 꺼냅니다. 내가 판사라서 물어볼 게 있답니다.‖어느 재판부가 맡아야 우리한테 유리해요?',
  ['그건 말씀드릴 수 없어요‖rule',0,{law:4,stress:4},'대답을 거절했더니 명절에 삼촌이 내게서 멀리 떨어져 앉았습니다. {N|이} 내 접시에 갈비를 하나 더 올려 줬습니다.',{lv:3}],
  ['아는 변호사 번호만 드릴게요‖care',0,{heart:3},'삼촌은 소개받은 변호사에게 사건을 맡겼습니다. 1년간 소송을 벌인 끝에 절반쯤 이겼습니다. 삼촌이 보내 온 과일을 돌려보내느라 애를 먹었습니다.',{lv:5}],
  ['재판부 얘기 조금만 해 드릴게요‖bold',0,{stress:7},'재판부 얘기를 조금 해 드렸더니 삼촌이 내 말을 온 집안에 퍼뜨렸습니다.',{lv:6,seed:'call',as:'kin:court'}]],
 ['career2','love',[50,420],'wed','{N}의 새 일자리','{N}에게 먼 도시에서 평생 기다려 온 일자리 제안이 왔습니다. 가면 주말에만 만날 수 있어 {N|이} 안 가도 된다고 하지만 가고 싶은 눈치입니다.‖나 그 도시로 일하러 가도 될까?',
  ['응, 꼭 가 봐‖care',120,{heart:6,stress:7},'가라고 한 뒤로 일요일 저녁마다 역에서 헤어졌습니다. 2년 뒤 {N|이} 돌아와 말했습니다. “그때 안 갔으면 너한테 평생 ‘그때 갈 걸 그랬나?’ 하고 물었을 거야.”',{lv:9}],
  ['나도 그쪽 법원에 지원해 볼게‖bold',30,{heart:4,fame:-3},'그쪽 법원으로 옮기겠다고 신청하면서 이유를 ‘같이 살려고’라고 적었습니다. 인사 담당자가 그 칸에 그렇게 쓴 사람은 처음이랍니다.',{lv:14}],
  ['여기 남아 주면 안 될까?‖frank',0,{stress:4},'가지 말아 달라고 하자 알겠다고 했습니다. 그 뒤로 {N|이} 혼자 그 도시 날씨를 찾아봤습니다.',{lv:-15}]],
 ['sick2','love',[180,470],'wed','{N}의 검사 결과','{N|이} 병원에서 온 검사 결과 봉투를 냉장고 위에 올려 뒀습니다. 사흘째 봉투를 열지 않고 있습니다.‖사흘째 그대로인 봉투를 보고 어떻게 할까요?',
  ['같이 봉투를 열어 보자고 한다‖care',260,{heart:7,stress:6},'같이 검사 결과를 보니 작은 혹이 있었습니다. {N|이} 두 시간 동안 수술을 받는 사이 나는 복도를 이백 번 걸었습니다. 수술을 마치고 나오며 내게 물었습니다. “재판은?”',{lv:14}],
  ['모르는 척 저녁을 차린다‖hide',8,{heart:4,stress:5},'저녁을 차렸더니 찌개를 뜨던 {N|이} 물었습니다. “열어 봤지?” 안 열어 봤다고 하고 둘이 같이 열었습니다.',{lv:10}],
  ['의사 친구에게 먼저 조언을 구한다‖ask',0,{insight:4,stress:4},'의사 친구에게 먼저 물어본 걸 나중에 {N|이} 알고 서운해했습니다. “나한테 먼저 물어봤어야지.”',{lv:-4}]],
 ['twoold','love',[330,478],'wed','둘만 남은 집','저녁 여섯 시, 집에 둘만 있는데 {N|이} 신문을 거꾸로 들고 있습니다. 둘 다 할 일이 없어 텔레비전 소리만 듣고 있습니다.‖우리 저녁에 뭐 할까?',
  ['같이 춤 배우러 가자‖bold',24,{body:4,stress:-10},'같이 춤을 배우다 발을 서른 번 밟았더니 강사가 말했습니다. “두 분은 싸우면서 추시네요.” 석 달 뒤엔 같은 말이 칭찬이 됐습니다.',{lv:12}],
  ['우리 처음 만난 날 얘기하자‖ease',0,{heart:5,stress:-8},'처음 만난 날 얘기를 해 보니 둘의 기억이 다섯 군데나 달랐습니다. 증거가 없어 누구 말이 맞는지 판결은 못 내렸습니다.',{lv:11}],
  ['넌 하고 싶은 거 해. 난 책 볼게‖care',0,{stress:-6,insight:2},'같은 방에서 {N|은} 화분에 물을 주고 나는 책을 읽었습니다. 책을 읽다 들리는 물 주는 소리가 좋았습니다.',{lv:5}]],
 /* friends */
 ['tip','pal',[30,478],'pal','{N}의 투자 고민','{N|이} 적금을 깨고 내게 통장을 들고 왔습니다. 내가 투자할 곳을 잘 고른다며 물어봅니다.‖요즘은 이 돈으로 뭘 사면 돼?',
  ['내가 눈여겨본 걸 알려 줄게‖bold',0,{insight:2,stress:3},'눈여겨본 투자처를 말해 줬더니 {N|이} 받아 적고 밑줄을 두 번 그었습니다. 돈을 벌었는지는 열 달쯤 지나면 알 수 있습니다.',{tip:1}],
  ['나도 잘 몰라‖frank',0,{heart:2},'모른다고 하자 {N|이} 웃으며 통장을 넣었습니다. “판사도 모르면 누가 알아.” 조금 섭섭해 보였습니다.',{pal:-2}],
  ['다시 적금에 넣자‖care',5,{insight:2,heart:3},'같이 은행에 가서 다시 적금에 넣었더니 이자가 조금 깎였습니다. {N|이} 나중에 그 돈으로 이를 고쳤습니다.',{pal:7}]],
 ['envy','pal',[60,478],'pal','내 밥값 얘기','모임에 다녀온 사람이 {N|이} 내 뒷얘기를 했다며 전해 줍니다. “걔는 판사 되고 변했어. 밥값 낼 때 봐라.”‖밥값 얘기를 듣고 뭘 할까요?',
  ['다음 모임에선 웃으며 한턱낸다‖ease',42,{fame:2,stress:4},'내가 밥값을 낸 날 {N|이} 제일 많이 먹었습니다. 계산하고 나오니 {N|이} 따라 나와 담배만 만지작거리다 말했습니다. “들었구나.”',{pal:6,hand:6}],
  ['{N|을} 따로 만나 이유를 묻는다‖ask',8,{heart:5,stress:2},'왜 그런 말을 했냐고 묻자 {N|이} 한참 뒤에 털어놨습니다. “나 이번에 또 떨어졌거든.” 속상해서 내 얘기를 꺼낸 거였습니다.',{pal:14}],
  ['앞에선 웃고 뒤에선 {N} 흉을 본다‖hide',0,{stress:-3,fame:-4},'내가 한 뒷얘기도 그대로 전해졌습니다. 양쪽에 말을 옮긴 사람은 늘 같은 사람이었습니다.',{pal:-18}]],
 ['surety','pal',[160,478],'pal','보증 부탁','{N|이} 석 달만 보증을 서 달라며 서류를 내밉니다. 법정에서 이런 서류에 이름을 썼다가 남의 빚을 대신 갚게 된 사람을 많이 봤습니다.‖여기 이름 좀 써 줄래?',
  ['그래, 보증 서 줄게‖bold',0,{stress:8},'보증을 서 줬더니 {N|이} 약속대로 석 달 만에 서류를 찢었습니다. 찢은 조각을 액자에 넣어 줬습니다.',{pal:26,hand:6,p:['insight',.3,.004],no:[{stress:16,law:2},'보증을 선 지 석 달째 되는 날, 전화를 걸었더니 휴대폰이 꺼져 있었습니다. 은행에서 내 이름이 적힌 봉투가 왔습니다.',{pal:-60,lose:2600}]}],
  ['보증 대신 돈을 조금 줄게‖care',300,{heart:3,stress:3},'{N|이} 한참 망설이다 돈을 받으며 “네가 제일 현명하다”라고 했는데 칭찬인지는 모르겠습니다. 2년 뒤에 절반을 돌려받았습니다.',{pal:7,hand:4,back:150}],
  ['미안해. 난 누구 보증도 안 서‖rule',0,{law:3},'보증은 서지 않는다고 하고 법정에서 본 사람 셋이 보증을 섰다가 집을 잃은 얘기를 들려줬습니다. {N|이} 서류를 가방에 넣었습니다. 아마 다른 사람에게 부탁하러 갔을 겁니다.',{pal:-5}]],
 ['fired','pal',[130,440],'pal','평일 낮의 {N}','화요일 오후 두 시, 법원 앞 벤치에 {N|이} 양복을 입고 앉아 있습니다. 회사에서 해고된 지 한 달이 됐는데 집에는 아직 말 못 했답니다.‖나 이제 뭘 하면 좋을까?',
  ['나 반차 낼게, 같이 영화 보자‖ease',6,{heart:6,stress:-6},'반차를 내고 같이 영화를 보러 갔더니 관객 넷이 다 양복 차림이었습니다. {N|이} 말했습니다. “나만 그런 게 아니네.”',{pal:17}],
  ['석 달은 내가 생활비 댈 테니 쉬어‖care',450,{heart:5},'{N|이} 생활비 봉투를 안 받아서 가방에 몰래 넣었습니다. 1년 뒤 같은 봉투에 돈이 더 들어 돌아왔습니다.',{pal:15,hand:7,back:480}],
  ['부당하게 해고됐는지 같이 보자‖check',0,{law:5},'해고 서류 여섯 장에 문제가 되는 부분을 빨간 줄로 표시해 줬더니 {N|은} 두 달 치 월급을 더 받았습니다. 회사로 돌아가지는 않았습니다.',{pal:11}]],
 ['mc','pal',[24,280],'pal','결혼식 사회','결혼을 앞둔 {N|이} 내게 말합니다. “판결문 읽듯이만 하지 마.”‖내 결혼식 사회 봐 줄 거지?',
  ['응, 농담 열 개 준비할게‖ease',10,{fame:3,stress:-6},'준비한 농담 아홉 개에 아무도 웃지 않았습니다. 열 개째에 내가 먼저 웃어 버렸더니 그제야 다들 웃었습니다.',{pal:14}],
  ['응, 아예 판결을 내려 줄게‖bold',10,{fame:4},'“주문. 두 사람은 평생 함께 살라.” 판결을 내리듯 말하자 하객 이백 명이 일어섰습니다. 지금도 그 영상이 돌아다닙니다.',{pal:16}],
  ['사회 대신 축의금을 많이 낼게‖care',100,{stress:-2},'내 대신 사회를 본 친구는 농담을 할 때마다 하객을 웃겼습니다. {N|이} 고맙다고 했는데 축의금 얘기는 아니었습니다.',{pal:2,hand:4}]],
 ['secret','pal',[170,470],'pal','{N}의 뺑소니 고백','{N|이} 나와 술을 마시다 오래전에 차로 사람을 다치게 하고 그냥 떠났다고 털어놓습니다. 이 얘기를 들은 사람은 내가 처음이랍니다.‖나 이제라도 뭘 해야 할까?',
  ['같이 경찰서에 가자‖rule',0,{law:6,heart:5,stress:9},'같이 경찰서에 가자고 했더니 사흘 뒤 {N|이} 전화했습니다. “지금 경찰서 문 앞이야.” 다친 사람은 살아 있었고 자신을 치고 떠난 사람이 나타나길 20년 동안 기다렸답니다.',{pal:12}],
  ['다친 사람을 같이 찾아보자‖care',20,{heart:5,insight:3,stress:5},'주소 하나로 석 달 만에 다친 사람을 찾았습니다. {N|이} 무릎을 꿇자 그 사람은 물을 한 잔 줬지만 용서한다는 말은 하지 않았습니다.',{pal:13}],
  ['난 못 들은 걸로 할게‖hide',0,{stress:13},'못 들은 걸로 하겠다고 하자 {N|이} 고맙다고 했습니다. 그 뒤로 뺑소니 사건을 맡을 때마다 일하던 손이 멈췄습니다.',{pal:4}]],
 ['hike9','pal',[320,478],'pal','{N}과 지하철 계단','예전엔 계단을 두 칸씩 뛰어오르던 {N|이} 지하철 계단 중간에서 걸음을 멈추고 묻습니다.‖나 좀 쉴 테니 먼저 갈래?',
  ['나도 옆에서 같이 쉴게‖care',0,{heart:5,stress:-7},'둘이 나란히 쉬자 사람들이 양쪽으로 갈라져 지나갔습니다. {N|이} 우리 둘이 바위가 된 것 같다며 웃었습니다.',{pal:11}],
  ['우리 병원에 가 보자‖check',35,{heart:4,insight:1},'같이 병원에 갔더니 {N|이} 심장에 작은 기계를 넣는 수술을 받게 됐습니다. 수술을 마치고는 이제 자기가 더 오래 살 거라며 내기를 걸었습니다.',{pal:13}],
  ['이제부터 택시만 타자‖ease',12,{stress:-5},'택시 기사가 우리 둘을 보더니 어디서 많이 본 얼굴이라고 했습니다. 목적지에 도착할 때까지 내가 판사인 것도 옆에 앉은 사람이 {N}인 것도 맞히지 못했습니다.',{pal:8,hand:2}]],
 /* the corridor */
 ['boss1','mate',[3,90],'mate:munjeong','빨간 줄 서른일곱 개','법원에서 서문정 부장판사가 내 판결문에 빨간 줄을 서른일곱 개나 그어 놓았습니다. 마지막 장에는 ‘결론은 맞음’이라고 적혀 있습니다. 부장판사가 판결문을 돌려주며 묻습니다.‖빨간 줄 친 부분은 어떻게 할 건가요?',
  ['서른일곱 군데 다 여쭤볼게요‖ask',0,{law:8,stress:6},'하나씩 묻다 보니 저녁 아홉 시가 됐고 부장판사가 “열두 개는 내가 틀렸네”라고 했습니다. 세어 보니 열셋이었지만 말하지 않았습니다.',{pal:12}],
  ['다시 써서 문틈에 넣어 둘게요‖goal',0,{law:6},'판결문을 다시 써서 문틈에 넣었더니 다음 날 빨간 줄이 네 개로 줄었습니다. 판결문은 내 방 문틈으로 돌아왔습니다.',{pal:7}],
  ['결론이 맞으니 그대로 둘게요‖frank',0,{stress:-4},'그대로 두겠다고 하자 부장판사가 나를 한참 보다가 말했습니다. “진 사람은 결론 말고 이유를 읽어.” 며칠 동안 그 말이 생각났습니다.',{pal:-6}]],
 ['junior1','mate',[14,170],'mate:eunbyeol','첫 선고를 마친 은별','법원 화장실에서 20분째 물을 틀어 놓고 있던 후배 조은별이 밖으로 나옵니다. 오늘 처음 선고를 내렸는데 피고인의 어머니가 쓰러졌답니다. 은별이 묻습니다. “선배님은 선고하고 힘들 때 뭘 하세요?”‖은별에게 뭐라고 할까요?',
  ['나도 첫날엔 물을 틀어 놨어‖frank',0,{heart:6,stress:-3},'나도 첫 선고 날 물을 틀어 놨다고 하자 은별이 물었습니다. “몇 분이요?” 40분이라고 하니 은별이 웃었습니다.',{pal:16}],
  ['일단 나랑 국밥 먹으러 가자‖care',3,{heart:4,stress:-5},'같이 국밥집에 가니 은별은 한 숟갈도 못 뜨다가 두 그릇을 먹었습니다. 그 뒤로 힘든 날이면 내 방 문을 두 번 두드립니다.',{pal:14,hand:2}],
  ['시간이 지나면 익숙해져‖ease',0,{stress:3},'익숙해진다고 말하자 은별이 되물었습니다. “익숙해지면 안 되는 거 아니에요?” 대답을 못 했습니다.',{pal:-3}]],
 ['peer1','mate',[40,340],'mate:chaewon','채원이 먼저 간 자리','법원 인사 발표를 보니 내가 가고 싶던 자리에 동기 임채원이 먼저 가게 됐습니다. 복도 끝에서 채원이 나를 보고 머뭇거립니다.‖복도에서 마주친 채원에게 뭘 할까요?',
  ['먼저 다가가 축하한다‖care',22,{heart:5,stress:5},'먼저 축하하자 채원이 한숨을 내쉬었습니다. “네가 안 오면 어떡하나 했어.” 그날 술은 내가 샀고 채원은 그 얘기를 평생 합니다.',{pal:18,hand:4}],
  ['어떻게 준비했는지 묻는다‖ask',0,{insight:4,law:2},'비결을 묻자 채원이 3년 동안 매일 기록한 수첩을 보여 줬습니다. 따로 비결이 있다며 알려 준 건 없었습니다.',{pal:7}],
  ['못 본 척 계단으로 간다‖hide',0,{stress:8,body:1},'채원을 피해 계단으로 5층을 걸어 내려왔더니 1층에 채원이 먼저 와 있었습니다. 엘리베이터를 탔다는데 둘 다 웃지 못했습니다.',{pal:-13}]],
 ['senior1','mate',[40,420],'mate:sangwoo','상우 선배의 밥자리','늘 밥을 사 주는 길상우 선배가 오늘은 식당에 건설업을 하는 친구를 데려왔습니다. 선배는 그냥 밥만 먹는 자리라고 합니다.‖선배 친구와 함께하는 식사 자리에서 어떻게 할까요?',
  ['내 밥값을 내고 먼저 일어난다‖rule',4,{law:5,stress:3},'내 밥값을 내고 나오자 상우 선배가 복도에서 “너 참 어렵게 산다”라고 했습니다. 2년 뒤 그 건설사가 뉴스에 나왔고 선배는 나와 단둘이 만나 밥을 샀습니다.',{pal:-4,hand:1}],
  ['명함은 안 받겠다고 분명히 말한다‖frank',0,{insight:3,stress:5},'명함을 거절했더니 그 사람이 식탁에 명함을 두고 갔습니다. 종업원이 뛰어나와 건네주는 바람에 하마터면 받을 뻔했습니다.',{pal:4}],
  ['끝까지 남아 함께 어울린다‖bold',0,{fame:3,stress:-3},'끝까지 어울리다 노래방까지 갔습니다. 그 사람이 내가 노래하는 모습을 휴대폰으로 찍었습니다.',{pal:12,seed:'golf',as:'kin:song'}]],
 ['rumor','mate',[70,420],'mate:chaewon','술을 보냈다는 소문','법원 엘리베이터에 내가 타자 사람들이 말을 멈춥니다. 채원이 문자로 내가 윗사람에게 술을 보냈다는 소문이 돈다고 알려 줍니다.‖술을 보냈다는 소문에 어떻게 대응할까요?',
  ['감사실에 조사를 요청한다‖rule',0,{law:4,fame:3,stress:7},'직접 조사를 요청하자 감사실 직원이 “조사해 달라고 온 사람은 처음이네요”라고 했습니다. 조사는 일주일 만에 끝났지만 소문은 열흘 더 돌았습니다.',{pal:6}],
  ['처음 소문낸 사람을 찾는다‖check',0,{insight:5,stress:6},'세 사람에게 차례로 물어보니 자판기 앞에서 나온 얘기라고 했습니다. 정작 그 자리에 있던 사람들은 모두 그런 말을 한 적이 없답니다.',{pal:2}],
  ['사람들에게 커피를 돌린다‖ease',14,{fame:2,stress:-2},'커피 열여덟 잔을 돌리자 누군가 “술이 아니라 커피였네”라고 했습니다. 그 뒤로 사람들은 소문을 웃어넘겼습니다.',{pal:7,hand:5}]],
 ['ahead','mate',[260,470],'mate:eunbyeol','은별이 부르는 호칭','나보다 높은 자리에 오른 조은별이 첫 출근 날 내 방 문을 두 번 두드립니다.‖이제 선배님을 뭐라고 불러야 하죠?',
  ['계속 선배님이라고 불러‖ease',0,{heart:6,stress:-6},'하던 대로 부르라고 했더니 은별은 회의에서도 나를 “선배님”이라고 불렀습니다. 다들 눈이 커졌지만 은별은 계속 그렇게 불렀습니다.',{pal:14}],
  ['우리 서로 높여 부를까요?‖bold',0,{fame:3,heart:2},'내가 먼저 직함에 ‘님’을 붙여 부르자 은별이 얼굴을 감쌌습니다. “하지 마세요, 진짜.” 한 달 동안은 부를 때마다 재미있었습니다.',{pal:10}],
  ['둘이 있을 때만 선배님이라고 해‖rule',0,{stress:-9,heart:3},'“네, 선배님.” 은별은 회의에선 깍듯하게 대하고 복도 끝에선 예전처럼 말했습니다. 그날은 은별이 국밥을 샀는데 계산하는 뒷모습이 커 보였습니다.',{pal:13}]],
 /* the rest of living */
 ['noise','life',[110,478],'any','윗집 발소리','밤 열한 시마다 윗집에서 누가 뛰는 듯한 쿵쿵 소리가 들립니다. 층간 소음 사건을 스무 건 넘게 재판했는데 이번엔 내가 겪고 있습니다.‖밤마다 들리는 소리에 어떻게 대처할까요?',
  ['귤을 들고 윗집에 찾아간다‖care',2,{heart:5,stress:-5},'귤을 들고 올라가니 아홉 살 아이가 문을 열고 엄마가 밤에 일하러 가면 무서워서 뛴다고 했습니다. 같이 귤을 까먹고 내려왔더니 그날부터 조용했습니다.',{hand:2}],
  ['윗집도 소리가 들리는지 쪽지로 묻는다‖check',0,{law:1,insight:2},'윗집 문에 쪽지를 붙이자 ‘저희도 위에서 쿵쿵 소리가 들려요’라는 답장이 왔습니다. 윗집이 아파트 꼭대기인 5층이라 옥상에 가 봤더니 물탱크에서 나는 소리였습니다.',{}],
  ['귀마개를 사서 끼고 잔다‖hide',1,{stress:2},'귀마개를 끼고 잤더니 아침 알람도 듣지 못했습니다. 재판에 11분 늦었습니다.',{}]],
 ['teacher','life',[140,478],'any','고등학교 담임','법원 민원실에서 전세 사기를 당한 고등학교 담임 선생님을 만났습니다. 선생님은 내 이름을 보고도 창구 직원에게 제자라고 말하지 않으셨답니다.‖선생님을 뵙고 어떻게 할까요?',
  ['피해자 지원 센터에 함께 간다‖care',0,{heart:6,law:3},'센터에서 함께 서류를 쓰다가 선생님이 내 글씨를 보고 웃으셨습니다. “네 글씨를 고쳐 준 게 누군데.” 지금도 내 글씨는 선생님 글씨와 똑같습니다.',{hand:1}],
  ['한 달 방값을 봉투에 담아 드린다‖bold',60,{heart:5},'선생님은 봉투를 졸업 앨범에 끼워 돌려보내셨습니다. 내 사진 옆에는 졸업할 때 선생님이 연필로 써 둔 ‘판사’라는 글자가 있었습니다.',{hand:4}],
  ['사건을 직접 맡을 수 없다고 한다‖rule',0,{law:4,stress:7},'내가 사건을 맡을 수 없는 이유를 듣고 선생님은 고개를 끄덕이셨습니다. “맞다. 그래야지.” 칭찬을 듣고도 집에 와서까지 마음이 무거웠습니다.',{}]],
 ['exback','life',[200,478],'ex','우산을 든 사람','비 오는 날 법원 앞 횡단보도 건너편에 오래전에 헤어진 {E|이} 우산을 쓰고 서 있습니다. 보행자 신호가 켜집니다.‖건너편에 있는 옛 연인에게 인사할까요?',
  ['건너가서 인사한다‖bold',0,{heart:4,stress:-4},'길을 건너자 둘이 동시에 “잘 지냈어?” 하고 물었습니다. 신호가 두 번 더 바뀔 때까지 얘기했지만 서로 전화번호는 묻지 않았습니다.',{}],
  ['손만 흔들어 인사한다‖ease',0,{heart:3},'내가 손을 흔들자 {E|이} 우산을 살짝 들어 보였습니다. 옆에 작은 아이가 보였고 비는 어느새 그쳐 있었습니다.',{}],
  ['인사하지 않고 다음 신호를 기다린다‖hide',0,{stress:4,insight:2},'다음 신호를 기다리는데 차가 지나가고 나니 건너편에 아무도 없었습니다. 그제야 내 우산도 펴지 않은 걸 알았습니다.',{}]],
 ['phishme','life',[100,478],'any','검찰을 사칭한 전화','서울중앙지검 직원이라는 사람이 전화로 내 명의의 통장이 범죄에 쓰였다고 합니다. 말투는 진짜 같은데 불러 준 사건 번호가 한 자리 더 깁니다.‖수상한 검찰 전화에 어떻게 대응할까요?',
  ['번호가 한 자리 많다고 말한다‖frank',0,{law:4,stress:-7},'번호가 틀렸다고 하자 상대가 잠시 말이 없더니 “진짜 판사님이세요?” 하고 전화를 끊었습니다. 한 달 동안 법원 식당에서 이 얘기로 다들 웃었습니다.',{p:['insight',.35,.007],no:[{stress:12,insight:3},'번호가 틀렸다고 하자 상대가 앱을 깔아 직접 확인해 보라고 했습니다. 앱을 깔았더니 {$1200}이 빠져나갔습니다. 신고서에 내 직업을 쓰려니 손이 멈췄습니다.',{lose:1200}]}],
  ['끊고 검찰청에 직접 확인한다‖check',0,{insight:3},'검찰청에 직접 전화하니 직원이 웃음을 참으며 말했습니다. “오늘 같은 전화 받고 문의하신 판사님만 세 번째예요.”',{}],
  ['시간을 끌며 통화를 녹음한다‖bold',0,{insight:4,stress:3},'상대와 47분 동안 통화하며 녹음한 내용이 경찰 교육 자료로 쓰였습니다. 내 목소리는 바꿔 달라고 했습니다.',{}]]
].map(([id,g,m,who,t,x,...o])=>({id,g,m,who,t,x,o}));
const gapOf=r=>r<150?26:r<310?14:7;
/* next: who is there now, what is nearly too late goes first */
const nextScene=(seed,r,done,has)=>{const L=SC.filter(s=>!done.includes(s.id)&&r>=s.m[0]&&r<=s.m[1]&&has(s));if(!L.length)return null;const g=L.map(s=>[s,(s.m[1]-r<gapOf(r)*2?-1:0)+hash(seed,'kn',done.length,s.id)]).sort((a,b)=>a[1]-b[1]);return g[0][0]};
const api={HAND,handOf,warmth,hold,charm,charmWord,years,momWord,HOME,OWN,CAR,worthOf,known,says,split,caught,adviceP,odds,G,SC,gapOf,nextScene,blank,hash,cap};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= state ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=()=>S.turn,K=()=>S.turn?.k,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,Lv=()=>root.VerdictLove,Ds=()=>root.VerdictDestiny,Bk=()=>root.VerdictBook,PR=()=>root.VerdictPrologue;
const on=()=>!!T()&&!T().pre&&!S.ended&&!!(K()||Ci()?.begin?.()),seed=()=>Ds().state().seed??1,mon=()=>T().m,rel=()=>mon()-(T().m0||0),P=id=>Ci().PEOPLE[id];
const N=()=>T().kn??=blank(mon()),won=n=>Mk().won(n),price=n=>n?Mk().price('day',n,Mk().year()):0,have=()=>Math.floor(S.cash);
const J=k=>`<i data-juice="${k}" hidden></i>`,quote=t=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>`,FX=d=>`<p class="mo-fx">${Mo().FXhtml(d)}</p>`,change=fx=>Mo().change(T().st,fx||{},.09);
const btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,quiet=(a,l,x='')=>`<button class="qk-close" data-action="${a}" ${x}>${l}</button>`,NO='<span hidden></span>';
const opt=(a,i,l,s='',dis)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${dis?'disabled':''}><span><span>${esc(l)}</span>${s?`<b>${esc(s)}</b>`:''}</span></button>`;
const push=(...q)=>Ds().state().q.push(['c',...q]),top=k=>{const q=Ds().state().q[0];return q?.[1]===k?q:null},shift=()=>Ds().state().q.shift(),nxt=()=>btn('dsNext',Ds().pending()?'계속 ▶':'집무실로 ▶'),skip=()=>{shift();save();return Ds().next()};
const sub=(t,k,n)=>String(t).replace(new RegExp(`\\{${k}(?:\\|([^}]+))?\\}`,'g'),(_,j)=>n+(j?Ci().jo(n,j):'')),pct=p=>`${Math.round(p*100)}%`;
const L=()=>T().l||null,L2=()=>T().l2||null,wed=l=>l?.wed!=null,nameOf=id=>PR().LOVE[id]?.[0]||'',img=id=>PR().lface(id),natOf=id=>Lv().natOfNow(id);
const faceOf=(src,n,s)=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${src}.webp" alt=""></span><div><b>${esc(n)}</b><small>${esc(s)}</small></div></div>`;
const MOMF=()=>rel()>140?'f3-3':'f2-7',SIBF='m1-4';
const hand=n=>{if(on())N().hand=cap(N().hand+n,0,100)};
const charmNow=()=>{const t=T(),st=t.st;return charm({body:st.body,fame:st.fame,heart:st.heart,stress:st.stress,wear:Mk().charmNow(),house:K().house||0,live:Bk()?.state()?.set.live??1,age:age()})};
const bumpPal=(id,n)=>{if(id&&P(id)&&!K().gone[id])Ci().bump(K(),id,n,mon())};
const worth=id=>worthOf(T().lseed||1,id,natOf(id));
/* ---- the month */
/* the old school: friends of those years went to mine; the people of the court each have one of their own */
const RN=root.VerdictReal,CAMPUS=['jaeha','haneul','sechan','narae','eunyul','jinsol','dohyeong','sori','danbi'],COURT=['munjeong','sangwoo','chaewon','eunbyeol'],mySchool=()=>RN.schoolOf(T().f),alum=id=>mySchool()>=0&&(CAMPUS.includes(id)||COURT.includes(id)&&RN.schoolFor(id,/^j?-?f|-f/.test(P(id)[2]))===mySchool());
const PALS=()=>{const k=K();return Object.keys(k.met).filter(id=>!k.gone[id])},opposite=id=>{const me=S.judgeAvatar?.gender==='feminine'?'f':'m',g=P(id)[2],s=root.VerdictMates?.MATE[id]?root.VerdictMates.sexOf(id):(g.match(/[fm]/)||[''])[0];return s!==me&&!/^[fm]3|^[fm]2-7|^j-/.test(g)&&(d=>d==null||Math.abs(d)<=(root.VerdictFolk?.SCHOOL.includes(id)?4:16))(root.VerdictFolk?.AGE[id])};   // school friends are of an age; met later, years matter less
const STRAY={cool:.022,secret:.013,proud:.007,spend:.007,doubt:.004,steady:.003,warm:.003};
function normal(){const t=T(),a=L(),b=L2();if(a&&b&&(wed(b)||!wed(a)&&t.f.lover===b.id))[t.l,t.l2]=[b,a]}
function month(m){if(!on())return;const n=N(),k=K(),t=T(),r=m-(t.m0||0),out=!!Ds().out?.(),set=Bk()?.state()?.set||{live:1,mom:0};normal();
 if(!out&&!k.met.eunbyeol&&!n.eb&&m-(T().m0||0)>=26){n.eb=1;k.v.eunbyeol=36;k.met.eunbyeol=1;k.last.eunbyeol=m;k.peak.eunbyeol=36}   // two years below: not yet a judge when I start
 if(!n.cm&&!out){n.cm=1;for(const [id,v] of [['munjeong',30],['sangwoo',34],['chaewon',44]])if(!k.met[id]){k.v[id]=v+(alum(id)?8:0);k.met[id]=1;k.last[id]=m;k.peak[id]=v}}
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
 if(!busy&&(n.sp||0)<3&&m-(n.spAt??-20)>=16){const c=PALS().find(id=>k.v[id]>=68&&opposite(id)&&!(n.no||[]).includes(id)&&id!==l?.id&&id!==b?.id&&!(t.lh||[]).some(x=>x[0]===id));if(c){n.spAt=m;n.sp=(n.sp||0)+1;push('knspark',c)}}
 if(r>=(n.at||5)&&!Q.some(q=>/^kn/.test(q[1]))&&!busy){const s=nextScene(seed(),r,n.done,has);if(s){n.done.push(s.id);n.at=r+gapOf(r);const w=s.who==='pal'?palFor(s.id):null;push('knsc',s.id,w)}else n.at=r+4}}
const palFor=id=>{const L=PALS().filter(x=>!P(x)[2].startsWith('j-')).sort((a,b)=>hash(seed(),id,a)-hash(seed(),id,b));return id==='envy'?L.sort((a,b)=>K().v[a]-K().v[b])[0]:L[0]};
const has=s=>{const k=K(),l=L(),w=s.who,out=!!Ds().out?.();return w==='mom'?!k.momGone:w==='nomom'?!!k.momGone:w==='gran'?!!k.child&&!k.momGone&&mon()-k.child.m<120:w==='near'?!!l&&!wed(l)&&l.v>=(s.id==='meetfam'?60:32)&&T().f.lover===l.id:w==='wed'?!!l&&wed(l):w==='pal'?PALS().length>1&&!(s.id==='hike9'&&rel()<320):w.startsWith('mate:')?!out&&!!k.met[w.slice(5)]&&!k.gone[w.slice(5)]:w==='ex'?!!(T().lh||[]).length:true};
const caughtNow=(more=0)=>{let a=L(),b=L2();if(!a||!b)return 0;const two=Math.max(a.two||0,b.two||0)+more;if(wed(b)||!wed(a)&&T().f.lover===b.id)a=b;return caught({insight:T().st.insight,nat:natOf(a.id),wed:wed(a),months:two,stress:T().st.stress})};

/* ================= a scene ================= */
const scOf=q=>SC.find(s=>s.id===q[2]);
const words=(t,q)=>{const s=scOf(q),w=q[3],l=L(),e=(T().lh||[]).at(-1);let x=String(s.who==='near'?Ci().athome(t):t).replace(/\{\$(\d+)\}/g,(_,n)=>won(price(+n)));x=sub(x,'E',e?nameOf(e[0]):'그 사람');return sub(x,'N',w?P(w)[0]:s.g==='love'&&l?nameOf(l.id):'')};
const who=(s,q)=>{const l=L(),e=(T().lh||[]).at(-1);return q[3]?faceOf(P(q[3])[2],P(q[3])[0],P(q[3])[1]):s.who.startsWith('mate:')?faceOf(P(s.who.slice(5))[2],P(s.who.slice(5))[0],P(s.who.slice(5))[1]):s.g==='love'&&l?faceOf(img(l.id),nameOf(l.id),wed(l)?'같이 사는 사람':'만나는 사람'):s.who==='sib'?faceOf(SIBF,'동생','하나뿐인 동생'):['mom','gran'].includes(s.who)?faceOf(MOMF(),'엄마',momWord(N().mom.hp)):s.who==='ex'&&e?faceOf(img(e[0]),nameOf(e[0]),'옛사람'):''};
const fits=(s,q)=>has(s)&&(!q[3]||!K().gone[q[3]]);
const DEEP={x:'막차가 끊긴 밤, {N|이} 현관에서 우산을 들고 나를 붙잡습니다. 비는 좀처럼 그칠 기미가 없습니다.‖“비 그칠 때까지 있다 갈래요?”',o:['있다 간다','아직은 천천히 만나자고 한다‖frank','밤새 얘기만 하자고 한다‖care'],
 a:['불을 끄고 함께 밤을 보냈습니다. 아침에 {N|이} 내 셔츠를 입고 달걀을 부치다가 하나를 태웠습니다.','{N|이} 우산을 쥐여 줬습니다. 한 정거장을 걸었을 때 문자가 왔습니다. ‘천천히도 좋아요.’','밤새 얘기하며 귤 한 봉지를 까먹었습니다. 네 시쯤 {N|이} 처음으로 털어놓은 얘기를 듣다 보니 다섯 시에 비가 그쳤습니다.']};
const AFTER_COOL='{N|이} 아침도 안 먹고 나가더니 하루가 지나서야 답장을 보냈습니다. 처음 만났을 때가 제일 좋다던 말이 생각났습니다.';
const SPARK={x:'오랜 친구인 {N|과} 헤어지기 싫어서 버스 정류장을 세 번이나 그냥 지나쳤습니다. 오늘은 눈도 제대로 못 마주치겠습니다.‖친구에게 좋아한다고 말할까요?',yes:'좋아한다고 하자 {N|이} 내 소매를 잡았습니다. “난 네가 두 번째 정류장에서 말할 줄 알았어.” 버스가 또 한 대 지나갔습니다.',no:'좋아한다고 하자 {N|이} 한참 뒤에 말했습니다. “친구로라도 계속 보고 싶으니까 못 들은 걸로 할게.” 그 뒤로 둘이서만 만난 적은 없었습니다.',stay:'친구로 남기로 하고 버스에 타자 {N|이} 창밖에서 손을 흔들었습니다. 다음 주에도 예전처럼 만나서 다행이었습니다.',wait:'고백은 다음으로 미루고 버스를 탔습니다. {N|은} 내 마음을 눈치챘는지 모르겠습니다.'};
function show(q){const k=q[1],l=L(),b=L2();
 if(k==='knsc'){const s=scOf(q);if(!s||!fits(s,q))return skip();const h=have();return modal(words(s.t,q),`${J('witness')}${who(s,q)}<p class="fi-lead">${esc(words(s.x,q))}</p><div class="qk-opts">${s.o.map((o,i)=>{const c=price(o[1]),p=o[4]?.p?odds(o[4].p,T().st):0;return opt('knPick',i,words(o[0],q),[p?`잘될 확률 ${pct(p)}`:o[4]?.tip?`내 말이 맞을 확률 ${pct(adviceP(T().st.insight))}`:'',c?won(c)+(c>h&&c>30&&!dear(c,s)?' · 모자란 만큼 빚이 돼요':''):''].filter(Boolean).join(' · '),c>h&&c>30&&dear(c,s))}).join('')}</div>`,NO)}
 if(k==='kndeep'){if(!l||wed(l)||l.deep)return skip();return modal(nameOf(l.id),`${J('season')}${faceOf(img(l.id),nameOf(l.id),'연인')}<p class="fi-lead">${esc(sub(DEEP.x,'N',nameOf(l.id)))}</p><div class="qk-opts">${DEEP.o.map((o,i)=>opt('knDeep',i,o)).join('')}</div>`,NO)}
 if(k==='knspark'){const id=q[2];if(!P(id)||K().gone[id]||b)return skip();const p=sparkP();return modal(P(id)[0],`${J('witness')}${faceOf(P(id)[2],P(id)[0],Ci().job(id))}<p class="fi-lead">${esc(sub(SPARK.x,'N',P(id)[0]))}</p>${l?`<p class="small ci-warn">${esc(nameOf(l.id))}${Ci().jo(nameOf(l.id),'이')} 집에 불을 켜 놓고 기다려요.</p>`:''}<div class="qk-opts">${opt('knSpark',0,'좋아한다고 고백한다‖frank',`잘될 확률 ${pct(p)}`)}${opt('knSpark',1,'계속 친구로 지낸다‖care')}${opt('knSpark',2,'오늘은 그냥 버스를 탄다‖hide')}</div>`,NO)}
 if(k==='kntip'){const id=q[2];if(!P(id)||K().gone[id])return skip();const n=P(id)[0];return modal(q[3]?'그때 그 말':'전화를 안 받는 친구',`${J('flip')}${faceOf(P(id)[2],n,Ci().job(id))}<p class="fi-lead">${esc(sub(q[3]?'{N|이} 뛰어와서 내 말대로 투자한 돈이 세 배가 됐다고 합니다. “이 돈이면 우리 애 수술비를 낼 수 있어.”‖친구에게 뭐라고 할까요?':'{N|이} 적금을 깨서 내 말대로 투자했다가 돈이 반의반만 남았다고 합니다. 나를 원망하지는 않는다지만 목소리에 힘이 없습니다.‖돈을 잃은 친구에게 뭘 해 줄까요?','N',n))}</p><div class="qk-opts">${(q[3]?['잘됐다며 안아 준다‖care','네가 잘한 거라고 한다‖frank','밥이나 사라고 한다‖ease']:['잃은 돈을 조금 메워 준다‖care','술을 들고 찾아간다‖bold','미안하다고 말한다‖frank']).map((o,i)=>opt('knTip',i,o,!q[3]&&i===0?won(price(400)):'',!q[3]&&i===0&&have()<price(400))).join('')}</div>`,NO)}
 if(k==='kncaught'){if(!l||!b)return skip();const a=nameOf(l.id),c=nameOf(b.id);return modal('식탁 위의 휴대폰',`${J('exclude')}${faceOf(img(l.id),a,wed(l)?'같이 사는 사람':'연인')}<p class="fi-lead">${esc(sub(sub('{N|이} 식탁에 휴대폰을 놓고 나와 {M|이} 우산 하나를 같이 쓴 사진을 보여 줍니다. 울지도 않고 묻습니다.‖“둘이 언제부터 만났어?”','N',a),'M',c))}</p><div class="qk-opts">${opt('knCaught',0,`다 말하고 ${c}${Ci().jo(c,'을')} 정리한다`,`용서받을 확률 ${pct(forgive())}`)}${opt('knCaught',1,`${a}${Ci().jo(a,'과')} 끝내고 ${c}에게 간다`,wed(l)?`${won(Lv().shareNow('mine'))}쯤 나눠요`:'')}${opt('knCaught',2,'일 때문에 만났다고 우긴다‖hide',`넘어갈 확률 ${pct(lie())}`)}</div>`,NO)}
 if(k==='knstray'){if(!l)return skip();const n=nameOf(l.id);return modal('외투 주머니의 영수증',`${J('evidence')}${faceOf(img(l.id),n,wed(l)?'같이 사는 사람':'연인')}<p class="fi-lead">${esc(sub('세탁소에 맡기려던 {N}의 외투에서 내가 야근한 날의 영수증이 나왔습니다. 두 사람 저녁값에 와인 한 병과 케이크 하나가 찍혀 있습니다.‖이 영수증을 어떻게 할까요?','N',n))}</p><div class="qk-opts">${opt('knStray',0,'누구와 먹었는지 묻는다‖frank')}${opt('knStray',1,'몰래 영수증을 모아 둔다‖check')}${opt('knStray',2,'주머니에 도로 넣는다‖hide')}${opt('knStray',3,'헤어지자고 한다‖bold',wed(l)?`${won(Lv().shareNow())}쯤 나눠요`:'')}</div>`,'<p class="se-note">이 사람은 어떤 성격인가요?</p>')}
 return skip()}
const sparkP=()=>cap(.16+T().st.heart*.004+charmNow()*.0035,.1,.85),forgive=()=>cap(.12+T().st.heart*.005+(L()?.v||0)*.002,.05,.75),lie=()=>cap(.08+T().st.insight*.005-(natOf(L().id)==='doubt'?.15:0),.03,.6);
function apply(m,q){const n=N(),k=K(),l=L(),w=q[3]||(scOf(q).who.startsWith('mate:')?scOf(q).who.slice(5):null);
 if(m.mom){n.mom.v=cap(n.mom.v+m.mom,0,100);n.mom.last=mon()}if(m.hp)n.mom.hp=cap(n.mom.hp+m.hp,5,100);if(m.sib){n.sib.v=cap(n.sib.v+m.sib,0,100);n.sib.last=mon()}
 if(m.pal&&w){if(m.pal<=-50){k.v[w]=5;k.gone[w]=mon()}else bumpPal(w,m.pal);if(m.pal>=13)root.VerdictFolk?.fav(w,1,`‘${words(scOf(q).t,q)}’`)}if(m.lv&&l){l.v=cap(l.v+m.lv,0,100);if(m.lv>0)l.last=mon()}if(m.clue&&l)l.n=(l.n||0)+m.clue;if(m.hand)hand(m.hand);if(m.child&&k.child)k.child.b=cap(k.child.b+m.child,0,100);
 if(m.lose){S.cash-=price(m.lose);Ci().owe()}if(m.gain)S.cash+=price(m.gain);if(m.back)(n.back??=[]).push({m:mon()+12,n:price(m.back)});if(m.seed)Ds().plant(Ds().state(),m.seed,Ds().yr(),m.as);
 if(m.tip&&w){const id=w;n.tips.push({id,m:mon()+10,ok:hash(seed(),'tp',id,mon())<adviceP(T().st.insight)?1:0})}}
/* somebody with nothing can still take the cheapest way, on credit: a scene never locks */
const dear=(c,s)=>c>Math.min(...s.o.map(o=>price(o[1])));
function pick(i){const q=top('knsc'),s=q&&scOf(q),o=s?.o[i];if(!o)return;const c=price(o[1]);if(c>have()&&c>30&&dear(c,s))return;const title=words(s.t,q);let [,,fx,txt,m={}]=o;if(m.p&&hash(seed(),'pk',s.id,mon())>=odds(m.p,T().st)){[fx,txt,m={}]=m.no}
 const line=words(txt,q);shift();S.cash-=c;Ci().owe();const d=change(fx);apply(m,q);Ci().note(title);save();modal(title,`${J('echo')}${quote(line)}${FX(d)}${m.tip?`<p class="small">내 말이 맞으면 평생 가는 사이가 되고, 틀리면 사이가 멀어져요.</p>`:m.lose?`<p class="small">${won(price(m.lose))}이 나갔어요.</p>`:m.gain?`<p class="small">${won(price(m.gain))}이 들어왔어요.</p>`:m.seed?'<p class="small">남에게 말하지 않은 일이 하나 생겼어요.</p>':''}`,nxt())}
function deep(i){if(!top('kndeep'))return;const l=L();if(!l)return skip();shift();const nt=natOf(l.id),n=nameOf(l.id);let x=DEEP.a[i],d;if(i===0){l.deep=1;l.v=cap(l.v+(nt==='cool'?2:13),0,100);if(nt==='cool')x=AFTER_COOL;d=change({stress:-16,heart:3})}else if(i===1){l.v=cap(l.v+(['steady','warm','doubt'].includes(nt)?7:nt==='cool'?-7:1),0,100);d=change({insight:3,stress:-3})}else{l.v=cap(l.v+8,0,100);l.n=(l.n||0)+1;const left=[0,1,2].find(k=>!l.s.includes(k));if(left!=null)l.s.push(left);d=change({insight:4,stress:-6})}
 l.last=mon();save();modal(n,`${J('echo')}${quote(sub(x,'N',n))}${FX(d)}${i===0?'<p class="ca-up">둘 사이가 조금 더 가까워졌어요</p>':''}`,nxt())}
function spark(i){const q=top('knspark');if(!q)return;const id=q[2],n=P(id)[0],t=T();shift();const kn=N();let x,d;if(i===2){kn.sp--;x=SPARK.wait;d=change({stress:3})}else if(i===1){(kn.no??=[]).push(id);bumpPal(id,4);x=SPARK.stay;d=change({heart:3})}
 else{(kn.no??=[]).push(id);if(hash(seed(),'sk',id,mon())<sparkP()){const nw={id,v:54,m0:mon(),last:mon(),s:[0],g:[],n:4};if(t.l)t.l2=nw;else{t.l=nw;if(!t.f.lover)t.f.lover=id}x=SPARK.yes;d=change({stress:-14,heart:5});Ci().note(`${n}${Ci().jo(n,'과')} 연인이 된 날`)}else{bumpPal(id,-24);x=SPARK.no;d=change({stress:9,insight:2})}}
 save();modal(n,`${J('echo')}${quote(sub(x,'N',n))}${FX(d)}${t.l2?.id===id?'<p class="small ci-warn">이제 두 사람과 동시에 사귀어요. 매달 이 사실이 들킬 수 있어요.</p>':''}`,nxt())}
function tip(i){const q=top('kntip');if(!q)return;const id=q[2],n=P(id)[0],k=K();shift();let x,d;if(q[3]){k.v[id]=Math.max(90,k.v[id]);N().ever.push(id);x=['잘됐다며 안아 주자 {N|이} 내 어깨가 다 젖도록 울었습니다. 앞으로도 쭉 함께할 친구가 생겼습니다.','네가 잘한 거라고 하자 {N|이} 말했습니다. “네가 말 안 했으면 아직도 적금에 넣어 뒀을걸.” 모임에서 이 얘기를 할 때마다 돈이 몇 배로 불었는지 조금씩 부풀려 말합니다.','밥을 사라고 했더니 {N|이} 해마다 같은 날에 밥을 샀습니다. 달력에 ‘판사님 밥’이라고 적어 뒀답니다.'][i];d=change({heart:4,stress:-9,fame:2})}
 else{const c=price(400);if(i===0&&have()<c)i=2;if(i===0){S.cash-=c;hand(6)}bumpPal(id,[-14,-22,-38][i]);x=['잃은 돈을 조금 보태 주자 {N|이} 한참 망설이다 봉투를 받았습니다. “다음엔 안 물어볼게.” 농담처럼 말했습니다.','같이 술 한 병을 비우고 나니 {N|이} 말했습니다. “네 말을 듣고 투자하기로 한 건 나야.” 그 말을 들으니 더 미안했습니다.','미안하다고 하자 {N|이} 무뚝뚝하게 “괜찮아”라고 했습니다. 그 뒤로 전화가 뜸해졌습니다.'][i];d=change({stress:[4,6,8][i],insight:3})}
 save();modal(n,`${J('echo')}${quote(sub(x,'N',n))}${FX(d)}${q[3]?'<p class="ca-up">평생 갈 사이가 됐어요</p>':''}`,nxt())}
function found(i){if(!top('kncaught'))return;const t=T(),l=L(),b=L2();if(!l||!b)return skip();const a=nameOf(l.id),c=nameOf(b.id);shift();const gone2=()=>{(t.lh??=[]).push([b.id,'이별',mon(),'']);if(P(b.id)){K().v[b.id]=8;K().gone[b.id]=mon()}t.l2=null};let x,d;
 if(i===1)return Lv().end('mine');
 if(i===0){const ok=hash(seed(),'fg',mon())<forgive();gone2();if(!ok)return Lv().end('mine');l.v=cap(l.v-26,20,100);d=change({stress:12,heart:4});x='{N|이} 사흘 동안 거실에서 자더니 나흘째 아침에는 식탁에 숟가락 두 개를 놓았습니다. “같이 밥은 먹어도 아직 용서한 건 아니야.”'}
 else{const ok=hash(seed(),'li',mon())<lie();if(!ok){gone2();change({fame:-9,stress:6});return Lv().end('mine')}l.v=cap(l.v-9,0,100);d=change({stress:9,insight:2});x='일 때문에 만났다고 우기자 {N|이} 고개를 끄덕였습니다. 내 말을 정말 믿었는지는 모르겠습니다.'}
 save();modal(a,`${J('echo')}${quote(sub(x,'N',a))}${FX(d)}${t.l2?'':`<p class="small">${esc(c)}${Ci().jo(c,'과')}는 끝났어요.</p>`}`,nxt())}
function stray(i){if(!top('knstray'))return;const l=L();if(!l)return skip();const n=nameOf(l.id),real=!['steady','warm','doubt'].includes(natOf(l.id));shift();if(i===3)return Lv().end(real?'theirs':null);let x,d;
 if(i===0){if(real){l.fault='theirs';l.v=cap(l.v-14,0,100);x='{N|이} 변명하다가 다른 사람을 만난 걸 인정했습니다. “몇 번 안 됐어.” 몇 번인지는 더 묻지 않았습니다.';d=change({stress:12,insight:4})}else{l.v=cap(l.v-5,0,100);x='{N|이} 옷장 위 상자에서 영수증을 꺼냈습니다. 다음 주 내 생일에 쓸 케이크를 고르려고 내 동생과 함께 가서 미리 맛본 거였습니다.';d=change({stress:4,heart:5})}}
 else if(i===1){if(real){l.fault='theirs';l.proof=1;l.v=cap(l.v-6,0,100);x='석 달 동안 영수증 열한 장을 모아 날짜순으로 정리했습니다. 남의 사건이라면 쉽게 판단했겠지만 내 일이라 결론을 내리기 어려웠습니다.';d=change({law:4,stress:10,insight:3})}else{l.v=cap(l.v-13,0,100);x='열흘째 되는 날 {N|이} 내 서랍에서 {N}의 영수증을 날짜순으로 모아 둔 봉투를 찾았습니다. 알고 보니 케이크는 내 생일 선물이었습니다.';d=change({stress:9})}}
 else{l.v=cap(l.v-3,0,100);x=real?'영수증을 외투 주머니에 도로 넣고 단추까지 채웠습니다. 그날부터 야근한 날마다 외투에 또 영수증이 있을까 신경 쓰였습니다.':'일주일 뒤 생일에 케이크가 나왔습니다. 영수증에 있던 그 케이크였습니다. 두 조각을 먹었습니다.';d=change({stress:real?12:-8})}
 save();modal(n,`${J('echo')}${quote(sub(x,'N',n))}${FX(d)}${l.fault?'<p class="small">헤어질 때 상대에게 나눠 줄 재산이 줄어요.</p>':''}`,nxt())}

/* ================= seeing two people ================= */
function twoAsk(){const l=L();if(!l||L2())return;const n=nameOf(l.id),p=caught({insight:T().st.insight,nat:natOf(l.id),wed:wed(l),months:0,stress:T().st.stress});modal('돌아가는 길',`${J('witness')}<p class="fi-lead">${esc(n)}${Ci().jo(n,'이')} 먼저 잔다고 문자를 보냈습니다. 왼쪽으로 가면 집이고 오른쪽으로 가면 불 켜진 거리가 나옵니다.‖집에 가기 전에 뭘 할까요?</p><p class="small ci-warn">두 사람을 동시에 만나면 매달 들킬 확률이 ${pct(p)}쯤 돼요. 두 사람을 만난 기간이 길수록, 몸이 지칠수록 들킬 확률이 높아져요. 들키면 둘 다 잃을 수도 있어요.</p><div class="qk-opts">${opt('knTwo',0,'오른쪽 거리로 간다‖bold')}${opt('knTwo',1,`${n}에게 전화한다‖care`)}${opt('knTwo',2,'집으로 간다')}</div>`,NO)}
function two(i){const l=L();if(!l)return;if(i===0)return Lv().second();if(i===1){l.v=cap(l.v+3,0,100);l.last=mon();const d=change({heart:3,stress:-4});save();return modal(nameOf(l.id),`${J('echo')}${quote('“왜, 무슨 일 있어?” 별일 없다고 하고 잠이 덜 깬 상대와 20분 동안 통화하며 걷다 보니 집 앞에 도착했습니다.')}${FX(d)}`,btn('lvOpen','전화를 끊는다 ▶'))}Lv().open()}
function swap(){const t=T();if(!t.l||!t.l2)return;[t.l,t.l2]=[t.l2,t.l];save();Lv().open()}
/* what is known about somebody, for the card in love.js */
const facts=l=>{const w=worth(l.id),n=(l.n||0)+(l.s?.length||0)*.5,f=known(n,l.sure||wed(l)),nt=natOf(l.id),pr=v=>won(Mk().price('day',v,Mk().year())),q='아직 몰라요';return `<li><b>집안</b><span>${f.fam?`${HOME[w.fam][0]}. ${HOME[w.fam][1]}`:q}</span></li><li><b>사는 곳</b><span>${f.own?`${OWN[w.own][0]} · ${CAR[w.car]}`:q}</span></li><li><b>모은 돈</b><span>${f.save?(s=>`${s<0?`빚이 ${pr(-s)}쯤 있어요`:`${pr(s)}쯤`}${f.true?'':' (본인 말로는)'}`)(says(w,nt,f.true)):q}</span></li>`};
const twoLine=()=>{const b=L2(),l=L();if(!l)return '';if(!b)return '';const n=nameOf(b.id);return `<button type="button" class="kn-two" data-action="knSwap"><img src="./art/people/${img(b.id)}.webp" alt=""><span><b>${esc(n)}에게 간다</b><small>이번 달에 들킬 확률 ${pct(caughtNow(1))}</small></span></button>`};
/* two purses become one */
function wedding(l){const w=worth(l.id),v=Math.round(Mk().price('day',Math.abs(w.all),Mk().year())*(w.all<0?-1:1));Bk()?.line('mate',v);S.cash+=v;Ci().owe();if(w.fam===0)hand(3);return `${HOME[w.fam][0]}에서 자란 사람이에요. 살림을 합치니 ${v>=0?`${won(v)}이 보태졌어요`:`빚 ${won(-v)}도 같이 왔어요`}.`}

/* ================= my people ================= */
const CALL={mom:['“밥은 먹었니.” 먹었다고 했습니다. 안 먹은 걸 어떻게 아셨는지 반찬이 왔습니다.','엄마가 가게 앞 고양이 얘기를 20분 했습니다. 고양이는 두 마리가 됐답니다.','“바쁜데 왜 전화했어?” 엄마는 그렇게 말하고도 전화를 끊지 않으셨습니다. 뒤에서 기름 끓는 소리가 났습니다.','엄마가 뉴스에서 판사를 봤답니다. 나인 줄 알고 손님들을 다 불렀답니다. 나는 아니었습니다.','“목소리가 왜 그래.” 아무렇지 않다고 했습니다. 엄마도 허리가 아무렇지 않답니다. 둘 다 거짓말입니다.','엄마가 새로 배운 노래를 불러 줬습니다. 두 번이나 음을 틀렸지만 한 번 더 불러 달라고 했습니다.'],sib:['“왜.” 동생의 첫마디는 늘 같습니다. 끊을 때는 “응, 고마워”였습니다.','동생이 엄마 흉을 봤습니다. 나도 봤습니다. 엄마가 옆에서 듣고 있었답니다.','동생이 어렸을 때 내가 부순 로봇 얘기를 또 꺼냈습니다. 어떻게 갚아 줄지는 아직도 정하지 못했습니다.','동생이 전화를 받자마자 끊더니 5분 뒤에 다시 걸어 왔습니다. “손님 있었어.” 가게에 손님이 있다니 다행입니다.','동생이 물었습니다. “우리 어렸을 때 진짜 가난했어?” 그랬다고 했습니다. 몰랐답니다.']};
const MEAL={mom:['엄마가 외식은 비싸다면서 두 그릇을 드셨습니다. 남은 깍두기는 싸 왔습니다.','엄마가 내 생선 가시를 발라 줬습니다. 옆자리 사람이 쳐다봤지만 그냥 먹었습니다.','엄마가 메뉴판을 멀리 들고 읽습니다. 다음 날 돋보기를 보냈습니다.','짜장면집 주인이 바뀌었습니다. 엄마가 말했습니다. “네 아빠는 여기 단무지를 좋아했어.”'],sib:['동생이 고기를 구우면서 한 번도 뒤집지 않았습니다. 아랫면은 까맣게 탔고 윗면은 하나도 안 익었습니다.','누가 낼지 가위바위보를 했습니다. 졌습니다. 어렸을 때부터 동생은 바위만 냅니다. 나는 가위만 냅니다.','동생이 “나 요즘 괜찮아.”라고 했습니다. 괜찮다는 말을 굳이 반복하지 않아서 이번엔 믿었습니다.','둘이 말없이 먹었습니다. 나오면서 동생이 말했습니다. “오늘 재밌었다.”']};
const bar=v=>`<i class="kn-bar"><u style="transform:scaleX(${cap(v,0,100)/100})" class="${v<30?'low':''}"></u></i>`;
const near=v=>v>=75?'평생 갈 사이':v>=50?'가까운 사이':v>=25?'조금 서먹해요':'많이 멀어졌어요';
const nodes=tab=>{const n=N(),dadF=root.VerdictParents?.dadHere()?root.VerdictParents.faces().find(f=>f[1]==='아빠'):null,k=K(),l=L(),b=L2(),t=T();if(tab==='fam')return [...(k.momGone?[]:[['엄마',MOMF(),n.mom.v]]),...(dadF?[['아빠',dadF[0],n.mom.v]]:[]),['동생',SIBF,n.sib.v],...(l&&wed(l)?[[nameOf(l.id),img(l.id),l.v]]:[]),...(k.child?[[k.child.name,'c-f0',k.child.b]]:[])];
 if(tab==='love')return [...[l,b].filter(Boolean).map(x=>[nameOf(x.id),img(x.id),x.v]),...(t.lh||[]).slice(-6).map(x=>[nameOf(x[0]),img(x[0]),6,1])];const mate=id=>['munjeong','sangwoo','chaewon','eunbyeol'].includes(id);return Object.keys(k.met).filter(id=>mate(id)===(tab==='mate')).sort((a,b)=>!!k.gone[a]-!!k.gone[b]||k.v[b]-k.v[a]).map(id=>[P(id)[0],P(id)[2],k.gone[id]?4:k.v[id],k.gone[id]?1:0])};
/* the nearer the heart, the nearer the face */
const orbit=L=>{const me=S.judgeAvatar?.gender==='feminine'?'f':'m',a=age(),pt=L.map(([, ,v],i)=>{const r=17+(100-v)*.25,q=(L.length===2?Math.PI:-Math.PI/2)+i*2*Math.PI/L.length+(L.length>6&&i%2?.12:0);return [50+Math.cos(q)*r*1.02,50+Math.sin(q)*r]});return `<div class="kn-orbit ${L.length<4?'few':''}" role="img" aria-label="가까운 사람일수록 가운데에 있어요"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pt.map(([x,y],i)=>`<path d="M50 50L${x.toFixed(1)} ${y.toFixed(1)}" class="${L[i][3]?'off':L[i][2]>=75?'gold':''}"/>`).join('')}</svg>${pt.map(([x,y],i)=>`<span style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" class="${L[i][3]?'off':L[i][2]>=75?'gold':''}"><img src="./art/people/${L[i][1]}.webp" alt=""><small>${esc(L[i][0])}</small></span>`).join('')}<span class="me" style="left:50%;top:50%"><img src="./art/judge/${me}${a<33?'-w':a<45?0:a<57?1:2}.webp" alt="나"></span></div>`};
function open(tab){if(!on())return;const n=N(),k=K(),t=T(),l=L(),b=L2(),c=charmNow(),h=handOf(n.hand),m=mon(),no=t.ap<1,y=Mk().year();tab=ui.knTab=['fam','love','pal','mate'].includes(tab)?tab:ui.knTab||'fam';normal();
 const TABS=[['fam','가족'],['love','연인'],['pal','친구'],['mate','법원']],L_=nodes(tab),row=(src,nm,d,v,acts='',cls='')=>`<li class="${cls}"><img src="./art/people/${src}.webp" alt=""><div><b>${esc(nm)}</b><small>${esc(d)}</small>${bar(v)}</div>${acts?`<p>${acts}</p>`:''}</li>`;
 const fam=(who)=>{const x=n[who],cost=price(who==='mom'?6:8);return `<button type="button" data-action="knCall" data-k="${who}" ${x.call===m?'disabled':''}>${x.call===m?'통화했어요':'전화'}</button><button type="button" data-action="knMeal" data-k="${who}" ${no||x.meal===m||have()<cost?'disabled':''}>${x.meal===m?'먹었어요':`밥 ${won(cost)}`}</button>${who==='mom'?`<button type="button" data-action="paOpen">${root.VerdictParents?.both()?'부모님 보기':'엄마 보기'} ›</button>`:''}`};
 const dad=root.VerdictParents?.dadHere()&&root.VerdictParents.faces().find(f=>f[1]==='아빠'),list=tab==='fam'?[k.momGone?'':row(MOMF(),'엄마',`${momWord(n.mom.hp)}${m-n.mom.last>2?` · ${m-n.mom.last}달째 못 뵀어요`:''}`,n.mom.v,fam('mom')),dad?row(dad[0],'아빠','택시를 그만두고 쉬고 계세요',n.mom.v,'<button type="button" data-action="paOpen">보기</button>'):'',row(SIBF,'동생',m-n.sib.last>3?`${m-n.sib.last}달째 연락을 못 했어요`:near(n.sib.v),n.sib.v,fam('sib')),l&&wed(l)?row(img(l.id),nameOf(l.id),'같이 사는 사람',l.v,'<button type="button" data-action="lvOpen">보기</button>'):'',k.child?row('c-f0',k.child.name,kidWord(),k.child.b):'']
  :tab==='love'?[l,b].filter(Boolean).map((x,i)=>row(img(x.id),nameOf(x.id),wed(x)?'같이 사는 사람':i?'몰래 만나는 사람':x.deep?'깊은 사이':'만나는 사람',x.v,i?'<button type="button" data-action="knSwap">보기</button>':'<button type="button" data-action="lvOpen">보기</button>')).concat((t.lh||[]).slice(-6).map(x=>row(img(x[0]),nameOf(x[0]),x[1]==='이혼'?'갈라선 사람':'헤어진 사람',0,'','off')))
  :L_.map(x=>{const id=Object.keys(k.met).find(i=>P(i)[0]===x[0]);return row(x[1],x[0],k.gone[id]?'연락이 끊겼어요':n.ever.includes(id)?'평생 갈 사이':`${Ci().job(id)} · ${root.VerdictFolk?.ageOf(id)||''} · ${root.VerdictMates?.MATE[id]?'고등학교 친구 · ':alum(id)?RN.uni(mySchool())+' 동문 · ':''}${Ci().level(k.v[id])}`,x[2],k.gone[id]?'':(root.VerdictBond?.button(id)||'')+(root.VerdictFolk?.button(id)||''),k.gone[id]?'off':'')});
 modal('내 사람들',`${J('echo')}<div class="kn-me"><div><small>매력</small><b>${c}</b><span>${charmWord(c)}</span></div><div><small>사람들이 말하는 나</small><b class="w">${h[1]}</b><span>${h[2]}</span></div></div>
 <div class="mk-tabs">${TABS.map(([k_,x])=>`<button type="button" data-action="knTab" data-k="${k_}" aria-pressed="${k_===tab}">${x}</button>`).join('')}</div>${L_.length?orbit(L_.slice(0,12)):''}<ul class="kn-list">${list.join('')||`<li class="none">${tab==='love'?'지금은 만나는 사람이 없어요.':'아직 아는 사람이 없어요.'}</li>`}</ul>${b&&tab==='love'?`<p class="small ci-warn">이번 달에 들킬 확률 ${pct(caughtNow(1))}</p>`:''}${tab==='pal'?root.VerdictFolk?.ledger()||'':''}`,
 `<div class="t4-stack"><button class="btn outline full" data-action="hubGo">닫기</button>${quiet('alOpen',`온라인 사진첩${root.VerdictAlbum?.fresh()?` · 새 사진 ${root.VerdictAlbum.fresh()}장`:''}`)}${tab==='love'&&!l?quiet('lvOpen','누군가를 만나러 간다'):tab==='pal'||tab==='mate'?quiet('actOpen','약속 보러 가기','data-k="meet"'):''}</div>`)}
const kidWord=()=>{const a=Math.floor((mon()-K().child.m)/12);return a<1?'아직 걷지 못해요':`${a}살`};
function call(w){const x=N()[w];if(!x||x.call===mon()||w==='mom'&&K().momGone)return;x.call=mon();x.last=mon();x.v=cap(x.v+4,0,100);const i=x.cn=(x.cn||0)+1,d=change({stress:-3});save();modal(w==='mom'?'엄마':'동생',`${J('echo')}${quote(CALL[w][i%CALL[w].length])}${FX(d)}`,btn('knOpen','전화를 끊는다 ▶'))}
function meal(w){const x=N()[w],c=price(w==='mom'?6:8);if(!x||x.meal===mon()||T().ap<1||have()<c||w==='mom'&&K().momGone)return;S.cash-=c;Mo().spend(1,'meet');x.meal=x.last=mon();x.v=cap(x.v+10,0,100);if(w==='mom')x.hp=cap(x.hp+1,0,100);hand(1);const i=x.mn=(x.mn||0)+1,d=change({heart:4,stress:-7});save();modal(w==='mom'?'엄마와 밥':'동생과 밥',`${J('echo')}${quote(MEAL[w][i%MEAL[w].length].replace('좋아했어',root.VerdictParents?.dadHere()?'좋아하잖아':'좋아했어'))}${FX(d)}`,btn('knOpen','집에 데려다준다 ▶'))}

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,k=el?.dataset.k,i=+(el?.dataset.i??0);if(!a||el.disabled||!on())return before(e);if(a==='hubGo'||a==='monthNext')normal();
 const f={knOpen:()=>open(),knTab:()=>open(k),knPick:()=>pick(i),knDeep:()=>deep(i),knSpark:()=>spark(i),knTip:()=>tip(i),knCaught:()=>found(i),knStray:()=>stray(i),knAsk:twoAsk,knTwo:()=>two(i),knSwap:swap,knCall:()=>call(k),knMeal:()=>meal(k)}[a];
 if(!f){const out=before(e);if(a==='mkGiven'&&on())hand(4);return out}e.preventDefault();const b=Bk()?.state(),cat={knPick:'bill',knMeal:'meet',knTip:'bill'}[a]||'love',pur=()=>S.cash-(K()?.debt||0);if(b)root.VerdictBook.sync(b,pur());f();if(b&&T()?.bk===b)root.VerdictBook.sync(b,pur(),cat)};
root.VerdictKin={...api,month,show,open,hand,charmNow,facts,twoLine,wedding,normal,mult:()=>on()?warmth(N().hand):1,extra:()=>T()?.kn?years(T().kn.mom.hp):0,state:()=>T()?.kn||null,caughtNow,
 title:q=>({knsc:()=>words(scOf(q)?.t||'',q),kndeep:()=>nameOf(L()?.id)||'늦은 밤',knspark:()=>P(q[2])[0],kntip:()=>q[3]?'그때 그 말':'전화를 안 받는 친구',kncaught:()=>'식탁 위의 휴대폰',knstray:()=>'외투 주머니의 영수증'}[q[1]]?.()||'소식'),sub:q=>q[1]==='knsc'?G[scOf(q)?.g]||'사람':'사람'};
})(typeof window!=='undefined'?window:globalThis);
