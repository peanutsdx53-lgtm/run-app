"""F-06 exact RC17 product: genuine course operations and annotation, synthetic data only."""
import argparse,json,datetime,traceback
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser()
for k in ['baseline','product','out','engine','lang','theme']:p.add_argument('--'+k,required=True)
a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
servers=[]
def serve(d):
 s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=d));Thread(target=s.serve_forever,daemon=True).start();servers.append(s);return f'http://127.0.0.1:{s.server_port}/'
results=[]
urls={'baseline':serve(a.baseline),'candidate':serve(a.product)}
with sync_playwright() as pw:
 browser=getattr(pw,a.engine).launch()
 for width,height,size in [(390,844,'standard'),(320,568,'large')]:
  case={'width':width,'size':size,'versions':{},'checks':[]};results.append(case);prefix=f'{width}-{size}'
  def check(n,ok,detail=None):
   case['checks'].append({'name':n,'ok':bool(ok),'detail':detail});assert ok,(prefix,n,detail)
  for version,url in urls.items():
   v={'errors':[],'states':{}};case['versions'][version]=v
   ctx=browser.new_context(viewport={'width':width,'height':height},is_mobile=width<800,has_touch=width<800,device_scale_factor=1,color_scheme=a.theme,reduced_motion='reduce',timezone_id='Asia/Tokyo')
   prefs=dict(language=a.lang,theme=a.theme,textSize=size,motion='reduce')
   ctx.add_init_script("(()=>{if(sessionStorage.getItem('rc26-fixture'))return;sessionStorage.setItem('rc26-fixture','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(a.lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps(prefs))+")})()")
   page=ctx.new_page();page.set_default_timeout(12000);q=page.locator;page.on('pageerror',lambda e:v['errors'].append(str(e)))
   page.clock.set_fixed_time(datetime.datetime.fromisoformat('2026-12-15T12:00:00+09:00'))
   def loc(s):return q(s).filter(visible=True).first
   def click(s):loc(s).click()
   def go(r):page.evaluate("r=>location.hash='#/'+r",r);page.wait_for_timeout(350)
   def raw():return page.evaluate("async()=>{const m=await import('./ui/manualRunCanonical.js');const r=await m.readCanonical();if(!r.ok)throw Error('read failed');return r.raw}")
   def save(date,distance,mins,gait='RUNNING'):
    go('record');click('[data-record-type=run]');loc('[data-draft=date]').fill(date);loc('[data-draft=distance]').fill(str(distance));loc('[data-draft=minutes]').fill(str(mins));click('[data-manual-gait='+gait+']');click('[data-open-record-review]');click('[data-manual-run-save]');page.wait_for_function("location.hash.startsWith('#/result?record=')");q('.rv4-hero').wait_for(state='visible')
    return page.evaluate("new URLSearchParams(location.hash.split('?')[1]).get('record')")
   def shot(n,s):
    loc(s).evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})");page.wait_for_timeout(200);page.screenshot(path=out/(prefix+'-'+version+'-'+n+'.png'))
   def route(rid,cid):
    go('result?record='+rid+'&compare='+cid+'&view=compare');loc('[data-compare-select]').wait_for(state='visible')
   def inspect(name,cid,compatible):
    expect(loc('[data-compare-select]')).to_have_value(cid);q('.rv4-comparison-table').wait_for(state='visible' if compatible else 'hidden')
    options=q('[data-compare-select] option').evaluate_all('es=>es.map(e=>e.textContent)')
    state={'options':options,'table':loc('.rv4-comparison-table').evaluate("e=>[...e.querySelectorAll('caption,th,td')].map(x=>({tag:x.tagName,text:x.textContent.replace(/\\s+/g,' ').trim(),differenceLabel:x.getAttribute('data-difference-label')}))") if compatible else None,'notice':loc('.rv4-comparison-empty').inner_text() if not compatible else None}
    v['states'][name]=state
    if compatible:
     table=loc('.rv4-comparison-table')
     d=table.evaluate("""e=>{const cells=[...e.querySelectorAll('tbody td:last-child')];const s=e.closest('.rv4-comparison-scroller');return {display:getComputedStyle(e).display,lang:e.matches(':lang(en)'),width:s.clientWidth,root:parseFloat(getComputedStyle(document.documentElement).fontSize),words:cells.flatMap(c=>{let w=document.createTreeWalker(c,NodeFilter.SHOW_TEXT),n,r=[];while(n=w.nextNode()){for(const m of n.textContent.matchAll(/[A-Za-z]{3,}/g)){let a=document.createRange();a.setStart(n,m.index);a.setEnd(n,m.index+m[0].length);r.push({word:m[0],rects:[...a.getClientRects()].map(x=>({y:x.y,left:x.left,right:x.right})),cell:{left:c.getBoundingClientRect().left,right:c.getBoundingClientRect().right}})}}return r})}}""")
     state['layout']=d
     if version=='candidate':
      if a.lang=='en':
       check(name+' English word boundaries',all(len(x['rects'])==1 and x['rects'][0]['left']>=x['cell']['left']-1 and x['rects'][0]['right']<=x['cell']['right']+1 for x in d['words']),d)
       check(name+' both unavailable differences retained',sum(x['word']=='Comparable' for x in d['words'])==2,d)
       check(name+' expected English layout',d['display']==('block' if d['width']<=28*d['root']+1 else 'table'),d)
      else:
       check(name+' Japanese layout unchanged',d['display']==('block' if d['width']<=22*d['root']+1 else 'table'),d)
     if name=='first':
      loc('.rv4-comparison-table tbody tr:nth-child(4)').evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
      page.wait_for_timeout(100);page.screenshot(path=out/(prefix+'-'+version+'-table-words.png'))

    if version=='candidate':
     summary=loc('[data-compare-caption]');expect(summary).to_be_visible()
     text=summary.inner_text();state['caption']=text
     for term in ['2026-12-14','6.00 km','42:00','7:00 /km'] if compatible else ['2026-12-13','3.00 km','30:00','10:00 /km']:
      check(name+' contains '+term,term in text,text)
     if compatible:
      option=loc('[data-compare-select]').evaluate('e=>e.selectedOptions[0].textContent')
      sequence=option.split(' · ')[0] if a.lang=='en' else option.split(' ・ ')[0]
      seq=sequence.removeprefix('Record ').removeprefix('記録')
      check(name+' duplicate sequence retained',seq in ('1/2','2/2') and seq in text,[seq,text])
      expect(summary.locator('.rv4-compare-caption-warning')).to_have_count(0)
     else:expect(summary.locator('.rv4-compare-caption-warning')).to_have_text('Different Activity Type' if a.lang=='en' else '活動種別が異なる')
     d=summary.evaluate("""e=>{const b=e.getBoundingClientRect();return {width:b.width,scroll:e.scrollWidth,client:e.clientWidth,rects:[...e.querySelectorAll('small,strong,span,p')].map(x=>{let r=document.createRange();r.selectNodeContents(x);return [...r.getClientRects()].every(t=>t.left>=b.left-1&&t.right<=b.right+1&&t.top>=b.top-1&&t.bottom<=b.bottom+1)})}}""")
     check(name+' text fully within caption',d['scroll']<=d['client']+1 and all(d['rects']),d)
     check(name+' no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
    if compatible and name=='first':
     region=q('[data-reference-compare-region]')
     choices=region.locator('option').evaluate_all('es=>es.map(e=>e.value)')
     check(version+' 12 region options',len(choices)==12,choices)
     state['regions']=[]
     for choice in choices:
      loc('[data-reference-compare-region]').select_option(choice)
      expect(loc('[data-reference-compare-region]')).to_have_value(choice)
      panel=loc('.rv4-region-compare')
      method=panel.locator('.rv4-region-compare-method')
      expect(method).to_be_visible()
      if not method.evaluate('e=>e.open'):method.locator('summary').click()
      unavailable=panel.locator('.rv4-region-compare-unavailable')
      values=panel.locator('.rv4-region-compare-stats strong').all_text_contents()
      record={'id':choice,'unavailable':unavailable.count()==1,'values':values}
      state['regions'].append(record)
      if version=='candidate':
       if record['unavailable']:
        expect(unavailable).to_have_text('Reference values for this region cannot be compared.' if a.lang=='en' else 'この部位の参考値は比較できません')
       copy=method.inner_text()
       if a.lang=='en':
        check('English scientific explanation '+choice,not any('\u3040'<=ch<='\u9fff' for ch in copy),copy)
       else:
        check('Japanese scientific explanation '+choice,any('\u3040'<=ch<='\u9fff' for ch in copy),copy)
       if choice==choices[0]:shot('region-method','.rv4-region-compare')
     loc('[data-reference-compare-region]').select_option(choices[0])
    shot(name,'[data-compare-caption]' if version=='candidate' else '[data-compare-select]')
   try:
    page.goto(url);page.wait_for_function("window.appBoot?.isReady===true")
    expect(q('html')).to_have_attribute('lang',a.lang);expect(q('html')).to_have_attribute('data-app-theme',a.theme)
    first=save('2026-12-14',6,42);second=save('2026-12-14',6,42);walk=save('2026-12-13',3,30,'WALK');current=save('2026-12-15',5,30)
    original=raw()
    route(current,first);expect(q('[data-compare-select] option')).to_have_count(4);inspect('first',first,True)
    loc('[data-compare-select]').select_option(second);expect(loc('[data-compare-select]')).to_have_value(second);inspect('second',second,True)
    loc('[data-compare-select]').select_option(walk);expect(loc('[data-compare-select]')).to_have_value(walk);inspect('different',walk,False)
    loc('[data-compare-select]').select_option('');expect(loc('[data-compare-select]')).to_have_value('');q('.rv4-comparison-empty').wait_for(state='visible')
    expect(q('[data-compare-caption]')).to_have_count(0);expect(q('.rv4-comparison-table')).to_have_count(0)
    route(current,'run-v1-00000000-0000-0000-0000-000000000000');expect(q('[data-compare-caption]')).to_have_count(0);expect(q('.rv4-comparison-table')).to_have_count(0)
    route(current,second);page.reload();loc('[data-compare-select]').wait_for(state='visible');inspect('reloaded',second,True)
    check(version+' raw records unchanged',raw()==original);check(version+' no page errors',not v['errors'],v['errors'])
   except Exception:
    v['failure']=traceback.format_exc();print(v['failure'],flush=True);page.screenshot(path=out/(prefix+'-'+version+'-failure.png'))
   finally:ctx.close();(out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
  if all('failure' not in v for v in case['versions'].values()):
   for name in ['first','second','different','reloaded']:
    b=case['versions']['baseline']['states'][name];c=case['versions']['candidate']['states'][name]
    check(name+' option labels and comparison output unchanged',all(b[k]==c[k] for k in ['options','table','notice']),{'baseline':b,'candidate':c})
   check('all region comparison statuses and values unchanged',case['versions']['baseline']['states']['first']['regions']==case['versions']['candidate']['states']['first']['regions'])
  (out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 browser.close()
for s in servers:s.shutdown()
assert all('failure' not in v for c in results for v in c['versions'].values()),[(c['width'],k,v.get('failure','')[-800:]) for c in results for k,v in c['versions'].items() if 'failure' in v]
