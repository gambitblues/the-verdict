/* v16.9 where somebody comes from, and what it is worth (planner, 2026-12-29: "대학교는 절대 못바꾸니까 … 추후 게임에 영향이 되었으면해", "학교말고 인생살면서도 그런 등급의 차이는 있어야지?").
 * Six names people read off a life before they know the person: the school, the family, the first place of work, the region, the neighbourhood, the family married into.
 * Each gives something and costs something; the school is loud when one is young and grows quiet as the record grows, except at the top, where those who recommend are the old seniors.
 *  pull     what the names are worth in the next appointment, with a reason each (destiny.js puts them beside the others, so the number shown is the number thrown)
 *  door     the same at the door of a new job · seat the first posting
 *  ELDER    three seniors of the school, whose own lives go on for forty years · SC what happens with them and with the names
 *  SC {id, d kind of name, e 0·1·2 the senior it is about, w who can meet it, n title, t 'what happens‖question', o [[label‖kind, answer, effects, {tie, owe, pay × a month's pay, seed, as, m mark, loan}]]}
 *     owe below nothing: I owe them. It comes back.
 * Saved in S.turn.ts. Pure rules first; tests/ties.test.cjs lives every school hundreds of times. */
(function(root){'use strict';
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));   // our house has its own words (birth.js)
const NODE=typeof module!=='undefined'&&module.exports,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash,RN=NODE?require('./real_names.js'):root.VerdictReal,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
/* the region a school stands in, by its number (real_names.js UNI) */
const PLACE={'서울':'seoul','인천':'gyeonggi','수원':'gyeonggi','부산':'gyeongnam','대구':'gyeongbuk','경산':'gyeongbuk','광주':'jeonnam','전주':'jeonbuk','익산':'jeonbuk','대전':'chungnam','청주':'chungbuk','춘천':'gangwon','제주':'jeju'};
const areaOf=f=>{const i=RN.schoolOf(f);return i<0?null:PLACE[RN.UNI[i][1].split(' ')[0]]||null},tierOf=f=>f?.uni===undefined?null:cap(f.uni,0,3);
const local=(f,court)=>{const u=tierOf(f);return u!==null&&u<=1&&!!court&&areaOf(f)===court};
const firmTier=i=>i==null?null:i===0?3:i<=3?2:i<=6?1:0;
/* loud at first: whole on the first day, a third of it after twenty years */
const fade=y=>cap(1-(y||0)/30,.33,1);
/* x: what destiny.js knows of a life + {court, fam 0·1·2, inlaw 0·1·2, home 0~3 the neighbourhood, first {k,firm,court}, ties {push, rise, fall, far}} */
function pull(x,rung,k){const f=x.f||{},u=tierOf(f),o=[],add=(l,v)=>{if(Math.round(v))o.push([l,v])},y=x.y0?x.year-x.y0:rung*8,z=fade(y),acc=x.n>=20?x.right/x.n:null,b=x.ties||{},won=acc!==null&&acc>=.66&&x.st.fame>=48&&x.n>=40;
 if(u!==null){
  if(!k){if(rung<=2)add(u>=2?'같은 학교 선배들':'서울에 같은 학교 선배가 드묾',[-6,-3,4,8][u]*z*1.2);else if(rung>=4)add(u>=2?'추천하는 자리에 앉은 학교 선배들':'추천하는 자리에 학교 선배가 없음',[-36,-27,-2,24][u]);else add(u>=2?'같은 학교 선배들':'같은 학교 선배가 드묾',[-6,-3,6,14][u]);
   if(rung<=3&&local(f,x.court))add('이 지역에 많은 학교 선배들',rung===3?17:9);
   if(u<=1&&won&&rung>=2)add('학교 이름 없이 실력으로 알려짐',rung>=4?[12,7][u]:[5,3][u]);if(u===3&&acc!==null&&acc<.5)add('학교 이름에 못 미친다는 말',-12)}
  else if(k==='law')add(u>=2?'로펌에 있는 학교 선배들':'로펌에 학교 선배가 드묾',[-9,-4,6,9][u]*z*1.2);
  else if(k==='pros')add(u>=2?'같은 학교 선배들':'같은 학교 선배가 드묾',[-4,-2,6,6][u]);
  else if(k==='solo'){add(u>=2?'간판에 적힌 학교 이름':'간판에 적을 학교 이름이 약함',[-5,-2,3,8][u]*z);if(local(f,x.court))add('이 지역에 많은 동문',8)}
  else if(k==='corp')add(u>=2?'회사에 있는 학교 선배들':'회사에 학교 선배가 드묾',[-5,-2,4,6][u]*z);
  else if(k==='cons'||k==='prof')add(u>=2?'추천하는 자리에 앉은 학교 선배들':'추천하는 자리에 학교 선배가 없음',[-9,-5,2,8][u]);
  else if(k==='pol')add(u===3?'좋은 학교만 나왔다는 말':u<=1?'지역 동문들이 도움':'여러 곳에 있는 동문',[7,4,3,-3][u])}
 if(x.fam===0&&k==='pol')add('어렵게 자란 이야기',6);if(x.fam===2){if(k==='pol')add('부모님이 대 준 선거 비용',5);if(!k&&rung>=4)add('집안 재산을 묻는 사람들',-6)}
 if(x.inlaw===2){if(['law','solo','corp'].includes(k))add('배우자 집안의 소개',5);if(!k&&rung>=4)add('배우자 집안의 회사',-6)}
 if(x.home>=3){if(k==='solo')add('좋은 동네 주소',4);if(k==='pol')add('비싼 동네에 산다는 말',-5)}
 const s=x.first;if(s){if(!k&&s.k==='judge'){if(rung===2&&s.court==='seoul')add('서울 법원에서 시작함',6);if(rung===3&&s.court&&s.court!=='seoul')add('지역 법원에서 시작함',7)}if(s.k==='law'){const t=firmTier(s.firm);if(k==='law'||k==='corp')add(t>=2?'첫 로펌의 이름':'첫 로펌이 작음',[-3,0,4,8][t??1]);if(k==='pub'&&t===3)add('큰 회사 편이었다는 말',-5)}}
 if(b.push)add('선배가 밀어 줌',Math.min(14,b.push*7));if(b.far&&!k&&rung===1)add('먼 곳 근무를 자원함',9);if(b.rise&&!k&&rung>=3)add(u>=2?'숨은 실력자라는 평':'모교의 자랑',Math.min(6,b.rise*3));if(b.fall)add('동문들이 등을 돌림',-b.fall*7);
 return o}
/* the last door in the court opens only so wide, however good the record: those who recommend know whom they know. A record nobody can pass over widens it */
const TOP=[3,4,7,12],topOf=(x,rung,k,top)=>{const u=tierOf(x.f);if(k||rung!==4||u===null)return top;return TOP[u]+(u<=1&&x.n>=40&&x.right/x.n>=.7&&x.st.fame>=55?2:0)};
/* a new job: the school is asked about on the first page of the form */
const DOOR={law:[-10,-4,4,12],pros:[-3,-1,3,5],corp:[-5,-1,4,7],prof:[-7,-3,2,9],cons:[-4,-2,1,3],judge:[-4,-1,2,5]};
const door=(x,k)=>{const u=tierOf(x.f),t=x.first?.k==='law'?firmTier(x.first.firm):null;return (u===null||!DOOR[k]?0:DOOR[k][u]*fade(x.yrs))+(t===3&&(k==='law'||k==='corp')?7:0)};
/* where the first robe is worn: [what, chance, region] */
const seat=f=>{const u=tierOf(f)??2,home=u<=1?areaOf(f)||'gyeonggi':'gyeonggi';return [['seoul',Math.round(cap(38+[-18,-8,4,18][u]+((f?.gpa||3.3)-3.3)*24,6,88))],[home,u<=1?100:80],['any',100]]};
/* ---- three seniors */
const SUR='강구권남노도류문민박배백서손송신안양오우유윤임장전정조주차천최하한허홍'.split(''),MAN=['도헌','상욱','태진','경우','인석','재만','규환','동건','석현','병준','광수','일훈'],WOMAN=['혜림','선주','은경','미란','정화','수연','지현','영은','소정','경아','윤희','난영'];
const FACES={m:[['m1-3','m2-1','m3-10','m3-16'],['m1-6','m2-9','m3-12','m3-9'],['m1-11','l-m2','m3-17','l-m4']],f:[['f1-1','f2-1','f2-6','f3-6'],['f1-0','f1-7','f2-0','f3-14'],['f1-3','f2-7','f3-9','f3-16']]};
const POST=[[['지역 법원 판사','지역 법원 부장판사','지역 법원 수석부장판사','지역 법원장'],['서울 법원 판사','지방법원 부장판사','고등법원 부장판사','법원장'],['서울 법원 판사','대법원 재판연구관','고등법원 부장판사','대법관']],
 [['시청 앞 사무실 변호사','지역에서 이름난 변호사','지역 변호사회 회장','지역 로펌 대표'],['로펌 변호사','로펌 파트너','로펌 대표','변호사협회 임원'],['대형 로펌 변호사','대형 로펌 파트너','대형 로펌 대표','대형 로펌 고문']],
 [['시청 직원','시의원','시장','국회의원'],['검사','부장검사','검사장','국회의원'],['검사','부장검사','국회의원','전직 장관']]];
