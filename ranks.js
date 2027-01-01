/* THE VERDICT v17.2 — one pipeline for getting on (planner, 2026-12-30: "3가지 메인직업의 승진이나 연봉체계도 확실히 파이프라인 잡아줘").
 *  a year's work → a REVIEW (four marks) → money at the end of January (BONUS, months of pay) and a word at the next promotion (destiny.js reasons)
 *  three top marks in a row → a year or two sooner (fast) · two bottom marks in a row → left out for a year (out)
 * The rungs are destiny.js BENCH/OUT, the pay is work.js PAY; this file holds what joins them. Pure rules first (tests/ranks.test.cjs lives four hundred lives in every job).
 * Saved in S.turn.d.rk = {y:[[year, mark, bonus]], at:{n,right,wrong}, warn} */
(root=>{
'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const MARK=['아쉬움','보통','우수','매우 우수'];
/* what each work looks at: [the ability, how it is said] */
const LOOK={judge:['law','진실을 가려낸 판결','법리'],pros:['insight','맞게 처리한 사건','통찰'],law:['law','이긴 사건','법리'],solo:['fame','이긴 사건','평판'],corp:['law','맞게 본 계약과 사건','법리'],pub:['heart','지켜 낸 피고인','공감']};
/* months of pay, by mark. Civil servants a little, towers a lot, one's own office what is left in the till */
const BONUS={judge:[0,.4,.9,1.6],pros:[0,.4,.9,1.6],law:[0,.8,1.8,3.2],solo:[0,.6,1.4,2.4],corp:[0,.6,1.4,2.4],pub:[0,.3,.7,1.2]};
const has=k=>!!LOOK[k];
/* x: {n, right, wrong} of this year · main ability · disc: punished this year */
function score({n=0,right=0,wrong=0,main=50,disc=false}){return Math.round((n?(right-wrong*1.1)/Math.max(4,n)*52:0)+Math.min(10,n)*2.2+(main-45)*.42-(disc?40:0))}
/* where the four marks are cut: each work against its own (tests/balance.cjs): one in eight falls short, one in seven is the best */
const CUT={judge:[43,63,75],pros:[41,61,75],law:[25,47,63],solo:[14,37,55],corp:[20,38,52],pub:[20,38,52]};
const mark=(s,k='judge')=>{const c=CUT[k]||CUT.judge;return s>=c[2]?3:s>=c[1]?2:s>=c[0]?1:0};
const recent=(rk,n=3)=>(rk?.y||[]).slice(-n).map(r=>r[1]);
/* a word at the promotion: -11 to +11 */
const word=rk=>{const L=recent(rk);const v=L.reduce((a,b)=>a+b,0)/L.length-1.5;return L.length<2?0:Math.round(v*(v<-.6?16:5))};   // a poor stretch weighs, an ordinary one hardly
const fast=(rk,rung)=>{const L=recent(rk);return L.length===3&&L.every(v=>v===3)?rung<=2?2:1:0},left=rk=>{const L=recent(rk,2);return L.length===2&&L.every(v=>v===0)};
const bonus=(k,m,pay)=>Math.round((BONUS[k]?.[m]||0)*pay/10)*10;
const SAY={
 judge:[['평가 면담은 4분 만에 끝났습니다. 법원장이 내 판결 세 건에 노란 종이를 붙여 놨습니다.','올해 평가지는 접어서 서랍에 넣었습니다. 노란 종이가 붙은 기록부터 다시 읽었습니다.'],['법원장이 평가지를 읽고 말했습니다. “무난합니다.” 칭찬인지 물어볼까 하다 말았습니다.','평가는 보통입니다. 옆방 판사도 보통입니다. 둘이 라면을 먹었습니다.'],['법원장이 내 판결문 하나를 신임 판사들에게 나눠 줬습니다. 오타가 두 개 있는 판결문이었습니다.','평가지에 ‘기록을 끝까지 읽음’이라고 적혀 있습니다. 당연한 말인데 기분이 좋습니다.'],['올해 우리 법원에서 제일 좋은 평가를 받았습니다. 구내식당 조리장이 달걀을 하나 더 얹어 줬습니다.','법원장이 물었습니다. “내년에는 더 큰 사건을 맡아 보겠습니까?” 대답하기 전에 이미 기록이 와 있었습니다.']],
 pros:[['차장검사가 평가지를 뒤집어서 줬습니다. 뒷면에는 ‘다음 해’라고만 적혀 있습니다.','평가 면담에서 무죄가 난 사건 얘기만 했습니다. 맞은 사건 얘기는 아무도 꺼내지 않았습니다.'],['평가는 보통입니다. 부장이 “사고 안 친 게 어디야” 하고 어깨를 쳤습니다. 아팠습니다.','평가지 첫 줄은 야근 시간이었습니다. 우리 부에서 세 번째입니다.'],['부장이 내 기소장을 회의에서 읽었습니다. 다 읽고 나서 한마디 했습니다. “이렇게 쓰면 됩니다.”','평가지에 ‘증거를 스스로 의심함’이라고 적혀 있습니다. 부장이 직접 쓴 글씨입니다.'],['올해의 검사로 뽑혔습니다. 상패가 무거워서 집에 갈 때 택\u2060시를 탔습니다.','차장검사가 악수를 청했습니다. 옆에 서 있던 부장이 더 크게 웃었습니다.']],
 law:[['평가 면담에서 파트너가 표를 보여 줬습니다. 내 줄만 빨간색입니다. 올해 성과급은 없습니다.','파트너가 말했습니다. “내년에도 여기서 보면 좋겠네.” 좋은 말인지 이틀 동안 생각했습니다.'],['성과급 봉투는 얇았습니다. 옆자리도 같은 두께입니다. 서로 안 물어봤습니다.','평가는 보통입니다. 청구한 시간은 위에서 아홉 번째였습니다.'],['의뢰인이 내년에도 나를 찍었습니다. 파트너가 성과급 봉투를 직접 들고 왔습니다.','봉투가 두꺼웠습니다. 화장실에 가서 한 번 세어 봤습니다.'],['올해 성과급은 우리 층에서 제일 많습니다. 다음 날 커피를 스물여섯 잔 샀습니다.','대표가 엘리베이터에서 내 이름을 불렀습니다. 처음 있는 일입니다. 봉투는 책상 위에 있었습니다.']],
 solo:[['연말에 장부를 덮으니 남은 돈이 없습니다. 복사기 할부가 두 달 남았습니다.','올해 새로 온 사람보다 다시 온 사람이 적습니다. 사무실 불을 끄고 한참 앉아 있었습니다.'],['장부가 겨우 맞았습니다. 직원에게 떡값을 주고 나니 떡 살 돈이 남았습니다.','올해도 문을 닫지 않았습니다. 건물 주인이 달력을 하나 줬습니다.'],['예전 의뢰인이 세 사람을 데려왔습니다. 셋 다 같은 동네 사람입니다.','연말 정산을 하던 세무사가 물었습니다. “변호사님, 직원 한 명 더 쓰셔도 되겠는데요?”'],['예약이 석 달 뒤까지 찼습니다. 문 앞 의자를 두 개 더 샀습니다.','올해 진 사건보다 고맙다는 편지가 많습니다. 편지는 상담실 벽에 붙였습니다.']],
 corp:[['평가 면담에서 상사가 계약서 한 장을 내밀었습니다. 내가 놓친 줄에 밑줄이 그어져 있습니다.'],['평가는 보통입니다. 법무팀은 늘 보통이라고 합니다. 일이 안 터지면 아무도 모르니까요.'],['영업부가 회의 전에 먼저 물으러 왔습니다. 평가지에 ‘먼저 찾게 되는 사람’이라고 적혔습니다.'],['내가 막은 계약 때문에 다른 회사 셋이 소송 중입니다. 대표가 저녁을 샀습니다. 고기였습니다.']],
 pub:[['올해 평가에는 ‘접견 횟수 부족’이라고 적혔습니다. 달력을 보니 정말 그랬습니다.'],['평가는 보통입니다. 접견실 의자가 하나 새로 왔습니다.'],['구치소 교도관이 말했습니다. “변호사님 오시는 날은 다들 줄을 서요.” 그 말이 평가지에도 들어갔습니다.'],['무죄를 받은 사람 넷이 사무실로 떡을 보냈습니다. 평가지는 아직 안 뜯었습니다.']]};
/* ---- a tower calls (planner: "판사나 검사는 기업이나 로펌에서 스카웃제의를 받겠지 변호사도 유명해지거나 실력이 좋아지면 대형로펌에서 스카웃받는거고"). companies call through destiny.js h_*
 * how much I am worth to them, which tower, which floor, and what they put on the table once */
const PULL={judge:18,pros:16,solo:0,pub:2,corp:4,law:0};
const worth=({st,job,rung=0,yrs=0,marks=[]})=>Math.round((PULL[job]||0)+(st.law-50)*.7+(st.fame-28)*.8+rung*7+Math.min(10,yrs*.5)+(marks.length?(marks.reduce((a,b)=>a+b,0)/marks.length-1.5)*8:0));
const tower=(w,u)=>w>=52?u<.7?3:2:w>=34?u<.5?2:1:u<.5?1:0,floor=({job,rung=0,yrs=0,w})=>job==='judge'||job==='pros'?rung>=3?3:rung>=1||yrs>=11?2:yrs>=4?1:0:yrs>=16&&w>=45?3:yrs>=8&&w>=26?2:yrs>=3?1:0;
const calls=x=>x.yrs>=(x.job==='judge'||x.job==='pros'?5:2)&&PULL[x.job]!==undefined&&worth(x)>=(x.job==='law'?24:16);
const HOWS={judge:['저녁 약속 자리에 봉투가 아니라 명함 세 장이 놓여 있습니다. 맨 위에 {F} 대표의 이름이 있습니다.','{F}에서 일하는 연수원 동기가 법원 앞까지 왔습니다. 빈 의자 사진을 보여 줍니다. 창밖으로 강이 보입니다.','퇴근길에 {F} 사람이 우산을 들고 서 있습니다. 비는 안 옵니다. 얘기가 길어질 것 같아 챙겼답니다.'],pros:['지난달 내 사건의 상대편이던 {F}에서 전화가 왔습니다. “그날 지고 나서 알아봤습니다. 우리 쪽에 앉으시죠.”','{F} 대표가 수사 기록 대신 식당 메뉴판을 펼칩니다. 다 먹을 때까지 일 얘기는 한마디도 안 하더니 계산하면서 꺼냅니다.','검찰청 주차장에서 {F}에 간 옛 부장을 만났습니다. 차가 바뀌었습니다. “자네 자리도 하나 비워 놨어.”'],
 bar:['{F}에서 내가 이긴 판결문을 색색으로 줄 쳐서 가져왔습니다. “이 문단 때문에 왔습니다.”','{F} 인사 담당이 내 사무실 의자에 앉아 봅니다. 상담 온 사람인 줄 알고 커피를 줬습니다. 다 마시고 나서야 명함을 꺼냅니다.','다음 주 재판의 상대편은 {F}였습니다. 재판이 끝나고 복도에서 그쪽 파트너가 붙잡습니다. “그쪽에 있지 말고 이쪽에 있어요.”']};
/* ---- what comes with the chair (planner: "단독사무실제공, 차량, 기사 제공과 같은 구체적인 조건도 … 기사가 붙는다면 피로도가 확 낮아지는 효과 … 많은 옵션을 두고"). It works for as long as the chair is mine, on top of what I own (perks.js)
 * [name, why it is good, effects, how much they mind giving it] */
const DEAL={
 room:['단독 사무실','문을 닫고 기록을 읽을 수 있어요',{grow:{law:.12,insight:.12},calm:1},1],
 driver:['기사가 딸린 차','뒷자리에서 자거나 기록을 읽어요',{ease:.3,road:2,hp:1},3],
 car:['회사 차','기름값과 보험료를 회사가 내요',{road:1,hp:.5,cash:35},1],
 aide:['전담 비서','일정과 전화를 대신 챙겨 줘요',{turn:1},3],
 team:['함께 일할 후배 둘','기록 정리를 나눠서 해요',{turn:1,grow:{heart:.05}},3],
 check:['종합검진과 헬스장','해마다 큰 병원에서 검사를 받아요',{hp:1.5,grow:{body:.15}},1],
 leave:['3년마다 한 달 휴가','눈치 안 보고 쓸 수 있어요',{calm:3},2],
 golf:['골프장 회원권','주말에 사람을 만날 자리가 생겨요',{grow:{fame:.12,heart:.05}},2],
 house:['집세 지원','달마다 집에 드는 돈을 보태 줘요',{cash:120},2],
 school:['아이 학비','유치원부터 대학까지 대 줘요',{cash:90,calm:1},2],
 night:['밤 열 시 퇴근 약속','계약서에 적혀 있어요',{ease:.12,calm:2},2],
 study:['해외 연수 1년','돌아오면 자리가 그대로예요',{grow:{law:.1,insight:.1,fame:.08}},2]},DK=Object.keys(DEAL);
/* what the chair itself brings, by work and floor */
const CHAIR={judge:[[],['room'],['room'],['room','driver','aide'],['room','driver','aide','team'],['room','driver','aide','team']],pros:[[],['room'],['room','car'],['room','driver','aide'],['room','driver','aide','team']],law:[[],[],['room'],['room','check'],['room','driver','aide']],solo:[[],[],[],['aide']],corp:[[],['check'],['room','check'],['room','driver','aide']],pub:[[],['room']],prof:[['room'],['room']],cons:[['room','driver','aide','team'],['room','driver','aide','team']],pol:[[],['room','aide','team'],['room','driver','aide','team'],['driver','aide'],['room','driver','aide','team','check']]};
const dealOf=(k,r,own=[])=>[...new Set([...(CHAIR[k]?.[r]||[]),...own])].filter(x=>DEAL[x]);
/* a package for somebody worth w: more, and dearer, for more; no school for who has no child; nothing the chair already brings */
const pack=(w,k,r,u,kid)=>{let left=cap(Math.round(1+w/14),1,6);const have=dealOf(k,r),o=[];for(const x of DK.filter(x=>!have.includes(x)&&(x!=='school'||kid)&&!(x==='car'&&have.includes('driver'))).sort((a,b)=>u(a)-u(b))){if(o.length>=4)break;if(DEAL[x][3]<=left&&!(x==='car'&&o.includes('driver'))&&!(x==='driver'&&o.includes('car'))){o.push(x);left-=DEAL[x][3]}}return o};
const PUSH=(w,ask)=>cap(24+w*.9-ask*10,10,88);      // may I ask for more: never shown
const api={DEAL,CHAIR,dealOf,pack,PULL,worth,tower,floor,calls,HOWS,PUSH,CUT,MARK,LOOK,BONUS,has,score,mark,recent,word,fast,left,bonus,SAY,cap};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const T=()=>S.turn,Ds=()=>root.VerdictDestiny,WP=()=>root.VerdictWorkPlay,W=()=>root.VerdictWork,Mo=()=>root.VerdictMonth;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`,won=n=>root.VerdictMarket.won(n);
const RK=()=>Ds().state().rk??={y:[]},job=()=>WP()?.job()||'judge',now=()=>{const x=Ds().x();return {n:x.n||0,right:x.right||0,wrong:x.wrong||0,j:job()}},yrs=()=>Math.floor((T().m-(T().m0||0))/12);
/* once a year, in January, for the year that ended */
function year(y){const r=RK(),k=job(),c=now(),a=r.at&&r.at.j===k?r.at:{n:0,right:0,wrong:0,j:k};r.at=c;if(!has(k)||!root.VerdictRun.on()||yrs()<1)return null;
 /* months at home with a child are not months of idleness: the rest of the year is measured as a year, and a year mostly away is not marked */const away=root.VerdictBorn?.months(y-1)||0;if(away>7)return null;const up=12/(12-away);const d=Ds().state(),main=T().st[LOOK[k][0]],s=score({n:Math.round((c.n-a.n)*up),right:Math.round((c.right-a.right)*up),wrong:Math.round((c.wrong-a.wrong)*up),main,disc:(d.discAt??-99)>T().m-12}),m=mark(s,k),b=bonus(k,m,S.salary||0);
 r.y.push([y-1,m,b,k,c.n-a.n,c.right-a.right]);r.y=r.y.slice(-12);if(b){S.cash+=b;root.VerdictBook?.line('pay',b)}if(left(r)&&!(d.frozen>y)&&y-(r.warn||0)>=2){d.frozen=y+1;r.warn=y}
 const was=r.y.at(-2)?.[1];/* a page of its own only when there is something to say */
 if(m===3||m===0||was===undefined||Math.abs(was-m)>1){d.q.push(['c','rkrev',y-1]);return m}root.VerdictCircle?.note(`${y-1}년 평가 ${MARK[m]}`);if(typeof toast==='function')toast(`${y-1}년 평가 ${MARK[m]}${b?` · ${k==='solo'?'남은 돈':'성과급'} ${won(b)}`:''}`);return m}
const row=q=>RK().y.find(r=>r[0]===q[2]),pickSay=r=>{const L=(SAY[r[3]]||SAY.judge)[r[1]];return L[r[0]%L.length]};
let show=function(q){const r=row(q);if(!r){Ds().state().q.shift();save();return Ds().next()}Ds().state().q.shift();const k=r[3],rk=RK(),f=fast(rk,WP().rung?.()||0),out=rk.warn===r[0]+1,ch=Mo().change(T().st,[{stress:8},{},{fame:3,stress:-4},{fame:6,stress:-8}][r[1]]);root.VerdictCircle?.note(`${r[0]}년 평가 ${MARK[r[1]]}`);save();
 root.modal(`${r[0]}년 평가`,`${J(r[1]>=2?'order':r[1]?'echo':'exclude')}<div class="rk-mark m${r[1]}"><small>${esc(LOOK[k][1])} ${r[5]}건 · 맡은 사건 ${r[4]}건</small><b>${MARK[r[1]]}</b></div><blockquote class="t4-excerpt t4-reveal-a">${esc(root.VerdictBirth?root.VerdictBirth.h(pickSay(r)):pickSay(r))}</blockquote>${r[2]?`<p class="wk-fee">${k==='solo'?'연말에 남은 돈':'성과급'} <b>+${won(r[2])}</b></p>`:''}${f?'<p class="cr-result">3년 내리 좋은 평가를 받아 승진 심사가 앞당겨져요.</p>':out?'<p class="cr-result">2년 내리 낮은 평가를 받아 올해 승진 심사에서 빠져요.</p>':''}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,`<div class="t4-stack"><button class="btn primary full" data-action="${Ds().pending()?'dsNext':'hubGo'}">${Ds().pending()?'계속 ▶':'돌아가기 ▶'}</button><button class="qk-close" data-action="rkOpen">승진과 월급 보기</button></div>`)};
