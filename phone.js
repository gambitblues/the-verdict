/* THE VERDICT v16.12 — the tablet as a phone (planner, 2026-12-31: "기사에 이제 각종 정보들이 올라와야겠지 리먼쇼크 코로나 등등 주요뉴스를 태블릿에서 봐야지 문자도 그렇고
 * 연락하기 누르면 문자로 연결되야하고 그건 톡 말풍선 주고받는거처럼 디자인 … 사진첩도 태블릿에 넣고").
 *  뉴스    what happens in the world that month: the real thing up to 2026 (phone_data.js FACT, wager.js PAST); after it the economy of this game (econ.js), the matches of
 *          this game (wager.js NEXT) and small things nobody knows yet (SOC). The papers about my own trials stay on a page of their own (world_feed.js).
 *  톡      one talk for each person, with everything said kept in it. Somebody writes first every other month or so; I may write first. 얼굴 보자 leads to the meeting there already was.
 *  사진첩  album.js, and the days of my youth
 * Saved in S.turn.ph = {at the month worked up to, l:{id:[[month, who 1 me 0 them 2 a day, text]…]}, w:{id: which line waits for an answer}, n:{id: unread}, u: lines used, a:{id: month I last asked}, k: month of the last warmth, wm:{id: the same for each}, sn: month the news was last read}.
 * The hidden truth of a case, chances and effects are never written here. */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,D=NODE?require('./phone_data.js'):root.VerdictPhoneData,W=NODE?require('./wager.js'):root.VerdictWager,hash=(NODE?require('./people_facts.js'):root.VerdictFacts).hash;
/* months are counted 12 × year + (0–11) */
const ym=(y,m)=>y*12+m-1,yearOf=n=>Math.floor(n/12),monOf=n=>n%12+1,label=n=>`${yearOf(n)}년 ${monOf(n)}월`;
const MON={ks:11,cl:6,oly:8,wc:7,kwc:6,pres:3,nobel:10},FIRST=ym(2027,1),EVERY=6;
/* the news of the world in month n. o: {seed, bet seed, seen: bets already asked, now, econ(year) → [title, body] or null} */
function newsAt(n,o){const y=yearOf(n),m=monOf(n),L=[];
 for(const f of D.FACT)if(f[0]===y&&f[1]===m)L.push({n,cat:f[2],t:f[3],b:f[4],say:f[6]});
 for(const p of W.PAST)if(p[1]===y&&p[2]===m&&(o.seen?.includes(p[0])||o.now-n>7))L.push({n,cat:p[3],t:p[4],b:p[8]});
 if(n>=FIRST){
  for(const x of W.NEXT)if(MON[x[0]]===m&&y>=x[1]&&(x[2]?(y-x[1])%x[2]===0:y===x[1])&&(o.seen?.includes(x[2]?x[0]+y:x[0])||o.now-n>7))L.push({n,cat:x[4]&&typeof x[4]==='string'&&x[4].length<6?x[4]:'스포츠',t:x[3],b:W.later(o.bet??o.seed,x[0],y).seen});
  if((n-FIRST)%3===1){const e=o.econ?.(y+(m-1)/12);if(e)L.push({n,cat:'경제',t:e[0],b:e[1]})}
  const s=socAt(n,o.seed);if(s)L.push({n,cat:s[1],t:s[2],b:s[3]})}
 return L}
/* one small story every half year, each of them once in a life */
const SOCS={};
function socAt(n,seed){if((n-FIRST)%EVERY)return null;let L=SOCS[seed];if(!L){L=SOCS[seed]=[];const left=D.SOC.map((x,i)=>[hash(seed,'soc',i),x]);for(let k=0;k<70;k++){const y=yearOf(FIRST+k*EVERY),c=left.filter(([,x])=>x[0]<=y).sort((a,b)=>a[1][0]-b[1][0]||a[0]-b[0])[0];if(c)left.splice(left.indexOf(c),1);L.push(c?.[1]||null)}}return L[(n-FIRST)/EVERY]||null}
/* what may come from this kind of person now. c: {who, when 'h'|'u'|'w', mon, age, used} */
const lineFor=(c,seed,n)=>{const ok=i=>{const t=D.TALK[i],a=t[5];return t[0]===c.who&&(t[1]==='a'||t[1]===c.when)&&(!t[2]||t[2].includes(c.mon))&&(!a||c.age>=a[0]&&c.age<=a[1])},all=D.TALK.map((_,i)=>i).filter(ok),fresh=all.filter(i=>!c.used.includes(i));
 return fresh.sort((a,b)=>hash(seed,'ln',n,a)-(D.TALK[a][2]?.25:0)-hash(seed,'ln',n,b)+(D.TALK[b][2]?.25:0))[0]??null};
