/* v20 the first day of March 2004 on the real screens: from the name to the fridge by the buttons, a reload in the middle, every house's words,
 * the friend's word in May kept and broken, and the line beside a witness years later. Run: node tests/firstday.mjs [folder] */
import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
const root=process.cwd(),O=process.argv[2],T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));fs.readFile(f.endsWith('/')?f+'index.html':f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(f)||'.html']||'application/octet-stream'});r.end(d)})});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const b=await chromium.launch(),errs=[];
const open=async way=>{const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));await p.addInitScript(w=>localStorage.setItem('court_start',w),way);await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>!!S.name&&S.legalWorld?.firstFour===true);
 await p.evaluate(()=>{window.press=(a,d={})=>{const e=document.createElement('button');Object.assign(e.dataset,{action:a,...d});document.body.append(e);e.click();e.remove()};window.tap=i=>document.querySelectorAll('#modal-root [data-action="mtPick"]')[i].click();window.txt=()=>document.querySelector('#modal-root .modal')?.innerText||'';window.sick=t=>!t||/[{}‖]|undefined|NaN|null/.test(t)?t.slice(0,200)||'nothing':''});return p};
const shot=async(p,n)=>{if(O){await p.waitForTimeout(400);await p.screenshot({path:`${O}/fd-${n}.png`})}};

