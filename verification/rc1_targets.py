from pathlib import Path
import base64,json,argparse
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--product',type=Path,default=Path(__file__).parent/'run-app-main');p.add_argument('--out',type=Path,default=Path(__file__).parent/'c9_tests');p.add_argument('--engine',default='chromium');p.add_argument('--local',action='store_true');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
def url(s):return 'data:text/javascript;base64,'+base64.b64encode(s.encode()).decode()
p=url((a.product/'ui/guidePolicy.js').read_text());g=url((a.product/'ui/operationGuide.js').read_text().replace('./guidePolicy.js?v=20261213.publication13',p))
style='''<style>body{margin:0;background:#fff}.main-content{padding:24px}button,a{display:flex;align-items:center;justify-content:space-between;width:100%;height:54px;background:#285b82;color:white;border:0;border-radius:12px;padding:12px;box-sizing:border-box;font-size:16px;text-decoration:none;margin:8px 0}span[aria-hidden=true]{display:inline-block;margin-right:5px}.rv-primary{border:1px solid #aaa;border-radius:10px;padding:12px;height:150px;background:white;color:#234}.mobile-nav{position:fixed;bottom:0;left:0;right:0;height:70px;background:white;z-index:50}.control{background:#e6ecf3;color:#234}.cover{position:fixed;left:0;top:0;right:0;height:220px;z-index:99;background:white}</style>'''
button=lambda attr,label='Target':f'<button {attr}>{label}<span aria-hidden="true">›</span></button>'
fixtures=[
 ('home.record','home','<a class="hx-start-primary" href="#/record">Record</a>',{'canRecord':True,'todayGuide':'needed'},'CB',None,None),
 ('method.manual','record-start','<a class="rv-method-manual" href="#/record">Manual</a>',{'canRecord':True},'CB',None,None),
 ('record.required','record','<section class="rv-manual"><section class="rv-primary">Required</section></section>',{'activity':'run','requiredValid':False},'AI',None,None),
 ('record.review','record',button('data-open-record-review'),{'activity':'run','requiredValid':True},'CB',None,None),
 ('review.jump','record-review',button('data-review-jump-scope'),{'reviewReady':True},'J',None,None),
 ('review.confirm','record-review',button('data-manual-run-save'),{'reviewReady':True},'CB',None,None),
 ('review.rest','record-review','<div class="rr-page" data-review-source="manual">'+button('data-rest-day-save')+'</div>',{'restReviewReady':True},'CB',None,None),
 ('result.explore','result','<div id="activity-result"></div>',{},'CB','#activity-result','<button id="engage">Engage</button><a data-result-knowledge="explore" href="#/exploration-tree?record=run1">Explore</a>'),
 ('explore.article','exploration-tree','<div id="inquiry-root"><div class="xv2-screen" data-xv2-page="index" data-og-article-chosen="false"><button data-xv2-topic="one">Article<span data-relation-state="pending">•</span></button></div></div>',{'exploreRecordKey':'MANUAL:run1'},'CB',None,None),
 ('explore.note','exploration-tree','<div id="inquiry-root"><div class="xv2-screen" data-xv2-page="article" data-og-note-complete="false"><article class="xv2-article" data-v2-article="one"><button id="engage">Read</button><section class="xv2-reflection">'+button('data-v2-open-runfile')+'</section></article></div></div>',{'exploreRecordKey':'MANUAL:run1'},'CB',None,None),
 ('explore.review','exploration-tree','<div id="inquiry-root"><div class="xv2-screen" data-xv2-page="runfile"><section class="rfv2-editor"><textarea data-rfv2-text></textarea>'+button('data-rfv2-review disabled')+'<p data-rfv2-status></p></section></div></div>',{'exploreRecordKey':'MANUAL:run1'},'CB',None,None),
 ('history.result','history','<div id="activity-history"></div>',{},'J','#activity-history','<button id="engage" data-select-id="run1">Select</button>'),
 ('course.return','record-course',button('id="engage" class="control"','Operate')+button('data-rv-apply'),{},'E',None,None),
 ('rof.return','record-rof',button('id="engage" class="control"','Operate')+button('class="rv4-done rl-record-return"'),{},'E',None,None),
 ('compare.return','record-compare',button('id="engage" class="control"','Operate')+button('data-g4-apply'),{},'E',None,None),
 ('reflection.return','record-reflection',button('id="engage" class="control"','Operate')+button('data-apply'),{},'E',None,None),
 ('environment.return','record-environment',button('id="engage" class="control"','Operate')+button('data-e4-done'),{},'E',None,None),
 ('explore.complete','exploration-tree','<div id="inquiry-root"><div class="xv2-screen" data-xv2-page="runfile"><section class="xv2-save-complete">'+button('data-xv2-complete-top')+'</section><div data-xv2-saved><details class="xv2-saved-details"><summary>Saved notes</summary></details></div></div></div>',{},'E',None,None),
 ('home.result','home','<section class="hx-latest"><button id="engage">Show latest</button><a class="hx-condition-explore" href="#/result?record=run1">Result<span aria-hidden="true">›</span></a></section>',{'todayGuide':'complete'},'E',None,None),
 ('report.article','result','<div id="activity-result"><article data-unified-reflection><button id="engage">Notes</button><a data-og-report-article href="#/exploration-tree?record=run1">Article<span aria-hidden="true">›</span></a></article></div>',{},'E',None,None)
]
init='''async ({module,fixture,route,ctx,shadow,shadowHTML,report})=>{const m=await import(module);window.contextState={route,renderedHash:location.hash,...ctx};const app=document.querySelector('#app');if(shadow){const root=app.querySelector(shadow).attachShadow({mode:'open'});root.innerHTML=document.querySelector('style').outerHTML+shadowHTML;if(route==='history')root.querySelector('#engage').onclick=()=>{root.innerHTML=document.querySelector('style').outerHTML+'<section data-history-detail><button data-open-record><span>Open results</span><span aria-hidden="true">›</span></button></section>'};}let raw=null;window.writes=0;window.g=m.createOperationGuide({app,context:()=>contextState,storage:{getItem:()=>raw,setItem:(k,v)=>{raw=v;writes++}}});window.info=()=>{const e=document.querySelector('.og-motion-layer');return {id:e?.dataset.ogId||null,pattern:e?.dataset.ogMode,level:e?.dataset.ogPriority,cycle:e?.dataset.ogCycle,count:document.querySelectorAll('.og-motion-layer').length,phases:e?[...e.querySelectorAll('[data-og-phase]')].map(x=>[x.dataset.ogPhase,+getComputedStyle(x).opacity]):[],pointer:e&&getComputedStyle(e).pointerEvents,writes}};g.afterRender();}'''
results=[]
def check(n,truth,detail=None):
 results.append(dict(name=n,ok=bool(truth),detail=detail));print(n,bool(truth),flush=True)