const api={ym,yearOf,monOf,label,newsAt,socAt,lineFor,FIRST,D,hash};
if(NODE){module.exports=api;return}
/* ================= screen ================= */
const T=()=>S.turn,pre=()=>!!T()?.pre,high=()=>!!T()?.pre?.hs,Mk=()=>root.VerdictMarket,Mt=()=>root.VerdictMates,Pa=()=>root.VerdictParents,Ci=()=>root.VerdictCircle,PR=()=>root.VerdictPrologue,CA=()=>root.VerdictCampus;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HSM=[3,5,6,7,9,10,11];
/* the month it is, wherever in life */
const now=()=>{const t=T();if(!t)return ym(2012,3);if(t.pre?.hs)return ym(2004+(t.pre.hs.re||0),HSM[t.pre.hs.i]||3);if(t.pre){const m=root.VerdictMonth.today().match(/(\d+)년 (\d+)월/);return ym(+m[1],+m[2])}return ym(2012,3)+t.m};
const P=()=>{const t=T(),p=t.ph??={at:now()-1,l:{},w:{},n:{},u:[],a:{}};return p};
const seed=()=>P().seed??=T().pre?.seed??T().d?.seed??Math.floor(Math.random()*1e9);
const age=()=>yearOf(now())-1986,CAMP=['jaeha','haneul'];
const loveId=()=>pre()?T().f?.lover||null:T().l?.id||null,loveFace=id=>PR().LOVE[id]?PR().lface(id):Mt()?.MATE[id]?Mt().faceId(id):Ci()?.PEOPLE[id]?.[2]||'m1-7',loveName=()=>root.VerdictLove?.name?.()||'';
/* everybody whose number I have: [id, name, face, kind, what they are to me] */
function people(){const t=T(),L=[],put=(...x)=>{if(!L.some(y=>y[0]===x[0]))L.push(x)};if(!t)return L;const lo=loveId();
 if(lo&&loveName())put(lo,loveName(),loveFace(lo),'l','연인');
 const F=Pa()?.faces?.()||[],mom=F.find(f=>/^f/.test(f[0]))?.[0]||'f2-7',dad=F.find(f=>/^m/.test(f[0]))?.[0]||'m2-11';if(Pa()?.momHere())put('mom','엄마',mom,'m','부모님');if(Pa()?.dadHere())put('dad','아빠',dad,'d','부모님');
 const M=Mt();if(M&&t.hm&&pre())for(const id of M.MATES)if((t.hm.v?.[id]||0)>=10)put(id,M.nameOf(id),M.faceId(id),'f',high()?'우리 반':M.now(id));
 if(pre()&&!high()){const f=t.f||{};for(const id of CAMP)if((f[id]||0)>0||t.met?.[id]){const c=Ci().PEOPLE[id];put(id,c[0],c[2],'f','대학 친구')}for(const id of Object.keys(t.met||{})){const c=CA()?.PEOPLE[id];if(c&&(t.aff?.[id]||0)>=1)put(id,c[0],c[2],'f',c[1])}}
 if(!pre()&&t.k)for(const id of Object.keys(t.k.met).filter(id=>!t.k.gone[id]&&!t.k.bye?.[id]&&(t.k.v[id]||0)>=25).sort((a,b)=>t.k.v[b]-t.k.v[a])){const c=Ci().PEOPLE[id];if(c)put(id,c[0],Mt()?.MATE[id]?Mt().faceId(id):c[2],Mt()?.MATE[id]||CAMP.includes(id)||CA()?.PEOPLE[id]?'f':'p',Ci().job(id))}
 return L}
