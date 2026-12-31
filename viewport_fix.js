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
 const api={gapOf};
 if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
 const doc=root.document,html=doc.documentElement,vv=root.visualViewport;
 const editing=()=>{const a=doc.activeElement;return !!a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)};
 let last='';
 function fix(){
  const r=gapOf({innerHeight:root.innerHeight,vvHeight:vv?vv.height:root.innerHeight,vvTop:vv?vv.offsetTop:0,scale:vv?vv.scale:1,editing:editing()});
  const key=r.gap+'|'+r.kb;if(key!==last){last=key;html.style.setProperty('--vv-gap',r.gap+'px');html.classList.toggle('kb-open',r.kb)}
  const mm=q=>root.matchMedia&&root.matchMedia(q).matches;
  html.classList.toggle('app-mode',mm('(display-mode: standalone)')||mm('(display-mode: minimal-ui)')||mm('(display-mode: fullscreen)')||root.navigator.standalone===true);
 }
 /* the home fits what is really left between the clock and the menu (planner, 2026-12-31: "스크롤이 조금 생긴다 조정해줘"): sizes in CSS cannot know the notch,
  * the goal card or a second row of buttons, so the picture gives up what is missing, and if that is not enough the plates move closer (.tight in edition.css) */
  /* the four doors on the picture need 196; the pins of the town the same, on the smallest phone they may stand closer */
 function home(){const h=doc.querySelector('.t4-landing>.mo-hub');if(!h)return;h.classList.add('sizing');try{fit(h);const p=h.querySelector(':scope>.mo-scene');p?.classList.toggle('low',p.offsetHeight<156);p?.classList.toggle('short',p.offsetHeight<206)}finally{void h.offsetHeight;h.classList.remove('sizing')}}   // nothing may be on its way to another size while it is measured
 function fit(hub){
  const nav=doc.querySelector('.bottom-nav');if(!nav)return;
  const pic=hub.querySelector(':scope>.mo-scene,:scope>.hs-town');if(!pic)return;pic.style.removeProperty('height');hub.classList.remove('tight');
  const n=nav.getBoundingClientRect(),side=n.height>n.width||!n.height;if(side||hub.previousElementSibling?.offsetHeight)return;
  const y=root.scrollY||0,over=()=>Math.ceil(hub.getBoundingClientRect().bottom+y+1-n.top),town=pic.classList.contains('hs-town');let least=town||!hub.matches('.pre')?196:132;
  const give=()=>{const o=over();if(o>0)pic.style.setProperty('height',Math.max(least,pic.offsetHeight-o)+'px','important')};
  if(over()<=0)return;give();if(over()>0){hub.classList.add('tight');pic.style.removeProperty('height');give();if(over()>0){least=town?168:140;pic.style.removeProperty('height');give()}}
 }
 const app=doc.getElementById('app');if(app&&root.MutationObserver)new MutationObserver(home).observe(app,{childList:true});
 doc.addEventListener('load',e=>{if(e.target.matches?.('.mo-hub img'))home()},true);doc.fonts?.ready?.then(home);
 let raf=0;const soon=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;fix();home()})};
 if(vv){vv.addEventListener('resize',soon);vv.addEventListener('scroll',soon)}
 root.addEventListener('resize',soon);root.addEventListener('orientationchange',()=>setTimeout(()=>{fix();home()},250));
 doc.addEventListener('focusin',()=>setTimeout(fix,300));doc.addEventListener('focusout',()=>setTimeout(fix,300));
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)fix()});
 root.VerdictViewport={...api,fix,home};fix();home();
})(typeof window!=='undefined'?window:globalThis);
