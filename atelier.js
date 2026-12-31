/* THE VERDICT · readable financial history, using only dates reached in this life */
(function(root){
'use strict';
const pct = n => (n > 0 ? '+' : '') + n.toLocaleString('ko-KR',{maximumFractionDigits:2})+'%';
const num = n => n.toLocaleString('ko-KR',{maximumFractionDigits:2});
/* money is said in whole 만 원, never a fraction of one */
const man = n => (n=>n>=10000?Math.floor(n/10000).toLocaleString('ko-KR')+'억'+(n%10000?' '+(n%10000).toLocaleString('ko-KR')+'만':'')+' 원':n.toLocaleString('ko-KR')+'만 원')(Math.round(n));
const clamp = (n,a,b)=>Math.min(b,Math.max(a,n));
const date = y => Math.floor(y)+'.'+String(1+Math.min(11,Math.floor((y%1)*12+.000001))).padStart(2,'0');
function series(start,end,read) {
 if(!Number.isFinite(start+end)||end<=start)return [];
 const n=Math.min(120,Math.max(1,Math.round((end-start)*12)));
 return Array.from({length:n+1},(_,i)=>{
  const t=i===n?end:Math.min(end,start+(end-start)*i/n);
  return [t,read(t)]
 });
}
function model(rows,range=0) {
 if(!Array.isArray(rows)||rows.length<2||!rows.every(([y,v],i)=>Number.isFinite(y)&&Number.isFinite(v)&&v>0&&(!i||y>rows[i-1][0])))return null;
 const n=rows.length-1,span=range?Math.min(n,range):n;
 const prior=n>=2*span?rows.slice(n-2*span,n-span+1):null;
 const cur=rows.slice(n-span),index=a=>a.map(([t,v])=>[t,100*v/a[0][1]]);
 const main=index(cur),prev=prior&&index(prior);
 return {main,prev,span,delta:main[span][1]-100}
}
function pathOf(data,min,max){
 return data.map(([,v],i)=>(i?'L':'M')+(i/(data.length-1)*600).toFixed(2)+' '+(158-146*(v-min)/(max-min||1)).toFixed(2)).join(' ')
}
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function quote(rows) {
 if(!model(rows))return '<p class="vc-empty">아직 비교할 수 있는 시세가 부족해요.</p>';
 return `<section class="vc-stock" data-history="${esc(JSON.stringify(rows))}" aria-label="종목 가치 추이">
 <div class="vc-head"><div><small>가치 지수 · 시작 100</small><strong data-vc="number"></strong></div>
 <div class="vc-right"><small data-vc="period"></small><strong data-vc="delta"></strong></div></div>
 <div class="vc-seg" role="group" aria-label="조회 기간">${[[6,'6개월'],[12,'1년'],[36,'3년'],[60,'5년'],[0,'전체']].filter(([n])=>n<rows.length-1).map(([n,t])=>`<button type="button" data-span="${n}" aria-pressed="${!n}">${t}</button>`).join('')}</div>
 <div class="vc-canvas" tabindex="0" role="slider" aria-label="시점 탐색" aria-valuemin="0" aria-valuemax="${rows.length-1}" aria-valuenow="${rows.length-1}">
 <svg viewBox="0 0 600 170" preserveAspectRatio="none" aria-hidden="true"><path class="vc-wash"/><path class="vc-prior"/><path class="vc-main"/></svg>
 <span class="vc-guide"><i></i></span><span class="vc-label"></span></div>
 <div class="vc-x"><span></span><span></span></div>
 <div class="vc-tools"><button type="button" data-vc="prior" aria-pressed="false">직전 기간 비교</button><button type="button" data-vc="zoom">구간 확대</button><button type="button" data-vc="reset" hidden>원래대로</button></div>
 <small data-vc="explain"></small>
 <details><summary>처음에 투자했다면</summary><div class="vc-sim"><label>가정 금액<input type="range" min="10" max="1000" step="10" value="100"></label>
 <button type="button" data-step="-1" aria-label="가정 금액 10만 원 줄이기">−</button>
 <b>100만 원</b><button type="button" data-step="1" aria-label="가정 금액 10만 원 늘리기">+</button></div><output></output><small>고른 기간에 넣어 뒀다면 이렇게 됐어요. 수수료는 계산하지 않았어요.</small></details>
 </section>`
}
function plot(box){
 if(box.dataset.ready)return;
 box.dataset.ready='true';
 const source=JSON.parse(box.dataset.history),q=s=>box.querySelector(s),field=k=>q('[data-vc="'+k+'"]'),canvas=q('.vc-canvas'),guide=q('.vc-guide'),label=q('.vc-label'),compare=field('prior'),zoom=field('zoom'),reset=field('reset'),money=q('input');
 let rows=source,v,idx=0,min,max,range=0,prior=false,select=false,anchor=null;
 function sim(){
  const amount=man(+money.value);
  q('.vc-sim b').textContent=amount;
  money.setAttribute('aria-valuetext',amount);
  q('[data-step="-1"]').disabled=+money.value<=+money.min;
  q('[data-step="1"]').disabled=+money.value>=+money.max;
  q('output').textContent='마지막 날 '+man(+money.value*(100+v.delta)/100);
 }
 function at(i) {
  idx=clamp(Math.round(i),0,v.span);
  const [time,value]=v.main[idx],x=idx/v.span*100,y=(158-146*(value-min)/(max-min||1))/1.7;
  guide.style.setProperty('--cx',x+'%');guide.style.setProperty('--cy',y+'%');
  label.textContent=date(time)+'　'+num(value);
  label.style.left=x+'%';label.style.top=y<36?'72%':'4%';
  label.style.transform='translateX(-'+x+'%)';
  field('number').textContent=num(value);field('delta').textContent=pct(value-100);
  field('delta').className=value>=100?'vc-up':'vc-down';
  field('period').textContent=date(v.main[0][0])+' – '+date(time);
  let previous=prior&&v.prev?' · 이전 '+date(v.prev[idx][0])+'　'+num(v.prev[idx][1]):'';
  canvas.setAttribute('aria-valuenow',idx);canvas.setAttribute('aria-valuetext',date(time)+' 지수 '+num(value)+previous);
  field('explain').textContent=select?(anchor==null?'시작할 지점을 골라 주세요.':'끝 지점을 고르거나 손을 떼세요.'):(previous?'점선'+previous:'차트를 짚거나 ← → 키로 움직여 보세요.');
 }
 function draw(){
  v=model(rows,range);
  if(!v)return;
  if(!v.prev)prior=false;
  compare.disabled=!v.prev;
  compare.setAttribute('aria-pressed',String(prior));
  compare.title=v.prev?'앞선 같은 기간과 비교':source.length>13?'더 짧은 기간을 선택하면 비교할 수 있어요.':'아직 비교할 만큼 시세가 쌓이지 않았어요.';
  const vals=[...v.main,...(prior?v.prev:[])].map(a=>a[1]);
  min=Math.min(...vals);max=Math.max(...vals);if(min===max){min-=1;max+=1}
  const path=pathOf(v.main,min,max);
  q('.vc-main').setAttribute('d',path);q('.vc-wash').setAttribute('d',path+' L600 170 H0 Z');
  q('.vc-prior').setAttribute('d',prior?pathOf(v.prev,min,max):'');
  q('.vc-x span').textContent=date(v.main[0][0]);q('.vc-x span:last-child').textContent=date(v.main.at(-1)[0]);
  box.querySelectorAll('[data-span]').forEach(b=>b.setAttribute('aria-pressed',String(rows===source&&+b.dataset.span===range)));
  canvas.setAttribute('aria-valuemax',v.span);reset.hidden=rows===source;select=false;anchor=null;zoom.setAttribute('aria-pressed','false');zoom.disabled=v.span<2;
  at(v.span);sim()
 }
 function apply(){
  if(anchor===null||anchor===idx)return;
  let a=Math.min(anchor,idx),b=Math.max(anchor,idx);
  if(b-a===v.span){select=false;anchor=null;zoom.setAttribute('aria-pressed','false');at(idx);return}
  rows=rows.slice(rows.length-v.span-1+a,rows.length-v.span+b);
  range=0;draw()
 }
 const seek=e=>{let r=canvas.getBoundingClientRect();at((e.clientX-r.left)/Math.max(1,r.width)*v.span)};
 canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);seek(e);if(select&&anchor===null){anchor=idx;at(idx)}
 });
 canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||canvas.hasPointerCapture(e.pointerId))seek(e)});
 canvas.addEventListener('pointerup',e=>{seek(e);if(select)apply()});
 canvas.addEventListener('pointercancel',()=>{anchor=null;at(idx)});
 canvas.onkeydown=e=>{
  let dest={ArrowLeft:idx-1,ArrowRight:idx+1,Home:0,End:v.span,ArrowDown:idx-1,ArrowUp:idx+1}[e.key];
  if(dest!=null){e.preventDefault();at(dest)}
  if(select&&e.key==='Enter'){e.preventDefault();if(anchor===null)anchor=idx;else apply();at(idx)}
 };
 box.querySelectorAll('[data-span]').forEach(b=>b.onclick=()=>{range=+b.dataset.span;rows=source;draw()});
 compare.onclick=()=>{prior=!prior;draw()};
 zoom.onclick=()=>{select=!select;anchor=null;zoom.setAttribute('aria-pressed',String(select));at(idx)};
 reset.onclick=()=>{rows=source;range=0;draw()};
 box.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{
  money.stepUp(+button.dataset.step);sim()
 });
 money.oninput=sim;draw()
}


