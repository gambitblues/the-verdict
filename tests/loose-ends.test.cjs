/* v16.4 loose ends (planner: "조용한 에러도 한번 더 잡자"): things that break without a word. Run: node tests/loose-ends.test.cjs
 *  a button nobody answers · a file nobody has · a name nobody declares (needs typescript, else skipped) · a page that draws and throws away */
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'..'));
const gate=fs.readFileSync('auth_gate.js','utf8'),sw=fs.readFileSync('sw.js','utf8'),html=fs.readFileSync('index.html','utf8'),L=[...new Set(['config.js','viewport_fix.js','auth_gate.js',...[...gate.matchAll(/'\.\/([\w-]+\.js)'/g)].map(m=>m[1])])],T=Object.fromEntries(L.map(f=>[f,fs.readFileSync(f,'utf8')])),all=Object.values(T).join('\n');
/* files named by the page, the loader, the worker and the code */
for(const [f,s] of [['auth_gate.js',gate],['sw.js',sw],['index.html',html]])for(const m of s.matchAll(/['"]\.\/([\w./-]+\.(?:js|css|json|webp|jpg|png|svg|woff2|webmanifest))['"]/g))A.ok(fs.existsSync(m[1]),`${f} names ${m[1]}, which is not there`);
const painted=new Set(JSON.parse(fs.readFileSync('art/painted.js','utf8').match(/\[.*\]/)[0]));for(const m of all.matchAll(/\.\/(art\/[\w/-]+)\.(webp|jpg|png)/g))A.ok(fs.existsSync(`${m[1]}.${m[2]}`)||new RegExp(`includes\\('${m[1].slice(4)}'\\)`).test(all),`no picture ${m[1]}`);for(const p of painted)A.ok(fs.existsSync(`art/${p}.webp`)||fs.existsSync(`art/${p}.jpg`),'painted but gone: '+p);
/* what the game loads is what the worker keeps for offline play, and nothing is left on the shelf */
for(const f of L)A.ok(sw.includes(`./${f}'`)||f==='viewport_fix.js'&&sw.includes('viewport_fix'),f+' is not kept for offline play');
const TOOLS=/^(seats_data|saga_|advanced_|curated_cases|world_sheets\.js|sw\.js|match_engine|case_afterlife_engine)/;for(const f of fs.readdirSync('.').filter(f=>/\.(js|css)$/.test(f)))A.ok(L.includes(f)||html.includes(f)||TOOLS.test(f),`${f} is loaded by nobody`);
/* a mark of nature.js that lost its ‖ would be read aloud as an English word */
for(const f of L){const m=T[f].match(/[가-힣] ?(?:goal|ask|hide|care|rule|check|bold|gain|ease|frank)(?=[<"'`]| )/);A.ok(!m,`${f}: an English word on a button: ${m?.[0]}`)}
/* buttons */
const E={};for(const f of L)for(const re of [/data-action=\\?["']([a-zA-Z]\w*)/g,/(?:btn|quiet|opt|card|tile)\('([a-zA-Z][a-zA-Z0-9]*)'/g])for(const m of T[f].matchAll(re))E[m[1]]??=f;let n=0;
for(const [k,f] of Object.entries(E)){n++;A.ok(new RegExp(`case ?["']${k}["']|===?["']${k}["']|(?<![\\w.$])${k}[:,}]|\\[[^\\]]*["']${k}["'][^\\]]*\\]\\.includes|data-action=\\\\?.${k}\\\\?.\\]`).test(all),`the button ${k} (${f}) is answered by nobody`)}
/* names */
let ts=null;try{ts=require('typescript')}catch{}let names='skipped (no typescript)';
if(ts){const p=ts.createProgram(L,{allowJs:true,checkJs:true,noResolve:true,target:99,lib:['lib.esnext.full.d.ts'],types:[],noEmit:true}),bad=[];for(const f of L)for(const d of p.getSemanticDiagnostics(p.getSourceFile(f)))if([2304,2552].includes(d.code)){const t=d.file.text.slice(d.start,d.start+d.length);if(/^(module|require|define|setImmediate|fflate|closeModal)$/.test(t)||new RegExp(`(window|root)\\.${t} ?=|if\\(root\\)root\\.${t}=|const ${t}\\b`).test(all))continue;bad.push(f+': '+t)}A.deepEqual([...new Set(bad)],[],'names that nothing declares');names='all declared'}
console.log(`loose ends passed · ${L.length} files · ${n} buttons answered · names ${names}`);
