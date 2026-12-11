/* Writes the case brief (card.brief: the six questions + each side's claim) for world sheets with Codex.
 *   node tests/brief-author.cjs <sheet-id ...> [--apply] [--model <m>]        e.g. beta-family-003
 *   node tests/brief-author.cjs --all [--apply] [--limit N] [--concurrency 3]   every sheet that has no brief yet
 *   (--redo replaces a brief that already exists)
 *   node tests/brief-author.cjs --print-input <sheet-id>      the public input (to write a brief by hand)
 *   node tests/brief-author.cjs --apply-saved <sheet-id ...> [--redo]   insert the previews already saved under pending/
 * Without --apply the result is only printed and kept under pending/brief-<id>.json (git-ignored).
 *
 * The model sees PUBLIC information only: the card, the people, the places, the undisputed facts, the accuser's allegation
 * (worlds.did) and the defence's position (worlds.didnt.legal) — the same lines the case tab already shows. It never gets
 * the third world, what witnesses saw, or what the parties know. The result must pass tests/brief-lib.cjs (length budgets,
 * no leftover markers); one retry is allowed with the errors listed. --apply inserts one line after card.summary
 * and changes nothing else in the file. The text is sent to the model provider Codex uses. */
'use strict';
const fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const {KEYS,BUDGET,LABEL,briefErrors}=require('./brief-lib.cjs');
const DIR=path.join(__dirname,'..','world-sheets','cases'),PEND=path.join(__dirname,'..','pending');

const SCHEMA={type:'object',additionalProperties:false,required:KEYS,properties:Object.fromEntries(KEYS.map(k=>[k,{type:'string'}]))};
const RULES=`# 사건 한눈에 보기 작성 기준

법정 시뮬레이션의 재판장(플레이어)이 이 사건 화면에서 **가장 먼저, 30초 안에** 읽을 9줄을 쓴다. 입력은 공개된 사건 정보다.

칸: ${KEYS.map(k=>`${k}(${LABEL[k]}) 최대 ${BUDGET[k]}자`).join(' / ')}

규칙
1. **육하원칙에 맞게 구체적으로:** 누가(두 당사자: 이름 토큰·나이·직업), 언제(날짜·시각), 어디서(구체적 장소), 무엇을(일어난 일), 어떻게(수단·방법), 왜(동기).
2. **한 단어로 뭉뚱그리지 않는다.** "성폭행을 당했다", "피해를 입었다", "사기를 당했다", "폭행했다"처럼 결과만 말하는 말은 금지다. **어디서, 누구의 어느 신체 부위나 무엇을, 어떤 방법·도구로, 무엇을 했는지**를 공소장·소장에 적힌 수준으로 구체적으로 쓴다.
   - 나쁜 예: "{A|이} {B|을} 성폭행했다" / 좋은 예: "{A|이} 출근 시간 지하철 안에서 {B}의 가슴을 옷 위로 손으로 움켜쥐었다", "{A|이} 병원에서 수면마취를 한 {B|을} 회복실에서 강간했다"
   - 나쁜 예: "{A|이} {B|을} 때렸다" / 좋은 예: "{A|이} 주먹으로 {B}의 얼굴을 두 차례 때려 코뼈가 부러졌다"
   - 나쁜 예: "{A|이} 돈을 가로챘다" / 좋은 예: "{A|이} 투자 수익을 보장한다며 {B}에게서 3천만 원을 받아 개인 계좌로 옮겼다"
3. **직설적으로 쓴다(게임의 긴장감을 위해).** 법률 용어로 흐리거나 완곡하게 돌리지 않는다. 일상어로 행위와 결과를 그대로 쓴다. 단, 성행위의 과정·자세·감각 묘사, 상처의 생생한 모습, 피해자의 신체 특징이나 감정 장면, 감각적·자극적 수식은 쓰지 않는다. 기록 수준의 사실(행위·부위·장소·방법·결과)까지만 쓴다. 아동·청소년이 관련된 사건도 같은 수준(기록의 사실)으로만 쓴다.
4. **key(핵심 단서)는 사건을 가르는 객관적 사실 하나**를 쓴다. 입력의 undisputed(다툼 없는 사실·시간표)에서 고른다. 예: "피해자 몸에서 정액반응은 검출되지 않았다", "CCTV는 문제의 순간에 허리 아래가 가려진다", "블랙박스 시계가 실제보다 4초 빠르다", "계약서의 서명 날짜가 입금 이후다". 어느 쪽에 유리한지는 판단하지 않고 사실만 쓴다. 입력에 없는 사실은 쓰지 않는다. undisputed에 마땅한 사실이 없으면 사건을 가르는 쟁점을 한 문장으로 쓴다.
5. **어떻게·왜는 원고(검사)의 주장이다.** 사실로 단정하지 말고 "검사는 ~라고 본다", "~했다는 것"처럼 주장임이 드러나게 쓴다. what은 소장·공소장에 적힌 사건의 내용이다.
6. claimA는 원고(형사는 검사)가 무엇을 증명하겠다는지, claimB는 피고(피고인)가 무엇을 다투는지를 **각각 한 문장**으로. 둘이 같은 말을 되풀이하지 않는다.
7. 입력에 없는 사실을 지어내지 않는다. 어느 쪽이 진실인지 암시하지 않는다(중립).
8. 이름은 입력의 카드 문장과 같은 표기를 쓴다: 토큰 {A} {B} 와 조사 붙임 {A|은} {A|이} {A|을} {A|과}. 성별을 단정하는 말(그, 그녀, 아내, 남편 등)은 쓰지 않는다. "깎아내리다", "찾아내다"처럼 글자가 겹쳐도 성별 단어가 들어 있는 동사는 피한다.
9. 고등학생이 이해하는 쉬운 말. 말줄임표(…, ...)·괄호 설명·줄바꿈 금지. 숫자는 쓰되 게이지·점수는 쓰지 않는다.
10. 같은 문형을 되풀이하지 않는다. 특히 "검사는 ~라고 본다"를 모든 줄에 쓰지 말고 how·why에서만 쓴다.`;

