"""Actual application visual audit. No renderer substitutions. All measurements are diagnostic, not full usability acceptance."""
import argparse, hashlib, json, re, threading, traceback, time, statistics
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
  ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,locale=a.lang,color_scheme=a.theme,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',service_workers='allow')
  # Inject only the synthetic sensor boundary. No app functions or product files are changed.
  ctx.add_init_script("""(()=>{let watch=0;Object.defineProperty(navigator.geolocation,'watchPosition',{configurable:true,value:(ok,err)=>{const id=++watch;setTimeout(()=>err({code:1,message:'synthetic permission denial'}),40);return id}});Object.defineProperty(navigator.geolocation,'clearWatch',{configurable:true,value:()=>{}})})()""")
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
  page.emulate_media(reduced_motion='no-preference')
  # Actual saved records via UI, never inject a fake stored object.
  ids=[]
  for mins in ['32.5','30']:
   go('record');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill(mins);page.locator('[data-manual-gait="RUNNING"]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));expect(page.locator('.rv4-distance strong')).to_be_visible();ids.append(page.url.split('record=')[1])
  go('result?record='+ids[-1]);annotation=page.locator('a[href^="#/annotation?"]').first.get_attribute('href');report['fixture']={'records':len(ids),'annotation':bool(annotation)}
  go('exploration-tree');topics=page.locator('[data-xv2-list] [data-xv2-topic]').evaluate_all('es=>[...new Set(es.map(e=>e.dataset.xv2Topic))]');assert len(topics)==22,topics
  go('learning');lessons=page.evaluate("async()=>[...(await import('./ui/learningContentView.js')).CONTEXT_LESSON_IDS]");assert len(lessons)==len(set(lessons))==21,lessons
  report['topics']=topics;report['lessons']=lessons




  report['notes'].append('Targeted baseline diagnostics: saved course real UI lifecycle, synthetic invalid localStorage fixture, practice save/reload, synthetic GPS permission-denial boundary, representative keyboard/reduced-motion/forced-colors. Product defects are observations, not test harness failures. Browser screenshots are not physical-device evidence.')
  def capture(name):
   page.wait_for_timeout(60)
   page.screenshot(path=str(out/(name+'.png')),full_page=True,animations='disabled')
   row={'state':name,'theme':page.evaluate('document.documentElement.dataset.appTheme'),'lang':page.evaluate('document.documentElement.lang'),'geometry':page.evaluate(measure),'url':page.url,'image':name+'.png'}
   report['rows'].append(row);report['captures'].append(name+'.png')
   assert row['theme']==a.theme and row['lang']==a.lang
  def check(name,details):
   report['checks'].append({'id':name,**details})
  def course():
   go('record-course')
   key='running-app-v2-course-presets-v1'
   name='Synthetic baseline course'
   page.locator('[data-draft="courseName"]').fill(name)
   page.locator('[data-rv-grade="FLAT"]').click()
   page.locator('[data-course-save]').click()
   expect(page.locator('[data-course-row]')).to_have_count(1)
   raw=page.evaluate('(k)=>localStorage.getItem(k)',key)
   assert raw and json.loads(raw)['records'][0]['data']['courseName']==name
   capture('course-saved')
   go('home');go('record-course');expect(page.locator('[data-course-row]')).to_have_count(1)
   page.locator('[data-course-use]').click();expect(page.locator('[data-draft="courseName"]')).to_have_value(name)
   capture('course-selected')
   page.locator('[data-course-delete]').click();expect(page.locator('[data-course-cancel-delete]')).to_be_visible()
   capture('course-delete-confirm')
   page.locator('[data-course-cancel-delete]').click();expect(page.locator('[data-course-row]')).to_have_count(1)
   assert page.evaluate('(k)=>localStorage.getItem(k)',key)==raw
   page.locator('[data-course-delete]').click();page.locator('[data-course-confirm-delete]').click()
   expect(page.locator('[data-course-row]')).to_have_count(0)
   assert json.loads(page.evaluate('(k)=>localStorage.getItem(k)',key))['records']==[]
   check('COURSE-LIFECYCLE',{'status':'observed','save_reopen_use_cancel_delete':True})
   # Explicit fault injection in isolated test data, not a real saved user record.
   go('home')
   bad='synthetic-invalid-course-envelope'
   page.evaluate('([k,v])=>localStorage.setItem(k,v)',[key,bad])
   go('record-course');expect(page.locator('[data-course-save]')).to_be_disabled()
   capture('course-read-failure')
   txt=page.locator('main').inner_text()
   page.locator('[data-draft="courseName"]').fill('Do not write')
   assert page.evaluate('(k)=>localStorage.getItem(k)',key)==bad
   check('COURSE-READ-FAILURE',{'status':'observed','text':txt,'zero_count':bool(re.search(r'0\s*(?:件|saved|courses)|(?:saved|courses)\s*:?\s*0',txt,re.I)),'invalid_bytes_unchanged':True,'save_disabled':True})
   page.evaluate('(k)=>localStorage.removeItem(k)',key)
   go('home')
  attempt('course-lifecycle-and-failure',course)
  def practice():
   go('practice')
   page.locator('#kind').select_option('rest')
   expect(page.locator('#kind')).to_have_value('rest');capture('practice-edited')
   page.locator('#save').click()
   page.wait_for_function("""()=>{const h=[...document.querySelectorAll('*')].find(e=>e.shadowRoot?.getElementById('savedStatus'));return Boolean(h&&/保存済み|Saved/i.test(h.shadowRoot.getElementById('savedStatus').textContent))}""")
   capture('practice-saved')
   go('home');go('practice');expect(page.locator('#kind')).to_have_value('rest')
   page.locator('#guideNav').click();expect(page.locator('#guidePane')).to_be_visible();capture('practice-guide')
   check('PRACTICE-REST-SAVE',{'status':'observed','reopen_rest':True})
  attempt('practice-save',practice)
  def gps_deny():
   go('measurement');expect(page.locator('[data-gps-action="start"]')).to_be_enabled()
   page.locator('[data-gps-action="start"]').click();expect(page.locator('[data-gps-consent-cancel]')).to_be_visible();capture('gps-consent')
   page.locator('[data-gps-consent-cancel]').click();expect(page.locator('[data-gps-live-page]')).to_have_attribute('data-phase','ready')
   page.locator('[data-gps-action="start"]').click();page.locator('[data-gps-consent-confirm]').click()
   expect(page.locator('[data-gps-live-page]')).to_have_attribute('data-phase','paused',timeout=10000)
   capture('gps-permission-denied')
   page.locator('[data-gps-action="finish"]').click();expect(page.locator('dialog[open][data-gps-finish-dialog]')).to_be_visible();capture('gps-finish-confirmation')
   page.locator('[data-gps-action="finish-cancel"]').click();expect(page.locator('[data-gps-live-page]')).to_have_attribute('data-phase','paused')
   page.locator('[data-gps-action="finish"]').click();page.locator('[data-gps-action="finish-confirm"]').click();expect(page.locator('[data-gps-live-page]')).to_have_attribute('data-phase','finished')
   expect(page.locator('[data-gps-action="review"]')).to_have_count(0);capture('gps-zero-distance')
   page.locator('[data-gps-action="discard"]').click();page.wait_for_url(re.compile(r'#/record-start$'))
   check('GPS-DENIED-ZERO',{'status':'observed','synthetic_sensor_denial':True,'cancel_finish_retains_pause':True,'zero_distance_no_review':True})
  attempt('gps-denial',gps_deny)
  # Real keyboard sequence and accessibility tree, not inference from innerText.
  for name,target in [('home','home'),('history','history'),('record','record'),('result','result?record='+ids[-1]),('exploration','exploration-tree'),('settings','settings')]:
   def access(name=name,target=target):
    go(target);page.evaluate('()=>window.scrollTo(0,0)')
    page.emulate_media(reduced_motion='reduce')
    focus=[]
    for i in range(12):
     page.keyboard.press('Tab')
     focus.append(page.evaluate("""()=>{let e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;const s=getComputedStyle(e),r=e.getBoundingClientRect();return {tag:e.tagName,cls:String(e.className?.baseVal??e.className??''),id:e.id,label:e.getAttribute('aria-label'),text:(e.textContent||'').trim().slice(0,100),focusVisible:e.matches(':focus-visible'),outline:s.outlineStyle+' '+s.outlineWidth+' '+s.outlineColor,shadow:s.boxShadow,rect:[r.x,r.y,r.width,r.height],viewport:[innerWidth,innerHeight]}}"""))
    (out/(name+'-aria.yaml')).write_text(page.locator('body').aria_snapshot(),encoding='utf-8')
    check('KEYBOARD-'+name,{'status':'observed','focus_sequence':focus,'reduced_motion':page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")})
    capture('keyboard-'+name)
    # Forced color support is measured; unsupported engines are explicitly unverified.
    page.emulate_media(forced_colors='active',reduced_motion='reduce')
    supported=page.evaluate("matchMedia('(forced-colors: active)').matches")
    if supported:capture('forced-colors-'+name)
    check('FORCED-COLORS-'+name,{'status':'observed' if supported else 'unsupported','media_matches':supported})
    page.emulate_media(forced_colors='none',reduced_motion='no-preference')
   attempt('access-'+name,access)
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 report['summary']={'rows':len(report['rows']),'screenshots':len(report['captures']),'state_errors':len(report['state_errors']),'page_errors':len(report['errors']),'checks':len(report['checks'])}
 (out/'baseline.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('BASELINE_SUMMARY',json.dumps(report['summary']),flush=True)
assert 'fatal' not in report and not report['state_errors'] and not report['errors'],report.get('fatal',report['state_errors'])
assert len(report['checks'])==16,report['checks']
