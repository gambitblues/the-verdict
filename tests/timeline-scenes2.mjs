/* Timeline trial scenes 2 (v13.4). Run: node tests/timeline-scenes2.mjs
 * 대질(face), 증거로 반박(confront) and objection/request rulings as scenes with a result beat; truth untouched. */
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
 if(/사건의 내막|증거를 살펴보세요|증언대에 섰어요|재판장이 확인할 것|오늘 할 일을 마쳤어요|의 증언|증거 결정|주문을 냈어요/.test(txt))return 'scene';
 const card=page.locator('#modal-root [data-kind="card"][data-choice="reject"]');
 if(await card.count()){await card.first().click();continue}
 const close=page.locator('#modal-root [data-action="dismiss"]');
 if(await close.count()){await close.first().click();continue}
 throw new Error('unknown popup: '+txt.slice(0,100))}
 throw new Error('popups keep coming')};
try{
 await page.goto(url,{waitUntil:'networkidle'});
 await page.locator('#profile-continue').click();await page.locator('#playerName').fill('장면 검증');
 await page.locator('[data-action="start"]').last().click();
 await page.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true,{timeout:30000});
 await page.waitForFunction(()=>(S.casePacks||[]).some(p=>p.packId==='v6-new-30'),null,{timeout:10000});await page.evaluate(()=>VerdictCurated.loadAll());
 const mk=aid=>page.evaluate(a=>{ui.modal=null;ui.sceneFlow=false;document.getElementById('modal-root').innerHTML='';for(const c of S.generatedCases)S.cases[c.id].referred=true;const cand=CasePackEngine.pool(S).find(x=>x.a.id===a);const c=createGeneratedCase(cand);S.cases[c.id]??={phase:0,actions:[],clues:[],flags:[],verdict:null};c.week=S.week;ui.tab='court';ui.caseId=c.id;save();render();return c.id},aid);
 const toFlow=async v=>{for(let k=0;k<5&&!(await page.locator('#modal-root [data-do="flow"]').count());k++){await page.locator('#modal-root [data-do="storynext"]').click();await page.waitForTimeout(120)}await page.locator('#modal-root [data-do="flow"][data-v="'+v+'"]').click()};
 const openIt=async()=>{await page.locator('.t4-tabs').waitFor();await page.locator('[data-action="t4"][data-kind="open"]').first().click();};

 // ---- A. two witnesses on opposite sides of one issue → a 대질 scene comes before anything else
 await mk('v6-homicide-cold-storage');
 const setup=await page.evaluate(()=>{const TP=VerdictTrialPlay,c=openCases().find(x=>x.id===ui.caseId),st=S.cases[c.id],t=TP.ensure(c,st);
  const q0=TP.questions(c,t,0)[0],q1=TP.questions(c,t,1)[0];const issue=q0.issue;
  t.heard.push({w:0,q:q0.id,side:'p',issue,day:1},{w:1,q:q1.id,side:'d',issue,day:1});save();return {issue,pair:!!TP.clashPair(t,issue)}});
 assert.ok(setup.pair,'the injected record is a clash');
 await openIt();
 assert.equal(await clear(),'scene');await toFlow('witness');
 await page.waitForFunction(()=>/증언이 엇갈려요/.test(document.querySelector('#modal-root .modal')?.innerText||''),null,{timeout:8000});
 let txt=await modalText();assert.match(txt,/대질 신문 하기/);assert.match(txt,/그냥 넘어가기/);assert.match(txt,/신문 2번/);
 const a0=await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;return {q:t.qLeft,truth:t.truth,heard:t.heard.length}});
 await page.locator('#modal-root [data-do="face"]').click();
 await page.waitForFunction(()=>/대질 신문 결과/.test(document.querySelector('#modal-root .modal')?.innerText||''),null,{timeout:8000});
 const a1=await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;return {q:t.qLeft,truth:t.truth,faced:t.faced.slice(),heard:t.heard.length}});
 assert.equal(a1.q,a0.q-2,'a 대질 costs two questions');assert.equal(a1.faced.length,1);assert.deepEqual(a1.truth,a0.truth,'the outcome never touches the truth');
 txt=await modalText();assert.match(txt,/다음 장면/);
 await page.locator('#modal-root [data-do="next"]').click();
 await page.waitForFunction(()=>!/대질 신문 결과/.test(document.querySelector('#modal-root .modal')?.innerText||''));
 assert.doesNotMatch(await modalText(),/증언이 엇갈려요/,'a 대질 is offered once per issue');
 console.log('  ✓ a clash opens a 대질 scene first: two quotes, 2 questions, a result beat, offered once');
 // skipping it keeps it out of the flow but not out of the tabs
 await mk('v6-homicide-cold-storage');
 await page.evaluate(()=>{const TP=VerdictTrialPlay,c=openCases().find(x=>x.id===ui.caseId),t=TP.ensure(c,S.cases[c.id]);const q0=TP.questions(c,t,0)[0],q1=TP.questions(c,t,1)[0];t.heard.push({w:0,q:q0.id,side:'p',issue:q0.issue,day:1},{w:1,q:q1.id,side:'d',issue:q0.issue,day:1});save()});
 await openIt();assert.equal(await clear(),'scene');await toFlow('witness');
 await page.waitForFunction(()=>/증언이 엇갈려요/.test(document.querySelector('#modal-root .modal')?.innerText||''));
 await page.locator('#modal-root [data-do="skipf"]').click();
 await page.waitForFunction(()=>!/증언이 엇갈려요/.test(document.querySelector('#modal-root .modal')?.innerText||''));
 assert.equal(await page.evaluate(()=>S.cases[ui.caseId].trial4.faced?.length||0),0,'skipping does not hold a 대질');
 console.log('  ✓ "그냥 넘어가기" leaves the 대질 for the tabs');

 // ---- B. a witness's words against a record → a 증거로 반박 scene
 await mk('v6-homicide-cold-storage');
 const cf=await page.evaluate(()=>{const TP=VerdictTrialPlay,c=openCases().find(x=>x.id===ui.caseId),st=S.cases[c.id],t=TP.ensure(c,st);
  const e=t.evidence.find(x=>{const d=TP.evDetail(c,x);return d&&(d.side==='p'||d.side==='d')});if(!e)return null;
  const d=TP.evDetail(c,e);e.decision='use';const q0=TP.questions(c,t,0)[0];
  t.heard.push({w:0,q:q0.id,side:d.side==='p'?'d':'p',issue:d.issue,day:1});save();return {n:TP.conflicts(c,t,0).length}});
 assert.ok(cf&&cf.n>=1,'a conflicting record exists for witness 0');
 await openIt();assert.equal(await clear(),'scene');await toFlow('witness');
 await page.waitForFunction(()=>/말과 어긋나는 증거가 있어요/.test(document.querySelector('#modal-root .modal')?.innerText||''),null,{timeout:8000});
 const b0=await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;return {q:t.qLeft,truth:t.truth}});
 await page.locator('#modal-root [data-do="confront"]').click();
 await page.waitForFunction(()=>/증거를 내밀었어요/.test(document.querySelector('#modal-root .modal')?.innerText||''),null,{timeout:8000});
 const b1=await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;return {q:t.qLeft,truth:t.truth}});
 assert.equal(b1.q,b0.q-1,'showing a record costs one question');assert.deepEqual(b1.truth,b0.truth);
 await page.locator('#modal-root [data-do="next"]').click();
 console.log('  ✓ a statement against a record opens a 증거로 반박 scene: 1 question, a result beat, truth fixed');

 // ---- C. objections and requests are scenes too: pending ones are asked first, a ruling gets a result beat
 let found=null;
 for(const type of ['delay','objection']){
  await mk('v6-homicide-cold-storage');
  await page.evaluate(ty=>{const TP=VerdictTrialPlay,c=openCases().find(x=>x.id===ui.caseId),t=TP.ensure(c,S.cases[c.id]);
   t.cards=[{id:'zz-'+ty,type:ty,choice:null,by:'p',valid:true,weeks:2}];save()},type);
  await openIt();await page.waitForTimeout(500);
  if(/일어섭니다/.test(await modalText())){found=type;break}
 }
 assert.ok(found,'some case raises a request/objection at the opening of a session');
 txt=await modalText();assert.ok(await page.locator('#modal-root [data-kind="card"]').count()>=1);
 assert.ok(await page.locator('#modal-root [data-do="stop"]').count(),'a request can be paused, not postponed');
 assert.equal(await page.locator('#modal-root [data-action="dismiss"]').count(),0,'no "나중에 답하기" in the timeline');
 await page.locator('#modal-root [data-kind="card"][data-choice="reject"]').first().click();
 await page.waitForFunction(()=>/재판장의 결정|일어섭니다|사건의 내막/.test(document.querySelector('#modal-root .modal')?.innerText||''),null,{timeout:8000});
 for(let n=0;n<6;n++){
  txt=await modalText();
  if(/재판장의 결정/.test(txt)){assert.match(txt,/다음 장면/);await page.locator('#modal-root [data-do="next"]').click();await page.waitForTimeout(200);break}
  const r=page.locator('#modal-root [data-kind="card"][data-choice="reject"]');if(await r.count()){await r.first().click();await page.waitForTimeout(250);continue}
  break;
 }
 console.log('  ✓ requests/objections: asked as scenes (pause, no postponing), the ruling gets a result beat ('+found+')');
 assert.equal(errs.length,0,'no page errors: '+errs.join(' | '));
 console.log('timeline-scenes2: ok');
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();server.close()}
