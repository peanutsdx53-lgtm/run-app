"""Measure actual visual line grouping in the consultation header."""
import argparse
from contextlib import nullcontext
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

p=argparse.ArgumentParser()
p.add_argument('product',type=Path)
p.add_argument('out',type=Path)
p.add_argument('--engine',choices=['chromium','webkit'])
p.add_argument('--assert-balanced',action='store_true')
p.add_argument('--published-release')
a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
origin=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=a.product.resolve())) if not a.published_release else nullcontext()
with origin as server:
 if server:
  thread=threading.Thread(target=server.serve_forever,daemon=True)
  thread.start()
 base=f'http://127.0.0.1:{server.server_port}/' if server else 'https://peanutsdx53-lgtm.github.io/run-app/'
 report={}
 with sync_playwright() as pw:
  for engine in (a.engine,) if a.engine else ('chromium','webkit'):
   binary=os.getenv('RUNLOAD_'+engine.upper())
   browser=getattr(pw,engine).launch(**({'executable_path':binary} if binary else {}))
   context=browser.new_context(viewport={'width':390,'height':844},has_touch=True,service_workers='block')
   context.add_init_script("""(()=>{
    localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:'en'}));
    localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:'en',theme:'dark',textSize:'standard',motion:'system'}));
   })()""")
   page=context.new_page()
   page.goto(base+'#/consultation')
   if a.published_release:
    expect(page.locator(f'script[src$="app.js?v={a.published_release}"]')).to_have_count(1)
    page.goto(base+'#/record')
    page.locator('[data-draft="date"]').fill('2026-12-08')
    page.locator('[data-draft="distance"]').fill('6')
    page.locator('[data-draft="minutes"]').fill('33')
    page.locator('[data-manual-gait="RUNNING"]').click()
    page.locator('[data-open-record-review]').click()
    page.locator('[data-manual-run-save]').click()
    expect(page.locator('.rv4-distance strong')).to_be_visible()
    page.goto(base+'#/consultation')
   h1=page.locator('.cp-head h1')
   h1.wait_for()
   rows=report[engine]=[]
   for width,size in [(320,100),(390,100),(430,100),(320,200),(390,200),(430,200)]:
    page.set_viewport_size({'width':width,'height':844})
    page.evaluate('(size)=>document.documentElement.style.fontSize=size+"%"',size)
    for balance in (False,True):
     if balance: h1.evaluate('h=>h.style.textWrap="balance"')
     else: h1.evaluate('h=>h.style.removeProperty("text-wrap")')
     row=h1.evaluate("""h=>{
      const t=h.firstChild,r=document.createRange(),lines=new Map();
      for(let i=0;i<t.textContent.length;i++){r.setStart(t,i);r.setEnd(t,i+1);const b=r.getBoundingClientRect();const line=lines.get(b.top)||{text:'',left:b.left,right:0};line.text+=t.textContent[i];line.right=Math.max(line.right,b.right);lines.set(b.top,line);}
      const b=h.getBoundingClientRect();
      return {wrap:getComputedStyle(h).textWrap,width:b.width,lines:[...lines.values()].map(x=>[x.text.trim(),Math.round(x.right-x.left)]),scroll:document.documentElement.scrollWidth};
     }""")
     rows.append({'viewport':width,'size':size,'injected':balance,**row})
     if a.assert_balanced and not balance:
      assert row['scroll']==width and row['wrap']=='balance',row
      assert [x[0] for x in row['lines']] in [['Consultation and Sharing'],['Consultation','and Sharing']],row
      page.screenshot(path=a.out/f'{engine}-{width}-{size}.png')
   if a.published_release:
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate('document.documentElement.style.fontSize="100%"')
    for field in ['rof','condition','course','notes']:
     expect(page.locator(f'[data-share="{field}"]')).not_to_be_checked()
    page.locator('[data-mode-button="period"]').click()
    expect(page.locator('[data-mode-button="period"]')).to_have_attribute('aria-pressed','true')
    page.locator('[data-mode-button="single"]').click()
    page.locator('[data-switch="preview"]').click()
    expect(page.locator('[data-switch="preview"]')).to_have_attribute('aria-pressed','true')
    page.locator('[data-switch="edit"]').click()
    expect(page.locator('#cp-target')).to_be_visible()
   context.close()
   browser.close()
 (a.out/'lines.json').write_text(json.dumps(report,indent=2))
 if server:
  server.shutdown()
  thread.join()
