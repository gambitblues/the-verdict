/* v20 S11 〈막차에 남은 11분〉: the rules of the first hand-written case for three chairs (docs/v20/DEV_SPEC.md 부록 B.1, T21) */
const A=require('node:assert/strict'),D=require('../longcase_s11.js');
const FIX={fixture:'S11.v1',truth:{driverEnvelope:'personal',revenueTakenBy:'geonho',cameraOffsetMin:11,events:[{id:'driver_exit',actual:1377,camera:1388},{id:'bus_depart',actual:1380,camera:1391},{id:'seal_cash',actual:1384,camera:1395},{id:'rear_exit',actual:1386,camera:1397}]},
 paths:[{id:'J-narrow',role:'judge',available:['E1','E2','E3','E5'],sameSegment:true,clockProof:true},{id:'P-gap',role:'pros',available:['E1','E3','E4'],sameSegment:false,clockProof:false},{id:'L-private',role:'law',available:['E1','E2','E3','E5'],sameSegment:true,clockProof:true},{id:'L-note',role:'law',available:['E1','E3','E6'],sameSegment:false,clockProof:false},{id:'J-break',role:'judge',available:['E1','E2','E3','E5'],sameSegment:false,clockProof:false},{id:'P-full',role:'pros',available:['E1','E2','E3','E5'],sameSegment:true,clockProof:true}]};
/* how each path of the fixture is played: card answers, then the two lines and whether the clip was checked */
const PLAY={'J-narrow':[[0,0,0],['b','d'],1,0],'J-break':[[0,0,0],['b','d'],0,0],'P-gap':[[0,['door','own'],0],null,0,1],'P-full':[[1,['vid','own'],1],['b','d'],1,1],'L-private':[[0,1,0],['b','d'],1,2],'L-note':[[0,0,1],null,0,1]};
const yes=(()=>{for(let i=1;i<99;i++)if(D.consent(i))return i})(),no=(()=>{for(let i=1;i<999;i++)if(!D.consent(i))return i})();
function play(role,picks,pair,seg,last,seed=yes){const s={ev:[...D.start],fl:{},pick:{}},C=D.CARDS[role];let puzzle=0;
 picks.forEach((i,k)=>{const r=D.apply(s,role,C[k].id,i,seed);A.ok(r,`${role} ${C[k].id} ${i}`);A.ok(r.text.trim().length>10,`${C[k].id} says something`);if(r.puzzle)puzzle=1});
 if(pair){A.ok(puzzle,'the table is only laid when both papers are there');A.ok(D.pairOk(...pair));s.fl.pair=1;if(seg)s.fl.seg=1}
 A.ok(D.open(s,role,C[3].id,last),`${role} last ${last}`);Object.assign(s.fl,C[3].o[last][2]);return s}
/* B.1 the truth of the fixture is the truth of the game */
A.deepEqual(D.TRUTH,FIX.truth);
for(const e of FIX.truth.events)A.equal(e.camera-e.actual,11);
A.equal(D.offset('b','d'),11);A.equal(D.offset('c','e'),11);A.equal(D.hm(1388-11),'22:57');A.equal(1384-(1388-11),7,'he left seven minutes before the envelope was sealed');
A.ok(!D.pairOk('a','d')&&!D.pairOk('a','e')&&!D.pairOk('b','c')&&!D.pairOk('b','b'));
for(const p of FIX.paths){const [picks,pair,seg,last]=PLAY[p.id],s=play(p.role,picks,pair,seg,last);
 A.deepEqual([...s.ev].sort(),[...p.available].sort(),p.id+' holds what the fixture says');A.equal(D.clockProof(s),p.clockProof,p.id+' proof');A.equal(!!s.fl.seg,p.sameSegment,p.id+' segment');A.equal(D.canNameCulprit(s),false)}
