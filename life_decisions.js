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
 M('m05-firm',5,'hyun','동기의 연락','판사가 된 지 5년이 지났어요. {who|이} 동기 몇 명이 큰 로펌으로 옮긴다며 상담이라도 받아 보라고 연락했어요.',
  {label:'법원에 남는다',hint:'법원 안에서 믿음이 쌓이지만 동기와는 조금 멀어져요.',fx:{trait:{prof:3},rel:{hyun:-3}}},
  {label:'상담만 받아 본다',hint:'돈이 조금 생기지만 법원 안의 시선이 걱정돼요.',fx:{cash:300,trait:{integ:-3}}}),
 M('m05-study',5,'senior','해외 연수 추천','{who|이} 1년짜리 해외 연수에 나를 추천하겠다고 했어요.',
  {label:'연수를 다녀온다',hint:'실력이 크게 늘지만 비용이 들어요.',fx:{trait:{prof:5},cash:-300}},
  {label:'지금 사건에 집중한다',hint:'일은 안정되지만 선배가 서운해해요.',fx:{trait:{prof:2},rel:{senior:-3}}},'b',{label:'긴 연수에 대학원 과정까지',hint:'실력이 크게 늘지만 큰돈이 들고 동기와 멀어져요.',needs:{cash:1600},fx:{trait:{prof:8},cash:-1200,rel:{hyun:-2}}}),
 M('m10-interview',10,'reporter','10년 차 인터뷰','법조 기자 {who|이} 10년 차 판사 인터뷰를 청했어요.',
  {label:'인터뷰에 응한다',hint:'이름이 알려지지만 말 한마디가 부담이에요.',fx:{trait:{pub:5,integ:-2}}},
  {label:'정중히 사양한다',hint:'조용히 일할 수 있지만 세상의 관심은 줄어요.',fx:{trait:{integ:3,pub:-2}}},'b'),
 M('m10-home',10,'jiyu','더 넓은 집','전세 만기가 다가와요. {who|이} 근처에 더 넓은 집이 났다고 알려 줬어요.',
  {label:'더 넓은 집으로 옮긴다',hint:'집중이 잘돼요. 대신 돈이 꽤 들어요.',fx:{trait:{prof:2},cash:-400}},
  {label:'지금 집에 그대로 산다',hint:'돈은 아끼지만 불편함이 조금 남아요.',fx:{cash:150,trait:{prof:-1}}},'b',{label:'작은 집을 사서 옮긴다',hint:'오래 살 집이 생기고 마음이 놓여요. 큰돈이 묶이고, 집값은 한 해쯤 뒤에 달라져요.',needs:{cash:2500},fx:{cash:-1500,trait:{prof:3}},later:{afterDays:365,outcomes:[{p:0.5,text:'집값이 올라서 생각보다 이득이 생겼어요.',fx:{cash:800}},{p:0.5,text:'집값은 그대로예요. 대신 마음은 편해요.',fx:{}}]}}),
 M('m15-senior',15,'senior','선배의 정년','{who|이} 정년을 앞두고 후배인 나에게 연구회 일을 맡아 달라고 부탁했어요.',
  {label:'기꺼이 돕는다',hint:'선배의 믿음을 얻지만 내 일이 조금 밀려요.',fx:{rel:{senior:6},trait:{prof:-2}}},
  {label:'내 일에 집중한다',hint:'일은 앞서가지만 선배가 섭섭해해요.',fx:{trait:{prof:3},rel:{senior:-4}}}),
 M('m15-rest',15,'hyun','오랜 피로','오래 달려와서 몸이 무거워요. {who|이} 한 달쯤 쉬자고 권했어요.',
  {label:'한 달 쉰다',hint:'동기와 시간을 보내지만 비용이 들어요.',fx:{rel:{hyun:3},cash:-250}},
  {label:'계속 일한다',hint:'일은 이어지지만 동기와 멀어져요.',fx:{trait:{prof:3},rel:{hyun:-2}}},'b',{label:'동기와 긴 여행을 간다',hint:'둘의 사이가 깊어지지만 큰돈이 들고 일이 밀려요.',needs:{cash:900},fx:{rel:{hyun:6},cash:-700,trait:{prof:-1}}}),
 M('m20-junior',20,'jun','후배의 조언','검사로 일하는 {who|이} 판사 쪽으로 옮기는 게 좋을지 조언을 구했어요.',
  {label:'솔직하게 조언해 준다',hint:'가까워지지만 소문이 조금 날 수 있어요.',fx:{rel:{jun:5},trait:{pub:-1}}},
  {label:'거리를 두고 답한다',hint:'원칙은 지키지만 사이가 서먹해져요.',fx:{trait:{integ:2},rel:{jun:-4}}}),
 M('m20-lecture',20,'reporter','법대 특강','{who|이} 법대 특강을 해 보라고 제안했어요.',
  {label:'특강을 한다',hint:'이름이 알려지지만 사건 준비 시간이 줄어요.',fx:{trait:{pub:5,prof:-1}}},
  {label:'사양한다',hint:'일에 집중하지만 세상의 관심은 줄어요.',fx:{trait:{prof:3,pub:-3}}},'b'),
 M('m25-friend',25,'hyun','동기의 어려움','{who|이} 힘든 일이 생겼다며 어렵게 속마음을 털어놓았어요.',
  {label:'적극적으로 돕는다',hint:'깊은 믿음이 생기지만 돈이 들어요.',fx:{rel:{hyun:6},cash:-500}},
  {label:'마음으로만 응원한다',hint:'선은 지키지만 사이가 멀어져요.',fx:{trait:{integ:3},rel:{hyun:-4}}}),
 M('m25-promotion',25,'senior','승진 후보','부장 승진 후보에 올랐어요. {who|이} 윗분들과 식사 자리를 마련해 보자고 했어요.',
  {label:'식사 자리에 간다',hint:'눈에 띄지만 말이 나올 수 있어요.',fx:{trait:{prof:3,integ:-3}}},
  {label:'일로만 평가받겠다',hint:'떳떳하지만 기회가 조금 줄어요.',fx:{trait:{integ:3,prof:-1}}},'b'),
 M('m30-book',30,'jiyu','책 출간 제안','{who|이} 판사 생활을 담은 책을 내 보자고 권했어요.',
  {label:'책을 낸다',hint:'이름과 수입이 늘지만 사건 준비가 줄어요.',fx:{trait:{pub:6,prof:-2},cash:200}},
  {label:'지금은 미룬다',hint:'일에 집중하지만 알려질 기회를 놓쳐요.',fx:{trait:{prof:2,pub:-2}}},'b',{label:'출판 기념 강연회까지 연다',hint:'이름이 크게 알려지지만 돈이 들고 사건 준비가 줄어요.',needs:{cash:1000},fx:{trait:{pub:9,prof:-3},cash:-600}}),
 M('m30-nephew',30,null,'조카의 학비','가까운 친척이 조카의 학비를 도와줄 수 있냐고 어렵게 물어 왔어요.',
  {label:'돕는다',hint:'마음은 편해지지만 돈이 많이 나가요.',fx:{cash:-600,trait:{integ:2}}},
  {label:'정중히 거절한다',hint:'돈은 지키지만 마음이 무거워요.',fx:{trait:{prof:1,integ:-2}}},'a',{label:'학비를 전부 대 준다',hint:'친척이 크게 고마워하고 마음이 떳떳해요. 큰돈이 나가요.',needs:{cash:1500},fx:{cash:-1200,trait:{integ:4}}}),
 M('m35-after',35,'hyun','퇴임 뒤의 일','{who|이} 퇴임하면 어디서 무엇을 할 거냐고 물었어요. 어느 로펌에서 연락도 와 있어요.',
  {label:'미리 선을 긋는다',hint:'떳떳하지만 돈은 포기해요.',fx:{trait:{integ:4},cash:-200}},
  {label:'가능성을 열어 둔다',hint:'수입은 생기지만 원칙이 흔들려요.',fx:{cash:300,trait:{integ:-4}}},'a',{label:'법률 연구소 준비를 미리 한다',hint:'퇴임 뒤에도 설 자리가 생기고 떳떳해요. 큰돈이 들어요.',needs:{cash:2000},fx:{trait:{prof:4,integ:3},cash:-1500}}),
 M('m35-review',35,'senior','후배 평가서','{who|이} 후배 판사의 평가서를 써 달라고 부탁했어요.',
  {label:'엄격하게 쓴다',hint:'신망은 높아지지만 후배들 사이에 말이 나와요.',fx:{trait:{prof:3,pub:-2}}},
  {label:'너그럽게 쓴다',hint:'인심은 얻지만 판단이 가볍다는 말이 나올 수 있어요.',fx:{trait:{pub:3,prof:-2}}},'b'),
 M('m40-interview',40,'hyun','마지막 해','퇴임을 앞두고 기자들이 인터뷰를 청해 왔어요. {who|이} 후련하게 한마디 하라고 부추겨요.',
  {label:'인터뷰에 응한다',hint:'이름이 남지만 말이 조심스러워요.',fx:{trait:{pub:4,integ:-2}}},
  {label:'조용히 마친다',hint:'떳떳하게 마치지만 세상은 금방 잊어요.',fx:{trait:{integ:3,pub:-3}}},'b'),
 M('m40-speech',40,'senior','퇴임식 말씀','퇴임식에서 무엇을 이야기할지 {who|이} 물었어요.',
  {label:'법과 원칙을 이야기한다',hint:'마음에 남는 말이지만 따뜻함은 덜해요.',fx:{trait:{integ:4,pub:-2}}},
  {label:'함께한 사람들을 이야기한다',hint:'사람들이 눈시울을 붉혀요. 하지만 실력 이야기는 줄어요.',fx:{rel:{senior:4,hyun:3},trait:{prof:-3}}},'b'),
 /* ---- 일상 결정 ---- */
 D('d-car',[0,40],'hyun','차가 고장 났어요','출근길에 차가 멈췄어요. {who|이} 같이 출퇴근하자고 해요.',
  {label:'바로 고친다',hint:'일은 안 밀리지만 수리비가 들어요.',fx:{cash:-250,trait:{prof:1}}},
  {label:'동기와 같이 다닌다',hint:'가까워지지만 내 시간은 줄어요.',fx:{rel:{hyun:2},trait:{prof:-1}}},'a',{cashMin:250}),
 D('d-wedding',[0,40],'hyun','청첩장','{who|이} 동기 결혼식 청첩장을 건넸어요. 그날 재판 준비가 겹쳐요.',
  {label:'직접 간다',hint:'마음이 전해지지만 준비 시간이 줄어요.',fx:{rel:{hyun:3},cash:-100}},
  {label:'마음만 전한다',hint:'재판 준비는 잘돼요. 대신 서운해해요.',fx:{trait:{prof:1},rel:{hyun:-2}}},'a'),
 D('d-article',[0,40],'reporter','기사 속 내 판결','{who|이} 쓴 기사가 내 판결을 조금 다르게 전했어요.',
  {label:'정정을 요청한다',hint:'바로잡을 수 있지만 기자와 사이가 어색해져요.',fx:{trait:{prof:2},rel:{reporter:-4}}},
  {label:'그냥 둔다',hint:'사이는 좋지만 오해가 남아요.',fx:{rel:{reporter:2},trait:{pub:-2}}},'b'),
 D('d-study',[3,40],'senior','연구 모임','{who|이} 법원 안 연구 모임에 오라고 했어요.',
  {label:'참여한다',hint:'실력이 늘지만 시간이 들어요.',fx:{trait:{prof:3},cash:-100}},
  {label:'다른 모임에 간다',hint:'다른 사람들과 가까워지지만 선배가 서운해해요.',fx:{rel:{jun:3,senior:-2}}},'a'),
 D('d-shop',[0,40],'jun','친구의 가게','{who|이} 새로 여는 가게에 조금만 투자해 보라고 권했어요.',
  {label:'조금 투자한다',hint:'사이는 가까워져요. 몇 달 뒤 결과가 나와요.',fx:{cash:-300,rel:{jun:3}},
   later:{afterDays:180,outcomes:[{p:0.4,text:'친구의 가게가 잘돼서 투자금이 돌아왔어요.',fx:{cash:600}},{p:0.6,text:'친구의 가게가 문을 닫았어요. 투자금은 돌려받지 못했어요.',fx:{}}]}},
  {label:'정중히 거절한다',hint:'돈은 지키지만 사이가 조금 멀어져요.',fx:{trait:{integ:2},rel:{jun:-2}}},'b',{cashMin:300}),
 D('d-dinner',[0,40],'senior','선배의 저녁','{who|이} 오랜만에 저녁을 먹자고 했어요.',
  {label:'간다',hint:'가까워지지만 쉬는 시간이 줄어요.',fx:{rel:{senior:3},cash:-60}},
  {label:'다음에 보자고 한다',hint:'재판 준비에 도움이 돼요. 대신 선배가 서운해해요.',fx:{trait:{prof:1},rel:{senior:-2}}}),
 D('d-clerk',[2,40],null,'직원들의 고민','법원 직원들이 야근이 너무 많다며 조심스럽게 말했어요.',
  {label:'일을 나눠 맡는다',hint:'직원들이 따르지만 내 사건 준비가 줄어요.',fx:{trait:{integ:2,prof:-1}}},
  {label:'원칙대로 한다',hint:'일은 빈틈없지만 분위기가 서먹해져요.',fx:{trait:{prof:2,integ:-1}}},'a'),
 D('d-course',[5,40],null,'여윳돈 쓰기','여윳돈이 조금 생겼어요. 법학 강의를 들을지, 적금에 넣을지 고민돼요.',
  {label:'강의를 듣는다',hint:'실력이 늘지만 돈이 나가요.',fx:{trait:{prof:3},cash:-200}},
  {label:'적금에 넣는다',hint:'당장은 돈이 줄지만 몇 달 뒤 조금 더 돌아와요. 대신 공부할 시간은 줄어요.',fx:{cash:-300,trait:{prof:-1}},
   later:{afterDays:240,outcomes:[{p:1,text:'적금 만기가 돼서 돈이 조금 더 들어왔어요.',fx:{cash:350}}]}},'a',{cashMin:300},{label:'해외 단기 연수를 간다',hint:'실력이 크게 늘지만 큰돈이 들고 시간이 많이 걸려요.',needs:{cash:1200},fx:{trait:{prof:6},cash:-1000,rel:{senior:-1}}})
]);
return Object.freeze({SLOTS,CARDS});
});
