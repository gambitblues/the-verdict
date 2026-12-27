/* who a person can be: shares as in Korea, jobs with their ages and schooling, the judge's own people through forty years */
const A=require('node:assert/strict'),F=require('../people_facts.js'),C=require('../circle.js'),L=require('../love.js'),K=require('../folk.js');
const mean=(a,b,f,y)=>{let s=0;for(let x=a;x<=b;x++)s+=F.singleP(x,f,y);return s/(b-a+1)},near=(x,y,d,w)=>A.ok(Math.abs(x-y)<=d,`${w} ${x.toFixed(3)} ~ ${y}`);
/* census anchors: 30~34 never married 38.7% (2010), 56.3% (2020); the forties in 2020 men 23.6%, women 11.9% */
for(let age=17;age<300;age++)for(const female of [true,false])for(const year of [1990,2012,2060]){A.ok(F.livingFor('q'+age,{age,female,year}),'somebody of '+age);A.ok(F.degreeFor('q'+age,{age,born:year-age,job:''}))}
near((mean(30,34,0,2010)+mean(30,34,1,2010))/2,.387,.05,'2010');near((mean(30,34,0,2020)+mean(30,34,1,2020))/2,.563,.04,'2020');near(mean(40,49,0,2020),.236,.04,'men 40s');near(mean(40,49,1,2020),.119,.04,'women 40s');
let n=0,odd=0;const deg={};for(let i=0;i<20000;i++){const age=19+i%68,year=2012+i%40,born=year-age,female=i%2===0,id='p'+i,marital=F.maritalFor(id,{age,female,year}),kids=F.kidsFor(id,{age,born,marital}),job=F.livingFor(id,{age,female,year,married:marital!=='미혼'}),d=F.degreeFor(id,{age,born,job});n++;
 A.ok(F.RANK.includes(d),d);if(marital==='미혼')A.equal(kids,0);if(age<24)A.ok(marital!=='이혼'&&marital!=='사별'||(odd++,true));if(d==='박사')A.ok(age>=30);if(d==='석사')A.ok(age>=26);if(d==='학사')A.ok(age>=23,`${age} ${job}`);if(job==='간호사')A.ok(['학사','전문학사'].includes(d)||age<23,d);if(job==='배달 기사')A.ok(year>=2016);if(age>66)A.ok(!/택배|개발자|간호사|교사|공장/.test(job),age+job);if(year===2012){deg[d]=(deg[d]||0)+1}}
A.ok(odd/n<.002,odd+' very young divorced');
for(const [role,name] of [['그날 진료를 도운 치과위생사','치과위생사'],['응급실 담당 의사','응급실 담당 의사'],['아이의 주치의','의사'],['같이 탄 승객 (도서관 사서)','도서관 사서'],['술을 마신 청소년 (17세)','고등학생'],['냉동창고 하청 작업자','냉동창고 하청 작업자']])A.equal(F.cardJob(role),name);
for(const role of ['이웃 주민','사진을 받은 사람','공급 혐의자 (별건 구속)','다른 임차인(301호)','피고인의 친구','{A}의 대학 동기 (같은 대화방 회원)','전 홍보팀 직원 (퇴사자)'])A.equal(F.jobRule(role),null,role);
for(const r of F.JOBS)A.ok(r.hi>r.lo&&(r.f==null||r.f>=0&&r.f<=1),String(r.re));
/* the judge's people: everybody has an age; the retired are old enough, the young are not yet what they become */
for(const id of [...Object.keys(C.PEOPLE),...Object.keys(L.WHO)])A.ok(F.GAP[id]!=null,id);
for(const id in F.GAP)for(let m=0;m<478;m+=6){const a=F.ageAt(id,m);if(m>F.lastMonth(id,3))break;const j=F.castJob(id,a,C.PEOPLE[id]?.[1]||'');if(/은퇴|퇴직/.test(j))A.ok(a>=60,`${id} ${a} ${j}`);if(/부장판사/.test(j))A.ok(a>=42,`${id} ${a} ${j}`);if(/총수|소장|이사$/.test(j))A.ok(a>=36,`${id} ${a} ${j}`)}
for(const id in K.BYE)A.ok(F.lastMonth(id,1)<Infinity);for(const id in F.GAP)if(F.GAP[id]>=20)A.ok(K.BYE[id],id+' has a last scene');
console.log('PASS people facts:',n,'people · 2012 schooling',Object.entries(deg).map(([k,v])=>k+' '+v).join(' '));