const stage=r=>r<96?0:r<204?1:r<324?2:3;
function elders(seed,f){const u=tierOf(f);if(u===null)return [];const g=u===3?2:u>=1?1:0,sch=RN.schoolOf(f),only=RN.UNI[sch]?.[6],used=[];return [0,1,2].map(i=>{const w=!!only||hash(seed,'tsg',i,sch)<.42,L=w?WOMAN:MAN;let n,j=0;do n=SUR[Math.floor(hash(seed,'tss',i,sch,j)*SUR.length)]+L[Math.floor(hash(seed,'tsn',i,sch,j++)*L.length)];while(used.some(z=>z.slice(1)===n.slice(1)||z[0]===n[0]));used.push(n);return {i,n,w,g,up:[7,4,2][i],face:s=>FACES[w?'f':'m'][i][s],post:s=>POST[i][g][s]}})}
/* ---- what happens */
const SC=[
/* the senior on the bench */
{id:'a_draft',d:'elder',e:0,w:{r:[2,70],j:1},n:'첫 판결문',t:'밤 열 시에 {E|이} 전화했습니다. “첫 판결문 쓰느라 끙끙대고 있지? 나도 그랬어. 이리 보내 봐.” 화면에는 네 번째로 고친 첫 문장이 떠 있습니다.‖뭐라고 답할까요?',o:[
 ['부끄럽지만 좀 봐 주세요‖ask','새벽 한 시에 빨간 글씨가 가득한 파일이 돌아왔습니다. 맨 밑에 “잘 썼다. 문장이 길 뿐이야”라고 적혀 있었습니다.',{law:7,stress:-4},{tie:14,owe:-1}],
 ['이번 건 혼자 써 볼게요‖goal','새벽 네 시에 다 썼습니다. 이튿날 선배가 읽고 두 군데만 물었습니다. 둘 다 대답할 수 있었습니다.',{law:5,insight:3,stress:6},{tie:4}],
 ['그럼 밥이나 사 주세요‖ease','선배가 웃었습니다. 주말에 설렁탕을 먹으며 판결문 얘기는 한마디도 안 했습니다.',{heart:4,stress:-8},{tie:9}]]},
{id:'a_word',d:'elder',e:0,w:{r:[48,250],j:1,tie:36},n:'선배가 해 줄 수 있는 말',t:'인사철을 앞두고 {P}가 된 {E|이} 차를 한 잔 사 줍니다. “이번에 좋은 자리가 하나 비어. 내가 네 이름을 한 번 말해 줄까?” 그 말 한마디로 정말 달라질 수 있습니다.‖선배에게 뭐라고 할까요?',o:[
 ['부탁드릴게요, 선배님‖gain','선배가 수첩에 내 이름을 적었습니다. 며칠 뒤 “말해 뒀다”는 문자가 왔습니다. 고맙다고 답장하는 데 오래 걸렸습니다.',{fame:4,stress:3},{tie:8,owe:-2,m:'push'}],
 ['제 기록만 보게 해 주세요‖rule','선배가 찻잔을 내려놓고 한참 웃었습니다. “그래, 너는 그럴 줄 알았다.” 수첩은 다시 주머니로 들어갔습니다.',{heart:4,law:3},{tie:3}],
 ['저보다 옆방 후배를 말해 주세요‖care','후배는 이듬해 그 자리에 갔습니다. 누가 말해 줬는지는 모릅니다. 선배와 나만 압니다.',{heart:8},{tie:7}]]},
{id:'a_back',d:'elder',e:0,w:{r:[90,420],j:1,owe:-1},n:'돌아온 부탁',t:'{E|이} 오랜만에 전화했습니다. 안부를 묻다가 목소리를 낮춥니다. “네가 맡은 그 건물 사건 말이야. 언제쯤 끝나? 아는 분이 걱정이 많아서.” 예전에 선배에게 신세를 진 일이 떠오릅니다.‖재판 얘기를 해 줄까요?',o:[
 ['날짜만 슬쩍 알려 준다‖hide','“다음 달 둘째 주요.” 선배가 고맙다고 했습니다. 전화를 끊고 보니 통화 시간이 1분 40초였습니다.',{stress:9},{tie:8,owe:2,seed:'call',as:'ts:date'}],
 ['사건 얘기는 못 한다고 말한다‖rule','전화기 너머가 조용해졌습니다. “그래. 내가 괜한 걸 물었다.” 그해 연하장은 오지 않았습니다.',{heart:4,insight:3,stress:5},{tie:-16,owe:1}],
 ['그 얘기 말고 밥을 사겠다고 한다‖ease','선배가 잠깐 있다가 웃었습니다. “그래, 밥이나 먹자.” 제일 비싼 한정식집으로 불려 나갔습니다.',{heart:3,stress:-2},{tie:3,owe:1,pay:-.15}]]},
{id:'a_name',d:'elder',e:0,w:{r:[230,460]},n:'신문에 난 선배',t:'{P|인} {E|이} 신문 1면에 났습니다. 십 년 전에 판결 하나를 미뤄 준 일 때문입니다. 후배들이 탄원서를 돌립니다. 마흔한 명이 이름을 적었고 내 자리가 비어 있습니다.‖탄원서를 어떻게 할까요?',o:[
 ['이름을 적는다‖care','다음 날 마흔두 명의 이름이 신문에 실렸습니다. 선배는 아무 말도 안 했습니다. 나중에 귤 한 상자가 왔습니다.',{heart:5,fame:-6},{tie:18,owe:2}],
 ['잘못은 잘못이라며 돌려준다‖rule','탄원서를 들고 온 후배가 복도에서 한참 서 있었습니다. 선배는 그해 가을에 스스로 물러났습니다.',{law:4,stress:8},{tie:-22}],
 ['서명 대신 직접 만나러 간다‖frank','선배 집 거실에는 서류 상자가 천장까지 쌓여 있었습니다. “내가 그때 왜 그랬을까.” 둘이 저녁까지 그 얘기를 했습니다.',{insight:6,heart:3},{tie:12}]]},
/* the senior at the firm */
{id:'b_card',d:'elder',e:1,w:{r:[8,110]},n:'선배의 명함',t:'{E|이} 새 명함을 줍니다. {P}라고 적혀 있습니다. “힘들면 언제든 전화해. 우리 학교 후배는 내가 챙긴다.” 옆자리에서 다른 후배 둘이 이미 고개를 숙이고 있습니다.‖명함을 받고 뭐라고 할까요?',o:[
 ['그 동네는 요즘 어때요?‖ask','선배가 두 시간 동안 의뢰인 얘기를 했습니다. 이름은 하나도 안 말했습니다. 그것도 배울 만했습니다.',{insight:6},{tie:8}],
 ['저도 챙겨 드릴게요‖bold','선배가 웃다가 잔을 내려놨습니다. “그 말 기억해 둔다.” 정말로 기억했습니다.',{fame:4},{tie:12}],
 ['다른 후배들 잔부터 채운다‖care','돌아가는 길에 후배 한 명이 따라와 자기 번호를 적어 줬습니다. 선배보다 그 후배와 더 오래 연락했습니다.',{heart:7,stress:-3},{tie:4}]]},
{id:'b_bench',d:'elder',e:1,w:{r:[36,430],j:1},n:'법정에 선 선배',t:'새로 받은 사건 기록의 첫 장을 넘깁니다. 피고 쪽 변호사 칸에 {E}의 이름이 있습니다. 학교 때 내 밥값을 내 주던 사람입니다. 원고는 혼자 나왔습니다. 첫 재판은 금요일입니다.‖이 사건을 어떻게 할까요?',o:[
 ['다른 판사에게 넘긴다‖rule','사유 칸에 ‘대학 선배’라고 네 글자를 적었습니다. 선배가 전화로 말했습니다. “서운한데, 잘했다.” 앞말이 더 크게 들렸습니다.',{law:4,fame:4,stress:-3},{tie:-6}],
 ['법정에서 양쪽에 밝히고 맡는다‖frank','원고가 한참 생각하다가 괜찮다고 했습니다. 재판 내내 선배 말을 두 번씩 의심했습니다. 선배는 그 사건에서 졌습니다.',{heart:5,insight:5,stress:7},{tie:-3}],
 ['아무 말 없이 그냥 맡는다‖hide','선배는 법정에서 나를 처음 보는 사람처럼 대했습니다. 나도 그랬습니다. 원고만 우리 둘을 번갈아 봤습니다.',{stress:9},{tie:10,owe:1,seed:'favor',as:'ts:bench'}]]},
{id:'b_loan',d:'elder',e:1,w:{r:[20,400],poor:1},n:'선배가 내민 봉투',t:'어디서 들었는지 {E|이} 찾아왔습니다. “돈 때문에 잠 못 잔다며.” 커피숍 탁자 위로 두꺼운 봉투를 밉니다. 다섯 달 치 월급쯤 돼 보입니다.‖봉투를 어떻게 할까요?',o:[
 ['차용증을 쓰고 빌린다‖rule','냅킨에 쓰려는 걸 선배가 말리고 종이를 사 왔습니다. 이자 없이 2년. 두 사람 이름을 나란히 적었습니다.',{stress:-14},{tie:6,owe:-1,loan:5}],
 ['고맙다며 그냥 받는다‖gain','선배가 어깨를 두드리고 갔습니다. 언제 갚으라는 말은 없었습니다. 그 말이 없는 게 자꾸 걸렸습니다.',{stress:-8},{tie:4,owe:-3,pay:5}],
 ['마음만 받고 돌려준다‖goal','선배가 봉투를 도로 넣고 밥을 사 줬습니다. 그날부터 넉 달 동안 점심을 도시락으로 먹었습니다.',{heart:3,body:2,stress:7},{tie:7}]]},
{id:'b_due',d:'elder',e:1,w:{r:[80,440],owe:-1,after:'b_loan'},n:'이번에는 선배 차례',t:'{E|이} 새벽에 전화했습니다. 사무실 월세가 넉 달 밀렸답니다. 후배들 스무 명에게 전화했고 받은 사람은 나뿐이랍니다.‖선배에게 뭐라고 할까요?',o:[
 ['그때 받은 것보다 많이 보낸다‖care','입금 문자를 보낸 지 10초 만에 전화가 왔습니다. 선배는 말을 못 하고 있었습니다. 나도 그냥 듣고 있었습니다.',{heart:9,stress:3},{tie:20,owe:3,pay:-6}],
 ['그때 받은 만큼 돌려준다‖rule','정확히 그 금액을 보냈습니다. 선배가 “계산이 정확하네”라고 답장했습니다. 웃는 얼굴이 하나 붙어 있었습니다.',{law:2},{tie:4,owe:3,pay:-5}],
 ['지금은 어렵다고 한다‖frank','선배가 괜찮다고 했습니다. 두 달 뒤 사무실 간판이 내려간 걸 지나가다 봤습니다.',{stress:10,heart:-3},{tie:-20,owe:0}]]},
{id:'b_send',d:'elder',e:1,w:{r:[10,380],out:1,lawyer:1},n:'선배가 보내 준 사건',t:'{E|이} 사건 하나를 넘겨줍니다. 자기 회사가 이미 상대편을 맡고 있어 못 받는답니다. “돈은 돼. 대신 이길 생각은 너무 열심히 하지 말고.” 농담인지 아닌지 모르겠습니다.‖이 사건을 맡을까요?',o:[
 ['맡아서 제대로 이긴다‖goal','석 달 뒤 선배 회사가 졌습니다. 선배가 전화해 욕을 한 번 하고 축하한다고 했습니다.',{law:5,fame:6,stress:6},{tie:-4,pay:1.5}],
 ['농담인지 되묻는다‖check','선배가 잠깐 멈췄다가 농담이라고 했습니다. 그 잠깐이 길어서 사건을 돌려보냈습니다.',{insight:6},{tie:-2}],
 ['의뢰인에게 들은 대로 말한다‖frank','의뢰인이 다른 변호사를 찾아갔습니다. 반년 뒤 그 사람이 친구 셋을 데리고 돌아왔습니다.',{heart:6,fame:3},{tie:-12,pay:1}]]},
{id:'a_judge',d:'elder',e:0,w:{r:[40,430],out:1,lawyer:1},n:'재판장이 된 선배',t:'내가 맡은 사건의 재판장이 {E|이}라는 걸 알았습니다. 의뢰인이 어디서 듣고 왔습니다. “같은 학교라면서요? 전화 한 통만 해 주시면 안 돼요?” 눈이 반짝입니다.‖의뢰인에게 뭐라고 할까요?',o:[
 ['그런 전화는 안 한다고 말한다‖rule','의뢰인이 실망한 얼굴로 돌아갔습니다. 재판에서는 이겼습니다. 의뢰인은 아직도 내가 전화한 줄 압니다.',{heart:3,law:4},{tie:5}],
 ['재판부를 바꿔 달라고 신청한다‖frank','선배가 스스로 사건을 내놨습니다. 새 재판장은 우리에게 더 깐깐했습니다. 그래도 뒷말은 없었습니다.',{fame:5,stress:4},{tie:0}],
 ['저녁에 안부 전화를 건다‖gain','사건 얘기는 안 했습니다. 날씨 얘기만 9분 했습니다. 의뢰인이 수임료를 더 보내왔습니다.',{stress:9},{tie:4,owe:-1,pay:2,seed:'call',as:'ts:dial'}]]},
/* the senior out in the world */
{id:'c_book',d:'elder',e:2,w:{r:[70,240]},n:'출판기념회',t:'{P|인} {E|이} 책을 냈습니다. 출판기념회 입구에 봉투를 넣는 상자가 있고, 안쪽 벽에 ‘{S} 동문 일동’이라는 화환이 줄지어 있습니다. 방송 카메라도 두 대 와 있습니다.‖어떻게 할까요?',o:[
 ['책값만 내고 한 권 사 온다‖rule','만 오천 원을 냈더니 접수 직원이 거스름돈을 찾느라 한참 걸렸습니다. 책은 생각보다 재미있었습니다.',{insight:4},{tie:3}],
 ['맨 앞줄에 앉아 손뼉을 친다‖bold','그날 저녁 뉴스에 손뼉 치는 내 얼굴이 3초 나왔습니다. 엄마 친구들이 다 봤답니다.',{fame:7,stress:4},{tie:12,owe:1}],
 ['책을 읽고 틀린 곳을 적어 보낸다‖check','일주일 뒤 선배가 전화했습니다. “열한 군데나 되더라. 고맙다. 근데 너 같은 후배는 처음이야.”',{law:4,insight:4},{tie:8}]]},
{id:'c_seat',d:'elder',e:2,w:{r:[140,400]},n:'위원 자리 하나',t:'{E|이} 정부 위원회 자리를 하나 권합니다. “우리 학교 사람이 하나는 있어야지.” 후보 명단을 보니 일곱 명 중 넷이 같은 학교입니다. 그중 한 명은 이 분야를 전혀 모릅니다.‖뭐라고 답할까요?',o:[
 ['다른 학교 사람을 추천한다‖care','내가 추천한 사람이 위원이 됐습니다. 이름도 처음 듣는 학교를 나온 사람이었습니다. 일은 그 사람이 제일 잘했습니다.',{heart:6,insight:4},{tie:-4}],
 ['맡아서 열심히 해 본다‖goal','회의가 스물두 번 있었습니다. 한 번도 안 빠진 사람은 나와 물 나르는 직원뿐이었습니다.',{fame:9,stress:9},{tie:9,owe:-1}],
 ['명단이 이상하다고 말한다‖frank','선배가 명단을 다시 봤습니다. “진짜 넷이네.” 새 명단에는 우리 학교가 한 명이었습니다. 나는 아니었습니다.',{law:3,fame:3},{tie:2}]]},
{id:'c_son',d:'elder',e:2,w:{r:[110,420],j:1},n:'선배의 조카',t:'{E|이} 집 앞까지 찾아왔습니다. 조카가 술을 마시고 사람을 치었답니다. 사건은 옆방에 배당됐습니다. “네가 맡은 건 아니잖아. 그냥 어떤 판사인지만 알려 줘.”‖뭐라고 할까요?',o:[
 ['다친 사람은 어떤지 묻는다‖ask','선배가 대답을 못 했습니다. 다친 사람 이름도 모르고 있었습니다. 이튿날 병원에 갔다는 문자가 왔습니다.',{heart:8},{tie:3}],
 ['옆방 판사의 성격을 말해 준다‖hide','꼼꼼하고 반성문을 다 읽는 사람이라고 했습니다. 다음 주에 반성문 서른 장이 도착했습니다.',{stress:8},{tie:12,owe:2,seed:'leak',as:'ts:next'}],
 ['아무것도 말할 수 없다고 한다‖rule','선배가 담배를 꺼냈다가 도로 넣었습니다. “네 말이 맞아. 맞는데 서운하다.”',{law:3,stress:4},{tie:-10}]]},
{id:'c_last',d:'elder',e:2,w:{r:[340,470]},n:'세 사람의 자리',t:'{A1}, {A2}, {A3|이} 오랜만에 한자리에 모였습니다. 신입생 환영회를 했던 그 식당입니다. 주인은 바뀌었고 벽에 낙서만 남아 있습니다. {A3|이} 낙서 하나를 가리킵니다. 내 이름입니다.‖뭐라고 할까요?',o:[
 ['세 분 덕에 여기까지 왔어요‖care','세 사람이 동시에 손을 저었습니다. 계산할 때는 셋이 서로 내겠다고 싸웠습니다.',{heart:8,stress:-12},{tie:10}],
 ['그때 왜 저를 챙기셨어요?‖ask','“네가 제일 배고파 보였어.” 세 사람의 대답이 똑같았습니다.',{heart:5,insight:4,stress:-9},{tie:8}],
 ['낙서 옆에 오늘 날짜를 쓴다‖ease','주인이 보고도 모른 척했습니다. 아래에 네 사람 이름을 나란히 적었습니다. 글씨가 다들 커졌습니다. 눈이 나빠져서요.',{stress:-15},{tie:9}]]},
/* the three hardest: a loud name */
{id:'s3_luck',d:'school',u:[3],w:{r:[14,140]},n:'학교 덕',t:'회식 자리에서 옆자리 동료가 취했습니다. “솔직히 너는 학교 덕 봤잖아. 나는 여기 오는 데 두 배 걸렸어.” 젓가락 소리가 멈췄습니다.‖뭐라고 할까요?',o:[
 ['맞아, 덕 봤어‖frank','동료가 멋쩍게 웃었습니다. 다음 날 아침 내 책상에 해장국 봉지가 놓여 있었습니다.',{heart:6,stress:-3},{}],
 ['두 배 걸린 얘기를 해 달라고 한다‖ask','이야기는 새벽까지 갔습니다. 낮에는 학원에서 일하고 밤에 공부한 5년이었습니다. 나라면 못 했을 것 같습니다.',{insight:5,heart:5},{}],
 ['내 기록을 보고 말하라고 한다‖bold','다음 달 실적표에서 내가 두 칸 위였습니다. 동료는 그 뒤로 회식에 안 왔습니다.',{fame:5,law:3,stress:6},{}]]},
{id:'s3_table',d:'school',u:[3],w:{r:[40,260]},n:'같은 학교끼리 먹는 점심',t:'점심시간에 {S} 출신끼리 모이는 방이 있습니다. 여덟 명이 도시락을 시켜 먹습니다. 오늘은 새로 온 후배가 문을 열었다가 그냥 닫았습니다. 다른 학교를 나온 후배입니다.‖어떻게 할까요?',o:[
 ['나가서 그 후배와 먹는다‖care','구내식당에서 돈가스를 먹었습니다. 이튿날부터 도시락 방 사람 셋이 구내식당으로 왔습니다.',{heart:9,fame:-2},{all:-3}],
 ['문을 열고 같이 먹자고 부른다‖bold','아홉 번째 도시락을 시켰습니다. 반찬이 모자라 서로 나눠 먹었습니다. 분위기는 조금 어색했습니다.',{heart:5,fame:3},{all:1}],
 ['하던 얘기를 계속한다‖ease','그날 다음 인사 얘기를 들었습니다. 쓸모 있는 얘기였습니다. 나오다가 후배와 엘리베이터를 같이 탔습니다.',{insight:5,stress:4},{all:5}]]},
{id:'s3_head',d:'school',u:[3],w:{r:[60,420],wrong:2},n:'기사 제목',t:'내가 틀린 사건이 기사로 났습니다. 제목이 ‘{S} 나온 엘리트의 헛발질’입니다. 옆방에서 같은 날 틀린 사람은 이름도 안 나왔습니다.‖어떻게 할까요?',o:[
 ['틀린 부분을 인정하는 글을 쓴다‖frank','석 줄짜리 글이었습니다. 기자가 그 글을 그대로 실었습니다. 제목에서 학교 이름이 빠졌습니다.',{heart:5,fame:3,stress:-3},{}],
 ['기사를 오려 책상에 붙인다‖goal','사건을 볼 때마다 그 제목이 보였습니다. 석 달 뒤에는 종이가 노래졌습니다. 떼지 않았습니다.',{insight:7,stress:6},{}],
 ['학교는 빼 달라고 전화한다‖rule','기자가 말했습니다. “상 받으셨을 때도 학교는 썼는데요.” 할 말이 없었습니다.',{fame:-4,stress:4},{}]]},
{id:'s3_down1',d:'fall',u:[3],w:{r:[150,430],bad:1},n:'동창회 명단',t:'졸업 스무 해 기념 책자가 왔습니다. 동기들 이름 옆에 직함이 적혀 있습니다. 장관, 대표, 교수. 내 칸에는 지난달 신문에 난 기사가 떠오릅니다. 틀린 사건이 또 하나 늘었습니다.‖책자를 어떻게 할까요?',o:[
 ['틀린 사건들을 꺼내 다시 읽는다‖check','밤새 일곱 건을 읽었습니다. 다섯 건은 같은 데서 틀렸습니다. 증인이 나보다 많이 배운 사람이면 믿어 버렸습니다.',{insight:9,law:3,stress:5},{m:'turn'}],
 ['동기들에게 전화를 돌린다‖gain','장관이 된 동기가 전화를 받았습니다. 바쁘다며 비서를 바꿔 줬습니다. 비서가 이름을 두 번 물었습니다.',{stress:9},{m:'fall',all:-4}],
 ['서랍에 넣고 잊는다‖ease','이듬해 모임에는 안 갔습니다. 아무도 왜 안 왔는지 묻지 않았습니다.',{stress:-3},{m:'fall'}]]},
{id:'s3_down2',d:'fall',u:[3],w:{r:[180,460],after:'s3_down1',gap:20},n:'떼어 낸 액자',t:'이삿짐을 싸다가 대학 졸업장 액자를 내립니다. 벽에 네모난 자국이 남았습니다. 옆자리 후배가 묻습니다. “그거 왜 떼세요?” 후배는 내가 어느 학교를 나왔는지 모릅니다.‖뭐라고 답할까요?',o:[
 ['이제 없어도 될 것 같아서‖frank','액자가 있던 자리에 후배가 준 달력을 걸었습니다. 자국보다 달력이 조금 작습니다.',{heart:8,stress:-12},{m:'turn'}],
 ['다음 자리에 걸려고‖goal','새 방에도 같은 높이에 걸었습니다. 손님들은 아직 그것부터 봅니다.',{fame:4,stress:3},{}],
 ['너는 어디 나왔어?‖ask','후배가 작은 학교 이름을 말했습니다. 그 후배의 이번 달 기록이 우리 방에서 제일 좋았습니다.',{insight:6,heart:3},{}]]},
/* Seoul: few, and close */
{id:'s2_twelve',d:'school',u:[2],w:{r:[14,200]},n:'열두 명의 모임',t:'{S} 법조인 모임은 열두 명입니다. 매달 첫 목요일에 만나고 한 번도 빠진 사람이 없습니다. 오늘은 한 명이 큰 사건에서 졌습니다. 아무도 그 얘기를 꺼내지 않습니다.‖어떻게 할까요?',o:[
 ['먼저 물어본다‖ask','그 사람이 두 시간 동안 말했습니다. 열한 명이 끝까지 들었습니다. 다음 달에 그 사람이 고기를 샀습니다.',{heart:7,insight:3},{all:6}],
 ['내가 진 얘기부터 한다‖frank','그러자 다들 하나씩 꺼냈습니다. 그날 모임 이름이 ‘진 사람들’로 바뀌었습니다.',{heart:5,stress:-9},{all:8}],
 ['기록을 같이 읽어 보자고 한다‖check','열두 명이 한 장씩 나눠 읽었습니다. 이길 방법이 하나 나왔습니다. 두 번째 재판에서 이겼습니다.',{law:7,fame:3},{all:7}]]},
{id:'s2_almost',d:'school',u:[2],w:{r:[30,300]},n:'거기도 좋은 학교죠',t:'회의를 시작하기 전에 다들 학교 얘기를 합니다. 셋이 같은 학교입니다. 한 명이 나에게 묻고는 고개를 끄덕입니다. “아, {S}요. 거기도 좋은 학교죠.” ‘도’가 귀에 남습니다.‖뭐라고 할까요?',o:[
 ['네, 아주 좋은 학교예요‖bold','웃으며 말했더니 그 사람이 헛기침을 했습니다. 회의에서는 내 안이 뽑혔습니다.',{fame:5,stress:-3},{}],
 ['회의 자료를 편다‖rule','첫 질문부터 숫자로 답했습니다. 끝날 때쯤에는 다들 나를 보고 말하고 있었습니다.',{law:5,insight:3},{}],
 ['그 학교 밥은 맛있어요?‖ease','세 사람이 동시에 고개를 저었습니다. 회의 내내 학생 식당 얘기로 웃었습니다.',{heart:5,stress:-6},{}]]},
{id:'s2_hidden',d:'rise',u:[2],w:{r:[170,440],good:1},n:'명단에 없던 이름',t:'중요한 자리의 후보 명단이 돌았습니다. 다들 아는 학교 넷뿐입니다. 맨 아래에 누가 연필로 내 이름을 적어 놨습니다. 글씨는 옆방 판사의 것입니다.‖어떻게 할까요?',o:[
 ['옆방에 가서 이유를 묻는다‖ask','“네 기록을 다 읽었어. 틀린 게 없더라.” 그 사람은 나와 다른 학교를 나왔고 밥 한번 같이 먹은 적이 없습니다.',{insight:4,fame:6},{m:'rise'}],
 ['지원서를 제대로 써서 낸다‖goal','지원서의 학교 칸은 한 줄, 판결 칸은 네 쪽이었습니다. 심사한 사람들이 네 쪽을 다 읽었답니다.',{fame:8,stress:5},{m:'rise'}],
 ['연필로 적힌 이름을 지운다‖hide','다음 날 다시 적혀 있었습니다. 이번에는 볼펜이었습니다.',{heart:4,stress:-3},{}]]},
/* near Seoul, and the regions: a quiet name */
{id:'s1_train',d:'school',u:[1],w:{r:[20,220]},n:'막차를 아는 사람',t:'야근하던 신입이 시계를 자꾸 봅니다. 집이 멀답니다. 학교 다닐 때 나도 하루 네 시간을 오갔습니다. 서서 책 읽는 법은 그때 배웠습니다.‖신입에게 뭐라고 할까요?',o:[
 ['지금 가, 나머지는 내가 볼게‖care','신입이 막차를 탔다고 문자를 보냈습니다. 나는 새벽 두 시에 택\u2060시를 탔습니다.',{heart:8,stress:5},{}],
 ['서서 읽는 법을 알려 준다‖goal','손잡이를 팔꿈치에 걸고 책을 드는 법입니다. 신입이 한 달 뒤에 나보다 잘했습니다.',{insight:4,law:3},{}],
 ['막차 시간에 맞춰 회의를 없앤다‖rule','저녁 회의를 아침으로 옮겼습니다. 다들 좋아했는데 가장 좋아한 사람은 나였습니다.',{fame:4,body:3,stress:-6},{}]]},
{id:'s0_where',d:'school',u:[0,1],w:{r:[6,130]},n:'어느 학교요?',t:'첫 인사 자리에서 누가 묻습니다. “어느 학교 나오셨어요?” {S}라고 하자 “아” 하고 대화가 끝났습니다. 옆 사람에게는 같은 학교 선배 이름을 다섯이나 물었습니다.‖어떻게 할까요?',o:[
 ['그 학교 얘기를 더 해 준다‖bold','학교 뒷산과 삼천 원짜리 국수 얘기를 했습니다. 두 사람이 다음 출장 때 같이 가자고 했습니다.',{fame:4,heart:4},{}],
 ['웃고 넘긴 뒤 일로 보여 준다‖goal','석 달 뒤 그 사람이 어려운 서류를 들고 나를 찾아왔습니다. 학교는 다시 묻지 않았습니다.',{law:6,stress:4},{}],
 ['혼자 앉은 사람 옆으로 간다‖care','그 사람도 같은 “아”를 들었답니다. 둘이 음식을 제일 많이 먹고 나왔습니다.',{heart:6,stress:-6},{}]]},
{id:'s0_paper',d:'school',u:[0,1],w:{r:[70,240],good:1},n:'‘지방대 출신’',t:'내 판결을 칭찬하는 기사가 났습니다. 첫 줄이 ‘지방대 출신으로는 드물게’입니다. 엄마는 벌써 열 부를 샀습니다. 기자가 전화로 고칠 곳이 있는지 묻습니다.‖뭐라고 할까요?',o:[
 ['첫 줄을 빼 달라고 한다‖frank','기자가 빼고 보니 기사가 더 좋아졌다고 했습니다. 엄마는 새 신문을 열 부 더 샀습니다.',{fame:6,heart:3},{}],
 ['그대로 두라고 한다‖ease','한 달 뒤 그 기사를 오려 붙인 고등학생에게서 편지가 왔습니다. 우리 학교에 원서를 냈답니다.',{heart:9,fame:3},{m:'rise'}],
 ['학교 이름을 정확히 써 달라고 한다‖rule','‘지방대’가 ‘{S}’로 바뀌었습니다. 이튿날 학교 정문에 현수막이 걸렸습니다.',{fame:8},{m:'rise',all:8}]]},
{id:'s0_up1',d:'rise',u:[0,1],w:{r:[150,400],good:1},n:'서울에서 온 전화',t:'서울에서 전화가 왔습니다. 어려운 사건만 모아 연구하는 자리에 와 보지 않겠느냐고 합니다. 지금까지 {S} 출신은 한 명도 없었답니다. 일은 두 배이고 집에는 거의 못 갑니다.‖뭐라고 답할까요?',o:[
 ['가겠습니다‖goal','첫날 책상에 이름표가 없었습니다. 셋째 날 누가 손으로 써서 붙여 줬습니다. 두 해 동안 그 이름표를 바꾸지 않았습니다.',{law:9,fame:6,stress:12},{m:'rise'}],
 ['여기 일이 끝나면 가겠습니다‖rule','여덟 달을 기다려 줬습니다. 전화한 사람이 그동안 내 판결을 전부 읽었답니다.',{law:5,heart:4,stress:4},{m:'rise'}],
 ['저 말고 여기 후배를 보내 주세요‖care','후배가 갔습니다. {S} 출신 첫 번째 자리는 그 후배의 것이 됐습니다. 해마다 전화가 옵니다.',{heart:11},{all:6}]]},
{id:'s0_up2',d:'rise',u:[0,1],w:{r:[190,450],after:'s0_up1',gap:24},n:'다시 선 강의실',t:'모교에서 강연을 부탁했습니다. 맨 뒷자리는 스무 해 전 내 자리입니다. 거기 앉은 학생이 손을 듭니다. “저희 학교에서도 진짜 돼요?” 강의실이 조용해집니다.‖뭐라고 답할까요?',o:[
 ['돼요. 대신 더 오래 걸려요‖frank','학생이 고개를 끄덕이고 뭔가를 적었습니다. 나중에 보니 ‘더 오래’에 밑줄이 두 번 그어져 있었습니다.',{heart:8,fame:5},{m:'rise'}],
 ['그 자리에서 나도 같은 걸 물었어요‖care','학생이 자기 의자를 내려다봤습니다. 강연이 끝나고 그 의자에 앉아 사진을 찍겠다는 줄이 생겼습니다.',{heart:9,stress:-8},{m:'rise'}],
 ['끝나고 이력서를 가져오세요‖goal','이력서가 마흔 장 왔습니다. 두 주 동안 다 읽고 한 장씩 고쳐 줬습니다.',{heart:6,law:3,stress:7},{all:6}]]},
{id:'s0_up3',d:'rise',u:[0,1],w:{r:[260,470],after:'s0_up2',gap:30},n:'첫 번째 사람',t:'{S} 정문 옆에 사진이 걸린 복도가 있습니다. 졸업생 가운데 이름을 남긴 사람들입니다. 새 액자를 하나 달겠다며 내 사진을 달라고 합니다. 엄마 분식집 앞에서 찍은 사진밖에 없습니다.‖어떤 사진을 보낼까요?',o:[
 ['분식집 앞 사진을 보낸다‖frank','법복 입은 사진들 사이에 엄마 분식집 간판이 걸렸습니다. 학생들이 그 앞에서 제일 오래 서 있답니다.',{heart:10,stress:-12},{}],
 ['새 양복을 입고 한 장 찍는다‖goal','사진사가 턱을 조금 내리라고 했습니다. 액자 속 사람이 나보다 조금 더 믿음직해 보입니다.',{fame:9},{}],
 ['빈 액자로 걸어 달라고 한다‖bold','빈 액자 밑에 ‘다음 사람’이라고 적었습니다. 학생들이 그 유리에 자기 얼굴을 비춰 봅니다.',{heart:7,insight:5,fame:4},{}]]},
/* the region */
{id:'r_market',d:'region',w:{r:[6,440],local:1},n:'시장에서 아는 얼굴',t:'재판을 맡은 동네 시장에서 국밥을 먹습니다. 주인이 내 학교를 압니다. “거기 나왔으면 우리 사람이지.” 그러고는 묻지도 않은 어제 싸움 얘기를 시작합니다. 내 사건 얘기입니다.‖어떻게 할까요?',o:[
 ['말을 막고 법정에서 듣겠다고 한다‖rule','주인이 정말로 법정에 왔습니다. 앞치마를 두른 채였습니다. 그날 제일 또렷하게 말한 사람이었습니다.',{law:4,insight:4},{}],
 ['국밥만 맛있다고 한다‖ease','주인이 고기를 한 국자 더 줬습니다. 사건 얘기는 다시 안 했습니다.',{heart:4,stress:-7},{}],
 ['언제부터 싸웠는지만 묻는다‖ask','십 년 된 싸움이랍니다. 기록에는 어제 시작된 걸로 돼 있었습니다. 이튿날 양쪽에 십 년 전 일부터 물었습니다.',{insight:8,stress:3},{}]]},
{id:'r_land',d:'region',w:{r:[24,430],local:1,rich:1},n:'동네 사람만 아는 땅',t:'이 지역에서 부동산을 하는 학교 후배가 지도를 폅니다. “여기 도로가 나요. 시청 다니는 동문한테 들었어요. 발표는 넉 달 뒤고요.” 손가락이 논 한가운데를 짚습니다.‖어떻게 할까요?',o:[
 ['지도를 접어 돌려준다‖rule','후배가 머리를 긁었습니다. 넉 달 뒤 정말로 도로가 났습니다. 그 논 옆을 지날 때마다 조금 배가 아픕니다.',{heart:4,stress:4},{}],
 ['조금만 산다‖gain','넉 달 뒤 값이 두 배가 됐습니다. 등기부에 적힌 날짜가 발표보다 빠릅니다. 등기부는 누구나 떼어 볼 수 있습니다.',{stress:8},{pay:7,seed:'land',as:'ts:land'}],
 ['발표가 난 뒤에 알려 달라고 한다‖check','발표가 난 날 후배가 전화했습니다. 이미 값이 올라 있었습니다. 도로 때문에 집을 옮기는 사람들 얘기를 더 오래 들었습니다.',{insight:5},{}]]},
{id:'r_word',d:'region',w:{r:[4,440],far:1},n:'못 알아들은 말',t:'증인으로 나온 할머니의 사투리를 절반밖에 못 알아들었습니다. 다들 고개를 끄덕입니다. 나만 이 지역 사람이 아닙니다. 방금 그 말이 중요했던 것 같습니다.‖어떻게 할까요?',o:[
 ['못 알아들었다고 말한다‖frank','법정이 웃음바다가 됐습니다. 할머니가 천천히 다시 말해 줬습니다. 두 번째 말에는 첫 번째에 없던 이름이 하나 나왔습니다.',{insight:7,heart:4},{}],
 ['쉬는 시간에 직원에게 묻는다‖ask','직원이 공책 한 권을 줬습니다. 앞에 있던 판사들이 모아 둔 사투리가 여든 개 적혀 있었습니다.',{law:4,insight:4},{}],
 ['녹음을 여러 번 듣는다‖check','열한 번 들었습니다. 열두 번째에는 할머니 말투로 혼잣말을 하고 있었습니다.',{insight:6,stress:5},{}]]},
/* the family one is born into */
{id:'f0_suit',d:'family',w:{r:[1,60],fam:[0]},n:'한 벌뿐인 양복',t:'동료들이 새 양복 얘기를 합니다. 나는 한 벌로 여름과 겨울을 납니다. 팔꿈치가 반들반들합니다. 월급의 절반은 부모님 빚을 갚는 데 나갑니다.‖누가 옷에 관해 물으면 뭐라고 할까요?',o:[
 ['한 벌밖에 없다고 말한다‖frank','한 동료가 다음 날 자기 양복을 가져왔습니다. 소매가 조금 길어 엄마가 줄여 줬습니다.',{heart:6,stress:-6},{}],
 ['이 옷이 제일 편하다고 한다‖hide','거짓말은 아니었습니다. 밤마다 젖은 수건으로 팔꿈치를 닦았습니다.',{stress:4,insight:3},{}],
 ['다음 상여금으로 살 거라고 한다‖goal','여섯 달을 모아 한 벌을 샀습니다. 첫날 국물을 흘렸습니다. 그래도 샀습니다.',{fame:4,stress:-3},{pay:-.4}]]},
{id:'f0_story',d:'family',w:{r:[40,240],fam:[0]},n:'분식집 아이',t:'방송국에서 연락이 왔습니다. 분식집 아이가 법조인이 된 이야기를 찍고 싶답니다. 엄마 가게에서 하루만 찍으면 된답니다. 부모님 빚 얘기도 해 달랍니다.‖어떻게 할까요?',o:[
 ['엄마에게 먼저 묻는다‖ask','엄마가 말했습니다. “빚 얘기는 빼고 가게 얘기는 많이 해.” 방송 다음 날 줄이 길 건너까지 섰습니다.',{heart:8,fame:6},{}],
 ['다 말하고 찍는다‖bold','방송이 나가고 비슷하게 자란 사람들이 편지를 보냈습니다. 예순 통이었습니다. 엄마는 한동안 모자를 쓰고 장을 봤습니다.',{fame:11,stress:5},{}],
 ['찍지 않는다‖ease','기자가 아쉬워했습니다. 엄마도 조금 아쉬워했습니다. 그날 엄마가 새로 산 립스틱을 봤습니다.',{stress:-3,heart:2},{}]]},
{id:'f1_mid',d:'family',w:{r:[20,240],fam:[1]},n:'반반',t:'동생이 전화했습니다. 엄마 이사 비용이 모자란답니다. 우리 집은 늘 모자라지도 남지도 않았습니다. 이번에는 조금 모자랍니다.‖뭐라고 할까요?',o:[
 ['반반씩 내자고 한다‖rule','동생이 자기 몫을 먼저 보냈습니다. 통장에 찍힌 메모가 ‘반’이었습니다. 나도 ‘반’이라고 써서 보냈습니다.',{heart:4},{pay:-.6}],
 ['내가 다 낸다고 한다‖care','동생이 이삿날 짜장면을 샀습니다. 탕수육도 시켰습니다. 그건 동생이 무리한 겁니다.',{heart:8,stress:3},{pay:-1.2}],
 ['짐을 줄여 비용을 낮춘다‖check','주말 이틀 동안 창고를 비웠습니다. 내 중학교 성적표가 나왔습니다. 엄마는 그것만 안 버렸습니다.',{body:3,heart:5,stress:-5},{}]]},
{id:'f2_line',d:'family',w:{r:[12,240],fam:[2]},n:'줄이 없는 옆집',t:'엄마 분식집 줄이 옆 가게 문까지 막았습니다. 옆 가게도 분\u2060식집입니다. 그 집 주인이 나를 붙잡습니다. “법 아는 분이니까 좀 물읍시다. 저 줄, 내가 신고해도 돼요?” 손에 밀가루가 묻어 있습니다.‖뭐라고 답할까요?',o:[
 ['신고하셔도 된다고 말한다‖rule','주인이 정말 신고했습니다. 구청에서 줄 서는 선을 그어 줬습니다. 엄마가 사흘 동안 내 전화를 안 받았습니다.',{law:4,stress:5},{}],
 ['그 집 떡\u2060볶이를 먹어 본다‖ask','맵고 맛있었습니다. 저녁에 그 말을 했더니 엄마가 이튿날 줄 선 사람들에게 옆집을 가리켰습니다.',{heart:8,stress:-3},{}],
 ['줄을 반대쪽으로 돌린다‖check','주말마다 가서 줄을 세웠습니다. 화분 여섯 개를 놓으니 말하지 않아도 사람들이 반대로 섰습니다.',{insight:5,body:3},{}]]},
{id:'f2_help',d:'family',w:{r:[60,420],fam:[2]},n:'부모님이 도와주신 거죠?',t:'새로 온 후배가 악의 없이 묻습니다. “선배님은 집도 부모님이 해 주신 거죠? 부러워요.” 후배는 반지하에서 산답니다. 틀린 말은 아닙니다.‖뭐라고 답할까요?',o:[
 ['맞아, 운이 좋았어‖frank','후배가 그렇게 말하는 사람은 처음 봤답니다. 그날부터 자기 얘기를 조금씩 했습니다.',{heart:6,stress:-3},{}],
 ['반지하는 어떤지 묻는다‖ask','비 오는 날 창으로 신발들이 보인답니다. 다음 주에 비슷한 집에 사는 사람의 사건이 들어왔습니다. 창 높이부터 물었습니다.',{insight:8},{}],
 ['그래도 일은 내가 했다고 한다‖bold','후배가 얼른 사과했습니다. 사과받을 일은 아니었는데 받았습니다.',{fame:3,stress:5},{}]]},
/* the first place of work */
{id:'w_big',d:'work',w:{r:[6,200],firm:[2,3]},n:'명함의 무게',t:'식당에서 명함을 꺼냈더니 창가 자리로 안내합니다. 같이 온 친구가 자기 명함을 도로 넣습니다. 친구는 혼자 작은 사무실을 합니다. 직원이 친구에게는 물을 안 따랐습니다.‖어떻게 할까요?',o:[
 ['친구가 더 대단한 사람이라고 한다‖care','직원이 물을 두 잔 따랐습니다. 친구가 발로 내 정강이를 찼습니다. 웃고 있었습니다.',{heart:7},{}],
 ['원래 자리에 앉겠다고 한다‖rule','주방 옆자리였습니다. 음식이 제일 빨리 나왔습니다.',{heart:4,stress:-4},{}],
 ['창가에서 제일 비싼 걸 산다‖gain','친구가 맛있게 먹었습니다. 다음에는 자기가 사겠다고 했고 정말로 떡\u2060볶이를 샀습니다.',{fame:3,stress:-3},{pay:-.1}]]},
{id:'w_small',d:'work',w:{r:[6,200],firm:[0,1]},n:'처음 듣는 회사',t:'상대편 변호사가 내 명함을 뒤집어 봅니다. 뒤에도 별거 없습니다. “처음 듣는 곳이네요.” 그쪽은 여섯 명이 왔고 나는 혼자입니다. 서류 상자도 여섯 배입니다.‖뭐라고 할까요?',o:[
 ['앞으로 자주 들으실 거예요‖bold','여섯 명이 웃었습니다. 석 달 뒤 두 번째로 만났을 때는 셋만 웃었습니다.',{fame:7,stress:5},{}],
 ['상자 안에 뭐가 들었는지 묻는다‖check','절반은 같은 서류의 사본이었습니다. 정작 있어야 할 계약서 한 장이 없었습니다.',{insight:7,law:4},{}],
 ['혼자라 결정이 빠르다고 한다‖frank','그쪽은 전화를 네 번 하고 나서야 대답했습니다. 나는 그 자리에서 했습니다.',{law:4,fame:3},{}]]},
/* the neighbourhood, the family married into, the chair */
{id:'t_gate',d:'town',w:{r:[60,460],home:3},n:'단지 정문',t:'우리 단지 정문에 ‘배달 오토바이는 걸어서 들어오세요’라는 안내판이 붙었습니다. 비 오는 밤에 배달하는 사람이 음식을 품에 안고 뛰어갑니다. 주민 회의가 내일입니다.‖어떻게 할까요?',o:[
 ['회의에서 떼자고 말한다‖bold','스물두 명 중 여섯이 손을 들었습니다. 다음 달에는 열셋이었습니다. 안내판이 내려갔습니다.',{heart:9,stress:5},{}],
 ['뛰어가는 사람에게 우산을 준다‖care','이튿날 우산이 문 앞에 돌아와 있었습니다. 물기를 닦아 접어 놨습니다.',{heart:6},{}],
 ['그 안내판이 법에 맞는지 찾아본다‖check','맞지도 틀리지도 않았습니다. 그런 일이 제일 많다는 걸 알았습니다.',{law:5,insight:3},{}]]},
{id:'t_old',d:'town',w:{r:[60,460],home:0},n:'오래된 동네',t:'이웃이 문을 두드립니다. 내 직업을 들었답니다. 손에 내용증명을 들고 있습니다. 뒤에 두 사람이 더 서 있습니다. 다들 서류를 들고 있습니다.‖어떻게 할까요?',o:[
 ['무료 상담소 번호를 크게 적어 준다‖rule','승강기에 그 번호를 붙여 놨습니다. 한 달 뒤 누가 밑에 ‘친절함’이라고 적었습니다.',{law:3,heart:4},{}],
 ['차를 끓이고 앉으시라고 한다‖care','셋 다 같은 집주인이 보낸 서류였습니다. 셋이 서로 그걸 처음 알았습니다.',{heart:8,insight:3,stress:4},{}],
 ['피곤하다고 말하고 쉰다‖ease','다음 날 문고리에 귤 봉지가 걸려 있었습니다. ‘어제 미안했어요’라고 적혀 있었습니다.',{stress:-7},{}]]},
{id:'l_rich',d:'inlaw',w:{r:[40,450],inlaw:[2]},n:'배우자 집안의 식탁',t:'배우자 집안 식사 자리입니다. 어른이 새 계약서 얘기를 꺼냅니다. “한번 봐 줄 수 있지? 가족인데.” 식탁 끝에서 배우자가 나를 봅니다. 서른 쪽입니다.‖뭐라고 할까요?',o:[
 ['변호사를 소개해 드린다‖rule','어른이 섭섭해하다가 그 변호사에게 전화했습니다. 계약서에서 큰일 날 줄 하나를 찾았답니다.',{law:3,stress:3},{}],
 ['배우자의 생각을 묻는다‖ask','집에 오는 차 안에서 배우자가 말했습니다. “안 봐도 돼. 물어봐 줘서 고마워.”',{heart:8,stress:-5},{}],
 ['그 자리에서 읽는다‖gain','국이 식을 때까지 읽고 세 군데를 고쳤습니다. 어른이 봉투를 줬습니다. 세뱃돈처럼 생겼는데 두꺼웠습니다.',{law:4,stress:6},{pay:2}]]},
{id:'l_poor',d:'inlaw',w:{r:[40,450],inlaw:[0]},n:'배우자 동생의 등록금',t:'배우자가 며칠째 말을 고릅니다. 동생 등록금 고지서가 지갑에 접혀 있는 걸 봤습니다. 네 번 접은 자국이 있습니다.‖어떻게 할까요?',o:[
 ['먼저 고지서 얘기를 꺼낸다‖frank','배우자가 울다가 웃었습니다. 동생은 졸업식 날 학사모를 나에게 씌웠습니다.',{heart:9},{pay:-1.5}],
 ['장학금을 같이 찾아본다‖check','셋이 밤새 신청서 열네 장을 썼습니다. 두 장이 됐습니다. 고지서의 절반이었습니다.',{insight:4,heart:5,stress:4},{pay:-.7}],
 ['말할 때까지 기다린다‖ease','보름 뒤 배우자가 자기 적금을 깼다고 했습니다. 왜 말 안 했느냐고 물으니 “알고 있었잖아”라고 했습니다.',{stress:7,heart:-3},{}]]},
{id:'k_seat',d:'rank',w:{r:[150,460],rank:1},n:'바뀐 의자',t:'새 방에 팔걸이가 높은 의자가 들어왔습니다. 직급마다 의자가 다르답니다. 복도 끝 후배들 방을 지나다 보니 의자 하나가 테이프로 감겨 있습니다.‖어떻게 할까요?',o:[
 ['내 의자를 그 방에 준다‖care','후배들이 가위바위보로 주인을 정했습니다. 진 사람 셋이 더 열심히 웃었습니다.',{heart:8,fame:-2},{}],
 ['의자 사는 규정을 고쳐 본다‖rule','서류를 아홉 장 썼습니다. 반년 뒤 모든 방의 의자가 같아졌습니다. 내 것만 새것이 아닙니다.',{law:5,fame:4,stress:5},{}],
 ['일단 앉아 본다‖ease','아주 편했습니다. 오후에 졸았습니다. 높은 사람들이 왜 회의에서 조는지 알았습니다.',{stress:-9},{}]]},
{id:'k_class',d:'rank',w:{r:[200,460]},n:'스물다섯 해 만의 교실',t:'고등학교 동창회입니다. 서른 명이 왔습니다. 처음 십 분은 직함을 말했고, 다음 십 분은 집을 말했습니다. 구석에서 혼자 고기를 굽는 친구는 아무 말이 없습니다.‖어떻게 할까요?',o:[
 ['고기 굽는 친구 옆으로 간다‖care','친구는 배를 고치는 일을 한답니다. 배 밑에서 보는 바다 얘기를 했습니다. 그날 들은 얘기 중 제일 좋았습니다.',{heart:8,insight:3,stress:-5},{}],
 ['직함 말고 별명을 말하자고 한다‖bold','서른 명의 별명이 다 나왔습니다. 장관 비서관이 ‘코딱지’였습니다.',{heart:5,fame:3,stress:-8},{}],
 ['명함을 다 돌린다‖gain','서른 장이 나갔습니다. 다음 주에 전화가 여섯 통 왔습니다. 다섯은 부탁이고 하나는 잘못 건 전화였습니다.',{fame:6,stress:5},{}]]},
/* and then I am the senior */
{id:'d_young',d:'me',w:{r:[180,430]},n:'나를 찾아온 후배',t:'{S} 로고가 찍힌 가방을 멘 학생이 로비에서 두 시간을 기다렸답니다. “선배님, 딱 5분만요.” 손에 든 종이에 질문이 서른 개 적혀 있습니다. 스무 해 전에 내가 저랬습니다.‖어떻게 할까요?',o:[
 ['서른 개를 다 대답해 준다‖care','한 시간이 걸렸습니다. 스물아홉 번째 질문은 “점심은 뭐 드세요?”였습니다. 그래서 같이 먹었습니다.',{heart:9,stress:-3},{m:'young'}],
 ['제일 궁금한 것 하나만 묻게 한다‖rule','학생이 한참 고르다가 물었습니다. “후회하세요?” 대답하는 데 한 시간이 걸렸습니다.',{insight:6,heart:4},{m:'young'}],
 ['다른 학교 학생도 데려오라고 한다‖bold','다음 달에 네 명이 왔습니다. 네 학교였습니다. 그 모임은 십 년을 갔습니다.',{heart:6,fame:5},{m:'young'}]]},
{id:'d_ask',d:'me',w:{r:[260,470],after:'d_young',gap:40},n:'후배의 부탁',t:'그때 질문 서른 개를 들고 왔던 후배가 이제 변호사입니다. 저녁을 사겠다더니 후식이 나올 때 말을 꺼냅니다. “선배님, 이번 인사에 저 한마디만….” 예전에 내가 어디선가 들은 말입니다.‖뭐라고 할까요?',o:[
 ['네 기록이 뭐라고 하는지 묻는다‖check','후배가 얼굴을 붉히고 가방에서 기록을 꺼냈습니다. 읽어 보니 내 말이 필요 없었습니다. 그렇게 말해 줬습니다.',{insight:5,heart:6},{}],
 ['한마디 해 준다‖gain','후배가 그 자리에 갔습니다. 고맙다는 문자가 길었습니다. 같은 자리에 떨어진 사람의 이름도 나중에 알게 됐습니다.',{fame:3,stress:7},{seed:'job',as:'ts:word'}],
 ['내가 부탁했던 얘기를 해 준다‖frank','선배에게 신세 진 일과 그걸 갚던 날 얘기를 했습니다. 후배가 후식 값까지 냈습니다.',{heart:9,stress:-6},{}]]},
{id:'d_fund',d:'me',w:{r:[330,470]},n:'이름 없는 장학금',t:'{S}에서 편지가 왔습니다. 등록금 때문에 그만두려는 신입생이 셋이랍니다. 이름은 가려져 있습니다. 한 명은 부모님이 분\u2060식집을 한다고 적혀 있습니다.‖어떻게 할까요?',o:[
 ['내 이름을 빼고 보낸다‖care','봄에 감사 편지가 세 통 왔습니다. 받는 사람 칸에는 ‘선배님께’라고만 적혀 있었습니다.',{heart:11,stress:-8},{pay:-4}],
 ['동문들에게 같이 하자고 한다‖ask','하루 만에 마흔 명이 모였습니다. 제일 먼저 보낸 사람은 {A2}였습니다.',{heart:7,fame:6},{all:8}],
 ['일할 자리를 하나 만들어 준다‖goal','셋 중 하나가 방학마다 와서 서류를 정리했습니다. 정리한 서류가 나보다 깔끔했습니다.',{heart:6,insight:3},{pay:-.5}]]}];
