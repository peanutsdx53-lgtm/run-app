"""Browser audit of the RunLoad journey in a disposable, pre-onboarded test profile."""
import argparse,json,re
from contextlib import nullcontext
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect,TimeoutError
from webkit_probe import METER,SNAPSHOT

p=argparse.ArgumentParser()
p.add_argument("--product",type=Path,default=Path('journey-r11'))
p.add_argument("--out",type=Path,required=True)
p.add_argument("--release",default="20261209.uxv4r11")
p.add_argument("--engine",choices=("chromium","webkit"),default="chromium")
p.add_argument("--binary")
p.add_argument("--public",action="store_true")
p.add_argument("--expect-resume",action="store_true")
p.add_argument("--headed",action="store_true")
a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=nullcontext() if a.public else ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()))
d={'release':a.release,'engine':a.engine,'headed':a.headed,'cases':[]}
with server as s,sync_playwright() as pw:
 if s:
  Thread(target=s.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{s.server_port}/' if s else 'https://peanutsdx53-lgtm.github.io/run-app/'
 d['base']=base
 b=getattr(pw,a.engine).launch(headless=not a.headed,**({'executable_path':a.binary} if a.binary else {}))
 try:
  for lang,theme,width,text_size in [('ja','light',390,'standard'),('ja','dark',390,'standard')]:
   case={'language':lang,'theme':theme,'width':width,'text_size':text_size,'screens':{},'errors':[]}
   d['cases'].append(case)
   init='''(()=>{if(sessionStorage.getItem('journey-profile'))return;sessionStorage.setItem('journey-profile','1');
    localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));
    localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:SIZE,motion:MOTION}));
   })()'''.replace('LANG',json.dumps(lang)).replace('THEME',json.dumps(theme)).replace('SIZE',json.dumps(text_size)).replace('MOTION',json.dumps('system' if lang=='ja' else 'reduce'))
   def start_viewport(width,height,mobile):
    context=b.new_context(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile,color_scheme=theme)
    context.add_init_script(init)
    if a.engine=='webkit':context.add_init_script(f"({METER})()")
    view=context.new_page()
    view.set_default_timeout(4500)
    view.on('pageerror',lambda e:case['errors'].append(str(e)))
    view.goto(base)
    expect(view.locator(f'script[src$="app.js?v={a.release}"]')).to_have_count(1)
    expect(view.locator('html')).to_have_attribute('data-app-theme',theme)
    return context,view
    c,page=start_viewport(width,844,True)
   q=page.locator
   def shown(sel):expect(q(sel).first).to_be_visible()
   def click(sel):
    target=q(sel).first
    try:
     target.click()
    except TimeoutError as error:
     if a.engine!='webkit':raise
     diagnostic={'selector':sel,'message':str(error)}
     case.setdefault('click_timeouts',[]).append(diagnostic)
     try:
      diagnostic['snapshot']=page.evaluate(SNAPSHOT,sel)
     except Exception as diagnostic_error:
      diagnostic['diagnostic_error']=str(diagnostic_error)
     print('webkit actionability timeout',json.dumps(diagnostic,ensure_ascii=False),flush=True)
     # Only recover an actionability stall before any pointer action. A real
     # trusted pointer must hit the same visible enabled control at stable
     # coordinates; never force a click, invoke DOM.click, or set open.
     message=str(error)
     if 'waiting for element to be visible, enabled and stable' not in message or 'performing click action' in message or 'click action done' in message:raise
     expect(target).to_be_visible()
     expect(target).to_be_enabled()
     target.evaluate("e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
     def measure():
      return target.evaluate("""e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
        const root=e.getRootNode(),hit=root.elementFromPoint?.(x,y)||document.elementFromPoint(x,y);
        const blocked=e.closest('[inert],[aria-disabled=true]')||e.matches(':disabled');
        return {x,y,w:r.width,h:r.height,hit:!!hit&&e.contains(hit),enabled:!blocked,visible:getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none',viewport:[innerWidth,innerHeight]}}""")
     first=measure()
     page.wait_for_timeout(150)
     second=measure()
     assert first['hit'] and second['hit'] and first['enabled'] and second['enabled'] and second['visible'] and second['w']>0 and second['h']>0 and 0<=second['x']<second['viewport'][0] and 0<=second['y']<second['viewport'][1],(sel,first,second)
     assert all(abs(first[k]-second[k])<=.5 for k in ('x','y','w','h')),(sel,first,second)
     target.evaluate("""e=>{window.__trustedRecovery=null;e.addEventListener('click',event=>{window.__trustedRecovery={trusted:event.isTrusted,hit:e.contains(event.target)}},{capture:true,once:true})}""")
     if page.evaluate("navigator.maxTouchPoints>0"):
      page.touchscreen.tap(second['x'],second['y'])
     else:
      page.mouse.click(second['x'],second['y'])
     observed=page.evaluate('window.__trustedRecovery')
     assert observed=={'trusted':True,'hit':True},(sel,observed)
     diagnostic['trusted_pointer_recovery']={'before':first,'after':second,'event':observed}
     print('webkit trusted pointer recovery',json.dumps(diagnostic['trusted_pointer_recovery']),flush=True)
   def open_experiment():
    experiment=q('[data-experiment]')
    expect(experiment).not_to_have_attribute('open','')
    click('[data-experiment] > summary')
    expect(experiment).to_have_attribute('open','')
   def step(name,sel,clip=True):
    shown(sel)
    observed=q(sel).first.evaluate('e=>({heading:document.querySelector("main h1")?.textContent||"",scroll:window.scrollY,outer:document.documentElement.scrollWidth-innerWidth,top:e.getBoundingClientRect().top})')
    case['screens'][name]=observed
    print(lang,name,observed,flush=True)
    if clip:page.screenshot(path=a.out/f'{lang}-{theme}-{name}.png',animations='disabled',timeout=12000)
   def option(link,ready,act,return_sel):
    click(f'main a[href="#/{link}"]')
    shown(ready)
    act()
    click(return_sel)
    shown('[data-draft=distance]')
    expect(q('[data-draft=distance]')).to_have_value('6')

    assert page.evaluate('innerWidth')==width
    page.goto(base+'#/home')
    shown('.hx-start-primary')
    page.wait_for_function("document.documentElement.lang==='ja' && !document.documentElement.classList.contains('rl-text-large')")
    # Use the same actual manual-entry and save routes as the regression. No mock components or injected CSS.
    ids=[]
    for date,course_name,minutes in [('2026-12-08','川沿いコース','33'),('2026-12-09','公園コース','36')]:
     page.goto(base+'#/home')
     shown('.hx-start-primary')
     start=q('.hx-start-primary').bounding_box()
     page.touchscreen.tap(start['x']+start['width']/2,start['y']+start['height']/2)
     q('[data-draft=date]').fill(date)
     q('[data-draft=distance]').fill('6')
     q('[data-draft=minutes]').fill(minutes)
     click('[data-manual-gait=RUNNING]')
     def course():
      q('[data-draft=courseName]').fill(course_name)
      click('[data-rv-grade=FLAT]')
      click('[data-rv-surface-mode=SINGLE]')
      click('[data-rv-surface=track]')
     option('record-course','[data-draft=courseName]',course,'[data-rv-apply]')
     def notes():
      q('[data-draft=shoeName]').fill('Test shoes')
      q('[data-draft=memo]').fill('向かい風が強かった。')
     option('record-reflection','[data-draft=shoeName]',notes,'[data-apply]')
     click('[data-open-record-review]')
     shown('.rr-hero')
     click('[data-review-jump-scope]')
     shown('#rr-save-scope')
     click('[data-manual-run-save]')
     shown('.rv4-distance strong')
     expect(q('.rv4-distance strong')).to_have_text('6.00')
     rid=page.url.split('record=')[-1].split('&')[0]
     assert rid.startswith('run-v1-')
     ids.append(rid)
    click('.mobile-nav [href="#/history"]')
    click('[data-history-scope=all]')
    expect(q('[data-select-id]')).to_have_count(2)
    expect(q('.mobile-nav [href="#/history"]')).to_be_visible()
    assert q('style[data-runload-button-design]').evaluate('style=>style.sheet.cssRules.length')>0
    assert page.evaluate("Array.from(document.querySelectorAll('link[rel=stylesheet]')).every(l=>l.sheet && l.sheet.cssRules.length>0)")
    page.evaluate('document.fonts.ready')
    page.evaluate('window.scrollTo(0,0)')
    page.wait_for_timeout(200)
    def capture(label):
     page.screenshot(path=a.out/f'ja-{theme}-{label}.png',animations='disabled',timeout=12000)
     page.screenshot(path=a.out/f'ja-{theme}-{label}-full.png',animations='disabled',full_page=True,timeout=12000)
     case['screens'][label]=page.evaluate("""()=>{const r=document.querySelector('#activity-history').shadowRoot;const style=e=>{const s=getComputedStyle(e);return {fontFamily:s.fontFamily,fontSize:s.fontSize,fontWeight:s.fontWeight,lineHeight:s.lineHeight,letterSpacing:s.letterSpacing}};return {route:location.hash,lang:document.documentElement.lang,theme:document.documentElement.dataset.appTheme,rootClass:document.documentElement.className,root:style(document.documentElement),body:style(document.body),title:style(r.querySelector('h1')),row:style(r.querySelector('[data-select-id]')),number:style(r.querySelector('.hx-run-value strong')),nav:style(document.querySelector('.mobile-nav [href="#/history"]')),outer:document.documentElement.scrollWidth-innerWidth,scroll:scrollY,height:document.scrollingElement.scrollHeight,rows:[...r.querySelectorAll('[data-select-id]')].map(e=>e.innerText),selected:r.querySelectorAll('[data-select-id][aria-pressed=true]').length,stylesheets:[...document.querySelectorAll('link[rel=stylesheet]')].map(e=>e.getAttribute('href'))}}""")
     assert case['screens'][label]['outer']==0
    capture('normal')
    target=f'[data-select-id="{ids[-1]}"]'
    click(target)
    expect(q(target)).to_have_attribute('aria-pressed','true')
    shown('.selected-footer')
    page.wait_for_timeout(250)
    capture('selected')
    click('.selected-footer [data-open-record]')
    shown('.rv4-distance strong')
    page.go_back(wait_until='commit')
    expect(q(target)).to_have_attribute('aria-pressed','true')
    case['return_focus']=q('#activity-history').evaluate('e=>e.shadowRoot.activeElement?.hasAttribute("data-open-record")')
    assert not case['errors'],case['errors']

    c.close()
  d['passed']=True
 finally:
  (a.out/'report.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
  b.close()
  if s:s.shutdown()
