/* case-from-topic.cjs without the network: a finished case plays the model's part. Run: node tests/case-from-topic.test.cjs */
'use strict';
const fs=require('fs'),os=require('os'),path=require('path'),assert=require('node:assert/strict');
const T=require('./case-from-topic.cjs'),ROOT=path.join(__dirname,'..');
const read=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'world-sheets',f),'utf8'));
const full=id=>({sheet:read(`cases/${id}.json`),hook:read('hooks.json')[id],story:read('story.json')[id]});
const say=o=>({ok:true,status:200,json:async()=>({status:'completed',output_text:JSON.stringify(o),usage:{input_tokens:10,output_tokens:5}})});
(async()=>{
 // topics
 assert.equal(T.topicProblem('층간소음 때문에 벌어진 몸싸움'),'');
 for(const t of ['고등학생 성추행 사건','16세 아이돌 연습생 불법촬영','짧다'])assert.notEqual(T.topicProblem(t),'',t);
 const md='# 주제\n- [ ] 첫째 주제\n- [x] 끝난 주제 → topic-1\n- [ ] 둘째 주제\n';
 assert.deepEqual(T.openTopics(md).map(x=>x.topic),['첫째 주제','둘째 주제']);
 assert.match(T.mark(md,1,'!','— 이유\n두 줄'),/^- \[!\] 첫째 주제 — 이유 두 줄$/m);
 // repairs touch only sheet / hook / story and never the prototype
 {const r=T.applyFix({sheet:{a:[1,2]},hook:'x',story:{}},[{path:'sheet.a.0',value:9},{path:'__proto__.x',value:1},{path:'sheet.constructor.y',value:1},{path:'other.z',value:1},{path:'sheet.b.c',value:'new'}]);
  assert.deepEqual(r.c,{sheet:{a:[9,2],b:{c:'new'}},hook:'x',story:{}});assert.equal(r.n,2);assert.equal({}.x,undefined)}
 // the finished cases pass the same check (so the bar is real, not invented)
 const good=full('adv-cr-030');assert.deepEqual(T.check(good),[]);
 {const bad=JSON.parse(JSON.stringify(good));bad.sheet.people[0].age=0;const rid=bad.sheet.records[0].id;delete bad.sheet.worlds.did.records[rid];bad.hook='짧음';const e=T.check(bad).join('\n');assert.ok(e.includes(rid));assert.match(e,/hook/)}
 {const s=full('adv-cr-048');s.sheet.people.find(p=>p.key==='B').age=17;assert.match(T.check(s).join('\n'),/만 19세 이상/)}
 // the whole path in a copy of the repository: broken draft → fix → audit finds one → fixed → admitted
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'verdict-topic-root-'));
 try{
  for(const d of ['tests','server','world-sheets','case-data','curated'])if(fs.existsSync(path.join(ROOT,d)))fs.cpSync(path.join(ROOT,d),path.join(root,d),{recursive:true,filter:f=>!/node_modules/.test(f)});
  for(const f of ['curated_cases.js','match_engine.js','world_sheets.js','world_sheets_index.js'])fs.copyFileSync(path.join(ROOT,f),path.join(root,f));
  const file=path.join(root,'world-sheets','topics.md');fs.writeFileSync(file,'- [ ] 별점 하나로 시작된 돈 요구\n- [ ] 여고생 몰카 사건\n');
  const draft=JSON.parse(JSON.stringify(good));draft.sheet.id='wrong';draft.sheet.status='ready';draft.hook='너무 짧다';
  const answers=[draft,{fix:[{path:'hook',value:good.hook}]},{problems:[{why:'요금이 다름'}],fix:[{path:'sheet.common.facts.0',value:'그날 가게 문은 열려 있었다고 양쪽 모두 말한다.'}]},{problems:[]}],asked=[];
  const fetcher=async(u,o)=>{asked.push(JSON.parse(o.body));return say(answers.shift())};
  const r=await T.run({file,apiKey:'k',fetcher,root,play:async()=>'',log:()=>{}});
  assert.equal(r.made.length,1,JSON.stringify(r));assert.equal(r.failed.length,1);assert.equal(asked.length,4,'the refused topic costs nothing');
  assert.match(asked[1].input,/hook/);const id=r.made[0].id,sheet=JSON.parse(fs.readFileSync(path.join(root,'world-sheets/cases',id+'.json'),'utf8'));
  assert.equal(sheet.id,id);assert.equal(sheet.status,'review');assert.match(sheet.common.facts[0],/양쪽 모두/);
  assert.ok(fs.existsSync(path.join(root,'case-data','sheet-'+id+'.json')),'the game can fetch it');assert.match(fs.readFileSync(path.join(root,'world_sheets_index.js'),'utf8'),new RegExp(id));
  const after=fs.readFileSync(file,'utf8');assert.match(after,/- \[x\] 별점 하나로.* → topic-/);assert.match(after,/- \[!\] 여고생.*미성년자/);
  // no key / no credit: stop, and leave the topic open for the next run
  fs.writeFileSync(file,'- [ ] 주차장에서 긁힌 차 이야기\n');
  await T.run({file,apiKey:'k',root,log:()=>{},fetcher:async()=>({ok:false,status:401,json:async()=>({error:{message:'bad key'}})})});
  assert.equal(fs.readFileSync(file,'utf8'),'- [ ] 주차장에서 긁힌 차 이야기\n');
 }finally{fs.rmSync(root,{recursive:true,force:true})}
 console.log('PASS case from topic · refuse, write, repair, audit, admit, report');
})().catch(e=>{console.error(e);process.exit(1)});
