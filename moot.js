/* THE VERDICT v16.15 — the practice trials of the university (planner, 2026-12-30: "판사, 검사, 변호사 각각을 맡으면서 튜토리얼이 되면 좋겠어 1학기에 1번 총 8번의 재판을 준비해줘
 * 판사3번, 검사3번, 변호사 2번 랜덤으로 실습하게끔"). Before this nobody saw a courtroom for the first three hours.
 *  two evenings a term, before each exam (planner, 2027-01-02: "수강신청 실습 5번남은거 유저가 선택해서 쓰고 중간고사 실습 … 기말고사 방학"), sixteen in all: a slip is drawn (six times the bench, six times the prosecution, four times the defence, in an order of its own for every game), 재하 or somebody from the campus sits across, and the
 *  professor opens the envelope with the truth when the decision is made. It costs no day.
 *  judge     three looks out of five, then guilty or not
 *  prosecutor what the police brought (the two that mislead) and two more questions to them, then to court or not
 *  lawyer    what the other side holds (the same two) and two things to find out, then fight or admit
 *  All three then say which two records they stand on: one record alone never tells, two beside each other do. That is the whole lesson, and the one the real trials ask for.
 * Pure rules first (tests/moot.test.cjs). Saved in S.turn.pre.mc (first half) and mc2 (second half) = {i, r role, c case, g truth, seen:[], use:[], say} for this term, and S.turn.f.moot = {n, ok, j:[n,ok], p, d}, f.mseat = the chair that suited best. */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,D=NODE?require('./moot_data.js'):root.VerdictMootData,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash;
