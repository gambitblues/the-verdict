/* THE VERDICT v15 — a judge's month (planner, 2026-12-26, from the screens of a 30-year life game: one home screen,
 * numbers you can see, cards you press, turns by ability, many things to do).
 *  stats   통찰·법리·공감·체력·평판 (0–100) and 스트레스. They are shown, and they change what can be done.
 *  turn    a month of 30 days (days.js). One thing takes 2 to 5 of them; t.ap is how many are left. Nothing waits in real time.
 *  court   three ability cards in the light trial: 표정을 읽는다(통찰) · 마음을 연다(공감) · 빠진 자료를 찾는다(법리)
 *  story   story.js runs beside it. 업적 make the next judge start stronger.
 * Pure rules first (tests/month.test.cjs). Saved in S.turn = {m,ap,st,done,f,tale,ach,trip}. */
(root=>{
'use strict';
const STAT={insight:['통찰','#6fa8ff'],law:['법리','#d9b36a'],heart:['공감','#ff8fa3'],body:['체력','#5fd38d'],fame:['평판','#b79cff']};
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
const TEMPER={'t-principle':{law:10},'t-empathy':{heart:10},'t-careful':{insight:10},'t-swift':{body:10},'t-conviction':{fame:5,law:5}};
const start=(temper,bonus=0)=>{const b={insight:30,law:35,heart:30,body:45,fame:10,stress:10};for(const [k,v] of Object.entries(TEMPER[temper]||{}))b[k]+=v;for(const k of ['insight','law','heart','body'])b[k]+=bonus;return b};
const hab=h=>!!root.VerdictCircle?.hab?.(h);   // a habit chosen for life (circle.js)
const node=id=>!!(typeof S!=='undefined'&&S.turn?.nd?.includes(id));
const trialCost=s=>Math.max(2,(s.body>=70?3:4)-(hab('brief')?1:0)-(node('o1')?1:0));
const gain=(v,n,r=1)=>n<=0?n:r<1?Math.max(v<52?1:0,Math.round(n*.75*r*(1-v/80))):Math.max(1,Math.round(n*.75*(1-v/112)));   // the young slow down near fifty: nothing is taken back at the robe       // the higher, the slower
const change=(s,fx,r=1)=>{const out={};for(const k of [...Object.keys(STAT),'stress'])if(fx[k]){const was=s[k];s[k]=clamp(was+(k==='stress'?fx[k]:gain(was,fx[k],r)));if(s[k]!==was)out[k]=s[k]-was}return out};
const AFTER={S:{fame:5,insight:2,stress:5},A:{fame:4,insight:1,stress:6},B:{fame:1,law:1,stress:7},C:{stress:9},F:{fame:-4,stress:14}};
const ABILITY=[['read','insight','표정을 읽는다'],['open','heart','마음을 연다'],['dig','law','빠진 자료를 찾는다']],NEED=50;
const passive=(s,k)=>k==='ear'?(s.insight>=70?1:0):k==='paper'?(s.law>=70?1:0):k==='ask'?(s.stress>=70?-1:s.body>=80?1:0):0;
/* what a month can hold. scene: [text, [choice, result, effects, need?], [choice, …]] */
const ACTS=[
 {id:'study',n:'기록 연구',img:'ic-archive',cost:1,main:'law',s:[
  ['30년 전 판결문을 폅니다. 지금 읽으면 말이 안 되는 문장이 한 줄 있습니다.',['왜 그렇게 썼는지 찾는다','각주를 따라가다 새벽이 됐습니다. 그때는 그게 최선이었습니다.',{law:8,stress:3}],['고쳐 써 본다','같은 사건을 내 말로 다시 썼습니다. 두 장이 반 장이 됐습니다.',{law:5,insight:4}]],
  ['배석판사가 묻습니다. “이 조문, 저만 이해 안 되는 거 아니죠?”',['같이 읽는다','둘 다 이해 못 한 채 웃었습니다. 다음 날 배석이 답을 찾아왔습니다.',{law:6,heart:3}],['숙제로 낸다','보고서가 열두 장이었습니다. 답은 열한 장째에 있었습니다.',{law:8}]],
  ['서고 맨 위 칸에 아무도 안 꺼낸 상자가 있습니다.',['사다리를 탄다','누가 연필로 적어 둔 메모가 있었습니다. ‘증인은 왼손잡이.’ 판결문에는 없는 말이었습니다.',{insight:7,law:2}],['내일 꺼낸다','내일도 못 꺼냈습니다. 대신 일찍 잤습니다.',{stress:-6,law:2}]],
  ['학회에서 발표를 부탁합니다. 청중은 전부 교수입니다.',['발표한다','질문이 네 개 나왔고 세 개에 답했습니다. 나머지 하나가 계속 생각납니다.',{law:9,fame:4,stress:5},{law:62}],['듣기만 한다','맨 뒷줄에서 공책 두 장을 채웠습니다.',{law:5}]]]},
 {id:'field',n:'현장 답사',img:'tile-homicide',cost:1,main:'insight',s:[
  ['사건이 났던 골목에 밤에 혼자 서 봅니다. 가로등이 하나 꺼져 있습니다.',['걸음 수를 센다','증인이 말한 “스무 걸음”은 서른네 걸음이었습니다.',{insight:8}],['동네 사람에게 묻는다','“그 등, 그날도 꺼져 있었어요.” 슈퍼 주인이 말했습니다.',{insight:5,heart:4}]],
  ['버스 첫차를 탑니다. 피고인이 매일 타던 노선입니다.',['맨 뒷자리에 앉는다','아무도 서로 보지 않았습니다. 목격자가 왜 없었는지 알았습니다.',{insight:7,stress:2}],['기사와 얘기한다','20년 운전한 기사는 타는 사람 신발만 봐도 안다고 했습니다.',{insight:4,heart:4}]],
  ['공사장 5층에 올라갑니다. 난간이 허리보다 낮습니다.',['아래를 내려다본다','무릎이 먼저 알았습니다. 서류의 5층과 여기의 5층은 다릅니다.',{insight:8,stress:4}],['안전모를 쓴 사람을 따라간다','반장이 못을 하나 주워 줬습니다. “이거 하나 때문에 사람이 죽어요.”',{insight:5,law:3}]],
  ['과학수사대가 견학을 허락했습니다. 피 한 방울로 방향을 맞힙니다.',['직접 해 본다','열 번 중 일곱 번 맞혔습니다. 요원이 자리 하나 비었다고 농담했습니다.',{insight:10,law:3},{insight:45}],['설명을 듣는다','사진은 거짓말을 안 하지만 찍는 사람은 고른다고 했습니다.',{insight:6}]]]},
 {id:'meet',n:'사람 만나기',img:'ic-people',cost:1,main:'heart',s:[]},
 {id:'body',n:'운동',img:'ic-career',cost:1,main:'body',s:[
  ['법원 뒷산에 오릅니다. 정상까지 40분이라고 적혀 있습니다.',['안 쉬고 오른다','52분 걸렸습니다. 표지판을 고소하고 싶었습니다.',{body:9,stress:-4}],['천천히 걷는다','중턱에서 도시락을 먹었습니다. 까치가 김밥을 노렸습니다.',{body:5,stress:-10}]],
  ['수영장 새벽반. 옆 레인 어르신이 나보다 빠릅니다.',['따라붙는다','반 바퀴 차로 졌습니다. 어르신은 일흔넷이었습니다.',{body:9}],['물에 떠 있는다','귀까지 잠기면 아무 소리도 안 납니다. 그게 좋았습니다.',{body:4,stress:-12}]],
  ['법원 축구팀에서 골키퍼가 비었다고 합니다.',['장갑을 낀다','네 골 먹고 하나 막았습니다. 다들 그 하나만 얘기했습니다.',{body:7,heart:4,stress:-4}],['심판을 본다','직업병이라는 말을 들었습니다. 카드는 두 장 꺼냈습니다.',{body:4,law:2,stress:-5}]]]},
 {id:'talk',n:'강연·방송',img:'ic-news',cost:1,main:'fame',s:[
  ['고등학교에서 강연을 부탁합니다. 앞줄 학생은 벌써 졸고 있습니다.',['사건 이야기를 한다','졸던 학생이 제일 먼저 손을 들었습니다. “그래서 범인이 누구예요?”',{fame:7,heart:3}],['질문만 받는다','“판사님은 틀린 적 있어요?” 교실이 조용해졌습니다. 있다고 했습니다.',{fame:4,heart:5,stress:3}]],
  ['신문에 짧은 글을 써 달라고 합니다. 원고지 다섯 장입니다.',['솔직하게 쓴다','‘판결은 짧고 밤은 길다.’ 첫 문장이 돌아다녔습니다.',{fame:9,stress:4}],['쉽게 쓴다','어머니가 처음으로 끝까지 읽었다고 했습니다.',{fame:6,heart:3}]],
  ['생방송 시사 프로그램입니다. 진행자가 진행 중인 사건을 묻습니다.',['말하지 않겠다고 한다','8초쯤 정적이 흘렀습니다. 다음 날 그 8초가 기사가 됐습니다.',{fame:12,law:4,stress:6},{fame:20}],['다른 얘기로 돌린다','진행자가 웃었습니다. 나도 웃었습니다. 집에 오는 길에 라디오를 껐습니다.',{fame:5,stress:4}]],
  ['국회 공청회에 불렀습니다. 법 한 줄을 고치는 자리입니다.',['피해자 편에서 말한다','의원 한 명이 받아 적었습니다. 석 달 뒤 그 한 줄이 바뀌었습니다.',{fame:14,law:6,stress:8},{fame:40}],['자료만 낸다','스물두 쪽을 냈습니다. 누가 읽었는지는 모릅니다.',{fame:5,law:4}]]]},
 {id:'home',n:'집에서',img:'tile-family',cost:1,main:'stress',s:[
  ['오랜만에 일찍 들어온 저녁입니다. 냉장고에 두부가 있습니다.',['찌개를 끓인다','간이 셌습니다. 그래도 냄비가 비었습니다.',{stress:-14,heart:2}],['시켜 먹는다','젓가락을 뜯기 전에 잠들었습니다.',{stress:-10,body:1}]],
  ['어머니한테 전화가 왔습니다. “밥은 먹었니.”',['오래 통화한다','옆집 개 얘기를 20분 들었습니다. 이상하게 하나도 안 지루했습니다.',{stress:-12,heart:3}],['먹었다고 한다','안 먹었습니다. 어머니도 아는 것 같았습니다.',{stress:-6}]],
  ['빨래를 개다가 법복 주머니에서 쪽지가 나왔습니다. 예전 증인이 준 것입니다.',['펴서 읽는다','‘떨려서 말을 다 못 했어요.’ 그 말을 이제야 봤습니다.',{heart:5,insight:3,stress:2}],['그대로 넣어 둔다','언젠가 읽을 겁니다. 오늘은 말고요.',{stress:-8}]]]},
 {id:'rest',n:'휴식',img:'ic-tablet',cost:1,main:'stress',s:[
  ['휴대폰을 껐습니다. 창밖에 눈인지 비인지 모를 게 옵니다.',['낮잠을 잔다','네 시간을 잤습니다. 꿈에 아무도 안 나왔습니다.',{stress:-18}],['산책한다','동네 빵집이 문을 닫았더군요. 언제 닫았는지 몰랐습니다.',{stress:-12,insight:1}]],
  ['만화방에 갔습니다. 옆자리 학생이 같은 책을 봅니다.',['끝까지 본다','학생이 다음 권을 먼저 읽고 넘겨줬습니다.',{stress:-15}],['두 권만 본다','세 권을 봤습니다.',{stress:-13}]]]},
 {id:'trip',n:'여행',img:'tile-property',cost:3,main:'stress',s:[]}
];
const TRIPS=[['강릉','바다 · 커피 · 새벽 기차',40,{stress:-30,heart:3},'해 뜨는 걸 보려다 잠들었습니다. 파도 소리는 다 들었습니다.'],['제주','오름 · 귤 창고 · 바람',90,{stress:-38,body:3},'바람 때문에 모자를 두 번 잃어버렸습니다. 한 번은 찾았습니다.'],['헤이그','국제형사재판소 · 운하',420,{stress:-25,law:9,fame:3},'방청석에서 세 시간을 앉아 있었습니다. 통역이 울먹이느라 잠깐 멈췄습니다.'],['교토','오래된 절 · 자전거',180,{stress:-40,insight:3},'절 마루에 앉아 있는데 스님이 부채를 놓고 갔습니다. 돌려주러 갔더니 가지라고 했습니다.'],['런던','중앙형사법원 · 헌책방',480,{stress:-28,insight:7,law:3},'법정 드라마에서 보던 가발이 진짜 있었습니다. 생각보다 더워 보였습니다.'],['뉴욕','법정 방청 · 센트럴파크',520,{stress:-30,insight:5,fame:4},'배심원 열두 명이 서로 다른 데를 보고 있었습니다. 재판은 어디나 비슷합니다.']];
const MEET={good:[['“그때 판사님이 제 말을 끝까지 들어 주셨잖아요.” {N|이} 밥을 사겠다고 우깁니다.','얻어먹었습니다. 계산대에서 둘이 밀고 당기다 화분을 넘어뜨렸습니다.',{heart:8,stress:-6}],['{N|이} 요즘 하는 일을 한참 설명합니다. 손이 바쁩니다.','반은 못 알아들었지만 얼굴은 알아봤습니다. 그날보다 좋아 보였습니다.',{heart:6,insight:3,stress:-4}]],
 bad:[['{N|은} 자리에 앉지 않습니다. “왜 오셨어요. 이제 와서.”','서 있는 사람 앞에서 나도 일어섰습니다. 돌아서는 데 10분이 걸렸습니다.',{heart:9,stress:9}],['{N}의 집 앞까지 갔습니다. 초인종에 손이 안 갑니다.','눌렀습니다. 아무도 없었습니다. 이름을 적은 쪽지를 남겼습니다.',{heart:6,insight:3,stress:6}]],
 mate:[['{N|이} 커피 두 잔을 들고 방에 들어옵니다. “판사님, 저 오늘 좀 이상했죠.”','이상했다고 했습니다. 둘이 웃었습니다. 이유는 묻지 않았습니다.',{heart:6,law:3,stress:-4}],['{N|과} 구내식당에 갔습니다. 돈가스 줄이 깁니다.','줄 서는 동안 사건 하나가 풀렸습니다. 돈가스는 식어 있었습니다.',{insight:5,heart:4}]]};
const ACH=[['first','첫 판결','판결을 한 번 내렸다',x=>x.n>=1],['ten','열 번째 판결','판결 열 번',x=>x.n>=10],['fifty','쉰 번째 판결','판결 쉰 번',x=>x.n>=50],['streak5','다섯 번 연속','진실을 다섯 번 연속으로 가려냈다',x=>x.best>=5],['s80','한 분야의 끝','능력치 하나를 80까지 올렸다',x=>x.top>=80],['tired','버텼다','스트레스 90을 넘겨 봤다',x=>x.stress>=90],['trip3','짐 싸는 데 5분','여행을 세 번 다녀왔다',x=>x.trips>=3],['book20','스무 명의 인생','내 판결로 인생이 바뀐 사람 스무 명',x=>x.people>=20],['drawer','서랍을 열다','저수지 사건을 끝까지 따라갔다',x=>x.tale>=11],['won','얼음의 두께','오병수가 무죄를 받았다',x=>x.won],['tv','8초','평판 60',x=>x.fame>=60],['y10','십 년','판사로 십 년을 살았다',x=>x.months>=120]];
const bonus=n=>Math.min(10,n);      // every achievement ever earned: +1 to the four basic stats of the next judge
const api={STAT,start,trialCost,gain,change,AFTER,ABILITY,NEED,passive,ACTS,TRIPS,MEET,ACH,bonus,clamp};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= state ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const cal=()=>root.VerdictCalendar,Q=()=>root.VerdictTrialPlay.quick,ST=()=>root.VerdictStory,PR=()=>root.VerdictPrologue,CA=()=>root.VerdictCampus,DS=()=>root.VerdictDestiny,pre=()=>S.turn?.pre||null;
const ctx=()=>{const t=turn();return Object.assign(Object.create(null),t.f,{_:t.st})},gr=()=>{const p=PR().phase(pre().t,turn().f);return p==='univ'?'u':p==='work'?'w':'p'};
/* the card a press means: a judge's, or the younger self's */
const cards=()=>pre()?PR().CARDS.map(c=>({...c,n:c.n[gr()],s:c.s?.[gr()]||[]})).filter(c=>(!c.love||turn().f.lover)&&!c.hidden):ACTS,actOf=id=>cards().find(x=>x.id===id)||(pre()&&id==='friend'?PR().CARDS.filter(c=>c.id==='friend').map(c=>({...c,n:'친구',s:c.s[gr()]}))[0]:null);
const heartName=()=>PR().LOVE[turn().f.lover]?.[0]||'';
const ym=d=>{const t=new Date(Date.UTC(2027,2,1)+Math.floor(d)*864e5);return (t.getUTCFullYear()-2027)*12+t.getUTCMonth()-2};
const dayOf=m=>Math.round((Date.UTC(2027,2+m,1)-Date.UTC(2027,2,1))/864e5);
const hallAch=()=>root.VerdictFinale?.hall?.().ach||[];
function turn(){if(!S.turn){const st=start(S.temper?.applied?S.temper.picked:null,bonus(hallAch().length));S.turn={m:ym(cal()?.today()||0),st,done:{},f:{},tale:[],ach:[],trips:0,log:{},hp:80,sleep:1};fresh()}if(S.turn.len===undefined&&D()){S.turn.len=3;S.turn.cal??=[]}return S.turn}
/* ---- thirty days (days.js) */
const D=()=>root.VerdictDays,ageNow=()=>pre()?PR().ageAt(pre().t):age(),sleepOf=t=>t.sleep??1,hpOf=t=>t.hp??80,maxOf=t=>D().hpMax(ageNow(),t.st.body,t.scar||0);
/* the gift comes with the temper chosen on the first page; the weak side is chance */
const GIFT={'t-principle':'law','t-empathy':'heart','t-careful':'insight','t-swift':'body','t-conviction':'fame'},topOf=t=>t.top??=D().tops(Math.floor(Math.random()*1e9),GIFT[S.temper?.picked]);
const extra=()=>(hab('early')?1:0)+(hab('run')?1:0)+(node('o3')?1:0);
/* a new month, a new term, a new year outside: how many things fit */
function fresh(cut=1){const t=turn();t.hp=Math.min(maxOf(t),hpOf(t)+(pre()?8:3));t.len=D().len(t.st.body,t.hp,sleepOf(t));t.cal=[];t.ap=Math.max(3,Math.floor((D().turns(t.len)+extra())*cut));if(!pre()&&hpOf(t)<35&&t.hp>15&&Math.random()<.35){t.ap=Math.max(2,t.ap-2);t.cold=1;for(let i=0;i<2;i++)t.cal.push(['sick',t.len])}}
/* n things of a kind: days pass, the body pays */
function spend(n,kind){const t=turn();t.ap=Math.max(0,t.ap-n);for(let i=0;i<n;i++)(t.cal??=[]).push([kind,t.len||3]);t.hp=D().tire(hpOf(t),kind,n,sleepOf(t),maxOf(t),node('p2')?1.5:1);(t.did??=[]).push(kind);t.did=t.did.slice(-40)}
const used=t=>Math.min(30,(t.cal||[]).reduce((a,c)=>a+c[1],0));
function sleep(){const t=turn();t.sleep={1:2,2:0,0:1}[sleepOf(t)];const l=D().len(t.st.body,hpOf(t),t.sleep);t.ap=(t.cal||[]).length?Math.min(Math.floor((30-used(t))/l),D().turns(l)):D().turns(l)+extra();t.len=l;save();render()}
/* every gain goes through here: by fractions, slower the higher, the body with the years */
const up=(st,fx,r)=>{const t=turn(),o=D().grow(st,(t.acc??={}),fx||{},r??(pre()?D().RATE.card:D().RATE.judge),ageNow(),topOf(t));if(fx?.hp){const w=hpOf(t);t.hp=Math.max(0,Math.min(maxOf(t),w+fx.hp));if(t.hp!==w)o.hp=Math.round(t.hp-w)}return o};
const strip=t=>{const c=(t.cal||[]).flatMap(([k,n])=>Array(n).fill(k)).slice(0,30);return `<div class="mo-days"><div><small>${Math.min(30,used(t)+1)}일째 · 한 번에 ${t.len||3}일</small><span role="img" aria-label="30일 가운데 ${used(t)}일 지남">${Array.from({length:30},(_,i)=>`<i class="${c[i]||''}"></i>`).join('')}</span><b>${t.ap}번 남음</b></div><button type="button" data-action="sleepSet" aria-label="잠자는 시간 바꾸기"><small>${sleepOf(t)===2?'건강이 깎여요':sleepOf(t)?'보통':'건강이 차요'}</small><b>${D().SLEEP[sleepOf(t)][0]}</b></button></div>`};
/* the same thing again this month: no scene, a little more */
const canAgain=(t,id)=>t.done[id]&&!!D().REP[id]&&t.ap>=1;
function again(id){const t=turn();if(!canAgain(t,id))return;const a=actOf(id),fx={...D().REP[id]};if((id==='study'||id==='field')&&node('o2'))for(const k of ['law','insight'])if(fx[k])fx[k]*=1.3;if(id==='study'&&hab('memo'))fx.law+=2;const h=hpOf(t);spend(1,id);const d=up(t.st,fx,(pre()?D().RATE.card:D().RATE.judge)*D().RATE.again);if(a?.pay){const w=Math.round(a.pay[gr()]*.8);t.won=(t.won||0)+w;d.won=w}d.hp=Math.round(t.hp-h);ui.fl=FX(d);save();render()}
const tile=(t,a,no)=>{const rep=t.done[a.id]&&D().REP[a.id];return [no||t.ap<a.cost||t.done[a.id]&&!rep,rep?'한 번 더':t.done[a.id]?'했어요':`${a.cost*(t.len||3)}일`]};
const pop=()=>{const x=ui.fl;ui.fl=null;return x?`<p class="mo-float" role="status">${x}</p>`:''};
const label=m=>`${2027+Math.floor((m+2)/12)}년 ${(m+2)%12+1}월`;
const passiveOf=k=>S.turn?passive(S.turn.st,k)+(k==='ear'&&node('c1')||k==='ask'&&node('c2')||k==='steady'&&node('c3')?1:0)-(k==='ask'&&hpOf(S.turn)<30?1:0):0;
const FX=o=>Object.entries(o).filter(([,v])=>v).map(([k,v])=>`<i class="${k==='stress'?(v>0?'bad':'good'):v>0?'good':'bad'}">${k==='won'?`+${v}만 원`:`${k==='stress'?'스트레스':k==='hp'?'건강':STAT[k][0]} ${v>0?'+':''}${Number.isInteger(v)?v:v.toFixed(1)}`}</i>`).join('');
const canTry=()=>!S.run?.n||turn().ap>=trialCost(turn().st);
function pay(){if(!S.run?.n){turn();return}const t=turn();spend(Math.min(t.ap,trialCost(t.st)),'trial')}   // the very first trial is free: the month begins after it
/* called by career_run when a verdict is given */
function verdict(g){const t=turn(),d=up(t.st,AFTER[g],D().RATE.judgeTale);t.pt=(t.pt||0)+D().EARN[g];return d}
function check(){const t=turn(),r=S.run||{},x={n:r.n||0,best:r.best||0,top:Math.max(...Object.keys(STAT).filter(k=>k!=='fame').map(k=>t.st[k])),stress:t.st.stress,trips:t.trips,people:(S.fates||[]).length,tale:t.tale.filter(id=>{const i=ST().STORY.findIndex(s=>s.id===id);return i>=0&&i<=10}).length,won:!!t.f.won,fame:t.st.fame,months:t.m};
 const fresh=ACH.filter(a=>!t.ach.includes(a[0])&&a[3](x));if(!fresh.length)return;for(const a of fresh)t.ach.push(a[0]);
 const h=root.VerdictFinale?.hall?.();if(h){h.ach=[...new Set([...(h.ach||[]),...fresh.map(a=>a[0])])];root.VerdictFinale.keep(h)}
 toast(`업적 · ${fresh[0][1]}${fresh.length>1?` 외 ${fresh.length-1}개`:''}`)}
/* trials in the full courtroom still move the calendar; a new month found that way is a month all the same */
function sync(){if(pre())return;const t=turn(),m=ym(cal()?.today()||0);if(m>t.m)roll(m)}
function roll(m){const t=turn(),sick=hpOf(t)<=15,hard=(t.st.stress>=90||sick)&&!hab('iron');t.m=m;D().wear(t.st,(t.acc??={}),t.did,age(),{fame:hab('guard')});t.did=[];t.done={};t.st.stress=clamp(t.st.stress+(hard?-30:3));if(hard){t.scar=(t.scar||0)+1;t.hp=Math.min(maxOf(t),Math.max(45,hpOf(t)));t.st.body=Math.max(10,t.st.body-2);S.cash-=150;t.fell=sick?2:1}fresh(hard?.5:1)}
function nextMonth(){
 if(pre())return nextTerm();
 if(S.ended)return root.VerdictFinale.open();if(DS()?.pending())return DS().next();const t=turn();cal().advanceTo(dayOf(t.m+1));sync();check();DS()?.tick();save();
 if(S.ended)return root.VerdictFinale.open();
 if(t.fell){delete t.fell;save();return modal('쓰러졌습니다','<i data-juice="flip" hidden></i><p class="cr-result">눈을 뜨니 응급실 천장이었습니다. 의사가 링거를 가리키며 말합니다. “판사님, 이건 판결 못 뒤집습니다.”</p><p class="small">이번 달은 절반을 누워서 보내요. 병원비 150만 원이 나갔어요. 한 번 쓰러지면 건강의 한도가 조금씩 내려가요.</p>',btn('hubGo','집무실로 ▶'))}
 if(t.cold){delete t.cold;save();return modal('몸살','<i data-juice="flip" hidden></i><p class="cr-result">이불을 세 장 덮었는데 춥습니다. 며칠이 뭉텅 사라졌습니다. 배석이 문고리에 죽을 걸어 놓고 갔습니다.</p>',btn('hubGo','일어난다 ▶'))}
 if(root.VerdictSeason.due())return root.VerdictSeason.openSeason();
 if(DS()?.pending())return DS().next();
 if(tale())return openTale();if(root.VerdictWager?.pop())return;hub()}
/* one month of the calendar with nothing asked (a year outside is twelve of these) */
function step(){const t=turn();cal().advanceTo(dayOf(t.m+1));const m=ym(cal().today());if(m>t.m)roll(m);delete t.fell;delete t.cold}
const btn=(a,l,c='primary')=>`<button class="btn ${c} full" data-action="${a}">${l}</button>`;
function hub(){ui.modal=null;if(ui.tab!=='courtList')changeTab('courtList');else render();window.scrollTo({top:0,behavior:'instant'})}

/* ================= the home screen ================= */
const stats=s=>`<div class="mo-stats" role="button" tabindex="0" data-action="statOpen" aria-label="능력치 자세히 보기">${Object.entries(STAT).map(([k,[n,col]])=>`<div style="--c:${col}"><b>${s[k]}</b><small>${n}</small><i><u style="transform:scaleX(${s[k]/100})"></u><s style="left:${topOf(turn())[k]}%"></s></i></div>`).join('')}${(h=>`<div class="${h<35?'hot':''}" style="--c:#7fe3d0"><b>${Math.round(h)}</b><small>건강</small><i><u style="transform:scaleX(${h/100})"></u></i></div>`)(hpOf(turn()))}<div class="${s.stress>=70?'hot':''}" style="--c:#ff7a66"><b>${s.stress}</b><small>스트레스</small><i><u style="transform:scaleX(${s.stress/100})"></u></i></div></div>`;
const age_=()=>age(),face=()=>{const g=S.judgeAvatar?.gender==='feminine'?'f':'m',b=age_()<45?0:age_()<60?1:2;return `./art/judge/${g}${b}.webp`};
const tale=()=>pre()?PR().next(pre().t,turn().tale,ctx()):ST().next(turn().m,turn().tale);
function home(){
 if(pre())return homePre();if(!S.run?.n||S.ended)return '';if(DS()?.out())return DS().homeOut();sync();const t=turn(),s=t.st,R=root.VerdictRun,due=R.due(),ta=tale(),c=trialCost(s),bench=[S.bench?.assoc?.id,S.bench?.clerk?.id].filter(id=>id&&NPC[id]);
 const left=(()=>{const k=S.half?.k??0;return Math.max(1,ym(root.VerdictSeason.startDay(k+1))-t.m)})(),go=root.VerdictSeason.due()?['seasonOpen','결산 보기']:R.choices().length?['powerOpen','특기 고르기']:null,open=openCases().filter(x=>x.generated).length;
 const latest=(S.news||[]).slice(0,12).find(x=>x.category!=='시민광장')||(S.news||[])[0]||{};
 return `<section class="mo-hub" aria-label="집무실">
 <div class="mo-top"><button data-action="dsLife"><small>${esc(DS()?.post()||'지방법원 판사')} ›</small><b class="mo-trust"><i style="transform:scaleX(${(S.run.xp/R.need(S.run.step)).toFixed(3)})"></i></b></button><div><small>판결</small><b>${S.run.n}번</b></div><div><small>결산까지</small><b>${left}달</b></div><button data-action="bookOpen"><small>인물 도감 ›</small><b>${(S.fates||[]).length}명</b></button></div>
 <div class="mo-scene"><img class="bg" src="./art/courtroom.jpg" alt=""><img class="me" src="${face()}" alt="${esc(S.name)} 판사">
  <div class="mo-date"><b>${label(t.m)}</b><span>${age_()}세</span></div>
  <div class="mo-left">${due?`<button data-action="echoOpen" aria-label="누가 찾아왔어요">${avatar(CASES.find(x=>x.id===due.caseId).who[0])}<em>!</em></button>`:''}${(l=>l?`<button class="lv-dot" data-action="lvOpen" aria-label="${esc(l.name)}"><img src="./art/people/${l.img}.webp" alt="">${l.low?'<em>!</em>':''}</button>`:'')(root.VerdictLove?.card())}${bench.map(id=>`<button data-action="npc" data-id="${esc(id)}" aria-label="${esc(NPC[id].name)}">${avatar(id)}</button>`).join('')}</div>
  <div class="mo-right">${ta?`<button class="tale" data-action="taleOpen"><small>이야기</small>${esc(ta.title)}</button>`:''}${DS()?.chip()||''}${due?`<button data-action="echoOpen">문 앞에 누가 와 있어요</button>`:''}${go?`<button data-action="${go[0]}">${go[1]}</button>`:''}<button data-action="mkStreet">거리</button><button data-action="roomOpen">내 방</button><button data-action="nodeOpen" class="${D().NODES.some(n=>D().open(t.nd||[],n[0])&&(t.pt||0)>=n[4])?'on':''}">법관 포인트 ${t.pt||0}</button></div>${pop()}
  <div class="mo-news"><small>${esc(latest.category||'법조일보')} · ${label(t.m).replace('년 ','.').replace('월','')}</small><b>${esc(String(latest.title||'조용한 달입니다').slice(0,46))}</b></div></div>
 ${stats(s)}
 ${strip(t)}
 <div class="mo-acts">${ACTS.map(a=>{const [no,sub]=tile(t,a,a.id==='trip'&&t.trip===(S.half?.k??0));return `<button data-action="actOpen" data-k="${a.id}" ${no?'disabled':''}><img src="./art/${a.img}.jpg" alt=""><b>${a.n}</b><small>${a.id==='trip'&&t.trip===(S.half?.k??0)?'반년에 한 번':sub}</small></button>`}).join('')}</div>
 <div class="mo-go"><button class="court" data-action="nextCase" ${t.ap<c?'disabled':''}><img src="./art/ic-court.jpg" alt=""><span><b>재판하러 가기</b><small>${c*(t.len||3)}일${t.ap<c?' 필요해요':` · ${open}건 대기`}</small></span></button><button class="next" data-action="monthNext">다음 달 ▶</button></div></section>`}

/* ================= cards ================= */
const at=(a,i)=>a[i%a.length];
const fill=(x,n)=>x.replace(/\{N(?:\|([^}]+))?\}/g,(_,j)=>j?Q().P(n,j):n);
const locked=need=>need&&Object.entries(need).find(([k,v])=>turn().st[k]<v);
const opt=(a,i,l,need,sub='')=>{const lk=locked(need);return `<button class="qk-opt ${need?'gate':''}" style="--i:${i}" data-action="${a}" data-i="${i}" ${lk?'disabled':''}><span><span>${esc(l)}</span>${need?`<b>${STAT[Object.keys(need)[0]][0]} ${Object.values(need)[0]}${lk?` 필요 · 지금 ${turn().st[lk[0]]}`:''}</b>`:sub?`<b>${sub}</b>`:''}</span></button>`};
const HOME2=[['{N|이} 먼저 잠들어 있습니다. 식탁에 쪽지와 식은 찌개가 있습니다. ‘데워 먹어. 또 그냥 먹지 말고.’',['데워 먹는다','시키는 대로 했습니다. 쪽지는 모아 둔 상자에 넣었습니다. 백 장이 넘었습니다.',{stress:-16,heart:3}],['깨운다','{N|이} 눈도 못 뜨고 말했습니다. “이겼어, 졌어?” 판사는 이기고 지지 않는다고 백 번째 말했습니다.',{stress:-14,heart:4}]],['{N|이} 사건을 묻습니다. 말할 수 없는 게 더 많습니다.',['날씨 얘기를 한다','“그 정도로 힘들었구나.” {N|은} 다 알아들었습니다.',{stress:-15,heart:3}],['손만 잡는다','둘이 텔레비전을 껐습니다. 냉장고 소리가 들렸습니다.',{stress:-18}]]];
const scene=a=>{const n=turn().log[a.id]||0,L=a.id==='home'&&!pre()&&turn().f.married&&!S.couple?[...HOME2,...a.s]:a.s;const M=root.VerdictCircle?.state()?.momGone&&!pre()?L.filter(x=>!/엄마|어머니/.test(x[0]+x[1]+x[2])):L;return at(M.length?M:L,n+(pre()||L!==a.s?0:a.id.length))};
const people=()=>{const L=[],pal=Object.entries(turn().aff||{}).filter(([,n])=>n>=3).map(([id])=>({id:'pal:'+id,k:'pal',s:CA().PEOPLE[id][3],p:id})),mine=pal.length?[at(pal,turn().m)]:[];for(const f of (S.fates||[]).slice(-12).reverse())if(NPC[f.id]&&NPC[f.id].alive!==false&&!/교도소/.test(f.text)&&!L.some(x=>x.id===f.id))L.push({id:f.id,k:f.tone==='bad'?'bad':'good',s:f.text});const m=[S.bench?.assoc?.id,S.bench?.clerk?.id].filter(id=>id&&NPC[id]).map(id=>({id,k:'mate',s:NPC[id].role||'재판부'}));return [...mine,...L.slice(0,2),...m].slice(0,4)};
function openAct(id){const t=turn(),a=actOf(id);if(a&&canAgain(t,id))return again(id);if(!a||t.ap<a.cost||t.done[id]||locked(a.need))return;const J='<i data-juice="echo" hidden></i>',back='<button class="qk-close" data-action="dismiss">그만두기</button>';
 if(a.map)return openMap();if(a.trip)return openTrip(back);
 if(a.talk){const c=talkCase();return modal('친구들과 사건 이야기',`${J}${t.pre.end?`<p class="small mo-end"><b>지난번 그 사건</b> ${esc(t.pre.end)}</p>`:''}<p class="qk-tag">뉴스</p><p class="se-head">${esc(c[0])}</p><p class="fi-lead">${esc(c[1])}</p><div class="qk-opts">${[c[2],c[3]].map((l,i)=>opt('talkPick',i,l)).join('')}</div>`,back)}
 if(id==='trip')return modal('어디로 갈까요?',`${J}<div class="qk-opts">${TRIPS.map(([n,d,c,fx],i)=>`<button class="qk-opt" style="--i:${i}" data-action="tripGo" data-i="${i}" ${S.cash<c?'disabled':''}><span><span>${n}</span><small class="mo-sub">${d}</small><b>${c}만 원 · ${Object.entries(fx).filter(([k])=>k!=='stress').map(([k])=>STAT[k][0]).join(', ')} 오름</b></span></button>`).join('')}</div>`,back);
 if(id==='meet'&&root.VerdictCircle){const o=people().filter(p=>p.k!=='pal')[0];return root.VerdictCircle.openAgenda(o?`<button class="qk-opt ci-in" data-action="meetGo" data-id="${esc(o.id)}" data-k="${o.k}">${avatar(o.id)}<span><span>${esc(NPC[o.id].name)}</span><b>${esc(o.s)}</b></span></button>`:'')}
 if(id==='meet'){const L=people();if(!L.length)return toast('아직 만날 사람이 없어요.');return modal('누구를 만날까요?',`${J}<div class="qk-opts">${L.map((p,i)=>`<button class="qk-opt" style="--i:${i}" data-action="meetGo" data-id="${esc(p.id)}" data-k="${p.k}">${p.p?`<img class="avatar" src="./art/people/${CA().PEOPLE[p.p][2]}.webp" alt="">`:avatar(p.id)}<span><span>${esc(p.p?CA().PEOPLE[p.p][0]:NPC[p.id].name)}</span><b>${esc(p.s)}</b></span></button>`).join('')}</div>`,back)}
 const s=scene(a);modal(a.n,`${J}<img class="mo-art" src="./art/${a.img}.jpg" alt=""><p class="fi-lead">${esc(fill(s[0],heartName()))}</p><div class="qk-opts">${s.slice(1).map((c,i)=>opt('actPick',i,c[0],c[3])).join('')}</div>`,back);ui.act=id}
function done(id,title,text,fx,extra=''){const t=turn(),a=actOf(id);spend(a.cost,id==='case'?'news':id);t.done[id]=1;t.log[id]=(t.log[id]||0)+1;if(a.pay){const w=a.pay[gr()];t.won=(t.won||0)+w;extra+=`<p class="small mo-pay">+${w}만 원</p>`}if(id==='trip'&&!pre()){root.VerdictCircle?.note(`${title}에 다녀온 날`);root.VerdictCircle?.tripTip()}const d=up(t.st,(id==='study'||id==='field')&&(hab('memo')||node('o2'))?{...fx,law:(fx.law||0)*(node('o2')?1.3:1)+(id==='study'&&hab('memo')?4:0),insight:(fx.insight||0)*(node('o2')?1.3:1)}:fx);ST().flags(t.f,fx);if(id==='home'&&!pre())root.VerdictLove?.touch();ui.act=null;check();save();
 modal(title,`<i data-juice="witness" hidden></i>${extra}<blockquote class="t4-excerpt t4-reveal-a">${esc(text)}</blockquote><p class="mo-fx">${FX(d)}</p>`,btn('hubGo',back_()))}
const back_=()=>pre()?'돌아가기 ▶':'집무실로 ▶';
const guard=id=>{const t=turn(),a=actOf(id);return a&&t.ap>=a.cost&&!t.done[id]};
function openTale(){const s=tale();if(!s){hub();return}const f=ctx(),V=ST().val,w=V(s.who,f),img=w[2].startsWith('img:')?`<img class="mo-art wide" src="./art/${w[2].slice(4)}.jpg" alt="">`:`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${w[2]}.webp" alt=""></span><div><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div>`;
 modal(s.title,`<i data-juice="witness" hidden></i><p class="qk-tag mo-tale">이야기 ${turn().tale.length+1}</p>${img}<p class="fi-lead">${esc(V(s.t,f))}</p><div class="qk-opts">${s.a.map((c,i)=>opt('talePick',i,V(c[0],f),c[3]?.need)).join('')}</div>`,'<p class="se-note">이야기는 여기서 고른 대로 이어져요</p>')}
function pickTale(i){const s=tale(),t=turn(),c=s?.a[i];if(!c||locked(c[3]?.need))return;const V=ST().val,cx=ctx(),fx=V(c[2],cx),text=V(c[1],cx);t.tale.push(s.id);(t.book??=[]).push([s.id,i,pre()?-1-pre().t:t.m,V(c[0],cx)]);const d=up(t.st,fx,pre()?D().RATE.tale:D().RATE.judgeTale);ST().flags(t.f,fx);if(c[3]?.seed&&DS())DS().plant(DS().state(),c[3].seed,pre()?2011+Math.floor(pre().t/2):DS().yr());check();save();
 modal(s.title,`<i data-juice="echo" hidden></i><blockquote class="t4-excerpt t4-reveal-a">${esc(text)}</blockquote>${Object.keys(d).length?`<p class="mo-fx">${FX(d)}</p>`:''}`,btn('hubGo',back_()))}
/* the people whose lives turned, and the story so far */
function book(){if(pre())return bookPre();const L=(S.fates||[]).filter(f=>NPC[f.id]).slice().reverse(),t=turn();
 modal('인물 도감',`${root.VerdictCircle?`<h4>내 사람들</h4>${root.VerdictCircle.people()}<h4>내 판결이 바꾼 사람</h4>`:''}<div class="mo-book">${L.slice(0,60).map(f=>`<button data-action="npc" data-id="${esc(f.id)}" class="${f.tone}">${avatar(f.id)}<b>${esc(NPC[f.id].name)}</b><small>${esc(f.text)}</small></button>`).join('')||'<p>아직 비어 있어요.</p>'}</div>${t.book?.length?`<h4>지나온 이야기</h4><ol class="mo-past">${t.book.map(([id,,m,l])=>`<li><small>${m<0?PR().term(-1-m):label(m)}</small><b>${esc([...ST().STORY,...PR().PRE,...(DS()?.TEMPT||[])].find(s=>s.id===id.replace('d:',''))?.title||'')}</b><span>${esc(l)}</span></li>`).join('')}</ol>`:''}`,'<button class="btn outline full" data-action="dismiss">닫기</button>')}
function ach(){const t=turn();modal('업적',`<p class="small">업적은 다음 판사에게 이어져요. 하나마다 기본 능력치가 1씩 높게 시작해요.</p><div class="mo-ach">${ACH.map(([id,n,d])=>`<div class="${t.ach.includes(id)?'on':''}"><b>${n}</b><small>${d}</small></div>`).join('')}</div>`,'<button class="btn outline full" data-action="dismiss">닫기</button>')}
/* what a person is made of: the limit born with, and how much it takes to keep what is there */
function openStats(){const t=turn(),top=topOf(t),L=Object.entries(top).sort((a,b)=>b[1]-a[1]),best=L[0][0],low=L[4][0],HOW={insight:'현장 답사 · 재판',law:'공부 · 재판',heart:'사람 만나기 · 집',body:'운동',fame:'강연·방송'},c=D().count(t.did);
 modal('나라는 사람',`<i data-juice="echo" hidden></i><p class="fi-lead">타고난 건 ${esc(STAT[best][0])}입니다. ${esc(STAT[low][0])}${Q().P(STAT[low][0],'은').slice(STAT[low][0].length)} 아무리 해도 남들만큼은 안 됩니다. 누구나 그런 게 하나씩 있습니다.</p><div class="st-list">${Object.entries(STAT).map(([k,[n,col]])=>`<div style="--c:${col}"><b>${n}${k===best?' <em>재능</em>':''}</b><span><i style="transform:scaleX(${t.st[k]/100})"></i><s style="left:${top[k]}%"></s></span><u>${t.st[k]}<small> / ${top[k]}</small></u><small>${HOW[k]}</small></div>`).join('')}</div><p class="small">높을수록 지키기 어려워요. 한 달에 한 번이면 60쯤, 서너 번이면 80쯤을 지켜요. 다섯 가지를 다 잡을 수는 없어요.${t.scar?`<br>쓰러진 적이 ${t.scar}번 있어요. 건강의 한도는 ${maxOf(t)}이에요.`:''}</p>`,'<button class="btn outline full" data-action="hubGo">닫기</button>')}
/* what only the bench teaches: points from verdicts, three roads */
function openNodes(){const t=turn(),N=D().NODES,nd=t.nd||[];modal('법관 포인트',`<i data-juice="echo" hidden></i><div class="nd-top"><b>${t.pt||0}</b><small>판결을 잘할수록 많이 쌓여요<br>명판결 3 · 진실을 가려내면 2 · 반쯤 맞으면 1</small></div>${['법정','집무실','사람'].map(g=>`<h4>${g}</h4><div class="nd-road">${N.filter(n=>n[1]===g).map(([id,,n,x,c])=>{const own=nd.includes(id),op=D().open(nd,id),ok=op&&(t.pt||0)>=c;return `<button type="button" class="${own?'own':op?'open':'shut'}" data-action="nodeBuy" data-k="${id}" ${ok?'':'disabled'}><b>${n}</b><small>${x}</small><em>${own?'배웠어요':`${c}점`}</em></button>`}).join('')}</div>`).join('')}`,'<button class="btn outline full" data-action="hubGo">닫기</button>')}
function buyNode(id){const t=turn(),n=D().NODES.find(v=>v[0]===id);t.nd??=[];if(!n||!D().open(t.nd,id)||(t.pt||0)<n[4])return;t.pt-=n[4];t.nd.push(id);save();root.VerdictCircle?.note(`‘${n[2]}’${Q().P(n[2],'을').slice(n[2].length)} 배운 해`);modal(n[2],`<i data-juice="order" hidden></i><p class="cr-result">${n[3]}</p>`,btn('nodeOpen','계속 본다 ▶'))}
function tired(){const t=turn();modal('오늘은 여기까지',`<p class="fi-lead">이번 달 날짜가 모자라요. 재판 하나에 ${trialCost(t.st)*(t.len||3)}일이 드는데 ${Math.max(0,30-used(t))}일 남았어요.</p>`,`<div class="t4-stack">${btn('monthNext','다음 달 ▶')}<button class="qk-close" data-action="hubGo">집무실로</button></div>`)}

/* friends from those years, met again as a judge */
const PAL={sechan:['세찬이는 강력계 형사가 됐습니다. 신발 끈은 여전히 두 번 묶습니다. “판사님, 저 어제 그 가방 도둑 잡았습니다.”','22년 만이었습니다. 누나 가방은 아니었습니다. 둘이 국밥을 두 그릇씩 먹었습니다.',{insight:6,body:3,stress:-5}],narae:['나래가 국과수 견학을 시켜 줍니다. “여기 있는 하드디스크들, 다 누가 지운 거야.”','나래가 화면을 짚었습니다. 지운 사람은 꼭 한 번 더 열어 본다고 했습니다.',{insight:8}],eunyul:['은율이가 학생식당에서 보잡니다. 경호원 둘이 식판을 들고 줄을 섰습니다.','“나 아직 돈가스 다 먹어.” 은율이 회사 얘기는 묻지 않았습니다. 은율이도 재판 얘기는 묻지 않았습니다.',{heart:4,fame:3,stress:-6}],jinsol:['진솔이네 보호소 벽에 짝짝이 양말이 백 켤레를 넘었습니다.','스무 살이 된 아이가 찾아왔습니다. 내 왼손을 기억한다고 했습니다.',{heart:9}],dohyeong:['도형 선배가 전세 계약서 서른 장을 들고 왔습니다. “이 동네, 이상해.”','도장이 전부 같은 각도였습니다. 선배가 경찰에 넘겼습니다. 서른 집이 이사를 멈췄습니다.',{insight:5,law:4}],sori:['소리가 법원 앞에서 기다립니다. 보드에 별 다섯 개가 그려져 있습니다.','‘어제 재판 봤어. 통역사 기다려 준 거.’ 하나는 나중에, 라더니 정말 나중에 줬습니다.',{heart:8,fame:2,stress:-6}],danbi:['단비가 분장실로 부릅니다. 이번에는 거짓말하는 증인 역할이랍니다. “봐 줘. 어디서 들켜?”','왼쪽 어깨였습니다. 단비가 손뼉을 쳤습니다. “판사님, 이제 나보다 잘 보네.”',{insight:9}],oh:['순금 할머니 댁에 들렀습니다. 냉장고에 삐뚤빼뚤한 식단표가 붙어 있습니다.','계란밥이 나왔습니다. 계란은 밥 밑에 있었습니다.',{heart:6,stress:-14}]};
/* ================= a place to study in (campus.js) ================= */
const seedOf=()=>pre()?.seed||0,phNow=()=>PR().phase(pre().t,turn().f);
const needReg=()=>!!pre()&&pre().t<16&&pre().reg!==pre().t,regName=()=>['univ','school'].includes(phNow())?'수강신청':'연구반 고르기';
const chip=f=>f?`<i class="ca-f" style="--c:${CA().FIELD[f][1]}">${CA().FIELD[f][0]}</i>`:'<i class="ca-f">교양</i>';
const grid=L=>`<div class="ca-grid" aria-hidden="true">${['월','화','수','목','금'].map(d=>`<b>${d}</b>`).join('')}${[1,2].map(r=>['월','화','수','목','금'].map(d=>{const c=L.find(x=>x.slot===d+' '+r);return `<span ${c?`class="on" style="--c:${c.f?CA().FIELD[c.f][1]:'#cbb98f'}"`:''}>${c?esc(c.n.slice(0,6)):''}</span>`}).join('')).join('')}</div>`;
function openReg(){if(!needReg()){hub();return}const C=CA(),ph=phNow(),L=C.offer(pre().t,ph,seedOf()),pk=(ui.reg??=[]).map(i=>L.find(c=>c.id===i)).filter(Boolean),max=C.limit(ph),big=max>1;
 modal(big?`${PR().term(pre().t)} 수강신청`:'연구반을 고르세요',`${big?grid(pk):''}<p class="small ca-tip">${big?`세 과목을 담으세요. <b>맨 먼저 누른 과목</b>은 꼭 됩니다. 나머지 인기 강의는 튕길 수 있어요.`:'이번 학기에 깊이 팔 분야예요.'}</p><div class="ca-list">${L.map(c=>{const n=pk.indexOf(c),x=n<0&&(pk.length>=max||C.clash(pk,c));return `<button type="button" class="ca-c ${n>=0?'on':''}" data-action="regPick" data-i="${c.id}" aria-pressed="${n>=0}" ${x?'disabled':''}><span><b>${esc(c.n)}</b>${c.d?`<small>${esc(c.d)}</small>`:''}</span><em>${chip(c.f)}${c.slot?`<i>${c.slot}</i>`:''}${c.hot?'<i class="hot">인기</i>':''}</em>${n>=0?`<u>${n+1}</u>`:''}</button>`}).join('')}</div>`,
  `<button class="btn primary full" data-action="regGo" ${pk.length<max?'disabled':''}>${pk.length<max?`${max-pk.length}과목 더 고르세요`:big?'신청하기 ▶':'들어가기 ▶'}</button>`)}
function pickReg(id){const C=CA(),L=C.offer(pre().t,phNow(),seedOf()),c=L.find(x=>x.id===id),r=ui.reg??=[];if(!c||!needReg())return;const i=r.indexOf(id);if(i>=0)r.splice(i,1);else if(r.length<C.limit(phNow())&&!C.clash(r.map(z=>L.find(x=>x.id===z)),c))r.push(id);const y=document.querySelector('#modal-root .modal')?.scrollTop||0;openReg();const m=document.querySelector('#modal-root .modal');if(m)m.scrollTop=y}
const meetNew=id=>{const t=turn();if(!id||t.met[id])return false;t.met[id]=pre().t+1;t.aff[id]??=0;return true};
function goReg(){const C=CA(),t=turn(),q=pre(),L=C.offer(q.t,phNow(),seedOf()),pk=(ui.reg||[]).map(i=>L.find(c=>c.id===i)).filter(Boolean);if(!needReg()||pk.length<C.limit(phNow()))return;
 const was=C.major(t.fields),got=[],rows=C.enrol(pk,q.t,seedOf()).map(({c,ok})=>{const x=ok?c:C.instead(c,[...pk,...got],q.t,seedOf())||c;got.push(x);return {c,ok:x===c,x}}),d={};let nw=null;
 for(const {x} of rows){if(x.f)t.fields[x.f]=(t.fields[x.f]||0)+1;for(const [k,v] of Object.entries(up(t.st,x.fx,D().RATE.course)))d[k]=(d[k]||0)+v;if(!nw&&x.who&&!t.met[x.who])nw=x.who}
 if(!nw&&rows.some(r=>!r.ok)&&!t.met.oh)nw='oh';q.reg=q.t;q.class=rows.map(r=>r.x.n);ui.reg=null;meetNew(nw);const mj=C.major(t.fields),P=nw&&C.PEOPLE[nw];check();save();
 modal(rows.some(r=>!r.ok)?'튕겼습니다':'전부 담았습니다',`<i data-juice="${rows.some(r=>!r.ok)?'shift':'order'}" hidden></i><ul class="ca-got">${rows.map(r=>`<li class="${r.ok?'':'no'}"><b>${esc(r.x.n)}</b>${chip(r.x.f)}${r.ok?'':`<small>${esc(r.c.n)} 정원이 찼어요. 남은 자리에 앉았어요.</small>`}</li>`).join('')}</ul><p class="mo-fx">${FX(d)}</p>
  ${mj&&mj!==was?`<p class="ca-major" style="--c:${C.FIELD[mj][1]}">교수들이 나를 <b>${C.FIELD[mj][0]}</b> 쪽 사람으로 부르기 시작했어요</p>`:''}${P?`<div class="j-face mo-talk ca-new"><span class="cv-portrait"><img src="./art/people/${P[2]}.webp" alt=""></span><div><small>옆자리에 앉은 사람</small><b>${P[0]}</b><small>${P[1]}</small></div></div>`:''}`,btn('hubGo','학기 시작 ▶'))}
function openField(){const C=CA(),t=turn(),mx=Math.max(3,...Object.values(t.fields||{}));modal('내 전문분야',`<div class="ca-bars">${Object.entries(C.FIELD).map(([k,[n,c]])=>`<div><b>${n}</b><span><i style="--c:${c};transform:scaleX(${((t.fields?.[k]||0)/mx).toFixed(2)})"></i></span><small>${t.fields?.[k]||0}과목</small></div>`).join('')}</div><p class="small">세 과목부터 전문분야가 돼요. 판사가 되면 그 분야 사건에서 한 번 더 살펴볼 수 있어요.</p>`,'<button class="btn outline full" data-action="dismiss">닫기</button>')}

/* the map */
const spots=()=>CA().crowd(pre().t,gr(),turn().aff,seedOf()).map(s=>({...s,who:s.who.filter(id=>pre().talked?.[id]!==pre().t)}));
const mapPeople=()=>spots().reduce((n,s)=>n+s.who.length,0);
const whoIs=id=>id==='jaeha'?['윤재하','법대 친구','m1-7']:id==='haneul'?['오하늘','룸메이트','m1-2']:CA().PEOPLE[id];
const ring=(id,cls='')=>{const a=id==='jaeha'||id==='haneul'?Math.min(3,Math.max(0,turn().f[id]||0)/2):Math.min(3,turn().aff[id]||0);return `<span class="ca-ring ${cls}" style="--p:${Math.round(a/3*100)}"><img src="./art/people/${whoIs(id)[2]}.webp" alt="${esc(whoIs(id)[0])}"></span>`};
function mapSvg(g){const H=CA().hash,P=CA().PLACES[g],r=(k,n)=>H(g,k)%n,ev=g==='u'?['#5d7f52','#4c6b45','#7fa06a']:g==='p'?['#5b5a4f','#4a4a42','#6f6d5d']:['#54606e','#45505d','#66727f'];
 const tree=(x,y,s)=>`<ellipse cx="${x+3}" cy="${y+s*.9}" rx="${s}" ry="${s*.4}" fill="#0004"/><circle cx="${x}" cy="${y}" r="${s}" fill="${ev[1]}"/><circle cx="${x-s*.25}" cy="${y-s*.3}" r="${s*.65}" fill="${ev[2]}"/>`;
 const house=(cx,cy,w,h,d,c,roof,k)=>{let o=`<path d="M${cx-w} ${cy}l${w} ${d}l0 ${-h}l${-w} ${-d}z" fill="${c[0]}"/><path d="M${cx} ${cy+d}l${w} ${-d}l0 ${-h}l${-w} ${d}z" fill="${c[1]}"/><path d="M${cx-w} ${cy-h}l${w} ${d}l${w} ${-d}l${-w} ${-d}z" fill="${roof}"/>`;const cols=Math.floor(w/11),rows=Math.floor(h/15);for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const lit=H(k,i,j)%3,x=cx-w+6+i*11,y=cy-h+10+j*14+(i*11+6)*d/w;o+=`<path d="M${x} ${y}l5 ${5*d/w}l0 7l-5 ${-5*d/w}z" fill="${lit?'#ffdf8f':'#2b3340'}" opacity=".95"/>`;const x2=cx+6+i*11,y2=cy+d-h+10+j*14-(i*11+6)*d/w;o+=`<path d="M${x2} ${y2}l5 ${-5*d/w}l0 7l-5 ${5*d/w}z" fill="${H(k,j,i,2)%3?'#ffd27a':'#222a36'}" opacity=".9"/>`}return o};
 const pal={u:[['#b98a63','#94694a'],'#7c3f33'],p:[['#a39a86','#7f7767'],'#566274'],w:[['#9aa6b5','#738093'],'#3d4a5e']}[g];let o=`<rect width="360" height="400" fill="${ev[0]}"/>`;
 for(let i=0;i<26;i++)o+=`<circle cx="${r('g'+i,360)}" cy="${r('h'+i,400)}" r="${18+r('s'+i,34)}" fill="${ev[2]}" opacity=".13"/>`;
 const pt=P.map(([,x,y])=>[x*3.6,y*4]),c=[180,205];for(const [x,y] of pt)o+=`<path d="M${c[0]} ${c[1]}Q${(c[0]+x)/2+r(x,40)-20} ${(c[1]+y)/2+r(y,30)-15} ${x} ${y+14}" stroke="#d9c7a0" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${c[0]} ${c[1]}Q${(c[0]+x)/2+r(x,40)-20} ${(c[1]+y)/2+r(y,30)-15} ${x} ${y+14}" stroke="#ecdcb8" stroke-width="8" fill="none" stroke-linecap="round"/>`;
 o+=g==='u'?`<ellipse cx="180" cy="205" rx="62" ry="38" fill="#ecdcb8"/><ellipse cx="180" cy="205" rx="52" ry="30" fill="#86ad68"/><circle cx="180" cy="203" r="7" fill="#d9c7a0"/><path d="M180 203v-16" stroke="#8d7a55" stroke-width="4"/>`:`<path d="M-10 205C80 190 280 222 370 200" stroke="#3b424e" stroke-width="26" fill="none"/><path d="M-10 205C80 190 280 222 370 200" stroke="#f0d98a" stroke-width="2" stroke-dasharray="12 10" fill="none"/>`;
 P.forEach(([n,x,y],i)=>{if(n==='잔디광장')return;const w=28+r('w'+i,12),h=g==='w'?52+r('t'+i,26):30+r('t'+i,16);o+=house(x*3.6,y*4-14,w,h,w*.5,pal[0],pal[1],g+i)});
 for(let i=0;i<34;i++){const x=r('tx'+i,360),y=20+r('ty'+i,372);if(pt.some(([a,b])=>Math.abs(a-x)<46&&y>b-78&&y<b+40)||Math.hypot(x-180,(y-205)*1.5)<74)continue;o+=tree(x,y,8+r('tz'+i,7))}
 return `<svg viewBox="0 0 360 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}<rect width="360" height="400" fill="url(#cg)"/><defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffcf8a" stop-opacity=".2"/><stop offset="1" stop-color="#101a38" stop-opacity=".45"/></linearGradient></defs></svg>`}
