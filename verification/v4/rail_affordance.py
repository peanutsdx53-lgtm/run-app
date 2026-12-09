"""Real product: verify one-row category rail, filtering, reset, and article return."""
import argparse,json
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(a.candidate.resolve())))
thread=Thread(target=server.serve_forever,daemon=True);thread.start();url=f'http://127.0.0.1:{server.server_port}/'
report={'engine':a.engine,'cases':[],'errors':[]}
def geometry(rail):
 return rail.evaluate("""g=>{const r=g.getBoundingClientRect(),s=getComputedStyle(g);return {width:g.clientWidth,scrollWidth:g.scrollWidth,left:g.scrollLeft,overflow:s.overflowX,wrap:s.flexWrap,pageWidth:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,buttons:[...g.querySelectorAll('button')].map(b=>{const q=b.getBoundingClientRect(),c=getComputedStyle(b);return {id:b.dataset.xv2Field,label:b.textContent,pressed:b.getAttribute('aria-pressed'),top:q.top-r.top,left:q.left-r.left,right:q.right-r.left,height:q.height,width:q.width,client:b.clientWidth,scroll:b.scrollWidth,whiteSpace:c.whiteSpace,ink:c.color,bg:c.backgroundColor,mark:getComputedStyle(b,'::before').visibility}})}}""")
def luminance(rgb):
 v=[int(x) for x in rgb[rgb.index('(')+1:rgb.index(')')].split(',')[:3]]
 v=[x/255 for x in v];v=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]
 return sum(x*y for x,y in zip(v,(.2126,.7152,.0722)))
