/* THE VERDICT v15.9 — a person grows (planner, 2026-12-27: "세 게임 모두 캐릭터의 성장이 굉장히 잘되어있는 게 특징 … 우리도 그걸 강화").
 * Numbers that only creep up are not growth. Growth is a day something that could not be done is done, and somebody notices:
 *  WALL   an ability comes to 30 · 45 · 60 · 80: a scene, a new name for the ability. The one at 80 goes back to what failed at 30
 *  WEAK   the one thing nobody taught this body to do. Four scenes over twenty years; faced, it opens (한도 +10), hidden, it is lived with
 *  TRAP   the day the gift itself is wrong
 *  NICK   what people call this judge, by the strongest ability and the way of choosing (hard · warm · calm). It does something while it is worn
 *  VOW    three years, one promise the player picks and can see
 *  YEARS  the five numbers once a year, for the line on '나라는 사람' and the last look back
 * choice = [label, result, effects, way]. effects: written ones as everywhere, top = how far the limit moves (한도).
 * Pure rules first (tests/growth.test.cjs). Saved in S.turn.gr. */
(root=>{
'use strict';
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));   // our house has its own words (birth.js)
const K5=['insight','law','heart','body','fame'],TIER=[30,45,60,80],MAXUP=10;
const RANK={insight:['보이는 만큼 본다','얼굴을 본다','손을 본다','속마음을 읽는다','거짓말이 들린다'],
 law:['조문을 찾는다','조문이 떠오른다','빈틈이 보인다','한 줄로 쓴다','법의 한계를 안다'],
 heart:['미안해한다','옆에 앉는다','끝까지 듣는다','같이 버틴다','말없이도 안다'],
 body:['숨이 찬다','계단을 오른다','밤을 버틴다','첫차를 탄다','먼저 도착한다'],
 fame:['아무도 모른다','복도에서 인사받는다','이름을 묻는다','이름으로 찾아온다','어딜 가도 알아본다']};