function openMap(){const t=turn(),g=gr();modal(g==='u'?'캠퍼스':g==='p'?(phNow()==='exam'?'신림동':phNow()==='school'?'로스쿨 앞':'일산'):'법원 근처',`<i data-juice="echo" hidden></i><div class="ca-map">${mapSvg(g)}${spots().map(s=>`<button data-action="placeOpen" data-i="${s.i}" style="left:${s.x}%;top:${s.y}%" ${t.ap<1?'disabled':''}><span class="ca-who">${s.who.map(id=>ring(id)).join('')}</span><b>${s.n}</b></button>`).join('')}</div><p class="small ca-tip">누구를 만나러 갈까요? 한 사람에 ${t.len}일 · ${t.ap}번 남음</p>`,'<button class="btn outline full" data-action="hubGo">돌아가기</button>')}
function openPlace(i){const s=spots()[i],t=turn();if(!s||t.ap<1)return;ui.spot=i;if(!s.who.length){const z=at(CA().QUIET,pre().t+i);return modal(s.n,`<i data-juice="echo" hidden></i><p class="fi-lead">${esc(z[0])}</p><div class="qk-opts">${z.slice(1).map((c,k)=>opt('quietPick',k,c[0])).join('')}</div>`,'<button class="qk-close" data-action="mapOpen">지도로</button>')}
 if(s.who.length===1)return openWith(s.who[0]);modal(s.n,`<i data-juice="echo" hidden></i><div class="qk-opts">${s.who.map((id,k)=>`<button class="qk-opt" style="--i:${k}" data-action="withOpen" data-id="${id}">${ring(id,'big')}<span><span>${esc(whoIs(id)[0])}</span><b>${esc(whoIs(id)[1])}</b></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="mapOpen">지도로</button>')}
const old=[['말없이 앉아 있어도 편한 사이가 됐습니다. 오늘은 둘 다 할 말이 없습니다.',['같이 멍하니 있는다','해가 졌습니다. 둘 다 웃었습니다.',{stress:-10,heart:2}],['커피를 산다','서로 사겠다고 하다가 두 잔씩 마셨습니다.',{stress:-7,heart:3}]]];
const withScene=id=>{if(id==='jaeha'||id==='haneul'){const a=actOf('friend');return at(a.s,(turn().log.friend||0))}const n=turn().aff[id]||0;return n>=3?old[0]:CA().PEOPLE[id][5][n]};
function openWith(id){const w=whoIs(id),t=turn();if(!w||t.ap<1)return;ui.withId=id;const nw=!t.met[id]&&CA().PEOPLE[id],s=withScene(id);
 modal(w[0],`<i data-juice="witness" hidden></i><div class="j-face mo-talk">${ring(id,'huge')}<div>${nw?'<small>처음 만난 사람</small>':''}<b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div><p class="fi-lead">${esc(s[0])}</p><div class="qk-opts">${s.slice(1).map((c,i)=>opt('withPick',i,c[0])).join('')}</div>`,'<button class="qk-close" data-action="mapOpen">지도로</button>')}
function pickWith(i){const id=ui.withId,t=turn(),w=id&&whoIs(id),q=pre();if(!w||t.ap<1||q.talked?.[id]===q.t)return;const c=withScene(id)[i+1];if(!c)return;spend(1,'map');(q.talked??={})[id]=q.t;const d=up(t.st,c[2]);ST().flags(t.f,c[2]);let up='';
 if(CA().PEOPLE[id]){meetNew(id);const n=t.aff[id]=Math.min(3,(t.aff[id]||0)+1);up=n===3?`${esc(w[0])} · 오래 갈 사이가 됐어요`:`${esc(w[0])}와 가까워졌어요`.replace('와 ',(w[0].charCodeAt(w[0].length-1)-44032)%28?'과 ':'와 ')}else t.log.friend=(t.log.friend||0)+1;
 ui.withId=null;check();save();modal(w[0],`<i data-juice="echo" hidden></i><div class="ca-mid">${ring(id,'huge')}</div><blockquote class="t4-excerpt t4-reveal-a">${esc(c[1])}</blockquote>${up?`<p class="ca-up">${up}</p>`:''}<p class="mo-fx">${FX(d)}</p>`,t.ap>0&&mapPeople()?`<div class="t4-stack">${btn('mapOpen','지도로 ▶')}<button class="qk-close" data-action="hubGo">돌아가기</button></div>`:btn('hubGo','돌아가기 ▶'))}
function pickQuiet(i){const t=turn(),z=at(CA().QUIET,pre().t+(ui.spot||0)),c=z[i+1];if(!c||t.ap<1)return;spend(1,'map');const d=up(t.st,c[2]);save();modal(CA().PLACES[gr()][ui.spot][0],`<i data-juice="echo" hidden></i><blockquote class="t4-excerpt t4-reveal-a">${esc(c[1])}</blockquote><p class="mo-fx">${FX(d)}</p>`,btn('mapOpen','지도로 ▶'))}

/* the departures board */
function openTrip(back){const t=turn();modal('출발 안내',`<i data-juice="echo" hidden></i><p class="small ca-tip">모은 돈 ${t.won||0}만 원 · 다녀온 곳 ${t.been.length}/${CA().TRIPS.length}</p><div class="ca-board"><div class="hd"><span>행선지</span><span>비용</span><span>상태</span></div>${CA().TRIPS.map(([n,d,w],i)=>{const no=(t.won||0)<w,b=t.been.includes(n);return `<button data-action="preTrip" data-i="${i}" ${no?'disabled':''}><span><b>${n}</b><small>${d}</small></span><i>${w}만</i><em class="${b?'was':no?'no':''}">${b?'다녀옴':no?'돈 부족':'탑승 수속'}</em></button>`}).join('')}</div>`,back)}
function openMate(i){const t=turn(),x=CA().TRIPS[i];if(!x||(t.won||0)<x[2])return;ui.trip=i;const best=Object.entries(t.aff).filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1])[0]?.[0],L=[['alone','혼자','생각할 시간이 필요해요',''],...(t.tale.includes('room')?[['friends','재하, 하늘이와','시끄러울 거예요','m1-2']]:[]),...(t.f.lover?[['love',heartName(),'둘이서 멀리',PR().lface(t.f.lover)]]:[]),...(best?[['one:'+best,CA().PEOPLE[best][0],CA().PEOPLE[best][1],CA().PEOPLE[best][2]]]:[])];
 modal(`${x[0]}, 누구와 갈까요?`,`<i data-juice="echo" hidden></i><div class="qk-opts">${L.map(([k,n,d,im],j)=>`<button class="qk-opt" style="--i:${j}" data-action="preGo" data-k="${k}">${im?`<img class="avatar" src="./art/people/${im}.webp" alt="">`:''}<span><span>${esc(n)}</span><b>${esc(d)}</b></span></button>`).join('')}</div>`,'<button class="qk-close" data-action="dismiss">그만두기</button>')}
