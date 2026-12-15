"""RC15 F-01: real app, synthetic records, native select rendering and preservation."""
import argparse,json,datetime,traceback,io,collections
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from PIL import Image
p=argparse.ArgumentParser()
for k in ['product','out','engine','lang','theme']:p.add_argument('--'+k,required=True)
a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
results=[]
def luma(rgb):
 def f(c):
  c=c/255
  return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
 return sum(v*f(c) for v,c in zip((.2126,.7152,.0722),rgb))
def contrast(im):
 im=Image.open(io.BytesIO(im)).convert('RGB');w,h=im.size
 # Sample the interior text area, excluding border and native arrow. Pixel
 # contrast is supplementary to viewing the original screenshot.
 crop=im.crop((min(9,w//8),max(3,h//5),max(10,w-30),min(h-3,4*h//5)))
 counts=collections.Counter(crop.getdata()); bg=counts.most_common(1)[0][0]
 # Ignore uncommon antialiasing pixels and sample substantial colors.
 fg=[c for c,n in counts.items() if n>=4 and c!=bg]
 ratio=max(((max(luma(c),luma(bg))+.05)/(min(luma(c),luma(bg))+.05) for c in fg),default=1)
 return {'dominant_background':bg,'max_substantial_pixel_ratio':round(ratio,3)}
with sync_playwright() as pw:
 browser=getattr(pw,a.engine).launch()
 for width,size,forced in [(390,'standard','none'),(320,'large','none'),(430,'standard','none'),(390,'standard','active')]:
  case={'width':width,'size':size,'forced':forced,'checks':[],'errors':[]};results.append(case)
  prefix=f'{width}-{size}-{forced}';context=browser.new_context(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,color_scheme=a.theme,forced_colors=forced,reduced_motion='reduce',device_scale_factor=1,timezone_id='Asia/Tokyo')
  prefs={'language':a.lang,'theme':a.theme,'textSize':size,'motion':'reduce'}
  # Synthetic, already introduced profile; onboarding itself is outside F-01.
  context.add_init_script("(()=>{if(sessionStorage.getItem('rc15-fixture'))return;sessionStorage.setItem('rc15-fixture','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(a.lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps(prefs))+")})()")
  page=context.new_page();page.set_default_timeout(12000);q=page.locator;page.on('pageerror',lambda e:case['errors'].append(str(e)))
  def check(name,cond,detail=None):
   case['checks'].append({'name':name,'ok':bool(cond),'detail':detail});assert cond,(prefix,name,detail)
  def loc(s):return q(s).filter(visible=True).first
  def click(s):
   el=loc(s);el.wait_for(state='visible');el.click()
  def go(r):
   page.evaluate("r=>location.hash='#/'+r",r);page.wait_for_timeout(350)
  def raw():return page.evaluate("async()=>{const m=await import('./ui/manualRunCanonical.js');const r=await m.readCanonical();if(!r.ok)throw Error('read failed');return r.raw}")
  def capture(sel,n):
   el=loc(sel);el.wait_for(state='visible');el.scroll_into_view_if_needed();page.evaluate('document.fonts.ready')
   d=el.evaluate("e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {value:e.value,label:e.selectedOptions[0]?.textContent,scheme:s.colorScheme,appearance:s.appearance,color:s.color,fill:s.webkitTextFillColor,background:s.backgroundColor,w:r.width,h:r.height}}")
   data=el.screenshot(path=out/(prefix+'-'+n+'.png'))
   d.update(contrast(data))
   check(n+' native scheme and geometry',(forced=='active' or d['scheme']==a.theme) and d['appearance'] not in ('none','') and d['w']>=44 and d['h']>=44,d)
   # Use image inspection for final visual judgement; fail obvious white-on-white.
   check(n+' rendered pixel contrast screening',d['max_substantial_pixel_ratio']>=4.5,d)
   return d
  try:
   page.goto(base);page.wait_for_function("window.appBoot?.isReady===true")
   expect(q('html')).to_have_attribute('data-app-theme',a.theme);expect(q('html')).to_have_attribute('lang',a.lang)
   expect(q('script[src$="app.js?v=20261215.rc15"]')).to_have_count(1)
   go('record');loc('[data-draft=distance]').fill('6.00');loc('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]');click('[data-open-record-review]');click('[data-manual-run-save]');page.wait_for_function("location.hash.startsWith('#/result?record=')");q('.rv4-hero').wait_for(state='visible')
   rid=page.evaluate("new URLSearchParams(location.hash.split('?')[1]).get('record')");check('saved run ID',bool(rid));original=raw();check('record stored',bool(original))
   go('annotation?source=manual&record='+rid)
   for key,name,value in [('gradeBundle','gradeMode','FLAT'),('surfaceBundle','surfaceMode','SINGLE'),('runWalkBundle','runningFormat','CONTINUOUS_RUN'),('stepsBundle','stepsProvenance','DEVICE_MEASURED')]:
    click('[data-ax-field='+key+']')
    sel='.ax-field select[name='+name+']';capture(sel,key+'-initial')
    el=loc(sel);el.select_option(value);expect(loc(sel)).to_have_value(value);capture(sel,key+'-chosen')
    if key=='surfaceBundle':
     # Additional select appears through real form rerender.
     capture('.ax-field select[name=primarySurface]','surface-expanded')
    if key=='stepsBundle':
     loc('input[name=steps]').fill('5500');click('[data-ax-save]');expect(q('.ax-h5-previous')).to_have_count(1,timeout=12000);check('later report preserves original',raw()==original);page.reload();q('[data-ax-field=stepsBundle]').wait_for(state='visible');click('[data-ax-field=stepsBundle]');expect(loc(sel)).to_have_value(value);expect(loc('input[name=steps]')).to_have_value('5500')
    else:
     # Restore draft by explicitly discarding in synthetic profile; do not bypass editor guards.
     loc(sel).select_option('UNKNOWN')
    page.once('dialog',lambda dialog:dialog.accept())
    click('[data-ax-back-items]')
   check('original record unchanged',raw()==original)
   go('exploration-tree?source=manual&record='+rid);click('[data-xv2-runfile-list]')
   sel='[data-xv2-runfile-topic]';capture(sel,'article-initial');el=loc(sel);value=el.locator('option').nth(1).get_attribute('value');check('article option ID',bool(value));el.select_option(value);q('[data-rfv2-text]').wait_for(state='visible');loc('[data-rfv2-text]').fill('Synthetic F-01 observation');click('[data-rfv2-review]');click('[data-rfv2-save]');q('[data-xv2-complete-top]').wait_for(state='visible');check('note save and original preserved',raw()==original)
   check('document width',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
   check('no JS errors',not case['errors'])
  except Exception:
   case['failure']=traceback.format_exc();page.screenshot(path=out/(prefix+'-failure.png'))
  finally:
   context.close();(out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 browser.close()
server.shutdown()
assert all('failure' not in c for c in results),[(c['width'],c.get('failure','')[-500:]) for c in results]
