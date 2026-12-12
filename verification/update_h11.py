"""Same-origin old public release -> exact V4 candidate, isolated synthetic data."""
import argparse,json,re,threading,hashlib,time
from urllib.parse import urlsplit
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('--old',type=Path,required=True);p.add_argument('--candidate',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--transport',choices=['http10','http11'],default='http10');p.add_argument('--trigger',choices=['registration','online'],default='registration');a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
root=[a.old.resolve()]
requests=[]
connections=[]
scripts=[]
class Handler(SimpleHTTPRequestHandler):
 protocol_version='HTTP/1.1' if a.transport=='http11' else 'HTTP/1.0'
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(root[0]),**kw)
 def translate_path(self,path):
  # Persistent connections must resolve the root switched for this request.
  return str(root[0] / 'sw.js') if urlsplit(path).path=='/sw.js' else super().translate_path(path)
 def do_GET(self):
  self.directory=str(root[0])
  if urlsplit(self.path).path=='/sw.js':
   body=(root[0] / 'sw.js').read_bytes()
   scripts.append({'time':time.monotonic(),'length':len(body),'sha256':hashlib.sha256(body).hexdigest(),'release':re.search(rb'const RELEASE="([^"]+)"',body).group(1).decode(),'conditional':self.headers.get('If-Modified-Since')})
  super().do_GET()
 def log_message(self,*args):pass
 def log_request(self,code='-',size='-'):
  requests.append((time.monotonic(),root[0].name,self.path,int(code)))
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
class Origin(ThreadingHTTPServer):
 request_queue_size=128 if a.transport=='http11' else 5
 def handle_error(self,request,address):
  connections.append((time.monotonic(),root[0].name))

server=Origin(('127.0.0.1',0),Handler)
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
base=f'http://127.0.0.1:{server.server_port}/'
def version(path):
 return re.search(r'const RELEASE="([^"]+)"',(path/'sw.js').read_text()).group(1)
report={'engine':a.engine,'old':version(a.old),'candidate':version(a.candidate),'errors':[],'transport':a.transport,'trigger':a.trigger}
worker="""async()=>{const w=navigator.serviceWorker.controller;if(!w)return null;return new Promise((resolve,reject)=>{const ch=new MessageChannel();const timer=setTimeout(()=>{ch.port1.close();resolve(null)},1500);ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data?.release||null)};try{w.postMessage({type:'RUNNING_APP_GET_RELEASE'},[ch.port2])}catch(e){clearTimeout(timer);ch.port1.close();reject(e)}})}"""
snapshot="""async()=>{const keys=['running-app-v2-course-presets-v1','running-app-v2-display-preferences-v1','running-app-v2-user-profile-v1'];const local=Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]));const manual=await new Promise((resolve,reject)=>{const req=indexedDB.open('running-app-v2-manual-authoritative-v1');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('envelopes','readonly');const q=tx.objectStore('envelopes').get('current');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);tx.oncomplete=()=>db.close()}});return {local,manual}}"""
def wait_release(page,expected):
 deadline=time.monotonic()+60
 last=None
 while time.monotonic()<deadline:
  last=page.evaluate(worker)
  if last==expected:return
  page.wait_for_timeout(250)
 raise AssertionError(f'Controller release: expected {expected!r}, observed {last!r}')
