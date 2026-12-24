/* v14.2 season rules. Run: node tests/season.test.cjs */
const a=require('node:assert/strict'),S=require('../season.js'),R=require('../career_run.js');
a.equal(S.name(0),'2027년 상반기');a.equal(S.name(3),'2028년 하반기');a.equal(S.at(0),0);a.equal(S.at(S.startDay(5)),5);a.equal(S.at(S.startDay(5)-1),4);
for(let s=0;s<=4;s++)for(let f=0;s+f<=4;f++)a.ok(S.headline({S:s,F:f,B:4-s-f}).length>4);
// a fork never repeats within four half-years, both ways differ, and every effect is one the game knows
let last=[];for(let k=0;k<80;k++){const f=S.pickFork(k,last);a.ok(f&&!last.includes(f.id));last=[...last,f.id].slice(-4)}
for(const f of S.FORKS){a.equal(f.a.length,2);a.notDeepEqual(f.a[0][2],f.a[1][2]);for(const [l,e,fx] of f.a){a.ok(l&&e);for(const k of Object.keys(fx))a.ok(['ask','ear','paper','steady','rate','big','risk'].includes(k));
 a.equal(!!fx.risk,/깎여요/.test(e),f.id+': a risk is said beforehand');a.equal((fx.ask||0)>0,/한 번 더/.test(e),f.id);a.equal((fx.ask||0)<0,/한 번 덜/.test(e),f.id);a.equal((fx.rate||1)<1,/천천히/.test(e),f.id)}}
// the talk: three different lines, never a sign of the truth, never against a victim
for(const [k,L] of Object.entries(S.TALK)){a.equal(new Set(L).size,L.length);for(const x of L)a.ok(!/오판|진실은|꽃뱀|피해자가 잘못/.test(x),x)}
for(const side of [1,.5,-1])for(const crim of [true,false])for(const type of ['prison','suspend','life','none']){const L=S.talk({crim,side,type},i=>(i*37%100)/100);a.equal(new Set(L).size,3)}
a.equal(S.pool({crim:true,side:1,type:'suspend'}),'light');a.equal(S.pool({crim:true,side:-1}),'no');
// a big case: more to win, something to lose
const x=(g,o)=>{const r={...R.fresh(),step:9,xp:100};R.advance(r,g,o);return r.xp};a.ok(x('A',{special:true,risk:true})>x('A'));a.ok(x('F',{risk:true})<100&&x('F')>100);const z=R.fresh();R.advance(z,'F',{risk:true});a.equal(z.xp,0);
console.log('season tests passed');
