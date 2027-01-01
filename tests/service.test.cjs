/* v1.9 three years as a law officer: a hundred cases, thirty-six in a life, no case twice; the papers decide, and who reads does better than who guesses or who believes what looks bad. Run: node tests/service.test.cjs */
const A=require('node:assert/strict'),V=require('../service.js'),L=V.D.CASE,fs=require('fs');
A.equal(L.length,100);A.equal(new Set(L.map(c=>c.id)).size,100);A.equal(new Set(L.map(c=>c.t)).size,100);A.deepEqual([0,1,2].map(w=>L.filter(c=>c.w===w).length),[30,30,40]);A.ok(new Set(L.map(c=>c.law)).size>=60);
const src=fs.readFileSync(__dirname+'/../docs/ARMY_CASES.md','utf8');
for(const c of L){A.equal(c.c.length,4,c.id);A.deepEqual(c.c.map(x=>x.length),[2,3,2,3],c.id);A.notEqual(c.c[1][1],c.c[1][2]);A.notEqual(c.c[3][1],c.c[3][2]);A.match(c.s,/^[남여?]{2}$/);A.ok(src.includes('`'+c.id+'`'),'where it came from: '+c.id);
 for(const s of [c.t,c.law,c.h,c.p,c.d,c.g,c.n,...c.c.flat()]){A.ok(s&&s.length<=110,c.id+s);A.ok(!/아내|남편|오빠|누나|언니|확률|—|undefined/.test(s),c.id+': '+s);A.ok(!/\{(?![AB](\||\}))/.test(s),s);A.ok(!/\{[AB]\}(이|가|은|는|을|를|와|과|도|인)[ ,.“]/.test(s.replace(/\{[AB]\}[와과] \{[AB]/g,'')),c.id+' particle: '+s)}
 /* whoever did it to somebody's body is a man and somebody else in the other truth: what happened to {B} happened */
 if(/추행|강간|불법촬영/.test(c.law)){A.equal(c.s[0],'남');if(c.law!=='불법촬영')A.match(c.n,/정말 당/)}}
/* in every life: no case twice, both answers as often, the two chairs */
for(let s=1;s<=400;s++)for(const w of [0,1,2]){const D=V.deck(s,w);A.equal(D.length,36);A.equal(new Set(D.map(c=>c.id)).size,36);A.ok(w===1?D.every(c=>c.w===2):D.every(c=>c.w<2)&&D.filter(c=>c.w===(w===2?1:0)).length===24);const g=D.map((_,q)=>V.truth(s,q));A.equal(g.reduce((a,b)=>a+b),18);const r=D.map((_,q)=>V.role(s,w,q)).join('');A.match(r,w===1?/^c{36}$/:/^p{12}d{12}(pd|dp){6}$/);
 let near=0;for(let i=1;i<36;i++)if(D[i].law===D[i-1].law)near++;A.ok(near<=2,'the same charge running '+near)}
/* the season on the page and the season of the case */
{let off=0,n=0;for(let s=1;s<=300;s++)for(const w of [0,1,2])V.deck(s,w).forEach((c,q)=>{const m=V.monthOf(c);if(!m)return;n++;if(((q+3)%12+1-m+12)%12>3)off++});console.log('철이 안 맞는 사건',(off/n*100).toFixed(1)+'%');A.ok(off/n<.06,off/n)}
/* who does what: opens the paper that fits and reads · opens anything and reads only the loud one · guesses */
const run=f=>{let ok=0,n=0;for(let s=1;s<=300;s++)for(let q=0;q<36;q++){const w=s%3,r=V.role(s,w,q),g=V.truth(s,q),O=V.order(s,q);n++;ok+=V.right(r,g,f(r,g,O,V.hash(s,q,'z')))}return ok/n},hard=(r,guilty)=>r==='p'?+guilty:+!guilty;
const reads=run((r,g,O)=>O.slice(0,2).some(i=>i!==2)?hard(r,g):0),loud=run(r=>hard(r,1)),guess=run((r,g,O,u)=>u<.5?1:0);A.ok(reads>.95);A.ok(Math.abs(loud-.5)<.02&&Math.abs(guess-.5)<.03);
for(const r of 'pdc')for(const a of [0,1])for(const g of [0,1]){const E=V.END[r+a+g];A.ok(E.length>=3);for(const x of E)A.ok(x.length<90&&!/undefined/.test(x));A.ok(E.includes(V.endOf(5,7,r,a,g)))}
/* what it gives: more to who did better, nothing to who handed it all on */
const Y=(k,n=12)=>Array.from({length:n},(_,i)=>'d'+(i<k?1:0)),G=V.gains;A.ok(G(Y(11)).law>G(Y(4)).law&&G(Y(11)).insight>G(Y(4)).insight&&G(Y(11)).stress<G(Y(3)).stress);A.deepEqual(G(Array(12).fill('-')),{law:0,insight:0,heart:0,stress:-8});A.ok(Object.values(G(Y(12))).every(v=>v<=20));
A.equal(V.bonus([...Array(12).fill('p1')],'pros'),5);A.equal(V.bonus([...Array(12).fill('p0')],'pros'),0);A.equal(V.bonus(Array(36).fill('c1'),'law'),5);A.equal(V.bonus(undefined,'pros'),0);
console.log('service tests passed · reads',reads.toFixed(2),'loud',loud.toFixed(2),'guesses',guess.toFixed(2));
