/* THE VERDICT v13.5 — court news, written when it happens (planner: "진행 흐름에 맞게, 너무 길지 않게, 팩트만").
 * One pure function turns what has been SAID and DECIDED in open court so far into short reports. No forecast, no praise,
 * no blame, nothing hidden: the input is the court record the player already saw. world_feed.js keeps each report as it
 * was first published, so a printed article never changes. Tested in tests/court-press.test.cjs. */
(root=>{
'use strict';
const jong=w=>{const c=String(w).replace(/\s*\([^)]*\)\s*$/,'').replace(/[’'"”)\]\s]+$/,'').slice(-1).charCodeAt(0);return c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28:/[0136-8LMNR]$/i.test(String(w).trim())?1:0};
const J={은:'는',이:'가',을:'를',과:'와'};
const P=(w,p)=>p==='으로'?w+(jong(w)&&jong(w)!==8?'으로':'로'):w+(jong(w)?p:J[p]);
const end=x=>{x=String(x||'').trim();return !x||/[.!?]$/.test(x)?x:x+'.'};
const MAXQ=46;
const brief=t=>String(t).replace(/\s*\([^)]*\)\s*$/,'');   // an exhibit's name without its note in brackets
const side=w=>String(w).replace(/\s*쪽$/,'');
/* what a witness said about the case, not who they are */
const INTRO=/사이는 아닙|사이가 아닙|아는 사이|^[^.!?]{0,24}(입니다|이에요|예요)[.]?$/;
const telling=L=>{const T=L.filter(v=>!INTRO.test(String(v.text||'').trim())&&String(v.text||'').trim().length>7);return T.at(-1)||null};
const said=(who,x)=>{x=String(x||'').trim().replace(/^(검사|검찰|원고|피고)는\s+/,'');return x?`${who} 쪽: ${x}`:''};
/* a quotation is what the witness said, from its beginning, stopped at the end of a clause — never glued together */
function quote(text){
 const s=String(text||'').replace(/\s+/g,' ').trim().replace(/^["“]|["”]$/g,'');if(!s)return '';
 let out='';for(const part of s.split(/(?<=[.!?])\s+/)){if(out&&(out+' '+part).length>MAXQ)break;out=out?out+' '+part:part}
 out=out.replace(/[.]$/,'');if(out.length<=MAXQ)return out;
 const cut=out.slice(0,MAXQ).replace(/\s+\S*$/,'');return cut+'…';
}
const list=L=>L.length>2?`${L.slice(0,2).join(', ')} 등 ${L.length}건`:L.join(', ');
/* x: {name, kind:'criminal'|'civil'|'decision', accused, plaintiff, charge, claim, claimA, claimB, startedAt, session(n), next, ready,
 *     log:[{day,kind,text,at}] oldest first, heard:[{day,who,role,text}], final:{at,label,sentence,demand,basis:[…],judge,ending}} */
function reports(x){
 const out=[],crim=x.kind==='criminal',add=(key,at,frame,title,body)=>out.push({key,at,frame,title,body:body.filter(Boolean).map(end).join(' ')});
 if(x.startedAt)add('start',x.startedAt,crim?'기소':'재판 시작',crim?`${x.name}, 재판에 넘겨져`:`${x.name}, 법정으로`,
  [crim?`${P(x.accused,'이')} ${x.charge?x.charge+' 혐의로 ':''}재판을 받는다`:x.kind==='decision'?`${P(x.plaintiff,'이')} 법원에 판단을 구했다`:`${P(x.plaintiff,'이')} 법원에 ${x.claim?x.claim+'을 ':''}청구했다`,said(crim?'검찰':'원고',x.claimA),said(crim?'변호인':'피고',x.claimB)]);
 const days={};for(const l of x.log||[])(days[l.day]??=[]).push(l);
 const seen={};
 for(const l of x.log||[]){
  const n=l.day,S=x.session(n),h=(x.heard||[]).filter(v=>v.day===n);
  if(l.kind==='번복'){
   const who=(x.heard||[]).find(v=>l.text.startsWith(v.who)),q=who&&h.filter(v=>v.who===who.who).at(-1);
   if(who&&!seen['flip'+who.who]){seen['flip'+who.who]=1;add(`flip:${n}:${who.who}`,l.at,'속보',`${who.who}, 법정에서 말을 바꿨다`,[`${x.name} ${S.replace(/^제/,'')}에서 ${who.role} ${P(who.who,'이')} 앞서 한 말을 바꿨다`,q&&quote(q.text)?`"${quote(q.text)}"라고 말했다`:''])}
  }else if(l.kind==='새 증거'){
   const m=/^(.+?) · (.+) 제출$/.exec(l.text)||/^(.+?)[이가] 새 증거를 제출했다: (.+)$/.exec(l.text);
   if(m&&!seen['new'+m[2]]){seen['new'+m[2]]=1;add(`new:${n}:${m[2]}`,l.at,'속보',`새 증거 '${brief(m[2])}' 나와`,[`${x.name} ${S.replace(/^제/,'')}에서 ${P(side(m[1]),'이')} '${brief(m[2])}'${P(brief(m[2]),'을').slice(brief(m[2]).length)} 냈다`])}
  }else if(l.kind==='기일'){
   const D=days[n],used=[],outs=[],last={};
   for(const e of D)if(e.kind==='증거'){const m=/^(.+): (쓴다|조건 붙여 쓴다|뺀다)$/.exec(e.text);if(m)last[m[1]]=m[2]}
   for(const [t,d] of Object.entries(last))(d==='뺀다'?outs:used).push(`'${brief(t)}'`);
   const flip=D.find(e=>e.kind==='번복'),face=D.find(e=>e.kind==='대질'),fresh=D.find(e=>e.kind==='새 증거'),witness=flip&&h.filter(v=>flip.text.startsWith(v.who)).at(-1)||telling(h);
   const lead=flip&&witness?`${witness.who} 진술 번복`:face?'증인끼리 맞섰다':outs.length?`${outs[0]} 증거에서 빠져`:fresh?'새 증거 나와':witness?`${witness.who} 증언`:used.length?`${used[0]} 증거 채택`:'심리 열려';
   const decided=[used.length?`${P(list(used),'을')} 증거로 쓰기로 했다`:'',outs.length?`${P(list(outs),'을')} 증거에서 뺐다`:''].filter(Boolean);
   add(`day:${n}`,l.at+1,S.replace(/^제/,''),`${x.name}, ${lead}`,[
    face?`증인 두 사람이 마주 앉아 서로의 말을 확인했다`:'',
    witness&&quote(witness.text)?`${witness.role} ${P(witness.who,'은')} "${quote(witness.text)}"라고 말했다`:`${P(S,'이')} 열렸다`,
    decided.length===2?`재판부는 ${decided[0].replace(/했다$/,'하고')} ${decided[1]}`:decided[0]?`재판부는 ${decided[0]}`:'']);
  }
 }
 const f=x.final;
 if(f){
  add('verdict',f.at+2,'선고',`${x.name}, ${crim?`${f.sentence||f.label} 선고`:f.sentence?`${f.sentence} 지급 판결`:f.label}`,[
   crim&&f.sentence?`${f.judge} 재판장은 ${x.accused}에게 ${P(f.sentence,'을')} 선고했다`:`${f.judge} 재판장은 '${f.label}'${P(f.label,'으로').slice(f.label.length)} 판결했다${f.sentence?`. 인정된 금액은 ${f.sentence}이다`:''}`,
   crim&&f.demand?`검찰은 ${P(f.demand,'을')} 구형했다`:'',
   f.basis?.length?`판결 근거로 ${P(list(f.basis.map(b=>`'${b}'`)),'을')} 들었다`:'']);
  if(f.ending)add('later',f.at+45*60000,'그 후',`${x.name}, 그 후`,[f.ending]);
 }
 return out;
}
const api={reports,quote,P};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.VerdictCourtPress=api;
})(typeof window!=='undefined'?window:globalThis);
