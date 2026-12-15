'use strict';
const assert=require('node:assert/strict');
const DATA=require('../start_cards.js');
const T=require('../traits.js');
const {TEMPERS}=DATA;
const TOP5=['hyun','senior','jiyu','soo','jun'];
const base=()=>({professional:50,publicity:12,integrity:50,relations:{hyun:66,senior:48,jiyu:39,seon:32,soo:39,jun:35,reporter:25,tenant:20,owner:18,builder:20,actor:10,singer:10,ceo:10}});

// 1) 성향 5종만 남았다(옛 배경 카드는 없어졌다)
assert.deepEqual(Object.keys(DATA),['TEMPERS']);
assert.equal(new Set(TEMPERS.map(c=>c.id)).size,5,'ids are unique');
for(const c of TEMPERS)assert.ok(!/살인|피|죽|시체|강간/.test(c.title+c.line+c.mood),c.id+' stays non-graphic');
assert.ok(!('offer' in T)&&!('pick' in T),'old card api is gone');
// 5) 인맥 = 상위 5명 평균, 5명 미만이면 20으로 채운다
assert.equal(Math.round(T.network(base())*100)/100,45.4);
assert.equal(T.network({relations:{a:70}}),(70+20*4)/5);
assert.equal(T.network({}),20);

// 6) 확률 기울이기: 이동 폭 ±0.15, 최종 3%~85%
const extremes=[{relations:{a:100,b:100,c:100,d:100,e:100},integrity:0},{relations:{a:0,b:0,c:0,d:0,e:0},integrity:100},base()];
for(const st of extremes){
 const sh=T.pressureShift(st);assert.ok(Math.abs(sh)<=0.15+1e-9,'shift within ±0.15');
 const p=T.adjust(st,0.22);assert.ok(Math.abs(p-0.22)<=0.15+1e-9&&p>=0.03&&p<=0.85,'adjusted 22% stays in range');
}
assert.equal(T.adjust({relations:{},integrity:100},0.02),0.03,'floor 3%');
assert.equal(T.adjust({relations:{a:100,b:100,c:100,d:100,e:100},integrity:0},0.9),0.85,'ceiling 85%');
assert.ok(T.adjust(extremes[0],0.22)>T.adjust(extremes[1],0.22),'wide network and low integrity raise the chance');

// 7) 문자 발신자 가중: 최대 2:1, 한 사람이 독점하지 않는다
const st7=base();const w=Object.keys(st7.relations).map(id=>T.textWeight(st7,id));
assert.ok(Math.max(...w)/Math.min(...w)<=2.0001,'weights stay within 2:1');
const list=[{from:'hyun'},{from:'actor'}];const hits={hyun:0,actor:0};
for(let i=0;i<10000;i++)hits[list[T.weightedIndex(list,i/10000,c=>T.textWeight(st7,c.from))].from]++;
assert.ok(hits.hyun>hits.actor&&hits.actor>3000,'higher relation is likelier but the other still appears: '+JSON.stringify(hits));
assert.equal(T.weightedIndex([],0.5,()=>1),-1);

// 8) 청렴 변화
const s8=base();T.addIntegrity(s8,3);assert.equal(s8.integrity,53);T.addIntegrity(s8,-200);assert.equal(s8.integrity,0);


