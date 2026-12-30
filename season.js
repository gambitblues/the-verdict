/* THE VERDICT v14.2 — the season (planner, 2026-12-25, from slbcareer.com: 시즌 → 결과 → 사람들 말 → 갈림길 → 다음 시즌).
 *  season   half a year of the game calendar (month.js turns the months): a result page that counts up, then one fork with its effect said beforehand
 *  after    the people outside talk about a verdict without knowing what really happened
 *  next     one button always leads on: 결산 → 능력 → 찾아온 사람 → 다음 사건
 * Rules are pure (tests/season.test.cjs). Saved in S.half = {k,from,count,streak,mod,rows,last}. */
(root=>{
'use strict';
const name=k=>`${2012+Math.floor(k/2)}년 ${k%2?'하반기':'상반기'}`;
/* game-calendar day (0 = 2012-03-01) on which half-year k begins */
const startDay=k=>Math.round((Date.UTC(2012+Math.floor(k/2),k%2?6:0,1)-Date.UTC(2012,2,1))/864e5);
const at=day=>{let k=0;while(startDay(k+1)<=day)k++;return k};
const right=c=>(c.S||0)+(c.A||0);
function headline(c){const n=Object.values(c).reduce((a,b)=>a+b,0),r=right(c),f=c.F||0;if(!n)return '법정을 비운 반년';
 return r===n&&n>1?'한 번도 틀리지 않은 반년':f===0&&r>=n-1?'꾸준히 잘해 낸 반년':f>=3?'잠이 오지 않는 반년':f===2?'두 번의 오판이 남은 반년':r>=2&&f?'한 번의 오판이 아쉬운 반년':r>=2?'제 몫을 해낸 반년':f?'아쉬움이 남은 반년':'진실을 반쯤 밝힌 반년'}
/* one fork each half-year. fx is in force for the next four verdicts (career_run power(): ask·ear·paper·steady; rate·big·risk) */
const FORKS=[
 {id:'big',who:'부장판사',t:'큰 사건을 더 맡아 볼 텐가',q:'다들 피하는 사건이 두 건 있네. 자네라면 맡겨도 될 것 같은데.',a:[['맡겠습니다','큰 사건 2건 · 신뢰가 훨씬 빨리 · 틀리면 깎여요',{big:2,rate:1.3,risk:1}],['지금 사건에 집중하겠습니다','틀려도 연속이 한 번 지켜져요',{steady:1}]]},
 {id:'pace',who:'재판부 회의',t:'재판을 어떻게 이끌까요',q:'사건이 밀려 있습니다. 천천히 볼지, 빨리 끝낼지 정해야 합니다.',a:[['꼼꼼하게 본다','사건마다 한 번 더 · 신뢰는 천천히',{ask:1,rate:.85}],['빠르게 끝낸다','사건마다 한 번 덜 · 신뢰는 빨리',{ask:-1,rate:1.4}]]},
 {id:'course',who:'법원 연수원',t:'연수를 하나 고르세요',q:'자리가 하나씩 남았습니다. 둘 다는 못 듣습니다.',a:[['증인의 거짓말','숨기는 증인을 알아봐요',{ear:2}],['기록 감정','요구할 만한 자료를 짚어 줘요',{paper:1}]]},
 {id:'press',who:'기자',t:'인터뷰를 하자고 합니다',q:'판사님 재판, 요즘 말이 많더라고요. 한마디만 해 주시죠.',a:[['응한다','이름이 알려져 큰 사건 1건 · 틀리면 깎여요',{big:1,risk:1,rate:1.15}],['판결로 말하겠다','조용한 반년 · 사건마다 한 번 더',{ask:1}]]},
 {id:'junior',who:'후배 판사',t:'기록을 같이 봐 달라고 합니다',q:'선배님, 저 이 사건 며칠째 못 자고 있어요. 한 번만 봐 주세요.',a:[['밤새 같이 본다','사건마다 한 번 덜 · 요구할 자료가 보여요',{ask:-1,paper:1,ear:1}],['혼자 해내야 한다고 한다','신뢰는 빨리',{rate:1.2}]]},
 {id:'rest',who:'몸이 보내는 신호',t:'며칠째 잠을 못 잤어요',q:'눈을 감으면 피고인 얼굴이 떠오릅니다.',a:[['일주일 쉰다','틀려도 연속이 한 번 지켜져요 · 신뢰는 천천히',{steady:1,rate:.9}],['커피를 한 잔 더','사건마다 한 번 더 · 틀리면 깎여요',{ask:1,risk:1}]]},
 {id:'cold',who:'기록실',t:'낡은 상자를 발견했어요',q:'10년 전 사건 기록입니다. 아무도 다시 열어 보지 않았습니다.',a:[['밤마다 읽는다','숨기는 증인을 알아봐요 · 신뢰는 천천히',{ear:2,rate:.9}],['지금 사건이 먼저다','큰 사건 1건',{big:1}]]},
 {id:'students',who:'고등학교 선생님',t:'학생들이 재판을 보러 옵니다',q:'서른 명이 맨 뒷줄에 앉을 거예요. 끝나고 질문도 받아 주실 수 있나요?',a:[['질문을 다 받는다','신뢰는 빨리 · 사건마다 한 번 덜',{rate:1.3,ask:-1}],['재판만 보여 준다','사건마다 한 번 더 · 신뢰는 천천히',{ask:1,rate:.9}]]},
 {id:'site',who:'실무관',t:'사건이 난 곳이 멉니다',q:'차로 왕복 네 시간이에요. 사진만 보셔도 되긴 해요.',a:[['직접 가 본다','요구할 만한 자료를 짚어 줘요 · 사건마다 한 번 덜',{paper:1,ask:-1}],['사진을 크게 뽑아 본다','사건마다 한 번 더 · 신뢰는 천천히',{ask:1,rate:.85}]]},
 {id:'interp',who:'통역인',t:'빠뜨린 말이 있는 것 같습니다',q:'증인이 한 말과 제가 옮긴 말이 조금 달라요. 다시 할까요?',a:[['처음부터 다시 듣는다','숨기는 증인을 알아봐요 · 신뢰는 천천히',{ear:2,rate:.9}],['고친 부분만 듣는다','신뢰는 빨리',{rate:1.2}]]},
 {id:'prison',who:'교도소에서 온 편지',t:'제 사건을 다시 봐 주세요',q:'봉투가 벌써 열두 장째입니다. 글씨가 점점 작아집니다.',a:[['끝까지 읽는다','틀려도 연속이 한 번 지켜져요 · 신뢰는 천천히',{steady:1,rate:.9}],['담당 재판부로 보낸다','큰 사건 1건',{big:1}]]},
 {id:'late',who:'법원장',t:'판결이 늦다는 말이 들려요',q:'내용은 좋다고들 해. 그런데 다들 너무 오래 기다린다더군.',a:[['날짜를 정해 놓고 쓴다','신뢰는 빨리 · 틀리면 깎여요',{rate:1.4,risk:1}],['걸릴 만큼 걸린다','사건마다 한 번 더 · 신뢰는 천천히',{ask:1,rate:.85}]]},
 {id:'tape',who:'속기사',t:'녹음을 다시 들어 보시겠어요',q:'글로 적으면 빠지는 게 있어요. 한숨 같은 거요.',a:[['녹음을 다시 듣는다','숨기는 증인을 알아봐요 · 사건마다 한 번 덜',{ear:2,ask:-1}],['글로 읽는다','요구할 만한 자료를 짚어 줘요',{paper:1}]]},
 {id:'draft',from:2027,who:'판결문 쓰는 프로그램',t:'초안을 대신 써 준답니다',q:'오늘 사건 넷의 초안이 벌써 화면에 떠 있습니다. 확인 단추가 깜빡입니다.',a:[['초안을 고쳐서 쓴다','신뢰는 빨리 · 틀리면 깎여요',{rate:1.4,risk:1}],['처음부터 내가 쓴다','틀려도 연속이 한 번 지켜져요',{steady:1}]]},
 {id:'screen',from:2032,who:'화면 속 증인',t:'증인이 다른 나라에 있습니다',q:'화면이 한 박자씩 늦습니다. 법정에 부르면 두 달이 걸립니다.',a:[['법정으로 부른다','숨기는 증인을 알아봐요 · 신뢰는 천천히',{ear:2,rate:.9}],['화면으로 듣는다','신뢰는 빨리',{rate:1.2}]]},
 {id:'bench',who:'동료 판사',t:'어려운 사건을 나누자고 합니다',q:'서로 자신 있는 걸 바꿔 맡죠. 전 증인 신문이 싫어요.',a:[['바꾼다','숨기는 증인을 알아봐요 · 사건마다 한 번 덜',{ear:2,ask:-1}],['내 사건은 내가','사건마다 한 번 더',{ask:1}]]}
];
/* v16.15 what the last half-year was like decides whether anything is asked, and what (planner: "아주좋아" to "판사로 살면 누구나 똑같이 79번 고릅니다"):
 *  wrong  two verdicts or more that were wrong · tired  the body gives in · hot  everything right, four or more · calm  now and then, whatever is next
 * x: {n verdicts, right, wrong, stress, hp, k, asked: the half-year last asked in} */
const WHY={wrong:['pace','junior','tape','cold','interp','site','prison'],tired:['rest','bench','late','screen'],hot:['big','press','students','course','draft']};
const why=x=>x.wrong>=2?'wrong':x.k-(x.asked??-9)<2?null:x.stress>=62||x.hp<40?'tired':x.right>=4&&!x.wrong?'hot':x.k-(x.asked??-9)>=3&&x.n>0?'calm':null;
const LEAD={wrong:['지난번 그 사건들, 기록을 조금 더 볼 시간이 있었으면 어땠을까요.','틀린 판결문 두 장이 아직 책상 위에 있습니다.','복도에서 지난 판결 얘기를 하다가 내가 지나가자 다들 말을 멈췄습니다.'],tired:['요즘 거울을 보면 눈 밑이 까맣습니다.','점심을 거른 날이 먹은 날보다 많습니다.','계단을 오르다 두 번 쉬었습니다.'],hot:['반년 동안 한 번도 틀리지 않았다는 말이 법원에 돌았습니다.','요즘 내 이름을 먼저 꺼내는 사람이 늘었습니다.','옆 재판부에서 내 판결문을 빌려 갔습니다.']};
const pickFork=(k,last=[],w)=>{const ok=f=>!last.includes(f.id)&&(!f.from||2012+k/2>=f.from),own=WHY[w]&&FORKS.filter(f=>WHY[w].includes(f.id)&&ok(f)),L=own?.length?own:FORKS.filter(ok);return L[((k*7+3)%L.length+L.length)%L.length]};
/* what people outside say. They know the sentence, never the truth; nobody here blames a victim. */
const TALK={
 yes:['당연한 결과지. 이제야 숨이 쉬어지네.','솔직히 저 증거면 나라도 유죄.','판사님 말이 짧아서 더 무서웠다.','끝까지 자기가 안 했다고 하던데… 그 말이 진짜면 어쩌려고.','방청석 조용해지는 거 봤음? 소름.','가족들 우는 소리가 복도까지 들렸대.','항소하겠지. 여기서 안 끝남.','오늘 뉴스 이걸로 도배되겠다.'],
 light:['이게 끝이라고? 너무 가볍다.','반성한다는 말 한마디면 되는 거야?','다시 살아 볼 기회를 준 거겠지.','집에 간다고? 오늘?','나는 이해된다. 사정을 다 들은 사람은 판사잖아.','벌이 약하면 또 한다니까.'],
 heavy:['와, 진짜 세게 나왔다.','속이 다 시원하네.','이 정도면 인생 끝난 건데.','저 판사 앞에는 서지 말자.','벌이 무거운데, 만에 하나 저 사람이 범인이 아니면?','형량 듣고 주저앉았대.'],
 no:['그럼 누가 그랬다는 건데?','증거가 없으면 무죄지. 그게 법이잖아.','풀려나는 거 보고 채널 돌렸다.','억울했으면 얼마나 힘들었을까.','검사는 도대체 뭘 한 거야.','다음에 또 무슨 일 생기면 판사가 책임지나?','어려운 결정이었을 듯. 난 못 한다.','저 사람 이제 동네에서 어떻게 사냐.'],
 civilYes:['받아야 할 돈은 받아야지.','돈보다 사과를 듣고 싶었을 텐데.','진 쪽도 할 말은 있어 보이던데.','소송 2년이면 이겨도 이긴 게 아니다.','판결문 읽어 봤는데 납득됨.','저 돈 진짜로 받을 수는 있나?'],
 civilNo:['소송 건다고 다 이기는 게 아니구나.','증거가 더 있었으면 결과가 달라졌을까?','변호사비만 날렸네.','지고 나오는 표정 봤는데 짠했다.','말로 한 약속은 진짜 소용없네.','판사가 자료는 다 본 거 맞지?'],
 half:['반만 인정? 둘 다 화났겠다.','이런 게 제일 어려운 판결이래.','결국 아무도 안 웃었네.','양쪽 말이 다 조금씩 맞았나 봐.','애매하다. 진짜 애매해.']
};
const pool=({crim,side,type,heavy})=>side>0&&side<1?'half':crim?side<=0?'no':['suspend','fine'].includes(type)?'light':['life','death'].includes(type)||heavy?'heavy':'yes':side>0?'civilYes':'civilNo';
function talk(x,unit){const L=TALK[pool(x)].slice(),out=[];for(let i=0;i<3;i++)out.push(L.splice(Math.floor(unit(i)*L.length),1)[0]);return out}
const api={name,startDay,at,headline,FORKS,pickFork,why,WHY,LEAD,TALK,pool,talk,right};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>root.VerdictTrialCore,cal=()=>root.VerdictCalendar;
const season=()=>S.half??={k:at(cal()?.today()||0),from:S.run?.n||0,count:{...(S.run?.count||{})},mod:{},rows:[],last:[]};
const done=()=>(S.run?.n||0)-season().from,due=()=>!!S.run?.n&&!S.ended&&!S.turn?.d?.out&&season().k<at(cal()?.today()||0);
const mod=k=>due()?0:S.half?.mod?.[k]||0;   // what was lent for half a year ends with it, reckoned or not
const plain=x=>String(x||'').replace(/\s*\(\d{4}\.\d{1,2}\.\d{1,2}\)\s*$/,'').replace(/ · [^·]+$/,'');
/* the one button that leads on */
function nextButton(){
 const [a,l]=S.ended?['finaleOpen','마지막 회고 ▶']:due()?['seasonOpen',`${name(season().k)} 결산 ▶`]:root.VerdictRun.choices().length?['powerOpen','한 단계 올랐어요 · 특기 고르기 ▶']:root.VerdictRun.due()?['echoOpen','누가 찾아왔어요 ▶']:['hubGo','집무실로 ▶'];
 return `<button class="btn primary full" data-action="${a}">${l}</button>`}
const foot=()=>`<div class="t4-stack">${nextButton()}<button class="qk-close" data-action="dismiss">잠시 쉬기</button></div>`;

/* a case the whole country watches (fam-) has louder voices; still nobody out there knows the truth */
const LOUD={yes:['역 대합실 화면 앞에 사람들이 서서 선고를 끝까지 들었답니다.','내일 신문 1면은 정해졌네.','서명 운동에 이름 쓴 보람이 있다.'],light:['이 나라 법이 이것밖에 안 되냐고 다들 난리야.','판사 이름이 검색어 맨 위에 있던데.','법원 게시판이 멈췄대.'],heavy:['법원 앞에서 박수가 나왔대.','앞으로 비슷한 사건은 다 이 판결을 볼 거야.','뉴스 속보 두 줄로 나왔어.'],no:['법원 앞에 천막이 섰대.','온 나라가 유죄라는데 혼자 아니라고 한 거잖아. 겁도 없나 봐.','판결문을 읽고 나니 할 말이 없더라.'],civ:['이제 비슷한 소송이 줄줄이 나오겠지.','퇴근길 라디오에서 이 판결 얘기만 했어.','법원 앞에 방송국 차가 일곱 대나 왔대.']};
/* one voice from outside the courtroom, on the same page as the truth */
function outside(id){
 const st=S.cases[id],t=st?.trial4,f=t?.final;if(!f)return '';const z=st.sentenced||{},side=T().sideOf(f.dir),crim=z.kind==='crim';
 if(/^fam-/.test(id)){const L=LOUD[!crim?'civ':side<=0?'no':(z.months||0)>=120?'heavy':z.type==='prison'||z.type==='life'||z.type==='death'?'yes':'light'];return L[Math.floor(T().unit(t.seed+':loud')*L.length)]}
 return talk({crim,side,type:z.type,heavy:(z.months||0)>=120},i=>T().unit(t.seed+':talk:'+i))[0]}
function settle(){
 const s=season(),r=S.run,c={};for(const g of 'SABCF')c[g]=(r.count[g]||0)-(s.count[g]||0);
 const row={k:s.k,n:done(),right:right(c),wrong:c.F,step:r.step,line:headline(c)};
 if(s.rows.at(-1)?.k!==s.k){s.rows.push(row);s.rows=s.rows.slice(-90)}
 return row;
}
const tile=(n,l,x='')=>`<div class="${x}"><b data-count="${n}">${n}</b><small>${l}</small></div>`;
/* the question of this half-year, or none; settled once, so the page can be closed and opened again */
function ask(row){const s=season(),t=S.turn;if(s.fork!==undefined)return s.fork;const w=why({...row,stress:t?.st?.stress||0,hp:t?.hp??85,asked:s.asked});s.why=w||null;return s.fork=w?pickFork(s.k,s.last,w).id:null}
function openSeason(){
 if(!due())return;const s=season(),row=settle(),f=FORKS.find(f=>f.id===ask(row)),r=S.run,total=S.fates?.length||0,ch=(row.n?S.fates?.slice(-row.n)||[]:[]).filter(f=>f.tone==='bad').length||0,lead=LEAD[s.why];save();
 modal(`${name(row.k)} 결산`,`<i data-juice="season" hidden></i><p class="se-head">${esc(row.line)}</p><div class="se-tiles">${tile(row.right,'가려낸 진실','good')}${tile(row.wrong,'오판',row.wrong?'bad':'')}${tile(r.best,'최고 연속')}</div>
  <div class="cr-step"><b>${esc(root.VerdictRun.stepName(r.step))}</b><div class="cr-bar"><b style="--from:0;--to:${(r.xp/root.VerdictRun.need(r.step)).toFixed(3)}"></b></div></div>
  <p class="se-sum">판결 <b>${r.n}</b>번, 바뀐 사람 <b>${total}</b>명${ch?` · 잘못된 판결로 삶이 바뀐 사람 <b class="bad">${ch}</b>명`:''}</p>${f?`<div class="se-fork">${lead?`<p class="fi-lead">${esc(lead[row.k%lead.length])}</p>`:''}<p class="qk-tag se-who">${esc(f.who)}</p><p class="fi-lead">${esc(f.q)}</p><div class="qk-opts">${f.a.map(([l,e],i)=>`<button class="qk-opt" style="--i:${i}" data-action="seasonPick" data-i="${i}"><span><span>${esc(l)}</span><b>${esc(e)}</b></span></button>`).join('')}</div></div>`:''}`,`<div class="t4-stack">${f?'<p class="se-note">이번에 고르면 다음 반년 동안 바꿀 수 없어요</p>':'<button class="btn primary full" data-action="seasonNext">다음 반년으로 ▶</button>'}${root.VerdictFinale?.leave()||''}</div>`);
}
/* i: which answer, or none when nothing was asked. It leads straight on: what was chosen was already read on the button */
function pick(i){
 if(!due())return;const s=season(),f=FORKS.find(f=>f.id===s.fork),o=i==null?null:f?.a[i];if(i!=null&&!o||i==null&&f)return;
 S.steadyUsed=Math.min(S.steadyUsed||0,S.powers?.steady||0);   // what the last half-year lent is gone with it
 if(o){s.last=[...s.last,f.id].slice(-4);s.asked=s.k;s.mod={...o[2],label:o[0],effect:o[1]}}else s.mod={};delete s.fork;delete s.why;s.k=at(cal()?.today()||0);s.from=S.run.n;s.count={...S.run.count};
 if(o?.[2].big)S.bigCase=(S.bigCase||0)+o[2].big;
 root.VerdictDocket?.sync();save();ui.modal=null;
 const b=document.createElement('div');b.innerHTML=nextButton();const e=b.firstElementChild;document.body.append(b);e.click();b.remove();if(o)toast(o[1]);
}
/* the next case, chosen here: a big pair first, then what is already on my desk, then the pair on the table */
function options(){
 const db=S.realtimeInbox,off=(db?.offers||[]).filter(o=>o.status==='available'&&o.options?.length),card=(o,x,i)=>({title:x.title,tag:x.tag,hook:x.logline,big:!!o.special,slot:o.slot,opt:i,arch:x.archetypeId||''});
 const full=openCases().length>=(root.VerdictDocket?.MAX_ACTIVE||5),sp=!full&&off.find(o=>o.special);if(sp)return sp.options.map((x,i)=>card(sp,x,i));
 const mine=openCases().filter(c=>c.generated).map(c=>({c,on:!!S.cases[c.id].trial4?.quick,h:root.VerdictHeat?.({category:c.contentPack?.category,title:c.name,tag:c.tag})||1})).sort((a,b)=>b.on-a.on||b.h-a.h).slice(0,2)
  .map(({c,on})=>({title:plain(c.name),tag:c.tag,hook:root.VerdictSheets?.hooks?.[c.contentPack?.archetypeId]||'',big:!!c.special,id:c.id,on}));
 if(mine.length>=2||full)return mine;const pr=off.find(o=>!o.linked);return [...mine,...(pr?pr.options.map((x,i)=>card(pr,x,i)):[])];
}
function nextCase(){
 if(S.ended)return root.VerdictFinale.open();if(S.turn?.d?.out)return root.VerdictMonth.hub();if(due())return openSeason();
 root.VerdictDocket?.sync();const L=options();if(!L.length){ui.modal=null;changeTab('courtList');return}
 modal(L.some(o=>o.big)?'큰 사건이 왔어요':'다음 사건',`<i data-juice="evidence" hidden></i>${L.some(o=>o.big)?'':''}<div class="qk-opts">${L.map((o,i)=>`<button class="qk-opt se-case ${o.big?'big':''}" style="--i:${i}" ${o.id?`data-action="openCase" data-id="${esc(o.id)}"`:`data-action="acceptDocket" data-slot="${esc(o.slot)}" data-opt="${o.opt}" data-arch="${esc(o.arch)}"`}><span><b>${o.big?'★ ':''}${esc(o.tag||'')}${o.on?' · 이어서':''}</b><span>${esc(o.title)}</span>${o.hook&&!/\{/.test(o.hook)?`<em>${esc(o.hook)}</em>`:''}</span></button>`).join('')}</div>`,'<button class="qk-close" data-action="dismiss">잠시 쉬기</button>');
}
/* on the list: how far into the half-year, what is in force, and the seasons so far */
function strip(){
 if(!S.run?.n)return '';const s=season(),n=done();
 return `<div class="se-strip"><b>${name(s.k)}</b><span>판결 ${n}번</span></div>${s.mod.effect?`<small class="se-mod">이번 반년 · ${esc(s.mod.effect)}</small>`:''}`}
const history=()=>{const L=(S.half?.rows||[]).slice().reverse();return L.length?`<details class="cr-more se-hist"><summary>내 기록</summary><table><thead><tr><th>반기</th><th>진실</th><th>오판</th><th></th></tr></thead><tbody>${L.map(r=>`<tr><td>${name(r.k)}</td><td>${r.right}</td><td>${r.wrong}</td><td>${esc(root.VerdictRun.stepName(r.step))}</td></tr>`).join('')}</tbody></table>${root.VerdictFinale?.leave()||''}</details>`:''};

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action;
 const go={seasonOpen:openSeason,seasonPick:()=>pick(+el.dataset.i),seasonNext:()=>pick(null),nextCase}[a];if(go){e.preventDefault();go();return}
 if(a==='acceptDocket'&&el.closest('#modal-root'))ui.modal=null;
 return before(e)};
root.VerdictSeason={...api,openSeason,season,due,done,mod,nextButton,foot,outside,strip,history,nextCase,options};
})(typeof window!=='undefined'?window:globalThis);
