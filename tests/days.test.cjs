/* v15.4 thirty days in a body: 6 to 15 things a month, health that can run out, growth that takes years. Run: node tests/days.test.cjs */
const D=require('../days.js'),A=require('node:assert/strict');
const seen=new Set();for(let b=0;b<=100;b+=5)for(const hp of [20,80])for(const s of [0,1,2]){const l=D.len(b,hp,s);A.ok(l>=2&&l<=5);seen.add(D.turns(l))}A.deepEqual([...seen].sort((a,b)=>a-b),[6,7,10,15]);
A.equal(D.turns(D.len(70,80,2)),15);A.equal(D.turns(D.len(30,80,1)),6);A.ok(D.len(50,80,2)<D.len(50,80,1)&&D.len(50,20,1)>D.len(50,80,1));
A.ok(D.hpMax(70,50)<D.hpMax(35,50)&&D.hpMax(60,80)>D.hpMax(60,30));
let h=85;for(let m=0;m<3;m++)h=D.tire(D.cap(h+3,0,100),'study',10,2,100);A.ok(h<=15,'three months without sleep: '+h);h=85;for(let m=0;m<12;m++)h=D.tire(D.tire(D.cap(h+3,0,100),'study',6,1,100),'rest',2,1,100);A.ok(h>60,'with rest: '+h);
A.ok(D.tire(50,'rest',1,1,100,1.5)>D.tire(50,'rest',1,1,100));
const st={law:50,insight:50,heart:50,body:50,fame:50,stress:0},acc={};const o=D.grow(st,acc,{law:8,stress:5},D.RATE.judge);A.ok(o.law>0&&o.law<1);A.equal(o.stress,5);let n=0;while(st.law<51&&n++<60)D.grow(st,acc,{law:8},D.RATE.judge);A.equal(st.law,51);const hi={...st,law:85},a2={};A.ok(D.grow(hi,a2,{law:8}).law<o.law);A.equal(D.grow(st,acc,{fame:-10}).fame,-6);
/* limits born with, and what it takes to stay (forty years of it: tests/balance.cjs) */
for(let n=0;n<50;n++){const t=D.tops(n);A.equal(new Set(Object.values(t)).size,5);A.ok(Math.max(...Object.values(t))===98&&Math.min(...Object.values(t))===68);A.equal(D.tops(n,'heart').heart,98)}
{const a={law:67,insight:20,heart:20,body:20,fame:20,stress:0},c={};A.ok((D.grow(a,c,{law:8},D.RATE.judge,35,{law:68}).law||0)<=.1,'the limit holds');const w=n=>D.wearOf('law',80,n,35);A.ok(w(0)>w(1)&&w(1)>w(3)*2);A.ok(D.wearOf('law',90,1,35)>D.wearOf('law',50,1,35)*2.5);A.ok(D.wearOf('body',60,1,70)>D.wearOf('body',60,1,35))}
A.ok(D.hpMax(50,50,3)<D.hpMax(50,50,0));A.ok(D.interest(10000)>D.interest(5000)*2);A.ok(D.interest(0,10000)<D.interest(10000,0)/2);A.equal(D.interest(0,0),0);A.ok(D.keep({house:3,child:10,pet:true})>150&&D.keep({})===0&&D.keep({child:30})===0);
A.equal(D.NODES.length,9);A.ok(D.open([],'c1')&&!D.open([],'c2')&&D.open(['c1'],'c2')&&!D.open(['c1'],'c1')&&D.open([],'o1')&&D.open([],'p1'));A.equal(D.EARN.S,3);
console.log('days tests passed');
