/* v20 the first day of March 2004 (docs/v20/DEV_SPEC.md §02): six scenes at most, the sketch shown before the question, the friend's word */
const A=require('node:assert/strict'),F=require('../firstday.js'),N=require('../nature.js');
A.equal(F.DAY.length,6);
for(const [k,s] of F.DAY.entries()){const o=s.slice(3);A.ok(o.length>=2&&o.length<=4,s[0]);const kinds=o.map(x=>N.kindOf(x[0]));A.ok(kinds.every(Boolean)&&new Set(kinds).size===kinds.length,s[0]+' kinds');
 for(const x of o){A.ok(N.plain(x[0]).length<=27,x[0]);A.ok(x[1].length>15,x[0]);A.ok(x[3],'every answer leaves a mark')}if(s[2])A.match(s[2],/‖.+\?$/,s[0])}
/* the question of the court: what decides it stands in the sketch above the answers */
{const t=F.TEXT.court(['tell','hush']);A.match(t,/‖그림과 맞지 않는 말은 무엇일까요\?$/);A.ok(F.SKETCH.some(r=>/오른쪽/.test(r[1]))&&F.SKETCH.some(r=>/마주/.test(r[1])),'the side of the sign and the way the witness came are both shown');A.match(F.DAY[2][3][0],/오른쪽/);A.equal(F.DAY[2][3][3],'sign')}
/* the note is only for whoever saw it; nobody is found innocent in four minutes */
A.deepEqual(F.order(['quiet','hush','sign']),[0,1,2,3,4,5]);A.deepEqual(F.order(['quiet','hush','light']),[0,1,2,4,5]);
for(const o of F.DAY[3].slice(3))A.match(o[1],/벌금을 받았습니다/);A.ok(!/무죄/.test(JSON.stringify(F.DAY)));
/* every text that depends on the morning can be said for every morning */
for(const a of ['quiet','come','tell'])for(const b of ['fix','hush','self'])for(const c of ['sign','light','hour'])for(const f of [F.TEXT.court,F.TEXT.steps,F.TEXT.home]){const t=f([a,b,c]);A.match(t,/‖.+\?$/);A.ok(!/undefined/.test(t))}
A.match(F.TEXT.home(['quiet','self','sign']),/학교에 얘기했다며/);A.match(F.TEXT.home(['quiet','hush','sign']),/아무도 모른다며/);A.ok(!/학교/.test(F.TEXT.home(['come','self','sign'])),'no word was given, none is weighed');
/* the friend: mostly keeps the word, sometimes not; whoever spoke for themselves has nothing to be broken */
{let n={fix:0,hush:0};for(let s=1;s<=2000;s++){A.equal(F.kept(s,'self'),true);for(const k of ['fix','hush'])if(F.kept(s,k))n[k]++}
 A.ok(n.hush>1150&&n.hush<1500,'hush kept '+n.hush);A.ok(n.fix>1500&&n.fix<1780,'fix kept '+n.fix);A.equal(F.kept(7,'hush'),F.kept(7,'hush'))}
for(const k of ['fix','hush'])for(const ok of [0,1]){A.match(F.BACK[k][ok][1],/‖.+\?$/);A.match(F.BACK[k][ok][1],/구다은/)}A.ok(F.BACK.self[1]&&!F.BACK.self[0]);
for(const ok of [0,1]){A.equal(F.REPLY[ok].length,3);const K=F.REPLY[ok].map(o=>N.kindOf(o[0]));A.equal(new Set(K).size,3)}
/* no word that fixes who somebody is; our house's words only as 분식집·떡볶이·택시 */
const all=JSON.stringify([F.DAY,F.BACK,F.REPLY,F.ECHO])+['quiet','come','tell'].map(a=>F.TEXT.court([a])+F.TEXT.steps([a,'x','sign'])+F.TEXT.home([a,'hush'])).join('');
A.ok(!/아내|남편|오빠|누나|언니|형이|며느리|사위|그녀/.test(all));A.ok(!/확률|%/.test(all));A.ok(!/국자|어묵|조수석|운전석/.test(all),'things only one house has');
console.log('firstday tests passed');