const by=Object.fromEntries(SC.map(s=>[s.id,s])),FIRST=7,gapOf=(seed,n)=>8+Math.floor(hash(seed,'tsg',n)*7);
/* x: {r months at work, j a judge, out, lawyer, u, local, far, tie[3], owe[3], n, right, wrong, fame, fam, inlaw, firm, home, rank, poor, rich, at {id: month it was read}} */
const has=(L,v)=>v!=null&&L.includes(v);
function fits(s,x){const w=s.w,acc=x.n>=10?x.right/x.n:null;if(x.u===null&&(s.u||s.e!==undefined||s.d==='me'))return false;if(s.u&&!s.u.includes(x.u))return false;
 return x.r>=w.r[0]&&x.r<=w.r[1]&&(!w.j||x.j)&&(!w.out||!x.j)&&(!w.lawyer||x.lawyer)&&(!w.local||x.local)&&(!w.far||x.far)&&(w.tie===undefined||x.tie[s.e]>=w.tie)&&(w.owe===undefined||x.owe[s.e]<=w.owe)&&(!w.wrong||x.wrong>=w.wrong)&&(!w.good||acc!==null&&acc>=.56&&x.fame>=30&&x.n>=20)&&(!w.bad||acc!==null&&acc<.5&&x.n>=20)&&(!w.fam||has(w.fam,x.fam))&&(!w.inlaw||has(w.inlaw,x.inlaw))&&(!w.firm||has(w.firm,x.firm))&&(w.home===undefined||x.home===w.home)&&(!w.rank||x.rank>=w.rank)&&(!w.poor||x.poor)&&(!w.rich||x.rich)&&(!w.after||x.at[w.after]!==undefined&&x.r-x.at[w.after]>=(w.gap||12))}
