/* court_press.js: news written as the trial goes. Run: node tests/court-press.test.cjs */
'use strict';
const assert=require('node:assert/strict'),{reports,quote,P}=require('../court_press.js');
const base={name:'깨진 병',kind:'criminal',accused:'최정훈(38세)',plaintiff:'최정훈(38세)',charge:'특수상해',claimA:'검사는 최정훈이 병을 휘둘렀다고 본다.',claimB:'최정훈은 넘어져 베인 것이라고 다툰다.',startedAt:1000,session:n=>`제${n}회 공판`,log:[],heard:[]};
const L=(day,kind,text,at)=>({day,kind,text,at}),keys=r=>r.map(a=>a.key);
// nothing has happened yet: only the start; no forecast
let r=reports(base);assert.deepEqual(keys(r),['start']);assert.equal(r[0].body,'최정훈(38세)이 특수상해 혐의로 재판을 받는다. 검찰 쪽: 최정훈이 병을 휘둘렀다고 본다. 변호인 쪽: 최정훈은 넘어져 베인 것이라고 다툰다.');
// a hearing in progress reports only what has just happened; the day's story waits for its end
const heard=[{day:1,who:'이서연',role:'노래방 사장',text:'계산대에 있었습니다. 병을 든 손은 못 봤습니다.'},{day:1,who:'김은숙',role:'감정의',text:'상처 감정의입니다. 사건 사람들과 따로 아는 사이는 아닙니다'}];
const log=[L(1,'개정','제1회 공판 개정',2000),L(1,'새 증거','피고 측 · 센터 보고서 (음향기기 끈 상태) 제출',2100),L(1,'번복','이서연이 앞서 한 말을 바꾸기 시작했다',2200)];
r=reports({...base,heard,log});assert.deepEqual(keys(r),['start','new:1:센터 보고서 (음향기기 끈 상태)','flip:1:이서연']);
assert.equal(r[1].body,"깨진 병 1회 공판에서 피고 측이 '센터 보고서'를 냈다.");assert.match(r[2].title,/이서연, 법정에서 말을 바꿨다/);assert.match(r[2].body,/"계산대에 있었습니다\. 병을 든 손은 못 봤습니다"라고 말했다\.$/);
// the end of the day: what was said and decided (the last decision on each exhibit counts)
const day=[...log,L(1,'증거','112 녹음: 뺀다',2300),L(1,'증거','112 녹음: 쓴다',2400),L(1,'증거','감정서: 뺀다',2500),L(1,'기일','제1회 공판 종료',2600)];
r=reports({...base,heard,log:day});const d=r.find(a=>a.key==='day:1');
assert.equal(d.frame,'1회 공판');assert.equal(d.title,'깨진 병, 이서연 진술 번복');assert.match(d.body,/재판부는 '112 녹음'을 증거로 쓰기로 하고 '감정서'를 증거에서 뺐다\.$/);
// a self-introduction is not news
r=reports({...base,heard:[heard[1]],log:[L(1,'기일','종료',9)]});assert.ok(!/감정의입니다/.test(r.at(-1).body));assert.equal(r.at(-1).body,'제1회 공판이 열렸다.');
// verdict: facts only; the life afterwards comes later
r=reports({...base,final:{at:5000,label:'유죄',sentence:'징역 3년',demand:'징역 4년',judge:'김하늘',basis:['112 녹음'],ending:'최정훈은 가게를 접었다.'}});
assert.equal(r.find(a=>a.key==='verdict').title,'깨진 병, 징역 3년 선고');assert.equal(r.find(a=>a.key==='verdict').body,"김하늘 재판장은 최정훈(38세)에게 징역 3년을 선고했다. 검찰은 징역 4년을 구형했다. 판결 근거로 '112 녹음'을 들었다.");
assert.ok(r.find(a=>a.key==='later').at>5000+30*60000);
const civil=reports({...base,kind:'civil',charge:'',claim:'800만 원',final:{at:1,label:'원고 승소',sentence:'800만 원',judge:'김하늘',basis:[]}});assert.match(civil[0].body,/800만 원을 청구했다/);assert.equal(civil.at(-1).title,'깨진 병, 800만 원 지급 판결');
// short, no opinion words, no broken particles; long quotes stop at a word
const all=[...reports({...base,heard,log:day}),...r,...civil];for(const a of all){assert.ok(a.body.length<=190,a.body);assert.ok(!/전망|비판|호평|아쉽|의문이다|평가를 받|undefined|\{|세\)가/.test(a.title+a.body),a.body)}
assert.ok(quote('가'.repeat(20)+' '+'나'.repeat(40)).length<=47);assert.equal(P('800만 원','을'),'800만 원을');
console.log('PASS court press · written as it happens, facts only, short');
