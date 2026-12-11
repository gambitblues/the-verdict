/* The review record is built by the script, not by the model: forced verdicts, no repro → info, blind/hash set here, and
 * the desk commands call the right RPCs. Run: node tests/terra-codex-review.test.cjs */
'use strict';
const assert=require('assert/strict'),fs=require('fs'),os=require('os'),path=require('path');
const {buildReview,parseAnswer,SCHEMA,RUBRIC}=require('./terra-codex-review.cjs');
const {exportDraft,submitReview,recordAudit}=require('./terra-review.cjs');
const {reviewShapeErrors}=require('../server/worker/src/terra_publish_gate.cjs');
const H='ab'.repeat(32),now=()=>new Date('2026-12-12T00:00:00Z');
const f=(severity,over={})=>({id:'F',severity,world:'did',hearing:'2',where:'witness[1].q[0]',evidence:'e',repro:'2기일에 증인 1에게 첫 질문',proposal:'p',...over});
const b=(answer,o={})=>buildReview({hash:H,answer,now,...o});

assert.equal(b({verdict:'pass',summary:'ok',findings:[]}).verdict,'pass');
assert.equal(b({verdict:'pass',summary:'x',findings:[f('minor'),f('info')]}).verdict,'pass','minor and info may pass');
assert.equal(b({verdict:'pass',summary:'x',findings:[f('major')]}).verdict,'hold','the model cannot pass a draft with a major finding');
const crit=b({verdict:'pass',summary:'x',findings:[f('critical'),f('major')]});assert.equal(crit.verdict,'fail');assert.equal(crit.critical_open,1);
assert.equal(b({verdict:'fail',summary:'x',findings:[]}).verdict,'hold','a fail without any finding is held for a person, not trusted');
assert.equal(b({verdict:'hold',summary:'x',findings:[]}).verdict,'hold','the model may only be stricter');
const noRepro=b({verdict:'fail',summary:'x',findings:[f('critical',{repro:'  '})]});assert.equal(noRepro.findings[0].severity,'info','no repro → info');assert.equal(noRepro.verdict,'hold');assert.equal(noRepro.critical_open,0);
const r=b({verdict:'pass',summary:'x'.repeat(500),findings:[]},{reviewerModel:'gpt-x'});
assert.equal(r.sheet_sha256,H);assert.equal(r.blind,true);assert.equal(r.reviewer_model,'gpt-x');assert.equal(r.summary.length,240);assert.deepEqual(reviewShapeErrors(r),[]);
assert.deepEqual(reviewShapeErrors(crit),[],'a fail record is well formed too');
assert.equal(parseAnswer('noise\n{"verdict":"pass","summary":"s","findings":[]}\n').verdict,'pass');
assert.throws(()=>parseAnswer('no json here'),/JSON/);
assert.ok(SCHEMA.required.includes('findings')&&/critical=/.test(RUBRIC)&&/재현 절차/.test(RUBRIC));

(async()=>{
 const calls=[],rpc=async(name,body)=>{calls.push({name,body});
  if(name==='terra_get_draft')return [{id:body.p_id,category:'civil',sheet:{id:body.p_id,worlds:{}},sheet_hash:H,state:'verified'}];
  if(name==='terra_list_drafts')return body.p_state==='verified'?[{id:'terra-civil-20261212-abcd',sheet_hash:H}]:[];
  return true};
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'terra-review-'));
 const ex=await exportDraft(rpc,'terra-civil-20261212-abcd',dir);
 assert.equal(ex.hash,H);assert.ok(fs.existsSync(path.join(dir,'sheet.json'))&&JSON.parse(fs.readFileSync(path.join(dir,'meta.json'),'utf8')).sheet_sha256===H);
 await assert.rejects(exportDraft(rpc,'../evil',dir),/id 형식/);
 await assert.rejects(submitReview(rpc,'terra-civil-20261212-abcd',{verdict:'pass'}),/올바르지 않습니다/);
 assert.equal(await submitReview(rpc,'terra-civil-20261212-abcd',r),true);
 assert.equal(calls.find(c=>c.name==='terra_submit_review').body.p_review.sheet_sha256,H);
 await recordAudit(rpc,'terra-civil-20261212-abcd',{approve:true,by:'planner',note:'ok'});
 const au=calls.find(c=>c.name==='terra_submit_audit').body.p_audit;assert.equal(au.sheet_sha256,H,'the audit names the sheet the database holds, not what the caller says');assert.equal(au.approved,true);
 await assert.rejects(recordAudit(rpc,'terra-civil-20261212-other',{approve:true,by:'planner'}),/감사할 수 있는 상태/);
 console.log('PASS terra codex review: forced verdicts · no repro → info · record built by the script · desk commands');
})().catch(e=>{console.error(e);process.exit(1)});
