/* THE VERDICT v1.8 — 여자로 사는 40년, 남자로 사는 40년 (open_life.js; planner, 2027-01: "남자와 여자의 인생은 엄청나게 다르자나", "직장에서 성희롱이나 성차별 반응이 여자면 오면", "남자는 법무관으로 가자").
 *  work     what is said and done to me because of what I was born as. Nothing says how it ends: whoever did it stops, goes on, or is punished by the year it is, by what I wrote down,
 *           by who stood next to me and by what I said. A hand on the shoulder is not a joke here, and nobody who speaks up is made a fool of. Men are not spared everything, and both see it happen to others.
 *  come     people who come up to me first. Often to a woman, seldom to a man; a few of them do not take no for an answer
 *  child    nine months, a birth, and how long one stays at home. A man may stay at home too, and in 2012 they look at him for it
 *  service  three years in uniform between the exam and the first desk, for men only (S.turn.f.mil)
 * The times change: era(y) 0 in 2012, 1 by the middle of the 2030s. What is against a woman at work fades with it and never closes a road.
 * Saved in S.turn.ol like everything of this kind; o.G = {pull, leave:{to,n,pay}, nw, nc}. Tests: tests/open-born.test.cjs, tests/open-born.mjs */
(root=>{'use strict';
const NODE=typeof module!=='undefined'&&module.exports,L=NODE?require('./open_life.js'):root.VerdictOpen,{hash,note,has,cap,jong,yearOf}=L;
const era=y=>y<2018?cap(.06+(y-2012)*.035,0,.3):cap(.4+(y-2018)*.036,0,1);
const SUR='조민구심곽하류배안진남우',RANKS={judge:['부장','수석','법원장'],pros:['부장','차장','검사장'],law:['파트너','파트너','대표'],corp:['이사','본부장','부사장'],solo:['선배','회장','회장'],prof:['교수','학과장','학장'],pub:['국장','국장','위원'],pol:['의원','보좌관','위원장'],cons:['국장','국장','재판관']};
const pick=(e,A)=>A[(e.vn||0)%A.length],G=o=>o.G??={pull:0};
const wa=w=>w+(jong(w)?'과':'와'),sub=(e,x)=>String(x).replace(/\{([WV])(?:\|(.))?\}/g,(_,k,p)=>{const w=k==='W'?e.w.nm:e.w.v||'후배';return w+(p?({이:['이','가'],은:['은','는'],을:['을','를'],과:['과','와']})[p][jong(w)?0:1]:'')});
/* ================= at work. f to a woman · m to a man · b seen by either. sev how grave · to last year it is heard · j jobs · need */
const A={
 plan:{w:'f',sev:0,to:2036,t:'결혼 계획',x:'새 자리를 정하는 면담에서 {W|이} 묻습니다. “결혼은 언제 해요? 애는요? 바쁜 데라서 그래요.” 먼저 나온 남자 동기는 그런 질문을 못 받았답니다.',q:'뭐라고 대답할까요?',o:[
  ['남자 동기에게도 물으셨냐고 한다‖frank','say','{W|이} 안경을 고쳐 쓰고 다음 장으로 넘겼습니다. 그 뒤로는 일 얘기만 물었습니다.',{fame:1,stress:2}],['일할 수 있는 날짜를 적어 낸다‖goal','work','종이에 적힌 날짜를 보고 {W|이} 더 묻지 않았습니다. 묻지 않아도 될 걸 내가 증명한 셈입니다.',{law:2,stress:3}],['아직 생각 없다고 웃어넘긴다‖ease','let','{W|이} “다들 그러다 가더라고” 하고 웃었습니다. 나는 웃음이 조금 늦었습니다.',{stress:4}]]},
 coffee:{w:'f',sev:0,to:2029,t:'차 좀 내와요',x:'손님이 오자 {W|이} 나를 봅니다. “차 좀 내와요.” 옆에는 나보다 늦게 들어온 남자 후배가 앉아 있습니다.',q:'어떻게 할까요?',o:[
  ['다 같이 일어나자고 한다‖bold','say','“몇 잔이에요? 같이 가요.” 후배가 벌떡 일어났습니다. 셋이 컵을 나르는 동안 {W|은} 손님 앞에 혼자 앉아 있었습니다.',{heart:2,stress:-2}],['내 일이 아니라고 한다‖frank','say','방이 잠깐 조용해졌습니다. 손님이 “물이면 됩니다” 했습니다. {W|은} 그날 나와 눈을 안 마주쳤습니다.',{stress:3}],['이번만 타 온다‖ease','let','커피는 잘 탔습니다. 다음 손님이 왔을 때도 {W|은} 나를 봤습니다.',{stress:5}]]},
 client:{w:'f',sev:0,to:2040,j:['law','solo','corp','pub'],nm:'의뢰인',t:'변호사님은 언제 오세요',x:'의뢰인이 상담실을 둘러봅니다. “변호사님은 언제 오세요?” 내가 변호사라고 하자 남자 변호사로 바꿔 달라고 합니다.',q:'어떻게 할까요?',o:[
  ['사건의 약한 곳부터 짚어 준다‖check','work','서류를 펴고 질 수 있는 이유를 세 가지 말했습니다. 의뢰인이 수첩을 꺼냈습니다. 바꿔 달라는 말은 다시 안 했습니다.',{law:3,fame:1}],['바꿔 드릴 수 있다고 한다‖rule','let','남자 변호사가 들어가서 내가 쓴 종이를 그대로 읽어 줬습니다. 의뢰인은 아주 만족했습니다.',{stress:5}],['그 말은 듣기 불편하다고 한다‖frank','say','의뢰인이 얼굴을 붉혔습니다. “제가 옛날 사람이라서요.” 일은 내가 맡았습니다.',{heart:2,stress:2}]]},
 suspect:{w:'f',sev:0,to:2040,j:['pros'],nm:'피의자',t:'검사 불러오라고',x:'조사실에 앉은 피의자가 나를 보고 의자에 기댑니다. “아가씨 말고 검사 불러와요.”',q:'어떻게 할까요?',o:[
  ['이름표를 돌려놓고 조사를 시작한다‖rule','work','첫 질문에 그 사람이 자세를 고쳐 앉았습니다. 두 번째 질문에는 물을 달라고 했습니다.',{law:2,insight:2}],['아가씨라는 말을 조서에 적는다‖check','say','그대로 적어서 읽어 주자 그 사람이 지워 달라고 했습니다. 안 지웠습니다.',{insight:2,stress:-2}],['수사관에게 먼저 묻게 한다‖ease','let','수사관이 묻자 대답을 잘했습니다. 나는 옆에서 받아 적었습니다.',{stress:4}]]},
 robe:{w:'f',sev:0,to:2040,j:['judge'],nm:'피고인 가족',t:'저 여자가요?',x:'법정 문 앞에서 피고인 가족이 나를 막고 묻습니다. “재판하시는 분은 어디 계세요?” 나라고 하자 옆 사람에게 말합니다. “저 여자가?”',q:'어떻게 할까요?',o:[
  ['시간과 자리를 알려 준다‖rule','work','“두 시에 시작합니다. 앞에서 둘째 줄에 앉으세요.” 법정에서 그 가족은 끝까지 모자를 벗고 앉아 있었습니다.',{law:2}],['들었다고 말한다‖frank','say','그 사람이 입을 막았습니다. 재판이 끝나고 복도에서 고개를 숙였습니다.',{stress:-1,heart:1}],['못 들은 척 들어간다‖hide','let','법복을 입는데 단추가 잘 안 끼워졌습니다.',{stress:4}]]},
 credit:{w:'f',sev:0,to:2038,t:'바뀐 이름',x:'회의에서 {W|이} 내가 사흘 밤을 새워 쓴 보고서를 칭찬합니다. 그런데 남자 동기의 이름을 부릅니다. 동기가 나를 쳐다봅니다.',q:'어떻게 할까요?',o:[
  ['그 자리에서 내가 썼다고 말한다‖bold','say','{W|이} “아, 그래?” 했습니다. 다음 질문부터는 나한테 왔습니다.',{fame:3,stress:2}],['동기가 말할 때까지 본다‖ask','ally','동기가 손을 들었습니다. “제가 아니라 저쪽이 썼습니다.” 그날 점심은 내가 샀습니다.',{heart:3}],['나중에 따로 메일을 보낸다‖check','keep','메일에 처음 쓴 날짜와 파일을 붙였습니다. 답은 “확인했습니다” 한 줄이었습니다.',{law:1,stress:2}]]},
 team:{w:'f',sev:0,to:2035,t:'빠진 이름',x:'모두가 바라던 큰 사건의 명단에 내 이름이 없습니다. {W|이} 말합니다. “밤새우는 일이라 일부러 뺀 거야. 배려한 거지.”',q:'뭐라고 할까요?',o:[
  ['저도 밤새울 수 있다고 한다‖goal','work','사흘 뒤 명단이 바뀌었습니다. 첫 주에 집에 두 번 갔습니다. 아무도 배려라는 말을 안 했습니다.',{law:3,stress:5}],['그건 제가 정할 일이라고 한다‖frank','say','{W|이} 한참 펜을 돌렸습니다. “다음에는 먼저 물어볼게.” 이번 명단은 그대로였습니다.',{stress:2,fame:1}],['알겠다고 한다‖ease','let','그 사건으로 셋이 승진했습니다. 나는 그 시간에 작은 사건 열한 건을 끝냈습니다.',{stress:6}]]},
 rumor:{w:'f',sev:1,to:2045,need:'up',t:'승진한 주의 소문',x:'승진한 주에 화장실에서 내 얘기가 들립니다. 누구한테 잘 보여서 올라갔다는 말입니다. {W|이} 회식에서 한 말이랍니다.',q:'어떻게 할까요?',o:[
  ['{W|을} 찾아가 직접 묻는다‖bold','say','{W|이} 농담이었다고 했습니다. “어디가 웃긴가요?” 하고 기다렸습니다. 대답은 없었습니다.',{fame:2,stress:3}],['맡았던 사건 목록을 돌린다‖check','work','승진 심사에 낸 서류를 그대로 공유했습니다. 소문은 멈췄고, 목록은 후배들이 본보기로 썼습니다.',{law:2,fame:2,stress:3}],['모르는 척한다‖hide','let','엘리베이터에서 사람들이 말을 멈추는 게 한동안 보였습니다.',{stress:8}]]},
 looks:{w:'f',sev:1,to:2046,t:'오늘 치마 입었네',x:'회의를 시작하기 전에 {W|이} 말합니다. “오늘 치마 입었네. 자주 입고 와요, 분위기 좋잖아.” 몇 명이 웃습니다.',q:'어떻게 할까요?',o:[
  ['그런 말씀은 하지 말라고 한다‖frank','say','웃던 사람들이 서류를 봤습니다. {W|은} “칭찬인데” 하고 회의를 시작했습니다.',{stress:3}],['웃지 않고 회의 안건을 읽는다‖rule','say','안건 첫 줄을 크게 읽었습니다. 아무도 웃지 않게 되기까지 3초쯤 걸렸습니다.',{law:1,stress:3}],['같이 웃는다‖ease','let','웃고 나서 손바닥을 보니 손톱자국이 나 있었습니다.',{stress:7}]]},
 seat:{w:'f',sev:1,to:2034,t:'빈자리 하나',x:'회식 자리에 늦게 도착하니 {W|이} 옆자리를 두드립니다. “여기는 여자가 앉아야지.” 빈자리는 거기 하나뿐입니다.',q:'어떻게 할까요?',o:[
  ['의자를 하나 들고 와 끝에 앉는다‖bold','say','옆 테이블에서 의자를 가져왔습니다. 끝자리 후배들이 자리를 좁혀 줬습니다.',{stress:-2,heart:1}],['남자 동기에게 바꾸자고 한다‖ask','ally','동기가 바로 일어나 그 자리에 앉았습니다. “제가 술은 더 잘 따릅니다.” {W|의} 얼굴이 굳었습니다.'.replace('{W|의}','그 사람의'),{heart:2}],['한 시간만 앉아 있는다‖hide','let','시계를 아홉 번 봤습니다. 집에 와서 옷을 바로 빨았습니다.',{stress:8}]]},
 text:{w:'f',sev:2,to:2050,t:'밤 11시 40분',x:'밤 11시 40분에 {W|이} 문자를 보냈습니다. ‘자? 술 마시다가 생각나서.’ 이번 주에만 세 번째입니다.',q:'어떻게 할까요?',o:[
  ['업무 시간에만 연락 달라고 답한다‖frank','say','답장은 없었습니다. 이튿날 {W|은} 복도에서 인사를 안 받았습니다.',{stress:4}],['답하지 않고 화면을 모아 둔다‖check','keep','날짜와 시각이 보이게 찍어서 따로 모았습니다. 다섯 장이 됐습니다.',{insight:2,stress:3}],['믿을 만한 선배에게 보여 준다‖ask','ally','선배가 문자를 끝까지 읽고 말했습니다. “지우지 마. 나도 받은 적 있어.”',{heart:2,stress:-2}],['전화기를 꺼 둔다‖hide','let','아침에 켜니 두 통이 더 와 있었습니다.',{stress:7}]]},
 hand:{w:'f',sev:2,to:2050,t:'어깨 위의 손',x:'노래방에서 {W|이} 내 어깨에 손을 올립니다. 손을 내렸는데 다시 올립니다. 음악이 커서 옆 사람들은 모릅니다.',q:'어떻게 할까요?',o:[
  ['노래를 끄고 손 치우라고 말한다‖bold','say','방이 조용해졌습니다. 내 목소리만 마이크로 나갔습니다. 세 사람이 동시에 일어나 나를 문 쪽으로 데리고 나왔습니다.',{fame:1,stress:5}],['동료를 붙잡고 같이 나간다‖ask','ally','동료가 이유를 묻지 않고 가방을 챙겼습니다. 택시에서 말했습니다. “내가 본 거 다 적어 둘게.”',{heart:3,stress:2}],['나와서 시각과 자리를 적는다‖check','keep','편의점 앞에서 누가 어디 앉아 있었는지까지 적었습니다. 글씨가 많이 흔들렸습니다.',{insight:2,stress:5}],['끝날 때까지 견딘다‖hide','let','집에 오는 길이 기억나지 않습니다. 이튿날 {W|은} 아무 일도 없던 얼굴이었습니다.',{stress:12}]]},
 door:{w:'f',sev:3,to:2050,t:'출장지의 노크',x:'출장 간 숙소에서 {W|이} 방문을 두드립니다. “맥주 한잔만 하고 가.” 밤 열두 시가 넘었고 복도에는 아무도 없습니다.',q:'어떻게 할까요?',o:[
  ['문을 열지 않고 돌아가라고 말한다‖frank','say','문밖이 한참 조용했습니다. 발소리가 멀어진 뒤에 걸쇠를 하나 더 걸었습니다.',{stress:7}],['프런트에 전화한다‖rule','keep','직원이 올라왔습니다. 숙소 기록에 시각과 방 번호가 남았습니다.',{insight:2,stress:5}],['동료에게 전화를 걸어 둔 채 기다린다‖ask','ally','동료가 전화를 끊지 않았습니다. 노크 소리가 네 번 더 나는 걸 같이 들었습니다.',{heart:2,stress:5}]]},
 drink:{w:'m',sev:0,to:2032,t:'남자가 이것도 못 마셔',x:'{W|이} 맥주잔에 소주를 붓습니다. “남자가 이것도 못 마셔?” 벌써 네 번째 잔입니다.',q:'어떻게 할까요?',o:[
  ['못 마신다고 잔을 뒤집는다‖frank','say','{W|이} 혀를 찼습니다. 옆자리 후배가 조용히 자기 잔도 뒤집었습니다.',{stress:-2,heart:1}],['마시고 버틴다‖goal','let','집에 어떻게 왔는지 모릅니다. {W|은} 이튿날 나를 ‘우리 사람’이라고 불렀습니다.',{body:-2,fame:1,stress:4}],['물로 바꿔 달라고 직원에게 부탁한다‖check','work','직원이 눈을 찡긋했습니다. 물을 석 잔 마시고 제일 멀쩡하게 걸어 나왔습니다.',{insight:2}]]},
 night:{w:'m',sev:0,to:2033,t:'내 이름만 여섯 번',x:'다음 달 당직표에 내 이름이 여섯 번 있습니다. {W|이} 말합니다. “남자들이 좀 서자. 여직원들 밤에 위험하잖아.”',q:'뭐라고 할까요?',o:[
  ['똑같이 나누자고 한다‖rule','say','표를 다시 짰습니다. 여자 동료가 와서 말했습니다. “우리도 그게 나아. 빠지면 평가가 낮거든.”',{law:1,heart:2}],['이번 달만 서겠다고 한다‖ease','let','새벽 세 시에 컵라면을 먹었습니다. 그다음 달에도 여섯 번이었습니다.',{stress:6,body:-1}],['밤 근무를 줄일 방법을 적어 낸다‖check','work','전화로 되는 일을 아침으로 옮겼습니다. 모두의 당직이 하루씩 줄었습니다.',{insight:2,fame:1}]]},
 slap:{w:'m',sev:1,to:2038,t:'남자끼리 뭐 어때',x:'사우나에 다녀온 얘기를 하다가 {W|이} 지나가는 내 엉덩이를 칩니다. “남자끼리 뭐 어때.” 다들 웃습니다.',q:'어떻게 할까요?',o:[
  ['하지 말라고 말한다‖frank','say','웃음이 멈췄습니다. {W|이} “예민하네” 했습니다. 그 뒤로 내 옆을 지날 때 팔짱을 꼈습니다.',{stress:2}],['언제 누가 봤는지 적어 둔다‖check','keep','적다 보니 이번이 처음이 아니었습니다. 네 줄이 됐습니다.',{insight:2,stress:3}],['같이 웃는다‖ease','let','화가 났는데 왜 웃었는지 집에 와서 생각했습니다.',{stress:7}]]},
 tears:{w:'m',sev:0,to:2040,t:'화장실 맨 끝 칸',x:'오래 맡은 사건이 나쁘게 끝난 날, 눈이 빨간 채로 나오다 {W|과} 마주쳤습니다. “남자가 울긴. 누가 볼라.”',q:'뭐라고 할까요?',o:[
  ['좀 울었다고 말한다‖frank','say','{W|이} 수도꼭지를 틀어 놓고 서 있다가 말했습니다. “나는 차에서 운다.”',{heart:4,stress:-6}],['눈에 뭐가 들어갔다고 한다‖hide','let','{W|이} 고개를 끄덕였습니다. 둘 다 그 말을 믿지 않았습니다.',{stress:4}],['사건 얘기를 들려준다‖ask','ally','20분 동안 세면대 앞에서 얘기했습니다. {W|이} 그 사건 번호를 적어 갔습니다.',{heart:2,insight:2}]]},
 see:{w:'b',sev:2,to:2050,junior:1,t:'후배의 웃음',x:'회식 자리에서 {W|이} 후배 {V}의 손을 잡고 놓지 않습니다. {V|은} 웃고 있습니다. 잡힌 손이 떨리는 게 보입니다.',q:'어떻게 할까요?',o:[
  ['그 손 놓으시라고 말한다‖bold','say','다들 나를 봤습니다. {W|이} 손을 놓으며 웃었습니다. 나가는 길에 {V|이} 내 가방을 들어 줬습니다.',{heart:3,stress:4}],['{V|을} 불러내 먼저 보낸다‖care','ally','급한 전화가 왔다고 했습니다. 택시 문을 닫기 전에 {V|이} 말했습니다. “전화 안 온 거 알아요.”',{heart:4}],['본 것을 시각까지 적어 둔다‖check','keep','저녁 9시 12분, 창가 둘째 자리. 나중에 누가 물으면 답할 수 있게 적었습니다.',{insight:2,stress:2}],['못 본 척한다‖hide','let','돌아오는 길에 {V|이} 나를 봤는지 생각했습니다. 봤습니다.',{stress:9}]]},
 desk:{w:'b',sev:2,to:2050,rung:2,junior:1,t:'내 책상에 놓인 봉투',x:'후배 {V|이} 봉투를 내 책상에 놓습니다. {W|이} 한 일이 날짜별로 적혀 있습니다. {W|은} 나와 오래 일한 사람입니다.',q:'봉투를 어떻게 할까요?',o:[
  ['정해진 절차대로 조사를 연다‖rule','open','{V|이} 물었습니다. “저한테 안 좋은 일 생기나요?” 그러지 않게 하는 게 내 일이라고 했습니다.',{law:2,stress:5}],['{V|의} 얘기부터 끝까지 듣는다‖care'.replace('{V|의} ','본인 '),'open','두 시간이 걸렸습니다. 봉투에 없던 날짜가 세 개 더 나왔습니다. 그다음 조사를 열었습니다.',{heart:4,stress:5}],['조용히 {W|을} 다른 곳으로 보낸다‖ease','move','{W|이} 짐을 쌌습니다. 새로 간 곳에도 후배가 있다는 생각은 나중에 들었습니다.',{stress:7}],['둘이 잘 얘기해 보라고 한다‖hide','bury','{V|이} 봉투를 도로 가져갔습니다. 석 달 뒤 사직서가 왔습니다.',{stress:10,heart:-3}]]}
};
const S_=(n,x,q,o)=>({n,t:x.replace(/ +/g,' ').trim(),q,o:o.filter(Boolean)}),T_=e=>A[e.mt]?.t;
const say=(o,e,n,a,x)=>{note(o,e,n,'me',e.w.who,a,null,e.f0?[e.f0]:[],x);e.last=n},tell=(o,e,n,a,x)=>note(o,e,n,e.w.who,'me',a,null,e.f0?[e.f0]:[],x),end=(e,k)=>{e.end=k},pull=(o,v)=>{const g=G(o);g.pull=cap(+(g.pull+v).toFixed(1),-9,9);return {}};
/* what I did, as it is written down */
const DID={say:'그 자리에서 말했다',work:'일로 답했다',let:'그냥 넘어갔다',ally:'옆 사람에게 도움을 청했다',keep:'날짜와 시각을 적어 뒀다',open:'조사를 열었다',move:'조용히 자리를 옮기게 했다',bury:'둘이 얘기하라고 돌려보냈다'};
const acts=(o,e,n,L_)=>L_.map(([l,k,x,fx])=>[sub(e,l),0,sub(e,x),fx,()=>{say(o,e,n,k,`‘${T_(e)}’ 일이 있던 날, ${DID[k]}`);e.did=k;e.ev=(e.ev||0)+(k==='keep'?1:0);if(k==='ally')e.ally=1;const s=A[e.mt].sev,r=hash(o.seed,'go',e.i,n);
  if(k==='work'){pull(o,2);end(e,'done')}else if(k==='open'){e.ev=2;e.ally=1;e.rep=n;e.nx=n+2+Math.floor(r*3);e.next='hear'}else if(k==='move'){e.nx=n+14+Math.floor(r*20);e.next='moved'}else if(k==='bury'){pull(o,-3);e.nx=n+10+Math.floor(r*16);e.next='left'}
  else if(!s&&!['say','let'].includes(k))end(e,'done');else e.nx=n+2+Math.floor(r*4);return {}}]);
const SC={
 first:(o,e,n)=>{const z=A[e.mt];return S_(z.t,sub(e,z.x),sub(e,z.q),acts(o,e,n,z.o))},
 /* said to their face, and it worked */
 stop:(o,e,n)=>S_('달라진 사람',pick(e,[e.mt==='see'?'{W|이} 복도에서 나를 세웠습니다. “그때 일은 내가 잘못했어요.” 나는 그 말을 {V}에게 하라고 했고, {W|은} 정말 그렇게 했습니다.':sub(e,'{W|이} 복도에서 나를 세웠습니다. “그때 일은 내가 잘못했어요.” 듣고 싶던 말인지는 잘 모르겠습니다.'),sub(e,'{W|이} 요즘은 말을 하다가 멈추고 고릅니다. 회의가 조금 짧아졌습니다.'),sub(e,'{W|이} 새로 온 사람에게 말하는 게 들립니다. “여기서는 그런 말 하면 안 돼.”')]),'어떻게 할까요?',[
  ['알겠다고 한다‖ease',0,'그 뒤로 둘 사이에는 일 얘기만 남았습니다. 그거면 됐습니다.',{stress:-6},()=>{tell(o,e,n,'stopped',sub(e,'{W|은} 그 뒤로 그러지 않았다'));pull(o,1);end(e,'stop');return {}}],
  ['다른 사람에게도 그러지 말라고 한다‖rule',0,sub(e,'{W|이} 고개를 끄덕였습니다. 며칠 뒤 옆 부서 사람이 나한테 커피를 사 줬습니다. 이유는 말하지 않았습니다.'),{heart:3,stress:-4},()=>{tell(o,e,n,'stopped',sub(e,'{W|은} 그 뒤로 그러지 않았다'));pull(o,2);end(e,'stop');return {}}]]),
 again:(o,e,n)=>{const gr=A[e.mt].sev>=2;return S_('또 그 사람',pick(e,e.mt==='see'?['회식에서 {W|이} 또 {V}의 옆자리에 앉았습니다. {V|이} 자리를 바꾸려다 멈추고 나를 봅니다.','{V|이} 휴대폰을 내밉니다. {W|이} 밤 열한 시에 보낸 문자입니다. ‘왜 답이 없어?’ 같은 문자가 열 개 더 있습니다.']:gr?[sub(e,'{W|이} 또 그랬습니다. 이번에는 더 가까웠습니다. 지난번보다 덜 놀란 게 더 무섭습니다.'),sub(e,'{W|이} 지나가며 작게 말합니다. “그때 일은 둘만 알지?” 둘만 아는 일이 아니게 만들 수 있습니다.')]:[sub(e,'{W|이} 지난번과 똑같은 말을 합니다. 이제는 다른 사람도 따라 합니다.'),sub(e,'{W|이} 같은 말을 또 합니다. 이번에는 새로 온 사람도 같이 듣고 있습니다.')])+(e.ev?` 적어 둔 것이 ${['','하나','둘','셋','넷','다섯'][Math.min(5,e.ev)]} 있습니다.`:''),'이번에는 어떻게 할까요?',[
  ['정식으로 신고한다‖rule',0,sub(e,e.ev?'적어 둔 것을 봉투에 담아 냈습니다. 접수한 직원이 날짜를 하나씩 확인했습니다. “이렇게 적어 오시는 분이 드물어요.”':'기억나는 대로 적어 냈습니다. 날짜 칸에서 자꾸 멈췄습니다.'),{law:2,stress:7},()=>{say(o,e,n,'reported',sub(e,'{W|을} 정식으로 신고했다'));e.rep=n;e.next='hear';e.nx=n+2+Math.floor(hash(o.seed,'hr',e.i)*3);return {}}],
  e.ev<4?['이번에도 적어 둔다‖check',0,'날짜, 시각, 누가 옆에 있었는지. 쓰는 데 4분이 걸렸습니다.',{insight:2,stress:5},()=>{e.ev++;say(o,e,n,'kept',`‘${T_(e)}’ 일을 또 적어 뒀다`);e.nx=n+2+Math.floor(hash(o.seed,'ag',e.i,n)*4);return {}}]:null,
  ['모두가 듣게 그만하라고 한다‖bold',0,sub(e,'내 목소리가 생각보다 컸습니다. 저쪽에서 누가 “맞아요” 하고 말했습니다. {W|이} 그쪽을 먼저 봤습니다.'),{fame:2,stress:4},()=>{e.ally=1;e.loud=(e.loud||0)+1;say(o,e,n,'loud',sub(e,'모두가 듣는 데서 {W}에게 그만하라고 했다'));e.nx=n+2+Math.floor(hash(o.seed,'ld',e.i,n)*3);return {}}],
  e.mt==='see'?['{V}의 자리를 옮겨 준다‖hide',0,'{V|이} 두 층 아래로 짐을 옮겼습니다. “감사합니다”라고 했지만 상자를 든 건 {V}였고 {W|은} 그대로 있습니다.',{stress:5},()=>{say(o,e,n,'moved them',sub(e,'{V}의 자리를 옮겨 줬다'));pull(o,-1);e.next='other';e.nx=n+8+Math.floor(hash(o.seed,'ot',e.i)*14);return {}}]:['자리를 옮겨 달라고 한다‖hide',0,pick(e,['창문 없는 방으로 옮겼습니다. {W}의 자리는 그대로입니다.','두 층 아래로 짐을 옮겼습니다. 사람들은 내가 왜 옮겼는지 {W}에게 들었습니다.','새 자리는 조용합니다. 점심때마다 {W|이} 어디에 앉는지 먼저 보게 됩니다.']),{stress:6},()=>{say(o,e,n,'moved me','내가 자리를 옮겼다');pull(o,-2);e.next='other';e.nx=n+8+Math.floor(hash(o.seed,'ot',e.i)*14);return {}}]])},
 /* the answer to a report. win · mid · lose is settled in walk, before it is opened */
 hear:(o,e,n)=>{const r=e.res,boss=e.did==='open';return S_('조사 결과',r==='win'?sub(e,pick(e,['조사가 끝났습니다. {W|은} 징계를 받고 다른 곳으로 갔습니다. 조사하는 동안 두 사람이 더 나와서 말했습니다.','조사 결과가 나왔습니다. {W}의 이름이 명단에서 빠졌습니다. 게시판 앞에 사람들이 모였다가 조용히 흩어졌습니다.']))
   :r==='mid'?sub(e,pick(e,['조사 결과는 ‘주의’입니다. {W|은} 같은 층에 그대로 있습니다. 이제 나를 보면 먼저 길을 비킵니다.','조사가 끝났습니다. {W|은} 교육을 네 시간 받았습니다. 그게 전부입니다.'])):sub(e,pick(e,['조사 결과는 ‘확인되지 않음’입니다. 그사이 {W|이} 억울하다는 말을 하고 다녔습니다. 몇 사람이 나와 밥을 먹지 않습니다.','증거가 모자란다는 종이 한 장이 왔습니다. {W|은} 이튿날 웃으며 출근했습니다.'])),boss?sub(e,'{V}에게 뭐라고 할까요?'):'결과를 받고 어떻게 할까요?',
  r==='win'?[['평소처럼 출근한다‖goal',0,'책상에 누가 놓고 간 쪽지가 있었습니다. ‘저도 겪었어요. 고마워요.’ 이름은 없었습니다.',{stress:-10,fame:2},()=>{fin(o,e,n,'win');return {}}],['도와준 사람들과 밥을 먹는다‖care',0,'다들 그 얘기는 안 하고 반찬 얘기만 했습니다. 밥값을 서로 내겠다고 했습니다.',{heart:4,stress:-10},()=>{fin(o,e,n,'win');return {}}]]
  :[['다시 조사해 달라고 한다‖bold',0,'처음부터 다시 적었습니다. 이번에는 같이 이름을 써 주겠다는 사람이 있었습니다.',{law:2,stress:7},()=>{say(o,e,n,'appealed','결과를 받아들이지 않고 다시 조사해 달라고 했다');e.ev++;e.ally=1;if(e.twice){fin(o,e,n,r);return {}}e.twice=1;e.rep=n;e.next='hear';e.nx=n+3+Math.floor(hash(o.seed,'h2',e.i)*4);return {}}],
   ['여기까지 한 걸로 됐다고 한다‖ease',0,'서류를 상자에 넣고 테이프를 붙였습니다. 버리지는 않았습니다.',{stress:-3},()=>{fin(o,e,n,r);return {}}],
   ['같은 일을 겪은 사람을 찾아본다‖ask',0,'세 사람을 만났습니다. 한 사람은 10년 전 일이었습니다. 날짜를 아직 외우고 있었습니다.',{heart:4,insight:2},()=>{say(o,e,n,'asked round','같은 일을 겪은 사람들을 만났다');fin(o,e,n,r);e.end=null;e.next='other';e.nx=n+12+Math.floor(hash(o.seed,'ar',e.i)*18);return {}}]])},
 /* I let it pass, or went away, and it happened to somebody else */
 other:(o,e,n)=>S_('나 다음 사람',e.mt==='see'?'{V|이} 오랜만에 찾아와 문을 닫습니다. “{W|이} 새로 온 사람한테도 그러고 있어요. 저한테 한 거랑 똑같이요.”':sub(e,'새로 온 {V|이} 문을 닫고 묻습니다. “혹시 {W|이} 예전에도 그랬어요?” 내가 겪은 것과 같은 얘기입니다.'),sub(e,'{V}에게 뭐라고 할까요?'),[
  [e.mt==='see'?'그때 본 것을 같이 써낸다‖care':'나도 겪었다고 말하고 같이 신고한다‖care',0,e.mt==='see'?'둘이 나란히 앉아 적었습니다. {V|이} 내가 쓴 것을 읽고 말했습니다. “그때 다 보셨구나.”':sub(e,'둘이 나란히 앉아 적었습니다. {V|이} 내 날짜를 보고 말했습니다. “저보다 훨씬 전이네요.”'),{heart:5,stress:4},()=>{say(o,e,n,'reported',sub(e,'{V|과} 같이 {W|을} 신고했다'));e.ev=(e.ev||0)+2;e.ally=1;e.rep=n;e.next='hear';e.nx=n+2+Math.floor(hash(o.seed,'o2',e.i)*3);return {}}],
  ['적어 두는 방법을 알려 준다‖check',0,sub(e,'날짜, 시각, 옆에 있던 사람. {V|은} 그날부터 작은 수첩을 들고 다녔습니다.'),{insight:2,heart:2},()=>{say(o,e,n,'taught','후배에게 적어 두는 방법을 알려 줬다');e.ev=(e.ev||0)+1;end(e,'taught');return {}}],
  [e.mt==='see'?'내가 나설 일은 아니라고 한다‖hide':'그런 일은 몰랐다고 한다‖hide',0,sub(e,'{V|이} 알겠다고 하고 문을 열었습니다. 나가면서 한 번 돌아봤습니다.'),{stress:10},()=>{say(o,e,n,'denied',e.mt==='see'?'후배에게 내가 나설 일은 아니라고 했다':'후배에게 몰랐다고 말했다');end(e,'denied');return {}}]]),
 moved:(o,e,n)=>S_('옮겨 간 곳에서 온 소식',sub(e,'다른 부서로 보낸 {W}의 소식이 왔습니다. 거기서도 같은 신고가 들어왔답니다. 그쪽에서 예전에 무슨 일이 있었는지 묻습니다.'),'뭐라고 답할까요?',[
  ['그때 있었던 일을 다 말한다‖frank',0,'전화기 너머에서 받아 적는 소리가 났습니다. 왜 그때 조사하지 않았느냐는 질문에는 대답이 늦었습니다.',{heart:3,stress:5,fame:-2},()=>{say(o,e,n,'told','그때 조용히 넘긴 일을 사실대로 말했다');end(e,'told');return {}}],
  ['특별한 일은 없었다고 한다‖hide',0,'전화를 끊고 한참 수화기를 들고 있었습니다.',{stress:10},()=>{say(o,e,n,'denied','특별한 일은 없었다고 답했다');pull(o,-2);end(e,'denied');return {}}]]),
 left:(o,e,n)=>S_('사직서를 낸 사람',sub(e,'그만둔 {V|을} 길에서 만났습니다. 다른 일을 하고 있답니다. “그때 봉투, 아직 갖고 있어요.”'),sub(e,'{V}에게 뭐라고 할까요?'),[
  ['미안했다고 말한다‖frank',0,sub(e,'{V|이} 한참 나를 봤습니다. “그 말은 그때 해 주셨어야죠.” 그래도 가지 않고 서 있었습니다.'),{heart:4,stress:5},()=>{say(o,e,n,'sorry',sub(e,'{V}에게 그때 일을 사과했다'));end(e,'sorry');return {}}],
  ['지금이라도 봉투를 달라고 한다‖goal',0,'늦은 조사가 열렸습니다. 시간이 지나 안 되는 것도 있었고, 되는 것도 있었습니다.',{law:3,stress:6},()=>{say(o,e,n,'reported',sub(e,'늦게나마 {W}의 일을 조사하게 했다'));e.ev=2;e.rep=n;e.next='hear';e.nx=n+3;return {}}],
  ['잘 지내라고 하고 간다‖ease',0,'신호가 세 번 바뀌도록 뒤를 안 돌아봤습니다.',{stress:7},()=>{say(o,e,n,'walked on','사과하지 못하고 지나갔다');end(e,'left');return {}}]]),
 echo:(o,e,n)=>S_('몇 년 뒤의 후배',pick(e,[e.did==='open'?'그때 봉투를 들고 왔던 후배가 이제 자기 방을 갖게 됐습니다. 문에 쪽지가 붙어 있습니다. ‘얘기할 것 있으면 그냥 들어오세요.’':'새로 온 후배가 자기소개를 하다가 내 이름을 말합니다. “선배님이 신고하신 얘기 듣고, 여기는 다닐 만하겠다고 생각했어요.”','교육 시간에 강사가 사례를 하나 읽습니다. 이름은 가렸지만 내 얘기입니다. 그 뒤로 바뀐 규칙이 다음 장에 적혀 있습니다.']),'어떻게 할까요?',[
  ['그때 무서웠다고 말한다‖frank',0,'다들 펜을 내려놓고 들었습니다. 용감했다는 말보다 그 말을 더 오래 기억하더랍니다.',{heart:4,stress:-8},()=>{tell(o,e,n,'echoed','몇 년 뒤, 그 신고 덕에 달라진 것을 봤다');pull(o,2);end(e,'echo');return {}}],
  ['웃고 일 얘기로 넘어간다‖ease',0,'그날 퇴근길은 조금 가벼웠습니다.',{stress:-6},()=>{tell(o,e,n,'echoed','몇 년 뒤, 그 신고 덕에 달라진 것을 봤다');end(e,'echo');return {}}]]),
 /* ---- somebody comes up to me */
 come:(o,e,n)=>!e.w.id?S_('모르는 사람의 번호',pick(e,['서점에서 책을 고르는데 모르는 사람이 말을 겁니다. “아까부터 봤어요. 번호 좀 주세요.” 대답하기 전에 벌써 휴대폰을 내밉니다.','같은 건물에서 몇 번 마주친 사람이 길을 막고 섭니다. “이름이 뭐예요? 저는 이미 아는데.” 웃으면서 말합니다.']),'어떻게 할까요?',[
  ['번호를 준다‖bold',0,'두 번 만났습니다. 그 사람은 내 얘기에 한 번도 되묻지 않았습니다. 세 번째는 만나지 않았습니다.',{stress:2,insight:2},()=>{note(o,e,n,'me',null,'met',null,[e.f0],'모르는 사람과 두 번 만나고 그만뒀다');drop(o,e,n,.35);return {}}],
  ['싫다고 분명히 말한다‖frank',0,'그 사람이 웃던 얼굴을 멈췄습니다. “비싸게 구네.” 나는 계산대 쪽으로 걸어갔습니다.',{stress:3},()=>{note(o,e,n,'me',null,'declined',null,[e.f0],'모르는 사람에게 싫다고 말했다');drop(o,e,n,.6);return {}}],
  ['만나는 사람이 있다고 한다‖hide',0,'그 사람이 반지 없는 손을 봤습니다. 그래도 길은 비켰습니다.',{stress:3},()=>{note(o,e,n,'me',null,'declined',null,[e.f0],'모르는 사람에게 만나는 사람이 있다고 둘러댔다');drop(o,e,n,.5);return {}}]]):S_('먼저 온 사람',pick(e,['{W|이} 먼저 말을 겁니다. “아까부터 말 걸까 말까 세 번 고민했어요. 커피 한잔할래요?”','{W|이} 명함 뒤에 번호를 적어 내밉니다. “연락 안 주셔도 돼요. 그런데 주시면 좋겠어요.”','아는 사람이 {W|을} 데리고 나왔습니다. {W|이} 말합니다. “제가 만나게 해 달라고 졸랐어요.”','비 오는 정류장에서 {W|이} 우산을 반쯤 내 쪽으로 기울입니다. “같은 방향이면 좋겠는데요.”']),'어떻게 할까요?',[
  ['좋다고 한다‖bold',0,'{W|이} 진짜냐고 두 번 물었습니다. 번호를 주고받았습니다.',{stress:-6,heart:1},()=>{note(o,e,n,'me',e.w.who,'met',null,[e.f0],'먼저 다가온 사람과 만나기로 했다');end(e,'met');return {act:{love:e.w.id}}}],
  ['오늘은 얘기만 하자고 한다‖ask',0,'한 시간을 얘기했습니다. 헤어질 때 {W|이} 다음을 물었고, 나는 우연히 또 만나면 그러자고 했습니다.',{stress:-4,insight:1},()=>{note(o,e,n,'me',e.w.who,'talked',null,[e.f0],'먼저 다가온 사람과 얘기만 했다');end(e,'talked');return {}}],
  ['미안하지만 아니라고 한다‖frank',0,'{W|이} 고개를 끄덕였습니다. “말해 줘서 고마워요.” 그러고는 정말 갔습니다.',{},()=>{note(o,e,n,'me',e.w.who,'declined',null,[e.f0],'먼저 다가온 사람에게 아니라고 했다');end(e,'no');return {}}]]),
 push:(o,e,n)=>{const law=yearOf(n)>2021;return S_('싫다고 했는데',pick(e,['싫다고 말한 사람이 퇴근 시간에 건물 앞에 서 있습니다. 이번 주에만 네 번째입니다. 손에는 또 꽃이 있습니다.','거절한 사람에게서 모르는 번호로 전화가 옵니다. 막으면 다른 번호로 옵니다. 오늘은 내가 점심에 뭘 먹었는지 말합니다.']),'어떻게 할까요?',[
  ['경찰에 신고한다‖rule',0,law?'경찰이 바로 떨어지라고 명령했습니다. 건물 앞이 비었습니다. 2주 동안은 그래도 돌아봤습니다.':'경찰이 말했습니다. “사귀던 사이는 아니고요? 8만 원짜리 딱지예요.” 그래도 기록은 남겼습니다.',{law:2,stress:law?2:7},()=>{note(o,e,n,'me',null,'police',null,[e.f0],'싫다는데 계속 찾아오는 사람을 경찰에 신고했다');if(law||hash(o.seed,'pl',e.i)<.55)end(e,'over');else{e.twice=(e.twice||0)+1;e.ev=1;if(e.twice>1)end(e,'over');else{e.next='push';e.nx=n+2}}return {}}],
  ['동료들과 같이 나간다‖ask',0,'동료 셋이 양옆과 뒤에서 걸었습니다. 한 사람이 그 사람 앞에서 휴대폰으로 사진을 찍었습니다. 다음 날부터 안 보였습니다.',{heart:4,stress:3},()=>{note(o,e,n,'me',null,'with friends',null,[e.f0],'동료들과 같이 퇴근하며 그 사람을 돌려보냈다');end(e,'over');return {}}],
  ['집에 가는 길을 바꾼다‖hide',0,'20분을 더 돌아서 갔습니다. 잘못한 사람은 내가 아닌데 길은 내가 바꿨습니다.',{stress:10},()=>{note(o,e,n,'me',null,'another way',null,[e.f0],'집에 가는 길을 바꿨다');e.twice=(e.twice||0)+1;if(e.twice>1)end(e,'over');else{e.next='push';e.nx=n+1+Math.floor(hash(o.seed,'pw',e.i)*3)}return {}}]])},
 /* ---- a child. w a woman carries it · m the one beside her */
 body:(o,e,n,env)=>S_('아무도 모르는 석 달',env.sex==='f'?`아침마다 세면대를 붙잡고 있습니다. 아직 일터에는 말하지 않았습니다. ${era(yearOf(n))<.35?'지난해에 임신한 선배는 그달에 한직으로 갔습니다.':'지난해에 임신한 선배는 단축 근무를 했습니다.'}`:'옆 사람이 아침마다 세면대를 붙잡고 있습니다. 나는 등을 두드리는 것 말고 할 게 없습니다.',env.sex==='f'?'일터에 언제 말할까요?':'무엇을 할까요?',env.sex==='f'?[
  ['오늘 바로 말한다‖frank',0,era(yearOf(n))<.35?'윗사람이 축하한다고 하고 달력부터 봤습니다. 그래도 밤 당직에서는 이름이 빠졌습니다.':'팀 사람들이 내 의자를 바꿔 주고 밤 일정을 지웠습니다. 누가 책상에 크래커를 놓고 갔습니다.',{stress:-5},()=>{e.told=1;say(o,e,n,'told work','임신한 것을 일찍 알렸다');e.nx=n+4;e.next='late';return {}}],
  ['큰 사건을 끝내고 말한다‖goal',0,'법정에서 두 시간을 서 있었습니다. 끝나고 복도 의자에서 삼십 분을 못 일어났습니다. 사건은 이겼습니다.'.replace('사건은 이겼습니다.','맡은 일은 끝냈습니다.'),{law:3,stress:8,fame:2},()=>{say(o,e,n,'told late','맡은 사건을 끝낸 뒤에 임신을 알렸다');e.hard=1;e.nx=n+4;e.next='late';return {}}],
  ['먼저 겪은 선배에게 물어본다‖ask',0,'선배가 자기가 쓰던 종이를 줬습니다. 언제 누구에게 무엇을 말할지 순서대로 적혀 있었습니다. 맨 밑 줄은 ‘미안하다고 하지 말 것’이었습니다.',{heart:3,stress:-5},()=>{e.told=1;say(o,e,n,'told work','선배에게 먼저 묻고 임신을 알렸다');e.nx=n+4;e.next='late';return {}}]]:[
  ['새벽에 먹고 싶다는 걸 사러 간다‖care',0,'세 군데를 돌아 자두를 구했습니다. 돌아오니 이제 다른 게 먹고 싶답니다.',{heart:4,stress:2},()=>{say(o,e,n,'looked after','새벽에 먹고 싶다는 것을 사러 다녔다');e.nx=n+4;e.next='late';return {act:{warm:4}}}],
  ['병원 가는 날을 다 적어 둔다‖check',0,'열한 번 가운데 아홉 번을 같이 갔습니다. 화면 속 콩알만 한 것이 팔을 흔들었습니다.',{heart:3},()=>{say(o,e,n,'looked after','병원 가는 날마다 같이 갔다');e.nx=n+4;e.next='late';return {act:{warm:4}}}],
  ['돈을 더 벌어야겠다고 마음먹는다‖gain',0,'일을 더 맡았습니다. 집에 오면 불이 꺼져 있는 날이 많았습니다.',{law:2,stress:6},()=>{say(o,e,n,'worked more','아이를 기다리며 일을 더 맡았다');e.nx=n+4;e.next='late';return {act:{warm:-3,cash:150}}}]]),
 late:(o,e,n,env)=>{const y=yearOf(n),E=era(y),solo=env.job==='solo';return S_('자리를 비우는 일',env.sex==='f'?`배가 책상에 닿습니다. ${solo?'사무실 문에 무엇을 써 붙일지 정해야 합니다.':'출산휴가 석 달은 정해져 있습니다. 그 뒤를 정해야 합니다.'}`:`다음 달이면 아이가 나옵니다. ${E<.35?'육아휴직을 쓴 남자는 이 건물에 아직 없습니다.':'옆방 남자 동료가 육아휴직에서 막 돌아왔습니다.'}`,env.sex==='f'?'얼마나 쉴까요?':'육아휴직을 쓸까요?',env.sex==='f'?[
  ['석 달만 쉬고 돌아온다‖goal',0,solo?'석 달 뒤 날짜를 문에 적어 붙였습니다.':'인수인계 종이를 석 장 썼습니다. 마지막 장은 ‘금방 옵니다’였습니다.',{stress:3},()=>lv(o,e,n,3,'석 달을 쉬기로 했다')],
  ['반년을 쉰다‖check',0,'달력에 돌아올 날을 적고 동그라미를 쳤습니다. 생각보다 멀어 보였고, 지나고 나면 짧을 겁니다.',{stress:-2},()=>lv(o,e,n,6,'반년을 쉬기로 했다')],
  ['한 해를 쉰다‖care',0,E<.35?'윗사람이 물었습니다. “돌아올 거지?” 세 번이나 물었습니다.':'다들 잘 다녀오라고 했습니다. 내 자리는 비워 두겠답니다.',{stress:-5,heart:3},()=>lv(o,e,n,12,'한 해를 쉬기로 했다')]]:[
  ['쓰지 않고 일한다‖goal',0,'출근길에 아기 울음소리가 귀에 남아 있었습니다. 점심시간마다 사진을 봤습니다.',{stress:3},()=>lv(o,e,n,0,'육아휴직을 쓰지 않았다')],
  ['석 달을 쓴다‖check',0,E<.35?'윗사람이 웃으며 물었습니다. “네가 애를 낳았냐?” 서류는 그래도 통과됐습니다.':'팀에서 기저귀를 한 상자 보내왔습니다.',{heart:3,stress:E<.35?5:-2},()=>lv(o,e,n,3,'육아휴직을 석 달 쓰기로 했다')],
  ['한 해를 쓴다‖bold',0,E<.35?'건물에서 내가 처음이랍니다. 승진은 포기한 거냐고 묻는 사람이 다섯이었습니다.':'올해 다섯 번째 남자 휴직자랍니다. 먼저 쓴 사람이 놀이터 지도를 줬습니다.',{heart:5,stress:E<.35?7:-3},()=>lv(o,e,n,12,'육아휴직을 한 해 쓰기로 했다')]])},
 back:(o,e,n,env)=>{const E=era(yearOf(n));return S_('다시 출근한 날',E<.35&&(e.mo||0)>=6?'내 자리에 다른 사람이 앉아 있습니다. 새 자리는 복도 끝 창고 옆입니다. “잠깐만 거기 있어요.”':'책상이 그대로 있습니다. 서랍에 쉬기 전에 먹다 만 사탕이 있습니다. 어린이집에서 전화가 옵니다. 열이 난답니다.','어떻게 할까요?',[
  ['쉬기 전에 하던 일을 달라고 한다‖goal',0,'처음 두 주는 하루가 너무 짧았습니다. 셋째 주부터는 손이 먼저 기억했습니다.',{law:3,stress:6},()=>{say(o,e,n,'back','쉬고 돌아와 하던 일을 다시 맡았다');pull(o,1);end(e,'back');return {}}],
  ['일찍 퇴근하는 날을 정해 둔다‖care',0,E<.35?'수요일마다 다섯 시에 나갔습니다. 뒤통수가 따가웠습니다. 아이는 수요일을 제일 먼저 외웠습니다.':'수요일마다 다섯 시에 나갔습니다. 두 사람이 따라서 수요일을 비웠습니다.',{heart:5,stress:E<.35?3:-4},()=>{say(o,e,n,'back','쉬고 돌아와 일찍 퇴근하는 날을 정했다');end(e,'back');return {act:{kid:8}}}],
  ['부모님께 맡아 달라고 부탁한다‖ask',0,env.mom?'엄마가 반찬통을 들고 왔습니다. “나는 너를 가게에서 키웠어.” 아이는 석 달 만에 엄마 말투를 배웠습니다.':'동생이 일주일에 이틀을 봐 주기로 했습니다. 아이가 동생을 더 좋아합니다.',{heart:2,stress:-5},()=>{say(o,e,n,'back','쉬고 돌아와 가족에게 아이를 맡겼다');end(e,'back');return {}}]])},
 /* ---- a man who was never sent: the question comes back (service_life.js) */
 free:(o,e,n,env)=>S_('어느 부대 나왔어?',pick(e,[`저녁 자리에서 다들 군대 얘기를 합니다. ${'{W|이}'} 나를 봅니다. “어디서 근무했어?”`]),'뭐라고 할까요?',[
  ['면제였다고 말한다‖frank',0,env.free==='home'?'집안 사정을 짧게 말했습니다. {W|이} 잔을 채워 주며 말했습니다. “그게 더 힘든 거야.”':env.free==='sick'?`${'{W|이}'} 어디가 안 좋으냐고 물었습니다. ${env.ill}. 그다음부터 나에게 무거운 걸 안 시켰습니다.`:'어디가 아팠냐고 묻습니다. 그때 외운 대로 말했습니다. 한 줄이 생각나지 않았습니다.',env.free==='dodge'?{stress:10}:{heart:2,stress:2},()=>{say(o,e,n,'told','군대에 가지 않았다고 말했다');end(e,'told');return {}}],
  ['눈 치운 얘기를 지어낸다‖hide',0,'다들 웃었습니다. 누가 몇 년도 군번이냐고 물었습니다. 화장실에 간다고 일어났습니다.',{stress:8},()=>{say(o,e,n,'lied','군대에 다녀온 척했다');pull(o,-1);end(e,'lied');return {}}],
  ['다른 사람에게 되묻는다‖ease',0,'{W|이} 자기 얘기를 사십 분 했습니다. 아무도 다시 묻지 않았습니다.',{stress:3},()=>{say(o,e,n,'turned it','군대 얘기를 다른 사람에게 돌렸다');end(e,'turned');return {}}]]),
 paper:(o,e,n,env)=>S_('빈칸 하나','높은 자리에 이름이 올랐습니다. 서류에 ‘군대에 가지 않은 이유’를 쓰는 칸이 있습니다. 신문사에도 같은 서류가 갑니다.','뭐라고 쓸까요?',env.free==='dodge'?[
  ['그때 한 일을 사실대로 쓴다‖frank',0,'이름은 명단에서 빠졌습니다. 신문에 네 줄이 났습니다. 그날 밤은 오래 잤습니다.',{fame:-8,heart:5,stress:-10},()=>{say(o,e,n,'owned','돈을 주고 군대를 피한 일을 스스로 밝혔다');pull(o,-6);end(e,'owned');return {act:{unseed:'dodge'}}}],
  ['진단서에 적힌 대로 쓴다‖hide',0,'칸을 채웠습니다. 글씨가 평소보다 반듯했습니다.',{stress:12},()=>{say(o,e,n,'wrote it','군대에 가지 않은 이유를 거짓으로 적었다');end(e,'lied');return {}}],
  ['이번에는 이름을 빼 달라고 한다‖ease',0,'이유를 묻기에 집안일이라고 했습니다. 아무도 더 묻지 않았습니다.',{stress:6},()=>{say(o,e,n,'stepped back','높은 자리에서 스스로 이름을 뺐다');pull(o,-3);end(e,'back');return {}}]]:[
  ['진료 기록까지 모두 붙인다‖check'.replace('진료 기록',env.free==='home'?'가족 서류':'진료 기록'),0,'기자가 전화해서 두 가지를 더 물었습니다. 다음 날 기사에는 그 얘기가 없었습니다.',{law:2,stress:3},()=>{say(o,e,n,'showed','군대에 가지 않은 이유를 서류로 보였다');pull(o,2);end(e,'showed');return {}}],
  ['한 줄로 짧게 쓴다‖frank',0,env.free==='home'?'‘어머니와 동생을 혼자 돌봄.’ 담당자가 읽고 도장을 찍었습니다.':`‘${env.ill}.’ 담당자가 읽고 도장을 찍었습니다.`,{stress:1},()=>{say(o,e,n,'wrote it','군대에 가지 않은 이유를 한 줄로 적었다');end(e,'wrote');return {}}]]),
 /* ---- somebody from the three years in uniform */
 army:(o,e,n,env)=>{const k=env.mil?.p||0,w=env.mil?.who,X=[w?`법무관 때 맡은 ‘${w.t}’ 사건의 ${w.A}에게서 연락이 왔습니다. “그때 제 말이 맞다고 해 준 사람은 한 명뿐이었어요.” 밥을 사겠답니다.`:['예전 부대에서 상담했던 병사가 찾아왔습니다. 지금은 아이가 둘이랍니다. “그날 밤에 문 안 열어 주셨으면 저 진짜 큰일 났어요.”','배를 타고 상담하러 가던 섬의 할머니가 미역을 한 상자 보냈습니다. 쪽지에는 ‘염소가 새끼를 넷 낳았다’라고 적혀 있습니다.','국방부에서 같이 밤을 새우던 사람이 전화했습니다. 그때 둘이 쓴 종이가 아직도 본보기로 쓰인답니다.'][k]];return S_('제복을 입던 때 사람',X[0],'어떻게 할까요?',[
  ['그때 얘기를 오래 나눈다‖care',0,w?'국밥집에서 두 시간을 얘기했습니다. 계산대 앞에서 서로 밀었습니다.':'사진첩을 꺼냈습니다. 둘 다 머리가 짧고 얼굴이 까맸습니다.',{heart:4,stress:-8},()=>{tell(o,e,n,'from the army','법무관 시절에 만난 사람에게서 소식이 왔다');end(e,'army');return {}}],
  ['지금 어떻게 사는지 묻는다‖ask',0,'답이 길었습니다. 잘 산다는 말을 일곱 가지로 했습니다.',{insight:2,heart:2,stress:-4},()=>{tell(o,e,n,'from the army','법무관 시절에 만난 사람에게서 소식이 왔다');end(e,'army');return {}}]])}
};
/* names and their particles, everywhere at once */
for(const k in SC){const f=SC[k];SC[k]=(o,e,n,env)=>{const s=f(o,e,n,env),z=x=>typeof x==='function'?()=>sub(e,x()):sub(e,x);return {...s,t:z(s.t),q:z(s.q),o:s.o.map(c=>[z(c[0]),c[1],z(c[2]),...c.slice(3)])}}}
function lv(o,e,n,mo,x){say(o,e,n,'leave',x);e.mo=mo;e.birth=Math.max(n+1,e.due||n+3);e.nx=e.birth;e.next=null;const f=e.sx==='f',from=f?Math.max(n,e.birth-1):e.birth;return {act:{leave:{from,n:mo?mo+(f?1:0):0,mo}}}}
function fin(o,e,n,r){tell(o,e,n,'result:'+r,sub(e,{win:'{W|은} 징계를 받았다',mid:'{W|은} 주의만 받았다',lose:'조사에서 확인되지 않았다고 했다'}[r]));pull(o,{win:3,mid:0,lose:-4}[r]);if(r==='win'&&!o.G.ec){o.G.ec=1;e.next='echo';e.nx=n+50+Math.floor(hash(o.seed,'ec',e.i)*70);e.end=null}else end(e,r)}
/* ---- month by month */
function walk(o,e,n,env){const r=k=>hash(o.seed,'bw',k,e.i,n),y=yearOf(n),E=era(y);if(e.sc)return;
 if(e.birth&&!e.end){if(!env.kid&&n>e.birth+3){end(e,'none');return}if(e.mo==null){return}const g=G(o).leave;if(env.kid&&(!e.mo||!g||n>=g.to)&&n>=e.birth+1){if(!e.mo){end(e,'worked');return}e.sc='back'}return}
 if(n<(e.nx??n))return;if(e.next){const k=e.next;e.next=null;if(k==='hear'){const p=.03+E*.28+Math.min(3,e.ev||0)*.12+(e.ally?.13:0)+(env.rung||0)*.03+(e.twice?.05:0),u=hash(o.seed,'hear',e.i,e.rep);e.res=u<p?'win':u<p+.3?'mid':'lose'}if((k==='late'||k==='body')&&env.child===0){end(e,'none');return}e.sc=k;return}
 const s=A[e.mt];if(!s||e.end)return;
 /* they were told, or it was let pass: what they do now is theirs */
 if(e.did==='say'||e.loud){const p=.34+E*.34+(env.rung||0)*.05+(e.loud||0)*.2+(e.ally?.1:0)-s.sev*.06;if(r('st')<p){if(s.sev||r('q')<.4)e.sc='stop';else{note(o,e,n,e.w.who,'me','stopped',null,[e.f0],null);end(e,'stop')}return}}
 if(!s.sev){end(e,'done');return}e.turns=(e.turns||0)+1;if(r('ag')<(e.did==='let'?.62:.5)&&e.turns<4){e.sc='again';return}
 if(e.did==='let'&&r('ot')<.5||e.turns>=4){e.next='other';e.nx=n+6+Math.floor(r('on')*18);return}end(e,'faded')}
const mark=(o,e)=>{const c=o.cn??={},k='b:'+e.sc+(A[e.mt]?.sev>=2?'2':'');e.vn=c[k]||0;c[k]=e.vn+1};
function step(o,e,n,env){const s0=e.sc;walk(o,e,n,env);if(e.sc&&!s0)mark(o,e)}
/* somebody who does not hear a no: never one of those whom I may come to love (love.js) */
function drop(o,e,n,p){if(hash(o.seed,'ps',e.i)<p){e.next='push';e.nx=n+1+Math.floor(hash(o.seed,'pn',e.i)*3)}else end(e,'no')}
const live=o=>o.E.filter(e=>e.s==='born'&&!e.end),face=(o,n,sev)=>{const u=hash(o.seed,'bf',n);return sev<1&&u<.25?'f2-'+Math.floor(u*4*35):u<.6?'m2-'+Math.floor(u*35):'m3-'+Math.floor(hash(o.seed,'b3',n)*18)};
const begin=(o,n,mt,w,sc,more)=>{const e={i:++o.n,s:'born',w:{who:'b'+o.n,...w},mt,n,c:[],nx:n,ev:0,sc,...more};e.f0=note(o,e,n,null,null,'began',null,[],null);o.E.push(e);if(sc)mark(o,e);return e};
function seek(o,n,env){if(env.stage!=='w'||!env.sex)return;const g=G(o),y=yearOf(n),E=era(y),f=env.sex==='f',m=n%12;if(m===0)g.pull=+(g.pull*.82).toFixed(1);
 if(g.leave&&n>=g.leave.to+12)delete g.leave;
 /* a child on the way (circle.js) */
 if(env.due&&!o.E.some(e=>e.s==='born'&&e.mt==='child'&&e.due===env.due)){const e=begin(o,n,'child',{nm:env.love||'옆 사람'},env.due-n>=7?null:'late',{due:env.due,sx:env.sex,next:'body',nx:n+2});if(e.sc)e.next=null;return}
 if(g.leave&&n>=g.leave.from&&n<g.leave.to)return;
 /* somebody comes up to me */
 g.nc??=n+(f?3:14)+Math.floor(hash(o.seed,'nc')*6);if(env.single&&n>=g.nc&&env.around?.length&&env.age<56){const p=f?.1+env.charm*.0022:.008+env.charm*.0004;if(hash(o.seed,'come',n)<p){g.nc=n+(f?9:40)+Math.floor(hash(o.seed,'cn',n)*12);const L_=env.around.filter(a=>!(g.met??=[]).includes(a.id)),odd=hash(o.seed,'odd',n)<(f?.3:.1),a=L_[Math.floor(hash(o.seed,'cw',n)*L_.length)];if(odd){begin(o,n,'come',{nm:'모르는 사람',f:(f?'m':'f')+(hash(o.seed,'of',n)<.5?1:2)+'-'+Math.floor(hash(o.seed,'og',n)*18)},'come',{sx:env.sex});return}if(a){g.met.push(a.id);begin(o,n,'come',{nm:a.nm,id:a.id,f:a.f},'come',{sx:env.sex});return}}}
 /* work */
 g.nw??=n+(f?2:6)+Math.floor(hash(o.seed,'nw')*5);if(n<g.nw||live(o).filter(e=>A[e.mt]).length>=2)return;
 const C=Object.entries(A).filter(([k,z])=>(z.w==='b'||z.w===env.sex)&&y<=z.to&&(!z.j||z.j.includes(env.job))&&(env.rung||0)>=(z.rung||0)&&(z.need!=='up'||env.up&&n-env.up<=3)&&!(g.seen??={})[k]&&/* not every life meets every one of these, and some meet none of the worst */hash(o.seed,'has',k)<(z.sev>=2&&z.w!=='b'?.42:z.need?.9:.7));
 const quiet=f?10+E*16:18;g.nw=n+Math.round(quiet+hash(o.seed,'nx',n)*quiet);if(!C.length||hash(o.seed,'era',n)<(f?E*.45:.15))return;
 const wt=([k,z])=>(z.need?6:1)*(z.w==='b'?(f?.5:1.1):1)*(z.sev>=3?.5:1)*(z.rung?1.6:1);let t=C.reduce((a,c)=>a+wt(c),0)*hash(o.seed,'nk',n),P=C[0];for(const c of C)if((t-=wt(c))<0){P=c;break}
 const [k,z]=P,u=hash(o.seed,'who',n),R_=RANKS[env.job]||RANKS.law,nm=z.nm||SUR[Math.floor(u*SUR.length)]+' '+R_[Math.min(2,Math.floor(hash(o.seed,'rk',n)*2)+(z.sev&&(env.rung||0)>=2?1:0))];g.seen[k]=n;
 begin(o,n,k,{nm,f:face(o,n,z.sev),...(z.junior||z.sev?{v:env.young?.(n)||'후배'}:{})},'first')}
const seekAll=(o,n,env)=>{seek(o,n,env);const g=G(o);if(env.free&&env.stage==='w'){if(!g.fr&&n>=env.start+5+Math.floor(hash(o.seed,'fr')*22)){g.fr=n;begin(o,n,'free',{nm:SUR[Math.floor(hash(o.seed,'frn')*SUR.length)]+' '+(RANKS[env.job]||RANKS.law)[0],f:'m2-'+Math.floor(hash(o.seed,'frf')*35)},'free')}else if(!g.pp&&(env.rung||0)>=3&&n-(g.fr||n)>12){g.pp=n;begin(o,n,'paper',{nm:'인사 담당자',f:'f2-'+Math.floor(hash(o.seed,'ppf')*35)},'paper')}}if(env.mil&&env.stage==='w'&&!g.army&&n>=(env.mil.end||0)+70+Math.floor(hash(o.seed,'army')*90)){g.army=n;begin(o,n,'army',{nm:'그때 그 사람',f:'m2-'+Math.floor(hash(o.seed,'af')*35)},'army')}
 if(o.E.length>44)o.E=o.E.filter(e=>!(e.s==='born'&&e.end&&!o.F.some(f=>f.k&&f.by==='me'&&e.c.includes(f.i)&&['reported','leave','police'].includes(f.a))&&n-e.n>120))};
/* what stands on the scales at a promotion: what the time thinks of a woman, what was learned in uniform, and what my own answers left behind */
const weigh=(o,{sex,y,rung,k,mil})=>{const R=[],E=era(y),g=o?.G;if(sex==='f'){const v=-Math.round((1-E)*(rung>=3?3:6));if(v)R.push(['여자라서 망설이는 윗사람들',v])}if(mil&&rung<=1)R.push(['법무관으로 일한 3년',4]);if(g?.pull)R.push([g.pull>0?'할 말은 하고 일은 해낸다는 평':'불편한 사람이라는 뒷말',Math.round(g.pull)]);return R.filter(r=>r[1])};
const LEAVEPAY=y=>y<2017?100:y<2022?120:y<2025?150:220;
L.add('born',{step,SC,seek:seekAll,name:e=>e.w.nm,close:()=>''});
/* ================= three years in uniform: after the exam, before the first desk ================= */
const MIL=[
 {n:'입영 통지서',x:'시험에 붙은 사람들 가운데 남자들에게만 같은 봉투가 왔습니다. 법무관으로 3년입니다. 여자 동기는 다음 달에 첫 출근을 합니다.',q:'어디로 지원할까요?',o:[
  ['전방 부대 법무실‖bold','훈련소에서 아홉 주를 보내고 산속 부대로 갔습니다. 첫날 대대장이 물었습니다. “법무관님, 총은 쏴 봤습니까?”',{body:5,insight:1,stress:3},0],['섬마을 무료 상담소‖care','배로 두 시간을 들어갔습니다. 상담소는 우체국 옆방이었고, 첫 손님은 염소를 데리고 왔습니다.',{heart:5,stress:-3},1],['국방부 소송팀‖goal','서울 한복판이지만 매일 머리를 짧게 잘라야 합니다. 첫 주에 상자 마흔 개를 받았습니다.',{law:4,stress:5},2]]},
 {by:[
  {n:'휴가를 못 가는 병사',x:'밤에 병사 하나가 법무실 문을 두드립니다. 집에 빚쟁이가 왔는데 휴가가 막혔답니다. 말끝마다 괜찮다고 합니다.',q:'어떻게 할까요?',o:[['중대장을 바로 찾아간다‖bold','중대장이 달력을 펴고 그 자리에서 휴가를 냈습니다. 병사는 사흘 뒤 떡을 들고 돌아왔습니다.',{heart:4,fame:1}],['빚 서류부터 같이 읽는다‖check','이미 갚지 않아도 되는 빚이었습니다. 병사가 공중전화로 집에 그 말을 전하는 걸 밖에서 들었습니다.',{law:4,insight:1}],['밤새 얘기를 들어 준다‖care','새벽 네 시에 병사가 처음으로 안 괜찮다고 말했습니다. 아침에 군의관과 같이 휴가를 보냈습니다.',{heart:5,stress:3}]]},
  {n:'염소와 땅문서',x:'섬에서 제일 나이 많은 할머니가 땅문서를 가져왔습니다. 조카가 도장만 찍으면 된다고 했답니다. 할머니는 글을 못 읽습니다.',q:'어떻게 할까요?',o:[['한 줄씩 소리 내어 읽어 준다‖care','‘모두 준다’는 줄에서 할머니가 종이를 덮었습니다. 염소젖을 한 병 주고 갔습니다.',{heart:5}],['조카를 불러 함께 본다‖ask','조카는 배가 안 떠서 못 온다고 했습니다. 그날은 바람이 한 점도 없었습니다.',{insight:4}],['도장을 잃어버렸다고 하라고 한다‖hide','할머니가 도장을 미역 말리는 데 묻었습니다. 조카는 세 번 왔다가 그만뒀습니다.',{insight:2,stress:-4}]]},
  {n:'상자 마흔 개',x:'다친 병사가 나라를 상대로 낸 소송을 맡았습니다. 나는 나라 쪽입니다. 서류를 보니 부대가 숨긴 종이가 하나 있습니다.',q:'종이를 어떻게 할까요?',o:[['재판에 그대로 낸다‖rule','졌습니다. 상관은 아무 말이 없었고, 병사의 아버지가 법정 밖에서 허리를 숙였습니다.',{heart:4,law:2,stress:4}],['상관에게 먼저 보고한다‖check','상관이 한참 읽더니 합의를 하자고 했습니다. 병사는 치료비를 다 받았습니다.',{law:4,fame:1}],['맡은 일이 아니라고 한다‖hide','종이는 상자 맨 밑으로 들어갔습니다. 몇 번째 상자인지는 아직 기억합니다.',{law:2,stress:8}]]}]},
 {n:'전역 석 달 전',x:'이제 머리를 길러도 됩니다. 여자 동기는 벌써 3년 차라고 합니다. 통장에는 쓸 데가 없어 모인 월급이 있습니다.',q:'남은 석 달을 어떻게 보낼까요?',o:[['밀린 판례를 다 읽는다‖goal','3년 사이에 바뀐 법이 두꺼운 책 한 권이었습니다. 밑줄을 다 치고 나왔습니다.',{law:5,insight:1},0,1900],['같이 있던 사람들과 보낸다‖ease','마지막 날 다들 경례를 이상하게 했습니다. 누가 웃었고 누가 울었습니다.',{heart:4,stress:-10},0,1700],['아르바이트로 강의를 한다‖gain','부대 근처 학원에서 상식을 가르쳤습니다. 학생들이 나를 아저씨라고 불렀습니다.',{fame:1,stress:3},0,2500]]}];
const mil=(f,i)=>{const z=MIL[i];return z?.by?z.by[f.mil?.p||0]:z};
const api={era,A,SC,MIL,mil,seek:seekAll,step,weigh,LEAVEPAY,begin,G};if(NODE){module.exports=api;return}
/* ================= on the page ================= */
const T=()=>S.turn,Mo=()=>root.VerdictMonth,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),sex=()=>S.judgeAvatar?.gender==='feminine'?'f':'m',now=()=>root.VerdictPhone.now();
const YOUNG=['이서진','박하민','최유나','정시온','강다율','윤재이','한지안','오태린','서도아','문가온','배리안','신하음'];
function envOf(){const t=T(),k=root.VerdictCircle?.state?.(),d=t.d,l=root.VerdictLove?.state?.(),single=!l&&!t.f.lover&&!t.f.married&&!t.ar?.mk?.latelove;return {sex:sex(),rung:d?.out?d.out.r||0:d?.rank||0,up:(f=>{const P=(t.oe?.F||[]).filter(f=>f[1]==='post');return P.length>1&&P.at(-1)[2][1]===P.at(-2)[2][1]?P.at(-1)[0]:0})(),single,charm:k&&root.VerdictKin?.charmNow?.()||40,age:age(),around:single?root.VerdictLove?.near?.()||[]:[],love:root.VerdictLove?.name?.()||'',kid:!!k?.child,child:k?.due||k?.child?1:0,due:k?.due?.how===1?L.ym(2012,3)+k.due.m:0,free:t.f.mil?.free||'',ill:root.VerdictServiceLife?.ILL.find(x=>x.k===t.f.mil?.ill)?.n||'',start:L.ym(2012,3)+(t.m0||0),mil:served()?{p:t.f.mil.p,who:t.f.mil.who||null,end:L.ym(2012,3)+(t.m0||0)}:null,young:n=>YOUNG[Math.floor(hash(t.d?.seed||1,'yg',n)*YOUNG.length)]}}
const g=()=>T()?.ol?.G,leave=()=>{const v=g()?.leave,n=v&&now();return v&&n>=v.from&&n<v.to?v:null};
/* months off: no court, no cases; the pay of the leave; the year counts for less at the next promotion while the time is what it is */
const off=()=>{const v=leave();return v&&v.mo!==0?v.to-now():0},pay=(w,y)=>{const v=leave();if(!v)return w;const d=now()-v.from;return root.VerdictWorkPlay.job()==='solo'?Math.round(w*.35):sex()==='f'&&d<3?w:Math.min(Math.round(w*.8),LEAVEPAY(y))};
const turn=()=>{const t=T();if(!t||t.pre)return 0;const k=root.VerdictCircle?.state?.(),v=leave();if(v)return 0;if(sex()==='f'&&k?.due?.how===1){const d=k.due.m-t.m;return d<=2?-2:d<=5?-1:0}return k?.child&&t.m-k.child.m<12?-1:0};
const months=y=>{const v=g()?.leave;if(!v||!v.mo)return 0;let n=0;for(let m=v.from;m<v.to;m++)if(yearOf(m)===y)n++;return n};
function apply(a){const t=T();if(a.love)root.VerdictLove?.start(a.love);if(a.warm)root.VerdictLove?.warm(a.warm);if(a.unseed)t.d.seeds=(t.d.seeds||[]).filter(s=>s.id!==a.unseed||s.up);if(a.cash){S.cash+=a.cash;root.VerdictBook?.line?.('etc',a.cash)}const k=root.VerdictCircle?.state?.();if(a.kid&&k?.child)k.child.b=cap(k.child.b+a.kid,0,100);
 if(a.leave){const v=a.leave;G(t.ol).leave={from:v.from,to:v.from+v.n,mo:v.mo};/* a whole year away is a year behind, until it no longer is */if(v.mo>=12&&era(yearOf(now()))<.7){const d=t.d.out||t.d;d.since++}root.VerdictWorkPlay?.wage?.()}}
const card=e=>{const id=e.w.id;return {html:`<img src="./art/people/${id?root.VerdictPrologue.lface(id):e.w.f||(e.mt==='child'&&root.VerdictLove?.state?.()?root.VerdictPrologue.lface(root.VerdictLove.state().id):'m2-9')}.webp" alt="">`,n:e.w.nm,r:e.mt==='come'?'처음 만난 사람':e.mt==='child'?'내 사람':e.mt==='army'?'법무관 시절':'일터'}};
/* ---- the three years: f.mil = {i, p where, w saved, said, done} */
const wanted=()=>{const t=T();return !!t?.pre&&!t.pre.hs&&sex()==='m'&&!t.f.mil?.done&&!S.ended},J=k=>`<i data-juice="${k}" hidden></i>`;
function serve(){if(!wanted())return false;const f=T().f,m=f.mil??={i:0,y:2005+Math.floor((root.VerdictPrologue.way(f)?.end||14)/2)},z=mil(f,m.i),Sv=root.VerdictService,q=m.q||0,Sl=root.VerdictServiceLife;
 /* the doctor first: not everybody is sent a letter (service_life.js) */if(Sl?.waits())return Sl.exam();
 /* between the three pages, a case a month (service.js) */if(Sv&&m.said==null&&!(m.i===0||m.i===1&&q>=12&&!Sv.due()||m.i===2&&q>=33&&!Sv.due())){/* whoever comes to the gate this month, before the case */if(!Sv.due()&&!m.c&&(Sl?.serve()||root.VerdictOpen?.pop()))return true;if(Sv.serve())return true;m.done=1;save();ui.modal=null;Mo().go();return true}
 if(m.said!=null){const o=z.o[m.said];root.modal(z.n,`${J('echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(o[1])}</blockquote>${m.fx||''}${o[4]?`<p class="cr-result">3년 동안 모은 돈 ${root.VerdictMarket.won(o[4])}</p>`:''}`,`<button class="btn primary full" data-action="bnOn">${m.i?'이어서 ▶':'첫 사건을 받는다 ▶'}</button>`);return true}
 root.modal(z.n,`${J(m.i?'witness':'season')}<p class="qk-tag">${m.y+m.i}년 · 법무관 ${m.i+1}년 차</p><p class="fi-lead">${esc(z.x)}</p><p class="qk-q">${esc(z.q)}</p><div class="qk-opts">${z.o.map((o,i)=>`<button class="qk-opt" style="--i:${i}" data-action="bnPick" data-i="${i}"><span><span>${esc(o[0])}</span></span></button>`).join('')}</div>`,'<span hidden></span>');return true}
function choose(i){const f=T().f,m=f.mil,z=m&&mil(f,m.i),o=z?.o[i];if(!o||m.said!=null||!wanted())return;m.said=i;if(!m.i)m.p=o[3];if(o[4])T().won=(T().won||0)+o[4];const d=Mo().change(T().st,o[2]);m.fx=Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:'';root.VerdictLog?.add('pick','mil:'+m.i,i);save();serve()}
function on(){const m=T()?.f?.mil;if(!m||m.said==null)return;delete m.said;delete m.fx;m.i++;save();serve()}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),f={bnPick:()=>choose(+el.dataset.i),bnOn:on}[el?.dataset.action];if(!f||el.disabled||!T()?.pre)return before(e);e.preventDefault();f()};
const reasons=(rung,k)=>{const t=T();return weigh(t?.ol,{sex:sex(),y:yearOf(now()),rung,k,mil:served()})};
/* before the robe the three years are only a number of half-years (month.js putOn) */
const served=()=>!!T()?.f?.mil?.done&&!T().f.mil.free,shift=()=>served()?6:0;
/* somebody I walk up to may say no; seldomer to a woman */
const turned=(id,m)=>{const c=T().k&&root.VerdictKin?.charmNow?.()||40,p=sex()==='m'?cap(.58-c*.0055,.08,.5):cap(.16-c*.002,.01,.1);return hash(T().d?.seed||1,'no',id,m)<p?['“저 지금 일행을 기다려요.” 기다리는 사람은 끝까지 안 왔고, 나는 먼저 나왔습니다.','“좋은 분 같은데, 미안해요.” 커피는 내가 두 잔 다 마셨습니다.','이름을 물었더니 웃기만 했습니다. 모르는 이름으로 남았습니다.'][Math.floor(hash(id,m)*3)]:''};
root.VerdictBorn={...api,served,sex,envOf,off,pay,turn,months,apply,card,serve,wanted,shift,reasons,turned,skip:()=>{const t=T();if(wanted())t.f.mil={i:3,p:0,done:1}}};
})(typeof window!=='undefined'?window:globalThis);
