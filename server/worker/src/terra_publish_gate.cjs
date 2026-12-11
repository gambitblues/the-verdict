/* P3-17: the publish gate for Terra drafts (docs/P3_17_TERRA_PUBLISH_GATE.md). Pure functions, no network.
 * A draft that passed automated QA may be staged (written into the pool, pull request open) only with
 *  - a passing independent review that names this exact sheet (its sha256), reviewed blind, no open critical finding;
 *  - for high-risk categories, also an approved human audit that names the same sheet.
 * Migration 042 enforces the same rules inside the database; this module decides what the job tries. */
'use strict';
const {HIGH_RISK}=require('./terra_auto_triage.cjs');
const REVIEW_FORMAT='verdict-terra-review/v1',RUBRIC_MIN=1.0;
const SEVERITY=new Set(['critical','major','minor','info']);
const isHash=x=>/^[0-9a-f]{64}$/.test(String(x||''));

/* shape of a review record a reviewer may submit (what the reviewer controls); [] = well formed */
function reviewShapeErrors(r){
 const e=[];
 if(!r||typeof r!=='object')return ['검토 기록이 객체가 아닙니다.'];
 if(r.format!==REVIEW_FORMAT)e.push(`format은 ${REVIEW_FORMAT}여야 합니다.`);
 if(!isHash(r.sheet_sha256))e.push('sheet_sha256은 64자리 16진수여야 합니다.');
 if(!['pass','fail','hold'].includes(r.verdict))e.push('verdict는 pass·fail·hold 중 하나여야 합니다.');
 if(typeof r.reviewer!=='string'||r.reviewer.trim().length<2)e.push('reviewer가 필요합니다.');
 if(typeof r.reviewer_model!=='string'||!r.reviewer_model.trim())e.push('reviewer_model이 필요합니다(어느 모델이 심사했는지).');
 if(!(Number(r.rubric_version)>=RUBRIC_MIN))e.push(`rubric_version은 ${RUBRIC_MIN} 이상이어야 합니다.`);
 if(r.blind!==true)e.push('blind: true — 작성자 설명·이전 판정 없이 처음 판정했다는 선언이 필요합니다.');
 if(!Number.isInteger(r.critical_open)||r.critical_open<0)e.push('critical_open은 0 이상의 정수여야 합니다.');
 if(!Array.isArray(r.findings))e.push('findings는 배열이어야 합니다.');
 else for(const f of r.findings){
  if(!f||!SEVERITY.has(f.severity))e.push('finding.severity는 critical·major·minor·info 중 하나여야 합니다.');
  else if(f.severity!=='info'&&!(f.repro&&String(f.repro).trim()))e.push(`finding ${f.id||''}: 재현 절차(repro)가 없는 지적은 info로만 낼 수 있습니다.`);
 }
 if(r.verdict==='pass'&&r.critical_open!==0)e.push('pass는 열린 critical 지적이 없어야 합니다.');
 return e;
}
/* [] = a passing review that names this sheet */
function reviewProblems(review,hash){
 if(!review)return ['독립 검토 기록이 없습니다.'];
 const e=reviewShapeErrors(review);
 if(review.sheet_sha256!==hash)e.push('검토 기록이 다른(또는 바뀐) 시트를 가리킵니다.');
 if(review.verdict!=='pass')e.push(`검토 결과가 ${review.verdict}입니다.`);
 return e;
}
function auditProblems(audit,hash){
 if(!audit)return ['사람 감사 기록이 없습니다.'];
 const e=[];
 if(audit.sheet_sha256!==hash)e.push('감사 기록이 다른(또는 바뀐) 시트를 가리킵니다.');
 if(audit.approved!==true)e.push('감사에서 승인되지 않았습니다.');
 if(typeof audit.approved_by!=='string'||audit.approved_by.trim().length<2)e.push('감사자(approved_by)가 없습니다.');
 return e;
}
/* what the job does with a draft that passed automated QA:
 *  stage      → write the sheet and move to 'staged' (advisory:true when the operator chose to skip only the review)
 *  audit      → high-risk, reviewed, waiting for a person: move to the audit queue
 *  wait       → not allowed yet (no valid review): stays 'verified'
 *  quarantine → the independent review failed this very sheet */
function gate({category,hash,review,audit,mode='required'}={}){
 const high=HIGH_RISK.has(category),reasons=[];
 if(!isHash(hash))return {action:'wait',reasons:['시트 해시가 없습니다.'],high};
 if(review&&review.sheet_sha256===hash&&review.verdict==='fail')return {action:'quarantine',reasons:['독립 검토가 이 시트를 반려했습니다.'],high};
 const rp=reviewProblems(review,hash);
 if(high){
  if(rp.length)return {action:'wait',reasons:['고위험 분야: 먼저 독립 검토가 필요합니다. '+rp[0]],high};
  const ap=auditProblems(audit,hash);
  if(ap.length)return {action:'audit',reasons:['고위험 분야: 사람 감사 대기. '+ap[0]],high};
  return {action:'stage',advisory:false,reasons,high};
 }
 if(!rp.length)return {action:'stage',advisory:false,reasons,high};
 if(mode==='advisory'){
  /* a review of another sheet means the draft changed since — never waved through, even in advisory mode */
  if(review&&review.sheet_sha256!==hash)return {action:'wait',reasons:['검토 이후 시트가 바뀌었습니다. '+rp[0]],high};
  if(review&&review.verdict==='hold')return {action:'wait',reasons:['검토가 보류(hold)했습니다.'],high};
  return {action:'stage',advisory:true,reasons:['advisory: 독립 검토 없이 배당 풀 후보로 올립니다.'],high};
 }
 return {action:'wait',reasons:[rp[0]],high};
}
module.exports={gate,reviewShapeErrors,reviewProblems,auditProblems,REVIEW_FORMAT,HIGH_RISK};
