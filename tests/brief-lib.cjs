/* The case brief ("한눈에 보기"): the six questions of a case, the key fact it turns on, and what each side says, one short line each.
 * Stored as card.brief in a world sheet. Shared by the sheet rules (tests/world-sheets.test.cjs) and the brief author
 * (tests/brief-author.cjs). Length is counted in characters with name tokens like {A|은} left as written, so a line
 * that passes here is never longer on screen than the budget plus the names. */
'use strict';
const KEYS=['who','when','where','what','how','why','key','claimA','claimB'];
const BUDGET={who:48,when:28,where:36,what:90,how:110,why:70,key:100,claimA:100,claimB:100};
const LABEL={who:'누가',when:'언제',where:'어디서',what:'무엇을',how:'어떻게',why:'왜',key:'핵심 단서',claimA:'원고·검사 주장',claimB:'피고·피고인 주장'};
const MARKERS=/검증 필요|확인 필요|TODO|TBD|원문 확인|추후 작성|placeholder|\.\.\.|…/i;

function briefErrors(b){
 const e=[];
 if(!b||typeof b!=='object'||Array.isArray(b))return ['brief는 객체여야 합니다.'];
 for(const k of KEYS){
  const v=b[k];
  if(typeof v!=='string'||!v.trim()){e.push(`${k}(${LABEL[k]})가 비어 있습니다.`);continue}
  if(/[\n\r]/.test(v))e.push(`${k}: 줄바꿈이 있습니다.`);
  if([...v].length>BUDGET[k])e.push(`${k}(${LABEL[k]}): ${[...v].length}자 — 최대 ${BUDGET[k]}자입니다. 핵심만 남기세요.`);
  if(MARKERS.test(v))e.push(`${k}: 임시 문구나 말줄임이 남아 있습니다.`);
 }
 for(const k of Object.keys(b))if(!KEYS.includes(k))e.push(`알 수 없는 칸 ${k}`);
 return e;
}
module.exports={KEYS,BUDGET,LABEL,briefErrors};
