/* v16.1 the machine that writes, and a company of one's own (planner: "Ai열풍 … 고인물이될건지 ai를 활용할지 그걸 활용해서 어플을 만들지, 돈이 많으면 법률 지식으로 사업체를").
 *  WAVE  nine days on which the work changes, each with three ways: u use it · o do it the old way · m make something of it. No way is called right:
 *        a user is quick and may one day hand in what nobody checked; the old way is slow and is asked for when the machine is wrong
 *  BIZ   five companies a lawyer can start; a judge or a prosecutor may not hold one (국가공무원법: no second job)
 *  EVENT what happens to a company: twice a year at most, three ways
 * Pure rules first (tests/wave.test.cjs). Saved in S.turn.ai = {u,o,m,n} and S.turn.bz = {k,a,v,q,m,at,done,sum,n} */
(root=>{'use strict';
const NODE=typeof module!=='undefined'&&module.exports,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const WAVE=[
 [2023.2,'세 문장짜리 서면',['막내 직원','노트북을 든','f1-1'],'막내가 노트북을 돌려 보여 줍니다. “세 문장만 쳤는데 서면이 나왔어요.” 읽어 보니 그럴듯합니다. 근거로 든 판결을 찾아봤습니다. 세상에 없는 판결입니다.',
  ['u','어디까지 믿을 수 있는지 하나씩 시험해 본다','열 개를 시켰더니 일곱은 맞고 셋은 지어냈습니다. 셋이 제일 자신 있게 쓰여 있었습니다. 그 뒤로 뭘 시키고 뭘 안 시킬지 알게 됐습니다.',{insight:5,law:2}],['o','종이와 연필로 돌아간다','노트북을 덮고 판결집을 폈습니다. 막내가 물었습니다. “그거 몇 년도 거예요?” 막내보다 나이가 많았습니다.',{law:5}],['m','없는 판결을 잡아내는 표를 만든다','엑셀 한 장이었습니다. 옆 사무실에서 달랍니다. 그 옆 사무실에서도 달랍니다.',{insight:4,fame:3,stress:3}]],
 [2024.3,'새벽의 답장',['상담 게시판','대기 0명','img:evidence-phone'],'예전에는 상담하러 온 사람이 먼저 물었습니다. 요즘은 먼저 말합니다. “AI가 그러는데 제가 이긴대요.” 화면을 보여 줍니다. 반은 맞습니다.',
  ['u','같은 화면을 펴 놓고 틀린 반을 짚어 준다','20분 걸리던 상담이 8분이 됐습니다. 그 사람이 말했습니다. “그럼 이건 왜 틀렸는지 저는 어떻게 알아요?” 그래서 사람이 있는 거라고 했습니다.',{insight:4,heart:2}],['o','화면은 덮고 처음부터 듣는다','한 시간이 걸렸습니다. 화면에는 없던 얘기가 41분째에 나왔습니다.',{heart:6,stress:2}],['m','사람들이 자주 틀리는 질문을 모은다','석 달 동안 사백 개가 모였습니다. 다들 같은 데서 틀립니다. 공책 이름을 ‘같은 데’라고 지었습니다.',{insight:4,law:2}]],
 [2025.4,'줄어든 책상',['사무실 총무','빈 책상 두 개','m2-7'],'신입을 뽑던 자리에 올해는 공고가 안 났습니다. 총무가 말합니다. “기계가 하는 일은 기계가 하고요.” 작년 신입이 옆에서 듣고 있습니다.',
  ['u','신입에게 기계를 부리는 일을 맡긴다','신입 하나가 셋이 하던 일을 했습니다. 셋이 하던 야근도 혼자 했습니다. 야근부터 줄여 줬습니다.',{insight:4,heart:2,stress:2}],['o','하던 대로 사람을 뽑자고 한다','회의가 길어졌습니다. 한 명을 뽑았습니다. 첫날 그 사람이 복사기 뒤에서 십 년 묵은 기록을 찾아냈습니다.',{heart:6,fame:-1}],['m','신입과 저녁마다 뭘 만들어 본다','둘이서 그린 화면이 냅킨 열두 장이었습니다. 열한 장은 버렸습니다. 한 장이 벽에 붙어 있습니다.',{insight:5,stress:4}]],
 [2027,'눌러 주기만 하면',['결재 화면','확인 단추 하나','img:evidence-docs'],'기계가 다 써 놓고 확인만 누르랍니다. 하루에 마흔 번 누릅니다. 서른아홉 번째에 손가락이 먼저 눌렀습니다. 무슨 내용이었는지 기억나지 않습니다.',
  ['u','열 번에 한 번은 기계를 끄고 쓴다','넉 달째에 기계가 놓친 걸 하나 찾았습니다. 날짜였습니다. 하루 차이로 사람 하나가 집에 갔습니다.',{insight:5,law:3}],['o','단추를 안 쓰겠다고 적어 낸다','‘이유: 내 이름이 들어가서.’ 위에서 웃었답니다. 웃은 사람이 이듬해 그 단추 때문에 사과했습니다.',{law:4,heart:2,stress:4}],['m','왜 그렇게 썼는지 말하게 만드는 단추를 넣는다','‘근거 보기’ 단추였습니다. 다들 그것만 누릅니다. 기계가 가끔 ‘모르겠습니다’라고 합니다. 제일 마음에 드는 답입니다.',{insight:5,fame:3,stress:4}]],
 [2029.5,'목소리 하나',['전화기 너머','엄마 목소리','f2-7'],'전화가 왔습니다. 엄마 목소리입니다. 급하게 돈이 필요하답니다. 말투도 숨소리도 똑같습니다. 그런데 엄마는 돈 얘기를 할 때 꼭 밥부터 묻습니다.',
  ['u','목소리를 녹음해 기계에게 맞혀 보게 한다','‘사람 아님 93%.’ 나머지 7퍼센트 때문에 엄마에게 전화했습니다. “밥은 먹었니.” 100퍼센트였습니다.',{insight:5,stress:3}],['o','오늘 반찬이 뭐였냐고 묻는다','전화가 끊겼습니다. 저녁에 진짜 엄마에게 말했더니 엄마가 말했습니다. “오징어였다.”',{heart:5,insight:3}],['m','동네 어르신들에게 확인하는 말을 만들어 드린다','집집마다 암호가 생겼습니다. 어느 집은 ‘고등어’, 어느 집은 ‘미안해’입니다. 그달에 셋이 안 속았습니다.',{heart:6,fame:4}]],
 [2032,'기계가 증인석에',['법정 모니터','녹색 불','img:courtroom'],'기계가 증거가 됐습니다. ‘이 사람이 다시 죄를 지을 확률 71%.’ 다들 숫자를 받아 적습니다. 71이 어떻게 나왔는지는 아무도 모릅니다. 만든 회사도 모른답니다.',
  ['u','숫자를 넣어 보며 언제 바뀌는지 찾는다','집 주소를 바꾸자 71이 44가 됐습니다. 그 종이 한 장이 전국을 돌았습니다.',{insight:7,fame:4,stress:4}],['o','숫자 말고 사람을 불러 묻는다','그 사람이 말했습니다. “저를 물어봐 주신 건 처음이에요.” 71보다 긴 얘기였습니다.',{heart:7,law:2}],['m','근거를 못 대는 숫자는 못 쓰게 하는 글을 쓴다','석 장이었습니다. 반년 뒤 그 석 장이 법 한 줄이 됐습니다. 내 이름은 안 들어갔습니다.',{law:7,fame:3}]],
 [2036,'사람이 해 주세요',['창구의 할머니','번호표 12번','f3-4'],'창구가 전부 화면으로 바뀌었습니다. 할머니가 화면에 대고 말합니다. “사람이 해 주세요.” 화면이 상냥하게 대답합니다. “무엇을 도와드릴까요.” 네 번째입니다.',
  ['u','화면이 하는 말을 쉬운 말로 고쳐 준다','‘인증 수단’을 ‘본인인지 보는 방법’으로 바꿨습니다. 서른 줄을 고쳤습니다. 줄이 반으로 줄었습니다.',{insight:4,heart:4}],['o','옆에 의자를 놓고 앉는다','그날부터 화요일마다 앉습니다. 다들 화요일에 옵니다.',{heart:7,stress:-4}],['m','전화 한 통으로 되는 길을 만들자고 한다','‘0번을 누르면 사람.’ 두 해 걸렸습니다. 제일 많이 눌리는 번호가 됐습니다.',{heart:5,fame:4,stress:3}]],
 [2041,'나보다 나를 아는',['새 비서','이름은 모모','img:evidence-phone'],'비서 기계가 내 판단을 전부 배웠답니다. 내일 결정할 사건을 물어봤습니다. 내가 생각한 것과 똑같이 답합니다. 이유까지요. 기분이 이상합니다.',
  ['u','내가 틀렸던 때를 물어본다','열한 번을 짚었습니다. 아홉 번은 나도 아는 거였습니다. 두 번 때문에 잠을 못 잤습니다.',{insight:7,stress:5}],['o','이름만 지어 주고 끈다','저녁마다 불만 켜 놓습니다. 대답은 안 듣습니다. 누가 있는 것 같아서 좋습니다.',{stress:-10,heart:3}],['m','나 같은 사람이 없는 동네로 보낸다','섬 세 곳에 한 대씩 갔습니다. 섬에서 편지가 왔습니다. ‘말투가 좀 딱딱하네요.’',{heart:6,fame:4}]],
 [2047,'연필 한 자루',['마지막 연수','신입 서른 명','f1-7'],'신입들이 묻습니다. “선배님은 기계 없을 때 어떻게 하셨어요?” 서른 명이 아무도 농담으로 묻지 않습니다. 가방에 연필이 한 자루 있습니다.',
  ['u','기계를 켜 놓고 틀리게 하는 법을 가르친다','다들 처음으로 기계에게 이겼습니다. 한 시간 동안 웃음소리가 났습니다.',{insight:5,heart:4}],['o','연필로 한 장 써 보라고 한다','손이 아프답니다. 한 명이 다 쓰고 말했습니다. “이거, 제 말이네요.”',{heart:6,law:3}],['m','오늘 물어본 걸 책으로 묶어 준다','질문이 서른 개였습니다. 제목은 ‘기계 없을 때’. 다음 해 신입이 그 책을 기계에게 읽히고 있었습니다.',{law:4,fame:4}]]
];
/* [name, what it is, 만 원 of 2026 to start, first year, skill, month return on value, who] */
const BIZ={
 edu:['법 강의 채널','카메라 한 대와 칠판. 어려운 말을 쉽게 풀어요',2500,2014,'fame',.020],
 app:['계약서 읽는 앱','사진을 찍으면 위험한 줄에 빨간 줄이 그어져요',6000,2023.5,'insight',.022],
 fix:['다툼 말리는 회사','재판까지 가기 전에 온라인으로 중간을 찾아요',12000,2018,'heart',.018],
 chain:['동네 법률 가게','전국 골목에 같은 간판. 상담료가 적혀 있어요',35000,2016,'law',.017],
 trust:['상속·노후 맡는 회사','돌아가신 뒤까지 약속을 지키는 회사예요',90000,2020,'law',.015]};
const need=b=>40;
const holder=job=>['law','solo','pub','corp','prof'].includes(job);
/* a month: what it is worth and what is left over. q 0..100 how well it is run */
const pass=(v,q,base,seed,m)=>{const g=(q-60)*.00013+(hash(seed,'bz',m)-.5)*.13+(hash(seed,'by',Math.floor(m/18))-.5)*.045;return {v:Math.max(0,v*(1+g)),p:v*base*(q-40)/110}};
const start=(st,k,ai)=>cap(34+(st[BIZ[k][4]]||0)*.28+(k==='app'?((ai?.u||0)+(ai?.m||0)*2)*2:0),30,66);
/* [title, text, [label, result, quality, value ×, months of profit (cost), stats, chance?] ×3]. chance: [p, text when it fails, quality, value ×] */
const EVENT=[
 ['별 하나','첫 손님 후기가 별 하나입니다. ‘전화를 안 받음.’ 전화 받는 사람이 없습니다. 내가 받아야 했습니다.',['전화 받는 사람을 뽑는다','첫 주에 이백 통을 받았습니다. 목소리가 쉬었는데도 웃었습니다. 별이 넷이 됐습니다.',6,1.02,2,{heart:2}],['내가 직접 받는다','새벽 한 시에도 받았습니다. 별은 다섯이 됐고 나는 링거를 맞았습니다.',7,1.03,0,{stress:12,heart:2}],['후기를 못 쓰게 막는다','별이 사라졌습니다. 손님도 조금 사라졌습니다.',-6,.94,0,{stress:2}]],
 ['큰 회사의 전화','큰 회사가 똑같은 걸 만든답니다. 전화가 왔습니다. “같이 하시죠. 이름은 저희 걸로 하고요.”',['거절하고 더 빨리 만든다','석 달 동안 사무실 불이 안 꺼졌습니다. 먼저 냈습니다.',5,1.12,3,{stress:9},[.55,'먼저 냈는데 큰 회사 광고가 먼저 보였습니다. 버스마다 붙어 있었습니다.',2,.8]],['지분을 조금 판다','돈이 들어왔습니다. 회의에 모르는 사람이 앉기 시작했습니다.',-2,1.06,-6,{fame:2}],['그쪽이 안 하는 동네로 간다','군 단위 마을 네 곳에서 시작했습니다. 이장님들이 광고를 해 줬습니다.',4,1.01,1,{heart:4}]],
 ['새벽의 오류','새벽 세 시, 잘못된 안내가 천이백 명에게 나갔습니다. 아직 아무도 모릅니다. 아침 아홉 시면 다 알게 됩니다.',['여덟 시에 먼저 알린다','천이백 통을 보냈습니다. 화난 답이 백 통, 고맙다는 답이 이백 통이었습니다.',7,.97,3,{heart:3,stress:6}],['고치고 말은 안 한다','조용히 넘어갔습니다. 직원 하나가 그날부터 말이 없습니다.',-7,1,0,{stress:10}],['한 사람씩 전화한다','사흘이 걸렸습니다. 일흔두 번째 사람이 우리 회사에 들어왔습니다.',8,.98,4,{heart:5,stress:9}]],
 ['월급날 이틀 전','통장에 월급의 반이 있습니다. 직원들은 모릅니다. 커피 기계 앞에서 다들 웃고 있습니다.',['내 돈으로 채운다','아무도 몰랐습니다. 회계 담당만 커피를 한 잔 더 가져다줬습니다.',5,1,8,{stress:6}],['모아 놓고 사실대로 말한다','조용했습니다. 막내가 먼저 말했습니다. “열흘은 기다릴 수 있어요.” 엿새 만에 줬습니다.',6,.99,0,{heart:5,stress:5}],['은행에서 빌린다','빌렸습니다. 월급날은 조용했습니다. 다음 달 이자 날이 월급날이 됐습니다.',-2,1,3,{stress:5}]],
 ['첫 번째 재판','우리가 피고가 됐습니다. 안내대로 했는데 손해를 봤다는 손님입니다. 우리 안내 한 줄이 정말 애매했습니다.',['고치고 물어 준다','그 한 줄을 액자에 넣어 벽에 걸었습니다. 다들 지나가며 읽습니다.',7,.97,4,{heart:3}],['끝까지 다툰다','이겼습니다. 판결문에 ‘다소 부적절하나’라고 적혀 있었습니다.',-1,1.03,2,{law:3,stress:8},[.6,'졌습니다. 신문에 회사 이름이 처음으로 크게 났습니다.',-6,.78]],['손님과 같이 문장을 다시 쓴다','손님이 고친 문장이 더 나았습니다. 그 손님은 지금 우리 문장을 다 읽어 주는 사람입니다.',8,1,2,{heart:4,insight:2}]],
 ['나가겠다는 사람','처음부터 같이한 직원이 나가겠답니다. 옆 회사가 월급을 두 배 준답니다. 책상에 화분이 있습니다.',['지분을 나눠 준다','“저 돈 때문에 그런 거 아닌데요.” 그러면서 울었습니다. 화분은 그대로 있습니다.',8,1.02,3,{heart:4}],['잘 가라고 한다','송별회에서 노래를 불렀습니다. 다음 날 아무도 그 일을 어떻게 하는지 몰랐습니다.',-7,.95,0,{heart:2,stress:4}],['무엇이 힘들었는지 묻는다','두 시간 동안 들었습니다. 열 가지 중 일곱은 내가 고칠 수 있는 거였습니다. 여섯을 고쳤습니다.',6,1,1,{insight:4,heart:2}]],
 ['공짜로 해 달라는 곳','섬마을 이장이 편지를 보냈습니다. ‘저희는 여든 명인데 돈이 없습니다.’ 여든 명 이름이 다 적혀 있습니다.',['여든 명에게 열어 준다','돈은 안 들어왔습니다. 말린 미역이 상자로 왔습니다. 그 얘기가 방송에 나왔습니다.',5,1.07,2,{heart:6,fame:4}],['반값에 한다','이장이 마을 잔치 돈을 보냈습니다. 받고 나서 마음이 불편했습니다.',1,1.01,0,{stress:4}],['정중히 거절한다','답장을 세 번 고쳐 썼습니다. 직원들이 그날 점심을 따로 먹었습니다.',-3,1,0,{stress:5}]],
 ['투자자의 숫자','투자자가 그래프를 봅니다. “내년에 세 배로 키우시죠.” 세 배로 키우려면 품질을 볼 사람부터 줄여야 합니다.',['세 배로 간다','정말 세 배가 됐습니다. 사무실도 세 배, 잠은 삼 분의 일이었습니다.',-5,1.32,2,{stress:12,fame:3},[.45,'세 배로 뽑은 사람들이 할 일이 없었습니다. 석 달 만에 책상을 팔았습니다.',-9,.66]],['하던 만큼 한다','투자자가 손목시계를 봤습니다. 다음 회의는 안 잡혔습니다. 품질 보는 사람이 떡을 돌렸습니다.',5,1.02,0,{heart:2}],['손님에게 물어본다','‘커지지 마세요’가 제일 많았습니다. 투자자에게 그 종이를 보냈습니다.',4,1.03,1,{insight:4}]],
 ['베낀 화면','다른 회사 화면이 우리 것과 똑같습니다. 틀린 글자까지 똑같습니다. 우리가 일부러 넣어 둔 글자입니다.',['소송을 건다','틀린 글자 하나로 이겼습니다. 판사가 웃음을 참느라 물을 마셨습니다.',2,1.08,3,{law:4,stress:5}],['그 글자를 매주 바꾼다','그쪽 화면에도 매주 틀린 글자가 바뀌었습니다. 여섯 주 만에 전화가 왔습니다. “죄송합니다.”',4,1.04,0,{insight:4,stress:-3}],['만나서 같이 하자고 한다','대학생 둘이었습니다. 둘 다 지금 우리 옆자리에 앉아 있습니다. 베끼는 솜씨가 좋았던 겁니다.',7,1.03,2,{heart:4}]],
 ['십 년 묵은 약속','처음에 ‘평생 무료’라고 했던 손님 사백 명이 있습니다. 돈이 안 되는 손님입니다. 회계 담당이 표를 내밉니다.',['약속을 지킨다','사백 명 중 하나가 큰 병원 이사장이었습니다. 병원 스물두 곳이 왔습니다. 몰랐습니다.',6,1.06,2,{heart:3}],['한 달만 더 무료로 하고 끝낸다','백 명이 떠났고 삼백 명이 돈을 냈습니다. 떠난 백 명이 후기를 남겼습니다.',-6,1.03,-3,{stress:4}],['한 사람씩 물어본다','“낼게요. 물어봐 줘서요.” 그런 사람이 이백육십 명이었습니다.',5,1.04,0,{insight:3,heart:2}]]
];
/* what the machine made up, and nobody read: three times in a life at most */
const BAD=[['세상에 없는 판결','내가 낸 서류에 있는 판결 번호를 상대편이 찾아봤답니다. 없는 판결이었습니다. 기계가 썼고 나는 읽지 않았습니다. 다들 나를 봅니다.'],['만난 적 없는 증인','서류에 증인이 한 명 더 있습니다. 이름도 나이도 자세합니다. 그런 사람은 없습니다. 기계가 빈칸을 채운 겁니다. 회의실이 조용해졌습니다.'],['30년 전 날짜','중요한 날짜가 통째로 틀렸습니다. 기계가 비슷한 사건 두 개를 섞었습니다. 하필 이긴 쪽과 진 쪽이 바뀌어 있습니다. 전화기가 울립니다.']];
const badOf=q=>BAD[((q[2]||1)-1)%BAD.length];
const gap=(seed,n)=>6+Math.floor(hash(seed,'bg',n)*4);
const style=ai=>{if(!ai)return null;const L=[['u',ai.u||0],['o',ai.o||0],['m',ai.m||0]].sort((a,b)=>b[1]-a[1]);return L[0][1]>=3&&L[0][1]>L[1][1]?L[0][0]:null};
const STYLE={u:['기계를 부리는 사람','일이 한 번 덜 들어요. 가끔 확인 못 한 게 나와요'],o:['손으로 쓰는 사람','사람들이 더 믿고, 이길 확률이 조금 높아요. 승진은 조금 늦어요'],m:['만드는 사람','회사를 차리면 더 좋은 데서 시작해요']};
const api={BAD,WAVE,BIZ,EVENT,holder,pass,start,gap,style,STYLE,hash};
if(NODE){module.exports=api;return}
const T=()=>S.turn,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,WP=()=>root.VerdictWorkPlay,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AI=()=>T().ai??={u:0,o:0,m:0,n:0},Z=()=>T().bz||null,seed=()=>Ds().state().seed,yr=()=>Mk().year(),won=n=>Mk().won(Math.round(n)),J=k=>`<i data-juice="${k}" hidden></i>`,quote=x=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(x)}</blockquote>`;
const FX=fx=>{const d=Mo().change(T().st,fx);return Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''},btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,quiet=(a,l,x='')=>`<button class="qk-close" data-action="${a}" ${x}>${l}</button>`,go=()=>btn('dsNext',Ds().pending()?'계속 ▶':'돌아가기 ▶');
const opt=(a,i,l,s='',dis)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${dis?'disabled':''}><span><span>${esc(l)}</span>${s?`<b>${s}</b>`:''}</span></button>`,face=w=>w[2].startsWith('img:')?`<img class="mo-art wide" src="./art/${w[2].slice(4)}.jpg" alt="">`:`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${w[2]}.webp" alt=""></span><div><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div>`;
const price=k=>Math.round(BIZ[k][2]*Math.pow(1.025,yr()-2026)/100)*100;
function month(m){const a=AI(),q=Ds().state().q,y=yr();
 /* somebody who starts late has not lived the early days */
 while(a.n<WAVE.length&&y-WAVE[a.n][0]>2.2)a.n++;
 if(a.n<WAVE.length&&y>=WAVE[a.n][0]&&!q.some(x=>x[1]==='aiday'))q.push(['c','aiday',a.n++]);
 if(style(a)==='u'&&(a.bn||0)<BAD.length&&m-(a.bad??-60)>=70&&T().st.law<62&&hash(seed(),'ab',m)<.05){a.bad=m;q.push(['c','aibad',a.bn=(a.bn||0)+1])}
 const b=Z();if(!b)return;if(!holder(WP().job())){q.push(['c','bzleave']);return}
 const r=pass(b.v,b.q,BIZ[b.k][5],seed(),m);b.v=r.v;const p=Math.round(r.p);S.cash+=p;b.sum+=p;b.last=p;root.VerdictBook?.line('biz',p);b.q=cap(b.q-.18,0,100);
 if(b.v<b.a*.16){q.push(['c','bzbust']);return}
 if(m>=b.at&&!q.some(x=>x[1]==='bzday')){const L=EVENT.map((_,i)=>i).filter(i=>!b.done.includes(i)),P=L.length?L:(b.done=b.done.slice(-3),EVENT.map((_,i)=>i).filter(i=>!b.done.includes(i))),i=P[Math.floor(hash(seed(),'be',b.n)*P.length)];b.done.push(i);b.n++;b.at=m+gap(seed(),b.n);q.push(['c','bzday',i])}}
const TITLE={aiday:q=>WAVE[q[2]][1],aibad:q=>badOf(q)[0],bzday:q=>EVENT[q[2]][0],bzbust:()=>'불 꺼진 사무실',bzleave:()=>'겸직 신고서'},SUB={aiday:'달라지는 일',aibad:'달라지는 일',bzday:'내 회사',bzbust:'내 회사',bzleave:'내 회사'};
const drop=()=>{Ds().state().q.shift()};
function show(q){const k=q[1],b=Z();
 if(k==='aiday'){const w=WAVE[q[2]];return modal(w[1],`${J('witness')}${face(w[2])}<p class="fi-lead">${esc(w[3])}</p><div class="qk-opts">${w.slice(4).map((o,i)=>opt('aiPick',i,o[1])).join('')}</div>`,'<p class="se-note">쌓이면 일하는 방식이 돼요</p>')}
 if(k==='aibad'){return modal(badOf(q)[0],`${J('flip')}<p class="fi-lead">${esc(badOf(q)[1])}</p><div class="qk-opts">${opt('aiBad',0,'확인하지 않았다고 말한다')}${opt('aiBad',1,'직원 실수라고 한다')}${opt('aiBad',2,'지금까지 낸 서류를 전부 다시 본다')}</div>`,'<span hidden></span>')}
 if(!b){drop();save();return Ds().next()}
 if(k==='bzday'){const e=EVENT[q[2]];return modal(e[0],`${J('witness')}<p class="qk-tag">${esc(BIZ[b.k][0])}</p><p class="fi-lead">${esc(e[1])}</p><div class="qk-opts">${e.slice(2).map((o,i)=>opt('bzPick',i,o[0],[o[6]?`잘될 확률 ${Math.round(o[6][0]*100)}%`:'',o[4]>0?won(cost(b,o))+' 들어요':''].filter(Boolean).join(' · '))).join('')}</div>`,'<span hidden></span>')}
 unq();const v=k==='bzbust'?b.v:b.v*.8;S.cash+=v;root.VerdictBook?.line('biz',v);T().bz=null;save();
 if(k==='bzleave')return modal('겸직 신고서',`${J('order')}${quote('공무원은 회사를 가질 수 없습니다. 도장을 찍고 열쇠를 넘겼습니다. 새 주인이 간판은 그대로 두겠다고 했습니다.')}<p class="cr-result">${won(v)}을 받고 넘겼습니다.</p>${FX({stress:4})}`,go());
 root.VerdictCircle?.note(`${BIZ[b.k][0]} 문을 닫은 날`);modal('불 꺼진 사무실',`${J('exclude')}${quote('마지막 날 직원들과 책상을 닦았습니다. 중고로 넘기는 책상인데도 다들 열심히 닦았습니다. 간판은 내가 떼어 왔습니다.')}<p class="cr-result">넣은 돈 ${won(b.a)} 가운데 ${won(v)}이 남았습니다.</p>${FX({stress:16,heart:4,insight:5})}`,go())}
const cost=(b,o)=>Math.max(10,Math.round(b.v*BIZ[b.k][5]*.7*o[4]/10)*10);
function pickDay(i){const q=Ds().state().q[0],w=q?.[1]==='aiday'&&WAVE[q[2]],o=w?.[4+i];if(!o)return;drop();const a=AI();a[o[0]]++;const f=FX(o[3]),s=style(a),nw=s&&a.is!==s;if(nw)a.is=s;root.VerdictCircle?.note(`${w[1]}, ${Math.floor(yr())}년`);save();modal(w[1],`${J('echo')}${quote(o[2])}${nw?`<p class="cr-result"><b>${STYLE[s][0]}</b><br>${STYLE[s][1]}</p>`:''}${f}`,go())}
function bad(i){const q=Ds().state().q[0];if(q?.[1]!=='aibad')return;drop();const L=[['“확인하지 않았습니다.” 네 글자가 이렇게 긴 줄 몰랐습니다. 과태료를 냈고 신문에 한 줄 났습니다. 그 뒤로 번호는 손으로 찾습니다.',{fame:-5,law:5,heart:2,stress:7}],['직원이 고개를 숙였습니다. 직원은 휴가 중이었습니다. 다들 그걸 알고 있었습니다.',{fame:-6,stress:14}],['아흐레가 걸렸습니다. 두 개가 더 나왔습니다. 먼저 찾아가서 바로잡았습니다. 상대편이 커피를 샀습니다.',{fame:-2,law:6,insight:4,stress:10}]][i];if(!L)return;const f=FX(L[1]);if(i===1)Ds().plant(Ds().state(),'hide',Ds().yr());if(i===2)Ds().plant(Ds().state(),'kind3',Ds().yr());save();modal(badOf(q)[0],`${J('echo')}${quote(L[0])}${f}`,go())}
function pickBiz(i){const q=Ds().state().q[0],b=Z(),e=q?.[1]==='bzday'&&EVENT[q[2]],o=b&&e?.[2+i];if(!o)return;drop();const c=o[4]>0?-cost(b,o):o[4]<0?Math.round(b.v*BIZ[b.k][5]*-o[4]*2):0;let t=o[1],Q=o[2],V=o[3],lost=0;if(o[6]&&hash(seed(),'bo',b.n,q[2])>=o[6][0]){[,t,Q,V]=o[6];lost=1}b.q=cap(b.q+Q,0,100);b.v*=V;S.cash+=c;b.sum+=c;root.VerdictBook?.line('biz',c);root.VerdictCircle?.owe();const f=FX(o[5]);save();modal(e[0],`${J(lost?'flip':'echo')}${quote(t)}<p class="small">회사 값 ${won(b.v)}${c?` · ${c<0?won(-c)+'을 썼어요':won(c)+'이 들어왔어요'}`:''}</p>${f}`,go())}
/* the board */
function board(){const b=Z(),job=WP().job(),y=yr(),ok=holder(job);
 if(b)return modal(BIZ[b.k][0],`${J('echo')}<div class="bk-sheet"><span><small>회사 값</small><b>${won(b.v)}</b></span><span><small>지난달</small><b class="${b.last<0?'dn':'up'}">${b.last<0?'−':'+'}${won(Math.abs(b.last||0))}</b></span><span><small>넣은 돈</small><b>${won(b.a)}</b></span></div><div class="bz-q"><small>손님들 평</small><i><u style="transform:scaleX(${b.q/100})"></u></i><b>${b.q>=75?'다시 오겠대요':b.q>=55?'괜찮대요':b.q>=38?'그럭저럭이래요':'안 좋아요'}</b></div><p class="small">지금까지 ${won(b.sum)} ${b.sum<0?'들어갔어요':'벌었어요'}. 손보지 않으면 평이 조금씩 내려가요.</p>`,`<div class="t4-stack">${btn('bzCare',`${T().done.biz?'이번 달에는 다녀왔어요':`회사에 나간다 · ${2*(T().len||3)}일`}`,T().ap<2||T().done.biz?'disabled':'')}${quiet('bzSell',`${won(b.v*.9)}에 판다`)}${quiet('hubGo','돌아가기')}</div>`);
 modal('내 회사를 차린다',`${J('echo')}${ok?'<p class="small mk-tip">달마다 벌기도 하고 까먹기도 해요. 한 해에 한두 번 고를 일이 생겨요.</p>':`<p class="wg-hint">${job==='judge'||job==='pros'||job==='cons'?'공무원은 회사를 가질 수 없어요. 옷을 벗은 뒤에 할 수 있어요.':'지금 자리에서는 할 수 없어요.'}</p>`}<div class="qk-opts">${Object.entries(BIZ).map(([k,x],i)=>{const c=price(k),late=y<x[3];return `<button class="qk-opt" style="--i:${i}" data-action="bzOpen" data-k="${k}" ${!ok||late||S.cash<c?'disabled':''}><span><span>${x[0]}</span><b>${late?`${Math.floor(x[3])}년쯤이면 될 것 같아요`:won(c)}<br>${x[1]}</b></span></button>`}).join('')}</div>${Mk().purse()}`,quiet('hubGo','돌아가기'))}
function open_(k){const x=BIZ[k],c=price(k);if(!x||Z()||!holder(WP().job())||yr()<x[3]||S.cash<c)return;S.cash-=c;root.VerdictBook?.line('biz',-c);T().bz={k,a:c,v:c,q:start(T().st,k,T().ai)+(style(T().ai)==='m'?6:0),m:T().m,at:T().m+4,done:[],sum:0,n:0,last:0};root.VerdictCircle?.note(`${x[0]}${Mk().jo?'':''} 문을 연 날`);const f=FX({stress:5,fame:2});save();modal(x[0],`${J('verdict')}${quote('사업자 등록증이 나왔습니다. 대표자 칸에 내 이름이 있습니다. 직원은 둘, 책상은 넷입니다. 두 개는 곧 찰 거라고 믿고 샀습니다.')}${f}`,btn('bzBoard','회사로 간다 ▶'))}
const CARE=['직원 책상에 앉아 하루 종일 손님 전화를 들었습니다. 다들 같은 데서 막힙니다. 그 한 줄을 고쳤습니다.','청소를 같이 했습니다. 막내가 그제야 말했습니다. “대표님, 사실 이거 아무도 안 써요.” 하나를 없앴더니 빨라졌습니다.','장부를 처음부터 맞췄습니다. 안 받은 돈 하나, 안 준 돈 하나가 나왔습니다. 준 게 먼저였습니다.','손님 셋에게 밥을 샀습니다. 칭찬은 두 줄, 불만은 두 장이었습니다. 두 장을 가져왔습니다.'];
function care(){const b=Z(),t=T();if(!b||t.ap<2||t.done.biz)return;Mo().spend(2,'trial');t.done.biz=1;b.q=cap(b.q+5+t.st[BIZ[b.k][4]]*.04,0,100);b.c=(b.c||0)+1;const f=FX({insight:2,stress:4});save();modal(BIZ[b.k][0],`${J('echo')}${quote(CARE[b.c%CARE.length])}${f}`,btn('bzBoard','회사로 ▶'))}
/* what was waiting to be decided belonged to that company */
const unq=()=>{const d=Ds().state();d.q=d.q.filter(q=>!/^bz/.test(q[1]))};
function sell(){const b=Z();if(!b)return;unq();const v=b.v*.9;S.cash+=v;root.VerdictBook?.line('biz',v);T().bz=null;const up=v+b.sum>b.a;root.VerdictCircle?.note(`${BIZ[b.k][0]} 넘긴 날`);const f=FX({stress:up?-12:4});save();modal(BIZ[b.k][0],`${J(up?'verdict':'order')}${quote('새 대표가 열쇠를 받았습니다. 벽에 붙은 냅킨을 떼려다가 그냥 두고 왔습니다. 그건 회사 거였습니다.')}<p class="cr-result">${won(v)}을 받았습니다. 처음부터 다 더하면 ${won(Math.abs(v+b.sum-b.a))}을 ${up?'벌었습니다':'잃었습니다'}.</p>${f}`,btn('hubGo','돌아가기 ▶'))}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+el?.dataset.i,f={aiPick:()=>pickDay(i),aiBad:()=>bad(i),bzPick:()=>pickBiz(i),bzBoard:board,bzOpen:()=>open_(el.dataset.k),bzCare:care,bzSell:sell}[a];if(!f||el.disabled||!T()||T().pre||S.ended)return before(e);e.preventDefault();f()};
root.VerdictWave={...api,month,show,title:q=>TITLE[q[1]](q),sub:q=>SUB[q[1]],is:()=>style(T()?.ai),value:()=>Z()?.v*.9||0,has:()=>!!Z()};
})(typeof window!=='undefined'?window:globalThis);
