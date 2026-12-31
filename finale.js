/* THE VERDICT v14.3 — the end of a career (planner, 2026-12-25: "은퇴와 마지막 회고도 만들어줘").
 * A judge leaves at 75, or earlier by choice after eight verdicts. Then, one card at a time:
 *  one wrong verdict can still be put right → the numbers → where those people are now → the name the world gives →
 *  a last sentence → a card to keep. The judge goes into the hall (kept on this device, outside the save) and hands one
 *  power to the next judge. Rules are pure (tests/finale.test.cjs). Saved in S.finale = {fixed, name, line, word, at}. */
(root=>{
'use strict';
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));   // our house has its own words (birth.js)
const MIN=8;
/* what the world calls this judge — from what was actually done, the most telling thing first */
const LAWS=['law','solo','pub','corp'];
const NAMES=[
 ['pres','대통령이 된 판사','법조인 출신으로는 다섯 번째 대통령이었다.',x=>x.peak==='pres'],
 ['fell','피고인석에 앉아 본 판사','피고인석에 앉아 재판받는 기분을 직접 겪어 본 유일한 재판장이었다.',x=>!!x.fell],
 ['chief','대법원장이 된 판사','대법원장이 된 뒤에도 재판에 나온 사람들의 말을 끝까지 들었다.',x=>x.peak==='chief'],
 ['supreme','대법관이 된 판사','전국에 열두 명뿐인 대법관 중 한 명이 됐다.',x=>x.peak==='supreme'],
 /* v16 the ones who never sat on a bench, and the two seats beside it */
 ['min','법을 고친 장관','내가 고친 법 조문이 그 뒤로 오래 법정에서 읽혔다.',x=>/법무부/.test(x.top||'')],
 ['pg','검찰총장까지 간 검사','내 결정에 따라 전국 검찰이 움직였기에 신중하게 결재했다.',x=>x.top==='검찰총장'],
 ['cons','헌법을 지킨 재판관','다수의 결정에 반대하며 쓴 의견을 사람들이 더 오래 읽었다.',x=>x.left==='cons'||/^헌법재판/.test(x.top||'')],
 /* v18 as many names for the other two trades as for the bench */
 ['l_head','변호사들이 뽑은 변호사','전국의 변호사들이 투표로 고른 대표였다. 취임식에는 헌 구두를 신고 갔다.',x=>x.never&&/변호사협회장/.test(x.top||'')],
 ['l_tower','맨 꼭대기 층의 변호사','로펌 대표실 창문으로 법원 지붕이 내려다보였다.',x=>x.never&&LAWS.includes(x.left)&&/로펌 대표/.test(x.top||'')],
 ['l_never','의뢰인을 잃지 않은 변호사','사건이 끝난 뒤에도 의뢰인들이 해마다 전화했다.',x=>x.never&&LAWS.includes(x.left)&&x.n>=60&&x.wrong/x.n<=.18],
 ['l_run','질 줄 모르던 변호사','연달아 이긴 사건이 하도 많아 상대편이 숫자를 세 줬다.',x=>x.never&&LAWS.includes(x.left)&&x.best>=14],
 ['l_sorry','지고도 찾아간 변호사','이긴 사건보다 진 사건 의뢰인의 전화번호를 더 오래 갖고 있었다.',x=>x.never&&LAWS.includes(x.left)&&x.wrong/x.n>=.55],
 ['l_free','돈 없는 사람의 변호사','변호사 비용으로 받은 것들을 적어 뒀다. 배추, 감, 87만 원이었다.',x=>x.never&&x.left==='pub'],
 ['l_win','지는 게 드물던 변호사','법정 복도에서 나를 마주친 상대편은 재판이 시작되기도 전에 한숨을 쉬었다.',x=>x.never&&LAWS.includes(x.left)&&x.right/x.n>=.65],
 ['l_corp','안 된다고 말하던 변호사','회의에서 내가 가장 자주 한 말은 “안 됩니다”였다.',x=>x.never&&x.left==='corp'],
 ['l_street','법원 앞 골목의 변호사','사무실 불이 꺼지면 맞은편 국수 가게도 문을 닫았다.',x=>x.never&&x.left==='solo'&&x.right/x.n<.7],
 ['l_stay','끝까지 편이 되어 준 변호사','다들 등을 돌린 사람도 끝까지 변호했다.',x=>x.never&&LAWS.includes(x.left)],
 ['s_never','틀리지 않은 검사','하지 않은 일로 재판에 넘긴 사람이 한 명도 없었다.',x=>x.never&&x.left==='pros'&&x.wrong===0&&x.right/x.n>=.5],
 ['s_regret','끝내 후회한 검사','잘못 재판에 넘긴 사람들의 이름을 적은 수첩을 버리지 못했다.',x=>x.never&&x.left==='pros'&&x.wrong/x.n>=.3],
 ['s_top','후배들이 문 앞에 줄 서던 검사','검사장실 문을 늘 반쯤 열어 뒀다. 후배들은 노크 대신 기침을 했다.',x=>x.never&&x.left==='pros'&&/^검사장$/.test(x.top||'')],
 ['s_pal','형사들이 먼저 찾던 검사','퇴임하는 날 여러 경찰서에서 형사들이 왔다. 다들 사건 얘기만 했다.',x=>x.never&&x.left==='pros'&&x.pals>=3],
 ['s_run','한 번 잡으면 놓지 않던 검사','아무도 안 보는 기록 상자를 끝까지 뒤졌다.',x=>x.never&&x.left==='pros'&&x.best>=12],
 ['s_clean','밥값을 따로 내던 검사','누가 사는 밥이든 내 몫은 내가 냈다. 지갑에 영수증이 가득했다.',x=>x.never&&x.left==='pros'&&x.clean&&x.years>=20&&x.right/x.n<.72],
 ['s_sharp','신중하게 결정한 검사','사건 기록을 살피고 결재를 거부한 덕분에 여러 사람이 집으로 돌아갔다.',x=>x.never&&x.left==='pros'&&x.right/x.n>=.6],
 ['s_read','기록을 끝까지 읽던 검사','“24쪽은 읽어 봤나요?”라는 질문을 평생 기억했다.',x=>x.never&&x.left==='pros'],
 ['f_teach','칠판 앞의 사람','내 제자들이 법정에서 서로 다른 편을 맡아 다투는 모습이 자랑스러웠다.',x=>x.never&&x.left==='prof'],
 ['member','법을 만들러 간 판사','판결만으로 해결할 수 없었던 문제를 법을 만들어 고치려 했다.',x=>x.peak==='member'],
 ['mended','자기 잘못을 바로잡은 판사','잘못된 판결을 바로잡으려고 그 사건의 기록을 다시 살폈다.',x=>x.fixed>0&&x.wrong/x.n<=.5],
 ['never','틀리지 않은 판사','단 한 번도 진실과 반대로 판결하지 않았다.',x=>x.wrong===0&&x.right/x.n>=.6],
 ['regret','끝내 후회한 판사','판결문은 빈틈없이 썼지만 정작 그날 벌어진 일을 잘못 판단했다.',x=>x.wrong/x.n>=.4],
 ['gift','선물을 거절하지 못한 판사','책상 위에는 늘 누군가 두고 간 상자가 있었다.',x=>x.gifts>=3],
 ['sharp','진실을 놓치지 않은 판사','내가 맡은 재판에서는 거짓말을 들키지 않기가 가장 어려웠다.',x=>x.best>=8||x.right/x.n>=.75],
 ['iron','용서가 없던 판사','내가 재판한 피고인은 거의 모두 감옥에 갔다.',x=>x.crim>=5&&x.freed/x.crim<=.15],
 ['doubt','의심할 줄 아는 판사','죄를 입증할 증거가 부족하면 누구에게나 무죄를 선고했다.',x=>x.crim>=5&&x.freed/x.crim>=.6],
 ['door','법복을 벗고 다른 길로 간 판사','판사석에서 내려와 법정 반대편에서 사람들을 다시 만났다.',x=>!!x.left],
 ['quiet','묵묵히 자리를 지킨 판사','사람들에게 이름이 자주 알려지지는 않았지만 매일 재판을 맡았다.',()=>true]
];
/* who never sat on a bench is not called a judge, whatever chair came last */
const nounOf=x=>!x.never?'판사':x.home==='pros'?'검사':x.home==='prof'?'법학자':'변호사';
const nameFor=x=>{const [id,name,line]=NAMES.find(v=>v[3](x)),n=nounOf(x);return {id,name:n==='판사'?name:name.replace(/판사$/,n),line:n==='판사'?line:line.replace('유일한 재판장이었다',`유일한 ${n}였다`)}};
const WORDS=['한 번 더 물어볼걸.','판결문보다 법정에서 만난 사람들의 얼굴이 더 오래 기억에 남는다.','억울하다는 말을 흘려듣지 마세요.','모르겠으면 모르겠다고 썼어야 했다.','그래도 끝까지 들었다.','사람들이 피해를 본 뒤에야 법이 바뀌곤 했다.','내가 잘못 판결한 사건은 그때 재판받은 사람들의 이름까지 다 기억한다.','집에 가서 자고 싶다. 40년째 그랬다.'];
const words=(x,unit)=>{const L=WORDS.filter(w=>!(x.wrong===0&&/잘못 판결/.test(w))&&!(x.years<35&&/40년/.test(w))),o=[];for(let i=0;i<3;i++)o.push(L.splice(Math.floor(unit(i)*L.length),1)[0]);return o};
/* a wrong verdict that can still be put right: someone paying for what they did not do, or not believed */
const canMend=f=>f?.tone==='bad'&&/하지 않은 일|사실대로/.test(f.text);
const mended=t=>/책임을 떠안/.test(t)?['냈던 돈을 돌려받았어요','제 말이 맞았다고 인정한 이 문서를 받으려고 여태 버텼습니다.']:/사실대로/.test(t)?['다시 열린 재판에서 이겼어요','오래 걸렸네요. 이제야 제가 거짓말을 하지 않았다는 게 밝혀졌어요.']:['재심에서 누명을 벗었어요','이제 제 이름을 검색해도 괜찮겠네요.'];
/* years later the line has moved on: a served sentence is over */
const later=(text,out)=>{const m=out&&text.match(/^(하지 않은 일로 )?(.+?) 동안 교도소에 있어야 해요$/);return m?(m[1]?`하지 않은 일로 ${m[2]}을 살고 나왔어요`:`${m[2]}을 살고 나와 다시 시작했어요`):text};
const api={later,MIN,NAMES,nameFor,WORDS,words,canMend,mended};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const R=()=>root.VerdictRun,P=(n,j)=>root.VerdictTrialPlay.quick.P(n,j);
const key=()=>'court_hall'+(root.VerdictAuth?.user?.id?':'+root.VerdictAuth.user.id:'');   // not part of a save: starting over keeps it
const hall=()=>{try{return JSON.parse(localStorage.getItem(key()))||{judges:[]}}catch{return {judges:[]}}};
const keep=h=>{try{localStorage.setItem(key(),JSON.stringify(h))}catch(e){console.warn('hall',e)}};
const lives=()=>(S.fates||[]).filter(f=>NPC[f.id]);
function facts(){
 const c=S.run.count||{},cr=Object.values(S.cases).filter(s=>s?.verdict&&s.sentenced?.kind==='crim');
 const w=S.turn?.wk,B=Object.values(w?.by||{});const nv=!(S.run?.n>0);/* a verdict is a verdict: a case lost as a lawyer is not one. Who never sat on a bench is told by the cases of the desk */
 return {all:nv?w?.n||0:S.run.n+(w?.n||0)-(w?.by?.judge?.n||0),n:nv?w?.n||0:S.run.n,right:nv?w?.ok||0:(c.S||0)+(c.A||0),wrong:nv?B.reduce((a,b)=>a+b.bad,0):c.F||0,best:Math.max(S.run.best||0,w?.best||0),never:!!S.turn?.d?.out&&!S.turn.d.left,crim:cr.length,freed:cr.filter(s=>s.sentenced.side<=0).length,
  gifts:(S.echoes||[]).filter(e=>e.pick==='gift').length,fixed:Object.values(S.cases).filter(s=>s?.corrected).length+(w?.mend||0),peak:S.turn?.d?.peak,fell:S.turn?.d?.fell,left:S.turn?.d?.out?.k,home:Object.entries(w?.by||{}).filter(([k])=>k!=='judge').sort((a,b)=>b[1].n-a[1].n)[0]?.[0]||S.turn?.d?.out?.k,pals:Object.values(w?.det||{}).filter(d=>d.v>=60&&d.n>=3).length,clean:!(S.turn?.d?.seeds||[]).some(s=>root.VerdictDestiny.SEED[s.id]?.w>0),top:S.turn?.d?.bestName,years:Math.max(1,yearsServed()),age:Math.min(75,age())}}
