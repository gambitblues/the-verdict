'use strict';
const assert=require('node:assert/strict');
const DATA=require('../start_cards.js');
const T=require('../traits.js');
const {CARDS,GROUPS}=DATA;
const TOP5=['hyun','senior','jiyu','soo','jun'];
const base=()=>({professional:50,publicity:12,integrity:50,relations:{hyun:66,senior:48,jiyu:39,seon:32,soo:39,jun:35,reporter:25,tenant:20,owner:18,builder:20,actor:10,singer:10,ceo:10}});

// 1) 카드 규칙: 장점·단점, 순합 0~+4, 항목별 −6~+8, 이미 가까운 사람만
assert.ok(CARDS.length>=9,'at least nine cards');
assert.equal(new Set(CARDS.map(c=>c.id)).size,CARDS.length,'ids are unique');
for(const g of GROUPS)assert.ok(CARDS.filter(c=>c.group===g[0]).length>=3,'three or more cards per group: '+g[0]);
for(const c of CARDS){
 const v=T.vectorOf(c),sum=v.reduce((n,x)=>n+x,0);
 assert.ok(v.some(x=>x>0),c.id+' has a gain');
 assert.ok(v.some(x=>x<0),c.id+' has a cost');
 assert.ok(sum>=0&&sum<=4,c.id+' net '+sum+' must be 0..4');
 assert.ok(v.every(x=>x>=-6&&x<=8),c.id+' per-item range');
 for(const id of Object.keys(c.fx.rel||{}))assert.ok(TOP5.includes(id),c.id+' relation target '+id+' must already be among the closest five');
 assert.ok(c.title&&c.line&&c.title.length<=24&&c.line.length<=60,c.id+' text length');
 // 거절될 자극적 표현이 없다
 assert.ok(!/살인|피|죽|시체|강간/.test(c.title+c.line),c.id+' stays non-graphic');
}
// 2) 지배 금지: 어떤 카드도 다른 카드를 모든 항목에서 같거나 낫고 하나라도 더 낫게 앞서지 않는다
for(const a of CARDS)for(const b of CARDS){
 if(a===b)continue;const va=T.vectorOf(a),vb=T.vectorOf(b);
 const dominates=va.every((x,i)=>x>=vb[i])&&va.some((x,i)=>x>vb[i]);
 assert.ok(!dominates,a.id+' must not dominate '+b.id);
}

// 3) 뽑기: 갈래마다 1장, 같은 상태에서는 다시 뽑아도 같은 3장, 같은 시드는 같은 결과
const s1=base();const o1=T.offer(s1,'seed-A');
assert.equal(o1.offered.length,3);
assert.deepEqual(o1.offered.map(id=>T.byId(id).group),GROUPS.map(g=>g[0]),'one per group in order');
const again=T.offer(s1,'seed-B');
assert.equal(again,o1,'offer is stable across redraws');
assert.deepEqual(T.offer(base(),'seed-A').offered,o1.offered,'same seed, same cards');
const seen=new Set();for(let i=0;i<60;i++)T.offer(base(),'x'+i).offered.forEach(id=>seen.add(id));
assert.equal(seen.size,CARDS.length,'every card can be offered');

// 4) 선택·적용: 한 번만, 선택은 제공된 카드만, 적용 뒤에는 바꿀 수 없다
assert.equal(T.pick(s1,'not-offered'),false);
const choice=o1.offered[1];assert.equal(T.pick(s1,choice),true);
const before=JSON.stringify(s1);
const applied=T.confirm(s1);assert.equal(applied.id,choice);
assert.equal(s1.startCard.applied,true);
const after=JSON.stringify(s1);assert.notEqual(before,after);
assert.equal(T.confirm(s1),null,'second confirm does nothing');
assert.equal(JSON.stringify(s1),after,'state unchanged by repeated confirm (reload safe)');
assert.equal(T.pick(s1,o1.offered[0]),false,'cannot change after applying');
// 효과가 실제로 시작값에 반영된다
const s2=base();T.offer(s2,'q');s2.startCard.offered=['o-top','m-duty','p-seoul'];s2.startCard.picked='o-top';T.confirm(s2);
assert.equal(s2.professional,56);assert.equal(s2.relations.hyun,62);assert.equal(s2.integrity,50);
const s3=base();T.offer(s3,'q');s3.startCard.offered=['m-duty'];s3.startCard.picked='m-duty';T.confirm(s3);
assert.equal(s3.integrity,56);assert.equal(s3.publicity,8);
const s5=base();s5.relSeen={hyun:66};T.offer(s5,'q');s5.startCard.offered=['o-top'];s5.startCard.picked='o-top';T.confirm(s5);
assert.equal(s5.relSeen.hyun,s5.relations.hyun,'card start change is not reported as news');
// 선택하지 않고 시작해도 첫 카드가 적용된다(입력 절차를 늘리지 않는다)
const s4=base();const o4=T.offer(s4,'n');assert.equal(T.confirm(s4).id,o4.offered[0]);
// 옛 저장: 카드가 없으면 아무 효과도 없고, 청렴은 기본값으로 보정된다
const old={professional:61,publicity:30,relations:{hyun:70}};
assert.equal(T.confirm(old),null);assert.equal(old.professional,61);
T.ensure(old);assert.equal(old.integrity,50);assert.equal(T.integrity({}),50);
// 값 범위 보호
const hi={professional:99,publicity:99,integrity:99,relations:{hyun:99}};T.offer(hi,'z');hi.startCard.offered=['m-story'];hi.startCard.picked='m-story';T.confirm(hi);
assert.ok(hi.publicity<=100&&hi.professional>=0);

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
// 모든 카드를 골라도 시작 청탁 확률은 7%~37% 안에 있다
for(const c of CARDS){const st=base();T.offer(st,'t');st.startCard.offered=[c.id];st.startCard.picked=c.id;T.confirm(st);const p=T.adjust(st,0.22);assert.ok(p>=0.07&&p<=0.37,c.id+' start pressure '+p)}

