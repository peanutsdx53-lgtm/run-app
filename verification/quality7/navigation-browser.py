"""Normal HTTP browser integration; disposable data, no real GPS or OS claims."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import argparse,json,traceback,sys,re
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
def material(group,label):
 # Real measured indicator, not a screenshot approximation or a synthetic style probe.
 d=group.evaluate("""g=>{const transparent=c=>c==='transparent'||c==='rgba(0, 0, 0, 0)';const items=[...g.children].filter(e=>e.matches('a,button')&&!e.disabled&&e.getAttribute('aria-disabled')!=='true'&&e.getClientRects().length);const active=items.filter(e=>e.matches('[aria-current="page"],[aria-pressed="true"],[aria-selected="true"]'));const surface=g.querySelector(':scope > [data-slide-surface]'),pseudo=getComputedStyle(g,'::before'),p=surface?getComputedStyle(surface):pseudo,r=g.getBoundingClientRect(),a=active[0]?.getBoundingClientRect();const m=p.transform==='none'?null:new DOMMatrixReadOnly(p.transform);const b=active[0]?getComputedStyle(active[0]):null;const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});const lum=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--rl-theme-canvas').trim();ctx.fillRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].slice(0,3).map(v=>{const x=v/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)};const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};const track=getComputedStyle(g).backgroundColor;return {track,fillContrast:cr(p.backgroundColor,track),edgeContrast:cr(p.borderTopColor,track),textContrast:b?cr(b.color,p.backgroundColor):0,selectedWeight:b?.fontWeight,minTarget:Math.min(...items.map(e=>e.getBoundingClientRect().height)),ready:g.hasAttribute('data-slide-ready')&&g.hasAttribute('data-slide-indicator'),active:active.length,items:items.length,fills:items.map(e=>getComputedStyle(e).backgroundColor),transparent:items.every(e=>transparent(getComputedStyle(e).backgroundColor)),indicator:p.backgroundColor,surfaceKind:surface?'element':'pseudo',noDuplicate:!surface||pseudo.content==='none'||pseudo.display==='none',targetX:g.style.getPropertyValue('--slide-x'),computedTransform:p.transform,transitionDuration:p.transitionDuration,transitionProperty:p.transitionProperty,indicatorVisible:p.display!=='none'&&p.content!=='none'&&!transparent(p.backgroundColor)&&parseFloat(p.width)>0&&parseFloat(p.height)>0,alignment:a&&m?Math.abs(r.left+m.m41+parseFloat(p.width)/2-(a.left+a.width/2)):null,selectedDecoration:b?.textDecorationLine,selectedBackground:b?.backgroundColor};}""")
 check(label+' exactly one selection',d['active']==1,d)
 if d['ready']:
  check(label+' sole visible sliding surface',d['transparent'] and d['indicatorVisible'] and d['noDuplicate'] and d['alignment'] is not None and d['alignment']<=4 and 'underline' not in (d['selectedDecoration'] or '') and int(d['selectedWeight'])>=700,d)
  check(label+' separated track and selection colors',d['fillContrast']>=1.18 and d['edgeContrast']>=3 and d['textContrast']>=4.5,d)
 else:
  check(label+' solid fallback selection',d['selectedBackground'] not in ['transparent','rgba(0, 0, 0, 0)',None],d)
 return d['ready']
