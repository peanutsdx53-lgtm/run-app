"""C8 full product normal boot on authorized GitHub verification runner. Synthetic record, never user data."""
import argparse,json,traceback
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('--product',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True);p.add_argument('--public-url');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=None
if a.public_url:
 assert a.public_url=='https://peanutsdx53-lgtm.github.io/run-app/';base=a.public_url
else:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
r={'engine':a.engine,'lang':a.lang,'theme':a.theme,'passed':False,'screens':{},'checks':[],'errors':[]}
try:
 with sync_playwright() as pw:
  b=getattr(pw,a.engine).launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,color_scheme=a.theme,reduced_motion='no-preference')
  c.add_init_script('''(()=>{if(sessionStorage.getItem('c7-init'))return;sessionStorage.setItem('c7-init','1');localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'system'}));})()'''.replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)))
  page=c.new_page();page.set_default_timeout(15000);q=page.locator;page.on('pageerror',lambda e:r['errors'].append(str(e)))
  def check(name,truth):
   r['checks'].append({'name':name,'ok':bool(truth)});assert truth,name
  def shown(sel):expect(q(sel).first).to_be_visible()
  def click(sel):q(sel).first.click()
  def raw(key):return page.evaluate('(key)=>localStorage.getItem(key)',key)
  def canonical():
   value=page.evaluate('async()=>{const m=await import("./ui/manualRunCanonical.js");return await m.readCanonical()}');check('canonical read OK',value['ok'] is True);return value
  def reveal(sel):
   target=q(sel).first;target.scroll_into_view_if_needed()
   # Browser visibility alone does not subtract the floating product navigation.
   def bounds():return target.evaluate('''e=>{const r=e.getBoundingClientRect(),n=document.querySelector('.mobile-nav'),v=window.visualViewport;return {top:r.top,bottom:r.bottom,limit:Math.min(innerHeight,(v?.offsetTop||0)+(v?.height||innerHeight),n&&getComputedStyle(n).position==='fixed'&&n.getBoundingClientRect().height?n.getBoundingClientRect().top:innerHeight)}}''')
   for _ in range(4):
    x=bounds()
    if x['top']>=0 and x['bottom']<=x['limit']:break
    page.evaluate('(dy)=>window.scrollBy({top:dy,behavior:"instant"})',round((x['top']+x['bottom']-x['limit'])/2));page.wait_for_timeout(320)
   x=bounds();check(sel+' fully visible above nav',x['top']>=0 and x['bottom']<=x['limit'])
  def capture(label):
   shown('.mobile-nav');page.evaluate('document.fonts.ready');page.screenshot(path=a.out/f'{label}.png',animations='allow');check(label+'-width',page.evaluate('document.documentElement.scrollWidth===innerWidth'))
  def cue(id,mode,sel):
   o=q('.og-motion-layer[data-og-id="'+id+'"]');expect(o).to_have_count(1,timeout=15000);expect(o).to_have_attribute('data-og-mode',mode);s=q(sel).first
   x=o.evaluate('''e=>({p:getComputedStyle(e).pointerEvents,a:e.getAnimations({subtree:true}).length,box:[e.getBoundingClientRect().x,e.getBoundingClientRect().y,e.getBoundingClientRect().width,e.getBoundingClientRect().height]})''');target=s.evaluate('''e=>[e.getBoundingClientRect().x,e.getBoundingClientRect().y,e.getBoundingClientRect().width,e.getBoundingClientRect().height]''');check(id+'-pointer',x['p']=='none');check(id+'-geometry',all(abs(v-w)<1 for v,w in zip(x['box'],target)));check(id+'-animation',x['a']>=1);r['screens'][id]=x
   # Sample the real running animation, not a mock or replacement; do not force layout or stop the product's timers.
   o.evaluate("e=>e.getAnimations({subtree:true}).forEach(a=>a.currentTime=500)");capture(id+'-mid')
  try:
   page.goto(base+'#/home');page.wait_for_function('window.appBoot?.isReady===true',timeout=30000);shown('[data-onboard-overlay]');check('no hint during consent',q('.og-motion-layer').count()==0)
   click('[data-onboard-language='+a.lang+']');click('[data-onboard-next]');q('[data-onboard-terms]').check();q('[data-onboard-privacy]').check();click('[data-onboard-next]');click('[data-onboard-next]');click('[data-onboard-next]');shown('[data-onboard-nickname]');q('[data-onboard-nickname]').fill('C8_SYNTHETIC');expect(q('[data-og-initial]')).to_be_checked();click('[data-onboard-next]');shown('.hx-start-primary');guide_before=raw('running-app-operation-guide-v1');cue('home.record','sweep','.hx-start-primary');expect(q('.og-motion-layer')).to_have_count(0,timeout=5000);cue('home.record','sweep','.hx-start-primary');check('repeat has no automatic history write',raw('running-app-operation-guide-v1')==guide_before);click('.hx-start-primary');shown('.rv-manual .rv-primary');cue('record.required','glow','.rv-manual .rv-primary')
   distance=q('[data-draft=distance]');distance.fill('0');check('no cue while typing',q('.og-motion-layer').count()==0);distance.blur();shown('#og-error-distance');capture('distance-error');distance.fill('6');distance.blur();expect(q('#og-error-distance')).to_be_hidden();q('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]');q('[data-open-record-review]').scroll_into_view_if_needed();cue('record.review','trace','[data-open-record-review]');click('[data-open-record-review]');shown('.rr-hero');check('no save before explicit save',canonical()['read']['records']==[]);capture('review')
   q('[data-review-jump-scope]').scroll_into_view_if_needed();cue('review.jump','trace','[data-review-jump-scope]');click('[data-review-jump-scope]');q('[data-manual-run-save]').scroll_into_view_if_needed();cue('review.confirm','trace','[data-manual-run-save]');check('no auto save on jump',canonical()['read']['records']==[]);click('[data-manual-run-save]');shown('.rv4-distance strong');expect(q('.rv4-distance strong')).to_have_text('6.00');saved=canonical();rows=saved['read']['records'];check('exactly one saved run',len(rows)==1);check('saved run identity and values',rows[0]['id'].startswith('run-v1-') and ('record='+rows[0]['id']) in page.url and rows[0]['distanceKm']==6 and rows[0]['durationSeconds']==1980);record=saved['raw'];check('legacy localStorage remains empty',raw('running-app-v2-manual-runs-v2') is None);check('no initial result cue',q('.og-motion-layer').count()==0);capture('result-initial')
   check('primary explore link',q('.rv4-next-phase a').first.get_attribute('data-result-knowledge')=='explore' and q('.rv4-next-phase a').first.evaluate('e=>getComputedStyle(e).backgroundImage!==\"none\"'));click('button[data-tab=fatigue]');reveal('[data-result-knowledge=explore]');cue('result.explore','trace','[data-result-knowledge=explore]');click('[data-result-knowledge=explore]');shown('.xv2-context-selected');check('no record file cue on entry',q('.og-motion-layer[data-og-id=\"explore.file\"]').count()==0)
   reveal('[data-xv2-topic=distance-time-pace]');o=q('.og-motion-layer[data-og-id=\"explore.article\"]');expect(o).to_have_count(1,timeout=15000);expect(o).to_have_attribute('data-og-mode','sweep');check('related cue pointer transparent',o.evaluate('e=>getComputedStyle(e).pointerEvents')=='none');check('related cue covers a pending article',o.evaluate('''e=>{const r=e.getBoundingClientRect();return [...document.querySelectorAll('[data-xv2-topic]')].some(b=>{const q=b.getBoundingClientRect();return b.querySelector('[data-relation-state=pending]')&&Math.abs(q.x-r.x)<1&&Math.abs(q.y-r.y)<1&&Math.abs(q.width-r.width)<1&&Math.abs(q.height-r.height)<1})}'''));capture('related-article');click('[data-xv2-topic=distance-time-pace]');shown('.xv2-article');check('article selection stops list cue',q('.og-motion-layer[data-og-id=\"explore.article\"]').count()==0);q('.xv2-intro p').first.click();reveal('[data-v2-open-runfile]');cue('explore.note','trace','[data-v2-open-runfile]');click('[data-v2-open-runfile]');shown('[data-rfv2-text]');check('note editor no cue',q('.og-motion-layer').count()==0);q('[data-rfv2-text]').fill('C8 synthetic observation');click('[data-rfv2-review]');click('[data-rfv2-save]');shown('[data-xv2-save-complete]');check('save completion no cue',q('.og-motion-layer').count()==0);capture('note-saved');click('[data-xv2-complete-article]');shown('[data-v2-open-runfile]');reveal('[data-v2-open-runfile]');page.wait_for_timeout(800);check('saved note stops note guide',q('.xv2-screen').get_attribute('data-og-note-complete')=='true' and q('.og-motion-layer').count()==0);click('[data-xv2-back]');shown('.xv2-context-selected');reveal('[data-xv2-record-file]');check('record file never auto guided',q('.og-motion-layer[data-og-id=\"explore.file\"]').count()==0);click('[data-xv2-record-file]');shown('#activity-result');check('file and memo do not modify run',canonical()['raw']==record);capture('record-file')
   click('.mobile-nav [href=\"#/home\"]');shown('.hx-start-primary');page.wait_for_timeout(700);check('today run stops home guide',q('.og-motion-layer').count()==0);capture('home-today-saved')
   page.goto(base+'#/settings');shown('[data-settings-item=guide]');click('[data-settings-item=guide]>summary');q('.og-setting-row input').uncheck();check('OFF persisted',json.loads(raw('running-app-operation-guide-v1'))['enabled'] is False);page.goto(base+'#/home');shown('.hx-start-primary');page.wait_for_timeout(700);check('OFF after navigation',q('.og-motion-layer').count()==0);capture('home-off');page.reload();shown('.hx-start-primary');page.wait_for_timeout(700);check('OFF after reload',q('.og-motion-layer').count()==0);check('no console exceptions',not r['errors']);r['passed']=True
  except Exception:
   r['traceback']=traceback.format_exc();print(r['traceback'],flush=True);page.screenshot(path=a.out/'failure.png',animations='allow')
  finally:c.close();b.close()
finally:
 if server:server.shutdown()
 (a.out/'report.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
raise SystemExit(0 if r['passed'] else 1)
