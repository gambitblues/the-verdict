/* THE VERDICT v1.9 — three years as a law officer, a case a month (planner, 2027-01: "월에 한개씩 만들어 낼수있자나").
 *  the field and headquarters: the first year on the prosecutor's side, the second as the public defender, the third by turns. The island: counsel to whoever comes off the boat.
 *  A month is four touches: two papers out of three are opened, one answer, the next month. One paper beside the fixed fact tells. Somebody tired of it may hand the month to a colleague.
 *  What is learnt is counted up at the end of each year. Pure rules first (tests/service.test.cjs). Saved in S.turn.f.mil: q the month 0..36, c {seen, say, ok} of this month, r the answers ('p1','d0','-'), sm the years summed up, who = somebody I got out.
 *  The truth, the order and the role come from the seed and are never written down. */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,D=NODE?require('./service_data.js'):root.VerdictServiceData,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash;
const MONTHS=36,LOOKS=2,mix=(L,seed,tag)=>L.map((x,i)=>[hash(seed,tag,x.id||i),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
/* the month a case speaks of, if it speaks of one (not last year's) */
const SEASON={post:1,hillfire:4,weight:3,cucumber:7,collision:5},monthOf=c=>{if(SEASON[c.id])return SEASON[c.id];const m=[c.h,c.c[0][1],c.c[0][0]].join(' ').replace(/(작년|재작년|지난해|년 전)[^.]*?\d+월/g,'').match(/(\d+)월/g);return m?Math.max(...m.map(x=>parseInt(x))):0};
/* thirty-six of a hundred, no case twice; where one serves decides what comes. Neighbours do not share a charge */
function deck(seed,w){const own=mix(D.CASE.filter(c=>c.w===(w===1?2:w===2?1:0)),seed,'own'),L=w===1?own.slice(0,MONTHS):mix([...own.slice(0,24),...mix(D.CASE.filter(c=>c.w===(w===2?0:1)),seed,'oth').slice(0,12)],seed,'all');
 /* what happened in July comes to the desk in July or soon after */const R=[...L],O=[];for(let q=0;q<MONTHS;q++){const n=(q+2)%12+1,near=c=>{const m=monthOf(c);return !m||(n-m+12)%12<=3},last=O.at(-1)?.law;/* a case of this very season goes first, one of no season fills in */const fit=R.filter(c=>c.law!==last&&near(c)),of=fit.filter(monthOf);const c=(of.length&&(of.length>R.filter(monthOf).length*.12||hash(seed,'mo',q)<.6)?of:fit)[0]||R.filter(near)[0]||R.find(c=>c.law!==last)||R[0];O.push(c);R.splice(R.indexOf(c),1)}return O}
/* half the envelopes say one thing and half the other, year by year */
const truth=(seed,q)=>{const y=Math.floor(q/12);return mix([1,1,1,1,1,1,0,0,0,0,0,0].map((g,i)=>({id:'t'+y+i,g})),seed,'tr')[q%12].g};
const role=(seed,w,q)=>w===1?'c':q<12?'p':q<24?'d':(hash(seed,'r0')<.5?q:q+1)%2?'p':'d';
const order=(seed,q)=>mix([1,2,3].map(i=>({id:'o'+q+i,i})),seed,'or').map(x=>x.i);
/* say 1: to court · fight · take it up; 0: let go · admit · tell them to stop */
const right=(r,g,say)=>r==='p'?say===g:say!==g;
const WAY={p:['이 사람을 재판에 넘길까요?','재판에 넘긴다‖goal','재판에 넘기지 않는다‖check'],d:['의뢰인을 어떻게 변호할까요?','무죄라고 다툰다‖bold','잘못을 인정하고 선처를 구한다‖frank'],c:['이 일을 어떻게 할까요?','믿고 끝까지 맡는다‖bold','사실대로 말하고 물러서자고 한다‖frank']};
const SEAT={p:'군검사',d:'국선변호인',c:'무료 상담'};
/* what came of it: true of every case, in every one of the three chairs */
const END={p11:['법원은 유죄를 선고했습니다. 기록을 다시 묻는 사람이 없었습니다.','판결을 읽는 데 4분이 걸렸습니다. {A|은} 항소하지 않았습니다.','재판에서 {A|이} 결국 인정했습니다.','재판장이 기록 두 장을 나란히 놓고 읽었습니다. 유죄였습니다.'],
 p10:['{A|은} 무죄를 받았습니다. 거기까지 여섯 달이 걸렸습니다.','법정에서 기록이 맞지 않았습니다. {A|은} 무죄였고, 나를 한 번 보고 나갔습니다.','무죄였습니다. 상관이 내 결정문을 소리 내어 읽었습니다.'],
 p01:['두 달 뒤 다른 기록이 나왔습니다. {A|은} 그때 이미 웃으며 나간 뒤였습니다.','신고한 사람이 찾아와 왜냐고 물었습니다. 대답할 말이 없었습니다.','사건은 닫혔습니다. 나중에야 내가 놓친 줄을 봤습니다.'],
 p00:['{A|은} 그날로 풀려났습니다. 진짜 까닭은 따로 밝혀졌습니다.','결정문을 받은 {A|이} 세 번 읽었습니다. 그러고 나서 앉았습니다.','{A|은} 제자리로 돌아갔습니다. 아무 일도 없었던 것처럼 되는 데 일주일이 걸렸습니다.','사건을 닫았습니다. {A}의 어머니가 전화로 한참 말을 못 했습니다.'],
 d11:['법원은 믿지 않았습니다. 다투느라 {A}의 벌이 더 무거워졌습니다.','유죄였습니다. 판결문에 ‘뉘우치지 않는다’는 말이 들어갔습니다.','검사가 기록 한 장을 내밀자 {A|이} 고개를 숙였습니다. 나는 그 기록을 가볍게 봤습니다.'],
 d10:['무죄였습니다. {A|이} 내 손을 두 손으로 잡았습니다.','재판장이 무죄라고 말하자 뒷자리에서 누가 울었습니다.','무죄였습니다. {A|은} 밥을 먹고 싶다고 했습니다. 둘이 국밥을 먹었습니다.','검사가 더 다투지 않겠다고 했습니다. {A|은} 무죄로 끝났습니다.'],
 d01:['{A|은} 직접 사과했습니다. 벌은 생각보다 가벼웠습니다.','인정하고 나서 {A|이} 잠을 잤다고 했습니다. 두 달 만이랍니다.','재판장은 {A|이} 먼저 말한 것을 크게 봤습니다.'],
 d00:['하지 않은 일을 인정했습니다. {A|은} 벌을 받고 나서야 그 말을 했습니다.','{A|은} 내 말을 따랐습니다. 석 달 뒤 진짜 까닭이 밝혀졌습니다.','판결이 끝나고 {A|이} 물었습니다. “제 말을 안 믿으셨죠?”'],
 c11:['한 해를 다투고 졌습니다. {A|은} 그제야 사실을 말했습니다.','재판에서 기록이 나오자 {A|이} 나를 보지 않았습니다.','졌습니다. 상대가 쓴 돈까지 {A|이} 물어야 했습니다.'],
 c10:['이겼습니다. 다음 배로 {A|이} 미역 한 자루를 보냈습니다.','상대가 먼저 그만두겠다고 했습니다. {A|은} 상담소 앞을 쓸어 놓고 갔습니다.','이겼습니다. {A|이} 선착장에서 두 팔을 흔들었습니다.','판결문을 읽어 주자 {A|이} 한 번 더 읽어 달라고 했습니다.'],
 c01:['{A|은} 한참 말이 없다가 그러자고 했습니다. 일은 마을에서 끝났습니다.','둘이 만나 이야기하고 끝냈습니다. 재판까지 가지 않았습니다.','{A|이} 먼저 찾아가 사과했습니다. 상대도 더 따지지 않았습니다.'],
 c00:['{A|은} 알겠다고 하고 배를 탔습니다. 맞는 말이었는데 믿어 준 사람이 없었습니다.','물러선 뒤에야 {A}의 말이 맞았다는 것이 드러났습니다.','{A|은} 다시 오지 않았습니다. 나중에 기록을 보고 까닭을 알았습니다.']};
const endOf=(seed,q,r,say,g)=>{const L=END[r+say+g];return L[(Math.floor(hash(seed,'en')*L.length)+q)%L.length]};
const tally=r=>{const o={n:0,ok:0,off:0,p:[0,0],d:[0,0],c:[0,0]};for(const x of r||[]){if(x==='-'){o.off++;continue}o.n++;o[x[0]][0]++;if(x[1]==='1'){o.ok++;o[x[0]][1]++}}return o};
/* a year of it, in what one can do afterwards: handed on is not learnt */
const gains=r=>{const o=tally(r),k=o.n?o.ok/o.n:0;return {law:Math.round(o.n*.6+o.ok*.9),insight:Math.round(o.n*.3+o.ok*1.1),heart:Math.round((o.d[1]+o.c[1])*1.4),stress:o.n?Math.round(8-k*14):-8}};
/* first door after the uniform: the chair one did well in, a little */
const bonus=(r,k)=>{const o=tally(r),s=(x,n)=>x[0]>=n&&x[1]/x[0]>=.7?x[1]/x[0]>=.85?5:3:0,def=Math.max(s(o.d,6),s(o.c,10));return k==='pros'?s(o.p,6):['law','pub'].includes(k)?def:k==='judge'?(o.n>=18&&o.ok/o.n>=.75?3:0):0};
const api={MONTHS,LOOKS,deck,truth,role,order,right,WAY,SEAT,END,endOf,tally,gains,bonus,D,hash,monthOf};if(NODE){module.exports=api;return}
/* ================= the desk ================= */
const T=()=>S.turn,M=()=>T()?.f?.mil,Mo=()=>root.VerdictMonth,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`,btn=(a,l)=>`<button class="btn primary full" data-action="${a}">${l}</button>`;
const seed=()=>(T()?.pre?.seed??T()?.d?.seed??1)+29,now=()=>{const m=M(),q=m.q,s=seed();return {m,q,s,k:deck(s,m.p||0)[q],g:truth(s,q),r:role(s,m.p||0,q)}};
const sexOf=(c,i)=>{const v=c.s[i];return v==='?'?hash(seed(),'sx',c.id,i)<.5?'남':'여':v};
const AGE=[[20,3],[29,16],[42,14],[68,12]],old=(c,i)=>{const a=AGE[i?c.w===2?2:c.a===0&&c.s[1]==='남'?0:1:c.a];return a[0]+Math.floor(hash(seed(),'ag',c.id,i)*a[1])};
const names=c=>{const y=M().y+Math.floor(M().q/12),mk=(k,i)=>VerdictNames.make({gender:sexOf(c,i),bornYear:y-old(c,i),seed:`${seed()}:mil:${c.id}:${k}`});return {A:mk('A',0),B:mk('B',1)}};
const face=c=>{const g=sexOf(c,0)==='여'?'f':'m',b=c.a===0?1:c.a===3?3:old(c,0)<36?1:2;return `${g}${b}-${Math.floor(hash(seed(),'fc',c.id)*18)}`};
const say=(c,x)=>root.VerdictCurated.fill(x,names(c)),when=q=>{const y=M().y+Math.floor((q+2)/12),n=(q+2)%12+1;return `${y}년 ${n}월`};
const item=(h,x,cls='')=>`<div class="mc-item ${cls}"><b>${esc(h)}</b><p>${esc(x)}</p></div>`,txt=(k,i,g)=>i===1||i===3?k.c[i][g?1:2]:k.c[i][1];
let at=0;
function page(){const {m,q,s,k,g,r}=now(),c=m.c??={seen:[]};if(c.say!=null)return shut();const left=LOOKS-c.seen.length,N=names(k),w=WAY[r],V=(img,who,t)=>`<div class="qk-voice"><span class="qk-face"><img src="./art/people/${img}.webp" alt=""></span><p><small>${esc(who)}</small>“${esc(say(k,t))}”</p></div>`;
 root.modal(say(k,k.t),`${J(c.seen.length?'evidence':'witness')}<div class="sv-page"><div class="qk-top"><span><i class="qk-tag">${esc(k.law)}</i><i class="qk-tag mc-tag">${SEAT[r]}</i></span><small>${when(q)}</small></div><p class="qk-hook">${esc(say(k,k.h))}</p>
 ${c.seen.length?'':V(r==='p'?'m2-21':`m2-${[3,11,17][q%3]}`,r==='c'?'상대 쪽':r==='p'?'신고한 쪽':'군검사',k.p)+V(face(k),r==='p'?N.A:r==='d'?`내 의뢰인 ${N.A}`:`찾아온 ${N.A}`,k.d)}
 <div class="mc-list">${item(say(k,k.c[0][0]),say(k,k.c[0][1]))}${c.seen.map((i,n)=>item(say(k,k.c[i][0]),say(k,txt(k,i,g)),n===c.seen.length-1?'new':'')).join('')}</div>
 ${left?`<p class="qk-ask">${c.seen.length?'하나 더 볼 수 있어요':'무엇부터 볼까요?'}</p><div class="qk-opts">${order(s,q).filter(i=>!c.seen.includes(i)).map((i,n)=>`<button class="qk-opt" style="--i:${n}" data-action="svLook" data-i="${i}"><span><span>${esc(say(k,k.c[i][0]))}</span></span></button>`).join('')}</div>`:`<p class="qk-q">${w[0]}</p><div class="qk-opts qk-verdicts">${[1,0].map((v,n)=>`<button class="qk-opt big" style="--i:${n}" data-action="svSay" data-i="${v}"><span><b>${esc(w[2-v])}</b></span></button>`).join('')}</div>`}</div>`,
 `<div class="sv-foot">${c.seen.length?'':'<button class="qk-close" data-action="svPass">동료에게 맡긴다</button>'}<button class="qk-close" data-action="hubGo">잠시 멈추기</button></div>`)}
function look(i){const c=M()?.c;if(!on()||!c||c.say!=null||c.seen.length>=LOOKS||c.seen.includes(i)||![1,2,3].includes(i))return;c.seen.push(i);at=Date.now();save();page();document.querySelector('#modal-root .mc-item.new')?.scrollIntoView({block:'nearest'})}
/* the answers come up where the papers were: a finger still on its way does not decide */
function decide(v){const {m,g,r,k}=now(),c=m.c;if(!on()||!c||c.say!=null||c.seen.length<LOOKS||![0,1].includes(v)||Date.now()-at<350)return;c.say=v;c.ok=right(r,g,v)?1:0;(m.r??=[]).push(r+c.ok);if(c.ok&&!g)m.who={A:names(k).A.slice(0,12),t:say(k,k.t),r,f:face(k)};save();shut()}
function shut(){const {m,q,s,k,g,r}=now(),c=m.c,bad=!c.ok;
 root.modal(say(k,k.t),`${J(bad?'flip':'verdict')}<p class="cr-result">${esc(say(k,endOf(s,q,r,c.say,g)))}</p><h4 class="cr-day">실제로 있었던 일</h4><blockquote class="t4-excerpt t4-reveal-a cr-truth">${esc(say(k,g?k.g:k.n))}</blockquote><h4>갈린 곳</h4><div class="mc-two">${[0,1].map(i=>`<div class="${!i||c.seen.includes(i)?'':'no'}"><b>${esc(say(k,k.c[i][0]))}</b><p>${esc(say(k,txt(k,i,g)))}</p>${!i||c.seen.includes(i)?'':'<small>보지 않은 기록</small>'}</div>`).join('')}</div>`,btn('svNext',q+1>=MONTHS?'마지막 달을 마친다 ▶':'다음 달 ▶'))}
function pass(){const m=M();if(!on()||!m.c||m.c.seen.length)return;(m.r??=[]).push('-');step()}
function step(){const m=M();delete m.c;m.q++;save();/* and the world outside goes on by a month */root.VerdictOpen?.pass();root.VerdictBorn.serve()}
const next=()=>{if(on()&&M().c?.say!=null)step()};
/* a year of it */
const due=()=>{const m=M();return Math.floor(m.q/12)>(m.sm||0)};
function sum(){const m=M(),y=m.sm||0,r=(m.r||[]).slice(y*12,y*12+12),o=tally(r),k=o.n?o.ok/o.n:0;if(m.sf===undefined){const d=Mo().change(T().st,gains(r));m.sf=Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:'';if(k>=.75)root.VerdictYouth?.deed?.('look',1);save()}
 const line=!o.n?'한 해 동안 사건을 모두 동료에게 맡겼습니다. 책상이 깨끗합니다.':k>=.85?'상관이 어려운 기록을 내 책상에 먼저 놓습니다.':k>=.65?'이제 기록을 펴면 무엇을 먼저 볼지 압니다.':k>=.45?'맞힌 날보다 틀린 날이 더 오래 기억납니다.':'틀린 사건의 이름을 수첩 뒷장에 적었습니다.';
 root.modal(`법무관 ${y+1}년 차를 마치며`,`${J('season')}<div class="mc-mark"><span><small>맡은 사건</small><b>${o.n}건</b></span><span><small>바르게 끝낸 사건</small><b>${o.ok}건</b></span></div><p class="fi-lead sv-line">${line}</p>${o.off&&o.n?`<p class="mc-score">동료에게 맡긴 달 ${o.off}번</p>`:''}${m.sf}`,btn('svYear',y>=2?'3년을 마친다 ▶':'다음 해 ▶'))}
function year(){const m=M();if(!on()||!due())return;m.sm=(m.sm||0)+1;delete m.sf;save();root.VerdictBorn.serve()}
const on=()=>!!root.VerdictBorn?.wanted()&&!!M();
/* what is to be shown now; false when the three years hold nothing more of this */
function serve(){const m=M();m.q??=0;if(due()){sum();return true}if(m.q>=MONTHS)return false;page();return true}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action||'';if(!/^sv[A-Z]/.test(a)||el.disabled||!T()?.pre)return before(e);e.preventDefault();const i=+(el.dataset.i??0);({svLook:()=>look(i),svSay:()=>decide(i),svNext:next,svPass:pass,svYear:year})[a]?.()};
/* the calendar on the wall while I am in uniform */
const duty=()=>on()&&M().i>0&&(M().q||0)<MONTHS;
root.VerdictService={...api,serve,due,when,duty,today:()=>duty()?when(M().q||0):'',left:()=>MONTHS-(M()?.q||0),busy:()=>on()&&(M().q||0)<MONTHS,bonusNow:k=>bonus(M()?.r,k)};
})(typeof window!=='undefined'?window:globalThis);
