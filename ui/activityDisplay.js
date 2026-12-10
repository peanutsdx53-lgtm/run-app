// Shared presentation of recorded durations and pace. Stored values are unchanged.
const pad=n=>String(n).padStart(2,'0');
export function activityDuration(seconds){
 if(typeof seconds!=='number'||!Number.isFinite(seconds)||seconds<0)return '—';
 const total=Math.round(seconds),h=Math.floor(total/3600),m=Math.floor(total%3600/60),s=total%60;
 return (h?pad(h)+':':'')+pad(m)+':'+pad(s);
}
export function averagePaceSeconds(seconds,km){
 if(typeof seconds!=='number'||!Number.isFinite(seconds)||seconds<=0||typeof km!=='number'||!Number.isFinite(km)||km<=0)return null;
 const pace=Math.round(seconds/km);return Number.isSafeInteger(pace)?pace:null;
}
export function paceClock(seconds){
 return Number.isSafeInteger(seconds)&&seconds>=0?Math.floor(seconds/60)+':'+pad(seconds%60):'—';
}
export function comparisonDifference(row,english=false){
 if(row.change===null)return english?'Not Comparable':'比較できません';
 if(row.key==='duration'||row.key==='pace'){
  const seconds=Math.round(row.change*60),abs=Math.abs(seconds),m=Math.floor(abs/60),s=abs%60;
  if(!seconds)return english?'Same':'同じ';
  if(row.key==='duration')return (seconds>0?'+':'−')+activityDuration(abs);
  const amount=english?(m?m+' min ':'')+(s?s+' sec':''):(m?m+'分':'')+(s?s+'秒':'');
  return english?amount.trim()+(seconds<0?' faster/km':' slower/km'):'1kmあたり'+amount+(seconds<0?'速い':'遅い');
 }
 const change=row.displayChange??row.change;
 return (change>0?'+':'')+change+' '+(english&&row.unit==='点'?'points':row.unit);
}
export function comparisonRecordDetails(r,activity){
 return r.distanceKm.toFixed(2)+' km ・ '+activityDuration(r.durationSeconds)+' ・ '+paceClock(averagePaceSeconds(r.durationSeconds,r.distanceKm))+' /km ・ '+activity;
}
export function comparisonRecordLabels(records,activityName, details=comparisonRecordDetails){
 const bases=records.map(r=>r.date+' ・ '+details(r,activityName(r))),counts=new Map(),seen=new Map();
 for(const base of bases)counts.set(base,(counts.get(base)||0)+1);
 return records.map((r,i)=>{const base=bases[i],count=counts.get(base),ordinal=(seen.get(base)||0)+1;seen.set(base,ordinal);
  const sequence=count>1?ordinal+'/'+count:null;
  return {id:r.id,sequence,label:(sequence?'記録'+sequence+' ・ ':'')+base};});
}
