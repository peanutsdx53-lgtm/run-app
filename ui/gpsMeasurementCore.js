/* GPS factual measurement, separately versioned from the scientific engine.
 * Measurement filters use immutable copies
 * of geolocation values, explicit gap boundaries, and no browser globals at import.
 */
// Altitude thresholds are conservative display gates, NOT a certified elevation accuracy.
// maxTrack bounds retained in-memory points, not the number of accepted fixes in a run.
export const GPS_LIMITS=Object.freeze({accuracyM:50,maxSpeedMps:15,minMoveM:2,minFinishM:10,maxTrack:2000,altitudeAccuracyM:20,maxVerticalSpeedMps:3,maxElevationGrade:0.6,maxContinuousGapMs:30000});
export const GPS_ALTITUDE_QUALITY=Object.freeze(['usable','missing','unknown-accuracy','low-accuracy','spike']);
// New sessions support exactly the three single-activity modes.
export const GPS_ACTIVITY=Object.freeze({WALK:'ウォーキング',JOGGING:'ジョギング',RUNNING:'ランニング'});
// Read-only compatibility: saved V2 histories and backups may contain old MIXED records.
// Do not reuse this legacy dictionary for new-session selectors or validation.
export const GPS_HISTORIC_ACTIVITY=Object.freeze({...GPS_ACTIVITY,MIXED:'走る＋歩く'});
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const range=(v,min,max)=>finite(v)&&v>=min&&v<=max;
const rad=v=>v*Math.PI/180;
export function gpsDistanceMeters(a,b){
 if(!a||!b||![a.lat,b.lat].every(x=>range(x,-90,90))||![a.lon,b.lon].every(x=>range(x,-180,180)))return NaN;
 const x=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lon-a.lon)/2)**2;
 return 12742017.6*Math.atan2(Math.sqrt(x),Math.sqrt(Math.max(0,1-x)));
}
export function snapshotPosition(source){
 try{
  const c=source?.coords,t=Number(source?.timestamp),lat=c?.latitude,lon=c?.longitude,accuracy=c?.accuracy;
  if(!range(lat,-90,90)||!range(lon,-180,180)||!range(accuracy,0,1e6)||!range(t,1,9e15))return null;
  // Optional GPS altitude accessors may throw on permission changes; do not
  // discard otherwise valid horizontal coordinates.
  let ele=null,altitudeAccuracy=null;
  try{const v=c?.altitude;if(range(v,-12000,9000))ele=v;}catch{}
  try{const v=c?.altitudeAccuracy;if(range(v,0,1e6))altitudeAccuracy=v;}catch{}
  return {lat,lon,accuracyM:accuracy,t,ele,altitudeAccuracy};
 }catch{return null;}
}
export function checkGpsPoint(previous,point,{gap=false}={}){
 if(!point)return {ok:false,reason:'位置データが不正です'};
 if(point.accuracyM>GPS_LIMITS.accuracyM)return {ok:false,reason:'GPSの誤差が大きいため、この位置点を採用しません'};
 if(!previous||gap)return {ok:true,meters:0,gap:true};
 if(point.t<=previous.t)return {ok:false,reason:'位置情報の時刻が古いため採用しません'};
 // A suspended browser cannot know the path between widely separated fixes.
 // Keep the new fix as a new segment; never invent distance across that gap.
 if(point.t-previous.t>GPS_LIMITS.maxContinuousGapMs)return {ok:true,meters:0,gap:true,reason:'GPS受信が途切れた区間の距離は加算していません'};
 const meters=gpsDistanceMeters(previous,point),speed=meters/((point.t-previous.t)/1000);
 if(!finite(meters))return {ok:false,reason:'位置データが不正です'};
 if(speed>GPS_LIMITS.maxSpeedMps)return {ok:false,reason:'不自然な速度の位置点を除外しました'};
 if(meters<GPS_LIMITS.minMoveM)return {ok:false,reason:'移動が小さいため距離には加算しません'};
 return {ok:true,meters,gap:false};
}
export function qualifyGpsAltitude(previous,point,{meters=0,gap=false}={}){
 if(!point)return null;
 if(point.ele===null)return {...point,ele:null,altitudeQuality:'missing'};
 if(point.altitudeAccuracy===null)return {...point,ele:null,altitudeQuality:'unknown-accuracy'};
 if(point.altitudeAccuracy>GPS_LIMITS.altitudeAccuracyM)return {...point,ele:null,altitudeQuality:'low-accuracy'};
 if(previous&&previous.ele!==null&&!gap){
  const seconds=(point.t-previous.t)/1000,climb=Math.abs(point.ele-previous.ele);
  // A large altitude discontinuity is suspicious even when the device reports
  // optimistic accuracy. Reject altitude only, never the accepted GPS position.
  if(seconds>0&&climb>10&&(climb/seconds>GPS_LIMITS.maxVerticalSpeedMps||meters>0&&climb/meters>GPS_LIMITS.maxElevationGrade))
   return {...point,ele:null,altitudeQuality:'spike'};
 }
 return {...point,altitudeQuality:'usable'};
}
/* Keep bounded memory while retaining the first and latest accepted GPS fix.
 * Compaction is a clearly labelled approximation of geometry, never of cumulative
 * measured distance. Preserve activity/pause breaks (including breaks whose exact
 * point is thinned), significant bends, height changes and an even time sample.
 */
