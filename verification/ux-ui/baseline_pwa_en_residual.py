"""Actual application visual audit. No renderer substitutions. All measurements are diagnostic, not full usability acceptance."""
import argparse, hashlib, json, re, threading, traceback, time, statistics, io, math
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--old',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True);a=p.parse_args();root=a.old.resolve();newroot=a.candidate.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(root),**kw)
 def log_message(self,*args):pass
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
report={'theme_requested':a.theme,'app_sha':'8beb90148b2f9402aed555e8ea91f5d3d6dab136','engine':a.engine,'language':a.lang,'rows':[],'errors':[],'external':[],'failures':[],'notes':['Actual route rendering. CSS root font-size simulation is not native device text zoom.','GPS routes are ready/invalid or desktop fallback, not measured GPS.','Horizontal geometry scan excludes intentional horizontal scrolling ancestors and checks visible controls and text blocks. Inline links use individual line fragments; SVG candidates use actual hit shapes sampled at 1 CSS px; pseudo-element overflow without overflowing content is retained separately for human review.']}
measure=r'''()=>{const doc=document.documentElement,main=document.querySelector('main'),items=[];const sel='button,a[href],input:not([type=hidden]),select,textarea,summary,h1,h2,h3,p,label,[role=button],img';function collect(root){for(const e of root.querySelectorAll(sel))items.push(e);for(const e of root.querySelectorAll('*'))if(e.shadowRoot)collect(e.shadowRoot)}collect(document);const parent=e=>e.parentElement||e.getRootNode()?.host||null;function visible(e){const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility==='visible'&&s.display!=='none'&&!e.closest('[hidden],[aria-hidden=true]')}function scroller(e){for(let p=parent(e);p&&p!==doc;p=parent(p)){const s=getComputedStyle(p);if(/^(auto|scroll)$/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+2)return true;}return false}function id(e){return {tag:e.tagName,cls:typeof e.className==='string'?e.className:'',text:(e.innerText||e.getAttribute('aria-label')||e.getAttribute('alt')||'').trim().slice(0,100),data:[...e.attributes].filter(a=>a.name.startsWith('data-')).map(a=>[a.name,a.value]).slice(0,3)}}const all=items.filter(visible),leaks=[],clipped=[],collisions=[],decorationCandidates=[],geometryCandidates=[];for(const e of all){const b=e.getBoundingClientRect();if((b.left<-2||b.right>innerWidth+2)&&!scroller(e))leaks.push({...id(e),left:Math.round(b.left),right:Math.round(b.right),width:Math.round(b.width)});const s=getComputedStyle(e);if(/^(hidden|clip)$/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&e.matches('button,a,summary,h1,h2,h3,p,label')&&!scroller(e)){const boundary=e.getBoundingClientRect();const range=document.createRange();range.selectNodeContents(e);const rects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0);const real=rects.some(r=>r.left<boundary.left-3||r.right>boundary.right+3);if(real||!rects.length)clipped.push({...id(e),client:e.clientWidth,scroll:e.scrollWidth});else decorationCandidates.push({...id(e),client:e.clientWidth,scroll:e.scrollWidth})}}const controls=all.filter(e=>e.matches('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button]')&&!scroller(e));for(let i=0;i<controls.length;i++){const x=controls[i],b=x.getBoundingClientRect();for(let j=i+1;j<controls.length;j++){const y=controls[j];if(x.contains(y)||y.contains(x)||x.getRootNode()!==y.getRootNode()||x.parentElement!==y.parentElement)continue;const c=y.getBoundingClientRect();const w=Math.min(b.right,c.right)-Math.max(b.left,c.left),h=Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top);if(w>4&&h>4&&w*h>Math.min(b.width*b.height,c.width*c.height)*.15){const candidate={a:id(x),b:id(y),w:Math.round(w),h:Math.round(h)};const shape=(e,r)=>{if(!(e instanceof SVGGeometryElement))return true;const m=e.getScreenCTM();if(!m)return true;const p=new DOMPoint(r.x,r.y).matrixTransform(m.inverse());return e.isPointInFill(p)||e.isPointInStroke(p)};let overlap=false;for(const rx of x.getClientRects())for(const ry of y.getClientRects()){const l=Math.max(rx.left,ry.left),r=Math.min(rx.right,ry.right),t=Math.max(rx.top,ry.top),bt=Math.min(rx.bottom,ry.bottom);if(r-l<=4||bt-t<=4)continue;if(!(x instanceof SVGGeometryElement)&&!(y instanceof SVGGeometryElement)){overlap=true;continue}for(let py=t+.5;py<bt&&!overlap;py+=1)for(let px=l+.5;px<r;px+=1)if(shape(x,{x:px,y:py})&&shape(y,{x:px,y:py})){overlap=true;break}}if(overlap)collisions.push(candidate);else geometryCandidates.push(candidate)}}}const images=all.filter(e=>e.tagName==='IMG'&&e.complete&&e.naturalWidth===0).map(id);return {width:innerWidth,height:innerHeight,rootFont:getComputedStyle(doc).fontSize,documentWidth:doc.scrollWidth,mainWidth:main?.scrollWidth,heading:(main?.querySelector('h1,h2')?.innerText||'').slice(0,150),visibleElements:all.length,leaks,clipped,collisions,decorationCandidates,geometryCandidates,brokenImages:images,mainTextLength:(main?.innerText.length||0)+[...main?.querySelectorAll('*')||[]].reduce((n,e)=>n+(e.shadowRoot?.textContent?.length||0),0)}}'''
routes=['condition','home','practice','record','record-start','record-review','record-course','record-rof','record-more','record-compare','record-reflection','record-environment','result','dynamic-result','history','annotation','exploration-tree','learning','settings','measurement','gps-review','gps-rof','course','consultation','body-part-detail']
# Coverage across the specified eight widths, both nominal and narrow 200% conditions.
conditions=[(320,844,100),(320,844,200),(360,844,100),(375,844,100),(390,844,100),(414,896,100),(430,932,100),(768,1024,100),(844,390,100),(1024,768,100),(1440,900,100),(390,844,200),(430,932,200)]

