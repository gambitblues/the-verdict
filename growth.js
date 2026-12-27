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
const K5=['insight','law','heart','body','fame'],TIER=[30,45,60,80],MAXUP=10;
const RANK={insight:['보이는 만큼 본다','얼굴을 본다','손을 본다','안 한 말을 듣는다','거짓말이 들린다'],
 law:['조문을 찾는다','조문이 떠오른다','빈틈이 보인다','한 줄로 쓴다','법이 못 본 데를 안다'],
 heart:['미안해한다','옆에 앉는다','끝까지 듣는다','같이 버틴다','말없이도 안다'],
 body:['숨이 찬다','계단을 오른다','밤을 버틴다','첫차를 탄다','먼저 도착한다'],
 fame:['아무도 모른다','복도에서 인사받는다','이름을 묻는다','이름으로 찾아온다','이름이 먼저 도착한다']};
const tierOf=v=>TIER.filter(x=>v>=x).length;
/* [title, text, three ways]: 30 is a first time, 80 the same place again */
const WALL={
 insight:[
  ['웃는데 이상한 얼굴','친구가 괜찮다고 웃습니다. 다들 웃고 넘어갔습니다. 나는 친구가 단추를 하나 잘못 채운 걸 봤습니다. 늘 거울을 두 번 보는 친구입니다.',
   ['정말 괜찮으냐고 묻는다','“응.” 한 번 더 물었습니다. 두 번째 대답이 나오는 데 한참 걸렸습니다. 어젯밤에 집에 일이 있었답니다.',{top:3,insight:4},'hard'],
   ['단추를 다시 채워 준다','아무 말도 안 했는데 친구가 울었습니다. 나도 놀랐습니다. 단추 하나 봤을 뿐인데요.',{heart:12,top:1},'warm'],
   ['혼자 알고만 있는다','며칠 뒤 다른 사람한테 들었습니다. 봤는데 말하지 않은 게 목에 걸렸습니다. 다음에는 어떻게 할지 생각했습니다.',{insight:8,stress:-4},'calm']],
  ['떨지 않는 손','돈을 떼였다는 사람이 눈물을 닦습니다. 얼굴은 우는데 손이 가만히 있습니다. 예전 같으면 얼굴만 봤을 겁니다.',
   ['날짜를 거꾸로 물어본다','앞으로 말할 때는 술술 나오던 얘기가 거꾸로는 안 나왔습니다. 외운 이야기였습니다.',{top:3,insight:4},'hard'],
   ['그래도 물을 한 잔 준다','컵을 받는 손이 그제야 떨렸습니다. 돈 얘기는 거짓이었고, 겁이 난 건 진짜였습니다.',{heart:12,top:1},'warm'],
   ['수첩에 손만 그려 둔다','그날부터 사람마다 손을 그렸습니다. 수첩이 두 권이 되자 얼굴보다 손이 먼저 보였습니다.',{insight:9,stress:-4},'calm']],
  ['대답과 대답 사이','묻고 나서 대답이 나올 때까지 2초. 다들 대답을 적는 동안 나는 그 2초를 적습니다. 오늘은 한 질문에서만 5초가 걸렸습니다.',
   ['그 질문을 다시 한다','이번에는 9초였습니다. 그리고 다른 대답이 나왔습니다. 방 안에서 펜 소리가 멈췄습니다.',{top:3,insight:4},'hard'],
   ['기다려 준다','아무도 말하지 않는 방에서 1분을 기다렸습니다. 그 사람이 먼저 말했습니다. “사실은요.”',{heart:12,top:1},'warm'],
   ['표시만 해 두고 넘어간다','저녁에 표시한 데만 모아 읽었습니다. 다섯 군데가 전부 같은 사람 이야기 앞에서 멈춰 있었습니다.',{insight:9,stress:-6},'calm']],
  ['단추 하나','젊은 사람이 웃으며 괜찮다고 합니다. 단추를 하나 잘못 채웠습니다. 스무 살 무렵 본 얼굴이 떠오릅니다. 그때는 단추만 봤습니다. 지금은 왜 그런지까지 보입니다.',
   ['“어젯밤에 못 잤지요”라고 말한다','“어떻게 아세요?” 설명하려다 그만뒀습니다. 보는 데 평생이 걸린 걸 1분에 설명할 수는 없었습니다.',{top:3,insight:5},'hard'],
   ['아무 말 없이 앉을 자리를 내준다','그 사람이 앉자마자 다 말했습니다. 묻지도 않았는데요. 이제는 묻지 않는 법도 압니다.',{heart:14,top:1},'warm'],
   ['옆 사람에게 보게 한다','“저 사람 단추 봤어?” 후배가 한참 보더니 일어나서 그쪽으로 갔습니다. 이제 이 방에는 보는 사람이 둘입니다.',{fame:8,stress:-10,top:1},'calm']]],
 law:[
  ['펴지 않은 법전','옆 사람이 조문을 찾느라 책장을 넘깁니다. 나는 책을 펴기도 전에 말해 버렸습니다. 다들 봅니다. 나도 놀랐습니다. 외운 적이 없는데요.',
   ['맞는지 찾아본다','한 글자가 달랐습니다. ‘또는’과 ‘및’. 그 한 글자로 결론이 반대가 됩니다. 이제 그 조문은 평생 안 틀릴 겁니다.',{top:3,law:4},'hard'],
   ['찾는 법을 옆에서 알려 준다','셋이 한 권에 머리를 모았습니다. 남한테 말하니 내가 뭘 모르는지 알겠습니다.',{heart:8,law:5,top:1},'warm'],
   ['우연인 척한다','혼자 있을 때 다시 해 봤습니다. 다섯 개 중에 네 개가 떠올랐습니다. 아무도 없어서 혼자 주먹을 쥐었습니다.',{law:8,stress:-6},'calm']],
  ['계약서의 빈칸','열두 장짜리 계약서입니다. 다들 적힌 걸 읽는데 나는 안 적힌 게 보입니다. 불이 나면 누가 내는지가 없습니다.',
   ['그 자리에서 짚는다','상대편 얼굴이 굳었습니다. 빠뜨린 게 아니라 뺀 거였습니다.',{top:3,law:4},'hard'],
   ['양쪽에 다 알려 준다','둘 다 몰랐답니다. 한 줄을 넣는 데 10분이 걸렸습니다. 그해 겨울 정말로 불이 났고, 아무도 싸우지 않았습니다.',{heart:9,law:4,top:1},'warm'],
   ['빈칸 목록을 만든다','집에 와서 다른 계약서 스무 장을 폈습니다. 스무 장 모두 어딘가 비어 있었습니다. 새벽에야 잤습니다.',{law:9,stress:2},'calm']],
  ['지운 문장','다 쓴 글이 여덟 장입니다. 지우기 시작했습니다. 네 장, 두 장, 한 장. 지울수록 하고 싶던 말이 또렷해집니다.',
   ['한 줄만 남긴다','‘믿고 맡긴 돈을 썼다.’ 읽은 사람마다 고개를 끄덕였습니다. 여덟 장일 때는 다들 다른 데를 물었습니다.',{top:3,law:4},'hard'],
   ['당사자가 읽을 수 있는지 본다','엄마에게 읽어 드렸습니다. 두 번 되물으신 데를 고쳤습니다. 세 번째에는 되묻지 않으셨습니다.',{heart:10,law:4,top:1},'warm'],
   ['지운 일곱 장을 모아 둔다','버리기 아까워서가 아닙니다. 무엇을 뺐는지 잊지 않으려고요. 서랍 하나가 그걸로 찼습니다.',{law:9,stress:-5},'calm']],
  ['‘또는’과 ‘및’','젊은 사람이 법전도 안 펴고 조문을 말합니다. 맞습니다. 한 글자만 빼고요. 오래전 내가 틀린 바로 그 글자입니다.',
   ['왜 그 글자인지 말해 준다','그 글자 때문에 집을 잃은 사람 얘기를 해 줬습니다. 조문을 외우는 것과 아는 것은 거기서 갈립니다.',{top:3,law:5},'hard'],
   ['내가 틀렸던 얘기를 한다','“선배님도요?” 표정이 풀렸습니다. 틀린 얘기는 맞은 얘기보다 오래 남습니다.',{heart:12,fame:4,top:1},'warm'],
   ['법을 고쳐 달라고 편지를 쓴다','헷갈리는 글자는 읽는 사람 잘못이 아닙니다. 3년 뒤 그 조문에서 글자 하나가 바뀌었습니다. 아무도 모릅니다. 나는 압니다.',{law:9,stress:-8,top:1},'calm']]],
 heart:[
  ['계단에 앉은 사람','계단에서 누가 울고 있습니다. 지금까지는 돌아서 갔습니다. 무슨 말을 해야 할지 몰라서요. 오늘은 발이 안 떨어집니다.',
   ['무슨 일이냐고 묻는다','“그냥요.” 그냥이 아니었습니다. 한 시간이 지나고서야 알았습니다. 묻는 것보다 안 가는 게 어려웠습니다.',{top:3,heart:4},'hard'],
   ['두 칸 아래에 앉는다','말은 한마디도 안 했습니다. 그 사람이 일어나면서 휴지를 반으로 찢어 줬습니다. 나는 울지도 않았는데요.',{heart:9,top:1},'warm'],
   ['계단 불을 켜 두고 간다','이튿날 불 스위치에 쪽지가 붙어 있었습니다. ‘어제 불 켜 주신 분.’ 그 뒤는 비어 있었습니다.',{heart:7,stress:-6},'calm']],
  ['끊지 않은 전화','늦은 밤 전화가 왔습니다. 같은 얘기가 세 바퀴째입니다. 예전 같으면 해결책을 말했을 겁니다.',
   ['세 바퀴째에 다른 말을 찾아낸다','첫 바퀴에 없던 이름이 하나 나왔습니다. 하고 싶던 얘기는 그거였습니다.',{top:3,insight:7},'hard'],
   ['끝날 때까지 듣는다','새벽 네 시에 그 사람이 말했습니다. “나 이제 졸려.” 석 달 만에 처음이랍니다.',{heart:10,stress:3,top:1},'warm'],
   ['내일 만나자고 한다','“내일도 들어 줘?” “내일도.” 전화기 너머 숨소리가 길어졌습니다. 둘 다 잤습니다.',{heart:6,stress:-9},'calm']],
  ['편들지 않는 일','싸운 두 사람이 각자 나에게 옵니다. 둘 다 묻습니다. “너는 누구 편이야?” 쉬운 대답은 두 개뿐입니다.',
   ['둘을 한자리에 앉힌다','나갈 수 없게 문 앞에 앉았습니다. 두 시간 뒤에 한 사람이 웃었습니다. 왜 싸웠는지 둘 다 다르게 기억하고 있었습니다.',{top:3,heart:4,stress:4},'hard'],
   ['둘 다 밥을 먹인다','따로따로 두 번 먹었습니다. 배가 터질 것 같았습니다. 둘이 똑같은 반찬을 남겼습니다. 그 얘기를 해 줬더니 화해했습니다.',{heart:11,body:-2,top:1},'warm'],
   ['모르겠다고 한다','둘 다 화를 냈습니다. 한 달 뒤 둘 다 고맙다고 했습니다. 그때 편을 들었으면 하나를 잃었을 거랍니다.',{heart:6,insight:6,stress:-4},'calm']],
  ['계단에 앉는 법','계단에서 누가 울고 있습니다. 옆에 젊은 사람이 어쩔 줄 몰라 서 있습니다. 내 얼굴입니다. 오래전의.',
   ['두 칸 아래를 가리킨다','젊은 사람이 거기 앉았습니다. 말은 안 했습니다. 나는 불을 켜 두고 내려왔습니다.',{top:3,heart:5},'hard'],
   ['셋이 나란히 앉는다','휴지가 세 조각이 됐습니다. 이번에는 나도 조금 울었습니다. 이유는 셋 다 달랐습니다.',{heart:14,stress:-8,top:1},'warm'],
   ['못 본 척 지나가 준다','젊은 사람이 혼자 해냈습니다. 나중에 자랑하러 왔습니다. 처음 듣는 척했습니다.',{fame:5,stress:-12,top:1},'calm']]],
 body:[
  ['3층의 숨','3층까지 뛰어 올라갔는데 말이 나옵니다. 어제까지는 숨부터 골라야 했습니다. 몸이 먼저 달라졌습니다.',
   ['4층까지 가 본다','4층에서는 말이 안 나왔습니다. 그래도 하나 올랐습니다. 내일은 5층입니다.',{top:3,body:4},'hard'],
   ['내려가서 같이 올라온다','뒤처진 사람 가방을 들었습니다. 가방 두 개로 3층. 숨은 찼고 말은 나왔습니다.',{heart:8,body:4,top:1},'warm'],
   ['창문을 열고 바람을 쐰다','땀이 식는 게 좋았습니다. 숨이 차는 게 늘 나쁜 일은 아니었습니다.',{stress:-14,body:4},'calm']],
  ['새벽 네 시의 정신','다들 엎드려 있습니다. 나만 글씨가 똑바로 보입니다. 버티는 데도 실력이 있었습니다.',
   ['남은 걸 마저 끝낸다','해가 뜰 때 마침표를 찍었습니다. 양치를 하는데 거울 속 얼굴이 생각보다 멀쩡했습니다.',{top:3,law:7,stress:4},'hard'],
   ['담요를 덮어 준다','하나씩 덮어 주고 나니 담요가 모자랐습니다. 외투를 벗었습니다. 이튿날 외투에서 침 자국이 나왔습니다.',{heart:11,top:1},'warm'],
   ['여기서 잔다','더 할 수 있을 때 그만두는 것도 체력입니다. 아침에 두 배로 빨랐습니다.',{stress:-13,body:4},'calm']],
  ['첫차','첫차에 서 있는 사람들 얼굴이 이제 다 익숙합니다. 청소하는 분, 빵 굽는 분, 나. 자리가 비어도 아무도 뛰지 않습니다.',
   ['한 정거장 먼저 내려 뛴다','도착하니 문이 아직 잠겨 있었습니다. 경비원이 열쇠를 돌리며 말했습니다. “이제 여는 시간을 당겨야겠네.”',{top:3,body:5},'hard'],
   ['빵 굽는 분께 인사한다','이튿날부터 따뜻한 빵이 하나씩 생겼습니다. 돈을 안 받으셔서 우산을 하나 사 드렸습니다.',{heart:11,stress:-4,top:1},'warm'],
   ['창가에 기대 해를 본다','다리 위에서 해가 뜹니다. 하루에 2분. 그 2분으로 하루가 버텨졌습니다.',{stress:-15,insight:4},'calm']],
  ['다시 3층','3층까지 걸어 올라갑니다. 뛰지는 않습니다. 옆에서 젊은 사람이 숨을 고르며 말합니다. “어떻게, 하나도, 안 힘드세요?”',
   ['4층까지 가 보자고 한다','4층에서 그 사람이 말을 못 했습니다. 하나 올랐다고 했습니다. 내일은 5층이라고요.',{top:3,body:5},'hard'],
   ['가방을 들어 준다','“제가 들어야죠!” 가방이 가벼웠습니다. 예전에는 내 가방도 무거웠습니다.',{heart:13,top:1},'warm'],
   ['사실은 힘들다고 한다','둘이 계단에 앉아 웃었습니다. 무릎에서 소리가 났습니다. 들킨 김에 쉬었습니다.',{stress:-18,heart:5,top:1},'calm']]],
 fame:[
  ['뒤에서 부르는 이름','복도에서 누가 이름을 부릅니다. 모르는 얼굴입니다. “글 잘 읽었어요.” 누가 읽을 줄은 몰랐습니다.',
   ['어디가 별로였는지 묻는다','“세 번째 줄이요. 어려운 척하셨던데요.” 맞았습니다. 그날 세 번째 줄을 버렸습니다.',{top:3,law:6},'hard'],
   ['그분 얘기를 듣는다','내 글 얘기는 1분, 그분 얘기는 한 시간이었습니다. 읽은 사람이 있다는 건 할 말이 있는 사람이 있다는 거였습니다.',{heart:11,top:1},'warm'],
   ['고맙다고만 한다','돌아서서 귀가 뜨거웠습니다. 그날은 모든 신호등이 초록불이었습니다.',{stress:-13,fame:5},'calm']],
  ['명함을 안 줘도 되는 날','회의에 늦게 들어갔는데 누가 의자를 빼 줍니다. 명함을 꺼내려니 “압니다” 합니다.',
   ['할 말을 한다','다들 받아 적었습니다. 작년에 똑같은 말을 했을 때는 아무도 적지 않았습니다. 조금 씁쓸했습니다.',{top:3,insight:6},'hard'],
   ['명함 없는 사람을 소개한다','맨 끝에 앉은 사람이었습니다. 알고 보니 그 사람이 제일 잘 알았습니다. 다음 회의에는 그 사람이 의자를 받았습니다.',{heart:11,fame:4,top:1},'warm'],
   ['끝자리에 앉는다','끝자리에서는 다들 어디를 보는지 보입니다. 대부분 시계를 보고 있었습니다.',{insight:8,stress:-7},'calm']],
  ['이름을 대고 찾아온 사람','먼 데서 버스를 세 번 갈아타고 온 사람입니다. “여기 오면 된다고 들었어요.” 누구한테 들었냐고 하니 모르는 이름입니다.',
   ['할 수 있는 것과 없는 것을 말한다','세 개는 안 되고 하나는 됩니다. 그 하나를 끝까지 했습니다. 그 사람은 버스를 세 번 갈아타고 돌아갔습니다. 웃으면서요.',{top:3,law:6},'hard'],
   ['점심부터 같이 먹는다','국밥 두 그릇을 먹고 나서야 가방에서 종이를 꺼냈습니다. 배가 고프면 말도 안 나온답니다.',{heart:13,top:1},'warm'],
   ['맞는 곳을 찾아 준다','전화를 여섯 통 했습니다. 일곱 번째에서 됐습니다. 이름이 있으면 전화를 끝까지 들어 준다는 걸 그날 알았습니다.',{insight:6,fame:5,stress:-3},'calm']],
  ['세 번째 줄','젊은 사람이 글을 봐 달라고 합니다. 세 번째 줄이 어렵습니다. 어려운 척하는 줄입니다. 내가 버린 줄과 똑같습니다.',
   ['세 번째 줄에 줄을 긋는다','얼굴이 빨개졌습니다. 나도 그랬습니다. 다음 글은 세 번째 줄부터 좋았습니다.',{top:3,fame:5},'hard'],
   ['누구한테 하고 싶은 말인지 묻는다','“엄마요.” 그럼 엄마한테 쓰라고 했습니다. 그 글이 신문에 났습니다. 내 이름은 어디에도 없었습니다. 그게 좋았습니다.',{heart:13,top:1},'warm'],
   ['내 옛날 글을 보여 준다','둘이 배를 잡고 웃었습니다. 나도 이제야 웃을 수 있는 글이었습니다.',{stress:-17,heart:4,top:1},'calm']]]};
