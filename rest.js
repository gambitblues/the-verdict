/* THE VERDICT v23 — what is left when a case is over (planner's THE_VERDICT_v23: "선고가 끝났다. 가을야구 명단은 오늘 마감이다").
 * Every case of the docket has one thing that comes back: somebody of it stands there half a year or two later with what the judgment did not settle, and one of two roads is taken; the other is gone.
 * Twenty of them come back once more, another year on, changed by the road taken. No. 507 (the pinch hitter) goes on for five acts, from the club's discipline to the next season.
 * What was learnt by doing it myself is used once in the next case of the same kind; what I hand on leaves me lighter. Nothing said here tells who was right: that differs in every life.
 * case-data/rest.json {id: {w who, x "situation‖question", l [road, what came of it], r, k [speaker, question, answer in court], s the year after}}; which cases belong together: case_links.js.
 * Saved in S.turn.rs = {L: cases waiting, at, n, dn: told, q: [[id, side, month]], b: the five acts, pr: {category: case id or 0}}; queue ['c','rs…',…], button rsDo. Tests: tests/rest.test.cjs, tests/rest.mjs */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,LK=NODE?require('./case_links.js'):root.VerdictCaseLinks||{};
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const jong=w=>{const c=String(w).slice(-1).charCodeAt(0)-0xAC00;return c>=0&&c<11172?c%28:0};
const JO={이:['이','가'],은:['은','는'],을:['을','를'],과:['과','와'],와:['과','와'],가:['이','가'],는:['은','는'],를:['을','를'],으로:['으로','로'],로:['으로','로'],이라:['이라','라'],이었:['이었','였'],아:['아','야'],이나:['이나','나'],이에:['이에','예']};
const fill=(s,o)=>String(s).replace(/\{([AB])(?:\|([^}]+))?\}/g,(_,w,j)=>{const n=o?.[w]||'그 사람';if(!j)return n;const p=JO[j],c=jong(n);return n+(p?p[(j==='으로'||j==='로')&&c===8?1:c?0:1]:j)});
/* the five acts of No. 507. g: what is known of the night (fee·delay·tip·none), open: the money of the sponsor, and what was chosen before */
const KNOWN={fee:'문자는 선수를 바꾸기 직전에 갔고 돈도 오갔습니다.',delay:'문자는 경기가 끝난 뒤에 갔습니다. 중계가 늦게 나갔을 뿐입니다.',tip:'정보는 새어 나갔지만 져 달라는 말은 없었습니다.',none:'문자가 언제 갔는지는 아직 다 밝혀지지 않았습니다.'};
const BALL=[
 {t:'가을야구 명단',w:'리그 조사위원',x:b=>`문자를 보낸 구단 직원 일로 리그 조사위원이 찾아왔습니다. “대타로 불린 강유찬 선수까지 같이 징계하자는 말이 나옵니다.” ${KNOWN[b.g]}‖무엇부터 하라고 할까요?`,
  l:['한 사람씩 따로 부르게 한다‖care',b=>{b.one=1;return '강유찬의 그날 출입표가 먼저 나왔습니다. 직원이 한 일로 선수를 벌주자는 말은 들어갔습니다.'}],r:['구단이 쓰던 단말부터 본다‖check',b=>{b.audit=1;return '선수들이 쓰던 단말을 직원 여섯 명이 같이 썼습니다. 감독실로 올라간 경고 문서도 한 장 나왔습니다.'}]},
 {t:'마지막 한 자리',w:'선수 대리인',x:b=>`명단을 내기 40분 전에 강유찬의 대리인이 전화했습니다. “등번호가 찍힌 그 단말, 우리 선수 혼자 쓴 게 아니에요.” ${b.one?'출입표는 와 있는데 서명을 아직 못 맞췄습니다.':'구단은 권한 표만 냈고 선수 서명은 아직 안 왔습니다.'}‖남은 한 자리를 어떻게 하라고 할까요?`,
  l:['끝까지 확인하고 올린다‖bold',b=>{b.play=b.one||b.g==='delay'||b.ok?1:0;return b.play?'마감 6분 전에 서명이 맞았습니다. 강유찬은 첫 시리즈 대기 타석에 섰습니다.':'서명이 마감 뒤에 왔습니다. 자격을 잃지는 않았지만 첫 시리즈 자리는 비었습니다.'}],r:['다른 선수를 먼저 올린다‖ease',b=>{b.play=0;return '예비 외야수가 첫 가을 타석에 섰습니다. 강유찬은 다음 시리즈에 다시 심사를 받기로 했습니다.'}]},
 {t:'시즌이 끝난 다음 날',w:'강유찬',x:b=>`자유 계약 선수가 된 강유찬이 계약서 초안을 들고 왔습니다. ${b.play?'“가을에 친 안타까지 넣어 달라고 했는데 출장 수당을 빼자네요.”':'“첫 시리즈를 못 뛴 걸 징계라고 적어 놨어요.” 그 줄은 지우게 했습니다.'} ${b.pub?'후원사가 돈을 묶어 구단 예산도 1억 원 줄었습니다.':''}‖어떤 계약을 권할까요?`,
  l:['돈을 정해 놓는 2년 계약‖rule',b=>{b.long=1;const n=(b.play?16:13)-(b.pub?1:0);return `2년에 ${n}억 원을 받기로 했습니다. 대신 그동안 다른 팀으로 갈 수 없습니다.`}],r:['뛴 만큼 더 받는 1년 계약‖goal',b=>{const n=(b.play?8:6)-(b.pub?1:0),m=(b.play?4:5)+(b.pub?1:0);return `1년에 ${n}억 원, 잘 뛰면 ${m}억 원을 더 받기로 했습니다. 내년에 다시 협상할 수 있습니다.`}]},
 {t:'겨울 이사회',w:'구단주',x:b=>`구단주가 감독을 내보낼지 정해야 한다며 찾아왔습니다. ${b.audit?'“감독실로 경고 문서가 간 건 맞아요. 읽었다는 서명이 있는지는 모르겠고요.”':'“감독이 알았는지 몰랐는지, 아무도 말을 안 해요.”'} ${b.long?'강유찬과 길게 계약해서 새 감독을 데려올 돈은 빠듯합니다.':'선수에게 쓴 돈이 적어 새 감독을 데려올 돈은 남았습니다.'}‖어떻게 하라고 할까요?`,
  l:['서명부터 확인하고 정한다‖check',b=>{b.fired=b.audit&&b.ok&&(b.g==='fee'||b.g==='tip')?1:0;return b.fired?`감독이 경고를 읽고도 석 달을 그대로 둔 것이 드러나 물러났습니다. ${b.long?'남은 월급 때문에 수석 코치가 대신 맡았습니다.':'다른 팀에서 새 감독이 왔습니다.'}`:'읽었다는 증거가 나오지 않았습니다. 감독은 남고, 경고를 받으면 서명하는 규칙이 생겼습니다.'}],r:['감독은 두고 명단을 따로 맡긴다‖ease',b=>'감독이 남았습니다. 선수 명단은 이제 따로 정한 한 사람만 내보낼 수 있습니다.']},
 {t:'다음 시즌 개막 전',w:'수사관',x:b=>`불법 도박 조직을 쫓는 수사관이 찾아왔습니다. ${b.g==='fee'&&b.ok?'“그때 돈이 간 이름이 다른 구장 장부에도 있습니다. 같은 사람인지는 아직 모릅니다.”':b.g==='delay'?'“다른 구장에서 신고가 왔는데, 그 문자와 이어지는지 모르겠습니다.”':'“제보에 구단 이름이 한 번 나옵니다. 그것뿐입니다.”'}‖무엇을 권할까요?`,
  l:['두 신고에 나온 이름을 맞춰 본다‖check',b=>{b.big=b.g==='fee'&&b.ok?1:0;return b.big?'두 장부의 이름이 같은 사람이었습니다. 수사가 도박 조직 전체로 커졌습니다. 강유찬은 부르지 않았습니다.':'이름은 같았지만 다른 사람이었습니다. 두 사건을 나눠 두고 조직 수사는 멈췄습니다.'}],r:['그 사건과 따로 적어 두게 한다‖rule',b=>'제보는 따로 보관했습니다. 다른 구장 선수들 이름은 신문에 나오지 않았습니다.']}];
