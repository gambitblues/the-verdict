'use strict';
const assert=require('node:assert/strict');
const Life=require('../life.js');
const {CARDS,SLOTS}=Life;
const NPCS={hyun:{name:'김현우'},senior:{name:'윤태성'},jiyu:{name:'오지유'},soo:{name:'정수연'},jun:{name:'나준호'},reporter:{name:'한민지'}};
const base=(over)=>Object.assign({name:'테스트',rng:7,week:0,cash:1250,salary:340,professional:50,publicity:12,integrity:50,journal:[],msgs:[],relations:{hyun:66,senior:48,jiyu:39,seon:32,soo:39,jun:35,reporter:25}},over||{});
const force=(S,id,day)=>{Life.normalize(S,day);S.life.pending.push({id,since:day,due:day+14,shown:false});};   // 테스트용: 카드가 발생한 것으로 만든다

// 1) 카드 규칙
assert.equal(CARDS.length,24);
assert.equal(CARDS.filter(c=>c.choices.some(x=>x.needs)).length,7,'seven cards open an extra choice with money');
assert.equal(new Set(CARDS.map(c=>c.id)).size,24,'ids unique');
for(const n of SLOTS)assert.equal(CARDS.filter(c=>c.kind==='milestone'&&c.slot===n).length,2,'two cards for slot '+n);
assert.equal(CARDS.filter(c=>c.kind==='daily').length,8);
const cap=Life.MONTHS_CAP*340;
for(const c of CARDS){
 assert.ok(c.choices.length===2||c.choices.length===3,c.id+' has two or three choices');
 assert.ok(c.choices.every((x,i)=>x.id==='abc'[i]),c.id+' choice ids in order');
 for(const x of c.choices)if(x.needs)assert.ok(x.id==='c'&&x.needs.cash>=500&&x.needs.cash<=3000,c.id+' only the third choice is locked by money');
 assert.ok(!c.choices.find(x=>x.id===c.auto).needs,c.id+' the automatic choice is never a locked one');
 assert.ok(c.title.length<=14&&c.text.length<=110,c.id+' text length');
 assert.ok(c.who===null||NPCS[c.who],c.id+' who known');
 assert.ok(c.choices.some(x=>x.id===c.auto),c.id+' auto exists');
 assert.ok(!/살인|피해|죽|시체|강간|자살/.test(c.title+c.text+c.choices.map(x=>x.label+x.hint).join('')),c.id+' non-graphic');
 for(const ch of c.choices){
  assert.ok(ch.label.replace(/‖.*/,'').length<=16&&ch.hint.length<=60,c.id+'/'+ch.id+' label/hint length');
  assert.ok(!/\d/.test(ch.label+ch.hint),c.id+'/'+ch.id+' no numbers shown to players');
  const v=Life.vectorOf(ch);const later=(ch.later?ch.later.outcomes:[]).map(o=>Life.vectorOf({fx:o.fx}));
  const gain=v.some(x=>x>0)||later.some(l=>l.some(x=>x>0)),loss=v.some(x=>x<0);
  assert.ok(gain,c.id+'/'+ch.id+' has a gain');assert.ok(loss,c.id+'/'+ch.id+' has a cost');
  assert.ok(Math.abs(ch.fx.cash||0)<=cap,c.id+' money within six months of pay');
  if(ch.later){assert.ok(Math.abs(ch.later.outcomes.reduce((n,o)=>n+o.p,0)-1)<1e-9,c.id+' later probabilities sum to 1');for(const o of ch.later.outcomes)assert.ok(Math.abs(o.fx.cash||0)<=cap)}
 }
 const vs=c.choices.map(Life.expectedVector);
 const dom=(x,y)=>x.every((n,i)=>n>=y[i])&&x.some((n,i)=>n>y[i]);
 for(let i=0;i<vs.length;i++)for(let j=0;j<vs.length;j++)if(i!==j)assert.ok(!dom(vs[i],vs[j]),c.id+' choice '+c.choices[i].id+' must not dominate '+c.choices[j].id);
}

// 2) 조사
assert.equal(Life.fill('{who|이} 왔어요. {who|은} 웃어요. {who|을} 봐요. {who|과} 가요.','hyun',NPCS),'김현우가 왔어요. 김현우는 웃어요. 김현우를 봐요. 김현우와 가요.');
assert.equal(Life.fill('{who|이}','soo',{soo:{name:'정수'}}),'정수가'.replace('가','가'));
assert.equal(Life.fill('{who|이}',null,NPCS),'그 사람이'.replace('이','이').replace('그 사람이','그 사람이'));

