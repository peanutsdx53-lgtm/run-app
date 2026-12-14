import {activityDuration,averagePaceSeconds,paceClock} from './activityDisplay.js';
/* application v2 — common record confirmation, presentation only.
 * Both manual and GPS-unavailable paths use this view; no false GPS values.
 * The authoritative record validation remains in recordDraftReview.js.
 */
import { checkRecordDraft,checkManualRequiredFields } from './recordDraftReview.js';
import { courseSummary } from './recordExperience.js';
import { environmentEditor,newEnvironmentUi,weatherOptions,conditionOptions } from './environmentExperience.js';
import { bodyNoteEditor,makeUi,region } from './bodyContextExperience.js';
import {recordIcon as icon} from './recordIcons.js?v=20261202.2.04';
import {saveReviewScope} from './saveReviewShared.js?v=20261202.2.12';
const present=x=>x!==null&&x!==undefined&&String(x).trim()!=='';
const escape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function secondsFromDraft(d){
 if(!['hours','minutes','seconds'].some(k=>present(d[k])))return null;
 let total=0;
 for(const [key,factor] of [['hours',3600],['minutes',60],['seconds',1]]){
  if(!present(d[key]))continue;
  const v=Number(d[key]);if(!Number.isFinite(v)||v<0)return null;
  total+=v*factor;
 }
 return total>0?Math.round(total):null;
}
export function durationLabel(d){return activityDuration(secondsFromDraft(d));}
export function paceLabel(d){const secs=secondsFromDraft(d),km=Number(d.distance);if(secs===null||!present(d.distance)||!Number.isFinite(km)||km<=0)return '—';return paceClock(averagePaceSeconds(secs,km))}
export function reviewView(d={},opts={}){
 const isGps=opts.source==='gps',isRest=opts.recordType==='rest';
 // The GPS engine is not connected: unverified preview clocks/distances may not be shown as facts.
 const values=isGps?{date:'',distance:'',hours:'',minutes:'',seconds:'',courseName:'',gradeMode:'UNKNOWN',surfaceMode:'UNKNOWN',rofBefore:null,rofAfter:null,steps:'',stepsProvenance:'UNKNOWN',runningFormat:'UNKNOWN',temperatureC:'',environmentNote:'',bodyObservation:'',shoeName:'',memo:''}:d;
 const audit=checkRecordDraft(values,!isRest);
 const required=!isGps&&!isRest?checkManualRequiredFields(values):null;
 const errors=[...audit.errors,...(required?.errors||[])];
 if(!present(values.date))errors.unshift('日付が未取得です');
 if(!isRest&&(!present(values.distance)||Number(values.distance)<=0))errors.push('距離が未取得です');
 if(!isRest&&secondsFromDraft(values)===null)errors.push('時間が未取得です');
 const warnings=[...audit.warnings];
 const metrics=isRest?null:{km:present(values.distance)&&Number.isFinite(Number(values.distance))&&Number(values.distance)>=0?Number(values.distance).toFixed(2):'—',time:durationLabel(values),pace:paceLabel(values)};
 const course=courseSummary(values,opts.courseUi);
 const rof=Number.isInteger(values.rofBefore)||Number.isInteger(values.rofAfter);
 const compactReviewText=(v,max=60)=>{
  const letters=Array.from(String(v??'').trim());
  return letters.length>max?letters.slice(0,max).join('')+'…':letters.join('');
 };
 const environment=environmentEditor(values,newEnvironmentUi());
 const body=bodyNoteEditor(values,makeUi());
 const bodyHas=present(values.bodyObservation)||present(values.shoeName)||present(values.memo);
 const links=[
  ['record-course','course','コース・走行条件',present(values.courseName)?values.courseName:`${course.slope}・${course.surface}`,present(values.courseName)||values.gradeMode==='FLAT'||values.gradeMode==='SUMMARY'||values.gradeMode==='SECTIONS'||values.surfaceMode==='SINGLE'||values.surfaceMode==='MIXED'],
  ['record-rof','rof','運動前後の疲労感',`運動前 ${Number.isInteger(values.rofBefore)?values.rofBefore:'—'} ／ 運動後 ${Number.isInteger(values.rofAfter)?values.rofAfter:'—'}`,rof],
  ['record-compare','gait','歩数・走り方',present(values.steps)?`${values.steps}歩 ・ ${({DEVICE_MEASURED:'端末で計測',ESTIMATED:'推定・手入力',UNKNOWN:'出所不明'})[values.stepsProvenance]||'出所不明'}`:(values.runningFormat==='RUN_WALK'?'走歩混在（歩数未入力）':values.runningFormat==='CONTINUOUS_RUN'?'連続走行（歩数未入力）':'未入力'),present(values.steps)||['DEVICE_MEASURED','ESTIMATED'].includes(values.stepsProvenance)||['CONTINUOUS_RUN','RUN_WALK'].includes(values.runningFormat)],
  ['record-environment','environment','環境','',present(values.temperatureC)||present(values.environmentNote)],
  ['record-reflection','body','身体・使用品・メモ',[present(values.bodyObservation)?compactReviewText(values.bodyObservation):'',present(values.shoeName)?`シューズ：${compactReviewText(values.shoeName,45)}`:'',present(values.memo)?'メモあり':''].filter(Boolean).join('・')||'未入力',bodyHas]
 ];
 const visible=isRest?links.slice(3):links;
 const gaitName=({RUNNING:'ランニング',JOGGING:'ジョギング',WALK:'ウォーキング'})[values.activityGait]||'未選択';
 const gaitFormat=({CONTINUOUS_RUN:'連続走行',RUN_WALK:'走歩混在'})[values.runningFormat];
 const token=(text,user=false)=>`<span class="rr-detail-token"${user?' data-user-authored':''}>${escape(text)}</span>`;
 // Split UI labels from user-authored values. Stored data stay untouched.
 const reviewDescriptionHtml=(route,description)=>{
  if(route==='record-course')return [present(values.courseName)?token(compactReviewText(values.courseName,45),true):'',values.gradeMode&&values.gradeMode!=='UNKNOWN'?course.slope.split('・').map(x=>token(x)).join(''):'',values.surfaceMode&&values.surfaceMode!=='UNKNOWN'?course.surface.split('・').map(x=>token(x)).join(''):''].join('');
  if(route==='record-rof')return ['運動前','運動後'].map((label,i)=>`<span class="rr-detail-token"><span>${label}</span> <b>${Number.isInteger(values[i?'rofAfter':'rofBefore'])?values[i?'rofAfter':'rofBefore']:'—'}</b></span>`).join('');
  if(route==='record-compare')return [present(values.steps)?token(`${values.steps} 歩`):'', ['DEVICE_MEASURED','ESTIMATED'].includes(values.stepsProvenance)?token(({DEVICE_MEASURED:'端末で計測',ESTIMATED:'推定・手入力'})[values.stepsProvenance]):present(values.steps)?token('出所不明'):'',gaitFormat?token(gaitFormat):'',!present(values.steps)?token('歩数未入力'):''].join('');
  if(route==='record-environment')return [present(values.temperatureC)?token('気温 '+values.temperatureC+'℃'):'',...environment.items.map(k=>token([...weatherOptions,...conditionOptions].find(x=>x[0]===k)?.[1]||'')),present(environment.value)?token(compactReviewText(environment.value,45),true):''].join('');
  if(route==='record-reflection')return [...body.items.map(id=>token(region(id)?.name||'')),present(body.value)?token(compactReviewText(body.value,60),true):'',present(values.shoeName)?`<span class="rr-detail-token rr-note-preview"><span>シューズ：</span><span data-user-authored>${escape(compactReviewText(values.shoeName,45))}</span></span>`:'',present(values.memo)?`<span class="rr-detail-token rr-note-preview"><span>メモ：</span><span data-user-authored>${escape(compactReviewText(values.memo,45))}</span></span>`:''].join('');
  return escape(description);
 };

 const count=visible.filter(x=>x[4]).length;
 const date=present(values.date)?String(values.date).replaceAll('-','/'): '—';
 const src=isGps?'GPSでの記録はまだ利用できません':'手入力';
 const unknownActivity=!isGps&&!isRest&&!['RUNNING','JOGGING','WALK'].includes(values.activityGait);
 const activityPrompt=unknownActivity?`<section class="rr-gait-warning" role="group" aria-label="保存前に活動種別を設定"><div class="rr-gait-options">${[['RUNNING','ランニング'],['JOGGING','ジョギング'],['WALK','ウォーキング']].map(([k,name])=>`<button type="button" data-review-gait="${k}">${name}</button>`).join('')}</div><small>走歩混在・速度条件外では参考値を算出しません。</small></section>`:'';
 const displayErrors=[...new Set(errors)].filter(message=>
  !(message==='距離が未取得です'&&errors.includes('距離を入力してください（必須）'))&&
  !(message==='時間が未取得です'&&errors.includes('時間を入力してください（必須）')));
 const status=errors.length?`<div class="rr-alert-header">${icon('alert')}<h2>入力内容を確認してください</h2></div><ul class="rr-notes">${displayErrors.map(x=>`<li>${escape(x)}</li>`).join('')}</ul>${warnings.length?`<div class="rr-secondary-notes">${warnings.map(x=>`<p>${escape(x)}</p>`).join('')}</div>`:''}`:warnings.length?`<div class="rr-alert-header">${icon('alert')}<h2>確認事項</h2></div><div class="rr-secondary-notes">${warnings.map(x=>`<p>${escape(x)}</p>`).join('')}</div>`:'';
 return `<div class="rr-page" data-record-review data-review-source="${isGps?'gps':'manual'}">
 <div class="rr-main-wrap"><div class="rr-content">
  <header class="rr-heading"><div class="rr-heading-left"><a href="${isGps?'#/measurement':'#/record'}" class="rr-back" aria-label="元の記録画面へ戻る">‹</a><div><h1>記録内容の確認</h1></div></div><details class="rr-screen-help"><summary aria-label="保存前確認の使い方">？</summary><p>各項目を確認・修正し、端末内の履歴に保存します。外部送信はありません。</p></details></header>
  <div class="rr-grid"><div class="rr-column"><section class="rr-panel rr-hero" aria-label="基本情報">
  <div class="rr-panel-label"><span class="rr-label-left"><span class="rr-label-icon">${icon('calendar')}</span><h2>基本情報</h2></span><span class="rr-origin">${escape(src)}</span></div>
  <div class="rr-date-line"><div><div class="rr-date-main">${escape(date)}</div>${!isGps&&!isRest?`<div class="rr-date-sub rr-activity-name">${escape(gaitName)}</div>`:''}${isGps||isRest?`<div class="rr-date-sub">${isGps?'実際のGPS測定データは取得されていません':'休養日の記録'}</div>`:''}</div><a class="rr-date-edit" href="#/record">${isGps?'手入力で補足 ↗':'編集 ↗'}</a></div>
  ${required?`<div class="rr-required-status" ${required.ok?'hidden':''} role="status" aria-label="保存の必須項目">${[['distance','距離'],['time','時間'],['activity','活動種目']].map(([key,title])=>`<span data-required-status="${key}" data-required-ok="${required.fields[key]}" aria-label="${title}：${required.fields[key]?'入力済み':'要入力'}"><b>${title}</b><em>${required.fields[key]?'入力済み':'要入力'}</em></span>`).join('')}</div>`:''}
  ${metrics?`<div class="rr-metrics"><div class="rr-metric"><div class="rr-metric-head">${icon('distance')}距離</div><div><strong class="${metrics.km==='—'?'rr-miss':''}">${escape(metrics.km)}</strong>${metrics.km!=='—'?'<em>km</em>':''}</div></div><div class="rr-metric"><div class="rr-metric-head">${icon('clock')}時間</div><div><strong class="${metrics.time==='—'?'rr-miss':''}">${escape(metrics.time)}</strong></div></div><div class="rr-metric pace"><span class="rr-metric-head">${icon('pace')}平均ペース</span><div><strong class="${metrics.pace==='—'?'rr-miss':''}">${escape(metrics.pace)}</strong>${metrics.pace!=='—'?'<em>/km</em>':''}</div></div></div>`:``}
  </section>${status?`<section id="${errors.length?'rr-review-validation':'rr-review-notice'}" class="rr-panel rr-alert ${errors.length?'is-warning':''}" role="${errors.length?'alert':'status'}">${status}${activityPrompt}</section>`:''}</div>
  <section class="rr-panel rr-summary" aria-label="追加情報の確認"><div class="rr-summary-head"><h2>追加情報</h2><small>${count} / ${visible.length} 項目に入力あり${!isGps&&!isRest&&count<visible.length?'・未入力は省略可':''}</small></div><div class="rr-summary-jump"><button type="button" class="rr-jump-scope" data-review-jump-scope aria-controls="rr-save-scope">保存前の内容を見る <span class="og-inline-direction" aria-hidden="true">↓</span></button></div>${visible.map(([route,ic,name,description,has])=>`<a href="#/${route}" class="rr-row" data-review-link="${route}" data-review-empty="${has?'false':'true'}"><span class="rr-row-icon">${icon(ic)}</span><span class="rr-row-body"><span class="rr-row-title">${escape(name)}</span>${has?`<small class="rr-row-desc">${reviewDescriptionHtml(route,description)}</small>`:'' }</span><span class="rr-row-state ${has?'is-filled':''}">${has?'入力あり':'未入力'}</span><span class="rr-chevron">›</span></a>`).join('')}</section></div>
  <div class="rr-save-target" id="rr-save-scope" tabindex="-1">${saveReviewScope({source:isGps?'gps':'manual',rest:isRest,notice:opts.saveNotice||'',busy:!!opts.saving,compact:!isGps})}</div>
  <footer class="rr-foot">${isGps?'<p>GPSでの記録はまだ保存できません</p>':''}<div class="rr-foot-actions"><button type="button" class="rr-save" ${isRest?'data-rest-day-save':'data-manual-run-save'} ${errors.length?'aria-describedby="rr-review-validation" ':''}${errors.length||isGps||opts.saving?'disabled':''}>${!isRest&&!opts.saving&&!opts.saveNotice&&!isGps?'<svg class="og-save-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h12l4 4v14H3V3h2zM7 3v7h10V3M7 21v-7h10v7"/></svg>':''}<span>${opts.saving?'保存結果を確認しています…':opts.saveNotice?'同じ保存操作を再確認':isRest?'休養日を保存する':'走行記録を保存する'}</span></button></div></footer>
 </div></div></div>`;
}