/* No. 128 where it did happen: what she asks for, and who may know. told only by the one who helps her; nothing here goes to a record, a paper or the firm (DEVELOPER.md §04) */
const HELD={id:'adv-cr-006',w:'상담원',t:'우편을 보내지 말아 주세요',x:'{B|을} 돕는 상담원이 혼자 찾아왔습니다. {B|은} 그 일로 임신한 것을 뒤늦게 알았습니다. 앞으로 어떻게 할지는 의사와 상의해 직접 정하겠다고 했습니다. “회사로는 아무 우편도 보내지 말아 주세요.” 회사는 치료비 서류를 자꾸 보내랍니다.‖무엇을 해 달라고 할까요?',
 o:[['주소를 가리고 누가 봤는지 확인한다‖check','기록에서 집 주소를 가렸습니다. 회사 사람이 두 번 열어 본 것이 나와 볼 수 있는 사람을 줄였습니다.',{law:3,heart:2}],['일을 못 한 손해만 따로 적는다‖rule','서류에는 쉰 날짜와 월급만 적었습니다. 병원 이야기는 한 줄도 넣지 않았습니다. 회사는 그걸로 처리했습니다.',{law:3,stress:1}],['먼저 연락하지 않고 기다린다‖care','전화도 편지도 하지 않기로 했습니다. 상담원이 고맙다고 했습니다. 그 뒤 일은 나도 듣지 못했습니다.',{heart:4}]]};
