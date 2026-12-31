/* THE VERDICT v13.5 — how the courtroom feels. Presentation only: reads nothing hidden, changes no save, no result.
 * Built from the prompts on gamedev-cheatsheet.com that fit a game of papers and people (docs/GAME_FEEL.md):
 *  hit stop · trauma² screen shake on smooth seeded noise · particle emitter from a fixed pool · squash & stretch ·
 *  easing · delta time (clamped) · a double-tap guard so one tap never answers two scenes.
 * A scene asks for an effect with <i data-juice="flip" hidden></i> in its body; it plays once, when that scene first appears
 * (the game redraws often). Off with the 효과 chip or the phone's reduced-motion setting: then nothing here runs. */
(()=>{
'use strict';
const still=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const off=()=>{try{return localStorage.getItem('verdict_fx')==='off'}catch{return false}};
const on=()=>!still?.matches&&!off();

/* Presentation settings are local to this device, separate from player saves. */
const QUALITY_PRESETS={
 low:{label:'저사양',dpr:1,particles:0,blur:0,texture:false,reflections:false},
 medium:{label:'일반',dpr:1.5,particles:54,blur:4,texture:true,reflections:false},
 high:{label:'고화질',dpr:2,particles:90,blur:8,texture:true,reflections:true}
};
const screenRoot=document.documentElement,qualityKey='verdict_quality';
let quality='medium',clockTimer;
function applyQuality(value){
 quality=Object.hasOwn(QUALITY_PRESETS,value)?value:'medium';
 const mode=QUALITY_PRESETS[quality];
 screenRoot.dataset.quality=quality;
 screenRoot.toggleAttribute('data-texture',mode.texture);
 screenRoot.toggleAttribute('data-reflections',mode.reflections);
 screenRoot.style.setProperty('--scene-blur',mode.blur+'px');
}
function readQuality(){
 try{return localStorage.getItem(qualityKey)}catch{return null}
}
function updateLight(){
 clearTimeout(clockTimer);
 if(document.hidden)return;
 const now=new Date(),h=now.getHours();
 screenRoot.dataset.light=h<6||h>=20?'night':h<10?'morning':h<17?'day':'sunset';
 now.setHours(h+1,0,0,0);
 clockTimer=setTimeout(updateLight,Math.max(1000,now.getTime()-Date.now()));
}
applyQuality(readQuality());
updateLight();
document.addEventListener('visibilitychange',updateLight);
const qualityControl=()=>`<label class="scene-quality">그래픽 품질<select aria-label="그래픽 품질" data-quality-picker>
 ${Object.entries(QUALITY_PRESETS).map(([id,p])=>`<option value="${id}" ${id===quality?'selected':''}>${p.label}</option>`).join('')}
 </select></label>`;
document.addEventListener('change',e=>{
 if(!e.target.matches?.('[data-quality-picker]'))return;
 stopFeedback();
 applyQuality(e.target.value);
 try{localStorage.setItem(qualityKey,quality)}catch{}
});
function atmosphere(month){
 const season=month>=3&&month<=5?'spring':month>=6&&month<=8?'summer':month>=9&&month<=11?'autumn':'winter';
 return `<i aria-hidden="true" class="scene-air" data-season="${season}"></i>`
}

/* ---------- smooth seeded noise (value noise, -1..1) ---------- */
const hash=n=>{let h=Math.imul(n^0x9e3779b9,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return ((h^h>>>16)>>>0)/4294967295*2-1};
const noise=(seed,t)=>{const i=Math.floor(t),f=t-i,u=f*f*(3-2*f);return hash(seed+i)*(1-u)+hash(seed+i+1)*u};

/* ---------- one clock for shake and particles; it sleeps when nothing moves ---------- */
const MAX=90,pool=Array.from({length:MAX},()=>({life:0}));let next=0,cv=null,g=null,raf=0,then=0,time=0,trauma=0,shaken=null;
const COLOR={red:['#b5341f','#cc4530','#8f2413'],paper:['#fffcf4','#efe5cd','#d9c8a4'],brass:['#d9b36a','#f0d498','#9a7430']};
/* the thing that shakes is always moved from its own resting place, never from where the last frame left it */
const target=()=>document.querySelector('#modal-root .modal')||(document.querySelector('.t4-sheet-veil')?null:document.querySelector('.t4-page'));
function rest(){if(shaken){shaken.style.translate='';shaken.style.rotate='';shaken=null}}
function stopFeedback(){
 if(raf)cancelAnimationFrame(raf);
 raf=trauma=0;rest();
 for(const p of pool)p.life=0;
 cv?.remove();cv=g=null
}
still?.addEventListener?.('change',()=>{if(still.matches)stopFeedback()});
function wake(){if(!raf){then=performance.now();raf=requestAnimationFrame(frame)}}
function frame(now){
 raf=0;const dt=Math.min(.05,Math.max(0,(now-then)/1000));then=now;time+=dt;
 trauma=Math.max(0,trauma-dt*1.4);
 const el=trauma>0?target():null;if(shaken&&shaken!==el)rest();
 if(el){const k=trauma*trauma;shaken=el;el.style.translate=`${(noise(11,time*22)*11*k).toFixed(2)}px ${(noise(97,time*22)*9*k).toFixed(2)}px`;el.style.rotate=`${(noise(53,time*18)*1.1*k).toFixed(3)}deg`}
 else rest();
 let live=0;
 if(g){g.clearRect(0,0,cv.width,cv.height);
  for(const p of pool){if(p.life<=0)continue;p.life-=dt;if(p.life<=0)continue;live++;
   const drag=Math.exp(-p.drag*dt);p.vx*=drag;p.vy=p.vy*drag+p.gravity*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.spin*dt;
   const q=p.life/p.max;g.globalAlpha=Math.min(1,q*2.2);g.fillStyle=p.color;g.setTransform(p.s*Math.cos(p.a),p.s*Math.sin(p.a),-p.s*Math.sin(p.a),p.s*Math.cos(p.a),p.x*p.s,p.y*p.s);
   g.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.a*1.7))+.6)}   // a scrap of paper turning over as it falls
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1}
 if(live||trauma>0)raf=requestAnimationFrame(frame);else if(cv){cv.remove();cv=g=null}
}
/* one emitter, tuned by numbers; a burst takes its scraps from the pool and never adds more than the pool holds */
function burst(x,y,{n=20,colors='paper',speed=[80,320],spread=Math.PI*2,dir=-Math.PI/2,life=[.45,.95],gravity=520,drag=2.2,size=[3,8]}={}){
 const mode=QUALITY_PRESETS[quality];
 if(!on()||!mode.particles)return;
 n=Math.min(n,mode.particles);
 const s=Math.min(mode.dpr,window.devicePixelRatio||1),r=(a,b)=>a+Math.random()*(b-a),C=COLOR[colors];
 if(!cv){cv=document.createElement('canvas');cv.className='j-canvas';cv.setAttribute('aria-hidden','true');cv.width=innerWidth*s;cv.height=innerHeight*s;document.body.append(cv);g=cv.getContext('2d')}
 for(let k=0;k<n;k++){const p=pool[next=(next+1)%mode.particles],a=dir+r(-spread/2,spread/2),v=r(...speed);
  Object.assign(p,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:r(0,6),spin:r(-9,9),w:r(...size),h:r(...size),color:C[k%C.length],gravity,drag,s});p.max=p.life=r(...life)}
 wake();
}
const shake=x=>{if(!on())return;trauma=Math.min(1,trauma+x);wake()};
const buzz=ms=>{if(on())try{navigator.vibrate?.(ms)}catch{}};
const centre=el=>{const b=el.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]};

