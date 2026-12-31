/* v23 what is left when a case is over: every case of the docket has its own, both roads hold in every life, nobody is told who was right, the five acts of No. 507 */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path'),X=require('../rest.js'),N=require('../nature.js'),LK=require('../case_links.js'),root=path.join(__dirname,'..');
const D=JSON.parse(fs.readFileSync(path.join(root,'case-data','rest.json'),'utf8')),short=fs.readdirSync(path.join(root,'shorts')).filter(f=>f.endsWith('.js')).flatMap(f=>require(path.join(root,'shorts',f)));
const ids=new Set([...short.map(r=>r[0]),...fs.readdirSync(path.join(root,'case-data')).filter(f=>f.endsWith('.json')).map(f=>f.replace(/^sheet-|\.json$/g,''))]),civil=new Set(short.filter(r=>r[1]==='v').map(r=>r[0]));
const o={A:'박지은',B:'서도'},STIFF=/확인됐|나타났|에 대한|에 대해|를 통해|을 통해|로 인해|에 의해|—|undefined|확률|\d%|[{}]/,SEX=/(?<![가-힣])아내(?![요었려기])|남편|오빠|(?<![가-힣])누나|언니|며느리|(?<![가-힣])사위(?!원)|그녀/,ends=new Set(),bad=[];
for(const id in D){const d=D[id],no=m=>bad.push(id+': '+m);if(!ids.has(id))no('no such case');const say=x=>X.fill(x,o);if(!/‖.+\?$/.test(d.x))no('does not ask');
 for(const x of [d.w,d.x,...d.l,...d.r,...d.k,...(d.s?[d.s.t,d.s.x1,d.s.x2,...d.s.l,...d.s.r]:[])]){const y=say(x);if(!x||STIFF.test(y)||SEX.test(y))no('wording: '+y)}
 for(const p of [d.l,d.r]){if(say(p[0]).length>28)no('label '+p[0]);if(ends.has(p[1]))no('the same end twice');ends.add(p[1])}if(d.l[0]===d.r[0])no('one road');if(/무죄|유죄/.test(d.x+d.l+d.r))no('tells the verdict');if(civil.has(id)&&/피고인/.test(d.x+d.l+d.r))no('민사에 피고인')}
A.deepEqual(bad,[],bad.slice(0,20).join('\n'));A.ok(Object.keys(D).length>=640,'how many '+Object.keys(D).length);for(const r of short)A.ok(D[r[0]],r[0]+' has nothing left');
A.equal(Object.keys(LK).filter(k=>LK[k].s).length,20-1,'twenty that come back, one of them in longcase.js');for(const k in LK)if(LK[k].s)A.ok(D[k].s?.x1&&D[k].s.x2,k);for(const C of LK._courses)for(const k of C)A.ok(D[k],k);
/* names with and without a last consonant */
A.equal(X.fill('{A|이} {B|이} {A|으로} {B|이었}습니다',o),'박지은이 서도가 박지은으로 서도였습니다');
/* the five acts: every night, every road, no hole in what is said; the player is never punished for the clerk */
{const E={};for(const g of ['fee','delay','tip','none'])for(const ok of [0,1])for(const pub of [0,1])for(let w=0;w<32;w++){const b={i:0,g,ok,pub};let t='';for(let i=0;i<5;i++){const a=X.BALL[i],x=a.x(b);A.match(x,/‖.+\?$/);for(const p of [a.l,a.r]){A.ok(N.kindOf(p[0]),p[0]);A.ok(N.plain(p[0]).length<=27)}A.notEqual(N.kindOf(a.l[0]),N.kindOf(a.r[0]));const r=(w>>i&1?a.r:a.l)[1](b);A.ok(r.length>15&&!STIFF.test(x+r),r);t+=r;if(i===2)A.match(r,/\d+억 원/)}
  if(b.fired)A.ok(ok&&(g==='fee'||g==='tip'),'nobody loses the post without a reason');if(b.big)A.ok(ok&&g==='fee');E[[b.play,b.long,b.fired,b.big].map(Number).join()]=1}console.log('No. 507 ·',Object.keys(E).length,'ways it can go');A.ok(Object.keys(E).length>=10)}
/* who may know: it is in no paper, and nothing asks her to go on */
A.ok(X.HELD.o.length===3&&X.HELD.o.some(o=>/기다린다/.test(o[0]))&&!/낳|지운|유산|중절/.test(JSON.stringify(X.HELD)));
/* forty years of a busy desk: how often somebody comes, never the same twice */
{const L=Object.keys(D),n=[];for(let s=0;s<40;s++){let wait=[],at=4,k=0,seen=new Set(),i=0;for(let m=0;m<460;m++){if(X.hash(s,'c',m)<.8)wait.push({id:L[(i++*37+s*11)%L.length],m});if(wait.length>36)wait.shift();if(m<at)continue;const x=X.next(wait,m,s,k);if(!x)continue;A.ok(!seen.has(x.id));seen.add(x.id);wait=wait.filter(y=>y.id!==x.id);k++;at=m+X.gap(s,k)}n.push(k)}const a=n.reduce((a,b)=>a+b)/n.length;console.log('comes back in a life',a.toFixed(0),'times');A.ok(a>45&&a<80)}
/* the docket leans to the next of a row begun, and to what touches this life's long story */
{const C=LK._courses[0];A.ok(X.pull(C[1],[C[0]],null)>5);A.equal(X.pull(C[1],[],null),1);A.equal(X.pull(C[1],[C[0],C[1]],null),1);const k=Object.keys(LK).find(k=>LK[k].a?.includes(1)&&!LK._courses.flat().includes(k));A.ok(X.pull(k,[],'friend')>1);A.equal(X.pull(k,[],null),1)}
console.log('rest tests passed ·',Object.keys(D).length,'cases');
