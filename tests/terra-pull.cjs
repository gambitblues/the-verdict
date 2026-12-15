/* Terra → case pool, with an independent-review gate (P3-17, 2026-12-12).
 *
 * Takes drafts the Worker's daily refill staged and walks them through:
 *   qa_pending ──world-sheet rules + six-tab browser QA──▶ verified
 *   verified ──independent review (+ human audit when high-risk)──▶ staged (sheet written, pull request opens)
 *   staged ──the sheet is really on develop──▶ published      (never earlier)
 * A draft that fails QA is quarantined. A draft without a valid review stays 'verified' and waits (or, in advisory
 * mode, lower-risk drafts only are staged without it). A high-risk draft without an approved audit goes to the audit
 * queue. A staged draft that is never merged goes back to 'verified' after TERRA_REQUEUE_DAYS. If the build fails
 * after sheets were written, they are taken back at once. Hidden worlds never leave the repository's own sheet format;
 * nothing is printed beyond ids and decisions.
 *
 * Run (service key from the environment only — GitHub Secrets in the workflow, never in the repo or a chat):
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node tests/terra-pull.cjs [--limit 2] [--dry] [--mode required|advisory]
 * Needs DB 038 + 042. Exit 0 when nothing to do or all handled; the workflow opens a pull request with any new sheets. */
'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const {gate}=require('../server/worker/src/terra_publish_gate.cjs');
const ROOT=path.join(__dirname,'..'),DIR=path.join(ROOT,'world-sheets','cases');

