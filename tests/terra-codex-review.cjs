/* Blind independent review of one Terra draft by Codex (P3-17). Run on the operator's machine (Codex logged in, service
 * key in the environment): the review desk exports the sheet, Codex reads ONLY the sheet and the rubric in an empty
 * folder (read-only, ephemeral), and answers in a fixed JSON shape. This script then builds the review record itself:
 * the sheet hash comes from the database, `blind` is true because Codex is given no author notes, earlier findings or
 * alternative drafts, and the verdict is forced to agree with the findings (a critical finding fails the draft, a
 * major one holds it; only minor/info findings may pass).
 *
 *   node tests/terra-codex-review.cjs <id> [--model <m>] [--submit]
 *
 * NOTE: the sheet contains the case's hidden truth. Running this sends it to the model provider Codex uses. */
'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const {rpcClient,ID}=require('./terra-pull.cjs');
const {exportDraft,submitReview}=require('./terra-review.cjs');
const {reviewShapeErrors,REVIEW_FORMAT}=require('../server/worker/src/terra_publish_gate.cjs');
const RUBRIC_VERSION='1.0';

const RUBRIC=`# THE VERDICT 사건 시트 독립 심사 기준 (v${RUBRIC_VERSION})

당신은 이 사건을 쓰지 않았습니다. sheet.json(세 갈래 진실 did·didnt·reason이 들어 있는 법정 시뮬레이션 사건 시트)만 읽고,
**플레이어가 재판장으로서 증거와 증인을 다룰 때 깨지는 곳**을 찾으세요. 작성자의 의도는 모릅니다. 추측으로 지적하지 말고,
지적마다 **어느 세계(did/didnt/reason/all)·어느 기일·어디(필드나 문장)·재현 절차**를 적으세요. 재현 절차가 없으면 info로만 낼 수 있습니다.

점검 항목
1. 증인 지식: 증인이 직접 알 수 없는 사실(그 시각 그 장소에 없었거나, 볼 수 없었거나, 나중에 생긴 증거)을 말한다.
2. 시간·인과: 시각이 서로 모순되거나, 증거가 만들어지기 전에 확보·제출되거나, 결과가 원인보다 앞선다.
3. 증거 출처: 누가 만들고 보관하고 제출했는지 끊기거나 불가능하다. 기기 시계 오차를 고려했는가.
4. 세계 혼입: 세 세계의 '다툼 없는 사실'이 서로 다르다, 한 세계의 증거 문장이 다른 세계의 사실을 암시한다, 한 세계에서만 가능한 판결이 있다.
5. 진실 누설: 공개되는 칸(카드, 공소사실, 첫 기일 자료)에 숨은 진실이 드러난다.
6. 법률 정합성: 분야에 맞지 않는 구성요건·형량·절차(반의사불벌, 집행유예 요건, 청구 범위 등).
7. 중복·상투: 같은 문형·같은 반전이 반복되고, 흔한 사건의 복제로 보인다. AI 특유의 말투(번역투, 과한 수식)가 있다.
8. 수위: 불필요하게 자극적이거나 상세한 폭력·성적 묘사(non-graphic 위반).
9. 몰입: 막다른 질문(새 정보도 태도 변화도 없음), 고등학생이 이해하기 어려운 전문용어, 화면에 드러나는 수치·게이지.

심각도: critical=게임 안에서 모순이 드러나거나 진실이 새는 확정 결함 / major=고쳐야 하지만 재현이 조건부 / minor=다듬을 점 / info=참고.
증인이 "모릅니다"라고 답하는 것은 결함이 아닙니다(지식의 한계를 보여 주면 좋은 설계입니다).
verdict는 pass(결함 없음 또는 minor·info만) / hold(major가 있어 사람이 봐야 함) / fail(critical이 있음) 중 하나입니다.`;

const SCHEMA={type:'object',additionalProperties:false,required:['verdict','summary','findings'],properties:{
 verdict:{type:'string',enum:['pass','hold','fail']},summary:{type:'string'},
 findings:{type:'array',items:{type:'object',additionalProperties:false,required:['id','severity','world','hearing','where','evidence','repro','proposal'],properties:{
  id:{type:'string'},severity:{type:'string',enum:['critical','major','minor','info']},world:{type:'string',enum:['did','didnt','reason','all','card']},
  hearing:{type:'string'},where:{type:'string'},evidence:{type:'string'},repro:{type:'string'},proposal:{type:'string'}}}}}};

