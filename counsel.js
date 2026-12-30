/* v16.17 the trial from the other two chairs (planner, 2026-12-30: "셋다 각각의 재미가 있었으면해" · "검사 변호사 재판도 바로 작업해줘"; the review is docs/codex/2026-12-30-roles.md).
 *  prosecutor  two records to stand on → to court or not → what the defence puts on the table, and an answer → how much to ask for → what the court did.
 *              Being right is not enough: with records that show nothing the guilty walk out.
 *  lawyer      the client can be sat down with (meet.js) → what to aim for and two records → the other side's move → the end
 *  The records are the ones every desk has (work.js items): `tell` marks one that reads differently in each truth. Nothing here is told on the screen before the end.
 * Pure rules and words; the screens are in work_play.js. Tested by tests/counsel.test.cjs. */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash,cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const Bn=()=>NODE?require('./bench.js'):root.VerdictBench,WANT={did:'p',didnt:'d'};
/* does this record show what really happened? */
const shows=(x,t)=>!!x?.tell&&(t==='reason'||x.side===WANT[t]);
/* what a record is worth to the side s that puts it forward */
const val=(x,t,s,half)=>!x?0:shows(x,t)?t==='reason'?half?2:.75:x.side===s?2:-1:x.side===s?x.weak?.5:1:x.side==='n'||x.side==='m'?0:x.weak?1:-.5;
const sum=(L,t,s,half)=>L.reduce((a,x)=>a+val(x,t,s,half),0),told=(L,t)=>L.filter(x=>shows(x,t)).length;
/* ---- the prosecutor. v charge|less|drop, part: the third truth is something less, rep: the record given in answer, stop: the charge taken back.
 * g: S A right · T right, thin reasons · B near · C half · L right but not proved · F wrong. court: 1 guilty · .5 of less · -1 not guilty · null never asked */
/* two records that show it are asked for, however few were looked at */
/* j: who judges (bench.js). To one a witness is worth half a paper, to another more than one; without a judge every record counts one */
function charge({v,t,part,use,rep,stop,fit=0,j,all,firm,o,me}){const B=j==null?null:Bn(),L=[...use,...(rep?[rep]:[])],n=told(L,t),first=told(use,t),heavy=B?B.total(j,L.filter(x=>shows(x,t)),o):n,need=B?B.need(j,(all||L).filter(x=>shows(x,t)),firm,o,me):2,half=t==='reason'&&part,free=t==='didnt'||t==='reason'&&!part;
 if(v==='drop')return {g:t==='did'?'F':half?'C':n>=2?'S':n?'A':'T',court:null};
 /* a charge suspended says they did it and lets them go: right for a small thing, by somebody who may be let off once, and shown by the records */
 if(v==='defer')return {g:free?'F':n<1?'B':fit<0?n>1?'S':'A':fit>0?'F':half?'A':'B',court:null};
 if(stop)return {g:free?'B':half?'C':'F',court:null,stop:1};
 if(free)return {g:t==='reason'&&v==='less'?'C':'F',court:-1};
 if(heavy<need)return {g:'L',court:-1};const best=first>=2?'S':'A';
 if(half)return v==='less'?{g:best,court:.5}:{g:'C',court:.5};
 return v==='less'?{g:'B',court:.5}:{g:best,court:1}}
/* ---- the lawyer. goal win|part|deal, s: my side, late: the aim was changed in court */
const EFF={best:9,same:0,lazy:-13};
function chance({goal,t,s,seen,use,rep,law,effort,late,tilt=0,time=0}){const L=[...use,...(rep?[rep]:[])],e=EFF[effort]||0,w=(law-50)*.35;
 const p=goal==='win'?40+(s==='p'?1:-1)*tilt*18+cap(sum(L,t,s)*8,-14,32)+w+e:goal==='part'?52+told(L,t)*6+(t==='reason'?14:0)+w*.7+e*.6:66+told(L,t)*5+(s==='p'?1:-1)*tilt*8+w*.5+e*.4;
 return Math.round(cap(p-(late?12:0)+time,4,95))}
/* the client's story is not what happened */
const lied=(t,s)=>s==='d'?t==='did':t==='didnt',owns=(x,t,s)=>(lied(t,s)||t==='reason')&&shows(x,t);
/* what the other side (o) puts on the table: something I have not seen, else something I did not use, else a doubt about one of mine */
function move({all,seen,use,t,o,seed}){const by=L=>L.slice().sort((a,b)=>hash(seed,'mv',a.k)-hash(seed,'mv',b.k)),un=by(all.filter(x=>!seen.includes(x))),x=un.find(x=>shows(x,t)&&(x.side===o||t==='reason'))||un.find(x=>!x.tell&&x.side===o)||by(seen.filter(x=>!use.includes(x)&&x.side===o))[0];
 return x?{x,fresh:!seen.includes(x)}:{doubt:by(use.filter(x=>x.note))[0]||use[0]}}
