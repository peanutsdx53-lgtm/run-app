"""Actual normal app: first-use, condition and achievement. Synthetic test profile only."""
import argparse,json,re,traceback
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
p=argparse.ArgumentParser()
p.add_argument('--product',type=Path,required=True);p.add_argument('--out',type=Path,required=True)
p.add_argument('--engine',choices=['chromium','webkit'],required=True);p.add_argument('--lang',choices=['ja','en'],required=True);p.add_argument('--theme',choices=['light','dark'],required=True)
p.add_argument('--public-url');a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
server=None
if a.public_url:
 assert a.public_url=='https://peanutsdx53-lgtm.github.io/run-app/';base=a.public_url
else:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=a.product.resolve()));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
report={'engine':a.engine,'lang':a.lang,'theme':a.theme,'errors':[],'screens':{},'passed':False}
try:
 with sync_playwright() as pw:
  b=getattr(pw,a.engine).launch();c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True,color_scheme=a.theme,reduced_motion='reduce')
  c.add_init_script('''(()=>{if(sessionStorage.getItem('publication9-init'))return;sessionStorage.setItem('publication9-init','1');localStorage.setItem('running-app-v2-display-preferences-v1',JSON.stringify({language:LANG,theme:THEME,textSize:'standard',motion:'reduce'}));})()'''.replace('LANG',json.dumps(a.lang)).replace('THEME',json.dumps(a.theme)))
  page=c.new_page();page.set_default_timeout(15000);q=page.locator;page.on('pageerror',lambda e:report['errors'].append(str(e)))
  def shown(sel):expect(q(sel).first).to_be_visible()
  def click(sel):q(sel).first.click()
  def go(route,sel):
   page.goto(base+'#/'+route);page.wait_for_function('window.appBoot?.isReady===true',timeout=30000);shown(sel)
  def raw(key):return page.evaluate('(key)=>localStorage.getItem(key)',key)
  def capture(label,sel):
   shown(sel);page.evaluate('document.fonts.ready');page.wait_for_timeout(150)
   v=q(sel).first.evaluate('''e=>({viewport:innerWidth,width:document.documentElement.scrollWidth,lang:document.documentElement.lang,theme:document.documentElement.dataset.appTheme,box:[e.getBoundingClientRect().width,e.getBoundingClientRect().height],text:e.innerText})''');report['screens'][label]=v
   page.screenshot(path=a.out/f'{label}-viewport.png',animations='disabled',full_page=False)
   page.screenshot(path=a.out/f'{label}.png',animations='disabled',full_page=True)
   assert v['viewport']==v['width']==390,v
   print(label,'PASS',flush=True)
  consent='running-app-v2-legal-consent-v1';intro='running-app-v2-introduction-preview-v1';profile='running-app-v2-user-profile-v1';life='running-app-v2-life-condition-v1';insights='running-app-v2-condition-insights-v1'
  try:
   go('home','[data-onboard-overlay]');capture('language','[data-onboard-overlay]');click('[data-onboard-language='+a.lang+']');click('[data-onboard-next]');shown('[data-onboard-terms]');expect(q('[data-onboard-next]')).to_be_disabled();assert raw(consent) is None
   capture('consent','[data-onboard-overlay]')
   for kind in ['terms','privacy']:
    selector='[data-onboard-document='+kind+']';click(selector);shown('.fu-doc-dialog');expect(q('.fu-doc-close')).to_be_focused();capture(kind,'.fu-doc-dialog');q('.fu-doc-scroll').evaluate('e=>e.scrollTop=e.scrollHeight');capture(kind+'-end','.fu-doc-dialog');click('.fu-doc-close');expect(q('.fu-doc-dialog')).to_have_count(0);expect(q(selector)).to_be_focused()
   q('[data-onboard-terms]').check();expect(q('[data-onboard-next]')).to_be_disabled();q('[data-onboard-privacy]').check();expect(q('[data-onboard-next]')).to_be_enabled();q('[data-onboard-terms]').uncheck();expect(q('[data-onboard-next]')).to_be_disabled();q('[data-onboard-terms]').check();assert raw(consent) is None
   click('[data-onboard-next]');capture('intro','[data-onboard-overlay]');saved_consent=json.loads(raw(consent));assert saved_consent['termsVersion']==saved_consent['privacyVersion']=='2026-12-03' and saved_consent['termsAccepted'] and saved_consent['privacyConfirmed']
   click('[data-onboard-next]');capture('explore','[data-onboard-overlay]');click('[data-onboard-next]');capture('profile','[data-onboard-overlay]');q('[data-onboard-nickname]').fill('PUB9_SYNTHETIC');click('[data-onboard-next]');expect(q('[data-onboard-overlay]')).to_have_count(0);assert json.loads(raw(intro))['completed'] and json.loads(raw(profile))['nickname']=='PUB9_SYNTHETIC'
   page.reload();shown('.hx-start-primary');expect(q('[data-onboard-overlay]')).to_have_count(0);assert json.loads(raw(consent))==saved_consent
   go('settings','[data-settings-v2]');click('[data-settings-item=guide]>summary');click('[data-onboard-open]');capture('guide2','[data-onboard-overlay]')
   for i in range(3,7):click('[data-onboard-next]');capture('guide'+str(i),'[data-onboard-overlay]')
   click('[data-onboard-next]');expect(q('[data-onboard-overlay]')).to_have_count(0);assert json.loads(raw(consent))==saved_consent
   go('home','[data-condition-open]');click('[data-condition-open]');capture('condition-clock','.hx-condition-dialog');today=q('[data-condition-form] [name=date]').input_value();yesterday=page.evaluate('''()=>{let d=new Date();d.setDate(d.getDate()-1);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}''')
   click('[data-sleep-mode=duration]');q('[name=durationHours]').fill('7');q('[name=durationMinutes]').fill('15');q('[name=memo]').fill('PUB9_LIFE_NOTE');q('[name=feeling]').select_option('良い');capture('condition-duration','.hx-condition-dialog');click('[data-condition-form] button[type=submit]');expect(q('.hx-condition-dialog')).to_have_count(0);expect(q('[data-condition-open]')).to_be_focused()
   data=json.loads(raw(life));assert len(data)==1 and data[0]['date']==today and data[0]['sleepMinutes']==435 and data[0]['memo']=='PUB9_LIFE_NOTE',data
   page.reload();shown('[data-condition-open]');click('[data-condition-open]');expect(q('[name=durationHours]')).to_have_value('7');expect(q('[name=durationMinutes]')).to_have_value('15');expect(q('[name=memo]')).to_have_value('PUB9_LIFE_NOTE');q('[name=date]').fill(yesterday);click('[data-sleep-mode=none]');q('[name=memo]').fill('PUB9_NO_SLEEP');capture('condition-none','.hx-condition-dialog');click('[data-condition-form] button[type=submit]');expect(q('.hx-condition-dialog')).to_have_count(0);data=json.loads(raw(life));assert len(data)==2 and next(x for x in data if x['date']==yesterday)['sleepMinutes'] is None,data
   go('condition','[data-condition-journey]');capture('journey30','[data-condition-journey]');click('[data-cj-range="7"]');expect(q('[data-cj-range="7"]')).to_have_attribute('aria-pressed','true');expect(q('[data-cj-day]')).to_have_count(7);q('[data-cj-method]').select_option('self-reported');click('[data-cj-day="'+today+'"]');click('[data-cj-chart-help] summary');capture('journey7','[data-condition-journey]');q('[data-cj-note]').fill('PUB9_INSIGHT');click('[data-cj-save-insight]');shown('.cj-insight-item');assert 'PUB9_INSIGHT' in raw(insights);capture('journey-insight','[data-condition-journey]');before_insight=raw(insights)
   go('home','[data-condition-open]');click('[data-condition-open]');click('[data-condition-delete-start]');capture('condition-delete','.hx-condition-dialog');click('[data-condition-delete-cancel]');assert len(json.loads(raw(life)))==2;click('[data-condition-delete-start]');click('[data-condition-delete-confirm]');expect(q('.hx-condition-dialog')).to_have_count(0);assert len(json.loads(raw(life)))==1 and json.loads(raw(life))[0]['date']==yesterday and raw(insights)==before_insight
   go('condition','[data-condition-journey]');shown('.cj-insight-item');capture('journey-missing','[data-condition-journey]')
   go('home','[data-achievement-open]');click('[data-achievement-open]');capture('achievement-empty','.hx-ach-dialog');expect(q('.hx-ach-milestone.is-earned')).to_have_count(0);click('[data-home-close]');expect(q('[data-achievement-open]')).to_be_focused()
   # Use actual manual run editor rather than injecting a record envelope.
   click('.hx-start-primary');q('[data-draft=date]').fill(today);q('[data-draft=distance]').fill('49.99');q('[data-draft=minutes]').fill('33');click('[data-manual-gait=RUNNING]');click('[data-open-record-review]');shown('.rr-hero');click('[data-review-jump-scope]');shown('#rr-save-scope');click('[data-manual-run-save]');shown('.rv4-distance strong');expect(q('.rv4-distance strong')).to_have_text('49.99')
   go('home','[data-achievement-open]');expect(q('[data-home-dashboard-id=topics] .hx-compact-card')).to_contain_text('49.99');capture('achievement-compact','[data-home-dashboard-id=topics]');click('[data-home-edit]');click('[data-widget-id=topics][data-widget-action=size]');click('[data-home-edit]');expect(q('.hx-achievement')).to_contain_text('49.99');capture('achievement-full','[data-home-dashboard-id=topics]');expect(q('.hx-progress')).to_have_attribute('aria-valuenow','49.99');click('[data-achievement-open]');expect(q('.hx-ach-distance')).to_contain_text('49.99');expect(q('.hx-ach-milestone.is-earned')).to_have_count(2);capture('achievement-boundary','.hx-ach-dialog');click('.hx-ach-help summary');capture('achievement-help','.hx-ach-dialog');click('[data-home-close]');expect(q('[data-achievement-open]')).to_be_focused()
   assert not report['errors'],report['errors'];report['passed']=True
  except Exception:
   report['traceback']=traceback.format_exc();print(report['traceback'],flush=True);page.screenshot(path=a.out/'failure.png',animations='disabled',full_page=True)
  finally:c.close();b.close()
finally:
 if server:server.shutdown()
 (a.out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
raise SystemExit(0 if report['passed'] else 1)
