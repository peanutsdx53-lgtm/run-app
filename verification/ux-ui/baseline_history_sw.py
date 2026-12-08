"""Actual application visual audit. No renderer substitutions. All measurements are diagnostic, not full usability acceptance."""
import argparse, hashlib, json, re, threading, traceback, time, statistics, io, math
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True);p.add_argument('--interception',choices=['on','off'],required=True);a=p.parse_args();root=a.candidate.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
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
  if a.interception=='on':ctx.route(re.compile(r'^https?://(?!'+re.escape(urlsplit(base).netloc)+r'(?:/|$))'),lambda r:(report['external'].append(r.request.url),r.abort()))
  report['console']=[];report['requestfailed']=[];report['worker_responses']=[];report['interception']=a.interception
  page.on('pageerror',lambda e:report['errors'].append({'route':page.url,'error':str(e),'time':time.time()}))
  page.on('console',lambda msg:report['console'].append({'route':page.url,'type':msg.type,'text':msg.text,'time':time.time()}) if msg.type in ('error','warning') else None)
  ctx.on('requestfailed',lambda r:report['requestfailed'].append({'url':r.url,'failure':r.failure,'time':time.time()}))
  ctx.on('response',lambda r:report['worker_responses'].append({'url':r.url,'status':r.status,'time':time.time()}) if '/sw.js' in r.url else None)
  ctx.on('request',lambda r:report['external'].append(r.url) if r.url.startswith(('https://','http://')) and not r.url.startswith(base) else None)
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
  report['notes']=['Residual 15-state baseline on exact published application. Synthetic records are created using UI. Boundary fault injection is only in an isolated origin with synthetic data; no production data. Distinguish real UI operation, simulated storage failure, and browser emulation.']
  def cap(name,full=True):
   page.wait_for_timeout(80)
   filename=name+'.png'
   page.screenshot(path=str(out/filename),full_page=full,animations='disabled')
   row={'state':name,'image':filename,'url':page.url,'theme':page.evaluate('document.documentElement.dataset.appTheme'),'lang':page.evaluate('document.documentElement.lang'),'geometry':page.evaluate(measure)}
   assert row['theme']==a.theme and row['lang']==a.lang
   report['rows'].append(row)
   print('CAPTURE',name,flush=True)
  def check(name,**details):report['checks'].append({'id':name,**details})
  async_idb=r"""async arg=>await new Promise((resolve,reject)=>{const req=indexedDB.open('running-app-v2-manual-authoritative-v1',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('envelopes',arg.write?'readwrite':'readonly');const s=tx.objectStore('envelopes');let value;const r=arg.write?s.put(arg.value,'current'):s.get('current');r.onsuccess=()=>{value=r.result};tx.oncomplete=()=>{db.close();resolve(value??null)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)}}})"""
  def getraw():return page.evaluate(async_idb,{'write':False})
  def putraw(raw):return page.evaluate(async_idb,{'write':True,'value':raw})
  def fill_record(date,distance,hours,minutes):
   go('record')
   for k,v in [('date',date),('distance',distance),('minutes',str(int(hours)*60+float(minutes)))]:
    page.locator('[data-draft="'+k+'"]').fill(v)
   page.locator('[data-manual-gait="RUNNING"]').click()
  today=page.evaluate("""()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}""")
  def review():
   page.locator('[data-open-record-review]').click()
   page.wait_for_url(re.compile(r'#/record-review$'))
   expect(page.locator('[data-manual-run-save]')).to_be_enabled()
  def save():
   page.locator('[data-manual-run-save]').click()
   page.wait_for_url(re.compile(r'#/result\?record=run-v1-'))
   expect(page.locator('.rv4-distance strong')).to_be_visible()
   return page.url.split('record=')[1]
  fill_record(today,'5','0','30');review();id1=save()
  ids=[id1]
  report['notes']=['Targeted diagnostic, same published 316-file app. Prior residual15 run produced two WebKit pageerrors at /history. Use only the affected language/theme pairs. Compare identical history fault/reload/recovery cycles with original route interception and without interception, five repeats per condition. No app code change. Absence of the error in this diagnostic does not establish its root cause.']
  original=getraw();assert id1 in original
  for i in range(5):
   go('home');bad='synthetic-invalid-envelope'
   before_errors=len(report['errors']);before_fail=len(report['requestfailed'])
   putraw(bad)
   try:
    page.reload(wait_until='load');expect(page.locator('main.main-content')).to_be_visible()
    go('history');expect(page.locator('[data-history-unconnected="true"]')).to_be_visible();assert getraw()==bad
    cap('history-fault-'+str(i))
   finally:
    putraw(original);page.reload(wait_until='load');expect(page.locator('main.main-content')).to_be_visible()
   go('history');page.locator('.hx-scope [data-history-scope="all"]').click();expect(page.locator('[data-select-id="'+id1+'"]')).to_have_count(1)
   assert getraw()==original
   page.wait_for_timeout(1000)
   sw=page.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration('./');return {controlled:!!navigator.serviceWorker.controller,active:r?.active?.state||null,installing:r?.installing?.state||null,waiting:r?.waiting?.state||null}}""")
   assert sw['controlled'] and sw['active']=='activated'
   check('HISTORY-FAULT-CYCLE-'+str(i),original_unchanged=True,history_visible=True,worker=sw,page_errors=report['errors'][before_errors:],request_failures=report['requestfailed'][before_fail:])
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 report['summary']={'cycles':len(report['checks']),'page_errors':len(report['errors']),'request_failed':len(report.get('requestfailed',[])),'external_attempts':len(report['external'])}
 (out/'history-sw-diagnostic.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('HISTORY_SW_SUMMARY',json.dumps(report['summary']),flush=True)
assert 'fatal' not in report and len(report['checks'])==5 and not report['external'],report.get('fatal',report['summary'])
# A collected error remains a failed diagnostic condition, not a successful quality check.
assert not report['errors'],report['errors']