const off=()=>!!S.turn?.d?.out,me=()=>off()?root.VerdictWork.JOB[S.turn.d.out.k][1]:'판사',cnt=n=>off()?`사건 ${n}건`:`판결 ${n}번`,whole=f=>f.all>f.n?`사건 ${f.all}건`:cnt(f.n);
const may=()=>!S.ended&&(S.run?.n||0)+(S.turn?.wk?.n||0)-(S.turn?.wk?.by?.judge?.n||0)>=MIN;
const leave=()=>may()?'<button class="qk-close" data-action="retireAsk">법복을 벗는다</button>':'';
function ask(){const n=openCases().filter(c=>c.generated).length;
 modal('여기서 그만둘까요?',`<p class="fi-lead">${esc(S.name)} ${me()}, ${age()}세. ${whole(facts())}.</p><p>${off()?'지금 일을 그만두면 다시 일할 수 없어요.':'지금 퇴임하면 다시 법정에 설 수 없어요.'}${n?` 맡고 있는 재판 ${n}건은 다른 재판부가 맡아요.`:''}</p>`,
  `<div class="t4-stack"><button class="btn primary full" data-action="dismiss">아직 할 일이 남았다</button><button class="btn outline full" data-action="retireGo">${off()?'그만둔다':'법복을 벗는다'}</button></div>`)}
