// Document-lifetime inquiry context. No storage, timers, inferred symptoms or medical ranking.
import {explicitRun,recordedSurfaceContext,recordedWeatherContext,eligibleArticlePast,verifiedRunningReference,selectedPurposeNote} from './explorationEvidenceView.js';
import {readCourseDraft,readLifeEntries} from './explorationReadAdapter.js';
import {calculateActivityReference} from '../core/activity/activityReference.js';
import {validGpsV2Pair} from './gpsReplayIndexedDbStore.js';
import {validRestDay} from './restDayStore.js';
import {validEntry} from './homeExperience.js';
import {isValidRofJ} from './rofJScale.js';
const note=v=>typeof v==='string'&&!!v.trim()&&v.length<=500;
const key=ref=>ref?`${ref.sourceType}:${ref.recordId}`:null;
const mixed=r=>r?.draft?.runningFormat==='RUN_WALK';
const validMixed=r=>mixed(r)&&['RUNNING','JOGGING'].includes(r.draft.activityGait)&&Number(r.draft.runWalkRunningDistanceKm)>0&&Number(r.draft.runWalkRunningDistanceKm)<r.distanceKm&&Number(r.draft.runWalkRunningDurationMinutes)>0&&Number(r.draft.runWalkRunningDurationMinutes)*60<r.durationSeconds;
export const INTERESTS=Object.freeze({'body-posture':['姿勢・動きについて調べたい','Selected posture and movement'],'body-movement':['身体部位について調べたい','Selected body regions'],'recovery-discomfort':['痛み・違和感について調べたい','Selected discomfort'],'life-food':['食事・水分について調べたい','Selected food and fluids'],'practice-during':['走行前後の行動について調べたい','Selected actions around a run'],'goal-meaning':['目的・楽しさについて調べたい','Selected purpose and enjoyment']});
export function relationPast(ref,reads){const r=explicitRun(ref,reads);return r.state==='ready'&&r.source==='MANUAL'&&!mixed(r.record)?eligibleArticlePast(ref,reads).filter(x=>!mixed(x)):[];}
export function automaticComparison(ref,reads){const past=relationPast(ref,reads);const date=past.map(x=>x.date).sort().at(-1);const latest=past.filter(x=>x.date===date);return latest.length===1?{sourceType:'MANUAL',recordId:latest[0].id}:null;}
export function restFor(day,rests){if(!day||rests?.ok!==true||!Array.isArray(rests.records))return null;const a=rests.records.filter(r=>r.date===day);return a.length===1&&validRestDay(a[0])?a[0]:null;}
export function relationTopics(ref,reads,{day=null,dayKind=null,conditions=null,rests=null,interests=[],gpsDetail=null,gpsMarkersVerified=false,goalNoteId=null,goalNotes=null}={}){
 const run=explicitRun(ref,reads), map=new Map();
 if(run.state!=='ready'&&run.state!=='none')return [];
 const add=(id,code,ja,en)=>{const a=map.get(id)||[];if(!a.some(x=>x.code===code))a.push({code,label:[ja,en]});map.set(id,a);};
 if(run.state==='ready'){
  const r=run.record,m=run.source==='MANUAL',d=r.draft||{},gait=m?d.activityGait:r.activity,split=m&&validMixed(r),f=m?r:r.experience;
  add('distance-time-pace','metrics','距離と時間の記録があるため','Distance and time are recorded');
  if((m&&!mixed(r)&&['RUNNING','JOGGING'].includes(gait))||split||!m&&['RUNNING','JOGGING','MIXED'].includes(gait))add('running-effort','activity','走行を含む活動の記録があるため','A running activity is recorded');
  if(relationPast(ref,reads).length)add('saved-comparison','past','比較できる以前の記録があるため','An eligible earlier record is available');
  if([f?.rofBefore,f?.rofAfter].some(isValidRofJ)){add('felt-fatigue','fatigue','疲労感の回答があるため','A fatigue response is recorded');add('recovery-context','fatigue','疲労感の回答があるため','A fatigue response is recorded');}
  const surface=recordedSurfaceContext(run);
  if(surface)add('course-surface','surface','路面の申告があるため','A surface report is recorded');
  if(!m)add('course-location','gps','GPSで記録したため','The run was recorded using GPS');
  else{
   const course=readCourseDraft(d);
   if(course.status==='complete'&&(course.shares.up>0||course.shares.down>0))add('slope-running','slope','坂道の割合が入力されているため','Hill shares were entered');
   if(recordedWeatherContext(run))add('course-weather','temperature','気温の入力があるため','Temperature was entered');
   if(surface?.items.some(x=>x.id==='treadmill'))add('course-location','treadmill','トレッドミルの申告があるため','A treadmill surface is reported');
   if(gait==='RUNNING'&&!mixed(r)){const snap={...calculateActivityReference(r),recordRef:run.ref};if(snap.rows?.some(x=>verifiedRunningReference(run,snap,x.regionId)!==null))add('reference-reading','reference','文献参考値を確認できるため','Literature reference values are available');}
   if(note(d.bodyObservation)){add('body-movement','body-note','身体についての本人記述があるため','A personal body observation is recorded');add('voluntary-reflection','body-note','身体についての本人記述があるため','A personal body observation is recorded');}
   if(split)add('practice-during','mixed','走歩混在の記録があるため','Running and walking were recorded together');
  }
  if(note(m?r.memo:f?.memo))add('voluntary-reflection','memo','本人のメモがあるため','A personal note is recorded');
  if(!m&&(gpsMarkersVerified||gpsDetail&&validGpsV2Pair(r,gpsDetail)&&gpsDetail.flags.length))add('practice-during','markers','開示した詳細に目印があるため','Markers are present in the revealed details');
 }
 if(dayKind==='life'&&day){const model=readLifeEntries(conditions);const entries=conditions?.entries?.filter(x=>x.date===day)||[];const d=model.status==='complete'&&entries.length===1&&validEntry(entries[0])?model.records.find(x=>x.date===day):null;if(d){add('recovery-context','life','生活記録を選択したため','A daily record was selected');if(['time-in-bed','self-reported'].includes(d.source)&&d.minutes>0)add('sleep-recovery','sleep','睡眠・就床時間の記録を選択したため','A sleep or time-in-bed record was selected');}}
 if(dayKind==='rest'){const r=restFor(day,rests);if(r){add('recovery-rest','rest','休養日を選択したため','A rest day was selected');if(note(r.memo)||note(r.bodyObservation))add('voluntary-reflection','rest-note','休養日の本人記述があるため','A personal note for the rest day is recorded');}}
 if(goalNoteId&&selectedPurposeNote(goalNoteId,goalNotes,run,reads))add('goal-meaning','purpose-note','目的のメモを選択したため','A purpose note was selected');
 for(const id of interests)if(Object.hasOwn(INTERESTS,id))add(id,'interest',...INTERESTS[id]);
 return [...map].map(([id,reasons])=>({id,reasons,reason:[0,1].map(i=>reasons.map(x=>x.label[i]).join(i?' · ':'・'))}));
}
// Save events are accepted only after readback. Duplicates never reset the same document's selection.
export function createRelationSession(){
 let active=null,generation=0;const seen=new Set(),pairs=new Map(),days=new Map(),markers=new Map(),purposes=new Map();
 const reset=()=>{active=null;pairs.clear();days.clear();markers.clear();purposes.clear();generation++;};
 const set=(next)=>{active=next;pairs.clear();days.clear();markers.clear();purposes.clear();generation++;};
 function acceptRun(ref,reads){const r=explicitRun(ref,reads);if(r.state!=='ready'||seen.has(key(r.ref)))return false;seen.add(key(r.ref));set({ref:r.ref,signature:JSON.stringify(r.record)});return true;}
 function acceptRest(day,rests){const r=restFor(day,rests);if(!r||seen.has('rest:'+r.id))return false;seen.add('rest:'+r.id);set({day,dayKind:'rest',signature:JSON.stringify(r)});return true;}
 function choose(ref,reads){if(!ref){reset();return true;}const r=explicitRun(ref,reads);if(r.state!=='ready')return false;set({ref:r.ref,signature:JSON.stringify(r.record)});return true;}
 function current(reads,rests){if(!active)return null;const r=active.ref?explicitRun(active.ref,reads).record:restFor(active.day,rests);if(!r){reset();return null;}const sig=JSON.stringify(r);if(sig!==active.signature){set({...active,signature:sig});}return {...active,generation};}
 function comparison(ref,reads){if(!ref)return null;const k=key(ref);if(!pairs.has(k))return automaticComparison(ref,reads);const p=pairs.get(k);return p&&relationPast(ref,reads).some(x=>x.id===p.recordId)?p:null;}
 function chooseComparison(ref,p,reads){if(!ref)return false;if(p&&!relationPast(ref,reads).some(x=>x.id===p.recordId&&p.sourceType==='MANUAL'))return false;pairs.set(key(ref),p);return true;}
 function chooseDay(ref,day,dayKind){days.set(key(ref),{day,dayKind});}
 function selectedDay(ref){return days.get(key(ref))||null;}
 function choosePurpose(ref,id){if(id)purposes.set(key(ref),id);else purposes.delete(key(ref));}
 function selectedPurpose(ref){return purposes.get(key(ref))||null;}
 function markGpsDetail(ref,detail,reads){const r=explicitRun(ref,reads);if(r.state!=='ready'||r.source!=='GPS_V2'||!validGpsV2Pair(r.record,detail)){markers.delete(key(ref));return false;}markers.set(key(ref),{signature:JSON.stringify(r.record),hasMarkers:detail.flags.length>0});return true;}
 function hasGpsMarkers(ref,reads){const r=explicitRun(ref,reads),m=markers.get(key(ref));return r.state==='ready'&&m?.signature===JSON.stringify(r.record)&&m.hasMarkers===true;}
 return {acceptRun,acceptRest,choose,current,comparison,chooseComparison,chooseDay,selectedDay,choosePurpose,selectedPurpose,markGpsDetail,hasGpsMarkers,reset};
}