/* what closes soonest comes first now and then, a favour come due nearly always; never the same name twice running */
function pick(seed,done,x){const last=by[done.at(-1)]?.d,L=SC.filter(s=>!done.includes(s.id)&&fits(s,x));if(!L.length)return null;const v=s=>hash(seed,'tsp',s.id)+(s.w.owe!==undefined?.5:0)+(s.w.after?.35:0)+(s.w.r[1]-x.r<50?.35:0)+(s.d===last&&L.some(z=>z.d!==last)?-1:0);return L.sort((a,b)=>v(b)-v(a))[0].id}
const jo=(w,j)=>{const c=(w.charCodeAt(w.length-1)-0xAC00)%28;return ({이:c?'이':'가',은:c?'은':'는',을:c?'을':'를',과:c?'과':'와',인:'인'})[j]??j};
const fill=(t,L,e,s,sch)=>String(t).replace(/\{(E|P|S|A1|A2|A3)(?:\|([^}]+))?\}(가|라고|라는|이라는)?/g,(_,k,j,z)=>{const w=k==='S'?sch:k==='P'?L[e]?.post(s):(k==='E'?L[e]:L[+k[1]-1])?.n;const W=w||'선배';return W+(j?jo(W,j):'')+(z==='가'?jo(W,'이'):z&&/라고|라는/.test(z)&&k!=='E'&&(W.charCodeAt(W.length-1)-0xAC00)%28?'이'+z.replace(/^이/,''):z||'')});
/* ---- what the six names say, for the page about oneself: [what, which, what it gives, what it costs] */
const FAM=[['빠듯한 집','어렵게 자란 이야기에 사람들이 귀를 기울여요','처음 몇 해는 부모님 빚을 같이 갚아요'],['평범한 집','어느 자리에서도 집안 얘기가 안 나와요','급할 때 기댈 곳은 많지 않아요'],['줄 서는 분식집','급할 때 돈 걱정이 덜하고 선거 때 도움을 받아요','높은 자리로 갈수록 집안 재산을 물어요']];
const SCH=[['그 지역 법원과 회사에 선배가 많고 지역에서 일하면 재판 때 한 가지를 더 확인할 수 있어요','서울에는 선배가 드물어 이름을 알리는 데 오래 걸려요. 실력으로 알려지면 그때부터는 오히려 힘이 돼요'],['경기 지역에 선배가 많고 그 지역에서 일하면 재판 때 한 가지를 더 확인할 수 있어요','서울 큰 자리에는 선배가 드물어요. 실력으로 알려지면 오히려 힘이 돼요'],['로펌과 검찰에 선배가 있고 수가 적어 서로 잘 챙겨요','제일 높은 자리에서는 더 큰 학교와 견줘요'],['법원과 로펌 어디에나 선배가 있고 높은 자리로 갈수록 도움이 돼요','학교 덕이라는 말을 듣고, 자주 틀리면 남보다 크게 깎여요']];
const AHEAD=['그 지역 법원에 선배가 많고, 서울에서는 실력으로 이름을 알려야 해요','경기 지역에 선배가 많고, 서울에서는 실력으로 이름을 알려야 해요','선배가 많지는 않아도 서로 잘 챙기고, 로펌과 검찰로 가는 길이 넓어요','법원과 로펌 어디에나 선배가 있어요. 대신 기대도 커요'];
const api={PLACE,areaOf,tierOf,local,firmTier,fade,pull,topOf,DOOR,door,seat,elders,stage,POST,SC,by,FIRST,gapOf,fits,pick,fill,FAM,SCH,AHEAD,hash,cap};
if(NODE){module.exports=api;return}
/* ================= the life ================= */
const T=()=>S.turn,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,Ci=()=>root.VerdictCircle,Bk=()=>root.VerdictBook,Kn=()=>root.VerdictKin,WP=()=>root.VerdictWorkPlay,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st=()=>T().ts??={v:[30,30,30],owe:[0,0,0],done:[],at:{},m:{}},seed=()=>T().d?.seed??T().pre?.seed??1,rel=()=>T().m-(T().m0||0),pay=()=>S.salary||340,sch=()=>{const i=RN.schoolOf(T().f);return i<0?'':RN.uni(i)},mine=()=>elders(seedOf(),T().f);
/* the three stay the same people from the first spring on */
const seedOf=()=>st().s??=seed();
const J=k=>`<i data-juice="${k}" hidden></i>`,quote=x=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(x)}</blockquote>`,FX=d=>Object.keys(d||{}).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:'';
const next=()=>`<button class="btn primary full" data-action="dsNext">${Ds().pending()?'계속 ▶':Ds().out()?'돌아가기 ▶':'집무실로 ▶'}</button>`,opt=(a,i,l,b='')=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}"><span><span>${esc(l)}</span>${b?`<b>${esc(b)}</b>`:''}</span></button>`;
const face=(e,s)=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${e.face(s)}.webp" alt=""></span><div><b>${esc(e.n)}</b><small>${esc(e.post(s))} · ${esc(sch())} ${e.up}년 선배</small></div></div>`;
const court=()=>T().w?.court||'seoul',job=()=>WP()?.job()||'judge';
const inlaw=()=>{const l=T().l;const n=l?.wed&&Kn()?.worthOf?Kn().worthOf(T().lseed||1,l.id,root.VerdictLove?.nature())?.fam:null;return n==null?null:2-n},fam=()=>root.VerdictGear?.homeOf(T().gd?.seed??seed())??null;
/* for destiny.js: what the names add to what it already knows */
const forX=()=>{if(!T()||T().pre)return {};const t=st();return {court:court(),fam:fam(),inlaw:inlaw(),home:T().k?.house??0,first:t.first,ties:t.m}};
function facts(){const t=st(),r=WP()?.tally()||(c=>({n:S.run?.n||0,right:(c.S||0)+(c.A||0),wrong:c.F||0}))(S.run?.count||{}),j=job(),c=T().f,cash=Mk()?.have()??S.cash;return {r:rel(),j:j==='judge',out:j!=='judge',lawyer:['law','solo','pub','corp'].includes(j),u:tierOf(c),local:j==='judge'&&local(c,court()),far:j==='judge'&&court()!=='seoul'&&!local(c,court()),tie:t.v,owe:t.owe,...r,fame:T().st.fame,fam:fam(),inlaw:inlaw(),firm:t.first?.k==='law'&&j==='law'?firmTier(t.first.firm):null,home:T().k?.house??0,rank:T().d?.out?.r??T().d?.rank??0,poor:(T().k?.debt||0)>0||cash<pay()*2,rich:cash>pay()*6,at:t.at}}
const push=(...q)=>Ds().state().q.push(['c',...q]),busy=()=>Ds().state().q.some(q=>/^ts/.test(q[1]));
function month(){const t=st();if(S.ended||T().pre)return;
 if(!t.first){const o=T().d?.out;t.first={k:t.f0?.k||job(),firm:t.f0?t.f0.firm:o?.k==='law'?o.firm??null:null,court:court()};delete t.f0;t.next=rel()+FIRST;if(job()==='judge'&&rel()<=2&&tierOf(T().f)!==null&&!T().w?.homes?.length&&!T().w?.live){push('tspost');return}}
 if(t.loan&&T().m>=t.loan.m){S.cash-=t.loan.n;Bk()?.line?.('etc',-t.loan.n);Ci()?.note(`${mine()[1]?.n||'선배'}에게 빌린 돈을 갚은 날`);Ci()?.owe?.();t.owe[1]=Math.max(t.owe[1],0);delete t.loan}
 if(busy()||rel()<(t.next??=rel()+FIRST))return;const id=pick(seedOf(),t.done,facts());t.next=rel()+(id?gapOf(seedOf(),t.done.length):5);if(id)push('tssc',id)}
