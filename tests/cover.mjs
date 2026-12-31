/* Visual regression smoke test. Run node tests/cover.mjs [screenshot directory]. */
import {chromium} from 'playwright';import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const base=process.cwd(),O=process.argv[2],mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer(async(q,r)=>{
 try{
  const url=decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html');
  const file=path.resolve(base,'.'+url);
  if(!file.startsWith(base+path.sep))throw Error('outside game directory');
  const data=await readFile(file);
  r.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});
  r.end(data);
 }catch{r.writeHead(404);r.end()}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const b=await chromium.launch(),errs=[];
try{
 const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
 p.on('pageerror',e=>errs.push(e.message));
 p.setDefaultTimeout(8000);
 await p.addInitScript(()=>localStorage.setItem('court_start','judge'));
 await p.goto(`http://127.0.0.1:${server.address().port}/`,{waitUntil:'networkidle'});
 const start=p.locator('#profile-continue'),reset=p.locator('#profile-reset');
 assert.equal(await start.innerText(),'고3 봄, 시작하기');
 assert.ok(await reset.isHidden());
 assert.ok(await p.evaluate(async()=>{
  const root=document.documentElement,was=root.dataset.light;
  for(const [light,suffix] of [['morning',''],['day',''],['sunset',''],['night','-night']]){
   root.dataset.light=light;
   const img=new Image();img.src='./art/judges-study'+suffix+'.webp';await img.decode();
   if(!getComputedStyle(document.querySelector('.cover-art')).backgroundImage.includes(img.src))return false;
  }
  root.dataset.light=was;
  return true;
 }));
 assert.ok(await p.evaluate(()=>['morning','day','sunset','night'].includes(document.documentElement.dataset.light)));
 assert.equal(await p.locator('.cover-art').evaluate(el=>getComputedStyle(el,'::after').animationName),'none');
 if(O)await p.screenshot({path:O+'/new.png'});
 await start.click();await p.locator('#playerName').fill('한결');await p.locator('[data-action=start]').last().click();
 await p.waitForFunction(()=>S.legalWorld?.firstFour===true);
 await p.evaluate(()=>save());
 await p.reload({waitUntil:'networkidle'});
 assert.equal(await start.innerText(),'이어하기');
 // Simulate the extra footer row from auth_gate without a network account.
 await p.evaluate(()=>{
  const info=document.querySelector('.cover-save');
  info.lastChild.textContent='로그인한 판사의 경력이 자동 저장됩니다.';
  info.insertAdjacentHTML('afterend','<div class="entry-info vl-out">judge@example.com · <button class="vl-link">로그아웃</button> · <button class="vl-link">보관된 기록</button></div>');
 });
 for(const [width,height] of [[390,844],[320,568],[360,780],[412,915],[768,1024],[844,390],[1024,1366],[1440,900]]){
  await p.setViewportSize({width,height});
  await p.evaluate(()=>document.fonts.ready);
  if(O)await p.screenshot({path:O+'/'+width+'.png'});
  const frame=await p.locator('#verdict-entry').evaluate(el=>[el.scrollWidth,el.scrollHeight]);
  assert.deepEqual(frame,[width,height],'cover fits '+width);
  for(const button of [start,reset]){
   const rect=await button.boundingBox();
   assert.ok(rect.y>=0&&rect.y+rect.height<=height&&rect.height>=44,'reachable button at '+width);
  }
 }
 await p.setViewportSize({width:390,height:844});
 await reset.click();await p.locator('[data-reset-cancel]').click();
 assert.ok(await p.locator('.entry-reset-dialog').isHidden());
 await start.click();assert.ok(await start.isHidden());
 assert.deepEqual(errs,[]);console.log('PASS: cover');
}finally{await b.close();server.close()}