stopped=False
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch(headless=True);ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,locale='ja',service_workers='allow')
  ctx.route(re.compile(r'^https?://(?!127\.0\.0\.1:)'),lambda route:route.abort())
  page=ctx.new_page();page.set_default_timeout(15000)
  page.on('console',lambda msg: report.setdefault('browser_warnings',[]).append(msg.text) if msg.type in ('warning','error') else None)
  ctx.add_init_script('''(()=>{
   const sw=navigator.serviceWorker;
   if(!sw)return;
   const trace=[];
   window.__migrationTrace=trace;
   sw.addEventListener('controllerchange',()=>trace.push({event:'controllerchange',state:sw.controller?.state}));
   sw.ready.then(reg=>{
    reg.addEventListener('updatefound',()=>{
     const installing=reg.installing;
     trace.push({event:'updatefound',state:installing?.state});
     installing?.addEventListener('statechange',()=>trace.push({event:'statechange',state:installing.state}));
    });
   });
  })()''')
  page.on('pageerror',lambda e:report['errors'].append(str(e)))
  def go(route):
   target=base+'#/'+route
   page.goto(target,wait_until='load')
   expect(page.locator('main.main-content')).to_be_visible()
   page.wait_for_timeout(250)
  go('home');expect(page.locator('.onboard-dialog')).to_be_visible()
  page.locator('[data-onboard-language="ja"]').click();page.locator('[data-onboard-next]').click()
  page.locator('[data-onboard-terms]').check();page.locator('[data-onboard-privacy]').check();page.locator('[data-onboard-next]').click()
  page.locator('[data-onboard-next]').click();page.locator('[data-onboard-next]').click();page.locator('[data-onboard-skip-profile]').click()
  expect(page.locator('.onboard-dialog')).to_have_count(0)
  wait_release(page,report['old'])
  go('settings');theme=page.locator('[data-settings-theme="light"]')
  if not theme.is_visible():theme.locator('xpath=ancestor::details').locator('summary').click()
  theme.click();expect(page.locator('html')).to_have_attribute('data-app-theme','light')
  go('record');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill('30');page.locator('[data-manual-gait="RUNNING"]').click()
  go('record-reflection');page.locator('[data-draft="memo"]').fill('V4 migration synthetic memo')
  go('record-course');page.locator('[data-draft="courseName"]').fill('V4 migration course');page.locator('[data-rv-grade="FLAT"]').click();page.locator('[data-rv-surface-mode="SINGLE"]').click();page.locator('[data-rv-surface="track"]').click();page.locator('[data-course-save]').click()
  go('record');page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'))
  rid=page.url.split('record=')[1];go('history');page.locator('.h4-scope-link[data-history-scope="all"]' if page.locator('.h4-scope-link[data-history-scope="all"]').count() else '[data-history-scope="all"]').click();expect(page.locator('[data-select-id="'+rid+'"]')).to_be_visible()
  before=page.evaluate(snapshot);assert before['manual'] and 'V4 migration synthetic memo' in json.dumps(before['manual']) and 'V4 migration course' in before['local']['running-app-v2-course-presets-v1']
  switched=time.monotonic()
  root[0]=a.candidate.resolve()
  if a.trigger=='registration':
   report['update_request']=page.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration();
    await r.update();return {installing:r.installing?.state,waiting:r.waiting?.state,active:r.active?.state};
   }""")
  else:
   ctx.set_offline(True)
   page.wait_for_function('navigator.onLine === false')
   ctx.set_offline(False)
   page.wait_for_function('navigator.onLine === true')
  # Some WebKit environments do not deliver controllerchange promptly.
  # Exercise the application's documented foreground handshake as well.
  page.wait_for_timeout(1000)
  report['notice_before_foreground']=page.locator('#app-update-notice').is_visible()
  if not report['notice_before_foreground']:
   page.evaluate("window.dispatchEvent(new Event('focus'))")
  try:
   expect(page.locator('#app-update-notice')).to_be_visible(timeout=20000)
  except AssertionError:
   report['failed_registration']=page.evaluate('''async()=>{
    const reg=await navigator.serviceWorker.getRegistration();
    return {waiting:reg?.waiting?.state,installing:reg?.installing?.state,active:reg?.active?.state,
      controller:navigator.serviceWorker.controller?.state,keys:await caches.keys(),trace:window.__migrationTrace}
   }''')
   report['failed_controller_release']=page.evaluate(worker)
   raise
  report['notice_after_foreground']=True
  report['notice_elapsed_ms']=round(1000*(time.monotonic()-switched),1)
  # Installation can prepare the cache, but may not replace the open document.
  assert page.locator('script[src*="app.js?v='+report['old']+'"]').count()==1
  assert page.locator('script[src*="app.js?v='+report['candidate']+'"]').count()==0
  assert page.evaluate(snapshot)==before
  report['explicit_update_required']=True
  # Observe the alert before probing the worker: GET_RELEASE can activate a waiting install.
  wait_release(page,report['candidate'])
  report['confirmed_controller_before_reload']=report['candidate']
  page.locator('#app-update-notice button').first.click()
  page.wait_for_function("(version)=>[...document.scripts].some(s=>s.src.endsWith('app.js?v='+version))",arg=report['candidate'],timeout=30000)
  wait_release(page,report['candidate'])
  go('history');page.locator('.h4-scope-link[data-history-scope="all"]' if page.locator('.h4-scope-link[data-history-scope="all"]').count() else '[data-history-scope="all"]').click();expect(page.locator('[data-select-id="'+rid+'"]')).to_be_visible()
  assert page.evaluate(snapshot)==before
  expect(page.locator('html')).to_have_attribute('data-app-theme','light')
  go('record-course');page.locator('[data-course-open="pick"]').click();expect(page.locator('[data-course-dialog="pick"] [data-user-authored]')).to_have_text('V4 migration course');page.locator('[data-course-dialog="pick"] [data-course-close]').click()
  report['cache_keys']=page.evaluate('caches.keys()');assert len([k for k in report['cache_keys'] if k.startswith('running-app-ui-shell-')])==1 and any(report['candidate'] in k for k in report['cache_keys'])
  # Stop the actual HTTP origin, not just a simulated offline state.
  server.shutdown();server.server_close();thread.join(timeout=5);stopped=True
  go('history');page.reload(wait_until='load');page.locator('.h4-scope-link[data-history-scope="all"]').click();expect(page.locator('[data-select-id="'+rid+'"]')).to_be_visible()
  assert page.evaluate(snapshot)==before
  wait_release(page,report['candidate'])
  report['record_id']=rid;report['retained_snapshot_sha256']=hashlib.sha256(json.dumps(before,sort_keys=True).encode()).hexdigest();report['passed']=True
  ctx.close();browser.close()
finally:
 if not stopped:server.shutdown();server.server_close()
 report['candidate_requests']=[{'ms':round(1000*(t-switched),1),'path':path,'status':code} for t,tree,path,code in requests if 'switched' in globals() and t>=switched and tree==a.candidate.resolve().name]
 report['worker_scripts']=[{**{k:v for k,v in s.items() if k!='time'},'ms':round(1000*(s['time']-switched),1)} for s in scripts if 'switched' in globals() and s['time']>=switched]
 report['server_errors_after_switch']=sum(t>=switched and tree==a.candidate.resolve().name for t,tree in connections) if 'switched' in globals() else 0
 (a.out/'update.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
assert not report['errors'],report['errors']
