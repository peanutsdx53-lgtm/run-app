// Isolated contract checks against the product modules. Map adapters are fault
// injection surfaces. Browser integration and real IndexedDB are checked separately.
import assert from 'node:assert/strict';
import {saveManualRun,readManualRuns} from '../ui/manualRunStore.js';
import {withManualRunWriteLock} from '../ui/manualRunLock.js';
import {compareSavedRuns} from '../ui/runReflection.js';
import {calculateActivityReference} from '../core/activity/activityReference.js';
import {compareBodyReferenceRows} from '../ui/regionReferenceComparison.js';
import {EXPLORATION_NOTE_KEY as key,makeUi,saveNote} from '../ui/inquiryNotes.js';
import {candidateQuestions,saveRunQuestionContinuation as continueNote} from '../ui/runQuestionContinuation.js';
import {exportPortableBackup,restorePortableBackup,planPortableRestore} from '../ui/dataManagement.js';
function storage(){
 const data=new Map();
 return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
}
const db=storage();
const draft={date:'2026-12-07',distance:'6',minutes:'33',seconds:'0',activityGait:'RUNNING',rofBefore:'0',rofAfter:''};
const a=saveManualRun(db,draft);
const b=saveManualRun(db,{...draft,date:'2026-12-08',minutes:'34'});
assert(a.ok&&b.ok,JSON.stringify([a.reason,b.reason]));
const runs=readManualRuns(db),from=a.record,to=b.record;
assert.equal(runs.records.length,2);
assert.equal(from.rofBefore,0);
assert.equal(from.rofAfter,null);
assert.equal(compareSavedRuns(to,from).status,'ready');
assert.equal(compareSavedRuns(from,from).status,'same-record');
assert.equal(compareSavedRuns(to,{...from,source:'gps'}).status,'unavailable');
assert.equal(compareSavedRuns(to,{...from,draft:{...from.draft,activityGait:'WALK'}}).status,'incompatible');
const now=calculateActivityReference(to),then=calculateActivityReference(from);
const first=now.rows.find(x=>x.calculationState==='CALCULATED'&&then.rows.some(y=>y.regionId===x.regionId&&y.calculationState==='CALCULATED'));
assert(first);
const cmp=other=>compareBodyReferenceRows(to,from,now,other,first.regionId);
assert.equal(cmp(then).status,'ready');
for(const field of ['metricId','seriesId','referenceSignature','sourceSha256','unit']){
 const changed=structuredClone(then);
 changed.rows.find(r=>r.regionId===first.regionId).evidence[field]+='-other';
 assert.equal(cmp(changed).status,'different-method',field);
}
assert.equal(cmp({...then,source:'different'}).status,'different-method');
assert.equal(cmp({...then,modelVersion:'different'}).status,'unverified');
assert.equal(cmp({...then,rows:then.rows.filter(x=>x.regionId!==first.regionId)}).status,'not-calculable');
console.log('PASS two manual runs, zero and missing, descriptive and scientific comparison with eight incompatible snapshots');
const choice={focusRunId:from.id,manualRuns:runs,topicId:'running-effort'};
const ui=makeUi(db);
assert(!saveNote(ui,' ',choice).ok);
assert(!saveNote(ui,'example',{...choice,focusRunId:'gps-v2-norecord'}).ok);
assert(!saveNote(ui,'example',{...choice,topicId:'not-a-topic'}).ok);
assert.equal(db.getItem(key),null);
const source=saveNote(ui,'What changed?',choice);
assert(source.ok);
const normal={fromRunId:from.id,toRunId:to.id,sourceNoteId:source.note.id,text:'A new observation'};
const raw=db.getItem(key);
assert.equal(candidateQuestions(makeUi(db).notes,runs,from.id,to.id).length,1);
for(const patch of [{fromRunId:to.id},{fromRunId:to.id,toRunId:from.id},{sourceNoteId:'missing'},{text:''},{text:'a'.repeat(501)},{toRunId:'gps-v2-no-parent'}]){
 assert(!continueNote(db,runs,{...normal,...patch}).ok);
 assert.equal(db.getItem(key),raw);
}
assert(continueNote(db,runs,normal).ok);
const once=db.getItem(key);
assert(!continueNote(db,runs,normal).ok);
assert.equal(db.getItem(key),once);
const notes=makeUi(db).notes;
assert.equal(notes.length,2);
assert.deepEqual(notes[1],source.note);
assert.equal(notes[0].recordId,to.id);
assert.equal(notes[0].continuedFromNoteId,source.note.id);
assert.equal(notes[0].text,normal.text);
console.log('PASS explicit note identity, refusal of missing, reversed, empty and duplicate continuations, preserved source');
let writes=0;
for(const locks of [null,{request:async(k,opts,fn)=>fn(null)},{request:async()=>{throw Error('unavailable')}}]){
 assert(!(await withManualRunWriteLock(()=>{writes++;return {ok:true}},{locks})).ok);
}
assert.equal(writes,0);
const backup=await exportPortableBackup(db);
assert(backup.ok,backup.reason);
const clean=storage();
assert(Object.keys(planPortableRestore(clean,backup.text).writes).length>=2);
assert((await restorePortableBackup(clean,backup.text)).ok);
assert.deepEqual(readManualRuns(clean).records,runs.records);
assert.deepEqual(makeUi(clean).notes,notes);
assert.equal((await restorePortableBackup(clean,backup.text)).localAdded,0);
for(const conflict of [false,true]){
 const target=storage();
 let count=0,hit;
 target.setItem=(k,v)=>{
  target.data.set(k,v);
  if(++count===2){
   hit=k;
   if(conflict)target.data.set(k,'concurrent-writer');
   throw Error('fault after write');
  }
 };
 const result=await restorePortableBackup(target,backup.text);
 assert.equal(result.ok,false);
 assert.equal(result.partial,conflict);
 assert.equal(target.data.size,conflict?1:0);
 if(conflict)assert.equal(target.getItem(hit),'concurrent-writer');
}
console.log('PASS lock refusal, backup, restore, idempotence, rollback after write and concurrent value protection');
