/* Current GPS storage: one transaction contains the summary and optional route, speed and flags. */
import {prepareGpsMeasurement,GPS_RECORD_LIMIT,validGpsCalendarDate,validGpsCreatedAt} from './gpsMeasurementValidation.js';
import {estimateGpsEnergy} from './gpsEnergyDisplay.js';
import {checkReplayPoints,evaluateGpsReplayReference} from './gpsReplayReference.js';
import {surfaceKeys} from './recordDraftReview.js';
import {normalizeRecordRef} from './recordRef.js';
import {inspectGpsReflectionContent,inspectGpsReflectionThread,inspectGpsReflectionChange,
 validateGpsReflectionEvent,GPS_REFLECTION_EVENT_SCHEMA} from './gpsReflectionEventContract.js';
export const GPS_V2_DB='running-app-v2-gps-dynamic-v2';
export const GPS_V2_SUMMARIES='summaries',GPS_V2_DETAILS='details';
// Same-origin dependent stores in the same database.
// Version 2 upgrades existing V1 rows in place; never clear or rewrite originals.
export const GPS_V2_DB_VERSION=2;
export const GPS_V2_REFLECTION_CONTENT='reflectionContent';
export const GPS_V2_REFLECTION_EVENTS='reflectionEvents';
export const GPS_V2_BACKUP_FORMAT='gps-records-backup-v2';
// Only the current neutral portable format is accepted.
const good=n=>typeof n==='number'&&Number.isFinite(n);
const finite=(x,lo,hi)=>good(x)&&x>=lo&&x<=hi;
const FAIL='GPSの保存領域を安全に処理できません。既存の記録は変更していません';
const RESULT_LIMIT=2000;
let opening=null;
const completion=tx=>new Promise((resolve,reject)=>{
 tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||Error('ABORT'));tx.onerror=()=>reject(tx.error||Error('TRANSACTION'));
});
const result=req=>new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||Error('REQUEST'));});
function database(){
 if(typeof globalThis.indexedDB?.open!=='function')return Promise.reject(Error('INDEXED_DB_UNAVAILABLE'));
 if(opening)return opening;
 const pending=new Promise((resolve,reject)=>{
  let request,settled=false;
  const timer=setTimeout(()=>fail(Error('GPS_DB_TIMEOUT')),7000);
  function fail(error){if(settled)return;settled=true;clearTimeout(timer);reject(error);}
  try{request=globalThis.indexedDB.open(GPS_V2_DB,GPS_V2_DB_VERSION);}catch(e){fail(e);return;}
  request.onupgradeneeded=()=>{
   try{const db=request.result;
    if(!db.objectStoreNames.contains(GPS_V2_SUMMARIES))db.createObjectStore(GPS_V2_SUMMARIES,{keyPath:'id'});
    if(!db.objectStoreNames.contains(GPS_V2_DETAILS))db.createObjectStore(GPS_V2_DETAILS,{keyPath:'id'});
     if(!db.objectStoreNames.contains(GPS_V2_REFLECTION_CONTENT)){
      const notes=db.createObjectStore(GPS_V2_REFLECTION_CONTENT,{keyPath:'noteId'});
      notes.createIndex('byRecordId','recordRef.recordId',{unique:false});
     }
     if(!db.objectStoreNames.contains(GPS_V2_REFLECTION_EVENTS)){
      const events=db.createObjectStore(GPS_V2_REFLECTION_EVENTS,{keyPath:'eventId'});
      events.createIndex('byRecordId','recordRef.recordId',{unique:false});
      events.createIndex('byNoteRevision',['noteId','revision'],{unique:true});
      events.createIndex('byRequestId','requestId',{unique:true});
     }
   }catch(e){fail(e);}
  };
  request.onerror=()=>fail(request.error||Error('OPEN'));
  request.onblocked=()=>fail(Error('BLOCKED'));
  request.onsuccess=()=>{
   const db=request.result;
   if(settled){db.close();return;}
   settled=true;clearTimeout(timer);
   db.onversionchange=()=>{db.close();opening=null;};
   // A browser may close IndexedDB unexpectedly (for example under storage
   // pressure). Do not reuse the resolved promise of a closed connection.
   db.onclose=()=>{opening=null;};
   resolve(db);
  };
 });
 const guarded=pending.catch(err=>{if(opening===guarded)opening=null;throw err;});
 opening=guarded;return guarded;
}
// Historical V2 records and portable backups may have MIXED. This is a
// READ compatibility rule only: GPS_ACTIVITY/prepareGpsMeasurement prohibit
// new MIXED sessions, but do not erase, relabel, or re-evaluate old evidence.
const allowedActivity=a=>['RUNNING','JOGGING','WALK','MIXED'].includes(a);
/** Optional self-report saved with GPS identity; not GPS-measured evidence.
 * Older v2 summaries without this field remain valid and unchanged. */
