/* THE VERDICT v1.11 — the way back (planner, 2027-01-02: "메뉴에 뒤로가기가 없어 잘못들어가거나 했을때 그냥 꺼야만 가능한거 같아").
 *  One place for every window: whoever only looked may go back to where they stood. What was chosen stays chosen.
 *   exact   nothing in the life has changed since the last view → that view again, as it was
 *   leave   the window has a button that closes it → the same as pressing it
 *   later   a piece of work in several steps (a mock trial, the courses of a term, the forms) → the front page, and it goes on from there
 *   wait    a question of the story (planner: "바로 결정안하고 확인할때도 있어서") → the front page, to look around first; it is not lost: nobody gets to the next month past it
 *   none    the clock is running (ten o'clock, the courses) or the life is over → stay
 *  A window pulled to the side goes back too (planner, 2027-01-02: "뭘 하다가 왼쪽 스와이프하면 전단계로 돌아가면 좋지않을까?"); on the pages behind the menu a pull to the left does (nav.js). Only the front page keeps its own two.
 *  The phone's back button, the swipe from the edge and Esc do the same as the ‹ on the window. At the front page a second press closes the game.
 *  Nothing is saved. Run: node tests/back.mjs */
(root=>{
'use strict';
/* buttons at the foot of a window that close it and do nothing else */
const LEAVE=['dismiss','hsGo','hubGo','mkStreet','mapOpen','knOpen','paOpen','lvOpen','cwOpen','ivGo','ivOpen','roomOpen','qkLeave','wkLater','wkBack','dsLife','mkTown','mkArea','mkGo','mkTab','alOpen','shMarket','shHome','bkBoard','ofBuild','dsNext'];
/* a piece of work in several steps: it is kept as it stands, and the big button of the front page goes on with it */
const LATER=/^(mc[A-Z]|tm(Wish|Go|Miss|PlanGo|Next)|tuPay|hs(App|Form|Uni)|preTrip)/;
/* what moves the calendar: a question put off comes before it */
const NEXT=/^(monthNext|hsNext)$/;
const api={LEAVE,LATER,NEXT};if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
const doc=root.document,$=s=>doc.querySelector(s),win=()=>$('#modal-root .modal'),on=()=>typeof S!=='undefined'&&!!S?.name&&typeof ui!=='undefined'&&!$('#verdict-entry');
const sig=()=>{try{return JSON.stringify(S)}catch{return String(Math.random())}};
/* is the life still what it was? Marks of having looked do not count, nor a drawer that is made the first time it is opened (S.x, S.turn.x) */
const LOOKED=/^(feedMark|colleagues|relSeen|packSeen|artSeenAt|newsSeen|msgSeen|salary|npcDB|turn\.(ph\.(sn|at)|pre\.hs\.last|cw\.jm?|d\.seen))$/;
const same=(a,b,p='',n=0)=>{if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;for(const k of Object.keys(a))if(!(k in b)&&!LOOKED.test(p+k))return false;
 for(const k in b){const q=p+k;if(a[k]===b[k]||LOOKED.test(q)||b[k]===undefined)continue;if(a[k]===undefined){if(b[k]&&typeof b[k]==='object'&&(n===0||n===1&&p==='turn.'))continue;return false}if(!same(a[k],b[k],q+'.',n+1))return false}return true};
const alive=(x,now)=>{if(x.dead)return false;if(x.sig===now)return true;try{if(same(JSON.parse(x.sig),JSON.parse(now))){x.sig=now;return true}}catch{}x.dead=true;return false};
/* where one stands: the page and the window, not what is ticked in it */
const key=()=>{const m=win(),c=m&&[...new Set([...m.querySelectorAll('[data-action]')].map(e=>e.dataset.action))].sort().join();return [ui.tab==='home'?'courtList':ui.tab,ui.tab==='tablet'?[ui.tabletTab,ui.phWith,ui.msgWith]:'',ui.tab==='court'?[ui.caseId,ui.vsheet]:'',m?m.querySelector('h2')?.textContent+'|'+c:''].join('¦')};
const snap=()=>({ui:{...ui},y:root.scrollY,my:win()?.scrollTop||0,modal:!!ui.modal});
let stack=[],parked=null,cur=null,before=null,returning=false,due=0;
const front=()=>!ui.modal&&/^(courtList|home)$/.test(ui.tab);
/* after every drawing: did we come to another place? */
function settle(){due=0;if(!on())return;const k=key();
 if(cur!==null&&k!==cur){
  if(returning){while(stack.length&&stack.at(-1).key===k)stack.pop()}
  else if(before&&before.key!==k){const i=stack.findIndex(x=>x.key===k);if(i>=0&&!ui.modal)stack.length=i;else stack.push(before)}
  if(front())stack=[];if(stack.length>30)stack.shift();before=null}
 cur=k;returning=false;mark()}
const soon=()=>{if(!due)due=setTimeout(settle,0)};
const leaveBtn=()=>{const m=win();if(!m)return null;for(const a of LEAVE){const b=[...m.querySelectorAll(`.modal-actions [data-action="${a}"]:not(:disabled)`)].at(-1);if(b)return b}return null};
/* what a press of back would do from here: [kind, entry or button] */
function way(now){if(!on())return ['front'];const k=key();
 if(ui.modal){now??=sig();for(let i=stack.length-1;i>=0;i--)if(stack[i].key!==k){if(alive(stack[i],now))return ['exact',i];break}const b=leaveBtn();if(b)return ['leave',b];return [...win()?.querySelectorAll('[data-action]')||[]].some(e=>LATER.test(e.dataset.action))?['later']:S.ended||!win()?.querySelector('[data-action]')||win().querySelector('[data-action="tmTry"]')?['none']:['wait']}
 for(let i=stack.length-1;i>=0;i--)if(stack[i].key!==k&&!stack[i].modal)return ['page',i];
 return front()?['front']:['court']}
function show(x,withWindow){const was=x.ui;for(const q of Object.keys(ui))if(!(q in was))delete ui[q];Object.assign(ui,was);if(!withWindow)ui.modal=null;returning=true;render();
 root.scrollTo({top:x.y,behavior:'instant'});const m=win();if(m)m.scrollTop=x.my}
function back(){clearTimeout(due);if(due)settle();const [w,x]=way();
 if(w==='exact'){const e=stack[x];stack.length=x;show(e,true)}
 else if(w==='page'){const e=stack[x];stack.length=x;show(e,false)}
 else if(w==='leave'){returning=true;x.click()}
 else if(w==='wait'){const e={...snap(),key:key()},t=win().querySelector('h2')?.textContent||'';returning=true;ui.modal=null;changeTab('courtList');parked=e;toast(`둘러보고 오세요. ‘${t}’ 창은 다음으로 넘어갈 때 다시 나와요.`)}
 else if(w==='later'){returning=true;ui.modal=null;changeTab('courtList')}
 else if(w==='court'){returning=true;changeTab('courtList')}
 else if(w==='none')toast('지금은 여기서 나갈 수 없어요.');
 soon();return w}
/* the ‹ on a window: where there is a place to go back to, or a quiet button further down that closes it */
function mark(){const m=win(),h=m?.querySelector('h2');if(!h)return;m.querySelector('.vb-back')?.remove();const [w,x]=way(),yes=w==='exact'||w==='wait'&&m.querySelectorAll('[data-action]').length>1||/leave|later/.test(w)&&(w==='leave'&&!x.matches('.primary')||m.querySelectorAll('[data-action]').length>1);m.classList.toggle('has-back',yes);if(!yes)return;
 const b=doc.createElement('button');b.type='button';b.className='vb-back';b.innerHTML='<i aria-hidden="true">‹</i>뒤로';h.before(b)}
addEventListener('click',e=>{const t=e.target.closest?.('.vb-back')||null;if(t){e.preventDefault();e.stopImmediatePropagation();back();try{if('ontouchstart' in root&&!localStorage.getItem('court_swipe_back')){localStorage.setItem('court_swipe_back','1');setTimeout(()=>toast('창을 옆으로 밀어도 뒤로 가요'),400)}}catch{}return}
 const act=e.target.closest?.('[data-action]')?.dataset.action||'';
 if(parked&&on()){if(ui.modal&&key()===parked.key)parked=null;   // it was opened again from the page, and now it is being answered
  else if(!ui.modal&&NEXT.test(act)){e.preventDefault();e.stopImmediatePropagation();const x=parked;parked=null;show(x,true);soon();return}}
 if(on()&&!returning&&e.target.closest?.('button,[data-action],a,summary')){before={...snap(),key:key(),sig:sig()};soon()}
 if(e.isTrusted)guard()},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&on()&&!/^(INPUT|TEXTAREA)$/.test(doc.activeElement?.tagName||'')&&way()[0]!=='front'){e.preventDefault();back()}});
