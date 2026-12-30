/* v15.16 a letter once a year, and a book on the last day (planner: "자서전이랑 편지 만들어서 배포해줘").
 * What was lived is remembered by person (memory below). At the end of a year somebody who was there writes; on the last day the forty years are
 * five short chapters. The engine writes both from what happened. Signed in, the AI (server kinds 'letter' and 'memoir') may write them better:
 * it is asked a month early, gets only what the player has seen, never the judge's name, and what has once been read never changes.
 * Pure words first (tests/letters.test.cjs). Saved in S.turn.le and S.finale.book */
(function(root){'use strict';
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));   // our house has its own words (birth.js)
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
/* {M} a day we had · {Y} its year · {O} an older one */
const T1={
 near:{open:['야, 편지는 진짜 오랜만에 쓴다. 볼펜이 안 나와서 세 자루째야.','문자로 쓰려다가 길어질 것 같아서 종이를 꺼냈다.','이 편지 받으면 웃지 마. 나도 쓰면서 어색해.','올해 달력을 떼다가 네 이름이 적힌 날을 봤어.','잠이 안 와서 쓴다. 답장은 안 해도 돼. 하면 좋고.','우체국에 처음 와 봤어. 여기 의자 편하다.','술 안 마셨다. 진짜야.','너한테 할 말이 있었는데 막상 쓰니까 생각이 안 난다.'],
  mid:['‘{M}’ 있잖아. {Y}년이었지. 그날 집에 가면서 나 혼자 한참 웃었어.','{Y}년 일이 자꾸 생각나. ‘{M}’. 별일도 아니었는데 왜 그날만 또렷할까.','누가 너 어떤 사람이냐고 물어서 ‘{M}’ 얘기를 해 줬어. 그걸로 충분하더라.','서랍을 치우다가 {Y}년 영수증이 나왔다. ‘{M}’. 버리려다가 도로 넣었어.','가끔 ‘{M}’ 그날로 돌아가고 싶다. 가서 똑같이 하고 싶어.','‘{M}’, 그때 네가 안 있었으면 나 어떻게 됐을지 모르겠다.'],
  end:['내년에도 지금처럼 지냈으면 좋겠다.','밥은 네가 사. 편지는 내가 썼으니까.','추신. 이거 읽고 전화하지 마. 부끄러우니까.','아프지 마라. 그거 하나면 돼.','내년 이맘때 또 쓸게. 안 쓰면 네가 써.','다음엔 일 끝나고 편한 옷 입고 만나자. 그게 더 편해.','답장은 한 줄이면 된다. ‘살아 있다’고만 써.']},
 far:{open:['판사님, 갑자기 편지를 드려서 놀라셨지요.','글씨가 엉망입니다. 천천히 읽어 주세요.','해가 가기 전에 한 번은 써야겠다고 생각했습니다.','말로는 못 할 것 같아서 종이에 적습니다.','연하장을 사러 갔다가 편지지를 샀습니다.','몇 번을 쓰다 버리고 이게 다섯 장째입니다.','잘 지내시는지요. 저는 어제도 오늘도 비슷합니다. 그게 요즘은 좋습니다.','판사님께 편지를 쓴다니까 집에서 다들 고쳐 주겠다고 합니다. 안 보여 줬습니다.'],
  mid:['{Y}년 ‘{M}’{을/를} 기억하시는지요. 저는 그날 신발이 뭐였는지도 기억합니다.','요즘도 ‘{M}’ 이야기를 합니다. 듣는 사람은 지겨워하는데 저는 안 지겹습니다.','‘{M}’, 그날 하신 말씀을 수첩에 적어 뒀습니다. 힘든 날 한 번씩 폅니다.','{Y}년 ‘{M}’ 때는 감사하다는 말을 못 드렸습니다. 늦었지만 정말 고맙습니다.','사람은 다 잊는다는데 ‘{M}’{은/는} 안 잊힙니다.','길에서 판사님과 닮은 분을 보고 따라갈 뻔했습니다. ‘{M}’{이/가} 생각나서요.'],
  end:['건강하십시오. 그 말이 제일 하고 싶었습니다.','답장은 안 주셔도 됩니다. 바쁘신 거 압니다.','다음에는 제가 사겠습니다. 이번에는 정말입니다.','추신. 틀린 글자는 못 본 척해 주세요.','언제든 들러 주세요. 자리는 늘 비워 둡니다.','내년에도 한 장 쓰겠습니다. 그때는 글씨가 나아질 겁니다.','추운데 목은 꼭 싸고 다니세요.']},
 mom:{open:['우리 애 보아라.','엄마다. 글씨가 커도 웃지 마라. 돋보기를 가게에 두고 왔다.','전화하면 네가 바쁘다고 할까 봐 쓴다.','손님이 없어서 쓴다. 비가 온다.','동생한테 받아 적으라고 했더니 도망갔다. 그냥 내가 쓴다.'],
  mid:['‘{M}’ 때 네 얼굴이 참 좋더라. {Y}년이었지. 엄마는 날짜를 다 안다.','가게 벽에 ‘{M}’이라고 적어 놨다. 손님이 뭐냐고 물으면 자랑한다.','{Y}년 ‘{M}’. 엄마는 그날 잠을 못 잤다. 좋아서 그랬다.','네가 여섯 살 때도 그랬는데 ‘{M}’ 때도 똑같더라. 안 변해서 다행이다.'],
  end:['밥은 먹고 다녀라.','반찬은 두 번째 칸에 넣어라. 첫 번째 칸은 언다.','돈은 보내지 마라. 엄마도 있다.','판사면 뭐 하니. 양말은 짝 맞춰 신어라.','사랑한다. 이건 동생이 쓰라고 해서 쓴 거 아니다.']}};
