/* v14.1 the light trial, the way a player meets it — and every case in the game played through it.
 * Run: node tests/quick-trial.mjs   (SHOT=dir W=390 H=844) */
import {chromium} from 'playwright';import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const base=process.cwd(),O=process.env.SHOT||'',mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer(async(q,r)=>{const f=path.join(base,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const b=await chromium.launch(),errs=[];
const career=async()=>{const p=await b.newPage({viewport:{width:+(process.env.W||390),height:+(process.env.H||844)},reducedMotion:'reduce'});p.setDefaultTimeout(9000);await p.addInitScript(()=>{try{localStorage.setItem('court_start','judge')}catch{}});p.on('pageerror',e=>errs.push(e.stack.slice(0,600)));
 await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);return p};
const text=p=>p.evaluate(()=>document.querySelector('#modal-root .modal')?.innerText||''),clean=x=>assert.ok(x&&!/[{}]|undefined|NaN|null/.test(x),x);
/* every case, part k of n, by the buttons on the screen */
const sweep=async(k,n,careful=false)=>{const p=await career();await p.evaluate(()=>VerdictCurated.loadAll());
 const r=await p.evaluate(async([k,n,careful])=>{const bad=[],stat={cases:0,taps:0,chars:0,grades:{},kinds:{},long:0};window.save=()=>true;save=()=>true;
  const ids=CasePackEngine.pool(S).map(x=>x.a.id).filter((_,i)=>i%n===k),el=s=>[...document.querySelectorAll('#modal-root '+s)],body=()=>document.querySelector('#modal-root .modal')?.innerText||'';
  for(const id of ids){for(const c of openCases())S.cases[c.id].referred=true;S.echoes=[];S.picks=0;if(S.turn)S.turn.ap=99;const c=createGeneratedCase(CasePackEngine.pool(S).find(x=>x.a.id===id));if(!c){bad.push(id+': not made');continue}
   c.week=S.week;ui.modal=null;ui.tab='court';ui.caseId=c.id;await VerdictQuick.go(c);let taps=0,last='',seed=[...id].reduce((a,x)=>a*31+x.charCodeAt(0)>>>0,7);
   while(taps<30&&!S.cases[c.id].verdict){const x=body();if(!x||/[{}]|undefined|NaN/.test(x)){bad.push(id+' @'+taps+': '+x.slice(0,160));break}
    stat.chars+=x.replace(/\s/g,'').length;const q=el('.qk-opt'),go=el('[data-action="qkBegin"],[data-action="qkJudge"].btn')[0];
    let nxt=q.length?q[(seed=seed*1103515245+12345>>>0)%q.length]:go;
    if(careful&&q.length){const t=S.cases[c.id].trial4,w=VerdictQuick.weigh(c,t);   // reads the scale: presses contradictions, asks for papers, lets the record decide
     if(q[0].dataset.action==='qkPick'){const L=t.quick.offer;nxt=q[Math.max(0,['confront','face','order','ask','evidence','party'].map(k=>L.findIndex(o=>o.k===k)).find(i=>i>=0))]}
     else if(q[0].dataset.action==='qkVerdict'){const side=o=>VerdictTrialCore.sideOf(VerdictTrialCore.direction(o,c.kind)),want=w.tilt>.12?1:w.tilt<-.05?-1:.5;const i=c.verdicts.findIndex(o=>want<0?side(o)<=0:side(o)===want);nxt=q[i<0?c.verdicts.findIndex(o=>side(o)<=0):i]}
     else nxt=q[Math.min(1,q.length-1)]}if(!nxt){bad.push(id+': no way on — '+x.slice(0,120));break}
    if(q.length&&nxt.dataset.action==='qkPick'){const o=S.cases[c.id].trial4.quick.offer[nxt.dataset.i];stat.kinds[o.k]=(stat.kinds[o.k]||0)+1;if(new Set(q.map(v=>v.innerText)).size!==q.length)bad.push(id+': the same choice twice')}
    nxt.click();taps++;if(body()===x&&x===last){bad.push(id+': a press changed nothing — '+x.slice(0,100));break}last=x}
   const st=S.cases[c.id],t=st.trial4;if(!st.verdict){bad.push(id+': no verdict in '+taps);continue}
   if(!/법정 밖에서는/.test(body())||/오판|명판결/.test(body()))bad.push(id+': outside '+body().slice(0,80));el('[data-action="truthOpen"]')[0]?.click();
   if(!/그날/.test(body())||/[{}]|undefined|NaN/.test(body()))bad.push(id+': reveal '+body().slice(0,100));if(taps>16)stat.long++;
   if(!t.final?.judgment?.order||/[{}]|undefined|NaN/.test(JSON.stringify(t.final.judgment.order)))bad.push(id+': order '+t.final?.judgment?.order);
   stat.cases++;stat.taps+=taps;stat.grades[t.final.run.grade]=(stat.grades[t.final.run.grade]||0)+1;ui.modal=null}
  return {bad,stat}},[k,n,careful]);await p.close();return r};
const walk=async()=>{const p=await career();let i=0;const shot=async()=>{if(O){await p.waitForTimeout(400);await p.screenshot({path:`${O}/q${String(i++).padStart(2,'0')}.png`})}};
 await p.locator('[data-action="firstTrial"]').click();await p.locator('[data-action="qkBegin"]').waitFor();clean(await text(p));await shot();await p.locator('[data-action="qkBegin"]').click();
 assert.equal(await p.locator('.qk-opt').count(),3);const n0=await p.evaluate(()=>S.cases[ui.caseId].trial4.quick.max);await p.locator('.qk-opt').first().click();await shot();
 // leaving and coming back keeps the place and the same three choices; so does a reload
 const offer=await p.evaluate(()=>JSON.stringify(S.cases[ui.caseId].trial4.quick.offer)),id=await p.evaluate(()=>ui.caseId);
 await p.locator('[data-action="qkLeave"]').click();assert.ok(!/-\d+\/\d/.test(await p.evaluate(()=>document.querySelector('#app').innerText)),'no leftover counters behind');await p.locator('.t4-dock [data-action="qkGo"]').click();assert.equal(await p.evaluate(()=>JSON.stringify(S.cases[ui.caseId].trial4.quick.offer)),offer);
 await p.evaluate(()=>VerdictStore.flush());await p.reload({waitUntil:'networkidle'});if(await p.locator('#profile-continue').isVisible())await p.locator('#profile-continue').click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.name==='한결');
 await p.locator('[data-action="firstTrial"]').click();await p.locator('.qk-opt').first().waitFor();assert.deepEqual(await p.evaluate(()=>[ui.caseId,JSON.stringify(S.cases[ui.caseId].trial4.quick.offer)]),[id,offer]);
 let taps=2;while(taps<n0+6&&!(await p.evaluate(()=>!!S.cases[ui.caseId].verdict))){const h=await p.evaluate(()=>{const m=document.querySelector('#modal-root .modal');return m.getBoundingClientRect().height<=innerHeight});assert.ok(h);
  const g=p.locator('[data-action="qkJudge"].btn');await (await g.count()?g:p.locator('.qk-opt').last()).click();taps++;await shot()}
 clean(await text(p));await p.locator('#modal-root [data-action="truthOpen"]').click();await shot();
 const m=await text(p);clean(m);assert.match(m,/그날, 실제로는/);assert.match(m,/당신의 판결/);assert.ok(taps<=n0+5,'taps '+taps);
 // the next case is taken and begins at once; the full courtroom is one press away and goes on from the same record
 await p.evaluate(()=>{ui.modal=null;S.echoes=[];changeTab('courtList')});await p.locator('.mo-go .court').click();await p.locator('#modal-root .qk-opt').first().click();await p.locator('[data-action="qkBegin"]').click();await p.locator('.qk-opt').first().click();
 if(await p.locator('[data-action="qkIllegal"]').count())await p.locator('[data-action="qkIllegal"]').last().click();
 await p.locator('#modal-root [data-action="qkDeep"]').click();assert.ok(await p.locator('.t4-dock [data-action="t4end"], .t4-dock-ev').count());assert.ok(await p.evaluate(()=>{const t=S.cases[ui.caseId].trial4;return t.qLeft>0&&t.qLeft<=9&&t.heard.length+t.evidence.filter(e=>e.decision).length>0}));
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.close();return taps};
try{const [w,...parts]=await Promise.all([walk(),...[0,1,2].map(k=>sweep(k,3))]),wise=await Promise.all([0,1,2].map(k=>sweep(k,3,true)));
 const good=L=>{const g=L.reduce((o,x)=>{for(const [a,v] of Object.entries(x.stat.grades))o[a]=(o[a]||0)+v;return o},{}),n=Object.values(g).reduce((a,b)=>a+b,0);return {right:((g.S||0)+(g.A||0))/n,wrong:(g.F||0)/n,g}},gr=good(parts),gw=good(wise);
 console.log(`  careful judge ${JSON.stringify(gw.g)} · right ${Math.round(gw.right*100)}% (guessing ${Math.round(gr.right*100)}%) · wrong ${Math.round(gw.wrong*100)}% (${Math.round(gr.wrong*100)}%)`);
 const bad=parts.flatMap(x=>x.bad),sum=k=>parts.reduce((a,x)=>a+x.stat[k],0),mix=k=>parts.reduce((o,x)=>{for(const [a,v] of Object.entries(x.stat[k]))o[a]=(o[a]||0)+v;return o},{});
 console.log(`  ${sum('cases')} cases · ${(sum('taps')/sum('cases')).toFixed(1)} taps · ${Math.round(sum('chars')/sum('cases'))} letters each · picks ${JSON.stringify(mix('kinds'))} · random judge ${JSON.stringify(mix('grades'))}`);
 assert.deepEqual(wise.flatMap(x=>x.bad),[]);assert.ok(gw.right>=gr.right+.15&&gw.wrong<=gr.wrong-.15,'reading the record beats guessing');
 assert.deepEqual(bad,[],bad.slice(0,8).join('\n'));assert.equal(sum('long'),0);assert.deepEqual(errs,[]);console.log(`PASS: the light trial (${w} taps from the first card to the truth), every case plays to a verdict`)
}catch(e){console.error(String(e.message).slice(0,2500),errs.slice(0,3));process.exitCode=1}finally{await b.close();srv.close()}
