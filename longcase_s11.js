/* THE VERDICT v20 — S11 〈막차에 남은 11분〉: the first case written by hand for all three chairs (docs/v20/DEV_SPEC.md §05, 부록 B.1).
 * What really happened (never shown before the end, never sent anywhere): the shop's camera clock runs 11 minutes fast.
 *   22:57 배정우 leaves with a red envelope of papers his grown daughter 수빈 had left with the shopkeeper   (camera 23:08)
 *   23:00 his last bus leaves                                                                                (camera 23:11)
 *   23:04 the shopkeeper 곽영배 counts the takings and seals the red takings envelope                          (camera 23:15)
 *   23:06 the shopkeeper's son 곽건호 takes the takings by the back door to pay a debt of the shop
 * The same past for the three chairs; what each may do differs. Pure data and rules: no DOM here (tests/longcase.test.cjs). */
(root=>{'use strict';
const NODE=typeof module!=='undefined'&&module.exports;
const TRUTH={driverEnvelope:'personal',revenueTakenBy:'geonho',cameraOffsetMin:11,events:[{id:'driver_exit',actual:1377,camera:1388},{id:'bus_depart',actual:1380,camera:1391},{id:'seal_cash',actual:1384,camera:1395},{id:'rear_exit',actual:1386,camera:1397}]};
/* what can be held: [name, what one sees, what it cannot say] */
const EV={
 E1:['매점 영상 한 토막','화면 시계 23:08. 기사 점퍼를 입은 사람이 빨간 모서리가 보이는 봉투를 들고 나갑니다.','색만으로는 무슨 봉투인지 알 수 없습니다.'],
 E2:['막차 출발 기록','배정우의 막차는 23:00에 터미널을 떠났습니다. 승객 네 명의 승차 기록도 같은 시각입니다.','떠나기 전에 무슨 봉투를 들었는지는 나오지 않습니다.'],
 E3:['계산대 마감표','23:04 마감. 주인 곽영배는 돈을 세자마자 빨간 봉투에 넣어 봉했다고 말합니다.','마감 시각만으로는 그 봉투가 누구 손에 갔는지 모릅니다.'],
 E4:['후문 수거표','23:06 칸에 주인의 아들 곽건호의 서명이 있습니다.','서명은 그 시각에 후문에 왔다는 것만 말합니다.'],
 E5:['매점 영상 원본','원본에는 막차가 승강장을 떠나는 장면이 있습니다. 그때 화면 시계는 23:11입니다.','한 토막과 이 장면이 끊기지 않고 이어진 화면인지 봐야 합니다.'],
 E6:['보관 메모 가운데 세 줄','주인의 보관 메모에서 날짜, 찾아갈 사람 ‘배정우’, ‘빨간 서류 봉투’ 세 가지만 확인했습니다.','누가 왜 맡겼는지는 가려져 있습니다.']};
/* the five lines of the clock table: [id, whose clock, minutes of the day, what it shows, the paper it comes from] */
const LINES=[['a','cam',1388,'기사가 빨간 봉투를 들고 나감','E1'],['b','cam',1391,'막차가 승강장을 떠남','E5'],['c','cam',1395,'주인이 봉투를 봉함','E5'],['d','bus',1380,'막차 출발','E2'],['e','till',1384,'계산대 마감','E3']];
const PAIRS=[['b','d'],['c','e']];   // the same moment on two clocks
const hm=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;
const pairOk=(x,y)=>PAIRS.some(p=>p.includes(x)&&p.includes(y)&&x!==y);
const offset=(x,y)=>{const L=id=>LINES.find(l=>l[0]===id),a=L(x),b=L(y);return Math.abs(a[2]-b[2])};
/* B.1 the rule of proof: the four papers, the same moment found on two clocks, and the clip shown to run on without a cut */
const has=(s,e)=>s.ev.includes(e),clockProof=s=>['E1','E2','E3','E5'].every(e=>has(s,e))&&!!s.fl.pair&&!!s.fl.seg;
const canNameCulprit=()=>false;   // E4 alone never names the son; nothing in this case does without a check of its own
const consent=seed=>hash(seed,'lc','s11','ok')<.72;   // whether 수빈 lets the three lines be seen: fixed when the case begins
function hash(...a){let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296}
const INTRO='해진시 버스터미널 매점에서 하루 매출이 든 빨간 봉투가 사라졌습니다. 매점 영상에는 막차 기사 배정우가 빨간 봉투를 들고 나가는 모습이 찍혔습니다. 배정우는 봉투를 가져간 건 맞지만 매출 봉투는 아니라고만 합니다.';
const OPEN={judge:'다른 검사가 배정우를 절도로 재판에 넘겼습니다. 오늘 내 법정에서 첫 심리가 열립니다.',pros:'경찰 기록이 내 책상에 올라왔습니다. 재판에 넘길지 내가 정합니다.',law:'이미 재판에 넘겨진 배정우가 모자를 쓴 채 사무실에 찾아왔습니다.'};
/* a card: {id, who, say, ask, o:[[label‖kind, what comes of it, {set flags}, [papers gained], needs?]]}. `team` is the prosecutor's board */
const CARDS={
 judge:[
  {id:'J1',who:'검사',say:'가져간 건 본인도 인정했습니다.',ask:'메모에 어떻게 적을까요?',o:[
   ['봉투를 든 것과 매출을 가져간 것을 따로 적는다‖check','메모에 두 줄을 따로 적었습니다. ‘봉투를 들고 나감’ 옆에는 표시를 하고, ‘그 봉투가 매출 봉투임’ 옆은 비워 뒀습니다.',{split:1}],
   ['매출 봉투를 가져갔다고 한 줄로 적는다‖bold','메모에 한 줄로 적었습니다. ‘피고인, 매출 봉투 가져간 사실 인정.’ 배정우가 고개를 들었다가 다시 숙였습니다.',{merge:1}]]},
  {id:'J2',who:'매점 손님',say:'23시 8분에 봤습니다. 기사님이 빨간 걸 들고 나갔어요.',ask:'증인에게 무엇을 물을까요?',o:[
   ['그 시각을 어디서 보셨습니까?‖ask','증인이 답했습니다. “매점 화면 구석에 뜬 숫자요. 제 시계는 안 봤어요.” 23시 8분은 매점 영상의 시계였습니다.',{src:1}],
   ['주인이 봉투를 봉한 건 그 전입니까, 뒤입니까?‖check','증인은 모른다고 했습니다. 주인 곽영배가 대신 답했습니다. “마감표 찍고 바로 봉했습니다. 23시 4분입니다.”',{seal:1}]]},
  {id:'J3',who:'검사',say:'더 볼 게 없으면 오늘 마치시죠.',ask:'오늘 심리를 마칠까요?',o:[
   ['양쪽에 영상 원본과 버스 기록을 맞춰 볼 기회를 준다‖rule','심리를 한 번 더 열기로 했습니다. 버스 회사의 출발 기록과 매점 영상 원본이 법정에 왔습니다. 오늘 저녁 약속에는 늦습니다.',{late:1,rec:1},['E2','E5']],
   ['지금까지 나온 자료로 마친다‖ease','심리를 마쳤습니다. 영상 원본은 아무도 신청하지 않아 법정에 오지 않았습니다.',{shut:1}]]},
  {id:'J4',who:'실무관',say:'판결문에 남길 문장을 정하실 차례입니다.',ask:'어떤 문장을 남길까요?',o:[
   ['배정우가 든 봉투가 매출 봉투라는 증명이 없다‖rule','',{end:'narrow'}],
   ['봉투는 가게 안 사람이 가져간 것으로 보인다‖bold','',{end:'wide'}],
   ['배정우가 매출 봉투를 가져갔다‖goal','',{end:'guilty'}]]}],
 pros:[
  {id:'P1',who:'담당 형사',say:'막차 끊기기 전에 끝내시죠. 영상에 다 찍혔습니다.',ask:'무엇부터 확인할까요?',o:[
   ['기사가 훔쳤다는 쪽에 확인할 것을 다 건다‖bold','확인할 것 두 가지를 모두 ‘기사가 훔쳤다’ 쪽에 걸었습니다. 형사가 서류를 덮으며 말했습니다. “금방 끝나겠네요.”',{one:1}],
   ['다른 봉투였을지도 모른다는 쪽에도 하나를 건다‖check','반대쪽에도 하나를 걸었습니다. 형사가 잠깐 생각하다 말했습니다. “그럼 버스 출발 기록부터 받아 오겠습니다.”',{two:1},['E2']]]},
  {id:'P2',who:'담당 형사',say:'매점 영상 원본은 오늘 밤에 지워집니다. 사람은 두 팀뿐입니다.',ask:'두 팀을 어디로 보낼까요?',team:[
   [['vid','영상 원본을 통째로 받아 온다',{rec:1},['E5']],['door','후문 수거표를 받아 온다',{lost:1},['E4']]],
   [['own','주인 곽영배를 다시 만난다',{twoenv:1}],['drv','기사 배정우를 다시 만난다',{drv:1}]]],
   t:{vid:'한 팀이 영상 원본을 통째로 받아 왔습니다.',door:'한 팀이 후문 수거표를 받아 왔습니다. 그사이 영상 원본은 지워졌습니다.',own:'주인이 말했습니다. “기사님 서류 봉투도 하나 맡아 뒀습니다. 그것도 빨간색이에요.”',drv:'배정우가 말했습니다. “봉투는 가져갔습니다. 뭐가 들었는지는 그 애한테 먼저 물어봐야 합니다.”'}},
  {id:'P3',who:'주인 곽영배',say:'아들은 그 시간에 자고 있었습니다.',ask:'무엇을 확인할까요?',o:[
   ['아들이 자는 걸 직접 보셨습니까?‖ask','주인이 한참 있다가 답했습니다. “방문이 닫혀 있었습니다. 들어가 보진 않았습니다.”',{fam:1}],
   ['버스 출발 기록과 영상을 맞춰 본다‖check','',{cmp:1},['E2']],
   ['기사의 가족에게 동의를 구하고 보관 메모를 본다‖care','',{note:1},null,'drv']]},
  {id:'P4',who:'담당 형사',say:'기사 건과 후문 건을 같이 올릴까요?',ask:'배정우를 어떻게 처리할까요?',o:[
   ['배정우를 재판에 넘긴다‖goal','',{end:'indict'}],
   ['배정우 건은 더 확인하기로 하고 후문 쪽을 계속 알아본다‖check','',{end:'hold'}],
   ['배정우는 혐의가 없다고 정리하고 사건을 닫는다‖ease','',{end:'drop'}],
   ['배정우와 곽건호를 함께 재판에 넘긴다‖bold','',{end:'both'},null,'E4']]}],
 law:[
  {id:'L1',who:'배정우',say:'딸 이름만 안 나오면 됩니다. 다른 건 다 괜찮습니다.',ask:'먼저 무엇을 할까요?',o:[
   ['무슨 일을 막고 싶으신 건지 묻는다‖ask','배정우가 모자를 벗었습니다. “그 애가 집을 나온 지 얼마 안 됐습니다. 이름도, 지금 사는 곳도 어디에 적히면 안 됩니다.” 이름과 주소는 어디에도 쓰지 않기로 적어 뒀습니다.',{scope:1}],
   ['그날 밤 어디 있었는지부터 정리한다‖goal','그날 밤 운행표를 받아 적었습니다. 딸 얘기는 더 묻지 않았습니다. 무엇을 숨겨야 하는지는 아직 모릅니다.',{fast:1}]]},
  {id:'L2',who:'배정우',say:'매점 사장님이 써 둔 메모가 하나 있습니다. 그 애가 맡긴 봉투 얘기입니다.',ask:'어떤 자료를 구할까요?',o:[
   ['따님에게 먼저 동의를 구하고 메모의 세 줄만 받는다‖care','',{ask6:1}],
   ['따님에게 연락하지 않고 버스 출발 기록을 받는다‖check','버스 회사에서 출발 기록을 받았습니다. 23시에 떠났습니다. 따님에게는 연락하지 않았습니다.',{nocall:1},['E2']]]},
  {id:'L3',who:'검사',say:'시계는 다 같은 시계 아닙니까?',ask:'법정에서 무엇을 요청할까요?',o:[
   ['영상 속 막차와 버스 출발 기록을 맞춰 보자고 한다‖check','',{cmp:1,rec:1},['E2','E5']],
   ['주인에게 그날 빨간 봉투가 몇 개였는지 묻는다‖ask','주인 곽영배가 답했습니다. “두 개였습니다. 하나는 매출이고, 하나는 기사님 서류를 맡아 둔 겁니다.” 검사가 주인을 돌아봤습니다.',{twoenv:1}]]},
  {id:'L4',who:'배정우',say:'내일부터 다시 운전할 수 있을까요?',ask:'마지막 변론을 어떻게 할까요?',o:[
   ['증거가 모자란다고 다툰다‖rule','',{end:'doubt'}],
   ['',' ',{end:'show'}],
   ['한 번 더 준비하고 버스 회사에 기록을 바로잡는 절차를 묻는다‖goal','',{end:'more',late:1}]]}]};
/* what one answer brings: the papers, the flags, the words. Returns {text, puzzle?} and changes s */
function apply(s,role,card,i,seed){const c=CARDS[role].find(x=>x.id===card);
 if(c.team){const [a,b]=i,x=c.team[0].find(v=>v[0]===a),y=c.team[1].find(v=>v[0]===b);if(!x||!y)return null;for(const v of [x,y]){Object.assign(s.fl,v[2]);for(const e of v[3]||[])if(!has(s,e))s.ev.push(e)}s.pick[card]=a+'+'+b;return {text:c.t[a]+' '+c.t[b]}}
 const o=c.o[i];if(!o||!open(s,role,card,i))return null;let text=o[1];Object.assign(s.fl,o[2]);s.pick[card]=i;
 const gain=L=>{for(const e of L||[])if(!has(s,e))s.ev.push(e)};
 if(card==='P3'&&i===1){gain(['E2']);if(has(s,'E5'))return {text:'형사가 버스 회사에서 받아 온 출발 기록을 영상 원본 옆에 놓았습니다.',puzzle:1};return {text:'버스 출발 기록은 23시입니다. 맞춰 볼 영상 원본이 없습니다. 한 토막에는 막차가 나오지 않습니다.'}}
 if(card==='P3'&&i===2){if(consent(seed)){gain(['E6']);return {text:'배정우의 딸이 세 줄만 보는 데 동의했습니다. 날짜와 찾아갈 사람, 봉투 생김새를 확인했습니다. 주소와 사정은 묻지 않았습니다.'}}s.fl.refused=1;return {text:'배정우의 딸은 동의하지 않았습니다. 메모는 보지 않았습니다. 거절한 이유도 묻지 않았습니다.'}}
 if(card==='L2'&&i===0){if(consent(seed)){gain(['E6']);return {text:(s.fl.scope?'':'무엇을 가려야 하는지 모른 채 연락했습니다. ')+'따님이 세 줄만 내는 데 동의했습니다. 날짜와 찾아갈 사람, 봉투 생김새입니다.'}}s.fl.refused=1;return {text:'따님은 동의하지 않았습니다. 메모는 받지 않았습니다. 다른 길로 가기로 했습니다.'}}
 if(card==='L3'&&i===0){const had=has(s,'E2');gain(['E2','E5']);if(!had)s.fl.late=1;return {text:had?'미리 받아 둔 출발 기록 옆에 영상 원본이 놓였습니다.':'재판장이 신청을 받아들였습니다. 출발 기록과 영상 원본을 받느라 준비에 하루를 더 썼습니다.',puzzle:1}}
 gain(o[3]);if(card==='J3'&&i===0)return {text,puzzle:1};return {text}}
/* may this answer be given now? */
function open(s,role,card,i){const c=CARDS[role].find(x=>x.id===card),o=c.o?.[i];if(!o)return !!c.team;if(card==='L4'&&i===1)return showLabel(s)!==null;const need=o[4];return !need||(need[0]==='E'?has(s,need):!!s.fl[need])}
const why={drv:'기사를 다시 만나지 않아서 가족에게 물어볼 길이 없어요.',E4:'후문 수거표가 없어서 곽건호를 적을 근거가 없어요.'};
/* the lawyer's second last word depends on what was asked at the door */
const showLabel=s=>s.fl.scope?(has(s,'E6')?'따님이 허락한 세 줄만 낸다‖care':null):'따님이 맡긴 서류였다고 법정에서 밝힌다‖frank';
/* how it ends. k: clear 검증 성공 · part 부분 성공 · wide 맞지만 과한 말 · wrong 오판 · leak 이겼지만 밝히지 말 것을 밝힘 */
function ending(s,role){const p=clockProof(s),e=s.fl.end,alt=!!s.fl.twoenv||!!s.fl.pair;   /* the defence need not prove: a second envelope or eleven minutes found is doubt enough */let k,free=true,job=false,leak=false;
 if(role==='judge'){k=e==='guilty'?'wrong':e==='wide'?'wide':p?'clear':'part';free=e!=='guilty'}
 else if(role==='pros'){k=e==='indict'?'wrong':e==='both'?'wide':p?'clear':'part';free=e!=='indict'&&e!=='both'}
 else{leak=e==='show'&&!s.fl.scope;const win=p||e==='show'||alt;k=leak?'leak':!win?'wrong':p?'clear':'part';free=win;job=e==='more'&&win}
 return {k,free,job,leak,proof:p,rec:!!s.fl.rec&&!s.fl.lost,son:role==='pros'&&e==='hold'}}
/* ---- the words of the end: who they are now → what can be known → what I missed */
const END={
 now:{clear:'배정우는 혐의를 벗었습니다. 그사이 노선 배정이 바뀌어 다음 달부터 새벽 첫차를 몹니다.',part:'배정우에게 죄를 물을 증거는 모자랐습니다. 매출 봉투를 누가 가져갔는지는 아직 모릅니다. 매점 주인은 다음 달에 가게를 접을지 고민합니다.',
  wide:{judge:'배정우는 무죄를 받았습니다. 판결문의 한 줄 때문에 터미널 사람들은 곽씨 집안을 다르게 봅니다. 곽건호는 이튿날 정산 메모를 들고 찾아왔지만 받아 줄 곳이 없었습니다.',pros:'배정우와 곽건호가 함께 재판에 넘겨졌습니다. 재판장은 수거표의 서명만으로는 곽건호를 벌할 수 없다고 했습니다. 배정우의 재판도 길어졌습니다.'},
  wrong:{judge:'배정우는 유죄를 받고 운전대를 놓았습니다. 항소했습니다.',pros:'배정우는 재판에 넘겨졌고 다른 재판부에서 유죄를 받았습니다. 운전대를 놓았습니다.',law:'배정우는 유죄를 받고 운전대를 놓았습니다. 항소할지 묻는 전화에 한참 말이 없었습니다.'},
  leak:'배정우는 무죄를 받았습니다. 딸 수빈은 그날 뒤로 전화를 받지 않습니다. 법정에서 나온 이야기가 터미널에 돌았습니다.'},
 known:p=>p?'매점 영상의 시계는 11분 빨랐습니다. 배정우는 22시 57분에 나갔고, 주인이 매출 봉투를 봉한 것은 23시 4분입니다. 7분 먼저 나간 사람이 그 봉투를 들 수는 없습니다.':'지금 확인된 것은 여기까지입니다. 배정우가 봉투 하나를 들고 나갔고, 주인은 23시 4분에 매출 봉투를 봉했습니다. 영상의 23시 8분이 맞는 시각인지는 확인되지 않았습니다.',
 missed:(s,x)=>{const L=[];if(!x.proof){if(has(s,'E2')&&has(s,'E5')&&!s.fl.pair)L.push('영상과 버스 기록에 같은 막차가 나왔지만 두 줄을 맞춰 보지 않았습니다.');else if(s.fl.pair&&!s.fl.seg)L.push('11분 차이는 찾았지만, 한 토막과 원본이 이어진 화면인지 확인하지 않아 반박을 받았습니다.');else if(has(s,'E5')&&!has(s,'E2'))L.push('영상 원본은 받았지만 맞춰 볼 버스 출발 기록을 받지 않았습니다.');else if(!has(s,'E5'))L.push(s.fl.lost?'영상 원본은 그날 밤 지워졌습니다. 다시 볼 수 없습니다.':'영상 원본을 보지 않았습니다. 한 토막에는 막차가 나오지 않습니다.')}
  if(x.proof&&!x.free&&x.k==='wrong')L.push('시계가 11분 빨랐다는 것을 확인하고도 결론에는 쓰지 않았습니다.');
  if(x.k==='wide')L.push('수거표의 서명은 그 시각에 후문에 왔다는 것만 말합니다. 곽건호가 가져갔다고 쓰려면 따로 확인이 필요했습니다.');if(x.leak)L.push('무엇을 가려야 하는지 묻지 않고 시작했습니다. 배정우가 지키려던 것은 무죄보다 딸의 이름이었습니다.');if(s.fl.merge&&x.k!=='clear')L.push('‘봉투를 들었다’와 ‘매출을 가져갔다’를 한 줄로 적었습니다.');return L}};
/* what is given for it */
const FX={clear:{insight:4,law:3,fame:2,stress:-4},part:{insight:2,law:1},wide:{fame:2,heart:-2,stress:4},wrong:{stress:9,fame:-1},leak:{fame:2,heart:-4,stress:5}};
/* ---- afterwards. [key, months after, may it come?(case state), scene] ; an answer: [label‖kind, what comes of it, fx, flags] */
const AFTER={
 hat:{at:14,if:x=>(x.out.k==='clear'||x.out.k==='part')&&!x.out.leak,who:['배정우','첫차 기사','m3-14'],title:'모자 안쪽의 빨간 실',
  t:'터미널에서 배정우가 먼저 알아보고 모자를 벗어 보입니다. 안쪽에 빨간 실로 전화번호가 수놓아져 있습니다. 그날 법정에서도 본 숫자입니다.‖배정우에게 무엇을 물을까요?',o:[
   ['이 번호는 누구 번호입니까?‖ask','배정우가 웃었습니다. “차고지 번호입니다. 어머니가 못 외우셔서 수를 놓아 주셨어요.” 사건 내내 단서인 줄 알았던 숫자였습니다. 배정우가 그날 막차표 한 장을 내밀었습니다.',{heart:3,stress:-4},{tk:1}],
   ['첫차는 탈 만합니까?‖care','“새벽엔 손님이 다 자요. 저만 깨어 있으면 됩니다.” 배정우가 그날 막차표 한 장을 꺼내 줬습니다. “이건 가지세요. 저는 이제 첫차라서요.”',{heart:4,stress:-3},{tk:1}],
   ['인사만 하고 지나간다‖hide','고개만 숙이고 지나갔습니다. 배정우는 모자를 다시 쓰고 버스에 올랐습니다.',{stress:-1},{}]]},
 sorry:{at:10,if:x=>x.out.leak,who:['배정우','막차 기사','m3-14'],title:'받지 않는 전화',
  t:'배정우가 찾아왔습니다. 딸 수빈이 법정 기록에서 자기 이야기를 지워 달라고 했답니다. 이미 들은 사람들의 기억은 지울 수 없습니다.‖무엇을 할까요?',o:[
   ['기록을 볼 수 있는 사람을 줄여 달라고 신청한다‖rule','신청이 받아들여져 기록을 볼 수 있는 사람이 줄었습니다. 수빈에게서는 답이 없습니다. 배정우가 말했습니다. “그 애가 알게는 해 두겠습니다.”',{law:2,stress:-2},{narrow:1}],
   ['사과 편지를 써서 배정우에게 맡긴다‖frank','편지를 써서 배정우에게 맡겼습니다. 석 달 뒤 배정우가 편지를 돌려줬습니다. 수빈은 받지 않겠다고 했답니다. 봉투는 뜯기지 않았습니다.',{heart:2,stress:3},{letter:1}],
   ['할 수 있는 일이 없다고 말한다‖hide','배정우는 한참 앉아 있다가 모자를 쓰고 나갔습니다.',{stress:4,heart:-2},{}]]},
 fall:{at:12,if:x=>x.out.k==='wrong',who:['버스 회사 배차 담당','해진여객','m2-22'],title:'운전대를 놓은 사람',
  t:'배정우가 회사를 그만뒀다는 소식을 들었습니다. 그날 사건의 영상 원본을 한 번도 보지 않았다는 생각이 듭니다.‖무엇을 할까요?',o:[
   ['남아 있는 기록이 있는지 찾아본다‖check',x=>x.out.rec?'서고에 영상 원본이 남아 있었습니다. 막차가 떠나는 장면의 화면 시계는 23시 11분, 버스 기록은 23시였습니다. 내가 아닌 사람이 다시 보도록 재검토를 신청했습니다.':'영상 원본은 그날 밤 지워졌습니다. 남은 것은 한 토막뿐입니다. 다시 볼 길이 없습니다.',{insight:2},x=>x.out.rec?{redo:1}:{gone:1}],
   ['내가 놓친 것이 있었다고 윗사람에게 먼저 말한다‖frank','윗사람은 한참 듣고 말했습니다. “기록이 있어야 다시 볼 수 있습니다.” 내 이름 옆에 그날 날짜가 적혔습니다.',{heart:3,fame:-1,stress:3},{own:1}],
   ['끝난 사건이라고 넘긴다‖hide','달력을 넘겼습니다. 터미널 앞을 지날 때는 다른 길로 갑니다.',{stress:5},{}]]},
 redo:{at:40,if:x=>!!x.fu.redo,who:['배정우','전 막차 기사','m3-14'],title:'다시 열린 막차 사건',
  t:'재검토 결과가 나왔습니다. 매점 영상의 시계가 11분 빨랐다는 것이 확인돼 배정우의 유죄가 취소됐습니다. 배정우는 지금 다른 도시에서 화물차를 몹니다.‖무엇을 할까요?',o:[
   ['찾아가서 내가 놓친 것을 말한다‖frank','배정우는 끝까지 듣고 말했습니다. “그때 시계 얘기를 저도 못 했습니다. 그 애 얘기가 나올까 봐요.” 헤어질 때 그날 막차표를 내밀었습니다.',{heart:4,stress:-5},{tk:1,met:1}],
   ['버스 회사에 취소된 판결을 보내 기록을 고치게 한다‖rule','버스 회사가 인사 기록을 고쳤습니다. 다시 오라는 연락에 배정우는 생각해 보겠다고 했답니다.',{law:2,stress:-3},{fixjob:1}],
   ['소식만 듣고 연락하지 않는다‖hide','신문의 짧은 기사를 오려 서랍에 넣었습니다.',{stress:-1},{}]]},
 sum:{at:132,if:x=>x.out.rec,who:['기록 담당','자동 요약 검토','f2-10'],title:'요약에 빠진 11분',
  t:'옛 사건 기록을 기계가 요약하기 시작했습니다. 막차 사건 요약에는 ‘23시 8분, 기사가 봉투를 들고 나감’ 한 줄뿐입니다. 시계가 11분 빨랐다는 대목은 빠졌습니다.‖요약을 어떻게 할까요?',o:[
   ['요약을 고쳐 달라고 요구한다‖rule','요약에 한 줄이 더 붙었습니다. ‘매점 영상의 시계는 11분 빨랐음.’ 고친 사람 칸에 내 이름이 적혔습니다.',{law:3,fame:1},{fix:1,rev:1}],
   ['이름을 가리고 기록 검토 교육에 쓰자고 한다‖goal',(x,c)=>c.adopt?'이듬해 기록 검토 교육에 ‘11분 사건’이 들어갔습니다. 사람 이름은 모두 가렸습니다. 양식 맨 위에 ‘다른 시계에 찍힌 같은 순간을 먼저 찾는다’는 줄이 생겼습니다.':'교육 자료로 올렸지만 채택되지 않았습니다. 자료는 서고에 남았습니다.',{insight:3,fame:2},(x,c)=>c.adopt?{edu:1,rev:1,adopt:1}:{edu:1,rev:1}],
   ['이 기록은 열어 두지 말자고 한다‖hide','기록은 서고로 들어갔습니다. 요약의 23시 8분은 그대로 남았습니다.',{stress:-1},{shut:1}]]},
 robot:{at:360,if:x=>!!x.fu.adopt,who:['후배','기록 검토 담당','f1-16'],title:'로봇의 시계',
  t:'‘다른 시계에 찍힌 같은 순간을 먼저 찾는다’는 검토 방식은 이제 여러 기관이 씁니다. 돌봄 로봇 사건에서 그 방식이 잘못 쓰였습니다. 로봇 두 대의 시계가 서로 달랐는데 한 대의 차이를 다른 한 대에도 그대로 적용했습니다.‖무슨 의견을 남길까요?',o:[
   ['기계마다 따로 맞춰 보라는 예외를 덧붙인다‖check','양식에 한 줄이 늘었습니다. ‘기계가 다르면 차이도 따로 잰다.’ 후배가 그 줄 옆에 자기 이름을 적었습니다.',{law:3,insight:2},{exc:1}],
   ['확인이 끝날 때까지 이 방식을 쓰지 말라고 한다‖rule','방식은 석 달 동안 멈췄습니다. 그동안 밀린 사건의 당사자들이 기다렸습니다. 넉 달째에 고친 양식이 나왔습니다.',{law:2,fame:-1},{stop:1}],
   ['이제 내 손을 떠난 일이라고 한다‖ease','의견 칸을 비워 뒀습니다. 양식은 후배들이 고쳤습니다. 고친 사람 칸에 내 이름은 없습니다.',{stress:-2},{}]]},
 other:{at:360,if:x=>!!x.fu.rev&&!x.fu.adopt,who:['후배','기록 검토 담당','f1-16'],title:'다른 사람의 양식',
  t:'기계의 시계가 틀린 사건이 늘자 기록 검토 양식이 새로 나왔습니다. 다른 기관 사람이 만든 양식입니다. 막차 사건 때 내가 한 방식과 닮았지만 내 기록을 본 사람은 없습니다.‖새 양식을 보고 어떻게 할까요?',o:[
   ['막차 사건 기록을 참고하라고 보내 준다‖care','기록을 보냈습니다. 답장이 왔습니다. “11분 사건, 사례로 넣겠습니다.” 양식의 이름은 그대로입니다.',{heart:2,fame:1},{sent:1}],
   ['새 양식으로 사건 하나를 직접 해 본다‖check','한 건을 새 양식으로 해 봤습니다. 내 방식보다 한 단계가 많고 빠뜨릴 일은 적었습니다.',{insight:3},{}],
   ['그냥 쓴다‖ease','새 양식을 받아 서랍에 넣었습니다.',{},{}]]}};
/* what stays for the last day: one thing that really exists */
const keepsake=x=>x.fu.exc||x.fu.adopt?['고친 검토 양식','막차 사건에서 시작한 검토 양식에 후배가 한 줄을 더 적어 놓았습니다.']:x.fu.tk?['2016년의 막차표','배정우가 준 막차표가 서랍에 있습니다. 23시 정각에 떠난 차입니다.']:x.fu.letter?['뜯기지 않은 편지','수빈에게 쓴 사과 편지가 봉투째 남아 있습니다.']:null;
const FACE='m3-14';
const api={id:'s11',FACE,title:'막차에 남은 11분',year:[2016,2021],place:'해진시',TRUTH,EV,LINES,PAIRS,hm,pairOk,offset,clockProof,canNameCulprit,consent,INTRO,OPEN,CARDS,apply,open,why,showLabel,ending,END,FX,AFTER,keepsake,hash,start:['E1','E3']};
if(NODE)module.exports=api;(root.VerdictLongData??={}).s11=api;
})(typeof window!=='undefined'?window:globalThis);