function goTrip(k){const t=turn(),x=CA().TRIPS[ui.trip],one=k.startsWith('one:')?k.slice(4):null,w=CA().WITH[one?'one':k];if(!x||!w||!guard('trip')||(t.won||0)<x[2]||k==='love'&&!t.f.lover||one&&!(t.aff[one]>=2))return;
 t.won-=x[2];t.trips++;if(!t.been.includes(x[0]))t.been.push(x[0]);if(one)t.aff[one]=Math.min(3,t.aff[one]+1);const fx={...x[3]};for(const [a,b] of Object.entries(w[2]))fx[a]=(fx[a]||0)+b;ui.trip=null;done('trip',x[0],`${x[4]} ${w[1]}`,fx)}
function bookPre(){const t=turn(),C=CA(),ids=Object.keys(C.PEOPLE);modal('인물 도감',`<div class="mo-book">${['jaeha','haneul'].filter(()=>t.tale.includes('room')).map(id=>`<div>${ring(id,'huge')}<b>${whoIs(id)[0]}</b><small>${whoIs(id)[1]}</small></div>`).join('')}${t.f.lover?`<div><span class="ca-ring huge" style="--p:${Math.min(100,(t.f.love||0)*16)}"><img src="./art/people/${PR().lface(t.f.lover)}.webp" alt=""></span><b>${heartName()}</b><small>연인</small></div>`:''}${ids.map(id=>t.met[id]?`<div>${ring(id,'huge')}<b>${C.PEOPLE[id][0]}</b><small>${C.PEOPLE[id][1]}</small></div>`:'<div class="un"><span class="ca-ring huge">?</span><b>???</b><small>아직 못 만났어요</small></div>').join('')}</div>${t.been.length?`<h4>다녀온 곳</h4><p>${t.been.join(' · ')}</p>`:''}${t.book?.length?`<h4>지나온 이야기</h4><ol class="mo-past">${t.book.map(([id,,m,l])=>`<li><small>${PR().term(-1-m)}</small><b>${esc(PR().PRE.find(s=>s.id===id)?.title||'')}</b><span>${esc(l)}</span></li>`).join('')}</ol>`:''}`,'<button class="btn outline full" data-action="dismiss">닫기</button>')}