/* force: a term that is over ends the career however few the cases */
function retire(force){
 if(S.ended||!force&&!may())return;const chair=root.VerdictSeats?.leave?.();S.ended=true;if(chair)(S.finale??={}).chair=chair;const f=facts();
 if(typeof log==='function')log('은퇴',`${age()}세`,`${whole(f)}을 남기고 일을 그만뒀다.`);
 news(`${S.name} ${me()} 은퇴`,off()||f.all>f.n?`${f.years}년 동안 사건 ${f.all}건을 맡았다.`:`${f.years}년 동안 판결 ${f.n}건을 선고했다.`,'법률신문');open()}
/* wherever the player left off */
function open(){
 if(!S.ended||!root.VerdictRun.on()){ui.modal=null;render();return}
 for(const c of openCases())S.cases[c.id].referred=true;S.finale??={};save();const s=S.finale;
 if(s.word)return card();if(s.name)return parting();if(s.fixed===undefined&&mendable().length)return last();s.fixed??=null;farewell()}
const isOut=f=>{const p=NPC[f.id],x=(p?.custodyHistory||[]).filter(v=>v.caseId===f.caseId).at(-1);return !!x&&(x.releasedWeek!=null||x.releaseWeek<=S.week)};
const row=(f,btn,i)=>`<${btn?`button type="button" data-action="finaleMend" data-i="${i}"`:'div'} class="${f.tone}">${avatar(f.id)}<span><b>${esc(NPC[f.id].name)}</b><small>${esc(later(f.text,isOut(f)))}</small></span></${btn?'button':'div'}>`;
const mendable=()=>lives().filter(f=>canMend(f)&&NPC[f.id]?.alive!==false).slice(-3).reverse();
function last(){
 modal('마지막으로 하나만',`<i data-juice="echo" hidden></i><p class="fi-lead">퇴임 전날 밤, 책상 위에 사건 기록이 남아 있어요. 한 사건만 다시 살펴볼 수 있어요.‖어느 사건을 다시 살펴볼까요?</p><div class="cr-lives fi-pick">${mendable().map((f,i)=>row(f,true,i)).join('')}</div>`,
  '<button class="qk-close" data-action="finaleMend" data-i="-1">기록을 덮고 나간다‖hide</button>')}