/* the ladder: every rung, its pay today, and what the next one asks */
const payAt=(k,r)=>W().payOf(k,r,yrs(),Ds().yr())*(k==='law'?WP().firmPay?.()||1:1);
function open(){const d=Ds().state(),k=job(),D=Ds(),L=d.out?D.OUT[d.out.k]:D.BENCH,r=d.out?d.out.r:d.rank,x=D.x(),rk=RK(),nx=L[r+1],sat=x.year-(d.out?d.out.since:d.since),need=nx?Math.max(0,(nx.need||0)-fast(rk,r+1)):0,wait=nx?Math.max(need-sat,d.frozen>x.year?d.frozen-x.year:0):0,marks=(rk.y||[]).filter(v=>v[3]===k).slice(-5),disc=d.marks?.disc||0,A=LOOK[k];
 const ask=nx?[[nx.vote?'선거에서 이겨야 해요':wait?`${wait}년 더 일해야 심사를 받아요`:'다음 인사 때 심사를 받아요',!wait&&!nx.vote],...(A?[[`최근 평가 ${marks.length?marks.slice(-3).map(v=>MARK[v[1]]).join(' · '):'아직 없어요'}`,marks.length>1&&word(rk)>0],[`${A[2]} ${T().st[A[0]]}`,T().st[A[0]]>=55]]:[]),[disc?`징계 기록 ${disc}번`:'징계 기록 없음',!disc],...(nx.hear?[['국회 청문회를 통과해야 해요',false]]:[])]:[];
 root.modal('승진과 월급',`${J('echo')}<ol class="rk-lad">${L.map((g,i)=>`<li class="${i===r?'me':i<r?'was':''}"${i===r?' aria-current="step"':''}><i></i><div><b>${esc(g.n)}</b><small>${i===r?`지금 여기 · ${Math.max(1,sat+1)}년째`:i<r?'지나온 자리':g.vote?'선거':`${g.need||0}년 일한 뒤`}</small></div><span>월 ${won(Math.round(payAt(k,i)))}</span></li>`).reverse().join('')}</ol>
 ${nx?`<h4>${esc(nx.n)} 자리가 보는 것</h4><ul class="rk-ask">${ask.map(([t,ok])=>`<li class="${ok?'ok':''}"><i aria-hidden="true">${ok?'✓':'·'}</i>${esc(t)}</li>`).join('')}</ul>`:'<p class="fi-lead">더 올라갈 자리가 없습니다. 여기가 꼭대기입니다.</p>'}
 ${deal().length?`<h4>이 자리에 딸린 것</h4>${chips(deal())}`:''}
 ${marks.length?`<h4>해마다 받은 평가</h4><div class="rk-years">${marks.map(v=>`<div class="m${v[1]}"><small>${v[0]}</small><b>${MARK[v[1]]}</b><small>${v[2]?'+'+won(v[2]):'성과급 없음'}</small></div>`).join('')}</div>`:''}`,`<div class="t4-stack"><button class="btn outline full" data-action="hubGo">닫기</button>${nx?'<button class="qk-close" data-action="dsLife">무엇이 나를 밀고 당기는지 보기</button>':''}</div>`)}
