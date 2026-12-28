/* THE VERDICT v12.4 — 삶의 결정: 홈 카드와 결정 창 (엔진은 life.js)
 * 결정은 강제 팝업이 아니다. 홈(재판 목록)에 "삶의 결정" 카드가 생기고, 누르면 결정 창이 열린다.
 * 닫아 두면(잠깐 내려 두기) 남아 있다가 게임일이 지나면 알아서 정해진다.
 */
(()=>{
'use strict';
if(typeof S==='undefined'||!window.VerdictLife)return;
const Life=window.VerdictLife;
const esc=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const day=()=>window.VerdictCalendar?.today?.()??((S.week||0)*7);
const npc=()=>typeof NPC!=='undefined'?NPC:{};

// 달력이 앞으로 나아간 직후와 홈을 그릴 때 한 번씩 살핀다(같은 날 여러 번이어도 안전)
let memo=null;
function sync(force){
 if(!S.name||S.ended)return null;
 const d=day(),key=d+'|'+(S.life&&S.life.pending?S.life.pending.length:0)+'|'+(S.life&&S.life.auto);
 if(!force&&memo===key)return null;     // 같은 날 같은 상태면 홈을 다시 그려도 다시 살피지 않는다
 const out=Life.tick(S,d);
 memo=d+'|'+(S.life.pending.length)+'|'+S.life.auto;
 if(out.changed){try{save()}catch{}}
 if(out.fired.length&&typeof toast==='function')toast('삶의 소식이 도착했어요');
 return out;
}
function patchCalendar(){
 const cal=window.VerdictCalendar;if(!cal||cal.advanceTo.__life)return false;
 const prior=cal.advanceTo.bind(cal);
 cal.advanceTo=function(t){const r=prior(t);try{sync()}catch(e){console.warn('life tick',e)}return r};
 cal.advanceTo.__life=true;return true;
}
if(!patchCalendar()){let n=0;const t=setInterval(()=>{if(patchCalendar()||++n>40)clearInterval(t)},250)}

function card(){
 try{sync()}catch(e){console.warn('life sync',e);return ''}
 const list=Life.pendingOf(S);
 if(!list.length)return S.life&&S.life.auto?`<section class="t4-news life-card" aria-label="삶의 결정"><div class="t4-news-head"><b>삶의 결정</b></div><button type="button" class="t4-nrow life-row" data-action="lifeAutoOff"><span>자동</span><span><strong>알아서 맡기는 중이에요</strong><small>누르면 앞으로는 직접 정해요</small></span><em aria-hidden="true">›</em></button></section>`:'';
 if(list.some(x=>x.card.kind==='milestone'&&!x.shown))setTimeout(maybePopup,0);
 const p=list[0],c=p.card,tag=c.kind==='milestone'?`중대 결정 · ${c.slot}년 차`:'삶의 결정';
 return `<section class="t4-news life-card" aria-label="삶의 결정"><div class="t4-news-head"><b>삶의 결정</b><span>${list.length}건</span></div>`+
  `<button type="button" class="t4-nrow life-row" data-action="lifeOpen"><span>${esc(c.kind==='milestone'?'중대':'결정')}</span><span><strong>${esc(c.title)}</strong><small>${esc(tag)} · 천천히 정해도 돼요</small></span><em aria-hidden="true">›</em></button></section>`;
}
const won=n=>Number(n).toLocaleString('ko-KR');
function choiceHtml(c,ch,i){
 if(Life.isLocked(S,ch)){          // 돈이 모자라면 점선 칸으로 보이기만 한다
  return `<div class="choice life-choice life-locked" aria-disabled="true"><span class="choice-index" aria-hidden="true">–</span><strong>${esc(ch.label)}</strong><small>${esc(ch.hint)}</small><em>여윳돈이 ${esc(won(ch.needs.cash))}만 원쯤 있으면 고를 수 있어요.</em></div>`;
 }
 return `<button class="choice life-choice" data-action="lifeChoose" data-id="${esc(c.id)}" data-c="${esc(ch.id)}"><span class="choice-index">${i+1}</span><strong>${esc(ch.label)}</strong><small>${esc(ch.hint)}</small></button>`;
}
function open(id){
 if(ui.modal)return;                       // 다른 창이 열려 있으면 덮어쓰지 않는다
 const list=Life.pendingOf(S);if(!list.length)return;
 const p=(id&&list.find(x=>x.id===id))||list[0],c=p.card;
 if(c.kind==='milestone'&&Life.markShown(S,p.id)){try{save()}catch{}}   // 어떻게 열었든 중대 결정은 한 번 보여 준 것으로 센다
 const tag=c.kind==='milestone'?`중대 결정 · ${c.slot}년 차`:'삶의 결정';
 const choices=c.choices.map((ch,i)=>choiceHtml(c,ch,i)).join('');
 const body=`<p class="muted small">${esc(tag)}</p><p>${esc(Life.fill(c.text,c.who,npc()))}</p><div class="mt">${choices}</div>`;
 modal(c.title,body,`<div class="life-actions"><button class="btn primary full" data-action="dismiss">잠깐 내려 두기</button><button class="btn outline full" data-action="lifeAuto">이제부터 결정을 자동으로 맡기기</button></div>`);
}
// 중대 결정은 홈을 그린 직후 한 번 창으로 알린다(다른 창이 열려 있으면 기다렸다가, 닫은 뒤 홈을 다시 그릴 때 뜬다)
function maybePopup(){
 if(ui.modal||!S.name||S.ended)return;
 if(ui.tab!=='courtList'&&ui.tab!=='home')return;       // 홈이 아닌 화면으로 옮겨 갔으면 다음에 홈을 그릴 때 띄운다
 const p=Life.pendingOf(S).find(x=>x.card.kind==='milestone'&&!x.shown);if(!p)return;
 open(p.id);
}
// 앱의 clicker 연결 시점과 무관하게 직접 클릭을 받는다(다른 처리는 모르는 data-action을 무시한다)
document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-action^="life"]');if(!el)return;
 const a=el.dataset.action;
 if(a==='lifeOpen'){open();return}
 if(a==='lifeChoose'){
  const res=Life.choose(S,el.dataset.id,el.dataset.c,day());
  ui.modal=null;memo=null;
  if(res){try{save()}catch{}render();toast(window.VerdictNature.plain(res.choice.label)+' · 기록에 남겼어요')}else render();
  return;
 }
 if(a==='lifeAutoOff'){Life.setAuto(S,false,day());memo=null;try{save()}catch{}render();toast('앞으로는 직접 정해요');return}
 if(a==='lifeAuto'){
  Life.setAuto(S,true,day());sync(true);ui.modal=null;render();toast('이제 삶의 결정은 알아서 맡겨요');
 }
});
window.VerdictLifeUI={card,open,sync};
})();
