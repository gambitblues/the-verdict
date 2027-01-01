/* THE VERDICT — keeps the bottom app bar inside the visible screen (v7.0.2).
 * Some Android home-screen launches (Chrome shortcut / minimal UI, seen on Galaxy Fold) report a layout viewport taller
 * than what is visible and no safe-area inset for the gesture bar. We measure the hidden part ("gap") and expose it as
 * --vv-gap; CSS lifts the bar, the trial dock and the space under the content by that much.
 * Rules (pure, tested in tests/responsive.mjs):
 *  - keyboard up (an input is focused and the visible height dropped a lot) → gap 0 and class kb-open (bar hides)
 *  - pinch zoom (scale > 1) → gap 0
 *  - a gap larger than 140px is not a browser bar but something else (keyboard without focus info, split screen) → 0 */
(function(root){
 'use strict';
 function gapOf(m){
  if(!m||!m.vvHeight)return {gap:0,kb:false};
  if((m.scale||1)>1.01)return {gap:0,kb:false};
  const hidden=Math.max(0,Math.round(m.innerHeight-(m.vvHeight+(m.vvTop||0))));
  const kb=!!m.editing&&hidden>120;
  if(kb)return {gap:0,kb:true};
  return {gap:hidden>140?0:hidden,kb:false};
 }
 /* a folding phone is held as far away as any phone but reports the width of a small tablet, so letters made for 390 look tiny and the rows are stretched
  * (planner, 2027-01-01: "폴드8에 확대를 해서 봐야할정도로 작거든?"). The whole page is drawn larger, not the letters alone: every box keeps its shape.
  * w, h = the window in the phone's own pixels, short = the shorter side of the screen (a phone on its side stays as it is) */
 /* as large as the home still fits: it needs about 670 upright and 575 on its side */
 const zoomOf=(w,h,short)=>{if(short<450||w<450||w>1100)return 1;const side=w/h>=1.2,most=side?1.2:w<600?1.12:1.3;return Math.max(1,Math.min(most,Math.floor(h/(side?575:670)*100)/100))};
 const api={gapOf,zoomOf};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
 const doc=root.document,html=doc.documentElement,vv=root.visualViewport;
 const meta=doc.querySelector('meta[name="viewport"]'),touch=!!root.matchMedia?.('(pointer:coarse)').matches;let base=1,wide=0;
 /* width times scale is the same however far it is zoomed, so folding and unfolding are seen and a pinch is not */
 function larger(){
  const f=inFrame();if(f){base=+f.dataset.z||1;return}if(!meta||!touch||!vv)return;const w=Math.round(vv.width*vv.scale);if(Math.abs(w-wide)<3)return;wide=w;   // only folding, turning or splitting changes the width; an address bar or a keyboard must not make the page jump
  const z=zoomOf(w,vv.height*vv.scale,Math.min(root.screen.width,root.screen.height));if(z===base)return;base=z;
  meta.content=z===1?'width=device-width,initial-scale=1,viewport-fit=cover':`width=${Math.floor(w/z)},initial-scale=${z},minimum-scale=${z},viewport-fit=cover`;
 }
 /* a browser set to "desktop site" (many folding phones come that way) does not listen to the page: it lays everything out 980 wide and shrinks it, and every letter with it
  * (planner's picture, 2027-01-01). Then the game is put in a frame as wide as the phone really is, and the frame is enlarged to fill the page. This page keeps only the frame */
 const inFrame=()=>{try{return root.frameElement?.dataset.verdict?root.frameElement:null}catch{return null}};
 const phoneWide=()=>{const w=vv.width*vv.scale,near=[w,root.screen.width,root.outerWidth].filter(x=>x>=280);return /Mac|iP/.test(root.navigator.platform||'')?w:Math.min(...near)};   // an iPad gives the width it has upright, whichever way it is held
 const ignored=()=>touch&&vv&&!inFrame()&&root.innerWidth>=900&&root.innerWidth>phoneWide()/base*1.15&&root.screen.width<=1100;
 function frame(){
  root.stop();const f=doc.createElement('iframe');f.dataset.verdict='1';f.title='THE VERDICT';f.allow='clipboard-write; web-share';
  const size=()=>{const w=phoneWide(),k0=root.innerWidth/w,h=root.innerHeight/k0,z=zoomOf(w,h,Math.min(root.screen.width,root.screen.height)),k=k0*z,W=Math.round(root.innerWidth/k);f.dataset.z=z;
   f.style.cssText=`position:fixed;left:0;top:0;border:0;display:block;transform-origin:0 0;width:${W}px;height:${Math.ceil(root.innerHeight/(root.innerWidth/W))}px;transform:scale(${root.innerWidth/W})`};
  size();html.style.cssText='height:100%;overflow:hidden;background:#F3F3F3';doc.body.innerHTML='';doc.body.style.cssText='margin:0;height:100%;overflow:hidden';f.src=root.location.href;doc.body.append(f);
  if(root.location.hash)root.history.replaceState(null,'',root.location.pathname+root.location.search);   // a link from a letter is used once, inside
  /* while something is being written the keyboard covers the page, it does not make it smaller */
  let was=root.innerWidth+'x'+root.innerHeight;const again=()=>{const now=root.innerWidth+'x'+root.innerHeight;if(now!==was){was=now;size()}};root.addEventListener('resize',again);root.addEventListener('orientationchange',()=>setTimeout(()=>{was='';again()},250));
 }
 larger();if(ignored()){frame();return}
 const editing=()=>{const a=doc.activeElement;return !!a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)};
 let last='';
 function fix(){
  const r=gapOf({innerHeight:root.innerHeight,vvHeight:vv?vv.height:root.innerHeight,vvTop:vv?vv.offsetTop:0,scale:vv?vv.scale/base:1,editing:editing()});
  const key=r.gap+'|'+r.kb;if(key!==last){last=key;html.style.setProperty('--vv-gap',r.gap+'px');html.classList.toggle('kb-open',r.kb)}
  const mm=q=>root.matchMedia&&root.matchMedia(q).matches;
  html.classList.toggle('app-mode',mm('(display-mode: standalone)')||mm('(display-mode: minimal-ui)')||mm('(display-mode: fullscreen)')||root.navigator.standalone===true);
 }
 /* the home fits what is really left between the clock and the menu (planner, 2026-12-31: "스크롤이 조금 생긴다 조정해줘"): sizes in CSS cannot know the notch,
  * the goal card or a second row of buttons, so the picture gives up what is missing, and if that is not enough the plates move closer (.tight in edition.css) */
  /* the four doors on the picture need 196; the pins of the town the same, on the smallest phone they may stand closer */
 function home(){const h=doc.querySelector('.t4-landing>.mo-hub');if(!h)return;h.classList.add('sizing');try{fit(h);const p=h.querySelector(':scope>.mo-scene');p?.classList.toggle('low',p.offsetHeight<156);p?.classList.toggle('short',p.offsetHeight<206)}finally{void h.offsetHeight;h.classList.remove('sizing')}}   // nothing may be on its way to another size while it is measured
 /* on the folding phone what is left over goes to the picture, so the doors and the faces on it do not stand on each other */
 const grow=(pic,left)=>{if(base>1&&left>14)pic.style.setProperty('height',Math.min(300,pic.offsetHeight+left-10)+'px','important')};
 function fit(hub){
  const nav=doc.querySelector('.bottom-nav');if(!nav)return;
  const pic=hub.querySelector(':scope>.mo-scene,:scope>.hs-town');if(!pic)return;pic.style.removeProperty('height');hub.classList.remove('tight');
  const n=nav.getBoundingClientRect(),side=n.height>n.width||!n.height;if(side||hub.previousElementSibling?.offsetHeight)return;
  const y=root.scrollY||0,over=()=>Math.ceil(hub.getBoundingClientRect().bottom+y+1-n.top),town=pic.classList.contains('hs-town');let least=town||!hub.matches('.pre')?196:132;
  const give=()=>{const o=over();if(o>0)pic.style.setProperty('height',Math.max(least,pic.offsetHeight-o)+'px','important')};
  if(over()<=0)return grow(pic,-over());give();if(over()>0){hub.classList.add('tight');pic.style.removeProperty('height');give();if(over()>0){least=town?(root.innerWidth>400?156:168):140;pic.style.removeProperty('height');give()}grow(pic,-over())}
 }
 const app=doc.getElementById('app');if(app&&root.MutationObserver)new MutationObserver(home).observe(app,{childList:true});
 doc.addEventListener('load',e=>{if(e.target.matches?.('.mo-hub img'))home()},true);doc.fonts?.ready?.then(home);
 let raf=0;const soon=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;larger();fix();home()})};
 if(vv){vv.addEventListener('resize',soon);vv.addEventListener('scroll',soon)}
 root.addEventListener('resize',soon);root.addEventListener('orientationchange',()=>setTimeout(()=>{larger();fix();home()},250));
 doc.addEventListener('focusin',()=>setTimeout(fix,300));doc.addEventListener('focusout',()=>setTimeout(fix,300));
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)fix()});
 root.VerdictViewport={...api,fix,home};fix();home();
})(typeof window!=='undefined'?window:globalThis);
