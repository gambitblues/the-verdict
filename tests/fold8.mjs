/* v13.3 Galaxy Z Fold8 (cover 1248×1972, 10:16 · main 1848×2448, 4:3) and phones on their side. Run: node tests/fold8.mjs
 * CSS sizes are the panel at Samsung's usual scale (÷2.625 → 475×751, 704×933) plus a larger-text setting and a browser
 * bar. On every size: no sideways scroll, the main button of each screen is in view, nothing sits under the menu.
 * On its side: the menu is a column on the left, tabs stay put, and most of the height belongs to the case. */
import {deep} from './lib/deep.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const base=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer(async(q,r)=>{const f=path.resolve(base,'.'+decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(base)){r.writeHead(403);return r.end()}try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});
await new Promise(o=>server.listen(0,'127.0.0.1',o));
const browser=deep(await chromium.launch({headless:true}));
const VIEWS=[['cover',475,751],['cover-browser',475,640],['cover-large-text',416,657],['main',933,704],['main-browser',933,610],['main-large-text',816,616],['main-portrait',704,933],['iphone',390,844],['iphone-side',844,390]];
const box=(page,sel)=>page.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,r:r.right,b:r.bottom,w:r.width,h:r.height}},sel);
const run=async([name,w,h])=>{const W=w,H=h;
 const page=await browser.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true});page.setDefaultTimeout(20000);const errs=[];page.on('pageerror',e=>errs.push(e.message));
 const side=w/h>=1.2;
 const fits=async where=>{const o=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);assert.ok(o[0]<=o[1]+1,`${name}/${where}: sideways scroll ${o}`)};
 const inView=async(sel,where)=>{const b=await box(page,sel);assert.ok(b&&b.y>=0&&b.b<=h+1&&b.x>=0&&b.r<=w+1,`${name}/${where}: ${sel} in view ${JSON.stringify(b)}`);return b};
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'networkidle'});
 /* 2027-01-01 the whole page is drawn larger on the folding phone (viewport_fix.js zoomOf); everything below is measured in the page's own pixels */
 const z=await page.evaluate(()=>visualViewport.scale);assert.ok(/^iphone/.test(name)?z===1:/^main-portrait|^main$/.test(name)?z>=1.2:name==='cover'?z>=1.1:z>=1,`${name}: drawn at ${z}`);[w,h]=await page.evaluate(()=>[innerWidth,innerHeight]);
 await inView('#profile-continue','entry');await fits('entry');
 await page.locator('#profile-continue').click();await page.locator('#playerName').fill('폴드');await inView('#modal-root [data-action="start"]','create');
 await page.locator('[data-action="start"]').last().click();await page.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);
 await page.evaluate(()=>VerdictCurated.loadAll());await fits('home');
 const nav=await box(page,'.bottom-nav');
 if(side){assert.ok(nav.x===0&&nav.w<=100&&nav.h>=h-1,`${name}: the menu is a column on the left`);assert.ok((await box(page,'.t4-landing')).x>=nav.r,'the list is beside it')}
 else assert.ok(nav.w===w&&nav.b<=h+1&&nav.y>h-120,`${name}: the menu is at the bottom`);
 for(const b of await page.locator('.bottom-nav button').all()){const x=await b.boundingBox();assert.ok(x.height>=44&&x.y>=0&&x.y+x.height<=h+1,`${name}: menu button`)}
 const go=await box(page,'.pl-first [data-action="firstTrial"]');assert.ok(go.b<=(side?h:nav.y)+(h<700?260:1),`${name}: the first trial's button is on the first page (${Math.round(go.b)}/${h})`);
 await page.locator('[data-action="firstTrial"]').click();await page.waitForFunction(()=>{const t=S.cases[ui.caseId]?.trial4;return ui.tab==='court'&&t?.dates?.[t.day]!=null});
 await fits('court');await page.evaluate(()=>{ui.modal=null;render()});
 for(const t of ['case','evidence','witness','orders']){
  await page.evaluate(t=>{ui.modal=null;const x=S.cases[ui.caseId].trial4;x.cards=[];x.notices=[];ui.t4tab=t;render();scrollTo({top:0,behavior:'instant'})},t);await fits(t);
  const pg=await box(page,'.t4-page'),dock=await box(page,'.t4-dock');
  assert.ok(pg.y<=(side?20:h*(/large/.test(name)?.4:.36)),`${name}/${t}: the page starts high (${Math.round(pg.y)}/${h})`);
  if(dock)assert.ok(side?dock.b<=h+1&&dock.x>=nav.r:dock.b<=nav.y+1||dock.y>h,`${name}/${t}: the action bar is clear of the menu`);
  for(const b of await page.locator('.court-play .t4-tab').all())assert.ok((await b.boundingBox()).height>=44,`${name}: tab height`);
 }
 if(side){await page.evaluate(()=>{ui.t4tab='case';render();scrollTo({top:600,behavior:'instant'})});await page.waitForTimeout(100);await inView('.t4-tab[data-tab="verdict"]','scrolled: tabs stay')}
 // fold ↔ unfold on the same trial
 if(name==='cover'){const was=await page.evaluate(()=>[S.name,ui.caseId,ui.t4tab]);
  for(const [a,b] of [[933,704],[704,933],[475,751]]){await page.setViewportSize({width:a,height:b});await page.waitForTimeout(250);await fits(`${a}×${b}`);const n=await box(page,'.bottom-nav');assert.equal(n.h>=await page.evaluate(()=>innerHeight)-1,a>b,`menu side at ${a}×${b}`)}
  assert.deepEqual(await page.evaluate(()=>[S.name,ui.caseId,ui.t4tab]),was,'folding keeps the trial')}
 await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;t.recapSeen=true;t.daysDone=t.minDays;t.evidence.forEach(e=>e.decision='use');ui.t4tab='verdict';ui.vsheet=ui.caseId;ui.vstep=0;render()});await fits('verdict');await inView('.t4-sheet-foot .btn','verdict');
 assert.deepEqual(errs,[],name);await page.close();return `${name} ${W}×${H} ×${z}`};
