/* v15.14 the ticket has the real chances. Run: node tests/lotto.test.cjs */
const A=require('node:assert/strict'),L=require('../lotto.js');A.equal(L.ALL,8145060);A.deepEqual([1,2,3,4,5].map(r=>Math.round(L.odds(r))),[8145060,1357510,35724,733,45],'as the lottery itself says');
/* the drum: every ball as likely as every other, seven different ones */
let s=7;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};{const n=Array(46).fill(0),N=90000;for(let i=0;i<N;i++){const w=L.draw(Math.random);A.equal(new Set([...w.b,w.x]).size,7);for(const b of w.b)n[b]++}for(let k=1;k<46;k++)A.ok(Math.abs(n[k]/(N*6/45)-1)<.06,k+' '+n[k])}
{const N=900000,c=[0,0,0,0,0,0];for(let i=0;i<N;i++)c[L.rank([4,9,17,23,31,42],L.draw(Math.random))]++;A.ok(Math.abs(c[5]/N*L.odds(5)-1)<.04,'5th');A.ok(Math.abs(c[4]/N*L.odds(4)-1)<.15,'4th');A.ok(c[1]+c[2]<=6)}
const w={b:[1,2,3,4,5,6],x:7};A.equal(L.rank([1,2,3,4,5,6],w),1);A.equal(L.rank([1,2,3,4,5,7],w),2);A.equal(L.rank([1,2,3,4,5,8],w),3);A.equal(L.rank([1,2,3,4,7,8],w),4);A.equal(L.rank([1,2,3,7,8,9],w),5);A.equal(L.rank([1,2,7,8,9,10],w),0);
A.equal(L.prize(5),5);A.equal(L.prize(4),50);A.equal(L.tax(50,2015),0);A.equal(L.tax(1500,2015),330);A.equal(L.tax(1500,2024),0);A.equal(L.tax(1000000,2024),66000+231000,'10억: 6,600만 + 2억 3,100만');
/* it is a losing game */
const ev=[1,2,3,4,5].reduce((a,r)=>a+L.prize(r)/L.odds(r),0);A.ok(ev>.4&&ev<.6,'half of it comes back: '+ev);
A.equal(L.round(2002,12,7),1);A.equal(L.round(2022,1,29),1000,'the thousandth draw');A.deepEqual(L.saturdays(2012,3),[3,10,17,24,31]);console.log('lotto tests passed · back per 1,000 won: '+Math.round(ev*1000)+'원');
