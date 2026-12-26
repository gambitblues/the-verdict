/* THE VERDICT v15.6 — somebody (planner, 2026-12-28: "연애할 땐 선물도 있고 여행도 가고, 신경 안 쓰면 헤어지고, 가까워지면 결혼도 하는데
 * 상대의 성향에 따라 성공적인 결혼, 망한 결혼이 있어서 사람 보는 능력도 중요하고").
 *  nature   everybody hides one thing about themselves. Evenings show it, a trip shows it for certain; how well it is read depends on 통찰
 *  close    0–100. It goes down by itself; dates, gifts and trips bring it back
 *  marriage from 70 up, with a ring. Afterwards the nature lives in the house: money, sleep, promotions
 *  end      let it fall and it ends — a key on the table, or half of what there is
 * Pure rules first (tests/love.test.cjs). Saved in S.turn.l; not used when the judge is married to another player (S.couple). */
(root=>{
'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
/* [name, face if a woman, face if a man, job, where they are met, what they like, first words, what is said on the way out] */
const WHO={
 seou:['한서우','f1-0','m1-11','미술관 학예사','미술관 폐관 10분 전','book','“그 그림 앞에서 20분째 서 계신데, 혹시 범인 찾으세요?”','“다음 전시는 7월이에요. 초대장은 안 드려요. 그냥 오세요.”'],
 noeul:['이노을','f1-4','m1-15','라디오 피디','새벽 방송국 앞 토스트 가게','letter','“아까 사연 읽을 때 우셨죠? 밖에서 다 봤어요. 유리라서.”','“내일 새벽 두 시에 한 곡 틀게요. 누구 건지는 말 안 하고.”'],
 haram:['정하람','f2-8','m1-9','수의사','비 오는 날 동물병원','food','“얘 이름이 뭐예요? …아니, 개 말고 본인이요.”','“예방접종은 한 달 뒤예요. 개 말고, 밥은 이번 주에 드실래요?”'],
 jian:['류지안','f2-1','m1-3','펀드매니저','막차가 끊긴 여의도','watch','“저는 숫자만 믿어요. 그런데 오늘 다 틀렸어요. 술 사 주실래요?”','“오늘 쓴 돈은 투자예요. 회수할 거예요.”'],
 garam:['문가람','f2-3','m1-16','첼로 연주자','연주회 뒤 텅 빈 로비','flower','“2악장에서 기침하신 분이죠? 저 거기서 틀렸는데, 덕분에 아무도 몰랐어요.”','“다음엔 앞에서 세 번째 줄에 앉으세요. 거기가 제일 잘 보여요. 저한테요.”'],
 sion:['백시온','f2-4','m1-10','요리사','불 꺼진 식당 카운터','wine','“문 닫았는데요. …얼굴이 배고픈 얼굴이네. 앉으세요.”','“계산은 됐어요. 대신 다음엔 맛없는 것도 맛없다고 해 주세요.”'],
 daon:['유다온','f2-5','m1-5','약사','약국 마감 시간','bag','“소화제를 일주일에 네 번 사시네요. 약 말고 사람을 바꾸셔야 해요.”','“이건 약 아니고 사탕이에요. 밤에 드세요.”']};
const LIKE={book:'책 얘기를 하면 눈이 커져요',letter:'손으로 쓴 것을 버리지 못해요',food:'직접 만든 음식에 약해요',watch:'남의 손목부터 봐요',flower:'꽃집 앞에서 걸음이 느려져요',wine:'술은 병부터 읽어요',bag:'가방 안주머니까지 열어 봐요'};
const KNOWN={yeoreum:'warm',doyun:'proud',ideun:'steady'},LIKES={yeoreum:'letter',doyun:'book',ideun:'food'};     // those of the young years have already shown who they are
/* nature: [name, how it is said when read, how fast it cools, 만 원 a month into the house, stress a month] */
const NAT={steady:['한결같은 사람','십 년 뒤에도 똑같을 사람 같아요',.6,110,-2],warm:['다정한 사람','내 말을 끝까지 듣는 사람 같아요',.8,80,-3],proud:['욕심이 많은 사람','높은 데를 보는 사람 같아요',1.15,160,1],spend:['씀씀이가 큰 사람','돈이 손에 안 남는 사람 같아요',.85,-70,0],doubt:['의심이 많은 사람','나를 못 믿는 사람 같아요',1.2,60,3],secret:['숨기는 게 있는 사람','말 안 한 게 있는 사람 같아요',.9,50,1],cool:['금방 식는 사람','곧 다른 데를 볼 사람 같아요',1.9,70,1]};
const GOOD=['steady','warm'];
const natOf=(seed,id)=>KNOWN[id]||(r=>r<.2?'steady':r<.4?'warm':r<.55?'proud':r<.67?'spend':r<.79?'doubt':r<.9?'secret':'cool')(hash(seed,'nat',id));
/* three evenings that show it. [what happens, [choice, answer, closeness, effects], …] */
const SIGN={
 steady:[['약속 시간 10분 전에 왔는데 {N|이} 벌써 와 있습니다. 지난번에도, 지지난번에도 그랬습니다.',['왜 늘 먼저 오냐고 묻는다','“기다리게 하는 것보다 기다리는 게 편해요.” 거짓말하는 얼굴이 아니었습니다.',9,{heart:3}],['다음엔 20분 먼저 가 본다','20분 먼저 갔더니 {N|이} 있었습니다. 둘 다 웃느라 주문을 못 했습니다.',10,{stress:-8}]],
  ['{N|이} 10년 된 우산을 폅니다. 살이 하나 휘었습니다. “고치면 또 쓰는데 왜 버려요.”',['우산 밑으로 들어간다','왼쪽 어깨가 젖었습니다. 보니 {N}의 오른쪽 어깨는 다 젖어 있었습니다.',10,{heart:4}],['새 우산을 사 준다','고맙다고 하고는 다음 비 오는 날 또 그 우산을 들고 왔습니다. 새것은 현관에 모셔 뒀답니다.',5,{stress:-4}]],
  ['크게 진 날이라고 전화로 말했더니, 한 시간 뒤 {N|이} 죽을 들고 서 있습니다. 묻지도 않습니다.',['다 말한다','{N|이} 끝까지 듣고 한마디 했습니다. “내일도 올게요.” 정말 왔습니다.',11,{stress:-14}],['말없이 먹는다','그릇을 비울 때까지 조용했습니다. 설거지 소리만 났습니다. 그게 위로였습니다.',9,{stress:-16}]]],
 warm:[['식당에서 종업원이 물을 쏟았습니다. {N|이} 먼저 말합니다. “괜찮아요, 더웠는데 잘됐네.”',['같이 닦는다','셋이 바닥을 닦았습니다. 디저트가 두 접시 나왔습니다.',10,{heart:4}],['옷은 괜찮으냐고 묻는다','“이거요? 비싼 옷이면 화냈을 텐데, 다행히 싼 옷이에요.”',8,{stress:-8}]],
  ['{N|이} 내 말을 듣다가 휴대폰을 뒤집어 놓습니다. 진동이 여섯 번 울렸습니다.',['받으라고 한다','“지금 이 얘기가 더 급해요.” 나는 별 얘기를 안 하고 있었습니다.',9,{heart:3}],['얘기를 계속한다','새벽 한 시까지 말했습니다. 이렇게 많이 말한 게 언제인지 모르겠습니다.',10,{stress:-14}]],
  ['{N|이} 엄마 가게에 혼자 다녀왔답니다. “순대가 맛있어서요. 어머니가 저 두 그릇 주셨어요.”',['엄마가 뭐라고 했냐고 묻는다','“‘쟤 잘 때 이불 찬다’고요.” 귀가 뜨거웠습니다.',11,{heart:5}],['고맙다고 한다','{N|이} 손을 저었습니다. “순대 때문에 간 거예요.” 주머니에서 엄마가 싸 준 김치 냄새가 났습니다.',9,{heart:4}]]],
 proud:[['{N|이} 식당에 앉자마자 묻습니다. “동기 중에 제일 앞서가는 사람이 누구예요? 몇 등이에요?”',['등수는 모른다고 한다','“그럴 리가요.” {N|이} 웃었습니다. 눈은 진지했습니다.',5,{insight:2}],['내가 몇 번째인지 말한다','{N|이} 휴대폰에 적었습니다. “올라갈 자리가 있네요.” 응원인지 숙제인지 모르겠습니다.',9,{stress:4,fame:2}]],
  ['{N|이} 모임에 나를 데려갑니다. 소개가 깁니다. “판사예요. 곧 부장 될 사람이고요.” 나는 그런 말을 한 적이 없습니다.',['바로잡는다','잠깐 조용해졌습니다. 돌아오는 차에서 {N|이} 창밖만 봤습니다.',1,{law:3,stress:3}],['웃고 넘긴다','명함을 열한 장 받았습니다. {N|이} 팔짱을 꼈습니다. 단단하게요.',9,{fame:4}]],
  ['{N|이} 내 사건 기사를 스크랩해 뒀습니다. 빨간 펜으로 줄도 그었습니다. “여기서는 이름이 빠졌어요.”',['이름은 없어도 된다고 한다','“저는 안 괜찮은데요.” {N|이} 스크랩북을 덮었습니다.',3,{heart:2}],['같이 본다','{N}의 스크랩북에는 내가 잊은 날이 다 있었습니다. 고맙고 조금 무서웠습니다.',9,{fame:3,insight:2}]]],
 spend:[['{N|이} 계산서를 먼저 집습니다. 석 달 할부로 해 달라고 합니다. 저녁 한 끼를요.',['반을 낸다','“에이, 다음 달의 내가 내는 건데요.” 다음 달의 {N|이} 불쌍해졌습니다.',7,{insight:3}],['잘 먹었다고 한다','{N}의 지갑에서 카드가 네 장 보였습니다. 네 장 다 달랐습니다.',8,{stress:-6}]],
  ['{N|이} 쇼핑백 여섯 개를 들고 왔습니다. “세일이었어요. 안 사면 손해잖아요.” 그중 하나는 내 겁니다.',['얼마를 썼는지 묻는다','{N|이} 물을 마셨습니다. 길게요. “그거 물어보면 재미없어요.”',2,{insight:4}],['내 걸 입어 본다','딱 맞았습니다. 값표에 적힌 숫자를 보고 단추를 풀었습니다.',9,{stress:-5}]],
  ['{N}의 휴대폰에 문자가 뜹니다. ‘결제 예정 금액 412만 원.’ {N|이} 화면을 덮습니다.',['괜찮으냐고 묻는다','“월급날이 25일이에요.” 오늘은 3일이었습니다.',5,{insight:4}],['못 본 척한다','디저트를 두 개 시켰습니다. {N|이} 샀습니다.',7,{stress:3}]]],
 doubt:[['화장실에 다녀왔더니 {N|이} 묻습니다. “아까 전화 온 사람 누구예요?” 전화기는 뒤집어 두었습니다.',['실무관이라고 말한다','“실무관이 이 시간에요?” 저녁 일곱 시였습니다.',5,{stress:4,insight:2}],['화면을 보여 준다','{N|이} 이름을 두 번 읽었습니다. 그제야 웃었습니다.',8,{stress:3}]],
  ['회의가 길어져 40분 연락을 못 했습니다. 부재중 전화가 열네 통입니다.',['바로 전화한다','“걱정돼서요.” 열네 번을요. 나는 미안하다고 다섯 번 말했습니다.',7,{stress:7}],['회의였다고 문자한다','‘알아요. 법원에 전화해 봤어요.’ 답장을 두 번 읽었습니다.',3,{stress:6,insight:4}]],
  ['동창 사진을 보던 {N|이} 한 사람을 짚습니다. “이 사람이 왜 옆에 서 있어요?” 11년 전 사진입니다.',['번호순이었다고 한다','{N|이} 번호를 세어 봤습니다. 정말로 셌습니다.',5,{insight:3,stress:3}],['사진을 치운다','{N}의 기분이 풀렸습니다. 사진은 서랍 맨 밑으로 갔습니다.',8,{stress:4}]]],
 secret:[['집이 어디냐고 물었더니 {N|이} 지난번과 다른 동네를 말합니다.',['지난번 얘기를 한다','“아, 이사했어요.” 일주일 사이에요. {N|이} 컵을 돌렸습니다.',4,{insight:5}],['데려다주겠다고 한다','{N|이} 지하철역에서 내려 달라고 했습니다. 손을 오래 흔들었습니다.',7,{insight:2}]],
  ['우편물 한 통이 {N}의 가방에서 떨어집니다. 봉투에 ‘최고장’이라고 찍혀 있습니다. 법원에서 매일 보는 글씨입니다.',['무슨 일이냐고 묻는다','“친구 거예요.” 받는 사람 칸에 {N}의 이름이 있었습니다.',3,{insight:6}],['주워서 건넨다','{N|이} 접어서 두 번 더 접었습니다. 저녁 내내 말이 많았습니다. 다른 얘기만요.',8,{stress:3}]],
  ['베란다에서 통화하던 {N|이} 유리문을 닫습니다. “네, 다음 달에는 꼭요. 네. 죄송합니다.”',['누구냐고 묻는다','“엄마요.” {N}의 엄마한테 존댓말을 쓰는 건 처음 들었습니다.',4,{insight:5}],['차를 끓여 둔다','{N|이} 들어와 찻잔을 두 손으로 감쌌습니다. “나중에 말할게요.” 나중은 오지 않았습니다.',8,{heart:3}]]],
 cool:[['처음 만난 날 {N|이} 말했습니다. “저는 처음이 제일 좋아요.” 오늘 네 번째 만남입니다. 하품을 합니다.',['피곤하냐고 묻는다','“아니요. 그냥, 여기 와 본 데라서.” 한 번 와 봤습니다.',4,{insight:4}],['다른 데로 데려간다','놀이공원 막차를 탔습니다. {N}의 눈이 다시 반짝였습니다. 두 시간 동안요.',9,{stress:-6}]],
  ['{N}의 방에 기타, 스케이트, 물감, 천체 망원경이 있습니다. 전부 거의 새것입니다.',['어느 게 제일 재밌었냐고 묻는다','“사던 날이요.” {N|이} 웃었습니다. 나도 웃다가 멈췄습니다.',6,{insight:5}],['망원경을 꺼낸다','토성을 찾았습니다. 고리가 정말 있었습니다. {N|은} 옆에서 자고 있었습니다.',8,{stress:-8}]],
  ['답장이 늦어집니다. 처음엔 1분, 지난달엔 한 시간, 이번엔 이틀입니다. ‘ㅋㅋ 바빴어요’',['바쁜 게 맞냐고 묻는다','‘음.’ 한 글자가 왔습니다.',2,{insight:4,stress:4}],['찾아간다','{N|이} 놀란 얼굴로 문을 열었습니다. 그날은 처음 만난 날 같았습니다.',10,{stress:-4}]]]};
/* evenings when nothing is shown but the evening */
const EVE=[['{N|과} 막차를 놓쳤습니다. 다음 차는 다섯 시간 뒤입니다.',['걷는다','한강을 두 개 건넜습니다. 두 번째 다리에서 손이 스쳤고, 세 번째는 일부러였습니다.',9,{body:3,stress:-10}],['24시간 국밥집에 들어간다','{N|이} 깍두기를 내 쪽으로 밀어 줬습니다. 하나 남은 거였습니다.',8,{stress:-12}]],
 ['{N|이} 내 직업을 놀립니다. “그럼 우리 싸우면 누가 판결해요?”',['항소심까지 가자고 한다','1심은 내가 졌습니다. 2심도 졌습니다. 대법원은 {N}의 고양이였습니다.',9,{stress:-9}],['그쪽이 하라고 한다','“피고인은 설거지 6개월.” 집행유예는 없었습니다.',9,{heart:3,stress:-7}]],
 ['비가 옵니다. 처마 밑에 둘이 섰습니다. 할 말이 떨어졌는데 이상하게 편합니다.',['빗소리를 듣는다','20분 동안 아무 말도 안 했습니다. {N|이} 말했습니다. “지금이 제일 좋네요.”',10,{stress:-14}],['재킷을 벗어 준다','감기에 걸렸습니다. 이튿날 {N|이} 유자차를 들고 왔습니다.',9,{heart:3}]],
 ['{N|이} 시장에서 파 한 단을 사더니 꽃다발처럼 안깁니다.',['향을 맡는다','눈물이 났습니다. 파라서요. {N|이} 사진을 찍었습니다. 아직도 배경 화면입니다.',9,{stress:-10}],['파전을 부친다','한 번은 태우고 한 번은 찢었습니다. 찢은 게 맛있었습니다.',9,{heart:3,stress:-6}]],
 ['극장에 우리 둘뿐입니다. 관객 두 명짜리 영화입니다.',['소리 내어 떠든다','주인공한테 훈수를 뒀습니다. 끝나고 직원이 박수를 쳤습니다. 다 들었답니다.',8,{stress:-12}],['조용히 본다','중간에 {N}의 머리가 어깨에 닿았습니다. 줄거리는 모르겠습니다.',10,{heart:3}]]];
/* ways to spend an evening: [name, 만 원, closeness on top] and ways to go away: [place, 만 원, closeness, effects, what is left] */
const PLACES=[['동네를 걷는다',0,0],['저녁을 먹는다',14,2],['코스 요리를 예약한다',48,4]];
const TRIPS=[['제주',150,13,{stress:-26},'귤밭에서 길을 잃었습니다. {N|이} 지도를 거꾸로 들고 있었습니다. 나도 알고 있었습니다.'],['교토',290,16,{stress:-28,insight:2},'절 마당에서 한 시간을 앉아 있었습니다. {N|이} 낙엽 하나를 여권에 끼웠습니다.'],['파리',980,20,{stress:-32,heart:4},'에펠탑은 공사 중이었습니다. 우리는 천막에 싸인 탑 앞에서 제일 많이 웃었습니다.'],['스위스',1350,22,{stress:-36,body:2},'기차가 눈 속에 세 시간 섰습니다. 모르는 사람들이 노래를 불렀고 {N|이} 따라 불렀습니다. 음정이 엉망이었습니다.']];
/* small things: [id, name, 만 원, closeness] */
const GIFTS=[['letter','손편지',0,5],['flower','꽃 한 다발',6,5],['book','밑줄 그은 책 한 권',2,5],['food','직접 싼 도시락',3,6],['perfume','조 말론 향수',21,7]];
const likes=id=>WHO[id]?.[5]||LIKES[id]||'letter';
/* the fourth present in half a year is worth half; the nature decides what money can do */
const giftUp=(kind,cost,id,nat,recent=0)=>{const base=(GIFTS.find(g=>g[0]===kind)?.[3]||0)||4+Math.log10(Math.max(10,cost))*2.4;const m=(likes(id)===kind?1.7:1)*(nat==='spend'&&cost>50?1.4:nat==='proud'&&cost>300?1.3:nat==='steady'&&cost>500?.6:1);return Math.max(1,Math.round(base*m*Math.pow(.6,recent)))};
const stage=v=>v>=70?'결혼 얘기가 나와요':v>=45?'연인':v>=25?'자꾸 생각나는 사람':'알아 가는 사람';
/* a month: how much is lost. quiet = months since the last evening together */
const fade=(nat,quiet,wed)=>quiet<1?0:quiet<2?(wed?0:.6)*NAT[nat][2]:(wed?1.7:3.2)*NAT[nat][2]*(quiet>5?1.4:1);
/* what the judge makes of them: right as often as the eye is good, and never quite certain */
const readOf=(seed,id,signs,insight,sure)=>{if(sure)return natOf(seed,id);if(signs<(insight>=50?2:3))return null;const ok=hash(seed,'read',id,signs>=5?1:0)<cap(.3+insight*.0072+(signs-2)*.07,.35,.95);if(ok)return natOf(seed,id);const L=Object.keys(NAT).filter(n=>n!==natOf(seed,id));return L[Math.floor(hash(seed,'wrong',id)*L.length)]};
const RINGS=['wedding','tiff','dia'];
const yes=(v,months,ring,nat)=>cap((v-58)/34+(months>=18?.12:months<9?-.3:0)+(ring==='wedding'?(nat==='proud'||nat==='spend'?-.2:.05):ring==='dia'?.12:.08),.02,.98);
const WEDS=[['가족끼리 마당에서',900,{heart:4},'비가 올까 봐 다들 하늘만 봤습니다. 비는 안 왔고 엄마가 왔습니다. 처음 보는 한복을 입고요.'],['예식장에서 남들처럼',3200,{fame:2},'50분 만에 끝났습니다. 다음 신랑 신부가 문밖에 서 있었습니다. 갈비탕은 먹지 못했습니다.'],['호텔에서 크게',9500,{fame:6,stress:4},'하객이 사백 명이었습니다. 모르는 사람과 사진을 백 장 찍었습니다.']];
/* what lives in the house: two evenings for each nature, 9 and 30 months in. cost = 만 원 */
const HOUSE={
 steady:[['결혼기념일을 내가 잊었습니다. {N|이} 미역국을 끓이다 말고 말합니다. “올해는 내 차례라 내가 기억했어. 내년은 너야.”',['달력에 크게 쓴다','이듬해에는 둘 다 잊었습니다. 사흘 뒤에 같이 생각났습니다.',6,{stress:-8}],['지금 나가자고 한다','새벽 해장국집에서 케이크를 잘랐습니다. 주인이 선지를 더 줬습니다.',9,{heart:3,stress:-10}]],['내가 판결 때문에 욕을 먹던 주에 {N|이} 전화선을 뽑고 말합니다. “집에서는 네가 판사 아니야.”',['그날은 그냥 잔다','열한 시간을 잤습니다. 일어나니 {N|이} 옆에서 책을 읽고 있었습니다. 같은 자리에서요.',9,{stress:-22}],['무섭다고 말한다','“나도.” {N|이} 말했습니다. 둘이 무서우니까 조금 덜 무서웠습니다.',10,{heart:5,stress:-14}]]],
 warm:[['{N|이} 옆집 할머니를 병원에 모시고 가느라 내 생일 저녁에 늦었습니다. 케이크를 든 손이 빨갛게 얼었습니다.',['손을 녹여 준다','촛불은 할머니까지 셋이 껐습니다. 할머니가 우리 나이를 스무 살씩 깎아 줬습니다.',9,{heart:5}],['섭섭했다고 말한다','{N|이} 끝까지 듣고 미안하다고 했습니다. 말하고 나니 섭섭하지 않았습니다.',7,{stress:-6}]],['{N|이} 내 서랍에서 오래된 판결문을 꺼내 읽었습니다. “이 사람, 지금은 뭐 해?” 나도 가끔 궁금한 사람입니다.',['모른다고 한다','“그럼 같이 궁금해하자.” 그날부터 둘이 궁금해했습니다.',8,{heart:5}],['잊으려고 넣어 둔 거라고 한다','{N|이} 도로 넣고 서랍을 닫았습니다. 그리고 내 어깨에 손을 올렸습니다.',8,{stress:-12}]]],
 proud:[['{N|이} 봉투를 내밉니다. 큰 로펌 대표의 명함입니다. “자리가 났대. 월급이 다섯 배야. 만나만 봐.”',['법원에 남겠다고 한다','{N|이} 명함을 반으로 접었습니다. 버리지는 않았습니다.',-9,{law:4,stress:4}],['밥은 먹어 보겠다고 한다','대표가 회를 샀습니다. 아무것도 안 했는데 소문이 먼저 돌았습니다.',7,{fame:-4,stress:6}]],['인사 발표 날입니다. 내 이름은 없습니다. {N|이} 신문을 접습니다. “옆집 남자는 됐더라.”',['나도 속상하다고 한다','{N|이} 한참 뒤에 어깨를 쳤습니다. “내년에 돼. 내가 봤어.” 처음 듣는 목소리였습니다.',8,{stress:-6}],['비교하지 말라고 한다','문이 닫혔습니다. 세게는 아니고, 정확하게요.',-10,{stress:9}]]],
 spend:[['카드 명세서가 일곱 장입니다. {N|이} 말합니다. “다 필요한 거였어.” 스키 장비가 두 벌입니다. 우리는 스키를 안 탑니다.',['카드를 하나로 줄이자고 한다','{N|이} 가위를 가져와서 카드 다섯 장을 잘랐습니다. 여섯 번째에서 손이 멈췄습니다.',-3,{insight:2,stress:3},300],['이번만 갚아 준다','고맙다고 안겼습니다. 이번이 세 번째 이번만입니다.',6,{stress:5},1400]],['집에 모르는 소파가 있습니다. 어제까지 있던 소파는 어디 갔느냐고 물으니 {N|이} 웃습니다. “깜짝 선물!”',['돌려보낸다','기사 두 분이 소파를 도로 내렸습니다. {N|이} 빈자리에 앉아 있었습니다.',-9,{stress:4}],['앉아 본다','편했습니다. 무서울 만큼 편했습니다. 값을 듣고 일어났습니다.',5,{stress:3},1800]]],
 doubt:[['{N|이} 법정 방청석 맨 뒤에 앉아 있습니다. 선글라스를 끼고요. 재판이 끝나고 묻습니다. “그 변호사, 왜 웃어 줬어?”',['웃은 적 없다고 한다','속기록을 떼어 줬습니다. 웃음소리는 적혀 있지 않았습니다. {N|이} 그것도 의심했습니다.',-6,{stress:9}],['같이 밥 먹으러 간다','{N|이} 선글라스를 벗었습니다. 눈이 부어 있었습니다. 처음으로 이유를 들었습니다.',8,{heart:5,stress:4}]],['휴대폰 비밀번호가 바뀌어 있습니다. 내 휴대폰인데요. {N|이} 말합니다. “알기 쉬운 번호로 바꿔 놨어.”',['상담을 같이 받자고 한다','석 달 동안 화요일마다 갔습니다. {N|이} 어느 날 비밀번호를 도로 물어봤습니다. “네가 정해.”',12,{heart:5,stress:-6},180],['참는다','참는 동안 서로 모르는 게 늘었습니다.',-8,{stress:12}]]],
 secret:[['초인종이 울립니다. 정장 입은 두 사람이 {N}의 이름을 부릅니다. 결혼 전에 진 빚이랍니다. 6,000만 원입니다. {N|이} 부엌에서 나오지 않습니다.',['같이 갚자고 한다','그날 밤 {N|이} 처음으로 다 말했습니다. 동생 병원비였습니다. 말하는 데 세 시간, 우는 데 한 시간 걸렸습니다.',16,{heart:6,stress:14},6000],['본인이 갚으라고 한다','{N|이} 고개를 끄덕였습니다. 그 뒤로 밥을 따로 먹었습니다.',-18,{stress:10},1500]],['{N|이} 통장을 내밉니다. “이제 진짜 다야. 숨긴 거 없어.” 손이 떨립니다.',['믿는다고 한다','{N|이} 그 말을 세 번 다시 해 달라고 했습니다. 세 번 했습니다.',12,{heart:5,stress:-8}],['통장을 넘겨 본다','정말로 다였습니다. {N|이} 내가 넘기는 걸 끝까지 보고 있었습니다.',-4,{insight:3}]]],
 cool:[['{N|이} 말합니다. “우리, 한 달만 따로 살아 볼까. 싫어진 건 아니고.” 여행 가방은 벌써 문 앞에 있습니다.',['가지 말라고 한다','{N|이} 가방을 풀었습니다. 양말 한 켤레만 빼고요.',5,{stress:7}],['다녀오라고 한다','3주 만에 왔습니다. “재미없더라.” 그 말이 고마운 게 분했습니다.',2,{stress:10,insight:2}]],['저녁 식탁이 조용합니다. {N|이} 숟가락을 놓습니다. “우리 언제부터 이렇게 됐지.”',['처음 만난 데로 데려간다','간판이 바뀌어 있었습니다. 문 앞에서 {N|이} 처음 그 말을 똑같이 했습니다. 나도 똑같이 대답했습니다.',14,{heart:5,stress:-8}],['모르겠다고 한다','텔레비전 소리를 키웠습니다. 둘 다 보지 않았습니다.',-10,{stress:8}]]]};
const YEARS=[1,5,10,20,30],ANNI=['종이처럼 얇은 1년이랍니다','다섯 해입니다. 컵이 두 번 깨졌고 두 번 다시 샀습니다','열 해입니다. 이제 냉장고 소리도 둘이 같이 압니다','스무 해입니다. 사진 속 두 사람이 자식뻘입니다','서른 해입니다. {N|이} 내 약까지 챙겨 놓았습니다'];
const wedGrade=v=>v>=72?['good','잘한 결혼']:v>=45?['ok','버틴 결혼']:['bad','아픈 결혼'];
const api={WHO,LIKE,KNOWN,NAT,GOOD,natOf,SIGN,EVE,PLACES,TRIPS,GIFTS,likes,giftUp,stage,fade,readOf,RINGS,yes,WEDS,HOUSE,YEARS,ANNI,wedGrade,hash,cap};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
/* ================= screen ================= */
const PR=root.VerdictPrologue;for(const [id,w] of Object.entries(WHO))PR.LOVE[id]=[w[0],w[1],w[2]];
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,Mk=()=>root.VerdictMarket,pre=()=>T()?.pre||null,on=()=>!!T()&&!T().pre&&!S.couple&&!S.ended;
const seed=()=>T().lseed??=Math.floor(Math.random()*1e9),mon=()=>T().m;
const nameOf=id=>PR.LOVE[id][0],img=id=>PR.lface(id),job=id=>WHO[id]?.[3]||{yeoreum:'응급의학과 의사',doyun:'변호사',ideun:'소방관'}[id];
/* somebody from the young years comes along as they are */
function L(){const t=T();if(!on())return null;if(!t.l&&t.f.lover)t.l={id:t.f.lover,v:t.f.married?72:Math.min(66,40+(t.f.love||0)*4),m0:-40,last:t.m,s:[0,1,2],sure:1,g:[],...(t.f.married?{wed:-14}:{})};return t.l||null}
const nat=(l=L())=>natOf(seed(),l.id),wed=(l=L())=>l?.wed!=null;
const fill=(x,id)=>Ci().fill(x,nameOf(id));
const J=k=>`<i data-juice="${k}" hidden></i>`,quote=t=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(t)}</blockquote>`,FX=d=>`<p class="mo-fx">${Mo().FXhtml(d)}</p>`,won=n=>Mk().won(n);
const btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,quiet=(a,l,x='')=>`<button class="qk-close" data-action="${a}" ${x}>${l}</button>`;
const opt=(a,i,l,sub='',dis)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${dis?'disabled':''}><span><span>${esc(l)}</span>${sub?`<b>${esc(sub)}</b>`:''}</span></button>`;
const NO='<span hidden></span>',change=fx=>Mo().change(T().st,fx||{}),note=t=>Ci().note(t),price=(k,n)=>Mk().price(k,n,Mk().year());
const face=(id,sub)=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${img(id)}.webp" alt=""></span><div><b>${esc(nameOf(id))}</b><small>${esc(sub||job(id))}</small></div></div>`;
function bump(n){const l=L(),t=T();l.v=cap(l.v+n,0,100);if(l.v>=45&&!t.f.lover){t.f.lover=l.id;l.came=mon();note(`${nameOf(l.id)}${Ci().jo(nameOf(l.id),'과')} 연인이 된 날`);return true}return false}
const seenNow=()=>{L().last=mon()};
/* ---- first meetings */
const gone=()=>(T().lh??=[]).map(x=>x[0]);
const around=()=>Object.keys(WHO).filter(id=>!gone().includes(id)).sort((a,b)=>hash(seed(),'ar',Math.floor(mon()/2),a)-hash(seed(),'ar',Math.floor(mon()/2),b)).slice(0,2);
function open(){if(!on())return Mk().street();const l=L();return l?card_():meet()}
function meet(){const A=around(),t=T();modal('약속 없는 저녁',`${J('echo')}<p class="fi-lead">${A.length?'집에 바로 가기 싫은 날입니다. 어디로 걸을까요?':'이제 새로 만날 사람이 없습니다. 거리의 불이 하나씩 꺼집니다.'}</p><div class="qk-opts">${A.map((id,i)=>opt('lvMeet',i,WHO[id][4],'',t.ap<1)).join('')}</div>${t.ap<1?'<p class="small">이번 달은 남은 날이 없어요.</p>':''}`,'<button class="btn outline full" data-action="mkStreet">거리로</button>')}
function met(i,intro){const id=intro||around()[i],t=T();if(!id||L()||!intro&&t.ap<1)return;if(!intro)Mo().spend(1,'date');ui.lvId=id;save();modal(nameOf(id),`${J('witness')}${face(id)}<p class="fi-lead">${esc(WHO[id][6])}</p><div class="qk-opts">${opt('lvAsk',0,'이름을 묻고 옆에 앉는다')}${opt('lvAsk',1,'인사만 하고 나온다')}</div>`,NO)}
function ask(i){const id=ui.lvId,t=T();if(!id||L())return;ui.lvId=null;if(i){save();return modal(nameOf(id),`${J('echo')}${quote('문을 나서는데 뒤에서 웃음소리가 들렸습니다. 돌아보지 않았습니다. 돌아볼 걸 그랬습니다.')}`,btn('hubGo','집무실로 ▶'))}
 t.l={id,v:24+Math.min(8,Math.round(Mk().charmNow()/4)),m0:mon(),last:mon(),s:[],g:[]};const d=change({stress:-8,heart:2});note(`${nameOf(id)}${Ci().jo(nameOf(id),'을')} 처음 만난 날`);save();modal(nameOf(id),`${J('order')}${face(id)}${quote(WHO[id][7])}${FX(d)}<p class="small">두 달 넘게 안 보면 마음이 식어요. 만날수록 어떤 사람인지 보여요.</p>`,btn('lvOpen','번호를 저장한다 ▶'))}
/* ---- the card of one person */
const reading=l=>readOf(seed(),l.id,l.s.length,T().st.insight,l.sure);
function card_(){const l=L(),t=T(),w=wed(l),q=mon()-l.last,r=reading(l),g=w?wedGrade(l.v):null,no=t.ap<1,mths=mon()-l.m0,wine=Mk().state()?.wine?.length||0;
 modal(nameOf(l.id),`<div class="lv-top"><img class="bg" src="./art/${w?'hero-studio':'tile-reputation'}.jpg" alt=""><img class="me" src="./art/people/${img(l.id)}.webp" alt="${esc(nameOf(l.id))}"><span>${w?'부부':stage(l.v)}</span></div>
 <p class="lv-job">${esc(job(l.id))} · ${w?`결혼 ${Math.max(1,Math.floor((mon()-l.wed)/12)+1)}년째`:mths>11?`만난 지 ${Math.floor(mths/12)}년`:`만난 지 ${Math.max(1,mths)}달`}</p>
 <div class="lv-bar" role="img" aria-label="${w?g[1]:stage(l.v)}"><i style="transform:scaleX(${l.v/100})" class="${l.v<30?'low':''}"></i>${w?'':'<s style="left:45%"></s><s style="left:70%"></s>'}</div>
 <p class="lv-say ${q>=2?'bad':''}">${q>=2?`${q}달째 제대로 못 봤어요. 마음이 식고 있어요`:w?g[1]==='아픈 결혼'?'요즘 식탁이 조용해요':'오늘도 같은 집으로 돌아가요':'이번 달에 봤어요'}</p>
 <ul class="ci-list"><li><b>좋아하는 것</b><span>${l.s.length||l.sure?LIKE[likes(l.id)]:'아직 몰라요. 한 번 더 만나 봐요'}</span></li><li><b>내가 본 이 사람</b><span>${r?`${NAT[r][1]}.${l.sure?'':' 틀렸을 수도 있어요'}`:'아직 모르겠어요. 겪어 봐야 알아요'}</span></li>${w?`<li><b>살림</b><span>매달 ${NAT[nat(l)][3]>=0?`${won(NAT[nat(l)][3])}을 보태요`:`${won(-NAT[nat(l)][3])}이 더 나가요`}</span></li>`:''}</ul>
 <div class="lv-acts"><button data-action="lvDate" ${no?'disabled':''}>${w?'둘만의 저녁':'만난다'}</button><button data-action="lvGift">선물</button><button data-action="lvTrip" ${t.ap<3?'disabled':''}>여행</button><button data-action="lvWine" ${wine&&!no?'':'disabled'}>와인 ${wine}병</button></div>${no?'<p class="small mk-tip">이번 달은 남은 날이 없어요.</p>':''}`,`<div class="t4-stack">${!w&&l.v>=70?btn('lvRing','반지를 내민다 ▶'):''}<button class="btn outline full" data-action="hubGo">돌아가기</button>${quiet('lvEnd',w?'헤어지자고 한다':'그만 만난다')}</div>`)}
function dates(){const t=T();if(!L()||t.ap<1)return;modal('어디서 만날까요?',`${J('echo')}${face(L().id)}<div class="qk-opts">${PLACES.map((p,i)=>opt('lvPlace',i,p[0],p[1]?won(price('day',p[1])):'돈이 안 들어요',Mk().have()<price('day',p[1]))).join('')}</div>`,quiet('lvOpen','그만둔다'))}
function evening(i){const l=L(),t=T(),p=PLACES[i],c=p&&price('day',p[1]);if(!l||!p||t.ap<1||Mk().have()<c)return;Mk().pay(c);Mo().spend(1,'date');seenNow();const n=nat(l),left=[0,1,2].filter(k=>!l.s.includes(k)),show=left.length&&hash(seed(),'sg',mon(),l.n=(l.n||0)+1)<.68;const k=show?left[0]:l.n%EVE.length;ui.lvS=[show?1:0,k,p[2]+(n==='spend'&&i===2?3:0)+Math.min(3,Math.floor(Mk().charmNow()/10))];if(show)l.s.push(k);const s=show?SIGN[n][k]:EVE[k];save();modal(nameOf(l.id),`${J('witness')}${face(l.id)}<p class="fi-lead">${esc(fill(s[0],l.id))}</p><div class="qk-opts">${[1,2].map(j=>opt('lvPick',j,fill(s[j][0],l.id))).join('')}</div>`,NO)}
function picked(j){const l=L(),z=ui.lvS;if(!l||!z)return;ui.lvS=null;const s=(z[0]?SIGN[nat(l)]:EVE)[z[1]][j];if(!s)return;const r0=reading({...l,s:z[0]?l.s.slice(0,-1):l.s}),came=bump(Math.round((s[2]+z[2])*(l.v>75?.6:1))),r=reading(l),d=change(s[3]);save();modal(nameOf(l.id),`${J('echo')}${quote(fill(s[1],l.id))}${FX(d)}${r&&r!==r0?`<p class="ca-up">${esc(NAT[r][1])}</p>`:''}${came?`<p class="ca-up">${esc(nameOf(l.id))}${Ci().jo(nameOf(l.id),'과')} 연인이 됐어요</p>`:''}`,`<div class="t4-stack">${btn('hubGo','집무실로 ▶')}${quiet('lvOpen',`${esc(nameOf(l.id))} 보기`)}</div>`)}
/* ---- presents: paid for in market.js. Before the robe they only make the young love a little surer */
function gift(kind,cost,label,pic=''){const t=T();if(pre()){const id=t.f.lover;if(!id)return;const twice=t.pre.gave===t.pre.t;t.pre.gave=t.pre.t;if(!twice)t.f.love=(t.f.love||0)+1;const d=change({stress:-5,heart:1});save();return modal(nameOf(id),`${J('order')}${face(id,'연인')}${quote(fill(cost>30?'“이거 얼마야? 아니다, 말하지 마.” {N|이} 상자를 닫았다가 다시 열었습니다. 세 번이나요.':'{N|이} 받자마자 냄새를 맡고, 뒤집어 보고, 가방 제일 안쪽에 넣었습니다.',id))}${FX(d)}`,btn('hubGo','돌아가기 ▶'))}
 const l=L();if(!l)return;l.g=(l.g||[]).filter(m=>mon()-m<6);const n=nat(l),up=giftUp(kind,cost,l.id,n,l.g.length),hit=likes(l.id)===kind;l.g.push(mon());if(kind==='letter'||cost>=100)seenNow();const came=bump(up),d=change({stress:-4});save();
 modal(nameOf(l.id),`${J('order')}${pic?`<div class="mk-show">${pic}</div>`:face(l.id)}${quote(fill(l.g.length>3?'“또?” {N|이} 웃었습니다. 지난달 것도 아직 상자째 있습니다.':hit?`${label}. {N|이} 아무 말도 못 하고 한참 들여다봤습니다. “이걸 어떻게 알았어요?” 들은 게 아니라 본 겁니다.`:n==='steady'&&cost>500?'{N|이} 상자를 조용히 밀었습니다. “이런 거 말고, 일요일에 시간 내 줘요.”':n==='spend'&&cost>50?'{N|이} 비명을 질렀습니다. 식당 사람들이 다 봤습니다.':'{N|이} 고맙다고 하고, 돌아가는 길에 한 번 더 고맙다고 문자했습니다.',l.id))}${FX(d)}${hit?'<p class="ca-up">제일 좋아하는 거였어요</p>':''}${came?`<p class="ca-up">연인이 됐어요</p>`:''}`,btn('lvOpen',`${esc(nameOf(l.id))} 보기 ▶`))}
function gifts(){const l=L();if(!l)return;modal('선물',`${J('echo')}${face(l.id)}<div class="qk-opts">${GIFTS.map((g,i)=>opt('mkSmall',i,g[1],g[2]?won(price('gift',g[2])):'시간만 있으면 돼요',Mk().have()<price('gift',g[2]))).join('')}</div>`,`<div class="t4-stack"><button class="btn outline full" data-action="mkTab" data-k="bag">백화점에서 고른다</button>${quiet('lvOpen','그만둔다')}</div>`)}
/* ---- away together: nobody can hide for four days */
function trips(){const l=L(),t=T();if(!l||t.ap<3)return;modal('어디로 갈까요?',`${J('echo')}<div class="qk-opts">${TRIPS.map((x,i)=>opt('lvGo',i,x[0],won(price('day',x[1])),Mk().have()<price('day',x[1]))).join('')}</div>`,'<p class="se-note">같이 자고 같이 먹으면 어떤 사람인지 확실히 알아요</p>'+quiet('lvOpen','그만둔다'))}
function away(i){const l=L(),t=T(),x=TRIPS[i],c=x&&price('day',x[1]);if(!l||!x||t.ap<3||Mk().have()<c)return;Mk().pay(c);Mo().spend(3,'trip');t.trips++;seenNow();const nw=!l.sure;l.sure=1;const came=bump(x[2]),n=nat(l),d=change(x[3]);note(`${nameOf(l.id)}${Ci().jo(nameOf(l.id),'과')} ${x[0]}에 간 날`);save();modal(x[0],`${J('season')}${face(l.id)}${quote(fill(x[4],l.id))}${FX(d)}${nw?`<p class="ca-up">이제 알겠어요. ${esc(NAT[n][0])}이에요</p>`:''}${came?'<p class="ca-up">연인이 됐어요</p>':''}`,btn('lvOpen','돌아온다 ▶'))}
function wines(){const l=L(),w=Mk().state()?.wine||[],y=Mk().year();if(!l||!w.length||T().ap<1)return;modal('어느 병을 딸까요?',`${J('echo')}<div class="qk-opts">${w.map((b,i)=>opt('lvCork',i,Mk().WINES.find(x=>x[0]===b[0])[1],`${Math.max(0,Math.floor(y-b[1]))}년 묵었어요`)).join('')}</div>`,quiet('lvOpen','그만둔다'))}
function cork(i){const l=L(),w=Mk().state()?.wine||[],b=w[i],y=Mk().year();if(!l||!b||T().ap<1)return;w.splice(i,1);Mo().spend(1,'home');seenNow();const x=Mk().WINES.find(z=>z[0]===b[0]),n=Math.floor(y-b[1]),up=Math.round(Mk().wineUp(x[2],y-b[1])*(likes(l.id)==='wine'?1.5:1));bump(up);const d=change({stress:-14});if(n>=5)note(`${n}년 묵힌 ${x[1]} 딴 날`);save();modal(x[1],`${J('order')}<div class="mk-show">${Mk().pic('bottle',x[3])}</div>${quote(fill(n>=10?`${n}년 전 가을에 눕혀 둔 병입니다. {N|이} 날짜를 읽더니 말했습니다. “그때 우리, 뭐 하고 있었지?” 병이 빌 때까지 그 얘기를 했습니다.`:n>=3?'코르크가 부서져서 체에 걸러 마셨습니다. {N|이} 제일 맛있는 와인이라고 했습니다. 거름망 맛이 났습니다.':'아직 떫었습니다. 둘 다 얼굴을 찡그리고 한 잔 더 따랐습니다.',l.id))}${FX(d)}`,btn('lvOpen',`${esc(nameOf(l.id))} 보기 ▶`))}
/* ---- a ring, a wedding */
function ring(){const l=L();if(!l||wed(l)||l.v<70)return;const G=RINGS.map(Mk().goods);modal('무엇을 내밀까요?',`${J('echo')}${face(l.id)}<div class="mk-list">${G.map((g,i)=>{const c=price('ring',g[3]);return `<div class="mk-row">${Mk().pic(g[5],g[6])}<div><b>${esc(g[2])}</b><small>${won(c)}</small></div><span><button type="button" data-action="lvPropose" data-i="${i}" ${Mk().have()<c?'disabled':''}>고른다</button></span></div>`}).join('')}</div><p class="small mk-tip">${l.sure?`내가 아는 ${esc(nameOf(l.id))}${Ci().jo(nameOf(l.id),'은')} ${NAT[nat(l)][0]}이에요.`:'아직 이 사람을 다 안다고는 못 하겠어요.'}</p>`,quiet('lvOpen','아직은 아니다'))}
function propose(i){const l=L(),g=Mk().goods(RINGS[i]),c=g&&price('ring',g[3]);if(!l||!g||wed(l)||l.v<70||Mk().have()<c)return;Mk().pay(c);const ok=hash(seed(),'yes',l.id,mon())<yes(l.v,mon()-l.m0,g[0],nat(l));if(!ok){l.v-=12;Mk().pay(-Math.round(c*.7));const d=change({stress:12});save();return modal(nameOf(l.id),`${J('flip')}${quote(fill('{N|이} 상자를 닫아서 내 손에 다시 쥐여 줍니다. “싫다는 게 아니라, 아직이라는 거예요.” 반지는 다음 날 돌려줬습니다. 3할을 떼였습니다.',l.id))}${FX(d)}`,btn('lvOpen','알겠다고 한다 ▶'))}
 l.ring=g[0];save();modal(nameOf(l.id),`${J('verdict')}<div class="mk-show">${Mk().pic(g[5],g[6])}</div>${quote(fill('{N|이} 대답 대신 손을 내밀었습니다. 손가락이 떨려서 반지가 두 번 미끄러졌습니다. 세 번째에 들어갔습니다.',l.id))}<h4>식은 어떻게 올릴까요?</h4><div class="qk-opts">${WEDS.map((w,j)=>opt('lvWed',j,w[0],won(price('day',w[1])),j>0&&Mk().have()<price('day',w[1]))).join('')}</div>`,'<p class="se-note">모자라면 가족끼리 빚을 조금 내요</p>')}
function marry(j){const l=L(),w=WEDS[j],t=T();if(!l||!l.ring||wed(l)||!w)return;const c=price('day',w[1]);if(j>0&&Mk().have()<c)return;S.cash-=c;Ci().owe();l.wed=mon();l.v=Math.max(l.v,78);l.ev=0;l.yr=0;t.f.married=1;t.f.lover=l.id;const d=change({...w[2],stress:-18});note(`${nameOf(l.id)}${Ci().jo(nameOf(l.id),'과')} 결혼한 날`);save();modal('결혼식',`${J('verdict')}${face(l.id,'오늘부터 식구')}${quote(w[3])}${FX(d)}`,btn('hubGo','같은 집으로 간다 ▶'))}
/* ---- the end of it */
const share=()=>Math.max(0,Math.round(Mk().net()*.35));
function ending(i){const l=L();if(!l)return;const w=wed(l);if(i===undefined)return modal(nameOf(l.id),`${J('witness')}${face(l.id)}<p class="fi-lead">${w?'정말 갈라설까요?':'이제 그만 볼까요?'}</p>${w?`<p class="small">모은 것에서 ${won(share())}쯤을 나눠 줘야 해요.</p>`:''}<div class="qk-opts">${opt('lvEndYes',0,w?'서류를 꺼낸다':'그만 만나자고 한다')}${opt('lvOpen',1,'아니다')}</div>`,NO);part()}
function part(){const l=L(),t=T(),w=wed(l),id=l.id,n=nameOf(id),was=!!t.f.lover;(t.lh??=[]).push([id,w?'이혼':'이별',mon(),NAT[nat(l)][0]]);const c=w?share():0;if(c){S.cash-=c;Ci().owe()}t.l=null;t.f.lover=null;t.f.married=0;const d=change({stress:w?26:was?14:4,heart:2});note(w?'서류에 도장을 찍은 날':`${n}${Ci().jo(n,'과')} 헤어진 날`);save();
 return modal(n,`${J('flip')}${quote(w?`접수창구 직원이 서류를 받다가 내 이름을 두 번 봅니다. 늘 저 창구 뒤에서 보던 서류입니다. 나와 보니 비가 왔고 우산은 ${n}${Ci().jo(n,'이')} 들고 있었습니다. 따로 걸었습니다.`:was?`${n}${Ci().jo(n,'이')} 빌려 간 책을 돌려줬습니다. 내가 밑줄 그은 데마다 연필로 답이 적혀 있었습니다.`:'연락처에서 이름이 조금씩 아래로 내려갔습니다.')}${c?`<p class="small">${won(c)}을 나눠 줬어요.</p>`:''}${FX(d)}`,btn(root.VerdictDestiny.pending()?'dsNext':'hubGo',root.VerdictDestiny.pending()?'계속 ▶':'집무실로 ▶'))}
/* ---- a month goes by */
function month(m){if(!on())return;const t=T(),l=L(),push=(...q)=>root.VerdictDestiny.state().q.push(['c',...q]);if(!l){if(m>=3&&(m-3)%11===0&&(t.lint||0)<4&&around().length){t.lint=(t.lint||0)+1;push('lvintro',around()[0])}return}
 const n=nat(l),w=wed(l),q=m-l.last;l.v=cap(l.v-fade(n,q,w)+(w&&q<1&&l.v<60?.5:0),0,100);
 if(w){S.cash+=NAT[n][3];t.st.stress=cap(t.st.stress+NAT[n][4]*(l.v<35?1:.5)+(l.v<35?3:0),0,100);const a=m-l.wed;for(const [i,at] of [[0,9],[1,30]])if(a>=at&&(l.ev||0)<=i){l.ev=i+1;push('lvhouse',i);break}const y=YEARS[l.yr||0];if(y&&a>=y*12){l.yr=(l.yr||0)+1;if(a<y*12+2)push('lvanni',l.yr-1)}if(l.v<=18&&!l.cut){l.cut=1;push('lvsplit')}}
 else if(l.v<14&&!l.cut){l.cut=1;push('lvgone')}}
const TITLE={lvintro:()=>'규리가 부른 자리',lvhouse:()=>nameOf(L()?.id||T().f.lover||'yeoreum'),lvanni:q=>`결혼 ${YEARS[q[2]]}주년`,lvsplit:()=>'식탁 위의 봉투',lvgone:()=>'마지막 문자'};
function show(q){const [,k,a]=q,D=root.VerdictDestiny,skip=()=>{D.state().q.shift();save();return D.next()},l=L();
 if(k==='lvintro'){if(l)return skip();const n=WHO[a];return modal('규리가 부른 자리',`${J('echo')}<p class="fi-lead">동창회 총무 규리가 전화합니다. “토요일에 뭐 해? 아무것도 안 하지? 내가 아는 ${esc(n[3])}가 있는데.”</p><div class="qk-opts">${opt('lvIntro',0,'토요일에 나간다')}${opt('lvIntro',1,'바쁘다고 한다')}</div>`,NO)}
 if(!l||k!=='lvgone'&&!wed(l))return skip();
 if(k==='lvhouse'){const s=HOUSE[nat(l)][a];l.sure=1;return modal(nameOf(l.id),`${J('witness')}${face(l.id)}<p class="fi-lead">${esc(fill(s[0],l.id))}</p><div class="qk-opts">${[1,2].map(j=>opt('lvHouse',j,fill(s[j][0],l.id),s[j][4]?`${won(price('day',s[j][4]))} 들어요`:'')).join('')}</div>`,NO)}
 if(k==='lvanni')return modal(TITLE.lvanni(q),`${J('season')}${face(l.id)}<p class="fi-lead">${esc(fill(ANNI[a],l.id))}.</p><div class="qk-opts">${opt('lvAnni',0,'처음 만난 곳에 간다',won(price('day',30)))}${opt('lvAnni',1,'편지를 쓴다')}${opt('lvAnni',2,'재판이 있다고 한다')}</div>`,NO);
 if(k==='lvsplit')return modal('식탁 위의 봉투',`${J('exclude')}${face(l.id)}<p class="fi-lead">${esc(fill('식탁 위에 봉투가 있습니다. 매일 재판에서 보던 서식입니다. {N|이} 이름과 도장을 벌써 찍어 두었습니다. “당신은 남의 얘기는 다 들으면서.”',l.id))}</p><div class="qk-opts">${opt('lvSplit',0,'한 번만 더 해 보자고 한다',`상담 ${won(price('day',260))}`)}${opt('lvSplit',1,'도장을 찍는다',`${won(share())}쯤 나눠요`)}</div>`,NO);
 return modal('마지막 문자',`${J('exclude')}${face(l.id)}<p class="fi-lead">${esc(fill('‘우리 이제 그만 봐요. 기다리는 게 제일 싫은 사람이었는데, 너무 오래 기다렸어요.’ {N}에게서 온 문자입니다. 보낸 시각은 재판 중이던 오후 세 시입니다.',l.id))}</p><div class="qk-opts">${opt('lvGone',0,'지금 바로 찾아간다')}${opt('lvGone',1,'미안하다고 답한다')}</div>`,NO)}
const top=k=>{const q=root.VerdictDestiny.state().q[0];return q?.[1]===k?q:null},shift=()=>root.VerdictDestiny.state().q.shift(),nxt=()=>btn('dsNext',root.VerdictDestiny.pending()?'계속 ▶':'집무실로 ▶');
function answer(k,i){const q=top(k),l=L(),D=root.VerdictDestiny;if(!q)return;shift();let d,t;
 if(k==='lvintro'){save();return i?D.next():met(0,q[2])}if(!l)return D.next();
 if(k==='lvhouse'){const s=HOUSE[nat(l)][q[2]][i];if(s[4]){S.cash-=price('day',s[4]);Ci().owe()}l.v=cap(l.v+s[2],0,100);seenNow();d=change(s[3]);t=fill(s[1],l.id)}
 if(k==='lvanni'){seenNow();if(i===0){S.cash-=price('day',30);Ci().owe()}l.v=cap(l.v+[12,10,-14][i],0,100);d=change([{stress:-12},{heart:3,stress:-8},{stress:6}][i]);t=fill(['주인이 바뀌었는데 그 자리는 그대로였습니다. {N|이} 창가에 앉고 나는 그때처럼 맞은편에 앉았습니다.','판결문보다 오래 걸렸습니다. 네 줄이었습니다. {N|이} 소리 내어 읽다가 셋째 줄에서 멈췄습니다.','{N|이} 알았다고 했습니다. 집에 오니 케이크가 냉장고에 있었습니다. 초가 꽂힌 채로요.'][i],l.id);if(i<2)note(`결혼 ${YEARS[q[2]]}주년`)}
 if(k==='lvsplit'){if(i)return part();S.cash-=price('day',260);Ci().owe();const ok=hash(seed(),'sv',mon())<.4+T().st.heart*.005;if(!ok)return part();l.v=46;l.cut=0;seenNow();d=change({heart:5,stress:8});t=fill('상담실 소파는 둘이 앉기에 조금 좁았습니다. 여섯 번째 날에 {N|이} 봉투를 가방에서 꺼내 찢었습니다. 두 번 찢고 테이프로 붙였다가, 다시 찢었습니다.',l.id)}
 if(k==='lvgone'){const ok=!i&&hash(seed(),'gn',mon())<.35+T().st.heart*.005;if(!ok)return part();l.v=38;l.cut=0;seenNow();d=change({stress:6,heart:3});t=fill('법복을 입은 채로 갔습니다. {N|이} 문을 열고 위아래로 보더니 웃음을 참지 못했습니다. “들어와요. 옷은 벗고요. 무서우니까.”',l.id)}
 save();modal(nameOf(l.id),`${J('echo')}${quote(t)}${FX(d)}`,nxt())}
/* before the robe: four seasons without an evening together and it is over */
function term(did){const t=T(),f=t.f;if(!f.lover||f.married||!pre())return null;const p=t.pre;if((did||[]).some(x=>x==='date')||p.gave===p.t-1){p.quiet=0;return null}p.quiet=(p.quiet||0)+1;const id=f.lover;if(p.quiet<4)return null;p.quiet=0;f.lover=null;f.love=0;(t.lh??=[]).push([id,'이별',-1,'']);const d=change({stress:14});return modal(nameOf(id),`${J('flip')}${face(id)}${quote(fill('‘시험 끝나면, 이라는 말을 네 번 들었어.’ {N}의 마지막 문자입니다. 네 번인지는 세어 보지 않아서 몰랐습니다.',id))}${FX(d)}`,btn('hubGo','휴대폰을 내려놓는다 ▶'))||true}
/* an evening at home counts */
const touch=()=>{const l=L();if(l&&wed(l)){l.v=cap(l.v+3,0,100);l.last=mon()}};
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+(el?.dataset.i??0);if(el?.disabled||!/^lv/.test(a||'')||!T()||S.ended)return before(e);
 const f={lvOpen:open,lvMeet:()=>met(i),lvAsk:()=>ask(i),lvDate:dates,lvPlace:()=>evening(i),lvPick:()=>picked(i),lvGift:gifts,lvTrip:trips,lvGo:()=>away(i),lvWine:wines,lvCork:()=>cork(i),lvRing:ring,lvPropose:()=>propose(i),lvWed:()=>marry(i),lvEnd:()=>ending(),lvEndYes:()=>ending(1),lvIntro:()=>answer('lvintro',i),lvHouse:()=>answer('lvhouse',i),lvAnni:()=>answer('lvanni',i),lvSplit:()=>answer('lvsplit',i),lvGone:()=>answer('lvgone',i)}[a];if(f){e.preventDefault();f();return}return before(e)};