const hash=(...a)=>root.VerdictWork.hash(...a),RN=()=>root.VerdictReal,me=()=>{const d=Ds().state();return {st:T().st,job:job(),rung:d.out?d.out.r:d.rank,yrs:yrs(),marks:recent(d.rk)}};
function month(m){const d=Ds().state(),x=me();{const c=deal().reduce((a,k)=>a+(DEAL[k][2].cash||0),0);if(c){const n=root.VerdictMarket.price('home',c,root.VerdictMarket.year());S.cash+=n;root.VerdictBook?.line('pay',n)}}if((d.rkAt??=m+10)>m||!calls(x)||d.q.some(q=>q[1]==='rkcall')||T().wk?.cut?.bar)return;const u=(...a)=>hash(d.seed,'rc',m,...a);if(u('go')>=.09)return;d.rkAt=m+26+Math.floor(u('n')*20);
 const w=worth(x),t=tower(w,u('t')),F=RN().FIRM,tier=i=>root.VerdictTies?.firmTier?.(i)??1,L=F.map((f,i)=>i).filter(i=>tier(i)===t&&!(x.job==='law'&&d.out.firm===i)),i=(L.length?L:F.map((f,j)=>j))[Math.floor(u('f')*(L.length||F.length))],r=Math.max(floor({...x,w}),x.job==='law'?Math.min(3,x.rung+(u('up')<.6?1:0)):0);
 const co=u('co')<(x.job==='corp'?.7:.3)?Ds().company('rc'+m):'',k=co?'corp':'law',rr=co?(x.yrs>=14?2:x.yrs>=6?1:0):Math.min(3,r),kid=!!T().k?.child;if(co&&d.out?.k==='corp'&&d.out.r>=rr)return;
 d.q.push(['c','rkcall',i,rr,Math.round((1500+w*90)*(1+rr*.6)/100)*100,0,pack(w,k,rr,z=>u('pk',z),kid),co])}
