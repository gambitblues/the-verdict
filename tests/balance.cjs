/* v15.5 the balance pipeline (planner, 2026-12-28: "저 게임도 능력치는 결국 풀이 되는 현상이 많더라. 밸런싱을 잘 잡아야 할 것 같아, 파이프라인이").
 * Eight kinds of player live whole lives — graduation to 75 — by the game's own rules (days · month · prologue · campus · circle · destiny).
 * One of them only wants to fill every bar. The gates below say what may never happen again after somebody changes a number.
 *   node tests/balance.cjs            the table and the gates (exit 1 when one breaks)
 *   node tests/balance.cjs --write    the same, and docs/BALANCE.md
 *   node tests/balance.cjs --lives 300 */
'use strict';
const fs=require('fs'),D=require('../days.js'),M=require('../month.js'),P=require('../prologue.js'),C=require('../campus.js'),St=require('../story.js'),K=require('../circle.js'),F=require('../destiny.js');
const arg=n=>{const i=process.argv.indexOf(n);return i<0?null:process.argv[i+1]},LIVES=+(arg('--lives')||120),S5=D.STATS,H=F.hash;
const fxOf=id=>({study:'law',field:'insight',meet:'heart',body:'body',talk:'fame'}[id]);
/* ---- who plays. next(s): the thing to do now · sleep(s) · lead 0 no · 1 a little · 2 big · 3 big, but only friends and good odds · tempt */
const cyc=(...L)=>s=>L[(s.k+s.m)%L.length],need=s=>!s.who.hard&&(s.hp<34||s.st.stress>68)||s.st.stress>84;
const KIND={
 '골고루':{next:cyc('trial','study','body','meet','field','home'),lead:1,tempt:'clean'},
 '한 우물':{next:s=>{const g=S5.filter(k=>k!=='fame').sort((a,b)=>s.top[b]-s.top[a])[0],a={insight:'field',law:'study',heart:'meet',body:'body'}[g];return cyc(a,'trial',a,a,'rest')(s)},lead:0,tempt:'clean'},
 '잠 안 자고':{hard:1,next:cyc('trial','study','field'),sleep:()=>2,lead:0,tempt:'clean'},
 '사람 좋아하는':{next:cyc('meet','trial','home','meet','talk'),lead:3,tempt:'clean'},
 '한 방 노리는':{next:cyc('meet','trial','meet','field'),lead:2,tempt:'greedy'},
 '몸이 먼저':{next:cyc('body','trial','rest','field'),sleep:()=>0,lead:0,tempt:'clean'},
 '아무거나':{next:s=>['trial','study','body','meet','field','home','rest','talk'][Math.floor(s.u('a',s.m,s.k)*8)],lead:1,tempt:'random'},
 /* the one who breaks games: whatever adds most right now, sleep used like a tool */
 '다 채우려는':{next:s=>{let b='study',v=-1;for(const id of ['study','field','meet','body','talk']){const k=fxOf(id),x=D.gainOf(s.st[k],s.top[k])*(s.did.has(id)?(D.REP[id]?.[k]||0)*D.RATE.again:8);if(x>v){v=x;b=id}}return b},sleep:s=>s.hp>58?2:s.hp<36?0:1,lead:3,tempt:'clean',trials:1}};
