/* v14.3 the end of a career: the name, the words, what can be mended. Run: node tests/finale.test.cjs */
const a=require('node:assert/strict'),F=require('../finale.js'),R=require('../career_run.js');
const b={n:20,right:10,wrong:4,best:4,crim:10,freed:4,gifts:0,fixed:0,years:3};const nm=o=>F.nameFor({...b,...o}).id;
a.equal(nm({}),'quiet');a.equal(nm({fixed:1}),'mended');a.equal(nm({wrong:0,right:14}),'never');a.equal(nm({wrong:9}),'regret');a.equal(nm({wrong:12,fixed:1}),'regret','one mended case does not outweigh a career of wrong ones');
a.equal(nm({gifts:3}),'gift');a.equal(nm({best:9}),'sharp');a.equal(nm({freed:1}),'iron');a.equal(nm({freed:7}),'doubt');
const seen=new Set();for(const wrong of [0,2,8])for(const right of [0,8,16])for(const freed of [0,4,9])for(const gifts of [0,3])for(const fixed of [0,1]){const v=F.nameFor({...b,wrong,right,freed,gifts,fixed});a.ok(v.name&&v.line);seen.add(v.id)}for(const o of [{peak:'pres'},{peak:'chief'},{peak:'supreme'},{fell:2040},{peak:'member'},{left:'law'},{top:'검찰총장'},{left:'cons'},{never:1,left:'solo',wrong:12},{never:1,left:'pub'},{never:1,left:'law',right:14},{never:1,left:'corp'},{never:1,left:'solo'},{never:1,left:'pros',right:14},{never:1,left:'pros',right:8},{never:1,left:'prof'}])seen.add(nm(o));a.equal(nm({never:1,left:'solo'}),'l_stay');a.equal(nm({peak:'judge'}),'quiet');a.equal(seen.size,F.NAMES.length);
for(let s=0;s<40;s++){const u=i=>((s*37+i*61)%97)/97,w=F.words({wrong:0,years:2},u);a.equal(new Set(w).size,3);a.ok(!w.some(x=>/틀린 적|40년/.test(x)))}
// everyone who was wronged by a verdict — and only they — can be mended
for(const crim of [true,false])for(const side of [1,.5,-1])for(const m of ['right','part','wrong'])for(const type of ['prison','suspend','fine','life','none']){const f=R.fate({crim,side,m,z:{type,months:12}}),t={text:f.s,tone:f.tone};
 a.equal(F.canMend(t),m==='wrong'&&!(crim&&side<=0),f.s);if(F.canMend(t)){const [now,say]=F.mended(t.text);a.ok(now&&say&&!F.canMend({text:now,tone:'good'}))}}
a.equal(F.later('하지 않은 일로 2년 6개월 동안 교도소에 있어야 해요',true),'하지 않은 일로 2년 6개월을 살고 나왔어요');a.equal(F.later('6년 동안 교도소에 있어야 해요',true),'6년을 살고 나와 다시 시작했어요');a.equal(F.later('6년 동안 교도소에 있어야 해요',false),'6년 동안 교도소에 있어야 해요');a.equal(F.later('누명을 벗고 집으로 돌아갔어요',true),'누명을 벗고 집으로 돌아갔어요');
console.log('finale tests passed');
