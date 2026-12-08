"""Full browser acceptance gate. Test files stay separate from deployable app.
Run only on an authorized verification runner. No simulated service worker.
Both engines: shut down the origin, assert connection refused and no network traffic.
Chromium additionally uses Playwright offline emulation. WebKit emulation is
separately diagnosed with a minimal literal worker (Playwright issue #42775).
"""
import argparse, hashlib, json, re, threading, time, traceback, socket, errno, subprocess
from pathlib import Path
from urllib.parse import urlsplit, unquote
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from playwright.sync_api import sync_playwright, expect

p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],default='chromium');p.add_argument('--executable');a=p.parse_args()
root=a.candidate.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
worker_inventory = '''const vm=require('node:vm'),fs=require('node:fs');
const ctx=vm.createContext({URL,self:{location:{href:'http://localhost/sub/sw.js'}, addEventListener(){}}});
vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),ctx,{timeout:5000});
console.log(vm.runInContext('JSON.stringify({release: RELEASE, aliases: [...new Set(ASSETS)], total: cacheKeys.length})',ctx));'''
inventory=json.loads(subprocess.check_output(['node','-e',worker_inventory,str(root/'sw.js')],text=True))
release,assets,total=inventory['release'],inventory['aliases'],inventory['total']
expected={x:hashlib.sha256((root/(urlsplit(x).path.removeprefix('./') or 'index.html')).read_bytes()).hexdigest() for x in assets}
assert total==len({urlsplit(x).path.removeprefix('./') or 'index.html' for x in assets}) and './index.html' in assets
logs=[];lock=threading.Lock();prefix='/'
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  path=unquote(urlsplit(self.path).path);relative=path.removeprefix(prefix) if path.startswith(prefix) else None
  file=(root/(relative or 'index.html')).resolve() if relative is not None else None
  status=200 if file and file.is_relative_to(root) and file.is_file() else 404
  with lock:logs.append({'path':self.path,'status':status,'time':time.monotonic()})
  data=file.read_bytes() if status==200 else b'not found'; types={'.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'}
  self.send_response(status);self.send_header('Content-Type',types.get(file.suffix if file else '', 'application/octet-stream'));self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
 def log_message(self,*args):pass

def stop_origin(server,thread):
 server.shutdown();server.server_close();thread.join(timeout=5);assert not thread.is_alive()

def assert_origin_closed(base):
 url=urlsplit(base)
 try:
  with socket.create_connection((url.hostname,url.port),timeout=3):pass
 except ConnectionRefusedError:return
 raise AssertionError('origin must refuse TCP connections')

class LiteralHandler(BaseHTTPRequestHandler):
 def do_GET(self):
  if self.path=='/sw.js':
   data=b"self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{if(new URL(e.request.url).pathname==='/literal')e.respondWith(new Response('worker-only',{headers:{'Content-Type':'text/plain'}}));});";typ='text/javascript'
  elif self.path=='/':data=b'<html><body>worker probe</body></html>';typ='text/html'
  else:data=b'not worker';typ='text/plain'
  self.send_response(200 if self.path in ('/','/sw.js') else 404);self.send_header('Content-Type',typ);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
 def log_message(self,*args):pass

