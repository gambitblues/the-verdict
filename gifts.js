/* THE VERDICT v17.1 — giving and being given (planner, 2026-12-30: "저걸 선물하기도 넣어야겠네 반대로 나도 받을수있는데 청탁인거같은 인물들엔 거절하기가 있어야하고 … 가족들은 그냥 주고 받을수 있고
 * 이성친구의 직업 집안사정에 따라 연애, 결혼시에 선물이나 재력이 달라지겠네").
 *  GIVE   anything on the shelves can go to the one beside me, to family, to a friend. Public servants and reporters may not take much, and say so
 *  GET    the one beside me gives what that person can: the house they come from (kin.js worthOf), the work, the years. What is given to me helps like what I bought (perks.js)
 *  WED    what the other family brings when we marry
 *  ASK    a gift from somebody who wants something. Taking it is worth as much as any other, until the day it is found, and then the thing goes too
 * Nothing on the screen says which is which: who gives, when, and what lies on my desk that week is in the text. Pure data first (tests/gifts.test.cjs). Saved in S.turn.gf {seen, back, last, wed}. */
(root=>{
'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
/* by the money of 2026: what somebody of this much would choose */
const BAND=[[2,40],[30,90],[200,440],[420,1000],[1500,2500],[2400,8300]];
const MONEYED=/의사|변호사|대표|펀드|총수|투자|가수|배우|파일럿/,LEAN=/학생|무명|작가|수습|봉사/;
const level=({fam=1,job='',nat='',wed=false,own=1})=>cap(fam+(MONEYED.test(job)?1:LEAN.test(job)?-1:0)+(own===2?1:0)+(wed?1:0)+(nat==='spend'?1:nat==='steady'?-1:0),0,5);
const pickItem=(goods,have,lv,u,car)=>{for(let l=lv;l>=0;l--){const L=goods.filter(g=>g[1]!=='ring'&&(car||g[1]!=='car')&&g[3]>=BAND[l][0]&&g[3]<=BAND[l][1]&&!have.includes(g[0]));if(L.length)return L[Math.floor(u*L.length)]}return null};
/* how much nearer: dearer is nearer, but slower and slower; the second in half a year is only a second */
const nearer=(base,fit=1,soon=false)=>Math.max(1,Math.round(cap(2+3.6*Math.log10(base+1),2,18)*fit*(soon?.35:1)));
const TASTE={frank:'neat',fun:'cool',deed:'plain',warm:'plain'},OFFICIAL=['chaewon','munjeong','sangwoo','eunbyeol','sechan','jihye','yunseul','haneul','boram','ideun'],LIMIT=2016.75;
/* ---- what they say when it is I who give. {G} the thing */
const THANKS={
 mom:['엄마가 {G|을} 꺼내 보더니 다시 상자에 넣었습니다. “이건 아껴 써야지.” 다음 주에 보니 시장에 갈 때 쓰고 있었습니다.','“이런 거 안 해도 된다니까.” 엄마는 그날 저녁 이모 셋에게 차례로 전화했습니다.','엄마가 값부터 물었습니다. 반만 불렀는데도 등짝을 맞았습니다.'],
 dad:['아빠가 {G|을} 한참 들여다보다가 말했습니다. “내 건 아직 멀쩡한데.” 다음 날 아침부터 그것만 썼습니다.','아빠는 고맙다는 말 대신 내 차를 닦아 놨습니다.','아빠가 친구 모임에 {G|을} 가져갔습니다. 세 시간 동안 내 얘기만 했답니다.'],
 sib:['동생이 소리를 지르며 {G|을} 받았습니다. 삼십 분 뒤에 묻습니다. “혹시 나한테 뭐 부탁할 거 있어?”','동생이 {G} 사진을 스무 장 찍어 올렸습니다. 글은 한 줄이었습니다. ‘우리 집 자랑.’','“나 이거 빌려 달라고 할 참이었는데.” 동생이 {G|을} 꼭 안았습니다.'],
 frank:['{N|이} {G|을} 보고 물었습니다. “너 무슨 일 있어?” 없다고 하자 그제야 웃었습니다.','“비싼 거잖아. 다음엔 밥이나 사.” 그러면서 {N|은} 그 자리에서 바로 썼습니다.'],
 warm:['{N|이} {G|을} 두 손으로 받았습니다. “나 이런 거 처음 받아 봐.” 목소리가 조금 떨렸습니다.','{N|이} 포장지를 찢지 않고 접어서 가방에 넣었습니다.'],
 fun:['{N|이} {G|을} 들고 가게를 한 바퀴 돌았습니다. 모르는 손님 둘이 박수를 쳤습니다.','“오늘부터 형제다.” {N|이} 밥값을 냈습니다. 술값도 냈습니다.'],
 deed:['{N|은} 별말이 없었습니다. 다음 날 우리 집 고장 난 수도꼭지를 고쳐 놓고 갔습니다.','{N|이} {G|을} 받고 고개만 끄덕였습니다. 그 뒤로 어디든 가지고 다닙니다.'],
 no:['{N|이} {G|을} 도로 내밀었습니다. “마음만 받을게. 나 이거 받으면 신고해야 돼.” 가게에 돌려주고 돈을 돌려받았습니다.','“이 일 하면서 이런 거 받으면 안 되는 거 알잖아.” {N|이} 웃으며 상자를 닫아 줬습니다. 커피는 같이 마셨습니다.']};
/* ---- given to me by the one beside me: [id, title, text‖question]. once each */
const LOVE=[
 ['birth','생일 저녁','{N|이} 저녁을 먹다 말고 식탁 밑에서 상자를 꺼냈습니다. 안에 {G|이} 들어 있습니다.‖“생일 축하해. 마음에 들어?”'],
 ['desk','야근하는 날','밤 아홉 시, {N|이} 도시락을 들고 왔습니다. 도시락 밑에 {G} 상자가 깔려 있습니다.‖“요즘 너무 힘들어 보여서. 이거 써 볼래?”'],
 ['year','만난 지 몇 해','처음 만난 자리에 다시 앉았습니다. {N|이} 그날 내가 한 말을 토씨까지 기억합니다. 그러더니 {G|을} 꺼냅니다.‖“그동안 고마웠어. 받아 줄래?”'],
 ['bonus','보너스 받은 날','{N|이} 보너스를 받았답니다. 자기 것은 양말 한 켤레만 사고 내 {G|을} 사 왔습니다.‖“네 거 먼저 샀어. 괜찮지?”'],
 ['rain','다툰 다음 날','어제 크게 다퉜습니다. 현관 앞에 {N|이} 놓고 간 {G|이} 있습니다. 쪽지에는 ‘어제 일은 어제 일’이라고 적혀 있습니다.‖뭐라고 답할까요?'],
 ['look','가게 앞에서 본 것','지난달에 가게 유리창 앞에서 {G|을} 3초쯤 봤습니다. 사고 싶다고 말한 적은 없습니다. 오늘 {N|이} 그걸 내밉니다.‖“그때 보고 있던 거 맞지?”'],
 ['trip','출장에서 돌아온 날','{N|이} 출장에서 돌아왔습니다. 가방 절반이 {G} 상자였습니다. 자기 옷은 비닐봉지에 담아 왔습니다.‖“가게 앞을 지나는데 네 생각이 나서. 어때?”'],
 ['old','오래 모은 돈','{N|이} 저금통을 깼습니다. 동전 바꾸는 데 두 시간이 걸렸답니다. 그 돈으로 {G|을} 샀습니다.‖“생각보다 많이 들었더라. 써 줄 거지?”']];
/* ---- family */
const HOME=[
 ['mom','momfirst','엄마의 적금','엄마가 5년 부은 적금을 찾았답니다. 나한테 {G|을} 내밉니다.‖“너 첫 월급 때 내복 사 줬잖아. 나도 하나 해 주자, 응?”'],
 ['dad','daduse','아빠가 고른 것','아빠가 백화점에 혼자 다녀왔습니다. 점원에게 ‘우리 애가 법 공부한 애’라고 세 번 말했답니다. 손에 {G|이} 들려 있습니다.‖“이거 요즘 사람들 쓰는 거 맞냐?”'],
 ['sib','sibjob','동생의 첫 월급','동생이 첫 월급을 받았습니다. 봉투는 부모님께 드리고 나한테는 {G|을} 줍니다.‖“어릴 때 내 숙제 해 준 값이야. 받을 거지?”'],
 ['mom','mombag','이모가 물려준 것','엄마가 이모한테 받아 둔 {G|을} 꺼냈습니다. 상자도 안 뜯은 새것입니다.‖“나는 쓸 데가 없다. 네가 쓸래?”'],
 ['dad','dadsell','아빠의 중고 거래','아빠가 중고 거래를 배웠습니다. 오래된 카메라를 팔아 {G|을} 샀답니다.‖“카메라는 이제 안 찍어. 이게 낫지?”'],
 ['sib','sibsorry','빌려 간 돈','동생이 3년 전에 빌려 간 돈 대신 {G|을} 가져왔습니다. 값을 보니 빌려 간 돈보다 조금 비쌉니다.‖“이자까지 쳤어. 이걸로 끝내 줄래?”']];
/* ---- a friend, with nothing behind it */
const PAL=[
 ['move','이사 간 집','{N|이} 이사하면서 짐을 줄인답니다. 한 번도 안 쓴 {G|을} 나한테 가져왔습니다.‖“나는 안 쓰는데 너는 쓸 것 같아서. 가질래?”'],
 ['bet','십 년 전 내기','십 년 전에 {N|과} 한 내기가 있습니다. 나는 잊었는데 {N|은} 적어 뒀답니다. 오늘 {G|을} 들고 왔습니다.‖“내가 졌으니까. 약속은 약속이지?”'],
 ['night','그날 밤 전화','{N|이} 작년 겨울 얘기를 꺼냅니다. 새벽 세 시에 전화를 받아 준 날입니다. 그 말을 하면서 {G|을} 내밉니다.‖“그때 네가 받아 줘서 살았어. 이거 받아 줄래?”'],
 ['raffle','경품 1등','{N|이} 동네 마트 경품에서 1등을 했습니다. 상품으로 {G|을} 받았답니다. 집에 같은 게 이미 있답니다.‖“너 줄게. 대신 밥 한 번 사, 어때?”'],
 ['shop','가게를 접는 날','{N|의} 사촌이 가게를 접습니다. 마지막 남은 {G|을} {N|이} 나한테 가져왔습니다. 영수증도 그대로 있습니다.‖“정리하는 거라 거저야. 쓸래?”'],
 ['ret','갚는 마음','{N|이} 지난번 내가 준 선물 얘기를 합니다. 받기만 하면 잠이 안 온답니다. {G} 상자를 밀어 놓습니다.‖“나도 하나 하자. 괜찮지?”']];
/* ---- somebody who wants something. j: which chairs · who [name, what, face] or a friend's id · like: the price band · seed kind */
const PUB='judge pros pol cons',BAR='law solo pub corp prof';
const ASK=[
 {id:'golfwatch',j:PUB,pal:'seongu',lv:4,as:'gf:pub',t:'골프장 사물함',x:'{N|이} 골프장 사물함 열쇠를 줍니다. 안에 {G|이} 있습니다. {N}네 회사 재판이 다음 달에 옆방에서 시작됩니다.‖“친구끼리 이 정도는 괜찮잖아?”'},
 {id:'chair',j:PUB,pal:'myeongsik',lv:5,as:'gf:pub',t:'회장님의 차 열쇠',x:'{N|이} 밥을 먹다 열쇠를 식탁에 놓습니다. 밖에 {G|이} 서 있습니다. {N|의} 건물 허가 소송이 두 번째 재판까지 갔습니다.‖“안 타는 차야. 자네가 몰아 주겠나?”'},
 {id:'fruit',j:'judge pros',who:['과일 가게 배달원','보낸 사람 이름 없음','m3-10'],lv:3,as:'gf:pub',t:'무거운 배 상자',x:'집 앞에 배 상자가 왔습니다. 배가 든 상자치고 너무 가볍습니다. 배 두 알 밑에 {G|이} 있습니다. 보낸 사람 자리는 비어 있고 전화번호 뒷자리가 이번 주에 맡은 사건 기록에도 나옵니다.‖이 상자를 어떻게 할까요?'},
 {id:'tailor',j:'judge pros cons',who:['오래된 변호사 선배','세 해 만에 온 연락','l-m1'],lv:3,as:'gf:pub',t:'세 해 만의 안부',x:'세 해 동안 연락이 없던 선배가 {G|을} 들고 왔습니다. 안부를 묻고 아이 얘기를 하더니 나가면서 한마디 합니다. “아, 다음 주에 자네 앞에 서네.”‖선배에게 뭐라고 할까요?'},
 {id:'mother',j:PUB,who:['모르는 사람','엄마 가게에 온 손님','f3-7'],lv:2,as:'gf:pub',t:'엄마 가게에 맡긴 상자',x:'손님이 우리 가게에 {G|을} 맡기고 갔답니다. 자식에게 꼭 전해 달라고 했답니다. 이름을 듣고 보니 내가 맡은 사건의 피고인 가족입니다.‖맡겨 둔 상자를 어떻게 할까요?'},
 {id:'aide',j:'pol',who:['건설협회 부회장','후원회에서 만난 사람','m3-13'],lv:4,as:'gf:pub',t:'후원회가 끝난 뒤',x:'후원회가 끝나고 부회장이 외투를 바꿔 들었다며 내 외투를 돌려줍니다. 주머니에 {G} 상자가 들어 있습니다. 그 협회가 바꿔 달라는 법안이 이번 주에 올라옵니다.‖부회장에게 뭐라고 할까요?'},
 {id:'thanks',j:'judge pros',who:['지난 사건의 유족','삼 년 전에 끝난 사건','f3-10'],lv:0,as:null,t:'삼 년 만의 편지',x:'삼 년 전에 끝난 사건의 유족이 찾아왔습니다. 편지 한 통과 {G|을} 내밉니다. 그 사건은 확정됐고 다른 재판도 없습니다. 손을 조금 떱니다.‖“이제야 왔습니다. 받아 주시겠어요?”'},
 {id:'othersec',j:BAR,who:['상대편 회사 상무','다음 주에 만날 상대','m3-8'],lv:4,as:'gf:law',t:'상대편이 보낸 상자',x:'상대편 회사 상무가 커피나 하자고 합니다. 커피가 나오기 전에 {G|이} 먼저 나옵니다. 우리 의뢰인은 이 사람을 믿지 말라고 했습니다.‖“합의할 금액만 조금 낮춰 봅시다. 어떻습니까?”'},
 {id:'broker',j:'law solo',who:['사건을 모아 온다는 사람','명함에 회사 이름이 없음','m3-17'],lv:3,as:'gf:law',t:'명함 뒤의 숫자',x:'교통사고 환자를 소개해 주겠다는 사람이 {G|을} 놓고 갑니다. 명함 뒷면에 ‘한 건당 3할’이라고 적혀 있습니다. 소개비를 주고 사건을 받는 건 불법입니다.‖이 사람과 일할까요?'},
 {id:'vendor',j:'corp',who:['납품 업체 대표','계약 심사 이틀 전','f3-11'],lv:3,as:'gf:law',t:'계약서 사이에 낀 상자',x:'계약서를 검토해 달라며 온 서류 봉투에 {G|이} 들어 있습니다. 이틀 뒤에 업체 세 곳 가운데 하나를 고릅니다. 이 업체의 계약서에만 빠진 조항이 있습니다.‖봉투를 어떻게 할까요?'},
 {id:'student',j:'prof',who:['졸업반 학생의 부모','성적 발표 전날','f3-5'],lv:2,as:'gf:law',t:'성적 발표 전날',x:'연구실에 학생의 부모가 왔습니다. 논문 심사 얘기를 꺼내며 {G|을} 책상에 올려놓습니다. 그 학생은 제출한 논문 두 쪽을 설명하지 못했습니다.‖“한 번만 잘 봐 주시겠습니까?”'},
 {id:'client',j:'solo law pub',who:['무죄를 받은 의뢰인','지난달에 끝난 사건','f3-2'],lv:1,as:null,t:'도시락집의 첫 손님',x:'지난달에 사건이 끝난 의뢰인이 도시락 가게를 열었습니다. 첫 달에 번 돈으로 {G|을} 샀답니다. 맡은 사건은 다 끝났고 더 맡길 일도 없답니다.‖“첫 손님은 변호사님이에요. 받아 주실 거죠?”'}];
const askOf=id=>ASK.find(a=>a.id===id);
const asks=(job,done,met)=>ASK.filter(a=>a.j.split(' ').includes(job)&&!done.includes(a.id)&&(!a.pal||met.includes(a.pal)));
/* three answers: to somebody close, and to somebody who may want something */
const NEAR=[['고맙게 잘 쓸게요‖gain'],['나도 하나 사 줄게요‖care'],['마음만 받을게요‖frank']],FAR=[['고맙게 받는다‖gain'],['그 자리에서 돌려준다‖rule'],['받은 사실을 신고한다‖check']];
const TOOK={bad:['상자를 서랍 맨 아래 칸에 넣었습니다. 열쇠를 어디 뒀는지 하루에 두 번씩 확인합니다.','집에 와서 {G|을} 꺼내 봤습니다. 잘 어울립니다. 누가 물으면 뭐라고 할지 세 가지를 생각해 뒀습니다.'],good:['받고 나니 상대가 그제야 숨을 내쉬었습니다. 집에 오는 길에 편지를 한 번 더 읽었습니다.','{G} 상자 안에 쪽지가 있었습니다. ‘덕분에 삽니다.’ 쪽지는 지갑에 넣었습니다.']},
 BACK={bad:['상대는 웃으면서 상자를 도로 들었습니다. 엘리베이터 문이 닫힐 때는 웃고 있지 않았습니다.','돌려주고 나서 돌려줬다는 기록을 날짜와 시간까지 적어 뒀습니다.'],good:['상대가 상자를 다시 가방에 넣었습니다. 편지는 두고 갔습니다. 규정이 그렇다고 두 번 설명했습니다.','마음만 받겠다고 하자 상대가 고개를 숙였습니다. 다음 주에 김치 한 통이 왔습니다. 그건 다 같이 먹었습니다.']},
 TOLD_={bad:['신고서를 쓰는 데 한 시간이 걸렸습니다. {G|은} 봉투에 담겨 다른 방으로 갔습니다. 다음 날부터 몇 사람이 인사를 짧게 합니다.','담당자가 물건 사진을 찍고 번호를 붙였습니다. “이렇게 바로 오신 분은 올해 처음이에요.”'],good:['담당자가 서류를 보더니 끝난 사건이라 문제가 없다고 했습니다. 그래도 상대에게 조사 전화가 한 통 갔습니다. 미안하다고 편지를 썼습니다.']};
/* ---- the other family, on the day we marry, by the house they come from */
const WED=[
 {t:'손으로 지은 이불',x:'{N|의} 부모님이 이불 한 채를 보내셨습니다. 석 달 동안 직접 지으셨답니다. 이불 사이에 봉투가 있습니다. 두 분 형편을 생각하면 큰돈입니다.‖봉투는 어떻게 할까요?',won:300,o:[['잘 쓰겠다고 전화한다‖ease','이불은 겨울마다 꺼냅니다. 봉투로는 세탁기를 샀습니다. 돌아갈 때마다 두 분 생각이 납니다.',1,2],['봉투만 돌려 드린다‖care','봉투를 돌려 드리자 {N|의} 어머니가 한참 만에 받으셨습니다. 그날 밤 {N|이} 내 손을 오래 잡고 있었습니다.',0,9],['돈을 보태 가전을 사 드린다‖gain','봉투에 내 돈을 보태 냉장고를 바꿔 드렸습니다. {N|의} 아버지가 냉장고 문을 하루에 열 번씩 여신답니다.',-1,12]]},
 {t:'가전제품 한 벌',x:'{N|의} 부모님이 살림에 보태라며 돈을 보내셨습니다. 문자에는 ‘우리 때는 숟가락 두 개로 시작했다’고 적혀 있습니다.‖이 돈을 어떻게 쓸까요?',won:3000,o:[['둘이 살림을 채운다‖ease','냉장고와 소파를 샀습니다. 두 분이 오실 때마다 소파에 먼저 앉으십니다.',1,3],['절반만 받는다‖rule','절반을 돌려 드렸더니 {N|의} 아버지가 우리 집 통장을 따로 만들어 넣어 두셨답니다. 애 생기면 주신답니다.',.5,6],['쓸 곳을 함께 정한다‖ask','셋이서 두 시간 동안 의논했습니다. 결국 비상금으로 남겨 뒀습니다. {N|이} 그날부터 가계부를 씁니다.',1,5]]},
 {t:'집에 보태라는 돈',x:'{N|의} 집에서 사람이 왔습니다. 봉투가 아니라 서류입니다. 집을 살 때 보태라며 큰돈을 보내겠다고 합니다. 서류 끝에 ‘명절은 우리 집에서’라는 손 글씨가 있습니다.‖두 집안의 첫 약속을 어떻게 할까요?',won:20000,o:[['감사히 받는다‖gain','돈이 들어왔습니다. 그해 명절 아침, 여섯 시에 전화가 왔습니다. 언제 오느냐고요.',1,-3],['명절 얘기부터 정한다‖frank','명절은 번갈아 가기로 했습니다. 돈은 절반만 왔습니다. {N|이} 엘리베이터에서 웃음을 참지 못했습니다.',.5,6],['받지 않는다‖rule','서류를 돌려보냈습니다. {N|의} 아버지가 직접 전화하셨습니다. “자네 고집은 마음에 드네.”',0,8]]}];
/* names on boxes end in letters and numbers: 세이코 5가 · 포르쉐 911을 · X5가 */
const TAIL={0:1,1:1,2:0,3:1,4:0,5:0,6:1,7:1,8:1,9:0,L:1,M:1,N:1,R:1},josa=(n,p)=>{const c=n.at(-1),h=c.charCodeAt(0),b=h>=0xAC00&&h<=0xD7A3?(h-0xAC00)%28>0:!!TAIL[c.toUpperCase()],P={이:['이','가'],은:['은','는'],을:['을','를'],과:['과','와']}[p];return P?P[b?0:1]:p};
const api={josa,BAND,level,pickItem,nearer,TASTE,OFFICIAL,LIMIT,THANKS,LOVE,HOME,PAL,ASK,askOf,asks,NEAR,FAR,TOOK,BACK,TOLD_,WED,hash,cap};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const T=()=>S.turn,K=()=>S.turn?.k,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,Lv=()=>root.VerdictLove,Ds=()=>root.VerdictDestiny,Kn=()=>root.VerdictKin,PR=()=>root.VerdictPrologue,Pa=()=>root.VerdictParents;
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));
const on=()=>!!T()&&!T().pre&&!!K()&&!S.ended,G=()=>T().gf??={seen:[],back:[],last:{},wed:[]},mon=()=>T().m,seed=()=>Ds().state().seed??1,job=()=>root.VerdictWorkPlay?.job?.()||'judge',P=id=>Ci().PEOPLE[id],goods=id=>Mk().goods(id),year=()=>Mk().year();
const J=k=>`<i data-juice="${k}" hidden></i>`,{esc,quote,btn,quiet,opt}=Mk().port,FX=d=>`<p class="mo-fx">${Mo().FXhtml(d)}</p>`,change=fx=>Mo().change(T().st,fx||{},.09),won=n=>Mk().won(n),price=g=>Mk().price(g[1],g[3],year());
const face=(src,n,s)=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${src}.webp" alt=""></span><div><b>${esc(n)}</b><small>${esc(s)}</small></div></div>`,show_=g=>`<div class="mk-show sm">${Mk().pic(g[5],g[6],g[0])}</div>`;
const say=(t,n,g)=>{const N=g?Mk().called(g,year()):'';return Ci().fill(g?t.replace(/\{G\|([^}]+)\}/g,(_,p)=>N+josa(N,p)).replace(/\{G\}/g,N):t,n)};
const loved=()=>{const l=Lv()?.state();return l&&l.id?l:null},nameOf=id=>id==='mom'?'엄마':id==='dad'?'아빠':id==='sib'?'동생':P(id)?.[0]||PR().LOVE[id]?.[0]||'',src=id=>id==='mom'?(mon()-(T().m0||0)>140?'f3-3':'f2-7'):id==='dad'?Pa()?.faces().find(f=>f[1]==='아빠')?.[0]||'m2-11':id==='sib'?'m1-4':P(id)?.[2]||PR().lface(id);
const roleOf=id=>id==='mom'||id==='dad'||id==='sib'?'가족':loved()?.id===id?loved().wed?'같이 사는 사람':'만나는 사람':Ci().job(id);
const tie=(id,n)=>{const kn=Kn()?.state();if(id==='mom'||id==='dad'){if(kn){kn.mom.v=cap(kn.mom.v+n,0,100);kn.mom.last=mon()}}else if(id==='sib'){if(kn){kn.sib.v=cap(kn.sib.v+n,0,100);kn.sib.last=mon()}}else root.VerdictBond.tie(id,n)};
const pals=()=>Object.keys(K().met).filter(id=>P(id)&&!K().gone[id]&&loved()?.id!==id&&T().l2?.id!==id).sort((a,b)=>K().v[b]-K().v[a]),folks=()=>[Pa()?.momHere()&&!K().momGone?'mom':'',Pa()?.dadHere()?'dad':'','sib'].filter(Boolean);
const near=(n,v)=>v>0?`${n}${Ci().jo(n,'과')} 가까워졌어요`:v<0?`${n}${Ci().jo(n,'과')} 조금 멀어졌어요`:'';
/* ---- I give */
const list=()=>[loved()?.id,...folks(),...pals()].filter(Boolean);
function choose(id){const g=goods(id);if(!g||!on())return;ui.gfK=id;const L=list(),more=ui.gfAll;modal('누구에게 줄까요?',`${J('echo')}${show_(g)}<p class="fi-lead">${esc(Mk().called(g,year()))} · ${won(price(g))}</p><div class="gf-who">${L.slice(0,more?60:9).map(w=>`<button type="button" data-action="gfGive" data-k="${w}"><img src="./art/people/${src(w)}.webp" alt=""><b>${esc(nameOf(w))}</b><small>${esc(roleOf(w))}</small></button>`).join('')||'<p class="small">아직 선물할 사람이 없어요.</p>'}</div>`,`<div class="t4-stack">${L.length>9&&!more?quiet('gfAll',`${L.length-9}명 더 보기`):''}${quiet('mkTab','그만둔다',`data-k="${g[1]}"`)}</div>`)}
function give(w){const g=goods(ui.gfK),c=g&&price(g);if(!g||!list().includes(w)||Mk().have()<c)return;const x=G(),soon=mon()-(x.last[w]??-99)<6,n=nameOf(w);
 if(OFFICIAL.includes(w)&&g[3]>5&&year()>=LIMIT&&loved()?.id!==w){tie(w,2);save();return modal(n,`${J('exclude')}${face(src(w),n,roleOf(w))}${quote(say(THANKS.no[Math.floor(hash(seed(),'gn',w,mon())*2)],n,g))}`,btn('mkTab','다른 걸 본다 ▶',`data-k="${g[1]}"`))}
 x.last[w]=mon();S.cash-=c;root.VerdictBook?.line('love',-c);
 if(loved()?.id===w)return Lv().gift(g[1],c,g[2],Mk().pic(g[5],g[6],g[0]),g[8]);
 const fit=P(w)?Mk().fit(g[8],TASTE[P(w)[3]]):1,v=nearer(g[3],fit,soon),pool=THANKS[w]||THANKS[P(w)?.[3]]||THANKS.warm;tie(w,v);if(w==='mom'||w==='dad')Pa()?.nudge(w==='dad'?2:0,w==='mom'?2:0,2);if(P(w)&&g[3]>=60)root.VerdictFolk?.fav(w,1,`${g[2]} 선물`);
 if(!soon&&w!=='mom'&&w!=='dad'&&x.back.length<6)x.back.push([w,mon()+4+Math.floor(hash(seed(),'gb',w,mon())*6),g[3]]);const d=change({heart:3,stress:-5});Ci().note(`${n}에게 ${g[2]}${Ci().jo(g[2],'을')} 준 날`);save();
 modal(n,`${J('order')}${face(src(w),n,roleOf(w))}${quote(say(pool[(x.g=(x.g||0)+1)%pool.length],n,g))}${FX(d)}<p class="ca-up">${esc(near(n,v))}</p>`,`<div class="t4-stack">${btn('mkTab','더 둘러본다 ▶',`data-k="${g[1]}"`)}${quiet('knOpen','내 사람들')}</div>`)}