const M='#modal-root .modal',see=async(p,w)=>{const x=await p.evaluate(()=>[sick(txt()),[...document.querySelectorAll('#modal-root img')].some(i=>!i.complete||!i.naturalWidth),document.querySelector('#modal-root .modal').scrollWidth>document.querySelector('#modal-root .modal').clientWidth+1]);assert.equal(x[0],'',w+' text');assert.ok(!x[1],w+' picture');assert.ok(!x[2],w+' wide')};
const pick=(p,i)=>p.locator(`${M} [data-action="fdPick"]`).nth(i).click();
try{const p=await open('high');let n=0;
 /* the page of the house leads into the day, not onto the desk */
 assert.equal(await p.locator(`${M} [data-action="fdGo"]`).count(),1,'the first button after the house');await p.locator(`${M} [data-action="fdGo"]`).click();n++;
 let t=await p.locator(M).innerText();assert.match(t,/3월 2일 · 아침/);assert.match(t,/학교에선 이 얘기 좀/);await see(p,'dad');await shot(p,'1-dad');await pick(p,0);n++;
 t=await p.locator(M).innerText();assert.match(t,/얘기해도 돼\? 너희 아버지 얘기/);assert.match(t,/고개를 끄덕이고/,'what came of the last answer stands above');await see(p,'friend');await shot(p,'2-friend');
 /* a reload in the middle: the desk offers the day again, at the same scene */
 await p.evaluate(()=>{ui.modal=null;render()});assert.match(await p.locator('.mo-go .next').innerText(),/3월 2일/);await p.locator('.mo-go .next').click();assert.match(await p.locator(M).innerText(),/얘기해도 돼/);await pick(p,1);n++;
 t=await p.locator(M).innerText();assert.match(t,/아빠 차[\s\S]*안경점[\s\S]*아빠가 보기에 오른쪽[\s\S]*목격자의 차[\s\S]*마주 옴/,'the sketch is on the page before the question');assert.match(t,/그림과 맞지 않는 말은 무엇일까요/);await see(p,'court');await shot(p,'3-court');await pick(p,0);n++;
 t=await p.locator(M).innerText();assert.match(t,/왼쪽에 보여야 합니다/);assert.match(t,/쪽지 한 장/);await see(p,'note');await pick(p,0);n++;
 t=await p.locator(M).innerText();assert.match(t,/기록에 적겠습니다[\s\S]*벌금을 받았습니다/);assert.match(t,/그 간판 얘기, 네가 본 건 확실하니/);await see(p,'steps');await shot(p,'5-steps');await pick(p,0);n++;
 t=await p.locator(M).innerText();assert.match(t,/아무도 모른다며/,'the word given in the morning was kept, and is said so');await see(p,'home');await shot(p,'6-home');await pick(p,2);n++;
 assert.match(await p.locator(M).innerText(),/자리 맡아 둘게/);await p.locator(`${M} [data-action="hsGo"]`).click();n++;assert.ok(n<=9,'the whole day in '+n+' presses');
 console.log('AFTER',(await p.evaluate(()=>txt())).slice(0,160));assert.ok(!/3월 2일/.test(await p.locator('.mo-go .next').innerText()),'the day does not come twice');
 const lg=await p.evaluate(()=>S.turn.lg.map(l=>l.slice(1).join(' ')));for(const k of ['pick first:dad quiet','vow first:friend hush','pick first:sign sign','know first sign','pick first:note note','pick first:steps again','pick first:home text'])assert.ok(lg.includes(k),k+' in '+lg);
 assert.equal(await p.evaluate(()=>S.turn.f.hs4),1);
 /* May: the word kept, the word broken, and whoever spoke for themselves */
 const may=async(ask,want)=>p.evaluate(([ask,want])=>{const h=S.turn.pre.hs,F=VerdictFirstDay;let s=1;while(F.kept(s,ask)!==want)s++;h.seed=s;h.fd={i:5,a:['quiet',ask,'sign','note','again','text'],said:'',done:1,back:0};h.i=1;ui.modal=null;if(!F.due())throw Error('not due');F.back();return txt()},[ask,want]);
 for(const [ask,want,re] of [['hush',true,/모른다고 했답니다/],['hush',false,/내가 말했어. 미안/],['fix',true,/신호 사고야/],['fix',false,/벌금 얘기까지/],['self',true,/아무도 더 안 묻더라/]]){t=await may(ask,want);assert.match(t,re);await see(p,'may '+ask+want);if(ask==='hush'&&!want)await shot(p,'may-broken');
  await p.locator(`${M} [data-action="fdBack"]`).nth(0).click();await see(p,'may said');assert.equal(await p.evaluate(()=>S.turn.lg.at(-2).slice(1).join(' ')),'end first:friend '+(want?'kept':'broken'));await p.locator(`${M} [data-action="hsGo"]`).click();assert.equal(await p.evaluate(()=>VerdictFirstDay.due()),false)}
 /* every house says it in its own words, every way through */
 const bad=await p.evaluate(()=>{const bad=[],h=S.turn.pre.hs,F=VerdictFirstDay,B=VerdictBirth;let n=0;for(const id of B.IDS)for(let run=0;run<6;run++){S.turn.ho.id=id;h.i=0;h.seen=[];h.fd={i:0,a:[],said:''};ui.modal=null;F.open();let g=0;
   while(g++<9){const x=txt(),L=document.querySelectorAll('#modal-root [data-action="fdPick"]');if(sick(x))bad.push(id+' '+sick(x));const H=B.HOME[id];if(id!=='snack'&&/분식집|떡볶이/.test(x))bad.push(id+' our words '+x.slice(0,50));if(H[B.F?.car??7]!=='택시'&&/택시/.test(x))bad.push(id+' car');if(!L.length)break;L[(run+g)%L.length].click();n++}
   if(!h.fd.done)bad.push(id+' not done')}return {n,bad:bad.slice(0,6)}});assert.deepEqual(bad.bad,[]);assert.ok(bad.n>400);
 /* years later, beside a question to a witness, once */
 const echo=await p.evaluate(()=>{const a=VerdictFirstDay.echo();VerdictFirstDay.told();return [a,VerdictFirstDay.echo()]});assert.match(echo[0],/간판이 어느 쪽에 있었는지를 봤다/);assert.equal(echo[1],null);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errs,[]);console.log('PASS: the first day of March 2004 ·',n,'presses');
}catch(e){console.error(String(e.stack||e.message).slice(0,1100),errs.slice(0,3));process.exitCode=1}
await b.close();srv.close();
