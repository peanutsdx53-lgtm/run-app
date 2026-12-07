"""Run in a permitted local environment only. No policy changes, real user data or deployment."""
import argparse, functools, hashlib, http.server, json, pathlib, shutil, tempfile, threading, socket, urllib.request
from playwright.sync_api import sync_playwright
P=argparse.ArgumentParser();P.add_argument('candidate',type=pathlib.Path);P.add_argument('manifest',type=pathlib.Path);P.add_argument('--engine',choices=['chromium','webkit'],required=True);P.add_argument('--out',type=pathlib.Path,required=True);P.add_argument('--executable',type=pathlib.Path,help='Optional normal authorized Chromium installation; do not use to circumvent policy');P.add_argument('--file-count',type=int,required=True);P.add_argument('--release',required=True);a=P.parse_args()
root=a.candidate.resolve();here=pathlib.Path(__file__).resolve().parent;manifest=json.loads(a.manifest.read_text());digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();actual={p.relative_to(root).as_posix():digest(p) for p in root.rglob('*') if p.is_file()};assert actual==manifest and len(actual)==a.file_count, 'Candidate hash mismatch';assert not any(p.is_symlink() for p in root.rglob('*'))
rows=[];errors=[];phase={'name':'initial startup'};meta={'engine':a.engine,'candidate_manifest_sha256':digest(a.manifest),'files':len(actual),'scope':'native browser; fresh disposable localhost origin; synthetic records, no policy override; not physical GPS or OS tests'}
def ck(name,passed,detail=None):
 rows.append({'name':name,'passed':bool(passed),'detail':detail});print(name,passed,repr(detail)[:3000] if not passed else '',flush=True)
