/* v16.1 the drawings of money add up. Run: node tests/polish.test.cjs */
const A=require('node:assert/strict'),V=require('../viz.js'),say=n=>String(n);
A.equal(V.spark([1,2]),'');A.match(V.spark([5,3,9]),/늘었어요/);A.match(V.spark([5,3,1]),/dn/);A.ok(!/NaN|undefined/.test(V.spark([4,4,4])));
A.equal(V.stack([['집',10,'#000'],['돈',0,'#111']],say),'','one thing needs no chart');{const h=V.stack([['a',50,'#1'],['b',20,'#2'],['c',10,'#3'],['d',9,'#4'],['e',6,'#5'],['f',5,'#6']],say);A.match(h,/그 밖<b>11</);A.equal((h.match(/<li>/g)||[]).length,5)}
{const h=V.fall([['들어온 돈',300],['집',-100],['밥',-250]],say);A.match(h,/남은 돈[\s\S]*−50/);A.match(h,/neg/);for(const [,l,w] of h.matchAll(/left:([\d.]+)%;width:([\d.]+)%/g))A.ok(+l>=0&&+l+ +w<=100.9,l+' '+w)}A.equal(V.fall([['들어온 돈',300]],say),'');
A.equal(V.grow(10,0,1),120);A.ok(V.grow(30,.03,10)>3600&&V.grow(30,.03,10)<4300);console.log('polish tests passed');
