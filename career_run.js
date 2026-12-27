/* THE VERDICT v14.0 — the pull of one more trial (planner, 2026-12-25: 기다림 없음 · 선고 직후 진실 · 보이는 성장 · 돌아오는 세계).
 *  grade    a verdict is judged against what really happened — fairly: when everything that could be asked was asked and
 *           the record still pointed the wrong way, it is 기록의 한계, not 오판
 *  run      trust fills a bar step by step; right verdicts in a row fill it faster; each step brings a big case
 *  echoes   people come back a trial or two later because of what the judge decided, and what the judge answers matters
 * The rules are pure functions (tests/career-run.test.cjs); the rest is the screen. Everything is kept in S.run / S.echoes. */
(root=>{
'use strict';
const GRADE={S:{name:'명판결',c:'red',xp:120,line:'진실을 가려냈고, 근거도 탄탄했습니다.'},A:{name:'옳은 판결',c:'red',xp:90,line:'진실을 가려냈습니다.'},
 B:{name:'절반의 진실',c:'brass',xp:55,line:'맞은 부분도 있고 놓친 부분도 있습니다.'},C:{name:'기록의 한계',c:'brass',xp:40,line:'법정에 나온 기록이 진실과 반대쪽을 가리켰습니다.'},F:{name:'오판',c:'red',xp:20,line:'진실과 반대로 판결했습니다.'}};
const STEPS=['새내기 판사','기록을 읽는 판사','이름이 도는 판사','믿고 맡기는 판사','큰 사건을 맡는 판사','법정을 쥔 판사','모두가 지켜보는 판사','시대가 기억할 판사'];
const stepName=n=>STEPS[Math.min(n,STEPS.length)-1]+(n>STEPS.length?` ${'Ⅱ Ⅲ Ⅳ Ⅴ Ⅵ Ⅶ Ⅷ Ⅸ Ⅹ'.split(' ')[Math.min(8,Math.floor((n-STEPS.length-1)/2))]}`:'');
const need=n=>100+40*(n-1);
/* side: 1 책임 인정 · .5 일부 · -1/0 인정 안 함.  truth: did · didnt · reason.  reasonAcquits: in 'reason' the law clears the accused */
function match(side,truth,reasonAcquits){
 if(truth==='did')return side===1?'right':side===.5?'part':'wrong';
 if(truth==='didnt')return side>0?'wrong':'right';
 return reasonAcquits?(side===1?'wrong':side===.5?'part':'right'):(side===.5?'right':'part');
}
function grade({side,truth,reasonAcquits=false,skill=0,supported=false,missed=0}){
 const m=match(side,truth,reasonAcquits);
 return m==='right'?(skill>=70?'S':'A'):m==='part'?'B':supported&&!missed?'C':'F';
}
const fresh=()=>({n:0,xp:0,step:1,streak:0,best:0,last:[],count:{}});
/* one verdict: xp, streak, steps. Returns what the screen shows; `run` is updated in place. */
function advance(run,g,{special=false,rate=1,steady=false,risk=false}={}){
 const good=g==='S'||g==='A';run.n++;run.count[g]=(run.count[g]||0)+1;run.last=[...run.last,g].slice(-10);
 run.streak=good?run.streak+1:g==='C'||steady?run.streak:0;run.best=Math.max(run.best,run.streak);
 const from={step:run.step,p:run.xp/need(run.step)},xp=Math.round((GRADE[g].xp+(good?Math.min(5,run.streak-1)*15:0))*(special?1.5:1)*rate);
 run.xp=Math.max(0,run.xp+(risk&&g==='F'?-40:xp));while(run.xp>=need(run.step)){run.xp-=need(run.step);run.step++}
 return {grade:g,streak:run.streak,from,to:{step:run.step,p:run.xp/need(run.step)},up:run.step>from.step};
}
/* who comes back, and why. x: {crim, side, right:'right'|'part'|'wrong', death, jailed, a, b (can appear), roll 0..1} */
function echoKind(x){
 if(x.right==='part')return null;
 if(x.right==='wrong')return x.crim?(x.side>0?'letter':'again'):x.side>0?(x.b?'paid':null):x.a?'lost':null;
 if(x.roll>.55)return null;
 return x.crim?(x.side>0?(x.death?'family':x.b?'victim':null):'freed'):x.side>0?(x.a?'won':null):x.b?'cleared':null;
}
/* one of three at every step up; it works from the next trial on */
const POWERS={ask:{name:'집요한 질문',line:'하루에 한 번 더 물을 수 있어요.',max:2},ear:{name:'눈치',line:'무언가 숨기는 증인을 알아봐요.',max:2},paper:{name:'기록 감각',line:'요구할 만한 자료를 짚어 줘요.',max:1},
 trust:{name:'단단한 신뢰',line:'신뢰가 더 빨리 차올라요.',max:3},steady:{name:'흔들리지 않는 마음',line:'한 번 틀려도 연속이 끊기지 않아요.',max:2},big:{name:'이름값',line:'단계가 오를 때 큰 사건이 두 번 와요.',max:1}};
function draw(have,seed){const L=Object.keys(POWERS).filter(k=>(have[k]||0)<POWERS[k].max),out=[];let h=(seed*2654435761+7)>>>0;while(L.length&&out.length<3){out.push(L.splice(h%L.length,1)[0]);h=(Math.imul(h,1103515245)+12345)>>>0}return out}
/* the one life a verdict turned, in a line. m: right·part·wrong, z: how it was sentenced */
function fate({crim,side,m,z={}}){
 if(!crim)return m==='part'?{k:'A',s:'절반만 인정받았어요',tone:'mid'}:side>0?(m==='right'?{k:'A',s:'법원이 손을 들어 줬어요',tone:'good'}:{k:'B',s:'하지 않은 일의 책임을 떠안았어요',tone:'bad'}):m==='right'?{k:'B',s:'억울한 소송에서 벗어났어요',tone:'good'}:{k:'A',s:'사실대로 말했지만 졌어요',tone:'bad'};
 if(side<=0)return m==='part'?{k:'A',s:'절반만 밝혀진 채 집으로 돌아갔어요',tone:'mid'}:m==='wrong'?{k:'A',s:'죄를 짓고도 집으로 돌아갔어요',tone:'bad'}:{k:'A',s:'누명을 벗고 집으로 돌아갔어요',tone:'good'};
 const n=z.months||0,y=Math.floor(n/12),r=n%12,term=[y?y+'년':'',r?r+'개월':''].filter(Boolean).join(' '),how=z.type==='death'?'사형수가 됐어요':z.type==='life'?'평생 교도소에서 나오지 못해요':z.type==='prison'?`${term} 동안 교도소에 있어야 해요`:z.type==='suspend'?'교도소는 면했지만 전과가 남았어요':z.type==='fine'?'벌금을 내고 전과가 남았어요':'유죄 판결을 안고 살아요';
 return m==='wrong'?{k:'A',s:'하지 않은 일로 '+how,tone:'bad'}:{k:'A',s:how,tone:m==='part'?'mid':'good'};
}
const api={GRADE,STEPS,stepName,need,match,grade,fresh,advance,echoKind,fate,POWERS,draw};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const T=()=>root.VerdictTrialCore,TP=()=>root.VerdictTrialPlay;
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const run=()=>{S.run??=fresh();S.echoes??=[];S.fates??=[];S.powers??={};return S.run};
const power=k=>(S.powers?.[k]||0)+(root.VerdictSeason?.mod(k)||0)+(root.VerdictMonth?.passiveOf(k)||0)+(root.VerdictDestiny?.power?.(k)||0)+(root.VerdictCircle?.power(k)||0)+(root.VerdictGrowth?.power(k)||0);   // what was chosen for good, and for this half-year
const climbed=n=>{S.bigCase=(S.bigCase||0)+n*(S.powers?.big?2:1);S.picks=(S.picks||0)+n};
/* when there is nothing left to learn, a step up is spent on what was left behind: a wrong opened again, a hard case asked for, a week off, a junior taught */
const LATE={open:{name:'옛 기록을 다시 연다',line:'내가 틀린 판결 하나를 바로잡아요.'},hard:{name:'어려운 사건을 청한다',line:'큰 사건이 두 번 와요.'},teach:{name:'후배를 가르친다',line:'공감과 평판이 올라요.'},rest:{name:'긴 휴가를 쓴다',line:'스트레스가 크게 풀려요.'}};
const wrongs=()=>root.VerdictAgain?.wrongs?.()||[],late=()=>['open','hard','teach','rest'].filter(k=>k!=='open'||wrongs().length).slice(0,3);
const choices=()=>{if(!(S.picks>0))return [];const L=draw(S.powers||{},S.run.step*31+S.run.n+S.picks);return L.length?L:late()};
const short=c=>String(c?.name||'').replace(/\s*\(\d{4}\.\d{1,2}\.\d{1,2}\)\s*$/,'').replace(/ · [^·]+$/,'');
const sheetOf=c=>root.VerdictMatchPlay?.sheetOf?.(c);
const acquitsIn=c=>{const s=sheetOf(c),k=TP().curOf(c);if(k?.short)return !!k.reasonAcquits;return s&&!s.written?!!root.VerdictMatchPlay.reasonAcquits(s):false};
const fill=(x,c)=>root.VerdictCurated.fill(x,{A:NPC[c.who?.[0]]?.name||'당사자',B:NPC[c.who?.[1]]?.name||'상대방'}).replace(/\{case\}/g,short(c));
const stepRate=()=>(root.VerdictTraits?.knob?.(S,'rate',1)??1)*(1+.15*power('trust'))*(root.VerdictSeason?.mod('rate')||1);

/* called once, when the sentence is given */
function onVerdict(c,t,dir,skill){
 const r=run();root.VerdictSeason?.season();const st=S.cases[c.id],side=T().sideOf(dir),crim=c.kind==='criminal'&&!TP().curOf(c)?.decision;
 const missed=TP().missedOf(c,t),g0=T().gauge(t),want=crim?30:15,supported=side>0?g0.margin>=want:g0.margin<want;
 const bel=t.quick?root.VerdictQuick?.belief(c,t):null;if(bel){t.quick.why=bel;skill=bel.v==='yes'?100:Math.min(69,skill||0)}   // right for the right reason is what 명판결 means
 const ra=acquitsIn(c),g=grade({side,truth:t.truth,reasonAcquits:ra,skill,supported,missed:bel?+(bel.v!=='yes'):missed.length}),steady=power('steady')>(S.steadyUsed||0),res=advance(r,g,{special:!!c.special,rate:stepRate(),steady,risk:!!c.special||!!root.VerdictSeason?.mod('risk')});
 if(steady&&g==='F'&&r.streak>1)S.steadyUsed=(S.steadyUsed||0)+1;
 t.truthShown=true;                       // told right away now; nobody confesses it again years later
 const m=match(side,t.truth,ra),person=k=>{const id=c.who?.[k==='A'?0:1],p=sheetOf(c)?.people?.find(q=>q.key===k);return !!NPC[id]&&NPC[id].alive!==false&&(!p||/^\{/.test(p.name))&&!(k==='B'&&TP().curOf(c)?.victimless)};
 const death=(root.VerdictAgain?.harm(TP().curOf(c)?.charge?.name||`${c.tag||''} ${c.legal||''}`))==='d',kind=echoKind({crim,side,right:m,death,a:person('A'),b:person('B')&&!death,roll:T().unit(t.seed+':echo')});
 if(kind)S.echoes.push({id:c.id+':'+kind,kind,caseId:c.id,due:r.n+1+(T().unit(t.seed+':due')<.5?0:1),v:Math.floor(T().unit(t.seed+':v')*3)});
 if(res.up)climbed(res.to.step-res.from.step);    // the docket answers with a big case, and one of three powers is chosen
 const w=fate({crim,side,m,z:st.sentenced||{}});if(person(w.k)&&!(w.k==='B'&&death))S.fates.push({caseId:c.id,id:c.who[w.k==='A'?0:1],text:w.s,tone:w.tone});S.fates=S.fates.slice(-120);
 {const A=root.VerdictAgain,k=A?.kindOf({crim,side,right:m});if(k&&!(TP().curOf(c)?.victimless&&['did','loose'].includes(k))){const who=crim?'A':k==='cr'?side>0?'A':'B':side>0?'B':'A',id=person(who)&&c.who[who==='A'?0:1],z=st.sentenced||{};if(id)A.keep({k,h:crim?A.harm(`${TP().curOf(c)?.charge?.name||''} ${c.tag||''}`):'',n:NPC[id].name,t:c.name,p:id,id:c.id,j:'judge',o:side>0&&crim?['life','death'].includes(z.type)?9999:z.type==='prison'?z.months||12:0:0,b:!bel||k==='free'&&bel.v!=='yes'?'':bel.h})}}
 return {...res,truth:TP().truthText(c,t),missed,stat:root.VerdictMonth?.verdict(g)||null};
}
/* a judgment put right, by whatever road: retrial, an appeal, an old file opened again, the last night before retirement. The person goes home,
 * and nobody writes from prison about it any more */
function setRight(id,text){const st=S.cases[id],c=CASES.find(x=>x.id===id);if(!st||!c)return;run();st.corrected=true;const p=NPC[c.who?.[0]],s=(p?.custodyHistory||[]).filter(x=>x.caseId===id&&!x.releasedWeek).at(-1);if(s){s.releaseWeek=S.week;p.legalStatus='무죄 확정 · 사회 복귀'}
 S.echoes=S.echoes.filter(e=>e.done||e.caseId!==id);const f=S.fates.find(v=>v.caseId===id);if(f&&text){f.text=text;f.tone='good'}}
const due=()=>{const r=run();return S.echoes.find(e=>!e.done&&e.due<=r.n&&S.cases[e.caseId])||null};

/* ---------- pieces ---------- */
const bar=(from,to,up)=>`<div class="cr-bar" aria-hidden="true"><b class="${up?'up':''}" style="--from:${(up?0:from).toFixed(3)};--to:${to.toFixed(3)}"></b></div>`;
const flame=n=>n>=2?`<p class="cr-streak"><b>${n}</b>연속으로 진실을 가려냈어요</p>`:'';
const missedHtml=L=>L.length?`<div class="cr-missed"><b>놓친 것</b>${L.map(x=>`<div><small>${esc(x.head)}</small><p>${esc(x.text)}</p></div>`).join('')}</div>`:'';
function truthBlock(c,t){const f=t.final?.run;if(!f)return '';const G=GRADE[f.grade];
 return `<div class="cr-truth-panel"><h4>그날 실제로 있었던 일</h4><p>${esc(f.truth)}</p><p class="cr-verdictline"><b>${G.name}</b> ${G.line}</p>${missedHtml(f.missed)}</div>`}
/* the lives this judge has turned, newest first; what the judge does later rewrites the line */
const fateOf=c=>(S.fates||[]).findLast?.(f=>f.caseId===c.id);
const fateHtml=c=>{const f=fateOf(c);return f?`<div class="j-face cr-fate ${f.tone}"><span class="cv-portrait">${avatar(f.id)}</span><div><small>이 판결로</small><b>${esc(NPC[f.id]?.name||'')}</b><p>${esc(f.text)}</p></div></div>`:''};
const setFate=(c,text,tone)=>{const f=fateOf(c);if(f){f.text=text;f.tone=tone}else S.fates.push({caseId:c.id,id:c.who[0],text,tone})};
function livesCard(){const L=(S.fates||[]).filter(f=>NPC[f.id]).slice(-6).reverse();if(!L.length)return '';
 return `<section class="cr-card cr-lives"><b>내 판결이 바꾼 사람들</b>${L.map(f=>`<button type="button" data-action="npc" data-id="${esc(f.id)}" class="${f.tone}">${avatar(f.id)}<span><b>${esc(NPC[f.id].name)}</b><small>${esc(f.text)}</small></span></button>`).join('')}</section>`}
/* the second half of a verdict: what really happened, the stamp, how far it carried the judge, what was missed */
const brief=x=>{const s=String(x).split(/(?<=[.다요])\s+/).filter(Boolean),head=s.slice(0,2).join(' ');return s.length<=3?esc(x):`${esc(head)}<details class="cr-more"><summary>더 보기</summary>${esc(s.slice(2).join(' '))}</details>`};
/* what was believed, held against what was true: [the verdict was right, it was not] */
const jo=(x,a,b)=>{const c=String(x).slice(-1).charCodeAt(0)-0xAC00;return c>=0&&c<11172&&c%28?a:b};
const BELIEF={yes:[h=>`‘${h}’${jo(h,'을','를')} 믿었고, 그 말이 맞았어요.`,h=>`‘${h}’${jo(h,'은','는')} 사실이었어요. 그런데 다르게 읽었어요.`],weak:[h=>`맞혔지만 ‘${h}’만으로는 알 수 없는 일이었어요.`,h=>`‘${h}’${jo(h,'은','는')} 어느 쪽에서나 나올 수 있는 기록이었어요.`],no:[h=>`맞혔지만 믿은 건 틀렸어요. ‘${h}’${jo(h,'은','는')} 사실이 아니거나 그럴듯했을 뿐이에요.`,h=>`‘${h}’${jo(h,'을','를')} 믿었는데, 그게 함정이었어요.`]};
function reveal(id){
 const c=CASES.find(x=>x.id===id),t=S.cases[id]?.trial4,f=t?.final?.run;if(!f)return;const G=GRADE[f.grade],e=due();f.seen=true;save();
 const w=t.quick?.why,good='SA'.includes(f.grade);
 modal(t.quick?'선고했습니다':'그날, 실제로는',`${t.quick?`<div class="cr-said"><p class="cr-order">${esc(t.final.sentence||t.final.label)}</p><p class="cr-out">${esc(root.VerdictSeason.outside(id))}</p></div><h4 class="cr-day">그날, 실제로는</h4>`:''}<i data-juice="grade" data-g="${f.grade}" hidden></i><blockquote class="t4-excerpt t4-reveal-a cr-truth">${brief(f.truth)}</blockquote>
    <div class="j-stamped"><span class="j-stamp ${f.grade==='B'||f.grade==='C'?'conditional':f.grade==='F'?'exclude':'use'}" data-c="${G.c}">${G.name}</span></div><p class="cr-line">${w?BELIEF[w.v][good?0:1](esc(w.h)):G.line}</p>${w?.tell?`<div class="cr-tell"><small>갈린 곳 · ${esc(w.tell.h)}</small><p>${esc(w.tell.x)}</p></div>`:''}${f.stat?`<p class="mo-fx">${root.VerdictMonth.FXhtml(f.stat)}</p>`:''}${fateHtml(c)}
  ${flame(f.streak)}<div class="cr-step"><b>${esc(stepName(f.to.step))}</b>${bar(f.from.p,f.to.p,f.up)}<small>${f.up?`한 단계 올라섰어요. 큰 사건이 배당됩니다.`:`다음은 ‘${esc(stepName(f.to.step+1))}’`}</small></div>
  ${w?'':missedHtml(f.missed)}${root.VerdictPrecedents?.after(c,t)||''}`,
  root.VerdictSeason.foot());
}
function openPowers(){const L=choices();if(!L.length)return;
 modal('하나만 고르세요',`<i data-juice="echo" hidden></i><p class="small">${LATE[L[0]]?'배울 건 다 배웠어요. 이제 무엇을 할까요?':'다음 재판부터 바로 써요. 고르지 않은 둘은 이번엔 놓쳐요.'}</p><div class="cr-powers">${L.map((k,i)=>`<button type="button" data-action="powerPick" data-k="${k}" style="--i:${i}"><b>${(POWERS[k]||LATE[k]).name}</b><span>${k==='open'?`‘${esc(wrongs()[0].t)}’의 ${esc(wrongs()[0].n)}. 다시 열린 재판에서 바로잡아요.`:(POWERS[k]||LATE[k]).line}</span>${S.powers[k]?'<em>한 번 더</em>':''}</button>`).join('')}</div>`,'<button class="btn outline full" data-action="dismiss">나중에 고르기</button>')}
function takePower(k){if(!choices().includes(k))return;if(LATE[k]){S.picks--;const w=k==='open'?wrongs()[0]:null;let d=null;if(w)root.VerdictAgain.clear(w);else if(k==='hard')S.bigCase=(S.bigCase||0)+2;else d=root.VerdictMonth?.change(S.turn.st,k==='teach'?{heart:4,fame:3}:{stress:-30});save();
 return modal(LATE[k].name,`<i data-juice="echo" hidden></i><p class="cr-result">${w?`${esc(w.n)}의 재판이 다시 열렸어요. 판결문 첫 줄은 내가 썼어요. ‘앞선 판결은 틀렸다.’`:k==='teach'?'후배가 첫 판결문을 들고 왔어요. 빨간 줄을 열두 개 그었고, 마지막 장에는 동그라미를 쳤어요.':k==='rest'?'바다 앞 민박에서 나흘을 잤어요. 휴대폰은 서랍에 있었어요.':'배당 담당자가 두꺼운 기록 두 권을 들고 왔어요. “정말이죠?”'}</p>${d&&Object.keys(d).length?`<p class="mo-fx">${root.VerdictMonth.FXhtml(d)}</p>`:''}`,root.VerdictSeason.foot())}S.powers[k]=(S.powers[k]||0)+1;S.picks--;save();ui.modal=null;const c=CASES.find(x=>x.id===ui.caseId);
 modal(POWERS[k].name,`<i data-juice="echo" hidden></i><p class="cr-result">${POWERS[k].line}</p>`,root.VerdictSeason.foot())}
/* on the list: where I stand, and who is at the door */
function homeCard(){
 if(S.ended)return root.VerdictFinale?.endedCard()||'';if(!S.run?.n)return '';const r=run(),e=due(),dots=r.last.map(g=>`<i class="g${g}" title="${GRADE[g].name}"></i>`).join('');
 return `${e&&!root.VerdictMonth?doorCard(e):''}<section class="cr-card" aria-label="나의 신뢰">${root.VerdictSeason?.due()?root.VerdictSeason.nextButton():''}<div class="cr-top"><b>${esc(stepName(r.step))}</b><span class="cr-dots" aria-label="최근 판결">${dots}</span></div>${bar(r.xp/need(r.step),r.xp/need(r.step),false)}<small>${r.streak>=2?`${r.streak}연속으로 진실을 가려내는 중이에요`:`판결할수록 차오르고, 가득 차면 특기를 고르고 큰 사건을 맡아요`}</small>${Object.keys(S.powers||{}).length?`<p class="cr-have">${Object.entries(S.powers).map(([k,n])=>`<span>${POWERS[k].name}${n>1?' ×'+n:''}</span>`).join('')}</p>`:''}${choices().length?'<button class="btn primary full" data-action="powerOpen">특기 고르기 ▶</button>':''}${root.VerdictSeason?.strip()||''}${root.VerdictSeason?.history()||''}</section>`;
}

/* ---------- the people who come back ---------- */
const TEXT={
 letter:{t:'{A|이} 보낸 편지',who:'A',say:[['판사님, {A}입니다. 저는 하지 않았습니다. 법정에서도 그렇게 말씀드렸습니다.','안에서는 할 일이 없어서 그날을 자꾸 떠올립니다. 아무리 떠올려도 저는 안 했습니다. {A} 드림.','제가 안 했다는 걸 아는 사람이 이제 저밖에 없습니다. {A|이} 씁니다.'],['{A}입니다. 유죄라는 말이 붙고 나서 일을 못 구합니다. 저는 정말 하지 않았습니다.','벌은 받았습니다. 그런데 제가 안 한 일입니다. {A} 드림.','사람들이 저를 피합니다. 판사님은 그날 제 말을 한 마디라도 믿으셨습니까.']],
  c:[['help','재심에 쓸 기록을 찾아 준다','기록실에서 빠졌던 자료를 찾아 재심 청구서에 붙였어요.',{xp:30,integ:4,rel:15},{next:'retrial',in:2,fate:['재심을 준비하고 있어요','mid']}],['no','확정된 판결이라고 답한다','편지를 접어 서랍에 넣었어요.',{integ:-3,rel:-15},{next:'exposed',in:2,fate:['편지에 답을 받고도 억울함을 풀지 못했어요','bad']}]]},
 retrial:{t:'{A|이} 재심에서 무죄를 받았어요',who:'A',say:[['법정 문 앞에서 기다렸습니다. 고맙다는 말은 못 하겠습니다. 그래도 기록을 찾아 주신 건 알고 있습니다.','무죄라는 말을 듣는 데 이렇게 오래 걸렸습니다. 이제 집에 갑니다.','처음부터 들어 주셨으면 좋았을 겁니다. 그래도 끝까지 모른 척하지는 않으셨네요.']],press:['{case}, 재심에서 무죄','{A|이} 재심에서 무죄를 선고받았다. 1심에서 빠졌던 기록이 새로 제출됐다.'],
  c:[['ok','미안하다고 말한다','{A|은} 한참 서 있다가 고개를 숙이고 갔어요.',{xp:60,integ:3,rel:20},{fate:['재심에서 무죄를 받고 집으로 돌아갔어요','good']}]]},
 exposed:{t:'편지가 기사로 나왔어요',who:'A',say:[['기자가 물어보길래 다 말했습니다. 편지를 보냈고, 답은 확정됐다는 한 줄이었다고요.','재심을 신청했습니다. 판사님이 도와주지 않으셔서 다른 분을 찾았습니다.','저는 아직도 기다립니다. 이제 저 혼자만 아는 일은 아니지만요.']],press:['{case} 피고인 "편지에 답은 한 줄"','{A|이} 억울하다는 편지를 재판장에게 보냈으나 확정된 판결이라는 답을 받았다고 밝혔다.'],
  c:[['late','늦었지만 기록을 보낸다','기록을 보냈어요. 늦었지만 재심에는 쓸 수 있대요.',{integ:2,rel:5},{fate:['내가 보낸 기록으로 재심을 준비해요','mid']}],['quiet','아무 말도 하지 않는다','전화가 며칠 더 울리다가 멈췄어요.',{xp:-60,prof:-2,integ:-2},{fate:['내 이름을 말하며 억울함을 알리고 있어요','bad']}]]},
 again:{t:'{A|이} 다시 붙잡혔어요',who:'A',say:[['또 판사님이십니까. 이번에도 저는 할 말이 많습니다.','운이 없네요. 하필 다시 여기라니.','지난번엔 제 말을 믿어 주셨잖습니까.']],note:'‘{case}’ 재판에서 풀려난 사람입니다. 이번 사건은 다른 사건이고, 했는지 안 했는지는 증거로 다시 봐야 해요.',press:['{A|이} 다시 재판에','‘{case}’ 사건에서 풀려났던 {A|이} 다른 혐의로 붙잡혔다.'],
  c:[['take','이 재판, 내가 맡는다','',{integ:2},{take:true,fate:['내 법정에 피고인으로 다시 섰어요','mid']}],['pass','다른 재판부에 넘긴다','기록이 옆 재판부로 갔어요. 결과는 기사로 알게 되겠죠.',{integ:-1},{fate:['다른 재판부에서 또 재판을 받고 있어요','bad']}]]},
 victim:{t:'{B|이} 찾아왔어요',who:'B',say:[['그날 제 말을 끝까지 들어 주셔서 왔습니다. 요즘은 밤에 잡니다.','판결 듣고 처음으로 울었습니다. 그 말을 하고 싶었습니다.','아무도 안 믿어 줄 줄 알았어요. 고맙습니다.']],
  c:[['bow','잘 버텼다고 말해 준다','{B|은} 웃으면서 나갔어요. 처음 보는 얼굴이었어요.',{xp:20,rel:12}],['rec','기록이 말해 준 거라고 답한다','{B|은} 고개를 끄덕였어요. "그 기록을 읽어 주셨잖아요."',{xp:20,integ:2,rel:5}]]},
 family:{t:'{B}의 가족이 찾아왔어요',who:null,say:[['판결문을 영정 앞에 놓고 왔습니다. 이제 보내 줄 수 있을 것 같습니다.','돌아오지는 않지요. 그래도 누가 그랬는지는 알게 됐습니다.','{B|이} 마지막에 무슨 일을 겪었는지, 저희는 재판에서 처음 들었습니다.']],
  c:[['bow','말없이 고개를 숙인다','가족들도 고개를 숙이고 돌아갔어요.',{xp:20,integ:1}],['sit','차를 내고 이야기를 듣는다','한 시간 동안 {B|이} 어떤 사람이었는지 들었어요.',{xp:20,integ:2}]]},
 freed:{t:'{A|이} 인사하러 왔어요',who:'A',say:[['다시 출근합니다. 이거, 별건 아닌데 받아 주세요.','판사님 아니었으면 저 아직 저 안에 있습니다. 작은 선물입니다.','꼭 한번 뵙고 싶었습니다. 빈손으로 오기 뭐해서요.']],
  c:[['gift','고맙게 받는다','{A|은} 몇 번이나 인사하고 갔어요. 상자는 책상 위에 남았어요.',{integ:-5,rel:14}],['back','마음만 받는다','{A|은} 머쓱하게 웃으며 도로 들고 갔어요.',{xp:20,integ:4,rel:6}]]},
 lost:{t:'{A|이} 법원 앞에서 기다렸어요',who:'A',say:[['돈은 못 받았고 변호사비까지 물었습니다. 정말 제 말이 거짓말로 들리셨습니까.','저는 있는 그대로 말했습니다. 그런데 졌습니다. 왜 진 건지라도 알고 싶습니다.','상대는 웃으면서 나갔습니다. 저는 그날부터 잠을 못 잡니다.']],
  c:[['tell','왜 그렇게 판단했는지 설명한다','{A|은} 끝까지 들었어요. 맞다고는 하지 않았어요.',{integ:3,rel:5}],['go','할 말이 없다고 한다','{A|은} 한참 그 자리에 서 있었어요.',{integ:-2,rel:-10}]]},
 paid:{t:'{B|이} 편지를 보냈어요',who:'B',say:[['내지 않아도 될 돈을 냈습니다. 그 돈을 마련하느라 살던 집을 내놨습니다.','판결대로 다 냈습니다. 하지만 저는 그런 적이 없습니다.','돈보다 억울한 게 큽니다. 제 자료는 읽어 보셨습니까.']],
  c:[['read','기록을 다시 꺼내 읽는다','놓친 줄이 있었어요. 다음에는 놓치지 않겠다고 적어 뒀어요.',{xp:20,integ:3}],['go','편지를 돌려보낸다','봉투는 뜯지 않은 채로 돌아갔어요.',{integ:-3,rel:-10}]]},
 won:{t:'{A|이} 소식을 전해 왔어요',who:'A',say:[['돈이 들어왔습니다. 미뤄 둔 치료부터 받았어요.','이겼다고 하니까 이제야 사람들이 제 말을 믿네요.','끝까지 하길 잘했습니다. 중간에 포기하려고 했거든요.']],
  c:[['ok','다행이라고 답한다','짧은 답장이 왔어요. "네, 정말요."',{xp:15,rel:10}]]},
 cleared:{t:'{B|이} 소식을 전해 왔어요',who:'B',say:[['소송이 끝나고 나서야 밥이 넘어갑니다. 제대로 봐 주셔서 고맙습니다.','2년을 끌려다닐 줄 알았습니다. 빨리 끝내 주셔서 살았습니다.','이겼는데도 기쁘지는 않네요. 그래도 억울하지는 않습니다.']],
  c:[['ok','수고했다고 답한다','답장 끝에 웃는 얼굴이 하나 붙어 있었어요.',{xp:15,rel:10}]]}
};
const faceOf=(e,c)=>{const X=TEXT[e.kind],id=X.who==='A'?c.who[0]:X.who==='B'?c.who[1]:null;return {id,name:id?NPC[id]?.name||'':fill('{B}의 가족',c)}};
const jailed=c=>/prison|life/.test(S.cases[c.id]?.sentenced?.type||'');
const lineOf=(e,c)=>{const L=TEXT[e.kind].say;return fill((L.length>1&&!jailed(c)?L[1]:L[0])[e.v%3],c)};
function doorCard(e){const c=CASES.find(x=>x.id===e.caseId),f=faceOf(e,c);
 return `<button type="button" class="cr-door" data-action="echoOpen">${f.id?avatar(f.id):'<span class="cr-door-none" aria-hidden="true">✉</span>'}<span><small>문 앞에 누가 와 있어요</small><b>${esc(fill(TEXT[e.kind].t,c))}</b></span><em aria-hidden="true">›</em></button>`}
function openEcho(){
 const e=due();if(!e){ui.modal=null;render();return}
 const c=CASES.find(x=>x.id===e.caseId),X=TEXT[e.kind],f=faceOf(e,c);
 if(X.press&&!e.printed){e.printed=true;(S.cases[c.id].press??=[]).push({key:'echo:'+e.kind,at:Date.now(),week:S.week,frame:'그 후',title:fill(X.press[0],c),body:fill(X.press[1],c)});save()}
 modal(fill(X.t,c),`<i data-juice="echo" hidden></i>${f.id?`<div class="j-face"><span class="cv-portrait">${avatar(f.id)}</span><div><b>${esc(f.name)}</b><small>${esc(short(c))} · 내 판결 “${esc(S.cases[c.id].trial4?.final?.label||'')}”</small></div></div>`:`<p class="muted small">${esc(short(c))} · 내 판결 “${esc(S.cases[c.id].trial4?.final?.label||'')}”</p>`}
  <blockquote class="t4-excerpt t4-reveal-a">“${esc(lineOf(e,c))}”</blockquote>${X.note?`<p class="small">${esc(fill(X.note,c))}</p>`:''}
  <div class="t4-askbox">${X.c.map(([k,label])=>`<button class="t4-q" data-action="echoPick" data-k="${k}">${esc(label)}</button>`).join('')}</div>`,`<button class="btn outline full" data-action="dismiss">나중에 만나기</button>`);
}
function apply(fx,id){
 if(fx.xp){const r=run();r.xp=Math.max(0,r.xp+fx.xp);while(r.xp>=need(r.step)){r.xp-=need(r.step);r.step++;climbed(1)}}
 if(fx.integ)root.VerdictTraits?.addIntegrity?.(S,fx.integ);
 if(fx.rel&&id)S.relations[id]=Math.max(0,Math.min(100,(S.relations[id]??20)+fx.rel));
 if(fx.prof)S.professional=Math.max(0,Math.min(100,(Number(S.professional)||0)+fx.prof));
}
async function pick(k,el){
 const e=due();if(!e||el?.disabled)return;const c=CASES.find(x=>x.id===e.caseId),X=TEXT[e.kind],o=X.c.find(v=>v[0]===k);if(!o)return;const f=faceOf(e,c),after=o[4]||{};
 if(after.take){el.disabled=true;el.textContent='기록을 넘겨받는 중…';let n=null;try{n=await bringBack(c)}catch(err){console.warn('return case',err)}
  if(!n){e.done=true;apply(o[3],f.id);save();return result(c,'이번 사건은 다른 재판부에 먼저 배당됐어요. 대신 결과를 알려 주기로 했어요.')}
  e.done=true;apply(o[3],f.id);setFate(c,...after.fate);ui.modal=null;ui.caseId=n.id;ui.t4tab='case';save();changeTab('court');toast(`${f.name} 사건을 맡았어요`);TP()?.start?.();return}
 e.done=true;e.pick=k;apply(o[3],f.id);
 if(e.kind==='retrial'){setRight(c.id);root.VerdictAgain?.righted(c.id)}
 if(after.next)S.echoes.push({id:c.id+':'+after.next,kind:after.next,caseId:c.id,due:run().n+after.in,v:e.v});
 if(f.id&&typeof remember==='function')remember(f.id,'다시 만남',fill(o[2],c),c.id);
 if(after.fate)setFate(c,...after.fate);
 save();result(c,fill(o[2],c));
}
function result(c,text){modal('그 뒤',`<p class="cr-result">${esc(text)}</p>`,root.VerdictSeason.foot())}

/* the freed defendant in a new, separate case: a case whose accused is about the same age, and may be of this sex */
async function bringBack(prior){
 const p=NPC[prior.who[0]],V=root.VerdictCurated;if(!p||p.alive===false||!V)return null;
 if(openCases().length>=(root.VerdictDocket?.MAX_ACTIVE||5)+1)return null;
 const age=year()-(p.bornYear||year()-40),man=/남/.test(p.gender||''),pool=root.VerdictDocket.freshPool().filter(x=>x.a.kind==='criminal'&&!V.cases[x.a.id]?.charge?.written&&root.VerdictSheets?.cases?.[x.a.id]&&!root.VerdictSheets.cases[x.a.id].written&&(man||x.a.category!=='sexual')).sort((a,b)=>(root.VerdictHeat?.(b.a)||1)-(root.VerdictHeat?.(a.a)||1)).slice(0,14);
 await V.loadMany(pool.map(x=>x.a.id));
 const fit=pool.map(x=>{const q=root.VerdictSheets.cases[x.a.id]?.people?.find(v=>v.key==='A');return q&&/^\{/.test(q.name)&&(!q.sex||q.sex===(man?'남':'여'))?{x,d:Math.abs((+q.age||40)-age)}:null}).filter(v=>v&&v.d<=6).sort((a,b)=>a.d-b.d)[0];
 if(!fit)return null;const c=createGeneratedCase(fit.x,null,prior);if(!c)return null;
 c.special=true;c.returned=prior.id;return c;
}

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action;
 if(a==='truthOpen'){e.preventDefault();reveal(el.dataset.id);return}
 if(a==='powerOpen'){e.preventDefault();openPowers();return}
 if(a==='powerPick'){e.preventDefault();takePower(el.dataset.k);return}
 if(a==='echoOpen'){e.preventDefault();openEcho();return}
 if(a==='echoPick'){e.preventDefault();pick(el.dataset.k,el);return}
 return before(e)};
root.VerdictRun={on:()=>!!(S.run?.n||S.turn?.wk?.on),...api,livesCard,power,choices,setRight,onVerdict,reveal,homeCard,truthBlock,due,openEcho,pick,bringBack,TEXT};
})(typeof window!=='undefined'?window:globalThis);
