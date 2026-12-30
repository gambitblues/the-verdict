/* v14.1 the light trial, the way a player meets it — and every case in the game played through it.
 * Run: node tests/quick-trial.mjs   (SHOT=dir W=390 H=844) */
import {SHORT} from './lib/counts.mjs';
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
  /* a reader: which of the three stories do the words on the table belong to? never looks at the answer */
  const vote=(c,t)=>{const n={did:0,didnt:0,reason:0},told=[],cur=VerdictTrialPlay.curOf(c);for(const x of t.quick.seen||[]){let o=null,v=null;if(x.k[0]==='e'){const e=t.evidence.find(e=>'e:'+e.id===x.k);o=VerdictTrialPlay.evDetail(c,e)?.excerpt;v=o&&typeof o==='object'?o[t.truth]??o.reason:null}else{const h=t.heard[+x.k.slice(2)],q=cur?.witnesses?.[h?.w]?.q?.find(q=>q.id===h.q);o=q?.a;v=o&&typeof o==='object'?o[h.k]:null}
   if(!o||typeof o!=='object'||v==null)continue;const W=['did','didnt','reason'].filter(k=>JSON.stringify(o[k]??o.reason)===JSON.stringify(v));if(W.length===3)continue;told.push(x.k);for(const k of W)n[k]+=1/W.length}return {told,side:Object.keys(n).sort((a,b)=>n[b]-n[a])[0]}};
  for(const id of ids){for(const c of openCases())S.cases[c.id].referred=true;S.echoes=[];S.picks=0;if(S.turn)S.turn.ap=99;const c=createGeneratedCase(CasePackEngine.pool(S).find(x=>x.a.id===id));if(!c){bad.push(id+': not made');continue}
   c.week=S.week;ui.modal=null;ui.tab='court';ui.caseId=c.id;await VerdictQuick.go(c);let taps=0,last='',seed=[...id].reduce((a,x)=>a*31+x.charCodeAt(0)>>>0,7);
   while(taps<30&&!S.cases[c.id].verdict){const x=body();if(!x||/[{}]|undefined|NaN/.test(x)){bad.push(id+' @'+taps+': '+x.slice(0,160));break}
    stat.chars+=x.replace(/\s/g,'').length;const q=el('.qk-opt'),go=el('[data-action="qkBegin"],[data-action="qkJudge"].btn,[data-action="rpOn"]')[0];
    const kind=q[0]?.dataset.action,pickd=el('[data-action="qkBelieve"]'),t4=S.cases[c.id].trial4;
    let nxt=q.length?q[(seed=seed*1103515245+12345>>>0)%q.length]:go;
    if(pickd.length&&!pickd.some(b=>b.getAttribute('aria-checked')==='true')){   // what was believed: anybody's guess, or the one paper that says which story it belongs to
     nxt=pickd[(seed=seed*1103515245+12345>>>0)%pickd.length];if(careful){const w=vote(c,t4);nxt=pickd.find(b=>w.told.includes(b.dataset.k))||nxt}nxt.click();continue}
    if(careful&&q.length){if(kind==='qkPick'||kind==='qkStart'){const L=q.map(b=>b.innerText);nxt=q[Math.max(0,L.findIndex(x=>/따진다|마주/.test(x)))]||nxt}
     else if(kind==='qkVerdict'){const side=o=>VerdictTrialCore.sideOf(VerdictTrialCore.direction(o,c.kind)),w=vote(c,t4).side,i=c.verdicts.findIndex(o=>w==='did'?side(o)===1:w==='didnt'?side(o)<=0:side(o)===.5);nxt=q[i<0?c.verdicts.findIndex(o=>side(o)<=0):i]}
     else if(kind==='qkSentence')nxt=q[Math.min(1,q.length-1)]}if(!nxt){bad.push(id+': no way on — '+x.slice(0,120));break}
    if(q.length&&nxt.dataset.action==='qkPick'&&S.cases[c.id].trial4.quick?.offer){const o=S.cases[c.id].trial4.quick.offer[nxt.dataset.i];stat.kinds[o.k]=(stat.kinds[o.k]||0)+1;if(new Set(q.map(v=>v.innerText)).size!==q.length)bad.push(id+': the same choice twice')}
    nxt.click();taps++;if(body()===x&&x===last){bad.push(id+': a press changed nothing — '+x.slice(0,100));break}last=x}
   const st=S.cases[c.id],t=st.trial4;if(!st.verdict){bad.push(id+': no verdict in '+taps);continue}
   if(!/선고했습니다/.test(body())||!t.quick.why)bad.push(id+': result '+body().slice(0,80));stat.why??={};stat.why[t.quick.why?.v]=(stat.why[t.quick.why?.v]||0)+1;
   if(!/그날/.test(body())||/[{}]|undefined|NaN/.test(body()))bad.push(id+': reveal '+body().slice(0,100));if(taps>16)stat.long++;
   if(!t.final?.judgment?.order||/[{}]|undefined|NaN/.test(JSON.stringify(t.final.judgment.order)))bad.push(id+': order '+t.final?.judgment?.order);
   stat.cases++;stat.taps+=taps;stat.grades[t.final.run.grade]=(stat.grades[t.final.run.grade]||0)+1;ui.modal=null}
  return {bad,stat}},[k,n,careful]);await p.close();return r};
