import sys,subprocess,os,time,datetime,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,functools
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=sys.argv[1]))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)+'/index.html'
out=Path(sys.argv[2]);out.mkdir()
note='入力を維持\nuntouched <b>test</b>'
key='running-app-v2-life-condition-v1'
ik='running-app-v2-condition-insights-v1'
def case(lang,theme,width):
 ctx=b.new_context(viewport=dict(width=width,height=844),timezone_id='Asia/Tokyo',locale='ja-JP')
 p=ctx.new_page();p.set_default_timeout(25000)
 n=lang+theme+str(width);err=[]
 p.on('pageerror',lambda e:err.append(str(e)))
 p.on('framenavigated',lambda f:print(n, f.url,flush=True))
 p.goto(url);p.wait_for_selector('[data-onboard-next]')
 p.evaluate("async()=>{await navigator.serviceWorker.ready}");p.wait_for_function("!!navigator.serviceWorker.controller")
 pref=dict(language=lang,theme=theme,textSize='standard',motion='system')
 p.evaluate("p=>localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify(p))",pref);p.reload()
 for s in ['next','terms','privacy','next','next','next','skip-profile']:p.locator('[data-onboard-'+s+']').click()
 p.wait_for_selector('[data-condition-open]');p.locator('[data-condition-open]').click();p.locator('[data-sleep-mode=duration]').click()
 p.locator('[name=durationHours]').fill('7');p.locator('[name=durationMinutes]').fill('30');p.locator('[name=dailyChoices]').first.click();p.locator('[data-condition-form] [type=submit]').click()
 p.wait_for_function('k=>!!localStorage.getItem(k)',arg=key)
 orig=p.evaluate("k=>localStorage.getItem(k)",key);p.evaluate("location.hash='#/condition'")
 t=p.locator('[data-cj-note]');t.fill(note);t.focus();t.evaluate('e=>e.setSelectionRange(1,4)')
 q=ctx.new_page();q.goto(url);q.wait_for_selector('[data-condition-open]');q.bring_to_front();p.bring_to_front();p.wait_for_timeout(450)
 assert t.input_value()==note
 def check(s):
  p.wait_for_timeout(380)
  v=p.evaluate("""()=>{const m=document.querySelector('.cj-message'),r=m?.getBoundingClientRect();return [document.documentElement.lang,document.documentElement.dataset.appTheme,document.documentElement.scrollWidth,m?.innerText,r?.y,r?.bottom,document.querySelector('.mobile-link')?.getBoundingClientRect().top,[...document.querySelectorAll('[data-cj-unsaved] textarea')].map(t=>t.value),document.querySelector('[data-cj-note]')?.value]}""")
  p.screenshot(path=str(out/(n+s+'.png')));(out/(n+s+'.json')).write_text(json.dumps([v,err],ensure_ascii=False));print(n,s,v,err,flush=True)
  assert v[:3]==[lang,theme,width] and not err
  return v
 check('focus')
 p.evaluate("""()=>{window.origSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='running-app-v2-condition-insights-v1')throw new DOMException('full','QuotaExceededError');return origSet.call(this,k,v)}}""")
 save=p.locator('[data-cj-save-insight]');save.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})");save.click()
 v=check('rejected');assert t.input_value()==note and v[3] and 0<=v[4]<v[5]<=844 and not p.evaluate("k=>localStorage.getItem(k)",ik)
 p.evaluate("()=>{Storage.prototype.setItem=window.origSet;delete window.origSet}");save.click();v=check('retry')
 assert t.input_value()=='' and p.evaluate("k=>localStorage.getItem(k)",key)==orig
 a=p.evaluate("k=>JSON.parse(localStorage.getItem(k))",ik);assert len(a['entries'])==1 and a['entries'][0]['text']==note
 t.fill(note);q.evaluate("k=>{const d=JSON.parse(localStorage.getItem(k));d[0].sleepMinutes=481;localStorage.setItem(k,JSON.stringify(d))}",key)
 p.bring_to_front();p.wait_for_timeout(400)
 if t.input_value():save.click()
 v=check('race');assert v[7]==[note] and v[8]=='' and p.evaluate("k=>JSON.parse(localStorage.getItem(k))",ik)==a
 q.close()
 def go(route,selector):
  p.evaluate("k=>{location.hash='#/'+k}",route)
  p.wait_for_selector(selector)
  p.wait_for_timeout(340)
 def shot(k):
  p.wait_for_timeout(160)
  p.screenshot(path=str(out/(n+k+'.png')))
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth') and not err,(n,k,err)
 go('record','[data-draft=distance]')
 for field,value in [('distance','6.0'),('minutes','33')]:
  p.locator('[data-draft='+field+']').first.fill(value)
 p.locator('[data-manual-gait=RUNNING]').first.click()
 p.locator('[data-open-record-review]').first.click()
 p.locator('[data-manual-run-save]').first.click()
 p.wait_for_function("location.hash.startsWith('#/result?record=')")
 p.wait_for_selector('.rv4-hero')
 shot('run')
 go('record-reflection','[data-map-view=sole]')
 p.locator('[data-map-view=sole]').click()
 marker='1 regions 部位 1 region'
 p.locator('#cx-memo').fill(marker)
 for i,(index,count) in enumerate([(None,0),(0,1),(1,2),(1,1),(0,0)]):
  if index!=None:
   if not p.locator('[data-picker-id]:visible').count():p.locator('[data-picker-toggle]').click()
   p.locator('[data-picker-id]:visible').nth(index).click()
  p.wait_for_timeout(220)
  expected=str(count)+' '+('部位' if lang=='ja' else ('region' if count==1 else 'regions'))
  assert p.locator('.cx-chosen-count').text_content().strip()==expected
  assert p.locator('#cx-memo').input_value()==marker
  if i==1:shot('sole')
 go('consultation','[data-mode-button=period]')
 p.locator('[data-mode-button=period]').click()
 assert not p.locator('[data-share=notes]').is_checked()
 p.locator('[data-switch=preview]').click()
 p.locator('#cp-show-full').click()
 p.wait_for_timeout(850)
 snap="""async()=>{const mod=await import('./ui/consultationPdf.js');return mod.consultationPdfSnapshot(document.querySelector('#consultation-root'))}"""
 initial=p.evaluate(snap)
 assert len(initial)>0
 count=p.locator('[data-metric1-val]').first.text_content().strip()
 caption=p.locator('[data-trend-caption]').first.text_content().strip()
 snapText=json.dumps(initial,ensure_ascii=False)
 print(n,'period',count,caption,flush=True)
 if lang=='en':
  assert count=='1 activity' and caption.startswith('Showing 1 activity (')
  assert '1 activities' not in snapText and '1 activity' in snapText and caption in snapText
 else:
  assert count=='1 回' and caption.startswith('1件中1件')
 
 zoom=p.locator('.cp-zoom')
 assert zoom.bounding_box()['y']>=0
 shot('fit')
 zoom.click()
 stack=p.locator('#cp-report')
 assert stack.evaluate('e=>e.scrollWidth>=794 && e.scrollWidth>e.clientWidth && e.scrollLeft===0')
 assert p.evaluate(snap)==initial
 shot('large')
 stack.evaluate('e=>e.scrollLeft=10000')
 assert stack.evaluate('e=>e.scrollLeft>0 && Math.abs(e.scrollWidth-e.clientWidth-e.scrollLeft)<2')
 shot('edge')
 zoom.click()
 assert p.evaluate(snap)==initial
 assert stack.evaluate('e=>e.scrollLeft===0 && e.scrollWidth<=e.clientWidth+3')
 p.locator('[data-switch=edit]').click()
 assert not p.locator('[data-share=notes]').is_checked()
 for lesson in ['activity-types','pace-basics','slope-body','speed-motion']:
  go('learning?lesson='+lesson,'[data-context-help="'+lesson+'"]')
  s=p.locator('.lc-article details>summary').first
  s.click()
  assert s.evaluate('e=>e.parentElement.open')
  if lesson=='slope-body':
   p.locator('[data-lc-select=kind]').select_option('0')
   assert p.locator('[data-lc-select=kind]').input_value()=='0'
  shot(lesson)
  s.click()
  assert not s.evaluate('e=>e.parentElement.open')
 for target in ['measurement','gps-review','gps-rof','dynamic-result']:
  go(target,'.gd-return' if target=='dynamic-result' else '[data-gps-publication]')
  assert not p.locator('[data-gps-live-page]').count()
  if target=='dynamic-result':
   assert p.locator('.gd-return a').first.get_attribute('href')=='#/history'
  else:assert p.locator('.gps-publication-action').get_attribute('href')=='#/record'
  shot(target)
 assert not err,err
 print('PASS',n,'draft, retry, changed origin, review, count, preview, learning, unavailable routes',flush=True)
 ctx.close()
lang,theme,engine=sys.argv[3].split('-')
with sync_playwright() as pw:
 b=getattr(pw,engine).launch(headless=True);print(engine,b.version)
 for width in [390,320,430]:case(lang,theme,width)
 b.close()
server.shutdown()