origin_unavailable=threading.Event()
class Handler(http.server.SimpleHTTPRequestHandler):
 def do_GET(self):
  if origin_unavailable.is_set():
   self.close_connection=True
   try:self.connection.shutdown(socket.SHUT_RDWR)
   except OSError:pass
   return
  super().do_GET()
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
read="async()=>{const m=await import('./ui/manualRunCanonical.js');return m.readCanonical()}"
save="""async ({id,distance})=>{const c=await import('./ui/manualRunCanonical.js'),m=await import('./ui/manualRunStore.js');await c.initialize();return c.mutate(s=>m.saveManualRun(s,{date:'2026-12-01',distance,minutes:'30',activityGait:'WALK',runningFormat:'CONTINUOUS_RUN',gradeMode:'UNKNOWN',surfaceMode:'UNKNOWN'},{requestId:id}));}"""
handshake="""async()=>new Promise((resolve,reject)=>{let c=new MessageChannel();let t=setTimeout(()=>reject(Error('SW handshake timeout')),5000);c.port1.onmessage=e=>{clearTimeout(t);resolve(e.data)};navigator.serviceWorker.controller.postMessage({type:'RUNNING_APP_GET_RELEASE'},[c.port2])})"""
try:
 with tempfile.TemporaryDirectory(prefix='acceptance-local-') as tmp:
  # Nested base matches project-site relative-path behavior. Evidence scripts are not served.
  trial=pathlib.Path(tmp)/'trial';shutil.copytree(root,trial)
  # Independent synthetic control; not served from the app scope.
  probe=pathlib.Path(tmp)/'sw-probe';probe.mkdir()
  (probe/'index.html').write_text('<!doctype html><title>Worker control</title><h1>Worker control</h1>')
  (probe/'sw.js').write_text("""self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(new URL(e.request.url).pathname==='/sw-probe/target.html')e.respondWith(new Response('<h1>Literal worker response</h1>',{headers:{'Content-Type':'text/html'}}));});""")

  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=tmp));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/trial/index.html';meta['url']=url
  try:
   with sync_playwright() as pw:
    launch={} if not a.executable else {'executable_path':str(a.executable.resolve())};browser=getattr(pw,a.engine).launch(**launch);meta['browser_version']=browser.version
    def attach(ctx):
     p=ctx.new_page();p.on('pageerror',lambda e:errors.append({'phase':phase['name'],'url':p.url,'error':str(e)}));p.goto(url,wait_until='load');p.wait_for_function('!!navigator.serviceWorker?.controller',timeout=60000);return p
    ctx=browser.new_context();p=attach(ctx);release=p.evaluate(handshake);ck('real SW controller release',release.get('release')==a.release,release)
    ck('page version matches worker',p.evaluate("new URL(document.querySelector('script[src*=\"pwa.js?v=\"]').src).searchParams.get('v')")==release.get('release'))
    ck('nested base worker scope',p.evaluate("async()=> (await navigator.serviceWorker.getRegistration()).scope.endsWith('/trial/')"))
    ck('real CacheStorage nonempty',p.evaluate('async()=> (await caches.keys()).length>0'))
    ck('no false update notice',p.locator('#app-update-notice').count()==0)
    q=attach(ctx);initial=p.evaluate(read);ck('fresh native DB empty',initial.get('ok') and initial['read']['records']==[])
    if not initial.get('ok') or initial['read']['records']:raise RuntimeError('refuse nonempty or unreadable origin')
    ids=['run-v1-12345678-1234-1234-1234-123456789ab1','run-v1-12345678-1234-1234-1234-123456789ab2']
    # Start both operations without awaiting the first operation before starting the second.
    for page,id in zip([p,q],ids):page.evaluate('arg=>{window.nativeTestPending=('+save+')(arg);return true}',{'id':id,'distance':'3'})
    res=[page.evaluate('()=>window.nativeTestPending') for page in [p,q]];ck('both distinct two-page saves commit',all(x.get('ok') for x in res),res)
    baseline=p.evaluate(read);ck('both record ids retained',baseline.get('ok') and {x['id'] for x in baseline['read']['records']}==set(ids))
    dupe=q.evaluate(save,{'id':ids[0],'distance':'3'});ck('replay idempotent',dupe.get('ok') and dupe.get('duplicate'))
    bad=q.evaluate(save,{'id':ids[0],'distance':'4'});ck('different payload refused and original bytes preserved',not bad.get('ok') and p.evaluate(read)['raw']==baseline['raw'])
    # Diagnostic checks supplement rather than replace the required offline document reload.
    # Keep the original failure visible; continue independent transactions even if reload fails.
    entry=p.evaluate("""async()=>{const u=new URL('index.html',location.href).href;const c=await caches.match(u);return {url:u,found:!!c,status:c?.status??null,type:c?.type??null,body:c?await c.text():null}}""")
    ck('cached entry bytes match candidate',entry['found'] and entry['status']==200 and entry['body']==(root/'index.html').read_text(),{k:v for k,v in entry.items() if k!='body'})
    # The second tab has served the race/replay scenario. Let startup traffic
    # settle before the next, single-document offline scenario.
    phase['name']='settle two-tab online work'
    q.wait_for_load_state('networkidle')
    q.close()
    p.wait_for_load_state('networkidle')
    p.wait_for_function('''async()=>{const r=await navigator.serviceWorker.getRegistration();return navigator.onLine && !!r?.active && !r.installing}''')
    traffic=[]
    p.on('requestfailed',lambda r:traffic.append({'url':r.url,'failure':r.failure,'navigation':r.is_navigation_request()}))
    p.on('response',lambda r:traffic.append({'url':r.url,'status':r.status,'from_service_worker':r.from_service_worker}) if r.request.is_navigation_request() else None)
    try:
     phase['name']='offline entry and reload'
     ctx.set_offline(True)
     p.wait_for_function('navigator.onLine === false')
     try:
      cached=p.evaluate("""async()=>{try{const r=await fetch(new URL('index.html',location.href));return {ok:r.ok,status:r.status,body:await r.text()}}catch(e){return {ok:false,error:String(e)}}}""")
      ck('offline entry fetch diagnostic',cached.get('ok') and cached.get('body')==(root/'index.html').read_text(),{k:v for k,v in cached.items() if k!='body'})
     except Exception as e:ck('offline entry fetch diagnostic',False,str(e))
     try:
      p.reload(wait_until='load')
      ck('offline controlled document',p.evaluate('!!navigator.serviceWorker.controller'))
      ck('offline native records retained',p.evaluate(read).get('raw')==baseline['raw'])
     except Exception as e:
      ck('offline document reload',False,{'error':str(e),'traffic':traffic[-30:]})
    finally:
     phase['name']='restore network and reload'
     ctx.set_offline(False)
     try:
      p.wait_for_function('navigator.onLine === true')
      p.reload(wait_until='load')
      ck('online reload records retained',p.evaluate(read).get('raw')==baseline['raw'])
     except Exception as e:ck('online reload records retained',False,{'error':str(e),'traffic':traffic[-30:]})
     meta['navigation_diagnostics']=traffic[-60:]
     ctx.close()
    # A fresh isolated context for the 33 transaction scenarios; no mocked browser storage.
    phase['name']='native transactions'
    ctx=browser.new_context();p=attach(ctx);src=(here/'native_transactions.mjs').read_text().replace('export async function runNativeTransactions','async function runNativeTransactions',1)
    expr='async legacy=>{'+src+';return runNativeTransactions(n=>import("./ui/"+n+".js"),localStorage,legacy)}'
    r=p.evaluate(expr,json.loads((here/'legacy_fixture.json').read_text()));rows.extend(r);ck('all 45 native transaction checks reported',len(r)==45);ck('no page errors',not errors,errors);print('PAGE_ERROR_DIAGNOSTICS',json.dumps(errors),flush=True);ctx.close()
    # Independent diagnostic: origin connection fails while the browser itself is online.
    # Never substitutes for or cancels the context offline failure above.
    phase['name']='origin connection loss'
    ctx=browser.new_context();p=attach(ctx)
    baseline_id='run-v1-12345678-1234-1234-1234-123456789ab1'
    saved=p.evaluate(save,{'id':baseline_id,'distance':'3'});expected=p.evaluate(read)
    ck('origin outage test seed',saved.get('ok') and expected.get('ok') and len(expected['read']['records'])==1)
    origin_unavailable.set()
    try:
     try:
      with urllib.request.urlopen(url,timeout=5) as response: response.read()
      ck('origin direct connection unavailable',False)
     except (OSError,Exception) as e:ck('origin direct connection unavailable',True,str(e))
     try:
      p.reload(wait_until='load',timeout=15000)
      ck('origin outage document controlled',p.evaluate('!!navigator.serviceWorker.controller'))
      ck('origin outage worker release unchanged',p.evaluate(handshake).get('release')==a.release)
      ck('origin outage native data retained',p.evaluate(read).get('raw')==expected['raw'])
     except Exception as e:ck('origin outage document reload',False,str(e))
    finally:
     origin_unavailable.clear()
     ctx.close()
    # Compare literal Service Worker response with a worker-free negative control.
    # The target is not present on disk and is never visited before the disruption.
    probe_base=url.split('/trial/')[0]+'/sw-probe/'
    for use_worker in (True,False):
     for disruption in ('emulated','origin-outage'):
      label='synthetic '+('literal worker' if use_worker else 'no worker')+' '+disruption
      ctx=browser.new_context();p=ctx.new_page()
      try:
       p.goto(probe_base+'index.html',wait_until='load')
       if use_worker:
        p.evaluate("async()=>{await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready}")
        p.wait_for_function('!!navigator.serviceWorker.controller',timeout=15000)
       controlled=p.evaluate('!!navigator.serviceWorker.controller')
       ck(label+' control state',controlled==use_worker)
       if controlled!=use_worker:raise RuntimeError('invalid control state')
       if disruption=='emulated':ctx.set_offline(True)
       else:origin_unavailable.set()
       try:
        result=p.goto(probe_base+'target.html',wait_until='load',timeout=15000)
        ok=bool(result and result.status==200 and result.from_service_worker and p.locator('h1').inner_text()=='Literal worker response')
        ck(label+' navigation',use_worker and ok,{'status':result.status if result else None,'from_worker':result.from_service_worker if result else None})
       except Exception as e:ck(label+' navigation',not use_worker,{'error':str(e)})
      except Exception as e:ck(label+' setup',False,str(e))
      finally:
       origin_unavailable.clear();ctx.close()
    browser.close()
  finally:server.shutdown();server.server_close()
except Exception as e:ck('environment or execution failure',False,str(e))
finally:
 a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps({'meta':meta,'rows':rows,'errors':errors},ensure_ascii=False,indent=2))
raise SystemExit(0 if rows and all(x['passed'] for x in rows) else 1)