/* ---- I am given */
const have=()=>Mk().port.W().own.map(o=>o[0]),market=()=>Mk().GOODS.filter(g=>Mk().sold(g,year()));
const means=l=>{const w=Kn()?.worthOf(T().lseed||1,l.id,Lv().natOfNow(l.id))||{};return level({fam:w.fam,own:w.own,job:Lv().jobOf(l.id),nat:Lv().natOfNow(l.id),wed:!!l.wed})};
const push=(...q)=>Ds().state().q.push(['c',...q]);
/* found: the thing goes with the paper it came in (destiny.js TOLD) */
function found(){const w=Mk().port.W(),s=Ds().state().seeds;for(let i=w.own.length-1;i>=0;i--){const o=w.own[i];if(o[2]&&s.some(z=>z.as===o[2]&&z.up>=Math.floor(o[1]))){const g=goods(o[0]);w.own.splice(i,1);if(w.on[g[1]]===o[0]){delete w.on[g[1]];const n=w.own.find(q=>goods(q[0])[1]===g[1]);if(n)w.on[g[1]]=n[0]}Ci().note(`${g[2]}${Ci().jo(g[2],'을')} 증거로 내준 날`)}}}
function month(m){if(!on())return;const x=G(),q=Ds().state().q,l=loved(),r=m-(T().m0||0),u=(...a)=>hash(seed(),'gf',m,...a);found();if(l?.wed&&!x.wed.includes(l.id)&&m>l.wed){x.wed.push(l.id);const f=Kn()?.worthOf(T().lseed||1,l.id,Lv().natOfNow(l.id))?.fam??1;push('gfwed',l.id,f);return}
 if(q.filter(z=>z[0]==='c').length>1||r<4||m-(x.at??-9)<5)return;
 const b=x.back.findIndex(z=>z[1]<=m&&(z[0]==='sib'||K().met[z[0]]&&!K().gone[z[0]]));if(b>=0&&u('b')<.4){const [w,,p]=x.back.splice(b,1)[0],lv=cap(BAND.findIndex(z=>p<=z[1])-1,0,3),g=pickItem(market(),have(),lv,u('bi'));if(g){x.at=m;push('gfget',w==='sib'?'sib':'pal','ret',w,g[0]);return}}
 if(u('go')>=.13)return;const t=u('t'),done=x.seen;let z=null;
 if(t<.34&&l&&l.v>=40&&m-(l.m0||0)>=4){const L=LOVE.filter(a=>!done.includes(a[0])),g=L.length&&pickItem(market(),have(),means(l),u('i'),!!l.wed&&means(l)>=4);if(g)z=['gfget','love',L[Math.floor(u('p')*L.length)][0],l.id,g[0]]}
 else if(t<.54){const F=folks(),L=HOME.filter(a=>F.includes(a[0])&&!done.includes(a[1])),h=root.VerdictGear?.homeNow()??1,g=L.length&&pickItem(market(),have(),h,u('i'));if(g){const a=L[Math.floor(u('p')*L.length)];z=['gfget','home',a[1],a[0],g[0]]}}
 else if(t<.7){const W=pals().filter(id=>K().v[id]>=45),L=PAL.filter(a=>a[0]!=='ret'&&!done.includes(a[0])),g=W.length&&L.length&&pickItem(market(),have(),u('l')<.6?0:1,u('i'));if(g)z=['gfget','pal',L[Math.floor(u('p')*L.length)][0],W[Math.floor(u('w')*Math.min(5,W.length))],g[0]]}
 else{const L=asks(job(),done,pals()),a=L[Math.floor(u('p')*L.length)],g=a&&pickItem(market(),have(),a.lv,u('i'),a.lv===5);if(g)z=['gfask',a.id,null,null,g[0]]}
 if(z){x.at=m;done.push(z[0]==='gfask'?z[1]:z[2]);push(...z)}}
