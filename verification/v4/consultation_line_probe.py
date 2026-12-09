"""Measure actual visual line grouping in the consultation header."""
import argparse
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser()
p.add_argument('product',type=Path)
p.add_argument('out',type=Path)
p.add_argument('--engine',choices=['chromium','webkit'])
p.add_argument('--assert-balanced',action='store_true')
a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=a.product.resolve())) as server:
 thread=threading.Thread(target=server.serve_forever,daemon=True)
 thread.start()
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
   page.goto(f'http://127.0.0.1:{server.server_port}/#/consultation')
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
   context.close()
   browser.close()
 (a.out/'lines.json').write_text(json.dumps(report,indent=2))
 server.shutdown()
 thread.join()
