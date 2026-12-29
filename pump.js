/* v16 a stock that everybody whispers about (planner: "작전주"). Not a firm to be read but a phone call: it comes a few times in a life, doubles for some,
 * and is gone by the time the news explains it. Each step shows its chance; what it leaves behind may be asked about years later (destiny.js SEED pump).
 *  THEME  [from, to, title, who calls, the call, what it turned out to be]
 * Pure rules first (tests/pump.test.cjs). Saved in S.turn.op = {at, n, done, on:{t, a, m, x}} */
(root=>{'use strict';
const hash=(typeof module!=='undefined'&&module.exports?require('./people_facts.js'):root.VerdictFacts).hash;
const THEME=[
 ['kin',2012,2028,'같은 고등학교',['사무실 옆자리','소식이 빠른 사람','m2-1'],'사무실 옆자리 동료가 닷새째 주가가 오르는 밥솥 회사 얘기를 합니다. “사장이 이번 선거에 나온 후보랑 고등학교 동창이래. 밥솥이 잘 팔리는지는 몰라도 돼.”‖이 회사 주식을 살까요?','두 사람은 같은 고등학교를 나왔지만 졸업한 해가 스물여섯 해나 차이 났습니다. 회사는 밥솥이 안 팔려 문을 닫았습니다.'],
 ['ship',2014,2032,'바다 밑 보물선',['동창회 총무','단체방 관리자','m2-6'],'동창회 총무가 단체방에 화살표가 그려진 흐릿한 바닷속 사진을 올렸습니다. “이 회사가 백 년 전에 가라앉은 배를 찾았대. 금괴가 이백 톤이나 실렸대.”‖이 회사 주식을 살까요?','배는 있었습니다. 금은 없었습니다. 사진 속 화살표는 회사 직원이 그렸답니다.'],
 ['mask',2020,2023,'돌아가지 않는 공장',['약국 앞 줄','앞사람','f2-6'],'약국 앞에서 마스크를 사려고 줄을 섰는데 앞사람이 주식 얘기를 꺼냅니다. “마스크 만드는 기계에 고무줄을 대는 회사가 있대요.”‖이 회사 주식을 살까요?','그 회사는 두 해 전부터 고무줄을 만들지 않았습니다. 사장만 자기 주식을 다 팔았습니다.'],
 ['magnet',2023,2030,'떠 있는 돌멩이',['헬스장 옆 사람','러닝머신 위','m1-8'],'헬스장 옆 사람이 돌멩이가 공중에 떠 있는 동영상을 보여 줍니다. “이게 진짜면 세상이 바뀐대. 가짜여도 주가는 다음 주까지 오른대.”‖이 회사 주식을 살까요?','돌멩이는 다시 가라앉았고 논문 내용도 인정받지 못했습니다. 주가는 소문대로 다음 주까지만 올랐습니다.'],
 ['drug',2013,2060,'신약 시험 마지막 단계',['병원 대기실','아는 간호사의 언니','f2-5'],'병원 대기실에서 아는 간호사의 언니가 이름을 세 번 바꾼 제약 회사 얘기를 합니다. “다음 달에 치매를 고치는 약을 발표한대.” 엄마 생각이 나서 끝까지 들었습니다.‖이 회사 주식을 살까요?','약은 쥐에게만 들었습니다. 회사 이름은 네 번째로 바뀌었습니다.'],
 ['land',2015,2060,'남쪽 바다 리조트',['골프장 휴게실','명함이 두 장인 사람','m3-1'],'골프장 휴게실에서 명함이 두 장인 사람이 바다가 유난히 파랗게 그려진 리조트 그림을 보여 줍니다. “이 회사가 섬 하나를 통째로 사서 카지노를 짓는대.”‖이 회사 주식을 살까요?','밀물이 들어오면 섬이 통째로 물에 잠겼습니다. 리조트 그림을 그린 회사는 돈을 못 받아 소송을 냈습니다.'],
 ['robot',2025,2060,'커피 내리는 로봇',['택시 뒷자리','라디오보다 큰 소리','m2-11'],'택시 기사님이 신호에 걸릴 때마다 휴대폰으로 주가를 봅니다. “이 로봇 회사 주가가 어제 삼십 프로, 오늘도 삼십 프로 올랐어요. 내일도 오른대요.” 신호가 바뀌어도 출발하지 않습니다.‖이 회사 주식을 살까요?','로봇 안에 사람이 들어 있지는 않았습니다. 다만 회사에 로봇이 한 대뿐이었고 그마저도 빌린 거였습니다.'],
 ['star',2030,2060,'달 뒷면의 광산',['동네 세탁소','다림질하던 주인','m3-5'],'세탁소 주인이 다림질을 멈추고 달에 광산을 짓는 회사 얘기를 합니다. “달에서 캔 광물을 판대요. 벌써 예약이 다 찼대요.” 셔츠에 다리미 자국이 났습니다.‖이 회사 주식을 살까요?','회사에서는 아무도 달에 가지 않았습니다. 회사 주소를 찾아가 보니 세탁소에서 두 정거장 떨어진 곳에 있는 문 닫은 노래방이었습니다.']];
const UP=['주가가 올라 밥을 먹다가도 화면을 봅니다. 단체방에서는 이제부터 더 오른답니다. 누가 “판 사람 있어요?”라고 묻는데 아무도 대답하지 않습니다.','아침에 일어나 휴대폰을 보니 주가가 또 올랐습니다. 이 주식을 알려 준 사람이 밥을 사 달래서 한 끼 샀습니다.','점심값을 내다가 주식 앱을 열어 보니 수익이 점심값의 삼백 배나 됩니다. 뒤에서 기다리던 사람이 헛기침을 합니다.','주식 단체방에 사람이 몰려 벌써 천 명이 넘었답니다. 새로 들어온 사람들은 다들 “지금 사도 돼요?”부터 묻습니다.','뉴스에 회사 이름이 나왔습니다. 회사에 좋은 소식인지 나쁜 소식인지 앵커도 모르는 눈치인데 주가는 또 올랐습니다.','엄마가 전화로 묻습니다. “너 혹시 그 주식 아니? 미용실에서 다들 그 얘기야.”','꿈에서도 주가를 봤습니다. 잠에서 깨서 확인하니 꿈에서 본 값보다 조금 더 올라 있었습니다. 다시 잠이 안 왔습니다.','알려 준 사람이 차를 바꿨습니다. 창문을 내리고 손을 흔듭니다. “아직 안 팔았지?”'];
const DOWN=['월요일 아침 아홉 시에 주가가 뚝 떨어졌습니다. 팔려고 해도 사는 사람이 없어 사흘 뒤에야 팔렸습니다.','점심을 먹는 40분 사이에 주가가 폭락했습니다. 숟가락을 놓고 확인했을 때는 이미 바닥까지 떨어져 있었습니다.','‘거래 정지’ 안내가 떠서 주식을 팔 수 없었습니다. 두 달 뒤 거래가 다시 시작되자마자 주가가 폭락했습니다.','천이백 명이 있던 단체방이 갑자기 사라졌습니다. 주식도 거의 휴지 값이 됐습니다.'];
/* first the call; if there is money in it, three months on it has doubled or gone; then once more, the last time */
const STEP=[{p:.5,up:1.8,down:.2},{p:.34,up:2.4,down:.1}];
const nextAt=(seed,n)=>n?46+Math.floor(hash(seed,'opg',n)*38):16+Math.floor(hash(seed,'opf')*30);
const pick=(y,done,seed)=>{const L=THEME.filter(t=>!done.includes(t[0])&&y>=t[1]&&y<t[2]);return L.length?L[Math.floor(hash(seed,'opk',done.length)*L.length)][0]:null};
const turn=(seed,id,i)=>{const s=STEP[i];return hash(seed,'opr',id,i)<s.p?s.up:s.down};
const api={THEME,STEP,nextAt,pick,turn};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
const T=()=>S.turn,Ds=()=>root.VerdictDestiny,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const G=()=>T().op??={at:0,n:0,done:[]},seed=()=>Ds().state().seed,won=n=>Mk().won(Math.round(n)),have=()=>Math.floor(S.cash),J=k=>`<i data-juice="${k}" hidden></i>`,quote=x=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(x)}</blockquote>`;
const FX=fx=>{const d=Mo().change(T().st,fx);return Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''},th=id=>THEME.find(t=>t[0]===id);
const opt=(i,l,s,no)=>`<button class="qk-opt" style="--i:${i}" data-action="opPick" data-i="${i}" ${no?'disabled':''}><span><span>${esc(l)}</span>${s?`<b>${s}</b>`:''}</span></button>`,face=w=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${w[2]}.webp" alt=""></span><div><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div>`;
const go=()=>`<button class="btn primary full" data-action="dsNext">${Ds().pending()?'계속 ▶':'돌아가기 ▶'}</button>`,sizes=()=>[.1,.4].map(k=>Math.max(30,Math.round(have()*k/10)*10));
function month(m){const g=G(),r=m-(T().m0||0),q=Ds().state().q,y=Mk().year();if(g.on){if(m-g.on.m>=3&&!q.some(x=>x[1]==='opstep')){g.on.m=m;q.push(['c','opstep',g.on.t])}return}
 g.at||=nextAt(seed(),0);if(r<g.at||have()<200)return;const id=pick(y,g.done,seed());g.n++;g.at=r+nextAt(seed(),g.n);if(id){g.done.push(id);q.push(['c','opcall',id])}}
const TITLE={opcall:q=>th(q[2])[3],opstep:q=>th(q[2])[3]},SUB={opcall:'귓속말',opstep:'내가 산 주식'};
function show(q){const t=th(q[2]),g=G();if(!t||q[1]==='opstep'&&!g.on){Ds().state().q.shift();save();return Ds().next()}
 if(q[1]==='opcall'){const a=sizes();return modal(t[3],`${J('witness')}${face(t[4])}<p class="fi-lead">${esc(t[5])}</p><div class="qk-opts">${opt(0,'조금 산다',won(a[0]),a[0]>have())}${opt(1,'크게 산다',won(a[1]),a[1]>have())}${opt(2,'웃고 넘긴다')}${opt(3,'금융감독원에 알린다‖rule','실명으로 신고해야 해요')}</div>`,`<p class="se-note">석 달 뒤 주가가 두 배 가까이 오를 확률 ${STEP[0].p*100}%. 떨어지면 넣은 돈의 5분의 1만 남아요</p>`)}
 const i=g.on.i,x=turn(seed(),t[0],i),v=g.on.a*g.on.x*x;
 if(x<1){Ds().state().q.shift();S.cash+=v;const lost=g.on.a-v,f=FX({stress:lost>S.salary*3?18:10,insight:4});g.on=null;const h=root.VerdictBook;h?.line('inv',v);root.VerdictCircle?.note(`${t[3]}에 돈을 넣은 해`);save();return modal(t[3],`${J('flip')}${quote(`${DOWN[THEME.indexOf(t)%DOWN.length]} ${t[6]}`)}<p class="cr-result">${won(v)}만 남았습니다. ${lost>0?`${won(lost)}을 잃었습니다.`:'넣은 돈은 건졌습니다.'}</p>${f}`,go())}
 return modal(t[3],`${J('evidence')}<div class="wg-top"><b>${won(v)}</b><span>넣은 돈 ${won(g.on.a)}</span></div><p class="fi-lead">${i?'주가가 또 올랐습니다. 단체방에 폭죽 그림이 삼백 개나 올라왔는데 처음 이 주식 얘기를 꺼낸 사람은 방을 나갔습니다.‖지금 가진 주식을 어떻게 할까요?':root.VerdictCircle.athome(UP[THEME.indexOf(t)%UP.length])}</p><div class="qk-opts">${opt(0,'다 판다',won(v))}${i?opt(3,'팔고 단체방에 팔라고 알린다‖care',won(v))+opt(4,'팔고 소문을 낸 사람을 신고한다‖rule',won(v)):opt(1,'넣은 돈만 빼고 나머지는 둔다‖gain',won(Math.min(v,g.on.a))+' 빼기')+opt(2,'더 기다린다',`더 오를 확률 ${Math.round(STEP[1].p*100)}% · 떨어지면 10분의 1만 남아요`)}</div>`,'<span hidden></span>')}
function pick_(i){const q=Ds().state().q[0],t=q&&th(q[2]),g=G();if(!t)return;
 if(q[1]==='opcall'){const a=sizes()[i];if(i<2&&a>have())return;Ds().state().q.shift();if(i<2){S.cash-=a;root.VerdictBook?.line('inv',-a);g.on={t:t[0],a,x:1,i:0,m:T().m};const f=FX({stress:5});save();return modal(t[3],`${J('order')}${quote('빨간 매수 버튼을 눌러 1초 만에 주식을 샀습니다. 회사가 뭘 만드는지는 사고 나서 찾아봤습니다.')}<p class="small">석 달 뒤에 주가가 얼마나 달라졌는지 알 수 있어요.</p>${f}`,go())}
  const f=FX(i===2?{stress:-3,insight:2}:{law:3,insight:3,fame:2,stress:3});if(i===3)Ds().plant(Ds().state(),'kind3',Ds().yr(),'pump:tell');save();return modal(t[3],`${J('echo')}${quote(i===2?`주식을 안 산 걸 석 달 동안 두 번 후회했습니다. 넉 달째에 그 회사가 뉴스에 나왔습니다. ${t[6]}`:`신고서 두 장을 썼습니다. 담당자가 말했습니다. “이거 여덟 번째 신고예요.” ${t[6]}`)}${f}`,go())}
 if(q[1]!=='opstep'||!g.on||(g.on.i?[1,2]:[3,4]).includes(i))return;const x=turn(seed(),t[0],g.on.i);if(x<1)return;const v=g.on.a*g.on.x*x;Ds().state().q.shift();
 if(i===2){g.on.x*=x;g.on.i=1;g.on.m=T().m;save();return modal(t[3],`${J('witness')}${quote('주가를 그만 보려고 휴대폰을 엎어 놓았습니다. 5분 뒤에 다시 주가를 확인하고 휴대폰을 엎어 놓았습니다.')}${FX({stress:7})}`,go())}
 if(i===1){const out=Math.min(v,g.on.a);S.cash+=out;root.VerdictBook?.line('inv',out);g.on={...g.on,a:v-out,x:1,i:1,m:T().m};save();return modal(t[3],`${J('order')}${quote('처음 넣은 돈만큼 주식을 팔았습니다. 남은 돈은 잊고 지내기로 했는데도 하루에 여섯 번씩 주가를 확인했습니다.')}${FX({insight:3,stress:-2})}`,go())}
 S.cash+=v;root.VerdictBook?.line('inv',v);const big=v>=g.on.a*1.5;g.on=null;if(i===4)Ds().plant(Ds().state(),'kind3',Ds().yr(),'pump:tell');else if(v>=(S.salary||340)*3)Ds().plant(Ds().state(),'pump',Ds().yr());save();return modal(t[3],`${J('verdict')}${quote((i===3?'단체방에 ‘지금 파세요’라고 쓰자마자 쫓겨났습니다. 석 달 뒤 모르는 번호로 문자가 왔습니다. ‘그때 그 말 보고 팔았어요. 전세금이었어요.’ ':i===4?'신고서에 단체방 이름을 적었습니다. 조사관이 물었습니다. “선생님은 언제 파셨어요?” 그날 팔았다고 사실대로 적었습니다. ':'주식을 다 팔고 나니 마음이 놓였습니다. 이튿날 주가가 더 올라서 아쉬웠지만 보름 뒤 뉴스를 보니 그때 팔길 잘했다 싶었습니다. ')+t[6])}<p class="cr-result">${won(v)}을 손에 쥐었습니다.</p>${FX(i===3?{heart:5,stress:-6}:i===4?{law:4,insight:2,stress:3}:{stress:big?-10:-4,insight:3})}`,go())}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]');if(el?.dataset.action!=='opPick'||el.disabled||!T()||S.ended)return before(e);e.preventDefault();pick_(+el.dataset.i)};
root.VerdictPump={...api,value:()=>{const o=T()?.op?.on;return o?Math.round(o.a*o.x):0},month,show,title:q=>TITLE[q[1]](q),sub:q=>SUB[q[1]]};
})(typeof window!=='undefined'?window:globalThis);
