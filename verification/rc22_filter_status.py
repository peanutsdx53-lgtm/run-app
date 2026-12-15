"""RC22 conditional filter status. Real app, disposable profiles, synthetic data."""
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
p.add_argument('--width',type=int,required=True);p.add_argument('--height',type=int,required=True);p.add_argument('--size',default='standard')
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()))
Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/'
report={'engine':a.engine,'lang':a.lang,'theme':a.theme,'passed':False,'checks':[],'errors':[] ,'width':a.width,'height':a.height,'text':a.size,'scope':'UI, actual IDB with synthetic data; simulated cutout via CSS on guide only'}
def check(name,truth,detail=None):
 report['checks'].append(dict(name=name,ok=bool(truth),detail=detail));print(name,bool(truth),flush=True);assert truth,(name,detail)
READ="""async()=>{const c=await import('./ui/manualRunCanonical.js');const x=await c.readCanonical();if(!x.ok)throw Error(JSON.stringify(x));return x.read.records}"""
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch()
  try:
   c=browser.new_context(viewport={'width':a.width,'height':a.height},is_mobile=True,has_touch=True,color_scheme=a.theme,reduced_motion='reduce')
   c.add_init_script("""(()=>{if(sessionStorage.getItem('rc2-picker-profile'))return;sessionStorage.setItem('rc2-picker-profile','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:SIZE,motion:'reduce'}));})()""".replace('SIZE',json.dumps(a.size)).replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)))
   page=c.new_page();page.set_default_timeout(6500);q=page.locator
   page.on('pageerror',lambda e:report['errors'].append(str(e)))
   def click(sel):q(sel).first.click()
   def shown(sel):expect(q(sel).first).to_be_visible()
   page.goto(base);expect(q('html')).to_have_attribute('data-app-theme',a.theme);page.wait_for_function('window.appBoot?.isReady===true')
   page.goto(base+'#/home');shown('.hx-start-primary');q('.hx-start-primary').first.tap()
   q('[data-draft=date]').fill('2026-12-15');q('[data-draft=distance]').fill('5');q('[data-draft=minutes]').fill('30');click('[data-manual-gait=RUNNING]')

   click('[data-open-record-review]');shown('.rr-hero');click('[data-review-jump-scope]');shown('#rr-save-scope');click('[data-manual-run-save]');shown('.rv4-distance strong')
   original=page.evaluate(READ);check('actual UI saved original',len(original)==1 and original[0]['distanceKm']==5)
   def shot(name):
    page.wait_for_timeout(320)
    page.screenshot(path=a.out/(name+'.png'),animations='disabled')
   def center(el):
    el.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
   def tap(sel):
    el=q(sel).first;expect(el).to_be_visible();center(el);el.tap()
   def box(sel):
    return q(sel).first.bounding_box()
   def inside(el):
    return el.evaluate("""el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}""")
   cta='[data-result-knowledge=explore]'
   expect(q(cta+' strong')).to_have_text('この走行の関連記事を読む' if a.lang=='ja' else 'Read articles about this run')
   center(q(cta));shot('result');q(cta).tap()
   sel='.xv2-context-selected';shown(sel)
   change='[data-xv2-select-run]';clear='[data-xv2-clear-run]';notes='[data-xv2-runfile-list]'
   result='.xv2-result-link:not([data-xv2-record-file])';file='[data-xv2-record-file]'
   href='#/result?record='+original[0]['id']
   check('correct destinations',q(result).get_attribute('href')==href and q(file).get_attribute('href')==href+'&report=1&from=explore')
   page.wait_for_timeout(250);shot('run')
   boxes=[box(x) for x in (change,clear,result,file,notes)]
   u,v,r,f,m=boxes
   check('touch height and widths',all(z['height']>=43.9 and z['width']>=43.9 and z['x']>=0 and z['x']+z['width']<=a.width+1 for z in boxes),boxes)
   check('aligned management',abs(u['width']-v['width'])<1 and abs(u['y']-v['y'])<1 and v['x']-u['x']-u['width']>=7)
   check('separate disclosures',abs(r['width']-f['width'])<1 and m['y']-max(z['y']+z['height'] for z in [r,f])>=8 and abs(m['x']-r['x'])<1 and abs(f['x']+f['width']-m['x']-m['width'])<1)
   tap(notes);expect(q(notes)).to_have_attribute('aria-expanded','true');shown('[data-xv2-runfile-topic]');tap(notes);expect(q(notes)).to_have_attribute('aria-expanded','false')
   tap(change);shown('[data-xv2-run-index]');q('[data-xv2-dialog-close]').tap();shown(sel)
   tap(clear);expect(q(sel)).to_have_count(0);tap(change);tap('[data-xv2-run-index]');shown(sel)
   check('reselect',q(result).get_attribute('href')==href)
   # RC14: relatedness stays independent from category and query; test actual UI.
   rail=q('.xv2-fields')
   status=q('[data-xv2-filter-status]');expect(status).to_be_hidden()
   expect(q('link[href$="runFileV2View.css?v=20261215.rc22"]')).to_have_count(1)
   expect(q('html')).to_have_attribute('lang',a.lang)
   related_label='記録に関連' if a.lang=='ja' else 'Related to run'
   prefix='絞り込み中：' if a.lang=='ja' else 'Active filters: '
   joiner=' ＋ ' if a.lang=='ja' else ' + '
   def assert_status(*terms):
    if terms:
     expect(status).to_be_visible();expect(status).to_have_text(prefix+joiner.join(terms));expect(status).to_have_attribute('role','status')
     check('status readable inside filter card',status.evaluate("e=>{let r=e.getBoundingClientRect(),p=e.closest('.xv2-discover').getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1&&e.scrollWidth<=e.clientWidth+1&&r.width>0&&getComputedStyle(e).visibility==='visible'}"))
    else:expect(status).to_be_hidden()

   related='[data-xv2-related-only]'
   allfield='[data-xv2-field=""]'
   check('related chip immediately after All',rail.locator('button').nth(1).get_attribute('data-xv2-related-only') is not None)
   check('no separate legend or filter row',q('.xv2-filter-line,.xv2-legend').count()==0)
   def items():
    return q('[data-xv2-topic]').evaluate_all("els=>els.map(e=>({id:e.dataset.xv2Topic,group:e.dataset.field,related:!!e.querySelector('[data-xv2-related-mark]')}))")
   allitems=items();relateditems=[v for v in allitems if v['related']]
   check('fixture has both related and unrelated',0<len(relateditems)<len(allitems))
   tap(related);expect(q(related)).to_have_attribute('aria-pressed','true')
   expect(q(allfield)).to_have_attribute('aria-pressed','true')
   check('related filter exact set',items()==relateditems);assert_status(related_label)
   rb=box(related)
   check('related chip tap size',rb['height']>=43.9 and rb['width']>=43.9)
   shot('related-selected')
   g=relateditems[0]['group'];groupbtn='[data-xv2-field="'+g+'"]'
   tap(groupbtn);expect(q(groupbtn)).to_have_attribute('aria-pressed','true');expect(q(related)).to_have_attribute('aria-pressed','true')
   check('category and related intersect',items()==[v for v in relateditems if v['group']==g])
   group_label=q(groupbtn).inner_text().strip()
   assert_status(related_label,group_label)
   before=items()
   for edge in [0,1]:
    rail.evaluate(" (e,edge)=>e.scrollLeft=edge*(e.scrollWidth-e.clientWidth)",edge);page.wait_for_timeout(120)
    assert_status(related_label,group_label);check('scroll leaves result set intact',items()==before)
    check('status outside scroll rail',status.evaluate("e=>!e.closest('.xv2-fields')"))
   center(status);shot('combined-hidden-chip')
   # Article round trip preserves actual filters and their summary.
   if before:
    tap('[data-xv2-topic="'+before[0]['id']+'"]');shown('[data-v2-article]')
    tap('[data-xv2-back]');assert_status(related_label,group_label);check('article return retains filtered IDs',[v['id'] for v in items()]==[v['id'] for v in before])

   tap(related);expect(q(related)).to_have_attribute('aria-pressed','false')
   expect(q(groupbtn)).to_have_attribute('aria-pressed','true')
   check('toggle off retains category',items()==[v for v in allitems if v['group']==g]);assert_status(group_label)
   tap(related);q('[data-xv2-search]').fill('zz__no_article__zz')
   check('query combines with both filters',items()==[]);assert_status(related_label,group_label);center(status);shot('combined-empty')
   tap('[data-xv2-reset]');expect(q(allfield)).to_have_attribute('aria-pressed','true')
   expect(q(related)).to_have_attribute('aria-pressed','false')
   check('reset all filters',items()==allitems and q('[data-xv2-search]').input_value()=='');assert_status();q('[data-xv2-search]').fill('zz__no_article__zz');assert_status();check('search alone stays in search field',items()==[]);tap('[data-xv2-reset]')
   tap(related);tap(groupbtn);assert_status(related_label,group_label);tap(clear);expect(q(related)).to_have_count(0);assert_status(group_label)
   check('clear run removes only related restriction',[v['id'] for v in items()]==[v['id'] for v in allitems if v['group']==g] and not any(v['related'] for v in items()))
   tap('[data-xv2-reset]');assert_status()
   tap(change);tap('[data-xv2-run-index]');shown(sel)
   expect(q(related)).to_have_attribute('aria-pressed','false')
   check('reselect restores availability only',items()==allitems);assert_status()
   check('record unchanged',page.evaluate(READ)==original)
   shot('related-off')
   check('no horizontal document overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
   check('no page errors',not report['errors'],report['errors']);report['passed']=True
  except Exception:
   if 'page' in locals():page.screenshot(path=a.out/'failure.png',animations='disabled')
   raise
  finally:browser.close()
except Exception:
 report['traceback']=traceback.format_exc();print(report['traceback'],flush=True);raise
finally:
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));s.shutdown()
