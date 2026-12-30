/* v16.10 what my lessons cost at home (planner, 2026-12-30: "나중에 갚을게 하는게 어떤 의미를 가져? 걍 부모님 부채 만땅 땡겨서 좋은학교가면 좋은거아냐?").
 * It was: the debt could be waved away with one answer, and the promise was never heard of again. Now
 *  LIMIT   a family can borrow only so much, so the dear lessons are few and one has to choose what they are for
 *  strain  while it is not paid dad drives at night and mom keeps the shop open late, and it shows in their health
 *  vow     a promise made at eighteen is remembered on the first pay day, by my brother years later, and when a child of mine says the same words
 *  loan    not looking does not end it: interest runs, the bank comes, and the shop goes
 * Borrowing stays a road that can be right: nothing here says which. Pure rules first (tests/home-debt.test.cjs).
 * Saved in S.turn.hm: debt (before the first job, 만원 of 2004) · vow · loan {n, m, no, pay:[a month, months left], end: paid·lost, at} · hd {id: told} */
(function(root){'use strict';
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));   // our house has its own words (birth.js)
const NODE=typeof module!=='undefined'&&module.exports,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const LIMIT=[500,1000,2000],limit=(home,re)=>Math.round(LIMIT[home]*(re?1.5:1)),room=(debt,home,re)=>Math.max(0,limit(home,re)-debt);
/* half a year of it: [dad, mom] */
const strain=n=>[Math.min(5,n/1000*3.2),Math.min(3.5,n/1000*2)],GROWN=1.4,RATE=.004,WAIT=20,LATE=18;
const DONE='은행에서 받은 ‘완납’ 종이를 엄마에게 드렸습니다. 엄마가 그 종이를 분식집 벽에 붙였습니다.';
/* {n title, who, t, o [[label‖kind, answer, effects, {k all·part·no·lost, cost 만원, pay off, dad, mom, v how near}]]} */
const SC={
night:{n:'새벽 두 시의 택시',who:'dad',t:'새벽 두 시에 학교 앞을 나오는데 아는 택시가 서 있습니다. 아빠가 운전석에서 빵을 먹고 있습니다. 내 학비로 빌린 돈 때문에 밤에도 일을 더 한답니다.‖아빠에게 뭐라고 할까요?',o:[
 ['저 태우고 집에 가요‖care','아빠가 먹던 빵을 내려놓고 차 문을 열어 줬습니다. 집까지 오는 40분 동안 세 번 하품했습니다. 그날은 더 안 나갔습니다.',{heart:5,stress:3},{dad:4,v:5}],
 ['알바비를 보탤게요‖goal','봉투에 20만 원을 넣어 드렸습니다. 아빠는 안 받겠다고 하다가 운전석 옆에 넣어 뒀습니다. 빚이 그만큼 줄었습니다.',{heart:3,stress:2},{cost:20,pay:20,v:4}],
 ['못 본 척하고 돌아간다‖hide','건너편 길로 돌아 집에 왔습니다. 새벽 네 시에 현관문 열리는 소리가 들렸습니다.',{stress:8},{dad:-3}]]},
light:{n:'열한 시의 분식집',who:'mom',t:'막차에서 내리니 엄마 분식집에 아직 불이 켜져 있습니다. 전에는 아홉 시에 닫던 가게입니다. 은행에 보낼 돈이 이번 달에 조금 모자란답니다.‖엄마를 보고 어떻게 할까요?',o:[
 ['소매를 걷고 같이 치운다‖care','둘이 하니 30분 만에 끝났습니다. 엄마가 내 몫으로 남겨 둔 떡볶이를 챙겨 줬습니다. 집에 오는 길에 다 먹었습니다.',{heart:4,body:1,stress:3},{mom:4,v:6}],
 ['장학금을 받아 볼게요‖goal','다음 학기에 장학금 60만 원을 받아 빚을 갚았습니다. 엄마는 장학 증서를 금고 안쪽에 붙였습니다.',{law:3,stress:9},{pay:60,v:4}],
 ['얼마가 모자란지 묻는다‖ask','7만 원이었습니다. 엄마는 그 돈 때문에 날마다 두 시간씩 더 열어 뒀습니다. 그날 처음으로 엄마 가게 장부를 봤습니다.',{insight:5,stress:4},{}]]},
vow:{n:'첫 월급날',who:'mom',t:'첫 월급을 받은 날 엄마가 전화했습니다. “고3 때 네가 갚는다고 한 거 기억나?” 엄마는 농담이라며 웃습니다. 학비로 빌린 돈은 아직 {D} 남아 있습니다.‖엄마에게 뭐라고 할까요?',o:[
 ['그럼요, 지금 다 갚을게요‖goal',DONE,{heart:8,stress:-10},{k:'all',v:15}],
 ['달마다 나눠서 갚을게요‖check','두 해 동안 달마다 보내기로 했습니다. 엄마는 그 돈이 들어올 때마다 전화를 합니다. 할 말은 늘 “밥은 먹었니”입니다.',{heart:4,stress:2},{k:'part',v:8}],
 ['조금만 더 기다려 주세요‖frank','엄마는 괜찮다고 했습니다. 전화를 끊기 전에 이번 달 이자가 얼마인지 말하려다 말았습니다.',{stress:9},{k:'no',v:-8}]]},
ask:{n:'부모님의 빚',who:'mom',t:'엄마 가게 서랍에서 오래된 대출 종이를 봤습니다. 내 학비로 빌린 돈이 아직 {D} 남아 있습니다. 엄마가 황급히 서랍을 닫습니다.‖이 빚을 어떻게 할까요?',o:[
 ['지금 다 갚는다‖goal',DONE,{heart:6,stress:-8},{k:'all',v:12}],
 ['달마다 나눠 갚는다‖check','두 해 동안 달마다 보내기로 했습니다. 엄마는 그 돈이 들어올 때마다 전화를 합니다.',{heart:3,stress:2},{k:'part',v:7}],
 ['모르는 척한다‖hide','엄마는 아무 말도 하지 않았습니다. 그 뒤로 가게 문 닫는 시간이 한 시간 늦어졌습니다.',{stress:8,heart:-3},{k:'no',v:-3}]]},
shop:{n:'가게를 내놓은 엄마',who:'mom',t:'부동산 앞을 지나다가 유리에 붙은 종이를 봤습니다. 엄마 분식집 주소입니다. 이자가 붙어 빚이 {D|이} 됐고, 은행이 더는 기다려 주지 않는답니다.‖어떻게 할까요?',o:[
 ['지금 다 갚는다‖goal','은행에 들렀다가 부동산에 가서 종이를 떼어 냈습니다. 엄마는 그날 가게에 온 사람들에게 떡볶이를 돌렸습니다.',{heart:7,stress:-6},{k:'all',v:10}],
 ['은행에 가서 나눠 갚기로 한다‖check','내 월급 통장을 보여 주고 세 해로 나눴습니다. 부동산 유리에 붙은 종이는 사흘 뒤에 없어졌습니다.',{heart:4,stress:4},{k:'long',v:5}],
 ['엄마 결정에 맡긴다‖hide','가게가 팔렸고 빚은 없어졌습니다. 엄마는 시장 안쪽 두 평짜리 자리를 얻어 다시 일을 시작했습니다. 문틈으로 겨울바람이 그대로 들어옵니다.',{stress:14,heart:-6},{k:'lost',v:-20,mom:-14,dad:-8}]]},
kept:{n:'동생이 기억하는 말',who:'sib',t:'명절에 동생이 설거지를 하다가 말합니다. “그때 갚는다고 했잖아. 나는 안 믿었거든.” 냉장고에는 엄마가 붙여 둔 ‘완납’ 종이가 아직 있습니다.‖동생에게 뭐라고 할까요?',o:[
 ['나도 반은 안 믿었어‖frank','동생이 웃다가 접시를 놓칠 뻔했습니다. 그날부터 동생은 돈 얘기를 나에게 제일 먼저 합니다.',{heart:6,stress:-8},{v:3}],
 ['다음은 네 차례야‖ease','동생이 지갑에서 만 원을 꺼내 식탁에 놨습니다. 엄마가 그 돈으로 수박을 사 왔습니다.',{stress:-12},{v:3}],
 ['엄마는 뭐라고 하셨어?‖ask','“은행 앞에서 한참 서 있었대. 우느라고.” 엄마는 부엌에서 못 들은 척했습니다.',{heart:8,stress:-4},{v:5}]]},
paid:{n:'달력보다 큰 종이',who:'mom',t:'엄마 가게에 들렀더니 벽에 ‘완납’ 종이가 붙어 있습니다. 옆에 걸린 달력보다 큽니다. 단골이 저게 뭐냐고 묻자 엄마가 나를 봅니다.‖단골에게 뭐라고 할까요?',o:[
 ['제 과외비예요‖frank','단골이 얼마였냐고 물었고 엄마가 대신 대답했습니다. 두 배로 부풀려서 말했습니다.',{heart:6,stress:-6},{v:4}],
 ['우리 엄마가 버틴 거예요‖care','엄마가 갑자기 멀쩡한 탁자를 닦았습니다. 단골은 그날 엄마 손을 한 번 더 잡고 갔습니다.',{heart:8,stress:-4},{v:6}],
 ['저거 이제 떼면 안 돼요?‖ease','다음에 가 보니 종이가 코팅돼 있었습니다. 못도 네 군데 박혀 있었습니다.',{stress:-11},{v:3}]]},
lost:{n:'동생의 말',who:'sib',t:'명절 저녁에 동생이 그릇을 세게 내려놓습니다. “엄마 가게 팔 때 왜 가만히 있었어? 학비로 빌린 돈이었잖아.{V}” 식탁이 조용해집니다.‖동생에게 뭐라고 할까요?',o:[
 ['미안하다고 한다‖frank','동생은 대답하지 않았습니다. 집에 갈 때 보니 내 가방에 반찬통이 하나 더 들어 있었습니다.',{heart:6,stress:6},{v:5}],
 ['지금이라도 넓은 가게를 얻어 드린다‖goal','한 달 뒤 큰길에 문이 달린 가게를 얻었습니다. 첫 손님은 동생이었습니다. 엄마는 돈을 안 받았습니다.',{heart:9,stress:-8},{cost:1500,mom:12,v:18}],
 ['그때는 나도 어려웠다고 한다‖hide','동생이 알았다고 했습니다. 그해에는 집에서 전화가 두 번 왔습니다. 둘 다 엄마가 걸었습니다.',{stress:10,heart:-3},{v:-4}]]},
kid:{n:'나중에 갚을게요',who:'kid',t:'아이가 과외 안내문을 들고 서 있습니다. 값을 보고 내가 잠깐 멈추자 아이가 말합니다. “나중에 갚을게요.” 고3 때 우리 집에서도 비슷한 얘기를 했습니다.‖아이에게 뭐라고 할까요?',o:[
 ['안 갚아도 돼, 해 봐‖care','아이가 안내문을 두 번 접어 주머니에 넣었습니다. 석 달 뒤 성적표를 먼저 보여 줬습니다. 조금 올랐습니다.',{heart:6,stress:-3},{cost:300}],
 ['종이에 써서 냉장고에 붙이자‖rule','아이가 이름과 날짜를 적었습니다. 그 뒤로 냉장고를 열 때마다 둘이 한 번씩 봤습니다.',{heart:4,insight:4,stress:-5},{}],
 ['우리 엄마 가게 얘기를 해 준다‖frank','내 과외비 때문에 엄마가 밤 열한 시까지 가게를 열던 얘기를 했습니다. 아이는 인터넷 강의부터 들어 보겠다고 했습니다.',{heart:7,insight:3,stress:-4},{}]]}};