const callTop=()=>{const q=Ds().state().q[0];return q?.[1]==='rkcall'?q:null},payIn=(i,r,co)=>Math.round(W().payOf(co?'corp':'law',r,yrs(),Ds().yr())*(co?1.15:RN().FIRM[i][2])),chips=(L,short)=>`<ul class="rk-deal">${L.map(x=>`<li><b>${DEAL[x][0]}</b>${short?'':`<small>${DEAL[x][1]}</small>`}<em>${eff(DEAL[x][2])}</em></li>`).join('')}</ul>`,eff=e=>[...root.VerdictPerks.words({grow:{},...e}),...(e.cash?[`달마다 ${won(root.VerdictMarket.price('home',e.cash,root.VerdictMarket.year()))}`]:[])].join(' · ');
function call(q){const [,,i,r,b,n,pk=[],co]=q,F=RN().FIRM[i],x=me();if(!F||job()==='pol'||job()==='cons')return skip_();const name=co||RN().firmName(i),L=co?CO_:HOWS[x.job]||HOWS.bar,t=L[(T().m+i)%L.length].replace(/\{F\}/g,name),k=root.VerdictMarket.price('home',b,root.VerdictMarket.year()),kk=co?'corp':'law',all=dealOf(kk,r,pk),y=Math.round(payIn(i,r,co)*(q[8]||1)*12/100)*100;
 root.modal(`${co||RN().firmShort?.(i)||F[0]}의 제안`,`${J('witness')}<p class="fi-lead">${esc(n?'상대가 전화를 한 통 하고 돌아와 종이를 고쳐 적습니다. “이게 마지막입니다.”':t)}</p><div class="rk-call"><div><small>자리</small><b>${esc(Ds().OUT[kk][r].n.replace(/^로펌 /,''))}</b></div><div><small>연봉</small><b>${won(y)}</b><small>지금 ${won((S.salary||0)*12)}</small></div><div><small>영입금</small><b>${won(k)}</b></div></div>${all.length?chips(all,1):'<p class="small">다른 조건은 없어요.</p>'}${lose(kk,r,pk)}<p class="qk-q">제안에 어떻게 답할까요?</p><div class="qk-opts">${[['지금 일을 계속하겠습니다‖goal','',2],...(n?[]:[['조건을 더 요구한다‖gain','제안을 거둘 수도 있어요',1]]),['그 자리로 가겠습니다‖bold','지금 자리에서 물러나요',0]].map(([l,s,v])=>`<button class="qk-opt" data-action="rkCall" data-i="${v}"><span><span>${esc(l)}</span>${s?`<b>${s}</b>`:''}</span></button>`).join('')}</div>`,'<span hidden></span>')}
