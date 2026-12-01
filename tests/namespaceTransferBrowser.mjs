/** P08-J: run actual fixed-public and candidate modules on one origin in each engine.
 * All records are synthetic; no data from actual users is included.
 * This is module-level real browser storage integration, not UI acceptance. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const prior=process.env.P08J_PUBLIC_SOURCE;
assert(prior,'fixed public checkout required');
const engine=process.env.RUNNING_APP_BROWSER_ENGINE==='webkit'?'webkit':'chromium';
const mime={'.js':'text/javascript;charset=utf-8','.html':'text/html;charset=utf-8','.json':'application/json','.css':'text/css;charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
let deployed='old',deliveryBlocked=false;
const server=createServer(async(req,res)=>{
 try{
  const path=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const [_,version,...parts]=path.split('/');
  assert(['old','new','app'].includes(version));
  if(deliveryBlocked&&version==='app'){req.socket.destroy();return;}
  const base=(version==='app'?deployed:version)==='old'?resolve(prior):root;
  if(parts.join('/')==='check.html'){res.setHeader('Content-Type',mime['.html']);res.end('<!doctype html><title>Namespace transfer</title>');return;}
  const file=resolve(base,...(parts.join('/')?parts:['index.html']));assert(file.startsWith(base+sep));
  res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');res.end(await readFile(file));
 }catch{res.statusCode=404;res.end('Not found');}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true});
const origin='http://127.0.0.1:'+server.address().port;
const seedPublic = async () => {
 const m=async p=>import(new URL('./ui/'+p+'.js',location.href).href);
 const [canonical,manual,gps,annotations,base,portable,privateFlow,rest,home,insights,intent,course,record,notes,layout,settings,lock]=await Promise.all(['manualRunCanonical','manualRunStore','gpsReplayIndexedDbStore','annotationStore','dataManagement','portableDataV2','gpsPrivatePortableUiFlow','restDayStore','homeExperience','conditionInsights','actionIntentStore','coursePresetStore','recordExperience','explorationExperience','homeDashboardLayout','settingsExperience','manualRunLock'].map(m));
 const check=(value,label)=>{if(!value?.ok)throw Error(label+': '+JSON.stringify(value));return value};
 check(await canonical.initialize(),'canonical');
 const draft={date:'2026-11-21',distance:'6',hours:'',minutes:'33',seconds:'',rofBefore:0,rofAfter:null,steps:'',stepsProvenance:'UNKNOWN',activityGait:'RUNNING',runningFormat:'CONTINUOUS_RUN',memo:'Synthetic P08-J manual',shoeName:'',courseName:''};
 const saved=check(await lock.withManualRunWriteLock(()=>canonical.mutate(s=>manual.saveManualRun(s,draft))),'manual');
 const storage=canonical.viewStorage(localStorage),date='2026-11-20';
 check(rest.saveRestDay(storage,{date,memo:'Synthetic rest',bodyObservation:'Synthetic observation',environmentNote:'Synthetic condition'}),'rest');
 check(home.saveCondition(storage,{date,sleepMinutes:420,sleepSource:'duration',feeling:'良い',memo:'Synthetic condition'}),'daily');
 check(insights.addConditionInsight(storage,home.readConditions(storage),date,'Synthetic comparison'),'insight');
 check(intent.createLifeIntent(storage,{date,source:'self-reported',minutes:420}),'intent');
 const cDraft={courseName:'Synthetic course',gradeMode:'FLAT',surfaceMode:'UNKNOWN'};
 check(course.saveCoursePreset(storage,cDraft,record.initialCourseUi(cDraft)),'course');
 const n=notes.makeUi(storage);check(notes.saveNote(n,'Synthetic original note',{focusRunId:saved.record.id,manualRuns:manual.readManualRuns(storage)}),'note');
 check(notes.editNote(n,n.notes[0].id,'Synthetic revised note'),'edit note');
 check(layout.saveHomeDashboardLayout(storage,layout.defaultHomeDashboardLayout()),'layout');
 check(settings.saveProfile(storage,{nickname:'Synthetic P08J',purpose:'learn',heightCm:'',weightKg:'',ageBand:''}),'profile');
 check(settings.saveDisplay(storage,{textSize:'large',motion:'reduce',language:'en'}),'display');
 // Demonstrate the actual pre-existing public export conflict before a positive fixture.
 const displayFailure=await canonical.snapshotTask(localStorage,s=>base.exportPortableBackup(s));
 // This is a synthetic fixture only, using the historically accepted display shape.
 // Never ask a real user to modify or remove their stored settings to make export work.
 storage.setItem(settings.DISPLAY_KEY,JSON.stringify({textSize:'large',motion:'reduce'}));
 const t=1700000000000,track=[0,.015,.03].map((km,i)=>({lat:37+i*.000135,lon:139.5,ele:null,altitudeAccuracy:null,altitudeQuality:'missing',km,t:t+i*5000,breakBefore:i===0,activity:'RUNNING'}));
 const session={phase:'finished',activity:'RUNNING',distanceM:30,elapsedMs:10000,accepted:3,rejected:0,track,trackSimplified:false,replayTrackAvailable:true,replayTrack:track.map(p=>({t:p.t,km:p.km,breakBefore:p.breakBefore})),flags:[]};
 const g=check(await gps.saveGpsV2Run(session,{saveDetails:true,date:'2026-11-21'}),'GPS');
 const ref={sourceType:'GPS_V2',recordId:g.summary.id},manRef={sourceType:'MANUAL',recordId:saved.record.id};
 const opened=check(await annotations.openAnnotationStore(),'annotation db');
 for(const [i,r] of [manRef,ref].entries())check(await annotations.appendAnnotation(opened.value.db,{recordRef:r,fieldKey:i?'rofAfter':'mentalExperience',operation:'ADD',payload:i?{score:0}:{answer:'FELT'},expectedHeadEventId:null,expectedRevision:0,eventId:'evt-p08j-00000'+i,clientRequestId:'req-p08j-00000'+i,declaredPhase:'UNSPECIFIED',timeBasis:'UNKNOWN',assessedAt:null,enteredAt:'2026-11-21T02:00:00.000Z'}),'annotation');
 opened.value.db.close();
 const first=check(await gps.commitGpsV2ReflectionChange({action:'CREATE',recordRef:ref,noteId:'gps-refnote-p08j-active-0001',requestId:'gps-refrequest-p08j-create-0001',expectedRevision:0,expectedLastEventId:null,text:'Synthetic GPS original private'}),'GPS note create');
 check(await gps.commitGpsV2ReflectionChange({action:'EDIT',recordRef:ref,noteId:first.noteId,requestId:'gps-refrequest-p08j-edit-0001',expectedRevision:first.revision,expectedLastEventId:first.latestEventId,text:'Synthetic GPS current private'}),'GPS note edit');
 const del=check(await gps.commitGpsV2ReflectionChange({action:'CREATE',recordRef:ref,noteId:'gps-refnote-p08j-deleted-0002',requestId:'gps-refrequest-p08j-create-0002',expectedRevision:0,expectedLastEventId:null,text:'Synthetic GPS deleted private'}),'GPS note create 2');
 check(await gps.commitGpsV2ReflectionChange({action:'DELETE',recordRef:ref,noteId:del.noteId,requestId:'gps-refrequest-p08j-delete-0002',expectedRevision:del.revision,expectedLastEventId:del.latestEventId}),'GPS note delete');
 const exportWith=(callback)=>lock.withManualRunWriteLock(()=>canonical.snapshotTask(localStorage,callback));
 const v1=check(await exportWith(s=>base.exportPortableBackup(s,{includeGps:true})),'v1');
 const v2=check(await exportWith(s=>portable.exportPortableBackup(s,{includeGps:true})),'v2');
 const noGps=check(await exportWith(s=>portable.exportPortableBackup(s,{includeGps:false})),'v2 no gps');
 const v3=check(await exportWith(s=>privateFlow.exportPrivatePortableV3(s)),'v3');
 const b=JSON.parse(v3.text);if(Object.values(b.local).some(x=>x===null))throw Error('Not all 10 fields seeded '+JSON.stringify(Object.keys(b.local).filter(k=>b.local[k]===null)));
 localStorage.setItem('runload-v2-learning-checklist-v1','{"version":1,"done":["pace-basics"]}');
 localStorage.setItem('unrelated-local-key','preserve');sessionStorage.setItem('runload-v2-pending-manual-commit-id','old-receipt');sessionStorage.setItem('unrelated-session-key','preserve');
 return {v1:v1.text,v2:v2.text,v3:v3.text,noGps:noGps.text,displayFailure:{ok:displayFailure.ok,reason:displayFailure.reason},manualId:saved.record.id,gpsId:g.summary.id,fields:Object.keys(b.local),annotationCount:b.annotations.events.length,privateNotes:b.gpsReflections.contents.length,privateEvents:b.gpsReflections.events.length};
}
;
const restoreCandidate = async seed => {
 const m=async p=>import(new URL('./ui/'+p+'.js',location.href).href);
 const [canonical,manual,gps,base,portable,privateFlow,lock,cleanup,ann]=await Promise.all(['manualRunCanonical','manualRunStore','gpsReplayIndexedDbStore','dataManagement','portableDataV2','gpsPrivatePortableUiFlow','manualRunLock','previousNamespaceCleanup','annotationStore'].map(m));
 const check=(v,l)=>{if(!v?.ok)throw Error(l+': '+JSON.stringify(v));return v};
 const truth=(v,l)=>{if(!v)throw Error(l)};
 const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
 const eq=(a,b,l)=>truth(JSON.stringify(sorted(a))===JSON.stringify(sorted(b)),l);
 check(await canonical.initialize(),'new canonical');
 const storage=canonical.viewStorage(localStorage),before=await canonical.readCanonical();
 truth(before.raw===null,'no silent old manual migration');truth((await gps.readGpsV2Summaries()).records.length===0,'no silent old GPS migration');
 truth(base.DATA_KEYS.every(k=>storage.getItem(k)===null),'new local namespace not empty');
 const previousLocal=Object.fromEntries(cleanup.PREVIOUS_LOCAL_RESET_KEYS.map(k=>[k,localStorage.getItem(k)]));
 const exportCurrent=()=>lock.withManualRunWriteLock(()=>canonical.snapshotTask(localStorage,s=>privateFlow.exportPrivatePortableV3(s)));
 const restore=text=>lock.withManualRunWriteLock(()=>privateFlow.restorePrivatePortableV3(storage,text,{confirmed:true,restoreOthers:async v2=>{
  const saved=await canonical.portableMutation(localStorage,s=>portable.restorePortableBase(s,v2));return saved.ok?portable.restorePortableAnnotations(v2,saved):saved;
 }}));
 truth(base.inspectPortableBackup(seed.v1).ok,'current v1 failed');truth(portable.inspectPortableBackup(seed.v2).ok,'current v2 failed');
 const noGps=JSON.parse(seed.noGps);truth(noGps.gps===null&&noGps.annotations.events.length===1,'old opt-out');
 const incoming=JSON.parse(seed.v3);
 const missing=structuredClone(incoming);delete missing.local.manualRuns;
 truth(!(await privateFlow.preflightPrivatePortableRestore(storage,JSON.stringify(missing))).ok,'missing manual field accepted');
 const corrupt=structuredClone(incoming);corrupt.annotations.events.find(e=>e.recordRef.sourceType==='MANUAL').payload={answer:'NOT_FELT'};
 truth(!(await privateFlow.preflightPrivatePortableRestore(storage,JSON.stringify(corrupt))).ok,'tampered annotation accepted');
 const badGps=structuredClone(incoming);badGps.gps.details=[];
 truth(!(await privateFlow.preflightPrivatePortableRestore(storage,JSON.stringify(badGps))).ok,'missing route accepted');
 const legacy=structuredClone(incoming);legacy.gps.format='runload-gps-v2-backup';
 truth(!(await privateFlow.preflightPrivatePortableRestore(storage,JSON.stringify(legacy))).ok,'retired header accepted');
 const noConfirm=await privateFlow.restorePrivatePortableV3(storage,seed.v3,{confirmed:false,restoreOthers:async()=>{throw Error('must not write')}});
 truth(!noConfirm.ok,'no consent accepted');truth((await canonical.readCanonical()).raw===before.raw,'negative changed manual');truth((await gps.readGpsV2Summaries()).records.length===0,'negative changed GPS');
 check(await privateFlow.preflightPrivatePortableRestore(storage,seed.v3),'preflight');
 check(await restore(seed.v3),'restore');
 const after=check(await exportCurrent(),'after export'),data=JSON.parse(after.text);
 const strip=x=>{const c=structuredClone(x);delete c.exportedAt;return c};eq(strip(data),strip(incoming),'roundtrip payload differs');
 truth(data.gpsReflections.contents.length===1&&data.gpsReflections.events.length===4,'private data count');
 truth(!JSON.stringify(data).includes('Synthetic GPS deleted private')&&!JSON.stringify(data).includes('Synthetic GPS original private'),'historical private text leaked');
 check(await restore(seed.v3),'repeat restore');eq(strip(JSON.parse(check(await exportCurrent(),'repeat export').text)),strip(incoming),'repeat altered data');
 const conflict=structuredClone(incoming);const pr=JSON.parse(conflict.local.profile);pr.nickname='Synthetic conflict';conflict.local.profile=JSON.stringify(pr);
 truth(!(await privateFlow.preflightPrivatePortableRestore(storage,JSON.stringify(conflict))).ok,'profile conflict accepted');
 eq(strip(JSON.parse(check(await exportCurrent(),'conflict export').text)),strip(incoming),'conflict altered data');
 eq(Object.fromEntries(cleanup.PREVIOUS_LOCAL_RESET_KEYS.map(k=>[k,localStorage.getItem(k)])),previousLocal,'old local changed during restore');
 // Previous DBs still exist and old records are not erased by startup/restore.
 const priorDbs=(await indexedDB.databases()).map(x=>x.name);truth(cleanup.PREVIOUS_DATABASES.slice(0,3).every(x=>priorDbs.includes(x)),'old database removed');
 return {status:'PASS',oldDataUnchangedBeforeErase:true};
}
;
const eraseCandidate = async seed => {
 const m=async p=>import(new URL('./ui/'+p+'.js',location.href).href);
 const [canonical,manual,gps,base,portable,privateFlow,lock,cleanup,ann]=await Promise.all(['manualRunCanonical','manualRunStore','gpsReplayIndexedDbStore','dataManagement','portableDataV2','gpsPrivatePortableUiFlow','manualRunLock','previousNamespaceCleanup','annotationStore'].map(m));
 const check=(v,l)=>{if(!v?.ok)throw Error(l+': '+JSON.stringify(v));return v};
 const truth=(v,l)=>{if(!v)throw Error(l)};
 const sorted=x=>Array.isArray(x)?x.map(sorted):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sorted(x[k])])):x;
 const eq=(a,b,l)=>truth(JSON.stringify(sorted(a))===JSON.stringify(sorted(b)),l);
 check(await canonical.initialize(),'new canonical before erasure');
 const storage=canonical.viewStorage(localStorage);
 const exportCurrent=()=>lock.withManualRunWriteLock(()=>canonical.snapshotTask(localStorage,s=>privateFlow.exportPrivatePortableV3(s)));
 let called=false;const denied=await cleanup.eraseAllAcrossNamespaces(()=>{called=true;return {ok:true}},{confirmed:false});truth(!denied.ok&&!called,'unconfirmed erase');
 const blocked=await navigator.locks.request(cleanup.PREVIOUS_WRITE_LOCK,()=>lock.withManualRunWriteLock(()=>cleanup.eraseAllAcrossNamespaces(()=>{called=true;return {ok:true}},{confirmed:true})));
 truth(!blocked.ok&&!called,'competing old lock permitted erase');
 // True app uses explicit delete consent + both locks and the same two-stage adapter.
 sessionStorage.setItem('running-app-v2-pending-gps-operation-v1','new-receipt');
 const erased=check(await lock.withManualRunWriteLock(()=>cleanup.eraseAllAcrossNamespaces(async()=>{const cleared=await canonical.portableMutation(localStorage,s=>portable.removeAllPortableBase(s));return cleared.ok?portable.removeAllPortableAnnotations(cleared):cleared;},{confirmed:true})),'explicit erase');
 truth((await canonical.readCanonical()).raw===null,'manual remains');truth((await gps.readGpsV2Summaries()).records.length===0,'gps remains');
 const empty=JSON.parse(check(await exportCurrent(),'empty export').text);truth(empty.annotations.events.length===0&&empty.gpsReflections.events.length===0&&empty.gpsReflections.contents.length===0,'annotations/private remain');
 truth(cleanup.PREVIOUS_LOCAL_RESET_KEYS.every(k=>localStorage.getItem(k)===null),'old local remains');truth(cleanup.RESET_SESSION_KEYS.every(k=>sessionStorage.getItem(k)===null),'receipts remain');
 const finalDbs=(await indexedDB.databases()).map(x=>x.name);truth(cleanup.PREVIOUS_DATABASES.every(x=>!finalDbs.includes(x)),'old DB remains');
 truth(localStorage.getItem('unrelated-local-key')==='preserve'&&sessionStorage.getItem('unrelated-session-key')==='preserve','unrelated data erased');
 return {status:'PASS',sourceFields:seed.fields.length,annotations:seed.annotationCount,privateNotes:seed.privateNotes,privateEvents:seed.privateEvents,neutralV1V2V3:true,unchangedRoundTrip:true,explicitErase:true,negativeCases:['missing manual','tampered annotation','missing GPS route','retired header','private consent absent','profile conflict','erase consent absent','old lock busy'],oldDataUnchangedBeforeErase:true,unrelatedPreserved:true,displayFailure:seed.displayFailure};
}
;
const readOld=async()=>{
 const m=p=>import(new URL('./ui/'+p+'.js',location.href).href);
 const [canonical,privateFlow,lock]=await Promise.all(['manualRunCanonical','gpsPrivatePortableUiFlow','manualRunLock'].map(m));
 const opened=await canonical.initialize();if(!opened.ok)throw Error(opened.reason);
 const result=await lock.withManualRunWriteLock(()=>canonical.snapshotTask(localStorage,s=>privateFlow.exportPrivatePortableV3(s)));
 if(!result.ok)throw Error(result.reason);const data=JSON.parse(result.text);delete data.exportedAt;return data;
};
/** Real app/worker update at one unchanged scope. The earlier module test does
 * not count as proof of user-facing file download, restore, or update. */