/* 2027-01-01 a browser set to "desktop site" does not listen to the page's viewport and lays it out 980 wide (the planner's picture): the game must still be as large as on a phone */
const desktopSite=async()=>{for(const [w,h] of [[475,709],[933,662],[704,891],[412,840]]){const c=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/\/(index\.html)?(\?.*)?$|viewport_fix\.js/,async r=>{const x=await r.fetch();await r.fulfill({response:x,body:(await x.text()).replace('<meta name="viewport"','<meta name="ignored"').replace('meta[name="viewport"]','meta[name="ignored"]')})});
 await p.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'networkidle'});assert.ok(await p.evaluate(()=>innerWidth)>=900,'the browser is not listening');assert.equal(p.frames().length,2,`${w}: the game stands in a frame`);assert.equal(await p.evaluate(()=>typeof S),'undefined','one game, not two');
 let f=p.frames()[1];await f.locator('#profile-continue').click();await f.locator('#playerName').fill('폴드');await f.locator('[data-action="start"]').last().click();await f.waitForFunction(()=>typeof S!=='undefined'&&S.name==='폴드');
 for(const [a,b] of [[w,h],[704,891],[475,709],[w,h]]){await p.setViewportSize({width:a,height:b});await p.waitForTimeout(350);const i=await f.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,S.name]),o=await p.evaluate(()=>{const r=document.querySelector('iframe').getBoundingClientRect();return [r.width/innerWidth,r.height/innerHeight]});assert.ok(i[0]<=a+1&&i[0]>=a/1.32,`${a}: drawn ${i[0]} wide`);assert.ok(i[2]<=i[0]+1);assert.equal(i[3],'폴드');assert.ok(o.every(x=>Math.abs(x-1)<.01),`${a}: the frame fills the page ${o}`)}
 assert.deepEqual(errs,[]);await c.close()}};
try{const out=[];for(let i=0;i<VIEWS.length;i+=3)out.push(...await Promise.all(VIEWS.slice(i,i+3).map(run)));await desktopSite();console.log('PASS: fold8 · '+out.join(' · ')+' · desktop site')}
finally{await browser.close();server.close()}