/* ---- how much to ask for: two things about the one in the dock, and three sums */
const CIRC=[
 [-1,'지금까지 벌을 받은 적이 한 번도 없습니다.'],[-1,'같이 사는 가족 셋을 혼자 벌어 먹입니다.'],[-1,'조사 날짜를 한 번도 어기지 않고 나왔습니다.'],[-1,'직장에서 여덟 명이 다시 일하게 해 달라는 글을 냈습니다.'],
 [1,'같은 종류의 죄로 벌을 받은 적이 두 번 있습니다.'],[1,'다른 사건의 집행유예 기간이 아직 끝나지 않았습니다.'],[1,'조사받는 동안 휴대전화를 새로 바꾸고 옛것은 버렸다고 했습니다.'],[1,'조사 날짜에 세 번 나오지 않아 경찰이 찾아갔습니다.']];
const circ=seed=>{const a=Math.floor(hash(seed,'c1')*CIRC.length),L=[CIRC[a]];let i=0;const of=x=>/벌을 받은|집행유예/.test(x[1])?'r':/조사 날짜/.test(x[1])?'a':x[1];do{L[1]=CIRC[Math.floor(hash(seed,'c2',i++)*CIRC.length)]}while(of(L[1])===of(L[0]));/* two things that can both be so */return {L:L.map(x=>x[1]),fit:cap((L[0][0]+L[1][0])/2,-1,1)}};
const months=n=>{const y=Math.floor(n/12),m=n%12;return `${y?y+'년':''}${y&&m?' ':''}${m||!y?m+'개월':''}`};
/* the usual sum for this charge: {fine} in 만 원 or {m} months */
function usual(c={},demand){const d=demand!=null?demand:c.fine&&c.max<=3&&!c.min?{fine:Math.max(100,Math.round(c.fine*.3/50)*50)}:((c.min||0)+Math.min(c.max??5,(c.min||0)*2+3))/2;return typeof d==='object'?{fine:d.fine}:{m:Math.max(6,Math.round(d*2)*6)}}
const scale=(u,k,c={},half)=>u.fine?{fine:Math.max(50,Math.round(u.fine*k*(half?.6:1)/50)*50)}:{m:Math.round(cap(u.m*k,half?6:Math.max(6,(c.min||0)*12),(c.max||30)*12)/6)*6};
const ASKS=[['가볍게 요청한다‖care',.6],['기준대로 요청한다‖rule',1],['무겁게 요청한다‖bold',1.5]];
const asks=(c,demand,half)=>{const u=usual(c,demand),L=ASKS.map(([l,k])=>({l,z:scale(u,half?k*.6:k,c,half)}));for(let i=1;i<3;i++){const a=L[i-1].z,b=L[i].z;if(b.fine&&b.fine<=a.fine)b.fine=a.fine+50;if(b.m&&b.m<=a.m)b.m=a.m+6}return L};
const words=z=>z.fine?`벌금 ${z.fine.toLocaleString()}만 원`:`징역 ${months(z.m)}`;
/* what the court gives, whoever asked: by the case and by the two things */
const given=(c,demand,half,fit,hand=1)=>{const z=scale(usual(c,demand),(half?.6:1)*(fit<0?.65:fit>0?1.4:.95)*hand,c,half);if(z.m&&z.m<=36&&fit<=0)z.susp=fit<0?2:3;return z};
/* against what was asked: 1 I asked for too much, -1 too little, 0 about right */
const against=(ask,z,eye)=>{const r=(ask.fine||ask.m)/(z.fine||z.m);return r>(eye?1.55:1.3)?1:r<(eye?.62:.77)?-1:0};
const said=z=>z.susp?`징역 ${months(z.m)}, 집행유예 ${z.susp}년`:words(z);
const after=z=>z.fine?`벌금 ${z.fine.toLocaleString()}만 원을 내야 해요`:z.susp?'교도소에는 가지 않지만 전과가 남았어요':`교도소에 ${months(z.m)} 있어야 해요`;
/* ================= words ================= */
const jong=w=>{const c=String(w).replace(/[’”)\]]+$/,'').slice(-1).charCodeAt(0)-0xAC00;return c>=0&&c<11172&&c%28>0},jo=(w,a,b)=>w+(jong(w)?a:b);
/* the other side stands up */
const MOVE={doc:t=>`상대편이 서류를 한 장 내밉니다. ‘${t}’입니다.`,say:t=>`상대편이 새 증인을 불렀습니다. ${jo(t,'이','가')} 증인석에 앉습니다.`,old:t=>`상대편이 내가 빼놓은 ‘${t}’부터 묻습니다. 왜 그 기록은 말하지 않느냐고 합니다.`,doubt:t=>`상대편이 ‘${t}’ 한 가지만으로는 아무것도 알 수 없다고 합니다. 판\u2060사가 내 쪽을 봅니다.`};
/* a prosecutor's two endings that were not there before */
const LOST=['판\u2060사는 심증은 가지만 증명이 모자란다고 했습니다. 피고인이 내 앞을 지나 문으로 나갔습니다. 신고한 쪽은 자리에서 일어나지 못했습니다.','무죄였습니다. 판결문에는 ‘검사가 낸 기록만으로는’이라는 말이 세 번 나왔습니다.','법원은 무죄를 선고했습니다. 수사관이 상자를 다시 창고로 옮기며 물었습니다. “우리가 뭘 빠뜨린 거죠?”'];
/* which charges may be let off once: no least term, ten years at most, and nobody hurt */
const minor=(c={},big)=>!big&&!/치사|치상|살인|상해|폭행|강간|추행|간음|촬영|스토킹|감금|학대|강도|공갈|협박|방화|사망|아동/.test(`${c.crime||''} ${c.name||''}`)&&!(c.min>0)&&!c.life&&(c.max??99)<=10;
const DEFER={A:['기소유예 통지서를 받은 사람이 찾아왔습니다. 무슨 말을 하려다가 고개만 숙이고 갔습니다. 석 달 뒤 피해를 다 갚았다는 영수증이 우편으로 왔습니다.','기소유예로 끝냈습니다. 그 사람은 다음 날 가게 문을 열었습니다. 유리창에 ‘죄송합니다’라고 쓴 종이가 한 달 동안 붙어 있었습니다.'],B:['기소유예로 끝냈지만 신고한 쪽이 이유를 물었습니다. 결정문에는 봐준 이유가 한 줄뿐이었습니다.','기소유예 결정문을 부장이 돌려보냈습니다. “왜 봐주는지 적어 와.” 두 번 고쳐 썼습니다.'],C:['기소유예로 끝냈습니다. 신고한 쪽도 그 사람도 고개를 갸웃했습니다.'],F:['기소유예 통지서를 받은 사람이 말했습니다. “안 한 일을 봐줬다고 하면 저는 뭐가 돼요?” 그 사람은 헌법재판소에 서류를 냈습니다.'],G:['기소유예로 봐준 사람이 두 달 만에 같은 일로 다시 왔습니다. 이번에도 봐 달라고 했습니다.']};
const STOP={right:['재판 도중에 공소를 취소했습니다. 부장이 불러 이유를 물었고, 기록 한 장을 앞에 놓았습니다. 부장은 더 묻지 않았습니다.','공소를 취소하겠다고 말하자 법정이 잠깐 조용해졌습니다. 피고인이 자기 변호사에게 무슨 뜻이냐고 물었습니다.'],wrong:['공소를 취소하고 나오는데 신고한 쪽이 복도에 서 있었습니다. “그럼 저는요?”','공소를 취소한 사건 기록이 책상에 남았습니다. 석 달 뒤 같은 이름이 다시 올라왔습니다.']};
const THIN=['재판에 넘기지 않은 건 맞았습니다. 그런데 이유서가 짧다며 신고한 쪽이 이의신청을 냈습니다. 다시 읽고 이유를 새로 썼습니다.','사건은 끝났습니다. 부장이 결정문을 돌려주며 말했습니다. “결론은 됐는데, 왜 그런지가 없네.”'];
const ASKED={low:'판\u2060사가 준 벌은 내가 요청한 것보다 무거웠습니다. 신고한 쪽이 물었습니다. “검사님은 왜 그렇게 가볍게 말씀하셨어요?”',high:'판\u2060사는 검사가 요청한 벌이 지나치다고 판결문에 적었습니다.',fit:'판\u2060사가 준 벌은 내가 요청한 것과 크게 다르지 않았습니다.'};
/* a part of it admitted, or a part of the claim given up. p: the one who asked · x: an application, where nothing is paid */
const PART={p:{ok:['법원은 서류로 확인되는 만큼만 인정했습니다. 의뢰인이 숫자를 두 번 세더니 말했습니다. “이만큼이면 됐어요.”','판\u2060사가 확실한 부분만 받아들였습니다. 의뢰인은 나머지를 포기하겠다고 직접 서명했습니다.'],no:['확실하다고 여긴 부분까지 인정받지 못했습니다. 의뢰인이 “처음부터 다 달라고 할걸” 하고 말했습니다.','줄여서 청구했는데도 증거가 모자란다는 말을 들었습니다. 의뢰인이 서류 봉투를 거꾸로 들고 나갔습니다.']},x:{ok:['법원이 조건을 두 가지 달아 결정했습니다. 양쪽 다 바라던 것의 절반쯤을 얻었습니다.'],no:['조건을 붙이자는 말은 받아들여지지 않았습니다. 법원은 상대편 말대로 결정했습니다.']},ok:['법원은 우리가 인정한 부분만 책임을 물었습니다. 의뢰인이 판결문을 접어 안주머니에 넣었습니다. “그건 제가 한 거니까요.”','판\u2060사가 우리 말대로 둘로 나눠 판단했습니다. 의뢰인은 고개를 끄덕이고 먼저 악수를 청했습니다.'],no:['일부만 인정하겠다고 했지만 법원은 나머지도 믿어 주지 않았습니다. 의뢰인이 “다 인정한 셈이 됐네요” 하고 말했습니다.','판\u2060사는 어디까지가 맞는 말인지 알 수 없다고 했습니다. 나눠서 다툰 것이 오히려 불리했습니다.']};
const GOAL={x:{p:[['win','신청을 받아들이게 한다‖bold'],['part','조건이 붙어도 받아들이게 한다‖check'],['deal','서로 양보해 합의한다‖ease']],d:[['win','신청을 막는다‖bold'],['part','조건을 붙이자고 한다‖check'],['deal','서로 양보해 합의한다‖ease']]},d:{crim:[['win','하지 않았다고 끝까지 다툰다‖bold'],['part','한 부분만 인정하고 나머지를 다툰다‖check'],['deal','인정하고 벌을 줄여 달라고 한다‖frank']],civil:[['win','청구를 모두 막는다‖bold'],['part','일부만 책임지겠다고 한다‖check'],['deal','서로 양보해 합의한다‖ease']]},p:{civil:[['win','청구한 것을 모두 받는다‖bold'],['part','확실한 것만 받는다‖check'],['deal','서로 양보해 합의한다‖ease']]}};
/* ---- cases the whole country knows (shorts/i.js, ids fam-): what people say of whoever sits in which chair (planner: "변호를 포기할수도 그렇지만 대중들의 찬사를 받던지, 검사는 소임을다해 형량을 높일수도있고"). Nobody out there knows the truth */
const known=id=>/^fam-/.test(id||'');
const CROWD={
 take:['이 사건을 맡았다는 기사가 나가자 전화가 마흔 통 왔습니다. 서른여덟 통은 왜 그런 사람을 변호하느냐는 전화였습니다.','사무실 문에 누가 종이를 붙이고 갔습니다. ‘그 돈이 좋습니까.’','엄마 가게에 온 손님이 뉴스를 보다가 물었답니다. “저 변호사, 이 집 애 아니에요?”'],
 quit:['‘변호인 사임’이라는 자막이 하루 종일 나왔습니다. 잘했다는 댓글이 이천 개 달렸습니다. 의뢰인에게서는 전화가 한 번 왔습니다.','길에서 처음 보는 사람이 손을 잡았습니다. “잘하셨어요.” 의뢰인에게는 이틀 뒤 국선변호사가 배정됐습니다.'],
 left:['의뢰인이 서류를 도로 받아 가방에 넣었습니다. “그럴 줄 알았어요.” 그 말을 하고 웃었습니다.','받은 돈을 돌려주고 서류를 상자에 담았습니다. 상자는 다음 변호사에게 갔습니다.'],
 saved:['몇 달 뒤 신문이 1면에 짧은 사과문을 실었습니다. 끝까지 그 사람 옆에 있던 변호사로 내 이름이 같이 나왔습니다.','종이를 붙였던 문에 이번에는 귤이 한 봉지 걸려 있었습니다.'],
 freed:['법원 앞에 사람들이 모였습니다. 뒷문으로 나왔습니다. 다음 날 아침 뉴스에 내 얼굴이 먼저 나왔습니다.','아이 학교 앞에서 누가 수군거렸다고 합니다. 법정에서 한 말은 모두 법대로였습니다.'],
 hard:['내가 요청한 벌이 그날 저녁 뉴스의 첫 줄이었습니다. 신고한 쪽이 법정 밖에서 처음으로 앉아서 물을 마셨습니다.','시장 사람들이 검사 이름을 외웠다고 엄마가 전했습니다.'],
 missed:['사람들은 증거가 아니라 내 이름을 기억했습니다. 사무실 전화선을 사흘 동안 뽑아 뒀습니다.','‘놓친 검사’라는 말이 기사 제목에 붙었습니다. 기사는 끝까지 읽었습니다.']};
const pick=(L,...k)=>L[Math.floor(hash(...k)*L.length)];
const api={shows,val,sum,told,charge,chance,lied,owns,move,CIRC,circ,months,usual,scale,asks,words,given,against,said,after,MOVE,LOST,STOP,DEFER,minor,THIN,ASKED,PART,GOAL,known,CROWD,pick,jo};
if(NODE)module.exports=api;else root.VerdictCounsel=api;
})(typeof window!=='undefined'?window:globalThis);