/* what is told next at work. x {r, m the month, L loan, vow, hd told, mom, kid the child's age, had} */
function due(x){const L=x.L,h=x.hd||{};
 if(L&&!L.end&&!L.pay){if(!L.no&&x.r>=1)return x.vow?'vow':'ask';if(L.no&&x.m-L.no>=WAIT&&x.mom)return 'shop'}
 if(['paid','lost'].includes(L?.end)&&x.m-L.at>=LATE&&x.mom&&!h.kept&&!h.paid&&!h.lost)return L.end==='lost'?'lost':x.vow?'kept':'paid';
 if(x.had&&x.kid>=16&&x.kid<=20&&!h.kid)return 'kid';return null}
/* one month of the loan: what leaves my purse */
function step(L,m){if(!L||L.end)return 0;if(L.pay){const a=Math.min(L.pay[0],L.n);L.pay[1]--;L.n=Math.max(0,L.n-a);if(L.pay[1]<=0||L.n<=0){L.n=0;delete L.pay;L.end='paid';L.at=m}return a}L.n=Math.round(L.n*(1+RATE)*10)/10;return 0}
function settle(L,k,m){const n=Math.round(L.n);if(k==='all'){L.end='paid';L.at=m;L.n=0;delete L.pay;return n}if(k==='part'||k==='long'){const c=k==='long'?36:24;L.pay=[Math.max(1,Math.ceil(n*(k==='long'?1.08:1.05)/c)),c];L.n=L.pay[0]*c;return 0}if(k==='no')L.no=m;if(k==='lost'){L.end='lost';L.at=m;L.n=0}return 0}
const api={LIMIT,limit,room,strain,GROWN,RATE,WAIT,LATE,SC,due,step,settle};
if(NODE){module.exports=api;return}
/* ================= the life ================= */
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,Mk=()=>root.VerdictMarket,Pa=()=>root.VerdictParents,Bk=()=>root.VerdictBook,Ci=()=>root.VerdictCircle,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hm=()=>root.VerdictMates.state(),pre=()=>!!T()?.pre,rel=()=>T().m-(T().m0||0),won=n=>pre()?`${Math.round(n).toLocaleString()}만 원`:Mk().won(Math.round(n)),J=k=>`<i data-juice="${k}" hidden></i>`;
const left=()=>{const m=T()?.hm;return !m?0:pre()?Math.round(m.debt||0):m.loan&&!m.loan.end?Math.round(m.loan.n):0};
const costOf=(z,k)=>z.k==='all'?left():z.cost?pre()?z.cost:Math.round(Mk().price('day',z.cost,Mk().year())):0;
const jo=(w,a,b)=>{const c=(w.charCodeAt(w.length-1)-0xAC00)%28;return c?a:b},words=t=>String(t).replace(/\{D(\|이)?\}/g,(_,j)=>{const w=won(left());return w+(j?jo(w,'이','가'):'')}).replace('{V}',hm().vow?' 꼭 갚는다며.':'');
const facesOf=w=>{const F=Pa()?.faces?.()||[],f=n=>F.find(x=>x[1]===n);return w==='dad'?f('아빠'):w==='mom'?f('엄마')||['f2-7','엄마']:w==='sib'?['m1-4','동생']:null};
function scene(id){const s=SC[id],f=facesOf(s.who),has=pre()?T().won||0:Math.floor(S.cash);ui.hd=id;modal(s.n,`${J('witness')}${f?`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${f[0]}.webp" alt=""></span><div><b>${f[1]}</b><small>우리 집</small></div></div>`:''}<p class="fi-lead">${esc(words(s.t))}</p><div class="qk-opts">${s.o.map((o,i)=>{const z=o[3]||{},c=costOf(z),P={n:left()};if(/part|long/.test(z.k||''))settle(P,z.k,0);return `<button class="qk-opt" style="--i:${i}" data-action="hdPick" data-i="${i}" ${c&&has<c?pre()?'disabled data-why="모은 돈이 모자라요."':Mk().short(c):''}><span><span>${esc(o[0])}</span>${c?`<b>${won(c)}</b>`:P.pay?`<b>달마다 ${won(P.pay[0])}씩 ${P.pay[1]}달</b>`:z.k==='no'?'<b>이자가 계속 붙어요</b>':z.k==='lost'?'<b>엄마가 가게를 팔아요</b>':''}</span></button>`}).join('')}</div>`,'<span hidden></span>')}
function pick(i){const id=ui.hd,s=SC[id],o=s?.o[i],m=hm();if(!o)return;const z=o[3]||{},c=costOf(z);if(c&&(pre()?T().won||0:Math.floor(S.cash))<c)return;ui.hd=null;(m.hd??={})[id]=1;
 if(pre()){if(c)T().won-=c;if(z.pay)m.debt=Math.max(0,(m.debt||0)-z.pay)}
 else{if(c){S.cash-=c;Bk()?.line?.('give',-c)}if(z.k&&m.loan)settle(m.loan,z.k,T().m);const q=Ds().state().q;if(/^(hd|mtdebt)/.test(q[0]?.[1]||''))q.shift();Ci()?.note(s.n)}
 Pa()?.nudge?.(z.dad||0,z.mom||0,z.v||0);const d=Mo().change(T().st,o[2],pre()?.5:undefined);save();
 modal(s.n,`${J(z.k==='lost'?'flip':z.k==='all'?'verdict':'echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(o[1])}</blockquote>${Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''}`,`<button class="btn primary full" data-action="${pre()?'hubGo':'dsNext'}">${pre()?'돌아가기 ▶':Ds().pending()?'계속 ▶':Ds().state().out?'돌아가기 ▶':'집무실로 ▶'}</button>`)}
/* half a year at the university (gear.js term) */
function term(){const m=T()?.hm;if(!m||!pre()||T().pre.hs||!(m.debt>0))return;m.had=1;const [d,o]=strain(m.debt);Pa()?.nudge?.(-d,-o,0)}
function pop(){const t=T(),m=t?.hm;if(!m||!pre()||t.pre.hs||m.at===t.pre.t)return false;const n=t.pre.t,h=m.hd||{},id=!h.night&&m.debt>=250&&n>=2&&n<10&&Pa()?.dadHere()?'night':!h.light&&m.debt>=450&&n>=4&&n<12?'light':null;if(!id)return false;m.at=n;save();scene(id);return true}
function month(){const t=T(),m=t?.hm;if(!m||pre()||S.ended)return;if(m.debt>0&&!m.loan){m.loan={n:Math.round(m.debt*GROWN),m:t.m};m.had=1;m.debt=0}
 /* what I borrowed myself before the first pay: nine years for the tuition, five for the first home together (prologue.js) */
 if(!m.own){m.own=[];const tu=root.VerdictTuition?root.VerdictTuition.owed():t.f.tuition?[9,108]:null;if(tu)m.own.push([...tu,'tu']);if(t.f.nest)m.own.push([35,60])}
 for(const o of m.own)if(o[1]>0){o[1]--;S.cash-=o[0];Bk()?.line?.('loan',-o[0]);if(!o[1])Ci()?.note(o[2]==='tu'||o[0]===9?'학자금 대출을 다 갚은 날':'첫 집 대출을 다 갚은 날')}if(m.own.some(o=>o[1]>0))Ci()?.owe?.();
 const L=m.loan;if(L&&!L.end&&!L.pay&&t.k?.momGone)L.end='gone';if(L&&!L.end){const was=!!L.pay,a=step(L,t.m);if(a){S.cash-=a;Bk()?.line?.('give',-a);Ci()?.owe?.()}else{const [d,o]=strain(L.n/GROWN);Pa()?.nudge?.(-d/6,-o/6,0)}if(was&&L.end){Ci()?.note('부모님 빚을 다 갚은 날');Pa()?.nudge?.(3,3,8);toast('부모님 빚을 다 갚았어요. 엄마가 ‘완납’ 종이 사진을 보냈어요')}}
 const q=Ds().state().q;if(q.some(q=>/^hd/.test(q[1])))return;const c=t.k?.child,id=due({r:rel(),m:t.m,L,vow:m.vow,hd:m.hd,had:m.had,mom:!t.k?.momGone,kid:c?(t.m-(c.m??t.m))/12:0});if(id)q.push(['c','hd',id])}
function show(q){const id=q[1]==='mtdebt'?(hm().loan?hm().vow?'vow':'ask':null):q[2];if(!SC[id]||/^(vow|ask|shop)$/.test(id)&&!left()){Ds().state().q.shift();save();return Ds().next()}scene(id)}
/* paying of my own will, from the page of my parents */
const tile=()=>{const n=left(),L=T()?.hm?.loan;return n>0?L?.pay?{d:`달마다 ${won(L.pay[0])} · ${L.pay[1]}달 남음`,off:1}:{d:`${won(n)} 남음`}:null};
function back(){const n=left(),has=pre()?T().won||0:Math.max(0,Math.floor(S.cash));if(!n||T().hm.loan?.pay)return;const A=[...new Set([n,Math.round(n/2),Math.round(n/5)])].filter(x=>x>0);ui.hdA=A;modal('부모님 빚 갚기',`${J('order')}<p class="fi-lead">내 학비로 빌린 돈이 ${won(n)} 남아 있습니다. 다 갚을 때까지 두 분이 늦게까지 일하십니다.</p><p class="qk-q">얼마를 갚을까요?</p><div class="qk-opts">${A.map((a,i)=>`<button class="qk-opt" style="--i:${i}" data-action="hdBackOk" data-i="${i}" ${has<a?pre()?'disabled data-why="모은 돈이 모자라요."':Mk().short(a):''}><span><span>${['전부','절반만','조금만'][i]}</span><b>${won(a)}</b></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="paOpen">그만둔다</button>')}
function backOk(i){const a=ui.hdA?.[i],m=T().hm,n=left();if(!a||a>n||(pre()?T().won||0:Math.floor(S.cash))<a)return;if(pre()){T().won-=a;m.debt=Math.max(0,m.debt-a)}else{S.cash-=a;Bk()?.line?.('give',-a);if(a>=n)settle(m.loan,'all',T().m);else m.loan.n-=a}const all=a>=n;Pa()?.nudge?.(all?4:1,all?4:1,all?12:4);const d=Mo().change(T().st,{heart:all?5:2,stress:all?-8:-2},pre()?.5:undefined);if(!pre()&&all)Ci()?.note('부모님 빚을 다 갚은 날');save();
 modal('부모님 빚 갚기',`${J(all?'verdict':'echo')}<blockquote class="t4-excerpt t4-reveal-a">${all?DONE:'엄마가 장부를 꺼내 오늘 날짜와 금액을 적었습니다. 남은 돈 옆에는 작은 별을 그렸습니다.'}</blockquote>${Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''}`,'<button class="btn primary full" data-action="paOpen">부모님 화면으로 ▶</button>')}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),f={hdPick:pick,hdBack:back,hdBackOk:backOk}[el?.dataset.action];if(!f||el.disabled||!T()||S.ended)return before(e);e.preventDefault();f(+(el.dataset.i??0))};
root.VerdictHomeDebt={...api,left,tile,term,pop,month,show,title:q=>SC[q[2]]?.n||'부모님의 빚',sub:()=>'우리 집'};
})(typeof window!=='undefined'?window:globalThis);
