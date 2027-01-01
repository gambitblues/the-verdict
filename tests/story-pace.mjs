/* v15.8 the story pipeline (planner, 2026-12-27: "전체적 스토리라인 밸런스랑 파이프라인 잘 짜야겠다").
 * Whole careers are pressed through on the real screens, month by month, and every scene that asks for a choice is written down:
 * when it came, what kind it was, whether it had been read before. The gates say what a life may not be: empty for a season, one long
 * silence in the main thread, the same scene again and again, everything at once.
 *   node tests/story-pace.mjs            gates (exit 1 when one breaks)
 *   node tests/story-pace.mjs --write    the same, and docs/STORY_PACE.md
 *   node tests/story-pace.mjs --log      every scene of the first life */
import {chromium} from 'playwright';import http from 'node:http';import {readFile,writeFile} from 'node:fs/promises';import path from 'node:path';
const base=process.cwd(),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp'};
const srv=http.createServer(async(q,r)=>{const f=path.join(base,decodeURI(q.url.split('?')[0]).replace(/\/$/,'/index.html'));try{const c=await readFile(f);r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(c)}catch{r.writeHead(404);r.end()}});await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const b=await chromium.launch(),errs=[];
/* four people: alone with the work · somebody who loves and has a child · somebody who says yes to everything · whoever */
const WHO={일만:{love:0,yes:0},'사랑하고 키우는':{love:1,yes:0},'다 받는':{love:0,yes:1},아무거나:{love:.5,yes:.5},'검사로 사는':{love:0,yes:0,job:'pros'},'사무실을 연':{love:1,yes:0,job:'solo'}};
async function life(name,who,seed){const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(name+' '+e.stack.slice(0,400)));
 await p.addInitScript(()=>{try{localStorage.setItem('court_start','judge')}catch{}});await p.goto(`http://127.0.0.1:${srv.address().port}/`,{waitUntil:'networkidle'});await p.locator('#profile-continue').click();await p.locator('#playerName').fill('한결');await p.locator('[data-action="start"]').last().click();await p.waitForFunction(()=>typeof S!=='undefined'&&S.legalWorld?.firstFour===true);
 await p.evaluate(({who,seed})=>{let h=seed*2654435761>>>0;window.R=()=>{h=Math.imul(h^h>>>15,2246822507)>>>0;h=Math.imul(h^h>>>13,3266489909)>>>0;return ((h^h>>>16)>>>0)/4294967296};window.LOG=[];window.WRONG=[];
  S.run={n:1,xp:1,step:1,streak:1,best:1,last:['A'],count:{A:1}};S.cash=3000;VerdictMonth.home();if(who.job){VerdictDestiny.state();S.turn.f.job=who.job==='pros'?2:4;VerdictWorkPlay.begin(who.job)}if(who.love===1||who.love===.5&&R()<.5)Object.assign(S.turn.f,{lover:'yeoreum',married:1,love:9});S.turn.f.uni=seed%4;S.turn.f.gpa=3.5;ui.modal=null;render();},{who,seed});
 let last=-1,still=0;const out={beats:[],end:null};
 for(let g=0;g<4000;g++){const x=await p.evaluate(who=>{const t0=performance.now(),live=(s,r=document)=>[...r.querySelectorAll(s)].filter(e=>!e.disabled);let n=0;
   while(performance.now()-t0<900&&n++<80){if(S.ended||S.turn.m>=478)return {done:1,m:S.turn.m,ended:!!S.ended};
    const m=document.querySelector('#modal-root .modal');if(m){
      /* what a scene may not say in the life it is told in: read off every window, answers too */
      const say=m.innerText;if(say!==window.SAID){window.SAID=say;const f=S.turn.f,k=S.turn.k||{},w=S.turn.l,yr=2012+(S.turn.m+2)/12,no=(c,r)=>{const h=say.match(r);if(h)WRONG.push(c+' ('+Math.floor(yr)+') '+say.slice(Math.max(0,h.index-40),h.index+50).replace(/\s+/g,' '))};
        const live=who=>new RegExp(who+'(가|는|에게|한테)[^.]{0,30}(말했|말합|물었|묻습|전화했|전화를 (걸|했)|왔습|웃었|웃습|보냈|울었|기다립)');
        if(k.momGone&&!/수첩|그때|예전|사진첩|돌아가/.test(say))no('엄마',live('엄마'));if(!window.VerdictParents?.dadHere()&&!/수첩|그때|예전|사진첩|돌아가/.test(say))no('아빠',live('아빠'));
        no('공소청',/공소청|중대범죄수사청/);if(!f.married&&!w?.wed)no('결혼 안 함',/우리도 아이를 키워 볼까/);if(yr>=2036)no('옛 물건',/새 프로그램이 3초/);no('빈칸',/undefined|NaN|\{[A-Z]/)}const o=live('.qk-opt,.wg-odds button',m),lead=(m.querySelector('.fi-lead')?.innerText||'').trim(),a=o[0]?.dataset.action||'';
      if(o.length&&lead&&!(LOG.at(-1)?.[0]===S.turn.m&&LOG.at(-1)[3]===lead.slice(0,60)))LOG.push([S.turn.m,a,m.querySelector('h2')?.innerText||'',lead.slice(0,60),m.querySelectorAll('.qk-opt,.wg-odds button').length]);
      /* v20 the long case: the clock table and the two teams are not answered by pressing the first button */if(m.querySelector('.lc-line:not(:disabled)')){m.querySelector('[data-k="b"]').click();document.querySelector('#modal-root [data-k="d"]')?.click();continue}if(m.querySelector('.lc-team')&&!live('[data-action="lcSend"]',m).length){m.querySelectorAll('.lc-team button')[0].click();document.querySelectorAll('#modal-root .lc-team button')[2].click();continue}
      let e;if(o.length){e=a==='lvEndYes'?o.at(-1):o[Math.floor(R()*o.length)];if(a==='dsPick'&&who.yes===0){e=o.find(q=>!/사표|법복을 벗/.test(q.innerText))||e}if(/lvIntro|lvAsk/.test(a)&&!who.love)e=o.at(-1)}
      else e=live('.btn.primary',m)[0]||live('.qk-close:not([data-action="lvEnd"])',m).at(-1)||live('.btn,button[data-action]',m)[0];if(!e)return {stuck:m.innerText.slice(0,160)};e.click();continue}
    const s=S.turn;s.st.stress=Math.min(s.st.stress,60);if(s.hp!==undefined)s.hp=Math.max(60,s.hp);S.cash=Math.max(S.cash,500);
    /* a verdict a season, the ordinary hit rate; a married one keeps an evening */
    if(s.m%3===0&&window.LASTM!==s.m){window.LASTM=s.m;S.run.n++;S.run.xp=(S.run.xp||0)+2;for(const k of ['insight','law','heart','fame'])s.st[k]=Math.min(72,s.st[k]+(s.m%12?0:1));window.VerdictLove?.touch?.();const w=R(),k=w<.35?'did':w<.55?'free':w<.68?'jail':w<.8?'loose':w<.92?'cr':'cw';window.VerdictAgain?.keep({k,h:R()<.5?'v':'',n:'김이박최정강조윤장임한오서신권황안송류홍'[(window.NN=(window.NN||0)+1)%20]+['도현','서연','민재','유진','하늘','지후','예린'][NN%7],t:['돌아온 한 사람','열린 창문','사라진 장부'][Math.floor(R()*3)],j:S.turn.d?.out?.k||'judge',o:['jail','did'].includes(k)?Math.floor(R()*90):0,b:'가게 영수증'})}
    if(ui.tab!=='courtList'){changeTab('courtList')}const q=live('[data-action="taleOpen"],[data-action="dsNext"]')[0]||live('[data-action="monthNext"],[data-action="dsYear"]')[0];if(!q)return {stuck:'no way on: '+document.querySelector('#app,main,body').innerText.slice(0,200)};q.click()}
   return {m:S.turn.m,n}},who);
  if(x.stuck){errs.push(name+': '+x.stuck);break}if(x.done){out.end=x;break}if(x.m===last){if((still+=x.n)>1200){errs.push(name+' stands still at '+x.m+': '+await p.evaluate(()=>document.querySelector('#modal-root')?.innerText.slice(0,200)));break}}else{still=0;last=x.m}}
 out.beats=await p.evaluate(()=>LOG);out.wrong=await p.evaluate(()=>WRONG);out.out=await p.evaluate(()=>S.turn.d?.out?.k||null);out.bad=await p.evaluate(()=>LOG.filter(x=>S.turn.d?.out&&!S.turn.d.left&&/판사님|집무실|법복/.test(x[3])).map(x=>x[3]));await p.close();return out}
