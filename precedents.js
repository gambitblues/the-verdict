/* THE VERDICT v15.2 — what real courts go by (planner, 2026-12-27: "사건도 그렇게 보강해봐, 실제 api나 이런 걸로").
 *  GUIDE  양형기준 권고 범위 in months: 기본 [lo,hi] · 감경 · 가중. The court's own reference range (trial_play sentenceSpec)
 *  RULES  one Supreme Court ruling a case turns on, in plain words. Law only: it never says which way this case goes
 *  STAT   how first-instance courts really end
 * Every number and case number was checked (docs/REAL_LAW.md); what could not be checked is not here. tests/law-api.cjs
 * compares the rulings with the official 법제처 open API. Pure data and rules (tests/precedents.test.cjs). */
(root=>{
'use strict';
const BIG=new Set(['beta-financial-004','v6-financial-ghost-payroll','link-ghost-w1','adv-cr-003','new-jeonse-fraud']);   // 1억~5억 원
const NONE=new Set(['adv-cr-035','bribe-consulting-contract']);   // bands we could not confirm
/* [charge name, label, 기본, 감경, 가중 (hi null: no upper end), only when] — the first that fits */
const GUIDE=[
 [/강간치상|미수|방조/,null],
 [/상해치사/,'사망에 이른 상해',[36,60],[24,48],[48,96]],
 [/감금치사/,null],
 [/^살인/,'보통 동기 살인',[120,192],[84,144],[180,null]],
 [/업무상과실치사/,'업무상과실치사',[8,24],[4,10],[12,36]],
 [/업무상과실치상/,'업무상과실치상',[4,10],[0,6],[8,24]],
 [/교통사고처리.*치사/,'교통사고 치사',[8,24],[4,12],[12,36]],
 [/도주치상/,'치상 후 도주',[10,30],[6,18],[24,72]],
 [/중상해/,'중상해',[12,24],[6,18],[18,48]],
 [/^(특수)?상해$/,'일반 상해',[4,18],[2,10],[6,30]],
 [/^준?강간$/,'일반 강간',[30,60],[18,36],[48,84]],
 [/^강제추행$/,'일반 강제추행',[6,24],[0,12],[18,36]],
 [/허위영상물/,'허위영상물 편집·반포',[6,18],null,[10,30]],
 [/카메라등이용촬영물 ?반포/,'촬영물 반포',[12,30],[4,16],[18,48]],
 [/카메라등이용촬영/,'불법 촬영',[8,24],null,null],
 [/현주건조물방화/,'현주건조물 방화',[24,60],[18,36],[48,84]],
 [/일반건조물방화/,'일반건조물 방화',[18,36],[12,24],[30,60]],
 [/사기/,'일반 사기, 1억~5억 원',[12,48],null,null,id=>BIG.has(id)],
 [/사기/,'일반 사기, 1억 원 미만',[6,18],[0,12],[12,30]],
 [/횡령|배임/,'횡령·배임, 1억~5억 원',[12,36],[6,24],[24,60],id=>BIG.has(id)],
 [/횡령|배임/,'횡령·배임, 1억 원 미만',[4,16],[0,10],[10,30]],
 [/뇌물수수/,'뇌물수수, 1천만 원 미만',[4,12],[0,6],[8,24]],
 [/공갈/,'일반 공갈, 3천만 원 미만',[6,12],[0,8],[10,30]],
 [/스토킹/,'일반 스토킹',[6,12],[0,8],[10,30]],
 [/명예훼손/,'인터넷·출판물 명예훼손',[6,16],[0,8],[8,30]]
];
function guide(charge,id=''){
 const n=String(charge?.name||'').replace(/^성폭력처벌법위반\((.+)\)$/,'$1');if(!n||NONE.has(id))return null;
 const g=GUIDE.find(x=>x[0].test(n)&&(!x[5]||x[5](id)));return g&&g[1]?{label:g[1],base:g[2],low:g[3],high:g[4]}:null}
/* the range to go by: 기본, or 감경 when only a part is proved. Never outside the statute; null when the two do not meet */
function range(charge,id,partial=false){
 const g=guide(charge,id);if(!g)return null;const min=(charge.min||0)*12,max=(charge.max||30)*12;
 let [lo,hi]=partial?g.low||[Math.round(g.base[0]*.5),Math.round(g.base[1]*.6)]:g.base;lo=Math.max(lo,min);hi=Math.min(hi,max);return hi>lo?{...g,lo,hi}:null}
/* where a sentence stands against the real table */
const place=(g,months)=>months<g.lo?'light':months>g.hi?'heavy':'in';

const has=(...ids)=>x=>ids.includes(x.id),med=['adv-cr-021','adv-cr-037','v6-homicide-care-corridor'];
/* [case number, date, for which cases, the question, what the court said, what to look for in this record] */
const RULES=[
 ['2018도9781','2021-02-04',x=>/준강간/.test(x.charge),'걸어 다녔으면 멀쩡했던 걸까','의식을 완전히 잃지 않았어도, 술 때문에 정상적으로 판단하고 대응할 수 없었다면 저항할 수 없는 상태로 본다. 걸었거나 이름을 말했다는 것만으로 부정하지 않는다.','마신 양과 시간, 영상 속 걸음, 그 전후의 말과 행동'],
 ['2018도7709','2018-10-25',x=>/강간|추행/.test(x.charge)&&!/강제추행$/.test(x.charge),'바로 도망치지 않았다면 거짓말일까','도망칠 수 있었는데 안 갔다거나 죽을힘을 다해 버티지 않았다는 이유만으로 피해자의 말을 쉽게 물리치면 안 된다. 그때 그 사람이 처한 상황에서 봐야 한다.','말이 앞뒤가 맞는지, 다른 기록과 맞아떨어지는지'],
 ['2018도13877','2023-09-21',x=>/강제추행/.test(x.charge),'얼마나 세게 잡아야 강제추행일까','저항하기 어려울 만큼 센 힘이 아니어도 된다. 상대의 몸에 부당하게 힘을 쓰거나 겁을 주었다면 강제추행이 될 수 있다.','어디를 어떻게 만졌는지, 그 직후의 반응'],
 ['2022도11163','2023-01-12',has(...med),'의사가 실수했으면 결과도 책임질까','형사재판에서는 실수가 증명됐다고 해서 그 실수 때문에 다쳤다는 것까지 저절로 인정되지 않는다. 둘을 잇는 끈도 의심이 없을 만큼 증명해야 한다.','실수와 결과 사이의 시간, 다른 원인이 있었는지'],
 ['2022다219427','2023-08-31',has('medical-delayed-notification'),'환자가 어디까지 증명해야 할까','민사에서는 환자가 의료진의 잘못과, 그 잘못이 손해를 낳았을 만하다는 것까지 보이면 된다. 그다음은 병원이 다른 원인 때문이라고 밝혀야 한다.','언제 알렸어야 했는지, 그때 알았다면 달라졌을지'],
 ['2017도14104','2023-01-12',x=>/사기/.test(x.charge),'돈을 못 갚으면 다 사기일까','속일 마음이 있었는지는 자백이 없으면 그 무렵의 형편, 돈을 받은 과정, 약속을 지키려고 한 일을 모아서 판단한다.','돈을 받던 날의 통장, 받은 돈이 간 곳'],
 ['2015도19591','2017-06-19',x=>/횡령/.test(x.charge),'회사 돈을 썼으면 다 횡령일까','맡은 돈을 자기 것처럼 쓰려는 마음은 겉으로 드러난 사정으로 증명해야 한다. 돈이 비었다는 사실과 빼돌렸다는 사실은 다르다.','누구를 위해 썼는지, 장부에 숨겼는지'],
 ['2018도2236','2020-01-30',x=>/직권남용/.test(x.charge),'윗사람이 시켰으면 직권남용일까','지위를 이용한 것만으로는 부족하다. 실제로 누군가가 할 의무가 없는 일을 했거나 권리를 막혔어야 하고, 그 때문이어야 한다.','지시받은 일이 원래 그 사람 일이었는지'],
 ['2013도13937','2014-01-29',x=>/뇌물/.test(x.charge),'아는 사이라면 괜찮을까','하는 일과 돈을 준 사람의 관계, 원래 친했는지, 얼마인지, 언제 어떻게 받았는지를 함께 본다. 남들이 보기에 일이 공정한지 의심할 만한가도 따진다.','돈이 온 날과 결재한 날의 간격'],
 ['2005도1765','2005-05-13',has('adv-cr-001'),'모발에서 나오면 날짜도 알 수 있을까','모발 검사는 언제 했는지까지 바로 말해 주지 않는다. 검사는 모발을 나눠 감정하거나 다른 행적으로 시기를 되도록 좁혀야 한다.','날짜마다 따로 뒷받침하는 기록이 있는지'],
 ['2022도12037','2023-05-18',x=>/스토킹/.test(x.charge),'받지 않은 전화도 스토킹일까','벨이 울리고 부재중 표시가 남아 상대가 불안하거나 무서웠다면, 통화하지 않았어도 스토킹이 될 수 있다.','싫다고 말한 때, 그 뒤의 횟수와 시간'],
 ['2020도5813','2020-11-19',x=>/명예훼손/.test(x.charge),'몇 명에게만 말해도 퍼뜨린 걸까','적은 사람에게 말했어도 그 말이 여러 사람에게 퍼질 만했다면 공개적으로 말한 것으로 본다. 퍼질 만했다는 것은 검사가 증명한다.','누가 볼 수 있었는지, 사실인지 아닌지'],
 ['2000다50213','2002-05-10',has('v6-reputation-48-hours'),'기사가 틀렸으면 늘 물어내야 할까','공익을 위한 기사이고 사실이라고 믿을 만한 이유가 있었다면 책임을 면할 수 있다. 근거가 얼마나 믿을 만했는지, 확인하기 쉬웠는지, 피해가 얼마나 큰지를 함께 본다.','기사를 내기 전에 확인한 횟수와 상대'],
 ['2009다82244','2010-03-11',has('beta-professional-003'),'경쟁 회사에 가면 안 된다는 약속','지킬 만한 회사의 이익이 있는지, 맡았던 자리, 막는 기간과 지역, 대가를 주었는지를 함께 본다. 지나치면 약속은 무효다.','대가로 받은 것, 가져간 정보의 가치'],
 ['2020다253744','2023-07-13',has('new-harassment-transfer'),'회사는 마음대로 자리를 옮길 수 있을까','옮길 필요와 그 사람이 겪는 불편을 견준다. 미리 의논했는지도 보지만, 의논을 안 했다는 것만으로 무효가 되지는 않는다.','옮긴 이유가 적힌 때, 신고한 날과의 간격'],
 ['2005다8323','2005-09-28',has('rent-unpaid-deposit'),'보증금에서 뺀 돈은 누가 증명할까','집주인이 보증금에서 돈을 빼려면 왜 빼는지를 집주인이 증명해야 한다. 이미 갚았다는 것은 세입자가 증명한다.','들어올 때와 나갈 때의 사진, 영수증'],
 ['2003다64602','2004-09-13',has('v6-civil-shaded-roof'),'햇빛을 얼마나 막으면 안 될까','건축법을 지켰어도 햇빛을 막은 정도가 이웃이 참을 만한 선을 넘으면 책임을 진다. 피해가 얼마나 큰지, 누가 먼저 살았는지, 피할 방법이 있었는지를 함께 본다.','동짓날 햇빛 시간, 원래 있던 그늘'],
 ['2011므4719','2012-04-13',has('v6-family-two-journals'),'아이는 누구와 살아야 할까','아이의 나이, 부모의 애정과 형편, 가까운 정도, 아이의 생각을 모아 아이가 잘 자라는 쪽을 고른다. 부모에게 상을 주는 일이 아니다.','누가 실제로 돌봤는지'],
 ['2017도1549','2017-05-30',x=>x.crim&&/살인|치사|방화|상해|도주/.test(x.charge)&&!med.includes(x.id),'본 사람이 없어도 유죄일 수 있을까','직접 본 증거가 없어도 유죄로 볼 수 있다. 다만 여러 사정이 서로 어긋나지 않고, 다른 가능성이 남지 않을 만큼 이어져야 한다.','기록끼리 어긋나는 곳, 다른 설명이 되는 곳']
].map(([no,date,when,q,a,look])=>({no,date,when,q,a,look}));
/* said when somebody hands over what was taken against the law */
const ILLEGAL={no:'2007도3061',date:'2007-11-15',a:'법을 어기고 모은 증거는 원칙적으로 유죄의 증거로 쓸 수 없다.'};
const ruleFor=x=>RULES.find(r=>r.when(x))||null;
const STAT={acquit:'2020년대 실제 1심 형사재판에서 무죄는 100명 중 1명쯤이에요.',sexAcquit:'2020년대 실제 성범죄 1심에서 무죄는 100명 중 3~5명쯤이에요.',civil:'2020년대 실제 민사 1심에서 원고가 조금이라도 이긴 사건은 100건 중 54건쯤이에요.'};
const statFor=({crim,side,category})=>crim?side<=0?(category==='sexual'?STAT.sexAcquit:STAT.acquit):'':STAT.civil;
const api={GUIDE,RULES,ILLEGAL,STAT,guide,range,place,ruleFor,statFor};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}

/* ================= screen ================= */
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const TP=()=>root.VerdictTrialPlay,idOf=c=>String(c?.contentPack?.archetypeId||'').replace(/^sheet-/,'');
const ctx=c=>{const cur=TP().curOf(c)||{},crim=c.kind==='criminal'&&!cur.decision;return {id:idOf(c),category:c.contentPack?.category||'',crim,charge:crim?String(cur.charge?.name||'').replace(/^성폭력처벌법위반\((.+)\)$/,'$1'):''}};
const when=d=>{const [y,m]=d.split('-');return `${y}년 ${+m}월`};
function card(c){const x=ctx(c),y0=typeof year==='function'?year():9999,y1=typeof S!=='undefined'&&S.turn&&root.VerdictMarket?.year?.()||0,y=Math.floor(y1)===y0?y1:y0,r=RULES.find(r=>r.when(x)&&+r.date.slice(0,4)+(+r.date.slice(5,7)-1)/12<=y);return r?`<details class="pr-card"><summary><small>실제 대법원 판결 · ${r.no}</small><b>${esc(r.q)}</b></summary><p>${esc(r.a)}</p><p class="pr-look"><b>이 사건에서는</b> ${esc(r.look)}</p><small>${when(r.date)} 선고. 쉬운 말로 줄였어요.</small></details>`:''}
const illegal=()=>`<p class="small pr-ill">실제 대법원 ${ILLEGAL.no} · ${ILLEGAL.a}</p>`;
const mo=m=>{const y=Math.floor(m/12),r=m%12;return y&&r?`${y}년 ${r}개월`:y?`${y}년`:`${r}개월`};
const span=(lo,hi)=>lo?`${mo(lo)}~${mo(hi)}`:`${mo(hi)}까지`;
/* the real table as a line, with this judge's sentence on it */
function bar(c,g,months,extra=''){const max=Math.max(g.high?.[1]||g.hi*1.6,g.hi*1.4,Math.min(months||0,g.hi*2.4))*1.08,x=v=>(Math.min(1,v/max)*100).toFixed(1),me=months!=null?`<i class="me" style="left:${x(months)}%"></i>`:'';
 return `<div class="pr-bar" role="img" aria-label="양형기준 ${esc(g.label)} ${span(g.lo,g.hi)}"><div><u style="left:${x(g.lo)}%;width:${(x(g.hi)-x(g.lo)).toFixed(1)}%"></u>${me}</div><p><b>양형기준</b> ${esc(g.label)} <b>${span(g.lo,g.hi)}</b>${extra}</p></div>`}
const rangeOf=(c,partial)=>{const cur=TP().curOf(c);return cur?.charge&&!cur.decision&&!(typeof cur.demand==='object'&&cur.demand?.fine)?range(cur.charge,idOf(c),partial):null};
const sentenceBar=(c,partial)=>{const g=rangeOf(c,partial);return g?bar(c,g,null):''};
const TAG={light:'기준보다 가벼워요',in:'기준 안',heavy:'기준보다 무거워요'};
const tagOf=(c,partial,v)=>{const g=rangeOf(c,partial);return !g||!v||v.type==='fine'?'':v.type==='life'||v.type==='death'?TAG.heavy:TAG[place(g,v.months)]};
/* after the truth: how a real court would have stood */
function after(c,t){const z=S.cases[c.id]?.sentenced,f=t?.final;if(!f)return '';const side=root.VerdictTrialCore.sideOf(f.dir),x=ctx(c),g=x.crim&&side>0?rangeOf(c,side===.5):null,st=statFor({crim:x.crim,side,category:x.category});if(TP().curOf(c)?.decision)return '';
 const m=z?.type==='life'||z?.type==='death'?9999:z?.type==='fine'?null:z?.months;const line=g&&m!=null?{light:'실제 기준보다 가볍게 선고했어요. 이럴 때 판사는 판결문에 이유를 적어야 해요.',in:'실제 판사들이 쓰는 기준 안이에요.',heavy:'실제 기준보다 무겁게 선고했어요. 이럴 때 판사는 판결문에 이유를 적어야 해요.'}[place(g,m)]:'';
 return g||st?`<details class="cr-more pr-after"><summary>실제 법원과 견주기</summary>${g?bar(c,g,m):''}<p>${line||st}</p></details>`:''}
root.VerdictPrecedents={...api,card,illegal,sentenceBar,tagOf,after,rangeOf,idOf};
})(typeof window!=='undefined'?window:globalThis);