root.VerdictLove={...api,open,month,show,gift,term,touch,title:q=>TITLE[q[1]](q),sub:q=>q[1]==='lvintro'?'소개':wed()?'집':'사람',state:()=>S.turn?.l||null,name:()=>{const id=pre()?T().f.lover:on()?L()?.id:null;return id?nameOf(id):''},
 card:()=>{const l=L();return l?{name:nameOf(l.id),img:img(l.id),low:l.v<32||mon()-l.last>=2,wed:wed(l),v:l.v}:null},nature:()=>{const l=L();return l&&wed(l)?nat(l):null},
 last:()=>{const l=L(),h=S.turn?.lh||[];return l&&wed(l)?{img:img(l.id),name:nameOf(l.id),good:l.v>=45,text:l.v>=72?'아직 같은 집 열쇠를 써요. 열쇠고리도 그때 그거예요':l.v>=45?'많이 싸웠고, 아직 같이 살아요':'같은 집에서 다른 방을 써요'}:h.some(x=>x[1]==='이혼')?{img:img(h.filter(x=>x[1]==='이혼').at(-1)[0]),name:nameOf(h.filter(x=>x[1]==='이혼').at(-1)[0]),good:false,text:'가끔 안부 문자가 와요. 한 줄씩요'}:null}};
})(typeof window!=='undefined'?window:globalThis);