/* ================= before the robe (prologue.js) ================= */
const startWay=()=>{try{return localStorage.getItem('court_start')||'school'}catch{return 'school'}};
const startCards=()=>{const w=startWay(),b=(v,n,d)=>`<button type="button" class="mo-start" data-action="startAt" data-v="${v}" aria-pressed="${w===v}"><b>${n}</b><small>${d}</small></button>`;return `<div class="mo-starts"><strong>어디서부터 살까요?</strong>${b('school','열아홉, 졸업식부터','법대, 고시촌과 로스쿨, 친구, 첫사랑, 부모님을 지나 판사가 돼요')}${b('judge','서른다섯, 첫 출근 날부터','바로 재판을 시작해요')}</div>`};
function begin(){const st=PR().start(),b=bonus(hallAch().length);for(const k of ['insight','law','heart','body'])st[k]+=b;for(const [k,v] of Object.entries(TEMPER[S.temper?.picked]||{}))st[k]=clamp(st[k]+Math.round(v/2));
 S.turn={m:0,st,done:{},f:{},tale:[],ach:[],trips:0,log:{},pre:{t:0,seed:Math.floor(Math.random()*1e6)},fields:{},aff:{},met:{},won:20,been:[],hp:85,sleep:1};fresh();save();ui.modal=null;changeTab('courtList');openTale()}