function school(seed,who,u){const st=P.start(),acc={},f={},done=[],log={},fields={},top=D.tops(seed);let hp=85;const s={who,st,top,u,did:D.tally()};
 for(let t=0;t<P.TURNS;t++){let c;while((c=P.next(t,done,{...f,_:st}))){const ok=c.a.filter(o=>!o[3]?.need||Object.entries(o[3].need).every(([k,v])=>st[k]>=v)),o=ok[Math.floor(u('p',c.id)*ok.length)],x={...f,_:st},fx=P.val(o[2],x);done.push(c.id);D.grow(st,acc,fx,D.RATE.tale,20,top);St.flags(f,fx)}
  const ph=P.phase(t,f);if(t<16){const L=C.offer(t,ph,seed),pk=[];for(const c of L)if(pk.length<C.limit(ph)&&!C.clash(pk,c))pk.push(c);for(const {c,ok} of C.enrol(pk,t,seed)){const x=ok?c:C.instead(c,pk,t,seed)||c;D.grow(st,acc,x.fx,D.RATE.course,20,top)}}
  const gr=ph==='univ'?'u':ph==='work'?'w':'p',max=D.hpMax(20,st.body);hp=Math.min(max,hp+8);s.hp=hp;s.m=t;s.k=0;const sl=who.sleep?who.sleep(s):1;let ap=D.turns(D.len(st.body,hp,sl));const did=s.did=D.tally();
  for(;ap>0&&s.k<18;s.k++){s.hp=hp;let id=need(s)?'rest':{trial:'study',meet:'friend',field:'news',talk:'work',home:'home',body:'body',study:'study',rest:'rest'}[who.next(s)];ap--;hp=D.tire(hp,id==='friend'?'map':id,1,sl,max);if(id==='news'){if(!did.has(id))D.grow(st,acc,{insight:3,law:2},D.RATE.card,20,top)}else if(id==='friend')D.grow(st,acc,{heart:5,stress:-4},D.RATE.card,20,top);else if(did.has(id))D.grow(st,acc,D.REP[id]||{},D.RATE.card*D.RATE.again,20,top);else{const c=P.CARDS.find(c=>c.id===id),L=c.s[gr],x=L[(log[id]=(log[id]||0)+1)%L.length];D.grow(st,acc,x[1+Math.floor(u('c',t,s.k)*2)][2],D.RATE.card,20,top)}did.add(id)}
  D.wear(st,acc,did,20,{},.5);if(hp<=15||st.stress>=90)hp=45;st.stress=D.cap(st.stress+(st.stress>=90?-30:6),0,100)}
 return {st,acc,f,top}}