const tierOf=v=>TIER.filter(x=>v>=x).length;
/* [title, text, three ways]: 30 is a first time, 80 the same place again */
const WALL={
 insight:[
  ['잘못 채운 단추','친구가 웃으며 괜찮다고 하자 다들 웃고 넘어갔습니다. 그런데 늘 거울을 두 번씩 보는 친구가 오늘은 단추를 하나 잘못 채웠습니다.‖친구를 보니 뭔가 이상합니다. 어떻게 할까요?',
   ['정말 괜찮은지 다시 묻는다‖check','친구가 “응”이라고 해서 한 번 더 물었더니 한참 뒤에야 대답했습니다. 어젯밤 집에 일이 있었답니다.',{top:3,insight:4},'hard'],
   ['단추를 다시 채워 준다‖care','말없이 단추를 다시 채워 주자 친구가 울기 시작했습니다. 단추 하나 잘못 채운 걸 봤을 뿐이라 나도 놀랐습니다.',{heart:12,top:1},'warm'],
   ['아무 말도 하지 않는다‖hide','그날은 아무 말도 안 하고 며칠 뒤에야 다른 사람에게 친구 소식을 들었습니다. 이상한 걸 보고도 그냥 넘긴 게 마음에 걸려 다음엔 어떻게 할지 생각했습니다.',{insight:8,stress:-4},'calm']],
  ['떨지 않는 손','내 앞에서 돈을 돌려받지 못했다는 사람이 눈물을 닦습니다. 예전엔 얼굴만 봤을 텐데 오늘은 전혀 떨리지 않는 손이 눈에 들어옵니다.‖이 사람의 말을 들으며 뭘 할까요?',
   ['최근 일부터 거꾸로 묻는다‖check','처음부터 순서대로는 술술 얘기하던 사람이 최근 일부터 거꾸로 묻자 말을 잇지 못했습니다. 미리 외워 온 이야기였습니다.',{top:3,insight:4},'hard'],
   ['물을 한 잔 건넨다‖care','물을 건네자 컵을 받는 손이 그제야 떨렸습니다. 돈 얘기는 거짓이었지만 정말로 겁이 난 상태였습니다.',{heart:12,top:1},'warm'],
   ['이 사람부터 손을 그려 모으기로 한다‖goal','그날 수첩에 손을 그린 뒤로 만나는 사람마다 손을 그렸습니다. 수첩이 두 권이 되자 얼굴보다 손이 먼저 보였습니다.',{insight:9,stress:-4},'calm']],
  ['대답이 늦어진 질문','다들 방에서 상대의 대답을 받아 적는 동안 나는 대답하기까지 걸린 시간을 적습니다. 보통 2초가 걸리는데 오늘은 한 질문에서만 5초가 걸렸습니다.‖대답이 늦었던 질문을 어떻게 할까요?',
   ['같은 질문을 다시 한다‖check','같은 질문을 다시 하자 이번에는 9초 뒤에 아까와 다른 대답이 나왔습니다. 방 안에서 펜 소리가 멈췄습니다.',{top:3,insight:4},'hard'],
   ['더 얘기할 때까지 기다린다‖care','아무 말 없이 1분을 기다리자 그 사람이 먼저 입을 열었습니다. “사실은요.”',{heart:12,top:1},'warm'],
   ['표시만 하고 넘어간다‖hide','저녁에 표시해 둔 곳만 모아 읽어 보니 다섯 군데에서 공통점이 보였습니다. 모두 같은 사람 얘기를 꺼내기 전에 대답이 늦어졌습니다.',{insight:9,stress:-6},'calm']],
  ['단추 하나','내 앞에서 웃으며 괜찮다는 젊은 사람이 단추를 하나 잘못 채웠습니다. 내가 스무 살 무렵 친구를 봤을 땐 단추만 눈에 띄었는데 지금은 왜 그랬는지도 짐작이 갑니다.‖이럴 때 어떻게 할까요?',
   ['어젯밤에 못 잤냐고 바로 묻는다‖frank','잠을 못 잤느냐고 묻자 그 사람이 “어떻게 아세요?” 하고 되물었습니다. 평생 걸려 알아보게 된 걸 1분 안에 설명하기 어려워 말을 멈췄습니다.',{top:3,insight:5},'hard'],
   ['말없이 자리를 내준다‖care','자리를 내주자 그 사람이 앉자마자 무슨 일이 있었는지 다 털어놨습니다. 나는 한마디도 묻지 않았습니다.',{heart:14,top:1},'warm'],
   ['옆에 있는 후배에게도 의견을 묻는다‖ask','“저 사람 단추 봤어? 무슨 일 있는 것 같아?” 하고 묻자 후배가 한참 보더니 일어나 그 사람에게 다가갔습니다. 후배도 무슨 일이 있는지 눈치챘습니다.',{fame:8,stress:-10,top:1},'calm']]],
 law:[
  ['펴지 않은 법전','옆 사람이 법전을 뒤지는 동안 나는 책을 펴기도 전에 찾던 법 조항을 말했습니다. 다들 나를 쳐다봤습니다. 따로 외운 적이 없어서 나도 놀랐습니다.‖법 조항이 바로 떠올랐는데 이제 어떻게 할까요?',
   ['법전을 펴서 맞는지 확인한다‖check','법전을 찾아보니 ‘또는’과 ‘및’을 헷갈렸습니다. 글자 수로는 한 글자 차이인데 결론이 정반대가 돼서 이제는 잊을 수가 없습니다.',{top:3,law:4},'hard'],
   ['옆 사람에게 찾는 법을 알려 준다‖care','찾는 법을 알려 주려고 셋이 법전 한 권을 같이 봤습니다. 설명하다 보니 내가 뭘 모르는지도 알게 됐습니다.',{heart:8,law:5,top:1},'warm'],
   ['우연히 떠오른 척한다‖hide','우연인 척하고 넘어간 뒤 혼자서 다시 해 보니 법 조항 다섯 개 중 네 개가 떠올랐습니다. 보는 사람도 없어서 기뻐하며 주먹을 꽉 쥐었습니다.',{law:8,stress:-6},'calm']],
  ['계약서의 빈칸','다 같이 열두 장짜리 계약서를 읽다가 빠진 내용을 발견했습니다. 불이 나면 누가 피해 비용을 내야 하는지 적혀 있지 않습니다.‖계약서에서 빠진 내용을 어떻게 할까요?',
   ['그 자리에서 상대에게 따진다‖frank','불이 났을 때 비용을 누가 낼지 왜 안 썼느냐고 묻자 상대편 얼굴이 굳었습니다. 일부러 뺀 내용이었습니다.',{top:3,law:4},'hard'],
   ['계약을 맺는 양쪽에 다 알린다‖care','양쪽 다 몰랐던 내용이라 알려 주자 10분 만에 계약서에 한 줄을 넣었습니다. 그해 겨울 정말 불이 났지만 비용을 두고 싸운 사람은 없었습니다.',{heart:9,law:4,top:1},'warm'],
   ['빠진 내용을 목록으로 만든다‖check','목록을 만들고 집에 와서 다른 계약서 스무 장도 살펴봤습니다. 스무 장 모두 빠진 내용이 있어서 새벽에야 잠들었습니다.',{law:9,stress:2},'calm']],
  ['여덟 장을 한 장으로','여덟 장짜리 글에서 군더더기를 지워 네 장으로, 다시 두 장으로 줄였습니다. 이제 한 장만 남으니 하고 싶던 말이 더 분명해졌습니다.‖한 장으로 줄인 글을 어떻게 마무리할까요?',
   ['핵심 한 줄만 남긴다‖goal','‘믿고 맡긴 돈을 썼다’ 한 줄만 남기자 읽는 사람마다 고개를 끄덕였습니다. 여덟 장일 때는 저마다 다른 부분을 물어봤습니다.',{top:3,law:4},'hard'],
   ['누구나 이해할 수 있게 다듬는다‖care','부모님 중 한 분께 글을 읽어 드리고 두 번 되물으신 부분을 고쳤습니다. 세 번째에는 되묻지 않으셨습니다.',{heart:10,law:4,top:1},'warm'],
   ['지운 일곱 장도 모아 둔다‖check','무슨 내용을 뺐는지 잊지 않으려고 지운 일곱 장을 따로 보관했습니다. 그렇게 모은 글로 서랍 하나가 꽉 찼습니다.',{law:9,stress:-5},'calm']],
  ['‘또는’과 ‘및’','젊은 후배가 내 앞에서 법전을 펴지도 않고 법 조항을 외워 말합니다. 딱 한 군데가 틀렸습니다. 오래전 나처럼 ‘또는’과 ‘및’을 헷갈린 겁니다.‖후배가 법 조항을 잘못 말했는데 어떻게 할까요?',
   ['법 조항은 한 글자도 중요하다고 한다‖rule','그 한 글자에 따라 결론이 어떻게 달라지는지 설명했습니다. 그 글자 때문에 집을 잃은 사람의 이야기도 들려줬습니다.',{top:3,law:5},'hard'],
   ['나도 틀렸던 얘기를 한다‖frank','나도 똑같이 틀렸다고 말하자 후배가 “선배님도요?” 하며 표정을 풀었습니다. 후배는 내가 틀렸던 얘기를 오래 기억했습니다.',{heart:12,fame:4,top:1},'warm'],
   ['법을 고쳐 달라고 편지를 쓴다‖bold','헷갈리기 쉬운 표현을 고쳐 달라고 편지를 썼더니 3년 뒤 그 조항에서 글자 하나가 바뀌었습니다. 그 변화를 알아본 사람은 나뿐이었습니다.',{law:9,stress:-8,top:1},'calm']]],
 heart:[
  ['계단에 앉은 사람','계단에 누군가 앉아서 울고 있습니다. 전에는 무슨 말을 해야 할지 몰라 돌아서 갔는데 오늘은 그냥 지나치기 어렵습니다.‖이럴 때 어떻게 할까요?',
   ['무슨 일인지 묻는다‖ask','무슨 일이냐고 묻자 “그냥요”라는 대답이 돌아왔습니다. 곁을 떠나지 않고 한 시간을 기다린 끝에야 우는 이유를 알았습니다.',{top:3,heart:4},'hard'],
   ['두 칸 아래에 앉는다‖care','두 칸 아래에 말없이 앉아 있었더니 그 사람이 일어나면서 휴지를 반으로 찢어 나눠 줬습니다. 나는 울지도 않았는데요.',{heart:9,top:1},'warm'],
   ['지나가는 척 계단 불을 켜 둔다‖hide','계단 불을 켜 두고 갔더니 이튿날 스위치에 쪽지가 붙어 있었습니다. ‘어제 불 켜 주신 분’이라고만 적혀 있었습니다.',{heart:7,stress:-6},'calm']],
  ['끊지 않은 전화','늦은 밤 내게 전화를 건 사람이 벌써 세 번째 같은 얘기를 합니다. 예전 같으면 벌써 해결책을 말해 줬을 겁니다.‖같은 얘기를 세 번째 듣는데 뭘 할까요?',
   ['처음과 달라진 말을 찾아본다‖check','처음과 달라진 말에 귀를 기울이니 처음엔 안 나왔던 이름이 하나 들렸습니다. 그 사람이 정말 하고 싶었던 건 그 이름의 주인공 얘기였습니다.',{top:3,insight:7},'hard'],
   ['얘기가 끝날 때까지 듣는다‖care','끝까지 듣고 있으니 새벽 네 시에 그 사람이 “나 이제 졸려”라고 했습니다. 졸음이 온 건 석 달 만에 처음이랍니다.',{heart:10,stress:3,top:1},'warm'],
   ['내일 만나자고 한다‖bold','내일 만나자고 하자 “내일도 들어 줘?” 하고 물어서 “내일도”라고 답했습니다. 전화기 너머로 긴 숨소리가 들리더니 둘 다 잠들었습니다.',{heart:6,stress:-9},'calm']],
  ['누구 편이야?','서로 싸운 두 사람이 따로따로 나를 찾아왔습니다. 둘 다 내게 같은 질문을 합니다.‖“너는 누구 편이야?”',
   ['셋이 만나서 얘기하자‖bold','둘을 한자리에 앉히고 나가지 못하게 문 앞에 앉았습니다. 두 시간 뒤 한 사람이 웃었는데, 둘은 싸운 이유부터 다르게 기억하고 있었습니다.',{top:3,heart:4,stress:4},'hard'],
   ['우리 일단 밥부터 먹자‖care','둘과 따로 밥을 먹느라 두 끼를 먹었더니 배가 터질 것 같았습니다. 둘 다 똑같은 반찬을 남겼다고 얘기해 줬더니 화해했습니다.',{heart:11,body:-2,top:1},'warm'],
   ['누구 편인지 모르겠어‖frank','모르겠다고 하자 둘 다 화를 냈지만 한 달 뒤에는 둘 다 고맙다고 했습니다. 그때 한쪽 편을 들었다면 한 사람을 잃었을 거랍니다.',{heart:6,insight:6,stress:-4},'calm']],
  ['계단에 앉는 법','계단에서 누군가 울고 있고 그 옆에 젊은 사람이 어쩔 줄 몰라 서 있습니다. 나도 오래전엔 저렇게 서 있었습니다.‖이 모습을 보고 어떻게 할까요?',
   ['두 칸 아래에 앉으라고 손짓한다‖goal','두 칸 아래를 가리키자 젊은 사람이 그 자리에 말없이 앉았습니다. 나는 계단 불을 켜 두고 내려왔습니다.',{top:3,heart:5},'hard'],
   ['셋이 나란히 앉는다‖care','셋이 나란히 앉아 휴지를 세 조각으로 나눠 썼습니다. 이번에는 나도 조금 울었는데, 셋 다 우는 이유가 달랐습니다.',{heart:14,stress:-8,top:1},'warm'],
   ['못 본 척 지나간다‖hide','내가 지나가자 젊은 사람이 혼자서 우는 사람을 위로해 줬습니다. 나중에 내게 자랑하러 왔을 때는 처음 듣는 척했습니다.',{fame:5,stress:-12,top:1},'calm']]],
 body:[
  ['3층까지 뛰어가기','계단으로 3층까지 뛰어 올라왔는데 바로 말할 수 있습니다. 어제까지만 해도 한참 숨을 골라야 했습니다. 뒤를 보니 아직 올라오는 사람이 있습니다.‖3층까지 뛰어온 뒤 뭘 할까요?',
   ['4층까지 뛰어 올라간다‖bold','4층까지 뛰었더니 숨이 차서 말이 안 나왔습니다. 그래도 한 층 더 올라왔으니 내일은 5층까지 가 볼 참입니다.',{top:3,body:4},'hard'],
   ['내려가서 뒤처진 사람과 올라온다‖care','뒤처진 사람의 가방까지 들어 주고 함께 3층에 올라왔습니다. 가방을 두 개나 들어서 숨은 찼지만 말은 할 수 있었습니다.',{heart:8,body:4,top:1},'warm'],
   ['창문을 열고 바람을 쐰다‖ease','창문을 열고 바람을 쐬니 땀이 식어 기분이 좋았습니다. 오늘은 숨이 찬 것도 싫지 않았습니다.',{stress:-14,body:4},'calm']],
  ['새벽 네 시','새벽 네 시에 다들 책상에 엎드려 잠들었는데 나만 아직 글씨가 또렷이 보입니다. 조금 더 일할 힘이 남았습니다.‖이제 뭘 할까요?',
   ['남은 일을 마저 끝낸다‖goal','계속 글을 써서 해가 뜰 때 마지막 마침표를 찍었습니다. 양치하면서 거울을 보니 생각보다 얼굴이 멀쩡했습니다.',{top:3,law:7,stress:4},'hard'],
   ['잠든 사람들에게 담요를 덮어 준다‖care','한 사람씩 담요를 덮어 주다 모자라서 내 외투까지 벗어 덮어 줬습니다. 이튿날 보니 외투에 침 자국이 남아 있었습니다.',{heart:11,top:1},'warm'],
   ['나도 여기서 잠을 잔다‖ease','아직 힘이 남았을 때 일을 멈추고 잠을 잤습니다. 아침에 다시 시작하니 일하는 속도가 두 배로 빨라졌습니다.',{stress:-13,body:4},'calm']],
  ['첫차','매일 첫차를 타면 청소 일을 하는 분, 빵을 굽는 분과 함께 서서 갑니다. 이제는 두 분 다 얼굴이 익숙합니다. 자리가 비어도 아무도 앉으려고 뛰지 않습니다.‖오늘은 첫차를 타고 가면서 뭘 할까요?',
   ['한 정거장 먼저 내려서 뛴다‖goal','한 정거장 먼저 내려 뛰어갔더니 아직 문이 잠겨 있었습니다. 경비원이 열쇠를 돌리며 “이제 여는 시간을 당겨야겠네”라고 했습니다.',{top:3,body:5},'hard'],
   ['빵 굽는 분께 인사한다‖care','인사를 건넸더니 이튿날부터 따뜻한 빵을 하나씩 주셨습니다. 빵값을 받지 않으셔서 우산을 하나 사 드렸습니다.',{heart:11,stress:-4,top:1},'warm'],
   ['창가에 기대 해가 뜨는 걸 본다‖ease','창가에 기대니 다리를 건너는 2분 동안 해가 뜨는 모습이 보였습니다. 매일 그 2분 덕분에 하루를 버틸 힘이 났습니다.',{stress:-15,insight:4},'calm']],
  ['다시 3층','계단으로 3층까지 걸어 올라오자 옆에서 같이 걷던 젊은 사람이 숨을 고르며 묻습니다.‖하나도 안 힘드세요?',
   ['아직은요. 4층까지 가 볼까요?‖goal','4층까지 올라가자 그 사람은 숨이 차서 말을 못 했습니다. 한 층 더 올라왔으니 내일은 5층까지 가자고 했습니다.',{top:3,body:5},'hard'],
   ['전 괜찮아요. 가방 들어 드릴게요‖care','가방을 받아 들자 그 사람이 “제가 들어야죠!” 하고 말했습니다. 예전엔 내 가방도 무거웠는데 이 가방은 가벼웠습니다.',{heart:13,top:1},'warm'],
   ['저도 사실 힘들어요‖frank','힘들다고 털어놓고 둘이 계단에 앉아 쉬었습니다. 내 무릎에서 뚝 소리가 나자 둘 다 웃었습니다.',{stress:-18,heart:5,top:1},'calm']]],
 fame:[
  ['복도에서 만난 독자','복도에서 처음 보는 사람이 내 이름을 부르더니 “글 잘 읽었어요” 하고 인사합니다.‖인사를 건넨 독자에게 뭐라고 할까요?',
   ['어디가 별로였어요?‖ask','그분이 “세 번째 줄이요. 일부러 어렵게 쓰셨던데요” 하고 답했습니다. 맞는 말이라 그날 세 번째 줄을 지웠습니다.',{top:3,law:6},'hard'],
   ['어떻게 제 글을 읽게 되셨어요?‖care','그분에게 사연을 묻고 한 시간 동안 이야기를 들었습니다. 내 글 얘기는 딱 1분 했습니다.',{heart:11,top:1},'warm'],
   ['읽어 주셔서 고마워요‖hide','고맙다는 말만 하고 돌아서니 귀가 뜨거웠습니다. 그날 집에 가는 길에는 신호등마다 초록불이 켜졌습니다.',{stress:-13,fame:5},'calm']],
  ['명함이 필요 없는 날','회의실에 늦게 들어서자 한 사람이 의자를 빼 줍니다. 맨 끝자리에는 명함이 없는 분이 앉아 있습니다. 내가 명함을 꺼내려는데 의자를 빼 준 사람이 나를 이미 안다며 묻습니다.‖여기 앉아서 먼저 말씀하시겠어요?',
   ['네, 제 의견부터 말할게요‖frank','내 의견을 다들 받아 적었습니다. 작년에 똑같은 말을 했을 때는 아무도 적지 않아서 조금 씁쓸했습니다.',{top:3,insight:6},'hard'],
   ['맨 끝자리 분부터 소개할게요‖care','내가 소개한 맨 끝자리 사람이 회의 내용을 제일 잘 알았습니다. 다음 회의에서는 사람들이 그분 의자를 빼 줬습니다.',{heart:11,fame:4,top:1},'warm'],
   ['저는 끝자리에 앉을게요‖hide','끝자리에 앉으니 사람들이 어디를 보는지 잘 보였습니다. 대부분 시계를 보고 있었습니다.',{insight:8,stress:-7},'calm']],
  ['나를 찾아온 사람','버스를 세 번 갈아타고 먼 곳에서 온 사람이 내 이름을 대며 찾아왔습니다. 나를 소개해 줬다는 사람은 처음 듣는 이름입니다.‖제 일 좀 도와주실 수 있나요?',
   ['어디까지 가능한지 말씀드릴게요‖frank','부탁한 일 중 세 가지는 어렵다고 말하고 할 수 있는 한 가지는 끝까지 해냈습니다. 그분은 웃으며 버스를 세 번 갈아타고 돌아갔습니다.',{top:3,law:6},'hard'],
   ['우선 점심부터 같이 드시죠‖care','둘이 국밥 두 그릇을 비우고 나서야 그분이 가방에서 종이를 꺼냈습니다. 배가 고파서 말도 안 나왔다고 했습니다.',{heart:13,top:1},'warm'],
   ['도와줄 곳을 찾아볼게요‖goal','여섯 통을 걸고 일곱 번째 전화에서 도와줄 곳을 찾았습니다. 내 이름을 대니 다들 전화를 끊지 않고 끝까지 들어 줬습니다.',{insight:6,fame:5,stress:-3},'calm']],
  ['세 번째 줄','젊은 사람이 자기가 쓴 글을 보여 주며 묻습니다. 일부러 어렵게 쓴 세 번째 줄이 예전에 내가 지운 문장과 똑같습니다.‖이 글을 어떻게 고치면 좋을까요?',
   ['세 번째 줄은 지워 봐요‖frank','세 번째 줄에 줄을 긋자 그 사람 얼굴이 예전의 나처럼 빨개졌습니다. 다음에 써 온 글은 세 번째 줄부터 좋았습니다.',{top:3,fame:5},'hard'],
   ['누구한테 하고 싶은 말이에요?‖ask','“부모님께요”라는 대답에 부모님께 쓰듯 써 보라고 했더니 그 글이 신문에 났습니다. 내 이름은 어디에도 없어서 좋았습니다.',{heart:13,top:1},'warm'],
   ['제 옛날 글부터 같이 볼까요?‖ease','내가 예전에 쓴 글을 보여 주자 둘이 배를 잡고 웃었습니다. 나도 이제야 그 글을 보며 웃을 수 있었습니다.',{stress:-17,heart:4,top:1},'calm']]]};
