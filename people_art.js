/* v12.1 — hand-inked portraits for every NPC face.
 * 54 illustrations in ./art/people: {m|f}{band}-{0..8}.webp, band 1 = up to 35, 2 = 36-55, 3 = 56+.
 * Presentation only: the picture is chosen from the NPC id, gender and age, so the same person
 * always gets the same face. Nothing is saved. Children (under 17) and the player's own judge
 * keep the vector drawings. Loaded after game_hearings.js (which owns the judge avatar). */
(()=>{
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hash=s=>{let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0};
const FEMALE_END=/[희연윤지수나미아은영경숙정혜현]$/;
function female(id,p){
 const g=String(p?.gender||'').toLowerCase();
 if(/여|female|woman/.test(g))return true;
 if(/남|male|man/.test(g))return false;
 if(p?.name&&FEMALE_END.test(String(p.name).trim()))return true;
 return hash('g:'+id)%2===1;
}
function src(id,p,age){
 const a=Number(age);
 if(Number.isFinite(a)&&a<17)return '';
 const band=!Number.isFinite(a)?2:a<=35?1:a<=55?2:3;
 return './art/people/'+(female(id,p)?'f':'m')+band+'-'+(hash('face:'+id)%9)+'.webp';
}
const ageOf=p=>{
 if(p?.bornYear&&typeof year==='function')return year()-p.bornYear;
 return Number(p?.age)||45;
};
const img=(s,label)=>'<img class="pa-img" src="'+s+'" alt="'+esc(label)+'" loading="lazy" decoding="async" width="240" height="240">';

// Courtroom seats, witness cards, party cards, NPC records (VerdictVisuals.portrait).
const V=window.VerdictVisuals;
if(V&&typeof V.portrait==='function'){
 const vector=V.portrait;
 V.portrait=function(id,p={},age=35){
  const s=src(id,p,age);
  if(!s)return vector.apply(this,arguments);
  return '<span class="id-portrait cv-portrait pa-photo" role="img" aria-label="'+esc(p.name||'인물')+' 초상화">'+img(s,'')+'</span>';
 };
}

// Message contacts, compact witness modal, family cards (global avatar()).
if(typeof window.avatar==='function'){
 const vector=window.avatar;
 window.avatar=function(id,style){
  if(id===undefined||id==='self'||typeof NPC==='undefined'||!NPC[id])return vector.apply(this,arguments);
  const p=NPC[id],s=src(id,p,ageOf(p));
  if(!s)return vector.apply(this,arguments);
  return '<span class="avatar avatar-v2 pa-photo" aria-hidden="true">'+img(s,'')+'</span>';
 };
}
window.VerdictPeopleArt={src,female};
})();
