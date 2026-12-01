import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CONTENT,THEMES} from '../ui/explorationContent.js';
import {GROUPS,THEME_LABELS,LESSON_LABELS} from '../ui/explorationCatalog.js';
import {EXPLORE_LEGACY} from '../ui/inquiryTopics.js';
import {mountExplorationContent,lessonLinks} from '../ui/explorationContentView.js';
import {projectEvidence} from '../ui/explorationEvidenceView.js';
import {recommendTopics,inquiryHref,parseInquiryRoute} from '../ui/inquiryIntegration.js';
import {makeUi,saveNote,editNote,deleteNote,EXPLORATION_NOTE_KEY} from '../ui/inquiryNotes.js';
import {markup,integratedMarkup,manualId,manualRef,manualRecord,manualReads,gpsFixture} from './inquiryCurrentContract.mjs';
import {translateUiText} from '../ui/englishUi.js';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),map:m}};
const select=(ui,id)=>{[ui.selected,ui.topic]=Object.keys(EXPLORE_LEGACY).find(k=>EXPLORE_LEGACY[k].id===id).split('|');return ui;};
const ids=Object.keys(CONTENT),count=(s,re)=>(s.match(re)||[]).length;
const ctx={ref:manualRef(1),reads:manualReads};
const get=(m,k)=>m.rows.find(r=>r.label[0]===k)?.value;
function search(query,language='ja'){
 const handlers={},host={innerHTML:'',addEventListener:(k,f)=>handlers[k]=f,removeEventListener(){},querySelector(){return null}};
 const v=mountExplorationContent(host,{language});const target={value:query,matches:s=>s==='[data-xc-search]'};
 handlers.input({target});handlers.keydown({target,type:'keydown',key:'Enter',isComposing:false,preventDefault(){}});return host.innerHTML;
}

test('four groups, twelve themes, exact 27 stored IDs and no duplicate topic buttons',()=>{assert.equal(GROUPS.length,4);assert.equal(Object.keys(THEMES).length,12);assert.deepEqual(ids.slice().sort(),Object.values(EXPLORE_LEGACY).map(x=>x.id).sort());for(const [k,v] of Object.entries(EXPLORE_LEGACY)){assert.equal(CONTENT[v.id].title[0],k.split('|')[1]);assert.equal(CONTENT[v.id].theme,v.main);}for(const lang of ['ja','en']){const h=markup(null,{},lang);for(const id of ids)assert.equal(count(h,new RegExp('data-xc-topic="'+id+'"','g')),1);}});
test('all existing note IDs survive save and reload, original text unchanged',()=>{for(const id of ids){const s=memory(),u=select(makeUi(s),id);assert.ok(saveNote(u,'本人の言葉').ok);const raw=s.getItem(EXPLORATION_NOTE_KEY);assert.equal(makeUi(s).notes[0].topicId,id);assert.match(integratedMarkup(id,{raw,memories:true,language:'en'}).dialog,/本人の言葉/);assert.equal(s.getItem(EXPLORATION_NOTE_KEY),raw);}});
test('position and gait diagrams remain explanatory and not measured load',()=>{const body=markup('body-movement'),slope=markup('slope-running'),phase=markup('body-posture');assert.match(body,/data-xc-region=/);assert.match(slope,/data-atlas-slope-grade/);assert.match(slope,/data-atlas-share-source="example"/);for(const id of ['body-movement','slope-running','body-posture'])assert.match(markup(id,{},'en'),/not|cannot|does not/i);assert.doesNotMatch(phase,/あなたの負荷/);});
test('body observation recommends body movement without inferring fatigue or pain',()=>{const reads={MANUAL:{ok:true,records:[{...manualRecord(1),draft:{bodyObservation:'本人の記述'}}]}};const r=recommendTopics(manualRef(1),reads).map(x=>x.id);assert.deepEqual(r,['distance-time-pace','body-movement']);});
test('fatigue-related shared messages preserve plain copy and translation',()=>{for(const [ja,en] of [['運動前の疲労感','Fatigue Before Activity'],['運動後の疲労感','Fatigue After Activity'],['運動前後の疲労感','Before/After Fatigue'],['手入力の疲労感は結果画面から訂正してください','Correct manually entered fatigue in Results.'],['疲労感は0〜10の整数です','Fatigue must be a whole number from 0 to 10.'],['疲労感は0〜10の整数で入力してください','Enter fatigue as a whole number from 0 to 10.']])assert.equal(translateUiText(ja),en);});

