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
/* 지우: only for somebody who keeps failing, and the first day reads by who got to law school first */
global.window??=global;const P=require('../prologue.js'),sc=id=>P.PRE.find(s=>s.id===id);
assert.ok(!sc('jiwoo_school').when({way:2,ls:14}),'never met, never there');assert.ok(!sc('jiwoo_pass').when({pt:9}),'passed early');
assert.match(sc('jiwoo_school').t({ls:20}),/선배/);assert.match(sc('jiwoo_school').t({ls:18}),/동기/);assert.match(sc('jiwoo_school').t({ls:16}),/문자/);
assert.match(sc('spring16').t({}),/새로 들어온 지우/);
console.log('PASS: jiwoo');
