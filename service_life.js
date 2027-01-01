/* THE VERDICT v1.10 — the people outside, while I am in uniform; and who never had to put it on (planner, 2027-01: "군대 스토리가 기존 스토리에 잘 녹아들었는지 … 군면제가 될수도있을거아냐").
 *  LIFE  between the cases of service.js somebody from before comes, calls or writes: the one I love, my family, the friends of the last year at school, 재하, 하늘이. Only people who are there in this life, and what I answer stays with them afterwards.
 *        A season in the words is a season on the wall: q 0 is March (service.js when).
 *  EXAM  the medical before the letter. What the doctor says hangs on the body I bring and on what I say; the family may need me at home; and somebody knows somebody. Nothing is announced beforehand.
 * Pure rules first (tests/service-life.test.cjs). Saved in S.turn.f.mil: ls the scenes met, lw the month of the last, ld the answer on the page; ex the grade, free why I was let off ('sick'|'home'|'dodge'), ill, sd what was buried, lv how the marriage stands. */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
/* {id, w who: love · wife (married, either sex) · mom · dad · mate · jaeha · haneul · me, from..to the month, if(env), n, t, q, o:[label‖kind, what came of it, numbers, what stays: {love, mate, jaeha, haneul, won, debt, seed, part}]}. {N} the person */
const LIFE=[
{id:'first',w:'love',from:2,to:8,n:'첫 면회',t:e=>['{N|이} 버스를 세 번 갈아타고 부대 앞까지 왔습니다. 면회 시간은 두 시간인데 오는 데 다섯 시간이 걸렸답니다.','{N|이} 배를 타고 섬에 왔습니다. 뱃멀미로 얼굴이 하얗습니다. 마지막 배는 네 시에 떠납니다.','{N|이} 국방부 앞 카페에서 기다립니다. 나는 점심시간 40분밖에 없습니다.'][e.p],q:'남은 시간에 뭘 할까요?',o:[
 ['그동안 못 한 얘기를 듣는다‖ask','얘기가 끝나지 않아서 밥을 못 먹었습니다. {N|이} 갈 때 말했습니다. “다음에는 먹으면서 하자.”',{heart:4,stress:-6},{love:1}],
 ['밥부터 든든히 먹인다‖care','{N|이} 두 그릇을 먹었습니다. 오느라 하루 종일 굶었답니다.',{heart:3,stress:-6},{love:1}],
 ['힘드니까 다음부터 오지 말라고 한다‖hide','{N|이} 알았다고 했습니다. 정말로 석 달 동안 오지 않았습니다.',{stress:5},{love:-1}]]},
{id:'short',w:'love',from:9,to:16,n:'짧아진 통화',t:'{N|과} 하는 통화가 짧아졌습니다. 어제는 2분이었습니다. 둘 다 할 말이 없어서 날씨 얘기만 했습니다.',q:'오늘 저녁에는 어떻게 할까요?',o:[
 ['요즘 맡은 사건 얘기를 해 준다‖frank','이름은 빼고 얘기했습니다. {N|이} 그래서 어떻게 됐냐고 물었습니다. 통화가 한 시간이 됐습니다.',{heart:2,stress:-5},{love:1}],
 ['편지를 쓴다‖care','세 장을 썼습니다. 답장이 일주일 만에 왔는데 여섯 장이었습니다.',{heart:4,stress:-4},{love:1}],
 ['피곤하니 먼저 잔다고 한다‖ease','문자로 잘 자라고 보냈습니다. 답은 다음 날 점심에 왔습니다.',{stress:-2},{love:-1}]]},
{id:'other',w:'love',from:17,to:24,n:'솔직한 말',t:'휴가 나온 날 {N|이} 커피를 다 마시고 말합니다. “회사 사람이 나 좋대. 거절했어. 그런데 거절하고 나서 네 생각이 안 나더라.”',q:'뭐라고 말할까요?',o:[
 ['말해 줘서 고맙다고 한다‖frank','{N|이} 한참 있다가 말했습니다. “화낼 줄 알았어.” 휴가 사흘을 같이 보냈습니다.',{heart:5,stress:3},{love:1}],
 ['내가 뭘 못 했는지 묻는다‖ask','{N|이} 손가락으로 세다가 다섯 번째에서 웃었습니다. 나는 다섯 가지를 다 적었습니다.',{insight:3,heart:2},{love:1}],
 ['더 좋은 사람이면 가도 된다고 한다‖hide','{N|이} 일어섰습니다. “그 말이 제일 나빠.” 우리는 그날 헤어졌습니다.',{stress:12},{part:1}]]},
{id:'after',w:'love',from:27,to:33,n:'전역하면',t:'{N|이} 달력에 내가 나오는 날까지 줄을 긋고 있답니다. 그다음 달은 비어 있습니다.',q:'전역하면 뭘 하자고 할까요?',o:[
 ['같이 살 집을 보러 가자‖goal','{N|이} 그 자리에서 비어 있던 달에 ‘집’이라고 적었습니다.',{stress:-8},{love:2}],
 ['아무것도 안 하고 일주일 놀자‖ease','{N|이} 벌써 기차표를 찾아봤습니다.',{stress:-10},{love:1}],
 ['직장부터 구해야 안다고 한다‖check','{N|이} 고개를 끄덕이고 펜을 내려놨습니다.',{insight:1},{love:-1}]]},
{id:'boiler',w:'wife',from:9,to:11,n:'혼자 있는 집',t:'{N|이} 전화했습니다. 보일러가 멈춰서 집 안에서 입김이 난답니다. 나는 {P}에 있습니다.',q:'어떻게 할까요?',o:[
 ['전화로 하나씩 같이 고쳐 본다‖check','둘이 사십 분 동안 나사를 찾았습니다. 불이 들어오자 {N|이} 소리를 질렀습니다.',{insight:2,stress:-4},{love:3}],
 ['엄마에게 가 봐 달라고 한다‖ask','엄마가 전기장판을 들고 갔습니다. 둘이 밤새 내 흉을 봤답니다.',{stress:-4},{love:2}],
 ['기사님을 부르라고 하고 끊는다‖ease','기사님은 이틀 뒤에 왔습니다. {N|은} 그 얘기를 일주일 뒤에 했습니다.',{stress:3},{love:-5}]]},
{id:'leave',w:'wife',from:12,to:20,n:'휴가가 미뤄졌다',t:'석 달 만의 휴가인데 급한 사건이 들어왔습니다. {N|은} 벌써 장을 다 봐 놨답니다.',q:'어떻게 할까요?',o:[
 ['밤을 새워 끝내고 하루 늦게 간다‖goal','새벽 첫차로 갔습니다. 식탁에 음식이 그대로 있었고 {N|은} 소파에서 자고 있었습니다.',{law:2,stress:6},{love:3}],
 ['동료와 휴가를 바꾼다‖ask','동료가 웃으며 바꿔 줬습니다. 다음 명절 당직은 내 차례가 됐습니다.',{heart:3},{love:4}],
 ['다음 달에 가겠다고 한다‖hide','{N|이} 괜찮다고 했습니다. 음식은 냉동실로 들어갔습니다.',{law:2},{love:-6}]]},
{id:'name',w:'wife',from:22,to:32,n:'이웃이 모르는 사람',t:'휴가 나와서 쓰레기를 버리는데 이웃이 묻습니다. “새로 이사 오셨어요?” 이 집에 산 지 이 년이 넘었습니다.',q:'뭐라고 할까요?',o:[
 ['{N}의 짝이라고 인사한다‖frank','이웃이 웃었습니다. “그 댁은 늘 혼자 사시는 줄 알았어요.” 저녁에 {N|과} 같이 떡을 돌렸습니다.',{heart:3},{love:4}],
 ['그렇다고 하고 들어온다‖ease','{N|에게} 말했더니 웃다가 조용해졌습니다.'.replace('{N|에게}','{N}에게'),{stress:3},{love:-2}]]},
{id:'side',w:'mom',from:3,to:7,n:'엄마의 아이스박스',t:e=>['엄마가 부대 정문에 아이스박스를 맡기고 갔습니다. 반찬이 열두 통입니다. 나를 부르지도 않았답니다.','엄마가 배로 아이스박스를 보냈습니다. 배가 이틀 늦어서 김치가 다 익었습니다.','엄마가 사무실로 아이스박스를 보냈습니다. 상자 마흔 개 옆에 하나가 더 쌓였습니다.'][e.p],q:'이 많은 반찬을 어떻게 할까요?',o:[
 ['같이 일하는 사람들과 나눠 먹는다‖care','사흘 만에 통이 다 비었습니다. 다들 엄마 이름을 외웠습니다.',{heart:4,stress:-6},{}],
 ['엄마에게 전화부터 한다‖ask','“바쁜데 왜 불러.” 엄마가 말했습니다. 전화는 삼십 분 뒤에 끝났습니다.',{heart:3,stress:-5},{}],
 ['혼자 아껴 먹는다‖hide','두 달을 먹었습니다. 마지막 통에서 ‘밥 먹어’라고 쓴 쪽지가 나왔습니다.',{body:2,stress:-4},{}]]},
{id:'talk',w:'dad',from:10,to:18,n:'아빠의 군대 얘기',t:'아빠가 전화해서 자기 군대 얘기를 합니다. 눈을 치웠다는 얘기입니다. 어릴 때부터 서른 번은 들었습니다.',q:'어떻게 할까요?',o:[
 ['끝까지 듣는다‖care','처음 듣는 대목이 있었습니다. 그 눈을 같이 치운 친구가 한 달 뒤에 죽었답니다.',{heart:5},{}],
 ['나도 눈 치운 얘기를 한다‖ease','둘이 서로 더 많이 치웠다고 우겼습니다. 엄마가 전화를 끊게 했습니다.',{stress:-8,heart:2},{}],
 ['바쁘다고 하고 끊는다‖hide','일은 별로 없었습니다. 저녁에 다시 걸었더니 아빠는 벌써 잔답니다.',{stress:4},{}]]},
{id:'debt',w:'mom',from:16,to:28,if:e=>e.debt>=100,n:'엄마가 숨긴 봉투',t:'휴가 때 부엌 서랍에서 대출 이자 봉투를 봤습니다. 내 학원비와 학비로 빌린 돈입니다.',q:'어떻게 할까요?',o:[
 ['모은 월급 300만 원을 보낸다‖care','엄마가 바로 전화했습니다. “이 돈 어디서 났어?” 월급이라고 하니 한참 말이 없었습니다.',{heart:5,stress:-3},{won:-300,debt:-300}],
 ['전역하고 같이 갚자고 말한다‖frank','엄마가 봉투를 도로 넣으며 말했습니다. “너는 네 일이나 해.” 그래도 서랍을 잠그지는 않았습니다.',{heart:3},{}],
 ['못 본 척 서랍을 닫는다‖hide','서랍이 뻑뻑해서 소리가 났습니다. 엄마는 돌아보지 않았습니다.',{stress:7},{}]]},
{id:'mate1',w:'mate',from:4,to:14,n:'고등학교 친구의 전화',t:'밤늦게 {N|이} 전화했습니다. 술을 마신 목소리입니다. “너는 좋겠다. 벌써 길이 정해져 있잖아.”',q:'뭐라고 할까요?',o:[
 ['무슨 일 있었는지 묻는다‖ask','{N|이} 한 시간을 얘기했습니다. 끊을 때 말했습니다. “아무한테도 말 못 했어.”',{heart:4},{mate:10}],
 ['나도 아직 모른다고 한다‖frank','“거짓말.” {N|이} 웃었습니다. 둘이 모르는 것을 번갈아 하나씩 말했습니다.',{heart:2,stress:-5},{mate:8}],
 ['내일 일찍 일어나야 한다고 한다‖hide','{N|이} 미안하다고 했습니다. 다음 날 걸었더니 아무 일도 아니라고 했습니다.',{stress:3},{mate:-8}]]},
{id:'mate2',w:'mate',from:19,to:31,n:'가지 못하는 결혼식',t:'{N|이} 사촌 결혼식 사회를 본다며 대본을 보냈습니다. 같은 날 나는 재판이 있습니다. “너한테 먼저 읽어 보고 싶었어.”',q:'어떻게 할까요?',o:[
 ['전화로 끝까지 들어 준다‖care','세 번을 읽었습니다. 세 번째에는 안 더듬었습니다.',{heart:3,stress:-3},{mate:8}],
 ['고칠 곳을 적어 보낸다‖check','{N|이} 고친 대로 읽었답니다. “법조인은 농담도 고치네.”',{insight:2},{mate:6}],
 ['잘할 거라고만 답한다‖ease','{N|이} 엄지손가락 그림을 보냈습니다.',{},{mate:-3}]]},
{id:'jae',w:'jaeha',from:5,to:13,n:'다른 부대의 재하',t:e=>`재하도 법무관입니다. 재하는 ${['바닷가','전방','전방'][e.p]}에 있습니다. 전화해서 다짜고짜 묻습니다. “너 이번 달 몇 건 틀렸어?”`,q:'뭐라고 할까요?',o:[
 ['틀린 사건을 그대로 말한다‖frank','재하가 한참 듣더니 말했습니다. “나도 그거 틀렸을 거야.” 그 뒤로 달마다 전화를 했습니다.',{law:3,insight:2},{jaeha:1}],
 ['너부터 말하라고 한다‖bold','재하가 세 건이라고 했습니다. 나는 두 건이라고 했습니다. 둘 다 하나씩 줄여 말했습니다.',{stress:-6},{jaeha:1}],
 ['그런 건 안 센다고 한다‖hide','“너답네.” 재하가 웃고 끊었습니다.',{},{}]]},
{id:'jae2',w:'jaeha',from:24,to:33,n:'전역 뒤의 내기',t:'재하가 묻습니다. “나가면 뭐 할 거야? 판\u2060사, 검사, 변호사. 하나만 적어서 봉투에 넣자. 십 년 뒤에 열어.”',q:'봉투에 뭐라고 적을까요?',o:[
 ['제일 하고 싶은 일을 적는다‖goal','적고 나서 봉투에 풀을 두 번 칠했습니다. 재하가 보관하기로 했습니다.',{stress:-5},{jaeha:1}],
 ['모르겠다고 적는다‖frank','재하가 봉투를 흔들어 봤습니다. “짧네.”',{heart:2,stress:-4},{jaeha:1}],
 ['재하가 뭘 할지를 적는다‖ease','재하도 내 것을 적었답니다. 둘 다 안 가르쳐 줬습니다.',{insight:2,stress:-4},{jaeha:1}]]},
{id:'press',w:'haneul',from:14,to:26,n:'기자가 된 룸메이트',t:'하늘이가 전화했습니다. 이제 기자입니다. “너희 쪽에서 다친 사람이 있다며. 이름은 안 쓸게. 맞는지만 말해 줘.”',q:'뭐라고 할까요?',o:[
 ['말할 수 없다고 한다‖rule','하늘이가 한숨을 쉬었습니다. “그래, 너는 그럴 줄 알았어.” 기사는 다른 데서 확인하고 나왔습니다.',{law:2,stress:3},{}],
 ['공보 담당자 번호를 알려 준다‖check','하늘이는 그 번호로 스물두 번 걸었답니다. 기사 끝에 ‘확인해 주지 않았다’고 적혔습니다.',{insight:3},{haneul:1}],
 ['맞다고만 말한다‖care','다음 날 1면에 났습니다. 부대에서 누가 말했는지 찾는다는 소문이 돌았습니다.',{stress:8,fame:1},{haneul:2,seed:'leak'}]]},
{id:'pay',w:'me',from:1,to:2,n:'첫 월급날',t:'첫 월급이 들어왔습니다. 여자 동기는 벌써 명함이 나왔답니다. 단체 대화방에 명함 사진이 올라왔습니다.',q:'뭐라고 쓸까요?',o:[
 ['축하한다고 쓴다‖care','동기가 바로 답했습니다. “너 나오면 내가 밥 살게. 선배로서.”',{heart:3,stress:2},{}],
 ['내 이름표 사진을 올린다‖ease','다들 웃었습니다. 누가 내 머리 길이를 물었습니다.',{stress:-6},{}],
 ['읽기만 하고 덮는다‖hide','화면을 덮고 내일 볼 기록을 폈습니다.',{law:2,stress:4},{}]]},
{id:'day',w:'me',from:13,to:24,n:'하루짜리 휴가',t:'하루 쉬게 됐습니다. 집에 가면 오는 길이 더 깁니다.',q:'하루를 어디서 보낼까요?',o:[
 ['근처 법원에 가서 재판을 본다‖goal','맨 뒷줄에 앉았습니다. 재판장이 한 번 물끄러미 봤습니다. 군복 때문이었습니다.',{law:3,insight:2},{}],
 ['목욕탕에서 하루를 보낸다‖ease','손가락이 쪼글쪼글해질 때까지 있었습니다. 바나나우유를 두 개 마셨습니다.',{body:2,stress:-14},{}],
 ['그래도 집에 다녀온다‖care','집에 세 시간 있었습니다. 그중 두 시간은 잤습니다.',{heart:3,stress:-8},{}]]},
{id:'snow',w:'me',from:18,to:30,at:[18,30],n:'아무도 없는 명절',t:e=>['명절입니다. 부대가 조용합니다. 당직실에 남은 사람은 나와 병사 둘입니다.','명절입니다. 섬사람들은 모두 육지로 나갔습니다. 남은 것은 나와 개 네 마리입니다.','명절입니다. 국방부 복도에 불이 반만 켜져 있습니다. 경비 아저씨와 나뿐입니다.'][e.p],q:'이 하루를 어떻게 보낼까요?',o:[
 ['남은 사람과 밥을 해 먹는다‖care','라면에 떡을 넣었습니다. 다 같이 집에 전화하고 나서 먹었습니다.',{heart:4,stress:-7},{}],
 ['밀린 기록을 읽는다‖goal','해가 질 때까지 읽었습니다. 아무도 부르지 않는 날이 일이 제일 잘됩니다.',{law:4,stress:2},{}],
 ['종일 잔다‖ease','일어나니 밤이었습니다. 부재중 전화가 네 통이었습니다. 모두 엄마였습니다.'.replace('모두 엄마였습니다','모두 집이었습니다'),{body:2,stress:-12},{}]]},
{id:'next',w:'me',from:25,to:35,n:'새로 온 법무관',t:'후임 법무관이 첫 기록을 들고 옵니다. 손이 떨립니다. “뭐부터 봐야 하나요?”',q:'뭐라고 할까요?',o:[
 ['같이 앉아 첫 장부터 읽는다‖care','저녁을 걸렀습니다. 후임이 다음 날 도시락을 두 개 사 왔습니다.',{heart:4,law:2},{}],
 ['변하지 않는 사실부터 찾으라고 한다‖check','후임이 그 말을 수첩에 적었습니다. 나는 그 말을 누구한테도 배운 적이 없습니다.',{insight:3,law:2},{}],
 ['나도 아직 모른다고 한다‖frank','후임이 처음으로 웃었습니다.',{stress:-5,heart:2},{}]]},
];
const val=(x,e)=>typeof x==='function'?x(e):x,PLACE=['산속 부대','섬','국방부 사무실'];
/* who is there in this life; the month is theirs, drawn from the seed */
const there=(s,e)=>({love:e.love&&!e.wed,wife:e.love&&e.wed,mom:e.mom,dad:e.dad,mate:!!e.mate,jaeha:true,haneul:true,me:true})[s.w]&&(!s.if||s.if(e));
/* one in three months or so, never two together; the nearest window first */
function due(seed,q,m,e){if(q<1||q>35||q-(m.lw??-9)<2)return null;const L=LIFE.filter(s=>!(m.ls||[]).includes(s.id)&&q>=s.from&&q<=s.to&&(!s.at||s.at.includes(q))&&there(s,e));if(!L.length)return null;const left=Math.min(...L.map(s=>s.to-q));/* few people, longer waits: whoever there is comes as late as they may */const few=LIFE.filter(s=>there(s,e)).length<11,p=few?.22:.5;if(left>1&&q-(m.lw??0)<7&&hash(seed,'life',q)>p)return null;return L.sort((a,b)=>a.to-b.to||hash(seed,a.id)-hash(seed,b.id))[0].id}
/* ---- the medical. e: {body, hp, dad, home 0 poor · 1 · 2}; say: 'true' what hurts · 'fine' nothing · 'home' they need me · 'dodge' as somebody taught me */
const ILL=[{k:'heart',n:'심장 판막',t:'계단을 오르면 가끔 심장이 한 박자 쉬었습니다. 시험 때문인 줄 알았습니다.'},{k:'back',n:'허리 디스크',t:'의자에 너무 오래 앉아 있었습니다. 사진 속 등뼈 하나가 옆으로 밀려 있습니다.'},{k:'eye',n:'눈의 망막',t:'왼쪽 눈 끝이 늘 흐렸습니다. 스탠드 불빛 탓인 줄 알았습니다.'},{k:'ear',n:'왼쪽 귀',t:'왼쪽에서 부르면 못 듣는 일이 잦았습니다. 강의실에서 늘 왼쪽 벽에 앉은 까닭을 이제 알았습니다.'}];
const sick=e=>cap(.03+Math.max(0,42-e.body)*.004+Math.max(0,55-e.hp)*.0022,.02,.22),light=e=>sick(e)+.13;
const ill=seed=>ILL[Math.floor(hash(seed,'ill')*ILL.length)];
const offered=seed=>hash(seed,'broker')<.34,needed=e=>!e.dad&&e.home===0;
function grade(seed,e,say){const u=hash(seed,'exam');if(say==='dodge')return 5;if(say==='home'&&hash(seed,'need')<.75)return 5;const g=u<sick(e)?5:u<light(e)?4:2;return say==='fine'&&g>2?2:g}
const why=(seed,e,say)=>grade(seed,e,say)!==5?null:say==='dodge'?'dodge':say==='home'&&hash(seed,'need')<.75?'home':'sick';
const ASK=(seed,e)=>[['아픈 데를 그대로 말한다‖frank','true'],['다 괜찮다고 한다‖bold','fine'],...(needed(e)?[['집에 나밖에 없다고 말한다‖care','home']]:[]),...(offered(seed)?[['형이 알려 준 대로 한다‖hide','dodge']]:[])];
const api={LIFE,due,there,val,ILL,sick,light,ill,offered,needed,grade,why,ASK,PLACE,hash};if(NODE){module.exports=api;return}
/* ================= on the page ================= */
const T=()=>S.turn,M=()=>T()?.f?.mil,Mo=()=>root.VerdictMonth,Pr=()=>root.VerdictPrologue,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`,btn=(a,l)=>`<button class="btn primary full" data-action="${a}">${l}</button>`;
const seed=()=>(T()?.pre?.seed??T()?.d?.seed??1)+41,home=()=>root.VerdictParents?.dadHere?.();
const mate=()=>{const v=T().hm?.v||{},X=root.VerdictMates;if(!X)return null;const L=X.MATES.filter(id=>(v[id]||0)>=20&&id!==T().f.lover).sort((a,b)=>v[b]-v[a]);return L[0]||null};
const env=()=>{const t=T(),f=t.f,m=M();return {p:m?.p||0,love:f.lover||null,wed:!!f.married,mom:root.VerdictParents?.momHere?.()!==false,dad:!!home(),mate:mate(),debt:t.hm?.debt||0,body:t.st.body,hp:t.hp??80,home:root.VerdictGear?.homeOf?.(t.pre?.seed??1)??1}};
const WHO={jaeha:['윤재하','같은 시험에 붙은 친구','m1-7'],haneul:['오하늘','룸메이트, 기자','m1-2'],me:null};
function who(s){const f=T().f;if(s.w==='love'||s.w==='wife')return [Pr().LOVE[f.lover]?.[0]||root.VerdictMates?.nameOf?.(f.lover)||'그 사람',s.w==='wife'?'같이 사는 사람':'연인',Pr().lface(f.lover)];if(s.w==='mate'){const id=M().lm||mate();return [root.VerdictMates.nameOf(id),'고등학교 친구',root.VerdictMates.faceId(id)]}if(s.w==='mom'||s.w==='dad'){return [s.w==='mom'?'엄마':'아빠','우리 집',s.w==='mom'?'f2-7':'m2-11']}return WHO[s.w]}
const say=(s,x)=>{const w=who(s);return root.VerdictCurated.fill(String(x).replaceAll('{P}',PLACE[M().p||0]).replace(/\{N(\|[^}]*)?\}/g,(_,p)=>`{A${p||''}}`),{A:w?(s.w==='love'||s.w==='wife'||s.w==='mate'?w[0].slice(w[0].length>2?1:0):w[0]):''})};
const face=w=>w?`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${w[2]}.webp" alt=""></span><div><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div>`:'';
/* the next person at the gate, if it is their month. Called by open_born.js before each case */
function serve(){const m=M();if(!m||m.c)return false;const q=m.q||0;if(!m.li){const id=due(seed(),q,m,env());if(!id)return false;m.li=id;m.lw=q;(m.ls??=[]).push(id);const s=LIFE.find(s=>s.id===id);if(s.w==='mate')m.lm=mate();save()}
 const s=LIFE.find(s=>s.id===m.li),w=who(s),e=env();if(!s){delete m.li;return false}const when=root.VerdictService.when(q);
 if(m.ld!=null){const o=s.o[m.ld];root.modal(s.n,`${J('echo')}${face(w)}<blockquote class="t4-excerpt t4-reveal-a">${esc(say(s,o[1]))}</blockquote>${m.lf||''}`,btn('slOn','이어서 ▶'));return true}
 root.modal(s.n,`${J('witness')}<p class="qk-tag">${when}</p>${face(w)}<p class="fi-lead">${esc(say(s,val(s.t,e)))}</p><p class="qk-q">${esc(say(s,s.q))}</p><div class="qk-opts">${s.o.map((o,i)=>{const no=o[3].won<0&&(T().won||0)<-o[3].won;return `<button class="qk-opt" style="--i:${i}" data-action="slPick" data-i="${i}" ${no?'disabled data-why="모은 돈이 모자라요."':''}><span><span>${esc(say(s,o[0]))}</span></span></button>`}).join('')}</div>`,'<span hidden></span>');return true}
