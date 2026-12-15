/* Story hooks (v13.6): every case has one authored cover line for the story pages (world-sheets/hooks.json).
 * Run: node tests/story-hooks.test.cjs
 * A hook may only use facts of the case, never says who is right, keeps the {A|은}-style name tokens of its own case,
 * and stays short enough for page 1. */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const hooks=JSON.parse(fs.readFileSync(path.join(root,'world-sheets','hooks.json'),'utf8'));
const ids=fs.readdirSync(path.join(root,'world-sheets','cases')).filter(f=>f.endsWith('.json')).map(f=>f.replace(/\.json$/,''));
const sheets=Object.fromEntries(ids.map(id=>[id,JSON.parse(fs.readFileSync(path.join(root,'world-sheets','cases',id+'.json'),'utf8'))]));
const tokens=t=>new Set(String(t).match(/\{[^{}]+\}/g)||[]);
const BAN=/유죄|무죄|인정된|기각|승소|패소|범인|진범|거짓말|사실은|알고 보니|밝혀졌|…|\.\.\./;
const missing=[],bad=[];
// the game offers every sheet; a missing hook only falls back to the summary's first sentence, but we want them all
for(const id of Object.keys(sheets)){
 const st=sheets[id].status;if(st!=='review'&&st!=='ready')continue;
 const h=hooks[id];if(typeof h!=='string'||!h.trim()){missing.push(id);continue}
 const len=[...h.replace(/\{[^{}]+\}/g,'가나').trim()].length;
 if(len<20||len>100)bad.push(`${id}: ${len}자 — 20~100자`);
 if(/[\n\r]/.test(h))bad.push(`${id}: 줄바꿈`);
 if(BAN.test(h))bad.push(`${id}: 금지 표현 (${h.match(BAN)[0]})`);
 if((h.match(/[.?!]\s|[.?!]$/g)||[]).length>2)bad.push(`${id}: 3문장 이상`);
 const own=tokens(JSON.stringify(sheets[id]));
 for(const t of tokens(h))if(!own.has(t))bad.push(`${id}: 이 사건에 없는 이름 표기 ${t}`);
 if(/^\s*["'“]/.test(h))bad.push(`${id}: 따옴표로 시작`);
}
for(const id of Object.keys(hooks))if(!sheets[id])bad.push(`${id}: 없는 사건`);
const starts={};for(const h of Object.values(hooks)){const k=[...h].slice(0,4).join('');starts[k]=(starts[k]||0)+1}
const worst=Math.max(...Object.values(starts));
assert.equal(missing.length,0,'hooks missing: '+missing.join(', '));
assert.deepEqual(bad,[],'bad hooks:\n'+bad.join('\n'));
assert.ok(worst<=6,'too many hooks open the same way ('+worst+')');
console.log(`story-hooks.test OK — ${Object.keys(hooks).length} hooks, longest shared opening ${worst}`);