const top=()=>{const q=Ds().state().q[0];return /^gf/.test(q?.[1]||'')?q:null},skip=()=>{Ds().state().q.shift();save();return Ds().next()},nxt=()=>btn(Ds().pending()?'dsNext':'hubGo',Ds().pending()?'계속 ▶':'돌아가기 ▶'),NO='<span hidden></span>';
const scene=q=>q[2]==='love'?LOVE.find(a=>a[0]===q[3]):q[2]==='home'?HOME.find(a=>a[1]===q[3])?.slice(1):PAL.find(a=>a[0]===q[3]);
function show(q){
 if(q[1]==='gfwed'){const w=WED[q[3]]||WED[1],n=nameOf(q[2]);if(loved()?.id!==q[2])return skip();return modal(w.t,`${J('season')}${face(src(q[2]),n,root.VerdictBorn?.served()?'우리 집 식구':'오늘부터 식구')}<p class="fi-lead">${esc(say(w.x,n))}</p><p class="wk-fee">보내신 돈 <b>${won(Mk().price('day',w.won,year()))}</b></p><div class="qk-opts">${w.o.map((o,i)=>opt('gfWed',i,o[0])).join('')}</div>`,NO)}
 const g=goods(q[1]==='gfask'?q[5]:q[5]);if(!g||have().includes(g[0]))return skip();
 if(q[1]==='gfask'){const a=askOf(q[2]),p=a?.pal;if(!a||p&&K().gone[p])return skip();const [n,s,f]=p?[P(p)[0],Ci().job(p),P(p)[2]]:a.who;return modal(a.t,`${J('witness')}${face(f,n,s)}${show_(g)}<p class="fi-lead">${esc(say(a.x,n,g))}</p>${gain(g)}<div class="qk-opts">${FAR.map((o,i)=>opt('gfAsk',i,o[0])).join('')}</div>`,NO)}
 const s=scene(q),w=q[4],gone=w==='mom'?!folks().includes('mom'):w==='dad'?!folks().includes('dad'):w==='sib'?false:q[2]==='love'?loved()?.id!==w:!!K().gone[w];if(!s||gone)return skip();const n=nameOf(w);
 modal(s[1],`${J('echo')}${face(src(w),n,roleOf(w))}${show_(g)}<p class="fi-lead">${esc(say(s[2],n,g))}</p>${gain(g)}<div class="qk-opts">${NEAR.map((o,i)=>opt('gfNear',i,o[0],i===1?won(back(g)):'',i===1&&Mk().have()<back(g))).join('')}</div>`,NO)}
