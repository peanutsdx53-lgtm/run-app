"""Synthetic consultation PDF checks; native OS dialogs remain a device test."""
import argparse, json, re, base64
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright, expect
p=argparse.ArgumentParser();p.add_argument('--product',type=Path,required=True);p.add_argument('--engine',required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
 def do_GET(self):
  if self.path=='/__consultation_pdf_test.html':
   body=b'<!doctype html><html lang="ja"><body></body></html>';self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body);return
  super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()));Thread(target=server.serve_forever,daemon=True).start()
setup='''async ({lang,standalone})=>{
 const {renderConsultation,mountConsultation}=await import('./ui/consultationExperience.js');
 const {consultationPdfSnapshot}=await import('./ui/consultationPdf.js');
 document.documentElement.lang=lang;
 Object.defineProperty(navigator,'standalone',{value:standalone,configurable:true});
 window.__prints=0;window.print=()=>{window.__prints++;};
 window.__shares=[];Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});Object.defineProperty(navigator,'share',{value:async data=>{window.__shares.push({type:data.files[0].type,size:data.files[0].size});},configurable:true});
 window.__drawn=[];const original=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(text,...args){window.__drawn.push(String(text));return original.call(this,text,...args);};
 document.body.innerHTML='<div class="cp-app"><div class="main-frame"><div class="main-content">'+renderConsultation()+'</div></div></div>';
 const host=document.querySelector('#consultation-root');const date=new Date().toISOString().slice(0,10);
 const record={id:'manual:test',source:'manual',schema:2,type:'run',date,distanceKm:5,durationSeconds:1800,rofBefore:0,rofAfter:5,courseName:'PRIVATE_COURSE',shoeName:'PRIVATE_SHOE',draft:{activityGait:'RUNNING',runningFormat:'CONTINUOUS',primarySurface:'ASPHALT'},createdAt:date+'T01:00:00Z'};
 mountConsultation(host,{records:[record],conditions:[],errors:[]});
 window.snapshot=()=>consultationPdfSnapshot(host);
 window.choose=(key,value)=>{const input=host.querySelector('[data-share="'+key+'"]');input.checked=value;input.dispatchEvent(new Event('change'));};
 window.note=(key,value)=>{const input=host.querySelector('#cp-'+key);input.value=value;input.dispatchEvent(new Event('input'));};
 window.note('purpose','PRIVATE_PURPOSE');window.note('observation','PRIVATE_OBSERVATION');window.note('question','PRIVATE_QUESTION');
 host.querySelector('[data-switch="preview"]').click();
}'''

def inspect_pdf(data):
 assert data.startswith(b'%PDF-1.4') and data.endswith(b'%%EOF\n')
 pages=int(re.search(rb'/Type /Pages /Count (\d+)',data).group(1));xref=int(re.search(rb'startxref\n(\d+)\n%%EOF',data).group(1));assert data[xref:xref+4]==b'xref'
 lines=data[xref:].splitlines();count=int(lines[1].split()[1]);assert count==3+3*pages
 for i,line in enumerate(lines[3:3+count-1],1):assert data[int(line[:10]):].startswith(f'{i} 0 obj\n'.encode())
 assert data.count(b'/MediaBox [0 0 595.28 841.89]')==pages
 return pages
results=[]
try:
 with sync_playwright() as pw:
  browser=getattr(pw,a.engine).launch()
  for lang,standalone in [('ja',True),('en',False)]:
   c=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block');page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   # Isolated same-origin document, actual application modules; no real records.
   page.goto(f'http://127.0.0.1:{server.server_port}/__consultation_pdf_test.html');page.evaluate(setup,{'lang':lang,'standalone':standalone})
   # The editor has no stylesheet in this isolated document. Use DOM click here;
   # full routed interaction is covered by the normal journey test.
   prepare='#cp-print' if standalone else '[data-consultation-pdf]';out=page.locator('[data-consultation-pdf-output]');save=out.locator('a');share=out.locator('button')
   snapshot=page.evaluate('snapshot()');text=json.dumps(snapshot,ensure_ascii=False);assert 'PRIVATE_' not in text;assert '5.00 km' in text and '6:00 /km' in text and '9/12' in text
   if not standalone:page.locator('#cp-print').evaluate('el=>el.click()');assert page.evaluate('window.__prints')==1
   def make(name):
    page.evaluate('window.__drawn=[]');page.locator(prepare).evaluate('el=>el.click()');expect(save).to_have_attribute('href',re.compile('^blob:'),timeout=30000)
    data=base64.b64decode(page.evaluate('''async()=>{const bytes=new Uint8Array(await (await fetch(document.querySelector('[data-consultation-pdf-output] a').href)).arrayBuffer());let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);}'''))
    pages=inspect_pdf(data);(a.out/f'{lang}-{name}.pdf').write_bytes(data);return pages,page.evaluate('window.__drawn.join("\\n")')
   n,drawn=make('default');assert 'PRIVATE_' not in drawn and '5.00 km' in drawn and '9/12' in drawn
   assert page.evaluate('window.__shares.length')==0;share.evaluate('el=>el.click()');assert page.evaluate('window.__shares.length')==1;assert page.evaluate('window.__shares[0].type')=='application/pdf'
   assert page.evaluate('window.__prints')==(0 if standalone else 1)
   page.evaluate("choose('notes',true);choose('rof',true);choose('course',true);note('purpose','PRIVATE_PURPOSE '+ '長い相談文。'.repeat(400));")
   expect(out).to_have_attribute('hidden','');assert not save.get_attribute('href');long_count,drawn=make('selected');assert all(x in drawn for x in ['PRIVATE_PURPOSE','PRIVATE_OBSERVATION','PRIVATE_QUESTION','PRIVATE_COURSE','PRIVATE_SHOE']);assert long_count>n
   page.evaluate("choose('notes',false);choose('rof',false);choose('course',false);document.querySelector('[data-mode-button=period]').click();choose('trend',true);")
   _,drawn=make('period');assert 'PRIVATE_' not in drawn;assert '5.00 km' in drawn
   page.evaluate("for(const el of document.querySelectorAll('[data-share]'))choose(el.dataset.share,false)");expect(page.locator(prepare)).to_be_disabled();expect(out).to_have_attribute('hidden','');assert not save.get_attribute('href')
   assert not errors,errors;results.append({'language':lang,'standalone_emulated':standalone,'default_pages':n,'selected_pages':long_count,'privacy':True,'share_explicit':True,'native_print_calls':page.evaluate('window.__prints'),'no_selection_disabled':True});c.close()
  browser.close()
finally:server.shutdown();(a.out/'consultation-pdf.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps(results,ensure_ascii=False))
