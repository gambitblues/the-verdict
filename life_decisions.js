/* THE VERDICT v12.4 — 삶의 결정 카드 데이터 (마디 결정 16장 + 일상 결정 8장)
 * 이 파일은 "데이터만" 담는다. 문구·수치를 바꾸거나 카드를 늘릴 때는 이 파일만 고치면 된다.
 *   kind 'milestone' + slot(경력 5·10·…·40년 차) : 슬롯마다 2장, 시드로 하나가 나온다.
 *   kind 'daily' + stage:[최소년,최대년]            : 게임 달력 60일 이상 간격으로 하나씩.
 * 글: 쉬운 말, 수치 노출 없음. {who}는 가까운 사람 이름, {who|이}처럼 뒤에 조사(이·은·을·과)를 붙인다.
 * 효과 fx: cash(만 원) · rel:{사람id:n} · trait:{prof 신망, pub 여론, integ 청렴} · flag:[..]
 * later(선택): 선택한 뒤 afterDays 게임일이 지나면 결과가 하나 정해져 알려진다. outcomes의 p 합은 1.
 * 규칙(tests/life.test.cjs가 검사): 선택지마다 얻는 것과 잃는 것이 있고, 한 선택지가 다른 선택지를 모든 항목에서
 * 앞서지 않으며, 한 번에 바뀌는 돈은 월급 6개월분 안쪽, 글자 수 제한, 자극적 표현 없음.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.VERDICT_LIFE_DECISIONS=api;})(typeof window!=='undefined'?window:null,function(){
'use strict';
const SLOTS=Object.freeze([5,10,15,20,25,30,35,40]);
const M=(id,slot,who,title,text,a,b,auto='a',c)=>({id,kind:'milestone',slot,stage:[slot,slot+4],who,title,text,choices:[Object.assign({id:'a'},a),Object.assign({id:'b'},b)].concat(c?[Object.assign({id:'c'},c)]:[]),auto});
const D=(id,stage,who,title,text,a,b,auto='a',when,c)=>({id,kind:'daily',stage,who,title,text,choices:[Object.assign({id:'a'},a),Object.assign({id:'b'},b)].concat(c?[Object.assign({id:'c'},c)]:[]),auto,when:when||{},weight:1});
const CARDS=Object.freeze([
 /* ---- 중대 결정 (마디) ---- */
 M('m05-firm',5,'hyun','동기의 연락','판사가 된 지 5년째, {who|이} 동기 몇 명이 큰 로펌으로 옮긴다고 연락해 왔어요.‖“너도 로펌에 갈지 상담받아 볼래?”',
  {label:'법원에 남는다‖goal',hint:'법원에서 내 실력을 인정받지만 동기와는 조금 멀어져요.',fx:{trait:{prof:3},rel:{hyun:-3}}},
  {label:'상담만 받아 본다‖ask',hint:'돈이 조금 생기지만 법원 사람들이 나를 어떻게 볼지 걱정돼요.',fx:{cash:300,trait:{integ:-3}}}),
 M('m05-study',5,'senior','해외 연수 추천','{who|이} 1년짜리 해외 연수에 나를 추천하려고 해요.‖“해외 연수에 다녀올 생각 있어?”',
  {label:'연수를 다녀온다‖bold',hint:'실력이 크게 늘지만 비용이 들어요.',fx:{trait:{prof:5},cash:-300}},
  {label:'지금 맡은 사건에 집중한다‖rule',hint:'맡은 사건을 차질 없이 처리하지만 선배가 서운해해요.',fx:{trait:{prof:2},rel:{senior:-3}}},'b',{label:'연수를 늘리고 대학원도 다닌다‖goal',hint:'실력이 크게 늘지만 큰돈이 들고 동기와 멀어져요.',needs:{cash:1600},fx:{trait:{prof:8},cash:-1200,rel:{hyun:-2}}}),
 M('m10-interview',10,'reporter','10년 차 인터뷰','법조 기자 {who|이} 판사가 된 지 10년이 된 나를 찾아왔어요.‖“판사로 일해 온 얘기를 들려주시겠어요?”',
  {label:'인터뷰에 응한다‖frank',hint:'이름이 알려지지만 내 말이 기사에 실리는 게 부담스러워요.',fx:{trait:{pub:5,integ:-2}}},
  {label:'정중히 사양한다‖hide',hint:'조용히 일할 수 있지만 세상의 관심은 줄어요.',fx:{trait:{integ:3,pub:-2}}},'b'),
 M('m10-home',10,'jiyu','더 넓은 집','전세 계약이 곧 끝나는데 {who|이} 근처에 더 넓은 집이 났다고 알려 줬어요.‖“계약이 끝나면 어디서 살 거야?”',
  {label:'더 넓은 집으로 옮긴다‖goal',hint:'집중이 잘돼요. 대신 돈이 꽤 들어요.',fx:{trait:{prof:2},cash:-400}},
  {label:'지금 집에 그대로 산다‖gain',hint:'돈은 아끼지만 불편함이 조금 남아요.',fx:{cash:150,trait:{prof:-1}}},'b',{label:'작은 집을 사서 옮긴다‖bold',hint:'오래 살 집이 생겨 마음이 놓여요. 큰돈이 묶이지만 한 해쯤 뒤에 집값이 올랐는지 알 수 있어요.',needs:{cash:2500},fx:{cash:-1500,trait:{prof:3}},later:{afterDays:365,outcomes:[{p:0.5,text:'집값이 올라서 생각보다 이득이 생겼어요.',fx:{cash:800}},{p:0.5,text:'집값은 그대로예요. 대신 마음은 편해요.',fx:{}}]}}),
 M('m15-senior',15,'senior','선배의 정년','정년을 앞둔 {who|이} 후배인 나에게 연구회 일을 부탁했어요.‖“내가 하던 연구회 일을 맡아 줄래?”',
  {label:'연구회 일을 맡는다‖care',hint:'선배의 믿음을 얻지만 내 일이 조금 밀려요.',fx:{rel:{senior:6},trait:{prof:-2}}},
  {label:'내 일에 집중한다‖goal',hint:'내 일을 더 빨리 끝내지만 선배가 섭섭해해요.',fx:{trait:{prof:3},rel:{senior:-4}}}),
 M('m15-rest',15,'hyun','오랜 피로','오랫동안 쉬지 않고 일해 지친 나에게 {who|이} 휴가를 권했어요.‖“우리 한 달쯤 같이 쉴까?”',
  {label:'한 달 쉰다',hint:'동기와 시간을 보내지만 비용이 들어요.',fx:{rel:{hyun:3},cash:-250}},
  {label:'계속 일한다',hint:'일은 밀리지 않지만 동기와 멀어져요.',fx:{trait:{prof:3},rel:{hyun:-2}}},'b',{label:'동기와 긴 여행을 간다‖bold',hint:'둘의 사이가 깊어지지만 큰돈이 들고 일이 밀려요.',needs:{cash:900},fx:{rel:{hyun:6},cash:-700,trait:{prof:-1}}}),
 M('m20-junior',20,'jun','후배의 조언','검사로 일하는 {who|이} 판사가 될지 고민하다가 나에게 조언을 구했어요.‖“저도 판사가 되는 게 좋을까요?”',
  {label:'내 생각을 솔직히 말한다‖frank',hint:'후배와 가까워지지만 내가 조언한 일이 소문날 수 있어요.',fx:{rel:{jun:5},trait:{pub:-1}}},
  {label:'판단은 본인에게 맡긴다‖rule',hint:'원칙은 지키지만 사이가 서먹해져요.',fx:{trait:{integ:2},rel:{jun:-4}}}),
 M('m20-lecture',20,'reporter','법대 특강','{who|이} 법대생들 앞에서 강의해 달라고 했어요.‖“법대에서 특강을 해 주시겠어요?”',
  {label:'특강을 한다',hint:'이름이 알려지지만 사건 준비 시간이 줄어요.',fx:{trait:{pub:5,prof:-1}}},
  {label:'사양한다',hint:'맡은 사건에 집중할 수 있지만 사람들의 관심은 줄어요.',fx:{trait:{prof:3,pub:-3}}},'b'),
 M('m25-friend',25,'hyun','동기의 어려움','동기 {who|이} 힘든 일이 생겼다며 어렵게 속마음을 털어놓았어요.‖“나 좀 도와줄 수 있어?”',
  {label:'돈을 보태 준다‖care',hint:'동기가 나를 더 믿게 되지만 돈이 들어요.',fx:{rel:{hyun:6},cash:-500}},
  {label:'말로만 응원한다‖rule',hint:'돈을 주고받지 않겠다는 원칙은 지키지만 동기와 멀어져요.',fx:{trait:{integ:3},rel:{hyun:-4}}}),
 M('m25-promotion',25,'senior','승진 후보','내가 부장 승진 후보에 오르자 {who|이} 윗분들과 식사할 자리를 제안했어요.‖“윗분들과 같이 식사할 자리를 마련할까?”',
  {label:'식사 자리에 간다‖gain',hint:'윗분들에게 나를 알릴 수 있지만 승진을 부탁했다는 말이 나올 수 있어요.',fx:{trait:{prof:3,integ:-3}}},
  {label:'식사 대신 일로 평가받는다‖rule',hint:'마음은 떳떳하지만 승진 기회가 조금 줄어요.',fx:{trait:{integ:3,prof:-1}}},'b'),
 M('m30-book',30,'jiyu','책 출간 제안','{who|이} 판사로 일하며 겪은 일을 책으로 쓰자고 했어요.‖“판사 생활을 담은 책을 내 볼래?”',
  {label:'책을 낸다',hint:'이름이 알려지고 수입도 늘지만 사건을 준비할 시간이 줄어요.',fx:{trait:{pub:6,prof:-2},cash:200}},
  {label:'책 출간을 미룬다‖goal',hint:'일에 집중하지만 알려질 기회를 놓쳐요.',fx:{trait:{prof:2,pub:-2}}},'b',{label:'책을 내고 기념 강연도 한다‖bold',hint:'이름이 널리 알려지지만 강연에 돈이 들고 사건을 준비할 시간이 줄어요.',needs:{cash:1000},fx:{trait:{pub:9,prof:-3},cash:-600}}),
 M('m30-nephew',30,null,'조카의 학비','가까운 친척이 조카의 학비 문제로 어렵게 말을 꺼냈어요.‖“조카 학비를 좀 보태 줄 수 있니?”',
  {label:'돕는다',hint:'마음은 편해지지만 돈이 많이 나가요.',fx:{cash:-600,trait:{integ:2}}},
  {label:'정중히 거절한다‖rule',hint:'돈은 지키지만 마음이 무거워요.',fx:{trait:{prof:1,integ:-2}}},'a',{label:'학비를 전부 대 준다‖bold',hint:'친척이 크게 고마워하고 마음이 떳떳해요. 큰돈이 나가요.',needs:{cash:1500},fx:{cash:-1200,trait:{integ:4}}}),
 M('m35-after',35,'hyun','퇴임 뒤의 일','한 로펌에서 퇴임 뒤에 일해 달라는 연락이 왔어요. {who|이} 내 계획을 물었어요.‖“퇴임하면 어디서 일할 거야?”',
  {label:'로펌 제안을 거절한다‖rule',hint:'마음은 떳떳하지만 로펌에서 받을 돈을 포기해요.',fx:{trait:{integ:4},cash:-200}},
  {label:'로펌에서 일할지 검토한다‖gain',hint:'수입은 생기지만 내가 지켜 온 원칙을 어기게 될까 걱정돼요.',fx:{cash:300,trait:{integ:-4}}},'a',{label:'연구소를 차릴 준비를 한다‖goal',hint:'퇴임 뒤에도 떳떳하게 일할 곳이 생기지만 연구소를 차리는 데 큰돈이 들어요.',needs:{cash:2000},fx:{trait:{prof:4,integ:3},cash:-1500}}),
 M('m35-review',35,'senior','후배 평가서','{who|이} 후배 판사의 평가서를 나에게 맡겼어요.‖“후배 판사를 어떻게 평가할 생각이야?”',
  {label:'엄격하게 평가한다‖rule',hint:'내 평가를 믿는 사람이 늘지만 후배들 사이에서는 너무 엄격하다는 말이 나와요.',fx:{trait:{prof:3,pub:-2}}},
  {label:'너그럽게 평가한다‖care',hint:'후배들은 좋아하지만 평가를 대충 했다는 말이 나올 수 있어요.',fx:{trait:{pub:3,prof:-2}}},'b'),
 M('m40-interview',40,'hyun','마지막 해','퇴임을 앞두고 기자들이 인터뷰를 요청했어요. {who|이} 하고 싶었던 말을 다 하라고 부추겨요.‖“이번엔 인터뷰에서 속 시원히 말해 볼래?”',
  {label:'인터뷰에 응한다‖frank',hint:'사람들이 내 이름을 기억하지만 어떤 말을 할지 조심스러워요.',fx:{trait:{pub:4,integ:-2}}},
  {label:'인터뷰 없이 퇴임한다‖hide',hint:'떳떳하게 퇴임하지만 사람들은 나를 금방 잊어요.',fx:{trait:{integ:3,pub:-3}}},'b'),
 M('m40-speech',40,'senior','퇴임식 말씀','퇴임식을 앞두고 {who|이} 내 퇴임사에 관해 물었어요.‖“퇴임식에서 무슨 얘기를 할 거야?”',
  {label:'법과 원칙을 이야기한다‖rule',hint:'사람들이 내 말을 오래 기억하지만 따뜻한 느낌은 덜해요.',fx:{trait:{integ:4,pub:-2}}},
  {label:'함께 일한 사람들 얘기를 한다‖care',hint:'함께 일한 사람들이 눈시울을 붉혀요. 대신 판사로서 내 실력을 이야기하는 사람은 줄어요.',fx:{rel:{senior:4,hyun:3},trait:{prof:-3}}},'b'),
 /* ---- 일상 결정 ---- */
 D('d-car',[0,40],'hyun','차가 고장 났어요','출근길에 내 차가 멈췄어요. 동기 {who|이} 함께 출퇴근하자고 해요.‖“당분간 나랑 같이 출퇴근할래?”',
  {label:'바로 고친다',hint:'일은 안 밀리지만 수리비가 들어요.',fx:{cash:-250,trait:{prof:1}}},
  {label:'동기와 같이 출퇴근한다‖care',hint:'가까워지지만 내 시간은 줄어요.',fx:{rel:{hyun:2},trait:{prof:-1}}},'a',{cashMin:250}),
 D('d-wedding',[0,40],'hyun','청첩장','{who|이} 동기 결혼식 청첩장을 건넸어요. 그날은 재판 준비도 해야 해요.‖“결혼식에 올 수 있어?”',
  {label:'직접 간다',hint:'직접 축하해 줄 수 있지만 재판을 준비할 시간이 줄어요.',fx:{rel:{hyun:3},cash:-100}},
  {label:'축하 인사만 보낸다‖goal',hint:'재판 준비는 잘되지만 동기가 서운해해요.',fx:{trait:{prof:1},rel:{hyun:-2}}},'a'),
 D('d-article',[0,40],'reporter','기사 속 내 판결','기자 {who|이} 쓴 기사에 내 판결 내용이 실제와 조금 다르게 나왔어요.‖기사 내용을 고쳐 달라고 할까요?',
  {label:'기사를 고쳐 달라고 한다‖frank',hint:'바로잡을 수 있지만 기자와 사이가 어색해져요.',fx:{trait:{prof:2},rel:{reporter:-4}}},
  {label:'그냥 둔다',hint:'기자와는 잘 지내지만 독자들이 판결을 오해할 수 있어요.',fx:{rel:{reporter:2},trait:{pub:-2}}},'b'),
 D('d-study',[3,40],'senior','연구 모임','{who|이} 법원 안에서 열리는 연구 모임에 나를 초대했어요.‖“우리 연구 모임에 올래?”',
  {label:'참여한다',hint:'실력이 늘지만 시간이 들어요.',fx:{trait:{prof:3},cash:-100}},
  {label:'다른 모임에 간다‖bold',hint:'다른 사람들과 가까워지지만 선배가 서운해해요.',fx:{rel:{jun:3,senior:-2}}},'a'),
 D('d-shop',[0,40],'jun','친구의 가게','친구 {who|이} 새로 가게를 연다며 나에게 투자를 권했어요.‖“내 가게에 조금만 투자해 줄래?”',
  {label:'조금 투자한다‖bold',hint:'친구와 가까워져요. 몇 달 뒤에 투자금을 돌려받을 수 있을지 알 수 있어요.',fx:{cash:-300,rel:{jun:3}},
   later:{afterDays:180,outcomes:[{p:0.4,text:'친구의 가게가 잘돼서 투자금이 돌아왔어요.',fx:{cash:600}},{p:0.6,text:'친구의 가게가 문을 닫았어요. 투자금은 돌려받지 못했어요.',fx:{}}]}},
  {label:'정중히 거절한다‖rule',hint:'돈은 지키지만 사이가 조금 멀어져요.',fx:{trait:{integ:2},rel:{jun:-2}}},'b',{cashMin:300}),
 D('d-dinner',[0,40],'senior','선배의 저녁','선배 {who|이} 오랜만에 저녁 약속을 잡으려고 연락했어요.‖“오늘 저녁 같이 먹을래?”',
  {label:'간다',hint:'가까워지지만 쉬는 시간이 줄어요.',fx:{rel:{senior:3},cash:-60}},
  {label:'다음에 보자고 한다‖goal',hint:'재판을 준비할 시간이 늘지만 선배가 서운해해요.',fx:{trait:{prof:1},rel:{senior:-2}}}),
 D('d-clerk',[2,40],null,'직원들의 고민','법원 직원들이 야근이 너무 많다며 조심스럽게 말을 꺼냈어요.‖“저희 일을 좀 나눠 맡아 주실 수 있나요?”',
  {label:'직원들 일을 나눠 맡는다‖care',hint:'직원들이 나를 믿고 따르지만 내 사건을 준비할 시간이 줄어요.',fx:{trait:{integ:2,prof:-1}}},
  {label:'각자 맡은 일을 그대로 한다‖rule',hint:'일은 빈틈없이 처리하지만 직원들과 서먹해져요.',fx:{trait:{prof:2,integ:-1}}},'a'),
 D('d-course',[5,40],null,'여윳돈 쓰기','여윳돈이 조금 생겼어요.‖여윳돈을 어디에 쓸까요?',
  {label:'법학 강의를 듣는다‖goal',hint:'실력이 늘지만 돈이 나가요.',fx:{trait:{prof:3},cash:-200}},
  {label:'적금에 넣는다‖gain',hint:'당장 쓸 돈은 줄지만 몇 달 뒤에 이자가 붙어 돌아와요. 대신 공부할 시간은 줄어요.',fx:{cash:-300,trait:{prof:-1}},
   later:{afterDays:240,outcomes:[{p:1,text:'적금 만기가 돼서 돈이 조금 더 들어왔어요.',fx:{cash:350}}]}},'a',{cashMin:300},{label:'해외 단기 연수를 간다‖bold',hint:'실력이 크게 늘지만 큰돈이 들고 시간이 많이 걸려요.',needs:{cash:1200},fx:{trait:{prof:6},cash:-1000,rel:{senior:-1}}})
]);
return Object.freeze({SLOTS,CARDS});
});
