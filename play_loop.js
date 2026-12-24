/* THE VERDICT v13.2 — the player's loop: a first trial one tap away, and something to show after a verdict.
 *  - firstCard(): until the first verdict, the court list opens with ONE recommended case (cover line + one button). The
 *    button opens the case and its first hearing in the scene-by-scene flow (S.timelineTrial). The six trial menus stay.
 *  - share: a picture of the player's own decision. It says what the case was and what this judge decided — never the
 *    hidden truth, never a score, and never for sexual-offence cases. Nothing is sent anywhere unless the player shares it. */
(()=>{
'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const TP=()=>window.VerdictTrialPlay;
const archOf=c=>c?.contentPack?.archetypeId||'';
const catOf=c=>c?.contentPack?.category||'';
const plain=n=>String(n||'').replace(/\s*\(\d{4}\.\d{1,2}\.\d{1,2}\)\s*$/,'').replace(/ · [^·]+$/,'');
const SENSITIVE=/추행|강간|성폭력|성희롱|촬영|허위영상|성매매|성착취|스토킹/;
const sensitive=c=>catOf(c)==='sexual'||SENSITIVE.test(`${c?.tag||''} ${c?.name||''}`);
const hookOf=c=>{const raw=window.VerdictSheets?.hooks?.[archOf(c)];if(!raw)return '';
 const t=S.cases[c.id]?.trial4;return t&&TP()?.curOf(c)?TP().tell(c,t,raw):window.VerdictCurated.fill(raw,{A:NPC[c.who?.[0]]?.name,B:NPC[c.who?.[1]]?.name})};

/* ---------- 첫 재판 ---------- */
/* the most gripping open case with a cover line (v13.5, planner); a killing before anything else; stable order */
function firstCase(){
 const open=CASES.filter(c=>c.generated&&S.cases[c.id]&&!S.cases[c.id].verdict&&!S.cases[c.id].referred&&(c.week??0)<=S.week);
 const started=open.find(c=>S.cases[c.id].trial4&&(S.cases[c.id].trial4.daysDone||S.cases[c.id].trial4.dates?.[S.cases[c.id].trial4.day]!=null));
 if(started)return started;
 const rank=c=>-10*(window.VerdictHeat?.({category:catOf(c),title:c.name,tag:c.tag})||1)+(hookOf(c)?0:15)-(c.contentPack?.importance||c.importance||3);
 return open.map((c,i)=>({c,r:rank(c)+i/100})).sort((a,b)=>a.r-b.r)[0]?.c||null;
}
const anyVerdict=()=>Object.values(S.cases||{}).some(x=>x?.verdict);
function firstCard(){
 if(!S.name||!S.legalWorld?.firstFour||anyVerdict())return '';
 const c=firstCase();if(!c)return '';
 const t=S.cases[c.id].trial4,wait=!!t&&(t.nextAt||0)>Date.now()&&t.dates?.[t.day]==null,going=!!t&&(t.daysDone>0||t.dates?.[t.day]!=null);
 const hook=hookOf(c);
 return `<section class="pl-first" aria-label="첫 재판"><img src="./art/hero-studio.jpg" alt="" width="640" height="400"><div class="pl-first-body">
  <p class="pl-eyebrow">${going?'나의 첫 재판 · 진행 중':'나의 첫 재판'}</p><h2>${esc(plain(c.name))}</h2>${hook?`<p class="pl-hook">${esc(hook)}</p>`:''}
  <button class="btn primary full" data-action="firstTrial" data-id="${esc(c.id)}">${wait?'사건 기록 다시 보기':going?'이어서 재판하기':'첫 재판 시작하기'}</button>
  <p class="pl-note">${wait?'다음 기일이 열리면 알려 드려요. 그동안 다른 사건을 봐도 좋아요.':'셋 중 하나씩 고르면 돼요. 3분이면 판결까지 가요.'}</p></div></section>`;
}
async function startFirst(el){
 const c=CASES.find(x=>x.id===el.dataset.id);if(!c||el.disabled)return;
 el.disabled=true;el.setAttribute('aria-busy','true');el.textContent='법정을 여는 중…';
 const id=archOf(c),V=window.VerdictCurated;
 try{if(V?.cases?.[id]&&!V.isLoaded(id))await V.load(id)}
 catch(e){console.warn('first trial',e);el.disabled=false;el.removeAttribute('aria-busy');el.textContent='다시 시도하기';toast('사건 기록을 받지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');return}
 S.timelineTrial=true;ui.caseId=c.id;ui.t4tab='case';ui.vsheet=null;save();changeTab('court');
 TP()?.start?.();
}

/* ---------- 판결 카드 ---------- */
const canShare=c=>!!c&&!sensitive(c)&&!!S.cases[c.id]?.trial4?.final;
const shareButton=c=>canShare(c)?`<button class="btn outline full" data-action="verdictCard" data-id="${esc(c.id)}">판결 카드 만들기</button>`:'';
/* what the card says (kept apart from the drawing so a test can read it) */
function cardText(c){
 const f=S.cases[c.id].trial4.final;
 return {title:plain(c.name),hook:hookOf(c)||'',verdict:String(f.label||''),order:String(f.judgment?.order||f.sentence||''),ask:'당신이라면 어떻게 판결했을까요?'};
}
/* break a line of Korean text at spaces, or inside a word that is wider than the line */
function wrap(g,text,width,max){
 const out=[];let line='';
 for(const word of String(text).split(/\s+/).filter(Boolean)){
  const next=line?line+' '+word:word;
  if(g.measureText(next).width<=width){line=next;continue}
  if(line)out.push(line);line='';
  for(const ch of word){if(g.measureText(line+ch).width>width){out.push(line);line=''}line+=ch}
 }
 if(line)out.push(line);
 if(out.length>max){out.length=max;let l=out[max-1];while(l&&g.measureText(l+'…').width>width)l=l.slice(0,-1);out[max-1]=l.trim()+'…'}
 return out;
}
async function drawCard(c){
 const x=cardText(c),W=1080,H=1350,P=96,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 const F=(w,s)=>`${w} ${s}px -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif`;
 const para=(text,y,size,weight,color,lh,max)=>{g.font=F(weight,size);g.fillStyle=color;for(const l of wrap(g,text,W-P*2,max)){g.fillText(l,P,y);y+=lh}return y};
 g.textBaseline='top';g.fillStyle='#f2ede2';g.fillRect(0,0,W,H);
 g.fillStyle='#16181d';g.fillRect(P,P,W-P*2,5);
 g.font=F(800,34);g.fillText('THE VERDICT',P,P+32);
 let y=para(x.title,P+130,76,800,'#16181d',96,3)+20;
 if(x.hook)y=para(x.hook,y,40,500,'#4a4d55',62,4);
 /* the decision sits on a dark block at a fixed place, so every card reads the same way */
 const top=Math.max(y+44,780),bh=330;g.fillStyle='#16181d';g.beginPath();if(g.roundRect)g.roundRect(P-24,top,W-P*2+48,bh,36);else g.rect(P-24,top,W-P*2+48,bh);g.fill();
 g.font=F(700,32);g.fillStyle='#e3b968';g.fillText('나의 판결',P+24,top+44);
 g.font=F(800,64);g.fillStyle='#fff';g.fillText(wrap(g,x.verdict,W-P*2-48,1)[0]||'',P+24,top+96);
 g.font=F(500,36);g.fillStyle='#d5d8df';let oy=top+196;for(const l of wrap(g,x.order,W-P*2-48,2)){g.fillText(l,P+24,oy);oy+=52}
 g.font=F(800,42);g.fillStyle='#b5341f';g.fillText(x.ask,P,H-P-88);
 g.font=F(500,28);g.fillStyle='#6b6e76';g.fillText('가상의 사건과 인물로 만든 법정 게임',P,H-P-28);
 return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('card image')),'image/png'));
}
let card=null;   // {id, blob, url} of the card on screen
const drop=()=>{if(card?.url)URL.revokeObjectURL(card.url);card=null};
async function openCard(id){
 const c=CASES.find(x=>x.id===id);if(!canShare(c))return;
 drop();modal('판결 카드','<div class="pl-card pl-skeleton" role="status" aria-label="카드를 만드는 중"></div>','<button class="btn outline full" data-action="dismiss">닫기</button>');
 const mine=ui.modal;
 try{const blob=await drawCard(c);if(ui.modal!==mine)return;card={id,blob,url:URL.createObjectURL(blob)};
  const x=cardText(c),file=typeof File==='function'&&new File([blob],'verdict.png',{type:'image/png'}),native=!!(file&&navigator.canShare?.({files:[file]}));
  modal('판결 카드',`<img class="pl-card" src="${card.url}" width="1080" height="1350" alt="${esc(`${x.title}. 나의 판결 ${x.verdict}. ${x.order}`)}"><p class="pl-note">숨은 진실은 카드에 들어가지 않아요.</p>`,
   `<div class="t4-stack">${native?'<button class="btn primary full" data-action="verdictCardShare">공유하기</button>':''}<button class="btn ${native?'outline':'primary'} full" data-action="verdictCardSave">이미지 저장</button><button class="btn outline full" data-action="dismiss">닫기</button></div>`);
 }catch(e){console.warn(e);if(ui.modal===mine)modal('판결 카드','<p>카드를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.</p>')}
}
async function shareCard(){
 if(!card)return;const x=cardText(CASES.find(c=>c.id===card.id));
 try{await navigator.share({files:[new File([card.blob],'verdict.png',{type:'image/png'})],text:`${x.title} — ${x.ask} ${location.origin}${location.pathname}`})}
 catch(e){if(e?.name!=='AbortError')toast('공유하지 못했어요. 이미지 저장을 눌러 주세요.')}
}
function saveCard(){if(!card)return;const a=document.createElement('a');a.href=card.url;a.download='verdict.png';document.body.append(a);a.click();a.remove();toast('이미지를 저장했어요.')}

