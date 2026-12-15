/* THE VERDICT v13.0 — 판사 성향 5종 (시작 때 1장). 이 파일은 "데이터만" 담는다.
 * (v12.3~12.5의 출신·동기·첫 임지 9장은 v13.0에서 성향 5종으로 완전히 대체됐다. 이미 적용된 옛 저장은 그대로 둔다.)
 * fx 항목(모두 시작값에 더하는 변화량):
 *   prof  = 신망(S.professional)    pub = 여론(S.publicity)    integ = 청렴(S.integrity)
 *   rel   = { 사람id: 변화량 }  (hyun, senior, jiyu, soo, jun 처럼 이미 가까운 사람만)
 * 규칙(tests/traits.test.cjs가 검사한다): 장점 1개 이상 + 단점 1개 이상, 순합 0~+4,
 *   항목별 −6~+8, 다른 성향이 모든 항목에서 같거나 낫고 하나라도 더 나은 "지배" 관계 금지.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.VERDICT_START_CARDS=api;})(typeof window!=='undefined'?window:null,function(){
'use strict';
/* v12.6 판사 성향 5종: 시작 때 1장을 고른다. 시작값(fx)은 위 카드와 같은 규칙(장점+단점, 순합 0~+4)이고,
 * knobs 는 재판의 "분위기"를 조금 기울인다 (사실·진실·판결 점수에는 닿지 않는다).
 *   pressure = 청탁 문자가 올 확률 이동(−0.06~+0.06)   qpd = 하루 신문 횟수 가감(−1~+1)
 *   vague    = 겁먹은 증인이 얼버무리는 답변 수 가감(−1~+1)   wait = 다음 기일까지 기다리는 시간 배율(0.6~1.5)
 *   visibility = 판결 한 건이 세상에 알려지는 정도 배율(1~1.5, 사건 종결 때 여론 상승분에 곱함)
 * mood = 기일을 열 때 보여 주는 한 줄. */
const TEMPERS=Object.freeze([
 {id:'t-principle',title:'원칙형',line:'법과 절차를 먼저 따져요. 청탁은 잘 오지 않지만, 엄숙한 법정에서 겁먹은 증인은 말을 더디게 열어요.',mood:'법정이 조용하고 엄숙해요.',fx:{integ:6,pub:-3},knobs:{pressure:-0.06,vague:1}},
 {id:'t-empathy',title:'공감형',line:'당사자의 사정을 끝까지 들어요. 증인이 빨리 마음을 열지만, 부탁이 더 자주 닿아요.',mood:'법정이 한결 부드러워요.',fx:{rel:{soo:6},prof:-3},knobs:{pressure:0.04,vague:-1}},
 {id:'t-careful',title:'신중형',line:'기록을 두 번 읽어요. 하루에 한 번 더 물을 수 있지만, 다음 기일이 늦게 열려요.',mood:'법정이 차분하게 가라앉아 있어요.',fx:{prof:5,pub:-3},knobs:{qpd:1,wait:1.5}},
 {id:'t-swift',title:'신속형',line:'재판을 빠르게 이끌어요. 다음 기일이 일찍 열리지만, 하루에 물을 수 있는 횟수가 줄어요.',mood:'법정이 빠르게 돌아가요.',fx:{pub:5,integ:-2},knobs:{qpd:-1,wait:0.6}},
 {id:'t-conviction',title:'소신형',line:'압박에 쉽게 흔들리지 않아요. 판결이 더 널리 알려지지만, 윗사람과는 조금 멀어요.',mood:'법정에 팽팽한 긴장이 있어요.',fx:{integ:4,pub:3,rel:{senior:-3}},knobs:{pressure:-0.03,visibility:1.4}}
]);
return Object.freeze({TEMPERS});
});
