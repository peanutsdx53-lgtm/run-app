/** Offline scope: initial visit without a cache fails; installed shell retains recorded data.
 * The application must register its own service worker in a trustworthy localhost context.
 * Never work around a broken production registration path by manually registering in tests.
 */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
 try{
  const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
  if(!(path===root||path.startsWith(root+sep)))throw Error('outside');
  const file=path===root?resolve(root,'index.html'):path;
  res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
  res.end(await readFile(file));
 }catch{res.statusCode=404;res.end('not found');}
});
await new Promise(done=>server.listen(4179,'127.0.0.1',done));
const browser=await chromium.launch({headless:true,...(process.env.RUNNING_APP_CHROME?{executablePath:process.env.RUNNING_APP_CHROME}:{})});
const host='http://127.0.0.1:4179/';
try{
 const virgin=await browser.newContext({serviceWorkers:'allow'});
 await virgin.setOffline(true);
 const first=await virgin.newPage();
 let booted=false;
 try{await first.goto(host+'#/record',{timeout:6000,waitUntil:'domcontentloaded'});booted=await first.locator('[data-draft="date"]').count()>0;}catch{}
 assert.equal(booted,false,'new offline user cannot open uncached app');
 await virgin.close();
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await context.newPage();page.setDefaultTimeout(18000);
 await page.addInitScript(()=>localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:'ja'})));
 await page.goto(host+'#/record',{waitUntil:'networkidle'});
 await page.locator('[data-draft="date"]').waitFor();
 const installed=await page.evaluate(async()=>{
  const ready=await navigator.serviceWorker.ready;
  const actual=await navigator.serviceWorker.getRegistration('./');
  return {active:!!actual?.active,scope:actual?.scope,secure:window.isSecureContext};
 });
 assert.equal(installed.secure,true,'localhost is a secure context');
 assert.equal(installed.active,true,'app itself registers the service worker, with no test bypass');
 assert.equal(installed.scope,host,'registered scope is the app origin');
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:40000});
 const activeRelease=await page.evaluate(async()=>{
  const controller=navigator.serviceWorker.controller;
  if(!controller)return null;
  return await new Promise(resolve=>{
   const channel=new MessageChannel();
   const timeout=setTimeout(()=>resolve(null),2500);
   channel.port1.onmessage=event=>{
    clearTimeout(timeout);resolve(event.data?.type==='RUNNING_APP_RELEASE'?event.data.release:null);
    channel.port1.close();channel.port2.close();
   };
   controller.postMessage({type:'RUNNING_APP_GET_RELEASE'},[channel.port2]);
  });
 });
 assert.ok(activeRelease,'the production worker must answer the release query');
 assert.equal(await page.locator('#app-update-notice').count(),0,'first installation must not claim an update');
 const swSource=await readFile(resolve(root,'sw.js'),'utf8');
 const assets=JSON.parse(swSource.match(/const ASSETS=(\[[^\n]*\]);/)[1]);
 assert.equal(activeRelease,swSource.match(/const CACHE="running-app-ui-shell-([^"]+)"/)[1],'installed active worker matches current cache generation');
 const initialManifest=await page.evaluate(async cachedAssets=>{
  const keys=await caches.keys(),key=keys.find(k=>k.startsWith('running-app-ui-shell-'));
  if(!key)return {total:cachedAssets.length,missing:cachedAssets};
  const cache=await caches.open(key),missing=[];
  for(const relative of cachedAssets){
   if(!(await cache.match(new URL(relative,location.href))))missing.push(relative);
  }
  return {total:cachedAssets.length,missing};
 },assets);
 assert.ok(initialManifest.total>=150,'the initial cache includes all versioned and unversioned critical assets');
 assert.deepEqual(initialManifest.missing,[],'all declared precache keys exist before going offline');
 const appSource=await readFile(resolve(root,'app.js'),'utf8');
 const inquiryImport=appSource.match(/from\s+['"](\.\/ui\/inquiryIntegration\.js(?:\?v=[A-Za-z0-9_-]+)?)['"]/);
 const consultationImport=appSource.match(/\.\/ui\/consultationExperience\.js\?v=[A-Za-z0-9_-]+/);
 assert.ok(consultationImport,'app.js must import a versioned consultation module');
 assert.ok(inquiryImport,'app.js must import the active inquiry integration');
 const html=await readFile(resolve(root,'index.html'),'utf8');
 const appEntry=html.match(/src="(\.\/app\.js\?v=[A-Za-z0-9_-]+)"/);
 assert.ok(appEntry,'versioned current app entry required');
 const required=['./index.html',appEntry[1], './app.js','./ui/manualRunStore.js?v=20261130-inquiry-namespace-v1',consultationImport[0],inquiryImport[1], './ui/inquiryNotes.js','./ui/inquiryTopics.js','./ui/explorationContent.js','./ui/explorationContentView.js','./ui/explorationEvidenceView.js','./ui/explorationContentView.css','./ui/learningContent.js','./ui/learningContentView.js','./ui/learningContentView.css','./ui/referenceEvidenceInfo.js'];
 assert.ok(required.every(x=>assets.includes(x)),'all active inquiry/learning assets must be declared in production precache');
 const missingActive=await page.evaluate(async required=>{
  const keys=await caches.keys(),key=keys.find(k=>k.startsWith('running-app-ui-shell-'));
  if(!key)return required;
  const cache=await caches.open(key),missing=[];
  for(const relative of required)if(!await cache.match(new URL(relative,location.href)))missing.push(relative);
  return missing;
 },required);
 assert.deepEqual(missingActive,[],'actual shell and active inquiry/learning/save dependencies are cached');
 await context.setOffline(true);
 await page.goto(host+'#/record',{waitUntil:'load',timeout:17000});
 await page.locator('[data-draft="date"]').fill('2026-10-30');
 await page.locator('[data-draft="distance"]').fill('4');
 await page.locator('[data-draft="minutes"]').fill('24');
 await page.locator('[data-manual-gait="RUNNING"]').click();
 await page.locator('a[href="#/record-reflection"]').first().click();
 await page.locator('[data-draft="memo"]').fill('オフラインの走行メモ');
 await page.locator('[data-apply]').click();
 await page.locator('[data-open-record-review]').click();
 await page.locator('[data-manual-run-save]').click();
 await page.waitForFunction(()=>location.hash.startsWith('#/result?record='),null,{timeout:18000});
 const state=await page.evaluate(async()=>JSON.parse((await (await import('/ui/manualRunCanonical.js')).readCanonical()).raw));
 assert.equal(state.version,2);assert.equal(state.records.length,1);
 assert.equal(state.records[0].memo,'オフラインの走行メモ');
 await page.reload({waitUntil:'load',timeout:18000});
 await page.locator('.rv4-distance strong').waitFor();
 assert.equal((await page.evaluate(async()=>JSON.parse((await (await import('/ui/manualRunCanonical.js')).readCanonical()).raw))).records[0].id,state.records[0].id);
 assert.equal(await page.evaluate(()=>navigator.onLine),false);
 // Stage 11: one saved run survives a whole offline interpretation and sharing path.
 await page.goto(host+'#/consultation',{waitUntil:'load',timeout:18000});
 await page.locator('[data-metric2-val]').first().waitFor({state:'attached'});
 await page.waitForFunction(()=>document.querySelector('[data-metric2-val]')?.textContent?.includes('4.00 km'),null,{timeout:18000});
 assert.match(await page.locator('[data-metric2-val]').first().innerText(),/4\.00 km/);
 assert.match(await page.locator('[data-source-note="rof"]').innerText(),/同一走行内の時間的な前後差は判定しません|有効な回答がそろっていません/);
 const seenId=await page.locator('#cp-target').inputValue();
 assert.equal(seenId,state.records[0].id,'offline consultation must use the same saved ID');
 await page.goto(host+'#/exploration-tree?record='+encodeURIComponent(state.records[0].id),{waitUntil:'load',timeout:18000});
 await page.locator('.xc-record-context').waitFor({state:'visible'});
 assert.match(await page.locator('.xc-record-context').innerText(),/選んだ走行/);
 assert.match(await page.locator('.xc-record-context a').getAttribute('href'),/#\/result\?record=/);
 await page.goto(host+'#/result?record='+encodeURIComponent(state.records[0].id),{waitUntil:'load',timeout:18000});
 await page.locator('.rv4-distance strong').waitFor();
 assert.match(await page.locator('.rv4-distance strong').innerText(),/4\.00/);
 assert.equal((await page.evaluate(async()=>JSON.parse((await (await import('/ui/manualRunCanonical.js')).readCanonical()).raw))).records[0].id,state.records[0].id);
 assert.equal(await page.evaluate(()=>navigator.onLine),false);
 const uncached=await page.evaluate(async()=>{
  try{await fetch('https://example.com/runload-network-probe',{cache:'no-store'});return false;}catch{return true;}
 });
 assert.equal(uncached,true,'uncached external URL cannot work offline');
 // Same installed PWA must support English without any network translation.
 // Check an existing saved Japanese note and canonical ID remain unchanged.
 const originalRaw=await page.evaluate(async()=> (await (await import('/ui/manualRunCanonical.js')).readCanonical()).raw);
 await page.goto(host+'#/settings',{waitUntil:'load',timeout:18000});
 await page.locator('[data-settings-language="en"]').locator('xpath=ancestor::details').evaluate(el=>{el.open=true;});
 await page.locator('[data-settings-language="en"]').click();
 await page.waitForFunction(()=>document.documentElement.lang==='en',null,{timeout:18000});
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('running-app-v2-display-preferences-v1')).language),'en');
 await page.reload({waitUntil:'load',timeout:18000});
 await page.waitForFunction(()=>document.documentElement.lang==='en',null,{timeout:18000});
 await page.goto(host+'#/result?record='+encodeURIComponent(state.records[0].id),{waitUntil:'load',timeout:18000});
 await page.locator('#activity-result').waitFor();
 await page.waitForFunction(()=>document.querySelector('#activity-result')?.shadowRoot?.querySelector('.rv4-card-heading h2')?.textContent==='Research Reference Values by Body Region',null,{timeout:18000});
 assert.equal((await page.locator('.rv4-note p').allTextContents()).includes('オフラインの走行メモ'),true,'offline English must preserve original Japanese user memo');
 await page.goto(host+'#/learning?lesson=pace-basics',{waitUntil:'load',timeout:18000});
 await page.waitForFunction(()=>document.querySelector('.lc-top h1')?.textContent==='Average pace and splits',null,{timeout:18000});
 await page.goto(host+'#/consultation',{waitUntil:'load',timeout:18000});
 await page.waitForFunction(()=>document.querySelector('.cp-report-head h2')?.textContent==='Activity and Consultation Report',null,{timeout:18000});
 assert.equal(await page.evaluate(()=>navigator.onLine),false,'English screens stay offline');
 assert.equal((await page.evaluate(async()=> (await (await import('/ui/manualRunCanonical.js')).readCanonical()).raw)),originalRaw,'English offline path does not mutate saved records');
 await page.goto(host+'#/settings',{waitUntil:'load',timeout:18000});
 await page.locator('[data-settings-language="ja"]').locator('xpath=ancestor::details').evaluate(el=>{el.open=true;});
 await page.locator('[data-settings-language="ja"]').click();
 await page.waitForFunction(()=>document.documentElement.lang==='ja',null,{timeout:18000});
 assert.equal((await page.evaluate(async()=> (await (await import('/ui/manualRunCanonical.js')).readCanonical()).raw)),originalRaw);
 console.log('PASS installed-offline English: switch/reload, result, learning, consultation and Japanese return; saved original immutable');
 console.log('PASS stage9/11: cold-start offline unavailable; installed cache, canonical ID, consultation, exploration and result survive network cut');
 await context.close();
}finally{await browser.close();await new Promise(done=>server.close(done));}
