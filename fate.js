/* v16.6 the years that turn over (planner, 2026-12-29: "20년 잘살다가 투자한번으로 다날릴수도있고 로또가 되서 다른인생 살수도있고", "뒤로갈수록 재미가 떨어지면 안되니까").
 *   BIG  one large offer every six to nine years: a part, all of it, or the house as well. Its chance is on the button and it is not a fair bet
 *   LOW  what comes after losing most of what one had, by any road (this offer, a crash, a firm that closed): four chapters over three years
 *   WIN  what comes after a fortune, by any road (a first prize, a firm sold): five chapters over seven years, and another life if one wants it
 * Read by what the household is worth (market.js net), not by where the money came from. Saved in S.turn.tn. Pure rules first (tests/fate.test.cjs). */
(function(root){'use strict';
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));   // our house has its own words (birth.js)
const NODE=typeof module!=='undefined'&&module.exports,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
/* [id, first year, last year, [who, what they are, face], title, what is said, even chance, times, months, how it went, how it did not] */
const BIG=[
 ['drug',2014,2041,['권도형','제약 회사 이사','m2-12'],'마지막 시험','대학 선배의 동생이 제약 회사 서류를 들고 찾아왔습니다. 치매 약의 마지막 시험 결과가 여섯 달 뒤에 나온답니다. 투자 자리는 오늘까지만 비어 있답니다.‖얼마나 넣으시겠어요?',.3,3,6,'시험 결과가 아침 뉴스 첫 소식으로 나왔습니다. 환자 열 명 중 일곱 명이 가족의 이름을 다시 불렀답니다.','시험 결과가 금요일 저녁에 조용히 올라왔습니다. 약을 먹은 사람과 밀가루를 먹은 사람이 똑같았답니다.'],
 ['tower',2016,2050,['민경자','건물 여섯 채를 가진 사람','f3-5'],'법원 앞 건물','법원 앞 7층 건물이 급하게 나왔습니다. 소문난 건물 주인이 커피도 안 시키고 말합니다. “지하철 출구가 이 앞으로 나면 세 배예요. 안 나면 저도 몰라요.”‖같이 살래요?',.34,2.6,10,'지하철 출구 공사를 알리는 현수막이 건물 앞에 걸렸습니다. 1층에 들어오겠다는 가게가 열한 곳이었습니다.','지하철 출구는 길 건너편에 생겼습니다. 건물은 반년 넘게 비었고, 대출 이자가 건물값을 다 먹었습니다.'],
 ['coin',2017,2033,['표진우','컴퓨터 삼백 대를 돌리는 사람','m3-17'],'지하 2층의 기계들','지하 2층에 컴퓨터 삼백 대가 한꺼번에 돌아갑니다. 겨울인데 다들 반팔입니다. 사장이 새 코인이 곧 큰 거래소에 올라간다며 종이를 내밉니다.‖지금 들어오실래요?',.24,3.8,4,'새벽 네 시에 전화가 왔습니다. “올라갔어요!” 화면의 숫자가 읽기도 전에 바뀌었습니다.','거래소가 상장을 취소했습니다. 지하 2층에 다시 가 보니 문은 열려 있고 컴퓨터는 한 대도 없었습니다.'],
 ['island',2020,2050,['임세령','섬을 산 사람','f3-13'],'섬 하나','남쪽 바다 작은 섬에 호텔을 짓겠다는 사람이 배로 나를 데려왔습니다. 다리가 놓이면 차로 40분 거리가 된답니다. 다리 허가는 아직 안 났습니다.‖이 섬을 같이 사실래요?',.27,3.2,12,'다리를 놓는다는 결정이 났습니다. 섬에 처음 들어온 트럭이 시멘트를 싣고 있었습니다.','다리는 옆 섬에 놓이게 됐습니다. 호텔 자리에는 갈매기만 앉아 있습니다.'],
 ['robot',2027,2047,['서진혁','로봇 회사 대표','m2-15'],'밤에 달리는 로봇','로봇 회사 대표가 밤 열한 시에 나를 큰길로 불렀습니다. 허리 높이의 배달 로봇 마흔 대가 줄지어 신호를 기다립니다. 다음 달 정부 심사만 통과하면 전국을 달린답니다.‖심사 전에 투자하시겠어요?',.3,3,5,'심사에 통과했습니다. 새벽에 창문을 열었더니 로봇 한 대가 우리 집 앞에서 신호를 기다리고 있었습니다.','심사 날 로봇 한 대가 계단에서 굴렀습니다. 다치지는 않았지만 그 영상을 온 나라가 봤습니다.'],
 ['sleep',2031,2051,['남궁은','잠을 파는 의사','f3-11'],'네 시간이면 충분한 잠','네 시간만 자도 여덟 시간 잔 것처럼 일어나는 베개가 있답니다. 의사가 직접 써 보라며 하나를 내밉니다. 일주일을 써 보니 정말 개운했습니다.‖회사에 투자하시겠어요?',.28,3.3,7,'외국의 큰 회사가 그 베개를 통째로 사 갔습니다. 대표가 전화로 말했습니다. “이제 저도 좀 자려고요.”','베개를 석 달 쓴 사람들이 낮에 쓰러졌습니다. 회사는 베개를 모두 거둬들이고 문을 닫았습니다.'],
 ['moon',2035,2051,['에릭 문','달 광산 회사 부사장','m3-13'],'달에서 온 흙','유리병 안에 회색 흙이 한 숟갈 들어 있습니다. 달에서 가져온 흙이랍니다. 부사장이 다음 우주선이 1톤을 싣고 온다며 투자자 명단을 펼칩니다.‖명단에 이름을 올리시겠어요?',.16,5.6,9,'우주선이 바다에 무사히 떨어졌습니다. 건져 올린 통에는 회색 흙이 가득했습니다.','우주선은 달을 떠난 뒤 소식이 끊겼습니다. 유리병 속 흙은 아직 책상 위에 있습니다.'],
 ['memory',2038,2051,['유하람','기억을 옮기는 회사 대표','f3-14'],'잊지 않는 회사','부모님의 목소리와 버릇을 기계에 옮겨 주는 회사가 투자자를 찾습니다. 대표가 돌아가신 자기 어머니를 화면에 불러냅니다. 화면 속 어머니가 나에게 밥은 먹었냐고 묻습니다.‖이 회사에 투자하시겠어요?',.22,4.2,8,'신청한 사람이 첫날에만 구십만 명이었습니다. 대표의 어머니가 뉴스에 나와 인사했습니다.','허락 없이 옮겨진 사람들의 가족이 소송을 냈습니다. 법원은 모두 지우라고 했습니다.']];