/* ---------- sound: made here, no files. Quiet by design; its own switch; the phone's silent switch also applies ----------
 * The same wood knock rises a step with each contradiction caught in a trial, and no two ordinary knocks are exactly alike. */
const mute=()=>{try{return localStorage.getItem('verdict_sound')==='off'}catch{return false}};
let ac=null,out=null;
function wire(ctx){const c=ctx.createDynamicsCompressor(),v=ctx.createGain();v.gain.value=.5;c.connect(v);v.connect(ctx.destination);return c}
const semis=n=>Math.pow(2,n/12);
const tone=(ctx,to,t,{f,end=f,len=.15,vol=.5,type='sine'})=>{const o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.004);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v);v.connect(to);o.start(t);o.stop(t+len+.02)};
const hiss=(ctx,to,t,{len=.06,vol=.4,type='lowpass',f=900})=>{const n=Math.max(1,Math.ceil(ctx.sampleRate*len)),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;
 const s=ctx.createBufferSource(),q=ctx.createBiquadFilter(),v=ctx.createGain();s.buffer=b;q.type=type;q.frequency.value=f;v.gain.value=vol;s.connect(q);q.connect(v);v.connect(to);s.start(t)};
const SOUND={
 gavel(c,o,t,p){for(const d of [0,.27]){tone(c,o,t+d,{f:210*p,end:88*p,len:.2,vol:.85});tone(c,o,t+d,{f:640*p,end:420*p,len:.06,vol:.3,type:'triangle'});hiss(c,o,t+d,{len:.03,vol:.5,f:2600})}},
 stamp(c,o,t,p){tone(c,o,t,{f:280*p,end:120*p,len:.14,vol:.9});hiss(c,o,t,{len:.08,vol:1,f:1700})},
 paper(c,o,t){hiss(c,o,t,{len:.13,vol:.1,type:'highpass',f:2600})},
 stand(c,o,t,p){hiss(c,o,t,{len:.07,vol:.8,f:1300});tone(c,o,t+.02,{f:310*p,end:210*p,len:.14,vol:.5})},
 fail(c,o,t){tone(c,o,t,{f:294,end:147,len:.6,vol:.5,type:'triangle'});tone(c,o,t+.02,{f:277,end:138,len:.6,vol:.4,type:'triangle'});hiss(c,o,t,{len:.09,vol:.7,f:900})},
 catch(c,o,t,p){tone(c,o,t,{f:392*p,end:380*p,len:.22,vol:.4,type:'triangle'});tone(c,o,t+.09,{f:587*p,end:575*p,len:.32,vol:.38,type:'triangle'});hiss(c,o,t,{len:.02,vol:.35,f:3000})}
};
/* `step`: how many semitones up (contradictions caught); without it a small natural variation */
function play(name,{step=null,delay=0}={}){
 if(mute()||!ac||ac.state!=='running'||document.hidden)return;
 try{SOUND[name](ac,out,ac.currentTime+.01+delay/1000,step==null?1+(Math.random()-.5)*.08:semis(Math.min(12,step*2)))}catch(e){console.warn('sound',e)}
}
/* browsers allow sound only after a touch */
document.addEventListener('pointerdown',()=>{if(mute())return;try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!ac){ac=new A();out=wire(ac)}if(ac.state!=='running')ac.resume()}catch{}},{passive:true});

