/* Text budget and "틀에 박힌 문구" report for world sheets (what the player actually reads).
 *   node tests/text-budget.cjs [--top 12] [--strict]
 * Report only by default (exit 0). --strict exits 1 when a budget is broken, for CI once the content is trimmed.
 * Measures, per sheet: the card summary, every witness line (worlds.*.saw), every record text (worlds.*.records) and the
 * accuser's version (worlds.did.act). Across sheets: 10-character phrases that appear in the player-facing text of many
 * different cases — the stock phrases that make cases feel the same. Phrases made of name tokens or numbers are ignored. */
'use strict';
const fs=require('fs'),path=require('path');
const DIR=path.join(__dirname,'..','world-sheets','cases');
const a=process.argv.slice(2),TOP=Number(a[a.indexOf('--top')+1])||12,STRICT=a.includes('--strict');
const BUDGET={summary:230,saw:170,record:150,act:260},SHARE=5;   // a phrase in this many different cases is "stock"
const len=s=>[...String(s||'')].length;
const norm=s=>String(s||'').replace(/\{[^}]*\}/g,'').replace(/[0-9０-９]+/g,'#').replace(/[^가-힣#a-zA-Z ]+/g,' ').replace(/\s+/g,' ').trim();
const rows=[],phrases=new Map(),over={summary:[],saw:[],record:[],act:[]};
const texts=s=>{const out=[['summary',s.card?.summary]];
 for(const w of Object.values(s.worlds||{})){for(const v of Object.values(w.saw||{}))out.push(['saw',v]);for(const v of Object.values(w.records||{}))out.push(['record',v]);out.push(['act',w.act])}
 return out.filter(([,t])=>t)};
for(const f of fs.readdirSync(DIR).filter(f=>f.endsWith('.json')).sort()){
 const s=JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8'));if(!['review','ready'].includes(s.status))continue;
 const t=texts(s),seen=new Set();let worst=0;
 for(const [k,txt] of t){const n=len(txt);worst=Math.max(worst,n/BUDGET[k]);if(n>BUDGET[k])over[k].push([s.id,n]);
  const w=norm(txt).replace(/ /g,'');for(let i=0;i+10<=w.length;i+=2){const p=w.slice(i,i+10);if(!seen.has(p)){seen.add(p);phrases.set(p,(phrases.get(p)||new Set()).add(s.id))}}}
 rows.push({id:s.id,summary:len(s.card?.summary),worst});
}
const pct=(arr,q)=>arr.slice().sort((x,y)=>x-y)[Math.floor(arr.length*q)]||0;
console.log(`사건 ${rows.length}건 · 카드 요약 길이 중앙값 ${pct(rows.map(r=>r.summary),0.5)}자, 상위 10% ${pct(rows.map(r=>r.summary),0.9)}자`);
for(const k of Object.keys(BUDGET))console.log(`  ${k} 상한 ${BUDGET[k]}자 초과: ${over[k].length}곳`+(over[k].length?` (가장 긴 것 ${over[k].sort((x,y)=>y[1]-x[1]).slice(0,3).map(([id,n])=>`${id} ${n}자`).join(', ')})`:''));
const stock=[...phrases].filter(([,s])=>s.size>=SHARE).sort((x,y)=>y[1].size-x[1].size);
console.log(`\n여러 사건에 되풀이되는 문구(10자, ${SHARE}건 이상): ${stock.length}개`);
const shown=[];for(const [p,s] of stock){if(shown.some(q=>q.includes(p.slice(2,8))||p.includes(q.slice(2,8))))continue;shown.push(p);if(shown.length<=TOP)console.log(`  ${String(s.size).padStart(3)}건  "${p}"`);}
const broken=Object.values(over).reduce((n,x)=>n+x.length,0);
if(STRICT&&broken){console.error(`\n글자 수 상한 초과 ${broken}곳`);process.exit(1)}
