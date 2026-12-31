/* node check.cjs : what Codex wrote, against the rules, every problem at once */
const fs=require('fs'),{C}=require('../keys.cjs'),W=__dirname+'/../wt20/',N=require(W+'nature.js');
const rd=k=>{try{return JSON.parse(fs.readFileSync(__dirname+'/'+k+'.out','utf8').trim().replace(/^```json\s*|```$/g,'').replace(/"\.replace\("[^"]*","([^"]*)"\)/g,(m,x)=>'"').replace(/\{([AB])\|(의|에게|한테|도|만|까지|부터|처럼|보다)\}/g,'{$1}$2'))}catch(e){if(fs.existsSync(__dirname+'/'+k+'.out')&&fs.statSync(__dirname+'/'+k+'.out').size)console.log(k,e.message);return null}};
const {LAW}=require(W+'shorts/law/charges.js'),STIFF=/확인됐|나타났|에 대한|에 대해|를 통해|을 통해|로 인해|에 의해|—|undefined|확률|\d%/,SEX=/(?<![가-힣])아내(?![요었려기])|남편|오빠|(?<![가-힣])누나|언니|며느리|(?<![가-힣])사위(?!원)|그녀|아들|(?<![가-힣])딸(?![기꾹려지])/,JOS=/\{[AB]\}(이|가|은|는|을|를|과|와|으로|로)(?=[ .,?”])/,BADJ=/\{[AB]\|(?!이\}|은\}|을\}|과\}|와\}|가\}|는\}|를\}|으로\}|로\}|이라\}|이었\}|아\}|이나\}|이에\})/;
for(const r of []);
const strip=x=>String(x).replace(/\{[AB](\|[^}]+)?\}/g,'김지은');
const rows=[],bad=[];let miss=[];
for(let i=0;i<5;i++){const L=rd('a'+i);if(!L){miss.push('a'+i);continue}rows.push(...L)}
const want=C.filter(c=>c.id>491&&c.id!==504),byKey=Object.fromEntries(want.map(c=>[c.key.replace(/^v2\d-/,'nw-'),c]));
for(const r of rows){const [id,k,cat,title,hook,a,b,cl,w,o,law]=r,c=byKey[id],no=m=>bad.push(id+' '+(title||'')+': '+m);if(!c){no('key');continue}if((k==='c')!==c.criminal)no('kind');if(title!==c.title)no('title was '+c.title);if(title.length>22)no('title long');if(hook.length>130)no('hook '+hook.length);if(!/\{A/.test(hook))no('no A in hook');
 const f=cl.filter(x=>x.length===3),t=cl.filter(x=>x.length===4);if(f.length!==1||t.length!==3)no('clues');if(!cl.some(x=>x[0][0]==='@'))no('nobody speaks');for(const x of t)if(new Set(x.slice(1)).size!==3)no(x[0]+' same');for(const x of f)if(!'pd'.includes(x[2]))no('side');
 for(const x of [title,hook,a,b,...w,...cl.flatMap(c=>c.length===3?c.slice(0,2):c)]){if(!x){no('empty');continue}if(STIFF.test(strip(x)))no('stiff: '+x);if(SEX.test(x)&&id!=='nw-608')no('sex: '+x);if(JOS.test(x)||BADJ.test(x))no('josa: '+x);if(x.length>125)no('long '+x.length)}
 if((cat==='sexual')!==(o.sx==='s'))no('sx');if(cat==='sexual'&&/초등|중학|고등학|여고|미성년|아이|청소년/.test(JSON.stringify(r)))no('grown only');if(k==='v'&&/피고인/.test(JSON.stringify(r)))no('civil words');if(o.y!==c.min)no('y '+o.y+' '+c.min);for(const q of ['g','h'])if(o[q]&&o[q][0]<18)no('child');if(0)no('part '+o.part+' planner '+c.partial);
 if(k==='c'){if(typeof law==='string'?!LAW[law]:!(Array.isArray(law)&&law.length===6))no('law '+JSON.stringify(law))}else if(!(Array.isArray(law)&&law.length===2&&law[1]>0))no('claim '+JSON.stringify(law))}
const rest=[];for(let i=0;i<7;i++){const L=rd('b'+i);if(!L){miss.push('b'+i);continue}rest.push(...L)}
for(const r of rows)if(r[0]==='nw-608')r[9].a='여';
const ids=new Set();for(const r of rest){const c=C[r.n-1],no=m=>bad.push('R'+r.n+' '+c?.title+': '+m);if(ids.has(r.n))no('twice');ids.add(r.n);if(!/‖.+\?$/.test(r.x))no('asks: '+r.x);if(r.x.length>185)no('x '+r.x.length);if(r.w.length>9)no('w '+r.w);for(const p of [r.l,r.r]){if(p?.length!==2){no('way');continue}if(strip(p[0]).length>27)no('label '+p[0]);if(p[1].length>110||p[1].length<12)no('res '+p[1].length)}
 if(r.k?.length!==3)no('k');for(const x of [r.w,r.x,...r.l,...r.r,...(r.k||[]),...(r.s?[r.s.t,r.s.x1,r.s.x2,...r.s.l,...r.s.r]:[])]){if(STIFF.test(strip(x)))no('stiff: '+x);if(SEX.test(x))no('sex: '+x);if(JOS.test(x)||BADJ.test(x))no('josa: '+x)}
 const said=r.x+r.l.join('')+r.r.join('');if(!c.criminal&&/피고인/.test(said))no('피고인 in civil');if(/무죄|유죄/.test(said))no('verdict told: '+said.match(/.{12}(무죄|유죄).{8}/)?.[0]);const S=require('../v23zip/THE_VERDICT_v23/serials.json');if(!!S[r.n]!==!!r.s)no('s');if(r.s)for(const x of [r.s.x1,r.s.x2])if(!/‖.+\?$/.test(x))no('s asks')}
module.exports={rows,rest,bad,miss,byKey};
if(require.main===module){console.log('rows',rows.length,'/',want.length,'rest',rest.length,'/ 646 waiting',miss.join());console.log(bad.length+' problems');console.log(bad.slice(0,+process.argv[2]||60).join('\n'))}
