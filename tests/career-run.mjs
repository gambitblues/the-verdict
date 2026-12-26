/* v14.0 the loop in the browser: no waiting → verdict → what really happened → the turned life → someone comes back.
 * Run: node tests/career-run.mjs   (SHOT=dir W=390 H=844) */
import {deep} from './lib/deep.mjs';
import {chromium} from 'playwright';import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const base=process.cwd(),O=process.env.SHOT||'',mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer(async(q,r)=>{const f=path.join(base,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const b=deep(await chromium.launch()),p=await b.newPage({viewport:{width:+(process.env.W||390),height:+(process.env.H||844)},reducedMotion:'reduce'});p.setDefaultTimeout(9000);
const errs=[];p.on('pageerror',e=>errs.push(e.message));const s=async n=>{if(O){await p.waitForTimeout(500);await p.screenshot({path:`${O}/${n}.png`})}};
const modal=()=>p.evaluate(()=>document.querySelector('#modal-root .modal')?.innerText||''),clean=x=>assert.ok(!/[{}]|undefined|NaN/.test(x),x);
try{
await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);await p.evaluate(()=>VerdictCurated.loadAll());
const open=(id,truth)=>p.evaluate(([id,truth])=>{for(const c of openCases())S.cases[c.id].referred=true;const c=createGeneratedCase(CasePackEngine.pool(S).find(x=>x.a.id===id));c.week=S.week;ui.modal=null;ui.tab='court';ui.caseId=c.id;ui.t4tab='case';render();S.cases[c.id].trial4.truth=truth;return c.id},[id,truth]);
const judge=async w=>{await p.evaluate(()=>{const c=CASES.find(x=>x.id===ui.caseId),t=S.cases[c.id].trial4;ui.modal=null;t.recapSeen=true;t.daysDone=t.minDays;t.evidence.forEach(e=>e.decision='use');ui.t4tab='verdict';ui.vsheet=c.id;ui.vstep=0;render()});
 const bs=p.locator('[data-action="t4verdict"]');await bs.nth(w==='yes'?0:await bs.count()-1).click();
 for(let k=0;k<7&&!(await p.locator('[data-action="t4confirm"]').count());k++){if(await p.locator('.t4-cite').count())await p.locator('.t4-cite').first().click();await p.locator('.t4-sheet-foot [data-action="t4sheet"]').last().click()}
 await p.locator('[data-action="t4confirm"]').click();await p.waitForFunction(()=>!!S.cases[ui.caseId].verdict)};
// 1) the docket always has two pairs, and the next hearing opens at once
assert.equal(await p.evaluate(()=>S.realtimeInbox.offers.filter(o=>o.status==='available').length),2);
await open('adv-cr-028','didnt');await p.evaluate(()=>{S.timelineTrial=true;VerdictTrialPlay.start()});await p.locator('#modal-root [data-do="stop"]').click();
await p.evaluate(()=>{S.cases[ui.caseId].trial4.cards=[];render()});await p.locator('.t4-dock [data-action="t4end"]').click();if(await p.locator('#modal-root [data-action="t4end"]').count())await p.locator('#modal-root [data-action="t4end"]').click();
assert.ok(!/분 뒤|현실 시각/.test(await modal()));await s('1-end');await p.locator('[data-action="t4next"]').click();
assert.deepEqual(await p.evaluate(()=>{const t=S.cases[ui.caseId].trial4;return [t.day,t.dates[2]!=null,t.dates[2]>t.dates[1]]}),[2,true,true],'the next hearing opens at once, on a later game day');
// 2) the verdict: the decision first, then what really happened
await judge('yes');assert.ok(!/그날, 실제로는/.test(await modal()));await s('2-verdict');await p.locator('[data-action="truthOpen"]').click();await p.waitForTimeout(300);
let m=await modal();clean(m);assert.match(m,/실제로는/);assert.match(m,/오판/);assert.match(m,/놓친 것/);assert.match(m,/하지 않은 일로/);await s('3-truth');
assert.ok(await p.evaluate(()=>{const c=CASES.find(x=>x.id===ui.caseId),t=S.cases[c.id].trial4;return !JSON.stringify(S.cases[c.id].press||[]).includes(t.final.run.truth.slice(0,30))&&!Object.values(VerdictPlayLoop.cardText(c)).join(' ').includes('오판')}),'neither the news nor the share card tells the truth');
await open('adv-cr-020','did');await judge('yes');await p.evaluate(()=>{ui.modal=null;render()});await open('adv-cr-023','didnt');await judge('no');
assert.equal(await p.evaluate(()=>S.run.streak),2);
// 3) somebody is at the door; the answer changes what comes after
await p.evaluate(()=>{for(const e of S.echoes)e.due=1;S.bigCase=1;VerdictDocket.sync();ui.modal=null;changeTab('courtList')});await s('4-home');
assert.equal(await p.locator('.mo-right [data-action="echoOpen"]').count(),1);assert.equal(await p.locator('.cr-lives button').count(),3);assert.equal(await p.locator('.tv-pair.big').count(),1,'a step brings a big case');
await p.locator('.mo-right [data-action="echoOpen"]').click();m=await modal();clean(m);assert.match(m,/편지/);await s('5-letter');await p.locator('[data-k="help"]').click();clean(await modal());
await p.evaluate(()=>{for(const e of S.echoes)if(e.kind!=='retrial')e.done=true;else e.due=1;VerdictRun.openEcho()});m=await modal();clean(m);assert.match(m,/재심에서 무죄/);await s('6-retrial');await p.locator('[data-k="ok"]').click();
assert.match(await p.evaluate(()=>S.fates[0].text),/재심에서 무죄/);
// a step up: one of three powers, and it works in the very next trial
await p.evaluate(()=>{S.picks=1;ui.modal=null;changeTab('courtList')});const q0=await p.evaluate(()=>S.run.step>1);assert.ok(q0);
await p.locator('.cr-card [data-action="powerOpen"]').click();m=await modal();clean(m);assert.ok(await p.locator('.cr-powers button').count()===3);await s('6-powers');await p.locator('.cr-powers button').first().click();clean(await modal());
assert.deepEqual(await p.evaluate(()=>[S.picks,Object.values(S.powers).reduce((a,b)=>a+b,0)]),[0,1]);
const use=await p.evaluate(async()=>{S.powers={};const mk=()=>{for(const c of openCases())S.cases[c.id].referred=true;const c=createGeneratedCase(CasePackEngine.pool(S).find(x=>x.a.id==='adv-cr-038'));c.week=S.week;ui.modal=null;ui.tab='court';ui.caseId=c.id;ui.t4tab='case';render();return S.cases[c.id].trial4};
 const a=mk().qpd;S.powers={ask:1,ear:2,paper:1};const t=mk();t.witnesses[0].attitude='fear';ui.t4tab='witness';ui.t4wi=0;render();const see=document.querySelectorAll('.cr-sense').length;return {more:t.qpd-a,see}});
assert.equal(use.more,1,'one more question a day');assert.ok(use.see>=1,'the hiding witness is marked');await s('6-sense');await p.evaluate(()=>{S.powers={}});
// every kind of visit reads cleanly
const bad=await p.evaluate(()=>{const out=[];for(const k of Object.keys(VerdictRun.TEXT))for(let v=0;v<3;v++){S.echoes=[{id:k,kind:k,caseId:S.fates[0].caseId,due:0,v}];VerdictRun.openEcho();const x=document.querySelector('#modal-root').innerText;if(/[{}]|undefined/.test(x))out.push(k+v+': '+x)}S.echoes=[];ui.modal=null;render();return out});assert.deepEqual(bad,[]);
// 4) a guilty person set free stands here again: the same person, a different case
await open('adv-cr-029','did');await judge('no');const freed=await p.evaluate(()=>{const c=CASES.find(x=>x.id===ui.caseId);S.echoes=[{id:'x',kind:'again',caseId:c.id,due:0,v:0}];ui.modal=null;VerdictRun.openEcho();return {id:c.id,who:c.who[0]}});await s('7-again');
await p.locator('[data-k="take"]').click();await p.waitForFunction(id=>ui.caseId!==id||/다른 재판부에 먼저/.test(document.querySelector('#modal-root')?.innerText||''),freed.id);
const back=await p.evaluate(()=>{const c=CASES.find(x=>x.id===ui.caseId);return {id:c.id,who:c.who[0],prior:c.repeatDefendant?.priorCaseId}});
assert.deepEqual([back.who,back.prior],[freed.who,freed.id]);await s('8-back');
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errs,[]);
console.log('PASS: no waiting, the truth and the turned life at the verdict, a letter → retrial, a big case, the freed man back in court');
}catch(e){console.error(e.message.slice(0,900),errs);process.exitCode=1}finally{await b.close();srv.close()}
