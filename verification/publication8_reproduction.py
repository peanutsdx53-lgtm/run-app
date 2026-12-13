"""Publication8 actual application checks. Disposable synthetic profile; no user data."""
import argparse,json,re,traceback
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser()
p.add_argument('--product',type=Path,required=True)
p.add_argument('--out',type=Path,required=True)
p.add_argument('--engine',choices=['chromium','webkit'],required=True)
p.add_argument('--lang',choices=['ja','en'],required=True)
p.add_argument('--theme',choices=['light','dark'],required=True)
p.add_argument('--public-url')
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=None
if a.public_url:
 assert a.public_url=='https://peanutsdx53-lgtm.github.io/run-app/'
 base=a.public_url
else:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()))
 Thread(target=server.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{server.server_port}/'
report={'engine':a.engine,'lang':a.lang,'theme':a.theme,'errors':[],'screens':{},'passed':False}
try:
 with sync_playwright() as pw:
  b=getattr(pw,a.engine).launch()
  c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,color_scheme=a.theme,reduced_motion='reduce')
  c.add_init_script('''(()=>{if(sessionStorage.getItem('publication8-profile'))return;sessionStorage.setItem('publication8-profile','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'reduce'}));})()'''.replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)))
  page=c.new_page();page.set_default_timeout(15000);q=page.locator
  page.on('pageerror',lambda e:report['errors'].append(str(e)))
  def shown(sel):expect(q(sel).first).to_be_visible()
  def click(sel):q(sel).first.tap()
  def go(route,sel):
   page.goto(base+'#/'+route);page.wait_for_function('window.appBoot?.isReady===true',timeout=20000);shown(sel)
  def capture(label,sel):
   shown(sel)
   page.evaluate('''async()=>{window.scrollTo(0,0);await document.fonts.ready;const root=document.querySelector('#practice-surface')?.shadowRoot;const imgs=[...document.querySelectorAll('main img'),...(root?[...root.querySelectorAll('img')]:[])];imgs.forEach(e=>e.loading='eager');await Promise.all(imgs.map(e=>e.decode().catch(()=>{})))}''')
   page.wait_for_timeout(200)
   v=q(sel).first.evaluate('''root=>{const main=document.querySelector('#app .app-shell>.main-frame>.main-content'),frame=main.parentElement,shadow=root.shadowRoot||root,css=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {text:e.innerText,box:[r.x,r.y,r.width,r.height],color:s.color,background:s.backgroundColor,image:s.backgroundImage,border:s.borderRadius,borderWidth:s.borderTopWidth,weight:s.fontWeight,size:s.fontSize,gap:s.gap}};let nodes={};for(const key of ['.s2-panel','.s2-preference','.pr-week','#editPanel','#reviewPanel','#guideList button[data-guide]','.cp-panel','.cp-check','#cp-print','[data-consultation-pdf]','.cp-preview-panel']){let e=shadow.querySelector(key);if(e&&e.getClientRects().length)nodes[key]=css(e)}return {viewport:innerWidth,width:document.documentElement.scrollWidth,rootFont:getComputedStyle(document.documentElement).fontSize,nav:!!document.querySelector('.mobile-nav:not([hidden])'),main:css(main),frame:css(frame),root:css(root),nodes}}''')
   report['screens'][label]=v
   page.screenshot(path=a.out/f'{label}.png',animations='disabled',full_page=True)
   assert v['width']==v['viewport']==390 and v['nav'],v
   print(label,'PASS',flush=True)
  try:
   go('settings','[data-settings-v2]')
   expect(q('html')).to_have_attribute('data-app-theme',a.theme)
   expect(q('.s2-panel')).to_have_count(5)
   expect(q('.s2-preference')).to_have_count(4)
   capture('settings','[data-settings-v2]')
   other='dark' if a.theme=='light' else 'light'
   click('[data-settings-theme='+other+']');expect(q('html')).to_have_attribute('data-app-theme',other)
   page.reload();shown('[data-settings-v2]');expect(q('html')).to_have_attribute('data-app-theme',other)
   click('[data-settings-theme='+a.theme+']')
   click('[data-settings-item=profile]>summary');q('#s3-nickname').fill('PUBLICATION8_TEST')
   click('[data-settings-profile-form] button[type=submit]')
   page.reload();shown('[data-settings-v2]');click('[data-settings-item=profile]>summary');expect(q('#s3-nickname')).to_have_value('PUBLICATION8_TEST')
   capture('settings-profile','[data-settings-v2]')
   go('practice','#practice-surface')
   expect(q('#week [data-day]')).to_have_count(7)
   click('#week [data-day="0"]');q('#kind').select_option('run');q('#runKm').fill('6');q('#runMin').fill('33');q('#effort').select_option('talk_easy');q('#terrain').select_option('flat');click('#save')
   page.wait_for_function('''()=>{const x=JSON.parse(localStorage.getItem('running-app-v2-practice-weeks-v1')||'null');return x?.weeks?.some(w=>w.days[0].type==='run'&&w.days[0].runKm===6&&w.days[0].runMin===33)}''')
   raw=page.evaluate("localStorage.getItem('running-app-v2-practice-weeks-v1')")
   page.reload();shown('#practice-surface');click('#week [data-day="0"]');expect(q('#runKm')).to_have_value('6');expect(q('#runMin')).to_have_value('33')
   capture('practice-plan','#practice-surface')
   click('.pr-review-more>summary')
   for sel in ['#distributionReview>summary','#historyReview>summary','#energyDetails>summary']:
    shown(sel);assert q(sel).bounding_box()['height']>=44,sel
   capture('practice-expanded','#practice-surface')
   click('#guideNav');shown('#guideList button[data-guide]');capture('guide-warm','#practice-surface')
   for cat in ['warm','strength']:
    if cat=='strength':click('#guideCategories [data-cat=strength]');capture('guide-strength','#practice-surface')
    ids=q('#guideList button[data-guide]').evaluate_all('els=>els.map(e=>e.dataset.guide)')
    assert len(ids)==(2 if cat=='warm' else 3),ids
    for id in ids:
     sel='#guideList [data-guide='+id+']'
     dims=q(sel).evaluate('e=>{const s=getComputedStyle(e);return {height:e.getBoundingClientRect().height,radius:s.borderRadius,top:s.borderTopWidth}}')
     assert dims['height']>=44 and dims['radius']=='0px' and dims['top']=='0px',dims
     click(sel);shown('#guideDetail');capture('guide-'+id,'#practice-surface');click('#guideBackTop');shown(sel)
   assert page.evaluate("localStorage.getItem('running-app-v2-practice-weeks-v1')")==raw
   go('home','.hx-start-primary');click('.hx-start-primary')
   q('[data-draft=date]').fill('2026-12-10');q('[data-draft=distance]').fill('6');q('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]')
   click('main a[href="#/record-course"]');q('[data-draft=courseName]').fill('PUBLICATION8_PRIVATE_COURSE');click('[data-rv-grade=FLAT]');click('[data-rv-surface-mode=SINGLE]');click('[data-rv-surface=track]');click('[data-rv-apply]')
   click('[data-open-record-review]');shown('.rr-hero');click('[data-review-jump-scope]');shown('#rr-save-scope');click('[data-manual-run-save]');shown('.rv4-distance strong');expect(q('.rv4-distance strong')).to_have_text('6.00')
   go('consultation','#consultation-root')
   expect(q('[data-share=notes]')).not_to_be_checked()
   q('#cp-purpose').fill('PUBLICATION8_PRIVATE_NOTE')
   capture('consultation-edit','#consultation-root')
   click('[data-switch=preview]');shown('#cp-print')
   def snapshot():
    return page.evaluate('''async()=>JSON.stringify((await import('./ui/consultationPdf.js')).consultationPdfSnapshot(document.querySelector('#consultation-root')))''')
   snap=snapshot();assert 'PUBLICATION8_PRIVATE' not in snap and '6.00' in snap,snap
   capture('consultation-preview','#consultation-root')
   assert q('#cp-print').bounding_box()['width']==q('[data-consultation-pdf]').bounding_box()['width']
   page.evaluate('''()=>{window.__printCalls=0;window.__printEvents=[];window.print=()=>{window.__printCalls++};document.addEventListener('click',e=>{if(e.target.closest('#cp-print'))window.__printEvents.push({trusted:e.isTrusted,disabled:e.target.closest('#cp-print').disabled})},true);return null}''')
   assert page.evaluate('window.__printCalls')==0
   click('#cp-print')
   page.wait_for_timeout(500)
   report['printTrace']=page.evaluate('''()=>({calls:window.__printCalls,events:window.__printEvents,disabled:document.querySelector('#cp-print').disabled})''')
   print('printTrace',report['printTrace'],flush=True)
   assert report['printTrace']['calls']==1 and len(report['printTrace']['events'])==1 and report['printTrace']['events'][0]['trusted'],report['printTrace']
   click('[data-consultation-pdf]');expect(q('[data-consultation-pdf-output] a')).to_have_attribute('href',re.compile('^blob:'),timeout=45000)
   pdf=page.evaluate('''async()=>{const b=new Uint8Array(await(await fetch(document.querySelector('[data-consultation-pdf-output] a').href)).arrayBuffer());return {header:String.fromCharCode(...b.slice(0,8)),bytes:b.length}}''')
   assert pdf['header'].startswith('%PDF-') and pdf['bytes']>1000,pdf
   report['pdf']=pdf
   click('[data-switch=edit]');q('[data-share=notes]').check();click('[data-switch=preview]');assert 'PUBLICATION8_PRIVATE_NOTE' in snapshot()
   capture('consultation-selected','#consultation-root')
   assert not report['errors'],report['errors'];report['passed']=True
  except Exception:
   report['traceback']=traceback.format_exc();print(report['traceback'],flush=True)
   page.screenshot(path=a.out/'failure.png',animations='disabled',full_page=True)
  finally:c.close();b.close()
finally:
 if server:server.shutdown()
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
raise SystemExit(0 if report['passed'] else 1)
