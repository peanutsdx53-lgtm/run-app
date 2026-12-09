"""Real app: measure rendered history/result rail text, without relying on CSS blend support."""
import argparse,json,re,os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(a.candidate.resolve())))
thread=Thread(target=server.serve_forever,daemon=True);thread.start();url=f'http://127.0.0.1:{server.server_port}/'
report={'engine':a.engine,'rows':[],'pageerrors':[]}
def lum(rgb):
 def lin(v):
  v=v/255
  return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
 return sum(lin(v)*w for v,w in zip(rgb,(.2126,.7152,.0722)))
def ratio(a,b):
 x,y=sorted((lum(a)+.05,lum(b)+.05));return y/x
def capture(group,name,drag=False):
 # Capture the real composed rail, then hide glyph paint without changing layout.
 if not drag:
  group.evaluate("g=>g.scrollIntoView({block:'center',inline:'nearest'})")
  group.page.wait_for_timeout(320)
 data=group.evaluate("""g=>{let r=g.getBoundingClientRect();return {ready:g.hasAttribute('data-slide-ready')&&g.hasAttribute('data-slide-indicator'),drag:g.hasAttribute('data-slide-dragging'),labels:[...g.querySelectorAll('.hx-rail-label,.rv4-tab-label')].map(e=>{let b=e.getBoundingClientRect(),s=getComputedStyle(e),btn=e.closest('button');return {label:e.textContent,pressed:btn.getAttribute('aria-pressed'),preview:btn.hasAttribute('data-slide-preview'),ink:s.color,blend:s.mixBlendMode,x:b.left-r.left,y:b.top-r.top,w:b.width,h:b.height,buttonHeight:btn.getBoundingClientRect().height}})}}""")
 def shot():return Image.open(BytesIO(group.screenshot(scale='css',animations='allow'))).convert('RGB')
 before=shot();before.save(a.out/(name+'.png'))
 original=group.evaluate("""g=>[...g.querySelectorAll('.hx-rail-label,.rv4-tab-label')].map(e=>{const old=e.getAttribute('style');e.style.setProperty('-webkit-text-fill-color','transparent','important');return old})""")
 try:
  assert group.evaluate("g=>[...g.querySelectorAll('.hx-rail-label,.rv4-tab-label')].every(e=>getComputedStyle(e).webkitTextFillColor==='rgba(0, 0, 0, 0)')"),'paint mask ineffective'
  bg=shot()
 finally:group.evaluate("""(g,old)=>[...g.querySelectorAll('.hx-rail-label,.rv4-tab-label')].forEach((e,i)=>old[i]===null?e.removeAttribute('style'):e.setAttribute('style',old[i]))""",original)
 assert before.size==bg.size,(name,before.size,bg.size)
 for box in data['labels']:
  vals=[]
  for y in range(max(0,round(box['y'])),min(before.height,round(box['y']+box['h']))):
   for x in range(max(0,round(box['x'])),min(before.width,round(box['x']+box['w']))):
    vals.append(ratio(before.getpixel((x,y)),bg.getpixel((x,y))))
  vals.sort();box['painted_contrast_p98']=round(vals[int((len(vals)-1)*.98)],3) if vals else 0
  # P98 is a stroke visibility check, not a proof of every antialiased pixel.
 report['rows'].append({'name':name,**data})
 print(name,json.dumps(data,ensure_ascii=False),flush=True)
 assert data['labels'] and sum(b['pressed']=='true' for b in data['labels'])==1,name
 assert all(b['blend']=='normal' and b['buttonHeight']>=43.9 and b['painted_contrast_p98']>=4.5 for b in data['labels']),(name,data)
 if drag:assert data['drag'],(name,'real drag not active')
def exercise(group,attr,values,prefix,drag_test=False):
 for value in values:
  btn=group.locator(f'button[{attr}="{value}"]');btn.click()
  expect(btn).to_have_attribute('aria-pressed','true')
  capture(group,prefix+'-'+value)
 if drag_test and group.get_attribute('data-slide-gesture-allowed') is not None:
  current=group.locator(f'button[{attr}="{values[-1]}"]');target=group.locator(f'button[{attr}="{values[0]}"]')
  group.evaluate("g=>g.scrollIntoView({block:'center'})");group.page.wait_for_timeout(250)
  b=current.bounding_box();d=target.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2;xx=d['x']+d['width']/2
  mouse=group.page.mouse;mouse.move(x,y);mouse.down();mouse.move(x+(xx-x)*.65,y,steps=10);group.page.wait_for_timeout(100)
  try:capture(group,prefix+'-drag',True)
  finally:mouse.move(xx,y,steps=4);mouse.up()
  expect(target).to_have_attribute('aria-pressed','true');capture(group,prefix+'-drag-end')
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch()
  cases=[('ja','light',390,'standard','no-preference'),('en','light',390,'standard','no-preference'),('ja','dark',390,'standard','no-preference'),('en','dark',390,'standard','no-preference'),('ja','light',320,'large','reduce'),('en','dark',320,'large','reduce')]
  for lang,theme,width,size,motion in cases:
   name=f'{lang}-{theme}-{width}-{size}'
   c=browser.new_context(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,reduced_motion=motion,service_workers='block')
   c.add_init_script("localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps({'language':lang,'theme':theme,'textSize':size,'motion':'reduce' if motion=='reduce' else 'system'}))+");")
   page=c.new_page();page.on('pageerror',lambda e:report['pageerrors'].append(str(e)))
   page.goto(url+'#/record');expect(page.locator('html')).to_have_attribute('data-app-theme',theme);expect(page.locator('html')).to_have_attribute('lang',lang)
   expect(page.locator('script[src$="app.js?v=20261209.uxv4r7"]')).to_have_count(1)
   page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill('30');page.locator('[data-manual-gait="RUNNING"]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'))
   rid=page.url.split('record=')[1];tabs=page.locator('.rv4-mobile-tabs');expect(tabs).to_be_visible()
   exercise(tabs,'data-tab',['body','fatigue','radar'],name+'-result',width==390)
   page.evaluate('location.hash="#/history"');expect(page.locator('.hx-scope')).to_be_visible()
   period=page.locator('.hx-scope');exercise(period,'data-history-scope',['month','all'],name+'-period',width==390)
   period.locator('[data-history-scope="all"]').click()
   advanced=page.locator('[data-history-advanced]')
   if advanced.get_attribute('aria-expanded')!='true':advanced.click()
   exercise(page.locator('.hx-source-controls'),'data-record-source',['all','MANUAL','GPS_V2'],name+'-source',width==390)
   page.locator('.hx-source-controls [data-record-source="all"]').click()
   exercise(page.locator('.segmented:has([data-record-kind])'),'data-record-kind',['all','rest','run'],name+'-kind',width==390)
   page.locator('.hx-scope [data-history-scope="all"]').click()
   page.locator('.segmented [data-record-kind="run"]').click()
   expect(page.locator('[data-select-id="'+rid+'"]')).to_be_visible()
   assert not report['pageerrors'],report['pageerrors']
   c.close()
  browser.close()
 report['passed']=True
finally:
 server.shutdown();thread.join(timeout=5)
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
