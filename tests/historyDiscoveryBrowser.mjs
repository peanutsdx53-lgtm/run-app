import {auditWidths,dedicatedWidth} from './p09DedicatedWidth.mjs';
/** UX-013: actual SPA and IndexedDB search/month discovery acceptance.
 * Uses isolated browser profiles and self-entered test records, never production user data.
 */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{
 const name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname),path=resolve(root,'.'+name);
 if(path!==root&&!path.startsWith(root+sep))throw Error('path');
 const f=path===root?resolve(root,'index.html'):path;
 res.setHeader('Content-Type',mime[extname(f)]||'application/octet-stream');res.end(await readFile(f));
}catch{res.statusCode=404;res.end('not found');}});
await new Promise(ok=>server.listen(4316,'127.0.0.1',ok));
const engine=process.env.RUNNING_APP_BROWSER_ENGINE==='webkit'?'webkit':'chromium';
const out=resolve(root,'audit-output','history-discovery-'+engine);
await mkdir(out,{recursive:true});
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'&&process.env.RUNNING_APP_CHROME?{executablePath:process.env.RUNNING_APP_CHROME}:{})});
const host='http://127.0.0.1:4316/#/',results=[];
async function capture(page,width,label,lang='ja'){
 const metrics=await page.evaluate(language=>{
 const root=document.querySelector('#activity-history')?.shadowRoot;
 // Inspect visible system copy in each actual history state, including the
 // open calendar and empty results. Explicitly exclude authored data only.
 const untranslatedSystemCopy=[];
 if(language==='en'&&root){
  const jp=/[ぁ-ゟァ-ヿ一-龯]/;
  const ignore='script,style,code,pre,noscript,[data-user-authored],.focus-fact strong,.hx-discovery-note,.entry-caption:not([data-history-system-caption])';
  const visible=el=>!!el&&el.getClientRects().length>0&&!el.closest('[hidden],[aria-hidden="true"]')&&getComputedStyle(el).visibility==='visible';
  const inspect=(el,kind,value)=>{const text=String(value||'').trim();if(visible(el)&&!el.closest(ignore)&&jp.test(text))untranslatedSystemCopy.push({kind,tag:el.tagName.toLowerCase(),text});};
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){
   const range=document.createRange();range.selectNode(w.currentNode);
   if([...range.getClientRects()].some(r=>r.width>0&&r.height>0))inspect(w.currentNode.parentElement,'text',w.currentNode.data);
  }
  for(const el of root.querySelectorAll('*'))for(const attr of ['aria-label','aria-valuetext','title','alt','placeholder'])inspect(el,attr,el.getAttribute(attr));
 }
 const controls=[...(root?.querySelectorAll('.hx-scope button')||[])];
 const bounds=[...(root?.querySelectorAll('.hx-scope,.list-panel,.timeline,.selected-footer')||[])].map(el=>{
  const r=el.getBoundingClientRect();return {className:el.className,left:r.left,right:r.right};
 });
 return {viewport:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth,
  scopeTouchHeights:controls.map(el=>el.getBoundingClientRect().height),bounds,untranslatedSystemCopy};
},lang);
 assert.ok(metrics.document<=width+3&&metrics.body<=width+3,'no horizontal overflow '+label+': '+JSON.stringify(metrics));
 if(!label.includes('selected-result')){
  assert.ok(metrics.scopeTouchHeights.length===2&&metrics.scopeTouchHeights.every(h=>h>=43.5),'44px scope targets '+JSON.stringify(metrics.scopeTouchHeights));
  assert.ok(metrics.bounds.every(b=>b.left>=-3&&b.right<=width+3),'history panels inside viewport '+label+': '+JSON.stringify(metrics.bounds));
 }
 const filename=engine+'-'+(dedicatedWidth!==null?lang+'-':'')+width+'-'+label+'.png';
 await page.screenshot({path:resolve(out,filename),fullPage:true,animations:'disabled'});
 results.push({width,lang,label,filename,...metrics});
 if(lang==='en'&&metrics.untranslatedSystemCopy.length){
  await writeFile(resolve(out,engine+'-untranslated-'+width+'-'+label+'.json'),JSON.stringify(metrics,null,2));
  assert.deepEqual(metrics.untranslatedSystemCopy,[],'visible generated history copy must be English: '+label);
 }
}
try{
 for(const width of auditWidths([320,390,1440]))for(const lang of (dedicatedWidth===null?['ja']:[...([320,390,1440].includes(width)?[]:['ja']),'en'])){
  const ctx=await browser.newContext({viewport:{width,height:width===1440?900:844},locale:lang==='en'?'en-US':'ja-JP',reducedMotion:'reduce'});
  await ctx.addInitScript(language=>{localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language,textSize:'standard',motion:'system'}));},lang);
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const old=new Date();old.setDate(15);old.setMonth(old.getMonth()-2);
  const date=old.getFullYear()+'-'+String(old.getMonth()+1).padStart(2,'0')+'-15';
  const month=date.slice(0,7);
  const thisMonth=new Date().getFullYear()+'-'+String(new Date().getMonth()+1).padStart(2,'0');
  assert.notEqual(month,thisMonth);
  await page.goto(host+'history',{waitUntil:'networkidle'});
  const rootSel=page.locator('#activity-history');
  await rootSel.waitFor();
  await page.waitForFunction(l=>document.documentElement.lang===l,lang);
  await rootSel.locator('.empty[data-history-unconnected="false"]').waitFor({state:'visible',timeout:12000});
  await rootSel.locator('.empty').filter({hasText:lang==='en'?/No Saved Records Yet/:/保存した記録はまだありません/}).waitFor();
  assert.equal(await rootSel.locator('[data-select-id]').count(),0,'never synthesize history');
  const cal=rootSel.locator('.hx-calendar-fold');
  assert.equal(await cal.evaluate(el=>el.open),width>870,'mobile calendar folded, desktop expanded');
  if(width<=870){
   assert.equal(await cal.locator('summary').isVisible(),true,'date search remains immediately available');
   assert.ok(await cal.locator('summary').evaluate(el=>el.getBoundingClientRect().height)>=43.5);
  }
  await capture(page,width,'01-no-saved-records',lang);
  await page.goto(host+'record',{waitUntil:'networkidle'});
  await page.locator('[data-draft="date"]').fill(date);
  await page.locator('[data-draft="distance"]').fill('4.5');
  await page.locator('[data-draft="minutes"]').fill('32');
  await page.locator('[data-manual-gait="RUNNING"]').click();
  await page.locator('a[href="#/record-reflection"]').first().click();
  await page.locator('[data-draft="memo"]').fill('月をまたぐ検索用の本人メモ');
  await page.locator('[data-apply]').click();
  await page.locator('[data-open-record-review]').click();
  await page.locator('[data-record-review]').waitFor();
  await page.locator('[data-manual-run-save]').click();
  await page.waitForFunction(()=>location.hash.startsWith('#/result?record='),null,{timeout:12000});
  const runId=await page.evaluate(async()=>{
   const {readCanonical}=await import('/ui/manualRunCanonical.js');
   const result=await readCanonical();return result.read.records.at(-1)?.id||null;
  });
  assert.ok(runId?.startsWith('run-v1-'));
  await page.goto(host+'history',{waitUntil:'networkidle'});
  await rootSel.waitFor();
  await rootSel.locator('.empty[data-history-unconnected="false"]').waitFor({state:'visible',timeout:12000});
  await rootSel.locator('.empty').filter({hasText:lang==='en'?/No Records in Displayed Month/:/この月の記録はありません/}).waitFor();
  await rootSel.locator('.empty').filter({hasText:lang==='en'?/Some saved records are in other months/:/別の月に保存済み/}).waitFor();
  const emptyAll=rootSel.locator('.empty [data-history-scope="all"]');
  const allText=lang==='en'?'View Records Across All Dates':'全期間の記録を見る';
  await emptyAll.filter({hasText:allText}).waitFor();assert.equal(await emptyAll.innerText(),allText);
  const jumpText=lang==='en'?'View Records in '+new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z')):old.getFullYear()+'年'+(old.getMonth()+1)+'月の記録を見る';
  const jump=rootSel.locator('.empty [data-jump-month="'+month+'"]');
  await jump.filter({hasText:jumpText}).waitFor();assert.equal(await jump.innerText(),jumpText);
  await capture(page,width,'02-other-month-exists',lang);
  const recent=rootSel.locator('.hx-recent-shortcut[data-history-recent]');
  assert.equal(await recent.count(),1,'recent records remain reachable above the large calendar');
  assert.equal(await recent.getAttribute('data-history-scope'),null,'shortcut is not a period-filter option');
  assert.equal(await rootSel.locator('.hx-scope [data-history-scope]').count(),2,'exactly two period filters remain');
  await recent.click();
  await rootSel.locator('.hx-active-conditions').filter({hasText:lang==='en'?/All Dates/:/全期間を表示/}).waitFor();
  assert.equal(await rootSel.locator('[data-open-record]').count(),0,'recent shortcut must not select a run implicitly');
  await rootSel.locator('.hx-scope [data-history-scope="all"]').click();
  await rootSel.locator('[data-select-id="'+runId+'"]').waitFor({state:'visible'});
  const expectedDate=lang==='en'?new Intl.DateTimeFormat('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(month+'-15T12:00:00Z')):old.getFullYear()+'年'+(old.getMonth()+1)+'月15日';
  const rowDate=rootSel.locator('.hx-entry-month');
  await rowDate.filter({hasText:expectedDate}).waitFor();
  assert.equal(await rowDate.innerText(),expectedDate);
  assert.equal(await rootSel.locator('.entry time.datebox').getAttribute('datetime'),month+'-15');
  await capture(page,width,'03-all-months',lang);
  const input=rootSel.locator('#hx-search');
  await input.fill('月をまたぐ検索用');
  assert.equal(await input.evaluate(el=>el===el.getRootNode().activeElement),true,'search input should retain keyboard focus');
  assert.equal(await rootSel.locator('[data-select-id]').count(),1);
  await rootSel.locator('.hx-active-conditions').filter({hasText:lang==='en'?/Keyword/:/検索語/}).waitFor();
  assert.match(await rootSel.locator('.hx-active-conditions').innerText(),/月をまたぐ検索用/);
  await capture(page,width,'04-search-match',lang);
  await input.fill('存在しない文字列');
  assert.equal(await rootSel.locator('[data-select-id]').count(),0);
  await rootSel.locator('.empty').filter({hasText:lang==='en'?/No Matching Records Across All Dates/:/全期間で一致する記録はありません/}).waitFor();
  const reset=rootSel.locator('[data-reset-filters]');
  const resetLabel=lang==='en'?'Clear Filters':'条件を解除する';
  await reset.filter({hasText:resetLabel}).waitFor();
  assert.equal(await reset.innerText(),resetLabel);
  await capture(page,width,'05-search-no-match',lang);
  await reset.click();
  assert.equal(await input.inputValue(),'');
  assert.equal(await rootSel.locator('[data-history-scope="all"]').getAttribute('aria-pressed'),'true','clear filters preserves all-dates scope');
  assert.equal(await rootSel.locator('[data-open-record]').count(),0,'reset must not select a record implicitly');
  assert.equal(await rootSel.locator('[data-select-id="'+runId+'"]').count(),1,'reset restores exact matching saved record');
  await rootSel.locator('[data-select-id="'+runId+'"]').click();
  assert.equal(await rootSel.locator('[data-open-record]').isEnabled(),true);
  assert.equal(await rootSel.locator('.selected-footer .hx-record-id').count(),0,'internal saved ID must not appear in the public history UI');
  assert.equal(await rootSel.locator('[data-select-id="'+runId+'"]').count(),1,'selection retains the exact saved ID internally');
  await capture(page,width,'06-selected-run',lang);
  await rootSel.locator('[data-open-record]').click();
  await page.waitForFunction((id)=>location.hash.includes(encodeURIComponent(id)),runId);
  await page.locator('#activity-result').waitFor({state:'visible'});
  await capture(page,width,'07-selected-result',lang);
  await page.goto(host+'history',{waitUntil:'networkidle'});
  await rootSel.locator('[data-history-scope="month"]').click();
  await rootSel.locator('[data-jump-month="'+month+'"]').click();
  const fold=rootSel.locator('.hx-calendar-fold');
  if(!(await fold.evaluate(el=>el.open)))await fold.locator('summary').click();
  assert.equal(await fold.evaluate(el=>el.open),true,'date-search disclosure can open');
  const storedBeforeDate=await page.evaluate(async()=>{const {readCanonical}=await import('/ui/manualRunCanonical.js');return (await readCanonical()).raw;});
  const dayStatus=rootSel.locator('.calendar-footer > span');
  const dayHeading=rootSel.locator('.results-counter > span > strong');
  const clearDay=rootSel.locator('.calendar-footer button[data-clear-day]');
  const selectDay=async day=>{
   const button=rootSel.locator('[data-day="'+day+'"]');await button.click();
   assert.equal(await button.getAttribute('aria-pressed'),'true');
   assert.equal(await fold.evaluate(el=>el.open),true,'calendar stays expanded after day filter');
   const status=lang==='en'?'Day '+day+' selected':day+'日を選択中';
   const heading=lang==='en'?'Records for Day '+day:day+'日の記録';
   const clear=lang==='en'?'Clear Date':'解除';
   await dayStatus.filter({hasText:status}).waitFor();assert.equal(await dayStatus.innerText(),status);
   await dayHeading.filter({hasText:heading}).waitFor();assert.equal(await dayHeading.innerText(),heading);
   await clearDay.filter({hasText:clear}).waitFor();assert.equal(await clearDay.innerText(),clear);
   assert.equal(await rootSel.locator('[data-open-record]').count(),0,'calendar day must not select run implicitly');
  };
  await selectDay(15);
  assert.equal(await rootSel.locator('[data-select-id="'+runId+'"]').count(),1,'selected ISO day retains exact record');
  assert.match(await rootSel.locator('.month-nav').innerText(),new RegExp(String(old.getFullYear())+(lang==='en'?'':'年')));
  assert.equal(await rootSel.locator('[data-history-scope="month"]').getAttribute('aria-pressed'),'true');
  if(lang==='en'){
   assert.equal(await rootSel.locator('[data-history-scope="month"]').innerText(),'Displayed Month');
   assert.equal(await rootSel.locator('.hx-active-conditions > span').first().innerText(),'Displayed Month');
   assert.equal(await rootSel.locator('.results-counter > span:last-child').innerText(),'1 Record');
   assert.equal(await rootSel.locator('.calendar-panel [data-day="15"]').getAttribute('aria-label'),'Day 15, 1 record');
  }
  await capture(page,width,'08-jump-to-record-month',lang);
  await selectDay(16);
  assert.equal(await rootSel.locator('[data-select-id]').count(),0,'day without records must not show other dates');
  if(lang==='en')assert.equal(await rootSel.locator('.results-counter > span:last-child').innerText(),'0 Records');
  await capture(page,width,'08b-selected-empty-day',lang);
  await clearDay.click();
  assert.equal(await rootSel.locator('.calendar-panel [data-day][aria-pressed="true"]').count(),0);
  const cleared=lang==='en'?'Choose a Date to Filter the List':'日付を選ぶと一覧を絞れます';
  await dayStatus.filter({hasText:cleared}).waitFor();assert.equal(await dayStatus.innerText(),cleared);
  assert.equal(await rootSel.locator('[data-select-id="'+runId+'"]').count(),1,'clear date restores the month without changing the saved record');
  if(lang==='en')assert.equal(await dayHeading.innerText(),'Records in Displayed Month');
  assert.equal(await page.evaluate(async()=>{const {readCanonical}=await import('/ui/manualRunCanonical.js');return (await readCanonical()).raw;}),storedBeforeDate,'date selection and clear must not change canonical storage');
  await capture(page,width,'08c-clear-selected-day',lang);
  await page.reload({waitUntil:'networkidle'});
  await rootSel.waitFor();
  await rootSel.locator('.hx-scope [data-history-scope="all"]').click();
  assert.equal(await rootSel.locator('[data-select-id="'+runId+'"]').count(),1,'reload retains IndexedDB record');
  await capture(page,width,'09-reload-all-months',lang);
  assert.deepEqual(errors,[],'no script errors');
  await ctx.close();
  // An independent profile with only a rest day must not synthesize a run or result.
  const restCtx=await browser.newContext({viewport:{width,height:width===1440?900:844},locale:lang==='en'?'en-US':'ja-JP',reducedMotion:'reduce'});
  await restCtx.addInitScript(language=>{localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language,textSize:'standard',motion:'system'}));},lang);
  const restPage=await restCtx.newPage(),restErrors=[];
  restPage.on('pageerror',e=>restErrors.push(e.message));
  await restPage.goto(host+'record',{waitUntil:'networkidle'});
  await restPage.locator('[data-record-type="rest"]').click();
  await restPage.locator('[data-draft="date"]').fill(date);
  await restPage.locator('[data-open-record-review]').click();
  await restPage.locator('[data-record-review]').waitFor();
  await restPage.locator('[data-record-review]').filter({hasText:lang==='en'?/No running-results screen is displayed/:/走行の結果画面は表示しません/}).waitFor();
  await restPage.locator('[data-rest-day-save]').click();
  const restHistory=restPage.locator('#activity-history');await restHistory.waitFor();
  await restHistory.locator('.hx-scope [data-history-scope="all"]').click();
  await restHistory.locator('[data-history-advanced]').click();
  await restHistory.locator('[data-record-kind="rest"]').click();
  const restItem=restHistory.locator('[data-select-id^="rest-v1-"]');
  assert.equal(await restItem.count(),1,'rest-only profile has one rest record');
  assert.equal(await restHistory.locator('[data-open-record]').count(),0);
  await capture(restPage,width,'10-rest-only',lang);
  await restItem.click();
  const restNotice=restHistory.locator('.selected-footer .pill');
  await restNotice.waitFor({state:'visible'});
  if(lang==='ja')assert.match(await restNotice.innerText(),/休養日：走行結果・参考値なし/);else await restNotice.filter({hasText:/Rest Day: No Running Results or Reference Values/i}).waitFor();
  assert.equal(await restHistory.locator('.selected-footer .hx-record-id').count(),0,'rest record ID is not exposed in user-facing copy');
  assert.equal(await restHistory.locator('[data-select-id^="rest-v1-"]').count(),1,'the selected rest record keeps its internal ID');
  assert.equal(await restHistory.locator('[data-open-record]').count(),0,'rest selection must not open running result');
  await capture(restPage,width,'11-rest-selected',lang);
  await restPage.reload({waitUntil:'networkidle'});
  await restHistory.waitFor();
  await restHistory.locator('.hx-scope [data-history-scope="all"]').click();
  assert.equal(await restHistory.locator('[data-select-id^="rest-v1-"]').count(),1,'rest survives reload without adding a run');
  const savedRuns=await restPage.evaluate(async()=>{const {readCanonical}=await import('/ui/manualRunCanonical.js');return (await readCanonical()).read.records.length;});
  assert.equal(savedRuns,0,'rest-only profile must have zero manual runs');
  await capture(restPage,width,'12-rest-reloaded',lang);
  assert.deepEqual(restErrors,[],'rest-only profile page errors');
  await restCtx.close();
 }
 console.log('PASS '+engine+' history search, month jump, saved run and reload '+JSON.stringify({widths:auditWidths([320,390,1440]),captures:results.length}));
}finally{
 await writeFile(resolve(out,engine+'-metrics.json'),JSON.stringify(results,null,2));
 await browser.close();await new Promise(done=>server.close(done));
}
