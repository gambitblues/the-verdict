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
const tokens=t=>new Set(String(t).match(/\{[^{}]+\}/g)||[]);
const plain=t=>[...String(t).replace(/\{[^{}]+\}/g,'가나').trim()];
const BAN_BEAT=/유죄|무죄|인정된|기각|승소|패소|범인|진범|거짓말/;
const missing=[],bad=[];
for(const id of ids){
 const st=sheets[id].status;if(st!=='review'&&st!=='ready')continue;
 const e=story[id];if(!e){missing.push(id);continue}
 const own=tokens(JSON.stringify(sheets[id]));
 const chk=(label,t,min,max,ban)=>{
  if(typeof t!=='string'||!t.trim()){bad.push(`${id}.${label}: 비어 있음`);return}
  const n=plain(t).length;if(n<min||n>max)bad.push(`${id}.${label}: ${n}자 — ${min}~${max}자`);
  if(/[\n\r]/.test(t))bad.push(`${id}.${label}: 줄바꿈`);
  if(/…|\.\.\./.test(t))bad.push(`${id}.${label}: 말줄임`);
  if(ban&&BAN_BEAT.test(t))bad.push(`${id}.${label}: 금지 표현 (${t.match(BAN_BEAT)[0]})`);
  for(const k of tokens(t))if(!own.has(k))bad.push(`${id}.${label}: 이 사건에 없는 이름 표기 ${k}`);
 };
 if(!Array.isArray(e.beats)||e.beats.length<3||e.beats.length>4)bad.push(`${id}: beats는 3~4개 (${e.beats?.length})`);
 else e.beats.forEach((b,i)=>{chk(`beats[${i}].at`,b.at,1,10,false);chk(`beats[${i}].what`,b.what,15,80,true)});
 chk('claimA',e.claimA,25,110,false);chk('claimB',e.claimB,25,110,false);
 if(e.claimA&&e.claimB&&e.claimA===e.claimB)bad.push(`${id}: 양쪽 말이 같음`);
}
for(const id of Object.keys(story))if(!sheets[id])bad.push(`${id}: 없는 사건`);
assert.equal(missing.length,0,'story missing: '+missing.join(', '));
assert.deepEqual(bad,[],'bad story text:\n'+bad.join('\n'));
console.log(`story-text.test OK — ${Object.keys(story).length} cases`);
