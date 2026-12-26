/* v15.2 the courts' own table and rulings: right shape, right case, never a hint of the truth. Run: node tests/precedents.test.cjs */
const P=require('../precedents.js'),A=require('node:assert/strict'),fs=require('fs');
global.window=global;require('../curated_cases.js');const cur=Object.values(global.VerdictCurated.cases);
const sheets=fs.readdirSync('world-sheets/cases').map(f=>JSON.parse(fs.readFileSync('world-sheets/cases/'+f))).filter(s=>['review','ready'].includes(s.status));
const L=[...cur.map(c=>({id:c.id,charge:(c.detail||c).charge,decision:c.decision,category:c.contentPack?.category||''})),...sheets.filter(s=>!cur.some(c=>c.id===s.id)).map(s=>({id:s.id,charge:s.card.charge,category:s.card.category}))];
let g=0,crim=0,r=0;const no=[],used=new Set();
for(const c of L){const x={id:c.id,category:c.category,crim:!!c.charge,charge:String(c.charge?.name||'').replace(/^성폭력처벌법위반\((.+)\)$/,'$1')},rule=P.ruleFor(x);if(rule){r++;used.add(rule.no);if(!c.charge)A.match(rule.no,/다|므/,c.id+' '+rule.no);else A.match(rule.no,/도/,c.id)}
 if(!c.charge)continue;crim++;for(const half of [false,true]){const v=P.range(c.charge,c.id,half);if(v){A.ok(v.lo>=0&&v.hi>v.lo&&v.hi<=c.charge.max*12&&v.lo>=c.charge.min*12,c.id+JSON.stringify(v))}if(!half)v?g++:no.push(c.charge.name)}}
A.deepEqual(P.RULES.map(v=>v.no).filter(n=>!used.has(n)),[],'every ruling meets a case');A.equal(new Set(P.RULES.map(v=>v.no)).size,P.RULES.length);
for(const v of [...P.RULES,P.ILLEGAL]){A.match(v.no,/^\d{4}(도|다|므|모)\d+$/);A.match(v.date,/^\d{4}-\d\d-\d\d$/);A.ok(+v.no.slice(0,4)<=+v.date.slice(0,4));A.doesNotMatch([v.q,v.a,v.look].join(' '),/undefined|—|이 피고인|범인은/)}
for(const [re,n,base,low,high] of P.GUIDE)if(n){A.ok(re&&base[0]<base[1]);if(low)A.ok(low[1]<=base[1]&&low[0]<=base[0],n);if(high)A.ok(high[0]>=base[0]&&(high[1]==null||high[1]>base[1]),n)}
/* the published tables, as numbers */
const k=(n,min,max,id)=>{const v=P.range({name:n,min,max},id);return [v.lo,v.hi]};
A.deepEqual(k('살인',5,30),[120,192]);A.deepEqual(k('상해치사',3,30),[36,60]);A.deepEqual(k('사기',0,10),[6,18]);A.deepEqual(k('사기',0,10,'adv-cr-003'),[12,48]);A.deepEqual(k('업무상횡령',0,10),[4,16]);A.deepEqual(k('준강간',3,30),[36,60]);A.deepEqual(k('성폭력처벌법위반(카메라등이용촬영)',0,7),[8,24]);A.equal(P.range({name:'강간치상',min:5,max:30}),null);A.equal(P.range({name:'살인미수',min:2,max:30}),null);
A.equal(P.place({lo:36,hi:60},30),'light');A.equal(P.place({lo:36,hi:60},60),'in');A.equal(P.place({lo:36,hi:60},72),'heavy');
A.match(P.statFor({crim:true,side:0,category:'sexual'}),/3~5명/);A.match(P.statFor({crim:true,side:0}),/1명/);A.equal(P.statFor({crim:true,side:1}),'');A.match(P.statFor({crim:false,side:1}),/54건/);
/* the table and the source page say the same rulings */
const doc=fs.readFileSync('docs/REAL_LAW.md','utf8');for(const v of [...P.RULES,P.ILLEGAL])A.ok(doc.includes(v.no)&&doc.includes(v.date),'docs/REAL_LAW.md '+v.no);
console.log(`precedents tests passed · ${P.RULES.length} rulings on ${r}/${L.length} cases · real table on ${g}/${crim} criminal cases · without: ${[...new Set(no)].join(', ')}`);