const talkCase=()=>at(PR().TALKS,turn().log.case||0);
const goal=()=>{const t=pre().t,f=turn().f,p=PR().phase(t,f);return p==='univ'?['졸업까지',`${8-t}학기`]:p==='exam'?['사법시험',f.retry?(t>=13?'이번':`${13-t}학기`):t>=11?'이번':`${11-t}학기`]:p==='school'?['변호사시험',`${Math.max(1,(f.late?17:14)-t)}${f.late&&t>=15?'년':'학기'}`]:p==='work'?['법관 임용',`${24-t}년`]:['수료까지',`${Math.max(1,16-t)}학기`]};
const FR=()=>{const f=turn().f,o=[];if(turn().tale.includes('room'))o.push(['윤재하','m1-7'],['오하늘','m1-2']);if(f.lover)o.unshift([heartName(),PR().lface(f.lover)]);return o};
function homePre(){const t=turn(),s=t.st,q=pre(),f=t.f,ta=tale(),g=S.judgeAvatar?.gender==='feminine'?'f':'m',ph=PR().phase(q.t,f),[gl,gv]=goal(),bg={univ:'hero-studio',exam:'evidence-docs',school:'hero-studio'}[ph]||'courtroom';
 return `<section class="mo-hub pre ${ph}" aria-label="판사가 되기까지">
 <div class="mo-top"><div><small>${esc(S.name)}</small><b>${esc(PR().place(q.t,f))}</b></div><div><small>모은 돈</small><b>${t.won||0}만</b></div><div><small>${gl}</small><b>${gv}</b></div><button data-action="bookOpen"><small>인물 도감 ›</small><b>${Object.keys(t.met||{}).length}/${Object.keys(CA().PEOPLE).length}</b></button></div>
 <div class="mo-scene"><img class="bg" src="./art/${bg}.jpg" alt=""><img class="me" src="./art/judge/${g}-${['work','new','inst'].includes(ph)?'w':'u'}.webp" alt="${esc(S.name)}">
  <div class="mo-date"><b>${PR().term(q.t)}</b><span>${PR().ageAt(q.t)}세</span></div><div class="mo-left">${FR().map(([n,i])=>`<span title="${esc(n)}"><img src="./art/people/${i}.webp" alt="${esc(n)}"></span>`).join('')}</div>
  <div class="mo-right">${ta?`<button class="tale" data-action="taleOpen"><small>이야기</small>${esc(ta.title)}</button>`:needReg()?`<button class="tale" data-action="regOpen"><small>이번 학기</small>${regName()}</button>`:''}${(()=>{const mj=CA().major(t.fields);return mj?`<button data-action="fieldOpen" style="color:${CA().FIELD[mj][1]}">전문 ${CA().FIELD[mj][0]}</button>`:''})()}<button data-action="mkStreet">거리</button></div>
  ${pop()}<div class="mo-news"><small>${q.end?'지난번 그 사건':'요즘'}</small><b class="wrap">${esc(q.end||{univ:'강의실 맨 뒷자리는 늘 먼저 찬다',exam:'고시촌 식당 메뉴가 또 하나 줄었다',school:'복도에서 다들 같은 책을 들고 걷는다',inst:'양복이 아직 어깨에 안 맞는다',new:'명함에서 잉크 냄새가 난다',work:'사무실 불이 제일 늦게 꺼진다'}[ph])}</b></div></div>
 ${stats(s)}${strip(t)}
 <div class="mo-acts ${cards().length>8?'five':''}">${cards().map(a=>`<button data-action="actOpen" data-k="${a.id}" ${tile(t,a,locked(a.need))[0]?'disabled':''}><img src="./art/${a.img}.jpg" alt=""><b>${esc(a.n)}</b><small>${locked(a.need)?`${STAT[Object.keys(a.need)[0]][0]} ${Object.values(a.need)[0]}부터`:a.map?`${mapPeople()}명 있어요`:tile(t,a)[1]}</small></button>`).join('')}</div>
 <div class="mo-go one"><button class="next" data-action="monthNext">${ta?'이야기 보기 ▶':needReg()?`${regName()} ▶`:q.t>=PR().TURNS-1?'첫 출근 ▶':q.t<15?'다음 학기 ▶':'다음 해 ▶'}</button></div></section>`}