const NOW=['요즘 네 얘기를 들었다. {S}','{S} 소식은 들었어.'],NOWF=['{S} 소식을 들었습니다. 제 일처럼 마음이 쓰였습니다.','{S} 이야기를 전해 들었습니다.'];
/* the same letter for the same year; which lines were used is only a matter of the dice */
const josa=(w,p)=>{const c=(String(w).charCodeAt(String(w).length-1)-44032)%28,[a,b]=p.split('/');return c>0||Number.isNaN(c)?a:b};
const pickOf=(L,...k)=>L[Math.floor(hash(...k)*L.length)];
function letter(x){const W=T1[x.tone],k=[x.seed,x.id,x.year],put=(t,m)=>t.replace(/‘\{M\}’(\{[^}]+\})?/g,(_,j)=>`‘${m[1]}’${j?josa(m[1],j.slice(1,-1)):''}`).replace(/\{Y\}/g,m[0]),P=[pickOf(W.open,...k,'o')],M=x.mem.slice(-6),a=M[Math.floor(hash(...k,'a')*M.length)],i=Math.floor(hash(...k,'m')*W.mid.length),b=M.find(m=>m!==a&&m[1]!==a?.[1]);
 if(a)P.push(put(W.mid[i],a));if(b&&hash(...k,'b')<.55)P.push(put(W.mid[(i+1)%W.mid.length],b));if(x.now&&x.tone!=='mom')P.push(pickOf(x.tone==='near'?NOW:NOWF,...k,'n').replace('{S}',x.now));P.push(pickOf(W.end,...k,'e'));return P.join('\n')}
/* how the judge wrote it down, turned round so that the other can say it: "윤재하와 파리에 간 날" → "파리에 간 날" */
const turn=(t,name)=>{t=String(t).replace(/[‘’]/g,'').trim();if(new RegExp(`^아픈 날 ${name}`).test(t))return '아프다는 말에 뛰어간 날';
 const v=t.match(new RegExp(`^${name}의 (개업식|병문안|생일|돌잔치)에 간 날$`));if(v)return v[1]==='생일'?'내 생일에 와 준 날':`${v[1]}에 와 준 날`;
 return t.replace(new RegExp(`^${name}(와|과|이|가|의|을|를|:)?\\s*`),'').trim()};
/* what nobody writes about to the one it happened with, and lines that only make sense in the judge's own notebook */
const SKIP=/헤어|끊긴|아니게 된|장례|소송|망함|떼임|검사 결과|빨간 줄|비밀|보증|에게|니다$|^처음 만난/;
/* home remembers the good days of its own child, and the trips together: never the hard ones */
const HOME={mom:/결혼한 날|온 날$|계약한 날|된 날$|식구들과 .+간 날/,sib:/식구들과 .+간 날/},HOMENOT=/끊|아니게|연인|로또|배가 된|불리|법원에 간/;
const REPLY=[['답장을 쓴다','판결문은 하루에 열 장도 쓰는데 답장 세 줄을 쓰는 데 한 시간이 걸렸습니다. 우표를 붙이고 나니 마음이 한결 편해졌습니다.',8,{heart:5,stress:-5}],['바로 전화한다','“받았어?” “받았어.” 둘 다 그 말만 하고 한참 웃었습니다. 편지 얘기는 안 했습니다.',6,{heart:3,stress:-8}],['서랍에 넣어 둔다','편지를 서랍 맨 위 칸에 넣었습니다. 힘든 날이면 그 칸을 열어 편지를 다시 읽습니다.',1,{heart:2,stress:-4}]];

