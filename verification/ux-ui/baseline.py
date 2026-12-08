"""Actual application visual audit. No renderer substitutions. All measurements are diagnostic, not full usability acceptance."""
import argparse, hashlib, json, re, threading, traceback, time, statistics
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True);a=p.parse_args();root=a.candidate.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(root),**kw)
 def log_message(self,*args):pass
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
report={'theme_requested':a.theme,'app_sha':'8beb90148b2f9402aed555e8ea91f5d3d6dab136','engine':a.engine,'language':a.lang,'rows':[],'errors':[],'external':[],'failures':[],'notes':['Actual route rendering. CSS root font-size simulation is not native device text zoom.','GPS routes are ready/invalid or desktop fallback, not measured GPS.','Horizontal geometry scan excludes intentional horizontal scrolling ancestors and checks visible controls and text blocks. Inline links use individual line fragments; SVG candidates use actual hit shapes sampled at 1 CSS px; pseudo-element overflow without overflowing content is retained separately for human review.']}
measure=r'''()=>{const doc=document.documentElement,main=document.querySelector('main'),items=[];const sel='button,a[href],input:not([type=hidden]),select,textarea,summary,h1,h2,h3,p,label,[role=button],img';function collect(root){for(const e of root.querySelectorAll(sel))items.push(e);for(const e of root.querySelectorAll('*'))if(e.shadowRoot)collect(e.shadowRoot)}collect(document);const parent=e=>e.parentElement||e.getRootNode()?.host||null;function visible(e){const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility==='visible'&&s.display!=='none'&&!e.closest('[hidden],[aria-hidden=true]')}function scroller(e){for(let p=parent(e);p&&p!==doc;p=parent(p)){const s=getComputedStyle(p);if(/^(auto|scroll)$/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+2)return true;}return false}function id(e){return {tag:e.tagName,cls:typeof e.className==='string'?e.className:'',text:(e.innerText||e.getAttribute('aria-label')||e.getAttribute('alt')||'').trim().slice(0,100),data:[...e.attributes].filter(a=>a.name.startsWith('data-')).map(a=>[a.name,a.value]).slice(0,3)}}const all=items.filter(visible),leaks=[],clipped=[],collisions=[],decorationCandidates=[],geometryCandidates=[];for(const e of all){const b=e.getBoundingClientRect();if((b.left<-2||b.right>innerWidth+2)&&!scroller(e))leaks.push({...id(e),left:Math.round(b.left),right:Math.round(b.right),width:Math.round(b.width)});const s=getComputedStyle(e);if(/^(hidden|clip)$/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&e.matches('button,a,summary,h1,h2,h3,p,label')&&!scroller(e)){const boundary=e.getBoundingClientRect();const range=document.createRange();range.selectNodeContents(e);const rects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0);const real=rects.some(r=>r.left<boundary.left-3||r.right>boundary.right+3);if(real||!rects.length)clipped.push({...id(e),client:e.clientWidth,scroll:e.scrollWidth});else decorationCandidates.push({...id(e),client:e.clientWidth,scroll:e.scrollWidth})}}const controls=all.filter(e=>e.matches('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button]')&&!scroller(e));for(let i=0;i<controls.length;i++){const x=controls[i],b=x.getBoundingClientRect();for(let j=i+1;j<controls.length;j++){const y=controls[j];if(x.contains(y)||y.contains(x)||x.getRootNode()!==y.getRootNode()||x.parentElement!==y.parentElement)continue;const c=y.getBoundingClientRect();const w=Math.min(b.right,c.right)-Math.max(b.left,c.left),h=Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top);if(w>4&&h>4&&w*h>Math.min(b.width*b.height,c.width*c.height)*.15){const candidate={a:id(x),b:id(y),w:Math.round(w),h:Math.round(h)};const shape=(e,r)=>{if(!(e instanceof SVGGeometryElement))return true;const m=e.getScreenCTM();if(!m)return true;const p=new DOMPoint(r.x,r.y).matrixTransform(m.inverse());return e.isPointInFill(p)||e.isPointInStroke(p)};let overlap=false;for(const rx of x.getClientRects())for(const ry of y.getClientRects()){const l=Math.max(rx.left,ry.left),r=Math.min(rx.right,ry.right),t=Math.max(rx.top,ry.top),bt=Math.min(rx.bottom,ry.bottom);if(r-l<=4||bt-t<=4)continue;if(!(x instanceof SVGGeometryElement)&&!(y instanceof SVGGeometryElement)){overlap=true;continue}for(let py=t+.5;py<bt&&!overlap;py+=1)for(let px=l+.5;px<r;px+=1)if(shape(x,{x:px,y:py})&&shape(y,{x:px,y:py})){overlap=true;break}}if(overlap)collisions.push(candidate);else geometryCandidates.push(candidate)}}}const images=all.filter(e=>e.tagName==='IMG'&&e.complete&&e.naturalWidth===0).map(id);return {width:innerWidth,height:innerHeight,rootFont:getComputedStyle(doc).fontSize,documentWidth:doc.scrollWidth,mainWidth:main?.scrollWidth,heading:(main?.querySelector('h1,h2')?.innerText||'').slice(0,150),visibleElements:all.length,leaks,clipped,collisions,decorationCandidates,geometryCandidates,brokenImages:images,mainTextLength:(main?.innerText.length||0)+[...main?.querySelectorAll('*')||[]].reduce((n,e)=>n+(e.shadowRoot?.textContent?.length||0),0)}}'''
routes=['condition','home','practice','record','record-start','record-review','record-course','record-rof','record-more','record-compare','record-reflection','record-environment','result','dynamic-result','history','annotation','exploration-tree','learning','settings','measurement','gps-review','gps-rof','course','consultation','body-part-detail']
# Coverage across the specified eight widths, both nominal and narrow 200% conditions.
conditions=[(320,844,100),(320,844,200),(360,844,100),(375,844,100),(390,844,100),(414,896,100),(430,932,100),(768,1024,100),(844,390,100),(1024,768,100),(1440,900,100),(390,844,200),(430,932,200)]

