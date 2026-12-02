import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const version='20261202-atlas-review-v1';
const pwaVersion='20261202-atlas-review-v1';
const cacheVersion='20261202-atlas-review-v1';
test('all 37 current startup modules load as one concurrent import batch',()=>{
 const app=source('app.js');
 const block=app.slice(app.indexOf('const ['),app.indexOf('const [initialGpsV2Cache,canonicalStartup]'));
 assert.match(block,/await Promise\.all\(\[/);
 assert.equal([...block.matchAll(/import\(["']\.\/ui\//g)].length,37);
 assert.doesNotMatch(block,/=\s*await import\(/);
 assert.ok(block.includes('import("./ui/manualRunCanonical.js")'));
 assert.match(app,/const \[initialGpsV2Cache,canonicalStartup\]=await Promise\.all\(\[/);
 assert.match(app,/let gpsV2Cache=initialGpsV2Cache/);
 assert.match(app,/gpsV2\.readGpsV2Summaries\(\),\s*canonical\.initialize\(\)/);
 assert.doesNotMatch(app,/const canonicalStartup=await canonical\.initialize\(\)/);
});
test('boot shell has meaningful states and retry, never hides a permanent failure',()=>{
 const html=source('index.html'),app=source('app.js');
 assert.match(html,/id="boot-screen"/);
 assert.match(html,/aria-live="polite"/);
 assert.match(html,/prefers-reduced-motion:reduce/);
 assert.match(html,/id="boot-retry".*hidden/);
 assert.match(html,/通常より時間がかかっています/);
 assert.match(html,/画面を開けませんでした/);
 assert.match(html,/画面の準備を続けています/);
 assert.match(app,/window\.appBoot\?\.ready\(\)/);
 assert.match(app,/\)\.catch\(error=>/);
 assert.match(app,/window\.appBoot\?\.fail\(\)/);
 assert.doesNotMatch(html,/RunLoad|ランロード/);
});
test('boot does not request blanket local data deletion, or force artificial delay',()=>{
 for(const src of [source('index.html'),source('pwa.js')]){
  assert.doesNotMatch(src,/localStorage\.clear|indexedDB\.deleteDatabase|caches\.delete/);
 }
 assert.match(source('index.html'),/location\.reload\(\)/);
 assert.doesNotMatch(source('app.js'),/await new Promise\([^)]*setTimeout/);
});
test('PWA precache registration runs after the real first view and keeps full offline assets',()=>{
 const pwa=source('pwa.js'),sw=source('sw.js'),html=source('index.html');
 assert.match(pwa,/app:boot-ready/);
 assert.match(sw,/url\.searchParams\.has\("v"\)/);
 assert.match(sw,/activeCache\.match\(req\)/);
 assert.match(sw,/if\(cachedVersion\)return cachedVersion/);
 assert.match(pwa,/window\.appBoot\.isReady/);
 assert.match(sw,new RegExp('running-app-ui-shell-'+cacheVersion));
 assert.ok(sw.includes('app.js?v='+version));
 assert.ok(sw.includes('pwa.js?v='+pwaVersion));
 assert.ok(html.includes('app.js?v='+version));
 assert.ok(html.includes('pwa.js?v='+pwaVersion));
 const assets=JSON.parse(sw.match(/const ASSETS=(\[[^\n]+\]);/)[1]);
 assert.ok(assets.length>=150,'the installed shell must cache the application and its offline modules');
});


test('PWA update notification checks release identity on foreground without forced reload or storage deletion',()=>{
 const pwa=source('pwa.js'),sw=source('sw.js'),html=source('index.html');
 assert.match(pwa,/visibilitychange/);
 assert.match(pwa,/pageshow/);
 assert.match(pwa,/controllerchange/);
 assert.match(pwa,/app:boot-ready/);
 assert.match(pwa,/navigator\.serviceWorker\.getRegistration/);
 assert.match(pwa,/RUNNING_APP_GET_RELEASE/);
 assert.match(sw,/RUNNING_APP_RELEASE/);
 assert.match(pwa,/showAppUpdateNotice/);
 assert.match(pwa,/updateNoticeDismissed/);
 assert.match(pwa,/location\.reload\(\)/);
 assert.doesNotMatch(pwa,/\blocation\.reload\(\)\s*;(?![^]*addEventListener)/,'automated reload must not be added');
 assert.ok(html.includes('pwa.js?v='+pwaVersion));
 assert.ok(sw.includes('pwa.js?v='+pwaVersion));
 assert.ok(sw.includes('running-app-ui-shell-'+pwaVersion));
});

// Exercise the actual worker fetch listener with isolated in-memory caches.
// This checks routing logic, not WebKit's networking implementation.
test('active precached unversioned startup code bypasses the unavailable origin',async()=>{
 const {runInNewContext}=await import('node:vm');
 const sw=source('sw.js'), handlers={}, active=new Map(), old=new Map();
 const base='https://example.test/run-app/', calls=[], reads=[];
 let online=false;
 const env={URL,Request:class {constructor(req){this.url=req.url;}},Response,Set,self:{location:new URL('sw.js',base),registration:{scope:base},addEventListener:(name,fn)=>{handlers[name]=fn;}},
  caches:{open:async name=>{reads.push(name);const m=name==='running-app-ui-shell-'+cacheVersion?active:old;return {match:async key=>m.get(typeof key==='string'?key:key.url),put:async(key,value)=>{m.set(typeof key==='string'?key:key.url,value);}};}},
  fetch:async req=>{calls.push(req.url);if(!online)throw new Error('origin unavailable');return new Response('network',{status:200});}};
 runInNewContext(sw,env);
 const request=async(path,mode='cors',method='GET')=>{const url=new URL(path,base).href;let response;handlers.fetch({request:{url,mode,method},respondWith:p=>{response=p;}});return response;};
 const code=['ui/previousNamespaceCleanup.js','ui/inquiryIntegration.js','ui/restDayStore.js','ui/saveReviewShared.js?v=20261116-gps-stage4-v1','ui/historyGpsAdapter.js?v=20261116-gps-stage5-v1','ui/englishUi.js?v=20261201-p09-history-date-v4','ui/explorationContentView.css'];
 const assets=JSON.parse(sw.match(/const ASSETS=(\[[^\n]+\]);/)[1]);
 for(const path of code){assert.ok(assets.includes('./'+path),path);active.set(new URL(path,base).href,new Response('active:'+path));old.set(new URL(path,base).href,new Response('old:'+path));}
 const replies=await Promise.all(code.map(path=>request(path)));
 assert.deepEqual(await Promise.all(replies.map(r=>r.text())),code.map(path=>'active:'+path));assert.equal(calls.length,0,'cached startup code must not try network');
 // Exact URL: an unlisted revision is not satisfied by the old or unversioned resource.
 const missing='ui/inquiryIntegration.js?v=unknown';old.set(new URL(missing,base).href,new Response('old-only'));assert.equal((await request(missing)).type,'error');assert.equal(calls.length,1);
 // Preserve offline navigation fallback, including hash-routed entry documents.
 active.set(new URL('index.html',base).href,new Response('shell'));assert.equal(await (await request('index.html','navigate')).text(),'shell');assert.equal(calls.length,2);
 // A cache miss must still reach the origin when available; no old-cache fallback.
 online=true;active.delete(new URL(code[0],base).href);assert.equal(await (await request(code[0])).text(),'network');assert.equal(calls.length,3);
 assert.equal(await request('https://other.test/file.js'),undefined);assert.equal(await request('/outside/file.js'),undefined);assert.equal(await request(code[1],'cors','POST'),undefined);assert.equal(calls.length,3);
 assert.ok(reads.every(n=>n==='running-app-ui-shell-'+cacheVersion),'read only active cache');
});