const val=(x,f)=>typeof x==='function'?x(f):x;
function life(seed,who){const u=(...a)=>H(seed,...a),{st,acc,f,top}=school(seed,who,u);for(const k of S5)st[k]=Math.max(k==='fame'?5:25,st[k]);st.stress=20;
 const d=F.blank(seed),c=K.blank(0,{sori:2,sechan:1},f),s={who,st,top,u,f,hp:80,m:0,k:0},out={at:{},fell:0,n:0,right:0,wrong:0,pt:0,nd:[],allNodes:0,hab:0,worst:0,fall:0,turns:[]},tale=[];let cash=1250,sal=340,debt=0,house=0,leads=[],hist=[],dirty=0,leadAt=-9,scar=0,half=0,step=1;
 for(let m=1;m<=480&&35+m/12<75;m++){s.m=m;const age=35+m/12,yr=2027+Math.floor((m+2)/12),max=D.hpMax(age,st.body,scar);s.hp=Math.min(max,s.hp+3);const sl=who.sleep?who.sleep(s):s.hp<42?0:1,l=D.len(st.body,s.hp,sl);let ap=D.turns(l)+(out.nd.includes('o3')?1:0);if(half){ap=Math.ceil(ap/2);half=0}out.turns.push(ap);const did=s.did=D.tally();let tr=0;
  let ch;while((ch=St.next(m,tale))){const ok=ch.a.filter(o=>!o[3]?.need||Object.entries(o[3].need).every(([k,v])=>st[k]>=v)),x={...f,_:st},o=ok[Math.floor(u('s',ch.id)*ok.length)],fx=val(o[2],x);tale.push(ch.id);D.grow(st,acc,fx,D.RATE.judgeTale,age,top);St.flags(f,fx)}
  for(s.k=0;ap>0&&s.k<20;s.k++){let id=need(s)?'rest':who.next(s);if(who.trials&&!tr&&ap>=4&&s.hp>45)id='trial';const cost=Math.max(2,(st.body>=70?3:4)-(out.nd.includes('o1')?1:0));if(id==='trial'&&(ap<cost||tr>=3))id=ap>1?'study':'home';
   if(id==='trial'){ap-=cost;tr++;s.hp=D.tire(s.hp,'trial',cost,sl,max);const eye=.5+(st.insight-45)*.0035+(st.law-50)*.003+(st.heart-45)*.0015+(out.nd.includes('c2')?.04:0)-(s.hp<30?.08:0),r=u('t',m,tr),g=r<eye*.38?'S':r<eye?'A':r<eye+.2?'B':r<eye+.32?'C':'F';out.n++;if('SA'.includes(g))out.right++;if(g==='F')out.wrong++;step=Math.min(20,1+Math.floor(out.right/9));out.pt+=D.EARN[g];D.grow(st,acc,M.AFTER[g],D.RATE.judgeTale,age,top);did.add(id);continue}
   ap--;s.hp=D.tire(s.hp,id,1,sl,max,out.nd.includes('p2')?1.5:1);const again=did.has(id);did.add(id);
   if(id==='meet'){const ids=Object.keys(c.met).filter(x=>!c.gone[x]),who2=ids[Math.floor(u('w',m,s.k)*ids.length)]||'haneul',good=u('g',m,s.k)<.45+st.heart*.004;K.bump(c,who2,good?13:-4,m);if(u('new',m,s.k)<.25){const all=Object.keys(K.PEOPLE);K.bump(c,all[Math.floor(u('nn',m,s.k)*all.length)],5,m)}D.grow(st,acc,{heart:3,stress:-5},D.RATE.judgeTale*(again?.6:1),age,top);
    if(who.lead&&m-leadAt>=3&&u('l',m,s.k)<.45){const id=K.leadFor({leads:leads.map(x=>({id:x.id})),hist},Object.keys(c.met),u('lw',m,s.k)),L=id&&K.LEADS[id];if(L&&!(L[9]&&who.tempt==='clean')){const p=K.chanceOf(L,c.v[L[0]]??40,st.insight),q=K.stakes(cash),ev=p/100*L[4]+(1-p/100)*(.3+.7*L[5]);if(q.length&&(who.lead<3||ev>1.12)){const a=who.lead===1?q[0]:q.at(-1);cash-=a;leads.push({id,L,a,p,due:m+L[6]});hist.push([id]);leadAt=m;if(L[9])F.plant(d,L[9],yr)}}}continue}
   const A=M.ACTS.find(a=>a.id===id),L=A?.s,x=!again&&L?.length?L[Math.floor(u('sc',m,s.k)*L.length)]:null,o=x&&(x.slice(1).find(o=>o[3]&&Object.entries(o[3]).every(([k,v])=>st[k]>=v))||x.slice(1).find(o=>!o[3]));D.grow(st,acc,again?D.REP[id]||{stress:2}:o[2],D.RATE.judge*(again?D.RATE.again:1)*(out.nd.includes('o2')&&['study','field'].includes(id)?1.3:1),age,top)}
  K.drift(c,m);D.wear(st,acc,did,age);if(st.stress>=90||s.hp<=15){out.fell++;half=1;scar++;s.hp=Math.min(max,Math.max(45,s.hp));st.stress-=30;cash-=150}st.stress=D.cap(st.stress+3,0,100);
  /* money */ const keep=D.keep?.({house,child:f.married&&m>30?Math.floor((m-30)/12):-1,pet:m>8})||0;cash+=sal-145-keep;if(m%12===10)sal+=Math.min(26,11+Math.floor(m/60));for(const l of leads.filter(l=>l.due===m)){const g=K.back(l.L,K.roll(l.L,l.p,u('r',l.id,l.due)),l.a);cash+=g;if(l.L[9]&&g>l.a)dirty+=g}leads=leads.filter(l=>l.due>m);if(cash<0){debt-=cash;cash=0}if(debt>0){const i=D.interest?D.interest(debt,0):debt*.004;debt+=i;const p=Math.min(debt,cash,Math.max(sal*.45,cash*.3));debt-=p;cash-=p}out.worst=Math.max(out.worst,debt);for(const [h,p] of [[1,8000],[2,22000],[3,50000]])if(house===h-1&&cash>p*1.6){cash-=p;house=h}
  /* points, habits */ const n=D.NODES.find(n=>D.open(out.nd,n[0])&&out.pt>=n[4]);if(n){out.pt-=n[4];out.nd.push(n[0]);if(out.nd.length===9)out.allNodes=age}
  /* temptation, what comes up, promotion */ const x={d,st,f,n:out.n,right:out.right,wrong:out.wrong,step,close:K.close(c),debt,year:yr,last:2067};if(m%(m<30?5:11)===0&&!d.out){const t=F.tempt(x);if(t){d.done.push(t.id);let L=t.a.map((o,i)=>i).filter(i=>!t.a[i][3]?.go),o;const bad=i=>t.a[i][3]?.seed&&F.SEED[t.a[i][3].seed].w>0;o=who.tempt==='clean'?L.find(i=>!bad(i)):who.tempt==='greedy'?L.find(bad)??L[0]:L[Math.floor(u('to',m)*L.length)];const z=t.a[o??L[0]];D.grow(st,acc,z[2],D.RATE.judgeTale,age,top);if(z[3]?.seed)F.plant(d,z[3].seed,yr)}}
  if(m%12===11){const e=F.bloom(d,yr,u);if(e){e.up=1;const w=F.SEED[e.id].w;F.hurt(d,w,yr);if(w>=3)out.fall++;if(['land','stake'].includes(e.id)&&dirty){cash-=dirty*1.5;dirty=0}D.grow(st,acc,{fame:w?-6*w:9,stress:w*5},D.RATE.judgeTale,age,top)}if(F.due(x)){const o=F.odds(x);let p=o.p;if(o.to.hear)p*=Math.max(.1,.9-F.dig(d,u).length*.22);if(u('rk',yr)*100<p){d.rank++;d.since=yr;d.miss=0;out.pt+=3;D.grow(st,acc,{fame:10},D.RATE.judgeTale,age,top)}else d.miss=(d.miss||0)+1}}
  if([12,60,120,240,360,470].includes(m))out.at[Math.round(age)]={...st,hp:Math.round(s.hp),cash:Math.round(cash-debt),max}}
 return {...out,rank:d.rank,close:K.close(c),cash:cash-debt,house,top}}