// Presentation only. No save slots, money, bookings or orders live in this module.
function product(id,title,style='mk-pic'){

 return `<img class="vc-product ${style}" src="./art/catalog/${esc(id)}.webp" alt="${esc(title)}" loading="lazy" decoding="async" draggable="false" width="312" height="312">`
}
function district(student,map) {
 const stores=[['shop',student?'선물 가게':'백화점',student?'마음을 담을 선물':'가방 · 시계'],
 ['gear','전자상가','학업과 일에 쓸 도구'],['lotto','복권방','이번 주의 행운']];
 if(!student)stores.splice(1,0,['car','자동차 거리','차값 · 유지비'],['days','버킷리스트','나만의 소원'],['bar','술 가게','와인과 위스키'],['flea','벼룩시장','수집과 거래'],['give','나눔','기부와 후원']);
 const icons={shop:student?'florist':'boutique',car:'dealer',days:'luggage',bar:'w30',gear:'laptop'};
 return `<div class="vc-district">${stores.map(([key,title,sub],i)=>`<button type="button" data-action="mkGo" data-k="${key}" style="--order:${i}">
 <img src="./art/catalog/${icons[key]||key}.webp" data-fallback="./art/street/${key}.webp" alt="" decoding="async"><span><b>${title}</b><small>${sub}</small></span><i aria-hidden="true">↗</i></button>`).join('')}</div>
 <details class="vc-map"><summary>거리 지도로 보기</summary>${map}</details>`
}
function allocation(parts,won){
 const colors=['#545556','#6874a7','#9c5041','#328095','#875991','#876650'];
 const assets=parts.map(([label,value],i)=>[label,value,colors[i%colors.length]]).filter(a=>a[1]>0);
 const total=assets.reduce((s,a)=>s+a[1],0);
 if(!total)return '';
 let x=0;
 const ring=assets.map(([,v,c])=>{const a=x;x+=v/total*100;return c+' '+a+'% '+x+'%'}).join(',');
 return `<details class="vc-allocation" open><summary>보유 자산 비중</summary>
 <div><div class="vc-ring" style="background:conic-gradient(${ring})" aria-hidden="true"><b>${assets.length}종</b></div>
 <div>${assets.map(([k,v,c])=>`<p><i style="background:${c}"></i>${esc(k)}<b>${esc(won(v))}</b><span>${num(v/total*100)}%</span></p>`).join('')}</div></div>
 <small>집은 대출을 뺀 값이에요.</small></details>`
}
function calendar(days,names){
 const runs=[];
 for(const [i,k] of days.entries()){
  const current=runs.at(-1);
  if(current&&current.key===k)current.end=i+1;
  else runs.push({key:k,start:i+1,end:i+1})
 }
 return `<details class="vc-month"><summary>이달의 기록 · ${days.length}/30일</summary>
 <div class="vc-dates">${Array.from({length:30},(_,i)=>`<b class="${days[i]?'past':i===days.length?'now':''}" title="${esc(days[i]?names[days[i]]||'다른 일':'남은 날')}">${i+1}</b>`).join('')}</div>
 ${runs.map(({start,end,key})=>`<p><b>${start}${start===end?'':'–'+end}일</b>${esc(names[key]||'다른 일')}</p>`).join('')||'<p>첫 활동을 고르면 여기에 기록돼요.</p>'}</details>`
}
function filters(trip=false){
 return `<div class="vc-filter">
 <input type="search" aria-label="${trip?'여행지와 명소':'상품명'} 검색" placeholder="${trip?'여행지 · 명소':'상품명'} 검색">
 <select aria-label="정렬"><option value="default">기본 순서</option><option value="asc">낮은 가격순</option><option value="desc">높은 가격순</option></select>
 <div class="vc-results"><div><label><input type="checkbox"> ${trip?'출발 가능':'현금 구매 가능'}</label><small role="status"></small></div>
 <div class="vc-layout" role="group" aria-label="보기 방식">
 <button type="button" data-view="grid" aria-pressed="true"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/></svg>격자</button>
 <button type="button" data-view="list" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M1 2h14v2H1zM1 7h14v2H1zM1 12h14v2H1z"/></svg>목록</button></div></div>
 ${trip?'':'<div class="vc-basket"><b>비교함</b><i class="vc-capacity" role="meter" aria-label="비교 상품 수" aria-valuemin="0" aria-valuemax="3" aria-valuenow="0"><b>0/3</b></i><span>상품을 끌어 놓거나 비교를 누르세요.</span><div></div></div>'}
 <p hidden>조건에 맞는 항목이 없어요. <button type="button">필터 지우기</button></p></div>`
}
function bindFilter(el) {
 if(el.dataset.ready)return;
 el.dataset.ready='1';
 const list=el.nextElementSibling,rows=Array.from(list.children).filter(r=>r.hasAttribute('data-cost'));
 const search=el.querySelector('input'),order=el.querySelector('select'),avail=el.querySelector('[type=checkbox]'),empty=el.querySelector('p');
 const basket=el.querySelector('.vc-basket'),items=new Set();
 rows.forEach((r,i)=>r.style.setProperty("--order",Math.min(6,i)));
 const preference=basket?'verdict_shop_view':'verdict_trip_view';
 const modes=el.querySelectorAll('[data-view]');
 let layout='grid';
 try{if(localStorage.getItem(preference)==='list')layout='list'}catch{}
 function showLayout(){
  list.classList.toggle('vc-list',layout==='list');
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===layout)));
 }
 modes.forEach(b=>b.onclick=()=>{
  layout=b.dataset.view;showLayout();filter();
  try{localStorage.setItem(preference,layout)}catch{}
 });
 showLayout();
 const compact=s=>s.toLocaleLowerCase().replace(/\s+/g,'');
 function filter(){
  const key=compact(search.value);
  let count=0;
  for(const r of rows){
   r.hidden=(avail.checked&&(r.disabled||r.dataset.cash==='no'))||!compact(r.dataset.title||r.textContent).includes(key);
   if(!r.hidden)count++
  }
  el.querySelector('small').textContent=count+'/'+rows.length+'개';
  empty.hidden=!!count||!rows.length;
  if(!basket){
   rows.forEach(r=>r.classList.remove('vc-feature'));
   if(layout==='grid')list.querySelector('button:not([hidden])')?.classList.add('vc-feature')
  }
 }
 search.oninput=avail.onchange=filter;
 order.onchange=()=>{
  const dir=order.value==='asc'?1:order.value==='desc'?-1:0;
  rows.slice().sort((a,b)=>dir*(a.dataset.cost-b.dataset.cost)).forEach(r=>list.append(r));filter()
 };
 empty.querySelector('button').onclick=()=>{search.value='';order.value='default';avail.checked=false;order.onchange();search.focus()};
 filter();
 if(!basket)return;
 let dragging;
 function toggle(r,undo=false){
  if(items.has(r))items.delete(r);
  else if(items.size<3)items.add(r);
  else return snack('비교함에는 3개까지 담을 수 있어요.');
  rows.forEach(x=>x.querySelector('[data-compare]').setAttribute('aria-pressed',String(items.has(x))));
  const sum=[...items].reduce((v,x)=>v+Number(x.dataset.cost),0);
  basket.querySelector('span').textContent=items.size?'합계 '+man(sum)+' · 결제 전':'상품을 끌어 놓거나 비교를 누르세요.';
  const ring=basket.querySelector('.vc-capacity');
  ring.firstChild.textContent=items.size+'/3';
  ring.setAttribute('aria-valuenow',items.size);
  ring.style.setProperty('--filled',items.size*120+'deg');
  const chips=basket.querySelector('div');chips.replaceChildren();
  for(const it of items){
   const b=document.createElement('button');b.type='button';b.textContent=it.dataset.title+' · '+man(+it.dataset.cost)+' ×';
   b.setAttribute('aria-label',it.dataset.title+' 비교에서 빼기');b.onclick=()=>toggle(it);chips.append(b)
  }
  if(!undo)snack(items.has(r)?'비교함에 담았어요.':'비교함에서 뺐어요.',()=>{toggle(r,true);r.querySelector('[data-compare]').focus()})
 }
 rows.forEach(r=>{
  r.querySelector('[data-compare]').onclick=()=>toggle(r);
  r.ondragstart=e=>{dragging=r;e.dataTransfer.setData('text/plain',r.dataset.title);e.dataTransfer.effectAllowed='copy'};
  r.ondragend=()=>{dragging=null;basket.classList.remove('over')}
 });
 basket.ondragover=e=>{if(dragging){e.preventDefault();basket.classList.add('over')}};
 basket.ondragleave=()=>basket.classList.remove('over');
 basket.ondrop=e=>{e.preventDefault();basket.classList.remove('over');if(dragging&&!items.has(dragging))toggle(dragging)}
}
function amountValue(raw,max){
 const s=raw.trim();
 if(!s)return {value:0,error:''};
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s))return {value:0,error:'만 원 단위로 정수만 입력해 주세요.'};
 const value=Number(s.replaceAll(',',''));
 if(value<1)return {value:0,error:'1만 원부터 입력해 주세요.'};
 if(value>max||!Number.isSafeInteger(value))return {value:0,error:'최대 '+man(Math.floor(max))+'까지 가능해요.'};
 return {value,error:''}
}
const api={series,model,quote,amountValue,district,product,calendar,filters,allocation};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
root.VerdictStudio=api;
let timer;
function snack(text,undo){
 const bar=document.getElementById('vc-snack');
 bar.replaceChildren(text);
 if(undo){
  const b=document.createElement('button');b.type='button';b.textContent='실행 취소';
  b.onclick=()=>{bar.hidden=true;undo()};bar.append(b)
 }
 bar.hidden=false;clearTimeout(timer);timer=setTimeout(()=>bar.hidden=true,5000)
}
function mount(){
 document.body.insertAdjacentHTML('beforeend','<div id="vc-offline" role="status" hidden>오프라인 · 연결 상태를 확인해 주세요.</div><div id="vc-snack" role="status" hidden></div>');
 const update=()=>document.getElementById('vc-offline').hidden=navigator.onLine;
 root.addEventListener('online',update);root.addEventListener('offline',update);update();
 document.addEventListener('pointerdown',e=>{
  const button=e.target.closest?.('.vc-stock button,.vc-goods button,.vc-district button,.vc-journeys button');
  if(!button||button.disabled||root.VerdictPolish?.still()||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const bounds=button.getBoundingClientRect();
  button.style.setProperty('--origin-x',(e.clientX-bounds.left)+'px');
  button.style.setProperty('--origin-y',(e.clientY-bounds.top)+'px');
 },{passive:true});
 document.addEventListener('error',e=>{
  const x=e.target;
  if(!x.matches?.('.vc-product,.vc-trip,.vc-district img,.vc-icon'))return;
  if(x.dataset.fallback){const url=x.dataset.fallback;delete x.dataset.fallback;x.src=url;return}
  const p=document.createElement('span');p.className='vc-failed';p.textContent=x.alt||'그림을 불러오지 못했어요.';x.replaceWith(p)
 },true);
 document.addEventListener('load',e=>{if(e.target.matches?.('.vc-trip,.vc-product,.vc-district img'))e.target.classList.add('vc-loaded')},true);
 for(const id of ['modal-root','app']){
  const host=document.getElementById(id);if(!host)continue;
  function refresh(){
   try{document.documentElement.classList.toggle('vc-still',root.VerdictPolish?.still()??localStorage.getItem('verdict_fx')==='off')}catch{}
   if(id==='modal-root')document.getElementById('vc-snack').hidden=true;
   host.querySelectorAll('.vc-stock').forEach(plot);
   host.querySelectorAll('.vc-filter').forEach(bindFilter);
   host.querySelectorAll('.vc-trip,.vc-product,.vc-district img').forEach(x=>{if(x.complete)x.classList.add('vc-loaded')})
  }
  new MutationObserver(refresh).observe(host,{childList:true});refresh()
 }
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',mount,{once:true}):mount();
})(globalThis);
