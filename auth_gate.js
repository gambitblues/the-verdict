/* THE VERDICT — private login (Supabase Auth) in front of the judge's profile screen.
 *
 * - Only invited players sign in with email and password; there is no sign-up (also switched off in Supabase).
 * - Sign-in counts only when the server confirms both the password and the invite list. If either cannot be checked
 *   (server error, no connection), the player is not let in.
 * - Playing offline is allowed only for the player whose saves are already on this device, whose invite was confirmed
 *   online within the last OFFLINE_DAYS days, and only until the connection returns: then the check runs again and a
 *   refused account is signed out at once. Offline there are no cloud saves and no AI.
 * - Each Supabase user has their own careers: the game's local save keys are swapped per user on this device and kept
 *   in the `saves` table through `save_put`, which never overwrites a newer save from another device without asking.
 * - Before a save on this device is replaced or moved (old pre-login save, a cloud copy taking over), the original is
 *   kept in this browser's IndexedDB ("verdict-backups"); replaced cloud saves are also kept server-side (save_backups).
 * - The game itself is unchanged: it starts only after sign-in, reading the same local keys it always has.
 *   On a local test server (localhost / 127.0.0.1, without ?auth=1) the gate is skipped so the test suite runs as before.
 * - Login is optional (2026-11-08, planner decision): "로그인 없이 혼자 하기" plays on this device only, without cloud
 *   saves or AI, as the public game always did. The choice is remembered. The guest's careers are the device's own
 *   (unowned) saves — the same ones a first login offers to move into the account — so nothing is mixed between people.
 */
(()=>{
'use strict';
const CFG=window.VERDICT_CONFIG||{};
const GAME=['./art/painted.js','./names.js','./people_facts.js','./real_names.js','./more.js','./deep_case_engine.js','./story_engine.js','./case_pack_engine.js','./curated_index.js','./continuity_engine.js','./npc_life_justice.js','./family_engine.js','./save_store.js','./court_visuals.js','./career_balance.js','./start_cards.js','./traits.js','./avatar_system.js','./game_runtime.js','./game_hearings.js','./game_professions.js','./game_ui.js','./trial_core.js','./hearing_events.js','./media_desk.js','./world_sheets_index.js','./match_play.js','./short_index.js','./short.js','./npc_court_memory.js','./court_press.js','./trial_play.js','./world_feed.js','./people_map.js','./people_art.js','./v6_world.js','./colleague_court.js','./career_life.js','./life_decisions.js','./life.js','./life_play.js','./ai_bridge.js','./app_install.js','./play_loop.js','./career_run.js','./season.js','./finale.js','./story.js','./saga.js','./open_life.js','./open_case.js','./open_near.js','./service_data.js','./service.js','./service_life.js','./open_born.js','./open_end.js','./days.js','./prologue.js','./work.js','./bench.js','./counsel.js','./meet.js','./ranks.js','./tempt_more.js','./destiny.js','./work_play.js','./precedents.js','./circle.js','./towns.js','./homes.js','./firms.js','./stocks.js','./econ.js','./perks.js','./market.js','./offices.js','./seats.js','./bourse.js','./pump.js','./shelf.js','./wave.js','./fate.js','./lifelog.js','./firstday.js','./longcase_s11.js','./longcase.js','./crew_data.js','./crew.js','./case_links.js','./rest.js','./arcs.js','./ripple.js','./ties.js','./card.js','./mates.js','./home_debt.js','./tuition.js','./love.js','./gifts.js','./wager.js','./growth.js','./crisis.js','./lotto.js','./gear.js','./bond.js','./folk.js','./album.js','./letters.js','./again.js','./viz.js','./book.js','./kin.js','./parents.js','./campus.js','./uni.js','./youth.js','./term.js','./moot_data.js','./moot.js','./birth.js','./tutor.js','./high.js','./month.js','./quick_trial.js','./juice.js','./nature.js','./polish.js','./nav.js','./phone_data.js','./phone.js','./credit.js','./back.js'];
const OFFLINE_DAYS=7;
const SESSION='vauth_session',OWNER='vauth_owner',LEGACY='vauth_legacy_done',VERIFIED='vauth_verified',DEVICE='vauth_device',GUEST='vauth_guest';
const REV=(u,s)=>`vauth_rev:${u}:${s}`,PUSHED=(u,s)=>`vauth_fp:${u}:${s}`;
const KEY='the_verdict_alpha_1',ACTIVE='verdict_player_active',slotKey=id=>'verdict_player_save_'+id;
const WORK=/^(the_verdict|verdict_)/;   // every key the game owns (the game's own wipe uses the same pattern)
const stash=uid=>`vu:${uid}:`;
const local=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)&&!/[?&]auth=1\b/.test(location.search);
/* v8.7.4: with no login server configured (the public build's default) the game runs as before: solo, offline, no AI */
const solo=local||!CFG.supabaseUrl||!CFG.supabaseAnonKey;
let online=false;   // true once the server confirmed this session in this visit

/* ---------- start the game exactly as the old page did ---------- */
function profiles(){   // was the inline bootstrap in index.html: the active profile's save goes to the main key
 /* one copy only: two of a long career do not fit. A slot that holds something (another player's turn, or the cloud's) moves into the main key */
 const active=localStorage.getItem(ACTIVE)||'1',k=slotKey(active),first=!localStorage.getItem(ACTIVE),saved=first&&localStorage.getItem(KEY)!==null?null:localStorage.getItem(k);
 localStorage.setItem(ACTIVE,active);if(saved===null)return;
 localStorage.removeItem(k);try{localStorage.setItem(KEY,saved)}catch(e){try{localStorage.setItem(k,saved)}catch{}console.warn('slot',e)}
}
/* The game files expect to run during page load (several wait for DOMContentLoaded). They are added here in order and
 * see a page that is still loading; when the last one has run, DOMContentLoaded fires for them as it used to. */
let booted=false;
function boot(){
 if(booted)return;booted=true;profiles();
 try{Object.defineProperty(document,'readyState',{configurable:true,get:()=>'loading'})}catch{}
 // Classic scripts are fetched in parallel but executed in insertion order by async=false.
 // Previously each download waited for the preceding script's onload (31 serial requests).
 let remaining=GAME.length;
 const done=()=>{if(--remaining!==0)return;try{delete document.readyState}catch{}
  document.dispatchEvent(new Event('DOMContentLoaded'))};
 /* the browser's own signal may come in the middle of this, when half of the files have run: the game would begin without the rest and their buttons would be dead (tests/early-start.mjs) */
 addEventListener('DOMContentLoaded',e=>{if(e.isTrusted&&remaining>0)e.stopImmediatePropagation()},true);
 for(const path of GAME){
  const s=document.createElement('script');s.async=false;s.src=path;
  s.onload=done;s.onerror=()=>{console.warn('script failed',s.src);done()};
  document.body.appendChild(s);
 }
}

/* ---------- backups in IndexedDB (bigger than localStorage; never cleared by the game) ---------- */
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('verdict-backups',1);r.onupgradeneeded=()=>r.result.createObjectStore('b',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function backup(kind,uid,keys){
 try{const db=await idb(),at=Date.now(),id=`${kind}:${uid||'-'}:${at}`;
  await new Promise((res,rej)=>{const tx=db.transaction('b','readwrite');tx.objectStore('b').put({id,kind,uid:uid||null,at,keys});tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});
  if(kind!=='legacy'){   // keep the newest 10 of each kind per player; the pre-login save is kept for good
   const all=await new Promise(res=>{const q=db.transaction('b').objectStore('b').getAll();q.onsuccess=()=>res(q.result||[])});
   const mine=all.filter(x=>x.kind===kind&&x.uid===(uid||null)).sort((a,b)=>b.at-a.at).slice(10);
   if(mine.length){const tx=db.transaction('b','readwrite');for(const x of mine)tx.objectStore('b').delete(x.id)}}
  return id}catch(e){console.warn('backup failed',e);return null}
}
const snapshot=pred=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(pred(k))o[k]=localStorage.getItem(k)}return o};

