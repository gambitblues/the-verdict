/* v16.18 the people one works a case with (planner, 2026-12-30: "그럼 변호사는 의뢰인과 미팅도 하고 검사는 형사들과 미팅도 하나?" · "응 만들어줘").
 *  prosecutor  a detective brings the case and says what they think. Four kinds of detective and an old friend; the same ones come again for twenty years, then others.
 *              How I speak to them moves their trust (S.turn.wk.det[id] = {v, n}): who trusts me brings a record nobody asked for, who does not brings whatever is at hand.
 *              Being sure is not being right: how often their first word hits is `eye`, never told on the screen.
 *  lawyer      the client sits across from me. Five tempers, three ways to talk; only the way that fits this temper, or the right record in hand, brings out what was hidden.
 * Pure rules and words; the screens are in work_play.js. Tested by tests/meet.test.cjs and tests/counsel.mjs. */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ================= detectives: [name, face, kind, first month, last month] of the career ================= */
const DET={
 maeng:['맹도철','m2-15','sure',0,250],yeo:['여은선','f2-19','slow',0,230],chu:['추경모','m2-2','rush',0,280],bong:['봉하진','f2-25','green',0,999],
 pyo:['표미란','f2-15','sure',251,999],ma:['마현석','m2-20','slow',231,999],ki:['기대호','m2-18','rush',281,999],bin:['빈승우','m2-24','green',120,999],
 sechan:['박세찬','m1-0','pal',24,400]};
/* eye: how often the record they name is one that shows it. likes: how the three ways of speaking sit with them, trust gained */
const KIND={sure:{eye:.45,likes:[6,-5,-7]},slow:{eye:.88,likes:[1,7,-5]},rush:{eye:.4,likes:[-4,-1,6]},green:{eye:.62,likes:[8,3,-6]},pal:{eye:.8,likes:[4,6,-3]}};
/* who brings it. pal: is 세찬 somebody I know */
const who=(seed,n,r,pal)=>{const L=Object.keys(DET).filter(k=>r>=DET[k][3]&&r<=DET[k][4]&&(k!=='sechan'||pal)),w=k=>k==='sechan'?.8:k==='bong'&&r>200?.5:1;let u=hash(seed,'det',n)*L.reduce((a,k)=>a+w(k),0);for(const k of L)if((u-=w(k))<0)return k;return L[0]};
const START=50,step=(v,d)=>cap((v??START)+d,0,100),mood=v=>v>=66?'near':v<=32?'cold':'plain';
/* after the case. g is the grade of counsel.js: they remember whether I stood by their work */
const outcome=(kind,g,v)=>g==='S'||g==='A'?v==='drop'||v==='defer'?{sure:-5,slow:3,rush:-2,green:2,pal:2}[kind]:6:g==='T'?-2:g==='L'?-3:g==='F'?v!=='charge'&&v!=='less'?-8:-2:g==='B'?-2:0;
/* which record they leaned on: one that shows it as often as their eye is good, otherwise one that only seems to */
const leans=({all,shows,kind,seed})=>{const good=all.filter(shows),bad=all.filter(x=>!shows(x)),L=hash(seed,'eye')<KIND[kind].eye?good.length?good:bad:bad.length?bad:good;return L[Math.floor(hash(seed,'ln')*L.length)]};
/* the first word, by kind; the friend and the careful one do not say what they do not know */
const SAY={
 sure:['이 사람 맞습니다. 제가 이 일을 이십 년 했습니다.','얼굴 보자마자 알았습니다. 말이 너무 술술 나와요.','더 볼 것도 없습니다. 현장에 있던 사람이 누구겠습니까.','거짓말하는 사람은 물을 자주 마십니다. 세 잔 마시더군요.','틀리면 제가 책임지겠습니다. 틀린 적은 없습니다.','신고한 분 우는 걸 보셨어야 합니다. 이건 넘기셔야 해요.'],
 slow:['아직 두 가지가 안 맞습니다. 그 두 가지를 적어 왔어요.','저는 모르겠습니다. 모르겠다는 말을 하려고 왔습니다.','기록을 날짜순으로 다시 묶었습니다. 순서가 바뀌니 다르게 보이더군요.','현장에 네 번 갔습니다. 갈 때마다 하나씩 더 보였어요.','이 사람 말이 다 맞을 수도 있고 다 틀릴 수도 있습니다. 확인할 게 남았어요.','제가 틀릴 수 있으니 이 부분은 직접 봐 주세요.'],
 rush:['오늘 이거 말고 네 건이 더 있습니다. 빨리 정해 주시면 좋겠어요.','서류는 다 갖췄습니다. 도장만 찍으시면 됩니다.','비슷한 사건 많이 해 봤습니다. 다 그런 식이에요.','인사철 전에 끝내고 싶습니다. 솔직히 말씀드리는 겁니다.','조사할 만큼 했습니다. 더 해도 똑같을 겁니다.','밖에 차 세워 놨습니다. 십 분이면 되죠?'],
 green:['저… 혼자 맡은 게 처음이라서요. 빠진 게 있으면 말씀해 주세요.','팀장님은 된다고 하셨는데 저는 자꾸 한 군데가 걸려요.','기록을 세 번 세었는데 쪽수가 하나 비었습니다. 제가 다시 찾을게요.','그 사람이 울어서 저도 잠깐 말을 못 했습니다. 그건 안 적었어요.','제가 받아 적은 말이 맞는지 다시 들어 봤습니다. 한 글자 틀렸더라고요.','선배들은 이런 건 금방 정한다던데요. 저는 어젯밤에 못 잤습니다.'],
 pal:['야, 아니, 검사님. 신발 끈 묶고 왔으니까 뭐든 시키세요.','너한테 가져오는 거라서 두 번 확인했어. 그래도 네가 봐.','잡은 건 난데, 맞는 사람을 잡았는지는 네가 봐 줘야지.','대학 때 네가 그랬잖아. 몇 시였는지부터 물으라고. 그래서 물었어.','친구라고 봐주면 안 된다. 틀렸으면 틀렸다고 해.','밥은 먹었냐. 이건 밥 먹고 볼 사건이 아니라서.']};