/* ---------- the stamp: comes down stretched, meets the paper, holds still for the hit, then springs back ----------
 * The hold is inside this one animation, so nothing else on the page is frozen by it. */
function stamp(el,{hold=90,colors='red',n=26,trauma:t=.6,buzz:b=25}={}){
 if(!el||!on()||!el.animate)return;
 const fall=170,settle=190,all=fall+hold+settle,at=x=>x/all,R=getComputedStyle(el).getPropertyValue('--tilt')||'0deg';
 el.animate([
  {opacity:0,transform:`rotate(${R}) translateY(-34px) scale(1.55,1.9)`,easing:'cubic-bezier(.55,0,1,.45)'},
  {opacity:1,transform:`rotate(${R}) translateY(0) scale(1.14,.8)`,offset:at(fall),easing:'linear'},
  {opacity:1,transform:`rotate(${R}) translateY(0) scale(1.14,.8)`,offset:at(fall+hold),easing:'cubic-bezier(.34,1.56,.64,1)'},
  {opacity:1,transform:`rotate(${R}) translateY(0) scale(1)`}],{duration:all,fill:'backwards'});
 /* two fading after-images follow it down */
 if(el.parentElement&&getComputedStyle(el.parentElement).position!=='static')for(const k of [1,2]){const gh=el.cloneNode(true);gh.setAttribute('aria-hidden','true');Object.assign(gh.style,{position:'absolute',left:el.offsetLeft+'px',top:el.offsetTop+'px',right:'auto',bottom:'auto',margin:0,opacity:0,pointerEvents:'none'});el.parentElement.append(gh);
  gh.animate([{opacity:.34/k,transform:`rotate(${R}) translateY(${-34-26*k}px) scale(1.55,${2+.3*k})`},{opacity:0,transform:`rotate(${R}) translateY(0) scale(1.14,1)`}],{duration:fall+50*k,easing:'cubic-bezier(.55,0,1,.45)'}).finished.catch(()=>{}).then(()=>gh.remove())}
 setTimeout(()=>{if(!el.isConnected)return;const [x,y]=centre(el);burst(x,y,{n:Math.ceil(n*.6),colors});burst(x,y,{n:Math.floor(n*.4),colors:'paper',speed:[60,220]});shake(t);buzz(b)},fall);
}