/* ---------- Supabase Auth over plain fetch (no library: the app also runs offline as a PWA) ---------- */
const H=extra=>({apikey:CFG.supabaseAnonKey,'content-type':'application/json',...extra});
let session=null;try{session=JSON.parse(localStorage.getItem(SESSION)||'null')}catch{}
const keep=s=>{session=s?{access_token:s.access_token,refresh_token:s.refresh_token,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||3600),user:{id:s.user?.id,email:s.user?.email}}:null;
 if(session)localStorage.setItem(SESSION,JSON.stringify(session));else localStorage.removeItem(SESSION)};
const refused=msg=>Object.assign(new Error(msg),{refused:true});        // the server said no
const unreachable=()=>Object.assign(new Error('offline'),{offline:true}); // no answer at all
async function call(url,opt){try{return await fetch(url,opt)}catch{throw unreachable()}}
async function signIn(email,password){
 const r=await call(`${CFG.supabaseUrl}/auth/v1/token?grant_type=password`,{method:'POST',headers:H(),body:JSON.stringify({email,password})});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw r.status>=500?unreachable():refused(/invalid/i.test(d.error_description||d.msg||'')?'이메일이나 비밀번호가 맞지 않아요.':'로그인하지 못했어요.');
 keep(d);return session;
}
async function refresh(){
 const r=await call(`${CFG.supabaseUrl}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:H(),body:JSON.stringify({refresh_token:session.refresh_token})});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw r.status>=500?unreachable():refused('로그인이 만료됐어요. 다시 로그인해 주세요.');keep(d);return session;
}
async function token(){if(!session)throw refused('로그인이 필요해요.');if(session.expires_at-60<Date.now()/1000)await refresh();return session.access_token}
const rest=async(path,opt={})=>call(`${CFG.supabaseUrl}/rest/v1/${path}`,{...opt,headers:H({authorization:`Bearer ${await token()}`,...(opt.headers||{})})});
/* the online check: a valid session AND the invite list says yes. Anything else is a refusal or "no answer". */
async function verify(){
 const r=await rest('rpc/claim_player',{method:'POST',body:'{}'});
 if(r.status===401||r.status===403)throw refused('로그인이 만료됐어요. 다시 로그인해 주세요.');
 if(!r.ok)throw unreachable();
 if((await r.json())!==true)throw refused('초대된 계정이 아니에요.');
 online=true;localStorage.setItem(VERIFIED,JSON.stringify({uid:session.user.id,at:Date.now()}));
}
function offlineAllowed(){
 try{const v=JSON.parse(localStorage.getItem(VERIFIED)||'null');
  return !!v&&v.uid===session?.user?.id&&localStorage.getItem(OWNER)===v.uid&&Date.now()-v.at<OFFLINE_DAYS*864e5}catch{return false}
}

/* ---------- this device's saves, per user ---------- */
const workKeys=()=>{const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(WORK.test(k))out.push(k)}return out};
const hasGame=()=>!!(localStorage.getItem(KEY)||localStorage.getItem(slotKey('1'))||localStorage.getItem(slotKey('2')));
function putAway(uid){for(const k of workKeys()){localStorage.setItem(stash(uid)+k,localStorage.getItem(k));localStorage.removeItem(k)}}
function bringBack(uid){const p=stash(uid),ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(p))ks.push(k)}
 for(const k of ks){localStorage.setItem(k.slice(p.length),localStorage.getItem(k));localStorage.removeItem(k)}}
function legacyName(){try{const v=localStorage.getItem(KEY)||localStorage.getItem(slotKey('1'));const s=v&&!v.startsWith('Z1:')?JSON.parse(v):null;return s?.name||''}catch{return ''}}
/* make the game's local keys belong to this user (asks once about a save made before login; the original is backed up first) */
async function claimDevice(uid){
 const owner=localStorage.getItem(OWNER);
 if(owner===uid)return;
 if(owner){putAway(owner)}
 else if(hasGame()&&!localStorage.getItem(LEGACY)){
  const name=legacyName(),saved=await backup('legacy',null,snapshot(k=>WORK.test(k)));
  if(!saved){card(`<div class="entry-sub">이 기기의 기존 게임을 안전하게 보관하지 못했어요. 저장 공간을 확인한 뒤 다시 시도해 주세요.</div>`);throw new Error('backup')}
  const move=await ask(`이 기기에 로그인 전에 하던 게임이 있어요${name?` (${esc(name)} 판사)`:''}.<br>지금 로그인한 계정으로 옮길까요?<br><small>어느 쪽을 골라도 원래 기록은 이 기기에 따로 보관돼요.</small>`,'이 계정으로 옮기기','옮기지 않기');
  localStorage.setItem(LEGACY,'1');
  if(move){localStorage.setItem(OWNER,uid);for(const s of ['1','2'])localStorage.removeItem(REV(uid,s));return}
  putAway('legacy');
 }else if(!owner)putAway('legacy');
 bringBack(uid);localStorage.setItem(OWNER,uid);
}

/* ---------- cloud copy of the two profile slots, with versions ---------- */
const fp=v=>{if(v==null)return '0';let h=2166136261;for(let i=0;i<v.length;i++)h=Math.imul(h^v.charCodeAt(i),16777619);return v.length+':'+(h>>>0)};
const activeSlot=()=>localStorage.getItem(ACTIVE)||'1';
const slotValue=s=>s===activeSlot()?(localStorage.getItem(KEY)??localStorage.getItem(slotKey(s))):localStorage.getItem(slotKey(s));
function writeSlot(s,v){localStorage.setItem(slotKey(s),v);if(s===activeSlot())localStorage.setItem(KEY,v)}
const dirty=(uid,s)=>{const v=slotValue(s);return v!=null&&fp(v)!==localStorage.getItem(PUSHED(uid,s))};
const deviceId=()=>{let d=localStorage.getItem(DEVICE);if(!d){const ua=navigator.userAgent;d=(/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)?'iPad':/Android/.test(ua)?'Android':/Mac/.test(ua)?'Mac':/Windows/.test(ua)?'PC':'기기')+'-'+Math.random().toString(36).slice(2,6);localStorage.setItem(DEVICE,d)}return d};
const devName=d=>String(d||'다른 기기').replace(/-\w+$/,'');
/* the player picks when both sides changed; nothing is lost either way */
async function settle(uid,s,row){
 const take=await ask(`프로필 ${s}: 다른 기기(${esc(devName(row.device))})에서 ${new Date(row.updated_at).toLocaleString('ko-KR')}에 이어 한 기록이 있어요.<br>이 기기에도 아직 올리지 않은 기록이 있어요. 어느 쪽으로 이어 할까요?<br><small>고르지 않은 쪽도 지워지지 않고 보관돼요.</small>`,'다른 기기 기록으로 이어 하기','이 기기 기록 유지');
 if(take){const now=slotValue(s);if(now!=null&&!await backup('replaced',uid,{[slotKey(s)]:now})){if(typeof toast==='function')toast('이 기기 기록을 보관하지 못해서 바꾸지 않았어요. 저장 공간을 비우고 다시 해 주세요.');return 'kept'}   // nothing is replaced without a copy
  await adopt(uid,s,row);return 'cloud'}
 await put(uid,s,true);return 'local';
}
let adoptedLive=false;   // a cloud save replaced a slot while the game was already running → reload after pull
async function adopt(uid,s,row){
 let data=row.data;if(data==null){const r=await rest(`saves?select=data&user_id=eq.${uid}&slot=eq.${s}`);data=(await r.json())?.[0]?.data}
 if(data==null)return;
 if(booted){try{window.VerdictStore?.halt()}catch{}adoptedLive=true}   // the game in memory must not write its older state back over this
 writeSlot(s,data);localStorage.setItem(REV(uid,s),String(row.rev));localStorage.setItem(PUSHED(uid,s),fp(data));
}
async function pull(uid){
 const r=await rest(`saves?select=slot,rev,device,updated_at&user_id=eq.${uid}`);if(!r.ok)return;
 for(const row of await r.json()){const known=Number(localStorage.getItem(REV(uid,row.slot))||0);
  if(Number(row.rev)===known)continue;                              // in step (local changes, if any, go up next)
  if(slotValue(row.slot)==null||!dirty(uid,row.slot)){if(slotValue(row.slot)!=null)await backup('replaced',uid,{[slotKey(row.slot)]:slotValue(row.slot)});await adopt(uid,row.slot,row)}
  else await settle(uid,row.slot,row);
 }
 if(adoptedLive){adoptedLive=false;location.reload()}
}
let pushing=false,sentAt={},held=new Set(),resetting=false;
async function put(uid,s,force=false){
 const v=slotValue(s);if(v==null)return;
 const r=await rest('rpc/save_put',{method:'POST',body:JSON.stringify({p_slot:s,p_data:window.VerdictStore?.wire?.(v)??v,p_base_rev:Number(localStorage.getItem(REV(uid,s))||0),p_game_ver:window.VERDICT_VERSION||'',p_device:deviceId(),p_force:force})});
 if(r.status===401||r.status===403)throw refused('로그인이 만료됐어요. 다시 로그인해 주세요.');
 if(!r.ok)return;
 const row=(await r.json())?.[0];if(!row)return;
 if(row.ok){localStorage.setItem(REV(uid,s),String(row.rev));localStorage.setItem(PUSHED(uid,s),fp(v));held.delete(s);return}
 if(row.conflict){held.add(s);return row}
}
async function push(uid,{ask:askNow=true}={}){
 if(pushing||resetting||!online||!session)return;pushing=true;
 try{if(Date.now()-freshSeen>60000){freshSeen=Date.now();if(await freshCheck(uid)){location.reload();return}}   // an open game notices a clean start within a minute
  try{window.VerdictStore?.flush()}catch{}
  for(const s of ['1','2']){if(!dirty(uid,s)||held.has(s)&&!askNow)continue;
   /* a long career is several hundred kilobytes: while playing it goes up every two minutes, not every twenty seconds; leaving the app always sends it */
   if(askNow&&(slotValue(s)?.length||0)>100000&&Date.now()-(sentAt[s]||0)<120000)continue;sentAt[s]=Date.now();
   const c=await put(uid,s);
   if(c?.conflict&&askNow){const which=await settle(uid,s,c);if(which==='cloud'){try{window.VerdictStore?.halt()}catch{}location.reload();return}}}
 }catch(e){if(e.refused)signOutNow(e.message)}finally{pushing=false}
}
/* ---------- a clean start ordered on the server (DB 041, 2026-11-10 planner request) ----------
 * When the planner puts every career away (fresh_start_players), the game notices at sign-in and on its next save
 * round: this device's copies of that player's careers and the records listed under '보관된 기록' go into a hidden
 * trash in this browser (kept, never listed), and the game starts as a new career — the first save. Without 041 on the
 * server nothing happens. */
const FRESH=uid=>'vauth_fresh_'+uid;
let freshSeen=0;
async function freshCheck(uid){
 let at=0;try{const r=await rest(`fresh_starts?select=at&user_id=eq.${uid}`);if(!r.ok)return false;at=Date.parse((await r.json())?.[0]?.at||'')}catch{return false}
 if(!at||at<=Number(localStorage.getItem(FRESH(uid))||0))return false;
 try{window.VerdictStore?.flush()}catch{}
 const mine=localStorage.getItem(OWNER)===uid,p=stash(uid),stashed=snapshot(k=>k.startsWith(p));
 const kept_=await backup('trash',uid,{...(mine?snapshot(k=>WORK.test(k)):{}),...stashed});
 if(!kept_)return false;   // could not keep a copy: change nothing (the game goes on saving), try again next round
 try{window.VerdictStore?.halt()}catch{}
 if(mine)for(const k of workKeys())localStorage.removeItem(k);
 for(const k of Object.keys(stashed))localStorage.removeItem(k);
 for(const s of ['1','2']){localStorage.removeItem(REV(uid,s));localStorage.removeItem(PUSHED(uid,s))}
 try{const db=await idb(),all=await new Promise(res=>{const q=db.transaction('b').objectStore('b').getAll();q.onsuccess=()=>res(q.result||[])});
  const tx=db.transaction('b','readwrite');for(const x of all)if(x.uid===uid&&x.kind==='replaced')tx.objectStore('b').put({...x,kind:'trash'});
  await new Promise(res=>{tx.oncomplete=res;tx.onerror=res})}catch{}
 localStorage.setItem(FRESH(uid),String(at));return true;
}
let syncing=false;
function sync(uid){if(syncing)return;syncing=true;setInterval(()=>push(uid),20000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')push(uid,{ask:false})})}

/* Server-authoritative personal career reset (035, made recoverable in 036: the cloud saves move to save_backups).
 * Never clear local data when the server has not confirmed it. */
async function resetCareer(){
 if(solo||!session?.user?.id||!online)throw new Error('서버에 로그인된 상태에서만 초기화할 수 있어요.');
 if(pushing||resetting)throw new Error('저장 동기화가 진행 중이에요. 잠시 후 다시 시도해 주세요.');
 resetting=true;
 const uid=session.user.id;
 try{
  // 2026-11-08: keep this device's copy first ("보관된 기록"); the server keeps its copy too (036). No copy → no reset.
  try{window.VerdictStore?.flush()}catch{}
  const mine={};for(const s of ['1','2']){const v=slotValue(s);if(v!=null)mine[slotKey(s)]=v}
  if(Object.keys(mine).length&&!await backup('replaced',uid,mine))throw new Error('이 기기에 지금 기록을 보관하지 못해서 초기화하지 않았어요. 저장 공간을 확인해 주세요.');
  const r=await rest('rpc/reset_player_career',{method:'POST',body:'{}'});
  if(!r.ok){const detail=await r.json().catch(()=>({}));throw new Error(r.status===404?'서버에 초기화 기능(035 SQL)이 아직 설치되지 않았어요.':(detail.message||'서버 세이브 삭제에 실패했어요.'))}
  if(await r.json()!==true)throw new Error('서버가 초기화를 확인하지 않았어요.');
  try{window.VerdictStore?.halt()}catch{}
  // Delete only this signed-in account's browser state, not the login token or other accounts.
  const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
   if(WORK.test(k)||k.startsWith(stash(uid))||k.startsWith('vauth_rev:'+uid+':')||k.startsWith('vauth_fp:'+uid+':'))keys.push(k)}
  for(const k of keys)localStorage.removeItem(k);
  localStorage.setItem(ACTIVE,'1');
  // On the next authenticated boot, open the judge setup immediately instead of the old entry overlay.
  sessionStorage.setItem('vauth_new_career',uid);
  location.reload();
  return true;
 }catch(e){resetting=false;throw e}
}
/* ---------- screens ---------- */
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function card(html){let box=document.getElementById('verdict-login');if(!box){box=document.createElement('div');box.id='verdict-login';document.body.appendChild(box)}
 box.innerHTML=`<div class="entry-card"><div style="font-size:28px">⚖️</div><div class="entry-title">THE VERDICT</div>${html}</div>`;return box}
const close=()=>document.getElementById('verdict-login')?.remove();
function ask(html,yes,no){return new Promise(res=>{const b=card(`<p class="entry-sub">${html}</p><button class="entry-btn primary" data-a="y">${esc(yes)}</button><button class="entry-btn" data-a="n">${esc(no)}</button>`);
 b.querySelector('[data-a="y"]').onclick=()=>{close();res(true)};b.querySelector('[data-a="n"]').onclick=()=>{close();res(false)}})}
function loginForm(msg=''){
 const b=card(`<div class="entry-sub">로그인은 초대받은 판사만 할 수 있어요.</div>
  <form id="vl-form" autocomplete="on"><label class="vl-label">이메일<input class="vl-input" type="email" name="email" autocomplete="username" required></label>
  <label class="vl-label">비밀번호<input class="vl-input" type="password" name="password" autocomplete="current-password" required></label>
  <p class="vl-msg" role="alert">${esc(msg)}</p><button class="entry-btn primary" type="submit">로그인</button></form>
  <button class="entry-btn" type="button" data-vl="guest">로그인 없이 혼자 하기</button>
  <div class="entry-info">로그인하지 않으면 이 기기에만 저장되고 AI 문장은 쓰지 않아요.<br>계정은 초대 메일로만 만들어져요. 메일의 링크를 누르면 비밀번호를 정할 수 있어요.<br><button type="button" class="vl-link" data-vl="forgot">비밀번호를 잊었어요</button></div>`);
 b.querySelector('[data-vl="guest"]').onclick=()=>{localStorage.setItem(GUEST,'1');keep(null);close();enterGuest()};
 b.querySelector('[data-vl="forgot"]').onclick=()=>forgotForm(b.querySelector('#vl-form').email.value.trim());
 const f=b.querySelector('#vl-form');
 f.onsubmit=async e=>{e.preventDefault();const btn=f.querySelector('button');btn.disabled=true;btn.textContent='확인 중…';
  const fail=m=>{keep(null);btn.disabled=false;btn.textContent='로그인';f.querySelector('.vl-msg').textContent=m};
  try{await signIn(f.email.value.trim(),f.password.value);await verify()}           // both must pass, online, now
  catch(err){return fail(err.offline?'서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.':err.message)}
  localStorage.removeItem(GUEST);enter().catch(()=>{})};
}
/* the server refused this account: put its saves away and go back to the login screen */
function signOutNow(msg){
 const uid=session?.user?.id;try{window.VerdictStore?.halt()}catch{}
 if(uid&&localStorage.getItem(OWNER)===uid){putAway(uid);localStorage.removeItem(OWNER);
  // a write that still lands while the page unloads (seen in tests about 1 in 5 runs) goes to the same place
  addEventListener('pagehide',()=>{try{if(workKeys().length)putAway(uid)}catch{}})}
 keep(null);localStorage.removeItem(VERIFIED);
 if(booted){sessionStorage.setItem('vauth_msg',msg||'');location.reload()}else loginForm(msg);
}
function offlineBanner(){const d=document.createElement('div');d.id='vl-offline';d.textContent='오프라인으로 하는 중이에요 · 인터넷이 연결되면 계정을 다시 확인하고 기록을 올려요';document.body.appendChild(d);
 let rejoining=false;
 addEventListener('online',async()=>{if(online||rejoining)return;rejoining=true;
  try{await verify();d.remove();const uid=session.user.id;try{window.VerdictStore?.flush()}catch{}await pull(uid).catch(()=>{});sync(uid);push(uid)}
  catch(e){if(e.refused)signOutNow(e.message)}finally{rejoining=false}})}

/* after the online check (or a permitted offline start): make the device's saves this user's, bring the cloud copy, start */
async function enter(){
 const uid=session.user.id;
 await claimDevice(uid);
 if(online){card('<div class="entry-sub">기록을 불러오는 중…</div>');
  if(await freshCheck(uid))freshSeen=Date.now();   // careers put away on the server: this device's copies follow, a new career starts
  /* a slow pull keeps going after the game starts; if it then replaces a slot, adopt() halts saving and the page reloads */
  const pulling=pull(uid);pulling.catch(e=>{if(e?.refused)signOutNow(e.message)});
  try{await Promise.race([pulling,new Promise(r=>setTimeout(r,8000))])}catch(e){if(e.refused)return signOutNow(e.message)}
  close();sync(uid)}
 else{close();offlineBanner()}
 boot();logoutButton();
}
/* playing without login: the device's own careers (an account's careers are put away first) */
function enterGuest(){
 const owner=localStorage.getItem(OWNER);
 if(owner){putAway(owner);localStorage.removeItem(OWNER)}
 if(!hasGame())bringBack('legacy');
 boot();guestLine();
}
function guestLine(){
 const add=()=>{const box=document.querySelector('#verdict-entry .entry-card');if(!box||box.querySelector('.vl-out'))return;
  const d=document.createElement('div');d.className='entry-info vl-out';
  d.innerHTML='로그인하면 다른 기기에서도 이어 할 수 있어요 · <button type="button" class="vl-link" data-vl="in">로그인</button>';
  d.querySelector('[data-vl="in"]').onclick=()=>{try{window.VerdictStore?.flush()}catch{}try{window.VerdictStore?.halt()}catch{}
   localStorage.removeItem(GUEST);location.reload()};   // the login offers to move this device's career into the account
  box.appendChild(d)};
 new MutationObserver(add).observe(document.body,{childList:true});add();
}
async function logout(){
 const uid=session?.user?.id;if(!uid)return;
 try{window.VerdictStore?.flush()}catch{}
 if(online)await Promise.race([push(uid,{ask:true}),new Promise(r=>setTimeout(r,8000))]);
 if(online&&['1','2'].some(s=>dirty(uid,s))&&!await ask('아직 올리지 못한 기록이 있어요.<br><small>이 기기에는 그대로 남아 있고, 다음에 이 계정으로 로그인하면 올라가요.</small>','그래도 로그아웃','취소'))return;
 try{await fetch(`${CFG.supabaseUrl}/auth/v1/logout`,{method:'POST',headers:H({authorization:`Bearer ${session.access_token}`})})}catch{}
 try{window.VerdictStore?.halt()}catch{}
 putAway(uid);localStorage.removeItem(OWNER);keep(null);location.reload();
}
/* ---------- bring back a kept record (v8.7.2) ----------
 * Lists what was kept when one record replaced another: this browser's backups (IndexedDB) and the server's
 * save_backups. Choosing one keeps the current record first (IndexedDB), then puts the chosen one in its slot and uploads it. */
const judgeName=v=>{try{return (window.VerdictStore?VerdictStore.parse(v):JSON.parse(v))?.name||''}catch{return ''}};
async function kept(uid){
 const out=[];
 try{const db=await idb();const all=await new Promise(res=>{const q=db.transaction('b').objectStore('b').getAll();q.onsuccess=()=>res(q.result||[])});
  for(const x of all)if(x.uid===uid&&x.kind==='replaced')for(const [k,v] of Object.entries(x.keys||{})){const m=k.match(/^verdict_player_save_([12])$/);if(m&&v)out.push({where:'이 기기',slot:m[1],at:x.at,data:v,device:deviceId()})}}catch{}
 if(online)try{const r=await rest(`save_backups?select=slot,data,rev,device,created_at&user_id=eq.${uid}&order=id.desc&limit=10`);
  if(r.ok)for(const x of await r.json())out.push({where:'서버',slot:x.slot,at:Date.parse(x.created_at),data:x.data,device:x.device})}catch{}
 return out.sort((a,b)=>b.at-a.at).slice(0,12);
}
async function restoreScreen(){
 const uid=session?.user?.id;if(!uid)return;
 const list=await kept(uid);
 const b=card(`<div class="entry-sub">보관된 기록 ${list.length?`(${list.length})`:''}</div>${list.length?list.map((x,i)=>`<button class="entry-btn" data-i="${i}">프로필 ${x.slot} · ${esc(judgeName(x.data)||'이름 없는 기록')} 판사<small style="display:block;font-weight:400;font-size:12px;opacity:.8">${new Date(x.at).toLocaleString('ko-KR')} · ${esc(x.where)} · ${esc(devName(x.device))}</small></button>`).join(''):'<p class="entry-sub">보관된 기록이 없어요.</p>'}<button class="entry-btn primary" data-i="x">닫기</button>`);
 b.querySelectorAll('[data-i]').forEach(btn=>btn.onclick=async()=>{const i=btn.dataset.i;if(i==='x')return close();const x=list[Number(i)];
  if(!await ask(`프로필 ${x.slot}을 ${esc(new Date(x.at).toLocaleString('ko-KR'))}의 기록으로 되돌릴까요?<br><small>지금 프로필 ${x.slot}의 기록은 먼저 이 기기에 보관돼요.</small>`,'되돌리기','취소'))return restoreScreen();
  try{window.VerdictStore?.flush()}catch{}
  const now=slotValue(x.slot);if(now!=null&&!await backup('replaced',uid,{[slotKey(x.slot)]:now})){card('<div class="entry-sub">지금 기록을 보관하지 못해서 되돌리지 않았어요.</div>');return}
  try{window.VerdictStore?.halt()}catch{}
  writeSlot(x.slot,x.data);localStorage.removeItem(PUSHED(uid,x.slot));   // counts as a change on this device; uploads on the next save round
  if(online){const c=await put(uid,x.slot).catch(()=>null);if(c?.conflict)await put(uid,x.slot,true).catch(()=>null)}
  location.reload()});
}
/* a small sign-out line on the judge's profile screen */
function logoutButton(){
 const add=()=>{const box=document.querySelector('#verdict-entry .entry-card');if(!box||box.querySelector('.vl-out'))return;
  const d=document.createElement('div');d.className='entry-info vl-out';d.innerHTML=`${esc(session?.user?.email||'')}${online?'':' (오프라인)'} · <button type="button" class="vl-link" data-vl="out">로그아웃</button> · <button type="button" class="vl-link" data-vl="bk">보관된 기록</button>`;
  d.querySelector('[data-vl="out"]').onclick=logout;d.querySelector('[data-vl="bk"]').onclick=()=>restoreScreen().catch(e=>console.warn(e));box.appendChild(d)};
 new MutationObserver(add).observe(document.body,{childList:true});add();
}

const st=document.createElement('style');st.textContent=`#verdict-login{position:fixed;inset:0;z-index:100000;background:rgba(8,18,30,.98);color:#f6f0e6;display:flex;align-items:center;justify-content:center;padding:20px}
#verdict-login .entry-card{width:min(420px,100%);padding:30px 24px;background:linear-gradient(145deg,#192c40,#253b4d);border:1px solid #987f62;border-radius:22px}
#verdict-login .entry-title{font-size:30px;letter-spacing:2px;font-weight:800;margin:0 0 10px}#verdict-login .entry-sub{color:#c6d1d7;font-size:14px;line-height:1.7;margin-bottom:18px}
#verdict-login .entry-sub small{color:#9fb2bc}
#verdict-login .entry-btn{display:block;width:100%;padding:15px;border-radius:12px;margin:11px 0;border:1px solid #8eabb7;background:#29475e;color:#fff;font-size:16px;font-weight:700}
#verdict-login .entry-btn.primary{background:#b88d58;color:#132032;border-color:#d4ad78}#verdict-login .entry-btn:disabled{opacity:.5}
#verdict-login .entry-info{font-size:12px;color:#b6c5cc;margin-top:14px;line-height:1.7}
.vl-label{display:block;font-size:13px;color:#c6d1d7;margin:10px 0 0}.vl-input{display:block;width:100%;margin-top:6px;padding:13px 12px;border-radius:10px;border:1px solid #6d8796;background:#0f1f2e;color:#fff;font-size:16px;box-sizing:border-box}
.vl-msg{min-height:18px;color:#ffb4a2;font-size:13px;margin:10px 0 0}.vl-link{background:none;border:0;color:#e9c891;text-decoration:underline;font:inherit;padding:0;cursor:pointer}
#vl-offline{position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:9000;background:#3b3220;color:#f3e2c0;border:1px solid #8a7444;border-radius:10px;padding:6px 10px;font-size:12px;text-align:center}`;
document.head.appendChild(st);

window.VerdictAuth={
 get user(){return solo?null:session?.user||null},
 get online(){return online},
 resetCareer,
 /* call THE VERDICT API (Cloudflare Worker) as the signed-in player; only after this visit's online check */
 async api(path,body,{timeout=15000}={}){
  if(solo||!session||!online||!CFG.apiBase)throw new Error('ai_unavailable');
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),timeout);
  try{const r=await fetch(CFG.apiBase+path,{method:body?'POST':'GET',signal:ctl.signal,headers:{authorization:`Bearer ${await token()}`,'content-type':'application/json'},body:body?JSON.stringify(body):undefined});
   /* 401/403 can also be a game-rule refusal or a short auth outage: sign out only if the account check itself says no */
   if(r.status===401||r.status===403){try{await verify()}catch(e){if(e.refused){signOutNow(e.message);throw new Error('refused')}}
    const d=await r.json().catch(()=>({}));throw Object.assign(new Error(d?.error||'refused'),{status:r.status})}
   return await r.json()}finally{clearTimeout(t)}
 },
 /* (2026-11-08) the signed-in player's own rows in Supabase (colleague court). Same rules as the saves: only after
  * this visit's online check; the database's own functions decide what a player may write. */
 async db(path,{method='GET',body}={}){
  if(solo||!session||!online)throw new Error('offline');
  const r=await rest(path,{method,...(body===undefined?{}:{body:JSON.stringify(body)})});
  if(!r.ok)throw Object.assign(new Error('db_'+r.status),{status:r.status});
  return r.status===204?null:r.json();
 },
 logout
};

/* ---------- 2026-11-10: invite and password links ----------
 * An invite email (Supabase: Authentication → Users → Invite user) or a password-reset email brings the person back to
 * this page with a one-time session in the address (#access_token=…&type=invite|recovery), or with an error when the
 * link has expired or was already used. The address is cleaned at once so the token never stays in the history. The
 * person sets a password here, the server checks the account (an invited account joins the player list by itself, DB
 * 039), and the game starts. */
function readLink(){
 const h=new URLSearchParams(location.hash.replace(/^#/,'')),q=new URLSearchParams(location.search);
 const err=h.get('error_description')||q.get('error_description')||h.get('error')||q.get('error');
 if(!h.get('access_token')&&!err)return null;
 const clean=[...q].filter(([k])=>!/^(error|error_code|error_description|type|code)$/.test(k));
 history.replaceState(null,'',location.pathname+(clean.length?'?'+new URLSearchParams(clean):''));
 return {err,code:h.get('error_code')||q.get('error_code')||'',type:h.get('type')||q.get('type')||'',
  access:h.get('access_token'),refresh:h.get('refresh_token'),expires:Number(h.get('expires_in')||3600)};
}
const LINK_ERR=l=>/expired|otp_expired|invalid/i.test(l.code+' '+l.err)
 ?'메일의 링크가 만료됐거나 이미 쓰였어요. 아래 "비밀번호를 잊었어요"를 눌러 새 링크를 받으세요.'
 :'메일의 링크로 들어오지 못했어요. 아래 "비밀번호를 잊었어요"를 눌러 새 링크를 받아 보세요.';
async function linkSession(l){
 const r=await call(`${CFG.supabaseUrl}/auth/v1/user`,{headers:H({authorization:`Bearer ${l.access}`})});
 if(!r.ok)throw r.status>=500?unreachable():refused(LINK_ERR({code:'expired',err:''}));
 const u=await r.json();keep({access_token:l.access,refresh_token:l.refresh,expires_in:l.expires,user:u});
}
async function setPassword(pw){
 const r=await call(`${CFG.supabaseUrl}/auth/v1/user`,{method:'PUT',headers:H({authorization:`Bearer ${await token()}`}),body:JSON.stringify({password:pw})});
 const d=await r.json().catch(()=>({}));if(r.ok)return;
 const m=String(d.error_code||d.code||'')+' '+String(d.msg||d.message||d.error_description||'');
 if(r.status>=500)throw unreachable();
 throw refused(/same_password|different from the old/i.test(m)?'예전과 다른 비밀번호를 정해 주세요.':/weak|short|characters/i.test(m)?'비밀번호가 너무 쉬워요. 8자 이상으로, 숫자와 글자를 섞어 주세요.':'비밀번호를 저장하지 못했어요. 다시 시도해 주세요.');
}
function passwordForm(kind,msg=''){
 const first=kind==='invite';
 const b=card(`<div class="entry-sub">${first?'초대를 받았어요. 이 게임에서 쓸 비밀번호를 정해 주세요.':'새 비밀번호를 정해 주세요.'}<br><small>${esc(session?.user?.email||'')}</small></div>
  <form id="vl-pw" autocomplete="on"><input type="email" name="email" autocomplete="username" value="${esc(session?.user?.email||'')}" hidden>
  <label class="vl-label">비밀번호 (8자 이상)<input class="vl-input" type="password" name="pw" autocomplete="new-password" minlength="8" required></label>
  <label class="vl-label">한 번 더<input class="vl-input" type="password" name="pw2" autocomplete="new-password" minlength="8" required></label>
  <p class="vl-msg" role="alert">${esc(msg)}</p><button class="entry-btn primary" type="submit">${first?'비밀번호 정하고 시작하기':'비밀번호 바꾸고 시작하기'}</button></form>`);
 const f=b.querySelector('#vl-pw');
 f.onsubmit=async e=>{e.preventDefault();const btn=f.querySelector('button'),say=m=>{btn.disabled=false;btn.textContent=first?'비밀번호 정하고 시작하기':'비밀번호 바꾸고 시작하기';f.querySelector('.vl-msg').textContent=m};
  if(f.pw.value.length<8)return say('비밀번호는 8자 이상이어야 해요.');
  if(f.pw.value!==f.pw2.value)return say('두 비밀번호가 같지 않아요.');
  btn.disabled=true;btn.textContent='저장 중…';
  try{await setPassword(f.pw.value)}catch(err){if(err.refused&&/만료|로그인/.test(err.message)){keep(null);return loginForm(err.message)}return say(err.offline?'서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.':err.message)}
  try{await verify()}catch(err){if(err.refused){keep(null);return loginForm('비밀번호는 저장됐지만 '+err.message+' 관리자에게 초대를 다시 요청해 주세요.')}
   return loginForm('비밀번호는 저장됐어요. 서버에 연결되면 이메일과 새 비밀번호로 로그인해 주세요.')}
  localStorage.removeItem(GUEST);enter().catch(()=>{})};
}
function forgotForm(email=''){
 const b=card(`<div class="entry-sub">초대받은 이메일을 적으면 비밀번호를 새로 정하는 링크를 보내 드려요.</div>
  <form id="vl-forgot"><label class="vl-label">이메일<input class="vl-input" type="email" name="email" autocomplete="username" value="${esc(email)}" required></label>
  <p class="vl-msg" role="alert"></p><button class="entry-btn primary" type="submit">링크 받기</button></form>
  <button class="entry-btn" type="button" data-vl="back">로그인으로 돌아가기</button>`);
 b.querySelector('[data-vl="back"]').onclick=()=>loginForm('');
 const f=b.querySelector('#vl-forgot');
 f.onsubmit=async e=>{e.preventDefault();const btn=f.querySelector('button');btn.disabled=true;btn.textContent='보내는 중…';
  const back=location.origin+location.pathname;
  try{const r=await call(`${CFG.supabaseUrl}/auth/v1/recover?redirect_to=${encodeURIComponent(back)}`,{method:'POST',headers:H(),body:JSON.stringify({email:f.email.value.trim()})});
   if(r.status>=500)throw unreachable();
   if(r.status===429){btn.disabled=false;btn.textContent='링크 받기';f.querySelector('.vl-msg').textContent='잠시 뒤에 다시 요청해 주세요. 메일은 몇 분에 한 번만 보낼 수 있어요.';return}
   loginForm('메일을 보냈어요(초대받은 주소일 때만 가요). 메일의 링크를 누르면 새 비밀번호를 정할 수 있어요.')}
  catch{btn.disabled=false;btn.textContent='링크 받기';f.querySelector('.vl-msg').textContent='서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.'}};
}

if(solo){boot();return}
const link=readLink();
if(link?.err){keep(null);loginForm(LINK_ERR(link));return}
if(link?.access){
 card('<div class="entry-sub">메일의 링크를 확인하는 중…</div>');
 linkSession(link).then(()=>/invite|recovery/.test(link.type)?passwordForm(link.type==='invite'?'invite':'recovery')
   :verify().then(()=>{localStorage.removeItem(GUEST);return enter()}))
  .catch(e=>{keep(null);loginForm(e.offline?'서버에 연결하지 못했어요. 인터넷에 연결한 뒤 메일의 링크를 다시 눌러 주세요.':e.message)});
 return;
}
if(!session?.refresh_token&&localStorage.getItem(GUEST)==='1'){enterGuest();return}
const shown=sessionStorage.getItem('vauth_msg');sessionStorage.removeItem('vauth_msg');
if(session?.refresh_token){
 card('<div class="entry-sub">로그인 확인 중…</div>');
 (async()=>{
  try{await token();await verify()}
  catch(e){
   if(e.refused)return signOutNow(e.message);
   if(!offlineAllowed())return loginForm('서버에 연결하지 못했어요. 인터넷에 연결한 뒤 다시 로그인해 주세요.');
  }
  enter().catch(()=>{});
 })();
}else loginForm(shown||'');
})();