/* the one thing. Four scenes: school · before the robe · on the bench · years later (two endings). way: hard faces it (2) · warm asks for a hand (1) · calm hides it (0) */
const WEAK={
 insight:{n:'사람을 못 알아보는 일',s:[
  ['나만 몰랐던 일','하늘이가 한 달 동안 밥을 굶고 있었답니다. 방값 때문에요. 다들 알고 있었습니다. 같은 방을 쓰는 나만 몰랐습니다.',
   ['왜 몰랐는지 하루를 되짚는다','하늘이가 “먹었어” 한 게 스물두 번이었습니다. 스물두 번 다 믿었습니다. 수첩에 적었습니다. ‘두 번 묻기.’',{insight:9,stress:5},'hard'],
   ['재하에게 어떻게 알았냐고 묻는다','“허리띠 구멍이 하나 늘었잖아.” 허리띠를 보는 사람이 있다는 걸 처음 알았습니다. 그 뒤로 재하 옆에 앉아 배웠습니다.',{insight:6,heart:5},'warm'],
   ['라면을 사다 놓는다','하늘이가 고맙다고 했습니다. 몰랐다는 말은 못 했습니다. 하늘이도 아는 것 같았습니다.',{heart:4,stress:4},'calm']],
  ['새 책 값을 준 헌책','중고로 산 책 열 권이 첫 장만 멀쩡합니다. 판 사람은 눈물까지 글썽였습니다. “합격하세요.” 그 말에 만 원을 더 줬습니다.',
   ['그 사람을 찾아간다','똑같은 눈물을 다음 사람에게 흘리고 있었습니다. 옆에서 끝까지 봤습니다. 눈물이 나오기 전에 침을 한 번 삼킵니다. 그걸 봤습니다.',{insight:10,stress:4},'hard'],
   ['다음에는 같이 가 달라고 한다','재하가 책장을 뒤집어 털었습니다. 다섯 초 만에 가려냈습니다. 못하는 건 잘하는 사람과 하면 됩니다.',{insight:5,heart:5},'warm'],
   ['아무에게도 말하지 않는다','책은 책장 뒤에 꽂았습니다. 등이 안 보이게요. 만 원보다 믿은 게 아까웠습니다.',{stress:7,law:3},'calm']],
  ['믿은 증인','그 증인을 믿었습니다. 목소리가 떨렸고 날짜가 정확했습니다. 석 달 뒤 다른 재판에서 전부 지어낸 말로 드러났습니다. 배석들은 처음부터 이상했다고 합니다.',
   ['왜 그때 말 안 했느냐고 묻는다','“너무 믿고 계셔서요.” 그날부터 배석들에게 먼저 말하게 했습니다. 내 생각은 맨 나중에 말합니다.',{insight:10,law:3,stress:6},'hard'],
   ['배석에게 옆에서 봐 달라고 한다','신문이 끝나면 쪽지가 옵니다. ‘아까 세 번째 대답 때 시계 봄.’ 눈이 셋이 됐습니다.',{insight:6,heart:6},'warm'],
   ['판결문을 다시 읽지 않는다','파일을 닫았습니다. 그 뒤로 우는 증인이 나오면 서류만 봤습니다. 서류는 울지 않으니까요.',{stress:9,law:4},'calm']],
  ['두 번 묻기',['젊은 사람이 묻습니다. “어떻게 그렇게 사람을 잘 보세요?” 웃음이 나왔습니다. 제일 못하던 일입니다. 낡은 수첩 첫 장에 아직 적혀 있습니다. ‘두 번 묻기.’','또 속았습니다. 이번에는 세탁소 주인이었습니다. 평생 이렇습니다. 집에 오는 길에 하늘이에게 전화했더니 한참 웃습니다. “너는 그래서 좋아. 의심을 못 하잖아.”']]]},
 law:{n:'외워지지 않는 법',s:[
  ['열 번 읽은 한 쪽','다들 한 번 읽고 넘기는 쪽을 열 번 읽었습니다. 덮으면 하얗습니다. 옆자리 재하는 벌써 다음 장입니다.',
   ['열한 번째 읽는다','스무 번째에 첫 줄이 남았습니다. 한 줄에 스무 번. 계산해 보니 졸업까지 됩니다. 간신히요.',{law:9,stress:6},'hard'],
   ['재하에게 말로 설명해 달라고 한다','재하가 떡볶이 그릇으로 설명했습니다. 채권은 떡, 물권은 그릇. 그제야 남았습니다.',{law:6,heart:4},'warm'],
   ['이해한 척 넘긴다','고개를 끄덕였습니다. 끄덕인 데마다 시험에 나왔습니다.',{stress:6,fame:3},'calm']],
  ['백지','시험지를 받았는데 머릿속이 하얗습니다. 분명히 스무 번 읽은 데입니다. 옆에서는 펜 소리가 비처럼 납니다.',
   ['아는 이야기로 바꿔 쓴다','조문 대신 아빠 택시 이야기로 풀었습니다. 채점한 교수가 물었습니다. “이거 어디서 배웠나?” 배운 게 아니라 겪은 거였습니다.',{law:9,insight:4,stress:3},'hard'],
   ['끝나고 답을 맞춰 달라고 한다','셋이 새벽까지 맞췄습니다. 틀린 데를 말로 다시 하니 남았습니다. 나는 귀로 외우는 사람이었습니다.',{law:7,heart:4},'warm'],
   ['이름만 쓰고 나온다','한강까지 걸었습니다. 이름은 아주 또박또박 썼습니다.',{stress:-3,body:3},'calm']],
  ['빨간 줄','막내 배석이 내 초안을 들고 서 있습니다. 조문 번호가 틀렸답니다. 두 군데나요. 배석 귀가 나보다 더 빨갛습니다.',
   ['배석 앞에서 고친다','“또 있나?” 하나 더 있었습니다. 그날부터 초안 맨 위에 적습니다. ‘틀린 데를 찾아 주십시오.’',{law:10,heart:3,stress:4},'hard'],
   ['배석에게 배우겠다고 한다','점심마다 조문 하나를 이야기로 들려 달랬습니다. 배석이 말했습니다. “저도 말하다 보니 이제 알겠어요.”',{law:7,heart:5},'warm'],
   ['고맙다고 하고 문을 닫는다','문을 닫고 법전을 폈습니다. 아는 조문이었습니다. 아는데 틀린 게 더 아팠습니다.',{law:5,stress:7},'calm']],
  ['귀로 외운 법',['로스쿨에서 강의를 부탁합니다. 제목은 ‘법을 쉽게 말하는 법’. 떡과 그릇 이야기를 했더니 맨 뒤에서 누가 웁니다. 열 번 읽어도 안 외워지는 학생이었습니다.','여전히 조문 번호를 틀립니다. 같이 일하는 사람들이 돌아가며 찾아 줍니다. 이제는 놀이가 됐습니다. 못 찾은 사람이 커피를 삽니다.']]]},
 heart:{n:'위로를 못 하는 일',s:[
  ['장례식장에서 한 말','재하 할머니 장례식입니다. 뭐라도 말해야 할 것 같아서 말했습니다. “시험 범위 나왔어.” 재하가 나를 봤습니다. 하늘이가 내 발을 밟았습니다.',
   ['이튿날 다시 찾아간다','“할 말을 몰라서 그랬어.” 재하가 웃었습니다. “알아. 네가 제일 늦게까지 있었잖아.” 그건 나도 몰랐습니다.',{heart:9,stress:3},'hard'],
   ['하늘이에게 뭐라고 하는지 묻는다','“아무 말도 안 해. 그냥 육개장을 같이 먹어.” 그건 할 수 있을 것 같았습니다.',{heart:7,insight:3},'warm'],
   ['필기를 정리해 책상에 둔다','장마다 제목을 크게 썼습니다. 재하는 고맙다는 말을 안 했습니다. 그 필기를 졸업할 때까지 갖고 있었습니다.',{law:6,heart:2},'calm']],
  ['읽고 답하지 못한 문자','‘나 요즘 좀 힘들어.’ 문자를 세 시간째 보고 있습니다. 쓰고 지운 답장이 열한 개입니다.',
   ['모르겠다고 쓴다','‘뭐라고 해야 할지 모르겠어. 근데 읽었어. 세 시간째 읽고 있어.’ 바로 답이 왔습니다. ‘그거면 됐어.’',{heart:10,stress:-3},'hard'],
   ['엄마에게 묻는다','“밥은 먹었냐고 해.” 그 말이 왜 늘 같은지 알았습니다. 밥 먹었냐고 썼습니다. 안 먹었답니다. 같이 먹었습니다.',{heart:7,stress:-4},'warm'],
   ['웃는 그림을 보낸다','‘ㅋㅋ’가 왔습니다. 웃는 게 아니라는 건 나도 알았습니다.',{stress:6,insight:3},'calm']],
  ['법대 위의 침묵','선고를 마쳤는데 유족이 일어나지 못합니다. 법정이 나를 봅니다. 무슨 말이든 해야 하는데 입에서 나온 건 이겁니다. “다음 사건 진행하겠습니다.”',
   ['그날 저녁 편지를 쓴다','보낼 수 없는 편지였습니다. 판사는 그러면 안 되니까요. 대신 다음 선고부터 마지막에 10초를 비웠습니다. 아무 말도 안 하는 10초입니다.',{heart:10,stress:5},'hard'],
   ['법정 경위에게 배운다','30년 된 경위가 말했습니다. “저는 문을 천천히 닫습니다.” 다음부터 서류를 천천히 덮었습니다.',{heart:7,insight:4},'warm'],
   ['규정대로 했다고 생각한다','틀린 건 없었습니다. 그 문장을 집에 올 때까지 다섯 번 되뇌었습니다.',{law:4,stress:8},'calm']],
  ['10초',['어려운 말을 하고 나면 10초를 비웁니다. 이제는 주변 사람들도 그렇게 합니다. 누가 시작했는지 아무도 모릅니다. 오늘은 그 10초에 맞은편 할머니가 고개를 숙였습니다. 나도 숙였습니다.','결국 말로 하는 위로는 못 배웠습니다. 대신 재하 할머니 장례식 때처럼 늘 끝까지 앉아 있습니다. 하늘이가 말합니다. “네가 있으면 다들 늦게까지 있어도 되는 줄 알아.”']]]},
 body:{n:'먼저 지치는 몸',s:[
  ['맨 뒤에서 걷는 사람','학교에서 단체로 산에 갔습니다. 다들 벌써 정상입니다. 나는 아직 약수터입니다. 위에서 이름을 부르는 소리가 납니다.',
   ['끝까지 올라간다','정상에 아무도 없었습니다. 다들 내려간 뒤였습니다. 해가 지는 걸 혼자 봤습니다. 제일 좋은 자리였습니다.',{body:10,stress:4},'hard'],
   ['같이 가자고 소리친다','하늘이가 도로 내려왔습니다. “나도 힘들어. 네가 불러서 살았다.” 둘이 약수터에서 도시락을 먹었습니다.',{body:5,heart:6},'warm'],
   ['발목이 아프다고 한다','아프지 않았습니다. 다들 걱정해 줘서 내려오는 내내 다리를 절었습니다. 절다 보니 정말 아팠습니다.',{stress:5,insight:2},'calm']],
  ['코피','사흘째 새벽입니다. 답안지에 빨간 점이 떨어졌습니다. 고개를 드니 천장이 돕니다. 옆방은 아직 불이 켜져 있습니다.',
   ['하루를 여섯 칸으로 다시 짠다','남들 열 시간 할 때 여섯 시간만 하기로 했습니다. 대신 여섯 시간은 전화기를 껐습니다. 진도는 오히려 앞섰습니다.',{body:8,law:5},'hard'],
   ['재하와 아침마다 뛴다','첫날은 전봇대 네 개. 재하가 다섯 개째에서 기다렸습니다. 한 달 뒤에는 내가 기다렸습니다. 한 번이요.',{body:8,heart:3},'warm'],
   ['휴지로 막고 계속한다','답안지에 말라붙은 점이 남았습니다. 나중에 보니 그 장이 제일 틀렸습니다.',{law:5,stress:8},'calm']],
  ['현장검증의 언덕','언덕 위 외딴집까지 현장검증을 갑니다. 반쯤 올라가니 눈앞이 하얘집니다. 검사, 변호사, 피고인까지 다 나를 봅니다.',
   ['5분만 쉬자고 말한다','다들 기다렸다는 듯 주저앉았습니다. 앉은 자리에서 보니 창문이 안 보였습니다. 봤다던 증인이 서 있던 자리였습니다.',{body:7,insight:7,stress:2},'hard'],
   ['피고인이 내민 손을 잡는다','“제가 여기 40년 살아서요. 이쪽이 덜 가팔라요.” 기록에는 없는 길이었습니다. 그 길로는 12분이 걸렸습니다.',{heart:7,insight:4},'warm'],
   ['이를 악물고 올라간다','올라가서 아무것도 못 봤습니다. 숨만 쉬었습니다. 이튿날 혼자 다시 갔습니다.',{body:4,stress:8},'calm']],
  ['제일 좋은 자리',['산악회에서 맨 뒤를 맡았습니다. 제일 늦는 사람과 걷는 자리입니다. 정상에 닿으니 다들 내려간 뒤였습니다. 해가 집니다. 옆 사람이 말합니다. “여기가 제일 좋은 자리네요.”','몸은 끝까지 남들만큼은 안 됐습니다. 대신 언제 쉬어야 하는지는 누구보다 잘 압니다. 같이 일하는 사람들이 내가 물을 마시면 다 같이 마십니다.']]]},
 fame:{n:'사람들 앞에 서는 일',s:[
  ['떨리는 종이','발표 차례입니다. 종이가 떨려서 글씨가 안 보입니다. 맨 앞자리 학생이 종이 떨리는 소리를 듣고 있습니다.',
   ['떨린다고 말하고 시작한다','“지금 많이 떨립니다.” 다들 웃었고 종이가 멈췄습니다. 뒤로 갈수록 목소리가 커졌습니다.',{fame:9,stress:3},'hard'],
   ['하늘이를 보고 말한다','하늘이가 맨 뒤에서 고개를 끄덕였습니다. 백 명 앞이 아니라 한 명 앞이었습니다.',{fame:7,heart:4},'warm'],
   ['종이에 얼굴을 묻고 읽는다','끝까지 읽었습니다. 한 번도 고개를 안 들어서 끝난 줄도 몰랐습니다. 박수 소리에 놀랐습니다.',{law:4,stress:4},'calm']],
  ['마이크 앞 3초','모의 변론입니다. 마이크가 삐 하고 울립니다. 3초가 지나고 10초가 지났습니다. 준비한 첫 문장이 없어졌습니다.',
   ['두 번째 문장부터 한다','첫 문장이 없어도 됐습니다. 심사위원이 적었습니다. ‘시작이 좋음.’',{fame:8,law:4},'hard'],
   ['옆 사람이 첫 문장을 말해 준다','짝이 작게 읽어 줬습니다. 그다음은 내 목소리였습니다. 끝나고 짝에게 밥을 샀습니다.',{fame:6,heart:5},'warm'],
   ['인사만 하고 앉는다','아무도 놀리지 않았습니다. 그게 더 힘들었습니다.',{stress:8,insight:3},'calm']],
  ['카메라가 들어온 날','큰 사건 선고에 카메라가 들어왔습니다. 빨간 불이 켜지자 손이 옛날처럼 떨립니다. 온 나라가 이 종이 떨리는 소리를 듣게 생겼습니다.',
   ['종이를 내려놓고 말한다','외운 데까지만 했습니다. 피고인을 보고 했습니다. 이튿날 신문에 났습니다. ‘판사는 카메라를 한 번도 보지 않았다.’',{fame:9,heart:4,stress:4},'hard'],
   ['배석에게 한쪽을 잡아 달라고 한다','종이 한 장을 둘이 잡았습니다. 화면에는 손이 두 개 나왔습니다. 사람들은 그 장면을 제일 오래 얘기했습니다.',{fame:6,heart:6},'warm'],
   ['아주 빨리 읽는다','4분짜리를 2분에 읽었습니다. 방청석에서 누가 물었습니다. “유죄야, 무죄야?”',{stress:8,law:2},'calm']],
  ['떨리는 목소리',['졸업식 축사를 부탁받았습니다. 천 명입니다. 마이크 앞에서 말했습니다. “지금 많이 떨립니다.” 천 명이 웃었습니다. 스무 해 넘게 같은 말로 시작했고, 이제 떨리지 않습니다. 그래도 그 말로 시작합니다.','끝내 사람들 앞은 무섭습니다. 축사는 늘 거절합니다. 대신 편지를 씁니다. 학교 벽에 그 편지가 붙어 있답니다. 가 보지는 못했습니다.']]]}};
