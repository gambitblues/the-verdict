/* THE VERDICT v20 — 손으로 쓴 긴 사건: one past, three chairs, each with a board and a verb of its own (docs/v20/DEV_SPEC.md §04–05).
 * The case itself (truth, papers, cards, ends, what comes years later) is data: longcase_s11.js. This file deals it once in a life, keeps what was
 * chosen, lays the clock table, tells the end in the order people → what can be known → what I missed, and brings the years after.
 *   S.turn.lc[id] = {role, m, seed, i (card), ev[], fl{}, pick{}, last, pz?, out?, eve?, fu{}, seen{}}      queue ['c','lcgo'|'lcback', id, key]
 * Nothing here decides the truth; nothing that was not found is told. Rules of the case: tests/longcase.test.cjs, the screen: tests/longcase.mjs */
(root=>{'use strict';
const T=()=>S.turn,Ds=()=>root.VerdictDestiny,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,Mk=()=>root.VerdictMarket,Lg=()=>root.VerdictLog,DATA=()=>root.VerdictLongData||{};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`;
const R=()=>T().lc??={},push=(...q)=>Ds().state().q.push(['c',...q]),queued=()=>Ds().state().q.some(x=>/^lc/.test(x[1]||''));
/* which chair: the three that go to court. Whoever sits elsewhere hears of it some other way, later */
const roleOf=()=>{const k=root.VerdictWorkPlay?.job?.()||'judge';return k==='judge'?'judge':k==='pros'?'pros':['law','solo','pub'].includes(k)?'law':null};
const rung=()=>{const d=T()?.d;return d?(d.out?d.out.r:d.rank)||0:0},yr=()=>Mk()?.year?.()||0,worked=()=>T().m-(T().m0||0);
const NEXT=l=>`<button class="btn primary full" data-action="${l[0]}">${l[1]}</button>`,back=()=>Ds().pending()?'계속 ▶':Ds().out()?'돌아가기 ▶':'집무실로 ▶';
const face=w=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${w[2]}.webp" alt=""></span><div><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div>`;
const opt=(a,i,l,dis,why)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${dis?`disabled data-why="${esc(why||'지금은 고를 수 없어요.')}"`:''}><span><span>${esc(l)}</span></span></button>`;
/* ---- when it comes */
function month(m){const t=T();if(S.ended||!t||t.pre)return;const L=R();
 for(const d of Object.values(DATA())){const c=L[d.id];
  if(!c){const role=roleOf();if(role&&yr()>=d.year[0]&&yr()<d.year[1]+1&&worked()>=6&&!queued()){L[d.id]={role,m,y:Math.floor(yr()),seed:Ds().state().seed??1,i:0,ev:[...d.start],fl:{},pick:{},fu:{},seen:{}};push('lcgo',d.id)}continue}
  if(!c.out||queued())continue;
  for(const [k,a] of Object.entries(d.AFTER)){if(c.seen[k]||m<c.m+a.at)continue;if(!a.if(c)){if(m>c.m+a.at+36)c.seen[k]='x';continue}c.seen[k]=1;push('lcback',d.id,k);break}}}
/* ---- the three boards */
const mark=(ok,l)=>`<li class="${ok?'on':''}">${esc(l)}</li>`;
function board(d,c){const h=e=>c.ev.includes(e),f=c.fl,p=!!f.pair;
 if(c.role==='judge'){const yes=['배정우가 봉투 하나를 들고 나갔다'],no=[],dunno=[];
  if(f.merge)yes.push('그 봉투는 매출 봉투다');else(f.split?dunno:no).push('그 봉투가 매출 봉투인가');
  if(f.src)yes.push('증인이 본 23:08은 매점 화면의 시각이다');if(f.seal)yes.push('주인은 23:04에 매출 봉투를 봉했다');else no.push('봉투를 봉한 때');
  if(p)(f.seg?yes:no).push('매점 화면의 시계는 11분 빠르다');else if(h('E5'))dunno.push('영상과 버스 기록의 시각이 다른 까닭');
  dunno.push('매출 봉투는 누가 가져갔나');
  return `<div class="lc-board judge" aria-label="내 메모"><div><b>인정한 것</b><ul>${yes.map(x=>mark(1,x)).join('')}</ul></div><div><b>다투는 것</b><ul>${no.map(x=>mark(0,x)).join('')||'<li class="none">없음</li>'}</ul></div><div><b>아직 모르는 것</b><ul>${dunno.map(x=>mark(0,x)).join('')}</ul></div></div>`}
 if(c.role==='pros'){const a=[['영상에 봉투를 들고 나가는 모습',1],['주인이 봉한 뒤에 나갔는가',p?0:null]],b=[['버스가 떠난 시각',h('E2')?1:null],['빨간 봉투가 둘이었는가',f.twoenv||h('E6')?1:null],['후문으로 다녀간 사람',h('E4')?1:null]];
  const row=([l,v])=>`<li class="${v===1?'on':v===0?'off':''}">${esc(l)}${v===1?' · 확인':v===0?' · 아님':''}</li>`;
  return `<div class="lc-board pros" aria-label="두 가설"><div><b>기사가 매출 봉투를 훔쳤다</b><ul>${a.map(row).join('')}</ul></div><div><b>기사가 든 것은 다른 봉투였다</b><ul>${b.map(row).join('')}</ul></div>${c.i<2?'<p class="lc-due">매점 영상 원본은 오늘 밤 지워져요</p>':f.lost?'<p class="lc-due gone">영상 원본은 지워졌어요</p>':''}</div>`}
 const keep=f.scope?['딸의 이름','딸이 사는 곳']:f.fast?['아직 묻지 않았어요']:['딸 이름이 안 나오게'],may=[];if(h('E6'))may.push('보관 메모의 세 줄');if(h('E2'))may.push('버스 출발 기록');if(h('E5'))may.push('매점 영상 원본');if(f.twoenv)may.push('봉투가 둘이었다는 주인의 말');
 return `<div class="lc-board law" aria-label="의뢰인과 정한 것"><div><b>배정우가 지키려는 것</b><ul>${keep.map(x=>mark(f.scope,x)).join('')}</ul></div><div><b>법정에 낼 수 있는 것</b><ul>${may.map(x=>mark(1,x)).join('')||'<li class="none">아직 없음</li>'}</ul></div></div>`}
const papers=(d,c)=>`<details class="lc-papers"><summary>가진 자료 ${c.ev.length}</summary><ul>${c.ev.map(e=>`<li><b>${esc(d.EV[e][0])}</b><span>${esc(d.EV[e][1])}</span><small>${esc(d.EV[e][2])}</small></li>`).join('')}</ul></details>`;
const head=(d,c)=>`<p class="qk-tag lc-tag">${c.y||d.year[0]}년 ${esc(d.place)} · ${Math.min(4,c.i+1)}/4</p>`,said=c=>c.last?`<blockquote class="t4-excerpt lc-said">${esc(c.last)}</blockquote>`:'';
/* ---- a card */
function card(id){const d=DATA()[id],c=R()[id];if(!d||!c)return skip();if(c.out)return c.eve===1?evening(id):ending(id);if(c.pz)return table(id);
 const k=d.CARDS[c.role][c.i],first=c.i===0&&!c.last;ui.lc=id;
 let body=`${J(first?'witness':'evidence')}${head(d,c)}${first?`<p class="fi-lead lc-intro">${esc(d.INTRO)} ${esc(d.OPEN[c.role])}</p>`:said(c)}${board(d,c)}${papers(d,c)}<p class="lc-who">${esc(k.who)}</p><p class="fi-lead">“${esc(k.say)}”‖${esc(k.ask)}</p>${(e=>e?`<p class="lc-echo">${esc(e)}</p>`:'')(c.i===1&&!k.team&&(c.echo??=root.VerdictFirstDay?.echo?.()||''))}`;if(c.echo)root.VerdictFirstDay?.told?.();
 if(k.team){const sel=ui.lcTeam??=[null,null];body+=`<div class="lc-team">${k.team.map((g,n)=>`<div role="group" aria-label="${n?'둘째 팀':'첫째 팀'}"><small>${n?'둘째 팀':'첫째 팀'}</small>${g.map(v=>`<button type="button" data-action="lcTeam" data-g="${n}" data-k="${v[0]}" aria-pressed="${sel[n]===v[0]}">${esc(v[1])}</button>`).join('')}</div>`).join('')}</div>`;
  return modal(d.title,body,`<button class="btn primary full" data-action="lcSend" ${sel[0]&&sel[1]?'':'disabled data-why="두 팀이 갈 곳을 하나씩 골라 주세요."'}>두 팀을 보낸다 ▶</button>`)}
 body+=`<div class="qk-opts">${k.o.map((o,i)=>{const l=o[0]||d.showLabel(c)||'따님이 허락한 자료만 낸다‖care',ok=d.open(c,c.role,k.id,i);return opt('lcPick',i,l,!ok,o[4]?d.why[o[4]]:'따님이 허락한 자료가 없어요.')}).join('')}</div>`;
 modal(d.title,body,'<span hidden></span>')}
function pick(i){const id=ui.lc,d=DATA()[id],c=R()[id];if(!d||!c||c.out||c.pz)return;const k=d.CARDS[c.role][c.i];if(!k||(k.team?!Array.isArray(i):!d.open(c,c.role,k.id,i)))return;
 const had=c.ev.length,r=d.apply(c,c.role,k.id,i,c.seed);if(!r)return;ui.lcTeam=null;Lg()?.add('pick',`${id}:${k.id}`,Array.isArray(i)?i.join('+'):i);for(const e of c.ev.slice(had))Lg()?.add('know',id,e);
 c.last=r.text;if(r.puzzle)c.pz={sel:[],n:0};else c.i++;
 if(c.i>=4)return finish(id);save();card(id)}
/* ---- the clock table: two lines of the same moment, and the camera's lines slide eleven minutes back */
const CLOCK={cam:'매점 화면',bus:'버스 기록',till:'계산대'};
function table(id){const d=DATA()[id],c=R()[id],z=c.pz,done=!!c.fl.pair,off=d.TRUTH.cameraOffsetMin,foe=c.role==='pros'?'담당 형사':'검사';
 const rows=d.LINES.filter(l=>c.ev.includes(l[4])).map(l=>{const on=z.sel.includes(l[0]),cam=l[1]==='cam';return `<button type="button" class="lc-line ${l[1]}${done&&cam?' moved':''}" data-action="lcLine" data-k="${l[0]}" aria-pressed="${on}" ${done?'disabled':''}><small>${CLOCK[l[1]]}</small><b>${done&&cam?`<s>${d.hm(l[2])}</s> <span>${d.hm(l[2]-off)}</span>`:d.hm(l[2])}</b><span>${esc(l[3])}</span></button>`}).join('');
 let body=`${J(done?'flip':'evidence')}${head(d,c)}${said(c)}<p class="fi-lead">${done?'':'두 시계에 같은 순간이 적힌 줄이 있습니다.‖같은 순간을 적은 두 줄은 무엇일까요?'}</p><div class="lc-lines${done?' done':''}" role="group" aria-label="시각을 적은 줄">${rows}</div>`;
 if(!done){if(z.n)body+=`<p class="lc-miss" role="status">${z.n>=2?'실무를 돕는 직원이 말합니다. “막차는 영상에도 나오고 버스 기록에도 나옵니다.”':'두 줄은 같은 순간이 아닙니다. 시각이 달라도 같은 일을 적은 줄을 찾아보세요.'}</p>`;
  return modal(d.title,body,'<button class="qk-close" data-action="lcSkip">맞춰 보지 않고 넘어간다</button>')}
 body+=`<div class="lc-found"><p>매점 화면의 시계가 ${off}분 빠릅니다. 배정우는 ${d.hm(1388-off)}에 나갔고, 주인이 봉투를 봉한 것은 23:04입니다.</p><p class="lc-beat">“그럼 빨간 봉투가 하나 더 있었네요.”</p></div><p class="fi-lead">${esc(foe)}가 묻습니다. “막차가 찍힌 장면과 기사가 찍힌 한 토막이 같은 화면이 맞습니까?”‖11분을 한 토막에도 그대로 쓸까요?</p><div class="qk-opts">${opt('lcSeg',1,'두 장면이 끊기지 않고 이어지는지 먼저 틀어 본다‖check')}${opt('lcSeg',0,'같은 카메라이니 그대로 쓴다‖bold')}</div>`;
 modal(d.title,body,'<span hidden></span>')}
function line(k){const id=ui.lc,d=DATA()[id],c=R()[id],z=c?.pz;if(!z||c.fl.pair)return;const at=z.sel.indexOf(k);if(at>=0)z.sel.splice(at,1);else z.sel.push(k);
 if(z.sel.length===2){if(d.pairOk(...z.sel)){c.fl.pair=1;Lg()?.add('know',id,'offset11')}else{z.n++;z.sel=[];root.VerdictPolish?.shake?.('.lc-lines')}}save();table(id)}
function seg(v){const id=ui.lc,c=R()[id];if(!c?.pz||!c.fl.pair)return;if(v)c.fl.seg=1;Lg()?.add('pick',id+':seg',v);
 c.last=v?'원본을 기사가 나가는 장면부터 막차가 떠나는 장면까지 끊지 않고 틀었습니다. 한 화면이었습니다. 화면 시계는 그사이 3분이 흘렀습니다.':'같은 카메라라고 보고 11분을 그대로 뺐습니다. 한 토막이 원본에서 잘라 낸 것인지는 확인하지 않았습니다.';c.pz=null;c.i++;save();card(id)}
function skipTable(){const id=ui.lc,c=R()[id];if(!c?.pz||c.fl.pair)return;c.pz=null;c.last='영상과 버스 기록을 나란히 놓았지만 맞춰 보지는 않았습니다.';c.i++;save();card(id)}
/* ---- the end: people → what can be known → what I missed */
const NOTE={clear:'막차 사건에서 11분을 찾은 날',part:'막차 사건을 마친 날',wide:'막차 사건에서 한 줄을 더 쓴 날',wrong:'막차 사건을 잘못 본 날',leak:'막차 사건에서 이기고 한 사람을 잃은 날'};
function finish(id){const d=DATA()[id],c=R()[id],x=c.out=d.ending(c,c.role);c.i=4;c.end=T().m;c.fx=Mo().change(T().st,d.FX[x.k]);Lg()?.add('end',id,x.k);Ci()?.note?.(NOTE[x.k]);
 const pal=friend();c.eve=c.fl.late&&pal?1:0;c.pal=pal?.[0]||null;save();ending(id)}
function ending(id){const d=DATA()[id],c=R()[id],x=c.out,now=d.END.now[x.k],L=d.END.missed(c,x),pal=c.pal&&Ci()?.PEOPLE?.[c.pal];
 const more=[];if(c.role==='law'){more.push(x.free?'재판: 무죄':'재판: 유죄');more.push(x.leak?'딸의 이름: 법정에서 나왔습니다':'딸의 이름: 어디에도 적히지 않았습니다');more.push(x.job?'복직: 버스 회사가 기록을 바로잡기 시작했습니다':'복직: 아직 정해지지 않았습니다')}
 if(x.son)more.push(c.ev.includes('E4')?'후문 쪽 확인은 계속됩니다. 곽건호는 이튿날 정산 메모를 스스로 들고 왔습니다.':'후문 쪽은 아직 단서가 없습니다. 확인은 계속됩니다.');
 modal(d.title,`${J(x.k==='clear'?'verdict':x.k==='wrong'?'flip':'echo')}<div class="lc-end"><h3>사람들은 지금</h3><p>${esc(typeof now==='string'?now:now[c.role])}</p>${more.length?`<ul class="lc-three">${more.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}<h3>확인된 것</h3><p>${esc(d.END.known(x.proof))}</p>${L.length?`<h3>놓친 것</h3><ul>${L.map(m=>`<li>${esc(m)}</li>`).join('')}</ul>`:''}</div><p class="mo-fx">${Mo().FXhtml(c.fx||{})}</p>${!c.eve&&pal&&!c.fl.late?`<p class="small lc-home">${esc(pal[0])}${Ci().jo(pal[0],'과')} 약속한 23시 막차를 같이 탔습니다.</p>`:''}`,c.eve===1?NEXT(['lcEve','저녁 약속 ▶']):NEXT(['lcDone',back()]))}
/* that evening: the oldest friend still near, and the last bus we were to take together */
function friend(){const k=T().k,P=Ci()?.PEOPLE;if(!k?.v||!P)return null;const L=Object.entries(k.v).filter(([id,v])=>P[id]&&k.met?.[id]&&!k.gone?.[id]&&!k.bye?.[id]&&v>=40).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));return L[0]||null}
function evening(id){const d=DATA()[id],c=R()[id],p=Ci().PEOPLE[c.pal];if(!p){c.eve=2;return done()}const n=p[0];
 modal('저녁 약속',`${J('witness')}<p class="fi-lead">${esc(n)}${Ci().jo(n,'과')} 23시 막차를 같이 타기로 한 날입니다. 사건에 저녁을 써서 시간을 맞출 수 없습니다.‖${esc(n)}에게 어떻게 할까요?</p><div class="qk-opts">${opt('lcEvePick',0,'떠나기 전에 전화해서 늦는다고 말한다‖frank')}${opt('lcEvePick',1,'택시비를 낼 테니 먼저 가라고 한다‖care')}${opt('lcEvePick',2,'연락하지 않는다‖hide')}</div>`,'<span hidden></span>')}