const validGpsRof=x=>x===null||(Number.isInteger(x)&&x>=0&&x<=10);
const validCaptured=x=>x===null||(typeof x==='string'&&x.length<=40&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x);
// Optional newer self-report field. Older saved summaries and exported V2 backups
// have the original key set; never synthesize a surface for those records.
export const validGpsReportedSurface=x=>x==='UNKNOWN'||surfaceKeys.includes(x);
const legacyExperienceKeys='afterCapturedAt,beforeCapturedAt,memo,rofAfter,rofBefore,source';
export function validGpsExperience(e){
 return !!e&&e.source==='USER_REPORTED'&&validGpsRof(e.rofBefore)&&validGpsRof(e.rofAfter)&&
 validCaptured(e.beforeCapturedAt)&&validCaptured(e.afterCapturedAt)&&
 (e.rofBefore!==null||e.beforeCapturedAt===null)&&
 (e.rofAfter!==null||e.afterCapturedAt===null)&&
 typeof e.memo==='string'&&e.memo.length<=500&&
 (Object.keys(e).sort().join(',')===legacyExperienceKeys||
  (Object.keys(e).sort().join(',')===legacyExperienceKeys+',surface'&&validGpsReportedSurface(e.surface)));
}
export function prepareGpsExperience(x){
 if(x===undefined||x===null)return {ok:true,experience:null};
 const e={source:'USER_REPORTED',rofBefore:x.rofBefore??null,rofAfter:x.rofAfter??null,
  beforeCapturedAt:x.beforeCapturedAt??null,afterCapturedAt:x.afterCapturedAt??null,
  memo:x.memo??'',...(Object.hasOwn(x,'surface')?{surface:x.surface}:{})};
 return validGpsExperience(e)?{ok:true,experience:e}:{ok:false,reason:'GPSの疲労感・本人メモの内容を確認してください'};
}
const validSummaryRegions=regions=>Array.isArray(regions)&&regions.length===12&&
 new Set(regions.map(r=>r?.regionId)).size===12&&regions.every(r=>
  r&&/^R(0[1-9]|1[0-2])$/.test(r.regionId)&&
  (r.calculationState==='CALCULATED'?good(r.value):r.calculationState==='NOT_CALCULABLE'&&r.value===null));
// A displayed estimate must always be a finite number or be explicitly unavailable.
const validEnergy=energy=>energy==null||
 (energy&&energy.ok===true&&finite(energy.estimatedKcal,0,1e9));
function validSupplementalReference(s){
 const f=s.finalReference;if(!['WALK','JOGGING'].includes(s.activity))return true;
 const isV2=f?.semanticVersion==='mobile-walk-jog-reference-v2'||f?.source==='activity-reference/mobileWalkJogSpeedModel/v2'||f?.modelVersion==='2026-12-05.wj2-candidate'||f?.regions?.some(r=>Object.hasOwn(r,'sourceSha256')||Object.hasOwn(r,'evidence'));
 if(!isV2)return true; // Legacy snapshots retain their original values; no new provenance is fabricated.
 const expected=evaluateGpsReplayReference({activity:s.activity,speedMps:s.distanceKm*1000/s.activeSeconds});
 if(f.modelVersion!==expected.modelVersion||f.semanticVersion!==expected.semanticVersion||f.source!==expected.source||f.speedMps!==expected.speedMps||f.state!==expected.state||!expected.rows.length)return false;
 return expected.rows.every(r=>{const v=f.regions.find(x=>x.regionId===r.regionId);return v?.value===r.value&&v.calculationState===r.calculationState&&v.reasonCode===r.reasonCode&&v.sourceSha256===r.sourceSha256&&v.evidence?.methodSignature===r.evidence?.methodSignature&&v.evidence?.index===r.value&&v.evidence?.inputSpeedMps===r.evidence?.inputSpeedMps&&v.evidence?.gaitId===r.evidence?.gaitId&&v.evidence?.regionId===r.evidence?.regionId&&v.evidence?.reason===r.evidence?.reason&&v.evidence?.sourceSha256===r.evidence?.sourceSha256;});
}
export function validGpsV2Summary(s){
 return !!s&&s.schema===2&&/^gps-v2-[0-9a-z-]{8,64}$/.test(s.id)
  &&validGpsCalendarDate(s.date)&&allowedActivity(s.activity)
  &&finite(s.distanceKm,.01,1000)&&finite(s.activeSeconds,1,1e6)
  &&finite(s.accepted,2,1e7)&&finite(s.rejected,0,1e7)
  &&validGpsCreatedAt(s.createdAt)&&typeof s.detailSaved==='boolean'&&validEnergy(s.energyEstimate)
  &&(s.experience===undefined||validGpsExperience(s.experience))
  &&s.finalReference&&typeof s.finalReference==='object'
  &&validSummaryRegions(s.finalReference.regions)&&validSupplementalReference(s);
}
const validRoutePoint=p=>p&&finite(p.lat,-90,90)&&finite(p.lon,-180,180)
 &&finite(p.km,0,1000)&&Number.isSafeInteger(p.t)&&p.t>0
 &&typeof p.breakBefore==='boolean';
