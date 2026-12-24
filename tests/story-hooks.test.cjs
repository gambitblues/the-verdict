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
const {hookErrors}=require('./story-lib.cjs');
const missing=[],bad=[];
// the game offers every sheet; a missing hook only falls back to the summary's first sentence, but we want them all
for(const id of Object.keys(sheets)){
 const st=sheets[id].status;if(st!=='review'&&st!=='ready')continue;
 const h=hooks[id];if(typeof h!=='string'||!h.trim()){missing.push(id);continue}
 for(const m of hookErrors(h,sheets[id]))bad.push(`${id}: ${m}`);
}
for(const id of Object.keys(hooks))if(!sheets[id])bad.push(`${id}: 없는 사건`);
const starts={};for(const h of Object.values(hooks)){const k=[...h].slice(0,4).join('');starts[k]=(starts[k]||0)+1}
const worst=Math.max(...Object.values(starts));
assert.equal(missing.length,0,'hooks missing: '+missing.join(', '));
assert.deepEqual(bad,[],'bad hooks:\n'+bad.join('\n'));
assert.ok(worst<=6,'too many hooks open the same way ('+worst+')');
console.log(`story-hooks.test OK — ${Object.keys(hooks).length} hooks, longest shared opening ${worst}`);
