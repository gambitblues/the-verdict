/* v16.1 money one does not have: the bank first, then the other one, and it is written down. Run: node tests/credit.test.cjs */
const A=require('node:assert/strict'),C=require('../credit.js');
A.equal(C.limit(440,400),0);A.ok(C.limit(720,400)>800&&C.limit(720,400)<1500);A.ok(C.limit(900,400)>C.limit(720,400));
A.deepEqual(C.split(100,1000,0),{od:100,sh:0,ok:true});A.deepEqual(C.split(1500,1000,0),{od:1000,sh:500,ok:true});A.equal(C.split(9000,1000,0).ok,false);A.equal(C.split(10,0,C.SHARK).ok,false);
A.ok(C.drop({od:10,sh:10})>C.drop({od:10,sh:0}));A.ok(!C.opens('l1',599)&&C.opens('l1',600)&&!C.opens('l2',399)&&C.opens('l3',200));
let v=C.START;for(let i=0;i<60;i++)v=C.month(v,{debt:0,limit:1000});A.equal(v,1000);for(let i=0;i<24;i++)v=C.month(v,{debt:500,limit:1000,shark:900});A.ok(v<700&&v>=200);let w=v;for(let i=0;i<36;i++)w=C.month(w,{debt:0,limit:1000});A.ok(w>v+150,'and it can be mended');
console.log('credit tests passed');
