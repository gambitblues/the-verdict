/* v16.12 the bill of a term: the school decides, the house decides, and nothing is forgiven. Run: node tests/tuition.test.cjs */
const A=require('assert/strict'),U=require('../tuition.js'),H=require('../home_debt.js'),RN=require('../real_names.js');
for(const n of U.CHEAP)A.ok(RN.UNI.some(u=>u[0]===n),n);
for(const u of RN.UNI)if(/등록금이 싸/.test(u[2]))A.ok(U.isCheap(u[0]),u[0]+' says it is cheap');
A.ok(U.feeOf('부산대',2005)<U.feeOf('고려대',2005)*.65);A.ok(U.feeOf('고려대',2008)>U.feeOf('고려대',2005));A.equal(U.feeOf('고려대',2010),U.feeOf('고려대',2015));A.ok(U.feeOf('고려대',2010,true)>U.feeOf('고려대',2010)*1.8);
A.equal(U.cut(330,1),0);A.ok(U.cut(330,.5)<=170);A.ok(U.cut(850,0,true,0)<=430);
/* four years: what each house can carry without a loan */
const rows=[];for(const name of ['부산대','고려대'])for(const home of [0,1,2]){let debt=0,loan=0;for(let t=0;t<8;t++){const n=U.feeOf(name,2005+Math.floor(t/2)),b=U.borrow(n,home);if(b<=H.room(debt,home))debt+=b;else loan+=n}rows.push([name,home,debt,loan,U.monthly(loan)])}
A.ok(rows[3][3]>0,'a poor house cannot carry a private university');A.equal(rows[2][2],0);A.equal(rows[5][2],0,'a rich house borrows nothing');A.ok(rows[3][3]>rows[0][3]);A.ok(rows.every(r=>r[4]<=40));
A.ok(U.monthly(2640)*108>2640&&U.monthly(2640)*108<2640*1.5);
console.log('tuition tests passed · '+rows.map(([n,h,d,l,m])=>`${n} ${['어려움','보통','넉넉'][h]}: 집 빚 ${d} 대출 ${l} 달 ${m}`).join(' / '));
