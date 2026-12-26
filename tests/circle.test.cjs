/* v15.3 the life around the robe: people who drift, leads that may fail, a child, an album. Run: node tests/circle.test.cjs */
const C=require('../circle.js'),M=require('../month.js'),D=require('../destiny.js'),A=require('node:assert/strict'),fs=require('fs');
const ok=(x,w)=>{A.ok(typeof x==='string'&&x.length>1,w);A.doesNotMatch(x.replace(/\{[NCP](\|[^}]+)?\}/g,''),/[{}]|undefined|—/,w)},fx=(o,w)=>A.ok(Object.keys(o).every(k=>M.STAT[k]||k==='stress'),w);
for(const [id,p] of Object.entries(C.PEOPLE)){A.ok(fs.existsSync(`art/people/${p[2]}.webp`),id);A.ok(C.NATURE[p[3]],id)}A.equal(new Set(Object.values(C.PEOPLE).map(p=>p[2])).size,Object.keys(C.PEOPLE).length,'nobody shares a face');
for(const t of C.TALK){A.equal(t.length,5);t.forEach(x=>ok(x,t[0]))}for(const k of C.KIND){C.YES[k].forEach(ok);C.NOPE[k].forEach(ok)}
for(const [id,g] of Object.entries(C.GROUPS)){g[2].forEach(p=>A.ok(C.PEOPLE[p],p));A.equal(g[4].length,3);for(const s of g[4]){ok(s[0],id);A.equal(s.length,3);for(const c of s.slice(1)){ok(c[0],id);ok(c[1],id);A.ok(c[2]>0);fx(c[3],id);for(const p in c[4]||{})A.ok(g[2].includes(p),p)}}}
for(const c of C.CALLS){ok(c[1]);ok(c[4]);fx(c[5])}for(const c of C.CHILD){ok(c[2]);for(const o of [c[3],c[4]]){ok(o[1]);fx(o[3])}}for(const e of C.MOM)for(const o of [e[3],e[4]]){ok(o[1]);fx(o[2])}
for(const [id,l] of Object.entries(C.LEADS)){A.ok(l[0]==='trip'||C.PEOPLE[l[0]],id);[l[1],l[2],l[7],l[8]].forEach(x=>ok(x,id));A.ok(l[3]>0&&l[3]<1&&l[4]>1&&l[5]<1&&l[5]>=-1&&l[6]>=6,id);if(l[9])A.ok(D.SEED[l[9]],id);
 /* honest odds: a clean tip loses money for a stranger and pays for a close friend with an eye; the dirty ones are too good */
 const ev=p=>p/100*l[4]+(1-p/100)*(.3+.7*l[5]),lo=ev(C.chanceOf(l,30,35)),hi=ev(C.chanceOf(l,90,85));A.ok(hi>lo);if(!l[9])A.ok(lo<1&&lo>.35&&hi>1,id+' '+lo.toFixed(2)+' '+hi.toFixed(2));else A.ok(lo>2,id)}
