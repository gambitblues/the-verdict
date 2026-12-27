/* 2026-11-08 colleague court (the light shared world) — against a fake Supabase (no network needed).
 * Run: node tests/colleague-court.mjs
 *  1. No login: a witness who was separately indicted gets a court-news article only after my verdict, a few game
 *     weeks later, with the result written for this case's hidden world. Before the verdict: nothing.
 *  2. Two signed-in players: each appears to the other only as a colleague judge (people map + card), and a verdict arrives as
 *     court news (title without the other world's names, no comments thread).
 *  3. Nothing else is shared (planner, 2026-12-28): a case on one bench may also come to the other, no case is handed over, no appeal
 *     or witness's trial changes hands, and a career once tied as a couple is untied, so that love and marriage go on.
 *  4. No hidden truth, record or save data is sent to the server.
 */
import {deep} from './lib/deep.mjs';
import { chromium } from 'playwright';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const base=process.cwd();
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer(async(q,r)=>{const f=path.resolve(base,'.'+decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(base)){r.writeHead(403);return r.end()}
 if(f.endsWith('/config.js')){r.writeHead(200,{'content-type':'text/javascript'});return r.end("window.VERDICT_CONFIG={supabaseUrl:'https://sb.test',supabaseAnonKey:'anon',apiBase:'',ai:false};")}
 try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});
await new Promise(o=>server.listen(0,'127.0.0.1',o));
const url='http://127.0.0.1:'+server.address().port+'/';

/* fake Supabase with 037 semantics */
const USERS={'a@x.kr':{id:'00000000-0000-0000-0000-00000000000a',pw:'pw-a'},'b@x.kr':{id:'00000000-0000-0000-0000-00000000000b',pw:'pw-b'}};
const judgesT=new Map(),casesT=[],sent=[],cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
const who=req=>{const t=(req.headers()['authorization']||'').replace('Bearer ','');return Object.values(USERS).find(u=>'tok-'+u.id===t)};
async function routes(ctx){
 await ctx.route('https://sb.test/**',async route=>{const req=route.request(),u=new URL(req.url()),j=(d,s=200)=>route.fulfill({status:s,headers:{...cors,'content-type':'application/json'},body:JSON.stringify(d)});
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
  if(u.pathname==='/auth/v1/token'){const b=JSON.parse(req.postData()||'{}');
   if(u.searchParams.get('grant_type')==='password'){const x=USERS[b.email];if(!x||x.pw!==b.password)return j({error_description:'Invalid login credentials'},400);return j({access_token:'tok-'+x.id,refresh_token:'ref-'+x.id,expires_in:3600,user:{id:x.id,email:b.email}})}
   const id=String(b.refresh_token).replace('ref-','');return j({access_token:'tok-'+id,refresh_token:'ref-'+id,expires_in:3600,user:{id,email:Object.keys(USERS).find(k=>USERS[k].id===id)}})}
  const me=who(req);if(!me)return j({message:'JWT'},401);const uid=me.id;
  const body=JSON.parse(req.postData()||'{}');if(u.pathname.startsWith('/rest/v1/rpc/court')||u.pathname.startsWith('/rest/v1/court'))sent.push({path:u.pathname,body});
  if(u.pathname==='/rest/v1/rpc/claim_player')return j(true);
  if(u.pathname==='/rest/v1/saves')return j([]);
  if(u.pathname==='/rest/v1/rpc/save_put')return j([{ok:true,conflict:false,rev:1,updated_at:new Date().toISOString(),device:'d'}]);
  if(u.pathname==='/rest/v1/rpc/court_judge_put'){judgesT.set(uid,{user_id:uid,judge_name:body.p_name,bench:body.p_bench,gender:body.p_gender});return j(true)}
  if(u.pathname==='/rest/v1/rpc/court_case_sync'){const refused=[];
   for(let i=casesT.length-1;i>=0;i--)if(casesT[i].judge_id===uid&&casesT[i].state==='open'&&!body.p_open.includes(casesT[i].case_key))casesT.splice(i,1);
   for(const k of body.p_open){if(casesT.some(r=>r.case_key===k&&r.state==='open'&&r.judge_id!==uid)){refused.push(k);continue}
    const mine=casesT.find(r=>r.case_key===k&&r.judge_id===uid);if(mine)Object.assign(mine,{state:'open',judged_at:null,summary:null});else casesT.push({case_key:k,judge_id:uid,state:'open',judged_at:null,summary:null})}
   return j(refused)}
  if(u.pathname==='/rest/v1/rpc/court_case_judge'){const mine=casesT.find(r=>r.case_key===body.p_key&&r.judge_id===uid),at=new Date().toISOString();
   if(mine)Object.assign(mine,{state:'judged',judged_at:at,summary:body.p_summary});else casesT.push({case_key:body.p_key,judge_id:uid,state:'judged',judged_at:at,summary:body.p_summary});return j(true)}
  if(u.pathname==='/rest/v1/court_cases'){const not=u.searchParams.get('judge_id')?.replace('neq.','');return j(casesT.filter(r=>r.judge_id!==not))}
  if(u.pathname==='/rest/v1/court_judges')return j([...judgesT.values()]);
  return j({},404)});
}
const W=Number(process.env.VIEW_W||390);   // VIEW_W=412 / 884 for the other screen checks
const browser=deep(await chromium.launch({headless:true}));
const loaded=(p,name)=>p.waitForFunction(n=>typeof S!=='undefined'&&(n==null||S.name===n),name??null,{timeout:30000});
async function career(p,name){await p.locator('#profile-continue').click();await p.locator('#playerName').fill(name);await p.locator('[data-action="start"]').last().click();
 await p.waitForFunction(n=>typeof S!=='undefined'&&S.name===n&&S.legalWorld?.firstFour===true,name,{timeout:30000});await p.evaluate(()=>VerdictCurated.loadAll())}
