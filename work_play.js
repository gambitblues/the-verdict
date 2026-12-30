/* v16 the screens of work.js: the file on the desk, the small thing of the day, the first door and the other doors.
 * One question a card, the chance written on it, and what really happened at the end. The files are the courtroom's own cases
 * (VerdictCurated: written cases and world sheets), so the facts, exhibits and witnesses are the same whoever holds them.
 * S.turn.wk = work.js blank() + {on, cur, by:{job:{n,ok,bad}}, cut:{v,until}, knock, no} */
(root=>{'use strict';
const W=root.VerdictWork,esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,V=()=>root.VerdictCurated,PR=()=>root.VerdictPrologue;
const K=()=>{const w=(T().wk??=W.blank());w.by??={};return w};
const job=()=>Ds()?.out()?.k||'judge',rung=()=>{const d=T()?.d;return d?(d.out?d.out.r:d.rank):0},never=()=>!!T()?.d?.out&&!T().d.left;
const yr=()=>Ds().yr(),yrs=()=>Math.max(0,Math.floor((T().m-(T().m0||0))/12),T().wk?.y0?yr()-T().wk.y0:0),mon=()=>(T().m+2)%12+1;
const J=k=>`<i data-juice="${k}" hidden></i>`,btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,quit='<button class="qk-close" data-action="wkLater">나중에 이어서 하기</button>';
const quote=x=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(x)}</blockquote>`,won=n=>`${Math.round(n).toLocaleString()}만 원`;
const cut=(x,n)=>{x=String(x||'').replace(/\s+/g,' ').trim();if(x.length<=n)return x;const s=x.split(/(?<=[.?!])\s+/);let o=s[0];for(let i=1;i<s.length&&(o+' '+s[i]).length<=n;i++)o+=' '+s[i];return o.length<=n?o:o.slice(0,n-1).trim()+'…'};
const FX=fx=>{const d=Mo().change(T().st,fx);return Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''};

/* ---------- pay ---------- */
const wage=()=>{if(!T()||T().pre)return S.salary;const w=K(),on=w.cut&&w.cut.until>T().m?w.cut.v:0;return S.salary=Math.round(W.payOf(job(),rung(),yrs(),yr(),on)*firmPay())};
/* which tower: real names, and what each pays against the middle of them (real_names.js) */
const RN=()=>root.VerdictReal,firmPay=()=>{const o=T()?.d?.out;return o?.k==='law'&&RN().FIRM[o.firm]?RN().FIRM[o.firm][2]:1},firmP=(p,i)=>Math.max(2,Math.min(94,p+RN().FIRM[i][1]));
function firms(p,r,back){modal('어느 로펌에 지원할까요?',`${J('order')}<p class="fi-lead">이름난 로펌일수록 들어가기 어렵습니다. 이번에는 한 곳에만 지원할 수 있습니다.</p><p class="qk-q">어디에 지원서를 낼까요?</p><div class="qk-opts">${RN().FIRM.map(([n,,m],i)=>opt('wkFirm',i,n,`월급 ${won(Math.round(W.payOf('law',r,T().pre?0:yrs(),T().pre?year0():yr())*m))}`)).join('')}</div>`,back)}
function firmPick(i){if(!RN().FIRM[i])return;if(T().pre)return doorPick(W.FIRST.findIndex(f=>f[0]==='law'),i);move('law',i)}
function fine(w){const k=job(),t=T().d.marks||{},p=W.punish(k,w,t.disc||0);if(p.cut){const c=K().cut,on=c&&c.until>T().m;K().cut={v:Math.max(p.cut,on?c.v:0),until:Math.max(T().m+p.m,on?c.until:0),...(on&&c.bar?{bar:1}:{})}}wage();
 return {...p,say:p.cut===1?`${p.n} ${p.m}개월이에요. 그동안 ${k==='solo'?'사무실 문을 닫아요':'월급이 없어요'}.`:p.cut?`${p.n} ${p.m}개월이에요. 월급의 3분의 1이 깎여요.`:`${p.n}${/[편책]$/.test(p.n)?'을':'를'} 받았어요.`}}
const bar=m=>{K().cut={v:1,until:T().m+m,bar:1};wage()};
const tally=()=>{const k=job();if(k==='judge')return null;const b=K().by[k]||{n:0,ok:0,bad:0};return {n:b.n,right:b.ok,wrong:b.bad,...(k==='pros'?{charged:b.ch||0}:{})}};
const count=(ok,bad)=>{const w=K(),b=w.by[job()]??={n:0,ok:0,bad:0};b.n++;w.n++;if(ok){b.ok++;w.ok++;w.streak++;w.best=Math.max(w.best,w.streak)}else{const half=Math.floor(T().m/6);if(root.VerdictGrowth?.power?.('steady')&&w.streak>1&&w.kept!==half)w.kept=half;else w.streak=0;if(bad)b.bad++}};
function month(){const w=K();for(const x of w.inc||[]){x[1]--;S.cash+=x[0];root.VerdictBook?.line('case',x[0])}if(w.inc)w.inc=w.inc.filter(x=>x[1]>0);if(w.cut&&w.cut.until<=T().m)delete w.cut;w.no=0;wage()}

/* ---------- the file ---------- */
const LAWYER=['law','solo','pub','corp'],isLaw=()=>LAWYER.includes(job());
const VIEW={prof:{go:'학생들과 다시 보는 사건',ask:'학생들에게 사건을 어떻게 설명할까요?',o:[['p','그 일이 있었다고 가르친다‖bold'],['d','그 일이 없었다고 가르친다‖check']]},pol:{go:'억울하다는 편지',ask:'이 사람을 도울까요?',o:[['d','억울하다고 보고 돕는다‖care'],['p','판결이 옳다고 보고 거절한다‖rule']]},cons:{go:'재판을 다시 열어 달라는 요청',ask:'재판을 다시 열까요?',o:[['d','받아들인다'],['p','요청을 거절한다‖rule']]}};
const seed=()=>Ds().state().seed;
/* a long written case, or a short one (short.js) */
const Sh=()=>root.VerdictShort,caseOf=id=>Sh()?.get(id)||V().cases[id],ready=id=>!!Sh()?.has(id)||V().isLoaded(id);
const crimOf=c=>!!c.charge&&!c.decision;
function pool(){const k=job(),y=yr(),A=root.VerdictSheets?.pack?.archetypes||[],a=id=>A.find(x=>x.id===id)||caseOf(id),late=id=>{const x=a(id);if(x.short)return x.since<=y;return root.VerdictEra?.sinceYear?.({id,title:x.title||x.logline,premise:x.premise||x.summary})<=y};
 const L=[...V().ids.filter(id=>!V().cases[id].short),...(Sh()?.ids()||[])].filter(id=>{const c=caseOf(id),cr=crimOf(c);return k==='pros'||k==='pub'?cr:k==='corp'?!cr||/financial|professional/.test(a(id).category||''):k==='pol'||k==='cons'||k==='prof'?cr:true}),now=L.filter(late);return now.length>=12?now:L}
const seenAll=()=>[...CASES.map(c=>c.contentPack?.archetypeId).filter(Boolean),...K().seen];
const heatOf=id=>root.VerdictHeat?.({category:(root.VerdictSheets?.pack?.archetypes||[]).find(a=>a.id===id)?.category||caseOf(id)?.category,title:caseOf(id)?.logline,tag:caseOf(id)?.charge?.name})||1,drawOf=id=>heatOf(id)*(root.VerdictRipple?.load(root.VerdictRipple.desk(id))??1);
const cost=()=>Math.max(2,Mo().trialCost(T().st)-1-(root.VerdictWave?.is()==='u'?1:0));
const names=(c,n)=>{const s=c.sex||{},g=k=>{const x=s[k];if(x)return x;if(k==='B'&&s.AB){const a=g('A');return s.AB==='same'?a:a==='남'?'여':'남'}return W.hash(seed(),'sx',n,k)<.5?'여':'남'},o={_seed:c.id,_sex:{}};
 for(const k of ['A','B','L','W1','W2','W3','W4','W5','W6']){const p=c.profile?.[k]?.age,by=yr()-(p?Math.round((p[0]+p[1])/2):30+Math.floor(W.hash(seed(),'ag',n,k)*35));o._sex[k]=g(k);(o._age??={})[k]=yr()-by;o[k]=VerdictNames.make({gender:g(k),bornYear:by,seed:`${seed()}:${n}:${k}`})}return o};
/* everything on this screen comes from cur = {id,n,...choices}; nothing hidden is stored */
function file(){const w=K(),q=w.cur;if(!q)return null;const c=caseOf(q.id);if(!c||!ready(q.id))return null;
 const t=W.truthOf(q.id,seed()+':'+q.n),nm=names(c,q.n),say=x=>V().fill(W.byT(x,t),nm),tb=W.table(c,t,seed()+':'+q.n),cr=crimOf(c),mine=cr?(isLaw()?'d':'p'):W.hash(seed(),'sd',q.n)<.5?'p':'d';
 const s=root.VerdictSheets?.story?.[q.id],voice=k=>say(s?.[k?'claimB':'claimA']||c.claims?.[k]||''),opened=[...tb.open,...(q.got||[]).map(k=>tb.more.find(x=>x.k===k)).filter(Boolean)];
 const fact=()=>say(root.VerdictMatchPlay?.sheetOf?.({contentPack:{archetypeId:q.id}})?.worlds?.[t]?.act||c.truth?.[t]);
 return {w,q,c,t,nm,say,tb,cr,mine,voice,opened,fact,imp:heatOf(q.id)>=3?5:3,title:cut(say(c.charge?.name&&cr?c.charge.name:c.claim?.what||c.decision?.what||'민사 사건'),30),hook:say(cut(root.VerdictSheets?.hooks?.[q.id]||c.logline||c.summary,130)),part:c.short?c.partial:!!c.partial||!root.VerdictSheets?.cases?.[q.id]&&!c.reasonAcquits}}
const who=(f,side)=>f.cr?side==='p'?'검사':`피고인 ${f.nm.A}`:f.c.decision?side==='p'?`신청인 ${f.nm.A}`:`상대방 ${f.nm.B}`:side==='p'?`원고 ${f.nm.A}`:`피고 ${f.nm.B}`;
/* a face for everybody who speaks: the parties by their age, the prosecutor from the lawyers' pictures */
const NF={m1:18,m2:27,m3:18,f1:18,f2:27,f3:18},faceFor=(f,side)=>{const h=n=>Math.floor(W.hash(seed(),'fc',f.q.n,side)*n);if(side==='p'&&f.cr){const w=W.hash(seed(),'pf',f.q.n)<.4;return `l-${w?'f':'m'}${h(w?8:11)}`};const k=side==='p'?'A':f.cr?'A':'B',a=f.nm._age?.[k]||40,g=(f.nm._sex[k]==='여'?'f':'m')+(a<36?1:a<56?2:3);return `${g}-${h(NF[g])}`};
const voices=(f,own)=>[0,1].map(k=>{const s=k?'d':'p',x=f.voice(k);return x?`<div class="qk-voice"><span class="qk-face ${own===s?'mine':''}"><img src="./art/people/${faceFor(f,s)}.webp" alt=""></span><p><small>${esc(own===s?`내 의뢰인 · ${who(f,s)}`:who(f,s))}</small>“${esc(cut(x,92))}”</p></div>`:''}).join('');
const itemOf=(f,x,fresh)=>`<div class="wk-item ${fresh?'new':''}"><b>${esc(f.say(x.title))}</b>${x.q?`<small>${esc(cut(f.say(x.q),70))}</small>`:''}<p>${x.kind==='say'?`“${esc(cut(f.say(x.text),110))}”`:esc(cut(f.say(x.text).split(/\s+\/\s+/).slice(0,2).join(' / '),130))}</p></div>`;
const opt=(a,i,l,sub='',x='')=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${x}><span><span>${esc(l)}</span>${sub?`<b>${sub}</b>`:''}</span></button>`;
const waiting=()=>{modal('기록을 가져오는 중','<div class="wk-wait" role="status"><i></i><i></i><i></i></div>','<button class="qk-close" data-action="hubGo">돌아가기</button>');return ui.modal};
async function start(){const w=K(),t=T(),k=job();if(t.pre||S.ended||k==='judge'&&w.cut?.v!==1)return;
 if(Sh()&&!Sh().ids().length){const m=waiting();try{await Sh().load();if(ui.modal!==m)return;ui.modal=null}catch{if(ui.modal===m){ui.modal=null;render()}if(w.cur&&!caseOf(w.cur.id))return toast('사건 기록을 받지 못했어요. 인터넷 연결을 확인해 주세요.')}}
 if(w.cut?.v===1)return modal(k==='solo'?'닫힌 사무실':'일을 쉬는 날',`${J('echo')}<p class="fi-lead">${w.cut.until-t.m}달 뒤에 다시 일할 수 있어요.</p>`,btn('hubGo','돌아가기 ▶'));
 if(!w.cur){if(t.ap<cost())return toast('이번 달에는 시간이 모자라요.');const P=pool();if(!P.length)return;w.cur={id:W.pickFile(P,seenAll().filter(id=>P.includes(id)),t.d.seed,w.n+w.seen.length,drawOf),n:w.sn=(w.sn??w.n+w.seen.length)+1};w.seen=[...w.seen,w.cur.id].slice(-260);save()}
 const id=w.cur.id;if(!caseOf(id)){delete w.cur;save();return start()}if(!ready(id)){waiting();const m=ui.modal;try{await V().load(id)}catch{if(ui.modal===m){ui.modal=null;render()}return toast('사건 기록을 받지 못했어요. 인터넷 연결을 확인해 주세요.')}if(ui.modal!==m)return}
 draw()}
function draw(){const f=file();if(!f)return Mo().hub();const {q}=f;return isLaw()?q.effort==null?intake(f):record(f):record(f)}
/* a client at the door */
const feeOf=f=>W.fee(job(),f.imp,T().st.fame,W.hash(seed(),'fee',f.q.n));
const price=n=>Math.round(n*W.WAGE(yr())/10)*10;
function intake(f){const e=feeOf(f),free=job()==='pub'||job()==='corp',ap=T().ap;
 modal(f.title,`${J('witness')}<p class="qk-tag">${job()==='pub'?'새로 맡은 사건':job()==='corp'?'회사에서 온 사건':'새 의뢰'}</p><p class="qk-hook">${esc(f.hook)}</p>${root.VerdictRipple?.brow(f.q.id)||''}${voices(f,f.mine)}${e.a||e.b?`<p class="wk-fee">${e.a?`착수금 <b>${won(price(e.a))}</b>`:''}${e.a&&e.b?' · ':''}${e.b?`이기면 <b>${won(price(e.b))}</b>${e.a?' 더':''}`:''}</p>`:''}
 <div class="qk-opts">${W.EFFORT.map(([k,n,look],i)=>{const c=cost()+1-i;return opt('wkEffort',i,n,`${c*(T().len||3)}일 · ${['사건을 더 조사해서 이기기 쉬워져요','사건을 한 번 더 조사해요','기록만 읽어요. 이기기 어려워져요'][i]}`,c>ap?'disabled':'')}).join('')}${!free&&(f.w.no||0)<2?opt('wkNo',3,'맡지 않는다',e.a?'일을 시작할 때 받는 돈도 없어요':'로펌의 파트너 변호사가 싫어해요'):''}</div>`,quit)}
/* what was agreed at the door is what is paid at the end */
const winFee=(f,deal)=>{const b=f.q.b??price(feeOf(f).b);return deal?Math.round(b/2):b};
function effort(i){const f=file(),e=W.EFFORT[i],c=cost()+1-i;if(!f||f.q.effort!=null||!e||!isLaw()||T().ap<c)return;f.q.effort=i;f.q.left=[2,1,0][i];f.q.got=[];Mo().spend(c,'trial');f.q.b=price(feeOf(f).b);const a=price(feeOf(f).a);if(a){S.cash+=a;f.q.a=a;root.VerdictBook?.line('case',a)}save();draw()}
function refuse(){const w=K();if(!w.cur||w.cur.effort!=null||(w.no||0)>=2)return;w.no=(w.no||0)+1;{const f=file();if(f)root.VerdictAgain?.keep({k:'shut',n:f.nm[f.cr||f.mine==='p'?'A':'B'],t:f.title,f:faceFor(f,f.mine),j:job()})}const L=['사건을 맡지 않겠다고 하자 그 사람이 아직 낮인데도 불을 끄고 문을 닫고 나갔습니다.','명함을 달라기에 줬습니다. 전화가 오지는 않았습니다.','사건을 거절하자 그 사람이 복도에서 한참 전화를 했습니다. 다른 변호사를 찾는 듯했습니다.'],x=L[(w.seen.length+w.no)%3];delete w.cur;const h=FX(job()==='law'?{stress:2,fame:-1}:{stress:-1});save();modal('맡지 않은 사건',`${J('echo')}${quote(x)}${h}`,btn('hubGo','돌아가기 ▶'))}
/* what lies on the table, what may still be asked for, and the decision */
function record(f){const {q,tb,opened}=f,lw=isLaw(),k=job(),reform=W.reform(yr(),mon()),rest=tb.more.filter(x=>!(q.got||[]).includes(x.k)),left=Math.min(q.left??2,rest.length),more=left>0?rest.slice(0,3):[],last=q.got?.at(-1),v=VIEW[k];
 const head=q.got?.length||lw?'':`<p class="qk-tag">${k==='pros'?(q.n%3||!reform?'경찰이 보낸 사건':'중대범죄수사청이 보낸 사건'):lw?'기록':v.go}</p><p class="qk-hook">${esc(f.hook)}</p>${root.VerdictRipple?.brow(f.q.id)||''}${lw?'':voices(f)}`;
 const ask=lw?'사건을 더 알아보려면 뭘 확인할까요?':k==='pros'?reform?'수사한 곳에 다시 조사해 달라고 할 수 있어요':'경찰에 추가 수사를 요청할 수 있어요':'사건을 더 조사할 수 있어요';
 modal(f.title,`${J(last?'evidence':'witness')}${head}<div class="wk-items">${last?itemOf(f,opened.at(-1),true)+opened.slice(0,-1).reverse().map(x=>`<details class="wk-old"><summary>${esc(f.say(x.title))}</summary>${itemOf(f,x)}</details>`).join(''):opened.map(x=>itemOf(f,x)).join('')}</div>${more.length?`<p class="qk-ask">${ask} · ${left}번</p><div class="qk-opts">${more.map((x,i)=>opt('wkLook',i,f.say(x.title),x.kind==='say'?'사건 관계자를 만난다‖ask':'관련 자료를 받아 본다‖check',`data-k="${x.k}"`)).join('')}</div>`:''}`,
  `<div class="t4-stack">${lw||T().ap>=cost()?btn('wkDecide',lw?'어떻게 다툴까 ▶':'결정한다 ▶'):'<button class="btn primary full" disabled data-why="이번 달에는 시간이 모자라요. 다음 달에 이어서 할 수 있어요.">결정한다 ▶</button>'}${quit}</div>`)}
function look(k){const f=file();if(!f)return;const q=f.q,l=q.left??2;if(l<=0||(q.got||[]).includes(k)||!f.tb.more.some(x=>x.k===k)||isLaw()&&q.effort==null)return;(q.got??=[]).push(k);q.left=l-1;save();draw()}
/* ---- the lawyer's way: three, each with its chance ---- */
function ways(f){const L=f.opened,m=W.METHOD(L,f.mine),e=W.EFFORT[f.q.effort][0],p=(method,deal)=>Math.min(95,W.winP({L,mine:f.mine,method,effort:e,law:T().st.law,deal})+(root.VerdictWave?.is()==='o'?5:0)+(root.VerdictYouth?.suits(deal?'deal':method)||0));
 return [['hit',m.bad?`상대편의 ‘${cut(f.say(m.bad.title),22)}’부터 흔든다`:'상대편 증인을 몰아붙인다‖bold',p('hit')],['show',m.good?`우리 쪽에 유리한 ‘${cut(f.say(m.good.title),22)}’부터 내민다`:'의뢰인 말이 맞다고 주장한다‖frank',p('show')],['deal',f.cr?'죄를 인정하고 선처를 구한다‖care':'서로 양보해 합의한다‖ease',p('deal',true)]]}
function decide(){const f=file();if(!f)return;const k=job(),lw=isLaw();if(lw&&f.q.effort==null)return;if(!lw&&T().ap<cost())return toast('이번 달에는 시간이 모자라요. 다음 달에 이어서 할 수 있어요.');
 if(lw)return modal('의뢰인을 어떻게 변호할까요?',`${J('order')}<div class="wk-items slim">${f.opened.map(x=>`<span>${esc(cut(f.say(x.title),18))}</span>`).join('')}</div><div class="qk-opts">${ways(f).map(([m,l,p],i)=>opt('wkWay',i,l,m==='deal'&&(f.q.b??price(feeOf(f).b))?'수고비는 절반이에요':'')).join('')}</div>`,'<button class="qk-close" data-action="wkBack">기록으로 돌아가기</button>');
 const o=k==='pros'?W.CHARGE.map(([v,l])=>[v,l,v==='charge'?f.title:v==='less'?'증거로 확인된 죄만':'재판 없이 사건을 끝낸다']):VIEW[k].o.map(([v,l])=>[v,l,'']);
 modal(k==='pros'?'재판에 넘길까요?':VIEW[k].ask,`${J('order')}<div class="wk-items slim">${f.opened.map(x=>`<span>${esc(cut(f.say(x.title),18))}</span>`).join('')}</div><div class="qk-opts">${o.map(([v,l,s],i)=>opt('wkSay',i,l,s?esc(s):'',`data-v="${v}"`)).join('')}</div>`,'<button class="qk-close" data-action="wkBack">기록으로 돌아가기</button>')}
const pickOf=(L,f)=>L[Math.floor(W.hash(seed(),'tx',f.q.n)*L.length)];
const END={
 win:['재판이 끝나자 의뢰인이 법정 밖에서 벽에 등을 대고 물었습니다. “끝난 거 맞죠?” 맞다고 세 번 말했습니다.','의뢰인이 내 가방을 대신 들겠다고 했습니다. 무거워서 두 걸음 가고 돌려줬습니다.','상대편이 먼저 일어섰습니다. 의뢰인은 앉은 채로 물을 한 잔 다 마셨습니다.','전화로 이겼다고 알리자 의뢰인이 아무 말도 하지 않았습니다. 한 번 더 이겼다고 말하니 우는 소리가 들렸습니다.'],
 lose:['재판에서 지자 의뢰인이 말했습니다. “변호사님 탓 아니에요.” 그 말을 들으니 더 미안했습니다.','법원은 내 주장을 받아들이지 않았습니다. 열두 장짜리 판결문에 내 주장을 다룬 부분은 두 줄뿐이었습니다.','재판에서 지고 상대편과 같은 엘리베이터를 탔습니다. 1층에 도착할 때까지 서로 눈을 마주치지 않았습니다.','재판에서 진 의뢰인이 법정을 나서며 물었습니다. “이제 뭘 하면 돼요?” 다시 재판을 요청할 수 있는 마지막 날짜를 적어 줬습니다.'],
 deal:['양쪽이 서명하면서 합의가 끝났습니다. 아무도 웃거나 울지 않았습니다.','의뢰인이 합의서에 도장을 찍고 한참 들여다보더니 말했습니다. “오늘은 자겠네요.”','합의서 마지막에 ‘서로 연락하지 않는다.’라고 고쳐 썼습니다. 그 문장을 보고 양쪽 다 고개를 끄덕였습니다.'],
 no:['상대가 합의를 거절해 결국 판결을 받았습니다. 결과는 우리가 바란 만큼 좋지 않았습니다.','합의 조건을 세 번 바꿨지만 상대가 세 번 다 거절했습니다. 결국 법원의 판결을 기다리게 됐습니다.'],
 /* a confession is not a settlement: there is nobody to sign across the table */
 mercy:['의뢰인이 잘못을 인정한다고 말하고 피해를 갚은 영수증을 냈습니다. 판사가 영수증 날짜를 한 장씩 확인하고 벌을 줄였습니다.','의뢰인이 외워 온 말을 접고 자기 말로 사과했습니다. 판결문에 ‘잘못을 인정한 점’이라는 줄이 들어갔습니다.','벌이 생각보다 가벼웠습니다. 의뢰인은 법정을 나오며 집에 가는 버스가 아직 있는지 물었습니다.'],
 nomercy:['잘못을 인정했지만 벌은 거의 줄지 않았습니다. 판사는 사과가 너무 늦었다고 했습니다.','의뢰인이 고개를 숙였지만 판결은 검사가 말한 것과 거의 같았습니다. 의뢰인이 물었습니다. “괜히 인정한 거예요?”'],
 confess:['의뢰인은 “제가 했습니다”를 외운 대로 말했습니다. 벌은 가벼웠습니다. 나오는 길에 의뢰인이 한마디도 하지 않았습니다.'],
 lazy:['재판이 끝나고 의뢰인이 내가 읽지 않은 기록을 짚어 물었습니다. “42쪽은 읽으셨어요?”','재판에서 상대편이 내가 기록을 읽으며 놓친 날짜를 짚어 냈습니다.']};
function way(i){const f=file();if(!f||!isLaw()||f.q.effort==null)return;const w=ways(f)[i];if(!w)return;const [m,,p]=w,{q,w:wk}=f,ok=W.hash(seed(),'win',q.n,q.effort,m)*100<p,deal=q.deal=m==='deal',bad=f.mine==='d'?f.t==='did':f.t==='didnt',clean=f.mine==='d'?f.t==='didnt':f.t==='did',lazy=q.effort===2,false_=deal&&f.cr&&f.t==='didnt',right=ok&&!false_;/* an innocent client who was told to admit it has not been won for */
 const b=ok?winFee(f,deal):0;if(b){S.cash+=b;root.VerdictBook?.line('case',b)}count(right,!right);wk.win+=right?1:0;
 const fx={...W.EFFORT[q.effort][4]};fx.stress=(fx.stress||0)+(ok?-2:4);if(false_)fx.stress+=6;fx.fame=right?deal?1:f.imp>=5?6:4:lazy?-4:0;if(ok&&bad&&!deal)fx.stress+=5;if(!ok&&clean)fx.stress+=5;fx.heart=clean?3:0;fx.insight=q.effort===0?3:1;
 const text=pickOf(ok?deal?false_?END.confess:f.cr?END.mercy:END.deal:END.win:deal?f.cr?END.nomercy:END.no:lazy?END.lazy:END.lose,f),after=false_?'의뢰인은 하지 않은 일을 인정했습니다. 내가 권한 말입니다.':deal?'':ok&&bad?f.mine==='d'?'실제로 그 일을 한 사람은 내가 풀어 준 사람이었습니다.':'실제로는 일어나지 않은 일을 근거로 재판에서 이겼습니다.':!ok&&clean?'의뢰인 말이 맞았습니다.':ok&&clean?'의뢰인의 말을 믿은 사람은 한 명뿐이었지만, 그 말은 사실이었습니다.':'';
 finish(f,deal?f.cr?ok?'벌이 가벼워졌습니다':'선처를 받지 못했습니다':ok?'합의했습니다':'합의가 깨졌습니다':ok?f.cr?'무죄입니다':'이겼습니다':f.cr?'유죄입니다':'졌습니다','',right,text,after,fx,b?`<p class="wk-fee">수고비 <b>+${won(b)}</b></p>`:'',right?'verdict':'flip')}
/* ---- a prosecutor's answer; a teacher's, a politician's, a constitutional judge's ---- */
const SAY={
 charge:{A:['법원이 유죄를 선고하자 피해를 신고한 쪽 방청석에서 누군가 두 시간 내내 쥐고 있던 가방끈을 놓았습니다.','법원이 유죄를 선고했습니다. 피고인이 자리에서 일어나 고개를 숙이지도 들지도 않고 나를 한 번 봤습니다.'],C:['법원은 내가 재판에 넘긴 혐의 중 일부만 유죄로 인정했습니다. 내가 쓴 공소장의 절반에 줄이 그어졌습니다.'],F:['내가 재판에 넘긴 사람이 무죄 판결을 받았습니다. 재판에 넘겨진 뒤 여섯 달 동안 회사에 나가지 못했답니다.','법원은 무죄를 선고했습니다. 판결문에는 기록 어디에도 유죄로 볼 근거가 없다는 말이 두 번 나왔습니다.']},
 less:{A:['법원이 유죄를 선고하고 재판장이 드물게 칭찬까지 했습니다. “공소장이 정확합니다.”'],B:['더 가벼운 죄로 재판에 넘겨 유죄가 나왔지만 벌은 가벼웠습니다. 신고한 쪽에서 물었습니다. “왜 원래 죄로 재판에 넘기지 않으셨어요?”'],C:['재판에서 양쪽이 한참 다퉜지만, 애초에 재판에 넘기지 않아도 될 사건이었습니다.'],F:['더 가벼운 죄로 재판에 넘겼지만 법원은 무죄를 선고했습니다. 죄를 가볍게 바꾸면 유죄가 나올 거라고 잘못 판단했습니다.']},
 drop:{A:['재판에 넘기지 않겠다는 통지서를 받은 사람이 찾아왔습니다. 문 앞에서 말없이 절을 하고 갔습니다.','재판에 넘기지 않고 사건을 끝냈습니다. 그날 저녁 그 집 가게에 다시 불이 켜졌다고 경찰이 알려 줬습니다.'],C:['재판에 넘기지 않기로 하자 신고한 쪽에서 다시 검토해 달라며 이의신청서를 냈습니다. 손으로 쓴 네 장이었습니다.'],F:['재판에 넘기지 않겠다는 통지서를 신고한 사람이 접어서 도로 놓고 갔습니다. “제가 뭘 더 보여 드려야 했어요?”','내가 재판에 넘기지 않은 사람이 석 달 뒤 같은 일로 다시 붙잡혔습니다. 이번 피해자는 다른 사람이었습니다.']}};
const VSAY={prof:[['내 설명을 들은 학생들이 필기를 멈추고 기록을 다시 폈습니다. 한 학생이 “저도 그렇게 봤어요.” 하자 옆 학생이 “저는 설명을 듣고 생각이 바뀌었어요.” 했습니다.'],['두 주 뒤 한 학생이 내 설명이 틀렸다는 걸 보여 주는 기록 한 장을 들고 왔습니다. 다음 수업에서 그 기록부터 읽었습니다.']],
 pol:[['내가 직접 답장을 쓴 편지의 주인공이 의원실에 왔습니다. 말없이 한참 앉아 있다가 물었습니다. “답장은 직접 쓰신 거예요?”'],['보좌관이 펼쳐 놓은 신문 기사를 읽고 내가 사건을 정반대로 판단했다는 걸 알았습니다.']],
 cons:[['아홉 명 중 일곱 명이 나와 같은 의견에 손을 들었습니다. 결정에 확신이 있어 결정문은 네 장으로 짧게 썼습니다.'],['여섯 달 뒤 내 판단을 다시 검토해야 할 새 증거가 나왔습니다. 당시 결정문에는 내 이름이 맨 앞에 적혀 있었습니다.']]};
function say(v){const f=file(),k=job();if(!f||isLaw()||k==='judge'||T().ap<cost())return;Mo().spend(cost(),'trial');let g;
 if(k==='pros'){g=W.judged(v,f.t,f.part);if(!g)return;f.q.said=v;const ok='AS'.includes(g);count(ok,g==='F');if(g==='F'&&v!=='drop'){const b=K().by.pros;b.ch=(b.ch||0)+1}/* charged somebody who had not done it */const fx={A:{fame:3,insight:4,law:3,stress:2},B:{law:3,insight:2,stress:4},C:{insight:2,stress:6},F:{fame:-3,insight:3,stress:11}}[g];
  return finish(f,{charge:'재판에 넘겼습니다',less:'더 가벼운 죄로 재판에 넘겼습니다',drop:'재판에 넘기지 않았습니다'}[v],{A:'맞게 봤어요',B:'실제보다 죄를 가볍게 봤어요',C:'반쯤 맞았어요',F:'잘못 봤어요'}[g],ok,pickOf(SAY[v][g]||SAY[v].A,f),'',fx,'',ok?'verdict':'flip')}
 const did=f.t==='did'||f.t==='reason'&&f.part,ok=(v==='p')===did;count(ok,!ok);
 finish(f,VIEW[k].o.find(o=>o[0]===v)[1].replace(/^.*\. /,''),ok?'맞게 봤어요':'잘못 봤어요',ok,pickOf(VSAY[k][ok?0:1],f),'',ok?{law:3,insight:3,fame:k==='pol'?6:2,stress:2}:{insight:3,stress:7,fame:k==='pol'?-4:-1},'',ok?'verdict':'flip')}
/* what the seal says */
const SEAL={'재판에 넘겼습니다':'기소','더 가벼운 죄로 재판에 넘겼습니다':'기소','재판에 넘기지 않았습니다':'불기소'};
/* the person of the case is remembered (again.js): for a client, how it ended for them; for a prosecutor, whether the right one was charged */
function keepOne(f,ok){const A=root.VerdictAgain,k=job();if(!A||f.q.deal||!'law solo pub corp pros'.includes(k)||f.t==='reason')return;const did=f.t==='did';let kind=null,side='A';
 if(k==='pros'){const v=f.q.said;kind=v==='drop'?did?'loose':'free':did?'did':null}else if(f.cr)kind=f.mine!=='d'?null:did?ok?'loose':null:ok?'free':'jail';else{side=f.mine==='d'?'B':'A';const clean=side==='B'?!did:did;kind=clean?ok?'cr':'cw':null}
 if(!kind)return;if(f.c.victimless&&['did','loose'].includes(kind))return;A.keep({k:kind,h:f.cr?A.harm(f.c.charge?.name||''):'',n:f.nm[side],t:f.title,f:faceFor(f,f.cr||side==='B'?'d':'p'),j:k,o:['jail','did'].includes(kind)?(f.imp>=5?150:24)+Math.floor(W.hash(seed(),'tm',f.q.n)*36):0})}
/* what the court then said, 1 guilty (or for the plaintiff), .5 in part, -1 not; and what that set moving (ripple.js) */
function ripple(f,ok){const k=job(),R=root.VerdictRipple;if(!R||!(isLaw()||k==='pros')||f.q.said==='drop')return '';/* no court ever spoke */const v=f.q.said,g=k==='pros'?W.judged(v,f.t,f.part):'',side=k==='pros'?v==='drop'||g==='F'?-1:v==='charge'&&g==='A'?1:.5:f.q.deal&&ok?.5:(f.mine==='p')===ok?1:-1;return R.other(f.q.id,side)}
function finish(f,title,tag,ok,text,after,fx,extra,j){const w=K();w.log=[...w.log,[f.q.id,job(),ok?1:0,T().m]].slice(-60);keepOne(f,ok);delete w.cur;const lv=Mo().change(T().st,fx),truth=f.fact(),rp=ripple(f,ok);if(ok&&w.streak&&w.streak%5===0)root.VerdictCircle?.note(`${isLaw()?'다섯 사건을 연달아 이긴 날':'다섯 사건을 연달아 맞게 판단한 날'}`);Mo().check?.();save();
 modal(title,`${J(j)}${job()==='pros'?`<div class="j-stamped"><span class="j-stamp seal">${esc(SEAL[title]||'판결')}</span></div>`:''}${quote(text)}<p class="qk-tag ${ok?'good':'bad'}">${esc(tag)}</p><div class="cr-truth-panel"><h4>그날 실제로 있었던 일</h4><p>${esc(cut(truth,230))}</p>${after?`<p class="cr-verdictline"><b>${esc(after)}</b></p>`:''}</div>${rp}${extra}<p class="mo-fx">${Mo().FXhtml(lv)}</p>`,`<div class="t4-stack">${w.cur||T().ap<cost()?'':btn('wkGo',`다음 사건 · ${cost()*(T().len||3)}일 ▶`)+`<p class="se-note">${T().ap-cost()>0?`끝나면 ${(T().ap-cost())*(T().len||3)}일 남아요`:'이번 달 마지막 일이 돼요'}</p>`}<button class="${T().ap<cost()?'btn primary full':'qk-close'}" data-action="hubGo">돌아가기${T().ap<cost()?' ▶':''}</button></div>`)}

/* ---------- the small thing of the day ---------- */
const deskAt=()=>{const w=K(),k=job(),L=W.DESK[k],s=w.sc[k]||[],left=L.map((_,i)=>i).filter(i=>!s.includes(i));return left.length?left[Math.floor(W.hash(seed(),'dk',k,s.length)*left.length)]:null};
const deskOpen=()=>!K().cut&&(job()!=='judge'||W.hash(seed(),'dt',T().m)<.3)&&(deskAt()!=null||T().m-(K().deskEnd??-99)>=20);
function desk(){const t=T();if(t.ap<1||t.done.desk||!deskOpen())return;const w=K(),k=job();if(deskAt()==null)w.sc[k]=[];const i=deskAt(),s=W.DESK[k][i];ui.act='desk:'+i;
 modal(k==='judge'?'오늘의 당직':'오늘 책상 위',`${J('witness')}<p class="fi-lead">${esc(s[0])}</p><div class="qk-opts">${s.slice(1).map((o,i)=>opt('wkDesk',i,o[0])).join('')}</div>`,'<button class="qk-close" data-action="dismiss">나중에</button>')}
function deskPick(n){const t=T(),w=K(),k=job(),i=+String(ui.act||'').split(':')[1],o=W.DESK[k][i]?.[n+1];if(!o||t.ap<1||t.done.desk)return;ui.act=null;(w.sc[k]??=[]).push(i);if(w.sc[k].length>=W.DESK[k].length)w.deskEnd=t.m;t.done.desk=1;Mo().spend(1,'trial');if(o[3]?.pay)(w.inc??=[]).push([o[3].pay,o[3].n]);const h=FX(o[2]);save();
 modal(o[0],`${J('echo')}${quote(o[1])}${h}`,btn('hubGo','돌아가기 ▶'))}

/* ---------- the first door ---------- */
const year0=()=>2005+Math.floor(PR().way(T().f).end/2),waitFor=y=>{let k=0;while(k<Math.max(W.needYears(y+k),T().f.way===2?3:0))k++;return k},SHUT=()=>T().f.way===2||W.needYears(year0())>0&&year0()!==2013;
const YESDOOR={judge:'서류 심사에 합격했다는 전화가 왔습니다. 면접만 남았답니다.',pros:'검사 합격자 명단 가운데쯤에 내 이름이 있었습니다. 엄마가 “그럼 이제 사람 잡으러 다니는 거야?” 하고 물어 책상에 앉아 일할 거라고 했습니다.',law:'로펌 대표가 악수하며 손목시계를 봤습니다. “월요일 일곱 시에 봅시다.” 월요일 아침 일곱 시에 출근해 저녁 일곱 시에도 일하고 있었습니다.',pub:'법원에서 여섯 명이 같이 쓰는 사무실 열쇠를 받았습니다. 첫날부터 책상에 사건 기록 스물네 권이 놓여 있었습니다.',solo:'지하철역에서 7분 거리인 건물 3층에 사무실을 열었는데 엘리베이터가 없습니다. 엄마가 계단으로 들고 올라온 간판은 글씨가 조금 비뚤었지만 그대로 달았습니다.'};
const NODOOR=['합격자 명단을 두 번 읽었지만 내 이름은 없었습니다. 재하가 전화했는데 아무 말도 하지 않아 숨소리만 들렸습니다.','‘아쉽게도’로 시작하는 불합격 문자가 왔습니다.','합격을 알리는 전화가 오지 않았습니다. 저녁 여섯 시가 돼서야 구두를 벗었습니다.'];
/* nobody may be left without a door: once the three offices have all said no, one of them still takes a trainee */
const trained=()=>['pros','law','pub'].every(k=>T().f.nodoor?.[k]);
function door(){const t=T(),f=t.f,no=f.nodoor??={},shut=SHUT(),y=year0(),st=t.st;
 modal('첫 명함',`${J('season')}<p class="fi-lead">${f.way===2?'변호사 자격증이 나왔습니다.':'연수원을 마쳤습니다.'} 어떤 일을 시작할까요?</p><div class="qk-opts">${W.FIRST.map(([k,n,s],i)=>{const cl=k==='judge'&&shut,green=k==='solo'&&f.way===2,held=green&&!trained();return opt('wkDoor',i,n,cl?`${waitFor(y)}년 일한 뒤부터 지원할 수 있어요`:held?'6개월 실무수습을 마쳐야 열 수 있어요':no[k]?'이번에는 떨어졌어요':`${green?'수습 6개월을 마치고 열어요 · ':k==='solo'?'바로 열 수 있어요 · ':''}월급 ${won(W.payOf(k,0,0,y))}${k==='solo'?' + 수임료':''}<br>${s}`,cl||held||no[k]?'disabled':'')}).join('')}</div>`,'<span hidden></span>')}
function doorPick(i,firm){const t=T(),f=t.f,k=W.FIRST[i]?.[0];if(!t.pre||f.door||!k||f.nodoor?.[k]||k==='judge'&&SHUT()||k==='solo'&&f.way===2&&!trained()||!PR().isLast(t.pre.t,f))return;let p=Math.min(95,W.firstP(k,t.st,f)+(k==='solo'?0:root.VerdictMoot?.bonus(k)||0));if(k==='law'){if(firm==null)return firms(p,0,`<button class="qk-close" data-action="wkDoors0">다른 직업을 고른다</button>`);p=firmP(p,firm);}const ok=W.hash(t.pre.seed||1,'door',k)*100<p;
 if(!ok){(f.nodoor??={})[k]=1;const h=FX({stress:6});save();return modal('이번에는 떨어졌습니다',`${J('flip')}<p class="qk-tag bad">불합격</p>${quote(NODOOR[i%3])}${h}`,btn('wkDoors0','다른 직업을 고른다 ▶'))}
 f.door=k;if(k==='law')f.firm=firm;f.job={pub:1,pros:2,law:3,solo:4}[k]||0;save();modal({judge:'서류 합격',pros:'최종 합격',law:'첫 악수',pub:'열쇠 하나',solo:'3층, 엘리베이터 없음'}[k],`${J('verdict')}${k==='law'?`<p class="qk-tag">${esc(RN().firmName(firm))}</p>`:''}${quote(YESDOOR[k])}`,k==='judge'?btn('hubGo','면접을 보러 간다 ▶'):btn('robe',`${year0()}년 ${root.VerdictMonth.startMonth()}월, 첫 출근 ▶`))}
/* ---------- the other doors, once a year ---------- */
const xD=()=>({...Ds().x(),job:job(),yrs:yrs(),green:T().f.way===2&&T().m-(T().m0||0)<6,need:Math.max(W.needYears(yr()),T().f.way===2?3:0),rate:(()=>{const b=tally();return b?.n>=4?b.right/b.n-.4:0})(),rank:rung()});
const nextYear=()=>K().knock===yr();
function doors(){const L=Ds().doors(xD()),used=nextYear();
 modal('다른 길',`${J('echo')}${root.VerdictWave?`<button type="button" class="bk-open" data-action="bzBoard"><small>${root.VerdictWave.has()?'지금 하는 일은 어떤가요?':'법률 지식을 살려 차리는 회사'}</small><b>${root.VerdictWave.has()?'내 회사 보기':'내 회사를 차린다'} ›</b></button>`:''}<p class="fi-lead">지금은 ${esc(Ds().post())}, 월급 ${won(wage())}${K().cut?` (${K().cut.v===1?'정직 중':'감봉 중'})`:''}.</p>${used?'<p class="small ca-tip">올해는 이미 한 번 지원했어요. 내년에 다시 지원할 수 있어요.</p>':''}<div class="qk-opts">${L.map((o,i)=>opt('wkMove',i,o.n,K().cut?.bar?`${K().cut.until-T().m}달 뒤에 지원할 수 있어요`:o.wait?`${o.wait}년 더 일하면 지원할 수 있어요`:`${o.p>=100?'바로 할 수 있어요 · ':''}월급 ${won(W.payOf(o.k,o.r,yrs(),yr()))}${o.k==='solo'?' + 수임료':''}<br>${o.say}`,`data-k="${o.k}" ${o.wait||used||K().cut?.bar?'disabled':''}`)).join('')}</div>`,'<button class="btn outline full" data-action="hubGo">그대로 있는다</button>')}
const CAME={judge:'판사가 되어 받은 법복은 품이 조금 컸습니다. 판사석에 앉아 보니 예전에 내가 서던 자리가 아주 가까웠습니다.',pros:'검사 사무실 책상에 전화기가 두 대 있습니다. 한 대는 경찰과 통화할 때 쓰고, 다른 한 대는 아직 한 번도 울린 적이 없답니다.',law:'첫날 노트북 두 대와 헬스장 회원권을 받았습니다. 헬스장은 한 번도 못 갔습니다.',solo:'사무실을 열었는데 전화가 한 통도 오지 않았습니다. 고장인가 싶어 내 번호로 걸어 보니 잘됐습니다.',pub:'첫날 접견실에서 피고인이 물었습니다. “정말 제 변호사세요?” 그렇다고 했습니다. 그 말이 좋았습니다.',corp:'사원증을 목에 걸고 일한 첫날, 여섯 시가 되자 사람들이 퇴근하려고 일어섰습니다. 아직 해가 떠 있어 한참 창밖을 봤습니다.',prof:'연구실 책장이 비어 있었습니다. 첫 강의가 끝나고 학생 하나가 남아서 물었습니다. “다음 주에도 오세요?”',cons:'첫 출근 날 둥근 탁자에 의자가 아홉 개 놓여 있었습니다. 나를 맞으려고 나머지 여덟 명이 일어서서 기다리고 있었습니다.',pol:'직함 없이 이름만 크게 넣은 명함을 시장에서 삼백 장 돌렸습니다. 그중 마흔 장은 바닥에 버려져 있어 주웠습니다.'};
function move(k,firm){const o=Ds().doors(xD()).find(o=>o.k===k),d=T().d;if(!o||o.wait||nextYear()||K().cut?.bar)return;if(k==='law'){if(firm==null)return firms(o.p,o.r,'<button class="qk-close" data-action="wkDoors">다른 직업을 고른다</button>');o.p=firmP(o.p,firm)}const w=K();w.knock=yr();const ok=W.hash(d.seed,'mv',k,yr())*100<o.p;
 if(!ok){const h=FX({stress:6,insight:1});save();return modal('이번에는 떨어졌습니다',`${J('flip')}<p class="qk-tag bad">불합격</p>${quote(NODOOR[yr()%3])}${h}`,btn('hubGo','하던 일로 돌아간다 ▶'))}
 w.on=1;Ds().go(k,o.r,false,firm);wage();const h=FX({stress:-4,insight:2});root.VerdictCircle?.note(`${Ds().post()} 첫 출근 날`);save();modal(Ds().post(),`${J('verdict')}${root.VerdictCard?.fresh()||''}${quote(CAME[k])}<p class="wk-fee">월급 <b>${won(wage())}</b></p>${h}`,btn('hubGo','첫 출근 ▶'))}
/* the new career begins (month.js putOn) */
function begin(k){const w=K();w.on=1;if(k!=='judge'){Ds().go(k,0,true,T().f.firm)}if(T().ts||root.VerdictTies)(T().ts??={v:[30,30,30],owe:[0,0,0],done:[],at:{},m:{}}).f0={k,firm:k==='law'?T().f.firm??null:null};wage()}

/* ---------- others speak to me by what I am ---------- */
const CALL={judge:'판사',pros:'검사',law:'변호사',solo:'변호사',pub:'변호사',corp:'변호사',prof:'교수'},CLOSED={pol:'의원',cons:'재판관'};
const OTHER=/(?<=(?:부장|배석|막내|옆|동료|일하는|재판하는|재판한|참여한|쓰던|살던|퇴직한|사람|동기|쓴|옆방|담당|높은|젊은|선배|신입|다른|새로 온|전임|단독|재판장|그|경력|지방법원|고등법원|고법) ?)판사|판사(?= 셋|가 앉는|가 망치| 인형)/g;
function tr(h){const k=job();if(k==='judge'||typeof h!=='string'||ui.asJudge||!/판사|집무실|배석|법복/.test(h))return h;let x=h.replace(OTHER,'\u0001');
 x=CALL[k]?x.replace(/판사(?!석|실)/g,CALL[k]).replace(/판결 (\d+)번/g,'사건 $1번'):x.replace(/판사님/g,CLOSED[k]+'님').replace(/판사(?!석|실)(가|는|를|와|라|예요|야|여서|였)?/g,(_,p)=>CLOSED[k]+({'가':'이','는':'은','를':'을','와':'과','라':'이라','예요':'이에요','야':'이야','여서':'이어서','였':'이었'}[p]||''));
 return x.replace(/\u0001/g,'판사').replace(/집무실/g,'사무실').replace(/배석판사들/g,'후배들').replace(/배석판사/g,'후배').replace(/배석이/g,'후배가').replace(/배석은/g,'후배는').replace(/배석을/g,'후배를').replace(/배석과/g,'후배와').replace(/배석/g,'후배').replace(/법복/g,'정장')}
/* 검찰청 closed on 2 October 2026 and 공소청 took its place: the name of the year, wherever a scene says it */
const named=h=>typeof h!=='string'||!/검찰청/.test(h)||!T()||T().pre||T().m<175?h:h.replace(/고등검찰청/g,'광역공소청').replace(/대검찰청|검찰청/g,'공소청');
const raw=modal;modal=function(t,b,f){[t,b,f]=[t,b,f].map(named);return T()?.d?.out&&!T().pre?raw(tr(t),tr(b),tr(f)):raw(t,b,f)};

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+el?.dataset.i,g={wkGo:start,wkEffort:()=>effort(i),wkNo:refuse,wkLook:()=>look(el.dataset.k),wkDecide:decide,wkBack:draw,wkWay:()=>way(i),wkSay:()=>say(el.dataset.v),wkLater:()=>Mo().hub(),wkDeskGo:desk,wkDesk:()=>deskPick(i),wkDoor:()=>doorPick(i),wkFirm:()=>firmPick(i),wkDoors0:door,wkDoors:doors,wkMove:()=>move(el.dataset.k)}[a];
 if(g){e.preventDefault();g();return}return before(e)};
const score=()=>{const x=tally();return [isLaw()?'이긴 사건':'맞게 결정',`${x.right} / ${x.n}`]};
/* a short case left open on a judge's desk before v16.2 goes back to the docket, to be heard as a trial */
const old=()=>{const w=S.turn?.wk;if(w?.cur&&!T().pre&&job()==='judge'){const id=w.cur.id;delete w.cur;w.seen=(w.seen||[]).filter(x=>x!==id)}};
root.VerdictWorkPlay={bar,old,offer:k=>W.payOf(k,0,yrs(),yr()),score,job,rung,never,wage,fine,tally,month,begin,door,doors,start,cost,deskOpen,file,tr,state:()=>K(),seen:()=>S.turn?.wk?.seen||[],card:()=>W.JOB[job()]};
})(typeof window!=='undefined'?window:globalThis);
