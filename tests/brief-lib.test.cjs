/* The case brief rules: all eight lines, length budgets, no leftover markers, nothing extra. Run: node tests/brief-lib.test.cjs */
'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const {KEYS,BUDGET,briefErrors}=require('./brief-lib.cjs');
const ok=Object.fromEntries(KEYS.map(k=>[k,'가'.repeat(Math.min(10,BUDGET[k]))]));
assert.deepEqual(briefErrors(ok),[]);
assert.ok(briefErrors({...ok,who:''}).some(m=>/who/.test(m)),'an empty line is refused');
assert.ok(briefErrors({...ok,what:'가'.repeat(BUDGET.what+1)}).some(m=>/최대/.test(m)),'over budget is refused');
assert.ok(briefErrors({...ok,how:'확인 필요'}).length&&briefErrors({...ok,why:'이유…'}).length,'markers and ellipses are refused');
assert.ok(briefErrors({...ok,when:'a\nb'}).length,'no line breaks');
assert.ok(briefErrors({...ok,extra:'x'}).length&&briefErrors(null).length&&briefErrors([]).length);
/* every authored brief in the pool passes, and every sheet in the pool is checked by world-sheets.test.cjs the same way */
const DIR=path.join(__dirname,'..','world-sheets','cases');let n=0;
if(fs.existsSync(DIR))for(const f of fs.readdirSync(DIR).filter(f=>f.endsWith('.json'))){const b=JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8')).card?.brief;if(b){n++;assert.deepEqual(briefErrors(b),[],f)}}
console.log(`PASS case brief rules · ${n} authored brief(s) in the pool pass`);
