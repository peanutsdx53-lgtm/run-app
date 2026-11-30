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

test('general inquiry never invents or automatically chooses saved data or a draft',()=>{for(const language of ['ja','en']){const h=markup('distance-time-pace',{reads:manualReads,draft:{distance:'99',rofBefore:0}},language);assert.match(h,/data-xc-state="none"/);assert.doesNotMatch(h,/99 km|5\.00 km|data-ex-action="sample"|is-related/);assert.equal(recommendTopics(null,manualReads).length,0);}});
test('explicit recommendation is based on recorded fields, distinguishes zero and incomplete slope',()=>{const r={...manualRecord(1),rofBefore:0,rofAfter:null,draft:{gradeMode:'SUMMARY',upPercent:'20',downPercent:'10',bodyObservation:'private'}};const rec=x=>recommendTopics(manualRef(1),{MANUAL:{ok:true,records:[x]}}).map(x=>x.id);assert.deepEqual(rec(r),['distance-time-pace','felt-fatigue','slope-running','body-movement']);assert.deepEqual(rec({...r,rofBefore:null,draft:{gradeMode:'SUMMARY',upPercent:'20',downPercent:''}}),['distance-time-pace']);assert.deepEqual(rec({...r,draft:{gradeMode:'SUMMARY',upPercent:'0',downPercent:'0'}}),['distance-time-pace','felt-fatigue']);});
test('catalog has four named groups, 12 themes and 27 distinct buttons without sample or score controls',()=>{for(const lang of ['ja','en']){const h=markup(null,{},lang);assert.equal(count(h,/class="xc-group"/g),4);assert.equal(count(h,/data-xc-topic=/g),27);assert.equal(count(h,/data-xc-search type=/g),1);assert.equal(count(h,/data-xc-action="memories"/g),1);for(const g of GROUPS)assert.ok(h.includes(g.name[lang==='en'?1:0]));assert.doesNotMatch(h,/data-ex-tab|data-ex-action="sample"|ex-constellation|危険度スコア/);}});
test('unknown search yields no invented topic and mixed-case search is supported',()=>{assert.equal(count(search('no-such-topic-xyz','en'),/data-xc-topic=/g),0);assert.match(search('no-such-topic-xyz','en'),/No matching topics/);assert.match(search('  sLeEp  ','en'),/data-xc-topic="sleep-recovery"/);assert.match(search('睡眠'),/data-xc-topic="sleep-recovery"/);});
test('active app, inquiry modules and view CSS are precached',()=>{const html=read('index.html'),sw=read('sw.js'),assets=JSON.parse(sw.match(/const ASSETS=(\[[^\n]*\]);/)[1]);assert.ok(assets.includes(html.match(/src="(\.\/app\.js\?v=[^"]+)"/)[1]));for(const f of ['explorationContentView.css','explorationContentView.js','inquiryNotes.js','inquiryIntegration.js'])assert.ok(assets.some(x=>x.split('?')[0]==='./ui/'+f),f);});
test('notes are opt-in, persisted only to isolated key, deletion works',()=>{
 const storage=memory(),ui=makeUi(storage);ui.selected='03';
 const saved=saveNote(ui,'次回は上り坂を確認する');assert.equal(saved.ok,true);assert.equal(ui.notes.length,1);
 assert.deepEqual([...storage.map.keys()],[EXPLORATION_NOTE_KEY]);
 const loaded=makeUi(storage);assert.equal(loaded.notes[0].text,'次回は上り坂を確認する');
 assert.equal(deleteNote(loaded,loaded.notes[0].id),true);assert.equal(loaded.notes.length,0);
});
test('last-note deletion permits a new note before and after reload (026)',()=>{
 const storage=memory(),ui=makeUi(storage);
 const first=saveNote(ui,'最初の気づき');assert.equal(first.ok,true,first.reason);
 assert.equal(deleteNote(ui,ui.notes[0].id),true);
 assert.equal(storage.getItem(EXPLORATION_NOTE_KEY),'[]');
 const second=saveNote(ui,'次に確かめたいこと');
 assert.equal(second.ok,true,second.reason);
 assert.equal(ui.notes.length,1);
 const loaded=makeUi(storage);assert.equal(deleteNote(loaded,loaded.notes[0].id),true);
 const reopened=makeUi(storage);assert.equal(reopened.notes.length,0);
 assert.equal(saveNote(reopened,'読み直した後の気づき').ok,true);
 assert.equal(makeUi(storage).notes[0].text,'読み直した後の気づき');
 const legacy=memory();legacy.setItem(EXPLORATION_NOTE_KEY,' [ ] ');
 const legacyUi=makeUi(legacy);assert.equal(legacyUi.canSave,true);
 assert.equal(saveNote(legacyUi,'以前の空配列を保持した端末でも保存').ok,true);
 assert.equal(makeUi(legacy).notes.length,1);
});
test('a stale empty-note view never overwrites another view after deletion (026)',()=>{
 const storage=memory(),stale=makeUi(storage),other=makeUi(storage);
 assert.equal(saveNote(other,'本人の最初の記録').ok,true);
 assert.equal(deleteNote(other,other.notes[0].id),true);
 assert.equal(storage.getItem(EXPLORATION_NOTE_KEY),'[]');
 const rejected=saveNote(stale,'古い画面からの書き込み');
 assert.equal(rejected.ok,false,'a stale missing-key snapshot must not silently accept another view changing the key');
 assert.equal(storage.getItem(EXPLORATION_NOTE_KEY),'[]');
 const reopened=makeUi(storage);storage.map.delete(EXPLORATION_NOTE_KEY);
 assert.equal(saveNote(reopened,'別の画面がキーを消した').ok,false);
 assert.equal(storage.getItem(EXPLORATION_NOTE_KEY),null);
});
test('corrupted notes are not overwritten and concurrency is protected',()=>{
 const storage=memory();storage.setItem(EXPLORATION_NOTE_KEY,'broken');const ui=makeUi(storage);
 assert.equal(ui.canSave,false);assert.equal(saveNote(ui,'text').ok,false);assert.equal(storage.getItem(EXPLORATION_NOTE_KEY),'broken');
 const s=memory(),a=makeUi(s),b=makeUi(s);assert.equal(saveNote(a,'first').ok,true);assert.equal(saveNote(b,'second').ok,false);assert.equal(a.notes.length,1);
 const another=memory(),u=makeUi(another);assert.equal(saveNote(u,'first').ok,true);another.map.delete(EXPLORATION_NOTE_KEY);assert.equal(saveNote(u,'second').ok,false);assert.equal(another.getItem(EXPLORATION_NOTE_KEY),null);
});

test('authored text is escaped in the current note dialog and records are unchanged',()=>{const s=memory(),u=select(makeUi(s),'slope-running');saveNote(u,'<img src=x onerror=alert(1)>');const raw=s.getItem(EXPLORATION_NOTE_KEY);const h=integratedMarkup('slope-running',{raw,memories:true}).dialog;assert.doesNotMatch(h,/<img src=x/);assert.match(h,/&lt;img src=x/);assert.equal(s.getItem(EXPLORATION_NOTE_KEY),raw);});
test('all topics have one optional note, one consultation, one source disclosure and no obsolete navigation',()=>{for(const id of ids){const h=markup(id);for(const re of [/data-xc-action="note"/g,/data-ex-consultation href=/g,/class="xc-sources"/g,/data-xc-action="memories"/g])assert.equal(count(h,re),1,id);assert.match(h,/maxlength="500"/);assert.doesNotMatch(h,/data-ex-tab|data-ex-topic-step|準備中|入力必須/);}});
test('unreadable, missing, duplicate and noneligible saved runs never generate recommendations',()=>{for(const read of [{ok:false,records:manualReads.MANUAL.records},{ok:true,records:[]},{ok:true,records:[manualRecord(1),manualRecord(1)]},{ok:true,records:[{...manualRecord(1),distanceKm:0}]}])assert.deepEqual(recommendTopics(manualRef(1),{MANUAL:read}),[]);});
test('source types are distinguished rather than citing arithmetic for a fatigue scale',()=>{assert.match(markup('distance-time-pace'),/算術上の定義/);assert.match(markup('felt-fatigue'),/Suzuki・Arai/);assert.match(markup('reference-reading'),/採用した4原著/);assert.doesNotMatch(markup('felt-fatigue'),/算術上の定義/);});
test('verified note date is rendered without exposing the internal identifier as text; missing and malformed records do not substitute',()=>{const s=memory(),u=select(makeUi(s),'slope-running');assert.ok(saveNote(u,'本人の文章',{focusRunId:manualId(1),manualRuns:manualReads.MANUAL}).ok);const raw=s.getItem(EXPLORATION_NOTE_KEY);for(const [reads,date] of [[manualReads,true],[{MANUAL:{ok:true,records:[]}},false],[{MANUAL:{ok:true,records:[{...manualRecord(1),date:manualId(1)}]}},false]]){const h=integratedMarkup('slope-running',{raw,reads,memories:true}).dialog;const relation=h.match(/<p data-note-relation>(.*?)<\/p>/)?.[1];assert.ok(relation);assert.equal(relation.includes('2026-11-08'),date);assert.doesNotMatch(relation,/run-v1-|メモID/);}assert.equal(s.getItem(EXPLORATION_NOTE_KEY),raw);});
