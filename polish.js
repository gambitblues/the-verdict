/* v16.1 how the screens answer a hand (planner, 2026-12-27: a long list of UX/UI patterns, "적절하게"). Presentation only: reads what is on the screen, changes no save.
 *  origin    a window opens from the thing that was touched, and the next page of the same talk slides on from the last
 *  roll      a number that changed while one was away counts up or down to its new value, with ▲▼ beside it (change blindness)
 *  why       a button that cannot be pressed says why instead of keeping quiet (data-why first)
 *  undo      a small bar at the foot with 되돌리기; the thing is already done (optimistic), and undone if asked in time
 *  net       one line when the connection goes, one when it comes back
 *  reader    a window has a name and takes the focus, gives it back to what opened it, and what lies under it cannot be reached; the menu says where one is
 * All of it is still when the phone asks for less motion or 효과 is off; the words and the undo stay. */
(()=>{'use strict';
const still=window.matchMedia?.('(prefers-reduced-motion: reduce)'),fx=()=>{try{return !still?.matches&&localStorage.getItem('verdict_fx')!=='off'}catch{return !still?.matches}};
const $=q=>document.querySelector(q);
/* ---- where the finger was */
let at=null;addEventListener('pointerdown',e=>{at={x:e.clientX,y:e.clientY,t:performance.now()}},{capture:true,passive:true});
let title='';
function opened(){const m=$('#modal-root .modal'),h=m?.querySelector('h2')?.textContent||'';if(!m){title='';return}if(h===title)return;const first=!title;title=h;if(!fx()||!m.animate)return;
 if(first&&at&&performance.now()-at.t<700){const r=m.getBoundingClientRect();m.style.transformOrigin=`${Math.max(0,Math.min(r.width,at.x-r.left)).toFixed(0)}px ${Math.max(0,Math.min(r.height,at.y-r.top)).toFixed(0)}px`;m.animate([{transform:'scale(.9)',opacity:0},{opacity:1,offset:.45},{transform:'scale(1)',opacity:1}],{duration:260,easing:'cubic-bezier(.34,1.2,.64,1)'})}
 else if(!first)m.animate([{transform:'translateX(14px)',opacity:.35},{transform:'none',opacity:1}],{duration:160,easing:'cubic-bezier(.16,1,.3,1)'})}
/* ---- numbers that moved. The hub names them by place: seven stats, then the purse */
let was=null,rolling=0;const num=s=>{const m=String(s).replace(/,/g,'').match(/-?\d+(\.\d+)?/);return m?+m[0]:null};
function numbers(){const hub=$('.mo-hub:not(.high)');if(!hub||$('#modal-root .modal')||typeof S==='undefined')return;const key=S.name+'|'+!!S.turn?.pre,cells=[...hub.querySelectorAll('.mo-stats>div>b')],now=cells.map(c=>num(c.textContent));
 if(was&&was.key===key&&was.now.length===now.length){let any=0;cells.forEach((c,i)=>{const d=now[i]-was.now[i];if(!d)return;any=1;const bad=(i===cells.length-1)===(d>0),t=document.createElement('em');t.className='po-d '+(bad?'dn':'up');t.textContent=(d>0?'▲':'▼')+Math.abs(d);t.setAttribute('aria-hidden','true');c.parentElement.append(t);setTimeout(()=>t.remove(),2600);if(fx())roll(c,was.now[i],now[i])});if(any)rolling++}
 const purse=hub.querySelector('[data-action="bookMoney"]'),cash=Math.round(S.cash||0);if(purse&&was&&was.key===key&&Math.abs(cash-was.cash)>=1){const d=cash-was.cash,t=document.createElement('em');t.className='po-d '+(d<0?'dn':'up');t.textContent=(d>0?'+':'−')+(Math.abs(d)>=9950?(Math.abs(d)/1e4).toFixed(1)+'억':Math.abs(d).toLocaleString()+'만');t.setAttribute('aria-hidden','true');purse.append(t);setTimeout(()=>t.remove(),2600)}
 /* a new month: the page of the calendar turns */
 if(was&&was.key===key&&was.m!==S.turn?.m&&fx()){hub.classList.add('j-page');setTimeout(()=>hub.classList.remove('j-page'),500)}
 was={key,now,cash,m:S.turn?.m}}
function roll(el,a,b){const t0=performance.now(),f=t=>{if(!el.isConnected)return;const p=Math.min(1,(t-t0)/520),k=1-Math.pow(1-p,3);el.textContent=Math.round(a+(b-a)*k);if(p<1)requestAnimationFrame(f);else el.textContent=b};el.textContent=a;requestAnimationFrame(f)}
/* ---- a shut door says why */
const WHY=[[/지원할 수 있어요|부터$|쯤이면|했어요|갔어요|들었어요|다 들|반년에 한 번|떨어졌|필요해요|조용해요/,x=>x],[/만 원|억/,()=>'가진 돈으로는 아직 모자라요.']];
function why(b){if(b.dataset.why)return b.dataset.why;const line=[...b.querySelectorAll('small,b,em')].map(x=>x.innerText.split('\n')[0].trim()).find(x=>WHY.some(([re])=>re.test(x)));if(b.title)return b.title;if(line)for(const [re,f] of WHY)if(re.test(line))return f(line);if(S.turn&&b.closest('.mo-hub'))return S.turn.ap<1?'이번 달에 쓸 수 있는 날을 다 썼어요.':'남은 날이 부족하거나 능력치가 낮아서 지금은 고를 수 없어요.';return '지금은 고를 수 없어요.'}
addEventListener('pointerup',e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('button:disabled');if(!b||!at||Math.hypot(at.x-e.clientX,at.y-e.clientY)>12||b.closest('.hs-left'))return;toast(why(b))},{passive:true});
/* ---- done already, and undone if asked */
let bar=null,timer=0;
function undo(text,back){bar?.remove();clearTimeout(timer);bar=document.createElement('div');bar.className='po-undo';bar.setAttribute('role','status');const s=document.createElement('span'),b=document.createElement('button');s.textContent=text;b.type='button';b.textContent='되돌리기';bar.append(s,b);document.body.append(bar);const end=()=>{clearTimeout(timer);bar?.remove();bar=null};b.addEventListener('click',e=>{e.stopPropagation();end();back()});timer=setTimeout(end,5000);return end}
/* ---- the line to the world */
addEventListener('offline',()=>typeof toast==='function'&&toast('인터넷이 끊겼어요. 게임은 이 기기에 계속 저장돼요.'));addEventListener('online',()=>typeof toast==='function'&&toast('인터넷이 다시 연결됐어요.'));
/* ---- for somebody who listens, or uses keys. The page is drawn anew each time, so the button in hand is found again by its name */
const nameOf=e=>{const b=e?.closest?.('[data-action]');return b?'[data-action="'+b.dataset.action+'"]'+['k','i','d','id','tab','slot','opt'].filter(k=>b.dataset[k]!==undefined).map(k=>`[data-${k}="${CSS.escape(b.dataset[k])}"]`).join(''):''};
let held='',opener='',shown='',say=null;
addEventListener('click',e=>{held=nameOf(e.target)},true);
function reader(){const app=$('#app'),m=$('#modal-root .modal'),h=m?.querySelector('h2'),name=h?.textContent||'',find=(box,q)=>{try{return q?box?.querySelector(q+':not(:disabled)'):null}catch{return null}};
 if(app)app.inert=!!m;
 if(m){if(h){h.id='modal-title';h.tabIndex=-1;m.setAttribute('aria-labelledby','modal-title')}if(!shown)opener=held;if(!m.contains(document.activeElement))((name===shown&&find(m,held))||h)?.focus({preventScroll:true});shown=name||' '}
 else if(shown){shown='';find(app,opener)?.focus({preventScroll:true});opener=''}
 document.querySelectorAll('.bottom-nav button,.nav-stack button').forEach(b=>{b.classList.contains('active')?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');const n=b.querySelector('.nav-dot')?.textContent;if(n)b.setAttribute('aria-label',`${b.dataset.label??=b.getAttribute('aria-label')||b.textContent.replace(n,'').trim()}, 새 소식 ${n}건`)})}
addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const b=e.target;if(b?.matches?.('[role=button][data-action]:not(button)')){e.preventDefault();b.click()}});
/* one line read aloud: what a choice did to a list further down */
function tell(text){if(!say){say=document.createElement('div');say.className='sr-only';say.setAttribute('aria-live','polite');document.body.append(say)}say.textContent=text}
/* ---- after every drawing */
const before=render;let due=0;render=function(){const r=before.apply(this,arguments);reader();if(!due){due=1;requestAnimationFrame(()=>{due=0;opened();numbers()})}return r};
window.VerdictPolish={undo,why,tell,still:()=>!fx(),rolled:()=>rolling};
})();
