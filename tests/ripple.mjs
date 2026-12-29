/* v16.7 a verdict on the real screens: the grade on the first page, who waits, the evening before, the market the day after, what comes months later. SHOT=dir for pictures. Run: node tests/ripple.mjs */
import assert from 'node:assert/strict';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {chromium} from 'playwright';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'},O=process.env.SHOT;
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));fs.readFile(f.endsWith('/')?f+'index.html':f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(f)||'.html']||'application/octet-stream'});r.end(d)})});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const b=await chromium.launch(),errs=[];
try{await Promise.all([[390,844],[884,740]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h},serviceWorkers:'block',reducedMotion:'reduce'});p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>localStorage.setItem('court_start','judge'));
 await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);
 const text=()=>p.locator('#modal-root .modal').innerText(),shot=async n=>{if(O){await p.waitForTimeout(350);await p.screenshot({path:`${O}/r-${n}-${w}.png`})}},look=async re=>{const t=await text();assert.ok(!/[{}‖]|undefined|NaN|null/.test(t),t);if(re)assert.match(t,re);assert.ok(await p.evaluate(()=>{const m=document.querySelector('#modal-root .modal');return m.scrollWidth<=m.clientWidth+1}),'nothing hangs over the side');return t};
 await p.evaluate(()=>{S.run={n:14,xp:20,step:4,streak:2,best:4,last:['A'],count:{S:4,A:6,B:2,C:1,F:1}};S.fates=[];VerdictMonth.turn();S.turn.tale=VerdictStory.STORY.map(s=>s.id);S.turn.d=VerdictDestiny.blank(77,2012);S.turn.d.at=999;S.turn.m=200;VerdictCircle.month();VerdictMarket.port.W();S.turn.d.q=[];S.cash=30000;ui.modal=null});
 const open=(...a)=>p.evaluate(a=>{ui.modal=null;S.turn.d.q=[['c',...a]];VerdictDestiny.next()},a);
 await p.evaluate(()=>VerdictCurated.loadAll());
 /* friends who live by trades, and a holding in cars */
 await p.evaluate(()=>{for(const id of ['gicheol','seongu','taeo','dogyeom','manseok','hyungu']){S.turn.k.met[id]=1;S.turn.k.v[id]=60}});
 const make=id=>p.evaluate(id=>{ui.modal=null;const it=CasePackEngine.pool(S).find(x=>x.a.id===id);const c=createGeneratedCase(it);return c?.id||CASES.at(-1).id},id);
 const start=async cid=>{await p.evaluate(id=>{ui.modal=null;S.turn.ap=9;S.turn.d.q=[];ui.caseId=id;const c=CASES.find(c=>c.id===id);VerdictQuick.go(c)},cid)};
 const big=['highway-4s','third-fire','dark-city','last-container','shell-7','red-river','chip-yield','seven-missing','hidden-rank','two-am-transfer','school-milk','cracked-school','score-zero','cloud-seed','idol-contract','white-cream','frozen-wing'],small=['perilla','rice-thief'],mine=big.filter((_,i)=>i%2===(w>600?1:0));
 for(const [j,id] of [...mine,...small].entries()){
  if(!small.includes(id))await p.evaluate(id=>{const X=VerdictMarket.EX,MS=S.turn.wseed??VerdictDestiny.state().seed,k=VerdictRipple.tradeOf(id),y=VerdictMarket.year(),s=S.turn.wseed??77;const f=X.list(y,MS).find(f=>X.ind(f[0])===k);S.turn.w.co={};S.turn.w.sh=[];if(f)S.turn.w.co[f[0]]={a:5000,b:0,u:5000/X.worth(f[0],y,MS),r:0,lk:0}},id);
  const cid=await make(id);await start(cid);
  if(small.includes(id)){await look(/동네 사건|지역 사건|무엇부터/)}else{await look(/나라가 흔들리는 사건|업계가 걸린 사건/);if(j<2){await shot('first'+j);assert.ok(await p.evaluate(()=>{const m=document.querySelector('#modal-root .modal');return innerWidth>600||m.scrollHeight<=innerHeight+2}),'the first page fits')}await p.locator('.rp-line summary').click();if(j<2)await shot('wait'+j);await look(/나[\s\S]*어치 갖고 있어요/)}
  await p.locator('[data-action="qkStart"]').first().click();
  for(let i=0;i<40;i++){const a=await p.evaluate(()=>['rpEve','rpOn','qkSentence','qkIllegal','qkPick','qkJudge','qkBelieve','qkVerdict'].find(a=>{const e=[...document.querySelectorAll(`#modal-root [data-action="${a}"]`)].find(e=>!e.disabled);return e&&!(a==='qkBelieve'&&document.querySelector('#modal-root [data-action="qkBelieve"][aria-checked="true"]'))}));if(!a)break;
   if(a==='rpEve'){await look(/\?/);if(j<4)await shot('eve'+j);await p.evaluate(()=>{window.EVE=(window.EVE||0)+1})}const L=p.locator(`#modal-root [data-action="${a}"]:not([disabled])`);await L.nth(a==='qkVerdict'?(j%2?await L.count()-1:0):0).click()}
  const t=await text();if(small.includes(id)){assert.ok(!/업종/.test(t));continue}
  await look(/업종[\s\S]*[▼▲] \d+%[\s\S]*내가 가진 이 업종 주식/);if(j<3)await shot('verdict'+j);
  const z=await p.evaluate(cid=>({h:S.cases[cid].rp,q:S.turn.rp.q.length,sh:S.turn.w.sh.length,news:S.news.some(n=>/업종 \d+% (내려|올라)/.test(n.title||n.headline||JSON.stringify(n)))}),cid);assert.equal(z.sh,1);assert.ok(z.q>0&&z.news&&z.h.f&&z.h.s,JSON.stringify(z));
 }
 assert.ok(await p.evaluate(()=>window.EVE)>=mine.length,'somebody came the evening before');
 /* what comes afterwards: every one of them, by every answer */
 const L=await p.evaluate(()=>VerdictRipple.AFTER.map(a=>[a.id,a.n]));for(const [j,[id,n]] of L.entries()){const k=n===1?'fin':n?'food':'move',f=await p.evaluate(k=>{const X=VerdictMarket.EX;const y=VerdictMarket.year(),MS=S.turn.wseed??VerdictDestiny.state().seed,id=X.list(y,MS).find(f=>X.ind(f[0])===k)[0];window.HOLD=()=>S.turn.w.co={[id]:{a:5000,b:0,u:5000/X.worth(id,y,MS),r:0,lk:0}};return id},k);for(let i=0;i<3;i++){await p.evaluate(()=>HOLD());await open('rpgo',id,0,'x','고속도로의 4초',k,f,-.2,-800);await look(/그 뒤[\s\S]*\?/);if(i===0&&j%3===0)await shot('after-'+id);await p.locator(`#modal-root [data-action="rpPick"][data-i="${i}"]`).click();await look()}}
 /* a lawyer or a prosecutor who had the same case sees it too, and a street case moves nothing */
 const o=await p.evaluate(()=>{S.turn.w.sh=[];const a=VerdictRipple.other('third-fire',1),n=S.turn.w.sh.length,b=VerdictRipple.other('rice-thief',1);return {a,n,b,m:S.turn.w.sh.length}});assert.match(o.a,/▼/);assert.equal(o.b,'');assert.equal(o.n,1);assert.equal(o.m,1);
 /* and by itself, when its month has come */
 assert.ok(await p.evaluate(()=>{ui.modal=null;S.turn.d.q=[];S.turn.m+=30;VerdictRipple.month(S.turn.m);return S.turn.d.q.some(q=>q[1]==='rpgo')}));
 assert.ok(await p.evaluate(()=>JSON.stringify([S.turn.rp,S.turn.w.sh]).length)<1800);
 await p.close()}));
 assert.deepEqual(errs,[]);console.log('PASS: what a verdict sets moving')}catch(e){console.error(e.message.slice(0,1200),e.stack.split('\n').filter(l=>/ripple.mjs/.test(l)).slice(0,2).join(''),errs.slice(0,3));process.exitCode=1}finally{await b.close();srv.close()}
