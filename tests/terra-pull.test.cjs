/* Terra pull with the publish gate (P3-17). A fake database that obeys the same rules as migration 042 stands in for
 * Supabase; the job's decisions are checked end to end: no review → waits; high-risk → audit queue; staged only with a
 * valid review that names the sheet; published only once the sheet is on develop; never-merged → back; failed build →
 * sheets taken back; dry run changes nothing. Run: node tests/terra-pull.test.cjs */
'use strict';
const assert=require('assert/strict'),fs=require('fs'),os=require('os'),path=require('path');
const {pull}=require('./terra-pull.cjs');
const {gate,reviewShapeErrors}=require('../server/worker/src/terra_publish_gate.cjs');
const HIGH=new Set(['homicide','sexual','professional']);
const hex=c=>c.repeat(64),sid=(cat,tag)=>`terra-${cat}-20261212-${tag}`;
const review=(h,o={})=>({format:'verdict-terra-review/v1',sheet_sha256:h,rubric_version:'1.0',reviewer:'codex',reviewer_model:'m',blind:true,verdict:'pass',critical_open:0,findings:[],...o});
const audit=(h,o={})=>({sheet_sha256:h,approved:true,approved_by:'planner',...o});
const ENV={SUPABASE_URL:'https://x.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'service-key'};
const ALLOWED=['qa_pending>verified','qa_pending>quarantine','verified>staged','verified>audit','verified>quarantine','audit>verified','audit>quarantine','staged>published','staged>verified'];

function world(drafts,{failStaging=false}={}){
 const db=new Map(drafts.map(d=>[d.id,{category:'civil',sheet_hash:hex('a'),state:'qa_pending',review:null,audit:null,staged_at:null,requeued:0,...d,
  sheet:d.sheet||{format:'verdict-world-sheet/v1',id:d.id,status:'draft',card:{kind:'civil',category:d.category||'civil',title:'가상 사건'},worlds:{did:{},didnt:{},reason:{}}}}]));
 const calls=[];
 const handlers={
  terra_take_drafts:b=>[...db.values()].filter(d=>d.state==='qa_pending').slice(0,b.p_limit).map(d=>({id:d.id,category:d.category,sheet:d.sheet,sheet_hash:d.sheet_hash})),
  terra_mark_draft:b=>{const d=db.get(b.p_id);if(b.p_state!=='quarantine')throw Error('invalid_state');if(d?.state!=='qa_pending')return false;d.state='quarantine';d.qa_note=b.p_note;return true},
  terra_list_drafts:b=>[...db.values()].filter(d=>d.state===b.p_state).map(d=>({id:d.id,category:d.category,sheet_hash:d.sheet_hash,state:d.state,review:d.review,audit:d.audit,staged_at:d.staged_at,requeued:d.requeued})),
  terra_get_draft:b=>db.has(b.p_id)?[db.get(b.p_id)]:[],
  terra_set_state:b=>{
   if(!ALLOWED.includes(b.p_from+'>'+b.p_to))throw Error('invalid_transition');
   const d=db.get(b.p_id);if(!d||d.state!==b.p_from)return false;
   if(b.p_to==='staged'){
    if(failStaging)throw Error('db down');
    const high=HIGH.has(d.category),rok=d.review?.verdict==='pass'&&d.review.sheet_sha256===d.sheet_hash&&d.review.critical_open===0,aok=d.audit?.sheet_sha256===d.sheet_hash&&d.audit.approved===true;
    if(high&&!aok)throw Error('audit_required');if(!rok&&!(b.p_advisory&&!high))throw Error('review_required');d.staged_at=new Date().toISOString()}
   if(b.p_from==='staged'&&b.p_to==='verified')d.requeued++;
   d.state=b.p_to;d.qa_note=b.p_note;return true}
 };
 const fetcher=async(url,opt)=>{const name=url.split('/rpc/')[1],body=JSON.parse(opt.body);calls.push({name,body,auth:opt.headers.authorization});
  try{return {ok:true,json:async()=>handlers[name](body)}}catch(e){return {ok:false,status:400,json:async()=>({message:e.message})}}};
 return {db,calls,fetcher,state:id=>db.get(id)?.state};
}
const tmp=()=>fs.mkdtempSync(path.join(os.tmpdir(),'terra-pull-'));
const pass=async()=>({ok:true}),quiet=()=>{};
const run=(w,dir,o={})=>pull({env:ENV,fetcher:w.fetcher,dir,qa:pass,log:quiet,runBuild:()=>({status:0}),...o});
const exists=(dir,id)=>fs.existsSync(path.join(dir,id+'.json'));

(async()=>{
 /* the gate decisions on their own */
 {const h=hex('b');
  assert.equal(gate({category:'civil',hash:h,review:null}).action,'wait');
  assert.equal(gate({category:'civil',hash:h,review:review(h)}).action,'stage');
  assert.equal(gate({category:'civil',hash:h,review:review(hex('c'))}).action,'wait','a review of another sheet never counts');
  assert.equal(gate({category:'civil',hash:h,review:review(h,{verdict:'fail'})}).action,'quarantine');
  assert.equal(gate({category:'civil',hash:h,review:null,mode:'advisory'}).advisory,true);
  assert.equal(gate({category:'civil',hash:h,review:review(hex('c')),mode:'advisory'}).action,'wait','advisory does not wave through a changed sheet');
  assert.equal(gate({category:'homicide',hash:h,review:null,mode:'advisory'}).action,'wait','high-risk is never advisory');
  assert.equal(gate({category:'homicide',hash:h,review:review(h)}).action,'audit');
  assert.equal(gate({category:'homicide',hash:h,review:review(h),audit:audit(h)}).action,'stage');
  assert.equal(gate({category:'homicide',hash:h,review:review(h),audit:audit(hex('c'))}).action,'audit','an audit of another sheet does not count');
  assert.ok(reviewShapeErrors(review(h,{blind:false})).length&&reviewShapeErrors(review(h,{findings:[{severity:'major'}]})).length,'unblind reviews and findings without a repro are refused');
  assert.deepEqual(reviewShapeErrors(review(h)),[]);}

 await assert.rejects(pull({env:{},fetcher:async()=>{},dir:tmp(),log:quiet}),/환경변수가 필요/);

 /* 1. required mode: only the reviewed draft is staged */
 {const dir=tmp(),h=hex('a'),good=sid('civil','good1'),none=sid('civil','none1'),hi=sid('homicide','high1'),hi2=sid('homicide','high2');
  const w=world([{id:good,review:review(h)},{id:none},{id:hi,category:'homicide',review:review(h)},{id:hi2,category:'homicide',review:review(h),audit:audit(h)}]);
  const out=await run(w,dir,{limit:5});
  assert.deepEqual(out.staged.sort(),[good,hi2].sort());assert.deepEqual(out.waiting,[none]);assert.deepEqual(out.audit,[hi]);
  assert.equal(w.state(good),'staged');assert.equal(w.state(none),'verified');assert.equal(w.state(hi),'audit');assert.equal(w.state(hi2),'staged');
  assert.ok(exists(dir,good)&&exists(dir,hi2)&&!exists(dir,none)&&!exists(dir,hi),'only staged drafts are written');
  const written=JSON.parse(fs.readFileSync(path.join(dir,good+'.json'),'utf8'));assert.equal(written.status,'review');assert.match(written.source.note,/Terra 자동 제작/);
  assert.ok(!w.calls.some(c=>c.name==='terra_mark_draft'&&c.body.p_state==='published'),'nothing is ever marked published directly');
  assert.ok(!w.calls.some(c=>c.body.p_to==='published'),'not published before it is on develop');
  assert.ok(w.calls.every(c=>c.auth==='Bearer service-key'));}

 /* 2. QA failures and bad ids */
 {const dir=tmp(),ok=sid('civil','okok1'),bad=sid('civil','bad01');
  const w=world([{id:ok},{id:bad},{id:'../evil',sheet:{format:'verdict-world-sheet/v1',id:'../evil'}}]);
  const out=await run(w,dir,{limit:5,qa:async f=>/bad01/.test(f)?{ok:false,why:'six-tab browser QA: witness tab'}:{ok:true}});
  assert.deepEqual(out.quarantined,[bad]);assert.deepEqual(out.skipped,['../evil']);assert.equal(w.state(bad),'quarantine');assert.match(w.db.get(bad).qa_note,/witness tab/);
  assert.equal(w.state(ok),'verified','QA passed but no review yet');assert.ok(!exists(dir,ok)&&!exists(dir,bad));}

 /* 3. advisory mode: lower-risk only, and a stale review is never waved through */
 {const dir=tmp(),low=sid('property','low01'),hi=sid('sexual','high1'),stale=sid('civil','stale');
  const w=world([{id:low},{id:hi,category:'sexual'},{id:stale,review:review(hex('c'))}]);
  const out=await run(w,dir,{limit:5,mode:'advisory'});
  assert.deepEqual(out.staged,[low]);assert.ok(out.waiting.includes(hi)&&out.waiting.includes(stale));assert.equal(w.state(hi),'verified');
  assert.ok(w.calls.find(c=>c.name==='terra_set_state'&&c.body.p_id===low&&c.body.p_to==='staged').body.p_advisory===true);}

 /* 4. a failing independent review quarantines */
 {const dir=tmp(),f=sid('civil','fail1'),h=hex('a'),w=world([{id:f,review:review(h,{verdict:'fail'})}]);
  const out=await run(w,dir);assert.deepEqual(out.quarantined,[f]);assert.equal(w.state(f),'quarantine');assert.ok(!exists(dir,f));}

 /* 5. staged → published only when the sheet is on develop; never merged → back after the wait
  *    (without a valid review it then waits; with one it is staged again at once, which opens a new pull request) */
 {const dir=tmp(),merged=sid('civil','merge'),fresh=sid('civil','fresh'),old=sid('civil','oldie'),old2=sid('civil','oldrv'),h=hex('a'),days=n=>new Date(Date.now()-n*86400000).toISOString();
  const w=world([{id:merged,state:'staged',staged_at:days(1),review:review(h)},{id:fresh,state:'staged',staged_at:days(2),review:review(h)},
   {id:old,state:'staged',staged_at:days(11)},{id:old2,state:'staged',staged_at:days(11),review:review(h)}]);
  fs.writeFileSync(path.join(dir,merged+'.json'),'{}');
  const out=await run(w,dir);
  assert.deepEqual(out.published,[merged]);assert.equal(w.state(merged),'published');
  assert.equal(w.state(fresh),'staged','a recent pull request is left waiting');
  assert.deepEqual(out.requeued.sort(),[old,old2].sort());
  assert.equal(w.state(old),'verified','never merged and no valid review: back to waiting');assert.ok(!exists(dir,old));
  assert.equal(w.state(old2),'staged','never merged but reviewed: staged again, a new pull request');assert.ok(exists(dir,old2));
  assert.equal(w.db.get(old).requeued,1);assert.equal(w.db.get(old2).requeued,1);}

 /* 6. a failed build takes this run's sheets back at once */
 {const dir=tmp(),id=sid('civil','build'),h=hex('a'),w=world([{id,review:review(h)}]);
  await assert.rejects(run(w,dir,{runBuild:()=>({status:1})}),/taken back/);
  assert.equal(w.state(id),'verified');assert.ok(!exists(dir,id),'no sheet is left behind');}

 /* 7. the database refusing the state change removes the sheet again */
 {const dir=tmp(),id=sid('civil','dbdwn'),h=hex('a'),w=world([{id,review:review(h)}],{failStaging:true});
  const out=await run(w,dir);assert.deepEqual(out.skipped,[id]);assert.ok(!exists(dir,id));assert.equal(w.state(id),'verified');}

 /* 8. dry run changes nothing: it reports what it would stage, writes no sheet, moves no state */
 {const dir=tmp(),id=sid('civil','dryrn'),qa=sid('civil','dryqa'),h=hex('a'),w=world([{id,state:'verified',review:review(h)},{id:qa}]);
  const out=await run(w,dir,{dry:true});assert.deepEqual(out.staged,[id]);assert.ok(!exists(dir,id));assert.equal(w.state(id),'verified');assert.equal(w.state(qa),'qa_pending');
  assert.ok(!w.calls.some(c=>c.name==='terra_set_state'||c.name==='terra_mark_draft'));}

 console.log('PASS terra pull gate: no review waits · high-risk to audit · staged only with a valid review · published only on develop · requeue · failed build taken back · dry run');
})().catch(e=>{console.error(e);process.exit(1)});
