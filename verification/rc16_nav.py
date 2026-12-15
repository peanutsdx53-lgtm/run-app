"""Compare exact RC15 and RC16 builds. Test fixtures are disposable."""
import argparse,json,datetime,traceback,io,statistics
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from PIL import Image,ImageChops,ImageStat
p=argparse.ArgumentParser()
for key in ['baseline','product','out','engine','lang','theme']:p.add_argument('--'+key,required=True)
a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
servers=[]
def serve(directory):
 s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=directory));Thread(target=s.serve_forever,daemon=True).start();servers.append(s);return f'http://127.0.0.1:{s.server_port}/'
urls={'baseline':serve(a.baseline),'candidate':serve(a.product)}
results=[]
def delta(a,b):
 x=Image.open(io.BytesIO(a)).convert('RGB');y=Image.open(io.BytesIO(b)).convert('RGB')
 return round(statistics.mean(ImageStat.Stat(ImageChops.difference(x,y)).mean),4)
with sync_playwright() as pw:
 browser=getattr(pw,a.engine).launch()
 for width,height,size,mode in [(390,844,'standard','normal'),(320,568,'large','normal'),(430,932,'standard','normal'),(390,844,'standard','forced'),(390,844,'standard','contrast')]:
  case=dict(width=width,height=height,size=size,mode=mode,versions={},checks=[]);results.append(case)
  prefix=f'{width}-{size}-{mode}'
  def check(name,ok,detail=None):
   case['checks'].append(dict(name=name,ok=bool(ok),detail=detail));assert ok,(prefix,name,detail)
  try:
   for version,url in urls.items():
    v=dict(errors=[],nav={},rof={},filters={});case['versions'][version]=v
    context=browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,device_scale_factor=1,color_scheme=a.theme,forced_colors='active' if mode=='forced' else 'none',contrast='more' if mode=='contrast' else 'no-preference',reduced_motion='reduce',timezone_id='Asia/Tokyo')
    prefs=dict(language=a.lang,theme=a.theme,textSize=size,motion='reduce')
    context.add_init_script("(()=>{if(sessionStorage.getItem('rc16-fixture'))return;sessionStorage.setItem('rc16-fixture','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(a.lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps(prefs))+")})()")
    page=context.new_page();page.set_default_timeout(10000);q=page.locator;page.on('pageerror',lambda e:v['errors'].append(str(e)))
    page.clock.set_fixed_time(datetime.datetime.fromisoformat('2026-12-15T09:00:00+09:00'))
    def loc(s):return q(s).filter(visible=True).first
    def click(s):
     el=loc(s);el.wait_for(state='visible');el.click()
    def go(r):
     page.evaluate("r=>location.hash='#/'+r",r);page.wait_for_timeout(350)
    def raw():return page.evaluate("async()=>{const m=await import('./ui/manualRunCanonical.js');const r=await m.readCanonical();if(!r.ok)throw Error('read failed');return r.raw}")
    rail=q('.mobile-nav')
    def rail_state():
     rail.wait_for(state='visible')
     return rail.evaluate("""e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {rect:[r.x,r.y,r.width,r.height].map(x=>Math.round(x*10)/10),bg:s.background,opacity:s.getPropertyValue('--rl-h11-glass-opacity'),blur:s.backdropFilter,visibility:s.visibility,links:[...e.querySelectorAll('.mobile-link')].map(x=>{const b=x.getBoundingClientRect(),h=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {href:x.getAttribute('href'),active:x.classList.contains('is-active'),current:x.getAttribute('aria-current'),box:[b.x,b.y,b.width,b.height].map(x=>Math.round(x*10)/10),hit:!!h&&x.contains(h)}}),width:document.documentElement.scrollWidth}}""")
    try:
     page.goto(url);page.wait_for_function("window.appBoot?.isReady===true")
     expect(q('html')).to_have_attribute('data-app-theme',a.theme);expect(q('html')).to_have_attribute('lang',a.lang)
     expect(q('script[src$="app.js?v=20261215.rc'+('15' if version=='baseline' else '16')+'"]')).to_have_count(1)
     go('record');loc('[data-draft=distance]').fill('6.00');loc('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]');click('[data-open-record-review]');click('[data-manual-run-save]');page.wait_for_function("location.hash.startsWith('#/result?record=')");q('.rv4-hero').wait_for(state='visible')
     rid=page.evaluate("new URLSearchParams(location.hash.split('?')[1]).get('record')");original=raw();assert rid and original
     for route,selector in [('home','.home-v3'),('history','#activity-history'),('record','[data-draft=distance]'),('exploration-tree?source=manual&record='+rid,'[data-xv2-select-run]'),('result?record='+rid,'.rv4-hero'),('settings','[data-settings-v2]')]:
      key=route.split('?')[0];go(route);loc(selector).wait_for(state='visible');page.evaluate('window.scrollTo(0,Math.min(350,document.documentElement.scrollHeight-innerHeight))');page.wait_for_timeout(200)
      info=rail_state();v['nav'][key]=info
      check(version+' '+key+' nav visible and targets',info['visibility']=='visible' and len(info['links'])==5 and all(x['box'][2]>=44 and x['box'][3]>=44 and x['hit'] for x in info['links']),info)
      check(version+' '+key+' width',info['width']<=width+1,info['width'])
      if mode=='normal' and width==390 and key in ('home','history','result','exploration-tree'):
       page.screenshot(path=out/(prefix+'-'+version+'-'+key+'.png'))
      if key=='home':
       # Inject a high-contrast, non-interactive substrate immediately below the real rail.
       # Only the test page is changed, never the product.
       page.evaluate("""()=>{const rail=document.querySelector('.mobile-nav'),r=rail.getBoundingClientRect(),z=Number(getComputedStyle(rail).zIndex);const d=document.createElement('div');d.id='nav-contrast-probe';Object.assign(d.style,{position:'fixed',left:'0',top:Math.max(0,r.top-25)+'px',width:'100vw',height:Math.min(innerHeight,r.height+50)+'px',zIndex:String(Number.isFinite(z)?z-1:49),background:'#000',pointerEvents:'none'});rail.parentNode.insertBefore(d,rail)}""")
       page.wait_for_timeout(180);black=rail.screenshot(path=out/(prefix+'-'+version+'-black.png'))
       page.locator('#nav-contrast-probe').evaluate("e=>e.style.background='#fff'");page.wait_for_timeout(180);white=rail.screenshot(path=out/(prefix+'-'+version+'-white.png'))
       v['substrate_delta']=delta(black,white);page.locator('#nav-contrast-probe').evaluate('e=>e.remove()')
      if key=='exploration-tree':
       click('[data-xv2-select-run]');q('dialog[open][data-xv2-run-picker]').wait_for(state='visible')
       check(version+' modal disables rail',rail.evaluate("e=>getComputedStyle(e).visibility==='hidden'&&getComputedStyle(e).pointerEvents==='none'"))
       click('[data-xv2-dialog-close]');expect(q('dialog[open]')).to_have_count(0);check(version+' rail restored',rail.evaluate("e=>getComputedStyle(e).visibility==='visible'"))
     # Test actual nav routing rather than relying only on hash injection.
     for dest in ('home','record-start','history','exploration-tree','settings'):
      href='#/'+dest
      link=rail.locator('a[href="'+href+'"]')
      if link.count()==0 and dest=='record-start':link=rail.locator('a[href="#/record"]')
      if link.count()==0 and dest=='exploration-tree':link=rail.locator('a[href^="#/exploration"]')
      assert link.count()==1,(dest,rail.inner_html()[:500]);link.click();page.wait_for_timeout(250)
      check(version+' nav click '+dest,page.evaluate('location.hash').startswith(link.get_attribute('href').split('?')[0]),page.url)
     # Final action above the rail on a manual-record subpage; use real hit testing.
     go('record');go('record-rof');loc('[data-rof-v4-root]').wait_for(state='visible')
     if mode=='normal':
      v['rof']=page.evaluate("""()=>{const row=document.querySelector('.rv4-anchor-row'),els=[...row.querySelectorAll('.rv4-anchor')];return {layout:getComputedStyle(row).display,labels:els.map(e=>{const r=e.getBoundingClientRect(),s=e.querySelector('small'),b=s.getBoundingClientRect();return {text:s.innerText,font:getComputedStyle(s).fontSize,rect:[r.x,r.y,r.width,r.height],textRect:[b.x,b.y,b.width,b.height],overflow:s.scrollWidth>s.clientWidth+1}}),rowWidth:row.clientWidth}}""")
      loc('.rv4-anchor-row').scroll_into_view_if_needed();page.screenshot(path=out/(prefix+'-'+version+'-rof.png'))
      before=loc('[data-rof-v4-number]').inner_text();click('[data-rof-v4-anchor="0"]');check(version+' illustration not a rating',loc('[data-rof-v4-number]').inner_text()==before)
      loc('[data-rof-v4-range]').fill('0');expect(loc('[data-rof-v4-number]')).to_have_text('0')
      click('[data-rof-v4-clear]');check(version+' clear distinct from zero',loc('[data-rof-v4-number]').inner_text()!='0')
     end=loc('.rv4-done');end.scroll_into_view_if_needed();page.evaluate('window.scrollTo(0,document.documentElement.scrollHeight)');page.wait_for_timeout(200)
     v['final_action']=end.evaluate("""e=>{const r=e.getBoundingClientRect(),n=document.querySelector('.mobile-nav').getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {top:r.top,bottom:r.bottom,railTop:n.top,hit:!!hit&&e.contains(hit)}}""")
     check(version+' final action reachable',v['final_action']['hit'] and v['final_action']['bottom']<=v['final_action']['railTop']+1,v['final_action'])
     end.click();check(version+' return to record',page.evaluate("location.hash").startswith('#/record'))
     # F-04 observation only: observe how many selected conditions remain in view.
     if mode=='normal':
      go('exploration-tree?source=manual&record='+rid);click('[data-xv2-related-only]');group=loc('[data-xv2-field="A"]');group.click();page.wait_for_timeout(200)
      v['filters']=page.evaluate("""()=>{const r=document.querySelector('.xv2-fields').getBoundingClientRect();return [...document.querySelectorAll('.xv2-fields button[aria-pressed=true]')].map(e=>{const b=e.getBoundingClientRect();return {label:e.innerText,visibleFraction:Math.max(0,Math.min(b.right,r.right)-Math.max(b.left,r.left))/b.width}})}""")
      loc('.xv2-discover').scroll_into_view_if_needed();page.screenshot(path=out/(prefix+'-'+version+'-filters.png'))
      click('[data-xv2-reset]');expect(q('[data-xv2-related-only]')).to_have_attribute('aria-pressed','false');expect(q('[data-xv2-field=""]')).to_have_attribute('aria-pressed','true')
     check(version+' original retained',raw()==original);check(version+' no page errors',not v['errors'],v['errors'])
    finally:context.close()
   b,c=case['versions']['baseline'],case['versions']['candidate']
   for key in b['nav']:
    for field in ('rect','links','width'):check(key+' unchanged '+field,b['nav'][key][field]==c['nav'][key][field],{'baseline':b['nav'][key][field],'candidate':c['nav'][key][field]})
   if mode=='normal':
    check('reduced substrate interference',b['substrate_delta']>0.5 and c['substrate_delta']<=b['substrate_delta']*.5,{'baseline':b['substrate_delta'],'candidate':c['substrate_delta']})
   else:check('accessibility fallback unchanged',all(b['nav'][k]['bg']==c['nav'][k]['bg'] and b['nav'][k]['blur']==c['nav'][k]['blur'] for k in b['nav']))
  except Exception:case['failure']=traceback.format_exc();print(case['failure'],flush=True)
  finally:(out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 browser.close()
for s in servers:s.shutdown()
assert all('failure' not in c for c in results),[(c['width'],c['mode'],c.get('failure','')[-600:]) for c in results]