/* the one thing. Four scenes: school · before the robe · on the bench · years later (two endings). way: hard faces it (2) · warm asks for a hand (1) · calm hides it (0) */
const WEAK={
 insight:{n:'사람 속을 잘 못 읽는 일',s:[
  ['나만 몰랐던 일','같은 방을 쓰는 하늘이가 방값을 내느라 한 달 동안 끼니를 거른 걸 이제야 알았습니다. 친구인 재하도 알고 있었는데 나만 몰랐습니다.‖이제 뭘 먼저 할까요?',
   ['그동안 놓친 게 뭔지 짚어 본다‖check','돌이켜 보니 하늘이가 “먹었어”라고 한 스물두 번을 다 믿었습니다. 수첩에 ‘두 번 묻기’라고 적었습니다.',{insight:9,stress:5},'hard'],
   ['재하에게 어떻게 알았는지 묻는다‖ask','재하가 “하늘이가 허리띠에 구멍을 하나 더 뚫었잖아”라고 했습니다. 그 뒤로 재하 옆에 앉아 친구들한테 어떤 변화가 있는지 살피는 법을 배웠습니다.',{insight:6,heart:5},'warm'],
   ['방에 라면을 사다 놓는다‖care','라면을 사다 놓으니 하늘이가 고맙다고 했습니다. 그동안 몰랐다는 말은 못 했지만 하늘이도 눈치챈 듯했습니다.',{heart:4,stress:4},'calm']],
  ['새 책 값 주고 산 헌책','중고로 산 책 열 권을 집에서 펼쳐 보니 첫 장만 멀쩡합니다. 팔던 사람이 눈물까지 글썽이며 “합격하세요”라고 해서 만 원을 더 줬습니다.‖헌책을 잘못 산 일을 어떻게 할까요?',
   ['책을 판 사람을 찾아간다‖bold','찾아가 보니 그 사람은 다음 손님 앞에서도 눈물을 글썽였습니다. 옆에서 끝까지 지켜보니 눈물이 나기 직전에 침을 한 번 삼켰습니다.',{insight:10,stress:4},'hard'],
   ['다음엔 재하와 가서 의견을 듣는다‖ask','다음에 같이 간 재하는 책을 뒤집어 책장을 털어 봤습니다. 다섯 초 만에 상태가 나쁜 책을 가려냈습니다.',{insight:5,heart:5},'warm'],
   ['아무에게도 말하지 않는다‖hide','아무도 모르게 책등이 안 보이도록 책장 뒤에 꽂았습니다. 만 원을 더 준 것보다 믿었던 사람에게 속았다는 게 더 속상했습니다.',{stress:7,law:3},'calm']],
  ['거짓말한 증인','법정에서 목소리를 떨면서도 날짜를 정확히 대던 증인의 말이 석 달 뒤 다른 재판에서 모두 거짓으로 드러났습니다. 함께 재판한 판사들은 처음부터 의심했답니다.‖이 사실을 알고 어떻게 할까요?',
   ['동료들에게 왜 말 안 했냐고 묻는다‖frank','“너무 믿고 계셔서요”라는 답을 듣고 그날부터 함께 재판하는 판사들에게 먼저 의견을 물었습니다. 내 생각은 맨 마지막에 말합니다.',{insight:10,law:3,stress:6},'hard'],
   ['옆 판사에게 증인이 어땠는지 묻는다‖ask','의견을 물은 뒤로 증인에게 질문을 마칠 때마다 옆 판사가 쪽지를 건넵니다. ‘세 번째 대답 때 시계 봄’처럼 내가 놓친 점이 적혀 있습니다.',{insight:6,heart:6},'warm'],
   ['그 판결문은 다시 읽지 않는다‖hide','판결문 파일을 닫고 그 뒤로는 우는 증인이 나오면 서류만 봤습니다. 눈물을 보면 또 그 말을 믿을까 봐서였습니다.',{stress:9,law:4},'calm']],
  ['두 번 묻기',['젊은 사람이 “어떻게 그렇게 사람을 잘 보세요?”라고 묻자 예전에 사람 속을 잘 못 읽던 때가 떠올라 웃었습니다. 낡은 수첩 첫 장에는 아직도 ‘두 번 묻기’라고 적혀 있습니다.‖사람 보는 눈을 키운 얘기를 어떻게 할까요?','이번에는 세탁소 주인에게 또 속았습니다. 집에 오는 길에 하늘이에게 전화했더니 한참 웃더니 말했습니다. “너는 그래서 좋아. 의심을 못 하잖아.”‖아직도 남의 말을 잘 믿는데 뭘 할까요?']]]},
 law:{n:'외워지지 않는 법',s:[
  ['열 번 읽은 한 쪽','옆자리 재하는 벌써 다음 장을 읽는데 나는 같은 쪽을 열 번 읽고도 책을 덮으면 아무것도 기억나지 않습니다.‖기억에 안 남는 쪽을 어떻게 할까요?',
   ['열한 번째로 다시 읽는다‖goal','계속 읽으니 스무 번째에 첫 줄이 기억났습니다. 한 줄을 스무 번씩 읽어도 졸업 전까지는 간신히 다 읽을 수 있었습니다.',{law:9,stress:6},'hard'],
   ['재하에게 말로 설명해 달라고 한다‖ask','재하가 떡\u2060볶이 그릇을 들고 채권은 떡에, 물권은 그릇에 빗대어 설명해 줬습니다. 그제야 두 말이 기억에 남았습니다.',{law:6,heart:4},'warm'],
   ['이해한 척 다음 장으로 넘어간다‖hide','아는 척 고개를 끄덕이며 넘긴 부분이 빠짐없이 시험에 나왔습니다.',{stress:6,fame:3},'calm']],
  ['백지 답안지','시험장에서 문제를 읽었는데 스무 번이나 공부한 내용이 하나도 생각나지 않습니다. 옆자리에서는 벌써 답을 쓰고 있습니다.‖시험 답이 생각나지 않는데 뭘 할까요?',
   ['내가 겪은 일로 답을 쓴다‖bold','법 조항 대신 부모님 중 한 분이 모는 택시에서 겪은 일로 답을 풀어 썼더니 채점한 교수가 물었습니다. “이거 어디서 배웠나?”',{law:9,insight:4,stress:3},'hard'],
   ['일단 쓰고 친구들과 답을 맞춰 본다‖ask','시험이 끝나고 셋이 새벽까지 답을 맞춰 보니 틀린 부분도 말로 다시 풀면 기억에 남았습니다. 나는 설명을 들을 때 잘 외웠습니다.',{law:7,heart:4},'warm'],
   ['이름만 쓰고 나온다‖hide','이름만 또박또박 쓴 답안지를 내고 시험장을 나왔습니다. 그대로 한강까지 걸었습니다.',{stress:-3,body:3},'calm']],
  ['틀린 조문 번호','막내 판사가 내 판결문 초안을 들고 와서 법 조항 번호가 두 군데 틀렸다고 알려 줍니다. 막내 판사의 귀가 나보다 더 빨갛습니다.‖틀린 곳을 같이 보시겠어요?',
   ['네, 지금 같이 고치죠‖check','그 자리에서 고치며 “또 있나요?” 하고 물으니 하나 더 나왔습니다. 그날부터 초안 맨 위에 ‘틀린 데를 찾아 주십시오’라고 씁니다.',{law:10,heart:3,stress:4},'hard'],
   ['네, 조항도 좀 설명해 주세요‖ask','그날부터 점심마다 법 조항 하나를 이야기로 풀어 달라고 부탁했습니다. 막내 판사가 “저도 말하다 보니 이제 알겠어요” 하고 웃었습니다.',{law:7,heart:5},'warm'],
   ['고마워요, 혼자 볼게요‖hide','문을 닫고 혼자 법전을 펴 보니 아는 조항이었습니다. 아는 걸 틀렸다는 게 더 속상했습니다.',{law:5,stress:7},'calm']],
  ['귀로 외운 법',['로스쿨에서 ‘법을 쉽게 말하는 법’이라는 제목으로 강의하며 재하에게 배운 떡과 그릇 이야기를 했습니다. 맨 뒷자리에서 법을 열 번 읽어도 못 외운다는 학생이 울었습니다.‖법을 쉽게 외우게 된 얘기를 어떻게 할까요?','여전히 법 조항 번호를 틀려서 동료들이 돌아가며 맞는 번호를 찾아 줍니다. 이제는 번호를 못 찾은 사람이 커피를 사는 놀이가 됐습니다.‖아직도 법 조항 번호를 틀리니 뭘 할까요?']]]},
 heart:{n:'위로를 못 하는 일',s:[
  ['장례식장에서 한 말','재하의 조부모님 중 한 분이 돌아가셔서 장례식장에 갔습니다. 무슨 말을 해야 할지 몰라 재하에게 “시험 범위 나왔어”라고 했습니다. 재하가 나를 쳐다보고 하늘이가 내 발을 밟았습니다.‖재하에게 어떻게 마음을 전할까요?',
   ['다음 날 찾아가 솔직히 말한다‖frank','이튿날 “할 말을 몰라서 그랬어”라고 털어놓자 재하가 웃었습니다. “알아. 네가 제일 늦게까지 있었잖아.”',{heart:9,stress:3},'hard'],
   ['하늘이에게 뭐라고 할지 묻는다‖ask','하늘이가 “아무 말 안 해도 돼. 그냥 같이 육개장 먹어”라고 알려 줬습니다. 그건 나도 할 수 있겠다 싶었습니다.',{heart:7,insight:3},'warm'],
   ['필기를 정리해 재하 책상에 둔다‖care','장마다 제목을 크게 써서 책상에 둔 필기를 재하는 졸업할 때까지 갖고 있었습니다. 고맙다는 말은 따로 하지 않았습니다.',{law:6,heart:2},'calm']],
  ['답하지 못한 문자','휴대폰에 “나 요즘 좀 힘들어”라는 문자가 왔습니다. 세 시간째 문자를 보며 답장을 열한 번 썼다 지웠습니다.‖답장을 보내기 위해 어떻게 할까요?',
   ['할 말을 모르겠다고 쓴다‖frank','“뭐라고 해야 할지 모르겠어. 근데 네 문자 세 시간째 읽고 있어”라고 보내자 바로 답이 왔습니다. “그거면 됐어.”',{heart:10,stress:-3},'hard'],
   ['부모님께 뭐라고 쓸지 묻는다‖ask','부모님 말씀대로 밥은 먹었냐고 물었더니 아직 안 먹었다고 했습니다. 만나서 같이 밥을 먹었습니다.',{heart:7,stress:-4},'warm'],
   ['웃는 얼굴 그림을 보낸다‖ease','웃는 얼굴을 보내자 “ㅋㅋ”라는 답이 왔습니다. 정말 웃고 있는 게 아니라는 건 나도 알았습니다.',{stress:6,insight:3},'calm']],
  ['선고 뒤에 한 말','법정에서 선고를 마쳤는데 유족이 자리에서 일어나지 못합니다. 다들 나를 바라보는데 나는 “다음 사건 진행하겠습니다”라고 말했습니다. 유족에게는 위로의 말 한마디 못 했습니다.‖이제 어떻게 할까요?',
   ['저녁에 유족에게 편지를 쓴다‖care','그날 저녁 유족에게 편지를 썼지만 판사라서 보내지는 못했습니다. 다음 선고부터는 마지막에 10초 동안 아무 말 없이 기다렸습니다.',{heart:10,stress:5},'hard'],
   ['법정 경위에게 조언을 구한다‖ask','30년 일한 법정 경위가 “저는 문을 천천히 닫습니다”라고 했습니다. 다음부터 나도 선고가 끝나면 서류를 천천히 덮었습니다.',{heart:7,insight:4},'warm'],
   ['규정대로 했으니 넘어간다‖rule','규정대로 했다고 생각하면서도 집에 올 때까지 ‘틀린 건 없었다’는 말을 다섯 번 되뇌었습니다.',{law:4,stress:8},'calm']],
  ['10초',['상대가 듣기 힘든 말을 한 뒤에는 나도 주변 사람들도 10초 동안 말없이 기다립니다. 오늘은 그 10초 동안 맞은편 할머니가 고개를 숙여서 나도 함께 숙였습니다.‖10초씩 기다리게 된 얘기를 어떻게 할까요?','여전히 위로할 말을 잘 못 찾아서 재하 할머니 장례식 때처럼 끝까지 곁에 앉아 있습니다. 하늘이가 말합니다. “네가 있으면 다들 늦게까지 있어도 되는 줄 알아.”‖위로할 말이 아직도 어렵다면 뭘 할까요?']]]},
 body:{n:'먼저 지치는 몸',s:[
  ['약수터에 혼자 남다','학교에서 단체로 등산을 왔는데 다들 정상에 도착하고 나만 아직 약수터에 있습니다. 정상에서 친구들이 내 이름을 부릅니다.‖친구들이 부르는데 어떻게 할까요?',
   ['혼자서라도 끝까지 올라간다‖goal','끝까지 올라가 보니 다들 내려가고 정상에는 아무도 없었습니다. 해가 지는 모습을 제일 좋은 자리에서 혼자 봤습니다.',{body:10,stress:4},'hard'],
   ['내려와서 같이 가자고 소리친다‖frank','내가 부르자 하늘이가 다시 내려와 “나도 힘들어. 네가 불러서 살았다”라고 했습니다. 둘이 약수터에서 도시락을 먹었습니다.',{body:5,heart:6},'warm'],
   ['발목이 아프다며 내려간다‖hide','멀쩡한 발목이 아프다고 둘러댔더니 다들 걱정해 줘서 내려오는 내내 다리를 절었습니다. 그러다 정말 발목이 아파졌습니다.',{stress:5,insight:2},'calm']],
  ['코피','방에서 사흘째 새벽까지 공부하다가 답안지에 코피를 흘렸습니다. 고개를 드니 천장이 빙빙 돌고 옆방에는 아직 불이 켜져 있습니다.‖이렇게 몸이 힘든데 공부를 어떻게 이어 갈까요?',
   ['하루 공부를 여섯 시간으로 줄인다‖goal','남들이 열 시간 공부할 때 나는 여섯 시간만 공부하고 그동안 전화기를 껐습니다. 오히려 남들보다 진도가 빨랐습니다.',{body:8,law:5},'hard'],
   ['재하와 아침마다 달린다‖bold','첫날은 전봇대 네 개를 지나서 멈췄고 재하가 다섯 개째에서 기다려 줬습니다. 한 달 뒤에는 딱 한 번 내가 재하를 기다렸습니다.',{body:8,heart:3},'warm'],
   ['아무렇지 않은 척 코를 막고 푼다‖hide','휴지로 코를 막고 계속 풀었지만 나중에 채점해 보니 코피가 말라붙은 그 장에서 제일 많이 틀렸습니다.',{law:5,stress:8},'calm']],
  ['현장검증 가는 언덕','사건 현장인 언덕 위 외딴집까지 반쯤 올라가니 눈앞이 하얘집니다. 검사와 변호사가 나를 바라보고 피고인이 손을 내밉니다.‖언덕을 마저 어떻게 올라갈까요?',
   ['5분만 쉬었다 가자고 한다‖frank','쉬자고 하자 다들 기다렸다는 듯 주저앉았습니다. 앉은 곳은 증인이 창문을 봤다고 한 자리였는데 거기선 창문이 보이지 않았습니다.',{body:7,insight:7,stress:2},'hard'],
   ['피고인의 손을 잡고 길을 묻는다‖ask','길을 묻자 피고인이 “여기 40년 살아서 아는데 이쪽이 덜 가팔라요”라며 길을 안내했습니다. 기록에 없던 그 길로는 12분이 걸렸습니다.',{heart:7,insight:4},'warm'],
   ['이를 악물고 계속 올라간다‖bold','억지로 올라갔더니 숨을 고르느라 현장을 하나도 살피지 못했습니다. 이튿날 혼자 다시 갔습니다.',{body:4,stress:8},'calm']],
  ['제일 좋은 자리',['산악회에서 맨 뒤를 맡아 가장 느린 사람과 함께 정상에 오르니 다들 내려간 뒤였습니다. 지는 해를 보며 옆 사람이 말합니다. “여기가 제일 좋은 자리네요.”‖끝까지 산을 오르게 된 얘기를 어떻게 할까요?','여전히 남들보다 빨리 지치지만 언제 쉬어야 하는지는 누구보다 잘 압니다. 내가 물을 마시면 같이 일하는 사람들도 다 같이 물을 마십니다.‖아직도 쉽게 지치는데 뭘 할까요?']]]},
 fame:{n:'사람들 앞에 서는 일',s:[
  ['떨리는 발표 원고','학생들 앞에서 발표하려는데 손이 떨려 원고 글씨가 안 보입니다. 맨 앞자리 학생에게는 종이가 떨리는 소리까지 들립니다. 맨 뒷자리에는 하늘이가 앉아 있습니다.‖떨리는 손으로 발표를 어떻게 시작할까요?',
   ['긴장했다고 먼저 말한다‖frank','“지금 많이 떨립니다”라고 하자 다들 웃었고 손도 떨리지 않았습니다. 발표가 끝날 무렵엔 목소리도 커졌습니다.',{fame:9,stress:3},'hard'],
   ['하늘이만 보고 끝까지 발표한다‖goal','하늘이를 보며 말하자 맨 뒷자리에서 하늘이가 고개를 끄덕여 줬습니다. 백 명 앞에서도 하늘이 한 명에게 말하듯 발표했습니다.',{fame:7,heart:4},'warm'],
   ['원고로 얼굴을 가리고 읽는다‖hide','고개를 한 번도 들지 않고 원고를 끝까지 읽었습니다. 발표가 끝난 줄도 모르고 있다가 박수 소리에 놀랐습니다.',{law:4,stress:4},'calm']],
  ['마이크 앞 3초','모의재판에서 변론을 시작하려는데 마이크가 삐 하고 울리자 준비한 첫 문장이 생각나지 않습니다. 3초가 지나고 벌써 10초가 지났습니다.‖첫 문장이 생각나지 않는데 어떻게 할까요?',
   ['두 번째 문장부터 말한다‖bold','첫 문장을 건너뛰고도 변론을 잘 시작했습니다. 심사위원은 ‘시작이 좋음’이라고 적었습니다.',{fame:8,law:4},'hard'],
   ['짝에게 첫 문장을 물어본다‖ask','짝이 첫 문장을 작게 읽어 줘서 그다음부터는 혼자 말할 수 있었습니다. 끝나고 짝에게 밥을 샀습니다.',{fame:6,heart:5},'warm'],
   ['인사만 하고 자리에 앉는다‖hide','변론을 못 하고 인사만 한 채 앉았는데 아무도 나를 놀리지 않았습니다. 그게 오히려 더 힘들었습니다.',{stress:8,insight:3},'calm']],
  ['카메라 앞에서 선고','큰 사건을 선고하는 법정에 카메라가 들어왔습니다. 촬영을 알리는 빨간 불이 켜지자 예전처럼 손이 떨려 종이 소리까지 방송에 나갈까 걱정됩니다.‖손이 떨리는데 어떻게 선고할까요?',
   ['종이를 내려놓고 말한다‖bold','종이를 내려놓고 피고인을 보며 외운 데까지만 말했습니다. 이튿날 신문에는 ‘판사는 카메라를 한 번도 보지 않았다’고 실렸습니다.',{fame:9,heart:4,stress:4},'hard'],
   ['옆 판사에게 종이를 잡아 달라고 한다‖ask','옆 판사와 종이 한 장을 같이 잡자 화면에 두 사람의 손이 나왔습니다. 사람들은 그 장면을 가장 오래 이야기했습니다.',{fame:6,heart:6},'warm'],
   ['떨리는 티가 안 나게 빨리 읽는다‖hide','4분 걸릴 내용을 2분 만에 읽었더니 방청석에서 누군가 물었습니다. “유죄야, 무죄야?”',{stress:8,law:2},'calm']],
  ['떨리는 목소리',['졸업식 축사를 “지금 많이 떨립니다”로 시작하자 천 명이 웃었습니다. 스무 해 넘게 이 말로 시작하다 보니 이제는 떨리지 않지만 첫마디는 그대로입니다.‖긴장을 이겨 낸 얘기를 어떻게 할까요?','여전히 사람들 앞에 서기가 무서워 축사를 부탁받으면 거절하고 편지를 써 보냅니다. 학교 벽에 그 편지가 붙어 있다는데 직접 가 보지는 못했습니다.‖아직도 남들 앞에 서기 어렵다면 뭘 할까요?']]]}};
