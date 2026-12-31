/* v15.14 what one is given and what one carries (planner: "학생때는 돈이 없으니 알바나 과외를 해서 모아야 … 부모님의 재산에 따라 가끔 용돈 … 노트북, 휴대폰, 카메라 … 그거에 따라 성장에 도움").
 *  HOUSE  the house one grew up in: what comes in the post every half year. The story stays the same (a taxi, a snack bar); how full the bar is differs
 *  GEAR   things that help one ability grow a little quicker, second-hand, new or the best, until they wear out
 *  FAIL   the evenings when a thing is missed
 * 만 원 of the year itself. Pure rules first (tests/gear.test.cjs). Saved in S.turn.gd */
(function(root){'use strict';
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));   // our house has its own words (birth.js)
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const HOUSE=[['빠듯한 집','분식집에 손님이 적어요. 집에서 용돈보다 반찬을 더 자주 보내 줘요',3],['그럭저럭 사는 집','분식집 손님이 적을 땐 택시 수입으로, 택시 손님이 적을 땐 분식집 수입으로 생활해요',11],['줄 서는 분식집','방송에 한 번 나온 뒤로 줄이 안 줄어요',30]];
const homeOf=seed=>{if(root?.VerdictBirth?.state?.())return root.VerdictBirth.tier();const u=hash(seed,'home');return u<.4?0:u<.83?1:2};
/* what comes this half year; now and then something more */
const allow=(seed,t)=>{const h=homeOf(seed),u=hash(seed,'al',t);return {h,n:HOUSE[h][2]+(u<.16?[10,20,50][h]:0),more:u<.16}};
/* id: [name, ability (stress = it rests one), what it does, picture, first year, [second-hand, new, best] as [만 원, share]] */
const GEAR={
 laptop:['노트북','law','사건 기록과 비슷한 사건의 판결을 빨리 찾을 수 있어요','laptop',2000,[[35,.05],[110,.1],[230,.13]]],
 phone:['휴대폰','heart','연락이 끊기지 않아요','phone',2000,[[8,.05],[45,.09],[95,.12]]],
 camera:['카메라','insight','남들이 놓친 부분까지 눈에 들어와요','camera',2000,[[20,.05],[70,.1],[190,.13]]],
 bike:['자전거','body','버스비가 안 들고 다리가 단단해져요','bike',2000,[[7,.05],[28,.1],[120,.13]]],
 suit:['정장','fame','면접이나 발표를 할 때 자신감이 생겨요','suit',2000,[[9,.05],[35,.1],[120,.13]]],
 chair:['의자','stress','오래 앉아도 허리가 덜 아파요','chair',2000,[[6,1],[25,2],[90,3]]],
 earphone:['이어폰','law','시끄러운 데서도 글이 읽혀요','earphone',2000,[[3,.02],[15,.04],[40,.05]]],
 lamp:['책상 스탠드','insight','밤에도 작은 글씨가 잘 보여요','lamp',2000,[[2,.02],[8,.04],[45,.05]]],
 shoes:['운동화','body','한 정거장쯤은 걸어가게 돼요','shoes',2000,[[3,.02],[12,.04],[30,.05]]],
 dress:['구두','fame','처음 만난 사람이 발부터 볼 때가 있어요','dress',2000,[[4,.02],[18,.04],[85,.05]]],
 coffee:['커피 기계','heart','커피 냄새를 맡고 사람들이 들러요','coffee',2000,[[4,.02],[28,.04],[160,.05]]],
 bed:['매트리스','stress','짧게 자도 푹 자요','bed',2000,[[8,1],[45,2],[260,3]]]};