function nextTerm(){const t=turn(),q=pre();if(tale())return openTale();if(needReg())return openReg();if(q.t>=PR().TURNS-1)return robe();
 q.t++;t.done={};t.won=(t.won||0)+(q.t<16?8:40);ui.reg=null;const hard=t.st.stress>=90||hpOf(t)<=15,did=t.did;D().wear(t.st,(t.acc??={}),t.did,20,{},.5);t.did=[];t.st.stress=clamp(t.st.stress+(hard?-30:6));if(hard)t.hp=Math.max(45,hpOf(t));fresh(hard?.5:1);save();
 if(hard)return modal('일주일을 앓았습니다','<i data-juice="flip" hidden></i><p class="cr-result">눈을 뜨니 머리맡에 죽 두 그릇이 있었습니다. 하나는 재하, 하나는 하늘이. 둘 다 탔습니다.</p>',btn(tale()?'taleOpen':'hubGo','일어난다 ▶'));
 const bye=root.VerdictLove?.term(did);save();if(bye)return;if(root.VerdictWager?.pop())return;if(tale())return openTale();if(needReg())return openReg();hub()}
function robe(){const s=turn().st,f=turn().f;modal('임용장',`<i data-juice="verdict" hidden></i><div class="fi-self">${avatar('self',S.style)}</div><p class="se-head fi-center">${esc(S.name)} 판사</p><p class="fi-lead fi-center">열여섯 해가 걸렸습니다. 엄마는 임용장을 분식집 벽, 장학금 종이 옆에 붙이겠다고 합니다.${f.dad?' 지갑 속 영수증을 한 번 만졌습니다.':''}</p>${stats(s)}<p class="small ca-tip">이제 판결을 내릴 때마다 ‘법관 포인트’가 쌓여요. 법정에서만 배울 수 있는 것들에 써요.</p>`,btn('robe','2027년 3월, 첫 출근 ▶'))}
/* what was lived goes on: the numbers, the people, the choices */
function putOn(){const t=turn();if(!pre())return;delete t.pre;t.major=CA().major(t.fields);for(const k of ['insight','law','heart','body'])t.st[k]=Math.max(25,t.st[k]);t.st.fame=Math.max(5,t.st.fame);t.st.stress=Math.min(30,t.st.stress);t.m=ym(cal()?.today()||0);t.done={};t.log={};t.did=[];t.sleep=1;fresh();save();hub()}

