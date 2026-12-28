/* Run after merging the art pack. Requires libwebp's dwebp on PATH. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const dir=path.join(__dirname,'..','art','people'),expected=[];
const add=(prefix,n)=>{for(let i=0;i<n;i++)expected.push(prefix+i+'.webp')};
for(const sex of ['f','m']){
 for(const band of [1,2,3])add(sex+band+'-',sex==='f'&&band<3?9:18);
 add('j-'+sex,3);add('l-'+sex,5);add('c-'+sex,3);
}
add('s-',4);
assert.equal(expected.length,116);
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
for(const file of expected){
 const full=path.join(dir,file);
 assert.deepEqual(dimensions(fs.readFileSync(full)),[240,240],file);
 const ppm=execFileSync('dwebp',[full,'-quiet','-ppm','-o','-']);
 const header='P6\n240 240\n255\n';
 assert.equal(ppm.toString('ascii',0,header.length),header,file);
 const rgb=ppm.subarray(header.length);
 assert.equal(rgb.length,240*240*3);
 // Approximate horizontal head position using dark ink above the shoulders.
 // Allow asymmetric hair and three-quarter poses within the 4:5 crop.
 // Ignore isolated specks and allow lighter gray hair on senior portraits.
 let hairline=0;
 for(;hairline<240;hairline++){
  let dark=0;
  for(let x=40;x<200;x++)if(rgb[3*(240*hairline+x)+1]<155)dark++;
  if(dark>10)break;
 }
 assert.ok(hairline>=10&&hairline<=60,file+' unexpected headroom: '+hairline);
 let ink=0,totalX=0;
 for(let y=20;y<130;y++)for(let x=0;x<240;x++){
  if(rgb[3*(240*y+x)+1]<155){ink++;totalX+=x}
 }
 assert.ok(ink>0&&Math.abs(totalX/ink-119.5)<=16,file+' off-center head ink at '+totalX/ink);
 // A nearly continuous white line is a contact-sheet gutter, unlike paper highlights.
 for(const side of ['left','right','top','bottom'])for(let d=0;d<4;d++){
  let white=0;
  for(let i=0;i<240;i++){
   const x=side==='left'?d:side==='right'?239-d:i;
   const y=side==='top'?d:side==='bottom'?239-d:i;
   const j=(y*240+x)*3;
   if(Math.min(rgb[j],rgb[j+1],rgb[j+2])>=248)white++;
  }
  assert.ok(white<216,file+' white strip at '+side+' offset '+d);
 }
}
console.log('PASS 116 precached 240×240 WebPs with centered head ink and clean paper edges');
