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
const CUT={judge:[43,63,75],pros:[36,54,69],law:[20,39,55],solo:[10,30,47],corp:[20,38,52],pub:[20,38,52]};
const mark=(s,k='judge')=>{const c=CUT[k]||CUT.judge;return s>=c[2]?3:s>=c[1]?2:s>=c[0]?1:0};
const recent=(rk,n=3)=>(rk?.y||[]).slice(-n).map(r=>r[1]);
/* a word at the promotion: -11 to +11 */
const word=rk=>{const L=recent(rk);return L.length<2?0:Math.round((L.reduce((a,b)=>a+b,0)/L.length-1.5)*5)};
const fast=(rk,rung)=>{const L=recent(rk);return L.length===3&&L.every(v=>v===3)?rung<=2?2:1:0},left=rk=>{const L=recent(rk,2);return L.length===2&&L.every(v=>v===0)};
const bonus=(k,m,pay)=>Math.round((BONUS[k]?.[m]||0)*pay/10)*10;
const SAY={
 judge:[['평가 면담은 4분 만에 끝났습니다. 법원장이 내 판결 세 건에 노란 종이를 붙여 놨습니다.','올해 평가지는 접어서 서랍에 넣었습니다. 노란 종이가 붙은 기록부터 다시 읽었습니다.'],['법원장이 평가지를 읽고 말했습니다. “무난합니다.” 칭찬인지 물어볼까 하다 말았습니다.','평가는 보통입니다. 옆방 판사도 보통입니다. 둘이 라면을 먹었습니다.'],['법원장이 내 판결문 하나를 신임 판사들에게 나눠 줬습니다. 오타가 두 개 있는 판결문이었습니다.','평가지에 ‘기록을 끝까지 읽음’이라고 적혀 있습니다. 당연한 말인데 기분이 좋습니다.'],['올해 우리 법원에서 제일 좋은 평가를 받았습니다. 구내식당 조리장이 달걀을 하나 더 얹어 줬습니다.','법원장이 물었습니다. “내년에는 더 큰 사건을 맡아 보겠습니까?” 대답하기 전에 이미 기록이 와 있었습니다.']],
 pros:[['차장검사가 평가지를 뒤집어서 줬습니다. 뒷면에는 ‘다음 해’라고만 적혀 있습니다.','평가 면담에서 무죄가 난 사건 얘기만 했습니다. 맞은 사건 얘기는 아무도 꺼내지 않았습니다.'],['평가는 보통입니다. 부장이 “사고 안 친 게 어디야” 하고 어깨를 쳤습니다. 아팠습니다.','평가지 첫 줄은 야근 시간이었습니다. 우리 부에서 세 번째입니다.'],['부장이 내 기소장을 회의에서 읽었습니다. 다 읽고 나서 한마디 했습니다. “이렇게 쓰면 됩니다.”','평가지에 ‘증거를 스스로 의심함’이라고 적혀 있습니다. 부장이 직접 쓴 글씨입니다.'],['올해의 검사로 뽑혔습니다. 상패가 무거워서 집에 갈 때 택\u2060시를 탔습니다.','차장검사가 악수를 청했습니다. 옆에 서 있던 부장이 더 크게 웃었습니다.']],
 law:[['평가 면담에서 파트너가 표를 보여 줬습니다. 내 줄만 빨간색입니다. 올해 성과급은 없습니다.','파트너가 말했습니다. “내년에도 여기서 보면 좋겠네.” 좋은 말인지 이틀 동안 생각했습니다.'],['성과급 봉투는 얇았습니다. 옆자리도 같은 두께입니다. 서로 안 물어봤습니다.','평가는 보통입니다. 청구한 시간은 위에서 아홉 번째였습니다.'],['의뢰인이 내년에도 나를 찍었습니다. 파트너가 성과급 봉투를 직접 들고 왔습니다.','봉투가 두꺼웠습니다. 화장실에 가서 한 번 세어 봤습니다.'],['올해 성과급은 우리 층에서 제일 많습니다. 다음 날 커피를 스물여섯 잔 샀습니다.','대표가 엘리베이터에서 내 이름을 불렀습니다. 처음 있는 일입니다. 봉투는 책상 위에 있었습니다.']],
 solo:[['연말에 장부를 덮으니 남은 돈이 없습니다. 복사기 할부가 두 달 남았습니다.','올해 새로 온 사람보다 다시 온 사람이 적습니다. 사무실 불을 끄고 한참 앉아 있었습니다.'],['장부가 겨우 맞았습니다. 직원에게 떡값을 주고 나니 떡 살 돈이 남았습니다.','올해도 문을 닫지 않았습니다. 건물 주인이 달력을 하나 줬습니다.'],['예전 의뢰인이 세 사람을 데려왔습니다. 셋 다 같은 동네 사람입니다.','연말 정산을 하던 세무사가 물었습니다. “변호사님, 직원 한 명 더 쓰셔도 되겠는데요?”'],['예약이 석 달 뒤까지 찼습니다. 문 앞 의자를 두 개 더 샀습니다.','올해 진 사건보다 고맙다는 편지가 많습니다. 편지는 상담실 벽에 붙였습니다.']],
 corp:[['평가 면담에서 상사가 계약서 한 장을 내밀었습니다. 내가 놓친 줄에 밑줄이 그어져 있습니다.'],['평가는 보통입니다. 법무팀은 늘 보통이라고 합니다. 일이 안 터지면 아무도 모르니까요.'],['영업부가 회의 전에 먼저 물으러 왔습니다. 평가지에 ‘먼저 찾게 되는 사람’이라고 적혔습니다.'],['내가 막은 계약 때문에 다른 회사 셋이 소송 중입니다. 대표가 저녁을 샀습니다. 고기였습니다.']],
 pub:[['올해 평가에는 ‘접견 횟수 부족’이라고 적혔습니다. 달력을 보니 정말 그랬습니다.'],['평가는 보통입니다. 접견실 의자가 하나 새로 왔습니다.'],['구치소 교도관이 말했습니다. “변호사님 오시는 날은 다들 줄을 서요.” 그 말이 평가지에도 들어갔습니다.'],['무죄를 받은 사람 넷이 사무실로 떡을 보냈습니다. 평가지는 아직 안 뜯었습니다.']]};
