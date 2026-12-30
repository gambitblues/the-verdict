/* v17.1 giving and being given: who can give what, who must send it back, and that a box from somebody who wants something always has a way out. Run: node tests/gifts.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),G=require('../gifts.js'),M=require('../market.js'),K=require('../kin.js'),C=require('../circle.js'),D=require('../destiny.js');
const bad=/undefined|아내|남편|오빠|누나|언니|며느리|사위|확률|—|확인됐|나타났|에 대한|를 통해|로 인해/,left=t=>t.replace(/\{[GN](\|[^}]+)?\}/g,'').match(/[{}]/);
const T=[...G.LOVE,...G.HOME.map(a=>a.slice(1)),...G.PAL].map(a=>a[2]).concat(G.ASK.map(a=>a.x),G.WED.flatMap(w=>[w.x,...w.o.map(o=>o[1])]),Object.values(G.THANKS).flat(),...[G.TOOK,G.BACK,G.TOLD_].map(o=>[...o.bad,...o.good]));for(const t of T){A.ok(!bad.test(t),t);A.ok(!left(t),t);A.ok(t.length<=230,t)}
for(const L of [G.NEAR,G.FAR,...G.WED.map(w=>w.o)]){A.equal(L.length,3);A.equal(new Set(L.map(o=>o[0].split('‖')[1])).size,3)}
/* a way to send it back is always there, for everybody who comes with a box; what is a bribe goes in the ground, what is not does not */
A.ok(G.FAR.some(o=>/돌려준다/.test(o[0]))&&G.FAR.some(o=>/신고/.test(o[0])));for(const j of ['judge','pros','law','solo','pub','corp','prof','pol','cons'])A.ok(G.asks(j,[],['seongu','myeongsik']).length>=2,j);
for(const a of G.ASK){A.ok(a.pal?C.PEOPLE[a.pal]:fs.existsSync(`art/people/${a.who[2]}.webp`),a.id);if(a.as)A.ok(D.TOLD[a.as],a.id)}const clean=G.ASK.filter(a=>!a.as).length;A.ok(clean>=2&&clean<=4,'now and then it is only thanks');A.equal(G.asks('judge',G.ASK.map(a=>a.id),[]).length,0,'nobody comes twice');
/* the house and the work of the one beside me */
const lv=(fam,job,nat,wed)=>G.level({fam,job,nat,wed});A.ok(lv(0,'소방관')<lv(1,'소방관')&&lv(1,'소방관')<lv(2,'소방관'));A.ok(lv(1,'응급의학과 의사')>lv(1,'소방관'));A.ok(lv(1,'소방관','',true)>lv(1,'소방관'));A.ok(lv(1,'','spend')>lv(1,'','steady'));A.equal(lv(0,'학생','steady'),0);A.equal(lv(2,'의사','spend',true),5);
const base=l=>{let s=0;for(let i=0;i<300;i++)s+=G.pickItem(M.GOODS,[],l,i/300,true)[3];return s/300},B=[0,1,2,3,4,5].map(base);for(let i=1;i<6;i++)A.ok(B[i]>B[i-1]*1.4,JSON.stringify(B));for(let i=0;i<50;i++)A.notEqual(G.pickItem(M.GOODS,[],5,i/50,false)[1],'car','no car before the wedding');A.equal(G.pickItem(M.GOODS,M.GOODS.map(g=>g[0]),5,.5,true),null);
const n=[0,0,0];for(let s=1;s<4000;s++)n[K.worthOf(s,'ideun','warm').fam]++;console.log('the house they come from: poor · middling · rich',n.map(x=>Math.round(x/40)+'%').join(' '),'· what a level is worth',B.map(b=>Math.round(b)+'만').join(' '));A.ok(n.every(x=>x>400));
/* dearer is nearer, but nobody is bought */
let w=0;for(const p of [3,40,260,1600,16500,75000]){const v=G.nearer(p);A.ok(v>=w&&v<=18);w=v}A.ok(G.nearer(1600,1,true)<G.nearer(62));
/* the particle belongs to how the name is said */
const j=(n,p)=>n+G.josa(n,p);A.equal(j('세이코 5','이'),'세이코 5가');A.equal(j('포르쉐 911','을'),'포르쉐 911을');A.equal(j('BMW X5','은'),'BMW X5는');A.equal(j('혼다 CR-V','을'),'혼다 CR-V를');A.equal(j('샤넬 플랩백','이'),'샤넬 플랩백이');A.equal(j('태그호이어 까레라','과'),'태그호이어 까레라와');
console.log('gifts tests passed · '+T.length+' texts · '+G.ASK.length+' at the door');