const FIRST=96,gapOf=(seed,n)=>72+Math.floor(hash(seed,'tng',n)*36);
/* what one sees moves the chance a little; the price of it is always worse than fair */
const chance=(b,insight)=>cap(b[6]*(1+(insight-50)*.007),.1,.42);
const offer=(seed,y,done)=>{const L=BIG.filter(b=>y>=b[1]&&y<b[2]&&!done.includes(b[0]));return L.length?L[Math.floor(hash(seed,'tno',done.length,Math.floor(y))*L.length)][0]:null};
const REST=.08;                      // what comes back when it fails
/* a fall or a rise is read against the best and the lowest of the last two years. pay = a month's salary */
const LOWS=[2,7,16,32],WINS=[1,5,10,26,74];
const fell=(now,peak,pay)=>peak>pay*30&&now<peak*.4&&peak-now>pay*30;
const rose=(now,base,pay)=>now-base>pay*220&&now>Math.max(base,pay*20)*2.6;
/* chapters. {how}: a word for the road it came by. option: [label, answer, effects, {won: share of a month's pay, f: mark, go, away}] */
const LOW=[
 ['통장의 숫자','은행 앞 의자에 앉아 통장을 다시 폈습니다. 지금까지 모은 돈이 거의 없어졌습니다. 옆자리 사람이 번호표를 들고 일어섭니다.‖누구에게 먼저 말할까요?',
  [['같이 사는 식구에게 말한다‖frank','집에 가서 불을 켜지 않고 말했습니다. 한참 뒤에 “밥은 먹었어?”라는 말이 돌아왔습니다. 둘이 라면을 두 개 끓였습니다.',{heart:5,stress:-8},{f:'told'}],
   ['하늘이에게 전화한다‖ask','하늘이는 기사로 쓰지 않겠다고 먼저 말했습니다. 그러고는 자기가 날린 돈 얘기를 한 시간 했습니다. 나보다 많았습니다.',{heart:3,stress:-9},{f:'told'}],
   ['아무에게도 말하지 않는다‖hide','평소처럼 웃으며 저녁을 먹었습니다. 밤에 화장실에서 물을 틀어 놓고 한참 서 있었습니다.',{stress:9,insight:3},{f:'hid'}]]],
 ['값을 매기는 사람','중고 가게 주인이 우리 집을 돌며 물건마다 노란 종이를 붙입니다. 종이에는 값이 적혀 있습니다. 시계 앞에서 주인이 묻습니다.‖이것도 파실 거예요?',
  [['네, 다 가져가세요‖bold','트럭이 떠나고 나니 발소리가 울렸습니다. 벽에 액자가 있던 자리만 하얗습니다. 그 돈으로 석 달 치 이자를 냈습니다.',{stress:4,insight:3},{won:3,own:.9}],
   ['시계만은 안 팔게요‖care','시계를 빼고 받은 돈은 생각보다 적었습니다. 매일 아침 태엽을 감습니다. 그 시간만큼은 예전과 같습니다.',{heart:4,stress:-3},{won:1.6}],
   ['제가 직접 하나씩 팔아 볼게요‖goal','주말마다 물건 사진을 찍어 올렸습니다. 책상을 사 간 학생이 의자는 덤이냐고 물었습니다. 덤으로 줬습니다.',{heart:3,body:2,stress:2},{won:4,own:1.1}]]],
 ['먼저 온 전화','예전에 내가 밥을 자주 사던 친구에게 전화가 왔습니다. 소문을 들었답니다. 돌려받을 생각 없이 보낸 돈이 벌써 내 통장에 들어와 있습니다.‖이 돈을 어떻게 할까요?',
  [['고맙게 받고 꼭 갚겠다고 한다‖frank','차용증을 써서 사진으로 보냈습니다. 답장은 ‘글씨 여전하네’였습니다. 그 사진을 휴대폰 첫 화면에 넣어 뒀습니다.',{heart:6,stress:-9},{won:5,f:'owe'}],
   ['그대로 돌려보낸다‖rule','돈을 돌려보내자 다음 날 문 앞에 쌀 한 포대가 왔습니다. 그건 돌려보낼 수가 없었습니다.',{heart:4,stress:-2},{}],
   ['반만 받는다‖care','반을 받고 반을 돌려보냈습니다. 친구가 “너는 이럴 때도 계산을 하냐”며 웃었습니다. 나도 오랜만에 웃었습니다.',{heart:5,insight:2,stress:-6},{won:2.5,f:'owe'}]]],
 ['다시 쌓이는 숫자',f=>`돈을 잃은 지 세 해가 다 됐습니다. ${f.told?'그날 저녁 라면을 같이 먹었던 사람이':f.hid?'아무것도 모르던 식구가':'동네 은행 직원이'} 새로 만든 통장을 내밉니다. 첫 줄에 십만 원이 찍혀 있습니다.‖다음 줄에는 뭐라고 적힐까요?`,
  [['달마다 조금씩 모은다‖goal','월급날마다 한 줄씩 늘었습니다. 숫자는 작았지만 이번에는 줄어든 적이 없습니다.',{insight:5,stress:-10},{won:4,f:'back'}],
   ['돈 잃은 얘기를 글로 쓴다‖frank','신문에 여섯 번 실린 글의 제목은 ‘나는 이렇게 다 잃었다’였습니다. 편지가 이백 통 왔습니다. 절반은 자기도 그랬다는 얘기였습니다.',{fame:8,heart:4,stress:-6},{won:7,f:'back'}],
   ['잃은 돈은 이제 세지 않는다‖ease','서랍 속 예전 통장을 가위로 잘랐습니다. 자르고 나니 배가 고팠습니다. 국밥을 특으로 시켰습니다.',{stress:-18,heart:3},{f:'back'}]]]];
