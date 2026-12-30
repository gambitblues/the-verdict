/* v16.11 the kind of student I was (planner, 2026-12-30: "고등-대학생활을 어떻게 보내냐에 따라 성격이나 추후 업무해석효과, 투자판단효과, 연락오는 유형 등등이 어느정도 가이드가 잡혔으면해").
 *  Five kinds of student. What I did with my evenings (deeds) and how I answered (the kinds of nature.js) add up from the last year of school to the last
 *  paper of the university; the strongest is who I am, the second goes along at half strength. A guide, not a fate: nothing is shut to anybody.
 *  The page only ever says the name; what it does is never explained and runs behind (planner: "뒤에서 돌아야해").
 *            on a case                         in a firm            
 *   desk     a paper read one line further     the books
 *   people   who is hiding something           the head of it
 *   street   the paper still to be asked for   the thing itself
 *   eye      a paper that came the wrong way   which trade moves
 *   front    the accused answers more often    new firms come by themselves
 *  WORK   what this eye sees first on a case · MONEY  what it reads well in a firm · LIKE  who calls
 * Pure rules first (tests/youth.test.cjs). Saved in S.turn.yo = {c:{kind: deeds}, k:[first,second], b: from the start of school} */
(root=>{'use strict';
const TYPE={
 desk:{n:'책상을 지킨 학생',
  t:'도서관 자리표에 내 이름이 제일 많이 적혀 있었습니다. 조교가 마지막 날 그 자리표를 떼어 내게 줬습니다.'},
 people:{n:'친구를 챙긴 학생',
  t:'졸업식 날 사진을 찍자는 사람이 너무 많아 점심을 못 먹었습니다. 휴대폰 사진이 백 장을 넘었습니다.'},
 street:{n:'몸으로 부딪친 학생',
  t:'아르바이트한 가게 사장님 세 분이 졸업식에 왔습니다. 한 분은 유니폼을 액자에 넣어 왔습니다.'},
 eye:{n:'꼼꼼히 들여다본 학생',
  t:'4년 동안 신문에서 오려 둔 기사가 상자 두 개였습니다. 후배가 그 상자를 달라고 해서 하나만 줬습니다.'},
 front:{n:'앞에 나선 학생',
  t:'과 사무실 벽에 붙은 행사 사진 열두 장 가운데 아홉 장에 내가 있습니다. 전부 마이크를 들고 있습니다.'}};
const KEYS=Object.keys(TYPE);
/* how an answer counts */
const WAY={goal:{desk:1},rule:{desk:1},care:{people:1},ask:{people:.5,eye:.5},ease:{people:.6},gain:{street:.8,front:.3},bold:{street:.5,front:.8},check:{eye:1},hide:{eye:.6},frank:{front:1.2}};
/* how an evening counts */
const DEED={study:{desk:1},hear:{desk:.8},map:{people:.8},home:{people:.8},date:{people:.8},friend:{people:1},work:{street:1},tutor:{street:.6,desk:.3},body:{street:1},news:{eye:1.6},look:{eye:1},stage:{front:2.5},trip:{street:.6},rest:{people:.2}};
/* what a student who does a little of everything ends up with: each kind is measured against its own (tests/youth.test.cjs) */
const EVEN={desk:.21,people:.26,street:.19,eye:.21,front:.13};
const raw=(c,na)=>{const o=Object.fromEntries(KEYS.map(k=>[k,c?.[k]||0]));for(const w in na||{})for(const k in WAY[w]||{})o[k]+=WAY[w][k]*na[w]*.5;return o};
const rank=(c,na)=>{const o=raw(c,na),all=KEYS.reduce((a,k)=>a+o[k],0);if(all<6)return null;return KEYS.map(k=>[k,o[k]/all/EVEN[k]]).sort((a,b)=>b[1]-a[1])};
const kinds=(c,na)=>{const r=rank(c,na);return r?[r[0][0],r[1][0]]:null};
/* 1 for what I am, a half for what goes along with it, 0 for the rest */
const weight=(k,yo)=>yo?.k?yo.k[0]===k?1:yo.k[1]===k?.5:0:0;
/* who feels close to whom. a person may stand in two */
const LIKE={desk:['jaeha','sori','munjeong','chaewon','sunja','jihye','sera','sangwoo'],people:['haneul','jinsol','oh','eunju','yunseul','manseok','bokhee','gyuri','youngsuk'],street:['sechan','dohyeong','jeongu','eunchan','gyutae','seongu','minho','dusik','taesik'],eye:['narae','gicheol','boram','jongho','dogyeom','eunbyeol'],front:['eunyul','danbi','taeo','hyungu','myeongsik','gyuri','sangwoo']};
const near=(id,yo)=>KEYS.reduce((a,k)=>Math.max(a,LIKE[k].includes(id)?weight(k,yo):0),0);
/* a lawyer's ways, a little better in the hands they suit */
const SUIT={hit:['eye','front'],show:['desk','street'],deal:['people']},suit=(way,yo)=>Math.round(4*Math.max(0,...(SUIT[way]||[]).map(k=>weight(k,yo))));
const LOOK={paper:'desk',boss:'people',use:'street'},look=(way,yo)=>10*weight(LOOK[way],yo);
const api={TYPE,KEYS,WAY,DEED,EVEN,raw,rank,kinds,weight,LIKE,near,SUIT,suit,LOOK,look};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
const T=()=>S.turn,Y=()=>T()?.yo||null,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const young=()=>{const p=T()?.pre;return !!p&&(!!p.hs||root.VerdictPrologue.phase(p.t,T().f)==='univ')};
const deed=(k,n=1)=>{if(!young()||!DEED[k])return;const c=(T().yo??={c:{}}).c;for(const x in DEED[k])c[x]=Math.round(((c[x]||0)+DEED[k][x]*n)*100)/100};
const now=()=>Y()?.k||(young()?kinds(Y()?.c,T().na):null);
/* one line on every report card, so the way there can still be changed */
const line=()=>{const k=now();return k?`<p class="cr-result">지금까지는 <b>${TYPE[k[0]].n}</b>이에요.</p>`:''};
const panel=()=>{const k=now();return k?`<h4>학창 시절</h4><p class="way-is"><b>${TYPE[k[0]].n}</b></p>`:''};
/* the day after the last paper */
const waits=()=>{const t=T(),p=t?.pre;return !!p&&!p.hs&&!!t.yo&&!t.yo.k&&root.VerdictPrologue.phase(p.t,t.f)!=='univ'};
function pop(){const t=T();if(!waits())return false;const k=kinds(t.yo.c,t.na);if(!k){t.yo=null;return false}t.yo.k=k;save();
 modal('대학 4년을 마치며',`<i data-juice="season" hidden></i><p class="qk-tag">나는 이런 학생이었습니다</p><p class="se-head">${esc(TYPE[k[0]].n)}</p><blockquote class="t4-excerpt t4-reveal-a">${esc(TYPE[k[0]].t)}</blockquote>`,'<button class="btn primary full" data-action="yoGo">학교를 나선다 ▶</button>');return true}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]');if(el?.dataset.action!=='yoGo'||!T()?.pre)return before(e);e.preventDefault();ui.modal=null;if(!pop())root.VerdictMonth.arrive()};
root.VerdictYouth={...api,deed,now,line,panel,pop,waits,w:k=>weight(k,Y()),like:id=>near(id,Y()),suits:way=>suit(way,Y()),looks:way=>look(way,Y())};
})(typeof window!=='undefined'?window:globalThis);
