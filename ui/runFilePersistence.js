// New article IDs only. Existing data stores remain authoritative; no migration or implicit relinking.
import {normalizeRecordRef} from './recordRef.js';
import {articleByTopic} from './explorationV2Model.js';
import {makeUi,saveNote} from './inquiryNotes.js';
import {withManualRunWriteLock} from './manualRunLock.js';
const reject=code=>({ok:false,noWrite:true,code});
const unknown=()=>({ok:false,code:'WRITE_UNKNOWN'});
const sameRef=(a,b)=>a?.sourceType===b?.sourceType&&a?.recordId===b?.recordId;
// Host passes readCanonical, changeGpsInquiryNote, readPrivateGpsRunNotes, existing storage wrapper.
export function createRunFilePersistence({storage,readCanonical,gpsChange,gpsRead,lock=withManualRunWriteLock}={}){
 return async function commit(input){
  const n=normalizeRecordRef(input?.ref),a=articleByTopic(input?.topicId),raw=input?.text;
  if(!n.ok||!a)return reject('INVALID_TARGET');
  if(typeof raw!=='string'||!raw.trim()||raw.length>500)return reject('BAD_TEXT');
  const ref=n.value,topicId=a.topicId,text=raw.trim();
  if(ref.sourceType==='MANUAL'){
   if(!storage||typeof readCanonical!=='function'||typeof lock!=='function')return reject('STORE_UNAVAILABLE');
   let entered=false;
   try{
    const result=await lock(async()=>{
     entered=true;let parent;try{parent=await readCanonical();}catch{return reject('READ_FAILED');}
     if(parent?.ok!==true||parent.read?.ok!==true)return reject('READ_FAILED');
     const state=makeUi(storage);
     return saveNote(state,text,{focusRunId:ref.recordId,manualRuns:parent.read,topicId});
    });
    if(result?.ok===true)return result;
    return entered?(result?.noWrite===true?result:unknown()):reject('LOCK_UNAVAILABLE');
   }catch{return entered?unknown():reject('LOCK_UNAVAILABLE');}
  }
  if(typeof gpsChange!=='function'||typeof gpsRead!=='function')return reject('STORE_UNAVAILABLE');
  try{
   const wrote=await gpsChange({ref,topicId,text,action:'CREATE'});
   // Conservative: after calling the transaction, an unverified failure blocks retry.
   if(wrote?.ok!==true||!sameRef(wrote.recordRef,ref)||typeof wrote.noteId!=='string'||wrote.revision!==1||typeof wrote.latestEventId!=='string')return unknown();
   const read=await gpsRead(ref.recordId);
   const matches=read?.ok===true&&Array.isArray(read.notes)?read.notes.filter(x=>x.noteId===wrote.noteId):[];
   if(matches.length!==1)return unknown();
   const note=matches[0];
   if(!sameRef(note.recordRef,ref)||note.topicId!==topicId||note.text!==text||note.revision!==1||note.lastEventId!==wrote.latestEventId)return unknown();
   return {ok:true,note};
  }catch{return unknown();}
 };
}