/* the ways of speaking: [button, what comes back by kind] */
const WAY=[['같이 처음부터 읽어 보죠‖care',{sure:'형사가 의자를 당겨 앉습니다. “그럽시다. 보시면 압니다.”',slow:'형사가 고개를 끄덕이고 첫 장부터 폅니다.',rush:'형사가 시계를 봅니다. 그래도 옆에 앉기는 합니다.',green:'형사가 그제야 가방을 내려놓습니다. “감사합니다. 정말요.”',pal:'둘이 바닥에 기록을 펴 놓고 읽었습니다. 대학 때 하던 대로입니다.'}],
 ['뭘 보고 그렇게 생각했어요?‖check',{sure:'형사가 조금 언짢은 얼굴로 기록 하나를 짚습니다.',slow:'형사가 기다렸다는 듯 기록 하나를 뽑아 놓습니다.',rush:'형사가 책장을 넘기다 하나를 가리킵니다. “이거요, 이거.”',green:'형사가 한참 고르다가 기록 하나를 내밉니다.',pal:'세찬이가 바로 기록 하나를 짚습니다.'}],
 ['제가 읽고 연락드리겠습니다‖rule',{sure:'형사가 대답 없이 문을 닫고 나갔습니다.',slow:'형사가 적어 온 종이를 도로 접어 넣었습니다.',rush:'“아, 좋습니다.” 형사가 벌써 문 앞에 가 있습니다.',green:'형사가 “네” 하고 나가다가 문에서 한 번 돌아봤습니다.',pal:'세찬이가 손을 흔들고 나갔습니다. “전화해.”'}]];
