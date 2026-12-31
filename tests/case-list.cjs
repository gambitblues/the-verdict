/* writes docs/CASES.md, the planner's list of every case that can be dealt: node tests/case-list.cjs   (--check: is the file up to date?) */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');globalThis.window=globalThis;
require('../world_sheets_index.js');require('../curated_index.js');const rp=require('../ripple.js'),VS=globalThis.VerdictSheets,CU=globalThis.VerdictCurated.cases;
const pack={},walk=o=>{if(!o||typeof o!=='object')return;const c=o.contentPack?.category||o.category;if(o.id&&c)pack[o.id]??=c;Object.values(o).forEach(walk)};walk(VS.pack);
for(const f of fs.readdirSync(path.join(R,'content-packs')).filter(f=>f.endsWith('.json')))walk(JSON.parse(fs.readFileSync(path.join(R,'content-packs',f),'utf8')));
/* {A|은} -> the word for that side with its particle */
const last=w=>{const c=w.charCodeAt(w.length-1)-0xac00;return c>=0&&c%28>0},P={은:['은','는'],는:['은','는'],이:['이','가'],가:['이','가'],을:['을','를'],를:['을','를'],과:['과','와'],와:['과','와'],으로:['으로','로'],로:['으로','로'],아:['아','야'],이라:['이라','라'],이나:['이나','나'],이랑:['이랑','랑'],이다:['이다','다']};
const words=(t,crim)=>String(t||'').replace(/\u2060/g,'').replace(/\{([A-Z]\d?)(?:\|([^}]+))?\}/g,(_,k,j)=>{const w=k==='A'?crim?'피고인':'원고':k==='B'?crim?'피해자':'피고':'증인';return w+(j?P[j]?P[j][last(w)?0:1]:j:'')}).replace(/\s+/g,' ').trim();
const rows=[];
for(const [id,v] of Object.entries(VS.cases)){if(v.linked)continue;const crim=v.card.kind==='criminal';let tr=null;try{const d=JSON.parse(fs.readFileSync(path.join(R,'case-data',(v.written?'':'sheet-')+id+'.json'),'utf8'));tr=v.written?[d.truth.did,d.truth.didnt,d.truth.reason]:['did','didnt','reason'].map(k=>d.worlds[k].act)}catch{}
 rows.push({id,src:v.written?'long':'sheet',crim,cat:v.card.category||pack[id]||'public',t:v.card.title,h:CU[id]?.logline||VS.hooks?.[id]||v.card.summary,tr})}
for(const f of fs.readdirSync(path.join(R,'shorts')).filter(f=>/^[a-z]\.js$/.test(f)))for(const r of require('../shorts/'+f))rows.push({id:r[0],src:'short',crim:r[1][0]==='c',cat:r[2],t:r[3],h:r[4],tr:r[8],y:r[9]?.y});
for(const r of rows){r.g=rp.gradeOf({id:r.id,kind:r.crim?'c':'v',category:r.cat});r.t=words(r.t,r.crim);r.h=words(r.h,r.crim)}
const CAT=[['homicide','사람이 숨진 사건'],['sexual','성범죄'],['violence','폭행 · 상해 · 스토킹 · 납치'],['family','가정법원: 불륜 · 이혼 · 양육 · 상속'],['financial','돈: 사기 · 횡령 · 투자'],['public','나라와 회사: 큰 사고 · 권력 · 공공'],['professional','의사 · 회사 · 전문가의 잘못'],['property','물건 · 집 · 땅'],['reputation','명예 · 소문 · 사생활'],['civil','그 밖의 다툼']];
const G=['','동네','지역','온 나라','업계','나라 전체'],n=f=>rows.filter(f).length,big=rows.filter(r=>r.g>=3).length;
const REP=[['사람이 숨진 사건',['fam-nicotine','fam-gorge','fam-villa','fam-encore','fam-patrol-number','fam-old-whistle']],['자백을 믿을까',['fam-three','fam-confession']],['성범죄',['fam-group','fam-speech','fam-soda','fam-pottery']],['온 나라가 본 사고',['fam-list','fam-atrium','fam-wafer']],['가정법원',['home-twenty-years','home-funeral','home-saturday','home-two-wills']],['평범한 하루의 사건',['cash-runner','elevator-bite','fam-upstairs']],['2028년부터의 사건',['mother-call','care-robot','score-zero','two-days','after-will']]];
const by=id=>rows.find(r=>r.id===id),miss=REP.flatMap(x=>x[1]).filter(id=>!by(id));if(miss.length)throw Error('no such case: '+miss);
let k=0;const num={};for(const [c] of CAT)for(const r of rows.filter(r=>r.cat===c))num[r.id]=++k;if(k!==rows.length)throw Error('category without a name: '+rows.filter(r=>!num[r.id]).map(r=>r.cat));
const cut=(t,m=95)=>{const s=t.match(/[^.!?”]*[.!?]”?/g)||[t];let o='';for(const x of s){if(o&&(o+x).length>m)break;o+=x}return o.trim().replace(/\|/g,'/')};
const future=rows.filter(r=>r.y>=2027).sort((a,b)=>a.y-b.y);
const intro=fs.readFileSync(path.join(__dirname,'lib','case-list-intro.md'),'utf8');
let o=intro.replace(/%(\w+)%/g,(_,x)=>({all:rows.length,crim:n(r=>r.crim),civil:n(r=>!r.crim),long:n(r=>r.src==='long'),sheet:n(r=>r.src==='sheet'),short:n(r=>r.src==='short'),big,fam:n(r=>/^fam-/.test(r.id)),home:n(r=>/^home-/.test(r.id)),future:future.length,new:n(r=>/^nw-/.test(r.id)),
 cats:CAT.map(([c,t])=>`| ${t} | ${n(r=>r.cat===c)} | ${n(r=>r.cat===c&&r.crim)} | ${n(r=>r.cat===c&&!r.crim)} | ${n(r=>r.cat===c&&r.g>=3)} |`).join('\n'),
 grades:[5,4,3,2,1].map(g=>`| ${G[g]} | ${n(r=>r.g===g)} |`).join('\n'),
 reps:REP.map(([t,L])=>`### ${t}\n`+L.map(id=>{const r=by(id);return `**${num[id]}. ${r.t}**${r.y>=2027?` (${r.y}년부터)`:''}\n${r.h}\n- 진실 가: ${words(r.tr[0],r.crim)}\n- 진실 나: ${words(r.tr[1],r.crim)}\n- 진실 다: ${words(r.tr[2],r.crim)}\n`}).join('\n')).join('\n'),
 list:CAT.map(([c,t])=>`## ${t} (${n(r=>r.cat===c)}건)\n\n| 번호 | 제목 | 무슨 사건 | 크기 |\n|---|---|---|---|\n`+rows.filter(r=>r.cat===c).map(r=>`| ${num[r.id]} | ${r.t.replace(/\|/g,'/')}${r.y>=2027?` (${r.y}~)`:''} | ${cut(r.h)} | ${G[r.g]||''} |`).join('\n')).join('\n\n')})[x]??_);
if(/\{[A-Z]\d?/.test(o))throw Error('a name was left open: '+o.match(/.{20}\{[A-Z].{20}/)[0]);
const file=path.join(R,'docs','CASES.md');if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==o){console.error('docs/CASES.md is old: node tests/case-list.cjs');process.exit(1)}console.log('CASES.md is up to date')}else{fs.writeFileSync(file,o);console.log(rows.length,'cases',o.length,'chars',{big},CAT.map(([c])=>c+n(r=>r.cat===c)).join(' '),'no hook',rows.filter(r=>!r.h).length)}
