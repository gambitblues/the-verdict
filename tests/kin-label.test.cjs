/* the person card names a brother or sister by age and by whose card it is, and never shows the data word 'family' */
const fs=require('node:fs'),assert=require('node:assert/strict'),src=fs.readFileSync(require('node:path').join(__dirname,'..','game_runtime.js'),'utf8');
const body=src.slice(src.indexOf('function kinLabel('),src.indexOf('function npcModal('));
const run=(x,o)=>{const NPC={o};return new Function('NPC',body+';return kinLabel')(NPC)({relationships:{o:{kind:'sibling'}},...x},'o')};
const m={gender:'남',bornYear:1980},w={gender:'여성',bornYear:1980};
assert.equal(run(m,{gender:'여성',bornYear:1975}),'누나');assert.equal(run(m,{gender:'여성',bornYear:1985}),'여동생');
assert.equal(run(w,{gender:'남성',bornYear:1975}),'오빠');assert.equal(run(w,{gender:'여성',bornYear:1975}),'언니');
assert.equal(run(m,{gender:'남성',bornYear:1975}),'형');assert.equal(run(w,{gender:'남성',bornYear:1985}),'남동생');
assert.equal(run(m,{gender:'여성',bornYear:1980}),'남매');assert.equal(run(w,{gender:'여성'}),'자매');
assert.ok(src.includes("(x.origin!=='family'&&x.origin)||'미기록'"));
console.log('PASS: kin labels');
