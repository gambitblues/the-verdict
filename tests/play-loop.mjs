/* v13.2 first trial card, verdict card, next case. Run: node tests/play-loop.mjs   (SHOT=dir W=390 for screenshots)
 *  - a new judge gets one recommended case (the most gripping one open) and one tap opens its first
 *    hearing as scenes; the card stays, as "이어서 재판하기", until the first verdict and then goes away
 *  - the verdict card is a picture of the player's decision: no hidden truth or score, none for sexual offences
 *  - after a verdict the next open case is one tap away; offer cards show the authored cover line once */
import {deep} from './lib/deep.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const base=process.cwd(),SHOT=process.env.SHOT||'',W=Number(process.env.W||390);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer(async(q,r)=>{const f=path.resolve(base,'.'+decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(base)){r.writeHead(403);return r.end()}try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});
await new Promise(o=>server.listen(0,'127.0.0.1',o));
const browser=deep(await chromium.launch({headless:true}));
const page=await browser.newPage({viewport:{width:W,height:W>600?1004:844},deviceScaleFactor:SHOT?2:1});page.setDefaultTimeout(15000);
const errs=[];page.on('pageerror',e=>errs.push(e.message));
const shot=async n=>{if(SHOT){await page.waitForTimeout(700);await page.screenshot({path:`${SHOT}/loop-${W}-${n}.png`})}};
const text=()=>page.evaluate(()=>document.querySelector('#modal-root .modal')?.innerText||'');
try{
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'networkidle'});
 await page.locator('#profile-continue').click();await page.locator('#playerName').fill('첫재판');await shot('0-create');
 await page.locator('[data-action="start"]').last().click();
 await page.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true,null,{timeout:30000});
 await page.locator('.pl-first').waitFor();await shot('1-home');
 const pick=await page.evaluate(()=>{const c=VerdictPlayLoop.firstCase(),h=x=>VerdictHeat({category:x.contentPack?.category,title:x.name,tag:x.tag});const open=S.generatedCases.filter(x=>!S.cases[x.id].verdict&&!S.cases[x.id].referred);
  return {id:c.id,heat:h(c),top:Math.max(...open.map(h)),text:document.querySelector('.pl-first').innerText}});
 assert.ok(pick.heat===pick.top&&pick.heat>=3,`the first trial is the most gripping one (${pick.heat}/${pick.top})`);assert.ok(!/[{}]|undefined/.test(pick.text),pick.text);assert.match(pick.text,/첫 재판 시작하기/);
 const offers=await page.evaluate(()=>[...document.querySelectorAll('.tv-offer')].map(o=>[...o.querySelectorAll('b,small,p')].map(x=>x.innerText)));
 for(const o of offers){assert.equal(new Set(o).size,o.length,'an offer does not say the same thing twice: '+o.join(' | '));assert.ok(!/[{}]|undefined/.test(o.join(' ')),o.join(' | '))}
 assert.equal(await page.evaluate(()=>{const cs=getComputedStyle(document.querySelector('#toast'));return parseFloat(cs.top)<80}),true,'a toast comes in at the top, away from the buttons');
 // one tap → the first hearing is open and the story is on screen
 await page.locator('[data-action="firstTrial"]').click();
 await page.waitForFunction(()=>/사건의 내막/.test(document.querySelector('#modal-root .modal')?.innerText||''));
 const st=await page.evaluate(()=>({tab:ui.tab,id:ui.caseId,on:S.timelineTrial,open:S.cases[ui.caseId].trial4.dates?.[S.cases[ui.caseId].trial4.day]!=null,truth:S.cases[ui.caseId].trial4.truth}));
 assert.deepEqual([st.tab,st.id,st.on,st.open],['court',pick.id,true,true]);await shot('2-story');
 // pause: the player can leave, and the card now offers to go on from the same place
 await page.locator('#modal-root [data-do="stop"]').click();
 assert.ok(await page.locator('.t4-opening').isVisible(),'the two sides speak on the first day');await shot('3-court');
 await page.evaluate(()=>changeTab('courtList'));assert.match(await page.locator('.pl-first').innerText(),/이어서 재판하기/);
 await page.locator('[data-action="firstTrial"]').click();assert.match(await text(),/사건의 내막/);
 await page.locator('#modal-root [data-do="stop"]').click();
 console.log('  ✓ first trial: one recommended case, one tap into the first hearing, resumes from the same place');
 // sentence it (a sexual-offence case has no card to share, so then a killing is sentenced instead)
 await page.evaluate(()=>{const c=CASES.find(x=>x.id===ui.caseId);if(!/추행|강간|성폭력|촬영|스토킹|sexual/.test([c.tag,c.name,c.contentPack.category].join(' ')))return;S.cases[c.id].referred=true;
  const n=createGeneratedCase(CasePackEngine.pool(S).find(x=>x.a.id==='adv-cr-028'));S.cases[n.id]??={phase:0,actions:[],clues:[],flags:[],verdict:null};n.week=S.week;ui.modal=null;ui.tab='court';ui.caseId=n.id;save();render()});
 await page.waitForFunction(()=>!!S.cases[ui.caseId].trial4);
 await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;t.recapSeen=true;t.daysDone=t.minDays;t.evidence.forEach(e=>e.decision='use');ui.t4tab='verdict';ui.vsheet=ui.caseId;ui.vstep=0;render()});
 await page.locator('[data-action="t4verdict"]').first().click();
 for(let k=0;k<6&&!(await page.locator('[data-action="t4confirm"]').count());k++){if(await page.locator('.t4-cite').count())await page.locator('.t4-cite').first().click();await page.locator('.t4-sheet-foot [data-action="t4sheet"]').last().click()}
 await page.locator('[data-action="t4confirm"]').click();await page.waitForFunction(()=>!!S.cases[ui.caseId].verdict);await shot('4-verdict');
 await page.locator('#modal-root [data-action="verdictCard"]').click();
 await page.locator('#modal-root img.pl-card').waitFor();await page.waitForFunction(()=>document.querySelector('img.pl-card').naturalWidth===1080);await shot('5-card');
 const said=await page.evaluate(()=>{const c=CASES.find(x=>x.id===ui.caseId);return {t:VerdictPlayLoop.cardText(c),truth:S.cases[c.id].trial4.truth}});
 assert.deepEqual(Object.keys(said.t),['title','hook','verdict','order','ask'],'only the case and the decision');assert.ok(said.t.verdict&&said.t.order);assert.ok(!/[{}]|undefined/.test(JSON.stringify(Object.values(said.t))));
 const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('[data-action="verdictCardSave"]').click()]);const file=await readFile(await dl.path());
 assert.equal(file.readUInt32BE(16),1080);assert.equal(file.readUInt32BE(20),1350);if(SHOT)await writeFile(`${SHOT}/card.png`,file);
 await page.locator('#modal-root [data-action="dismiss"]').click();
 assert.equal(await page.evaluate(()=>{const c=CASES.find(x=>x.id===ui.caseId),k=c.contentPack.category;c.contentPack.category='sexual';const r=VerdictPlayLoop.shareButton(c);c.contentPack.category=k;return r}),'','no card for a sexual offence');
 console.log('  ✓ verdict card: 1080×1350, the decision only, not for sexual offences');
 if(process.env.CLIMB)await page.evaluate(()=>{S.picks=1;render()});const nx=await page.locator('.pl-after .btn.primary').getAttribute('data-action');assert.ok(['hubGo','powerOpen','echoOpen'].includes(nx),nx);   // a first verdict may already lift the judge a step
 if(nx!=='hubGo')await page.evaluate(()=>{S.picks=0;S.echoes=[];render()});
 await page.locator('.pl-after [data-action="hubGo"]').click();await page.locator('.mo-go .court').click();const next=page.locator('#modal-root :is([data-action="openCase"],[data-action="acceptDocket"])').first();await next.waitFor();await shot('6-after');const to=await next.getAttribute('data-id');await next.click();if(!to)await page.waitForFunction(id=>ui.caseId!==id,pick.id);
 const now=await page.evaluate(()=>ui.caseId);if(to)assert.equal(now,to);assert.notEqual(now,pick.id);
 await page.evaluate(()=>changeTab('courtList'));assert.equal(await page.locator('.pl-first').count(),0,'gone after the first verdict');await shot('7-home');
 console.log('  ✓ after a verdict: the next case is one tap away');
 // a claim that names the parties shows names, never the authoring tokens (v13.3)
 const raw=await page.evaluate(async()=>{await VerdictCurated.loadAll();for(const k of S.generatedCases)S.cases[k.id].referred=true;const c=createGeneratedCase(CasePackEngine.pool(S).find(x=>x.a.id==='new-crypto-divorce'));S.cases[c.id]??={phase:0,actions:[],clues:[],flags:[],verdict:null};c.week=S.week;ui.modal=null;ui.tab='court';ui.caseId=c.id;ui.t4tab='case';render();
  const t=S.cases[c.id].trial4,out=[document.querySelector('#app').textContent];t.recapSeen=true;t.daysDone=t.minDays;t.evidence.forEach(e=>e.decision='use');ui.t4tab='verdict';render();out.push(document.querySelector('#app').textContent);
  ui.vsheet=c.id;ui.vstep=0;render();document.querySelector('[data-action="t4verdict"]').click();out.push(document.querySelector('.t4-sheet').textContent);return {seen:/청구/.test(out[2]),bad:out.join(' ').match(/\{[A-Z][^}]*\}/)?.[0]||''}});
 assert.deepEqual(raw,{seen:true,bad:''},'no raw name tokens');
 await page.evaluate(()=>{ui.vsheet=null;ui.modal=null;changeTab('courtList')});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no sideways scroll');
 assert.deepEqual(errs,[]);console.log('PASS: first trial, verdict card, next case');
}finally{await browser.close();server.close()}
