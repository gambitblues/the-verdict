/* Rules for the authored story text of a case: the cover line (world-sheets/hooks.json) and the story pages
 * (world-sheets/story.json). Shared by story-hooks.test, story-text.test and case-from-topic.cjs. */
'use strict';
const tokens=t=>new Set(String(t).match(/\{[^{}]+\}/g)||[]);
const plain=t=>[...String(t).replace(/\{[^{}]+\}/g,'가나').trim()];
const BAN_HOOK=/유죄|무죄|인정된|기각|승소|패소|범인|진범|거짓말|사실은|알고 보니|밝혀졌|…|\.\.\./;
const BAN_BEAT=/유죄|무죄|인정된|기각|승소|패소|범인|진범|거짓말/;
function hookErrors(h,sheet){
 const bad=[];if(typeof h!=='string'||!h.trim())return ['비어 있음'];
 const len=plain(h).length;
 if(len<20||len>100)bad.push(`${len}자 — 20~100자`);
 if(/[\n\r]/.test(h))bad.push('줄바꿈');
 if(BAN_HOOK.test(h))bad.push(`금지 표현 (${h.match(BAN_HOOK)[0]})`);
 if((h.match(/[.?!]\s|[.?!]$/g)||[]).length>2)bad.push('3문장 이상');
 const own=tokens(JSON.stringify(sheet));for(const t of tokens(h))if(!own.has(t))bad.push(`이 사건에 없는 이름 표기 ${t}`);
 if(/^\s*["'“]/.test(h))bad.push('따옴표로 시작');
 return bad;
}
function storyErrors(e,sheet){
 const bad=[];if(!e||typeof e!=='object')return ['비어 있음'];
 const own=tokens(JSON.stringify(sheet));
 const chk=(label,t,min,max,ban)=>{
  if(typeof t!=='string'||!t.trim()){bad.push(`${label}: 비어 있음`);return}
  const n=plain(t).length;if(n<min||n>max)bad.push(`${label}: ${n}자 — ${min}~${max}자`);
  if(/[\n\r]/.test(t))bad.push(`${label}: 줄바꿈`);
  if(/…|\.\.\./.test(t))bad.push(`${label}: 말줄임`);
  if(ban&&BAN_BEAT.test(t))bad.push(`${label}: 금지 표현 (${t.match(BAN_BEAT)[0]})`);
  for(const k of tokens(t))if(!own.has(k))bad.push(`${label}: 이 사건에 없는 이름 표기 ${k}`);
 };
 if(!Array.isArray(e.beats)||e.beats.length<3||e.beats.length>4)bad.push(`beats는 3~4개 (${e.beats?.length})`);
 else e.beats.forEach((b,i)=>{chk(`beats[${i}].at`,b?.at,1,10,false);chk(`beats[${i}].what`,b?.what,15,80,true)});
 chk('claimA',e.claimA,25,110,false);chk('claimB',e.claimB,25,110,false);
 if(e.claimA&&e.claimB&&e.claimA===e.claimB)bad.push('양쪽 말이 같음');
 return bad;
}
module.exports={hookErrors,storyErrors,tokens,plain};
