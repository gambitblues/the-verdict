/* v16 the whispered stock: fair at the door, a losing game for whoever waits, a few times in a life. Run: node tests/pump.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),P=require('../pump.js'),D=require('../destiny.js');
const ev=s=>s.p*s.up+(1-s.p)*s.down;A.ok(Math.abs(ev(P.STEP[0])-1)<.06,'one step is about even');A.ok(ev(P.STEP[1])<.95,'waiting loses');A.ok(P.STEP.every(s=>s.down<.5));
let n=[0,0],up=0,all=0;for(let s=0;s<400;s++){let r=P.nextAt(s,0),k=0;const done=[];while(r<480){const id=P.pick(2012+r/12,done,s);k++;if(id){A.ok(!done.includes(id));done.push(id);all++;if(P.turn(s,id,0)>1)up++}r+=P.nextAt(s,k)}n[0]+=done.length;n[1]=Math.max(n[1],done.length)}
A.ok(n[0]/400>=3.5&&n[0]/400<=8,'times in a life '+n[0]/400);A.ok(Math.abs(up/all-.5)<.05,up/all);
for(const t of P.THEME){A.equal(t.length,7);A.ok(t[1]<t[2]&&fs.existsSync('art/people/'+t[4][2]+'.webp'));for(const x of [t[3],t[5],t[6]])A.ok(x&&!/[{}—]|확인됐|나타났/.test(x),x)}
A.ok(D.SEED.pump&&P.pick(2020.5,[],3));console.log(`pump tests passed · ${P.THEME.length} whispers · ${(n[0]/400).toFixed(1)} in a life`);