const WIN=[
 ['잠이 안 오는 밤',f=>`${f.how==='lotto'?'복권을 끼워 둔 책을 밤새 세 번 꺼내 봤습니다.':'통장 앱을 밤새 여섯 번 열어 봤습니다.'} 몇십 년을 모아도 못 모을 돈입니다. 창밖이 밝아 옵니다.‖누구에게 말할까요?`,
  [['제일 가까운 사람에게만 말한다‖frank','말을 꺼내자 농담인 줄 알았답니다. 화면을 보여 주자 둘 다 말이 없어졌습니다. 그날은 아침으로 김밥을 먹었습니다.',{heart:5,stress:-6},{f:'told'}],
   ['아무에게도 말하지 않는다‖hide','출근해서 평소처럼 커피를 뽑았습니다. 거스름돈 이백 원을 챙기다가 혼자 웃었습니다.',{insight:4,stress:5},{f:'hid'}],
   ['가족을 모두 불러 말한다‖care','다들 울다가 웃었습니다. 저녁이 되기 전에 사촌에게 전화가 왔습니다. 말한 적이 없는 사촌입니다.',{heart:6,stress:4},{f:'loud'}]]],
 ['모르는 번호 열네 통',f=>`${f.loud?'소문은 하루 만에 퍼졌습니다.':f.hid?'아무에게도 말하지 않았는데 소문이 났습니다.':'한 사람에게만 말했는데 소문이 났습니다.'} 휴대폰에 모르는 번호가 열네 개 찍혀 있습니다. 문 앞에는 초등학교 동창이라는 사람이 서 있습니다.‖찾아온 사람들을 어떻게 할까요?`,
  [['정말 급한 사람만 돕는다‖check','사정을 하나씩 확인했습니다. 열네 명 중 정말 급한 사람은 둘이었습니다. 한 명은 병원비, 한 명은 등록금이었습니다.',{heart:7,insight:5,stress:4},{won:-12}],
   ['번호를 바꾸고 이사한다‖hide','새 번호를 아는 사람은 여섯 명입니다. 휴대폰이 조용해지자 정작 연락하던 친구도 한 명 끊겼습니다.',{stress:-7,heart:-2},{won:-5}],
   ['모두에게 안 된다고 말한다‖rule','똑같은 답을 열네 번 했습니다. 열세 명은 화를 냈고 한 명은 물어봐서 미안하다고 했습니다. 그 한 명에게는 밥을 샀습니다.',{law:3,stress:6,insight:2},{}]]],
 ['내일도 출근할까','알람이 여섯 시 반에 울립니다. 이제 돈 때문에 일하지 않아도 됩니다. 끄고 누워서 천장을 봅니다.‖앞으로 어떻게 살까요?',
  [['하던 일을 그대로 한다‖rule','평소와 같은 지하철을 탔습니다. 달라진 건 점심을 고를 때 값을 안 본다는 것뿐이었습니다. 그래도 늘 먹던 걸 시켰습니다.',{law:4,stress:-6},{f:'stay'}],
   ['돈 없는 사람을 돕는 재단을 만든다‖care','재단 이름을 짓는 데 두 달이 걸렸습니다. 내 이름은 넣지 않았습니다. 첫 신청서는 삐뚤빼뚤한 글씨로 왔습니다.',{heart:9,fame:7,stress:3},{share:.3,f:'found'}],
   ['반년 동안 쉬면서 여행한다‖ease','배낭 하나로 열한 나라를 다녔습니다. 넉 달째에는 재판 기록이 그리워졌습니다. 다섯 달째에 비행기표를 샀습니다.',{stress:-32,body:5,insight:4,law:-3},{won:-14,f:'roam'}],
   ['국선변호사가 되어 변호만 한다‖goal','명함이 바뀌었습니다. 월급은 줄었지만 이제 사건을 돈으로 고를 일이 없습니다. 첫 의뢰인이 물었습니다. “변호사님은 왜 이런 일을 하세요?”',{heart:8,stress:-6},{go:'pub',f:'pub'}]]],
 ['두 해 뒤',f=>f.found?'재단에서 첫해에 도운 사람들이 모였습니다. 스물세 명입니다. 사회자가 갑자기 나에게 한마디 해 달라고 합니다.‖뭐라고 말할까요?':f.pub?'내가 변호한 사람이 무죄를 받았습니다. 법원 앞에서 그 사람이 귤 한 봉지를 건넵니다. 변호사비 대신이랍니다.‖귤을 받을까요?':f.roam?'여행에서 만난 사람이 한국에 왔습니다. 섬에서 배를 놓쳤을 때 재워 준 사람입니다. 우리 집을 한참 둘러봅니다.‖어디에 데려갈까요?':'점심시간에 새로 온 직원이 묻습니다. “돈이 그렇게 많으시다면서 왜 계속 나오세요?” 다들 숟가락을 멈춥니다.‖뭐라고 답할까요?',
  [[f=>f.found?'이름을 한 명씩 부른다‖care':f.pub?'하나만 까서 나눠 먹는다‖care':f.roam?'엄마 분식집이 있던 골목에 간다‖care':'여기 밥이 맛있어서요‖ease',f=>f.found?'스물세 명의 이름을 외워 갔습니다. 열아홉 번째에서 막히자 그 사람이 스스로 이름을 말했습니다. 다들 박수를 쳤습니다.':f.pub?'법원 계단에 앉아 귤을 나눠 먹었습니다. 그 사람은 껍질을 주머니에 넣어 갔습니다. 쓰레기통이 바로 옆에 있었는데도요.':f.roam?'골목에서 떡\u2060볶이를 먹던 그 사람이 물었습니다. “이렇게 맛있는데 왜 그 섬까지 왔어요?”':'다들 웃었고 식당 아주머니가 반찬을 하나 더 줬습니다. 그날부터 직원들이 내 앞자리에 앉습니다.',{heart:7,stress:-10},{}],
   [f=>f.found?'짧게 고맙다고만 한다‖ease':f.pub?'받을 수 없다고 설명한다‖rule':f.roam?'우리 집에서 재워 준다‖goal':'일하는 게 좋아서요‖frank',f=>f.found?'“와 주셔서 고맙습니다.” 그 말이 전부였는데 맨 뒤에서 누가 울었습니다.':f.pub?'규정을 설명하자 그 사람이 고개를 끄덕이고 귤을 경비 아저씨에게 줬습니다. 아저씨가 나에게 하나를 줬습니다.':f.roam?'빌려준 이불을 갚는 데 두 해가 걸렸습니다. 그 사람은 침대를 두고 마루에서 잤습니다. 그게 편하답니다.':'말하고 나니 정말 그랬습니다. 직원이 자기는 아직 잘 모르겠다고 했습니다. 나도 그 나이에는 그랬습니다.',{insight:5,law:2,stress:-7},{}],
   [f=>f.found?'내가 돈을 번 얘기를 사실대로 한다‖frank':f.pub?'귤값을 내고 산다‖gain':f.roam?'제일 비싼 식당에 간다‖gain':'집에 있으면 심심해서요‖hide',f=>f.found?'운이 좋았다고 말했습니다. 여러분은 운이 나빴을 뿐이라고도 했습니다. 다음 날 신문에 그 말이 실렸습니다.':f.pub?'귤 한 봉지 값으로 오천 원을 냈습니다. 그 사람은 거스름돈 이천 원을 끝까지 돌려줬습니다.':f.roam?'그 사람은 포크를 네 개나 보고 웃었습니다. 나오는 길에 둘이 컵라면을 먹었습니다.':'그 말에 다들 웃었습니다. 저녁에 집에 가 보니 정말 심심했습니다.',{fame:5,heart:3,stress:-6},{}]]],
 ['그 돈은 어디로 갔을까',f=>`큰돈이 생긴 지 여섯 해가 지났습니다. ${f.kept?'통장에는 아직 그때보다 큰 숫자가 찍혀 있습니다.':'통장에 남은 돈은 그때의 절반도 안 됩니다.'} 책장을 정리하다가 그해에 쓴 수첩이 나왔습니다. 첫 장에 ‘변하지 말자’라고 적혀 있습니다.‖수첩을 어떻게 할까요?`,
  [['끝까지 읽어 본다‖check',f=>f.kept?'수첩에는 그해에 거절한 사람들의 이름이 있었습니다. 한 명에게 오랜만에 전화를 걸었습니다.':'어디에 얼마를 썼는지 다 적혀 있었습니다. 잘 썼다 싶은 줄에 동그라미를 쳤습니다. 여섯 개였습니다.',{insight:7,stress:-4},{}],
   ['그 밑에 한 줄을 더 쓴다‖goal',f=>f.kept?'‘변했다. 그래도 아침은 먹는다.’라고 썼습니다. 쓰고 보니 나쁘지 않았습니다.':'‘다 썼다. 후회는 세 번 했다.’라고 썼습니다. 세 번이면 적은 편입니다.',{heart:6,stress:-10},{}],
   ['제일 가까운 사람에게 보여 준다‖frank','한 장씩 넘기던 사람이 말했습니다. “너 안 변했어. 글씨는 더 못 쓰네.” 둘이 한참 웃었습니다.',{heart:8,stress:-14},{}]]]];
