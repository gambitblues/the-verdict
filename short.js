/* v16.1 short cases (planner: "헤비하지 않아도 처리할 수 있을 거 같은데 … 40년을 해도 될 만한 양", "강력사건, 성범죄 비율을 많이 늘려줘").
 * A row in shorts/*.js becomes the same shape the written cases have, so every desk reads it with the same screen (work_play.js).
 * Rows: [id, c|v, category, title, hook, A's side, the other side, clues, [did, didnt, reason], opts]. Built into case-data/short.json by tests/build-short.cjs; fetched once, when a desk first needs it. */
(root=>{'use strict';
const strip=x=>/^“[^“”]*”$/.test(x)?x.slice(1,-1):x,three=(a,f=x=>x)=>({did:f(a[1]),didnt:f(a[2]),reason:f(a[3])});
function toCur(r){const [id,kind,category,title,hook,a,b,clues,w,o={}]=r,crim=kind==='c',sex={};if(o.a)sex.A=o.a;if(o.ab)sex.AB=o.ab;if(o.sx==='s'){sex.A='남';sex.B='여'}else if(o.sx==='o')sex.AB='diff';
 const evidence=[],witnesses=[];for(const c of clues){if(c[0][0]==='@'){const e=c.length===3;witnesses.push({role:c[0].slice(1),q:[{q:'',a:e?strip(c[1]):three(c,strip),side:e?c[2]:undefined}],stake:''})}else evidence.push(c.length===3?{title:c[0],excerpt:c[1],side:c[2],flaw:'weak'}:{title:c[0],excerpt:three(c)})}
 return {id,short:true,title,category,since:o.y||0,profile:{A:{age:o.g||[27,54]},B:{age:o.h||(o.sx==='s'?[23,38]:[27,58])}},logline:hook,summary:hook,sex,...(crim?{charge:{name:title}}:{claim:{what:title}}),claims:[a,b],evidence,witnesses,truth:{did:w[0],didnt:w[1],reason:w[2]},partial:crim?!!o.part:true,reasonAcquits:crim&&!o.part}}
const api={toCur,strip};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
let all=null,wait=null;
/* a call that fails is made again next time; the long cases are still there meanwhile */
const load=()=>all?Promise.resolve(all):wait??=fetch('./case-data/short.json').then(r=>{if(!r.ok)throw new Error('short '+r.status);return r.json()}).then(L=>all=Object.fromEntries(L.map(r=>[r[0],toCur(r)]))).catch(e=>{wait=null;throw e});
/* fetched quietly while the first hub is being read */
if(typeof setTimeout==='function'&&typeof document!=='undefined')setTimeout(()=>load().catch(()=>{}),2500);
root.VerdictShort={...api,load,get:id=>all?.[id]||null,ids:()=>all?Object.keys(all):[],has:id=>!!all?.[id]};
})(typeof window!=='undefined'?window:globalThis);