const WAIT=[5,30],GAP=[5,6];
/* who of the finished ones comes now */
const next=(L,m,seed,n)=>{const F=L.filter(x=>m-x.m>=WAIT[0]&&m-x.m<=WAIT[1]);if(!F.length)return null;/* those that go on for longer, and the ones before the fold, come first */const w=x=>(LK[x.id]?.s?4:1);let t=F.reduce((a,x)=>a+w(x),0)*hash(seed,'rsn',n);for(const x of F)if((t-=w(x))<0)return x;return F.at(-1)};
const gap=(seed,n)=>GAP[0]+Math.floor(hash(seed,'rsg',n)*GAP[1]);
/* the pull of the docket: the next one of a row I have begun, and those that touch the long story of this life */
const COURSE=[['fam-none'],...(LK._courses||[])],SAGA=['ice','friend','smile','card','seven','swap'];
function pull(id,done,saga){let w=1;for(const C of LK._courses||[]){const i=C.indexOf(id);if(i>0&&done.includes(C[i-1])&&!done.includes(id))w*=9}if(saga&&(LK[id]?.a||[]).includes(SAGA.indexOf(saga)))w*=1.7;return w}
const api={BALL,HELD,KNOWN,fill,next,gap,pull,WAIT,LK,hash};
if(NODE){module.exports=api;return}