const skip=()=>{Ds().state().q.shift();save();return Ds().next()},words=s=>x=>fill(x,mine(),s.e,stage(rel()),sch());
function show(q){if(q[1]==='tspost')return job()==='judge'?posting():skip();const s=by[q[2]];if(!s)return skip();const w=words(s),e=mine()[s.e];
 modal(s.n,`${J('witness')}${e?face(e,stage(rel())):''}<p class="fi-lead">${esc(w(s.t))}</p><div class="qk-opts">${s.o.map((o,i)=>{const z=o[3]||{},n=sumOf(s,z);return opt('tsPick',i,w(o[0]),n?`${Mk().won(Math.abs(n))}${n<0?'을 써요':z.loan?'을 빌려요':'이 들어와요'}`:'')}).join('')}</div>`,'<span hidden></span>')}
/* months of pay; what was once lent comes back as the sum it was, whatever I earn now */
const sumOf=(s,z)=>s.id==='b_due'&&z.pay&&st().got?-Math.round(st().got*(z.pay===-6?1.2:1)):Math.round((z.loan||z.pay||0)*pay());
const mv=(i,n)=>{const t=st();t.v[i]=cap(t.v[i]+n,0,100)};
function answer(i){const q=Ds().state().q[0],s=q?.[1]==='tssc'&&by[q[2]],o=s?.o[i];if(!o)return;const t=st(),z=o[3]||{},w=words(s);Ds().state().q.shift();t.done.push(s.id);t.at[s.id]=rel();
 if(s.e!==undefined){if(z.tie)mv(s.e,z.tie);if(z.owe!==undefined)t.owe[s.e]=z.owe===0?0:cap(t.owe[s.e]+z.owe,-3,3)}if(z.all)[0,1,2].forEach(i=>mv(i,z.all));if(z.m==='turn')t.m.fall=0;else if(z.m)t.m[z.m]=Math.min(3,(t.m[z.m]||0)+1);
 const n=sumOf(s,z);if(n){S.cash+=n;Bk()?.line?.('etc',n);if(z.loan)t.loan={m:T().m+24,n};if(s.id==='b_loan')t.got=n;Ci()?.owe?.()}if(s.id==='b_due'&&n<0)delete t.loan;if(z.seed&&n>0&&!z.loan&&T().k)Ci()?.dirt?.(z.seed,n);if(z.seed)Ds().plant(Ds().state(),z.seed,Ds().yr(),z.as);
 const d=Mo().change(T().st,o[2]);Ds().state().moved=1;Ci()?.note(s.n);save();modal(s.n,`${J(z.seed?'flip':'echo')}${quote(w(o[1]))}${FX(d)}`,next())}