/* the last of the four: three ways to keep it, whichever way it went */
const LAST={open:[['처음부터 다 이야기한다‖frank','처음엔 얼마나 서툴렀는지부터 얘기했더니 다들 끝까지 들었습니다. 한 사람이 “저도 할 수 있겠네요”라고 했습니다.',{fame:9,top:10},'hard'],['그때 곁에 있던 사람에게 전화한다‖care','그때 곁에 있던 사람에게 전화해 “기억나?”라고 묻자 “그걸 어떻게 잊어”라는 답이 돌아왔습니다. 둘이 휴대폰이 뜨거워질 때까지 그때 얘기를 했습니다.',{heart:12,top:10},'warm'],['혼자 웃고 만다‖hide','예전에는 못하던 일을 이제는 해낸다는 생각에 혼자 웃었습니다. 창문에 비친 내 얼굴이 조금 어려 보였습니다.',{stress:-20,top:10},'calm']],
 keep:[['한 번 더 도전한다‖bold','한 번 더 해 봤더니 여전히 서툴러도 어제보다는 조금 나아졌습니다. 이 나이에도 실력이 늘 수 있다는 게 좋았습니다.',{stress:-4,top:6},'hard'],['곁에 있어 줘서 고맙다고 한다‖care','내가 서툴 때마다 도와준 사람에게 전화로 고맙다고 했습니다. “이제 와서?”라고 하면서도 전화를 끊지 않았습니다.',{heart:12,top:3},'warm'],['원래 이런 사람이라고 말한다‖frank','원래 이런 사람이라고 입 밖에 내고 나니 마음이 편해졌습니다. 평생 이걸 꼭 잘해야 한다고 생각하며 살았습니다.',{stress:-22,top:3},'calm']]};