/* ---- the book: five chapters out of what was written down */
const HEAD=['스물여섯 이전','첫 법정','사람들','흔들린 날들','마지막 퇴근길'];
const CLASS=[['shake',/징계|의혹|빚|헤어진|이별|이혼|도장을 찍은|아픈|아팠|병실|쓰러|법원에 간|비밀/],['folk',/./]];
function book(x){const L=x.lines||[],of=k=>L.filter(l=>(CLASS.find(c=>c[1].test(l[1]))[0])===k),f=of('folk'),s=of('shake'),q=(l,n)=>l.slice(0,n).map(([y,t],k,a)=>{t=t.replace(/\.$/,'').replace(/: /,', ');return k?`${a[k-1][0]===y?'같은 해':`${y}년`}에는 ‘${t}’.`:`${y}년 수첩에 ‘${t}’${josa(t,'이라고/라고')} 적혀 있다.`}).join(' '),mid=Math.floor(f.length/2);
 return [
  [HEAD[0],`분식집 위층에서 자랐다. 아빠는 택시를 몰았고 엄마는 가게를 지켰다. 방청석에서 본 재판은 누구 말도 제대로 듣지 않고 4분 만에 끝났다. 내가 판사가 되면 끝까지 듣겠다고 다짐했다.${x.late?' 남들보다 오래 걸렸다. 떨어진 날마다 엄마는 내 몫의 떡볶이를 더 챙겼다.':' 시험에 붙던 날 엄마는 가게 문을 닫았다.'}`],
  [x.never?'첫 명함':HEAD[1],`${x.never==='pros'?'처음으로 결정을 내리고 생각보다 작은 도장을 찍었다. 화장실에 가서 한동안 물을 틀어 놓고 서 있었다.':x.never?'첫 의뢰인에게 건넨 명함은 생각보다 얇았다. 의뢰인이 돌아간 뒤 화장실에 가서 한동안 물을 틀어 놓고 서 있었다.':'첫 선고를 할 때 입은 법복은 생각보다 무거웠다. 선고를 마치고 화장실에 가서 한동안 물을 틀어 놓고 서 있었다.'}${f.length?` ${q(f,2)}`:''} 그렇게 ${x.years}년 동안 ${x.never||x.all>x.n?`사건 ${x.all??x.n}건을 맡았다`:`${x.n}번을 선고했다`}. 이름은 다 기억하지 못해도 얼굴은 기억한다.`],
  [HEAD[2],`${f.length>2?`${q(f.slice(mid),3)} 적어 둔 날은 이것보다 많다.`:'혼자인 날이 많았다. 밥도 혼자 먹었고 퇴근도 혼자 했다. 그래도 아침이면 책상에 커피가 놓여 있었다. 누가 두고 갔는지는 끝내 묻지 않았다.'}${x.people?.length?` ${x.people.slice(0,3).join(', ')}. 이 사람들이 없었다면 이 책을 쓰지 못했을 것이다.`:''}`],
  [HEAD[3],s.length?`${q(s,3)} 남의 인생을 바꿀 결정은 내리면서 정작 내 일은 결정하지 못할 때가 많았다. 그럴 때는 사건 기록을 덮고 저수지까지 걸었다.`:'큰 실수를 한 적은 없지만 실수할 뻔한 적은 셀 수 없이 많다. 선고 전날 밤이면 부엌에 서서 식은 밥으로 저녁을 때웠다.'],
  [HEAD[4],`${x.title?`세상은 나를 ‘${x.title}’라고 부른다. `:''}내 판단이 틀린 날도 있었을 것이다. 그래도 재판에 나온 사람들의 말은 끝까지 들었다. 마지막으로 사무실 불을 끄고 나오니 복도 끝에서 누군가 나를 기다리고 있었다.`]]}
const api={T1,letter,josa,turn,SKIP,HOME,HOMENOT,REPLY,HEAD,book,hash};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= state ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=()=>S.turn,K=()=>S.turn?.k,on=()=>!!T()&&!T().pre&&!!K()&&!S.ended,LE=()=>T().le??={mem:{},box:[],who:[]},Ds=()=>root.VerdictDestiny,Mo=()=>root.VerdictMonth,Ci=()=>root.VerdictCircle,Fk=()=>root.VerdictFolk,PR=()=>root.VerdictPrologue;
const yearAt=m=>2012+Math.floor((m+2)/12),nm=id=>id==='mom'?'엄마':id==='sib'?'동생':PR().LOVE[id]?.[0]||'',seed=()=>Ds().state().seed??1;
/* every line of the diary with somebody's name in it is remembered for them, seven at most, the oldest always kept */
const keepIn=(l,id,y,x)=>{const a=l.mem[id]??=[],k=a.findIndex(m=>m[1]===x);if(k>=0)a.splice(k,1);a.push([y,x.slice(0,40)]);if(a.length>7)a.splice(1,1)};
function remember(t){if(!T()||T().pre)return;const l=LE(),y=yearAt(T().m);
 for(const id of ['mom','sib'])if(HOME[id].test(t)&&!HOMENOT.test(t))keepIn(l,id,y,t);
 for(const id of Object.keys(PR().LOVE)){const n=nm(id);if(!n||!t.includes(n)||SKIP.test(t))continue;const x=turn(t,n);if(x.length<2||x.includes(n))continue;keepIn(l,id,y,x)}}