const validFlag=f=>f&&/^flag-[0-9a-z-]{5,64}$/.test(f.id)
 &&Number.isSafeInteger(f.t)&&f.t>0&&finite(f.km,0,1000)
 &&finite(f.lat,-90,90)&&finite(f.lon,-180,180)
 &&(f.activeMs===undefined||(Number.isSafeInteger(f.activeMs)&&f.activeMs>=0))
 &&typeof f.note==='string'&&f.note.length<=240;
export function validGpsV2Detail(d){
 return !!d&&/^gps-v2-[0-9a-z-]{8,64}$/.test(d.id)&&d.schema===2
 &&Array.isArray(d.route)&&d.route.length>=2&&d.route.length<=2000
 &&d.route.every(validRoutePoint)
 &&d.route.every((p,i)=>i===0||(p.t>d.route[i-1].t&&p.km>=d.route[i-1].km))
 &&Array.isArray(d.speedPoints)&&checkReplayPoints(d.speedPoints).ok
 &&Math.abs(d.speedPoints.at(-1).km-d.route.at(-1).km)<=0.00011
 &&Array.isArray(d.flags)&&d.flags.length<=500&&d.flags.every(validFlag)
 &&typeof d.trackSimplified==='boolean';
}
// Verify that an optional saved route belongs to the same summary and ends
// at the same recorded distance. Never replace missing/malformed data with estimates.
export const validGpsV2Pair=(summary,detail)=>validGpsV2Summary(summary)&&
 summary.detailSaved&&validGpsV2Detail(detail)&&summary.id===detail.id&&
 Math.abs(detail.route.at(-1).km-summary.distanceKm)<=0.00011&&
 Math.abs(detail.speedPoints.at(-1).km-summary.distanceKm)<=0.00011;
