/* v16.16 my name card (planner, 2026-12-30: "직장이 되면 판사, 검사, 변호사에따라 명함이 나오는것도 되게 좋겠다").
 *  every office has a card of its own: a court, a prosecutors' office, a tower, a room on the third floor, a company, a school, the assembly. A new one is printed whenever the office,
 *  the title or the place changes, and the old ones stay in the drawer (내 방 › 명함첩). The very first is given to somebody, and years later it is still where it was put.
 * Pure rules first (tests/card.test.cjs). Saved in S.turn.nc = {L:[[month, job, rung, firm or null, area, field]], to: who has the first one}. Shown through ['c','ncfirst'] in the line. */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports;
/* courts and offices bear the name of the place they stand in */
const COURT={seoul:'서울중앙',gyeonggi:'수원',gangwon:'춘천',chungbuk:'청주',chungnam:'대전',jeonbuk:'전주',jeonnam:'광주',gyeongbuk:'대구',gyeongnam:'부산',jeju:'제주'};
const HIGH={seoul:'서울',gyeonggi:'수원',gangwon:'서울',chungbuk:'대전',chungnam:'대전',jeonbuk:'광주',jeonnam:'광주',gyeongbuk:'대구',gyeongnam:'부산',jeju:'광주'};
/* the look of each: [paper class, the mark on it] */
const LOOK={judge:['court','법원'],pros:['pros','검찰'],law:['firm',''],solo:['solo',''],pub:['pub','국선'],corp:['corp','법무'],prof:['prof','교수'],cons:['cons','헌재'],pol:['pol','국회']};
/* {org, title, unit, look, mark}. y: the year on the card (the prosecutors' offices took another name in October 2026: month 175) */
function face([m,job,r,firm,area,field],name,firmName){const [look,mark]=LOOK[job]||LOOK.law,c=COURT[area]||COURT.seoul,h=HIGH[area]||HIGH.seoul,after=m>=175,office=after?'공소청':'검찰청',fam=String(name||'').trim();let org='',title='',unit='';
 if(job==='judge'){org=r>=4?'대법원':r===2?`${h}고등법원`:`${c}지방법원`;title=['판사','부장판사','판사','법원장','대법관','대법원장'][r]||'판사'}
 else if(job==='pros'){org=r>=4?after?'공소청':'대검찰청':`${c}지방${office}`;title=['검사','부장검사','차장검사','검사장','검찰총장'][r]||'검사'}
 else if(job==='law'){org=firmName||'대형 로펌';title=['변호사','파트너 변호사','대표변호사'][r]||'변호사';unit=field}
 else if(job==='solo'){org=r===3?'대한변호사협회':r===2?`${fam} 합동법률사무소`:`${fam} 법률사무소`;title=['변호사','변호사','대표변호사','협회장'][r]||'변호사';unit=r===3?'':field}
 else if(job==='pub'){org=r?'공익법률센터':`${c}지방법원`;title=r?'센터장 · 변호사':'국선전담변호사'}
 else if(job==='corp'){org='사내 법무실';title=['사내변호사','법무팀장','법무실장','최고법률책임자'][r]||'사내변호사';unit=field}
 else if(job==='prof'){org='법학전문대학원';title=r?'원장':'교수';unit=field}
 else if(job==='cons'){org='헌법재판소';title=r?'소장':'재판관'}
 else if(job==='pol'){org=['지역 사무소','대한민국 국회','법무부','선거 사무소','대통령실'][r]||'지역 사무소';title=['예비후보','국회의원','장관','대통령 후보','대통령'][r]||'예비후보'}
 return {org,title,unit:unit||'',look,mark}}
const same=(a,b)=>!!a&&!!b&&a.slice(1,5).join()===b.slice(1,5).join();
/* who gets the first one: [id, label‖kind, what came of it, {effects}, what is said of it years later] */
const TO=[
 ['mom','엄마에게 준다‖care','엄마가 앞치마에 손을 두 번 닦고 받았습니다. 지갑에서 내 증명사진을 꺼내고 그 자리에 명함을 넣었습니다. 사진은 명함 뒤로 갔습니다.',{heart:3},'첫 명함은 아직 엄마 지갑에 있습니다. 모서리가 둥글게 닳았습니다.'],
 ['jaeha','재하에게 준다‖frank','재하도 주머니에서 자기 명함을 꺼냈습니다. 둘이 서서 두 손으로 바꾸고 허리를 숙였습니다. 고개를 들다가 같이 웃었습니다.',{stress:-5},'재하 책상 유리 밑에 내 첫 명함이 있습니다. 직함을 볼 때마다 놀린답니다.'],
 ['prof','정무영 교수에게 보낸다‖goal','일주일 뒤 답장이 왔습니다. 형사 실습 봉투와 같은 봉투였습니다. ‘이제 이름을 바꾸지 않은 사건을 맡겠군요.’',{law:3},'정무영 교수 연구실 벽에는 제자들 명함이 붙어 있습니다. 내 첫 명함은 맨 윗줄에 있습니다.'],
 ['me','내 지갑에 넣어 둔다‖check','지갑 맨 안쪽에 한 장을 넣었습니다. 나머지 아흔아홉 장은 책상 서랍에 넣었습니다.',{insight:3},'지갑 맨 안쪽의 첫 명함은 글씨가 반쯤 지워졌습니다. 그래도 버리지 않았습니다.']];
