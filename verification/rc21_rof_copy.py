"""RC21 actual product: measure shared illustration and ruler coordinates, verify ratings."""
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
 for width,height,size in [(390,844,'standard'),(390,844,'large'),(320,568,'large'),(430,932,'standard'),(844,390,'standard'),(1280,900,'standard')]:
  case={'width':width,'height':height,'size':size,'checks':[],'errors':[]};results.append(case);prefix=f'{width}-{size}'
  def check(name,ok,detail=None):
   case['checks'].append({'name':name,'ok':bool(ok),'detail':detail});assert ok,(prefix,name,detail)
  ctx=browser.new_context(viewport={'width':width,'height':height},is_mobile=width<1000,has_touch=width<1000,device_scale_factor=1,color_scheme=a.theme,reduced_motion='reduce',timezone_id='Asia/Tokyo')
  prefs=dict(language=a.lang,theme=a.theme,textSize=size,motion='reduce')
  ctx.add_init_script("(()=>{if(sessionStorage.getItem('rc21-fixture'))return;sessionStorage.setItem('rc21-fixture','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(a.lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps(prefs))+")})()")
  page=ctx.new_page();page.set_default_timeout(12000);q=page.locator;page.on('pageerror',lambda e:case['errors'].append(str(e)))
  def loc(s):return q(s).filter(visible=True).first
  def click(s):el=loc(s);el.wait_for(state='visible');el.click()
  def go(r):page.evaluate("r=>location.hash='#/'+r",r);page.wait_for_timeout(350)
  def shot(n):
   loc('.rv4-anchor-row').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})");page.wait_for_timeout(200);page.screenshot(path=out/(prefix+'-'+n+'.png'))
  try:
   page.goto(url);page.wait_for_function("window.appBoot?.isReady===true")
   expect(q('html')).to_have_attribute('lang',a.lang);expect(q('html')).to_have_attribute('data-app-theme',a.theme)
   expect(q('link[href$="rofExperience.css?v=20261215.rc21"]')).to_have_count(1)
   expect(q('link[href$="visualMaterial.css?v=20261215.rc21"]')).to_have_count(1)
   go('record');loc('[data-draft=distance]').fill('6.00');loc('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]')
   go('record-rof');q('.rv4-anchor-row').wait_for(state='visible');page.evaluate('document.fonts.ready');page.wait_for_timeout(250)
   def layout():
    return page.evaluate("""()=>{const row=document.querySelector('.rv4-anchor-row'),sc=document.querySelector('.rv4-aligned-scroll'),a=[...row.querySelectorAll('.rv4-anchor')],ticks=[...document.querySelectorAll('[data-rof-v4-tick]')],r=document.querySelector('.rv4-track'),s=getComputedStyle(r,'::before');const box=e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:b.width,h:b.height,c:b.x+b.width/2}};let t=box(r);return {cols:getComputedStyle(row).gridTemplateColumns,scroll:[sc.clientWidth,sc.scrollWidth,sc.scrollLeft],track:t,ends:[t.x+parseFloat(s.left),t.r-parseFloat(s.right)],ticks:ticks.map(box),anchors:a.map(e=>({id:e.dataset.rofV4Anchor,box:box(e),img:box(e.querySelector('img')),src:e.querySelector('img').getAttribute('src'),loaded:e.querySelector('img').complete&&e.querySelector('img').naturalWidth>0,label:e.querySelector('strong').innerText,aria:e.getAttribute('aria-label'),labelBounds:[...(()=>{const range=document.createRange();range.selectNodeContents(e.querySelector('strong'));return range.getClientRects()})()].map(r=>({x:r.x,r:r.right,y:r.y,b:r.bottom}))}))}}""")
   def errors(d):
    t=d['ticks'];return [abs(x['img']['c']-(t[0]['c']+(t[10]['c']-t[0]['c'])*i/4)) for i,x in enumerate(d['anchors'])]
   q('.rv4-picture img').last.wait_for(state='visible')
   page.wait_for_function("Array.from(document.querySelectorAll('.rv4-picture img')).every(e=>e.complete&&e.naturalWidth>0)")
   d=layout();case['layout']=d;case['alignment_errors_px']=errors(d)
   check('five original examples in order',[x['id'] for x in d['anchors']]==list(map(str,range(5))))
   check('five original image assets intact',[x['src'].split('-')[-1] for x in d['anchors']]==['lowest.png','low.png','moderate.png','high.png','highest.png'] and all(x['loaded'] for x in d['anchors']))
   check('one horizontal row',max(x['box']['y'] for x in d['anchors'])-min(x['box']['y'] for x in d['anchors'])<=1,d)
   check('all examples reachable size',all(x['box']['w']>=43.9 and x['box']['h']>=43.9 for x in d['anchors']),d)
   check('numeric labels fit both languages',all(r['x']>=x['box']['x']-1 and r['r']<=x['box']['r']+1 and r['y']>=x['box']['y']-1 and r['b']<=x['box']['b']+1 for x in d['anchors'] for r in x['labelBounds']),d)
   check('compact labels correspond to original positions',[x['label'] for x in d['anchors']]==['0','2–3','5','7–8','10'],d)
   check('all five image centers aligned to 0,2.5,5,7.5,10 within 1 px',max(errors(d))<=1,d)
   check('axis endpoints equal tick centers',max(abs(d['ends'][0]-d['ticks'][0]['c']),abs(d['ends'][1]-d['ticks'][10]['c']))<=1,d)
   check('no horizontal document overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
   # Force a 200px local scroll area solely in the disposable browser to verify shared scrolling.
   sc=loc('.rv4-aligned-scroll');sc.evaluate("e=>{e.style.width='200px';e.scrollLeft=0}")
   a0=layout();sc.evaluate('e=>e.scrollLeft=e.scrollWidth-e.clientWidth');a1=layout()
   check('narrow scroll moves images and ruler together',a1['scroll'][2]>0 and max(errors(a0)+errors(a1))<=1 and abs((a0['anchors'][0]['img']['c']-a1['anchors'][0]['img']['c'])-(a0['ticks'][0]['c']-a1['ticks'][0]['c']))<=1,{'before':a0['scroll'],'after':a1['scroll'],'errors':errors(a1)})
   sc.evaluate("e=>{e.style.removeProperty('width');e.scrollLeft=0}")
   expect(q('[data-rof-v4-number]')).to_have_text('—')
   for i in range(5):
    click('[data-rof-v4-anchor="'+str(i)+'"]');expect(q('[data-rof-v4-number]')).to_have_text('—');expect(q('[data-rof-v4-anchor="'+str(i)+'"]')).to_have_attribute('aria-pressed','true')
   check('viewing each illustration leaves rating unanswered',q('[data-rof-v4-clear]').is_disabled());shot('examples')
   slider=loc('[data-rof-v4-range]')
   expect(slider).to_have_attribute('min','0');expect(slider).to_have_attribute('max','10');expect(slider).to_have_attribute('step','1')
   for score in [0,2,5,8,10]:
    tick=q('[data-rof-v4-tick="'+str(score)+'"]')
    tick.evaluate("e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})")
    page.wait_for_timeout(120)
    tb=tick.bounding_box();rb=slider.bounding_box();x=tb['x']+tb['width']/2;y=rb['y']+rb['height']/2
    check('pointer target is native range '+str(score),page.evaluate("p=>document.elementFromPoint(p[0],p[1])?.matches('[data-rof-v4-range]')",[x,y]),[x,y])
    page.mouse.click(x,y);expect(q('[data-rof-v4-number]')).to_have_text(str(score))
    thumb=q('.rv4-visible-thumb').bounding_box();check('thumb centered at selected tick '+str(score),abs(thumb['x']+thumb['width']/2-x)<=1.1)
    click('[data-rof-v4-anchor="1"]');expect(q('[data-rof-v4-number]')).to_have_text(str(score))
   # Exact live descriptions and language after every anchor and after rating 10.
   qualifier='(Nothing Left)' if a.lang=='en' else '（何も残っていない状態）'
   headline='Completely Exhausted' if a.lang=='en' else '完全な疲労困憊'
   expect(q('[data-rof-v4-meaning] .rv4-description-detail')).to_have_text(qualifier)
   expect(q('[data-rof-v4-meaning] .rv4-description-main')).to_have_text(headline)
   click('[data-rof-v4-anchor="4"]')
   expect(q('[data-rof-v4-anchor-meaning] .rv4-description-detail')).to_have_text(qualifier)
   expect(q('[data-rof-v4-anchor-meaning] .rv4-description-main')).to_have_text(headline)
   expect(q('[data-rof-v4-number]')).to_have_text('10')
   check('score and anchor qualifier correctly localized',True)
   shot('localized-ten')
   check('numeric ruler and illustration remain independent',True)
   click('[data-rof-v4-phase=after]');expect(q('[data-rof-v4-number]')).to_have_text('—')
   loc('[data-rof-v4-range]').fill('0');expect(q('[data-rof-v4-number]')).to_have_text('0')
   click('[data-rof-v4-clear]');expect(q('[data-rof-v4-number]')).to_have_text('—')
   click('[data-rof-v4-phase=before]');expect(q('[data-rof-v4-number]')).to_have_text('10')
   check('phase isolation and zero vs absent',True)
   click('.rv4-done');go('record-rof');expect(q('[data-rof-v4-number]')).to_have_text('10')
   expect(q('[data-rof-v4-meaning] .rv4-description-detail')).to_have_text(qualifier)
   click('[data-rof-v4-anchor="4"]')
   expect(q('[data-rof-v4-anchor-meaning] .rv4-description-detail')).to_have_text(qualifier)
   check('qualifier after reentering page',True)
   check('draft rating retained after return',True);shot('rating')
   check('no page errors',not case['errors'],case['errors'])
  except Exception:
   case['failure']=traceback.format_exc();print(case['failure'],flush=True);page.screenshot(path=out/(prefix+'-failure.png'))
  finally:ctx.close();(out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 browser.close()
for s in servers:s.shutdown()
assert all('failure' not in c for c in results),[(c['width'],c.get('failure','')[-900:]) for c in results]
