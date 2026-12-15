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
urls={'baseline':serve(a.baseline),'candidate':serve(a.product)}
results=[]
with sync_playwright() as pw:
 browser=getattr(pw,a.engine).launch()
 for width,size in [(390,'standard'),(320,'large')]:
  case={'width':width,'size':size,'versions':{},'checks':[]};results.append(case);prefix=f'{width}-{size}'
  def check(name,ok,detail=None):
   case['checks'].append({'name':name,'ok':bool(ok),'detail':detail});assert ok,(prefix,name,detail)
  for version,url in urls.items():
   v={'errors':[],'notices':{}};case['versions'][version]=v
   ctx=browser.new_context(viewport={'width':width,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1,color_scheme=a.theme,reduced_motion='reduce',timezone_id='Asia/Tokyo')
   prefs=dict(language=a.lang,theme=a.theme,textSize=size,motion='reduce')
   ctx.add_init_script("(()=>{if(sessionStorage.getItem('rc17-fixture'))return;sessionStorage.setItem('rc17-fixture','1');localStorage.setItem('running-app-v2-introduction-preview-v1',JSON.stringify({completed:true,language:"+json.dumps(a.lang)+"}));localStorage.setItem('running-app-v2-display-preferences-v1',"+json.dumps(json.dumps(prefs))+")})()")
   page=ctx.new_page();page.set_default_timeout(12000);q=page.locator;page.on('pageerror',lambda e:v['errors'].append(str(e)))
   def loc(s):return q(s).filter(visible=True).first
   def click(s):el=loc(s);el.wait_for(state='visible');el.click()
   def go(r):page.evaluate("r=>location.hash='#/'+r",r);page.wait_for_timeout(350)
   def raw():return page.evaluate("async()=>{const m=await import('./ui/manualRunCanonical.js');const r=await m.readCanonical();if(!r.ok)throw Error('read failed');return r.raw}")
   def courses():return page.evaluate("JSON.parse(localStorage.getItem('running-app-v2-course-presets-v1')||'null')")
   def shot(n,sel=None):
    if sel:loc(sel).scroll_into_view_if_needed()
    page.screenshot(path=out/(prefix+'-'+version+'-'+n+'.png'))
   def notice(n,sel,ja,en):
    # RC16 only serves as reproduction; current candidate must honor requested language.
    expected=en if a.lang=='en' and version=='candidate' else ja
    el=loc(sel);expect(el).to_have_text(expected)
    v['notices'][n]=el.inner_text();check(version+' '+n,v['notices'][n]==expected)
    shot(n,sel)
   en=a.lang=='en';candidate=version=='candidate'
   try:
    page.goto(url);page.wait_for_function("window.appBoot?.isReady===true")
    expect(q('html')).to_have_attribute('lang',a.lang);expect(q('html')).to_have_attribute('data-app-theme',a.theme)
    expect(q('script[src$="app.js?v=20261215.rc'+('17' if candidate else '16')+'"]')).to_have_count(1)
    go('record');loc('[data-draft=distance]').fill('6.00');loc('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]');click('[data-open-record-review]');click('[data-manual-run-save]');page.wait_for_function("location.hash.startsWith('#/result?record=')");q('.rv4-hero').wait_for(state='visible')
    rid=page.evaluate("new URLSearchParams(location.hash.split('?')[1]).get('record')");original=raw();check(version+' original created',bool(original and rid))
    go('record-course');loc('[data-draft=courseName]').fill('');click('[data-course-save]')
    # Existing baseline may already translate some static errors; require exact candidate text only.
    if candidate:notice('missing-name','.rv-course-summary .rv-error','80文字以内のコース名を入力してください','Enter a course name of up to 80 characters.')
    name='川沿い 「往復」 & <A> "B"'
    loc('[data-draft=courseName]').fill(name);click('[data-rv-grade=FLAT]');click('[data-rv-surface-mode=SINGLE]');click('[data-rv-surface=paved]');click('[data-course-save]')
    notice('course-save','.rv-course-summary .rv-error','「'+name+'」を保存しました','Saved “'+name+'”.')
    first=courses()['records'][0];check(version+' stored course literal',first['data']['courseName']==name)
    click('[data-course-open=pick]');click('[data-course-use]')
    notice('course-load','.rv-course-summary .rv-error','「'+name+'」を今回のコースとして読み込みました','Loaded “'+name+'” for this entry.')
    expect(loc('[data-draft=courseName]')).to_have_value(name)
    other='更新コース & <C>'
    loc('[data-draft=courseName]').fill(other);click('[data-course-save]')
    notice('course-update','.rv-course-summary .rv-error','「'+other+'」を保存しました','Saved “'+other+'”.')
    current=courses()['records'];check(version+' update ID retained',len(current)==1 and current[0]['id']==first['id'] and current[0]['data']['courseName']==other)
    click('[data-course-open=manage]');click('[data-course-delete]');click('[data-course-cancel-delete]');check(version+' cancel retains preset',courses()['records']==current)
    click('[data-course-delete]');click('[data-course-confirm-delete]')
    if candidate:notice('course-delete','.rv-course-summary .rv-error','保存したコースを削除しました。現在の入力内容や走行記録は変更されません','The saved course was deleted. The current entry and activity records are unchanged.')
    check(version+' course deleted only',courses()['records']==[] and raw()==original)
    expect(loc('[data-draft=courseName]')).to_have_value(other)
    go('annotation?source=manual&record='+rid);click('[data-ax-field=memo]')
    memo='保存しました。原文を保持 <memo> & 「自由記述」'
    loc('textarea[name=text]').fill(memo);click('[data-ax-save]');q('.ax-h5-previous').wait_for(state='visible')
    jp='この記録の走行時のメモに、本人の後日申告を保存しました。元の記録は変更していません。'
    eng='Your later report for this detail was saved. The original record is unchanged.'
    notice('annotation-save','[data-ax-notice]',jp,eng)
    expect(loc('textarea[name=text]')).to_have_value(memo)
    check(version+' annotation preserves original',raw()==original)
    page.reload();q('[data-ax-field=memo]').wait_for(state='visible');click('[data-ax-field=memo]');expect(loc('textarea[name=text]')).to_have_value(memo)
    memo2='訂正した本人の記述 & <second>'
    loc('textarea[name=text]').fill(memo2);click('[data-ax-save]');notice('annotation-correct','[data-ax-notice]',jp,eng);expect(loc('textarea[name=text]')).to_have_value(memo2)
    click('.ax-h4-retract summary');page.once('dialog',lambda d:d.accept());click('[data-ax-retract]')
    notice('annotation-withdraw','[data-ax-notice]','後日申告を撤回しました。元の記録は変更していません。' if candidate else jp,'The later report was withdrawn. The original record is unchanged.')
    expect(q('.ax-h5-previous')).to_have_count(0);check(version+' withdraw preserves original',raw()==original)
    page.reload();q('[data-ax-field=memo]').wait_for(state='visible');click('[data-ax-field=memo]');expect(q('.ax-h5-previous')).to_have_count(0)
    check(version+' no page errors',not v['errors'],v['errors'])
    if candidate:
     # Read-only direct function checks for both locales, combined validation, and names with Japanese punctuation.
     cases=page.evaluate("""async()=>{const m=await import('./ui/recordExperience.js?v=20261215.rc17');const n='日本語「名」 & <test>';const r='「'+n+'」を保存しました';return [m.localizeCourseNotice(r,'ja'),m.localizeCourseNotice(r,'en'),m.localizeCourseNotice('区間を追加してください。 路面を1種類選択してください。','en'),m.localizeCourseNotice('保存コースは最大50件です','en'),m.localizeCourseNotice('未知の通知','en')]}""")
     check('pure localized render, original name unchanged',cases==['「日本語「名」 & <test>」を保存しました','Saved “日本語「名」 & <test>”.','Add a segment. Select one surface.','You can save up to 50 courses.','未知の通知'],cases)
   except Exception:
    v['failure']=traceback.format_exc();print(v['failure'],flush=True);page.screenshot(path=out/(prefix+'-'+version+'-failure.png'))
   finally:
    ctx.close();(out/'report.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
 browser.close()
for s in servers:s.shutdown()
assert all('failure' not in v for c in results for v in c['versions'].values()),[(c['width'],k,v.get('failure','')[-700:]) for c in results for k,v in c['versions'].items() if 'failure' in v]