const publicInput=s=>({card:{kind:s.card.kind,category:s.card.category,title:s.card.title,summary:s.card.summary,charge:s.card.charge?{name:s.card.charge.name,law:s.card.charge.law}:undefined,
  claim:s.card.claim?{amount:s.card.claim.amount,what:s.card.claim.what}:undefined,decision:s.card.decision?.what},
 people:(s.people||[]).map(p=>({key:p.key,name:p.name,role:p.role,age:p.age,job:p.job,family:p.family})),places:(s.places||[]).map(p=>p.name),
 date:s.common?.date,undisputed:{facts:s.common?.facts||[],timeline:(s.common?.timeline||[]).map(e=>({at:e.at,what:e.what}))},
 accuser_allegation:{legal:s.worlds?.did?.legal,act:s.worlds?.did?.act,motive:s.worlds?.did?.motive},defence_position:{legal:s.worlds?.didnt?.legal}});

function runCodex(dir,prompt,model){
 return new Promise((resolve,reject)=>{
  const args=['exec','--ephemeral','-s','read-only','-C',dir,'--skip-git-repo-check','--output-schema',path.join(dir,'schema.json'),...(model?['-m',model]:[]),prompt];
  const p=spawn('codex',args,{stdio:['ignore','pipe','pipe']});let out='',err='';
  const timer=setTimeout(()=>{p.kill();reject(Error('codex 시간 초과'))},10*60*1000);
  p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>err+=d);
  p.on('close',code=>{clearTimeout(timer);code===0?resolve(out):reject(Error('codex 실패: '+err.slice(-300)))});
 });
}
const parse=o=>{const m=String(o).match(/\{[\s\S]*\}\s*$/);if(!m)throw Error('JSON 없음');return JSON.parse(m[0])};

