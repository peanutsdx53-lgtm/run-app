"""RC2 10e/10f: normal app startup, real learning/practice routes, no component injection.
Standard and app-large text use stored product preferences; 200% uses explicit root override
as a separate stress condition, not OS accessibility certification."""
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
report={'engine':a.engine,'lang':a.lang,'theme':a.theme,'passed':False,'cases':[]}
LEARN="""()=>{const d=document.querySelector('[data-experiment]'),g=document.querySelector('.lc-reading-goal'),f=document.querySelector('.lc-worked-figure'),root=document.querySelector('.lc-root'),r=x=>x.getBoundingClientRect();return {beforeGap:r(d).top-r(g).bottom,afterGap:r(f).top-r(d).bottom,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),rootOverflow:Math.max(0,root.scrollWidth-root.clientWidth),articleWidth:r(document.querySelector('.lc-article')).width,rootFont:getComputedStyle(document.documentElement).fontSize,markers:[...root.querySelectorAll('details>summary')].map(x=>({list:getComputedStyle(x).listStyleType,content:getComputedStyle(x,'::before').content,transform:getComputedStyle(x,'::before').transform,height:r(x).height}))}}"""
PRACTICE="""()=>{const q=s=>document.querySelector(s),sh=q('#practice-surface').shadowRoot,r=x=>{const a=x.getBoundingClientRect();return {x:a.x,y:a.y,w:a.width,h:a.height,b:a.bottom}},desc=x=>{const c=getComputedStyle(x);return {bg:c.backgroundColor,image:c.backgroundImage,display:c.display,visibility:c.visibility,rect:r(x)}},nav=q('.mobile-nav'),links=[...nav.querySelectorAll('a')];return {viewport:[innerWidth,innerHeight],overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),shell:desc(q('.app-shell')),frame:desc(q('.main-frame')),content:desc(q('.main-content')),rail:desc(nav),rootFont:getComputedStyle(document.documentElement).fontSize,links:links.map(x=>{const a=r(x);return {text:x.innerText,...a,hit:a.w>0&&a.h>0&&x.contains(document.elementFromPoint(a.x+a.w/2,a.y+a.h/2))}}),active:sh.querySelector('#guideNav').getAttribute('aria-pressed')}}"""
try:
 with sync_playwright() as pw:
  b=getattr(pw,a.engine).launch()
  try:
   for label,w,h,large,zoom in [('standard',390,844,False,False),('app-large',320,568,True,False),('root200',320,568,True,True),('landscape',844,390,True,True),('desktop',1024,768,False,False)]:
    case={'label':label,'width':w,'height':h,'appLarge':large,'root200':zoom,'checks':[],'errors':[],'passed':False};report['cases'].append(case)
    c=b.new_context(viewport={'width':w,'height':h},is_mobile=w<=844,has_touch=w<=844,color_scheme=a.theme,reduced_motion='reduce')
    c.add_init_script("""(()=>{if(sessionStorage.getItem('rc2-design-profile'))return;sessionStorage.setItem('rc2-design-profile','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:SIZE,motion:'reduce'}));})()""".replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)).replace('SIZE',json.dumps('large' if large else 'standard')))
    page=c.new_page();page.set_default_timeout(15000);q=page.locator
    page.on('pageerror',lambda e:case['errors'].append(str(e)))
    def check(name,truth,detail=None):
     case['checks'].append(dict(name=name,ok=bool(truth),detail=detail));print(label,name,bool(truth),flush=True);assert truth,(name,detail)
    def shot(name):
     page.evaluate('document.fonts.ready');page.screenshot(path=a.out/(label+'-'+name+'.png'),full_page=True,animations='disabled')
    def go(route,selector):
     page.goto(base+'#/'+route);page.wait_for_function('window.appBoot?.isReady===true');expect(q(selector).first).to_be_visible()
     expect(q('html')).to_have_attribute('data-app-theme',a.theme)
     if zoom:page.add_style_tag(content=':root{font-size:32px!important}')
     page.evaluate('document.fonts.ready')
    try:
     go('learning?lesson=activity-types&context=1','.lc-root[data-context-help="activity-types"]')
     m=page.evaluate(LEARN);case['learn']=m
     check('activity article readable and no horizontal overflow',m['articleWidth']>=90 and m['overflow']==0 and m['rootOverflow']==0,m)
     check('five native summaries, themed CSS marker and 44px targets',len(m['markers'])==5 and all(x['list']=='none' and x['content']=='""' and x['height']>=44 for x in m['markers']),m['markers'])
     # Both gaps use one 1.75rem grid gap rather than overlapping margins.
     check('single gap around experiment',abs(m['beforeGap']-m['afterGap'])<1 and 0<m['beforeGap']<=2*float(m['rootFont'].removesuffix('px'))+1,m)
     shot('learning-closed')
     d=q('[data-experiment]');summary=d.locator(':scope>summary')
     check('initial closed',not d.evaluate('e=>e.open'))
     summary.focus();summary.press('Enter');check('keyboard open',d.evaluate('e=>e.open'))
     opened=page.evaluate(LEARN);check('chevron changes direction',opened['markers'][0]['transform']!=m['markers'][0]['transform'])
     opts=d.locator('[data-lc-set="movement"]');check('three example choices',opts.count()==3)
     values=[]
     for i in range(3):
      opts.nth(i).click();check('example '+str(i)+' pressed and focus',opts.nth(i).get_attribute('aria-pressed')=='true' and opts.nth(i).evaluate('e=>e===document.activeElement'))
      values.append(d.locator('.lc-output').all_text_contents())
     case['outputs']=values;check('distinct example outputs',len(set(json.dumps(v,ensure_ascii=False) for v in values))==3)
     shot('learning-open')
     d.locator('[data-lc-reset]').click();check('reset',opts.first.get_attribute('aria-pressed')=='true')
     summary.focus();summary.press('Space');check('keyboard close',not d.evaluate('e=>e.open'))
     for sel in ['[data-context-reasons]','[data-context-sources]']:
      dd=q(sel);ss=dd.locator(':scope>summary');ss.click();check(sel+' open',dd.evaluate('e=>e.open'))
      if 'reasons' in sel:
       for i,inner in enumerate(dd.locator('details').all()):
        ns=inner.locator(':scope>summary');ns.click();check('nested '+str(i)+' open',inner.evaluate('e=>e.open'));ns.click();check('nested '+str(i)+' close',not inner.evaluate('e=>e.open'))
      ss.click();check(sel+' close',not dd.evaluate('e=>e.open'))
     go('practice','#practice-surface')
     expect(q('#planNav')).to_have_attribute('aria-pressed','true');q('#guideNav').click();expect(q('#guideNav')).to_have_attribute('aria-pressed','true')
     page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(150)
     g=page.evaluate(PRACTICE);case['guide']=g
     check('practice guide active and no horizontal overflow',g['active']=='true' and g['overflow']==0,g)
     if w<=800:
      check('actual shell and practice canvas continuous',g['shell']['bg']==g['frame']['bg']==g['content']['bg'],g)
      check('five visible mobile navigation targets',len(g['links'])==5 and all(x['hit'] for x in g['links']),g['links'])
     # Inspect the actual shadow DOM heading and controls in the full application.
     header=page.evaluate("""()=>{const sh=document.querySelector('#practice-surface').shadowRoot,h=sh.querySelector('.practice-main-head'),t=h.querySelector('h1'),b=h.querySelector('.practice-back'),s=h.querySelector('details:not([hidden])>summary'),range=document.createRange();range.selectNodeContents(t);const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}},overlap=(a,b)=>Math.min(a.right,b.right)>Math.max(a.x,b.x)+.5&&Math.min(a.bottom,b.bottom)>Math.max(a.y,b.y)+.5;const title=rect(t),back=rect(b),help=rect(s);return {text:t.textContent,lines:range.getClientRects().length,font:getComputedStyle(t).fontSize,title,back,help,head:rect(h),overlap:overlap(title,back)||overlap(title,help)||overlap(back,help),grid:getComputedStyle(h).gridTemplateColumns}}""")
     case['header']=header
     check('heading and controls do not overlap',not header['overlap'] and header['back']['h']>=44 and header['help']['h']>=44,header)
     q('.practice-main-head').screenshot(path=a.out/(label+'-header.png'),animations='disabled')
     shot('practice-guide')
     help=q('#guideScreenHelp > summary');help.click();check('guide help open',q('#guideScreenHelp').evaluate('e=>e.open'))
     pop=q('#guideScreenHelpCopy').bounding_box();check('help horizontal extent',pop and pop['x']>=-.5 and pop['x']+pop['width']<=w+.5,pop)
     help.click();check('guide help close',not q('#guideScreenHelp').evaluate('e=>e.open'))
     q('#planNav').click();expect(q('#planNav')).to_have_attribute('aria-pressed','true');check('plan return',q('#planNav').get_attribute('aria-pressed')=='true')
     if w<=800:
      q('.mobile-nav a[href="#/home"]').click();expect(q('.hx-start-primary')).to_be_visible();check('actual nav returns home',page.evaluate("location.hash==='#/home'"))
     check('no page errors',not case['errors'],case['errors']);case['passed']=True
    except Exception:
     case['traceback']=traceback.format_exc();print(case['traceback'],flush=True)
     try:shot('failure')
     except Exception:pass
    finally:c.close()
   report['passed']=all(x['passed'] for x in report['cases'])
  finally:b.close()
finally:
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));s.shutdown()
assert report['passed'],[(x['label'],x['passed']) for x in report['cases']]
