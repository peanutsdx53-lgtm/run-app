"""Real settings UI: native purpose select, unbroken units and profile persistence."""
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
key='running-app-v2-user-profile-v1'
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch()
  for lang,theme,width,size in [(l,t,w,s) for l in ('ja','en') for t in ('light','dark') for w,s in [(390,'standard'),(320,'large'),(1280,'standard')]]:
   tag=f'{lang}-{theme}-{width}-{size}'
   c=browser.new_context(viewport={'width':width,'height':844},is_mobile=width<800,has_touch=width<800,service_workers='block',reduced_motion='reduce')
   c.add_init_script("localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps({'language':lang,'theme':theme,'textSize':size,'motion':'reduce'}))+");")
   page=c.new_page();page.on('pageerror',lambda e:report['errors'].append(str(e)))
   page.goto(url+'#/settings');expect(page.locator('html')).to_have_attribute('data-app-theme',theme)
   expect(page.locator('script[src$="app.js?v=20261209.uxv4r9"]')).to_have_count(1)
   item=page.locator('[data-settings-item="profile"]')
   if item.get_attribute('open') is None:item.locator('summary').click()
   sel=page.locator('#s4-purpose');expect(sel).to_be_visible()
   assert sel.evaluate("s=>s.parentElement.classList.contains('s3-field') && !s.closest('.s4-purpose-select')"),tag
   assert sel.locator('option').evaluate_all('a=>a.map(o=>o.value)')==['','health','record','learn','other']
   geo=page.locator('.s3-profile-form').evaluate("""f=>{const s=f.querySelector('#s4-purpose'),a=f.querySelector('#s3-age'),b=s.getBoundingClientRect(),u=a.getBoundingClientRect();const cs=getComputedStyle(s);return {width:b.width,height:b.height,ageWidth:u.width,border:cs.borderTopWidth,appearance:cs.appearance,page:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,units:[...f.querySelectorAll('.s3-measure')].map(e=>{const n=e.querySelector('input'),t=e.querySelector('span'),r=e.getBoundingClientRect(),i=n.getBoundingClientRect(),z=t.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(t);return {unit:t.textContent,wrap:getComputedStyle(t).whiteSpace,lines:range.getClientRects().length,inside:z.right<=r.right+1&&z.left>=r.left-1,nonOverlap:i.right<=z.left+1,inputWidth:i.width}})}}""")
   assert geo['height']>=44 and abs(geo['width']-geo['ageWidth'])<=1 and geo['border']!='0px' and geo['appearance']!='none' and geo['page']<=geo['viewport']+1,geo
   assert all(u['wrap']=='nowrap' and u['lines']==1 and u['inside'] and u['nonOverlap'] and u['inputWidth']>=44 for u in geo['units']),geo
   assert [u['unit'] for u in geo['units']]==['cm','kg'],geo
   for v in ['health','record','learn','other','']:sel.select_option(v);expect(sel).to_have_value(v)
   sel.select_option('learn');page.locator('#s3-nickname').fill('Test Runner');page.locator('#s3-height').fill('170.5');page.locator('#s3-weight').fill('60.5');page.locator('#s3-age').select_option('18-29')
   page.locator('[data-settings-profile-form] button[type=submit]').click()
   expected={'nickname':'Test Runner','purpose':'learn','heightCm':170.5,'weightKg':60.5,'ageBand':'18-29'}
   assert page.evaluate("(k)=>JSON.parse(localStorage.getItem(k))",key)==expected
   page.reload();item=page.locator('[data-settings-item="profile"]')
   if item.get_attribute('open') is None:item.locator('summary').click()
   expect(page.locator('#s4-purpose')).to_have_value('learn');expect(page.locator('#s3-height')).to_have_value('170.5');expect(page.locator('#s3-weight')).to_have_value('60.5')
   page.locator('#s4-purpose').scroll_into_view_if_needed();page.screenshot(path=a.out/(tag+'.png'))
   report['cases'].append({'case':tag,'geometry':geo,'saved':True,'reloaded':True});print(tag,json.dumps(geo),flush=True)
   assert not report['errors'],report['errors'];c.close()
  browser.close()
 report['passed']=True
finally:
 server.shutdown();thread.join(timeout=5);(a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