const shortRows=rows=>rows.map(r=>({
 regionId:r.regionId,value:r.calculationState==='CALCULATED'&&good(r.value)?r.value:null,
 calculationState:r.calculationState,reasonCode:r.reasonCode||null,
 ...(['WALK','JOGGING'].includes(r.evidence?.gaitId)&&r.evidence?.methodSignature?{sourceSha256:r.sourceSha256,evidence:Object.fromEntries(["gaitId","regionId","inputSpeedMps","index","reason","methodSignature","sourceSha256"].map(k=>[k,r.evidence[k]]))}: {})
}));
// A retry supplies the same operation ID. An ID is bound to exactly one
// evidence payload and route-consent choice; it must never become another run.
export const validNewGpsRequestId=id=>typeof id==='string'&&
 /^gps-v2-[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
export function prepareGpsV2Run(session,{saveDetails=false,date=new Date().toISOString().slice(0,10),experience=null,requestId=null}={}){
 const subjective=prepareGpsExperience(experience);
 if(!subjective.ok)return subjective;
 const checked=prepareGpsMeasurement(session,{saveRoute:saveDetails,date});
 if(!checked.ok)return checked;
 const data=checked.measurement;
 if(requestId!==null&&!validNewGpsRequestId(requestId))
  return {ok:false,code:'BAD_REQUEST_ID',reason:'GPS記録の保存操作を確認できません'};
 const id=requestId||('gps-v2-'+(globalThis.crypto?.randomUUID?.()||''));
 if(!validNewGpsRequestId(id))return {ok:false,code:'ID_UNAVAILABLE',reason:'GPS記録の保存を安全に準備できません'};
 const avg=data.distanceKm*1000/data.activeSeconds;
 const ref=evaluateGpsReplayReference({activity:data.activity,speedMps:avg});
 const energy=estimateGpsEnergy(session);
 const summary={schema:2,id,activity:data.activity,date:data.date,createdAt:data.createdAt,
  ...(subjective.experience?{experience:subjective.experience}:{}),
  distanceKm:data.distanceKm,activeSeconds:data.activeSeconds,accepted:data.accepted,
  rejected:data.rejected,detailSaved:saveDetails,
  energyEstimate:energy.ok?energy:null,
  finalReference:{state:ref.state,speedMps:avg,modelVersion:ref.modelVersion||null,
   semanticVersion:ref.semanticVersion||null,source:ref.source||null,
   regions:ref.rows.length?shortRows(ref.rows):Array.from({length:12},(_,i)=>({
    regionId:'R'+String(i+1).padStart(2,'0'),value:null,
    calculationState:'NOT_CALCULABLE',reasonCode:ref.state
   }))}
 };
 if(!validGpsV2Summary(summary))return {ok:false,reason:'保存する概要情報が不正です'};
 if(!saveDetails)return {ok:true,summary,detail:null};
 if(session.replayTrackAvailable!==true||!Array.isArray(session.replayTrack))
  return {ok:false,reason:'速度時系列を完全に記録できなかったため詳細保存できません'};
 if(!checkReplayPoints(session.replayTrack).ok
    ||Math.abs(session.replayTrack.at(-1).km-data.distanceKm)>.00011)
  return {ok:false,reason:'速度時系列が不完全です。詳細保存を中止しました'};
 const flags=Array.isArray(session.flags)?session.flags:[];
 const detail={schema:2,id,route:data.track.map(p=>({
  lat:p.lat,lon:p.lon,km:p.km,t:p.t,breakBefore:p.breakBefore,
  ele:p.ele,altitudeAccuracy:p.altitudeAccuracy,altitudeQuality:p.altitudeQuality,activity:p.activity
 })),speedPoints:session.replayTrack.map(p=>({t:p.t,km:p.km,breakBefore:p.breakBefore,...(p.activeMs===undefined?{}:{activeMs:p.activeMs})})),
  flags:flags.map(f=>({id:f.id,t:f.t,km:f.km,lat:f.lat,lon:f.lon,note:f.note||'',...(f.activeMs===undefined?{}:{activeMs:f.activeMs})})),
  trackSimplified:data.trackSimplified
 };
 if(!validGpsV2Pair(summary,detail))return {ok:false,reason:'詳細データが不正です'};
 return {ok:true,summary,detail};
}
export async function readGpsV2Summaries(){
 try{
  const db=await database(),tx=db.transaction(GPS_V2_SUMMARIES,'readonly'),done=completion(tx);
  const records=await result(tx.objectStore(GPS_V2_SUMMARIES).getAll());await done;
  if(!Array.isArray(records)||records.length>RESULT_LIMIT||!records.every(validGpsV2Summary))
   return {ok:false,reason:FAIL,records:[]};
  return {ok:true,records:records.sort((a,b)=>a.createdAt.localeCompare(b.createdAt)||a.id.localeCompare(b.id))};
 }catch{return {ok:false,reason:FAIL,records:[]};}
}
export async function readGpsV2Detail(id){
 if(typeof id!=='string'||!/^gps-v2-/.test(id))return {ok:false,reason:'INVALID_ID'};
 try{
  const db=await database(),tx=db.transaction([GPS_V2_SUMMARIES,GPS_V2_DETAILS],'readonly'),done=completion(tx);
  const summary=await result(tx.objectStore(GPS_V2_SUMMARIES).get(id));
  const detail=await result(tx.objectStore(GPS_V2_DETAILS).get(id));
  await done;
  if(!validGpsV2Pair(summary,detail))
   return {ok:false,reason:'動的結果の保存データを確認できません'};
  return {ok:true,summary,detail};
 }catch{return {ok:false,reason:FAIL};}
}
// createdAt is assigned when the save is prepared, not when GPS was measured.
// Exclude only that transient timestamp when comparing an exact replay.
export function sameGpsSaveCandidate(candidate,storedSummary,storedDetail=null){
 if(!candidate?.ok||!validGpsV2Summary(storedSummary))return false;
 if(candidate.summary.detailSaved
   ?!validGpsV2Pair(storedSummary,storedDetail)
   :storedDetail!==null&&storedDetail!==undefined)return false;
 const withoutWriteTime=summary=>{const {createdAt,...stable}=summary;return stable;};
 return JSON.stringify(withoutWriteTime(candidate.summary))===JSON.stringify(withoutWriteTime(storedSummary))&&
  JSON.stringify(candidate.detail)===JSON.stringify(storedDetail??null);
}
export async function readGpsV2RunById(id){
 if(!validNewGpsRequestId(id))return {ok:false,code:'BAD_REQUEST_ID',reason:'GPS記録の保存操作が正しくありません'};
 try{
  const db=await database(),tx=db.transaction([GPS_V2_SUMMARIES,GPS_V2_DETAILS],'readonly'),done=completion(tx);
  const summary=await result(tx.objectStore(GPS_V2_SUMMARIES).get(id));
  const detail=await result(tx.objectStore(GPS_V2_DETAILS).get(id));
  await done;
  if(summary===undefined&&detail===undefined)return {ok:true,found:false};
  if(!validGpsV2Summary(summary)||
     (summary.detailSaved?!validGpsV2Pair(summary,detail):detail!==undefined))
   return {ok:false,code:'INVALID_RECORD',reason:FAIL};
  return {ok:true,found:true,summary,detail:detail??null};
 }catch{return {ok:false,code:'READ_FAILED',reason:FAIL};}
}
export async function verifyGpsV2Commit(session,options){
 const candidate=prepareGpsV2Run(session,options);
 if(!candidate.ok)return candidate;
 const read=await readGpsV2RunById(candidate.summary.id);
 if(!read.ok)return read;
 if(!read.found)return {ok:false,code:'NOT_FOUND',reason:'前回の保存操作の記録が見つかりません'};
 return sameGpsSaveCandidate(candidate,read.summary,read.detail)
  ?{ok:true,summary:read.summary,duplicate:true}
  :{ok:false,code:'REQUEST_CONFLICT',reason:'前回の保存操作に異なる記録があります。履歴を確認してください'};
}
export async function saveGpsV2Run(session,options={}){
 const candidate=prepareGpsV2Run(session,options);
 if(!candidate.ok)return candidate;
 try{
  const db=await database(),tx=db.transaction([GPS_V2_SUMMARIES,GPS_V2_DETAILS],'readwrite'),done=completion(tx);
  const store=tx.objectStore(GPS_V2_SUMMARIES),details=tx.objectStore(GPS_V2_DETAILS);
  const prior=await result(store.get(candidate.summary.id));
  if(prior!==undefined){
   const oldDetails=await result(details.get(candidate.summary.id));await done;
   return sameGpsSaveCandidate(candidate,prior,oldDetails)
    ?{ok:true,summary:prior,duplicate:true}
    :{ok:false,code:'REQUEST_CONFLICT',reason:'前回の保存内容またはコース詳細の保存選択が一致しません。履歴を確認してください'};
  }
  const count=await result(store.count());
  if(count>=GPS_RECORD_LIMIT){tx.abort();await done.catch(()=>{});return {ok:false,code:'LIMIT',reason:'GPS記録の上限（2000件）に達しました'};}
  store.add(candidate.summary);
  if(candidate.detail)details.add(candidate.detail);
  await done;
  return {ok:true,summary:candidate.summary,duplicate:false};
 }catch{return {ok:false,code:'WRITE_UNKNOWN',reason:FAIL};}
}
// Hard-erasure of dependent GPS reflection text and event metadata in the SAME
// transaction as the parent deletion. Reject absent indexes/blocked writes.
// Dependent rows must be erased with their parent.
async function purgeGpsReflectionsInTransaction(tx,recordId){
 const notes=tx.objectStore(GPS_V2_REFLECTION_CONTENT);
 const events=tx.objectStore(GPS_V2_REFLECTION_EVENTS);
 const [noteKeys,eventKeys]=await Promise.all([
  result(notes.index('byRecordId').getAllKeys(recordId)),
  result(events.index('byRecordId').getAllKeys(recordId))
 ]);
 if(!Array.isArray(noteKeys)||!Array.isArray(eventKeys))throw Error('REFLECTION_INDEX_UNREADABLE');
 for(const key of noteKeys)notes.delete(key);
 for(const key of eventKeys)events.delete(key);
}
export async function deleteGpsV2Run(id){
 try{
  const db=await database(),tx=db.transaction([
   GPS_V2_SUMMARIES,GPS_V2_DETAILS,GPS_V2_REFLECTION_CONTENT,GPS_V2_REFLECTION_EVENTS
  ],'readwrite'),done=completion(tx);
  const found=await result(tx.objectStore(GPS_V2_SUMMARIES).get(id));
  if(!validGpsV2Summary(found)){tx.abort();await done.catch(()=>{});return {ok:false,reason:'記録がありません'};}
  await purgeGpsReflectionsInTransaction(tx,id);
  tx.objectStore(GPS_V2_SUMMARIES).delete(id);
  tx.objectStore(GPS_V2_DETAILS).delete(id);
  await done;return {ok:true};
 }catch{return {ok:false,reason:FAIL};}
}
export async function exportGpsV2Backup(){
 const listing=await readGpsV2Summaries();if(!listing.ok)return listing;
 try{
  const db=await database(),tx=db.transaction([GPS_V2_SUMMARIES,GPS_V2_DETAILS],'readonly'),done=completion(tx);
  const summaries=await result(tx.objectStore(GPS_V2_SUMMARIES).getAll());
  const details=await result(tx.objectStore(GPS_V2_DETAILS).getAll());await done;
  if(!summaries.every(validGpsV2Summary)||!details.every(validGpsV2Detail)||
   !summaries.every(s=>s.detailSaved===details.some(d=>d.id===s.id))||
   !summaries.filter(s=>s.detailSaved).every(s=>validGpsV2Pair(s,details.find(d=>d.id===s.id))))
   return {ok:false,reason:FAIL};
  const text=JSON.stringify({format:GPS_V2_BACKUP_FORMAT,version:2,summaries,details});
  if(text.length>50_000_000)return {ok:false,reason:'バックアップが50MBを超えています。分割保存が必要です'};
  return {ok:true,text,count:summaries.length,detailCount:details.length};
 }catch{return {ok:false,reason:FAIL};}
}
export function inspectGpsV2Backup(text){
 if(typeof text!=='string'||text.length>50_000_000)return {ok:false,reason:'50MB以内のJSONを選んでください'};
 let data;try{data=JSON.parse(text);}catch{return {ok:false,reason:'バックアップを読み取れません'};}
 if(data?.format!==GPS_V2_BACKUP_FORMAT||data.version!==2||!Array.isArray(data.summaries)||
    !Array.isArray(data.details)||data.summaries.length>GPS_RECORD_LIMIT||
    !data.summaries.every(validGpsV2Summary)||!data.details.every(validGpsV2Detail))
  return {ok:false,reason:'バックアップ形式が不正です'};
 const keys=new Set(data.summaries.map(x=>x.id));
 const dkeys=new Set(data.details.map(x=>x.id));
 if(keys.size!==data.summaries.length||dkeys.size!==data.details.length||
    !data.details.every(d=>keys.has(d.id))||!data.summaries.every(s=>s.detailSaved===dkeys.has(s.id))||
    !data.summaries.filter(s=>s.detailSaved).every(s=>validGpsV2Pair(s,data.details.find(d=>d.id===s.id))))
  return {ok:false,reason:'バックアップ内の記録に重複または不整合があります'};
 return {ok:true,summaries:data.summaries,details:data.details,count:data.summaries.length,detailCount:data.details.length};
}
export async function importGpsV2Backup(text){
 const data=inspectGpsV2Backup(text);if(!data.ok)return data;
 try{
  const db=await database(),tx=db.transaction([GPS_V2_SUMMARIES,GPS_V2_DETAILS],'readwrite'),done=completion(tx);
  const s=tx.objectStore(GPS_V2_SUMMARIES),d=tx.objectStore(GPS_V2_DETAILS);
  const existing=await result(s.getAll()),details=await result(d.getAll());
  const prior=new Map(existing.map(x=>[x.id,x])),priorD=new Map(details.map(x=>[x.id,x]));
  const incoming=new Map(data.details.map(x=>[x.id,x]));
  const added=data.summaries.filter(x=>!prior.has(x.id));
  if(existing.length+added.length>RESULT_LIMIT||data.summaries.some(x=>prior.has(x.id)&&(
     JSON.stringify(prior.get(x.id))!==JSON.stringify(x)||
     (x.detailSaved&&JSON.stringify(priorD.get(x.id))!==JSON.stringify(incoming.get(x.id)))))){
   tx.abort();await done.catch(()=>{});return {ok:false,reason:'記録数の上限を超えるか、同じ記録に異なる内容があります'};
  }
  for(const x of added){s.add(x);if(x.detailSaved)d.add(incoming.get(x.id));}
  await done;return {ok:true,added:added.length,skipped:data.summaries.length-added.length};
 }catch{return {ok:false,reason:FAIL};}
}

/** Clear GPS records and their dependent private reflection rows. */

export async function clearGpsV2Runs(){
 try{
  const db=await database(),tx=db.transaction([
   GPS_V2_SUMMARIES,GPS_V2_DETAILS,GPS_V2_REFLECTION_CONTENT,GPS_V2_REFLECTION_EVENTS
  ],'readwrite'),done=completion(tx);
  tx.objectStore(GPS_V2_SUMMARIES).clear();
  tx.objectStore(GPS_V2_DETAILS).clear();
  tx.objectStore(GPS_V2_REFLECTION_CONTENT).clear();
  tx.objectStore(GPS_V2_REFLECTION_EVENTS).clear();
  await done;
  return {ok:true};
 }catch{return {ok:false,reason:'GPS結果の削除に失敗しました'};}
}

/**
 * explicit, voluntary GPS V2 reflection CREATE/EDIT/DELETE.
 * Caller must provide the full typed
 * identity, note ID, unique request ID and CAS head. Never infer a latest run.
 *
 * The GPS parent, current private text and metadata-only history are read
 * and changed in ONE IndexedDB readwrite transaction. A stale head, missing
 * parent, unreadable source, corrupted note, duplicate request or invalid
 * transition aborts that transaction with no partial write. Deleting a note
 * physically removes the only current text row; DELETE events have no text.
 *
 * Backup assembly and interface handling are separate from this transaction.
 */
export async function commitGpsV2ReflectionChange(input){
 const fail=(code,reason)=>({ok:false,code,reason});
 const exact=(obj,fields)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&
  Object.keys(obj).length===fields.length&&fields.every(key=>Object.hasOwn(obj,key));
 const base=['action','expectedLastEventId','expectedRevision','noteId','recordRef','requestId'];
 try{
  if(!input||!['CREATE','EDIT','DELETE'].includes(input.action)||
    !exact(input,input.action==='DELETE'?base:[...base,'text']))
   return fail('BAD_CHANGE','自由記述の変更内容が正しくありません');
  const checkedRef=normalizeRecordRef(input.recordRef);
  if(!checkedRef.ok)return checkedRef;
  if(checkedRef.value.sourceType!=='GPS_V2')
   return fail('SOURCE_MISMATCH','保存済みGPS V2記録のみ対象です');
  const ref=checkedRef.value;
  const empty=inspectGpsReflectionThread(ref,input.noteId,[]);
  if(!empty.ok)return empty;
  const noteContent=input.action==='DELETE'?null:inspectGpsReflectionContent({
   recordRef:ref,noteId:input.noteId,text:input.text
  });
  if(noteContent&&!noteContent.ok)return noteContent;
  if(typeof input.requestId!=='string'||!/^gps-refrequest-[a-z0-9-]{8,64}$/.test(input.requestId))
   return fail('BAD_REQUEST_ID','自由記述の保存操作を確認できません');
  if(typeof globalThis.crypto?.randomUUID!=='function')
   return fail('ID_UNAVAILABLE','保存操作を安全に準備できません');
  // Reject invalid CAS values before opening a write transaction.
  if(!Number.isSafeInteger(input.expectedRevision)||input.expectedRevision<0||
     !(input.expectedLastEventId===null||
       typeof input.expectedLastEventId==='string'&&
       /^gps-refevent-[a-z0-9-]{8,64}$/.test(input.expectedLastEventId)))
   return fail('BAD_CHANGE','改訂版の指定が不正です');

  let tx,done;
  try{
   const db=await database();
   tx=db.transaction([
    GPS_V2_SUMMARIES,GPS_V2_DETAILS,GPS_V2_REFLECTION_CONTENT,GPS_V2_REFLECTION_EVENTS
   ],'readwrite');
   done=completion(tx);
   const reject=async(code,reason)=>{
    try{tx.abort();}catch{}
    await done.catch(()=>{});
    return fail(code,reason);
   };
   const summaryStore=tx.objectStore(GPS_V2_SUMMARIES);
   const detailStore=tx.objectStore(GPS_V2_DETAILS);
   const textStore=tx.objectStore(GPS_V2_REFLECTION_CONTENT);
   const eventStore=tx.objectStore(GPS_V2_REFLECTION_EVENTS);

   // Parent check is authoritative ONLY inside this commit transaction.
   const [parent,detail]=await Promise.all([
    result(summaryStore.get(ref.recordId)),
    result(detailStore.get(ref.recordId))
   ]);
   if(!validGpsV2Summary(parent)||
      (parent.detailSaved?!validGpsV2Pair(parent,detail):detail!==undefined))
    return reject('UNREADABLE_PARENT','保存元のGPS V2記録を検証できません');

   // Use the compound index order, never try to repair historical revisions.
   // [noteId]..[noteId,[]] is the exact IndexedDB tuple-prefix range,
   // also catching invalidly-typed revision keys instead of hiding them.
   const range=IDBKeyRange.bound([input.noteId],[input.noteId,[]]);
   const [events,textRow,priorRequest]=await Promise.all([
    result(eventStore.index('byNoteRevision').getAll(range)),
    result(textStore.get(input.noteId)),
    result(eventStore.index('byRequestId').get(input.requestId))
   ]);
   if(priorRequest!==undefined)
    return reject('REQUEST_CONFLICT','同じ保存操作がすでに行われています');
   const inspected=inspectGpsReflectionThread(ref,input.noteId,events);
   if(!inspected.ok)return reject(inspected.code,inspected.reason);
   const active=inspected.value.status==='ACTIVE';
   if(active){
    const content=inspectGpsReflectionContent(textRow);
    if(!content.ok||content.value.text!==textRow.text||
       content.value.recordRef.recordId!==ref.recordId||
       content.value.noteId!==input.noteId)
     return reject('BAD_CONTENT','保存済み自由記述に不整合があります');
   }else if(textRow!==undefined){
    return reject('BAD_CONTENT','履歴と本文の保存状態が一致しません');
   }
   const next=inspectGpsReflectionChange(inspected,{
    action:input.action,expectedRevision:input.expectedRevision,
    expectedLastEventId:input.expectedLastEventId
   });
   if(!next.ok)return reject(next.code,next.reason);
   const timestamp=new Date().toISOString();
   const orderedTimestamp=input.action==='DELETE'&&inspected.value.updatedAt>timestamp
    ?inspected.value.updatedAt:timestamp;
   const event={
    schemaVersion:GPS_REFLECTION_EVENT_SCHEMA,
    eventId:'gps-refevent-'+globalThis.crypto.randomUUID(),
    requestId:input.requestId,noteId:input.noteId,recordRef:ref,
    predecessorEventId:next.value.predecessorEventId,
    revision:next.value.nextRevision,action:input.action,
    // A clock rollback must not make private text impossible to erase.
    // DELETE may reuse the previous event time to preserve monotonic history;
    // when that occurs, savedAt is a monotonic ordering marker, not a verified
    // wall-clock time of deletion. Do not present it as an observed timestamp.
    savedAt:orderedTimestamp
   };
   const validEvent=validateGpsReflectionEvent(event);
   if(!validEvent.ok)return reject(validEvent.code,validEvent.reason);
   const full=inspectGpsReflectionThread(ref,input.noteId,[...events,event]);
   if(!full.ok)return reject(full.code,full.reason);
   // All keys remain private and note text NEVER enters immutable event metadata.
   if(input.action==='DELETE')textStore.delete(input.noteId);
   else textStore.put(noteContent.value);
   eventStore.add(validEvent.value);
   await done;
   return {ok:true,recordRef:ref,noteId:input.noteId,revision:event.revision,
    latestEventId:event.eventId,status:full.value.status};
  }catch{
   try{tx?.abort();}catch{}
   if(done)await done.catch(()=>{});
   return fail('WRITE_UNKNOWN','自由記述の保存状態を確認できません。既存記録を再確認してください');
  }
 }catch{
  return fail('BAD_CHANGE','自由記述の指定が正しくありません');
 }
}