/* two shelves, so a page stays short */
const ROOM=[['work','공부와 일',['laptop','phone','camera','suit','earphone','dress']],['life','몸과 방',['bike','chair','bed','shoes','lamp','coffee']]];
const TIER=['중고','새것','제일 좋은 것'],LIFE=[5,8,12];      // half years
const alive=(g,now)=>!!g&&now-g[1]<LIFE[g[0]];
/* g: {id:[tier, bought]}, now in half years → how much quicker each ability grows */
const boost=(g,now)=>{const o={};for(const k in GEAR)if(GEAR[k][1]!=='stress'&&alive(g?.[k],now))o[GEAR[k][1]]=(o[GEAR[k][1]]||0)+GEAR[k][5][g[k][0]][1];return o};
const apply=(fx,b)=>{if(!fx||!b)return fx;let o=fx;for(const k in b)if(fx[k]>0){if(o===fx)o={...fx};o[k]=fx[k]*(1+b[k])}return o};
const sellFor=(k,g,now)=>alive(g,now)?Math.floor(GEAR[k][5][g[0]][0]*.45*(1-(now-g[1])/LIFE[g[0]])):0;
/* [needs it to be missing or old, title, what happens, three ways: [label, 만 원, effects, answer]] */
const FAIL=[
 ['laptop','과제 전날 밤','열두 시에 화면이 까매졌습니다. 과제는 아침 아홉 시까지입니다. 저장한 게 언제인지 기억나지 않습니다.',['피시방에서 다시 쓴다',2,{law:6,stress:8},'옆자리에서 총소리가 났습니다. 판례 열한 개를 머리로 외워 썼습니다. 두 번째 쓴 게 더 짧고 좋았습니다.'],['하늘이 노트북을 빌린다',0,{heart:4,law:3},'하늘이가 자다가 비밀번호를 불러 줬습니다. ‘밥먹자1234’였습니다.'],['손으로 써서 낸다',0,{law:7,body:-1,stress:4},'교수님이 손글씨 과제는 6년 만이라고 했습니다. 제일 먼저 읽었답니다.']],
 ['phone','꺼진 전화기','하루 종일 전화기가 꺼져 있었습니다. 켜니 문자가 열네 통입니다. 엄마 셋, 재하 아홉, 모르는 번호 둘.',['엄마에게 먼저 건다',0,{heart:5},'“살아 있으면 됐다.” 끊긴 뒤에 문자가 하나 더 왔습니다. ‘밥은.’'],['재하에게 달려간다',0,{body:2,heart:3},'재하가 도서관 자리를 다섯 시간 맡아 두고 있었습니다. 옆자리 사람이 재하를 싫어하게 됐습니다.'],['모르는 번호에 건다',0,{insight:5},'지갑을 주운 사람이었습니다. 지갑을 잃어버린 줄도 몰랐습니다. 돈은 그대로였습니다.']],
 ['suit','빌린 어깨','발표 날입니다. 입고 갈 옷이 없습니다. 재하가 형 양복을 들고 왔습니다. 어깨가 한 뼘 남습니다.',['그대로 입고 선다',0,{fame:4,stress:4},'팔을 들 때마다 옷이 따로 움직였습니다. 다들 옷만 보다가 끝에는 말을 들었습니다.'],['니트를 입고 간다',0,{fame:3,heart:3},'교수님이 물었습니다. “자네는 왜 안 차려입었나.” 말할 게 많아서 옷까지 못 챙겼다고 했습니다. 다들 웃었습니다.'],['어깨에 휴지를 넣는다',0,{stress:-6,insight:2},'중간에 한쪽이 흘러내렸습니다. 그날 발표에서 기억에 남은 건 휴지랍니다. 내용은 두 번째였습니다.']],
 ['camera','찍어 둘걸','골목에서 두 사람이 다퉜습니다. 경찰이 왔고 말이 서로 다릅니다. 본 사람은 나뿐입니다. 찍어 둔 건 없습니다.',['본 대로 종이에 적는다',0,{insight:6,law:2},'적다 보니 모르는 게 더 많았습니다. 신발 색을 두 번 고쳤습니다. 증인이 왜 헷갈리는지 알았습니다.'],['가게 주인에게 영상을 부탁한다',0,{insight:5,heart:2},'가게 카메라는 3년째 모형이었습니다. 주인이 비밀로 해 달라고 했습니다.'],['둘이 다시 말하게 한다',0,{heart:5,stress:3},'같은 말을 세 번째 하다가 한쪽이 웃었습니다. 다툰 이유가 주차 한 뼘이었습니다.']]
].map(([k,t,x,...o])=>({k,t,x,o}));
const api={ROOM,HOUSE,homeOf,allow,GEAR,TIER,LIFE,alive,boost,apply,sellFor,FAIL,hash};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T=()=>S.turn,pre=()=>T()?.pre||null,Mk=()=>root.VerdictMarket,Mo=()=>root.VerdictMonth,J=k=>`<i data-juice="${k}" hidden></i>`;
const now=()=>pre()?pre().t:14+Math.floor(T().m/6),G=()=>T().gd??={g:{},done:[]},seed=()=>G().seed??=T().pre?.seed??Math.floor(Math.random()*1e9);
const price=n=>pre()?n:Math.round(n*Mk().index('day',Mk().year())/Mk().index('day',2008));
const PIC={laptop:'<path d="M12 12h40v26H12z" fill="#3a4a66"/><path d="M16 16h32v18H16z" fill="#8fc4ff"/><path d="M6 42h52l-4 6H10z" fill="#9aa6b8"/>',phone:'<rect x="20" y="6" width="24" height="46" rx="5" fill="#2b3446"/><rect x="24" y="12" width="16" height="22" fill="#9fe0c0"/><path d="M25 40h4M31 40h4M37 40h3M25 45h4M31 45h4M37 45h3" stroke="#d6deea" stroke-width="3"/>',camera:'<rect x="8" y="18" width="48" height="30" rx="5" fill="#2f2a28"/><path d="M22 18l4-7h12l4 7z" fill="#4a423e"/><circle cx="32" cy="33" r="11" fill="#7f98b8"/><circle cx="32" cy="33" r="5" fill="#1b2230"/><circle cx="49" cy="24" r="2.5" fill="#f0c869"/>',bike:'<g fill="none" stroke="#3a4a66" stroke-width="3"><circle cx="16" cy="38" r="11"/><circle cx="48" cy="38" r="11"/><path d="M16 38l10-18h16l6 18M26 20l8 18h-18M34 38l10-20h-6M22 18h8" stroke="#c0492f"/></g>',suit:'<path d="M16 14l12-6 4 6 4-6 12 6 4 40H12z" fill="#26324a"/><path d="M28 8l4 20 4-20z" fill="#f4efe2"/><path d="M31 12h2l2 14-3 5-3-5z" fill="#a8322a"/>',earphone:'<path d="M12 36V30a20 20 0 0 1 40 0v6" fill="none" stroke="#3a4a66" stroke-width="5"/><rect x="7" y="32" width="12" height="18" rx="5" fill="#c0492f"/><rect x="45" y="32" width="12" height="18" rx="5" fill="#c0492f"/>',lamp:'<path d="M24 50V34l14-14" stroke="#5a6373" stroke-width="4" fill="none"/><path d="M32 10l18 14-14 6-10-12z" fill="#3f8f6a"/><path d="M36 30l14-6 8 22H34z" fill="#ffe9a8" opacity=".7"/><rect x="12" y="48" width="26" height="5" rx="2" fill="#3a4a66"/>',shoes:'<path d="M8 24h14l14 12 16 4q6 2 6 8H8z" fill="#4a78b8"/><path d="M8 46h50v6H8z" fill="#f4efe2"/><path d="M24 28l-5 5M29 32l-5 5M34 36l-5 5" stroke="#fff" stroke-width="2.4"/>',dress:'<path d="M8 20q8 6 16 2l14 14 14 4q6 2 6 8H22l-4-5v5H8z" fill="#3a2418"/><path d="M26 48h32" stroke="#8a6a46" stroke-width="3"/><path d="M28 30l6 6" stroke="#a98560" stroke-width="2.4"/>',coffee:'<path d="M12 8h38v10H12z" fill="#3a4a66"/><path d="M12 18h10v30H12z" fill="#4d5f80"/><path d="M10 48h42v6H10z" fill="#3a4a66"/><path d="M28 32h18v14H28z" fill="#f4efe2"/><path d="M46 35h6v7h-6" stroke="#f4efe2" stroke-width="3" fill="none"/><path d="M37 19v10" stroke="#8a5a34" stroke-width="3"/>',bed:'<path d="M6 14h6v38H6zM52 28h6v24h-6z" fill="#7a5a3a"/><rect x="10" y="32" width="44" height="14" rx="4" fill="#f4efe2"/><rect x="13" y="25" width="15" height="9" rx="4" fill="#fff" stroke="#c9bfa8"/><path d="M28 32h26v14H28z" fill="#6f8fc0"/>',chair:'<path d="M20 6h22v24H20z" fill="#4a78b8"/><path d="M16 30h30v7H16z" fill="#38609a"/><path d="M31 37v9M18 52l13-7 13 7" stroke="#5a6373" stroke-width="4" fill="none"/>'};
const pic=(k,i=0)=>(root.VERDICT_ART||[]).includes('item/'+k+'-'+i)?`<img class="gr-pic" src="./art/item/${k}-${i}.webp" alt="" loading="lazy">`:`<svg class="gr-pic" viewBox="0 0 64 58" aria-hidden="true">${PIC[k]}</svg>`;
function open(){const rm=ROOM.find(r=>r[0]===ui.gdT)||ROOM[0],g=G().g,n=now(),h=homeOf(seed());modal(pre()?'중고 장터와 전자상가':'전자상가',`${J('echo')}${pre()?`<p class="wg-hint"><b>${HOUSE[h][0]}</b>에서 자랐어요. ${HOUSE[h][1]}. 부족한 돈은 과외와 아르바이트로 벌어요.</p>`:''}<div class="mk-tabs">${ROOM.map(r=>`<button type="button" data-action="gdTab" data-k="${r[0]}" aria-pressed="${r===rm}">${r[1]}</button>`).join('')}</div><div class="mk-list">${rm[2].map(k=>[k,GEAR[k]]).map(([k,[name,st,what,,,L]])=>{const o=g[k],on=alive(o,n),c=Mo().STAT[st];return `<div class="gr-row">${pic(k,on?o[0]:0)}<div><b>${name}</b><small>${what}</small><em>${on?`${TIER[o[0]]} · ${Math.max(1,Math.round((LIFE[o[0]]-(n-o[1]))/2))}년쯤 더 써요`:o?'고장 났어요':'아직 없어요'}</em></div><p>${L.map(([w,v],i)=>{const p=price(w)-(on?sellFor(k,o,n):0),have=Mk().have()>=p,same=on&&o[0]>=i;return `<button type="button" data-action="gdBuy" data-k="${k}" data-i="${i}" ${same||!have?'disabled':''}>${pic(k,i)}<b>${TIER[i]}</b><small>${same?(o[0]===i?'쓰는 중':'더 좋은 게 있어요'):`${Mk().won(Math.max(0,p))}`}</small><small>${c?`${c[0]} 성장 +${Math.round(v*100)}%`:`스트레스 −${v}`}</small></button>`}).join('')}</p></div>`}).join('')}</div>${Mk().purse()}`,'<button class="btn outline full" data-action="mkStreet">거리로</button>')}
function buy(k,i){const L=GEAR[k]?.[5][i],g=G().g,n=now(),o=g[k];if(!L||alive(o,n)&&o[0]>=i)return;const p=Math.max(0,price(L[0])-(alive(o,n)?sellFor(k,o,n):0));if(Mk().have()<p)return;Mk().pay(p);g[k]=[i,n];Mo().change(T().st,{stress:-3});save();toast(`${GEAR[k][0]}${(GEAR[k][0].charCodeAt(GEAR[k][0].length-1)-44032)%28?'을':'를'} 샀어요`);const y=document.querySelector('#modal-root .modal')?.scrollTop||0;open();const m=document.querySelector('#modal-root .modal');if(m)m.scrollTop=y}
/* a half year begins at school: the post, the chair */
function term(){if(!pre())return;const a=allow(seed(),pre().t),work=root.VerdictPrologue.phase(pre().t,T().f)==='work';if(!work){/* what was borrowed for my lessons comes off the allowance until it is paid (mates.js) */const m=T().hm,cut=m?.debt>0?Math.min(a.n,Math.ceil(m.debt*.03)):0;if(cut){m.debt=Math.max(0,m.debt-cut*3);if(!m.told){m.told=1;toast(`부모님이 학원비 빚을 갚느라 용돈이 ${cut}만 원 줄었어요`)}}root.VerdictHomeDebt?.term();T().won=(T().won||0)+a.n-cut;if(a.more)toast(`엄마가 봉투를 하나 더 보냈어요. ${a.n-cut}만 원${cut?` (학원비 빚으로 ${cut}만 원을 뺐어요)`:''}`)}rest();}
const rest=()=>{for(const k in GEAR){const o=G().g[k];if(GEAR[k][1]==='stress'&&alive(o,now()))T().st.stress=Math.max(0,T().st.stress-GEAR[k][5][o[0]][1]*(pre()?2:1))}};
/* one evening in a while something is missed */
function pop(){if(!pre())return false;const d=G().done,t=pre().t;if(t<2||t%3!==1)return false;const x=FAIL.find(f=>!d.includes(f.k)&&!alive(G().g[f.k],now()));if(!x)return false;d.push(x.k);ui.gdF=x.k;save();modal(x.t,`${J('flip')}<div class="mk-show">${pic(x.k)}</div><p class="fi-lead">${esc(x.x)}</p><div class="qk-opts">${x.o.map((o,i)=>`<button class="qk-opt" style="--i:${i}" data-action="gdFail" data-i="${i}" ${o[1]>(T().won||0)?'disabled':''}><span><span>${esc(o[0])}</span><b>${o[1]?`${o[1]}만 원`:'돈이 안 들어요'}</b></span></button>`).join('')}</div>`,'<span hidden></span>');return true}
function fail(i){const x=FAIL.find(f=>f.k===ui.gdF),o=x?.o[i];if(!o)return;ui.gdF=null;Mk().pay(o[1]);const d=Mo().change(T().st,o[2],.16);save();modal(x.t,`${J('echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(o[3])}</blockquote><p class="mo-fx">${Mo().FXhtml(d)}</p><p class="small">${GEAR[x.k][0]}${(GEAR[x.k][0].charCodeAt(GEAR[x.k][0].length-1)-44032)%28?'은':'는'} 거리의 전자상가에서 살 수 있어요.</p>`,'<button class="btn primary full" data-action="hubGo">돌아가기 ▶</button>')}
const before=clicker;
clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action,i=+(el?.dataset.i??0);if(!/^gd/.test(a||'')||el.disabled||!T()||S.ended)return before(e);e.preventDefault();({gdTab:()=>{ui.gdT=el.dataset.k;open()},gdOpen:open,gdBuy:()=>buy(el.dataset.k,i),gdFail:()=>fail(i)})[a]?.()};
root.VerdictGear={...api,homeNow:()=>homeOf(seed()),open,term,pop,rest,help:fx=>T()?.gd?apply(fx,boost(T().gd.g,now())):fx,has:k=>alive(T()?.gd?.g?.[k],now()),home:()=>T()?HOUSE[homeOf(seed())][0]:''};
})(typeof window!=='undefined'?window:globalThis);
