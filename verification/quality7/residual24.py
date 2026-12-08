from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,mimetypes,os
root=Path(sys.argv[1]);out=Path(sys.argv[2]);r={'checks':[],'errors':[],'matrix':[]}
html='''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/ui/runFileV2View.css"><style>body{margin:12px;font:1rem system-ui}img{max-width:100%;height:auto}button,input,select{font:inherit}button{color:CanvasText;background:Canvas}</style><main id="host"></main><script type="module">
import {createExplorationV2Screen} from '/ui/explorationV2Screen.js';
import {resolveRecord} from '/ui/recordRef.js';
import {createRunFileSession} from '/ui/runFileDraft.js';
import {EXPLORATION_NOTE_KEY} from '/ui/inquiryNotes.js';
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
const init=await initialize();if(!init.ok)throw Error(JSON.stringify(init));for(const requestId of [manualId,manual2]){if((await readCanonical()).read.records.some(r=>r.id===requestId))continue;const s=await mutate(store=>saveManualRun(store,draft,{requestId}));if(!s.ok)throw Error(JSON.stringify(s));}
const initialized=await readGpsV2Summaries();if(!initialized.ok)throw Error(JSON.stringify(initialized));
const summary=id=>({schema:2,id,date:'2026-12-07',activity:'RUNNING',distanceKm:6,activeSeconds:1980,accepted:12,rejected:0,createdAt:stamp,detailSaved:false,finalReference:{regions:Array.from({length:12},(_,i)=>({regionId:'R'+String(i+1).padStart(2,'0'),value:null,calculationState:'NOT_CALCULABLE'}))}});
await new Promise((ok,no)=>{const req=indexedDB.open(GPS_V2_DB,GPS_V2_DB_VERSION);req.onerror=no;req.onsuccess=()=>{const db=req.result,tx=db.transaction(GPS_V2_SUMMARIES,'readwrite');for(const id of [gpsId,gps2]){const s=summary(id);if(!validGpsV2Summary(s)){no(Error('bad GPS fixture'));return;}tx.objectStore(GPS_V2_SUMMARIES).put(s);}tx.oncomplete=()=>{db.close();ok();};tx.onerror=no;};});
let language='ja';const base=viewStorage(localStorage), fault={resolve:null,runs:null,notes:null,commit:null};let writes=0;
const storage={getItem(k){if(k===EXPLORATION_NOTE_KEY&&(fault.notes==='error'||fault.commit==='noWrite'))throw Error('injected read failure');return base.getItem(k)},setItem(k,v){base.setItem(k,v);if(k===EXPLORATION_NOTE_KEY&&fault.commit==='unknownWritten')throw Error('injected acknowledgement failure')},removeItem(k){return base.removeItem(k)}};
const man={sourceType:'MANUAL',recordId:manualId},man2={sourceType:'MANUAL',recordId:manual2},gps={sourceType:'GPS_V2',recordId:gpsId};
const resolve=async ref=>fault.resolve===ref.recordId?{ok:false}:resolveRecord(ref);
const realCommit=createRunFilePersistence({storage,readCanonical,gpsChange:changeGpsInquiryNote,gpsRead:readPrivateGpsRunNotes});
const session=createRunFileSession({resolve,commit:async x=>{writes++;return realCommit(x)}});
const same=(a,b)=>a?.sourceType===b?.sourceType&&a?.recordId===b?.recordId;
const readRuns=async()=>{const m=await readCanonical(),g=await readGpsV2Summaries();if(!m.ok||!g.ok)throw Error('fixture unavailable');let items=[...m.read.records.map(record=>({ref:{sourceType:'MANUAL',recordId:record.id},record})),...g.records.map(record=>({ref:{sourceType:'GPS_V2',recordId:record.id},record}))];items.sort((a,b)=>Number(b.ref.recordId===manualId)-Number(a.ref.recordId===manualId)||Number(b.ref.recordId===manual2)-Number(a.ref.recordId===manual2));if(fault.runs==='error')return {ok:false};if(fault.runs==='empty')return {ok:true,items:[]};if(fault.runs==='partial')return {ok:true,partial:true,items:items.slice(0,1)};return {ok:true,items};};
const notes=()=>makeUi(base).notes;
const readNotes=async ref=>{const r=await resolveRecord(ref);if(!r.ok)return {ok:false};if(ref.sourceType==='GPS_V2'){const g=await readPrivateGpsRunNotes(ref.recordId);return g.ok?{ok:true,notes:g.notes.map(x=>({...x,ref,id:x.noteId}))}:{ok:false};}const n=makeUi(storage);return n.canSave?{ok:true,notes:n.notes.filter(x=>x.recordId===ref.recordId).map(x=>({...x,ref}))}:{ok:false};};
const host=createExplorationV2Screen({resolve,session,readRuns,readNotes,language:()=>language,relatedFor:()=>['running-effort','distance-time-pace']});
const mount=async(ref=null,article=null,l='ja')=>{language=l;return host.mount(document.querySelector('#host'),'#/exploration-tree'+(ref?'?source='+(ref.sourceType==='MANUAL'?'manual':'gps-v2')+'&record='+ref.recordId+(article?'&article='+article:''):article?'?article='+article:''));};
const seed=await realCommit({ref:man,topicId:'running-effort',text:'seed'});if(!seed.ok)throw Error('seed failed');
window.f={host,mount,man,man2,gps,fault,notes,writes:()=>writes,readCanonical,readGpsV2Summaries,readPrivateGpsRunNotes,realCommit,base,key:EXPLORATION_NOTE_KEY};await mount();
</script>'''

