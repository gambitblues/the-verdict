/* v16.2 the people of my cases: whatever kind of judge or lawyer, somebody comes back all through forty years, nothing twice. Run: node tests/again.test.cjs */
const A=require('node:assert/strict'),G=require('../again.js'),M=require('../month.js'),F=require('../people_facts.js');
let n=0;const x={n:'김하늘',t:'돌아온 한 사람',b:'배의 위치 기록'},SEEDS=['hide','gift'];
for(const [k,L] of Object.entries(G.SCENE)){let y=0;for(const s of L){n++;A.ok(s[0]>=y);y=s[0];A.ok(s.length===6||s.length===7&&/^[oijnvhx]+$/.test(s[6]),k+' '+s[1]);const all=[s[1],s[2],...s.slice(3,6).flatMap(o=>o.slice(0,2))];for(const v of all){const t=G.say(v,x,s[0]);A.ok(!/[{}—]|undefined|에 대한|확인됐|나타났/.test(t),t);A.ok(t.length<170,k+' long '+t.length+': '+t)}for(const o of s.slice(3,6)){A.ok(Object.keys(o[2]).every(q=>q in M.STAT||q==='stress'));if(o[3]?.seed)A.ok(SEEDS.includes(o[3].seed))}}}
A.deepEqual(['살인','살인미수','강간','사기','강도살인'].map(G.harm),['d','v','v','','d']);
A.equal(G.say('{N|이} {N|은} {N|을} {N|과}',{n:'박서아',t:''},1),'박서아가 박서아는 박서아를 박서아와');
A.deepEqual([G.kindOf({crim:1,side:1,right:'wrong'}),G.kindOf({crim:1,side:0,right:'wrong'}),G.kindOf({crim:1,side:-1,right:'right'}),G.kindOf({crim:0,side:1,right:'wrong'}),G.kindOf({crim:1,side:.5,right:'part'})],['jail','loose','free','cw',null]);
/* forty years: careful, careless */
for(const [who,p] of [['careful',.78],['careless',.4]]){const c=[],dry=[];for(let s=1;s<120;s++){const L=[],seen=[];let at=0,k=0,last=0,mx=0;for(let m=0;m<480;m++){if(F.hash(s,'c',m)<.8){const crim=F.hash(s,'k',m)<.78,side=F.hash(s,'s',m)<.6?1:0,r=F.hash(s,'r',m)<p?'right':'wrong',kind=G.kindOf({crim,side,right:r});G.add(L,{k:kind,n:'아무개',t:'사건',m,h:['v','v','d',''][m%4],o:m+(kind==='jail'||kind==='did'?24+Math.floor(F.hash(s,'z',m)*120):0)})}
  at||=G.gap(s,0);if(m<at)continue;const v=G.pick(L,seen,m,s,k);if(!v)continue;k++;at=m+G.gap(s,k,m);A.ok(!seen.includes(v.id));seen.push(v.id);{const fl=G.SCENE[v.k][v.i][6]||'';A.ok(!(fl==='o'&&m<v.x.o)&&!(fl==='i'&&m>=v.x.o),'a prisoner is not on the bus')}v.x.last=m;mx=Math.max(mx,m-last);last=m}
  A.ok(L.length<=G.KEEP);c.push(seen.length);dry.push(Math.max(mx,480-last))}
 c.sort((a,b)=>a-b);dry.sort((a,b)=>a-b);console.log(`  ${who}: ${c[59]} people come back in forty years · longest silence ${dry[59]} months`);A.ok(c[59]>=16,who+' '+c[59]);A.ok(dry[59]<96,who+' '+dry[59])}
console.log(`again tests passed · ${n} scenes`);
