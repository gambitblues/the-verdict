const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=file=>fs.readFileSync(require.resolve('../'+file),'utf8');
const ctx={NPC:{},ui:{},S:{cases:{}},CASES:[],year:()=>2026,avatar:()=>'<svg/>',
 VerdictVisuals:{portrait:()=>'<span class="id-portrait cv-portrait"><svg/></span>'}};
ctx.window=ctx;
vm.runInNewContext(read('people_art.js'),ctx);
const A=ctx.VerdictPeopleArt;
const dir=require('node:path').join(__dirname,'..','art','people');
const shipped=fs.readdirSync(dir).filter(f=>f.endsWith('.webp')&&!f.startsWith('h-')).map(f=>'./art/people/'+f);
assert.equal(shipped.length,185);
const emitted=new Set();
for(const gender of ['남','여']){
 for(const age of [0,16,17,35,36,55,56,80]){
  for(const role of ['civilian','judge','lawyer','reporter','doctor','police']){
   // Identical seeds force all collision shifts, including civilian fallback.
   const cast=Object.fromEntries(Array.from({length:40},(_,i)=>['p'+i,{gender,age,role,avatarSeedId:'fixed'}]));
   for(const url of A.allocate(cast).values())if(url)emitted.add(url);
   emitted.add(A.src('p',{gender,age,role}));
  }
 }
 for(const ink of ['0','1','2'])emitted.add(A.judgeSrc({gender:gender==='여'?'feminine':'masculine',ink}));
}
assert.deepEqual([...emitted].filter(f=>!f.startsWith('./art/judge/')).sort(),shipped.sort());
const file=(id,p={})=>A.src(id,{gender:'남',...p}).split('/').pop();
for(const [age,band] of [[17,1],[35,1],[36,2],[55,2],[56,3]]){
 for(const [gender,sex] of [['남','m'],['여','f']]){
  const picks=new Set(Array.from({length:500},(_,i)=>file('person_'+i,{age,gender})));
  const length={f1:18,f2:35,f3:18,m1:18,m2:35,m3:18}[sex+band];
  assert.deepEqual(picks,new Set(Array.from({length},(_,i)=>sex+band+'-'+i+'.webp')));
 }
}
for(const [role,pattern] of [
 ['chiefJustice',/^j-m1/],['배석판사',/^j-m1/],['재판연구원',/^j-m1/],
 ['prosecutor',/^l-m\d/],['변호인',/^l-m\d/],['investigativeReporter',/^m2-\d/],
 ['법조 기자',/^m2-\d/],['medical professor',/^s-[045]/],['policeLead',/^s-[289]/],['형사',/^s-[289]/]
])assert.match(file('person',{role}),pattern,role);
assert.match(file('doctor',{gender:'여'}),/^s-[167]\./);
assert.match(file('officer',{gender:'여'}),/^s-(3|10|11)\./);
assert.match(file('judge',{age:16,gender:'여'}),/^c-f[0-2]/);
assert.equal(A.ageOf({bornYear:1990,age:22}),36);
assert.equal(A.ageOf({age:0}),0);
assert.equal(A.ageOf({}),45);
assert.equal(A.female('hyun',{gender:'여성'}),false);
assert.match(read('game_runtime.js'),/hyun:\{name:'김현우',gender:'남'/);
assert.equal(A.judgeSrc({gender:'feminine',ink:'2'}),'./art/judge/f2.webp');
assert.equal(A.judgeSrc({gender:'masculine'}),'');
const p={avatarSeedId:'saved',gender:'여',age:40};
assert.equal(file('personA',p),file('personB',p));
const cast={a:p,b:p,c:p,d:p};
assert.deepEqual([...A.allocate(cast)],[...A.allocate({d:p,c:p,b:p,a:p})]);
ctx.NPC=cast;ctx.ui.caseId='trial';ctx.CASES.push({id:'trial',who:['a'],side:['b']});
ctx.S.cases.trial={trial4:{opponent:'c',witnesses:[{id:'d'}]}};
assert.equal(new Set(Object.keys(cast).map(id=>A.src(id,p))).size,4);
for(const id of Object.keys(cast)){
 const image=ctx.avatar(id),photo=ctx.VerdictVisuals.portrait(id,p);
 for(const html of [image,photo]){
  assert.ok(html.includes(A.src(id,p)));
  assert.match(html,/onerror="VerdictPeopleArt.fallback\(this\)"/);
 }
}
const img={dataset:{person:'a'},parentElement:{className:'avatar pa-photo'}};
A.fallback(img);
assert.match(img.parentElement.outerHTML,/avatar pa-vector.*<svg/);
assert.equal(img.onerror,null);
console.log('PASS 185 shipped paths, portrait routing, age, gender, seeds, trial cast, judge and SVG fallback');