const api={COURT,HIGH,LOOK,face,same,TO};
if(NODE){module.exports=api;return}
/* ================= the drawer ================= */
const T=()=>S.turn,Ds=()=>root.VerdictDestiny,Mo=()=>root.VerdictMonth,WP=()=>root.VerdictWorkPlay,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),J=k=>`<i data-juice="${k}" hidden></i>`;
const on=()=>!!T()&&!T().pre&&!!T().d,N=()=>T().nc??={L:[]};
const field=()=>root.VerdictCampus?.FIELD[T().major]?.[0]||'';
const now=()=>{const o=T().d.out;return [T().m,WP()?.job()||'judge',WP()?.rung()||0,o?.k==='law'?o.firm??null:null,T().w?.court||'seoul',field()]};
/* print a new one if anything on it has changed. Returns true when it did */
function print(){if(!on())return false;const L=N().L,c=now();if(same(L.at(-1),c))return false;L.push(c);if(L.length>30)L.splice(1,1);return true}
const when=m=>`${2012+Math.floor((m+2)/12)}년 ${(m+2)%12+1}월`;
/* words on a card are what was printed that day: a card of an office keeps the old name of the office, and 판사 stays 판사 whoever I am now */
const fixed=x=>esc(x).replace(/검찰청/g,'검찰\u2060청').replace(/판사/g,'판\u2060사');
function html(c=N().L.at(-1),small=false){if(!c)return '';const f=face(c,S.name,c[3]!=null?root.VerdictReal?.firmName(c[3]):'');return `<div class="nc ${f.look} ${small?'small':''}" role="img" aria-label="${esc(`명함. ${f.org} ${f.title} ${S.name}`)}"><i class="nc-mark" aria-hidden="true">${fixed(f.mark||f.org.replace(/^법무법인 /,'').slice(0,1))}</i><span class="nc-org">${fixed(f.org)}</span><span class="nc-name"><b>${esc([...S.name].length<=4?[...S.name].join(' '):S.name)}</b><em>${fixed(f.title)}</em></span><span class="nc-foot">${f.unit?`${esc(f.unit)} 사건 · `:''}${when(c[0])}</span></div>`}
/* the page of a new title or a new office shows the new card, and now and then where the first one is */
function fresh(){if(!on())return '';print();const n=N(),t=TO.find(x=>x[0]===n.to);return `<div class="nc-in">${html()}</div>${t&&n.L.length%3===0&&(t[0]!=='mom'||root.VerdictParents?.momHere())?`<p class="nc-said">${esc(t[4])}</p>`:''}`}
const list=()=>TO.map((x,i)=>[x,i]).filter(([x])=>x[0]==='mom'?root.VerdictParents?.momHere()!==false:x[0]!=='prof'||!!T().f?.moot);
function show(){const n=N();print();if(n.to!=null){Ds().state().q.shift();save();return Ds().next()}save();
 modal('첫 명함이 나왔습니다',`${J('verdict')}<div class="nc-in">${html()}</div><p class="fi-lead">명함 백 장이 든 상자를 열었습니다. 맨 위 한 장에서 아직 잉크 냄새가 납니다.</p><p class="qk-q">첫 장은 누구에게 줄까요?</p><div class="qk-opts">${list().map(([x,i],k)=>`<button class="qk-opt" style="--i:${k}" data-action="ncGive" data-i="${i}"><span><span>${esc(x[1])}</span></span></button>`).join('')}</div>`,'<span hidden></span>')}
function give(i){const x=TO[i],n=N(),q=Ds()?.state().q;if(!on()||n.to!=null||q?.[0]?.[1]!=='ncfirst'||!list().some(([,k])=>k===i))return;n.to=x[0];q.shift();const d=Mo().change(T().st,x[3]);if(x[0]==='jaeha'&&T().k)root.VerdictCircle?.bump(T().k,'jaeha',6,T().m);root.VerdictCircle?.note('첫 명함이 나온 날');save();
 modal('첫 명함',`${J('echo')}<div class="nc-in">${html()}</div><blockquote class="t4-excerpt t4-reveal-a">${esc(x[2])}</blockquote><p class="mo-fx">${Mo().FXhtml(d)}</p>`,'<button class="btn primary full" data-action="dsNext">일하러 간다 ▶</button>')}
/* the first day of the first job (month.js putOn) */
function begin(){if(!on())return;N();const q=Ds().state().q;if(N().to==null&&!q.some(x=>x[1]==='ncfirst'))q.unshift(['c','ncfirst'])}
function box(){if(!on())return;print();save();const n=N(),t=TO.find(x=>x[0]===n.to);modal('명함첩',`${J('echo')}<p class="small">${n.L.length}장</p><div class="nc-box">${n.L.slice().reverse().map((c,i)=>`<div class="${i?'old':''}">${html(c,true)}</div>`).join('')}</div>${t&&(t[0]!=='mom'||root.VerdictParents?.momHere())?`<p class="nc-said">${esc(t[4])}</p>`:''}`,'<button class="btn outline full" data-action="hubGo">닫기</button>')}
const before=clicker;clicker=function(e){const el=e.target.closest('[data-action]'),a=el?.dataset.action;if(!['ncGive','ncBox'].includes(a)||el.disabled)return before(e);e.preventDefault();a==='ncBox'?box():give(+el.dataset.i)};
root.VerdictCard={...api,begin,fresh,html,show,print,title:()=>'첫 명함',sub:()=>'새 직장',count:()=>on()?N().L.length:0};
})(typeof window!=='undefined'?window:globalThis);
