/* THE VERDICT v1.6 — 내 주변 사람들 (open_life.js; planner: "선택하는거에 따라 열린결말", "처음부터 정해져있지 않아야되는거 아냐?").
 * My parents, my 동생, whoever I love, the people down the corridor and the ones who work for me have worries of their own. A worry grows or eases month by month, by who they are and what
 * is done about it. Whether they tell me depends on how things stand between us: somebody I let down keeps it to themselves, and I hear of it when it is over, or never.
 *  env.near  [{id, r: mom·dad·sib·love·col·pal·crew, nm, v 0–100 how close}] whoever is in my life now (the screen half, below). Gone from it: what was open between us ends there
 *  o.N[id]   what they have of me: T, how much they would tell me · mem [[month, tag, matter]] · done
 *  e         mt the matter · p how heavy it is (15 and it is over, 100 and it breaks) · g what they bring to it · hp what is being done · hid not told · pr a promise of mine
 * One layer is not touched: who dies, marries, leaves or is hired belongs to the older pages. Tests: tests/open-near.test.cjs */
(root=>{'use strict';
const NODE=typeof module!=='undefined'&&module.exports,L=NODE?require('./open_life.js'):root.VerdictOpen,{hash,note,learn,has,cap,jong,won,yearOf}=L;
const WA=w=>w+(jong(w)?'과':'와'),BAN=['mom','dad','sib','pal'],Q=(e,a,b)=>BAN.includes(e.w.r)?a:b;
const pick=(e,L)=>L[(e.vn||0)%L.length],money=(n,b)=>Math.round(b*(1+.026*(yearOf(n)-2012))/10)*10;
/* a matter: r whose it can be · hard how readily it is kept back · sign what I notice · tell what is said · o answers [label, cost, result, effects, help, T, promise, fact]
 * day the thing promised · worse · good · bad [what is said, the fact] · late, lateOk what I hear afterwards */
const M={
 health:{t:'다시 찍은 사진',r:['mom','dad','love','col'],hard:22,sign:'{N}의 가방에서 병원 봉투가 보입니다. 나와 눈이 마주치자 지퍼를 닫습니다.',
  tell:e=>[`{N|이} 검사 결과지를 꺼냅니다. 사진을 다시 찍어 보자는 말이 적혀 있습니다. ${Q(e,'“별거 아니래. 그냥 알고만 있어.”','“별거 아니래요. 그냥 말은 해야 할 것 같아서요.”')}`,`{N|이} 밥을 먹다가 병원에서 전화가 왔었다고 합니다. 결과를 직접 와서 들으라고 했답니다. ${Q(e,'“바쁘면 안 와도 돼.”','“바쁘면 안 오셔도 돼요.”')}`],
  o:()=>[['같이 병원에 가겠다고 한다‖care',0,'날짜를 달력에 적었습니다. {N|이} 내 달력을 한 번 더 확인했습니다.',{heart:2},3,1,1,'검사 날 병원에 같이 가겠다고 약속했다'],['더 큰 병원을 예약해 준다‖goal',0,'석 달을 기다려야 한다는 걸 세 번 전화해서 5주로 줄였습니다.',{insight:1},6,1,0,'큰 병원을 예약해 줬다'],['무섭지 않은지 묻는다‖ask',0,'{N|이} 한참 뒤에 말했습니다. 어젯밤에 유언장 쓰는 법을 찾아봤답니다.',{heart:3},3,3,0,'무섭다는 말을 들어 줬다'],['별일 없을 거라고 한다‖ease',0,'{N|이} 그렇지, 하고 결과지를 도로 접었습니다.',{},0,-1,0,'별일 없을 거라고 말했다']],
  day:['검사 날',['{N}의 검사 날입니다. 같이 가기로 했습니다.','{N|이} 어젯밤부터 굶었습니다. 오늘 병원에 같이 가기로 했습니다.','{N|이} 병원 예약 문자를 보여 줍니다. 오늘입니다. 같이 가겠다고 한 날입니다.'],'대기실에서 두 시간을 앉아 있었습니다. {N|은} 잡지를 거꾸로 들고 있었습니다.','검사 날 병원에 같이 갔다'],worse:'{N|이} 검사를 하나 더 받아야 한답니다. 요즘 밥을 반도 못 먹습니다.',
  good:['다시 찍은 사진이 깨끗했답니다. {N|이} 결과지를 냉장고에 붙여 놨습니다.','다시 찍은 사진은 깨끗했다'],bad:['{N|이} 수술을 받게 됐습니다. 의사는 늦지는 않았다고 합니다.','수술을 받았고 천천히 나았다'],late:'{N|이} 지난달에 수술을 받았다는 걸 오늘 알았습니다. 이제 걸어 다닌답니다.',lateOk:'{N|이} 몇 달 동안 혼자 병원에 다녔다는 걸 오늘 알았습니다. 다행히 결과는 괜찮았답니다.'},
 debt:{t:'빌려준 이름',r:['mom','dad','sib','crew','pal'],hard:16,sign:'{N|이} 전화가 올 때마다 화면을 뒤집어 놓습니다. 오늘만 다섯 번째입니다.',
  tell:e=>[`{N|이} 통장을 앞에 놓고 한참 말을 못 합니다. 아는 사람이 돈을 빌릴 때 이름을 빌려줬는데 그 사람이 전화를 안 받는답니다.`,`{N|이} 우편물 하나를 내밉니다. 남의 빚을 대신 갚으라는 종이입니다. ${Q(e,'“도장 한 번 찍어 준 것뿐인데.”','“도장 한 번 찍어 준 것뿐이거든요.”')}`],
  o:(e,n)=>[[`${won(money(n,300))}을 보태 준다‖care`,money(n,300),'{N|이} 봉투를 받고 숫자를 종이에 적었습니다. 갚으라고 한 적은 없습니다.',{heart:3},8,2,0,'남의 빚을 갚는 데 돈을 보탰다'],['서류를 다 가져오라고 한다‖check',0,'도장이 찍힌 종이는 세 장이었습니다. 한 장에는 {N}의 글씨가 아니었습니다.',{law:2},6,1,0,'빚 서류를 같이 읽었다'],['그 사람을 같이 찾아가겠다고 한다‖bold',0,'주소를 받아 적었습니다. {N|이} 혼자 갈 생각이었다고 합니다.',{},3,2,1,'이름을 빌려 간 사람을 같이 찾아가기로 약속했다'],['왜 그랬냐고 한다‖frank',0,'{N|이} 대답하지 않고 통장을 가방에 넣었습니다.',{stress:3},-1,-4,0,'왜 이름을 빌려줬냐고 나무랐다']],
  day:['찾아가는 날','{N}의 이름을 빌려 간 사람을 만나러 가기로 한 날입니다.','그 사람은 집에 있었습니다. 다달이 갚겠다는 종이를 쓰게 했습니다. {N|이} 날짜를 두 번 읽었습니다.','이름을 빌려 간 사람을 같이 찾아갔다'],worse:'이자가 붙어서 빚이 더 커졌답니다. {N|이} 쉬는 날에도 일을 나갑니다.',
  good:['그 사람이 돈을 갚기 시작해서 빚이 정리됐답니다. {N|이} 서류를 잘게 찢어 버렸습니다.','빌려준 이름 때문에 생긴 빚이 정리됐다'],bad:['{N}의 통장이 묶였습니다. 남은 빚은 몇 년 동안 나눠 갚기로 했답니다.','남의 빚을 몇 년 동안 나눠 갚게 됐다'],late:'{N|이} 남의 빚을 대신 갚고 있다는 걸 다른 사람에게 들었습니다. 벌써 여러 달째랍니다.',lateOk:'{N|이} 남의 빚 때문에 한동안 고생했다는 걸 오늘 들었습니다. 지금은 다 끝났답니다.'},
 wish:{t:'접어 둔 접수증',r:['mom','dad','sib','love','crew','pal'],hard:4,sign:'{N}의 책 사이에 시험 접수증이 끼워져 있습니다. 아무 말도 하지 않습니다.',
  tell:e=>[`{N|이} 접은 종이를 폅니다. ${ex(e)} 접수증입니다. ${Q(e,'“웃지 마. 진짜 해 볼 거야.”','“웃지 마세요. 진짜 해 볼 거예요.”')}`,`{N|이} 요즘 새벽 다섯 시에 일어난답니다. ${ex(e)} 공부를 시작했답니다. ${Q(e,'“아직 아무한테도 말 안 했어.”','“아직 아무한테도 말 안 했어요.”')}`],
  o:()=>[['저녁마다 문제를 내 준다‖goal',0,'첫날 {N|은} 열 문제에서 세 개를 맞혔습니다. 틀린 걸 다시 내 달라고 했습니다.',{stress:2,insight:1},7,3,0,'저녁마다 시험 문제를 내 줬다'],['왜 하고 싶은지 묻는다‖ask',0,'{N|이} 말했습니다. 뭐가 되려는 게 아니라 끝까지 해 본 게 하나 있었으면 좋겠답니다.',{heart:3},4,2,0,'왜 공부하는지 들었다'],['지금은 무리 아니냐고 한다‖frank',0,'{N|이} 종이를 다시 접었습니다. 접힌 자리가 하얘졌습니다.',{stress:1},-5,-3,0,'지금은 무리라고 말했다']],
  worse:'{N|이} 모의시험에서 떨어졌습니다. 책에 먼지가 앉기 시작했습니다.',good:['{N|이} 붙었습니다. 합격증을 찍은 사진이 흔들려서 이름만 겨우 보입니다.','하고 싶다던 시험에 붙었다'],bad:['{N|이} 시험을 그만두기로 했답니다. 책은 끈으로 묶어 문 앞에 내놨습니다.','하고 싶다던 시험을 그만뒀다'],late:'{N|이} 오래 준비한 시험을 그만뒀다는 걸 오늘 알았습니다. 준비하는 줄도 몰랐습니다.',lateOk:'{N}의 방에 합격증이 걸려 있습니다. 시험을 본 줄도 몰랐습니다.'},
 lonely:{t:'별일 없다는 전화',r:['mom','dad','love'],hard:6,sign:'{N|이} 전화를 끊지 못하고 날씨 얘기를 두 번 합니다.',
  tell:e=>[`{N|이} 별일 없다는 말을 세 번 합니다. 그러고는 전화를 안 끊습니다. ${Q(e,'“그냥. 집이 조용해서.”','“그냥요. 집이 조용해서요.”')}`,`{N|이} 요즘 밥을 서서 먹는답니다. ${Q(e,'“혼자 상 차리기가 그래.”','“혼자 상 차리기가 그래서요.”')}`],
  o:()=>[['시간을 내서 같이 보내기로 한다‖care',0,'{N|이} 뭘 먹을지 벌써 물어봅니다. 날짜는 내가 정했습니다.',{heart:2},3,2,1,'같이 하루를 보내기로 약속했다'],['매주 정한 날 전화하겠다고 한다‖goal',0,'일요일 저녁 여덟 시로 정했습니다. 첫 주에는 {N|이} 먼저 걸었습니다.',{stress:1},7,2,0,'매주 전화하기로 했다'],['요즘 너무 바쁘다고 한다‖frank',0,'{N|이} 알지, 하고 먼저 끊었습니다.'.replace('알지, 하고','괜찮다고 하고'),{stress:2},-4,-2,0,'너무 바쁘다고 말했다']],
  day:['비워 둔 하루',['{N|과} 하루를 보내기로 한 날입니다.','{N|이} 아침부터 어디냐고 묻습니다. 하루를 같이 있기로 한 날입니다.','달력에 {N}의 이름을 적어 둔 날이 왔습니다. 오늘 하루는 비우겠다고 했습니다.','{N|이} 뭘 먹을지 벌써 정해 놨답니다. 같이 보내기로 한 날입니다.'],'특별한 데는 가지 않았습니다. 장을 보고 밥을 하고 같이 치웠습니다. {N|이} 하루가 짧다고 했습니다.','약속한 하루를 같이 보냈다'],worse:'{N|이} 하루 종일 말을 한마디도 안 한 날이 많다고 합니다. 텔레비전은 늘 켜 둔답니다.',
  good:['{N}에게 매주 만나는 사람들이 생겼답니다. 전화하니 바쁘다며 먼저 끊습니다.','매주 만나는 사람들이 생겼다'],bad:['{N|이} 요즘은 전화를 잘 받지 않습니다. 받아도 금방 끊습니다.','한동안 전화를 잘 받지 않았다'],late:'{N|이} 지난겨울 내내 거의 집에만 있었다는 걸 오늘 들었습니다.',lateOk:'{N|이} 한동안 많이 외로웠다는 얘기를 웃으면서 합니다. 지금은 괜찮답니다.'},
 box:{t:'처음 보는 상자',r:['mom','dad'],hard:12,sign:'{N}의 방에 처음 보는 상자가 네 개 쌓여 있습니다. 보자기로 덮어 놨습니다.',
  tell:()=>['{N|이} 상자를 보여 줍니다. 무릎에 좋은 물건인데 여러 개를 사 두면 돈을 돌려준답니다. “거기 사람들이 얼마나 친절한데.”','{N|이} 요즘 매일 어디를 다녀옵니다. 노래도 불러 주고 휴지도 준답니다. 그리고 물건을 삽니다.'],
  o:()=>[['같이 계약서를 읽는다‖check',0,'뒷장에 작은 글씨로 환불할 수 있는 날짜가 있었습니다. 나흘 남았습니다.',{law:2},8,1,0,'물건 계약서를 같이 읽었다'],['그 사람들을 만나러 가겠다고 한다‖bold',0,'{N|이} 싸우지는 말라고 합니다. 가는 날을 정했습니다.',{},3,1,1,'물건 파는 사람들을 만나러 가기로 약속했다'],['거기 가면 뭐가 좋은지 묻는다‖ask',0,'{N|이} 말했습니다. “내 이름을 불러 주잖아.” 물건 얘기는 한참 뒤에 나왔습니다.',{heart:4},4,4,0,'거기에 왜 가는지 들었다'],['속은 거라고 말한다‖frank',0,'{N|이} 보자기로 상자를 다시 덮었습니다. “너는 다 아는구나.”',{stress:3},1,-4,0,'속은 거라고 말했다']],
  day:['만나러 가는 날','{N}에게 물건을 판 사람들을 만나기로 한 날입니다.','내 직업을 묻더니 환불 종이를 꺼냈습니다. {N|은} 돌아오는 길에 창밖만 봤습니다.','물건 판 사람들을 만나 돈을 돌려달라고 했다'],worse:'상자가 여덟 개로 늘었습니다. {N|이} 이번이 마지막이라고 합니다.',
  good:['{N|이} 상자를 다 돌려보냈답니다. 돈은 반쯤 돌려받았습니다.','상자를 돌려보내고 돈을 반쯤 돌려받았다'],bad:['친절하던 사람들이 하룻밤 사이에 사라졌답니다. {N}의 방에는 상자 열두 개가 남았습니다.','물건 판 사람들은 사라지고 상자만 남았다'],late:'{N}의 방에서 뜯지도 않은 상자 열두 개를 봤습니다. 판 사람들은 벌써 사라졌답니다.',lateOk:'{N|이} 상자를 잔뜩 샀다가 혼자 다 돌려보냈다고 합니다. 이제야 말합니다.'},
 wrong:{t:'아직 아무도 모르는 일',r:['crew','col'],hard:14,sign:'{N|이} 다 끝난 서류를 다시 꺼내 보고 있습니다. 내가 지나가자 덮습니다.',
  tell:()=>['{N|이} 문을 닫고 서류 한 장을 내밉니다. 날짜를 잘못 적어 보낸 걸 어제 알았답니다. “아직 아무도 몰라요.”','퇴근 시간이 지났는데 {N|이} 자리에 있습니다. 보내야 할 서류를 엉뚱한 곳에 보냈답니다. “어떻게 하죠?”'],
  o:()=>[['지금 같이 알리러 간다‖rule',0,'둘이 같이 가서 말했습니다. {N}의 목소리가 떨려서 뒷부분은 내가 이어 말했습니다.',{law:1,stress:3},9,2,0,'실수를 알리러 같이 갔다'],['어떻게 된 일인지 듣는다‖ask',0,'그날 {N|은} 서른 건을 혼자 맡고 있었습니다. 실수는 스물아홉 번째였습니다.',{insight:2},5,3,0,'실수가 생긴 까닭을 들었다'],['스스로 말할 때까지 기다린다‖care',0,'{N|이} 고개를 끄덕였습니다. 나가면서 서류를 두 번 접었습니다.',{stress:2},2,1,0,'스스로 말할 때까지 기다리기로 했다'],['나도 못 본 걸로 한다‖hide',0,'{N|이} 고맙다고 했습니다. 그날부터 둘 다 그 서류 얘기를 피했습니다.',{stress:5},-7,1,0,'실수를 못 본 걸로 했다']],
  worse:'그 서류를 찾는 전화가 왔습니다. {N|이} 화장실에 간다고 하고 20분째 안 옵니다.',good:['먼저 말한 덕에 서류를 다시 냈습니다. {N|은} 주의만 받고 끝났습니다.','먼저 알려서 주의만 받고 끝났다'],bad:['다른 사람이 먼저 찾아냈습니다. {N|은} 왜 숨겼는지를 적어 내야 합니다.','다른 사람이 먼저 찾아내 숨긴 까닭을 적어 냈다'],late:'{N|이} 실수를 숨기다가 크게 혼났다는 걸 오늘 알았습니다. 내게는 말하지 않았습니다.',lateOk:'{N|이} 예전에 큰 실수를 하나 했다고 말합니다. 혼자 알리고 혼자 고쳤답니다.'},
 far:{t:'석 달짜리 제안',r:['love','sib','col'],hard:5,sign:'{N|이} 지도에서 먼 도시를 찾아보고 있습니다. 내가 보자 화면을 끕니다.',
  tell:e=>[`{N|이} 석 달 동안 먼 도시에 가서 일해 보라는 말을 들었답니다. ${Q(e,'“가면 후회할까, 안 가면 후회할까?”','“가면 후회할까요, 안 가면 후회할까요?”')}`,`{N|이} 비행기표 값을 알아보고 있습니다. 석 달만 와서 일해 달라는 데가 있답니다. ${Q(e,'“대답을 아직 못 했어.”','“대답을 아직 못 했어요.”')}`],
  o:()=>[['가 보라고 한다‖goal',0,'{N|이} 그 말을 듣고 싶었던 건지 아닌지 모르겠다는 얼굴을 했습니다.',{heart:1},7,1,0,'먼 도시에 가 보라고 했다'],['어느 쪽이 더 아쉬울지 묻는다‖ask',0,'{N|이} 종이를 반으로 접어 양쪽에 적었습니다. 한쪽이 훨씬 길었습니다.',{insight:2},5,3,0,'어느 쪽이 더 아쉬운지 같이 따져 봤다'],['가지 않았으면 좋겠다고 한다‖frank',0,'{N|이} 한참 나를 봤습니다. “그렇게 말해 줄 줄은 몰랐네.”'.replace('몰랐네','몰랐는데'),{heart:2},-7,2,0,'가지 않았으면 좋겠다고 말했다']],
  worse:'대답할 날이 이번 주까지랍니다. {N|은} 아직 정하지 못했습니다.',good:['{N|이} 석 달을 다녀왔습니다. 얼굴이 조금 탔고 말이 빨라졌습니다.','먼 도시에서 석 달을 일하고 돌아왔다'],bad:['그 자리는 다른 사람에게 갔답니다. {N|은} 괜찮다고 했습니다. 지도는 아직 책상에 있습니다.','먼 도시에 가는 일은 다른 사람에게 넘어갔다'],late:'{N|이} 좋은 제안을 혼자 고민하다 놓쳤다는 걸 오늘 알았습니다.',lateOk:'{N|이} 먼 도시에 다녀온 사진을 보여 줍니다. 간다는 말은 못 들었습니다.'},
 nurse:{t:'잠을 못 자는 사람',r:['love','col','crew','pal'],hard:8,sign:'{N|이} 서서 졸고 있습니다. 요즘 양말을 짝짝이로 신고 옵니다.',
  tell:e=>[`{N}의 집안 어른이 밤마다 깨서 찾는답니다. ${Q(e,'“나 어제 두 시간 잤어.”','“저 어제 두 시간 잤어요.”')}`,`{N|이} 점심시간마다 집에 다녀옵니다. 집에 돌볼 어른이 있답니다. ${Q(e,'“힘든 건 아닌데 끝이 안 보여.”','“힘든 건 아닌데 끝이 안 보여요.”')}`],
  o:()=>[['하루 대신 봐 주겠다고 한다‖care',0,'{N|이} 농담인 줄 알았답니다. 날짜를 정하자 그제야 고맙다고 합니다.',{heart:3},3,3,1,'하루 대신 집안 어른을 돌봐 주기로 약속했다'],['도와주는 곳을 같이 찾는다‖check',0,'신청서를 네 장 썼습니다. 그중 하나는 {N|이} 있는 줄도 몰랐던 것입니다.',{insight:1},7,2,0,'돌봄을 도와주는 곳을 같이 찾았다'],['쉬엄쉬엄하라고 한다‖ease',0,'{N|이} 웃었습니다. 어떻게 하면 되는지는 둘 다 몰랐습니다.',{},0,-1,0,'쉬엄쉬엄하라고 말했다']],
  day:['대신 가는 날','{N} 대신 집안 어른을 돌보기로 한 날입니다.','어른은 나를 {N|이}라고 불렀습니다. 저녁에 돌아온 {N|은} 오랜만에 낮잠을 잤다고 했습니다.'.replace('{N|이}라고','다른 이름으로'),'하루 대신 집안 어른을 돌봤다'],worse:'{N|이} 냄비를 태웠답니다. 불을 켜 놓고 잠이 들었답니다.',
  good:['낮에 어른을 돌봐 주는 곳에 자리가 났습니다. {N|이} 여덟 시간을 잤다고 문자를 보냈습니다.','낮에 돌봐 주는 곳을 구했다'],bad:['{N|이} 계단에서 쓰러져 며칠 입원했습니다. 침대에 누워서도 집에 전화를 합니다.','잠을 못 자다 쓰러져 며칠 입원했다'],late:'{N|이} 밤마다 어른을 돌보다 쓰러졌었다는 걸 오늘 알았습니다.',lateOk:'{N|이} 몇 달 동안 밤마다 어른을 돌봤다는 걸 오늘 알았습니다. 졸던 까닭을 이제 알겠습니다.'},
 rift:{t:'말을 안 하는 두 사람',r:['mom','sib','crew'],two:1,hard:6,sign:'{N|과} {O|이} 서로 다른 데를 봅니다. 둘 다 아무 일 없다고 합니다.',
  tell:e=>[`{N|이} {O|과} 석 주째 말을 안 한답니다. 까닭을 묻자 {O}에게 물어보라고 합니다.`,`{N|이} {O|이} 한 말을 그대로 옮깁니다. 목소리까지 흉내 냅니다. ${Q(e,'“네가 들어도 심하지?”','“듣기에도 심하죠?”')}`],
  o:()=>[['두 사람 얘기를 따로 듣는다‖ask',0,'두 사람은 같은 날을 다르게 기억하고 있었습니다. 서운한 날짜만 같았습니다.',{insight:2},7,2,0,'두 사람 얘기를 따로 들었다'],['둘을 한자리에 부른다‖bold',0,'{N|과} {O|이} 한 식탁에 앉았습니다. 처음 10분은 숟가락 소리만 났습니다.',{stress:2},'dice',1,0,'두 사람을 한자리에 불렀다'],['{N} 편을 든다‖gain',0,'{N|이} 그것 보라고 했습니다. 이 말은 저녁에 {O}에게도 들어갔습니다.',{},-5,3,0,'한쪽 편을 들었다'],['둘이 풀 일이라고 한다‖ease',0,'{N|이} 알았다고 했습니다. 표정은 몰랐던 사람 같았습니다.',{},0,-1,0,'둘이 풀 일이라고 했다']],
  worse:'{N|이} {O|이} 오는 날에는 나가 있는답니다.'.replace('있는답니다','있는다고 합니다'),good:['{N|과} {O|이} 다시 말을 합니다. 누가 먼저 했는지는 둘 다 자기라고 합니다.','두 사람이 다시 말을 하게 됐다'],bad:['{N|과} {O|은} 이제 꼭 필요한 말만 합니다. 서로를 부를 때 이름을 쓰지 않습니다.','두 사람은 꼭 필요한 말만 하는 사이가 됐다'],late:'{N|과} {O|이} 크게 다퉜었다는 걸 오늘 알았습니다. 아직도 서먹하답니다.',lateOk:'{N|과} {O|이} 한동안 말을 안 했다는 걸 오늘 들었습니다. 지금은 둘이 같이 웃습니다.'},
 worn:{t:'문 앞에서 돌아간 날',r:['sib','love','crew','col','pal'],hard:12,sign:'{N}의 얼굴이 어둡습니다. 물으면 잠을 못 잤다고만 합니다.',
  tell:e=>[`{N|이} 아침에 일터 문 앞까지 갔다가 그냥 돌아온 날이 세 번이랍니다. ${Q(e,'“들어갈 수가 없더라고.”','“들어갈 수가 없었어요.”')}`,`{N|이} 요즘 아무것도 재미가 없답니다. 좋아하던 것도 안 한답니다. ${Q(e,'“나 이상한 거 아니지?”','“저 이상한 거 아니죠?”')}`],
  o:()=>[['오래 걸으면서 듣기로 한다‖ask',0,'이번 주말로 정했습니다. {N|이} 운동화가 어디 있는지 모르겠다고 했습니다.',{heart:2},3,2,1,'같이 걸으면서 얘기를 듣기로 약속했다'],['병원에 가 보자고 한다‖check',0,'첫 예약은 내가 전화해서 잡았습니다. {N|이} 이런 데는 처음이라고 했습니다.',{insight:1},7,1,0,'병원에 가 보자고 했다'],['며칠 푹 쉬라고 한다‖care',0,'{N|이} 사흘을 내리 잤답니다. 나흘째에는 창문을 열었답니다.',{heart:1},4,1,0,'푹 쉬라고 했다'],['다들 그렇게 산다고 한다‖ease',0,'{N|이} 그렇겠지, 하고 말을 멈췄습니다. 그 뒤로 다른 얘기만 했습니다.'.replace('그렇겠지, 하고','고개를 끄덕이고'),{stress:2},-5,-4,0,'다들 그렇게 산다고 말했다']],
  day:['걷기로 한 날',['{N|과} 오래 걷기로 한 날입니다.','{N|이} 운동화를 새로 꺼냈습니다. 오늘 같이 걷기로 했습니다.'],'한 시간은 아무 말이 없었습니다. 다리를 건널 때부터 {N|이} 말을 시작했습니다.','같이 걸으면서 얘기를 들었다'],worse:'{N}에게서 답장이 안 온 지 열흘입니다. 전화는 받지 않습니다.',
  good:['{N|이} 요즘은 아침에 일어나진답니다. 어제는 먼저 웃긴 얘기를 했습니다.','다시 아침에 일어나게 됐다'],bad:['{N|이} 출근길에 주저앉았습니다. 의사가 한 달은 아무것도 하지 말라고 했답니다.','출근길에 주저앉아 한 달을 쉬었다'],late:'{N|이} 한 달 동안 아무것도 못 하고 누워 있었다는 걸 오늘 알았습니다.',lateOk:'{N|이} 한동안 많이 힘들었다고 합니다. 이제는 괜찮아서 말하는 거랍니다.'}
};
const EX=['컴퓨터 자격증 시험','피아노 급수 시험','한국사 시험','제과 자격증 시험','외국어 시험'],ex=e=>EX[e.k%EX.length];
/* what they have of me */
const of=(o,id)=>(o.N??={})[id]??={T:0,mem:[],done:[]},tr=(o,e,d)=>{const x=of(o,e.w.who);x.T=cap(x.T+d,-10,12);return {act:{near:{id:e.w.who,r:e.w.r,n:d}}}};
const mem=(o,e,n,k)=>{const x=of(o,e.w.who);x.mem.push([n,k,e.mt]);if(x.mem.length>8)x.mem.shift()};
const was=(o,e)=>of(o,e.w.who).mem.filter(m=>m[2]!==e.mt).at(-1);
/* the last thing between us, said once at the head of a new matter */
const MEM=(o,e)=>{const w=was(o,e);return !w?'':w[1]==='kept'?'지난번에는 내가 약속을 지켰습니다. ':w[1]==='came'?'지난번에는 내가 하던 일을 놓고 갔습니다. ':w[1]==='broke'?'지난번에는 내가 약속을 지키지 못했습니다. ':w[1]==='cold'?'지난번에는 내 말에 입을 닫았던 사람입니다. ':''};
const near=(env,id)=>env.near?.find(x=>x.id===id),open_=o=>o.E.filter(e=>e.s==='near'&&!e.end);
const WGT={mom:1.2,dad:.9,sib:1,love:1.5,col:.8,crew:.8,pal:.7};
function seek(o,n,env){if(env.stage!=='w'||!env.near?.length)return;o.nc??=n+2+Math.floor(hash(o.seed,'nc0')*4);if(o.nc>n||open_(o).length>=2)return;const busy=new Set(open_(o).flatMap(e=>[e.w.who,e.w.ot])),C=[];
 for(const x of env.near){if(busy.has(x.id))continue;const N=of(o,x.id);for(const k in M){const z=M[k];if(!z.r.includes(x.r)||N.done.some(d=>d[0]===k&&n-d[1]<150))continue;let ot=null;if(z.two){const Y=env.near.filter(y=>y.id!==x.id&&!busy.has(y.id)&&(x.r==='crew'?y.r==='crew':['mom','sib','dad'].includes(y.r)));if(!Y.length)continue;ot=Y[Math.floor(hash(o.seed,'ot',n,x.id)*Y.length)]}
  const seen=o.cm?.[k]||0;C.push([x,k,ot,(WGT[x.r]||.5)/(1+seen)/env.near.filter(y=>y.r===x.r).length])}}
 o.nc=n+11+Math.floor(hash(o.seed,'nc',n)*13);if(!C.length)return;let t=C.reduce((a,c)=>a+c[3],0)*hash(o.seed,'nw',n),P=C[0];for(const c of C)if((t-=c[3])<0){P=c;break}
 const [x,k,ot]=P;/* what was done long ago weighs less */of(o,x.id).T=Math.round(of(o,x.id).T*.7);const z=M[k],N=of(o,x.id),e={i:++o.n,s:'near',w:{who:x.id,r:x.r,nm:x.nm,...(ot?{ot:ot.id,on:ot.nm}:{})},mt:k,k:Math.floor(hash(o.seed,'ek',n)*30),p:50+Math.round(hash(o.seed,'ep',n)*22),g:+(hash(o.seed,'grit',x.id)*.6+hash(o.seed,'g',n)*.4).toFixed(2),hp:0,n,c:[],nx:n,seen:{}};
 N.done.push([k,n]);if(N.done.length>12)N.done.shift();(o.cm??={})[k]=(o.cm[k]||0)+1;const w=was(o,e);
 /* told, or kept back: it rests on how close we are, on what I did last time, and on how hard this one is to say */
 e.hid=x.v+N.T*5-z.hard-(w?.[1]==='broke'?24:w?.[1]==='cold'?14:0)+hash(o.seed,'tell',n)*44<64?1:0;e.f0=note(o,e,n,x.id,null,'began',null,[],null);o.E.push(e);if(!e.hid){e.sc='tell';mark(o,e)}}
const mark=(o,e)=>{const c=o.cn??={},k=e.sc==='tell'?'n:'+e.mt:'n:'+e.sc;e.vn=c[k]||0;c[k]=e.vn+1};
function step(o,e,n,env){if(e.sc&&near(env,e.w.who))return;const s0=e.sc;walk(o,e,n,env);if(e.sc&&!s0)mark(o,e)}
function walk(o,e,n,env){const x=near(env,e.w.who);if(!x||e.w.ot&&!near(env,e.w.ot)){e.end='apart';e.sc=null;delete e.pr;return}
 const r=k=>hash(o.seed,'nr',k,e.i,n);
 if(e.mt==='back'){return}
 if(!e.over){e.p=cap(e.p+(.52-e.g)*9+(r('d')-.5)*9+(n-e.n>5?(e.p-54)*.07:0)-e.hp,0,110);if(e.hp){e.hp=+(e.hp*.84).toFixed(2);if(Math.abs(e.hp)<.6)e.hp=0}
  /* it is over: what came of it is a fact, whether I am told or not */
  if(e.p<=15||e.p>=100){e.over=e.p<=15?'good':'bad';e.fz=note(o,e,n,e.w.who,null,e.over,null,[e.f0],null);if(e.pr){delete e.pr;if(!e.hid)e.un=1}if(e.hid){if(r('hear')<(e.over==='bad'?.75:.45)){e.nx=n+1+Math.floor(r('l')*4);e.wait=1}else e.end='unknown'}else e.sc=e.over;return}}
 if(e.wait){if(n>=e.nx){e.wait=0;e.sc='late'}return}
 if(e.pr){if(n>=e.pr.n)e.sc='due';return}
 if(e.hid){if(!e.seen.seen&&e.p>=58&&n-e.n>=2&&r('see')<.16+(env.insight||40)*.002){e.seen.seen=n;e.sc='seen'}else if(e.asked&&n>=e.nx&&r('say')<.3){e.hid=0;e.sc='tell'}return}
 if(!e.seen.worse&&e.p>=82&&n-(e.last??n)>=2){e.seen.worse=n;e.sc='worse'}}
const S_=(n,t,q,o)=>({n,t:t.replace(/ +/g,' ').trim(),q,o:o.filter(Boolean)});
const say=(o,e,n,a,x)=>{note(o,e,n,'me',e.w.who,a,null,e.f0?[e.f0]:[],x);e.last=n};
const end=(e,k)=>{e.end=k;return e};
/* the answers to a matter: what is done weighs on it for some months, and on them for longer */
const answers=(o,e,n)=>M[e.mt].o(e,n).map(([l,cost,res,fx,help,T,pr,fact])=>[sub(e,l),cost,sub(e,res),fx,()=>{if(help==='dice')help=hash(o.seed,'dice',e.i)<.55+e.g*.2?9:-7;e.hp=help;if(pr)e.pr={n:n+1,by:n+3};learn(o,e.f0,n,`‘${M[e.mt].t}’ 얘기를 들었다`,'told');say(o,e,n,pr?'promised':help<0?'cold word':'helped',fact);if(help<0&&T<0)mem(o,e,n,'cold');if(e.mt==='rift'&&/편을 든다/.test(l)){const y=of(o,e.w.ot);y.T=cap(y.T-4,-10,12)}return tr(o,e,T)}]);
const sub=(e,x)=>String(x).replace(/\{O(?:\|([^}]))?\}/g,(_,p)=>{const w=e.w.on||'';return w+(p?({이:['이','가'],은:['은','는'],을:['을','를'],과:['과','와']})[p][jong(w)?0:1]:'')});
const who=e=>e.w.nm;
const SC={
 tell:(o,e,n)=>S_(M[e.mt].t,MEM(o,e)+sub(e,pick(e,M[e.mt].tell(e))),'{N}에게 어떻게 할까요?',answers(o,e,n)),
 seen:(o,e,n)=>S_('말하지 않는 것',sub(e,M[e.mt].sign)+(was(o,e)?.[1]==='broke'?' 지난번 약속을 못 지킨 뒤로 {N|은} 내게 이런 얘기를 잘 하지 않습니다.':''),'어떻게 할까요?',[
  ['무슨 일인지 먼저 묻는다‖ask',0,of(o,e.w.who).T>=-3?pick(e,['{N|이} 한참 망설였습니다. “나중에 말할게요.”'.replace('나중에 말할게요',Q(e,'나중에 말할게','나중에 말할게요')),'{N|이} 아무것도 아니라고 했습니다. 그런데 자리를 뜨지는 않았습니다.','{N|이} 웃으면서 말을 돌렸습니다. 저녁에 자려는데 문자가 왔습니다. ‘아까는 미안.’'.replace('아까는 미안',Q(e,'아까는 미안','아까는 미안해요'))]):'{N|이} 말했습니다. '+Q(e,'“이제 와서?”','“이제 와서요?”'),{heart:2},()=>{learn(o,e.f0,n,'무슨 일이 있는 것 같았다','own');say(o,e,n,'asked','무슨 일이 있는지 먼저 물었다');e.asked=1;e.nx=n+1;return tr(o,e,2)}],
  ['말해 줄 때까지 기다린다‖care',0,pick(e,['평소처럼 밥 얘기만 했습니다. {N|이} 나를 한 번 더 봤습니다.','묻지 않고 옆에 앉아 있었습니다. {N|이} 먼저 일어났습니다.']),{stress:1},()=>{learn(o,e.f0,n,'무슨 일이 있는 것 같았다','own');say(o,e,n,'waited','말해 줄 때까지 기다리기로 했다');if(of(o,e.w.who).T>=2){e.asked=1;e.nx=n+2}return tr(o,e,0)}],
  ['다른 사람에게 물어본다‖check',0,'대충 무슨 일인지 들었습니다. 이튿날 {N|이} 말했습니다. '+Q(e,'“나한테 물어보지.”','“저한테 물어보시지.”'),{insight:1,stress:2},()=>{learn(o,e.f0,n,`‘${M[e.mt].t}’ 얘기를 들었다`,'told');say(o,e,n,'went round','다른 사람에게 물어 알아냈다');e.hid=0;e.hp=2;e.last=n;return tr(o,e,-2)}]]),
 due:(o,e,n)=>{const d=M[e.mt].day,late=n>=e.pr.by;return S_(d[0],sub(e,Array.isArray(d[1])?d[1][Math.floor(hash(o.seed,'dw',e.i)*d[1].length)]:d[1])+(late?' 정한 날은 벌써 지났습니다.':''),'어떻게 할까요?',[
  ['약속대로 간다‖care',0,sub(e,d[2]),{heart:3,stress:-2},()=>{delete e.pr;e.hp=10;say(o,e,n,'kept',d[3]);mem(o,e,n,'kept');return tr(o,e,4)},1],
  late?null:['다음 달로 미룬다‖ease',0,pick(e,['{N|이} 괜찮다고 했습니다. 대답이 너무 빨랐습니다.','{N|이} 바쁜 거 안다고 했습니다. 이미 옷을 갈아입은 뒤였습니다.']),{stress:2},()=>{e.pr.n=n+1;note(o,e,n,'me',null,'put off',null,[e.f0],'약속을 다음 달로 미뤘다');return tr(o,e,-1)}],
  ['못 간다고 솔직하게 말한다‖frank',0,'{N|이} 알았다고 했습니다. 그날은 혼자 갔답니다.'.replace('그날은 혼자 갔답니다.',['lonely','worn'].includes(e.mt)?'그 얘기는 더 꺼내지 않았습니다.':'그 일은 혼자 했답니다.'),{stress:3},()=>{delete e.pr;say(o,e,n,'called off','약속을 못 지키겠다고 말했다');return tr(o,e,-2)}],
  late?['그냥 넘어간다‖hide',0,'{N|도} 그 얘기를 꺼내지 않았습니다.'.replace('{N|도}',who(e)+'도'),{stress:4},()=>{delete e.pr;e.hp=-3;say(o,e,n,'broke','약속을 지키지 않고 넘어갔다');mem(o,e,n,'broke');return tr(o,e,-5)}]:null])},
 worse:(o,e,n)=>S_('더 무거워진 일',sub(e,M[e.mt].worse)+(has(o,e,'cold word')?' 내가 한 말을 {N|은} 기억하고 있을 겁니다.':''),'지금 무엇을 할까요?',[
  ['하던 일을 놓고 간다‖care',0,pick(e,['{N|이} 문을 열고 한참 서 있었습니다. 저녁은 배달로 먹었습니다.','{N|이} 왜 왔냐고 했습니다. 그러고는 의자를 하나 더 꺼냈습니다.','밤 열한 시에 도착했습니다. 불이 다 켜져 있었습니다.']),{heart:4,stress:2},()=>{e.hp=13;say(o,e,n,'came','하던 일을 놓고 보러 갔다');mem(o,e,n,'came');return tr(o,e,5)},1],
  ['할 수 있는 일을 하나씩 적는다‖check',0,pick(e,['전화로 한 시간 동안 다섯 가지를 적었습니다. {N|이} 첫 번째부터 해 보겠다고 했습니다.','종이에 적고 보니 오늘 할 수 있는 건 하나였습니다. {N|이} 그 하나를 했습니다.']),{insight:2,stress:2},()=>{e.hp=8;say(o,e,n,'helped','할 일을 하나씩 같이 적었다');return tr(o,e,2)}],
  ['내가 할 수 있는 건 다 했다고 한다‖hide',0,'{N|이} 알겠다고 했습니다. 더 묻지는 않았습니다.',{stress:5},()=>{e.hp=-3;say(o,e,n,'cold word','할 수 있는 건 다 했다고 말했다');mem(o,e,n,'cold');return tr(o,e,-4)}]]),
 good:(o,e,n)=>S_('끝난 걱정',(e.un?'같이 하기로 한 날이 오기 전에 일이 풀렸습니다. ':'')+sub(e,M[e.mt].good[0]),'{N}에게 뭐라고 할까요?',[
  ['그럴 줄 알았다고 한다‖ease',0,pick(e,['{N|이} 거짓말하지 말라고 했습니다. 둘 다 웃었습니다.','{N|이} 나도 그럴 줄 알았으면 덜 울었겠다고 했습니다.','{N|이} 어깨를 한 번 쳤습니다. 꽤 아팠습니다.']),{stress:-5},()=>fin(o,e,n,1)],
  [e.mt==='far'?'가 보니 어땠는지 묻는다‖ask':e.mt==='wish'?'어떻게 해냈는지 묻는다‖ask':'어떻게 버텼는지 묻는다‖ask',0,pick(e,has(o,e,'kept')||has(o,e,'came')?['{N|이} 내가 온 날부터 조금 나아졌다고 했습니다. 처음 듣는 얘기였습니다.','{N|이} 그날 같이 있어 준 게 컸다고 했습니다.']:['{N|이} 하루씩만 생각했답니다. 그 말을 수첩에 적어 뒀습니다.','{N|이} 모르겠다고 했습니다. 지나고 보니 지나 있었답니다.']),{heart:3,stress:-3},()=>fin(o,e,n,2)]]),
 bad:(o,e,n)=>S_('남은 일',(e.un?'같이 하기로 한 날이 오기 전에 일이 터졌습니다. ':'')+sub(e,M[e.mt].bad[0]),'어떻게 할까요?',[
  ['곁에 있어 준다‖care',0,pick(e,['해 줄 수 있는 말이 없었습니다. {N|이} 말 안 해도 된다고 했습니다.','{N|이} 잠든 뒤에도 조금 더 앉아 있었습니다.','{N|이} 귤을 까서 반을 줬습니다. 그날은 그걸로 됐습니다.']),{heart:4,stress:2},()=>{const z=fin(o,e,n,4,'곁에 있었다');return z},1],
  ['앞으로 할 일을 같이 정한다‖check',0,pick(e,['{N|이} 첫 줄에 ‘밥 먹기’라고 적었습니다.','셋을 적고 하나를 지웠습니다. {N|이} 둘이면 할 만하다고 했습니다.']),{insight:2},()=>fin(o,e,n,2,'앞으로 할 일을 같이 정했다')],
  has(o,e,'cold word')?['내가 한 말이 잘못이었다고 한다‖frank',0,'{N|이} 한참 뒤에 말했습니다. '+Q(e,'“그 말 듣고 좀 울었어.”','“그 말 듣고 좀 울었어요.”'),{heart:3,stress:3},()=>fin(o,e,n,4,'내가 한 말이 잘못이었다고 했다')]:null]),
 late:(o,e,n)=>S_('나중에 안 일',sub(e,e.over==='bad'?M[e.mt].late:M[e.mt].lateOk)+(['broke','cold'].includes(was(o,e)?.[1])?Q(e,' “말하면 바쁘다고 할 것 같아서.”',' “바쁘실 것 같아서 말 안 했어요.”'):Q(e,' “걱정할까 봐 말 안 했지.”',' “걱정하실까 봐 말 안 했어요.”')),'{N}에게 뭐라고 할까요?',[
  ['몰라서 미안하다고 한다‖care',0,pick(e,['{N|이} 미안할 일은 아니라고 했습니다. 그래도 손을 빼지는 않았습니다.','{N|이} 다음에는 말하겠다고 했습니다.']),{heart:3,stress:3},()=>fin(o,e,n,3,'나중에 알고 미안하다고 했다')],
  ['왜 말하지 않았냐고 한다‖frank',0,'{N|이} 되물었습니다. '+Q(e,'“말할 틈이 있었어?”','“말할 틈이 있었나요?”')+' 언제가 마지막으로 본 날인지 바로 떠오르지 않았습니다.',{stress:5},()=>fin(o,e,n,-2,'왜 말하지 않았냐고 따졌다')],
  ['지금이라도 보러 간다‖goal',0,pick(e,['다 지난 일이라 할 게 없었습니다. {N|이} 온 김에 밥이나 먹고 가라고 했습니다.','{N|이} 정말 왔냐고 두 번 물었습니다.']),{heart:4},()=>fin(o,e,n,4,'늦게라도 보러 갔다'),1]]),
 /* somebody I was good to, when it is I who cannot sleep */
 back:(o,e,n)=>{const w=of(o,e.w.who).mem.filter(m=>m[1]==='kept'||m[1]==='came').at(-1);return S_('먼저 온 사람',`${pick(e,['퇴근하려는데 {N|이} 기다리고 있습니다.','{N|이} 밤늦게 문을 두드립니다. 근처까지 왔다가 불빛을 봤답니다.','{N|이} 말도 없이 들렀습니다. 손에 봉지가 들려 있습니다.'])} ${w?`${yearOf(w[0])}년에 내가 가 줬던 사람입니다. `:''}${Q(e,'“이번엔 네 차례야. 앉아.”','“이번엔 제 차례예요. 앉으세요.”')}`,'어떻게 할까요?',[
  ['요즘 힘들다고 말한다‖frank',0,pick(e,['{N|이} 아무 해결책도 말하지 않았습니다. 그냥 끝까지 들었습니다.','말하고 나니 별것 아닌 것도 있고 정말 큰 것도 있었습니다. {N|이} 큰 것만 다시 물었습니다.']),{stress:-15,heart:2},()=>{say(o,e,n,'was heard','힘든 날 먼저 찾아와 얘기를 들어 줬다');end(e,'back');return tr(o,e,2)}],
  ['그냥 같이 있는다‖ease',0,'{N|과} 텔레비전을 켜 놓고 둘 다 보지 않았습니다. 그날은 잠이 왔습니다.',{stress:-11},()=>{say(o,e,n,'was kept company','힘든 날 먼저 찾아와 같이 있어 줬다');end(e,'back');return tr(o,e,1)}],
  ['괜찮다고 한다‖hide',0,'{N|이} 믿지 않는 얼굴로 봉지를 두고 갔습니다. 안에 귤과 쪽지가 있었습니다.'.replace('봉지를 두고 갔습니다. 안에 귤과 쪽지가 있었습니다.','알았다고 했습니다. 십 분 뒤에 밥 사진이 하나 왔습니다.'),{stress:-4},()=>{say(o,e,n,'said I was fine','힘든 날 괜찮다고 말했다');end(e,'back');return tr(o,e,0)}]])}
};
/* over, and told: the outcome becomes something I know */
function fin(o,e,n,T,x){const z=M[e.mt];learn(o,e.f0,n,`‘${z.t}’ 얘기를 나중에 들었다`,'told');learn(o,e.fz,n,z[e.over][1],'told');if(x)say(o,e,n,'after',x);end(e,e.over);return tr(o,e,T)}
const seekAll=(o,n,env)=>{seek(o,n,env);/* the other way round */if(env.stage==='w'&&env.stress>=68&&(o.bk||0)<=n&&!open_(o).some(e=>e.mt==='back')){const W=(env.near||[]).filter(x=>of(o,x.id).T>=5&&of(o,x.id).mem.some(m=>m[1]==='kept'||m[1]==='came')&&!open_(o).some(e=>e.w.who===x.id));if(W.length){const x=W[Math.floor(hash(o.seed,'bk',n)*W.length)],e={i:++o.n,s:'near',w:{who:x.id,r:x.r,nm:x.nm},mt:'back',k:0,n,c:[],nx:n,seen:{},sc:'back'};e.f0=0;o.E.push(e);mark(o,e);o.bk=n+80+Math.floor(hash(o.seed,'bk2',n)*50)}}
 /* what I never heard of is not kept for ever */if(o.E.length>40)o.E=o.E.filter(e=>!(e.s==='near'&&['unknown','apart'].includes(e.end)&&!o.F.some(f=>f.k&&e.c.includes(f.i))))};
/* the last page: two things that happened, in the order they did */
function close(o,e){const F=o.F.filter(f=>e.c.includes(f.i)&&f.k&&f.i!==e.f0),a=F.find(f=>['kept','came','was heard','was kept company'].includes(f.a))||F.find(f=>['broke'].includes(f.a))||F.find(f=>f.a==='after')||F.find(f=>f.by==='me'),z=F.find(f=>f.i===e.fz);if(!a)return '';const N=who(e);
 if(e.mt==='back')return `${N}${jong(N)?'이':'가'} ${yearOf(a.n)}년, ${a.x}.`.replace('힘든 날 괜찮다고 말했다','찾아왔지만 나는 괜찮다고만 했다');
 return `${yearOf(a.n)}년, ${a.a==='broke'?`${N}에게 한 ${a.x}`:e.mt==='rift'?`${WA(N)} ${e.w.on} 일로 ${a.x}`:`${N}의 ‘${M[e.mt].t}’ 때 ${a.x}`}.${z&&a.a!=='after'?` ${z.x}.`:''}`}
L.add('near',{step,SC,seek:seekAll,close,name:e=>e.w.nm,label:'내 주변 사람'});
const api={M,SC,step,seek:seekAll,close,of,ex};if(NODE){module.exports=api;return}
/* ================= who is in my life, on the screen ================= */
const T=()=>S.turn,C=()=>root.VerdictCircle,Pa=()=>root.VerdictParents,K=()=>root.VerdictKin?.state?.(),Lv=()=>root.VerdictLove?.state?.(),Cw=()=>T()?.cw?.p||[];
const COL={judge:['munjeong','sangwoo','chaewon','eunbyeol'],pros:['sechan','narae'],law:['sori']},MATES=()=>root.VerdictMates?.MATES||[];
const ROLE={mom:'우리 엄마',dad:'우리 아빠',sib:'우리 집',love:'내 사람',col:'같이 일하는 사람',pal:'친구',crew:'함께 일하는 사람'};
function list(){const t=T(),R=[],k=C()?.state?.();if(!t||t.pre||!k)return R;const kn=K(),lv=Lv(),job=root.VerdictWorkPlay?.job()||'judge',add=(id,r,nm,v,f)=>{if(nm&&!R.some(x=>x.id===id))R.push({id,r,nm,v:Math.round(v),f})};
 const F=Pa()?.faces?.()||[],fc=n=>F.find(x=>x[1]===n)?.[0];if(Pa()?.momHere())add('mom','mom','엄마',kn?.mom.v??62,fc('엄마'));if(Pa()?.dadHere())add('dad','dad','아빠',(kn?.mom.v??62)-6,fc('아빠'));
 if(kn)add('sib','sib','동생',kn.sib.v,'');
 if(lv&&lv.v>=45){const id=lv.id;add('l:'+id,'love',root.VerdictLove.name(),lv.v,root.VerdictPrologue.lface(id))}
 const here=id=>k.met?.[id]&&!k.gone?.[id]&&!k.bye?.[id]&&!k.left?.[id]&&id!==lv?.id&&id!==t.l2?.id&&C().PEOPLE[id];
 for(const id of COL[job]||COL.law)if(here(id))add(id,'col',C().PEOPLE[id][0],k.v[id]||0,C().PEOPLE[id][2]);
 for(const id of ['jaeha','haneul',...MATES()])if(here(id)&&(k.v[id]||0)>=25)add(id,'pal',C().PEOPLE[id][0],k.v[id],C().PEOPLE[id][2]);
 for(const p of Cw())if(t.m-p.m>=6)add('cw:'+p.id,'crew',p.nm,28+p.v*11,p.f);
 return R}
const faceOf=e=>list().find(x=>x.id===e.w.who)?.f||e.w.f||'';
const card=e=>{const f=e.w.who==='sib'?'':faceOf(e);return {html:`<img src="./art/people/${f||'m1-4'}.webp" alt="">`,n:e.w.nm,r:ROLE[e.w.r]}};
/* how it stands between us is kept where it always was: one book, not two */
function apply({id,r,n}){if(!n)return;const t=T(),kn=K(),k=C()?.state?.();if(r==='mom'||r==='dad'){if(kn?.mom)kn.mom.v=cap(kn.mom.v+n*1.5,0,100)}else if(r==='sib'){if(kn?.sib){kn.sib.v=cap(kn.sib.v+n*2,0,100);kn.sib.last=t.m}}else if(r==='love')root.VerdictLove?.warm(n*1.5);else if(r==='crew'){const p=Cw().find(p=>'cw:'+p.id===id);if(p&&Math.abs(n)>=3)p.v=cap(p.v+Math.sign(n),0,5)}else if(k&&!k.gone?.[id])C().bump(k,id,n*1.5,t.m)}
root.VerdictOpenNear={...api,list,card,face:e=>card(e).html.match(/people\/([^.]+)/)?.[1],apply};
})(typeof window!=='undefined'?window:globalThis);
