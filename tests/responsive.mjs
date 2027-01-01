/* v7.0.2 mobile / foldable / tablet / desktop layout check. Run: node tests/responsive.mjs
 * Viewports by CSS size, not by device name. For each: no sideways scroll on the main screens; the bottom bar (≤1100px)
 * is inside the screen, every button in it is at least 44px tall and tappable; the trial dock sits above the bar; the
 * first screen's start button can be reached; the verdict window fits. Also: folding/unfolding (resizing the same page)
 * keeps the game; the gap rule for Android home-screen launches lifts the bar and the dock by exactly the gap and
 * ignores the keyboard; pure rules of viewport_fix.js. Screenshots go to qa-visuals/responsive-*.png. */
import {deep} from './lib/deep.mjs';
import { chromium } from 'playwright';
import {courtUI} from './lib/court-ui.mjs';
import http from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
/* the page draws itself again when a case file arrives: an element caught in between has no box for a moment */
const box=async(page,sel)=>{for(let i=0;i<20;i++){const b=await page.locator(sel).first().boundingBox().catch(()=>null);if(b)return b;await page.waitForTimeout(50)}return null};
const require=createRequire(import.meta.url);
const base=process.cwd();
const V=require(path.join(base,'viewport_fix.js'));
// pure rules
assert.deepEqual(V.gapOf({innerHeight:900,vvHeight:900}),{gap:0,kb:false});
assert.deepEqual(V.gapOf({innerHeight:900,vvHeight:852}),{gap:48,kb:false},'hidden strip under the visible screen is lifted');
assert.deepEqual(V.gapOf({innerHeight:900,vvHeight:520,editing:true}),{gap:0,kb:true},'keyboard: no lift, bar hides');
assert.deepEqual(V.gapOf({innerHeight:900,vvHeight:600}),{gap:0,kb:false},'a large gap without typing is not a browser bar');
assert.deepEqual([[390,844,390],[844,390,390],[475,751,475],[475,640,475],[933,704,704],[704,933,704],[1280,800,800]].map(x=>V.zoomOf(...x)),[1,1,1.12,1,1.2,1.3,1],'a folding phone is drawn larger, a phone and a desk are not');
assert.deepEqual(V.gapOf({innerHeight:900,vvHeight:700,scale:2}),{gap:0,kb:false},'pinch zoom does not move the bar');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(q,r)=>{const f=path.resolve(base,'.'+decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(base)){r.writeHead(403);return r.end()}try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end('')}});
await new Promise(o=>server.listen(0,'127.0.0.1',o));
const url='http://127.0.0.1:'+server.address().port+'/';
await mkdir(path.join(base,'qa-visuals'),{recursive:true});
const VIEWS=[['iphone',390,844],['android',360,780],['fold-folded',412,915],['fold-open',884,1004],['fold-open-landscape',1004,884],['tablet',1024,1366],['short-phone',390,640],['desktop',1280,800]];
const browser=deep(await chromium.launch({headless:true}));
const report=[];let docksLifted=0;
try{
 for(let [name,w,h] of VIEWS){
  const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<=1100,hasTouch:w<=1100});
  await page.addInitScript(()=>{try{localStorage.setItem('verdict_match_off','1')}catch{}});   // this test covers the scripted trial; match trials: tests/match-play.mjs
  const errs=[];page.on('pageerror',e=>errs.push(e.message));
  const answer=()=>courtUI(page).settle();   // popups by kind, waiting on state (tests/lib/court-ui.mjs)
  const noSideways=async where=>{const o=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));assert.ok(o.sw<=o.cw+1,`${name}/${where}: sideways scroll ${o.sw}>${o.cw}`)};
  await page.goto(url,{waitUntil:'networkidle'});
  [w,h]=await page.evaluate(()=>[innerWidth,innerHeight]);   // a folding phone is drawn larger: measured in the page's own pixels
  // first screen
  const card=await page.locator('#verdict-entry .entry-card').boundingBox();assert.ok(card.y>=0&&card.y+card.height<=h+1,`${name}: first screen card fits the screen`);
  await page.locator('#profile-continue').scrollIntoViewIfNeeded();const pc=await page.locator('#profile-continue').boundingBox();assert.ok(pc&&pc.y+pc.height<=h,`${name}: start button reachable`);
  if(w>=600)assert.ok(card.width>=Math.min(560,w*0.6),`${name}: first screen uses the wide screen (${Math.round(card.width)}px)`);
  await page.screenshot({path:`qa-visuals/responsive-${name}-0-entry.png`});await noSideways('entry');
  await page.locator('#profile-continue').click();await page.locator('#playerName').fill('반응형');
  await page.locator('[data-action="start"]').last().click();
  await page.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true,{timeout:30000});await page.waitForFunction(()=>(S.generatedCases||[]).length>0,null,{timeout:30000});await answer();
  await page.evaluate(()=>{ui.tab='home';render()});await noSideways('home');
  const navShown=await page.locator('.bottom-nav').isVisible();
  if(w<=1100){
   assert.ok(navShown,`${name}: bottom bar shown`);
   const nb=await page.locator('.bottom-nav').boundingBox();assert.ok(nb.y+nb.height<=h+1&&nb.y>h-140,`${name}: bottom bar inside the screen (${Math.round(nb.y)}+${Math.round(nb.height)} / ${h})`);
   for(const b of await page.locator('.bottom-nav button').all()){const bb=await b.boundingBox();assert.ok(bb.height>=44,`${name}: bar button ${Math.round(bb.height)}px tall`)}
   const tabs=await page.locator('.bottom-nav [data-tab]').evaluateAll(nodes=>nodes.map(el=>el.dataset.tab));
   for(const key of ['people','tablet','court'])assert.ok(tabs.includes(key),name+' missing '+key);
   for(const tab of tabs){await page.locator(`.bottom-nav [data-tab="${tab}"]`).click();await answer();assert.ok(await page.evaluate(t=>ui.tab===t||(t==='court'&&ui.tab==='courtList'),tab),`${name}: bar button ${tab} works`)}
  }else{
   assert.ok(!navShown,name+': desktop has no bottom bar');
   // A fresh career may have no unread items. Exercise the real message badge.
   await page.evaluate(()=>{message('hyun','새 소식');render()});
   const badges=await page.locator('.sidebar .nav-btn .nav-dot:visible').evaluateAll(nodes=>nodes.map(el=>{
    const box=el.getBoundingClientRect(),icon=el.closest('.nav-btn').querySelector('img').getBoundingClientRect();
    return {height:el.offsetHeight,font:parseFloat(getComputedStyle(el).fontSize),clear:box.left>=icon.right};
   }));
   assert.ok(badges.length,name+': expected unread badge');
   for(const b of badges)assert.ok(b.height>0&&b.height<=24&&b.font>0&&b.clear,name+': readable sidebar badge clear of icon '+JSON.stringify(b));
  }
  await page.screenshot({path:`qa-visuals/responsive-${name}-1-home.png`});
  await page.evaluate(()=>{ui.tab='courtList';render()});await noSideways('list');await page.screenshot({path:`qa-visuals/responsive-${name}-2-list.png`});
  const id=await page.evaluate(()=>{const c=S.generatedCases[0];ui.tab='court';ui.caseId=c.id;render();return c.id});
  await page.locator('.t4-tab[data-tab="case"]').dispatchEvent('click');await answer();await page.locator(':is(.t4-next,.t4-dock) [data-kind="open"]').dispatchEvent('click');await answer();
  for(const t of ['case','witness','evidence','orders']){await page.locator(`.t4-tab[data-tab="${t}"]`).dispatchEvent('click');await answer();await noSideways(t);
   const db=await box(page,'.t4-dock');assert.ok(db&&db.y+db.height<=h+1,`${name}/${t}: trial dock on screen`);
   if(w<=1100){const nb=await box(page,'.bottom-nav');assert.ok(db.y+db.height<=nb.y+1,`${name}/${t}: trial dock above the bottom bar`)}
   if(t==='case'||t==='witness')await page.screenshot({path:`qa-visuals/responsive-${name}-3-${t}.png`})}
  await page.evaluate(i=>{const t=S.cases[i].trial4;t.daysDone=t.minDays;t.evidence.forEach(e=>e.decision='use');render()},id);
  await page.locator('.t4-tab[data-tab="verdict"]').dispatchEvent('click');await answer();await page.locator('[data-action="t4sheet"][data-v="open"]').dispatchEvent('click');await page.waitForTimeout(150);
  const sh=await page.locator('.t4-sheet').boundingBox(),nx=await page.locator('.t4-sheet-foot .btn').last().boundingBox();
  assert.ok(sh.y>=0&&nx.y+nx.height<=h+1,`${name}: verdict window and its button fit`);
  await page.screenshot({path:`qa-visuals/responsive-${name}-4-verdict.png`});
  await page.locator('[data-action="t4sheet"][data-v="close"]').dispatchEvent('click');
  // Exercise a full evidence page so the dock is sticky even on short verdicts.
  await page.locator('.t4-tab[data-tab="evidence"]').dispatchEvent('click');await answer();
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  // Android home-screen launch: a 48px hidden strip lifts the bar and the dock by exactly that much
  if(w<=1100){const before=await page.evaluate(()=>[document.querySelector('.bottom-nav').getBoundingClientRect().bottom,document.querySelector('.t4-dock')?.getBoundingClientRect().bottom,document.querySelector('.bottom-nav').getBoundingClientRect().top]);
   await page.evaluate(()=>document.documentElement.style.setProperty('--vv-gap','48px'));   // wait until the bar has moved and the sticky dock has settled (CI runners are slow)
   await page.waitForFunction(b=>Math.round(b-document.querySelector('.bottom-nav').getBoundingClientRect().bottom)>=47,before[0],{timeout:5000}).catch(()=>{});await page.waitForTimeout(600);
   const after=await page.evaluate(()=>[document.querySelector('.bottom-nav').getBoundingClientRect().bottom,document.querySelector('.t4-dock')?.getBoundingClientRect().bottom,document.querySelector('.bottom-nav').getBoundingClientRect().top]);
   assert.ok(Math.abs(before[0]-after[0]-48)<=1.01,`${name}: bar lifted by the hidden strip`);if(before[1]&&after[1]&&Math.abs(before[1]-before[2])<=3){   // a dock resting on the bar rides up with it; one that only happened to sit there (not stuck) may stay, but never under the bar
    if(Math.round(before[1]-after[1])===48)docksLifted++;else assert.ok(after[1]<=after[2]+1,`${name}: dock lifted with it (not hidden under the bar)`)}   // the dock is sticky: it only rides the bar while it is stuck above it (short pages leave it in place)
   await page.evaluate(()=>{document.documentElement.classList.add('kb-open')});assert.ok(!(await page.locator('.bottom-nav').isVisible()),`${name}: bar hides while typing`);
   await page.evaluate(()=>{document.documentElement.classList.remove('kb-open');document.documentElement.style.setProperty('--vv-gap','0px')})}
  // fold / unfold: same page, new size, game kept
  if(name==='fold-folded'){const before=await page.evaluate(()=>({name:S.name,cases:S.generatedCases.length}));await page.setViewportSize({width:884,height:1004});await page.waitForTimeout(300);
   const after=await page.evaluate(()=>({name:S.name,cases:S.generatedCases.length}));assert.deepEqual(after,before,'unfolding keeps the game');await noSideways('unfolded');
   const nb=await page.locator('.bottom-nav').boundingBox();assert.ok(nb.y+nb.height<=1005,'bar inside after unfolding');await page.setViewportSize({width:412,height:915});await page.waitForTimeout(200);await noSideways('folded again')}
  assert.deepEqual(errs,[],name+': page errors');
  report.push(`${name} ${w}×${h}`);await page.close();
 }
 assert.ok(docksLifted>=3,'the dock rides the bar on at least three phone-sized screens ('+docksLifted+')');console.log('PASS: responsive · docks lifted '+docksLifted+' · '+report.join(' · '));
}finally{await browser.close();server.close()}
