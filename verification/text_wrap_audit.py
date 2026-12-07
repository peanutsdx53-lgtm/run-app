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
report={'audit_kind':'text-wrap-diagnostic','app_main':'7b497e8c34764969f0210507370390c7072c237b','engine':a.engine,'language':a.lang,'rows':[],'errors':[],'external':[],'failures':[],'notes':['Actual route rendering. CSS root font-size simulation is not native device text zoom.','GPS routes are ready/invalid or desktop fallback, not measured GPS.','Horizontal geometry scan excludes intentional horizontal scrolling ancestors and checks visible controls and text blocks. Inline links use individual line fragments; SVG candidates use actual hit shapes sampled at 1 CSS px; pseudo-element overflow without overflowing content is retained separately for human review.']}
measure=r'''()=>{const doc=document.documentElement,main=document.querySelector('main'),items=[];const sel='button,a[href],input:not([type=hidden]),select,textarea,summary,h1,h2,h3,p,label,[role=button],img';function collect(root){for(const e of root.querySelectorAll(sel))items.push(e);for(const e of root.querySelectorAll('*'))if(e.shadowRoot)collect(e.shadowRoot)}collect(document);const parent=e=>e.parentElement||e.getRootNode()?.host||null;function visible(e){const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility==='visible'&&s.display!=='none'&&!e.closest('[hidden],[aria-hidden=true]')}function scroller(e){for(let p=parent(e);p&&p!==doc;p=parent(p)){const s=getComputedStyle(p);if(/^(auto|scroll)$/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+2)return true;}return false}function id(e){return {tag:e.tagName,cls:typeof e.className==='string'?e.className:'',text:(e.innerText||e.getAttribute('aria-label')||e.getAttribute('alt')||'').trim().slice(0,100),data:[...e.attributes].filter(a=>a.name.startsWith('data-')).map(a=>[a.name,a.value]).slice(0,3)}}const all=items.filter(visible),leaks=[],clipped=[],collisions=[],decorationCandidates=[],geometryCandidates=[];for(const e of all){const b=e.getBoundingClientRect();if((b.left<-2||b.right>innerWidth+2)&&!scroller(e))leaks.push({...id(e),left:Math.round(b.left),right:Math.round(b.right),width:Math.round(b.width)});const s=getComputedStyle(e);if(/^(hidden|clip)$/.test(s.overflowX)&&e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&e.matches('button,a,summary,h1,h2,h3,p,label')&&!scroller(e)){const boundary=e.getBoundingClientRect();const range=document.createRange();range.selectNodeContents(e);const rects=[...range.getClientRects()].filter(r=>r.width>0&&r.height>0);const real=rects.some(r=>r.left<boundary.left-3||r.right>boundary.right+3);if(real||!rects.length)clipped.push({...id(e),client:e.clientWidth,scroll:e.scrollWidth});else decorationCandidates.push({...id(e),client:e.clientWidth,scroll:e.scrollWidth})}}const controls=all.filter(e=>e.matches('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button]')&&!scroller(e));for(let i=0;i<controls.length;i++){const x=controls[i],b=x.getBoundingClientRect();for(let j=i+1;j<controls.length;j++){const y=controls[j];if(x.contains(y)||y.contains(x)||x.getRootNode()!==y.getRootNode()||x.parentElement!==y.parentElement)continue;const c=y.getBoundingClientRect();const w=Math.min(b.right,c.right)-Math.max(b.left,c.left),h=Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top);if(w>4&&h>4&&w*h>Math.min(b.width*b.height,c.width*c.height)*.15){const candidate={a:id(x),b:id(y),w:Math.round(w),h:Math.round(h)};const shape=(e,r)=>{if(!(e instanceof SVGGeometryElement))return true;const m=e.getScreenCTM();if(!m)return true;const p=new DOMPoint(r.x,r.y).matrixTransform(m.inverse());return e.isPointInFill(p)||e.isPointInStroke(p)};let overlap=false;for(const rx of x.getClientRects())for(const ry of y.getClientRects()){const l=Math.max(rx.left,ry.left),r=Math.min(rx.right,ry.right),t=Math.max(rx.top,ry.top),bt=Math.min(rx.bottom,ry.bottom);if(r-l<=4||bt-t<=4)continue;if(!(x instanceof SVGGeometryElement)&&!(y instanceof SVGGeometryElement)){overlap=true;continue}for(let py=t+.5;py<bt&&!overlap;py+=1)for(let px=l+.5;px<r;px+=1)if(shape(x,{x:px,y:py})&&shape(y,{x:px,y:py})){overlap=true;break}}if(overlap)collisions.push(candidate);else geometryCandidates.push(candidate)}}}const images=all.filter(e=>e.tagName==='IMG'&&e.complete&&e.naturalWidth===0).map(id);return {width:innerWidth,height:innerHeight,rootFont:getComputedStyle(doc).fontSize,documentWidth:doc.scrollWidth,mainWidth:main?.scrollWidth,heading:(main?.querySelector('h1,h2')?.innerText||'').slice(0,150),visibleElements:all.length,leaks,clipped,collisions,decorationCandidates,geometryCandidates,brokenImages:images,mainTextLength:(main?.innerText.length||0)+[...main?.querySelectorAll('*')||[]].reduce((n,e)=>n+(e.shadowRoot?.textContent?.length||0),0)}}'''
wrap_measure=r"""()=>{
 const result=[],doc=document.documentElement,seen=new Set(),roots=[document],skip='.xc-groups,.xc-root.atlas-detail,[data-xc-article],.lc-article svg,svg,script,style,textarea,input,select,option,[aria-hidden="true"],[hidden],[data-user-authored]';
 const segmenter=new Intl.Segmenter(doc.lang==='ja'?'ja':'en',{granularity:'word'});
 const chars=new Intl.Segmenter(doc.lang==='ja'?'ja':'en',{granularity:'grapheme'});
 const parent=e=>e.parentElement||e.getRootNode()?.host||null;
 const ignored=e=>{for(let p=e;p;p=parent(p))if(p.matches?.(skip))return true;return false};
 const visible=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility==='visible'&&s.display!=='none'};
 const elements=[];
 for(let i=0;i<roots.length;i++){let r=roots[i];for(const e of r.querySelectorAll('*')){if(e.shadowRoot)roots.push(e.shadowRoot);if(!ignored(e)&&visible(e))elements.push(e)}}
 const isBlock=e=>{const s=getComputedStyle(e);return e.matches('button,a,summary,label,h1,h2,h3,h4,p,li,dt,dd,th,td,[role=button]')||!['inline','contents'].includes(s.display)};
 const buckets=new Map();
 for(const e of elements){for(const n of e.childNodes){if(n.nodeType!==3||!n.textContent.trim())continue;let p=e;while(p&&!isBlock(p))p=parent(p);if(!p||ignored(p))continue;if(!buckets.has(p))buckets.set(p,[]);buckets.get(p).push(n)}}
 // Range rectangles give actual rendered line positions. Explicit inline child text is
 // kept in its nearest block. Exclude only defined content families, not inconvenient findings.
 for(const [e,nodes] of buckets){let pieces=[],offset=0,full='';for(const n of nodes){let str=n.textContent;for(const g of chars.segment(str)){let r=document.createRange();r.setStart(n,g.index);r.setEnd(n,g.index+g.segment.length);let q=[...r.getClientRects()].find(b=>b.width>.1&&b.height>0);if(q)pieces.push({t:g.segment,i:offset+g.index,x:q.x,y:q.y,w:q.width,h:q.height});}full+=str;offset+=str.length}
 if(!pieces.length||!full.trim())continue;
 let lines=[];for(const p of pieces){let line=lines.find(l=>Math.abs(l.y-p.y)<Math.min(l.h,p.h)*.42);if(!line){line={y:p.y,h:p.h,p:[]};lines.push(line)}line.p.push(p)}
 lines.sort((a,b)=>a.y-b.y);let rendered=lines.map(l=>{let p=l.p.sort((a,b)=>a.i-b.i);return {t:p.map(x=>x.t).join('').trim(),start:p[0].i,end:p.at(-1).i+p.at(-1).t.length,width:Math.round(Math.max(...p.map(x=>x.x+x.w))-Math.min(...p.map(x=>x.x)))}}).filter(l=>l.t);
 const t=full.trim().replace(/\s+/g,' ');if(t.length<2)continue;
 const sig=e.tagName+'|'+(e.getAttribute('class')||'')+'|'+t+'|'+rendered.map(x=>x.t).join('|');if(seen.has(sig))continue;seen.add(sig);
 const issues=[];let words=[...segmenter.segment(full)].filter(w=>w.isWordLike);for(let j=0;j<rendered.length-1;j++){let a=rendered[j],b=rendered[j+1];for(const w of words){if(w.index<a.end&&w.index+w.segment.length>b.start&&a.end<=b.start&&w.index+w.segment.length>a.end&&/[\p{L}\p{N}]/u.test(w.segment)&&w.segment.length>=2){issues.push({kind:/^[A-Za-z]+$/.test(w.segment)?'en-word':'word-candidate',word:w.segment,at:j});break}}
 if(/\d$/.test(a.t)&&/^(?:km\b|kg\b|m\/s\b|bpm\b|\/km\b|分|秒|回|件|日|時間|%|％)/i.test(b.t))issues.push({kind:'number-unit',at:j});
 if(/^[、。，．！？）］】」』：；!?.,;:)\]]/.test(b.t))issues.push({kind:'line-start-punctuation',at:j});
 }
 if(rendered.length>=2){const l=rendered.at(-1),prior=rendered.at(-2);const ratio=l.width/Math.max(1,prior.width);const count=[...l.t.replace(/\s/g,'')].length;if(ratio<.32&&count<= (doc.lang==='ja'?5:15))issues.push({kind:'short-last-line',ratio:Math.round(ratio*100)/100,count});}
 const st=getComputedStyle(e),b=e.getBoundingClientRect();
 if(rendered.length>1||issues.length)result.push({tag:e.tagName,cls:(e.getAttribute('class')||'').slice(0,180),id:e.id||'',text:t,lines:rendered.map(x=>x.t),lineWidths:rendered.map(x=>x.width),issues,css:{wordBreak:st.wordBreak,overflowWrap:st.overflowWrap,textWrap:st.textWrap||'',whiteSpace:st.whiteSpace,fontSize:st.fontSize},width:Math.round(b.width),explicit:e.querySelector('br')!==null});
 }
 return {blocks:buckets.size,multiline:result.length,results:result};
}"""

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
  go('exploration-tree');topics=page.locator('.xc-groups [data-xc-topic]').evaluate_all('es=>[...new Set(es.map(e=>e.dataset.xcTopic))]');assert len(topics)==20,topics
  go('learning');lessons=page.evaluate("async()=>[...(await import('./ui/learningContentView.js')).CONTEXT_LESSON_IDS]");assert len(lessons)==len(set(lessons))==21,lessons
  report['topics']=topics;report['lessons']=lessons


  report['wrap_rows']=[]
  def scan(name,condition,phase='default'):
   w,h,scale=condition;page.set_viewport_size({'width':w,'height':h});page.evaluate('(s)=>{document.documentElement.style.fontSize=s+"%";window.scrollTo(0,0)}',scale);page.wait_for_timeout(55)
   data=page.evaluate(wrap_measure);report['wrap_rows'].append({'screen':name,'width':w,'height':h,'scale':scale,'phase':phase,**data})
  def audit(name,target,tab=None):
   try:
    page.set_viewport_size({'width':390,'height':844});page.evaluate('document.documentElement.style.fontSize="100%"');go(target)
    if tab:page.locator('[data-tab="'+tab+'"]').click();page.wait_for_timeout(100)
    for c in conditions:scan(name,c)
    # All disclosure contents, including help, only after default sweep.
    opened=page.evaluate("""()=>{let all=[];const collect=r=>{for(const d of r.querySelectorAll('details:not([open])')){let s=d.querySelector(':scope>summary');if(s&&s.getBoundingClientRect().height>0&&!d.closest('.xc-groups,.xc-root.atlas-detail'))all.push(d)}for(const e of r.querySelectorAll('*'))if(e.shadowRoot)collect(e.shadowRoot)};collect(document);window.__wrapOpened=all;all.forEach(d=>d.open=true);return all.length}""")
    if opened:
     page.wait_for_timeout(60)
     for c in [(320,844,100),(390,844,100),(430,932,100),(768,1024,100),(1440,900,100),(320,844,200),(390,844,200),(430,932,200)]:scan(name,c,'expanded')
     page.evaluate("()=>{for(const d of window.__wrapOpened||[])if(d.isConnected)d.open=false}")
   except Exception as e:report['failures'].append({'screen':name,'error':str(e),'traceback':traceback.format_exc()})
  targets={'result':'result?record='+ids[-1],'annotation':annotation.removeprefix('#/') if annotation else 'annotation','dynamic-result':'dynamic-result?record=invalid'}
  for route in routes:audit(route,targets.get(route,route))
  for tab in ['body','fatigue','radar']:audit('result-'+tab,targets['result'],tab)
  audit('run-file',targets['result']+'&report=1')
  for lesson in lessons:audit('lesson-'+lesson,'learning?lesson='+lesson)
  # Record-selected history and exploration filter area; article cards stay excluded.
  go('history');page.locator('[data-history-scope="all"]').click();page.locator('[data-select-id="'+ids[-1]+'"]').click()
  for c in conditions:scan('history-selected',c)
  go('exploration-tree');page.locator('[data-xc-action="record"]').first.click()
  for c in conditions:scan('exploration-record-dialog',c)
  page.locator('.inquiry-dialog [data-run-index]').first.click()
  for c in conditions:scan('exploration-selected',c)
  page.locator('[data-xc-action="memories"]').first.click()
  for c in conditions:scan('exploration-notes-dialog',c)
  ctx.close();browser.close()
except Exception as e:report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 rows=report.get('wrap_rows',[])
 report['summary']={'rows':len(rows),'blocks':sum(r['blocks'] for r in rows),'multiline':sum(r['multiline'] for r in rows),'candidates':sum(bool(x['issues']) for r in rows for x in r['results']),'failures':report['failures'],'errors':report['errors']}
 (out/'wrap-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 print('WRAP_SUMMARY',json.dumps(report['summary'],ensure_ascii=False),flush=True)
assert 'fatal' not in report and not report['failures'] and not report['errors'] and len(report['wrap_rows'])>=len(routes)*len(conditions)