export function compactGpsTrack(track,limit=GPS_LIMITS.maxTrack){
 if(!Array.isArray(track))return [];
 if(!Number.isInteger(limit)||limit<3)throw RangeError('GPS track retention limit must be >=3');
 if(track.length<=limit)return track.slice();
 const n=track.length,target=Math.max(3,Math.floor(limit*0.6));
 const kept=new Set([0,n-1]);
 const ranked=[];
 const mPerDeg=111195;
 for(let i=1;i<n-1;i++){
  const prev=track[i-1],p=track[i],next=track[i+1];
  const boundary=!!(p.breakBefore||next.breakBefore||p.activity!==prev.activity||next.activity!==p.activity);
  const qualityEdge=p.altitudeQuality!==prev.altitudeQuality||p.altitudeQuality!==next.altitudeQuality;
  const latitudeScale=mPerDeg,longitudeScale=mPerDeg*Math.cos(rad(p.lat));
  const ax=(prev.lon-p.lon)*longitudeScale,ay=(prev.lat-p.lat)*latitudeScale;
  const bx=(next.lon-p.lon)*longitudeScale,by=(next.lat-p.lat)*latitudeScale;
  const span=Math.hypot(bx-ax,by-ay);
  const turn=span>0?Math.abs(ax*by-ay*bx)/span:Math.hypot(ax,ay);
  const elevation=(p.ele!==null&&prev.ele!==null&&next.ele!==null)
   ?Math.abs(p.ele-(prev.ele+next.ele)/2):0;
  ranked.push({i,score:(boundary?1e9:0)+(qualityEdge?1e6:0)+turn*100+elevation*8});
 }
 // Reserve a fraction for genuinely informative route detail; use evenly spread
 // samples for the remaining budget so straight stretches do not disappear.
 ranked.sort((a,b)=>b.score-a.score||a.i-b.i);
 const detailBudget=Math.min(ranked.length,Math.floor(target*0.4));
 // A dense cluster of segment boundaries must not crowd out genuine corners.
 // Save a separate quota for salient geometry/elevation; gap markers are still
 // transferred to the next retained fix even if an exact boundary is thinned.
 const shapeCandidates=ranked.filter(p=>p.score>1e-6&&p.score<1e9);
 const shapeBudget=Math.min(shapeCandidates.length,Math.max(1,Math.floor(detailBudget*.3)));
 for(let j=0;j<shapeBudget;j++)kept.add(shapeCandidates[j].i);
 for(let j=0;j<ranked.length&&kept.size<detailBudget+2;j++){
  if(ranked[j].score>1e-6)kept.add(ranked[j].i);
 }
 // Fill the remainder across the entire time axis, not preferentially at the
 // start. A straight track must stay evenly represented after compression.
 const uniformBudget=target-kept.size;
 for(let k=1;k<=uniformBudget;k++)kept.add(Math.round(k*(n-1)/(uniformBudget+1)));
 if(kept.size<target){
  const refined=target*3;
  for(let k=1;k<refined&&kept.size<target;k++)kept.add(Math.round(k*(n-1)/refined));
 }
 for(let i=1;i<n-1&&kept.size<target;i++)kept.add(i);
 const indices=[...kept].sort((a,b)=>a-b);
 const out=[];let last=-1;
 for(const i of indices){
  let crossed=false;
  for(let j=Math.max(1,last+1);j<=i;j++){
   if(track[j].breakBefore||track[j].activity!==track[j-1].activity){crossed=true;break;}
  }
  // If a boundary fix was removed, preserve its break on the next retained fix.
  out.push({...track[i],breakBefore:last<0?!!track[i].breakBefore:crossed});
  last=i;
 }
 return out;
}
export function gpsElapsedMs(s,now){
 if(!s.startedAt)return 0;
 // Once finished, pausedMs already includes the final pause. Using pausedAt
 // here would deduct that same paused interval twice.
 const end=s.phase==='running'?now:s.phase==='finished'?s.finishedAt:(s.pausedAt||now);
 return Math.max(0,end-s.startedAt-(s.pausedMs||0));
}
export function formatGpsClock(ms){const secs=Math.floor(Math.max(0,ms)/1000);return `${String(Math.floor(secs/3600)).padStart(2,'0')}:${String(Math.floor(secs/60)%60).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}`;}
export function gpsPace(distanceM,elapsedMs){if(!(distanceM>=GPS_LIMITS.minFinishM&&elapsedMs>0))return '—';const seconds=Math.round(elapsedMs/1000/(distanceM/1000));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;}
export function isGpsGoalValid({goalMode,goalValue}={}){
 if(goalMode==='free')return true;
 if(!['time','distance'].includes(goalMode)||!/^\d+(?:\.\d+)?$|^\.\d+$/.test(String(goalValue??'').trim()))return false;
 const value=Number(goalValue);
 return Number.isFinite(value)&&value>=0.1&&value<=1000&&Math.abs(value*10-Math.round(value*10))<1e-8;
}
const permissionResumeNotice='位置情報の許可を確認し、明示的に再開してください';
export function createGpsSession({geo,now=()=>Date.now(),onChange=()=>{},onAccess=()=>{},canActivate=()=>true,pendingTimeoutMs=60000}={}){
 const source=geo;let watchId=null,epoch=0,pendingTimer=null,needsVisibleFix=false;
 const s={phase:'ready',permissionPending:false,activity:'RUNNING',distanceM:0,track:[],replayTrack:[],replayTrackAvailable:true,flags:[],startedAt:0,pausedAt:0,pausedMs:0,finishedAt:0,accepted:0,rejected:0,positionError:'',lastPosition:null,saveRoute:false,keepScreenAwake:false,bodyMassKg:null,trackSimplified:false,notice:'',goalMode:'free',goalValue:'',goalReached:false,finalized:false};
 const changed=()=>onChange(s);
 // Local access-status observation only: never pass position samples or raw browser error text.
 const observeAccess=(stage,outcome,code=0,error=null)=>{
  try{
   const message=String(error?.message||'');
   const hint=/permissions.?policy|feature.?policy/i.test(message)?'policy':/secure (?:origin|context)|insecure/i.test(message)?'secure':/system|operating system|location services/i.test(message)?'system':/denied|not allowed|permission/i.test(message)?'denial':message?'other':'unknown';
   onAccess({stage,outcome,code:[1,2,3].includes(code)?code:0,hint});
  }catch{}
 };
 const checkGoal=()=>{
  if(s.phase!=='running'||s.goalReached||s.goalMode==='free')return false;
  const v=Number(s.goalValue);
  if(!(v>0&&Number.isFinite(v)))return false;
  if((s.goalMode==='distance'&&s.distanceM>=v*1000)||(s.goalMode==='time'&&gpsElapsedMs(s,now())>=v*60000)){
   s.goalReached=true;s.notice='設定した目標に達しました。測定は自動では終了しません。';changed();return true;
  }
  return false;
 };
 const stopPendingTimer=()=>{if(pendingTimer!==null){clearTimeout(pendingTimer);pendingTimer=null;}};
 const clearWatchOnly=()=>{epoch++;const id=watchId;watchId=null;if(id!==null){try{source?.clearWatch?.(id);}catch{}}};
 const stopWatch=()=>{clearWatchOnly();stopPendingTimer();s.permissionPending=false;needsVisibleFix=false;};
 function cancelPending(message=''){if(!s.permissionPending)return false;stopWatch();s.positionError=message;s.notice='';changed();return true;}
 const activate=()=>{
  if(!s.permissionPending)return true;
  // An OS permission sheet can temporarily hide the page. Wait for a visible fix; never start the clock behind the sheet.
  if(!canActivate()){needsVisibleFix=true;return false;}
  stopPendingTimer();s.permissionPending=false;needsVisibleFix=false;
  if(s.phase==='ready'){s.startedAt=now();}
  else {s.pausedMs+=Math.max(0,now()-s.pausedAt);s.pausedAt=0;}
  s.phase='running';s.lastPosition=null;s.nextGap=true;s.notice='';s.positionError='';return true;
 };
 const acceptPosition=(raw)=>{
   const p=snapshotPosition(raw);
   // A resumed GPS watch can return an older cached fix; never append a route
   // with time running backward, even across a pause or a segment change.
   if(p&&s.track.length&&p.t<=s.track.at(-1).t){
    s.rejected++;s.positionError='位置情報の時刻が古いため採用しません';changed();return;
   }
   const check=checkGpsPoint(s.permissionPending?null:s.lastPosition,p,{gap:s.permissionPending||!s.lastPosition||s.nextGap});
   if(!check.ok){if(!s.permissionPending)s.rejected++;s.positionError=check.reason;changed();return;}
   if(!activate())return;
   const prev=s.lastPosition,accepted=qualifyGpsAltitude(prev,p,check);
   s.distanceM+=check.meters;s.accepted++;
   s.lastPosition=accepted;s.nextGap=false;
   // Keep full accepted speed checkpoints independent of map/shape thinning.
   // These stay in memory until finish; they are NOT persisted unless the user opts in.
   // Never silently return a truncated series as a complete replay.
   if(s.replayTrackAvailable){
    if(s.replayTrack.length>=50000){s.replayTrack=[];s.replayTrackAvailable=false;}
    else s.replayTrack.push({t:accepted.t,km:s.distanceM/1000,breakBefore:check.gap,activeMs:gpsElapsedMs(s,now())});
   }
   s.track.push({...accepted,km:s.distanceM/1000,breakBefore:check.gap,activity:s.activity});
   if(s.track.length>GPS_LIMITS.maxTrack){s.track=compactGpsTrack(s.track);s.trackSimplified=true;}
   s.positionError=check.reason||'';checkGoal();changed();
 };
 const watch=(initialPosition)=>{
  const token=++epoch;
  let fn;try{fn=source?.watchPosition;}catch{fn=null;}
  if(typeof fn!=='function'){cancelPending('位置情報を利用できません');return false;}
  observeAccess('watch','request');
  try{const id=fn.call(source,(raw)=>{
   if(token!==epoch||(!s.permissionPending&&s.phase!=='running'))return;
   if(s.permissionPending)observeAccess('watch','success');
   acceptPosition(raw);
  },(err)=>{
   if(token!==epoch||(!s.permissionPending&&s.phase!=='running'))return;
   let code;try{code=err?.code;}catch{code=0;}
   if(code===1||s.permissionPending)observeAccess('watch','error',code,err);
    s.positionError=code===1?'位置情報の利用が許可されていません。':code===2?'GPSを受信できません。屋外などで確認してください':code===3?'GPSの取得がタイムアウトしました':'GPSで位置情報を取得できません';
   if(s.permissionPending){
    if(code===1){cancelPending(s.positionError);return;}
    // A transient unavailable/timeout callback does not mean permission was denied.
    // Keep watching until a usable fix, explicit cancellation, denial, or the bounded pending deadline.
    changed();return;
   }
   if(code===1){s.phase='paused';s.pausedAt=now();stopWatch();s.notice=permissionResumeNotice;}
   changed();
  },{enableHighAccuracy:true,maximumAge:0,timeout:15000});
   if(token===epoch)watchId=id;else {try{source?.clearWatch?.(id);}catch{}}
  }catch{cancelPending('GPSを開始できませんでした');return false;}
  // A valid initial fix must not be discarded while waiting for a second fix.
  // Register the watch first so a failed registration cannot start a session.
  if(token===epoch&&s.permissionPending&&initialPosition!==undefined)acceptPosition(initialPosition);
  return token===epoch;
 };
 function refreshPendingVisibility(){
  if(!s.permissionPending||!needsVisibleFix||!canActivate())return false;
  // Restart the already consented watch for a fresh foreground fix; preserve the original deadline.
  needsVisibleFix=false;clearWatchOnly();return watch();
 }
 // One explicit position request opens the platform's permission flow.
 // Both acquisition paths share the same validation and recording logic.
 // A cancelled or expired one-shot request cannot be aborted by the API; its epoch is invalidated.
 function requestInitialPosition(){
  const token=++epoch;
  let fn;try{fn=source?.getCurrentPosition;}catch{fn=null;}
  if(typeof fn!=='function'){cancelPending('位置情報を利用できません');return false;}
  const advance=(raw)=>{
   if(token!==epoch||!s.permissionPending)return;
   if(raw!==undefined)observeAccess('initial','success');
   if(!canActivate()){needsVisibleFix=true;return;}
   watch(raw);
  };
  observeAccess('initial','request');
  try{fn.call(source,advance,(err)=>{
   if(token!==epoch||!s.permissionPending)return;
   let code;try{code=err?.code;}catch{code=0;}
   observeAccess('initial','error',code,err);
   if(code===1){cancelPending('位置情報の利用が許可されていません。');return;}
   if(code===2||code===3){
    // The browser may have granted access but not yet obtained a fix.
    // Continue the same consented acquisition under the original pending deadline.
    advance();return;
   }
   cancelPending('GPSで位置情報を取得できません');
  },{enableHighAccuracy:true,maximumAge:0,timeout:15000});}
  catch{cancelPending('GPSを開始できませんでした');return false;}
  return s.permissionPending||s.phase==='running';
 }
 function begin(){
  if(s.permissionPending)return false;
  s.permissionPending=true;s.notice='';s.positionError='';
  pendingTimer=setTimeout(()=>cancelPending('位置情報を確認できませんでした。設定や受信状況を確認して再試行してください。'),pendingTimeoutMs);
  pendingTimer?.unref?.();
  // Initiate the browser request within the affirmative click, before rendering away its target.
  const ok=requestInitialPosition();if(ok&&s.permissionPending)changed();return ok;
 }
 function start(){if(s.phase!=='ready'||s.permissionPending)return false;if(!isGpsGoalValid(s)){s.notice='時間または距離の目標を正しく入力してください';changed();return false;}return begin();}
 function pause(){if(s.phase!=='running')return false;s.pausedAt=now();s.phase='paused';stopWatch();changed();return true;}
 function resume(){if(s.phase!=='paused'||s.permissionPending)return false;return begin();}
 function finish(){if(!['running','paused'].includes(s.phase))return false;const t=now();if(s.phase==='paused')s.pausedMs+=Math.max(0,t-s.pausedAt);s.finishedAt=t;s.phase='finished';stopWatch();
  if(s.distanceM<GPS_LIMITS.minFinishM||s.accepted<2){
   s.notice='GPSの有効な移動距離が10m未満のため、この測定は保存できません。下の「保存せず戻る」から終了できます。';
  }else s.notice='測定を終了しました。内容を確認して保存するか、保存せず戻ってください。';
  changed();return true;}
 function discard(){stopWatch();s.phase='discarded';s.track=[];s.replayTrack=[];s.flags=[];s.replayTrackAvailable=false;s.lastPosition=null;changed();return true;}
 function addFlag(){
  if(s.phase!=='running')return false;
  if(!s.lastPosition||s.accepted<2){s.notice='フラッグを付けるには、先にGPS測位と移動を確認してください。';changed();return false;}
  if(s.flags.length>=500){s.notice='フラッグは最大500件です。';changed();return false;}
  const p=s.lastPosition;
  s.flags.push({activeMs:gpsElapsedMs(s,now()),id:'flag-'+(globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2)),t:p.t,km:s.distanceM/1000,lat:p.lat,lon:p.lon,note:''});
  s.notice='フラッグ（'+s.flags.length+'）を地図に記録しました。メモは測定終了後に追加できます。';
  changed();return true;
 }
 function setFlagNote(id,note){
  if(s.phase!=='finished'||typeof note!=='string'||note.length>240)return false;
  const f=s.flags.find(x=>x.id===id);if(!f)return false;f.note=note;changed();return true;
 }
 function setGoalMode(value){if(s.phase!=='ready'||s.permissionPending||!['free','time','distance'].includes(value))return false;s.goalMode=value;s.goalValue='';changed();return true;}
 function setGoalValue(value){if(s.phase!=='ready'||s.permissionPending)return false;s.goalValue=String(value).slice(0,16);return true;}
 function setBodyMassKg(value){if(s.phase!=='ready'||s.permissionPending)return false;s.bodyMassKg=Number.isFinite(value)&&value>=25&&value<=180?value:null;return true;}
 function setKeepScreenAwake(value){if(s.phase!=='ready'||s.permissionPending)return false;s.keepScreenAwake=value===true;changed();return true;}
 function setActivity(value){if(s.phase!=='ready'||s.permissionPending||!GPS_ACTIVITY[value])return false;s.activity=value;changed();return true;}
 return {state:s,start,pause,resume,cancelPending,refreshPendingVisibility,finish,discard,setActivity,setKeepScreenAwake,setGoalMode,setGoalValue,addFlag,setFlagNote,setBodyMassKg,stopWatch,checkGoal,elapsed:()=>gpsElapsedMs(s,now()),getSnapshot:()=>({...s,track:s.track.map(p=>({...p})),replayTrack:s.replayTrack.map(p=>({...p})),flags:s.flags.map(p=>({...p})),elapsedMs:gpsElapsedMs(s,now())})};
}
