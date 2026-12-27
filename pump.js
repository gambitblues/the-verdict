/* v16 a stock that everybody whispers about (planner: "작전주"). Not a firm to be read but a phone call: it comes a few times in a life, doubles for some,
 * and is gone by the time the news explains it. Each step shows its chance; what it leaves behind may be asked about years later (destiny.js SEED pump).
 *  THEME  [from, to, title, who calls, the call, what it turned out to be]
 * Pure rules first (tests/pump.test.cjs). Saved in S.turn.op = {at, n, done, on:{t, a, m, x}} */
(root=>{'use strict';
const hash=(typeof module!=='undefined'&&module.exports?require('./people_facts.js'):root.VerdictFacts).hash;
const THEME=[
 ['kin',2012,2028,'같은 고등학교',['사무실 옆자리','귀가 밝은 사람','m2-1'],'“그 밥솥 회사 사장이 이번 후보랑 고등학교 동창이래. 밥솥은 몰라도 돼.” 정말로 밥솥 얘기는 한마디도 안 합니다. 주가는 닷새째 오릅니다.','동창이 맞긴 했습니다. 졸업한 해가 스물여섯 해 달랐습니다. 밥솥 회사는 밥솥이 안 팔려서 문을 닫았습니다.'],
 ['ship',2014,2032,'바다 밑 보물선',['동창회 총무','단체방 관리자','m2-6'],'“백 년 전에 가라앉은 배를 찾았대. 금괴가 이백 톤이래.” 흐릿한 바닷속 사진이 한 장 올라왔습니다. 화살표가 그려져 있습니다.','배는 있었습니다. 금은 없었습니다. 사진 속 화살표는 회사 직원이 그렸답니다.'],
 ['mask',2020,2023,'돌아가지 않는 공장',['약국 앞 줄','앞사람','f2-6'],'마스크 줄에서 앞사람이 속삭입니다. “이거 만드는 회사 말고요, 이거 만드는 기계 만드는 회사 말고요, 그 기계에 들어가는 고무줄 회사요.”','고무줄 회사는 고무줄을 두 해 전에 그만 만들었습니다. 사장만 주식을 다 팔았습니다.'],
 ['magnet',2023,2030,'떠 있는 돌멩이',['헬스장 옆 사람','러닝머신 위','m1-8'],'동영상에서 돌멩이가 공중에 떠 있습니다. “이거 진짜면 세상이 바뀐대. 가짜면? 가짜여도 다음 주까지는 오른대.”','돌멩이는 다시 가라앉았습니다. 논문도 가라앉았습니다. 다음 주까지라는 말은 맞았습니다.'],
 ['drug',2013,2060,'임상 마지막 단계',['병원 대기실','아는 간호사의 언니','f2-5'],'“다음 달에 약 발표 난대. 치매가 그냥 낫는대.” 엄마 생각이 나서 끝까지 들었습니다. 회사 이름은 세 번 바뀌었답니다.','약은 쥐에게만 들었습니다. 회사 이름은 네 번째로 바뀌었습니다.'],
 ['land',2015,2060,'남쪽 바다 리조트',['골프장 휴게실','명함이 두 장인 사람','m3-1'],'“섬 하나를 통째로 산대. 카지노가 들어온대.” 조감도가 근사합니다. 바다 색이 조금 지나치게 파랗습니다.','섬은 물이 차면 사라지는 섬이었습니다. 조감도를 그린 회사는 돈을 못 받아서 소송을 냈습니다.'],
 ['robot',2025,2060,'커피 내리는 로봇',['택시 뒷자리','라디오보다 큰 소리','m2-11'],'기사님이 신호마다 휴대폰을 봅니다. “로봇 회사인데 어제 삼십 프로, 오늘 삼십 프로. 손님, 내일도 간대요.” 신호가 바뀌었는데 안 갑니다.','로봇 안에 사람이 들어 있던 건 아니었습니다. 로봇이 한 대뿐이었습니다. 빌린 거였습니다.'],
 ['star',2030,2060,'달 뒷면의 광산',['동네 세탁소','다림질하던 주인','m3-5'],'세탁소 주인이 다리미를 세웁니다. “달에서 캔 걸 판대요. 벌써 예약이 찼대요.” 셔츠에 다리미 자국이 났습니다.','달에는 아무도 안 갔습니다. 회사 주소는 세탁소에서 두 정거장이었습니다. 문 닫은 노래방이었습니다.']];
const UP=['올랐습니다. 밥을 먹다가도 화면을 봅니다. 단체방에서는 이제 시작이랍니다. 누가 묻습니다. “판 사람 있어요?” 아무도 대답하지 않습니다.','아침에 일어나면 휴대폰부터 찾습니다. 숫자가 빨갛습니다. 알려 준 사람이 밥을 사랍니다. 샀습니다.','점심값을 계산하다가 주식 창을 먼저 열었습니다. 점심값 삼백 번이 벌려 있습니다. 뒷사람이 헛기침을 합니다.','모르는 사람이 단체방에 들어왔습니다. 천 명이 넘었답니다. 인사가 전부 “지금 사도 돼요?”입니다.','뉴스에 회사 이름이 나왔습니다. 좋은 뉴스인지 나쁜 뉴스인지 앵커도 모르는 눈치입니다. 값은 또 올랐습니다.','엄마가 전화로 묻습니다. “너 혹시 그 주식 아니? 미용실에서 다들 그 얘기야.” 미용실까지 갔습니다.','꿈에 숫자가 나왔습니다. 깨서 보니 꿈보다 조금 높았습니다. 다시 못 잤습니다.','알려 준 사람이 차를 바꿨습니다. 창문을 내리고 손을 흔듭니다. “아직 안 팔았지?”'];
const DOWN=['월요일 아침 아홉 시, 화면이 파랬습니다. 팔려고 눌렀는데 사는 사람이 없었습니다. 사흘 뒤에야 팔렸습니다.','점심을 먹는 40분 사이에 끝났습니다. 숟가락을 놓고 봤을 때는 이미 바닥이었습니다.','‘거래 정지’라는 네 글자가 떴습니다. 두 달 뒤에 풀렸고, 풀리자마자 내려앉았습니다.','단체방이 없어졌습니다. 사람 천이백 명이 한꺼번에 사라졌습니다. 값도 같이 사라졌습니다.'];
/* first the call; if there is money in it, three months on it has doubled or gone; then once more, the last time */
const STEP=[{p:.5,up:1.8,down:.2},{p:.34,up:2.4,down:.12}];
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
 if(q[1]==='opcall'){const a=sizes();return modal(t[3],`${J('witness')}${face(t[4])}<p class="fi-lead">${esc(t[5])}</p><div class="qk-opts">${opt(0,'조금 산다',won(a[0]),a[0]>have())}${opt(1,'크게 산다',won(a[1]),a[1]>have())}${opt(2,'웃고 넘긴다')}${opt(3,'금융감독원에 알린다','이름을 적어 내야 해요')}</div>`,`<p class="se-note">석 달 뒤 두 배 가까이 될 확률 ${STEP[0].p*100}%. 아니면 다섯에 하나만 남아요</p>`)}
 const i=g.on.i,x=turn(seed(),t[0],i),v=g.on.a*g.on.x*x;
 if(x<1){Ds().state().q.shift();S.cash+=v;const lost=g.on.a-v,f=FX({stress:lost>S.salary*3?18:10,insight:4});g.on=null;const h=root.VerdictBook;h?.line('inv',v);root.VerdictCircle?.note(`${t[3]}에 돈을 넣은 해`);save();return modal(t[3],`${J('flip')}${quote(`${DOWN[THEME.indexOf(t)%DOWN.length]} ${t[6]}`)}<p class="cr-result">${won(v)}만 남았습니다. ${lost>0?`${won(lost)}을 잃었습니다.`:'넣은 돈은 건졌습니다.'}</p>${f}`,go())}
 return modal(t[3],`${J('evidence')}<div class="wg-top"><b>${won(v)}</b><span>넣은 돈 ${won(g.on.a)}</span></div><p class="fi-lead">${i?'또 올랐습니다. 단체방에 폭죽 그림이 삼백 개 올라왔습니다. 처음 말을 꺼낸 사람은 방을 나갔습니다.':UP[THEME.indexOf(t)%UP.length]}</p><div class="qk-opts">${opt(0,'다 판다',won(v))}${i?opt(3,'팔고 방에 ‘지금 파세요’라고 쓴다',won(v))+opt(4,'팔고 누가 시작했는지 신고한다',won(v)):opt(1,'넣은 돈만 빼고 둔다',won(Math.min(v,g.on.a))+' 빼기')+opt(2,'더 기다린다',`더 오를 확률 ${Math.round(STEP[1].p*100)}% · 아니면 열에 하나만 남아요`)}</div>`,'<p class="se-note">아무도 끝나는 날을 말해 주지 않아요</p>')}
function pick_(i){const q=Ds().state().q[0],t=q&&th(q[2]),g=G();if(!t)return;
 if(q[1]==='opcall'){const a=sizes()[i];if(i<2&&a>have())return;Ds().state().q.shift();if(i<2){S.cash-=a;root.VerdictBook?.line('inv',-a);g.on={t:t[0],a,x:1,i:0,m:T().m};const f=FX({stress:5});save();return modal(t[3],`${J('order')}${quote('사는 단추는 빨간색이었습니다. 1초 만에 샀습니다. 회사가 뭘 만드는지는 산 다음에 찾아봤습니다.')}<p class="small">석 달 뒤에 알게 돼요.</p>${f}`,go())}
  const f=FX(i===2?{stress:-3,insight:2}:{law:3,insight:3,fame:2,stress:3});if(i===3)Ds().plant(Ds().state(),'kind3',Ds().yr());save();return modal(t[3],`${J('echo')}${quote(i===2?`석 달 동안 두 번 후회했습니다. 넉 달째에 뉴스가 났습니다. ${t[6]}`:`신고서 두 장을 썼습니다. 담당자가 말했습니다. “이거 여덟 번째 신고예요.” ${t[6]}`)}${f}`,go())}
 if(q[1]!=='opstep'||!g.on||(g.on.i?[1,2]:[3,4]).includes(i))return;const x=turn(seed(),t[0],g.on.i);if(x<1)return;const v=g.on.a*g.on.x*x;Ds().state().q.shift();
 if(i===2){g.on.x*=x;g.on.i=1;g.on.m=T().m;save();return modal(t[3],`${J('witness')}${quote('휴대폰을 엎어 놓았습니다. 5분 뒤에 뒤집었습니다. 다시 엎어 놓았습니다.')}${FX({stress:7})}`,go())}
 if(i===1){const out=Math.min(v,g.on.a);S.cash+=out;root.VerdictBook?.line('inv',out);g.on={...g.on,a:v-out,x:1,i:1,m:T().m};save();return modal(t[3],`${J('order')}${quote('넣은 만큼 뺐습니다. 이제 남은 건 없는 셈 치기로 했습니다. 없는 셈 치는 돈을 하루에 여섯 번 봤습니다.')}${FX({insight:3,stress:-2})}`,go())}
 S.cash+=v;root.VerdictBook?.line('inv',v);const big=v>=g.on.a*1.5;g.on=null;if(i===4)Ds().plant(Ds().state(),'kind3',Ds().yr());else if(v>=(S.salary||340)*3)Ds().plant(Ds().state(),'pump',Ds().yr());save();return modal(t[3],`${J('verdict')}${quote((i===3?'‘지금 파세요.’ 쓰자마자 방에서 쫓겨났습니다. 석 달 뒤 모르는 번호로 문자가 왔습니다. ‘그때 그 말 보고 팔았어요. 전세금이었어요.’ ':i===4?'신고서에 단체방 이름을 적었습니다. 조사관이 물었습니다. “선생님은 언제 파셨어요?” 그날 팔았다고 사실대로 적었습니다. ':'다 팔았습니다. 손이 가벼워졌습니다. 이튿날 더 올라서 배가 아팠고, 보름 뒤 뉴스를 보고 배가 안 아팠습니다. ')+t[6])}<p class="cr-result">${won(v)}을 손에 쥐었습니다.</p>${FX(i===3?{heart:5,stress:-6}:i===4?{law:4,insight:2,stress:3}:{stress:big?-10:-4,insight:3})}`,go())}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]');if(el?.dataset.action!=='opPick'||el.disabled||!T()||S.ended)return before(e);e.preventDefault();pick_(+el.dataset.i)};
root.VerdictPump={...api,value:()=>{const o=T()?.op?.on;return o?Math.round(o.a*o.x):0},month,show,title:q=>TITLE[q[1]](q),sub:q=>SUB[q[1]]};
})(typeof window!=='undefined'?window:globalThis);
