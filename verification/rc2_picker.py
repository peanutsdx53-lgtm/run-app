"""RC2 10c/10d: full application, real IndexedDB, disposable synthetic profiles.
A separate genuine IDB transaction delays reads without substituting the app's APIs.
Timing is a DOM response measurement, not a physical-device rendering benchmark."""
import argparse,json,traceback
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser()
p.add_argument('--product',type=Path,required=True);p.add_argument('--out',type=Path,required=True)
p.add_argument('--engine',choices=['chromium','webkit'],required=True)
p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True)
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()))
Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/'
report={'engine':a.engine,'lang':a.lang,'theme':a.theme,'passed':False,'checks':[],'errors':[],'timings':[],'scope':'actual app and IDB; synthetic records; genuine competing readwrite transaction, no product or API replacement'}
def check(name,truth,detail=None):
 report['checks'].append(dict(name=name,ok=bool(truth),detail=detail));print(name,bool(truth),flush=True);assert truth,(name,detail)
READ="""async()=>{const c=await import('./ui/manualRunCanonical.js');const x=await c.readCanonical();if(!x.ok)throw Error(JSON.stringify(x));return x.read.records}"""
SEED="""async n=>{const c=await import('./ui/manualRunCanonical.js');const m=await import('./ui/manualRunStore.js');const result=await c.mutate(storage=>{const current=m.readManualRuns(storage);if(!current.ok||!current.records.length)return {ok:false};const template=current.records[0],records=[...current.records];for(let i=records.length;i<n;i++){const name=(i===2||i===3)?'RC2 duplicate':'RC2 synthetic '+String(i).padStart(3,'0');const rec=structuredClone(template);rec.id='run-v1-'+crypto.randomUUID();rec.courseName=name;rec.draft.courseName=name;rec.createdAt=new Date(Date.UTC(2026,11,8,0,0,i)).toISOString();records.push(rec)}storage.setItem(m.MANUAL_RUN_KEY,JSON.stringify({version:m.MANUAL_RUN_VERSION,revision:current.revision+1,records}));return {ok:true}});if(!result.ok)throw Error(JSON.stringify(result));const read=await c.readCanonical();return {ok:read.ok,count:read.read?.records.length}}"""
LOCK="""async()=>{const m=await import('./ui/manualRunCanonical.js');const db=await new Promise((res,rej)=>{const r=indexedDB.open(m.MANUAL_DB,1);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});window.__rc2Lock={active:false,release:false,done:false};const state=window.__rc2Lock;const tx=db.transaction(m.MANUAL_STORE,'readwrite');const store=tx.objectStore(m.MANUAL_STORE);tx.oncomplete=()=>{state.done=true;db.close()};tx.onabort=()=>{state.done=true;state.error='abort';db.close()};tx.onerror=()=>{state.error='error'};const start=performance.now();const next=()=>{const r=store.get(m.MANUAL_ENTRY);r.onsuccess=()=>{state.active=true;if(!state.release&&performance.now()-start<8000)next()};};next();}"""
GEOMETRY="""()=>{const d=document.querySelector('dialog[data-xv2-run-picker]'),h=d.querySelector('.xv2-picker-header'),b=d.querySelector('.xv2-dialog-body'),x=h.querySelector('button'),r=x.getBoundingClientRect(),cards=[...b.querySelectorAll('[data-xv2-run-index]')],rects=cards.map(e=>e.getBoundingClientRect()),hr=h.getBoundingClientRect(),dr=d.getBoundingClientRect();return {count:cards.length,closeHit:!!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-xv2-dialog-close]'),closeInside:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,closeHeight:r.height,headerY:hr.y,scroll:b.scrollTop,scrollRange:b.scrollHeight-b.clientHeight,overlaps:rects.slice(1).filter((q,i)=>q.top<rects[i].bottom-.5).length,cardMin:rects.length?Math.min(...rects.map(q=>q.height)):null,dialogInside:dr.left>=-.5&&dr.right<=innerWidth+.5,bodyOverflow:b.scrollWidth-b.clientWidth,viewport:[innerWidth,innerHeight]}}"""
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch()
  try:
   c=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,color_scheme=a.theme,reduced_motion='reduce')
   c.add_init_script("""(()=>{if(sessionStorage.getItem('rc2-picker-profile'))return;sessionStorage.setItem('rc2-picker-profile','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'reduce'}));})()""".replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)))
   page=c.new_page();page.set_default_timeout(20000);q=page.locator
   page.on('pageerror',lambda e:report['errors'].append(str(e)))
   def click(sel):q(sel).first.click()
   def shown(sel):expect(q(sel).first).to_be_visible()
   page.goto(base);expect(q('html')).to_have_attribute('data-app-theme',a.theme);page.wait_for_function('window.appBoot?.isReady===true')
   page.goto(base+'#/home');shown('.hx-start-primary');q('.hx-start-primary').first.tap()
   q('[data-draft=date]').fill('2026-12-08');q('[data-draft=distance]').fill('6');q('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]')
   click('main a[href="#/record-course"]');q('[data-draft=courseName]').fill('RC2 original');click('[data-rv-grade=FLAT]');click('[data-rv-surface-mode=SINGLE]');click('[data-rv-surface=track]');click('[data-rv-apply]')
   click('[data-open-record-review]');shown('.rr-hero');click('[data-review-jump-scope]');shown('#rr-save-scope');click('[data-manual-run-save]');shown('.rv4-distance strong')
   original=page.evaluate(READ);check('actual UI saved original',len(original)==1 and original[0]['distanceKm']==6)
   picker='dialog[data-xv2-run-picker][open]';opener='[data-xv2-select-run]';body=picker+' .xv2-dialog-body';close=picker+' [data-xv2-dialog-close]';card=picker+' [data-xv2-run-index]'
   def explore():
    page.goto(base+'#/exploration-tree');shown(opener)
   def seed(n):
    state=page.evaluate(SEED,n);check('validated canonical seed '+str(n),state=={'ok':True,'count':n},state)
   seed(100);explore()
   # Hold the actual canonical store write lock; no data are written by this transaction.
   lock=c.new_page();lock.goto(base+'#/home');lock.wait_for_function('window.appBoot?.isReady===true');lock.evaluate(LOCK);lock.wait_for_function('window.__rc2Lock?.active===true')
   page.bring_to_front()
   page.evaluate("""()=>{const t=performance.now();document.querySelector('[data-xv2-select-run]').click();window.__rc2Immediate={ms:performance.now()-t,modal:!!document.querySelector('dialog[data-xv2-run-picker][open]'),status:document.querySelector('dialog[data-xv2-run-picker] [role=status]')?.textContent}}""")
   immediate=page.evaluate('window.__rc2Immediate');report['timings'].append(immediate);check('modal and loading status synchronous while real read is blocked',immediate['modal'] and ('Loading' in immediate['status'] if a.lang=='en' else '読み込み中' in immediate['status']),immediate)
   check('no records before lock release',q(card).count()==0);shown(close);page.screenshot(path=a.out/'loading.png',animations='disabled')
   click(close);expect(q(picker)).to_have_count(0);check('cancel before read completed',lock.evaluate('window.__rc2Lock.active&&!window.__rc2Lock.done') and q(picker).count()==0)
   click(opener);shown(close);check('reopen during blocked read',q(card).count()==0)
   lock.evaluate('window.__rc2Lock.release=true');lock.wait_for_function('window.__rc2Lock.done===true')
   expect(q(card)).to_have_count(100,timeout=20000)
   check('only current picker remains after two read responses',q(picker).count()==1 and q(card).count()==100)
   g=page.evaluate(GEOMETRY);check('100 top geometry',g['closeHit'] and g['closeInside'] and g['dialogInside'] and g['overlaps']==0 and g['scrollRange']>0,g)
   page.screenshot(path=a.out/'100-top.png',animations='disabled')
   page.evaluate("""()=>{const b=document.querySelector('dialog[data-xv2-run-picker] .xv2-dialog-body');b.scrollTop=b.scrollHeight}""")
   page.wait_for_timeout(100);end=page.evaluate(GEOMETRY);check('100 bottom close accessible',end['closeHit'] and end['closeInside'] and end['scroll']>0 and abs(end['headerY']-g['headerY'])<1,end)
   page.screenshot(path=a.out/'100-bottom.png',animations='disabled');click(close);expect(q(picker)).to_have_count(0)
   check('close restores opener focus',page.evaluate("document.activeElement?.hasAttribute('data-xv2-select-run')"))
   # Cancel while leaving the route; old result must not resurrect modal.
   lock.evaluate(LOCK);lock.wait_for_function('window.__rc2Lock?.active===true');page.bring_to_front();click(opener);shown(close);page.evaluate("location.hash='#/home'");lock.evaluate('window.__rc2Lock.release=true');lock.wait_for_function('window.__rc2Lock.done===true');shown('.hx-start-primary');expect(q(picker)).to_have_count(0)
   explore();check('no obsolete picker after route return',q(picker).count()==0)
   seed(500);baseline=page.evaluate(READ);check('original unchanged after seeding',baseline[0]==original[0])
   explore();click(opener);expect(q(card)).to_have_count(500,timeout=20000)
   g=page.evaluate(GEOMETRY);check('500 top geometry',g['closeHit'] and g['closeInside'] and g['dialogInside'] and g['overlaps']==0 and g['scrollRange']>0,g)
   duplicates=q(card).filter(has_text='RC2 duplicate');expect(duplicates).to_have_count(2);labels=duplicates.all_text_contents();check('duplicate record labels distinguished',len(set(labels))==2,labels)
   page.evaluate("""()=>{const b=document.querySelector('dialog[data-xv2-run-picker] .xv2-dialog-body');b.scrollTop=b.scrollHeight}""")
   page.wait_for_timeout(100);end=page.evaluate(GEOMETRY);check('500 bottom geometry',end['closeHit'] and end['closeInside'] and end['scroll']>0 and end['overlaps']==0 and abs(end['headerY']-g['headerY'])<1,end)
   page.screenshot(path=a.out/'500-bottom.png',animations='disabled')
   last=q(card).last;name=last.locator('.xv2-run-course').inner_text();matches=[r for r in baseline if r['courseName']==name];check('last item uniquely identified',len(matches)==1,name)
   last.click();expect(q('.xv2-context-selected .xv2-run-course')).to_have_text(name);expect(q(picker)).to_have_count(0)
   href=q('.xv2-result-link:not([data-xv2-record-file])').get_attribute('href');file_href=q('.xv2-result-link[data-xv2-record-file]').get_attribute('href');check('selected result and record-file identity exact',href=='#/result?record='+matches[0]['id'] and file_href==href+'&report=1&from=explore',{'result':href,'file':file_href})
   check('selection did not alter canonical data',page.evaluate(READ)==baseline)
   check('selection restored focus',page.evaluate("document.activeElement?.hasAttribute('data-xv2-select-run')"))
   page.screenshot(path=a.out/'selected.png',animations='disabled')
   check('no browser page errors',not report['errors'],report['errors']);report['passed']=True
  finally:browser.close()
except Exception:
 report['traceback']=traceback.format_exc();print(report['traceback'],flush=True);raise
finally:
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));s.shutdown()
