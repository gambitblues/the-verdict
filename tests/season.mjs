/* v14.2 a year of being a judge without ever leaving for the list: verdict → what people say → the truth → the half-year
 * page → a fork → the next case. Run: node tests/season.mjs   (SHOT=dir W=390 H=844) */
import {chromium} from 'playwright';import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const base=process.cwd(),O=process.env.SHOT||'',mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer(async(q,r)=>{const f=path.join(base,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const b=await chromium.launch(),errs=[];
const career=async()=>{const p=await b.newPage({viewport:{width:+(process.env.W||390),height:+(process.env.H||844)},reducedMotion:'reduce'});p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.stack.slice(0,600)));
 await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);return p};
const text=p=>p.evaluate(()=>document.querySelector('#modal-root .modal')?.innerText||''),clean=x=>assert.ok(x&&!/[{}]|undefined|NaN|null/.test(x),x);
/* every case, part k of n, by the buttons on the screen */
try{const p=await career();await p.evaluate(()=>VerdictCurated.loadAll());let i=0;const shot=async n=>{if(O){await p.waitForTimeout(350);await p.screenshot({path:`${O}/s-${n}.png`})}};
 await p.locator('[data-action="firstTrial"]').click();await p.locator('[data-action="qkBegin"]').waitFor();
 const seen={},days=[],once=new Set();let taps=0,rows=0;
 while(taps<190&&rows<2){
  const r=await p.evaluate(()=>{const m=document.querySelector('#modal-root .modal');if(!m)return {none:true,tab:ui.tab,html:document.querySelector('.main')?.innerText.slice(0,200)};
   const prim=[...m.querySelectorAll('.btn.primary')],o=[...m.querySelectorAll('.qk-opt,.cr-powers button,.t4-askbox .t4-q')],b=o.length?o[o.length>1&&o[0].dataset.action!=='qkPick'?1:0]:prim[0];
   return {x:m.innerText,act:b?.dataset.action,prim:prim.length,opts:o.length,wide:document.documentElement.scrollWidth>innerWidth,h:m.getBoundingClientRect().height,rows:S.half?.rows.length||0,mod:JSON.stringify(S.half?.mod||{}),day:VerdictCalendar.today()}});
  assert.ok(!r.none,'the loop dropped to the list after '+taps+' taps: '+JSON.stringify(r));clean(r.x);assert.ok(!r.wide);assert.ok(r.prim<=1,'one button leads on: '+r.x.slice(0,120));assert.ok(r.act,'no way on: '+r.x.slice(0,160));
  if(!once.has(r.act)){once.add(r.act);await shot(String(i++).padStart(2,'0')+'-'+r.act)}
  seen[r.act]=(seen[r.act]||0)+1;if(r.act==='seasonFork')days.push(r.day);
  await p.evaluate(()=>{const m=document.querySelector('#modal-root .modal'),o=[...m.querySelectorAll('.qk-opt,.cr-powers button,.t4-askbox .t4-q')],b=o.length?o[o.length>1&&o[0].dataset.action!=='qkPick'?1:0]:m.querySelector('.btn.primary');window.__m=ui.modal;b.click()});
  await p.waitForFunction(()=>ui.modal&&ui.modal!==window.__m||!ui.modal,null,{timeout:6000}).catch(()=>{});if(await p.evaluate(()=>!ui.modal))await p.waitForFunction(()=>!!ui.modal,null,{timeout:6000}).catch(()=>{});
  taps++;rows=await p.evaluate(()=>(S.half?.k||0)-(S.half?.rows[0]?.k??S.half?.k??0))}
 console.log('  a year in '+taps+' taps ·',JSON.stringify(seen));
 const end=await p.evaluate(()=>({n:S.run.n,rows:S.half.rows,k:S.half.k,day:VerdictCalendar.today(),want:VerdictSeason.startDay(S.half.k),mod:S.half.mod,power:VerdictRun.power('ask')}));
 assert.equal(end.n,8);assert.equal(end.rows.length,2);assert.deepEqual(end.rows.map(r=>r.k),[0,1]);assert.equal(end.k,2);assert.ok(end.day>=end.want,'the calendar has reached the new half-year');assert.ok(end.mod.effect);
 assert.equal(end.rows.reduce((a,r)=>a+r.n,0),8);assert.equal(seen.truthOpen,8);assert.equal(seen.seasonFork,2);assert.equal(seen.seasonPick,2);
 // a reload in the middle keeps the season; the list shows it
 await p.evaluate(()=>{ui.modal=null;save();VerdictStore.flush()});await p.reload({waitUntil:'networkidle'});if(await p.locator('#profile-continue').isVisible())await p.locator('#profile-continue').click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.name==='한결');
 await p.evaluate(()=>{ui.modal=null;changeTab('courtList')});const card=await p.locator('.cr-card').first().innerText();clean(card);assert.match(card,/2028년 상반기/);await p.locator('.se-hist summary').click();assert.equal(await p.locator('.se-hist tbody tr').count(),2);await shot('99-list');
 // what the fork promised is what happens: one more pick, a big pair, a loss that costs
 const fx=await p.evaluate(()=>{const base=S.powers.ask||0;S.half.mod={ask:1};const more=VerdictRun.power('ask')-base;S.half.mod={};S.picks=0;const was=S.bigCase||0;S.run.n=S.half.from+4;S.half.fork='big';VerdictSeason.nextButton();return {more,due:VerdictSeason.due(),was}});assert.equal(fx.more,1);assert.ok(fx.due);
 await p.evaluate(()=>{for(const c of openCases())S.cases[c.id].referred=true;S.echoes=[];S.realtimeInbox.offers=S.realtimeInbox.offers.filter(o=>!o.special);S.bigCase=0;const b=document.createElement('button');b.dataset.action='seasonFork';document.body.append(b);b.click();b.remove()});await p.locator('[data-action="seasonPick"]').first().click();
 clean(await text(p));assert.match(await text(p),/큰 사건이 왔어요/);assert.equal(await p.locator('.se-case.big').count(),2);await shot('98-big');await p.locator('.se-case').first().click();await p.locator('[data-action="qkBegin"]').waitFor();assert.equal(await p.evaluate(()=>!!CASES.find(c=>c.id===ui.caseId).special),true);
 assert.deepEqual(errs,[]);console.log('PASS: the season — one button leads on, a year, two forks, records, a big case');
}catch(e){console.error(String(e.message).slice(0,1500),errs.slice(0,2));process.exitCode=1}finally{await b.close();srv.close()}