// Preserve the formal pre-redesign boundary: inquiry citations identify sources,
// but navigation to external research sites belongs to the separate learning area.
test('all 27 inquiry articles retain source details without outbound navigation in either language',()=>{
 for(const id of ids)for(const lang of ['ja','en']){
  const h=markup(id,{},lang);
  const sources=h.match(/<details class="xc-sources">[\s\S]*?<\/details>/)?.[0];
  assert.ok(sources,id+' '+lang+' source details');
  assert.equal(count(sources,/<li>/g),CONTENT[id].sources.length+(CONTENT[id].sources.includes('R')?1:0),id+' source entries');
  assert.doesNotMatch(h,/href=["']https?:\/\//i,id+' '+lang+' external navigation');
  assert.doesNotMatch(sources,/<a\b/i,id+' '+lang+' external citation anchor');
  assert.match(h,/data-xc-action="note"/);
  assert.match(h,/data-ex-consultation href="#\/consultation/);
 }
 // Bibliographic identifiers remain readable/copyable without a hyperlink.
 for(const [id,identifier] of [['slope-running','10.1111/sms.14570'],['course-surface','10.1080/14763141.2023.2236058'],['felt-fatigue','10.1186/s40798-026-01108-8'],['felt-fatigue','10.1007/s40279-017-0711-5'],['course-weather','www.wbgt.env.go.jp/wbgt_lp.php']])for(const lang of ['ja','en'])assert.ok(markup(id,{},lang).includes(identifier),id+' '+identifier);
});

test('general learning-origin inquiry does not disclose supplied runs, daily entries or notes until explicitly selected',()=>{
 const record={...manualRecord(1),date:'2026-10-05',distanceKm:99,durationSeconds:9000,draft:{activityGait:'RUNNING',bodyObservation:'PRIVATE-BODY-P11'}};
 const reads={MANUAL:{ok:true,records:[record]},GPS_V2:{ok:true,records:[]}};
 const conditions={canSave:true,entries:[{date:'2026-10-06',sleepMinutes:333,sleepSource:'duration',feeling:'良い',memo:'PRIVATE-LIFE-P11'}]};
 const notes={ok:true,records:[{id:'PRIVATE-NOTE-ID',topicId:'voluntary-reflection',recordId:record.id,text:'PRIVATE-NOTE-P11',createdAt:'2026-10-05T00:00:00Z'}]};
 const before=JSON.stringify({reads,conditions,notes});
 for(const id of ids){
  const route=parseInquiryRoute(inquiryHref(null,id,{entry:'learning'}));
  assert.equal(route.ref,null);assert.equal(route.day,null);assert.equal(route.previousRef,null);
  for(const lang of ['ja','en']){
   const h=markup(id,{...route,reads,conditions,notes},lang);
   assert.match(h,/data-xc-state="none"/);
   assert.doesNotMatch(h,/PRIVATE-(?:BODY|LIFE|NOTE)|2026-10-0[56]|99\.00 km|run-v1-00000000-0000-4000-8000-000000000001/);
  }
 }
 // Positive controls: the supplied fixtures actually are readable when selected.
 assert.match(markup('distance-time-pace',{ref:manualRef(1),reads}),/99\.00 km/);
 assert.match(markup('life-daily',{reads,conditions,day:'2026-10-06',dayKind:'life'}),/PRIVATE-LIFE-P11/);
 assert.match(markup('voluntary-reflection',{ref:manualRef(1),reads,notes,noteId:'PRIVATE-NOTE-ID'}),/PRIVATE-NOTE-P11/);
 assert.equal(JSON.stringify({reads,conditions,notes}),before);
});

test('reflection supports interruption and resumption without requiring a note or a resolved question',()=>{
 const ja=markup('voluntary-reflection',{},'ja'),en=markup('voluntary-reflection',{},'en');
 assert.match(ja,/中断しても.*再開/);assert.match(en,/pause.*resume/i);
 assert.match(ja,/任意/);assert.match(en,/optional/i);
 assert.doesNotMatch(ja,/入力必須|正解です|危険度スコア/);
 assert.match(ja,/継続を義務にしません/);
 assert.equal(count(ja,/data-xc-action="note"/g),1);
});
