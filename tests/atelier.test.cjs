/* Run from the repository root with node --test tests/atelier.test.cjs */
const assert=require('node:assert/strict'),{test}=require('node:test');
const fs=require('node:fs'),path=require('node:path');
const studio=require('../atelier.js'),M=require('../market.js'),G=require('../gear.js'),B=require('../book.js');
const file=f=>fs.readFileSync(path.join(__dirname,'..',f));
test('relative history never samples beyond the current month, range and prior normalize independently',()=>{
 const end=2035+4/12,series=studio.series(end-10,end,t=>{
  assert.ok(t<=end);return 10+(t-end+10);
 });
 assert.equal(series.length,121);
 assert.equal(series.at(-1)[0],end);
 const full=studio.model(series);
 assert.equal(full.prev,null);assert.equal(full.delta,100);
 const v=studio.model(series,12);
 assert.equal(v.main.length,13);assert.equal(v.main[0][1],100);
 assert.equal(v.prev[0][1],100);assert.equal(v.prev.at(-1)[0],v.main[0][0]);
 assert.equal(studio.model([[1,2],[2,2]]).delta,0);
 for(const rows of [[],[[1,0],[2,1]],[[0,1],[0,1]],[[1,NaN],[2,3]]])
  assert.match(studio.quote(rows),/vc-empty/);
 assert.match(studio.quote(series),/role="slider"/);
});
test('negative, decimal, partial and over-limit input cannot silently become an order',()=>{
 for(const x of ['0','-5','3.2','3e2','10,00','1만원','1 00','2001']){
  const a=studio.amountValue(x,2000);assert.equal(a.value,0);assert.ok(a.error,x)
 }
 assert.deepEqual(studio.amountValue('1,000',1000),{value:1000,error:''});
 assert.deepEqual(studio.amountValue('',500),{value:0,error:''})
});
test('every existing product and destination has its own WebP',()=>{
 const ids=[...M.GOODS,...M.DRINKS].map(x=>x[0]).concat(Object.keys(G.GEAR));
 assert.equal(new Set(ids).size,49);
 assert.equal(new Set(M.GOODS.map(g=>g[5]+g[6])).size,M.GOODS.length);
 const art=[...ids.map(id=>'catalog/'+id),...B.WAY.map(d=>'journey/'+d.id),
 ...'boutique dealer florist luggage flea give lotto bank estate firm ledger office'.split(' ').map(id=>'catalog/'+id)];
 const hashes=new Set();
 for(const p of art){
  const b=file('art/'+p+'.webp');assert.equal(b.toString('ascii',8,12),'WEBP',p);
  assert.ok(b.length>1000,p);hashes.add(b.toString('base64'))
 }
 assert.equal(hashes.size,art.length);assert.equal(art.length,85);
 for(const id of ids)assert.ok(studio.product(id,'이름').includes('catalog/'+id+'.webp'))
});
test('student entrances, activity days and asset proportions match the supplied state',()=>{
 const student=studio.district(true,'');
 assert.doesNotMatch(student,/data-k="(?:bar|car|days|give|flea)"/);
 assert.equal(student.match(/data-action="mkGo"/g).length,3);
 assert.equal(studio.district(false,'').match(/data-action="mkGo"/g).length,8);
 assert.match(studio.calendar(['work','work','rest'],{work:'일',rest:'휴식'}),/1–2일<\/b>일/);
 assert.match(studio.allocation([['현금',25],['예금',75],['담보',-50]],String),/25%/);
 assert.equal(studio.allocation([['현금',0]],String),'')
});
test('contrast for studio text pairs is at least 4.5:1',()=>{
 const css=file('atelier.css').toString();
 const lum=h=>h.match(/../g).map(c=>parseInt(c,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 for(const [base,colors] of Object.entries({
  f5efe3:['172d24','495e52','215439','a13229','21579a'],fffdf8:['172d24','495e52','215439','a13229','21579a'],
  '1e4634':['f5efe3','e4eee7'],d9a441:['192a20'],'1e352c':['f5f5ef','ccd8d1','b8eacb','a8ceff','ffb6a6'],
  '294337':['ccd8d1','b8eacb'],'e7eee7':['495e52','215439']
 })){
  for(const c of colors){assert.ok(css.includes('#'+base)&&css.includes('#'+c));
   const [a,b]=[lum(base),lum(c)].sort((u,v)=>u-v);assert.ok((b+.05)/(a+.05)>=4.5,base+' '+c)
  }
 }
});

