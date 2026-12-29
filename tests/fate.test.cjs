/* v16.6 the years that turn over: one large bet, what follows a fall, what follows a fortune. Run: node tests/fate.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),F=require('../fate.js'),M=require('../month.js'),C=require('../circle.js'),K=require('../kin.js'),B=require('../book.js'),Fk=require('../folk.js'),Mo=require('../more.js'),Mk=require('../market.js');
/* the bets: never fair, never hopeless, and something on the table in every year of the later career */
for(const b of F.BIG){A.equal(b.length,11,b[0]);A.ok(fs.existsSync(`${__dirname}/../art/people/${b[3][2]}.webp`),b[0]);for(const i of [20,50,80,95]){const p=F.chance(b,i),ev=p*b[7]+(1-p)*F.REST;A.ok(p>=.1&&p<=.42);if(i<=50)A.ok(ev>(i<50?.55:.8)&&ev<1.01,`${b[0]} ${ev.toFixed(2)}`);A.ok(ev<1.35,`${b[0]} at ${i}: ${ev.toFixed(2)}`)}A.ok(F.chance(b,80)>F.chance(b,40),'an eye for it helps')}
for(let y=2020;y<2050;y++)A.ok(F.BIG.filter(b=>y>=b[1]&&y<b[2]).length>=3,'something large in '+y);
for(const y of [2014,2025,2040])for(let s=0;s<50;s++){const id=F.offer(s,y,[]);const b=id&&F.BIG.find(b=>b[0]===id);A.ok(!b||y>=b[1]&&y<b[2])}
/* a life of them */
const life=(s,share)=>{let cash=60000,m=F.FIRST,done=[],low=0;while(m<478){const y=2012+m/12,id=F.offer(s,y,done);if(id){const b=F.BIG.find(b=>b[0]===id),a=cash*share,ok=F.hash(s,'x',id)<F.chance(b,55);done.push(id);const was=cash;cash+=a*((ok?b[7]:F.REST)-1);if(cash<was*.4)low++}m+=F.gapOf(s,done.length);cash+=9000}return {cash,low,n:done.length}};
const run=share=>Array.from({length:600},(_,s)=>life(s,share)),q=(L,p)=>L.map(x=>x.cash).sort((a,b)=>a-b)[Math.floor(L.length*p)],no=run(0),third=run(.34),all=run(1),say=L=>[.1,.5,.9].map(p=>(q(L,p)/10000).toFixed(1)+'억').join(' / ');
console.log('안 거는',say(no),'· 3분의 1',say(third),'· 늘 전부',say(all),'· 한 번은 다 잃은 사람',Math.round(all.filter(x=>x.low).length/6)+'%');
A.ok(q(all,.5)<q(no,.5)*.6,'all of it, every time, is the road down');A.ok(q(third,.9)>q(no,.9)*1.5,'and now and then the other road');A.ok(q(third,.5)<q(no,.5)&&q(third,.5)>q(no,.5)*.6);A.ok(all.filter(x=>x.low).length>500);const n=no.reduce((a,x)=>a+x.n,0)/600;A.ok(n>=3&&n<=6,'a handful in a life '+n);
/* when a life counts as fallen or risen */
A.ok(F.fell(3000,30000,400)&&!F.fell(20000,30000,400)&&!F.fell(100,900,400));A.ok(F.rose(200000,20000,400)&&!F.rose(60000,40000,400)&&!F.rose(250000,180000,400));
/* every chapter in every state: no hole in the words, three ways at least, one of them free */
const ways=[{},{told:1},{hid:1},{loud:1},{found:1},{pub:1},{roam:1},{stay:1},{kept:1},{how:'lotto'}],said=[];
for(const L of [F.LOW,F.WIN]){A.equal(L.length,L===F.LOW?F.LOWS.length:F.WINS.length);for(const c of L){A.ok(c[2].length>=3&&c[2].length<=4);A.ok(c[2].some(o=>!(o[3]?.won<0||o[3]?.share||o[3]?.go)));for(const f of ways){const t=F.val(c[1],f);A.match(t,/‖.+\?$/);A.equal(new Set(c[2].map(o=>F.val(o[0],f))).size,c[2].length);for(const o of c[2]){for(const x of [F.val(o[0],f),F.val(o[1],f)]){A.ok(x&&!/undefined|\{|NaN/.test(x),x);said.push(x)}for(const k in o[2])A.ok(k==='stress'||M.STAT[k],k)}said.push(t)}}}
for(const t of [...said,...F.BIG.flat().filter(x=>typeof x==='string')])A.ok(!/에 대한|를 통해|로 인해|할 필요가|—|아내|남편/.test(t),t);
/* the later years are not a repeat of the earlier: new things to live through in each ten years */
const from=(L,a,b)=>L.filter(x=>x[0]>=a&&x[0]<b).length,ten=[0,120,240,360,480],row=(n,L,min)=>{const r=ten.slice(0,4).map((a,i)=>from(L,a,ten[i+1]));console.log('  '+n.padEnd(8),r.join(' · '));r.slice(2).forEach((x,i)=>A.ok(x>=min[i],n+' in the '+(i+3)+'th ten years: '+x))};
row('가족·친구',K.SC.map(s=>s.m),[8,3]);row('계산서',B.BILL.map(b=>b.m),[9,4]);
const years=[[2012,2022],[2022,2032],[2032,2042],[2042,2052]],G=fs.readdirSync(`${__dirname}/../shorts`).filter(f=>f.endsWith('.js')).flatMap(f=>require('../shorts/'+f)).map(r=>r[9].y||0);A.ok(G.filter(y=>y>=2028).length>=12);
let met=[0,0];for(let s=0;s<80;s++){const d=[];let at=5;for(let r=1;r<478;r++)if(r>=at){const x=Fk.nextFolk(s,r,d);if(x){d.push(x);met[+(r>=240)]++}at=r+(x?Fk.gapOf(r):8)}}A.ok(met[1]/80>=4,'somebody new after the twentieth year: '+met[1]/80);
A.ok(Object.values(Mk.DFROM).filter(y=>y>=2027).length>=8);for(const id in Mk.DFROM)A.ok(Mk.DAYS.some(d=>d[0]===id),id);
for(const k in Mo.ACT)A.ok(Mo.ACT[k].filter(s=>{const w=Mo.tag(s);return w&&(w.y?.[0]>=2028||w.age?.[0]>=48||w.kid?.[0]>=20)}).length>=2,k+': something only the later years have');
console.log(`fate tests passed · ${F.BIG.length} bets · ${F.LOW.length+F.WIN.length} chapters`);