// 7) 문자 발신자 가중: 최대 2:1, 한 사람이 독점하지 않는다
const st7=base();const w=Object.keys(st7.relations).map(id=>T.textWeight(st7,id));
assert.ok(Math.max(...w)/Math.min(...w)<=2.0001,'weights stay within 2:1');
const list=[{from:'hyun'},{from:'actor'}];const hits={hyun:0,actor:0};
for(let i=0;i<10000;i++)hits[list[T.weightedIndex(list,i/10000,c=>T.textWeight(st7,c.from))].from]++;
assert.ok(hits.hyun>hits.actor&&hits.actor>3000,'higher relation is likelier but the other still appears: '+JSON.stringify(hits));
assert.equal(T.weightedIndex([],0.5,()=>1),-1);

// 8) 청렴 변화
const s8=base();T.addIntegrity(s8,3);assert.equal(s8.integrity,53);T.addIntegrity(s8,-200);assert.equal(s8.integrity,0);

// 9) 심사 반영: 문자열·null 저장값, 깨진 카드 기록
assert.equal(T.integrity({integrity:'50'}),50);assert.equal(T.integrity({integrity:null}),50);assert.equal(T.integrity({integrity:''}),50);assert.equal(T.integrity({integrity:'abc'}),50);assert.equal(T.integrity({integrity:'73'}),73);
const sx={integrity:'50'};T.addIntegrity(sx,3);assert.equal(sx.integrity,53,'string value is coerced before adding');
const broken={professional:50,publicity:12,relations:{hyun:66},startCard:{offered:['nope'],picked:'nope',applied:false}};
assert.equal(T.confirm(broken),null);assert.equal(broken.startCard.applied,false,'a broken record is not marked applied');
const wrongPick=base();T.offer(wrongPick,'w');const off=wrongPick.startCard.offered.slice();wrongPick.startCard.picked='o-family-not-offered';
assert.equal(T.confirm(wrongPick).id,off[0],'a pick that was not offered falls back to the first offered card');
// 10) 판사 성향 5종(v12.6)
const {TEMPERS}=DATA;
assert.deepEqual(TEMPERS.map(t=>t.title),['원칙형','공감형','신중형','신속형','소신형']);
for(const c of TEMPERS){
 const v=T.vectorOf(c),sum=v.reduce((n,x)=>n+x,0);
 assert.ok(v.some(x=>x>0)&&v.some(x=>x<0),c.id+' has gain and cost');
 assert.ok(sum>=0&&sum<=4&&v.every(x=>x>=-6&&x<=8),c.id+' net/range');
 for(const id of Object.keys(c.fx.rel||{}))assert.ok(TOP5.includes(id),c.id+' relation target');
 const k=c.knobs||{};
 assert.ok(Math.abs(k.pressure||0)<=0.06&&Math.abs(k.qpd||0)<=1&&Math.abs(k.vague||0)<=1&&(k.wait==null||(k.wait>=0.6&&k.wait<=1.5)),c.id+' knobs bounded');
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
assert.equal(T.qpdFor(as('t-swift'),3),3,'questions per day never drop below 3');
const html=T.cardsHtml(base());assert.equal((html.match(/data-action="temperPick"/g)||[]).length,5);
assert.ok(!T.temperHtml(as('t-swift')),'no picker after applying');
console.log('traits.test OK — '+CARDS.length+' cards, '+(CARDS.length*(CARDS.length-1))+' pairs checked');