const LEAN=t=>`제일 크게 본 건 ‘${t}’입니다.`,GIFT=['말씀 안 하셨지만 이것도 챙겨 왔습니다.','창고를 다시 뒤져서 하나 더 찾았습니다.','필요하실 것 같아서 먼저 받아 놨어요.'],COLD=['지금 구할 수 있는 건 이것뿐입니다.','다른 자료는 시간이 걸린답니다. 이것부터 보시죠.'];
/* the last word about the case, by how it went */
const END={
 win:['형사에게서 전화가 왔습니다. “고맙습니다. 신고한 분께는 제가 알릴게요.”','형사가 지나가다 들러 캔커피를 하나 놓고 갔습니다.','형사가 문자로 한 줄 보냈습니다. ‘오늘은 일찍 퇴근합니다.’'],
 lost:['형사가 물었습니다. “제가 뭘 더 가져왔어야 했습니까?”','형사가 수첩을 덮으며 말했습니다. “다음엔 빠뜨리지 맙시다. 저도, 검사님도요.”'],
 dropped:['형사가 기록을 도로 가져가며 말했습니다. “결정문은 읽어 보겠습니다.”','며칠 뒤 형사가 전화했습니다. “다시 보니 검사님 말이 맞는 것 같습니다.”'],
 wrong:['형사가 한참 말이 없다가 물었습니다. “우리 둘 다 틀린 거네요?”','형사가 사건 번호를 수첩에 적었습니다. 틀린 사건만 적는 쪽이라고 했습니다.'],
 half:['형사가 결정문을 두 번 읽고 말했습니다. “반은 알겠는데 반은 모르겠네요.”','형사가 말했습니다. “그럼 우리가 반만 맞은 겁니까.”'],
 loose:['형사가 문을 세게 닫고 나갔습니다. 두 주 동안 그 형사는 사건을 가져오지 않았습니다.','형사가 말했습니다. “그 사람 또 할 겁니다. 그때 다시 오겠습니다.”']};
const endOf=(g,v)=>{const off=v==='drop'||v==='stop'||v==='defer';return g==='F'?off?'loose':'wrong':g==='C'?'half':off?'dropped':'SA'.includes(g)?'win':'lost'};
/* ================= clients ================= */
/* temper: [how they sit down, how they are, the way that opens them: 0 comfort · 1 a record · 2 silence] */
const TEMPER={
 scared:{fit:0,sit:['의뢰인이 의자 끝에 걸터앉았습니다. 문이 열릴 때마다 돌아봅니다.','의뢰인이 가방을 무릎에 올려놓고 끌어안았습니다. 목소리가 잘 안 들립니다.','의뢰인은 물을 받아 놓고 마시지 못했습니다. 컵이 조금씩 흔들립니다.']},
 angry:{fit:2,sit:['의뢰인이 앉자마자 책상을 손바닥으로 쳤습니다. “말이 안 되잖아요.”','의뢰인은 십 분 동안 상대방 얘기만 했습니다. 내가 물을 틈이 없었습니다.','의뢰인이 서류를 책상에 던지듯 놓았습니다. “다들 저한테만 이래요.”']},
 dodge:{fit:1,sit:['의뢰인은 날짜를 물으면 날씨를 말하고, 장소를 물으면 음식을 말했습니다.','의뢰인이 웃으며 말했습니다. “그건 별로 안 중요한 얘기예요.” 세 번째 같은 말입니다.','의뢰인은 묻는 말마다 “아마”를 붙였습니다. 이름을 물었을 때만 안 붙였습니다.']},
 cover:{fit:0,sit:['의뢰인은 가족 얘기가 나올 때마다 “그 사람은 빼 주세요” 하고 말했습니다.','의뢰인의 전화가 세 번 울렸습니다. 받지 않고 화면만 뒤집어 놓았습니다.','의뢰인이 먼저 물었습니다. “제가 말하면 집에도 연락이 가나요?”']},
 calm:{fit:1,sit:['의뢰인은 날짜와 시각을 표로 정리해 왔습니다. 한 칸만 비어 있습니다.','의뢰인이 차분하게 처음부터 끝까지 말했습니다. 미리 연습한 말 같았습니다.','의뢰인은 내 질문을 받아 적었습니다. 대답은 짧게 했습니다.']}};