/* ---------- a testimony is spoken, not posted: words arrive in order; a tap shows the rest at once ---------- */
function speak(el){
 const words=[];for(const node of [...el.childNodes]){if(node.nodeType!==3)continue;const f=document.createDocumentFragment();
  for(const part of node.nodeValue.split(/(\s+)/)){if(!part.trim()){f.append(part);continue}const w=document.createElement('span');w.className='j-w';w.textContent=part;f.append(w);words.push(w)}
  node.replaceWith(f)}
 const step=Math.min(55,1300/Math.max(1,words.length));words.forEach((w,i)=>w.style.setProperty('--d',Math.round(120+i*step)+'ms'));
 el.classList.add('j-speak');
}

/* ---------- what each moment does ---------- */
/* a contradiction: the face flashes for a tenth of a second, the room jolts, and the note is one step higher each time */
function caught(m,t){const n=+(m.querySelector('.j-combo')?.dataset.n||1);setTimeout(()=>{if(!m.isConnected)return;m.querySelector('.j-face')?.classList.add('j-flash');play('catch',{step:n-1});shake(t)},420)}
const HIT={
 verdict:m=>{play('gavel',{delay:150});stamp(m.querySelector('.verdict-banner span'),{hold:100,trauma:.75,n:44,buzz:[30,40,20]})},
 decide:m=>{play('stamp',{delay:160});stamp(m.querySelector('.j-stamp'),{hold:70,trauma:.4,n:16,colors:m.querySelector('.j-stamp')?.dataset.c||'red'})},
 order:m=>{play('stamp',{delay:160});stamp(m.querySelector('.j-stamp'),{hold:70,trauma:.35,n:14,colors:'brass'})},
 grade:m=>{const el=m.querySelector('.j-stamp'),g=m.querySelector('[data-juice]').dataset.g,wait=m.querySelector('.cr-truth')?1500:200;if(!el)return;el.style.visibility='hidden';setTimeout(()=>{if(!el.isConnected)return;el.style.visibility='';play(g==='F'?'fail':'stamp',{delay:160});if(g==='S'||g==='A')play('catch',{delay:420,step:Math.min(6,+(m.querySelector('.cr-streak b')?.textContent||1)-1)});stamp(el,{hold:g==='S'?110:80,trauma:g==='F'?.9:.6,n:g==='S'?48:22,colors:el.dataset.c||'red',buzz:g==='F'?[60,40,60]:30})},wait)},
 echo:()=>play('paper'),
 season:m=>{play('gavel',{delay:120});m.querySelectorAll('[data-count]').forEach((b,i)=>{const n=+b.dataset.count,t0=performance.now()+250+i*260;b.textContent='0';const f=t=>{if(!b.isConnected)return;const p=Math.min(1,Math.max(0,(t-t0)/620));b.textContent=Math.round(n*(1-(1-p)**3));if(p<1)requestAnimationFrame(f);else if(n)play('catch',{step:Math.min(6,i+n)})};requestAnimationFrame(f)})},
 objection:()=>{play('stand');shake(.6);buzz(20)},
 witness:()=>play('paper'),evidence:()=>play('paper'),
 flip:m=>{caught(m,.62);buzz([12,60,18])},clash:m=>caught(m,.5),shift:m=>caught(m,.38)
};
let seen=null;
function arrive(){
 const now=ui.modal||null;if(now===seen)return;seen=now;if(!now||!on())return;
 const m=document.querySelector('#modal-root .modal');if(!m)return;
 if(m.querySelector('[data-juice]'))document.querySelector('#toast')?.classList.remove('visible');   // a notice must not cover the moment
 m.classList.add('j-in');const q=m.querySelector('.t4-reveal-a');if(q&&m.querySelector('[data-juice]'))speak(q);
 HIT[m.querySelector('[data-juice]')?.dataset.juice]?.(m);
}
/* after a redraw of the SAME scene nothing replays; the words that were still coming are simply there */
const draw=render;
render=function(){draw();arrive()};

