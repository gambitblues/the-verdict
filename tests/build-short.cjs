/* shorts/*.js → case-data/short.json. Run: node tests/build-short.cjs [--check], then node tests/build-sheets.cjs (the offline list) */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),dir=path.join(root,'shorts'),out=path.join(root,'case-data','short.json');
const {LAW,CRIM,CIVIL}=require(path.join(dir,'law','charges.js'));
/* the row and, last, what it is a case of */
const rows=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort().flatMap(f=>require(path.join(dir,f))).map(r=>{const law=r[1]==='c'?LAW[CRIM[r[0]]]:CIVIL[r[0]];if(!law)throw new Error(r[0]+': no charge or claim in shorts/law/charges.js');return [...r.slice(0,9),r[9]||{},law]});
const text=JSON.stringify(rows)+'\n';
/* what the docket needs before anything is fetched */
const idx='/* THE VERDICT — short-case index (built by node tests/build-short.cjs; do not edit). The text of each case: case-data/short.json */\nwindow.VERDICT_SHORT_INDEX='+JSON.stringify(rows.map(r=>[r[0],r[1],r[2],r[3],r[4],r[10],Object.fromEntries(Object.entries(r[9]).filter(([k])=>k!=='t'))]))+';\n',idxOut=path.join(root,'short_index.js');
if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==text||fs.readFileSync(idxOut,'utf8')!==idx){console.error('case-data/short.json is not what shorts/ says: run node tests/build-short.cjs');process.exit(1)}console.log('short.json is up to date')}
else{fs.writeFileSync(out,text);fs.writeFileSync(idxOut,idx);console.log(`case-data/short.json · ${JSON.parse(text).length} cases · ${Math.round(text.length/1024)}KB`)}
