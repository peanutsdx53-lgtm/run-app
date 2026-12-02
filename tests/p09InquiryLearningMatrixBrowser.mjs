/** P09 batch 1: real app, complete primary inquiry/lesson state matrix.
 * Captures every declared base state, not just representative views.
 * Additional figures/options are operated and recorded separately. Full image
 * review and common-screen/exception-state audits remain separate gates.
 */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {chromium,webkit} from 'playwright';
import {CONTENT} from '../ui/explorationContent.js';
import {LESSON_CONTENT} from '../ui/learningContent.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const engine=process.env.RUNNING_APP_BROWSER_ENGINE, width=Number(process.env.P09_WIDTH),zoom=Number(process.env.P09_ZOOM);
assert.ok(['chromium','webkit'].includes(engine));assert.ok([320,360,375,390,414,430,768,1440].includes(width));assert.ok([100,200].includes(zoom));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{const f=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(f!==root&&!f.startsWith(root+sep))throw Error('outside');const actual=f===root?resolve(root,'index.html'):f;res.setHeader('content-type',types[extname(actual)]||'application/octet-stream');res.end(await readFile(actual));}catch{res.writeHead(404);res.end('not found');}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true});
const out=resolve(root,'audit-output',`p09-core-${engine}-${width}-${zoom}`);await mkdir(out,{recursive:true});
const topics=Object.keys(CONTENT);assert.equal(topics.length,28);assert.equal(LESSON_CONTENT.length,21);
const rows=[],operations=[],failures=[],images=new Set();
const expected=1+1+28*5+21*7; // includes exploration catalog and lesson catalog
const flush=async()=>writeFile(resolve(out,'report.json'),JSON.stringify({engine,width,zoom,expectedPerLanguage:expected,rows,operations,failures,uniqueImages:images.size,complete:rows.length===expected*2&&failures.length===0&&rows.every(r=>r.image&&r.hard.length===0)},null,2));
try{
 for(const lang of ['ja','en']){
  const context=await browser.newContext({viewport:{width,height:width===1440?900:850},locale:lang==='en'?'en-US':'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
  const page=await context.newPage();page.setDefaultTimeout(15000);const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
  try{
   await page.addInitScript(l=>{localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:l}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:l,textSize:'standard',motion:'system'}));},lang);
   const go=async(hash,selector)=>{if(!page.url().startsWith(base))await page.goto(base+hash,{waitUntil:'domcontentloaded'});else {await page.evaluate(h=>{location.hash=h},hash);}
    await page.locator(selector).first().waitFor();await page.waitForFunction(l=>document.documentElement.lang===l,lang);if(zoom===200)await page.evaluate(()=>document.documentElement.style.fontSize='200%');};
   const nextFrame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const capture=async(id,selector,extra={})=>{
    const meta={lang,id,selector,...extra};await page.evaluate(()=>window.scrollTo(0,0));await nextFrame();
    const audit=await page.locator(selector).first().evaluate(el=>{
     const doc=document.documentElement;const rect=x=>{const r=x.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
     const visible=x=>{const r=x.getBoundingClientRect(),s=getComputedStyle(x);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
     const controls=[...el.querySelectorAll('button,a[href],input,textarea,select,summary')].filter(visible).map(x=>({tag:x.tagName,id:x.id,role:x.getAttribute('role'),label:(x.getAttribute('aria-label')||x.innerText||'').trim().slice(0,100),rect:rect(x),disabled:!!x.disabled,scrollWidth:x.scrollWidth,clientWidth:x.clientWidth,overflowX:getComputedStyle(x).overflowX}));
     const candidates=[...el.querySelectorAll('p,h1,h2,h3,li,dt,dd,button,summary,th,td,svg')].filter(visible).filter(x=>{const r=x.getBoundingClientRect();return r.left< -2||r.right>innerWidth+2||(x.clientWidth>0&&x.scrollWidth>x.clientWidth+3);}).map(x=>({tag:x.tagName,text:(x.textContent||'').trim().slice(0,90),rect:rect(x),scrollWidth:x.scrollWidth,clientWidth:x.clientWidth}));
     const rootRect=rect(el);const shell=el.closest('.app-shell'),frame=shell?.querySelector('.main-frame'),main=shell?.querySelector('.main-content');const bg=x=>x?getComputedStyle(x).backgroundColor:null;const heading=el.querySelector('.xc-article>header'),record=el.querySelector('.xc-record-context');return {shellColors:{shell:bg(shell),frame:bg(frame),main:bg(main)},questionBeforeRecord:heading&&record?!!(heading.compareDocumentPosition(record)&Node.DOCUMENT_POSITION_FOLLOWING):null,viewport:innerWidth,docWidth:doc.scrollWidth,bodyWidth:document.body.scrollWidth,height:doc.scrollHeight,rootFont:parseFloat(getComputedStyle(doc).fontSize),rootRect,controls,candidates,visibleSvg:[...el.querySelectorAll('svg')].filter(visible).length};
    });
    const hard=[];if(selector==='.lc-root'){if(audit.shellColors.shell!=='rgb(6, 23, 37)'||audit.shellColors.frame!=='rgb(6, 23, 37)'||audit.shellColors.main!=='rgba(0, 0, 0, 0)')hard.push('learning shell palette mismatch '+JSON.stringify(audit.shellColors));}if(audit.questionBeforeRecord===false)hard.push('topic question follows record context');if(audit.docWidth>width+2)hard.push(`document horizontal overflow ${audit.docWidth}/${width}`);if(audit.rootRect.x< -2||audit.rootRect.right>width+2)hard.push('root outside viewport');if(zoom===200&&audit.rootFont<30)hard.push('root font did not reach 200%');
    for(const x of audit.controls){if(x.rect.x< -2||x.rect.right>width+2)hard.push(`control outside viewport: ${x.tag} ${x.label}`);}
    // Preserve candidate text overflow for manual review; not every SVG/table internal box is clipping.
    const buffer=await page.screenshot({fullPage:true,type:'jpeg',quality:88,animations:'disabled'});const hash=createHash('sha256').update(buffer).digest('hex');
    if(!images.has(hash)){await writeFile(resolve(out,hash+'.jpg'),buffer);images.add(hash);}
    rows.push({...meta,image:hash+'.jpg',imageSha256:hash,hard,audit});if(rows.length%10===0)await flush();
   };
   const check=async(id,fn)=>{try{await fn();}catch(e){failures.push({lang,id,error:String(e),url:page.url(),pageErrors:[...pageErrors]});console.error(lang,id,e);await page.screenshot({path:resolve(out,`${lang}-${id}-failure.png`),fullPage:true}).catch(()=>{});await flush();}};
   const canonical=()=>page.evaluate(async()=>{const c=await import('/ui/manualRunCanonical.js');const r=await c.readCanonical();if(!r.ok)throw Error('canonical read failed');return {raw:r.raw,count:r.read?.records?.length};});
   await go('#/learning','.lc-root');assert.equal((await canonical()).count,0);assert.equal(await page.locator('[data-lc-open]').count(),21);await capture('learning-catalog','.lc-root');
   for(const lesson of LESSON_CONTENT)await check(`lesson-${lesson.id}`,async()=>{
    const selector='.lc-root .lc-article';await go('#/learning?lesson='+lesson.id,selector);await page.locator('.lc-root h1').filter({hasText:lesson.title[lang==='en'?1:0]}).waitFor();
    const back=page.locator('.lc-top .lc-back');assert.equal(await back.locator('svg').count(),1);assert.ok(await back.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.querySelector('svg').getBoundingClientRect();return Math.abs(a.x+a.width/2-b.x-b.width/2)<=1&&Math.abs(a.y+a.height/2-b.y-b.height/2)<=1;}),'learning back icon not centered');assert.equal(await page.locator('[data-feedback]:visible').count(),0);await capture(`lesson-${lesson.id}-unanswered`,'.lc-root');
    await page.locator('.atlas-chapters [data-lc-chapter="1"]').click();await capture(`lesson-${lesson.id}-try`,'.lc-root');const figure=page.locator('[data-lc-activity]');const selectors=await figure.locator('[data-lc-select]').evaluateAll(xs=>xs.map(x=>({key:x.dataset.lcSelect,values:[...x.options].map(o=>o.value)})));for(const q of selectors)for(const value of q.values){const input=figure.locator(`[data-lc-select="${q.key}"]`);await input.selectOption(value);assert.equal(await input.inputValue(),value);operations.push({lang,lesson:lesson.id,kind:'select',key:q.key,value,output:(await figure.innerText()).slice(0,1200)});}const sets=await figure.locator('[data-lc-set]').evaluateAll(xs=>xs.map(x=>[x.dataset.lcSet,x.dataset.value]));
    for(const [key,value] of sets){const b=figure.locator(`[data-lc-set="${key}"][data-value="${value}"]`);await b.click();assert.equal(await b.getAttribute('aria-pressed'),'true');operations.push({lang,lesson:lesson.id,kind:'condition',key,value,output:(await figure.innerText()).slice(0,1200)});}
    const ranges=await figure.locator('[data-lc-range]').evaluateAll(xs=>xs.map(x=>({key:x.dataset.lcRange,min:Number(x.min),max:Number(x.max),step:Number(x.step)})));
    for(const r of ranges){const input=figure.locator(`[data-lc-range="${r.key}"]`);for(const key of ['Home','End']){await input.focus();await input.press(key);const value=Number(await input.inputValue());assert.equal(value,key==='Home'?r.min:r.max);operations.push({lang,lesson:lesson.id,kind:'range-keyboard',key:r.key,value,output:(await figure.innerText()).slice(0,1200)});}const mid=r.min+Math.floor((r.max-r.min)/r.step/2)*r.step;await input.fill(String(mid));assert.equal(Number(await input.inputValue()),mid);operations.push({lang,lesson:lesson.id,kind:'range-mid',key:r.key,value:mid,output:(await figure.innerText()).slice(0,1200)});}
    for(const key of ['practice','review']){await page.locator(`.atlas-chapters [data-lc-chapter="${key==='practice'?1:2}"]`).click();const q=lesson[key];for(let i=0;i<q.choices.length;i++){const b=page.locator(`[data-lc-answer="${key}"][data-value="${i}"]`);await b.focus();await b.press('Enter');assert.equal(await b.getAttribute('aria-pressed'),'true');assert.ok((await page.locator(`[data-feedback="${key}"]`).innerText()).includes(q.reasons[i][lang==='en'?1:0]));operations.push({lang,lesson:lesson.id,kind:'answer',key,value:i,correct:i===q.correct});}}
    for(const key of ['practice','review']){await page.locator(`.atlas-chapters [data-lc-chapter="${key==='practice'?1:2}"]`).click();await page.locator(`[data-lc-answer="${key}"][data-value="${lesson[key].correct}"]`).click();await capture(`lesson-${lesson.id}-${key}-correct`,'.lc-root');}
    for(const key of ['practice','review']){await page.locator(`.atlas-chapters [data-lc-chapter="${key==='practice'?1:2}"]`).click();await page.locator(`[data-lc-answer="${key}"][data-value="${lesson[key].choices.findIndex((_,i)=>i!==lesson[key].correct)}"]`).click();await capture(`lesson-${lesson.id}-${key}-incorrect`,'.lc-root');}
    await page.locator('[data-lc-chapter="source"]').click();await capture(`lesson-${lesson.id}-incorrect-sources`,'.lc-root');
    assert.equal((await canonical()).count,0);assert.doesNotMatch(page.url(),/record=|source=|gps=/);
   });
   // A true empty store for the catalog, then synthetic records saved through the production APIs.
   await go('#/exploration-tree','.xc-root .xc-start');
   const catalogInputScale=await page.locator('.xc-root input[type=search]').evaluate(el=>({font:parseFloat(getComputedStyle(el).fontSize),root:parseFloat(getComputedStyle(document.documentElement).fontSize)}));
   assert.ok(catalogInputScale.font>=Math.max(16,catalogInputScale.root)-.5,'catalog search input does not follow text scaling');
   await capture('inquiry-catalog','.xc-root',{catalogInputScale});
   const refs=await page.evaluate(async()=>{
    const [c,m,g]=await Promise.all([import('/ui/manualRunCanonical.js'),import('/ui/manualRunStore.js'),import('/ui/gpsReplayIndexedDbStore.js')]);
    const opened=await c.refresh();if(!opened.ok)throw Error('manual refresh failed');
    const saved=await c.mutate(s=>m.saveManualRun(s,{date:'2026-10-18',distance:'6',hours:'',minutes:'33',seconds:'',rofBefore:0,rofAfter:null,steps:'',stepsProvenance:'UNKNOWN',activityGait:'RUNNING',runningFormat:'UNKNOWN',memo:'',shoeName:'',courseName:''}));if(!saved.ok)throw Error(saved.reason||'manual fixture failed');
    const track=[0,.0125,.025].map((km,i)=>({lat:37.501+i*.00005,lon:139.91,ele:null,altitudeAccuracy:null,altitudeQuality:'missing',km,t:1700000000000+i*5000,breakBefore:i===0,activity:'RUNNING'}));
    const session={phase:'finished',activity:'RUNNING',distanceM:25,elapsedMs:10000,accepted:3,rejected:0,track,trackSimplified:false,replayTrack:track.map(p=>({t:p.t,km:p.km,breakBefore:p.breakBefore})),replayTrackAvailable:true,flags:[{id:'flag-000001',t:track[1].t,km:track[1].km,lat:track[1].lat,lon:track[1].lon,note:'P09-SYNTHETIC-PRIVATE'}]};
    const gps=await g.saveGpsV2Run(session,{saveDetails:true,date:'2026-10-25',experience:{rofBefore:0,rofAfter:null,beforeCapturedAt:null,afterCapturedAt:null,memo:'',surface:'track'}});if(!gps.ok)throw Error(gps.reason||'GPS fixture failed');return {manual:{sourceType:'MANUAL',recordId:saved.record.id},gps:{sourceType:'GPS_V2',recordId:gps.summary.id}};
   });
   const raw=(await canonical()).raw;
   await page.reload({waitUntil:'domcontentloaded'});await page.locator('.xc-root').waitFor();
   const href=(topic,ref)=>page.evaluate(async({topic,ref})=>(await import('/ui/inquiryIntegration.js')).inquiryHref(ref,topic),{topic,ref});
   for(const topic of topics)await check(`inquiry-${topic}`,async()=>{
    const selector=`[data-xc-article="${topic}"]`;
    for(const [kind,ref] of [['none',null],['manual',refs.manual],['gps',refs.gps]]){
     const route=await href(topic,ref);await go(route,selector);
     await page.waitForFunction(({kind,topic})=>document.querySelector(`[data-xc-article="${topic}"] .xc-evidence`)?.dataset.xcState===(kind==='none'?'none':'ready')&&(kind==='none'?!document.querySelector('.xc-record-context'):document.querySelector('.xc-record-context')?.textContent.includes(kind==='manual'?'2026-10-18':'2026-10-25')),{kind,topic});
     assert.equal(await page.locator('[data-xc-action="note"]').count(),1);assert.equal(await page.locator('[data-xc-note]').count(),1);assert.equal(await page.locator('[data-xc-action="reflect-jump"]').count(),0);assert.equal(await page.locator('[data-xc-action="note"]').isDisabled(),kind==='gps');const back=page.locator('.xc-top .xc-back');assert.equal(await back.locator('svg').count(),1);assert.ok(await back.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.querySelector('svg').getBoundingClientRect();return Math.abs(a.x+a.width/2-b.x-b.width/2)<=1&&Math.abs(a.y+a.height/2-b.y-b.height/2)<=1;}),'inquiry back icon not centered');
     assert.doesNotMatch(await page.locator('.xc-root').innerText(),/P09-SYNTHETIC-PRIVATE/);
     await capture(`inquiry-${topic}-${kind}${ref?'-before':''}`,'.xc-root');
     if(!ref){const choices=await page.locator('[data-xc-choice]').evaluateAll(xs=>xs.map(x=>x.dataset.xcChoice));for(const value of choices){const b=page.locator(`[data-xc-choice="${value}"]`);await b.focus();await b.press('Enter');assert.equal(await b.getAttribute('aria-pressed'),'true');operations.push({lang,topic,kind:'optional-choice',value});}await page.locator('[data-xc-action="clear"]').click();continue;}
     await page.locator('[data-xc-action="reveal"]').click();
     if(['body-posture','body-movement','body-upper','recovery-discomfort'].includes(topic))await page.waitForFunction(()=>!document.querySelector('.xc-evidence')?.innerText.match(/確認中|Checking saved observations/));
     if(['slope-running','course-surface','course-weather'].includes(topic))await page.waitForFunction(()=>![...document.querySelectorAll('.xc-evidence dd')].some(x=>['未確認','Not yet checked'].includes(x.textContent.trim())));
     if(kind==='gps'&&topic==='practice-during')await page.locator('.xc-evidence [data-user-authored]').filter({hasText:'P09-SYNTHETIC-PRIVATE'}).waitFor();
     await capture(`inquiry-${topic}-${kind}-after`,'.xc-root');
    }
    assert.equal((await canonical()).raw,raw);
   });
   if(pageErrors.length)failures.push({lang,id:'page-errors',errors:pageErrors});
  }catch(e){failures.push({lang,id:'setup',error:String(e),url:page.url(),pageErrors});console.error(e);}finally{await context.close();await flush();}
 }
}finally{await browser.close();await new Promise(ok=>server.close(ok));await flush();}
console.log(JSON.stringify({engine,width,zoom,expected:expected*2,observed:rows.length,uniqueImages:images.size,operations:operations.length,hardFailures:rows.filter(x=>x.hard.length).length,failures}));
assert.equal(rows.length,expected*2,'missing state captures');assert.deepEqual(failures,[],'state or operation failures');assert.deepEqual(rows.filter(r=>r.hard.length).map(r=>({lang:r.lang,id:r.id,hard:r.hard})),[],'layout violations');
