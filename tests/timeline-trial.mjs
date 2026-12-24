/* Timeline trial scenes (v12.6). Run: node tests/timeline-trial.mjs
 * Witness/order scenes as popups, pause + resume across a reload, skipping, truth untouched. Switch: localStorage verdict_timeline=1. */
import {deep} from './lib/deep.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {courtUI} from './lib/court-ui.mjs';
const base=process.cwd(),SEEDS=1;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(q,r)=>{const f=path.resolve(base,'.'+decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(base)){r.writeHead(403);return r.end()}try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end('')}});
await new Promise(o=>server.listen(0,'127.0.0.1',o));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=deep(await chromium.launch({headless:true}));
const page=await browser.newPage({viewport:{width:390,height:844}});
await page.addInitScript(()=>{try{localStorage.setItem('verdict_match_off','1');localStorage.setItem('verdict_timeline','1')}catch{}});   // this test covers the scripted trial; match trials: tests/match-play.mjs
const errs=[];page.on('pageerror',e=>errs.push(e.message));
// popups by kind and waits on game state (tests/lib/court-ui.mjs); nothing clears a popup by force
const boot=async()=>{await page.locator('#verdict-entry').waitFor();await page.locator('#profile-continue').click();await page.waitForFunction(()=>typeof S!=='undefined'&&S.name,null,{timeout:30000});await page.evaluate(()=>VerdictCurated.loadAll())};
const modalText=()=>page.evaluate(()=>document.querySelector('#modal-root .modal')?.innerText||'');
const T4=()=>page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;return {heard:t.heard.length,q:t.qLeft,truth:t.truth,paused:!!t.scenePaused,skip:(t.sceneSkip||[]).length,day:t.day}});
/* answer popups that are not scenes (objections, notices) the way a player would; returns when a scene or nothing is open */
const clear=async()=>{for(let n=0;n<14;n++){
 await page.waitForTimeout(150);
 const txt=await modalText();if(!txt)return 'none';
 if(/사건의 내막|증거를 살펴보세요|증언대에 섰어요|재판장이 확인할 것|오늘 할 일을 마쳤어요|의 증언|증거 결정|주문을 냈어요|증언이 엇갈려요|말과 어긋나는 증거가 있어요|대질 신문 결과|증거를 내밀었어요|재판장의 결정/.test(txt))return 'scene';
 const card=page.locator('#modal-root [data-kind="card"][data-choice="reject"]');
 if(await card.count()){await card.first().click();continue}
 const close=page.locator('#modal-root [data-action="dismiss"]');
 if(await close.count()){await close.first().click();continue}
 throw new Error('unknown popup: '+txt.slice(0,100))}
 throw new Error('popups keep coming')};
