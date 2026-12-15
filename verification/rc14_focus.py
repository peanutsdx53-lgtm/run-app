"""RC14 independent read-only visual review. Synthetic records, no production changes."""
import argparse,json,time,re,traceback
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument('--product',type=Path,required=True);p.add_argument('--out',type=Path,required=True)
p.add_argument('--lang',required=True);p.add_argument('--theme',required=True);p.add_argument('--engine',default='webkit');p.add_argument('--motion',default='reduce')
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()));Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
states=[];issues=[];errors=[]
with sync_playwright() as pw:
 b=getattr(pw,a.engine).launch()
 ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1,color_scheme=a.theme,reduced_motion='reduce' if a.motion=='reduce' else 'no-preference',timezone_id='Asia/Tokyo')
 page=ctx.new_page();page.set_default_timeout(2500);page.on('pageerror',lambda e:errors.append(str(e)))
 q=page.locator
 page.clock.set_fixed_time(__import__('datetime').datetime.fromisoformat('2026-12-13T10:00:00+09:00'))
 def wait(ms=220):page.wait_for_timeout(ms)
 def go(r):page.evaluate('r=>location.hash="#/"+r',r);wait(380)
 def loc(s):return q(s if s.startswith(('.','#','[')) else '[data-'+s+']').filter(visible=True).first
 def c(s,i=0):
  sel=s if s.startswith(('.','#','[')) else '[data-'+s+']'
  el=q(sel).filter(visible=True).nth(i)
  try:el.wait_for(state='visible');el.click(timeout=3000);wait(140);return True
  except Exception as e:issues.append({'action':s,'route':page.url,'error':str(e)[:350]});return False
 def fill(s,v):
  sel=s if s.startswith(('.','#','[')) else '[data-draft="'+s+'"]'
  try:
   el=q(sel).filter(visible=True).first
   if el.evaluate('e=>e.tagName')=='SELECT':el.select_option(str(v))
   else:el.fill(str(v))
   el.blur();wait(80);return True
  except Exception as e:issues.append({'fill':s,'route':page.url,'error':str(e)[:350]});return False
 def center(s):
  try:loc(s).evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})");wait()
  except Exception:pass
 def top():page.evaluate('scrollTo(0,0)');wait()
 def shot(n):
  try:
   wait(180);page.evaluate('document.fonts.ready')
   d=page.evaluate("""()=>{const roots=[document];for(let r of roots)for(let e of r.querySelectorAll('*'))if(e.shadowRoot)roots.push(e.shadowRoot);const all=s=>roots.flatMap(r=>[...r.querySelectorAll(s)]),vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility!='hidden',box=e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)};let h=document.documentElement;return {route:location.hash,lang:h.lang,theme:h.dataset.appTheme,dim:[innerWidth,innerHeight,devicePixelRatio,h.scrollWidth,h.scrollHeight,scrollY],root:getComputedStyle(h).fontSize,font:getComputedStyle(document.body).fontFamily,sw:navigator.serviceWorker?.controller?.scriptURL,titles:all('h1,h2,h3').filter(vis).map(e=>e.innerText.slice(0,100)),og:all('[data-og-id]').map(e=>e.dataset.ogId),controls:all('button,a[href],input,select,textarea,summary').filter(vis).map(e=>({tag:e.localName,text:(e.innerText||e.ariaLabel||e.placeholder||'').trim().slice(0,120),box:box(e),pressed:e.getAttribute('aria-pressed'),disabled:!!e.disabled,clipping:e.scrollWidth-e.clientWidth}))}}""")
   d.update(id=n,errors=errors[:],action_issues=len(issues));
   if n in ('A05','A06','A09','A10','A15'):
    d['selectStyles']=page.evaluate("""()=>[...document.querySelectorAll('.ax-field select')].map(e=>{const s=getComputedStyle(e);return {name:e.name,value:e.value,selected:e.selectedOptions[0]?.textContent,color:s.color,background:s.backgroundColor,fill:s.webkitTextFillColor,colorScheme:s.colorScheme,appearance:s.appearance}})""")
   states.append(d)
   page.screenshot(path=a.out/(n+'.png'),animations='disabled' if a.motion=='reduce' else 'allow',timeout=10000)
   if a.motion!='reduce' and d['og']:
    for i in range(1,5):
     wait(500);page.screenshot(path=a.out/(n+f'-motion{i}.png'),timeout=10000)
   print(n,d['route'],d['titles'][:2],len(d['controls']),flush=True)
  except Exception as e:issues.append({'shot':n,'error':str(e)[:350]})
 def at(r,n):go(r);shot(n)
 def cs(s,n,i=0):
  if c(s,i):shot(n)
 def basic(day='2026-12-13'):
  go('record');run=loc('record-type=run');run.wait_for(state='visible')
  if run.get_attribute('aria-pressed')!='true':assert c('record-type=run')
  assert loc('record-type=run').get_attribute('aria-pressed')=='true'
  assert fill('date',day) and fill('distance','6.00') and fill('minutes',33) and c('manual-gait=RUNNING')
  assert float(loc('[data-draft=distance]').input_value())==6 and float(loc('[data-draft=minutes]').input_value())==33
 def save():
  assert c('open-record-review')
  loc('manual-run-save').wait_for(state='visible',timeout=12000)
  assert c('manual-run-save');page.wait_for_function("location.hash.startsWith('#/result?record=')",timeout=12000)
  q('.rv4-hero').wait_for(state='visible',timeout=12000);wait(350)
 def course():c('rv-grade=FLAT');c('rv-surface-mode=SINGLE');c('rv-surface=paved')
 def attempt(label,fn):
  try:fn()
  except Exception as e:issues.append({'section':label,'error':traceback.format_exc()[-1000:]})

 def select_probe(sel,label):
  el=q(sel).filter(visible=True).first;el.wait_for(state='visible',timeout=12000);el.scroll_into_view_if_needed();wait()
  measure="e=>{const s=getComputedStyle(e);return {value:e.value,selected:e.selectedOptions[0]?.textContent,color:s.color,fill:s.webkitTextFillColor,background:s.backgroundColor,scheme:s.colorScheme,appearance:s.appearance}}"
  before=el.evaluate(measure);el.screenshot(path=a.out/(label+'-original.png'));old=el.get_attribute('style')
  # Temporary style in the disposable test page only, not a product change.
  el.evaluate("(e,theme)=>e.style.setProperty('color-scheme',theme,'important')",a.theme);wait()
  after=el.evaluate(measure);el.screenshot(path=a.out/(label+'-scheme-probe.png'))
  assert before['value']==after['value'] and before['selected']==after['selected']
  el.evaluate("(e,old)=>old===null?e.removeAttribute('style'):e.setAttribute('style',old)",old)
  probes.append(dict(label=label,before=before,after=after))
 probes=[]
 try:
  page.goto(base);q('[data-onboard-next]').wait_for(state='visible',timeout=15000)
  page.evaluate("p=>localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify(p))",dict(language=a.lang,theme=a.theme,textSize='standard',motion=a.motion));page.reload();wait(500)
  page.wait_for_function("window.appBoot?.isReady===true",timeout=15000)
  for action in ['onboard-next','onboard-terms','onboard-privacy','onboard-next','onboard-next','onboard-next','onboard-skip-profile']:assert c(action),action
  basic();save();res=page.evaluate('location.hash.slice(2)');rid=res.split('record=')[-1].split('&')[0];assert rid
  go('annotation?source=manual&record='+rid)
  for ident,label in [('gradeBundle','grade'),('surfaceBundle','surface'),('runWalkBundle','gait'),('stepsBundle','steps')]:
   assert c('ax-field='+ident);select_probe('.ax-field select',label);assert c('ax-back-items')
  go('exploration-tree?source=manual&record='+rid);loc('xv2-runfile-list').wait_for(state='visible',timeout=12000);assert c('xv2-runfile-list')
  select_probe('[data-xv2-runfile-topic]','article')
  q('[data-xv2-runfile-topic]').select_option(index=1);q('[data-rfv2-text]').wait_for(state='visible',timeout=12000);assert fill('[data-rfv2-text]','Synthetic reflection / 次回は？');assert c('rfv2-review') and c('rfv2-save')
  loc('xv2-complete-top').wait_for(state='visible',timeout=12000);q('.xv2-saved-details summary').wait_for(state='visible',timeout=12000)
  if not q('.xv2-saved-details[open]').count():assert c('.xv2-saved-details summary')
  assert c('xv2-note-delete');q('[data-xv2-delete-confirm]').wait_for(state='visible');shot('X15')
  assert c('xv2-dialog-close');q('[data-xv2-delete-confirm]').wait_for(state='detached');assert q('.xv2-note [data-user-authored]').first.inner_text()=='Synthetic reflection / 次回は？'
  assert not errors,errors
 finally:
  (a.out/'states.json').write_text(json.dumps(dict(engine=a.engine,browser=b.version,lang=a.lang,theme=a.theme,states=states,issues=issues,errors=errors,probes=probes),ensure_ascii=False,indent=2))
  b.close();server.shutdown()
