/* v15.14 a ticket for Saturday (planner: "실제 확률로 돌아가면 좋겠어 1주일에 한번 미니게임요소로").
 * Six of forty-five, one draw every Saturday of the month on the game's calendar. The balls are drawn afresh here with the same chances as the
 * real one (1/8,145,060 …); they are not the numbers that were really drawn. Prizes and taxes: docs/REAL_EVENTS.md.
 * Won is counted in units of 1,000 won here (a game is one), 만 원 everywhere else. Saved in S.turn.lt. Pure rules first (tests/lotto.test.cjs). */
(function(root){'use strict';
const C=(n,k)=>{let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return Math.round(r)},ALL=C(45,6);
/* how many of all the tickets there could be win each: first, second (five and the bonus), third … */
const WAYS=[0,1,6,C(6,5)*38,C(6,4)*C(39,2),C(6,3)*C(39,3)],odds=r=>ALL/WAYS[r];
const MAX=5;
/* seven balls out of one drum, the last one the bonus */
const draw=(rnd=Math.random)=>{const d=Array.from({length:45},(_,i)=>i+1);for(let i=0;i<7;i++){const j=i+Math.floor(rnd()*(45-i));[d[i],d[j]]=[d[j],d[i]]}return {b:d.slice(0,6),x:d[6]}};
const rank=(pick,w)=>{const n=pick.filter(k=>w.b.includes(k)).length;return n===6?1:n===5?(pick.includes(w.x)?2:3):n===4?4:n===3?5:0};
/* 4th and 5th are fixed. Of the rest 75 / 12.5 / 12.5 % go to 1st / 2nd / 3rd, so with 19.5억 for the first the others follow from the odds;
 * how many share it differs every week. In 1,000 won */
const prize=(r,u=.5)=>r===5?5:r===4?50:!r?0:Math.round([0,1950000,1950000/36,1950000/6/WAYS[3]][r]*(.6+u*.8));
/* nothing up to 200만 (5만 before 2023), 22% up to 3억, 33% above */
const tax=(k,y)=>k<=(y>=2023?2000:50)?0:Math.round(Math.min(k,300000)*.22+Math.max(0,k-300000)*.33);
/* the Saturdays of a month, and which draw it is: the first was on 7 December 2002 */
const D1=Date.UTC(2002,11,7),saturdays=(y,mo)=>{const L=[];for(let d=1;d<=31;d++){const t=new Date(Date.UTC(y,mo-1,d));if(t.getUTCMonth()!==mo-1)break;if(t.getUTCDay()===6)L.push(d)}return L},round=(y,mo,d)=>Math.round((Date.UTC(y,mo-1,d)-D1)/6048e5)+1;
const quick=(rnd=Math.random)=>draw(rnd).b.sort((a,b)=>a-b);
const api={ALL,WAYS,odds,MAX,draw,rank,prize,tax,saturdays,round,quick};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const T=()=>S.turn,pre=()=>T()?.pre||null,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,J=k=>`<i data-juice="${k}" hidden></i>`;
const L=()=>T().lt??={k:-1,n:0,due:0,in:0,out:0,best:0,lines:[]};
/* dice nobody can lean on */
const rnd=()=>{const a=new Uint32Array(1);root.crypto.getRandomValues(a);return a[0]/4294967296};
const when=()=>pre()?[2005+Math.floor(pre().t/2),pre().t%2?9:3]:[2012+Math.floor((T().m+2)/12),(T().m+2)%12+1],key=()=>pre()?'p'+pre().t:T().m;
const won=k=>{const w=Math.round(k*1000);return w>=1e8?`${Math.floor(w/1e8)}억 ${Math.round(w%1e8/1e4).toLocaleString()}만 원`:w>=1e4?`${(w/1e4).toLocaleString(undefined,{maximumFractionDigits:1})}만 원`:`${w.toLocaleString()}원`};
const sat=()=>{const l=L();if(l.k!==key()){l.k=key();l.n=0}return saturdays(...when())};
/* small change is kept in the pocket until it makes 만 원 */
const pay=k=>{const l=L();l.due+=k;const n=Math.trunc(l.due/10);if(n){Mk().pay(n);l.due-=n*10}};
const ball=(n,c='',i)=>`<i class="lt-b c${Math.min(4,Math.floor((n-1)/10))} ${c}" ${i!=null?`style="--i:${i}"`:''}>${n}</i>`;
function open(){const l=L(),s=sat(),[y,mo]=when(),d=s[l.n],P=ui.ltP??=[],full=P.length===6,no=l.lines.length>=MAX;
 if(d==null)return modal('복권방',`${J('echo')}<p class="fi-lead">${mo}월의 마지막 토요일 추첨이 끝났습니다. 주인이 셔터를 반쯤 내리며 말합니다. “다음 달에 봐요. 다들 다음엔 당첨될 거라고 하더라고요.”</p>${sum()}`,`<button class="btn outline full" data-action="mkStreet">거리로</button>`);
 modal('복권방',`${J('echo')}<div class="lt-top"><span><small>${y}년 ${mo}월 ${d}일 토요일</small><b>${round(y,mo,d).toLocaleString()}회</b></span><span><small>이번 달</small><b>${l.n+1}/${s.length}</b></span></div>
 <div class="lt-grid" role="group" aria-label="번호 여섯 개 고르기">${Array.from({length:45},(_,i)=>i+1).map(n=>`<button type="button" data-action="ltN" data-i="${n}" aria-pressed="${P.includes(n)}" ${no||full&&!P.includes(n)?'disabled':''}>${n}</button>`).join('')}</div>
 <div class="lt-tools"><button type="button" data-action="ltAuto" ${no?'disabled':''}>자동 한 줄</button><button type="button" data-action="ltAll" ${no?'disabled':''}>자동으로 다 채우기</button><button type="button" data-action="ltAdd" class="go" ${full&&!no?'':'disabled'}>${full?'이 번호로':`${6-P.length}개 더`}</button></div>
 <ol class="lt-lines">${l.lines.map((x,i)=>`<li>${x.map(n=>ball(n)).join('')}<button type="button" data-action="ltDel" data-i="${i}" aria-label="${i+1}번째 줄 지우기">×</button></li>`).join('')||'<li class="none">한 줄에 천 원, 다섯 줄까지 살 수 있어요.</li>'}</ol>
 <details class="lt-odds"><summary>당첨 확률</summary><ul>${[1,2,3,4,5].map(r=>`<li><b>${r}등</b><span>${Math.round(odds(r)).toLocaleString()}분의 1</span><em>${r<4?`${won(prize(r))}쯤`:won(prize(r))}</em></li>`).join('')}</ul><p>당첨 확률은 실제 로또와 같아요. 당첨 번호는 게임에서 매번 새로 뽑아요.</p></details>${sum()}`,
 `<div class="t4-stack"><button class="btn primary full" data-action="ltGo" ${l.lines.length&&Mk().have()>=1?'':'disabled'}>${l.lines.length?`${won(l.lines.length)} 내고 추첨 보기 ▶`:'번호를 골라 주세요'}</button><button class="qk-close" data-action="mkStreet">거리로</button></div>`)}
const sum=()=>{const l=L();return l.in?`<p class="small">지금까지 ${won(l.in)}어치를 샀고 ${won(l.out)}을 받았어요.${l.best?` 제일 잘된 건 ${l.best}등이에요.`:''}</p>`:''};
const redo=()=>{const y=document.querySelector('#modal-root .modal')?.scrollTop||0;open();const m=document.querySelector('#modal-root .modal');if(m)m.scrollTop=y};
function go(){const l=L(),s=sat(),[y,mo]=when(),d=s[l.n];if(d==null||!l.lines.length||Mk().have()<1)return;const w=draw(rnd),R=l.lines.map(x=>rank(x,w)),G=R.map(r=>prize(r,rnd())),t=G.reduce((a,g)=>a+tax(g,y),0),got=G.reduce((a,g)=>a+g,0)-t,best=Math.min(...R.filter(Boolean),9);
 pay(l.lines.length-got);l.in+=l.lines.length;l.out+=got;l.n++;l.last=l.lines;l.lines=[];ui.ltP=[];if(best<9)l.best=l.best?Math.min(l.best,best):best;const fx=best===1?{stress:-30}:best<=3?{stress:-12}:best<9?{stress:-1}:null,c=fx&&Mo().change(T().st,fx);if(best===1)T().luck='lotto';if(best<=3&&!pre())root.VerdictCircle?.note(`로또 ${best}등이 된 날`);save();
 modal(`${round(y,mo,d).toLocaleString()}회 추첨`,`${best<4?J('verdict'):''}<div class="lt-draw">${w.b.map((n,i)=>ball(n,'drop',i)).join('')}<u>+</u>${ball(w.x,'drop',6)}</div><ol class="lt-lines after">${l.last.map((x,i)=>`<li>${x.map(n=>ball(n,w.b.includes(n)?'hit':n===w.x&&R[i]===2?'hit bonus':'miss')).join('')}<em>${R[i]?`${R[i]}등 ${won(G[i])}`:'꽝'}</em></li>`).join('')}</ol>
 <p class="lt-said after">${best===1?'1등에 당첨돼 번호를 네 번이나 확인했습니다. 휴대폰을 껐다 켜고 한 번 더 봤습니다. 손이 떨려 복권을 책 사이에 넣고 책 제목을 적어 뒀습니다.':best===2?'번호 하나만 더 맞았으면 1등이었습니다. 2등도 기쁜데 하나 차이로 1등을 놓친 게 억울해서 웃음이 났습니다.':best===3?'다섯 개가 맞았습니다. 고기를 사러 가는 길에 두 번 뛰었습니다.':best===4?'번호 네 개가 맞아 치킨을 두 마리 시켰습니다. 한 마리는 그냥 더 먹고 싶어서 시켰습니다.':best===5?'5천 원입니다. 이걸로 또 다섯 줄을 살지 국밥을 먹을지 잠깐 고민했습니다.':['당첨되지 않아 복권을 반으로 접었습니다. 다음 추첨은 일주일 뒤 토요일입니다.','옆자리 아저씨도 꽝입니다. 둘이 고개만 끄덕였습니다.','하나도 안 맞는 것도 쉬운 일은 아니랍니다. 주인이 그랬습니다.'][l.n%3]}</p>${got?`<p class="ca-up after">${won(got)}을 받았어요${t?` (세금 ${won(t)}을 뗐어요)`:''}</p>`:''}${c?`<p class="mo-fx after">${Mo().FXhtml(c)}</p>`:''}`,
 `<div class="t4-stack">${l.n<s.length?`<button class="btn primary full" data-action="ltOpen">다음 토요일 ▶</button><button class="qk-close" data-action="ltSame">같은 번호로 한 번 더</button>`:''}<button class="${l.n<s.length?'qk-close':'btn outline full'}" data-action="mkStreet">거리로</button></div>`)}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+(el?.dataset.i??0);if(!/^lt/.test(a||'')||el.disabled||!T()||S.ended)return before(e);const l=L(),P=ui.ltP??=[];sat();
 const f={ltOpen:open,ltN:()=>{const j=P.indexOf(i);if(j>=0)P.splice(j,1);else if(P.length<6&&i>0&&i<46)P.push(i);redo()},ltAdd:()=>{if(P.length!==6||l.lines.length>=MAX)return;l.lines.push([...P].sort((a,b)=>a-b));ui.ltP=[];save();redo()},ltAuto:()=>{if(l.lines.length<MAX)l.lines.push(quick(rnd));save();redo()},ltAll:()=>{while(l.lines.length<MAX)l.lines.push(quick(rnd));save();redo()},ltDel:()=>{l.lines.splice(i,1);save();redo()},ltSame:()=>{l.lines=(l.last||[]).map(x=>[...x]);save();open()},ltGo:go}[a];if(f){e.preventDefault();f()}};
root.VerdictLotto={...api,open,state:()=>S.turn?.lt||null};
})(typeof window!=='undefined'?window:globalThis);