def check(g):
 b=g['buttons'];assert len(b)==5 and g['wrap']=='nowrap' and g['overflow']=='auto',g
 assert max(x['top'] for x in b)-min(x['top'] for x in b)<=1,g
 assert max(x['height'] for x in b)-min(x['height'] for x in b)<=1,g
 assert all(x['height']>=43.9 and x['width']>=43.9 and x['scroll']<=x['client']+1 and x['whiteSpace']=='nowrap' for x in b),g
 assert g['pageWidth']<=g['viewport']+1,g
 assert sum(x['pressed']=='true' for x in b)==1,g
 for x in b:
  assert x['mark']==('visible' if x['pressed']=='true' else 'hidden'),x
  z=sorted([luminance(x['ink'])+.05,luminance(x['bg'])+.05]);x['contrast']=round(z[1]/z[0],3);assert x['contrast']>=4.5,x
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch()
  for lang,theme,width,size,motion in [(l,t,w,s,m) for l in ('ja','en') for t in ('light','dark') for w,s,m in [(390,'standard','no-preference'),(320,'large','reduce'),(1280,'standard','no-preference')]]:
   tag=f'{lang}-{theme}-{width}-{size}'
   c=browser.new_context(viewport={'width':width,'height':844},is_mobile=width<800,has_touch=width<800,reduced_motion=motion,service_workers='block')
   c.add_init_script("localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps({'language':lang,'theme':theme,'textSize':size,'motion':'reduce' if motion=='reduce' else 'system'}))+");")
   page=c.new_page();page.on('pageerror',lambda e:report['errors'].append(str(e)))
   page.goto(url+'#/exploration-tree');expect(page.locator('html')).to_have_attribute('data-app-theme',theme);expect(page.locator('.xv2-screen[data-xv2-page="index"]')).to_be_visible()
   expect(page.locator('script[src$="app.js?v=20261209.uxv4r11"]')).to_have_count(1)
   rail=page.locator('.xv2-fields');rail.evaluate("r=>r.scrollIntoView({block:'center'})")
   buttons=rail.locator('button');expect(buttons).to_have_count(5);page.evaluate('document.fonts.ready')
   initial=geometry(rail);check(initial)
   expect(page.locator('[data-xv2-count],.xv2-count')).to_have_count(0)
   controls=page.locator('[data-xv2-field-controls]');prev=controls.locator('[data-xv2-field-scroll="prev"]');nxt=controls.locator('[data-xv2-field-scroll="next"]')
   def cue():
    g=geometry(rail);m=g['scrollWidth']-g['width'];l=max(0,min(m,g['left']))
    expect(controls).to_be_visible() if m>2 else expect(controls).to_be_hidden()
    expect(prev).to_have_attribute('aria-hidden',str(not(m>2 and l>2)).lower())
    expect(nxt).to_have_attribute('aria-hidden',str(not(m>2 and l<m-2)).lower())
    if m>2:
     t=controls.locator('[data-xv2-field-thumb]').evaluate("(e)=>({w:parseFloat(e.style.width),l:parseFloat(e.style.left)})")
     assert abs(t['w']-100*g['width']/g['scrollWidth'])<.5 and abs(t['l']-100*l/g['scrollWidth'])<.5,(g,t)
     for b in (prev,nxt):
      if b.is_visible():
       z=b.bounding_box();assert z['width']>=43.9 and z['height']>=43.9,z
    return g
   cue();page.screenshot(path=a.out/(tag+'-start.png'))
   if initial['scrollWidth']-initial['width']>2:
    for j in range(20):
     if not nxt.is_visible():break
     before=geometry(rail)['left'];nxt.click();page.wait_for_timeout(500);g=cue();assert g['left']>before,(tag,before,g)
     expect(buttons.first).to_have_attribute('aria-pressed','true')
    expect(nxt).to_be_hidden();expect(prev).to_be_visible()
    page.screenshot(path=a.out/(tag+'-end.png'))
    for j in range(20):
     if not prev.is_visible():break
     before=geometry(rail)['left'];prev.focus();prev.press('Enter');page.wait_for_timeout(500);g=cue();assert g['left']<before,(tag,before,g)
    expect(prev).to_be_hidden();expect(nxt).to_be_visible()
    rail.evaluate("r=>r.scrollLeft=(r.scrollWidth-r.clientWidth)/2");page.wait_for_timeout(100);cue()
    rail.evaluate("r=>r.scrollLeft=0");page.wait_for_timeout(100);cue()
   else:
    expect(prev).to_be_hidden();expect(nxt).to_be_hidden()
   baseline=page.locator('[data-xv2-list] [data-xv2-topic]').count();assert baseline>0
   row={'case':tag,'initial':initial,'baseline':baseline,'selections':[]}
   report['cases'].append(row)
   ids=buttons.evaluate_all('bs=>bs.map(b=>b.dataset.xv2Field)')
   for i,id in enumerate(ids):
    btn=buttons.nth(i)
    # Browser-native focus and tap/click expose off-screen controls.
    btn.click()
    expect(btn).to_have_attribute('aria-pressed','true');page.wait_for_timeout(450)
    g=geometry(rail);check(g);sel=g['buttons'][i];assert sel['left']>=-1 or sel['width']>g['width'],g
    assert sel['right']<=g['width']+1 or sel['width']>g['width'],g
    groups=page.locator('[data-xv2-list] .xv2-list-group').evaluate_all('ns=>ns.map(n=>n.dataset.field)')
    count=page.locator('[data-xv2-list] [data-xv2-topic]').count()
    assert count>0 and (not id or groups==[id]),(id,groups,count)
    row['selections'].append({'id':id,'count':count,'geometry':g})
   # Article return must retain category and horizontal scroll position.
   selected=ids[-1];left=geometry(rail)['left']
   page.locator('[data-xv2-list] [data-xv2-topic]').first.click()
   expect(page.locator('.xv2-screen[data-xv2-page="article"]')).to_be_visible()
   page.locator('[data-xv2-back]').click()
   expect(rail.locator('button[aria-pressed="true"]')).to_have_attribute('data-xv2-field',selected)
   page.wait_for_timeout(150)
   cue();restored=geometry(rail);assert abs(restored['left']-left)<=2,(left,restored['left'])
   page.locator('[data-xv2-search]').fill('zzzz-runload-no-match-999');expect(page.locator('[data-xv2-list] [data-xv2-topic]')).to_have_count(0)
   page.locator('[data-xv2-reset]').click();page.wait_for_timeout(450)
   expect(buttons.first).to_have_attribute('aria-pressed','true');expect(page.locator('[data-xv2-search]')).to_have_value('')
   expect(page.locator('[data-xv2-list] [data-xv2-topic]')).to_have_count(baseline)
   cue();reset=geometry(rail);check(reset);assert reset['left']<=1,reset
   # Keyboard activation and focus remain available after reset.
   buttons.last.focus();buttons.last.press('Enter');expect(buttons.last).to_have_attribute('aria-pressed','true');page.wait_for_timeout(450)
   keyboard=geometry(rail);check(keyboard)
   row.update({'restored':restored['left'],'reset':reset['left'],'keyboard':True})
   rail.evaluate("r=>r.scrollIntoView({block:'center'})");page.screenshot(path=a.out/(tag+'.png'))
   print(tag,json.dumps({'width':initial['width'],'railWidth':initial['scrollWidth'],'height':initial['buttons'][0]['height'],'selections':[x['count'] for x in row['selections']],'minimumContrast':min(b['contrast'] for x in row['selections'] for b in x['geometry']['buttons']),'restored':restored['left'],'reset':reset['left'],'keyboard':True,'arrowsAndThumb':True,'articleCountAbsent':True}),flush=True)
   assert not report['errors'],report['errors'];c.close()
  browser.close()
 report['passed']=True
finally:
 server.shutdown();thread.join(timeout=5);(a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
