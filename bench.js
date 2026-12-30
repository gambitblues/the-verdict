/* THE VERDICT v18 — the same case before somebody else ends another way (planner, 2026-12-30: "같은사건도 누가 배정되느냐에따라 서로의 성향에 따라 결과가 달라져야된다고 생각해").
 *  BENCH   ten judges a prosecutor or a lawyer stands before: how each reads (paper · ear · proof · clock) and how heavy a hand each has
 *  ACROSS  eight prosecutors: how much each asks for, whether each hands over what does not help
 * What is said of them in the corridor is on the first page of the file, so the records can be chosen for the one who will read them. The truth of a case never moves.
 * Pure rules (tests/bench.test.cjs). Nothing is saved: who sits is thrown from the life and the number of the file. */
(root=>{
'use strict';
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
/* [name, face, how one reads, the hand, first year, last year, what is said of them] */
const BENCH=[
 ['민태준','j-m0','paper',1.25,2012,2034,'서류부터 읽고, 벌이 무겁기로 이름났어요'],['백서영','j-f0','ear',.8,2012,2036,'증인 말을 끝까지 듣고 사정을 봐줘요'],['고진욱','j-m1','proof',1,2012,2027,'증명이 모자라면 바로 무죄를 내려요'],['유하경','j-f1','clock',1.2,2012,2040,'재판이 늘어지는 걸 싫어하고 벌은 무거워요'],['정우람','j-m2','paper',.85,2014,2047,'서류를 두 번 읽고 형은 가볍게 주는 편이에요'],
 ['한소담','j-f2','ear',1.2,2020,2050,'증인 눈을 오래 보고, 거짓말에는 무거워요'],['노기현','l-m6','proof',.85,2024,2052,'기록이 두 개 맞지 않으면 안 믿어요'],['서채윤','l-f6','paper',1,2028,2052,'서류에 빨간 줄을 긋는 소리가 들려요'],['추성민','l-m9','clock',.85,2030,2052,'오전에 끝내고 싶어 해요. 형은 가벼운 편이에요'],['임가온','l-f7','proof',1.25,2034,2052,'꼼꼼하고, 맞다고 믿으면 무겁게 내려요']];
const READ={paper:'서류를 먼저 믿어요',ear:'사람 말을 먼저 믿어요',proof:'증명을 까다롭게 봐요',clock:'빨리 끝내고 싶어 해요'};
/* [name, face, how much is asked for, gives over what does not help, what is said] */
const ACROSS=[['남도현','l-m1',1.3,0,'늘 무겁게 부르는 검사예요'],['설지민','l-f1',1,1,'불리한 자료도 스스로 내놓는 검사예요'],['감우석','l-m4',1.15,0,'합의 얘기를 싫어하는 검사예요'],['문해나','l-f3',.8,1,'사정을 듣고 낮춰 부르기도 해요'],['곽준서','l-m7',1,0,'말수가 적고 기록으로만 말해요'],['편다인','l-f4',1.25,0,'법정에서 한 번도 진 얘기를 안 해요'],['기태오','l-m10',.85,0,'사건이 많아서 자료를 다 못 보고 와요'],['라윤서','l-f5',1.1,1,'모르는 건 모른다고 말하는 검사예요']];
const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),sits=y=>BENCH.map((b,i)=>i).filter(i=>y>=BENCH[i][4]&&y<=BENCH[i][5]),judgeOf=(seed,n,y)=>{const L=sits(y);return L[Math.floor(hash(seed,'bj',n)*L.length)]},rivalOf=(seed,n)=>Math.floor(hash(seed,'ba',n)*ACROSS.length);
const isSay=x=>x?.kind==='say';
/* a record in the hands of this reader: whole, half, or more than whole. For a prosecutor two that tell are enough, whoever reads */
const weigh=(j,x)=>{const r=BENCH[j]?.[2];return r==='paper'?isSay(x)?.6:1.15:r==='ear'?isSay(x)?1.3:.75:r==='proof'?isSay(x)?.8:.9:1};
/* ---- when I am the judge: who asks, and who stands beside the accused */
const DEF=[['말을 아끼라고 권하는 변호인',1.9,0],['인정할 건 먼저 인정하는 변호인',.35,0],['자료를 꼼꼼히 챙겨 오는 변호인',1,1],['늘 자료가 늦는 변호인',1,-1],['증인에게 따지기 좋아하는 변호인',1.2,0]];
const CIV=[['자료를 꼼꼼히 내는 변호사',1],['늘 자료가 늦는 변호사',-1],['말로 풀어 가는 변호사',0],['짧게 쓰는 변호사',0]];
const room=(seed,id,crim)=>crim?{a:Math.floor(hash(seed,'rp',id)*ACROSS.length),d:Math.floor(hash(seed,'rd',id)*DEF.length)}:{c:Math.floor(hash(seed,'rc',id)*CIV.length)};
const TALK=a=>ACROSS[a][4].replace(/예요$/,'').replace(/(기록으로만) 말해요$/,'$1 말하는 검사').replace(/얘기를 안 해요$/,'얘기를 안 하는 검사').replace(/못 보고 와요$/,'못 보고 오는 검사').replace(/낮춰 부르기도 해요$/,'낮춰 부르기도 하는 검사');
const more=r=>cap((r.a!=null?ACROSS[r.a][3]+DEF[r.d][2]:CIV[r.c][1]),-1,1);
const total=(j,L)=>L.reduce((a,x)=>a+weigh(j,x),0),/* two papers for one, a witness among them for another, one paper at least for the third. Never more than the best two this file has */
 need=(j,all=[],firm)=>{const best=all.map(x=>weigh(j,x)).sort((a,b)=>b-a).slice(0,2).reduce((a,b)=>a+b,0);return Math.min(BENCH[j]?.[2]==='proof'?1.68:1.6,all.length>1?best-.001:9)-(firm?.41:0)};
/* how far this judge and this prosecutor move a lawyer's day. goal win|part|deal, L what I put forward, rep how I answered */
const lean=({j,a,goal,L=[],rep,crim=true})=>{const b=BENCH[j],r=b?.[2],p=crim?ACROSS[a]:null;let v=0;if(!b)return 0;const says=L.filter(isSay).length,docs=L.length-says;if(r==='paper')v+=docs*3-says*5;if(r==='ear')v+=says*6-docs*2;if(r==='proof')v+=crim&&goal==='win'?7:-2;if(r==='clock')v+=rep==='time'?-13:goal==='win'?-3:4;if(goal==='deal')v+=b[3]<1?6:-5;if(p){v+=p[3]?4:-2;if(goal==='deal'&&a===2)v-=7;if(goal!=='win'&&p[2]<1)v+=3}return v};
const hand=j=>BENCH[j]?.[3]??1,asksFor=a=>ACROSS[a]?.[2]??1;
/* afterwards: the one line that says why it went so */
const WHY={paper:['재판장은 증언보다 서류를 믿었습니다.','서류를 먼저 읽는 재판장이라 내민 서류가 잘 통했습니다.'],ear:['재판장은 서류보다 사람 말에 기울었습니다.','증인 말을 오래 듣는 재판장이라 증언이 크게 통했습니다.'],proof:['재판장은 두 기록이 서로 맞는지부터 따졌습니다.','까다로운 재판장도 두 기록이 맞물리자 고개를 끄덕였습니다.'],clock:['재판장은 시계를 세 번 봤습니다.','짧게 끝낸 덕에 재판장이 끝까지 들었습니다.']};
const why=(j,L,rep)=>{const r=BENCH[j]?.[2];if(!r)return '';const says=L.filter(isSay).length,docs=L.length-says;return WHY[r][r==='paper'?+(docs>says):r==='ear'?+(says>0):r==='proof'?+(L.length>1):+(rep!=='time')]};
const api={BENCH,ACROSS,READ,sits,judgeOf,rivalOf,isSay,weigh,total,need,lean,hand,asksFor,why,DEF,CIV,room,TALK,more,hash};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VerdictBench=api;
})(typeof window!=='undefined'?window:globalThis);