/* the phone's back button walks through the history of the page: three steps are kept ready under the game, laid down by the finger that plays */
let depth=root.history.state?.verdict||0,skip=0;
function guard(){while(depth<3){depth++;try{root.history.pushState({verdict:depth},'')}catch{return}}}
addEventListener('popstate',e=>{const d=e.state?.verdict||0;depth=d;if(skip){skip--;return}if(!on())return;
 if(way()[0]==='front'){toast('한 번 더 누르면 게임이 닫혀요. 지금까지 한 것은 저장돼 있어요.');if(d>0){skip++;root.history.go(-d)}return}
 back()});
/* a window under the finger: it follows a little, far enough and it goes, otherwise it falls back. What is itself dragged sideways (a chart, a slider, a row that scrolls) is left alone */
const calm=()=>root.VerdictPolish?.still?.()??root.matchMedia('(prefers-reduced-motion: reduce)').matches;
const held=el=>{for(let n=el;n&&n!==doc.body;n=n.parentElement){if(n.matches?.('input,textarea,select,canvas,.plot,.vc-canvas,.t4-pager,[contenteditable]'))return true;if(n.scrollWidth>n.clientWidth+8&&/auto|scroll/.test(getComputedStyle(n).overflowX))return true}return false};
let g=null;const put=(m,x)=>{if(!calm())x?m.style.setProperty('transform',`translateX(${x.toFixed(1)}px)`,'important'):m.style.removeProperty('transform')};
const fall=()=>{const m=g?.m,x=g?.x||0;g=null;if(!m)return;put(m,0);if(x&&!calm())m.animate([{transform:`translateX(${x}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.34,1.2,.64,1)'})};
addEventListener('touchstart',e=>{fall();const inCourt=on()&&!ui.modal&&ui.tab==='court'&&!$('.t4-sheet-veil'),m=win()||(inCourt?$('.main'):null),t=e.touches[0];if(!m||!on()||e.touches.length!==1||!m.contains(e.target)||t.clientX<22||t.clientX>root.innerWidth-22||held(e.target))return;g={m,left:inCourt,sx:t.clientX,sy:t.clientY,at:performance.now(),x:0}},{passive:true});
addEventListener('touchmove',e=>{if(!g)return;if(e.touches.length>1)return fall();const t=e.touches[0],dx=t.clientX-g.sx,dy=t.clientY-g.sy;if(!g.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){g=null;return}if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.7)return;g.on=1;g.w=way()[0]}
 if(g.left&&dx>0)return fall();g.dx=dx;const far=g.w==='none'?26:150;g.x=Math.sign(dx)*far*(1-Math.exp(-Math.max(0,Math.abs(dx)-14)/far));put(g.m,g.x)},{passive:true});
addEventListener('touchcancel',fall,{passive:true});
addEventListener('touchend',()=>{const a=g;if(!a?.on)return g=null;const quick=performance.now()-a.at<700&&Math.abs(a.dx)>=64,far=Math.abs(a.dx)>root.innerWidth*.34;if(!(quick||far)||!a.m.isConnected)return fall();if(a.w==='none'){fall();back();return}
 g=null;const go=()=>{put(a.m,0);back()};if(calm()||!a.m.animate)return go();a.m.animate([{transform:`translateX(${a.x}px)`,opacity:1},{transform:`translateX(${a.x+Math.sign(a.dx)*90}px)`,opacity:0}],{duration:120,easing:'ease-in',fill:'forwards'}).finished.then(go,go)},{passive:true});
const prior=render;render=function(){const r=prior.apply(this,arguments);soon();return r};
root.VerdictBack={...api,back,way:()=>way()[0],levels:()=>stack.length};
})(typeof window!=='undefined'?window:globalThis);