/* the page of a new tab slides in once; redraws of the same tab do not move */
let place='';
const draw2=render;
render=function(){draw2();const p=[ui.tab,ui.tab==='court'?ui.caseId+':'+ui.t4tab:ui.tabletTab||''].join('|');
 if(p!==place){const first=!place;place=p;if(!first&&on())(document.querySelector('.t4-page')||document.querySelector('.t4-landing')||document.querySelector('.main>:last-child'))?.classList.add('j-page')}};

document.addEventListener('pointerdown',()=>document.querySelector('.j-speak:not(.j-said)')?.classList.add('j-said'),{passive:true});
/* a double tap: the first tap changed the scene, the second would land on a choice nobody has read */
let tap={at:0,modal:null};
document.addEventListener('click',e=>{const t=performance.now(),same=t-tap.at<350&&e.detail>=2;
 if(same&&tap.modal!==(ui.modal||null)&&e.target.closest?.('#modal-root')){e.preventDefault();e.stopImmediatePropagation()}
 tap={at:t,modal:same?tap.modal:(ui.modal||null)}},true);

const chip=()=>still?.matches?'':`<button class="t4-chip ${off()?'':'on'}" data-action="fxToggle" aria-pressed="${!off()}"><span class="fx-switch" aria-hidden="true"></span>화면 효과</button>`;
const soundChip=()=>`<button class="t4-chip ${mute()?'':'on'}" data-action="soundToggle" aria-pressed="${!mute()}"><span class="fx-switch" aria-hidden="true"></span>소리</button>`;
const click=clicker;
clicker=function(e){
 if(e.target.closest('[data-action="soundToggle"]')){e.preventDefault();try{localStorage.setItem('verdict_sound',mute()?'on':'off')}catch{}render();play('stamp');return}
 const el=e.target.closest('[data-action="fxToggle"]');if(!el)return click(e);
 e.preventDefault();try{localStorage.setItem('verdict_fx',off()?'on':'off')}catch{}if(off())stopFeedback();render()};
window.VerdictJuice={chip:()=>chip()+soundChip()+qualityControl(),atmosphere,SOUND,wire,semis,play,muted:mute,on,burst,shake,stamp,stats:()=>({live:pool.filter(p=>p.life>0).length,max:MAX,trauma,running:!!raf})};
})();
