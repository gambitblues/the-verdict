/* v1.10 the people outside while I am in uniform, and who is never sent. Run: node tests/service-life.test.cjs */
const A=require('node:assert/strict'),V=require('../service_life.js'),{LIFE,hash}=V;
const E=(o={})=>({p:0,love:null,wed:false,mom:true,dad:true,mate:null,debt:0,body:45,hp:80,home:1,...o});
A.equal(new Set(LIFE.map(s=>s.id)).size,LIFE.length);
for(const s of LIFE)for(const p of [0,1,2]){const t=V.val(s.t,E({p}));A.ok(t.length<=150,s.id+t.length);A.ok(s.o.length>=2&&s.o.length<=4);A.equal(new Set(s.o.map(o=>o[0].split('‖')[1])).size,s.o.length,s.id);for(const o of s.o){A.match(o[0],/^.{2,26}‖(goal|ask|hide|care|rule|check|bold|gain|ease|frank)$/,o[0]);for(const x of [t,s.q,o[1]])A.ok(!/아내|남편|오빠|누나|언니|확률|—|undefined|\{(?![NP])/.test(x),s.id+x);for(const k in o[3])A.ok(['love','mate','jaeha','haneul','won','debt','seed','part'].includes(k))}/* something there is always free to take */A.ok(s.o.some(o=>!(o[3].won<0)))}
/* five lives: only who is there comes, nobody twice, never two months running, and no half year without anybody */
const WHO={혼자:{},연인:{love:'x',mate:'m'},결혼:{love:'x',wed:true,debt:300},'빚이 있는 집':{debt:500,mate:'m'},'엄마와 둘':{dad:false}},avg={};
for(const k in WHO){let n=0,gap=0;for(let sd=1;sd<=500;sd++){const m={},e=E(WHO[k]);let last=0,c=0;for(let q=0;q<36;q++){const id=V.due(sd,q,m,e);if(!id)continue;const s=LIFE.find(s=>s.id===id);A.ok(V.there(s,e),k+id);A.ok(!(m.ls||[]).includes(id));if(c)A.ok(q-last>=2);gap=Math.max(gap,q-last);(m.ls??=[]).push(id);m.lw=q;last=q;c++}n+=c}avg[k]=+(n/500).toFixed(1);A.ok(gap<=12,k+' gap '+gap)}
console.log('3년 동안 찾아온 일',JSON.stringify(avg));for(const k in avg)A.ok(avg[k]>=6&&avg[k]<=15,k+avg[k]);
/* the medical: most go; a tired body less often; whoever hides it goes; who pays never does and it is buried */
const rate=(e,say)=>{const o={2:0,4:0,5:0};for(let s=1;s<=4000;s++)o[V.grade(s,e,say)]++;return [o[5]/4000,o[4]/4000]},ok=rate(E(),'true'),worn=rate(E({body:28,hp:30}),'true');console.log('면제·4급 · 보통',ok,'· 지친 몸',worn);A.ok(ok[0]>.02&&ok[0]<.06&&ok[1]>.1&&ok[1]<.17);A.ok(worn[0]>ok[0]*2&&worn[0]<.25);A.deepEqual(rate(E({body:20,hp:10}),'fine'),[0,0]);A.equal(rate(E(),'dodge')[0],1);
for(let s=1;s<400;s++)for(const e of [E(),E({dad:false,home:0})]){const L=V.ASK(s,e);A.ok(L.length>=2&&L.length<=4);A.equal(new Set(L.map(x=>x[0].split('‖')[1])).size,L.length);A.equal(L.some(x=>x[1]==='home'),!e.dad);for(const [,k] of L)A.equal(V.grade(s,e,k)===5,!!V.why(s,e,k))}
console.log('service life tests passed');