/* ================= in court ================= */
/* a friend who taught it makes it come sooner */
const HELP={read:'danbi',open:'sori',dig:'narae'},needOf=k=>NEED-((S.turn?.aff?.[HELP[k]]||0)>=3?12:0);
const mine=c=>CA()?.inField(S.turn?.major,c.contentPack?.category);
function abilities(t){const s=turn().st;if(!S.run?.n&&!t.used)t.used={};return `<div class="mo-abil">${ABILITY.map(([k,st,n])=>{const u=t.used?.[k],need=needOf(k),lk=s[st]<need;return `<button data-action="qkAbil" data-k="${k}" ${u||lk?'disabled':''} style="--c:${STAT[st][1]}"><b>${n}</b><small>${u?'썼어요':lk?`${STAT[st][0]} ${s[st]}/${need}`:STAT[st][0]}</small></button>`}).join('')}</div>`}

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action||'';if(el?.disabled)return;
 const go={hubGo:hub,monthNext:nextMonth,actOpen:()=>openAct(el.dataset.k),taleOpen:openTale,talePick:()=>pickTale(+el.dataset.i),bookOpen:book,achOpen:ach,
  startAt:()=>{try{localStorage.setItem('court_start',el.dataset.v)}catch{}document.querySelectorAll('[data-action="startAt"]').forEach(b=>b.setAttribute('aria-pressed',b===el))},
  talkPick:()=>{if(!guard('case'))return;const c=talkCase(),t=turn();t.pre.end=c[5];done('case',c[0],c[4],{insight:3,law:2},`<p class="small">내 생각은 <b>${esc(c[2+ +el.dataset.i])}</b></p>`)},
  robe:putOn,regOpen:openReg,regPick:()=>pickReg(+el.dataset.i),regGo:goReg,mapOpen:openMap,statOpen:openStats,sleepSet:sleep,nodeOpen:openNodes,nodeBuy:()=>buyNode(el.dataset.k),placeOpen:()=>openPlace(+el.dataset.i),withOpen:()=>openWith(el.dataset.id),withPick:()=>pickWith(+el.dataset.i),quietPick:()=>pickQuiet(+el.dataset.i),fieldOpen:openField,preTrip:()=>openMate(+el.dataset.i),preGo:()=>goTrip(el.dataset.k),
  actPick:()=>{const x=actOf(ui.act);if(!x||!guard(x.id))return;const c=scene(x)[+el.dataset.i+1];if(c&&!locked(c[3]))done(x.id,x.n,fill(c[1],heartName()),c[2])},
  tripGo:()=>{const x=TRIPS[+el.dataset.i],t=turn();if(!x||!guard('trip')||S.cash<x[2])return;S.cash-=x[2];t.trip=S.half?.k??0;t.trips++;done('trip',x[0],x[4],x[3])},
  meetGo:()=>{const id=el.dataset.id,k=el.dataset.k;if(k==='pal'){const q=id.slice(4),P=CA().PEOPLE[q];if(!P||!guard('meet'))return;const s=PAL[q];return done('meet',P[0],s[1],s[2],`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${P[2]}.webp" alt=""></span><div><b>${P[0]}</b><small>${P[3]}</small></div></div><p class="fi-lead">${s[0]}</p>`)}const p=NPC[id];if(!p||!MEET[k]||!guard('meet'))return;const s=at(MEET[k],turn().log.meet||0);S.relations[id]=Math.min(100,(S.relations[id]??20)+4);if(typeof remember==='function')remember(id,'다시 만남',fill(s[1],p.name),null);
   done('meet',p.name,fill(s[1],p.name),s[2],`<div class="j-face"><span class="cv-portrait">${avatar(id)}</span><div><b>${esc(p.name)}</b></div></div><p class="fi-lead">${esc(fill(s[0],p.name))}</p>`)}}[a];
 if(go){e.preventDefault();go();return}
 const fresh=a==='start'&&!S.name,out=before(e);if(fresh&&S.name&&!S.run?.n&&startWay()==='school'){begin();}return out};
root.VerdictMonth={...api,change:(st,fx,r)=>up(st,fx,r??D().RATE.judgeTale),spend,fresh,strip,pop,tile,again,canAgain,node,stats,step,pre,startCards,turn,home,verdict,pay,canTry,tired,passiveOf,abilities,nextMonth,hub,tale,needOf,mine,FXhtml:FX,label};
})(typeof window!=='undefined'?window:globalThis);
