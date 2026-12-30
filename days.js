/* THE VERDICT v15.4 — thirty days in a body (planner, 2026-12-28: "잠을 안 자고 공부하면 건강이 줄고, 쉬고. 능력치에 따라 한 달 30일을
 * 최대 2일~5일(15턴부터 6턴까지) … 법관이 되면 새로운 포인트가 열리고 … 돈처럼 현실성 있게").
 *  days    one thing takes 2 to 5 days: a strong body and short nights make it quicker, a sick one slower
 *  health  goes down with work and lost sleep, comes back with rest; the ceiling comes down with age
 *  grow    every ability grows by fractions, slower the higher it is, and wears off when it is not used
 *  points  a judge earns points with verdicts and spends them on what only the bench teaches
 * Pure rules (tests/days.test.cjs). Used by month.js · destiny.js · circle.js; saved in S.turn {hp,sleep,len,cal,acc,pt,nd}. */
(root=>{
'use strict';
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const SLEEP=[['잠 8시간',1,2.4],['잠 6시간',0,0],['잠 4시간',-1,-2.8]];     // [name, days added to everything, health a turn]
const len=(body,hp,sleep=1)=>cap((body<35?5:body<55?4:3)+SLEEP[sleep][1]+(hp<35?1:0),2,5);
const turns=l=>Math.floor(30/l);                 // 5일 6번 · 4일 7번 · 3일 10번 · 2일 15번
const hpMax=(age,body,scar=0)=>Math.round(cap(100-Math.max(0,age-35)*.9+(body-50)*.35-Math.min(30,scar*3),35,100));   // a collapse leaves something behind
/* what each kind of day does to the body, a turn */
const HP={study:-2.2,work:-3,tutor:-1.2,road:-1.8,field:-2,trial:-1.6,meet:-.8,talk:-1,body:1.5,rest:7,home:6,trip:4,date:2.5,news:-.4,map:-.4,street:-1.5};
const tire=(hp,kind,n,sleep,max,rest=1)=>cap(hp+n*((HP[kind]||0)*(HP[kind]>3?rest:1)+SLEEP[sleep][2]),0,max);
/* the same thing once more this month: less than the first time, no new scene */
const REP={study:{law:6,stress:4},field:{insight:6,stress:3},body:{body:6,stress:-5},rest:{stress:-9},home:{stress:-8,heart:1},work:{body:2,insight:1,stress:4},tutor:{law:2,heart:2,stress:2},date:{stress:-7,heart:1},street:{heart:4,fame:3,stress:3}};
/* how much of a written effect stays, by where in life it happens */
const RATE={card:.16,tale:.36,course:.16,judge:.097,judgeTale:.21,again:.75};
const STATS=['insight','law','heart','body','fame'];
/* nobody is born able to fill every bar: one gift, one weak side, the rest between (planner: "결국 풀이 되는 현상") */
const TOPS=[94,84,76,70,62],hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const tops=(seed,gift)=>{const L=STATS.slice().sort((a,b)=>hash(seed,'top',a)-hash(seed,'top',b));if(gift&&STATS.includes(gift)){L.splice(L.indexOf(gift),1);L.unshift(gift)}return Object.fromEntries(L.map((k,i)=>[k,TOPS[i]]))};
/* what one written point is worth here */
const gainOf=(v,top=92)=>Math.pow(Math.max(0,1-v/top),1.05);
/* grows st in place, keeps the fractions in acc; what is returned is what is shown */
function grow(st,acc,fx,r=RATE.judge,age=35,top={}){const out={};for(const k of STATS){const n=fx[k];if(!n)continue;const was=st[k];if(n<0){st[k]=cap(Math.round(was+n*.6),0,100);if(st[k]!==was)out[k]=st[k]-was;continue}
  const amt=n*r*gainOf(was,top[k])*(k==='body'?Math.max(.35,1-Math.max(0,age-40)*.018):1);acc[k]=(acc[k]||0)+amt;const w=Math.floor(acc[k]+1e-9);acc[k]-=w;st[k]=Math.min(100,was+w);if(amt>.004)out[k]=Math.max(.1,Math.round(amt*10)/10)}
 if(fx.stress){const was=st.stress;st.stress=cap(Math.round(was+fx.stress),0,100);if(st.stress!==was)out.stress=st.stress-was}return out}
/* the higher it stands the more it takes to keep it there. A month holds six to fifteen things: enough to keep two or three
 * abilities high, never five. Done three times it hardly wears; not at all, it goes */
const USE={insight:['field','trial'],law:['study','trial','tutor','work'],heart:['meet','home','date','street','map'],body:['body'],fame:['talk','street']};
const tally=()=>{const c={};return {c,has:k=>!!c[k],add:k=>{c[k]=(c[k]||0)+1}}};
const count=did=>did?.c||[...(did||[])].reduce((c,k)=>(c[k]=(c[k]||0)+1,c),{});
const WEAR=1.05,HOLD=[.7,.6,.4,.22,.12,.06];
const wearOf=(k,v,n,age)=>WEAR*Math.pow(v/100,2)*HOLD[Math.min(5,n)]+(k==='body'?Math.max(0,age-45)*.009:0);
function wear(st,acc,did,age,keep={},share=1){const c=count(did);for(const k of STATS){if(k==='fame'&&keep.fame)continue;const floor=k==='body'?22:12,n=USE[k].reduce((a,x)=>a+(c[x]||0),0);acc[k]=(acc[k]||0)-wearOf(k,st[k],n,age)*share;while(acc[k]<0){if(st[k]<=floor){acc[k]=0;break}st[k]--;acc[k]+=1}}}
/* money that leaves by itself each month (만 원): a house, a child, a dog */
const keep=({house=0,child=-1,pet=false})=>[0,18,42,95][house]+(child<0?0:child<7?55:child<19?85:child<23?120:0)+(pet?9:0);
/* interest a month: a house loan is cheap, a debt is not, a big one is worse */
const interest=(debt,loan=0)=>Math.round(loan*.0035+Math.min(debt,5000)*.0065+Math.max(0,debt-5000)*.0125);
/* only the bench teaches these. three roads, three steps, each needs the one before */
const NODES=[
 ['c1','법정','말끝이 들린다','숨기는 증인을 더 잘 알아봐요',12],['c2','법정','한 장 더 넘긴다','사건마다 한 번 더 살펴봐요',34],['c3','법정','흔들리지 않는 의자','한 번 틀려도 연속이 지켜져요',84],
 ['o1','집무실','속독','재판이 한 차례 짧아져요',15],['o2','집무실','색인표','공부와 답사가 3할 더 남아요',30],['o3','집무실','믿을 만한 배석','달마다 한 번 더 움직여요',90],
 ['p1','사람','이름을 외운다','누굴 만나든 조금 더 가까워져요',12],['p2','사람','여섯 시 퇴근','쉬면 건강이 절반 더 차요',28],['p3','사람','문 열린 방','인사 심사에서 조금 유리해요',58]];
/* the other two trades learn as much as a judge does, in their own words: [..., use] */
const ROAD={judge:NODES,pros:[["q1","수사","기록을 되짚다","사건마다 기록을 한 번 더 봐요",12,"look"],["q2","수사","다음 증거","상대가 내밀 기록을 미리 알아요",34,"read"],["q3","수사","사건을 묶어 보다","사건 하나에 드는 날이 줄어요",84,"short"],["q4","공판","짧은 반문","법정에서 답할 때 유리해요",15,"court"],["q5","공판","다시 말문을 열다","한 번 틀려도 연속이 이어져요",30,"steady"],["q6","공판","구형의 눈금","구형할 때 형량을 더 잘 짚어요",94,"ask"],["q7","검사실","형사와 한 통화","형사의 믿음이 더 빨리 쌓여요",12,"client"],["q8","검사실","당직 뒤 낮잠","일할 때 덜 지쳐요",28,"tire"],["q9","검사실","한발 앞선 보고","승진 심사에서 조금 유리해요",66,"rise"]],
 law:[["w1","상담","끝까지 듣기","의뢰인의 믿음이 더 빨리 쌓여요",12,"client"],["w2","상담","지난 얘기를 잇다","사람들과 더 빨리 가까워져요",34,"close"],["w3","상담","합의의 실마리","합의할 때 금액을 더 잘 짚어요",84,"ask"],["w4","변론","빠뜨린 한 장","사건마다 기록을 한 번 더 봐요",15,"look"],["w5","변론","상대의 다음 수","상대가 내밀 기록을 미리 알아요",30,"read"],["w6","변론","바로 선 답변","법정에서 답할 때 유리해요",94,"court"],["w7","사무실","판례 옆 메모","공부한 내용이 더 오래 남아요",12,"learn"],["w8","사무실","서면의 뼈대","사건 하나에 드는 날이 줄어요",28,"short"],["w9","사무실","비워 둔 오후","달마다 한 번 더 움직여요",66,"turn"]]};
/* what a lesson is good for. A thing learnt in one trade goes along to the next, and the same thing learnt twice counts once */
/* a teacher, a member of the assembly: no court to win, and still nine things to learn */
ROAD.free=[['f1','공부','목차부터 읽기','사건 하나에 드는 날이 줄어요',12,'short'],['f2','공부','여백에 쓴 메모','공부한 내용이 더 오래 남아요',34,'learn'],['f3','공부','한 장 더 넘기기','사건마다 기록을 한 번 더 봐요',84,'look'],['f4','몸','스무 분 낮잠','일할 때 덜 지쳐요',15,'tire'],['f5','몸','여섯 시 퇴근','쉬면 건강이 절반 더 차요',30,'rest'],['f6','몸','아침 다섯 시','달마다 한 번 더 움직여요',94,'turn'],['f7','사람','이름을 외운다','누굴 만나든 조금 더 가까워져요',12,'close'],['f8','사람','틀려도 다시','한 번 틀려도 연속이 이어져요',28,'steady'],['f9','사람','먼저 거는 전화','인사 심사에서 조금 유리해요',66,'rise']];
const GOOD={c1:'ear',c2:'look',c3:'steady',o1:'short',o2:'learn',o3:'turn',p1:'close',p2:'rest',p3:'rise',...Object.fromEntries([...ROAD.pros,...ROAD.law,...ROAD.free].map(n=>[n[0],n[5]]))},has=(nd,use)=>!!nd?.some(id=>GOOD[id]===use);
const roadOf=job=>['judge','cons'].includes(job)?'judge':job==='pros'?'pros':['prof','pol'].includes(job)?'free':'law',nodeOf=id=>Object.values(ROAD).flat().find(n=>n[0]===id);
const EARN={S:3,A:2,B:1,C:0,F:0};
const open=(nd,id)=>{const L=Object.values(ROAD).find(L=>L.some(n=>n[0]===id))||[],i=L.findIndex(n=>n[0]===id);return i>=0&&!nd.includes(id)&&(i%3===0||nd.includes(L[i-1][0]))};
const api={tally,count,tops,gainOf,wearOf,keep,interest,SLEEP,len,turns,hpMax,HP,tire,REP,RATE,STATS,grow,wear,NODES,ROAD,GOOD,has,roadOf,nodeOf,EARN,open,cap};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VerdictDays=api;
})(typeof window!=='undefined'?window:globalThis);
