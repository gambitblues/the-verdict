/* v15.13 the people one lives among: rules and words. Run: node tests/kin.test.cjs */
const A=require('node:assert/strict'),fs=require('fs'),K=require('../kin.js'),C=require('../circle.js'),L=require('../love.js'),M=require('../month.js'),F=require('../destiny.js');
/* spending holds people; charm is built, not bought */
A.ok(K.warmth(80)>K.warmth(45)&&K.warmth(45)>K.warmth(10));A.ok(K.hold(80)>0&&K.hold(10)<0);const base={body:45,fame:15,heart:45,wear:5,house:0,live:1,stress:40,age:28},c=K.charm(base);A.ok(c>20&&c<45);for(const [k,v] of [['body',80],['fame',70],['wear',20],['house',3],['live',3],['stress',0]])A.ok(K.charm({...base,[k]:v})>c,k);A.ok(K.charm({...base,wear:999})-c<22,'clothes alone do not make somebody');
/* somebody's people and purse: the same every time, rich is rare, and what is said may not be so */
const W=[];for(let s=1;s<3000;s++){const w=K.worthOf(s,'a','steady');A.deepEqual(w,K.worthOf(s,'a','steady'));W.push(w)}const rich=W.filter(w=>w.fam===0).length/W.length;A.ok(rich>.1&&rich<.25);A.ok(W.some(w=>w.own===0)&&W.some(w=>w.all<1500));
const spend=K.worthOf(5,'a','spend');A.ok(K.says(spend,'spend',false)>spend.save-spend.debt);A.equal(K.says(spend,'spend',true),spend.save-spend.debt);A.ok(!K.known(0,0).fam&&K.known(1,0).fam&&!K.known(3,0).save&&K.known(0,1).true);
A.ok(K.split(2)<K.split(10)&&K.split(10,'mine')>K.split(10)&&K.split(10,'theirs')<K.split(10));
/* two at once: a good eye hides it better, nobody hides it for long */
const p=i=>K.caught({insight:i,nat:'warm',months:3,stress:30});A.ok(p(20)>p(60)&&p(60)>p(95)&&p(95)>=.03);const year=1-Math.pow(1-p(60),12);A.ok(year>.8,'a year of it nearly always comes out');A.ok(K.caught({insight:60,nat:'doubt',months:3,stress:30})>p(60));
A.ok(K.adviceP(30)<.4&&K.adviceP(90)>.6&&K.adviceP(100)<.7);A.ok(K.years(90)>24&&K.years(30)<0&&K.years(52)===0);
/* scenes */
const say=[],PJ=Object.keys(C.PEOPLE);A.equal(new Set(K.SC.map(s=>s.id)).size,K.SC.length);for(const s of K.SC){A.equal(s.o.length,3,s.id);A.ok(K.G[s.g]&&s.m[0]<s.m[1]);if(s.who.startsWith('mate:'))A.ok(PJ.includes(s.who.slice(5)));say.push(s.x);for(const o of s.o)for(const [fx,t,m] of [[o[2],o[3],o[4]||{}],...(o[4]?.no?[o[4].no]:[])]){say.push(t);for(const k in fx)A.ok(k==='stress'||M.STAT[k],s.id+k);if(m?.seed)A.ok(F.SEED[m.seed],m.seed);A.ok(!/undefined/.test(t))}A.ok(s.o.some(o=>o[1]<=50),s.id+' can be answered without money');const sum=o=>Object.values(o[2]).length+Object.keys(o[4]||{}).length;A.ok(s.o.every(o=>sum(o)>0))}
const src=fs.readFileSync(__dirname+'/../kin.js','utf8');for(const t of src.match(/'[^'\n]{18,}'/g)){A.ok(!/아내|남편|신랑|며느리|사위|장모|시어머니|여자친구|남자친구|처가|시댁/.test(t),t);A.ok(!/에 대한|를 통해|로 인해|할 필요가|—/.test(t),t)}A.equal(new Set(say).size,say.length);
/* a career: nobody sees one twice, the last third is not empty */
const n=[0,0,0];for(let s=0;s<200;s++){const d=[];let at=5;for(let r=1;r<478;r++)if(r>=at){const x=K.nextScene(s,r,d,z=>z.who==='nomom'?r>270:['mom','gran'].includes(z.who)?r<=270:true);if(x){A.ok(!d.includes(x.id));d.push(x.id);n[Math.floor(r/160)]++;at=r+K.gapOf(r)}}}A.ok(n[2]/200>7,n+'');
/* new faces are nobody else's */
const faces=new Set(Object.values(L.WHO).flatMap(w=>[w[1],w[2]]));for(const id of ['munjeong','sangwoo','chaewon','eunbyeol'])A.ok(C.PEOPLE[id]&&!faces.has(C.PEOPLE[id][2]),id);
console.log(`kin tests passed · ${K.SC.length} scenes (${n.map(x=>(x/200).toFixed(1)).join(' · ')}) · two at once comes out within a year ${Math.round(year*100)}%`);
