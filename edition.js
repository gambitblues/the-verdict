/* Read-only inspection. A market value is a multiplier, not a quoted share price. */
(()=>{
'use strict';
const date=y=>{
 const m=Math.floor(y*12+1e-6);
 return Math.floor(m/12)+'.'+String(m%12+1).padStart(2,'0');
};
function plot(values,start,end,unit,period=0){
 if(values.length<2||!values.every(Number.isFinite))return '<p class="small">아직 시세를 표시할 수 없어요.</p>';
 const last=values.length-1, span=end-start;
 const first=period?Math.max(0,last-Math.max(1,Math.round(period*last/span))):0;
 const samples=values.slice(first),lo=Math.min(...samples),hi=Math.max(...samples);
 const points=samples.map((v,i)=>{
  const y=start+span*(first+i)/last;
  const label=unit==='usd'?Math.round(v*1110).toLocaleString('ko-KR')+'원':
   unit==='home'?window.VerdictMarket.won(v):v.toLocaleString('ko-KR',{maximumFractionDigits:3})+'배';
  return {x:100*i/(samples.length-1),y:hi===lo?50:92-84*(v-lo)/(hi-lo),label:date(unit==='usd'?Math.max(2011,y):y)+' · '+label};
 });
 const path=points.map(p=>p.x+','+p.y).join(' '),p=points.at(-1);
 const title={usd:'달러 환율',index:'기준가 대비',home:'집값'}[unit];
 const periods=[1,3,5].filter(n=>n<span-.05);
 return `<div class="trend" data-series='${JSON.stringify({values,start,end,unit})}'>
 ${periods.length&&unit!=='home'?`<div class="ranges"><span>${title}</span>${[...periods,0].map(n=>`<button type="button" data-years="${n}" aria-pressed="${n===period}">${n?n+'년':'전체'}</button>`).join('')}</div>`:''}
 <output>${p.label}</output>
 <div class="plot" role="slider" tabindex="0" aria-label="${title} 시세" aria-valuemin="0" aria-valuemax="${points.length-1}" aria-valuenow="${points.length-1}" aria-valuetext="${p.label}" data-points='${JSON.stringify(points)}' style="--x:100%;--y:${p.y}%">
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <polygon points="0,100 ${path} 100,100" fill="currentColor" opacity=".09"/>
 <polyline points="${path}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><i></i></div>
 <div class="axis"><span>${points[0].label.split(' ')[0]}</span><span>${date(end)}</span></div></div>`;
}
window.VerdictPlot=plot;
function select(el,i){
 const points=JSON.parse(el.dataset.points);
 i=Math.max(0,Math.min(points.length-1,i));
 const p=points[i];
 el.style.setProperty('--x',p.x+'%');
 el.style.setProperty('--y',p.y+'%');
 el.setAttribute('aria-valuenow',i);
 el.setAttribute('aria-valuetext',p.label);
 el.previousElementSibling.textContent=p.label;
}
function inspect(e){
 const el=e.target.closest('.plot');
 if(!el||e.type==='pointermove'&&e.pointerType!=='mouse'&&!el.hasPointerCapture(e.pointerId))return;
 if(e.type==='pointerdown')el.setPointerCapture(e.pointerId);
 const r=el.getBoundingClientRect();
 select(el,Math.round((e.clientX-r.left)/r.width*Number(el.getAttribute('aria-valuemax'))));
}
document.addEventListener('pointerdown',inspect);
document.addEventListener('pointermove',inspect);
document.addEventListener('keydown',e=>{
 if(!e.target.matches('.plot'))return;
 const i=Number(e.target.getAttribute('aria-valuenow'));
 const next={ArrowRight:i+1,ArrowUp:i+1,ArrowLeft:i-1,ArrowDown:i-1,Home:0,End:Infinity}[e.key];
 if(next!==undefined){e.preventDefault();select(e.target,next)}
});
document.addEventListener('click',e=>{
 const button=e.target.closest('.ranges button');
 if(!button)return;
 const trend=button.closest('.trend'),years=Number(button.dataset.years);
 const {values,start,end,unit}=JSON.parse(trend.dataset.series);
 const parent=trend.parentElement;
 trend.outerHTML=plot(values,start,end,unit,years);
 parent.querySelector('.ranges [aria-pressed=true]').focus({preventScroll:true});
});
})();

/* Keep the picture under the finger as the game rebuilds its modal. */
(()=>{
 const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&!window.VerdictPolish?.still();
 document.addEventListener('click',e=>{
  const source=e.target.closest('[data-action=bkWay], [data-action=mkBuy]');
  if(!source||source.disabled||!motion())return;
  const art=source.closest('.mk-row,.bk-board button')?.querySelector('.vc-product,.bk-pic');
  if(!art)return;
  const from=art.getBoundingClientRect();
  requestAnimationFrame(()=>{
   const next=document.querySelector('.bk-view .bk-pic,.mk-show .vc-product');
   if(!next||!next.animate)return;
   const to=next.getBoundingClientRect();
   if(!to.width||!to.height)return;
   next.animate([
    {transformOrigin:'0 0',transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.width/to.width},${from.height/to.height})`,opacity:.5},
    {transformOrigin:'0 0',transform:'none',opacity:1}
   ],{duration:340,easing:'cubic-bezier(.18,.85,.24,1)'});
  });
 },true);
 document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.ranges button,.mk-tabs button,.nv-card,.mo-go button,.bk-set button,.vc-district button');
  if(!b||b.disabled||!motion()||!e.isPrimary||e.button!==0||!b.animate)return;
  const rect=b.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
  const ripple=document.createElement('span');
  ripple.className='tap-wave';
  ripple.setAttribute('aria-hidden','true');
  Object.assign(ripple.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',borderRadius:getComputedStyle(b).borderRadius});
  document.body.append(ripple);
  const circle=r=>`circle(${r}px at ${x}px ${y}px)`;
  const anim=ripple.animate([{clipPath:circle(0),opacity:.24},{clipPath:circle(Math.hypot(rect.width,rect.height)),opacity:0}],{duration:310,easing:'ease-out'});
  anim.oncancel=anim.onfinish=()=>ripple.remove();
 },{passive:true});
 document.addEventListener('error',e=>{
  const img=e.target;
  if(!img.matches?.('.bk-pic,.mk-view,.gr-pic,.sh-item,.of-scene,.item-art'))return;
  const note=document.createElement('span');
  note.className='art-missing';
  note.textContent='그림을 불러오지 못했어요';
  img.replaceWith(note);
 },true);
})();
