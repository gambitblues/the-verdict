/* v15.6 somebody: natures, reading people, marriages that hold and do not. Run: node tests/love.test.cjs */
const L=require('../love.js'),Mo=require('../month.js'),M=require('../market.js'),A=require('node:assert/strict'),fs=require('fs');
const ok=(x,w)=>{A.ok(typeof x==='string'&&x.length>1,w);A.doesNotMatch(x.replace(/\{N(\|[이은을과아])?\}/g,''),/[{}]|undefined|—/,w);A.doesNotMatch(x,/그녀|그가 |아내|남편|며느리|사위|신부님/,w)},fx=(o,w)=>A.ok(Object.keys(o).every(k=>Mo.STAT[k]||k==='stress'),w);
for(const [id,w] of Object.entries(L.WHO)){A.equal(w.length,8);for(const f of [w[1],w[2]])A.ok(fs.existsSync(`art/people/${f}.webp`),f);A.ok(L.LIKE[w[5]],id);[w[6],w[7]].forEach(x=>ok(x,id))}for(const k of [1,2])A.equal(new Set(Object.values(L.WHO).map(w=>w[k])).size,7);
for(const n in L.NAT){for(const s of L.SIGN[n]){ok(s[0],n);A.equal(s.length,3);for(const c of s.slice(1)){ok(c[0],n);ok(c[1],n);A.ok(c[2]>0&&c[2]<13);fx(c[3],n)}}A.equal(L.SIGN[n].length,3);A.equal(L.HOUSE[n].length,2);for(const s of L.HOUSE[n]){ok(s[0],n);for(const c of s.slice(1)){ok(c[1],n);fx(c[3],n)}}}for(const s of L.EVE)for(const c of s.slice(1)){ok(c[1]);fx(c[3])}
/* every nature exists; the ones from the young years are who they were */
{const c={};for(let s=0;s<3000;s++){const n=L.natOf(s,'seou');c[n]=(c[n]||0)+1}A.equal(Object.keys(c).length,7);A.ok((c.steady+c.warm)/3000>.33&&(c.steady+c.warm)/3000<.47,'most people are not easy');for(let s=0;s<20;s++)A.equal(L.natOf(s,'ideun'),'steady')}
/* an eye for people: worth having, never certain without a trip */
{const right=(i,n)=>{let r=0,t=0;for(let s=0;s<900;s++)for(const id in L.WHO){const x=L.readOf(s,id,n,i);if(x){t++;r+=x===L.natOf(s,id)}}return t?r/t:0};console.log('reading people right: '+[35,55,75,95].map(i=>`통찰 ${i} ${(right(i,3)*100).toFixed(0)}%`).join(' · '));A.ok(right(75,3)-right(35,3)>.2);A.ok(right(95,3)<.97);A.equal(L.readOf(1,'seou',1,90),null);A.equal(L.readOf(1,'seou',0,10,1),L.natOf(1,'seou'))}
/* presents: the liked one counts most, the fourth hardly */
A.ok(L.giftUp('letter',0,'noeul','warm')>L.giftUp('bag',2600,'noeul','steady'));A.ok(L.giftUp('flower',6,'garam','warm',3)<=2);
/* years of marriage. Attention every other month, or only now and then: who is still there after ten years */
const years=(nat,every,y=10)=>{let end=0;for(let s=0;s<150;s++){let v=78,last=0;for(let m=1;m<=y*12;m++){if(L.hash(s,m)<1/every){last=m;v=Math.min(100,v+7*(v>75?.6:1))}v-=L.fade(nat,m-last,true);if(m===9||m===30)v+=L.HOUSE[nat][m===9?0:1][1+(L.hash(s,'h',m)<.5?0:1)][2];v=Math.max(0,Math.min(100,v));if(v<=18){end++;break}}}return end/150};
{const care=Object.keys(L.NAT).map(n=>[n,years(n,2.5),years(n,6),years(n,60)]);console.log('broken in ten years (자주 · 가끔 · 거의 안 봄): '+care.map(([n,a,b,c])=>`${L.NAT[n][0]} ${[a,b,c].map(x=>Math.round(x*100)+'%').join('·')}`).join(' / '));const g=k=>care.find(x=>x[0]===k);for(const n of L.GOOD){A.ok(g(n)[1]<.05,n);A.ok(g(n)[2]<.25,n)}A.ok(g('cool')[2]>.5);A.ok(g('cool')[1]<.6,'even that one can be kept');for(const c of care)A.ok(c[3]>.85,c[0]+' left alone ends')}
/* the question itself */
A.ok(L.yes(95,24,'tiff','warm')>.9);A.ok(L.yes(70,4,'wedding','proud')<.15);A.ok(L.yes(80,20,'wedding','steady')>L.yes(80,20,'wedding','spend'));for(const r of L.RINGS)A.equal(M.goods(r)[1],'ring');
A.deepEqual([90,50,20].map(v=>L.wedGrade(v)[0]),['good','ok','bad']);
console.log('love tests passed · 7 people · 7 natures · 21 signs');