const med=(a,q=.5)=>a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*q))],mean=a=>a.reduce((x,y)=>x+y,0)/a.length,five=s=>mean(S5.map(k=>s[k]));
const T={};for(const [n,w] of Object.entries(KIND)){const L=Array.from({length:LIVES},(_,i)=>life(i*7+1,w)),at=a=>L.map(l=>l.at[a]);T[n]={L,avg45:mean(at(45).map(five)),avg55:mean(at(55).map(five)),avg75:mean(at(74).map(five)),best55:med(at(55).map(s=>Math.max(...S5.map(k=>s[k])))),low55:med(at(55).map(s=>Math.min(...S5.map(k=>s[k])))),full:mean(at(55).map(s=>S5.filter(k=>s[k]>=90).length)),fullEver:Math.max(...L.flatMap(l=>Object.values(l.at).map(s=>S5.filter(k=>s[k]>=90).length))),hp:med(at(65).map(s=>s.hp)),fell:mean(L.map(l=>l.fell)),acc:mean(L.map(l=>l.right/l.n)),n:med(L.map(l=>l.n)),top4:mean(L.map(l=>l.rank>=4))*100,r3:mean(L.map(l=>l.rank>=3))*100,cash:med(L.map(l=>l.cash)),cashLo:med(L.map(l=>l.cash),.1),cashHi:med(L.map(l=>l.cash),.9),debt:mean(L.map(l=>l.worst>3000))*100,close:mean(L.map(l=>l.close)),nodes:med(L.map(l=>l.allNodes||99)),fall:mean(L.map(l=>l.fall>0))*100,t0:med(L.flatMap(l=>l.turns),.02),t1:med(L.flatMap(l=>l.turns),.98),s55:Object.fromEntries(S5.map(k=>[k,Math.round(med(at(55).map(s=>s[k])))]))}}
/* ---- what may never happen */
const V=Object.values(T),G=[],gate=(n,ok,v)=>G.push([n,!!ok,v]),f1=n=>n.toFixed(1),X=T['다 채우려는'];
gate('아무도 다섯 칸을 다 채우지 못한다 (90 넘는 능력, 평생 많아야 둘)',Math.max(...V.map(t=>t.fullEver))<=2,Math.max(...V.map(t=>t.fullEver)));
gate('다 채우려고 달려도 55세 평균은 70을 넘지 않는다',X.avg55<=70,f1(X.avg55));
gate('한 우물을 파면 55세에 최고 능력이 82를 넘는다',T['한 우물'].best55>=82,T['한 우물'].best55);
gate('한 우물은 대가가 있다 (가장 낮은 능력 45 아래)',T['한 우물'].low55<45,T['한 우물'].low55);
gate('아무거나 눌러도 살 만하다 (55세 평균 38~60)',T['아무거나'].avg55>=38&&T['아무거나'].avg55<=60,f1(T['아무거나'].avg55));
gate('45세보다 55세에 더 자라 있다 (성장이 일찍 끝나지 않는다)',V.filter(t=>t.avg55>t.avg45+.8).length>=5,V.map(t=>f1(t.avg55-t.avg45)).join(' '));
gate('늙는다 (74세 평균은 55세보다 많이 오르지 않는다)',V.every(t=>t.avg75<=t.avg55+4),V.map(t=>f1(t.avg75-t.avg55)).join(' '));
gate('잠을 안 자면 쓰러진다, 보통은 드물다',T['잠 안 자고'].fell>=3&&T['골고루'].fell<=2,`${f1(T['잠 안 자고'].fell)} / ${f1(T['골고루'].fell)}`);
gate('한 달은 6번에서 15번 사이',V.every(t=>t.t0>=3&&t.t1<=16)&&Math.max(...V.map(t=>t.t1))>=10,V.map(t=>t.t0+'~'+t.t1).join(' '));
gate('법관 포인트 아홉 개를 다 배우는 건 45세 뒤',Math.min(...V.map(t=>t.nodes))>=45,Math.min(...V.map(t=>t.nodes)).toFixed(0)+'세');
const best=k=>Object.entries(T).sort((a,b)=>b[1][k]-a[1][k])[0][0];
gate('정답이 하나가 아니다 (판결·돈·사람·건강에서 1등이 셋 이상)',new Set(['acc','cash','close','hp'].map(best)).size>=3,['acc','cash','close','hp'].map(k=>k+':'+best(k)).join(' · '));
gate('도박은 위험하다 (크게 거는 사람: 운 나쁘면 안 거는 사람 아래, 가운데도 아래)',T['한 방 노리는'].cashLo<T['한 우물'].cash*.5&&T['한 방 노리는'].cash<T['한 우물'].cash,[T['한 방 노리는'].cashLo,T['한 방 노리는'].cash,T['한 우물'].cash].map(n=>f1(n/1e4)+'억').join(' / '));
gate('유혹에는 값이 있다',T['한 방 노리는'].fall>T['골고루'].fall+30,`${f1(T['한 방 노리는'].fall)}% / ${f1(T['골고루'].fall)}%`);
gate('대법관은 드물다, 없지는 않다 (어떤 삶도 45% 아래, 하나는 5% 위)',Math.max(...V.map(t=>t.top4))<45&&Math.max(...V.map(t=>t.top4))>5,V.map(t=>Math.round(t.top4)+'%').join(' '));
const eok=n=>f1(n/1e4)+'억',row=([n,t])=>`| ${n} | ${S5.map(k=>t.s55[k]).join(' · ')} | ${f1(t.avg45)} → ${f1(t.avg55)} → ${f1(t.avg75)} | ${f1(t.full)} | ${t.t0}~${t.t1} | ${f1(t.fell)} | ${t.hp} | ${Math.round(t.acc*100)}% / ${t.n} | ${Math.round(t.r3)}% / ${Math.round(t.top4)}% | ${eok(t.cashLo)} · ${eok(t.cash)} · ${eok(t.cashHi)} | ${f1(t.close)} |`;
const table=`| 성격 | 55세 통찰·법리·공감·체력·평판 | 평균 45→55→74세 | 90 넘는 칸 | 한 달 | 쓰러짐 | 65세 건강 | 맞힌 판결 / 수 | 법원장 / 대법관 | 74세 돈 (나쁨·보통·좋음) | 평생 친구 |\n|---|---|---|---|---|---|---|---|---|---|---|\n${Object.entries(T).map(row).join('\n')}`,gates=G.map(([n,ok,v])=>`- ${ok?'✓':'✗'} ${n} — ${v}`).join('\n');
module.exports={T,G,life,KIND};
if(require.main===module){console.log(table.replace(/\|---[-|]*\n/,'')+'\n\n'+gates);const bad=G.filter(g=>!g[1]);if(process.argv.includes('--write'))fs.writeFileSync('docs/BALANCE.md',`# 밸런스 표\n\n\`node tests/balance.cjs --write\`가 만든다. 손으로 고치지 않는다. 여덟 성격이 졸업식부터 74세까지 ${LIVES}번씩 산 결과.\n\n${table}\n\n## 지켜야 하는 선\n${gates}\n\n## 숫자를 고칠 때\n1. \`days.js\`(성장·닳기·건강·이자), \`circle.js\` LEADS(소스), \`destiny.js\`(인사)를 고친다.\n2. \`node tests/balance.cjs\`를 돌린다. ✗가 하나라도 있으면 배포하지 않는다.\n3. 선 자체를 옮기고 싶으면 \`tests/balance.cjs\`의 gate를 고치고 이유를 CHANGELOG에 적는다.\n4. \`--write\`로 이 표를 새로 쓴다.\n`);console.log(bad.length?`\n${bad.length} gate(s) broken`:`\nbalance passed · ${LIVES} lives × ${Object.keys(KIND).length}`);process.exitCode=bad.length?1:0}
