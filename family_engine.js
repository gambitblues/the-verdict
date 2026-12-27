/* THE VERDICT v0.9: persistent family graph, offline and deterministic migrations. */
'use strict';
window.FamilyEngine=(()=>{
 const limit=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
 function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h>>>0;}
 function randFor(seed){let n=hash(seed);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
 function addLink(a,b,kind){if(!a.relationships||typeof a.relationships!=='object'||Array.isArray(a.relationships))a.relationships={};if(!b.relationships||typeof b.relationships!=='object'||Array.isArray(b.relationships))b.relationships={};a.relationships[b.id]={kind};b.relationships[a.id]={kind};a.familyIds??=[];b.familyIds??=[];if(!a.familyIds.includes(b.id))a.familyIds.push(b.id);if(!b.familyIds.includes(a.id))b.familyIds.push(a.id)}
 function makeRelative(S,NPC,base,kind,index,year){const id='family-'+base.id+'-'+kind+'-'+index;if(NPC[id])return NPC[id];const r=randFor(id),age=year-base.bornYear;let by=base.bornYear;
  if(kind==='parent')by=base.bornYear-(23+Math.floor(r()*17));
  if(kind==='sibling')by=base.bornYear-8+Math.floor(r()*17);
  if(kind==='spouse')by=base.bornYear-7+Math.floor(r()*15);
  if(kind==='child')by=base.bornYear+20+Math.floor(r()*19);
  by=Math.min(by,year-(kind==='child'?0:18));
  // fathers and children carry the family surname; mothers and spouses come from another family
  const baseFemale=/여/.test(base.gender||''),baseSur=VerdictNames.split(base.name)[0];
  const gender=kind==='parent'?(index===0?'남성':'여성'):kind==='spouse'?(baseFemale?'남성':'여성'):(r()<.5?'여성':'남성');
  const spouse=base.partnerId&&NPC[base.partnerId];
  const sur=kind==='parent'&&index===0||kind==='sibling'?baseSur:kind==='child'?base.childSurname?base.childSurname:(baseFemale&&spouse?VerdictNames.split(spouse.name)[0]:baseSur):null;
  const n={id,name:VerdictNames.make({seed:'name:'+id,gender,bornYear:by,surname:sur}),bornYear:by,gender,role:kind==='child'?'학생':'일반 시민',career:kind==='child'?'학생':'일반 시민',wealth:kind==='parent'?base.parentWealth:limit(Math.round((base.wealth||50)*(0.5+r()))),parentWealth:base.parentWealth,alive:true,maritalStatus:kind==='spouse'?'기혼':'미혼',familyIds:[],relationships:{},jobHistory:[{year,job:'일반 시민',reason:'가족 인물 생성'}],financialHistory:[],relationshipHistory:[],biographyVersion:2,origin:'family',familyAnchor:base.id};
  if(window.VerdictFacts){const a=year-by,female=/여/.test(gender);n.career=a<8?'아이':a<14?'초등학생':a<17?'중학생':a<20?'고등학생':a<26&&kind==='child'&&window.VerdictFacts.hash(id,'uni')<.6?'대학생':window.VerdictFacts.livingFor(id,{age:a,female,year});if(kind!=='child'||a>=20)n.role='일반 시민';n.jobHistory[0].job=n.career;if(a>=20){n.pin=kind==='sibling'?{}:{mar:1,kids:1};if(kind==='parent')n.maritalStatus='기혼';window.VerdictFacts.fit(n,year)}}
  // relatives created late in a long career may be very old: an elder past 85 has usually passed away already
  const old=year-n.bornYear;if(old>=100||old>85&&r()<Math.min(.97,.35+(old-85)*.06)){n.alive=false;n.deathYear=Math.max(n.bornYear+70,year-Math.floor(r()*Math.max(1,old-75)));if(n.deathYear>year)n.deathYear=year}
  NPC[id]=n;S.npcDB??={};S.npcDB[id]=n;addLink(base,n,kind);return n;
 }
 function ensure(S,NPC,id,year){const p=NPC[id];if(!p||id==='self'||p.familyGraphVersion)return;p.id??=id;if(!p.relationships||typeof p.relationships!=='object'||Array.isArray(p.relationships))p.relationships={};p.familyIds??=[];p.bornYear??=year-40;const r=randFor('links-'+id);p.familyGraphVersion=1;
  if(!id.startsWith('family-')){
   /* v8.6.3: a story sibling shares the parents (and the other siblings) of the person they are tied to */
   const sib=p.siblingOf&&NPC[p.siblingOf];
   if(sib&&sib.id!==id){ensure(S,NPC,sib.id,year);
    for(const [rid,rel] of Object.entries(sib.relationships||{}))if(NPC[rid]&&rid!==id&&(rel.kind==='parent'||rel.kind==='sibling'))addLink(p,NPC[rid],rel.kind);
    addLink(p,sib,'sibling');
    if(p.maritalStatus==='기혼'&&!(p.partnerId&&NPC[p.partnerId])){const spouse=makeRelative(S,NPC,p,'spouse',0,year);p.partnerId=spouse.id;spouse.partnerId=id;}
    for(let i=0;i<Math.min(3,p.children||0);i++){const child=makeRelative(S,NPC,p,'child',i,year);child.parentIds=[id,...(p.partnerId?[p.partnerId]:[])];}
    return}
   /* a story parent (an NPC already in the case) takes the place of the generated parent of the same sex */
   const pp=p.parentNpc&&NPC[p.parentNpc],ppi=pp?(/여/.test(pp.gender||'')?1:0):-1;
   if(pp){ensure(S,NPC,pp.id,year);addLink(p,pp,'parent');p.parentIds??=[pp.id];
    const sur=VerdictNames.split(p.name)[0],motherSide=/여/.test(pp.gender||'');
    for(const [rid,rel] of Object.entries(pp.relationships||{}))if(rel.kind==='child'&&NPC[rid]&&rid!==id){const sb=NPC[rid];
     // the mother's other children are this person's siblings: they carry the father's surname, as this person does
     if(motherSide&&sb.familyAnchor===pp.id)sb.name=sur+VerdictNames.split(sb.name)[1];addLink(p,sb,'sibling')}}
   for(let i=0;i<2;i++)if(i!==ppi)makeRelative(S,NPC,p,'parent',i,year);
   if(p.parentDead){const f=NPC['family-'+id+'-parent-'+(p.parentDead==='mother'?1:0)];if(f&&f.alive!==false){f.alive=false;f.deathYear=year}}
   if(p.parentAlive){const f=NPC['family-'+id+'-parent-'+(p.parentAlive==='mother'?1:0)];if(f){f.alive=true;delete f.deathYear}}
   const count=(p.siblings==='외동'||p.noExtraSiblings||pp)?0:Math.floor(r()*3);for(let i=0;i<count;i++)makeRelative(S,NPC,p,'sibling',i,year);
   if(p.maritalStatus==='기혼'&&!(p.partnerId&&NPC[p.partnerId])){const spouse=makeRelative(S,NPC,p,'spouse',0,year);p.partnerId=spouse.id;spouse.partnerId=id;}
   for(let i=0;i<Math.min(3,p.children||0);i++){const child=makeRelative(S,NPC,p,'child',i,year);child.parentIds=[id,...(p.partnerId?[p.partnerId]:[])];}
  }
 }
 // Relatives are created lazily: when a case reaches a verdict for the person, or when the player opens their record.
 // Each relative's name and birth year come from a hash of its id, so a pruned relative comes back the same way.
 function hydrate(S,NPC){S.familyEvents??=[];S.familyEngineVersion=2;prune(S,NPC)}
 function dormant(S,p,busy){return p.origin==='family'&&!busy.has(p.id)&&!(p.relationshipHistory||[]).length&&!(p.familyCaseHistory||[]).length&&!(S.memories?.[p.id]||[]).length&&(p.jobHistory||[]).length<=1}
 function prune(S,NPC){const busy=new Set();for(const c of S.generatedCases||[]){for(const id of [...(c.who||[]),...(c.side||[])])busy.add(id)}for(const st of Object.values(S.cases||{}))for(const w of st?.trial4?.witnesses||[])if(w.id)busy.add(w.id);
  const anchors=new Map();for(const p of Object.values(NPC))if(p?.origin==='family'&&p.familyAnchor)(anchors.get(p.familyAnchor)||anchors.set(p.familyAnchor,[]).get(p.familyAnchor)).push(p);
  let removed=0;
  for(const [anchorId,list] of anchors){const anchor=NPC[anchorId];
   // keep the whole circle when any relative has lived a story, so the family stays complete
   if(anchor&&(anchor.familyCaseImpact||(anchor.relationshipHistory||[]).length))continue;
   if(!list.every(p=>dormant(S,p,busy)&&!(p.partnerId&&p.partnerId!==anchorId)))continue;
   for(const p of list){if(anchor){anchor.familyIds=(anchor.familyIds||[]).filter(x=>x!==p.id);if(anchor.relationships)delete anchor.relationships[p.id];if(anchor.partnerId===p.id)anchor.partnerId=null}
    // v8.6.3: a story sibling may be linked to the same relatives — drop those links too, and let it rebuild with the anchor
    for(const o of p.familyIds||[]){const q=NPC[o];if(!q||q===anchor)continue;q.familyIds=(q.familyIds||[]).filter(x=>x!==p.id);if(q.relationships)delete q.relationships[p.id];if(q.siblingOf===anchorId)delete q.familyGraphVersion}
    delete NPC[p.id];if(S.npcDB)delete S.npcDB[p.id];removed++}
   if(anchor)delete anchor.familyGraphVersion;
  }
  if(S.familyEvents?.length>400)S.familyEvents=S.familyEvents.slice(-400);
  return removed}
 function trace(S,p,kind,description,year,week,caseId){const e={year,week,kind,description,caseId:caseId||null};p.relationshipHistory??=[];p.relationshipHistory.push(e);S.familyEvents??=[];S.familyEvents.push({npcId:p.id,...e});return e}
 function annualTick(S,NPC,year,week,remember,random){
  // the very old pass away over time, unless they are part of a trial that is still running
  const open=new Set();for(const c of S.generatedCases||[])if(!S.cases?.[c.id]?.verdict)for(const id of [...(c.who||[]),...(c.side||[])])open.add(id);
  for(const [pid,p] of Object.entries(NPC)){if(!p?.bornYear||p.alive===false||pid==='self'||open.has(pid))continue;const a=year-p.bornYear;if(a>=88&&random()<Math.min(.9,.08+(a-88)*.04)){p.alive=false;p.deathYear=year;trace(S,p,'사망','고령에 따른 사망',year,week)}}
  const pool=Object.values(NPC).filter(p=>p?.id&&p.alive!==false&&!p.coupleOwned&&p.bornYear&&year-p.bornYear>=18&&year-p.bornYear<85);   // coupleOwned: a player spouse (colleague_court) lives their own life
  for(let i=0;i<Math.min(5,pool.length);i++){
   const p=pool[Math.floor(random()*pool.length)];if(p.lastFamilyYear===year)continue;p.lastFamilyYear=year;ensure(S,NPC,p.id,year);
   const a=year-p.bornYear;if(a>=78&&random()<Math.min(.8,.025+(a-78)*.028)){p.alive=false;p.deathYear=year;trace(S,p,'사망','고령에 따른 사망',year,week);continue;}
   const x=random();
   if(x<.06&&p.maritalStatus==='미혼'&&!p.partnerId){const mate=makeRelative(S,NPC,p,'spouse',Math.floor(week/52)+1,year);p.partnerId=mate.id;mate.partnerId=p.id;p.maritalStatus=mate.maritalStatus='기혼';trace(S,p,'혼인',`${mate.name}와 혼인`,year,week);remember(p.id,'가족 관계',`${mate.name}와 혼인`,p.id)}
   else if(x<.10&&p.maritalStatus==='기혼'&&p.partnerId&&NPC[p.partnerId]){const mate=NPC[p.partnerId];p.maritalStatus=mate.maritalStatus='이혼';trace(S,p,'이혼',`${mate.name}와 혼인관계 종료`,year,week);p.partnerId=null;mate.partnerId=null;}
   else if(x<.20&&p.maritalStatus==='기혼'&&year-p.bornYear<51){const count=p.familyIds.filter(fid=>p.relationships?.[fid]?.kind==='child').length;if(count<3){const child=makeRelative(S,NPC,p,'child',100+year,year);child.bornYear=year;child.parentIds=[p.id,...(p.partnerId?[p.partnerId]:[])];trace(S,p,'출생',`${child.name} 출생`,year,week)}}
  }
 }
 function onJudgment(S,NPC,c,st,v,year,week,remember){
  const main=NPC[c.who?.[0]];if(!main)return;/* relatives that already exist feel the verdict; the rest are created later with this history in mind */
  const family=(main.familyIds||[]).map(id=>NPC[id]).filter(Boolean);
  const impact=c.kind==='criminal'&&v.id==='guilty'?'형 집행으로 가족 경제 및 생활 변화':c.kind==='criminal'&&v.id==='notguilty'?'무죄 확정 후 가족 관계 재정비':'민사 판결에 따른 가족 재정 상황 변화 가능';
  for(const member of family){member.familyCaseHistory??=[];member.familyCaseHistory.push({caseId:c.id,week,relativeId:main.id,impact});
   if(c.kind==='criminal'&&v.id==='guilty')member.wealth=limit(Math.round((member.wealth||40)-3));
   trace(S,member,'가족 판결 파장',`${main.name}: ${impact}`,year,week,c.id);
  }
  st.familyImpact={primaryNpcId:main.id,affectedIds:family.map(p=>p.id),kind:impact};main.familyCaseImpact=true;
 }
 function weekTick(S,NPC,week,remember){/* Time-based family transitions are processed once per year, not every week. */}
 function audit(S,NPC){const errors=[];for(const [id,p] of Object.entries(NPC)){for(const rel of p.familyIds||[]){if(!NPC[rel])errors.push(`${id}: missing ${rel}`);else if(!(NPC[rel].familyIds||[]).includes(id))errors.push(`${id}: unreciprocated ${rel}`)}if(p.partnerId&&NPC[p.partnerId]?.partnerId!==id)errors.push(`${id}: spouse link mismatch`)}return {pass:!errors.length,errors,npcs:Object.keys(NPC).length,familyEvents:S.familyEvents?.length||0}}
 return {hydrate,ensure,prune,annualTick,onJudgment,weekTick,audit,link:addLink};
})();
