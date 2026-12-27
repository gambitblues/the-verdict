/* the letters and the book read right for anybody: particles, no gaps, only what was lived, and not the same words every year */
const A=require('node:assert/strict'),L=require('../letters.js');
const mem=[[2013,'파리에 간 날'],[2014,'달리기'],[2016,'공책 한 권'],[2019,'사라진 개'],[2027,'스시']],bad=/[{}]|undefined|null|NaN/;
for(const tone of ['near','far','mom']){const all=[];for(let seed=1;seed<40;seed++)for(let y=2013;y<2052;y++){const t=L.letter({seed,id:'x',year:y,tone,mem:mem.filter(m=>m[0]<=y),now:y%5?'':'결혼했다는'});A.ok(!bad.test(t),t);A.ok(mem.some(m=>t.includes(m[1])),t);A.ok(!/개’[을은이](?![가-힣])|권’[를는가](?![가-힣])/.test(t),t);for(const n of t.match(/\d{4}/g)||[])A.ok(mem.some(m=>m[0]==n),t);all.push(t)}
 const one=all.slice(0,39);A.ok(new Set(one).size>=(tone==='mom'?25:33),tone+' '+new Set(one).size)}
A.equal(L.letter({seed:1,id:'a',year:2020,tone:'near',mem}),L.letter({seed:1,id:'a',year:2020,tone:'near',mem}));
A.equal(L.turn('아픈 날 엄마가 온 해','엄마'),'아프다는 말에 뛰어간 날');A.equal(L.turn('윤재하의 돌잔치에 간 날','윤재하'),'돌잔치에 와 준 날');
for(const x of ['윤재하와 헤어진 날','윤재하의 장례식에 간 날','윤재하에게서 연락이 끊긴 날','박세찬과 친구가 아니게 된 날'])A.ok(L.SKIP.test(x),x);A.ok(!L.HOME.mom.test('엄마: 같은 전화')&&L.HOME.mom.test('류지안과 결혼한 날')&&L.HOMENOT.test('류지안과 연인이 된 날'));
A.equal(L.turn('윤재하와 파리에 간 날','윤재하'),'파리에 간 날');A.equal(L.turn('고은찬: 공책 한 권','고은찬'),'공책 한 권');
for(const lines of [[],[[2012,'윤재하와 달리기']],[[2012,'고은찬: 공책 한 권'],[2015,'도담이 온 날'],[2020,'징계를 받은 해'],[2031,'가'],[2040,'나']]])for(const late of [0,1]){const b=L.book({years:40,n:311,late,lines,people:lines.length?['윤재하']:[],title:'의심할 줄 아는 판사'});A.equal(b.length,5);for(const [h,t] of b){A.ok(h&&t.length>60&&!bad.test(t)&&!/\.\./.test(t),t)}}
A.equal(L.REPLY.length,3);console.log('PASS letters: particles, lived days only, the book in five chapters');
