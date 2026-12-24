/* THE VERDICT v14.2 — the season (planner, 2026-12-25, from slbcareer.com: 시즌 → 결과 → 사람들 말 → 갈림길 → 다음 시즌).
 *  season   four verdicts make half a year: a result page that counts up, then one fork with its effect said beforehand
 *  after    the people outside talk about a verdict without knowing what really happened
 *  next     one button always leads on: 결산 → 능력 → 찾아온 사람 → 다음 사건
 * Rules are pure (tests/season.test.cjs). Saved in S.half = {k,from,count,streak,mod,rows,last}. */
(root=>{
'use strict';
const LEN=4;
const name=k=>`${2027+Math.floor(k/2)}년 ${k%2?'하반기':'상반기'}`;
/* game-calendar day (0 = 2027-03-01) on which half-year k begins */
const startDay=k=>Math.round((Date.UTC(2027+Math.floor(k/2),k%2?6:0,1)-Date.UTC(2027,2,1))/864e5);
const at=day=>{let k=0;while(startDay(k+1)<=day)k++;return k};
const right=c=>(c.S||0)+(c.A||0);
function headline(c){const n=LEN,r=right(c),f=c.F||0;
 return r===n?'한 번도 틀리지 않은 반년':f===0&&r>=n-1?'흔들림 없이 지나간 반년':f>=3?'잠이 오지 않는 반년':f===2?'두 번이 마음에 걸리는 반년':r>=2&&f?'잘해 냈지만 한 번이 아픈 반년':r>=2?'제 몫을 해낸 반년':f?'아쉬움이 남은 반년':'진실이 반쯤 가려진 반년'}
/* one fork each half-year. fx is in force for the next four verdicts (career_run power(): ask·ear·paper·steady; rate·big·risk) */
const FORKS=[
 {id:'big',who:'부장판사',t:'큰 사건을 더 맡아 볼 텐가',q:'다들 피하는 사건이 두 건 있네. 자네라면 맡겨도 될 것 같은데.',a:[['맡겠습니다','큰 사건 2건 · 신뢰가 훨씬 빨리 · 틀리면 깎여요',{big:2,rate:1.3,risk:1}],['지금 사건에 집중하겠습니다','틀려도 연속이 한 번 지켜져요',{steady:1}]]},
 {id:'pace',who:'재판부 회의',t:'재판을 어떻게 이끌까요',q:'사건이 밀려 있습니다. 천천히 볼지, 빨리 끝낼지 정해야 합니다.',a:[['꼼꼼하게 본다','사건마다 한 번 더 · 신뢰는 천천히',{ask:1,rate:.85}],['빠르게 끝낸다','사건마다 한 번 덜 · 신뢰는 빨리',{ask:-1,rate:1.4}]]},
 {id:'course',who:'법원 연수원',t:'연수를 하나 고르세요',q:'자리가 하나씩 남았습니다. 둘 다는 못 듣습니다.',a:[['증인의 거짓말','숨기는 증인을 알아봐요',{ear:2}],['기록 감정','요구할 만한 자료를 짚어 줘요',{paper:1}]]},
 {id:'press',who:'기자',t:'인터뷰를 하자고 합니다',q:'판사님 재판, 요즘 말이 많더라고요. 한마디만 해 주시죠.',a:[['응한다','이름이 알려져 큰 사건 1건 · 틀리면 깎여요',{big:1,risk:1,rate:1.15}],['판결로 말하겠다','조용한 반년 · 사건마다 한 번 더',{ask:1}]]},
 {id:'junior',who:'후배 판사',t:'기록을 같이 봐 달라고 합니다',q:'선배님, 저 이 사건 며칠째 못 자고 있어요. 한 번만 봐 주세요.',a:[['밤새 같이 본다','사건마다 한 번 덜 · 요구할 자료가 보여요',{ask:-1,paper:1,ear:1}],['혼자 해내야 한다고 한다','신뢰는 빨리',{rate:1.2}]]},
 {id:'rest',who:'몸이 보내는 신호',t:'며칠째 잠을 못 잤어요',q:'눈을 감으면 피고인 얼굴이 떠오릅니다.',a:[['일주일 쉰다','틀려도 연속이 한 번 지켜져요 · 신뢰는 천천히',{steady:1,rate:.9}],['커피를 한 잔 더','사건마다 한 번 더 · 틀리면 깎여요',{ask:1,risk:1}]]},
 {id:'cold',who:'기록실',t:'낡은 상자를 발견했어요',q:'10년 전 사건 기록입니다. 아무도 다시 열어 보지 않았습니다.',a:[['밤마다 읽는다','숨기는 증인을 알아봐요 · 신뢰는 천천히',{ear:2,rate:.9}],['지금 사건이 먼저다','큰 사건 1건',{big:1}]]},
 {id:'bench',who:'동료 판사',t:'어려운 사건을 나누자고 합니다',q:'서로 자신 있는 걸 바꿔 맡죠. 전 증인 신문이 싫어요.',a:[['바꾼다','숨기는 증인을 알아봐요 · 사건마다 한 번 덜',{ear:2,ask:-1}],['내 사건은 내가','사건마다 한 번 더',{ask:1}]]}
];
const pickFork=(k,last=[])=>{const L=FORKS.filter(f=>!last.includes(f.id));return L[(k*7+3)%L.length]};
/* what people outside say. They know the sentence, never the truth; nobody here blames a victim. */
const TALK={
 yes:['당연한 결과지. 이제야 숨이 쉬어지네.','솔직히 저 증거면 나라도 유죄.','판사님 말이 짧아서 더 무서웠다.','끝까지 아니라고 하던데… 진짜면 어쩌려고.','방청석 조용해지는 거 봤음? 소름.','가족들 우는 소리가 복도까지 들렸대.','항소하겠지. 여기서 안 끝남.','오늘 뉴스 이걸로 도배되겠다.'],
 light:['이게 끝이라고? 너무 가볍다.','반성한다는 말 한마디면 되는 거야?','다시 살아 볼 기회를 준 거겠지.','집에 간다고? 오늘?','나는 이해된다. 사정을 다 들은 사람은 판사잖아.','벌이 약하면 또 한다니까.'],
 heavy:['와, 진짜 세게 나왔다.','속이 다 시원하네.','이 정도면 인생 끝난 건데.','저 판사 앞에는 서지 말자.','무거운 건 알겠는데, 만에 하나 아니면?','형량 듣고 주저앉았대.'],
 no:['그럼 누가 그랬다는 건데?','증거가 없으면 무죄지. 그게 법이잖아.','풀려나는 거 보고 채널 돌렸다.','억울했으면 얼마나 힘들었을까.','검사는 도대체 뭘 한 거야.','다음에 또 무슨 일 생기면 판사가 책임지나?','어려운 결정이었을 듯. 난 못 한다.','저 사람 이제 동네에서 어떻게 사냐.'],
 civilYes:['받을 건 받아야지.','돈보다 사과를 듣고 싶었을 텐데.','진 쪽도 할 말은 있어 보이던데.','소송 2년이면 이겨도 이긴 게 아니다.','판결문 읽어 봤는데 납득됨.','저 돈 진짜로 받을 수는 있나?'],
 civilNo:['소송 건다고 다 이기는 게 아니구나.','억울하면 증거를 모아 뒀어야지.','변호사비만 날렸네.','지고 나오는 표정 봤는데 짠했다.','말로 한 약속은 진짜 소용없네.','판사가 자료는 다 본 거 맞지?'],
 half:['반만 인정? 둘 다 화났겠다.','이런 게 제일 어려운 판결이래.','결국 아무도 안 웃었네.','양쪽 말이 다 조금씩 맞았나 봐.','애매하다. 진짜 애매해.']
};
const pool=({crim,side,type,heavy})=>side>0&&side<1?'half':crim?side<=0?'no':['suspend','fine'].includes(type)?'light':['life','death'].includes(type)||heavy?'heavy':'yes':side>0?'civilYes':'civilNo';
function talk(x,unit){const L=TALK[pool(x)].slice(),out=[];for(let i=0;i<3;i++)out.push(L.splice(Math.floor(unit(i)*L.length),1)[0]);return out}
const api={LEN,name,startDay,at,headline,FORKS,pickFork,TALK,pool,talk,right};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>root.VerdictTrialCore,cal=()=>root.VerdictCalendar;
const season=()=>S.half??={k:at(cal()?.today()||0),from:S.run?.n||0,count:{...(S.run?.count||{})},mod:{},rows:[],last:[]};
const done=()=>Math.min(LEN,(S.run?.n||0)-season().from),due=()=>!!S.run&&done()>=LEN;
const mod=k=>S.half?.mod?.[k]||0;
const plain=x=>String(x||'').replace(/\s*\(\d{4}\.\d{1,2}\.\d{1,2}\)\s*$/,'').replace(/ · [^·]+$/,'');
/* the one button that leads on */
function nextButton(){
 const [a,l]=S.ended?['finaleOpen','마지막 회고 ▶']:due()?['seasonOpen',`${name(season().k)} 결산 ▶`]:root.VerdictRun.choices().length?['powerOpen','한 단계 올랐어요 · 능력 고르기 ▶']:root.VerdictRun.due()?['echoOpen','누가 찾아왔어요 ▶']:['nextCase','다음 사건 ▶'];
 return `<button class="btn primary full" data-action="${a}">${l}</button>`}
const foot=()=>`<div class="t4-stack">${nextButton()}<button class="qk-close" data-action="dismiss">잠시 쉬기</button></div>`;

/* right after the sentence, before the truth: the order, and what people say about it */
function outside(id){
 const c=CASES.find(x=>x.id===id),st=S.cases[id],t=st?.trial4,f=t?.final;if(!f)return;const z=st.sentenced||{},side=T().sideOf(f.dir),crim=z.kind==='crim';
 const L=talk({crim,side,type:z.type,heavy:(z.months||0)>=120},i=>T().unit(t.seed+':talk:'+i));
 modal('선고했습니다',`<i data-juice="verdict" hidden></i><div class="verdict-banner se-gavel"><img class="t4-gavel" width="600" height="225" src="./art/banner-gavel.jpg" alt=""><span aria-hidden="true">선고</span></div><p class="cr-order">${esc(f.sentence||f.label)}</p>
  <p class="se-out">법정 밖에서는</p><ul class="se-talk">${L.map((x,i)=>`<li style="--i:${i}">${esc(x)}</li>`).join('')}</ul>`,
  `<button class="btn primary full" data-action="truthOpen" data-id="${esc(id)}">그날, 실제로는 ▶</button>`);
}
function settle(){
 const s=season(),r=S.run,c={};for(const g of 'SABCF')c[g]=(r.count[g]||0)-(s.count[g]||0);
 const row={k:s.k,n:LEN,right:right(c),wrong:c.F,step:r.step,line:headline(c)};
 if(s.rows.at(-1)?.k!==s.k){s.rows.push(row);s.rows=s.rows.slice(-90)}
 return row;
}
const tile=(n,l,x='')=>`<div class="${x}"><b data-count="${n}">${n}</b><small>${l}</small></div>`;
function openSeason(){
 if(!due())return;const s=season(),row=settle(),r=S.run,total=S.fates?.length||0,ch=S.fates?.slice(-LEN).filter(f=>f.tone==='bad').length||0;save();
 modal(`${name(row.k)} 결산`,`<i data-juice="season" hidden></i><p class="se-head">${esc(row.line)}</p><div class="se-tiles">${tile(row.right,'가려낸 진실','good')}${tile(row.wrong,'오판',row.wrong?'bad':'')}${tile(r.best,'최고 연속')}</div>
  <div class="cr-step"><b>${esc(root.VerdictRun.stepName(r.step))}</b><div class="cr-bar"><b style="--from:0;--to:${(r.xp/root.VerdictRun.need(r.step)).toFixed(3)}"></b></div></div>
  <p class="se-sum">지금까지 판결 <b>${r.n}</b>번, 내 판결이 바꾼 사람 <b>${total}</b>명${ch?`<br>틀린 판결로 인생이 바뀐 사람이 <b class="bad">${ch}</b>명이에요`:''}</p>`,
  `<div class="t4-stack"><button class="btn primary full" data-action="seasonFork">다음 반년으로 ▶</button><button class="qk-close" data-action="dismiss">잠시 쉬기</button>${root.VerdictFinale?.leave()||''}</div>`);
}
const forkNow=()=>{const s=season();return FORKS.find(f=>f.id===s.fork)||pickFork(s.k,s.last)};
function openFork(){
 if(!due())return;const f=forkNow();S.half.fork=f.id;save();
 modal(f.t,`<i data-juice="echo" hidden></i><p class="qk-tag se-who">${esc(f.who)}</p><blockquote class="t4-excerpt t4-reveal-a">${esc(f.q)}</blockquote><div class="qk-opts">${f.a.map(([l,e],i)=>`<button class="qk-opt" style="--i:${i}" data-action="seasonPick" data-i="${i}"><span><span>${esc(l)}</span><b>${esc(e)}</b></span></button>`).join('')}</div>`,'<p class="se-note">다음 판결 네 번 동안 그대로 가요</p>');
}
function pick(i){
 if(!due())return;const s=season(),f=forkNow(),o=f.a[i];if(!o)return;
 S.steadyUsed=Math.min(S.steadyUsed||0,S.powers?.steady||0);   // what the last half-year lent is gone with it
 s.last=[...s.last,f.id].slice(-4);s.mod={...o[2],label:o[0],effect:o[1]};delete s.fork;s.k++;s.from=S.run.n;s.count={...S.run.count};
 const d=cal();if(d)d.advanceTo(Math.max(d.today(),startDay(s.k)));   // the world moves on to the new half-year
 if(o[2].big)S.bigCase=(S.bigCase||0)+o[2].big;
 root.VerdictDocket?.sync();save();
 if(root.VerdictRun.choices().length||root.VerdictRun.due())return modal(name(s.k),`<p class="cr-result">${esc(o[1])}</p>`,foot());
 nextCase();
}
/* the next case, chosen here: a big pair first, then what is already on my desk, then the pair on the table */
function options(){
 const db=S.realtimeInbox,off=(db?.offers||[]).filter(o=>o.status==='available'&&o.options?.length),card=(o,x,i)=>({title:x.title,tag:x.tag,hook:x.logline,big:!!o.special,slot:o.slot,opt:i});
 const full=openCases().length>=(root.VerdictDocket?.MAX_ACTIVE||5),sp=!full&&off.find(o=>o.special);if(sp)return sp.options.map((x,i)=>card(sp,x,i));
 const mine=openCases().filter(c=>c.generated).map(c=>({c,on:!!S.cases[c.id].trial4?.quick,h:root.VerdictHeat?.({category:c.contentPack?.category,title:c.name,tag:c.tag})||1})).sort((a,b)=>b.on-a.on||b.h-a.h).slice(0,2)
  .map(({c,on})=>({title:plain(c.name),tag:c.tag,hook:root.VerdictSheets?.hooks?.[c.contentPack?.archetypeId]||'',big:!!c.special,id:c.id,on}));
 if(mine.length>=2||full)return mine;const pr=off.find(o=>!o.linked);return [...mine,...(pr?pr.options.map((x,i)=>card(pr,x,i)):[])];
}
function nextCase(){
 if(S.ended)return root.VerdictFinale.open();
 root.VerdictDocket?.sync();const L=options();if(!L.length){ui.modal=null;changeTab('courtList');return}
 const fill=x=>root.VerdictCurated?.fill?.(x,{A:'피고인',B:'상대방'})||x;
 modal(L.some(o=>o.big)?'큰 사건이 왔어요':'다음 사건',`<i data-juice="evidence" hidden></i>${L.some(o=>o.big)?'<p class="small se-warn">맞히면 신뢰가 크게 올라요. 틀리면 깎여요.</p>':''}<div class="qk-opts">${L.map((o,i)=>`<button class="qk-opt se-case ${o.big?'big':''}" style="--i:${i}" ${o.id?`data-action="openCase" data-id="${esc(o.id)}"`:`data-action="acceptDocket" data-slot="${esc(o.slot)}" data-opt="${o.opt}"`}><span><b>${o.big?'★ ':''}${esc(o.tag||'')}${o.on?' · 이어서':''}</b><span>${esc(o.title)}</span>${o.hook&&!/\{/.test(o.hook)?`<em>${esc(o.hook)}</em>`:''}</span></button>`).join('')}</div>`,'<button class="qk-close" data-action="dismiss">잠시 쉬기</button>');
}
/* on the list: how far into the half-year, what is in force, and the seasons so far */
function strip(){
 if(!S.run?.n)return '';const s=season(),n=done();
 return `<div class="se-strip"><b>${name(s.k)}</b><span class="qk-pips">${Array.from({length:LEN},(_,i)=>`<i class="${i<n?'':'done'}"></i>`).join('')}</span></div>${s.mod.effect?`<small class="se-mod">이번 반년 · ${esc(s.mod.effect)}</small>`:''}`}
const history=()=>{const L=(S.half?.rows||[]).slice().reverse();return L.length?`<details class="cr-more se-hist"><summary>내 기록</summary><table><thead><tr><th>반기</th><th>진실</th><th>오판</th><th></th></tr></thead><tbody>${L.map(r=>`<tr><td>${name(r.k)}</td><td>${r.right}</td><td>${r.wrong}</td><td>${esc(root.VerdictRun.stepName(r.step))}</td></tr>`).join('')}</tbody></table>${root.VerdictFinale?.leave()||''}</details>`:''};

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action;
 const go={seasonOpen:openSeason,seasonFork:openFork,seasonPick:()=>pick(+el.dataset.i),nextCase}[a];if(go){e.preventDefault();go();return}
 if(a==='acceptDocket'&&el.closest('#modal-root'))ui.modal=null;
 return before(e)};
root.VerdictSeason={...api,season,due,done,mod,nextButton,foot,outside,strip,history,nextCase,options};
})(typeof window!=='undefined'?window:globalThis);
