/* THE VERDICT v16.12 — what the university costs (planner, 2026-12-31: "1학기인데 등록금이나 학자금대출은 어떻게 되는지?"). Before this the bill came once in four years.
 *  feeOf   the bill of a term: a national or city university asks for a little more than half of a private one; it rises 5% a year until 2009 and stands still after that. The game's guess, not a real table
 *  prize   the scholarship of last term's marks is taken off the next bill; at a law school a poor family pays half
 *  WAYS    parents (what they cannot pay they borrow, home_debt.js: it shows in their health, and there is an end to what a family can borrow) · a student loan (nine years, from the first pay) · my own money
 * Asked every March; in September it goes the same way again if it can. Saved in S.turn.f: tu {t paid, w way} · sl the loan so far · prize the scholarship of last term (f.sch is the number of the school, high.js). */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports;
const CHEAP=['서울대','서울시립대','부산대','경북대','전남대','전북대','충남대','충북대','강원대','제주대'],isCheap=n=>CHEAP.includes(n);
const feeOf=(name,year,law)=>Math.round((law?isCheap(name)?500:850:isCheap(name)?190:330)*Math.pow(1.05,Math.min(4,Math.max(0,year-2005)))/(law?1.2155:1)/10)*10;
/* how much of it the parents have without borrowing, by the means of the house */
const SHARE=[.3,.6,1],SHARE_LAW=[0,.3,1],YEARS=9,monthly=n=>Math.ceil(n*1.3/(YEARS*12));
const cut=(fee,sch,law,home)=>Math.round(fee*(1-Math.max(sch||0,law&&home===0?.5:0))/10)*10;
const borrow=(n,home,law)=>Math.round(n*(1-(law?SHARE_LAW:SHARE)[home])/10)*10;
/* what I see when the bill comes: [on a term of study, law school] */
const SEE={univ:['입학식 다음 날 등록금 고지서가 왔습니다. 엄마가 종이를 펴서 숫자를 두 번 셉니다.','새 학년 고지서가 왔습니다. 봉투를 뜯은 사람은 아빠입니다. 말없이 식탁에 올려놓았습니다.','고지서를 받는 데도 익숙해졌습니다. 엄마는 이제 봉투만 보고도 숫자를 맞힙니다.','마지막 학년 고지서입니다. 엄마가 달력에서 졸업하는 달에 동그라미를 쳤습니다.'],
 again:['9월 고지서가 왔습니다. 봄에 하던 대로 하기에는 돈이 모자랍니다. 다른 길을 골라야 합니다.'],
 law:['로스쿨 첫 고지서를 받았습니다. 대학 때보다 0이 하나 더 있는 줄 알았습니다.','2학년 고지서가 왔습니다. 옆자리 동기는 봉투를 뜯지도 않고 가방에 넣었습니다.','마지막 해 고지서입니다. 이번 해만 버티면 변호사시험입니다.']};
const api={CHEAP,isCheap,feeOf,SHARE,SHARE_LAW,YEARS,monthly,cut,borrow,SEE};
if(NODE){module.exports=api;return}
/* ================= screen ================= */
const T=()=>S.turn,PR=()=>root.VerdictPrologue,RN=()=>root.VerdictReal,HD=()=>root.VerdictHomeDebt,won=n=>`${Math.round(n).toLocaleString()}만 원`,q=()=>T()?.pre;
const phase=()=>PR().phase(q().t,T().f),law=()=>phase()==='school',home=()=>root.VerdictGear.homeNow(),year=()=>2005+Math.floor(q().t/2);
const school=()=>{const f=T().f;return law()?RN().UNI[RN().lawSchool(f,f.sat||7,S.judgeAvatar?.gender==='feminine')]?.[0]:RN().UNI[RN().schoolOf(f)]?.[0]};
/* the bill the story of that spring already speaks of (prologue.js fee) is settled there */
const told=()=>!law()&&q().t===2+PR().sh(T().f);
const bill=()=>{const f=T().f,full=feeOf(school(),year(),law()),n=cut(full,f.prize,law(),home());return {full,n,add:borrow(n,home(),law())}};
const room=()=>{const h=T().hm;return HD().room(h?.debt||0,home(),T().f.re)};
const can={home:b=>b.add<=room(),loan:()=>true,own:b=>(T().won||0)>=b.n};
const LOW={home:b=>`${won(b.n)}을 부모님이 냈어요`,loan:b=>`${won(b.n)}을 학자금 대출로 냈어요`,own:b=>`${won(b.n)}을 모은 돈으로 냈어요`};
function pay(w,b){const t=T(),f=t.f;f.sl??=0;if(w==='home'){const h=root.VerdictMates.state();h.debt=(h.debt||0)+b.add}else if(w==='loan')f.sl+=b.n;else if(w==='own')t.won-=b.n;f.tu={t:q().t,w};f.prize=0;save()}
/* true when the bill has to be looked at now */
function due(){const p=q();if(!p||p.hs||S.ended||!['univ','school'].includes(phase()))return false;const f=T().f;if(f.tu?.t===p.t)return false;if(law()&&p.t>=PR().way(f).a+6)return false;const b=bill(),w=f.tu?.w;
 if(told()){f.sl??=0;let how=w||'home';if(f.tuition){f.sl+=b.n;delete f.tuition;how='loan'}else if(f.half){const h=root.VerdictMates.state();h.debt=(h.debt||0)+borrow(b.n/2,home(),false);delete f.half;how='home'}f.tu={t:p.t,w:how};f.prize=0;save();return false}
 if(b.n<=0){f.sl??=0;f.tu={t:p.t,w:w||'home'};f.prize=0;save();toast('이번 학기 등록금은 장학금으로 다 냈어요');return false}
 if(p.t%2&&w&&can[w](b)){pay(w,b);toast('등록금 '+LOW[w](b));return false}return true}