function evePick(i){const id=ui.lc,d=DATA()[id],c=R()[id];if(c?.eve!==1)return;const p=Ci().PEOPLE[c.pal],n=p[0],has=d.hash(c.seed,'lc',id,'pal')<.4,k=T().k;
 const say=[has?`${n}${Ci().jo(n,'은')} 웃었습니다. “나도 야근이야. 내일 첫차 타자.” 전화를 끊고 서류를 다시 폈습니다.`:`${n}${Ci().jo(n,'은')} 잠깐 말이 없다가 답했습니다. “알았어. 끝나면 문자 해.” 열두 시 반에 문자를 보냈고 답이 왔습니다.`,
  has?`${n}${Ci().jo(n,'은')} 택시비를 받지 않았습니다. “동료 차 얻어 타기로 했어. 돈은 밥으로 갚아.”`:`${n}${Ci().jo(n,'은')} 택시를 탔습니다. 영수증 사진이 왔습니다. “생각보다 많이 나왔다. 다음엔 그냥 같이 타자.”`,
  has?`${n}${Ci().jo(n,'은')} 동료 차를 얻어 탔습니다. 다음 날 물었습니다. “어제 무슨 일 있었어?”`:`${n}${Ci().jo(n,'은')} 정류장에서 막차를 보내고 이십 분을 더 기다렸습니다. 다음 약속은 ${n}${Ci().jo(n,'이')} 먼저 잡지 않았습니다.`][i];
 Ci().bump(k,c.pal,[3,2,-5][i],T().m);if(i===1&&!has){S.cash-=3;root.VerdictBook?.line?.('etc',-3)}Lg()?.add('pick',id+':eve',i);c.eve=2;const fx=Mo().change(T().st,[{heart:2},{heart:1},{stress:2}][i]);save();
 modal('저녁 약속',`${J('echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(say)}</blockquote><p class="mo-fx">${Mo().FXhtml(fx)}</p>`,NEXT(['lcDone',back()]))}
