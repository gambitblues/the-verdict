/* v16.4 every window with a choice is written the same way: the situation‖the question, and each choice‖the kind of person who says it.
 * A new scene that forgets the question, repeats a kind, or gives a choice nobody could say aloud, stops here. Run: node tests/scenes.test.cjs */
const A=require('node:assert/strict'),N=require('../nature.js');let n=0,o=0;const bad=[],kinds={};
const FILES=['high','term','prologue','campus','story','month','more','circle','destiny','growth','crisis','love','kin','bond','folk','book','work','again','wave','mates','parents','fate','ties','home_debt','uni','gifts','offices','homes','seats','seats_data','firstday','crew_data'];
const label=x=>Array.isArray(x)&&typeof x[0]==='string'?x[0]:x&&typeof x==='object'&&typeof x.l==='string'&&x.w?x.l+'‖'+x.w:null,seen=new Set();
const walk=(x,p,d)=>{if(!x||typeof x!=='object'||d>9||seen.has(x))return;seen.add(x);const L=Array.isArray(x)?x.filter(y=>N.kindOf(label(y))):[];
 if(L.length>=2){n++;const K=L.map(y=>N.kindOf(label(y)));if(new Set(K).size!==K.length)bad.push(p+' 성격이 겹침 '+K+' '+label(L[0]));for(const y of L){o++;kinds[N.kindOf(label(y))]=(kinds[N.kindOf(label(y))]||0)+1;const t=N.plain(label(y)).replace(/\{[^}]*\}/g,'OO');if(t.length>27)bad.push(p+' 선택지가 김 '+t);if(/‖/.test(t))bad.push(p+' 표시 '+t)}
  /* the question: beside the choices, in one of the texts they stand with */
  if(Array.isArray(x)&&x.some(y=>typeof y==='string'&&y.length>30&&!/‖/.test(y))&&!x.some(y=>typeof y==='string'&&/‖/.test(y)))bad.push(p+' 질문이 없음: '+x.find(y=>typeof y==='string'&&y.length>30).slice(0,50))}
 for(const [k,v] of Object.entries(x))walk(v,p+'.'+k,d+1)};
for(const f of FILES)walk(require(`../${f}.js`),f,0);
if(bad.length)console.log(bad.slice(0,40).join('\n'));A.deepEqual(bad.length,0);A.ok(n>560&&o>1700,`${n} ${o}`);for(const k of N.KINDS)A.ok(kinds[k]>o*.03,k+' '+kinds[k]);
console.log(`scenes tests passed · ${n} scenes, ${o} choices · ${N.KINDS.map(k=>N.KIND[k][0]+' '+kinds[k]).join(' ')}`);