function mend(i){
 const s=S.finale;if(!s||s.fixed!==undefined)return;const f=mendable()[i];
 if(!f){s.fixed=null;save();return modal('불을 껐습니다','<i data-juice="echo" hidden></i><p class="cr-result">사건 기록을 다시 살펴보지 않고 책상에 그대로 두고 나왔어요.</p>',next('finaleNext'))}
 const [now,say]=mended(f.text);s.fixed=f.caseId;f.text=now;f.tone='good';R().setRight(f.caseId);
 if(typeof remember==='function')remember(f.id,'다시 만남',`${S.name} 판사가 퇴임 전에 사건 기록을 다시 살펴봤다`,f.caseId);save();
 modal(`${P(NPC[f.id].name,'이')} 찾아왔어요`,`<i data-juice="echo" hidden></i><div class="j-face cr-fate good"><span class="cv-portrait">${avatar(f.id)}</span><div><b>${esc(NPC[f.id].name)}</b><p>${esc(now)}</p></div></div><blockquote class="t4-excerpt t4-reveal-a">“${esc(say)}”</blockquote>`,next('finaleNext'))}
const next=(a,l='다음 ▶')=>`<button class="btn primary full" data-action="${a}">${l}</button>`;
const tile=(n,l,x='')=>`<div class="${x}"><b data-count="${n}">${n}</b><small>${l}</small></div>`;
/* somebody who held more than one job is told about each, in its own words */
const byJob=()=>{const c=S.run?.count||{},J=root.VerdictWork?.JOB||{},L=[...(S.run?.n?[['재판장',S.run.n,(c.S||0)+(c.A||0),'맞게 봤다']]:[]),...Object.entries(S.turn?.wk?.by||{}).filter(([k,b])=>k!=='judge'&&b.n&&J[k]).map(([k,b])=>[J[k][1],b.n,b.ok,['law','solo','pub','corp'].includes(k)?'이겼다':'맞게 봤다'])];return L.length<2?'':`<ul class="fi-jobs">${L.map(([n,a,b,w])=>`<li><b>${esc(n)}</b><span>${a}건 가운데 ${b}건 ${w}</span></li>`).join('')}</ul>`};
function farewell(){
 const x=facts();try{root.VerdictLetter?.prepare()}catch(e){console.warn('book',e)}
 modal(off()?'일을 그만두는 날':'법복을 벗는 날',`<i data-juice="season" hidden></i><img class="fi-art" src="./art/courtroom.jpg" alt="" width="640" height="400"><p class="se-head">${x.years}년.<br>${whole(x)}.</p><div class="se-tiles">${tile(x.right,x.never&&LAWS.includes(x.left)?'이긴 사건':'가려낸 진실','good')}${tile(x.wrong,x.never&&LAWS.includes(x.left)?'진 사건':'오판',x.wrong?'bad':'')}${tile(x.best,'최고 연속')}</div>${S.finale?.chair?`<blockquote class="t4-excerpt">${esc(S.finale.chair)}</blockquote>`:''}${byJob()}${root.VerdictGrowth?.grown()||''}<p class="se-sum">${x.top?`가장 높은 직책 · ${esc(x.top)}<br>`:''}${x.never?'':`${esc(R().stepName(S.run.step||1))} · `}${x.age}세</p>${(L=>L.length?`<h4>사진첩에서</h4><ol class="mo-past">${L.slice(-6).map(([y,t])=>`<li><small>${y}년</small><b>${esc(t)}</b></li>`).join('')}</ol>`:'')(root.VerdictCircle?.photos()||[])}`,next('finalePeople','그 사람들은 지금 ▶'))}
