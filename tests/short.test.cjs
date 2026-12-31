/* v16.1 short cases: every truth has its own record, the seeming clue does not decide, and the dark ones come often. Run: node tests/short.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path'),{toCur}=require('../short.js'),W=require('../work.js'),dir=path.join(__dirname,'..','shorts');
const R=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).flatMap(f=>require(path.join(dir,f))),ids=new Set(),titles=new Set(),bad=[];
const CAT=['homicide','sexual','violence','financial','property','family','reputation','professional','public'],STIFF=/확인됐|나타났|에 대한|에 대해|를 통해|을 통해|로 인해|에 의해|[{}—]|undefined/;
for(const r of R){const [id,k,cat,title,hook,a,b,cl,w,o]=r,no=m=>bad.push(id+': '+m);if(ids.has(id))no('id twice');ids.add(id);if(titles.has(title))no('title twice');titles.add(title);
 if(!'cv'.includes(k)||!CAT.includes(cat))no('kind');if(!o)no('opts');if(title.length>22)no('title long');if(hook.length>130)no('hook long '+hook.length);
 const fixed=cl.filter(c=>c.length===3),tell=cl.filter(c=>c.length===4);if(fixed.length!==1||tell.length!==3)no('one clue that seems, three that tell');if(!cl.some(c=>c[0][0]==='@'))console.log('  nobody speaks:',id);
 for(const c of tell)if(new Set(c.slice(1)).size!==3)no(c[0]+' must differ in every truth');for(const c of fixed)if(!'pd'.includes(c[2]))no('side');
 for(const x of [title,hook,a,b,...w,...cl.flatMap(c=>c.length===3?c.slice(0,2):c)]){if(!x||STIFF.test(x.replace(/\{[AB](\|[^}]+)?\}/g,'')))no('wording: '+x);if(x.length>125)no('long '+x.length+': '+x.slice(0,30))}
 if((cat==='sexual')!==(o.sx==='s'))no('성범죄는 피고인이 남성');if(cat==='sexual'&&/초등|중학생|고등학생|여고생|미성년/.test(JSON.stringify(r)))no('grown people only');
 const c=toCur(r);A.equal(c.evidence.length+c.witnesses.length,4);
 for(const t of ['did','didnt','reason']){const L=W.items(c,t);A.equal(L.length,4,id);for(const x of L)A.ok(typeof x.text==='string'&&x.text.length>3,id+' '+x.title);const g=W.tilt(L);if(t==='did'&&g<=.2||t==='didnt'&&g>=-.2||t==='reason'&&Math.abs(g)>.25)no(`the whole record says something else in ${t} (${g.toFixed(2)})`)}}
A.deepEqual(bad,[],bad.join('\n'));A.ok(R.length>=130);
/* how often what comes, with the weights of game_hearings.js */
const src=fs.readFileSync(path.join(__dirname,'..','game_hearings.js'),'utf8'),HEAT=eval('({'+src.match(/HEAT=\{([^}]+)\}/)[1]+'})'),n={},w={};let all=0;for(const r of R){const h=HEAT[r[2]]||1;n[r[2]]=(n[r[2]]||0)+1;w[r[2]]=(w[r[2]]||0)+h;all+=h}
const dark=((w.homicide||0)+(w.sexual||0)+(w.violence||0))/all;console.log(JSON.stringify(n),'강력·성범죄가 놓일 몫',(dark*100).toFixed(0)+'%');A.ok(dark>.7&&dark<.95);
/* four years of a busy desk before one is seen again */
const L=[...ids],seen=[];let back=0;for(let i=0;i<100;i++){const x=W.pickFile(L,seen,7,i,id=>HEAT[R.find(r=>r[0]===id)[2]]||1);if(seen.includes(x))back++;seen.push(x)}A.equal(back,0,'nothing twice in the first hundred');
console.log(`short tests passed · ${R.length} cases`);
/* a child who was hurt is never drawn as a grown-up: ages in the table are of people the game can draw */
{const F=require('fs').readdirSync(__dirname+'/../shorts').filter(f=>/^[a-z]\.js$/.test(f));for(const f of F)for(const r of require('../shorts/'+f)){const o=r[9]||{};for(const k of ['g','h'])if(o[k]&&o[k][0]<18)throw Error(r[0]+' '+k+' is a child: use kid:1 and the age of who brings them up')}}
/* in a civil case there is no 피고인 (docs/CASES.md found forty that said so) */
for(const r of R)if(r[1][0]!=='c')A.ok(!/피고인/.test(JSON.stringify(r)),r[0]+': 민사·가사에서는 피고라고 쓴다');
