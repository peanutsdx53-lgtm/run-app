"""Actual application visual audit. No renderer substitutions. All measurements are diagnostic, not full usability acceptance."""
import argparse, hashlib, json, re, threading, traceback, time, statistics, io, math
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
  ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,locale=a.lang,color_scheme=a.theme,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',service_workers='allow',accept_downloads=True)
  ctx.add_init_script("""(()=>{const tx=IDBDatabase.prototype.transaction,get=Storage.prototype.getItem,set=Storage.prototype.setItem;const key='running-app-v2-exploration-notes-v1';const f={manual:false,gps:false,noteRead:false,ack:false,writes:Number(sessionStorage.getItem("__ux_audit_writes")||0)};window.__auditFault=f;window.__auditRaw=()=>get.call(localStorage,key);IDBDatabase.prototype.transaction=function(...args){if((f.manual&&this.name==='running-app-v2-manual-authoritative-v1')||(f.gps&&this.name==='running-app-v2-gps-dynamic-v2'))throw new DOMException('Synthetic isolated read fault','InvalidStateError');return tx.apply(this,args)};Storage.prototype.getItem=function(k){if(k===key&&f.noteRead)throw new DOMException('Synthetic isolated note read fault','SecurityError');return get.call(this,k)};Storage.prototype.setItem=function(k,v){const r=set.call(this,k,v);if(k===key){f.writes++;sessionStorage.setItem("__ux_audit_writes",String(f.writes));if(f.ack){f.ack=false;throw new DOMException('Synthetic acknowledgement fault after write','UnknownError')}}return r}})()""")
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
  report['notes']=['WebKit residual: re-install the identical fault hook on document reload; keep the per-session note-write count. Nine full-app exploration exception states on exact published application. Synthetic records are created using UI. Boundary fault injection is only in an isolated origin with synthetic data; no production data. Distinguish real UI operation, simulated storage failure, and browser emulation.']
  def cap(name,full=True):
   page.wait_for_timeout(80)
   filename=name+'.png'
   page.screenshot(path=str(out/filename),full_page=full,animations='disabled')
   row={'state':name,'image':filename,'url':page.url,'theme':page.evaluate('document.documentElement.dataset.appTheme'),'lang':page.evaluate('document.documentElement.lang'),'geometry':page.evaluate(measure)}
   assert row['theme']==a.theme and row['lang']==a.lang
   report['rows'].append(row)
   print('CAPTURE',name,flush=True)
  def check(name,**details):report['checks'].append({'id':name,**details})
  async_idb=r"""async arg=>await new Promise((resolve,reject)=>{const req=indexedDB.open('running-app-v2-manual-authoritative-v1',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('envelopes',arg.write?'readwrite':'readonly');const s=tx.objectStore('envelopes');let value;const r=arg.write?s.put(arg.value,'current'):s.get('current');r.onsuccess=()=>{value=r.result};tx.oncomplete=()=>{db.close();resolve(value??null)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)}}})"""
  def getraw():return page.evaluate(async_idb,{'write':False})
  def putraw(raw):return page.evaluate(async_idb,{'write':True,'value':raw})
  def fill_record(date,distance,hours,minutes):
   go('record')
   for k,v in [('date',date),('distance',distance),('minutes',str(int(hours)*60+float(minutes)))]:
    page.locator('[data-draft="'+k+'"]').fill(v)
   page.locator('[data-manual-gait="RUNNING"]').click()
  today=page.evaluate("""()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}""")
  def review():
   page.locator('[data-open-record-review]').click()
   page.wait_for_url(re.compile(r'#/record-review$'))
   expect(page.locator('[data-manual-run-save]')).to_be_enabled()
  def save():
   page.locator('[data-manual-run-save]').click()
   page.wait_for_url(re.compile(r'#/result\?record=run-v1-'))
   expect(page.locator('.rv4-distance strong')).to_be_visible()
   return page.url.split('record=')[1]
  # Only inject faults at real browser storage boundaries. Preserve all application code.

  def fault(**kw):page.evaluate("v=>Object.assign(window.__auditFault,v)",kw)
  def notes():return page.evaluate("window.__auditRaw()")
  def writes():return page.evaluate("window.__auditFault.writes")
  def capture(name,dialog=False):
   page.wait_for_timeout(100);cap(name,not dialog)
  def notice():page.wait_for_function("()=>!!document.querySelector('[data-xv2-notice]')?.textContent.trim()")
  def selection():return page.locator('.xv2-context .xv2-result-link').get_attribute('href')
  def choose():page.locator('[data-xv2-select-run]').click()
  def close_list():page.locator('[data-xv2-dialog-close]').click();expect(page.locator('dialog[open]')).to_have_count(0)
  def open_editor(rid,topic):
   go('exploration-tree?source=manual&record='+rid+'&article='+topic)
   page.locator('[data-v2-open-runfile]').click();expect(page.locator('[data-rfv2-text]')).to_be_visible()
  def save_note(text):
   page.locator('[data-rfv2-text]').fill(text)
   page.locator('[data-rfv2-review]').click();expect(page.locator('dialog[open] [data-rfv2-save]')).to_be_enabled()
   page.locator('[data-rfv2-save]').click();expect(page.locator('dialog[open]')).to_have_count(0)
  def empty():
   go('exploration-tree');choose();expect(page.locator('dialog[open]')).to_be_visible();expect(page.locator('[data-xv2-run-index]')).to_have_count(0)
   capture('empty-run-list',True);close_list()
   check('empty-run-list',no_records=True,no_note_write=writes()==0)
  attempt('empty-run-list',empty)
  fill_record(today,'5','0','30');review();id1=save()
  fill_record(today,'6','0','35');review();id2=save()
  assert id1!=id2
  open_editor(id1,'running-effort');save_note('Synthetic seed note for original run')
  expect(page.locator('[data-xv2-saved]')).to_contain_text('Synthetic seed note for original run')
  raw=getraw();note0=notes();w0=writes()
  def guard():
   assert getraw()==raw and notes()==note0 and writes()==w0
  def partial():
   go('exploration-tree');fault(gps=True)
   try:
    choose();expect(page.locator('dialog[open]')).to_be_visible();expect(page.locator('[data-xv2-run-index]')).to_have_count(2)
    expect(page.locator('dialog[open] [role=status]')).to_contain_text(re.compile('一部の記録|Some records are unavailable'))
    capture('partial-run-list',True);close_list()
   finally:fault(gps=False)
   guard();check('partial-run-list',two_verified_manual=True,originals_unchanged=True)
  attempt('partial-run-list',partial)
  def list_failure():
   go('exploration-tree');fault(manual=True,gps=True)
   try:
    choose();expect(page.locator('[data-xv2-notice]')).to_contain_text(re.compile('走行記録を読み取れません|Runs unavailable'))
    expect(page.locator('dialog[open]')).to_have_count(0);capture('run-list-failure')
   finally:fault(manual=False,gps=False)
   guard();check('run-list-failure',no_dialog=True,originals_unchanged=True)
  attempt('run-list-failure',list_failure)
  def select_failure():
   go('exploration-tree?source=manual&record='+id1)
   expect(page.locator('.xv2-result-link')).to_have_attribute('href','#/result?record='+id1)
   choose();expect(page.locator('[data-xv2-run-index]')).to_have_count(2)
   fault(manual=True)
   try:
    # Both options exist; fault applies after reading the list, before resolving selected record.
    page.locator('[data-xv2-run-index]').first.click()
    expect(page.locator('[data-xv2-notice]')).to_contain_text(re.compile('現在の走行選択は変更していません|current run selection is unchanged'))
    assert selection()=='#/result?record='+id1;capture('selection-failure')
   finally:fault(manual=False)
   guard();check('selection-failure',retains_id=id1,originals_unchanged=True)
  attempt('selection-failure',select_failure)
  def notes_failure():
   go('exploration-tree?source=manual&record='+id1)
   expect(page.locator('[data-xv2-runfile-list]')).to_be_visible();fault(noteRead=True)
   try:
    page.locator('[data-xv2-runfile-list]').click()
    expect(page.locator('[data-xv2-retry-notes]')).to_be_visible();capture('notes-read-failure')
   finally:fault(noteRead=False)
   guard();check('notes-read-failure',retry_visible=True,originals_unchanged=True)
   page.locator('[data-xv2-retry-notes]').click();expect(page.locator('[data-xv2-saved] details')).to_be_visible()
   d=page.locator('[data-xv2-saved] details')
   if d.get_attribute('open') is None:d.locator('summary').click()
   expect(page.locator('[data-xv2-saved] [data-user-authored]').first).to_have_text('Synthetic seed note for original run')
   capture('notes-recovery');guard();check('notes-recovery',seed_recovered=True,originals_unchanged=True)
  attempt('notes-read-and-recovery',notes_failure)
  def editor_failure():
   go('exploration-tree?source=manual&record='+id1+'&article=running-effort')
   expect(page.locator('[data-v2-open-runfile]')).to_be_visible();fault(manual=True)
   try:
    page.locator('[data-v2-open-runfile]').click()
    expect(page.locator('[data-xv2-notice]')).to_contain_text(re.compile('記録を確認できません|Could not verify the record'))
    expect(page.locator('[data-v2-article="running-effort"]')).to_be_visible()
    expect(page.locator('[data-rfv2-text]')).to_have_count(0);capture('editor-open-failure')
   finally:fault(manual=False)
   guard();check('editor-open-failure',article_retained=True,originals_unchanged=True)
  attempt('editor-open-failure',editor_failure)
  def known_failure():
   open_editor(id1,'running-effort');draft='Synthetic retained note with known failure'
   fault(noteRead=True)
   try:
    save_note(draft)
    expect(page.locator('[data-rfv2-status]')).to_contain_text(re.compile('保存を完了できません|Save could not be completed'))
    expect(page.locator('[data-rfv2-text]')).to_have_value(draft);expect(page.locator('[data-rfv2-review]')).to_be_enabled()
    capture('known-save-failure')
   finally:fault(noteRead=False)
   guard();check('known-save-failure',draft_retained=True,retry_available=True,originals_unchanged=True)
  attempt('known-save-failure',known_failure)
  def uncertain():
   open_editor(id1,'felt-fatigue');draft='Synthetic note with unconfirmed acknowledgement'
   fault(ack=True)
   try:
    save_note(draft)
    expect(page.locator('[data-rfv2-status]')).to_contain_text(re.compile('保存結果を確認できません|Save could not be verified'))
    expect(page.locator('[data-rfv2-text]')).to_have_value(draft);expect(page.locator('[data-rfv2-review]')).to_be_disabled()
    expect(page.locator('[data-xv2-saved] details[open]')).to_be_visible()
    expect(page.locator('[data-xv2-saved] [data-user-authored]').first).to_have_text(draft)
    capture('unconfirmed-save')
   finally:fault(ack=False)
   after=json.loads(notes());before=json.loads(note0)
   assert len(after)==len(before)+1 and after[1:]==before and after[0]['recordId']==id1 and after[0]['text']==draft and writes()==w0+1 and getraw()==raw
   check('unconfirmed-save',actual_write_once=True,original_note_unchanged=True,parent_unchanged=True,retry_blocked=True,draft_retained=True)
  attempt('unconfirmed-save',uncertain)
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 report['summary']={'rows':len(report['rows']),'checks':len(report['checks']),'state_errors':len(report['state_errors']),'page_errors':len(report['errors'])}
 (out/'exploration-faults.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('EXPLORE_FAULT_SUMMARY',json.dumps(report['summary']),flush=True)
assert 'fatal' not in report and not report['state_errors'] and not report['errors'] and not report['external'],report.get('fatal',report['state_errors'])
assert len(report['checks'])==9 and len(report['rows'])==9
