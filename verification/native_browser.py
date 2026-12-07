from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,mimetypes,os
root=Path(sys.argv[1]);out=Path(sys.argv[2]);r={'checks':[],'errors':[],'matrix':[]}
html='''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/ui/runFileV2View.css"><style>body{margin:12px;font:1rem system-ui}img{max-width:100%;height:auto}button,input,select{font:inherit}button{color:CanvasText;background:Canvas}</style><main id="host"></main><script type="module">
import {makeExplorationV2Host} from '/ui/explorationV2Host.js';
import {EXPLORATION_V2} from '/ui/explorationV2Data.js';
import {readCanonical,initialize,mutate,viewStorage} from '/ui/manualRunCanonical.js';
import {saveManualRun} from '/ui/manualRunStore.js';
import {readGpsV2Summaries,GPS_V2_DB,GPS_V2_DB_VERSION,GPS_V2_SUMMARIES,validGpsV2Summary,deleteGpsV2Run} from '/ui/gpsReplayIndexedDbStore.js';
import {readPrivateGpsRunNotes} from '/ui/gpsReflectionScreen.js';
import {makeUi} from '/ui/inquiryNotes.js';
import {createRunFilePersistence} from '/ui/runFilePersistence.js';
import {changeGpsInquiryNote} from '/ui/gpsReflectionScreen.js';
const manualId='run-v1-11111111-1111-4111-8111-111111111111',manual2='run-v1-22222222-2222-4222-8222-222222222222',gpsId='gps-v2-12345678',gps2='gps-v2-23456789';
const stamp='2026-12-07T00:00:00.000Z',draft={date:'2026-12-07',distance:'6',hours:'0',minutes:'33',seconds:'0',activityGait:'RUNNING',runningFormat:'CONTINUOUS_RUN'};
const init=await initialize();if(!init.ok)throw Error(JSON.stringify(init));for(const requestId of [manualId,manual2]){const s=await mutate(store=>saveManualRun(store,draft,{requestId}));if(!s.ok)throw Error(JSON.stringify(s));}
const initialized=await readGpsV2Summaries();if(!initialized.ok)throw Error(JSON.stringify(initialized));
const summary=id=>({schema:2,id,date:'2026-12-07',activity:'RUNNING',distanceKm:6,activeSeconds:1980,accepted:12,rejected:0,createdAt:stamp,detailSaved:false,finalReference:{regions:Array.from({length:12},(_,i)=>({regionId:'R'+String(i+1).padStart(2,'0'),value:null,calculationState:'NOT_CALCULABLE'}))}});
await new Promise((ok,no)=>{const req=indexedDB.open(GPS_V2_DB,GPS_V2_DB_VERSION);req.onerror=no;req.onsuccess=()=>{const db=req.result,tx=db.transaction(GPS_V2_SUMMARIES,'readwrite');for(const id of [gpsId,gps2]){const s=summary(id);if(!validGpsV2Summary(s)){no(Error('bad GPS fixture'));return;}tx.objectStore(GPS_V2_SUMMARIES).put(s);}tx.oncomplete=()=>{db.close();ok();};tx.onerror=no;};});
let language='ja';const storage=viewStorage(localStorage),host=makeExplorationV2Host({storage,language:()=>language,relatedFor:()=>['running-effort','distance-time-pace'],lessonLabels:{'perceived-intensity':['ペースと運動強度','Pace and exercise intensity']}});
const man={sourceType:'MANUAL',recordId:manualId},gps={sourceType:'GPS_V2',recordId:gpsId};
const mount=(ref=null,article=null,l='ja')=>{language=l;return host.mount(document.querySelector('#host'),'#/exploration-tree'+(ref?'?source='+(ref.sourceType==='MANUAL'?'manual':'gps-v2')+'&record='+ref.recordId+(article?'&article='+article:''):article?'?article='+article:''));};
const commit=createRunFilePersistence({storage,readCanonical,gpsChange:changeGpsInquiryNote,gpsRead:readPrivateGpsRunNotes});
window.f={host,mount,man,gps,manual2,gps2,articles:EXPLORATION_V2.articles,readCanonical,readGpsV2Summaries,readPrivateGpsRunNotes,notes:()=>makeUi(storage).notes,commit,changeGpsInquiryNote,deleteGpsV2Run};await mount();
</script>'''
with sync_playwright() as pw:
 b=getattr(pw,os.environ.get('ENGINE','chromium')).launch();page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:(r['errors'].append(str(e)),print('PAGE ERROR',str(e),flush=True)))
 def serve(route):
  url=route.request.url.split('?',1)[0]
  if url=='https://runload-test.invalid/':return route.fulfill(status=200,content_type='text/html',body=html)
  if url.startswith('https://runload-test.invalid/'):
   p=root/url.split('https://runload-test.invalid/',1)[1]
   if p.is_file():return route.fulfill(status=200,content_type='application/javascript' if p.suffix=='.js' else mimetypes.guess_type(p.name)[0] or 'application/octet-stream',body=p.read_bytes())
  return route.abort()
 page.route('**/*',serve);page.goto('https://runload-test.invalid/');page.wait_for_function('window.f && document.querySelector("[data-xv2-list]")',timeout=15000)
 def ck(name,v):r['checks'].append({'name':name,'pass':bool(v)})
 ck('native IDB and Web Locks available',page.evaluate('!!indexedDB && !!navigator.locks'))
 ck('22 entrance items',page.locator('[data-xv2-topic]').count()==22)
 ck('no runfile without selected run',page.locator('[data-xv2-runfile-list]').count()==0)
 page.locator('[data-xv2-topic="running-effort"]').click();ck('unselected article readable, no editor',page.locator('[data-v2-article]').count()==1 and page.locator('[data-v2-open-runfile]').count()==0)
 page.locator('[data-v2-supplement]').click();ck('supplement has its own screen and link',page.locator('[data-v2-supplement-page]').count()==1 and page.locator('[data-xv2-lesson]').count()==1);page.locator('[data-xv2-back]').click();ck('back restores article',page.locator('[data-v2-article]').count()==1)
 page.locator('[data-xv2-select-run]').click();page.wait_for_selector('[data-xv2-run-index]');ck('four actual stored runs with distinct labels',page.locator('[data-xv2-run-index]').count()==4 and len(set(page.locator('[data-xv2-run-index]').all_text_contents()))==4);page.locator('[data-xv2-run-index]').filter(has_text='手入力').first.click();page.wait_for_selector('[data-v2-open-runfile]');ck('run explicitly selected',page.evaluate('f.host.selectedRef().sourceType==="MANUAL"'))
 page.locator('[data-v2-open-runfile]').click();page.wait_for_selector('[data-rfv2-stage]');page.locator('[data-rfv2-stage="0"]').click();page.locator('[data-rfv2-choice]').nth(1).click();page.locator('[data-rfv2-mode]').click();page.locator('[data-rfv2-text]').fill('本人の記述 <script>');page.locator('[data-rfv2-review]').click();page.locator('[data-rfv2-save]').click();page.wait_for_selector('[data-xv2-runfile-topic]');page.wait_for_selector('[data-xv2-saved] details');ck('real localStorage via canonical lock/readback',page.evaluate('f.notes().length===1 && f.notes()[0].text==="本人の記述 <script>"'));page.locator('[data-xv2-saved] summary').click();ck('saved note escaped',page.locator('[data-xv2-saved] [data-user-authored]').text_content()=='本人の記述 <script>');page.locator('[data-xv2-note-edit]').click();page.locator('[data-xv2-revise]').fill('修正');page.locator('[data-xv2-commit]').click();page.wait_for_function('f.notes()[0].text==="修正"');page.wait_for_selector('[data-xv2-saved] details');ck('manual edit and history persisted',page.evaluate('f.notes()[0].revisions[0].text==="本人の記述 <script>"'));page.locator('[data-xv2-saved] summary').click();page.locator('[data-xv2-note-delete]').click();page.locator('[data-xv2-commit]').click();page.wait_for_function('f.notes().length===0');ck('manual delete verified',True)
 # Native IDB GPS CREATE/read/edit/delete on every article, plus native manual store on every article.
 native=page.evaluate('''async()=>{const out=[];for(const a of f.articles){const m=await f.commit({ref:f.man,topicId:a.topicId,text:'manual '+a.id});const g=await f.commit({ref:f.gps,topicId:a.topicId,text:'gps '+a.id});const note=g.note;if(!m.ok||!g.ok||!note){out.push({id:a.id,m:m.ok,g:g.ok});continue;}const ed=await f.changeGpsInquiryNote({ref:f.gps,topicId:a.topicId,note,action:'EDIT',text:'edit '+a.id});const read=await f.readPrivateGpsRunNotes(f.gps.recordId),n=read.notes?.find(x=>x.noteId===note.noteId);const de=await f.changeGpsInquiryNote({ref:f.gps,topicId:a.topicId,note:n,action:'DELETE'});const last=await f.readPrivateGpsRunNotes(f.gps.recordId);out.push({id:a.id,m:m.ok,g:g.ok,edit:ed.ok&&n?.text==='edit '+a.id&&n?.revision===2,delete:de.ok&&last.ok&&!last.notes.some(x=>x.noteId===note.noteId)});}return out}''')
 r['native']=native
 ck('all 22 actual manual saves',all(x.get('m') for x in native));ck('all 22 actual GPS IDB writes and readbacks',all(x.get('g') for x in native));ck('all 22 GPS edit and delete transactions',all(x.get('edit') and x.get('delete') for x in native))
 ck('GPS second parent isolated',page.evaluate('f.readPrivateGpsRunNotes(f.gps2).then(x=>x.ok&&x.notes.length===0)'));ck('manual second parent isolated',page.evaluate('f.notes().every(x=>x.recordId===f.man.recordId)'))
 page.evaluate('f.mount(f.gps,"hydration")');page.wait_for_selector('[data-v2-open-runfile]');page.locator('[data-v2-open-runfile]').click();page.wait_for_selector('[data-rfv2-stage]');page.locator('[data-rfv2-stage="0"]').click();page.locator('[data-rfv2-choice]').nth(1).click();page.locator('[data-rfv2-review]').click();page.locator('[data-rfv2-save]').click();page.wait_for_selector('[data-xv2-runfile-topic]');page.wait_for_selector('[data-xv2-saved] details');ck('GPS editor UI connected to native IDB',page.evaluate('f.readPrivateGpsRunNotes(f.gps.recordId).then(x=>x.ok&&x.notes.length===1&&x.notes[0].topicId==="hydration")'));ck('GPS notes do not enter manual store',page.evaluate('f.notes().length===22'))
 page.evaluate('f.mount(f.man,"practice-boundaries")');page.wait_for_selector('[data-v2-article]');page.wait_for_function('f.host.selectedRef()!==null');ck('B07 no article editor button',page.locator('[data-v2-open-runfile]').count()==0);page.locator('[data-xv2-back]').click();page.locator('[data-xv2-runfile-list]').click();page.locator('[data-xv2-runfile-topic]').select_option('practice-boundaries');page.wait_for_selector('[data-rfv2-stage]');ck('B07 permitted only from post-run list',page.locator('[role=note]').count()==1)
 for w in [320,390,1024]:
  page.set_viewport_size({'width':w,'height':844})
  for l in ['ja','en']:
   for th in ['light','dark']:
    for font in [16,32]:
     page.evaluate('([t,f])=>{document.documentElement.style.colorScheme=t;document.documentElement.style.fontSize=f+"px"}',[th,font]);v=page.evaluate('''async l=>{let n=0,bad=[];for(const a of f.articles){await f.mount(f.man,a.topicId,l);const e=document.querySelector('[data-v2-article]');n++;if(!e||document.documentElement.scrollWidth>innerWidth+1||e.querySelector('details[open]')||e.querySelectorAll('[data-v2-supplement]').length!==1||(a.retrospectiveOnly?e.querySelector('[data-v2-open-runfile]'):!e.querySelector('[data-v2-open-runfile]')))bad.push(a.id);document.querySelector('[data-v2-supplement]').click();if(!document.querySelector('[data-v2-supplement-page]')||document.documentElement.scrollWidth>innerWidth+1)bad.push(a.id+':supplement');}return {total:n,bad}}''',l);r['matrix'].append({'width':w,'language':l,'theme':th,'font':font,**v})
 b.close()
r['summary']={'checks':len(r['checks']),'passed':sum(x['pass'] for x in r['checks']),'native_articles':len(r.get('native',[])),'matrix':sum(x['total'] for x in r['matrix']),'matrix_failures':sum(len(x['bad']) for x in r['matrix']),'errors':len(r['errors'])};out.write_text(json.dumps(r,ensure_ascii=False,indent=2));print(r['summary']);print([x for x in r['checks'] if not x['pass']]);print(r['errors'][:5]);print([x for x in r['matrix'] if x['bad']][:2]);sys.exit(bool(r['summary']['passed']!=r['summary']['checks'] or r['summary']['matrix_failures'] or r['errors']))
