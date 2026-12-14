/* THE VERDICT v12.3 — 임관 시작 카드 데이터 (갈래: origin 출신 / motive 동기 / post 첫 임지)
 * 이 파일은 "데이터만" 담는다. 문구·효과를 바꾸거나 카드를 늘릴 때는 이 파일만 고치면 된다.
 * fx 항목(모두 시작값에 더하는 변화량):
 *   prof  = 신망(S.professional)    pub = 여론(S.publicity)    integ = 청렴(S.integrity)
 *   rel   = { 사람id: 변화량 }  (hyun, senior, jiyu, soo, jun 처럼 이미 가까운 사람만)
 * 규칙(tests/traits.test.cjs가 검사한다): 장점 1개 이상 + 단점 1개 이상, 순합 0~+4,
 *   항목별 −6~+8, 다른 카드가 모든 항목에서 같거나 낫고 하나라도 더 나은 "지배" 관계 금지.
 */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.VERDICT_START_CARDS=api;})(typeof window!=='undefined'?window:null,function(){
'use strict';
const GROUPS=Object.freeze([['origin','출신'],['motive','동기'],['post','첫 임지']]);
const CARDS=Object.freeze([
 {id:'o-top',group:'origin',title:'연수원 수석 졸업',line:'성적은 늘 앞자리였어요. 대신 동기들과는 조금 멀어졌어요.',fx:{prof:6,rel:{hyun:-4}}},
 {id:'o-family',group:'origin',title:'법조 집안의 막내',line:'선배들이 먼저 인사해 줘요. 하지만 실력을 더 꼼꼼히 지켜봐요.',fx:{rel:{senior:8},prof:-4}},
 {id:'o-citizen',group:'origin',title:'시민단체 활동 경력',line:'원칙을 지키는 사람으로 알려졌어요. 윗사람들은 조금 어려워해요.',fx:{integ:8,rel:{senior:-5}}},
 {id:'m-duty',group:'motive',title:'법정을 지키고 싶었어요',line:'흔들리지 않는 마음이 있어요. 세상의 관심은 별로 못 받아요.',fx:{integ:6,pub:-4}},
 {id:'m-elder',group:'motive',title:'집안 어른의 뜻이었어요',line:'어른들이 든든하게 응원해 줘요. 스스로 정한 길은 아니라서 원칙이 조금 약해요.',fx:{rel:{hyun:6},integ:-5}},
 {id:'m-story',group:'motive',title:'어릴 때 본 법정 이야기',line:'이름이 일찍 알려졌어요. 실력은 아직 더 쌓아야 해요.',fx:{pub:8,prof:-4}},
 {id:'p-seoul',group:'post',title:'서울 중앙 지원 발령',line:'큰 사건을 일찍 접해요. 가까운 동료와 시간을 보내기는 어려워요.',fx:{prof:4,rel:{jiyu:-4}}},
 {id:'p-small',group:'post',title:'작은 지방 지원 발령',line:'동네 분들이 금방 알아봐요. 큰 사건을 맡을 기회는 적어요.',fx:{rel:{soo:7},prof:-3}},
 {id:'p-family',group:'post',title:'가정·소년 재판부 발령',line:'사람의 사정을 깊이 들어요. 바깥에서는 눈에 잘 띄지 않아요.',fx:{integ:5,pub:-3}}
]);
return Object.freeze({GROUPS,CARDS});
});