function rpcClient(env,fetcher){
 const base=String(env.SUPABASE_URL||'').replace(/\/$/,''),key=env.SUPABASE_SERVICE_ROLE_KEY;
 if(!/^https:\/\//.test(base)||!key)throw Error('SUPABASE_URL와 SUPABASE_SERVICE_ROLE_KEY 환경변수가 필요합니다.');
 return async(name,body)=>{const r=await fetcher(base+'/rest/v1/rpc/'+name,{method:'POST',
  headers:{apikey:key,authorization:'Bearer '+key,'content-type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw Error('rpc '+name+' '+r.status);return r.json()};
}
/* the two automated gates, as child processes so a broken sheet cannot touch this process */
function realQA(file){
 const node=process.execPath;
 const sheetCheck=spawnSync(node,[path.join(ROOT,'tests','world-sheets.test.cjs'),file],{cwd:ROOT,encoding:'utf8'});
 if(sheetCheck.status!==0)return {ok:false,why:'world-sheet rules: '+(sheetCheck.stdout.split('\n').find(l=>/^\s+- /.test(l))||'').trim().slice(0,200)};
 const browser=spawnSync(node,[path.join(ROOT,'tests','terra-browser-qa.mjs'),'--sheet',file],{cwd:ROOT,encoding:'utf8',timeout:600000});
 if(browser.status!==0)return {ok:false,why:'six-tab browser QA: '+String(browser.stderr||browser.stdout).split('\n').find(l=>/Error|assert|실패/.test(l))?.slice(0,200)||'failed'};
 return {ok:true};
}
const ID=/^terra-[a-z]+-\d{8}-[a-z0-9]{4,16}$/;
const arr=x=>Array.isArray(x)?x:[];
const DAY=86400000;
function writeSheet(dir,id,sheet){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(sheet,null,1)+'\n')}
const poolSheet=(d,sheet,today)=>({...sheet,status:'review',source:{type:'original',
 note:`Terra 자동 제작 사건(${d.category}). 세계 시트 규칙과 여섯 메뉴 브라우저 QA, 독립 검토 게이트를 통과해 ${today}에 배당 풀 후보로 올라옴. 실존 인물·사건과 무관한 가상 사건.`}});

async function pull({env=process.env,fetcher=globalThis.fetch,qa=realQA,limit=2,dry=false,dir=DIR,log=console.log,build=true,
 mode=env.TERRA_REVIEW_MODE,requeueDays=Number(env.TERRA_REQUEUE_DAYS)||10,now=()=>new Date(),maxStage=5,runBuild}={}){
 const rpc=rpcClient(env,fetcher),M=mode==='advisory'?'advisory':'required';
 const out={published:[],requeued:[],staged:[],waiting:[],audit:[],quarantined:[],skipped:[],mode:M};
 const today=now().toISOString().slice(0,10),set=(id,from,to,note,advisory=false)=>dry?true:rpc('terra_set_state',{p_id:id,p_from:from,p_to:to,p_note:note,p_advisory:advisory});

 /* 1. staged drafts: published only when the sheet is really on develop; never merged → back to 'verified' */
 for(const s of arr(await rpc('terra_list_drafts',{p_state:'staged',p_limit:50}))){
  const id=String(s?.id||'');if(!ID.test(id))continue;
  if(fs.existsSync(path.join(dir,id+'.json'))){await set(id,'staged','published','on develop');out.published.push(id);log(`✓ ${id} · develop에 병합 확인 → published`)}
  else if(s.staged_at&&(now()-new Date(s.staged_at))/DAY>=requeueDays){await set(id,'staged','verified',`not merged after ${requeueDays} days`);out.requeued.push(id);log(`↩ ${id} · ${requeueDays}일 동안 병합되지 않아 verified로 되돌림`)}
 }

 /* 2. automated QA for new drafts */
 for(const d of arr(await rpc('terra_take_drafts',{p_limit:limit}))){
  const id=String(d?.id||'');
  if(!ID.test(id)||d?.sheet?.id!==id||d?.sheet?.format!=='verdict-world-sheet/v1'){out.skipped.push(id);continue}
  if(fs.existsSync(path.join(dir,id+'.json'))){if(!dry)await rpc('terra_mark_draft',{p_id:id,p_state:'quarantine',p_note:'a sheet with this id is already in the pool'});out.quarantined.push(id);log(`✗ ${id} · 이미 배당 풀에 같은 id가 있어 격리`);continue}
  /* the browser QA writes its report only next to a sheet under pending/ (git-ignored: hidden worlds stay local) */
  const tmp=path.join(ROOT,'pending','pull-'+id);fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});const file=path.join(tmp,id+'.json');
  fs.writeFileSync(file,JSON.stringify(poolSheet(d,d.sheet,today),null,1)+'\n');
  let verdict;try{verdict=await qa(file)}catch(e){verdict={ok:false,why:'qa crashed'}}
  finally{try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}}
  if(verdict.ok){await set(id,'qa_pending','verified','automated QA passed');log(`· ${id} · 자동 QA 통과 → verified (독립 검토 대기)`)}
  else{if(!dry)await rpc('terra_mark_draft',{p_id:id,p_state:'quarantine',p_note:String(verdict.why||'failed').slice(0,280)});out.quarantined.push(id);log(`✗ ${id} · 격리 (${String(verdict.why||'').slice(0,120)})`)}
 }

 /* 3. the gate: verified drafts are staged only with a valid review (+ audit when high-risk) */
 const written=[];
 for(const v of arr(await rpc('terra_list_drafts',{p_state:'verified',p_limit:50}))){
  const id=String(v?.id||'');if(!ID.test(id))continue;
  const g=gate({category:v.category,hash:v.sheet_hash,review:v.review,audit:v.audit,mode:M});
  if(g.action==='quarantine'){await set(id,'verified','quarantine',g.reasons[0]);out.quarantined.push(id);log(`✗ ${id} · ${g.reasons[0]}`);continue}
  if(g.action==='audit'){await set(id,'verified','audit',g.reasons[0]);out.audit.push(id);log(`⏸ ${id} · ${g.reasons[0]}`);continue}
  if(g.action==='wait'){out.waiting.push(id);log(`⏳ ${id} · 대기: ${g.reasons[0]}`);continue}
  if(written.length>=maxStage){out.waiting.push(id);continue}
  const full=arr(await rpc('terra_get_draft',{p_id:id}))[0];
  if(!full||full.sheet?.id!==id||full.sheet?.format!=='verdict-world-sheet/v1'||full.sheet_hash!==v.sheet_hash){out.skipped.push(id);continue}
  if(fs.existsSync(path.join(dir,id+'.json'))){/* the sheet is already there (an earlier run stopped half way): just record the state */
   try{await set(id,'verified','staged','sheet already in the pool',g.advisory)}catch(e){out.skipped.push(id);log(`! ${id} · 상태 기록 실패: ${e.message}`);continue}
   out.staged.push(id);continue}
  if(!dry)writeSheet(dir,id,poolSheet(full,full.sheet,today));
  try{await set(id,'verified','staged',g.advisory?'advisory: staged without a review':'review'+(g.high?' + audit':'')+' passed',g.advisory)}
  catch(e){if(!dry)fs.rmSync(path.join(dir,id+'.json'),{force:true});out.skipped.push(id);log(`! ${id} · 상태 기록 실패로 시트를 되돌림: ${e.message}`);continue}
  written.push(id);out.staged.push(id);log(`✓ ${id} · 배당 풀 후보로 올림${g.advisory?' (advisory: 독립 검토 없음)':''}`);
 }
 for(const a of arr(await rpc('terra_list_drafts',{p_state:'audit',p_limit:50})))if(ID.test(String(a?.id||''))&&!out.audit.includes(a.id))out.audit.push(a.id);

 /* 4. the pool still builds; if not, take every sheet written in this run back at once */
 if(written.length&&!dry&&build){
  const b=(runBuild||(()=>spawnSync(process.execPath,[path.join(ROOT,'tests','build-sheets.cjs')],{cwd:ROOT,encoding:'utf8'})))();
  if(b.status!==0){
   for(const id of written){fs.rmSync(path.join(dir,id+'.json'),{force:true});try{await rpc('terra_set_state',{p_id:id,p_from:'staged',p_to:'verified',p_note:'build failed; taken back',p_advisory:false})}catch{}}
   out.staged=out.staged.filter(id=>!written.includes(id));
   throw Error('build-sheets failed; this run\'s sheets were taken back');
  }
 }
 log(`Terra pull(${M}): 후보 ${out.staged.length} · 병합 확인 ${out.published.length} · 되돌림 ${out.requeued.length} · 검토 대기 ${out.waiting.length} · 감사 대기 ${out.audit.length} · 격리 ${out.quarantined.length} · 건너뜀 ${out.skipped.length}`);
 return out;
}
module.exports={pull,realQA,ID,rpcClient};
if(require.main===module){
 const args=process.argv.slice(2),n=Number(args[args.indexOf('--limit')+1]),m=args[args.indexOf('--mode')+1];
 pull({limit:args.includes('--limit')&&n>0?n:2,dry:args.includes('--dry'),mode:args.includes('--mode')?m:undefined}).catch(e=>{console.error('Terra pull failed:',e.message);process.exit(1)});
}
