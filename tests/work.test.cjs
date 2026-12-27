/* v16 the other careers: pay that follows the job, the rank and a discipline; one file for everybody; chances that move with the work.
 * Run: node tests/work.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),W=require('../work.js'),D=require('../destiny.js'),M=require('../month.js'),P=require('../prologue.js');
/* pay */
for(const k of Object.keys(W.JOB)){const L=k==='judge'?D.BENCH:D.OUT[k];A.ok(L,k);for(let r=0;r<L.length;r++)for(const [n,y] of [[0,2012],[8,2020],[33,2045]]){const p=W.payOf(k,r,n,y);A.ok(Number.isInteger(p)&&p>=60&&p<7000,`${k} ${r} ${y}: ${p}`)}}
A.equal(W.payOf('judge',0,0,2012),340);A.ok(W.payOf('judge',0,10,2022)>W.payOf('judge',0,9,2021));A.ok(W.payOf('judge',4,20,2032)>W.payOf('judge',1,20,2032));A.ok(W.payOf('law',0,0,2012)>W.payOf('judge',0,0,2012)*1.5&&W.payOf('law',0,0,2012)<W.payOf('judge',0,20,2032)*1.4,'a judge of twenty years earns what a new associate of a big firm does');A.ok(W.payOf('pub',0,0,2012)>W.payOf('solo',0,0,2012));
A.equal(W.payOf('judge',0,5,2017,1),0);A.equal(W.payOf('judge',0,5,2017,1/3),Math.round(W.PAY.judge(0,5)*W.WAGE(2017)*2/3));
A.deepEqual([W.punish('judge',2,0).n,W.punish('judge',3,0).n,W.punish('judge',3,2).n,W.punish('pros',4,1).n,W.punish('solo',3,1).n],['견책','감봉','정직','정직','업무 정지']);
/* the first door */
const st=x=>({insight:34,law:44,heart:36,body:45,fame:12,stress:20,...x});for(const [k] of W.FIRST){A.ok(W.firstP(k,st({}))>=6&&W.firstP(k,st({}))<=100);if(k!=='solo')A.ok(W.firstP(k,st({law:60,heart:50}))>W.firstP(k,st({law:36,heart:30})),k)}
A.deepEqual([2012,2013,2017,2018,2030].map(W.needYears),[0,3,3,5,5]);
/* the other doors: who may knock, how long they wait, and that nobody but the brave and the shopkeeper is sure */
const x=(job,o={})=>({d:D.blank(3),job,yrs:10,need:5,rate:.15,age:38,rank:0,...o,st:st({law:62,insight:58,heart:55,fame:40,...o.st})});
for(const job of Object.keys(W.JOB)){const L=D.doors(x(job));if(job==='pol')continue;A.ok(L.length>=1,job);A.ok(!L.some(o=>o.k===job));for(const o of L){A.ok(o.p>=2&&o.p<=100&&o.n&&o.say);if(o.p===100)A.ok(['solo','pol'].includes(o.k));A.ok(D.OUT[o.k]||o.k==='judge')}}
const J=o=>D.doors(x('law',o)).find(o=>o.k==='judge');A.equal(J({yrs:2}).wait,3);A.equal(J({}).wait,0);A.ok(J({st:{law:75}}).p>J({st:{law:55}}).p);A.ok(D.doors(x('judge')).find(o=>o.k==='cons').wait===5);
/* every rung has a chance with reasons, and the names of the goals are the names of the rungs */
for(const [k,L] of Object.entries(D.OUT))for(let r=1;r<L.length;r++){const d={...D.blank(5),out:{k,r:r-1,since:2020}},o=D.odds({d,st:st({law:66,fame:50}),f:{},n:20,right:13,wrong:3,step:5,close:3,debt:0,year:2032,last:2052});A.ok(o.p>=1&&o.p<=L[r].top&&o.why.length,k+r)}
for(const [g] of D.GOALS)if(g!=='fall'){const k=g[0]==='r'?D.BENCH:D.OUT[Object.keys(D.KEY).find(k=>D.KEY[k]===g[0])];A.ok(k?.[+g[1]],g)}
/* one file for all: every case of the courtroom can lie on a prosecutor's or a lawyer's desk */
global.window=global;global.localStorage={getItem:()=>null};require('../curated_cases.js');require('../world_sheets.js');global.S={casePacks:[]};
const src=fs.readFileSync('match_play.js','utf8');A.ok(/VC\.ids\.push\(id\)/.test(src));const V=window.VerdictCurated;let n=0,look=0,told=0;
for(const id of V.ids){const c=V.cases[id];for(const t of ['did','didnt','reason']){const T=W.table(c,t,'s'+id),L=W.items(c,t);A.ok(T.open.length>=3&&T.open.length+T.more.length===L.length,id);A.ok(T.open.some(i=>i.kind==='say'),id+' somebody speaks');for(const i of L){A.ok(typeof i.text==='string'&&typeof i.title==='string'&&['p','d','n','m'].includes(i.side),id+JSON.stringify(i));A.ok(!/undefined|\[object/.test(V.fill(i.text+i.title+(i.q||''),{A:'김가람',B:'이나래',W1:'박다온'})))}
  n++;const all=W.tilt(L);if(t!=='reason'){look++;if((all>0)===(t==='did'))told++}}}
A.ok(told/look>.72,'the whole record leans to the truth: '+(told/look).toFixed(2));
const cnt={};for(let i=0;i<3000;i++)cnt[W.truthOf('c'+i%60,i)]=(cnt[W.truthOf('c'+i%60,i)]||0)+1;A.ok(cnt.did/3000>.38&&cnt.did/3000<.5&&cnt.didnt/3000>.26,JSON.stringify(cnt));
/* the same file never comes twice while others wait */
{const ids=V.ids.slice(0,40),seen=[];for(let i=0;i<32;i++){const k=W.pickFile(ids,seen,7,i);A.ok(!seen.includes(k));seen.push(k)}}
/* the lawyer: work, law and the paper move the chance; the prosecutor: the truth grades the answer */
const L=[{side:'d'},{side:'p',weak:true},{side:'p'}],w=o=>W.winP({L,mine:'d',method:'hit',effort:'same',law:50,...o});A.ok(w({effort:'best'})>w({})&&w({})>w({effort:'lazy'})+10);A.ok(w({law:80})>w({law:40})+8);A.ok(w({mine:'d',L:[{side:'d'},{side:'d'}]})>w({mine:'p',L:[{side:'d'},{side:'d'}]})+20);A.ok(w({deal:true})>w({effort:'lazy'}));for(let i=0;i<200;i++){const p=w({law:i%100,effort:['best','same','lazy'][i%3]});A.ok(p>=4&&p<=95)}
for(const [v] of W.CHARGE)for(const t of ['did','didnt','reason'])for(const b of [true,false])A.match(W.judged(v,t,b),/^[ABCF]$/);A.equal(W.judged('charge','didnt'),'F');A.equal(W.judged('drop','did'),'F');A.equal(W.judged('less','reason',true),'A');
A.ok(W.fee('solo',5,60,.5).a>W.fee('solo',3,10,.5).a);A.deepEqual(W.fee('pub',5,60,.5),{a:0,b:0});
/* the small things: three ways, plain words, nothing said twice */
const seen=new Set();for(const [k,L] of Object.entries(W.DESK)){A.ok(W.JOB[k]&&L.length>=4,k);for(const [t,...o] of L){A.equal(o.length,3);for(const [l,r,fx] of o){for(const z of [t,l,r])A.ok(z&&!/[{}]|undefined|—/.test(z),z);A.ok(!seen.has(r),r);seen.add(r);A.ok(Object.keys(fx).every(k=>k in M.STAT||k==='stress'),JSON.stringify(fx))}}}
const word=/확인됐|나타났|에 대한|를 통해|로 인해|할 필요가 있/,play=fs.readFileSync('work_play.js','utf8');A.ok(!word.test(JSON.stringify(W.DESK))&&!word.test(play),'plain Korean');A.ok(!/(^|[^가-힣])(아내|남편|며느리|사위)/.test(JSON.stringify(W.DESK)));
/* temptations for every desk, and the ones that only fit a former judge stay with them */
for(const k of ['pros','law','solo','pub','corp','prof','pol','cons']){const m=D.TEMPT.filter(t=>D.meets(t,{d:{...D.blank(1),out:{k,r:0}},st:st({fame:60}),year:2030,y0:2012,wrong:3}));A.ok(m.length>=5,k+' '+m.length);A.ok(!m.some(t=>t.ex),k)}
console.log(`PASS work: ${V.ids.length} files on three desks · ${n} records · the record tells ${(told/look*100).toFixed(0)}% · ${seen.size} small endings`);
