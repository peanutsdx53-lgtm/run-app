"""Browser audit of the RunLoad journey in a disposable, pre-onboarded test profile."""
import argparse,json,re
from contextlib import nullcontext
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect

p=argparse.ArgumentParser()
p.add_argument("--product",type=Path,default=Path('journey-r11'))
p.add_argument("--out",type=Path,required=True)
p.add_argument("--release",default="20261209.uxv4r11")
p.add_argument("--engine",choices=("chromium","webkit"),default="chromium")
p.add_argument("--binary")
p.add_argument("--public",action="store_true")
p.add_argument("--expect-resume",action="store_true")
a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=nullcontext() if a.public else ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()))
d={'release':a.release,'engine':a.engine,'cases':[]}
with server as s,sync_playwright() as pw:
 if s:
  Thread(target=s.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{s.server_port}/' if s else 'https://peanutsdx53-lgtm.github.io/run-app/'
 d['base']=base
 b=getattr(pw,a.engine).launch(**({'executable_path':a.binary} if a.binary else {}))
 try:
  for lang,theme,width in [('ja','light',390),('en','dark',320)]:
   c=b.new_context(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,color_scheme=theme)
   case={'language':lang,'theme':theme,'width':width,'screens':{},'errors':[]}
   d['cases'].append(case)
   init='''(()=>{if(sessionStorage.getItem('journey-profile'))return;sessionStorage.setItem('journey-profile','1');
    localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));
    localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'reduce'}));
   })()'''.replace('LANG',json.dumps(lang)).replace('THEME',json.dumps(theme))
   c.add_init_script(init)
   page=c.new_page()
   page.set_default_timeout(4500)
   page.on('pageerror',lambda e:case['errors'].append(str(e)))
   q=page.locator
   def shown(sel):expect(q(sel).first).to_be_visible()
   def click(sel):q(sel).first.click()
   def step(name,sel,clip=True):
    shown(sel)
    observed=q(sel).first.evaluate('e=>({heading:document.querySelector("main h1")?.textContent||"",scroll:window.scrollY,outer:document.documentElement.scrollWidth-innerWidth,top:e.getBoundingClientRect().top})')
    case['screens'][name]=observed
    print(lang,name,observed,flush=True)
    if clip:page.screenshot(path=a.out/f'{lang}-{name}.png',animations='disabled',timeout=12000)
   def option(link,ready,act,return_sel):
    click(f'main a[href="#/{link}"]')
    shown(ready)
    act()
    click(return_sel)
    shown('[data-draft=distance]')
    expect(q('[data-draft=distance]')).to_have_value('6')
   page.goto(base)
   expect(q(f'script[src$="app.js?v={a.release}"]')).to_have_count(1)
   step('home','.hx-start-primary')
   click('.hx-start-primary')
   q('[data-draft=date]').fill('2026-12-08')
   q('[data-draft=distance]').fill('6')
   q('[data-draft=minutes]').fill('33')
   click('[data-manual-gait=RUNNING]')
   step('manual','[data-draft=distance]')
   def course():
    q('[data-draft=courseName]').fill('RunLoad UX test loop')
    click('[data-rv-grade=FLAT]')
    click('[data-rv-surface-mode=SINGLE]')
    click('[data-rv-surface=track]')
   option('record-course','[data-draft=courseName]',course,'[data-rv-apply]')
   def fatigue():
    for phase,val in [('before',1),('after',4)]:
     click(f'[data-rof-v4-phase={phase}]')
     slider=q('[data-rof-v4-range]')
     slider.press('Home')
     for _ in range(val):slider.press('ArrowRight')
     expect(q('[data-rof-v4-number]')).to_have_text(str(val))
   option('record-rof','[data-rof-v4-range]',fatigue,'.rv4-next-actions .rl-record-return')
   option('record-compare','[data-draft=steps]',lambda:q('[data-draft=steps]').fill('5700'),'[data-g4-apply]')
   def environment():
    q('[data-draft=temperatureC]').fill('14')
    click('[data-e4-weather=SUN]')
    click('[data-e4-commit]')
   option('record-environment','[data-draft=temperatureC]',environment,'main a[href="#/record"].rl-record-return')
   def body():
    q('[data-draft=shoeName]').fill('Test shoes')
    q('[data-draft=memo]').fill('Synthetic entry memo')
   option('record-reflection','[data-draft=shoeName]',body,'[data-apply]')
   click('[data-open-record-review]')
   step('review','.rr-hero')
   expect(q('[data-review-empty=false]')).to_have_count(5)
   step('review-detail','.rr-summary',False)
   click('[data-review-jump-scope]')
   step('save-scope','#rr-save-scope')
   click('[data-manual-run-save]')
   step('result','.rv4-distance strong')
   rid=page.url.split('record=')[-1].split('&')[0]
   assert rid.startswith('run-v1-')
   expect(q('.rv4-distance strong')).to_have_text('6.00')
   for k in ['fatigue','radar','body']:
    click(f'.rv4-mobile-tabs [data-tab={k}]')
    expect(q(f'.rv4-mobile-tabs [data-tab={k}]')).to_have_attribute('aria-pressed','true')
   click('.mobile-nav [href="#/history"]')
   click('[data-history-scope=all]')
   target=f'[data-select-id="{rid}"]'
   click(target)
   step('history','.selected-footer')
   expect(q('.selected-footer button')).to_have_count(2)
   click('.selected-footer [data-open-record]')
   shown('.rv4-distance strong')
   page.go_back(wait_until='commit')
   expect(q(target)).to_have_attribute('aria-pressed','true')
   active=q('#activity-history').evaluate('e=>e.shadowRoot.activeElement?.hasAttribute("data-open-record")')
   case['history_return_focus']=active
   click('.mobile-nav [href="#/exploration-tree"]')
   click('[data-xv2-select-run]')
   click('[data-xv2-run-index]')
   step('explore','.xv2-run-summary')
   click('[data-xv2-topic="running-effort"]')
   step('article','[data-v2-article="running-effort"]')
   click('[data-v2-open-runfile]')
   memo='試験用メモ。次回も序盤のペースを意識する。' if lang=='ja' else 'Synthetic note. Observe the opening pace next time.'
   q('[data-rfv2-text]').fill(memo)
   step('memo','[data-rfv2-text]')
   hint_lines=q('.rfv2-personal-hint').evaluate("""e=>{
    const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),range=document.createRange(),lines=new Map();
    for(let node=walk.nextNode();node;node=walk.nextNode()){
      for(let i=0;i<node.length;i++){range.setStart(node,i);range.setEnd(node,i+1);const b=range.getBoundingClientRect();
        const key=Math.round(b.top);lines.set(key,(lines.get(key)||'')+node.data[i]);}
    }
    return [...lines.values()];
   }""")
   case['hint_lines']=hint_lines
   if a.expect_resume and lang=='ja':
    assert len(hint_lines)<2 or len(hint_lines[-1].strip())>=5,hint_lines
    if a.release.endswith('r13'):
     assert any('確かめたい' in line for line in hint_lines),hint_lines
   click('[data-rfv2-review]')
   step('memo-review','[data-rfv2-save]')
   click('[data-rfv2-save]')
   step('memo-saved','[data-xv2-save-complete]')
   click('[data-xv2-complete-top]')
   step('explore-return','[data-xv2-record-file]')
   expect(q('.xv2-run-summary')).to_contain_text('6.00')
   click('[data-xv2-record-file]')
   step('record-file','[data-ra-tab=record]')
   click('[data-ra-tab=notes]')
   step('record-notes','[data-run-file-memos]')
   expect(q('[data-run-file-memos]')).to_contain_text(memo)
   case['saved_note_white_space']=q('[data-run-file-memos] p[data-user-authored]').first.evaluate('e=>getComputedStyle(e).whiteSpace')
   if a.expect_resume:
    assert case['saved_note_white_space']=='pre-wrap',case['saved_note_white_space']
   expect(q('[data-ra-panel=notes]')).to_contain_text('Synthetic entry memo')
   click('.ra-file-back')
   shown('[data-xv2-record-file]')
   case['record_file_return_focus']=q('[data-xv2-record-file]').evaluate('e=>e.matches(":focus")')
   case['record_file_return_scroll']=page.evaluate('scrollY')
   if a.expect_resume:assert case['record_file_return_focus'],case
   page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'",timeout=30000)
   c.set_offline(True) if a.engine=='chromium' else None
   page.reload()
   shown('[data-xv2-select-run]')
   click('[data-xv2-select-run]')
   click('[data-xv2-run-index]')
   click('[data-xv2-record-file]')
   click('[data-ra-tab=notes]')
   expect(q('[data-run-file-memos]')).to_contain_text(memo)
   case['restart_memo_confirmed']=True
   assert not case['errors'],case['errors']
   c.close()
  d['passed']=True
 finally:
  (a.out/'report.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
  b.close()
  if s:s.shutdown()
