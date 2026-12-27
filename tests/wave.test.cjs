/* v16.1 the machine and the company: no way is best, a company can die, and minding it pays. Run: node tests/wave.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),W=require('../wave.js'),M=require('../month.js');
const ok=x=>A.ok(x&&!/[{}—]|undefined|확인됐|나타났|에 대한/.test(x),x),fx=o=>A.ok(Object.keys(o).every(k=>k in M.STAT||k==='stress'),JSON.stringify(o));let y=0;
for(const w of W.WAVE){A.ok(w[0]>y);y=w[0];ok(w[1]);ok(w[3]);A.ok(w[2][2].startsWith('img:')?fs.existsSync(`art/${w[2][2].slice(4)}.jpg`):fs.existsSync(`art/people/${w[2][2]}.webp`),w[2][2]);A.deepEqual(w.slice(4).map(o=>o[0]),['u','o','m']);for(const o of w.slice(4)){ok(o[1]);ok(o[2]);fx(o[3])}}
for(const e of W.EVENT){A.equal(e.length,5);ok(e[0]);ok(e[1]);for(const o of e.slice(2)){ok(o[0]);ok(o[1]);fx(o[5]);A.ok(o[3]>.6&&o[3]<1.4);if(o[6]){A.ok(o[6][0]>.3&&o[6][0]<.7);ok(o[6][1])}}}
A.equal(W.style({u:3,o:1,m:1}),'u');A.equal(W.style({u:2,o:2,m:2}),null);A.ok(!W.holder('judge')&&!W.holder('pros')&&W.holder('solo'));
/* ten years of a company, minded or not */
const run=(care,law)=>{const r=[];let bust=0;for(let s=1;s<500;s++){const k=Object.keys(W.BIZ)[s%5],a=W.BIZ[k][2];let v=a,q=W.start({law,insight:law,heart:law,fame:law-15},k,{}),sum=0,at=4,n=0,dead=0;for(let m=0;m<120;m++){const x=W.pass(v,q,W.BIZ[k][5],s,m);v=x.v;sum+=x.p;q=Math.max(0,q-.18);if(care&&m%4===0)q=Math.min(100,q+7);if(v<a*.16){dead=1;break}if(m>=at){const e=W.EVENT[Math.floor(W.hash(s,'e',n)*W.EVENT.length)],L=e.slice(2),o=care?L.reduce((p,z)=>z[2]>p[2]?z:p):L[Math.floor(W.hash(s,'o',n)*3)],f=o[6]&&W.hash(s,'f',n)>=o[6][0];sum-=Math.max(0,o[4])*v*W.BIZ[k][5]*.7;q=Math.max(0,Math.min(100,q+(f?o[6][2]:o[2])));v*=f?o[6][3]:o[3];n++;at=m+W.gap(s,n)}}bust+=dead;r.push((v*.9+sum)/a)}r.sort((x,z)=>x-z);return {lo:r[50],mid:r[250],hi:r[450],bust:bust/499}};
const a=run(true,68),b=run(false,40);console.log('minded',JSON.stringify(a),'left alone',JSON.stringify(b));
A.ok(a.mid>1.6&&a.mid<5,'a company that is minded grows');A.ok(b.mid<1.1&&b.lo<.45,'one that is not costs money');A.ok(a.lo<1.5&&a.hi>a.mid*1.4);
console.log(`wave tests passed · ${W.WAVE.length} days · ${W.EVENT.length} decisions`);
