/* Terra review desk (P3-17): list drafts that wait, export one for an independent reviewer, submit a review, record a
 * human audit. Service key from the environment only (the same SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY as terra-pull).
 *
 *   node tests/terra-review.cjs list [verified|audit|staged]
 *   node tests/terra-review.cjs export <id> [--out <dir>]        sheet + meta, default pending/review-<id>/ (git-ignored)
 *   node tests/terra-review.cjs submit <id> <review.json>        independent review (verdict-terra-review/v1)
 *   node tests/terra-review.cjs audit <id> --approve|--reject --by <name> [--note <text>]
 *
 * The hidden worlds are printed nowhere: export writes them to a file under pending/ only. */
'use strict';
const fs=require('fs'),path=require('path');
const {rpcClient,ID}=require('./terra-pull.cjs');
const {reviewShapeErrors}=require('../server/worker/src/terra_publish_gate.cjs');
const ROOT=path.join(__dirname,'..');

async function exportDraft(rpc,id,out){
 if(!ID.test(id))throw Error('id 형식이 올바르지 않습니다.');
 const d=(await rpc('terra_get_draft',{p_id:id}))[0];
 if(!d)throw Error('그런 초안이 없습니다.');
 const dir=out||path.join(ROOT,'pending','review-'+id);fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'sheet.json'),JSON.stringify(d.sheet,null,1)+'\n');
 fs.writeFileSync(path.join(dir,'meta.json'),JSON.stringify({id:d.id,category:d.category,sheet_sha256:d.sheet_hash,state:d.state},null,1)+'\n');
 return {dir,id:d.id,category:d.category,hash:d.sheet_hash,state:d.state};
}
async function submitReview(rpc,id,review){
 const e=reviewShapeErrors(review);if(e.length)throw Error('검토 기록이 올바르지 않습니다:\n - '+e.join('\n - '));
 return rpc('terra_submit_review',{p_id:id,p_review:review});
}
async function recordAudit(rpc,id,{approve,by,note}){
 const list=[];for(const st of ['verified','audit'])list.push(...(await rpc('terra_list_drafts',{p_state:st,p_limit:50})));
 const d=list.find(x=>x.id===id);if(!d)throw Error('감사할 수 있는 상태(verified·audit)의 초안이 아닙니다.');
 return rpc('terra_submit_audit',{p_id:id,p_audit:{sheet_sha256:d.sheet_hash,approved:!!approve,approved_by:by,note:note||'',audited_at:new Date().toISOString()}});
}
module.exports={exportDraft,submitReview,recordAudit};

if(require.main===module)(async()=>{
 const a=process.argv.slice(2),cmd=a[0],flag=n=>a.includes(n)?a[a.indexOf(n)+1]:undefined;
 const rpc=rpcClient(process.env,globalThis.fetch);
 if(cmd==='list'){
  for(const st of (a[1]&&!a[1].startsWith('-')?[a[1]]:['verified','audit','staged'])){
   const rows=await rpc('terra_list_drafts',{p_state:st,p_limit:50});
   console.log(`[${st}] ${rows.length}건`);for(const r of rows)console.log(`  ${r.id}  ${r.category}  hash ${String(r.sheet_hash).slice(0,12)}…  review:${r.review?.verdict||'-'}  audit:${r.audit?(r.audit.approved?'approved':'rejected'):'-'}`);
  }
 }else if(cmd==='export'){const r=await exportDraft(rpc,a[1],flag('--out'));console.log(`내보냄: ${r.dir} (hash ${r.hash.slice(0,12)}…, ${r.category}, ${r.state})`)}
 else if(cmd==='submit'){const ok=await submitReview(rpc,a[1],JSON.parse(fs.readFileSync(a[2],'utf8')));console.log(ok?'검토 기록 제출됨':'제출되지 않음(상태가 맞지 않음)')}
 else if(cmd==='audit'){
  if(!a.includes('--approve')&&!a.includes('--reject'))throw Error('--approve 또는 --reject가 필요합니다.');
  const ok=await recordAudit(rpc,a[1],{approve:a.includes('--approve'),by:flag('--by'),note:flag('--note')});console.log(ok?'감사 기록됨':'기록되지 않음')}
 else{console.log('사용법: list [state] | export <id> [--out dir] | submit <id> <review.json> | audit <id> --approve|--reject --by <name> [--note text]');process.exit(cmd?1:0)}
})().catch(e=>{console.error('terra-review 실패:',e.message);process.exit(1)});
