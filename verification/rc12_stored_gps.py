"""RC12: disposable synthetic history only. No live capture or coordinates.
Use the supported import and original IndexedDB readers, with an ordinary manual run
from the same date. Check pre-existing values separately from post-hoc events.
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
import re
report={'engine':a.engine,'lang':a.lang,'theme':a.theme,'errors':[],'checks':[],'passed':False}
def check(name,ok,detail=None):
 report['checks'].append([name,bool(ok),detail])
 print('PASS' if ok else 'FAIL',name,detail,flush=True)
SEED="""async()=>{const g=await import('./ui/gpsReplayIndexedDbStore.js');
 const summaries=[null,0,6].map((v,i)=>({schema:2,id:'gps-v2-testcase0'+i,date:'2026-12-08',createdAt:'2026-12-08T01:00:00.000Z',
 activity:'RUNNING',distanceKm:6,activeSeconds:1980,accepted:20,rejected:0,detailSaved:false,
 experience:{source:'USER_REPORTED',rofBefore:v,rofAfter:null,beforeCapturedAt:null,afterCapturedAt:null,memo:'fixture '+i},
 finalReference:{regions:Array.from({length:12},(_,n)=>({regionId:'R'+String(n+1).padStart(2,'0'),value:null,calculationState:'NOT_CALCULABLE'}))}}));
 const wrap=x=>JSON.stringify({format:g.GPS_V2_BACKUP_FORMAT,version:2,summaries:x,details:[]});
 const invalid=await g.importGpsV2Backup(wrap([summaries[0],summaries[0]]));
 const empty=await g.readGpsV2Summaries();
 const added=await g.importGpsV2Backup(wrap(summaries));
 return {invalid:invalid.ok,empty:empty.records?.length,added,ids:summaries.map(x=>x.id)};}"""
READ="""async ([id,field])=>{const ref={sourceType:'GPS_V2',recordId:id};
 const m=await import('./ui/annotationStore.js'),r=await import('./ui/annotationReadModel.js'),o=await m.openAnnotationStore();
 if(!o.ok)throw Error(JSON.stringify(o));try{let x=await r.readEffectiveAnnotation(o.value.db,ref,field);
 if(!x.ok)throw Error(JSON.stringify(x));return x.value;}finally{o.value.db.close()}}"""
ALL="""async mid=>{const g=await import('./ui/gpsReplayIndexedDbStore.js'),p=await import('./ui/recordRef.js');
 const orig=await p.resolveRecord({sourceType:'MANUAL',recordId:mid}),rows=await g.readGpsV2Summaries();
 if(!orig.ok||!rows.ok)throw Error('Unreadable parent');return {manual:orig.value.record,gps:rows.records.sort((a,b)=>a.id.localeCompare(b.id))}}"""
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
   page.on('dialog',lambda d:d.accept() if d.type=='confirm' else d.dismiss())
   seed=page.evaluate(SEED)
   check('duplicate rejected without partial write',seed['invalid']==False and seed['empty']==0,seed)
   assert seed['added']['ok'] and seed['added']['added']==3,seed
   ids=seed['ids']
   baseline=page.evaluate(ALL,rid)
   check('source values',[r['experience']['rofBefore'] for r in baseline['gps']]==[None,0,6])
   def shot(name): page.screenshot(path=a.out/(name+'.png'),full_page=True,animations='disabled')
   page.goto(base+'#/history')
   click('.h4-scope-link[data-history-scope=all]')
   print('pre-restart snapshot after direct fixture import',q('[data-select-id]').evaluate_all("els=>els.map(e=>e.dataset.selectId)"),flush=True)
   shot('before-cold-start')
   # The fixture is imported by a storage module after the first app boot, outside
   # the app's import UI. Start again against truly pre-existing records.
   page.reload(wait_until='load')
   page.wait_for_function('window.appBoot?.isReady===true')
   click('.h4-scope-link[data-history-scope=all]')
   print('after startup',q('[data-select-id]').evaluate_all("els=>els.map(e=>e.dataset.selectId)"),flush=True)
   for record in [rid]+ids:expect(q('[data-select-id="'+record+'"]')).to_have_count(1)
   check('same date and distance preserve four distinct IDs',q('[data-select-id]').count()==4)
   shot('history')
   def open_field(i,field='rofBefore'):
    page.goto(base+'#/annotation?source=gps-v2&record='+ids[i])
    page.reload(wait_until='load')
    click('[data-ax-field="'+field+'"]')
    shown('[data-ax-form] [name=score]')
    page.wait_for_timeout(350)
   def original(i,expected,tag):
    label=q('.ax-compare > div').first.locator('p').first.inner_text().strip()
    note=q('.ax-footnote').last.inner_text().strip()
    localized=not re.search('[ぁ-んァ-ン一-鿿]',label+note) if a.lang=='en' else bool(re.search('[ぁ-んァ-ン一-鿿]',label+note))
    value=(label in ['未回答','Not answered','Unanswered','Not Answered']) if expected is None else label==str(expected)+(' / 10 (self-reported)' if a.lang=='en' else ' / 10（本人申告）')
    check(tag+' original value and language',localized and value and 'GPS' in note,[label,note])
    shot(tag)
   for i,x in enumerate([None,0,6]):
    open_field(i)
    original(i,x,'before-'+str(i))
    check('no implicit later answer '+str(i),page.evaluate(READ,[ids[i],'rofBefore'])['status']=='NO_ANSWER')
   open_field(0,'rofAfter')
   original(0,None,'after-missing')
   for bad in ['','11']:
    q('[name=score]').fill(bad)
    click('[data-ax-save]')
    expect(q('.ax-error').first).to_be_visible()
    check('invalid input preserves missing '+repr(bad),page.evaluate(READ,[ids[0],'rofAfter'])['status']=='NO_ANSWER')
   q('[name=score]').fill('0')
   click('[data-ax-save]')
   page.wait_for_function('async id=>{const read='+READ+';return (await read([id,"rofAfter"])).status==="ACTIVE"}',arg=ids[0])
   page.wait_for_function("()=>!document.querySelector('[data-ax-dirty]')||document.querySelector('[data-ax-dirty]').hidden")
   open_field(0,'rofAfter')
   original(0,None,'after-revisit')
   v=page.evaluate(READ,[ids[0],'rofAfter'])
   check('zero is explicit, separate and unused in science',v['status']=='ACTIVE' and v['latest']['payload']=={'score':0} and v['provenance']=='POST_HOC_SELF_REPORT' and v['scientificRecalculation']==False)
   check('other fields and parent IDs untouched',all(page.evaluate(READ,[id,k])['status']=='NO_ANSWER' for id in ids for k in ['rofBefore','rofAfter'] if (id,k)!=(ids[0],'rofAfter')))
   check('original GPS and manual values unchanged',page.evaluate(ALL,rid)==baseline)
   check('no page errors',not report['errors'],report['errors'])
   report['passed']=all(x[1] for x in report['checks'])
   assert report['passed']
  except Exception:
   try:page.screenshot(path=a.out/'failed.png',full_page=True)
   except Exception:pass
   raise
  finally:b.close()
except Exception:
 report['traceback']=traceback.format_exc();print(report['traceback'],flush=True);raise
finally:
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
 s.shutdown()
