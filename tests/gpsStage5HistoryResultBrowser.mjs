import {auditWidths,dedicatedWidth} from './p09DedicatedWidth.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8',
 '.css':'text/css;charset=utf-8','.svg':'image/svg+xml','.png':'image/png',
 '.json':'application/json','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{
 const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
 const path=resolve(root,'.'+pathname);
 if(path!==root&&!path.startsWith(root+sep))throw Error('path');
 const f=path===root?resolve(root,'index.html'):path;
 res.setHeader('content-type',mime[extname(f)]||'application/octet-stream');
 res.end(await readFile(f));
}catch{res.statusCode=404;res.end('not found')}});
await new Promise(ok=>server.listen(4389,'127.0.0.1',ok));
const engine=process.env.RUNNING_APP_BROWSER_ENGINE==='webkit'?'webkit':'chromium';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true});
const base='http://127.0.0.1:4389/#/';
const out=resolve(root,'audit-output','stage5-history-result');
await mkdir(out,{recursive:true});
const report=[];
const sanitize=(x)=>x.replaceAll(/[^a-z0-9-]/ig,'-');
async function revealAdvancedFilters(history){
 const btn=history.locator('[data-history-advanced]');
 if(await btn.getAttribute('aria-expanded')!=='true')await btn.click();
}
async function capture(page,width,language,stage){
 const metrics=await page.evaluate(()=>{
  const h=document.querySelector('#activity-history')?.shadowRoot;
  const panel=document.querySelector('#activity-result')?.shadowRoot;
  const measure=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}};
  const controls=[...(h?.querySelectorAll('.hx-source-controls button')||[])];
  const filterGroups=['[data-history-scope]','[data-record-source]','[data-record-kind]'].map(selector=>[...(h?.querySelectorAll(selector)||[])].map(measure));
  const searchHelp=h?.querySelector('.hx-find-help');
  const advanced=h?.querySelector('[data-history-advanced]');
  const source=[...(h?.querySelectorAll('.hx-record-source')||[])];
  const tabs=[...(panel?.querySelectorAll('[data-tab]')||[])];
  return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth,
   sources:source.length,sourceButtons:controls.map(measure),filterGroups,searchHelpClosed:!!searchHelp&&!searchHelp.open,advancedOpen:advanced?.getAttribute('aria-expanded')==='true',tabs:tabs.map(measure),
   stage:measure(document.querySelector('#activity-history')||document.querySelector('#activity-result')||document.body),
   selected:measure(h?.querySelector('.selected-footer')||document.body),
   bottomNav:document.querySelector('.mobile-nav')?.offsetParent?measure(document.querySelector('.mobile-nav')):null
  };
 });
 assert.ok(metrics.scroll<=metrics.viewport+2&&metrics.body<=metrics.viewport+2,
  'no horizontal overflow '+engine+' '+language+' '+width+' '+stage+' '+JSON.stringify(metrics));
 assert.ok(metrics.sourceButtons.filter(b=>b.width>0).every(b=>b.left>=-2&&b.right<=metrics.viewport+2&&b.bottom-b.top>=43.5),
  'source filter targets fit view '+JSON.stringify(metrics));
 if(stage==='01-history-combined'){
  assert.equal(metrics.searchHelpClosed,true,'History filter help stays collapsed by default');
  assert.equal(metrics.advancedOpen,false,'advanced filters start hidden');
  assert.deepEqual(metrics.filterGroups.map(group=>group.length),[2,3,3],'all filter options still exist in the DOM');
  assert.ok(metrics.filterGroups[1].every(b=>b.width===0),'source choices hidden initially');
  assert.ok(metrics.filterGroups[2].every(b=>b.width===0),'type choices hidden initially');
  for(const group of [metrics.filterGroups[0]]){
   const widths=group.map(b=>b.width),heights=group.map(b=>b.bottom-b.top);
   assert.ok(Math.max(...widths)-Math.min(...widths)<=2,'equal filter widths '+JSON.stringify(group));
   assert.ok(Math.max(...heights)-Math.min(...heights)<=2,'equal filter heights '+JSON.stringify(group));
   assert.ok(group.every(b=>b.left>=-2&&b.right<=metrics.viewport+2&&b.bottom-b.top>=44),'filter target bounds '+JSON.stringify(group));
  }
 }
 if(stage==='01a-history-expanded'){
  assert.equal(metrics.advancedOpen,true,'advanced controls expanded');
  for(const group of metrics.filterGroups){
   const widths=group.map(b=>b.width),heights=group.map(b=>b.bottom-b.top);
   assert.ok(Math.max(...widths)-Math.min(...widths)<=2,'equal column widths '+JSON.stringify(group));
   assert.ok(Math.max(...heights)-Math.min(...heights)<=2,'equal option heights '+JSON.stringify(group));
   assert.ok(group.every(b=>b.left>=-2&&b.right<=metrics.viewport+2&&b.bottom-b.top>=44),'advanced options visible in viewport '+JSON.stringify(group));
  }
 }
 assert.ok(metrics.tabs.every(b=>b.left>=-2&&b.right<=metrics.viewport+2),
  'three-tab controls fit view '+JSON.stringify(metrics));
 const filename=engine+'-'+language+'-'+width+'-'+sanitize(stage)+'.png';
 await page.screenshot({path:resolve(out,filename),fullPage:true,animations:'disabled',timeout:20000});
 report.push({engine,language,width,stage,filename,...metrics});
}
try{
 for(const language of ['ja','en']){
  for(const width of auditWidths([320,390,414,768,1440])){
   const context=await browser.newContext({viewport:{width,height:width===1440?900:900},
    reducedMotion:'reduce',locale:language==='en'?'en-US':'ja-JP',serviceWorkers:'block'});
   await context.addInitScript(lang=>{
    localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:lang}));
    localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:lang,textSize:'standard',motion:'system'}));
   },language);
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(base+'home',{waitUntil:'networkidle'});
   const saved=await page.evaluate(async()=>{
    // Use the 15th of the previous completed LOCAL calendar month so the
    // rest day and both runs always belong to the same displayed month.
    const now=new Date(),d=new Date(now.getFullYear(),now.getMonth()-1,15);
    const date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-15';
    const c=await import('/ui/manualRunCanonical.js'),m=await import('/ui/manualRunStore.js');
    const g=await import('/ui/gpsReplayIndexedDbStore.js');
    const rest=await import('/ui/restDayStore.js');
    const started=await c.initialize();if(!started.ok)throw Error('canonical '+started.reason);
    const manual=await c.mutate(store=>m.saveManualRun(store,{
     date,distance:'6',hours:'',minutes:'33',seconds:'',activityGait:'RUNNING',
     runningFormat:'UNKNOWN',rofBefore:0,rofAfter:null,
     memo:'manual entry',courseName:'River',steps:'',stepsProvenance:'UNKNOWN'
    }));
    if(!manual.ok)throw Error('manual '+manual.reason);
    const gps=await g.saveGpsV2Run({
     phase:'finished',activity:'JOGGING',distanceM:4000,elapsedMs:1800000,accepted:3,rejected:0,
     track:[],trackSimplified:false,replayTrackAvailable:false,replayTrack:[],flags:[]
    },{date,saveDetails:false,experience:{
     source:'USER_REPORTED',rofBefore:0,rofAfter:null,
     beforeCapturedAt:'2026-11-16T01:00:00.000Z',afterCapturedAt:null,
     surface:'UNKNOWN',memo:'gps self-report'
    }});
    if(!gps.ok)throw Error('gps '+gps.reason);
    const restDate=new Date(date+'T12:00:00Z');restDate.setUTCDate(restDate.getUTCDate()-1);
    const restSaved=rest.saveRestDay(localStorage,{date:restDate.toISOString().slice(0,10),memo:'rest day'});
    if(!restSaved.ok)throw Error('rest '+restSaved.reason);
    return {manualId:manual.record.id,gpsId:gps.summary.id,date};
   });
   await page.reload({waitUntil:'networkidle'});
   await page.goto(base+'history',{waitUntil:'networkidle'});
   const history=page.locator('#activity-history');await history.waitFor();
   const rows=history.locator('[data-select-id]');
   const fixtureMonth=saved.date.slice(0,7);
   const englishMonth=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(saved.date+'T12:00:00Z'));
   const japaneseMonth=Number(fixtureMonth.slice(0,4))+'年'+Number(fixtureMonth.slice(5))+'月';
   const ensureFixtureMonth=async()=>{
    const monthScope=history.locator('.hx-scope [data-history-scope="month"]');
    await monthScope.waitFor();
    if(await monthScope.getAttribute('aria-pressed')!=='true')await monthScope.click();
    const target=history.locator('[data-jump-month="'+fixtureMonth+'"]');
    await page.waitForFunction(({fixtureMonth,englishMonth,japaneseMonth})=>{
     const root=document.querySelector('#activity-history')?.shadowRoot;
     const label=root?.querySelector('.month-nav strong')?.textContent.trim();
     return label===englishMonth||label===japaneseMonth||!!root?.querySelector('[data-jump-month="'+fixtureMonth+'"]');
    },{fixtureMonth,englishMonth,japaneseMonth});
    if(await target.count())await target.click();
    await page.waitForFunction(({englishMonth,japaneseMonth})=>{const text=document.querySelector('#activity-history')?.shadowRoot?.querySelector('.month-nav strong')?.textContent.trim();return text===englishMonth||text===japaneseMonth;},{englishMonth,japaneseMonth});
    assert.equal(await monthScope.getAttribute('aria-pressed'),'true','monthly totals must use the fixture month');
   };
   await history.locator('[data-jump-month="'+fixtureMonth+'"]').waitFor();
   assert.equal(await rows.count(),0,'current month excludes the previous-month fixtures');
   await ensureFixtureMonth();
   assert.equal(await rows.count(),3,'one GPS, one manual run and one rest day in one history');
   if(language==='en'){
    await page.waitForFunction(()=>{
     const root=document.querySelector('#activity-history')?.shadowRoot;
     const text=[...(root?.querySelectorAll('[data-history-system-caption],.datebox span')||[])];
     return text.length===6&&text.every(el=>!/[ぁ-んァ-ン一-龯]/.test(el.textContent));
    },null,{timeout:12000});
   }
   // UX12: verify the system-generated accessible date name, not only the
   // visible weekday. The exact activity date remains the same in both languages.
   const restDate=new Date(saved.date+'T12:00:00Z');restDate.setUTCDate(restDate.getUTCDate()-1);
   const expectedDates=[{date:saved.date,rest:false},{date:saved.date,rest:false},
    {date:restDate.toISOString().slice(0,10),rest:true}].map(({date,rest})=>{
     const [y,m,d]=date.split('-');
     return {date,label:language==='en'?(rest?'Rest Day Date: ':'Activity Date: ')+date:
      (rest?'休養日':'走行日')+'：'+Number(y)+'年'+Number(m)+'月'+Number(d)+'日'};
    }).sort((a,b)=>a.date.localeCompare(b.date)||a.label.localeCompare(b.label));
   await page.waitForFunction(expected=>{
    const root=document.querySelector('#activity-history')?.shadowRoot;
    const actual=[...(root?.querySelectorAll('time.datebox[datetime]')||[])].map(el=>({
     date:el.getAttribute('datetime'),label:el.getAttribute('aria-label')
    })).sort((a,b)=>a.date.localeCompare(b.date)||String(a.label).localeCompare(String(b.label)));
    return JSON.stringify(actual)===JSON.stringify(expected);
   },expectedDates,{timeout:12000});
   const dates=await history.locator('time.datebox[datetime]').evaluateAll(els=>els.map(el=>({
    date:el.getAttribute('datetime'),label:el.getAttribute('aria-label')
   })).sort((a,b)=>a.date.localeCompare(b.date)||String(a.label).localeCompare(String(b.label))));
   assert.deepEqual(dates,expectedDates,'exact bilingual activity and rest date accessibility labels');
   assert.equal(await history.locator('[data-record-source]').count(),3,'source filter All/Manual/GPS');
   assert.match(await history.locator('.stats').innerText(),language==='en'?/(2|Two)/:/2/,'two runs included in monthly totals');
   assert.equal(await page.locator('.gps-history-item').count(),0,'old duplicate GPS list retired');
   assert.match(await page.locator('[data-gps-history-disclosure]').innerText(),language==='en'?/GPS Data Management/:/GPS記録のデータ管理/);
   await capture(page,width,language,'01-history-combined');
   const findHelp=history.locator('.hx-find-help');
   await findHelp.locator('summary').click();
   assert.equal(await findHelp.evaluate(el=>el.open),true,'local help opens on demand');
   assert.match(await findHelp.locator('.hx-scope-hint').innerText(),language==='en'?/Searching the Displayed Month/:/この月の記録を検索中/);
   const helpLayout=await history.evaluate(host=>{
    const root=host.shadowRoot,help=root.querySelector('.hx-find-help-body').getBoundingClientRect(),search=root.querySelector('.search').getBoundingClientRect(),period=root.querySelector('.hx-scope').getBoundingClientRect();
    return {helpBottom:help.bottom,searchTop:search.top,searchBottom:search.bottom,periodTop:period.top};
   });
   assert.ok(helpLayout.helpBottom<=helpLayout.searchTop-1,'help must push search and period down rather than hide behind them '+JSON.stringify(helpLayout));
   assert.ok(helpLayout.searchBottom<=helpLayout.periodTop,'search precedes period '+JSON.stringify(helpLayout));
   await capture(page,width,language,'01b-history-help-open');
   await findHelp.locator('summary').click();
   assert.equal(await findHelp.evaluate(el=>el.open),false,'local help can be closed');
   const advanced=history.locator('[data-history-advanced]');
   assert.equal(await advanced.getAttribute('aria-expanded'),'false');
   if(language==='en')assert.match(await advanced.innerText(),/More Filters/);
   await advanced.click();
   assert.equal(await advanced.getAttribute('aria-expanded'),'true','advanced controls open');
   assert.equal(await history.locator('[data-record-source="MANUAL"]').isVisible(),true);
   if(language==='en')assert.equal((await history.locator('[data-record-source="MANUAL"]').innerText()).trim(),'Manual');
   await capture(page,width,language,'01a-history-expanded');
   await history.locator('[data-record-source="GPS_V2"]').click();
   assert.equal(await rows.count(),1,'GPS filter returns one record');
   assert.equal(await advanced.getAttribute('aria-expanded'),'true','expanded view persists after selecting a filter');
   await advanced.click();
   assert.equal(await advanced.getAttribute('aria-expanded'),'false','advanced controls collapse without resetting filter');
   assert.equal((await advanced.locator('.hx-filter-count').innerText()).trim(),'1','active-filter count stays visible');
   assert.equal(await rows.count(),1,'collapsed filter stays applied');
   await advanced.click();
   const gpsItem=history.locator('[data-select-id="'+saved.gpsId+'"]');
   await gpsItem.click();
   if(language==='en'){
    const expectedMonth=new Intl.DateTimeFormat('en-US',{month:'long',timeZone:'UTC'}).format(new Date(saved.date+'T12:00:00Z'));
    await page.waitForFunction(expectedMonth=>{
     const root=document.querySelector('#activity-history')?.shadowRoot;
     const title=root?.querySelector('.focus-panel h3')?.textContent||'';
     const chosen=root?.querySelector('.selected-footer strong')?.textContent||'';
     return title.includes(expectedMonth)&&chosen.includes(expectedMonth)&&
       !/[ぁ-んァ-ン一-龯]/.test(title+chosen);
    },expectedMonth,{timeout:12000});
   }
   assert.equal(await history.locator('[data-delete-gps-record]').count(),1,'GPS selected record can be explicitly deleted');
   assert.equal(await history.locator('[data-annotate-record]').count(),1,'GPS annotation entry preserved');
   assert.match(await history.locator('.focus-panel').innerText(),language==='en'?/GPS Measurement/:/GPSで計測/);
   await capture(page,width,language,'02-history-gps-selected');
   await history.locator('[data-open-record]').click();
   await page.waitForFunction(id=>location.hash==='#/result?gps='+encodeURIComponent(id),saved.gpsId);
   const result=page.locator('#activity-result');await result.locator('[data-tab="body"]').waitFor({state:'attached',timeout:15000});
   assert.equal(await result.locator('[data-tab]').count(),3,'existing result 3 tabs unchanged');
   assert.equal(await result.locator('[data-result-source]').getAttribute('data-result-source'),'GPS_V2');
   assert.equal(await result.locator('[data-gps-dynamic-gate]').count(),0,'no dynamic route when opt-out');
   if(width<=800)await result.locator('[data-tab="radar"]').click();
   else assert.equal(await result.locator('[data-pane="radar"]').isVisible(),true,'desktop presents comparison alongside body');
   assert.equal(await result.locator('[data-compare-select]').count(),0,'GPS does not compare with manual reference rows');
   assert.match(await result.locator('[data-pane="radar"]').innerText(),language==='en'?/do not automatically compare/:/自動で比較しません/);
   await capture(page,width,language,'03-result-gps-compare-unavailable');
   await result.locator('.rv4-history-back').click();
   await history.waitFor();await ensureFixtureMonth();
   await revealAdvancedFilters(history);
   await history.locator('[data-record-source="MANUAL"]').click();
   assert.equal(await rows.count(),2,'manual filter retains run and rest');
   await history.locator('[data-select-id="'+saved.manualId+'"]').click();
   assert.equal(await history.locator('[data-delete-gps-record]').count(),0,'manual record cannot be deleted as GPS');
   await capture(page,width,language,'04-history-manual-selected');
   await history.locator('[data-open-record]').click();
   await page.waitForFunction(id=>location.hash==='#/result?record='+encodeURIComponent(id),saved.manualId);
   await result.locator('[data-tab="body"]').waitFor({state:'attached',timeout:15000});
   assert.equal(await result.locator('[data-tab]').count(),3,'manual result also has exactly 3 tabs');
   assert.equal(await result.locator('[data-result-source]').getAttribute('data-result-source'),'MANUAL');
   if(width<=800)await result.locator('[data-tab="fatigue"]').click();
   else assert.equal(await result.locator('[data-pane="fatigue"]').isVisible(),true,'desktop presents fatigue alongside body');
   assert.equal(await result.locator('[data-pane="fatigue"]').isVisible(),true);
   await capture(page,width,language,'05-result-manual-fatigue');
   await page.goto(base+'result?gps=gps-v2-nonexistent-000001',{waitUntil:'networkidle'});
   await page.locator('#activity-result .gd-empty').waitFor({state:'visible',timeout:15000});
   assert.match(await page.locator('#activity-result').innerText(),language==='en'?/(GPS|record)/:/指定されたGPS記録がありません/);
   assert.equal(await result.locator('[data-result-source]').count(),0,'unknown GPS must not silently show manual result');
   await capture(page,width,language,'06-unknown-gps-fail-closed');
   if(width===390){
    await page.goto(base+'history',{waitUntil:'networkidle'});
    await ensureFixtureMonth();await revealAdvancedFilters(history);
    await history.locator('[data-record-source="GPS_V2"]').click();
    await history.locator('[data-select-id="'+saved.gpsId+'"]').click();
    page.once('dialog',async d=>d.accept());
    await history.locator('[data-delete-gps-record]').click();
    await page.waitForFunction(id=>!document.querySelector('#activity-history')?.shadowRoot?.querySelector('[data-select-id="'+id+'"]'),saved.gpsId);
    await page.reload({waitUntil:'networkidle'});
    await ensureFixtureMonth();
    assert.equal(await history.locator('[data-select-id="'+saved.gpsId+'"]').count(),0,'deletion persisted');
    await revealAdvancedFilters(history);
    await history.locator('[data-record-source="MANUAL"]').click();
    assert.equal(await history.locator('[data-select-id="'+saved.manualId+'"]').count(),1,'manual run preserved after GPS delete');
    await capture(page,width,language,'07-deleted-gps-manual-survives');
   }
   assert.deepEqual(errors,[],'no JS page errors for '+language+'/'+width);
   await context.close();
  }
 }
 await writeFile(resolve(out,engine+'-report.json'),JSON.stringify(report,null,2));
 console.log('PASS stage5 bilingual consolidated GPS/manual/rest history and result 3 tabs '+engine+' '+report.length+' captures');
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
