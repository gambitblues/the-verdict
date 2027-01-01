/* v14.3 a whole career in the browser: eight verdicts, leaving the bench, the last look back, and the next judge.
 * Run: node tests/finale.mjs   (SHOT=dir W=390 H=844) */
import {chromium} from 'playwright';import http from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';
const base=process.cwd(),O=process.env.SHOT||'',mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer(async(q,r)=>{const f=path.join(base,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const b=await chromium.launch(),errs=[];
const career=async()=>{const p=await b.newPage({viewport:{width:+(process.env.W||390),height:+(process.env.H||844)},reducedMotion:'reduce'});p.setDefaultTimeout(9000);await p.addInitScript(()=>{try{localStorage.setItem('court_start','judge')}catch{}});p.on('pageerror',e=>errs.push(e.stack.slice(0,600)));
 await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);return p};
const text=p=>p.evaluate(()=>document.querySelector('#modal-root .modal')?.innerText||''),clean=x=>assert.ok(x&&!/[{}]|undefined|NaN|null/.test(x),x);
/* every case, part k of n, by the buttons on the screen */
/* n verdicts by the buttons, the last choice of verdict every time (so some are wrong) */
const live=(p,n,want)=>p.evaluate(async([n,want])=>{await VerdictCurated.loadAll();const q=s=>[...document.querySelectorAll('#modal-root '+s)];
 for(let i=0;i<n;i++){if(S.turn)S.turn.ap=99;for(const c of openCases())S.cases[c.id].referred=true;const c=createGeneratedCase(CasePackEngine.pool(S).filter(x=>x.a.kind==='criminal'&&/^adv-cr/.test(x.a.id)&&!CASES.some(v=>v.contentPack?.archetypeId===x.a.id))[0]);c.week=S.week;ui.modal=null;ui.tab='court';ui.caseId=c.id;await VerdictQuick.go(c);S.cases[c.id].trial4.truth=want[i%want.length];
  for(let k=0;k<40&&!S.cases[c.id].verdict;k++){if(q('.qk-verdicts .qk-opt')[0]?.disabled){q('[data-action="qkBelieve"]')[0].click();continue}const o=q('.qk-opt'),b=o.length?(o[0].dataset.action==='qkVerdict'?o[0]:o[o.length-1]):q(':is([data-action="qkJudge"],[data-action="rpOn"]).btn')[0];b.click()}}
 return {n:S.run.n,count:S.run.count}},[n,want]);
try{const p=await career();let i=0;const shot=async n=>{if(O){await p.waitForTimeout(450);await p.screenshot({path:`${O}/f-${String(i++).padStart(2,'0')}-${n}.png`})}},go=async s=>{await p.locator('#modal-root '+s).first().click();const x=await text(p);clean(x);assert.ok(await p.evaluate(()=>document.querySelectorAll('#modal-root .btn.primary').length<=1&&document.documentElement.scrollWidth<=innerWidth));return x};
 // not before eight verdicts
 await live(p,4,['did','didnt']);assert.equal(await p.evaluate(()=>VerdictFinale.leave()),'');const r=await live(p,4,['did','didnt','did','did']);assert.equal(r.n,8);assert.ok(r.count.F>=2,JSON.stringify(r));
 await p.evaluate(()=>{S.powers={ear:1,ask:1};S.half.k=VerdictSeason.at(VerdictCalendar.today())-1;const b=document.createElement('button');b.dataset.action='seasonOpen';document.body.append(b);b.click();b.remove()});assert.match(await text(p),/결산/);
 // leaving is asked twice and staying is the big button
 await p.evaluate(()=>document.querySelectorAll('.main details').forEach(d=>d.open=true));let x=await go('[data-action="retireAsk"]');assert.match(x,/다시 법정에 설 수 없어요/);await shot('ask');await p.locator('#modal-root .btn.primary').click();assert.equal(await p.evaluate(()=>S.ended),false);
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.action='retireAsk';document.body.append(b);b.click();b.remove()});x=await go('[data-action="retireGo"]');assert.equal(await p.evaluate(()=>S.ended),true);
 // one wrong verdict, and only one, can be put right
 assert.match(x,/한 사건만/);const wrong=await p.locator('.fi-pick button').count();assert.ok(wrong>=2);await shot('last');x=await go('.fi-pick button');assert.match(x,/누명을 벗었어요/);await shot('mended');
 assert.equal(await p.evaluate(()=>S.fates.filter(VerdictFinale.canMend).length),wrong-1);
 // a reload in the middle comes back to the same place
 await p.evaluate(()=>{ui.modal=null;save();VerdictStore.flush()});await p.reload({waitUntil:'networkidle'});if(await p.locator('#profile-continue').isVisible())await p.locator('#profile-continue').click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.name==='한결');await p.evaluate(()=>{ui.modal=null;changeTab('courtList')});
 assert.equal(await p.locator('[data-action="acceptDocket"]').count(),0,'a retired judge is offered no case');await shot('home');await p.locator('.fi-home [data-action="finaleOpen"]').click();x=await text(p);assert.match(x,/판결 8번/);await shot('farewell');
 x=await go('[data-action="oeLast"]');assert.match(x,/마지막 퇴근/);await shot('evening');await go('.qk-opt');await p.evaluate(()=>{ui.modal=null;VerdictFinale.open()});x=await go('[data-action="oeLast"]');assert.match(x,/지나온 길/,'the last evening is not asked twice');assert.match(x,/마지막 날/);await shot('road');x=await go('[data-action="finalePeople"]');assert.match(x,/누명을 벗었어요/);await shot('people');x=await go('[data-action="finaleName"]');assert.match(x,/자기 잘못을 바로잡은 판사/);await shot('name');
 await go('[data-action="finaleWord"]');await shot('word');const w=await p.locator('.qk-opt').first().innerText();x=await go('.qk-opt');assert.ok(x.includes(w.trim()));await shot('card');
 const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('[data-action="finaleSave"]').click()]);const png=await readFile(await dl.path());assert.equal(png.readUInt32BE(16),1080);if(O)await (await import('node:fs/promises')).writeFile(O+'/card.png',png);
 // the word cannot be said twice, and the judge is in the hall once
 await p.evaluate(()=>{ui.modal=null;VerdictFinale.open()});assert.equal(await p.evaluate(()=>VerdictFinale.hall().judges.length),1);
 // the next judge gets one power and finds the note; the hall stays
 await go('[data-action="heirAsk"]');await shot('heir');await go('[data-k="ear"]');await Promise.all([p.waitForNavigation({waitUntil:'networkidle'}),p.locator('[data-action="heirStart"]').click()]);
 if(await p.locator('#profile-continue').isVisible().catch(()=>false))await p.locator('#profile-continue').click();await p.locator('.fi-heir').waitFor();assert.match(await p.locator('.fi-heir').innerText(),/한결 판사[\s\S]*눈치/);await shot('next');
 await p.locator('#playerName').fill('다음');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>S.name==='다음'&&S.legalWorld?.firstFour===true);
 assert.deepEqual(await p.evaluate(()=>[S.powers,S.ended,S.run?.n||0,VerdictRun.power('ear'),VerdictFinale.hall().judges.length,VerdictFinale.hall().next??null]),[{ear:1},false,0,1,1,null]);
 // at 75 the same end comes by itself, even with nothing to mend
 await live(p,1,['did']);await p.evaluate(()=>{S.fates=S.fates.filter(f=>f.tone!=='bad');S.week=52*41;advanceWeek(true)});assert.equal(await p.evaluate(()=>S.ended),true);await p.evaluate(()=>{ui.modal=null;changeTab('courtList')});await p.locator('.fi-home [data-action="finaleOpen"]').click();clean(await text(p));assert.match(await text(p),/66세/);
 assert.deepEqual(errs,[]);console.log('PASS: leaving the bench — one last case put right, the look back, a name, a word, a card, and the next judge');
}catch(e){console.error(String(e.message).slice(0,1500),errs.slice(0,2));process.exitCode=1}finally{await b.close();srv.close()}