function people(){
 const L=lives(),fx=L.find(f=>f.caseId===S.finale.fixed),bad=L.filter(f=>f.tone==='bad'&&f!==fx).slice(-3),good=L.filter(f=>f.tone!=='bad'&&f!==fx).slice(-3-(3-bad.length)-(fx?0:1)),show=[fx,...good,...bad].filter(Boolean).slice(0,6);
 modal('그 사람들은 지금',`<i data-juice="echo" hidden></i><div class="cr-lives fi-people">${(l=>l?`<div class="good"><img class="avatar" src="./art/people/${l.img}.webp" alt=""><span><b>${esc(l.name)}</b><small>${esc(l.text)}</small></span></div>`:'')(root.VerdictSaga?.later?.())}${(root.VerdictOpen?.later?.()||[]).map(l=>`<div class="good"><img class="avatar" src="./art/people/${l.img}.webp" alt=""><span><b>${esc(l.name)}</b><small>${esc(l.text)}</small></span></div>`).join('')}${!root.VerdictSaga?.other?.()&&!S.turn?.sg?.end&&root.VerdictStory&&S.turn?.tale?.length&&root.VerdictStory.childNow(S.turn.f,S.turn.tale)?`<div class="good"><img class="avatar" src="./art/people/f1-4.webp" alt=""><span><b>서은결</b><small>${esc(root.VerdictStory.childNow(S.turn.f,S.turn.tale))}</small></span></div>`:''}${(c=>c?`<div class="good"><i class="ci-kid">${esc(c.name[0])}</i><span><b>${esc(c.name)}</b><small>${esc(c.text)}</small></span></div>`:'')(root.VerdictCircle?.family())}${(l=>l?`<div class="${l.good?'good':'bad'}">${l.img?`<img class="avatar" src="./art/people/${l.img}.webp" alt="">`:`<i class="ci-kid">${esc(l.name[0])}</i>`}<span><b>${esc(l.name)}</b><small>${esc(l.text)}</small></span></div>`:'')(root.VerdictLove?.last())}${(l=>l?`<div class="good"><img class="avatar" src="./art/people/${l.img}.webp" alt=""><span><b>${esc(l.name)}</b><small>${esc(l.text)}</small></span></div>`:'')(root.VerdictLongcase?.later?.())}${(l=>l?`<div class="good"><img class="avatar" src="./art/people/${l.img}.webp" alt=""><span><b>${esc(l.name)}</b><small>${esc(l.text)}</small></span></div>`:'')(root.VerdictCrew?.later?.())}${show.map(f=>row(f)).join('')}</div>${L.length>show.length?`<p class="se-note">그리고 ${L.length-show.length}명이 더 있어요</p>`:''}`,next('finaleName','세상은 이렇게 기억해요 ▶'))}
