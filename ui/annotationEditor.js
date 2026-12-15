/** Optional post-hoc field editor, always separate from original measurements. */
import {activityDuration} from './activityDisplay.js';
import {normalizeRecordRef,resolveRecord,encodeTypedRecordQuery} from './recordRef.js';
import {openAnnotationStore,appendAnnotation,findAnnotationByRequestId} from './annotationStore.js';
import {readEffectiveAnnotation} from './annotationReadModel.js';
import {validateAnnotationPayload,digestAnnotationInput} from './annotationSchema.js';
import {EDIT_FIELDS,SURFACES,GRADE,SURFACE_MODE,FORMAT,esc,parsePostHocPayload,originalFieldValue,postHocValue,makePostHocRequest} from './annotationEditorCore.js';
// Only parser errors are localized here. User-entered text bypasses this lookup.
const entryErrors=Object.freeze({
  "未定義の補完項目です": "This field is unavailable.",
  "気温は−50〜60℃の数値で入力してください": "Enter a temperature from −50 to 60 °C.",
  "疲労感は0〜10の整数で入力してください": "Enter a whole number from 0 to 10 for fatigue.",
  "歩数は0以上の整数、取得方法も選択してください": "Enter a whole number of steps (0 or more) and choose the source.",
  "上り・下りの割合は0〜100%、合計100%以下です": "Use 0–100% for uphill and downhill. Their total cannot exceed 100%.",
  "傾斜は0〜100%で入力してください": "Enter a gradient from 0 to 100%.",
  "区間は1〜5個です": "Use 1 to 5 segments.",
  "区間ごとに割合と坂の向きを選択してください": "Choose a percentage and slope direction for each segment.",
  "区間の傾斜は0〜100%で入力してください": "Enter a gradient from 0 to 100% for each segment.",
  "区間の路面指定が不正です": "Check the surface for this segment.",
  "区間割合の合計は100%です": "Segment percentages must add up to 100%.",
  "坂道の入力方式を選択してください": "Choose how to enter slopes.",
  "路面を1つ選んでください": "Choose one surface.",
  "路面割合は0〜100%の数値です": "Enter surface percentages from 0 to 100%.",
  "複数路面は2種類以上、割合合計100%です": "Choose at least two surfaces with percentages adding up to 100%.",
  "路面の入力方式を選択してください": "Choose how to enter surfaces.",
  "走り方を選んでください": "Choose a running pattern.",
  "走った区間は元の総距離・総時間より短い値を入力してください": "Running distance and time must each be less than the original totals.",
  "この項目を補完できません": "A later report is unavailable for this field."
});
function entryMessage(reason){
 const length=/^内容を1〜(\d+)字で入力してください$/.exec(reason);
 return length?`Enter between 1 and ${length[1]} characters.`:(entryErrors[reason]||reason);
}
const err=(code,reason)=>({ok:false,code,reason});
export function parseEditorLink(hash){
 if(typeof hash!=='string'||!hash.startsWith('#/annotation?'))return err('BAD_REF','後日補完のリンク形式が正しくありません');
 const raw=hash.slice('#/annotation?'.length);
 if(/%(?![0-9A-F]{2})/i.test(raw)||raw.includes('#'))return err('BAD_REF','リンクの文字列が不正です');
 const q=new URLSearchParams(raw);
 if([...q.keys()].some(key=>!['record','source'].includes(key))||q.getAll('source').length!==1||q.getAll('record').length!==1)return err('BAD_REF','記録の指定を1件に限定してください');
 const source={manual:'MANUAL','gps-v2':'GPS_V2'}[q.get('source')];
 return normalizeRecordRef({sourceType:source,recordId:q.get('record')});
}
const opts=(items,sel)=>Object.entries(items).map(([k,v])=>`<option value="${esc(k)}" ${k===sel?'selected':''}>${esc(v)}</option>`).join('');
const field=(name,label,type='text',value='',extra='')=>`<label class="ax-field"><span>${esc(label)}</span><input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const selector=(name,label,items,current)=>`<label class="ax-field"><span>${esc(label)}</span><select name="${name}" data-ax-mode="${name}">${opts(items,current)}</select></label>`;
// Native radio groups keep the full option text readable at enlarged text sizes.
const contextChoices=(name,label,items,current)=>`<fieldset class="ax-h8-choices" data-inquiry-localized><legend>${esc(label)}</legend><div class="ax-h8-options">${Object.entries(items).map(([key,text])=>`<label class="ax-h8-choice"><input type="radio" name="${name}" value="${esc(key)}" data-ax-mode="${name}" ${key===current?'checked':''}><span>${esc(text)}</span></label>`).join('')}</div></fieldset>`;
const textField=(name,label,max,value='')=>`<label class="ax-field"><span>${esc(label)}</span><textarea name="${name}" maxlength="${max}" rows="3">${esc(value)}</textarea></label>`;
const NUM=(name,label,val='',max='100',min='0')=>field(name,label,'number',val,`inputmode="decimal" min="${min}" max="${max}" step="any"`);
function editForm(fieldKey,d={}){
 const x=k=>d[k]??'';
 if(['bodyObservation','shoeName','memo','environmentNote','courseName'].includes(fieldKey))return textField('text','後日の申告内容',fieldKey==='shoeName'||fieldKey==='courseName'?100:500,x('text'));
 if(fieldKey==='temperatureC')return NUM('celsius','気温（℃）',x('celsius'),'60','-50');
 if(fieldKey==='rofBefore'||fieldKey==='rofAfter')return field('score','疲労感（本人の申告、0も有効）','number',x('score'),'min="0" max="10" step="1" inputmode="numeric"');
 if(fieldKey==='stepsBundle')return NUM('steps','歩数（0歩も明示回答）',x('steps'),'10000000')+selector('stepsProvenance','歩数の取得方法',{UNKNOWN:'不明',DEVICE_MEASURED:'端末・時計で計測',ESTIMATED:'本人が手入力した概数'},x('stepsProvenance')||'UNKNOWN');
 if(fieldKey==='gradeBundle'){
  const mode=x('gradeMode')||'UNKNOWN';
  if(mode==='SUMMARY')return selector('gradeMode','坂道の入力方法',GRADE,mode)+'<div class="ax-group">'+NUM('upPercent','上りの割合（%）',x('upPercent'))+NUM('downPercent','下りの割合（%）',x('downPercent'))+NUM('upGradePercent','上りの傾斜（%・任意）',x('upGradePercent'))+NUM('downGradePercent','下りの傾斜（%・任意）',x('downGradePercent'))+'</div><p>上り・下りの割合の合計は100%以下。残りは平坦として本人が申告した条件です。</p>';
  if(mode==='SECTIONS'){
   const n=Number(x('sectionCount'))||1;
   return selector('gradeMode','坂道の入力方法',GRADE,mode)+selector('sectionCount','区間数',{1:'1区間',2:'2区間',3:'3区間',4:'4区間',5:'5区間'},String(n))+Array.from({length:n},(_,i)=>'<fieldset class="ax-section"><legend>区間 '+(i+1)+'</legend>'+NUM('share'+i,'全距離に対する割合（%）',x('share'+i))+selector('direction'+i,'坂道の向き',{UNKNOWN:'不明',FLAT:'平坦',UPHILL:'上り',DOWNHILL:'下り'},x('direction'+i)||'UNKNOWN')+NUM('grade'+i,'傾斜（%・任意）',x('grade'+i))+selector('surface'+i,'路面（任意）',{UNKNOWN:'不明',...SURFACES},x('surface'+i)||'UNKNOWN')+'</fieldset>').join('')+'<p>区間の割合の合計は100%にしてください。</p>';
  }
  return selector('gradeMode','坂道の入力方法',GRADE,mode);
 }
 if(fieldKey==='surfaceBundle'){
  const mode=x('surfaceMode')||'UNKNOWN';
  if(mode==='SINGLE')return selector('surfaceMode','路面の入力方法',SURFACE_MODE,mode)+selector('primarySurface','路面を選択',SURFACES,x('primarySurface'));
  if(mode==='MIXED')return selector('surfaceMode','路面の入力方法',SURFACE_MODE,mode)+'<div class="ax-group">'+Object.entries(SURFACES).map(([k,label])=>NUM('surf_'+k,label+'の割合（%）',x('surf_'+k))).join('')+'</div><p>2種類以上の路面を選び、割合合計を100%にしてください。</p>';
  return selector('surfaceMode','路面の入力方法',SURFACE_MODE,mode);
 }
 if(fieldKey==='runWalkBundle'){
  const mode=x('runningFormat')||'UNKNOWN';
  return selector('runningFormat','走行・歩行の区分',FORMAT,mode)+(mode==='RUN_WALK'?'<div class="ax-group">'+NUM('runWalkRunningDistanceKm','走った区間の距離（km）',x('runWalkRunningDistanceKm'),'10000','0.01')+NUM('runWalkRunningDurationMinutes','走った区間の時間（分）',x('runWalkRunningDurationMinutes'),'100000','0.01')+'</div><p>元の総距離・総時間を超える区間を追加しません。科学計算への再適用は行いません。</p>':'');
 }
 return '<p role="alert">この項目の入力画面を準備できません。</p>';
}
/** Translate an existing later-report payload into editable controls; preserve 0 and source metadata. */
export function draftFromLaterReport(event){
 const p=event?.payload;if(!p)return {};
 const d={...p};
 if(Array.isArray(p.sections)){d.sectionCount=String(p.sections.length);p.sections.forEach((r,i)=>{d['share'+i]=r.sharePercent;d['direction'+i]=r.direction;d['grade'+i]=r.gradePercent??'';d['surface'+i]=r.surface??'UNKNOWN'});}
 if(p.shares)for(const [key,value] of Object.entries(p.shares))d['surf_'+key]=value;
 return d;
}
const EDIT_GROUPS=[['身体・メモ','Body & notes',['bodyObservation','shoeName','memo','rofBefore','rofAfter']],['コース・環境','Course & environment',['courseName','gradeBundle','surfaceBundle','temperatureC','environmentNote']],['走り方・歩数','Activity & steps',['runWalkBundle','stepsBundle']]];
const groupOptions=(fields,english)=>EDIT_GROUPS.map(([ja,en,keys])=>{const rows=keys.map(key=>fields.find(([k])=>k===key)).filter(Boolean);return rows.length?`<optgroup label="${esc(english?en:ja)}">${rows.map(([k,label])=>`<option value="${k}">${esc(label)}</option>`).join('')}</optgroup>`:''}).join('');
function dataOf(form){return Object.fromEntries(new FormData(form));}
const labels=Object.fromEntries(EDIT_FIELDS);
const sourceLabel={MANUAL:'手入力',GPS_V2:'GPS計測'};
export function editorLink(ref){return '#/annotation?'+encodeTypedRecordQuery(ref)}
/** A single request is reused after an ambiguous outcome, never a new generated ID. */
export async function commitPostHocRequest(q,{openStore=openAnnotationStore,append=appendAnnotation,byRequest=findAnnotationByRequestId,read=readEffectiveAnnotation,resolveParent=resolveRecord}={}){
 if(!EDIT_FIELDS.some(([k])=>k===q?.fieldKey))return err('BAD_FIELD','未定義の補完項目です');
 const nr=normalizeRecordRef(q?.recordRef);if(!nr.ok)return nr;
 const parent=await resolveParent(nr.value);if(!parent?.ok)return err('UNREADABLE_PARENT','元の保存済み走行を再確認できません');
 const checked=q.operation==='RETRACT'?{ok:true}:validateAnnotationPayload(q.fieldKey,q.payload,{ref:nr.value,record:parent.value.record});
 if(!checked.ok)return checked;
 const store=await openStore();if(!store.ok)return store;
 const db=store.value.db;
 try{
  let written=await append(db,q,resolveParent);
  if(!written.ok){
   if(['HEAD_CONFLICT','REQUEST_CONFLICT','BAD_EVENT','BAD_VALUE','ORPHANED','NOT_FOUND'].includes(written.code))return written;
   const found=await byRequest(db,q.clientRequestId);if(!found.ok)return found;
   const value=found.value;
   if(!value)return written;
   const digest=await digestAnnotationInput(q);
   if(value.eventId!==q.eventId||value.requestDigest!==digest||value.recordRef.sourceType!==nr.value.sourceType||value.recordRef.recordId!==nr.value.recordId)return err('REQUEST_CONFLICT','前回の操作に異なる内容が保存されています');
  }
  const current=await read(db,nr.value,q.fieldKey,resolveParent);
  if(!current.ok)return current;
  if(current.value.latest?.eventId!==q.eventId||current.value.status!==(q.operation==='RETRACT'?'RETRACTED':'ACTIVE'))return err('HEAD_CONFLICT','別の操作が先に記録を更新しました。再読込してください');
  return {ok:true,value:current.value};
 }catch{return err('WRITE_FAILED','追記の保存を確認できません。新しく保存せず、前回の保存結果を確認してください')}
 finally{try{db.close()}catch{}}
}
export async function inspectPostHoc(ref,fieldKey,{openStore=openAnnotationStore,read=readEffectiveAnnotation,resolveParent=resolveRecord}={}){
 const store=await openStore();if(!store.ok)return store;
 try{return await read(store.value.db,ref,fieldKey,resolveParent)}catch{return err('READ_FAILED','追記の読み取りに失敗しました')}
 finally{try{store.value.db.close()}catch{}}
}
/** Read-only status of the exact record; never substitute unavailable for no answer. */
export async function inspectPostHocFields(ref,services={}){
 const nr=normalizeRecordRef(ref);if(!nr.ok)return {complete:false,active:0,fields:{}};
 const keys=EDIT_FIELDS.filter(([k])=>!(nr.value.sourceType==='MANUAL'&&['rofBefore','rofAfter'].includes(k))).map(([k])=>k);
 const out={complete:false,active:0,fields:{}};
 let db;try{const store=await (services.openStore||openAnnotationStore)();if(!store?.ok)return out;db=store.value.db;
  const read=services.read||readEffectiveAnnotation,resolve=services.resolveParent||resolveRecord;
  for(const key of keys){try{const result=await read(db,nr.value,key,resolve);out.fields[key]=result?.ok&&['ACTIVE','RETRACTED','NO_ANSWER'].includes(result.value.status)?result.value.status:'UNAVAILABLE';}catch{out.fields[key]='UNAVAILABLE';}}
  out.active=Object.values(out.fields).filter(x=>x==='ACTIVE').length;out.complete=keys.every(k=>out.fields[k]!=='UNAVAILABLE');return out;
 }catch{return out}finally{try{db?.close()}catch{}}
}
/** No automatic fallback to a different date or the most recent record. */
const editorGuards=new WeakMap();
/** The app owns route changes; the editor owns transient input and confirmation. */
export function annotationHasUnsaved(root){return Boolean(root&&editorGuards.get(root)?.unsaved());}
export function annotationCanLeave(root,destination,{preflight=false}={}){
 const guard=root&&editorGuards.get(root);return guard?guard.leave(destination,preflight):true;
}
export async function mountAnnotationEditor(root,hash,services={}){
 if(!root)return;
 editorGuards.delete(root);
 const parsed=parseEditorLink(hash);
 const style='<link rel="stylesheet" href="./ui/annotationEditor.css?v=20261215.rc15">';
 if(!parsed.ok){
  const en=document.documentElement.lang==='en';
  root.innerHTML=style+`<section class="ax-page gd-return rl-recover" data-inquiry-localized>
    <h1>${en?'Edit or add record details':'記録の修正・追記'}</h1>
    <div role="alert"><strong>${en?'This link cannot open a record.':'このリンクから記録を開けません'}</strong>
    <p>${en?'Choose the activity in History and open it again. No changes were saved.':'履歴で対象の活動を選び直してください。記録は変更されていません。'}</p></div>
    <a href="#/history">${en?'Choose from history':'履歴から選び直す'}</a></section>`;return;
 }
 const ref=parsed.value,record=await (services.resolveParent||resolveRecord)(ref);
 if(!root.isConnected)return;
 if(!record.ok){root.innerHTML=style+'<section class="ax-page gd-return"><h1>'+(document.documentElement.lang==='en'?'Edit or add record details':'記録の修正・追記')+'</h1><p role="alert">'+esc(record.reason)+'</p><a href="#/history">履歴へ戻る</a></section>';return;}
 const parent=record.value.record,fields=EDIT_FIELDS.filter(([k])=>!(ref.sourceType==='MANUAL'&&['rofBefore','rofAfter'].includes(k)));
 const originalRoute=ref.sourceType==='MANUAL'?'#/result?record='+encodeURIComponent(ref.recordId):ref.sourceType==='GPS_V2'?'#/result?gps='+encodeURIComponent(ref.recordId):'#/history';
 const state={dirty:false,fieldKey:'',outcome:null,notice:'',error:'',busy:false,pending:null,token:0,rawDraft:{},declaredPhase:'UNSPECIFIED',timeBasis:'UNKNOWN'};
 const english=document.documentElement.lang==='en';
 // Restrict generated label translations to structured fields. Keep notes verbatim.
 const reportLabel=(field,text)=>{
  if(english&&field==='temperatureC')return text.replace('（本人入力）',' (entered by you)');
  if(english&&['surfaceBundle','gradeBundle','runWalkBundle'].includes(field)){
   const labels={
    '単一路面':'Single surface','複数路面の割合':'Surface shares','複数路面':'Mixed surfaces','種類は未入力':'Type not entered',
    '舗装路':'Paved road','陸上トラック':'Track','トレッドミル':'Treadmill','締まった土道':'Firm dirt','不整地トレイル':'Trail',
    '天然芝':'Grass','人工芝':'Artificial turf','砂地':'Sand','割合は未入力':'Shares not entered',
    'ほぼ平坦':'Mostly flat','上り・下りの割合':'Uphill and downhill shares','区間ごとの割合':'Shares by section',
    '坂あり':'Hilly','上り傾斜':'Uphill grade ','下り傾斜':'Downhill grade ','上り':'Uphill ','下り':'Downhill ',
    '区間別':'By section','区間の数値は未入力':'Section values not entered','区間':'Section ','傾斜':'Grade ',
    '連続した走行':'Continuous running','走行と歩行の組み合わせ':'Run / walk','走った区間':'Running part',
    '走行':'Run ','距離未入力':'No distance','時間未入力':'No time','分':' min','未入力':'Not entered','不明':'Unknown','／':' / ','・':' · '
   };
   if(!text.startsWith('記録時')&&!text.includes('GPS')&&text!=='回答なし')
    return text.replace(new RegExp(Object.keys(labels).join('|'),'g'),key=>labels[key]);
  }
  if(field!=='stepsBundle')return text;
  const sources=english?{DEVICE_MEASURED:'Device measured',ESTIMATED:'Estimated',UNKNOWN:'Unknown'}:
   {DEVICE_MEASURED:'端末計測',ESTIMATED:'概数',UNKNOWN:'出所不明'};
  return text.replace(/歩（(DEVICE_MEASURED|ESTIMATED|UNKNOWN|出所不明)）$/,(_,key)=>
   english?' steps ('+(sources[key]||sources.UNKNOWN)+')':'歩（'+(sources[key]||sources.UNKNOWN)+'）');
 };
 const distance=Number.isFinite(parent.distanceKm)?parent.distanceKm.toFixed(2):'—';
 const course=ref.sourceType==='MANUAL'&&typeof parent.draft?.courseName==='string'?parent.draft.courseName.trim():typeof parent.courseName==='string'?parent.courseName.trim():'';
 const dateLabel=/^\d{4}-\d{2}-\d{2}$/.test(parent.date||'')?new Date(parent.date+'T00:00:00Z').toLocaleDateString(english?'en-US':'ja-JP',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}):String(parent.date??'—');
 const phaseLabels=english?{UNSPECIFIED:'Not specified',BEFORE:'Before activity',DURING:'During activity',AFTER:'After activity'}:{UNSPECIFIED:'特定しない',BEFORE:'走る前',DURING:'走っている間',AFTER:'走った後'};
 const basisLabels=english?{RECALLED:'Recalling an earlier experience',AT_ENTRY:'Reporting how I feel now',UNKNOWN:'Not sure'}:{RECALLED:'以前の経験を思い出した',AT_ENTRY:'いまの感覚を申告した',UNKNOWN:'分からない'};
 const contextSummary=()=>`<span class="ax-h11-context-title">${english?'Timing of your report':'申告の時点'}</span><span class="ax-h11-context-line"><span>${english?'Experience':'経験した時点'}</span><strong data-ax-phase-summary>${esc(phaseLabels[state.declaredPhase]||phaseLabels.UNSPECIFIED)}</strong></span><span class="ax-h11-context-line"><span>${english?'Basis':'申告の根拠'}</span><strong data-ax-basis-summary>${esc(basisLabels[state.timeBasis]||basisLabels.UNKNOWN)}</strong></span><span class="ax-h11-context-hint">${english?'Review or change':'確認・変更する'}</span>`;
 let contextOpen=false;
 const seconds=ref.sourceType==='GPS_V2'?parent.activeSeconds:parent.durationSeconds;
 const duration=activityDuration(Number.isFinite(seconds)?seconds:null);
 const backHref=typeof services.historyOrigin==='string'&&/^#\/history(?:\?|$)/.test(services.historyOrigin)?services.historyOrigin:originalRoute;
 const backIcon='<svg class="ax-back-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6"/></svg>';
 const base=()=>`<div class="ax-page" data-ax-editor><header class="ax-header"><a href="${esc(backHref)}" class="ax-back" data-ax-detail-back>${backIcon}<span class="ax-back-label" data-inquiry-localized>${backHref.startsWith('#/history')?(english?'Back to record details':'記録詳細へ'):(english?'Back to results':'結果へ戻る')}</span></a><button type="button" class="ax-back ax-h4-back" data-ax-back-items hidden>${backIcon}<span class="ax-back-label" data-inquiry-localized>${english?'Back to fields':'項目一覧へ'}</span></button><div class="ax-heading"><h1 data-ax-item-heading tabindex="-1">記録の修正・追記</h1></div></header>
 <section class="ax-card ax-record" aria-label="対象の記録"><div class="ax-record-top"><time datetime="${esc(parent.date)}">${esc(dateLabel)}</time><span class="ax-source">${esc(sourceLabel[ref.sourceType])}</span></div>${course?`<p class="ax-h11-course" data-user-authored>${esc(course)}</p>`:''}<dl><div><dt>距離</dt><dd><strong>${distance}</strong><small> km</small></dd></div><div><dt>${ref.sourceType==='GPS_V2'?'GPS計測時間':'経過時間'}</dt><dd><strong>${duration}</strong></dd></div></dl><details class="ax-h10-boundary"><summary data-inquiry-localized>${english?'How later reports are stored':'後日の申告と元の記録について'}</summary><p class="ax-boundary" data-inquiry-localized>${english?'Original records, including distance and time, are kept. Later reports are saved separately and do not affect reference values or past comparisons.':'元の記録（距離・時間など）は保持し、後日の申告は別に保存します。参考値・過去比較には反映しません。'}</p></details></section>
 <section class="ax-h4-picker" data-ax-picker><h2>修正・追記する項目</h2>${EDIT_GROUPS.map(([ja,en,keys],i)=>{const rows=keys.map(key=>fields.find(([k])=>k===key)).filter(Boolean);return `<div class="ax-h4-group"><h3 data-inquiry-localized>${english?en:ja}</h3><div class="ax-h4-rows">${rows.map(([key,label])=>`<button class="ax-h4-row" type="button" data-ax-field="${key}"><span>${esc(label)}<small class="ax-h10-saved" data-ax-field-status="${key}" data-inquiry-localized></small></span><span aria-hidden="true">›</span></button>`).join('')}</div></div>`}).join('')}${ref.sourceType==='MANUAL'?`<div class="ax-h11-fatigue"><h3 data-inquiry-localized>${english?'Correction in results':'結果画面で訂正'}</h3><a class="ax-h4-row" href="#/result?record=${encodeURIComponent(ref.recordId)}&view=fatigue"><span><span>疲労感の訂正</span><small class="ax-h8-sub" data-inquiry-localized>${english?'Open the fatigue tab in results':'結果の疲労感タブを開く'}</small></span><span aria-hidden="true">›</span></a></div>`:''}</section>
 <section class="ax-h4-edit" data-ax-edit hidden><div data-ax-content></div></section>
 ${backHref!==originalRoute?`<footer class="ax-footer"><a href="${originalRoute}">元の記録を確認する</a></footer>`:''}</div>`;
 root.innerHTML=style+base();
 // Keyboard-only disclosure close must not strand focus inside a collapsed block.
 root.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||event.defaultPrevented)return;
  const detail=event.target.closest('details');
  if(detail?.open){event.preventDefault();detail.open=false;detail.querySelector('summary')?.focus({preventScroll:true});}
 });

 const content=root.querySelector('[data-ax-content]');
 const picker=root.querySelector('[data-ax-picker]'),edit=root.querySelector('[data-ax-edit]'),heading=root.querySelector('[data-ax-item-heading]');
 let pickerStatusToken=0;
 async function refreshPickerStatus(){const token=++pickerStatusToken;const summary=await inspectPostHocFields(ref,services);if(token!==pickerStatusToken||!root.isConnected)return;
  for(const node of picker.querySelectorAll('[data-ax-field-status]')){const status=summary.fields[node.dataset.axFieldStatus];node.textContent=status==='ACTIVE'?(english?'Saved later report':'後日申告あり'):status==='RETRACTED'?(english?'Withdrawn report':'撤回済み'):status==='NO_ANSWER'?'':(english?'Unable to check':'確認不可');}
 }
 void refreshPickerStatus();
 function statusBlock(){
  const a=state.outcome;
  if(!a)return '<p role="status">この項目の追記情報を読み込んでいます…</p>';
  if(!a.ok)return '<p role="alert">後から追加した情報を読み取れません。未回答とは異なる状態です。保存を停止しました。</p>';
  const s=a.value.status;
  if(s==='ORPHANED')return '<p role="alert">原本を確認できない追記です。別の走行へ移しません。</p>';
  if(s==='NO_ANSWER')return '<p>この項目には、まだ後日の申告がありません。</p>';
  if(s==='RETRACTED')return '<p>前の後日申告は取り消されました。過去の履歴として残っています。</p>';
  if(s==='ACTIVE'){
   const event=a.value.latest;
   const phase=phaseLabels[event.declaredPhase]||(english?'Unknown':'不明');
   const basis=(english?{RECALLED:'Recalled experience',AT_ENTRY:'Sensation at entry',UNKNOWN:'Unknown'}:{RECALLED:'後から思い出して申告',AT_ENTRY:'入力時点の感覚',UNKNOWN:'不明'})[event.timeBasis]||(english?'Unknown':'不明');
   return '<p><strong'+('text' in event.payload?' data-user-authored':'')+'>'+esc(reportLabel(state.fieldKey,postHocValue(state.fieldKey,event.payload)))+'</strong></p><details class="ax-posthoc-meta" data-inquiry-localized><summary>'+(english?'Report time and source':'申告時点・出所')+'</summary><p>'+(english?'Experience time: ':'対象時点：')+esc(phase)+(english?' / Report basis: ':'／申告時点の扱い：')+esc(basis)+'</p><p>'+(english?'Entry timestamp: ':'入力操作時刻：')+esc(event.enteredAt)+'</p><small>'+(english?'The device timestamp is not a direct measurement of when the experience occurred.':'端末の時刻は体験の発生時刻の実測ではありません。')+'</small></details>';
  }
  return '<p role="alert">追記の状態を確認できません。</p>';
 }
 function renderContent(){
  if(!state.fieldKey){content.innerHTML='<p class="ax-no-field" role="status">項目を選ぶと、記録時の情報と入力欄が表示されます。</p>';return;}
  const a=state.outcome,editable=a?.ok&&['ACTIVE','RETRACTED','NO_ANSWER'].includes(a.value.status);
  // The model's original-value prefix denotes actual recorded content, not an absence label.
  // Determine provenance before removing it, so a user's identical phrase is never translated.
  const rawOriginal=originalFieldValue(ref,parent,state.fieldKey,english?'en':'ja');
  const originalText=['bodyObservation','shoeName','memo','environmentNote','courseName'].includes(state.fieldKey)&&rawOriginal.startsWith('記録時：');
  const originalLabels={'記録時の申告なし':'No report at the time of recording.','記録時は未入力':'Not entered at the time of recording.','GPSで取得・保存した値にはこの申告欄がありません':'The original GPS record does not include this report field.','元記録を読み取れません':'The original record could not be read.','未回答':'Not answered','回答なし':'No report'};
  const orig=originalText?rawOriginal.slice('記録時：'.length):english&&Object.hasOwn(originalLabels,rawOriginal)?originalLabels[rawOriginal]:reportLabel(state.fieldKey,rawOriginal.replace(/^記録時：/,''));
  const originalDetails=['rofBefore','rofAfter'].includes(state.fieldKey)&&ref.sourceType==='GPS_V2'?'本人の主観は元GPSの計測値ではありません。':'';
  content.innerHTML=`<div class="ax-compare"><div><small>記録時の情報</small>${orig.length>120?`<details class="ax-h10-original"><summary data-inquiry-localized>${english?'Read original details':'元の内容を確認'}</summary><p ${originalText?'data-user-authored':''}>${esc(orig)}</p></details>`:`<p ${originalText?'data-user-authored':''}>${esc(orig)}</p>`}</div><div><small data-inquiry-localized>${english?'Later report (separate from original)':'後日の申告（原本とは別）'}</small>${a?.ok&&a.value.status==='ACTIVE'?`<details class="ax-h5-previous"><summary data-inquiry-localized>${english?'View saved content and timing':'保存済みの内容・申告時点'}</summary>${statusBlock()}</details>`:statusBlock()}</div></div>
  <div class="ax-history">${a?.ok&&a.value.previous?.length?`<details><summary data-inquiry-localized>${english?'Later-report history ('+a.value.previous.length+')':'過去の追記・訂正・撤回履歴 '+a.value.previous.length+'件'}</summary><ul>${a.value.previous.map(e=>`<li><span data-inquiry-localized>${esc(e.enteredAt)} — ${esc((english?{ADD:'Added',CORRECT:'Corrected',RETRACT:'Withdrawn'}:{ADD:'追加',CORRECT:'訂正',RETRACT:'撤回'})[e.operation]||e.operation)}${english?': ':'：'}</span><span ${e.payload&&'text' in e.payload?'data-user-authored':''}>${esc(english&&!e.payload?'No report':reportLabel(state.fieldKey,postHocValue(state.fieldKey,e.payload)))}</span></li>`).join('')}</ul></details>`:''}</div>
  ${editable?`<form data-ax-form novalidate><fieldset ${state.busy?'disabled':''}><legend class="ax-h5-legend" data-inquiry-localized>${english?'Edit or add details':'修正・追記する内容'}</legend><div class="ax-editor-fields">${editForm(state.fieldKey,state.rawDraft)}</div>${state.error?`<p tabindex="-1" role="alert" class="ax-error">${esc(state.error)}</p>`:''}<details class="ax-h11-context" data-ax-context ${contextOpen?'open':''}><summary data-inquiry-localized>${contextSummary()}</summary><div class="ax-h6-context">${contextChoices('declaredPhase',english?'When did the experience happen?':'いつの経験ですか？',phaseLabels,state.declaredPhase)}${contextChoices('timeBasis',english?'What is this report based on?':'何に基づく申告ですか？',basisLabels,state.timeBasis)}</div></details><p class="ax-caution" data-inquiry-localized>${english?'Original records are unchanged. Later reports do not affect reference values or comparisons. Entry time is not the time of the experience.':'元の記録は変更せず、参考値・過去比較にも反映しません。入力時刻と体験の発生時刻は異なります。'}</p><p class="ax-h6-dirty" data-ax-dirty role="status" data-inquiry-localized ${state.dirty?'':'hidden'}>${english?'Unsaved changes':'未保存の変更があります'}</p><div class="ax-buttons"><button type="submit" data-ax-save ${state.busy||state.pending?'disabled':''}>${a.value.status==='ACTIVE'?'修正して保存':'追記して保存'}</button></div>${a.value.status==='ACTIVE'?`<details class="ax-h4-retract"><summary data-inquiry-localized>${english?'Withdraw saved report':'保存済みの申告を撤回する'}</summary><button type="button" data-ax-retract ${state.busy||state.pending?'disabled':''}>以前の申告を取り消す</button></details>`:''}</fieldset></form>`:''}
  ${state.pending?'<div class="ax-retry"><p>保存が完了したか確認できません。元の記録は変更されていません。重複を避けるため、この操作の状態を再確認します。</p><button type="button" data-ax-retry>同じ操作を再確認・再試行</button></div>':''}
  <div data-ax-notice role="status" aria-live="polite">${esc(state.notice)}</div>${!editable&&state.error?`<p role="alert" class="ax-error">${esc(state.error)}</p>`:''}<p class="ax-footnote">${esc(originalDetails)}</p>`;
  if(editable&&state.error)content.querySelector('.ax-error')?.focus();
 }
 async function refresh(){
  const token=++state.token;state.outcome=null;state.notice='';state.error='';renderContent();
  if(!state.fieldKey)return;
  const read=await inspectPostHoc(ref,state.fieldKey,services);
  if(token!==state.token||!root.isConnected)return;
  state.outcome=read;
  if(read?.ok&&read.value.status==='ACTIVE'){const event=read.value.latest;state.rawDraft=draftFromLaterReport(event);state.declaredPhase=event.declaredPhase||'UNSPECIFIED';state.timeBasis=event.timeBasis||'UNKNOWN';}
  renderContent();
 }
 const canLeave=()=>{if(state.pending||state.busy){state.error='保存不明の操作を再確認してください';renderContent();return false;}return !state.dirty||confirm(english?'Discard unsaved changes?':'保存していない変更を破棄しますか？');};
 let approvedDestination=null;
 editorGuards.set(root,{
  unsaved:()=>Boolean(state.dirty||state.pending||state.busy),
  leave:(destination,preflight)=>{
   if(!preflight&&approvedDestination===destination){approvedDestination=null;return true;}
   approvedDestination=null;
   if(!canLeave())return false;
   if(preflight)approvedDestination=destination;
   return true;
  }
 });
 const markDirty=()=>{state.dirty=true;approvedDestination=null;const indicator=content.querySelector('[data-ax-dirty]');if(indicator)indicator.hidden=false;};
 picker.addEventListener('click',event=>{const button=event.target.closest('[data-ax-field]');if(!button||!fields.some(([key])=>key===button.dataset.axField)||!canLeave())return;
  contextOpen=false;state.fieldKey=button.dataset.axField;state.rawDraft={};state.dirty=false;state.declaredPhase='UNSPECIFIED';state.timeBasis='UNKNOWN';picker.hidden=true;edit.hidden=false;root.querySelector('[data-ax-editor]').classList.add('ax-h5-editing');root.querySelector('[data-ax-detail-back]').hidden=true;root.querySelector('[data-ax-back-items]').hidden=false;heading.textContent=labels[state.fieldKey];heading.removeAttribute('data-inquiry-localized');void refresh();heading.focus({preventScroll:true});window.scrollTo(0,0);
 });
 root.querySelector('[data-ax-back-items]').addEventListener('click',()=>{if(!canLeave())return;const key=state.fieldKey;approvedDestination=null;state.token++;state.fieldKey='';state.dirty=false;state.outcome=null;heading.textContent=english?'Edit or Add Record Details':'記録の修正・追記';heading.dataset.inquiryLocalized='';edit.hidden=true;picker.hidden=false;root.querySelector('[data-ax-editor]').classList.remove('ax-h5-editing');root.querySelector('[data-ax-detail-back]').hidden=false;root.querySelector('[data-ax-back-items]').hidden=true;[...picker.querySelectorAll('[data-ax-field]')].find(x=>x.dataset.axField===key)?.focus({preventScroll:true});[...picker.querySelectorAll('[data-ax-field]')].find(x=>x.dataset.axField===key)?.scrollIntoView({block:'nearest',behavior:'instant'});});
 if(!services.appRouteGuard)root.addEventListener('click',event=>{if(event.target.closest('a[href]')&&!canLeave())event.preventDefault();},true);
 content.addEventListener('change',event=>{
  if(!event.target.matches('[data-ax-mode]'))return;markDirty();
  const form=content.querySelector('[data-ax-form]');if(!form)return;
  state.rawDraft=dataOf(form);
  state.declaredPhase=state.rawDraft.declaredPhase||state.declaredPhase;
  state.timeBasis=state.rawDraft.timeBasis||state.timeBasis;
  const phaseSummary=content.querySelector('[data-ax-phase-summary]'),basisSummary=content.querySelector('[data-ax-basis-summary]');
  if(phaseSummary)phaseSummary.textContent=phaseLabels[state.declaredPhase]||phaseLabels.UNSPECIFIED;
  if(basisSummary)basisSummary.textContent=basisLabels[state.timeBasis]||basisLabels.UNKNOWN;
  contextOpen=!!content.querySelector('[data-ax-context]')?.open;
  if(['gradeMode','surfaceMode','runningFormat','sectionCount'].includes(event.target.name))renderContent();
 });
 content.addEventListener('input',event=>{
  if(event.target.closest('[data-ax-form]')){markDirty();
   const msg=content.querySelector('.ax-error');if(msg)msg.remove();state.error='';
  }
 });
 const save=async action=>{
  if(state.busy||state.pending||!state.outcome?.ok)return;
  const form=content.querySelector('[data-ax-form]');if(!form)return;
  const status=state.outcome.value.status,latest=state.outcome.value.latest??null;
  contextOpen=!!content.querySelector('[data-ax-context]')?.open;
  const data=dataOf(form);state.rawDraft=data;
  let payload=null;
  if(action!=='RETRACT'){
   const parsedPayload=parsePostHocPayload(state.fieldKey,data,parent);
   if(!parsedPayload.ok){state.error=english?entryMessage(parsedPayload.reason):parsedPayload.reason;renderContent();return;}
   const checked=validateAnnotationPayload(state.fieldKey,parsedPayload.payload,{ref,record:parent});
   if(!checked.ok){state.error=checked.reason;renderContent();return;}
   payload=parsedPayload.payload;
  }
  state.rawDraft=data;state.declaredPhase=data.declaredPhase||'UNSPECIFIED';state.timeBasis=data.timeBasis||'UNKNOWN';
  const made=makePostHocRequest(ref,state.fieldKey,action,status,payload,{latest,declaredPhase:state.declaredPhase,timeBasis:state.timeBasis});
  if(!made.ok){state.error=made.reason;renderContent();return;}
  state.pending=made.request;await tryPending();
 };
 const tryPending=async()=>{
  const req=state.pending;if(!req||state.busy)return;
  state.busy=true;state.notice=english?'Verifying the later report and original record…':'後日申告の保存と原本照合を確認しています…';state.error='';renderContent();
  let saved;try{saved=await commitPostHocRequest(req,services)}catch{saved=err('WRITE_FAILED','結果を確認できません')}
  state.busy=false;
  if(saved.ok){contextOpen=false;void refreshPickerStatus();state.dirty=false;state.pending=null;state.rawDraft={};state.notice=req.operation==='RETRACT'?(english?'The later report was withdrawn. The original record is unchanged.':'後日申告を撤回しました。元の記録は変更していません。'):(english?'Your later report for this detail was saved. The original record is unchanged.':'この記録の'+labels[req.fieldKey]+'に、本人の後日申告を保存しました。元の記録は変更していません。');
   const result=await inspectPostHoc(ref,req.fieldKey,services);state.outcome=result;
   if(result?.ok&&result.value.status==='ACTIVE'){state.rawDraft=draftFromLaterReport(result.value.latest);state.declaredPhase=result.value.latest.declaredPhase||'UNSPECIFIED';state.timeBasis=result.value.latest.timeBasis||'UNKNOWN';}
   if(result?.ok&&result.value.status!=='ACTIVE'){state.declaredPhase='UNSPECIFIED';state.timeBasis='UNKNOWN';}
   if(!result.ok)state.error=english?'The save was confirmed, but the updated details could not be read.':'保存は確認しましたが、再表示の読み取りに失敗しました。';
  }else{
   state.notice='';
   state.error=saved.code==='HEAD_CONFLICT'?'他の画面でこの項目が更新された可能性があります。保存の状況を確認し、必要に応じて再読み込みしてください。':saved.code==='REQUEST_CONFLICT'?'同じ保存操作で異なる内容が見つかりました。重複を避けるため、内容を確認してください。':'保存状態を確認できません。元の記録は変更されていません。';
  }
  if(root.isConnected)renderContent();
 };
 content.addEventListener('submit',event=>{if(!event.target.matches('[data-ax-form]'))return;event.preventDefault();void save('SAVE')});
 content.addEventListener('click',event=>{
  if(event.target.closest('[data-ax-retract]')){if(confirm(english?'Withdraw the previous later report?':'以前の後日申告を取り消しますか？'))void save('RETRACT');return}
  if(event.target.closest('[data-ax-retry]')){void tryPending();return}
 });
 await refresh();
}
