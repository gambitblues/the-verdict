/* THE VERDICT v15.11 — where to live (planner, 2026-12-28: "서울 경기는 동네 단위로 나누고 지방은 시세를 등급과 거리로").
 * Prices are rounded guesses for a flat of about 84㎡ in 2026 (만 원), not looked up and not tied to any index. Nobody's complex is named.
 *  town = {a area, n name, p [아파트,오피스텔,빌라], g growth, s swing, e how hard it moved before 2026, out 0–2 further from the court of its own area,
 *          tag, from first year people could move in, hide: only for homes bought in an older version} */
(root=>{
'use strict';
const S='seoul',G='gyeonggi',T={};
/* name, price, tag, out, since */
const SEOUL=[['apgu','압구정',560000,'재건축',0],['banpo','반포',480000,'한강',0],['hannam','한남',420000,'한강',0],['daechi','대치',360000,'재건축',0],['jamsil','잠실',320000,'재건축',0],['seongsu','성수',290000,'한강',0],['yeoui','여의도',275000,'재건축',0],['ichon','이촌',265000,'한강',0],['mokdong','목동',235000,'재건축',1],['gwangjang','광장',205000,'학군',0],['gongdeok','공덕',200000,'역세권',0],['heukseok','흑석',185000,'한강',0],['wangsim','왕십리',170000,'역세권',0],['godeok','고덕',165000,'숲',1],['munjeong','문정',150000,'역세권',0],['magok','마곡',150000,'신도시',1,2014],['sadang','사당',140000,'역세권',0],['sindorim','신도림',130000,'역세권',0],['cheonho','천호',120000,'한강',1],['junggye','중계',100000,'학군',1],['bongcheon','봉천',90000,'숲',0],['mia','미아',86000,'숲',1],['guro','구로',84000,'역세권',1],['eunpyeong','은평',80000,'숲',1],['changdong','창동',72000,'역세권',1],['sanggye','상계',68000,'재건축',1]];
const GYEONG=[['gwacheon','과천',215000,'재건축',0],['pangyo','판교',195000,'신도시',0,2009],['wirye','위례',150000,'신도시',0,2013],['bundang','분당',150000,'재건축',0],['gwanggyo','광교',135000,'신도시',0,2011],['misa','미사',112000,'한강',0,2014],['pyeongchon','평촌',104000,'학군',0],['suji','수지',98000,'학군',0],['dongtan','동탄',85000,'신도시',1,2007],['dasan','다산',82000,'신도시',1,2017],['songdo','인천 송도',78000,'신도시',1,2007],['yeongtong','영통',74000,'학군',0],['jungdong','중동',66000,'재건축',1],['ilsan','일산',62000,'재건축',1],['unjeong','운정',56000,'신도시',1,2009],['gimpo','김포',54000,'신도시',1,2011],['uijeongbu','의정부',45000,'역세권',1],['pyeongtaek','평택',40000,'신도시',2]];
const top=x=>x>=250000,r=x=>Math.round(x/100)*100;
for(const [k,n,p,tag,out,from] of SEOUL)T[k]={a:S,n,p:[p,r(14000+p*.12),r(18000+p*.15)],g:.028+(top(p)?.005:p<100000?-.004:0),s:.17+(tag==='재건축'?.03:0),e:top(p)?1.14:p<100000?.84:1,tag,out,from};
for(const [k,n,p,tag,out,from] of GYEONG)T[k]={a:G,n,p:[p,r(8500+p*.17),r(9500+p*.18)],g:.025+(p>=130000?.004:p<60000?-.005:0),s:.18+(tag==='재건축'?.03:0),e:p>=130000?1.08:p<60000?.85:1,tag,out,from};
/* elsewhere: how dear, how far. The middle of town is walked; the edge is an hour */
const REST={gangwon:['강원',[24000,10500,9500],.014,.12],chungbuk:['충북',[23000,9500,9000],.015,.13],chungnam:['충남',[22500,10000,9000],.016,.15],jeonbuk:['전북',[20000,9000,8000],.012,.12],jeonnam:['전남',[19500,8500,7500],.011,.12],gyeongbuk:['경북',[18500,8500,7500],.01,.16],gyeongnam:['경남',[27000,11500,9500],.014,.18],jeju:['제주',[31000,14000,15000],.018,.24]};
const GRADE=[['1급지','법원까지 걸어서 가는 시내 한복판',1.65,'역세권',.004],['2급지','새로 생긴 동네, 차로 20분',.98,'신도시',0],['3급지','논이 보이는 끝 동네, 차로 한 시간',.52,'숲',-.006]];
for(const [a,[n,p,g,s]] of Object.entries(REST))GRADE.forEach(([gn,sub,m,tag,dg],i)=>{T[a+(i+1)]={a,n:`${n} ${gn}`,sub,grade:i+1,p:p.map((x,j)=>r(x*(j?1+(m-1)*.7:m))),g:g+dg,s,e:1,tag,out:i}});
/* homes of an older save: the average of a place */
for(const [a,n,p,g,s] of [[S,'서울',[125000,29000,38000],.031,.17],[G,'경기',[56000,20000,21000],.026,.18],...Object.entries(REST).map(([a,v])=>[a,...v])])T[a]={a,n,p,g,s,e:1,out:0,hide:1};
/* what a tag does, said plainly */
const TAG={재건축:['오래된 단지예요. 3년 넘게 갖고 있으면 재건축 얘기가 나올 수 있어요','#a13225'],한강:['창밖에 강이 보여요. 살면 스트레스가 조금씩 줄어요','#285f92'],숲:['뒤가 산이에요. 살면 스트레스가 조금씩 줄어요','#276b43'],학군:['학원 버스가 줄을 서요. 아이와 살면 더 가까워져요','#7a4fb0'],역세권:['지하철이 코앞이에요. 세를 더 받아요','#7d540a'],신도시:['길이 넓고 새 건물이 많아요. 청약이 자주 나와요','#0b656b']};
const api={TOWN:T,TAG,list:a=>Object.keys(T).filter(k=>!T[k].hide&&T[k].a===a),areaOf:k=>T[k]?.a};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VerdictTowns=api;
})(typeof window!=='undefined'?window:globalThis);
