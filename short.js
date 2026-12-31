/* v16.1 short cases, v16.2 part of the one docket (planner: "빠른재판이 뭐야? 너무 혼선만 … 재판 자체를 간소화하던지").
 * A row of shorts/*.js is read two ways:
 *  toCur    for the desks of a prosecutor or a lawyer (work_play.js): a hook, two voices, four things on the table
 *  toTrial  for the judge: the same shape the written cases have, so the one courtroom (trial_play.js, quick_trial.js) runs it with
 *           real people, a sentence, a record, and lives that come back. There is no second kind of trial.
 * Rows: [id, c|v, category, title, hook, A's side, the other side, clues, [did, didnt, reason], opts, law]. The text is in case-data/short.json (fetched once);
 * short_index.js holds only what the docket needs from the first minute. Both are written by tests/build-short.cjs. */
(root=>{'use strict';
const strip=x=>/^“[^“”]*”$/.test(x)?x.slice(1,-1):x,three=(a,f=x=>x)=>({did:f(a[1]),didnt:f(a[2]),reason:f(a[3])}),h=s=>{let n=7;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n};
const who=(kind,o)=>{const sex={};if(o.a)sex.A=o.a;if(o.ab)sex.AB=o.ab;if(o.sx==='s'){sex.A='남';sex.B='여'}else if(o.sx==='o')sex.AB='diff';return sex};
const ages=o=>({A:{age:o.g||[27,54]},B:{age:o.h||(o.sx==='s'?[23,38]:[27,58])}});
function toCur(r){const [id,kind,category,title,hook,a,b,clues,w,o={}]=r,crim=kind==='c';
 const evidence=[],witnesses=[];for(const c of clues){if(c[0][0]==='@'){const e=c.length===3;witnesses.push({role:c[0].slice(1),q:[{q:'',a:e?strip(c[1]):three(c,strip),side:e?c[2]:undefined}],stake:''})}else evidence.push(c.length===3?{title:c[0],excerpt:c[1],side:c[2],flaw:'weak'}:{title:c[0],excerpt:three(c)})}
 return {id,short:true,title,category,since:o.y||0,profile:ages(o),logline:hook,summary:hook,sex:who(kind,o),...(crim?{charge:{...(r[10]?lawOf('c',r[10]).charge:{}),crime:r[10]?.[0]||title,name:title}}:{claim:{what:title}}),claims:[a,b],evidence,witnesses,truth:{did:w[0],didnt:w[1],reason:w[2]},partial:crim?!!o.part:true,reasonAcquits:crim&&!o.part}}
/* what the index alone can say: enough for the docket, the news and the sentence table */
const lawOf=(kind,law)=>kind==='c'?{charge:{name:law[0],law:law[1],min:law[2],max:law[3],life:!!law[4],fine:law[5]||0,...(law[6]?{due:law[6]}:{})}}:{claim:{what:law[0],amount:law[1],fair:[law[2],law[3]],...(law[4]?{deed:law[4]}:{})}};
/* offences whose victim is nobody who could stand at the door later: an animal, a paper, an office, a child */
/* kid: the one who was hurt is a child. Nobody of eight stands in this game with a grown-up's face: the one in the papers is who brings them up */
const nobody=(kind,law,o)=>kind==='c'&&!!o?.kid||kind==='c'&&/동물|위조|비밀|약사법|의료법|업무방해|배임수재|개인정보|아동복지/.test(law[0]);
const stub=([id,kind,category,title,hook,law,o])=>({id,short:true,logline:hook,summary:hook,since:o.y||0,sex:who(kind,o),profile:ages(o),...lawOf(kind,law),...(kind==='c'?o.part?{partial:true}:{reasonAcquits:true}:{}),...(nobody(kind,law,o)?{victimless:true}:{})});
const KEY=[[/횡령|배임/,'embezzle'],[/뇌물|비밀누설/,'bribe'],[/개인정보/,'privacy'],[/강간|추행|촬영|허위영상|간음|성매매/,'sexual'],[/스토킹/,'stalking'],[/살인미수/,'assault'],[/살인/,'murder'],[/과실|교통|동물/,'accident'],[/상해|폭행|감금|아동/,'assault'],[/방화/,'fire'],[/업무방해/,'defamation'],[/./,'fraud']];
const type=([id,kind,category,title,hook,law])=>{const crim=kind==='c',big=crim&&(law[4]||law[3]>=10);return {id,category,baseKey:crim?KEY.find(([re])=>re.test(law[0]))[1]:'contract',kind:crim?'criminal':'civil',tag:crim?law[0].replace(/^성폭력처벌법위반\((.+)\)$/,'$1'):'민사',icon:'⚖️',importance:big?law[4]?5:4:3,
 legal:crim?`${law[0]} (${law[1]})`:`민사 청구 (${law[0]})`,title,premise:hook,trigger:hook,motive:'법정에서 가려야 할 사정',relationship:'당사자',incident:{cause:hook,action:title,aftermath:'재판이 열렸다'},
 evidence:['첫 자료','다음 자료','증언'].map(t=>({title:t,proves:'법정에서 확인할 자료',limitation:'다른 기록과 함께 봐야 합니다'})),questions:['그날 무엇을 보았는지 묻는다','무엇이 갈리는지 본다','기록끼리 맞는지 본다'],causalTags:[category,crim?law[0]:'민사','짧은 기록']}};
const ASK=['그날 직접 본 것만 말해 주세요.','가장 또렷하게 기억나는 게 뭡니까?','그때 무슨 일이 있었습니까?','이상하다고 느낀 게 있었습니까?'];
function toTrial(r){const [id,kind,category,title,hook,a,b,clues,w,o={},law]=r,crim=kind==='c',per=(f)=>({did:f('did'),didnt:f('didnt'),reason:f('reason')});
 const docs=clues.filter(c=>c[0][0]!=='@'),said=clues.filter(c=>c[0][0]==='@'),two=docs.length>2&&h(id)%2;   // the clue that only seems to tell is not always the first on the table
 const ord=two?[docs[1],docs[0],...docs.slice(2)]:docs,first=ord.slice(0,2),rest=ord.slice(2);
 const paper=(c,i,by)=>({title:c[0],kind:'자료',by:c.length===3?c[2]==='p'?crim?'검찰':'원고 측':crim?'변호인':'피고 측':'법원 기록',when:'',excerpt:c.length===3?c[1]:three(c),says:c.length===3?c[1]:three(c),shows:'법정에 나온 자료',caveat:c.length===3?'이것만으로는 아무것도 정해지지 않는다':'다른 기록과 맞춰 봐야 한다',how:'',flaw:'none',issue:i%2?'i2':'i1',...(c.length===3?{side:c[2],only:true}:{side:per(t=>t==='did'?'p':t==='didnt'?'d':'n')}),check:'다른 말과 맞는지 보세요.'});
 const cur={id,short:true,logline:hook,summary:hook,since:o.y||0,people:{A:'',B:''},claims:[a,b],acts:[{title:'발단',text:hook}],evidence:first.map((c,i)=>paper(c,i)),
  witnesses:said.map((c,i)=>({role:c[0].slice(1),story:'',stake:'',says:'제가 아는 것만 말씀드리겠습니다.',q:[{id:'q1',q:ASK[h(id+i)%ASK.length],issue:'i1',own:true,a:c.length===3?strip(c[1]):three(c,strip),...(c.length===3?{side:c[2]}:{})}]})),
  issues:crim?[{id:'i1',title:'그 일이 실제로 있었나',open:'아직 정해지지 않았습니다.'},{id:'i2',title:'어디까지가 이 사람 책임인가',open:'같은 일이라도 사정이 다를 수 있습니다.'}]:[{id:'i1',title:'청구한 일이 있었나',open:'아직 정해지지 않았습니다.'},{id:'i2',title:'얼마나 물어야 하나',open:'책임의 크기가 다툼입니다.'}],
  followUps:rest.map((c,i)=>({id:'s'+(i+1),issue:'i1',type:'records',to:i%2?'d':'p',day:1,ask:`「${c[0]}」 자료를 내 주세요.`,evidence:paper(c,i),rebut:'이 자료는 사건의 한쪽만 보여 줍니다.'})),
  truth:{did:w[0],didnt:w[1],reason:w[2]},profile:ages(o),sex:who(kind,o),facts:{timeline:[],facts:[]},alleged:w[0],closing:`${a} ${crim?'엄히 처벌해 주십시오.':'청구를 받아들여 주십시오.'}`,...lawOf(kind,law)};
 if(nobody(kind,law,o))cur.victimless=true;
 if(crim){if(o.part)cur.partial=true;else cur.reasonAcquits=true;const c=cur.charge;cur.demand=c.fine&&c.max<=3&&!c.min?{fine:Math.max(100,Math.round(c.fine*.3/50)*50)}:Math.max(1,Math.round((c.min+Math.min(c.max,c.min*2+3))/2*2)/2)}
 return cur}
const api={toCur,toTrial,stub,type,strip,ASK};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
let all=null,rows=null,wait=null;
/* a call that fails is made again next time; the long cases are still there meanwhile */
const load=()=>all?Promise.resolve(all):wait??=fetch('./case-data/short.json').then(r=>{if(!r.ok)throw new Error('short '+r.status);return r.json()}).then(L=>{rows=Object.fromEntries(L.map(r=>[r[0],r]));return all=Object.fromEntries(L.map(r=>[r[0],toCur(r)]))}).catch(e=>{wait=null;throw e});
const INDEX=root.VERDICT_SHORT_INDEX||[],V=root.VerdictCurated;
if(V&&V.loaders)for(const r of INDEX)if(!V.cases[r[0]]){V.cases[r[0]]=stub(r);V.loaders[r[0]]=()=>load().then(()=>toTrial(rows[r[0]]));V.ids.push(r[0])}
/* on the docket with the others. The list is not copied into the save: it is the same for everybody */
const P={format:'the-verdict-casepack/v1',packId:'short-cases-v1',version:'1',title:'짧은 기록',archetypes:INDEX.map(type)},hooks=root.VerdictSheets?.hooks;if(hooks)for(const r of INDEX)hooks[r[0]]??=r[4];
if(typeof CasePackEngine!=='undefined'&&INDEX.length){const prev=CasePackEngine.pool;CasePackEngine.pool=save=>[...prev(save),...P.archetypes.map(a=>({pack:P,a}))]}
if(typeof setTimeout==='function'&&typeof document!=='undefined')setTimeout(()=>load().catch(()=>{}),2500);   // fetched quietly while the first page is being read
root.VerdictShort={...api,load,get:id=>all?.[id]||null,ids:()=>all?Object.keys(all):[],has:id=>!!all?.[id],is:id=>!!V?.cases[id]?.short};
})(typeof window!=='undefined'?window:globalThis);