/* the last of the four: three ways to keep it, whichever way it went */
const LAST={open:[['이 얘기를 처음부터 해 준다','제일 못하던 일로 시작하는 얘기는 다들 끝까지 들었습니다. 다 듣고 누가 말했습니다. “저도 되겠네요.”',{fame:9,top:10},'hard'],['그때 옆에 있던 사람에게 전화한다','“기억나?” “그걸 어떻게 잊어.” 혼자 한 일이 아니었습니다. 전화기 두 대가 같이 뜨거워졌습니다.',{heart:12,top:10},'warm'],['혼자 웃고 만다','아무도 모르는 승리가 제일 달았습니다. 창문에 비친 얼굴이 조금 어려 보였습니다.',{stress:-20,top:10},'calm']],
 keep:[['그래도 하나만 더 해 본다','잘되지는 않았습니다. 어제보다 하나 나았습니다. 이 나이에 그런 게 남아 있다는 게 좋았습니다.',{stress:-4,top:6},'hard'],['곁에 있는 사람에게 고맙다고 한다','“이제 와서?” 그러면서도 전화를 안 끊었습니다. 못하는 게 있어서 생긴 사람들입니다.',{heart:12,top:3},'warm'],['그냥 이런 사람이라고 한다','말하고 나니 어깨가 내려갔습니다. 평생 들고 있던 걸 그제야 봤습니다.',{stress:-22,top:3},'calm']]};
