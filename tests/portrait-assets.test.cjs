/* The painted faces (tests/cut-faces.py): every one there, one size, in the offline list. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const dir=path.join(__dirname,'..','art','people'),expected=[];
const add=(prefix,n)=>{for(let i=0;i<n;i++)expected.push(prefix+i+'.webp')};
for(const sex of ['f','m']){
 for(const band of [1,2,3])add(sex+band+'-',{f1:18,f2:35,f3:18,m1:18,m2:35,m3:18}[sex+band]);
 add('j-'+sex,3);add('l-'+sex,sex==='m'?11:8);add('c-'+sex,3);
}
add('s-',12);
assert.equal(expected.length,185);
assert.deepEqual(fs.readdirSync(dir).filter(f=>f.endsWith('.webp')&&!f.startsWith('h-')).sort(),expected.sort());
const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');
const precache=vm.runInNewContext(sw+'\nPORTRAITS',{self:{addEventListener(){}}});
assert.deepEqual(Array.from(precache).filter(x=>x.startsWith('./art/people/')).sort(),expected.map(x=>'./art/people/'+x));
for(const x of precache)assert.ok(fs.existsSync(path.join(__dirname,'..',x)),x);   // the judge's own faces too
function dimensions(buf){
 assert.equal(buf.toString('ascii',0,4),'RIFF');
 assert.equal(buf.toString('ascii',8,12),'WEBP');
 assert.equal(buf.readUInt32LE(4)+8,buf.length);
 switch(buf.toString('ascii',12,16)){
  case 'VP8 ':return [buf.readUInt16LE(26)&16383,buf.readUInt16LE(28)&16383];
  case 'VP8L':{const bits=buf.readUInt32LE(21);return [(bits&16383)+1,((bits>>>14)&16383)+1]}
  case 'VP8X':return [buf.readUIntLE(24,3)+1,buf.readUIntLE(27,3)+1];
  default:throw Error('Unknown WebP header');
 }
}
for(const file of expected)assert.deepEqual(dimensions(fs.readFileSync(path.join(dir,file))),[320,320],file);
for(const f of ['f-u','f-w','f0','f1','f2','m-u','m-w','m0','m1','m2'])assert.deepEqual(dimensions(fs.readFileSync(path.join(dir,'..','judge',f+'.webp'))),[400,400],f);
console.log('PASS 185 precached 320×320 faces, ten of the player');