/* ---------- 다음 사건 ---------- */
/* after a verdict: straight on to a case that can be heard right now, or the list when there is none */
function nextButton(c,look='primary'){
 if(window.VerdictSeason&&S.run?.n)return window.VerdictSeason.nextButton();   // v14.2: one way on, everywhere
 const now=Date.now(),n=CASES.find(x=>{const st=S.cases[x.id];if(x.id===c.id||!x.generated||!st||st.verdict||st.referred||(x.week??0)>S.week)return false;const t=st.trial4;return !t||!((t.nextAt||0)>now&&t.dates?.[t.day]==null)});
 return n?`<button class="btn ${look} full" data-action="openCase" data-id="${esc(n.id)}">다음 재판으로 · ${esc(plain(n.name))}</button>`
  :`<button class="btn ${look} full" data-action="tab" data-tab="courtList">새 사건 고르기</button>`;
}
const afterVerdict=c=>`<div class="pl-after">${nextButton(c)}${shareButton(c)}</div>`;

const before=clicker;
clicker=function(e){
 const el=e.target.closest('[data-action]'),a=el?.dataset.action;
 if((a==='openCase'||a==='tab')&&el.closest('#modal-root'))ui.modal=null;   // straight from the verdict to the next trial
 if(a==='firstTrial'){e.preventDefault();startFirst(el);return}
 if(a==='verdictCard'){e.preventDefault();openCard(el.dataset.id);return}
 if(a==='verdictCardShare'){e.preventDefault();shareCard();return}
 if(a==='verdictCardSave'){e.preventDefault();saveCard();return}
 before(e);
};
window.VerdictPlayLoop={firstCard,firstCase,shareButton,canShare,cardText,drawCard,afterVerdict,nextButton,wrap};
})();
