"""Actual application visual audit. No renderer substitutions. All measurements are diagnostic, not full usability acceptance."""
import argparse, hashlib, json, re, threading, traceback, time, statistics, io, math
from PIL import Image
import numpy as np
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

report['notes'] += ['Residual-only recovery of run 47967162220: preserve its 333 rows per condition; reacquire only incomplete runfile, choice and confirmation captures and verify actual supplement return. No app source changes.','This is a baseline diagnostic, not an acceptance gate. Screenshots reflect real Chromium/WebKit rendering of the pinned app, not physical devices. Per-route timings include browser automation overhead; do not compare to native device measurements. Complex backgrounds and accessibility exceptions require separate human review.']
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
  page.emulate_media(reduced_motion='reduce')
  # Actual saved records via UI, never inject a fake stored object.
  ids=[]
  for mins in ['32.5','30']:
   go('record');page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill(mins);page.locator('[data-manual-gait="RUNNING"]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'));expect(page.locator('.rv4-distance strong')).to_be_visible();ids.append(page.url.split('record=')[1])
  go('result?record='+ids[-1]);annotation=page.locator('a[href^="#/annotation?"]').first.get_attribute('href');report['fixture']={'records':len(ids),'annotation':bool(annotation)}
  go('exploration-tree');topics=page.locator('[data-xv2-list] [data-xv2-topic]').evaluate_all('es=>[...new Set(es.map(e=>e.dataset.xv2Topic))]');assert len(topics)==22,topics
  go('learning');lessons=page.evaluate("async()=>[...(await import('./ui/learningContentView.js')).CONTEXT_LESSON_IDS]");assert len(lessons)==len(set(lessons))==21,lessons
  report['topics']=topics;report['lessons']=lessons





  report['notes']=['Raster diagnostic on actual pinned application. Text is temporarily hidden by transparent webkit text fill without changing layout or product files. All normal screenshots are captured before the probe. Only pixels with a near-solid observed ink match, changed by the mask, and stable after restoration are sampled. Occluded, partial alpha, pseudo-element, SVG, form-value and complex compositing cases without reliable solid ink remain UNVERIFIED. Samples are candidate contrast measurements, not a complete WCAG conformance test.']
  js_prepare=r"""()=>{const out=[],restore=[];const root=document.documentElement;const parents=e=>{let a=[];for(let p=e;p;p=p.parentElement||p.getRootNode()?.host)a.push(p);return a};const els=[];function collect(r){for(const e of r.querySelectorAll('*')){els.push(e);if(e.shadowRoot)collect(e.shadowRoot)}}collect(document);
  const canvas=document.createElement('canvas').getContext('2d');function rgba(v){canvas.clearRect(0,0,1,1);canvas.fillStyle='#000';canvas.fillStyle=v;canvas.fillRect(0,0,1,1);return [...canvas.getImageData(0,0,1,1).data]}
  for(const e of els){if(e.namespaceURI!=='http://www.w3.org/1999/xhtml'||e.matches('input,textarea,select,option,script,style,noscript'))continue;const s=getComputedStyle(e),b=e.getBoundingClientRect();if(!b.width||!b.height||b.bottom<=0||b.top>=innerHeight||b.right<=0||b.left>=innerWidth||s.visibility!=='visible'||s.display==='none')continue;const chain=parents(e);if(chain.some(p=>p.hidden||p.getAttribute('aria-hidden')==='true'))continue;
  const ink=rgba(s.webkitTextFillColor||s.color);const complex=chain.some(p=>{const x=getComputedStyle(p);return Number(x.opacity)!==1||x.filter!=='none'||x.mixBlendMode!=='normal'||x.backgroundClip==='text'||x.webkitBackgroundClip==='text'||x.textShadow!=='none'});
  for(const n of e.childNodes){if(n.nodeType!==3||!n.textContent.trim())continue;const range=document.createRange();range.selectNodeContents(n);const rs=[];for(const r of range.getClientRects()){if(r.width<=0||r.height<=0||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)continue;let x=Math.max(0,Math.min(innerWidth-1,(Math.max(0,r.left)+Math.min(innerWidth,r.right))/2)),y=Math.max(0,Math.min(innerHeight-1,(Math.max(0,r.top)+Math.min(innerHeight,r.bottom))/2));let hit=document.elementFromPoint(x,y);while(hit?.shadowRoot){const h=hit.shadowRoot.elementFromPoint?.(x,y);if(!h||h===hit)break;hit=h}const reachable=hit&&(hit===e||e.contains(hit));rs.push({rect:[Math.max(0,r.left),Math.max(0,r.top),Math.min(innerWidth,r.right),Math.min(innerHeight,r.bottom)],reachable:!!reachable});}
  if(rs.length)out.push({text:n.textContent.trim().slice(0,160),tag:e.tagName,cls:typeof e.className==='string'?e.className:'',ink,font:parseFloat(s.fontSize),weight:parseInt(s.fontWeight)||400,complex,rects:rs});
  }
  }
  for(const e of els){if(e.namespaceURI!=='http://www.w3.org/1999/xhtml'||!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())||e.matches('input,textarea,select,option,script,style,noscript'))continue;restore.push([e,e.style.getPropertyValue('-webkit-text-fill-color'),e.style.getPropertyPriority('-webkit-text-fill-color')]);e.style.setProperty('-webkit-text-fill-color','transparent','important')}
  window.__uxRasterRestore=()=>{for(const [e,v,p] of restore){if(v)e.style.setProperty('-webkit-text-fill-color',v,p);else e.style.removeProperty('-webkit-text-fill-color')}delete window.__uxRasterRestore};
  return {nodes:out,viewport:[innerWidth,innerHeight],scroll:[scrollX,scrollY],doc:[root.scrollWidth,root.scrollHeight]}}"""
  def luminance(c):
   x=np.asarray(c,dtype=float)/255
   x=np.where(x<=0.04045,x/12.92,((x+0.055)/1.055)**2.4)
   return x@np.array([.2126,.7152,.0722])
  def ratio(f,b):
   a=luminance(f);z=luminance(b)
   return (np.maximum(a,z)+.05)/(np.minimum(a,z)+.05)
  assert abs(float(ratio([195,179,248],[36,83,96]))-4.483243796844449)<1e-9
  assert abs(float(ratio([255,255,255],[0,0,0]))-21)<1e-9
  def raster(name):
   page.wait_for_timeout(100)
   page.evaluate("()=>document.fonts.ready")
   original=page.screenshot(animations='disabled',scale='css')
   meta=page.evaluate(js_prepare)
   try:
    hidden=page.screenshot(animations='disabled',scale='css')
    now=page.evaluate("()=>({viewport:[innerWidth,innerHeight],scroll:[scrollX,scrollY],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]})")
   finally:
    page.evaluate("()=>window.__uxRasterRestore?.()")
   restored=page.screenshot(animations='disabled',scale='css')
   key=re.sub(r'[^A-Za-z0-9_-]','_',name)
   for suffix,raw in [('normal',original),('background',hidden),('restored',restored)]:
    (out/(key+'-'+suffix+'.png')).write_bytes(raw)
   A,B,C=[np.asarray(Image.open(io.BytesIO(x)).convert('RGB'),dtype=np.int16) for x in (original,hidden,restored)]
   assert A.shape==B.shape==C.shape
   assert all(meta[k]==now[k] for k in ('viewport','scroll','doc'))
   records=[]
   for n in meta['nodes']:
    row={k:v for k,v in n.items() if k!='rects'};row['rects']=n['rects'];row['threshold']=3 if n['font']>=24 or (n['font']>=18.6667 and n['weight']>=700) else 4.5
    fg=np.array(n['ink'][:3],dtype=np.int16); samples=[]
    if n['ink'][3]!=255 or n['complex']:
     row.update(status='UNVERIFIED_COMPOSITING');records.append(row);continue
    for rr in n['rects']:
     if not rr['reachable']:continue
     x,y,x2,y2=rr['rect'];x=max(0,math.floor(x));y=max(0,math.floor(y));x2=min(A.shape[1],math.ceil(x2));y2=min(A.shape[0],math.ceil(y2))
     aa=A[y:y2,x:x2];bb=B[y:y2,x:x2];cc=C[y:y2,x:x2]
     if not aa.size:continue
     mask=(np.abs(aa-fg).max(axis=2)<=2)&(np.abs(aa-bb).max(axis=2)>=6)&(np.abs(aa-cc).max(axis=2)<=1)
     ys,xs=np.where(mask)
     if len(xs)<3:continue
     vals=ratio(aa[ys,xs],bb[ys,xs]); idx=int(np.argmin(vals))
     samples.append({'ratio':float(vals[idx]),'x':int(x+xs[idx]),'y':int(y+ys[idx]),'foreground':aa[ys[idx],xs[idx]].tolist(),'background':bb[ys[idx],xs[idx]].tolist(),'pixels':int(len(xs))})
    if samples:
     worst=min(samples,key=lambda z:z['ratio'])
     row.update(status='BELOW_THRESHOLD_CANDIDATE' if worst['ratio']<row['threshold'] else 'SAMPLED_AT_OR_ABOVE_THRESHOLD',sample_count=sum(q['pixels'] for q in samples),worst=worst,fragments_sampled=len(samples))
    else:row.update(status='UNVERIFIED_NO_STABLE_SOLID_INK')
    records.append(row)
   stats={k:sum(x['status']==k for x in records) for k in sorted({x['status'] for x in records})}
   report['rows'].append({'state':name,'theme':a.theme,'lang':a.lang,'scroll':meta['scroll'],'images':[key+'-'+x+'.png' for x in ('normal','background','restored')],'records':records,'summary':stats,'restore_pixel_agreement':float((A==C).all(axis=2).mean())})
   print('RASTER',name,json.dumps(stats),flush=True)
  targets={'result':'result?record='+ids[-1],'annotation':annotation.removeprefix('#/') if annotation else 'annotation','dynamic-result':'dynamic-result?record=invalid'}
  # First viewport across all actual routes; representative below-fold viewports.
  for route in routes:
   def route_test(route=route):
    go(targets.get(route,route));page.evaluate('()=>window.scrollTo(0,0)');raster('route-'+route)
    if route in ['home','result','history','record','exploration-tree','settings','record-course']:
     seen={0}
     for offset in [650,1300,1950,2600]:
      pos=page.evaluate('(y)=>{window.scrollTo(0,y);return scrollY}',offset)
      if pos in seen:break
      seen.add(pos);raster('scroll-'+route+'-'+str(pos))
   attempt('route-'+route,route_test)
  def selected_states():
   go('history');page.locator('[data-history-scope="all"]').click();page.locator('[data-select-id="'+ids[-1]+'"]').click();page.evaluate('()=>window.scrollTo(0,0)');raster('history-selected')
   go(targets['result']+'&report=1');raster('reflection-report');page.evaluate('()=>window.scrollTo(0,650)');raster('reflection-report-scroll')
   go('exploration-tree');page.locator('[data-xv2-select-run]').first.click();raster('exploration-dialog');page.locator('[data-xv2-run-index]').first.click();raster('exploration-selected')
  attempt('selected-states',selected_states)
  def date_focus():
   go('record')
   rows=[]
   for i in range(12):
    page.keyboard.press('Tab')
    v=page.evaluate("""()=>{const e=document.activeElement;if(!e?.matches('input[type=date]'))return null;const p=e.closest('.rl-date-control'),s=p&&getComputedStyle(p);return {innerVisible:e.matches(':focus-visible'),wrapperExists:!!p,wrapperFocus:p?.matches(':focus-within'),outline:s?.outlineColor,style:s?.outlineStyle,width:s?.outlineWidth,offset:s?.outlineOffset,rect:p?Array.from([p.getBoundingClientRect().x,p.getBoundingClientRect().y,p.getBoundingClientRect().width,p.getBoundingClientRect().height]):null}}""")
    if v:
     rows.append(v);page.screenshot(path=str(out/('date-focus-'+str(len(rows))+'.png')),animations='disabled')
   report['checks'].append({'id':'DATE-FOCUS-WRAPPER','rows':rows})
   assert rows
  attempt('date-focus-wrapper',date_focus)
  # Repeated actual click-to-visual selection on real result tabs.
  def perf():
   go(targets['result'])
   page.locator('[data-tab="body"]').click()
   samples=[]
   for i in range(5):
    for tab in ('fatigue','body'):
     # Separate start and real Playwright click, with in-page capture listener.
     page.evaluate("""tab=>{const e=document.querySelector('[data-tab="'+tab+'"]');window.__uxTiming=null;e.addEventListener('click',()=>{let start=performance.now(),frames=[],last=0;function wait(t){if(last)frames.push(t-last);last=t;const active=e.getAttribute('aria-selected')==='true'||e.getAttribute('aria-pressed')==='true'||e.classList.contains('active')||e.classList.contains('is-active');if(active)requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__uxTiming={ms:performance.now()-start,frames}}));else if(performance.now()-start>2000)window.__uxTiming={error:'state-timeout',frames};else requestAnimationFrame(wait)}requestAnimationFrame(wait)},{once:true,capture:true})}""",tab)
     page.locator('[data-tab="'+tab+'"]').click()
     page.wait_for_function('window.__uxTiming!==null')
     samples.append({'tab':tab,**page.evaluate('window.__uxTiming')})
   report['timings'].append({'operation':'real click event to selected state plus two frames','samples':samples})
  attempt('result-tab-response',perf)
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 report['summary']={'rows':len(report['rows']),'state_errors':len(report['state_errors']),'page_errors':len(report['errors']),'checks':len(report['checks']),'timing_groups':len(report['timings'])}
 (out/'raster.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('RASTER_SUMMARY',json.dumps(report['summary']),flush=True)
assert 'fatal' not in report and not report['state_errors'] and not report['errors'],report.get('fatal',report['state_errors'])
assert all(any(r['state']=='route-'+route for r in report['rows']) for route in routes)