def probe_offline_emulation(browser):
 server=ThreadingHTTPServer(('127.0.0.1',0),LiteralHandler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start();base=f'http://127.0.0.1:{server.server_port}/'
 ctx=browser.new_context(service_workers='allow');page=ctx.new_page();stopped=False
 probe={'engine':a.engine}
 def literal():return page.evaluate("""async()=>{try{const r=await fetch('/literal');return {status:r.status,body:await r.text()}}catch(e){return {error:String(e)}}}""")
 try:
  page.goto(base);page.evaluate("navigator.serviceWorker.register('/sw.js')");page.wait_for_function('navigator.serviceWorker.controller?.state === "activated"',timeout=60000)
  probe['online']=literal();assert probe['online']=={'status':200,'body':'worker-only'},probe
  ctx.set_offline(True);probe['emulated_offline']=literal();probe['emulated_navigator_online']=page.evaluate('navigator.onLine');ctx.set_offline(False)
  stop_origin(server,thread);stopped=True;assert_origin_closed(base)
  probe['origin_stopped']=literal();assert probe['origin_stopped']=={'status':200,'body':'worker-only'},probe
  probe['emulation_blocks_literal_worker']=probe['emulated_offline']!=probe['online'];print('LITERAL_WORKER_CONTROL',json.dumps(probe),flush=True);return probe
 finally:
  ctx.close()
  if not stopped:stop_origin(server,thread)

def verify(base,browser,report,server,thread):
 ctx=browser.new_context(viewport={'width':390,'height':844},service_workers='allow');page=ctx.new_page();page.set_default_timeout(18000)
 errors=[];external=[];report['errors']=errors;report['external_attempts']=external;report['checks']=[];report['offline_hashes']=[]
 def check(name,fn):
  t=time.monotonic();fn();report['checks'].append({'id':name,'status':'PASS','seconds':round(time.monotonic()-t,3)});print('PASS',base,name,flush=True)
 def go(route):page.goto(base+route,wait_until='load',timeout=30000)
 def visible(selector):expect(page.locator(selector).first).to_be_visible(timeout=18000)
 def snap(label):page.screenshot(path=str(out/(report['scope']+'-'+label+'.png')),full_page=False)
 def assert_eq(v,e):assert v==e,(v,e)
 def block_external(route):
  if urlsplit(route.request.url).netloc!=urlsplit(base).netloc:external.append({'url':route.request.url,'type':route.request.resource_type});route.abort()
  else:route.continue_()
 ctx.route(re.compile(r'^https?://(?!'+re.escape(urlsplit(base).netloc)+r'(?:/|$))'),block_external);ctx.on('request',lambda r: external.append({'url':r.url,'type':r.resource_type}) if r.url.startswith(('http://','https://')) and urlsplit(r.url).netloc!=urlsplit(base).netloc else None);page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  def first():
   go('#/home');visible('.onboard-dialog');page.locator('[data-onboard-language="ja"]').click();page.locator('[data-onboard-next]').click();expect(page.locator('[data-onboard-next]')).to_be_disabled();page.locator('[data-onboard-terms]').check();expect(page.locator('[data-onboard-next]')).to_be_disabled();page.locator('[data-onboard-privacy]').check();page.locator('[data-onboard-next]').click();page.locator('[data-onboard-next]').click();page.locator('[data-onboard-next]').click();visible('[data-onboard-skip-profile]');page.locator('[data-onboard-skip-profile]').click();expect(page.locator('.onboard-dialog')).to_have_count(0);visible('.home-head');snap('home')
  check('B01_actual_onboarding_and_consent',first)
  def install():
   page.wait_for_function('navigator.serviceWorker.controller?.state === "activated"',timeout=60000)
   info=page.evaluate('''async()=>{const r=await navigator.serviceWorker.getRegistration('./');const release=await new Promise((ok,fail)=>{const c=new MessageChannel();const timer=setTimeout(()=>fail(Error('release timeout')),5000);c.port1.onmessage=e=>{clearTimeout(timer);ok(e.data.release);c.port1.close()};navigator.serviceWorker.controller.postMessage({type:'RUNNING_APP_GET_RELEASE'},[c.port2])});const keys=await caches.keys();const inventory=[];for(const k of keys){inventory.push({key:k,urls:(await (await caches.open(k)).keys()).map(r=>r.url)})}return{scope:r.scope,release,secure:isSecureContext,inventory}}''')
   report['installation']=info;assert_eq(info['scope'],base);assert_eq(info['release'],release);assert info['secure'];matching=[x for x in info['inventory'] if x['key'].endswith('-'+release)];assert_eq(len(matching),1);assert_eq(len(matching[0]['urls']),total)
  check('B14_production_install_cache_ready',install)
  # Stop the actual listening socket; no response can come from the origin.
  # WebKit's offline emulation may reject before service-worker dispatch.
  stop_origin(server,thread);report['origin_stopped']=True;assert_origin_closed(base)
  if a.engine=='chromium':ctx.set_offline(True)
  report['transport']='origin-stopped'+('+browser-offline' if a.engine=='chromium' else '')
  report['navigator_online']=page.evaluate('navigator.onLine');before=len(logs)
  if a.engine=='chromium':assert not report['navigator_online']
  def negative_control():
   assert_origin_closed(base)
   # Use a separate real page so the deliberately failed request cannot be
   # counted as an unexpected page error on the application-operation page.
   control=ctx.new_page();control_errors=[]
   control.on('pageerror',lambda e:control_errors.append(str(e)))
   report['negative_control_page_errors']=control_errors
   try:
    control.goto(base+'#/home',wait_until='load',timeout=30000)
    expect(control.locator('.home-head')).to_be_visible(timeout=18000)
    assert not control_errors,control_errors
    result=control.evaluate("""async()=>{try{const r=await fetch(new URL('./uncached-negative-control?unique=20261203',location.href),{cache:'no-store'});return {status:r.status}}catch(e){return {error:String(e)}}}""")
    report['uncached_negative_control']=result;assert 'error' in result,result
    # Verify a subsequent page round trip, preserving all error events.
    assert control.evaluate('Boolean(navigator.serviceWorker.controller)')
   finally:control.close()
   # WebKit also emits a pageerror for this caught, deliberately failed fetch.
   # Any other error, or more than one event, remains a test failure.
   assert control_errors in ([],['Response served by service worker is an error']),control_errors
  def hashes():
   rows=page.evaluate('''async assets=>{const rows=[];for(const rel of assets){try{const response=await fetch(new URL(rel,location.href));const bytes=await response.arrayBuffer();const h=await crypto.subtle.digest('SHA-256',bytes);rows.push({rel,status:response.status,bytes:bytes.byteLength,sha256:[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')})}catch(e){rows.push({rel,error:String(e)})}}return rows}''',assets)
   report['offline_hashes']=rows;assert_eq(len(rows),len(assets));assert all(x.get('status')==200 and x.get('sha256')==expected[x['rel']] for x in rows),[x for x in rows if x.get('sha256')!=expected[x['rel']]][:5];assert_origin_closed(base)
  check('B14_offline_all_registered_aliases_exact_bytes',hashes)
  def record(mins,memo,via_lesson=False):
   go('#/record');visible('[data-draft="distance"]');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill(mins);page.locator('[data-manual-gait="RUNNING"]').click()
   if via_lesson:
    page.locator('[data-activity-knowledge]').click();visible('.lc-article');assert 'lesson=activity-types' in page.url and 'record=' not in page.url;page.locator('.knowledge-return').click();expect(page.locator('[data-draft="minutes"]')).to_have_value(mins);expect(page.locator('[data-draft="distance"]')).to_have_value('5')
   page.locator('a[href="#/record-reflection"]').first.click();page.locator('[data-draft="memo"]').fill(memo);page.locator('[data-apply]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));visible('.rv4-distance strong');return page.url
  urls=[]
  check('B02_B03_offline_record_and_knowledge_return',lambda:urls.append(record('32.5','検証記録A',True)))
  check('B02_second_offline_record',lambda:urls.append(record('30','検証記録B')))
  def compare():
   page.locator('[data-tab="radar"]').click();visible('[data-compare-select]');select=page.locator('[data-compare-select]');select.select_option(value=urls[0].split('record=')[1]);visible('.rv4-compare-summary');assert '30秒' in page.locator('#activity-result').locator('.rv4-frame').inner_text();snap('compare')
  check('B06_compare_saved_records',compare)
  def reference():
   page.locator('[data-tab="body"]').click();page.locator('[data-view="sole"]').click()
   url_before=page.url
   region_select=page.locator('[data-result-region-select]')
   visible('[data-result-region-select]')
   options=region_select.locator('option').evaluate_all('es=>es.map(e=>e.value)')
   assert len(options)==3
   region_select.select_option(options[-1]);expect(page.locator('.rv4-big-score')).to_have_attribute('data-reference-region',options[-1])
   page.locator('.rv4-body .rv4-reference-help summary').click();expect(page.locator('.rv4-body .rv4-reference-help')).to_have_attribute('open','')
   page.locator('.rv4-region-evidence summary').click();expect(page.locator('.rv4-region-evidence')).to_have_attribute('open','')
   assert page.url==url_before
   expect(page.locator('[data-view="sole"]')).to_have_attribute('aria-pressed','true')
   expect(page.locator('.rv4-body [data-result-knowledge]')).to_have_count(0)
   snap('reference')
  check('B04_B05_result_local_reference_guidance',reference)
  def run_file():
   for i in range(2):
    page.goto(urls[i],wait_until='load');visible('.rv4-distance strong')
    expect(page.locator('[data-result-condition]')).to_have_count(0)
    page.locator('[data-result-reflection-entry] a').click()
    visible('[data-run-file-record]');page.locator('[data-ra-tab="notes"]').click();visible('[data-run-file-memos]')
    expect(page.locator('[data-run-file-memos]')).to_contain_text('検証記録A' if i==0 else '検証記録B')
    expect(page.locator('[data-run-file-memos]')).not_to_contain_text('検証記録B' if i==0 else '検証記録A')
    page.locator('.ra-file-back').click();visible('.rv4-distance strong')
    assert page.url==urls[i]
   snap('run-file-return')
  check('B04_run_file_exact_record_and_notes_offline',run_file)
  def reopen():
   nonlocal page
   page.close();page=ctx.new_page();page.set_default_timeout(18000);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(urls[1],wait_until='load',timeout=30000);visible('.rv4-distance strong');assert '5.00' in page.locator('.rv4-distance strong').inner_text();assert_origin_closed(base);go('#/history');visible('#app')
  check('B14_offline_close_and_reopen_browser_tab',reopen)
  def articles():
   go('#/learning')
   lessons=page.evaluate("async()=>[...(await import('./ui/learningContentView.js')).CONTEXT_LESSON_IDS]")
   assert_eq(len(set(lessons)),21)
   for id in lessons:
    go('#/learning?lesson='+id)
    visible('#learning-root [data-context-help="'+id+'"] .lc-article')
   go('#/learning?lesson=activity-types')
   control=page.locator('[data-lc-set="movement"][data-value="1"]')
   control.locator('xpath=ancestor::details[1]/summary').click();control.click();expect(control).to_have_attribute('aria-pressed','true')
   visible('[data-context-reasons] > summary');page.locator('[data-context-reasons] > summary').click()
   expect(page.locator('[data-context-reasons] .context-explanation').first).to_be_visible()
   go('#/learning?lesson=surface-measures')
   page.locator('[data-context-help="surface-measures"] [data-environment-photos="surface"] > summary').click()
   img=page.locator('[data-context-help="surface-measures"] .lc-article img').first
   expect(img).to_be_visible();img.scroll_into_view_if_needed()
   img.evaluate("e=>e.decode()");assert urlsplit(img.evaluate('e=>e.src')).netloc==urlsplit(base).netloc
   go('#/exploration-tree');expect(page.locator('[data-xv2-list] [data-xv2-topic]')).to_have_count(22);snap('inquiry')
   page.locator('[data-xv2-search]').fill('zzzz-no-match');expect(page.locator('[data-xv2-topic]')).to_have_count(0);page.locator('[data-xv2-search]').fill('');expect(page.locator('[data-xv2-topic]')).to_have_count(22)
   page.locator('[data-xv2-topic="running-effort"]').click();visible('[data-v2-article]');page.locator('[data-v2-supplement]').click();visible('[data-v2-supplement-page]');page.locator('[data-xv2-back]').click();visible('[data-v2-article]')
  check('B07_B08_B15_offline_articles_and_photo',articles)
  def language():
   go('#/settings');page.locator('[data-settings-language="en"]').locator('xpath=ancestor::details').evaluate('e=>e.open=true');page.locator('[data-settings-language="en"]').click();page.wait_for_function('document.documentElement.lang === "en"');go('#/learning?lesson=activity-types');visible('.lc-article');assert_eq(page.locator('.lc-root').get_attribute('lang'),'en');assert_origin_closed(base)
  check('B08_offline_language_change',language)
  assert not errors,errors
  check('B14_origin_connection_refused_and_uncached_fetch_fails',negative_control)
  assert_origin_closed(base);assert not external,external;assert not errors,errors;assert_eq(len(logs),before);report['offline_server_requests']=len(logs)-before;report['status']='PASS'
 finally:ctx.close()

summary={'engine':a.engine,'release':release,'candidate_files':len([f for f in root.rglob('*') if f.is_file() and not any(x in f.relative_to(root).parts for x in ('.git','.github','verification','verification-output'))]),'runs':[]}
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch(headless=True,**({'executable_path':a.executable} if a.executable else {}))
  try:
   summary['literal_worker_control']=probe_offline_emulation(browser)
   for scope in ['root','subpath']:
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    prefix='/' if scope=='root' else '/verification-app/';base=f'http://127.0.0.1:{server.server_port}'+prefix;report={'scope':scope,'status':'FAIL'};summary['runs'].append(report)
    try:verify(base,browser,report,server,thread)
    except Exception as e:report['exception']=str(e);report['traceback']=traceback.format_exc();print('FAIL',scope,str(e),flush=True)
    finally:
     if not report.get('origin_stopped'):stop_origin(server,thread)
  finally:browser.close()
finally:
 (out/'report.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False));(out/'requests.json').write_text(json.dumps(logs,indent=2))
assert len(summary['runs'])==2 and all(r['status']=='PASS' for r in summary['runs']), 'full browser acceptance failed or blocked'