const walk=async()=>{const p=await career();let i=0;const shot=async()=>{if(O){await p.waitForTimeout(400);await p.screenshot({path:`${O}/q${String(i++).padStart(2,'0')}.png`})}};
 await p.locator('[data-action="firstTrial"]').click();await p.locator('[data-action="qkStart"]').first().waitFor();clean(await text(p));await shot();
 // reading a case costs nothing; the first thing looked at begins the trial
 assert.equal(await p.evaluate(()=>S.cases[ui.caseId].trial4.quick),undefined);assert.equal(await p.locator('.qk-opt').count(),3);await p.locator('.qk-opt').first().click();const n0=await p.evaluate(()=>S.cases[ui.caseId].trial4.quick.max);if(await p.locator('[data-action="qkIllegal"]').count())await p.locator('[data-action="qkIllegal"]').last().click();assert.doesNotMatch(await text(p),/유죄 쪽|무죄 쪽/,'nobody says which way it points');await shot();
 // leaving and coming back keeps the place and the same three choices; so does a reload
 const offer=await p.evaluate(()=>JSON.stringify(S.cases[ui.caseId].trial4.quick.offer)),id=await p.evaluate(()=>ui.caseId);
 await p.locator('[data-action="qkLeave"]').click();assert.ok(!/-\d+\/\d/.test(await p.evaluate(()=>document.querySelector('#app').innerText)),'no leftover counters behind');assert.equal(await p.evaluate(()=>[ui.tab,!!ui.modal].join()),'courtList,false','leaving goes home');
 /* the case on the table is one page with one button: no tabs, no other way to hold a trial */
 await p.evaluate(i=>{ui.caseId=i;changeTab('court')},id);assert.equal(await p.locator('.t4-tab,[data-action="t4"],.t4-chip').count(),0);assert.deepEqual(await p.locator('.t4-dock button').allInnerTexts(),['이어서 재판하기 ▶']);assert.ok(!/장면으로|자세히|☐|☑/.test(await p.evaluate(()=>document.querySelector('#app').innerText)));await shot();
 await p.locator('.t4-dock [data-action="qkGo"]').click();assert.equal(await p.evaluate(()=>JSON.stringify(S.cases[ui.caseId].trial4.quick.offer)),offer);
 await p.evaluate(()=>VerdictStore.flush());await p.reload({waitUntil:'networkidle'});if(await p.locator('#profile-continue').isVisible())await p.locator('#profile-continue').click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.name==='한결');
 await p.locator('[data-action="firstTrial"]').click();await p.locator('.qk-opt').first().waitFor();assert.deepEqual(await p.evaluate(()=>[ui.caseId,JSON.stringify(S.cases[ui.caseId].trial4.quick.offer)]),[id,offer]);
 let taps=2;while(taps<n0+6&&!(await p.evaluate(()=>!!S.cases[ui.caseId].verdict))){const h=await p.evaluate(()=>{const m=document.querySelector('#modal-root .modal');return m.getBoundingClientRect().height<=innerHeight});assert.ok(h);
  const g=p.locator(':is([data-action="qkJudge"],[data-action="rpOn"]).btn'),bl=p.locator('[data-action="qkBelieve"]');if(await bl.count()&&!await p.locator('[aria-checked="true"]').count()){assert.ok(await p.locator('.qk-verdicts .qk-opt').first().isDisabled());await bl.first().click();assert.ok(await p.locator('.qk-verdicts .qk-opt').first().isEnabled())}else await (await g.count()?g:p.locator('.qk-opt:not([disabled])').last()).click();taps++;await shot()}
 const m=await text(p);clean(m);assert.match(m,/그날, 실제로는/);assert.match(m,/선고했습니다/);assert.match(m,/믿|기록이었어요|사실이었어요|알 수 없는/);assert.ok(taps<=n0+5,'taps '+taps);
 // the next case is taken and begins at once; the full courtroom is one press away and goes on from the same record
 await p.evaluate(()=>{ui.modal=null;S.echoes=[];changeTab('courtList')});await p.locator('.mo-go .court').click();await p.locator('#modal-root .qk-opt').first().click();await p.locator('[data-action="qkStart"]').first().click();
 if(await p.locator('[data-action="qkIllegal"]').count())await p.locator('[data-action="qkIllegal"]').last().click();
 await p.locator('#modal-root [data-action="qkLeave"]').click();assert.equal(await p.locator('.mo-hub').count(),1);
 /* a trial that an older version left half way in the detailed courtroom goes on as cards, to a verdict */
 for(const half of [0,1]){await p.evaluate(half=>{const c=openCases().find(x=>!S.cases[x.id].trial4?.quick),st=S.cases[c.id];ui.caseId=c.id;ui.modal=null;const t=VerdictTrialPlay.ensure(c,st);VerdictTrialPlay.openSession(c,st);VerdictTrialPlay.ask(c,t,0,VerdictTrialPlay.questions(c,t,0)[0].id);t.deep=true;t.scenePaused=true;S.timelineTrial=true;if(half){t.daysDone=t.minDays;t.day++}S.turn.d.q=[];VerdictQuick.go(c)},half);
  for(let k=0;k<30&&!await p.evaluate(()=>!!S.cases[ui.caseId].verdict);k++){const b=p.locator('#modal-root [data-action="qkBelieve"]');if(await b.count()&&!await p.locator('[aria-checked="true"]').count())await b.first().click();else await p.locator('#modal-root :is(.qk-opt,[data-action="qkJudge"],[data-action="rpOn"]):not([disabled])').first().click()}
  assert.ok(await p.evaluate(()=>!!S.cases[ui.caseId].verdict),'an old half-way trial reaches a verdict');await p.evaluate(()=>{ui.modal=null;render()})}
 /* effects and sound are switched in the settings */
 await p.evaluate(()=>{ui.tabletTab='settings';changeTab('tablet')});await p.locator('[data-action="soundToggle"]').click();assert.equal(await p.evaluate(()=>VerdictJuice.muted()),true);await p.locator('[data-action="soundToggle"]').click();
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.close();return taps};
try{const [w,...parts]=await Promise.all([walk(),...[0,1,2].map(k=>sweep(k,3))]),wise=await Promise.all([0,1,2].map(k=>sweep(k,3,true)));
 const good=L=>{const g=L.reduce((o,x)=>{for(const [a,v] of Object.entries(x.stat.grades))o[a]=(o[a]||0)+v;return o},{}),n=Object.values(g).reduce((a,b)=>a+b,0);return {right:((g.S||0)+(g.A||0))/n,wrong:(g.F||0)/n,g}},gr=good(parts),gw=good(wise);
 console.log(`  careful judge ${JSON.stringify(gw.g)} · right ${Math.round(gw.right*100)}% (guessing ${Math.round(gr.right*100)}%) · wrong ${Math.round(gw.wrong*100)}% (${Math.round(gr.wrong*100)}%)`);
 const bad=parts.flatMap(x=>x.bad),sum=k=>parts.reduce((a,x)=>a+x.stat[k],0),mix=k=>parts.reduce((o,x)=>{for(const [a,v] of Object.entries(x.stat[k]))o[a]=(o[a]||0)+v;return o},{});
 console.log(`  ${sum('cases')} cases · ${(sum('taps')/sum('cases')).toFixed(1)} taps · ${Math.round(sum('chars')/sum('cases'))} letters each · picks ${JSON.stringify(mix('kinds'))} · random judge ${JSON.stringify(mix('grades'))}`);
 console.log('  believed: reader '+JSON.stringify(wise.reduce((o,x)=>{for(const [a,v] of Object.entries(x.stat.why||{}))o[a]=(o[a]||0)+v;return o},{}))+' · guesser '+JSON.stringify(parts.reduce((o,x)=>{for(const [a,v] of Object.entries(x.stat.why||{}))o[a]=(o[a]||0)+v;return o},{})));
 assert.deepEqual(wise.flatMap(x=>x.bad),[]);/* 240 trials: the share of wrong verdicts moves by three or four points from run to run, so it is held to a ratio, and the share of right ones to a wide margin */assert.ok(gw.right>=gr.right+.3&&gw.wrong<=gr.wrong*2/3,'reading the record beats guessing');
 assert.deepEqual(bad,[],bad.slice(0,8).join('\n'));assert.equal(sum('long'),0);assert.equal(sum('cases'),104+SHORT,'every case there is, in one kind of trial');assert.deepEqual(errs,[]);console.log(`PASS: the light trial (${w} taps from the first card to the truth), every case plays to a verdict`)
}catch(e){console.error(String(e.message).slice(0,2500),errs.slice(0,3));process.exitCode=1}finally{await b.close();srv.close()}
