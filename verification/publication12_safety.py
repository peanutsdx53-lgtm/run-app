"""Normal boot on disposable CI origin. No real user data; intentional fault injection only here."""
import argparse,json,traceback
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('--product',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
r={'engine':a.engine,'lang':a.lang,'theme':a.theme,'passed':False,'checks':[],'errors':[]}
try:
 with sync_playwright() as pw:
  b=getattr(pw,a.engine).launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,color_scheme=a.theme,reduced_motion='no-preference')
  c.add_init_script('''(()=>{if(sessionStorage.getItem('safe-init'))return;sessionStorage.setItem('safe-init','1');localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'system'}));})()'''.replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)))
  page=c.new_page();page.set_default_timeout(15000);q=page.locator;page.on('pageerror',lambda e:r['errors'].append(str(e)))
  def check(name,truth):
   r['checks'].append({'name':name,'ok':bool(truth)});assert truth,name
  def shown(sel):expect(q(sel).first).to_be_visible()
  def click(sel):q(sel).first.click()
  def count():return page.evaluate('''()=>JSON.parse(localStorage.getItem('running-app-operation-guide-v1')||'{}').history?.['home.record']?.count??0''')
  def canonical():return page.evaluate('async()=>{const m=await import("./ui/manualRunCanonical.js");return await m.readCanonical()}')
  def capture(label):page.screenshot(path=a.out/f'{label}.png',animations='allow')
  # Use the same exact IDB name/store/entry exported by the actual product. Only
  # this disposable origin receives synthetic corrupt bytes, then restores them.
  dbop='''async ({write,value})=>{const m=await import('./ui/manualRunCanonical.js');const db=await new Promise((res,rej)=>{const r=indexedDB.open(m.MANUAL_DB,1);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});try{const tx=db.transaction(m.MANUAL_STORE,write?'readwrite':'readonly'),s=tx.objectStore(m.MANUAL_STORE);const done=new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)});const request=write?(value===null?s.delete(m.MANUAL_ENTRY):s.put(value,m.MANUAL_ENTRY)):s.get(m.MANUAL_ENTRY);const raw=await new Promise((res,rej)=>{request.onsuccess=()=>res(request.result);request.onerror=()=>rej(request.error)});await done;return raw??null;}finally{db.close()}}'''
  try:
   page.goto(base+'#/home');page.wait_for_function('window.appBoot?.isReady===true',timeout=30000);shown('[data-onboard-overlay]');click('[data-onboard-language='+a.lang+']');click('[data-onboard-next]');q('[data-onboard-terms]').check();q('[data-onboard-privacy]').check();click('[data-onboard-next]');click('[data-onboard-next]');click('[data-onboard-next]');shown('[data-onboard-nickname]');q('[data-onboard-nickname]').fill('SAFE_SYNTHETIC')
   # Inject a notification at the first cue append, before the 500ms exposure.
   page.evaluate('''()=>{const ob=new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&n.matches('.og-motion-layer')))){ob.disconnect();const e=document.createElement('div');e.id='app-update-notice';e.textContent='Synthetic update notice';e.style.cssText='position:fixed;top:0;left:0;right:0;height:230px;z-index:100000;background:white;color:black';document.body.append(e);}});ob.observe(document.body,{childList:true});}''')
   click('[data-onboard-next]');shown('.hx-start-primary');shown('#app-update-notice');page.wait_for_timeout(700);check('notice stops cue before exposure',q('.og-motion-layer').count()==0 and count()==0);capture('notice-blocked');page.evaluate("document.getElementById('app-update-notice').remove()");expect(q('.og-motion-layer[data-og-id="home.record"]')).to_have_count(1,timeout=15000);page.wait_for_timeout(650);check('dismiss notice restores guide, no exposure write',count()==0)
   initial=canonical();check('empty real canonical storage',initial['ok'] and initial['read']['records']==[]);page.evaluate(dbop,{'write':True,'value':'SYNTHETIC_INVALID_ENVELOPE'});fault=page.evaluate('async()=>{const m=await import("./ui/manualRunCanonical.js");const read=await m.refresh();return {ok:read.ok,ready:m.isReady()}}');check('real invalid canonical envelope detected',fault=={'ok':False,'ready':False});expect(q('.og-motion-layer')).to_have_count(0);page.wait_for_timeout(650);check('no extra exposure on storage fault',count()==0);check('invalid data not overwritten',page.evaluate(dbop,{'write':False,'value':None})=='SYNTHETIC_INVALID_ENVELOPE');page.evaluate(dbop,{'write':True,'value':initial['raw']});recover=page.evaluate('async()=>{const m=await import("./ui/manualRunCanonical.js");const read=await m.refresh();return {ok:read.ok,ready:m.isReady()}}');check('synthetic storage recovery',recover=={'ok':True,'ready':True})
   click('.hx-start-primary');shown('.rv-manual .rv-primary');q('[data-draft=distance]').fill('0.009');q('[data-draft=distance]').blur();shown('#og-error-distance');expect(q('#og-error-distance')).to_contain_text('Enter at least 0.01 km.' if a.lang=='en' else '0.01 km以上で入力');q('[data-draft=minutes]').fill('1');click('[data-manual-gait=RUNNING]');expect(q('[data-required-field=distance]')).to_have_attribute('data-required-ok','false');click('[data-open-record-review]');shown('.rr-hero');shown('#rr-review-validation');expect(q('[data-manual-run-save]')).to_be_disabled();check('invalid value cannot save',canonical()['read']['records']==[]);capture('invalid-distance-review');click('.rr-back');shown('[data-draft=distance]');q('[data-draft=distance]').fill('0.01');q('[data-draft=distance]').blur();expect(q('#og-error-distance')).to_be_hidden();expect(q('[data-required-field=distance]')).to_have_attribute('data-required-ok','true');click('[data-open-record-review]');shown('.rr-hero');expect(q('[data-manual-run-save]')).to_be_enabled();click('[data-review-jump-scope]');click('[data-manual-run-save]');shown('.rv4-distance strong');expect(q('.rv4-distance strong')).to_have_text('0.01');saved=canonical();check('exact lower bound saved once',saved['ok'] and len(saved['read']['records'])==1 and saved['read']['records'][0]['distanceKm']==0.01 and saved['read']['records'][0]['durationSeconds']==60);page.reload();shown('.rv4-distance strong');check('reload preserves exact canonical bytes',canonical()['raw']==saved['raw']);check('no page errors',not r['errors']);capture('lower-bound-result');r['passed']=True
  except Exception:
   r['traceback']=traceback.format_exc();print(r['traceback'],flush=True);page.screenshot(path=a.out/'failure.png',animations='allow')
  finally:c.close();b.close()
finally:server.shutdown();(a.out/'report.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
raise SystemExit(0 if r['passed'] else 1)
