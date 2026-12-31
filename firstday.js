/* THE VERDICT v20 — 2004년 3월의 첫날 (docs/v20/DEV_SPEC.md §02 "첫 12분의 플레이 대본").
 * Father's word at the door → the friend who kept my seat → four minutes in court, where one thing said does not fit the sketch drawn at home →
 * the steps of the court → the fridge at home. What is answered here is written in the life's record (lifelog.js) and comes back: in May, whether
 * the friend kept the word; years later, beside a question to a witness, the day I did or did not see the sign.
 * Family words are written as 분식집 · 떡볶이 · 택시 and turned into our house's by birth.js. Saved in S.turn.pre.hs.fd = {i, a[], said, back?}
 * Pure data first (tests/firstday.test.cjs). Nothing here closes a road: whoever missed the sign may be any of the three. */
(root=>{'use strict';
const NODE=typeof module!=='undefined'&&module.exports;
const FRIEND=['daeun','구다은','h-daeun'];
/* a scene: [title, who, text‖question, [answer‖kind, what comes of it, fx, mark]] */
const DAY=[
 ['가게 문 여는 소리',['아빠','택시 기사','m2-11'],'새벽에 엄마가 분식집 문을 여는 소리에 깼습니다. 아빠는 법원에서 온 봉투를 가방에 넣고 있습니다. 오늘 오후가 재판입니다. 작년 11월 비 오던 밤, 교차로에서 아빠 택시와 오토바이가 부딪혔습니다. 아빠가 말합니다. “학교에선 이 얘기 좀…” 끝까지 말하지는 않습니다.‖아빠에게 뭐라고 할까요?',
  ['학교에서는 말 안 할게요‖hide','아빠가 고개를 끄덕이고 가방을 닫았습니다. 현관에서 한 번 돌아봤습니다.',{heart:2},'quiet'],
  ['오후에 저도 법원에 갈게요‖care','아빠는 오지 말라고 하다가 버스 번호를 알려 줬습니다. “4교시 끝나고 나와라.”',{heart:3,stress:2},'come'],
  ['무슨 일인지 처음부터 말해 줘요‖ask','아빠가 달력 뒷장에 교차로를 그렸습니다. 아빠 차는 아래에서 위로 가고 안경점은 오른쪽에 있습니다. 마주 오던 차 한 대에 동그라미를 쳤습니다. “이 사람이 봤다더라.”',{insight:3},'tell']],
 ['맡아 둔 자리',['구다은','같은 반','h-daeun'],'교실에 가니 구다은이 창가 옆자리에 가방을 올려 두고 기다립니다. 목소리를 낮춥니다. “어제 너희 아빠가 법원 봉투 들고 있는 걸 3반 애가 봤대. 벌써 말이 돌아. 얘기해도 돼? 너희 아버지 얘기.”‖다은이에게 뭐라고 할까요?',
  ['틀린 말이 돌면 네가 고쳐 줘‖ask','다은이가 연필로 책상에 적었습니다. ‘신호 사고. 다친 사람 퇴원함.’ “이것만 말할게. 더는 안 해.”',{heart:3},'fix'],
  ['모른 척해 줘‖hide','다은이가 입에 지퍼를 채우는 시늉을 했습니다. “누가 물으면 모른다고 할게.”',{insight:2},'hush'],
  ['내가 직접 말할게‖frank','쉬는 시간에 묻는 애 둘에게 직접 말했습니다. “신호 사고야. 오늘 재판이고.” 둘은 더 묻지 않았습니다. 다은이가 옆에 서 있었습니다.',{heart:2,stress:3},'self']],
 ['4분짜리 재판',['아빠','피고인석','m2-11'],'',
  ['“안경점 간판이 제 오른쪽에 있었어요.”‖check','마주 오던 차에서는 안경점이 왼쪽에 보여야 합니다. 아빠 그림이 틀렸거나, 목격자가 다른 쪽을 보고 있었습니다.',{insight:5},'sign'],
  ['“빨간불이었어요.”‖bold','신호 색은 그림만으로는 따질 수 없습니다. 재판은 벌써 다음 말로 넘어갔습니다.',{law:2},'light'],
  ['“밤 11시 10분쯤이었어요.”‖rule','시각은 사고 기록과 같습니다. 판사가 서류를 넘겼습니다.',{law:2},'hour']],
 ['방청석 셋째 줄',['국선 변호인','서류 가방을 든','m2-9'],'변호인은 두 줄 앞에 앉아 있습니다. 공책을 찢으면 쪽지 한 장이 됩니다. 재판은 2분쯤 남았습니다.‖방금 본 것을 어떻게 할까요?',
  ['쪽지에 적어 변호인에게 건넨다‖bold','변호인이 쪽지를 읽고 일어났습니다. “증인은 어느 쪽에서 오고 있었습니까?” 목격자가 잠깐 머뭇거렸습니다. 판사가 말했습니다. “기록에 적겠습니다.” 그래도 재판은 4분 만에 끝났고 아빠는 벌금을 받았습니다.',{law:3,stress:3},'note'],
  ['재판이 끝나면 아빠에게 말한다‖care','재판은 4분 만에 끝났고 아빠는 벌금을 받았습니다. 복도에서 간판 얘기를 하자 아빠가 한참 서 있었습니다.',{heart:3},'after'],
  ['가만히 앉아 있는다‖hide','재판은 4분 만에 끝났고 아빠는 벌금을 받았습니다. 공책에는 ‘간판, 오른쪽’ 다섯 글자가 남았습니다.',{insight:2,stress:2},'still']],
 ['법원 계단',['아빠','넥타이를 푼','m2-11'],'',
  ['다시 가서 봐요, 그 교차로‖check','아빠가 넥타이를 주머니에 넣었습니다. “일요일에 가 보자. 비 오면 더 좋고.”',{insight:3},'again'],
  ['솔직히 기억이 흐려요‖frank','아빠가 계단에 앉았습니다. “나도 그렇다. 그래서 무섭더라.” 둘이 같이 앉아 있다가 버스를 탔습니다.',{heart:4},'dim'],
  ['맞다고 믿어요‖goal','아빠가 처음으로 웃었습니다. “네가 그렇다면 그런 거지.” 계단을 두 칸씩 내려갔습니다.',{heart:2,law:2},'sure']],
 ['냉장고에 붙은 표',['엄마','분식집 앞치마를 벗는','f2-7'],'',
  ['토요일 오후에 가게 일을 돕는다고 적는다‖care','표의 토요일 칸에 ‘가게’라고 적었습니다. 엄마가 그 칸에 동그라미를 쳤습니다.',{heart:3},'shop'],
  ['공부 계획은 그대로 둔다‖goal','표를 그대로 뒀습니다. 엄마가 떡볶이를 한 접시 놓고 나갔습니다.',{law:2},'keep'],
  ['다은이에게 오늘 일을 먼저 문자로 알린다‖frank','‘4분 만에 끝남. 벌금.’ 답이 바로 왔습니다. ‘내일 자리 맡아 둘게.’',{heart:2,stress:-3},'text']]];
/* what the texts without words above say, by what was done before */
const SKETCH=[['아빠 차','아래에서 위로 가는 중'],['안경점','아빠가 보기에 오른쪽'],['목격자의 차','맞은편에서 마주 옴']];
const TEXT={
 court:a=>`${a[0]==='come'?'4교시가 끝나고 법원에 왔습니다.':'조퇴하고 법원에 왔습니다.'} 방청석에서 아빠 뒷모습이 보입니다. 마주 오던 차의 운전자가 증인석에서 세 마디를 합니다. ${a[0]==='tell'?'아침에 아빠가 그려 준 교차로와':'지난밤 아빠가 식탁에 그려 놓은 교차로와'} 견줘 봅니다.‖그림과 맞지 않는 말은 무엇일까요?`,
 steps:a=>`법원 계단에서 아빠가 묻습니다. ${a[2]==='sign'?'“그 간판 얘기, 네가 본 건 확실하니?”':'“아까 내 말이 맞다고 고개 끄덕였지. 네가 본 건 확실하니?”'}‖아빠에게 뭐라고 답할까요?`,
 home:a=>{const told=a[1]!=='hush',vow=a[0]==='quiet';return `집에 오니 냉장고에 다음 주 표가 붙어 있습니다. ${vow&&told?'엄마가 말합니다. “학교에 얘기했다며. 아빠는 괜찮대. 네가 직접 말한 게 낫대.”':vow?'엄마가 말합니다. “학교에서는 아무도 모른다며. 아빠가 고맙대.”':'엄마가 말합니다. “오늘 고생했다. 밥 먹어라.”'}‖다음 주 표를 어떻게 할까요?`}};
/* in May: did the friend keep the word? fixed by the seed and by what was asked */
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>13,1274126177);return ((h^h>>>16)>>>0)/4294967296};
const kept=(seed,ask)=>ask==='self'?true:hash(seed,'fd','kept')>=(ask==='hush'?.34:.18);
const BACK={
 fix:{1:['다은이가 고쳐 준 말',`체육대회 연습 날, 누가 “쟤네 아빠 음주 운전이래” 하는 걸 구다은이 바로잡았답니다. “신호 사고야. 재판도 끝났어.” 다은이는 그 두 마디 말고는 하지 않았습니다.‖다은이에게 뭐라고 할까요?`],0:['한 마디가 더 나갔다',`구다은이 먼저 와서 말합니다. “고쳐 주다가 벌금 얘기까지 해 버렸어. 그건 말하기로 한 게 아닌데. 미안.” 벌금 얘기는 반 전체가 압니다.‖다은이에게 뭐라고 할까요?`]},
 hush:{1:['모른다고 한 친구',`두 달 동안 구다은은 누가 물어도 모른다고 했답니다. 소문은 사흘 만에 다른 얘기에 묻혔습니다.‖다은이에게 뭐라고 할까요?`],0:['한 명에게만 한 말',`구다은이 먼저 와서 말합니다. “한 명한테만 말했는데 걔가 다 말했어. 내가 말했어. 미안.” 반 전체가 재판 얘기를 압니다.‖다은이에게 뭐라고 할까요?`]},
 self:{1:['더 묻지 않는 교실',`구다은이 말합니다. “네가 직접 말하고 나니까 아무도 더 안 묻더라. 나한테 물어본 애한테는 너한테 물어보라고 했어.”‖다은이에게 뭐라고 할까요?`]}};
