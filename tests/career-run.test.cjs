/* v14.0 rules of the run: grade, streak, steps, who comes back, the turned life. Run: node tests/career-run.test.cjs */
const a=require('node:assert/strict'),R=require('../career_run.js');
// a verdict is judged against what happened
a.equal(R.match(1,'did'),'right');a.equal(R.match(-1,'did'),'wrong');a.equal(R.match(.5,'did'),'part');a.equal(R.match(-1,'didnt'),'right');a.equal(R.match(.5,'didnt'),'wrong');
a.equal(R.match(.5,'reason',false),'right');a.equal(R.match(-1,'reason',true),'right');a.equal(R.match(1,'reason',true),'wrong');
const g=x=>R.grade({truth:'did',side:1,...x});
a.equal(g({skill:80}),'S');a.equal(g({skill:50}),'A');a.equal(g({side:.5}),'B');
a.equal(g({side:-1}),'F');a.equal(g({side:-1,supported:true,missed:1}),'F','something was left unasked');a.equal(g({side:-1,supported:true,missed:0}),'C','everything asked and the record still misled: not an 오판');
// right verdicts in a row fill the bar faster; a wrong one ends the row; the record's limit does not
const r=R.fresh(),x=[];for(const k of 'AAAA')x.push(R.advance(r,k));a.equal(r.streak,4);a.ok(x.some(v=>v.up));for(const v of x)a.ok(v.to.p>=0&&v.to.p<1);
R.advance(r,'C');a.equal(r.streak,4);R.advance(r,'F');a.equal(r.streak,0);a.equal(r.best,4);a.equal(r.last.length,6);
const gain=(n,o)=>{const q=R.fresh();q.streak=n;q.step=9;R.advance(q,'A',o);return q.xp};a.ok(gain(3)>gain(0));a.ok(gain(0,{special:true})>gain(0));a.ok(gain(0,{rate:.85})<gain(0));
// a 370-case career keeps climbing and never runs out of names
const L=R.fresh();for(let i=0;i<370;i++)R.advance(L,'SABACF'[i%6]);a.ok(L.step>12&&L.step<60,'step '+L.step);for(let i=1;i<=L.step+2;i++)a.ok(R.stepName(i)&&!/undefined/.test(R.stepName(i)));
// who comes back
const e=o=>R.echoKind({crim:true,side:1,right:'right',a:true,b:true,roll:0,...o});
a.equal(e({right:'wrong'}),'letter');a.equal(e({right:'wrong',side:-1}),'again');a.equal(e({}),'victim');a.equal(e({death:true}),'family');a.equal(e({side:-1}),'freed');a.equal(e({roll:.9}),null);a.equal(e({right:'part'}),null);
a.equal(e({crim:false,right:'wrong',side:-1,a:false}),null,'an institution does not come to the door');
// the turned life
a.match(R.fate({crim:true,side:1,m:'wrong',z:{type:'prison',months:78}}).s,/하지 않은 일로 6년 6개월 동안/);a.equal(R.fate({crim:false,side:1,m:'wrong'}).k,'B');a.ok(!/누명/.test(R.fate({crim:true,side:-1,m:'part'}).s),'half of it was true: no false charge was cleared');
for(const crim of [true,false])for(const side of [1,.5,-1])for(const m of ['right','part','wrong'])for(const type of ['prison','suspend','fine','life','death','none'])a.ok(R.fate({crim,side,m,z:{type,months:12}}).s.length>5);
// one of three at each step: never one already full, none left at the end
const have={};let picks=0;for(;;){const d=R.draw(have,picks);if(!d.length)break;a.equal(new Set(d).size,d.length);for(const k of d)a.ok((have[k]||0)<R.POWERS[k].max);have[d[0]]=(have[d[0]]||0)+1;picks++}
a.equal(picks,Object.values(R.POWERS).reduce((n,p)=>n+p.max,0));
const st=R.fresh();st.streak=3;R.advance(st,'F',{steady:true});a.equal(st.streak,3);
console.log('career-run tests passed');