/* ================= screen ================= */
const T=()=>S.turn,Ds=()=>root.VerdictDestiny,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`,quote=x=>`<blockquote class="t4-excerpt t4-reveal-a">${esc(x)}</blockquote>`,on=()=>!!T()&&!T().pre&&!S.ended,seed=()=>T().wseed??1;
const R=()=>{const r=T().rs??={L:[],at:0,n:0,dn:[],q:[],pr:{}};r.dn??=[];r.q??=[];r.pr??={};return r};
let all=null,wait=null;
/* a call that fails is made again next time */
const load=()=>all?Promise.resolve(all):wait??=fetch('./case-data/rest.json').then(r=>{if(!r.ok)throw new Error('rest '+r.status);return r.json()}).then(d=>all=d).catch(e=>{wait=null;throw e});
if(typeof document!=='undefined')setTimeout(()=>load().catch(()=>{}),4500);
const catOf=id=>(root.VerdictShort?.get?.(id)||root.VerdictCurated?.cases?.[id]||{}).category||(root.VerdictSheets?.pack?.archetypes||[]).find(a=>a.id===id)?.category||'';
/* a case of mine is over: {id archetype, A, B names, t title, j job, tr truth, ok, side} */
function done(o){if(!on()||!o?.id)return;const r=R();if(r.dn.includes(o.id)||r.L.some(x=>x.id===o.id))return;const x={id:o.id,A:o.A||'',B:o.B||'',t:String(o.t||'').replace(/\s*\(\d{4}[^)]*\)\s*$/,'').slice(0,26),j:o.j,m:T().m};if(LK[o.id]?.b){r.b={i:0,m:T().m+2,g:o.ok?{did:'fee',didnt:'delay',reason:'tip'}[o.tr]||'none':'none',ok:o.ok?1:0,pub:o.ok&&o.tr==='did'&&o.side>0?1:0,A:x.A,t:x.t,j:o.j};r.dn.push(o.id);save();return}
 if(o.id===HELD.id&&o.tr==='did')x.h=1;r.L.push(x);if(r.L.length>36)r.L.shift();save()}
function month(m){if(!on())return;const r=T().rs;if(!r||!r.L.length&&!r.q.length&&!r.b)return;if(!all){load().catch(()=>{});return}const Q=Ds().state().q;if(Q.some(x=>/^rs/.test(x[1])))return;
 if(r.b&&m>=r.b.m){Q.push(['c','rsball',r.b.i]);return}
 const i=r.q.findIndex(x=>m>=x[2]);if(i>=0){const [x]=r.q.splice(i,1);if(all[x[0]]?.s){Q.push(['c','rsnext',...x]);return}}
 r.at||=m+gap(seed(),0)-2;if(m<r.at||Q.length>2)return;r.L=r.L.filter(x=>m-x.m<=WAIT[1]);const x=next(r.L.filter(x=>all[x.id]),m,seed(),r.n);if(!x)return;r.n++;r.at=m+gap(seed(),r.n);Q.push(['c','rscase',x.id])}
const STAND={judge:'끝난 재판이라 내가 정하지는 못합니다. 갈 길만 알려 줍니다.',pros:'수사가 아니라 민원실로 온 일입니다.'};
const head=(w,sub)=>`<div class="rs-who"><i aria-hidden="true">${esc([...w][0])}</i><div><b>${esc(w)}</b><small>${esc(sub)}</small></div></div>`;
const go=()=>`<button class="btn primary full" data-action="dsNext">${Ds().pending()?'계속 ▶':'돌아가기 ▶'}</button>`,skip=()=>{Ds().state().q.shift();save();return Ds().next()};
/* what stands on the page: {t title, w who, x, o [[label, result, effects]], n names, sub} */
function pageOf(q){const r=R();
 if(q[1]==='rsball'){const b=r.b,a=b&&BALL[b.i];if(!a)return null;const fx=(b.i%2?[{insight:3},{stress:-3}]:[{heart:2,insight:2},{law:3}]);return {t:a.t,w:a.w,x:a.x({...b}).replace(/ +‖/,'‖'),o:[a.l,a.r].map((o,i)=>[o[0],b=>o[1](b),fx[i]]),n:b,sub:`${b.t||'마지막 이닝의 대타'}, 그 뒤`,j:b.j}}
 const id=q[2],d=all?.[id];if(!d)return null;const x=r.L.find(x=>x.id===id)||r.q.concat(r.k||[]).find(x=>x?.id===id)||{A:'',B:'',t:''};
 if(q[1]==='rscase'&&x.h&&id===HELD.id)return {t:HELD.t,w:HELD.w,x:HELD.x,o:HELD.o,n:x,sub:`‘${x.t}’, 그 뒤`,j:x.j,held:1};
 if(q[1]==='rsnext'){const k=(r.k||[]).find(x=>x.id===id)||x;return {t:d.s.t,w:d.w,x:q[3]?d.s.x2:d.s.x1,o:[[d.s.l[0],d.s.l[1],{insight:2,heart:2}],[d.s.r[0],d.s.r[1],{law:2,stress:-2}]],n:k,sub:`‘${k.t}’, 다시 한 해 뒤`,j:k.j}}
 /* one of the two asks for my own evening and teaches something; the other is handed on */const mine=hash(seed(),'rsw',id)<.5?0:1,fx=[{insight:3,law:2,stress:3},{heart:3,stress:-3}];
 return {t:x.t||'남은 일',w:d.w,x:d.x,o:[d.l,d.r].map((o,i)=>[o[0],o[1],fx[i===mine?0:1]]),n:x,sub:'사건이 끝난 뒤 남은 일',j:x.j,mine}}
function show(q){if(!all&&q[1]!=='rsball'){load().then(()=>{if(Ds().state().q[0]===q&&ui.modal)show(q)}).catch(()=>{});return modal('남은 일','<div class="wk-wait" role="status"><i></i><i></i><i></i></div>','<button class="qk-close" data-action="hubGo">돌아가기</button>')}
 const p=pageOf(q);if(!p)return skip();const say=s=>esc(fill(s,p.n));
 modal(fill(p.t,p.n),`${J('witness')}${head(p.w,p.sub)}<p class="fi-lead">${say(p.x)}</p>${STAND[p.j]&&p.j===(root.VerdictWorkPlay?.job()||'judge')?`<p class="small rs-stand">${STAND[p.j]}</p>`:''}<div class="qk-opts">${p.o.map((o,i)=>`<button class="qk-opt" style="--i:${i}" data-action="rsDo" data-i="${i}"><span><span>${say(o[0])}</span></span></button>`).join('')}</div>`,'<span hidden></span>')}
function act(i){const q=Ds().state().q[0];if(!q||!/^rs(case|next|ball)$/.test(q[1]))return;const p=pageOf(q),o=p?.o[i];if(!o)return;const r=R(),id=q[2];Ds().state().q.shift();let text,more='';
 if(q[1]==='rsball'){const b=r.b;text=o[1](b);b.i++;b.m=T().m+[0,1,2,2,4][b.i]||T().m+1;if(b.i>=BALL.length)delete r.b;root.VerdictLog?.add('pick','rs:ball'+(b.i-1),i)}
 else{text=o[1];root.VerdictLog?.add('pick',`${q[1]==='rsnext'?'rs2':'rs'}:${id}`,i);if(q[1]==='rscase'){const x=r.L.find(x=>x.id===id);r.L=r.L.filter(x=>x.id!==id);r.dn.push(id);if(r.dn.length>500)r.dn.shift();if(all[id].s&&x&&!p.held){(r.k??=[]).push({id,A:x.A,B:x.B,t:x.t,j:x.j});r.k=r.k.slice(-8);r.q.push([id,i,T().m+10+Math.floor(hash(seed(),'rsy',id)*6)])}
   if(p.mine===i){const c=catOf(id);if(c&&!r.pr[c]){r.pr[c]=1;more='<p class="cr-result">이번에 알게 된 방법을 다음 비슷한 사건에서 써 볼 수 있어요.</p>'}}}}
 const d=Mo().change(T().st,{...o[2]});Ci()?.note?.(fill(p.t,p.n));save();modal(fill(p.t,p.n),`${J('echo')}${head(p.w,p.sub)}${quote(fill(text,p.n))}${more}${Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''}`,go())}
/* what I learnt is spent on the first case of the same kind, and stays with that one */
function look(id){const r=T()?.rs;if(!r?.pr||!id)return 0;const c=catOf(id);if(!r.pr[c])return 0;if(r.pr[c]===1){r.pr[c]=id;save()}if(r.pr[c]===id)return 1;/* that case is over: it may be learnt again */if(r.dn.includes(r.pr[c])||r.L.some(x=>x.id===r.pr[c]))delete r.pr[c];return 0}
/* said in court: what shakes the first guess. beside the choice of what I believed most */
function line(id,n){const k=all?.[id]?.k;return k?`<div class="rs-line"><small>법정에서 · ${esc(fill(k[0],n))}</small><p>${esc(fill(k[1],n))}</p><p class="a">“${esc(fill(k[2],n))}”</p></div>`:''}
const seen=()=>{const r=T()?.rs;return r?[...r.dn,...r.L.map(x=>x.id)]:[]};
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]');if(el?.dataset.action!=='rsDo'||!on())return before(e);e.preventDefault();act(+el.dataset.i)};
root.VerdictRest={...api,load,get:id=>all?.[id]||null,ready:()=>!!all,done,month,show,look,line,pullOf:id=>T()&&!T().pre?pull(id,seen(),T().sg?.id):1,title:q=>{const p=pageOf(q);return p?fill(p.t,p.n):'남은 일'},sub:q=>q[1]==='rsball'?'가을야구, 그 뒤':'끝난 사건에 남은 일'};
})(typeof window!=='undefined'?window:globalThis);
