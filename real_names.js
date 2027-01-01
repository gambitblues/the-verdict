/* THE VERDICT v16.4 — the real names of the world the story is set in (planner: "서울 안 대학 법학과 거슬린다 … 서울대 연대 고대 … 로펌도 김앤장을 비롯해 … 언론도 그렇고").
 * The rule: a real name is where people study, work and read the news. Nobody in it is a real person, and no wrong is ever done under a real name:
 * bribes, false news, bad firms and everything inside a case keep no name or an invented one (docs/REAL_EVENTS.md has the sources).
 *  UNI   [name, where, what it is like, the marks at which the chance is even, kind 0 a region · 1 near Seoul · 2 Seoul · 3 the three hardest, has a law school since 2009, only women]
 *        The marks are the game's own guess, not anybody's record: schools of one group share one line. New ones go at the END: saves hold the number
 *  FIRM  [name, chance, pay] of the first door and of a later move · PRESS the papers and stations */
(function(root){
const UNI=[
 ['서울대','서울 관악','관악산 아래 정문에서 강의실까지 한참 걸어 올라가요',99,3,1],
 ['고려대','서울 안암','돌로 지은 건물이 많고 선후배가 끈끈해요',94,3,1],
 ['연세대','서울 신촌','정문부터 곧게 뻗은 백양로를 매일 걸어요',94,3,1],
 ['성균관대','서울 명륜','오래된 은행나무 옆 언덕에 강의실이 있어요',83,2,1],
 ['한양대','서울 왕십리','지하철역이 학교 안에 있고 계단이 아주 많아요',83,2,1],
 ['서강대','서울 신촌','학교가 아담해서 하루에 세 번은 아는 얼굴을 만나요',83,2,1],
 ['이화여대','서울 신촌','여성 법조인 선배가 많아요',79,2,1,1],
 ['중앙대','서울 흑석','한강이 가까운 언덕에 있어요',78,2,1],
 ['경희대','서울 회기','봄이면 벚꽃을 보러 동네 사람들까지 와요',78,2,1],
 ['한국외대','서울 이문','옆자리 친구가 다른 나라 말로 전화를 받아요',78,2,1],
 ['서울시립대','서울 전농','등록금이 싸서 부모님이 좋아하세요',78,2,1],
 ['건국대','서울 화양','큰 호수를 한 바퀴 돌며 외우기 좋아요',76,2,1],
 ['동국대','서울 필동','남산 중턱이라 창밖 풍경이 좋아요',76,2,0],
 ['인하대','인천','인천에서 법조인을 많이 낸 학교예요',70,1,1],
 ['아주대','수원','집에서 다닐 수 있지만 버스를 오래 타요',70,1,1],
 ['부산대','부산','금정산 자락이라 어디서나 산이 보여요',71,0,1],
 ['경북대','대구','등록금이 싸고 대구 법조인 선배가 많아요',69,0,1],
 ['전남대','광주','등록금이 싸고 기숙사가 있어요',64,0,1],
 ['전북대','전주','등록금이 싸고 밥값도 싸요',62,0,1],
 ['충남대','대전','등록금이 싸고 서울까지 기차로 한 시간이에요',62,0,1],
 ['충북대','청주','등록금이 싸고 기숙사가 있어요',62,0,1],
 ['영남대','경산','학교가 아주 넓어서 자전거를 타고 다녀요',57,0,1],
 ['동아대','부산','부산에서 법조인을 많이 낸 학교예요',57,0,1],
 ['강원대','춘천','등록금이 싸고 공기가 맑아요',57,0,1],
 ['제주대','제주','한라산 중턱이라 강의실에서 바다가 보여요',57,0,1],
 ['원광대','익산','기숙사가 있고 장학금을 받기 쉬워요',57,0,1],
 ['대전대','대전','작은 강의실에서 교수님과 가까이 배워요',57,0,0]];
const AREA=['지방','경기·인천','서울','서울에서도 가장 어려운 곳'];
const uni=i=>UNI[i]?.[0]||'',josa=(w,a,b)=>w+((w.charCodeAt(w.length-1)-0xAC00)%28?a:b);
const openTo=woman=>UNI.map((_,i)=>i).filter(i=>!UNI[i][6]||woman);
const hash=(...a)=>{let h=2166136261;for(const c of a.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;return (h>>>0)/4294967296};
/* a save from before had only four kinds of school */
const schoolOf=f=>UNI[f?.sch]?f.sch:f?.uni===undefined?-1:[23,13,7,1][f.uni]??-1;
/* the law school of the later road: about as hard to enter as the diploma and its marks allow, a little luck either way */
const lawSchool=(f,seed,woman)=>{const at=UNI[schoolOf(f)]?.[3]??76,want=at+((f?.gpa||3.3)-3.3)*9+(hash(seed,'ls')-.5)*12;return openTo(woman).filter(i=>UNI[i][5]).sort((a,b)=>Math.abs(UNI[a][3]-want)-Math.abs(UNI[b][3]-want)||hash(seed,a)-hash(seed,b))[0]};
/* how hard, and what it pays against the middle of them: the game's guess, kept in groups */
const FIRM=[['김앤장 법률사무소',-14,1.12],['법무법인 태평양',-7,1.05],['법무법인 세종',-7,1.05],['법무법인 광장',-7,1.05],['법무법인 율촌',-3,1.02],['법무법인 화우',0,1],['법무법인 지평',6,.95],['법무법인 바른',6,.95],['법무법인 대륙아주',8,.93]];
const firmName=i=>FIRM[i]?.[0]||'대형 로펌',firmShort=i=>firmName(i).replace(/^법무법인 | 법률사무소$/g,'');
const PRESS=['한겨레','경향신문','조선일보','중앙일보','동아일보','한국일보','서울신문','국민일보','세계일보','매일경제','한국경제','연합뉴스','KBS','MBC','SBS','JTBC','YTN','CBS','부산일보','법률신문'];
/* where somebody of the law studied: fixed for each person. The hard schools send more to the bar, as they do */
const schoolFor=(id,woman)=>{const L=openTo(woman).filter(i=>UNI[i][5]),w=i=>[1,2,3,9][UNI[i][4]],sum=L.reduce((a,i)=>a+w(i),0);let u=hash('school',id)*sum;for(const i of L){u-=w(i);if(u<=0)return i}return L[0]};
/* friends of the last year at school (planner, 2027-01: "고3 학기이고 친구인데 구다은이 홍대 미대에 진학했다고 나와 시기 늦추고 랜덤하게 해줘"): nobody knows before the spring after, and it is drawn anew in every game.
 * What they love stays theirs; the school, and whether it takes a second try, does not. [weight, number in UNI or -1, department or the whole line] · OLD is what every game had before v1.10.1 */
const many=(L,d)=>L.map(([w,u])=>[w,u,d]);
const GOES={
 duchan:[[3,-1,'고깃집에서 일을 배워요'],[2,-1,'낮에는 전문대 조리과, 밤에는 고깃집이에요'],[1,-1,'새벽에는 정육점, 저녁에는 고깃집이에요']],
 haerin:many([[2,2],[2,1],[2,3],[2,4],[2,7],[2,8],[1,13],[1,15],[1,16],[1,17],[1,25]],'의예과'),
 junseo:[...many([[1,3],[1,4],[1,8],[1,11],[1,12],[2,13],[2,14],[1,16]],'컴퓨터공학과'),[2,-1,'숭실대 컴퓨터학부에 갔어요'],[2,-1,'게임 회사에서 아르바이트를 해요'],[1,-1,'전문대 게임학과에 갔어요']],
 yuri:[[3,-1,'기획사 연습생이 됐어요'],[2,-1,'서울예대 실용음악과에 갔어요'],[1,-1,'카페에서 일하면서 오디션을 봐요']],
 taeung:[[2,-1,'용인대 유도학과에 갔어요'],[2,-1,'한국체대에 갔어요'],[1,-1,'경기대 체육학과에 갔어요'],[1,-1,'실업팀에 들어갔어요']],
 daeun:[[2,-1,'홍익대 미대에 갔어요'],[2,-1,'국민대 시각디자인과에 갔어요'],[2,-1,'상명대 만화과에 갔어요'],[1,-1,'공주대 만화과에 갔어요'],[1,6,'서양화과'],[1,7,'한국화과'],[1,11,'회화과'],[2,-1,'만화가 선생님 밑에서 일을 배워요']],
 gipyo:many([[1,1],[1,2],[1,3],[1,5],[2,7],[2,8],[2,9],[2,11],[2,12],[1,15],[1,16]],'정치외교학과'),
 saebom:many([[1,1],[1,4],[2,7],[2,8],[1,13],[2,14],[1,17],[1,18],[2,19],[1,20]],'간호학과'),
 seoha:many([[1,0],[3,11],[2,16],[2,17],[2,18],[2,19],[2,20],[1,23],[1,24]],'수의예과')};
const OLD={duchan:[-1,'고깃집에서 일을 배워요'],haerin:[2,'의예과'],junseo:[14,'컴퓨터공학과'],yuri:[-1,'기획사 연습생이 됐어요'],taeung:[-1,'용인대 유도학과에 갔어요'],daeun:[-1,'홍익대 미대에 갔어요'],gipyo:[1,'정치외교학과'],saebom:[7,'간호학과'],seoha:[11,'수의예과']};
/* who tries once more: only where there is an exam to sit again */
const TWICE={haerin:.34,junseo:.16,daeun:.3,gipyo:.24,saebom:.16,seoha:.3};
/* year: how many springs since school ended. Returns {u, d, again} or null while nobody knows */
function goes(seed,id,year,old){if(!GOES[id]||year<0)return null;if(old)return {u:OLD[id][0],d:OLD[id][1],again:false};
 const L=GOES[id],sum=L.reduce((a,x)=>a+x[0],0);let t=hash('goes',seed,id)*sum,x=L[0];for(const y of L){t-=y[0];if(t<0){x=y;break}}
 const exam=!/일해요|배워요|고깃집|오디션|아르바이트|실업팀/.test(x[2]);return year<1&&exam&&hash('twice',seed,id)<(TWICE[id]||0)?{u:-1,d:id==='daeun'?'미술 학원에서 재수해요':'재수하고 있어요',again:true}:{u:x[1],d:x[2],again:false}}
const goesTo=(...a)=>{const g=goes(...a);return !g?'우리 반':g.u<0?g.d:`${UNI[g.u][0]} ${g.d}`};
const api={schoolFor,GOES,OLD,goes,goesTo,UNI,AREA,uni,openTo,schoolOf,lawSchool,FIRM,firmName,firmShort,PRESS,josa,hash};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
root.VerdictReal=api;
})(typeof window!=='undefined'?window:globalThis);
