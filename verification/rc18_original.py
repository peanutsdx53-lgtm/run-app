"""F-06 exact RC17 product: genuine course operations and annotation, synthetic data only."""
import argparse,json,datetime,traceback
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser()
for k in ['baseline','product','out','engine','lang','theme']:p.add_argument('--'+k,required=True)
a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
servers=[]
def serve(d):
 s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=d));Thread(target=s.serve_forever,daemon=True).start();servers.append(s);return f'http://127.0.0.1:{s.server_port}/'
results=[]
with sync_playwright() as pw:
 browser=getattr(pw,a.engine).launch()
 for width,size in [(390,'standard'),(320,'large')]:
  case={'width':width,'size':size,'checks':[],'errors':[]};results.append(case);prefix=f'{width}-{size}'
  def check(name,ok,detail=None):
   case['checks'].append({'name':name,'ok':bool(ok),'detail':detail});assert ok,(prefix,name,detail)
  ctx=browser.new_context(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1,color_scheme=a.theme,reduced_motion='reduce',timezone_id='Asia/Tokyo')
  prefs=dict(language=a.lang,theme=a.theme,textSize=size,motion='reduce')
  ctx.add_init_script("(()=>{if(sessionStorage.getItem('rc18-fixture'))return;sessionStorage.setItem('rc18-fixture','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(a.lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps(prefs))+")})()")
  page=ctx.new_page();page.set_default_timeout(12000);q=page.locator;page.on('pageerror',lambda e:case['errors'].append(str(e)))
  def loc(s):return q(s).filter(visible=True).first
  def click(s):el=loc(s);el.wait_for(state='visible');el.click()
  def go(r):page.evaluate("r=>location.hash='#/'+r",r);page.wait_for_timeout(350)
  def raw():return page.evaluate("async()=>{const m=await import('./ui/manualRunCanonical.js');const r=await m.readCanonical();if(!r.ok)throw Error('read failed');return r.raw}")
  def shot(n,sel=None):
   if sel:
    page.wait_for_timeout(300);loc(sel).evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})");page.wait_for_timeout(150)
   page.screenshot(path=out/(prefix+'-'+n+'.png'))
  def save_run(date,memo=None):
   go('record');loc('[data-draft=date]').fill(date);loc('[data-draft=distance]').fill('6.00');loc('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]')
   if memo is not None:
    go('record-reflection');loc('[data-draft=memo]').fill(memo);loc('[data-draft=memo]').blur();go('record')
   click('[data-open-record-review]');click('[data-manual-run-save]');page.wait_for_function("location.hash.startsWith('#/result?record=')");q('.rv4-hero').wait_for(state='visible')
   return page.evaluate("new URLSearchParams(location.hash.split('?')[1]).get('record')")
  def open_field(rid,field='memo'):
   go('annotation?source=manual&record='+rid);click('[data-ax-field='+field+']');q('.ax-compare').wait_for(state='visible');q('[data-ax-form]').wait_for(state='visible');page.wait_for_timeout(250)
  en=a.lang=='en'
  try:
   page.goto(serve(a.product));page.wait_for_function("window.appBoot?.isReady===true")
   expect(q('html')).to_have_attribute('lang',a.lang);expect(q('html')).to_have_attribute('data-app-theme',a.theme)
   expect(q('script[src$="app.js?v=20261215.rc18"]')).to_have_count(1)
   empty=save_run('2026-12-10');literal='記録時の申告なし';authored=save_run('2026-12-11',literal)
   check('different saved records',bool(empty and authored and empty!=authored))
   original=raw();check('records exist',bool(original))
   open_field(empty)
   expect(q('.ax-compare > div:first-child p')).to_have_text('No report at the time of recording.' if en else literal)
   check('empty is system label',q('.ax-compare > div:first-child [data-user-authored]').count()==0);shot('empty-memo','.ax-compare')
   click('[data-ax-back-items]');click('[data-ax-field=shoeName]');q('[data-ax-form]').wait_for(state='visible');page.wait_for_timeout(250)
   expect(q('.ax-compare > div:first-child p')).to_have_text('Not entered at the time of recording.' if en else '記録時は未入力');shot('empty-shoe','.ax-compare')
   open_field(authored)
   expect(q('.ax-compare > div:first-child p[data-user-authored]')).to_have_text(literal);shot('literal-memo','.ax-compare')
   # Exact system phrases and HTML-shaped text remain literal in saved reports.
   value='記録時は未入力';loc('textarea[name=text]').fill(value);click('[data-ax-save]');q('.ax-h5-previous').wait_for(state='visible')
   expect(loc('textarea[name=text]')).to_have_value(value);click('.ax-h5-previous summary')
   expect(q('.ax-h5-previous strong[data-user-authored]')).to_have_text(value);click('.ax-posthoc-meta summary')
   expect(q('.ax-posthoc-meta summary')).to_have_text('Report time and source' if en else '申告時点・出所')
   check('meta has timestamp',bool(q('.ax-posthoc-meta p').last.inner_text()));shot('metadata','.ax-posthoc-meta')
   second='記録時の申告なし & <test>';loc('textarea[name=text]').fill(second);click('[data-ax-save]');q('.ax-history details').wait_for(state='visible')
   click('.ax-history summary');expect(q('.ax-history [data-user-authored]').first).to_have_text(value)
   check('history heading locale',q('.ax-history summary').inner_text().startswith('Later-report history' if en else '過去の追記・訂正・撤回履歴'))
   shot('history','.ax-history');expect(loc('textarea[name=text]')).to_have_value(second)
   page.reload();q('[data-ax-field=memo]').wait_for(state='visible');click('[data-ax-field=memo]');expect(loc('textarea[name=text]')).to_have_value(second)
   expect(q('.ax-compare > div:first-child p[data-user-authored]')).to_have_text(literal)
   click('.ax-history summary');expect(q('.ax-history [data-user-authored]').first).to_have_text(value)
   check('original preserved across reports',raw()==original)
   check('no page errors',not case['errors'],case['errors'])
   check('document width',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
  except Exception:
   case['failure']=traceback.format_exc();print(case['failure'],flush=True);page.screenshot(path=out/(prefix+'-failure.png'))
  finally:ctx.close();(out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 browser.close()
for s in servers:s.shutdown()
assert all('failure' not in c for c in results),[(c['width'],c.get('failure','')[-800:]) for c in results]