/* take a case into my bench by its case id (as accepting an offer does) */
const take=(p,key)=>p.evaluate(k=>{for(const x of CASES)if(x.contentPack?.archetypeId===k&&!S.cases[x.id]?.verdict)S.cases[x.id].referred=true;   // the first four may hold it already
 const cand=CasePackEngine.pool(S).find(x=>x.a.id===k);if(!cand)return null;
 const c=createGeneratedCase(cand);S.cases[c.id]??={phase:0,actions:[],clues:[],flags:[],verdict:null};c.week=Math.min(c.week,S.week);
 VerdictTrialPlay.ensure(c,S.cases[c.id]);return c.id},key);
/* deliver a verdict without the 5-step window (the verdict path itself is covered by verdict-v82/v83) */
const decide=(p,id,label,dir='convict',appeal)=>p.evaluate(([id,label,dir,appeal])=>{const st=S.cases[id],t=st.trial4;t.daysDone=t.daysDone||3;
 t.final={label,dir,sentence:dir==='convict'?'징역 2년':'',at:Date.now()};st.verdict='v';st.closedWeek=S.week;
 if(appeal!==undefined)st.appeal=appeal?{by:appeal,week:S.week,at:Date.now(),status:'filed'}:false},[id,label,dir,appeal]);   // appeal: force the seed's decision in a test
