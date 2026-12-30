/* v16.16 a card for every office, rung and place. Run: node tests/card.test.cjs */
const A=require('assert/strict'),C=require('../card.js'),D=require('../destiny.js');
const seen=new Set();let n=0;for(const [job,L] of [['judge',D.BENCH],...Object.entries(D.OUT)])for(let r=0;r<L.length;r++)for(const a of Object.keys(C.COURT))for(const m of [0,174,175,400]){const f=C.face([m,job,r,job==='law'?1:null,a,'형사'],'김한결','법무법인 광장');for(const k of ['org','title','look'])A.ok(f[k]&&!/undefined|null/.test(f[k]),job+r+k);A.ok(f.org.length<=16&&f.title.length<=10,f.org+f.title);if(job==='pros')A.match(f.org,/검찰청$/);seen.add(f.look+f.org+f.title);n++}
A.equal(new Set(Object.values(C.LOOK).map(x=>x[0])).size,9,'nine papers');A.ok(seen.size>70,'kinds '+seen.size);
A.ok(C.same([0,'judge',0,null,'seoul','형사'],[9,'judge',0,null,'seoul','형사']));for(const x of [[9,'judge',1,null,'seoul','형사'],[9,'judge',0,null,'jeju','형사'],[9,'pros',0,null,'seoul','형사']])A.ok(!C.same([0,'judge',0,null,'seoul','형사'],x));
A.equal(new Set(C.TO.map(x=>x[1].split('‖')[1])).size,4);for(const [,l,t,fx,later] of C.TO){A.match(l,/^.{2,22}‖(goal|ask|hide|care|rule|check|bold|gain|ease|frank)$/);A.ok(Object.keys(fx).length===1);for(const x of [t,later])A.ok(!/아내|남편|오빠|누나|언니|확률|—|undefined/.test(x),x)}
console.log(`card tests passed · ${n} cards, ${seen.size} different`);
