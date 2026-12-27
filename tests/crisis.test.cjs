/* v15.10 two bad days in a life. Run: node tests/crisis.test.cjs */
const A=require('node:assert/strict'),X=require('../crisis.js'),K=['insight','law','heart','body','fame'],seen=new Set();
const ok=(s,w)=>{A.ok(typeof s==='string'&&s.length>1&&!/[{}]|undefined|—/.test(s.replace('{죄}','')),w+': '+s);A.ok(!/아저씨|남편|아내|처남/.test(s),w);A.ok(s.length<14||!seen.has(s),'twice '+s);seen.add(s)};
for(const id of X.ID){const c=X.C[id];ok(c.n,id);A.ok(K.includes(c.k));A.equal(c.a.length,4);A.equal(c.b.length,4);ok(c.a[0],id);c.b[0].forEach(x=>ok(x,id));A.equal(c.b[0].length,2);
 for(const w of [...c.a.slice(1),...c.b.slice(1)]){ok(w[0],id);if(typeof w[1]==='number'){A.ok(w[1]>=0);ok(w[2],id)}else{A.ok(K.includes(w[1])&&w[2]>10,id);ok(w[3],id);ok(w[4],id)}}
 A.equal(c.b.slice(1).filter(w=>typeof w[1]==='number').length,1,id+' one sure way at the turn');A.ok(new Set([...c.a.slice(1),...c.b.slice(1)].map(w=>w[1])).size>=4,id+' leans on different abilities');
 A.equal(c.end.length,3);c.end.forEach(e=>ok(e[0],id));const sum=e=>K.reduce((a,k)=>a+(e[1][k]||0),0);A.ok(sum(c.end[0])<0&&sum(c.end[2])>sum(c.end[1])&&c.end[0][2]<=c.end[1][2]&&c.end[1][2]<=c.end[2][2],id+' it hurts to lose')}
const life=(n,v,how,youth=true)=>{const cr=X.blank(n,youth),st={insight:v,law:v,heart:v,body:v,fame:v,stress:30},ends=[],log=[];let cards=0;
 for(let t=youth?0:14;t<14+480;t++){const time=t<14?{pre:t}:{m:t-14,year:2012+(t-14)/12,left:494-t};if(t===14)for(const k of K)st[k]=v*2;const q=X.due(cr,time);if(!q)continue;const s=X.sceneOf(cr,q),r=X.take(cr,q,q[1]===2?0:how(s,st),st,X.hash(n,...q),time.pre??time.m,time.pre!==undefined);A.ok(r.text);cards++;log.push(q[0]);if(r.end!==undefined)ends.push(r.end)}
 A.equal(cr.cur,null,'every one ends');return {ends,cards,ids:new Set(log)}};
const best=(s,st)=>[0,1,2].sort((a,b)=>X.oddsOf(st,s.a[b])%1-X.oddsOf(st,s.a[a])%1)[0],R={weak:[0,0,0],strong:[0,0,0]},all=new Set();
for(let n=0;n<800;n++){for(const [k,v] of [['weak',15],['strong',34]]){const l=life(n,v,best);A.equal(l.ends.length,2,'twice in a life');A.equal(l.ids.size,2);A.equal(l.cards,6,'three cards each, no more');l.ends.forEach(e=>R[k][e]++);l.ids.forEach(i=>all.add(i))}const j=life(n,22,()=>n%3,false);A.equal(j.ends.length,2)}
A.equal(all.size,X.ID.length,'every one comes to somebody');const win=k=>R[k][2]/R[k].reduce((a,b)=>a+b);A.ok(win('strong')>.55&&win('weak')<.15,'ability decides '+win('strong')+' '+win('weak'));
A.ok(life(3,15,(s)=>s.a.findIndex(w=>typeof w[1]==='number')>=0?2:0).ends.every(e=>e===1),'paying always gets through');
A.ok(X.chance({law:50,stress:90},'law',50)<X.chance({law:50,stress:20},'law',50));
console.log(`crisis tests passed · ${X.ID.length} kinds · turned round: strong ${Math.round(win('strong')*100)}% weak ${Math.round(win('weak')*100)}%`);