/* E6 is no proof of the clock; E4 names nobody */
{const s=play('law',[0,0,1],null,0,1);A.ok(s.ev.includes('E6'));A.equal(D.clockProof(s),false);const x=D.ending(s,'law');A.equal(x.k,'part');A.equal(x.leak,false);A.equal(x.free,true)}
/* every end can be reached, and from every chair the driver can go free without the daughter being named */
const ends={judge:new Set,pros:new Set,law:new Set};
for(const role of ['judge','pros','law']){const C=D.CARDS[role];
 const opts=c=>c.team?c.team[0].flatMap(a=>c.team[1].map(b=>[a[0],b[0]])):c.o.map((_,i)=>i);
 for(const a of opts(C[0]))for(const b of opts(C[1]))for(const c of opts(C[2]))for(const seed of [yes,no])for(const pz of [0,1,2]){
  const s={ev:[...D.start],fl:{},pick:{}};let puzzle=0,dead=0;[a,b,c].forEach((i,k)=>{if(!D.open(s,role,C[k].id,i)){dead=1;return}const r=D.apply(s,role,C[k].id,i,seed);if(r.puzzle)puzzle=1});if(dead)continue;
  if(puzzle&&pz){s.fl.pair=1;if(pz===2)s.fl.seg=1}
  A.ok(!s.ev.includes('E6')||D.consent(seed),'no memo without her leave');A.ok(!(s.fl.lost&&s.ev.includes('E5')),'a wiped film is not seen');
  let n=0;C[3].o.forEach((o,i)=>{if(!D.open(s,role,C[3].id,i))return;n++;const t={ev:[...s.ev],fl:{...s.fl,...o[2]},pick:{}},x=D.ending(t,role);ends[role].add(x.k);
   A.equal(x.proof,D.clockProof(t));if(x.k==='clear')A.ok(x.proof&&x.free);if(x.proof&&x.free&&!x.leak&&x.k!=='wide')A.equal(x.k,'clear');
   A.ok(D.END.known(x.proof).length>20);const now=D.END.now[x.k];A.ok(typeof now==='string'||now[role],`${role} ${x.k} has words`);A.ok(Array.isArray(D.END.missed(t,x)));if(x.k!=='clear')A.ok(D.END.missed(t,x).length>=1,`${role} ${x.k} says what was missed ${JSON.stringify(t.fl)}`);
   if(!x.proof)A.ok(!/11분 빨랐/.test(D.END.known(x.proof)),'what was not found is not told')});A.ok(n>=2,'there is always more than one way to end')}}
A.deepEqual([...ends.judge].sort(),['clear','part','wide','wrong']);A.deepEqual([...ends.pros].sort(),['clear','part','wide','wrong']);A.deepEqual([...ends.law].sort(),['clear','leak','part','wrong']);
/* T21 the film is gone and she said no: no proof of the clock, and still a way to judge */
{const s={ev:[...D.start],fl:{},pick:{}};D.apply(s,'pros','P1',0,no);D.apply(s,'pros','P2',['door','drv'],no);const r=D.apply(s,'pros','P3',2,no);A.match(r.text,/동의하지 않았습니다/);A.ok(!s.ev.includes('E6')&&!s.ev.includes('E5'));Object.assign(s.fl,{end:'hold'});const x=D.ending(s,'pros');A.equal(x.k,'part');A.equal(x.rec,false);A.equal(x.proof,false)}
/* afterwards: only what the life can bear */
{const base={out:{k:'clear',rec:true},fu:{}};A.ok(D.AFTER.hat.if(base));A.ok(!D.AFTER.sorry.if(base));A.ok(D.AFTER.sum.if(base));A.ok(!D.AFTER.robot.if(base),'nothing is adopted that was never reviewed');
 A.ok(!D.AFTER.robot.if({...base,fu:{rev:1}})&&D.AFTER.other.if({...base,fu:{rev:1}}),'T22 reviewed but not taken up: somebody else\'s form');A.ok(D.AFTER.robot.if({...base,fu:{rev:1,adopt:1}}));
 A.ok(!D.AFTER.sum.if({out:{k:'part',rec:false},fu:{}}),'no record, no summary to mend');A.ok(D.AFTER.fall.if({out:{k:'wrong'},fu:{}}));
 A.equal(D.keepsake({fu:{}}),null);A.match(D.keepsake({fu:{tk:1}})[0],/막차표/);A.match(D.keepsake({fu:{letter:1}})[0],/편지/);A.match(D.keepsake({fu:{adopt:1,tk:1}})[0],/양식/)}
/* the words: a question after ‖, a kind after ‖, no name of the daughter's whereabouts anywhere */
const all=JSON.stringify([D.CARDS,D.AFTER,D.END.now,D.EV,D.INTRO,D.OPEN]);A.ok(!/주소는 [가-힣]+(동|로|길) /.test(all));A.ok(!/아내|남편|오빠|누나|언니|며느리|사위/.test(all));A.ok(!/확률|%/.test(all));
for(const k of Object.keys(D.AFTER)){const a=D.AFTER[k];A.match(a.t,/‖.+\?$/,k);A.equal(a.o.length,3,k);for(const o of a.o)A.match(o[0],/‖(goal|ask|hide|care|rule|check|bold|gain|ease|frank)$/,k)}
for(const role of ['judge','pros','law'])for(const c of D.CARDS[role]){A.match(c.ask,/\?$/);for(const o of c.o||[])if(o[0])A.match(o[0],/‖(goal|ask|hide|care|rule|check|bold|gain|ease|frank)$/,c.id);A.ok((c.o||c.team[0]).length>=2&&(c.o||[]).length<=4)}
console.log('longcase tests passed · ends',Object.entries(ends).map(([k,v])=>k+':'+v.size).join(' '));
