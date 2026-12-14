"""H11 actual full-app boot, real browser navigation and real IndexedDB.
Disposable synthetic user profile; no patching app runtime or storage APIs.
"""
import argparse,json,sys,traceback,hashlib
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('--product',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True);p.add_argument('--release',default='20261212.publication6');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/';report={'engine':a.engine,'base':base,'cases':[],'passed':False}
READ='''async ({id,field})=>{const ref={sourceType:'MANUAL',recordId:id};const [m,r,p]=await Promise.all([import('./ui/annotationStore.js'),import('./ui/annotationReadModel.js'),import('./ui/recordRef.js')]);const parent=await p.resolveRecord(ref);if(!parent.ok)throw Error(JSON.stringify(parent));const o=await m.openAnnotationStore();if(!o.ok)throw Error(JSON.stringify(o));try{const result=await r.readEffectiveAnnotation(o.value.db,ref,field);return {result,original:parent.value.record};}finally{o.value.db.close();}}'''
METRICS='''e=>{const c=getComputedStyle(e),icon=e.querySelector('svg'),label=e.querySelector('span'),r=e.getBoundingClientRect(),i=icon?.getBoundingClientRect(),l=label?.getBoundingClientRect();return {text:e.innerText,box:[r.width,r.height],gap:i&&l?l.left-i.right:null,font:c.fontFamily,spacing:label?getComputedStyle(label).letterSpacing:c.letterSpacing,lineHeight:label?getComputedStyle(label).lineHeight:c.lineHeight,padding:[c.paddingLeft,c.paddingRight],outer:document.documentElement.scrollWidth-innerWidth}}'''
try:
 with sync_playwright() as pw:
  b=getattr(pw,a.engine).launch()
  try:
   for lang,theme,w in [(a.lang,a.theme,390)]:
    c=b.new_context(viewport={'width':w,'height':844},is_mobile=True,has_touch=True,color_scheme=theme,reduced_motion='reduce');case={'lang':lang,'theme':theme,'errors':[],'dialogs':[],'consoleErrors':[],'checks':{}};report['cases'].append(case);choices=[]
    c.add_init_script('''(()=>{if(sessionStorage.getItem('h7-profile'))return;sessionStorage.setItem('h7-profile','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'reduce'}));})()'''.replace('LANG',json.dumps(lang)).replace('THEME',json.dumps(theme)))
    page=c.new_page();page.set_default_timeout(12000);q=page.locator
    page.on('pageerror',lambda e:case['errors'].append(str(e)))
    page.on('console',lambda m:case['consoleErrors'].append(m.text) if m.type=='error' else None)
    def dialog(d):
     decision=choices.pop(0) if choices else 'unexpected';case['dialogs'].append({'type':d.type,'decision':decision,'message':d.message});d.accept() if decision=='accept' else d.dismiss()
    page.on('dialog',dialog)
    def shown(sel): expect(q(sel).first).to_be_visible()
    def click(sel): q(sel).first.click()
    def route(hash): page.wait_for_function('h=>location.hash===h',arg=hash)
    def screenshot(label):page.evaluate('document.fonts.ready');page.screenshot(path=a.out/f'{lang}-{theme}-{label}.png',animations='disabled',full_page=True)
    def metrics(sel,key):
     shown(sel);v=q(sel).first.evaluate(METRICS);case['checks'][key]=v;assert v['box'][1]>=44 and v['gap']>=7 and v['outer']==0 and float(v['spacing'].removesuffix('px'))>0,v
    def canvas(label):
     result=page.evaluate("""()=>{const main=document.querySelector('#app .app-shell>.main-frame>.main-content'),frame=main.parentElement,page=document.querySelector('.ax-page'),style=getComputedStyle(main),ink=getComputedStyle(document.querySelector('.ax-heading h1'));const probe=document.createElement('div');probe.style.background='var(--rl-v4-canvas-wash,none),var(--rl-v4-canvas)';main.append(probe);const expected=getComputedStyle(probe);const exp={color:expected.backgroundColor,image:expected.backgroundImage};probe.remove();const rgb=s=>{const m=s.match(/rgba?\((\d+(?:\.\d+)?)[, ]+\s*(\d+(?:\.\d+)?)[, ]+\s*(\d+(?:\.\d+)?)/);return m?m.slice(1,4).map(Number):null};const lum=c=>c.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((t,x,i)=>t+x*[.2126,.7152,.0722][i],0);const stops=[style.backgroundColor,...style.backgroundImage.matchAll(/rgba?\([^)]*\)/g)].map(x=>rgb(typeof x==='string'?x:x[0])).filter(Boolean);const heads=[...page.querySelectorAll('.ax-heading h1,.ax-h4-picker:not([hidden]) h2,.ax-h4-picker:not([hidden]) h3')].filter(e=>e.getClientRects().length);const ratios=heads.map(e=>{const s=getComputedStyle(e),fg=rgb(s.webkitTextFillColor)||rgb(s.color);return {text:e.innerText,color:s.color,min:fg?Math.min(...stops.map(bg=>(Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05))):0}});return {actual:{color:style.backgroundColor,image:style.backgroundImage},expected:exp,frame:getComputedStyle(frame).backgroundColor,padding:[style.paddingLeft,style.paddingRight,style.paddingTop],width:document.documentElement.scrollWidth,viewport:innerWidth,ratios,nav:!!document.querySelector('.mobile-nav:not([hidden])'),editorCss:document.querySelector('link[href*="annotationEditor.css"]')?.getAttribute('href')};}""")
     # Registered legacy alias is valid only if the active RC1 worker and exact candidate bytes agree.
     page.wait_for_function("navigator.serviceWorker.controller !== null",timeout=15000)
     page.wait_for_function("!!document.querySelector('link[href*=annotationEditor]')?.sheet",timeout=15000)
     css=page.evaluate('''async release=>{
       const link=document.querySelector('link[href*="annotationEditor.css"]');
       const url=new URL(link.href);const canonical=new URL('./ui/annotationEditor.css?v='+release,location.href);
       const w=navigator.serviceWorker.controller;
       const observed=await new Promise(resolve=>{const channel=new MessageChannel();const timer=setTimeout(()=>{channel.port1.close();resolve(null)},3000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data?.release||null)};w.postMessage({type:'RUNNING_APP_GET_RELEASE'},[channel.port2]);});
       const digest=async response=>{if(!response||!response.ok)return null;return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')};
       const fetched=await fetch(url.href,{cache:'no-store'});
       const cache=await caches.match(canonical.href);
       return {release:observed,pathOK:url.origin===canonical.origin&&url.pathname===canonical.pathname,alias:url.search,loaded:!!link.sheet,fetched:await digest(fetched),cached:await digest(cache)};
     }''',a.release)
     expected_css=hashlib.sha256((a.product/'ui/annotationEditor.css').read_bytes()).hexdigest()
     result['cssIdentity']=css
     case['checks']['canvas_'+label]=result
     assert css['release']==a.release and css['pathOK'] and css['alias'] in ('?v=20261213.publication13','?v='+a.release) and css['loaded'] and css['fetched']==expected_css and css['cached']==expected_css,css
     assert result['actual']==result['expected'] and result['frame']==result['expected']['color'] and result['padding']==['0px','0px','0px'] and result['width']==result['viewport'] and result['nav'],result
     assert result['ratios'] and all(x['min']>=4.5 for x in result['ratios']),result
    def read(field='memo'):
     return page.evaluate(READ,{'id':rid,'field':field})
    def state(status,text=None):
     page.wait_for_function('''async ({id,status,text})=>{const ref={sourceType:'MANUAL',recordId:id};const m=await import('./ui/annotationStore.js'),r=await import('./ui/annotationReadModel.js');const o=await m.openAnnotationStore();if(!o.ok)return false;try{const x=await r.readEffectiveAnnotation(o.value.db,ref,'memo');return x.ok&&x.value.status===status&&(text===null||x.value.latest?.payload?.text===text);}finally{o.value.db.close()}}''',arg={'id':rid,'status':status,'text':text})
     page.wait_for_function("()=>!document.querySelector('[data-ax-dirty]')||document.querySelector('[data-ax-dirty]').hidden")
     v=read();assert v['result']['ok'] and v['original']==original,v;return v['result']['value']
    def decline_traversal(direction,editor_hash,expected):
     before=len(case['dialogs']);choices.append('dismiss');page.evaluate(f'history.{direction}()');page.wait_for_function('h=>location.hash===h',arg=editor_hash);page.wait_for_timeout(300);expect(q('[name=text]')).to_have_value(expected);assert len(case['dialogs'])==before+1 and not choices,case['dialogs']
    try:
     page.goto(base);expect(q('html')).to_have_attribute('data-app-theme',theme);page.wait_for_function('window.appBoot?.isReady===true',timeout=15000);page.goto(base+'#/home');shown('.hx-start-primary');q('.hx-start-primary').first.tap()
     q('[data-draft=date]').fill('2026-12-08');q('[data-draft=distance]').fill('6');q('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]')
     click('main a[href="#/record-course"]');q('[data-draft=courseName]').fill('H11 synthetic loop');click('[data-rv-grade=FLAT]');click('[data-rv-surface-mode=SINGLE]');click('[data-rv-surface=track]');click('[data-rv-apply]')
     click('main a[href="#/record-reflection"]');q('[data-draft=memo]').fill('Original synthetic memo');click('[data-apply]');click('[data-open-record-review]');shown('.rr-hero');click('[data-review-jump-scope]');shown('#rr-save-scope');click('[data-manual-run-save]');shown('.rv4-distance strong');expect(q('.rv4-distance strong')).to_have_text('6.00');rid=page.url.split('record=')[-1].split('&')[0];assert rid.startswith('run-v1-')
     original=read()['original'];assert read()['result']['value']['status']=='NO_ANSWER';case['checks']['original_saved']=True
     click('.mobile-nav [href="#/history"]');click('.h4-scope-link[data-history-scope=all]');target=f'[data-select-id="{rid}"]';click(target);shown('[data-history-detail]');assert q(target).count()==0;metrics('[data-detail-back]','history_back');screenshot('detail');click('[data-annotate-record]');shown('[data-ax-picker]');editor_hash=page.evaluate('location.hash');assert editor_hash.startswith('#/annotation?');expect(q('[data-ax-detail-back]')).to_have_attribute('href','#/history');metrics('[data-ax-detail-back]','editor_back');canvas('picker');screenshot('picker');click('[data-ax-field=memo]');shown('[data-ax-form]');metrics('[data-ax-back-items]','fields_back');canvas('editor');screenshot('editor');q('[name=text]').fill('H11 unsaved draft');shown('[data-ax-dirty]')
     # Same-document anchor guard and foreground refresh.
     before=len(case['dialogs']);choices.append('dismiss');click('.mobile-nav [href="#/home"]');route(editor_hash);expect(q('[name=text]')).to_have_value('H11 unsaved draft');assert len(case['dialogs'])==before+1 and not choices
     page.evaluate("window.dispatchEvent(new Event('focus'))");page.wait_for_timeout(400);expect(q('[name=text]')).to_have_value('H11 unsaved draft')
     decline_traversal('back',editor_hash,'H11 unsaved draft');case['checks']['declined_back_preserves_input']=True
     # Accept a later traversal, then Forward back to the exact editor entry.
     before=len(case['dialogs']);choices.append('accept');page.evaluate('history.back()');route('#/history');shown('[data-history-detail]');assert len(case['dialogs'])==before+1 and not choices;page.evaluate('history.forward()');route(editor_hash);shown('[data-ax-picker]');click('[data-ax-field=memo]');shown('[data-ax-form]');q('[name=text]').fill('H11 first persisted later memo');click('[data-ax-save]');v=state('ACTIVE','H11 first persisted later memo');assert v['latest']['operation']=='ADD' and v['previous']==[] and v['latest']['timeBasis']=='UNKNOWN' and v['latest']['declaredPhase']=='UNSPECIFIED';case['checks']['actual_add']=True;canvas('saved_editor');screenshot('saved-editor')
     # Make a Forward entry while clean, traverse back, then decline Forward.
     click('.mobile-nav [href="#/home"]');route('#/home');shown('.hx-start-primary');page.evaluate('history.back()');route(editor_hash);shown('[data-ax-picker]');click('[data-ax-field=memo]');expect(q('[name=text]')).to_have_value('H11 first persisted later memo');q('[name=text]').fill('H11 corrected later memo');click('[data-ax-context] > summary');canvas('expanded');screenshot('expanded');q('[name=declaredPhase][value=DURING]').check();q('[name=timeBasis][value=RECALLED]').check();click('[data-ax-context] > summary');decline_traversal('forward',editor_hash,'H11 corrected later memo');click('[data-ax-save]');v=state('ACTIVE','H11 corrected later memo');assert v['latest']['operation']=='CORRECT' and len(v['previous'])==1 and v['latest']['timeBasis']=='RECALLED' and v['latest']['declaredPhase']=='DURING';case['checks']['actual_correct_and_declined_forward']=True
     page.evaluate('history.forward()');route('#/home');shown('.hx-start-primary');page.evaluate('history.back()');route(editor_hash);shown('[data-ax-picker]');click('[data-ax-field=memo]');expect(q('[name=text]')).to_have_value('H11 corrected later memo');click('.ax-h4-retract > summary');choices.append('accept');click('[data-ax-retract]');v=state('RETRACTED');assert v['latest']['operation']=='RETRACT' and len(v['previous'])==2;case['checks']['actual_retract']=True
     # Reopen a real store after app reload; original and chain remain identical.
     page.reload();shown('[data-ax-picker]');click('[data-ax-field=memo]');shown('[data-ax-form]');v=state('RETRACTED');assert [x['operation'] for x in v['previous']]+[v['latest']['operation']]==['ADD','CORRECT','RETRACT'];case['checks']['reload_chain_and_original']=True
     # Two stale requests for the same head on another editable field: actual DB,
     # production validation and atomic write, without touching the original.
     race=page.evaluate('''async id=>{const ref={sourceType:'MANUAL',recordId:id};const [c,e]=await Promise.all([import('./ui/annotationEditorCore.js'),import('./ui/annotationEditor.js')]);const q1=c.makePostHocRequest(ref,'environmentNote','SAVE','NO_ANSWER',{text:'race A'}),q2=c.makePostHocRequest(ref,'environmentNote','SAVE','NO_ANSWER',{text:'race B'});if(!q1.ok||!q2.ok)throw Error(JSON.stringify([q1,q2]));const results=await Promise.all([e.commitPostHocRequest(q1.request),e.commitPostHocRequest(q2.request)]);return results.map(x=>({ok:x.ok,code:x.code||null}));}''',rid);case['checks']['race']=race;assert sum(x['ok'] for x in race)==1 and any(x['code']=='HEAD_CONFLICT' for x in race),race;assert read()['original']==original
     assert not choices and not any(x['decision']=='unexpected' for x in case['dialogs']) and not case['errors'],case;case['passed']=True;print(lang,'PASS',flush=True)
    except Exception:
     case['traceback']=traceback.format_exc();print(case['traceback'],flush=True);print('console errors',case['consoleErrors'],flush=True)
     try:screenshot('failure')
     except Exception:pass
    finally:c.close();(a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
  finally:b.close()
 report['passed']=len(report['cases'])==1 and all(x.get('passed') for x in report['cases'])
finally:
 s.shutdown();(a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
raise SystemExit(0 if report['passed'] else 1)
