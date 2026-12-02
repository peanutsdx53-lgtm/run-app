import test from 'node:test';
import assert from 'node:assert/strict';
import {heatGuidanceIndex} from '../ui/learningContentView.js';
import {PRIMARY_INQUIRY,PRIMARY_LESSON,discoveryOrder} from '../ui/explorationCatalog.js';
import {CONTENT} from '../ui/explorationContent.js';
import {LESSON_CONTENT,LESSON_SOURCES} from '../ui/learningContent.js';
import {projectEvidence,explicitRun,selectedPurposeNote} from '../ui/explorationEvidenceView.js';
import {markup as learning} from './learningCurrentContract.mjs';
import {markup as inquiry,manualRef,manualRecord,gpsFixture} from './inquiryCurrentContract.mjs';
test('all original and added entries remain discoverable; primary and supplementary classifications are exhaustive',()=>{
 assert.equal(PRIMARY_INQUIRY.length,12);assert.equal(PRIMARY_LESSON.length,11);
 assert.equal(new Set(PRIMARY_INQUIRY).size,12);assert.equal(new Set(PRIMARY_LESSON).size,11);
 assert.ok(PRIMARY_INQUIRY.every(x=>Object.hasOwn(CONTENT,x)));assert.ok(PRIMARY_LESSON.every(x=>LESSON_CONTENT.some(l=>l.id===x)));
 for(const lang of ['ja','en']){const x=inquiry(null,{},lang),l=learning(null,lang);assert.equal((x.match(/data-xc-topic=/g)||[]).length,28);assert.equal((l.match(/data-lc-open=/g)||[]).length,21);assert.equal((x.match(/class="atlas-reason"/g)||[]).length,16);assert.equal((l.match(/class="atlas-reason"/g)||[]).length,10);}
 assert.deepEqual(discoveryOrder(['a','b','c','d'],['b','d']),['b','d','a','c']);
});
for(const [v,index] of [[0,0],[20.999,0],[21,1],[24.999,1],[25,2],[27.999,2],[28,3],[30.999,3],[31,4],[35,4]])test(`heat guidance boundary ${v}`,()=>assert.equal(heatGuidanceIndex(v),index));
for(const v of [NaN,Infinity,-Infinity,'28',null,undefined,-1])test(`heat guidance rejects ${String(v)}`,()=>assert.equal(heatGuidanceIndex(v),null));
test('public safety information is visible before exercises and has verified source links',()=>{
 for(const lang of ['ja','en']){const a=learning('exercise-safety',lang),b=learning('weather-safety',lang);assert.ok(a.indexOf('119')<a.indexOf('data-lc-chapter="0"'));assert.match(b,/data-lc-range="heatIndex"/);assert.match(b,/data-heat-guidance/);assert.match(b,/japan-sports\.or\.jp/);assert.match(a,/kakarikata\.mhlw\.go\.jp/);assert.match(learning('sleep-rest',lang),/data-lc-set="restfulness"/);}
});
const r1={...manualRecord(1),date:'2026-11-10',rofBefore:0,rofAfter:5},r2={...manualRecord(2),date:'2026-11-08'};const reads={MANUAL:{ok:true,records:[r1,r2]}},current=explicitRun(manualRef(1),reads),note={id:'purpose-2',topicId:'goal-meaning',category:'07',createdAt:'2026-11-09T10:00:00Z',recordId:r2.id,text:'<saved-purpose>'},snapshot={canSave:true,notes:[note]};
test('purpose note is independently selected, validated, escaped and never used to change the current record',()=>{
 const ctx={ref:manualRef(1),reads,goalNoteId:note.id,goalNotes:snapshot};const before=JSON.stringify(ctx);const model=projectEvidence('goal-meaning',ctx);assert.equal(model.recordRef.recordId,r1.id);assert.equal(model.rows.find(x=>x.label[0]==='メモに関連する走行').value,r2.date);assert.equal(model.rows.find(x=>x.userAuthored).value,note.text);assert.match(inquiry('goal-meaning',ctx),/&lt;saved-purpose&gt;/);assert.doesNotMatch(inquiry('goal-meaning',ctx),/<saved-purpose>/);assert.equal(JSON.stringify(ctx),before);assert.doesNotMatch(inquiry('goal-meaning',{...ctx,goalNoteId:null}),/saved-purpose/);assert.doesNotMatch(inquiry('course-weather',ctx),/saved-purpose/);
});
test('purpose notes fail closed for invalid origin, duplicate or missing note, unknown date, invalid topic, GPS and unreadable source',()=>{
 for(const [s,c,r] of [[{canSave:false,notes:[note]},current,reads],[{canSave:true,notes:[]},current,reads],[{canSave:true,notes:[note,note]},current,reads],[{canSave:true,notes:[{...note,createdAt:'invalid'}]},current,reads],[{canSave:true,notes:[{...note,topicId:'course-weather'}]},current,reads],[snapshot,current,{MANUAL:{ok:true,records:[r1]}}],[snapshot,current,{MANUAL:{ok:false,records:[r1,r2]}}],[snapshot,{state:'ready',source:'GPS_V2'},reads],[snapshot,{state:'missing'},reads]])assert.equal(selectedPurposeNote(note.id,s,c,r),null);
 const gps=gpsFixture();assert.doesNotMatch(inquiry('goal-meaning',{...gps,goalNoteId:note.id,goalNotes:snapshot}),/saved-purpose/);
});
test('sleep reflection respects selected day type and retains zero fatigue; food reflection uses only chosen record temperature',()=>{
 const conditions={canSave:true,entries:[{date:'2026-11-10',sleepSource:'duration',sleepMinutes:420,feeling:'良い',memo:'CHOSEN-DAY'}]};
 const ctx={ref:manualRef(1),reads,conditions,day:'2026-11-10',dayKind:'life'};const m=projectEvidence('sleep-recovery',ctx);assert.equal(m.rows.find(x=>x.label[0]==='運動前の回答').value,'0');assert.ok(m.rows.some(x=>x.userAuthored&&x.value==='CHOSEN-DAY'));assert.doesNotMatch(inquiry('sleep-recovery',{...ctx,dayKind:'rest'}),/CHOSEN-DAY/);
 const food={...r1,draft:{...r1.draft,temperatureC:25}};const y=projectEvidence('life-food',{ref:manualRef(1),reads:{MANUAL:{ok:true,records:[food,r2]}}});assert.equal(y.rows.find(x=>x.label[0]==='本人が入力した気温').value,'25 °C');assert.equal(projectEvidence('life-food',{ref:manualRef(2),reads:{MANUAL:{ok:true,records:[food,r2]}}}).rows.some(x=>x.label[0]==='本人が入力した気温'),false);
});