function named(){
 const s=S.finale,v=nameFor(facts());s.name=v.name;s.line=v.line;save();
 modal('세상이 붙인 이름',`<i data-juice="decide" hidden></i><div class="fi-self">${avatar('self',S.style)}</div><div class="j-stamped"><span class="j-stamp exclude fi-stamp" data-c="red">${esc(v.name)}</span></div><p class="cr-line">${esc(S.name)}</p><p class="fi-lead fi-center">${esc(v.line)}</p>`,next('finaleWord'))}
function parting(){
 const L=words(facts(),i=>root.VerdictTrialCore.unit(S.name+':word:'+S.run.n+':'+i));
 modal('마지막 한마디',`<i data-juice="echo" hidden></i><p class="fi-lead">${S.turn?.d?.out?'집':'법원'} 앞에서 기자가 묻습니다.‖“후배들에게 어떤 말을 남기시겠어요?”</p><div class="qk-opts">${L.map((w,i)=>`<button class="qk-opt" style="--i:${i}" data-action="finaleSay" data-w="${esc(w)}"><span><span>${esc(w)}</span></span></button>`).join('')}</div>`,'<span hidden></span>')}
function say(w){
 const s=S.finale;if(!s?.name||s.word||!WORDS.includes(w))return;s.word=w;const x=facts(),h=hall();
 h.judges.push({name:S.name,title:s.name,line:s.line,word:w,n:x.n,never:x.never?1:0,right:x.right,wrong:x.wrong,best:x.best,years:x.years,age:x.age,style:S.style,step:S.turn?.d?.bestName||R().stepName(S.run.step)});h.judges=h.judges.slice(-30);s.at=h.judges.length;keep(h);save();card()}
