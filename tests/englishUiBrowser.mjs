/** English interface real-browser acceptance. This does not certify translated legal
 * documents, original scientific-source translation, or independent linguistic review.
 * All records are synthetic and isolated from user profiles. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
import {LESSON_CONTENT} from '../ui/learningContent.js';
import {CONTENT} from '../ui/explorationContent.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const name=process.env.RUNNING_APP_BROWSER_ENGINE==='webkit'?'webkit':'chromium';
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const file=resolve(root,'.'+pathname);
  if(file!==root&&!file.startsWith(root+sep))throw Error('outside root');
  const actual=file===root?resolve(root,'index.html'):file;
  res.setHeader('content-type',types[extname(actual)]||'application/octet-stream');
  res.end(await readFile(actual));
 }catch{res.statusCode=404;res.end('Not found');}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port+'/#/';
const browser=await (name==='webkit'?webkit:chromium).launch({headless:true});
const out=resolve(root,'audit-output','english-preview-'+name);
await mkdir(out,{recursive:true});
const results=[];
try{
 for(const width of [390,1440]){
  const ctx=await browser.newContext({viewport:{width,height:width===390?844:900},reducedMotion:'reduce',serviceWorkers:'block',acceptDownloads:true});
  await ctx.addInitScript(()=>localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:'ja'})));
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'settings',{waitUntil:'networkidle'});
  const settings=page.locator('[data-settings-v2]');
  await settings.waitFor({timeout:20000});
  assert.equal(await page.evaluate(()=>document.documentElement.lang),'ja');
  const starting=await page.evaluate(async()=>{
   const c=await import('/ui/manualRunCanonical.js'),m=await import('/ui/manualRunStore.js');
   const ok=await c.initialize();if(!ok.ok)throw Error('canonical init');
   const saved=await c.mutate(s=>m.saveManualRun(s,{date:'2026-11-11',distance:'6',hours:'',minutes:'33',seconds:'',activityGait:'RUNNING',runningFormat:'UNKNOWN',rofBefore:0,rofAfter:null,steps:'',stepsProvenance:'UNKNOWN',memo:'記録',shoeName:'',courseName:'記録'}));
   if(!saved.ok)throw Error('record save '+saved.reason);
   const read=await c.readCanonical();return {id:saved.record.id,raw:read.raw};
  });
  const lang=settings.locator('[data-settings-language=en]');
  await lang.locator('xpath=ancestor::details').evaluate(el=>{el.open=true});
  await lang.click();
  await page.waitForFunction(()=>document.documentElement.lang==='en');
  assert.equal(await page.locator('.mobile-nav a[href="#/home"]').innerText(),'Home');
  assert.equal(await page.locator('.mobile-nav a[href="#/settings"]').innerText(),'Settings');
  assert.equal(await page.locator('.rl-english-preview-note').count(),0,'English does not display a preview banner');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('running-app-v2-display-preferences-v1')).language),'en');

  await page.waitForFunction(()=>document.querySelector('#s3-nickname')?.getAttribute('placeholder')==='Example: Runner / Leave Blank');
  assert.match(await page.locator('.s3-profile-intro p').textContent(),/not sent automatically/);

  await page.screenshot({path:resolve(out,width+'-english-settings.png'),fullPage:true});
  await page.reload({waitUntil:'networkidle'});
  await settings.waitFor({timeout:20000});
  assert.equal(await page.evaluate(()=>document.documentElement.lang),'en','language persists across reload');
  assert.equal(await page.locator('.mobile-nav a[href="#/home"]').innerText(),'Home');
  await page.goto(origin+'record-start',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelector('.rv-method .rv-screen-help p')?.textContent?.includes('Choose manual entry or GPS measurement'));
  await page.screenshot({path:resolve(out,width+'-english-record-method.png'),fullPage:true});
  await page.goto(origin+'record',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelector('.rv-manual h1')?.textContent==='Enter a Record Manually');
  await page.waitForFunction(()=>document.querySelector('.rv-manual .rv-screen-help p')?.textContent?.includes('Enter a date, distance'));
  await page.goto(origin+'history',{waitUntil:'networkidle'});
  await page.waitForFunction(()=>document.querySelector('#activity-history')?.shadowRoot?.querySelector('.calendar-panel')?.getAttribute('aria-label')==='Record Calendar');
  // The saved fixture deliberately has a historical date. Inspect the real
  // all-dates list rather than assuming the runner's calendar month matches it.
  const history=page.locator('#activity-history');
  const allDates=history.locator('.hx-scope [data-history-scope="all"]');
  await allDates.waitFor({state:'visible'});
  if(await allDates.getAttribute('aria-pressed')!=='true')await allDates.click();
  assert.equal(await allDates.getAttribute('aria-pressed'),'true');
  const savedRow=history.locator('[data-select-id="'+starting.id+'"]');
  await savedRow.waitFor({state:'visible'});
  assert.equal(await savedRow.count(),1,'the exact saved record must be present once');
  assert.equal(await savedRow.locator('time.datebox').getAttribute('datetime'),'2026-11-11','saved activity date must not be changed');
  const savedTitle=savedRow.locator('.entry-title');
  assert.equal(await savedTitle.getAttribute('data-user-authored'),'','the course title must retain its user-authored boundary');
  assert.equal(await savedTitle.textContent(),'記録','user-entered course title matching a UI label must stay unchanged');
  assert.equal(await page.evaluate(async()=>{const c=await import('/ui/manualRunCanonical.js');return (await c.readCanonical()).raw}),starting.raw,'history selection must not change canonical storage');
  await page.screenshot({path:resolve(out,width+'-english-history.png'),fullPage:true});
  await page.goto(origin+'result?record='+encodeURIComponent(starting.id),{waitUntil:'networkidle'});
  const result=page.locator('#activity-result');
  await result.locator('.rv4-mobile-tabs [data-tab]').first().waitFor({state:'attached',timeout:20000});
  assert.equal(await result.locator('.rv4-mobile-tabs [data-tab]').count(),3);
  assert.ok((await result.locator('.rv4-note p').allTextContents()).includes('記録'),'saved user-authored memo identical to a UI label must not be translated');
  assert.equal(await result.locator('.rv4-body .rv4-card-heading h2').first().innerText(),'Research Reference Values by Body Region');
  await page.screenshot({path:resolve(out,width+'-english-result.png'),fullPage:true});
  // Canvas output is separate from HTML: inspect the strings actually drawn
  // onto the 1200x630 PNG. A translated button does not prove a translated PNG.
  await page.evaluate(()=>{
   window.__pngDrawnStrings=[];
   const original=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(value,...args){
    if(this.canvas?.width===1200&&this.canvas?.height===630)window.__pngDrawnStrings.push(String(value));
    return original.call(this,value,...args);
   };
   window.__restorePngDraw=()=>{CanvasRenderingContext2D.prototype.fillText=original;};
  });
  await result.locator('.rv4-export-menu summary').click();
  const [englishImage]=await Promise.all([
   page.waitForEvent('download',{timeout:20000}),
   result.locator('[data-download]').click()
  ]);
  assert.equal(englishImage.suggestedFilename(),'Running Results.png');
  const pngLines=await page.evaluate(()=>{
   window.__restorePngDraw();
   return window.__pngDrawnStrings;
  });
  assert.ok(pngLines.includes('Activity Results'),'PNG heading is English');
  assert.ok(pngLines.some(s=>s.includes('Study References:')),'PNG scientific eligibility is in English');
  assert.ok(pngLines.some(s=>s.includes('Not a Direct Measurement')),'PNG scientific caveat remains');
  assert.ok(pngLines.includes('Date Omitted (Default)'),'date defaults to private');
  assert.ok(pngLines.includes('Fatigue Responses Omitted (Default)'),'fatigue defaults to private');
  assert.doesNotMatch(pngLines.join(' '),/[ぁ-ゟァ-ヿ一-龯]/,'English PNG must not draw Japanese interface copy');
  const nextRaw=await page.evaluate(async()=>{const c=await import('/ui/manualRunCanonical.js');return (await c.readCanonical()).raw});
  assert.equal(nextRaw,starting.raw,'view changes cannot alter canonical saved run');
  await page.goto(origin+'settings',{waitUntil:'networkidle'});
  await settings.waitFor();
  const openGuide=settings.locator('[data-onboard-open]');
  await openGuide.locator('xpath=ancestor::details').evaluate(el=>{el.open=true});
  await openGuide.click();
  await page.waitForFunction(()=>document.querySelector('#onboard-title')?.textContent==='Recording and Reflection');
  assert.match(await page.locator('.fu-intro-cards').innerText(),/meanings and limits of recorded facts/);
  await page.screenshot({path:resolve(out,width+'-english-first-use-guide.png'),fullPage:true});
  await page.locator('[data-onboard-next]').click();
  await page.waitForFunction(()=>document.querySelector('#onboard-title')?.textContent==='Record an Activity');
  assert.match(await page.locator('.fu-two-col').innerText(),/GPS uses location permission/);
  await page.locator('[data-onboard-next]').click();
  await page.waitForFunction(()=>document.querySelector('.fu-screen-title p')?.textContent?.includes('applicable references'));
  assert.match(await page.locator('.fu-content .fu-muted').innerText(),/applicability criteria/);
  await page.locator('[data-onboard-close]').click();
  assert.equal(await page.locator('[data-onboard-overlay]').count(),0);

  await page.goto(origin+'exploration-tree',{waitUntil:'networkidle'});
  const distance=page.locator('[data-xc-topic="distance-time-pace"]');await page.locator('.xc-root.atlas-index .xc-groups').waitFor({state:'visible',timeout:20000});await distance.waitFor({state:'visible',timeout:20000});assert.equal(await distance.count(),1,'unique catalogue topic');assert.ok(await distance.isVisible(),'topic must be directly accessible');await distance.click();
  await page.locator('[data-xc-article="distance-time-pace"]').waitFor();
  assert.equal(await page.locator('.xc-question').innerText(),CONTENT['distance-time-pace'].question[1]);
  await page.locator('.xc-sources summary').click();assert.match(await page.locator('.xc-sources').innerText(),/Arithmetic definitions/);
  assert.match(await page.locator('.xc-article').innerText(),/total time by distance/);
  await page.locator('[data-xc-action="catalog"]').click();const body=page.locator('[data-xc-topic="body-movement"]');await page.locator('.xc-root.atlas-index .xc-groups').waitFor({state:'visible',timeout:20000});await body.waitFor({state:'visible',timeout:20000});assert.equal(await body.count(),1,'unique catalogue topic');assert.ok(await body.isVisible(),'topic must be directly accessible');await body.click();
  await page.locator('[data-xc-article="body-movement"]').waitFor();assert.equal(await page.locator('.xc-question').innerText(),CONTENT['body-movement'].question[1]);await page.locator('[data-xc-region="R01"]').click();assert.equal(await page.locator('[data-xc-region="R01"]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('.xc-region-detail h3').innerText(),'Hip Region');assert.match(await page.locator('.xc-region-detail').innerText(),/Between the pelvis and thigh bone/);const bodyArticle=await page.locator('.xc-article').innerText();assert.match(bodyArticle,/Schematic of approximate regions, not exact research measurement boundaries\. Colour indicates selection\./);assert.match(bodyArticle,/Selection colour does not represent bodily state\./);assert.match(bodyArticle,/The location diagram does not establish pain causes or personal forces\./);await page.locator('.xc-sources summary').click();assert.match(await page.locator('.xc-sources').innerText(),/OpenStax/);
  await page.screenshot({path:resolve(out,width+'-english-learning-topic.png'),fullPage:true});
  // All 17 lessons, every answer and its specific reason, no implied score or saved personal data.
  for(const lesson of LESSON_CONTENT){
   await page.goto(origin+'learning?lesson='+lesson.id,{waitUntil:'networkidle'});await page.locator('.lc-article').waitFor();assert.equal(await page.locator('.lc-top h1').innerText(),lesson.title[1]);
   await page.locator('[data-lc-chapter="source"]').click();assert.doesNotMatch(await page.locator('.lc-article').innerText(),/[ぁ-ゟァ-ヿ一-龯]/);
   assert.equal(await page.locator('[data-quiz]').count(),2);
   for(const key of ['practice','review']){await page.locator(`.atlas-chapters [data-lc-chapter="${key==='practice'?1:2}"]`).click();const q=lesson[key];assert.equal(await page.locator('[data-feedback="'+key+'"]').isVisible(),false,'unanswered has no feedback');for(let i=0;i<q.choices.length;i++){
    await page.locator('[data-lc-answer="'+key+'"][data-value="'+i+'"]').click();const feedback=await page.locator('[data-feedback="'+key+'"]').innerText();assert.equal(feedback,(i===q.correct?'Correct. ':'Review the reason. ')+q.reasons[i][1]);assert.doesNotMatch(feedback,/[ぁ-ゟァ-ヿ一-龯]/);
    if(lesson.id==='pace-basics'&&key==='review'&&i!==q.correct)await page.screenshot({path:resolve(out,width+'-english-pace-incorrect.png'),fullPage:true});
   }}
   await page.screenshot({path:resolve(out,width+'-english-'+lesson.id+'.png'),fullPage:true});
  }
  await page.goto(origin+'consultation',{waitUntil:'networkidle'});
  await page.locator('#cp-report .cp-paper').first().waitFor({state:'attached'});
  await page.locator('#cp-purpose').fill('記録');
  if(width<=800)await page.locator('[data-switch="preview"]').click();
  await page.waitForFunction(()=>document.querySelector('.cp-report-head h2')?.textContent==='Activity and Consultation Report');
  assert.equal(await page.locator('[data-report-purpose]').innerText(),'記録','user-authored report purpose must remain Japanese, not be translated');
  assert.match(await page.locator('[data-activity-source]').first().innerText(),/Source: Manual Entry/);
  await page.evaluate(()=>{window.__englishPrintRequested=false;window.print=()=>{window.__englishPrintRequested=true;};});
  await page.locator('#cp-print').click();
  assert.equal(await page.evaluate(()=>window.__englishPrintRequested),true);
  assert.match(await page.locator('.cp-privacy').innerText(),/Missing data are not treated as zero/);
  assert.equal(await page.locator('[data-report-purpose]').innerText(),'記録');
  const reportRemaining=await page.locator('#cp-report').evaluate(root=>{
   const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),items=new Set();
   while(w.nextNode()){
    const node=w.currentNode,text=node.data.trim();
    if(node.parentElement?.closest('[data-report-purpose],[data-report-observation],[data-report-question],.cp-condition strong')||!/[ぁ-ゟァ-ヿ]/.test(text))continue;
    items.add(text);
   }
   return [...items];
  });
  console.log('ENGLISH-REPORT-REMAINDER '+JSON.stringify(reportRemaining.slice(0,120)));
  await page.screenshot({path:resolve(out,width+'-english-print-report.png'),fullPage:true});

  await page.goto(origin+'settings',{waitUntil:'networkidle'});
  await settings.waitFor();
  const privacyLink=page.locator('[data-legal-open="privacy"]');
  await privacyLink.locator('xpath=ancestor::details').evaluate(el=>{el.open=true});
  await privacyLink.click();
  await page.locator('[data-legal-english-reference]').waitFor();
  const modal=page.locator('.fu-doc-dialog');
  assert.equal(await modal.getAttribute('lang'),'en');
  assert.equal(await modal.locator('#fu-doc-heading').innerText(),'Privacy Policy');
  assert.equal(await modal.locator('.fu-doc-close').getAttribute('aria-label'),'Close');
  assert.equal(await modal.locator('footer span').innerText(),'Effective Date: 2026-11-10');
  assert.equal(await modal.locator('footer [data-legal-dismiss]').innerText(),'Back');
  assert.equal(await modal.locator('[data-legal-japanese-original]').getAttribute('lang'),'ja');
  assert.doesNotMatch(await page.locator('[data-legal-english-reference]').innerText(),
   /Unofficial English reference translation|legal review pending|authoritative version/);
  assert.equal(await page.locator('.fu-legal-translation-status').count(),0);
  assert.match(await page.locator('.fu-doc-scroll').innerText(),/個人情報に関する請求/);
  assert.equal(await page.locator('[data-legal-english-reference] .fu-document-section').count(),17);
  await page.locator('[data-legal-dismiss]').first().click();
  await page.goto(origin+'settings',{waitUntil:'networkidle'});
  await settings.waitFor();
  const button=settings.locator('[data-settings-language=ja]');
  await button.locator('xpath=ancestor::details').evaluate(el=>{el.open=true});
  await button.click();
  await page.waitForFunction(()=>document.documentElement.lang==='ja');
  assert.equal(await page.locator('.mobile-nav a[href="#/home"]').innerText(),'ホーム');
  assert.equal(await page.locator('.rl-english-preview-note').count(),0);
  const japanesePolicy=page.locator('[data-legal-open="privacy"]');
  await japanesePolicy.locator('xpath=ancestor::details').evaluate(el=>{el.open=true});
  await japanesePolicy.click();
  const japaneseModal=page.locator('.fu-doc-dialog');
  assert.equal(await japaneseModal.getAttribute('lang'),'ja');
  assert.equal(await japaneseModal.locator('#fu-doc-heading').innerText(),'プライバシーポリシー');
  assert.equal(await japaneseModal.locator('.fu-doc-close').getAttribute('aria-label'),'閉じる');
  assert.equal(await japaneseModal.locator('footer span').innerText(),'制定日：2026-11-10');
  assert.equal(await japaneseModal.locator('footer [data-legal-dismiss]').innerText(),'戻る');
  assert.equal(await japaneseModal.locator('[data-legal-english-reference]').count(),0);
  await japaneseModal.locator('footer [data-legal-dismiss]').click();
  const finalRaw=await page.evaluate(async()=>{const c=await import('/ui/manualRunCanonical.js');return (await c.readCanonical()).raw});
  assert.equal(finalRaw,starting.raw);
  assert.deepEqual(errors,[],'no page script errors');
  results.push({engine:name,width,status:'PASS',savedIdStable:true,extendedRecordingAndHistory:true,englishPlaceholder:true,guideReplay:true,learningSources:true,lessonQuizCount:LESSON_CONTENT.length,englishConsultationPrint:true,legalEnglishReference:true,japaneseReturn:true});
  await ctx.close();
 }
 // A pre-existing English display preference must never turn the official Japanese
 // first-use agreement or confirmation buttons into a misleading English consent.
 const preConsent=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});
 await preConsent.addInitScript(()=>localStorage.setItem('running-app-v2-display-preferences-v1',
  JSON.stringify({textSize:'standard',motion:'system',language:'en'})));
 const consentPage=await preConsent.newPage();
 await consentPage.goto(origin+'home',{waitUntil:'networkidle'});
 await consentPage.locator('[data-onboard-next]').click();
 await consentPage.locator('[data-onboard-legal-step]').waitFor({timeout:20000});
 assert.equal(await consentPage.locator('[data-onboard-legal-step]').getAttribute('lang'),'en');
 await consentPage.waitForFunction(()=>document.querySelector('#onboard-title')?.textContent==='Terms of Use and Privacy');
 assert.match(await consentPage.locator('[data-onboard-next]').innerText(),/Agree and Continue/);
 assert.match(await consentPage.locator('.fu-legal-checks').innerText(),/I have read and agree to the Terms/);
 assert.equal(await consentPage.locator('[data-onboard-next]').isDisabled(),true);
 await consentPage.locator('[data-onboard-document="terms"]').click();
 assert.match(await consentPage.locator('.fu-doc-dialog').innerText(),/運営者の責任/);
 assert.equal(await consentPage.locator('[data-legal-english-reference]').count(),1);
 const firstLegal=consentPage.locator('.fu-doc-dialog');
 assert.equal(await firstLegal.getAttribute('lang'),'en');
 assert.equal(await firstLegal.locator('#fu-doc-heading').innerText(),'Terms of Use');
 assert.equal(await firstLegal.locator('footer [data-legal-dismiss]').innerText(),'Back');
 assert.equal(await firstLegal.locator('footer span').innerText(),'Effective Date: 2026-11-10');
 assert.equal(await firstLegal.locator('[data-legal-japanese-original]').getAttribute('lang'),'ja');
 assert.equal(await consentPage.locator('.fu-legal-translation-status').count(),0);
 assert.equal(await consentPage.locator('[data-onboard-next]').isDisabled(),true,'English legal preview does not grant consent');
 await consentPage.close();await preConsent.close();
 results.push({engine:name,case:'Bilingual-legal-boundary',status:'PASS',consentNotAutoGranted:true});
 console.log(JSON.stringify({gate:'ENGLISH-UI-PREVIEW',results}));
}finally{
 await writeFile(resolve(out,'report.json'),JSON.stringify(results,null,2));
 await browser.close();await new Promise(ok=>server.close(ok));
}