/* the gift is wrong */
const TRAP={
 insight:['표정만 보고 내린 판단','법정에서 한 사람의 표정을 보자마자 거짓말이라고 확신했습니다. 십 년 넘게 사람을 봐 왔는데 이번엔 사건 기록이 내 판단과 맞지 않습니다.‖내 판단이 맞는지 어떻게 알아볼까요?',
  ['표정을 잘못 봤는지 기록을 살핀다‖check','기록 87쪽에서 그분이 얼굴에 마비가 있다는 진단서를 찾았습니다. 나는 병 때문에 생긴 표정을 거짓말의 증거로 여겼습니다.',{law:8,heart:5,stress:5},'hard'],['그분에게 표정에 관해 묻는다‖ask','직접 묻자 그분이 먼저 웃으며 “제 얼굴이 좀 그렇죠. 다들 그러세요”라고 했습니다. 십 년간 믿어 온 내 눈에 자신이 없어졌습니다.',{heart:11,stress:3},'warm'],['일주일간 기록만 보고 판단한다‖rule','판단을 일주일 미루고 그분의 표정을 떠올리지 않으면서 기록만 읽었습니다. 그러자 사건이 처음과 전혀 다르게 보였습니다.',{law:7,insight:4},'calm']],
 law:['판결 뒤에 잘 곳','막내 판사가 내가 쓴 판결문을 읽다가 묻습니다. 적용한 법도 판결 이유도 틀린 데는 없습니다.‖그럼 이분은 오늘 어디서 자요?',
  ['그 얘기는 한 줄도 안 썼네요‖frank','판결문 스물두 장에 잘 곳 얘기가 빠진 걸 인정하고 마지막 장에 넉 줄을 더 썼습니다. 신문에는 그 넉 줄만 실렸습니다.',{heart:11,fame:3,stress:3},'hard'],['제가 잘 곳을 알아볼게요‖care','잘 곳을 알아보려고 구청에 전화하는 데 6분이 걸렸습니다. 판결문을 쓰는 데는 석 주가 걸렸습니다.',{heart:12},'warm'],['그건 제가 맡은 일이 아니에요‖rule','내가 맡은 일이 아니라고 답했지만 그날 밤 비가 오자 그분이 마음에 걸렸습니다. 이튿날 그분 이름을 찾아봤습니다.',{insight:6,stress:8},'calm']],
 heart:['피고인에게 기운 마음','법정에서 피고인 사정을 듣다 보니 마음이 쓰여 그 사람이 저지른 일까지 가볍게 보이기 시작합니다. 오늘 피해자 자리는 비어 있습니다.‖피고인에게 마음이 기울 때 뭘 할까요?',
  ['빈자리를 보며 피해자 진술을 읽는다‖check','피해자의 빈자리를 한참 바라보다가 피해자가 남긴 말은 두 줄짜리 진술서가 전부라는 걸 알았습니다. 그 두 줄을 소리 내어 읽었습니다.',{law:8,insight:5,stress:4},'hard'],['피해자를 불러 이야기를 듣는다‖ask','피해자는 “아무도 안 불러서 안 온 거예요”라며 한 시간 동안 이야기했습니다. 그 말을 듣고 나니 양쪽 사정을 고르게 볼 수 있었습니다.',{heart:8,law:5,stress:3},'warm'],['창밖을 보며 피해자 마음도 헤아린다‖care','10분 동안 창밖을 바라보니 피고인에게만 쏠렸던 마음이 피해자에게도 갔습니다. 이제 두 사람의 사정이 모두 마음에 걸렸습니다.',{insight:7,stress:-3},'calm']],
 body:['하루 열 건','오늘 법정에서 여덟 번째 사건의 당사자를 부르려다 일곱 번째 사건의 당사자 이름을 불렀습니다. 다른 판사들은 하루 네 건을 맡지만 나는 지치지 않아 열 건씩 맡아 왔습니다.‖이름을 잘못 부른 뒤 뭘 할까요?',
  ['재판을 멈추고 이름을 다시 확인한다‖check','이름을 확인하고 다시 부르자 그 사람이 말했습니다. “판사님은 오늘 여러 사람을 만나시겠지만 저는 이 재판 때문에 하루를 비우고 왔어요.” 이튿날부터 재판을 하루 다섯 건만 잡았습니다.',{heart:10,insight:4},'hard'],['두 배석 판사의 상태를 살핀다‖care','옆을 보니 배석 판사 둘 다 지쳐서 눈이 풀려 있었습니다. 나만 멀쩡했습니다. 그날은 여섯 건만 마무리하고 두 사람에게 밥을 샀습니다.',{heart:11,stress:-4},'warm'],['점심시간 한 시간은 꼭 지킨다‖rule','점심시간을 한 시간 비워 두고 밥을 먹었습니다. 오후에는 한 번도 이름을 잘못 부르지 않았습니다.',{law:5,stress:-8},'calm']],
 fame:['선고 전부터 난 기사','선고를 앞두고 내 판결을 기대하는 사람들이 법정 앞에 모였습니다. 기사에는 ‘이번에도 시원한 판결 기대’라고 났지만 사건 기록을 보면 기대대로 판결하기 어렵습니다.‖사람들의 기대에 어떻게 대응할까요?',
  ['사건 기록대로 선고한다‖rule','기록대로 선고하자 처음으로 야유를 들었습니다. 넉 달 뒤 진상이 밝혀져 내 판단이 옳았다는 걸 알았지만 그때는 아무도 법정에 오지 않았습니다.',{law:9,insight:5,fame:-3,stress:6},'hard'],['판결 이유를 쉽게 풀어 쓴다‖care','판결문 앞에 ‘기대와 다른 판결을 내린 이유’라는 글을 한 장 붙였습니다. 화가 난 사람들이 그 한 장을 돌려 읽었습니다.',{heart:8,law:5},'warm'],['내색 않고 한 달간 기사를 안 본다‖hide','기사를 안 보겠다고 하자 배석 판사가 신문을 숨겨 줬습니다. 한 달 뒤 신문을 펼쳐 보니 내 이름이 없었습니다. 그날은 잠이 잘 왔습니다.',{stress:-14,insight:3},'calm']]};