const quote=j=>`<div class="fi-card"><small>THE VERDICT</small><b>${esc(j.name)}</b><em>${esc(j.title)}</em><p>“${esc(j.word)}”</p><span>${j.years}년 · ${j.never?`사건 ${j.n}건 · 이기거나 맞힌 ${j.right} · 놓친 ${j.wrong}`:`판결 ${j.n}번 · 가려낸 진실 ${j.right} · 오판 ${j.wrong}`}</span></div>`;
const mine=()=>{const x=facts(),s=S.finale;return {name:S.name,title:s.name,word:s.word,years:x.years,n:x.n,never:x.never,right:x.right,wrong:x.wrong}};
function card(){
 const pw=Object.keys(S.powers||{});
 modal('한 판사의 기록',`<i data-juice="verdict" hidden></i>${quote(mine())}`,
  `<div class="t4-stack">${root.VerdictLetter&&S.turn?.k?'<button class="btn outline full" data-action="leRead">책상 위의 원고를 읽는다</button>':''}<button class="btn primary full" data-action="${pw.length?'heirAsk':'heirGo'}">다음 판사로 시작하기 ▶</button><button class="btn outline full" data-action="finaleSave">카드 저장하기</button><button class="qk-close" data-action="hallOpen">지난 판사들</button></div>`)}
function heirAsk(){const pw=Object.keys(S.powers||{}).slice(0,6);
 modal('무엇을 물려줄까요?',`<p class="fi-lead">책상 서랍에 물건을 하나만 남길 수 있어요. 다음 판사가 첫 재판부터 쓸 수 있어요.</p><div class="cr-powers">${pw.map((k,i)=>`<button type="button" data-action="heirGo" data-k="${k}" style="--i:${i}"><b>${R().POWERS[k].name}</b><span>${R().POWERS[k].line}</span></button>`).join('')}</div>`,'<button class="qk-close" data-action="finaleOpen">돌아가기</button>')}
function heirGo(k){const on=root.VerdictAuth?.user;
 modal('새로운 판사로 시작할까요?',`<p>${esc(S.name)} 판사는 ‘지난 판사들’에 남아요. ${on?'지금 기록은 나중에 ‘보관된 기록’에서 다시 불러올 수 있어요.':'새로 시작하면 지금까지 진행한 기록이 새 기록으로 바뀌어요.'}</p>${k?`<p><b>${R().POWERS[k].name}</b>${P(R().POWERS[k].name,'을').slice(R().POWERS[k].name.length)} 물려줘요.</p>`:''}`,
  `<div class="t4-stack"><button class="btn primary full" data-action="heirStart" data-k="${esc(k||'')}">새 판사로 시작 ▶</button><button class="qk-close" data-action="finaleOpen">돌아가기</button></div>`)}
async function start(k,el){
 if(!S.finale?.word)return;el.disabled=true;const h=hall();h.next={from:S.name,title:S.finale.name,k:R().POWERS[k]?k:null};keep(h);
 try{if(root.VerdictAuth?.user)await root.VerdictAuth.resetCareer();else wipeGame()}catch(e){delete h.next;keep(h);el.disabled=false;toast(e?.message||'새로 시작하지 못했어요. 기록은 그대로 있어요.')}}