// 3) 저장 칸 정리: 깨진 값도 안전하게
const weird=base({life:{seed:'abc',lastDay:'x',auto:'yes',done:[],pending:[{id:'nope'},{id:'d-car',since:'5',due:null},null],scheduled:'bad',flags:[1,'ok'],slots:null}});
const L0=Life.normalize(weird,10);
assert.equal(typeof L0.seed,'number');assert.equal(L0.lastDay,10);assert.equal(L0.auto,false);assert.deepEqual(L0.done,{});
assert.equal(L0.pending.length,1);assert.equal(L0.pending[0].id,'d-car');assert.equal(L0.pending[0].since,5);
assert.deepEqual(L0.scheduled,[]);assert.deepEqual(L0.flags,['ok']);
const seed0=L0.seed;assert.equal(Life.normalize(weird,99).seed,seed0,'seed is stable once set');

// 4) 일상 결정: 60일 전에는 없고, 60일 뒤 하나, 같은 날 여러 번 불러도 같다
const s1=base();Life.normalize(s1,0);
for(const d of [1,30,59])assert.equal(Life.tick(s1,d).created.length,0,'nothing before day 60');
const t60=Life.tick(s1,60);assert.equal(t60.created.length,1);assert.equal(s1.life.pending.length,1);
const snap=JSON.stringify(s1);Life.tick(s1,60);Life.tick(s1,60);assert.equal(JSON.stringify(s1),snap,'tick is idempotent for the same day');
assert.equal(Life.tick(s1,70).created.length,0,'only one waiting decision at a time');
// 기한(14일) 뒤 알아서 정해진다(게임일이 앞으로 가야만)
const before=JSON.stringify(s1.life.pending);Life.tick(s1,73);assert.equal(JSON.stringify(s1.life.pending),before,'not yet due');
const t74=Life.tick(s1,74);assert.equal(t74.resolved.length,1,'auto-resolved after 14 game days');
assert.equal(s1.life.pending.length,0);assert.ok(s1.journal[0].body.includes('알아서 정함'));

// 5) 선택: 한 번만, 효과가 반영된다
const s2=base();Life.normalize(s2,0);Life.tick(s2,60);
const id=s2.life.pending[0].id,card=Life.byId(id),ch=card.choices[0];
const before2={cash:s2.cash,prof:s2.professional,pub:s2.publicity,integ:s2.integrity,rel:{...s2.relations}};
const res=Life.choose(s2,id,ch.id,61);assert.ok(res);
assert.equal(Life.choose(s2,id,ch.id,61),null,'choose is idempotent');
assert.equal(Life.choose(s2,id,card.choices[1].id,61),null,'cannot choose twice');
assert.equal(s2.life.done[id],ch.id);assert.equal(s2.life.pending.length,0);
const fx=ch.fx;assert.equal(s2.cash,before2.cash+(fx.cash||0));
assert.equal(s2.professional,Math.max(0,Math.min(100,before2.prof+((fx.trait||{}).prof||0))));
assert.equal(Life.choose(s2,'no-such','a',61),null);assert.equal(Life.choose(s2,id,'zzz',61),null);

// 6) 알아서 맡기기: 켜면 바로 정해진다
const s3=base();Life.normalize(s3,0);Life.setAuto(s3,true,0);
const t3=Life.tick(s3,60);assert.equal(t3.created.length,1);assert.equal(t3.resolved.length,1);assert.equal(s3.life.pending.length,0);

// 7) 마디 결정: 5년 차에 한 번, 이미 지난 마디는 쏟아내지 않는다
const s4=base();Life.normalize(s4,0);const day5=5*365;
const t5=Life.tick(s4,day5);assert.equal(t5.created.length,1);assert.equal(Life.byId(t5.created[0]).kind,'milestone');assert.equal(Life.byId(t5.created[0]).slot,5);
assert.equal(Life.tick(s4,day5+1).created.length,0,'one waiting decision at a time');
Life.tick(s4,day5+7);assert.equal(s4.life.pending.length,0,'milestone auto-resolves after 7 game days');
const old=base({life:{}});Life.normalize(old,0);const t20=Life.tick(old,20*365);
assert.equal(Life.byId(t20.created[0]).slot,20);assert.equal(old.life.slots[5],'missed');assert.equal(old.life.slots[10],'missed');assert.equal(old.life.slots[15],'missed');
assert.equal(Object.values(old.life.slots).filter(v=>v!=='missed').length,1);