with sync_playwright() as pw:
 b=getattr(pw,os.environ['ENGINE']).launch()
 for lang in ['ja','en']:
  ctx=b.new_context(viewport={'width':390,'height':844});p=ctx.new_page();p.set_default_timeout(8000)
  p.on('pageerror',lambda e:r['errors'].append(str(e)))
  def serve(route):
   url=route.request.url.split('?',1)[0]
   if url=='https://runload-test.invalid/':return route.fulfill(status=200,content_type='text/html',body=html)
   if url.startswith('https://runload-test.invalid/'):
    q=root/url.split('https://runload-test.invalid/',1)[1]
    if q.is_file():return route.fulfill(status=200,content_type='application/javascript' if q.suffix=='.js' else mimetypes.guess_type(q.name)[0] or 'application/octet-stream',body=q.read_bytes())
   return route.abort()
  p.route('**/*',serve);p.goto('https://runload-test.invalid/');p.wait_for_function('window.f && document.querySelector("[data-xv2-list]")')
  def ev(s,arg=None):return p.evaluate(s,arg)
  def mount(selected=True,topic=None):ev('([l,s,t])=>{Object.assign(f.fault,{resolve:null,runs:null,notes:null,commit:null});return f.mount(s?f.man:null,t,l)}',[lang,selected,topic])
  def fault(k,v):ev('([k,v])=>f.fault[k]=v',[k,v])
  def click(s):p.locator(s).click()
  def count(s):return p.locator(s).count()
  def active(s):return ev('s=>document.activeElement.matches(s)',s)
  def sel():return ev('f.host.selectedRef()')
  def note():p.wait_for_function('document.querySelector("[data-xv2-notice]").textContent.length>0')
  def save():click('[data-rfv2-review]');p.wait_for_selector('dialog[open]');click('[data-rfv2-save]');p.wait_for_selector('dialog',state='detached')
  def raw():return ev('f.base.getItem(f.key)')
  def wc():return ev('f.writes()')
  base=raw();m0=ev('f.readCanonical()');g0=ev('f.readGpsV2Summaries()');gps0=ev('f.readPrivateGpsRunNotes(f.gps.recordId)')
  def ck(id,checks):
   checks.update(manual_parent_unchanged=ev('f.readCanonical()')==m0,gps_parent_unchanged=ev('f.readGpsV2Summaries()')==g0,gps_notes_unchanged=ev('f.readPrivateGpsRunNotes(f.gps.recordId)')==gps0)
   r['checks'].append({'id':id,'lang':lang,'checks':checks});print(lang,id,checks,flush=True)
  mount(False);p.locator('[data-xv2-search]').fill('zzzz-no-article');ck('empty-search',{'empty':count('[data-xv2-topic]')==0,'unchanged':raw()==base and wc()==0});click('[data-xv2-reset]')
  for state in ['empty','partial']:
   fault('runs',state);click('[data-xv2-select-run]');p.wait_for_selector('dialog[open]');n=count('[data-xv2-run-index]');p.keyboard.press('Escape');p.wait_for_selector('dialog',state='detached');ck(state+'-run-list',{'choices':n==(0 if state=='empty' else 1),'focus':active('[data-xv2-select-run]'),'unchanged':raw()==base and wc()==0})
  fault('runs','error');click('[data-xv2-select-run]');note();ck('run-list-failure',{'selected':sel() is None,'unchanged':raw()==base and wc()==0})
  mount();old=sel();fault('resolve',ev('f.man2.recordId'));click('[data-xv2-select-run]');click('[data-xv2-run-index="1"]');note();ck('selection-failure',{'selected':sel()==old,'unchanged':raw()==base and wc()==0})
  mount();old=sel();fault('notes','error');click('[data-xv2-runfile-list]');p.wait_for_selector('[data-xv2-retry-notes]');ck('notes-read-failure',{'selected':sel()==old,'retry':p.locator('[data-xv2-retry-notes]').is_enabled(),'unchanged':raw()==base and wc()==0});fault('notes',None);click('[data-xv2-retry-notes]');p.wait_for_selector('[data-xv2-saved] details');ck('notes-recovery',{'selected':sel()==old,'seed':ev('f.notes().length===1&&f.notes()[0].text==="seed"'),'unchanged':raw()==base and wc()==0})
  mount(True,'running-effort');old=sel();fault('resolve',ev('f.man.recordId'));click('[data-v2-open-runfile]');note();ck('editor-open-failure',{'selected':sel()==old,'article':count('[data-v2-article]')==1,'unchanged':raw()==base and wc()==0})
  mount(True,'running-effort');old=sel();click('[data-v2-open-runfile]');p.wait_for_selector('[data-rfv2-text]');p.locator('[data-rfv2-text]').fill('authored '+lang);fault('commit','noWrite');save();ck('known-save-failure',{'selected':sel()==old,'retained':p.locator('[data-rfv2-text]').input_value()=='authored '+lang,'retry':p.locator('[data-rfv2-review]').is_enabled(),'unchanged':raw()==base and wc()==1});fault('commit',None)
  mount(True,'felt-fatigue');old=sel();click('[data-v2-open-runfile]');p.wait_for_selector('[data-rfv2-text]');p.locator('[data-rfv2-text]').fill('unknown '+lang);fault('commit','unknownWritten');save();p.wait_for_selector('[data-xv2-saved] details[open]');ck('unconfirmed-save',{'selected':sel()==old,'retained':p.locator('[data-rfv2-text]').input_value()=='unknown '+lang,'blocked':p.locator('[data-rfv2-review]').is_disabled(),'once':wc()==2,'actual_written':ev('l=>f.notes().length===2&&f.notes()[0].recordId===f.man.recordId&&f.notes()[0].topicId==="felt-fatigue"&&f.notes()[0].text==="unknown "+l&&f.notes()[1].text==="seed"',lang)})
  ctx.close()
 b.close()
out.write_text(json.dumps(r,ensure_ascii=False,indent=2));assert len(r['checks'])==20 and not r['errors'] and all(all(x['checks'].values()) for x in r['checks']),r

