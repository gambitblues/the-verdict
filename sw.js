/* THE VERDICT service worker — network first, offline fallback. Bump CACHE on every release. */
const CACHE='the-verdict-v11.3.0'; // v11.3.0: rendered category art, solid bars, concrete case briefs
const FILES=['./','./index.html','./game.css','./manifest.webmanifest','./icon.svg','./icon-192.png','./art/courtroom.jpg','./art/evidence-docs.jpg','./art/cat-homicide.jpg','./art/cat-sexual.jpg','./art/cat-violence.jpg','./art/cat-financial.jpg','./art/cat-property.jpg','./art/cat-reputation.jpg','./art/cat-civil.jpg','./art/cat-family.jpg','./art/cat-professional.jpg','./art/cat-public.jpg','./art/home-chambers.jpg','./art/banner-gavel.jpg','./icon-512.png','./apple-touch-icon.png',
 './names.js','./deep_case_engine.js','./story_engine.js','./case_pack_engine.js','./curated_index.js','./continuity_engine.js','./npc_life_justice.js','./family_engine.js',
 './config.js','./auth_gate.js','./ai_bridge.js','./shared_world.js','./colleague_court.js','./career_life.js','./npc_court_memory.js','./save_store.js','./avatar_system.js','./viewport_fix.js','./court_visuals.js','./court_visuals.css','./career_balance.js','./game_runtime.js','./game_hearings.js','./game_professions.js','./chambers_art.js','./chambers_art.css','./p4_native_court.css','./game_ui.js','./trial_core.js','./hearing_events.js','./media_desk.js','./match_engine.js','./world_sheets_index.js','./match_play.js','./trial_play.js','./world_feed.js','./people_map.js','./v6_world.js','./app_install.js',
 './content-packs/index.json','./content-packs/starter-v1.json','./content-packs/beta-weekend-100-v1.json','./content-packs/v6-new-30-v1.json','./content-packs/narrative-100-v1.json',
 './content-packs/drama-100-v1.json','./content-packs/court-editorial-100-v1.json','./content-packs/forensic-detail-33-v1.json'];
/* v8.2.3: each case's courtroom detail is fetched when needed (case-data/); the worker still keeps all of it for
 * offline play, listed in case-data/manifest.json and fetched after the app shell. */
const caseData=c=>fetch('./case-data/manifest.json',{cache:'reload'}).then(r=>r.json()).then(m=>c.addAll(m.files.map(f=>'./case-data/'+f))).catch(()=>{});
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES).then(()=>caseData(c))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
 event.respondWith(fetch(event.request).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(event.request,copy))}return res}).catch(()=>caches.match(event.request)));
});