try{
 /* 1. separately indicted witness, no login */
 const solo=await (await browser.newContext({viewport:{width:W,height:844}})).newPage();const errs=[];solo.on('pageerror',e=>errs.push(e.message));
 await solo.goto(url,{waitUntil:'networkidle'});await career(solo,'혼자 판사');
 const id=await take(solo,'adv-cr-020');assert.ok(id,'the drunk-driving case with the witness indicted for harbouring is in the pool');
 const before=await solo.evaluate(id=>{S.week+=20;VerdictColleagues.separateTick();S.week-=20;return (S.colleagues?.news||[]).length},id);
 assert.equal(before,0,'nothing about the witness before my verdict, however much time passes');
 await decide(solo,id,'유죄');
 const r=await solo.evaluate(id=>{VerdictColleagues.separateTick();const early=(S.colleagues.news||[]).length;S.week+=9;VerdictColleagues.separateTick();
  const t=S.cases[id].trial4,w=NPC[t.witnesses[0].id];return {early,news:S.colleagues.news,name:w.name,truth:t.truth,feed:VerdictMedia.newsFeed(60)}},id);
 assert.equal(r.early,0,'a few game weeks after the verdict, not at once');
 assert.equal(r.news.length,1);const art=r.news[0];
 assert.match(art.title,new RegExp(r.name));assert.match(art.body,/범인도피/);
 assert.match(art.body,{did:/벌금 300만 원/,didnt:/무죄/,reason:/벌금 400만 원/}[r.truth],'the result follows this case\'s own world');
 assert.ok(!/\{|undefined/.test(art.title+art.body),'all names filled: '+art.body);
 assert.ok(r.feed.includes('따로 받던 재판 결론'),'shown with the other articles');
 await solo.evaluate(()=>{ui.tab='tablet';ui.tabletTab='news';render()});
 await solo.screenshot({path:'qa-visuals/colleague-witness-news-'+W+'.png'});
 // a criminal verdict that is appealed, with no colleague: an NPC appellate bench a few game weeks later
 const ap=await take(solo,'adv-cr-016');await decide(solo,ap,'유죄','convict','d');
 const apr=await solo.evaluate(id=>{VerdictColleagues.appealTick();const early=(S.colleagues.news||[]).some(x=>x.index==='apr'+0||/항소심 —/.test(x.title));S.week+=13;VerdictColleagues.appealTick();
  return {early,news:(S.colleagues.news||[]).filter(x=>/항소심 —/.test(x.title)).map(x=>x.title+' | '+x.body),st:S.cases[id].appeal}},ap);
 assert.equal(apr.early,false,'not at once');assert.equal(apr.news.length,1);assert.match(apr.news[0],/항소심 재판부\(.+ 판사\)|항소심 재판부는/);assert.equal(apr.st.status,'decided');
 // verdicts are decided once; with no forced value the seed decides and the result is kept
 const freeId=await take(solo,'adv-cr-001');await decide(solo,freeId,'무죄','acquit');
 const once=await solo.evaluate(id=>{VerdictColleagues.decideAppeals();const a=JSON.stringify(S.cases[id].appeal);VerdictColleagues.decideAppeals();return [a,JSON.stringify(S.cases[id].appeal)]},freeId);
 assert.equal(once[0],once[1]);assert.ok(once[0]==='false'||/"by":"p"/.test(once[0]),'an acquittal can only be appealed by the prosecution: '+once[0]);
 assert.deepEqual(errs,[]);await solo.context().close();
 console.log('  ✓ appeals without a colleague: an NPC appellate bench decides a few game weeks later; decided once');
 console.log('  ✓ separately indicted witness: news only after my verdict, weeks later, result from the case\'s world');

 /* 2–3. two players */
 const ctxA=await browser.newContext({viewport:{width:W,height:844}});await routes(ctxA);const a=await ctxA.newPage();
 const ctxB=await browser.newContext({viewport:{width:W,height:844}});await routes(ctxB);const b=await ctxB.newPage();
 const eA=[],eB=[];a.on('pageerror',e=>eA.push(e.message));b.on('pageerror',e=>eB.push(e.message));
 const login=async(p,email,pw)=>{await p.goto(url+'?auth=1',{waitUntil:'networkidle'});await p.locator('#verdict-login input[type=email]').fill(email);
  await p.locator('#verdict-login input[type=password]').fill(pw);await p.locator('#verdict-login button[type=submit]').click()};
 await login(a,'a@x.kr','pw-a');await career(a,'김가람');
 await a.evaluate(()=>VerdictColleagues.sync());   // A's first four reach the server (the game does this within seconds)
 await login(b,'b@x.kr','pw-b');await career(b,'이나래');
 /* a sheet case neither judge has yet (the first four are random) */
 const free=async()=>{const used=new Set([...(await a.evaluate(()=>CASES.map(c=>c.contentPack?.archetypeId))),...(await b.evaluate(()=>CASES.map(c=>c.contentPack?.archetypeId))),...casesT.map(r=>r.case_key)]);
  return b.evaluate(u=>Object.keys(VerdictSheets.cases).find(k=>/^adv-/.test(k)&&!u.includes(k)&&CasePackEngine.pool(S).some(x=>x.a.id===k)),[...used])};
 const K1=await free(),T1=await b.evaluate(k=>VerdictSheets.cases[k].card.title,K1);
 const caseA=await take(a,K1);await a.evaluate(()=>VerdictColleagues.sync());await b.evaluate(()=>VerdictColleagues.sync());
 assert.equal(casesT.filter(r=>r.state==='open').length,0,'no bench is held on the server');assert.ok(sent.filter(s=>s.path.endsWith('court_case_sync')).every(s=>s.body.p_open.length===0),'old holds are let go, nothing new is held');
 const seenB=await b.evaluate(k1=>({offered:VerdictDocket.freshPool().some(x=>x.a.id===k1),people:VerdictColleagues.people().map(p=>NPC[p.id].name+'|'+p.role)}),K1);
 assert.equal(seenB.offered,true,'the same case may come to both');
 assert.equal(seenB.people.length,1);assert.match(seenB.people[0],/^김가람\|판사/,'A is a colleague judge in B\'s world');
 await b.evaluate(()=>{ui.tab='people';render()});
 assert.match(await b.locator('main').innerText(),/김가람/,'shown with the court colleagues');
 await b.screenshot({path:'qa-visuals/colleague-people-'+W+'.png'});
 // A delivers the verdict → B reads it as court news
 await decide(a,caseA,'유죄');await a.evaluate(()=>VerdictColleagues.sync());
 const judged=casesT.find(r=>r.case_key===K1&&r.state==='judged');assert.ok(judged);
 assert.ok(['days','kind','label','sentence','title'].every(k=>k in judged.summary)&&Object.keys(judged.summary).every(k=>['days','kind','label','sentence','title'].includes(k)),JSON.stringify(Object.keys(judged.summary)));
 const names=await a.evaluate(id=>{const c=CASES.find(x=>x.id===id);return [...(c.who||[]),...S.cases[id].trial4.witnesses.map(w=>w.id)].map(i=>NPC[i]?.name).filter(n=>n&&n!=='김가람'&&n!=='이나래')},caseA);   // a made-up person may share a judge's own name, which is meant to be sent
 assert.ok(names.every(n=>!JSON.stringify(sent).includes(n)),'no names of A\'s world reach the server: '+names.filter(n=>JSON.stringify(sent).includes(n)).map(n=>n+' in …'+JSON.stringify(sent).slice(Math.max(0,JSON.stringify(sent).indexOf(n)-60),JSON.stringify(sent).indexOf(n)+20)).join(' | '));
 const clean=()=>assert.ok(!/truth|did|didnt|reason|world|seed|skill|links|appeal/.test(JSON.stringify(sent.map(s=>s.body))),'no hidden truth, no scores, nothing to hand over');clean();
 await b.evaluate(()=>VerdictColleagues.sync());
 const newsB=await b.evaluate(()=>VerdictMedia.articles().filter(x=>x.court&&/ 판사, '/.test(x.title)));   // (a first case that collided is handed over with its own line)
 assert.equal(newsB.length,1,JSON.stringify(newsB.map(x=>x.title)));assert.ok(newsB[0].title.includes(`김가람 판사, '${T1}' 사건 선고`),newsB[0].title);assert.match(newsB[0].body,/"유죄" \(징역 2년\)/);
 await b.evaluate(()=>{ui.tab='tablet';ui.tabletTab='news';render()});
 const card=b.locator('.wf-news-compact',{hasText:"김가람 판사, '"});
 assert.equal(await card.count(),1);assert.equal(await card.locator('[data-action="wfopen"]').count(),0,'no comment thread on court news');
 await b.screenshot({path:'qa-visuals/colleague-news-'+W+'.png'});
 console.log('  ✓ two players: colleague judge in the people map, verdicts read as court news, no case held or handed over');

 /* 3. an appealed verdict and a witness's own trial stay in my world */
 for(const [k,label] of [['adv-cr-020','유죄'],[await free(),'유죄']]){const x=await take(a,k);await decide(a,x,label,'convict','d')}
 await a.evaluate(()=>VerdictColleagues.sync());clean();
 const off=()=>b.evaluate(()=>{const o=S.realtimeInbox.offers;return o.filter(x=>x.linked).length});
 await b.evaluate(()=>{S.realtimeInbox.offers.push({slot:'appeal-old',status:'available',linked:true,options:[{title:'옛 항소심',archetypeId:'x',link:{judge:'a'}}],expires:Date.now()+9e6});return VerdictColleagues.sync()});
 assert.equal(await off(),0,'an offer from before v16.3 is taken off the table, none is added');
 await a.evaluate(()=>{S.week+=20;return VerdictColleagues.sync()});
 const mine=await a.evaluate(()=>VerdictMedia.articles().map(x=>x.title));assert.ok(mine.some(x=>/따로 받던 재판/.test(x)),'the witness is judged in my world');assert.ok(mine.some(x=>/항소심 —/.test(x)),'so is the appeal');
 console.log('  ✓ appeals and witnesses\' own trials are decided in my own world');

 /* a couple from an older save: a colleague again, no made-up children, and somebody to love */
 const un=await a.evaluate(()=>{const id=VerdictColleagues.people()[0].id,p=NPC[id];S.couple={spouse:'b',since:'2026-11-10',sex:'남',age:35,kids:1};S.selfGender='남';Object.assign(p,{spouseOfPlayer:true,coupleOwned:true,partnerId:'self',maritalStatus:'기혼',role:'배우자 · '+p.role,familyIds:['couple_child_0'],relationships:{couple_child_0:{kind:'child'}}});NPC.self.partnerId=id;NPC.couple_child_0={id:'couple_child_0',name:'김아이',role:'자녀',bornYear:2013};S.relations.couple_child_0=95;
  VerdictMonth.turn();VerdictDestiny.state();S.turn.pre=null;S.run??=VerdictRun.fresh();S.run.n=5;VerdictMonth.home();ui.modal=null;VerdictCircle.month();S.turn.d.q=[];return VerdictColleagues.sync().then(()=>({couple:S.couple,kid:!!NPC.couple_child_0,role:p.role,wed:p.maritalStatus,self:NPC.self.partnerId,fam:p.familyIds.length,age:typeof age()==='number',again:VerdictColleagues.untie(),tab:(()=>{const e=document.createElement('button');e.dataset.action='knOpen';document.body.append(e);e.click();e.remove();return document.querySelector('#modal-root').innerText})()}))});
 assert.equal(un.couple,undefined);assert.equal(un.kid,false);assert.doesNotMatch(un.role,/배우자/);assert.equal(un.wed,'미혼');assert.equal(un.self,null);assert.equal(un.fam,0);assert.equal(un.again,false,'once');assert.match(un.tab,/연인/,'love is open to everybody: '+un.tab.slice(0,120));
 console.log('  ✓ an old couple is untied once; love and marriage are open again');
 assert.deepEqual(eA,[]);assert.deepEqual(eB,[]);
 console.log('PASS: colleague court (separate-witness news, colleague judges, verdict news, nothing else shared)');
}finally{await browser.close();server.close()}
