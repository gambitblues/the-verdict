/* v16.4 a question anybody understands, and what the answer says about me (planner: "질문과 선택지간의 직관성 … 누구나 봐도 이해할 수준이어야 해",
 * "법학과는 목표가 뚜렷하고 확실한 성격, 부모님과 상의해서는 타인의 의견을 듣는 추후에도 의견을 구하는 성격, 비워서는 속을 드러내지 않는 성격").
 * Every scene is written the same way: the situation‖the question, and each choice‖the kind of person who says it.
 *   '담임 선생님이 묻습니다.‖무슨 과로 진학하고 싶어?'      '부모님과 상의해 볼게요‖ask'
 * This file turns the two marks into the question under the text and the line under the choice, counts what was chosen, and lets it matter:
 * v16.5.3 the kind is no longer written under the choice (planner: "이런 설명을 보지않으면 더 재밌을거같아"): it is kept hidden there, counted, and only
 * told when it has become who one is, on the page about me.
 *   a kind chosen 8, 30, 80 times makes one ability grow a little quicker, and the choice most like me says so.
 * Pure rules first (tests/nature.test.cjs). Saved in S.turn.na = {kind: times}. */
(root=>{'use strict';
/* kind: [short name, the line under a choice, who that is, the ability it feeds, what it does] */
const KIND={goal:['뚝심','목표가 뚜렷한 성격','목표를 정하면 그대로 가는 사람','law','법리가 더 빨리 늘어요'],ask:['경청','남의 의견을 듣는 성격','정하기 전에 남의 말부터 듣는 사람','heart','공감이 더 빨리 늘어요'],hide:['신중','속을 드러내지 않는 성격','속마음을 쉽게 보이지 않는 사람','insight','통찰이 더 빨리 늘어요'],
 care:['다정','사람을 먼저 챙기는 성격','일보다 사람을 먼저 보는 사람','heart','공감이 더 빨리 늘어요'],rule:['원칙','원칙을 지키는 성격','정해진 건 지키는 사람','law','법리가 더 빨리 늘어요'],check:['꼼꼼','꼼꼼히 확인하는 성격','두 번 확인해야 마음이 놓이는 사람','insight','통찰이 더 빨리 늘어요'],
 bold:['대담','일단 부딪치는 성격','생각보다 몸이 먼저 나가는 사람','body','체력이 더 빨리 늘어요'],gain:['실속','이익을 먼저 따지는 성격','손해 보는 일은 하지 않는 사람','fame','평판이 더 빨리 늘어요'],ease:['여유','웃으며 넘기는 성격','웬만한 일은 웃고 넘기는 사람','stress','스트레스가 덜 쌓여요'],frank:['솔직','할 말은 하는 성격','돌려 말하지 않는 사람','fame','평판이 더 빨리 늘어요']};
const KINDS=Object.keys(KIND),STEP=[8,30,80],level=n=>STEP.filter(s=>(n||0)>=s).length;
/* the kind chosen most, once it is clear (three times, and ahead of the rest) */
const top=c=>{const L=KINDS.map(k=>[k,c?.[k]||0]).sort((a,b)=>b[1]-a[1]);return L[0][1]>=3&&L[0][1]>L[1][1]?L[0][0]:null};
/* what a kind does to an effect: four in a hundred quicker for each level, on gains only */
const help=(fx,c)=>{if(!fx||!c)return fx;const o={...fx};for(const k of KINDS){const l=level(c[k]),s=KIND[k][3];if(!l||!o[s])continue;if(s==='stress'){if(o[s]>0)o[s]=o[s]*(1-.05*l)}else if(o[s]>0)o[s]=o[s]*(1+.02*l)}return o};
const plain=s=>String(s??'').replace(/‖[^<‖]*/g,''),kindOf=s=>{const m=String(s??'').match(/‖([a-z]+)$/);return m&&KIND[m[1]]?m[1]:null},ask=s=>{const m=String(s??'').match(/‖([^a-z][^‖]*)$/);return m?m[1]:''};
/* the two marks, turned into what the screen shows. */
const paint=html=>String(html??'').replace(/‖([a-z]+)/g,(_,k)=>KIND[k]?`<i class="way" data-w="${k}" hidden></i>`:'')
 .replace(/(<p class="fi-lead[^"]*">[^<‖]*)‖([^<‖]+)<\/p>/g,(_,a,q)=>`${a}</p><p class="qk-q">${q.trim()}</p>`).replace(/‖([^<‖]+)/g,(_,q)=>`<b class="qk-q">${q.trim()}</b>`);
const api={KIND,KINDS,STEP,level,top,help,plain,kindOf,ask,paint};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
const T=()=>S.turn,C=()=>T()?.na||{},me=()=>top(C());
let pend=null;
const raw=modal;
modal=function(t,b,f){let x=paint(b);
 if(pend&&T()){const k=pend,c=T().na??={},l=level(c[k]);pend=null;c[k]=(c[k]||0)+1;const up=level(c[k])>l;if(up)x+=`<p class="way-up big"><b>${KIND[k][0]}</b>${KIND[k][2]}이 됐어요. ${KIND[k][4]}</p>`}
 return raw(plain(t),x,paint(f))};
const before=clicker;
clicker=function(e){const b=e.target.closest?.('.qk-opt,.t4-q,.choice');pend=b&&!b.disabled&&!b.dataset.short?b.querySelector('.way')?.dataset.w||null:null;try{return before(e)}finally{if(pend)pend=null}};
/* beside the age, everywhere there is a home */
const chip=()=>{const k=me();return k?`<button type="button" class="way-me" data-action="statOpen" aria-label="내 성격: ${KIND[k][1]}">${KIND[k][0]}</button>`:''};
const panel=()=>{const c=C(),L=KINDS.filter(k=>c[k]).sort((a,b)=>c[b]-c[a]).slice(0,5);if(!L.length)return '';const m=me();
 return `<h4>내 성격</h4>${m?`<p class="way-is"><b>${KIND[m][2]}</b></p>`:'<p class="small">아직 뚜렷하지 않아요. 고를 때마다 조금씩 정해져요.</p>'}<ul class="way-list">${L.map(k=>{const l=level(c[k]),n=STEP[l],p=l>=STEP.length?1:(c[k]-(STEP[l-1]||0))/(n-(STEP[l-1]||0));return `<li><b>${KIND[k][0]}</b><i><u style="transform:scaleX(${p.toFixed(3)})"></u></i><small>${l?KIND[k][4]:`${n-c[k]}번 더 고르면 힘이 돼요`}</small></li>`}).join('')}</ul>`};
root.VerdictNature={...api,chip,panel,me,help:fx=>help(fx,T()?.na),line:()=>{const k=me();return k?KIND[k][2]:''}};
})(typeof window!=='undefined'?window:globalThis);