const skip=()=>{Ds().state().q.shift();save();return Ds().next()};
function done(){const q=Ds().state().q[0];if(/^lc/.test(q?.[1]||''))Ds().state().q.shift();ui.lc=null;save();Ds().next()}
/* ---- the years after */
function after(q){const d=DATA()[q[2]],c=R()[q[2]],a=d?.AFTER[q[3]];if(!a||!c?.out)return skip();ui.lc=q[2];ui.lcA=q[3];
 modal(a.title,`${J('witness')}${face(a.who)}<p class="fi-lead">${esc(a.t)}</p><div class="qk-opts">${a.o.map((o,i)=>opt('lcAfter',i,o[0])).join('')}</div>`,'<span hidden></span>')}
function afterPick(i){const q=Ds().state().q[0];if(q?.[1]!=='lcback')return;const d=DATA()[q[2]],c=R()[q[2]],a=d.AFTER[q[3]],o=a.o[i];if(!o)return;
 const ctx={adopt:T().st.fame>=38||rung()>=1},val=v=>typeof v==='function'?v(c,ctx):v,say=val(o[1]);Object.assign(c.fu,val(o[3])||{});Lg()?.add('pick',`${q[2]}:${q[3]}`,i);
 const fx=Mo().change(T().st,o[2]||{});Ci()?.note?.(a.title);Ds().state().q.shift();save();
 modal(a.title,`${J('echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(say)}</blockquote><p class="mo-fx">${Mo().FXhtml(fx)}</p>`,NEXT(['dsNext',back()]))}
