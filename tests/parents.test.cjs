/* v16.4 my parents: what may happen to them, how long they live, and that a shop is a present and not a way to money. Run: node tests/parents.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),P=require('../parents.js'),M=require('../month.js'),RN=require('../real_names.js');const say=[];
const ok=t=>{A.ok(t&&!/undefined|NaN|아내|남편|며느리|사위|장모|에 대한|를 통해|—/.test(t),t);say.push(t)},fx=o=>{for(const k in o)A.ok(k==='stress'||M.STAT[k],k)};
A.equal(new Set(P.SC.map(s=>s[0])).size,P.SC.length);for(const s of P.SC){A.ok(['dad','mom','both'].includes(s[1])&&(s[2]==='pre'?s[3]<8:s[2]<s[3]),s[0]);A.match(s[5],/‖/);A.equal(s.slice(6).length,3);A.ok(s.slice(6).some(o=>o[1]===0),s[0]+': one answer costs nothing');ok(s[4]);ok(s[5]);for(const o of s.slice(6)){ok(o[3]);fx(o[2]);if(o[4])A.ok(Object.keys(o[4]).every(k=>['hp','dad','mom','ok','home'].includes(k)))}}
for(const o of P.BYE.slice(2)){fx(o[1]);ok(o[2]);A.match(o[2],/돌아가셨습니다/)}for(const L of [...Object.values(P.SAID),P.MOOD.good])for(const t of L)ok(t);A.equal(new Set(say).size,say.length,'nothing said twice');
/* a shop gives back less than it cost in ten years, on the average and even when it lives */
for(const L of Object.values(P.SHOP))for(const s of L){A.ok(s[3]*120<s[1]&&s[2]>=40&&s[2]<=90,s[0]);ok(s[5]);ok(s[6])}
for(const [k,L] of Object.entries(P.SHOP))L.forEach((s,i)=>{let n=0;for(let x=0;x<3000;x++)n+=P.shopLives(x,k,i);A.ok(Math.abs(n/30-s[2])<4,s[0]+' '+n/30)});
/* dad: how long, left alone and looked after */
const live=(care,home)=>{let hp=70;for(let r=0;r<600;r++){hp=Math.max(0,hp-P.wear(home,P.dadAge(r)));if(care&&r%12===0)hp=Math.min(100,hp+7);if(care&&r%6===0)hp=Math.min(100,hp+4);if(P.dadGoes(r,hp))return P.dadAge(r)}return 99};
const a=live(0,0),b=live(1,1),c=live(1,3);console.log(`  dad lives to ${a.toFixed(0)} alone · ${b.toFixed(0)} looked after · ${c.toFixed(0)} with me`);A.ok(a>=74&&a<79&&b>a+4&&c>=b&&c<=90);
const seen=[];for(let r=0;r<480;r+=12){const L=P.dueOf(r,seen,{mom:true,dad:true});if(L.length)seen.push(L[0][0])}A.equal(seen.length,P.SC.filter(s=>s[2]!=='pre').length,'a life is long enough for all of it');A.ok(P.dueOf(100,[],{mom:true,dad:false}).every(s=>s[1]==='mom'));
console.log(`parents tests passed · ${P.SC.length} scenes`);
