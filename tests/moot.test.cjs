/* v16.15 the eight practice trials: 3 · 3 · 2 in an order of its own, every record readable, and reading two beside each other beats guessing. Run: node tests/moot.test.cjs */
const A=require('assert/strict'),M=require('../moot.js'),{D}=M;
A.equal(D.CASE.length,16);A.equal(new Set(D.CASE.map(c=>c.id)).size,16);A.equal(D.NIGHT.length,8);
const say=[];for(const c of D.CASE){A.equal(c.c.length,5,c.id);A.ok(Array.isArray(c.c[1].x)&&Array.isArray(c.c[3].x)&&c.c[1].x[0]!==c.c[1].x[1],c.id);for(const i of [0,2,4])A.equal(typeof c.c[i].x,'string',c.id+' the same in both truths');A.ok(c.c[4].w,c.id+' somebody who is sure');A.equal(c.k.length,2);
 for(const s of [c.t,c.h,c.p,c.d,c.g,c.n,...c.k,...c.c.flatMap(x=>[x.t,...[].concat(x.x),...[].concat(x.y)])]){A.ok(s&&s.length<=120,c.id+': '+s);A.ok(!/undefined|아내|남편|오빠|누나|언니|확률|—/.test(s),c.id+': '+s);A.ok(!/\{[^AB]/.test(s),s);say.push(s)}}
A.equal(new Set(D.CASE.map(c=>c.law)).size>=12,true,'many kinds');
const orders=new Set(),sets=new Set();for(let s=1;s<=400;s++){const R=M.roles(s);A.equal(R.join('').split('').sort().join(''),'dd'+'jjj'+'ppp');A.ok(!/(.)\1\1/.test(R.join('')),R.join(''));orders.add(R.join(''));const C=M.cases(s);A.equal(new Set(C).size,8);sets.add(C.slice().sort().join());A.equal(M.truths(s).reduce((a,b)=>a+b,0),4)}
A.ok(orders.size>120,'orders '+orders.size);A.ok(sets.size>300,'sets '+sets.size);
/* every way an evening may go has its words */
const K=new Set();for(const r of 'jpd')for(const g of [0,1])for(const say of [0,1])for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)for(const seen of [[a,b],[0,1,2,3,4]]){const j=M.judged({r,g,say,use:[a,b],seen});A.ok(D.END[r][j.k],r+j.k);A.ok(D.FATE[j.fate]||['tried','lost'].includes(j.fate),j.fate);K.add(r+j.k);if(j.k==='s')A.ok(j.ok&&M.strong([a,b]))}
A.equal(K.size,12);
/* three people sit eight evenings, a thousand times: one who reads, one who believes whoever is sure, one who guesses */
const run=(name,f)=>{let ok=0,n=0,s=0;for(let sd=1;sd<=1000;sd++)for(let i=0;i<8;i++){const p=M.plan(sd,i),seen=[...M.GIVEN[p.r]],rest=[0,1,2,3,4].filter(x=>!seen.includes(x)).map(x=>[M.hash(sd,i,x,name),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);seen.push(...f.look(rest,p).slice(0,M.LOOKS[p.r]));const say=f.say(seen,p,M.hash(sd,i,'c')),j=M.judged({...p,seen,say,use:f.use(seen)});n++;ok+=j.ok;s+=j.k==='s'}return [ok/n,s/n]};
const hard=(p,guilty)=>p.r==='d'?guilty?0:1:guilty?1:0;
const reads=run('r',{look:L=>L,say:(seen,p,u)=>seen.includes(1)||seen.includes(3)?hard(p,p.g):hard(p,false),use:s=>[s.includes(1)?1:s.includes(3)?3:s[0],s.find(x=>x===0)??s.find(x=>x===3&&s.includes(1))??s.find(x=>x!==1)].filter((x,i,a)=>a.indexOf(x)===i).concat(s).filter((x,i,a)=>a.indexOf(x)===i).slice(0,2)}),
 sure=run('s',{look:L=>[...L].sort((a,b)=>(b===4||b===2)-(a===4||a===2)),say:(s,p)=>hard(p,true),use:s=>s.includes(2)&&s.includes(4)?[2,4]:s.slice(0,2)}),guess=run('g',{look:L=>L,say:(s,p,u)=>u<.5?1:0,use:s=>s.slice(0,2)});
A.ok(reads[0]>.9,'who reads '+reads);A.ok(sure[0]<.55,'who believes the loud one '+sure);A.ok(guess[0]<.6&&guess[0]>.3,'who guesses '+guess);A.ok(reads[1]>.5&&reads[1]>guess[1]*2);
/* a mark of its own: the four ways an evening ends stand in order, and a better one opens the door a little more */
A.ok(M.MARK.s[0]>M.MARK.a[0]&&M.MARK.a[0]>M.MARK.f[0]&&M.MARK.f[0]>M.MARK.x[0]);A.equal(M.markOf(['s','s','a','x']),3.38);A.equal(M.markOf([]),null);A.ok(M.suits({mseat:'j',moot:{g:['s','s']}},'judge')>M.suits({mseat:'j',moot:{g:['f','x']}},'judge'));
A.equal(M.best({j:[3,1],p:[3,3],d:[2,1]}),'p');A.equal(M.suits({mseat:'d'},'pub'),5);A.equal(M.suits({mseat:'d'},'judge'),0);
console.log(`moot tests passed · 16 records · ${orders.size} orders · right: reads ${Math.round(reads[0]*100)}% believes ${Math.round(sure[0]*100)}% guesses ${Math.round(guess[0]*100)}%`);