const who=id=>people().find(p=>p[0]===id)||null;
const KEEP=40,add=(id,me,x,n=now())=>{const p=P(),l=p.l[id]??=[];if(l.at(-1)?.[0]!==n)l.push([n,2,label(n)]);l.push([n,me,x]);if(l.length>KEEP)p.l[id]=l.slice(-KEEP)};
const econ=y=>root.VerdictBourse?.headline?.(y)||null,opts=()=>({seed:seed(),bet:T().g?.seed,seen:T().g?.seen||[],now:now(),econ});
/* the months that went by since the last look: somebody may have written */
function sync(){const t=T();if(!t||S.ended||!S.name)return;/* the page is drawn once before the last year at school is laid out: nobody writes yet */if(t.pre&&!t.pre.hs&&t.pre.t===0&&t.f?.uni==null)return;if(T().ph&&T().ph.at>now())T().ph=null;/* the last year at school begins a moment after the page does */const p=P(),n=now();if(p.at>=n)return;const from=Math.max(p.at+1,n-3);p.at=n;const L=people();if(!L.length)return;let last=null;
 for(let m=from;m<=n;m++){if(hash(seed(),'msg',m)>(pre()?.62:.55))continue;const free=L.filter(x=>p.w[x[0]]==null);if(!free.length)continue;
  const f=newsAt(m,opts()).find(x=>x.say),F=free.filter(x=>x[3]==='f');/* in uniform: whoever has something to say comes to the gate (service_life.js) */const duty=root.VerdictService?.duty();if(f&&F.length&&hash(seed(),'nw',m)<.75){const x=F[Math.floor(hash(seed(),'nf',m)*F.length)];add(x[0],0,f.say[0],m);p.w[x[0]]=['n',D.FACT.findIndex(y=>y[6]===f.say)];p.n[x[0]]=1;last=x;continue}
  if(duty)continue;const weight={l:3,m:2,d:1,f:1.6,p:.7},pick=free.map(x=>[hash(seed(),'who',m,x[0])**(1/weight[x[3]]),x]).sort((a,b)=>b[0]-a[0]);
  for(const [,x] of pick.slice(0,4)){const i=lineFor({who:x[3],when:high()?'h':pre()?'u':'w',mon:monOf(m),age:age(),used:p.u},seed(),m);if(i==null)continue;add(x[0],0,D.TALK[i][3],m);p.w[x[0]]=['t',i];p.u=[...p.u,i].slice(-Math.floor(D.TALK.length*.8));p.n[x[0]]=1;last=x;break}}
 for(const id of Object.keys(p.l))if(!L.some(x=>x[0]===id)&&p.l[id].at(-1)[0]<n-60){delete p.l[id];delete p.w[id];delete p.n[id]}
 save();if(last&&!ui.modal&&ui.tab!=='tablet')toast(`${last[1]}: ${p.l[last[0]].at(-1)[2].slice(0,22)}${p.l[last[0]].at(-1)[2].length>22?'…':''}`)}
const waits=id=>{const w=P().w[id];return !w?null:w[0]==='n'?D.FACT[w[1]]?.[6]?.[1]:D.TALK[w[1]]?.[4]};
/* a kind word is worth something once a month for each of them, the first of the month a little more; and whoever was answered has heard from me, whatever it was worth */
function warm(id,v){const p=P(),t=T(),k=who(id)?.[3],n=now(),W_=p.wm??={},friend=!pre()&&t.k?.met[id];if(k==='l'&&!pre()&&t.l?.id===id)t.l.tx=t.m;if(k==='m'&&t.kn?.mom)t.kn.mom.last=t.m;if(W_[id]===n){if(friend)Ci().bump(t.k,id,0,t.m);return}W_[id]=n;if(p.k===n)v=1;p.k=n;
 if(pre()&&t.hm&&Mt()?.MATE[id])t.hm.v[id]=Math.min(100,(t.hm.v[id]||0)+v);else if(!pre()&&k==='l')root.VerdictLove?.warm(v);else if(friend)Ci().bump(t.k,id,v,t.m);else if(k==='m'||k==='d')Pa()?.nudge(0,0,v)}
