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
test('position and gait diagrams remain explanatory and not measured load',()=>{const body=markup('body-movement'),slope=markup('slope-running'),phase=markup('body-posture');assert.match(body,/data-xc-region=/);assert.match(slope,/class="xc-triptych"/);for(const id of ['body-movement','slope-running','body-posture'])assert.match(markup(id,{},'en'),/not|cannot|does not/i);assert.doesNotMatch(phase,/あなたの負荷/);});
test('body observation recommends body movement without inferring fatigue or pain',()=>{const reads={MANUAL:{ok:true,records:[{...manualRecord(1),draft:{bodyObservation:'本人の記述'}}]}};const r=recommendTopics(manualRef(1),reads).map(x=>x.id);assert.deepEqual(r,['distance-time-pace','body-movement']);});
test('fatigue-related shared messages preserve plain copy and translation',()=>{for(const [ja,en] of [['運動前の疲労感','Fatigue Before Activity'],['運動後の疲労感','Fatigue After Activity'],['運動前後の疲労感','Before/After Fatigue'],['手入力の疲労感は結果画面から訂正してください','Correct manually entered fatigue in Results.'],['疲労感は0〜10の整数です','Fatigue must be a whole number from 0 to 10.'],['疲労感は0〜10の整数で入力してください','Enter fatigue as a whole number from 0 to 10.']])assert.equal(translateUiText(ja),en);});