const val=(x,f)=>typeof x==='function'?x(f):x;
const api={BIG,LOW,WIN,LOWS,WINS,FIRST,REST,gapOf,chance,offer,fell,rose,val,hash,cap};
if(NODE){module.exports=api;return}
/* ================= the life ================= */
const T=()=>S.turn,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,Ci=()=>root.VerdictCircle,Bk=()=>root.VerdictBook,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=()=>T().tn??={at:FIRST,done:[],hist:[],low:null,win:null,on:null,f:{}},seed=()=>Ds().state().seed??1,rel=()=>T().m-(T().m0||0),pay=()=>S.salary||340,won=n=>Mk().won(Math.round(n)),yr=()=>Mk().year();
const push=(...q)=>Ds().state().q.push(['c',...q]),J=k=>`<i data-juice="${k}" hidden></i>`,quote=x=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(x)}</blockquote>`,FX=d=>`<p class="mo-fx">${Mo().FXhtml(d)}</p>`;
const opt=(i,l,b='',dis)=>`<button class="qk-opt" style="--i:${i}" data-action="tnPick" data-i="${i}" ${dis?'disabled data-why="지금은 넣을 돈이 모자라요."':''}><span><span>${esc(l)}</span>${b?`<b>${b}</b>`:''}</span></button>`;
const next=()=>`<button class="btn primary full" data-action="dsNext">${Ds().pending()?'계속 ▶':Ds().out()?'돌아가기 ▶':'집무실로 ▶'}</button>`;
const line=n=>{S.cash+=n;Bk()?.line?.('inv',n);Ci()?.owe?.()};
/* what can be put in: a third of the purse, all of the purse, or everything that can be sold and what the bank lends on the house */
const shares=()=>{const W=T().w||{};return Object.keys(W.co||{}).filter(id=>!(W.co[id].lk>yr())&&root.VerdictBourse?.net1?.(id)>0)};
const sums=()=>{const h=Math.max(0,Mk().have()),sh=shares().reduce((a,id)=>a+root.VerdictBourse.net1(id,.98),0),home=Mk().equity?.()||0,loan=Math.round(home*.4);return {third:Math.round(h/3),all:h,every:Math.round(h+sh+loan),loan,sh}};
const wed=()=>!!T().l?.wed||!!T().f.married||!!T().k?.child;
/* what an answer brings: a share of the purse, so many months' pay, or what the things in the house fetch if that is more */
const worth=(c,x)=>x.share?-Math.round(Math.max(0,S.cash)*x.share):x.won?Math.round(Math.max(x.won*pay(),x.own?(Mk().ownWorth?.()||0)*x.own:0)):0;
function month(m){if(S.ended||T().pre)return;{const t=R();if(t.owe&&m>=t.owe.m){const n=t.owe.n;delete t.owe;S.cash-=n;Bk()?.line?.('etc',-n);Ci()?.owe?.();Ci()?.note('어려울 때 받은 돈을 갚은 날');toast(`친구에게 빌린 ${won(n)}을 갚았어요`)}}const t=R(),q=Ds().state().q,now=Mk().net(),p=pay(),busy=q.some(x=>/^tn/.test(x[1]));
 if(t.on&&m>=t.on.m&&!busy)return push('tnend');
 if(m%3===0){t.hist.push(Math.round(now));if(t.hist.length>9)t.hist.shift()}
 /* one story at a time; the other may begin once this one is told */
 if(t.low){if(m-t.low.m>=LOWS[t.low.s]&&!busy)push('tnlow')}else if(t.win){if(m-t.win.m>=WINS[t.win.s]&&!busy)push('tnwin')}
 else if(!t.on&&t.hist.length>2){const peak=Math.max(...t.hist),base=Math.min(...t.hist);
  if(fell(now,peak,p)&&(t.nl||0)<2){t.low={m,s:0};t.nl=(t.nl||0)+1;t.f={};t.hist=[Math.round(now)]}
  else if(rose(now,base,p)&&(t.nw||0)<2||T().luck){t.win={m,s:0,a:now};t.nw=(t.nw||0)+1;t.f={how:T().luck||'inv'};T().luck=null;t.hist=[Math.round(now)]}}
 if(!t.on&&!t.low&&!busy&&rel()>=t.at&&!T().w?.reh&&Mk().have()>=p*6){const id=offer(seed(),yr(),t.done);t.at=rel()+gapOf(seed(),t.done.length);if(id){t.done.push(id);push('tnbig',id)}}}
const bigOf=id=>BIG.find(b=>b[0]===id),face=w=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${w[2]}.webp" alt=""></span><div><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div>`,skip=()=>{Ds().state().q.shift();save();return Ds().next()};
const chap=()=>{const t=R(),q=Ds().state().q[0]?.[1],w=q==='tnlow'?t.low:t.win;return w&&(q==='tnlow'?LOW:WIN)[w.s]};
const pal=x=>T().k?.gone?.haneul?String(x).replace(/하늘이(?=[는에])/g,'동기'):x;
const flags=()=>{const t=R();return {...t.f,kept:!!t.win&&Mk().net()>=t.win.a*.5}};
const optsOf=(c,f)=>c[2].map((o,i)=>[o,i]).filter(([o])=>!o[3]?.go||!['pub','cons'].includes(Ds().out()?.k)&&!(Ds().out()?.k==='pol'&&Ds().out().r>=1));
function show(q){const t=R();
 if(q[1]==='tnbig'){const b=bigOf(q[2]);if(!b||t.on)return skip();const s=ui.tnS=sums(),p=chance(b,T().st.insight),owns=s.loan>0;
  return modal(b[4],`${J('witness')}${face(b[3])}<p class="fi-lead">${esc(b[5])}</p><p class="small tn-odds">잘되면 ${b[8]}달 뒤에 ${b[7]}배가 돼요. 안 되면 거의 다 잃어요.</p><div class="qk-opts">${opt(0,'통장의 3분의 1만 넣을게요‖check',won(s.third),s.third<100)}${opt(1,'통장에 있는 돈을 다 넣을게요‖bold',won(s.all),s.all<100)}${s.every>s.all*1.1?opt(2,owns?'주식도 팔고 집도 맡기고 다 넣을게요‖goal':'주식까지 팔아서 다 넣을게요‖goal',`${won(s.every)}${owns?` · 이 가운데 ${won(s.loan)}은 집 대출이에요`:''}`):''}${opt(3,'이번에는 안 할게요‖ease')}</div>`,'<span hidden></span>')}
 if(q[1]==='tnend'){const g=t.on,b=g&&bigOf(g.id);if(!b)return skip();Ds().state().q.shift();const ok=hash(seed(),'tne',g.id,g.m)<g.p,v=Math.round(g.a*(ok?b[7]:REST));t.on=null;line(v);const d=Mo().change(T().st,ok?{stress:-14,fame:3}:{stress:g.k===0?8:20,insight:5});Ci()?.note(ok?`${b[4]}에 건 돈이 ${b[7]}배가 된 날`:`${b[4]}에 건 돈을 잃은 날`);save();
  return modal(b[4],`${J(ok?'verdict':'flip')}${quote(b[ok?9:10])}<p class="cr-result">${won(g.a)}이 ${won(v)}이 됐습니다.${(n=>g.loan&&n>0?` 집 대출은 ${won(n)} 남아 있습니다.`:'')((T().w?.homes||[]).reduce((a,h)=>a+(h.d==='buy'?h.l:0),0))}</p>${FX(d)}`,next())}
 const c=chap();if(!c)return skip();const f=flags();
 modal(c[0],`${J('witness')}<p class="fi-lead">${esc(val(c[1],f))}</p><div class="qk-opts">${optsOf(c,f).map(([o,i])=>{const x=o[3]||{},n=worth(c,x),l=c===LOW[0]&&i===0&&!wed()?'동생에게 말한다‖frank':pal(val(o[0],f));return opt(i,l,x.go?'지금 자리를 그만둬요':n<0?`${won(-n)}을 써요`:n?x.f==='owe'?`${won(n)}을 빌려요 · 2년 뒤에 갚아요`:`${won(n)}이 들어와요`:'')}).join('')}</div>`,'<span hidden></span>')}
