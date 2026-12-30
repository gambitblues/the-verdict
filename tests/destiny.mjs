/* v15.1 where a life ends up, on the screen: temptations, 인사, the hearing, the life outside, to the last page.
 * Run: node tests/destiny.mjs   (SHOT=dir W=390 H=844) */
import {chromium} from 'playwright';import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const base=process.cwd(),O=process.env.SHOT||'',mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer(async(q,r)=>{const f=path.join(base,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const b=await chromium.launch(),errs=[];
const O2=O,opened=[];
const career=async()=>{const p=await b.newPage({viewport:{width:+(process.env.W||390),height:+(process.env.H||844)},reducedMotion:'reduce'});p.setDefaultTimeout(9000);await p.addInitScript(()=>{try{localStorage.setItem('court_start','judge')}catch{}});p.on('pageerror',e=>errs.push(e.stack.slice(0,600)));
 await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);
 await p.evaluate(()=>{S.run={n:14,xp:20,step:4,streak:2,best:4,last:['A','S','B'],count:{S:4,A:6,B:2,C:1,F:1}};S.fates=[];VerdictMonth.turn();S.turn.tale=VerdictStory.STORY.map(s=>s.id);Object.assign(S.turn.st,{law:62,fame:48,heart:55,insight:55,body:60});S.turn.d=VerdictDestiny.blank(77,2012);ui.modal=null;changeTab('courtList')});return p};
const text=p=>p.evaluate(()=>(document.querySelector('#modal-root .modal')||document.querySelector('.mo-hub')).innerText),clean=x=>assert.ok(x&&!/[{}]|undefined|NaN|null/.test(x),x);
/* press whatever is there until the end; pick() chooses among the options */
const live=async(p,way,max)=>p.evaluate(async([way,max])=>{const L=s=>[...document.querySelectorAll(s)].filter(b=>!b.disabled),seen={},bad=[],posts=new Set();let h=way.length*7+3,n=0;const rnd=k=>(h=Math.imul(h^h>>>13,1274126177)+n>>>0)%k;
 while(n++<max&&!(S.finale?.word)){if(n%25===0)await new Promise(r=>setTimeout(r,0));const m=document.querySelector('#modal-root .modal'),t=(m||document.querySelector('.mo-hub'))?.innerText||'';if(!t||/[{}]|undefined|NaN/.test(t)){bad.push(t.slice(0,200)||'empty');break}if(m&&m.querySelectorAll('.btn.primary').length>1){bad.push('two main buttons '+t.slice(0,60));break}
  if(S.turn?.d)posts.add(VerdictDestiny.post());let b;if(m){const o=L('#modal-root :is(.qk-opt,.cr-powers button)'),q=S.turn.d.q[0],tm=!!document.querySelector('[data-action="dsPick"]')&&q?.[0]==='tempt'&&VerdictDestiny.TEMPT.find(x=>x.id===q[1]),gi=tm&&tm.a.findIndex(x=>x[3]?.go===way);
    b=tm&&gi>=0?o[gi]:tm&&way!=='any'&&tm.a.some(x=>x[3]?.go)?o[0]:o.length?o[way==='clean'?0:rnd(o.length)]:L('#modal-root .btn.primary')[0]||L('#modal-root .qk-close,#modal-root .btn')[0];
    if(b?.dataset.action==='heirAsk'||b?.dataset.action==='heirGo')break}
  else b=L('.mo-right .tale')[0]||L('.mo-right [data-action="powerOpen"]')[0]||L('.mo-right [data-action="echoOpen"]')[0]||(rnd(4)===0&&L('.mo-acts button:not([data-action="mkStreet"])')[0])||L('.mo-go .next')[0];
  if(!b){bad.push('stuck '+t.slice(0,160));break}const a=b.dataset.action;seen[a]=(seen[a]||0)+1;b.click()}
 return {bad,seen,n,posts:[...posts],age:age(),ended:!!S.ended,peak:S.turn.d.peak,name:S.finale?.name,hall:VerdictFinale.hall().judges.at(-1)}},[way,max]);
try{
 const show=async()=>{const p=await career(),shot=async n=>{if(O2){await p.waitForTimeout(350);await p.screenshot({path:`${O2}/d-${n}.png`,fullPage:false})}};
  await p.locator('.mo-top [data-action="dsLife"]').click();let t=await text(p);clean(t);assert.match(t,/37,368/);assert.match(t,/대통령/);await shot('life');await p.evaluate(()=>document.querySelector('.ds-goals').scrollIntoView());await shot('life2');await p.locator('#modal-root [data-action="hubGo"]').click();
  const q=async(v,extra)=>p.evaluate(([v,x])=>{const d=S.turn.d;d.q=[v];if(x)Object.assign(d,x);save();VerdictDestiny.next()},[v,extra]);
  await q(['tempt','box']);clean(await text(p));await shot('tempt');await p.locator('.qk-opt').nth(2).click();clean(await text(p));assert.equal(await p.evaluate(()=>S.turn.d.seeds.at(-1).id),'box');await p.locator('[data-action="dsLife"]').last().click();await p.locator('#modal-root [data-action="hubGo"]').click();
  await q(['odds'],{since:1998});clean(await text(p));await shot('odds');await p.locator('#modal-root [data-action="dsRoll"]').click();clean(await text(p));await shot('roll');
  await q(['bloom','box']);clean(await text(p));await shot('bloom');await p.locator('[data-v="own"]').click();clean(await text(p));assert.ok(await p.evaluate(()=>S.turn.d.marks.disc>=1&&S.turn.d.frozen>2012));
  await p.evaluate(()=>{const d=S.turn.d;Object.assign(d,{rank:3,since:1995,frozen:0,seeds:[{id:'report',y:2012},{id:'golf',y:2012}],q:[['hear',['report','golf'],0,0]]});VerdictDestiny.next()});await shot('hear');await p.locator('[data-v="own"]').click();await p.locator('#modal-root [data-action="dsNext"]').click();await p.locator('[data-v="deny"]').click();await p.locator('#modal-root [data-action="dsNext"]').click();clean(await text(p));await shot('vote');await p.locator('[data-action="dsVote"]').click();clean(await text(p));
  // out into politics; the court is closed behind
  await q(['tempt','party'],{rank:1});await p.locator('.qk-opt').nth(1).click();await p.locator('#modal-root [data-action="dsNext"]').click();clean(await text(p));assert.equal(await p.locator('.mo-hub.out').count(),1);assert.equal(await p.locator('.t4-board,.tv-inbox').count(),0);await shot('out');
  const box=await p.evaluate(()=>{const g=document.querySelector('.mo-go').getBoundingClientRect(),n=document.querySelector('.bottom-nav').getBoundingClientRect();return {b:g.bottom,h:innerHeight,side:document.documentElement.scrollWidth<=innerWidth}});assert.ok(box.b<=box.h+2&&box.side,JSON.stringify(box));
  await p.evaluate(()=>{const d=S.turn.d;d.out={k:'pol',r:4,since:VerdictDestiny.yr(),lost:0};d.q=[['tempt','z_pardon']];VerdictDestiny.next()});clean(await text(p));await shot('pardon');await p.locator('.qk-opt').first().click();
  const r=await live(p,'clean',1100);assert.deepEqual(r.bad,[]);assert.equal(r.name,'대통령이 된 판사');assert.ok(r.seen.dsEnd);await shot('end');await p.close();return r};
 const run=async way=>{const p=await career(),r=await live(p,way,3400);console.log(`  ${way}: ${r.n} presses, ${r.age}세, ${r.posts.join(' → ')} · ${r.name}`);assert.deepEqual(r.bad,[],way);assert.ok(r.ended&&r.hall?.step,way);
  await p.evaluate(()=>{save();VerdictStore.flush()});await p.close();return r};
 const R=await Promise.all([show(),run('clean'),run('pol'),run('law'),run('prof'),run('any')]);
 assert.ok(R[1].seen.dsRoll>=5&&R[1].seen.dsPick>=15);for(let k=0;k<3&&!R[2].posts.includes('정치 신인');k++)R[2]=await run('pol');   /* in some lives nobody ever comes with the offer */
 for(let k=0;k<3&&!R[3].posts.some(x=>/변호사/.test(x));k++)R[3]=await run('law');
 assert.ok(R[2].posts.includes('정치 신인'));assert.ok(R[3].posts.some(x=>/변호사/.test(x)));
 assert.deepEqual(errs,[]);console.log('PASS: where a life ends up');
}catch(e){console.error(String(e.message).slice(0,1800),errs.slice(0,2));process.exitCode=1}finally{await b.close();srv.close()}
