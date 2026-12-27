/* v15.9 a person grows: every scene has three ways that differ, the thing at 80 answers the thing at 30, the weak thing can open,
 * the limits never run away, and the nicknames depend on how one lived. Run: node tests/growth.test.cjs */
const A=require('node:assert/strict'),G=require('../growth.js'),D=require('../days.js');
const K=G.K5,seen=new Set(),ok=(s,w)=>{A.ok(typeof s==='string'&&s.length>1&&!/[{}]|undefined|null|NaN/.test(s),w+': '+s);A.ok(!/아저씨|아줌마|남편|아내|삼촌|이모|—/.test(s),w+' names the player or leans on a dash: '+s);A.ok(s.length<6||!seen.has(s),'said twice: '+s);seen.add(s)};
const three=(s,w)=>{A.equal(s.length,3,w);A.deepEqual(s.map(c=>c[3]).sort(),['calm','hard','warm'],w);for(const [l,r,fx] of s){ok(l,w);ok(r,w);A.ok(r.length>=24,w+' too thin: '+r);A.ok(Object.keys(fx).every(k=>[...K,'top','stress'].includes(k))&&Object.keys(fx).length,w)}};
for(const k of K){A.equal(G.WALL[k].length,G.TIER.length);A.equal(G.RANK[k].length,G.TIER.length+1);G.WALL[k].forEach(([t,x,...a],i)=>{ok(t,k+i);ok(x,k+i);three(a,k+i);A.ok(a.find(c=>c[3]==='hard')[2].top>=3,'the hard way moves the limit')});
 const s=G.WEAK[k].s;A.equal(s.length,4);s.slice(0,3).forEach(([t,x,...a],i)=>{ok(t,'weak '+k+i);ok(x,'weak '+k+i);three(a,'weak '+k+i)});A.equal(s[3][1].length,2);s[3][1].forEach(x=>ok(x,'weak '+k));const [t,x,...a]=G.TRAP[k];ok(t,'trap '+k);ok(x,'trap '+k);three(a,'trap '+k);for(const w of ['hard','warm','calm'])ok(G.NICK[k][w],k)}
three(G.LAST.open,'open');three(G.LAST.keep,'keep');A.equal(new Set(K.flatMap(k=>Object.values(G.NICK[k]))).size,15);
/* lives: from school, and straight on the bench */
const names=new Set(),ends={open:0,keep:0};
for(let n=0;n<600;n++){const u=(...a)=>G.hash(n,...a),top=D.tops(n),youth=n%3>0,st=youth?{insight:12,law:8,heart:20,body:45,fame:0}:{insight:44,law:46,heart:42,body:40,fame:12},g=G.blank(st,top,youth);if(!youth)g.young=0;
 A.equal(top[g.gift],Math.max(...K.map(k=>top[k])));A.equal(top[g.weak],Math.min(...K.map(k=>top[k])));let shown=0;
 for(let t=youth?-14:0;t<480;t++){const time=t<0?{pre:t+14}:{m:t,out:n%7===0&&t>200};for(const k of K)st[k]=Math.min(G.topsOf(top,g)[k],st[k]+(t<0?u('a',t,k)*3.4:u('b',t,k)*.4*(1-st[k]/100)));
  if(t>=0&&t%3)continue;const q=G.due(g,st,time);if(!q)continue;if(q[0]==='nick'){names.add(G.nickOf(st,g.way));g.nn++;continue}
  const i=n%5===0?0:n%5===1?2:Math.floor(u('c',t)*3),r=G.take(g,q,i);A.ok(r&&r.text);shown++;if(r.end)ends[r.end]++;A.notDeepEqual(G.due(g,st,time),q,'the same scene does not wait twice')}
 for(const k of K){A.ok((g.up[k]||0)<=G.MAXUP);A.ok(G.topsOf(top,g)[k]<=99)}A.ok(shown>=6,'scenes in a life '+shown);if(n%7)A.equal(g.wn,4,'the weak thing is finished with')}
A.ok(ends.open>120&&ends.keep>120,'both endings happen '+JSON.stringify(ends));A.ok(names.size>=9,'names '+names.size);
{const f=G.blank({insight:1,law:1,heart:1,body:1,fame:1},{insight:90,law:80,heart:70,body:60,fame:50},true),s=G.blank({insight:1,law:1,heart:1,body:1,fame:1},{insight:90,law:80,heart:70,body:60,fame:50},true);for(let i=0;i<3;i++){G.take(f,['weak',i],0);G.take(s,['weak',i],2)}A.ok(G.opened(f)&&!G.opened(s));const a=G.take(f,['weak',3],0),b=G.take(s,['weak',3],0);A.ok(a.moved>b.moved&&a.end==='open'&&b.end==='keep')}
/* promises: three to choose from, reachable, countable, breakable */
const b={st:{insight:40,law:40,heart:40,body:40,fame:20},n:10,right:6,wrong:1,close:1,trips:1,scar:0,cash:900,stress:50},top={insight:90,law:80,heart:75,body:70,fame:60},ids=new Set();
for(let n=0;n<300;n++){const L=G.vowsFor(n,n%9,b,top,'trip');A.equal(L.length,3);A.ok(!L.some(v=>v.id==='trip'));A.ok(L.filter(v=>v.id.startsWith('up_')).length<=2);L.forEach(v=>ids.add(v.id))}A.equal(ids.size,G.VOWS.length-1);
const now=x=>({...b,...x}),V=(id,x)=>G.vowNow({id,b},now(x));A.ok(V('clean',{n:18}).ok);A.ok(V('clean',{n:18,wrong:2}).lost);A.equal(V('right',{right:9}).p,3);A.ok(!V('stand',{}).ok,'not before the three years are over');A.ok(V('stand',{scar:1}).lost);A.ok(V('up_law',{st:{...b.st,law:44}}).ok);
A.ok(!G.vowsFor(1,1,{...b,st:{...b.st,law:79}},top).some(v=>v.id==='up_law'),'no promise that cannot be kept');
G.PAGE.forEach(x=>ok(x,'page'));A.ok(G.PAGE.length>=12,'a first page for every three years');for(const v of G.VOWS){ok(v.say,v.id);ok(v.goal,v.id)}
console.log(`growth tests passed · ${K.length*(4+4+1)} scenes · ${names.size} names · the weak thing opened ${Math.round(ends.open/(ends.open+ends.keep)*100)}%`);
