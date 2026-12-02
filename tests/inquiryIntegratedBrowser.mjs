/** Real app integration: fresh browser storage, production router and service worker. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,webkit} from 'playwright';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const name=process.env.RUNNING_APP_BROWSER_ENGINE==='webkit'?'webkit':'chromium';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
let originUnavailable=false, blockedRequests=0;
const server=createServer(async(req,res)=>{if(originUnavailable){blockedRequests++;req.socket.destroy();return;}try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));if(path!==root&&!path.startsWith(root+sep))throw Error('outside');const actual=path===root?resolve(root,'index.html'):path;res.setHeader('content-type',types[extname(actual)]||'application/octet-stream');res.end(await readFile(actual));}catch{res.writeHead(404);res.end('not found')}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const base='http://127.0.0.1:'+server.address().port+'/';
const browser=await (name==='webkit'?webkit:chromium).launch({headless:true});
const dir=resolve(root,'audit-output','inquiry-integrated-'+name);await mkdir(dir,{recursive:true});
// Use the actual release's full precache, not an abbreviated list of modules.
const workerSource=await readFile(resolve(root,'sw.js'),'utf8');
const cacheName=workerSource.match(/const CACHE="([^"]+)";/)?.[1];
const assetList=JSON.parse(workerSource.match(/const ASSETS=(\[.*?\]);/)?.[1]||'[]');
assert.ok(cacheName&&assetList.length>0,'production worker cache contract not found');
const markers={draft:'PRIVATE-DRAFT-P07',edited:'PRIVATE-EDIT-P07'};const failures=[];
const extraWidth=process.env.P09_EXTRA_WIDTH?Number(process.env.P09_EXTRA_WIDTH):null,extraZoom=Number(process.env.P09_EXTRA_ZOOM||100),extraRows=[],figureRows=[],statusRows=[];
if(extraWidth!==null){assert.ok([320,360,375,390,414,430,768,1440].includes(extraWidth));assert.ok([100,200].includes(extraZoom));}
try{
 for(const lang of ['ja','en'])for(const width of extraWidth===null?[390,768]:[extraWidth]){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow',reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(18000);const errors=[],diagnostics=[];
  const trace=(kind,detail)=>{diagnostics.push({kind,detail});if(diagnostics.length>100)diagnostics.shift();};
  page.on('pageerror',e=>{errors.push(e.message);trace('pageerror',e.message);});
  page.on('console',m=>{if(['error','warning'].includes(m.type()))trace('console-'+m.type(),m.text());});
  page.on('requestfailed',r=>trace('requestfailed',{url:r.url(),reason:r.failure()?.errorText,type:r.resourceType()}));
  page.on('response',r=>{if(r.status()>=400)trace('http-error',{url:r.url(),status:r.status()});});
  try{
  await page.addInitScript(l=>{if(!localStorage.getItem('running-app-v2-introduction-preview-v1'))localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:l}));},lang);
  if(extraWidth!==null&&extraZoom===200)await page.addInitScript(()=>{const apply=()=>{if(document.documentElement)document.documentElement.style.fontSize='200%';};apply();document.addEventListener('DOMContentLoaded',apply,{once:true});});
  const extra=async(id,focusSelector)=>{
   if(extraWidth===null)return;
   await page.evaluate(zoom=>{if(zoom===200)document.documentElement.style.fontSize='200%';},extraZoom);
   const target=page.locator(focusSelector).first();await target.waitFor({state:'visible'});
   // Capture the actual selected schematic as well as the clicked control.
   // A control-centred screenshot alone may omit the SVG entirely.
   if(id.startsWith('region-')){
    const svg=page.locator('.xc-body-svg');await svg.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const figure=await svg.evaluate(el=>{const r=el.getBoundingClientRect(),body=el.closest('.xc-body'),selected=body.querySelector('[data-xc-region][aria-pressed="true"]'),paths=[...el.querySelectorAll('path')],selectedPaths=paths.filter(p=>p.getAttribute('fill')==='#a0e0dc');const nav=document.querySelector('.mobile-nav'),navRect=nav?.getBoundingClientRect(),navStyle=nav&&getComputedStyle(nav),bottom=navRect&&navStyle.display!=='none'&&navRect.height>0?Math.min(innerHeight,navRect.top):innerHeight;return {region:selected?.dataset.xcRegion,selectedPaths:selectedPaths.length,paths:paths.length,visible:r.left>=-2&&r.right<=innerWidth+2&&r.top>=-2&&r.bottom<=bottom+2,w:r.width,h:r.height};});
    const basename=`figure-${lang}-${width}-${extraZoom}-${id}.png`,bytes=await page.screenshot({type:'png',animations:'disabled'});await writeFile(resolve(dir,basename),bytes);figureRows.push({lang,id,image:basename,sha256:createHash('sha256').update(bytes).digest('hex'),figure});
    assert.equal(figure.region,id.split('-').at(-1),id+' selected region identity');assert.equal(figure.selectedPaths,1,id+' selected schematic path');assert.ok(figure.visible&&figure.w>0&&figure.h>0,id+' schematic visible above fixed navigation');
   }
   await target.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
   await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const audit=await target.evaluate(el=>{const r=el.getBoundingClientRect(),v=document.documentElement;const x=r.left+r.width/2,y=r.top+r.height/2;const top=document.elementFromPoint(x,y);const dialog=document.querySelector('dialog[open]');const dr=dialog?.getBoundingClientRect();return {width:innerWidth,scrollWidth:v.scrollWidth,font:parseFloat(getComputedStyle(v).fontSize),focusRect:{x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height},focusReached:top===el||el.contains(top),dialog:dr?{left:dr.left,right:dr.right,top:dr.top,bottom:dr.bottom}:null,dialogOpen:!!dialog,label:(el.innerText||el.getAttribute('aria-label')||el.tagName).trim().slice(0,160)};});
   // Rectangles for individual glyphs reveal one-character columns and
   // internal clipping that document scrollWidth cannot detect.
   const inner=await target.evaluate(el=>{
    const rect=x=>{const r=x.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
    const contains=(outer,inner)=>inner.left>=outer.left-2&&inner.right<=outer.right+2&&inner.top>=outer.top-2&&inner.bottom<=outer.bottom+2;
    const visible=r=>r.left>=-2&&r.right<=innerWidth+2&&r.top>=-2&&r.bottom<=innerHeight+2;
    function textLayout(element){const bounds=rect(element),style=getComputedStyle(element),font=parseFloat(style.fontSize),lines=[],bad=[];const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode()){let offset=0;for(const glyph of node.textContent){const end=offset+glyph.length;if(glyph.trim()){const range=document.createRange();range.setStart(node,offset);range.setEnd(node,end);for(const r of range.getClientRects()){if(!contains(bounds,r))bad.push({left:r.left,right:r.right,top:r.top,bottom:r.bottom});let line=lines.find(x=>Math.abs(x.top-r.top)<2);if(!line){line={top:r.top,count:0};lines.push(line);}line.count++;}}offset=end;}}return {text:element.textContent.trim(),font,width:bounds.width,lines:lines.map(x=>x.count),outside:bad};}
    const body=el.closest('.xc-body');const regions=body?[...body.querySelectorAll('.xc-regions button')].map(textLayout):[];
    const d=document.querySelector('dialog.inquiry-dialog[open]');let dialog=null;if(d){const header=d.querySelector('header'),heading=header.querySelector('h2'),close=header.querySelector('[data-close]'),scroll=d.querySelector('.inquiry-dialog-body'),dr=rect(d),hr=rect(header),cr=rect(close),sr=rect(scroll),center=document.elementFromPoint((cr.left+cr.right)/2,(cr.top+cr.bottom)/2);dialog={rect:dr,header:hr,close:cr,body:sr,headerVisible:visible(hr)&&contains(dr,hr),closeVisible:visible(cr)&&contains(hr,cr)&&(center===close||close.contains(center)),heading:textLayout(heading),bodyScrollHeight:scroll.scrollHeight,bodyClientHeight:scroll.clientHeight,bodyWithin:contains(dr,sr)&&sr.top>=hr.bottom-2,bodyOverflow:getComputedStyle(scroll).overflowY,outerOverflow:getComputedStyle(d).overflowY};}
    const controls=[...document.querySelectorAll('.xc-root :is(input,textarea,select),dialog.inquiry-dialog[open] :is(input,textarea,select)')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden').map(x=>({tag:x.tagName,id:x.id,font:parseFloat(getComputedStyle(x).fontSize)}));return {regions,dialog,controls};
   });
   for(const r of inner.regions){assert.deepEqual(r.outside,[],id+' region glyphs clipped: '+r.text);assert.ok(r.lines.length&&Math.max(...r.lines)>=Math.min(2,[...r.text.replace(/\s/g,'')].length),id+' single-glyph column: '+r.text);assert.ok(r.width>=Math.min(3,[...r.text.replace(/\s/g,'')].length)*r.font,id+' region control too narrow: '+r.text);}
   if(inner.dialog){const d=inner.dialog;assert.ok(d.headerVisible&&d.closeVisible,id+' dialog header or close action hidden');assert.ok(d.bodyWithin&&d.bodyClientHeight>0,id+' scroll body overlaps title or leaves viewport');assert.deepEqual(d.heading.outside,[],id+' dialog heading glyphs clipped');assert.equal(d.outerOverflow,'hidden');assert.ok(['auto','scroll'].includes(d.bodyOverflow));}
   for(const c of inner.controls)assert.ok(c.font>=Math.max(16,audit.font)-.5,id+' editable control does not follow text scaling: '+c.tag+' '+c.id);
   audit.inner=inner;
   const basename=`extra-${lang}-${width}-${extraZoom}-${id}`;const b=await page.screenshot({type:'png',animations:'disabled'});await writeFile(resolve(dir,basename+'.png'),b);extraRows.push({lang,width,zoom:extraZoom,id,image:basename+'.png',sha256:createHash('sha256').update(b).digest('hex'),audit});
   assert.ok(audit.scrollWidth<=width+2,`${id} document overflow`);assert.ok(audit.focusRect.x>=-2&&audit.focusRect.right<=width+2,`${id} control outside width`);assert.ok(audit.focusReached,`${id} focused control obscured`);if(extraZoom===200)assert.ok(audit.font>=30,`${id} zoom not applied`);if(audit.dialog)assert.ok(audit.dialog.left>=-2&&audit.dialog.right<=width+2,`${id} dialog outside width`);
   if(id==='stale-save-dialog'){
    const status=page.locator('dialog [data-inquiry-status]');await status.evaluate(el=>el.scrollIntoView({block:'nearest',inline:'nearest'}));
    const proof=await status.evaluate(el=>{const r=el.getBoundingClientRect(),d=el.closest('dialog'),b=d.querySelector('.inquiry-dialog-body').getBoundingClientRect(),h=d.querySelector('header').getBoundingClientRect();return {text:el.textContent.trim(),top:r.top,bottom:r.bottom,bodyTop:b.top,bodyBottom:b.bottom,headerTop:h.top,headerBottom:h.bottom,visible:r.top>=b.top-2&&r.bottom<=b.bottom+2&&h.top>=0&&h.bottom<=b.top+2};});
    const name=`status-${lang}-${width}-${extraZoom}.png`,bytes=await page.screenshot({type:'png',animations:'disabled'});await writeFile(resolve(dir,name),bytes);statusRows.push({lang,image:name,sha256:createHash('sha256').update(bytes).digest('hex'),proof});assert.ok(proof.text&&proof.visible,id+' conflict explanation must be fully reachable');
   }
  };
  const go=async(hash,sel)=>{await page.evaluate(h=>{location.hash=h},hash);await page.locator(sel).first().waitFor();};
  const topic=(id)=>`[data-xc-article="${id}"]`;
  const state=()=>page.locator('.xc-evidence').getAttribute('data-xc-state');
  const notes=()=>page.evaluate(async()=>{const n=await import('/ui/inquiryNotes.js');return JSON.parse(localStorage.getItem(n.EXPLORATION_NOTE_KEY)||'[]')});
  const canonical=()=>page.evaluate(async()=>{const c=await import('/ui/manualRunCanonical.js');const r=await c.readCanonical();if(!r.ok)throw Error('canonical read failed');return {raw:r.raw,count:r.read?.records?.length};});
  const save=(date,distance,rofBefore)=>page.evaluate(async({date,distance,rofBefore})=>{const [c,m]=await Promise.all([import('/ui/manualRunCanonical.js'),import('/ui/manualRunStore.js')]);const opened=await c.refresh();if(!opened.ok)throw Error('refresh failed');const r=await c.mutate(s=>m.saveManualRun(s,{date,distance:String(distance),hours:'',minutes:'30',seconds:'',rofBefore,rofAfter:null,steps:'',stepsProvenance:'UNKNOWN',activityGait:'RUNNING',runningFormat:'UNKNOWN',memo:'',shoeName:'',courseName:''}));if(!r.ok)throw Error(r.reason||'save failed');return r.record.id;},{date,distance,rofBefore});
  const href=(id,record=null)=>page.evaluate(async({id,record})=>{const m=await import('/ui/inquiryIntegration.js');return m.inquiryHref(record?{sourceType:'MANUAL',recordId:record}:null,id)},{id,record});
  await page.goto(base+'#/learning',{waitUntil:'networkidle'});await page.locator('.lc-root').waitFor();
  if(lang==='en'&&await page.locator('.lc-root').getAttribute('lang')!=='en'){await go('#/settings','[data-settings-v2]');const languageButton=page.locator('[data-settings-language=en]');await languageButton.locator('xpath=ancestor::details').evaluate(el=>{el.open=true});await languageButton.click();await page.waitForFunction(()=>document.documentElement.lang==='en');await go('#/learning','.lc-root');}
  assert.equal(await page.locator('.lc-root').getAttribute('lang'),lang);
  assert.equal(await page.locator('[data-lc-open]').count(),21);assert.equal((await canonical()).count,0);
  await page.locator('[data-lc-open="pace-basics"]').click();await page.locator('.atlas-chapters [data-lc-chapter="1"]').click();await page.locator('[data-lc-answer="practice"]').first().click();assert.equal((await canonical()).count,0);assert.deepEqual(await notes(),[]);
  const first=await save('2026-10-18',5,0),second=await save('2026-10-21',4,null),raw=(await canonical()).raw;
  await go('#/result?record='+encodeURIComponent(first)+'&view=compare','.rv4-grid');
  const resultTabs=page.locator('.rv4-mobile-tabs [data-tab]');
  assert.deepEqual(await resultTabs.evaluateAll(xs=>xs.map(x=>x.dataset.tab)),['body','fatigue','radar'],'retain all three result views');
  assert.equal(await page.locator('.rv4-mobile-tabs').isVisible(),width<=800,'mobile switcher versus desktop panes');
  if(width>800){for(const pane of ['body','fatigue','radar'])assert.ok(await page.locator(`[data-pane="${pane}"]`).isVisible(),`desktop ${pane} pane must be visible`);}
  else{for(const tab of ['body','fatigue','radar'])assert.ok(await page.locator(`.rv4-mobile-tabs [data-tab="${tab}"]`).isVisible(),`mobile ${tab} tab must be visible`);assert.ok(await page.locator('[data-pane="radar"]').isVisible(),'selected comparison pane must be visible');}
  const resultLink=page.locator('[data-result-to-reflection]');assert.match(await resultLink.getAttribute('href'),/record=/);await resultLink.click();await page.locator('.xc-record-context').waitFor();assert.match(await page.locator('.xc-record-context').innerText(),/2026-10-18/);
  await go(await href('reference-reading',first),topic('reference-reading'));
  if(extraWidth!==null){const regions=new Set();for(const view of ['front','back','sole']){await page.locator(`[data-xc-view="${view}"]`).click();assert.equal(await page.locator(`[data-xc-view="${view}"]`).getAttribute('aria-pressed'),'true');const ids=await page.locator('[data-xc-region]').evaluateAll(xs=>xs.map(x=>x.dataset.xcRegion));for(const id of ids){regions.add(id);const sel=`[data-xc-region="${id}"]`;await page.locator(sel).click();assert.equal(await page.locator(sel).getAttribute('aria-pressed'),'true');await extra('region-'+view+'-'+id,sel);}}assert.equal(regions.size,12);await page.locator('[data-xc-view="front"]').click();}
  await page.locator('[data-xc-region="R05"]').click();await page.locator('[data-xc-note]').fill(markers.draft);await page.locator('[data-xc-choice="1"]').click();
  await page.locator('[data-xc-lesson="tissue-stress"]').click();await page.locator('.lc-root').waitFor();assert.doesNotMatch(page.url(),/record=|source=|gps=/);assert.ok(!(await page.locator('#app').innerText()).includes(markers.draft));assert.ok(!(await page.locator('#app').innerHTML()).includes(first));
  await page.locator('.inquiry-return').click();await page.locator(topic('reference-reading')).waitFor();assert.equal(await page.locator('[data-xc-note]').inputValue(),markers.draft);assert.equal(await page.locator('[data-xc-region="R05"]').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('[data-xc-choice="1"]').getAttribute('aria-pressed'),'true');
  await page.locator('[data-xc-action="note"]').click();await page.locator('#inquiry-save').waitFor();await extra('note-save-dialog','dialog [data-confirm]');await page.locator('dialog [data-confirm]').click();await page.locator('dialog').waitFor({state:'detached'});let ns=await notes();assert.equal(ns.length,1);assert.equal(ns[0].recordId,first);assert.equal(ns[0].topicId,'reference-reading');assert.equal(ns[0].text,markers.draft);assert.equal((await canonical()).raw,raw);
  await page.reload({waitUntil:'networkidle'});await page.locator(topic('reference-reading')).waitFor();await page.locator('[data-xc-action="memories"]').click();await extra('notes-list','dialog [data-note-edit="0"]');await page.locator('[data-note-edit="0"]').click();await page.locator('#inquiry-edit').fill(markers.edited);await extra('note-edit-dialog','dialog [data-confirm]');await page.locator('dialog [data-confirm]').click();await page.waitForFunction(marker=>JSON.parse(localStorage.getItem('running-app-v2-exploration-notes-v1')||'[]')[0]?.text===marker,markers.edited);await page.locator('[data-note-edit="0"]').waitFor();ns=await notes();assert.equal(ns[0].text,markers.edited);assert.equal(ns[0].revisions[0].text,markers.draft);assert.equal(ns[0].recordId,first);if(extraWidth!==null){await page.locator('dialog details summary').first().click();await extra('note-history','dialog details summary');}await page.locator('dialog [data-close]').click();
  await go(await href('felt-fatigue',first),topic('felt-fatigue'));assert.equal(await state(),'ready');assert.match(await page.locator('.xc-evidence').innerText(),/\b0\b/);
  await go(await href('distance-time-pace',second),topic('distance-time-pace'));assert.equal(await state(),'ready');assert.match(await page.locator('.xc-evidence').innerText(),/4\.00/);assert.ok(!(await page.locator('body').innerText()).includes(markers.edited));
  await page.locator('[data-xc-action="record"]').click();await page.locator('[data-unlink]').click();await page.waitForFunction(()=>document.querySelector('.xc-evidence')?.dataset.xcState==='none');assert.doesNotMatch(page.url(),/record=/);
  await page.locator('[data-xc-lesson="pace-basics"]').click();await page.locator('.lc-root').waitFor();await page.locator('.atlas-chapters [data-lc-chapter="2"]').click();await page.locator('[data-lc-explore]').click();await page.locator('.xc-root').waitFor();assert.equal(await state(),'none');
  await go(await href('felt-fatigue','run-v1-33333333-3333-4333-8333-333333333333'),topic('felt-fatigue'));assert.equal(await state(),'missing');assert.equal(await page.locator('[data-xc-action="note"]').isDisabled(),true);await extra('missing-record','[data-xc-action="record"]');
  // P08: use the real annotation writer, then explicitly reveal only that exact run.
  const laterBody='P08-LATER-BODILY-OBSERVATION';
  const writeBody=async(action)=>page.evaluate(async({id,action,laterBody})=>{
   const ref={sourceType:'MANUAL',recordId:id};
   const [editor,core]=await Promise.all([import('/ui/annotationEditor.js'),import('/ui/annotationEditorCore.js')]);
   const prior=await editor.inspectPostHoc(ref,'bodyObservation');if(!prior.ok)throw Error('annotation read failed');
   const options={declaredPhase:'AFTER',timeBasis:'RECALLED',latest:prior.value.latest||null};
   const request=core.makePostHocRequest(ref,'bodyObservation',action,prior.value.status,action==='RETRACT'?null:{text:laterBody},options);
   if(!request.ok)throw Error(request.reason);const saved=await editor.commitPostHocRequest(request.request);if(!saved.ok)throw Error(saved.reason);
   return (await editor.inspectPostHoc(ref,'bodyObservation')).value.status;
  },{id:first,action,laterBody});
  assert.equal(await writeBody('ADD'),'ACTIVE');
  await go(await href('body-movement',first),topic('body-movement'));
  assert.doesNotMatch(await page.locator('#inquiry-root').innerText(),/P08-LATER-BODILY-OBSERVATION/);
  await page.locator('[data-xc-action="reveal"]').click();
  await page.locator('.xc-evidence [data-user-authored]').filter({hasText:laterBody}).waitFor();await extra('later-body-observation','[data-xc-action="reveal"]');
  assert.match(await page.locator('.xc-evidence').innerText(),lang==='en'?/Separately saved later observation/:/別に保存した後日追記/);
  assert.match(await page.locator('.xc-evidence').innerText(),lang==='en'?/Retrospective report/:/過去を思い出した申告/);
  await page.screenshot({path:resolve(dir,lang+'-'+width+'-later-body-observation.png'),fullPage:true});
  await go(await href('body-posture',second),topic('body-posture'));
  assert.doesNotMatch(await page.locator('#inquiry-root').innerText(),/P08-LATER-BODILY-OBSERVATION/);
  await page.locator('[data-xc-action="reveal"]').click();
  await page.waitForFunction(lang=>document.querySelector('.xc-evidence')?.innerText.includes(lang==='en'?'Unanswered; this does not mean no symptoms':'未回答。異常なしという意味ではありません'),lang);
  assert.doesNotMatch(await page.locator('#inquiry-root').innerText(),/P08-LATER-BODILY-OBSERVATION/);
  assert.equal(await writeBody('RETRACT'),'RETRACTED');
  await go(await href('recovery-discomfort',first),topic('recovery-discomfort'));
  await page.locator('[data-xc-action="reveal"]').click();
  await page.waitForFunction(lang=>document.querySelector('.xc-evidence')?.innerText.includes(lang==='en'?'Withdrawn':'撤回済み'),lang);
  assert.doesNotMatch(await page.locator('#inquiry-root').innerText(),/P08-LATER-BODILY-OBSERVATION/);await extra('withdrawn-body-observation','[data-xc-action="reveal"]');
  assert.equal((await canonical()).raw,raw);
  console.log('P08 bodily observation provenance PASS',name,lang,width);
  // P08: a rest declaration is separate from a run, including when dates match.
  const restDate='2026-10-18',restMarkers=['P08-REST-NOTE','P08-REST-BODY','P08-REST-ENV'];
  const restRaw=await page.evaluate(async({restDate,restMarkers})=>{const r=await import('/ui/restDayStore.js');const saved=r.saveRestDay(localStorage,{date:restDate,memo:restMarkers[0],bodyObservation:restMarkers[1],environmentNote:restMarkers[2]});if(!saved.ok)throw Error(saved.reason);return localStorage.getItem(r.REST_DAY_KEY);},{restDate,restMarkers});
  for(const record of [null,first]){
   await go(await href('recovery-context',record),topic('recovery-context'));
   // The same topic can be reached through a different run reference. Wait for its exact context.
   await page.waitForFunction(selected=>document.querySelector('.xc-evidence')?.dataset.xcState===(selected?'ready':'none'),!!record);
   assert.doesNotMatch(await page.locator('.xc-evidence').innerText(),/P08-REST-/);
   await page.locator('[data-xc-action="day"]').click();await page.locator('#inquiry-day').fill(restDate);await page.locator('#inquiry-kind').selectOption('rest');await extra('rest-date-dialog-'+(record?'run':'none'),'dialog [data-day]');await page.locator('[data-day]').click();
   const values=await page.locator('.xc-evidence [data-user-authored]').allTextContents();assert.deepEqual(values,restMarkers);await extra('rest-selected-'+(record?'run':'none'),'[data-xc-action="day"]');
   assert.match(await page.locator('.xc-evidence').innerText(),lang==='en'?/Personal declaration, not a measurement/:/本人による申告。走らなかったことの計測ではありません/);
   await page.locator('[data-xc-action="day"]').click();await page.locator('#inquiry-day').fill('2026-10-19');await page.locator('[data-day]').click();assert.doesNotMatch(await page.locator('.xc-evidence').innerText(),/P08-REST-/);
   await page.locator('[data-xc-action="day"]').click();await page.locator('[data-clear-day]').click();assert.doesNotMatch(await page.locator('.xc-evidence').innerText(),/P08-REST-/);
  }
  assert.equal(await page.evaluate(async()=>{const r=await import('/ui/restDayStore.js');return localStorage.getItem(r.REST_DAY_KEY);}),restRaw);assert.equal((await canonical()).raw,raw);
  console.log('P08 explicit rest-day provenance PASS',name,lang,width);
  // P07 acceptance: explicit comparison, persisted GPS source isolation, stale confirmation.
  await go(await href('saved-comparison',second),topic('saved-comparison'));
  const compare=page.locator('.xc-evidence');
  const compareLink=()=>compare.locator('a[href*="view=compare"]');
  assert.equal(await compareLink().count(),0,'no implicit comparison');
  await compare.locator('[data-xc-action="compare"]').click();
  assert.equal(await page.locator('dialog [data-run-index]').count(),1,'self excluded');await extra('comparison-picker','dialog [data-run-index]');
  await page.locator('dialog [data-run-index]').filter({hasText:'2026-10-18'}).click();
  await compareLink().waitFor();
  assert.match(await compare.innerText(),/5\.00 km → 4\.00 km/);
  const comparisonQuery=new URLSearchParams((await compareLink().getAttribute('href')).split('?')[1]);
  assert.equal(comparisonQuery.get('record'),second);assert.equal(comparisonQuery.get('compare'),first);await extra('explicit-comparison','a[href*="view=compare"]');
  await page.screenshot({path:resolve(dir,lang+'-'+width+'-explicit-comparison.png'),fullPage:true});
  await page.reload({waitUntil:'networkidle'});await page.locator(topic('saved-comparison')).waitFor();
  assert.match(await compare.innerText(),/5\.00 km → 4\.00 km/);
  await compare.locator('[data-xc-action="compare"]').click();await page.locator('dialog [data-unlink]').click();
  assert.equal(await compareLink().count(),0,'comparison cleared');
  const compareRoute=await href('saved-comparison',second);
  for(const bad of [second,'run-v1-33333333-3333-4333-8333-333333333333']){
   await page.goto(base+compareRoute+'&compare='+encodeURIComponent(bad),{waitUntil:'networkidle'});await page.locator(topic('saved-comparison')).waitFor();
   assert.equal(await compareLink().count(),0,'invalid pair must not substitute a record');
   assert.doesNotMatch(await compare.innerText(),/5\.00 km → 4\.00 km/);
  }
  const earlierRoute=await href('saved-comparison',first);
  await page.goto(base+earlierRoute+'&compare='+encodeURIComponent(second),{waitUntil:'networkidle'});await page.locator(topic('saved-comparison')).waitFor();
  assert.equal(await compareLink().count(),0,'newer date must not be called a previous run');
  assert.doesNotMatch(await compare.innerText(),/4\.00 km → 5\.00 km/);
  assert.equal((await canonical()).raw,raw);
  console.log('P07 explicit comparison PASS',name,lang,width);

  const gps=await page.evaluate(async()=>{
   const g=await import('/ui/gpsReplayIndexedDbStore.js');
   const track=[0,.0125,.025].map((km,i)=>({lat:37.501+i*.00005,lon:139.91,ele:null,altitudeAccuracy:null,altitudeQuality:'missing',km,t:1700000000000+i*5000,breakBefore:i===0,activity:'RUNNING'}));
   const session={phase:'finished',activity:'RUNNING',distanceM:25,elapsedMs:10000,accepted:3,rejected:0,track,trackSimplified:false,replayTrack:track.map(p=>({t:p.t,km:p.km,breakBefore:p.breakBefore})),replayTrackAvailable:true,flags:[{id:'flag-000001',t:track[1].t,km:track[1].km,lat:track[1].lat,lon:track[1].lon,note:'PRIVATE-GPS-MARKER-P07'}]};
   const saved=await g.saveGpsV2Run(session,{saveDetails:true,date:'2026-10-25',experience:{rofBefore:0,rofAfter:null,beforeCapturedAt:null,afterCapturedAt:null,memo:'',surface:'track'}});
   if(!saved.ok)throw Error('GPS fixture save failed: '+saved.reason);
   const read=await g.readGpsV2RunById(saved.summary.id);if(!read.ok||!read.found||!read.detail)throw Error('GPS fixture read failed');
   return {id:saved.summary.id,original:JSON.stringify(read)};
  });
  const beforeGpsNotes=await notes();
  await page.reload({waitUntil:'networkidle'});await page.locator(topic('saved-comparison')).waitFor();
  await page.locator('.xc-evidence [data-xc-action="compare"]').click();
  assert.equal(await page.locator('dialog [data-run-index]').count(),1,'GPS excluded from manual pair');
  await page.locator('dialog [data-close]').click();
  await go(await href('practice-during',first),topic('practice-during'));
  await page.locator('.xc-record-context [data-xc-action="record"]').click();
  await extra('record-picker','dialog [data-run-index]');await page.locator('dialog [data-run-index]').filter({hasText:'2026-10-25'}).click();
  await page.waitForFunction(id=>new URLSearchParams(location.hash.split('?')[1]).get('record')===id,gps.id);
  await page.waitForFunction(()=>document.querySelector('.xc-record-context')?.textContent.includes('2026-10-25'));
  assert.equal(await state(),'ready');
  assert.match(await page.locator('.xc-record-context').innerText(),/GPS/);
  assert.equal(await page.locator('.xc-record-context a').getAttribute('href'),'#/result?gps='+gps.id);
  assert.equal(await page.locator('[data-xc-action="note"]').isDisabled(),true);
  assert.doesNotMatch(await page.locator('#app').innerText(),/PRIVATE-GPS-MARKER-P07/);
  await page.locator('[data-xc-action="reveal"]').click();
  await page.locator('.xc-evidence [data-user-authored]').filter({hasText:'PRIVATE-GPS-MARKER-P07'}).waitFor();await extra('gps-revealed','[data-xc-action="reveal"]');
  assert.equal(await page.locator('[data-xc-action="note"]').isDisabled(),true);
  await page.screenshot({path:resolve(dir,lang+'-'+width+'-gps-readonly.png'),fullPage:true});
  await go(await href('practice-during',first),topic('practice-during'));
  await page.waitForFunction(()=>document.querySelector('.xc-record-context')?.textContent.includes('2026-10-18'));
  assert.doesNotMatch(await page.locator('#app').innerText(),/PRIVATE-GPS-MARKER-P07/);
  assert.deepEqual(await notes(),beforeGpsNotes);
  assert.equal(await page.evaluate(async id=>JSON.stringify(await (await import('/ui/gpsReplayIndexedDbStore.js')).readGpsV2RunById(id)),gps.id),gps.original);
  console.log('P07 GPS source isolation PASS',name,lang,width);

  // Use a second real page and its production save function under the production
  // lock. No storage API monkey-patch or mock lock. Keep the first page in
  // the foreground while the second executes its real storage operation.
  await go(await href('reference-reading',first),topic('reference-reading'));
  const otherPage=await context.newPage();
  try{
   await otherPage.goto(base+'#/learning',{waitUntil:'networkidle'});await otherPage.locator('.lc-root').waitFor();
   await page.bringToFront();await page.locator(topic('reference-reading')).waitFor();
   await page.locator('[data-xc-note]').fill('STALE-P07-DRAFT');await page.locator('[data-xc-action="note"]').click();await page.locator('#inquiry-save').waitFor();
   const winner=await otherPage.evaluate(async id=>{
    const [n,c,lock]=await Promise.all([import('/ui/inquiryNotes.js'),import('/ui/manualRunCanonical.js'),import('/ui/manualRunLock.js')]);
    return lock.withManualRunWriteLock(async()=>{
     const refreshed=await c.refresh();if(!refreshed.ok)throw Error('second tab refresh failed');
     const u=n.makeUi(localStorage);Object.assign(u,{selected:'01',topic:'距離・時間・ペース'});
     const result=n.saveNote(u,'WINNER-P07-NOTE',{focusRunId:id,manualRuns:(await c.readCanonical()).read});
     if(!result.ok)throw Error('second tab save failed: '+result.reason);
     return localStorage.getItem(n.EXPLORATION_NOTE_KEY);
    });
   },second);
   assert.ok(winner.includes('WINNER-P07-NOTE'));
   assert.equal(await page.locator('#inquiry-save').count(),1,'stale confirmation must remain available for rejection test');
   await page.locator('dialog [data-confirm]').click();
   await page.waitForFunction(()=>document.querySelector('[data-inquiry-status]')?.textContent.trim().length>0);
   assert.equal(await page.locator('#inquiry-save').inputValue(),'STALE-P07-DRAFT');
   assert.match(await page.locator('[data-inquiry-status]').innerText(),lang==='en'?/Unable to verify the save/:/他の画面で変更されています/);await extra('stale-save-dialog','dialog [data-confirm]');
   assert.equal(await page.evaluate(()=>localStorage.getItem('running-app-v2-exploration-notes-v1')),winner);
   assert.equal((await canonical()).raw,raw);
   await page.screenshot({path:resolve(dir,lang+'-'+width+'-stale-confirmation.png'),fullPage:true});
   await page.locator('dialog [data-close]').click();
   // Remove only the synthetic second-tab note via the real note API, so the
   // unchanged offline deletion test still sees the original single note.
   // Observe both storage contexts. Writer read-back does not guarantee
   // immediate visibility in another renderer. Never retry the deletion.
   const expectedCleanup=JSON.stringify(beforeGpsNotes);
   await page.evaluate(()=>{
    window.__p09CleanupEvents=[];
    window.__p09CleanupListener=e=>{if(e.key==='running-app-v2-exploration-notes-v1')window.__p09CleanupEvents.push({oldValue:e.oldValue,newValue:e.newValue});};
    addEventListener('storage',window.__p09CleanupListener);
   });
   const cleanupStarted=performance.now();
   const cleanup=await otherPage.evaluate(async()=>{
    const [n,l]=await Promise.all([import('/ui/inquiryNotes.js'),import('/ui/manualRunLock.js')]);
    return l.withManualRunWriteLock(()=>{
     const u=n.makeUi(localStorage),matches=u.notes.filter(x=>x.text==='WINNER-P07-NOTE');
     const before=localStorage.getItem(n.EXPLORATION_NOTE_KEY);
     if(matches.length!==1||!n.deleteNote(u,matches[0].id))throw Error('fixture cleanup failed');
     return {ok:true,removedId:matches[0].id,before,after:localStorage.getItem(n.EXPLORATION_NOTE_KEY)};
    });
   });
   assert.equal(cleanup.ok,true);
   assert.equal(cleanup.before,winner,'writer must delete from the exact accepted winner snapshot');
   assert.equal(cleanup.after,expectedCleanup,'writer must retain every original note exactly');
   const immediate=await page.evaluate(()=>localStorage.getItem('running-app-v2-exploration-notes-v1'));
   trace('P09 cleanup immediate',{matchesExpected:immediate===expectedCleanup,stillWinner:immediate===winner});
   assert.ok(immediate===expectedCleanup||immediate===winner,'unexpected observer snapshot immediately after deletion');
   const remaining=5000-(performance.now()-cleanupStarted);
   assert.ok(remaining>0,'five-second cross-tab cleanup deadline exceeded');
   await page.waitForFunction(expected=>localStorage.getItem('running-app-v2-exploration-notes-v1')===expected,expectedCleanup,{timeout:remaining});
   const propagationMs=performance.now()-cleanupStarted;
   assert.ok(propagationMs<=5000,'five-second cross-tab cleanup deadline exceeded');
   const observed=await page.evaluate(()=>({raw:localStorage.getItem('running-app-v2-exploration-notes-v1'),events:window.__p09CleanupEvents}));
   trace('P09 cleanup observed',{matchesExpected:observed.raw===expectedCleanup,events:observed.events.map(e=>({oldMatches:e.oldValue===winner,newMatches:e.newValue===expectedCleanup}))});
   assert.equal(observed.raw,expectedCleanup,'observer must receive the exact writer result');
   assert.deepEqual(await notes(),beforeGpsNotes);
   assert.equal((await canonical()).raw,raw,'note cleanup must not modify canonical run records');
   assert.equal(await otherPage.evaluate(()=>localStorage.getItem('running-app-v2-exploration-notes-v1')),expectedCleanup,'writer snapshot must remain unchanged');
   await page.evaluate(()=>{removeEventListener('storage',window.__p09CleanupListener);delete window.__p09CleanupListener;delete window.__p09CleanupEvents;});
   console.log('P09 cleanup read-back PASS',name,lang,width,JSON.stringify({immediate:immediate===expectedCleanup,exactWriter:true,exactObserver:true,propagationMs,events:observed.events.length}));
   console.log('P07 stale confirmation PASS',name,lang,width);
  }finally{await otherPage.close();}
  await go(await href('reference-reading',first),topic('reference-reading'));await page.locator('[data-xc-region="R05"]').click();await page.screenshot({path:resolve(dir,`${lang}-${width}-explore.png`),fullPage:true});
  // A controller can exist while activation is still running. Prove the exact
  // scope and active worker have finished before removing the origin.
  await page.waitForFunction(async()=>{const sw=navigator.serviceWorker;const r=await sw.getRegistration(location.origin+'/');return !!(r&&r.scope===location.origin+'/'&&r.active?.state==='activated'&&sw.controller?.state==='activated'&&r.active.scriptURL===sw.controller.scriptURL&&!r.installing&&!r.waiting);},null,{timeout:40000});
  await page.waitForLoadState('networkidle');
  const cacheProof=await page.evaluate(async({cacheName,assetList})=>{const keys=await caches.keys();const c=keys.includes(cacheName)?await caches.open(cacheName):null;const missing=[];for(const asset of assetList){const url=new URL(asset,location.origin+'/').href;const response=c?await c.match(url):null;if(!response?.ok)missing.push(url);}const sw=navigator.serviceWorker;const registration=await sw.getRegistration(location.origin+'/');return {cacheName,keys,expected:assetList.length,missing,scope:registration?.scope,active:registration?.active?.state,controller:sw.controller?.state};},{cacheName,assetList});
  trace('offline-preflight',cacheProof);console.log('P09 offline preflight',name,lang,width,JSON.stringify(cacheProof));
  assert.deepEqual(cacheProof.missing,[],'every production precache resource must be present and OK before real origin loss');
  assert.equal(cacheProof.active,'activated');assert.equal(cacheProof.controller,'activated');
  // WebKit's context offline emulation raises an internal navigation error before
  // the app runs. Preserve the real-origin disconnection test without mocks.
  if(name==='webkit'){originUnavailable=true;const before=blockedRequests;await assert.rejects(fetch(base+'index.html?origin-probe='+Date.now(),{cache:'no-store'}),'the origin must actually be unreachable');assert.ok(blockedRequests>before);}
  else await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});await page.locator(topic('reference-reading')).waitFor();assert.equal(await state(),'ready');await page.locator('[data-xc-region="R05"]').click();await page.locator('[data-xc-lesson="tissue-stress"]').click();await page.locator('.lc-root').waitFor();await page.screenshot({path:resolve(dir,`${lang}-${width}-offline-learn.png`),fullPage:true});await page.locator('.inquiry-return').click();await page.locator(topic('reference-reading')).waitFor();await page.locator('[data-xc-action="memories"]').click();await page.locator('[data-note-delete="0"]').click();await extra('note-delete-dialog','dialog [data-confirm]');await page.locator('dialog [data-confirm]').click();await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('running-app-v2-exploration-notes-v1')||'[]').length);assert.equal((await canonical()).raw,raw);
  assert.deepEqual(errors,[]);console.log(name,lang,width,'PASS',name==='webkit'?'origin unavailable (not navigator offline emulation)':'browser offline');
  }catch(e){const boot=await page.evaluate(()=>({bootState:document.querySelector('#boot-screen')?.dataset.state??null,bootReady:window.appBoot?.isReady??null,controller:navigator.serviceWorker?.controller?.state??null,documentLanguage:document.documentElement.lang})).catch(error=>({unavailable:String(error)}));const detail={lang,width,error:String(e),url:page.url(),pageErrors:errors,boot,diagnostics};failures.push(detail);console.error(name,lang,width,e);console.error('P09 supplemental failure diagnostics',JSON.stringify(detail));await writeFile(resolve(dir,`${lang}-${width}-${extraZoom}-failure-diagnostics.json`),JSON.stringify(detail,null,2));await page.screenshot({path:resolve(dir,`${lang}-${width}-failure.png`),fullPage:true}).catch(()=>{});}finally{originUnavailable=false;await context.close();}
 }
}finally{await browser.close();await new Promise(ok=>server.close(ok));}
if(extraWidth!==null){await writeFile(resolve(dir,`extra-${extraWidth}-${extraZoom}-report.json`),JSON.stringify({engine:name,width:extraWidth,zoom:extraZoom,rows:extraRows,figureRows,statusRows,failures},null,2));console.log(JSON.stringify({extra:true,engine:name,width:extraWidth,zoom:extraZoom,observed:extraRows.length,figures:figureRows.length,statuses:statusRows.length,failures}));assert.equal(extraRows.length,58,'supplemental states missing');assert.equal(figureRows.length,24,'selected schematic evidence missing');assert.equal(statusRows.length,2,'conflict explanation evidence missing');assert.equal(new Set(extraRows.map(r=>r.lang+'/'+r.id)).size,58,'duplicate supplemental state');}
assert.deepEqual(failures,[],'Actual application integration failures');
