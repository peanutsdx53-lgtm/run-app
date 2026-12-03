"""Full browser acceptance gate. Test files stay separate from deployable app.
Use only on an authorized private verification runner. No simulated service worker.
"""
import argparse, hashlib, json, re, threading, time, traceback
from pathlib import Path
from urllib.parse import urlsplit, unquote
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from playwright.sync_api import sync_playwright, expect

p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],default='chromium');p.add_argument('--executable');a=p.parse_args()
root=a.candidate.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
source=(root/'sw.js').read_text();release=re.search(r'const RELEASE="([^"]+)"',source).group(1);assets=json.loads(re.search(r'const ASSETS=(\[[^\n]*\]);',source).group(1));assert len(assets)==263 and len(set(assets))==263
expected={x:hashlib.sha256((root/(urlsplit(x).path.removeprefix('./') or 'index.html')).read_bytes()).hexdigest() for x in assets}
# Derive canonical file count from the actual paths; no assumptions about alias syntax.
assert len({urlsplit(x).path.removeprefix('./') or 'index.html' for x in assets})==181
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

def verify(base,browser,report):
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
 ctx.route('**/*',block_external);ctx.on('request',lambda r: external.append({'url':r.url,'type':r.resource_type}) if r.url.startswith(('http://','https://')) and urlsplit(r.url).netloc!=urlsplit(base).netloc else None);page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  def first():
   go('#/home');visible('.onboard-dialog');page.locator('[data-onboard-language="ja"]').click();page.locator('[data-onboard-next]').click();expect(page.locator('[data-onboard-next]')).to_be_disabled();page.locator('[data-onboard-terms]').check();expect(page.locator('[data-onboard-next]')).to_be_disabled();page.locator('[data-onboard-privacy]').check();page.locator('[data-onboard-next]').click();page.locator('[data-onboard-next]').click();visible('[data-onboard-skip-profile]');page.locator('[data-onboard-skip-profile]').click();expect(page.locator('.onboard-dialog')).to_have_count(0);visible('.home-head');snap('home')
  check('B01_actual_onboarding_and_consent',first)
  def install():
   page.wait_for_function('navigator.serviceWorker.controller?.state === "activated"',timeout=60000)
   info=page.evaluate('''async()=>{const r=await navigator.serviceWorker.getRegistration('./');const release=await new Promise((ok,fail)=>{const c=new MessageChannel();const timer=setTimeout(()=>fail(Error('release timeout')),5000);c.port1.onmessage=e=>{clearTimeout(timer);ok(e.data.release);c.port1.close()};navigator.serviceWorker.controller.postMessage({type:'RUNNING_APP_GET_RELEASE'},[c.port2])});const keys=await caches.keys();const inventory=[];for(const k of keys){inventory.push({key:k,urls:(await (await caches.open(k)).keys()).map(r=>r.url)})}return{scope:r.scope,release,secure:isSecureContext,inventory}}''')
   report['installation']=info;assert_eq(info['scope'],base);assert_eq(info['release'],release);assert info['secure'];matching=[x for x in info['inventory'] if x['key'].endswith('-'+release)];assert_eq(len(matching),1);assert_eq(len(matching[0]['urls']),181)
  check('B14_production_install_cache_ready',install)
  # Keep actual worker and CacheStorage. Disable the browser network rather than substituting mock responses.
  ctx.set_offline(True);before=len(logs)
  def hashes():
   rows=page.evaluate('''async assets=>{const rows=[];for(const rel of assets){try{const response=await fetch(new URL(rel,location.href));const bytes=await response.arrayBuffer();const h=await crypto.subtle.digest('SHA-256',bytes);rows.push({rel,status:response.status,bytes:bytes.byteLength,sha256:[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')})}catch(e){rows.push({rel,error:String(e)})}}return rows}''',assets)
   report['offline_hashes']=rows;assert_eq(len(rows),len(assets));assert all(x.get('status')==200 and x.get('sha256')==expected[x['rel']] for x in rows),[x for x in rows if x.get('sha256')!=expected[x['rel']]][:5];assert not page.evaluate('navigator.onLine')
  check('B14_offline_all_263_aliases_exact_bytes',hashes)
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
   page.locator('[data-tab="body"]').click();page.locator('[data-view="sole"]').click();page.locator('[data-result-knowledge="reference"]').click();visible('.knowledge-return');page.locator('.knowledge-return').click();expect(page.locator('[data-view="sole"]')).to_have_attribute('aria-pressed','true');snap('reference')
  check('B04_B05_result_knowledge_return',reference)
  def reopen():
   nonlocal page
   page.close();page=ctx.new_page();page.set_default_timeout(18000);page.on('pageerror',lambda e:errors.append(str(e)));page.goto(urls[1],wait_until='load',timeout=30000);visible('.rv4-distance strong');assert '5.00' in page.locator('.rv4-distance strong').inner_text();assert not page.evaluate('navigator.onLine');go('#/history');visible('#app')
  check('B14_offline_close_and_reopen_browser_tab',reopen)
  def articles():
   go('#/learning');expect(page.locator('.lc-catalog [data-lc-open]')).to_have_count(21);page.locator('[data-lc-open="activity-types"]').first.click();visible('.lc-article');img=page.locator('.atlas-photo-frame img').first;expect(img).to_be_visible();img.scroll_into_view_if_needed();page.wait_for_function('document.querySelector(".atlas-photo-frame img")?.naturalWidth > 0');assert urlsplit(img.evaluate('e=>e.src')).netloc==urlsplit(base).netloc;page.locator('[data-lc-chapter="1"]').first.click();page.locator('[data-lc-set="movement"][data-value="1"]').click();page.locator('[data-lc-answer="practice"][data-value="1"]').click();visible('[data-feedback="practice"]');go('#/exploration-tree');expect(page.locator('.xc-groups [data-xc-topic]')).to_have_count(20);snap('inquiry')
  check('B07_B08_B15_offline_articles_and_photo',articles)
  def language():
   go('#/settings');page.locator('[data-settings-language="en"]').locator('xpath=ancestor::details').evaluate('e=>e.open=true');page.locator('[data-settings-language="en"]').click();page.wait_for_function('document.documentElement.lang === "en"');go('#/learning?lesson=activity-types');visible('.lc-article');assert_eq(page.locator('.lc-root').get_attribute('lang'),'en');assert not page.evaluate('navigator.onLine')
  check('B08_offline_language_change',language)
  assert not external,external;assert not errors,errors;assert_eq(len(logs),before);report['offline_server_requests']=len(logs)-before;report['status']='PASS'
 finally:ctx.close()

summary={'engine':a.engine,'release':release,'candidate_files':len([f for f in root.rglob('*') if f.is_file() and not any(x in f.relative_to(root).parts for x in ('.git','.github','verification','verification-output'))]),'runs':[]}
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch(headless=True,**({'executable_path':a.executable} if a.executable else {}))
  try:
   for scope in ['root','subpath']:
    prefix='/' if scope=='root' else '/verification-app/';base=f'http://127.0.0.1:{server.server_port}'+prefix;report={'scope':scope,'status':'FAIL'};summary['runs'].append(report)
    try:verify(base,browser,report)
    except Exception as e:report['exception']=str(e);report['traceback']=traceback.format_exc();print('FAIL',scope,str(e),flush=True)
  finally:browser.close()
finally:
 server.shutdown();(out/'report.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False));(out/'requests.json').write_text(json.dumps(logs,indent=2))
assert len(summary['runs'])==2 and all(r['status']=='PASS' for r in summary['runs']), 'full browser acceptance failed or blocked'