function pick(i){const m=M(),s=LIFE.find(s=>s.id===m?.li),o=s?.o[i],t=T();if(!o||m.ld!=null||!root.VerdictBorn.wanted())return;const z=o[3];if(z.won<0&&(t.won||0)<-z.won)return;m.ld=i;
 if(z.love){if(t.f.married)m.lv=cap((m.lv||0)+z.love,-20,20);else t.f.love=Math.max(0,(t.f.love||0)+z.love)}if(z.mate&&t.hm?.v&&m.lm)t.hm.v[m.lm]=cap((t.hm.v[m.lm]||0)+z.mate,0,100);if(z.jaeha)t.f.jaeha=(t.f.jaeha||0)+z.jaeha;if(z.haneul)t.f.haneul=(t.f.haneul||0)+z.haneul;if(z.won)t.won=Math.max(0,(t.won||0)+z.won);if(z.debt&&t.hm)t.hm.debt=Math.max(0,(t.hm.debt||0)+z.debt);if(z.seed)(m.sd??=[]).push(z.seed);
 const d=Mo().change(t.st,o[2]);m.lf=Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:'';root.VerdictLog?.add('pick','mil:'+s.id,i);m.pt=z.part?1:0;save();serve()}
function on(){const m=M();if(!m||m.ld==null)return;if(m.pt){T().f.lover=null;T().f.love=0;m.cut=m.q||0}delete m.li;delete m.ld;delete m.lf;delete m.pt;delete m.lm;save();root.VerdictBorn.serve()}
/* ---- the medical */
const WHYT={sick:n=>`군 면제입니다. 의사가 사진을 가리킵니다. ${n.n}. ${n.t}`,home:()=>'서류를 낸 지 두 달 만에 종이가 왔습니다. ‘혼자 가족을 돌보는 사람’이라 군에 가지 않는다고 적혀 있습니다. 엄마는 그 종이를 읽고 부엌으로 들어갔습니다.',dodge:()=>'군 면제입니다. 의사는 내 얼굴을 한 번 더 봤습니다. 형에게 300만 원을 보냈습니다. 형은 이제 서로 모르는 사이라고 했습니다.'};
function exam(){const m=M(),e=env(),s=seed();if(m.ex==null){root.modal('신체검사',`${J('season')}<p class="qk-tag">${m.y}년 2월</p><p class="fi-lead">시험에 붙은 남자들은 법무관으로 3년을 보냅니다. 그 전에 몸부터 봅니다.${offered(s)?' 며칠 전 고시원 형이 술자리에서 말했습니다. “300만 원이면 안 가게 해 주는 사람을 알아. 가서 이렇게만 말해.”':''}${needed(e)?' 집에는 엄마와 동생뿐입니다.':''} 의사가 서류를 보며 묻습니다.</p><p class="qk-q">어디 아픈 데 있습니까?</p><div class="qk-opts">${ASK(s,e).map(([l,k],i)=>`<button class="qk-opt" style="--i:${i}" data-action="slExam" data-k="${k}"><span><span>${esc(l)}</span></span></button>`).join('')}</div>`,'<span hidden></span>');return true}
 const n=ill(s),g=m.ex,t=g===5?WHYT[m.free](n):g===4?`4급입니다. 의사가 사진을 가리킵니다. ${n.n}. 부대에는 가지 않고 섬마을 상담소에서 3년을 일하게 됩니다.`:m.hid?`3급입니다. 의사가 ${n.n}에 표시를 했다가 내 대답을 듣고 지웠습니다. 법무관으로 갑니다.`:'2급입니다. 의사가 도장을 찍었습니다. 법무관으로 갑니다.';
 root.modal(g===5?'돌아가도 좋습니다':'신체검사 결과',`${J(g===5?'flip':'verdict')}<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>${g===5?`<p class="fi-lead">${{sick:'버스 정류장에서 한참 서 있었습니다. 기쁜지 아닌지 잘 모르겠습니다. 여자 동기와 같은 날 첫 출근을 합니다.',home:'재하가 말했습니다. “3년 먼저 가네.” 부러워하는 말투는 아니었습니다.',dodge:'재하에게는 허리가 안 좋다고 했습니다. 재하가 내 가방을 들어 줬습니다.'}[m.free]}</p>`:''}${m.lf||''}`,btn('slGo',g===5?'첫 명함 ▶':'통지서를 받는다 ▶'));return true}
