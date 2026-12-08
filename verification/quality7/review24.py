"""Actual application visual audit. No renderer substitutions. All measurements are diagnostic, not full usability acceptance."""
import argparse, hashlib, json, re, threading, traceback, time
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);a=p.parse_args();root=a.candidate.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kw):super().__init__(*args,directory=str(root),**kw)
 def log_message(self,*args):pass
 def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
report={'engine':a.engine,'language':a.lang,'rows':[],'errors':[],'external':[],'failures':[],'notes':['Actual route rendering. CSS root font-size simulation is not native device text zoom.','GPS routes are ready/invalid or desktop fallback, not measured GPS.','Horizontal geometry scan excludes intentional horizontal scrolling ancestors and checks visible controls and text blocks. Inline links use individual line fragments; SVG candidates use actual hit shapes sampled at 1 CSS px; pseudo-element overflow without overflowing content is retained separately for human review.']}
measure=r'''()=>{const doc=document.documentElement,main=document.querySelector('main'),items=[];const sel='button,a[href],input:not([type=hidden]),select,textarea,summary,h1,h2,h3,p,label,[role=button],img';function collect(root){for(const e of root.querySelectorAll(sel))items.push(e);for(const e of root.querySelectorAll('*'))if(e.shadowRoot)collect(e.shadowRoot)}collect(document);const parent=e=>e.parentElement||e.getRootNode()?.host||null;function visible(e){const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility==='visible'&&s.display!=='none'&&!e.closest('[hidden],[aria-hidden=true]')}function scroller(e){for(let p=parent(e);p&&p!==doc;p=parent(p)){const s=getComputedStyle(p);if(/^(auto|scroll)$/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+2)return true;}return false}function id(e){return {tag:e.tagName,cls:typeof e.className==='string'?e.className:'',text:(e.innerText||e.getAttribute('aria-label')||e.getAttribute('alt')||'').trim().slice(0,100),data:[...e.attributes].filter(a=>a.name.startsWith('data-')).map(a=>[a.name,a.value]).slice(0,3)}}const all=items.filter(visible),leaks=[],clipped=[],collisions=[],decorationCandidates=[],geometryCandidates=[];for(const e of all){const b=e.getBoundingClientRect();if((b.left<-2||b.right>innerWidth+2)&&!scroller(e))leaks.push({...id(e),left:Math.round(b.left),right:Math.round(b.right),width:Math.round(b.width)});const s=getComputedStyle(e);if(/^(hidden|clip)$/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&e.matches('button,a,summary,h1,h2,h3,p,label')&&!scroller(e)){const boundary=e.getBoundingClientRect();const range=document.createRange();range.selectNodeContents(e);const rects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0);const real=rects.some(r=>r.left<boundary.left-3||r.right>boundary.right+3);if(real||!rects.length)clipped.push({...id(e),client:e.clientWidth,scroll:e.scrollWidth});else decorationCandidates.push({...id(e),client:e.clientWidth,scroll:e.scrollWidth})}}const controls=all.filter(e=>e.matches('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button]')&&!scroller(e));for(let i=0;i<controls.length;i++){const x=controls[i],b=x.getBoundingClientRect();for(let j=i+1;j<controls.length;j++){const y=controls[j];if(x.contains(y)||y.contains(x)||x.getRootNode()!==y.getRootNode()||x.parentElement!==y.parentElement)continue;const c=y.getBoundingClientRect();const w=Math.min(b.right,c.right)-Math.max(b.left,c.left),h=Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top);if(w>4&&h>4&&w*h>Math.min(b.width*b.height,c.width*c.height)*.15){const candidate={a:id(x),b:id(y),w:Math.round(w),h:Math.round(h)};const shape=(e,r)=>{if(!(e instanceof SVGGeometryElement))return true;const m=e.getScreenCTM();if(!m)return true;const p=new DOMPoint(r.x,r.y).matrixTransform(m.inverse());return e.isPointInFill(p)||e.isPointInStroke(p)};let overlap=false;for(const rx of x.getClientRects())for(const ry of y.getClientRects()){const l=Math.max(rx.left,ry.left),r=Math.min(rx.right,ry.right),t=Math.max(rx.top,ry.top),bt=Math.min(rx.bottom,ry.bottom);if(r-l<=4||bt-t<=4)continue;if(!(x instanceof SVGGeometryElement)&&!(y instanceof SVGGeometryElement)){overlap=true;continue}for(let py=t+.5;py<bt&&!overlap;py+=1)for(let px=l+.5;px<r;px+=1)if(shape(x,{x:px,y:py})&&shape(y,{x:px,y:py})){overlap=true;break}}if(overlap)collisions.push(candidate);else geometryCandidates.push(candidate)}}}const images=all.filter(e=>e.tagName==='IMG'&&e.complete&&e.naturalWidth===0).map(id);return {width:innerWidth,height:innerHeight,rootFont:getComputedStyle(doc).fontSize,documentWidth:doc.scrollWidth,mainWidth:main?.scrollWidth,heading:(main?.querySelector('h1,h2')?.innerText||'').slice(0,150),visibleElements:all.length,leaks,clipped,collisions,decorationCandidates,geometryCandidates,brokenImages:images,mainTextLength:(main?.innerText.length||0)+[...main?.querySelectorAll('*')||[]].reduce((n,e)=>n+(e.shadowRoot?.textContent?.length||0),0)}}'''
routes=['condition','home','practice','record','record-start','record-review','record-course','record-rof','record-more','record-compare','record-reflection','record-environment','result','dynamic-result','history','annotation','exploration-tree','learning','settings','measurement','gps-review','gps-rof','course','consultation','body-part-detail']
# Coverage across the specified eight widths, both nominal and narrow 200% conditions.
conditions=[(320,844,100),(320,844,200),(360,844,100),(375,844,100),(390,844,100),(414,896,100),(430,932,100),(768,1024,100),(844,390,100),(1024,768,100),(1440,900,100),(390,844,200),(430,932,200)]
# Smartphone user agent + touch for GPS ready screens; wide layout tested with same context.
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch(headless=True);ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',service_workers='allow');page=ctx.new_page();page.set_default_timeout(10000)
  ctx.route(re.compile(r'^https?://(?!'+re.escape(urlsplit(base).netloc)+r'(?:/|$))'),lambda r:(report['external'].append(r.request.url),r.abort()));page.on('pageerror',lambda e:report['errors'].append({'route':page.url,'error':str(e)}))
  def go(route):
   target=base+'#/'+route;old=page.url
   if old!=target:page.evaluate('window.__visualOldMain=document.querySelector("main")') if old.startswith(base) else None
   page.goto(target,wait_until='load',timeout=30000)
   if old.startswith(base) and old!=target:page.wait_for_function('!window.__visualOldMain || !window.__visualOldMain.isConnected',timeout=10000)
   expect(page.locator('main.main-content')).to_be_visible();page.wait_for_function('''()=>{const m=document.querySelector('main.main-content');if(!m)return false;const read=r=>Boolean((r.innerText||r.textContent||'').trim())||[...r.querySelectorAll('*')].some(e=>e.shadowRoot&&read(e.shadowRoot));return read(m)}''');page.wait_for_timeout(70);assert page.url==target,(page.url,target)
  page.goto(base+'#/home',wait_until='load');expect(page.locator('.onboard-dialog')).to_be_visible();page.locator('[data-onboard-language="'+a.lang+'"]').click();page.locator('[data-onboard-next]').click();page.locator('[data-onboard-terms]').check();page.locator('[data-onboard-privacy]').check();page.locator('[data-onboard-next]').click();page.locator('[data-onboard-next]').click();page.locator('[data-onboard-next]').click();page.locator('[data-onboard-skip-profile]').click();expect(page.locator('.onboard-dialog')).to_have_count(0);page.wait_for_function('document.documentElement.lang === '+json.dumps(a.lang));page.wait_for_function('navigator.serviceWorker.controller?.state === "activated"',timeout=60000)
  # Actual saved records via UI, never inject a fake stored object.
  ids=[]
  for mins in ['32.5','30']:
   go('record');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill(mins);page.locator('[data-manual-gait="RUNNING"]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));expect(page.locator('.rv4-distance strong')).to_be_visible();ids.append(page.url.split('record=')[1])
  go('result?record='+ids[-1]);annotation=page.locator('a[href^="#/annotation?"]').first.get_attribute('href');report['fixture']={'records':len(ids),'annotation':bool(annotation)}
  go('exploration-tree');topics=page.locator('[data-xv2-list] [data-xv2-topic]').evaluate_all('es=>[...new Set(es.map(e=>e.dataset.xv2Topic))]');assert len(topics)==22,topics
  go('learning');lessons=page.evaluate("async()=>[...(await import('./ui/learningContentView.js')).CONTEXT_LESSON_IDS]");assert len(lessons)==len(set(lessons))==21,lessons
  report['topics']=topics;report['lessons']=lessons


  # Audit the actual deployed UI for every exploration route, not the legacy lesson route.
  report['notes'].append('Physical device and OS screen-reader tests excluded by user. Browser evidence is not a real-device claim.')
  report['rows']=[];report['coverage']=[]
  page.emulate_media(reduced_motion='reduce')
  # Actual visible text and control structure. Solid-background contrast uses canvas
  # color resolution/compositing; complex surfaces are marked for separate raster review.
  content_audit=r'''()=>{const root=document.querySelector('.xv2-screen')||document.querySelector('.lc-root[data-context-help]'),issues=[],texts=[],complex=[],controls=[],svg=[];if(!root)return {missing:true};const c=document.createElement('canvas').getContext('2d');function rgba(v){c.clearRect(0,0,1,1);c.fillStyle=v;c.fillRect(0,0,1,1);let a=[...c.getImageData(0,0,1,1).data];a[3]/=255;return a}function blend(a,b){return a.slice(0,3).map((x,i)=>x*a[3]+b[i]*(1-a[3])).concat(1)}function lum(a){return a.slice(0,3).reduce((s,v,i)=>{v/=255;return s+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},0)}function ratio(a,b){return (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)}function visible(e){const s=getComputedStyle(e),b=e.getBoundingClientRect();if(!(b.width>0&&b.height>0&&s.display!=='none'&&s.visibility==='visible')||e.closest('[hidden],[aria-hidden="true"]'))return false;for(let p=e.parentElement;p;p=p.parentElement){if(p.matches('details:not([open])')){const summary=p.querySelector(':scope > summary');if(!summary||!summary.contains(e))return false;}}return true}function bg(e){let chain=[];for(let p=e;p;p=p.parentElement)chain.unshift(p);let a=[255,255,255,1],uncertain=false;for(const p of chain){const s=getComputedStyle(p),b=rgba(s.backgroundColor);if(b[3]===1){a=b;uncertain=false}else if(b[3])a=blend(b,a);if(s.backgroundImage!=='none')uncertain=true;}return {a,uncertain}}const ident=e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className:'',text:(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,100)});let nodes=[root,...root.querySelectorAll('*'),...document.querySelectorAll('dialog[open],dialog[open] *')];nodes=[...new Set(nodes)];for(const e of nodes){if(!visible(e)||e.closest('svg')||e.matches(':disabled')||e.closest('[aria-disabled="true"]'))continue;const s=getComputedStyle(e),b=e.getBoundingClientRect(),label=[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).map(n=>n.textContent.trim()).join(' ');const isInput=e.matches('input:not([type=hidden]),textarea,select');const isControl=e.matches('button,a[href],summary,input:not([type=hidden]),textarea,select,[role=button]');if(isControl){const labelled=(e.getAttribute('aria-labelledby')||'').split(/\s+/).map(id=>document.getElementById(id)?.textContent||'').join(' ').trim();const name=(labelled||e.getAttribute('aria-label')||e.innerText||e.getAttribute('title')||e.labels?.[0]?.innerText||'').trim();controls.push({...ident(e),name,width:b.width,height:b.height});if(!name)issues.push({...ident(e),problem:'missing-control-name'});if(e.matches('button,textarea,input,select')&&b.height<43.5)issues.push({...ident(e),problem:'target-height',height:b.height});}if(label||isInput){const background=bg(e),fg=rgba(s.webkitTextFillColor||s.color);let opacity=1;for(let p=e;p;p=p.parentElement)opacity*=Number(getComputedStyle(p).opacity);fg[3]*=opacity;const threshold=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.667&&parseInt(s.fontWeight)>=700)?3:4.5;const id={...ident(e),text:label.slice(0,100)||e.getAttribute('aria-label')||'',font:s.fontSize,weight:s.fontWeight};if(background.uncertain){complex.push(id)}else{const r=ratio(blend(fg,background.a),background.a);texts.push({...id,ratio:r,threshold});if(r+0.005<threshold)issues.push({...id,problem:'text-contrast',ratio:r,threshold})}}}for(const e of root.querySelectorAll('svg')){const s=e.getBoundingClientRect();if(s.width===0||s.height===0)continue;svg.push({name:e.getAttribute('aria-label'),hidden:!!e.closest('[aria-hidden="true"]'),viewBox:e.getAttribute('viewBox')});if(!e.getAttribute('viewBox')&&!e.closest('[aria-hidden="true"]'))issues.push({problem:'svg-viewbox',text:e.outerHTML.slice(0,100)})}return {heading:root.querySelector('h1')?.textContent||'',page:root.dataset.xv2Page,textNodes:texts.length,minRatio:texts.length?Math.min(...texts.map(t=>t.ratio)):null,complex,controls,svg,issues};}'''
  # The stable content screenshots are full-height; modal images are viewport sized.
  def theme(t):
   page.evaluate("(t)=>{document.documentElement.dataset.appTheme=t;document.documentElement.style.colorScheme=t}",t)
  def name_for(topic):
   return topic
  def record(kind,id,modal=False):
   for t in ['light','dark']:
    theme(t)
    for w,sz in [(320,100),(320,200),(390,100),(390,200),(1024,100),(1024,200)]:
     page.set_viewport_size({'width':w,'height':844});page.evaluate('(n)=>{document.documentElement.style.fontSize=n+"%";window.scrollTo(0,0)}',sz)
     page.wait_for_timeout(15)
     geo=page.evaluate(measure);content=page.evaluate(content_audit)
     # Full application geometry and per-screen content. Color diagnostics are separate
     # from geometry; an unsupported complex gradient is not counted as a pass.
     row={'kind':kind,'id':id,'theme':t,'width':w,'scale':sz,'geometry':{k:geo[k] for k in ['documentWidth','leaks','clipped','collisions','brokenImages']},'content':content}
     report['rows'].append(row)
     if w==390 and sz==100 and a.engine=='chromium':
      filename=kind+'--'+id+'--'+t+'.png'
      if modal:page.screenshot(path=str(out/filename),animations='disabled')
      else:page.locator('.lc-root[data-context-help]' if kind=='learning-context' else '.xv2-screen').screenshot(path=str(out/filename),animations='disabled',timeout=20000)
      row['screenshot']=filename
    page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"')
   report['coverage'].append({'kind':kind,'id':id});print('REVIEW',kind,id,flush=True)
  go('exploration-tree')
  if page.locator('[data-xv2-clear-run]').count():page.locator('[data-xv2-clear-run]').click()
  record('index','index')
  page.locator('[data-xv2-search]').fill('zzzz-no-article-123')
  assert page.locator('[data-xv2-topic]').count()==0
  record('exception','empty-search')
  page.locator('[data-xv2-reset]').click();assert page.locator('[data-xv2-topic]').count()==22
  go('exploration-tree?source=manual&record='+ids[-1])
  expect(page.locator('[data-xv2-runfile-list]')).to_be_visible()
  record('index-selected','index')
  page.locator('[data-xv2-select-run]').click();expect(page.locator('dialog[open]')).to_be_visible()
  record('dialog','select-run',True);page.locator('[data-xv2-dialog-close]').click()
  for topic in topics:
   go('exploration-tree?source=manual&record='+ids[-1]+'&article='+topic)
   expect(page.locator('[data-v2-article="'+topic+'"]')).to_be_visible()
   if topic!='practice-boundaries':expect(page.locator('[data-v2-open-runfile]')).to_be_visible()
   else:expect(page.locator('[data-v2-open-runfile]')).to_have_count(0)
   record('article',topic)
   page.locator('[data-v2-supplement]').click();expect(page.locator('[data-v2-supplement-page]')).to_be_visible()
   record('supplement',topic)
   details=page.locator('details[data-xv2-lesson]')
   for i in range(details.count()):
    d=details.nth(i);lesson=d.get_attribute('data-xv2-lesson');d.locator(':scope > summary').click();expect(d.locator('[data-xv2-lesson-host]')).to_have_attribute('data-mounted','true')
    record('expanded',topic+'--'+lesson)
    d.locator(':scope > summary').click()
   page.locator('[data-xv2-back]').click();expect(page.locator('[data-v2-article]')).to_be_visible()
   if topic=='practice-boundaries':
    go('exploration-tree?source=manual&record='+ids[-1]+'&memories=1')
    page.locator('[data-xv2-runfile-topic]').select_option(topic)
   else:page.locator('[data-v2-open-runfile]').click()
   expect(page.locator('[data-rfv2-text]')).to_be_visible()
   record('runfile',topic)
   assert page.locator('[data-rfv2-text]').input_value()==''
   page.locator('[data-rfv2-text]').fill('My own reflection' if a.lang=='en' else '自分の走行を振り返った記述')
   authored=page.locator('[data-rfv2-text]').input_value()
   page.locator('[data-rfv2-suggestions] summary').click()
   page.locator('[data-rfv2-stage="0"]').click();expect(page.locator('dialog[open]')).to_be_visible()
   if a.engine=='chromium':
    theme('light');page.screenshot(path=str(out/('choice--'+topic+'--light.png')),animations='disabled')
    theme('dark');page.screenshot(path=str(out/('choice--'+topic+'--dark.png')),animations='disabled')
   page.locator('[data-rfv2-choice]').nth(1).click();assert page.locator('[data-rfv2-text]').input_value().startswith(authored)
   page.locator('[data-rfv2-review]').click();expect(page.locator('[data-rfv2-save]')).to_be_visible()
   assert authored in page.locator('[data-user-authored]').first.inner_text()
   if a.engine=='chromium':
    theme('light');page.screenshot(path=str(out/('confirm--'+topic+'--light.png')),animations='disabled')
    theme('dark');page.screenshot(path=str(out/('confirm--'+topic+'--dark.png')),animations='disabled')
   page.locator('[data-rfv2-close]').click();assert page.locator('[data-rfv2-text]').input_value().startswith(authored)
  # The modified common learning renderer is also used on direct context routes.
  # Preserve every original exploration check and cover all 21 shared lesson routes.
  for lesson in lessons:
   go('learning?lesson='+lesson+'&context=1')
   host=page.locator('.lc-root[data-context-help="'+lesson+'"]')
   expect(host).to_be_visible()
   record('learning-context',lesson)
   # Every visible changed explanation is nonempty in the selected language.
   if lesson in ['joint-work','sole-force','tendon-strain','step-pace','muscle-signal']:
    for bridge in host.locator('[data-lc-bridge]').all():
     assert bridge.inner_text().strip(),lesson
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 rows=report['rows'];report['summary']={'rows':len(rows),'coverage':len(report['coverage']),'geometry_findings':sum(bool(r['geometry']['leaks'] or r['geometry']['clipped'] or r['geometry']['collisions'] or r['geometry']['brokenImages'] or r['geometry']['documentWidth']>r['width']+2) for r in rows),'content_findings':sum(len(r['content'].get('issues',[])) for r in rows),'complex_text_observations':sum(len(r['content'].get('complex',[])) for r in rows),'errors':len(report['errors'])}
 (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('REVIEW_SUMMARY',json.dumps(report['summary']),flush=True)
assert 'fatal' not in report and not report['errors'],report.get('fatal',report['errors'])
assert len([x for x in report['coverage'] if x['kind']=='article'])==22
assert len([x for x in report['coverage'] if x['kind']=='supplement'])==22
assert len([x for x in report['coverage'] if x['kind']=='expanded'])==27
assert len([x for x in report['coverage'] if x['kind']=='runfile'])==22
assert len([x for x in report['coverage'] if x['kind']=='learning-context'])==21
assert not report['summary']['geometry_findings'] and not report['summary']['content_findings'],report['summary']
