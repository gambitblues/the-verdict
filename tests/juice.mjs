/* v13.5 game feel (juice.js). Run: node tests/juice.mjs
 * - a scene shows the witness's face; a testimony arrives in words but its full text is there at once; a tap finishes it
 * - an effect plays once per scene (redraws do not replay it), then everything stops and rests exactly where it was
 * - particles never exceed the pool; a double tap cannot answer the next scene; off means off (chip, reduced motion) */
import {deep} from './lib/deep.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const base=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const server=http.createServer(async(q,r)=>{const f=path.resolve(base,'.'+decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(base)){r.writeHead(403);return r.end()}try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});
await new Promise(o=>server.listen(0,'127.0.0.1',o));
const browser=deep(await chromium.launch({headless:true}));
const boot=async opt=>{const ctx=await browser.newContext({viewport:{width:390,height:844},...opt}),page=await ctx.newPage();page.setDefaultTimeout(15000);page.errs=[];page.on('pageerror',e=>page.errs.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'networkidle'});await page.locator('#profile-continue').click();await page.locator('#playerName').fill('손맛');await page.locator('[data-action="start"]').last().click();
 await page.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);await page.evaluate(()=>VerdictCurated.loadAll());
 await page.locator('[data-action="firstTrial"]').click();await page.waitForFunction(()=>/사건의 내막/.test(document.querySelector('#modal-root .modal')?.innerText||''));return page};