const back=g=>Mk().price('gift',Math.min(400,Math.round(g[3]*.3)+4),year());
const gain=g=>root.VerdictPerks?`<p class="gf-perk">${root.VerdictPerks.of(g[0]).join(' · ')}</p>`:'';
function keep(g,as){const w=Mk().port.W(),add=root.VerdictPerks?.adds(g[0]);w.own.push(as?[g[0],Math.floor(year()*100)/100,as]:[g[0],Math.floor(year()*100)/100]);if(!w.on[g[1]]||goods(w.on[g[1]])[3]<g[3])w.on[g[1]]=g[0];if(add?.turn)T().ap+=add.turn;const L=add?root.VerdictPerks.words(add):[];return L.length?`<div class="mk-gain"><small>오늘부터 계속</small>${L.map(x=>`<b>${esc(x)}</b>`).join('')}</div>`:''}
const REPLY={take:['{N|이} 내가 쓰는 걸 보고 휴대폰으로 사진을 찍었습니다. 지울 거라고 했는데 아직 안 지웠답니다.','{G|을} 그 자리에서 바로 써 봤습니다. {N|이} 고개를 옆으로 기울이고 한참 봤습니다.','집에 와서 상자를 다시 열어 봤습니다. 포장지 안쪽에 {N|의} 글씨가 있었습니다. ‘아껴 쓰지 말 것.’'],pay:['다음 날 {N|에게} 줄 것을 하나 샀습니다. {N|이} 상자를 열더니 “우리 둘 다 바보네.” 하고 웃었습니다.','같이 가게에 가서 {N|의} 것도 골랐습니다. 고르는 데 두 시간이 걸렸습니다. 돌아오는 길에 둘 다 배가 고팠습니다.'],no:['{N|은} 상자를 다시 가져갔습니다. 섭섭한 얼굴이었지만 집에 갈 때쯤에는 다른 얘기를 하고 있었습니다.','환불한 돈으로 {N|과} 저녁을 먹었습니다. {N|이} 고기를 두 번 더 시켰습니다.']};
function answer(i){const q=top(),g=q&&goods(q[5]),o=NEAR[i];if(q?.[1]!=='gfget'||!g||!o)return;const w=q[4],n=nameOf(w),c=back(g);if(i===1&&Mk().have()<c)return;Ds().state().q.shift();let v,h='';
 const lean=q[2]==='love'&&means(loved())<=1&&g[3]>=60;
 if(i===2)v=lean||w==='mom'||w==='dad'?6:q[2]==='love'?-2:1;else{h=keep(g);v=i?9:lean?2:5;if(i){S.cash-=c;root.VerdictBook?.line('love',-c)}}
 tie(w,v);const d=change(i===2?{heart:3}:{stress:-6,heart:i?4:1}),L=REPLY[['take','pay','no'][i]];Ci().note(`${n}${Ci().jo(n,'이')} ${g[2]}${Ci().jo(g[2],'을')} 준 날`);save();
 modal(scene(q)[1],`${J('order')}${quote(say(L[Math.floor(hash(seed(),'gr',mon())*L.length)],n,g))}${h}${FX(d)}<p class="ca-up">${esc(near(n,v))}</p>`,nxt())}