const api={CUT,MARK,LOOK,BONUS,has,score,mark,recent,word,fast,left,bonus,SAY,cap};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const T=()=>S.turn,Ds=()=>root.VerdictDestiny,WP=()=>root.VerdictWorkPlay,W=()=>root.VerdictWork,Mo=()=>root.VerdictMonth;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`,won=n=>root.VerdictMarket.won(n);
const RK=()=>Ds().state().rk??={y:[]},job=()=>WP()?.job()||'judge',now=()=>{const x=Ds().x();return {n:x.n||0,right:x.right||0,wrong:x.wrong||0,j:job()}},yrs=()=>Math.floor((T().m-(T().m0||0))/12);
/* once a year, in January, for the year that ended */
function year(y){const r=RK(),k=job(),c=now(),a=r.at&&r.at.j===k?r.at:{n:0,right:0,wrong:0,j:k};r.at=c;if(!has(k)||!root.VerdictRun.on()||yrs()<1)return null;
 const d=Ds().state(),main=T().st[LOOK[k][0]],s=score({n:c.n-a.n,right:c.right-a.right,wrong:c.wrong-a.wrong,main,disc:(d.discAt??-99)>T().m-12}),m=mark(s,k),b=bonus(k,m,S.salary||0);
 r.y.push([y-1,m,b,k,c.n-a.n,c.right-a.right]);r.y=r.y.slice(-12);if(b){S.cash+=b;root.VerdictBook?.line('pay',b)}if(left(r)&&!(d.frozen>y)){d.frozen=y+1;r.warn=y}
 const was=r.y.at(-2)?.[1];/* a page of its own only when there is something to say */
 if(m===3||m===0||was===undefined||Math.abs(was-m)>1){d.q.push(['c','rkrev',y-1]);return m}root.VerdictCircle?.note(`${y-1}년 평가 ${MARK[m]}`);if(typeof toast==='function')toast(`${y-1}년 평가 ${MARK[m]}${b?` · ${k==='solo'?'남은 돈':'성과급'} ${won(b)}`:''}`);return m}
const row=q=>RK().y.find(r=>r[0]===q[2]),pickSay=r=>{const L=(SAY[r[3]]||SAY.judge)[r[1]];return L[r[0]%L.length]};
function show(q){const r=row(q);if(!r){Ds().state().q.shift();save();return Ds().next()}Ds().state().q.shift();const k=r[3],rk=RK(),f=fast(rk,WP().rung?.()||0),out=left(rk),ch=Mo().change(T().st,[{stress:8},{},{fame:3,stress:-4},{fame:6,stress:-8}][r[1]]);root.VerdictCircle?.note(`${r[0]}년 평가 ${MARK[r[1]]}`);save();
 root.modal(`${r[0]}년 평가`,`${J(r[1]>=2?'order':r[1]?'echo':'exclude')}<div class="rk-mark m${r[1]}"><small>${esc(LOOK[k][1])} ${r[5]}건 · 맡은 사건 ${r[4]}건</small><b>${MARK[r[1]]}</b></div><blockquote class="t4-excerpt t4-reveal-a">${esc(root.VerdictBirth?root.VerdictBirth.h(pickSay(r)):pickSay(r))}</blockquote>${r[2]?`<p class="wk-fee">${k==='solo'?'연말에 남은 돈':'성과급'} <b>+${won(r[2])}</b></p>`:''}${f?'<p class="cr-result">3년 내리 좋은 평가를 받아 승진 심사가 앞당겨져요.</p>':out?'<p class="cr-result">2년 내리 낮은 평가를 받아 올해 승진 심사에서 빠져요.</p>':''}<p class="mo-fx">${Mo().FXhtml(ch)}</p>`,`<div class="t4-stack"><button class="btn primary full" data-action="${Ds().pending()?'dsNext':'hubGo'}">${Ds().pending()?'계속 ▶':'돌아가기 ▶'}</button><button class="qk-close" data-action="rkOpen">승진과 월급 보기</button></div>`)}
/* the ladder: every rung, its pay today, and what the next one asks */
const payAt=(k,r)=>W().payOf(k,r,yrs(),Ds().yr())*(k==='law'?WP().firmPay?.()||1:1);
function open(){const d=Ds().state(),k=job(),D=Ds(),L=d.out?D.OUT[d.out.k]:D.BENCH,r=d.out?d.out.r:d.rank,x=D.x(),rk=RK(),nx=L[r+1],sat=x.year-(d.out?d.out.since:d.since),need=nx?Math.max(0,(nx.need||0)-fast(rk,r+1)):0,wait=nx?Math.max(need-sat,d.frozen>x.year?d.frozen-x.year:0):0,marks=(rk.y||[]).filter(v=>v[3]===k).slice(-5),disc=d.marks?.disc||0,A=LOOK[k];
 const ask=nx?[[nx.vote?'선거에서 이겨야 해요':wait?`${wait}년 더 일해야 심사를 받아요`:'다음 인사 때 심사를 받아요',!wait&&!nx.vote],...(A?[[`최근 평가 ${marks.length?marks.slice(-3).map(v=>MARK[v[1]]).join(' · '):'아직 없어요'}`,marks.length>1&&word(rk)>0],[`${A[2]} ${T().st[A[0]]}`,T().st[A[0]]>=55]]:[]),[disc?`징계 기록 ${disc}번`:'징계 기록 없음',!disc],...(nx.hear?[['국회 청문회를 통과해야 해요',false]]:[])]:[];
 root.modal('승진과 월급',`${J('echo')}<ol class="rk-lad">${L.map((g,i)=>`<li class="${i===r?'me':i<r?'was':''}"${i===r?' aria-current="step"':''}><i></i><div><b>${esc(g.n)}</b><small>${i===r?`지금 여기 · ${Math.max(1,sat+1)}년째`:i<r?'지나온 자리':g.vote?'선거':`${g.need||0}년 일한 뒤`}</small></div><span>월 ${won(Math.round(payAt(k,i)))}</span></li>`).reverse().join('')}</ol>
 ${nx?`<h4>${esc(nx.n)} 자리가 보는 것</h4><ul class="rk-ask">${ask.map(([t,ok])=>`<li class="${ok?'ok':''}"><i aria-hidden="true">${ok?'✓':'·'}</i>${esc(t)}</li>`).join('')}</ul>`:'<p class="fi-lead">더 올라갈 자리가 없습니다. 여기가 꼭대기입니다.</p>'}
 ${marks.length?`<h4>해마다 받은 평가</h4><div class="rk-years">${marks.map(v=>`<div class="m${v[1]}"><small>${v[0]}</small><b>${MARK[v[1]]}</b><small>${v[2]?'+'+won(v[2]):'성과급 없음'}</small></div>`).join('')}</div>`:''}`,`<div class="t4-stack"><button class="btn outline full" data-action="hubGo">닫기</button>${nx?'<button class="qk-close" data-action="dsLife">무엇이 나를 밀고 당기는지 보기</button>':''}</div>`)}
const before=clicker;clicker=function(e){const a=e.target.closest('[data-action]')?.dataset.action;if(a!=='rkOpen'||!T()||T().pre)return before(e);e.preventDefault();open()};
root.VerdictRanks={...api,year,show,open,state:()=>T()?.d?.rk||null,title:q=>`${q[2]}년 평가`,sub:()=>'일터'};
})(typeof window!=='undefined'?window:globalThis);
