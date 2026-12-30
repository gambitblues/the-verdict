/* THE VERDICT v16.5 — how prices move (planner: "유가가 떨어지면 조선이 떨어지고 하는 커플링", "시총이랑 회사에 따라 등락율", "27이후에도 생성잘되어서").
 * One life has one economy. Oil, rates, the dollar, chips and China move first; every trade leans on them in its own way (stocks.js LEAN);
 * a firm follows its trade and has its own weather, wilder the smaller it is. Nothing is saved: the seed of a life gives it all again.
 *  before 2026 things went about as remembered, a little early or late, strong or weak; which firm wins differs in every life
 *  after 2026 nobody knows: eras (what money runs to), wars and gluts, chip cycles, trades that boom and give it back
 *  a young firm is not on the market. It raises money now and then, and ends listed, sold or closed (planner: "상장안된기업 … 유니콘")
 *  coins rise and fall together, the first one ahead; in a rise one or two themes run harder, in a fall the weak ones vanish */
(root=>{
'use strict';
const NODE=typeof module!=='undefined'&&module.exports,SK=NODE?require('./stocks.js'):root.VerdictStocks,FI=NODE?require('./firms.js'):root.VerdictFirms;
const Y0=2005,Y1=2070,NQ=(Y1-Y0)*4,NOW=84,KNOWN=2026,KIDS=SK.KIDS,US=Object.keys(SK.US_MAKE);
const cap=(v,a,b)=>Math.max(a,Math.min(b,v)),qOf=y=>(y-Y0)*4;
const table=o=>{if(typeof o==='string')o=Object.fromEntries(o.split(' ').map(x=>x.split(':').map(Number)));const k=Object.keys(o).map(Number).sort((a,b)=>a-b);return {k,v:k.map(x=>o[x])}};
const lerp=(H,y)=>{const K=H.k,V=H.v;if(y<=K[0])return V[0];for(let i=1;i<K.length;i++)if(y<=K[i]){const a=V[i-1],b=V[i],t=(y-K[i-1])/(K[i]-K[i-1]);return a>0&&b>0?Math.exp(Math.log(a)*(1-t)+Math.log(b)*t):a+(b-a)*t}return V.at(-1)};
/* numbers out of a hat, the same for the same place: quicker than hashing a string every quarter */
const rnd=(h,i)=>{let t=h+Math.imul(i+1,0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
const gau=(h,i)=>{const u=Math.max(1e-6,rnd(h,i*2)),v=rnd(h,i*2+1);return cap(Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v),-2.6,2.6)};
const W=Object.fromEntries(Object.entries(SK.WENT).map(([k,s])=>[k,table(s)])),OWN=Object.fromEntries(Object.entries(SK.OWN).map(([k,s])=>[k,table(s)]));
const BULL=[[2016.6,2017.95],[2020.6,2021.85],[2023.9,2025.7]];
/* [how it follows its trade, how wild] */
const KIND={calm:[.75,.65],cyc:[1.12,1],grow:[1.05,1.12],wild:[1.25,1.5]};
/* seats: [how many, size, years between births] */
const SEAT=[[2,'big',24],[2,'mid',13],[2,'small',8],[8,'start',4.6]],SEAT_US=[[2,'big',26],[1,'mid',13],[1,'small',8]];
const BIG=['blue','wheel','wheel2','steel','oilr','phone1','shop1','apple','netd','window','coin','ether','book','ecar','chip','memo','boat','cellx','apt1','kbk','insu','wing','pharm1','pharm2','kepo'];
/* the giants of America; the others there are a tenth of them */
const US_BIG=['apple','netd','book','ecar','shop1','chip','msw','dbase','wafer','litho','searchg','omaha','wmart','bulk','cardv','slim','cola','pill','palan'];
/* in hundred millions of today's won: above this a firm grows slower and slower (the whole trade is only so big) */
const ROOF={chip:[6e6,5e7],soft:[1.2e6,4.5e7],net:[1.5e6,4e7],tale:[4e5,6e6],air:[3e5,1.2e6],arms:[1e6,3e6],shop:[4e5,1.2e7],food:[4e5,4e6],style:[4e5,3e6],body:[1.2e6,9e6],fin:[1e6,1e7],move:[1.5e6,1.4e7],chem:[7e5,6e6],power:[8e5,3e6],build:[4e5,1e6],ship:[8e5,1e6],earth:[8e5,1e6],batt:[1.2e6,2e6]};
const US_OLD=['apple','netd','book','ecar','shop1','bank08','chip','slim','desk','hydro'];
const TO={oilr:'chem',algae:'chem',window:'net',boat:'ship',ship:'ship',china:'fin',talk:'net',cannon:'arms',hydro:'move',berry:'net',send:'fin',rocket:'shop',rider:'net',shoes:'style',half:'shop',mini:'net',desk:'build',meta:'soft',wheel:'move',wheel2:'move',phone1:'net',cos:'style',card1:'fin',uk:'shop',outd:'style',netd:'tale',book:'net',ecar:'move',shop1:'shop',bank08:'fin',fund:'fin',pay2:'fin',kbeauty:'style',gumtree:'style',mapcat:'net',wifi:'net',bike:'move',mudpack:'style',capsule:'style',qr:'net',mush:'style',night:'net',frog:'style',laund:'net',parking:'net',candle:'style',clothes:'style',insul:'build',ink:'style',quietc:'style',kick:'move',camp:'air',lens:'style',air2:'air',silk:'body',heat1:'build',drain:'build',helmet:'build',data:'soft',moss:'build',class1:'net',glove:'chip',ocean:'earth',traffic:'move',paper:'chip',tidal:'power',moon2:'build',court:'fin',friend:'net',letter:'tale',elev:'build',memoir:'tale',quiet:'build',shoe:'style',sign:'chip',powder:'batt',batt:'batt',trans:'power',nuke:'power',solar:'power',wind1:'power',hydrog:'power',drill:'power',lamp:'power',storm:'power',snow:'power',tile:'power',tour:'air',pause:'air',star:'arms',drone:'arms',draft:'soft',cctv1:'soft',trans2:'soft',proof:'chip',tutor:'soft',lunch1:'food',kelp:'earth',sea:'earth',goldbar:'gold',dollar:'cash',coin:'coin'};
function make(PAST,NEXT,hash,rate){
 const HAND=Object.fromEntries([...PAST,...NEXT].map(f=>[f[0],f])),OLD=new Set(PAST.map(f=>f[0])),CUR=Object.fromEntries(PAST.map(f=>[f[0],table(f[4])]));
 const YG=Object.fromEntries([...SK.YOUNG.map(f=>[f[0],[f[6],f[7]]]),...Object.entries(SK.YOUNG_OF)]),USA=new Set([...US_OLD,...SK.NAMED.filter(f=>f[6]==='us').map(f=>f[0]),...SK.YOUNG.filter(f=>f[8]==='us').map(f=>f[0])]),IN=Object.fromEntries([...SK.NAMED,...SK.YOUNG].map(f=>[f[0],f[4]]));
 const nat=id=>id[0]==='~'?id.split('~')[1].endsWith('@')?'us':'kr':USA.has(id)?'us':'kr';
 const ind=id=>id[0]==='~'?id.split('~')[1].replace('@','').replace(/^c-.*/,'coin'):SK.COIN_OF[id]?'coin':TO[id]||IN[id]||FI.KIND[id]||HAND[id]?.[6]||HAND[id]?.[4]?.trim?.()||FI.NKIND[id]||'tale';
 const theme=id=>id[0]==='~'?id.split('~')[1].slice(2):SK.COIN_OF[id];
 const isCoin=id=>id[0]==='~'?id[1]==='c'&&id[2]==='-':!!SK.COIN_OF[id];
 /* ---- what money runs to. No order and no names: every one to three years something else is hot, drawn anew in every life */
 const CLS=['stock','home','coin','dollar','gold'],HOT={stock:[.12,.15],home:[.06,.08],coin:[.5,.75],dollar:[.08,.1],gold:[.1,.13]},COLD={stock:[-.12,-.2],home:[-.05,-.08],coin:[-.5,-.6],dollar:[-.05,-.06],gold:[-.07,-.08]},WT={stock:.3,home:.21,coin:.2,dollar:.14,gold:.15};
 const draw=(w,x)=>{let t=Object.values(w).reduce((a,b)=>a+b,0)*x;for(const k in w){t-=w[k];if(t<0)return k}return Object.keys(w)[0]};
 const eras=seed=>{const L=life(seed);if(L.era)return L.era;const A=[];let y=2026.1+hash(seed,'e0')*.8,last=null;for(let i=0;y<Y1;i++){const h=x=>hash(seed,'era',i,x),shock=i>0&&h('s')<.2,w={...WT};if(last){w[last]*=.35}if(shock){w.stock=0;w.coin=.05;w.home*=.5}const hot=draw(w,h('h')),c={...WT};delete c[hot];if(last&&last!==hot)c[last]*=4.5;const cold=shock?'stock':draw(c,h('c')),v={};for(const k of CLS){const m=(T,x)=>T[k][0]+T[k][1]*x;v[k]=k===hot?m(HOT,h('m'+k)):k===cold||shock&&k==='coin'?m(COLD,shock?.4+h('m'+k)*.6:h('m'+k)):(h('n'+k)-.5)*HOT[k][0]*.7+({stock:-.005,coin:-.16,gold:-.02}[k]||0)}
   const n=shock?.5+h('l')*.8:.7+h('l')*1.7;A.push({y,to:y+n,hot,cold,shock,v,i});y+=n;last=hot}return L.era=A};
 const era=(y,seed)=>eras(seed).find(e=>y>=e.y&&y<e.to)||null;
 const pull=(w,y,seed)=>{const L=life(seed),A=(L.pull??={})[w]??=(()=>{const a=[0];for(let q=0;q<(Y1-KNOWN)*4;q++)a.push(a[q]+(era(KNOWN+q/4+.125,seed)?.v[w]||0)/4);return a})();const x=cap((y-KNOWN)*4,0,A.length-1.001),i=Math.floor(x);return A[i]+(A[i+1]-A[i])*(x-i)};
 /* two lives are kept, no more. The one called null is the world as remembered, with nothing early, late, strong or weak */
 const LIVES=new Map();
 /* a life that was already past 2026 when the market grew wilder (v16.12) keeps the prices it bought at */
 let calm=()=>false;const setCalm=f=>{calm=f;LIVES.clear()};
 function life(seed){let L=LIVES.get(seed);if(L)return L;const own=[...LIVES.keys()].filter(k=>k!==null);if(seed!==null&&own.length>1)LIVES.delete(own[0]);L={p:{},h:seed===null?0:Math.floor(hash(seed,'econ')*2**31)};LIVES.set(seed,L);return L}
 /* ---- the movers, quarter by quarter, as logarithms */
 function macro(seed){const L=life(seed);if(L.mac)return L.mac;const n=seed===null,h=n?0:L.h,r=i=>rnd(h,900+i),sh=n?0:(r(0)-.5)*.9,csh=n?0:(r(1)-.5)*.6,pw=k=>n?1:.86+r(10+k)*.3,M={sh,csh},K=['kr','us','oil','semi','china','fx','coin','gold'];
  const src={...W,coin:table(CUR.coin?{...Object.fromEntries(CUR.coin.k.map((k,i)=>[k,CUR.coin.v[i]]))}:'2012:1'),gold:CUR.goldbar||table('2011:1')};
  K.forEach((k,j)=>{const A=M[k]=[],T=src[k],s=k==='fx'||k==='gold'?0:k==='coin'?csh:sh,flop=k==='coin'&&!n&&r(3)<.27,p=k==='fx'||k==='gold'?1:k==='coin'&&!n?flop?.32:.55+r(4)*.45:pw(j),z=/* gold is counted from 2011, whatever year it is bought, so that what was bought before v16.13 keeps its worth */k==='gold'?0:Math.log(lerp(T,cap(Y0+s,Y0,KNOWN)));let e=0;for(let q=0;q<=NOW;q++){const y=Y0+q/4;if(!n&&s!==0)e=e*.8+gau(h+j*77,q)*(k==='coin'?.05:.018);A.push((Math.log(lerp(T,cap(y+s,T.k[0],KNOWN)))-z)*p+e-(flop?.14*Math.max(0,y-2013):0))}});
  if(n){for(const k of K)while(M[k].length<=NQ)M[k].push(M[k].at(-1));M.rate=[];for(let q=0;q<=NQ;q++)M.rate.push(rate(Math.min(KNOWN,Y0+q/4),0));return L.mac=M}
  const P=3.4+r(30)*1.3,ph=r(31)*6.28,P2=6+r(32)*4,ph2=r(33)*6.28,/* the years to come: pieces of the real 1989–2025, three to six years at a time, the two countries together, never the same piece twice running (stocks.js REAL). Inside a year the quarters wander and still end where the year ended */
  CR=(()=>{if(calm())return null;const K=SK.REAL.kr.slice(1).map((v,i)=>Math.log(v/SK.REAL.kr[i])),A=SK.REAL.us.map(v=>Math.log(1+v/100)),n=K.length,kr=[],us=[],used=[];let cum=0,top=0;/* after a fall as deep as any that was, the climb comes next */for(let i=0;kr.length<(NQ-NOW)/4+1;i++){const len=3+Math.floor(rnd(h+21,i)*4);let at=0;for(let t=0;t<14;t++){at=Math.floor(rnd(h+22,i*17+t)*(n-len+1));if(!used.some(u=>Math.abs(u-at)<4)&&!(cum<top-.5&&K[at]+K[at+1]<.15))break}used.push(at);if(used.length>4)used.shift();for(let k=0;k<len;k++){kr.push(K[at+k]);us.push(A[at+k]);cum+=K[at+k]-.02;top=Math.max(top,cum)}}
   const mk=kr.reduce((a,b)=>a+b,0)/kr.length,mu=us.reduce((a,b)=>a+b,0)/us.length,bridge=(o,y)=>{const e=[0,1,2,3].map(k=>gau(h+o,y*4+k)*.075),m=(e[0]+e[1]+e[2]+e[3])/4;return e.map(x=>x-m)};
   return {kr:kr.flatMap((v,y)=>bridge(23,y).map(e=>(v-mk*.85)/4+e)),us:us.flatMap((v,y)=>bridge(24,y).map((e,k)=>(v-mu*.8)/4+e*.5+bridge(23,y)[k]*.4))}})(),cyc=y=>.34*Math.sin(6.2832*(y-KNOWN)/P+ph),cy2=y=>.16*Math.sin(6.2832*(y-KNOWN)/P2+ph2);M.ev=[];
  for(let q=NOW;q<NQ;q++){const y=Y0+q/4,v=era(y+.125,seed)?.v||{stock:.05,coin:0,dollar:0,gold:0},g=j=>gau(h+j*131,q),u=rnd(h+5,q),dk=CR?(.012+v.stock*.36)/4+CR.kr[q-NOW]:(.062+v.stock)/4+g(1)*.032;M.kr.push(M.kr[q]+dk);M.us.push(M.us[q]+(CR?(.03+v.stock*.3)/4+CR.us[q-NOW]:(.07+v.stock*.75)/4+g(2)*.03));
   let j=0;if(u<.028){j=.3+rnd(h+6,q)*.25;M.ev.push([y,'oil',1])}else if(u<.054){j=-.3-rnd(h+6,q)*.25;M.ev.push([y,'oil',-1])}
   M.oil.push(M.oil[q]+(.35+.012*(y-KNOWN)-M.oil[q])*.09+j+.35*dk+g(3)*.07);
   M.semi.push(M.semi[q]+.012+cyc(y+.25)-cyc(y)+.45*dk+g(4)*.05);
   M.china.push(M.china[q]+(.5+.01*(y-KNOWN)-M.china[q])*.05+cy2(y+.25)-cy2(y)+.35*dk+g(5)*.035);
   M.fx.push(M.fx[q]+v.dollar/4-.3*(dk-.014)-(M.fx[q]-.26)*.035+g(6)*.012);
   M.gold.push(M.gold[q]+v.gold/4+.005-Math.max(0,M.gold[q]-2.5)*.03+g(7)*.02);
   M.coin.push(M.coin[q]+v.coin/4+.035+g(8)*.1)}
  M.rate=[];for(let q=0;q<=NQ;q++)M.rate.push(rate(Y0+q/4,seed));return L.mac=M}
 const at=(A,y)=>{const x=cap(qOf(y),0,NQ-.001),i=Math.floor(x);return A[i]+(A[i+1]-A[i])*(x-i)};
 const mac=(k,y,seed)=>k==='rate'?at(macro(seed).rate,y):Math.exp(at(macro(seed)[k],y));
 /* trades that have their season: two at a time, up for a year or so, and more than half of it given back */
 function booms(seed){const L=life(seed);if(L.boom)return L.boom;const A=[];if(seed!==null)for(const t of [0,1]){let y=Y0+rnd(L.h+t,1)*2;for(let i=0;y<Y1;i++){const r=x=>rnd(L.h+t*17+40,i*7+x),up=.7+r(0)*.9,old=y<KNOWN;A.push({k:KIDS[Math.floor(r(1)*KIDS.length)],y,up,a:(.3+r(2)*.55)*(old?.45:1),back:.45+r(3)*.4});y+=up+r(4)*1.1}}return L.boom=A}
 function own(k,seed){const L=life(seed),O=L.own??={};if(O[k])return O[k];const n=seed===null,j=KIDS.indexOf(k),r=i=>rnd(L.h+500+j,i),sh=n?0:macro(seed).sh+(r(0)-.5)*.6,p=n?1:r(1)<.25?r(1)*.9-.1:.2+r(1)*.95,A=O[k]=[],B=booms(seed).filter(b=>b.k===k),z=Math.log(lerp(OWN[k],cap(Y0+sh,Y0,KNOWN)));let e=0,last=0;
  for(let q=0;q<=NQ;q++){const y=Y0+q/4;if(!n)e=e*.93+gau(L.h+700+j,q)*.025;const base=q<=NOW?last=(Math.log(lerp(OWN[k],cap(y+sh,Y0,KNOWN)))-z)*p:last*Math.exp(-(y-KNOWN)/14),b=B.reduce((s,b)=>s+(y<=b.y?0:y<b.y+b.up?b.a*(y-b.y)/b.up:b.a*(1-b.back*Math.min(1,(y-b.y-b.up)/1.3))*Math.exp(-Math.max(0,y-b.y-b.up-1.3)/7)),0);A.push(base+b+e)}return A}
 /* a trade as a whole, 1 in 2005; in America it is worth more won when the dollar is dear */
 function track(k,seed,us){const L=life(seed),T=L.tr??={},key=k+(us?'@':'');if(T[key])return T[key];const M=macro(seed),O=own(k,seed),[b,oil,rt,fx,semi,china]=SK.LEAN[k],m=us?.7:1,A=T[key]=[];for(let q=0;q<=NQ;q++)A.push(b*(us?M.us:M.kr)[q]+oil*m*M.oil[q]+rt*m*(M.rate[q]-M.rate[0])+(us?1:fx)*(M.fx[q]-M.fx[0])+semi*m*M.semi[q]+china*(us?.35:1)*M.china[q]+(us?.85:1)*O[q]);return A}
 const trade=(k,y,seed,us)=>SK.LEAN[k]?Math.exp(at(track(k,seed,us),y)):1;
 /* ---- coins */
 const rises=seed=>{const L=life(seed);if(L.rise)return L.rise;const sh=macro(seed).csh,A=[...BULL.map(b=>[b[0]-sh,b[1]-sh]),...(seed===null?[]:eras(seed).filter(e=>e.v.coin>.25).map(e=>[e.y,e.to]))];return L.rise=A.map(([a,b],i)=>{const T=Object.keys(SK.COIN_FROM).filter(t=>b>SK.COIN_FROM[t]),r=x=>rnd(L.h+300,i*5+x);if(seed===null)return {a,b,hot:[]};const x=T.splice(Math.floor(r(0)*T.length),1)[0],z=T.length&&r(1)<.6?T[Math.floor(r(2)*T.length)]:null;return {a,b,hot:[x,z].filter(Boolean)}})};
 function coinTrack(t,seed){const L=life(seed),T=L.ct??={};if(T[t])return T[t];const C=macro(seed).coin;if(t==='gold')return T[t]=C;const R=rises(seed).filter(r=>r.hot.includes(t)),A=T[t]=[];for(let q=0;q<=NQ;q++){const y=Y0+q/4,x=cap(q-1.3,0,NQ-1),i=Math.floor(x),c=C[i]+(C[Math.min(NQ,i+1)]-C[i])*(x-i);A.push(1.15*c-.07*Math.max(0,y-2018)+R.reduce((s,r)=>s+(y<=r.a?0:y<r.b?.65*(y-r.a)/(r.b-r.a):.65*Math.max(-.1,1-(y-r.b)/1.1)),0))}return A}
 /* ---- who is born */
 function born(seed){const L=life(seed);if(L.gen)return L.gen;const G=[],UPS=[...SK.UP_HEAD,...FI.HEAD],used=new Set([...PAST,...NEXT].map(f=>f[1])),call=(H,i,tl,gap='')=>{let n;const N=H.length,U=SK.UP_TAIL;for(let a=0;a<N*U.length;a++){n=H[(i+a)%N]+gap+(a<N?tl:U[Math.floor(a/N+i)%U.length]);if(!used.has(n))break}used.add(n);return n};
  const seat=(k,us)=>{const tails=us?SK.US_MAKE[k].map(x=>x[0]):Object.keys(SK.MAKE[k]),H=us?SK.US_HEAD:FI.HEAD,o=Math.floor(hash(seed,'nm',k,us?1:0)*H.length),j0=us?Math.floor(US.indexOf(k)*3.7):0;let no=0;(us?SEAT_US:SEAT).forEach(([n,z,gap],si)=>{for(let j=0;j<n;j++){let y=z==='start'?Y0-1+hash(seed,'b0',k,si,j)*gap:Y0-2-hash(seed,'b0',k,us?1:0,si,j)*(z==='big'?30:z==='mid'?18:7);for(let q=0;y<Y1-8&&q<40;q++){if(q===0||y>=Y0){const id=`~${k}${us?'@':''}~${si}${j}~${q}`,h=x=>hash(seed,id,x),tl=tails[no%tails.length],late=!us&&z!=='start'&&y>=2027&&h('lt')<.6,yg=z==='start';
     const what=yg?'':us?SK.US_MAKE[k][no%tails.length][1].replace('글을 쓰는 인공지능을 만들어요',y<2019?'외국어를 옮겨 주는 프로그램을 만들어요':'글을 쓰는 인공지능을 만들어요'):late?SK.LATER[k][Math.floor(h('lw')*4)]:SK.MAKE[k][tl][(Math.floor(no/6)+Math.floor(hash(seed,'w0',k)*3))%3],line=us?SK.US_LINE[z]:FI.LINE[z];
     G.push({id,k,z,us,y:Math.floor(y*4)/4,n:z==='start'?call(UPS,Math.floor(h('n1')*UPS.length),SK.UP_TAIL[Math.floor(h('n2')*SK.UP_TAIL.length)]):call(H,o+j0+no*7,tl,us?' ':''),what:yg?'':what+'. '+line[Math.floor(h('l')*line.length)],c0:Math.round({big:3e4,mid:2500,small:260,start:260}[z]*(us?z==='big'?9:4:1)*Math.pow(1.025,Math.max(Y0,y)-2016)*Math.exp(h('c')*{big:2.2,mid:1.8,small:1.6,start:2.2}[z]))});no++}y=Math.max(y,y<Y0?Y0+hash(seed,'bf',k,us?1:0,si,j)*gap*.8:0)+gap*(.7+hash(seed,'bg',k,us?1:0,si,j,q)*.6)}}})};
  for(const k of KIDS)seat(k,false);for(const k of US)seat(k,true);
  /* what the young ones do, handed out in the order they are born, so that no two of a trade say the same at one time */
  for(const k of KIDS){const now=SK.IDEA[k],next=[...SK.LATER[k],...SK.IDEA2[k]],o=Math.floor(hash(seed,'id',k)*7);let a=0,b=0;G.filter(g=>g.k===k&&g.z==='start').sort((x,y)=>x.y-y.y).forEach(g=>{const f=g.y>=2027&&hash(seed,'i2',g.id)<.62;g.what=(f?next[(b+++o)%next.length]:now[(a+++o)%now.length])+'. '+SK.UP_LINE[Math.floor(hash(seed,'ul',g.id)*SK.UP_LINE.length)]})}
  for(const t in SK.COIN_FROM){const n=t==='meme'?3:2,H=FI.HEAD,o=Math.floor(hash(seed,'cn',t)*H.length);let no=0;for(let j=0;j<n;j++){let y=SK.COIN_FROM[t]+hash(seed,'c0',t,j)*2.4;for(let q=0;y<Y1-8&&q<30;q++){const id=`~c-${t}~${j}~${q}`;G.push({id,k:'coin',z:'coin',t,y:Math.floor(y*4)/4,n:call(H,o+no*11,SK.COIN_NAME[t][no%4]),what:SK.COIN_SAY[t][(no+Math.floor(hash(seed,'cs',t)*4))%4],c0:Math.round(200*Math.exp(hash(seed,id,'c')*3.4))});no++;y+=2.6+hash(seed,'cg',t,j,q)*3.4}}}
  L.by=Object.fromEntries(G.map(g=>[g.id,g]));return L.gen=G}
 const gen=(id,seed)=>id[0]==='~'?(born(seed),life(seed).by[id]):null;
 const firm=(id,seed)=>{if(id?.[0]!=='~')return HAND[id];const g=gen(id,seed);return g?[g.id,g.n,g.y,g.what,null,0,g.k]:undefined};
 /* ---- one firm. A young one: most rise a little and stop; it dies, it is sold, or it is the one */
 const fate=(seed,id)=>{const r=hash(seed,'fate',id);return r<.34?1:r<.67?.34:-.3};
 const quality=(seed,id)=>{if(YG[id]&&OLD.has(id)){const f=fate(seed,id);return f===1?'star':f>0?'ok':'dud'}const r=hash(seed,'q',id);return r<.056?'star':r<.32?'ok':'dud'};
 const isYoung=(id,seed)=>id[0]==='~'?gen(id,seed)?.z==='start':OLD.has(id)?!!YG[id]:true;
 const youngLog=(seed,id,t)=>{const q=quality(seed,id),h=hash(seed,'k',id);if(q==='star')return Math.log(9*Math.exp(h*2.3))*Math.min(1,t/8)**1.12;if(q==='ok')return Math.log(1.1+h*1.5)*Math.min(1,t/6);return t<1.8?Math.log(1.2+h*.9)*t/1.8:Math.log(1.2+h*.9)-(t-1.8)*(.5+h)};
 /* when and how it ends being young: [year, ipo | sold | closed] */
 function ending(id,seed){const g=gen(id,seed),y0=g?g.y:Math.max(Y0,HAND[id][2]),q=quality(seed,id),h=x=>hash(seed,'end',id,x);if(YG[id]&&OLD.has(id)){const [y,how]=YG[id];if(q==='star')return [y+(h(0)-.5)*1.2,how];if(q==='ok')return [Math.max(y0+3,y+(h(0)-.2)*3),h(1)<.45?'ipo':h(1)<.85?'sold':'closed'];return [y0+2+h(0)*5,h(1)<.8?'closed':'sold']}
  return q==='star'?[y0+5+h(0)*3.5,h(1)<.72?'ipo':'sold']:q==='ok'?[y0+5+h(0)*4,h(1)<.4?'ipo':h(1)<.82?'sold':'closed']:[y0+1.8+h(0)*3.2,h(1)<.82?'closed':'sold']}
 const kindOf=(id,k,seed)=>{const h=hash(seed,'kd',id),w=SK.LEAN[k]?.[7]||1;return w<.8?h<.7?'calm':'cyc':w>1.12?h<.45?'grow':h<.75?'wild':'cyc':h<.3?'calm':h<.7?'cyc':h<.9?'grow':'wild'};
 /* a year's own swing by how big it is today: a giant about a sixth, a tiny one about a half */
 const swing=c=>cap(.15+.085*(6-Math.log10(Math.max(30,c))),.13,.52);
 const c0Of=(id,seed)=>{const g=gen(id,seed);return g?g.c0:OLD.has(id)?AT[id]:220*Math.pow(1.025,Math.max(Y0,HAND[id][2])-2016)*Math.exp(hash('c',id)*2.2)};
 function path(id,seed){const L=life(seed);if(L.p[id])return L.p[id];const g=gen(id,seed),f=g?null:HAND[id];if(!g&&!f)return null;const y0=Math.max(Y0,g?g.y:f[2]),q0=Math.ceil(qOf(y0)-.001),k=ind(id),coin=isCoin(id),yg=!coin&&isYoung(id,seed),end=yg?ending(id,seed):null;
  const P=L.p[id]={st:Y0+q0/4,q0,A:[0],h:Math.floor(hash(seed,'pt',id)*2**31),k,coin,us:nat(id)==='us',end:end&&[Math.max(Y0+q0/4+.75,Math.round(end[0]*4)/4),end[1]],c0:c0Of(id,seed),dead:null,mx:0,kd:KIND[coin?'cyc':kindOf(id,k,seed)],e:OLD.has(id)&&!g?fate(seed,id):null,fs:(hash(seed,'fs',id)-.5)*.7,fp:.54+hash(seed,'fp',id)*.33};return P}
 const DEAD=-99;
 function grow(P,id,seed,q){const A=P.A;if(P.k==='cash'||P.k==='gold'){const M=macro(seed)[P.k==='cash'?'fx':'gold'],z=P.k==='gold'?0:M[P.q0];if(P.k==='gold')A[0]=M[P.q0];while(A.length+P.q0<=q+1&&A.length+P.q0<=NQ)A.push(M[P.q0+A.length]-z);return}
  const Tr=P.coin?coinTrack(theme(id),seed):track(P.k,seed,P.us),Ne=P.e===null?null:P.coin?coinTrack(theme(id),null):track(P.k,null,P.us),[be,wd]=P.kd,sv=SK.LEAN[P.k]?.[7]||1,C=P.e===null?null:CUR[id],w=SK.LEAN[P.k]?.[6]||1;
  while(A.length+P.q0<=q+1&&A.length+P.q0<=NQ){const i=A.length-1,Q=P.q0+i,y=Y0+Q/4,x=A[i];if(P.dead!==null){A.push(DEAD);continue}const dT=Tr[Q+1]-Tr[Q],z=gau(P.h,i),t=(i+1)/4,priv=P.end&&y+.25<=P.end[0]+.01,cpt=P.c0*Math.exp(x)/Math.pow(1.025,y-KNOWN);let r,hz=0;
   if(P.coin){const th=theme(id);if(th==='gold')r=dT;else{const fall=macro(seed).coin[Q+1]-macro(seed).coin[Q]<-.08;hz=fall?(P.e===null?.04:P.e===1?0:.03)*({meme:1.5,art:1.6,game:1.4}[th]||1):.004;r=dT*(.85+rnd(P.h,9001)*.35)+z*.16+(P.e===null?(t<=.5?.35:t<=1.5?-.17:-.012):0);if(C&&Q<NOW)r=known(P,C,Ne,Q,y,1,dT)+z*.05}}
   else if(C&&Q<NOW){r=known(P,C,Ne,Q,y,be,dT)+z*swing(cpt)*.5*.28;if(P.e<0)hz=.008}
   else if(P.end&&t<=12&&(priv||P.end[1]!=='ipo')){r=youngLog(seed,id,t)-youngLog(seed,id,t-.25)+dT*.35+z*.035}
   else{const s=swing(cpt)*wd*sv;r=be*dT+z*s*.5-s*s*.13-(cpt<3e3?.006:0);if(P.us)r-=.002;hz=(cpt>3e4?.0004:cpt>3e3?.0018:.0045)*(x<P.mx-1.1?6:1);if(P.mx-x>1.4)r+=.012;const top=ROOF[P.k]?.[P.us?1:0];if(top&&cpt>top)r-=.05*Math.log(cpt/top)}
   let nx=x+r;if(P.end&&P.end[1]==='ipo'&&Math.abs(y+.25-P.end[0])<.13)nx+=.12+z*.1;
   if(hz&&rnd(P.h+3,i)<hz||nx<-4.6||nx===-Infinity||Number.isNaN(nx)){P.dead=Y0+(Q+1)/4;nx=DEAD}
   if(P.end&&P.end[1]==='closed'&&y+.25>=P.end[0]&&P.dead===null){P.dead=Y0+(Q+1)/4;nx=DEAD}
   A.push(nx);P.mx=Math.max(P.mx,nx)}}
 /* a name we know: how it went beyond its trade, all of it, a third of it, or the other way */
 function known(P,C,Ne,Q,y,be,dT){const w=x=>lerp(C,cap(x+(x>C.k[0]+.5?P.fs:0),C.k[0],KNOWN)),a=w(y),b=w(y+.25);if(b<=.012){if(P.e===1)return -Infinity;if(P.e>0&&rnd(P.h,77)<.7)return -Infinity;return dT-.05}
  const res=Math.log(Math.max(b,.02)/Math.max(a,.02))-be*(Ne[Q+1]-Ne[Q]);return (P.e<0?.55:1)*be*dT-(P.e<0?.012:0)+(P.e===1?P.fp:P.e)*cap(res,-1.6,1.2)}
 const raw=(P,id,y,seed)=>{const x=(y-P.st)*4;if(x<=0)return 1;const i=Math.min(NQ-P.q0-1,Math.floor(x));if(P.A.length<=i+1)grow(P,id,seed,P.q0+i);const t=x-i,a=P.A[i],b=P.A[i+1];if(a<=DEAD)return 0;if(b<=DEAD)return Math.exp(a)*(1-t)*(1-t*.6);
  const m=Math.floor(t*3+.0001),s=P.k==='cash'||P.k==='gold'?.006:P.coin?.07:swing(P.c0*Math.exp(a))*.1;return Math.max(.0101,Math.exp(a*(1-t)+b*t+(m?gau(P.h+91,(P.q0+i)*3+m)*s:0)))};
 /* before it is listed the price is what the last round said; rounds come every year and a half or so */
 const roundsOf=(P,id,seed)=>P.rounds??=(()=>{const A=[P.st];let y=P.st;for(let i=0;i<12;i++){y+=1.1+hash(seed,'rd',id,i)*.9;if(y>=P.end[0]-.3)break;A.push(Math.round(y*12)/12)}return A})();
 const rounds1=(id,y,seed)=>{const P=path(id,seed);if(!P?.end)return 0;let n=0;roundsOf(P,id,seed).forEach((r,i)=>{if(r<=y)n=i});return n};
 const isPriv=(id,y,seed)=>{const P=path(id,seed);return !!P?.end&&y<P.end[0]};
 const gone=(id,y,seed)=>{const P=path(id,seed);return !!P?.end&&P.end[1]==='sold'&&y>=P.end[0]};
 /* what the courts of this life have done to a trade (ripple.js) */
 let shock_=null;const setShock=f=>{shock_=f};
 const worth=(id,y,seed)=>{const v=worth0(id,y,seed);return v>0&&shock_?v*shock_(ind(id),id,y):v};
 function worth0(id,y,seed){const P=path(id,seed);if(!P)return 0;if(P.end){if(gone(id,y,seed))return raw(P,id,P.end[0]-.01,seed)*(1.12+hash(seed,'pr',id)*.25);if(y<P.end[0]){const R=roundsOf(P,id,seed);let k=R[0];for(const r of R)if(r<=y)k=r;return raw(P,id,k,seed)}}const v=raw(P,id,y,seed);return v<.01?0:v}
 /* a name so big that, had it gone as remembered, it would stand at 60–270조 (more in America) or 0.4–6조 */
 const AT=Object.fromEntries(PAST.map(f=>{const v=CUR[f[0]].v,e=Math.max(1,v.at(-1)||0,Math.sqrt(Math.max(...v))),us=USA.has(f[0]);return [f[0],(BIG.includes(f[0])||us&&!YG[f[0]]?(us?US_BIG.includes(f[0])?2.4e6:1.6e5:3e5)*Math.exp(hash('c',f[0])*(us&&US_BIG.includes(f[0])?2.4:1.8)):YG[f[0]]?9e3*Math.exp(hash('c',f[0])*2):5e3*Math.exp(hash('c',f[0])*2.9))/e]}));
 const worthOf=(id,y,seed)=>c0Of(id,seed)*worth(id,y,seed);
 const up1=(id,y,seed)=>{const P=path(id,seed);if(!P||y-P.st<.4)return 0;const a=worth(id,Math.max(P.st,y-1),seed),b=worth(id,y,seed);return a>0?b/a-1:0};
 function sizeOf(id,y,seed,infl=1){const k=ind(id);if(k==='coin')return 'coin';if(k==='gold'||k==='cash')return 'gold';const v=worthOf(id,y,seed)/infl;return isPriv(id,y,seed)?v>=1e4?'uni':'start':v>=3e4?'big':v>=3000?'mid':'small'}
 const state=(id,y,seed)=>{const P=path(id,seed);if(!P||isPriv(id,y,seed))return null;const v=worth(id,y,seed),u=up1(id,y,seed),a=worth(id,Math.max(P.st,y-3),seed),n=worth(id,y+.8,seed);return u>=.6?'hot':v<a*.45||n<v*.35&&hash(seed,'sg',id)<.65?'bad':null};
 const all=seed=>[...PAST,...NEXT].concat(born(seed).map(g=>firm(g.id,seed)));
 /* who can be bought on a market today. The dollar is at the bank */
 const list=(y,seed)=>all(seed).filter(f=>f[0]!=='dollar'&&y>=f[2]&&!isPriv(f[0],y,seed)&&!gone(f[0],y,seed)&&worth(f[0],y,seed)>0);
 /* who is asking for money today: a round is open for four months */
 const rounds=(y,seed)=>all(seed).filter(f=>y>=f[2]&&!isCoin(f[0])&&isPriv(f[0],y,seed)&&worth(f[0],y,seed)>0).map(f=>{const R=roundsOf(path(f[0],seed),f[0],seed);let n=0;R.forEach((r,i)=>{if(r<=y)n=i});return {f,n,from:R[n],open:y-R[n]<.34}});
 /* and who of them comes to one's ears: more for somebody who sees more */
 const deals=(y,seed,n)=>rounds(y,seed).filter(d=>d.open).sort((a,b)=>hash(seed,'dl',a.f[0],a.n)*(YG[a.f[0]]?.45:1)-hash(seed,'dl',b.f[0],b.n)*(YG[b.f[0]]?.45:1)).slice(0,n);
 function says(seed,id,y=0){const o=n=>Array.from({length:n},(_,i)=>i).sort((a,b)=>hash(seed,'o',id,Math.floor(y/2),a)-hash(seed,'o',id,Math.floor(y/2),b));if(isPriv(id,y,seed)){const p={star:.8,ok:.52,dud:.3}[quality(seed,id)];return o(4).map(i=>{const good=hash(seed,'t',id,i)<p;return {good,t:FI.TALK[i][good?0:1]}})}
  const r=worth(id,y+3,seed)/Math.max(.01,worth(id,y,seed)),p=r>1.35?.65:r>1.05?.55:r>.75?.45:.34;return o(FI.HEAR.length).slice(0,4).map(i=>{const good=hash(seed,'t',id,Math.floor(y/2),i)<p;return {good,t:FI.HEAR[i][good?0:1]}})}
 const wind=(y,seed,us)=>{const L=(us?US:KIDS).map(k=>[k,trade(k,y,seed,us)/trade(k,y-1,seed,us)-1]).sort((a,b)=>b[1]-a[1]),m=us?'us':'kr';return {k:L[0][0],r:L[0][1],low:L.at(-1)[0],lr:L.at(-1)[1],L,all:mac(m,y,seed)/mac(m,y-1,seed)-1}};
 /* what the paper says: only what moved, never what follows */
 const BAR={oil:.2,rate:.0075,fx:.06,semi:.22,china:.1};
 const news=(y,seed)=>Object.keys(BAR).map(k=>{const a=mac(k,y-1,seed),b=mac(k,y,seed),d=k==='rate'?b-a:b/a-1;return {k,v:b,d,big:Math.abs(d)>=BAR[k],s:Math.abs(d)/BAR[k]}});
 const flow=(y,seed,home)=>{const a=y-.5,b=y+.5,g=f=>{const p=f(a),q=f(b);return p>0?q/p-1:0},m=k=>g(t=>mac(k,t,seed));return {stock:m('kr')*.7+m('us')*.3,home:g(home),coin:y<2012.5?0:m('coin'),dollar:m('fx'),gold:m('gold')}};
 return {setShock,setCalm,flow,OLD,ind,nat,theme,isCoin,firm,quality,fate,CLS,eras,era,pull,worth,worthOf,up1,sizeOf,state,list,rounds,rounds1,deals,roundsOf:(id,seed)=>roundsOf(path(id,seed),id,seed),isPriv,gone,ending:(id,seed)=>path(id,seed)?.end,says,wind,news,mac,trade,rises,booms,born,path}}
const api={make,KIDS,US,BIG};
if(NODE)module.exports=api;else root.VerdictEcon=api;
})(typeof window!=='undefined'?window:globalThis);
