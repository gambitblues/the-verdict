/* THE VERDICT v18 — the same case before somebody else ends another way (planner, 2026-12-30: "같은사건도 누가 배정되느냐에따라 서로의 성향에 따라 결과가 달라져야된다고 생각해",
 * "근데 왜 재판장 10명이랑 검사 8명만 성향이생겨? 변호사도 성향이있을거고").
 *  temper   how a judge, a prosecutor or a lawyer works, out of that person's own nature: feeling, care, haste, honesty, skill. There is no list of the special ones: everybody in the law has one
 *  PEOPLE   for whoever is not a judge, the same few hundred people of the law live alongside: they start, move from the prosecution to a law firm, and retire. Nothing of them is saved but how often we met
 *  lean, need, hand   what that does to a file. The truth never moves.
 * Pure rules (tests/bench.test.cjs). */
(root=>{
'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const most=L=>L.reduce((a,b)=>b[1]>a[1]?b:a)[0],pick=(L,...k)=>L[Math.floor(hash(...k)*L.length)];
/* ---- a nature: em feeling · co care · im haste · ho honesty · sk skill (0~100). For the people of the open world it is what they already are */
const natureOf=n=>{const t=n?.traits||{},v=(x,d)=>Number.isFinite(x)?x:d;return {em:v(t.empathy,50),co:v(t.conscientiousness,50),im:v(t.impulsivity,50),ho:v(t.honesty,50),sk:v(n?.legalCareer?.trialSkill,60)}};
function temper(role,n,id=''){const {em,co,im,ho,sk}=n,z=k=>hash('tp',id,k)*24;
 if(role==='judge')return {role,id,read:most([['paper',co+z(1)],['ear',em+z(2)],['proof',(ho+sk)/2+4+z(3)],['clock',im+z(4)]]),hand:Math.round(cap(1+(52-em)*.006+(co-50)*.002+(hash('hd',id)-.5)*.14,.72,1.34)*100)/100,sk};
 if(role==='prosecutor')return {role,id,ask:Math.round(cap(1.03+(im-50)*.0035+(50-em)*.0045,.74,1.36)*100)/100,open:ho>=62,deal:em>=62?1:em<=34?-1:0,sk};
 return {role:'lawyer',id,style:most([['dig',sk*.55+co*.4+z(1)],['talk',em*.9+z(2)],['paper',co*.92+z(3)],['deal',(em+100-im)/2+z(4)],['fight',im*.92+z(5)],['late',(100-co)*.88+z(6)]]),sk}}
/* ---- in words. What everybody says of them (one line), and what one only sees after meeting them */
const SAY={
 paper:['서류부터 읽어요','증언보다 문서를 믿어요','기록에 색깔 쪽지를 붙이며 읽어요','도장과 날짜를 꼭 확인해요','말보다 종이를 오래 봐요'],
 ear:['증인 말을 끝까지 들어요','사람 얼굴을 보고 판단해요','증인에게 직접 물어보길 좋아해요','서류를 덮고 이야기부터 들어요','말하는 사람 눈을 오래 봐요'],
 proof:['증명이 모자라면 바로 무죄예요','기록 두 개가 맞아야 믿어요','빈 곳을 귀신같이 찾아요','‘그건 추측이죠’라는 말을 자주 해요','한 가지만으로는 절대 안 믿어요'],
 clock:['재판이 늘어지는 걸 싫어해요','오전 안에 끝내고 싶어 해요','같은 말을 두 번 하면 끊어요','다음 기일을 잘 안 줘요','질문이 짧고 시계를 자주 봐요']};
const HAND={hard:['벌은 무거운 편이에요','형량이 세기로 이름났어요','봐주는 법이 드물어요','집행유예를 잘 안 줘요'],soft:['벌은 가벼운 편이에요','사정을 많이 봐줘요','한 번 더 기회를 주는 편이에요','형을 정할 때 오래 망설여요'],mid:['벌은 기준대로 줘요','형량은 남들과 비슷해요','형은 책에 적힌 만큼 줘요']};
const ASK={hard:['늘 무겁게 구형해요','형량을 깎아 주는 법이 없어요','가장 센 벌부터 불러요'],soft:['사정을 듣고 낮춰 부르기도 해요','초범에게는 약해요','벌보다 피해 회복을 먼저 물어요'],mid:['기준대로 구형해요','말수가 적고 기록으로만 말해요','감정 없이 읽어 내려가요']},OPEN=['불리한 자료도 스스로 내놓아요','모르는 건 모른다고 해요'],SHUT=['불리한 자료는 잘 안 알려 줘요','가진 패를 끝까지 숨겨요'];
const STYLE={dig:['약한 증거를 끝까지 파고들어요','한 문장을 열 번 물어요','날짜 하나 틀린 것도 찾아요'],talk:['말솜씨가 좋아 법정이 조용해져요','증인을 편하게 해 줘요','마지막 변론에서 사람을 울려요'],paper:['서류를 산더미처럼 내요','의견서가 언제나 백 쪽이 넘어요','표와 그림으로 설명해요'],deal:['싸우기 전에 합의부터 꺼내요','먼저 인정하고 양보를 얻어 와요','상대편과도 잘 지내요'],fight:['끝까지 싸우고 합의를 싫어해요','의뢰인에게 말을 아끼라고 해요','법정에서 목소리가 커요'],late:['자료가 늘 늦어요','기일을 자주 헷갈려요','서류 가방을 두고 온 적이 있어요']};
const QUIRK=['판결을 읽기 전에 물을 한 모금 마셔요.','볼펜을 꼭 세 자루 꺼내 놔요.','법정에 제일 먼저 와 있어요.','점심은 늘 혼자 먹어요.','복도에서는 뜻밖에 잘 웃어요.','안경을 벗으면 마음을 정한 거래요.','비 오는 날은 말수가 줄어요.','서류를 접는 버릇이 있어요.','증인에게 꼭 존댓말을 두 번 해요.','시골 얘기가 나오면 목소리가 부드러워져요.','끝나면 의자를 제자리에 밀어 넣어요.','커피 대신 보리차를 들고 다녀요.','메모를 왼손으로 써요.','질문하기 전에 고개를 한 번 끄덕여요.','사람 이름을 한 번에 외워요.','낡은 가방을 이십 년째 들어요.','법정 화분에 물을 줘요.','엘리베이터를 안 타요.','쉬는 시간에 창밖만 봐요.','틀린 글자를 보면 못 참아요.','누가 울면 휴지를 먼저 건네요.','끝나고 나면 꼭 고맙다고 해요.','등산 모자 자국이 남아 있어요.','휴대폰을 아예 안 가지고 들어와요.'];
const kindOf=v=>v>=1.13?'hard':v<=.89?'soft':'mid';
const say=t=>t.role==='judge'?`${pick(SAY[t.read],'s1',t.id)}. ${pick(HAND[kindOf(t.hand)],'s2',t.id)}`:t.role==='prosecutor'?`${pick(ASK[kindOf(t.ask)],'s1',t.id)}. ${pick(t.open?OPEN:SHUT,'s2',t.id)}`:`${pick(STYLE[t.style],'s1',t.id)}. ${t.sk>=78?'이긴 사건이 많아요':t.sk<=48?'아직 경험이 적어요':'실력은 보통이래요'}`;
const quirk=t=>pick(QUIRK,'qk',t.id);
/* ---- what it does to a file */
const isSay=x=>x?.kind==='say';
/* a record in the hands of this judge, with that lawyer picking at it: whole, half, or more than whole */
const weigh=(j,x,o)=>{const r=j?.read,v=r==='paper'?isSay(x)?.6:1.15:r==='ear'?isSay(x)?1.3:.75:r==='proof'?isSay(x)?.8:.9:1;return v*(o?.style==='dig'&&isSay(x)?.92:o?.style==='paper'&&!isSay(x)?.95:1)};
const total=(j,L,o)=>L.reduce((a,x)=>a+weigh(j,x,o),0);
/* two papers for one, a witness among them for another, one paper at least for the third. A good lawyer across asks a little more, a late one less. Never more than the best two this file has */
const need=(j,all=[],firm,o,me)=>{const best=all.map(x=>weigh(j,x,o)).sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0),n=(j?.read==='proof'?1.68:1.6)+(o?cap((o.sk-60)*.003,-.08,.1)-(o.style==='late'?.15:0):0)-(fits(j,me)?.06:0);return Math.min(n,all.length>1?best-.001:9)-(firm?.41:0)};
/* the way I have answered all my life (nature.js) sits well with some judges */
const FIT={paper:['check','rule'],ear:['care','ask','frank'],proof:['check','hide'],clock:['bold','ease','gain']},fits=(j,me)=>!!me&&!!FIT[j?.read]?.includes(me);
/* how far these two move a lawyer's day. goal win|part|deal, L what I put forward, rep how I answered, o who stands across, me my own way */
function lean({j,o,goal,L=[],rep,crim=true,me}){if(!j)return 0;const r=j.read,says=L.filter(isSay).length,docs=L.length-says;let v=fits(j,me)?3:0;
 if(r==='paper')v+=docs*3-says*5;if(r==='ear')v+=says*6-docs*2;if(r==='proof')v+=crim&&goal==='win'?7:-2;if(r==='clock')v+=rep==='time'?-13:goal==='win'?-3:4;if(goal==='deal')v+=j.hand<.95?5:j.hand>1.08?-5:0;
 if(o){v-=cap((o.sk-60)*.12,-4,4);if(o.role==='prosecutor'){v+=o.open?4:-2;if(goal==='deal')v+=o.deal*6;if(goal!=='win'&&o.ask<.95)v+=3}
  else{if(o.style==='talk'&&r==='ear')v-=4;if(o.style==='paper'&&r==='paper')v-=4;if(o.style==='deal'&&goal==='deal')v+=8;if(o.style==='fight')v+=goal==='deal'?-8:2;if(o.style==='late')v+=5;if(o.style==='dig')v+=/^r:/.test(rep||'')?2:-3}}
 return Math.round(v)}
/* the sum the court gives: the judge's hand, and what the one beside the accused could do */
const hand=(j,o)=>(j?.hand??1)*(o?.style==='talk'?.93:o?.style==='deal'?.9:o?.style==='late'?1.05:1),asksFor=p=>p?.ask??1;
const WHY={paper:['재판장은 증언보다 서류를 믿었습니다.','서류를 먼저 읽는 재판장이라 내민 서류가 잘 통했습니다.'],ear:['재판장은 서류보다 사람 말에 기울었습니다.','증인 말을 오래 듣는 재판장이라 증언이 크게 통했습니다.'],proof:['재판장은 두 기록이 서로 맞는지부터 따졌습니다.','까다로운 재판장도 두 기록이 맞물리자 고개를 끄덕였습니다.'],clock:['재판장은 시계를 세 번 봤습니다.','짧게 끝낸 덕에 재판장이 끝까지 들었습니다.']};
const why=(j,L,rep)=>{const r=j?.read;if(!r)return '';const says=L.filter(isSay).length,docs=L.length-says;return WHY[r][r==='paper'?+(docs>says):r==='ear'?+(says>0):r==='proof'?+(L.length>1):+(rep!=='time')]};
/* ---- when I am the judge: who asks, and who stands beside each side. All of them are people I may meet again (game_professions.js) */
const hush=o=>({fight:1.7,deal:.4,talk:.8}[o?.style]||1),extra=o=>!o?0:o.role==='prosecutor'?o.open?1:0:o.style==='paper'?1:o.style==='late'?-1:0,more=(...L)=>cap(L.reduce((a,o)=>a+extra(o),0),-1,1);
/* ---- the people of the law, for whoever is not on the bench. A seat is held by one after another; some lawyers were prosecutors or judges before, and are the same person still */
const SEATS={j:['judge',44],p:['prosecutor',44],l:['lawyer',90]},START=1990,memo=new Map();
function chain(seed,k){const key=seed+k;if(memo.has(key))return memo.get(key);if(memo.size>12)memo.clear();const [role,N]=SEATS[k],out=[];
 for(let s=0;s<N;s++){let from=START+Math.floor(hash(seed,k,s,'st')*22)-(s%2)*8;for(let i=0;from<2054;i++){const id=`${k}${s}.${i}`,r=(...a)=>hash(seed,id,...a);let born=from-(k==='j'?29:27)-Math.floor(r('ag')*9),n={em:12+r('em')*84,co:12+r('co')*84,im:12+r('im')*84,ho:14+r('ho')*84,sk:32+r('sk')*66},sex=r('sx')<(from<2000?.2:from<2012?.38:.48)?'여':'남',ex=null;
   if(k==='l'&&r('ex')<.42){const L=[...chain(seed,'p'),...chain(seed,'j')].filter(q=>q.to<=from&&q.to>=from-2&&from-q.born<62&&!out.some(o=>o.ex===q.id));if(L.length){const q=L[Math.floor(r('eq')*L.length)];born=q.born;n=q.n;sex=q.sex;ex=q.id}}
   const last=born+(k==='j'?64:k==='p'?61:72),to=Math.min(last,from+(k==='p'?8:12)+Math.floor(r('tn')*(k==='l'?22:18)));out.push({id,role,seat:s,from,to,born,sex,n,ex});from=Math.max(from+4,to)}}
 memo.set(key,out);return out}
const person=(seed,id)=>id?chain(seed,id[0]).find(p=>p.id===id)||null:null;
/* one who sits this year: for some years it is mostly the same few, because it is the same court house */
const sitting=(seed,k,y)=>chain(seed,k).filter(p=>p.from<=y&&p.to>y);
function assign(seed,k,n,y,place=0){const L=sitting(seed,k,y),near=L.filter(p=>p.seat%4===(Math.floor((y-2000)/3)+place)%4),M=near.length>3&&hash(seed,k,'nr',n)<.72?near:L;return M[Math.floor(hash(seed,k,'as',n)*M.length)]?.id||null}
const of=(seed,id)=>{const p=person(seed,id);return p&&{...temper(p.role,p.n,p.ex||p.id),pid:p.id,p}};
/* a face for a whole working life */
const faceOf=(p,seed,skip,NF={m1:18,m2:27,m3:18,f1:18,f2:27,f3:18})=>{const key=p.ex||p.id,mid=(p.ex?p.from:(p.from+p.to)/2)-p.born,g=(p.sex==='여'?'f':'m')+(mid<37?1:mid<53?2:3);if(hash(seed,key,'lf')<.22&&mid<56){const w=p.sex==='여';return `l-${w?'f':'m'}${Math.floor(hash(seed,key,'ln')*(w?8:11))}`}let i=Math.floor(hash(seed,key,'fc')*NF[g]);while(skip?.has(`${g}-${i}`))i=(i+1)%NF[g];return `${g}-${i}`};
const api={natureOf,temper,say,quirk,kindOf,isSay,weigh,total,need,fits,FIT,lean,hand,asksFor,why,hush,more,SEATS,chain,person,sitting,assign,of,faceOf,SAY,HAND,ASK,OPEN,SHUT,STYLE,QUIRK,hash};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VerdictBench=api;
})(typeof window!=='undefined'?window:globalThis);