/* the last day: one thing that really exists */
function later(){for(const d of Object.values(DATA())){const c=T()?.lc?.[d.id];if(!c?.out)continue;const k=d.keepsake(c);if(k)return {name:k[0],text:k[1],img:d.FACE,good:true}}return null}
const show=q=>q[1]==='lcgo'?(ui.lc=q[2],card(q[2])):after(q),title=q=>q[1]==='lcgo'?DATA()[q[2]]?.title||'사건':DATA()[q[2]]?.AFTER[q[3]]?.title||'소식',sub=q=>q[1]==='lcgo'?'손이 많이 가는 사건':'막차 사건, 그 뒤';
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action||'';if(!/^lc[A-Z]/.test(a)||el.disabled||!T()||S.ended)return before(e);e.preventDefault();
 ({lcPick:()=>pick(+el.dataset.i),lcTeam:()=>{(ui.lcTeam??=[null,null])[+el.dataset.g]=el.dataset.k;card(ui.lc)},lcSend:()=>pick([...ui.lcTeam]),lcLine:()=>line(el.dataset.k),lcSkip:skipTable,lcSeg:()=>seg(+el.dataset.i),lcEve:()=>evening(ui.lc),lcEvePick:()=>evePick(+el.dataset.i),lcDone:done,lcAfter:()=>afterPick(+el.dataset.i)})[a]?.()};
root.VerdictLongcase={month,show,title,sub,later,roleOf,state:()=>T()?.lc||null};
})(typeof window!=='undefined'?window:globalThis);