const kind=a=>/^cs/.test(a)?'위기':/^ts/.test(a)?'출신과 선배':/^gr/.test(a)?'성장':a==='ciPhoto'||a==='mkQuarters'?'해마다 하는 일':a==='talePick'?'큰 줄거리':/^ds/.test(a)?'유혹과 자리':/^lv/.test(a)?'사랑과 집':/^wg/.test(a)?'시대 내기':/^(kn|bd|fk)/.test(a)?'내 사람들':/^bk/.test(a)?'계산서':/^mk/.test(a)?'거리와 돈':/^ci(Child|Name|Baby|Mom|Pet)/.test(a)?'가족':/^ci/.test(a)?'사람들':/^(fork|se)/.test(a)?'결산 갈림길':'그 밖('+a+')';
try{const L=await Promise.all(Object.entries(WHO).map(async([n,w],i)=>[n,await life(n,w,i+3)]));
 if(errs.length)throw Error(errs.slice(0,3).join('\n'));
 if(process.argv.includes('--again'))for(const [n,l] of L){const c={};for(const x of l.beats)c[x[1]+' '+x[3]]=(c[x[1]+' '+x[3]]||0)+1;console.log(n,Object.entries(c).filter(e=>e[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,14).map(e=>e[1]+'× '+e[0].slice(0,44)).join('\n   '))}
 if(process.argv.includes('--log'))for(const x of L[1][1].beats)console.log(x.join(' | '));
 const G=[],gate=(n,ok,v)=>G.push([n,!!ok,v]),rows=[],yr=m=>2012+Math.floor((m+2)/12);
 const T=L.map(([n,l])=>{const B=l.beats.filter(x=>!/결산|시대|해마다/.test(kind(x[1]))),end=l.end.m,main=B.filter(x=>kind(x[1])==='큰 줄거리').map(x=>x[0]),gaps=a=>{let g=[0,0],p=0;for(const m of [...a,end]){if(m-p>g[0])g=[m-p,p];p=m}return g},per=Array(Math.ceil(end/12)).fill(0);for(const x of B)per[Math.min(per.length-1,Math.floor(x[0]/12))]++;
  const seen={};for(const x of B)seen[x[3]]=(seen[x[3]]||0)+1;const top=Object.entries(seen).sort((a,b)=>b[1]-a[1])[0],again=B.length-Object.keys(seen).length,k={};for(const x of l.beats)k[kind(x[1])]=(k[kind(x[1])]||0)+1;const third=[0,1,2].map(i=>B.filter(x=>Math.min(2,Math.floor(x[0]/(end/3)))===i).length);
  return {n,end,B,main,gap:gaps(B.map(x=>x[0])),mainGap:gaps(main),per,top,again,k,third,two:[...new Set(l.beats.filter(x=>x[4]<3).map(x=>x[1]+' '+x[2]))],out:l.out}});
 const J=T.filter(t=>!t.out);gate('조용한 때가 있어도 여덟 달을 넘지 않는다 (법원 밖에서는 열 달)',T.every(t=>t.gap[0]<=(t.out?10:8)),T.map(t=>`${t.gap[0]}달(${yr(t.gap[1])})`).join(' · '));
 gate('큰 줄거리가 4년 넘게 끊기지 않는다',J.every(t=>t.mainGap[0]<=48),T.map(t=>`${t.mainGap[0]}달(${yr(t.mainGap[1])})`).join(' · '));
 gate('어느 해도 비지 않는다 (해마다 둘 넘게)',T.every(t=>t.per.slice(0,-1).every(n=>n>=(t.out?1:2))),T.map(t=>Math.min(...t.per.slice(0,-1))+'~'+Math.max(...t.per)).join(' · '));
 gate('끝으로 갈수록 말라 가지 않는다 (마지막 3분의 1이 처음의 절반 넘게, 법원 밖에서는 4할)',T.every(t=>t.third[2]>=t.third[0]*(t.out?.4:.5)),T.map(t=>t.third.join('/')).join(' · '));
 gate('마지막 다섯 해에도 해마다 새 일이 있다 (넉 달에 하나 넘게)',T.every(t=>t.per.slice(-6,-1).reduce((a,n)=>a+n,0)>=15),T.map(t=>t.per.slice(-6,-1).join(' ')).join(' · '));
 gate('읽은 장면을 또 읽는 일은 열에 셋 아래',T.every(t=>t.again/t.B.length<.3),T.map(t=>Math.round(t.again/t.B.length*100)+'%').join(' · '));
 gate('같은 장면은 평생 세 번까지',T.every(t=>t.top[1]<=3),T.map(t=>`${t.top[1]}× ${t.top[0].slice(0,18)}`).join(' · '));
 gate('판사가 아닌 사람을 판사라고 부르지 않는다',L.every(([,l])=>!l.bad.length),L.flatMap(([,l])=>l.bad).slice(0,3).join(' / ')||'없음');
 gate('지금 사는 모습과 어긋나는 장면이 없다 (떠난 부모님·결혼·사라진 기관)',L.every(([,l])=>!l.wrong.length),L.flatMap(([,l])=>l.wrong).slice(0,12).join(' / ')||'없음');
 const kinds=[...new Set(T.flatMap(t=>Object.keys(t.k)))],table=`| 사람 | ${kinds.join(' | ')} | 모두 | 해마다 |\n|---|${kinds.map(()=>'---').join('|')}|---|---|\n${T.map(t=>`| ${t.n}${t.out?' ('+t.out+')':''} | ${kinds.map(k=>t.k[k]||0).join(' | ')} | ${t.B.length} | ${t.per.join(' ')} |`).join('\n')}`,gates=G.map(([n,ok,v])=>`- ${ok?'✓':'✗'} ${n} — ${v}`).join('\n');
 console.log(table+'\n\n'+gates);console.log('\nscenes with fewer than three ways: '+[...new Set(T.flatMap(t=>t.two))].join(' · '));
 if(process.argv.includes('--write'))await writeFile('docs/STORY_PACE.md',`# 이야기 흐름표\n\n\`node tests/story-pace.mjs --write\`가 만든다. 손으로 고치지 않는다. 네 사람이 판사 40년을 실제 화면으로 눌러 산 결과.\n\n${table}\n\n## 지켜야 하는 선\n${gates}\n`);
 if(G.some(g=>!g[1]))process.exitCode=1;else console.log('story pace passed');
}catch(e){console.error(String(e.message).slice(0,1500));process.exitCode=1}finally{await b.close();srv.close()}