const casual=id=>id==='sib'||Fk()?.SCHOOL.includes(id)||T().l?.id===id,tone=id=>id==='mom'?'mom':casual(id)?'near':'far';
const alive=id=>id==='mom'?!K().momGone:id==='sib'?true:T().l?.id===id||!!K().met[id]&&!K().gone[id]&&(K().v[id]||0)>=30;
function sender(m){const l=LE(),A=Object.keys(l.mem).filter(id=>l.mem[id].length&&alive(id)),n=Math.min(3,A.length-1),L=A.filter(id=>!n||!l.who.slice(-n).includes(id));return L.sort((a,b)=>l.mem[b].length+hash(seed(),m,b)*5-l.mem[a].length-hash(seed(),m,a)*5)[0]||null}
const news1=()=>{const t=T(),k=K();return k.child&&t.m-k.child.m<14?'아이가 태어났다는':t.l?.wed!=null&&t.m-t.l.wed<14?'결혼했다는':t.d?.discAt!=null&&t.m-t.d.discAt<14?'힘든 일이 있었다는':''};
const facts=id=>{const p=Ci().PEOPLE[id];return {name:nm(id),job:(p&&Ci().job(id))||(id==='mom'?'분식집을 하는 엄마':id==='sib'?'동생':root.VerdictLove?.jobOf(id)||''),speech:id==='mom'?'엄마가 자식에게 쓰는 반말':casual(id)?'친한 사이의 반말':'존댓말',nature:Ci().NATURE[p?.[3]]||''}};
/* November: who will write, and the asking. January: the letter is on the desk */
function month(m){if(!on())return;const l=LE();if(m-(T().m0||0)<8)return;
 if(m%12===8&&!l.next){const id=sender(m);if(!id)return;const mem=l.mem[id].slice(),now=news1();l.next={id,y:yearAt(m),m,text:letter({seed:seed(),id,year:yearAt(m),tone:tone(id),mem,now})};
  root.VerdictAI?.letter?.({...facts(id),year:yearAt(m),memories:mem.map(([y,t])=>`${y}년: ${t}`),news:now?now.replace(/는$/,'다'):'',draft:l.next.text},l.next)}
 else if(m%12===10&&l.next){if(!alive(l.next.id)){l.next=null;return}Ds().state().q.push(['c','letter1',l.next.id])}}
const J=k=>`<i data-juice="${k}" hidden></i>`,img=id=>id==='mom'?(T().m-(T().m0||0)>140?'f3-3':'f2-7'):id==='sib'?'m1-4':Ci().PEOPLE[id]?.[2]||PR().lface(id);
const paper=(t,n)=>`<div class="le-paper">${String(t).split('\n').filter(Boolean).map(p=>`<p>${esc(p)}</p>`).join('')}<b>${esc(n)}</b></div>`;
const btn=(a,l)=>`<button class="btn primary full" data-action="${a}">${l}</button>`;
function show(q){const l=LE(),x=l.next;if(!x||x.id!==q[2]||!x.lock&&!alive(x.id)){Ds().state().q.shift();save();return Ds().next()}
 if(!x.lock&&root.VerdictAI?.waitLife?.('letter',5000)){setTimeout(()=>{if(ui.leWait){ui.leWait=0;show(q)}},700);ui.leWait=1;return modal('편지 한 통',`${J('echo')}<div class="le-env"><i></i></div><p class="fi-lead fi-center">봉투를 뜯고 있습니다.</p>`,'<span hidden></span>')}
 x.lock=1;save();const n=nm(x.id);modal('편지 한 통',`${J('season')}<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${img(x.id)}.webp" alt=""></span><div><b>${esc(n)}</b><small>${x.y}년 겨울</small></div></div>${paper(x.ai||x.text,n)}<div class="qk-opts">${REPLY.map((r,i)=>`<button class="qk-opt" style="--i:${i}" data-action="lePick" data-i="${i}"><span><span>${r[0]}</span></span></button>`).join('')}</div>`,'<span hidden></span>')}
