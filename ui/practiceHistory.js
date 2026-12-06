// projection of authoritative read results. No writes or private details retained.
import {addDays,monday,validWeek,summarize} from './practiceStore.js';
const iso=s=>{try{return typeof s==='string'&&addDays(s,0)===s}catch{return false}};
const positive=x=>typeof x==='number'&&Number.isFinite(x)&&x>0;
const unavailable=reason=>({status:'unavailable',reason});
export function referencePeriod(planStart,today,offset=1){
 if(!iso(planStart)||!iso(today)||monday(planStart)!==planStart||!Number.isInteger(offset)||offset<1||offset>4)return null;
 const start=addDays(planStart,-7*offset),end=addDays(start,6);return end<today?{start,end}:null;
}
export function projectHistory(read,source,start,end){
 if(!['MANUAL','GPS_V2'].includes(source)||!iso(start)||!iso(end)||monday(start)!==start||addDays(start,6)!==end)return unavailable('period');
 if(read?.ok!==true||!Array.isArray(read.records))return unavailable('read');
 const seen=new Set(),days=new Set();let sessions=0,walk=0,excluded=0,km=0,seconds=0,knownKm=0,knownSeconds=0;
 for(const r of read.records){
  if(!r||typeof r.id!=='string'||!r.id||seen.has(r.id)||!iso(r.date)||(source==='MANUAL'?(r.source!=='manual'||r.type!=='run'||r.schema!==2):r.schema!==2||!r.id.startsWith('gps-v2-')))return unavailable('invalid');
  seen.add(r.id);if(r.date<start||r.date>end)continue;
  const gait=source==='MANUAL'?r.draft?.activityGait:r.activity;
  if(gait==='WALK'){walk++;continue;}
  if(!['RUNNING','JOGGING'].includes(gait)){excluded++;continue;}
  sessions++;days.add(r.date);if(positive(r.distanceKm)){km+=r.distanceKm;knownKm++;}const t=source==='MANUAL'?r.durationSeconds:r.activeSeconds;if(positive(t)){seconds+=t;knownSeconds++;}
 }
 return {status:sessions?'available':'empty',source,start,end,recordedDays:days.size,sessions,walk,excluded,km:{sum:knownKm?km:null,known:knownKm,total:sessions},seconds:{sum:knownSeconds?seconds:null,known:knownSeconds,total:sessions}};
}
export function compareHistory(w,h){
 if(!validWeek(w)||h?.status!=='available'||h.end>=w.start)return null;
 const p=summarize(w);const delta=(a,b,div=1)=>a.sum!==null&&b.sum!==null&&a.total>0&&b.total>0&&a.known===a.total&&b.known===b.total?Math.round((a.sum-b.sum/div)*100)/100:null;
 return {days:p.runDays-h.recordedDays,km:delta(p.runKm,h.km),minutes:h.source==='MANUAL'?delta(p.runMin,h.seconds,60):null};
}