function asked(i){const q=top(),a=q?.[1]==='gfask'&&askOf(q[2]),g=a&&goods(q[5]);if(!a||!FAR[i])return;Ds().state().q.shift();const n=a.pal?P(a.pal)[0]:a.who[0],s=Ds().state(),bad=!!a.as,y=Ds().yr(),u=hash(seed(),'ga',mon()),L=(i===0?TOOK:i===1?BACK:TOLD_)[bad?'bad':'good'];let h='',fx;
 if(i===0){h=keep(g,a.as);if(bad)Ds().plant(s,'box',y,a.as);fx=bad?{stress:6,heart:-3}:{stress:-6,heart:5}}else if(i===1){fx=bad?{heart:3,stress:-2}:{heart:2};if(bad)Ds().plant(s,'kind1',y)}else fx=bad?{fame:4,law:2,stress:4}:{law:1,heart:-2};
 if(a.pal)tie(a.pal,i===0?6:i===1?-6:-18);const d=change(fx);Ci().note(a.t);save();modal(a.t,`${J(i?'exclude':'order')}${quote(say(L[Math.floor(u*L.length)],n,g))}${h}${FX(d)}`,nxt())}
function wedded(i){const q=top(),w=q?.[1]==='gfwed'&&WED[q[3]],o=w?.o[i];if(!o)return;const v=Math.round(Mk().price('day',w.won,year())*o[2]);if(v<0&&Mk().have()<-v)return;Ds().state().q.shift();S.cash+=v;if(v)root.VerdictBook?.line('mate',v);tie(q[2],o[3]);const d=change({heart:2,stress:-4});Ci().note(w.t);save();modal(w.t,`${J('order')}${quote(say(o[1],nameOf(q[2])))}${v?`<p class="wk-fee">${v>0?'받은 돈':'보탠 돈'} <b>${won(Math.abs(v))}</b></p>`:''}${FX(d)}<p class="ca-up">${esc(near(nameOf(q[2]),o[3]))}</p>`,nxt())}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+(el?.dataset.i??0);if(!/^gf/.test(a||'')||el.disabled||!on())return before(e);e.preventDefault();({gfGive:()=>give(el.dataset.k),gfAll:()=>{ui.gfAll=1;choose(ui.gfK);ui.gfAll=0},gfNear:()=>answer(i),gfAsk:()=>asked(i),gfWed:()=>wedded(i)})[a]?.()};
root.VerdictGifts={...api,choose,month,show,means,state:()=>T()?.gf||null,any:()=>on()&&list().length>0,title:q=>q[1]==='gfwed'?(WED[q[3]]||WED[1]).t:q[1]==='gfask'?askOf(q[2])?.t||'':scene(q)?.[1]||'선물',sub:q=>q[1]==='gfask'?'누가 찾아왔어요':'선물'};
})(typeof window!=='undefined'?window:globalThis);
