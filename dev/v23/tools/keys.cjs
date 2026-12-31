const S0='/tmp/claude-0/s/296270488215/scratchpad/',W=S0+'wt20/',fs=require('fs'),vm=require('vm');const C=require(S0+'v23zip/THE_VERDICT_v23/cases.json').cases;
const dir=fs.readdirSync(W+'case-data');const sh={};for(const f of fs.readdirSync(W+'shorts').filter(f=>/^[a-z]\.js$/.test(f)))for(const r of require(W+'shorts/'+f))sh[r[0]]=r;
const load=id=>{if(sh[id]){const r=sh[id];return {title:r[3],text:r[4],a:r[5],b:r[6],w:r[8],cat:r[2]}}for(const f of [id+'.json','sheet-'+id+'.json'])if(dir.includes(f)){const d=JSON.parse(fs.readFileSync(W+'case-data/'+f,'utf8'));return {raw:d}}return null};
module.exports={C,load,sh};
if(require.main===module){const miss=C.slice(0,491).filter(c=>!load(c.key));console.log('not found',miss.map(c=>c.id+c.key+c.title));console.log('title differs',C.slice(0,491).filter(c=>{const l=load(c.key);return l?.title&&l.title!==c.title}).length);
 const x=C.find(c=>c.source==='집필'),l=load(x.key);console.log(x.key,Object.keys(l.raw),JSON.stringify(l.raw).slice(0,1800));const y=C[0];console.log(JSON.stringify(load(y.key).raw).slice(0,1500))}