/* what people call this judge: strongest ability × the way of choosing */
const NICK={insight:{hard:'거짓말을 알아채는 판사',warm:'눈을 맞추는 판사',calm:'가만히 보는 판사'},law:{hard:'한 줄도 놓치지 않는 판사',warm:'쉽게 말해 주는 판사',calm:'걸어 다니는 법전'},heart:{hard:'자리를 안 뜨는 판사',warm:'손수건 판사',calm:'오래 듣는 판사'},body:{hard:'밤늦게까지 일하는 판사',warm:'현장에 먼저 온 판사',calm:'걸어서 오는 판사'},fame:{hard:'할 말은 하는 판사',warm:'동네가 아는 판사',calm:'유명해도 조용한 판사'}};
const PERK={hard:'한 번 틀려도 연속 정답 기록이 유지돼요',warm:'누굴 만나든 조금 더 가까워져요',calm:'달마다 스트레스가 1 줄어요'};
const CALLED=[[30,'구내식당에서 줄을 서 있는데 뒤에 선 사람들이 나를 못 보고 내 별명을 부릅니다. “그 있잖아, ‘{N}’.”‖이 별명으로 계속 불리고 싶나요?','구내식당'],[112,'택\u2060시 기사가 거울로 나를 보며 말합니다. “우리 동생이 재판받고 와서 ‘{N}’ 얘기를 하던데, 그분 맞죠?”‖이 별명으로 계속 불리고 싶나요?','택\u2060시 기사'],[222,'새로 온 판사들이 방 번호마다 별명을 적어 놓은 종이를 돌려 봅니다. 내 방 번호 옆에는 ‘{N}’이라고 적혀 있습니다.‖이 별명으로 계속 불리고 싶나요?','신입 판사들'],[340,'법원에 견학 온 초등학생 한 명이 손을 듭니다. “우리 할머니가 여기 ‘{N}’ 있다고 했어요. 누구예요?”‖이 별명으로 계속 불리고 싶나요?','견학 온 아이']];
const wayOf=w=>['hard','warm','calm'].sort((a,b)=>(w[b]||0)-(w[a]||0))[0];
const nickOf=(st,w)=>NICK[K5.slice().sort((a,b)=>st[b]-st[a])[0]][wayOf(w)];
/* three years, one promise. x = now, b = the day it was made: {st,n,right,wrong,streak,close,trips,scar,cash,stress}. at the end only: fin */
const VOWS=[
 ...K5.map(k=>({id:'up_'+k,k,need:4,say:{insight:'현장에 더 자주 가겠다',law:'법전을 처음부터 끝까지 다시 읽겠다',heart:'사람을 더 만나겠다',body:'운동해서 체력을 기르겠다',fame:'할 말을 글로 남기겠다'}[k],goal:`${{insight:'통찰',law:'법리',heart:'공감',body:'체력',fame:'평판'}[k]} 4 올리기`,if:(x,top)=>top[k]-x.st[k]>=14,p:(x,b)=>x.st[k]-b.st[k]})),
 {id:'clean',k:'law',need:8,say:'한 번도 잘못된 판결을 내리지 않겠다',goal:'오판 없이 판결 8번',p:(x,b)=>x.wrong>b.wrong?-1:x.n-b.n},
 {id:'right',k:'insight',need:10,say:'진실을 끝까지 가려내겠다',goal:'진실 10번 가려내기',p:(x,b)=>x.right-b.right},
 {id:'close',k:'heart',need:2,say:'오래 친하게 지낼 사람을 사귀겠다',goal:'친한 사람 2명 더',p:(x,b)=>x.close-b.close},
 {id:'trip',k:'heart',need:3,say:'해마다 한 번은 여행을 가겠다',goal:'여행 3번',p:(x,b)=>x.trips-b.trips},
 {id:'stand',k:'body',need:1,say:'쓰러지지 않겠다',goal:'3년 동안 쓰러지지 않기',fin:true,p:(x,b)=>x.scar>b.scar?-1:1},
 {id:'light',k:'body',need:1,say:'스트레스를 줄이겠다',goal:'3년 뒤 스트레스 35 미만',fin:true,p:x=>x.stress<35?1:0},
 {id:'save',k:'law',need:3000,say:'돈 걱정 없는 집을 만들겠다',goal:'3,000만 원 더 모으기',p:(x,b)=>x.cash-b.cash}
];
const PAGE=['책상 위에 엄마가 임용장을 받던 날 사 준 새 수첩이 있습니다. 첫 장에 다짐을 하나만 적기로 했습니다.‖앞으로 3년 동안 뭘 해낼까요?','수첩을 다 쓰고 문구점에 갔더니 주인이 같은 수첩을 한 권 남겨 뒀다고 합니다. 새 수첩의 첫 장을 폅니다.‖앞으로 3년 동안 뭘 해낼까요?','같이 재판하는 판사가 수첩 첫 장만 따로 쓰는 이유를 물었습니다. 대답 대신 새 수첩을 폈습니다.‖첫 장에 어떤 다짐을 적을까요?','비가 새서 예전 수첩이 젖었습니다. 말리고 보니 첫 장에 적은 다짐만 읽을 수 있었습니다.‖새 수첩에는 어떤 다짐을 적을까요?','하늘이가 내 수첩을 훔쳐보며 말합니다. “3년 뒤에 내가 진짜 지켰는지 검사한다.”‖이번엔 어떤 다짐을 적을까요?','인사 발령을 받고 짐을 싸다가 새 수첩의 첫 장을 폈습니다. 새 집무실에도 이 수첩을 가져갈 겁니다.‖앞으로 3년 동안 뭘 해낼까요?','문구점이 문을 닫는다며 주인이 늘 쓰던 수첩 열 권을 묶어 줬습니다. “이 정도면 평생 쓰시겠네.”‖이번 수첩에는 어떤 다짐을 적을까요?','돋보기를 끼고 수첩 첫 장을 폅니다. 이제는 글씨를 크게 써서 한 줄만 써도 첫 장이 꽉 찹니다.‖그 한 줄에 어떤 다짐을 적을까요?','재하가 수첩을 보더니 이 나이에도 다짐을 하냐며 웃습니다. 그러더니 자기도 한 장 찢어 달랍니다.‖이번엔 어떤 다짐을 적을까요?','서랍에 모아 둔 수첩들의 첫 장을 읽어 봤습니다. 그동안 내가 어떤 사람이 되고 싶었는지 적혀 있습니다.‖새 수첩에는 어떤 다짐을 적을까요?','젊은 판사가 나와 똑같은 수첩을 들고 다닙니다. 어디서 샀느냐고 물으니 귀가 빨개집니다.‖내 새 수첩에는 어떤 다짐을 적을까요?','문구점에서 사 둔 수첩 중 마지막 한 권을 꺼냈습니다. 첫 장에 뭘 적을지 전보다 오래 고민했습니다.‖마지막 수첩에는 어떤 다짐을 적을까요?'];
const vow=id=>VOWS.find(v=>v.id===id),VOWT=36;
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const vowsFor=(seed,n,x,top,last)=>VOWS.filter(v=>v.id!==last&&(!v.if||v.if(x,top))).sort((a,b)=>hash(seed,'v',n,a.id)-hash(seed,'v',n,b.id)).reduce((o,v)=>o.length<3&&!(v.id.startsWith('up_')&&o.filter(z=>z.id.startsWith('up_')).length>1)?[...o,v]:o,[]);
const vowNow=(g,x)=>{const v=vow(g.id),p=v.p(x,g.b);return {v,p:Math.max(0,Math.min(v.need,Math.floor(p))),lost:p<0&&/^(clean|stand)$/.test(v.id),ok:!v.fin&&p>=v.need}};
/* a new record. youth: the first two scenes of the weak thing are lived; a judge who starts on the bench skips them */
const blank=(st,top,youth)=>{const L=K5.slice().sort((a,b)=>top[b]-top[a]);return {w:Object.fromEntries(K5.map(k=>[k,tierOf(st[k])])),up:{},way:{},gift:L[0],weak:L[4],wn:youth?0:2,wv:0,trap:0,nn:0,nick:null,vow:null,vn:0,vd:0,yr:[],log:[],at:-9}};
const raise=(g,k,n)=>{const was=g.up[k]||0;g.up[k]=Math.min(MAXUP,was+n);return g.up[k]-was};
const topsOf=(top,g)=>g?.up?Object.fromEntries(K5.map(k=>[k,Math.min(99,top[k]+(g.up[k]||0))])):top;
/* what comes next. time: {pre:t} at school, {m} months since the robe. One at a time; the order is the order of a life */
const WAT=[3,7,64,176],TAT=128;
function due(g,st,time){const pre=time.pre!==undefined;if(time.out){if(g.wn<3)g.wn=3;g.trap=g.trap||2}   // these two belong to the bench

 if(g.wn<4&&(pre?g.wn<2&&time.pre>=WAT[g.wn]:g.wn>=2?time.m>=WAT[g.wn]:(g.wn=2,time.m>=WAT[2])))return ['weak',g.wn];
 if(!pre&&g.nn<CALLED.length&&time.m>=CALLED[g.nn][0])return ['nick',g.nn];
 if(!pre&&!g.trap&&time.m>=TAT)return ['trap',0];
 for(const k of K5){const i=g.w[k];if(i<TIER.length&&st[k]>=TIER[i])return ['wall',k,i]}
 return null}
