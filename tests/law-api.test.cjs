/* v15.2 the desk tool for the 법제처 API, against a fake server. Run: node tests/law-api.test.cjs */
const L=require('./law-api.cjs'),P=require('../precedents.js'),A=require('node:assert/strict');
const all=[...P.RULES,P.ILLEGAL],reply=(o,ok=true,status=200)=>({ok,status,text:async()=>typeof o==='string'?o:JSON.stringify(o)}),seen=[];
const get=async u=>{seen.push(u);const nb=u.searchParams.get('nb');if(u.pathname.endsWith('lawService.do'))return reply({PrecService:{판시사항:u.searchParams.get('ID')==='2'?'甲이 乙에게':'[1] 술에 취한 사람이 문을 부수고 들어간 것을 침입으로 볼 수 있는지 여부<br/>[2] 다른 것'}});
 if(nb){const r=all.find(v=>v.no===nb);return reply({PrecSearch:{prec:{판례일련번호:'9',사건번호:nb,선고일자:nb==='2018도7709'?'2018.10.26':r.date.replace(/-/g,'.'),사건명:'x',법원명:'대법원'}}})}
 return reply({PrecSearch:{prec:[{판례일련번호:'1',사건번호:'2000도1',선고일자:'20000102',사건명:'강도상해'},{판례일련번호:'2',사건번호:'2000도2',선고일자:'20000102',사건명:'강도'}]}})};
(async()=>{const r=await L.check({oc:'me',get});A.equal(r.length,all.length);A.deepEqual(r.filter(x=>!x.ok).map(x=>x.no),['2018도7709']);
 const t=await L.topics('강도',5,{oc:'me',get});A.deepEqual(t,['강도상해: 술에 취한 사람이 문을 부수고 들어간 것을 침입으로 볼 수 있는지 여부']);
 A.ok(seen.every(u=>u.protocol==='https:'&&u.hostname==='www.law.go.kr'&&u.searchParams.get('OC')==='me'));
 await A.rejects(L.search({query:'x'},{oc:'me',get:async()=>reply('<html>신청</html>')}),/안내 화면/);await A.rejects(L.search({query:'x'},{oc:'me',get:async()=>reply('',false,500)}),/500/);await A.rejects(L.search({query:'x'},{oc:'me',get:async()=>reply({result:'사용자 정보 검증에 실패',msg:'IP'})}),/법제처/);
 A.deepEqual(await L.search({query:'x'},{oc:'me',get:async()=>reply({PrecSearch:{}})}),[]);console.log('law-api tests passed')})().catch(e=>{console.error(e);process.exitCode=1});
