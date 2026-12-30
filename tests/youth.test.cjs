/* v16.11 how one was as a student goes on: five kinds, each reachable, none decided before it is lived. Run: node tests/youth.test.cjs */
const A=require('node:assert/strict'),Y=require('../youth.js'),N=require('../nature.js'),C=require('../circle.js'),F=require('../folk.js'),D=require('../uni.js');
for(const k of N.KINDS)A.ok(Y.WAY[k],k);for(const m of [...Object.values(Y.WAY),...Object.values(Y.DEED)])for(const k in m)A.ok(Y.KEYS.includes(k),k);
for(const k of Y.KEYS){const t=Y.TYPE[k];for(const x of ['n','s','w','m','c','t'])A.ok(t[x]&&!/[{}—]|undefined/.test(t[x]),k+x);for(const id of Y.LIKE[k])A.ok(C.PEOPLE[id],id)}
for(const id in C.PEOPLE)if(!/^(duchan|haerin|junseo|yuri|taeung|daeun|gipyo|saebom|seoha)$/.test(id)&&!Y.KEYS.some(k=>Y.LIKE[k].includes(id)))console.log('nobody calls',id);
/* who lives one way becomes that; who did nothing is nobody yet */
const add=(c,k,n)=>{for(const x in Y.DEED[k])c[x]=(c[x]||0)+Y.DEED[k][x]*n;return c};A.equal(Y.kinds({},{}),null);
for(const [k,d,w] of [['desk',['study','hear'],'goal'],['people',['map','friend','home'],'care'],['street',['work','body'],'bold'],['eye',['news','look'],'check'],['front',['stage','map'],'frank']]){const c={};for(const x of d)add(c,x,14);A.equal(Y.kinds(c,{[w]:30})[0],k,k+' '+Y.kinds(c,{[w]:30}))}
/* lives lived without a plan are not all the same */
const n={};for(let s=0;s<4000;s++){const c={},na={},u=(...a)=>D.hash(s,...a),L=['study','hear','map','home','work','body','news','rest','friend'],lean=L[Math.floor(u('l')*L.length)];for(let i=0;i<75;i++)add(c,u('a',i)<.25?lean:L[Math.floor(u('b',i)*L.length)],1);for(let i=0;i<9;i++)add(c,'stage',u('s',i)<.35?1:0);for(let i=0;i<110;i++){const w=N.KINDS[Math.floor(u('w',i)*N.KINDS.length)];na[w]=(na[w]||0)+1}const k=Y.kinds(c,na)[0];n[k]=(n[k]||0)+1}
for(const k of Y.KEYS)A.ok(n[k]/4000>.07&&n[k]/4000<.42,k+' '+JSON.stringify(n));
/* the second eye is half an eye; without a school there is none */
A.equal(Y.weight('eye',{k:['eye','desk']}),1);A.equal(Y.weight('desk',{k:['eye','desk']}),.5);A.equal(Y.weight('front',{k:['eye','desk']}),0);A.equal(Y.weight('eye',null),0);
/* a guide and no more: a few points for the way that suits, ten for the look that suits */
for(const k of Y.KEYS)for(const w of ['hit','show','deal'])A.ok(Y.suit(w,{k:[k,'desk']})<=4);A.equal(Y.look('paper',{k:['desk','eye']}),10);
/* and the people met over a life lean one's way, without shutting out the rest */
const met=k=>{let a=0,all=0;for(let s=0;s<300;s++){const yo={k:[k,'none']},d=[];for(let r=10;r<200&&d.length<4;r+=30){const id=F.nextFolk(s,r,d,r,id=>Y.near(id,yo));if(id){d.push(id);all++;a+=Y.LIKE[k].includes(id)}}}return a/all},none=k=>{let a=0,all=0;for(let s=0;s<300;s++){const d=[];for(let r=10;r<200&&d.length<4;r+=30){const id=F.nextFolk(s,r,d,r);if(id){d.push(id);all++;a+=Y.LIKE[k].includes(id)}}}return a/all},o=[];
for(const k of Y.KEYS){const x=met(k),z=none(k);o.push(`${k} ${Math.round(z*100)}→${Math.round(x*100)}%`);A.ok(x>z*1.25&&x<.9,k+' '+z+' '+x)}
console.log('youth tests passed · '+JSON.stringify(n)+' · who is met: '+o.join(', '));
