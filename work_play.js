/* v16 the screens of work.js: the file on the desk, the small thing of the day, the first door and the other doors.
 * One question a card, the chance written on it, and what really happened at the end. The files are the courtroom's own cases
 * (VerdictCurated: written cases and world sheets), so the facts, exhibits and witnesses are the same whoever holds them.
 * S.turn.wk = work.js blank() + {on, cur, by:{job:{n,ok,bad}}, cut:{v,until}, knock, no} */
(root=>{'use strict';
const W=root.VerdictWork,esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const T=()=>S.turn,Mo=()=>root.VerdictMonth,Ds=()=>root.VerdictDestiny,V=()=>root.VerdictCurated,PR=()=>root.VerdictPrologue;
const K=()=>{const w=(T().wk??=W.blank());w.by??={};return w};
const job=()=>Ds()?.out()?.k||'judge',rung=()=>{const d=T()?.d;return d?(d.out?d.out.r:d.rank):0},never=()=>!!T()?.d?.out&&!T().d.left;
const yr=()=>Ds().yr(),y0=()=>2012+Math.floor(((T().m0||0)+2)/12),yrs=()=>Math.max(0,Math.floor((T().m-(T().m0||0))/12),T().wk?.y0?yr()-T().wk.y0:0),mon=()=>(T().m+2)%12+1;
const J=k=>`<i data-juice="${k}" hidden></i>`,btn=(a,l,x='')=>`<button class="btn primary full" data-action="${a}" ${x}>${l}</button>`,quit='<button class="qk-close" data-action="wkLater">나중에 이어서 하기</button>';
const quote=x=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(x)}</blockquote>`,won=n=>`${Math.round(n).toLocaleString()}만 원`;
const cut=(x,n)=>{x=String(x||'').replace(/\s+/g,' ').trim();if(x.length<=n)return x;const s=x.split(/(?<=[.?!])\s+/);let o=s[0];for(let i=1;i<s.length&&(o+' '+s[i]).length<=n;i++)o+=' '+s[i];return o.length<=n?o:o.slice(0,n-1).trim()+'…'};
const FX=fx=>{const d=Mo().change(T().st,fx);return Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''};

/* ---------- pay ---------- */
const wage=()=>{if(!T()||T().pre)return S.salary;const w=K(),on=w.cut&&w.cut.until>T().m?w.cut.v:0;return S.salary=W.payOf(job(),rung(),yrs(),yr(),on)};
function fine(w){const k=job(),t=T().d.marks||{},p=W.punish(k,w,t.disc||0);if(p.cut)K().cut={v:p.cut,until:T().m+p.m};wage();
 return {...p,say:p.cut===1?`${p.n} ${p.m}개월이에요. 그동안 ${k==='solo'?'사무실 문을 닫아요':'월급이 없어요'}.`:p.cut?`${p.n} ${p.m}개월이에요. 월급의 3분의 1이 깎여요.`:`${p.n}${/[편책]$/.test(p.n)?'을':'를'} 받았어요.`}}
const tally=()=>{const k=job();if(k==='judge')return null;const b=K().by[k]||{n:0,ok:0,bad:0};return {n:b.n,right:b.ok,wrong:b.bad}};
const count=(ok,bad)=>{const w=K(),b=w.by[job()]??={n:0,ok:0,bad:0};b.n++;w.n++;if(ok){b.ok++;w.ok++;w.streak++;w.best=Math.max(w.best,w.streak)}else{w.streak=0;if(bad)b.bad++}};
function month(){const w=K();if(w.cut&&w.cut.until<=T().m)delete w.cut;w.no=0;wage()}

/* ---------- the file ---------- */
const LAWYER=['law','solo','pub','corp'],isLaw=()=>LAWYER.includes(job());
const VIEW={judge:{go:'짧은 재판',ask:'어떻게 판결할까요?'},prof:{go:'학생들과 다시 보는 사건',ask:'이 사건, 어떻게 봐야 할까요?',o:[['p','그 일은 있었다고 가르친다'],['d','그 일은 없었다고 가르친다']]},pol:{go:'억울하다는 편지',ask:'이 사람을 도울까요?',o:[['d','억울한 사람이다. 나서서 돕는다'],['p','재판이 맞았다. 돌려보낸다']]},cons:{go:'재판을 다시 봐 달라는 청구',ask:'청구를 받아들일까요?',o:[['d','받아들인다'],['p','받아들이지 않는다']]}};
const seed=()=>Ds().state().seed;
/* a long written case, or a short one (short.js) */
const Sh=()=>root.VerdictShort,caseOf=id=>Sh()?.get(id)||V().cases[id],ready=id=>!!Sh()?.has(id)||V().isLoaded(id);
const crimOf=c=>!!c.charge&&!c.decision;
function pool(){const k=job(),y=yr(),A=root.VerdictSheets?.pack?.archetypes||[],a=id=>A.find(x=>x.id===id)||caseOf(id),late=id=>{const x=a(id);if(x.short)return x.since<=y;return root.VerdictEra?.sinceYear?.({id,title:x.title||x.logline,premise:x.premise||x.summary})<=y};
 const L=[...(k==='judge'?[]:V().ids),...(Sh()?.ids()||[])].filter(id=>{const c=caseOf(id),cr=crimOf(c);return k==='pros'||k==='pub'?cr:k==='corp'?!cr||/financial|professional/.test(a(id).category||''):k==='pol'||k==='cons'||k==='prof'?cr:true}),now=L.filter(late);return now.length>=12?now:L}
const seenAll=()=>[...CASES.map(c=>c.contentPack?.archetypeId).filter(Boolean),...K().seen];
const heatOf=id=>root.VerdictHeat?.({category:(root.VerdictSheets?.pack?.archetypes||[]).find(a=>a.id===id)?.category||caseOf(id)?.category,title:caseOf(id)?.logline,tag:caseOf(id)?.charge?.name})||1;
const cost=()=>Math.max(2,Mo().trialCost(T().st)-1-(root.VerdictWave?.is()==='u'?1:0));   // a judge's short trial costs the same
const names=(c,n)=>{const s=c.sex||{},g=k=>{const x=s[k];if(x)return x;if(k==='B'&&s.AB){const a=g('A');return s.AB==='same'?a:a==='남'?'여':'남'}return W.hash(seed(),'sx',n,k)<.5?'여':'남'},o={_seed:c.id,_sex:{}};
 for(const k of ['A','B','L','W1','W2','W3','W4','W5','W6']){const p=c.profile?.[k]?.age,by=yr()-(p?Math.round((p[0]+p[1])/2):30+Math.floor(W.hash(seed(),'ag',n,k)*35));o._sex[k]=g(k);(o._age??={})[k]=yr()-by;o[k]=VerdictNames.make({gender:g(k),bornYear:by,seed:`${seed()}:${n}:${k}`})}return o};
/* everything on this screen comes from cur = {id,n,...choices}; nothing hidden is stored */
function file(){const w=K(),q=w.cur;if(!q)return null;const c=caseOf(q.id);if(!c||!ready(q.id))return null;
 const k_=job(),t=W.truthOf(q.id,seed()+':'+q.n),nm=names(c,q.n),say=x=>V().fill(W.byT(x,t),nm),tb=W.table(c,t,seed()+':'+q.n),cr=crimOf(c),mine=k_==='judge'?null:cr?(isLaw()?'d':'p'):W.hash(seed(),'sd',q.n)<.5?'p':'d';
 const s=root.VerdictSheets?.story?.[q.id],voice=k=>say(s?.[k?'claimB':'claimA']||c.claims?.[k]||''),opened=[...tb.open,...(q.got||[]).map(k=>tb.more.find(x=>x.k===k)).filter(Boolean)];
 const fact=()=>say(root.VerdictMatchPlay?.sheetOf?.({contentPack:{archetypeId:q.id}})?.worlds?.[t]?.act||c.truth?.[t]);
 return {w,q,c,t,nm,say,tb,cr,mine,voice,opened,fact,imp:heatOf(q.id)>=3?5:3,title:cut(say(c.charge?.name&&cr?c.charge.name:c.claim?.what||c.decision?.what||'민사 사건'),30),hook:say(cut(root.VerdictSheets?.hooks?.[q.id]||c.logline||c.summary,130)),part:c.short?c.partial:!!c.partial||!root.VerdictSheets?.cases?.[q.id]&&!c.reasonAcquits}}
const who=(f,side)=>f.cr?side==='p'?'검사':`피고인 ${f.nm.A}`:f.c.decision?side==='p'?`신청인 ${f.nm.A}`:`상대방 ${f.nm.B}`:side==='p'?`원고 ${f.nm.A}`:`피고 ${f.nm.B}`;
/* a face for everybody who speaks: the parties by their age, the prosecutor from the lawyers' pictures */
const NF={m1:18,m2:18,m3:18,f1:9,f2:9,f3:18},faceFor=(f,side)=>{const h=n=>Math.floor(W.hash(seed(),'fc',f.q.n,side)*n);if(side==='p'&&f.cr)return `l-${W.hash(seed(),'pf',f.q.n)<.4?'f':'m'}${h(5)}`;const k=side==='p'?'A':f.cr?'A':'B',a=f.nm._age?.[k]||40,g=(f.nm._sex[k]==='여'?'f':'m')+(a<36?1:a<56?2:3);return `${g}-${h(NF[g])}`};
const voices=(f,own)=>[0,1].map(k=>{const s=k?'d':'p',x=f.voice(k);return x?`<div class="qk-voice"><span class="qk-face ${own===s?'mine':''}"><img src="./art/people/${faceFor(f,s)}.webp" alt=""></span><p><small>${esc(own===s?`내 의뢰인 · ${who(f,s)}`:who(f,s))}</small>“${esc(cut(x,92))}”</p></div>`:''}).join('');
const itemOf=(f,x,fresh)=>`<div class="wk-item ${fresh?'new':''}"><b>${esc(f.say(x.title))}</b>${x.q?`<small>${esc(cut(f.say(x.q),70))}</small>`:''}<p>${x.kind==='say'?`“${esc(cut(f.say(x.text),110))}”`:esc(cut(f.say(x.text).split(/\s+\/\s+/).slice(0,2).join(' / '),130))}</p></div>`;
const opt=(a,i,l,sub='',x='')=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}" ${x}><span><span>${esc(l)}</span>${sub?`<b>${sub}</b>`:''}</span></button>`;
const waiting=()=>{modal('기록을 가져오는 중','<div class="wk-wait" role="status"><i></i><i></i><i></i></div>','<button class="qk-close" data-action="hubGo">돌아가기</button>');return ui.modal};
async function start(){const w=K(),t=T(),k=job();if(t.pre||S.ended)return;
 if(Sh()&&!Sh().ids().length){const m=waiting();try{await Sh().load();if(ui.modal!==m)return;ui.modal=null}catch{if(ui.modal===m){ui.modal=null;render()}if(k==='judge'||w.cur&&!caseOf(w.cur.id))return toast('사건 기록을 받지 못했어요. 인터넷 연결을 확인해 주세요.')}}
 if(w.cut?.v===1)return modal(k==='solo'?'닫힌 사무실':'나가지 않는 날',`${J('echo')}<p class="fi-lead">${w.cut.until-t.m}달 뒤에 다시 일할 수 있어요.</p>`,btn('hubGo','돌아가기 ▶'));
 if(!w.cur){if(t.ap<cost())return toast('이번 달에는 시간이 모자라요.');const P=pool();if(!P.length)return;w.cur={id:W.pickFile(P,seenAll().filter(id=>P.includes(id)),t.d.seed,w.n+w.seen.length,heatOf),n:w.sn=(w.sn??w.n+w.seen.length)+1};w.seen=[...w.seen,w.cur.id].slice(-260);save()}
 const id=w.cur.id;if(!caseOf(id)){delete w.cur;save();return start()}if(!ready(id)){waiting();const m=ui.modal;try{await V().load(id)}catch{if(ui.modal===m){ui.modal=null;render()}return toast('사건 기록을 받지 못했어요. 인터넷 연결을 확인해 주세요.')}if(ui.modal!==m)return}
 draw()}
function draw(){const f=file();if(!f)return Mo().hub();const {q}=f;return isLaw()?q.effort==null?intake(f):record(f):record(f)}
/* a client at the door */
const feeOf=f=>W.fee(job(),f.imp,T().st.fame,W.hash(seed(),'fee',f.q.n));
const price=n=>Math.round(n*W.WAGE(yr())/10)*10;
function intake(f){const e=feeOf(f),free=job()==='pub'||job()==='corp',ap=T().ap;
 modal(f.title,`${J('witness')}<p class="qk-tag">${job()==='pub'?'새로 배당된 사건':job()==='corp'?'회사에서 온 사건':'새 의뢰'}</p><p class="qk-hook">${esc(f.hook)}</p>${voices(f,f.mine)}${e.a||e.b?`<p class="wk-fee">${e.a?`착수금 <b>${won(price(e.a))}</b>`:''}${e.a&&e.b?' · ':''}${e.b?`이기면 <b>${won(price(e.b))}</b>${e.a?' 더':''}`:''}</p>`:''}
 <div class="qk-opts">${W.EFFORT.map(([k,n,look],i)=>{const c=cost()+1-i;return opt('wkEffort',i,n,`${c*(T().len||3)}일 · ${['더 찾아보고, 이길 확률이 올라요','한 번 더 찾아봐요','기록만 읽어요. 이길 확률이 떨어져요'][i]}`,c>ap?'disabled':'')}).join('')}${!free&&(f.w.no||0)<2?opt('wkNo',3,'맡지 않는다',e.a?'착수금도 없어요':'파트너가 좋아하지는 않아요'):''}</div>`,quit)}
function effort(i){const f=file(),e=W.EFFORT[i],c=cost()+1-i;if(!f||f.q.effort!=null||!e||!isLaw()||T().ap<c)return;f.q.effort=i;f.q.left=[2,1,0][i];f.q.got=[];Mo().spend(c,'trial');const a=price(feeOf(f).a);if(a){S.cash+=a;f.q.a=a;root.VerdictBook?.line('case',a)}save();draw()}
function refuse(){const w=K();if(!w.cur||w.cur.effort!=null||(w.no||0)>=2)return;w.no=(w.no||0)+1;const L=['그 사람은 문을 닫으면서 불을 껐습니다. 아직 낮이었습니다.','명함을 달라기에 줬습니다. 전화가 오지는 않았습니다.','복도에서 한참 전화하는 소리가 들렸습니다. 다른 변호사를 찾은 것 같았습니다.'],x=L[(w.seen.length+w.no)%3];delete w.cur;const h=FX(job()==='law'?{stress:2,fame:-1}:{stress:-1});save();modal('맡지 않은 사건',`${J('echo')}${quote(x)}${h}`,btn('hubGo','돌아가기 ▶'))}
/* what lies on the table, what may still be asked for, and the decision */
function record(f){const {q,tb,opened}=f,lw=isLaw(),k=job(),reform=W.reform(yr(),mon()),left=q.left??2,more=left>0?tb.more.filter(x=>!(q.got||[]).includes(x.k)).slice(0,3):[],last=q.got?.at(-1),v=VIEW[k];
 const head=q.got?.length||lw?'':`<p class="qk-tag">${k==='pros'?(q.n%3||!reform?'경찰이 보낸 사건':'중대범죄수사청이 보낸 사건'):lw?'기록':v.go}</p><p class="qk-hook">${esc(f.hook)}</p>${lw?'':voices(f)}`;
 const ask=lw?'무엇을 더 찾을까요?':k==='pros'?reform?'다시 알아봐 달라고 요구할 수 있어요':'경찰에 더 알아보게 할 수 있어요':'더 살펴볼 수 있어요';
 modal(f.title,`${J(last?'evidence':'witness')}${head}<div class="wk-items">${last?itemOf(f,opened.at(-1),true)+opened.slice(0,-1).reverse().map(x=>`<details class="wk-old"><summary>${esc(f.say(x.title))}</summary>${itemOf(f,x)}</details>`).join(''):opened.map(x=>itemOf(f,x)).join('')}</div>${more.length?`<p class="qk-ask">${ask} · ${left}번</p><div class="qk-opts">${more.map((x,i)=>opt('wkLook',i,f.say(x.title),x.kind==='say'?'사람을 만나 본다':'자료를 받아 본다',`data-k="${x.k}"`)).join('')}</div>`:''}`,
  `<div class="t4-stack">${btn('wkDecide',lw?'어떻게 다툴까 ▶':'결정한다 ▶')}${quit}</div>`)}
function look(k){const f=file();if(!f)return;const q=f.q,l=q.left??2;if(l<=0||(q.got||[]).includes(k)||!f.tb.more.some(x=>x.k===k)||isLaw()&&q.effort==null)return;(q.got??=[]).push(k);q.left=l-1;save();draw()}
/* ---- the lawyer's way: three, each with its chance ---- */
function ways(f){const L=f.opened,m=W.METHOD(L,f.mine),e=W.EFFORT[f.q.effort][0],p=(method,deal)=>Math.min(95,W.winP({L,mine:f.mine,method,effort:e,law:T().st.law,deal})+(root.VerdictWave?.is()==='o'?5:0));
 return [['hit',m.bad?`상대편의 ‘${cut(f.say(m.bad.title),22)}’부터 흔든다`:'상대편 증인을 몰아붙인다',p('hit')],['show',m.good?`우리에게 좋은 ‘${cut(f.say(m.good.title),22)}’부터 내민다`:'의뢰인 말로 끝까지 버틴다',p('show')],['deal',f.cr?'인정하고 벌을 줄여 달라고 한다':'가운데서 합의한다',p('deal',true)]]}
function decide(){const f=file();if(!f)return;const k=job(),lw=isLaw();if(lw&&f.q.effort==null)return;
 if(lw)return modal('어떻게 다툴까요?',`${J('order')}<div class="wk-items slim">${f.opened.map(x=>`<span>${esc(cut(f.say(x.title),18))}</span>`).join('')}</div><div class="qk-opts">${ways(f).map(([m,l,p],i)=>opt('wkWay',i,l,m==='deal'?`받아들일 확률 ${p}% · 수고비는 절반`:`이길 확률 ${p}%`)).join('')}</div>`,'<button class="qk-close" data-action="wkBack">기록으로 돌아가기</button>');
 const o=k==='pros'?W.CHARGE.map(([v,l])=>[v,l,v==='charge'?f.title:v==='less'?'증거가 닿는 만큼만':'사건을 여기서 끝낸다']):k==='judge'?f.cr?[['p','유죄','검사 말이 맞다'],['m','더 가벼운 죄만 인정한다','잘못은 있지만 그만큼은 아니다'],['d','무죄','증명되지 않았다']]:[['p','원고가 이긴다','원고 말이 맞다'],['m','반만 받아들인다','둘 다 잘못이 있다'],['d','원고가 진다','피고 말이 맞다']]:VIEW[k].o.map(([v,l])=>[v,l,'']);
 modal(k==='pros'?'재판에 넘길까요?':VIEW[k].ask,`${J('order')}<div class="wk-items slim">${f.opened.map(x=>`<span>${esc(cut(f.say(x.title),18))}</span>`).join('')}</div><div class="qk-opts">${o.map(([v,l,s],i)=>opt('wkSay',i,l,s?esc(s):'',`data-v="${v}"`)).join('')}</div>`,'<button class="qk-close" data-action="wkBack">기록으로 돌아가기</button>')}
const pickOf=(L,f)=>L[Math.floor(W.hash(seed(),'tx',f.q.n)*L.length)];
const END={
 win:['법정 문이 닫히고 의뢰인이 벽에 등을 댔습니다. “끝난 거 맞죠?” 맞다고 세 번 말했습니다.','의뢰인이 내 가방을 대신 들겠다고 했습니다. 무거워서 두 걸음 가고 돌려줬습니다.','상대편이 먼저 일어섰습니다. 의뢰인은 앉은 채로 물을 한 잔 다 마셨습니다.','전화기 너머가 조용했습니다. 이겼다고 다시 말했습니다. 우는 소리였습니다.'],
 lose:['의뢰인이 말했습니다. “변호사님 탓 아니에요.” 그 말이 제일 무거웠습니다.','판결문이 열두 장이었습니다. 내 말은 두 줄로 줄어 있었습니다. 받아들이지 않는다는 두 줄이었습니다.','엘리베이터에 상대편과 같이 탔습니다. 1층까지 아무도 버튼을 안 봤습니다.','의뢰인이 법정 문을 나서며 물었습니다. “이제 뭘 하면 돼요?” 항소 기한을 적어 줬습니다.'],
 deal:['서명 두 개로 끝났습니다. 아무도 웃지 않았고 아무도 울지 않았습니다.','의뢰인이 도장을 찍고 한참 봤습니다. “오늘은 자겠네요.” 그거면 된 것 같았습니다.','마지막에 한 줄을 고쳤습니다. ‘서로 연락하지 않는다.’ 그 줄에 둘 다 고개를 끄덕였습니다.'],
 no:['상대가 고개를 저었습니다. 결국 판결까지 갔고, 바란 만큼은 되지 않았습니다.','조건을 세 번 바꿨습니다. 세 번 다 돌아왔습니다. 남은 건 판결이었습니다.'],
 lazy:['재판이 끝나고 의뢰인이 물었습니다. “42쪽은 읽으셨어요?” 안 읽었습니다.','상대편이 내가 놓친 날짜를 말했습니다. 기록에 있던 날짜였습니다.']};
function way(i){const f=file();if(!f||!isLaw()||f.q.effort==null)return;const w=ways(f)[i];if(!w)return;const [m,,p]=w,{q,w:wk}=f,ok=W.hash(seed(),'win',q.n,q.effort,m)*100<p,deal=m==='deal',bad=f.mine==='d'?f.t==='did':f.t==='didnt',clean=f.mine==='d'?f.t==='didnt':f.t==='did',lazy=q.effort===2,e=feeOf(f);
 const b=ok?price(e.b*(deal?.5:1)):0;if(b){S.cash+=b;root.VerdictBook?.line('case',b)}count(ok,!ok);wk.win+=ok?1:0;
 const fx={...W.EFFORT[q.effort][4]};fx.stress=(fx.stress||0)+(ok?-2:4);fx.fame=ok?deal?1:f.imp>=5?6:4:lazy?-4:0;if(ok&&bad&&!deal)fx.stress+=5;if(!ok&&clean)fx.stress+=5;fx.heart=clean?3:0;fx.insight=q.effort===0?3:1;
 const text=pickOf(ok?deal?END.deal:END.win:deal?END.no:lazy?END.lazy:END.lose,f),after=deal?'':ok&&bad?f.mine==='d'?'내가 풀어 준 사람이 한 일이었습니다.':'없던 일로 이긴 겁니다.':!ok&&clean?'의뢰인 말이 맞았습니다.':ok&&clean?'의뢰인 말이 맞았습니다. 그 말을 믿은 사람이 하나 있었습니다.':'';
 finish(f,deal?ok?'합의했습니다':'합의가 깨졌습니다':ok?f.cr?'무죄입니다':'이겼습니다':f.cr?'유죄입니다':'졌습니다',`${p}% 가능성`,ok,text,after,fx,b?`<p class="wk-fee">수고비 <b>+${won(b)}</b></p>`:'',ok?'verdict':'flip')}
/* ---- a prosecutor's answer; a teacher's, a politician's, a constitutional judge's ---- */
const SAY={
 charge:{A:['법원이 유죄를 선고했습니다. 피해자가 방청석에서 가방끈을 놓았습니다. 두 시간 만에 처음이었습니다.','유죄가 나왔습니다. 피고인이 일어서며 나를 한 번 봤습니다. 고개를 숙이지도 들지도 않았습니다.'],C:['법원이 일부만 유죄라고 했습니다. 내가 쓴 공소장의 절반에 줄이 그어졌습니다.'],F:['무죄가 나왔습니다. 그 사람은 여섯 달 동안 회사에 못 나갔답니다. 내 도장으로 시작된 여섯 달이었습니다.','법원은 무죄라고 했습니다. 판결문에 ‘기록 어디에도’라는 말이 두 번 나왔습니다.']},
 less:{A:['유죄가 나왔습니다. 재판장이 말했습니다. “공소장이 정확합니다.” 그런 말은 잘 안 해 줍니다.'],B:['유죄는 유죄인데 벌이 가벼웠습니다. 피해자가 물었습니다. “왜 그 죄로 안 하셨어요?”'],C:['재판에서 다투다가 끝났습니다. 넘기지 않아도 될 일이었습니다.'],F:['무죄가 나왔습니다. 낮춰서 넘기면 괜찮을 줄 알았습니다. 괜찮은 게 아니었습니다.']},
 drop:{A:['그 사람이 통지서를 들고 찾아왔습니다. 문 앞에서 절을 하고 갔습니다. 말은 한마디도 안 했습니다.','사건을 끝냈습니다. 그날 저녁 그 집 가게 불이 다시 켜졌다고 경찰이 알려 줬습니다.'],C:['끝난 사건인데 끝난 것 같지 않았습니다. 피해자가 이의신청서를 냈습니다. 손으로 쓴 네 장이었습니다.'],F:['피해자가 통지서를 접어서 도로 놓고 갔습니다. “제가 뭘 더 보여 드려야 했어요?”','석 달 뒤 같은 사람이 같은 일로 다시 붙잡혔습니다. 이번 피해자는 다른 사람이었습니다.']}};
/* what the courtroom does in the minute after: [seen right, seen wrong] */
const JSAY={c:{p:[['피고인이 고개를 떨궜습니다. 방청석 맨 뒤에서 누가 처음으로 소리 내어 울었습니다.','“피고인을 유죄로 인정합니다.” 피해자 가족이 서로 손을 잡았습니다. 아무도 박수를 치지 않았습니다.','피고인이 한마디 했습니다. “어떻게 아셨어요.” 기록에 다 있었습니다.'],['피고인이 끌려가며 말했습니다. “저 아니라고 했잖아요.” 소리치지 않아서 더 오래 들렸습니다.','선고가 끝나고도 피고인은 일어나지 못했습니다. 교도관이 두 번 불렀습니다.']],m:[['검사도 변호사도 고개를 갸웃했습니다. 이유를 다 읽자 둘 다 펜을 내려놓았습니다.','“전부는 아니지만, 없던 일도 아닙니다.” 피고인이 처음으로 피해자 쪽을 봤습니다.'],['양쪽 다 항소하겠다고 했습니다. 반씩 섞은 판결은 아무 편도 아니었습니다.','피해자가 물었습니다. “반만 있었던 일이라는 거예요?” 대답할 말이 없었습니다.']],d:[['피고인이 의자에 도로 앉았습니다. 다리가 풀렸답니다. 어머니가 방청석 난간을 넘어왔습니다.','“무죄.” 피고인이 물었습니다. “그럼 저 집에 가도 돼요?” 가도 된다고 했습니다.','피고인은 울지 않았습니다. 법정을 나가서, 문이 닫힌 뒤에 울었습니다.'],['피고인이 웃었습니다. 아주 잠깐이었는데 피해자 쪽도 봤습니다.','피해자가 마지막까지 남아 있었습니다. 불을 끄려고 온 직원이 그냥 돌아갔습니다.']]},v:{p:[['원고가 고개를 숙이고 나갔습니다. 돈보다 ‘맞다’는 말이 필요했답니다.','피고가 원고에게 다가가 뭐라고 했습니다. 원고가 고개를 끄덕였습니다.'],['피고가 판결문을 접으며 말했습니다. “없던 일이 있던 일이 되네요.”','피고는 돈을 냈습니다. 그리고 이사를 갔습니다.']],m:[['둘 다 불만인 얼굴로 나갔습니다. 엘리베이터는 같이 탔습니다.','양쪽이 같은 말을 했습니다. “뭐, 그 정도면요.”'],['원고도 피고도 말했습니다. “이럴 거면 뭐 하러 왔어요.”','반으로 나눌 일이 아니었습니다. 반으로 나누니 둘 다 틀렸습니다.']],d:[['피고가 긴 숨을 쉬었습니다. 일곱 달 동안 참은 숨 같았습니다.','원고가 말했습니다. “저도 사실은 알고 있었어요.”'],['원고가 서류 봉투를 도로 가방에 넣었습니다. 봉투 모서리가 다 닳아 있었습니다.','원고가 물었습니다. “그럼 저는 어디 가서 말해요?”']]}};
const VSAY={prof:[['학생들이 필기를 멈추고 기록을 다시 폈습니다. 한 학생이 말했습니다. “저도 그렇게 봤어요.” 옆 학생이 말했습니다. “저는 아니었는데 이제 그래요.”'],['두 주 뒤 한 학생이 기록 한 장을 들고 왔습니다. “교수님, 여기요.” 내가 틀렸다는 종이였습니다. 다음 수업에서 그 종이부터 읽었습니다.']],
 pol:[['편지 쓴 사람이 의원실에 왔습니다. 말없이 한참 앉아 있다가 물었습니다. “답장은 직접 쓰신 거예요?” 직접 썼습니다.'],['보좌관이 신문을 접어 놓고 나갔습니다. 접힌 자리에 그 사건이 있었습니다. 내가 반대로 본 사건이었습니다.']],
 cons:[['아홉 명 중 일곱 명이 같은 쪽에 손을 들었습니다. 결정문은 네 장이었습니다. 짧을수록 자신 있는 결정입니다.'],['여섯 달 뒤 새 증거가 나왔습니다. 결정문에 내 이름이 첫 번째로 적혀 있었습니다.']]};
function say(v){const f=file(),k=job();if(!f||isLaw()||T().ap<cost()||k==='judge'&&!'pmd'.includes(v))return;Mo().spend(cost(),'trial');let g;
 if(k==='pros'){g=W.judged(v,f.t,f.part);if(!g)return;const ok='AS'.includes(g);count(ok,g==='F');const fx={A:{fame:3,insight:4,law:3,stress:2},B:{law:3,insight:2,stress:4},C:{insight:2,stress:6},F:{fame:-3,insight:3,stress:11}}[g];
  return finish(f,{charge:'재판에 넘겼습니다',less:'죄를 낮춰 넘겼습니다',drop:'재판에 넘기지 않았습니다'}[v],{A:'맞게 봤어요',B:'가볍게 봤어요',C:'반쯤 맞았어요',F:'잘못 봤어요'}[g],ok,pickOf(SAY[v][g]||SAY[v].A,f),'',fx,'',ok?'verdict':'flip')}
 if(k==='judge'){const R=root.VerdictRun,g=R.grade({side:{p:1,m:.5,d:-1}[v],truth:f.t,reasonAcquits:f.cr&&!f.part,skill:0}),ok=g==='A',r=R.light(g);   // counted in S.run, not here
 
  return finish(f,f.cr?{p:'유죄를 선고했습니다',m:'가벼운 죄만 인정했습니다',d:'무죄를 선고했습니다'}[v]:{p:'원고가 이겼습니다',m:'반만 받아들였습니다',d:'원고가 졌습니다'}[v],{A:'진실을 가려냈어요',B:'반쯤 맞았어요',F:'진실과 달랐어요'}[g],ok,pickOf(JSAY[f.cr?'c':'v'][v][ok?0:1],f),'',{A:{law:2,insight:3,fame:1,stress:2},B:{insight:2,stress:4},F:{insight:2,stress:9,fame:-2}}[g],r.up?'<p class="wk-fee">한 단계 올라섰어요</p>':'',ok?'verdict':'flip')}
 const did=f.t==='did'||f.t==='reason'&&f.part,ok=(v==='p')===did;count(ok,!ok);
 finish(f,VIEW[k].o.find(o=>o[0]===v)[1].replace(/^.*\. /,''),ok?'맞게 봤어요':'잘못 봤어요',ok,pickOf(VSAY[k][ok?0:1],f),'',ok?{law:3,insight:3,fame:k==='pol'?6:2,stress:2}:{insight:3,stress:7,fame:k==='pol'?-4:-1},'',ok?'verdict':'flip')}
/* what the seal says */
const SEAL={'유죄를 선고했습니다':'유죄','가벼운 죄만 인정했습니다':'일부 유죄','무죄를 선고했습니다':'무죄','원고가 이겼습니다':'인용','반만 받아들였습니다':'일부 인용','원고가 졌습니다':'기각','재판에 넘겼습니다':'기소','죄를 낮춰 넘겼습니다':'기소','재판에 넘기지 않았습니다':'불기소'};
function finish(f,title,tag,ok,text,after,fx,extra,j){const w=K();w.log=[...w.log,[f.q.id,job(),ok?1:0,T().m]].slice(-60);delete w.cur;const lv=Mo().change(T().st,fx),truth=f.fact();if(ok&&job()!=='judge'&&w.streak&&w.streak%5===0)root.VerdictCircle?.note(`${isLaw()?'사건을 다섯 번 이어서 이긴 날':'다섯 사건을 이어서 맞게 본 날'}`);Mo().check?.();save();
 modal(title,`${J(j)}${job()==='judge'||job()==='pros'?`<div class="j-stamped"><span class="j-stamp seal">${esc(SEAL[title]||'판결')}</span></div>`:''}${quote(text)}<p class="qk-tag ${ok?'good':'bad'}">${esc(tag)}</p><div class="cr-truth-panel"><h4>그날 실제로 있었던 일</h4><p>${esc(cut(truth,230))}</p>${after?`<p class="cr-verdictline"><b>${esc(after)}</b></p>`:''}</div>${extra}<p class="mo-fx">${Mo().FXhtml(lv)}</p>`,`<div class="t4-stack">${w.cur||T().ap<cost()?'':btn('wkGo',`다음 사건 · ${cost()*(T().len||3)}일 ▶`)+`<p class="se-note">${T().ap-cost()>0?`끝나면 ${(T().ap-cost())*(T().len||3)}일 남아요`:'이번 달 마지막 일이 돼요'}</p>`}<button class="${T().ap<cost()?'btn primary full':'qk-close'}" data-action="hubGo">돌아가기${T().ap<cost()?' ▶':''}</button></div>`)}

/* ---------- the small thing of the day ---------- */
const deskKey=()=>{const k=job();return k==='solo'&&K().n%2&&(K().sc.law||[]).length<W.DESK.law.length?'law':k};
const deskAt=()=>{const w=K(),k=job(),L=W.DESK[k],s=w.sc[k]||[],left=L.map((_,i)=>i).filter(i=>!s.includes(i));return left.length?left[Math.floor(W.hash(seed(),'dk',k,s.length)*left.length)]:null};
const deskOpen=()=>!K().cut&&(deskAt()!=null||T().m-(K().deskEnd??-99)>=20);
function desk(){const t=T();if(t.ap<1||t.done.desk||!deskOpen())return;const w=K(),k=job();if(deskAt()==null)w.sc[k]=[];const i=deskAt(),s=W.DESK[k][i];ui.act='desk:'+i;
 modal(k==='judge'?'오늘의 작은 사건':'오늘 책상 위',`${J('witness')}<p class="fi-lead">${esc(s[0])}</p><div class="qk-opts">${s.slice(1).map((o,i)=>opt('wkDesk',i,o[0])).join('')}</div>`,'<button class="qk-close" data-action="dismiss">나중에</button>')}
function deskPick(n){const t=T(),w=K(),k=job(),i=+String(ui.act||'').split(':')[1],o=W.DESK[k][i]?.[n+1];if(!o||t.ap<1||t.done.desk)return;ui.act=null;(w.sc[k]??=[]).push(i);if(w.sc[k].length>=W.DESK[k].length)w.deskEnd=t.m;t.done.desk=1;Mo().spend(1,'trial');const h=FX(o[2]);save();
 modal(o[0],`${J('echo')}${quote(o[1])}${h}`,btn('hubGo','돌아가기 ▶'))}

/* ---------- the first door ---------- */
const year0=()=>2005+Math.floor(PR().way(T().f).end/2),SHUT=()=>W.needYears(year0())>0||T().f.way===2;
const YESDOOR={judge:'서류에 붙었다는 전화가 왔습니다. 면접만 남았답니다.',pros:'합격자 명단 가운데쯤에 이름이 있었습니다. 엄마가 물었습니다. “그럼 이제 사람 잡으러 다니는 거야?” 책상에 앉아 있을 거라고 했습니다.',law:'대표가 악수를 하면서 손목시계를 봤습니다. “월요일 일곱 시.” 아침인지 저녁인지 물어보지 못했습니다. 둘 다였습니다.',pub:'법원에서 열쇠를 하나 줬습니다. 여섯 명이 같이 쓰는 방입니다. 첫날 책상에 기록 스물네 권이 놓여 있었습니다.',solo:'지하철역에서 7분, 3층, 엘리베이터 없음. 엄마가 간판을 들고 계단을 올라왔습니다. 글씨가 조금 비뚤었습니다. 그대로 두기로 했습니다.'};
const NODOOR=['명단을 두 번 읽었습니다. 없었습니다. 재하가 전화해서 아무 말도 안 하고 숨소리만 냈습니다.','‘아쉽게도’로 시작하는 문자가 왔습니다. 끝까지 읽지 않아도 됐습니다.','전화가 오지 않았습니다. 저녁 여섯 시에 구두를 벗었습니다.'];
function door(){const t=T(),f=t.f,no=f.nodoor??={},shut=SHUT(),y=year0(),st=t.st;
 modal('첫 명함',`${J('season')}<p class="fi-lead">${f.way===2?'변호사 자격증이 나왔습니다.':'연수원을 마쳤습니다.'} 명함에 뭐라고 적을까요?</p><div class="qk-opts">${W.FIRST.map(([k,n,s],i)=>{const cl=k==='judge'&&shut,p=W.firstP(k,st,f);return opt('wkDoor',i,n,cl?`${f.way===2&&y<=2012?3:W.needYears(y)}년 일한 뒤부터 지원할 수 있어요`:no[k]?'이번에는 떨어졌어요':`${k==='solo'?'바로 열 수 있어요':`붙을 확률 ${p}%`} · 월급 ${won(W.payOf(k,0,0,y))}${k==='solo'?' + 수임료':''}<br>${s}`,cl||no[k]?'disabled':'')}).join('')}</div>`,'<p class="se-note">나중에 다른 자리로 옮길 수도 있어요</p>')}
function doorPick(i){const t=T(),f=t.f,k=W.FIRST[i]?.[0];if(!t.pre||f.door||!k||f.nodoor?.[k]||k==='judge'&&SHUT()||!PR().isLast(t.pre.t,f))return;const p=W.firstP(k,t.st,f),ok=W.hash(t.pre.seed||1,'door',k)*100<p;
 if(!ok){(f.nodoor??={})[k]=1;const h=FX({stress:6});save();return modal('이번에는 아닙니다',`${J('flip')}<p class="qk-tag bad">${p}% 가능성 · 되지 않음</p>${quote(NODOOR[i%3])}${h}`,btn('wkDoors0','다른 명함을 생각한다 ▶'))}
 f.door=k;f.job={pub:1,pros:2,law:3,solo:4}[k]||0;save();modal({judge:'서류 합격',pros:'최종 합격',law:'첫 악수',pub:'열쇠 하나',solo:'3층, 엘리베이터 없음'}[k],`${J('verdict')}${quote(YESDOOR[k])}`,k==='judge'?btn('hubGo','면접을 보러 간다 ▶'):btn('robe',`${year0()}년 3월, 첫 출근 ▶`))}
/* ---------- the other doors, once a year ---------- */
const xD=()=>({...Ds().x(),job:job(),yrs:yrs(),need:Math.max(W.needYears(yr()),T().f.way===2?3:0),rate:(()=>{const b=tally();return b?.n>=4?b.right/b.n-.4:0})(),rank:rung()});
const nextYear=()=>K().knock===yr();
function doors(){const L=Ds().doors(xD()),used=nextYear();
 modal('다른 길',`${J('echo')}${root.VerdictWave?`<button type="button" class="bk-open" data-action="bzBoard"><small>${root.VerdictWave.has()?'잘 돌아가고 있나요':'법을 아는 사람이 차리는 회사'}</small><b>${root.VerdictWave.has()?'내 회사 보기':'내 회사를 차린다'} ›</b></button>`:''}<p class="fi-lead">지금은 ${esc(Ds().post())}, 월급 ${won(wage())}${K().cut?` (${K().cut.v===1?'정직 중':'감봉 중'})`:''}.</p>${used?'<p class="small ca-tip">올해는 이미 한 번 두드렸어요. 내년에 다시 할 수 있어요.</p>':''}<div class="qk-opts">${L.map((o,i)=>opt('wkMove',i,o.n,o.wait?`${o.wait}년 더 일하면 지원할 수 있어요`:`${o.p>=100?'바로 할 수 있어요':`될 확률 ${o.p}%`} · 월급 ${won(W.payOf(o.k,o.r,yrs(),yr()))}${o.k==='solo'?' + 수임료':''}<br>${o.say}`,`data-k="${o.k}" ${o.wait||used?'disabled':''}`)).join('')}</div>`,'<button class="btn outline full" data-action="hubGo">그대로 있는다</button>')}
const CAME={judge:'법복을 받았습니다. 품이 조금 컸습니다. 늘 서 있던 자리가 이쪽에서 보니 아주 가까웠습니다.',pros:'책상에 전화기가 두 대 있습니다. 하나는 경찰, 하나는 아직 울린 적이 없답니다.',law:'첫날 노트북 두 대와 헬스장 회원권을 받았습니다. 헬스장은 한 번도 못 갔습니다.',solo:'문을 열고 의자에 앉았습니다. 전화기가 조용했습니다. 전화기가 되는지 내 번호로 걸어 봤습니다. 됐습니다.',pub:'첫날 접견실에서 피고인이 물었습니다. “정말 제 변호사세요?” 그렇다고 했습니다. 그 말이 좋았습니다.',corp:'사원증을 목에 걸었습니다. 여섯 시가 되자 사람들이 일어섰습니다. 해가 떠 있었습니다. 한참 창밖을 봤습니다.',prof:'연구실 책장이 비어 있었습니다. 첫 강의가 끝나고 학생 하나가 남아서 물었습니다. “다음 주에도 오세요?”',cons:'둥근 탁자에 의자가 아홉 개입니다. 여덟 명이 일어나서 기다리고 있었습니다.',pol:'명함에 직함이 없습니다. 이름만 크게 넣었습니다. 시장에서 삼백 장을 돌렸습니다. 바닥에서 마흔 장을 주웠습니다.'};
function move(k){const o=Ds().doors(xD()).find(o=>o.k===k),d=T().d;if(!o||o.wait||nextYear())return;const w=K();w.knock=yr();const ok=W.hash(d.seed,'mv',k,yr())*100<o.p;
 if(!ok){const h=FX({stress:6,insight:1});save();return modal('이번에는 아닙니다',`${J('flip')}<p class="qk-tag bad">${o.p}% 가능성 · 되지 않음</p>${quote(NODOOR[yr()%3])}${h}`,btn('hubGo','하던 일로 돌아간다 ▶'))}
 delete w.cur;w.on=1;Ds().go(k,o.r);wage();const h=FX({stress:-4,insight:2});root.VerdictCircle?.note(`${Ds().post()} 첫 출근 날`);save();modal(Ds().post(),`${J('verdict')}<div class="fi-self">${avatar('self',S.style)}</div><div class="j-stamped"><span class="j-stamp use" data-c="green">${esc(Ds().post())}</span></div>${quote(CAME[k])}<p class="wk-fee">월급 <b>${won(wage())}</b></p>${h}`,btn('hubGo','첫 출근 ▶'))}
/* the new career begins (month.js putOn) */
function begin(k){const w=K();w.on=1;if(k!=='judge'){Ds().go(k,0,true);}wage()}

/* ---------- others speak to me by what I am ---------- */
const CALL={judge:'판사',pros:'검사',law:'변호사',solo:'변호사',pub:'변호사',corp:'변호사',prof:'교수'},CLOSED={pol:'의원',cons:'재판관'};
const OTHER=/(?<=(?:부장|배석|옆방|담당|높은|젊은|선배|신입|다른|새로 온|전임|단독|재판장|그|경력|지방법원|고등법원|고법) ?)판사/g;
function tr(h){const k=job();if(k==='judge'||typeof h!=='string'||ui.asJudge||!/판사|집무실|배석|법복/.test(h))return h;let x=h.replace(OTHER,'\u0001');
 x=CALL[k]?x.replace(/판사(?!석|실)/g,CALL[k]).replace(/판결 (\d+)번/g,'사건 $1번'):x.replace(/판사님/g,CLOSED[k]+'님').replace(/판사(?!석|실)(가|는|를|와|라|예요|야|여서|였)?/g,(_,p)=>CLOSED[k]+({'가':'이','는':'은','를':'을','와':'과','라':'이라','예요':'이에요','야':'이야','여서':'이어서','였':'이었'}[p]||''));
 return x.replace(/\u0001/g,'판사').replace(/집무실/g,'사무실').replace(/배석판사들/g,'후배들').replace(/배석판사/g,'후배').replace(/배석이/g,'후배가').replace(/배석은/g,'후배는').replace(/배석을/g,'후배를').replace(/배석과/g,'후배와').replace(/배석/g,'후배').replace(/법복/g,'정장')}
const raw=modal;modal=function(t,b,f){return T()?.d?.out&&!T().pre?raw(tr(t),tr(b),tr(f)):raw(t,b,f)};

const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+el?.dataset.i,g={wkGo:start,wkEffort:()=>effort(i),wkNo:refuse,wkLook:()=>look(el.dataset.k),wkDecide:decide,wkBack:draw,wkWay:()=>way(i),wkSay:()=>say(el.dataset.v),wkLater:()=>Mo().hub(),wkDeskGo:desk,wkDesk:()=>deskPick(i),wkDoor:()=>doorPick(i),wkDoors0:door,wkDoors:doors,wkMove:()=>move(el.dataset.k)}[a];
 if(g){e.preventDefault();g();return}return before(e)};
const score=()=>{const x=tally();return [isLaw()?'이긴 사건':'맞게 결정',`${x.right} / ${x.n}`]};
root.VerdictWorkPlay={offer:k=>W.payOf(k,0,yrs(),yr()),score,job,rung,never,wage,fine,tally,month,begin,door,doors,start,cost,deskOpen,file,tr,state:()=>K(),seen:()=>S.turn?.wk?.seen||[],card:()=>W.JOB[job()]};
})(typeof window!=='undefined'?window:globalThis);
