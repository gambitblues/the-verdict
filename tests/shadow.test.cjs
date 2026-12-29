/* v16.10.1 a name used before it is made, in the same block, stops a button half way without a word (month.js pickWith did, for months: the day was
 * spent, nothing was learned). Read by the TypeScript checker, which is on the machine and not in the game. Run: node tests/shadow.test.cjs */
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');let ts;for(const p of ['typescript',path.join(execSync('npm root -g').toString().trim(),'typescript')])try{ts??=require(p)}catch{}
if(!ts){console.log('SKIPPED: no typescript on this machine');process.exit(0)}
const R=path.join(__dirname,'..'),files=fs.readdirSync(R).filter(f=>f.endsWith('.js')&&!/^(curated_cases|world_sheets|advanced_)/.test(f)),bad=[];
for(const f of files){const p=ts.createProgram([path.join(R,f)],{allowJs:true,checkJs:true,noEmit:true,noLib:true,noResolve:true,target:99,types:[]});for(const d of p.getSemanticDiagnostics(p.getSourceFile(path.join(R,f))))if([2448,2588,2451,2300].includes(d.code))bad.push(`${f}:${d.file.getLineAndCharacterOfPosition(d.start).line+1} ${ts.flattenDiagnosticMessageText(d.messageText,' ')}`)}
if(bad.length){console.log(bad.join('\n'));process.exit(1)}console.log('shadow tests passed · '+files.length+' files');