async function author(id,{model,apply=false,redo=false}={}){
 const file=path.join(DIR,id+'.json');if(!fs.existsSync(file))throw Error('시트가 없습니다: '+id);
 const raw=fs.readFileSync(file,'utf8'),s=JSON.parse(raw);
 const dir=path.join(PEND,'brief-'+id);fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'RULES.md'),RULES);fs.writeFileSync(path.join(dir,'input.json'),JSON.stringify(publicInput(s),null,1));fs.writeFileSync(path.join(dir,'schema.json'),JSON.stringify(SCHEMA));
 const base='RULES.md의 기준으로 input.json의 사건을 "한눈에 보기" 8줄로 쓰세요. 다른 파일이나 폴더는 읽지 마세요. 지정된 JSON 형식으로만 답하세요.';
 let brief=parse(await runCodex(dir,base,model)),errs=briefErrors(brief);
 if(errs.length){brief=parse(await runCodex(dir,base+'\n\n방금 결과의 문제: '+errs.join(' / ')+'\n이 문제를 모두 고쳐 다시 쓰세요. 상한을 넘기지 마세요.',model));errs=briefErrors(brief)}
 fs.writeFileSync(path.join(PEND,'brief-'+id+'.json'),JSON.stringify(brief,null,1)+'\n');
 if(errs.length)return {id,ok:false,brief,errs};
 if(apply)insertBrief(id,brief,{redo});
 return {id,ok:true,brief};
}
/* one line after card.summary; the rest of the file is untouched (checked: the sheet is identical without the brief) */
function insertBrief(id,brief,{redo=false}={}){
 const file=path.join(DIR,id+'.json');let raw=fs.readFileSync(file,'utf8');const s=JSON.parse(raw);
 if(redo&&s.card.brief){raw=raw.replace(/\n {2}"brief": .*,(?=\n)/,'');const t=JSON.parse(raw);if(t.card.brief)throw Error('기존 brief 줄을 지우지 못했습니다.');delete s.card.brief}
 const errs=briefErrors(brief);if(errs.length)throw Error('brief가 규칙에 맞지 않습니다: '+errs.join(' | '));
 if(s.card.brief)throw Error('이미 brief가 있습니다: '+id+' (--redo로 바꿀 수 있습니다)');
 const re=/(\n {2}"summary": .*,\n)/,i=raw.indexOf('"card"');
 const at=raw.slice(i).search(re);if(i<0||at<0)throw Error('card.summary 줄을 찾지 못했습니다.');
 const m=raw.slice(i).match(re),pos=i+at+m[0].length;
 const next=raw.slice(0,pos)+`  "brief": ${JSON.stringify(brief)},\n`+raw.slice(pos);
 const back=JSON.parse(next);delete back.card.brief;if(JSON.stringify(back)!==JSON.stringify(s))throw Error('삽입 뒤 다른 내용이 바뀌었습니다.');
 fs.writeFileSync(file,next);
}
module.exports={author,insertBrief,publicInput,RULES,SCHEMA};

if(require.main===module)(async()=>{
 const a=process.argv.slice(2),flag=n=>a.includes(n)?a[a.indexOf(n)+1]:undefined,apply=a.includes('--apply'),model=flag('--model');
 if(a.includes('--print-input')){   // the public input for one sheet (for a human or another model to write the brief by hand)
  for(const id of a.filter(x=>/^[a-z0-9][a-z0-9-]*$/.test(x)))console.log(JSON.stringify(publicInput(JSON.parse(fs.readFileSync(path.join(DIR,id+'.json'),'utf8'))),null,1));
  return;
 }
 if(a.includes('--apply-saved')){   // apply the previews already under pending/ without asking the model again
  for(const id of a.filter(x=>/^[a-z0-9][a-z0-9-]*$/.test(x))){try{insertBrief(id,JSON.parse(fs.readFileSync(path.join(PEND,'brief-'+id+'.json'),'utf8')),{redo:a.includes('--redo')});console.log('적용: '+id)}catch(e){console.log('✗ '+id+'  '+e.message);process.exitCode=1}}
  return;
 }
 let ids=a.filter(x=>/^[a-z0-9][a-z0-9-]*$/.test(x)&&x!==flag('--model')&&x!==flag('--limit')&&x!==flag('--concurrency'));
 if(a.includes('--all')){
  ids=fs.readdirSync(DIR).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).filter(id=>{const s=JSON.parse(fs.readFileSync(path.join(DIR,id+'.json'),'utf8'));return (a.includes('--redo')||!s.card?.brief)&&['review','ready'].includes(s.status)});
  if(flag('--limit'))ids=ids.slice(0,Number(flag('--limit')));
 }
 if(!ids.length)return console.log('사용법: node tests/brief-author.cjs <sheet-id ...> | --all [--limit N] [--apply] [--concurrency 3]');
 const conc=Math.max(1,Math.min(5,Number(flag('--concurrency'))||2)),results=[];let next=0;
 await Promise.all(Array.from({length:conc},async()=>{while(next<ids.length){const id=ids[next++];
  try{const r=await author(id,{model,apply,redo:a.includes('--redo')});results.push(r);console.log(`${r.ok?'✓':'✗'} ${id}${r.ok?'':'  '+r.errs.join(' | ')}`)}catch(e){results.push({id,ok:false,errs:[e.message]});console.log(`✗ ${id}  ${e.message}`)}}}));
 console.log(`\n완료: 성공 ${results.filter(r=>r.ok).length} · 실패 ${results.filter(r=>!r.ok).length}${apply?'':'  (--apply 없이: pending/brief-<id>.json에만 저장)'}`);
 for(const r of results.filter(r=>r.ok).slice(0,3))console.log('\n'+r.id+'\n'+KEYS.map(k=>`  ${LABEL[k]}: ${r.brief[k]}`).join('\n'));
})().catch(e=>{console.error('brief-author 실패:',e.message);process.exit(1)});