try{
 await page.goto(url,{waitUntil:'networkidle'});
 await page.locator('#profile-continue').click();await page.locator('#playerName').fill('타임라인 검증');
 await page.locator('[data-action="start"]').last().click();
 await page.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true,{timeout:30000});
 await page.waitForFunction(()=>(S.casePacks||[]).some(p=>p.packId==='v6-new-30'),null,{timeout:10000});await page.evaluate(()=>VerdictCurated.loadAll());
 const id=await page.evaluate(()=>{for(const c of S.generatedCases)S.cases[c.id].referred=true;const cand=CasePackEngine.pool(S).find(x=>x.a.id==='v6-homicide-cold-storage');const c=createGeneratedCase(cand);S.cases[c.id]??={phase:0,actions:[],clues:[],flags:[],verdict:null};c.week=S.week;ui.tab='court';ui.caseId=c.id;save();render();return c.id});
 await page.locator('.t4-tabs').waitFor();
 assert.ok(await page.evaluate(()=>S.timelineTrial!==true),'the switch is off in the save; the localStorage flag turns the flow on for this test');
 // the open button starts the flow: the first scene is a witness on the stand
 await page.locator('[data-action="t4"][data-kind="open"]').first().click();
 assert.equal(await clear(),'scene');
 let txt=await modalText();assert.match(txt,/사건의 내막/,'first scene: the story of the case');
 assert.match(txt,/사건/);assert.ok(await page.locator('#modal-root .t4-story-title').count(),'page 1 is a cover with the case title');
 assert.ok(txt.length<600,'a story page is short');assert.doesNotMatch(txt,/증인부터 보기/,'the choice only comes at the end of the story');
 assert.ok(await page.locator('#modal-root [data-do="stop"]').count(),'pause is offered on the story too');
 const seen=[];for(let k=0;k<3;k++){seen.push(await modalText());await page.locator('#modal-root [data-do="storynext"]').click();await page.waitForTimeout(150)}
 const lastPage=await modalText();assert.match(lastPage,/풀리지 않은 질문/);assert.match(lastPage,/증인부터 보기/);assert.match(lastPage,/증거부터 보기/);
 assert.ok(seen.some(x=>/그날/.test(x))&&seen.some(x=>/엇갈린 말/.test(x)),'pages: 사건 · 그날 · 엇갈린 말 · 풀리지 않은 질문');
 await page.locator('#modal-root [data-do="storyprev"]').click();assert.match(await modalText(),/엇갈린 말/,'back works');await page.locator('#modal-root [data-do="storynext"]').click();
 const t0=await T4();assert.equal(t0.heard,0);
 // 증거부터: evidence scenes come first, one decision per scene
 await page.locator('#modal-root [data-do="flow"][data-v="evidence"]').click();assert.equal(await clear(),'scene');
 txt=await modalText();assert.match(txt,/증거를 살펴보세요/,'증거부터 → an evidence scene');
 const ev0=await page.evaluate(()=>S.cases[ui.caseId].trial4.evidence.filter(e=>e.decision).length);
 await page.locator('#modal-root [data-do="evd"][data-choice="use"]').click();
 await page.waitForFunction(n=>S.cases[ui.caseId].trial4.evidence.filter(e=>e.decision).length>n,ev0,{timeout:10000});
 assert.equal((await page.evaluate(()=>S.cases[ui.caseId].trial4.flow)),'evidence');
 assert.deepEqual((await T4()).truth,t0.truth,'deciding evidence never touches the truth');
 // the choice is answered: a reveal says what was recorded and where the issue stands, then the next scene
 assert.equal(await clear(),'scene');txt=await modalText();assert.match(txt,/증거 결정/);assert.match(txt,/다음 장면/);
 await page.locator('#modal-root [data-do="next"]').click();
 // leave the rest of the evidence for later → the witnesses follow
 for(let n=0;n<12;n++){await clear();if(!/증거를 살펴보세요/.test(await modalText()))break;await page.locator('#modal-root [data-do="skipe"],#modal-root [data-do="skipf"],#modal-root [data-do="skipc"],#modal-root [data-do="next"]').click()}
 txt=await modalText();assert.match(txt,/증언대에 섰어요/,'after the evidence, a witness takes the stand');
 console.log('  ✓ opening a session starts with the story, then 증거부터/증인부터, evidence as scenes (use / later), witnesses follow');
 assert.ok(await page.locator('#modal-root [data-do="ask"]').count()>=1&&await page.locator('#modal-root [data-do="ask"]').count()<=3,'1~3 questions offered');
 assert.ok(await page.locator('#modal-root [data-do="stop"]').count(),'pause is always offered');
 const before=await T4();
 console.log('  ✓ opening a session starts with a witness scene (1~3 questions, pause offered)');
 // choosing a question runs the engine's own ask: one more answer on record, one question less today
 await page.locator('#modal-root [data-do="ask"]').first().click();
 await page.waitForFunction(h=>S.cases[ui.caseId].trial4.heard.length>h,before.heard,{timeout:10000});
 // the answer is shown as a reveal: the witness's words, the room's reaction, where the issue stands
 assert.equal(await clear(),'scene');txt=await modalText();assert.match(txt,/의 증언/);assert.match(txt,/문\./);assert.match(txt,/쟁점 ·/);assert.match(txt,/다음 장면/);
 await page.locator('#modal-root [data-do="next"]').click();
 const after=await T4();
 assert.equal(after.heard,before.heard+1);assert.equal(after.q,before.q-1);assert.deepEqual(after.truth,before.truth,'the hidden truth is never touched by a scene');
 assert.equal(await clear(),'scene');
 console.log('  ✓ a choice asks exactly one question, the next scene follows, the truth stays fixed');
 // pause → state is saved on the trial; reload; resume continues at the same point
 await page.locator('#modal-root [data-do="stop"]').click();
 await page.waitForFunction(()=>S.cases[ui.caseId].trial4.scenePaused===true);
 assert.equal(await page.locator('#modal-root .modal').count(),0,'pausing closes the scene');
 const paused=await T4();
 await page.reload({waitUntil:'networkidle'});await boot();
 await page.evaluate(i=>{ui.tab='court';ui.caseId=i;render()},id);await page.locator('.t4-tabs').waitFor();
 const back=await T4();assert.equal(back.heard,paused.heard);assert.equal(back.q,paused.q);assert.equal(back.paused,true,'the pause survives a reload');
 assert.equal(await page.locator('#modal-root .modal').count(),0,'coming back does not force a popup');
 const resume=page.locator('[data-action="t4scene"][data-do="resume"]');assert.match(await resume.first().innerText(),/이어하기/);
 await resume.first().click();assert.equal(await clear(),'scene');
 assert.equal((await T4()).paused,false);
 console.log('  ✓ pause persists across a reload and "이어하기" resumes from the same point');
 // skip everything: the flow ends with the end-of-day popup
 for(let n=0;n<40;n++){
  txt=await modalText();if(/오늘 할 일을 마쳤어요/.test(txt))break;
  const skip=page.locator('#modal-root [data-do="skipw"],#modal-root [data-do="skipo"],#modal-root [data-do="skipe"],#modal-root [data-do="skipf"],#modal-root [data-do="skipc"],#modal-root [data-do="next"]');
  assert.ok(await skip.count(),'every scene can be skipped: '+txt.slice(0,80));
  await skip.first().click();await clear();
 }
 assert.match(await modalText(),/오늘 할 일을 마쳤어요/);
 assert.ok(await page.locator('#modal-root [data-action="t4end"]').count(),'the end popup offers to close the hearing');
 const fin=await T4();assert.ok(fin.skip>=1);assert.deepEqual(fin.truth,before.truth);
 console.log('  ✓ skipping every scene ends in "오늘 할 일을 마쳤어요" with the end-hearing button');
 // before the verdict window opens, the clerk sums up the record once (판결 전 총정리)
 await page.locator('#modal-root [data-action="dismiss"]').first().click();
 await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;t.daysDone=t.minDays;ui.t4tab='verdict';ui.vsheet=null;render()});
 const heard0=(await T4()).heard;
 await page.locator('[data-action="t4sheet"][data-v="open"]').click();
 await page.locator('#modal-root .t4-recap').waitFor();
 txt=await modalText();assert.match(txt,/판결 전 총정리/);assert.match(txt,/서기/);assert.match(txt,/증언 \d+건 · 증거 사용/);
 assert.ok(await page.locator('#modal-root .t4-recap-iss').count()>=1,'one card per issue');
 assert.equal(await page.evaluate(()=>!!ui.vsheet),false,'the verdict window waits for the summing-up');
 assert.equal((await T4()).heard,heard0,'the summing-up changes nothing in the record');
 await page.locator('#modal-root [data-do="recapgo"]').click();
 await page.waitForFunction(()=>!!ui.vsheet&&S.cases[ui.caseId].trial4.recapSeen===true);
 assert.equal(await page.locator('#modal-root .modal').count(),0);
 await page.evaluate(()=>{ui.vsheet=null;render()});await page.locator('[data-action="t4sheet"][data-v="open"]').click();
 assert.equal(await page.evaluate(()=>!!ui.vsheet),true,'the summing-up is shown only once');
 console.log('  ✓ before the verdict window: a one-time clerk summing-up per issue, record untouched, then the verdict window opens');
 // skipped things are still in the tabs (기록실)
 await page.evaluate(()=>{ui.vsheet=null;ui.t4tab='case';render()});await page.locator('.t4-tabs').waitFor();
 assert.equal(errs.length,0,'no page errors: '+errs.join(' | '));
 console.log('timeline-trial: ok');
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();server.close()}
