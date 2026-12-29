/* v16.4 the question, the choices, and the kind of person who chooses. Run: node tests/nature.test.cjs */
const A=require('node:assert/strict'),N=require('../nature.js'),M=require('../month.js');
A.equal(N.KINDS.length,10);A.equal(new Set(N.KINDS.map(k=>N.KIND[k][0])).size,10);A.equal(new Set(N.KINDS.map(k=>N.KIND[k][1])).size,10);for(const k of N.KINDS)A.ok(N.KIND[k][3] in M.STAT||N.KIND[k][3]==='stress',k);
A.equal(N.paint('<p class="fi-lead">조사서를 받았습니다.‖무슨 과로 진학하고 싶어?</p>'),'<p class="fi-lead">조사서를 받았습니다.</p><p class="qk-q">무슨 과로 진학하고 싶어?</p>');
A.match(N.paint('<span>법학과요‖goal</span>'),/^<span>법학과요<i class="way" data-w="goal" hidden><\/i><\/span>$/);A.ok(!/성격|나답다/.test(N.paint('<span>네‖ask</span>')),'a choice does not say what it makes of me');
A.equal(N.plain('법학과요‖goal'),'법학과요');A.equal(N.kindOf('법학과요‖goal'),'goal');A.equal(N.kindOf('법학과요'),null);A.equal(N.ask('글.‖왜요?'),'왜요?');A.equal(N.paint('표시 없는 글'),'표시 없는 글');
A.equal(N.top({goal:2}),null);A.equal(N.top({goal:4,ask:4}),null);A.equal(N.top({goal:5,ask:4}),'goal');
A.deepEqual(N.help({law:10,stress:10,heart:-4},{goal:8,ease:30,ask:99}),{law:10.2,stress:9,heart:-4});A.deepEqual(N.help({law:10},{}),{law:10});
console.log('nature tests passed');