const opened=g=>g.wv>=3||g.wn>=3&&g.young===0&&g.wv>=2;
function sceneOf(g,q){if(q[0]==='wall'){const [t,x,...a]=WALL[q[1]][q[2]];return {k:q[1],title:t,text:x,a}}
 if(q[0]==='trap'){const [t,x,...a]=TRAP[g.gift];return {k:g.gift,title:t,text:x,a}}
 if(q[0]==='weak'){const s=WEAK[g.weak].s[q[1]],o=opened(g);return q[1]<3?{k:g.weak,title:s[0],text:s[1],a:s.slice(2)}:{k:g.weak,title:s[0],text:s[1][o?0:1],a:o?LAST.open:LAST.keep,end:o?'open':'keep'}}
 return null}
/* takes a way; returns the effects to give (without top) and what the limit did */
function take(g,q,i){const s=sceneOf(g,q),c=s?.a[i];if(!c)return null;const {top=0,...fx}=c[2],k=s.k;g.way[c[3]]=(g.way[c[3]]||0)+1;if(q[0]==='wall')g.w[k]++;else if(q[0]==='trap')g.trap=1;else{if(q[1]<3)g.wv+={hard:2,warm:1,calm:0}[c[3]];g.wn=q[1]+1}
 const moved=top?raise(g,k,top):0;g.log.push([q[0],q[0]==='wall'?k+q[2]:q[0]==='weak'?'w'+q[1]:'t',s.title,String(c[0]).replace(/‖.*$/,'')]);return {k,fx,moved,text:c[1],title:s.title,end:s.end}}