const REPLY={1:[['고맙다고 말한다‖frank','다은이가 연필을 돌리다 떨어뜨렸습니다. “뭘. 자리나 맡아 줘, 내일은.”',{heart:4},'thank'],['엄마 가게에서 떡볶이를 산다‖care','떡볶이 2인분을 시켰는데 엄마가 3인분을 줬습니다. 다은이가 다 먹었습니다.',{heart:5,stress:-3},'eat'],['말없이 가방을 들어 준다‖hide','교문까지 가방을 들어 줬습니다. 다은이가 물었습니다. “오늘 무슨 날이야?”',{heart:3},'bag']],
 0:[['왜 말했는지 묻는다‖ask','다은이가 한참 있다가 답했습니다. “네 편 들려고 한 말이었어. 그런데 내가 할 얘기가 아니었어.”',{insight:3,heart:2},'why'],['괜찮다고 한다‖ease','괜찮다고 했습니다. 다은이는 그 주 내내 내 급식 줄을 대신 섰습니다.',{heart:3,stress:-2},'fine'],['당분간 말을 하지 않는다‖hide','두 주 동안 말을 하지 않았습니다. 다은이는 그동안에도 옆자리에 가방을 올려 뒀습니다.',{stress:3,insight:2},'cold']]};
/* years later, once, beside a question to a witness */
const ECHO={sign:'2004년 3월, 방청석에서 간판이 어느 쪽에 있었는지를 봤다.',missed:'2004년 3월, 방청석에서 나는 간판을 보지 못했다.'};
const order=a=>a[2]==='sign'?[0,1,2,3,4,5]:[0,1,2,4,5];   // the note is only for whoever saw it
const api={DAY,SKETCH,TEXT,BACK,REPLY,ECHO,FRIEND,kept,order,hash};
if(NODE){module.exports=api;return}
const T=()=>S.turn,H=()=>T()?.pre?.hs,Mo=()=>root.VerdictMonth,Lg=()=>root.VerdictLog,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`;
const modal=(...a)=>root.modal(...(root.VerdictBirth?a.map(root.VerdictBirth.h):a));
const F=()=>H().fd??={i:0,a:[],said:''},face=w=>`<div class="j-face mo-talk"><span class="cv-portrait"><img src="./art/people/${w[2]}.webp" alt=""></span><div><b>${esc(w[0])}</b><small>${esc(w[1])}</small></div></div>`;
const opt=(a,i,l)=>`<button class="qk-opt" style="--i:${i}" data-action="${a}" data-i="${i}"><span><span>${esc(l)}</span></span></button>`;
const on=()=>{const h=H();return !!h&&!h.re&&h.i===0&&!h.fd?.done&&!h.seen?.length&&(!!h.fd||h.left===root.VerdictHigh?.TURN?.[0]?.[2]&&!h.we&&!Object.keys(h.n||{}).length)};
function open(){const h=H();if(!on())return root.VerdictHigh.hub();const f=F(),L=order(f.a),k=L[f.i];if(k==null)return end();const s=DAY[k],text=s[2]||(k===2?TEXT.court(f.a):k===4?TEXT.steps(f.a):TEXT.home(f.a));
 modal(s[0],`${J(k===2?'evidence':'witness')}<p class="qk-tag">2004년 3월 2일 · ${['아침','1교시 전','오후 2시','오후 2시 2분','오후 2시 반','저녁'][k]}</p>${f.said?`<blockquote class="t4-excerpt lc-said">${esc(f.said)}</blockquote>`:''}${k===2?'':face(s[1])}${k===2?`<dl class="hs-night">${SKETCH.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}<p class="fi-lead">${esc(text)}</p><div class="qk-opts">${s.slice(3).map((o,i)=>opt('fdPick',i,o[0])).join('')}</div>`,'<span hidden></span>')}