for(const [s,t] of Object.entries(C.HABITS)){A.ok(M.STAT[s]);A.equal(t.length,2);for(const two of t){A.equal(two.length,2);for(const h of two)A.equal(h.length,3)}}A.equal(new Set(Object.values(C.HABITS).flat(2).map(h=>h[0])).size,20);
/* every habit does something somewhere */
const src=['month.js','destiny.js','circle.js','career_run.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');for(const [h] of Object.values(C.HABITS).flat(2))A.ok(['ear','paper'].includes(h)||new RegExp(`(hab|has)\\((k,)?'${h}'\\)|h\\[0\\]==='${h}'`).test(src),'does nothing: '+h);
A.equal(C.roll([],50,.49),'win');A.equal(C.roll([],50,.6),'even');A.equal(C.roll([],50,.7),'lose');A.equal(C.back([0,0,0,0,3,0],'lose',1000,true),300);A.deepEqual(C.stakes(50),[]);A.equal(C.stakes(10000).length,2);
/* silence costs a friend; the right word keeps one */
const run=(good,every,habit)=>{const k=C.blank(0,{sori:3});if(habit)k.hab.push(habit);let near=[];for(let m=1;m<=30;m++){if(every&&m%every===0)C.bump(k,'haneul',good?13:-4,m);near.push(...C.drift(k,m))}return [k.v.haneul,near]};
A.ok(run(1,6)[0]>75,'kept: '+run(1,6)[0]);A.ok(run(0,6)[0]<35);A.ok(run(0,0)[1].includes('haneul'));A.ok(run(0,0,'call')[0]>run(0,0)[0]+15);A.equal(C.close({v:{a:80,b:20,c:75}}),2);
const kk=C.blank(0,{oh:3,narae:2});for(let m=1;m<80;m++){const L=C.agenda(kk,m,9);A.deepEqual(L,C.agenda(kk,m,9));A.ok(L.length>=1&&L.length<=4);A.equal(new Set(L.map(x=>x.t+x.id)).size,L.length)}
for(const id in C.PEOPLE)for(let n=0;n<C.TALK.length;n++){const L=C.answers(id,n,5);A.equal(L.length,3);A.ok(L.some(a=>a.k===C.PEOPLE[id][3]))}
/* a life of tips: what 40 years of yes does to money */
const life=(share,seed,v=45,ins=45)=>{let cash=1250,debt=0,L=[],big=0,bust=0,worst=0;for(let m=0;m<480;m++){cash+=230;if(debt){debt*=1.004;const p=Math.min(debt,Math.max(150,cash*.3),cash);debt-=p;cash-=p}for(const l of L.filter(l=>l.due===m)){const r=C.roll(l.L,l.p,C.hash(seed,'r',m,l.id));cash+=C.back(l.L,r,l.a);if(cash<0){debt-=cash;cash=0}r==='win'?big++:r==='lose'&&bust++}L=L.filter(l=>l.due>m);worst=Math.max(worst,debt);if(m%6===0&&share>=0){const id=Object.keys(C.LEADS)[Math.floor(C.hash(seed,m)*Object.keys(C.LEADS).length)],l=C.LEADS[id],s=C.stakes(cash);if(s.length&&!l[9]){const a=s[Math.min(share,s.length-1)];cash-=a;L.push({id,L:l,a,p:C.chanceOf(l,v,ins),due:m+l[6]})}}}return {cash:cash-debt,big,bust,worst}};
const med=(sh,v,ins)=>{const a=Array.from({length:400},(_,i)=>life(sh,i,v,ins)),q=a.map(x=>x.cash).sort((x,y)=>x-y);return {lo:q[40],mid:q[200],hi:q[360],debt:a.filter(x=>x.worst>3000).length/4}},say=x=>[x.lo,x.mid,x.hi].map(n=>(n/10000).toFixed(1)+'억').join(' / ')+` · 빚진 적 ${Math.round(x.debt)}%`;
const none=med(-1),few=med(0),all=med(1),sage=med(1,88,85);console.log('40년 뒤 돈 (운 나쁜 10% · 가운데 · 운 좋은 10%)\n  안 건다',say(none),'\n  조금씩',say(few),'\n  크게   ',say(all),'\n  크게, 가까운 사람 말만 · 통찰 85',say(sage));
/* a gamble must be able to go wrong: worse than doing nothing when luck is bad, better only for those who know people */
A.ok(few.lo<none.mid&&few.mid<none.mid,'small');A.ok(all.lo<none.mid*.45&&all.mid<none.mid&&all.hi>none.mid,'big: '+say(all));A.ok(all.debt>1);A.ok(sage.mid>none.mid&&sage.lo<none.mid,'sage '+say(sage));
console.log(`circle tests passed · ${Object.keys(C.PEOPLE).length} people · ${Object.keys(C.LEADS).length} leads · 20 habits`);
