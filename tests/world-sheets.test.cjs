/* World sheet check (world-sheets/cases/*.json). Run: node tests/world-sheets.test.cjs [file ...]
 * A sheet fixes what really happened in each of the three worlds; the courtroom engine reads it later.
 * Errors fail the run; warnings are printed. Checks:
 *  - required fields; ids unique; every reference (place, person, device, record) exists
 *  - source: a real-case sheet names court, case number, date, https url, retrieval date and is fictionalized
 *  - the three worlds each fill every record, what each witness saw, what the accused and complainant know
 *  - clock times run forward; the three worlds are told apart by at least one record for every pair
 *  - player-facing card text has no gender-assuming words unless the story fixes the sexes */
const fs=require('fs'),path=require('path');
const {briefErrors}=require('./brief-lib.cjs');
const DIR=path.join(__dirname,'../world-sheets/cases');
const files=process.argv.slice(2).length?process.argv.slice(2):fs.existsSync(DIR)?fs.readdirSync(DIR).filter(f=>f.endsWith('.json')).map(f=>path.join(DIR,f)):[];
const TRUTHS=['did','didnt','reason'],KINDS=['criminal','civil','decision'];
const CATS=['homicide','sexual','violence','financial','property','reputation','civil','family','professional','public'];
const GENDERED=/남자|여자|남성|여성|아빠|엄마|남편|아내|장남|장녀|누나|오빠|언니|사위|며느리/;
/* "HH:MM(:SS)" or with a date for events on other days: "MM-DD HH:MM" / "YYYY-MM-DD HH:MM". */
const sec=t=>{const m=/^(?:(?:(\d{4})-)?(\d\d)-(\d\d) )?(\d\d):(\d\d)(?::(\d\d))?$/.exec(String(t||''));if(!m)return null;const d=m[2]?Date.UTC(+(m[1]||2026),+m[2]-1,+m[3])/1000:0;return d+(+m[4])*3600+(+m[5])*60+(+(m[6]||0))};
let failed=0;const STOCK=new Map();
for(const file of files){
 const E=[],W=[],err=m=>E.push(m),warn=m=>W.push(m);let cerr=err;   // content-quality issues: errors once a sheet leaves draft
 let s;try{s=JSON.parse(fs.readFileSync(file,'utf8'))}catch(e){console.log(`✗ ${path.basename(file)}: JSON을 읽을 수 없음 — ${e.message}`);failed++;continue}
 const need=(o,keys,at)=>{for(const k of keys)if(o?.[k]===undefined||o?.[k]===null||o?.[k]==='')err(`${at}.${k} 없음`)};
 if(s.format!=='verdict-world-sheet/v1')err('format은 "verdict-world-sheet/v1"');
 if(s.id!==path.basename(file,'.json'))err(`id(${s.id})와 파일 이름이 다름`);
 if(!['draft','review','ready'].includes(s.status))err('status는 draft · review · ready 중 하나');
 // source
 if(!['original','real_case'].includes(s.source?.type))err('source.type은 original 또는 real_case');
 if(s.source?.type==='real_case'){need(s.source,['court','caseNumber','decidedAt','url','retrievedAt'],'source');
  if(s.source.url&&!/^https:\/\//.test(s.source.url))err('source.url은 https 주소');
  if(s.source.fictionalized!==true)err('source.fictionalized: true (실명·실제 장소를 바꿨다는 확인)');
  if(!Array.isArray(s.source.usedFacts)||!s.source.usedFacts.length)err('source.usedFacts: 판례에서 가져온 사실 목록');}
 // card
 const c=s.card||{};need(c,['kind','category','title','summary','accused','complainant'],'card');
 if(c.brief!==undefined)for(const m of briefErrors(c.brief))err('card.brief: '+m);   // optional: the 6W case brief shown first in the case tab
 if(c.kind&&!KINDS.includes(c.kind))err('card.kind는 criminal · civil · decision');
 if(c.category&&!CATS.includes(c.category))err('card.category는 '+CATS.join(' · '));
 if(c.kind==='criminal'){need(c.charge,['name','law','min','max'],'card.charge');if(c.charge&&!(c.charge.max>=c.charge.min))err('card.charge 형량 범위가 거꾸로')}
 if(c.kind==='civil'){need(c.claim,['amount','what'],'card.claim');if(!Array.isArray(c.claim?.fair)||c.claim.fair.length!==2||c.claim.fair[1]>c.claim.amount)err('card.claim.fair는 [최소, 최대]이고 최대 ≤ 청구액')}
 if(c.kind==='decision')need(c.decision,['what','yes','no'],'card.decision');
 /* v8.2 optional fields (prepared; the game reads charge.death/both now, the rest later) */
 if(c.charge&&c.charge.both!=null&&!['must','may'].includes(c.charge.both))err("card.charge.both는 'must' 또는 'may'");
 for(const r of c.claim?.remedies||[]){need(r,['id','kind','label','order'],'card.claim.remedies');if(r.fit)for(const t of ['did','didnt','reason'])if(typeof r.fit[t]!=='boolean')err(`remedies ${r.id}: fit.${t}는 true/false`)}
 for(const a of c.charge?.orders||[]){need(a,['id','kind','label'],'card.charge.orders');if(!a.notice&&a.ok!==false&&!a.order)err(`charge.orders ${a.id}: 판결문 문장(order)이 없음`);
  if(a.range&&!(a.range[0]<=a.range[1]))err(`charge.orders ${a.id}: range가 거꾸로`);if(a.ok===false&&!a.why)err(`charge.orders ${a.id}: 고를 수 없는 이유(why)가 없음`)}
 for(const q of s.questions||[]){need(q,['w','q','a'],'questions');if(!(s.people||[]).some(p=>p.key===q.w))err(`questions ${q.q}: 없는 증인 ${q.w}`);
  if(q.a&&typeof q.a==='object')for(const t of ['did','didnt','reason'])if(!q.a[t])err(`questions ${q.q}: 세 세계 답(${t})이 없음`);
  if(q.after&&!/^W\d+:/.test(q.after)&&!(s.records||[]).some(r=>r.id===q.after&&!r.first))err(`questions ${q.q}: after는 주문으로 받는 자료(r-…) 또는 W2:<id>`)}
 for(const o of s.orders||[]){need(o,['record','ask'],'orders');const r=(s.records||[]).find(x=>x.id===o.record);if(!r)err(`orders: 없는 자료 ${o.record}`);else if(r.first)err(`orders ${o.record}: 첫날 자료는 주문 대상이 아님`);
  if(o.result)for(const t of ['did','didnt','reason'])if(!['done','partial','declined','none'].includes(o.result[t]))err(`orders ${o.record}: result.${t}는 done/partial/declined/none`)}
 for(const k of ['A','B'])for(const x of ['yes','no','part'])if(s.after?.[k]?.[x]!=null&&typeof s.after[k][x]!=='string')err(`after.${k}.${x}는 문장`);
 // people, places, devices, records
 const P=new Map();for(const p of s.people||[]){need(p,['key','name','role','age'],'people');if(P.has(p.key))err('people 중복 key '+p.key);P.set(p.key,p)}
 // (2026-11-08 stage 3) a linked case: the separately indicted witness's own trial, only ever assigned to a colleague
 if(s.linked!==undefined){const L=s.linked,pf=path.join(path.dirname(file),String(L?.from||'')+'.json');
  if(!fs.existsSync(pf))err(`linked.from: 원래 사건 ${L?.from} 시트가 없음`);
  else{const par=JSON.parse(fs.readFileSync(pf,'utf8')),w=(par.people||[]).find(p=>p.key===L.witness);
   if(!w)err(`linked.witness: 원래 사건에 증인 ${L.witness} 없음`);else if(w.separate?.case!==s.id)err(`원래 사건 ${L.from}의 ${L.witness}.separate.case가 ${s.id}를 가리켜야 함`)}
  for(const t of ['did','didnt','reason'])if(!['did','didnt','reason'].includes(L?.worlds?.[t]))err(`linked.worlds.${t}: 원래 사건의 ${t} 세계가 이 사건의 어느 세계인지(did/didnt/reason)`)}
 for(const p of s.people||[])if(p.separate?.case&&!fs.existsSync(path.join(path.dirname(file),p.separate.case+'.json')))err(`people ${p.key}: separate.case ${p.separate.case} 시트가 없음`);
 // (2026-11-08) a separately indicted witness: their own trial's result per world, read as news after my verdict
 // v10.7: whom a witness leans to (shields when protecting) — a party key or null
 for(const p of s.people||[])if(p.leans!==undefined&&p.leans!==null&&!['A','B'].includes(p.leans))err(`people ${p.key}: leans는 "A"·"B"·null`);
 for(const p of s.people||[])if(p.separate!==undefined){const x=p.separate;
  if(!/^W\d+$/.test(p.key))err(`people ${p.key}: separate는 증인(W)에게만`);
  if(!x||typeof x.charge!=='string'||!x.charge.trim())err(`people ${p.key}: separate.charge 필요`);
  for(const w of ['did','didnt','reason']){const t=x?.worlds?.[w];
   if(typeof t!=='string'||t.length<20)err(`people ${p.key}: separate.worlds.${w} 문장 필요`);
   else{if(!/\{W[|}]/.test(t))err(`people ${p.key}: separate.worlds.${w}에 증인 이름 {W|은} 필요`);
    if(/\{W\d/.test(t))err(`people ${p.key}: separate 문장에서는 {W1} 대신 {W}를 쓴다`)}}}
 for(const k of [c.accused,c.complainant])if(k&&!P.has(k))err(`card가 가리키는 인물 ${k} 없음`);
 /* v13.5: in a civil case the game reads A as the plaintiff and B as the one sued (seven sheets had it the other way round) */
 if((c.kind==='civil'||c.kind==='decision')&&s.status!=='draft'){if(!/원고|신청인|청구인/.test(P.get('A')?.role||'')||/^피/.test(P.get('A')?.role||''))err('민사·결정 사건은 A가 원고(신청인), B가 피고: people A의 role 확인');if(c.accused!=='B'||c.complainant!=='A')err('민사·결정 사건은 card.accused "B", complainant "A"')}
 const witnesses=[...P.keys()].filter(k=>/^W\d+$/.test(k));if(!witnesses.length)err('증인(W1, W2 …)이 한 명 이상 필요');
 const PL=new Set((s.places||[]).map(x=>x.id)),D=new Map((s.devices||[]).map(x=>[x.id,x]));
 for(const d of s.devices||[]){need(d,['id','kind','covers'],'devices');if(typeof d.clockOffsetSec!=='number')err(`devices ${d.id}: clockOffsetSec(실제보다 빠르면 +초) 숫자`)}
 const R=new Map();for(const r of s.records||[]){need(r,['id','title','kind','by','how'],'records');if(R.has(r.id))err('records 중복 id '+r.id);R.set(r.id,r);
  if(r.device&&!D.has(r.device))err(`records ${r.id}: 기기 ${r.device} 없음`);
  if(typeof r.first!=='boolean')err(`records ${r.id}: first(처음부터 제출되는지) true/false`);
  if(r.first===false&&!r.unlock)err(`records ${r.id}: 처음엔 없는 자료는 unlock(어떻게 나오는지) 필요`)}
 if(R.size<3)err('records는 3개 이상');
 // common timeline
 if(!/^\d{4}-\d\d-\d\d$/.test(s.common?.date||''))err('common.date는 YYYY-MM-DD');
 const ordered=(list,at)=>{let last=-1,day=0,base=0;for(const e of list||[]){let t=sec(e.at);if(t!=null&&/^\d\d-|^\d{4}-/.test(e.at))base=Math.floor(t/86400)*86400;else if(t!=null)t+=base;   // a time without a date belongs to the last date givenif(t!=null&&t+day<last&&last-(t+day)>43200)day+=86400;if(t!=null)t+=day;if(t==null){err(`${at}: 시각 "${e.at}" 형식은 HH:MM, HH:MM:SS 또는 날짜를 붙인 MM-DD HH:MM`);continue}if(t<last)err(`${at}: ${e.at}가 앞 항목보다 이름`);last=t;
  if(e.place&&!PL.has(e.place))err(`${at} ${e.at}: 장소 ${e.place} 없음`);for(const w of e.who||[])if(!P.has(w))err(`${at} ${e.at}: 인물 ${w} 없음`)}};
 if(!(s.common?.timeline||[]).length)err('common.timeline 비어 있음');ordered(s.common?.timeline,'common.timeline');
 // worlds
 for(const t of TRUTHS){const w=s.worlds?.[t];if(!w){err(`worlds.${t} 없음`);continue}
  need(w,['label','legal','act','motive','cause'],'worlds.'+t);ordered(w.timeline,`worlds.${t}.timeline`);
  for(const id of R.keys())if(!w.records?.[id])err(`worlds.${t}.records에 ${id} 내용이 없음`);
  for(const id of Object.keys(w.records||{}))if(!R.has(id))err(`worlds.${t}.records: 정의되지 않은 자료 ${id}`);
  for(const k of witnesses)if(!w.saw?.[k])err(`worlds.${t}.saw: 증인 ${k}가 실제로 본 것`);
  if(c.kind==='criminal'){if(!w.sentencing)warn(`worlds.${t}.sentencing(양형 인자)이 없음`);else for(const f of ['means','degree','count','setting','harm','victim','planning','after'])if(!w.sentencing[f])err(`worlds.${t}.sentencing.${f} 없음`)}
  for(const k of [c.accused,c.complainant])if(k&&!w.knows?.[k])err(`worlds.${t}.knows: ${k}가 아는 것`);
  }
 cerr=s.status==='draft'?(m=>W.push('(초안) '+m)):err;
 // records hold original wording, not conclusions: no world's act/legal sentence copied in, no verdict words
 if(s.worlds){const acts=TRUTHS.flatMap(t=>[s.worlds[t]?.act,s.worlds[t]?.legal,s.worlds[t]?.motive]).filter(x=>typeof x==='string'&&x.length>=12);
  for(const t of TRUTHS)for(const [id,v] of Object.entries(s.worlds[t]?.records||{})){
   for(const a of acts)if(v.includes(a)||a.includes(v)&&v.length>=12)cerr(`worlds.${t}.records.${id}: 숨은 진실 문장이 자료에 그대로 들어감 — 자료는 원문만`);
   if(/뒷받침한다|뒷받침함|확정할 수 없|단정할 수 없|다투어진다|입증한다|증명한다|원본 세부 내용은|사실과 일치한다/.test(v))cerr(`worlds.${t}.records.${id}: 평가 문장("${(v.match(/뒷받침한다|뒷받침함|확정할 수 없|단정할 수 없|다투어진다|입증한다|증명한다|원본 세부 내용은|사실과 일치한다/)||[])[0]}") — 판단은 caveat·traps에, 자료엔 원문만`)}
  for(const t of TRUTHS){const w=s.worlds[t];if(w?.act&&w.act.length<40)cerr(`worlds.${t}.act가 너무 짧음 — 누가 언제 어디서 무엇을 어떻게`);if(w?.motive&&w.motive===w.act)cerr(`worlds.${t}.motive가 act와 같음`);
   for(const [k,v] of Object.entries(w?.saw||{}))if(/[가-힣](?<![가-힣]{0}[ㄹ])로서/.test(v)&&/[^aeiou](관리인|직원|기사|원장)로서/.test(v))cerr(`worlds.${t}.saw.${k}: 조사 확인 ("${v.match(/\S+로서/)[0]}")`)}}
 // the worlds must be told apart
 if(s.worlds)for(const [a,b] of [['did','didnt'],['did','reason'],['didnt','reason']]){
  const diff=[...R.keys()].filter(id=>s.worlds[a]?.records?.[id]!==s.worlds[b]?.records?.[id]);
  if(!diff.length)err(`${a}와 ${b}를 가르는 자료가 하나도 없음`);
  const firstOnly=diff.filter(id=>R.get(id).first);if(diff.length&&!firstOnly.length)warn(`${a}/${b}: 처음 제출 자료로는 갈리지 않음 (주문해야만 갈림)`);}
 if(s.worlds){const decisive=[...R.keys()].filter(id=>R.get(id).first&&new Set(TRUTHS.map(t=>s.worlds[t]?.records?.[id])).size===3);
  if(decisive.length)warn('처음 제출 자료 하나만으로 세 세계가 다 갈림: '+decisive.join(', ')+' — 너무 쉬울 수 있음');}
 for(const d of D.values())if(d.clockOffsetSec){const used=[...R.values()].filter(r=>r.device===d.id);
  if(!used.length)warn(`기기 ${d.id}의 시계 오차가 어느 자료에도 쓰이지 않음`);}
 // sex crimes: the accused is a man (기획자 확정 2026-11-03)
 if(c.kind==='criminal'&&(c.category==='sexual'||/추행|강간|성폭력|성희롱|촬영|허위영상|성매매|성착취/.test(c.charge?.name||''))&&P.get(c.accused)?.sex!=='남')err('성범죄 사건은 피고인이 남성: people의 피고인에 "sex": "남"');
 // player-facing words
 const fixedSex=[c.accused,c.complainant].some(k=>P.get(k)?.sex);
 for(const [k,v] of [['card.title',c.title],['card.summary',c.summary],...Object.entries(c.brief||{}).map(([f,x])=>['card.brief.'+f,x])])if(GENDERED.test(v||'')&&!fixedSex)err(`${k}: 성별을 단정하는 말 "${(v.match(GENDERED)||[])[0]}" (성별이 정해진 사건이면 people에 sex를 적기)`);
 for(const t of TRUTHS){const w=s.worlds?.[t]||{};if(s.status!=='draft')for(const v of [...Object.values(w.records||{}),...Object.values(w.saw||{})])for(const sent of String(v).split(/(?<=[.다음])\s+/))if(sent.length>=14){const k=sent.replace(/\{[^}]+\}|[0-9]/g,'');if(!STOCK.has(k))STOCK.set(k,new Set());STOCK.get(k).add(s.id)}}
 const name=path.basename(file);
 if(E.length){failed++;console.log(`✗ ${name}\n  - `+E.join('\n  - '))}else console.log(`✓ ${name} · ${s.status} · 자료 ${R.size} · 증인 ${witnesses.length}`);
 for(const m of W)console.log('  ! '+m);
}
const stock=[...STOCK].filter(([,ids])=>ids.size>=3);if(stock.length){console.log(`\n여러 사건에 같은 문장 ${stock.length}개 (3건 이상):`);for(const [k,ids] of stock.slice(0,8))console.log(`  - "${k.slice(0,60)}" ← ${[...ids].join(', ')}`);failed+=stock.length?1:0}
if(!files.length)console.log('world-sheets/cases 에 사건이 없음');
if(failed){console.log(`\n${failed}건 실패`);process.exit(1)}
console.log(`PASS world sheets ${files.length}`);
