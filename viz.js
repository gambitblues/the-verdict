/* v16.1 four small drawings for money, in plain SVG and boxes (book.js). Pure; every one has its words beside it.
 *  spark  a line of what is mine over time · stack  what it is made of · fall  from the salary to what was left · grow  what saving n a month becomes */
(root=>{'use strict';
const f=n=>+n.toFixed(1);
function spark(L,w=132,h=40){if(!L||L.length<3)return '';const a=Math.min(...L),b=Math.max(...L),k=b-a||1,X=i=>f(3+i*(w-10)/(L.length-1)),Y=v=>f(h-5-(v-a)/k*(h-11)),P=L.map((v,i)=>`${X(i)} ${Y(v)}`).join('L'),up=L.at(-1)>=L[0];return `<svg class="vz-spark ${up?'up':'dn'}" viewBox="0 0 ${w} ${h}" role="img" aria-label="지난 ${L.length}달 순자산이 ${up?'늘었어요':'줄었어요'}"><path class="a" d="M${X(0)} ${h}L${P}L${X(L.length-1)} ${h}z"/><path class="l" d="M${P}"/><circle cx="${X(L.length-1)}" cy="${Y(L.at(-1))}" r="3.4"/></svg>`}
/* parts: [name, amount, colour]; the small ones are gathered */
function stack(parts,say){const L=parts.filter(p=>p[1]>0).sort((a,b)=>b[1]-a[1]),all=L.reduce((a,p)=>a+p[1],0);if(!all||L.length<2)return '';const top=L.slice(0,4),rest=L.slice(4).reduce((a,p)=>a+p[1],0);if(rest)top.push(['그 밖',rest,'#a79f8d']);return `<div class="vz-stack"><div aria-hidden="true">${top.map(p=>`<i style="flex-grow:${f(Math.max(p[1]/all*100,1.5))};background:${p[2]}"></i>`).join('')}</div><ul>${top.map(p=>`<li><i style="background:${p[2]}"></i>${p[0]}<b>${say(p[1])}</b></li>`).join('')}</ul></div>`}
/* steps: [name, signed amount]; the last bar is what is left */
function fall(steps,say){const S=steps.filter(s=>Math.abs(s[1])>=1);if(S.length<2)return '';let c=0;const B=S.map(([n,v])=>{const a=c;c+=v;return [n,v,Math.min(a,c),Math.max(a,c)]});B.push(['남은 돈',c,Math.min(0,c),Math.max(0,c),1]);const lo=Math.min(0,...B.map(b=>b[2])),hi=Math.max(...B.map(b=>b[3]),1),k=100/(hi-lo);
 return `<div class="vz-fall" role="img" aria-label="${B.map(b=>`${b[0]} ${say(b[1])}`).join(', ')}">${B.map((b,i)=>`<div style="--i:${i}"><span>${b[0]}</span><p><i class="${b[4]?'end':b[1]>0?'in':'out'} ${b[4]&&b[1]<0?'neg':''}" style="left:${f((b[2]-lo)*k)}%;width:${f(Math.max(.8,(b[3]-b[2])*k))}%"></i></p><b>${b[1]>0?'+':b[1]<0?'−':''}${say(Math.abs(b[1]))}</b></div>`).join('')}</div>`}
const grow=(a,rate,years)=>{const r=rate/12,n=years*12;return Math.round(r?a*(Math.pow(1+r,n)-1)/r:a*n)};
const api={spark,stack,fall,grow};if(typeof module!=='undefined'&&module.exports){module.exports=api;return}root.VerdictViz=api;
})(typeof window!=='undefined'?window:globalThis);
