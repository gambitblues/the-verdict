/* Authored story pages (v13.7): per case, 3~4 beats for "그날" and spoken claims for "엇갈린 말" (world-sheets/story.json).
 * Run: node tests/story-text.test.cjs
 * Structure and safety only: length, name tokens of the case's own sheet, no ellipsis/line breaks, no verdict words in beats.
 * Whether a beat matches the record is checked by reading (and by the number cross-check in the authoring notes). */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const story=JSON.parse(fs.readFileSync(path.join(root,'world-sheets','story.json'),'utf8'));
const ids=fs.readdirSync(path.join(root,'world-sheets','cases')).filter(f=>f.endsWith('.json')).map(f=>f.replace(/\.json$/,''));
const sheets=Object.fromEntries(ids.map(id=>[id,JSON.parse(fs.readFileSync(path.join(root,'world-sheets','cases',id+'.json'),'utf8'))]));
const {storyErrors}=require('./story-lib.cjs');
const missing=[],bad=[];
for(const id of ids){
 const st=sheets[id].status;if(st!=='review'&&st!=='ready')continue;
 const e=story[id];if(!e){missing.push(id);continue}
 for(const m of storyErrors(e,sheets[id]))bad.push(`${id}.${m}`);
}
for(const id of Object.keys(story))if(!sheets[id])bad.push(`${id}: 없는 사건`);
assert.equal(missing.length,0,'story missing: '+missing.join(', '));
assert.deepEqual(bad,[],'bad story text:\n'+bad.join('\n'));
console.log(`story-text.test OK — ${Object.keys(story).length} cases`);
