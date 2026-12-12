"""Normal app boot, actual navigation and IndexedDB. Synthetic test profile."""
import argparse,json,traceback
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('--product',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True);p.add_argument('--public-url');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
s=None
if a.public_url:
 if a.public_url!='https://peanutsdx53-lgtm.github.io/run-app/':raise ValueError('Unexpected public origin')
 base=a.public_url
else:
 s=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()));Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/'
report={'engine':a.engine,'lang':a.lang,'theme':a.theme,'errors':[],'screens':{},'passed':False}
try:
 with sync_playwright() as pw:
  b=getattr(pw,a.engine).launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,color_scheme=a.theme,reduced_motion='reduce')
  c.add_init_script('''(()=>{if(sessionStorage.getItem('exploration-profile'))return;sessionStorage.setItem('exploration-profile','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'reduce'}));})()'''.replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)))
  page=c.new_page();page.set_default_timeout(12000);q=page.locator;page.on('pageerror',lambda e:report['errors'].append(str(e)))
  def shown(sel):expect(q(sel).first).to_be_visible()
  def click(sel):q(sel).first.tap()
  def capture(label,sel):
   shown(sel);page.evaluate('''async()=>{window.scrollTo(0,0);document.querySelectorAll('main img').forEach(e=>e.loading='eager');await document.fonts.ready;await Promise.all([...document.querySelectorAll('main img')].map(e=>e.decode().catch(()=>{})))}''');page.wait_for_timeout(150)
   v=page.evaluate('''sel=>{const root=document.querySelector(sel),main=document.querySelector('#app .app-shell>.main-frame>.main-content'),frame=main.parentElement,st=getComputedStyle(main),probe=document.createElement('div');probe.style.background='var(--rl-v4-canvas)';main.append(probe);const expected=getComputedStyle(probe).backgroundColor;probe.remove();const css=e=>{const z=getComputedStyle(e),r=e.getBoundingClientRect();return {text:e.innerText,box:[r.width,r.height],color:z.color,background:z.backgroundColor,image:z.backgroundImage,border:z.borderRadius,weight:z.fontWeight,size:z.fontSize,fill:z.webkitTextFillColor}};const relevant={};for(const key of ['.xv2-context','.xv2-run-metrics','.xv2-run-metric:first-child .xv2-run-value b','.xv2-field-rail','.xv2-list-group>h2','.xv2-hero','.xv2-chapter>h2','.rfv2-text-section','.rfv2-text-section textarea']){const e=root.matches(key)?root:root.querySelector(key)||document.querySelector(key);if(e&&e.getClientRects().length)relevant[key]=css(e)}return {viewport:innerWidth,width:document.documentElement.scrollWidth,rootFont:getComputedStyle(document.documentElement).fontSize,nav:!!document.querySelector('.mobile-nav:not([hidden])'),expected,background:st.backgroundColor,frame:getComputedStyle(frame).backgroundColor,broken:[...document.querySelectorAll('main img')].filter(e=>!e.naturalWidth).length,root:css(root),relevant,controls:[...root.querySelectorAll('button,a')].filter(e=>e.getClientRects().length).map(e=>({text:e.innerText,h:e.getBoundingClientRect().height,w:e.getBoundingClientRect().width,sourceLink:e.matches('footer a')})),count:document.querySelectorAll('[data-xv2-topic]').length}}''',sel)
   report['screens'][label]=v;page.screenshot(path=a.out/f'{label}.png',animations='disabled');assert v['width']==v['viewport'] and v['viewport']==390 and v['nav'] and v['broken']==0,v
   if label in ('article','supplement','note','saved'):assert v['background']==v['expected'] and v['frame']==v['expected'],v
   if label in ('selected','unselected','result-entry'):
    assert v['count']==22 and 'gradient' in v['relevant']['.xv2-context']['image'],v
   if label in ('selected','result-entry'):
    assert v['relevant']['.xv2-run-metrics']['background']=='rgba(0, 0, 0, 0)' and v['relevant']['.xv2-run-metrics']['image']=='none' and v['relevant']['.xv2-run-metrics']['border']=='0px',v
    assert v['relevant']['.xv2-run-metric:first-child .xv2-run-value b']['weight']=='780',v
    assert all(t['h']>=44 and t['w']>=44 for t in v['controls'] if t['h']>0 and not t['sourceLink']),v
   print(label,'PASS',flush=True)
  try:
   page.goto(base);expect(q('html')).to_have_attribute('data-app-theme',a.theme);page.wait_for_function('window.appBoot?.isReady===true',timeout=15000)
   click('.mobile-nav [href="#/exploration-tree"]');capture('unselected','.xv2-screen[data-xv2-page=index]');click('.mobile-nav [href="#/home"]');shown('.hx-start-primary');click('.hx-start-primary')
   q('[data-draft=date]').fill('2026-12-10');q('[data-draft=distance]').fill('6');q('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]')
   click('main a[href="#/record-course"]');q('[data-draft=courseName]').fill('いつものコース' if a.lang=='ja' else 'Usual route');click('[data-rv-grade=FLAT]');click('[data-rv-surface-mode=SINGLE]');click('[data-rv-surface=track]');click('[data-rv-apply]')
   click('[data-open-record-review]');shown('.rr-hero');click('[data-review-jump-scope]');shown('#rr-save-scope');click('[data-manual-run-save]');shown('.rv4-distance strong');expect(q('.rv4-distance strong')).to_have_text('6.00');rid=page.url.split('record=')[-1].split('&')[0];assert rid.startswith('run-v1-')
   click('[data-result-knowledge=explore]');shown('.xv2-context-selected');capture('result-entry','.xv2-screen[data-xv2-page=index]');assert '6.00' in q('.xv2-run-summary').inner_text();click('.knowledge-return');shown('.rv4-distance strong');click('.mobile-nav [href="#/exploration-tree"]');shown('[data-xv2-select-run]');click('[data-xv2-select-run]');click('[data-xv2-run-index]');shown('.xv2-context-selected');capture('selected','.xv2-screen[data-xv2-page=index]')
   rail=q('.xv2-fields');before=rail.evaluate('e=>e.scrollLeft');click('[data-xv2-field-scroll=next]');page.wait_for_function('n=>document.querySelector(".xv2-fields").scrollLeft>n',arg=before);click('[data-xv2-field=D]');expect(q('[data-xv2-topic]')).to_have_count(5);click('[data-xv2-reset]');expect(q('[data-xv2-topic]')).to_have_count(22)
   click('[data-xv2-related-only]');assert q('[data-xv2-topic]').count()<22;click('[data-xv2-reset]');expect(q('[data-xv2-topic]')).to_have_count(22)
   click('[data-xv2-runfile-list]');q('[data-xv2-runfile-topic]').select_option('running-effort');shown('.rfv2-editor');capture('note','.rfv2-editor')
   memo='次の走行では疲労感を確認したい。' if a.lang=='ja' else 'Check perceived effort next time.';q('[data-rfv2-text]').fill(memo);click('[data-rfv2-review]');shown('[data-rfv2-save]');click('[data-rfv2-close]');expect(q('[data-rfv2-text]')).to_have_value(memo);click('[data-rfv2-review]');click('[data-rfv2-save]');shown('[data-xv2-save-complete]');capture('saved','.xv2-screen[data-xv2-page=runfile]');click('[data-xv2-complete-top]');shown('.xv2-context-selected');click('[data-xv2-record-file]');shown('[data-ra-tab=record]');click('[data-ra-tab=notes]');expect(q('[data-run-file-memos]')).to_contain_text(memo);click('.ra-file-back');shown('.xv2-context-selected')
   click('[data-xv2-topic=running-effort]');capture('article','.xv2-article');click('[data-v2-supplement=running-effort]');capture('supplement','.xv2-supplement');click('[data-xv2-back]');shown('.xv2-article');click('[data-xv2-back]');shown('.xv2-context-selected');click('[data-xv2-clear-run]');shown('.xv2-context:not(.xv2-context-selected)');expect(q('[data-xv2-runfile-list]')).to_have_count(0)
   page.reload();shown('[data-xv2-select-run]');click('[data-xv2-select-run]');click('[data-xv2-run-index]');click('[data-xv2-record-file]');click('[data-ra-tab=notes]');expect(q('[data-run-file-memos]')).to_contain_text(memo);assert not report['errors'],report;report['passed']=True
  except Exception:report['traceback']=traceback.format_exc();print(report['traceback'],flush=True);page.screenshot(path=a.out/'failure.png',animations='disabled')
  finally:c.close();b.close()
finally:
 if s:s.shutdown()
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
raise SystemExit(0 if report['passed'] else 1)