// 10) 판사 성향 5종(v12.6)
assert.deepEqual(TEMPERS.map(t=>t.title),['원칙형','공감형','신중형','신속형','소신형']);
for(const c of TEMPERS){
 const v=T.vectorOf(c),sum=v.reduce((n,x)=>n+x,0);
 assert.ok(v.some(x=>x>0)&&v.some(x=>x<0),c.id+' has gain and cost');
 assert.ok(sum>=0&&sum<=4&&v.every(x=>x>=-6&&x<=8),c.id+' net/range');
 for(const id of Object.keys(c.fx.rel||{}))assert.ok(TOP5.includes(id),c.id+' relation target');
 const k=c.knobs||{};
 assert.ok(Math.abs(k.pressure||0)<=0.06&&Math.abs(k.qpd||0)<=1&&Math.abs(k.vague||0)<=1&&(k.wait==null||(k.wait>=0.6&&k.wait<=1.5))&&(k.visibility==null||(k.visibility>=1&&k.visibility<=1.5)),c.id+' knobs bounded');
 assert.ok(c.title&&c.line&&c.mood&&c.line.length<=70,c.id+' text');
}
for(const a of TEMPERS)for(const b of TEMPERS){if(a===b)continue;const va=T.vectorOf(a),vb=T.vectorOf(b);assert.ok(!(va.every((x,i)=>x>=vb[i])&&va.some((x,i)=>x>vb[i])),a.id+' must not dominate '+b.id)}
const t0=base();assert.equal(T.temperOf(t0),null);assert.equal(T.qpdFor(t0,6),6);assert.equal(T.waitFor(t0,600000),600000);assert.equal(T.vagueFor(t0,2),2);
const before0=T.pressureShift(t0);
T.confirm(t0);assert.equal(T.temperOf(t0),null,'without a shown temper card (old saves) nothing changes');
T.temperOffer(t0);assert.equal(T.temperPick(t0,'nope'),false);assert.equal(T.temperPick(t0,'t-swift'),true);
assert.equal(T.temperOf(t0),null,'picked but not yet applied has no effect');
const pub0=t0.publicity;T.confirm(t0);
assert.equal(T.temperOf(t0).id,'t-swift');assert.equal(t0.publicity,pub0+5,'swift fx applied once');
const snap=JSON.stringify(t0);T.confirm(t0);assert.equal(JSON.stringify(t0),snap,'second confirm is a no-op');
assert.equal(T.temperPick(t0,'t-careful'),false,'cannot change after applying');
assert.equal(T.qpdFor(t0,6),5);assert.equal(T.qpdFor(t0,8),7);assert.equal(T.waitFor(t0,600000),360000);
const as=id=>{const s=base();T.temperOffer(s);T.temperPick(s,id);T.confirm(s);return s};
assert.equal(T.qpdFor(as('t-careful'),6),7);assert.equal(T.waitFor(as('t-careful'),600000),900000);
assert.equal(T.vagueFor(as('t-principle'),1),2);assert.equal(T.vagueFor(as('t-empathy'),1),0);
assert.equal(T.vagueFor(as('t-empathy'),99),99,'a witness who never opens up stays that way');
assert.equal(T.vagueFor(as('t-empathy'),0),0,'no negative answers');
assert.ok(T.pressureShift(as('t-principle'))<before0&&T.pressureShift(as('t-empathy'))>before0,'pressure tilts');
for(const c of TEMPERS){const s=as(c.id);assert.ok(Math.abs(T.pressureShift(s))<=0.15+1e-9,c.id+' shift in range');const p=T.adjust(s,0.22);assert.ok(p>=0.03&&p<=0.85)}
assert.equal(T.knob(as('t-conviction'),'visibility',1),1.4);assert.equal(T.knob(as('t-principle'),'visibility',1),1);assert.equal(T.knob(base(),'visibility',1),1,'no temperament, no change');
assert.equal(T.qpdFor(as('t-swift'),3),3,'questions per day never drop below 3');
const html=T.cardsHtml(base());assert.equal((html.match(/data-action="temperPick"/g)||[]).length,5);
assert.ok(!T.temperHtml(as('t-swift')),'no picker after applying');
const CB=require('../career_balance.js');
{const mk=id=>{const s=base();if(id){T.temperOffer(s);T.temperPick(s,id);T.confirm(s)}s.publicity=0;return s};
 global.window={VerdictTraits:T};
 const a=mk(null),b=mk('t-conviction'),c2=mk('t-principle');
 CB.award(a,'k1',85,4,2026);CB.award(b,'k1',85,4,2026);CB.award(c2,'k1',85,4,2026);
 assert.ok(b.publicity>a.publicity*1.3&&b.publicity<a.publicity*1.5,'conviction: a verdict is noticed more ('+a.publicity+' -> '+b.publicity+')');
 assert.equal(c2.publicity,a.publicity,'other temperaments unchanged');
 delete global.window}
console.log('traits.test OK — '+TEMPERS.length+' temperaments');
