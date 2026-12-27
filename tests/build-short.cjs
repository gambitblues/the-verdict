/* shorts/*.js → case-data/short.json. Run: node tests/build-short.cjs [--check], then node tests/build-sheets.cjs (the offline list) */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),dir=path.join(root,'shorts'),out=path.join(root,'case-data','short.json');
const text=JSON.stringify(fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort().flatMap(f=>require(path.join(dir,f))))+'\n';
if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==text){console.error('case-data/short.json is not what shorts/ says: run node tests/build-short.cjs');process.exit(1)}console.log('short.json is up to date')}
else{fs.writeFileSync(out,text);console.log(`case-data/short.json · ${JSON.parse(text).length} cases · ${Math.round(text.length/1024)}KB`)}