function openHall(){const L=hall().judges.slice().reverse();
 modal('지난 판사들',L.length?`<div class="fi-hall">${L.map(quote).join('')}</div>`:'<p>아직 퇴임한 판사가 없어요.</p>',S.ended?'<button class="qk-close" data-action="finaleOpen">돌아가기</button>':null)}
/* the card as a picture: this judge's own numbers and words, nobody else's name */
async function savePicture(){
 const j=mine(),W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),F=(w,s)=>`${w} ${s}px -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif`,wrap=root.VerdictPlayLoop.wrap;
 g.fillStyle='#141c27';g.fillRect(0,0,W,H);g.strokeStyle='#d9b36a';g.lineWidth=4;g.strokeRect(48,48,W-96,H-96);g.textAlign='center';g.textBaseline='top';
 const put=(t,y,w,s,col,lh,max=3)=>{g.font=F(w,s);g.fillStyle=col;for(const l of wrap(g,t,W-240,max)){g.fillText(l,W/2,y);y+=lh}return y};
 put('THE VERDICT',130,800,36,'#d9b36a',50);put(j.name,300,800,104,'#fff8e8',120,1);let y=put(j.title,450,700,54,'#ffb59f',72,2);put(`“${j.word}”`,Math.max(y+70,640),600,58,'#fff8e8',86,4);
 [[j.n,j.never?'사건':'판결'],[j.right,j.never?'이긴 쪽':'가려낸 진실'],[j.wrong,j.never?'틀린 쪽':'오판']].forEach(([n,l],i)=>{const x=W/2+(i-1)*290;g.font=F(800,92);g.fillStyle='#fff8e8';g.fillText(n,x,1010);g.font=F(500,34);g.fillStyle='#b9c0cc';g.fillText(l,x,1120)});put(`${j.years}년의 기록`,1215,600,36,'#d9b36a',44);
 const b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b)return toast('카드를 만들지 못했어요.');const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`${j.name}-기록.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const endedCard=()=>S.ended&&root.VerdictRun.on()?`<section class="cr-card fi-home"><b>${esc(S.name)} ${me()}${off()?'의 근무가 끝났어요':'는 판사를 그만뒀어요'}</b><p>${cnt(facts().n)}이 남았어요.</p><button class="btn primary full" data-action="finaleOpen">${S.finale?.word?'한 판사의 기록':'마지막 회고'} ▶</button></section>`:'';

/* the next judge finds what was left in the drawer */
const note=()=>{const n=hall().next;if(!n||S.name)return '';const w=n.k&&R().POWERS[n.k]?.name;return `<p class="fi-heir">책상 서랍에 쪽지가 있어요. ${esc(n.from)} 판사, ‘${esc(n.title)}’의 자리였습니다.${w?` <b>${w}</b>${P(w,'을').slice(w.length)} 물려받아요.`:''}</p>`};
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action||'';
 const go={retireAsk:ask,retireGo:()=>retire(),finaleOpen:open,finaleMend:()=>mend(+el.dataset.i),finaleNext:farewell,finalePeople:people,finaleName:named,finaleWord:parting,finaleSay:()=>say(el.dataset.w),finaleSave:savePicture,heirAsk,heirGo:()=>heirGo(el.dataset.k),heirStart:()=>start(el.dataset.k,el),hallOpen:openHall}[a];
 if(go){e.preventDefault();go();return}
 const out=before(e);
 if(a==='start'&&S.name&&!S.run){const h=hall(),n=h.next;if(n){S.heir=n;if(n.k)S.powers={...(S.powers||{}),[n.k]:1};delete h.next;keep(h);save()}}
 return out};
root.VerdictFinale={may,...api,retire,leave,open,endedCard,facts,hall,note,keep};
if(!S.name&&hall().next&&/judge-creator/.test(ui.modal||''))setup();   // the maker was drawn before this file arrived
})(typeof window!=='undefined'?window:globalThis);