function open(){const b=bill(),f=T().f,t=q().t-(law()?0:PR().sh(f)),L=law()?SEE.law:t%2&&f.tu?SEE.again:SEE.univ,k=law()?Math.floor((q().t-PR().way(f).a)/2):Math.floor(t/2),off=b.full-b.n,noHome=!can.home(b);
 const o=[['home','부모님께 부탁드린다‖care',noHome?'집에서 더는 못 빌려요':b.add?`집이 ${won(b.add)}을 빌려요`:root.VerdictParents?.dadHere?.()===false?'엄마가 내 주세요':'두 분이 내 주세요',noHome?'부모님이 빌릴 수 있는 돈을 다 빌렸어요.':''],['loan','학자금 대출을 받는다‖goal',`취직하면 달마다 ${monthly((f.sl||0)+b.n)}만 원씩 ${YEARS}년`,''],['own','모은 돈으로 낸다‖bold',`모은 돈 ${won(T().won||0)}`,can.own(b)?'':'모은 돈이 모자라요.']];
 modal('등록금 고지서',`<i data-juice="order" hidden></i><p class="fi-lead">${L[Math.min(L.length-1,k)]}</p><div class="tu-bill"><div><span>${school()||''} ${law()?'로스쿨':'법학과'}</span><b>${won(b.full)}</b></div>${off?`<div class="off"><span>장학금</span><b>−${won(off)}</b></div>`:''}<div class="sum"><span>낼 돈</span><b>${won(b.n)}</b></div></div><p class="qk-q">이번 등록금을 어떻게 낼까요?</p><div class="qk-opts">${o.map(([w,l,d,no],i)=>`<button class="qk-opt" style="--i:${i}" data-action="tuPay" data-k="${w}" ${no?`disabled data-why="${no}"`:''}><span><span>${l}</span><b>${d}</b></span></button>`).join('')}</div>`,'<span hidden></span>')}
const FX={home:{stress:3},loan:{stress:4},own:{heart:1,stress:-2}};
function choose(w){const p=q(),b=p&&bill();if(!b||T().f.tu?.t===p.t||!can[w]?.(b))return;pay(w,b);root.VerdictMonth.change(T().st,{...FX[w]},.5);save();toast('등록금 '+LOW[w](b));root.VerdictMonth.openReg()}
/* what is owed at the first pay: [만원 a month, months] or null */
const owed=()=>{const f=T().f;if(f.sl==null)return f.tuition?[9,108]:null;const n=f.sl+(f.tuition?feeOf(RN().UNI[RN().schoolOf(f)]?.[0],2006):0);return n>0?[monthly(n),YEARS*12]:null};
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]');if(el?.dataset.action!=='tuPay'||el.disabled||!q())return before(e);e.preventDefault();choose(el.dataset.k)};
root.VerdictTuition={...api,due,open,owed,bill:()=>bill(),school:()=>school()};
})(typeof window!=='undefined'?window:globalThis);
