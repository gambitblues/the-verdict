/* THE VERDICT service worker — network first, offline fallback. Bump CACHE on every release. */
const CACHE='the-verdict-v20.1.0'; // v16.1.0: the last year of school (high.js), a term with a race and two exams (term.js), short cases (short.js), money one does not have (credit.js), the machine and a company (wave.js)
const PORTRAITS=['f0','f1','f2','m0','m1','m2','f-u','m-u','f-w','m-w'].map(k=>'./art/judge/'+k+'.webp');
function addFaces(prefix,count){
 for(let i=0;i<count;i++)PORTRAITS.push('./art/people/'+prefix+i+'.webp');
}
for(const [bucket,count] of Object.entries({f1:18,f2:27,f3:18,m1:18,m2:27,m3:18}))addFaces(bucket+'-',count);
for(const sex of ['m','f']){
 for(const [role,count] of Object.entries({j:3,l:sex==='m'?11:8,c:3}))addFaces(role+'-'+sex,count);
}
addFaces('s-',12);
// A missing image must never abort installation of the offline game shell.
/* the painted pictures (art/painted.js): kept for offline play, one missing file spoils nothing */
try{importScripts('./art/painted.js')}catch{}
const paint=c=>Promise.all((self.VERDICT_ART||[]).filter(x=>x.includes('/')).map(x=>c.add('./art/'+x+'.webp').catch(()=>{})));
async function cacheFaces(cache){
 for(let i=0;i<PORTRAITS.length;i+=8){
  await Promise.allSettled(PORTRAITS.slice(i,i+8).map(url=>cache.add(new Request(url,{cache:'reload'}))));
 }
}
// Optional illustrations use the same bounded, best-effort queue as portraits.
PORTRAITS.push(...'catalog/accord catalog/avante catalog/bank catalog/bentley catalog/bike catalog/bord catalog/boutique catalog/camera catalog/casio catalog/casper catalog/chair catalog/chanel catalog/conti catalog/crv catalog/dealer catalog/dia catalog/dom catalog/e catalog/estate catalog/firm catalog/five catalog/flea catalog/florist catalog/ghost catalog/give catalog/gold catalog/grand catalog/gucci catalog/house catalog/ioniq catalog/iwc catalog/jansport catalog/lambo catalog/laptop catalog/ledger catalog/lotto catalog/luggage catalog/lvback catalog/lvbrief catalog/moet catalog/office catalog/p911 catalog/patek catalog/phone catalog/porter catalog/porterb catalog/rolex catalog/s catalog/santafe catalog/seiko catalog/silver catalog/soju catalog/suit catalog/tag catalog/taycan catalog/urus catalog/w12 catalog/w21 catalog/w30 catalog/w50 catalog/x5 journey/bali journey/bangkok journey/busan journey/canada journey/eurail journey/gangneung journey/gyeongju journey/hague journey/iceland journey/istanbul journey/jeju journey/kenya journey/kyoto journey/london journey/maldives journey/med journey/newyork journey/paris journey/rome journey/santorini journey/swiss journey/sydney journey/ulleung journey/yeosu'.split(' ').map(id=>'./art/'+id+'.webp'));
const FILES=['./atelier.js','./atelier.css','./','./index.html','./game.css','./fonts/verdict-sans.woff2','./apple.css','./game_skin.css','./courtroom_skin.css','./manifest.webmanifest','./icon.svg','./icon-192.png','./art/courtroom.jpg','./art/evidence-docs.jpg','./art/tile-homicide.jpg','./art/tile-sexual.jpg','./art/tile-violence.jpg','./art/tile-financial.jpg','./art/tile-property.jpg','./art/tile-reputation.jpg','./art/tile-civil.jpg','./art/tile-family.jpg','./art/tile-professional.jpg','./art/tile-public.jpg','./art/hero-studio.jpg','./art/entry-art.jpg','./art/ic-court.jpg','./art/ic-people.jpg','./art/ic-tablet.jpg','./art/ic-news.jpg','./art/ic-desk.jpg','./art/ic-lecture.jpg','./art/ic-msg.jpg','./art/ic-archive.jpg','./art/ic-career.jpg','./art/banner-gavel.jpg','./icon-512.png','./apple-touch-icon.png',
 './art/painted.js','./names.js','./people_facts.js','./real_names.js','./more.js','./deep_case_engine.js','./story_engine.js','./case_pack_engine.js','./curated_index.js','./continuity_engine.js','./npc_life_justice.js','./family_engine.js',
 './config.js','./auth_gate.js','./ai_bridge.js','./colleague_court.js','./career_life.js','./life_decisions.js','./life.js','./life_play.js','./npc_court_memory.js','./save_store.js','./avatar_system.js','./viewport_fix.js','./court_visuals.js','./court_visuals.css','./career_balance.js','./start_cards.js','./traits.js','./game_runtime.js','./game_hearings.js','./game_professions.js','./game_ui.js','./trial_core.js','./hearing_events.js','./media_desk.js','./world_sheets_index.js','./match_play.js','./short_index.js','./short.js','./trial_play.js','./world_feed.js','./people_map.js','./people_art.js','./v6_world.js','./app_install.js','./play_loop.js','./career_run.js','./season.js','./finale.js','./story.js','./saga.js','./days.js','./prologue.js','./work.js','./bench.js','./counsel.js','./meet.js','./ranks.js','./tempt_more.js','./destiny.js','./work_play.js','./precedents.js','./circle.js','./towns.js','./firms.js','./stocks.js','./econ.js','./perks.js','./market.js','./offices.js','./seats.js','./seats_data.js','./saga_friend.js','./saga_smile.js','./saga_card.js','./saga_seven.js','./saga_swap.js','./bourse.js','./pump.js','./shelf.js','./credit.js','./wave.js','./fate.js','./lifelog.js','./firstday.js','./longcase_s11.js','./longcase.js','./arcs.js','./ripple.js','./ties.js','./card.js','./mates.js','./home_debt.js','./tuition.js','./love.js','./gifts.js','./wager.js','./growth.js','./crisis.js','./lotto.js','./gear.js','./bond.js','./folk.js','./album.js','./letters.js','./again.js','./viz.js','./book.js','./kin.js','./parents.js','./campus.js','./uni.js','./youth.js','./term.js','./moot_data.js','./moot.js','./birth.js','./tutor.js','./high.js','./month.js','./quick_trial.js','./court_press.js','./juice.js','./nature.js','./polish.js','./nav.js','./phone_data.js','./phone.js',
 './content-packs/index.json','./content-packs/beta-weekend-100-v1.json','./content-packs/v6-new-30-v1.json'];
/* v8.2.3: each case's courtroom detail is fetched when needed (case-data/); the worker still keeps all of it for
 * offline play, listed in case-data/manifest.json and fetched after the app shell. */
const caseData=c=>fetch('./case-data/manifest.json',{cache:'reload'}).then(r=>r.json()).then(m=>c.addAll(m.files.map(f=>'./case-data/'+f))).catch(()=>{});
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES).then(()=>Promise.all([caseData(c),cacheFaces(c),paint(c)]))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 if(/\/art\/(people|place|trip|home|map|catalog|journey)\/[^/]+\.webp$/.test(new URL(event.request.url).pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE),hit=await cache.match(event.request);
   if(hit)return hit;
   const res=await fetch(event.request);
   if(res.ok)await cache.put(event.request,res.clone()).catch(()=>{});
   return res;
  })());
  return;
 }
 event.respondWith(fetch(event.request).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(event.request,copy))}return res}).catch(()=>caches.match(event.request)));
});