/* the first posting: three wishes, each with its chance */
const areaName=k=>Mk().AREA[k][0];
function posting(){const L=seat(T().f),u=tierOf(T().f)??2;modal('첫 근무지',`${J('season')}<p class="fi-lead">법원에서 봉투가 왔습니다. 처음 일할 곳을 적어 내랍니다. 떨어지면 빈자리가 있는 곳으로 가게 됩니다.</p><p class="qk-q">어디를 적을까요?</p><div class="qk-opts">${opt('tsSeat',0,'서울이요. 큰 사건을 많이 보고 싶어요')}${opt('tsSeat',1,u<=1?`${areaName(L[1][0])}이요. 학교 선배들이 많아요`:`${areaName(L[1][0])}요. 사건이 다양해요`)}${opt('tsSeat',2,'사람이 부족한 곳이면 어디든 가겠습니다','반드시 그 자리로 가요')}</div>`,'<span hidden></span>')}
function sit(i){const q=Ds().state().q[0];if(q?.[1]!=='tspost')return;const L=seat(T().f)[i];if(!L)return;const t=st(),w=T().w??={},s=seedOf(),ok=hash(s,'tsw',i)*100<L[1],far=Object.keys(Mk().AREA).filter(a=>!['seoul','gyeonggi'].includes(a)&&a!==areaOf(T().f)),to=ok&&L[0]!=='any'?L[0]:far[Math.floor(hash(s,'tsf')*far.length)];Ds().state().q.shift();w.court=to;t.first.court=to;if(i===2)t.m.far=1;const home=local(T().f,to),n=areaName(to),d=Mo().change(T().st,i===2?{heart:5,stress:4}:ok?{stress:-3}:{stress:6,insight:3});Ci()?.note(`${n}에서 첫 출근을 한 날`);save();
 modal(`첫 근무지 · ${n}`,`${J('order')}${quote(!ok?`명단에서 내 이름을 두 번 찾았습니다. 옆 칸에 ‘${n}’라고 적혀 있습니다. 짐을 싸다가 지도를 폈습니다.`:i===2?`담당자가 되물었습니다. “정말요?” 이튿날 전화로 고맙다고 했습니다. ${n}입니다.`:home?'첫날 복도에서 세 사람이 먼저 인사했습니다. 셋 다 학교 선배였습니다. 점심을 세 번 먹을 뻔했습니다.':`${n}에서 첫 출근을 했습니다. 책상 위 기록이 내 키만큼 쌓여 있었습니다.`)}<p class="cr-result">${home?'사람들이 먼저 말을 걸어요. 재판 때 한 가지를 더 확인할 수 있어요.':to==='seoul'?'고등법원으로 올라갈 때 서울에서 시작한 기록이 도움이 돼요.':'법원장을 정할 때 지역에서 시작한 기록이 도움이 돼요.'}</p>${FX(d)}`,next())}