function pick(i){if(!on())return;const f=F(),L=order(f.a),k=L[f.i],o=DAY[k]?.[3+i];if(!o)return;f.a[k]=o[3];f.said=o[1];f.i++;Lg()?.add(k===1?'vow':'pick',['first:dad','first:friend','first:sign','first:note','first:steps','first:home'][k],o[3]);
 if(k===2){Lg()?.add('know','first',o[3]==='sign'?'sign':'missed');T().f.hs4=1}if(k===1){const M=root.VerdictMates?.state?.();if(M?.v)M.v.daeun=Math.max(M.v.daeun||0,18)}
 Mo().change(T().st,o[2],.5);save();order(f.a)[f.i]==null?end():open()}
function end(){const f=F(),said=f.said;f.done=1;f.back=0;save();modal('첫날이 끝났다',`${J('echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(said)}</blockquote>`,'<button class="btn primary full" data-action="hsGo">내일부터 ▶</button>')}
/* in May the friend's word comes back, before the tug of war */
const due=()=>{const h=H();return !!h&&!h.re&&h.i>=1&&!!h.fd?.done&&!h.fd.back};
function back(){const h=H(),ask=h.fd.a[1],ok=kept(h.seed,ask)?1:0,b=BACK[ask][ok];ui.fdOk=ok;modal(b[0],`${J('witness')}<p class="qk-tag">5월</p>${face([FRIEND[1],'옆자리',FRIEND[2]])}<p class="fi-lead">${esc(b[1])}</p><div class="qk-opts">${REPLY[ok].map((o,i)=>opt('fdBack',i,o[0])).join('')}</div>`,'<span hidden></span>')}
function backPick(i){const h=H();if(!due())return;const ask=h.fd.a[1],ok=kept(h.seed,ask)?1:0,o=REPLY[ok][i];if(!o)return;h.fd.back=1;h.fd.kept=ok;Lg()?.add('end','first:friend',ok?'kept':'broken');Lg()?.add('pick','first:friend:reply',o[3]);
 const M=root.VerdictMates?.state?.();if(M?.v)M.v.daeun=Math.min(100,(M.v.daeun||0)+(o[3]==='cold'?-6:ok?8:4));const d=Mo().change(T().st,o[2],.5);save();
 modal(BACK[ask][ok][0],`${J('echo')}<blockquote class="t4-excerpt t4-reveal-a">${esc(o[1])}</blockquote>${Object.keys(d).length?`<p class="mo-fx">${Mo().FXhtml(d)}</p>`:''}`,'<button class="btn primary full" data-action="hsGo">돌아가기 ▶</button>')}
/* what the day left, for a card years later (longcase.js): told once */
const echo=()=>{const L=Lg();if(!L||T()?.fde)return null;const k=L.knew('first','sign')?'sign':L.knew('first','missed')?'missed':null;return k?ECHO[k]:null},told=()=>{if(T())T().fde=1};
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action||'';if(!/^fd[A-Z]/.test(a)||el.disabled||!T()?.pre)return before(e);e.preventDefault();({fdPick:()=>pick(+el.dataset.i),fdBack:()=>backPick(+el.dataset.i),fdGo:open})[a]?.()};
root.VerdictFirstDay={...api,on,open,due,back,echo,told};
})(typeof window!=='undefined'?window:globalThis);