function reply(id,i){const p=P(),R=waits(id)?.[i];if(!R)return;add(id,1,R[0]);add(id,0,R[1]);delete p.w[id];warm(id,2);save();show(id)}
const canAsk=id=>P().a[id]!==now()&&P().w[id]==null;
function ask(id,i){const p=P(),x=who(id);if(!x||!canAsk(id))return;const N=news()[0],k=(p.c=(p.c||0)+1),one=L=>L[Math.floor(hash(seed(),'how',id,k)*L.length)];
 if(i===1&&N){add(id,1,`‘${N.t}’ ${x[3]==='f'||x[3]==='l'?'그 기사 봤어?':'그 기사 보셨어요?'}`);add(id,0,one(D.READ[x[3]]))}else{add(id,1,x[3]==='f'||x[3]==='l'?'요즘 어떻게 지내?':'요즘 어떻게 지내세요?');add(id,0,one(D.HOW[x[3]]))}
 p.a[id]=now();warm(id,2);save();show(id)}
/* 얼굴 보자: where the meeting itself is */
const meetOf=x=>{const id=x[0],t=T();if(x[3]==='m'||x[3]==='d')return high()?null:['paOpen','',x[3]==='m'?'엄마 뵈러 가기':'아빠 뵈러 가기',''];if(x[3]==='l')return high()?null:pre()?['faceOpen','data-id="love"','얼굴 보자',t.ap<1?'남은 날이 없어요.':'']:['lvOpen','','얼굴 보자',''];
 if(high())return null;if(pre())return Mt()?.MATE[id]?['phMeet',`data-id="${id}"`,'얼굴 보자',Mt().canCall(id)]:['faceOpen',`data-id="${id}"`,'얼굴 보자',t.ap<1?'남은 날이 없어요.':''];return ['actOpen','data-k="meet"','얼굴 보자',t.ap<1?'이번 달에는 남은 날이 없어요.':t.done?.meet?'이번 달에는 이미 사람을 만났어요.':'']};
const face=(f,c='')=>`<img class="ph-face ${c}" src="./art/people/${f}.webp" alt="">`;
function talk(id){const p=P(),x=who(id);if(!x)return list();delete p.n[id];const L=p.l[id]||[],R=waits(id),me=meetOf(x),N=news()[0],polite=!['f','l'].includes(x[3]);
 const row=(l,i)=>l[1]===2?`<p class="ph-day"><span>${esc(l[2])}</span></p>`:`<p class="ph-b ${l[1]?'me':''}">${!l[1]&&(L[i-1]?.[1]!==0)?face(x[2]):''}<span>${esc(root.VerdictBirth?root.VerdictBirth.h(l[2]):l[2])}</span></p>`;
 const chips=R?R.map((r,i)=>`<button type="button" data-action="phSay" data-id="${id}" data-i="${i}">${esc(r[0])}</button>`).join(''):`${canAsk(id)?`<button type="button" data-action="phAsk" data-id="${id}" data-i="0">${polite?'요즘 어떻게 지내세요?':'요즘 어떻게 지내?'}</button>${N?`<button type="button" data-action="phAsk" data-id="${id}" data-i="1">‘${esc(N.t.length>16?N.t.slice(0,15)+'…':N.t)}’ ${polite?'보셨어요?':'봤어?'}</button>`:''}`:''}${me?`<button type="button" class="go" data-action="${me[0]}" ${me[1]} ${me[3]?`disabled data-why="${esc(me[3])}"`:''}>${me[2]}</button>`:''}`;
 return `<section class="ph-talk"><header><button type="button" class="ph-back" data-action="phList" aria-label="톡 목록으로">‹</button>${face(x[2])}<div><b>${esc(x[1])}</b><small>${esc(x[4]||'')}</small></div></header><div class="ph-log" role="log" aria-label="${esc(x[1])}와 나눈 톡">${L.map(row).join('')||`<p class="ph-none">아직 나눈 말이 없어요. 먼저 말을 걸어 볼까요?</p>`}</div><div class="ph-say">${chips||'<p>이번 달 얘기는 다 했어요.</p>'}</div></section>`}
