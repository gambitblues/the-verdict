/* Check the content tables against the actual offline asset paths. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createHash}=require('node:crypto');
const M=require('../market'),O=require('../offices'),S=require('../shelf'),G=require('../gear'),B=require('../book');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f));
const context={self:{}};
vm.runInNewContext(read('art/painted.js').toString(),context);
const manifest=new Set(context.self.VERDICT_ART);
const hashes=new Set();
function check(folder,entries,count){
 assert.equal(new Set(entries).size,count,folder);
 for(const key of entries){
  const id=folder+'/'+key;
  assert.ok(manifest.has(id),id+' absent from offline manifest');
  const bytes=read('art/'+id+'.webp');
  assert.equal(bytes.toString('ascii',8,12),'WEBP',id);
  const hash=createHash('sha256').update(bytes).digest('hex');
  assert.ok(!hashes.has(hash),id+' duplicates another image');
  hashes.add(hash);
 }
}
for(const [category,n] of Object.entries({bag:14,watch:13,car:30,ring:7}))
 assert.equal(M.GOODS.filter(g=>g[1]===category).length,n);
check('catalog',M.GOODS.concat(M.DRINKS).map(v=>v[0]),88);
check('item',[...S.IDS,...Object.keys(G.GEAR).flatMap(k=>G.TIER.map((_,i)=>k+'-'+i))],84);
check('office',Object.keys(O.COURT),16);
check('trip',B.WAY.map(d=>d.id),24);
const originalHomes=M.HOMES.filter(x=>/-(apt|off|villa)$/.test(x));
const originalBuildings=O.IDS.filter(x=>/-[012]$/.test(x));
check('residence',originalHomes,204);
check('building',originalBuildings,30);
check('catalog',M.KI.slice(3).map(x=>'home-'+x),6);
check('catalog',O.KIND.slice(3).map((_,i)=>'bld-'+(i+3)),5);
for(const id of M.HOMES)assert.ok(manifest.has('residence/'+id)||manifest.has('catalog/home-'+id.split('-')[1]),id);
for(const id of O.IDS)assert.ok(manifest.has('building/'+id)||manifest.has('catalog/bld-'+O.parse(id)[1]),id);
console.log('PASS: 172 items, '+O.IDS.length+' buildings, 16 offices, '+M.HOMES.length+' homes and 24 destinations');
