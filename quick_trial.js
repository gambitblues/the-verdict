/* THE VERDICT v16.2 — the trial (planner: "재판 자체를 간소화하던지 재미를 위해서, 그렇다고 중요한 부분이니 허접스럽게는 말고"). There is one kind.
 * The case in a sentence and two voices, and at once the first thing to look at → three or four looks, one of three each time;
 * nobody says which side a paper is on → what did you believe? and the verdict → one of three sentences → what really happened,
 * and whether the thing you believed was true. The scale is something a judge learns to read (법리 60).
 * Nothing is simulated here: every pick is the same question, exhibit, order or face-off the full courtroom has
 * (trial_play.js), written to the same record. There is no other way to hold a trial (planner, 2026-12-28: "장면으로 진행 저런거 모두 없애고
 * 심플한 방법으로 통일해줘"): the tabs of trial_play.js are the record of a finished case, and the engine's own tests (court_engine_test). */
(()=>{
'use strict';
const TP=()=>window.VerdictTrialPlay,Q=()=>TP().quick,T=()=>window.VerdictTrialCore;
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const engineTest=()=>{try{return localStorage.getItem('court_engine_test')==='1'}catch{return false}};
const on=()=>!engineTest();
const crimOf=c=>c.kind==='criminal'&&!TP().curOf(c)?.decision;
const plain=x=>String(x||'').replace(/\s*\(\d{4}\.\d{1,2}\.\d{1,2}\)\s*$/,'').replace(/ · [^·]+$/,'');
const cut=(x,n)=>{x=String(x||'').replace(/\s+/g,' ').trim();if(x.length<=n)return x;const s=x.split(/(?<=[.?!])\s+/);let o=s[0];for(let i=1;i<s.length&&(o+' '+s[i]).length<=n;i++)o+=' '+s[i];return o.length<=n?o:o.slice(0,n-1).trim()+'…'};
const x_=()=>{const c=CASES.find(v=>v.id===ui.caseId),st=c&&S.cases[c.id];return c&&st?{c,st,t:st.trial4}:null};
const words=c=>crimOf(c)?['유죄','무죄']:TP().curOf(c)?.decision?['받아들임','기각']:['원고','피고'];

/* ---------- the record, as a scale ---------- */
function weigh(c,t){let p=0,d=0;for(const i of TP().citables(c,t)){if(i.illegal)continue;const w=i.weak?.5:1;if(i.side==='p')p+=w;else if(i.side==='d')d+=w}return {p,d,tilt:(p-d)/(p+d+2)}}
const reads=()=>(window.VerdictMonth?.turn?.().st?.law||0)>=60;
const scale=(c,t,from)=>{if(!reads())return '';const w=weigh(c,t),[a,b]=words(c);return `<div class="qk-scale" role="img" aria-label="기록은 ${w.tilt>.08?a:w.tilt<-.08?b:'가운데'} 쪽"><span>${b}</span><div><i style="--from:${((from??w.tilt)*50).toFixed(1)}%;--to:${(w.tilt*50).toFixed(1)}%"></i></div><span>${a}</span></div>`};

/* ---------- what can be picked now ---------- */
/* the student I was reads a case in one way first (youth.js): all the time what I am, every other look what goes along with it */
const yo=(k,n)=>{const w=window.VerdictYouth?.w(k)||0;return w===1||w>0&&n%2===0};
function options(c,t){
 const at=t.quick?.n||0;
 const L=[],cur=TP().curOf(c),iss=TP().issuesOf(c),q=Q();
 for(const is of iss){if((t.faced||[]).includes(is.id))continue;const pr=TP().clashPair(t,is.id);if(pr)L.push({k:'face',id:is.id,top:1,tag:'마주 세운다',text:`${q.name(t,pr[0])}, ${q.name(t,pr[1])}. 둘의 말이 달라요`})}
 t.witnesses.forEach((w,i)=>{const e=TP().conflicts(c,t,i)[0];if(e)L.push({k:'confront',id:i+'|'+e.id,top:1,who:w.id,tag:`${q.name(t,i)}에게 따진다`,text:`${q.P(cut(e.title,30),'을')} 보여 준다`})});
 for(const e of t.evidence)if(!e.decision)L.push({k:'evidence',id:e.id,odd:e.flawType&&e.flawType!=='none'&&yo('eye',at),tag:'자료를 연다',text:cut(e.title,40)});
 t.witnesses.forEach((w,i)=>{const qs=TP().questions(c,t,i).filter(v=>!(w.askedIds||[]).includes(v.id)&&!(w.blocked||[]).includes(v.id)).sort((a,b)=>!!a.auto-!!b.auto);
  for(const v of qs.slice(0,2))L.push({k:'ask',id:i+'|'+v.id,who:w.id,sense:q.sensed(t,i)||yo('people',at)&&q.hiding(t,i),tag:`${q.name(t,i)}에게 묻는다`,text:cut(TP().tell(c,t,v.q),64)})});
 const P=q.partyOf(c,t);if(P)for(const v of P.q.filter(v=>!t.party.asked.includes(v.id)).slice(0,1))L.push({k:'party',id:v.id,who:t.party.id,tag:`${P.role}에게 직접 묻는다`,text:cut(TP().tell(c,t,v.q),64)});
 for(const o of TP().orders.available(c,t)){const f=o.follow&&(cur?.followUps||[]).find(v=>v.id===o.follow);
  if(f?.evidence)L.push({k:'order',id:o.key,worth:q.worthAsking(c,t,o)||yo('street',at)&&q.exists(c,t,o),tag:'자료를 내라고 한다',text:cut(TP().tell(c,t,f.evidence.title),40)});
  else if(f?.witness)L.push({k:'order',id:o.key,tag:'새 증인을 부른다',text:cut(TP().tell(c,t,f.witness.role),40)})}
 return L;
}
/* three different kinds of thing when possible; a contradiction to press always gets a place */
function draw(c,t){
 const s=t.quick,all=options(c,t),h=o=>T().unit(t.seed+':qk:'+s.n+':'+o.k+o.id),out=[],top=all.filter(o=>o.top).sort((a,b)=>h(a)-h(b));
 if(top[0])out.push(top[0]);
 const rest=all.filter(o=>!o.top).sort((a,b)=>(!!b.worth-!!a.worth)||h(a)-h(b)),kind=s.n%2?['ask','order','evidence','party']:['evidence','ask','party','order'];
 for(const k of kind){if(out.length>=3)break;const o=rest.find(v=>v.k===k);if(o)out.push(o)}
 for(const o of [...rest,...top]){if(out.length>=3)break;if(!out.includes(o)&&!out.some(v=>v.who&&v.who===o.who&&v.k===o.k&&rest.length>4))out.push(o)}
 return out;
}

/* ---------- doing it ---------- */
const lastHeard=t=>t.heard[t.heard.length-1];
function show(c,t,e){const it=TP().citables(c,t).find(i=>i.key==='e:'+e.id)||{},rows=Q().rows(c,t,e);return {doc:e.title,text:cut(rows.length?rows.slice(0,yo('desk',t.quick?.n||0)?3:2).join(' / '):e.scope||'',yo('desk',t.quick?.n||0)?220:150),side:it.side||TP().evDetail(c,e)?.side||'n'}}
function take(c,t,e){const d=TP().evDetail(c,e);
 if(e.flawType==='illegal'){t.quick.illegal=e.id;return {doc:e.title,text:cut(TP().tell(c,t,d?.how||e.note||''),130),side:'n',ask:true,j:'evidence'}}
 Q().decide(c,t,e,e.flawType!=='none'?'conditional':'use');return {...show(c,t,e),...(e.note&&e.flawType!=='none'?{note:cut(e.note,70)}:{}),j:'evidence'}}
function said(c,t,i,h){const other=t.heard.find(v=>v!==h&&v.w!==h.w&&v.w!=='party'&&v.issue===h.issue&&!v.struck&&(v.side==='p'||v.side==='d')&&(h.side==='p'||h.side==='d')&&v.side!==h.side);
 return {who:t.witnesses[i].id,name:Q().name(t,i),role:Q().role(c,t,i),text:cut(TP().heardText(c,t,h),170),side:h.side,...(other?{note:`${Q().name(t,other.w)}의 말과 달라요`,j:'clash'}:{j:'witness'})}}
/* what was looked at, in the judge's own notes: the verdict asks which of these was believed */
const jot=(t,k,r)=>{if(r&&!r.ask&&k&&r.text)(t.quick.seen??=[]).push({k,h:r.doc||[r.role,r.name].filter(Boolean).join(' '),w:r.who||null,x:cut(r.text,74)});return r};
function perform(c,t,o){const n=t.heard.length,m=t.evidence.length,r=perform_(c,t,o);if(!r)return r;const k=o.k==='evidence'?'e:'+o.id:t.heard.length>n?'h:'+(t.heard.length-1):t.evidence.length>m?'e:'+t.evidence.at(-1).id:null;return jot(t,k,r)}
function perform_(c,t,o){
 t.qLeft=99;const [a,b]=String(o.id).split('|');
 if(o.k==='evidence'){const e=t.evidence.find(v=>v.id===o.id);return e&&take(c,t,e)}
 if(o.k==='ask'){const i=+a,was=!!t.witnesses[i].flipped;if(!TP().ask(c,t,i,b))return null;const r=said(c,t,i,lastHeard(t));if(!was&&t.witnesses[i].flipped)Object.assign(r,{note:'말이 바뀌기 시작했어요',j:'flip'});return r}
 if(o.k==='party'){if(!Q().askParty(c,t,o.id))return null;const h=lastHeard(t);return {who:t.party.id,name:NPC[t.party.id]?.name,role:t.party.role,text:cut(h.text,170),side:h.side,j:'witness',...(h.silent?{note:'말하지 않을 권리가 있어요. 대답하지 않아도 불리하게 판단하지 않아요'}:{})}}
 if(o.k==='confront'){if(!TP().confront(c,t,+a,b))return null;const h=lastHeard(t);return {...said(c,t,+a,h),note:h.label,j:'shift'}}
 if(o.k==='face'){if(!Q().faceOff(c,t,o.id))return null;const h=lastHeard(t);return {...said(c,t,h.w,h),note:h.label,j:'clash'}}
 if(o.k==='order'){
  if(!TP().orders.issue(c,t,o.id))return null;const r=t.courtOrders[t.courtOrders.length-1],n=t.evidence.length,w=t.witnesses.length;r.due=t.day;r.delayed=true;TP().orders.resolve(c,t);
  if(t.evidence.length>n)return {...take(c,t,t.evidence[t.evidence.length-1]),got:'요구해서 받은 자료'};
  if(t.witnesses.length>w){const i=t.witnesses.length-1;return {who:t.witnesses[i].id,name:Q().name(t,i),role:Q().role(c,t,i),text:'네, 나왔습니다. 물어보세요.',side:'n',note:'새 증인이 왔어요',j:'witness'}}
  return {doc:o.text,text:cut(r.result||'낼 수 있는 자료가 없다고 해요.',130),side:'n',note:'받지 못했어요',j:'order'}}
 return null;
}
/* v15: what this judge can do that another could not, once a trial each (month.js: 통찰·공감·법리 50) */
function ability(c,t,k){
 const M=window.VerdictMonth,u=t.used??={},A=M?.ABILITY.find(x=>x[0]===k);if(!A||u[k]||M.turn().st[A[1]]<M.needOf(k))return null;u[k]=true;t.qLeft=99;
 const hide=t.witnesses.findIndex(w=>['protect','fear','flip'].includes(w.attitude)&&!w.owned&&!w.flipped),card=(i,x)=>({who:t.witnesses[i].id,name:Q().name(t,i),role:Q().role(c,t,i),side:'n',free:true,j:'shift',...x});
 if(k==='read'){if(hide<0)return card(0,{plain:true,text:'증인들의 표정을 하나씩 살펴봅니다. 거짓말을 하는 기색은 없습니다.',note:'모두 아는 대로 말하고 있어요'});(t.read??=[]).push(hide);return card(hide,{plain:true,text:`${Q().P(Q().name(t,hide),'이')} 자꾸 방청석 쪽을 봅니다. 질문할 때마다 잠시 뜸을 들인 뒤 대답합니다.`,note:'말하지 않은 게 있어요'})}
 if(k==='open'){if(hide<0)return card(0,{plain:true,text:'물 한 잔을 건넸습니다. 증인은 괜찮다며 고개를 끄덕입니다.',note:'겁먹은 사람은 없어요'});
  const w=t.witnesses[hide];w.owned=true;w.nerve={vague:0,slip:0};for(const h of t.heard)if(h.w===hide&&(h.mode==='cover'||h.mode==='vague'))h.struck=true;
  const q=TP().questions(c,t,hide).filter(v=>!(w.askedIds||[]).includes(v.id)).sort((a,b)=>!!a.auto-!!b.auto)[0];if(q&&TP().ask(c,t,hide,q.id))return {...jot(t,'h:'+(t.heard.length-1),said(c,t,hide,lastHeard(t))),free:true,note:'마음을 열었어요',j:'flip'};
  return card(hide,{text:'아까 제가 한 말 중에 틀린 게 있어요. 그 말은 빼 주세요.',note:'앞서 한 말을 거뒀어요'})}
 const o=TP().orders.available(c,t).find(o=>Q().exists(c,t,o));if(!o)return {doc:'기록 전체',text:'기록을 처음부터 끝까지 다시 살펴봤습니다. 빠진 쪽은 없습니다.',side:'n',free:true,note:'지금 더 찾을 자료는 없어요',j:'order'};
 const r=perform(c,t,{k:'order',id:o.key,text:'빠진 자료'});return r&&{...r,free:true,got:'기록에서 찾아낸 자료'};
}
/* the trial day turns over between picks; what arrives overnight is shown with the next answer */
function turnDay(c,st,t){
 if(t.daysDone+1>=t.minDays)return null;
 t.daysDone++;t.day++;t.cards=[];t.nextAt=0;TP().openSession(c,st);TP().orders.resolve(c,t);window.VerdictV6?.onSessionOpen?.(c,t);t.qLeft=t.qpd;
 const f=t.witnesses.findIndex(w=>w.attitude==='flip'&&!w.flipped&&w.asked);
 if(f>=0){t.witnesses[f].flipped=true;t.witnesses[f].flipAt=t.heard.length;return `${Q().P(Q().name(t,f),'이')} 밤사이 말을 바꾸겠다고 알려 왔어요.`}
 if(TP().curOf(c)?.late&&!t.lateDone){Q().addLate(c,t);return '밤사이 새 자료가 들어왔어요.'}
 return null;
}
/* three looks at a short record, four at a long one, five when the case is a big one; one more in the judge's own field */
const B_=()=>window.VerdictBench,total=(c,t)=>Math.max(2,(window.VerdictMonth?.mine(c)?1:0)+(window.VerdictTies?.home()?1:0)+(window.VerdictCrew?.look(c.id)||0)+(window.VerdictRest?.look(c.contentPack?.archetypeId||c.archetypeId)||0)+(TP().curOf(c)?.short||TP().curOf(c)?.decision?3:c.special||c.importance>=5?5:4)+Math.max(-1,Math.min(2,Q().extra(c)))+(r=>r?window.VerdictBench.more(r.p,r.d):0)(Q().room?.(c)));

/* ---------- screens ---------- */
const face=(id,name,sub)=>`<div class="j-face"><span class="cv-portrait">${avatar(id)}</span><div><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div></div>`;
const pips=(s)=>`<div class="qk-pips" aria-label="남은 선택 ${s.max-s.n}번">${Array.from({length:s.max},(_,i)=>`<i class="${i<s.n?'done':''}"></i>`).join('')}</div>`;
function open(c,t){
 const [A,B]=Q().voices(c,t),cur=TP().curOf(c),crim=crimOf(c),hook=window.VerdictSheets?.hooks?.[c.contentPack?.archetypeId]||cur?.summary||c.sub||'';
 const row=(id,role,line)=>line?`<div class="qk-voice">${id?avatar(id):'<span class="qk-none" aria-hidden="true">⚖</span>'}<p><small>${esc(role)}</small>“${esc(cut(line,60))}”</p></div>`:'';
 const accuser=crim?[c.side?.[0]&&NPC[c.side[0]]?c.side[0]:null,`검사${c.side?.[0]&&NPC[c.side[0]]?' '+NPC[c.side[0]].name:''}`]:[c.who?.[0],`${cur?.decision?'신청인':'원고'} ${NPC[c.who?.[0]]?.name||''}`],defend=crim?[c.who?.[0],`피고인 ${NPC[c.who?.[0]]?.name||''}`]:[c.who?.[1],`${cur?.decision?'상대방':'피고'} ${NPC[c.who?.[1]]?.name||''}`];
 const n=total(c,t),L=first(c,t);
 modal(plain(c.name),`<i data-juice="witness" hidden></i><div class="qk-top"><span>${c.tag?`<i class="qk-tag">${esc(c.tag)}</i>`:''}${window.VerdictMonth?.mine(c)?'<i class="qk-tag ca-mine">내 전문분야</i>':''}</span><small>확인 ${n}번</small></div><p class="qk-hook">${esc(cut(TP().tell(c,t,hook),130))}</p>${window.VerdictRipple?.badge(c)||''}${row(...accuser,A)}${row(...defend,B)}${(r=>r?`<ul class="qk-room">${[[r.p,r.crim?'검사':cur?.decision?'신청인 변호사':'원고 변호사',c.side?.[0]],[r.d,r.crim?'변호인':cur?.decision?'상대방 변호사':'피고 변호사',c.side?.[1]]].filter(x=>x[0]).map(([o,w,id])=>`<li><b>${w}</b> ${esc(NPC[id]?.name||'')} · ${esc(B_().say(o).split('. ')[0])}</li>`).join('')}</ul>`:'')(Q().room?.(c))}${window.VerdictMonth?.turn?.().f?.hs4&&!(S.run?.n)?'<p class="qk-first">아빠가 재판받은 시간은 4분이었습니다. 이제는 내가 판사가 되어 피고인석에 앉은 사람을 재판합니다.</p>':''}<p class="qk-ask">무엇부터 확인할까요?</p><div class="qk-opts">${L.map((o,i)=>optOf(o,i,'qkStart')).join('')}</div>`,
  `<div class="qk-foot"><button class="qk-close" data-action="qkLeave">나중에</button></div>`);
}
const optOf=(o,i,a)=>`<button class="qk-opt ${o.top?'top':''} ${o.who?'':'line'}" style="--i:${i}" data-action="${a}" data-i="${i}">${o.who?avatar(o.who):''}<span><b>${esc(o.tag)}</b><span>${esc(o.text)}</span>${o.odd?'<small>어디서 났는지 먼저 봐야 할 자료예요</small>':o.sense?'<small>말하지 않은 게 있는 눈치예요</small>':o.worth?'<small>꼭 봐야 할 자료 같아요</small>':''}</span></button>`;
/* the first three, before the doors open: the same three every time the case is read */
function first(c,t){const had=t.quick;t.quick={n:0};const L=draw(c,t);if(had)t.quick=had;else delete t.quick;return L}
function play(c,t){
 const s=t.quick,l=s.last;
 const said=l?`<div class="qk-said">${l.day?`<p class="qk-day">${esc(l.day)}</p>`:''}${l.who?face(l.who,l.name,l.role):`<p class="qk-doc"><b>${esc(l.doc)}</b>${l.got?`<small>${esc(l.got)}</small>`:''}</p>`}
  <blockquote class="t4-excerpt t4-reveal-a">${l.who&&!l.plain?'“':''}${esc(l.who&&!l.plain?String(l.text).replace(/["“]([^"”]*)["”]/g,'‘$1’'):l.text)}${l.who&&!l.plain?'”':''}</blockquote>${l.note?`<p class="qk-note"><span>${esc(l.note)}</span></p>`:''}</div>`:'<p class="qk-ask">무엇부터 확인할까요?</p>';
 let opts;
 if(s.illegal)opts=`<p class="qk-ask">법을 어기고 몰래 얻은 자료예요. 이 자료를 증거로 쓸까요?</p>${window.VerdictPrecedents?.illegal()||''}<button class="qk-opt" data-action="qkIllegal" data-v="use"><b>증거로 쓴다</b><span>진실을 밝히는 데 쓴다</span></button><button class="qk-opt" data-action="qkIllegal" data-v="exclude"><b>증거에서 뺀다</b><span>불법으로 얻은 자료라 쓰지 않는다</span></button>`;
 else if(s.n>=s.max||!s.offer.length)opts='<button class="btn primary full qk-go" data-action="qkJudge">판결한다 ▶</button>';
 else opts=s.offer.map((o,i)=>optOf(o,i,'qkPick')).join('');
 modal(plain(c.name),`${l?.j?`<i data-juice="${l.j}" hidden></i>`:''}<div class="qk-top">${pips(s)}<small>${s.n>=s.max?'다 봤어요':`${s.max-s.n}번 남음`}</small></div>${scale(c,t,s.from)}${said}<div class="qk-opts">${opts}</div>${!s.illegal&&s.n<s.max&&window.VerdictMonth?window.VerdictMonth.abilities(t):''}`,`<div class="qk-foot2">${!s.illegal&&notes(c,t).length>1?'<button class="qk-close" data-action="qkReview">본 기록 견주기</button>':''}<button class="qk-close" data-action="qkLeave">잠시 멈추기</button></div>`);
}
/* the notes that may still be believed: what the judgment itself could cite. A silence, a word taken back, a paper thrown out are not among them.
 * A trial begun before v16.2 (or in the full courtroom) has no notes: they are written up from its record */
function notes(c,t){const s=t.quick;if(!s)return [];
 if(!s.seen){s.seen=[];for(const e of t.evidence)if(e.decision==='use'||e.decision==='conditional')jot(t,'e:'+e.id,show(c,t,e));t.heard.forEach((h,i)=>{if(h.w!=='party'&&!h.silent&&t.witnesses[h.w])jot(t,'h:'+i,said(c,t,h.w,h))})}
 const ok=new Set(TP().citables(c,t).map(i=>i.key));return s.seen.filter(x=>ok.has(x.k))}
function judge(c,t){
 const s=t.quick??={n:0,max:0},N=notes(c,t);
 /* nothing that could be written in a judgment: one more look, chosen by the judge */
 if(!TP().citables(c,t).length){const L=draw(c,t);if(L.length){s.max=s.n+1;s.offer=L;s.last={doc:'아직 빈 판결문',text:'지금까지 확인한 내용만으로는 판결 이유를 쓸 수 없습니다. 하나 더 확인합니다.',side:'n',j:'order'};save();return play(c,t)}}
 const pick=N.length>1,ok=!pick||N.some(x=>x.k===s.belief);
 modal('어떤 판결을 내릴까요?',`<i data-juice="order" hidden></i>${scale(c,t)}${window.VerdictRest?.line(c.contentPack?.archetypeId||c.archetypeId,{A:NPC[c.who?.[0]]?.name,B:NPC[c.who?.[1]]?.name})||''}${pick?`<p class="qk-ask">무엇이 가장 믿을 만했나요?</p><div class="qk-notes" role="radiogroup" aria-label="가장 믿은 것">${N.map(x=>`<button type="button" role="radio" aria-checked="${s.belief===x.k}" data-action="qkBelieve" data-k="${esc(x.k)}"><b>${esc(cut(x.h,26))}</b><span>${x.w?'“':''}${esc(x.x)}${x.w?'”':''}</span></button>`).join('')}</div>`:''}${window.VerdictPrecedents?.card(c)||''}<div class="qk-opts qk-verdicts">${c.verdicts.map((o,i)=>`<button class="qk-opt big" style="--i:${i}" data-action="qkVerdict" data-id="${esc(o.id)}" ${ok?'':'disabled data-why="가장 믿을 만한 내용을 먼저 하나 고르세요."'}><span><b>${esc(Q().label(o))}</b></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="qkBack">기록 다시 보기</button>');
}
/* everything looked at so far, whole, two at a time beside each other (planner, 2026-12-30). What was thrown out or taken back is not among it */
function whole(c,t,k){const it=TP().citables(c,t).find(i=>i.key===k);if(!it)return null;if(k[0]==='e'){const e=t.evidence.find(e=>'e:'+e.id===k);return {o:it.from||'',x:it.part?it.text.split(' · '):Q().rows(c,t,e)}}const h=t.heard[+k.slice(2)];return {o:'',x:['“'+String(TP().heardText(c,t,h)).replace(/["“]([^"”]*)["”]/g,'‘$1’')+'”']}}
function review(c,t){const s=t.quick,N=notes(c,t).filter((x,i,L)=>L.findIndex(y=>y.k===x.k)===i),open=s.rv??=N.slice(-2).map(x=>x.k),L=N.map(x=>[x,whole(c,t,x.k)]).filter(x=>x[1]),up=L.filter(([x])=>open.includes(x.k)).sort((a,b)=>open.indexOf(a[0].k)-open.indexOf(b[0].k));
 modal('기록 견주어 보기',`<i data-juice="evidence" hidden></i>${up.length?`<div class="qk-two">${up.map(([x,w])=>`<article><b>${esc(x.h)}</b>${w.o?`<small>${esc(w.o)}</small>`:''}${w.x.map(l=>`<p>${esc(l)}</p>`).join('')}</article>`).join('')}</div>`:'<p class="small">아래에서 기록을 골라 펼쳐 보세요.</p>'}<h4>본 기록 ${L.length}개</h4><div class="qk-tabs">${L.map(([x])=>`<button type="button" data-action="qkOpen" data-k="${esc(x.k)}" aria-pressed="${open.includes(x.k)}">${esc(cut(x.h,24))}</button>`).join('')}</div>`,`<button class="btn primary full" data-action="${s.n>=s.max||!s.offer?.length?'qkJudge':'qkPlay'}">${s.n>=s.max||!s.offer?.length?'판결하러 간다 ▶':'돌아가기 ▶'}</button>`)}
/* was the thing that was believed true? yes · weak (it proves nothing either way) · no. With it, the paper or the words that did tell */
function belief(c,t){
 const s=t.quick,N=notes(c,t),x=N.find(v=>v.k===s?.belief)||(N.length===1?N[0]:null);if(!x)return null;const tr=t.truth,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),differs=o=>o&&typeof o==='object'&&tr in o&&Object.entries(o).some(([k,v])=>k!==tr&&!same(v,o[tr])),cur0=TP().curOf(c);
 const ev=d=>!d?'weak':d.only?'no':d.flaw&&d.flaw!=='none'?'weak':differs(d.excerpt)||differs(d.shows)?'yes':'weak';let v='weak';
 /* a paper that was ordered is kept as it arrived, in one truth's words: the case holds all three */
 if(x.k[0]==='e'){const e=t.evidence.find(e=>'e:'+e.id===x.k),f=e?.follow&&(cur0?.followUps||[]).find(f=>f.id===e.follow);v=ev(f?.evidence||TP().evDetail(c,e))}
 /* words are true when they are what really happened, whoever they were meant to help */
 else{const h=t.heard[+x.k.slice(2)],a=h&&!h.party?TP().qById(c,t,h.w,h.q)?.a:null;if(h&&h.k){const o=a&&typeof a==='object'?a:null;v=!o?h.k===tr?'yes':'no':same(o[h.k],o[tr]??o.reason)?differs({...o,[tr]:o[tr]??o.reason})?'yes':'weak':'no'}else if(h?.mode==='slip')v='no'}
 let tell=null;if(v!=='yes'){const cur=TP().curOf(c),L=[...(cur?.evidence||[]).map(d=>[d.title,d]),...(cur?.followUps||[]).filter(f=>f.evidence).map(f=>[f.evidence.title,f.evidence])].filter(([,d])=>ev(d)==='yes'&&differs(d.excerpt)),d=L[0]?.[1];if(d)tell={h:TP().tell(c,t,d.title),x:cut(TP().tell(c,t,d.excerpt[tr]),96)}}
 return {k:x.k,h:x.h,who:x.w,v,tell};
}
/* three ways to sentence, each legal for this charge */
function sentences(c,id){
 const q=Q(),opt=c.verdicts.find(o=>o.id===id),sp=q.spec(c,T().direction(opt,c.kind));if(!sp)return [];
 const base=()=>{q.setOption(c,id);const v=q.state(c);if(sp.mode==='crim')for(const a of q.addons(c))if(a.ok!==false&&!a.notice&&a.expected)v.addons[a.id]??=a.range?.[0]??1;return v},out=[];
 const add=(name,f)=>{const v=base();f(v);if(q.problems(c,v,sp).length)return;const s=q.sentence(c,sp,v);if(!out.some(o=>o.text===s.text))out.push({name,text:s.text,v:JSON.parse(JSON.stringify(v))})};
 if(sp.mode==='crim'){const v0=base(),{min,max}=q.months(sp,v0),six=n=>Math.max(min,Math.min(max,Math.round(n/6)*6));
  if(sp.ref.kind==='fine'){const r=n=>Math.max(10,Math.round(n/10)*10);add('가볍게',v=>{v.fine=r(sp.ref.lo*.6)});add('법대로',()=>{});add('무겁게',v=>{v.fine=Math.min(sp.pen.fineMax||sp.ch.fine,r(sp.ref.hi*1.5))})}
  else{if(min<=36)add('기회를 준다',v=>{v.type='suspend';v.months=six(Math.min(36,sp.ref.lo));v.susp=3});else add('가볍게',v=>{v.months=min});
   add('법대로',()=>{});if(sp.ref.hi>=180&&sp.pen.life)add('평생 가둔다',v=>{v.type='life'});else add('무겁게',v=>{v.months=six(sp.ref.hi*1.4)})}}
 else if(sp.cl.deed)add(sp.full?'모두 인정':'맞는 만큼',()=>{});
 else if(!sp.full){const cap=Math.max(10,Math.floor(sp.cl.amount*.9/10)*10),   // a part is never the whole
  r=n=>Math.max(10,Math.min(cap,Math.round(n/10)*10)),mid=(sp.ref.lo+sp.ref.hi)/2;add('적게',v=>{v.amount=r(mid*.5)});add('맞는 만큼',()=>{});add('넉넉히',v=>{v.amount=r(Math.max(sp.ref.hi,Math.min(cap,mid*1.5)))})}
 else add('모두 인정',v=>{v.remedies=q.remedies(c).map(x=>x.id)});
 if(!out.length)add('법대로',()=>{});
 return out;
}
const halfOf=(c,L)=>T().sideOf(T().direction(c.verdicts.find(o=>o.id===L[0]?.v.opt),c.kind))===.5;
function sentenceScreen(c,t,L){t.quick.sent=L;save();
 modal(crimOf(c)?'어느 정도로 처벌할까요?':'청구한 금액 중 얼마를 인정할까요?',`${crimOf(c)?window.VerdictPrecedents?.sentenceBar(c,halfOf(c,L))||'':''}<div class="qk-opts">${L.map((o,i)=>`<button class="qk-opt big" style="--i:${i}" data-action="qkSentence" data-i="${i}"><span><b>${esc(o.text.split(' · ')[0])}</b>${o.text.includes(' · ')?`<em class="qk-add">${esc(o.text.split(' · ').slice(1).join(' · '))}</em>`:''}<span>${esc(o.name)}${(x=>x?` · ${x}`:'')(crimOf(c)?window.VerdictPrecedents?.tagOf(c,halfOf(c,L),o.v):'')}</span></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="qkJudge">결론 다시 고르기</button>')}
function deliver(c,st,t,v){
 const can=()=>{const L=TP().citables(c,t),ok=L.filter(i=>!i.illegal);return ok.length?ok:L};let all=can();
 /* everything looked at was thrown out or left unanswered: the judgment still needs a line of record, so an unread paper is read into it */
 if(!all.length){const e=t.evidence.find(e=>!e.decision&&e.flawType!=='illegal')||t.evidence.find(e=>!e.decision)||t.evidence[0];if(e){Q().decide(c,t,e,'use');all=can()}}
 const side=T().sideOf(T().direction(c.verdicts.find(o=>o.id===v.opt),c.kind)),good=all.filter(i=>side>0?i.side==='p':i.side==='d');
 v.cites=[...new Set([t.quick?.belief,...(good.length?good:all).map(i=>i.key)].filter(k=>k&&all.some(i=>i.key===k)))].slice(0,8);
 while(t.daysDone<t.minDays){t.daysDone++;if(t.daysDone<t.minDays)t.day++}
 t.cards=[];Object.assign(Q().state(c),v);ui.modal=null;TP().confirm();
 if(!st.verdict)return judge(c,t);
 t.qLeft=0;delete t.quick.sent;delete t.quick.offer;delete t.quick.rv;save();ui.modal=null;window.VerdictRun.reveal(c.id);
}

/* ---------- going on from wherever the trial stands ---------- */
async function go(c){
 const st=c&&S.cases[c.id];if(!st||st.verdict)return false;
 const id=c.contentPack?.archetypeId,V=window.VerdictCurated;
 if(id&&V?.cases?.[id]&&!V.isLoaded(id)){try{await V.load(id)}catch{toast('사건 기록을 받지 못했어요. 인터넷 연결을 확인해 주세요.');return false}
  if(ui.caseId!==c.id||ui.tab!=='court')return false}   // gone elsewhere while the record was on its way
 if(!TP().curOf(c))return false;
 ui.caseId=c.id;ui.tab='court';ui.vsheet=null;const t=TP().ensure(c,st);if(!on(t))return false;
 if(window.VerdictMonth?.off()){window.VerdictMonth.tired();return true}
 const s=t.quick;if(!s&&!t.daysDone&&!t.heard.length&&window.VerdictMonth&&!window.VerdictMonth.canTry()){window.VerdictMonth.tired();return true}if(!s){if(first(c,t).length)open(c,t);else{begin(c,st,t);save();play(c,t)}}else if(s.offer)play(c,t);else judge(c,t);return true;
}
function begin(c,st,t){
 if(!t.daysDone&&t.dates?.[t.day]==null)window.VerdictMonth?.pay();t.still=true;
 if((window.VerdictMonth?.turn().st.heart||0)>=70)t.witnesses.forEach((w,i)=>{if(w.attitude==='fear')w.nerve={vague:0,slip:0}});   // people speak more easily to this judge
 if(t.dates?.[t.day]==null&&t.daysDone<t.minDays){TP().openSession(c,st);window.VerdictV6?.onSessionOpen?.(c,t)}
 TP().orders.resolve(c,t);Q().settle(c,t);t.cards=[];t.qLeft=t.qpd;t.quick={n:0,max:total(c,t),last:null};notes(c,t);t.quick.offer=draw(c,t);
}
function step(c,st,t,r){
 t.qLeft=t.qpd;   // picks are counted by t.quick, not by the day's questions
 const s=t.quick,per=Math.ceil(s.max/t.minDays);s.last=r;if(!r.ask&&!r.free)s.n++;
 if(!s.illegal&&!r.free&&s.n%per===0&&s.n<s.max){const day=turnDay(c,st,t);if(day)s.last={...r,day}}
 s.offer=draw(c,t);save();play(c,t);
}
const before=clicker;
clicker=function(e){
 const el=e.target.closest('[data-action]'),a=el?.dataset.action||'';
 if(a.startsWith('qk')){e.preventDefault();const x=x_();if(!x?.t||x.st.verdict)return;const {c,st,t}=x,s=t.quick;
  if(a==='qkGo')return void go(c);
  if(a==='qkStart'){if(s)return play(c,t);const L=first(c,t),o=L[+el.dataset.i];if(!o)return;begin(c,st,t);const r=perform(c,t,o);if(!r){save();return play(c,t)}return step(c,st,t,r)}
  if(a==='qkLeave'){save();window.VerdictMonth.hub();return}
  if(!s)return;
  if(a==='qkPick'){const o=s.offer?.[+el.dataset.i];if(!o||s.n>=s.max)return;s.from=weigh(c,t).tilt;const r=perform(c,t,o);if(!r){s.offer=draw(c,t).filter(v=>v.id!==o.id);save();return play(c,t)}return step(c,st,t,r)}
  if(a==='qkIllegal'){const e2=t.evidence.find(v=>v.id===s.illegal);s.from=weigh(c,t).tilt;delete s.illegal;if(!e2)return play(c,t);Q().decide(c,t,e2,el.dataset.v==='use'?'use':'exclude');return step(c,st,t,el.dataset.v==='use'?jot(t,'e:'+e2.id,{...show(c,t,e2),note:'나중에 문제가 될 수 있어요',j:'evidence'}):{doc:e2.title,text:'이 자료를 증거에서 빼고 판단합니다.',side:'n',j:'order'})}
  if(a==='qkAbil'){if(s.illegal||s.n>=s.max)return;s.from=weigh(c,t).tilt;const r=ability(c,t,el.dataset.k);if(r)step(c,st,t,r);return}
  if(a==='qkBack'||a==='qkReview'){s.offer??=[];if(!notes(c,t).length)return play(c,t);delete s.rv;return review(c,t)}
  if(a==='qkPlay')return play(c,t);
  if(a==='qkOpen'){const L=s.rv??=[],k=el.dataset.k,i=L.indexOf(k);i>=0?L.splice(i,1):s.rv=[...L,k].slice(-2);save();return review(c,t)}
  if(a==='qkBelieve'){s.belief=el.dataset.k;save();const y=document.querySelector('#modal-root .modal')?.scrollTop||0;judge(c,t);const m=document.querySelector('#modal-root .modal');if(m)m.scrollTop=y;return}
  if(a==='qkJudge'){if(window.VerdictRipple?.eve(c))return;return judge(c,t)}
  if(a==='qkVerdict'){const L=sentences(c,el.dataset.id);if(L.length>1)return sentenceScreen(c,t,L);if(L.length)return deliver(c,st,t,L[0].v);Q().setOption(c,el.dataset.id);return deliver(c,st,t,Q().state(c))}
  if(a==='qkSentence'){const o=s.sent?.[+el.dataset.i];if(o)deliver(c,st,t,o.v);return}
  return}
 if(a==='t4'&&el.dataset.kind==='open'){const x=x_();if(x&&on(x.t)&&!x.st.verdict){e.preventDefault();go(x.c);return}}
 const was=ui.caseId,out=before(e);
 if((a==='acceptDocket'&&ui.caseId!==was)||a==='openCase'){const x=x_();if(x&&ui.tab==='court'&&!x.st.verdict&&!ui.modal&&on(x.t))go(x.c)}
 return out};
window.VerdictQuick={judge:id=>{const c=CASES.find(c=>c.id===id),t=S.cases[id]?.trial4;if(c&&t)judge(c,t)},go,on,options,draw,weigh,belief,sentences,total,sentences};
})();