def drag(page,start,end):
 b=start.bounding_box();t=end.bounding_box();assert b and t
 x=b['x']+b['width']/2;y=b['y']+b['height']/2;xx=t['x']+t['width']/2
 page.mouse.move(x,y);page.wait_for_timeout(20);page.mouse.down()
 for i in range(1,13):
  page.mouse.move(x+(xx-x)*i/12,y);page.wait_for_timeout(15)
 page.mouse.up()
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
     check(label+' material readiness at standard width',width!=390 or ready)
     material(nav,label+' mobile rail')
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
      # All five primary routes must be valid gesture origins and destinations.
      # Use real mouse pointer events in both engines, rather than assigning hashes
      # to simulate the navigation being tested.
      check(label+' mobile links disable native HTML dragging',nav.evaluate("g=>[...g.querySelectorAll('a.mobile-link')].every(a=>a.draggable===false)"))
      check(label+' native dragstart is cancelled even without a live gesture',nav.evaluate("g=>!g.querySelector('a.mobile-link').dispatchEvent(new Event('dragstart',{bubbles:true,cancelable:true}))"))
      primary=['#/home','#/record-start','#/history','#/exploration-tree','#/settings']
      def link(route):return nav.locator(f'a[href="{route}"]')
      for origin in primary:
       for destination in primary:
        if origin==destination:continue
        if page.evaluate('location.hash')!=origin:
         link(origin).tap();wait_route(page,origin)
        check(label+' origin allowed '+origin+' -> '+destination,nav.get_attribute('data-slide-gesture-allowed') is not None)
        page.evaluate("""()=>{window.__directedTrace=[];if(window.__directedTraceHandler)for(const type of ['pointerdown','pointermove','pointerup','pointercancel','pointerleave','lostpointercapture','dragstart','click','hashchange'])window.removeEventListener(type,window.__directedTraceHandler,true);window.__directedTraceHandler=e=>{const g=document.querySelector('.mobile-nav');if(window.__directedTrace.length<120)window.__directedTrace.push({type:e.type,x:e.clientX,y:e.clientY,target:e.target.closest?.('a')?.getAttribute('href'),dragging:g?.hasAttribute('data-slide-dragging'),preview:g?.querySelector('[data-slide-preview]')?.getAttribute('href'),allowed:g?.hasAttribute('data-slide-gesture-allowed'),hash:location.hash});};for(const type of ['pointerdown','pointermove','pointerup','pointercancel','pointerleave','lostpointercapture','dragstart','click','hashchange'])window.addEventListener(type,window.__directedTraceHandler,true);}""")
        drag(page,link(origin),link(destination))
        try:wait_route(page,destination)
        except Exception:
         print('DIRECTED_DRAG_DIAGNOSTIC',label,origin,destination,page.evaluate('window.__directedTrace'),flush=True);raise
        check(label+' directed drag '+origin+' -> '+destination,link(destination).get_attribute('aria-current')=='page')
      if a.engine=='chromium':
       # Real emulated touch pointer sequence from every primary origin.
       cdp=c.new_cdp_session(page)
       try:
        for i,origin in enumerate(primary):
         destination=primary[(i+1)%len(primary)]
         if page.evaluate('location.hash')!=origin:link(origin).tap();wait_route(page,origin)
         b=link(origin).bounding_box();d=link(destination).bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2;xx=d['x']+d['width']/2
         cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
         for step in range(1,11):
          cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(xx-x)*step/10,'y':y}]});page.wait_for_timeout(20)
         cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});wait_route(page,destination)
         check(label+' touch origin '+origin+' -> '+destination,link(destination).get_attribute('aria-current')=='page')
       finally:cdp.detach()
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
    page.wait_for_timeout(300)
    if width==390:
     check(label+' practice material ready',material(plan.locator('..'),label+' practice'))
     page.evaluate('location.hash="#/consultation"');cp=page.locator('.cp-mobile-switch');cp.wait_for(state='visible',timeout=10000);page.wait_for_timeout(300)
     edit=cp.locator('button[data-switch="edit"]');preview=cp.locator('button[data-switch="preview"]')
     # Record actual computed positions during the real click, without changing
     # the existing 300ms final-position gate. A timer-only snap is not a pass.
     preview.evaluate("""e=>{const g=e.parentElement,s=g.querySelector('[data-slide-surface]');window.__cpMotion=[];let start=performance.now();const sample=()=>{const c=getComputedStyle(s),m=new DOMMatrixReadOnly(c.transform==='none'?'matrix(1,0,0,1,0,0)':c.transform);window.__cpMotion.push({elapsed:performance.now()-start,x:m.m41,animating:s.hasAttribute('data-slide-animating'),target:parseFloat(g.style.getPropertyValue('--slide-x'))});};sample();e.addEventListener('click',()=>{start=performance.now();sample();let id=setInterval(sample,12);setTimeout(()=>{clearInterval(id);sample()},280);},{once:true});}""")
     preview.click();page.wait_for_timeout(300)
     trace=page.evaluate('window.__cpMotion');(out/(label+'-consultation-motion.json')).write_text(json.dumps(trace,ensure_ascii=False,indent=2))
     if motion=='standard':
      first,last=trace[0]['x'],trace[-1]['target'];lo,hi=sorted([first,last]);check(label+' consultation interpolates before final position',any(lo+2<q['x']<hi-2 and q['animating'] for q in trace),trace)
     else:check(label+' consultation respects reduced motion',all(not q['animating'] for q in trace),trace)
     check(label+' consultation animation completes',not cp.locator('[data-slide-surface]').get_attribute('data-slide-animating')=='' and not page.evaluate("document.querySelector('.cp-mobile-switch [data-slide-surface]').hasAttribute('data-slide-animating')"))
     check(label+' consultation preview tap',preview.get_attribute('aria-pressed')=='true')
     check(label+' consultation redundant checkmarks removed',page.evaluate("()=>[...document.querySelectorAll('.cp-mode-button.active,.cp-mobile-switch button.active')].every(e=>!getComputedStyle(e,'::after').content.includes('✓'))"))
     check(label+' consultation material ready',material(cp,label+' consultation'))
     check(label+' consultation actual decorative surface',cp.locator(':scope > [data-slide-surface][aria-hidden="true"]').count()==1)
     drag(page,preview,edit);page.wait_for_timeout(300);check(label+' consultation drag edit',edit.get_attribute('aria-pressed')=='true')
     page.evaluate('location.hash="#/record"');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill('30');page.locator('[data-manual-gait="RUNNING"]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));tabs=page.locator('.rv4-mobile-tabs');tabs.wait_for(state='visible',timeout=15000);page.wait_for_timeout(300)
     orientation=page.locator('.rv4-view-tabs');orientation.scroll_into_view_if_needed();page.wait_for_timeout(300)
     front=orientation.locator('[data-view="front"]');back=orientation.locator('[data-view="back"]');sole=orientation.locator('[data-view="sole"]')
     front.click();page.wait_for_timeout(300)
     check(label+' anatomy direction uses widened rail',orientation.evaluate("g=>g.getBoundingClientRect().width/g.closest('.rv4-body').getBoundingClientRect().width>=.75&&[...g.querySelectorAll('button')].every(b=>b.getBoundingClientRect().height>=49.5)"))
     check(label+' anatomy direction material ready',material(orientation,label+' anatomy front'))
     drag(page,front,back);page.wait_for_timeout(300);check(label+' anatomy back drag',back.get_attribute('aria-pressed')=='true')
     check(label+' anatomy back material ready',material(orientation,label+' anatomy back'))
     drag(page,back,sole);page.wait_for_timeout(300);check(label+' anatomy sole drag',sole.get_attribute('aria-pressed')=='true')
     check(label+' anatomy sole material ready',material(orientation,label+' anatomy sole'))
     drag(page,sole,front);page.wait_for_timeout(300);check(label+' anatomy front drag',front.get_attribute('aria-pressed')=='true')
     page.screenshot(path=str(out/(label+'-anatomy-rail.png')),full_page=False)
     fatigue=tabs.locator('[data-tab="fatigue"]');radar=tabs.locator('[data-tab="radar"]');fatigue.click();page.wait_for_timeout(300);check(label+' result fatigue tap',fatigue.get_attribute('aria-pressed')=='true')
     check(label+' result material ready',material(tabs,label+' result'))
     drag(page,fatigue,radar);page.wait_for_timeout(300);check(label+' result drag comparison',radar.get_attribute('aria-pressed')=='true')
     # Actual saved record: exercise all three exclusive history filters.
     page.evaluate('location.hash="#/history"');wait_route(page,'#/history')
     advanced=page.locator('[data-history-advanced]')
     if advanced.get_attribute('aria-expanded')!='true':advanced.click()
     period=page.locator('.hx-scope');source=page.locator('.hx-source-controls');kind=page.locator('.segmented:has([data-record-kind])')
     def switch_filter(group,attr,origin,destination):
      old=group.locator(f'button[{attr}="{origin}"]');new=group.locator(f'button[{attr}="{destination}"]');old.click();old.scroll_into_view_if_needed();page.wait_for_timeout(300)
      check(label+' '+attr+' ready',material(group,label+' '+attr+' initial'))
      drag(page,old,new);page.wait_for_timeout(300)
      check(label+' '+attr+' drag '+destination,new.get_attribute('aria-pressed')=='true')
      check(label+' '+attr+' selected material',material(group,label+' '+attr+' selected'))
     switch_filter(period,'data-history-scope','month','all')
     search=page.locator('#hx-search');search.fill('__no_matching_course__')
     switch_filter(source,'data-record-source','all','MANUAL')
     check(label+' search text retained on source change',search.input_value()=='__no_matching_course__')
     search.fill('')
     check(label+' saved manual record retained',page.locator('.timeline .entry').count()==1)
     switch_filter(source,'data-record-source','MANUAL','GPS_V2')
     check(label+' GPS filter excludes manual record',page.locator('.timeline .entry').count()==0)
     switch_filter(source,'data-record-source','GPS_V2','all')
     switch_filter(kind,'data-record-kind','all','rest')
     check(label+' rest filter excludes run',page.locator('.timeline .entry').count()==0)
     switch_filter(kind,'data-record-kind','rest','run')
     check(label+' run filter restores saved record',page.locator('.timeline .entry').count()==1)
     check(label+' filter disclosure remains open',advanced.get_attribute('aria-expanded')=='true')
     period.scroll_into_view_if_needed();page.screenshot(path=str(out/(label+'-history-rails.png')),full_page=False)
     page.evaluate('location.hash="#/practice"');page.wait_for_selector('#practice-surface');page.wait_for_timeout(300)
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
