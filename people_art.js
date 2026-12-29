/* Presentation only. A cast is allocated in stable ID order, never render order.
 * No game RNG, NPC mutations or saved portrait assignments. */
(()=>{
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>{let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0};
const seed=(id,p)=>p.avatarSeedId||id;
function female(id,p={}){
 if(id==='hyun')return false; // older saves may carry inferred gender
 const g=String(p.gender||p.g||'').toLowerCase();
 if(/여|female|woman|^f$/.test(g))return true;
 if(/남|male|man|^m$/.test(g))return false;
 if(/[희연윤지수나미아은영경숙정혜현]$/.test(String(p.name||'').trim()))return true;
 return hash('g:'+seed(id,p))%2===1;
}
function ageOf(p={}){
 if(p.bornYear&&typeof year==='function')return Math.max(0,year()-p.bornYear);
 return p.age!=null&&Number.isFinite(+p.age)?+p.age:45;
}
const CIVILIAN_COUNTS={f1:18,f2:27,f3:18,m1:18,m2:27,m3:18};
/* professions have few faces each, so the age painted in them counts: those within ten years come first */
const WORK={law:{m:['l-m',[30,38,40,45,65,34,41,52,38,57,31]],f:['l-f',[29,33,47,36,63,41,53,30]]},
 police:{m:['s-',{2:38,8:50,9:28}],f:['s-',{3:34,10:45,11:27}]},doctor:{m:['s-',{0:44,4:35,5:58}],f:['s-',{1:37,6:52,7:31}]}};
const crew=(kind,sex,age,n)=>{const [p,A]=WORK[kind][sex],L=Object.entries(A),k=L.length;return L.map((_,i)=>L[(n+i)%k]).map(([i,a],j)=>[p+i,Math.abs(a-age)<=10?0:Math.abs(a-age),j]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0])};
function choices(id,p={},age=ageOf(p)){
 const sex=female(id,p)?'f':'m',band=age<=35?1:age<=55?2:3;
 const n=hash('face:'+seed(id,p));
 const pool=(prefix,size,start=n)=>Array.from({length:size},(_,i)=>prefix+((start+i)%size));
 if(age<17)return pool('c-'+sex,3);
 const bucket=sex+band, civilian=pool(bucket+'-',CIVILIAN_COUNTS[bucket]);
 const role=[id,p.role,p.caseWitnessRole,p.career,p.job,p.specialty].join(' ');
 let primary=[];
 if(/judge|chiefJustice|\bsenior\b|tribunal|associate|researcher|\b(assoc|clerk|hyun)\b|판사|법관|헌법재판소|재판연구원|법원 동기/i.test(role))primary=pool('j-'+sex,3,band-1);
 else if(/prosecutor|lawyer|counsel|attorney|firmHead|\b(jiyu|seon|soo|jun)\b|검사(?:$|\s|장)|변호사|변호인/i.test(role))primary=crew('law',sex,age,n);
 else if(/police|detective|investigator|officer|경찰|형사(?:$|\s)|수사관|참여관/i.test(role))primary=crew('police',sex,age,n);
 else if(/doctor|medical|forensic|coroner|professor|의사|의료|의학|법의|검시|과학|약사/i.test(role))primary=crew('doctor',sex,age,n);
 return primary.concat(civilian);
}
const path=key=>'./art/people/'+key+'.webp';
function allocate(cast,reserved=[]){
 const used=new Set(reserved),result=new Map();
 for(const id of Object.keys(cast).sort()){
  const file=choices(id,cast[id]).map(path).find(s=>!used.has(s));
  // An exhausted pool falls back to a distinct seeded vector.
  result.set(id,file||'');
  if(file)used.add(file);
 }
 return result;
}
function judgeSrc(g){
 if(!g||!['0','1','2'].includes(g.ink))return '';
 return './art/judge/'+(g.gender==='feminine'?'f':'m')+g.ink+'.webp';   // the player's own face, nobody else's
}
/* The 20 reporters are not NPCs until their card is opened, but they appear in the 인맥 list, as bylines and in messages.
 * They are cast once, together, in id order, so a reporter has one face everywhere and no two share one while faces last. */
let reporterCast=null;
function reporterFace(id){
 const list=window.VerdictWorld?.reporters?.()||[];
 if(!reporterCast||reporterCast.n!==list.length){
  const cast={};list.forEach((r,i)=>{cast['reporter_'+i]={name:r.name,gender:r.g,role:(r.outlet||'')+' 기자',age:32}});
  reporterCast={n:list.length,map:allocate(cast)};
 }
 return reporterCast.map.get(id)||'';
}
function src(id,p={},age=ageOf(p)){
 if(/^reporter_\d+$/.test(id))return reporterFace(id);
 if(id==='self')return typeof S==='undefined'?'':judgeSrc(S.judgeAvatar);
 if(typeof ui!=='undefined'&&ui.caseId&&typeof CASES!=='undefined'){
  const c=CASES.find(x=>x.id===ui.caseId),t=S.cases[c?.id]?.trial4,b=S.bench;
  const ids=[...(c?.who||[]),...(c?.side||[]),t?.opponent,...(t?.witnesses||[]).map(w=>w.id),b?.assoc?.id,b?.clerk?.id,b?.officer?.id];
  if(ids.includes(id)){
   const cast=Object.fromEntries(ids.filter(x=>x&&NPC[x]&&x!=='self').map(x=>[x,NPC[x]]));
   if(cast[id])return allocate(cast,[judgeSrc(S.judgeAvatar)]).get(id);
  }
 }
 return path(choices(id,p,age)[0]);
}
const vector=window.VerdictVisuals.portrait,oldAvatar=window.avatar;
function image(file,id){
 return '<img class="pa-img" src="'+file+'" data-person="'+esc(id)+'" alt="" loading="lazy" decoding="async" width="240" height="240" onerror="VerdictPeopleArt.fallback(this)">';
}
function fallback(img){
 img.onerror=null;
 const id=img.dataset.person,p=NPC[id]||{};
 if(id==='self'){
  const box=img.parentElement;
  box.outerHTML=window.VerdictJudgePortrait.picture({...S.judgeAvatar,ink:'vector'},box.className.replace('pa-photo',''));
  return;
 }
 img.parentElement.outerHTML=vector(id,{...p,gender:female(id,p)?'여':'남'},ageOf(p))
  .replace('id-portrait cv-portrait',img.parentElement.className.replace('pa-photo','pa-vector'));
}
function compact(id,p){
 const file=src(id,p);
 return file?'<span class="avatar avatar-v2 pa-photo" aria-hidden="true">'+image(file,id)+'</span>':oldAvatar(id);
}
window.VerdictVisuals.portrait=function(id,p={},age=ageOf(p)){
 if(id==='self')return oldAvatar(id);
 const file=src(id,p,age);
 return file?'<span class="id-portrait cv-portrait pa-photo" role="img" aria-label="'+esc(p.name||'인물')+' 초상화">'+image(file,id)+'</span>':vector(id,p,age);
};
window.avatar=function(id,style){
 if(/^reporter_\d+$/.test(String(id))){const f=src(id);if(f)return compact(id,NPC[id]||{})}
 return id===undefined||id==='self'||!NPC[id]?oldAvatar(id,style):compact(id,NPC[id]);
};
window.VerdictPeopleArt={src,female,ageOf,allocate,judgeSrc,image,compact,fallback};
})();
