// Read-only adapter for explicitly selected records. No store writes or calculations of research references.
import {normalizeRecordRef,encodeTypedRecordQuery} from './recordRef.js';
import {isComparableManualRun} from './runReflection.js';
import {validGpsV2Summary,validGpsV2Pair} from './gpsReplayIndexedDbStore.js';
import {comparisonInquiryModel} from './explorationComparisonInquiry.js';
import {readCourseDraft,readLifeEntries} from './explorationReadAdapter.js';
import {validEntry} from './homeExperience.js';
import {validRestDay} from './restDayStore.js';
import {bodyInquiryModel} from './explorationBodyInquiry.js';
import {conditionInquiryModel} from './explorationConditionInquiry.js';
import {RUNNING_REGION_BY_ID} from '../core/runningEvidence/runningEvidenceRegistry.js';
const pair=(ja,en)=>[ja,en];
const good=v=>typeof v==='string'&&v.trim()!=='';
const numeric=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v))?Number(v):null;
const row=(label,value,userAuthored=false)=>({label,value,...(userAuthored?{userAuthored:true}:{})});
const phase=v=>Number.isInteger(v)&&v>=0&&v<=10?String(v):null;
const dateOK=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
const pace=(s,d)=>{const n=Math.round(s/d);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+' /km'};
const duration=s=>[Math.floor(s/3600),Math.floor(s%3600/60),Math.floor(s%60)].map((v,i)=>i?String(v).padStart(2,'0'):v).join(':');
const SOURCE={MANUAL:pair('本人の手入力','Manual entry'),GPS_V2:pair('GPSの保存記録','Saved GPS record')};
export function explicitRun(ref,reads={}){
 if(ref===null||ref===undefined)return {state:'none'};
 const n=normalizeRecordRef(ref);if(!n.ok)return {state:'invalid'};
 const {sourceType,recordId}=n.value;const read=reads[sourceType];
 if(read?.ok!==true||!Array.isArray(read.records))return {state:'error'};
 const matches=read.records.filter(x=>x?.id===recordId);
 if(!matches.length)return {state:'missing'};
 if(matches.length!==1)return {state:'error'};
 const r=matches[0];if(!(sourceType==='MANUAL'?isComparableManualRun(r)&&dateOK(r.date):validGpsV2Summary(r)))return {state:'error'};
 return {state:'ready',ref:n.value,record:r,source:sourceType,sourceLabel:SOURCE[sourceType]};
}
const surfaceNames={paved:pair('舗装路','Paved road'),track:pair('競技場','Track'),treadmill:pair('トレッドミル','Treadmill'),soil:pair('土','Soil'),trail:pair('トレイル','Trail'),naturalGrass:pair('天然芝','Natural grass'),artificialTurf:pair('人工芝','Artificial turf'),sand:pair('砂','Sand')};
const dailyNames={heavy:pair('体が重い・だるい','Heavy or sluggish'),sleepy:pair('眠気がある','Sleepy'),focus:pair('集中しにくい','Difficulty concentrating'),motivation:pair('やる気が出にくい','Low motivation'),strain:pair('気持ちに余裕がない','Feeling strained'),other:pair('その他','Other'),none:pair('特にない','None in particular'),unsure:pair('よく分からない','Unsure')};
const feelingNames={'とても良い':pair('とても良い','Very good'),'良い':pair('良い','Good'),'ふつう':pair('ふつう','Usual'),'疲れ気味':pair('疲れ気味','Somewhat tired'),'良くない':pair('良くない','Not good')};
const stateLabel={none:pair('走行記録は未選択です。','No run selected.'),invalid:pair('記録の指定を確認できません。','The record selection is invalid.'),missing:pair('選んだ記録が見つかりません。','The selected record was not found.'),error:pair('保存された記録を読み取れません。','The saved record could not be verified.')};
function selectDay(ctx){
 if(!ctx.day)return {state:'none'};
 if(!dateOK(ctx.day))return {state:'invalid'};
 const d=readLifeEntries(ctx.conditions);
 if(d.status!=='complete')return {state:'error'};
 const a=ctx.conditions.entries.filter(x=>x.date===ctx.day);
 if(!a.length)return {state:'missing'};
 if(a.length!==1||!validEntry(a[0]))return {state:'error'};
 return {state:'ready',record:a[0],described:d.records.find(x=>x.date===ctx.day)};
}
function noteRows(ctx,topicId,run){
 // No global private notes unless the host explicitly supplies a note selection.
 if(!ctx.noteId)return {state:'none',rows:[]};
 if(ctx.notes?.ok!==true||!Array.isArray(ctx.notes.records))return {state:'error',rows:[]};
 const a=ctx.notes.records.filter(n=>n?.id===ctx.noteId);
 if(a.length!==1||!good(a[0].text)||a[0].topicId!==topicId)return {state:a.length?'invalid':'missing',rows:[]};
 const note=a[0];
 if((note.recordId||null)!==(run.source==='MANUAL'?run.ref.recordId:null)||!['none','ready'].includes(run.state)||run.source==='GPS_V2')return {state:'invalid',rows:[]};
 return {state:'ready',rows:[row(pair('メモの日付','Note date'),good(note.createdAt)?note.createdAt.slice(0,10):null),row(pair('選んだ以前のメモ','Selected earlier note'),note.text,true)]};
}
const PURPOSE_TOPICS=new Set(['goal-meaning','goal-choices','goal-enjoyment']);
export function selectedPurposeNote(id,snapshot,current,reads={}){
 if(!good(id)||snapshot?.canSave!==true||!Array.isArray(snapshot.notes)||!(current?.state==='none'||current?.state==='ready'&&current.source==='MANUAL'))return null;
 const found=snapshot.notes.filter(n=>n?.id===id);if(found.length!==1)return null;
 const n=found[0];if(!PURPOSE_TOPICS.has(n.topicId)||n.category!=='07'||!good(n.text)||n.text.length>500||!good(n.createdAt)||!dateOK(n.createdAt.slice(0,10))||!Number.isFinite(Date.parse(n.createdAt)))return null;
 const origin=n.recordId===undefined?null:explicitRun({sourceType:'MANUAL',recordId:n.recordId},reads);
 if(origin&&origin.state!=='ready')return null;
 return {id:n.id,date:n.createdAt.slice(0,10),text:n.text,topicId:n.topicId,runDate:origin?.record.date??null,updatedAt:n.updatedAt&&Number.isFinite(Date.parse(n.updatedAt))?n.updatedAt.slice(0,10):null};
}
export function projectEvidence(topicId,ctx={},regionId=null){
 const run=explicitRun(ctx.ref,ctx.reads); const r=run.record;const isManual=run.source==='MANUAL';const d=isManual?r?.draft||{}:{};
 const day=selectDay(ctx),rows=[];const actions=[];const put=(ja,en,v,userAuthored=false)=>rows.push(row(pair(ja,en),v,userAuthored));
 let distancePair=null;
 const runReady=run.state==='ready';const runLabel=runReady?run.sourceLabel:stateLabel[run.state];
 const runHref=runReady?(run.source==='GPS_V2'?'#/result?gps='+encodeURIComponent(run.ref.recordId):'#/result?'+encodeTypedRecordQuery(run.ref)):null;
 const facts=()=>{if(!runReady)return; const sec=isManual?r.durationSeconds:r.activeSeconds;put('距離','Distance',r.distanceKm.toFixed(2)+' km');put(isManual?'経過時間':'測定中の時間',isManual?'Elapsed time':'Active time',duration(sec));put('平均ペース','Average pace',pace(sec,r.distanceKm));};
 const fatigue=()=>{if(!runReady)return;const x=isManual?r:r.experience;put('運動前の回答','Before response',phase(x?.rofBefore));put('運動後の回答','After response',phase(x?.rofAfter));for(const [k,label,en] of [['before','前の回答時点','Before timing'],['after','後の回答時点','After timing']]){const evidence=isManual?(r.rofCorrections||[]).filter(x=>x.phase===k).at(-1)?.next||r.rofEvidence?.[k]:null;const v=evidence?.timeBasis;put(label,en,v==='RECALLED'?pair('後からの申告','Retrospective report'):v==='AT_ENTRY'?pair('入力時の申告','At entry'):null)}};
 const bodyNote=()=>{
  if(!runReady||ctx.revealPersonal!==true)return;
  const m=bodyInquiryModel({ref:run.ref,record:r,read:ctx.bodyRead??null});
  if(m.status==='NOT_REQUESTED'){put('身体の記述','Bodily observations',pair('確認中','Checking saved observations'));return;}
  if(!['ACTIVE','NO_ANSWER','RETRACTED'].includes(m.status)){put('身体の記述','Bodily observations',pair('記述を確認できません。未回答とは区別します。','Could not verify observations; this is not an unanswered response.'));return;}
  if(isManual)put('元の手入力の身体記述','Original manual bodily observation',m.original,true);
  else put('元の身体記述','Original bodily observation',pair('GPS記録に独立した身体観察欄はありません','GPS records have no separate bodily observation field'));
  const phases={UNSPECIFIED:pair('特定しない','Unspecified'),BEFORE:pair('走る前','Before running'),DURING:pair('走っている間','During running'),AFTER:pair('走った後','After running')};
  const bases={UNKNOWN:pair('時点は不明','Timing unknown'),AT_ENTRY:pair('入力時点の申告','Report at entry'),RECALLED:pair('過去を思い出した申告','Retrospective report')};
  if(m.status==='ACTIVE'){
   put('別に保存した後日追記','Separately saved later observation',m.posthoc,true);
   put('対象とした時点','Declared phase',phases[m.phase]);put('申告時点の扱い','Timing basis',bases[m.basis]);
   put('時点の限界','Timing limitation',pair('実際の発生時刻や入力との順序は証明できません','Actual occurrence time and order relative to entry cannot be established'));
  }else put('後日追記','Later observation',m.status==='RETRACTED'?pair('撤回済み','Withdrawn'):pair('未回答。異常なしという意味ではありません','Unanswered; this does not mean no symptoms'));
  actions.push({label:pair('身体の申告と出所を確認','Review bodily observations and origins'),href:'#/annotation?'+encodeTypedRecordQuery(run.ref)});
 };
 const life=()=>{if(day.state!=='ready'){put('選んだ生活の日付','Selected daily date',day.state==='none'?pair('日付は未選択','No date selected'):day.state==='missing'?pair('選んだ日付の生活記録なし','No daily record for chosen date'):stateLabel[day.state]);return;}const e=day.record,ds=day.described;put('生活記録の日付','Daily record date',e.date);const method={ 'time-in-bed':pair('就床から起床まで','Time in bed'),'self-reported':pair('本人申告の睡眠時間','Self-reported sleep duration'),'legacy-unknown':pair('記録方法が不明','Recording method unknown'),'not-recorded':pair('未記録','Not recorded')}[ds.source];put('時間の意味','Meaning of duration',method);put('時間','Duration',['time-in-bed','self-reported'].includes(ds.source)?duration(ds.minutes*60):null);if(e.sleepSource==='clock'){put('就床','Bedtime',e.bedTime);put('起床','Getting-up time',e.wakeTime)}put('起床時の調子','Feeling on waking',feelingNames[e.feeling]||null);if(e.dailyState){put('その日の回答','Daily responses',[0,1].map(i=>e.dailyState.choices.map(k=>dailyNames[k]?.[i]).filter(Boolean).join(' / ')));put('回答の記録時点','Response saved at',e.dailyState.recordedAt);}else put('その日の回答','Daily responses',null);if(good(e.memo))put('本人の生活メモ','Personal daily note',e.memo,true);actions.push({label:pair('選んだ日の生活記録へ','Open selected daily record'),href:'#/condition?date='+encodeURIComponent(e.date)});};
 const conditions=field=>{if(!runReady)return;if(ctx.conditionReads){const m=conditionInquiryModel({ref:run.ref,record:r,reads:ctx.conditionReads});if(m.status!=='READY'){put('後日申告','Later report',pair('読み取れません','Could not verify'));return;}const x=m.rows.find(x=>x.field===field);if(x&&x.status==='ACTIVE'){// Existing app adapter owns localized phase and value rendering; use the explicit detail action.
 put('後日申告','Later report',pair('確認できる申告があります。詳細画面で出所と時点を確認','A report is available; open its details to check origin and timing'));}else if(x?.status==='RETRACTED')put('後日申告','Later report',pair('撤回済み','Withdrawn'));else put('後日申告','Later report',pair('未回答','Unanswered'));}else put('後日申告','Later report',pair('未確認','Not yet checked'));actions.push({label:pair('条件の申告と出所を確認','Review condition reports and origins'),href:'#/annotation?'+encodeTypedRecordQuery(run.ref)});};
 switch(topicId){
 case 'running-effort':facts();break;
 case 'life-food':facts();if(runReady&&isManual&&numeric(d.temperatureC)!==null)put('本人が入力した気温','Manually entered temperature',numeric(d.temperatureC)+' °C');break;
 case 'distance-time-pace':facts();if(runReady)put('途中のペース','Segment pace',pair('この画面では未確認。実在する区間は結果で確認','Not checked here; review existing segments in results'));break;
 case 'felt-fatigue':fatigue();break;
 case 'saved-comparison':{
 const other=explicitRun(ctx.previousRef,ctx.reads);const m=comparisonInquiryModel({currentRef:run.ref||null,current:r||null,previousRef:other.ref||null,previous:other.record||null,explicit:!!ctx.previousRef,readable:other.state==='ready'});
 if(m.status==='READY'){distancePair=[m.previous,m.current].map(x=>({date:x.date,km:x.distanceKm}));const name={distance:pair('距離','Distance'),duration:pair('経過時間','Elapsed time'),pace:pair('平均ペース','Average pace'),rofBefore:pair('運動前の回答','Before response'),rofAfter:pair('運動後の回答','After response')};const fmt=v=>v==='未回答'?'Unanswered':v.replace('分/km','min/km').replace('分','min');for(const x of m.comparison.rows){rows.push(row(name[x.key],[x.first+' → '+x.second,fmt(x.first)+' → '+fmt(x.second)]));}actions.push({label:pair('選んだ2件の比較・参考値の条件','Review the chosen pair and reference eligibility'),href:runHref+'&view=compare&compare='+encodeURIComponent(other.ref.recordId)});}else put('比較','Comparison',pair('適格な2件を結果で選んでください','Choose two eligible records in results'));break;}
 case 'reference-reading':{
 if(runReady&&RUNNING_REGION_BY_ID[regionId]){const s=RUNNING_REGION_BY_ID[regionId];const snap=ctx.reference;const item=snap?.rows?.find(x=>x.regionId===regionId);const e=item?.evidence;const input=snap?.calculationInput;const matches=isManual&&r.draft?.activityGait==='RUNNING'&&r.draft?.runningFormat!=='RUN_WALK'&&snap?.activity==='RUNNING'&&snap.state==='REFERENCE_ONLY'&&input?.source==='saved-manual-run'&&input.recordId===r.id&&input.distanceKm===r.distanceKm&&input.durationSeconds===r.durationSeconds&&input.activityGait==='RUNNING'&&input.speedMps===r.distanceKm*1000/r.durationSeconds&&e?.speedMps===input.speedMps&&e.reference100===item.value&&item.value>=0&&typeof snap?.modelVersion==='string'&&!!snap.modelVersion&&typeof snap?.semanticVersion==='string'&&!!snap.semanticVersion&&snap?.recordRef?.recordId===run.ref.recordId&&snap.recordRef.sourceType===run.source&&e?.referenceSignature===s.referenceSignature&&e.metricId===s.metricId&&e.seriesId===s.seriesId&&e.sourceSha256===s.sourceSha256&&e.unit===s.unit&&e.activity==='RUNNING_PRIMARY'&&e.regionId===regionId&&e.modelVersion===snap.modelVersion&&e.semanticVersion===snap.semanticVersion&&item.calculationState==='CALCULATED'&&typeof item.value==='number'&&Number.isFinite(item.value);put('この走行の文献参考値','Literature reference for this run',matches?item.value.toFixed(1):pair('この画面では算出・照合できません。結果で確認','Not calculated or verified here; review results'));}break;}
 case 'slope-running':if(runReady){if(isManual){const c=readCourseDraft(d);if(c.status==='complete'){put('上りの割合','Uphill share',c.shares.up+'%');put('平坦の割合','Level share',c.shares.flat+'%');put('下りの割合','Downhill share',c.shares.down+'%');}else put('コース割合','Route shares',null);put('上りの勾配（%）','Uphill grade (%)',numeric(d.upGradePercent)===null?null:numeric(d.upGradePercent)+'%');put('下りの勾配（%）','Downhill grade (%)',numeric(d.downGradePercent)===null?null:numeric(d.downGradePercent)+'%');}else put('元の坂道申告','Original slope report',pair('GPS記録には申告欄なし','No such field in GPS summary'));conditions('gradeBundle');}break;
 case 'course-surface':if(runReady){if(isManual&&d.surfaceMode==='SINGLE')put('入力した路面','Entered surface',surfaceNames[d.primarySurface]||null);else if(isManual&&d.surfaceMode==='MIXED')for(const [key,label] of Object.entries(surfaceNames)){const v=numeric(d['surface'+key]);if(v!==null)rows.push(row(label,v+'%'));}else put('路面','Surface',!isManual?surfaceNames[r.experience?.surface]||null:null);conditions('surfaceBundle');}break;
 case 'course-weather':if(runReady){put('本人が入力した気温','Manually entered temperature',numeric(d.temperatureC)===null?null:numeric(d.temperatureC)+' °C');if(ctx.revealPersonal===true)put('環境メモ','Environment note',d.environmentNote||null,true);conditions('temperatureC');}break;
 case 'course-location':if(runReady){put('記録方法','Recording method',run.sourceLabel);put('場所','Location',pair('場所の分類は未確認','Location category not verified'));}break;
 case 'body-posture':case 'body-movement':case 'body-upper':case 'recovery-discomfort':bodyNote();break;
 case 'fatigue-reading':fatigue();break;
 case 'sleep-recovery':fatigue();if(ctx.dayKind==='life'||ctx.dayKind==null)life();else put('選んだ生活の日付','Selected daily date',pair('日付は未選択','No date selected'));break;
 case 'recovery-context':fatigue();if(ctx.dayKind!=='rest'){life();break;} // fall through to rest record
 case 'life-daily':if(ctx.dayKind!=='rest'){life();break;}
 case 'recovery-rest':{
 if(!ctx.day)put('休養の日付','Rest date',null);else if(!dateOK(ctx.day)||ctx.rests?.ok!==true||!Array.isArray(ctx.rests.records))put('休養記録','Rest record',pair('読み取れません','Could not verify'));else{const a=ctx.rests.records.filter(x=>x.date===ctx.day);put('本人が選んだ日付','Chosen date',ctx.day);if(a.length===1&&validRestDay(a[0])){put('休養申告','Rest declaration',pair('本人による申告。走らなかったことの計測ではありません','Personal declaration, not a measurement of whether running occurred'));put('休養メモ','Rest note',a[0].memo||null,true);put('休養日の身体記述','Rest-day body note',a[0].bodyObservation||null,true);put('休養日の環境メモ','Rest-day environment note',a[0].environmentNote||null,true);}else put('休養申告','Rest declaration',a.length?pair('読み取れません','Could not verify'):pair('休養記録なし。休んだかは不明','No rest record; whether you rested is unknown'));}break;}
 case 'practice-during':if(runReady&&run.source==='GPS_V2'){const detail=ctx.gpsDetail;if(ctx.revealPersonal===true&&detail&&validGpsV2Pair(r,detail)){put('保存された目印','Saved markers',String(detail.flags.length));for(const f of detail.flags.slice().sort((a,b)=>a.t-b.t)){put('目印の距離','Marker distance',f.km.toFixed(2)+' km');if(good(f.note))put('目印のメモ','Marker note',f.note,true);}}else put('フラッグ','Flags',pair('詳細未確認。保存された詳細は結果で確認','Details not verified; review saved details in results'));}break;
 case 'goal-meaning':{
  facts();if(ctx.goalNoteId){const prior=selectedPurposeNote(ctx.goalNoteId,ctx.goalNotes,run,ctx.reads);if(prior){put('選んだ目的のメモの日付','Selected purpose note date',prior.date);if(prior.updatedAt)put('メモの修正日','Note edited on',prior.updatedAt);put('メモに関連する走行','Run linked to note',prior.runDate||pair('単独メモ','Standalone note'));put('選んだ目的のメモ','Selected purpose note',prior.text,true);}else put('選んだ目的のメモ','Selected purpose note',pair('確認できません。選び直してください。','Could not verify; choose again.'));}break;}
 case 'goal-choices':facts();if(runReady)put('目標','Target',pair('保存された目標はこの画面では未確認','A saved target is not verified here'));break;
 case 'personal-record-use':facts();fatigue();break;
 }
 if(ctx.noteId){const n=noteRows(ctx,topicId,run);rows.push(...n.rows);if(ctx.noteId&&n.state!=='ready')put('選んだメモ','Selected note',stateLabel[n.state]);}
 if(runHref)actions.push({label:pair('選んだ走行の結果を確認','Review selected run'),href:runHref});
 return {state:run.state,sourceLabel:runLabel,rows,actions,...(distancePair?{distancePair}:{}),canWrite:run.state==='none'||runReady&&isManual,recordRef:run.ref||null};
}
