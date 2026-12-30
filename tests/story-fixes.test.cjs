/* the faults of the 2026-12-30 read-through stay mended. Run: node tests/story-fixes.test.cjs */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const A=require('../arcs.js'),St=require('../story.js'),W=require('../work.js');
const wedding=A.byId('wedding');assert.ok(A.fits(wedding.w,{r:200,y:2030,wed:false,love:false}));assert.ok(!A.fits(wedding.w,{r:200,y:2030,wed:false,love:true}),'no stranger while I have somebody');
const x={r:460,y:2050,wed:false,kid:null,mom:false,own:false,rich:false,jh:true,ex:false,love:false,end:462};
for(let s=0;s<50;s++){const id=A.pick(s,[],x);if(id){const g=A.byId(id).g;assert.ok(x.r+g[0]+g[1]<=x.end,id+' cannot end')}}
assert.equal(St.childNow({},['choice18','park']),'화원을 해요');assert.equal(St.childNow({law:1},['park']),'검사로 일해요');
const items=W.items({evidence:[],witnesses:[],followUps:[{evidence:{title:'장부',excerpt:{did:'서명함',didnt:'서명 없음'},side:{did:'p',didnt:'d'}}},{witness:{}}]},'didnt');
assert.deepEqual(items.map(i=>i.text),['서명 없음']);
assert.ok(!read('tuition.js').includes('lawN'));
console.log('PASS: story fixes');
