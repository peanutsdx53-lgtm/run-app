/** Real app integration: fresh browser storage, production router and service worker. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const name=process.env.RUNLOAD_BROWSER_ENGINE==='webkit'?'webkit':'chromium';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
let originUnavailable=false, blockedRequests=0;
const server=createServer(async(req,res)=>{if(originUnavailable){blockedRequests++;req.socket.destroy();return;}try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(path!==root&&!path.startsWith(root+sep))throw Error('outside');const actual=path===root?resolve(root,'index.html'):path;res.setHeader('content-type',types[extname(actual)]||'application/octet-stream');res.end(await readFile(actual));}catch{res.writeHead(404);res.end('not found')}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await (name==='webkit'?webkit:chromium).launch({headless:true});
const dir=resolve(root,'audit-output','inquiry-integrated-'+name);await mkdir(dir,{recursive:true});
const markers={draft:'PRIVATE-DRAFT-P07',edited:'PRIVATE-EDIT-P07'};const failures=[];
try{
 for(const lang of ['ja','en'])for(const width of [390,768]){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow',reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(18000);const errors=[];page.on('pageerror',e=>errors.push(e.message));try{
  await page.addInitScript(l=>{if(!localStorage.getItem('runload-v2-introduction-preview-v1'))localStorage.setItem('runload-v2-introduction-preview-v1',JSON.stringify({completed:true,language:l}));},lang);
  const go=async(hash,sel)=>{await page.evaluate(h=>{location.hash=h},hash);await page.locator(sel).first().waitFor();};
  const topic=(id)=>`[data-xc-article="${id}"]`;
  const state=()=>page.locator('.xc-evidence').getAttribute('data-xc-state');
  const notes=()=>page.evaluate(async()=>{const n=await import('/ui/explorationExperience.js');return JSON.parse(localStorage.getItem(n.EXPLORATION_NOTE_KEY)||'[]')});
  const canonical=()=>page.evaluate(async()=>{const c=await import('/ui/manualRunCanonical.js');const r=await c.readCanonical();if(!r.ok)throw Error('canonical read failed');return {raw:r.raw,count:r.read?.records?.length};});
  const save=(date,distance,rofBefore)=>page.evaluate(async({date,distance,rofBefore})=>{const [c,m]=await Promise.all([import('/ui/manualRunCanonical.js'),import('/ui/manualRunStore.js')]);const opened=await c.refresh();if(!opened.ok)throw Error('refresh failed');const r=await c.mutate(s=>m.saveManualRun(s,{date,distance:String(distance),hours:'',minutes:'30',seconds:'',rofBefore,rofAfter:null,steps:'',stepsProvenance:'UNKNOWN',activityGait:'RUNNING',runningFormat:'UNKNOWN',memo:'',shoeName:'',courseName:''}));if(!r.ok)throw Error(r.reason||'save failed');return r.record.id;},{date,distance,rofBefore});
  const href=(id,record=null)=>page.evaluate(async({id,record})=>{const m=await import('/ui/inquiryIntegration.js');return m.inquiryHref(record?{sourceType:'MANUAL',recordId:record}:null,id)},{id,record});
  await page.goto(base+'#/learning',{waitUntil:'networkidle'});await page.locator('.lc-root').waitFor();
  if(lang==='en'&&await page.locator('.lc-root').getAttribute('lang')!=='en'){await go('#/settings','[data-settings-v2]');const languageButton=page.locator('[data-settings-language=en]');await languageButton.locator('xpath=ancestor::details').evaluate(el=>{el.open=true});await languageButton.click();await page.waitForFunction(()=>document.documentElement.lang==='en');await go('#/learning','.lc-root');}
  assert.equal(await page.locator('.lc-root').getAttribute('lang'),lang);
  assert.equal(await page.locator('[data-lc-open]').count(),17);assert.equal((await canonical()).count,0);
  await page.locator('[data-lc-open="pace-basics"]').click();await page.locator('[data-lc-answer="practice"]').first().click();assert.equal((await canonical()).count,0);assert.deepEqual(await notes(),[]);
  const first=await save('2026-10-18',5,0),second=await save('2026-10-21',4,null),raw=(await canonical()).raw;
  await go('#/result?record='+encodeURIComponent(first)+'&view=compare','.rv4-mobile-tabs [data-tab]');
  assert.equal(await page.locator('.rv4-mobile-tabs [data-tab]').count(),3);
  const resultLink=page.locator('[data-result-to-reflection]');assert.match(await resultLink.getAttribute('href'),/record=/);await resultLink.click();await page.locator('.xc-record-context').waitFor();assert.match(await page.locator('.xc-record-context').innerText(),/2026-10-18/);
  await go(await href('reference-reading',first),topic('reference-reading'));await page.locator('[data-xc-region="R05"]').click();await page.locator('[data-xc-note]').fill(markers.draft);await page.locator('[data-xc-choice="1"]').click();
  await page.locator('[data-xc-lesson="tissue-stress"]').click();await page.locator('.lc-root').waitFor();assert.doesNotMatch(page.url(),/record=|source=|gps=/);assert.ok(!(await page.locator('#app').innerText()).includes(markers.draft));assert.ok(!(await page.locator('#app').innerHTML()).includes(first));
  await page.locator('.inquiry-return').click();await page.locator(topic('reference-reading')).waitFor();assert.equal(await page.locator('[data-xc-note]').inputValue(),markers.draft);assert.equal(await page.locator('[data-xc-region="R05"]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('[data-xc-choice="1"]').getAttribute('aria-pressed'),'true');
  await page.locator('[data-xc-action="note"]').click();await page.locator('#inquiry-save').waitFor();await page.locator('dialog [data-confirm]').click();await page.locator('dialog').waitFor({state:'detached'});let ns=await notes();assert.equal(ns.length,1);assert.equal(ns[0].recordId,first);assert.equal(ns[0].topicId,'reference-reading');assert.equal(ns[0].text,markers.draft);assert.equal((await canonical()).raw,raw);
  await page.reload({waitUntil:'networkidle'});await page.locator(topic('reference-reading')).waitFor();await page.locator('[data-xc-action="memories"]').click();await page.locator('[data-note-edit="0"]').click();await page.locator('#inquiry-edit').fill(markers.edited);await page.locator('dialog [data-confirm]').click();await page.waitForFunction(marker=>JSON.parse(localStorage.getItem('runload-v2-exploration-notes-v1')||'[]')[0]?.text===marker,markers.edited);await page.locator('[data-note-edit="0"]').waitFor();ns=await notes();assert.equal(ns[0].text,markers.edited);assert.equal(ns[0].revisions[0].text,markers.draft);assert.equal(ns[0].recordId,first);await page.locator('dialog [data-close]').click();
  await go(await href('felt-fatigue',first),topic('felt-fatigue'));assert.equal(await state(),'ready');assert.match(await page.locator('.xc-evidence').innerText(),/\b0\b/);
  await go(await href('distance-time-pace',second),topic('distance-time-pace'));assert.equal(await state(),'ready');assert.match(await page.locator('.xc-evidence').innerText(),/4\.00/);assert.ok(!(await page.locator('body').innerText()).includes(markers.edited));
  await page.locator('[data-xc-action="record"]').click();await page.locator('[data-unlink]').click();await page.waitForFunction(()=>document.querySelector('.xc-evidence')?.dataset.xcState==='none');assert.doesNotMatch(page.url(),/record=/);
  await page.locator('[data-xc-lesson="pace-basics"]').click();await page.locator('.lc-root').waitFor();await page.locator('[data-lc-explore]').click();await page.locator('.xc-root').waitFor();assert.equal(await state(),'none');
  await go(await href('felt-fatigue','run-v1-33333333-3333-4333-8333-333333333333'),topic('felt-fatigue'));assert.equal(await state(),'missing');assert.equal(await page.locator('[data-xc-action="note"]').isDisabled(),true);
  await go(await href('reference-reading',first),topic('reference-reading'));await page.locator('[data-xc-region="R05"]').click();await page.screenshot({path:resolve(dir,`${lang}-${width}-explore.png`),fullPage:true});
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:40000});// WebKit's context offline emulation raises an internal navigation error before the app runs.
  // Independently test real origin loss without a mocked response or a different worker.
  // Chromium retains full browser offline emulation; WebKit's origin is made unreachable.
  const cached=await page.evaluate(async()=>{const keys=await caches.keys();const cache=await caches.open(keys.find(k=>k.startsWith('runload-ui-next-shell-')));return Promise.all(['index.html','app.js','ui/inquiryIntegration.js','ui/explorationContentView.js','ui/learningContentView.js'].map(async p=>!!await cache.match(new URL(p,location.origin+'/'))));});assert.ok(cached.every(Boolean),'required app modules must be in the real production cache');
  if(name==='webkit'){originUnavailable=true;const before=blockedRequests;await assert.rejects(fetch(base+'index.html?origin-probe='+Date.now(),{cache:'no-store'}),'the origin must actually be unreachable');assert.ok(blockedRequests>before);}
  else await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});await page.locator(topic('reference-reading')).waitFor();assert.equal(await state(),'ready');await page.locator('[data-xc-region="R05"]').click();await page.locator('[data-xc-lesson="tissue-stress"]').click();await page.locator('.lc-root').waitFor();await page.screenshot({path:resolve(dir,`${lang}-${width}-offline-learn.png`),fullPage:true});await page.locator('.inquiry-return').click();await page.locator(topic('reference-reading')).waitFor();await page.locator('[data-xc-action="memories"]').click();await page.locator('[data-note-delete="0"]').click();await page.locator('dialog [data-confirm]').click();await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('runload-v2-exploration-notes-v1')||'[]').length);assert.equal((await canonical()).raw,raw);
  assert.deepEqual(errors,[]);console.log(name,lang,width,'PASS',name==='webkit'?'origin unavailable (not navigator offline emulation)':'browser offline');
  }catch(e){failures.push({lang,width,error:String(e),url:page.url(),pageErrors:errors});console.error(name,lang,width,e);await page.screenshot({path:resolve(dir,`${lang}-${width}-failure.png`),fullPage:true}).catch(()=>{});}finally{originUnavailable=false;await context.close();}
 }
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
assert.deepEqual(failures,[],'Actual application integration failures');