// 8) 나중 결과: 선택 때 굴림이 고정되고, 시장 난수(S.rng)가 바뀌어도 같다
function runShop(rng){
 const s=base({rng});Life.normalize(s,0);s.life.seed=12345;
 force(s,'d-shop',100);Life.choose(s,'d-shop','a',100);const r=s.life.scheduled[0];
 return {at:r.at,k:r.k};
}
const A=runShop(1),B=runShop(99999);assert.deepEqual(A,B,'later outcome does not depend on the market RNG');
assert.equal(A.at,280);
const s5=base();Life.normalize(s5,0);s5.life.seed=12345;force(s5,'d-shop',100);Life.choose(s5,'d-shop','a',100);
const cashAfter=s5.cash;Life.tick(s5,279);assert.equal(s5.cash,cashAfter,'not fired before its day');
const f=Life.tick(s5,280);assert.equal(f.fired.length,1);assert.equal(s5.life.scheduled.length,0,'fired outcomes are cleared');
Life.tick(s5,300);assert.equal(s5.journal.filter(j=>j.title.startsWith('그 뒤 소식')).length,1,'fires once');
assert.equal(s5.msgs.length,1,'a friend writes about it');
// 확률이 맞다: 여러 시드에서 40% 근처로 성공
let wins=0;for(let i=0;i<2000;i++){const s=base();Life.normalize(s,0);s.life.seed=i*7919;force(s,'d-shop',0);Life.choose(s,'d-shop','a',0);if(s.life.scheduled[0].k===0)wins++}
assert.ok(wins>700&&wins<900,'about 40% for the first outcome: '+wins);

// 9) 돈 규칙: 월급 6개월분과 현금 하한
const s6=base({cash:-4900});Life.applyFx(s6,{cash:-250});assert.equal(s6.cash,-5000,'never below the floor');
const s7=base();const r7=Life.applyFx(s7,{cash:-99999});assert.equal(s7.cash,1250-2040,'capped to six months of pay');assert.equal(r7.trimmed,true);
const s8=base({salary:'abc'});Life.applyFx(s8,{cash:5000});assert.equal(s8.cash,1250+2040,'bad salary falls back to default');
const s9=base();Life.applyFx(s9,{rel:{hyun:99},trait:{prof:200,pub:-500,integ:-500}});
assert.equal(s9.relations.hyun,100);assert.equal(s9.professional,100);assert.equal(s9.publicity,0);assert.equal(s9.integrity,0);