const courtList=()=>{try{return pre()?[]:(root.VerdictWorld?.contacts?.()||[])}catch{return []}};
function list(){const p=P(),A=people().map(x=>{const l=(p.l[x[0]]||[]).at(-1);return {id:x[0],n:x[1],f:x[2],s:l?l[2]:x[4],at:l?l[0]:-1,un:p.n[x[0]]||0,me:l?.[1]===1}}).sort((a,b)=>b.un-a.un||b.at-a.at),C=courtList();
 const row=x=>`<button type="button" class="ph-row ${x.un?'un':''}" data-action="phTalk" data-id="${esc(x.id)}">${face(x.f)}<span><b>${esc(x.n)}</b><small>${esc(x.s)}</small></span>${x.at>0?`<time>${monOf(x.at)}월</time>`:''}${x.un?'<i aria-label="읽지 않음">1</i>':''}</button>`;
 return `<section class="ph-list"><h2>톡</h2>${A.length||C.length?'':'<p class="ph-none">아직 번호를 아는 사람이 없어요. 사람을 만나면 여기에 생겨요.</p>'}${A.map(row).join('')}${C.length?`<h3>일로 온 톡</h3>${C.map(x=>`<button type="button" class="ph-row ${x.unread?'un':''}" data-action="wfwith" data-id="${esc(x.id)}">${avatar(x.id)}<span><b>${esc(NPC[x.id].name)}</b><small>${esc(String(x.last).slice(0,46))}</small></span>${x.unread?`<i aria-label="읽지 않음 ${x.unread}개">${x.unread}</i>`:''}</button>`).join('')}`:''}</section>`}
/* the news, the latest first */
let cache=null;
function news(back=18){const n=now(),k=[n,back,seed(),(T().g?.seen||[]).length].join();if(cache?.k===k)return cache.L;const o=opts(),L=[];for(let m=n;m>n-back;m--)L.push(...newsAt(m,o));cache={k,L};return L}
const ART={스포츠:'reputation',경제:'financial',법조:'public',사회:'civil',세계:'public',과학:'professional',날씨:'property',생활:'family',문화:'reputation'};
function paper(){const n=now(),L=news(),mine=!pre()&&ui.phNews==='mine',tabs=pre()?'':`<div class="ph-tabs" role="tablist"><button type="button" role="tab" aria-selected="${!mine}" data-action="phNews" data-k="world">주요 뉴스</button><button type="button" role="tab" aria-selected="${mine}" data-action="phNews" data-k="mine">내가 맡은 사건</button></div>`;
 if(mine)return `<section class="ph-news"><h2>뉴스</h2>${tabs}${root.VerdictMedia?.newsFeed(60)||''}</section>`;P().sn=n;
 let last=null;return `<section class="ph-news"><h2>뉴스</h2>${tabs}${L.length?'':'<p class="ph-none">요즘은 큰 소식이 없어요.</p>'}${L.map((x,i)=>{const d=x.n===last?'':`<h3>${label(x.n)}</h3>`;last=x.n;return `${d}<details class="ph-art" ${i===0?'open':''}><summary><img src="./art/tile-${ART[x.cat]||'reputation'}.jpg" alt=""><span><small>${esc(x.cat)}</small><b>${esc(x.t)}</b></span></summary><p>${esc(x.b)}</p></details>`}).join('')}</section>`}