function pick(i){const q=Ds().state().q[0],l=LE(),x=l.next,r=REPLY[i];if(q?.[1]!=='letter1'||!x||!r)return;Ds().state().q.shift();l.next=null;l.who=[...l.who,x.id].slice(-6);l.box.push([x.y,x.id,(x.ai||x.text).slice(0,900)]);l.box=l.box.slice(-24);
 if(x.id==='mom'||x.id==='sib'){const z=T().kn?.[x.id];if(z){z.v=Math.min(100,z.v+r[2]);z.last=T().m}}else root.VerdictBond?.tie(x.id,r[2]);const d=Mo().change(T().st,r[3],.09);save();const go=Ds().pending();modal(nm(x.id),`${J('echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(r[1])}</blockquote><p class="mo-fx">${Mo().FXhtml(d)}</p>`,btn(go?'dsNext':'hubGo',go?'계속 ▶':'집무실로 ▶'))}
function box(){const L=LE().box;modal('편지 상자',`${J('echo')}${L.length?L.slice().reverse().map(([y,id,t])=>`<details class="le-old"><summary><b>${esc(nm(id))}</b><small>${y}년 겨울</small></summary>${paper(t,nm(id))}</details>`).join(''):'<p class="fi-lead">아직 비어 있습니다. 해마다 겨울이 오면 한 통씩 옵니다.</p>'}`,'<button class="btn outline full" data-action="roomOpen">내 방으로</button>')}

/* ================= the last day ================= */
const people=()=>Object.keys(K()?.met||{}).filter(id=>!K().gone[id]&&K().v[id]>=45).sort((a,b)=>K().v[b]-K().v[a]).slice(0,5).map(nm);
function lines(){const m=LE().mem,own=(Ci()?.photos()||[]),mem=Object.entries(m).flatMap(([id,L])=>L.slice(0,3).map(([y,t])=>[y,id==='mom'||id==='sib'?`${nm(id)}, ${t}`:`${nm(id)}${Ci().jo(nm(id),'과')} ${t}`])),had=new Set();return [...own,...mem].filter(([y,t])=>!had.has(t)&&had.add(t)).sort((a,b)=>a[0]-b[0]).slice(-36)}
function prepare(){const s=S.finale??={};if(s.book||!T()?.k)return;const f=root.VerdictFinale.facts(),L=lines(),x={years:f.years,n:f.n,all:f.all,never:f.never?(f.left==='pros'?'pros':'law'):0,late:(T().m0||0)>0,lines:L,people:people(),title:root.VerdictFinale.nameFor(f).name};s.book=book(x);save();
 root.VerdictAI?.memoir?.({years:f.years,verdicts:f.n,late:x.late,lines:L.map(([y,t])=>`${y}년: ${t}`),people:x.people,draft:s.book.map(([title,text])=>({title,text}))},s)}
function read(){const s=S.finale;if(!s?.word)return;prepare();if(!s.book)return root.VerdictFinale.open();
 if(!s.bookLock&&root.VerdictAI?.waitLife?.('memoir',25000)){setTimeout(()=>{if(ui.leWait){ui.leWait=0;read()}},900);ui.leWait=1;return modal('책상 위의 원고',`${J('echo')}<div class="le-env book"><i></i></div><p class="fi-lead fi-center">마지막 장의 잉크가 아직 안 말랐습니다.</p>`,'<button class="qk-close" data-action="leSkip">그냥 펼친다</button>')}
 ui.leWait=0;s.bookLock=1;save();const B=s.bookAI||s.book;modal('책상 위의 원고',`${J('season')}<div class="le-book"><h3>${esc(S.name)}</h3><small>${s.name?esc(s.name):'어느 법조인의 기록'}</small>${B.map(([h,t],i)=>`<section style="--i:${i}"><h4>${i+1}. ${esc(h)}</h4><p>${esc(t)}</p></section>`).join('')}<blockquote>“${esc(s.word)}”</blockquote></div>`,btn('finaleOpen','책을 덮는다 ▶'))}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,f={lePick:()=>pick(+el.dataset.i),leBox:box,leRead:read,leSkip:()=>{ui.leWait=0;S.finale.bookLock=1;read()}}[a];if(!f||el.disabled)return before(e);e.preventDefault();f()};
root.VerdictLetter={...api,remember,month,show,box,read,prepare,state:()=>T()?.le||null,title:()=>'편지 한 통',sub:()=>'편지'};
})(typeof window!=='undefined'?window:globalThis);
