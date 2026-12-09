"""Actual app: verified note completion, two return routes, and failure preservation."""
import argparse,json,re
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser();p.add_argument('--candidate',type=Path,required=True);p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(a.candidate.resolve())))
thread=Thread(target=server.serve_forever,daemon=True);thread.start();url=f'http://127.0.0.1:{server.server_port}/'
report={'engine':a.engine,'cases':[],'errors':[]}
key='running-app-v2-exploration-notes-v1'
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch()
  for lang,theme,width,size in [('ja','light',390,'standard'),('ja','dark',390,'standard'),('en','light',390,'standard'),('en','dark',390,'standard'),('ja','light',320,'large'),('en','dark',320,'large')]:
   tag=f'{lang}-{theme}-{width}-{size}'
   c=browser.new_context(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
   c.add_init_script("localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps({'language':lang,'theme':theme,'textSize':size,'motion':'reduce'}))+");")
   page=c.new_page();page.on('pageerror',lambda e:report['errors'].append(str(e)))
   page.goto(url+'#/record');expect(page.locator('html')).to_have_attribute('data-app-theme',theme)
   expect(page.locator('script[src$="app.js?v=20261209.uxv4r10"]')).to_have_count(1)
   page.locator('[data-draft="date"]').fill('2026-12-01');page.locator('[data-draft="distance"]').fill('5');page.locator('[data-draft="minutes"]').fill('30');page.locator('[data-manual-gait="RUNNING"]').click();page.locator('[data-open-record-review]').click();page.locator('[data-manual-run-save]').click();page.wait_for_url(re.compile(r'#/result\?record=run-v1-'))
   rid=page.url.split('record=')[1]
   page.evaluate("(r)=>location.hash='#/exploration-tree?record='+encodeURIComponent(r)",rid)
   index=page.locator('.xv2-screen[data-xv2-page=index]');expect(index).to_be_visible();expect(index.locator('[data-xv2-record-file]')).to_have_attribute('href',re.compile(re.escape(rid)))
   index.locator('[data-xv2-field=A]').click()
   index.locator('[data-xv2-related-only]').click()
   article=index.locator('[data-xv2-topic="distance-time-pace"]');expect(article).to_be_visible()
   term='ペース' if lang=='ja' else 'Pacing'
   index.locator('[data-xv2-search]').fill(term);expect(article).to_be_visible()
   def notes():return page.evaluate("(k)=>JSON.parse(localStorage.getItem(k)||'[]')",key)
   def enter():
    article.click();expect(page.locator('[data-v2-article="distance-time-pace"]')).to_be_visible()
    page.locator('[data-v2-open-runfile]').click();expect(page.locator('[data-rfv2-text]')).to_be_visible()
    expect(page.locator('[data-xv2-save-complete]')).to_have_count(0)
   def save(text,success=True,from_article=True):
    page.locator('[data-rfv2-text]').fill(text);page.locator('[data-rfv2-review]').click()
    expect(page.locator('[data-rfv2-save]')).to_be_visible();expect(page.locator('[data-xv2-save-complete]')).to_have_count(0)
    page.locator('[data-rfv2-save]').click()
    if not success:
     expect(page.locator('[data-rfv2-status]')).not_to_be_empty()
     expect(page.locator('[data-rfv2-text]')).to_have_value(text);expect(page.locator('[data-xv2-complete-top]')).to_have_count(0);return
    panel=page.locator('[data-xv2-save-complete]');expect(panel).to_be_visible();expect(page.locator('[data-rfv2-text]')).to_have_count(0)
    expect(panel.locator('[data-xv2-complete-heading]')).to_be_focused()
    expect(panel.locator('[data-xv2-complete-top]')).to_be_visible()
    expect(panel.locator('[data-xv2-complete-article]')).to_have_count(1 if from_article else 0)
    expect(page.locator('.xv2-saved-details')).to_have_attribute('open','')
    expect(page.locator('.xv2-note [data-user-authored]').filter(has_text=text)).to_be_visible()
    g=panel.evaluate("""p=>({page:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,buttons:[...p.querySelectorAll('button')].map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height,role:getComputedStyle(b).getPropertyValue('--rl-button-role').trim()}))})""")
    assert g['page']<=g['viewport']+1 and all(x['h']>=44 and x['w']>=44 for x in g['buttons']),g
    return g
   def verify_index():
    expect(index).to_be_visible();expect(index.locator('[data-xv2-field=A]')).to_have_attribute('aria-pressed','true')
    expect(index.locator('[data-xv2-related-only]')).to_have_attribute('aria-pressed','true')
    expect(index.locator('[data-xv2-search]')).to_have_value(term)
    expect(index.locator('[data-xv2-record-file]')).to_have_attribute('href',re.compile(re.escape(rid)))
   enter();g=save('First test note '+tag);assert len(notes())==1 and notes()[0]['recordId']==rid and notes()[0]['topicId']=='distance-time-pace'
   page.screenshot(path=a.out/(tag+'.png'));page.locator('[data-xv2-complete-top]').click();verify_index()
   expect(index.locator('h1')).to_be_focused();assert page.evaluate('scrollY')<=1
   enter();save('Second test note '+tag);page.locator('[data-xv2-complete-article]').click()
   expect(page.locator('[data-v2-article="distance-time-pace"]')).to_be_visible()
   page.locator('[data-xv2-back]').click();verify_index()
   assert len(notes())==2
   index.locator('[data-xv2-runfile-list]').click();index.locator('[data-xv2-runfile-topic]').select_option('distance-time-pace')
   save('Third test note '+tag,from_article=False);page.locator('[data-xv2-complete-top]').click();verify_index()
   assert len(notes())==3 and all(n['recordId']==rid and n['topicId']=='distance-time-pace' for n in notes())
   before=notes();enter()
   page.evaluate("""k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw Error('synthetic write rejection');return original.call(this,key,value)}}""",key)
   save('Unsaved text '+tag,success=False);assert notes()==before
   report['cases'].append({'case':tag,'geometry':g,'direct_return':True,'article_return':True,'panel_return':True,'failure_retained':True,'saved_notes':len(before)})
   print(tag,json.dumps(report['cases'][-1],ensure_ascii=False),flush=True)
   assert not report['errors'],report['errors'];c.close()
  browser.close()
 report['passed']=True
finally:
 server.shutdown();thread.join(timeout=5);(a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
