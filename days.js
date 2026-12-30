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
 ['c1','법정','말끝이 들린다','숨기는 증인을 더 잘 알아봐요',12],['c2','법정','한 장 더 넘긴다','사건마다 한 번 더 살펴봐요',34],['c3','법정','흔들리지 않는 의자','한 번 틀려도 연속이 지켜져요',66],
 ['o1','집무실','속독','재판이 한 차례 짧아져요',15],['o2','집무실','색인표','공부와 답사가 3할 더 남아요',30],['o3','집무실','믿을 만한 배석','달마다 한 번 더 움직여요',72],
 ['p1','사람','이름을 외운다','누굴 만나든 조금 더 가까워져요',12],['p2','사람','여섯 시 퇴근','쉬면 건강이 절반 더 차요',28],['p3','사람','문 열린 방','인사 심사에서 조금 유리해요',58]];
const EARN={S:3,A:2,B:1,C:0,F:0};
const open=(nd,id)=>{const i=NODES.findIndex(n=>n[0]===id);return i>=0&&!nd.includes(id)&&(i%3===0||nd.includes(NODES[i-1][0]))};
const api={tally,count,tops,gainOf,wearOf,keep,interest,SLEEP,len,turns,hpMax,HP,tire,REP,RATE,STATS,grow,wear,NODES,EARN,open,cap};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VerdictDays=api;
})(typeof window!=='undefined'?window:globalThis);
