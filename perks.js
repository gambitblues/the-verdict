/* THE VERDICT v17.1 — a good thing goes on helping for as long as it is kept (planner, 2026-12-30: "롤렉스를사면 하루에 진행할수있는 시간이 한칸 늘어난다던지",
 * "차를 좋은걸 사면 그효과가 이어졌으면해 돈벌 동기부여는 생겨야지").
 * A watch is time and breath, a bag is the paper in it, a car is the road and the rest, a ring is people. What costs more does more, nothing is ever taken away for owning it,
 * and what one has of a kind does not cancel: of every use the best one counts, whichever is worn today.
 *  turn  more things in a month · road  journeys to work saved · ease  share of tiredness saved · calm  stress gone a month · hp  health back a month · grow  abilities grow by this much more · warm  the one beside me, a month
 * Pure rules (tests/perks.test.cjs, tests/balance.cjs '좋은 걸 사는'). Nothing is saved: it is read from S.turn.w.own. */
(root=>{
'use strict';
const P={
 casio:{ease:.05},seiko:{ease:.1},tag:{ease:.15,calm:1},iwc:{ease:.2,calm:1},rolex:{ease:.25,calm:1,turn:1},patek:{ease:.3,calm:2,turn:2},
 swatch:{ease:.08},applew:{ease:.1,hp:.5},tissot:{ease:.12},hamilton:{ease:.15},cartier:{ease:.18,calm:1},omega:{ease:.22,calm:1},royal:{ease:.28,calm:2,turn:1},
 eco:{grow:{law:.01,insight:.01}},north:{grow:{law:.03,insight:.03}},coach:{grow:{law:.06,insight:.05}},tumi:{grow:{law:.06,insight:.06}},prada:{grow:{law:.08,insight:.08}},bottega:{grow:{law:.13,insight:.13}},hermes:{grow:{law:.18,insight:.18,fame:.1}},
 jansport:{grow:{law:.02,insight:.02}},porter:{grow:{law:.04,insight:.04}},porterb:{grow:{law:.05,insight:.05}},gucci:{grow:{law:.07,insight:.07}},lvback:{grow:{law:.09,insight:.09}},lvbrief:{grow:{law:.11,insight:.11}},chanel:{grow:{law:.16,insight:.16,fame:.05}},
 ray:{road:1,calm:1},k5:{road:1,calm:1,hp:.5,grow:{heart:.03}},cooper:{road:1,calm:2,hp:.5,grow:{fame:.02}},grandeur:{road:1,calm:2,hp:1},carnival:{road:1,calm:2,hp:.5,grow:{heart:.08}},ev6:{road:1,calm:2,hp:1,grow:{fame:.03}},model3:{road:1,calm:2,hp:1,grow:{insight:.04}},g80:{road:2,calm:2,hp:1},xc60:{road:2,calm:2,hp:1,grow:{heart:.04}},gv80:{road:2,calm:3,hp:1,grow:{heart:.06}},defender:{road:2,calm:3,hp:1.5,grow:{heart:.08}},cayenne:{road:2,calm:4,hp:1,grow:{heart:.1}},roma:{road:2,calm:4,hp:1.5,turn:1,grow:{fame:.2}},cullinan:{road:2,calm:6,hp:3,turn:1,grow:{fame:.15,heart:.12}},
 casper:{road:1,calm:1},avante:{road:1,calm:1,hp:.5},santafe:{road:1,calm:1,hp:.5,grow:{heart:.05}},accord:{road:1,calm:2,hp:.5},crv:{road:1,calm:2,hp:.5,grow:{heart:.06}},ioniq:{road:1,calm:2,hp:1},
 five:{road:2,calm:2,hp:1},e:{road:2,calm:3,hp:1},x5:{road:2,calm:3,hp:1,grow:{heart:.1}},taycan:{road:2,calm:3,hp:1,grow:{fame:.1}},s:{road:2,calm:4,hp:2},p911:{road:2,calm:4,hp:1,grow:{fame:.15}},
 urus:{road:2,calm:4,hp:1.5,turn:1,grow:{heart:.12,fame:.1}},bentley:{road:2,calm:5,hp:2,turn:1,grow:{fame:.15}},ghost:{road:2,calm:6,hp:3,turn:1,grow:{fame:.15,heart:.05}},lambo:{road:2,calm:6,hp:2,turn:2,grow:{fame:.25}},
 k14:{grow:{heart:.04},warm:.3},pearl:{grow:{heart:.05},warm:.35},love:{grow:{heart:.08},warm:.6},winston:{grow:{heart:.13},warm:1.1},
 silver:{grow:{heart:.03},warm:.2},gold:{grow:{heart:.06},warm:.4},dia:{grow:{heart:.1},warm:.8}};
const NUM=['ease','calm','hp','road','warm'],kindOf=id=>/^(casio|seiko|tag|iwc|rolex|patek|swatch|applew|tissot|hamilton|cartier|omega|royal)$/.test(id)?'watch':/^(jansport|porter|porterb|gucci|lvback|lvbrief|chanel|eco|north|coach|tumi|prada|bottega|hermes)$/.test(id)?'bag':/^(silver|gold|dia|k14|pearl|love|winston)$/.test(id)?'ring':'car';
/* everything that is owned, together: inside a kind the best of each use, across kinds they add up */
function sum(ids,more=[]){const by={};for(const [id,p] of [...(ids||[]).map(i=>[i,P[i]]),...more]){if(!p)continue;const o=by[P[id]?kindOf(id):id==='car'||id==='driver'?'car':id]??={grow:{}};for(const k of [...NUM,'turn'])if(p[k])o[k]=Math.max(o[k]||0,p[k]);for(const k in p.grow||{})o.grow[k]=Math.max(o.grow[k]||0,p.grow[k])}
 const r={turn:0,ease:0,calm:0,hp:0,road:0,warm:0,grow:{}};for(const o of Object.values(by)){for(const k of [...NUM,'turn'])r[k]+=o[k]||0;for(const k in o.grow)r.grow[k]=(r.grow[k]||0)+o.grow[k]}return r}
const ease=(was,is,e)=>is<was&&e?.ease?was-(was-is)*(1-e.ease):is;
const help=(fx,e)=>{if(!fx||!e)return fx;let o=fx;for(const k in e.grow)if(fx[k]>0){if(o===fx)o={...fx};o[k]=fx[k]*(1+e.grow[k])}return o};
const NAME={law:'법리',insight:'통찰',heart:'공감',fame:'평판',body:'체력'},pc=v=>Math.round(v*100);
function words(e){const L=[];if(e.turn)L.push(`한 달에 ${e.turn}번 더`);if(e.road)L.push(`출퇴근 ${e.road}번 덜`);if(e.ease)L.push(`피로 −${pc(e.ease)}%`);if(e.calm)L.push(`달마다 스트레스 −${e.calm}`);if(e.hp)L.push(`달마다 건강 +${e.hp}`);
 const g=Object.entries(e.grow||{}),by={};for(const [k,v] of g)(by[pc(v)]??=[]).push(NAME[k]);for(const [v,n] of Object.entries(by).sort((a,b)=>b[0]-a[0]))L.push(`${n.join('·')} +${v}%`);if(e.warm)L.push('연인과 더 가깝게');return L}
const api={P,kindOf,sum,ease,help,words};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
/* the ring that was said yes to is worn, though it is kept with the one who said it (love.js) */
const ids=()=>[...(S.turn?.w?.own||[]).map(o=>o[0]),...(S.turn?.l?.ring?[S.turn.l.ring]:[])];let key='',cur=null;
/* the chair's own car and mine do not add up: of a kind the best counts */
const chair=()=>(root.VerdictRanks?.deal?.()||[]).map(k=>[k,root.VerdictRanks.DEAL[k][2]]);
const now=()=>{const c=chair(),k=ids().join()+'|'+c.map(x=>x[0]).join();if(k!==key||!cur){key=k;cur=sum(ids(),c)}return cur};
/* what this one would add to what I have */
const adds=id=>{const c=chair(),a=sum(ids(),c),b=sum([...ids(),id],c),d={grow:{}};for(const k of [...NUM,'turn'])d[k]=Math.round((b[k]-a[k])*100)/100;for(const k in b.grow){const v=b.grow[k]-(a.grow[k]||0);if(v>.001)d.grow[k]=v}return d};
root.VerdictPerks={...api,now,adds,mine:()=>words(now()),of:id=>words({grow:{},...P[id]}),line:id=>`<em class="mk-perk">${words({grow:{},...P[id]}).join(' · ')}</em>`,
 month:()=>{const t=S.turn,e=now();if(!t)return;if(e.calm)t.st.stress=Math.max(0,t.st.stress-e.calm);if(e.hp)t.hp=(t.hp??80)+e.hp;if(e.warm)root.VerdictLove?.warm(e.warm)}};
})(typeof window!=='undefined'?window:globalThis);
