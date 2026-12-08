"""Actual application visual audit. No renderer substitutions. All measurements are diagnostic, not full usability acceptance."""
import argparse, hashlib, json, re, threading, traceback, time, statistics, io, math
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True);a=p.parse_args();root=a.candidate.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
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
  # Synthetic geolocation provider only: deterministic non-user coordinates, real app start/pause/save.
  ctx.add_init_script("""(()=>{let serial=0;const timers=new Map();Object.defineProperty(navigator.geolocation,'watchPosition',{configurable:true,value:(ok,err)=>{const id=++serial;let n=0;const tick=()=>{ok({timestamp:Date.now(),coords:{latitude:0.01+n++*0.00005,longitude:0.02,accuracy:5,altitude:null,altitudeAccuracy:null}})};const timer=setInterval(tick,1100);timers.set(id,timer);return id}});Object.defineProperty(navigator.geolocation,'clearWatch',{configurable:true,value:id=>{clearInterval(timers.get(id));timers.delete(id)}})})()""")
  page=ctx.new_page();page.set_default_timeout(10000)
  ctx.route(re.compile(r'^https?://(?!'+re.escape(urlsplit(base).netloc)+r'(?:/|$))'),lambda r:(report['external'].append(r.request.url),r.abort()))
  page.on('pageerror',lambda e:report['errors'].append({'route':page.url,'error':str(e)}))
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
  # Actual saved records via UI, never inject a fake stored object.
  ids=[]
  for mins in ['32.5','30']:
   go('record');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill(mins);page.locator('[data-manual-gait="RUNNING"]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));expect(page.locator('.rv4-distance strong')).to_be_visible();ids.append(page.url.split('record=')[1])
  go('result?record='+ids[-1]);annotation=page.locator('a[href^="#/annotation?"]').first.get_attribute('href');report['fixture']={'records':len(ids),'annotation':bool(annotation)}
  go('exploration-tree');topics=page.locator('[data-xv2-list] [data-xv2-topic]').evaluate_all('es=>[...new Set(es.map(e=>e.dataset.xv2Topic))]');assert len(topics)==22,topics
  go('learning');lessons=page.evaluate("async()=>[...(await import('./ui/learningContentView.js')).CONTEXT_LESSON_IDS]");assert len(lessons)==len(set(lessons))==21,lessons
  report['topics']=topics;report['lessons']=lessons
  report['notes']=['Residual states only on the exact published application. Fixture records are synthetic and created through the UI. GPS coordinates are injected solely at the sensor boundary; no real route or physical accuracy claim. Export/restore is local synthetic data, not shared externally. Captures are baseline evidence, not 60-item acceptance.']
  def cap(name,full=True):
   page.wait_for_timeout(80)
   image=name+'.png'
   page.screenshot(path=str(out/image),full_page=full,animations='disabled')
   row={'state':name,'image':image,'route':page.url,'theme':page.evaluate('document.documentElement.dataset.appTheme'),'lang':page.evaluate('document.documentElement.lang'),'geometry':page.evaluate(measure)}
   assert row['theme']==a.theme and row['lang']==a.lang
   report['rows'].append(row)
   print('CAPTURE',name,flush=True)
  def check(name,**details):report['checks'].append({'id':name,**details})
  def disclose(selector):
   item=page.locator(selector)
   if not item.is_visible():
    page.locator('details.s2-item').filter(has=item).locator(':scope > summary').click()
   expect(item).to_be_visible()
   return item
  def home_layout():
   go('home')
   expect(page.locator('[data-home-edit]')).to_be_enabled()
   normal=page.locator('[data-home-dashboard-id]').evaluate_all("es=>es.map(e=>e.dataset.homeDashboardId)")
   page.locator('[data-home-edit]').click();expect(page.locator('.dashboard-edit-toolbar')).to_be_visible()
   assert page.locator('[data-home-dashboard-id]').count()==8
   cap('home-edit')
   for widget in ('trend','discovery'):
    item=page.locator('[data-home-dashboard-id="'+widget+'"]')
    if 'dashboard-widget--hidden' in (item.get_attribute('class') or ''):
     page.locator('[data-widget-action="toggle"][data-widget-id="'+widget+'"]').click()
    expect(item).not_to_have_class(re.compile('dashboard-widget--hidden'))
    item.screenshot(path=str(out/('home-widget-'+widget+'.png')),animations='disabled')
   for widget in ('condition','topics'):
    item=page.locator('[data-home-dashboard-id="'+widget+'"]')
    expect(item).to_have_class(re.compile('dashboard-widget--half'))
    item.screenshot(path=str(out/('home-widget-'+widget+'-half.png')),animations='disabled')
    page.locator('[data-widget-action="size"][data-widget-id="'+widget+'"]').click()
    expect(item).to_have_class(re.compile('dashboard-widget--wide'))
    item.screenshot(path=str(out/('home-widget-'+widget+'-full.png')),animations='disabled')
   page.locator('[data-widget-action="up"][data-widget-id="latest"]').click()
   page.locator('[data-home-edit]').click()
   before=page.locator('[data-home-dashboard-id]').evaluate_all("es=>es.map(e=>[e.dataset.homeDashboardId,e.classList.contains('dashboard-widget--wide')])")
   go('settings');go('home')
   after=page.locator('[data-home-dashboard-id]').evaluate_all("es=>es.map(e=>[e.dataset.homeDashboardId,e.classList.contains('dashboard-widget--wide')])")
   assert before==after and len(after)==8
   cap('home-all-widgets')
   for widget,_ in after:
    page.locator('[data-home-dashboard-id="'+widget+'"]').screenshot(path=str(out/('home-widget-'+widget+'.png')),animations='disabled')
   page.locator('[data-home-edit]').click();page.locator('[data-home-reset]').click();page.locator('[data-home-edit]').click()
   assert page.locator('[data-home-dashboard-id]').evaluate_all("es=>es.map(e=>e.dataset.homeDashboardId)")==normal
   cap('home-reset')
   page.locator('.hc-day').first.click();expect(page.locator('[data-home-cal-dialog]')).to_be_visible();cap('home-day-dialog',False)
   page.locator('[data-home-cal-close]').click()
   check('HOME-LAYOUT',normal=normal,all_widgets=after,restore=True,reopen=True)
  attempt('home-layout',home_layout)
  def guide_legal():
   go('settings')
   disclose('[data-onboard-open]').click()
   expect(page.locator('.onboard-dialog')).to_be_visible()
   for step in (2,3,4,5,6):
    expect(page.locator('.fu-step-count')).to_have_text(str(step-1)+' / 5')
    cap('guide-'+str(step),False)
    page.locator('[data-onboard-next]').click()
   expect(page.locator('.onboard-dialog')).to_have_count(0)
   for kind in ('terms','privacy'):
    disclose('[data-legal-open="'+kind+'"]').click()
    expect(page.locator('.fu-doc-dialog')).to_be_visible();cap('legal-'+kind,False)
    page.locator('.fu-doc-close').click()
    expect(page.locator('.fu-doc-dialog')).to_have_count(0)
   check('GUIDE-LEGAL',steps=[2,3,4,5,6],documents=['terms','privacy'],dismissed=True)
  attempt('guide-legal',guide_legal)
  def history_and_result():
   go('history')
   page.locator('[data-history-scope="all"]').click()
   page.locator('[data-history-advanced]').click()
   expect(page.locator('[data-record-source="MANUAL"]')).to_be_visible()
   page.locator('[data-record-source="MANUAL"]').click();cap('history-manual-filter')
   page.locator('[data-select-id="'+ids[-1]+'"]').click();cap('history-selected-filter')
   expect(page.locator('[data-history-selected="true"]')).to_be_visible()
   go('result?record='+ids[-1])
   page.locator('[data-tab="body"]').click()
   for view in ('front','back','sole'):
    page.locator('[data-view="'+view+'"]').click();expect(page.locator('[data-view="'+view+'"]')).to_have_attribute('aria-pressed','true')
    cap('anatomy-'+view)
   page.locator('[data-tab="radar"]').click();expect(page.locator('[data-tab="radar"]')).to_have_attribute('aria-pressed','true');cap('result-comparison')
   check('HISTORY-ANATOMY',selected_id=ids[-1],views=['front','back','sole'])
  attempt('history-result',history_and_result)
  def share_preview():
   go('consultation')
   page.locator('[data-mode-button="single"]').click()
   expect(page.locator('#cp-target')).to_be_visible()
   values=page.locator('#cp-target option').evaluate_all('es=>es.map(e=>({value:e.value,text:e.textContent}))')
   assert len(values)>=2,values
   page.locator('#cp-target').select_option(index=1)
   share_defaults=page.locator('[data-share]').evaluate_all("es=>Object.fromEntries(es.map(e=>[e.dataset.share,e.checked]))")
   assert not share_defaults.get('rof',True)
   cap('share-edit')
   page.locator('[data-switch="preview"]').click();expect(page.locator('[data-switch="preview"]')).to_have_attribute('aria-pressed','true')
   cap('share-preview')
   page.locator('[data-switch="edit"]').click();expect(page.locator('[data-switch="edit"]')).to_have_attribute('aria-pressed','true')
   page.locator('[data-mode-button="period"]').click();cap('share-period')
   check('SHARE-PREVIEW',defaults=share_defaults,record_choices=len(values),returned_to_edit=True,external_delivery=False)
  attempt('share-preview',share_preview)
  def backup_restore():
   go('settings')
   disclose('[data-dm-export]')
   gps=page.locator('[data-dm-include-gps]')
   if gps.is_checked():gps.uncheck()
   expect(page.locator('[data-dm-include-private]')).to_be_disabled()
   cap('backup-options')
   with page.expect_download(timeout=30000) as dl:
    page.locator('[data-dm-export]').click()
   path=out/'synthetic-export.json';dl.value.save_as(str(path));raw=path.read_bytes();obj=json.loads(raw)
   assert obj['format']=='running-data-portable-backup'
   page.locator('[data-dm-file]').set_input_files(str(path))
   expect(page.locator('.dm-preview')).to_be_visible()
   expect(page.locator('[data-dm-restore]')).to_be_disabled();cap('restore-confirmation')
   page.locator('[data-dm-safety]').check();expect(page.locator('[data-dm-restore]')).to_be_enabled()
   cap('restore-enabled')
   with page.expect_navigation(wait_until='load',timeout=30000):
    page.locator('[data-dm-restore]').click()
   expect(page.locator('main.main-content')).to_be_visible()
   go('history');page.locator('[data-history-scope="all"]').click()
   for rid in ids:expect(page.locator('[data-select-id="'+rid+'"]')).to_have_count(1)
   check('BACKUP-RESTORE',sha256=hashlib.sha256(raw).hexdigest(),bytes=len(raw),manual_ids=ids,unique=True)
   go('settings');disclose('[data-dm-delete-confirm]');expect(page.locator('[data-dm-delete-confirm]')).to_be_disabled()
   page.locator('[data-dm-delete-agree]').check();expect(page.locator('[data-dm-delete-confirm]')).to_be_disabled()
   page.locator('[data-dm-delete-word]').fill('DELETE' if a.lang=='en' else '削除')
   expect(page.locator('[data-dm-delete-confirm]')).to_be_enabled();cap('delete-confirmation')
   # Never activate delete. Confirm cancellation by leaving and checking records.
   go('history');page.locator('[data-history-scope="all"]').click()
   for rid in ids:expect(page.locator('[data-select-id="'+rid+'"]')).to_have_count(1)
   check('DELETE-CANCEL',manual_ids=ids,not_executed=True)
  attempt('backup-restore',backup_restore)
  def gps_normal():
   go('measurement');expect(page.locator('[data-gps-live-page]')).to_have_attribute('data-phase','ready')
   cap('gps-ready')
   page.locator('[data-gps-action="start"]').click();page.locator('[data-gps-consent-confirm]').click()
   expect(page.locator('[data-gps-live-page]')).to_have_attribute('data-phase','running')
   page.wait_for_function("""()=>Number(document.querySelector('[data-gps-distance]')?.textContent)>=0.02""",timeout=20000)
   cap('gps-running')
   page.locator('[data-gps-action="pause"]').click();expect(page.locator('[data-gps-live-page]')).to_have_attribute('data-phase','paused');cap('gps-normal-paused')
   page.locator('[data-gps-action="resume"]').click();page.locator('[data-gps-consent-confirm]').click();expect(page.locator('[data-gps-live-page]')).to_have_attribute('data-phase','running')
   page.locator('[data-gps-action="finish"]').click();page.locator('[data-gps-action="finish-confirm"]').click()
   page.wait_for_url(re.compile(r'#/gps-review$'))
   expect(page.locator('[data-gps-save-route]')).not_to_be_checked()
   page.locator('[data-gps-note]').fill('Synthetic GPS audit note')
   expect(page.locator('[data-gps-action="save"]')).to_be_enabled();cap('gps-review-valid')
   page.locator('[data-gps-action="save"]').click();page.wait_for_url(re.compile(r'#/result\?gps='),timeout=30000)
   gpsid=page.url.split('gps=')[1];cap('gps-result-saved')
   go('history');page.locator('[data-history-scope="all"]').click()
   expect(page.locator('[data-select-id="'+gpsid+'"]')).to_have_count(1)
   page.reload();expect(page.locator('main.main-content')).to_be_visible()
   page.locator('[data-history-scope="all"]').click();expect(page.locator('[data-select-id="'+gpsid+'"]')).to_have_count(1)
   check('GPS-NORMAL-SAVE',id=gpsid,reload=True,route_opt_in=False,synthetic_sensor=True)
  attempt('gps-normal',gps_normal)
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 report['summary']={'rows':len(report['rows']),'checks':len(report['checks']),'state_errors':len(report['state_errors']),'page_errors':len(report['errors'])}
 (out/'extended-states.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('EXTENDED_SUMMARY',json.dumps(report['summary']),flush=True)
assert 'fatal' not in report and not report['state_errors'] and not report['errors'],report.get('fatal',report['state_errors'])
assert len(report['checks'])==7,report['checks']
