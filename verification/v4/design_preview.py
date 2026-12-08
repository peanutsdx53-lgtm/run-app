"""Focused V4 actual-app comparison. Not a release gate or a full audit."""
import argparse, json, re, threading
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
p=argparse.ArgumentParser()
p.add_argument('--candidate',type=Path,required=True)
p.add_argument('--out',type=Path,required=True)
p.add_argument('--theme',choices=['light','dark'],required=True)
p.add_argument('--variant',choices=['current','candidate','A','B'],required=True)
p.add_argument('--lang',default='ja',choices=['ja','en'])
p.add_argument('--engine',choices=['chromium','webkit'],default='chromium')
p.add_argument('--focused',action='store_true')
p.add_argument('--result-focus',action='store_true')
p.add_argument('--exploration-focus',action='store_true')
p.add_argument('--material-focus',action='store_true')
p.add_argument('--run-cards-focus',action='store_true')
p.add_argument('--journal-focus',action='store_true')
p.add_argument('--record-name-focus',action='store_true')
a=p.parse_args()
root=a.candidate.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(root),**kw)
 def log_message(self,*args):pass
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
here=Path(__file__).parent
report={'theme':a.theme,'variant':a.variant,'lang':a.lang,'metrics':[],'errors':[]}
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch(headless=True)
  ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,locale=a.lang,color_scheme=a.theme,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',service_workers='allow')
  page=ctx.new_page();page.set_default_timeout(10000)
  ctx.route(re.compile(r'^https?://(?!'+re.escape(urlsplit(base).netloc)+r'(?:/|$))'),lambda r:r.abort())
  page.on('pageerror',lambda e:report['errors'].append(str(e)))
  def go(route):
   target=base+'#/'+route;old=page.url
   if old!=target:page.evaluate('window.__visualOldMain=document.querySelector("main")') if old.startswith(base) else None
   page.goto(target,wait_until='load',timeout=30000)
   if old.startswith(base) and old!=target:page.wait_for_function('!window.__visualOldMain || !window.__visualOldMain.isConnected',timeout=10000)
   expect(page.locator('main.main-content')).to_be_visible();page.wait_for_function('''()=>{const m=document.querySelector('main.main-content');if(!m)return false;const read=r=>Boolean((r.innerText||r.textContent||'').trim())||[...r.querySelectorAll('*')].some(e=>e.shadowRoot&&read(e.shadowRoot));return read(m)}''');page.wait_for_timeout(70);assert page.url==target,(page.url,target)
  page.goto(base+'#/home',wait_until='load');expect(page.locator('.onboard-dialog')).to_be_visible();page.locator('[data-onboard-language="'+a.lang+'"]').click();page.screenshot(path=str(out/'onboard-0.png'));page.locator('[data-onboard-next]').click();page.screenshot(path=str(out/'onboard-1.png'));page.locator('[data-onboard-terms]').check();page.locator('[data-onboard-privacy]').check();page.locator('[data-onboard-next]').click();page.screenshot(path=str(out/'onboard-2.png'));page.locator('[data-onboard-next]').click();page.screenshot(path=str(out/'onboard-6.png'));page.locator('[data-onboard-next]').click();page.screenshot(path=str(out/'onboard-7.png'));page.locator('[data-onboard-skip-profile]').click();expect(page.locator('.onboard-dialog')).to_have_count(0);page.wait_for_function('document.documentElement.lang === '+json.dumps(a.lang));page.wait_for_function('navigator.serviceWorker.controller?.state === "activated"',timeout=60000)

  go('settings')
  theme_button=page.locator('[data-settings-theme="'+a.theme+'"]')
  if not theme_button.is_visible():
   page.locator('details.s2-item').filter(has=theme_button).locator(':scope > summary').click()
  expect(theme_button).to_be_visible()
  theme_button.click()
  page.wait_for_function("(t)=>document.documentElement.dataset.appTheme===t",arg=a.theme)
  ids=[]
  for mins in ['32.5','30']:
   go('record');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill(mins);page.locator('[data-manual-gait="RUNNING"]').click()
   if a.journal_focus and mins=='30':
    go('record-rof')
    page.locator('[data-rof-v4-phase="before"]').click()
    page.locator('[data-rof-v4-range]').press('Home')
    page.locator('[data-rof-v4-range]').press('ArrowRight');page.locator('[data-rof-v4-range]').press('ArrowRight')
    expect(page.locator('[data-rof-v4-number]')).to_have_text('2')
    page.locator('[data-rof-v4-phase="after"]').click()
    page.locator('[data-rof-v4-range]').press('End')
    for _ in range(5):page.locator('[data-rof-v4-range]').press('ArrowLeft')
    expect(page.locator('[data-rof-v4-number]')).to_have_text('5')
    go('record-environment')
    page.locator('[data-draft="temperatureC"]').fill('12')
    page.locator('[data-draft="environmentNote"]').fill('向かい風が強かった。')
    page.locator('[data-e4-weather="SUN"]').click();page.locator('[data-e4-flag="WIND"]').click();page.locator('[data-e4-commit]').click()
    go('record')
   page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));expect(page.locator('.rv4-distance strong')).to_be_visible();ids.append(page.url.split('record=')[1])

  def apply_preview():
   if a.variant not in ('A','B'):return
   page.evaluate("(v)=>document.documentElement.dataset.v4Preview=v",a.variant)
   if not page.locator('style[data-v4-preview]').count():
    page.evaluate("(css)=>{const s=document.createElement('style');s.dataset.v4Preview='';s.textContent=css;document.head.append(s)}",(here/'palette.css').read_text())
   page.evaluate("""([v,css])=>{for(const e of document.querySelectorAll('*'))if(e.shadowRoot){e.dataset.v4Preview=v;const s=document.createElement('style');s.textContent=css;e.shadowRoot.append(s)}}""",[a.variant,(here/'shadow.css').read_text()])
  targets={'home':'home','result':'result?record='+ids[-1],'history':'history','record':'record','exploration':'exploration-tree','settings':'settings'}
  if a.focused:targets={k:v for k,v in targets.items() if k in ('home','history')}
  if a.result_focus:targets={'result':'result?record='+ids[-1]}
  if a.exploration_focus or a.run_cards_focus or a.journal_focus or a.record_name_focus:targets={}
  if a.material_focus:targets={'home':'home','history':'history','record':'record','record-method':'record-start','course':'record-course'}
  for name,route in targets.items():
   go(route)
   if name=='history':page.locator('[data-history-scope="all"]').click()
   if name=='exploration':
    page.locator('[data-xv2-select-run]').first.click()
    page.locator('[data-xv2-run-index]').first.click()
   apply_preview()
   if name=='home':
    expect(page.locator('.hx-latest-fig strong')).to_have_count(3)
    for w,scale in [(390,100),(320,100),(320,200),(390,200),(430,100)]:
     page.set_viewport_size({'width':w,'height':844})
     page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
     page.wait_for_timeout(80)
     data=page.locator('.hx-latest-fig').evaluate("""el=>{const b=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height,width:r.width}};return {outer:b(el),metrics:[...el.children].map(e=>({box:b(e),value:b(e.querySelector('strong')),unit:e.querySelector('em')?b(e.querySelector('em')):null,text:e.innerText,client:e.clientWidth,scroll:e.scrollWidth})),documentWidth:document.documentElement.scrollWidth,viewport:innerWidth}}""")
     data.update({'w':w,'scale':scale});report['metrics'].append(data)
     if a.variant!='current':
      assert len(data['metrics'])==3
      for m in data['metrics']:
       assert m['scroll']<=m['client']+2,(w,scale,m)
       if m['unit']:assert abs(m['value']['bottom']-m['unit']['bottom'])<10,(w,scale,m)
      if w==390 and scale==100:
       vals=[m['value']['top'] for m in data['metrics']]
       assert max(vals)-min(vals)<2,(w,scale,vals)
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate('document.documentElement.style.fontSize="100%"')
    page.locator('.hx-latest').scroll_into_view_if_needed()
   page.wait_for_timeout(150)
   page.screenshot(path=str(out/(name+'.png')),animations='disabled',full_page=False)
   if name=='home':page.locator('.hx-latest').screenshot(path=str(out/'home-metrics.png'),animations='disabled')
  if a.journal_focus:
   go('home')
   link=page.locator('.hx-reflection-card a[href*="record='+ids[-1]+'&report=1"]').first
   expect(link).to_be_attached();link.click()
   journal=page.locator('[data-unified-reflection]');expect(journal).to_be_visible()
   expect(journal.locator('.ra-cover-facts>div')).to_have_count(3)
   rail=journal.locator('.ra-tabs')
   expect(rail).to_have_attribute('data-slide-gesture-allowed','')
   first=rail.locator('[data-ra-tab="record"]');last=rail.locator('[data-ra-tab="notes"]')
   p1=first.bounding_box();p2=last.bounding_box()
   page.mouse.move(p1['x']+p1['width']/2,p1['y']+p1['height']/2)
   page.mouse.down()
   page.mouse.move(p2['x']+p2['width']/2,p2['y']+p2['height']/2,steps=12)
   page.mouse.up()
   expect(last).to_have_attribute('aria-pressed','true')
   expect(journal.locator('[data-ra-panel="notes"]')).to_be_visible()
   first.click();expect(first).to_have_attribute('aria-pressed','true')
   page.emulate_media(reduced_motion='reduce')
   last.focus();last.press('Enter');expect(last).to_have_attribute('aria-pressed','true')
   page.emulate_media(reduced_motion='no-preference')
   report['journal_navigation']='drag, click, keyboard with reduced motion'

   expect(journal.locator('.ra-condition-grid')).to_have_count(2)
   expect(journal.locator('[data-ra-panel="record"]')).to_contain_text('12 °C')
   expect(journal.locator('[data-ra-panel="notes"]')).to_contain_text('向かい風が強かった。')
   expect(journal.locator('[data-ra-panel="notes"]')).not_to_contain_text('【本人申告の環境選択】')
   expect(journal.locator('.ra-fatigue-0 .ra-score strong')).to_have_text('2')
   expect(journal.locator('.ra-fatigue-1 .ra-score strong')).to_have_text('5')
   for tab in ['record','fatigue','notes']:
    page.locator('[data-ra-tab="'+tab+'"]').click()
    expect(page.locator('[data-ra-panel="'+tab+'"]')).to_be_visible()
    expect(page.locator('[data-ra-panel]:not([hidden])')).to_have_count(1)
    page.screenshot(path=str(out/('journal-warm-'+tab+'.png')),animations='disabled')

   for w,scale in [(390,100),(320,100),(320,200),(430,100),(768,100)]:
    page.set_viewport_size({'width':w,'height':844});page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
    for tab in ['record','fatigue','notes']:
     page.locator('[data-ra-tab="'+tab+'"]').click()
     data=journal.evaluate("""e=>({width:e.clientWidth,scroll:e.scrollWidth,items:[...e.querySelectorAll('.ra-cover-facts dd,.ra-tabs button')].map(n=>({w:n.clientWidth,s:n.scrollWidth}))})""")
     report.setdefault('journal',[]).append({'w':w,'scale':scale,'tab':tab,**data})
     assert data['scroll']<=data['width']+2 and all(n['s']<=n['w']+2 for n in data['items']),(w,scale,tab,data)
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   # Unanswered must not be plotted as 0; verify the real renderer for 0,5,10 and missing.
   result=page.evaluate("""async()=>{const m=await import('./ui/runArticle.js');const out=[];for(const pair of [[0,5],[10,0],[null,5],[5,null],[null,null],[5,5]]){const d=document.createElement('div');d.innerHTML=m.fatigueReflectionMarkup(...pair,document.documentElement.lang);out.push({pair,dots:d.querySelectorAll('.ra-scale-dot').length,change:d.querySelector('.ra-change strong').textContent,unanswered:d.querySelectorAll('.ra-unanswered').length});}return out}""")
   assert all(r['dots']==sum(v is not None for v in r['pair']) and r['unanswered']==sum(v is None for v in r['pair']) for r in result),result
   report['fatigue_cases']=result
   report['example']='Actual UI-saved synthetic run with 2/5 ROF and weather note; no test-only DOM substitution'
   go('history');page.locator('[data-history-scope="all"]').click();expect(page.locator('[data-select-id]')).to_have_count(2)
  if a.run_cards_focus:
   go('history');page.locator('[data-history-scope="all"]').click()
   row=page.locator('[data-select-id="'+ids[-1]+'"]')
   expect(row.locator('.hx-run-metric')).to_have_count(3)
   expect(row.locator('time')).to_have_count(1)
   expect(row.locator('.hx-entry-month')).to_have_count(0)
   row.click();expect(row).to_have_attribute('aria-pressed','true')
   search=page.locator('#hx-search')
   search.fill('2026-12-01');expect(row).to_have_attribute('aria-pressed','true')
   expect(page.locator('[data-open-record]')).to_be_visible()
   search.fill('not-a-run-123');expect(row).to_have_count(0);expect(page.locator('[data-open-record]')).to_have_count(0)
   expect(page.locator('[data-history-selected]')).to_have_attribute('data-history-selected','false')
   search.fill('');expect(row).to_have_attribute('aria-pressed','false')
   for w,scale in [(390,100),(320,100),(320,200),(430,100),(768,100),(1280,100)]:
    page.set_viewport_size({'width':w,'height':844});page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
    page.wait_for_timeout(90)
    data=row.evaluate("""e=>({width:e.clientWidth,scroll:e.scrollWidth,values:[...e.querySelectorAll('.hx-run-value')].map(n=>({width:n.clientWidth,scroll:n.scrollWidth,txt:n.innerText}))})""")
    report.setdefault('history_cards',[]).append({'w':w,'scale':scale,**data})
    assert data['scroll']<=data['width']+2 and all(v['scroll']<=v['width']+2 for v in data['values']),(w,scale,data)
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   row.screenshot(path=str(out/'history-card.png'));row.click();row.screenshot(path=str(out/'history-card-selected.png'))
   go('exploration-tree')
   context=page.locator('.xv2-context')
   expect(context.locator('.xv2-run-metric')).to_have_count(3)
   context.screenshot(path=str(out/'exploration-context.png'))
   page.locator('[data-xv2-select-run]').click()
   chooser=page.locator('[data-xv2-run-index]').first
   expect(chooser.locator('.xv2-run-metric')).to_have_count(3)
   for w,scale in [(390,100),(320,100),(320,200),(430,100)]:
    page.set_viewport_size({'width':w,'height':844});page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
    page.wait_for_timeout(90)
    data=chooser.evaluate("""e=>({width:e.clientWidth,scroll:e.scrollWidth,card:getComputedStyle(e.querySelector('.xv2-run-card')).display,metrics:getComputedStyle(e.querySelector('.xv2-run-metrics')).display,values:[...e.querySelectorAll('.xv2-run-value')].map(n=>({width:n.clientWidth,scroll:n.scrollWidth,display:getComputedStyle(n).display}))})""")
    report.setdefault('chooser_cards',[]).append({'w':w,'scale':scale,**data})
    assert data['card']=='grid' and data['metrics']=='flex' and data['scroll']<=data['width']+2 and all(v['scroll']<=v['width']+2 and v['display']=='flex' for v in data['values']),(w,scale,data)
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   page.locator('.rfv2-dialog').screenshot(path=str(out/'exploration-chooser.png'))
   chooser.click();expect(context.locator('.xv2-run-metric')).to_have_count(3)
   for w,scale in [(390,100),(320,100),(320,200),(430,100),(768,100),(1280,100)]:
    page.set_viewport_size({'width':w,'height':844});page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
    page.wait_for_timeout(90)
    data=context.evaluate("""e=>({width:e.clientWidth,scroll:e.scrollWidth,values:[...e.querySelectorAll('.xv2-run-value')].map(n=>({width:n.clientWidth,scroll:n.scrollWidth,txt:n.innerText}))})""")
    report.setdefault('exploration_cards',[]).append({'w':w,'scale':scale,**data})
    assert data['scroll']<=data['width']+2 and all(v['scroll']<=v['width']+2 for v in data['values']),(w,scale,data)
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   page.locator('[data-xv2-clear-run]').click()
   expect(context.locator('.xv2-run-card')).to_have_count(0)
   report['run_card_actions']='history match retains selection; nonmatch clears; no stale result action; exploration choose/clear'
  if a.material_focus:
   report['material']=[]
   targets2=[('home','.hx-latest'),('history','.hero'),('record','.rv-manual-grid>.rv-primary'),('record-course','.rv-course-flow>.rv-course-setup')]
   for route,selector in targets2:
    go(route)
    panel=page.locator(selector).first
    expect(panel).to_be_visible()
    for w,scale in [(390,100),(320,100),(320,200),(1280,100)]:
     page.set_viewport_size({'width':w,'height':844})
     page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
     page.wait_for_timeout(100)
     data=panel.evaluate("""e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();return {bg:s.backgroundColor,radius:parseFloat(s.borderTopLeftRadius),width:e.clientWidth,scroll:e.scrollWidth,rect:{left:b.left,right:b.right},viewport:innerWidth}}""")
     report['material'].append({'route':route,'w':w,'scale':scale,**data})
     assert data['radius']>=19,(route,w,scale,data)
     assert data['bg']==('rgb(248, 250, 252)' if a.theme=='light' else 'rgb(32, 49, 66)'),(route,w,scale,data)
     assert data['scroll']<=data['width']+2,(route,w,scale,data)
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate('document.documentElement.style.fontSize="100%"')
    panel.screenshot(path=str(out/('material-'+route+'.png')),animations='disabled')
  if a.exploration_focus:
   nav=page.locator('.mobile-nav a[href="#/exploration-tree"] .relation-mark')
   expect(nav).to_have_count(1)
   go('exploration-tree')
   pending=page.locator('[data-xv2-topic]:has([data-xv2-related-mark][data-relation-state="pending"])')
   reviewed=page.locator('[data-xv2-topic]:has([data-xv2-related-mark][data-relation-state="reviewed"])')
   expect(pending.first).to_be_visible()
   topics=pending.evaluate_all('es=>es.map(e=>e.dataset.xv2Topic)')
   assert len(topics)>=2,topics
   before=page.locator('[data-xv2-list]').inner_text()
   page.locator('[data-xv2-topic="'+topics[0]+'"]').screenshot(path=str(out/'related-before.png'))
   unrelated=page.locator('[data-xv2-topic]:not(:has([data-xv2-related-mark]))').first
   unrelated_id=unrelated.get_attribute('data-xv2-topic')
   unrelated.click()
   expect(page.locator('[data-v2-article="'+unrelated_id+'"]')).to_be_visible()
   page.locator('[data-xv2-back]').click()
   expect(reviewed).to_have_count(0)
   for i,topic in enumerate(topics):
    page.locator('[data-xv2-topic="'+topic+'"]').click()
    expect(page.locator('[data-v2-article="'+topic+'"]')).to_be_visible()
    expect(page.locator('[data-xc-review]')).to_have_count(0)
    if i==0:page.screenshot(path=str(out/'opened-article.png'),animations='disabled')
    page.locator('[data-xv2-back]').click()
    expect(reviewed).to_have_count(i+1)
    expect(pending).to_have_count(len(topics)-i-1)
    expect(nav).to_have_count(1 if i+1<len(topics) else 0)
    if i==0:
     mark=page.locator('[data-xv2-topic="'+topic+'"] [data-xv2-related-mark]')
     style=mark.evaluate("""e=>{const s=getComputedStyle(e);return {bg:s.backgroundColor,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,svg:!!e.querySelector('svg'),color:s.color}}""")
     assert style['bg']=='rgba(0, 0, 0, 0)' and style['width']>=16 and style['height']>=16 and style['svg'],style
     report['opened_mark_style']=style
     page.locator('[data-xv2-topic="'+topic+'"]').screenshot(path=str(out/'related-after.png'))
   page.screenshot(path=str(out/'all-opened.png'),animations='disabled')
   go('home');expect(nav).to_have_count(0)
   go('exploration-tree');expect(reviewed).to_have_count(len(topics))
   # Different record: direct article entry marks only its own verified related topic.
   go('exploration-tree?source=manual&record='+ids[0]+'&article='+topics[0])
   expect(page.locator('[data-v2-article="'+topics[0]+'"]')).to_be_visible()
   expect(page.locator('[data-v2-open-runfile]')).to_be_visible()
   page.locator('[data-xv2-back]').click()
   expect(reviewed).to_have_count(1)
   expect(pending.first).to_be_visible()
   expect(nav).to_have_count(1)
   # Restore earlier fully opened record and ensure no crossover.
   go('exploration-tree?source=manual&record='+ids[-1])
   expect(reviewed).to_have_count(len(topics))
   expect(nav).to_have_count(0)
   report['exploration_actions']={'related_topics':topics,'unrelated':unrelated_id,'direct_entry':True,'switch_and_return':True,'navigation_cleared':True}
  if a.record_name_focus:
   title='記録ファイル' if a.lang=='ja' else 'Record File'
   note='探究メモ' if a.lang=='ja' else 'Exploration notes'
   write='探究メモを書く' if a.lang=='ja' else 'Write an exploration note'
   go('home')
   home=page.locator('.hx-reflection-card')
   expect(home).to_contain_text(title)
   home.locator('.hx-reflection-latest').evaluate("e=>e.scrollIntoView({block:'center'})")
   page.wait_for_timeout(120)
   page.screenshot(path=str(out/'home-record-file.png'),animations='disabled')
   expect(home.locator('.hx-reflection-facts>div')).to_have_count(3)
   home.locator('a[href*="record='+ids[-1]+'&report=1"]').first.click()
   expect(page.locator('.ra-unified h1')).to_have_text(title)
   go('result?record='+ids[-1])
   entry=page.locator('[data-result-reflection-entry]')
   expect(entry).to_be_visible()
   expect(entry).to_contain_text(title)
   entry.locator('a').click();expect(page.locator('.ra-unified h1')).to_have_text(title)
   go('history');page.locator('[data-history-scope="all"]').click()
   page.locator('[data-select-id="'+ids[-1]+'"]').click()
   link=page.locator('[data-history-record-file]')
   expect(link).to_be_visible()
   expect(link).to_have_attribute('href','#/result?record='+ids[-1]+'&report=1')
   link.click();expect(page.locator('.ra-unified h1')).to_have_text(title)
   go('exploration-tree?source=manual&record='+ids[-1])
   context=page.locator('.xv2-context')
   expect(context.locator('[data-xv2-record-file]')).to_have_attribute('href','#/result?record='+ids[-1]+'&report=1&from=explore')
   expect(context.locator('[data-xv2-runfile-list]')).to_have_text(note)
   context.screenshot(path=str(out/'record-file-exploration-entry.png'))
   context.locator('[data-xv2-runfile-list]').click()
   expect(page.locator('.xv2-runfile-panel h2')).to_have_text(note)
   page.locator('[data-xv2-runfile-list]').click()
   article=page.locator('[data-xv2-topic="distance-time-pace"]')
   expect(article).to_be_visible();article.click()
   expect(page.locator('[data-v2-open-runfile]')).to_have_text(write)
   page.locator('[data-v2-open-runfile]').click()
   expect(page.locator('.xv2-screen h1')).to_have_text(write)
   draft='V4 自分のペースを振り返る。'
   editor=page.locator('.rfv2-editor')
   suggestions=editor.locator('[data-rfv2-suggestions]')
   expect(suggestions).not_to_have_attribute('open','')
   text=editor.locator('[data-rfv2-text]')
   expect(text).to_be_visible()
   expect(editor.locator('[data-rfv2-review]')).to_be_disabled()
   page.evaluate('window.scrollTo(0,0)')
   page.wait_for_timeout(100)
   page.screenshot(path=str(out/'note-editor-empty.png'),animations='disabled')
   text.fill(draft)
   suggestions.locator('summary').click()
   editor.locator('[data-rfv2-stage="0"]').click()
   page.locator('[data-rfv2-choice]:not([data-rfv2-choice=""])').first.click()
   expect(text).to_have_value(re.compile('^'+re.escape(draft)))
   expect(suggestions).to_have_attribute('open','')
   suggestions.evaluate("e=>e.scrollIntoView({block:'start'})")
   page.wait_for_timeout(120)
   page.screenshot(path=str(out/'note-editor-suggestions.png'),animations='disabled')
   text.fill(draft)
   suggestions.locator('summary').click()
   editor.locator('[data-rfv2-review]').click()
   page.screenshot(path=str(out/'note-editor-confirm.png'),animations='disabled')
   page.locator('[data-rfv2-close]').click()
   expect(text).to_have_value(draft)
   for w,scale in [(390,100),(320,100),(320,200),(430,100),(768,100)]:
    page.set_viewport_size({'width':w,'height':844});page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
    page.wait_for_timeout(80)
    data=editor.evaluate("""e=>({width:e.clientWidth,scroll:e.scrollWidth,controls:[...e.querySelectorAll('textarea,summary,[data-rfv2-review]')].map(n=>({w:n.clientWidth,s:n.scrollWidth,h:n.getBoundingClientRect().height}))})""")
    assert data['scroll']<=data['width']+2 and all(n['s']<=n['w']+2 and n['h']>=44 for n in data['controls']),(w,scale,data)
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   report['note_editor']='direct text, optional prompts, retain authored prefix, confirm/cancel, responsive'
   text.fill(draft)
   page.locator('[data-rfv2-review]').click()
   page.locator('[data-rfv2-save]').click()
   expect(page.locator('.xv2-saved-section')).to_contain_text(draft)
   page.locator('[data-xv2-back]').click();expect(page.locator('[data-v2-article="distance-time-pace"]')).to_be_visible()
   page.locator('[data-xv2-back]').click()
   expect(context).to_be_visible()
   # Preserve deliberate browsing state on the exact round trip; no cross-record reuse.
   context.locator('[data-xv2-runfile-list]').click()
   saved_details=page.locator('.xv2-saved-details')
   expect(saved_details).to_be_visible()
   saved_details.locator('summary').click()
   search=page.locator('[data-xv2-search]')
   term='ペース' if a.lang=='ja' else 'pace'
   search.fill(term)
   page.locator('[data-xv2-field="A"]').click()
   page.locator('[data-xv2-related-only]').click()
   count=page.locator('[data-xv2-count]').inner_text()
   link=page.locator('[data-xv2-record-file]')
   link.scroll_into_view_if_needed()
   y_before=page.evaluate('scrollY')
   link.click()
   expect(page.locator('.ra-unified h1')).to_have_text(title)
   page.locator('[data-ra-tab="notes"]').click()
   expect(page.locator('[data-ra-panel="notes"]')).to_contain_text(draft)
   page.screenshot(path=str(out/'record-file-saved-note.png'),animations='disabled')
   expect(page.locator('.ra-file-back')).to_have_attribute('href','#/exploration-tree?record='+ids[-1])
   page.locator('.ra-file-back').click()
   expect(page.locator('[data-xv2-record-file]')).to_have_attribute('href','#/result?record='+ids[-1]+'&report=1&from=explore')
   expect(search).to_have_value(term)
   expect(page.locator('[data-xv2-field="A"]')).to_have_attribute('aria-pressed','true')
   expect(page.locator('[data-xv2-related-only]')).to_have_attribute('aria-pressed','true')
   expect(saved_details).to_have_attribute('open','')
   expect(page.locator('.xv2-screen .xv2-run-card')).to_have_count(1)
   expect(page.locator('[data-xv2-count]')).to_have_text(count)
   expect(page.locator('[data-xv2-record-file]')).to_be_focused()
   assert abs(page.evaluate('scrollY')-y_before)<=4,(y_before,page.evaluate('scrollY'))
   page.screenshot(path=str(out/'exploration-return-restored.png'),animations='disabled')
   for w,scale in [(390,100),(320,100),(320,200),(430,100),(768,100),(1280,100)]:
    page.set_viewport_size({'width':w,'height':844});page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
    page.wait_for_timeout(90)
    layout=context.evaluate('''e=>({width:e.clientWidth,scroll:e.scrollWidth,links:[...e.querySelectorAll('.xv2-context-links a,.xv2-context-actions button')].map(n=>({width:n.clientWidth,scroll:n.scrollWidth,height:n.getBoundingClientRect().height}))})''')
    assert layout['scroll']<=layout['width']+2 and all(n['scroll']<=n['width']+2 and n['height']>=44 for n in layout['links']),(w,scale,layout)
    report.setdefault('exploration_index_layout',[]).append({'w':w,'scale':scale,**layout})
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   report['round_trip']='search, category, related filter, memo disclosure, scroll and focus restored; one run summary'
   # The home preview shows the actual saved note, without leaking a different run.
   go('home')
   expect(home.locator('.hx-reflection-preview')).to_have_text(draft)
   home.locator('.hx-reflection-latest').evaluate("e=>e.scrollIntoView({block:'center'})")
   page.wait_for_timeout(100)
   page.screenshot(path=str(out/'home-record-file-with-note.png'),animations='disabled')
   # Detour to another record must discard the restoration.
   go('result?record='+ids[0]+'&report=1')
   expect(page.locator('.ra-unified h1')).to_have_text(title)
   page.locator('[data-ra-tab="notes"]').click()
   expect(page.locator('[data-ra-panel="notes"]')).not_to_contain_text(draft)
   go('exploration-tree?source=manual&record='+ids[-1]+'&memories=1')
   expect(page.locator('[data-xv2-search]')).to_have_value('')
   expect(page.locator('[data-xv2-related-only]')).to_have_attribute('aria-pressed','false')
   saved=page.locator('.xv2-saved-section')
   expect(saved).to_contain_text(draft)
   edit=saved.locator('[data-xv2-note-edit]').first
   if not edit.is_visible():saved.locator('summary').click()
   edit.click()
   page.locator('[data-xv2-revise]').fill(draft+' 再確認。')
   page.locator('[data-xv2-commit]').click()
   expect(saved).to_contain_text(draft+' 再確認。')
   delete=saved.locator('[data-xv2-note-delete]').first
   if not delete.is_visible():saved.locator('summary').click()
   delete.click();page.locator('[data-xv2-dialog-close]').click()
   expect(saved).to_contain_text(draft+' 再確認。')
   delete.click();page.locator('[data-xv2-delete-confirm]').click()
   expect(saved).not_to_contain_text(draft)
   go('result?record='+ids[-1]+'&report=1')
   expect(page.locator('.ra-unified h1')).to_have_text(title)
   page.locator('[data-ra-tab="notes"]').click()
   expect(page.locator('[data-ra-panel="notes"]')).not_to_contain_text(draft)
   report['record_name_actions']='home/result/history/explore links; article save, return, read, cross-record isolation, edit, cancel and delete'
  if a.result_focus:
   go('result?record='+ids[-1])
   hero=page.locator('.rv4-hero')
   details=hero.locator('.rv4-run-details')
   sources=hero.locator('.rv4-hero-sources')
   expect(details.locator('summary')).to_be_visible()
   expect(sources.locator('summary')).to_be_visible()
   hero.screenshot(path=str(out/'result-hero-closed.png'),animations='disabled')
   details.locator('summary').click()
   expect(details).to_have_attribute('open','')
   expect(details.locator('.rv4-extra-grid')).to_be_visible()
   hero.screenshot(path=str(out/'result-hero-open.png'),animations='disabled')
   details.locator('summary').click()
   expect(details).not_to_have_attribute('open','')
   sources.locator('summary').click()
   expect(sources.locator('.rv4-hero-source-grid')).to_be_visible()
   hero.screenshot(path=str(out/'result-sources-open.png'),animations='disabled')
   sources.locator('summary').click()
   for width,scale in [(390,100),(320,100),(320,200),(430,100),(768,100),(1280,100)]:
    page.set_viewport_size({'width':width,'height':844})
    page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
    page.wait_for_timeout(100)
    details.locator('summary').click()
    data=hero.evaluate("""e=>{const nodes=[e,...e.querySelectorAll('.rv4-run-details,.rv4-hero-sources,.rv4-run-details>summary,.rv4-hero-sources>summary,.rv4-extra-grid>div,.rv4-note')];return nodes.map(n=>({class:n.className,tag:n.tagName,radius:parseFloat(getComputedStyle(n).borderTopLeftRadius),width:n.clientWidth,scroll:n.scrollWidth,height:n.getBoundingClientRect().height,border:getComputedStyle(n).borderLeftWidth,bg:getComputedStyle(n).backgroundColor}))}""")
    report.setdefault('result',[]).append({'w':width,'scale':scale,'geometry':data})
    assert all(n['scroll']<=n['width']+2 for n in data),(width,scale,data)
    assert all(n['radius']>=12 for n in data if n['class'] in ('rv4-details rv4-run-details','rv4-hero-sources')),(width,scale,data)
    assert all(n['height']>=44 for n in data if n['tag']=='SUMMARY'),(width,scale,data)
    details.locator('summary').click()
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   for tab in ('fatigue','radar','body'):
    page.locator('[data-tab="'+tab+'"]').filter(visible=True).click()
    expect(page.locator('[data-tab="'+tab+'"]').filter(visible=True)).to_have_attribute('aria-pressed','true')
    page.screenshot(path=str(out/('result-tab-'+tab+'.png')),animations='disabled')
   report['result_actions']='details, sources, 3 result tabs'
  if a.focused:
   go('history');page.locator('[data-history-scope="all"]').click()
   for w,scale in [(390,100),(320,100),(320,200),(430,100)]:
    page.set_viewport_size({'width':w,'height':844})
    page.evaluate('(s)=>document.documentElement.style.fontSize=s+"%"',scale)
    page.wait_for_timeout(100)
    data=page.locator('.hero .stats').evaluate("""e=>({width:e.clientWidth,scroll:e.scrollWidth,stats:[...e.querySelectorAll('.stat strong')].map(s=>{const r=document.createRange();r.selectNodeContents(s);return {text:s.innerText,rects:[...r.getClientRects()].map(q=>({x:q.x,y:q.y,w:q.width,h:q.height})),scroll:s.scrollWidth,client:s.clientWidth}})})""")
    report.setdefault('history',[]).append({'w':w,'scale':scale,**data})
    assert data['scroll']<=data['width']+2,(w,scale,data)
    duration=data['stats'][-1]
    assert len(duration['rects'])==1 and duration['scroll']<=duration['client']+2,(w,scale,duration)
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   page.locator('.hero').screenshot(path=str(out/'history-summary.png'))
   page.locator('[data-select-id="'+ids[-1]+'"]').click()
   expect(page.locator('[data-select-id="'+ids[-1]+'"]')).to_have_attribute('aria-pressed','true')
   page.locator('[data-select-id="'+ids[-1]+'"]').screenshot(path=str(out/'history-selected.png'))
   go('record-course')
   expect(page.locator('[data-draft="courseName"]')).to_be_visible()
   page.locator('[data-draft="courseName"]').fill('V4 test course')
   page.locator('[data-course-save]').click()
   expect(page.locator('.rv-preset-item')).to_have_count(1)
   row=page.locator('.rv-preset-item')
   row.screenshot(path=str(out/'course-row.png'))
   page.locator('.rv-course-setup').screenshot(path=str(out/'course-setup.png'))
   assert row.evaluate("e=>getComputedStyle(e).borderLeftWidth")=='0px'
   page.locator('[data-course-use]').click()
   expect(page.locator('[data-draft="courseName"]')).to_have_value('V4 test course')
   page.locator('[data-course-delete]').click()
   expect(page.locator('[data-course-confirm-delete]')).to_be_visible()
   page.locator('[data-course-cancel-delete]').click()
   expect(page.locator('.rv-preset-item')).to_have_count(1)
   page.locator('[data-course-delete]').click();page.locator('[data-course-confirm-delete]').click()
   expect(page.locator('.rv-preset-item')).to_have_count(0)
   go('history');page.locator('[data-history-scope="all"]').click()
   expect(page.locator('[data-select-id]')).to_have_count(2)
   report['course_actions']='save/use/cancel/confirm delete and original records retained'
  ctx.close();browser.close()
finally:
 server.shutdown()
 (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
assert not report['errors'],report['errors']