// 10) 40년 전체 시뮬레이션: 오류 없이 카드는 한 번씩만, 값은 범위 안
for(const seed of [1,2,3,42,777]){
 const s=base({rng:seed,name:'장기'+seed});Life.normalize(s,0);
 let milestones=0;
 for(let d=7;d<=40*365+400;d+=7){
  const t=Life.tick(s,d);
  for(const id of t.created)if(Life.byId(id).kind==='milestone')milestones++;
  assert.ok(s.cash>=-5000&&s.cash<1e6,'cash stays sane');
  for(const k of ['professional','publicity','integrity'])assert.ok(s[k]>=0&&s[k]<=100,k+' in range');
 }
 assert.equal(milestones,8,'eight milestone decisions in a forty-year career');
 assert.equal(Object.keys(s.life.done).length,new Set(Object.keys(s.life.done)).size);
 for(const id of Object.keys(s.life.done))assert.ok(Life.byId(id),'only known cards');
 assert.ok(s.life.pending.length<=1);
}
// 11) 심사 반영: 같은 날 여러 번 불러도 결과가 같다(기한 처리 → 새 결정 순서)
const i1=base();Life.normalize(i1,0);Life.tick(i1,60);
Life.tick(i1,120);const afterFirst=JSON.stringify(i1);Life.tick(i1,120);Life.tick(i1,120);
assert.equal(JSON.stringify(i1),afterFirst,'repeating the same day never changes the result');
assert.equal(i1.life.pending.length,1,'one new decision after the old one was settled');
// 발생하지 않은 카드는 확정할 수 없다
const np=base();Life.normalize(np,0);
assert.equal(Life.choose(np,'d-shop','a',0),null,'a card that never came up cannot be chosen');
assert.equal(Life.choose(np,'m40-speech','a',0),null,'neither can a milestone that has not come up');
assert.equal(np.cash,1250);
// 깨진 예약: 중복·확정 이력과 다른 선택·나중 결과 없는 선택은 버린다
const dup=base();Life.normalize(dup,0);force(dup,'d-shop',0);Life.choose(dup,'d-shop','a',0);
dup.life.scheduled=[{id:'d-shop',choice:'a',at:5,k:0},{id:'d-shop',choice:'a',at:5,k:0},{id:'d-shop',choice:'b',at:5,k:0},{id:'d-car',choice:'a',at:5,k:0}];
Life.normalize(dup,10);assert.equal(dup.life.scheduled.length,1,'one scheduled result per card, and only for the choice that was made');
const cashBefore=dup.cash;Life.tick(dup,20);assert.ok(dup.cash-cashBefore<=600,'the reward is paid once');
// 기한 복구: 마디 결정은 7일, 시작일이 없으면 지금 날짜
const rec=base({life:{pending:[{id:'m05-firm',since:100,due:null},{id:'d-car'}]}});Life.normalize(rec,300);
assert.equal(rec.life.pending[0].due,107,'milestone wait restored to 7 days');
assert.equal(rec.life.pending[1].since,300);assert.equal(rec.life.pending[1].due,314);
// 현금 정리
assert.equal(Life.normalize(base({cash:-9000}),0)&&1,1);
const lowCash=base({cash:-9000});Life.normalize(lowCash,0);assert.equal(lowCash.cash,-5000);
const nanCash=base({cash:NaN});Life.normalize(nanCash,0);assert.equal(nanCash.cash,0);
// 돈이 필요한 일상 결정은 현금이 모자라면 나오지 않는다
const poor=base({cash:100});Life.normalize(poor,0);
const need={'d-shop':300,'d-course':300,'d-car':250};let offered=0;
for(let d=7;d<=40*365;d+=7){const t=Life.tick(poor,d);for(const id of t.created)if(need[id]){offered++;assert.ok(poor.cash>=need[id],id+' offered with only '+poor.cash)}}
console.log('  spending cards offered to a poor judge:',offered);
// 12) 돈으로 열리는 선택지와 중대 결정 팝업 표시
const rich=base({cash:3000}),poorJ=base({cash:500});
const studyC=Life.byId('m05-study').choices[2];
assert.equal(Life.isLocked(poorJ,studyC),true);assert.equal(Life.isLocked(rich,studyC),false);
force(poorJ,'m05-study',1826);assert.equal(Life.choose(poorJ,'m05-study','c',1826),null,'a locked choice cannot be chosen');
assert.equal(poorJ.cash,500);assert.equal(poorJ.life.pending.length,1,'the decision is still waiting');
force(rich,'m05-study',1826);const okc=Life.choose(rich,'m05-study','c',1826);assert.ok(okc);assert.equal(rich.cash,3000-1200);
// 자동으로 정할 때는 잠기지 않은 선택지만 고른다(카드가 정한 선택지가 잠겨 있어도)
const fake={id:'x',auto:'c',choices:[{id:'a',fx:{}},{id:'b',fx:{}},{id:'c',needs:{cash:9999},fx:{}}]};
assert.equal(Life.autoChoice(base({cash:10}),fake).id,'a');
assert.equal(Life.autoChoice(base({cash:10}),{id:'y',auto:'a',choices:[{id:'a',needs:{cash:9999},fx:{}}]}),null,'all locked gives no automatic choice');
const stuck=base();Life.normalize(stuck,0);stuck.life.pending.push({id:'d-car',since:0,due:5,shown:false});Life.skip(stuck,'d-car');assert.equal(stuck.life.pending.length,0);assert.equal(stuck.life.done['d-car'],'-');assert.equal(Life.autoChoice(base({cash:99999}),fake).id,'c');
// 집 마련: 나중 결과가 있고 돈 상한 안쪽
const house=Life.byId('m10-home').choices[2];assert.ok(house.later&&Math.abs(house.fx.cash)<=cap);
// 팝업 표시: 한 번만, 저장·정리를 거쳐도 유지
const sh=base();force(sh,'m05-firm',1826);
assert.equal(Life.pendingOf(sh)[0].shown,false);assert.equal(Life.markShown(sh,'m05-firm'),true);assert.equal(Life.markShown(sh,'m05-firm'),false,'shown only once');
const restored=JSON.parse(JSON.stringify(sh));Life.normalize(restored,2000);assert.equal(Life.pendingOf(restored)[0].shown,true,'shown survives a save and reload');
const fresh=base({life:{pending:[{id:'m05-firm',since:5,due:12,shown:'yes'}]}});Life.normalize(fresh,10);assert.equal(fresh.life.pending[0].shown,false,'broken shown value is reset');
// 가난해서 잠긴 선택지가 있어도 40년 시뮬레이션은 끝까지 간다
for(const cash of [100,600,5000]){const sp=base({cash,name:'가난'+cash});Life.normalize(sp,0);for(let d=7;d<=40*365+400;d+=7){Life.tick(sp,d);assert.ok(sp.cash>=-5000)}}
console.log('life.test OK — '+CARDS.length+' cards');
