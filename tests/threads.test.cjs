/* v16.5.5 (planner, 2026-12-29: "뒤에서 연결할 부분 … 시나리오 이상하게 흐르지 않게 파이프라인 잘 잡자").
 * What is chosen early has to be true later, and a chance on a button has to be the chance that is thrown.
 * Text on the screen of a whole life is read by tests/story-pace.mjs; this file looks at the data itself. Run: node tests/threads.test.cjs */
const A=require('assert'),fs=require('fs'),D=require('../destiny.js'),St=require('../story.js'),B=require('../bourse.js'),Se=require('../season.js'),H=require('../high.js'),Pu=require('../pump.js'),L=require('../love.js'),X=require('../crisis.js'),W=require('../wager.js'),Fk=require('../folk.js'),read=f=>fs.readFileSync(f,'utf8');
/* 1. a mark left by a choice is read by somebody: a thread nobody picks up is a promise broken */
const src=fs.readdirSync('.').filter(f=>/\.js$/.test(f)&&!/^(curated|world_sheets|short_index|art_index)/.test(f)).map(read).join('\n'),set=new Set([...(read('prologue.js')+read('story.js')).matchAll(/\bf_([a-z0-9]+):/g)].map(m=>m[1])),FINE=new Set(['key']);
const deaf=[...set].filter(k=>!FINE.has(k)&&!new RegExp(`\\bf\\.${k}\\b|\\bff?\\??\\.${k}\\b`).test(src));A.deepEqual(deaf,[],'marks nobody reads: '+deaf);
/* 2. what comes up years later is what this person did. The act the words of SEED were written for is HOME; every other act has words of its own */
const HOME={golf:['golf:0'],kind1:['box:0'],box:['box:'],call:['call:'],kind4:['call:'],drive:['drive:'],post:['post:'],kind3:['wrong:','m_mic:','n_change:'],job:['job:'],land:['land:'],fee:['fee:'],note:['note:'],favor:['favor:'],kind2:['junior:'],hide:['o_file:'],donor:['o_donor:'],promise:['o_bridge:'],aide:['z_aide:']};
let told=0;for(const t of D.TEMPT)t.a.forEach((o,i)=>{const s=o[3]?.seed,k=t.id+':'+i;if(!s||!D.SEED[s])return;if(D.TOLD[k]){told++;return}A.ok((HOME[s]||[]).some(h=>k.startsWith(h)),`${k} plants "${D.SEED[s].n}" but did something else: add TOLD['${k}']`)});
for(const f of ['kin.js','again.js','ties.js'])for(const m of read(f).matchAll(/seed:'(\w+)'(,as:'([\w:]+)')?/g))if(D.SEED[m[1]])A.ok(D.TOLD[m[3]],f+' '+m[0]);
for(const [k,[n,b]] of Object.entries(D.TOLD)){A.ok(n&&b&&b.length>40&&/[.”]$/.test(b),k);const [id,i]=k.split(':'),t=D.TEMPT.find(t=>t.id===id);if(t)A.ok(t.a[+i]?.[3]?.seed,k+' is not planted')}
{const d=D.blank(1,2020);D.plant(d,'kind3',2020,'job:0');D.plant(d,'kind3',2021);D.plant(d,'kind3',2022,'nothing');A.equal(d.seeds.length,2);A.equal(D.seedOf(D.keyOf(d.seeds[0])).n,D.TOLD['job:0'][0]);A.equal(D.seedOf(D.keyOf(d.seeds[1])).n,D.SEED.kind3.n)}
/* 3. the big story in every order a career can take */
const all=St.STORY.map(s=>s.id),bench=St.STORY.filter(s=>s.bench).map(s=>s.id);for(const lawYears of [60,150,240,330]){const done=[];for(let m=0;m<480;m++){const f={_mo:(m+2)%12+1,_y:2012},out=m>=60&&m<60+lawYears,s=St.next(m,done,f,out);if(s){A.ok(!(out&&s.bench),s.id);const late=done.map(id=>St.STORY.find(x=>x.id===id)).filter(x=>St.when(x,f)>St.when(s,f)+6);A.ok(!s.bench||!late.length,s.id+' after '+late.map(x=>x.id));if(s.mon)A.equal((m+2)%12+1,s.mon,s.id);done.push(s.id)}}A.ok(done.includes('rule')&&done.includes('years'),'the story still ends')}
/* what a scene remembers was done: each memory with and without its mark */
const v=(id,f)=>St.val(St.STORY.find(s=>s.id===id).t,f);A.match(v('letter',{child:2,cocoa:1}),/코코아값/);A.doesNotMatch(v('letter',{child:2}),/코코아값/);A.match(v('fall',{dirty:1}),/과일 상자/);A.doesNotMatch(v('fall',{jaeha:4}),/과일 상자/);
const P=require('../prologue.js'),pre=id=>P.PRE.find(s=>s.id===id);A.match(pre('dad').t({light:1,dad:3}),/찍어 온 날/);A.doesNotMatch(pre('dad').t({dad:5}),/찍어 온 날/);
const vow=pre('marry').a[0][1];A.match(vow({dadok:1,pt:9}),/아빠는 넥타이/);
/* 4. the number on the button is the number that is thrown */
const near=(a,b,t,m)=>A.ok(Math.abs(a-b)<=t,`${m}: says ${a.toFixed(1)}, is ${b.toFixed(1)}`);
for(const [s,t] of [[60,20],[75,30],[88,70]])for(const k of [0,3,8]){const m={ko:s,ma:s-4,en:s+3,so:s};let n=0;for(let i=0;i<1500;i++)n+=H.chance(H.avg(H.paper(m,t,i+5e5,'day')),k);near(H.oddsOf(m,t,k),n/1500,5,`exam ${s}/${t}/${k}`)}
for(const i of [0,1]){let n=0;for(let s=0;s<3000;s++)n+=Pu.turn(s,'x',i)>1;near(Pu.STEP[i].p*100,n/30,3,'pump')}
for(const deep of [0,1])for(const r of ['silver','gold','dia'])for(const n of Object.keys(L.NAT)){const p=L.yes(100,60,r,n,deep);A.ok(p>0&&p<=.95,'nobody is sure of a yes')}
for(const id of X.ID)for(const st of [{law:30,insight:30,heart:30,body:30,fame:30,stress:90},{law:80,insight:80,heart:80,body:80,fame:80,stress:0}])for(const w of [...X.C[id].a.slice(1),...X.C[id].b.slice(1)])if(typeof w[1]==='string'){const p=X.oddsOf(st,w);A.ok(p>=.07&&p<=.93,id)}
/* the way that is dearer and worse in everything is not a way: no two answers lean on the same ability with one plainly better */
for(const id of X.ID)for(const L_ of [X.C[id].a.slice(1),X.C[id].b.slice(1)]){const u=L_.filter(w=>typeof w[1]==='string'),worst=u.filter(w=>u.some(z=>z!==w&&z[1]===w[1]&&z[2]<w[2]-3));A.equal(worst.length,0,id+': '+worst.map(w=>w[0]))}
/* paid once is paid */
{const cr=X.blank(1,false);cr.cur={id:'loan',s:1,v:1,at:0};const st={law:50,insight:50,heart:50,body:50,fame:50,stress:0};const i=X.C.loan.b.slice(1).findIndex(w=>typeof w[1]==='number'),a=X.take(cr,['loan',1],i,st,.5,1);A.ok(a.won<0);const e=X.take(cr,['loan',2],0,st,.5,3);A.equal(e.won,0)}
/* 5. the years nobody has seen yet: something new to meet, nothing from another time */
const y2h=y=>(y-2012)*2;{const n={},last=[];for(let k=0;k<80;k++){const f=Se.pickFork(k,last.slice(-3));n[f.id]=(n[f.id]||0)+1;A.ok(!f.from||2012+k/2>=f.from,f.id);last.push(f.id)}A.ok(Object.keys(n).length>=14&&Math.max(...Object.values(n))<=9,'forks '+JSON.stringify(n))}
for(const daily of [true,false])for(const y of [2013,2027,2040]){const got=new Set(),c=Array.from({length:6},(_,n)=>B.placeFor(daily,n,y));c.forEach(i=>got.add(i));A.equal(got.size,6,'six meetings, six places')}
A.ok(!B.MEET.some((m,i)=>m[3]&&[0,1,2,3,4,5,6,7,8].some(n=>[true,false].some(d=>B.placeFor(d,n,2020)===i))),'no driverless bus in 2020');
for(let y=2027;y<2052;y++){A.ok(Array.from({length:12},(_,m)=>W.pool(y,0,[],m)).flat().some(x=>x[0]==='bet'),'a card in '+y);const x={year:y,y0:2012,d:D.blank(3,2012),st:{law:55,insight:55,heart:50,fame:40,stress:20},f:{},n:60,close:2,debt:0};A.ok(D.TEMPT.filter(t=>D.meets(t,x)).length>=8,'somebody at the door in '+y)}
A.ok(!D.TEMPT.some(t=>t.id==='robot'&&t.if({year:2045})),'new in 2027, not in 2045');
/* nobody is met for the first time at work after leaving it */
const F=require('../people_facts.js');for(let r=0;r<470;r+=5)for(let s=0;s<6;s++){const id=Fk.nextFolk(s,r,[],r);if(id)A.doesNotMatch(F.castJob(id,F.ageAt(id,r),''),/은퇴|퇴직|전직/,id)}
console.log(`threads: ${set.size} marks read, ${told} acts told as they were, odds as thrown, 2027-2051 alive`);
