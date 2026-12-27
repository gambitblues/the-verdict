/* v15 two years as a judge, by the buttons on the screen: cards, trials, abilities, 다음 달, the story, 결산 and the fork.
 * Run: node tests/month.mjs   (SHOT=dir W=390 H=844) */
import {chromium} from 'playwright';import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const base=process.cwd(),O=process.env.SHOT||'',mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer(async(q,r)=>{const f=path.join(base,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const b=await chromium.launch(),errs=[];
const career=async()=>{const p=await b.newPage({viewport:{width:+(process.env.W||390),height:+(process.env.H||844)},reducedMotion:'reduce'});p.setDefaultTimeout(9000);await p.addInitScript(()=>{try{localStorage.setItem('court_start','judge')}catch{}});p.on('pageerror',e=>errs.push(e.stack.slice(0,600)));
 await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);return p};
const text=p=>p.evaluate(()=>document.querySelector('#modal-root .modal')?.innerText||''),clean=x=>assert.ok(x&&!/[{}]|undefined|NaN|null/.test(x),x);
try{const p=await career();await p.evaluate(()=>VerdictCurated.loadAll());const shot=async n=>{if(O){await p.waitForTimeout(350);await p.screenshot({path:`${O}/m-${n}.png`})}};
 assert.equal(await p.locator('.mo-hub').count(),0,'the month begins after the first trial');
 await p.locator('[data-action="firstTrial"]').click();await p.locator('[data-action="qkBegin"]').waitFor();
 const r=await p.evaluate(async()=>{const bad=[],seen={},st=[],gone=[];let h=7;const rnd=n=>(h=Math.imul(h^h>>>13,1274126177)+n>>>0)%n,m=()=>document.querySelector('#modal-root .modal'),wait=()=>new Promise(r=>setTimeout(r,0)),live=s=>[...document.querySelectorAll(s)].filter(b=>!b.disabled);
  let steps=0,hubs=0,mo=0;while(steps<1500&&(S.turn?.m||0)<27){steps++;await wait();const x=m();let b;
   if(x){const t=x.innerText;if(!t||/[{}]|undefined|NaN/.test(t)){bad.push(t.slice(0,140));break}if(x.querySelectorAll('.btn.primary').length>1)bad.push('two main buttons: '+t.slice(0,80));
    const o=live('#modal-root :is(.qk-opt,.cr-powers button,.t4-q)'),pr=live('#modal-root .btn.primary');b=o.length?o[/돌아올 수 없어요/.test(t)?0:rnd(o.length)]:pr[0]||live('#modal-root .qk-close,#modal-root .btn')[0]}
   else{hubs++;if(!document.querySelector('.mo-hub')){bad.push('no hub on '+ui.tab);break}const q=S.turn.st;st.push(q.stress);const f=k=>live(`.mo-acts [data-k="${k}"]`)[0];
    b=live('.mo-right .tale')[0]||live('.mo-right [data-action="echoOpen"]')[0]||live('.mo-right [data-action="powerOpen"]')[0]||(q.stress>55&&(f('rest')||f('home')))||(rnd(3)&&live('.mo-go .court')[0])||f(['study','field','meet','body','talk','trip'][mo++%6])||live('.mo-go .next')[0]}
   if(!b){bad.push('stuck: '+(x?.innerText||'hub').slice(0,120));break}const a=b.dataset.action;seen[a]=(seen[a]||0)+1;const before=ui.modal,mm=S.turn?.m;b.click();for(let k=0;k<200&&ui.modal===before&&S.turn?.m===mm&&['firstTrial','openCase','acceptDocket'].includes(a);k++)await new Promise(r=>setTimeout(r,20))}
  return {bad,seen,steps,hubs,m:S.turn.m,cal:VerdictCalendar.today(),tale:S.turn.tale,n:S.run.n,rows:S.half.rows.length,st:S.turn.st,max:Math.max(...st),ach:S.turn.ach,ap:S.turn.ap,half:S.half.k}});
 console.log(`  ${r.m} months in ${r.steps} presses · ${r.n} verdicts · ${r.tale.length} chapters · ${JSON.stringify(r.st)} · ${JSON.stringify(r.seen)}`);
 assert.deepEqual(r.bad,[]);assert.ok(r.m>=27);assert.ok(r.n>=12);assert.ok(r.tale.length>=10,'the story moves: '+r.tale);assert.ok(r.rows>=4&&r.seen.seasonPick>=4);assert.ok(r.ach.length>=2);
 for(const k of ['actPick','ciGo','ciPick','monthNext','nextCase','qkPick','talePick'])assert.ok(r.seen[k],k);
 // the home fits one screen; stats change what can be done
 await p.evaluate(()=>{ui.modal=null;S.turn.ap=8;S.turn.done={};S.turn.k.hab=[];S.turn.k.hd={insight0:1,insight1:1,law0:1,law1:1,heart0:1,heart1:1,body0:1,body1:1,fame0:1,fame1:1};S.turn.d.q=[];Object.assign(S.turn.st,{insight:40,law:60,heart:60,body:50,stress:20});S.echoes=[];for(const c of openCases())S.cases[c.id].referred=true;changeTab('courtList');window.scrollTo(0,0)});await shot('hub');
 const box=await p.evaluate(()=>{const g=document.querySelector('.mo-go').getBoundingClientRect(),n=document.querySelector('.bottom-nav').getBoundingClientRect();return {b:g.bottom,top:n.width<200?innerHeight:n.top,side:document.documentElement.scrollWidth<=innerWidth}});assert.ok(box.b<=box.top+2&&box.side,JSON.stringify(box));
 await p.locator('.mo-go .court').click();await p.locator('#modal-root .qk-opt').first().click();await p.locator('[data-action="qkBegin"]').click();assert.equal(await p.evaluate(()=>S.turn.ap),4,'a trial costs 행동력');
 assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.mo-abil button')].map(b=>b.disabled)),[true,false,false]);const n0=await p.evaluate(()=>S.cases[ui.caseId].trial4.quick.n);
 await p.locator('.mo-abil [data-k="open"]').click();clean(await text(p));await shot('ability');assert.equal(await p.evaluate(()=>S.cases[ui.caseId].trial4.quick.n),n0,'an ability does not use up a pick');assert.equal(await p.locator('.mo-abil [data-k="open"]').isDisabled(),true,'once a trial');
 if(!(await p.locator('[data-action="qkIllegal"]').count())){await p.locator('.mo-abil [data-k="dig"]').click();clean(await text(p))}
 // too tired for a trial; a month later there is strength again; too much and the judge falls
 await p.evaluate(()=>{ui.modal=null;S.turn.ap=1;changeTab('courtList')});assert.equal(await p.locator('.mo-go .court').isDisabled(),true);
 await p.evaluate(()=>{S.turn.st.stress=95;S.turn.tale=VerdictStory.STORY.map(s=>s.id)});await p.locator('.mo-go .next').click();assert.match(await text(p),/쓰러졌습니다/);await p.locator('#modal-root .btn.primary').click();assert.match(await text(p),/병실/,'somebody at the door, or nobody');await p.locator('#modal-root [data-action="bdBed"]').first().click();clean(await text(p));await p.evaluate(()=>{S.turn.d.q=[];VerdictMonth.hub()});assert.ok(await p.evaluate(()=>S.turn.st.stress<70&&S.turn.ap>0));
 for(const k of ['bookOpen','achOpen']){if(k==='achOpen')await p.locator('.mo-hub [data-action="roomOpen"]').click();await p.locator(`:is(.mo-hub,#modal-root) [data-action="${k}"]`).last().click();clean(await text(p));await shot(k);await p.locator('#modal-root .btn').last().click()}
 // a reload keeps the month; the achievements wait for the next judge
 const keep=await p.evaluate(()=>{save();VerdictStore.flush();return [S.turn.m,S.turn.ap,S.turn.ach.length]});await p.reload({waitUntil:'networkidle'});if(await p.locator('#profile-continue').isVisible())await p.locator('#profile-continue').click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.name==='한결');
 assert.deepEqual(await p.evaluate(()=>[S.turn.m,S.turn.ap,S.turn.ach.length]),keep);assert.equal(await p.evaluate(()=>VerdictFinale.hall().ach.length),keep[2]);
 assert.deepEqual(errs,[]);console.log('PASS: a judge\'s months — cards, turns, abilities, story, settlement');
}catch(e){console.error(String(e.message).slice(0,1800),errs.slice(0,2));process.exitCode=1}finally{await b.close();srv.close()}