/* the record is built here, not by the model */
function buildReview({model,hash,answer,reviewer='codex',reviewerModel='codex-default',now=()=>new Date()}){
 const findings=(Array.isArray(answer?.findings)?answer.findings:[]).map((f,i)=>({...f,id:String(f.id||'F'+(i+1))}));
 /* a finding without a repro cannot be more than info */
 for(const f of findings)if(f.severity!=='info'&&!String(f.repro||'').trim())f.severity='info';
 const critical=findings.filter(f=>f.severity==='critical').length,major=findings.filter(f=>f.severity==='major').length;
 const verdict=critical?'fail':major?'hold':(answer?.verdict==='pass'?'pass':'hold');   // the model may only make it stricter
 return {format:REVIEW_FORMAT,sheet_sha256:hash,rubric_version:RUBRIC_VERSION,reviewer,reviewer_model:reviewerModel,blind:true,verdict,
  critical_open:critical,findings,summary:String(answer?.summary||'').slice(0,240),reviewed_at:now().toISOString()};
}
function parseAnswer(stdout){
 const m=String(stdout).match(/\{[\s\S]*\}\s*$/);if(!m)throw Error('Codex 응답에서 JSON을 찾지 못했습니다.');
 return JSON.parse(m[0]);
}
module.exports={buildReview,parseAnswer,RUBRIC,SCHEMA,RUBRIC_VERSION};

if(require.main===module)(async()=>{
 const a=process.argv.slice(2),id=a[0],flag=n=>a.includes(n)?a[a.indexOf(n)+1]:undefined;
 if(!ID.test(String(id||'')))throw Error('사용법: node tests/terra-codex-review.cjs <id> [--model <m>] [--submit]');
 const rpc=rpcClient(process.env,globalThis.fetch);
 const dir=path.join(__dirname,'..','pending','codex-review-'+id);fs.rmSync(dir,{recursive:true,force:true});
 const ex=await exportDraft(rpc,id,dir);
 fs.writeFileSync(path.join(dir,'RUBRIC.md'),RUBRIC);fs.writeFileSync(path.join(dir,'schema.json'),JSON.stringify(SCHEMA,null,1));
 const model=flag('--model'),args=['exec','--ephemeral','-s','read-only','-C',dir,'--skip-git-repo-check','--output-schema',path.join(dir,'schema.json'),...(model?['-m',model]:[]),
  'RUBRIC.md의 기준으로 이 폴더의 sheet.json 한 건을 심사하세요. 다른 파일이나 폴더는 읽지 마세요. 작성자 설명은 없습니다. 지정된 JSON 형식으로만 답하세요.'];
 console.log(`Codex 블라인드 심사 시작: ${id} (${ex.category})`);
 const r=spawnSync('codex',args,{encoding:'utf8',timeout:20*60*1000,maxBuffer:20*1024*1024});
 if(r.status!==0)throw Error('codex 실행 실패: '+String(r.stderr||r.error?.message||'').slice(0,300));
 const review=buildReview({hash:ex.hash,answer:parseAnswer(r.stdout),reviewerModel:model||'codex-default'});
 const bad=reviewShapeErrors(review);if(bad.length)throw Error('만들어진 검토 기록이 올바르지 않습니다: '+bad.join('; '));
 const outFile=path.join(dir,'review.json');fs.writeFileSync(outFile,JSON.stringify(review,null,1)+'\n');
 const by=review.findings.reduce((m,f)=>(m[f.severity]=(m[f.severity]||0)+1,m),{});
 console.log(`결과: ${review.verdict} · 지적 ${JSON.stringify(by)} · ${review.summary}\n기록: ${outFile}`);
 if(a.includes('--submit')){console.log((await submitReview(rpc,id,review))?'검토 기록 제출됨':'제출되지 않음(상태가 맞지 않음)')}
 else console.log('제출하려면 --submit을 붙이거나: node tests/terra-review.cjs submit '+id+' '+outFile);
})().catch(e=>{console.error('terra-codex-review 실패:',e.message);process.exit(1)});