const rested=page=>page.waitForFunction(()=>{const s=VerdictJuice.stats();return !s.running&&s.live===0&&s.trauma===0&&!document.querySelector('.j-canvas')&&![...document.querySelectorAll('.modal,.t4-page')].some(e=>e.style.translate||e.style.rotate)},null,{timeout:6000});
try{
 const page=await boot();
 for(let k=0;k<3;k++)await page.locator('#modal-root [data-do="storynext"]').click();
 await page.locator('#modal-root [data-v="witness"]').click();
 assert.ok(await page.locator('#modal-root .j-face :is(img,svg)').count()>=1,'the witness has a face');
 // a testimony (ruling on an objection first if one is raised)
 await page.locator('#modal-root [data-do="ask"]').first().click();
 for(let k=0;k<5&&!(await page.locator('#modal-root .t4-reveal-a').count());k++){const c=page.locator('#modal-root [data-kind="card"][data-choice="reject"]');if(await c.count())await c.first().click();await page.waitForTimeout(100)}
 const said=await page.evaluate(()=>{const q=document.querySelector('.t4-reveal-a'),t=S.cases[ui.caseId].trial4;return {shown:q.textContent.replace(/\s+/g,' '),words:q.querySelectorAll('.j-w').length,mark:q.id='same-node'}});
 assert.ok(said.words>=2&&said.shown.length>8,'spoken word by word, with the whole text in the page');
 {const h=await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;return {side:t.heard.at(-1).side,scales:!!document.querySelector('.j-scales .beam'),float:document.querySelector('.j-float')?.className||''}});assert.ok(h.scales,'the scales show where the issue stands');assert.equal(/ (p|d)$/.exec(h.float)?.[1]||'',['p','d'].includes(h.side)?h.side:'','the answer lands on its own side')}
 await page.mouse.click(195,12);assert.ok(await page.locator('.t4-reveal-a.j-said').count(),'a tap shows the rest');
 await page.evaluate(()=>render());assert.equal(await page.locator('.j-speak,.modal.j-in').count(),0,'a redraw of the same scene replays nothing');
 console.log('  ✓ faces and spoken testimony; redraws replay nothing');
 // stamp: hits once, stays inside the pool, comes to rest
 await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;t.cards=[];t.notices=[];ui.modal='<div class="modal-veil"><div class="modal"><i data-juice="decide" hidden></i><div class="j-stamped"><span class="j-stamp use">채택</span></div><div class="modal-actions"><button data-action="dismiss">확인</button></div></div></div>';ui.sceneFlow=false;render()});
 await page.waitForFunction(()=>VerdictJuice.stats().live>0);
 const peak=await page.evaluate(async()=>{for(let k=0;k<12;k++)VerdictJuice.burst(200,300,{n:40});let m=0;for(let k=0;k<10;k++){await new Promise(requestAnimationFrame);m=Math.max(m,VerdictJuice.stats().live)}return m});
 assert.ok(peak>0&&peak<=90,'never more scraps than the pool: '+peak);
 await page.evaluate(()=>{for(let k=0;k<5;k++)VerdictJuice.shake(.6)});assert.ok(await page.evaluate(()=>VerdictJuice.stats().trauma)<=1);
 await rested(page);console.log('  ✓ stamp, scraps and shake: capped, then everything is back in place');
 // double tap: the second tap does not land on the scene the first one opened
 const guard=await page.evaluate(async()=>{let hits=0;ui.modal='<div class="modal-veil"><div class="modal"><button id="a">첫 장면</button></div></div>';render();
  document.querySelector('#a').addEventListener('click',()=>{ui.modal='<div class="modal-veil"><div class="modal"><button id="b">둘째 장면</button></div></div>';render();document.querySelector('#b').addEventListener('click',()=>hits++)});
  const tap=(s,d)=>document.querySelector(s).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:d}));
  tap('#a',1);tap('#b',2);const early=hits;await new Promise(r=>setTimeout(r,400));tap('#b',1);return {early,later:hits}});
 assert.deepEqual(guard,{early:0,later:1},'a double tap answers one scene; a later tap works');
 // the last question of the day is announced; hints come once
 const last=await page.evaluate(()=>{const t=S.cases[ui.caseId].trial4;t.qLeft=1;t.cards=[];t.notices=[];t.faced=['x'];t.sceneSkip=[];t.evidence.forEach(e=>e.decision??='use');const open=()=>{ui.modal=null;ui.sceneFlow=true;VerdictTrialPlay.start();const m=document.querySelector('#modal-root');return {title:m.querySelector('h2')?.innerText||'',last:!!m.querySelector('[data-last]'),tip:!!m.querySelector('.j-tip')}};
  let r=open();for(let k=0;k<6&&!/증언대/.test(r.title);k++){const b=document.querySelector('#modal-root [data-do="skipf"],#modal-root [data-do="skipc"]');if(!b)break;b.click();r=open()}return r});
 if(/증언대/.test(last.title)){assert.ok(last.last,'last question announced');assert.ok(!last.tip,'a hint is not repeated')}
 // sound: every effect stays below clipping and a contradiction rises in pitch; its own switch
 const snd=await page.evaluate(async()=>{const J=VerdictJuice,out={};for(const n of Object.keys(J.SOUND)){const c=new OfflineAudioContext(1,44100,44100);J.SOUND[n](c,J.wire(c),0,1);out[n]=Math.max(...(await c.startRendering()).getChannelData(0).map(Math.abs))}return {out,up:J.semis(4)>J.semis(2)}});
 assert.ok(snd.up);for(const [n,v] of Object.entries(snd.out))assert.ok(v>.01&&v<.95,`${n}: level ${v.toFixed(2)}`);
 // off switch
 await page.evaluate(()=>{ui.modal=null;ui.sceneFlow=false;ui.t4tab='case';render()});await page.locator('[data-action="soundToggle"]').click();assert.equal(await page.evaluate(()=>VerdictJuice.muted()),true,'sound has its own switch');await page.locator('[data-action="fxToggle"]').click();
 assert.equal(await page.evaluate(()=>{VerdictJuice.burst(100,100);VerdictJuice.shake(1);return VerdictJuice.on()||VerdictJuice.stats().running}),false,'off means off');
 assert.match(await page.locator('[data-action="fxToggle"]').innerText(),/☐/);assert.deepEqual(page.errs,[]);
 const calm=await boot({reducedMotion:'reduce'});assert.equal(await calm.evaluate(()=>{VerdictJuice.shake(1);return VerdictJuice.on()||VerdictJuice.stats().running||!!document.querySelector('.j-in')}),false,'reduced motion: nothing moves');
 assert.deepEqual(calm.errs,[]);console.log('  ✓ double-tap guard, off switch, reduced motion');
 console.log('PASS: game feel');
}finally{await browser.close();server.close()}
