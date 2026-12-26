/* v15 the sixteen years before the robe, lived 3,000 times: every road ends at the oath, every line reads, study pays.
 * Run: node tests/prologue.test.cjs */
const P=require('../prologue.js'),M=require('../month.js'),St=require('../story.js'),C=require('../campus.js'),fs=require('fs'),A=require('node:assert/strict');
const stat={};let bad=new Set();const seenCh=new Set();
for(let n=0;n<3000;n++){let h=(n*2654435761)>>>0;const r=k=>{h=Math.imul(h^h>>>15,2246822507)>>>0;return h%k};const st=P.start(),f={},done=[],log={},fields={};const studious=n%3;
 for(let t=0;t<P.TURNS;t++){let c;const cx=()=>Object.assign({},f,{_:st});let g=0;while((c=P.next(t,done,cx()))){if(++g>6){bad.add('many chapters at '+t+' '+JSON.stringify(f))}const x=cx(),w=P.val(c.who,x),src=w[2].startsWith('img:')?'art/'+w[2].slice(4)+'.jpg':'art/people/'+w[2]+'.webp';if(!fs.existsSync(src))bad.add(src);
   const ok=c.a.filter(o=>!o[3]||Object.entries(o[3].need).every(([k,v])=>st[k]>=v)),o=ok[r(ok.length)],fx=P.val(o[2],x);for(const z of [P.val(c.t,x),P.val(o[0],x),P.val(o[1],x)])if(!z||/undefined|null|NaN|[{}]/.test(z))bad.add(c.id+': '+z);if(/^exam|bar/.test(c.id))(stat['법리 '+c.id+(studious?' 공부':' 놈')]??=[]).push(st.law);done.push(c.id);seenCh.add(c.id);M.change(st,fx,M.YOUNG.tale);St.flags(f,fx)}
  const ph=P.phase(t,f);if(t<16){const L=C.offer(t,ph,n),pk=[];for(const c of [...L].sort((a,b)=>studious?(b.fx.law||0)-(a.fx.law||0):C.hash(n,t,a.id)-C.hash(n,t,b.id)))if(pk.length<C.limit(ph)&&!C.clash(pk,c))pk.push(c);if(pk.length<C.limit(ph))bad.add('cannot fill the timetable '+n+':'+t);const got=[];for(const {c,ok} of C.enrol(pk,t,n)){const x=ok?c:C.instead(c,[...pk,...got],t,n);if(!x){bad.add('no seat left');continue}got.push(x);M.change(st,x.fx,M.YOUNG.course);if(x.f)fields[x.f]=(fields[x.f]||0)+1}}
  const gr=ph==='univ'?'u':ph==='work'?'w':'p';let ap=4+Math.floor(st.body/25)-(st.stress>=70?1:0);const used={};for(let k=0;k<9&&ap>0;k++){const L=P.CARDS.filter(c=>!used[c.id]&&c.cost<=ap&&(!c.love||f.lover)&&(c.talk||c.s?.[gr]));if(!L.length)break;const c=(studious&&!used.study&&L.find(c=>c.id==='study'))||(st.stress>50&&L.find(c=>c.id==='rest'))||L[r(L.length)];used[c.id]=1;ap-=c.cost;if(c.talk){M.change(st,{insight:3,law:2},M.YOUNG.card);continue}const s=c.s[gr][(log[c.id]=(log[c.id]||0)+1)%c.s[gr].length],o=s[1+r(2)];M.change(st,o[2],M.YOUNG.card);St.flags(f,o[2])}
  st.stress=M.clamp(st.stress+(st.stress>=90?-30:M.YOUNG.drift))}
 for(const id of ['grad','oath','job','first','dad'])if(!done.includes(id))bad.add('missing '+id+JSON.stringify(f));
 const k=(studious?'공부함 ':'놈 ')+(f.late?'늦은 로스쿨':f.way===2?'로스쿨':f.retry?'재시 합격':'사시 합격');stat[k]=(stat[k]||0)+1;const mj=C.major(fields);if(!mj)bad.add('no specialty after 16 terms');else(stat.mj??={})[mj]=(stat.mj[mj]||0)+1;(stat.st??=[]).push(st);stat.love=(stat.love||0)+(f.married?1:0);stat.ch=(stat.ch||0)+done.length}
A.deepEqual([...bad].slice(0,10),[]);A.deepEqual(P.PRE.filter(c=>!seenCh.has(c.id)).map(c=>c.id),[],'every chapter is reached by someone');
const of=(a,b)=>(stat[a+' '+b]||0),rate=a=>of(a,'사시 합격')/(of(a,'사시 합격')+of(a,'재시 합격')+of(a,'늦은 로스쿨'));A.ok(rate('공부함')>rate('놈')+.25,'study pays: '+rate('공부함')+' / '+rate('놈'));A.ok(of('놈','늦은 로스쿨')>0);
const avg=k=>stat.st.reduce((a,s)=>a+s[k],0)/stat.st.length;for(const k of ['insight','law','heart','body'])A.ok(avg(k)>30&&avg(k)<80,k+' '+avg(k));
A.equal(P.ageAt(0),19);A.equal(P.ageAt(P.TURNS-1),34);A.equal(P.term(0),'2011년 봄');A.equal(P.term(23),'2026년');
for(const c of P.CARDS)if(c.s)for(const g of ['u','p','w'])for(const [x,...o] of c.s[g]){A.ok(x&&o.length===2);for(const [l,r,fx] of o)A.ok(l&&r&&Object.keys(fx).length)}
A.equal(Object.keys(stat.mj).length,6,'every specialty is somebody\'s');
for(const [id,q] of Object.entries(C.PEOPLE)){A.ok(fs.existsSync('art/people/'+q[2]+'.webp'),id);A.equal(q[5].length,3);let on=0;for(const g of ['u','p','w'])on+=C.PLACES[g].filter(x=>x[3].includes(id)).length;A.ok(on>=1,id+' can be met')}
for(const c of [...C.COURSES,...C.SEMINAR]){A.ok(!c.f||C.FIELD[c.f],c.n);A.ok(!c.who||C.PEOPLE[c.who],c.n)}
A.deepEqual(C.offer(3,'univ',7),C.offer(3,'univ',7));A.equal(C.major({crim:2}),null);A.equal(C.major({crim:2,tech:3}),'tech');A.ok(C.inField('crim','homicide')&&!C.inField('crim','family')&&!C.inField(null,'family'));
for(const c of P.TALKS)A.equal(c.length,6);
console.log(`prologue tests passed · ${P.PRE.length} chapters · first try ${Math.round(rate('공부함')*100)}% with study, ${Math.round(rate('놈')*100)}% without · ${Math.round(stat.love/30)}% married · law ${avg('law').toFixed(0)} · ${JSON.stringify(stat.mj)}`);
