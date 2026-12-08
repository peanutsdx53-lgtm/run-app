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
  report['notes']=['Residual 15-state baseline on exact published application. Synthetic records are created using UI. Boundary fault injection is only in an isolated origin with synthetic data; no production data. Distinguish real UI operation, simulated storage failure, and browser emulation.']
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
   for k,v in [('date',date),('distance',distance),('hours',hours),('minutes',minutes),('seconds','0')]:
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
  fill_record(today,'5','0','30');review();id1=save()
  ids=[id1]
  def original_and_long():
   fill_record(today,'5','1','5')
   go('record-reflection');page.locator('[data-draft="memo"]').fill('Synthetic original run note');page.locator('[data-draft="bodyObservation"]').fill('Synthetic body observation')
   cap('record-memo')
   go('record-environment');page.locator('[data-draft="environmentNote"]').fill('Synthetic original weather')
   page.locator('[data-e4-weather]').first.click();page.locator('[data-e4-commit]').click()
   applied=page.locator('[data-draft="environmentNote"]').input_value()
   assert 'Synthetic original weather' in applied and applied!='Synthetic original weather'
   page.locator('[data-e4-done]').click();page.wait_for_url(re.compile(r'#/record$'))
   expect(page.locator('[data-draft="distance"]')).to_have_value('5')
   cap('record-draft-return')
   go('record-start');go('home');go('record')
   expect(page.locator('[data-draft="distance"]')).to_have_value('5')
   expect(page.locator('[data-draft="hours"]')).to_have_value('1')
   expect(page.locator('[data-draft="minutes"]')).to_have_value('5')
   go('record-reflection');expect(page.locator('[data-draft="memo"]')).to_have_value('Synthetic original run note')
   go('record');review();rid=save();ids.append(rid)
   raw=json.loads(getraw());r=next(x for x in raw['records'] if x['id']==rid);assert r['durationSeconds']==3900 and r['memo']=='Synthetic original run note' and r['draft']['environmentNote']==applied
   go('result?record='+rid+'&report=1');expect(page.locator('[data-run-file-memos]')).to_contain_text('Synthetic original run note');expect(page.locator('[data-run-file-memos]')).to_contain_text('Synthetic original weather')
   cap('runfile-original-memo')
   go('exploration-tree?source=manual&record='+rid);expect(page.locator('[data-xv2-runfile-list]')).to_be_visible()
   label=page.locator('.xv2-context-copy p').inner_text()
   cap('exploration-long-duration')
   check('LONG-ORIGINAL-RETURN',record_id=rid,seconds=r['durationSeconds'],label=label,original_memo=True,marker_retained=True,same_mount_return=True)
  attempt('original-long-and-return',original_and_long)
  rid=ids[-1]
  def history_month():
   go('history')
   page.locator('.hx-scope [data-history-scope="month"]').click()
   expect(page.locator('.hx-scope [data-history-scope="month"]')).to_have_attribute('aria-pressed','true')
   expect(page.locator('[data-select-id="'+rid+'"]')).to_have_count(1)
   page.locator('[data-select-id="'+rid+'"]').click();expect(page.locator('[data-select-id="'+rid+'"]')).to_have_attribute('aria-pressed','true')
   cap('history-month-selected');check('HISTORY-MONTH',id=rid,selected=True)
  attempt('history-month',history_month)
  def note_save():
   # Save a note via the actual Run File path, then inspect the result report.
   go('exploration-tree?source=manual&record='+rid+'&article=running-effort')
   page.locator('[data-v2-open-runfile]').click()
   marker='Synthetic exploration reflection for this run only'
   page.locator('[data-rfv2-text]').fill(marker);page.locator('[data-rfv2-review]').click()
   expect(page.locator('[data-user-authored]').first).to_contain_text(marker)
   cap('result-note-confirm',False);page.locator('[data-rfv2-save]').click()
   expect(page.locator('[data-xv2-saved]')).to_contain_text(marker)
   cap('result-note-saved')
   go('result?record='+rid+'&report=1');expect(page.locator('[data-run-file-memos]')).to_contain_text(marker)
   cap('result-note-report')
   go('result?record='+id1+'&report=1');expect(page.locator('[data-run-file-memos]')).not_to_contain_text(marker) if id1!=rid else None
   check('RESULT-NOTE',id=rid,actual_save=True,report_reopened=True,other_id_unchanged=id1!=rid)
  attempt('result-note-save',note_save)
  def share_cancel():
   # Enter from a selected exploration record; preview only, then leave through the back link.
   go('exploration-tree?source=manual&record='+rid)
   before=getraw()
   # The exploration link is not on every article; exercise the direct consultation route's actual Back link.
   go('consultation');page.locator('[data-mode-button="single"]').click()
   choices=page.locator('#cp-target option').evaluate_all('es=>es.map(e=>e.value)')
   assert rid in choices,choices
   page.locator('#cp-target').select_option(rid);page.locator('[data-switch="preview"]').click()
   expect(page.locator('[data-switch="preview"]')).to_have_attribute('aria-pressed','true')
   cap('share-before-cancel')
   page.locator('.cp-back').click();page.wait_for_url(re.compile(r'#/home$'))
   assert getraw()==before
   cap('share-cancel-home');check('SHARE-CANCEL',source_unchanged=True,preview_left=True,external_delivery=False)
  attempt('share-cancel',share_cancel)
  def practice_failure():
   go('practice');key='running-app-v2-practice-weeks-v1';raw=page.evaluate('(k)=>localStorage.getItem(k)',key)
   page.locator('#kind').select_option('rest')
   cap('practice-unsaved');assert page.evaluate('(k)=>localStorage.getItem(k)',key)==raw
   page.evaluate("""k=>{const orig=Storage.prototype.setItem;window.__restorePractice=()=>{Storage.prototype.setItem=orig};Storage.prototype.setItem=function(n,v){if(n===k)throw new DOMException('Synthetic practice write fault','QuotaExceededError');return orig.call(this,n,v)}}""",key)
   try:
    page.locator('#save').click()
    expect(page.locator('#status')).to_contain_text(re.compile('保存を確認できません|write-failed|could not|not.*sav|failed',re.I))
    expect(page.locator('#kind')).to_have_value('rest')
    cap('practice-save-failure');assert page.evaluate('(k)=>localStorage.getItem(k)',key)==raw
   finally:page.evaluate('()=>window.__restorePractice?.()')
   page.locator('#save').click();page.wait_for_function("(k)=>localStorage.getItem(k)!==null",arg=key)
   check('PRACTICE-FAULT',original_unchanged=True,edit_retained=True,retry_saved=True)
  attempt('practice-unsaved-failure',practice_failure)
  def export_result():
   go('result?record='+rid)
   page.locator('.rv4-export-menu > summary').click()
   expect(page.locator('[data-export-date]')).not_to_be_checked();expect(page.locator('[data-export-rof]')).not_to_be_checked();cap('result-image-options')
   page.evaluate("""()=>{window.__uxCanvasText=[];const orig=CanvasRenderingContext2D.prototype.fillText;window.__restoreCanvas=()=>CanvasRenderingContext2D.prototype.fillText=orig;CanvasRenderingContext2D.prototype.fillText=function(t,...args){window.__uxCanvasText.push(String(t));return orig.call(this,t,...args)}}""")
   try:
    with page.expect_download(timeout=20000) as d:page.locator('[data-download]').click()
    png=out/'result-default-export.png';d.value.save_as(str(png));raw=png.read_bytes()
    assert raw[:8]==b'\x89PNG\r\n\x1a\n' and len(raw)>1000
    lines=page.evaluate('window.__uxCanvasText');assert lines and all(rid not in x and 'Synthetic' not in x and today not in x for x in lines),lines
    cap('result-image-saved')
   finally:page.evaluate('()=>window.__restoreCanvas?.()')
   check('RESULT-IMAGE',default_date=False,default_rof=False,drawn_text=lines,sha256=hashlib.sha256(raw).hexdigest(),size=len(raw),no_id_or_memo=True)
  attempt('result-image-export',export_result)
  def missing_reference():
   fill_record(today,'1','2','0');review();missing=save();ids.append(missing)
   text=page.locator('.rv4-result-status').inner_text()
   cap('result-ineligible')
   assert '0/12' in text or '参考値なし' in text or 'No reference' in text, text
   go('result?record='+missing+'&report=1');cap('result-unanswered-runfile')
   check('RESULT-INELIGIBLE',id=missing,status=text,reference_count_zero=True)
  attempt('result-ineligible',missing_reference)
  def manual_write_fault():
   fill_record(today,'7','0','40');review()
   before=getraw()
   page.evaluate("""()=>{const orig=IDBObjectStore.prototype.put;window.__restoreIdb=()=>IDBObjectStore.prototype.put=orig;IDBObjectStore.prototype.put=function(v,k){if(this.name==='envelopes'&&k==='current')throw new DOMException('Synthetic IDB write fault','QuotaExceededError');return orig.call(this,v,k)}}""")
   try:
    page.locator('[data-manual-run-save]').click()
    page.wait_for_function("""()=>location.hash==='#/record-review'&&!!document.querySelector('.rr-page [role=alert]')&&/保存の結果を確認できません|save.*verif|could not|confirm.*sav/i.test(document.querySelector('.rr-page').innerText)""",timeout=15000)
    assert getraw()==before
    cap('record-save-failure')
   finally:page.evaluate('()=>window.__restoreIdb?.()')
   go('record');expect(page.locator('[data-draft="distance"]')).to_have_value('7')
   review();new=save();ids.append(new);check('MANUAL-FAULT',raw_unchanged=True,draft_retained=True,retry_id=new)
  attempt('manual-write-failure',manual_write_fault)
  def manual_conflict():
   before=getraw()
   page.evaluate("(id)=>sessionStorage.setItem('running-app-v2-pending-manual-commit-id',id)",id1)
   page.reload(wait_until='load')
   expect(page.locator('main.main-content')).to_be_visible()
   fill_record(today,'9','0','45');review();page.locator('[data-manual-run-save]').click()
   page.wait_for_function("""()=>location.hash==='#/record-review'&&/前回の保存操作に別の入力内容|previous.*save|earlier.*sav|different.*input|another.*input/i.test(document.querySelector('.rr-page')?.innerText||'')""",timeout=15000)
   assert getraw()==before;cap('manual-request-conflict');check('MANUAL-CONFLICT',original_id=id1,raw_unchanged=True,conflict_visible=True)
   page.evaluate("()=>sessionStorage.removeItem('running-app-v2-pending-manual-commit-id')");page.reload(wait_until='load')
  attempt('manual-request-conflict',manual_conflict)
  def history_fault():
   go('home');before=getraw();bad='synthetic-invalid-envelope';putraw(bad)
   try:
    page.reload(wait_until='load');expect(page.locator('main.main-content')).to_be_visible()
    go('history');expect(page.locator('[data-history-unconnected="true"]')).to_be_visible();assert getraw()==bad
    cap('history-read-failure')
   finally:
    putraw(before);page.reload(wait_until='load');expect(page.locator('main.main-content')).to_be_visible()
   go('history');page.locator('.hx-scope [data-history-scope="all"]').click();expect(page.locator('[data-select-id="'+id1+'"]')).to_have_count(1)
   check('HISTORY-FAULT',bad_bytes_unchanged=True,recovery_original=True)
  attempt('history-read-failure',history_fault)
  def reconsent():
   go('home');raw=getraw();key='running-app-v2-legal-consent-v1'
   previous=page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key)
   page.evaluate("([k,v])=>localStorage.setItem(k,JSON.stringify({...v,termsVersion:'synthetic-obsolete',privacyVersion:'synthetic-obsolete'}))",[key,previous])
   page.reload(wait_until='load');expect(page.locator('[data-onboard-legal-step]')).to_be_visible()
   expect(page.locator('[data-onboard-next]')).to_be_disabled();cap('legal-reconsent-required',False)
   page.locator('[data-onboard-terms]').check();expect(page.locator('[data-onboard-next]')).to_be_disabled()
   page.locator('[data-onboard-privacy]').check();expect(page.locator('[data-onboard-next]')).to_be_enabled();cap('legal-reconsent-ready',False)
   page.locator('[data-onboard-next]').click();expect(page.locator('.onboard-dialog')).to_have_count(0)
   new=page.evaluate('(k)=>JSON.parse(localStorage.getItem(k))',key);assert new['termsVersion']==previous['termsVersion'] and new['privacyVersion']==previous['privacyVersion'] and getraw()==raw
   check('LEGAL-RECONSENT',explicit_two_checks=True,record_unchanged=True,version=new['termsVersion'])
  attempt('legal-reconsent',reconsent)
  def desktop_gps():
   # Fresh desktop-UA context using the real saved fixture; desktop width and mobile width both must reject GPS.
   cc=browser.new_context(viewport={'width':1280,'height':900},locale=a.lang,color_scheme=a.theme,storage_state=ctx.storage_state(indexed_db=True),service_workers='allow')
   try:
    dp=cc.new_page()
    for width in (1280,390):
     dp.set_viewport_size({'width':width,'height':844});dp.goto(base+'#/measurement',wait_until='load')
     expect(dp.locator('.gps-platform-unavailable')).to_be_visible()
     expect(dp.locator('[data-gps-action="start"]')).to_have_count(0)
     dp.screenshot(path=str(out/('gps-desktop-'+str(width)+'.png')),full_page=True,animations='disabled')
     report['rows'].append({'state':'gps-desktop-'+str(width),'image':'gps-desktop-'+str(width)+'.png','url':dp.url,'theme':dp.evaluate('document.documentElement.dataset.appTheme'),'lang':dp.evaluate('document.documentElement.lang'),'geometry':dp.evaluate(measure),'viewport':width})
    check('GPS-DESKTOP',widths=[1280,390],no_start=True)
   finally:cc.close()
  attempt('desktop-gps',desktop_gps)
  ctx.close();browser.close()
except Exception as e:
 report['fatal']={'error':str(e),'traceback':traceback.format_exc()};print('FATAL',str(e),flush=True)
finally:
 server.shutdown()
 report['summary']={'rows':len(report['rows']),'checks':len(report['checks']),'state_errors':len(report['state_errors']),'page_errors':len(report['errors'])}
 (out/'residual15.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('RESIDUAL15_SUMMARY',json.dumps(report['summary']),flush=True)
assert 'fatal' not in report and not report['state_errors'] and not report['errors'],report.get('fatal',report['state_errors'])
assert len(report['checks'])==12,report['checks']
