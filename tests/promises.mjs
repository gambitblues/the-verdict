/* v16.10.2 what the screens promise is what happens (planner, 2026-12-30: "캠퍼스만 고치지말고 40년 플레이 부분을 다 검토해 codex랑"): the things that review found, each
 * lived through once on the real page. Run: node tests/promises.mjs */
import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),O=process.argv[2],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));fs.readFile(f.endsWith('/')?f+'index.html':f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)||'.html']||'application/octet-stream'});r.end(d)})});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const b=await chromium.launch(),errs=[];
const open=async(way,w=390,h=844)=>{const p=await b.newPage({viewport:{width:w,height:h},serviceWorkers:'block',reducedMotion:'reduce'});p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));p.on('response',r=>{if(r.status()===404&&/art\//.test(r.url()))errs.push('404 '+r.url())});await p.addInitScript(w=>localStorage.setItem('court_start',w),way);await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>!!S.name&&S.legalWorld?.firstFour===true);
 await p.evaluate(()=>{window.press=(a,d={})=>{const e=document.createElement('button');Object.assign(e.dataset,{action:a,...d});document.body.append(e);e.click();e.remove()};window.tap=(a,i=0)=>{const x=document.querySelectorAll(`#modal-root [data-action="${a}"]`)[i];if(!x)throw Error('no '+a+' '+i+' in '+txt().slice(0,200));if(x.disabled)throw Error('shut '+a+' '+i);x.click()};window.txt=()=>document.querySelector('#modal-root .modal')?.innerText||'';window.sick=t=>!t||/[{}‖]|undefined|NaN|null/.test(t)?t.slice(0,200)||'nothing':''});return p};
const shot=async(p,n)=>{if(O){await p.evaluate(()=>document.querySelectorAll('.pl-first,.toast').forEach(x=>x.remove()));await p.screenshot({path:`${O}/${n}.png`})}};
try{await Promise.all([(async()=>{
 const p=await open('school'),r=await p.evaluate(()=>{const t=S.turn,o={};
  /* the days in bed do not come back by sleeping another way */
  t.ap=9;t.cal=[];const M=VerdictMonth;t.st.stress=95;t.pre.t=1;t.done={};VerdictTerm.press=()=>false;ui.modal=null;
  /* what I spent on a friend is not a loan; what I lent is */
  const mt=VerdictMates.state();mt.lent=[];mt.v.duchan=50;t.won=900;
  /* savings go along to the first job */
  S.judgeAvatar.gender='feminine';t.won=640;t.f.pt=5;t.f.door='pub';const c0=S.cash;t.pre.t=VerdictPrologue.way(t.f).end-1;t.pre.reg=t.pre.t;t.tale=VerdictPrologue.PRE.map(c=>c.id);ui.modal=null;for(let i=0;i<4&&t.pre;i++){ui.modal=null;press('monthNext')}o.say=txt().slice(0,200);o.pre=!!t.pre;o.cash=S.cash-c0;o.won=t.won;return o});
 assert.equal(r.pre,false,r.say);assert.equal(r.cash,640,'what was saved goes along');assert.equal(r.won,0);await p.close()})(),
(async()=>{const p=await open('judge');await p.evaluate(()=>{S.run=VerdictRun.fresh();S.run.n=9;S.run.count={A:6,F:3};VerdictMonth.turn();VerdictDestiny.state();S.cash=90000;S.turn.m=150;VerdictMonth.home()});
 const r=await p.evaluate(()=>{const t=S.turn,o={},Q=()=>t.d.q,st=()=>t.st.stress,W=VerdictMarket.port.W();
  /* a vow of three years is not broken by a bad month */
  {const G=VerdictGrowth,v=G.vowNow({id:'save',b:{cash:3000}},{cash:2900});o.vow=v.lost}
  /* a letter a month, a call a month */
  t.l={id:'seou',v:50,m0:100,s:[0,1,2],n:3,g:[]};t.f.lover='seou';for(const k of [0,1,2]){t.st.stress=60;VerdictLove.gift('letter',0,'손편지','');(o.letter??=[]).push(60-st())}
  t.l.v=50;for(let k=0;k<3;k++){ui.modal=null;t.st.stress=60;press('knAsk');press('knTwo',{i:1});(o.call??=[]).push(60-st())}
  /* the evening that was paid for waits for its answer */
  t.ap=5;ui.modal=null;press('lvPlace',{i:1});o.pd=!!t.l.pd;ui.modal=null;ui.lvS=null;VerdictLove.open();o.back=document.querySelectorAll('#modal-root [data-action="lvPick"]').length;press('lvPick',{i:1});o.pd2=!!t.l.pd;
  /* the ring is paid for once */
  t.l.ring='x';t.l.v=80;ui.modal=null;const c=S.cash;press('lvRing');o.hall=document.querySelectorAll('#modal-root [data-action="lvWed"]').length;o.ring=c-S.cash;delete t.l.ring;
  /* the old block comes down and I move back in */
  W.homes=[{id:'gongdeok-apt',d:'buy',p:90000,l:0,y:2020,m:100,re:{live:1,m:150,ok:1}}];W.live=null;W.quarters=0;t.d.q=[['c','mkredone','gongdeok-apt']];ui.modal=null;VerdictDestiny.next();o.live=W.live;
  /* moving in and out is no medicine */
  o.move=[0,1].map(()=>{W.live=null;t.st.stress=60;press('mkUse',{k:'gongdeok-apt',i:0});return 60-st()});
  /* giving is felt once a month */
  o.give=[0,1].map(()=>{ui.mkGive=VerdictMarket.GIVE[0][0];t.st.stress=60;press('mkGiven',{i:1});return 60-st()});
  /* a dirty envelope is money, and it is taken back with half again */
  t.k.dirty=0;t.d.q=[['tempt','box']];ui.modal=null;VerdictDestiny.next();const b=S.cash;press('dsPick',{i:2});o.box=S.cash-b;o.dirty=t.k.dirty;t.d.seeds=[{id:'box',y:2020}];t.d.q=[['bloom','box']];ui.modal=null;VerdictDestiny.next();const a=S.cash;press('dsOwn',{v:'own'});o.took=a-S.cash;
  /* suspended: the door says why */
  ui.modal=null;t.ap=8;render();o.why=document.querySelector('.mo-hub [data-action="nextCase"]')?.dataset.why||'';
  return o});
 assert.equal(r.vow,false);assert.ok(r.letter[0]>0&&r.letter[1]===0&&r.letter[2]===0,'letters '+r.letter);assert.ok(r.call[0]>0&&r.call[1]===0,'calls '+r.call);assert.deepEqual([r.pd,r.back,r.pd2],[true,3,false]);assert.ok(r.hall>=2);assert.equal(r.ring,0);assert.equal(r.live,'gongdeok-apt');assert.ok(r.move[0]>0&&r.move[1]===0,'moves '+r.move);assert.ok(r.give[0]>0&&r.give[1]===0,'gifts '+r.give);assert.deepEqual([r.box,r.dirty,r.took],[5000,5000,7500]);assert.match(r.why,/정직 중/);await p.close()})(),
/* what the second reading with Codex found (v16.10.3) */
(async()=>{const p=await open('judge'),r=await p.evaluate(async()=>{S.run=VerdictRun.fresh();S.run.n=9;S.run.count={A:6,F:3};const t=VerdictMonth.turn();VerdictDestiny.state();S.cash=200000;t.m=60;t.d.q=[];VerdictMarket.port.W();const W=t.w,o={},go=()=>{ui.modal=null;VerdictDestiny.next()};
  VerdictCircle.state();VerdictKin.state?.();
  /* rehabilitation shuts every door to a new loan */
  W.reh=1;const usd=W.usd;press('mkUsd',{a:100});o.usd=W.usd===usd;delete W.reh;
  /* a small firm's loan is a loan, paid back by the firm */
  t.bz={k:'edu',a:3000,v:3000,q:60,m:60,at:99,done:[],sum:0,n:0,last:0};t.d.out={k:'solo',r:0,since:2017,join:2017,lost:0};t.wk={...(t.wk||{}),on:1};
  t.d.q=[['c','bzday',0]];for(let i=0;i<12;i++){t.d.q=[['c','bzday',i]];go();const L=[...document.querySelectorAll('#modal-root [data-action="bzPick"]')],k=L.findIndex(b=>/을 빌려요/.test(b.innerText));if(k>=0){const c=S.cash;tap('bzPick',k);o.firm=[S.cash-c,t.bz.debt>0];break}}
  t.bz=null;delete t.d.out;t.wk.on=0;t.d.q=[];
  /* the friends who left the bench are called so */
  t.k.met.eunbyeol=1;t.k.left={eunbyeol:60};o.left=VerdictCircle.job('eunbyeol');
  /* one photograph, one reward */
  t.k.yl=[[60,'제주에 다녀온 날']];t.al=null;t.st.stress=60;ui.modal=null;press('alTake',{i:0});press('alPut',{i:0});const s1=t.st.stress;press('alDrop',{i:0});press('alTake',{i:0});press('alPut',{i:0});o.photo=[60-s1,s1-t.st.stress];
  /* debts from school are paid month by month */
  t.f.tuition=1;t.hm??={};t.hm.own=null;const c1=S.cash;VerdictHomeDebt.month?.(t.m);o.own=[c1-S.cash,t.hm.own?.[0]?.[1]];
  return o});
 assert.equal(r.usd,true,'no dollars in rehabilitation');assert.deepEqual(r.firm,[0,true],'the firm borrows, not me');assert.equal(r.left,'법원을 그만둔 후배');assert.ok(r.photo[0]>0&&r.photo[1]===0,'photo '+r.photo);assert.deepEqual(r.own,[9,107]);await p.close()})(),
/* how one was as a student is seen in the work, in the money and at the door (v16.11) */
(async()=>{const p=await open('judge'),r=await p.evaluate(async()=>{S.run=VerdictRun.fresh();S.run.n=9;const t=VerdictMonth.turn();VerdictDestiny.state();t.d.q=[];S.powers={};S.cash=90000;VerdictMarket.port.W();await VerdictCurated.loadAll();const o={},pool=CasePackEngine.pool(S).slice(0,46),cs=[];for(const it of pool){try{const c=createGeneratedCase(it);cs.push(c?.id?c:CASES.at(-1))}catch{}}
  for(const k of [null,...VerdictYouth.KEYS]){t.yo=k?{c:{},k:[k,k==='desk'?'eye':'desk']}:null;const n=o[k||'none']={odd:0,sense:0,worth:0,party:0,len:0};for(const c of cs){await VerdictQuick.go(c);ui.modal=null;const T4=S.cases[c.id]?.trial4;if(!T4)continue;T4.quick??={n:0};const L=VerdictQuick.options(c,T4);n.odd+=L.some(x=>x.odd);n.sense+=L.some(x=>x.sense);n.worth+=L.some(x=>x.worth);const sd=T4.seed;for(const q of VerdictTrialPlay.quick.partyOf(c,T4)?.q||[])for(let j=0;j<6;j++){T4.seed='yo'+j;T4.qLeft=9;T4.party.asked=[];VerdictTrialPlay.quick.askParty(c,T4,q.id);n.party+=!!T4.heard.pop()?.silent}T4.seed=sd}
   n.look=['paper','boss','use'].map(w=>VerdictYouth.looks(w));n.suit=['hit','show','deal'].map(w=>VerdictYouth.suits(w))}
  return o});
 const z=r.none;assert.deepEqual([z.odd,z.sense,z.worth],[0,0,0]);assert.ok(r.eye.odd>0,'eye '+JSON.stringify(r.eye));assert.ok(r.people.sense>=3,'people '+JSON.stringify(r.people));assert.ok(r.street.worth>5,'street '+JSON.stringify(r.street));assert.ok(z.party>8&&r.front.party<z.party*.6,'front '+z.party+' '+r.front.party);assert.deepEqual(r.desk.look,[10,0,0]);assert.deepEqual(r.people.suit,[0,2,4]);await p.close()})()]);
 assert.deepEqual(errs,[]);console.log('PASS: what the screens promise is what happens')}finally{await b.close();srv.close()}