const temper=(seed,n)=>Object.keys(TEMPER)[Math.floor(hash(seed,'tp',n)*5)];
const TALK=[['괜찮다고 안심시킨다‖care'],['기록을 내밀며 묻는다‖check'],['말없이 기다린다‖ask']];
/* 2 the whole of it · 1 there is something not said yet · 0 the same story again. hides: the story is not what happened. right: the record in hand shows it */
/* luck: even the right way does not open everybody, so silence proves nothing */
const opens=({t,how,hides,right,luck=1})=>{if(!hides)return 0;const fit=TEMPER[t].fit===how;return how===1?right?fit?2:1:0:fit&&luck>=.25?2:0},warm=(t,how)=>TEMPER[t].fit===how;
const REPLY={
 full:[['괜찮다고 두 번 말하자 의뢰인이 참던 숨을 길게 내쉬었습니다. 그러고는 말했습니다.','“변호사는 의뢰인 말을 밖에 못 합니다.” 그 말을 듣고 의뢰인이 어깨를 내렸습니다.'],['의뢰인이 기록을 끝까지 읽고 종이를 뒤집어 놓았습니다. 물을 한 잔 달라고 했습니다.','의뢰인이 두 번째 줄에서 멈췄습니다. 더 읽지 않고 말을 꺼냈습니다.'],['오 분쯤 아무 말도 하지 않았습니다. 의뢰인이 먼저 입을 열었습니다.','화난 말이 다 떨어지자 의뢰인이 조용해졌습니다. 그다음에 나온 말은 달랐습니다.']],
 half:['의뢰인이 기록을 보고 말을 멈췄습니다. “그건… 다음에 말씀드리면 안 될까요?”','의뢰인의 대답이 반 박자 늦었습니다. 아직 말하지 않은 것이 있어 보입니다.'],
 warm:['의뢰인이 처음으로 등을 기대고 앉았습니다. 말은 처음과 같았고 목소리만 커졌습니다.','의뢰인이 눈을 보고 같은 이야기를 했습니다. 빠진 데 없이 한 번에 했습니다.'],
 none:[['의뢰인은 괜찮다는 말에 “네” 하고는 시계를 봤습니다. 이야기는 처음과 같았습니다.','의뢰인이 고개만 끄덕였습니다. 더 나온 말은 없습니다.'],['의뢰인이 기록을 돌려주며 말했습니다. “그건 저도 처음 봐요. 제가 말씀드린 건 그대로예요.”','의뢰인이 고개를 저었습니다. “그걸 봐도 제가 할 말은 똑같아요.”'],['의뢰인도 말없이 기다렸습니다. 십 분 뒤에 둘 다 시계를 봤습니다.','조용해지자 의뢰인은 창밖을 봤습니다. “더 하실 말씀 없으시면 가 볼게요.”']]};
const PLACE={office:'사무실 문을 닫고 마주 앉았습니다.',room:'회의실에 두 사람만 남았습니다.'};
/* somebody a client was glad of sends another */
const SEND='의뢰인이 문 앞에서 돌아섰습니다. “아는 사람이 비슷한 일을 겪는데요. 여기로 보내도 돼요?”';
const refer=(seed,n,right,warm)=>right&&hash(seed,'rf',n)<(warm?.55:.15);
const pick=(L,...k)=>L[Math.floor(hash(...k)*L.length)];
const api={DET,KIND,who,START,step,mood,outcome,leans,SAY,WAY,LEAN,GIFT,COLD,END,endOf,TEMPER,temper,TALK,opens,warm,REPLY,PLACE,SEND,refer,pick};
if(NODE)module.exports=api;else root.VerdictMeet=api;
})(typeof window!=='undefined'?window:globalThis);