function album(){const A=root.VerdictAlbum,s=pre()?[]:A.shots(),y=A.young();return `<section class="ph-album"><h2>사진첩</h2>${pre()?'':`<button type="button" class="nv-card" data-action="alPick" ${A.fresh()?'':'disabled data-why="새 사진이 없어요. 사람을 만나고 어딘가에 다녀오면 생겨요."'}><span><b>사진 남기기</b><small>${A.fresh()?`새 사진 ${A.fresh()}장이 있어요`:'지금은 새 사진이 없어요'}</small></span><i aria-hidden="true">›</i></button>`}${s.length?`<div class="al-grid">${s.join('')}</div>`:''}${y.length?`<h3>학창 시절</h3><div class="al-grid">${y.join('')}</div>`:''}${s.length||y.length?'':'<p class="ph-none">아직 사진이 없어요. 오래 남을 일이 생기면 한 장씩 모여요.</p>'}</section>`}
/* ---- the tablet */
const unread=()=>T()?Object.keys(P().n).filter(id=>who(id)).length:0,unseen=()=>T()?newsAt(now(),opts()).length&&(P().sn??-1)<now()?newsAt(now(),opts()).length:0:0;
const APPS=()=>[['news','뉴스','ic-news',unseen()],['messages','톡','ic-msg',pre()?unread():0],['photos','사진첩','tile-family',0],...(pre()?[]:[['archives','판결 기록','ic-archive',0],['career','커리어','ic-career',0]])];
const inner=k=>k==='messages'?ui.phWith&&who(ui.phWith)?talk(ui.phWith):!pre()&&ui.msgWith&&NPC[ui.msgWith]?null:list():k==='news'?paper():k==='photos'?album():null;
const priorInner=tabletInner;tabletInner=function(){const k=ui.tabletTab==='social'?'news':ui.tabletTab;return T()&&!S.ended&&inner(k)||priorInner.apply(this,arguments)};
function page(){let k=ui.tabletTab;const A=APPS();if(k!=='settings'&&!A.some(a=>a[0]===k))k=ui.tabletTab='news';
 return `<section class="ph ${k==='messages'&&(ui.phWith||ui.msgWith)?'on':''}"><header class="ph-top"><b>${label(now())}</b><button type="button" data-action="tablet" data-sub="settings">설정</button></header><div class="tv-tablet-apps ph-apps">${A.map(([id,n,i,c])=>`<button type="button" class="tv-tablet-app ${k===id?'selected':''}" data-action="tablet" data-sub="${id}" ${k===id?'aria-current="page"':''}><span><img width="46" height="46" src="./art/${i}.jpg" alt="">${c?`<i class="nav-dot" aria-label="새 소식 ${c}건">${c}</i>`:''}</span><b>${n}</b></button>`).join('')}</div>${k==='settings'?'<div class="tv-save-status" id="verdict-save-status"></div>':''}<section class="tv-tablet-body">${tabletInner()}</section></section>`}
const priorTablet=tablet;tablet=function(){return T()&&S.name&&!S.ended?page():priorTablet.apply(this,arguments)};
function show(id){ui.phWith=id;ui.msgWith=null;ui.tabletTab='messages';if(ui.modal)ui.modal=null;if(ui.tab!=='tablet')changeTab('tablet');else render();end()}
const end=()=>{const l=document.querySelector('.ph-log');if(l){l.scrollTop=l.scrollHeight;document.querySelector('.ph-say')?.scrollIntoView({block:'end'})}};
let busy=false;const priorRender=render;render=function(){if(!busy&&T()&&S.name&&!ui.modal){busy=true;try{sync()}catch(e){console.warn('phone',e)}busy=false}priorRender.apply(this,arguments);
 const n=T()&&!S.ended&&S.name?unread()+(unseen()?1:0):0;if(n)document.querySelectorAll('.bottom-nav [data-tab="tablet"] span,.nav-stack [data-tab="tablet"] i').forEach(e=>{let d=e.querySelector('.nav-dot');if(d&&!pre()&&!d.dataset.ph){d.textContent=Math.min(9,(parseInt(d.textContent)||0)+n);d.dataset.ph=1}else if(!d){d=document.createElement('i');d.className='nav-dot';d.dataset.ph=1;d.textContent=Math.min(9,n);d.setAttribute('aria-label',`새 소식 ${n}건`);e.appendChild(d)}})};
const priorTab=changeTab;changeTab=function(tab){if(tab!=='tablet')ui.phWith=null;return priorTab.apply(this,arguments)};
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,id=el?.dataset.id;if(el?.disabled)return before(e);if(a==='tablet'||a==='tab'){ui.phWith=null}if(a==='wfwith')ui.phWith=null;if(a==='wfwith'&&!id){ui.msgWith=null}
 if(!/^ph[A-Z]/.test(a||''))return before(e);e.preventDefault();({phTalk:()=>show(id),phList:()=>{ui.phWith=null;render();scrollTo(0,0)},phSay:()=>reply(id,+el.dataset.i),phAsk:()=>ask(id,+el.dataset.i),phNews:()=>{ui.phNews=el.dataset.k;render()},phMeet:()=>Mt()?.call(id)})[a]?.()};
/* a line written into the talk from outside: after a meeting, say */
const write=(id,x)=>{if(T()&&who(id)){add(id,0,x);save()}};
root.VerdictPhone={...api,now,people,open:show,news,unread,write,sync,state:()=>T()?.ph||null};
})(typeof window!=='undefined'?window:globalThis);
