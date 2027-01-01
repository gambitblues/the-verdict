/* THE VERDICT v1.7 — 은퇴 회고 (docs/OPEN_LIFE_DEV_SPEC.md §5: "결말의 인명·수치·직업·인과 문장마다 저장된 근거가 있어야 한다. 기록이 없으면 그 문장을 생략한다").
 * The last look back is put together from separate things that are written down — the work, the roads not taken, what became of the verdicts, who is beside me, where I live, what I still
 * owe somebody — and from nothing else. No grade, no single number. A life with no big case in it reads to the end like any other.
 *  watch    once a month what has changed is written in one line: S.turn.oe = {s what it was, F:[[month, key, value]]}. months are counted as in open_life.js (year × 12)
 *  compose  facts → sections [{h, L:[{y, t, src}]}]. src names the record a sentence rests on; a sentence without one is a fault (tests/open-end.test.cjs)
 *  last     the evening of the last day: who is really there, the promise that is still open, or nobody. What I choose is the last thing written down (S.finale.last) */
(root=>{'use strict';
const NODE=typeof module!=='undefined'&&module.exports,L=NODE?require('./open_life.js'):root.VerdictOpen,{jong,yearOf,won}=L;
const J={이:['이','가'],은:['은','는'],을:['을','를'],과:['과','와'],으로:['으로','로']},jo=(w,p)=>{w=String(w);const c=w.charCodeAt(w.length-1)-0xAC00,r=c>=0&&c<11172&&c%28===8;return w+J[p][jong(w)&&!(p==='으로'&&r)?0:1]};
const MAX=240;
/* ---- what has changed since last month. now: {post, job, home, wed, kid, mom, dad, miss, to}; first: the life may have begun long before this was written */
function watch(o,now,m,since){const first=!o.s,s=o.s||{},put=(k,v,at=m,b)=>o.F.push(b?[at,k,v,1]:[at,k,v]);
 if(first){put('post',[now.post,now.job],since.post??m,since.post!=null&&since.post<m);if(now.home)put('home',now.home,since.home??m);if(now.wed)put('wed',now.wed,since.wed??m);if(now.kid)put('kid',now.kid,since.kid??m)}
 else{if(now.post!==s.post||now.job!==s.job)put('post',[now.post,now.job]);if(now.home!==s.home&&now.home)put('home',now.home);if(now.wed!==s.wed){if(s.wed)put('part',s.wed);if(now.wed)put('wed',now.wed)}if(now.kid&&!s.kid)put('kid',now.kid);
  for(const k of ['mom','dad'])if(s[k]&&!now[k])put('bye',k);if((now.miss||0)>(s.miss||0)&&s.to&&now.job===s.job)put('miss',s.to)}
 o.s=now;if(o.F.length>MAX){const keep=new Set(['post','wed','part','kid','bye']);const i=o.F.findIndex(f=>!keep.has(f[1]));o.F.splice(i<0?1:i,1)}return o}
const KIND={judge:'판사',pros:'검사',law:'로펌 변호사',solo:'변호사',pub:'국선전담변호사',corp:'회사 변호사',prof:'교수',pol:'국회의원',cons:'재판관'};
const COUNT=['','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열'],times=n=>n<=10?`${COUNT[n]} 번`:`${n}번`;
/* x: {F, rc, ol, near, home, own, net, debt, yr, hm} */
function compose(x){const S=[],add=(h,l)=>{const Q=l.filter(Boolean);if(Q.length)S.push({h,L:Q})},F=x.F.map((f,i)=>({y:yearOf(f[0]),k:f[1],v:f[2],b:f[3],src:'oe:'+i})),of=k=>F.filter(f=>f.k===k);
 /* the work: where it began, every change of trade, and the chair reached last in each */
 {const P=of('post'),T=[];if(x.mil)T.push({y:x.mil-3,t:'법무관으로 3년을 일했다.',src:'now:mil'});P.forEach((f,i)=>{const prev=P[i-1],turn=!prev||prev.v[1]!==f.v[1],lastOf=!P[i+1]||P[i+1].v[1]!==f.v[1];if(!prev)T.push({y:f.y,t:f.b?`이때부터 ${jo(f.v[0],'으로')} 일했다.`:`${jo(f.v[0],'으로')} 첫 출근을 했다.`,src:f.src});else if(turn)T.push({y:f.y,t:`${jo(KIND[prev.v[1]]||prev.v[0],'을')} 그만두고 ${jo(f.v[0],'이')} 됐다.`,src:f.src});else if(lastOf||P.length<=6)T.push({y:f.y,t:`${jo(f.v[0],'이')} 됐다.`,src:f.src})});add('걸어온 자리',T.length>6?[T[0],...T.slice(-5)]:T)}
 /* the roads not taken: only what was offered and answered, or sat for and not given */
 {const G={};for(const f of [...of('no'),...of('miss'),...of('fail')]){const k=f.k+':'+f.v;(G[k]??=[]).push(f)}const got=(v,y)=>of('post').find(p=>p.v[0]===v&&p.y>=y),T=Object.values(G).sort((a,b)=>b.length-a.length||a[0].y-b[0].y).slice(0,4).map(g=>{const f=g[0],n=g.length,late=got(f.v,g.at(-1).y),w=n>1?times(n):'';return {y:f.y,src:g.map(q=>q.src).join(),t:f.k==='no'?`${f.v} 제안을 ${w?w+' ':''}거절했다.`:f.k==='fail'?`${jo(f.v,'이')} 되려고 지원했지만 ${w?w+' ':''}뽑히지 않았다.`:late?`${f.v} 인사에서 ${w?w+' ':''}떨어진 뒤 ${late.y}년에 그 자리에 올랐다.`:`${f.v} 인사에서 ${w?w+' ':''}떨어졌다. 그 자리에는 끝내 오르지 못했다.`}});add('가지 않은 길',T.sort((a,b)=>a.y-b.y))}
 /* after the verdict. Only cases whose truth I was told */
 {const A=x.rc,R=A.filter(r=>!r.sx),W=r=>({judge:'내가 판결한',pros:'내가 재판에 넘긴'}[r.j]||'내가 변호한'),y=r=>yearOf(r.m),s=r=>'rc:'+r.i,T=[];
  const bad=A.filter(r=>['jail','cw','loose'].includes(r.k)||r.x===2),fixed=A.filter(r=>r.x===2),told=fixed.filter(r=>!r.sx),open=R.filter(r=>r.k==='jail'&&r.x!==2).at(-1),loose=R.filter(r=>r.k==='loose').at(-1),free=R.filter(r=>r.k==='free').at(-1);
  if(bad.length>1)T.push({y:y(bad.at(-1)),t:fixed.length?`잘못 끝난 사건 ${bad.length}건 가운데 ${fixed.length}건이 나중에 바로잡혔다.`:`잘못 끝난 사건이 ${bad.length}건 남았다.`,src:bad.map(s).join()});
  if(told.length){const r=told.at(-1);T.push({y:yearOf(r.w||r.m),t:`‘${r.t}’ 사건에서 ${r.n}의 말이 맞았다는 것이 밝혀졌다.`,src:s(r)})}
  if(open)T.push({y:y(open),t:`${W(open)} ‘${open.t}’ 사건의 ${jo(open.n,'은')} 하지 않은 일로 벌을 받았다. 아직 바로잡히지 않았다.`,src:s(open)});
  if(loose)T.push({y:y(loose),t:`‘${loose.t}’ 사건의 ${jo(loose.n,'은')} 한 일이 있는데도 벌을 받지 않았다.`,src:s(loose)});
  if(free&&T.length<3)T.push({y:y(free),t:`‘${free.t}’ 사건의 ${jo(free.n,'은')} 억울함을 벗고 집으로 돌아갔다.`,src:s(free)});const head=bad.length>1?[T.shift()]:[];add(x.judge===false?'사건이 끝난 뒤':'판결이 끝난 뒤',[...head,...T.slice(0,3-head.length).sort((a,b)=>a.y-b.y)])}
 /* what I stood up to (open_born.js) */
 {const T=[];for(const e of x.ol?.E||[])if(e.s==='born'){const f=x.ol.F.filter(f=>e.c.includes(f.i)&&f.k),rep=f.find(f=>f.a==='reported'),res=f.filter(f=>/^result:/.test(f.a)).at(-1);if(rep)T.push({y:yearOf(rep.n),t:rep.x+(res?'. '+res.x:'')+'.',src:'ol:'+rep.i+(res?',ol:'+res.i:'')})}add('맞선 일',T.slice(-3))}
 /* beside me */
 {const T=[];for(const f of F){const n=f.v;if(f.k==='wed')T.push({y:f.y,t:`${jo(n,'과')} 결혼했다.`,src:f.src});if(f.k==='part')T.push({y:f.y,t:`${jo(n,'과')} 헤어졌다.`,src:f.src});if(f.k==='kid')T.push({y:f.y,t:`${jo(n,'이')} 우리 집에 왔다.`,src:f.src});if(f.k==='bye')T.push({y:f.y,t:n==='mom'?'엄마가 돌아가셨다.':'아빠가 돌아가셨다.',src:f.src})}
  const near=(x.near||[]).filter(p=>p.r!=='love'&&p.r!=='mom'&&p.r!=='dad'&&p.v>=75).slice(0,3);if(near.length)T.push({y:x.yr,t:`지금도 ${near.map(p=>p.nm).join(', ')}${jong(near.at(-1).nm)?'과':'와'} 가깝게 지낸다.`,src:'near:'+near.map(p=>p.id).join()});add('곁에 있던 사람',T.length>7?[...T.slice(0,2),...T.slice(-5)]:T)}
 /* the house and the purse, as they are today */
 {const T=[],H=of('home');if(x.home){const h=H.filter(f=>f.v===x.home).at(-1);T.push({y:h?h.y:x.yr,t:h?`이때부터 ${x.home}에 산다.`:`지금은 ${x.home}에 산다.`,src:h?h.src:'now:home'})}if(x.own>1)T.push({y:x.yr,t:`이름으로 된 집이 ${x.own}채다.`,src:'now:own'});if(x.net!=null)T.push({y:x.yr,t:x.net>0?`가진 것을 다 더하면 ${won(Math.round(x.net/100)*100||Math.round(x.net))}이다.`:x.net<0?`가진 것보다 갚을 것이 ${won(-Math.round(x.net))} 더 많다.`:'남은 돈도 빚도 없다.',src:'now:net'});add('사는 곳과 돈',T)}
 /* still owed: promises and money, either way */
 {const T=[];for(const p of owed(x.ol))T.push({y:yearOf(p.n),t:p.t,src:'ol:'+p.f});if(x.debt>0)T.push({y:x.yr,t:`부모님이 나 때문에 진 빚이 ${won(x.debt)} 남았다.`,src:'now:debt'});add('아직 남은 것',T.slice(-4))}
 return S}
/* what is open between somebody and me on the day I stop. e: who it is with, for the last evening */
function owed(ol){const R=[];if(!ol)return R;for(const e of ol.E){const f=ol.F.filter(f=>e.c?.includes(f.i)&&f.k),at=a=>f.filter(x=>x.a===a).at(-1),nm=e.s==='case'?e.v.nm:e.s==='near'?e.w.nm:null,pr=at('promised')||at('admitted'),br=at('broke it')||at('broke');
  if(nm&&br&&!at('owned up')&&!f.some(x=>x.n>=br.n&&['went','kept','came'].includes(x.a)))R.push({n:br.n,f:br.i,e:e.i,nm,t:`${nm}에게 한 약속을 지키지 않았다.`});
  else if(nm&&e.pr&&pr&&!e.end)R.push({n:pr.n,f:pr.i,e:e.i,nm,t:`${nm}에게 가기로 한 약속이 아직 남아 있다.`});
  else if(e.s==='case'&&e.fl&&at('helped file')&&!e.end){const h=at('helped file');R.push({n:h.n,f:h.i,t:`${jo(nm,'은')} 재판을 다시 열어 달라고 신청하고 답을 기다린다.`})}
  else if(e.s==='loan'&&e.lent&&e.left>0&&!['repaid','forgiven','collected','order'].includes(e.end)&&!at('let go'))R.push({n:f.find(x=>x.i===e.lent)?.n??e.n,f:e.lent,loan:e.w.who,t:`{${e.w.who}}에게 빌려준 ${won(e.left)}은 아직 돌아오지 않았다.`})}
 return R.sort((a,b)=>a.n-b.n)}
/* ---- who is there on the last evening: not who ought to be, but who has a reason. Two at most */
function there(ol,near,seed){if(!ol)return [];const done=e=>ol.F.filter(f=>e.c?.includes(f.i)&&f.k&&['kept','came','went','went to the hospital','visited the shop','ate with them','heard out','was heard','was kept company'].includes(f.a)),R=[];
 for(const e of ol.E){const f=done(e).at(-1);if(!f)continue;if(e.s==='near'){const p=near.find(p=>p.id===e.w.who);if(p&&(ol.N?.[p.id]?.T||0)>=3)R.push({id:p.id,nm:p.nm,e:e.i,f:f.i,y:yearOf(f.n),x:f.x,v:p.v+(p.r==='love'?30:0)})}
  else if(e.s==='case'&&e.v.T>=4&&e.end!=='away')R.push({id:e.w.who,nm:e.v.nm,e:e.i,f:f.i,y:yearOf(f.n),x:f.x,v:40+e.v.T*4})}
 const M={};for(const r of R)if(!M[r.id]||r.f>M[r.id].f)M[r.id]=r;return Object.values(M).sort((a,b)=>b.v-a.v||a.f-b.f).filter((r,i,A)=>A.findIndex(q=>q.nm===r.nm)===i).slice(0,2)}
function lastDay(ol,near,seed,job){const A=there(ol,near,seed),P=owed(ol).filter(p=>p.nm&&!A.some(a=>a.nm===p.nm)).at(-1),n=A.map(a=>a.nm);
 return {A,P,t:n.length===2?`짐을 상자 하나에 담고 나왔습니다. 문 앞에 ${jo(n[0],'과')} ${jo(n[1],'이')} 서 있습니다. 둘은 오늘 처음 만난 사이 같습니다.`.replace(' 둘은 오늘 처음 만난 사이 같습니다.',''):n.length?`짐을 상자 하나에 담고 나왔습니다. 문 앞에 ${jo(n[0],'이')} 서 있습니다.`:'짐을 상자 하나에 담고 나왔습니다. 저녁 여섯 시인데 아직 밝습니다.',q:'마지막 퇴근길에 어떻게 할까요?',
  o:[...A.map((a,i)=>({k:'with',i,l:`${jo(a.nm,'과')} 같이 걷는다‖${['care','ask'][i]}`,x:`${jo(a.nm,'이')} 상자를 대신 들었습니다. 걸으면서 ${a.y}년 얘기가 나왔습니다. ${a.x.replace(/다$/,'던')} 때입니다. ${jo(a.nm,'은')} 그날을 나보다 자세히 기억하고 있었습니다.`,s:`마지막 퇴근길을 ${jo(a.nm,'과')} 같이 걸었다.`})),
   ...(P?[{k:'owed',l:`${P.nm}에게 한 약속을 지키러 간다‖goal`,x:`상자를 집에 두고 ${P.nm}에게 전화했습니다. ${yearOf(P.n)}년에 한 약속 얘기를 꺼내자 한참 말이 없었습니다. “지금도 괜찮으세요?” 내가 묻자 날짜를 하나 불러 줬습니다.`,s:`일을 그만둔 날, ${P.nm}에게 한 약속을 지키러 가기로 했다.`}]:[]),
   {k:'alone',l:'혼자 걸어서 집에 간다‖ease',x:'늘 차로 지나던 길을 처음으로 걸었습니다. 한 시간 사십 분이 걸렸습니다. 중간에 빵을 하나 사 먹었습니다.',s:'마지막 퇴근길은 혼자 걸었다.'},
   ...(A.length||P?[]:[{k:'stay',l:'조금 더 앉아 있다가 간다‖check',x:`건물 앞 의자에 앉아 사람들이 나오는 걸 봤습니다. ${job==='judge'?'판결문을 접어 쥔 사람도 있고 웃는 사람도 있었습니다.':'서류 봉투를 든 사람도 있고 웃는 사람도 있었습니다.'} 불이 다 꺼진 뒤에 일어났습니다.`,s:'마지막 날에는 건물 앞에 늦게까지 앉아 있었다.'}])]}}
const api={watch,compose,owed,there,lastDay,times,jo,KIND};if(NODE){module.exports=api;return}
/* ================= on the page ================= */
const T=()=>S.turn,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));
const Ds=()=>root.VerdictDestiny,at=m=>L.ym(2012,3)+m,now=()=>root.VerdictPhone.now();
const names=s=>s.replace(/\{(\w+)\}/g,(_,id)=>root.VerdictMates?.nameOf(id)||'친구');
function snap(){const t=T(),d=t.d,l=root.VerdictLove?.state?.(),k=t.k||{},job=root.VerdictWorkPlay?.job()||'judge';return {post:Ds().post()||'',job,home:root.VerdictMarket?.homeName?.()||'',wed:l?.wed!=null?root.VerdictLove.name():'',kid:k.child?.name||'',mom:!!root.VerdictParents?.momHere(),dad:!!root.VerdictParents?.dadHere(),miss:(d.out||d).miss||0,to:(d.out?Ds().OUT[d.out.k][d.out.r+1]:Ds().BENCH?.[d.rank+1])?.n||''}}
function month(){const t=T();if(!t||t.pre||!t.d||!root.VerdictRun.on()||S.ended)return;const o=t.oe??={F:[]},first=!o.s,l=root.VerdictLove?.state?.(),since=first?{post:t.m-(t.m0||0)>1?Math.max(at(t.m0||0),((t.d.out?.since??t.d.since)||0)*12):null,home:(h=>h?.m!=null?at(h.m):null)(t.w?.homes?.find(h=>h.id===t.w.live)),wed:l?.wed!=null?at(l.wed):null,kid:t.k?.child?.m!=null?at(t.k.child.m):null}:{};watch(o,snap(),now(),since)}
/* answered no to somebody, or asked and not taken: written at the moment it happens (destiny.js, ranks.js, work_play.js) */
const note=(k,v)=>{const t=T();if(!t||t.pre||!v||S.ended)return;(t.oe??={F:[]}).F.push([now(),k,String(v)])};
function facts(){const t=T(),Mk=root.VerdictMarket,w=t.w;return {F:t.oe?.F||[],rc:(t.rc?.L||[]).map(r=>({i:r.i,k:r.k,n:r.n,t:r.t,m:at(r.m1??r.m),j:r.j||'judge',x:r.x,w:r.w1!=null?at(r.w1):null,sx:r.sx||root.VerdictAgain.sexual(r.t)})),ol:t.ol,near:root.VerdictOpenNear?.list?.()||[],home:Mk?.homeName?.()||'',own:(w?.homes||[]).filter(h=>h.d==='buy').length,net:w?Math.round(Mk.net()):null,debt:t.hm?.loan&&!t.hm.loan.end?Math.round(t.hm.loan.n):0,yr:yearOf(now()),judge:!!S.run?.n,mil:t.f?.mil?.done&&!t.f.mil.free?yearOf(at(t.m0||0)):0}}
const sections=()=>{const A=compose(facts());for(const s of A)for(const l of s.L)l.t=names(l.t);const z=S.finale?.last;if(z)A.push({h:'마지막 날',L:[{y:yearOf(now()),t:z.s,src:'last'}]});return A};
const roadHTML=()=>sections().map(s=>`<section><h4>${esc(s.h)}</h4><ol>${s.L.map(l=>`<li><small>${l.y}년</small><span>${esc(l.t)}</span></li>`).join('')}</ol></section>`).join('');
const btn=(a,l)=>`<button class="btn primary full" data-action="${a}">${l}</button>`;
/* the last evening comes first, then the road; either is found again after a reload */
function evening(){const s=S.finale;if(!s)return;if(s.last)return road();const t=T(),z=lastDay(t?.ol,root.VerdictOpenNear?.list?.()||[],t?.d?.seed||1,root.VerdictWorkPlay?.job()||'judge'),f=z.A.map(a=>t.ol.E.find(e=>e.i===a.e)).map(e=>e.s==='case'?root.VerdictOpenCase.card(e,t.ol.at):root.VerdictOpenNear.card(e));
 modal('마지막 퇴근',`<i data-juice="echo" hidden></i>${f.length?`<div class="oe-who">${f.map(c=>`<span>${c.html}<b>${esc(c.n)}</b></span>`).join('')}</div>`:''}<p class="fi-lead">${esc(z.t)}</p><p class="qk-q">${esc(z.q)}</p><div class="qk-opts">${z.o.map((o,i)=>`<button class="qk-opt" style="--i:${i}" data-action="oeWalk" data-i="${i}"><span><span>${esc(o.l)}</span></span></button>`).join('')}</div>`,'<span hidden></span>')}
function walk(i){const s=S.finale;if(!s||s.last)return road();const t=T(),z=lastDay(t?.ol,root.VerdictOpenNear?.list?.()||[],t?.d?.seed||1,root.VerdictWorkPlay?.job()||'judge'),o=z.o[i];if(!o)return;s.last={k:o.k,s:o.s};save();modal('마지막 퇴근',`<i data-juice="echo" hidden></i><blockquote class="t4-excerpt t4-reveal-a">${esc(o.x)}</blockquote>`,btn('oeRoad','지나온 길 ▶'))}
function road(){const h=roadHTML();if(!h)return root.VerdictFinale.people();modal('지나온 길',`<i data-juice="season" hidden></i><div class="oe-road">${h}</div>`,S.finale?.word?btn('finaleOpen','돌아가기 ▶'):btn('finalePeople','그 사람들은 지금 ▶'))}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),f={oeLast:evening,oeWalk:()=>walk(+el.dataset.i),oeRoad:road}[el?.dataset.action];if(!f||el.disabled||!S.ended)return before(e);e.preventDefault();f()};
root.VerdictEnd={...api,month,note,facts,sections,evening,road};
})(typeof window!=='undefined'?window:globalThis);
