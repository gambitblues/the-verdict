/* 042: the independent-review gate. A draft reaches 'staged' only with a passing review that names the exact sheet (and,
 * for high-risk categories, an approved human audit that names it too); 'published' is reachable only from 'staged';
 * the draft itself can never change. Run: npm test */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
 create schema auth; create table auth.users(id uuid primary key,email text);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid',true),'')::uuid $$;
 create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
 grant usage on schema public,auth to anon,authenticated,service_role;`);
for(const f of ['001_init.sql','002_api_privileges.sql','003_case_stock.sql','004_case_refill_budget.sql','005_terra_private_staging.sql','032_request_role_claims.sql','038_terra_publish.sql','042_terra_publish_gate.sql'])
 await db.exec(await readFile(new URL('../'+f,import.meta.url),'utf8'));
const as=async(role,sql,p=[])=>{await db.exec(`reset role; select set_config('request.jwt.claims','${JSON.stringify({role})}',false); set role ${role};`);try{return await db.query(sql,p)}finally{await db.exec('reset role')}};
const svc=(s,p)=>as('service_role',s,p),user=(s,p)=>as('authenticated',s,p);
const hex=c=>c.repeat(64);
let n=0;
async function stage(category){
 const id=`terra-${category}-${++n}`,h=hex(String(n%10===0?'a':n%10));
 await svc('select public.terra_stage_draft($1,$2,$3::jsonb,$4::jsonb,$5,$6)',[id,category,
  JSON.stringify({id,status:'draft',format:'verdict-terra-candidate/v1',card:{category}}),
  JSON.stringify({id,status:'draft',format:'verdict-world-sheet/v1',card:{category}}),h,h]);
 return {id,h};
}
const review=(h,over={})=>JSON.stringify({format:'verdict-terra-review/v1',sheet_sha256:h,rubric_version:'1.0',reviewer:'codex',reviewer_model:'x',blind:true,verdict:'pass',critical_open:0,findings:[],...over});
const audit=(h,over={})=>JSON.stringify({sheet_sha256:h,approved:true,approved_by:'planner',...over});
const state=async id=>(await svc('select state from public.terra_pending_drafts where id=$1',[id])).rows[0].state;
const toVerified=async id=>assert.equal((await svc(`select public.terra_set_state($1,'qa_pending','verified') as ok`,[id])).rows[0].ok,true);

test('no review → cannot be staged; a wrong-hash review is refused; a passing review opens the door',async()=>{
 const {id,h}=await stage('civil');await toVerified(id);
 await assert.rejects(svc(`select public.terra_set_state($1,'verified','staged')`,[id]),/review_required/);
 await assert.rejects(svc('select public.terra_submit_review($1,$2::jsonb)',[id,review(hex('f'))]),/review_hash_mismatch/);
 await assert.rejects(svc('select public.terra_submit_review($1,$2::jsonb)',[id,review(h,{critical_open:1})]),/invalid_review/,'a pass cannot hide an open critical finding');
 await assert.rejects(svc('select public.terra_submit_review($1,$2::jsonb)',[id,review(h,{reviewer:''})]),/invalid_review/);
 assert.equal((await svc('select public.terra_submit_review($1,$2::jsonb) as ok',[id,review(h)])).rows[0].ok,true);
 assert.equal(await state(id),'verified','a passing review alone does not move the state');
 assert.equal((await svc(`select public.terra_set_state($1,'verified','staged') as ok`,[id])).rows[0].ok,true);
 assert.equal(await state(id),'staged');
 assert.equal((await svc(`select count(*)::int n from public.terra_list_drafts('staged') where id=$1`,[id])).rows[0].n,1);
});
test("'published' only from 'staged'; the old direct door is closed; a decided draft stays decided",async()=>{
 const {id,h}=await stage('civil');await toVerified(id);
 await assert.rejects(svc(`select public.terra_mark_draft($1,'published')`,[id]),/invalid_state/);
 await assert.rejects(svc(`select public.terra_set_state($1,'verified','published')`,[id]),/invalid_transition/);
 await svc('select public.terra_submit_review($1,$2::jsonb)',[id,review(h)]);
 await svc(`select public.terra_set_state($1,'verified','staged')`,[id]);
 assert.equal((await svc(`select public.terra_set_state($1,'staged','published','merged') as ok`,[id])).rows[0].ok,true);
 assert.equal((await svc(`select public.terra_set_state($1,'staged','published') as ok`,[id])).rows[0].ok,false,'no second publish');
 assert.equal((await svc(`select public.terra_mark_draft($1,'quarantine') as ok`,[id])).rows[0].ok,false);
});
test('high-risk: a passing review is not enough — it needs an approved human audit that names the same sheet',async()=>{
 const {id,h}=await stage('homicide');await toVerified(id);
 await svc('select public.terra_submit_review($1,$2::jsonb)',[id,review(h)]);
 await assert.rejects(svc(`select public.terra_set_state($1,'verified','staged')`,[id]),/audit_required/);
 await assert.rejects(svc(`select public.terra_set_state($1,'verified','staged','advisory',true)`,[id]),/audit_required/,'advisory never skips the audit');
 await assert.rejects(svc('select public.terra_submit_audit($1,$2::jsonb)',[id,audit(hex('f'))]),/audit_hash_mismatch/);
 await assert.rejects(svc('select public.terra_submit_audit($1,$2::jsonb)',[id,audit(h,{approved_by:''})]),/invalid_audit/);
 assert.equal((await svc('select public.terra_submit_audit($1,$2::jsonb) as ok',[id,audit(h)])).rows[0].ok,true);
 assert.equal((await svc(`select public.terra_set_state($1,'verified','staged') as ok`,[id])).rows[0].ok,true);
});
test('advisory skips only the review, only for lower-risk categories; a rejected audit quarantines',async()=>{
 const a=await stage('property');await toVerified(a.id);
 assert.equal((await svc(`select public.terra_set_state($1,'verified','staged','advisory',true) as ok`,[a.id])).rows[0].ok,true);
 const b=await stage('sexual');await toVerified(b.id);
 await svc(`select public.terra_set_state($1,'verified','audit')`,[b.id]);
 assert.equal((await svc('select public.terra_submit_audit($1,$2::jsonb) as ok',[b.id,audit(b.h,{approved:false,note:'unsafe detail'})])).rows[0].ok,true);
 assert.equal(await state(b.id),'quarantine');
});
test('a failing review quarantines, a hold goes to the audit queue',async()=>{
 const a=await stage('civil');await toVerified(a.id);
 await svc('select public.terra_submit_review($1,$2::jsonb)',[a.id,review(a.h,{verdict:'fail',summary:'witness knows what she cannot'})]);
 assert.equal(await state(a.id),'quarantine');
 const b=await stage('family');await toVerified(b.id);
 await svc('select public.terra_submit_review($1,$2::jsonb)',[b.id,review(b.h,{verdict:'hold',summary:'needs a person'})]);
 assert.equal(await state(b.id),'audit');
 assert.equal((await svc('select public.terra_submit_review($1,$2::jsonb) as ok',[a.id,review(a.h)])).rows[0].ok,false,'a decided draft takes no new review');
});
test('the draft never changes; a staged draft that is not merged goes back and is counted',async()=>{
 const {id,h}=await stage('financial');await toVerified(id);
 await assert.rejects(svc(`update public.terra_pending_drafts set sheet='{}'::jsonb where id=$1`,[id]),/draft_immutable/);
 await assert.rejects(svc(`update public.terra_pending_drafts set sheet_hash=$2 where id=$1`,[id,hex('e')]),/draft_immutable/);
 await svc('select public.terra_submit_review($1,$2::jsonb)',[id,review(h)]);
 await svc(`select public.terra_set_state($1,'verified','staged')`,[id]);
 assert.ok((await svc('select public.terra_pending_counts() as c')).rows[0].c.financial>=1,'staged still counts as in flight');
 assert.equal((await svc(`select public.terra_set_state($1,'staged','verified','pull request not merged') as ok`,[id])).rows[0].ok,true);
 assert.equal((await svc('select requeued from public.terra_pending_drafts where id=$1',[id])).rows[0].requeued,1);
});
test('players and the public never reach any of it',async()=>{
 for(const q of ["select * from public.terra_list_drafts('verified')","select * from public.terra_get_draft('x')",
  "select public.terra_submit_review('x','{}'::jsonb)","select public.terra_submit_audit('x','{}'::jsonb)","select public.terra_set_state('x','qa_pending','verified')"])
  await assert.rejects(user(q),/permission denied|service_only/);
});