/* the welcome in the first spring (high.js) */
function welcome(){const L=mine();if(L.length<3||st().hi)return Mo().openTale();modal('신입생 환영회',`${J('season')}<p class="fi-lead">학교 앞 식당 2층에 법학과 선배들이 모였습니다. 빈자리가 세 개 있습니다. 벽에는 선배들이 써 놓은 이름이 가득합니다.</p><div class="ts-three">${L.map(e=>`<div><img src="./art/people/${e.face(0)}.webp" alt=""><b>${esc(e.n)}</b><small>${e.up}년 선배</small></div>`).join('')}</div><p class="qk-q">누구 옆에 앉을까요?</p><div class="qk-opts">${opt('tsHi',0,`${L[0].n} 선배. 책을 펴 놓고 밥을 먹어요`)}${opt('tsHi',1,`${L[1].n} 선배. 다들 그 옆에서 웃어요`)}${opt('tsHi',2,`${L[2].n} 선배. 신입생 이름을 다 외웠어요`)}</div>`,'<span hidden></span>')}
function hi(i){const e=mine()[i],t=st();if(!e||t.hi||!T().pre)return;t.hi=1;mv(i,20);const d=Mo().change(T().st,[{law:3},{heart:3,stress:-3},{insight:3}][i]);if(i===1)S.cash+=10;save();modal(e.n,`${J('witness')}${quote([`${e.n} 선배가 시험 문제를 모은 공책을 빌려줬습니다. 표지에 이름이 넷 적혀 있고 내가 다섯 번째였습니다.`,`${e.n} 선배가 밥값을 내고 주머니에 차비까지 넣어 줬습니다. “나중에 네 후배한테 갚아.”`,`${e.n} 선배가 그날 온 신입생 서른 명을 한 명씩 소개해 줬습니다. 돌아올 때는 휴대폰에 번호가 서른 개 늘었습니다.`][i])}${FX(d)}`,'<button class="btn primary full" data-action="hsDone">첫 학기로 ▶</button>')}
/* the page: who people see before they know me */
const row=(k,v,a,b)=>`<details class="ts-row"><summary><small>${k}</small><b>${esc(v)}</b></summary><p class="up">${esc(a)}.</p><p class="down">${esc(b)}.</p></details>`;
function rows(){const f=T().f,u=tierOf(f),t=st(),o=[],i=inlaw(),h=T().k?.house??0,j=job();if(u!==null)o.push(row('학교',sch(),...SCH[u]));const a=fam();if(a!==null)o.push(row('집안',...FAM[a]));
 if(t.first?.k==='law'){const g=firmTier(t.first.firm)??1;o.push(row('첫 직장',t.first.firm!=null?RN.FIRM[t.first.firm][0]:'로펌',g>=2?'로펌이나 회사로 옮길 때 이름만으로 통해요':'작은 곳이라 처음부터 사건을 직접 맡았어요',g===3?'국선 일을 할 때는 큰 회사 편이었다는 말을 들어요':g===2?'일이 많아 처음 몇 해가 기억나지 않아요':'큰 로펌으로 옮길 때 조금 불리해요'))}
 else if(t.first?.k==='judge')o.push(row('첫 근무지',areaName(t.first.court||'seoul'),t.first.court==='seoul'?'고등법원으로 올라갈 때 도움이 돼요':'법원장을 정할 때 도움이 돼요',t.first.court==='seoul'?'지역 사정을 모른다는 말을 들어요':'서울 자리를 정할 때는 이름이 덜 알려져 있어요'));
 if(j==='judge')o.push(row('지금 일하는 곳',areaName(court()),local(f,court())?'학교 선배가 많고 사람들이 먼저 말을 걸어요':court()==='seoul'?'큰 사건과 기자가 모이는 곳이에요':'동네 사정을 가까이서 볼 수 있어요',local(f,court())?'아는 사람이 많아 부탁도 많아요':court()==='seoul'?'집값이 비싸고 눈에 띄기 어려워요':'아는 사람이 없는 데서 시작해요'));
 if(h>=3)o.push(row('사는 동네','비싼 동네','사무실을 열면 의뢰인이 주소부터 봐요','선거에 나가면 주소 얘기가 먼저 나와요'));if(i===2)o.push(row('배우자 집안','넉넉한 집','로펌이나 회사에서 소개를 받아요','대법관이 되려면 그 집안 회사까지 조사받아요'));return o.join('')}
