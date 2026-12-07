"""Normal HTTP browser integration; disposable data, no real GPS or OS claims."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import argparse,json,traceback,sys
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args();out=a.out;out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(a.candidate.resolve())))
Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/';rows=[];errors=[]
def check(name,value,detail=None):
 rows.append({'name':name,'pass':bool(value),'detail':detail});print(name,bool(value),detail,flush=True)
def wait_route(page,route,desktop=False):
 page.wait_for_function('(r)=>location.hash===r',arg=route,timeout=10000)
 nav='.side-nav' if desktop else '.mobile-nav'
 active_route='#/record-start' if not desktop and route=='#/record' else route
 page.locator(f'{nav} a[href="{active_route}"][aria-current="page"]').wait_for(state='visible',timeout=10000)
 # Route hash changes before its render handler runs. Verify the newly rendered
 # active link, not merely the new hash. Settle selection before the next gesture.
 page.wait_for_timeout(300)
def drag(page,start,end):
 b=start.bounding_box();t=end.bounding_box();assert b and t
 x=b['x']+b['width']/2;y=b['y']+b['height']/2;xx=t['x']+t['width']/2
 page.mouse.move(x,y);page.mouse.down();page.mouse.move(xx,y,steps=12);page.mouse.up()
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch()
  for theme,lang,width,size,motion in [('light','ja',390,'standard','standard'),('dark','en',390,'standard','reduce'),('light','en',320,'large','reduce'),('dark','ja',1280,'standard','standard')]:
   label=f'{theme}-{lang}-{width}-{size}-{motion}'
   c=browser.new_context(viewport={'width':width,'height':844},is_mobile=width<800,has_touch=width<800,reduced_motion='reduce' if motion=='reduce' else 'no-preference');page=c.new_page();page.on('pageerror',lambda e:errors.append({'mode':label,'error':str(e)}))
   page.add_init_script(f'''(()=>{{if(!sessionStorage.getItem('nav-fixture')){{localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({{completed:true,language:{json.dumps(lang)}}}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({json.dumps({'language':lang,'textSize':size,'motion':'system' if motion=='standard' else motion,'theme':theme})}));sessionStorage.setItem('nav-fixture','1');}}}})()''')
   try:
    page.goto(url+'#/home');page.wait_for_selector('.app-shell',timeout=25000);page.wait_for_timeout(300);check(label+' boot',page.locator('.main-content').count()==1)
    actual=page.evaluate("()=>({theme:document.documentElement.dataset.appTheme,lang:document.documentElement.lang,large:document.documentElement.classList.contains('rl-text-large'),reduce:document.documentElement.classList.contains('rl-reduce-motion')})")
    check(label+' display settings applied',actual=={'theme':theme,'lang':lang,'large':size=='large','reduce':motion=='reduce'},actual)
    nav=page.locator('.mobile-nav');home=nav.locator('a[href="#/home"]');history=nav.locator('a[href="#/history"]')
    if width<800:
     history.tap();wait_route(page,'#/history');check(label+' tap history',history.get_attribute('aria-current')=='page')
     ready=nav.get_attribute('data-slide-ready') is not None
     check(label+' narrow fallback or single-row indicator',not ready or nav.get_attribute('data-slide-indicator') is not None)
     if ready:
      color=nav.evaluate("e=>{const selected=e.querySelector('a[aria-current=page]'),b=getComputedStyle(e,'::before');return {activeBackground:getComputedStyle(selected).backgroundColor,activeInk:getComputedStyle(selected).color,indicatorBackground:b.backgroundColor}}")
      check(label+' selected link material has no separate opaque fill',color['activeBackground'] in ['rgba(0, 0, 0, 0)','transparent'],color)
     if width==390:
      check(label+' slide allowed',nav.get_attribute('data-slide-gesture-allowed') is not None)
      drag(page,history,home);wait_route(page,'#/home');check(label+' mouse drag home',home.get_attribute('aria-current')=='page')
      if a.engine=='chromium':
       page.wait_for_selector('.mobile-nav[data-slide-gesture-allowed]')
       page.evaluate("""()=>{window.__navTrace=[];for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click'])document.addEventListener(type,e=>{if(window.__navTrace.length<100)window.__navTrace.push({type:e.type,pointer:e.pointerType,x:e.clientX,y:e.clientY,target:e.target.closest?.('a')?.getAttribute('href'),dragging:!!document.querySelector('.mobile-nav[data-slide-dragging]'),hash:location.hash});},{capture:true,passive:true});}""")
       cdp=c.new_cdp_session(page);b=home.bounding_box();d=history.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2;xx=d['x']+d['width']/2
       cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
       for i in range(1,11):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(xx-x)*i/10,'y':y}]});page.wait_for_timeout(20)
       cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});cdp.detach();
       try:wait_route(page,'#/history')
       finally:(out/(label+'-touch.json')).write_text(json.dumps(page.evaluate('window.__navTrace'),ensure_ascii=False,indent=2))
       check(label+' actual touch drag history',history.get_attribute('aria-current')=='page')
      # A vertical pointer sequence must not navigate.
      current=page.evaluate('location.hash');b=nav.locator('a[aria-current=page]').bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
      page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+3,y-46,steps=8);page.mouse.up();page.wait_for_timeout(400);check(label+' vertical gesture does not navigate',page.evaluate('location.hash')==current)
      # Swiping is deliberately restricted on editing pages.
      page.evaluate('location.hash="#/record"');wait_route(page,'#/record');check(label+' input route drag blocked',nav.get_attribute('data-slide-gesture-allowed') is None)
     if motion=='reduce' and ready:
      page.evaluate('location.hash="#/home"');wait_route(page,'#/home');check(label+' reduced selection motion',nav.evaluate('e=>getComputedStyle(e,"::before").transitionDuration').split(',')[0].strip()=='0s')
    else:
     page.locator('.side-nav a[href="#/history"]').click();wait_route(page,'#/history',desktop=True);check(label+' desktop nav',True)
    page.evaluate('location.hash="#/practice"');page.wait_for_selector('#practice-surface');page.wait_for_timeout(300)
    plan=page.locator('#practice-surface #planNav');guide=page.locator('#practice-surface #guideNav');plan.click();check(label+' direct plan view',plan.get_attribute('aria-pressed')=='true');guide.click();check(label+' guide tap',guide.get_attribute('aria-pressed')=='true')
    if width==390 and plan.evaluate('e=>e.parentElement.hasAttribute("data-slide-ready")'):
     drag(page,guide,plan);check(label+' practice switch drag',plan.get_attribute('aria-pressed')=='true')
    check(label+' removed plan edit/review tabs stay removed',page.locator('#practice-surface #editTab,#practice-surface #reviewTab').count()==0)
    check(label+' no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
    page.screenshot(path=str(out/(label+'.png')),full_page=False)
   except Exception as e:
    check(label+' integration exception',False,str(e));traceback.print_exc()
   finally:c.close()
  browser.close()
finally:
 server.shutdown();report={'engine':a.engine,'checks':rows,'pageerrors':errors,'passed':sum(x['pass'] for x in rows),'total':len(rows)};(out/'navigation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(report,flush=True)
if errors or not rows or any(not r['pass'] for r in rows):sys.exit(1)
