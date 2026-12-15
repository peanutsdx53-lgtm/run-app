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
url=serve(a.product)
with sync_playwright() as pw:
 browser=getattr(pw,a.engine).launch()
 for width,height,size in [(390,844,'standard'),(320,568,'large'),(430,932,'standard'),(844,390,'standard'),(1280,900,'standard')]:
  case={'width':width,'height':height,'size':size,'checks':[],'errors':[]};results.append(case);prefix=f'{width}-{size}'
  def check(name,ok,detail=None):
   case['checks'].append({'name':name,'ok':bool(ok),'detail':detail});assert ok,(prefix,name,detail)
  ctx=browser.new_context(viewport={'width':width,'height':height},is_mobile=width<1000,has_touch=width<1000,device_scale_factor=1,color_scheme=a.theme,reduced_motion='reduce',timezone_id='Asia/Tokyo')
  prefs=dict(language=a.lang,theme=a.theme,textSize=size,motion='reduce')
  ctx.add_init_script("(()=>{if(sessionStorage.getItem('rc19-fixture'))return;sessionStorage.setItem('rc19-fixture','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(a.lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps(prefs))+")})()")
  page=ctx.new_page();page.set_default_timeout(12000);q=page.locator;page.on('pageerror',lambda e:case['errors'].append(str(e)))
  def loc(s):return q(s).filter(visible=True).first
  def click(s):el=loc(s);el.wait_for(state='visible');el.click()
  def go(r):page.evaluate("r=>location.hash='#/'+r",r);page.wait_for_timeout(350)
  def shot(n):
   loc('.rv4-anchor-row').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})");page.wait_for_timeout(200);page.screenshot(path=out/(prefix+'-'+n+'.png'))
  try:
   page.goto(url);page.wait_for_function("window.appBoot?.isReady===true")
   expect(q('html')).to_have_attribute('lang',a.lang);expect(q('html')).to_have_attribute('data-app-theme',a.theme)
   expect(q('link[href$="rofExperience.css?v=20261215.rc19"]')).to_have_count(1)
   expect(q('link[href$="visualMaterial.css?v=20261215.rc19"]')).to_have_count(1)
   go('record');loc('[data-draft=distance]').fill('6.00');loc('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]')
   go('record-rof');q('.rv4-anchor-row').wait_for(state='visible');page.evaluate('document.fonts.ready');page.wait_for_timeout(250)
   d=page.evaluate("""()=>{const row=document.querySelector('.rv4-anchor-row'),rail=document.querySelector('.rv4-rail'),a=[...row.querySelectorAll('.rv4-anchor')];const bounds=e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:b.width,h:b.height}};return {root:parseFloat(getComputedStyle(document.documentElement).fontSize),rail:rail.clientWidth-parseFloat(getComputedStyle(rail).paddingLeft)-parseFloat(getComputedStyle(rail).paddingRight),cols:getComputedStyle(row).gridTemplateColumns,anchors:a.map(e=>({id:e.dataset.rofV4Anchor,box:bounds(e),labels:[...e.querySelectorAll('strong,small')].map(l=>{const range=document.createRange();range.selectNodeContents(l);return {text:l.innerText,font:parseFloat(getComputedStyle(l).fontSize),box:bounds(l),rects:[...range.getClientRects()].map(r=>({x:r.x,r:r.right,y:r.y,b:r.bottom}))}})}))}}""")
   case['layout']=d
   check('five original examples in order',[x['id'] for x in d['anchors']]==list(map(str,range(5))))
   check('all examples reachable size',all(x['box']['w']>=44 and x['box']['h']>=44 for x in d['anchors']),d)
   if a.lang=='en':
    check('English labels fit their cards',all(r['x']>=x['box']['x']-1 and r['r']<=x['box']['r']+1 and r['y']>=x['box']['y']-1 and r['b']<=x['box']['b']+1 for x in d['anchors'] for l in x['labels'] for r in l['rects']),d)
    if 17<d['rail']/d['root']<=32:
     y=[round(x['box']['y']) for x in d['anchors']]
     check('three plus two layout',len(set(y))==2 and y[0]==y[1]==y[2] and y[3]==y[4] and y[3]>y[0],d)
   check('no horizontal document overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
   expect(q('[data-rof-v4-number]')).to_have_text('—')
   for i in range(5):
    click('[data-rof-v4-anchor="'+str(i)+'"]');expect(q('[data-rof-v4-number]')).to_have_text('—');expect(q('[data-rof-v4-anchor="'+str(i)+'"]')).to_have_attribute('aria-pressed','true')
   check('viewing each illustration leaves rating unanswered',q('[data-rof-v4-clear]').is_disabled());shot('examples')
   slider=loc('[data-rof-v4-range]')
   expect(slider).to_have_attribute('min','0');expect(slider).to_have_attribute('max','10');expect(slider).to_have_attribute('step','1')
   for score in [0,3,7,10]:
    slider.fill(str(score));expect(q('[data-rof-v4-number]')).to_have_text(str(score))
    click('[data-rof-v4-anchor="1"]');expect(q('[data-rof-v4-number]')).to_have_text(str(score))
   check('numeric ruler and illustration remain independent',True)
   click('[data-rof-v4-phase=after]');expect(q('[data-rof-v4-number]')).to_have_text('—')
   loc('[data-rof-v4-range]').fill('0');expect(q('[data-rof-v4-number]')).to_have_text('0')
   click('[data-rof-v4-clear]');expect(q('[data-rof-v4-number]')).to_have_text('—')
   click('[data-rof-v4-phase=before]');expect(q('[data-rof-v4-number]')).to_have_text('10')
   check('phase isolation and zero vs absent',True)
   click('.rv4-done');go('record-rof');expect(q('[data-rof-v4-number]')).to_have_text('10')
   check('draft rating retained after return',True);shot('rating')
   check('no page errors',not case['errors'],case['errors'])
  except Exception:
   case['failure']=traceback.format_exc();print(case['failure'],flush=True);page.screenshot(path=out/(prefix+'-failure.png'))
  finally:ctx.close();(out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 browser.close()
for s in servers:s.shutdown()
assert all('failure' not in c for c in results),[(c['width'],c.get('failure','')[-900:]) for c in results]
