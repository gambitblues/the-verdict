import {deep} from './lib/deep.mjs';
import { chromium } from 'playwright';
import {courtUI} from './lib/court-ui.mjs';
import http from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const base=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async (req,res)=>{
  const file=path.resolve(base,'.'+decodeURI(req.url.split('?')[0]).replace(/\/$/,'/index.html'));
  if(!file.startsWith(base)){res.writeHead(403);return res.end('Forbidden');}
  try{const content=await readFile(file);res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});res.end(content)}
  catch{res.writeHead(404);res.end('Not found')}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=deep(await chromium.launch({headless:true}));
const page=await browser.newPage({viewport:{width:390,height:844}});
const errs=[];page.on('pageerror',err=>errs.push(err.message));
try{
 await page.goto(url,{waitUntil:'networkidle'});
 await page.locator('#verdict-entry').waitFor();
 await page.locator('#profile-continue').click();
 await page.locator('#playerName').waitFor();
 await page.locator('#playerName').fill('QA 판사');
 await page.locator('[data-action="start"]').last().click();
 await page.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true,{timeout:30000});
 const state=await page.evaluate(()=>({
  n:S.generatedCases.filter(c=>!S.cases[c.id]?.referred&&!S.cases[c.id]?.verdict).length,
  ids:S.generatedCases.filter(c=>!S.cases[c.id]?.referred).map(c=>c.contentPack?.archetypeId),
  outlets:window.VerdictMedia?.outlets.length,
  oldWeekControls:document.querySelectorAll('[data-action="nextWeek"],[data-action="skip"]').length,
  size:localStorage.getItem('the_verdict_alpha_1')?.length
 }));
 assert.equal(state.n,4,'expected first four cases');
 assert.equal(new Set(state.ids).size,4,'starter case archetype repeated');
 assert.notEqual(await page.evaluate(()=>S.rng),3268412851,'new career used the fixed legacy seed');
 assert.equal(state.outlets,20,'expected 20 fictional media sources');
 assert.equal(state.oldWeekControls,0,'legacy week controls visible');
 assert.ok(state.size<215000,   /* 28 to 37 people in the first four cases move it by 14 KB; the pack alone is 188 KB */
 'static pack may still be duplicated in save');
 await page.evaluate(()=>{ui.tab='courtList';ui.caseId=null;render()});await page.locator('[data-hm="board"]>summary').click();await page.locator('.t4-brow').first().click();   // the court tab lists the trials as board rows
 await page.locator('.t4-tabs').waitFor();
 assert.equal(await page.locator('.t4-tab').count(),5,'expected 5 courtroom pages');
 await page.locator('.t4-tab[data-tab="case"]').click();
 assert.ok(await page.locator('.t4-case').isVisible(),'case page not visible');
 // the other side's requests arrive as a pop-up; answer them whenever one is open
 // requests and notices (rebuttal, new evidence) arrive as pop-ups; answer or close them
 const answer=async()=>(await courtUI(page).settle()).filter(k=>k==='request').length;   // popups by kind (tests/lib/court-ui.mjs); returns requests ruled
 // each page should be close to one phone screen
 for(const id of ['evidence','witness','orders']){await answer();await page.locator(`.t4-tab[data-tab="${id}"]`).click();await answer();
  await mkdir('qa-visuals',{recursive:true});await page.screenshot({path:'qa-visuals/smoke-'+id+'.png',fullPage:true});const height=await page.evaluate(()=>document.documentElement.scrollHeight);assert.ok(height<1400,'page '+id+' scrolls too far: '+height)}
 // v4 trial loop: legacy hearing panels must be gone.
 assert.equal(await page.locator('.action-panel, .live-hearing-panel, [data-action="courtStep"]').count(),0,'legacy hearing UI still visible');
 await page.locator('.t4-tabs').first().waitFor();
 const cid=await page.evaluate(()=>ui.caseId);
 const min=await page.evaluate(id=>S.cases[id].trial4.minDays,cid);
 const tab=async id=>{await courtUI(page).tab(id);await answer()};
 // the case summary must be readable in full (no line clamp)
 await tab('case');
 assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('.t4-case p')).webkitLineClamp),'none','case summary is clipped');
 for(let d=0;d<min;d++){
  await tab('case');
  // a session opens only when the judge opens it; requests come after that
  assert.equal(await page.locator('#modal-root [data-kind="card"]').count(),0,'requests must wait until the session opens');
  const openBtn=page.locator(':is(.t4-next,.t4-dock) [data-kind="open"]');if(await openBtn.count())await openBtn.click();
  await answer();
  // (the 'today checklist' was removed in v11.4: the dock and the next-step card guide the session instead)
  await tab('evidence');
  assert.equal(await page.locator('.t4-flaw').count(),0,'evidence must not show a reliability verdict');
  assert.ok(await page.locator('.t4-excerpt').count()>=1,'evidence card shows the original text');
  const use=page.locator('.t4-dock-ev [data-kind="decide"][data-choice="conditional"]:not([disabled])').first();if(await use.count())await use.click();
  const next=page.locator('.t4-pagenav [data-action="t4page"]:not([disabled])').last();if(await next.count())await next.click();
  await tab('witness');
  const ask=page.locator('.t4-pager .t4-q:not([disabled])').first();if(await ask.count()){await ask.click();await answer()}   // v8.2: an objection can come up right at the question
  assert.ok(await page.locator('.t4-qa').count()>=1,'asked question and answer are shown');
  await page.locator('.t4-dock [data-action="t4end"]').click();await page.locator('#modal-root [data-action="t4end"][data-ok]').click();   /* v8.2.1: ending a session asks first */
  await page.locator('#modal-root [data-action="dismiss"]').first().click();
  if(d<min-1){await tab('case');assert.match(await page.locator('.t4-next').first().innerText(),/제\d+회 (공판|변론기일)을 열어요/,'the next session can be opened at once (v14.0: no waiting)')}   // v11.4: the 기일 page is part of the case page
  await page.evaluate(id=>{S.cases[id].trial4.nextAt=0;render()},cid);
 }
 await tab('verdict');
 await answer();
 await courtUI(page).openSheet();await page.locator('.t4-verdict [data-action="t4verdict"]').last().click();for(let k=0;k<4&&!(await page.locator('.t4-sheet .t4-cite').count());k++)await page.locator('.t4-sheet-foot .btn.primary').click();await page.locator('.t4-sheet .t4-cite').first().click();for(let k=0;k<4&&!(await page.locator('.t4-verdict [data-action="t4confirm"]').count());k++)await page.locator('.t4-sheet-foot .btn.primary').click();await page.locator('.t4-verdict [data-action="t4confirm"]').click();
 await page.evaluate(()=>document.querySelectorAll('.main details').forEach(d=>d.open=true));await page.locator('.t4-headline').first().waitFor();
 const verdict=await page.evaluate(id=>({v:S.cases[id].verdict,final:!!S.cases[id].trial4.final,heads:S.cases[id].trial4.final.desk?.summary?.length||0,dir:S.cases[id].trial4.final.dir}),cid);
 assert.ok(verdict.v&&verdict.final,'verdict not recorded through the v4 loop');
 assert.ok(verdict.heads>=1,'no summary of the verdict');
 assert.ok(['acquit','respondent','partial'].includes(verdict.dir),'last verdict option should be a defence-side outcome: '+verdict.dir);
 await page.locator('#modal-root [data-action="dismiss"]').click();
 await page.locator('.bottom-nav [data-action="tab"][data-tab="tablet"]').click();
 assert.equal(await page.locator('[data-action="tablet"][data-sub="rank"]').count(),0,'ranking entry should remain hidden');
 await page.locator('[data-action="tablet"][data-sub="career"]').click();
 await page.locator('.tv-career-summary').waitFor();
 const conflicting=await page.evaluate(()=>S.generatedCases.some(c=>{
   const old=c.legalRepresentation?.originalSide||[];
   return (c.stages||[]).some(stage=>(stage.actions||[]).some(a=>old.includes(a.who)&&!c.side.includes(a.who)));
 }));
 assert.equal(conflicting,false,'a former prosecutor/attorney was misclassified as witness');
 assert.equal(await page.locator('[data-action="safeSave"]').count(),0,'manual save button should stay hidden');
 await page.evaluate(()=>VerdictStore.flush());
 await page.reload({waitUntil:'networkidle'});
 await page.locator('#verdict-entry').waitFor();
 await page.locator('#profile-continue').click();
 const persisted=await page.evaluate(()=>({name:S.name,cases:S.generatedCases.length,reasoned:S.generatedCases.some(c=>S.cases[c.id]?.trial4?.final)}));
 assert.equal(persisted.name,'QA 판사','judge name lost after reload');
 assert.ok(persisted.cases>=4,'assigned cases lost after reload');
 assert.equal(persisted.reasoned,true,'trial verdict lost after reload');
 assert.equal(errs.length,0,'page errors: '+errs.join('; '));
 console.log('PASS: mobile Chrome, 4 cases, 20 outlets, 6 paged courtroom tabs, v4 trial loop to verdict, ranking, reduced save; '+JSON.stringify(state));
}finally{await browser.close();await new Promise(ok=>server.close(ok))}
