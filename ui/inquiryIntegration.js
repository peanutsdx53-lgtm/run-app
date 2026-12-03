// Integration boundary: the app owns persistent stores. Learning receives only a lesson ID.
import {EXPLORE_LEGACY,currentTopicId,archivedTopicTitle} from './inquiryTopics.js';
import {CONTENT} from './explorationContent.js';
import {mountExplorationContent} from './explorationContentView.js';
import {explicitRun,projectEvidence,selectedPurposeNote} from './explorationEvidenceView.js';
import {mountLearningContent,LESSON_IDS,resolveLessonId} from './learningContentView.js';
import {parseLegacyOrTypedLink,encodeTypedRecordQuery,normalizeRecordRef} from './recordRef.js';
import {readCourseDraft} from './explorationReadAdapter.js';
import {calculateActivityReference} from '../core/activity/activityReference.js';
import {CONDITION_FIELDS} from './explorationConditionInquiry.js';
import {openAnnotationStore} from './annotationStore.js';
import {readEffectiveAnnotation} from './annotationReadModel.js';
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const legacyById=new Map(Object.entries(EXPLORE_LEGACY).map(([key,v])=>[v.id,key.split('|')]));
export function inquiryTopicId(category,topic){return EXPLORE_LEGACY[category+"|"+topic]?.id||null;}
export function parseInquiryRoute(hash){
 const params=new URLSearchParams(hash.split('?')[1]||'');
 const parsed=parseLegacyOrTypedLink(hash,'exploration');
 let topic=params.get('topic');if(topic==='気分・ストレス'&&params.get('category')==='05')topic='日々のコンディション';
 const legacy=EXPLORE_LEGACY[params.get('category')+'|'+topic];
 const topicId=params.getAll('category').length===1&&params.getAll('topic').length===1?currentTopicId(legacy?.id)||null:null;
 const ref=parsed.ok?parsed.value:{invalid:true};
 const previousRef=params.getAll('compare').length===1?{sourceType:'MANUAL',recordId:params.get('compare')}:null;
 const day=params.getAll('lifeDate').length===1&&['life','rest'].includes(params.get('lifeKind'))&&params.getAll('lifeKind').length===1?params.get('lifeDate'):null;
 return {ref,topicId,previousRef,day,dayKind:day?params.get('lifeKind'):null,memories:params.get('memories')==='1',invalid:!parsed.ok};
}
export function inquiryHref(ref,topicId,extra={}){
 const p=new URLSearchParams();if(ref){const n=normalizeRecordRef(ref);if(!n.ok)throw new TypeError('Invalid inquiry reference');for(const [k,v] of new URLSearchParams(encodeTypedRecordQuery(n.value)))p.set(k,v);}
 if(topicId!==null&&topicId!==undefined){const old=legacyById.get(topicId);if(!old)throw new TypeError('Unknown topic');p.set('category',old[0]);p.set('topic',old[1]);}
 if(extra.entry==='learning')p.set('entry','learning');if(extra.compare&&ref?.sourceType==='MANUAL')p.set('compare',extra.compare);
 if(extra.day&&['life','rest'].includes(extra.dayKind)){p.set('lifeKind',extra.dayKind);p.set('lifeDate',extra.day);}
 const q=p.toString();return '#/exploration-tree'+(q?'?'+q:'');
}
export function recommendTopics(ref,reads){
 const run=explicitRun(ref,reads);if(run.state!=='ready')return [];
 const r=run.record,d=r.draft||{},items=[{id:'distance-time-pace',reason:['距離と時間の記録があるため','Distance and time are recorded']}];
 const add=(id,reason)=>items.push({id,reason});
 const rof=run.source==='MANUAL'?r:r.experience;
 if(Number.isInteger(rof?.rofBefore)||Number.isInteger(rof?.rofAfter))add('felt-fatigue',['疲労感の回答があるため','A fatigue response is recorded']);
 if(run.source==='MANUAL'){
  const course=readCourseDraft(d);if(course.status==='complete'&&(course.shares.up>0||course.shares.down>0))add('slope-running',['坂道の割合が入力されているため','Hill shares were entered']);
  if(['SINGLE','MIXED'].includes(d.surfaceMode))add('course-surface',['路面の入力があるため','A surface was entered']);
  if(d.temperatureC!==null&&d.temperatureC!==undefined&&String(d.temperatureC).trim()!==''&&Number.isFinite(Number(d.temperatureC)))add('course-weather',['気温の入力があるため','Temperature was entered']);
  if(typeof d.bodyObservation==='string'&&d.bodyObservation.trim())add('body-movement',['身体についての本人記述があるため','A personal body observation is recorded']);
 }else if(r.experience?.surface&&r.experience.surface!=='UNKNOWN')add('course-surface',['路面の申告があるため','A surface report is recorded']);
 return items;
}
export function noteTarget(topicId,ref,reads){
 const old=legacyById.get(currentTopicId(topicId));if(!old)return null;
 const r=explicitRun(ref,reads);if(r.state!=='none'&&!(r.state==='ready'&&r.source==='MANUAL'))return null;
 return {selected:old[0],topic:old[1],recordId:r.ref?.recordId||null};
}
export function createInquiryIntegration(deps){
 const session={drafts:new Map(),choices:new Map(),regions:new Map()};
 let view=null,cleanupLesson=null,host=null,route=null,ctx=null,returnRoute=null,returnSelection=null,dialog=null,epoch=0,revealSequence=0;
 let noteSnapshot=null,modalBusy=false;
 const language=()=>deps.language()==='en'?'en':'ja',t=(ja,en)=>language()==='en'?en:ja;
 const navigate=href=>{location.hash=href;};
 const freshNotes=()=>deps.notes.makeUi(deps.storage);
 const reads=()=>deps.reads();
 const validRef=()=>explicitRun(ctx?.ref,reads());
 const selectionKey=()=>JSON.stringify([ctx?.ref??null,ctx?.previousRef??null,ctx?.day??null,ctx?.dayKind??null,ctx?.noteId??null,ctx?.goalNoteId??null]);
 function refresh(){if(!view||!ctx)return;view.update({contextKey:selectionKey(),evidence});}
 function evidence(topic,region){
  const all=reads(),r=explicitRun(ctx.ref,all);const reference=topic==='reference-reading'&&region&&r.state==='ready'&&r.source==='MANUAL'?{...calculateActivityReference(r.record),recordRef:r.ref}:null;
  return projectEvidence(topic,{...ctx,day:((topic==='recovery-rest'&&ctx.dayKind!=='rest')||(topic==='sleep-recovery'&&ctx.dayKind!=='life'))?null:ctx.day,reads:all,reference,conditions:deps.conditions(),rests:deps.rests(),notes:ctx.noteId?{ok:noteSnapshot?.canSave===true,records:noteSnapshot?.notes||[]}:null,goalNotes:topic==='goal-meaning'&&ctx.goalNoteId?freshNotes():null},region);
 }
 function recordContext(){const r=validRef();return r.state==='ready'?{state:r.state,date:r.record.date,sourceLabel:r.sourceLabel,facts:projectEvidence('distance-time-pace',{ref:r.ref,reads:reads()}).rows.filter(x=>['距離','経過時間','測定中の時間'].includes(x.label[0])),related:recommendTopics(r.ref,reads()),href:r.source==='GPS_V2'?'#/result?gps='+encodeURIComponent(r.ref.recordId):'#/result?record='+encodeURIComponent(r.ref.recordId)}:{state:r.state,related:[]};}
 function notePreview(topic){const r=validRef();if(r.state!=='ready'||r.source!=='MANUAL')return null;const n=freshNotes();return n.canSave?n.notes.find(x=>x.recordId===r.ref.recordId&&x.topicId===topic)?.text||null:null;}
 function closeDialog(){if(dialog){dialog.close?.();dialog.remove();dialog=null;}}
 function openDialog(title,markup,onClick){closeDialog();const d=document.createElement('dialog');d.className='inquiry-dialog';d.dataset.inquiryDialog='';d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','inquiry-dialog-title');d.innerHTML=`<header><h2 id="inquiry-dialog-title">${esc(title)}</h2><button type="button" data-close aria-label="${esc(t('閉じる','Close'))}">×</button></header><div class="inquiry-dialog-body">${markup}<p data-inquiry-status role="status"></p></div>`;host.append(d);dialog=d;d.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||!d.contains(b)||modalBusy)return;if(b.hasAttribute('data-close'))closeDialog();else onClick?.(b,d)});d.addEventListener('cancel',ev=>{ev.preventDefault();if(!modalBusy)closeDialog()});d.showModal();}
 function listRun(compare=false){
  const all=reads();const items=[];for(const type of (compare?['MANUAL']:['MANUAL','GPS_V2'])){const r=all[type];if(r?.ok!==true)continue;for(const x of r.records){const ref={sourceType:type,recordId:x.id};if(explicitRun(ref,all).state!=='ready'||compare&&ctx.ref?.recordId===x.id)continue;items.push({ref,date:x.date,km:x.distanceKm});}}
  items.sort((a,b)=>b.date.localeCompare(a.date));
  const unavailable=(compare?['MANUAL']:['MANUAL','GPS_V2']).filter(k=>all[k]?.ok!==true);const markup=`<p>${t('本人が選んだ記録だけを表示します。','Only the record you choose will be shown.')}</p>${unavailable.length?`<p role="status">${t('読み取れない保存領域があります。記録がないとは判断しません。','Some saved sources could not be read. This does not mean they are empty.')}</p>`:''}${items.map((x,i)=>`<button type="button" data-run-index="${i}" aria-pressed="${(compare?ctx.previousRef:ctx.ref)?.sourceType===x.ref.sourceType&&(compare?ctx.previousRef:ctx.ref)?.recordId===x.ref.recordId}">${esc(x.date)} · ${x.km.toFixed(2)} km · ${esc(x.ref.sourceType==='MANUAL'?t('手入力','Manual'):t('GPS記録','GPS'))}</button>`).join('')||`<p>${t('選べる記録がありません。','No records available to choose.')}</p>`}<button data-unlink type="button">${t('選択を解除','Clear selection')}</button>`;
  openDialog(compare?t('比較する走行を選ぶ','Choose a comparison run'):t('走行を選ぶ','Choose a run'),markup,b=>{const choice=b.hasAttribute('data-unlink')?null:items[Number(b.dataset.runIndex)]?.ref;if(choice===undefined)return;if(choice&&explicitRun(choice,reads()).state!=='ready'){dialog.querySelector('[data-inquiry-status]').textContent=t('この走行を読み取れません。選び直してください。','This run is unavailable. Choose again.');return;}closeDialog();if(compare){ctx.previousRef=choice;const h=inquiryHref(ctx.ref,view.getState().topic,{compare:choice?.recordId,day:ctx.day,dayKind:ctx.dayKind});history.replaceState(null,'',h);route=h;refresh();}else {const topic=view.getState().topic;const h=inquiryHref(choice,topic);revealSequence++;ctx={...parseInquiryRoute(h),revealPersonal:false,noteId:null};if(h!==location.hash)history.pushState(null,'',h);route=h;refresh();const status=host.querySelector('[data-inquiry-record-status]');if(status){status.textContent=choice?t('走行記録を反映しました。','Selected run applied.'):t('走行の選択を解除しました。','Run selection cleared.');}}});
 }
 function chooseDay(){const topic=view.getState().topic;const both=topic==='recovery-context';openDialog(t('生活記録の日付を選ぶ','Choose a daily-record date'),`<label for="inquiry-day">${t('日付','Date')}</label><input id="inquiry-day" type="date" value="${esc(ctx.day||'')}">${both?`<label for="inquiry-kind">${t('記録の種類','Record type')}</label><select id="inquiry-kind"><option value="life" ${ctx.dayKind!=='rest'?'selected':''}>${t('生活','Daily condition')}</option><option value="rest" ${ctx.dayKind==='rest'?'selected':''}>${t('休養','Rest')}</option></select>`:''}<button data-day>${t('この日付を確認','Review this date')}</button><button data-clear-day>${t('選択を解除','Clear selection')}</button>`,(b,d)=>{const value=b.hasAttribute('data-clear-day')?null:d.querySelector('input').value;if(value!==null&&!/^\d{4}-\d{2}-\d{2}$/.test(value))return;ctx.day=value;ctx.dayKind=topic==='recovery-rest'?'rest':both?d.querySelector('#inquiry-kind').value:'life';closeDialog();if(!ctx.invalid){route=inquiryHref(ctx.ref,view.getState().topic,{compare:ctx.previousRef?.recordId,day:ctx.day,dayKind:ctx.dayKind});history.replaceState(null,'',route);}refresh();});}
 function choosePurposeNote(){
  if(view.getState().topic!=='goal-meaning')return;
  const current=validRef(),snapshot=freshNotes(),all=reads();
  if(!(current.state==='none'||current.state==='ready'&&current.source==='MANUAL'))return;
  const choices=snapshot.canSave?snapshot.notes.map(n=>selectedPurposeNote(n.id,snapshot,current,all)).filter(Boolean):[];
  const rows=choices.map((n,i)=>`<button type="button" data-purpose-index="${i}" aria-pressed="${ctx.goalNoteId===n.id}">${esc(n.date)} · ${esc((archivedTopicTitle(n.topicId,language()==='en'?1:0)||CONTENT[currentTopicId(n.topicId)]?.title[language()==='en'?1:0]||t('テーマ未設定','No topic')))} · ${esc(n.runDate||t('単独メモ','Standalone note'))}${n.updatedAt?' · '+esc(t('修正日','Edited'))+' '+esc(n.updatedAt):''}</button>`).join('');
  openDialog(t('振り返る目的のメモを選ぶ','Choose a purpose note to reflect on'),`<p>${t('現在の走行を変えず、本人が選んだメモを並べます。','Keep the current run and review the note you choose.')}</p>${!snapshot.canSave?`<p role="status">${t('メモを読み取れません。','Could not read notes.')}</p>`:rows||`<p>${t('選べる目的のメモがありません。','No purpose notes available to select.')}</p>`}<button type="button" data-clear-purpose>${t('選択を解除','Clear selection')}</button>`,(b,d)=>{
   const id=b.hasAttribute('data-clear-purpose')?null:choices[Number(b.dataset.purposeIndex)]?.id;
   if(id===undefined)return;
   if(id!==null&&!selectedPurposeNote(id,freshNotes(),validRef(),reads())){d.querySelector('[data-inquiry-status]').textContent=t('メモを確認できません。選び直してください。','Could not verify the note. Choose again.');return;}
   closeDialog();ctx.goalNoteId=id;refresh();
  });
 }
 function showNotes(select=false){
  noteSnapshot=freshNotes();const scope=ctx.ref?.sourceType==='MANUAL'?ctx.ref.recordId:null;const notes=noteSnapshot.canSave?noteSnapshot.notes.filter(n=>!ctx.ref||ctx.ref.sourceType==='MANUAL'&&n.recordId===scope):[];
  openDialog(t('保存したメモ','Saved notes'),!noteSnapshot.canSave?`<p>${esc(t('メモを読み取れません。原本は変更しません。','Notes could not be read. Saved data is unchanged.'))}</p>`:`<p>${esc(ctx.ref?t('この走行に結びつくメモ','Notes linked to this run'):t('保存したメモを自分で選べます。','Choose a saved note yourself.'))}</p>${notes.map((n,i)=>`<article><small>${esc(n.createdAt.slice(0,10))} · ${esc((archivedTopicTitle(n.topicId,language()==='en'?1:0)||CONTENT[currentTopicId(n.topicId)]?.title[language()==='en'?1:0])||t('テーマ未設定','No topic'))}</small><p>${n.recordId?t('走行に関連づけたメモ','Linked note'):t('単独メモ','Standalone note')}${n.updatedAt?' · '+t('修正日','Edited')+' '+esc(n.updatedAt.slice(0,10)):''}</p>${noteRelation(n)}${noteOrigin(n)}<p data-user-authored>${esc(n.text)}</p>${select&&own(CONTENT,currentTopicId(n.topicId))?`<button data-note-select="${i}">${t('このメモを確認','Review this note')}</button>`:''}<button data-note-edit="${i}">${t('修正','Edit')}</button><button data-note-delete="${i}">${t('削除','Delete')}</button>${n.revisions?.length?`<details><summary>${t('以前の文章','Earlier versions')}</summary>${n.revisions.map(v=>`<p data-user-authored>${esc(v.text)}</p>`).join('')}</details>`:''}</article>`).join('')||`<p>${t('この範囲にメモはありません。','There are no notes in this scope.')}</p>`}`,(b)=>{const n=notes[Number(b.dataset.noteSelect??b.dataset.noteEdit??b.dataset.noteDelete)];if(!n)return;if(b.hasAttribute('data-note-select')){const nextRef=n.recordId?{sourceType:'MANUAL',recordId:n.recordId}:null;const h=inquiryHref(nextRef,currentTopicId(n.topicId));if(explicitRun(nextRef,reads()).state==='missing'){dialog.querySelector('[data-inquiry-status]').textContent=t('元の記録がありません。メモの修正・削除は可能です。','Original record is missing. The note can still be edited or deleted.');return;}closeDialog();pendingNote={route:h,id:n.id};if(h===location.hash){ctx.noteId=n.id;pendingNote=null;refresh();}else navigate(h);}else if(b.hasAttribute('data-note-edit'))editNote(n);else if(b.hasAttribute('data-note-delete'))deleteNote(n);});
 }
 let pendingNote=null;
 async function perform(d,operation,onSuccess){if(modalBusy||d!==dialog)return;modalBusy=true;d.querySelectorAll('button').forEach(b=>b.disabled=true);let result;try{result=await deps.lock(operation)}catch{result={ok:false}}finally{modalBusy=false;}if(d!==dialog||!d.isConnected)return;if(result===true||result?.ok){onSuccess();}else{d.querySelector('[data-inquiry-status]').textContent=language()==='ja'?(result?.reason||'保存を確認できません。'):'Unable to verify the save. Existing data has not been overwritten.';d.querySelectorAll('button').forEach(b=>b.disabled=false);}}
 function noteOrigin(n){if(!n.continuedFromNoteId)return '';const source=noteSnapshot?.notes.find(x=>x.id===n.continuedFromNoteId&&x.id!==n.id);const verified=source?.recordId&&explicitRun({sourceType:'MANUAL',recordId:source.recordId},reads()).state==='ready';return `<p>${verified?t('元の問いから本人が明示的に続けたメモ','Note explicitly continued from an earlier question'):t('元の問いの出所を確認できません。別の記録に付け替えません。','The earlier question could not be verified. No other record will be substituted.')}</p>`;}
 function noteRelation(n){const r=explicitRun(n.recordId?{sourceType:'MANUAL',recordId:n.recordId}:null,reads());const text=r.state==='ready'?`${t('関連する走行記録：','Linked activity: ')}<time datetime="${esc(r.record.date)}">${esc(r.record.date)}</time>`:esc(r.state==='none'?t('走行記録との関連づけなし','Not linked to an activity'):r.state==='missing'?t('元の走行記録が見つからないためリンクを表示しません。','Original activity is missing; no link is shown.'):t('元の走行記録を確認できません。','Original activity could not be verified.'));return `<p data-note-relation>${text}</p>${r.state==='ready'?`<a href="#/result?record=${encodeURIComponent(r.ref.recordId)}">${t('元の走行結果に戻る','Return to original result')} ›</a>`:''}`;}
 function editNote(n){const snapshot=noteSnapshot;openDialog(t('メモを修正','Edit note'),`<p>${t('以前の文章と関連する走行は保持します。','Earlier text and the linked run are retained.')}</p>${noteRelation(n)}<label for="inquiry-edit">${t('修正後の文章','Revised text')}</label><textarea id="inquiry-edit" maxlength="500">${esc(n.text)}</textarea><button data-confirm>${t('修正を保存','Save revision')}</button>`,(b,d)=>{const text=d.querySelector('textarea').value;if(b.hasAttribute('data-confirm'))void perform(d,()=>deps.notes.editNote(snapshot,n.id,text),()=>{closeDialog();refresh();showNotes();});});}
 function deleteNote(n){const snapshot=noteSnapshot;openDialog(t('メモを削除する確認','Confirm note deletion'),`<p>${t('このメモだけを削除します。元の走行は変更しません。','Only this note will be deleted. The run is unchanged.')}</p><p data-user-authored>${esc(n.text)}</p><button data-confirm>${t('削除する','Delete this note')}</button>`,(b,d)=>{if(b.hasAttribute('data-confirm'))void perform(d,()=>deps.notes.deleteNote(snapshot,n.id),()=>{closeDialog();refresh();showNotes();});});}
 function saveNote(payload){const target=noteTarget(payload.topicId,ctx.ref,reads());if(!target)return;const snapshot=freshNotes();Object.assign(snapshot,{selected:target.selected,topic:target.topic});const expected=JSON.stringify(ctx.ref),currentEpoch=epoch;openDialog(t('メモを保存','Save note'),`<p>${esc(CONTENT[payload.topicId].title[language()==='en'?1:0])}</p><p>${target.recordId?t('選んだ走行に関連づけます。','This note will link to the chosen run.'):t('走行に関連づけないメモです。','This note is not linked to a run.')}</p><label for="inquiry-save">${t('自分の言葉（任意）','In your own words')}</label><textarea id="inquiry-save" maxlength="500">${esc(payload.text)}</textarea><button data-confirm>${t('保存する','Save')}</button>`,(b,d)=>{if(!b.hasAttribute('data-confirm'))return;const text=d.querySelector('textarea').value;void perform(d,async()=>{const current=target.recordId?await deps.refreshManual():{ok:true};if(target.recordId&&!current?.ok||currentEpoch!==epoch||JSON.stringify(ctx.ref)!==expected||!noteTarget(payload.topicId,ctx.ref,reads()))return {ok:false,reason:'対象の記録を再確認できません'};return deps.notes.saveNote(snapshot,text,{focusRunId:target.recordId,manualRuns:reads().MANUAL});},()=>{closeDialog();view?.clearDraft();const s=document.createElement('p');s.dataset.inquiryLocalized='';s.setAttribute('role','status');s.textContent=t('メモを保存しました。','Note saved.');host.prepend(s);});});}
 async function reveal(){
  const r=validRef();if(r.state!=='ready')return;
  const token=epoch,sequence=++revealSequence,ref=JSON.stringify(r.ref),topic=view.getState().topic;
  const body=['body-posture','body-movement','recovery-discomfort'].includes(topic);
  const condition=['slope-running','course-surface','course-weather','course-location'].includes(topic);
  ctx.revealPersonal=true;ctx.bodyRead=null;ctx.conditionReads=null;ctx.gpsDetail=null;refresh();
  const response={};let bodyRead=null,detail=null;
  if(body||condition){try{const opened=await openAnnotationStore();if(opened.ok){try{if(body)bodyRead=await readEffectiveAnnotation(opened.value.db,r.ref,'bodyObservation');if(condition)for(const {field} of CONDITION_FIELDS)response[field]=await readEffectiveAnnotation(opened.value.db,r.ref,field);}finally{opened.value.db.close();}}}catch{}if(body&&!bodyRead)bodyRead={ok:false};}
  if(r.source==='GPS_V2'&&topic==='practice-during'){try{const got=await deps.gpsDetail(r.ref.recordId);if(got.ok)detail=got.detail;}catch{}}
  if(epoch!==token||revealSequence!==sequence||!ctx||JSON.stringify(ctx.ref)!==ref||location.hash!==route||view?.getState().topic!==topic)return;
  ctx.bodyRead=bodyRead;ctx.conditionReads=condition?response:null;ctx.gpsDetail=detail;refresh();
 }
 function onAction(a){if(a==='record')listRun();else if(a==='compare'){if(validRef().state==='ready'&&ctx.ref.sourceType==='MANUAL')listRun(true);else listRun();}else if(a==='day')chooseDay();else if(a==='memories')showNotes(!ctx.topicId);else if(a==='review-notes')showNotes();else if(a==='past-note')showNotes(true);else if(a==='goal-note')choosePurposeNote();else if(a==='reveal')void reveal();}
 function dispose(){epoch++;closeDialog();view?.destroy();view=null;cleanupLesson?.();cleanupLesson=null;host=null;ctx=null;}
 function mountExplore(node,hash,initialRegion=null){host=node;route=hash;ctx={...parseInquiryRoute(hash),revealPersonal:false,noteId:null};if(returnSelection?.route===hash){ctx.day=returnSelection.day;ctx.dayKind=returnSelection.dayKind;ctx.noteId=returnSelection.noteId;ctx.goalNoteId=returnSelection.goalNoteId??null;noteSnapshot=freshNotes();returnSelection=null;returnRoute=null;}if(pendingNote?.route===hash){ctx.noteId=pendingNote.id;noteSnapshot=freshNotes();}pendingNote=null;
  view=mountExplorationContent(node,{language:language(),topicId:ctx.topicId,initialRegion,session,contextKey:selectionKey(),enabledLessons:LESSON_IDS,recordContext,evidence,notePreview,onAction,onNote:saveNote,onTopicChange(id){revealSequence++;ctx.topicId=id;ctx.revealPersonal=false;ctx.bodyRead=null;ctx.conditionReads=null;ctx.gpsDetail=null;ctx.noteId=null;ctx.goalNoteId=null;if(!ctx.invalid){route=inquiryHref(ctx.ref,id,{compare:ctx.previousRef?.recordId,day:ctx.day,dayKind:ctx.dayKind});history.replaceState(null,'',route);}return selectionKey();},onLesson(id){if(!LESSON_IDS.includes(id))return;returnRoute=location.hash;returnSelection={route:returnRoute,day:ctx.day,dayKind:ctx.dayKind,noteId:ctx.noteId,goalNoteId:ctx.goalNoteId??null};navigate('#/learning?lesson='+encodeURIComponent(id));}});
  if(ctx.memories)showNotes();
 }
 function mountLearn(node,hash){host=node;route=hash;const p=new URLSearchParams(hash.split('?')[1]||'');const id=p.getAll('lesson').length===1&&resolveLessonId(p.get('lesson'))?p.get('lesson'):null;if(p.has('lesson')&&!id){const n=document.createElement('p');n.dataset.inquiryLocalized='';n.setAttribute('role','status');n.textContent=t('指定された教材は利用できません。一覧から選んでください。','The requested lesson is unavailable. Choose a lesson from the list.');node.before(n);}cleanupLesson=mountLearningContent(node,{language:language(),lessonId:id,onLessonChange(id){const h='#/learning'+(id?'?lesson='+encodeURIComponent(id):'');history.replaceState(null,'',h);route=h;},onExplore(id){returnRoute=null;returnSelection=null;navigate(inquiryHref(null,id,{entry:'learning'}));}});if(returnRoute){const back=document.createElement('button');back.type='button';back.className='inquiry-return';back.dataset.inquiryLocalized='';back.textContent=t('元の探究に戻る','Return to previous inquiry');back.addEventListener('click',()=>{const target=returnRoute;returnRoute=null;navigate(target);});node.before(back);}}
 function onRoute(hash){if(route&&hash!==route)dispose();if(!hash.startsWith('#/learning')&&hash!==returnRoute&&hash!==returnSelection?.route){returnRoute=null;returnSelection=null;}}
 // Route can change via replaceState while the same lesson host remains mounted.
 function isMountedLearning(hash){return route===hash&&hash.startsWith('#/learning')&&!!cleanupLesson&&!!host?.isConnected&&!!host.querySelector('.lc-root');}
 return {mountExplore,mountLearn,dispose,onRoute,isMountedLearning};
}
