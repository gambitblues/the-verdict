/* v16.1 money one does not have (planner: "가진돈이 0원이면 여기서 사치를 부리면 자동으로 사채가 발행되거나 … 마이너스 통장이나 신용이 깎이겠지").
 * A purse at nothing does not close the shops. The overdraft goes first, as far as the bank trusts; then the man with no questions.
 * What it does is said before the button is pressed, and it is written down as a score.
 *  limit  how far the account may go under, by score and salary · split  who pays for what is missing · month  what a month does to the score
 * Pure rules first (tests/credit.test.cjs). Saved in S.turn.cd = {v} ; the overdraft itself is S.turn.k.debt, the other one S.turn.w.loan.l3 */
(root=>{'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),START=720,SHARK=5000;
const NAME=[[900,'아주 좋음'],[750,'좋음'],[600,'보통'],[450,'낮음'],[0,'위험']],nameOf=v=>NAME.find(n=>v>=n[0])[1];
const limit=(v,sal)=>v<450?0:Math.floor(sal*(v-400)/110/10)*10;
const split=(need,room,shark)=>{const od=Math.min(need,Math.max(0,room)),sh=Math.min(need-od,Math.max(0,SHARK-shark));return {od,sh,ok:od+sh>=need}};
const month=(v,{debt=0,limit:L=0,shark=0,late=0})=>cap(Math.round(v+(shark>0?-16:debt<=0?5:debt>L?-14:debt>L*.7?-5:-1)-(late?20:0)),200,1000);
const drop=({od,sh})=>(od>0?6:0)+(sh>0?45:0);       // asking for it is written down at once
/* what a bank says to a score: which loans are open */
const opens=(k,v)=>k==='l1'?v>=600:k==='l2'?v>=400:true;
const api={START,SHARK,nameOf,limit,split,month,drop,opens};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
const T=()=>S.turn,K=()=>T().k,W=()=>T().w,Mk=()=>root.VerdictMarket,won=n=>Mk().won(Math.round(n)),on=()=>!!T()&&!T().pre&&!!K()&&!!W()&&!S.ended;
const C=()=>T().cd??={v:START},score=()=>on()?C().v:START,lim=()=>limit(score(),S.salary??340),room=()=>Math.max(0,lim()-(K().debt||0)),shark=()=>W().loan?.l3||0;
const need=c=>Math.max(0,c-Math.floor(S.cash));
const can=c=>on()&&!W().reh&&!root.VerdictBook?.state?.()?.shut&&split(need(c),room(),shark()).ok;
let held=null;
function ask(el){const c=+el.dataset.short,n=need(c);if(!can(c))return toast('더 빌릴 데가 없어요.');const x=split(n,room(),shark()),R=Mk().RATES(Mk().year(),S.turn.d?.seed,T().st.fame);held={d:{...el.dataset},w:el.querySelector('.way')?.dataset.w,c,x,back:ui.modal};delete held.d.short;
 modal('잔액이 부족해요',`<i data-juice="flip" hidden></i><div class="cd-sum"><span><small>값</small><b>${won(c)}</b></span><span><small>가진 돈</small><b>${won(S.cash)}</b></span></div><ul class="bk-list">${x.od?`<li><span>마이너스 통장에서</span><em class="dn">${won(x.od)}</em></li>`:''}${x.sh?`<li><span>사채에서 · 연 ${Math.round(R.l3*100)}%</span><em class="dn">${won(x.sh)}</em></li>`:''}<li><span>신용 점수 ${score()}</span><em class="dn">−${drop(x)}</em></li></ul>${x.sh?'<p class="small ci-warn">문틈에 사채업자 명함이 끼워져 있습니다. 전화하면 10분 안에 온답니다. 매달 빌린 돈의 5%를 이자로 내야 해요.</p>':'<p class="small">마이너스 통장으로 빌린 돈은 매달 이자가 나가요. 월급이 들어오면 빌린 돈부터 자동으로 갚아요.</p>'}`,
 `<div class="t4-stack"><button class="btn primary full" data-action="cdNo">참는다</button><button class="btn outline full" data-action="cdYes">${x.sh?'사채를 써서 산다':'빌려서 산다'}</button></div>`)}
function yes(){const h=held;held=null;if(!h||!on())return;const x=split(need(h.c),room(),shark());if(!x.ok)return;K().debt=(K().debt||0)+x.od;S.cash+=x.od+x.sh;if(x.sh){W().loan.l3=shark()+x.sh;const D=root.VerdictDestiny;D.plant(D.state(),'shark',D.yr())}
 C().v=cap(C().v-drop(x),200,1000);if(root.VerdictBook)root.VerdictBook.line('loan',x.sh);const mk=()=>{const b=document.createElement('button');Object.assign(b.dataset,h.d);b.hidden=true;if(h.w){b.className='qk-opt';b.innerHTML=`<i class="way" data-w="${h.w}"></i>`}/* what kind of answer it was still counts (nature.js) */document.body.append(b);b.click();b.remove()};ui.modal=null;mk();if(!ui.modal){ui.modal=h.back;render()}save()}
function no(){const h=held;held=null;ui.modal=h?.back||null;render()}
/* called at the end of a month, after everything has been paid */
function pass(){if(!on())return;C().v=month(C().v,{debt:K().debt||0,limit:lim(),shark:shark()})}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]');if(!el||el.disabled)return before(e);const a=el.dataset.action;if(a==='cdYes'||a==='cdNo'){e.preventDefault();return a==='cdYes'?yes():no()}if(el.dataset.short&&on()){e.preventDefault();return ask(el)}return before(e)};
root.VerdictCredit={...api,can,score,lim,room,pass,card:()=>on()?`<div class="cd-card"><span><small>신용 점수</small><b>${score()}</b><em>${nameOf(score())}</em></span><span><small>마이너스 통장</small><b>${won(K().debt||0)}</b><em>${lim()?`${won(lim())}까지`:'막혔어요'}</em></span></div>`:''};
})(typeof window!=='undefined'?window:globalThis);