/* the gift is wrong */
const TRAP={
 insight:['다 안다고 생각한 날','얼굴을 보자마자 알았습니다. 거짓말입니다. 십 년을 넘게 봤으니까요. 그런데 기록이 계속 다른 말을 합니다.',
  ['내 눈을 의심한다','얼굴에 마비가 있는 분이었습니다. 진단서가 87쪽에 있었습니다. 내가 본 건 거짓말이 아니라 병이었습니다.',{law:8,heart:5,stress:5},'hard'],['직접 물어본다','“제 얼굴이 좀 그렇죠. 다들 그러세요.” 그분이 먼저 웃어 줬습니다. 십 년 치 확신이 바닥에 떨어졌습니다.',{heart:11,stress:3},'warm'],['판단을 일주일 미룬다','일주일 동안 그 얼굴을 떠올리지 않고 기록만 읽었습니다. 다른 사건이 됐습니다.',{law:7,insight:4},'calm']],
 law:['완벽한 판결문','흠잡을 데 없는 판결문입니다. 조문도 이유도 딱 맞습니다. 그런데 막내 배석이 묻습니다. “그럼 이분은 오늘 어디서 자요?”',
  ['한 줄도 안 쓴 걸 인정한다','스물두 장에 그 얘기가 없었습니다. 마지막 장에 넉 줄을 더 썼습니다. 그 넉 줄만 신문에 났습니다.',{heart:11,fame:3,stress:3},'hard'],['잘 곳을 알아봐 준다','구청에 전화하는 데 6분 걸렸습니다. 판결문을 쓰는 데는 석 주가 걸렸습니다.',{heart:12},'warm'],['내 일이 아니라고 생각한다','맞는 말이었습니다. 맞는 말인데 밤에 비가 왔습니다. 이튿날 그 사람 이름을 찾아봤습니다.',{insight:6,stress:8},'calm']],
 heart:['너무 가까이 간 날','사정을 들을수록 마음이 갑니다. 이 사람이 한 짓이 점점 작아 보입니다. 피해자 자리는 오늘 비어 있습니다.',
  ['비어 있는 의자를 본다','한참 봤습니다. 거기 앉을 사람 말은 두 줄짜리 진술서뿐이었습니다. 그 두 줄을 소리 내어 읽었습니다.',{law:8,insight:5,stress:4},'hard'],['피해자를 불러 듣는다','“아무도 안 불러서 안 온 거예요.” 그 사람 얘기도 한 시간이었습니다. 저울이 다시 가운데로 왔습니다.',{heart:8,law:5,stress:3},'warm'],['창밖을 보고 마음을 식힌다','10분이면 됐습니다. 식은 게 아니라 양쪽으로 나뉘었습니다.',{insight:7,stress:-3},'calm']],
 body:['하루 열 건','남들 네 건 할 때 열 건을 합니다. 지치지 않으니까요. 오늘 여덟 번째 사건 이름을 일곱 번째로 불렀습니다.',
  ['멈추고 처음부터 다시 부른다','여덟 번째 사람이 말했습니다. “저는 오늘 하루를 비우고 왔는데요.” 그 사람에게는 첫 번째였습니다. 이튿날부터 다섯 건만 잡았습니다.',{heart:10,insight:4},'hard'],['배석들 얼굴을 본다','둘 다 눈이 풀려 있었습니다. 나만 안 지친 거였습니다. 그날은 여섯 건에서 끝내고 밥을 샀습니다.',{heart:11,stress:-4},'warm'],['점심을 거르지 않기로 한다','한 시간을 비웠습니다. 오후에 이름을 틀리지 않았습니다.',{law:5,stress:-8},'calm']],
 fame:['박수가 먼저 온 날','선고도 하기 전에 기사가 났습니다. ‘이번에도 시원한 판결 기대.’ 법정 앞에 사람이 모였습니다. 기록은 시원하지 않습니다.',
  ['기록대로 선고한다','야유가 나왔습니다. 처음 듣는 소리였습니다. 넉 달 뒤 진짜 일이 밝혀졌고, 그때는 아무도 오지 않았습니다. 맞았으니 됐습니다.',{law:9,insight:5,fame:-3,stress:6},'hard'],['왜 그런지 쉽게 풀어 쓴다','판결문 앞에 한 장을 더 붙였습니다. ‘기대와 다른 까닭.’ 화난 사람들이 그 한 장을 돌려 읽었습니다.',{heart:8,law:5},'warm'],['한 달 동안 기사를 안 본다','배석이 신문을 숨겼습니다. 한 달 뒤에 보니 내 이름이 없었습니다. 잠이 잘 왔습니다.',{stress:-14,insight:3},'calm']]};