function tell(k){const m=M(),e=env(),s=seed(),t=T();if(!m||m.ex!=null||!ASK(s,e).some(a=>a[1]===k)||!root.VerdictBorn.wanted())return;const g=grade(s,e,k);m.ex=g;if(g===5)m.free=why(s,e,k);if(g>=4&&(m.free==='sick'||g===4))m.ill=ill(s).k;if(k==='fine'&&grade(s,e,'true')>2){m.hid=1;m.ill=ill(s).k}
 let fx={};if(m.free==='sick'||g===4)fx={stress:4};if(m.free==='home')fx={heart:3,stress:5};if(m.free==='dodge'){fx={stress:10};t.won=Math.max(0,(t.won||0)-300);(m.sd??=[]).push('dodge')}if(m.hid)t.hp=Math.max(25,(t.hp??80)-15);if(g===4)m.p=1;
 const d=Mo().change(t.st,fx);m.lf=Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:'';root.VerdictLog?.add('pick','mil:exam',k);save();exam()}
function go(){const m=M();if(!m||m.ex==null||m.eg)return;m.eg=1;delete m.lf;if(m.ex===5)m.done=1;if(m.ex===4)m.i=1;save();if(m.done){ui.modal=null;return Mo().go()}root.VerdictBorn.serve()}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action||'';if(!/^sl[A-Z]/.test(a)||el.disabled||!T()?.pre)return before(e);if(!['slPick','slOn','slExam','slGo'].includes(a))return before(e);e.preventDefault();({slPick:()=>pick(+el.dataset.i),slOn:on,slExam:()=>tell(el.dataset.k),slGo:go})[a]()};
root.VerdictServiceLife={...api,serve,exam,env,waits:()=>M()&&!M().eg&&M().i===0&&M().said==null};
})(typeof window!=='undefined'?window:globalThis);
