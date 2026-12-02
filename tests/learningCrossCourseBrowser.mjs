import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
import {LESSON_CONTENT} from '../ui/learningContent.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const engineName=(process.env.RUNNING_APP_BROWSER_ENGINE||process.env.RUNNING_APP_BROWSER)==='webkit'?'webkit':'chromium';
const engine=engineName==='webkit'?webkit:chromium;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{
 const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
 if(p!==root&&!p.startsWith(root+sep))throw Error('invalid path');
 const file=p===root?resolve(root,'index.html'):p;
 res.setHeader('content-type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file));
}catch{res.writeHead(404);res.end('not found');}});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await engine.launch({headless:true});
const out=resolve(root,'audit-output','learning-cross-course-'+engineName);
await mkdir(out,{recursive:true});
const cases=LESSON_CONTENT;
assert.equal(cases.length,21);
try{
 for(const width of [390,1440]){
  const context=await browser.newContext({viewport:{width,height:850},serviceWorkers:'allow',reducedMotion:'reduce'});
  await context.addInitScript(()=>localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:'ja'})));
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'#/learning',{waitUntil:'networkidle'});
  await page.locator('.lc-top').waitFor({timeout:20000});
  await page.locator('.lc-top .rl-screen-help>summary').click();
  const card=await page.locator('.lc-top .rl-screen-help>p').textContent();
  assert.match(card,/図と例/);assert.match(card,/走行記録は不要/);assert.equal(await page.locator('[data-lc-open]').count(),21);
  const runs=await page.evaluate(async()=>{
   const [c,m]=await Promise.all([import('/ui/manualRunCanonical.js'),import('/ui/manualRunStore.js')]);
   const ready=await c.refresh();if(!ready.ok)return ready;
   const make=(date,distance,minutes,rofBefore)=>({
    date,distance,hours:'',minutes,seconds:'',rofBefore,rofAfter:null,
    steps:'',stepsProvenance:'UNKNOWN',activityGait:'RUNNING',
    runningFormat:'UNKNOWN',memo:'',shoeName:'',courseName:''
   });
   const prior=await c.mutate(s=>m.saveManualRun(s,make('2026-11-04','4','28',2)));
   const later=await c.mutate(s=>m.saveManualRun(s,make('2026-11-08','6','33',0)));
   const snap=await c.readCanonical();
   return {ok:prior.ok&&later.ok&&snap.ok,prior:prior.record?.id,later:later.record?.id,raw:snap.raw,reason:prior.reason||later.reason};
  });
  assert.equal(runs.ok,true,runs.reason);
  assert.ok(runs.prior&&runs.later);
  // A general inquiry deliberately does not select the latest saved run.
  await page.goto(base+'#/exploration-tree?category=01&topic='+encodeURIComponent('距離・時間・ペース'),{waitUntil:'networkidle'});
  await page.locator('[data-xc-article="distance-time-pace"]').waitFor();
  assert.equal(await page.locator('.xc-evidence').getAttribute('data-xc-state'),'none');
  assert.equal(await page.locator('.xc-record-context').count(),0);
  for(const lesson of cases){
   await page.goto(base+'#/learning?lesson='+lesson.id,{waitUntil:'networkidle'});
   await page.locator('.lc-article').waitFor();
   assert.equal(await page.locator('.lc-top h1').innerText(),lesson.title[0]);
   assert.equal(await page.locator('[data-quiz]').count(),2);
   for(const key of ['practice','review']){
    await page.locator(`.atlas-chapters [data-lc-chapter="${key==='practice'?1:2}"]`).click();const q=lesson[key];for(let i=0;i<q.choices.length;i++){
     await page.locator('[data-lc-answer="'+key+'"][data-value="'+i+'"]').click();
     assert.match(await page.locator('[data-feedback="'+key+'"]').innerText(),i===q.correct?/その通り/:/理由を確認/);
     assert.ok((await page.locator('[data-feedback="'+key+'"]').innerText()).includes(q.reasons[i][0]));
    }
   }
   await page.locator('[data-lc-explore]').click();
   await page.locator('[data-xc-article="'+lesson.topic+'"]').waitFor();
   assert.equal(await page.locator('.xc-evidence').getAttribute('data-xc-state'),'none');
   assert.equal(await page.locator('.xc-record-context').count(),0);
   assert.doesNotMatch(await page.locator('.xc-article').innerText(),/2026-11-08|6\.00 km|運動前 0 ／ 運動後/);
   const raw=await page.evaluate(async()=>{const c=await import('/ui/manualRunCanonical.js');return (await c.readCanonical()).raw;});
   assert.equal(raw,runs.raw,'learning-origin inquiry must not modify saved runs');
   assert.deepEqual(errors,[],'browser errors '+lesson.id+' '+width);
   await page.screenshot({path:resolve(out,width+'-'+lesson.id+'.png'),fullPage:true});
  }
  // Explicit typed run choice always wins, including if entry=learning appears.
  await page.goto(base+'#/exploration-tree?source=manual&record='+encodeURIComponent(runs.prior)+'&category=01&topic='+encodeURIComponent('距離・時間・ペース')+'&entry=learning',{waitUntil:'networkidle'});
  await page.locator('.xc-record-context').waitFor({timeout:15000});
  assert.equal(await page.locator('.xc-evidence').getAttribute('data-xc-state'),'ready');
  assert.match(await page.locator('.xc-record-context').innerText(),/2026-11-04/);
  assert.match(await page.locator('.xc-evidence').innerText(),/4\.00/);
  assert.doesNotMatch(await page.locator('.xc-evidence').innerText(),/2026-11-08/);
  const notes=await page.evaluate(()=>localStorage.getItem('running-app-v2-exploration-notes-v1'));
  assert.equal(notes,null,'route changes cannot create personal notes');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({gate:'L6-CROSS-COURSE',browser:engineName,width,status:'PASS',savedRuns:2,topicLinks:21,explicitRefPreserved:true}));
  await context.close();
 }
}finally{await browser.close();await new Promise(done=>server.close(done));}
