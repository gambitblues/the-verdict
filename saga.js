/* THE VERDICT v19 — one long story to a life, and another one the next time (planner, 2026-12-31: "중요한 부분이다 기승전결이 좋아야하고 몰입감있고 중독성있게").
 * Six of them: the reservoir (story.js) and five more (saga_*.js, fetched when chosen). Each begins before the career, opens · grows · turns over · ends, and is told to a judge, a prosecutor and a lawyer in their own rooms.
 *  v     three things counted and never shown: truth (how near) · bond (how close) · dark (what I stepped over). fl: what later scenes remember
 *  so    what is known so far, in one sentence, told again when the next scene comes months later
 *  hook  one line left on the desk until the next scene, so that a month never ends with nothing open
 *  act   four chapters. When one turns, a title page tells what I did in the last
 *  end   where forty years of small choices arrive; the ends seen stay on this device (court_sagas) and a new life begins with a story not yet told
 * Pure rules first (tests/saga.test.cjs). Saved in S.turn.sg {id,v,fl,act,hook,end}. */
(root=>{
'use strict';
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const IDS=['ice','friend','smile','card','seven','swap'],NEW=IDS.slice(1),blank=id=>({id,v:{truth:0,bond:0,dark:0},fl:{},act:0});
/* what a condition says of this life: "flag:x" · "truth>=6" · "else" */
const holds=(c,g)=>{if(!c||c==='else')return true;if(c.startsWith('flag:'))return !!g.fl[c.slice(5)];if(c.startsWith('!flag:'))return !g.fl[c.slice(6)];const m=/^(truth|bond|dark)(>=|<=)(-?\d+)$/.exec(c);return !!m&&(m[2]==='>='?g.v[m[1]]>=+m[3]:g.v[m[1]]<=+m[3])};
const roomOf=job=>job==='judge'?'judge':job==='pros'?'pros':['law','solo','pub','corp'].includes(job)?'law':null;
/* the scene as it stands today: in whose room, and after what */
/* v20 a road of its own (alt with over:1) says the whole scene anew, rooms and all: what I really said then is what the story goes on from */
const face=(b,job,g)=>{const r=roomOf(job),L=(b.alt||[]).filter(x=>holds(x.if,g)),v=L.find(x=>x.over);if(v){const o=r&&v.by?.[r]||{};return {t:o.t||v.t||b.t,a:o.a||v.a||b.a,hook:v.hook||b.hook,so:v.so||b.so,title:v.title||b.title,who:v.who||b.who}}
 const o=r&&b.by?.[r]||{},alt=!o.t&&L[0];return {t:alt?alt.t||b.t:o.t||b.t,a:alt?.a||o.a||b.a,hook:alt?.hook||b.hook,so:alt?.so||b.so,title:alt?.title||b.title,who:b.who}};
const fits=(b,g)=>!b.if||!g||holds(b.if,g);
const when=(at,end=480)=>at<=33?at:33+(at-33)*Math.min(1,(end-33)/447);
const actAt=at=>at<=33?1:at<=140?2:at<=240?3:4;
const next=(D,done,m,end,g)=>D.B.find(b=>b.act>0&&!done.includes(b.id)&&fits(b,g)&&m>=when(b.at,end))||null;
const early=(D,done,n,g)=>D.B.find(b=>b.act===0&&b.pre<=n&&!done.includes(b.id)&&fits(b,g))||null;
const take=(g,c)=>{const v=c[3]||{};for(const k of ['truth','bond','dark'])g.v[k]+=v[k]||0;if(c[4])for(const f of [].concat(c[4]))if(f)g.fl[f]=1;return g};
const ending=(D,g)=>{const e=D.E.find(e=>holds(e.if,g))||D.E.at(-1),v=(e.alt||[]).find(x=>holds(x.if,g));return v?{...e,...v}:e};
/* a story this device has not told yet; when all are told, the one told longest ago */
const choose=(seen,seed)=>{const L=IDS.filter(x=>!seen.includes(x));return L.length?L[Math.floor(hash('saga',seed)*L.length)]:seen[0]};
const api={IDS,NEW,blank,holds,roomOf,face,when,actAt,next,early,take,ending,fits,choose,hash};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const T=()=>S.turn,Mo=()=>root.VerdictMonth,ST=()=>root.VerdictStory,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`;
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a)),btn=(a,l)=>`<button class="btn primary full" data-action="${a}">${l}</button>`;
const KEY='court_sagas',mem=()=>{try{const m=JSON.parse(localStorage.getItem(KEY)||'null');if(m)return m;/* played here before there were six: the reservoir is known */const old=localStorage.getItem('court_arcs')||Object.keys(localStorage).some(k=>k.startsWith('court_hall'));return {ids:old?['ice']:[],ends:{}}}catch{return {ids:[],ends:{}}}},keep=m=>{try{localStorage.setItem(KEY,JSON.stringify(m))}catch{}};
const DATA=()=>root.VerdictSagaData||{};
let wait={};const load=id=>id==='ice'||id==='none'||DATA()[id]?Promise.resolve():wait[id]??=new Promise((ok,no)=>{const s=document.createElement('script');s.src=`./saga_${id}.js`;s.onload=()=>ok();s.onerror=()=>no(Error('saga'));document.head.append(s)}).catch(()=>{delete wait[id]});
/* a life that begins in the last year of school is given a story; a career from before v19 keeps the one it has */
function state(){const t=T();if(!t)return null;/* v1.4 a life of its own: nothing is chosen here, and nothing is chosen by looking (open_life.js) */if(t.ov>=2)return t.sg?.id==='none'?t.sg:t.sg=blank('none');/* the save is made before the school year is: what was given then is not yet a choice */if(!t.sg||!t.sg.ok&&t.sgn&&t.pre?.hs&&!t.tale?.length){const fresh=!!t.pre?.hs&&!!t.sgn&&!t.tale?.length,id=fresh?choose(mem().ids,t.pre.seed||Math.random()):'ice';t.sg=blank(id);if(fresh)t.sg.ok=1}if(t.sg.id!=='ice'&&!DATA()[t.sg.id])load(t.sg.id).then(()=>{if(DATA()[t.sg.id]&&!ui.modal)render()});return t.sg}
const other=()=>{const g=state();return !!g&&g.id!=='ice'},D=()=>DATA()[state()?.id]||null,job=()=>T().pre?null:root.VerdictWorkPlay?.job()||'judge',done=()=>T().tale||[],key=b=>'sg:'+b.id,ids=()=>done().filter(x=>x.startsWith('sg:')).map(x=>x.slice(3));
const wrap=b=>b&&{id:key(b),title:face(b,job(),state()).title,saga:b};
/* due now: in the working years by the month; at school by the term, one in each of three */
const due=()=>{const d=D(),t=T();if(!d){const g=state();return g?.id==='ice'&&g.end&&!g.read&&!t.pre?{id:'sg:end',title:'마지막 장면',saga:'end'}:null}if(state().end)return state().read?null:{id:'sg:end',title:'마지막 장면',saga:'end'};if(t.pre){if(t.pre.hs)return null;/* a year lost to the second try is not a year of college */const n=(t.pre.t||0)-(root.VerdictPrologue?.sh(t.f)||0);return wrap(early(d,ids(),n>=9?3:n>=6?2.6:n>=5?2.3:n>=4?2:n>=1?1:-1,state()))}/* what was missed at school is over */return wrap(next(d,ids(),t.m-(t.m0||0),t.f._end||480-(t.m0||0),state()))};
const first=()=>{const d=D(),h=T().pre?.hs;return h&&d&&(h.i>=1||h.done)&&early(d,ids(),0,state())?wrap(early(d,ids(),0,state())):null};
const yr=()=>T().pre?null:2012+Math.floor((T().m+2)/12);
const faceOf=(d,b)=>{const c=d.cast[b.who[2]],g=c?.[3]==='f'?'f':'m',gap=+c?.[2]||0,p=T().pre,age=(p?.hs?18+(p.hs.re||0):p?root.VerdictPrologue.ageAt(p.t):root.VerdictMonth?.years?.()||26)+gap;if(!c)return null;const s=age<13?'c':age<37?1:age<54?2:3,pool=d.F?.[b.who[2]];if(pool)return pool[s==='c'?0:s]||pool[1];return s==='c'?`c-${g}${Math.floor(hash(d.id,b.who[2])*3)}`:`${g}${s}-${Math.floor(hash(d.id,b.who[2])*17)}`};
/* ---- the page between two chapters */
const ACT=['','첫째 장','둘째 장','셋째 장','마지막 장'];
function chapter(act,then,go='sgOpen'){const t=T(),g=state(),d=D(),name=d?.title||'얼음 아래',ask=d?.ask||'그날 저수지에서 무슨 일이 있었나',from=g.from||0,L=(t.book||[]).filter(b=>b[2]>=from&&b[2]>=0&&(d?b[0].startsWith('sg:'):!b[0].startsWith('d:'))).slice(-3);g.act=act;g.from=t.m;save();ui.sgThen=then;
 modal(name,`${J('season')}<div class="sg-act"><small>${ACT[act]}</small><b>${esc(name)}</b><span>${yr()||''}년, ${esc(root.VerdictDestiny?.post?.()||'')}</span></div>${L.length?`<h4>지난 장에서 나는</h4><ol class="sg-was">${L.map(b=>`<li>${esc(b[3])}</li>`).join('')}</ol>`:''}<p class="sg-ask">${esc(ask)}</p>`,btn(go,'펼친다 ▶'))}
function open(){const s=T().pre?.hs?first():due();if(!s)return Mo().hub();if(s.saga==='end')return end();const b=s.saga,g=state(),d=D();if(b.act>1&&b.act>g.act&&ui.sgThen!==b.id)return chapter(b.act,b.id);if(b.act>g.act)g.act=b.act;const x=face(b,job(),g),f=faceOf(d,{...b,who:x.who});
 modal(x.title,`${J('witness')}<p class="qk-tag mo-tale">${esc(d.title)}</p>${f?`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${f}.webp" alt=""></span><div><b>${esc(x.who[0])}</b><small>${esc(x.who[1])}</small></div></div>`:''}${g.so?`<p class="sg-so"><small>지금까지</small>${esc(g.so)}</p>`:''}<p class="fi-lead">${esc(x.t)}</p><div class="qk-opts">${x.a.map((c,i)=>`<button class="qk-opt" style="--i:${i}" data-action="sgPick" data-i="${i}"><span><span>${esc(c[0])}</span></span></button>`).join('')}</div>`,'<span hidden></span>')}
/* a story counts as told once its first page is turned */
const tell=id=>{const m=mem();if(m.ids.at(-1)!==id){m.ids=[...m.ids.filter(x=>x!==id),id];keep(m)}};
function pick(i){const t=T(),s=t.pre?.hs?first():due(),b=s?.saga,g=state();if(!b)return;const fc=face(b,job(),g),c=fc.a[i];if(!c)return;if(b==='end')return end();t.tale.push(s.id);tell(g.id);(t.book??=[]).push([s.id,i,t.pre?-1-(t.pre.t||0):t.m,root.VerdictNature?.plain(c[0])??c[0]]);take(g,c);g.hook=c[6]||fc.hook;g.so=c[5]||fc.so;root.VerdictLog?.add('pick',`sg:${g.id}:${b.id}`,[].concat(c[4]||i)[0]);ui.sgThen=null;const x=Mo().change(t.st,c[2]||{});let last=false;if(b===D().B.at(-1)){const e=ending(D(),g);g.end=e.end;delete g.hook;last=true;root.VerdictCircle?.note(`${D().title}, ${e.name}`)}save();
 modal(fc.title,`${J('echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(c[1])}</blockquote>${Object.keys(x||{}).length?`<p class="mo-fx">${Mo().FXhtml(x)}</p>`:''}${last?'':`<p class="sg-hook">${esc(g.hook)}</p>`}`,last?btn('sgEnd','마지막 장면 ▶'):btn('hubGo','돌아가기 ▶'))}
/* the reservoir keeps its ends in story.js */
const iceEnd=g=>{const f=T().f,E=ST().END,e=E.find(x=>x.end===g.end);return e&&{...e,text:ST().val(e.text,f)}};
function finish(e){const g=state();if(g?.id!=='ice'||!e||g.end)return false;g.end=e.end;delete g.hook;root.VerdictCircle?.note(`얼음 아래, ${e.name}`);save();return true}
function end(){const g=state(),ice=g.id==='ice',d=ice?{title:'얼음 아래',E:ST().END}:D(),e0=d?.E.find(x=>x.end===g.end),e=ice?iceEnd(g):e0&&{...e0,...((e0.alt||[]).find(x=>holds(x.if,g))||{})};if(!e)return Mo().hub();if(!g.read){g.read=1;const k=mem();(k.ends[g.id]??=[]).includes(e.end)||k.ends[g.id].push(e.end);keep(k);save()}const m=mem().ends[g.id]||[];modal(d.title,`${J('season')}<div class="sg-act"><small>끝</small><b>${esc(e.name)}</b></div><blockquote class="t4-excerpt t4-reveal-a">${esc(e.text)}</blockquote><p class="small">이 이야기의 끝 ${d.E.length}가지 가운데 ${m.length}가지를 봤어요.</p>`,btn('hubGo','돌아가기 ▶'))}
/* ---- what is still open tonight: one line at home */
function hook(){const t=T(),g=t&&state();if(!t||S.ended)return null;if(g.id==='none'){const k=root.VerdictOpen?.hook();if(k)return k}if(g.id==='ice'){const s=[...done()].reverse().find(id=>ST().HOOK?.[id]);if(done().includes('last'))delete g.hook;else if(s)g.hook=ST().HOOK[s]}
 const L=[];if(g.hook&&!due())L.push([D()?.title||'얼음 아래',g.hook]);const h=t.hs;if(h?.back?.length)L.push(['돌아올 일',`${root.VerdictSeats.title(['c','hsback',h.back[0][1]]).replace(/, 그 뒤$/,'')}, 아직 끝나지 않았다`]);if(t.ar?.cur){const a=root.VerdictArcs?.nameNow?.();if(a)L.push(['남은 일',a])}
 return L.length?L[t.m%L.length]:null}
const later=()=>{const g=T()?.sg;if(g?.id==='ice'){const e=g.end&&iceEnd(g);return e?{name:'서은결',img:'j-f0',text:e.later}:null}return later1()},later1=()=>{const g=T()?.sg,d=g&&D(),e0=d?.E.find(x=>x.end===g.end),e=e0&&{...e0,...((e0.alt||[]).find(x=>holds(x.if,g))||{})};if(!d||g.id==='ice')return null;const k=Object.keys(d.cast)[0],c=d.cast[k];return {name:c[0],img:faceOf(d,{who:[c[0],'',k]}),text:e?e.later:g.so||d.ask}};
/* the pages are not here yet: ask again, and after three tries let the year go on with the story everybody has */
let tries=0;const wanting=()=>{const g=state(),t=T();if(g?.id==='none'||!other()||D()||!t.pre)return false;if(++tries>3&&!ids().length){t.sg=blank('ice');return false}load(g.id);if(typeof toast==='function')toast('이야기를 가져오고 있어요. 잠시 뒤에 다시 눌러 주세요.');return tries<=6};
const titleOf=id=>D()?.B.find(b=>'sg:'+b.id===id)?.title||null;
const shelf=()=>{const m=mem();return {told:m.ids.length,all:IDS.length,ends:Object.values(m.ends).reduce((a,l)=>a+l.length,0)}};
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action;if(!/^sg(Open|Pick|End)$/.test(a||'')||el.disabled||!T())return before(e);e.preventDefault();({sgOpen:open,sgPick:()=>pick(+el.dataset.i),sgEnd:end})[a]()};
root.VerdictSaga={...api,tell,wanting,finish,load,state,other,due,first,open,hook,later,titleOf,shelf,chapter,ACT,data:D};
})(typeof window!=='undefined'?window:globalThis);