const api={STEP:.45,K5,TIER,MAXUP,RANK,WALL,WEAK,LAST,TRAP,NICK,PERK,CALLED,VOWS,VOWT,PAGE,tierOf,wayOf,nickOf,vow,vowsFor,vowNow,blank,raise,topsOf,due,sceneOf,take,opened,hash};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mo=()=>root.VerdictMonth,D=()=>root.VerdictDays,pre=()=>T()?.pre||null,ST=()=>Mo().STAT;
const J=k=>`<i data-juice="${k}" hidden></i>`,quote=t=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>`,NO='<span hidden></span>';
const btn=(a,l)=>`<button class="btn primary full" data-action="${a}">${l}</button>`,on=()=>btn('hubGo',pre()?'돌아가기 ▶':root.VerdictDestiny?.out()?'돌아가기 ▶':'집무실로 ▶');
const base=()=>T().top??=D().tops(Math.floor(Math.random()*1e9));
const STEP=api.STEP;   // a day like this leaves more than an ordinary one
const G=()=>{const t=T();if(!t.gr){t.gr=blank(t.st,base(),!!t.pre);if(!t.pre)t.gr.young=0;year()}return t.gr};
const mon=()=>T().m-(T().m0||0),time=()=>pre()?{pre:pre().t}:{m:mon(),out:!!root.VerdictDestiny?.out()},now=()=>pre()?pre().t:1000+T().m;
const yr=()=>pre()?2005+Math.floor(pre().t/2):2012+Math.floor((T().m+2)/12);
function year(){const t=T(),g=t.gr,y=yr();if(!g||g.yr.at(-1)?.[0]===y)return;g.yr.push([y,...K5.map(k=>t.st[k])]);g.yr=g.yr.slice(-60)}
const snap=()=>{const t=T(),c=S.run?.count||{};return {st:{...t.st},n:S.run?.n||0,right:(c.S||0)+(c.A||0),wrong:c.F||0,...(root.VerdictWorkPlay?.tally()||{}),close:root.VerdictCircle?.close()||0,trips:t.trips||0,scar:t.scar||0,cash:Math.round(root.VerdictMarket?.net?.()??S.cash??0),stress:t.st.stress}};
const perk=()=>S.turn?.gr?.nick?.p||null,power=k=>k==='steady'&&perk()==='hard'?1:0;
const opts=(a,L)=>`<div class="qk-opts">${L.map(([l,sub],i)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}"><span><span>${esc(l)}</span>${sub?`<b>${esc(sub)}</b>`:''}</span></button>`).join('')}</div>`;
const lift=c=>{const fx=c[2];return [fx.top&&`한도 +${fx.top}`,K5.filter(k=>fx[k]>=5).map(k=>ST()[k][0]).join('·')&&K5.filter(k=>fx[k]>=5).map(k=>ST()[k][0]).join('·')+' 오름',fx.stress<=-6&&'마음이 놓여요'].filter(Boolean).join(' · ')};
/* once a month or a term, when nothing else asks. True when a scene is on the screen */
function pop(){const t=T();if(!t||S.ended||!pre()&&!root.VerdictRun.on())return false;const g=G();year();if(g.at===now())return false;
 if(!pre()){const v=vowDue(g);if(v){g.at=now();save();v();return true}}
 const q=due(g,t.st,time());if(!q||q[0]==='wall'&&!pre()&&now()-g.at<3)return false;g.at=now();g.q=q;save();show();return true}
function show(){const g=G(),q=g.q;if(!q){Mo().hub();return}
 if(q[0]==='nick'){const [,x]=CALLED[q[1]],n=nickOf(T().st,g.way),w=wayOf(g.way);g.cand=[n,w];return modal('나를 부르는 말',`${J('witness')}<p class="fi-lead">${esc(x.replace('{N}',n))}</p><p class="gr-nick">${esc(n)}</p>${opts('grNick',[['마음에 든다',PERK[w]],['다른 별명을 얻고 싶다‖goal','앞으로 다르게 살아 보려고요'],['뭐라고 부르든 상관없다‖ease','스트레스가 줄어요']])}`,NO)}
 const s=sceneOf(g,q),[n,c]=ST()[s.k];
 const tag=q[0]==='wall'?`<p class="qk-tag gr-tag" style="--c:${c}">${n} ${TIER[q[2]]}</p>`:`<p class="qk-tag gr-tag" style="--c:${c}">${q[0]==='weak'?`내가 못하는 것 · ${esc(WEAK[g.weak].n)}`:`내가 잘하는 것 · ${n}`}</p>`;
 modal(s.title,`${J(q[0]==='wall'?'order':'witness')}${tag}<p class="fi-lead">${esc(s.text)}</p>${opts('grPick',s.a.map(c=>[c[0],lift(c)]))}`,NO)}
function pick(i){const t=T(),g=G(),q=g.q;if(!q||q[0]==='nick')return;const r=take(g,q,i);if(!r)return;g.q=null;const d=Mo().change(t.st,r.fx,STEP),[n,c]=ST()[r.k];if(!pre())root.VerdictCircle?.note(r.title);save();
 const rank=q[0]==='wall'?`<div class="gr-rank" style="--c:${c}"><small>${esc(RANK[r.k][q[2]])}</small><b>${esc(RANK[r.k][q[2]+1])}</b></div>`:'';
 const moved=r.moved?`<p class="gr-lift" style="--c:${c}">${n} 한도 <s>${topNow(r.k)-r.moved}</s> <b>${topNow(r.k)}</b></p>`:'';
 modal(r.title,`${J(q[0]==='wall'||r.end==='open'?'season':'echo')}${rank}${quote(r.text)}${moved}${Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''}`,on())}
const topNow=k=>topsOf(base(),G())[k];
function nick(i){const t=T(),g=G(),q=g.q;if(q?.[0]!=='nick')return;const [n,w]=g.cand||[nickOf(t.st,g.way),wayOf(g.way)];g.q=null;g.nn++;let d={},x;
 if(i===0){g.nick={n,p:w,y:yr()};x=`돌아서서 한 번 불러 봤습니다. ‘${n}’. 나쁘지 않았습니다.`}
 else if(i===1){const o=['hard','warm','calm'].filter(v=>v!==w).sort((a,b)=>(g.way[a]||0)-(g.way[b]||0))[0];g.way[o]=(g.way[w]||0)+1;g.nick={n:nickOf(t.st,g.way),p:o,y:yr()};x=`별명을 바꾸고 싶어 평소와 다르게 행동했습니다. 해가 바뀔 무렵에는 다들 새 별명으로 불렀습니다. ‘${g.nick.n}’.`}
 else{d=Mo().change(t.st,{stress:-14},D().RATE.judgeTale);x='못 들은 척했더니 사람들은 계속 그 별명으로 나를 불렀습니다. 신경 쓰지 않으니 마음이 편했습니다.'}
 g.log.push(['nick','n'+q[1],i===2?'이름 없이':g.nick.n,'']);if(i<2)root.VerdictCircle?.note(`‘${g.nick.n}’라고 불리기 시작한 해`);save();
 modal(i===2?'나를 부르는 말':g.nick.n,`${J(i===2?'echo':'season')}${quote(x)}${i<2?`<p class="gr-lift">${PERK[g.nick.p]}</p>`:`<p class="mo-fx">${Mo().FXhtml(d)}</p>`}`,on())}
/* ---- three years */
/* three years to the month: how it stood that day is written down, however late it is told */
function vowMark(){const g=S.turn?.gr;if(!g?.vow||g.vow.r!=null||mon()-g.vow.m<VOWT)return;const r=vowNow(g.vow,snap());g.vow.r=(r.v.fin?r.v.p(snap(),g.vow.b)>=r.v.need:r.ok)?1:0}
function vowDue(g){const m=mon();if(g.vow){if(g.vow.r!=null){const ok=!!g.vow.r;return ()=>vowEnd(ok)}const r=vowNow(g.vow,snap());if(r.ok)return ()=>vowEnd(true);if(r.lost)return ()=>vowEnd(false);if(m-g.vow.m>=VOWT)return ()=>vowEnd(r.v.fin&&r.v.p(snap(),g.vow.b)>=r.v.need);return null}
 return m>=6&&m>=(g.vm??6)&&486-T().m>40?askVow:null}
function askVow(){const g=G(),L=vowsFor(root.VerdictDestiny.state().seed,g.vn,snap(),topsOf(base(),g),g.vl);g.vq=L.map(v=>v.id);save();
 modal('앞으로 3년',`${J('order')}<p class="fi-lead">${esc(PAGE[Math.min(g.vn,PAGE.length-1)])}</p>${opts('grVow',L.map(v=>[v.say,`${v.goal} · 지키면 ${ST()[v.k][0]} 한도 +2`]))}`,NO)}
function swear(i){const g=G(),id=g.vq?.[i];if(!id||g.vow)return;g.vow={id,m:mon(),b:snap()};g.vq=null;g.vn++;g.vl=id;save();modal('첫 장에 적었습니다',`${J('order')}<p class="cr-result">${esc(vow(id).say)}</p>`,on())}
function vowEnd(ok){const t=T(),g=G(),v=vow(g.vow.id),[n,c]=ST()[v.k],m=mon();let d={},up=0;if(ok){g.vd++;up=raise(g,v.k,2);d=Mo().change(t.st,{[v.k]:8,stress:-10},D().RATE.judgeTale)}else d=Mo().change(t.st,{insight:3,stress:3},D().RATE.judgeTale);
 g.vm=Math.max(m+2,g.vow.m+VOWT+1);g.vow=null;g.log.push(['vow',v.id,v.say,ok?'지켰다':'못 지켰다']);if(ok)root.VerdictCircle?.note(`수첩 첫 장: ${v.say}`);save();
 modal(ok?'수첩 첫 장':'못 지킨 다짐',`${J(ok?'season':'echo')}<p class="gr-vow ${ok?'ok':''}">${esc(v.say)}</p>${quote(ok?['다짐을 지켜서 수첩에 적어 둔 다짐에 줄을 그었습니다.','다짐을 지켰다고 아무한테도 말하지 않았는데 같이 재판하는 판사가 물었습니다. “오늘 좋은 일 있으세요?”','다짐을 지켜서 수첩에 줄을 그었습니다. 수첩을 덮었다가 그 줄을 한 번 더 보려고 다시 폈습니다.'][g.vd%3]:'다짐을 지키지 못해 줄을 긋지 못했습니다. 그 아래에 왜 못 지켰는지 한 줄 적었습니다.')}${up?`<p class="gr-lift" style="--c:${c}">${n} 한도 <b>+${up}</b></p>`:''}<p class="mo-fx">${Mo().FXhtml(d)}</p>`,on())}
/* ---- on other screens */
const chip=()=>{const g=S.turn?.gr;if(!g||pre())return '';const r=g.vow&&vowNow(g.vow,snap());if(!g.nick&&!r)return '';return `<button class="mo-who" data-action="statOpen">${g.nick?`<b>${esc(g.nick.n)}</b>`:''}${r?`<small>${esc(r.v.goal)}${r.v.need>1&&r.v.need<100&&!r.v.fin?` · ${r.p}/${r.v.need}`:''}</small>${r.v.fin?'':`<i aria-hidden="true"><u style="transform:scaleX(${(r.p/r.v.need).toFixed(3)})"></u></i>`}`:''}</button>`};
/* the five lines of a life */
function chart(){const g=G(),L=[...g.yr.filter(r=>r[0]!==yr()),[yr(),...K5.map(k=>T().st[k])]];if(L.length<3)return '';const W=320,H=104,x=i=>(i/(L.length-1)*W).toFixed(1),y=v=>(H-v/100*H).toFixed(1);
 return `<figure class="gr-line"><svg viewBox="-4 -4 ${W+8} ${H+8}" role="img" aria-label="${L[0][0]}년부터 지금까지 다섯 능력이 자란 모습">${TIER.map(v=>`<path d="M0 ${y(v)}H${W}" stroke="rgba(255,255,255,.12)"/>`).join('')}${K5.map((k,j)=>`<polyline fill="none" stroke="${ST()[k][1]}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${L.map((r,i)=>x(i)+','+y(r[j+1])).join(' ')}"/><circle cx="${W}" cy="${y(L.at(-1)[j+1])}" r="3.5" fill="${ST()[k][1]}"/>`).join('')}</svg><figcaption><span>${L[0][0]}</span><span>${L.at(-1)[0]}</span></figcaption></figure>`}
const wallAt=k=>{const v=T().st[k],n=TIER.find(x=>x>v&&TIER.indexOf(x)>=G().w[k]);return n&&n<=topNow(k)?n:0};
const rank=k=>RANK[k][Math.max(G().w[k],0)]||'',nextWall=k=>{const v=T().st[k],n=TIER.find(x=>x>v&&TIER.indexOf(x)>=G().w[k]);return n&&n<=topNow(k)?`다음 벽 ${n}까지 ${n-v}`:n?`한도가 ${topNow(k)}이에요`:'다 넘었어요'};
const weakLine=()=>{const g=G();return g.wn>=4?opened(g)?`${WEAK[g.weak].n}은 이제 옛날얘기예요.`:`${WEAK[g.weak].n}은 그대로 받아들이기로 했어요.`:g.wn?`${WEAK[g.weak].n}이 아직 어려워요.`:''};
function self(){const g=G();return {chart:chart(),nick:g.nick?.n||'',perk:g.nick?PERK[g.nick.p]:'',vow:g.vow?(r=>`${r.v.say} · ${r.v.goal}`)(vowNow(g.vow,snap())):'',weak:weakLine(),gift:g.gift,low:g.weak,rank,wall:wallAt,next:nextWall,kept:g.vd,log:g.log}}
/* for the last look back: who came in, who goes out */
function grown(){const g=S.turn?.gr;if(!g?.yr.length)return '';const a=g.yr[0],s=T().st;return `<h4>그때의 나, 지금의 나</h4>${chart()}<div class="gr-then">${K5.map((k,i)=>`<div style="--c:${ST()[k][1]}"><small>${ST()[k][0]}</small><span>${a[i+1]}</span><b>${s[k]}</b></div>`).join('')}</div>${g.nick||g.wn>=4?`<p class="small">${[g.nick&&`사람들은 ‘${esc(g.nick.n)}’라고 불렀어요.`,g.wn>=4&&esc(weakLine()),g.vd&&`수첩 첫 장에 지킨 다짐이 ${g.vd}개 있어요.`,...(root.VerdictCrisis?.lines()||[]).map(x=>esc(x)+'.')].filter(Boolean).join(' ')}</p>`:''}`}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+(el?.dataset.i??0),f={grPick:()=>pick(i),grNick:()=>nick(i),grVow:()=>swear(i),grShow:show}[a];if(f&&T()&&!S.ended){e.preventDefault();f();return}return before(e)};
/* the weak thing has its two days at school whatever else is going on */
const weakDue=()=>{if(!pre())return false;const g=G();return g.wn<2&&pre().t>=WAT[g.wn]};
root.VerdictGrowth={vowMark,...api,weakDue,pop,show,state:()=>S.turn?.gr||null,ensure:G,perk,power,chip,self,grown,lift:(k,n)=>raise(G(),k,n),topsNow:t=>topsOf(t.top,t.gr),title:()=>'성장'};
})(typeof window!=='undefined'?window:globalThis);
