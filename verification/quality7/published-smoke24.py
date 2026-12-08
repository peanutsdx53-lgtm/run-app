import hashlib,json,subprocess,time,urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE='https://peanutsdx53-lgtm.github.io/run-app/'
SHA='8beb90148b2f9402aed555e8ea91f5d3d6dab136'
OLD='2361eb1a5f7aea9bb5c41e4df8878783e8d03abe'
RELEASE='20261208.nav15explore13svgq24'
report={'url':BASE,'sha':SHA,'release':RELEASE,'assets':[],'browser':[]}
out=Path('published-smoke.json')
def save():out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
def git(*a):return subprocess.check_output(['git',*a])
def fetch(path):
    expected=git('show',SHA+':'+(path or 'index.html'))
    url=BASE+path+'?verify='+SHA[:12]
    req=urllib.request.Request(url,headers={'Cache-Control':'no-cache','User-Agent':'RunLoad release verification'})
    with urllib.request.urlopen(req,timeout=25) as r:
        b=r.read()
        return {'path':path or '/', 'status':r.status,'sha256':hashlib.sha256(b).hexdigest(),'expected':hashlib.sha256(expected).hexdigest(),'match':b==expected}
try:
    paths=git('diff','--name-only',OLD,SHA).decode().splitlines()
    assert len(paths)==12,paths
    for p in ['',*paths]:
        x=fetch(p);report['assets'].append(x);save()
        assert x['status']==200 and x['match'],x
    with sync_playwright() as pw:
        b=pw.chromium.launch()
        for lang in ['ja','en']:
            c=b.new_context(viewport={'width':390,'height':844},service_workers='allow')
            p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
            p.goto(BASE+'#/home',wait_until='load',timeout=45000)
            expect(p.locator('.onboard-dialog')).to_be_visible(timeout=15000)
            p.locator('[data-onboard-language="'+lang+'"]').click()
            p.locator('[data-onboard-next]').click()
            p.locator('[data-onboard-terms]').check()
            p.locator('[data-onboard-privacy]').check()
            for _ in range(3):p.locator('[data-onboard-next]').click()
            p.locator('[data-onboard-skip-profile]').click()
            expect(p.locator('.onboard-dialog')).to_have_count(0)
            p.wait_for_function('document.documentElement.lang === '+json.dumps(lang))
            p.wait_for_function('navigator.serviceWorker.controller?.state==="activated"',timeout=60000)
            version=p.evaluate("""async()=>{return await new Promise((resolve,reject)=>{const c=new MessageChannel();const t=setTimeout(()=>reject(Error('release timeout')),10000);c.port1.onmessage=e=>{clearTimeout(t);resolve(e.data.release);c.port1.close()};navigator.serviceWorker.controller.postMessage({type:'RUNNING_APP_GET_RELEASE'},[c.port2]);})}""")
            assert version==RELEASE,version
            p.goto(BASE+'#/exploration-tree',wait_until='load')
            expect(p.locator('[data-xv2-topic]')).to_have_count(22,timeout=15000)
            p.locator('[data-xv2-topic="running-effort"]').click()
            expect(p.locator('[data-v2-article]')).to_be_visible()
            p.locator('[data-v2-supplement]').click()
            expect(p.locator('[data-v2-supplement-page]')).to_be_visible()
            p.locator('[data-xv2-back]').click()
            expect(p.locator('[data-v2-article]')).to_be_visible()
            p.locator('[data-xv2-back]').click()
            expect(p.locator('[data-xv2-topic]')).to_have_count(22)
            report['browser'].append({'language':lang,'worker_release':version,'articles':22,'article_supplement_return':True,'errors':errors})
            save();assert not errors,errors
            c.close()
        b.close()
    report['passed']=True
finally:
    save()
