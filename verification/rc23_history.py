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
from PIL import Image
import io,re
results=[]
urls={'baseline':serve(a.baseline),'candidate':serve(a.product)}
def rgb(s):return [float(x) for x in re.findall(r'[\d.]+',s)[:3]]
def lum(c):
 return sum(w*(v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v,w in zip(c,[.2126,.7152,.0722]))
def contrast(a,b):
 x,y=sorted([lum(a),lum(b)]);return (y+.05)/(x+.05)
with sync_playwright() as pw:
 browser=getattr(pw,a.engine).launch()
 for width,height,size in [(390,844,'standard'),(320,568,'large'),(430,932,'standard')]:
  case={'width':width,'size':size,'versions':{},'checks':[]};results.append(case)
  prefix=f'{width}-{size}'
  def check(n,ok,detail=None):
   case['checks'].append({'name':n,'ok':bool(ok),'detail':detail});assert ok,(prefix,n,detail)
  for version,url in urls.items():
   v={'errors':[],'observations':[]};case['versions'][version]=v
   ctx=browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,device_scale_factor=1,color_scheme=a.theme,reduced_motion='reduce',timezone_id='Asia/Tokyo')
   prefs=dict(language=a.lang,theme=a.theme,textSize=size,motion='reduce')
   ctx.add_init_script("(()=>{if(sessionStorage.getItem('rc23-fixture'))return;sessionStorage.setItem('rc23-fixture','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(a.lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps(prefs))+")})()")
   page=ctx.new_page();page.set_default_timeout(12000);q=page.locator;page.on('pageerror',lambda e:v['errors'].append(str(e)))
   page.clock.set_fixed_time(datetime.datetime.fromisoformat('2026-12-15T12:00:00+09:00'))
   def loc(s):return q(s).filter(visible=True).first
   def click(s):el=loc(s);el.wait_for(state='visible');el.click()
   def go(r):page.evaluate("r=>location.hash='#/'+r",r);page.wait_for_timeout(350)
   def raw():return page.evaluate("async()=>{const m=await import('./ui/manualRunCanonical.js');const d=await import('./ui/restDayStore.js');const r=await m.readCanonical(),rests=d.readRestDays(localStorage);if(!r.ok||!rests.ok)throw Error('read failed');return [...r.read.records,...rests.records]}")
   def history():
    go('history');q('#activity-history .h4-stage').wait_for(state='visible')
   def shot(n,s=None):
    if s:loc(s).evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    page.wait_for_timeout(180);page.screenshot(path=out/(prefix+'-'+version+'-'+n+'.png'))
   def save(date,distance,mins):
    go('record');click('[data-record-type=run]');loc('[data-draft=date]').fill(date);loc('[data-draft=distance]').fill(str(distance));loc('[data-draft=minutes]').fill(str(mins));click('[data-manual-gait=RUNNING]');click('[data-open-record-review]');click('[data-manual-run-save]');page.wait_for_function("location.hash.startsWith('#/result?record=')");q('.rv4-hero').wait_for(state='visible')
    return page.evaluate("new URLSearchParams(location.hash.split('?')[1]).get('record')")
   def ids():return q('#activity-history [data-select-id]').evaluate_all("es=>es.map(e=>e.dataset.selectId)")
   def inspect(name):
    groups=q('#activity-history .h4-day-rows')
    for i in range(groups.count()):
     g=groups.nth(i);g.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})");page.wait_for_timeout(130)
     d=g.evaluate("""e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();const box=x=>{let b=x.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,r:b.right,b:b.bottom}};return {bg:c.backgroundColor,border:c.borderBottomColor,borderWidth:c.borderBottomWidth,radii:[c.borderTopLeftRadius,c.borderTopRightRadius,c.borderBottomLeftRadius,c.borderBottomRightRadius],overflow:c.overflow,box:box(e),rows:[...e.children].map(x=>{let s=getComputedStyle(x);return {id:x.dataset.selectId,bg:s.backgroundColor,pressed:x.getAttribute('aria-pressed'),radii:[s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomLeftRadius,s.borderBottomRightRadius],box:box(x),title:getComputedStyle(x.querySelector('.entry-title')).color,meta:getComputedStyle(x.querySelector('.h4-entry-meta')).color,outline:s.outlineStyle}})}}""")
     v['observations'].append({'state':name,'group':i,'computed':d})
     data=g.screenshot(path=out/(prefix+'-'+version+'-'+name+'-group'+str(i)+'.png'))
     im=Image.open(io.BytesIO(data)).convert('RGB');w,h=im.size
     # Actual painted bottom border, away from rounded corners, and near interior.
     edge=rgb(d['border']);fill=rgb(d['bg'])
     # Screenshot clip can include one extra raster row outside a fractional CSS bound.
     candidates=[[im.getpixel((x,h-i)) for x in range(w//4,3*w//4)] for i in (1,2,3)]
     painted=max(sum(max(abs(p[j]-edge[j]) for j in range(3))<=24 for p in bottom)/max(1,len(bottom)) for bottom in candidates)
     v['observations'][-1]['bottom_edge_fraction']=painted
     if version=='candidate':
      check(name+' group '+str(i)+' four corners',all(x=='14px' for x in d['radii']) and d['borderWidth']=='1px',d)
      check(name+' first and last row corners',d['rows'][0]['radii'][:2]==['13px','13px'] and d['rows'][-1]['radii'][2:]==['13px','13px'],d)
      check(name+' perimeter painted',painted>=.75,painted)
      check(name+' readable group text',all(contrast(rgb(r['title']),fill)>=4.5 and contrast(rgb(r['meta']),fill)>=4.5 for r in d['rows']),d)
      check(name+' touch rows not falsely highlighted',all(r['pressed']=='false' and r['bg']=='rgba(0, 0, 0, 0)' for r in d['rows']),d)
      check(name+' row geometry',all(r['box']['h']>=44 and r['box']['x']>=d['box']['x'] and r['box']['r']<=d['box']['r'] for r in d['rows']),d)
    shot(name,'#activity-history .h4-day-rows' if groups.count() else None)
   try:
    page.goto(url);page.wait_for_function("window.appBoot?.isReady===true")
    expect(q('html')).to_have_attribute('data-app-theme',a.theme);expect(q('html')).to_have_attribute('lang',a.lang)
    history();expect(q('#activity-history .h4-day-rows')).to_have_count(0);shot('empty')
    first=save('2026-12-14',5,30);history();expect(q('#activity-history [data-select-id]')).to_have_count(1);inspect('single')
    second=save('2026-12-14',6,42);third=save('2026-12-15',5.5,42)
    go('record');click('[data-record-type=rest]');loc('[data-draft=date]').fill('2026-12-15');click('[data-open-record-review]');click('[data-rest-day-save]');page.wait_for_timeout(650)
    original=raw();check(version+' four saved records',len(original)==4 and len({r['id'] for r in original})==4,[(r['id'],r['type']) for r in original])
    history();q('#activity-history [data-history-detail]').wait_for(state='visible');click('#activity-history [data-detail-back]');click('#activity-history [data-reset-filters]');expect(q('#activity-history [data-select-id]')).to_have_count(4);expect(q('#activity-history .h4-day-rows')).to_have_count(2)
    expect(q('#activity-history [data-h6-distance]')).to_contain_text('16.5');expect(q('#activity-history [data-h6-duration]')).to_contain_text('01:54:00')
    inspect('multiple')
    loc('#activity-history [data-select-id="'+first+'"]').tap();q('#activity-history [data-history-detail]').wait_for(state='visible')
    expect(q('#activity-history .h5-detail-metrics')).to_contain_text('5.00');click('#activity-history [data-detail-back]');expect(q('#activity-history [data-select-id]')).to_have_count(4)
    inspect('after-return')
    click('#activity-history [data-history-advanced]');click('#activity-history [data-record-kind=rest]');click('#activity-history [data-history-advanced]')
    expect(q('#activity-history .h10-rest')).to_have_count(1);expect(q('#activity-history .h10-run')).to_have_count(0);expect(q('#activity-history [data-h6-distance]')).to_contain_text('16.5');inspect('rest-filter')
    click('#activity-history [data-reset-filters]');expect(q('#activity-history [data-select-id]')).to_have_count(4)
    loc('#activity-history #hx-search').fill('no-such-record');expect(q('#activity-history [data-select-id]')).to_have_count(0);shot('no-match');loc('#activity-history #hx-search').fill('')
    expect(q('#activity-history [data-select-id]')).to_have_count(4);check(version+' original data unchanged',raw()==original)
    check(version+' no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'));check(version+' no JS errors',not v['errors'],v['errors'])
   except Exception:
    v['failure']=traceback.format_exc();print(v['failure'],flush=True);page.screenshot(path=out/(prefix+'-'+version+'-failure.png'))
   finally:ctx.close();(out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 browser.close()
for s in servers:s.shutdown()
assert all('failure' not in v for c in results for v in c['versions'].values()),[(c['width'],k,v.get('failure','')[-600:]) for c in results for k,v in c['versions'].items() if 'failure' in v]
