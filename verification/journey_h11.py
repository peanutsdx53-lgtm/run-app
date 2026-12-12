"""Browser audit of the RunLoad journey in a disposable, pre-onboarded test profile."""
import argparse,json,re
from contextlib import nullcontext
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect,TimeoutError
from webkit_probe import METER,SNAPSHOT

p=argparse.ArgumentParser()
p.add_argument("--product",type=Path,default=Path('journey-r11'))
p.add_argument("--out",type=Path,required=True)
p.add_argument("--release",default="20261209.uxv4r11")
p.add_argument("--engine",choices=("chromium","webkit"),default="chromium")
p.add_argument("--binary")
p.add_argument("--public",action="store_true")
p.add_argument("--expect-resume",action="store_true")
p.add_argument("--headed",action="store_true")
a=p.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=nullcontext() if a.public else ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()))
d={'release':a.release,'engine':a.engine,'headed':a.headed,'cases':[]}
with server as s,sync_playwright() as pw:
 if s:
  Thread(target=s.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{s.server_port}/' if s else 'https://peanutsdx53-lgtm.github.io/run-app/'
 d['base']=base
 b=getattr(pw,a.engine).launch(headless=not a.headed,**({'executable_path':a.binary} if a.binary else {}))
 try:
  for lang,theme,width,text_size in [('ja','light',390,'standard'),('en','dark',320,'large')]:
   case={'language':lang,'theme':theme,'width':width,'text_size':text_size,'screens':{},'errors':[]}
   d['cases'].append(case)
   init='''(()=>{if(sessionStorage.getItem('journey-profile'))return;sessionStorage.setItem('journey-profile','1');
    localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:LANG}));
    localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:SIZE,motion:MOTION}));
   })()'''.replace('LANG',json.dumps(lang)).replace('THEME',json.dumps(theme)).replace('SIZE',json.dumps(text_size)).replace('MOTION',json.dumps('system' if lang=='ja' else 'reduce'))
   def start_viewport(width,height,mobile):
    context=b.new_context(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile,color_scheme=theme)
    context.add_init_script(init)
    if a.engine=='webkit':context.add_init_script(f"({METER})()")
    view=context.new_page()
    view.set_default_timeout(4500)
    view.on('pageerror',lambda e:case['errors'].append(str(e)))
    view.goto(base)
    expect(view.locator(f'script[src$="app.js?v={a.release}"]')).to_have_count(1)
    expect(view.locator('html')).to_have_attribute('data-app-theme',theme)
    return context,view
   c,page=start_viewport(1280,900,False)
   q=page.locator
   def shown(sel):expect(q(sel).first).to_be_visible()
   def click(sel):
    target=q(sel).first
    try:
     target.click()
    except TimeoutError as error:
     if a.engine!='webkit':raise
     diagnostic={'selector':sel,'message':str(error)}
     case.setdefault('click_timeouts',[]).append(diagnostic)
     try:
      diagnostic['snapshot']=page.evaluate(SNAPSHOT,sel)
     except Exception as diagnostic_error:
      diagnostic['diagnostic_error']=str(diagnostic_error)
     print('webkit actionability timeout',json.dumps(diagnostic,ensure_ascii=False),flush=True)
     # Only recover an actionability stall before any pointer action. A real
     # trusted pointer must hit the same visible enabled control at stable
     # coordinates; never force a click, invoke DOM.click, or set open.
     message=str(error)
     if 'waiting for element to be visible, enabled and stable' not in message or 'performing click action' in message or 'click action done' in message:raise
     expect(target).to_be_visible()
     expect(target).to_be_enabled()
     target.evaluate("e=>e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})")
     def measure():
      return target.evaluate("""e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
        const root=e.getRootNode(),hit=root.elementFromPoint?.(x,y)||document.elementFromPoint(x,y);
        const blocked=e.closest('[inert],[aria-disabled=true]')||e.matches(':disabled');
        return {x,y,w:r.width,h:r.height,hit:!!hit&&e.contains(hit),enabled:!blocked,visible:getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none',viewport:[innerWidth,innerHeight]}}""")
     first=measure()
     page.wait_for_timeout(150)
     second=measure()
     assert first['hit'] and second['hit'] and first['enabled'] and second['enabled'] and second['visible'] and second['w']>0 and second['h']>0 and 0<=second['x']<second['viewport'][0] and 0<=second['y']<second['viewport'][1],(sel,first,second)
     assert all(abs(first[k]-second[k])<=.5 for k in ('x','y','w','h')),(sel,first,second)
     target.evaluate("""e=>{window.__trustedRecovery=null;e.addEventListener('click',event=>{window.__trustedRecovery={trusted:event.isTrusted,hit:e.contains(event.target)}},{capture:true,once:true})}""")
     if page.evaluate("navigator.maxTouchPoints>0"):
      page.touchscreen.tap(second['x'],second['y'])
     else:
      page.mouse.click(second['x'],second['y'])
     observed=page.evaluate('window.__trustedRecovery')
     assert observed=={'trusted':True,'hit':True},(sel,observed)
     diagnostic['trusted_pointer_recovery']={'before':first,'after':second,'event':observed}
     print('webkit trusted pointer recovery',json.dumps(diagnostic['trusted_pointer_recovery']),flush=True)
   def open_experiment():
    experiment=q('[data-experiment]')
    expect(experiment).not_to_have_attribute('open','')
    click('[data-experiment] > summary')
    expect(experiment).to_have_attribute('open','')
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
   def assert_tap_only(from_link,to_link):
    rail=q('.mobile-nav')
    assert rail.get_attribute('data-slide-gesture-allowed') is None
    origin=q('.mobile-nav a[href="#/'+from_link+'"]').bounding_box()
    destination=q('.mobile-nav a[href="#/'+to_link+'"]').bounding_box()
    x=origin['x']+origin['width']/2
    y=origin['y']+origin['height']/2
    before=page.url
    page.mouse.move(x,y)
    page.mouse.down()
    pressed=q('.mobile-nav a[href="#/'+from_link+'"]').evaluate("""e=>({width:getComputedStyle(e).outlineWidth,style:getComputedStyle(e).outlineStyle,active:e.matches(':active'),rect:[e.offsetWidth,e.offsetHeight]})""")
    assert pressed['active'] and pressed['style']=='solid' and int(pressed['width'].removesuffix('px'))>=2,(pressed,x,y,page.evaluate('([x,y])=>document.elementFromPoint(x,y)?.outerHTML.slice(0,180)',[x,y]))
    page.mouse.move(destination['x']+destination['width']/2,y,steps=10)
    assert rail.get_attribute('data-slide-dragging') is None
    page.mouse.up()
    assert page.url==before,(before,page.url)
   assert page.evaluate('innerWidth')==1280
   for name in ('desktopContentLayout','explorationContentView','learningContentView'):
    stylesheet=q(f'link[rel=stylesheet][href*="/{name}.css"]')
    expect(stylesheet).to_have_count(1)
    assert stylesheet.evaluate('link=>link.sheet.cssRules.length')>0,name
   assert q(f'link[href$="desktopContentLayout.css?v={a.release}"]').count()==1
   assert q('style[data-runload-button-design]').evaluate('style=>style.sheet.cssRules.length')>0
   page.goto(base+'#/learning?lesson=perceived-intensity&context=1')
   # Capture evidence after the disclosure and reset have been exercised.
   step('context-help','[data-context-help="perceived-intensity"]',clip=False)
   open_experiment()
   shown('[data-lc-activity]')
   click('[data-lc-reset]')
   expect(q('.lc-reset-message')).not_to_be_empty()
   step('context-help-open','.lc-reset-message')
   page.goto(base+'#/learning?lesson=perceived-intensity&context=0')
   step('context-invalid','#learning-root [role=status]')
   expect(q('[data-context-help]')).to_have_count(0)
   expect(q('[data-lc-reset]')).to_have_count(0)
   case['css_context']=True
   page.goto(base+'#/learning?lesson=slope-body&context=1')
   shown('[data-context-help="slope-body"]')
   open_experiment()
   level='[data-lc-set="angle"][data-value="2"]'
   expect(q(level)).to_have_attribute('aria-pressed','false')
   click(level)
   expect(q(level)).to_have_attribute('aria-pressed','true')
   expect(q('.atlas-chart-summary')).to_contain_text('基準と同じ' if lang=='ja' else 'Baseline')
   step('slope-level',level)
   case['slope_axis_label_updated']=True
   # WebKit can retain the layout viewport across a resize of a touch
   # context. Desktop and mobile checks do not share any saved records.
   c.close()
   c,page=start_viewport(width,844,True)
   q=page.locator
   assert page.evaluate('innerWidth')==width
   page.goto(base+'#/home')
   step('home','.hx-start-primary')
   page.wait_for_function("large=>document.documentElement.classList.contains('rl-text-large')===large",arg=text_size=='large')
   # The Home start card has a moving surface on operating systems that allow
   # motion. A real touch hits the visible control even while it's animating.
   start=q('.hx-start-primary').bounding_box()
   x,y=start['x']+start['width']/2,start['y']+start['height']/2
   assert page.evaluate('([x,y])=>Boolean(document.elementFromPoint(x,y)?.closest(".hx-start-primary"))',[x,y])
   page.touchscreen.tap(x,y)
   q('[data-draft=date]').fill('2026-12-08')
   q('[data-draft=distance]').fill('6')
   q('[data-draft=minutes]').fill('33')
   click('[data-manual-gait=RUNNING]')
   if a.release in ('20261211.record3','20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9','20261212.publication1','20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5'):
    switch=q('[data-record-type-slider]')
    switch.scroll_into_view_if_needed()
    def swipe(origin,destination):
     box=q('[data-record-type='+origin+']').bounding_box()
     target=q('[data-record-type='+destination+']').bounding_box()
     x,y=box['x']+box['width']/2,box['y']+box['height']/2
     end=target['x']+target['width']/2
     page.mouse.move(x,y)
     page.mouse.down()
     page.mouse.move((x+end)/2,y,steps=5)
     expect(switch).to_have_attribute('data-dragging','true')
     v=switch.evaluate('e=>Number(e.style.getPropertyValue("--record-slide"))')
     assert 0<v<1,v
     page.mouse.move(end,y,steps=5)
     page.mouse.up()
     expect(q('[data-record-type='+destination+']')).to_have_attribute('aria-pressed','true')
    def verify_single_thumb():
     if a.release not in ('20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9','20261212.publication1','20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5'):return
     expect(q('.rv-record-type-thumb')).to_have_count(1)
     expect(q('.rv-record-type-option[aria-pressed=true]')).to_have_count(1)
     styles=q('.rv-record-type-option').evaluate_all("""es=>es.map(e=>{const c=getComputedStyle(e);return {bg:c.backgroundColor,image:c.backgroundImage,shadow:c.boxShadow,border:c.borderTopWidth,before:getComputedStyle(e,'::before').content,after:getComputedStyle(e,'::after').content}})""")
     assert len(styles)==2 and all(v['bg']=='rgba(0, 0, 0, 0)' and v['image']=='none' and v['shadow']=='none' and v['border']=='0px' and v['before']=='none' and v['after']=='none' for v in styles),styles
     case['record_type_single_thumb']=True
    verify_single_thumb()
    swipe('run','rest')
    verify_single_thumb()
    expect(q('[data-draft=distance]')).to_have_count(0)
    step('manual-rest-slide','[data-record-type=rest]')
    swipe('rest','run')
    expect(q('[data-draft=distance]')).to_have_value('6')
    expect(q('[data-draft=minutes]')).to_have_value('33')
    case['record_type_swipe']=True
    if a.engine=='chromium':
     switch.scroll_into_view_if_needed()
     box=q('[data-record-type=run]').bounding_box()
     target=q('[data-record-type=rest]').bounding_box()
     x,y=box['x']+box['width']/2,box['y']+box['height']/2
     end=target['x']+target['width']/2
     cdp=c.new_cdp_session(page)
     cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
     for i in range(1,9):
      cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(end-x)*i/8,'y':y}]})
     cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
     expect(q('[data-record-type=rest]')).to_have_attribute('aria-pressed','true')
     q('[data-record-type=run]').tap()
     expect(q('[data-draft=distance]')).to_have_value('6')
     case['record_type_touch_swipe']=True
    assert q('.rv-secondary .rv-section-title small').inner_text() in ('任意','Optional')
   step('manual','[data-draft=distance]')
   assert_tap_only('record-start','exploration-tree')
   expect(q('[data-draft=distance]')).to_have_value('6')
   def course():
    q('[data-draft=courseName]').fill('RunLoad UX test loop')
    click('[data-rv-grade=FLAT]')
    click('[data-rv-surface-mode=SINGLE]')
    click('[data-rv-surface=track]')
   option('record-course','[data-draft=courseName]',course,'[data-rv-apply]')
   def fatigue():
    if a.release in ('20261211.record2','20261211.record3','20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9','20261212.publication1','20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5'):
     expect(q('[data-rof-v4-direct]')).to_have_count(0)
     expect(q('[data-rof-v4-tick]')).to_have_count(11)
     expect(q('[data-rof-v4-number]')).to_have_text('—')
     axis=q('[data-rof-v4-range]')
     if a.release in ('20261211.record3','20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9','20261212.publication1','20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5'):
      expect(q('.rv4-visible-thumb')).to_be_visible()
      marks=q('[data-rof-v4-tick]').evaluate_all("""es=>es.map(e=>({visible:e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility==='visible',height:getComputedStyle(e,'::before').height,text:e.textContent}))""")
      assert [m['text'] for m in marks]==[str(i) for i in range(11)] and all(m['visible'] and m['height']=='6px' for m in marks),marks
      expect(q('.rv4-title span')).to_have_count(0)
      case['rof_visible_ruler']=True
     axis.click()
     expect(q('[data-rof-v4-number]')).to_have_text('5')
     click('[data-rof-v4-clear]')
     expect(q('[data-rof-v4-number]')).to_have_text('—')
     axis.press('Home')
     expect(q('[data-rof-v4-number]')).to_have_text('0')
     click('[data-rof-v4-clear]')
     expect(q('[data-rof-v4-number]')).to_have_text('—')
     for sel in ('.rv4-rights>summary','.rv4-optional-meta>summary'):
      assert q(sel).evaluate('e=>getComputedStyle(e).borderTopWidth')=='0px',sel
     step('rof-scale','[data-rof-v4-range]')
     case['rof_continuous_scale']=True
    for phase,val in [('before',1),('after',4)]:
     click(f'[data-rof-v4-phase={phase}]')
     slider=q('[data-rof-v4-range]')
     slider.press('Home')
     for _ in range(val):slider.press('ArrowRight')
     expect(q('[data-rof-v4-number]')).to_have_text(str(val))
   option('record-rof','[data-rof-v4-range]',fatigue,'.rv4-next-actions .rl-record-return')
   def gait():
    q('[data-draft=steps]').fill('5700')
    if a.release in ('20261211.record3','20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9','20261212.publication1','20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5'):
     assert all('任意' not in v and 'Optional' not in v for v in q('.g4-panel-top').all_inner_texts())
   option('record-compare','[data-draft=steps]',gait,'[data-g4-apply]')
   def environment():
    if a.release in ('20261211.record3','20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9','20261212.publication1','20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5'):
     assert all('任意' not in v and 'Optional' not in v for v in q('.e4-top').all_inner_texts())
    q('[data-draft=temperatureC]').fill('14')
    click('[data-e4-weather=SUN]')
    case['direct_note_editor']=q('[data-e4-note-terms]').count()>0
    if case['direct_note_editor']:
     expect(q('[data-e4-weather=SUN]')).to_have_attribute('aria-pressed','true')
     expect(q('[data-e4-note-terms]')).not_to_be_empty()
     q('[data-draft=environmentNote]').fill('Synthetic environment note')
     q('[data-draft=environmentNote]').blur()
    else:
     click('[data-e4-commit]')
   option('record-environment','[data-draft=temperatureC]',environment,'main a[href="#/record"].rl-record-return')
   def body():
    if case['direct_note_editor']:
     click('[data-picker-toggle]')
     click('[data-picker-id]')
     expect(q('[data-unselect]')).to_have_count(1)
     q('[data-draft=bodyObservation]').fill('Synthetic body note')
     q('[data-draft=bodyObservation]').blur()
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
   if case['direct_note_editor']:
    saved=page.evaluate('async rid=>{const c=await import(new URL("./ui/manualRunCanonical.js",document.baseURI).href);const result=await c.readCanonical();if(!result.ok)throw Error(result.reason);return result.read.records.find(x=>x.id===rid).draft}',rid)
    assert saved['environmentNote']=='Synthetic environment note\n【天候・条件】天候：晴れ',saved['environmentNote']
    assert saved['bodyObservation'].startswith('Synthetic body note\n気になった部位：') and len(saved['bodyObservation'].split('気になった部位：')[1])>0,saved['bodyObservation']
    case['record_note_persistence']=True
   expect(q('.rv4-distance strong')).to_have_text('6.00')
   for k in ['fatigue','radar','body']:
    click(f'.rv4-mobile-tabs [data-tab={k}]')
    expect(q(f'.rv4-mobile-tabs [data-tab={k}]')).to_have_attribute('aria-pressed','true')
   assert_tap_only('record-start','exploration-tree')
   click('.rv4-mobile-tabs [data-tab=fatigue]')
   invitation=q('[data-result-knowledge=explore]')
   expect(invitation).to_have_attribute('href',f'#/exploration-tree?source=manual&record={rid}')
   page.evaluate("scrollTo(0,document.documentElement.scrollHeight)")
   step('next-phase','[data-result-knowledge=explore]')
   if a.release in ('20261212.publication4','20261212.publication5'):
    layout=q('.rv4-next-phase').evaluate(r"""e=>{
      const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
      function rgba(s){ctx.clearRect(0,0,1,1);ctx.fillStyle='rgba(0,0,0,0)';ctx.fillStyle=s;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].map(x=>x/255)}
      const blend=(f,b)=>f.slice(0,3).map((x,i)=>x*f[3]+b[i]*(1-f[3]));
      const lum=rgb=>rgb.reduce((sum,x,i)=>sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4),0);
      const uniq=xs=>[...new Map(xs.map(x=>[x.map(v=>Math.round(v*255)).join(','),x])).values()];
      function layers(s){let n=0,part='',out=[];for(const c of s){if(c==='(')n++;if(c===')')n--;if(c===','&&!n){out.push(part);part=''}else part+=c}out.push(part);return out}
      function palette(el){const chain=[];for(let p=el;p;p=p.parentElement||p.getRootNode().host)chain.unshift(p);let colors=[[1,1,1]];
        for(const p of chain){const st=getComputedStyle(p);colors=uniq(colors.map(b=>blend(rgba(st.backgroundColor),b)));
          for(const layer of layers(st.backgroundImage).reverse()){if(!layer.includes('gradient('))continue;
            const stops=[...layer.matchAll(/(?:rgba?|hsla?|color|oklch|oklab|lab|lch)\([^()]*\)|#[0-9a-f]{3,8}|transparent/gi)].map(m=>rgba(m[0]));
            if(stops.length)colors=uniq(colors.flatMap(b=>stops.map(f=>blend(f,b))));
          }
        }return colors
      }
      const actions=[...e.querySelectorAll(':scope > a')].map(a=>{
        const r=a.getBoundingClientRect(),label=a.querySelector('span:has(strong)'),lr=label.getBoundingClientRect(),backgrounds=palette(a);
        const contrast=[...label.querySelectorAll('strong,small')].map(t=>{const st=getComputedStyle(t),f=rgba(st.color),L=lum(f.slice(0,3));return {text:t.textContent.trim(),color:st.color,fill:st.webkitTextFillColor,minimum:Math.min(...backgrounds.map(b=>{const l=lum(b);return (Math.max(l,L)+.05)/(Math.min(l,L)+.05)}))}});
        return {href:a.getAttribute('href'),record:a.hasAttribute('data-result-reflection-entry'),explore:a.dataset.resultKnowledge==='explore',width:a.clientWidth,scrollWidth:a.scrollWidth,height:a.offsetHeight,x:r.x,labelX:lr.x,labelRight:lr.right,right:r.right,align:getComputedStyle(label).textAlign,background:getComputedStyle(a).backgroundImage,contrast};
      });
      return {width:e.getBoundingClientRect().width,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,actions};
    }""")
    actions=layout['actions']
    assert len(actions)==2 and actions[0]['record'] and actions[1]['explore'],layout
    assert actions[0]['href']==f'#/result?record={rid}&report=1',layout
    assert actions[1]['href']==f'#/exploration-tree?source=manual&record={rid}',layout
    assert actions[0]['background']!='none' and actions[1]['background']=='none',layout
    assert layout['scrollWidth']<=layout['clientWidth']+1 and all(a['height']>=44 and a['scrollWidth']<=a['width']+1 and a['labelRight']<=a['right']+1 for a in actions),layout
    assert abs(actions[0]['labelX']-actions[1]['labelX'])<=1 and all(a['align'] in ('left','start') for a in actions),layout
    assert all(c['color']==c['fill'] and c['minimum']>=4.5 for a in actions for c in a['contrast']),layout
    case['result_invitation']=layout
   else:
    layout=q('.rv4-explore-next').evaluate("""e=>({
     width:e.getBoundingClientRect().width,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,
     color:getComputedStyle(e.querySelector('a')).color,fill:getComputedStyle(e.querySelector('a')).webkitTextFillColor,background:getComputedStyle(e.querySelector('a')).backgroundImage,
     actions:[...e.parentElement.querySelectorAll('a')].map(a=>({text:a.textContent.trim(),width:a.clientWidth,scrollWidth:a.scrollWidth,height:a.offsetHeight}))
    })""")
    case['result_invitation']=layout
    def luminance(rgb):
     linear=[n/12.92 if n<=.04045 else ((n+.055)/1.055)**2.4 for n in (int(v)/255 for v in rgb)]
     return sum(w*n for w,n in zip((.2126,.7152,.0722),linear))
    rgb_pattern=r'rgb\((\d+), (\d+), (\d+)\)'
    fg=luminance(re.fullmatch(rgb_pattern,layout['color']).groups())
    backgrounds=[luminance(rgb) for rgb in re.findall(rgb_pattern,layout['background'])]
    assert layout['color']==layout['fill'] and backgrounds,layout
    layout['minimum_gradient_contrast']=min((max(fg,bg)+.05)/(min(fg,bg)+.05) for bg in backgrounds)
    assert layout['minimum_gradient_contrast']>=4.5,layout
    assert layout['scrollWidth']<=layout['clientWidth']+1 and all(a['height']>=44 and a['scrollWidth']<=a['width']+1 for a in layout['actions']),layout
   invitation.evaluate('e=>e.addEventListener("click",()=>window.__resultDeparture={scroll:scrollY,top:e.getBoundingClientRect().top},{capture:true,once:true})')
   click('[data-result-knowledge=explore]')
   expect(q('.xv2-run-summary')).to_contain_text('6.00')
   expect(q('[data-xv2-related-mark]').first).to_be_visible()
   card=q('.xv2-context-selected')
   expect(card.locator('button[data-xv2-select-run]')).to_be_visible()
   expect(card.locator('.xv2-context-selection button')).to_have_count(2)
   expect(card.locator('.xv2-context-links a')).to_have_count(2)
   expect(card.locator('.xv2-run-metric')).to_have_count(3)
   expect(card.locator('.xv2-run-course')).to_have_text('RunLoad UX test loop')
   dimensions=card.evaluate("""e=>{
    const bounds=e.getBoundingClientRect(),r=s=>e.querySelector(s).getBoundingClientRect();
    const links=[...e.querySelectorAll('.xv2-context-links a')].map(a=>[a.clientWidth,a.scrollWidth,a.offsetHeight]);
    return {client:e.clientWidth,scroll:e.scrollWidth,heading:r('.xv2-context-header').bottom,summary:r('.xv2-run-summary').top,unit:r('.xv2-run-source').right,edge:bounds.right,links};
   }""")
   assert dimensions['scroll']<=dimensions['client']+1 and dimensions['heading']<=dimensions['summary'] and dimensions['unit']<=dimensions['edge'],dimensions
   assert all(height>=44 and scroll<=client+1 for client,scroll,height in dimensions['links']),dimensions
   case['selected_run_layout']=dimensions
   click('[data-xv2-select-run]')
   shown('.rfv2-dialog')
   click('[data-xv2-dialog-close]')
   expect(q('[data-xv2-select-run]')).to_be_focused()
   click('[data-xv2-runfile-list]')
   shown('.xv2-runfile-panel')
   expect(q('[data-xv2-runfile-list]')).to_have_attribute('aria-expanded','true')
   click('[data-xv2-runfile-list]')
   expect(q('.xv2-runfile-panel')).to_have_count(0)
   page.evaluate('window.scrollTo(0,0)')
   step('result-to-explore','.knowledge-return')
   click('.knowledge-return')
   expect(q('.rv4-mobile-tabs [data-tab=fatigue]')).to_have_attribute('aria-pressed','true')
   page.wait_for_function("document.querySelector('#activity-result')?.shadowRoot.activeElement?.dataset.resultKnowledge==='explore'")
   if a.release in ('20261212.publication4','20261212.publication5'):
    alignment=invitation.evaluate("""e=>{
      const a=e.closest('.rv4-next-phase').querySelector('[data-result-reflection-entry]'),label=e.querySelector('span:has(strong)'),other=a.querySelector('span:has(strong)');
      return {primary:a.getBoundingClientRect().x,secondary:e.getBoundingClientRect().x,firstLabel:other.getBoundingClientRect().x,secondLabel:label.getBoundingClientRect().x,align:getComputedStyle(label).textAlign};
    }""")
    assert alignment['align'] in ('start','left') and abs(alignment['firstLabel']-alignment['secondLabel'])<=1 and abs(alignment['primary']-alignment['secondary'])<=1,alignment
    case['result_action_alignment']=alignment
   else:
    center=invitation.evaluate("""e=>{
     const r=e.getBoundingClientRect(), label=e.firstElementChild.getBoundingClientRect();
     const secondary=e.closest('.rv4-next-phase').querySelector('.rv4-reflection-next a').getBoundingClientRect();
     return {center:r.x+r.width/2,label:label.x+label.width/2,secondary:secondary.x+secondary.width/2,align:getComputedStyle(e).textAlign};
    }""")
    assert center['align']=='center' and abs(center['center']-center['label'])<=1 and abs(center['label']-center['secondary'])<=1,center
    case['center_alignment']=center
   departure=page.evaluate('window.__resultDeparture')
   page.wait_for_function('y=>Math.abs(scrollY-Math.min(y,document.scrollingElement.scrollHeight-innerHeight))<=3',arg=departure['scroll'])
   assert abs(invitation.bounding_box()['y']-departure['top'])<=8
   case['result_return']={'tab':'fatigue','focus':'explore','before':departure,'after':{'scroll':page.evaluate('scrollY'),'top':invitation.bounding_box()['y']}}
   click('[data-result-reflection-entry]' if a.release in ('20261212.publication4','20261212.publication5') else '[data-result-reflection-entry] a')
   expect(q('[data-ra-tab=record]')).to_be_visible()
   assert page.url.endswith(f'record={rid}&report=1')
   page.go_back(wait_until='commit')
   shown('.rv4-distance strong')
   if a.release in ('20261212.publication4','20261212.publication5'):
    expect(q('.rv4-mobile-tabs [data-tab=fatigue]')).to_have_attribute('aria-pressed','true')
    case['record_file_result_tab_restored']=True
   click('.mobile-nav [href="#/history"]')
   click('.h4-scope-link[data-history-scope=all]')
   target=f'[data-select-id="{rid}"]'
   click(target)
   step('history','.selected-footer')
   expect(q('.selected-footer button')).to_have_count(2)
   click('.selected-footer [data-open-record]')
   shown('.rv4-distance strong')
   page.go_back(wait_until='commit')
   shown('[data-history-detail]')
   assert q(target).count()==0
   assert q('[data-annotate-record]').count()==1
   active=q('#activity-history').evaluate('e=>e.shadowRoot.activeElement?.hasAttribute("data-open-record")')
   case['history_return_focus']=active
   click('.mobile-nav [href="#/exploration-tree"]')
   click('[data-xv2-select-run]')
   click('[data-xv2-run-index]')
   step('explore','.xv2-run-summary')
   click('[data-xv2-topic="running-effort"]')
   step('article','[data-v2-article="running-effort"]')
   click('[data-v2-supplement="running-effort"]')
   step('article-supplement','[data-v2-supplement-page="running-effort"]')
   click('[data-xv2-back]')
   shown('[data-v2-article="running-effort"]')
   case['css_article_supplement_return']=True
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
   if a.release in ('20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9') and a.engine=='chromium' and lang=='ja':
    # Real browser permission pipeline; only the coordinate is synthetic.
    n=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,geolocation={'latitude':37.0,'longitude':139.0,'accuracy':5},service_workers='block',user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
    try:
     n.route('**/*',lambda route:route.continue_() if route.request.url.startswith(base) else route.abort())
     n.add_init_script(init)
     n.add_init_script("""(()=>{const geo=navigator.geolocation;for(const name of ['getCurrentPosition','watchPosition']){const original=geo[name].bind(geo);Object.defineProperty(geo,name,{value:(ok,err,options)=>{console.log('gps-native',name,'request',document.visibilityState);return original(p=>{console.log('gps-native',name,'success',p.coords.accuracy,document.visibilityState);ok(p)},e=>{console.log('gps-native',name,'error',e.code,document.visibilityState);err(e)},options)}})}})()""")
     page=n.new_page()
     page.on('console',lambda msg: print(msg.text,flush=True) if msg.text.startswith('gps-native') else None)
     q=page.locator
     page.goto(base+'#/measurement')
     session=n.new_cdp_session(page)
     context_id=session.send('Target.getTargetInfo')['targetInfo']['browserContextId']
     session.send('Browser.setPermission',{'permission':{'name':'geolocation'},'setting':'denied','origin':base.rstrip('/'),'browserContextId':context_id})
     click('[data-gps-action=start]')
     click('[data-gps-consent-confirm]')
     expect(q('[data-gps-permission-help]')).to_be_visible(timeout=10000)
     if a.release in ('20261212.record8','20261212.record9'):
      info=q('[data-gps-access-info]')
      expect(info).to_contain_text('initial=error1' if a.release.endswith('record8') else 'initial=not-requested')
      expect(info).to_contain_text('watch=not-requested' if a.release.endswith('record8') else 'watch=error1')
      expect(info).to_contain_text('secure=yes')
      expect(info).to_contain_text('top=yes')
      expect(info).to_contain_text('trusted=yes')
      expect(info).to_contain_text('after=denied')
      assert '37.0' not in info.inner_text() and '139.0' not in info.inner_text()
     expect(q('[data-gps-elapsed]')).to_have_text('00:00:00')
     session.send('Browser.setPermission',{'permission':{'name':'geolocation'},'setting':'granted','origin':base.rstrip('/'),'browserContextId':context_id})
     click('[data-gps-action=start]')
     click('[data-gps-consent-confirm]')
     expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','running',timeout=15000)
     expect(q('[data-gps-permission-help]')).to_have_count(0)
     click('[data-gps-action=pause]')
     case['browser_permission_denied_then_granted']=True
    finally:
     n.close()
   if a.release in ('20261211.record1','20261211.record2','20261211.record3','20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9'):
    # Synthetic positions only, in a fresh smartphone context. Never use a person's location.
    g=b.new_context(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,color_scheme=theme,service_workers='block',user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
    try:
     g.route('**/*',lambda route:route.continue_() if route.request.url.startswith(base) else route.abort())
     g.add_init_script(init)
     g.add_init_script("""(()=>{let callback=null,error=null,stale=null,requestedWithConsent=false,initial=null,initialError=null,initialCount=0,watchCount=0;const geo=navigator.geolocation;Object.defineProperty(geo,'getCurrentPosition',{value:(fn,fail)=>{requestedWithConsent=!!document.querySelector('[data-gps-consent-confirm]');initial=fn;initialError=fail;initialCount++;}});Object.defineProperty(geo,'watchPosition',{value:(fn,fail)=>{if(!initialCount)requestedWithConsent=!!document.querySelector('[data-gps-consent-confirm]');watchCount++;callback=fn;error=fail;return 1}});Object.defineProperty(geo,'clearWatch',{value:()=>{stale=callback;callback=null;error=null}});const fix=latitude=>({coords:{latitude,longitude:139.0,accuracy:5,altitude:null,altitudeAccuracy:null},timestamp:Date.now()});window.__testGpsFix=(latitude)=>{if(!callback)throw Error('No active GPS watch');callback(fix(latitude));};window.__testGpsError=code=>{if(!error)throw Error('No active GPS watch');error({code});};window.__testGpsDeny=()=>window.__testGpsError(1);window.__testGpsLate=()=>stale?.(fix(37.0));window.__testGpsActive=()=>!!callback;window.__testGpsRequestedWithConsent=()=>requestedWithConsent;window.__testGpsInitialPending=()=>!!initial;window.__testGpsInitialCount=()=>initialCount;window.__testGpsWatchCount=()=>watchCount;window.__testGpsInitialFix=()=>{const fn=initial;initial=null;initialError=null;if(!fn)throw Error('No initial request');fn(fix(37.0));};window.__testGpsInitialError=code=>{const fn=initialError;initial=null;initialError=null;if(!fn)throw Error('No initial request');fn({code});};})()""")
     page=g.new_page()
     page.set_default_timeout(10000)
     page.on('pageerror',lambda e:case['errors'].append(str(e)))
     q=page.locator
     page.goto(base+'#/measurement')
     expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','ready')
     click('label.r9-choice:has([data-gps-activity][value="JOGGING"])')
     expect(q('[data-gps-activity][value="JOGGING"]')).to_be_checked()
     click('label.r9-choice:has([data-gps-goal-mode][value="distance"])')
     expect(q('[data-gps-action=start]')).to_be_disabled()
     q('[data-gps-goal-value]').fill('1')
     expect(q('[data-gps-action=start]')).to_be_enabled()
     step('gps-ready','[data-gps-action=start]')
     record2=a.release in ('20261211.record2','20261211.record3','20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9')
     record3=a.release in ('20261211.record3','20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9')
     if record2:
      for action in ('deny','cancel'):
       click('[data-gps-action=start]')
       click('[data-gps-consent-confirm]')
       if a.release in ('20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9'):assert page.evaluate('window.__testGpsRequestedWithConsent()')
       expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','ready')
       expect(q('[data-gps-live-page]')).to_have_attribute('data-pending','true')
       expect(q('[data-gps-elapsed]')).to_have_text('00:00:00')
       page.wait_for_timeout(1100)
       expect(q('[data-gps-elapsed]')).to_have_text('00:00:00')
       if record3:
        expect(q('.gps-live-measure')).to_be_visible()
        expect(q('.gps-live-prep')).to_have_count(0)
        expect(q('.gps-live-steps [aria-current=step]')).to_contain_text('測定' if lang=='ja' else 'Measure')
        expect(q('.mobile-nav')).to_be_hidden()
        if a.release in ('20261212.record6','20261212.record7','20261212.record8'):
         assert page.evaluate('window.__testGpsInitialPending()')
         assert not page.evaluate('window.__testGpsActive()')
         if action=='deny':
          page.evaluate('window.__testGpsInitialError(1)')
          expect(q('[data-gps-live-page]')).to_have_attribute('data-pending','false')
          assert not page.evaluate('window.__testGpsActive()')
          click('[data-gps-action=start]')
          click('[data-gps-consent-confirm]')
         page.evaluate('window.__testGpsInitialError(2)')
        page.evaluate('window.__testGpsError(2);window.__testGpsError(3)')
        expect(q('[data-gps-live-page]')).to_have_attribute('data-pending','true')
        expect(q('[data-gps-elapsed]')).to_have_text('00:00:00')
       step('gps-permission-wait','[data-gps-action=cancel-pending]')
       if action=='deny':
        page.evaluate('window.__testGpsDeny()')
        step('gps-denied','.gps-prep-notice')
        if a.release in ('20261211.record4','20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9'):
         expect(q('[data-gps-permission-help]')).to_be_visible()
         expect(q('[data-gps-permission-help]')).to_have_attribute('open','')
         if a.release in ('20261212.record7','20261212.record8','20261212.record9'):
          expect(q('[data-gps-permission-help]')).to_contain_text('位置情報を利用できない場合' if lang=='ja' else 'If location access is unavailable')
          help_text=q('[data-gps-permission-help]').inner_text().lower()
          assert all(word not in help_text for word in ('safari','iphone','android','chrome','runload'))
          expect(q('.gps-prep-notice')).to_contain_text('位置情報の利用が許可されていません。' if lang=='ja' else 'Location access is not permitted.')
          if a.release in ('20261212.record8','20261212.record9'):
           expect(q('[data-gps-access-info]')).to_contain_text('initial=error2' if a.release.endswith('record8') else 'initial=not-requested')
           expect(q('[data-gps-access-info]')).to_contain_text('watch=error1')
           expect(q('[data-gps-permission-help]')).to_contain_text('位置座標・走行記録は含まれません。' if lang=='ja' else 'No coordinates or activity records are included.')
         else:
          expect(q('[data-gps-permission-help]')).to_contain_text('正確な位置情報' if lang=='ja' else 'Precise Location')
         if a.release in ('20261212.record5','20261212.record6','20261212.record7','20261212.record8','20261212.record9'):assert 'runload' not in q('[data-gps-permission-help]').inner_text().lower()
         case['gps_denial_recovery_help']=True
       else:
        click('[data-gps-action=cancel-pending]')
       expect(q('[data-gps-live-page]')).to_have_attribute('data-pending','false')
       expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','ready')
       assert not page.evaluate('window.__testGpsActive()')
       page.evaluate('window.__testGpsLate()')
       expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','ready')
       expect(q('[data-gps-elapsed]')).to_have_text('00:00:00')
       expect(q('[data-gps-action=start]')).to_be_enabled()
      case['gps_initial_permission_denial_and_cancel']=True
      if record3:case['gps_measurement_screen_during_pending']=True
     click('[data-gps-action=start]')
     expect(q('[data-gps-consent-confirm]')).to_be_visible()
     assert not page.evaluate('window.__testGpsActive()')
     click('[data-gps-consent-confirm]')
     if record2:
      expect(q('[data-gps-live-page]')).to_have_attribute('data-pending','true')
      expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','ready')
     else:
      expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','running')
     if a.release in ('20261212.record6','20261212.record7','20261212.record8'):
      assert page.evaluate('window.__testGpsInitialPending()')
      assert not page.evaluate('window.__testGpsActive()')
      page.evaluate('window.__testGpsInitialFix()')
     if a.release=='20261212.record9':assert page.evaluate('window.__testGpsInitialCount()')==0
     page.wait_for_function('window.__testGpsActive()')
     if a.release not in ('20261212.record6','20261212.record7','20261212.record8'):page.evaluate('window.__testGpsFix(37.0)')
     expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','running')
     page.wait_for_timeout(3500)
     page.evaluate('window.__testGpsFix(37.00018)')
     expect(q('[data-gps-distance]')).to_have_text('0.02')
     click('[data-gps-action=flag]')
     expect(q('[data-gps-flag-count]')).to_have_text('(1)')
     step('gps-running','[data-gps-action=pause]')
     click('[data-gps-action=pause]')
     expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','paused')
     assert not page.evaluate('window.__testGpsActive()')
     if record2:
      # End of the actual document, not a simulated isolated content area.
      click('.gps-live-info>summary')
      page.evaluate('window.scrollTo(0,document.scrollingElement.scrollHeight)')
      page.wait_for_function("""()=>{const content=document.querySelector('.gps-live-info p').getBoundingClientRect();const bar=document.querySelector('.gps-live-actions--measuring').getBoundingClientRect();return content.bottom+4<=bar.top&&content.top>=0}""")
      step('gps-info-visible','.gps-live-info p')
      case['gps_info_clearance']=page.evaluate("""()=>document.querySelector('.gps-live-actions--measuring').getBoundingClientRect().top-document.querySelector('.gps-live-info p').getBoundingClientRect().bottom""")
      paused_time=q('[data-gps-elapsed]').inner_text()
      click('[data-gps-action=resume]')
      click('[data-gps-consent-confirm]')
      expect(q('[data-gps-live-page]')).to_have_attribute('data-pending','true')
      page.wait_for_timeout(1100)
      expect(q('[data-gps-elapsed]')).to_have_text(paused_time)
      if a.release in ('20261212.record6','20261212.record7','20261212.record8'):page.evaluate('window.__testGpsInitialError(1)')
      else:page.evaluate('window.__testGpsDeny()')
      expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','paused')
      expect(q('[data-gps-live-page]')).to_have_attribute('data-pending','false')
      expect(q('[data-gps-elapsed]')).to_have_text(paused_time)
      expect(q('[data-gps-distance]')).to_have_text('0.02')
      click('.gps-v2-back')
      expect(q('.mobile-nav:not([hidden])')).to_be_visible()
      assert q('.mobile-nav').evaluate('e=>getComputedStyle(e).display')=='grid'
      assert q('.mobile-nav').evaluate('e=>e.getBoundingClientRect().height')<200
      step('gps-return-navigation','.mobile-nav')
      page.evaluate("location.hash='#/measurement'")
      expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','paused')
      case['gps_resume_denial_and_navigation']=True
     click('[data-gps-action=resume]')
     expect(q('[data-gps-consent-confirm]')).to_be_visible()
     click('[data-gps-consent-confirm]')
     if record2:
      expect(q('[data-gps-live-page]')).to_have_attribute('data-pending','true')
      if a.release in ('20261212.record6','20261212.record7','20261212.record8'):page.evaluate('window.__testGpsInitialFix()')
      if a.release=='20261212.record9':assert page.evaluate('window.__testGpsInitialCount()')==0
      page.wait_for_function('window.__testGpsActive()')
      if a.release not in ('20261212.record6','20261212.record7','20261212.record8'):page.evaluate('window.__testGpsFix(37.00018)')
     expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','running')
     click('[data-gps-action=finish]')
     click('[data-gps-action=finish-cancel]')
     expect(q('[data-gps-live-page]')).to_have_attribute('data-phase','running')
     click('[data-gps-action=finish]')
     click('[data-gps-action=finish-confirm]')
     expect(q('[data-gps-review]')).to_be_visible()
     assert not page.evaluate('window.__testGpsActive()')
     expect(q('[data-gps-save-route]')).not_to_be_checked()
     opt_in=lang=='en'
     if opt_in:
      q('[data-gps-save-route]').check()
     q('[data-gps-note]').fill('Synthetic GPS note')
     step('gps-review','[data-gps-action=save]')
     click('[data-gps-action=save]')
     page.wait_for_url('**/#/result?gps=*',timeout=15000)
     gid=page.url.split('gps=')[-1]
     saved=page.evaluate("""async id=>{const m=await import(new URL('./ui/gpsReplayIndexedDbStore.js',document.baseURI).href);return await m.readGpsV2RunById(id)}""",gid)
     assert saved['ok'] and saved['found'],saved
     summary=saved['summary']
     assert summary['activity']=='JOGGING' and summary['accepted']>=2 and summary['distanceKm']>=0.01,summary
     assert summary['detailSaved']==opt_in and (saved['detail'] is not None)==opt_in
     assert summary['experience']['memo']=='Synthetic GPS note',summary
     case['gps_simulated_journey']={'passed':True,'route_opt_in':opt_in,'distance_km':summary['distanceKm'],'accepted':summary['accepted'],'detail_saved':summary['detailSaved'],'memo_persisted':True}
     assert not case['errors'],case['errors']
    finally:
     g.close()
   if a.release in ('20261212.publication1','20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5'):
    # Publication boundary: actual entry and direct hashes must never request geolocation.
    g=b.new_context(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,color_scheme=theme,service_workers='block',user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
    try:
     g.add_init_script(init)
     g.add_init_script("""(()=>{window.__gpsCalls=0;for(const k of ['getCurrentPosition','watchPosition'])Object.defineProperty(navigator.geolocation,k,{value:()=>{window.__gpsCalls++;throw Error('GPS prohibited in publication')}})})()""")
     page=g.new_page()
     page.on('pageerror',lambda e:case['errors'].append(str(e)))
     q=page.locator
     page.goto(base+'#/record-start')
     expect(q('.rv-method-gps')).to_contain_text('今回の公開版では利用対象外' if lang=='ja' else 'Unavailable in this release')
     click('.rv-method-gps')
     expect(q('[data-gps-publication]')).to_be_visible()
     expect(q('[data-gps-publication] h2')).to_have_text('GPS測定は今回の公開版では利用できません' if lang=='ja' else 'GPS measurement is unavailable in this release')
     if a.release in ('20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5'):
      expect(q('.gps-publication-card p').first).to_have_text('今回の公開版では、GPSによる新規測定を停止しています。' if lang=='ja' else 'New GPS measurements are disabled in this release.')
      expect(q('.gps-publication-action')).to_have_text('手入力で記録する' if lang=='ja' else 'Record manually')
      # Test geometry in both normal and large-text narrow layouts. The card must
      # fit its content, begin just after the header, and never overlap its CTA.
      layout=page.evaluate("""()=>{const root=document.querySelector('[data-gps-publication]'),head=root.querySelector('header'),card=root.querySelector('.gps-publication-card'),items=[...card.children].map(e=>e.getBoundingClientRect()),r=card.getBoundingClientRect(),h=head.getBoundingClientRect(),a=items.at(-1);return {headerGap:r.top-h.bottom,overlap:items.slice(1).some((e,i)=>e.top<items[i].bottom-1),bottomGap:r.bottom-a.bottom,buttonRatio:a.width/r.width,overflow:root.scrollWidth>root.clientWidth+1,cardHeight:r.height}}""")
      assert 0<=layout['headerGap']<=32 and not layout['overlap'] and 0<=layout['bottomGap']<=40 and layout['buttonRatio']>=.75 and not layout['overflow'],layout
      case['gps_publication_layout']=layout
      step('gps-publication','.gps-publication-action')
     expect(q('[data-gps-action=start]')).to_have_count(0)
     expect(q('[data-gps-access-info]')).to_have_count(0)
     for route in ('gps-review','gps-rof','measurement'):
      page.evaluate("route=>location.hash='#/'+route",route)
      expect(q('[data-gps-publication]')).to_be_visible()
      expect(q('[data-gps-action=start]')).to_have_count(0)
     page.evaluate("""()=>{for(const action of ['start','resume']){const button=document.createElement('button');button.dataset.gpsAction=action;document.querySelector('[data-gps-publication]').append(button);button.click();button.remove();}}""")
     assert page.evaluate('window.__gpsCalls')==0
     expect(q('[data-gps-consent-overlay]')).to_have_count(0)
     click('[data-gps-publication] a[href="#/record"]')
     expect(q('[data-draft=distance]')).to_be_visible()
     assert not case['errors'],case['errors']
     case['gps_publication_disabled']=True
    finally:
     g.close()
    fresh=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block')
    try:
     p0=fresh.new_page();p0.goto(base)
     expect(p0.locator('.fu-publication > div[lang="ja"] > [data-gps-publication-notice]')).to_contain_text('今回の公開版では、GPSによる新規測定を停止しています。走行記録は手入力をご利用ください。' if a.release in ('20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5') else 'GPS測定は卒業研究の評価対象外の拡張機能のため、今回の公開版では新規測定を停止しています。走行記録は手入力をご利用ください。')
     expect(p0.locator('.fu-publication > div[lang="en"] > [data-gps-publication-notice]')).to_contain_text('New GPS measurements are disabled in this release. Please use manual entry to record your runs.' if a.release in ('20261212.publication2','20261212.publication3','20261212.publication4','20261212.publication5') else 'GPS measurement is an extension outside the scope of the graduation research evaluation. New GPS measurements are disabled in this release. Please use manual entry to record your runs.')
     case['first_use_scope_notice']=True
    finally:
     fresh.close()
  d['passed']=True
 finally:
  (a.out/'report.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
  b.close()
  if s:s.shutdown()