async function updateUi(){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow',acceptDownloads:true});
 const page=await context.newPage(),errors=[],workerConsole=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Offline cache|Service Worker|service worker/i.test(m.text()))workerConsole.push({type:m.type(),text:m.text()});});page.setDefaultTimeout(25000);
 // Observe the native registration made by the application. Do not register a
 // test worker, replace the registration promise, or retry an update assertion.
 await page.addInitScript(()=>{
  if(!navigator.serviceWorker)return;
  const container=navigator.serviceWorker,original=container.register;
  const events=[];let actual=null;
  const describe=w=>w?{scriptURL:w.scriptURL,state:w.state}:null;
  const snapshot=r=>r?{scope:r.scope,active:describe(r.active),waiting:describe(r.waiting),installing:describe(r.installing)}:null;
  Object.defineProperty(window,'__p09RegistrationObservation',{value:{get actual(){return actual;},events,snapshot}});
  container.register=function(...args){
   const promise=Reflect.apply(original,this,args);
   promise.then(r=>{actual=r;events.push({event:'native-register-resolved',registration:snapshot(r)});r.addEventListener('updatefound',()=>events.push({event:'updatefound',registration:snapshot(r)}));},error=>events.push({event:'register-rejected',error:String(error)}));
   return promise;
  };
  container.addEventListener('controllerchange',()=>events.push({event:'controllerchange',controller:describe(container.controller)}));
 });
 const host=origin+'/app/',oldRelease='20261129-gps-controls-v1';
 // Expected candidate release is taken from the checked-out source, not the
 // running page. Require both independent release declarations to agree.
 const candidateWorker=await readFile(resolve(root,'sw.js'),'utf8');
 const candidatePage=await readFile(resolve(root,'index.html'),'utf8');
 const newRelease=candidateWorker.match(/const CACHE="running-app-ui-shell-([^"]+)";/)?.[1];
 assert.ok(newRelease&&newRelease!==oldRelease,'candidate worker must declare a distinct release');
 const pageReleases=[...candidatePage.matchAll(/src="\.\/pwa\.js\?v=([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(pageReleases,[newRelease],'candidate HTML and worker release must agree');
 const oldCache='runload-ui-next-shell-'+oldRelease,newCache='running-app-ui-shell-'+newRelease,otherCache='runload-ui-next-shell-other-scope';
 const canonical=x=>{const a=JSON.parse(x);delete a.exportedAt;return a;};
 const openBackup=async()=>{const panel=page.locator('.s2-item').filter({has:page.locator('[data-dm-include-gps]')});await panel.waitFor({state:'attached'});if(!await panel.evaluate(el=>el.open))await panel.locator(':scope > summary').click();return page.locator('[data-dm-ui]');};
 const download=async area=>{const [file]=await Promise.all([page.waitForEvent('download',{timeout:20000}),area.locator('[data-dm-export]').click()]);const text=await readFile(await file.path(),'utf8');await page.waitForFunction(()=>/ファイルの保存を開始しました|download|saving/i.test(document.querySelector('[data-dm-ui] [role=status]')?.textContent||''));return text;};
 const release=async(legacy,expected)=>{await page.waitForFunction(async({legacy,expected})=>{const worker=navigator.serviceWorker.controller;if(!worker)return false;return await new Promise(resolve=>{const c=new MessageChannel();const timer=setTimeout(()=>{c.port1.close();resolve(false)},1200);c.port1.onmessage=e=>{clearTimeout(timer);c.port1.close();resolve(e.data?.type===(legacy?'RUNLOAD_RELEASE':'RUNNING_APP_RELEASE')&&e.data.release===expected)};worker.postMessage({type:legacy?'RUNLOAD_GET_RELEASE':'RUNNING_APP_GET_RELEASE'},[c.port2]);});},{legacy,expected},{timeout:90000});};
 try{
  // The seed uses the prior module APIs, then the actual UI reads them on boot.
  await page.goto(host+'check.html');const seed=await page.evaluate(seedPublic);
  await page.evaluate(()=>localStorage.setItem('runload-v2-introduction-preview-v1',JSON.stringify({completed:true,language:'ja'})));
  await page.goto(host+'#/settings',{waitUntil:'load'});await release(true,oldRelease);
  assert.equal(await page.locator('#app-update-notice').count(),0);
  let area=await openBackup();assert.equal(await area.locator('[data-dm-include-gps]').isChecked(),false);assert.equal(await area.locator('[data-dm-include-private]').isDisabled(),true);
  await area.locator('[data-dm-include-gps]').check();await area.locator('[data-dm-include-private]').check();
  const oldText=await download(area);assert.deepEqual(canonical(oldText),canonical(seed.v3),'old UI V3 must include every seeded field');
  // The prior release deletes every other old-prefixed cache during activation.
  // clients.claim() runs concurrently; a release reply is not proof that deletion finished.
  // Create the other-scope sentinel only after native active/controller are activated.
  await page.waitForFunction(expectedScope=>{
   const r=window.__p09RegistrationObservation?.actual,controller=navigator.serviceWorker.controller;
   return !!(r?.scope===expectedScope&&r.active?.state==='activated'&&controller?.state==='activated'&&!r.installing&&!r.waiting&&r.active.scriptURL===new URL('sw.js',expectedScope).href&&controller?.scriptURL===r.active.scriptURL);
  },host,{timeout:90000});
  // Positive fixture uses accepted historical display shape, not a claim that the
  // currently deployed UI can export every real user's saved preferences.
  await page.evaluate(async({otherCache})=>{const c=await caches.open(otherCache);await c.put(location.origin+'/other/index.html',new Response('other scope'));window.__p08kDocument='old-page';},{otherCache});
  const before=await page.evaluate(async()=>({local:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('runload-v2-')).sort().map(k=>[k,localStorage.getItem(k)])),db:(await indexedDB.databases()).map(x=>x.name).filter(k=>k.startsWith('runload-v2-')).sort()}));
  const readOther=async()=>page.evaluate(async k=>{if(!(await caches.keys()).includes(k))return {exists:false,entries:[]};const c=await caches.open(k);const entries=(await c.keys()).map(x=>x.url).sort();const value=await c.match(location.origin+'/other/index.html');return {exists:true,entries,value:value?await value.text():null};},otherCache);
  const expectedOther={exists:true,entries:[origin+'/other/index.html'],value:'other scope'};
  assert.deepEqual(await readOther(),expectedOther,'other-scope fixture must exist before delivery switches');
  const beforeWorker=await page.evaluate(async expectedScope=>{
   const o=window.__p09RegistrationObservation;
   return {native:o.snapshot(o.actual),lookup:o.snapshot(await navigator.serviceWorker.getRegistration(expectedScope)),all:(await navigator.serviceWorker.getRegistrations()).map(o.snapshot),controller:navigator.serviceWorker.controller?.scriptURL,events:o.events};
  },host);console.log('P09 prior worker snapshot '+JSON.stringify(beforeWorker));
  assert.equal(beforeWorker.native.active.state,'activated');assert.equal(beforeWorker.native.waiting,null);assert.equal(beforeWorker.native.installing,null);
  deployed='new';
  await page.evaluate(async expectedScope=>{
   const o=window.__p09RegistrationObservation,r=o?.actual;
   if(r?.scope!==expectedScope||r.active?.state!=='activated'||navigator.serviceWorker.controller?.scriptURL!==r.active.scriptURL)throw Error('native prior registration changed: '+JSON.stringify({actual:o?.snapshot(r),events:o?.events}));
   // This is the original native registration returned to the production page.
   await r.update();
  },host);
  await page.locator('#app-update-notice').waitFor({state:'visible',timeout:90000});
  await release(true,newRelease);assert.equal(await page.evaluate(()=>window.__p08kDocument),'old-page','no automatic reload before confirmation');
  await page.waitForFunction(async({oldCache,newCache,otherCache})=>{const keys=await caches.keys();return !keys.includes(oldCache)&&keys.includes(newCache)&&keys.includes(otherCache)},{oldCache,newCache,otherCache},{timeout:30000});
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:90000});
  const afterOther=await readOther();console.log('P09 other-scope cache after activation '+JSON.stringify(afterOther));assert.deepEqual(afterOther,expectedOther,'unrelated cache contents must be unchanged after candidate activation');
  await page.locator('#app-update-notice button').first().click();
  await page.waitForFunction(expected=>Array.from(document.querySelectorAll('script[src]')).some(el=>{const u=new URL(el.src);return u.origin===location.origin&&u.pathname.endsWith('/pwa.js')&&u.searchParams.get('v')===expected;}),newRelease,{timeout:40000});await release(false,newRelease);
  // The new namespace does not silently copy the previous consent. Explicitly
  // complete the normal new first-use flow; do not set display/profile keys.
  const next=page.locator('[data-onboard-next]');await next.waitFor({state:'visible'});await next.click();await page.locator('[data-onboard-terms]').check();await page.locator('[data-onboard-privacy]').check();await next.click();await page.locator('[data-onboard-skip-guide]').click();await page.locator('[data-onboard-skip-profile]').click();
  await page.goto(host+'#/settings',{waitUntil:'load'});area=await openBackup();
  const empty=await page.evaluate(async()=>{const m=await import('./ui/manualRunCanonical.js');return (await m.readCanonical()).raw;});assert.equal(empty,null,'new canonical initially empty');
  await area.locator('[data-dm-file]').setInputFiles({name:'synthetic-v3.json',mimeType:'application/json',buffer:Buffer.from(oldText)});
  await area.locator('[data-dm-private-restore-agree]').waitFor();assert.equal(await area.locator('[data-dm-restore]').isDisabled(),true);await area.locator('[data-dm-private-restore-agree]').check();
  if(await area.locator('[data-dm-safety]').count())throw Error('unexpected pre-existing new portable data; do not silently override');
  await Promise.all([page.waitForEvent('load',{timeout:40000}),area.locator('[data-dm-restore]').click()]);area=await openBackup();
  await area.locator('[data-dm-include-gps]').check();await area.locator('[data-dm-include-private]').check();const newText=await download(area);assert.deepEqual(canonical(newText),canonical(oldText),'UI round trip V3');
  // Real UI change to English must now permit export, unlike prior release.
  const lang=page.locator('[data-settings-language="en"]');await lang.locator('xpath=ancestor::details').locator(':scope > summary').click();await lang.click();await page.waitForFunction(()=>document.documentElement.lang==='en');area=await openBackup();if(!await area.locator('[data-dm-include-gps]').isChecked())await area.locator('[data-dm-include-gps]').check();if(!await area.locator('[data-dm-include-private]').isChecked())await area.locator('[data-dm-include-private]').check();
  const englishText=await download(area);const english=canonical(englishText),original=canonical(oldText);const prefs=JSON.parse(english.local.displayPreferences);assert.equal(prefs.language,'en');english.local.displayPreferences=original.local.displayPreferences;assert.deepEqual(english,original,'only explicit display setting changed');
  const after=await page.evaluate(async()=>({local:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('runload-v2-')).sort().map(k=>[k,localStorage.getItem(k)])),db:(await indexedDB.databases()).map(x=>x.name).filter(k=>k.startsWith('runload-v2-')).sort()}));assert.deepEqual(after,before,'old data/DB inventory unchanged');
  if(engine==='chromium')await context.setOffline(true);else deliveryBlocked=true;
  await page.goto(host+'#/result?record='+encodeURIComponent(seed.manualId),{waitUntil:'load',timeout:40000});await page.locator('.rv4-distance strong').waitFor();assert.match(await page.locator('.rv4-distance strong').innerText(),/6\.00/);
  await page.goto(host+'#/exploration-tree?record='+encodeURIComponent(seed.manualId),{waitUntil:'load',timeout:40000});await page.locator('.xc-record-context').waitFor();
  await page.goto(host+'#/learning',{waitUntil:'load',timeout:40000});await page.locator('.lc-panel').first().waitFor();
  const result={engine,status:'PASS',oldRelease,newRelease,actualSettingsDownload:true,explicitUpdate:true,noAutoReload:true,oldCacheRemoved:true,unrelatedCachePreserved:true,actualFilePickerAndRestore:true,roundTripV3:true,languageExport:true,oldDataUnchanged:true,offline:engine==='chromium'?'browser-offline':'origin-disconnected-real-cache',actualPhysicalInstall:false,oldDisplayFailureStillRequiresPrePublicationPath:true};
  assert.deepEqual(errors,[]);console.log(JSON.stringify(result,null,2));const out=resolve(root,'audit-output','namespace-update-ui-'+engine);await mkdir(out,{recursive:true});await writeFile(resolve(out,'result.json'),JSON.stringify(result,null,2));
 }catch(error){
  try{const observed=await page.evaluate(async()=>{const o=window.__p09RegistrationObservation;return {href:location.href,native:o?.snapshot(o.actual),controller:navigator.serviceWorker.controller?.scriptURL,registrations: o?(await navigator.serviceWorker.getRegistrations()).map(o.snapshot):[],events:o?.events};});console.error('P09 worker failure diagnostics '+JSON.stringify({observed,workerConsole,errors}));}catch(diagnosticError){console.error('P09 diagnostics unavailable '+String(diagnosticError));}
  throw error;
 }finally{deliveryBlocked=false;await context.close();}
}
try{
 if(process.env.P08K_UPDATE_UI==='1'){await updateUi();}
 else{
 const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/old/check.html');const seed=await page.evaluate(seedPublic);
 assert.equal(seed.displayFailure.ok,false,'known old display issue must be reproduced, not hidden');
 await page.goto(origin+'/new/check.html');await page.evaluate(restoreCandidate,seed);
 const oldPage=await context.newPage();await oldPage.goto(origin+'/old/check.html');
 const incoming=JSON.parse(seed.v3);delete incoming.exportedAt;
 assert.deepEqual(await oldPage.evaluate(readOld),incoming,'previous records must remain unchanged after restore');
 await oldPage.close();
 const result=await page.evaluate(eraseCandidate,seed);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({engine,...result},null,2));
 const out=resolve(root,'audit-output','namespace-transfer-'+engine);await mkdir(out,{recursive:true});
 await writeFile(resolve(out,'result.json'),JSON.stringify({engine,...result},null,2));
 await context.close();
 }
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