/* what people call this judge: strongest ability × the way of choosing */
const NICK={insight:{hard:'숨길 수 없는 판사',warm:'눈을 맞추는 판사',calm:'가만히 보는 판사'},law:{hard:'한 줄도 안 넘기는 판사',warm:'쉽게 말해 주는 판사',calm:'걸어 다니는 법전'},heart:{hard:'자리를 안 뜨는 판사',warm:'손수건 판사',calm:'오래 듣는 판사'},body:{hard:'불이 안 꺼지는 방',warm:'현장에 먼저 온 판사',calm:'걸어서 오는 판사'},fame:{hard:'할 말은 하는 판사',warm:'동네가 아는 판사',calm:'이름보다 조용한 판사'}};
const PERK={hard:'한 번 틀려도 연속이 지켜져요',warm:'누굴 만나든 조금 더 가까워져요',calm:'달마다 스트레스가 1 줄어요'};
const CALLED=[[30,'구내식당 줄에서 뒷사람들이 내 얘기를 합니다. 내가 앞에 있는 줄 모릅니다. “그 있잖아, ‘{N}’.”','구내식당'],[112,'택시를 탔는데 기사가 거울로 봅니다. “혹시 그분 아니세요? 우리 동생이 재판받고 와서 그러던데. ‘{N}’이라고.”','택시 기사'],[222,'새로 온 판사들이 방마다 별명을 적은 종이를 돌려 봅니다. 내 방 옆에는 ‘{N}’이라고 적혀 있습니다.','신입 판사들'],[340,'초등학생들이 법원 견학을 왔습니다. 한 아이가 손을 듭니다. “우리 할머니가요, 여기 ‘{N}’ 있다고 했어요. 누구예요?”','견학 온 아이']];
const wayOf=w=>['hard','warm','calm'].sort((a,b)=>(w[b]||0)-(w[a]||0))[0];
const nickOf=(st,w)=>NICK[K5.slice().sort((a,b)=>st[b]-st[a])[0]][wayOf(w)];
/* three years, one promise. x = now, b = the day it was made: {st,n,right,wrong,streak,close,trips,scar,cash,stress}. at the end only: fin */
const VOWS=[
 ...K5.map(k=>({id:'up_'+k,k,need:4,say:{insight:'현장에 더 자주 가겠다',law:'법전을 처음부터 다시 떼겠다',heart:'사람을 더 만나겠다',body:'몸을 새로 만들겠다',fame:'할 말을 글로 남기겠다'}[k],goal:`${{insight:'통찰',law:'법리',heart:'공감',body:'체력',fame:'평판'}[k]} 4 올리기`,if:(x,top)=>top[k]-x.st[k]>=14,p:(x,b)=>x.st[k]-b.st[k]})),
 {id:'clean',k:'law',need:8,say:'한 사람도 잘못 보내지 않겠다',goal:'오판 없이 판결 8번',p:(x,b)=>x.wrong>b.wrong?-1:x.n-b.n},
 {id:'right',k:'insight',need:10,say:'진실을 끝까지 가려내겠다',goal:'진실 10번 가려내기',p:(x,b)=>x.right-b.right},
 {id:'close',k:'heart',need:2,say:'곁에 남을 사람을 만들겠다',goal:'친한 사람 2명 더',p:(x,b)=>x.close-b.close},
 {id:'trip',k:'heart',need:3,say:'해마다 한 번은 떠나겠다',goal:'여행 3번',p:(x,b)=>x.trips-b.trips},
 {id:'stand',k:'body',need:1,say:'쓰러지지 않겠다',goal:'3년 동안 쓰러지지 않기',fin:true,p:(x,b)=>x.scar>b.scar?-1:1},
 {id:'light',k:'body',need:1,say:'가볍게 살아 보겠다',goal:'3년 뒤 스트레스 35 아래',fin:true,p:x=>x.stress<35?1:0},
 {id:'save',k:'law',need:3000,say:'돈 걱정 없는 집을 만들겠다',goal:'3,000만 원 더 모으기',p:(x,b)=>x.cash-b.cash}
];
const PAGE=['책상 위에 새 수첩이 있습니다. 엄마가 임용장과 같이 사 준 겁니다. 첫 장에 하나만 적어 보기로 했습니다.','수첩을 다 썼습니다. 문구점 주인이 같은 걸 하나 남겨 뒀답니다. 첫 장이 또 비어 있습니다.','배석이 물었습니다. “판사님은 왜 첫 장만 따로 쓰세요?” 대답 대신 새 수첩을 폈습니다.','비가 새서 옛 수첩이 젖었습니다. 말리다 보니 첫 장만 글씨가 살아 있었습니다. 새 첫 장을 폅니다.','하늘이가 수첩을 훔쳐봅니다. “3년 뒤에 내가 검사한다.” 정말로 검사할 사람입니다.','인사 발령 날입니다. 상자를 싸다 말고 앉아서 첫 장을 폈습니다. 방은 바뀌어도 이건 가져갑니다.','문구점이 문을 닫는답니다. 주인이 같은 수첩 열 권을 묶어 줬습니다. “평생 쓰시겠네.” 세어 보니 맞았습니다.','돋보기를 끼고 첫 장을 폅니다. 예전에는 작게 썼는데 이제 크게 씁니다. 한 줄이면 꽉 찹니다.','재하가 웃습니다. “그 나이에 아직도 다짐을 하냐.” 그러더니 자기도 한 장 찢어 달랍니다.','서랍에 수첩이 줄지어 있습니다. 첫 장만 모아 읽으니 내가 어떤 사람이 되고 싶었는지 보입니다.','젊은 판사가 똑같은 수첩을 들고 다닙니다. 어디서 샀느냐고 하니 귀가 빨개집니다. 나도 새 첫 장을 폅니다.','묶음에서 마지막 수첩을 꺼냈습니다. 첫 장 앞에서 전보다 오래 걸렸습니다.'];
const vow=id=>VOWS.find(v=>v.id===id),VOWT=36;
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const vowsFor=(seed,n,x,top,last)=>VOWS.filter(v=>v.id!==last&&(!v.if||v.if(x,top))).sort((a,b)=>hash(seed,'v',n,a.id)-hash(seed,'v',n,b.id)).reduce((o,v)=>o.length<3&&!(v.id.startsWith('up_')&&o.filter(z=>z.id.startsWith('up_')).length>1)?[...o,v]:o,[]);
const vowNow=(g,x)=>{const v=vow(g.id),p=v.p(x,g.b);return {v,p:Math.max(0,Math.min(v.need,Math.floor(p))),lost:p<0,ok:!v.fin&&p>=v.need}};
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
 const moved=top?raise(g,k,top):0;g.log.push([q[0],q[0]==='wall'?k+q[2]:q[0]==='weak'?'w'+q[1]:'t',s.title,c[0]]);return {k,fx,moved,text:c[1],title:s.title,end:s.end}}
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
const snap=()=>{const t=T(),c=S.run?.count||{};return {st:{...t.st},n:S.run?.n||0,right:(c.S||0)+(c.A||0),wrong:c.F||0,...(root.VerdictWorkPlay?.tally()||{}),close:root.VerdictCircle?.close()||0,trips:t.trips||0,scar:t.scar||0,cash:Math.round(S.cash||0),stress:t.st.stress}};
const perk=()=>S.turn?.gr?.nick?.p||null,power=k=>k==='steady'&&perk()==='hard'?1:0;
const opts=(a,L)=>`<div class="qk-opts">${L.map(([l,sub],i)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}"><span><span>${esc(l)}</span>${sub?`<b>${esc(sub)}</b>`:''}</span></button>`).join('')}</div>`;
const lift=c=>{const fx=c[2];return [fx.top&&`한도 +${fx.top}`,K5.filter(k=>fx[k]>=5).map(k=>ST()[k][0]).join('·')&&K5.filter(k=>fx[k]>=5).map(k=>ST()[k][0]).join('·')+' 오름',fx.stress<=-6&&'마음이 놓여요'].filter(Boolean).join(' · ')};
/* once a month or a term, when nothing else asks. True when a scene is on the screen */
function pop(){const t=T();if(!t||S.ended||!pre()&&!root.VerdictRun.on())return false;const g=G();year();if(g.at===now())return false;
 if(!pre()){const v=vowDue(g);if(v){g.at=now();save();v();return true}}
 const q=due(g,t.st,time());if(!q||q[0]==='wall'&&!pre()&&now()-g.at<3)return false;g.at=now();g.q=q;save();show();return true}
function show(){const g=G(),q=g.q;if(!q){Mo().hub();return}
 if(q[0]==='nick'){const [,x]=CALLED[q[1]],n=nickOf(T().st,g.way),w=wayOf(g.way);g.cand=[n,w];return modal('나를 부르는 말',`${J('witness')}<p class="fi-lead">${esc(x.replace('{N}',n))}</p><p class="gr-nick">${esc(n)}</p>${opts('grNick',[['마음에 든다',PERK[w]],['다르게 불리고 싶다','앞으로 다르게 살아 보려고요'],['뭐라고 부르든 상관없다','스트레스가 줄어요']])}`,NO)}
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
 else if(i===1){const o=['hard','warm','calm'].filter(v=>v!==w).sort((a,b)=>(g.way[a]||0)-(g.way[b]||0))[0];g.way[o]=(g.way[w]||0)+1;g.nick={n:nickOf(t.st,g.way),p:o,y:yr()};x=`이름은 남이 붙이지만 고르는 건 나였습니다. 해가 바뀔 무렵에는 다들 다르게 불렀습니다. ‘${g.nick.n}’.`}
 else{d=Mo().change(t.st,{stress:-14},D().RATE.judgeTale);x='듣지 못한 척했습니다. 이름은 나 없이도 잘 다녔습니다. 발걸음이 가벼웠습니다.'}
 g.log.push(['nick','n'+q[1],i===2?'이름 없이':g.nick.n,'']);if(i<2)root.VerdictCircle?.note(`‘${g.nick.n}’라고 불리기 시작한 해`);save();
 modal(i===2?'나를 부르는 말':g.nick.n,`${J(i===2?'echo':'season')}${quote(x)}${i<2?`<p class="gr-lift">${PERK[g.nick.p]}</p>`:`<p class="mo-fx">${Mo().FXhtml(d)}</p>`}`,on())}
/* ---- three years */
function vowDue(g){const m=mon();if(g.vow){const r=vowNow(g.vow,snap());if(r.ok)return ()=>vowEnd(true);if(r.lost)return ()=>vowEnd(false);if(m-g.vow.m>=VOWT)return ()=>vowEnd(r.v.fin&&r.v.p(snap(),g.vow.b)>=r.v.need);return null}
 return m>=6&&m>=(g.vm??6)&&486-T().m>40?askVow:null}
function askVow(){const g=G(),L=vowsFor(root.VerdictDestiny.state().seed,g.vn,snap(),topsOf(base(),g),g.vl);g.vq=L.map(v=>v.id);save();
 modal('앞으로 3년',`${J('order')}<p class="fi-lead">${esc(PAGE[Math.min(g.vn,PAGE.length-1)])}</p>${opts('grVow',L.map(v=>[v.say,`${v.goal} · 지키면 ${ST()[v.k][0]} 한도 +2`]))}`,NO)}
function swear(i){const g=G(),id=g.vq?.[i];if(!id||g.vow)return;g.vow={id,m:mon(),b:snap()};g.vq=null;g.vn++;g.vl=id;save();modal('첫 장에 적었습니다',`${J('order')}<p class="cr-result">${esc(vow(id).say)}</p><p class="small">집무실에서 얼마나 지켰는지 볼 수 있어요. 3년 안에 지키면 바로 끝나요.</p>`,on())}
function vowEnd(ok){const t=T(),g=G(),v=vow(g.vow.id),[n,c]=ST()[v.k],m=mon();let d={},up=0;if(ok){g.vd++;up=raise(g,v.k,2);d=Mo().change(t.st,{[v.k]:8,stress:-10},D().RATE.judgeTale)}else d=Mo().change(t.st,{insight:3,stress:3},D().RATE.judgeTale);
 g.vm=Math.max(m+2,g.vow.m+VOWT+1);g.vow=null;g.log.push(['vow',v.id,v.say,ok?'지켰다':'못 지켰다']);if(ok)root.VerdictCircle?.note(`수첩 첫 장: ${v.say}`);save();
 modal(ok?'수첩 첫 장':'못 지킨 다짐',`${J(ok?'season':'echo')}<p class="gr-vow ${ok?'ok':''}">${esc(v.say)}</p>${quote(ok?['줄을 하나 그었습니다. 지워진 게 아니라 끝난 줄입니다.','아무한테도 말하지 않았는데 배석이 물었습니다. “오늘 좋은 일 있으세요?”','수첩을 덮었다가 한 번 더 폈습니다. 정말로 줄이 그어져 있었습니다.'][g.vd%3]:'줄을 긋지 못했습니다. 왜 못 지켰는지 밑에 한 줄 적었습니다. 그 한 줄이 다음 장을 만듭니다.')}${up?`<p class="gr-lift" style="--c:${c}">${n} 한도 <b>+${up}</b></p>`:''}<p class="mo-fx">${Mo().FXhtml(d)}</p>`,on())}
/* ---- on other screens */
const chip=()=>{const g=S.turn?.gr;if(!g||pre())return '';const r=g.vow&&vowNow(g.vow,snap());if(!g.nick&&!r)return '';return `<button class="mo-who" data-action="statOpen">${g.nick?`<b>${esc(g.nick.n)}</b>`:''}${r?`<small>${esc(r.v.goal)}${r.v.need>1&&r.v.need<100&&!r.v.fin?` · ${r.p}/${r.v.need}`:''}</small>${r.v.fin?'':`<i aria-hidden="true"><u style="transform:scaleX(${(r.p/r.v.need).toFixed(3)})"></u></i>`}`:''}</button>`};
/* the five lines of a life */
function chart(){const g=G(),L=[...g.yr.filter(r=>r[0]!==yr()),[yr(),...K5.map(k=>T().st[k])]];if(L.length<3)return '';const W=320,H=104,x=i=>(i/(L.length-1)*W).toFixed(1),y=v=>(H-v/100*H).toFixed(1);
 return `<figure class="gr-line"><svg viewBox="-4 -4 ${W+8} ${H+8}" role="img" aria-label="${L[0][0]}년부터 지금까지 다섯 능력이 자란 모습">${TIER.map(v=>`<path d="M0 ${y(v)}H${W}" stroke="rgba(255,255,255,.12)"/>`).join('')}${K5.map((k,j)=>`<polyline fill="none" stroke="${ST()[k][1]}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${L.map((r,i)=>x(i)+','+y(r[j+1])).join(' ')}"/><circle cx="${W}" cy="${y(L.at(-1)[j+1])}" r="3.5" fill="${ST()[k][1]}"/>`).join('')}</svg><figcaption><span>${L[0][0]}</span><span>${L.at(-1)[0]}</span></figcaption></figure>`}
const wallAt=k=>{const v=T().st[k],n=TIER.find(x=>x>v&&TIER.indexOf(x)>=G().w[k]);return n&&n<=topNow(k)?n:0};
const rank=k=>RANK[k][Math.max(G().w[k],0)]||'',nextWall=k=>{const v=T().st[k],n=TIER.find(x=>x>v&&TIER.indexOf(x)>=G().w[k]);return n&&n<=topNow(k)?`다음 벽 ${n}까지 ${n-v}`:n?`한도가 ${topNow(k)}이에요`:'다 넘었어요'};
const weakLine=()=>{const g=G();return g.wn>=4?opened(g)?`${WEAK[g.weak].n}은 이제 옛날얘기예요.`:`${WEAK[g.weak].n}은 데리고 살기로 했어요.`:g.wn?`${WEAK[g.weak].n}이 아직 어려워요.`:''};
function self(){const g=G();return {chart:chart(),nick:g.nick?.n||'',perk:g.nick?PERK[g.nick.p]:'',vow:g.vow?(r=>`${r.v.say} · ${r.v.goal}`)(vowNow(g.vow,snap())):'',weak:weakLine(),gift:g.gift,low:g.weak,rank,wall:wallAt,next:nextWall,kept:g.vd,log:g.log}}
/* for the last look back: who came in, who goes out */
function grown(){const g=S.turn?.gr;if(!g?.yr.length)return '';const a=g.yr[0],s=T().st;return `<h4>그때의 나, 지금의 나</h4>${chart()}<div class="gr-then">${K5.map((k,i)=>`<div style="--c:${ST()[k][1]}"><small>${ST()[k][0]}</small><span>${a[i+1]}</span><b>${s[k]}</b></div>`).join('')}</div>${g.nick||g.wn>=4?`<p class="small">${[g.nick&&`사람들은 ‘${esc(g.nick.n)}’라고 불렀어요.`,g.wn>=4&&esc(weakLine()),g.vd&&`수첩 첫 장에 지킨 다짐이 ${g.vd}개 있어요.`,...(root.VerdictCrisis?.lines()||[]).map(x=>esc(x)+'.')].filter(Boolean).join(' ')}</p>`:''}`}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+(el?.dataset.i??0),f={grPick:()=>pick(i),grNick:()=>nick(i),grVow:()=>swear(i),grShow:show}[a];if(f&&T()&&!S.ended){e.preventDefault();f();return}return before(e)};
/* the weak thing has its two days at school whatever else is going on */
const weakDue=()=>{if(!pre())return false;const g=G();return g.wn<2&&pre().t>=WAT[g.wn]};
root.VerdictGrowth={...api,weakDue,pop,show,state:()=>S.turn?.gr||null,ensure:G,perk,power,chip,self,grown,lift:(k,n)=>raise(G(),k,n),topsNow:t=>topsOf(t.top,t.gr),title:()=>'성장'};
})(typeof window!=='undefined'?window:globalThis);
