/* THE VERDICT v20 — 인생 기록: what I really chose, what I knew then, what was promised, one line each (docs/v20/current-map.md §4).
 * The save is not rebuilt: this is one thin list beside it. S.turn.lg = [[when, kind, key, value], …]
 *   when  month of work, or 'p<term>' before the first day of work      kind  pick 고른 말 · know 그때 안 것 · vow 약속 · end 끝
 * What was never written here is unknown: nothing reads a missing line as a refusal or a fault. */
(root=>{'use strict';
const MAX=600,T=()=>typeof S!=='undefined'?S?.turn:null,when=t=>t.pre?'p'+(t.pre.t??0):t.m??0;
const add=(kind,key,val=1)=>{const t=T();if(!t)return;const L=t.lg??=[];L.push([when(t),kind,String(key),val]);if(L.length>MAX)L.splice(0,L.length-MAX)};
const all=key=>(T()?.lg||[]).filter(l=>l[2]===key||l[2].startsWith(key+':')),last=key=>{const L=T()?.lg||[];for(let i=L.length-1;i>=0;i--)if(L[i][2]===key)return L[i];return null};
root.VerdictLog={add,all,last,said:key=>last(key)?.[3],knew:(key,what)=>(T()?.lg||[]).some(l=>l[1]==='know'&&l[2]===key&&l[3]===what)};
})(typeof window!=='undefined'?window:globalThis);