const bond=v=>root.VerdictCircle?.level?.(v)||'',owes=n=>n<0?'내가 신세를 졌어요':n>0?'나에게 고마워해요':'';
const card=()=>{const t=st(),s=stage(rel()),L=mine();return `<h4>사람들이 먼저 보는 것</h4><div class="ts-rows">${rows()}</div>${L.length?`<h4>${esc(sch())} 선배</h4><div class="ts-three">${L.map((e,i)=>`<div><img src="./art/people/${e.face(s)}.webp" alt=""><b>${esc(e.n)}</b><small>${esc(e.post(s))}</small><small>${esc(bond(t.v[i]))}</small>${owes(t.owe[i])?`<small class="ts-owe">${owes(t.owe[i])}</small>`:''}</div>`).join('')}</div>`:''}`};
const title=q=>q[1]==='tspost'?'첫 근무지':by[q[2]]?.n||'소식',sub=q=>q[1]==='tspost'?'처음 일할 곳':({elder:'학교 선배',school:'학교 이름',fall:'학교 이름',rise:'실력으로',region:'일하는 지역',family:'집안',work:'첫 직장',town:'사는 동네',inlaw:'배우자 집안',rank:'자리',me:'학교 후배'}[by[q[2]]?.d]||'사람들');
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),f={tsPick:answer,tsSeat:sit,tsHi:hi}[el?.dataset.action];if(!f||el.disabled||!T()||S.ended)return before(e);e.preventDefault();f(+el.dataset.i)};
root.VerdictTies={...api,month,show,title,sub,welcome,card,forX,facts,mine,state:()=>S.turn?.ts||null,home:()=>!!T()&&!T().pre&&job()==='judge'&&local(T().f,court())};
})(typeof window!=='undefined'?window:globalThis);