function pick(i){const q=Ds().state().q[0],t=R();if(!/^tn/.test(q?.[1]||''))return;
 if(q[1]==='tnbig'){const b=bigOf(q[2]),s=ui.tnS||sums();Ds().state().q.shift();if(i===3){const d=Mo().change(T().st,{stress:-3,insight:2});save();return modal(b[4],`${J('echo')}${quote('명함만 받아 서랍에 넣었습니다. 몇 달 뒤 그 이름을 뉴스에서 찾아보게 될 것 같습니다.')}${FX(d)}`,next())}
  const a=[s.third,s.all,s.every][i];if(!(a>=100)||i<2&&a>Mk().have()){save();return Ds().next()}
  if(i===2)for(const id of shares()){const g=root.VerdictBourse.net1(id,.98);delete T().w.co[id];S.cash+=g}
  t.on={id:b[0],a,k:i,p:chance(b,T().st.insight),m:T().m+b[8],loan:i===2?s.loan:0};
  /* what is lent on a house stands against that house, not in the overdraft: it is not sold before the answer is known */
  if(i===2&&s.loan>0){let left=s.loan;const L=T().w.homes.filter(h=>h.d==='buy'&&!h.up).sort((x,y)=>Mk().equityOf(y)-Mk().equityOf(x));for(const h of L){const n=Math.min(left,Math.round(Mk().equityOf(h)*.4)+1);h.l+=n;left-=n;S.cash+=n;Bk()?.line?.('loan',n);if(left<=0)break}}line(-a);const d=Mo().change(T().st,{stress:[3,8,14][i]});save();
  return modal(b[4],`${J('order')}${quote(['계약서에 이름을 쓰는 데 3초가 걸렸습니다. 나오면서 계산기를 한 번 더 두드려 봤습니다.','통장에 0이 하나만 남았습니다. 돌아오는 길에 버스비를 내면서 그걸 알았습니다.','도장을 여섯 번 찍었습니다. 마지막 도장은 집 서류였습니다. 손에 묻은 인주가 저녁까지 안 지워졌습니다.'][i])}<p class="small">${b[8]}달 뒤에 결과가 나와요.</p>${FX(d)}`,next())}
 const c=chap(),o=c?.[2][i],low=q[1]==='tnlow';if(!o)return;const f=flags(),x=o[3]||{},w=low?t.low:t.win,n=worth(c,x);if(x.own&&T().w){T().w.own=[];T().w.on={}}if(x.f==='owe')t.owe={m:T().m+24,n};
 let say=pal(val(o[1],f));if(low&&w.s===0&&i===0&&!wed())say='동생이 한참 말이 없다가 물었습니다. “밥은 먹었어?” 그날 저녁 동생이 라면 두 개를 들고 왔습니다.';
 Ds().state().q.shift();if(n){S.cash+=n;Bk()?.line?.('etc',n);Ci()?.owe?.()}if(x.f)t.f[x.f]=1;w.s++;if(w.s>=(low?LOW:WIN).length){if(low)t.low=null;else t.win=null}
 const d=Mo().change(T().st,o[2]);Ci()?.note(c[0]==='내일도 출근할까'?String(val(o[0],f)).replace(/‖.*$/,'')+'고 정한 날':c[0]);if(x.go)Ds().go(x.go);save();modal(c[0],`${J(x.go?'season':'echo')}${quote(say)}${FX(d)}`,next())}
const title=q=>q[1]==='tnbig'||q[1]==='tnend'?bigOf(q[2]||R().on?.id)?.[4]||'큰 투자':(q[1]==='tnlow'?LOW[R().low?.s]:WIN[R().win?.s])?.[0]||'소식',sub=q=>({tnbig:'큰 제안',tnend:'결과가 나왔어요',tnlow:'돈을 잃은 뒤',tnwin:'큰돈이 생긴 뒤'}[q[1]]);
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]');if(el?.dataset.action!=='tnPick'||el.disabled||!T()||S.ended)return before(e);e.preventDefault();pick(+el.dataset.i)};
root.VerdictFate={...api,month,show,title,sub,state:()=>S.turn?.tn||null,sums};
})(typeof window!=='undefined'?window:globalThis);
