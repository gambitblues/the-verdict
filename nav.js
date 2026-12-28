/* THE VERDICT v16.4 — the menu that never moves (planner: "아래 메뉴는 고정하자 … 메뉴 찾기가 매우 힘든데 … 법정을 중앙에 둔채, 위로 스와이프하면 인맥, 아래로 태블릿, 왼쪽 투자, 오른쪽 쇼핑").
 *  shop · people · COURT · tablet · invest. The bar is there from the first day at school to the last day at work.
 *  A swipe goes from the court to each of the four, and the opposite swipe comes back. The bar is laid out the way the finger moves the page: pull to the left and what stands on the right comes in.
 *  Up and down only when the page has nothing more to scroll that way; never over a window, inside a trial, or on something that scrolls sideways itself.
 * Nothing is saved but the "seen" mark of the hint (localStorage court_swipe). */
(root=>{
'use strict';
const TABS=['shop','people','court','tablet','invest'],MOVE={left:'invest',right:'shop',up:'people',down:'tablet'},BACK={invest:'right',shop:'left',people:'down',tablet:'up'};
/* where a swipe leads from here, or null */
const goes=(tab,dir)=>tab==='courtList'||tab==='home'?MOVE[dir]:BACK[tab]===dir?'courtList':null;
/* what the finger did: left · right · up · down · null */
const dirOf=(dx,dy,ms)=>{const x=Math.abs(dx),y=Math.abs(dy);if(ms>700)return null;if(x>=64&&x>y*1.7)return dx<0?'left':'right';if(y>=84&&y>x*1.9)return dy<0?'up':'down';return null};
const api={TABS,MOVE,BACK,goes,dirOf};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
const T=()=>S.turn,high=()=>!!T()?.pre?.hs,pre=()=>!!T()?.pre,esc=x=>h(String(x??'')),Mk=()=>root.VerdictMarket;
const card=(a,ic,n,d,x='')=>`<button type="button" class="nv-card" data-action="${a}" ${x}>${ic}<span><b>${n}</b><small>${d}</small></span><i aria-hidden="true">›</i></button>`,img=s=>`<img src="./art/${s}" alt="">`;
const head=(t,s)=>`<header class="nv-head"><h2>${t}</h2><p>${s}</p></header>`,empty=(t,d,b='')=>`<section class="nv-page">${head(t,d)}<div class="nv-empty">${b}<button class="btn primary full" data-action="tab" data-tab="courtList">돌아가기 ▶</button></div></section>`;
const street=k=>(root.VERDICT_ART||[]).includes('street/'+k)?img(`street/${k}.webp`):img('tile-financial.jpg');
function shop(){if(high())return empty('쇼핑','지금은 수능이 먼저예요. 대학에 가면 선물 가게와 전자상가가 열려요.');
 return `<section class="nv-page">${head('쇼핑',`가진 돈 <b>${Mk().won(Mk().have())}</b>`)}${Mk().map('shop')}${pre()?'':`<div class="nv-list">${card('mkCase',street('shop'),'내 소지품','산 물건을 보고, 들고 다닐 것을 골라요')}${root.VerdictShelf?card('shHome',street('flea'),'집 진열장',`모은 물건 ${root.VerdictShelf.count()}개를 구경해요`):''}</div>`}</section>`}
function invest(){if(high())return empty('투자','고등학생은 아직 투자할 수 없어요. 대학에 가면 투자 모임에 들어갈 수 있어요.');const b=Mk().board(),W=root.VerdictWave;
 return `<section class="nv-page">${head('투자','돈이 어디에 있는지 한눈에 봐요')}<div class="nv-sum"><div><small>가진 돈</small><b>${b.cash}</b></div>${pre()?'':`<div><small>빚까지 뺀 재산</small><b>${b.net}</b></div>${b.debt?`<div class="bad"><small>빚</small><b>${b.debt}</b></div>`:''}`}</div>${b.mood}<div class="nv-list">
 ${card('mkGo',street('firm'),'투자 모임',b.firm,'data-k="firm"')}${pre()?'':`${card('mkGo',street('estate'),'부동산',b.home,'data-k="estate"')}${card('mkGo',street('bank'),'은행',b.bank,'data-k="bank"')}${W?card('bzBoard',street('firm').replace('firm','gear'),'내 회사',W.has()?'지금 회사가 어떤지 봐요':'일하면서 회사를 차릴 수 있어요'):''}${card('bookMoney',img('tile-financial.jpg'),'가계부','월급에서 얼마가 나가는지 봐요')}`}</div></section>`}
/* before the first job there is no court and no tablet: the same two places hold what there is */
const youngPeople=()=>`<section class="nv-page">${head('인맥','지금까지 가까워진 사람들이에요')}<div class="nv-list">${high()?'':card('paOpen',img(`people/${root.VerdictParents?.faces()[0]?.[0]||'f2-7'}.webp`),'부모님','전화하고, 건강을 챙겨 드려요')}${high()?'':card('bookOpen',img('ic-people.jpg'),'인물 도감','학교에서 만난 사람과 지나온 이야기')}</div>${root.VerdictMates?.list()||'<p class="small">아직 가까운 친구가 없어요. 동네에서 사람들을 만나 보세요.</p>'}</section>`;
const youngTablet=()=>`<section class="nv-page">${head('태블릿','업무용 태블릿은 첫 출근 날 받아요')}<div class="nv-list">${card('saveHub',img('ic-tablet.jpg'),'설정','저장을 확인하고 새 게임을 시작해요')}</div></section>`;
/* the people of a judge: the ones near to me first, then the map of the court */
const near=()=>`<div class="nv-list two">${card('knOpen',img('ic-people.jpg'),'내 사람들','가족 · 연인 · 친구 · 동료')}${root.VerdictParents?.any()?card('paOpen',img(`people/${root.VerdictParents.faces().at(-1)?.[0]||'f2-7'}.webp`),esc(root.VerdictParents.nameOf().replace('우리 ','')),'전화 · 용돈 · 건강'):''}</div>`;
const priorPeople=people;people=function(){return pre()?youngPeople():(T()&&!S.ended?near():'')+priorPeople.apply(this,arguments)};
const priorTablet=tablet;tablet=function(){return pre()&&!ui.nvSet?youngTablet():priorTablet.apply(this,arguments)};
const page=tab=>!T()||S.ended?empty(tab==='shop'?'쇼핑':'투자','지금은 갈 수 없어요.'):tab==='shop'?shop():invest();
const priorRender=render;render=function(){priorRender.apply(this,arguments);document.body.classList.toggle('young',!!S?.name&&pre())};
/* ---- to and fro */
const calm=()=>root.VerdictPolish?.still()??matchMedia('(prefers-reduced-motion: reduce)').matches,FROM={left:[36,0],right:[-36,0],up:[0,36],down:[0,-36]};
function go(tab,dir){changeTab(tab);const m=document.querySelector('.main');if(m&&dir&&!calm()&&m.animate)m.animate([{transform:`translate(${FROM[dir].map(v=>v+'px').join(',')})`,opacity:.35},{transform:'none',opacity:1}],{duration:240,easing:'cubic-bezier(.16,1,.3,1)'})}
const free=()=>typeof ui!=='undefined'&&!ui.modal&&S?.name&&!document.querySelector('#verdict-entry,.t4-sheet-veil')&&ui.tab!=='court'&&!root.VerdictStart?.open;
const sideways=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){if(n.matches?.('.t4-pager,input,textarea,select,[contenteditable]'))return true;if(n.scrollWidth>n.clientWidth+8&&/auto|scroll/.test(getComputedStyle(n).overflowX))return true}return false};
const inner=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement)if(n.scrollHeight>n.clientHeight+8&&/auto|scroll/.test(getComputedStyle(n).overflowY))return true;return false};
let s=null;
addEventListener('touchstart',e=>{s=null;if(e.touches.length!==1||!free())return;const t=e.touches[0],d=document.documentElement;if(t.clientX<22||t.clientX>innerWidth-22)return;s={x:t.clientX,y:t.clientY,at:performance.now(),side:!sideways(e.target),top:scrollY<=2&&!inner(e.target),end:scrollY+innerHeight>=d.scrollHeight-4&&!inner(e.target)}},{passive:true});
addEventListener('touchmove',e=>{if(e.touches.length>1)s=null},{passive:true});
addEventListener('touchcancel',()=>s=null,{passive:true});
addEventListener('touchend',e=>{const a=s;s=null;if(!a||!free())return;const t=e.changedTouches[0],dir=dirOf(t.clientX-a.x,t.clientY-a.y,performance.now()-a.at);if(!dir||(dir==='left'||dir==='right')&&!a.side||dir==='up'&&!a.end||dir==='down'&&!a.top)return;const to=goes(ui.tab,dir);if(to)go(to,dir)},{passive:true});
const hint=()=>{try{if(!('ontouchstart' in root)||localStorage.getItem('court_swipe'))return;localStorage.setItem('court_swipe','1');setTimeout(()=>toast('화면을 옆이나 위아래로 밀어도 메뉴를 옮길 수 있어요'),500)}catch{}};
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action;
 if(a==='tab'&&el.closest('.bottom-nav')){ui.nvSet=false;hint()}
 if(a==='saveHub'&&pre())ui.nvSet=true;
 /* a window opened from one of these pages closes onto the page, not back at the court */
 if(a==='hubGo'&&ui.modal&&['shop','invest','people'].includes(ui.tab)&&!root.VerdictDestiny?.pending?.()){e.preventDefault();ui.modal=null;render();return}
 return before(e)};
root.VerdictNav={...api,page,go,free};
})(typeof window!=='undefined'?window:globalThis);
