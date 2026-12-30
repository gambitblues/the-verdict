/* v16.12 the tablet: real news is sourced and in its month, the years after 2026 are never empty and never repeat, and nobody writes the same thing twice in a row. Run: node tests/phone.test.cjs */
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),P=require('../phone.js'),{D,ym}=P,W=require('../wager.js');
const doc=fs.readFileSync(path.join(__dirname,'../docs/REAL_EVENTS.md'),'utf8');
for(const f of D.FACT){assert.ok(doc.includes(f[5]),'no source in REAL_EVENTS: '+f[3]);assert.ok(doc.includes(`${f[0]}.${f[1]} | ${f[3]}`),'the document says otherwise: '+f[3]);assert.ok(f[3].length<=24,f[3]);assert.ok(f[4].length<=150,f[4])}
const all=JSON.stringify(D);assert.ok(!/확률|[0-9]+ ?% ?확률/.test(all));for(const w of ['아내','남편','오빠','누나 ','언니'])assert.ok(!all.includes(w),'a word that tells man from woman: '+w);
/* messages: three answers, short enough for a bubble */
for(const t of D.TALK){assert.equal(t[4].length,3,t[3]);assert.ok(t[3].length<=60,t[3]);assert.equal(new Set(t[4].map(r=>r[0])).size,3);for(const r of t[4])assert.ok(r[0].length<=22&&r[1].length<=44,r.join(' / '))}
for(const f of D.FACT)if(f[6])for(const r of f[6][1])assert.ok(f[6][1].length===3&&r[0].length<=22&&r[1].length<=44,r.join('/'));
for(const [k,L] of Object.entries(D.HOW))assert.ok(L.length>=5,k);
/* the past: Lehman in September 2008, the virus in 2020, nothing before its month, no result of a bet still to be asked */
const o=(now,seen=[])=>({seed:7,bet:7,seen,now,econ:()=>null}),T=(y,m,now=ym(y,m))=>P.newsAt(ym(y,m),o(now)).map(x=>x.t);
assert.ok(T(2008,9).some(t=>/리먼/.test(t)));assert.ok(T(2020,1).some(t=>/코로나/.test(t)));assert.ok(!T(2010,7).includes('남아공 월드컵 우승'),'the result is not told while it may still be asked');assert.ok(T(2010,7,ym(2011,3)).includes('남아공 월드컵 우승'));
let quiet=0,run=0;for(let n=ym(2005,3);n<P.FIRST;n++){const k=P.newsAt(n,o(n+20)).length;run=k?0:run+1;quiet=Math.max(quiet,run)}assert.ok(quiet<=9,'months without news '+quiet);
/* the years nobody knows: forty lives */
let least=1e9;for(let s=1;s<=40;s++){const seen=new Map();let c=0;for(let n=P.FIRST;n<ym(2052,3);n++){const x=P.socAt(n,s);if(!x)continue;c++;assert.ok(x[0]<=P.yearOf(n),'too early: '+x[2]);assert.ok(P.yearOf(n)-x[0]<=9,'too late: '+x[2]);assert.ok(!seen.has(x[2]),'twice: '+x[2]);seen.set(x[2],1)}least=Math.min(least,c)}
assert.ok(least>=44,'stories in a life '+least);
/* somebody always has something to say, and it is new */
const rows=[];for(const who of ['f','p','m','d','l'])for(const when of who==='f'?['h','u','w']:who==='p'?['w']:['u','w']){const used=[];let n=0;for(let i=0;i<60;i++){const l=P.lineFor({who,when,mon:i%12+1,age:when==='w'?26+Math.floor(i/1.5):20,used},3,i);if(l==null)break;assert.ok(!used.includes(l));used.push(l);n++}rows.push(`${who}${when} ${n}`);assert.ok(n>=(when==='h'?4:when==='u'?2:5),who+when+n)}
console.log(`phone tests passed · ${D.FACT.length} real news + ${W.PAST.length} matches · ${least}+ made-up stories a life · longest quiet ${quiet} months · lines ${rows.join(', ')}`);