report['notes'] += ['Residual-only recovery of run 47967162220: preserve its 333 rows per condition; reacquire only incomplete runfile, choice and confirmation captures and verify actual supplement return. No app source changes.','This is a baseline diagnostic, not an acceptance gate. Screenshots reflect real Chromium/WebKit rendering of the pinned app, not physical devices. Per-route timings include browser automation overhead; do not compare to native device measurements. Complex backgrounds and accessibility exceptions require separate human review.']
report['captures']=[];report['timings']=[];report['state_errors']=[];report['checks']=[]
def attempt(name, action):
 try: action()
 except Exception as e:
  report['state_errors'].append({'name':name,'error':str(e),'traceback':traceback.format_exc()})
  print('STATE_ERROR',name,str(e)[:300],flush=True)
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch(headless=True)
  report['browser_version']=browser.version
  ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,locale=a.lang,color_scheme=a.theme,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',service_workers='allow',accept_downloads=True)
  page=ctx.new_page();page.set_default_timeout(10000)
  page.on('pageerror',lambda e:report['errors'].append({'route':page.url,'error':str(e),'time':time.time()}))
  ctx.on('request',lambda r:report['external'].append(r.url) if r.url.startswith(('https://','http://')) and not r.url.startswith(base) else None)
  report['sw_network']=[];ctx.on('response',lambda r:report['sw_network'].append({'url':r.url,'status':r.status,'time':time.time()}) if '/sw.js' in r.url else None)
  report['requestfailed']=[];ctx.on('requestfailed',lambda r:report['requestfailed'].append({'url':r.url,'failure':r.failure,'time':time.time()}))
  def go(route):
   target=base+'#/'+route;old=page.url
   if old!=target:page.evaluate('window.__visualOldMain=document.querySelector("main")') if old.startswith(base) else None
   page.goto(target,wait_until='load',timeout=30000)
   if old.startswith(base) and old!=target:page.wait_for_function('!window.__visualOldMain || !window.__visualOldMain.isConnected',timeout=10000)
   expect(page.locator('main.main-content')).to_be_visible();page.wait_for_function('''()=>{const m=document.querySelector('main.main-content');if(!m)return false;const read=r=>Boolean((r.innerText||r.textContent||'').trim())||[...r.querySelectorAll('*')].some(e=>e.shadowRoot&&read(e.shadowRoot));return read(m)}''');page.wait_for_timeout(70);assert page.url==target,(page.url,target)
  page.goto(base+'#/home',wait_until='load');expect(page.locator('.onboard-dialog')).to_be_visible();page.locator('[data-onboard-language="'+a.lang+'"]').click();page.screenshot(path=str(out/'onboard-0.png'));page.locator('[data-onboard-next]').click();page.screenshot(path=str(out/'onboard-1.png'));page.locator('[data-onboard-terms]').check();page.locator('[data-onboard-privacy]').check();page.locator('[data-onboard-next]').click();page.screenshot(path=str(out/'onboard-2.png'));page.locator('[data-onboard-next]').click();page.screenshot(path=str(out/'onboard-6.png'));page.locator('[data-onboard-next]').click();page.screenshot(path=str(out/'onboard-7.png'));page.locator('[data-onboard-skip-profile]').click();expect(page.locator('.onboard-dialog')).to_have_count(0);page.wait_for_function('document.documentElement.lang === '+json.dumps(a.lang));page.wait_for_function('navigator.serviceWorker.controller?.state === "activated"',timeout=60000)

  go('settings')
  theme_button=page.locator('[data-settings-theme="'+a.theme+'"]')
  if not theme_button.is_visible():
   page.locator('details.s2-item').filter(has=theme_button).locator(':scope > summary').click()
  expect(theme_button).to_be_visible()
  theme_button.click()
  page.wait_for_function("(t)=>document.documentElement.dataset.appTheme===t",arg=a.theme)
  report['actual_theme']=page.evaluate('document.documentElement.dataset.appTheme')
  report['actual_language']=page.evaluate('document.documentElement.lang')
  page.emulate_media(reduced_motion='reduce')
  report['notes']=['Residual English/light WebKit only: prior 47981190975 had old release retained after update request. Original six assertions retained, first attempt and bounded update retries explicitly logged. No unregister, cache clearing or artificial worker activation. Old nav15 requires explicit free-mode button before textarea; corrected fixture only. Actual prior published main nav15 -> current exact main Q25 transition at one isolated local origin. No routing interception; no production files changed. This tests historical transition only, not future candidate upgrade.']
  old_release='20261207.nav15';new_release='20261208.nav15explore13svgq24'
  js_release="""async()=>await new Promise(resolve=>{const worker=navigator.serviceWorker.controller;if(!worker)return resolve(null);const ch=new MessageChannel();const timer=setTimeout(()=>resolve(null),2500);ch.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data?.release||null);ch.port1.close()};worker.postMessage({type:'RUNNING_APP_GET_RELEASE'},[ch.port2])})"""
  def wait_release(release):
   for i in range(60):
    if page.evaluate(js_release)==release:return
    page.wait_for_timeout(300)
   raise AssertionError('worker release not confirmed: '+release)
  def script_release():return page.evaluate("""()=>new URL(document.querySelector('script[src*="pwa.js?v="]').src).searchParams.get('v')""")
  def snap(name):page.screenshot(path=str(out/(name+'.png')),animations='disabled',full_page=False)
  def check(test_id,**details):report['checks'].append({'test_id':test_id,**details})
  wait_release(old_release);assert script_release()==old_release
  old_keys=page.evaluate("()=>caches.keys()");assert any(k.endswith(old_release) for k in old_keys)
  go('record');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill('30');page.locator('[data-manual-gait="RUNNING"]').click()
  page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));expect(page.locator('.rv4-distance strong')).to_be_visible();rid=page.url.split('record=')[1]
  note='Synthetic note preserved through worker upgrade'
  go('exploration-tree?source=manual&record='+rid+'&article=running-effort');page.locator('[data-v2-open-runfile]').click();expect(page.locator('[data-rfv2-mode="free"]')).to_be_visible();page.locator('[data-rfv2-mode="free"]').click();expect(page.locator('[data-rfv2-text]')).to_be_visible();page.locator('[data-rfv2-text]').fill(note);page.locator('[data-rfv2-review]').click();page.locator('[data-rfv2-save]').click();expect(page.locator('[data-xv2-saved]')).to_contain_text(note)
  go('result?record='+rid+'&report=1');expect(page.locator('[data-run-file-memos]')).to_contain_text(note)
  snap('old-runfile')
  async_idb=r"""async arg=>await new Promise((resolve,reject)=>{const req=indexedDB.open('running-app-v2-manual-authoritative-v1',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('envelopes',arg.write?'readwrite':'readonly');const s=tx.objectStore('envelopes');let value;const r=arg.write?s.put(arg.value,'current'):s.get('current');r.onsuccess=()=>{value=r.result};tx.oncomplete=()=>{db.close();resolve(value??null)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)}}})"""
  original=page.evaluate(async_idb,{'write':False});assert rid in original
  check('OLD-WORKER-SAVED',worker=old_release,old_cache=old_keys,record_id=rid)
  go('record');page.locator('[data-draft="distance"]').fill('7.25');page.locator('[data-draft="minutes"]').fill('42')
  # Switch the actual static server root at the same origin; no mutation of either tree.
  root=newroot
  report['update_attempts']=[]
  # Use the ordinary registration.update() API; capture the current/active/installing
  # state and release handshake. Retain the first attempt even if recovery works.
  for attempt_index in range(3):
   update=page.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration('./');const pack=w=>w?{state:w.state,scriptURL:w.scriptURL}:null;const before={controller:pack(navigator.serviceWorker.controller),active:pack(r?.active),waiting:pack(r?.waiting),installing:pack(r?.installing)};let error=null;try{await r.update()}catch(e){error=String(e)}return {before,error,after:{controller:pack(navigator.serviceWorker.controller),active:pack(r?.active),waiting:pack(r?.waiting),installing:pack(r?.installing)}}}""")
   readings=[]
   for _ in range(60):
    observed=page.evaluate(js_release);readings.append(observed)
    if observed==new_release:break
    page.wait_for_timeout(300)
   report['update_attempts'].append({'attempt':attempt_index+1,'registration':update,'observed_releases':readings,'success':readings[-1]==new_release})
   if readings[-1]==new_release:break
  assert report['update_attempts'][-1]['success'],report['update_attempts']
  wait_release(new_release)
  expect(page.locator('#app-update-notice')).to_be_visible(timeout=15000)
  assert script_release()==old_release and page.locator('[data-draft="distance"]').input_value()=='7.25'
  assert page.evaluate(async_idb,{'write':False})==original
  snap('update-notice-before-reload');check('UPDATE-NO-AUTO-RELOAD',old_page=old_release,active_worker=new_release,draft_retained=True,original_unchanged=True)
  # Only after explicit user action is the old document reloaded.
  with page.expect_navigation(wait_until='load',timeout=30000):
   page.locator('#app-update-notice button').first.click()
  expect(page.locator('main.main-content')).to_be_visible()
  wait_release(new_release);assert script_release()==new_release
  page.wait_for_function("(old)=>caches.keys().then(ks=>!ks.some(k=>k.endsWith(old)))",arg=old_release,timeout=30000)
  keys=page.evaluate("()=>caches.keys()");assert any(k.endswith(new_release) for k in keys)
  assert page.evaluate(async_idb,{'write':False})==original
  assert page.evaluate('document.documentElement.dataset.appTheme')==a.theme
  assert page.evaluate('document.documentElement.lang')==a.lang
  go('result?record='+rid+'&report=1');expect(page.locator('[data-run-file-memos]')).to_contain_text(note);snap('new-runfile')
  check('NEW-WORKER-RECORD-PRESERVED',worker=new_release,old_cache_gone=True,keys=keys,record_id=rid,theme=a.theme,lang=a.lang,note=True)
  entries=page.evaluate("""async release=>{const k=(await caches.keys()).find(x=>x.endsWith(release));const c=await caches.open(k);const out=[];for(const req of await c.keys()){const r=await c.match(req);const b=await r.arrayBuffer();const dig=await crypto.subtle.digest('SHA-256',b);out.push({url:req.url,sha256:Array.from(new Uint8Array(dig)).map(x=>x.toString(16).padStart(2,'0')).join(''),bytes:b.byteLength})}return out}""",new_release)
  assert len(entries)>250
  for row in entries:
   rel=urlsplit(row['url']).path.lstrip('/') or 'index.html';path=newroot/rel
   assert path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest()==row['sha256'],row
  (out/'cache-hashes.json').write_text(json.dumps(entries,indent=2));check('NEW-CACHE-EXACT',entries=len(entries),all_bytes_match=True)
  # Exercise reload and a corrupt synthetic envelope, now without interception.
  for i in range(3):
   page.reload(wait_until='load');expect(page.locator('[data-run-file-memos]')).to_contain_text(note);wait_release(new_release)
  go('home');bad='synthetic-invalid-envelope';page.evaluate(async_idb,{'write':True,'value':bad})
  try:
   page.reload(wait_until='load');expect(page.locator('main.main-content')).to_be_visible()
   go('history');expect(page.locator('[data-history-unconnected="true"]')).to_be_visible();assert page.evaluate(async_idb,{'write':False})==bad;snap('history-error')
  finally:
   page.evaluate(async_idb,{'write':True,'value':original});page.reload(wait_until='load');expect(page.locator('main.main-content')).to_be_visible()
  go('result?record='+rid+'&report=1');expect(page.locator('[data-run-file-memos]')).to_contain_text(note);wait_release(new_release)
  check('RELOAD-AND-READ-FAULT',original_unchanged=True,notes_retained=True)
  # Shut down the HTTP origin for genuine cached reload/revisit.
  ctx.set_offline(True)
  server.shutdown();server.server_close()
  page.reload(wait_until='load');expect(page.locator('[data-run-file-memos]')).to_contain_text(note)
  assert script_release()==new_release and page.evaluate(async_idb,{'write':False})==original
  go('history');page.locator('.hx-scope [data-history-scope="all"]').click();expect(page.locator('[data-select-id="'+rid+'"]')).to_have_count(1)
  go('result?record='+rid+'&report=1');expect(page.locator('[data-run-file-memos]')).to_contain_text(note);snap('offline-new-runfile')
  check('OFFLINE-UPDATED-WORKER',record=True,note=True,release=new_release)
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown();server.server_close()
 report['summary']={'checks':len(report['checks']),'page_errors':len(report['errors']),'external_attempts':len(report['external'])}
 (out/'pwa-transition.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('PWA_TRANSITION_SUMMARY',json.dumps(report['summary']),flush=True)
assert 'fatal' not in report and not report['errors'] and not report['external'],report.get('fatal',report['errors'])
assert len(report['checks'])==6,report['checks']