with sync_playwright() as pw:
 b=getattr(pw,a.engine).launch(**({'executable_path':'/usr/bin/chromium','args':['--no-sandbox']} if a.local and a.engine=='chromium' else {}))
 for ident,route,markup,ctx,pattern,shadow,shadowHTML in fixtures:
  page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  # report route needs a hash without triggering actual app startup
  page.set_content(style+'<div id="app"><main class="main-content">'+markup+'</main><nav class="mobile-nav"></nav></div>');page.clock.install()
  if ident=='report.article':page.evaluate("location.hash='#/result?record=run1&report=1'")
  page.evaluate(init,dict(module=g,fixture=ident,route=route,ctx=ctx,shadow=shadow,shadowHTML=shadowHTML,report=ident=='report.article'));page.clock.run_for(200)
  if page.locator('#engage').count():
   check(ident+' not before engagement',page.evaluate('info().id') is None,page.evaluate('info()'));page.locator('#engage').click();page.clock.run_for(250)
  if ident=='explore.review':
   check('empty note no cue',page.evaluate('info().id') is None);page.locator('textarea').fill('Synthetic observation');page.locator('[data-rfv2-review]').evaluate('e=>e.disabled=false');page.clock.run_for(200);check('no cue while note input focused',page.evaluate('info().id') is None);page.locator('textarea').blur();page.clock.run_for(200)
  v=page.evaluate('info()');check(ident+' exact target and pattern',v['id']==ident and v.get('pattern')==pattern and v['count']==1 and v['writes']==0 and v['pointer']=='none' and not errors,{'state':v,'errors':errors})
  if pattern in ('CB','AI') and v['id']==ident:
   second='B' if pattern=='CB' else 'I';first='C' if pattern=='CB' else 'A';seek=lambda ms:dict(page.evaluate('ms=>{const e=document.querySelector(".og-motion-layer");e.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=ms});return info().phases}',ms));ph=seek(650);check(ident+' first phase only',ph.get(first,0)>0 and ph.get(second,1)==0,ph);ph=seek(2000);check(ident+' second phase only',ph.get(first,1)==0 and ph.get(second,0)>0,ph);ph=seek(3300);check(ident+' static pause',all(x==0 for x in ph.values()) and page.evaluate('info().id')==ident,ph);page.clock.run_for(5300);check(ident+' repeat',page.evaluate('info().id')==ident)
  if pattern=='E':page.clock.run_for(1900);check(ident+' one cycle only',page.evaluate('info().id') is None,page.evaluate('info()'));page.evaluate('g.afterRender()');page.clock.run_for(1800);check(ident+' does not repeat',page.evaluate('info().id') is None)
  else:
   page.evaluate('contextState.storageFault=true;g.afterRender()');page.clock.run_for(450);check(ident+' storage stop',page.evaluate('info().id') is None)
  page.close()
 # Independent negative checks: exclusion, disabled, multiple exits, no directional arrow.
 for label,route,markup,ctx in [
 ('rest warning','record-review','<section id="rr-review-notice">Warning</section><div class="rr-page" data-review-source="manual">'+button('data-rest-day-save')+'</div>',{'restReviewReady':True,'error':True}),
 ('multiple completion actions','exploration-tree','<div class="xv2-screen" data-xv2-page="runfile"><div class="xv2-save-complete">'+button('data-xv2-complete-top')+button('data-xv2-complete-article')+'</div><div data-xv2-saved><details class="xv2-saved-details"><summary>Saved</summary></details></div></div>',{}),
 ('completion loading','exploration-tree','<div class="xv2-screen" data-xv2-page="runfile"><div class="xv2-save-complete">'+button('data-xv2-complete-top')+'</div><div data-xv2-saved><p role="status">Loading</p></div></div>',{}),
 ('completion read failed','exploration-tree','<div class="xv2-screen" data-xv2-page="runfile"><div class="xv2-save-complete">'+button('data-xv2-complete-top')+'</div><div data-xv2-saved><p role="status">Unavailable</p></div></div>',{}),
 ('completion saved notes open','exploration-tree','<div class="xv2-screen" data-xv2-page="runfile"><div class="xv2-save-complete">'+button('data-xv2-complete-top')+'</div><div data-xv2-saved><details class="xv2-saved-details" open><summary>Saved</summary></details></div></div>',{}),
 ('GPS never','measurement',button('data-open-record-review')+button('data-rest-day-save'),{'requiredValid':True,'restReviewReady':True}),
 ('unrelated article','exploration-tree','<div class="xv2-screen" data-xv2-page="index" data-og-article-chosen="false">'+button('data-xv2-topic="one"')+'</div>',{'exploreRecordKey':'MANUAL:x'}),
 ('disabled exit','record-course',button('id="engage"')+button('data-rv-apply disabled'),{}),
 ('no selected run','exploration-tree','<div class="xv2-screen" data-xv2-page="runfile"><section class="rfv2-editor">'+button('data-rfv2-review')+'</section></div>',{}),
 ('safety article','exploration-tree','<div class="xv2-screen" data-xv2-page="runfile"><section class="rfv2-editor"><p role="note">Warning</p>'+button('data-rfv2-review')+'</section></div>',{'exploreRecordKey':'MANUAL:run1'})]:
  page=b.new_page(viewport={'width':390,'height':844});page.set_content(style+'<div id="app"><main class="main-content">'+markup+'</main></div>');page.clock.install();page.evaluate(init,dict(module=g,fixture=label,route=route,ctx=ctx,shadow=None,shadowHTML=None,report=False));page.clock.run_for(200)
  if page.locator('#engage').count():page.locator('#engage').click();page.clock.run_for(300)
  check(label,page.evaluate('info().id') is None,page.evaluate('info()'));page.close()
 b.close()
(a.out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));print('PASS',sum(x['ok'] for x in results),'/',len(results));assert all(x['ok'] for x in results)
