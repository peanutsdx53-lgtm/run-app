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
 try:
  page.goto(base);q('[data-onboard-next]').wait_for(state='visible',timeout=15000)
  page.evaluate("p=>localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify(p))",dict(language=a.lang,theme=a.theme,textSize='standard',motion=a.motion));page.reload();wait(500)
  page.wait_for_function("window.appBoot?.isReady===true",timeout=15000)
  try:page.wait_for_function('!!navigator.serviceWorker.controller',timeout=12000)
  except Exception:issues.append({'sw':'controller absent'})
  shot('I01');cs('onboard-next','I02');c('onboard-terms');cs('onboard-privacy','I03')
  for i in range(4,7):cs('onboard-next','I0'+str(i))
  c('onboard-skip-profile');wait();shot('H01');cs('home-guide-toggle','H02');c('home-guide-toggle');cs('home-edit','H03');cs('home-preview','H04');c('home-edit')
  for r,n in [('history','Y01'),('condition','C01'),('consultation','Q01'),('exploration-tree','X01'),('result','R00'),('record-start','S01'),('measurement','G01'),('gps-review','G02'),('gps-rof','G03'),('dynamic-result','G04'),('body-part-detail','G05'),('record-more','M01'),('record-review','V00'),('record','E01')]:at(r,n)
  fill('distance',-1);shot('E06');cs('open-record-review','E02');basic('2026-12-06');go('record-course');course();c('rv-apply');go('record-rof');c('rof-v4-anchor="0"');c('rof-v4-phase=after');c('rof-v4-anchor="2"');c('.rv4-done');save();shot('R01');cs('tab=radar','R02')
  go('record');cs('record-type=rest','E03');fill('date','2026-12-13');cs('open-record-review','V01');assert c('rest-day-save');wait(650);at('home','H05');at('history','Y02')
  basic('2026-12-11');save();shot('R03');cs('tab=fatigue','R04')
  basic();shot('E04');at('record-course','K01');cs('rv-grade=SUMMARY','K02');cs('rv-grade=SECTIONS','K03');c('rv-grade=FLAT');cs('rv-surface-mode=MIXED','K04');c('rv-surface=paved');cs('rv-surface=track','K05');course();fill('courseName','River 01');shot('K06');c('course-save');c('rv-apply')
  at('record-rof','F01');cs('rof-v4-anchor="0"','F02');c('rof-v4-phase=after');cs('rof-v4-anchor="2"','F03');assert loc('rof-v4-clear').is_disabled();shot('F04');c('.rv4-done')
  at('record-compare','W01');cs('g4-format=RUN_WALK','W02');c('g4-format=CONTINUOUS_RUN');fill('steps',5500);cs('g4-source=DEVICE_MEASURED','W03');c('g4-apply')
  at('record-environment','N01');fill('temperatureC',0);fill('environmentNote','風向きが変わった。Wind changed. '*10);c('e4-weather=SUN');cs('e4-flag=WIND','N02');c('e4-done')
  at('record-reflection','L01');cs('map-view=back','L02');cs('map-view=sole','L03');cs('picker-toggle','L04');c('picker-id');fill('memo','川沿いで歩幅を意識した。River loop. '*10);shot('L05');c('apply')
  at('record','E05');assert c('open-record-review');loc('manual-run-save').wait_for(state='visible',timeout=12000);shot('V02');center('[data-manual-run-save]');shot('V03');assert c('manual-run-save');page.wait_for_function("location.hash.startsWith('#/result?record=')",timeout=12000);q('.rv4-hero').wait_for(state='visible',timeout=12000);shot('R05')
  res=page.evaluate('location.hash.slice(2)')
  assert res.startswith('result?record='),res
  rid=res.split('record=')[-1].split('&')[0];assert rid and res.startswith('result?record='),res
  page.reload();q('.rv4-hero').wait_for(state='visible',timeout=12000);shot('R06')
  def home():
   at('home','H06');cs('achievement-open','H07');c('home-close');cs('condition-open','C02');c('sleep-mode=duration');fill('[name=durationHours]',7);fill('[name=durationMinutes]',30);c('[name=dailyChoices]');cs('[data-condition-form] [type=submit]','H08')
   at('condition','C03');c('cj-range="30"');shot('C04');fill('[data-cj-note]','朝は風が弱かった。');c('cj-save-insight');shot('C05');cs('cj-create-intent','C06')
  attempt('home and conditions',home)
  def result():
   at('record-start','S02');at(res,'R07');cs('view=back','R08');c('view=sole');cs('label-toggle','R09');cs('tab=fatigue','R10');cs('tab=radar','R11')
   v=q('[data-compare-select] option').last.get_attribute('value') if q('[data-compare-select] option').count() else None
   if v:fill('[data-compare-select]',v);top();shot('R12')
   cs('.rv4-export-menu summary','R13');c('.rv4-export-menu summary')
   at(res+'&report=1','B01');cs('ra-tab=fatigue','B02');cs('ra-tab=notes','B03');center('[data-og-report-article]');shot('B04');cs('.ra-note-help summary','B05')
  attempt('results and record file',result)
  def history():
   at('history','Y03')
   if q('[data-detail-back]:visible').count():cs('detail-back','Y04')
   cs('calendar-toggle','Y05');c('calendar-toggle');cs('history-advanced','Y06');c('history-advanced');fill('[id=hx-search]','zzz');shot('Y07');fill('[id=hx-search]','');c('history-scope=all');shot('Y08');cs('select-id','Y09');go('history');
   if q('[data-detail-back]:visible').count():c('detail-back')
   cs('.h10-run','Y10')
  attempt('history',history)
  def annotation():
   at('annotation?source=manual&record='+rid,'A01')
   for i,k in enumerate('bodyObservation shoeName courseName gradeBundle surfaceBundle temperatureC environmentNote runWalkBundle stepsBundle memo'.split()):
    cs('ax-field='+k,'A%02d'%(i+2))
    if k!='memo':c('ax-back-items')
   cs('[data-ax-form] summary','A12');fill('[data-ax-form] textarea','次は風向きも確認。');cs('ax-save','A13');at('annotation','A14');go('annotation?source=manual&record='+rid);c('ax-field=stepsBundle');c('ax-save');center('[data-ax-save]');shot('A15')
  attempt('annotation',annotation)
  def explore():
   r='exploration-tree?source=manual&record='+rid;at(r,'X02');cs('xv2-select-run','X03');go('home');go(r);cs('xv2-related-only','X04')
   cs('xv2-field=A','X16');fill('[data-xv2-search]','zz__no_article__zz');shot('X17');c('xv2-reset');shot('X18');cs('xv2-topic','X05');cs('v2-supplement','X06');c('xv2-back');cs('v2-open-runfile','X07');fill('[data-rfv2-text]','前半にペースを上げた。次回はどうか。');shot('X08');cs('rfv2-review','X09');cs('rfv2-save','X10');cs('xv2-complete-top','X11');cs('xv2-runfile-list','X12');cs('xv2-clear-run','X13')
   go('home');go(r);loc('xv2-runfile-list').wait_for(state='visible',timeout=12000);assert c('xv2-runfile-list');q('[data-xv2-runfile-topic]').wait_for(state='visible');q('[data-xv2-runfile-topic]').select_option(index=1);q('[data-rfv2-text]').wait_for(state='visible',timeout=12000);assert fill('[data-rfv2-text]','次回は？');assert c('rfv2-review') and c('rfv2-save');loc('xv2-complete-top').wait_for(state='visible',timeout=12000);assert q('[data-xv2-complete-article]').count()==0;shot('X14')
   assert c('xv2-complete-top');loc('xv2-runfile-list').wait_for(state='visible');assert c('xv2-runfile-list');q('.xv2-saved-details summary').wait_for(state='visible');
   if not q('.xv2-saved-details[open]').count():assert c('.xv2-saved-details summary')
   assert c('xv2-note-delete');q('[data-xv2-delete-confirm]').wait_for(state='visible');shot('X15')
  attempt('explore',explore)
  def rest():
   for i,k in enumerate(['','?lesson=activity-types','?lesson=pace-basics','?lesson=slope-body','?lesson=speed-motion']):at('learning'+k,'T0'+str(i+1))
   go('learning?lesson=slope-body');assert c('.lc-article details summary');assert q('.lc-article details[open]').count();shot('T06')
   at('practice','P01');fill('[id=kind]','run');shot('P02');fill('[id=kind]','rest');shot('P03');cs('#save','P04');cs('#guideNav','P05');cs('[data-guide]','P06')
   at('consultation','Q02');cs('mode-button=period','Q03');c('share=notes');cs('switch=preview','Q04');cs('#cp-show-full','Q05')
   basic('2026-12-10');at('record-rof','F05');c('rof-v4-phase=before');assert fill('[data-rof-v4-range]',0);shot('F06');c('rof-v4-phase=after');assert fill('[data-rof-v4-range]',5);shot('F07');cs('rof-v4-clear','F08');assert fill('[data-rof-v4-range]',5);c('.rv4-done');go('record-course');course();c('rv-apply');go('record');save();shot('R14');cs('tab=fatigue','R15')
   at('course','D01')
   page.evaluate("""()=>{let k='running-app-v2-course-presets-v1',a=JSON.parse(localStorage[k]||'null');if(!a?.records?.length)return;while(a.records.length<50){let b=structuredClone(a.records[0]);b.id='course-v1-'+crypto.randomUUID();b.data.courseName='River '+String(a.records.length+1).padStart(2,'0')+' 川沿いの周回コース';a.records.push(b)}localStorage[k]=JSON.stringify(a)}""")
   for r,prefix in [('record-course','K'),('course','D')]:
    go('home');go(r);shot(prefix+'10');cs('course-open=pick',prefix+'11');fill('[open] [data-course-search]','49');shot(prefix+'12');cs('[open] [data-course-use]',prefix+'13');cs('course-open=manage',prefix+'14');cs('[open] [data-course-delete]',prefix+'15');c('course-cancel-delete');c('[open] [data-course-close]');cs('course-save',prefix+'16')
  attempt('learning, practice, sharing, course',rest)
  def settings():
   at('settings','Z01')
   for i,t in enumerate('profile location backup legal delete install guide about'.split()):
    sel='[data-settings-item='+t+'] summary';c(sel);center(sel);shot('Z%02d'%(2+i))
    if t=='guide':cs('.og-manual-open','Z10');cs('.og-topic','Z11');cs('.og-topic-back','Z15');c('.og-detail-close')
    c(sel)
   c('[data-settings-item=legal] summary');cs('legal-open=terms','Z12');c('legal-dismiss');cs('legal-open=privacy','Z14');c('legal-dismiss');go('home');go('settings');cs('settings-text=large','Z13')
  attempt('settings',settings)
 except Exception:issues.append({'fatal':traceback.format_exc()})
 finally:
  (a.out/'states.json').write_text(json.dumps(dict(engine=a.engine,browser=b.version,lang=a.lang,theme=a.theme,motion=a.motion,states=states,issues=issues,errors=errors),ensure_ascii=False,indent=2))
  b.close();server.shutdown()