report['notes'] += ['This is a baseline diagnostic, not an acceptance gate. Screenshots reflect real Chromium/WebKit rendering of the pinned app, not physical devices. Per-route timings include browser automation overhead; do not compare to native device measurements. Complex backgrounds and accessibility exceptions require separate human review.']
report['captures']=[];report['timings']=[];report['state_errors']=[];report['checks']=[]
def attempt(name, action):
 try: action()
 except Exception as e:
  report['state_errors'].append({'name':name,'error':str(e),'traceback':traceback.format_exc()})
  print('STATE_ERROR',name,str(e)[:300],flush=True)
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch(headless=True)
  report['browser_version']=browser.version
  ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,locale=a.lang,color_scheme=a.theme,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',service_workers='allow')
  page=ctx.new_page();page.set_default_timeout(10000)
  ctx.route(re.compile(r'^https?://(?!'+re.escape(urlsplit(base).netloc)+r'(?:/|$))'),lambda r:(report['external'].append(r.request.url),r.abort()))
  page.on('pageerror',lambda e:report['errors'].append({'route':page.url,'error':str(e)}))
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
  report['actual_theme']=page.evaluate('document.documentElement.dataset.appTheme')
  report['actual_language']=page.evaluate('document.documentElement.lang')
  page.emulate_media(reduced_motion='no-preference')
  # Normalized geometry and computed styles. Complex alpha/gradient/filter ancestry
  # is explicitly excluded from automatic contrast acceptance.
  visual_detail=r"""()=>{const out={controls:[],texts:[],complex:[],rootTheme:document.documentElement.dataset.appTheme,lang:document.documentElement.lang};const c=document.createElement('canvas').getContext('2d');function rgba(v){c.clearRect(0,0,1,1);c.fillStyle='#000';c.fillStyle=v;c.fillRect(0,0,1,1);let a=[...c.getImageData(0,0,1,1).data];a[3]/=255;return a}function blend(a,b){return a.slice(0,3).map((x,i)=>x*a[3]+b[i]*(1-a[3])).concat(1)}function lum(a){return a.slice(0,3).reduce((s,v,i)=>{v/=255;return s+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},0)}function ratio(a,b){return (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)}const parent=e=>e.parentElement||e.getRootNode()?.host;const els=[];function collect(r){for(const e of r.querySelectorAll('*')){els.push(e);if(e.shadowRoot)collect(e.shadowRoot)}}collect(document);for(const e of els){const s=getComputedStyle(e),b=e.getBoundingClientRect();if(!(b.width>0&&b.height>0&&s.visibility==='visible'&&s.display!=='none')||e.closest('[hidden],[aria-hidden=true]'))continue;if(e.closest('details:not([open])')&&!e.closest('summary'))continue;const label=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');const ident={tag:e.tagName,cls:typeof e.className==='string'?e.className:'',text:(label||e.getAttribute('aria-label')||e.innerText||'').slice(0,100)};if(e.matches('button,a[href],summary,input:not([type=hidden]),select,textarea,[role=button]'))out.controls.push({...ident,w:b.width,h:b.height,name:e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.innerText||e.getAttribute('title')||e.labels?.[0]?.innerText||'',disabled:e.matches(':disabled,[aria-disabled=true]'),pressed:e.getAttribute('aria-pressed'),tabindex:e.tabIndex});if(!label||e.closest('svg')||e.matches(':disabled')||e.closest('[aria-disabled=true]'))continue;let chain=[];for(let p=e;p;p=parent(p))chain.unshift(p);let bg=[255,255,255,1],uncertain=false;for(const p of chain){const x=getComputedStyle(p),v=rgba(x.backgroundColor);if(v[3]===1){bg=v;uncertain=false}else if(v[3])bg=blend(v,bg);if(x.backgroundImage!=='none'||x.opacity!=='1'||x.filter!=='none'||x.mixBlendMode!=='normal'||(x.backdropFilter&&x.backdropFilter!=='none'))uncertain=true;for(const pseudo of ['::before','::after']){const ps=getComputedStyle(p,pseudo);if(ps.content!=='none'&&ps.content!=='normal'&&(ps.backgroundImage!=='none'||rgba(ps.backgroundColor)[3]>0))uncertain=true}}const item={...ident,font:s.fontSize,weight:s.fontWeight,fg:s.color,bg,threshold:parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.667&&parseInt(s.fontWeight)>=700)?3:4.5};if(uncertain)out.complex.push(item);else out.texts.push({...item,ratio:ratio(blend(rgba(s.webkitTextFillColor||s.color),bg),bg)})}return out}"""
  dimensions=[(390,844,100),(320,844,100),(320,844,200),(430,932,100),(390,844,200),(768,1024,100),(1280,900,100),(844,390,100)]
  def capture(name,dimensions_to_run=None,full=True):
   for w,h,sz in dimensions_to_run or [(390,844,100)]:
    page.set_viewport_size({'width':w,'height':h});page.evaluate('(s)=>{document.documentElement.style.fontSize=s+"%";window.scrollTo(0,0)}',sz)
    page.wait_for_timeout(50)
    data=page.evaluate(measure)
    row={'state':name,'requested_theme':a.theme,'actual_theme':page.evaluate('document.documentElement.dataset.appTheme'),'actual_language':page.evaluate('document.documentElement.lang'),'width':w,'height':h,'scale':sz,'route':page.url,'geometry':data}
    if (w,h,sz)==(390,844,100):
     row['detail']=page.evaluate(visual_detail)
     file=re.sub(r'[^a-zA-Z0-9_-]','_',name)+'.png'
     page.screenshot(path=str(out/file),animations='disabled',full_page=full,timeout=30000)
     row['screenshot']=file
     report['captures'].append(file)
    report['rows'].append(row)
   page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   print('CAPTURE',name,flush=True)
  # Empty states before any data creation.
  for r in ['home','history','exploration-tree','record-course','settings','condition']:
   attempt('empty-'+r,lambda r=r:(go(r),capture('empty-'+r)))
  # Actual saved records via UI, never inject a fake stored object.
  ids=[]
  for mins in ['32.5','30']:
   go('record');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill(mins);page.locator('[data-manual-gait="RUNNING"]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));expect(page.locator('.rv4-distance strong')).to_be_visible();ids.append(page.url.split('record=')[1])
  go('result?record='+ids[-1]);annotation=page.locator('a[href^="#/annotation?"]').first.get_attribute('href');report['fixture']={'records':len(ids),'annotation':bool(annotation)}
  go('exploration-tree');topics=page.locator('[data-xv2-list] [data-xv2-topic]').evaluate_all('es=>[...new Set(es.map(e=>e.dataset.xv2Topic))]');assert len(topics)==22,topics
  go('learning');lessons=page.evaluate("async()=>[...(await import('./ui/learningContentView.js')).CONTEXT_LESSON_IDS]");assert len(lessons)==len(set(lessons))==21,lessons
  report['topics']=topics;report['lessons']=lessons



  targets={'result':'result?record='+ids[-1],'annotation':annotation.removeprefix('#/') if annotation else 'annotation','dynamic-result':'dynamic-result?record=invalid'}
  for route in routes:
   attempt('route-'+route,lambda r=route:(go(targets.get(r,r)),capture('route-'+r,dimensions)))
  def click_state(name,route,selector):
   go(route);page.locator(selector).first.click();capture(name)
  for tab in ['body','fatigue','radar']:
   attempt('result-'+tab,lambda tab=tab:click_state('result-'+tab,targets['result'],'[data-tab="'+tab+'"]'))
  attempt('reflection-report',lambda:(go(targets['result']+'&report=1'),capture('reflection-report',dimensions)))
  attempt('history-all',lambda:click_state('history-all','history','[data-history-scope="all"]'))
  def history_selected():
   go('history');page.locator('[data-history-scope="all"]').click();page.locator('[data-select-id="'+ids[-1]+'"]').click();capture('history-selected',dimensions)
  attempt('history-selected',history_selected)
  def exploration_selected():
   go('exploration-tree');page.locator('[data-xv2-select-run]').first.click();capture('exploration-record-dialog',full=False)
   page.locator('[data-xv2-run-index]').first.click();capture('exploration-selected',dimensions)
   page.locator('[data-xv2-runfile-list]').first.click();capture('exploration-notes-dialog',full=False)
  attempt('exploration-selected',exploration_selected)
  def exploration_search():
   go('exploration-tree');page.locator('[data-xv2-search]').fill('zzzz-no-article-123');capture('exploration-empty-search')
  attempt('exploration-search',exploration_search)
  # Q24's exact same app already has 5664 measurements for these pathways.
  # Only capture missing full-render evidence at reference width here.
  for topic in topics:
   def article(topic=topic):
    go('exploration-tree?source=manual&record='+ids[-1]+'&article='+topic)
    expect(page.locator('[data-v2-article="'+topic+'"]')).to_be_visible()
    capture('article-'+topic)
    page.locator('[data-v2-supplement]').click();expect(page.locator('[data-v2-supplement-page]')).to_be_visible()
    capture('supplement-'+topic)
    details=page.locator('details[data-xv2-lesson]')
    for i in range(details.count()):
     d=details.nth(i);lesson=d.get_attribute('data-xv2-lesson');d.locator(':scope > summary').click();expect(d.locator('[data-xv2-lesson-host]')).to_have_attribute('data-mounted','true')
     capture('expanded-'+topic+'--'+lesson);d.locator(':scope > summary').click()
    page.locator('[data-v2-back]').click()
    if topic=='practice-boundaries':
     go('exploration-tree?source=manual&record='+ids[-1]+'&memories=1');page.locator('[data-xv2-runfile-topic]').select_option(topic)
    else:page.locator('[data-v2-open-runfile]').click()
    expect(page.locator('[data-rfv2-text]')).to_be_visible();capture('runfile-'+topic)
    page.locator('[data-rfv2-stage="0"]').click();capture('runfile-choice-'+topic,full=False)
    page.locator('[data-rfv2-choice]').nth(1).click()
    page.locator('[data-rfv2-text]').fill('Synthetic audit note')
    page.locator('[data-rfv2-review]').click();capture('runfile-confirm-'+topic,full=False)
    page.locator('[data-rfv2-close]').click()
   attempt('article-'+topic,article)
  for lesson in lessons:
   attempt('lesson-'+lesson,lambda l=lesson:(go('learning?lesson='+l+'&context=1'),capture('lesson-'+l)))
  # Explicitly applied environment data, with normal fixture input and no storage injection.
  def environment_two():
   go('record');page.locator('[data-draft="date"]').fill('2026-12-02');page.locator('[data-draft="distance"]').fill('6');page.locator('[data-draft="minutes"]').fill('35');page.locator('[data-manual-gait="RUNNING"]').click()
   go('record-environment');page.locator('[data-draft="environmentNote"]').fill('Synthetic weather note')
   weather=page.locator('[data-e4-weather]');weather.nth(0).click();capture('environment-pending');page.locator('[data-e4-commit]').click();capture('environment-applied-first')
   weather.nth(1).click();page.locator('[data-e4-commit]').click();capture('environment-applied-second')
   raw=page.locator('[data-draft="environmentNote"]').input_value();page.locator('[data-e4-done]').click()
   page.locator('[data-open-record-review]').click();capture('environment-multiple-review')
   report['checks'].append({'id':'ENV-REVIEW-01-baseline','raw_note':raw,'review_text':page.locator('main').inner_text(),'status':'diagnostic, compare each explicit line; no save contract certification'})
  attempt('environment-two',environment_two)
  # Repeat route readiness measurement five times without fixed post-load wait.
  # Same browser/context fixture and timing method for future candidate.
  for name,target in [('home','home'),('history','history'),('result',targets['result']),('exploration','exploration-tree'),('article','exploration-tree?article='+topics[0]),('practice','practice'),('settings','settings')]:
   def perf(name=name,target=target):
    samples=[]
    for i in range(5):
     other='settings' if target!='settings' else 'home'
     go(other)
     result=page.evaluate("""async route=>{let prev=document.querySelector('main.main-content');let frames=[],last=performance.now(),start=last;let running=true;function tick(t){if(!running)return;frames.push(t-last);last=t;requestAnimationFrame(tick)}requestAnimationFrame(tick);location.hash='#/'+route;return await new Promise(resolve=>{const limit=performance.now()+10000;function wait(){const m=document.querySelector('main.main-content');const ready=m&&m!==prev&&m.isConnected&&m.getBoundingClientRect().height>0&&((m.innerText||'').trim()||[...m.querySelectorAll('*')].some(e=>e.shadowRoot?.textContent?.trim()));if(ready){requestAnimationFrame(()=>requestAnimationFrame(()=>{running=false;resolve({ms:performance.now()-start,frameIntervals:frames,route:location.hash})}))}else if(performance.now()>limit){running=false;resolve({error:'timeout',route:location.hash})}else requestAnimationFrame(wait)}requestAnimationFrame(wait)})}""",target)
     samples.append(result)
    nums=[x['ms'] for x in samples if 'ms' in x]
    report['timings'].append({'state':name,'operation':'warm hash change to new main plus two animation frames','samples':samples,'median_ms':statistics.median(nums) if len(nums)==5 else None,'min_ms':min(nums) if nums else None,'max_ms':max(nums) if nums else None})
   attempt('perf-'+name,perf)
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 report['summary']={'rows':len(report['rows']),'screenshots':len(report['captures']),'state_errors':len(report['state_errors']),'page_errors':len(report['errors']),'performance_groups':len(report['timings'])}
 (out/'baseline.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('BASELINE_SUMMARY',json.dumps(report['summary']),flush=True)
# Report collection succeeded even if the baseline has UI defects; coverage/execution errors fail.
assert 'fatal' not in report and not report['state_errors'] and not report['errors'],report.get('fatal',report['state_errors'])
