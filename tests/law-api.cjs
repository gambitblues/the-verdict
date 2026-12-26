/* v15.2 the official open API of 법제처 (국가법령정보 공동활용) — for the desk, never from the game.
 *   LAW_OC=아이디 node tests/law-api.cjs --check                 every ruling in precedents.js exists, on that date
 *   LAW_OC=아이디 node tests/law-api.cjs --topics 강도상해 [n]    real cases → topic lines for the case generator
 * The id is not printed. Names and the text of judgments are not taken. Rules are tested with a fake server (law-api.test.cjs). */
'use strict';
const P=require('../precedents.js');
const BASE='https://www.law.go.kr/DRF/';
const list=x=>x==null?[]:Array.isArray(x)?x:[x],day=s=>String(s||'').replace(/\D/g,'').replace(/^(\d{4})(\d\d)(\d\d)$/,'$1-$2-$3');
const plain=s=>String(s||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
async function call(path,q,{oc,get=fetch}){const u=new URL(path,BASE);for(const [k,v] of Object.entries({OC:oc,target:'prec',type:'JSON',...q}))u.searchParams.set(k,v);
 const r=await get(u,{headers:{accept:'application/json'},signal:AbortSignal.timeout(20000)}),t=await r.text();if(!r.ok)throw Error(`법제처 응답 ${r.status}`);
 let j;try{j=JSON.parse(t)}catch{throw Error('법제처가 자료 대신 안내 화면을 보냈습니다. 아이디(OC)와 신청한 주소를 확인하세요.')}if(j.result&&/실패|오류/.test(j.result))throw Error('법제처: '+plain(j.msg||j.result));return j}
const search=async(q,o)=>list((await call('lawSearch.do',{display:20,...q},o)).PrecSearch?.prec).map(p=>({id:p['판례일련번호'],no:plain(p['사건번호']),date:day(p['선고일자']),name:plain(p['사건명']),court:plain(p['법원명'])}));
async function check(o){const out=[];for(const r of [...P.RULES,P.ILLEGAL]){const L=await search({nb:r.no},o),hit=L.find(p=>p.no.split(/[,\s]+/).some(n=>n===r.no));out.push({no:r.no,want:r.date,got:hit?.date||null,ok:hit?.date===r.date})}return out}
/* one line a case: what kind, and the question the court had to answer. No names, dates or places */
const topicOf=(name,issue)=>{const q=plain(issue).replace(/\[\d+\]/g,'\n').split('\n').map(s=>s.trim()).filter(Boolean)[0]||'';return q.length<12||/[○△□×]{1,}|[甲乙丙丁]/.test(q)?null:`${name.replace(/\[.*?\]|〈.*?〉/g,'').trim()}: ${q.slice(0,140)}`};
async function topics(word,n,o){const L=await search({query:word,display:Math.min(100,n*3)},o),out=[];for(const p of L){if(out.length>=n)break;const j=await call('lawService.do',{ID:p.id},o),t=topicOf(p.name,j.PrecService?.['판시사항']);if(t)out.push(t)}return out}
module.exports={search,check,topics,topicOf};
if(require.main===module)(async()=>{const a=process.argv.slice(2),oc=process.env.LAW_OC;if(!oc||!a[0]){console.error('LAW_OC=아이디 node tests/law-api.cjs --check | --topics 강도상해 [n]');process.exitCode=2;return}
 if(a[0]==='--check'){const L=await check({oc});for(const r of L)console.log(`${r.ok?'맞음':'다름'}  ${r.no}  ${r.want}${r.ok?'':' ← '+(r.got||'없음')}`);process.exitCode=L.every(r=>r.ok)?0:1}
 else if(a[0]==='--topics'&&a[1])for(const t of await topics(a[1],+(a[2]||10),{oc}))console.log('- '+t)})().catch(e=>{console.error(e.message);process.exitCode=1});