const mix=(L,seed,tag)=>L.map((x,i)=>[hash(seed,tag,i),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
/* the eight slips: never the same chair three times running */
const roles=seed=>{for(let t=0;;t++){const L=mix([...'jjjpppdd'],seed,'seat'+t);if(t>60||!L.some((r,i)=>i>1&&r===L[i-1]&&r===L[i-2]))return L}};
/* an evening has a number: 0–7 the first half of each term, 8–15 the second half */
const twice=seed=>{const A=roles(seed);for(let t=0;;t++){const B=mix([...'jjjpppdd'],seed,'seat2'+t),L=A.flatMap((r,i)=>[r,B[i]]);if(t>90||!L.some((r,i)=>i>1&&r===L[i-1]&&r===L[i-2]))return [...A,...B]}};
const cases=seed=>mix(D.CASE.map(c=>c.id),seed,'moot'),truths=seed=>[...mix([1,1,1,1,0,0,0,0],seed,'env'),...mix([1,1,1,1,0,0,0,0],seed,'env2')];
/* who sits across, by evening: 재하 the very first and the very last, the other seven twice each, never twice running; 도형 has left the school by the third year */
const across=seed=>{const K=Object.keys(D.ACROSS).filter(k=>k!=='jaeha'),A=mix(K,seed,'across'),i=A.indexOf('dohyeong');if(i>2){const j=Math.floor(hash(seed,'dh')*3);[A[i],A[j]]=[A[j],A[i]]}
 const one=['jaeha',...A];for(let t=0;;t++){const B=mix(K,seed,'across2'+t);if(B.indexOf('dohyeong')<4&&B.every((x,k)=>x!==one[k]&&x!==one[k+1]))return [...one,...B,'jaeha']}};
const plan=(seed,i)=>({r:twice(seed)[i],c:cases(seed)[i],g:truths(seed)[i],o:across(seed)[i]});
/* what lies open at once, and how many more may be looked at */
const GIVEN={j:[],p:[2,4],d:[2,4]},LOOKS={j:3,p:2,d:2};
const strong=u=>u.includes(1)&&(u.includes(0)||u.includes(3));
/* say: 1 the hard way (guilty · to court · fight), 0 the other. Returns {ok, k s·a·f·x, pun: was the one in the dock punished, fate} */
function judged({r,g,say,use,seen}){const knew=seen.includes(1),bad=knew?'f':'x';
 if(r==='j'){const ok=!!say===!!g;return {ok,k:ok?strong(use)?'s':'a':bad,pun:say?1:0,fate:`${say?1:0}${g}`}}
 if(r==='p'){if(!say)return {ok:!g,k:g?bad:strong(use)?'s':'a',pun:0,fate:'0'+g};if(!g)return {ok:false,k:bad,pun:0,fate:'tried'};const won=use.includes(1)||use.includes(0)&&use.includes(3);return {ok:won,k:won?strong(use)?'s':'a':bad,pun:won?1:0,fate:won?'11':'lost'}}
 if(!say)return {ok:!!g,k:g?strong(use)?'s':'a':bad,pun:1,fate:g?'admit':'wrongadmit'};if(g)return {ok:false,k:bad,pun:1,fate:'11'};const won=use.includes(1)||use.includes(3);return {ok:won,k:won?strong(use)?'s':'a':bad,pun:won?0:1,fate:won?'00':'10'}}
const textOf=(x,g,k='x')=>Array.isArray(x[k])?x[k][g?0:1]:x[k];
/* the chair that went best: by share, then by the number right */
const best=m=>['j','p','d'].map(r=>[r,...(m?.[r]||[0,0])]).sort((a,b)=>b[2]/(b[1]||1)-a[2]/(a[1]||1)||b[2]-a[2])[0][0];
const SEAT={j:'판사',p:'검사',d:'변호사'},SUIT={j:['judge'],p:['pros'],d:['law','pub','solo']},suits=(f,k)=>f?.mseat&&SUIT[f.mseat].includes(k)?(m=>m==null?5:m>=4?7:m>=3?5:m>=2?3:1)(markOf(f.moot?.g)):0;
/* the practice has a mark of its own (planner, 2026-12-30: "실습학점이 따로 나오면 좋겠다 재판결과에 따라"): right by the right records, right, wrong, and wrong with the telling record never opened */
const MARK={s:[4.5,'A+'],a:[3.5,'B+'],f:[2,'C'],x:[1,'D']},markOf=L=>L?.length?Math.round(L.reduce((a,k)=>a+MARK[k][0],0)/L.length*100)/100:null;
const GAIN={s:{law:4,insight:3},a:{law:3,insight:2},f:{law:1,insight:2,stress:3},x:{insight:2,stress:2}};
/* an answer may hang on how the evening went (moot_data.js) */
const by=(a,m)=>a[4]?[...a[4][m.r==='j'?'j':m.ok?'w':'l'],a[2],a[3]]:a;
const api={by,twice,across,MARK,markOf,roles,cases,truths,plan,GIVEN,LOOKS,strong,judged,textOf,best,SEAT,suits,GAIN,D,hash};
if(NODE){module.exports=api;return}
/* ================= the room ================= */
const T=()=>S.turn,Q=()=>T()?.pre,PR=()=>root.VerdictPrologue,W=()=>root.VerdictTerm,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`;
const seed=()=>(Q()?.seed??T()?.d?.seed??1)+17,half=()=>Q()?.mid?1:0,slot=()=>half()?'mc2':'mc',at=()=>Q().t-PR().sh(T().f),no=()=>at()+half()*8,LAST=15;
const univ=()=>!!W()?.univ()&&at()>=0&&at()<8;
/* this term's evening is still to come, or not yet over */
const waits=()=>univ()&&Q().reg===Q().t&&(!Q().mid||Q().plan!=null&&!Q().fin)&&Q()[slot()]?.over==null;
const btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,PROF='m3-4';
const who=(img,n,s)=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${img}.webp" alt=""></span><div><b>${esc(n)}</b><small>${esc(s)}</small></div></div>`;
/* the one across, and how well we know each other: an evening counts like a journey does, their own stories are still to be told */
const foeId=()=>D.ACROSS[Q()[slot()]?.o]?Q()[slot()].o:'jaeha',foe=()=>D.ACROSS[foeId()],talk=()=>{const L=foe()[4],[t,A]=L[Q()[slot()].i>=8?L.length-1:0];return [t,A.map(a=>by(a,Q()[slot()]))]};
const know=near=>{const t=T(),id=foeId();if(id==='jaeha'){if(near)t.f.jaeha=(t.f.jaeha||0)+1;return}if(!t.met[id])t.met[id]=Q().t+1;t.aff[id]??=0;if(near){(t.cs??={})[id]??=t.aff[id];t.aff[id]=Math.min(3,t.aff[id]+1)}};
const kase=()=>D.CASE.find(c=>c.id===Q()[slot()]?.c);
const names=c=>{const g=k=>hash(seed(),'mg',c.id,k)<.5?'남':'여',A=g('A'),B=c.id==='flowers'?A==='남'?'여':'남':g('B'),y=PR().ageAt(Q().t)+1986,mk=(k,x)=>VerdictNames.make({gender:x,bornYear:y-27-Math.floor(hash(seed(),'ma',c.id,k)*24),seed:`${seed()}:mc:${c.id}:${k}`});return {A:mk('A',A),B:mk('B',B),_A:A,O:foe()[0]}};
const say=x=>root.VerdictCurated.fill(x,names(kase())),/* nobody laughs in the dock */
DOCK={m:[2,4,7,8,9,10,13,15,18,20,23,25],f:[3,6,10,11,14,15,18,21,25,26]},faceA=()=>{const g=names(kase())._A==='여'?'f':'m';return `${g}2-${DOCK[g][Math.floor(hash(seed(),'mf',kase().id)*DOCK[g].length)]}`};
const item=(i,fresh)=>{const m=Q()[slot()],x=kase().c[i],t=say(textOf(x,m.g));return `<div class="mc-item ${fresh?'new':''}"><b>${esc(say(x.t))}</b><p>${x.w?`“${esc(t)}”`:esc(t)}</p></div>`};
function open(){if(!waits())return root.VerdictMonth.hub();const m=Q()[slot()];if(m?.tk!=null)return told();if(m?.out)return outside();if(m?.say!=null)return shut();if(m)return page();const i=no(),n=D.NIGHT[i],O={O:D.ACROSS[across(seed())[i]][0]};
 modal(`형사 실습 ${at()*2+half()+1}`,`${J('season')}${who(PROF,'정무영','형법 교수')}<p class="fi-lead">${esc(root.VerdictCurated.fill(n[0],O))}</p><p class="fi-lead">${esc(n[1])}</p><p class="qk-q">어느 제비를 뽑을까요?</p><div class="mc-slips">${[0,1,2].map(k=>`<button type="button" data-action="mcDraw" data-i="${k}" aria-label="${k+1}번째 제비"><span></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="hubGo">조금 있다 온다</button>')}
function draw(){if(!waits()||Q()[slot()])return;const i=no(),p=plan(seed(),i),k=(T().f.moot?.[p.r]?.[0])||0;Q()[slot()]={i,...p,seen:[...GIVEN[p.r]],use:[]};const fresh=p.o!=='jaeha'&&!T().met[p.o];know(0);save();const o=foe();const L=D.LESSON[p.r];
 modal(`오늘은 ${SEAT[p.r]}`,`${J('shift')}<div class="mc-seat"><img src="./art/${{j:'ic-court',p:'evidence-docs',d:'ic-people'}[p.r]}.jpg" alt=""><b>${SEAT[p.r]}</b></div><div class="qk-voice"><span class="qk-face"><img src="./art/people/${o[1]}.webp" alt=""></span><p><small>${esc(o[0])} · ${esc(o[2])}${fresh?' · 처음 만났어요':''}</small>${/^‘/.test(o[3])?esc(o[3]):`“${esc(p.r==='j'||p.r==='d'||p.o!=='danbi'?o[3]:'오늘 나 진짜 변호사 같지?')}”`}</p></div><p class="fi-lead">${p.r==='j'?'나는 법대 위 가운데 자리입니다. 검사와 변호인이 양쪽에 앉습니다.':`나와 맞서는 ${p.r==='p'?'변호인':'검사'}입니다.`}</p>${who(PROF,'정무영','형법 교수')}<p class="fi-lead">“${esc(L[k%L.length])}”</p>`,btn('mcGo','기록을 받는다 ▶'))}
const left=()=>LOOKS[Q()[slot()].r]-(Q()[slot()].seen.length-GIVEN[Q()[slot()].r].length);
function page(){ui.mcP=null;const m=Q()[slot()],c=kase(),n=left(),L=[0,1,2,3,4].filter(i=>!m.seen.includes(i)).sort((a,b)=>hash(seed(),'mo',m.i,a)-hash(seed(),'mo',m.i,b)),first=m.seen.length===GIVEN[m.r].length,mine=m.r==='d',last=first?-1:m.seen.at(-1);
 const v=(img,r,t)=>`<div class="qk-voice"><span class="qk-face"><img src="./art/people/${img}.webp" alt=""></span><p><small>${esc(r)}</small>“${esc(say(t))}”</p></div>`;
 modal(say(c.t),`${J(first?'witness':'evidence')}<div class="qk-top"><span><i class="qk-tag">${esc(c.law)}</i><i class="qk-tag mc-tag">${SEAT[m.r]}</i></span><small>${n?`${n}번 더 확인`:'다 봤어요'}</small></div>${first?`<p class="qk-hook">${esc(say(c.h))}</p>${v(m.r==='p'?'m2-21':foe()[1],m.r==='p'?'고소인 쪽':`검사를 맡은 ${foe()[0]}${foeId()==='sori'?' · 화면에 쓴 글':''}`,c.p)}${v(faceA(),mine?`내 의뢰인 ${names(c).A}`:`피고인 ${names(c).A}`,c.d)}`:''}${m.seen.length?`<h4>${first?m.r==='p'?'경찰이 가져온 기록':'검사가 낸 기록':'지금까지 본 기록'}</h4><div class="mc-list">${m.seen.map(i=>item(i,i===last)).join('')}</div>`:''}${n?`<p class="qk-ask">${{j:'무엇부터 확인할까요?',p:'경찰에 무엇을 더 알아보게 할까요?',d:'의뢰인을 위해 무엇을 알아볼까요?'}[m.r].replace('무엇부터',first?'무엇부터':'무엇을 더')}</p><div class="qk-opts">${L.map((i,k)=>`<button class="qk-opt line" style="--i:${k}" data-action="mcLook" data-i="${i}"><span><b>${c.c[i].w?m.r==='p'?'만나 보게 한다':'이야기를 듣는다':'자료를 연다'}</b><span>${esc(say(c.c[i].t))}</span></span></button>`).join('')}</div>`:''}`,
  `<div class="t4-stack">${n?'':btn('mcEnd',{j:'판결한다 ▶',p:'결정한다 ▶',d:'어떻게 변호할까 ▶'}[m.r])}<button class="qk-close" data-action="hubGo">잠시 멈추기</button></div>`)}
function look(i){const m=Q()[slot()];if(!waits()||!m||m.say!=null||left()<1||m.seen.includes(i)||!kase().c[i])return;m.seen.push(i);save();page();document.querySelector('#modal-root .mc-item.new')?.scrollIntoView({block:'nearest'})}
const WAY={j:['어떤 판결을 내릴까요?','판결 이유에 쓸 기록 두 개',['유죄를 선고한다‖rule','무죄를 선고한다‖care']],p:['이 사람을 재판에 넘길까요?','결정의 이유가 될 기록 두 개',['재판에 넘긴다‖goal','재판에 넘기지 않는다‖check']],d:['의뢰인을 어떻게 변호할까요?','법정에서 내밀 기록 두 개',['무죄라고 끝까지 다툰다‖bold','잘못을 인정하고 선처를 구한다‖frank']]};
function decide(){const m=Q()[slot()];if(!waits()||!m||left()>0)return;if(m.say!=null)return shut();const w=WAY[m.r],c=kase(),ok=m.use.length===2;if(!ok)ui.mcP=null;const k0=ui.mcP;
 modal(w[0],`${J('order')}<p class="qk-ask">${w[1]}를 골라 주세요 <b class="mc-n">${m.use.length}/2</b></p><div class="qk-notes mc-use" role="group" aria-label="${w[1]}">${m.seen.map(i=>{const x=c.c[i],t=say(textOf(x,m.g));return `<button type="button" aria-pressed="${m.use.includes(i)}" data-action="mcUse" data-i="${i}"><b>${esc(say(x.t))}</b><span>${x.w?`“${esc(t)}”`:esc(t)}</span></button>`}).join('')}</div><div class="qk-opts qk-verdicts">${w[2].map((l,k)=>`<button class="qk-opt big ${k0===k?'on':''}" aria-pressed="${k0===k}" style="--i:${k}" data-action="mcSay" data-i="${k}" ${ok?'':'disabled data-why="기록 두 개를 먼저 고르세요."'}><span><b>${l}</b></span></button>`).join('')}</div>`,`<div class="t4-stack">${k0!=null?btn('mcSure','이대로 결정한다 ▶'):''}<button class="qk-close" data-action="mcGo">기록으로 돌아가기</button></div>`)}
/* a finger that slipped decides nothing: the choice is marked first, and then it is said (planner, 2027-01: "버튼을 잘못눌러서 재판에 넘기기로 해서") */
function mark(k){const m=Q()[slot()];if(!waits()||!m||m.say!=null||m.use.length!==2||left()>0)return;ui.mcP=k===0?0:1;const y=document.querySelector('#modal-root .modal')?.scrollTop||0;decide();const z=document.querySelector('#modal-root .modal');if(z)z.scrollTop=y;z?.querySelector('[data-action="mcSure"]')?.scrollIntoView({block:'nearest'})}
function use(i){const m=Q()[slot()];if(!waits()||!m||m.say!=null||!m.seen.includes(i))return;const k=m.use.indexOf(i);k>=0?m.use.splice(k,1):m.use=[...m.use,i].slice(-2);save();const y=document.querySelector('#modal-root .modal')?.scrollTop||0;decide();const z=document.querySelector('#modal-root .modal');if(z)z.scrollTop=y}
/* what the room decided, in one line */
const HEAD={j:{1:'유죄를 선고했습니다',0:'무죄를 선고했습니다'},p:{1:'재판에 넘겼습니다',0:'재판에 넘기지 않았습니다'},d:{1:'무죄라고 다퉜습니다',0:'잘못을 인정했습니다'}};
const MORE={tried:['{A|은} 무죄 판결을 받았습니다. 거기까지 여섯 달이 걸렸고 그사이 일자리를 잃었습니다.','bad'],lost:['법원은 증거가 모자란다며 {A}에게 무죄를 선고했습니다. {A|은} 웃으며 나갔습니다.','bad']};
function pick(k){const m=Q()[slot()];if(!waits()||!m||m.say!=null||m.use.length!==2||left()>0||k==null)return;ui.mcP=null;m.say=k===0?1:0;const r=judged(m),f=T().f,o=f.moot??={n:0,ok:0};o.n++;(o[m.r]??=[0,0])[0]++;if(r.ok){o.ok++;o[m.r][1]++}(o.g??=[]).push(r.k);m.k=r.k;m.ok=r.ok?1:0;m.fate=r.fate;m.fx=null;
 const g={...GAIN[r.k]};if(m.r==='d')g.heart=r.ok?4:2;if(m.r==='j'&&r.ok)g.fame=1;m.fx=W().give(g,root.VerdictUni.RATE.life);root.VerdictYouth?.deed(m.r==='j'?'study':m.r==='p'?'look':'friend',2);if(no()===LAST)f.mseat=best(o);save();shut()}
function shut(){const m=Q()[slot()],c=kase(),o=T().f.moot,e=D.END[m.r][m.k],F=D.FATE[m.fate]||MORE[m.fate],fin=m.i===LAST;
 modal(HEAD[m.r][m.say],`${J(m.ok?'verdict':'flip')}<p class="fi-lead">${esc(say(e[0]))}</p><div class="j-face cr-fate ${F[1]}"><span class="cv-portrait"><img src="./art/people/${faceA()}.webp" alt=""></span><div><b>${esc(names(c).A)}</b><p>${esc(say(F[0]))}</p></div></div>
 <h4 class="cr-day">봉투를 열었습니다</h4><blockquote class="t4-excerpt t4-reveal-a cr-truth">${esc(say(m.g?c.g:c.n))}</blockquote>
 <h4>갈린 곳</h4><div class="mc-two">${[0,1].map(i=>`<div class="${m.seen.includes(i)?'':'no'}"><b>${esc(say(c.c[i].t))}</b><p>${esc(say(textOf(c.c[i],m.g)))}</p>${m.seen.includes(i)?'':'<small>확인하지 않은 기록</small>'}</div>`).join('')}</div><p class="mc-k">${esc(say(c.k[m.g?0:1]))}</p>
 <h4>내가 고른 기록</h4><ul class="mc-why">${m.use.map(i=>`<li><b>${esc(say(c.c[i].t))}</b><span>${esc(say(textOf(c.c[i],m.g,'y')))}</span></li>`).join('')}</ul>
 ${who(PROF,'정무영','형법 교수')}<p class="fi-lead">${esc(e[1])}</p>${fin?`<p class="cr-result">${esc(D.LAST[T().f.mseat][0])} ${esc(D.LAST[T().f.mseat][1])}</p>`:''}<div class="mc-mark"><span><small>이번 실습</small><b>${MARK[m.k][1]}</b></span>${o.g?.length>1?`<span><small>지금까지 실습 학점</small><b>${markOf(o.g).toFixed(2)}</b></span>`:''}</div><p class="mc-score">실습 ${o.n}번 가운데 ${o.ok}번 맞혔어요</p>${m.fx||''}`,btn('mcOut','강의실을 나선다 ▶'))}
/* outside the room: what the evening leaves behind is a person, if I stay for them */
function outside(){const m=Q()[slot()];if(!waits()||!m||m.say==null)return;if(m.tk!=null)return told();m.out=1;save();const o=foe(),[t,q]=talk()[0].split('‖');
 modal('재판이 끝난 뒤',`${J('season')}${who(o[1],o[0],o[2])}<p class="fi-lead">${esc(t)}</p><p class="qk-q">${esc(q)}</p><div class="qk-opts">${talk()[1].map((a,i)=>`<button class="qk-opt" style="--i:${i}" data-action="mcTalk" data-i="${i}"><span><span>${esc(a[0])}</span></span></button>`).join('')}</div>`,'<span hidden></span>')}
function chat(i){const m=Q()[slot()],a=talk()[1][i];if(!waits()||!m?.out||m.tk!=null||!a)return;m.tk=i;know(a[3]);m.fx=W().give({...a[2]},root.VerdictUni.RATE.life);if(a[3])root.VerdictYouth?.deed('friend',1);save();told()}
function told(){const m=Q()[slot()],o=foe(),a=talk()[1][m.tk],w=o[0].slice(1),b=(w.charCodeAt(w.length-1)-44032)%28;modal('재판이 끝난 뒤',`${J('witness')}${who(o[1],o[0],o[2])}<p class="cr-result">${esc(a[1])}</p>${a[3]?`<p class="mc-score">${esc(w)}${b?'이와':'와'} 가까워졌어요</p>`:''}${m.fx||''}`,btn('mcOver','학교로 돌아간다 ▶'))}
function over(){const m=Q()?.[slot()];if(!m||m.tk==null)return;m.over=1;delete m.fx;save();root.VerdictMonth.hub()}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action||'';if(!/^mc[A-Z]/.test(a)||el.disabled||!Q()||Q().hs)return before(e);e.preventDefault();const i=+(el.dataset.i??0);({mcGo:open,mcDraw:draw,mcLook:()=>look(i),mcEnd:decide,mcUse:()=>use(i),mcSay:()=>mark(i),mcSure:()=>pick(ui.mcP),mcOut:outside,mcTalk:()=>chat(i),mcOver:over})[a]?.()};
/* one line under the report of the term */
const line=()=>{const o=T()?.f?.moot,L=[Q()?.mc,Q()?.mc2].filter(m=>m?.k);return L.length?`<div class="mc-mark row">${L.map(m=>`<span><small>형사 실습 · ${SEAT[m.r]}</small><b>${MARK[m.k][1]}</b></span>`).join('')}<span><small>실습 학점</small><b>${markOf(o?.g||L.map(m=>m.k)).toFixed(2)}</b></span></div>`:''};
root.VerdictMoot={...api,waits,line,open,state:()=>Q()?.[slot()]||null,bonus:k=>suits(T()?.f,k)};
})(typeof window!=='undefined'?window:globalThis);
