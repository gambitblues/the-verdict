/* Visual regression smoke test. Run node tests/edition.mjs [screenshot directory]. */
import {chromium} from 'playwright';import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const base=process.cwd(),O=process.argv[2],mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer(async(q,r)=>{try{const f=path.resolve(base,'.'+decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html')),d=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d)}catch{r.writeHead(404);r.end()}});await new Promise(o=>server.listen(0,'127.0.0.1',o));
const b=await chromium.launch(),errs=[];
async function checkTypeScale(page,screen){
 const violations=await page.evaluate(()=>{
  const root=document.querySelector('#modal-root .modal')||document.querySelector('#app');
  const issues=[];
  for(const el of root.querySelectorAll('*')){
   if(!el.getClientRects().length)continue;
   const text=[...el.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
   if(!text&&!el.matches('input[type=search],input[type=text],select,textarea'))continue;
   const size=getComputedStyle(el).fontSize;
   if(!['13px','16px','18px','24px','32px'].includes(size))
    issues.push([el.tagName,el.className,size,text?.textContent.trim().slice(0,20)]);
  }
  return issues;
 });
 assert.deepEqual(violations,[],screen+' typography');
}
const open=async(w,h,insight=60)=>{const p=await b.newPage({viewport:{width:w,height:h},serviceWorkers:'block',reducedMotion:'reduce'});p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>localStorage.setItem('court_start','judge'));await p.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>S.legalWorld?.firstFour===true);
 await p.evaluate(i=>{S.run=VerdictRun.fresh();S.run.n=5;VerdictMonth.turn();VerdictDestiny.state();S.cash=60000;S.turn.m=150;S.turn.wseed=11;Object.assign(S.turn.st,{insight:i,heart:i,law:i});S.turn.ap=10;S.turn.d.q=[];VerdictMonth.home()},insight);
 const text=()=>p.evaluate(()=>document.querySelector('#modal-root .modal')?.innerText||''),tap=(a,k)=>p.locator(`#modal-root [data-action="${a}"]${k!==undefined?`[data-k="${k}"]`:''}`).first().click(),
  look=async re=>{const t=await text();assert.ok(t.length>5&&!/undefined|NaN|\[object|\{[^}]*\}|‖/.test(t),t.slice(0,500));assert.ok(await p.evaluate(()=>{const m=document.querySelector('#modal-root .modal');return m.scrollWidth<=m.clientWidth+1}),'nothing runs off the side');if(re)assert.match(t,re);return t},shot=async n=>{await checkTypeScale(p,w+'px '+n);if(O){await p.waitForTimeout(250);await p.screenshot({path:`${O}/${w}-${n}.png`})}};
 return {p,text,tap,look,shot,main:()=>p.evaluate(()=>{ui.modal=null;VerdictBourse.open()})}};
try{
 for(const w of [390,412,884]){
  const {p,tap,shot,main}=await open(w,w===390?844:940);
  const fits=async()=>assert.ok(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.modal,.mk-row,.bk-board button,.trend')].every(el=>el.scrollWidth<=el.clientWidth+1)),String(w));
  await p.evaluate(()=>{ui.modal=null;changeTab('courtList')});
  await shot('desk');
  await p.locator('.month-log').press('Enter');
  assert.equal(await p.locator('.month-grid li').count(),30);
  await fits();await shot('calendar');
  await p.evaluate(()=>{ui.modal=null;VerdictBook.open()});
  await p.locator('details[data-bk=live] summary').click();
  const before=await p.evaluate(()=>S.turn.bk.set.live);
  await p.locator('button[data-action=bkSet][data-k=live][data-i="2"]').click();
  assert.equal(await p.evaluate(()=>S.turn.bk.set.live),2);
  await p.locator('.po-undo button').click();
  assert.equal(await p.evaluate(()=>S.turn.bk.set.live),before);
  await p.evaluate(()=>{ui.modal=null;VerdictBook.open()});
  await fits();await shot('ledger');
  await p.evaluate(()=>{
   S.turn.bk.h=[[100,50],[200,0]];
   S.turn.bk.last={m:7,c:{}};VerdictBook.open()
  });
  await p.locator('.history summary').click();
  assert.deepEqual(await p.locator('.bk-bar i').evaluateAll(bars=>bars.map(b=>b.style.getPropertyValue('--share'))),['100%','0%','50%','25%']);
  await shot('history');await fits();
  await p.evaluate(()=>{ui.modal=null;VerdictGear.open()});
  assert.equal(await p.locator('.gr-row button img').count(),18);
  await fits();await shot('gear');
  await tap('gdTab','life');
  assert.equal(await p.locator('.gr-row button img').count(),18);
  await fits();
  await p.evaluate(()=>{ui.modal=null;VerdictOffices.courts('move')});
  await p.locator('.of-c img').first().evaluate(img=>img.decode());
  await fits();await shot('offices');
  await p.evaluate(()=>{ui.modal=null;render()});
  await p.evaluate(()=>changeTab('shop'));
  await shot('shop');
  await p.locator('.vc-district [data-k=shop]').click();
  await p.waitForSelector('.catalogue .vc-product');
  await fits();await shot('goods');
  const list=p.locator('[data-view=list]'),grid=p.locator('[data-view=grid]');
  await list.click();
  assert.equal(await list.getAttribute('aria-pressed'),'true');
  await fits();await shot('goods-list');
  const search=p.locator('.vc-filter input[type=search]');
  await search.fill('에르메스');
  assert.equal(await p.locator('.catalogue .mk-row:visible').count(),1);
  await p.locator('[data-compare]:visible').click();
  assert.equal(await p.locator('.vc-basket button').count(),1);
  assert.equal(await p.locator('.vc-capacity').getAttribute('aria-valuenow'),'1');
  await grid.click();
  assert.equal(await search.inputValue(),'에르메스');
  assert.equal(await p.locator('.vc-basket button').count(),1);
  await p.locator('#vc-snack button').click();
  assert.equal(await p.locator('.vc-capacity').getAttribute('aria-valuenow'),'0');
  assert.equal(await p.locator('.vc-basket button').count(),0);
  await p.evaluate(()=>{S.turn.trip=-1;S.turn.done={};VerdictBook.board('act')});
  await p.locator('.bk-board img').first().evaluate(img=>img.decode());
  await fits();await shot('travel');
  await list.click();
  assert.equal(await p.locator('.vc-feature').count(),0);
  await fits();await shot('trip-list');
  await search.fill('제주');
  await grid.click();
  assert.equal(await p.locator('.vc-feature:visible').count(),1);
  assert.equal(await p.locator('.bk-board button:visible').count(),1);
  await search.fill('없는장소');
  await p.locator('.vc-filter p button').click();
  assert.equal(await p.locator('.bk-board button:visible').count(),6);
  await main();await tap('ivFirm');
  const plot=p.locator('.vc-canvas'),out=p.locator('.vc-label');
  const initial=await out.textContent();
  await plot.press('Home');assert.notEqual(await out.textContent(),initial);
  await plot.press('End');assert.equal(await out.textContent(),initial);
  await plot.hover({position:{x:18,y:32}});assert.notEqual(await out.textContent(),initial);
  await fits();await shot("plot");
  await p.locator('.vc-stock summary').click();
  const slider=p.locator('.vc-sim input'),minus=p.locator('[data-step="-1"]'),plus=p.locator('[data-step="1"]');
  const cash=await p.evaluate(()=>S.cash);
  await plus.click();assert.equal(await slider.inputValue(),'110');
  await minus.click();assert.equal(await slider.inputValue(),'100');
  await slider.press('Home');assert.ok(await minus.isDisabled());
  await slider.press('End');assert.ok(await plus.isDisabled());
  assert.equal(await slider.getAttribute('aria-valuetext'),'1,000만 원');
  assert.equal(await p.evaluate(()=>S.cash),cash);
  await fits();await shot('sim');
  await p.locator('[data-span="12"]').click();
  assert.ok(+await plot.getAttribute('aria-valuemax')<32);
  await p.locator('[data-vc=prior]').click();
  assert.ok(await p.locator('.vc-prior').getAttribute('d'));
  await p.locator('[data-vc=zoom]').click();
  await plot.press('Home');await plot.press('Enter');
  await plot.press('ArrowRight');await plot.press('ArrowRight');await plot.press('Enter');
  assert.equal(await plot.getAttribute('aria-valuemax'),'2');
  await p.locator('[data-vc=reset]').click();
  const input=p.locator('[data-ivamt]');
  await input.fill('1,2');assert.equal(await input.getAttribute('aria-invalid'),'true');
  await input.fill('12');assert.equal(await input.getAttribute('aria-invalid'),'false');
  assert.equal(await p.locator('#vc-offline').count(),1);await p.context().setOffline(true);await p.waitForSelector('#vc-offline:not([hidden])');
  await p.close();
 }
 assert.deepEqual(errs,[]);console.log('PASS: edition');
}finally{await b.close();server.close()}
