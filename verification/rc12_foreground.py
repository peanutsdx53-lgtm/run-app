"""RC12: observe trusted signals before separately checking the focus handler. actual saved run, two pages in one disposable browser profile, real IndexedDB.
No application module or storage API patched. Dispatch focus explicitly after bringing the first
page forward because OS foreground delivery varies in headless runners; test the real handler.
"""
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
 def log_message(self,*_): pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()))
Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/'
report={'engine':a.engine,'lang':a.lang,'theme':a.theme,'passed':False,'checks':[],'errors':[],'scope':'real browser, normal application startup, shared storage, explicit foreground event; not a physical device'}
def check(name,truth,detail=None):
 report['checks'].append({'name':name,'ok':bool(truth),'detail':detail});print(name,bool(truth),flush=True);assert truth,(name,detail)
READ="""async id=>{const ref={sourceType:'MANUAL',recordId:id};const [m,r,p]=await Promise.all([import('./ui/annotationStore.js'),import('./ui/annotationReadModel.js'),import('./ui/recordRef.js')]);const parent=await p.resolveRecord(ref);if(!parent.ok)throw Error(JSON.stringify(parent));const o=await m.openAnnotationStore();if(!o.ok)throw Error(JSON.stringify(o));try{const result=await r.readEffectiveAnnotation(o.value.db,ref,'bodyObservation');return {result,original:parent.value.record};}finally{o.value.db.close();}}"""
SNAP="""()=>{const host=document.querySelector('#activity-result'),r=host?.shadowRoot;if(!r)return null;return {sameHost:host===window.__rc1Host,sameTab:r.querySelector('[data-tab=fatigue]')===window.__rc1Tab,tab:r.querySelector('[data-tab][aria-pressed=true]')?.dataset.tab,date:r.querySelector('[data-export-date]')?.checked,rof:r.querySelector('[data-export-rof]')?.checked,menu:r.querySelector('.rv4-export-menu')?.open,distance:r.querySelector('.rv4-distance strong')?.textContent,summary:r.querySelector('[data-posthoc-summary]')?.textContent,route:location.hash}}"""
try:
 with sync_playwright() as pw:
  b=getattr(pw,a.engine).launch()
  try:
   c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,color_scheme=a.theme,reduced_motion='reduce')
   c.add_init_script("""(()=>{if(sessionStorage.getItem('rc1-i10-profile'))return;sessionStorage.setItem('rc1-i10-profile','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'reduce'}));})()""".replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)))
   page=c.new_page();page.set_default_timeout(15000);q=page.locator
   page.on('pageerror',lambda e:report['errors'].append('A:'+str(e)))
   def click(sel):q(sel).first.click()
   def shown(sel):expect(q(sel).first).to_be_visible()
   page.goto(base);expect(q('html')).to_have_attribute('data-app-theme',a.theme)
   page.wait_for_function('window.appBoot?.isReady===true',timeout=15000)
   page.goto(base+'#/home');shown('.hx-start-primary');q('.hx-start-primary').first.tap()
   q('[data-draft=date]').fill('2026-12-08');q('[data-draft=distance]').fill('6');q('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]')
   click('main a[href="#/record-course"]');q('[data-draft=courseName]').fill('RC1 synthetic loop');click('[data-rv-grade=FLAT]');click('[data-rv-surface-mode=SINGLE]');click('[data-rv-surface=track]');click('[data-rv-apply]')
   click('main a[href="#/record-reflection"]');q('[data-draft=memo]').fill('RC1 original synthetic memo');click('[data-apply]');click('[data-open-record-review]');shown('.rr-hero');click('[data-review-jump-scope]');shown('#rr-save-scope');click('[data-manual-run-save]');shown('.rv4-distance strong')
   expect(q('.rv4-distance strong')).to_have_text('6.00')
   rid=page.url.split('record=')[-1].split('&')[0];assert rid.startswith('run-v1-')
   initial=page.evaluate(READ,rid);original=initial['original'];check('original record and absent report',initial['result']['ok'] and initial['result']['value']['status']=='NO_ANSWER')
   click('[data-tab=fatigue]');click('.rv4-export-menu summary');q('[data-export-date]').check();q('[data-export-rof]').check()
   # The link may be hidden only after closing; read its actual href from the product.
   link=q('[data-posthoc-entry]').get_attribute('href')
   page.evaluate("""()=>{window.__rc1Host=document.querySelector('#activity-result');window.__rc1Tab=window.__rc1Host.shadowRoot.querySelector('[data-tab=fatigue]')}""")
   before=page.evaluate(SNAP);check('non-default result view and explicit export choices',before and before['sameHost'] and before['sameTab'] and before['tab']=='fatigue' and before['date'] and before['rof'] and before['distance']=='6.00' and not before['summary'],before)
   page.screenshot(path=a.out/'A-before.png',full_page=True,animations='disabled')
   editor=c.new_page();editor.set_default_timeout(15000);eq=editor.locator
   editor.on('pageerror',lambda e:report['errors'].append('B:'+str(e)))
   editor.on('dialog',lambda dialog:dialog.accept() if dialog.type=='confirm' else dialog.dismiss())
   editor.goto(base+link);editor.wait_for_function('window.appBoot?.isReady===true',timeout=15000)
   expect(eq('[data-ax-picker]')).to_be_visible();eq('[data-ax-field=bodyObservation]').click();expect(eq('[data-ax-form]')).to_be_visible()
   def await_status(status,marker=None):
    editor.wait_for_function("""async ({id,status,marker})=>{const m=await import('./ui/annotationStore.js'),r=await import('./ui/annotationReadModel.js'),o=await m.openAnnotationStore();if(!o.ok)return false;try{const x=await r.readEffectiveAnnotation(o.value.db,{sourceType:'MANUAL',recordId:id},'bodyObservation');return x.ok&&x.value.status===status&&(marker===null||x.value.latest?.payload?.text===marker)}finally{o.value.db.close()}}""",arg={'id':rid,'status':status,'marker':marker},timeout=15000)
    editor.wait_for_function("()=>!document.querySelector('[data-ax-dirty]')||document.querySelector('[data-ax-dirty]').hidden")
    v=editor.evaluate(READ,rid);check('DB '+status+((' '+marker) if marker else ''),v['result']['ok'] and v['original']==original,v['result']['value']['status'])
    return v['result']['value']
   def refresh_and_check(label,marker=None,absent=None):
    page.evaluate("""()=>{window.__foreground=[];
     if(!window.__traceBound){window.__traceBound=true;
      for(const [target,event] of [[window,'focus'],[document,'visibilitychange'],[window,'pageshow']]){
       target.addEventListener(event,e=>window.__foreground.push({event,trusted:e.isTrusted,visible:document.visibilityState,focus:document.hasFocus()}))
      }
     }}""")
    page.bring_to_front()
    page.wait_for_timeout(1400)
    signals=page.evaluate('window.__foreground')
    trusted=any(x['trusted'] and x['visible']=='visible' and (x['event']!='focus' or x['focus']) for x in signals)
    report.setdefault('foreground',[]).append({'label':label,'signals':signals,'trusted':trusted})
    print('FOREGROUND',label,'BROWSER_EVENT' if trusted else 'NO_BROWSER_EVENT',signals,flush=True)
    if not trusted:page.evaluate("window.dispatchEvent(new Event('focus'))")
    page.wait_for_function("""({marker,absent})=>{const text=document.querySelector('#activity-result')?.shadowRoot?.querySelector('[data-posthoc-summary]')?.textContent;return text!==undefined&&(marker===null||text.includes(marker))&&(absent===null||!text.includes(absent))}""",arg={'marker':marker,'absent':absent},timeout=15000)
    now=page.evaluate(SNAP);check(label+' result view unchanged',all(now[k]==before[k] for k in ['sameHost','sameTab','tab','date','rof','menu','distance','route']),now)
    check(label+' original unchanged',page.evaluate(READ,rid)['original']==original)
    # Evaluate actual rendered DOM after English localization, not just HTML generated in isolation.
    locale=page.evaluate("""()=>{const s=document.querySelector('#activity-result').shadowRoot.querySelector('[data-posthoc-summary]');return {aria:s.getAttribute('aria-label'),system:[...s.querySelectorAll('strong,small,.rv4-posthoc-row > span')].map(e=>{const c=e.cloneNode(true);c.querySelectorAll('[data-user-authored]').forEach(x=>x.remove());return c.textContent}),user:[...s.querySelectorAll('[data-user-authored]')].map(e=>({text:e.textContent,children:e.children.length}))}}""")
    wantaria='Original record and later self-reports' if a.lang=='en' else '記録時と後日申告の区別'
    check(label+' accessible label',locale['aria']==wantaria,locale)
    if marker is not None:
     expected=['At recording (original): Not recorded originally','Later self-report (not used in scientific calculations):','Later self-reports are not used in the original scientific calculations or past comparisons. Causes and changes are not automatically determined.'] if a.lang=='en' else ['記録時（原本）：記録時は未入力','後日申告（科学計算に未使用）：','後日申告は元の科学計算・過去比較に使用しません。原因や変化を自動判定しません。']
     check(label+' localized system labels',all(any(w in t for t in locale['system']) for w in expected) and (a.lang!='en' or not any(any('\u3040'<=ch<='\u9fff' for ch in t) for t in locale['system'])),locale)
     check(label+' verbatim escaped user text',locale['user']==[{'text':marker,'children':0}],locale)
    else:check(label+' withdrawn user markup absent',not locale['user'] and not locale['system'],locale)
    page.screenshot(path=a.out/(label+'.png'),full_page=True,animations='disabled')
    editor.bring_to_front()
   marker1='保存';marker2='RC2 <synthetic> & 日本語'
   eq('[name=text]').fill(marker1);eq('[data-ax-save]').click();v=await_status('ACTIVE',marker1);check('append event',v['latest']['operation']=='ADD')
   refresh_and_check('A-added',marker1)
   eq('[name=text]').fill(marker2);eq('[data-ax-save]').click();v=await_status('ACTIVE',marker2);check('correct event',v['latest']['operation']=='CORRECT' and len(v['previous'])==1)
   refresh_and_check('A-corrected',marker2,marker1)
   eq('.ax-h4-retract > summary').click();eq('[data-ax-retract]').click();v=await_status('RETRACTED');check('withdraw event',v['latest']['operation']=='RETRACT' and len(v['previous'])==2)
   refresh_and_check('A-withdrawn',None,marker2);check('no obsolete later report',page.evaluate(SNAP)['summary']=='')
   check('no browser page errors',not report['errors'],report['errors']);report['passed']=True
  finally:b.close()
except Exception:
 report['traceback']=traceback.format_exc();print(report['traceback'],flush=True);raise
finally:
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 s.shutdown()