/* what I have now and would leave behind */
const mineNow=()=>{const d=Ds().state(),o=d.out;return dealOf(job(),o?o.r:d.rank,o?.pk||[])},lose=(k,r,pk)=>{const next=dealOf(k,r,pk),L=mineNow().filter(x=>!next.includes(x));return L.length?`<p class="small">옮기면 없어지는 것: ${L.map(x=>DEAL[x][0]).join(', ')}</p>`:''};
const CO_=['{F} 인사 담당 임원이 도시락을 싸 들고 왔습니다. 회사 식당 밥이랍니다. “이 밥을 매일 드실 수 있습니다.”','{F} 대표가 직접 전화했습니다. 소송이 열한 건인데 물어볼 사람이 없답니다. 전화 뒤로 회의실에서 다투는 소리가 들립니다.','{F}에서 온 사람이 계약서 두 장을 놓고 틀린 데를 찾아 달라고 합니다. 하나를 찾자 웃으면서 진짜 용건을 꺼냈습니다.'];
/* one thing more, and only one: which */
function wants(){const q=callTop();if(!q||q[5])return;const [,,i,r,,,pk=[],co]=q,kk=co?'corp':'law',has_=dealOf(kk,r,pk),u=x=>hash(Ds().state().seed,'rw',T().m,x),L=DK.filter(x=>!has_.includes(x)&&(x!=='school'||T().k?.child)&&!(x==='car'&&has_.includes('driver'))).sort((a,b)=>u(a)-u(b)).slice(0,4);ui.rkW=L;
 root.modal('무엇을 더 요구할까요?',`${J('order')}<p class="fi-lead">${esc(co||RN().firmShort?.(i)||'상대')} 쪽에서 펜을 들고 기다립니다. 하나만 더 말할 수 있고, 큰 것을 부를수록 일어설 수 있습니다.</p><div class="qk-opts"><button class="qk-opt" data-action="rkWant" data-i="-1"><span><span>연봉을 2할 더</span><b>연봉 ${won(Math.round(payIn(i,r,co)*1.2)*12)}</b></span></button>${L.map((x,n)=>`<button class="qk-opt" style="--i:${n+1}" data-action="rkWant" data-i="${n}"><span><span>${DEAL[x][0]}</span><b>${eff(DEAL[x][2])}</b></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="dsNext">제안을 다시 읽는다</button>')}
function want(n){const q=callTop();if(!q||q[5])return;const d=Ds().state(),x=n<0?null:ui.rkW?.[n];if(n>=0&&!DEAL[x])return;if(hash(d.seed,'rp',T().m,q[2],n)*100<PUSH(worth(me()),x?DEAL[x][3]:2)){q[5]=1;if(x)q[6]=[...(q[6]||[]),x];else q[8]=1.2;save();return call(q)}
 const nm=q[7]||RN().firmName(q[2]);d.q.shift();const c=Mo().change(T().st,{stress:5,insight:3});save();root.modal('식은 커피',`${J('exclude')}<blockquote class="t4-excerpt t4-reveal-a">${esc(`조건을 하나 더 말하자 상대가 웃으면서 명함을 도로 집었습니다. 이틀 뒤 그 자리에 다른 사람이 들어갔다는 소식을 들었습니다.`)}</blockquote><p class="mo-fx">${Mo().FXhtml(c)}</p>`,`<button class="btn primary full" data-action="${Ds().pending()?'dsNext':'hubGo'}">${Ds().pending()?'계속 ▶':'돌아가기 ▶'}</button>`)}
const skip_=()=>{Ds().state().q.shift();save();return Ds().next()};
function answer(v){const q=callTop();if(!q)return;const [,,i,r,b,,pk=[],co]=q,up=q[8]||1,d=Ds().state(),n=co||RN().firmName(i),end=(t,x,fx)=>{const c=Mo().change(T().st,fx);save();root.modal(t,`${J('order')}<blockquote class="t4-excerpt t4-reveal-a">${esc(x)}</blockquote><p class="mo-fx">${Mo().FXhtml(c)}</p>`,`<button class="btn primary full" data-action="${Ds().pending()?'dsNext':'hubGo'}">${Ds().pending()?'계속 ▶':'돌아가기 ▶'}</button>`)};
 if(v===1)return wants();
 d.q.shift();if(v===2)root.VerdictEnd?.note('no',`${co||RN().firmShort?.(i)||n} ${Ds().OUT[co?'corp':'law'][r].n.replace(/^로펌 /,'')}`);if(v===2)return end('돌려준 명함',['명함을 돌려주자 상대가 말했습니다. “삼 년 뒤에 다시 오겠습니다.” 정말 올 것 같았습니다.','거절하고 나오는데 계산이 이미 돼 있었습니다. 내 밥값만큼 돈을 두고 나왔습니다.','사무실로 돌아오니 하던 일이 그대로 있습니다. 먼저 불을 켰습니다.'][T().m%3],{heart:3,stress:-3,fame:2});
 const cash=root.VerdictMarket.price('home',b,root.VerdictMarket.year()),was=S.post||'';S.cash+=cash;root.VerdictBook?.line('pay',cash);const w=WP().state();w.on=1;Ds().go(co?'corp':'law',r,false,co||i);if(pk.length)d.out.pk=pk;if(co||up>1)d.out.up=(co?1.15:1)*up;WP().wage();root.VerdictCircle?.note(`${n}의 제안을 받고 옮긴 날`);const c=Mo().change(T().st,{fame:4,stress:-3});save();
 root.modal(Ds().post(),`${J('verdict')}${root.VerdictCard?.fresh()||''}<blockquote class="t4-excerpt t4-reveal-a">${esc(['첫날 내 이름이 이미 문에 붙어 있었습니다. 오타도 없었습니다.','짐은 상자 두 개였습니다. 로비 직원이 상자를 들어 주려다 무거워서 웃었습니다.'][T().m%2])}</blockquote><p class="wk-fee">월급 <b>${won(S.salary)}</b> · 받은 돈 <b>+${won(cash)}</b></p><p class="mo-fx">${Mo().FXhtml(c)}</p>`,'<button class="btn primary full" data-action="hubGo">첫 출근 ▶</button>')}
const show0=show;show=function(q){return q[1]==='rkcall'?call(q):show0(q)};
const deal=()=>{if(!T()?.d||T().pre)return[];return mineNow()};
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action;if(!/^rk(Open|Call|Want)$/.test(a||'')||!T()||T().pre)return before(e);e.preventDefault();({rkOpen:()=>open(),rkCall:()=>answer(+el.dataset.i),rkWant:()=>want(+el.dataset.i)})[a]()};
root.VerdictRanks={...api,deal,year,month,show:q=>show(q),open,state:()=>T()?.d?.rk||null,title:q=>q[1]==='rkcall'?`${q[7]||RN().firmShort?.(q[2])||RN().FIRM[q[2]]?.[0]}의 제안`:`${q[2]}년 평가`,sub:q=>q[1]==='rkcall'?'누가 찾아왔어요':'일터'};
})(typeof window!=='undefined'?window:globalThis);
