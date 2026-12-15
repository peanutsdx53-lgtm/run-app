// Presentation and interaction helpers for the current record screens.
// Record and scientific validation remain separate from presentation.
import {checkManualRequiredFields,MANUAL_DISTANCE_MIN_KM,MANUAL_DISTANCE_MAX_KM} from './recordDraftReview.js';
import {recordIcon} from './recordIcons.js?v=20261202.2.04';
export const SURFACES = Object.freeze([
 ['paved','舗装路'],['track','陸上トラック'],['treadmill','トレッドミル'],
 ['soil','締まった土道'],['trail','不整地トレイル'],['naturalGrass','天然芝'],
 ['artificialTurf','人工芝'],['sand','砂地']
]);
export const DIRECTIONS = Object.freeze([['FLAT','平坦'],['UPHILL','上り'],['DOWNHILL','下り']]);
const names=Object.fromEntries(SURFACES);
const escape = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const filled = v=>v!==undefined&&v!==null&&String(v).trim()!=='';
const choose=(items,current)=>items.map(([id,label])=>`<option value="${escape(id)}" ${current===id?'selected':''}>${escape(label)}</option>`).join('');
const courseModeA11y=Object.freeze({
 'data-rv-grade':{'SUMMARY':'上り・下りの距離割合を設定','SECTIONS':'区間ごとの坂道を設定'},
 'data-rv-surface-mode':{'SINGLE':'路面を1種類選択','MIXED':'複数路面の距離割合を設定'}
});
const optionGroup=(attr,choices,selected)=>`<div class="rv-choice-row ${choices.length===4?'rv-four':''}">${choices.map(([key,label])=>`<button type="button" ${attr}="${escape(key)}" ${courseModeA11y[attr]?.[key]?`aria-label="${escape(courseModeA11y[attr][key])}" `:''}aria-pressed="${selected===key}" class="rv-choice ${selected===key?'is-selected':''}">${escape(label)}</button>`).join('')}</div>`;
export function derivedFlat(d){
 if(!filled(d.upPercent)||!filled(d.downPercent))return null;
 const up=Number(d.upPercent),down=Number(d.downPercent);
 if(!Number.isFinite(up)||!Number.isFinite(down)||up<0||down<0||up+down>100)return null;
 return Math.round((100-up-down)*100)/100;
}
export function courseSummary(d,ui){
 const slope=d.gradeMode==='SUMMARY'?(derivedFlat(d)===null?'割合未入力':`上り ${d.upPercent}%・下り ${d.downPercent}%・平坦 ${derivedFlat(d)}%`):
 d.gradeMode==='FLAT'?'ほぼ平坦':d.gradeMode==='SECTIONS'?'区間で設定':'坂道は未設定';
 const surface=d.surfaceMode==='SINGLE'?(names[d.primarySurface]||'路面未選択'):
 d.surfaceMode==='MIXED'?(SURFACES.filter(([k])=>(ui?.surfaceSelected||[]).includes(k)&&filled(d['surface'+k])&&Number(d['surface'+k])>0).map(([k])=>names[k]).join('・')||'割合未入力'):'路面は未設定';
 return {slope,surface,courseName:filled(d.courseName)?String(d.courseName):'コース未設定'};
}
export function requiredProgress(d){
 const r=checkManualRequiredFields(d);
 if(r.ok||(!filled(d.distance)&&!filled(d.minutes)&&!r.fields.activity))return '';
 return '要入力：'+[['distance','距離'],['time','時間'],['activity','活動種目']].filter(([key])=>!r.fields[key]).map(([,label])=>label).join('・');
}
// C6: presentation of the existing required-field verdict; no alternate validator.
export function requiredFeedback(d={},key,{attempted=false,badInput=false,english=false}={}){
 const verdict=checkManualRequiredFields(d);if(verdict.fields[key])return '';
 const has=key==='distance'?filled(d.distance):key==='time'?[d.hours,d.minutes,d.seconds].some(filled):false;
 if(!attempted&&!has&&!badInput)return '';
 const t=(ja,en)=>english?en:ja;
 if(key==='distance'){
  if(badInput)return t('距離を数値で入力','Enter a number for distance.');
  if(!has)return t('距離を入力してください','Enter the distance.');
  if(Number(d.distance)>MANUAL_DISTANCE_MAX_KM)return t('10,000 km以下で入力','Enter 10,000 km or less.');
  if(Number(d.distance)<MANUAL_DISTANCE_MIN_KM)return t('0.01 km以上で入力','Enter at least 0.01 km.');
  return t('有効な距離を入力','Enter a valid distance.');
 }
 if(key==='time'){
  if(!has&&!badInput)return t('時間を入力してください','Enter the activity duration.');
  return t('有効な時間を分で入力','Enter a valid duration in minutes.');
 }
 if(key==='activity')return t('活動種目を選択してください','Choose an activity type.');
 return '';
}
export function paintRequiredFeedback(root,d,{attempted=false,english=false,editing=null}={}){
 const r=checkManualRequiredFields(d);
 for(const key of ['distance','time','activity']){
  const box=root.querySelector(`.rv-manual [data-required-field="${key}"]`);if(!box)continue;
  const input=box.querySelector('input'),note=box.querySelector('[data-og-error]');if(!note)continue;
  const bad=!!input?.validity.badInput;const has=key==='distance'?filled(d.distance):key==='time'?[d.hours,d.minutes,d.seconds].some(filled):false;
  const prior=note.textContent;const reason=editing===key&&!prior?'':requiredFeedback(d,key,{attempted,badInput:bad,english});
  const visible=!!reason;box.dataset.requiredOk=String(r.fields[key]);box.dataset.ogInputState=r.fields[key]?'valid':visible?'invalid':editing===key?'editing':has||bad?'pending':'empty';
  if(note.textContent!==reason)note.textContent=reason;note.hidden=!visible;
  const controls=input?[input]:[box];for(const control of controls){control.setAttribute('aria-invalid',String(visible));if(visible)control.setAttribute('aria-describedby',note.id);else control.removeAttribute('aria-describedby');}
 }
}
export function manualPage(state){
 const d=state.recordDraft,run=state.recordType==='run',s=courseSummary(d,state.recordCourseUi),required=checkManualRequiredFields(d);
 const date=escape(d.date);
 const en=globalThis.document?.documentElement?.lang==='en';
 const slopeText=en?s.slope.replace('ほぼ平坦','Mostly flat').replace('坂道は未設定','Slope not set')
  .replace('区間で設定','By section').replace('割合未入力','Shares not entered')
  .replace('上り','Uphill').replace('下り','Downhill').replace('平坦','Flat'):s.slope;
 const access=[
  ['#/record-course','course','コース・走行条件',s.courseName==='コース未設定'&&s.slope==='坂道は未設定'?((d.surfaceMode==='SINGLE'&&filled(d.primarySurface))||(d.surfaceMode==='MIXED'&&(state.recordCourseUi?.surfaceSelected||[]).length)?'入力あり':'未入力'):`<span data-user-authored>${en&&!filled(d.courseName)?'No course':escape(s.courseName)}</span> · ${escape(slopeText)}`],
  ['#/record-rof','rof','運動前後の疲労感',`前：${Number.isInteger(d.rofBefore)?d.rofBefore:'未入力'}・後：${Number.isInteger(d.rofAfter)?d.rofAfter:'未入力'}`],
  ['#/record-compare','gait','歩数・走り方',filled(d.steps)?(en?`${escape(d.steps)} steps · View details`:`歩数 ${escape(d.steps)} ・ 詳細を確認`):((d.runningFormat&&d.runningFormat!=='UNKNOWN')||(d.stepsProvenance&&d.stepsProvenance!=='UNKNOWN')?'入力あり':'未入力')],
  ['#/record-environment','environment','環境',filled(d.temperatureC)?`${en?'Temperature':'気温'} ${escape(d.temperatureC)}℃`:filled(d.environmentNote)?'環境メモあり':'未入力'],
  ['#/record-reflection','body','身体・使用品・メモ',filled(d.bodyObservation)||filled(d.shoeName)||filled(d.memo)?'入力あり':'未入力']
 ];
 return `<div class="record-v3 rv-manual"><header class="rv-head"><a href="#/record-start" class="rv-back rv-phone-only" aria-label="記録方法の選択へ戻る">‹</a><div><h1>手入力で記録</h1></div><details class="rv-screen-help"><summary aria-label="手入力の使い方">？</summary><p>活動・休養を行った日付を選びます。走行は距離・時間・活動種目を入力し、確認して保存します。追加情報は任意です。</p></details></header>
 <div class="rv-manual-grid"><section class="rv-panel rv-primary"><h2 class="rv-section-title">基本情報 <small class="rv-required-heading">必須</small></h2>
 <div class="rv-choice-row rv-record-type-slider" data-record-type-slider role="group" aria-label="記録の種類" style="--record-slide:${run?0:1}"><span class="rv-record-type-thumb" aria-hidden="true"></span>${[['run','走行'],['rest','休養']].map(([key,label])=>`<button type="button" data-record-type="${key}" aria-pressed="${state.recordType===key}" class="rv-record-type-option">${label}</button>`).join('')}</div>
 <label class="rv-field rv-date"><span>${run?'活動日':'休養日'}</span><span class="rl-date-control"><span class="rl-date-value" data-date-display aria-hidden="true">${date.replaceAll("-", "/")}</span><svg class="rl-date-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></svg><input aria-label="${run?'活動日':'休養日'}" data-draft="date" type="date" value="${date}"></span></label>
 ${run?`<div class="rv-numbers"><label class="rv-field" data-required-field="distance" data-required-ok="${required.fields.distance}" data-og-input-state="${required.fields.distance?'valid':filled(d.distance)?'invalid':'empty'}"><span>距離</span><div class="rv-unit-input"><input data-draft="distance" aria-label="距離（km）" aria-required="true" aria-invalid="${!required.fields.distance&&filled(d.distance)}" type="number" inputmode="decimal" min="0.01" max="10000" step="0.01" placeholder="例：5.00" value="${escape(d.distance)}"><em>km</em></div><small class="og-field-error" id="og-error-distance" data-og-error data-onboard-localized hidden></small></label>
 <label class="rv-field" data-required-field="time" data-required-ok="${required.fields.time}" data-og-input-state="${required.fields.time?'valid':[d.hours,d.minutes,d.seconds].some(filled)?'invalid':'empty'}"><span>時間</span><div class="rv-unit-input"><input data-draft="minutes" aria-label="時間（分）" aria-required="true" aria-invalid="${!required.fields.time&&[d.hours,d.minutes,d.seconds].some(filled)}" type="number" inputmode="decimal" min="0.01" max="100000" step="0.01" placeholder="例：30" value="${escape(d.minutes)}"><em>分</em></div><small class="og-field-error" id="og-error-time" data-og-error data-onboard-localized hidden></small></label></div>
 <div class="rv-gait-entry" role="group" aria-label="必須：記録の活動種目" data-required-field="activity" data-required-ok="${required.fields.activity}" data-og-input-state="${required.fields.activity?'valid':'empty'}">
  <div class="rv-gait-entry-title"><strong>活動種目</strong></div>
  <div class="rv-gait-options">${[['RUNNING','ランニング'],['JOGGING','ジョギング'],['WALK','ウォーキング']].map(([key,label])=>`<button type="button" data-manual-gait="${key}" aria-pressed="${d.activityGait===key}">${label}</button>`).join('')}</div>
  <button type="button" class="activity-knowledge-link" data-activity-knowledge><span>活動種目の違いを知る</span><span aria-hidden="true">▶︎</span></button><p class="og-field-error" id="og-error-activity" data-og-error data-onboard-localized hidden></p>
 </div>`:
 '<p class="rv-muted">休養日は日付と任意のメモを記録します。</p>'}
 </section>
 <div class="rv-bottom-actions"><button type="button" class="rv-main-button" data-open-record-review><span>入力内容を確認</span><span class="og-inline-direction" aria-hidden="true">›</span></button></div>
 <section class="rv-panel rv-secondary"><h2 class="rv-section-title"><span>追加情報</span><small class="og-optional-label">省略可</small></h2>
 <div class="rv-links">${(run?access:access.slice(3)).map(([url,icon,label,sub])=>`<a href="${url}" class="rv-link"><span class="rv-link-icon">${recordIcon(icon)}</span><span class="rv-link-content"><strong>${label}</strong><small>${sub}</small></span><span class="rv-chevron">›</span></a>`).join('')}</div></section></div></div>
 `;
}
export function recordMethodPage(isGpsPhone=true,gpsEnabled=true){return `<div class="record-v3 rv-method"><header class="rv-head"><h1>記録</h1><details class="rv-screen-help"><summary aria-label="記録方法の説明">？</summary><p>${gpsEnabled?'手入力かGPS測定を選びます。GPS測定はスマートフォンで利用できます。':'今回の公開版では手入力で記録します。GPS測定は利用対象外です。'}</p></details></header>
 <div class="rv-method-cards">
 <a class="rv-method-card rv-method-manual" href="#/record"><span class="rv-method-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="10" width="26" height="32" rx="4"/><path d="M15 10V6h12v4M14 19h14M14 26h8M14 33h7M25 35l3-8L40 15l5 5-12 12-8 3Z M37 18l5 5"/></svg></span><span><strong>手入力で記録</strong><small>走行距離・時間などを入力</small></span><span class="rv-chevron">›</span></a>
 ${(isGpsPhone||!gpsEnabled)?`<a class="rv-method-card rv-method-gps${gpsEnabled?'':' is-paused'}" href="#/measurement"><span class="rv-method-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="3.5" width="28" height="41" rx="5"/><path d="M21 8h6M21 40h6"/><path d="M24 34c-3-4-9-9-9-14a9 9 0 0 1 18 0c0 5-6 10-9 14Z"/><circle cx="24" cy="20" r="3"/></svg></span><span><strong>${gpsEnabled?'GPS測定を開始':'GPS測定'}</strong><small>${gpsEnabled?'スマホの位置情報を使用':'今回の公開版では利用対象外'}</small></span><span class="rv-chevron">›</span></a>`:`<div class="rv-method-card rv-method-gps is-unavailable" aria-disabled="true"><span class="rv-method-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="3.5" width="28" height="41" rx="5"/><path d="M21 8h6M21 40h6"/><path d="M24 34c-3-4-9-9-9-14a9 9 0 0 1 18 0c0 5-6 10-9 14Z"/><circle cx="24" cy="20" r="3"/></svg></span><span><strong>GPS測定</strong><small>スマートフォンで利用できます</small></span><span class="rv-method-unavailable">対象外</span></div>`}
 </div></div>`;}
function courseValue(d,key){return escape(d[key]);}
function slopeSection(d,ui,manual=false){
 const mode=d.gradeMode||'UNKNOWN',flat=derivedFlat(d),has=mode==='SUMMARY',up=filled(d.upPercent)?d.upPercent:null,down=filled(d.downPercent)?d.downPercent:null;
 const tile=(key,name,v)=>`<button type="button" data-rv-slope-tile="${key}" class="rv-slope-tile ${ui.slope===key&&key!=='flat'?'is-selected':''}" aria-pressed="${ui.slope===key&&key!=='flat'}" ${key==='flat'?'disabled':''}><span>${name} <b>${v===null?'—':escape(v)+'%'}</b></span><i class="rv-slope-${key}"></i></button>`;
 const active=ui.slope==='down'?'down':'up',chosen=active==='up'?up:down,other=active==='up'?down:up,maximum=other===null?100:100-Number(other);
 return `<section class="rv-panel"><h2 class="rv-section-title">坂道の構成</h2>
 ${optionGroup('data-rv-grade',[['UNKNOWN','不明'],['FLAT','平坦'],['SUMMARY','割合'],['SECTIONS','区間']],mode)}
 ${has?`<div class="rv-slopes">${tile('up','上り',up)}${tile('down','下り',down)}${tile('flat','平坦',flat)}</div>
 <div class="rv-mix"><span class="rv-mix-up" style="width:${up===null?0:Number(up)}%"></span><span class="rv-mix-down" style="width:${down===null?0:Number(down)}%"></span><span class="rv-mix-flat" style="flex:1"></span></div>
 <div class="rv-fine"><div class="rv-fine-top"><strong>${active==='up'?'上り':'下り'}を調整</strong><label>割合 <input type="number" aria-label="${active==='up'?'上り':'下り'}の割合を直接入力" data-rv-slope-number min="0" max="${maximum}" step="1" value="${chosen===null?'':escape(chosen)}" placeholder="未入力"> %</label></div>
 <div class="rv-fine-control"><button type="button" data-rv-step="-1" aria-label="1%減らす">−</button><input data-rv-slope-range type="range" min="0" max="${maximum}" step="1" value="${chosen===null?0:escape(chosen)}" aria-label="割合をスライダーで調整"><button type="button" data-rv-step="1" aria-label="1%増やす">＋</button></div></div><p class="rv-hint">上り・下りの両方を入力すると、平坦は自動で計算されます。</p>`:
 mode==='SECTIONS'?segmentSection(d,ui,manual):'' }
 </section>`;
}
export function sectionShareProgress(d,ui){
 const count=ui.sections;
 const shares=Array.from({length:count},(_,i)=>d['sectionShare'+i]);
 const entered=shares.filter(filled);
 const values=entered.map(Number);
 const invalid=values.some(n=>!Number.isFinite(n)||n<0||n>100);
 const total=invalid?null:Math.round(values.reduce((sum,n)=>sum+n,0)*10)/10;
 const complete=count>0&&entered.length===count&&!invalid&&Math.abs(total-100)<=.01;
 const text=count===0?'区間を追加してください。':invalid?'区間割合に範囲外の値があります。':`区間割合 ${entered.length} / ${count} 件入力・入力分の合計 ${total}%${complete?'（100%）':''}`;
 return {text,complete,count,entered:entered.length,total,invalid};
}
export function sectionShareProgressMarkup(progress){
 if(!progress.count||progress.invalid)return escape(progress.text);
 return `<span class="rv-r7-stat"><span>入力済み区間</span><strong>${progress.entered} / ${progress.count}</strong></span><span class="rv-r7-stat"><span>${progress.entered===progress.count?'割合の合計':'入力分の合計'}</span><strong>${progress.total}%</strong></span>`;
}
function segmentSection(d,ui,manual=false){
 const count=ui.sections;
 const progress=sectionShareProgress(d,ui);
 return `<div class="rv-section-rows"><p class="rv-hint">最大5区間。割合の合計は100%です。</p>${manual?`<div class="rv-section-progress ${progress.complete?'is-complete':''}" data-rv-section-progress data-rv-r7-progress role="status">${sectionShareProgressMarkup(progress)}</div>`:`<p class="rv-section-progress ${progress.complete?'is-complete':''}" data-rv-section-progress role="status">${progress.text}</p>`}
 ${Array.from({length:count},(_,i)=>`<div class="rv-section-row"><div class="rv-section-row-head"><strong>区間 ${i+1}${manual?'':` <small>${filled(d['sectionShare'+i])?'割合 '+escape(d['sectionShare'+i])+'%':'割合 未入力'}</small>`}</strong><button type="button" data-rv-remove="${i}" aria-label="区間 ${i+1} を削除">削除</button></div>
 <div class="rv-section-fields"><label>割合 (%)<input type="number" inputmode="decimal" min="0" max="100" step="0.1" data-draft="sectionShare${i}" value="${courseValue(d,'sectionShare'+i)}"></label>
 <label>坂道<select data-draft="sectionDirection${i}">${choose(DIRECTIONS,d['sectionDirection'+i])}</select></label>
 <label>傾斜 (%)<input data-draft="sectionGrade${i}" type="number" min="0" max="100" step="0.1" inputmode="decimal" value="${courseValue(d,'sectionGrade'+i)}"></label>
 <label>路面<select data-draft="sectionSurface${i}">${choose([['UNKNOWN','不明'],...SURFACES],d['sectionSurface'+i])}</select></label></div></div>`).join('')}
 <button type="button" class="rv-add" data-rv-add ${count>=5?'disabled':''}>＋ 区間を追加（${count} / 5）</button><p class="rv-hint">空欄は0%として扱いません。</p></div>`;
}

export function surfaceShareState(d,ui){
 const selected=ui.surfaceSelected||[];
 const active=selected.includes(ui.surfaceFocus)?ui.surfaceFocus:selected[0]||null;
 const share=k=>{const v=d['surface'+k];return filled(v)&&Number.isFinite(Number(v))?Number(v):null;};
 const total=selected.reduce((n,k)=>n+(share(k)??0),0);
 const others=selected.filter(k=>k!==active).reduce((n,k)=>n+(share(k)??0),0);
 const max=Math.max(0,Math.min(100,100-others));
 const valid=selected.length>=2&&selected.every(k=>share(k)!==null&&share(k)>0&&share(k)<=100)&&Math.abs(total-100)<.001;
 return {selected,active,share,total,max,valid};
}
function surfaceSection(d,ui){
 const mode=d.surfaceMode||'UNKNOWN';
 const selected=mode==='SINGLE'?(d.primarySurface?[d.primarySurface]:[]):ui.surfaceSelected;
 const state=surfaceShareState(d,ui),active=state.active,chosen=active?state.share(active):null;
 const tiles=mode==='UNKNOWN'?'':
 `<div class="rv-surfaces">${SURFACES.map(([k,label])=>`<button type="button" data-rv-surface="${k}" aria-label="${escape(label)}" aria-pressed="${selected.includes(k)}" class="rv-surface-tile ${selected.includes(k)?'is-selected':''}"><span>${label}</span>${mode==='MIXED'&&selected.includes(k)?`<b data-rv-surface-tile-value="${k}">${state.share(k)===null?'—':escape(state.share(k))+'%'}</b>`:`<span aria-hidden="true">${selected.includes(k)?'●':'○'}</span>`}</button>`).join('')}</div>`;
 const mix=mode==='MIXED'&&selected.length?`<div class="rv-surface-head"><h3>路面の割合</h3><strong class="${state.valid?'rv-ok':'rv-invalid'}" data-rv-surface-total>合計 ${state.total}% / 100%</strong></div>
 <div class="rv-surface-mix" role="img" aria-label="入力済み路面割合">${state.selected.map((k,i)=>`<span class="rv-surface-mix-part" data-rv-surface-bar="${k}" style="width:${Math.max(0,Math.min(100,state.share(k)??0))}%;--surface-color:var(--surface-color-${i%4})"></span>`).join('')}</div>
 <div class="rv-surface-pick" role="group" aria-label="割合を調整する路面を選択">${selected.map(k=>`<button type="button" data-rv-surface-focus="${k}" aria-pressed="${active===k}">${names[k]} <b data-rv-surface-pick-value="${k}">${state.share(k)===null?'—':escape(state.share(k))+'%'}</b></button>`).join('')}</div>
 <div class="rv-fine rv-surface-fine"><div class="rv-fine-top"><strong>${names[active]}を調整</strong><label>割合 <input type="number" aria-label="${names[active]}の割合を直接入力" data-rv-surface-value="${active}" min="0" max="${state.max}" step="1" value="${chosen===null?'':escape(chosen)}" placeholder="未入力"> %</label></div>
 <div class="rv-fine-control"><button type="button" data-rv-surface-step="-1" aria-label="割合を1%減らす">−</button><input data-rv-surface-range="${active}" type="range" min="0" max="${state.max}" step="1" value="${chosen===null?0:escape(chosen)}" aria-label="${names[active]}の割合をスライダーで調整"><button type="button" data-rv-surface-step="1" aria-label="割合を1%増やす">＋</button></div></div>
 <p class="rv-hint ${state.valid?'rv-ok':'rv-invalid'}" data-rv-surface-warning>${state.valid?'割合の合計は100%です。':'選択した路面の割合を合計100%にしてください。'}</p>`:'';
 return `<section class="rv-panel"><h2 class="rv-section-title">路面の種類</h2>${optionGroup('data-rv-surface-mode',[['UNKNOWN','不明'],['SINGLE','1種類'],['MIXED','複数・割合']],mode)}${tiles}${mix}</section>`;
}
// Localize only system-generated course notices, preserving the course name verbatim.
// State and storage remain language-independent; translate at render time.
const COURSE_NOTICE_EN=Object.freeze({
  "この端末の保存領域にアクセスできません": "Storage is unavailable on this device.",
  "保存コースを安全に読み取れません。元のデータは変更しません": "Saved courses could not be read safely. Original data is unchanged.",
  "コースの入力を確認できません": "The course input could not be verified.",
  "80文字以内のコース名を入力してください": "Enter a course name of up to 80 characters.",
  "コースの坂道・路面の条件を確認してください": "Check the course gradient and surface conditions.",
  "保存されたコースを使用できません": "The saved course cannot be used.",
  "保存できるデータ容量を超えました": "The storage size limit has been exceeded.",
  "ほかの画面で保存コースが変更されています。再読込してください": "Saved courses have changed in another view. Reload the page.",
  "保存した内容を確認できませんでした。再読込してください": "The saved content could not be verified. Reload the page.",
  "保存領域に書き込めませんでした。元のコースを確認してください": "Could not write to storage. Check the original course.",
  "更新対象の保存コースが見つかりません": "The saved course to update was not found.",
  "保存コースは最大50件です": "You can save up to 50 courses.",
  "削除対象のコースがありません": "The course to delete was not found.",
  "削除対象を再確認してください": "Check which course you want to delete.",
  "保存したコースを削除しました。現在の入力内容や走行記録は変更されません": "The saved course was deleted. The current entry and activity records are unchanged.",
  "上り・下りの割合を両方入力し、合計100%以下にしてください。": "Enter both uphill and downhill shares, with a total of 100% or less.",
  "区間を追加してください。": "Add a segment.",
  "各区間の割合の合計を100%にしてください。": "Segment shares must add up to 100%.",
  "路面を1種類選択してください。": "Select one surface.",
  "路面を2種類以上選択してください。": "Select at least two surfaces.",
  "選択した路面の割合を合計100%にしてください。": "Selected surface shares must add up to 100%."
});
export function localizeCourseNotice(message,language='ja'){
 const raw=String(message??'');if(language!=='en'||!raw)return raw;
 const saved=/^「([\s\S]*)」を保存しました$/.exec(raw);
 if(saved)return 'Saved “'+saved[1]+'”.';
 const loaded=/^「([\s\S]*)」を今回のコースとして読み込みました$/.exec(raw);
 if(loaded)return 'Loaded “'+loaded[1]+'” for this entry.';
 if(Object.hasOwn(COURSE_NOTICE_EN,raw))return COURSE_NOTICE_EN[raw];
 const parts=raw.split(' ');
 if(parts.every(p=>Object.hasOwn(COURSE_NOTICE_EN,p)))return parts.map(p=>COURSE_NOTICE_EN[p]).join(' ');
 return raw;
}
export function coursePage(state,ui,library={ok:true,records:[]},fromHome=false,language='ja'){
 const t=(ja,en)=>language==='en'?en:ja;
 const d=state.recordDraft,s=courseSummary(d,ui),summary=localizeCourseNotice(state.recordCourseUi?.notice,language);
 const selected=ui.selectedPresetId||'',pending=ui.pendingDelete||'',records=library.ok?library.records:[];
 const selectedPreset=selected&&library.ok?records.find(p=>p.id===selected):null;
 // A saved preset and the editable draft are separate. Show only the last
 // loaded preset here; editing the draft does not change the stored template.
 const conditions=p=>{const v=courseSummary(p.data,initialCourseUi(p.data));return `<small class="rv-preset-conditions"><span data-rv-preset-grade>${escape(v.slope)}</span><span aria-hidden="true"> / </span><span data-rv-preset-surface>${escape(v.surface)}</span></small>`;};
 const info=p=>`<span class="rv-course-row-copy"><strong data-user-authored>${escape(p.data.courseName)}</strong>${conditions(p)}${p.id===selected?'<small class="rv-course-loaded">'+t('読込済み','Loaded')+'</small>':''}</span>`;
 const listing=mode=>records.slice().reverse().map(p=>`<article class="rv-preset-item rv-library-row" data-course-row="${escape(p.id)}">${mode==='pick'?`<button type="button" class="rv-library-choice" data-course-use="${escape(p.id)}">${info(p)}<span aria-hidden="true" class="rv-library-arrow">›</span></button>`:`<div class="rv-library-manage-row">${info(p)}<button type="button" aria-label="${t('削除…','Delete…')} · ${escape(p.data.courseName)}" class="rv-library-delete rv-delete-review" data-course-delete="${escape(p.id)}">${t('削除…','Delete…')}</button></div>${pending===p.id?`<div class="rv-course-confirm" role="group" aria-label="${t('コース削除の確認','Confirm course deletion')}"><p><span>${t('削除するコース：','Course to delete:')}</span> <strong data-user-authored>${escape(p.data.courseName)}</strong><br><span>${t('保存済みの走行記録は変わりません。','Saved activity records will not change.')}</span></p><button type="button" data-course-confirm-delete="${escape(p.id)}">${t('削除を確定','Confirm deletion')}</button><button type="button" data-course-cancel-delete>${t('キャンセル','Cancel')}</button></div>`:''}`}</article>`).join('');
 const dialog=mode=>`<dialog class="rv-course-library" data-course-dialog="${mode}" data-course-revision="${escape(library.revision??0)}" aria-labelledby="rv-course-${mode}-title"><header class="rv-library-head"><h2 id="rv-course-${mode}-title" tabindex="-1">${mode==='pick'?t('コースを選ぶ','Choose a course'):t('保存コースを管理','Manage saved courses')}</h2><button type="button" data-course-close autofocus aria-label="${t('閉じる','Close')}">×</button></header><p class="rv-library-help">${mode==='pick'?t('選択すると今回の入力に反映します。','Choosing a course applies it to this entry.'):t('削除は保存コースだけが対象です。過去の走行記録は変わりません。','Deletion affects saved courses only, not past activity records.')}</p><label class="rv-library-search"><span>${t('コース名で検索','Search by course name')}</span><input type="search" data-course-search autocomplete="off" maxlength="80" placeholder="${t('コース名','Course name')}"></label><div class="rv-library-count" role="status"><span data-course-visible-count>${records.length}</span> / ${records.length}</div><div class="rv-library-list" data-course-scroll>${listing(mode)}<p data-course-no-match hidden>${t('該当するコースはありません。','No matching courses.')}</p></div>${summary?'<p class="rv-library-notice" role="status" data-inquiry-localized>'+escape(summary)+'</p>':''}</dialog>`;
 const quickSave=selectedPreset?`<div class="rv-inline-preset-tools" role="group" aria-label="選択中の保存コース"><div class="rv-course-save-actions"><button type="button" data-course-save>保存コースを更新</button><button type="button" data-course-save-new>別名で保存</button></div></div>`:'';
  return `<div class="record-v3 rv-course rv-proposed-desk${fromHome?'':' rv-optional-course'}">
 <header class="rv-head"><a href="${fromHome?'#/home':'#/record'}" class="rv-back" aria-label="${fromHome?'ホーム':'手入力'}へ戻る">‹</a><div><h1>コース・走行条件</h1></div><details class="rv-screen-help"><summary aria-label="コースと走行条件の使い方">？</summary><p>コース名・坂道・路面を確認します。不明な条件は「不明」を選べます。「条件を反映して記録に戻る」は今回の入力に反映し、保存コースは次回も再利用できます。保存コースの編集・削除は過去の記録を変更しません。</p></details></header>
 ${fromHome?`<div class="rv-flow-rail" aria-label="操作の順番"><span><b>01</b> コースを選ぶ<small>保存済み・新規作成</small></span><span><b>02</b> 条件を整える<small>坂道・路面</small></span><span><b>03</b> ${selectedPreset?'内容を確認':'使い方を選ぶ'}<small>今回の記録${selectedPreset?'':'・保存コース'}</small></span></div>`:''}
 <div class="rv-course-grid rv-course-flow">
 <section class="rv-panel rv-course-setup rv-course-step" aria-label="コースの選択と名前"><div class="rv-section-title rv-block-heading"><span class="rv-step-index">01</span><h2 data-rv-course-heading>コースの選択</h2><small data-rv-course-count>${library.ok?'保存済み '+records.length+'件':'読取失敗'}</small></div>
 <div class="rv-course-select-strip"><div class="rv-block-label"><strong>${t('保存コース','Saved courses')}</strong></div>${library.ok?(records.length?`<button type="button" class="rv-course-picker" data-course-open="pick" aria-haspopup="dialog"><span class="rv-course-row-copy">${selectedPreset?info(selectedPreset):'<strong>'+t('保存コースを選ぶ','Choose a saved course')+'</strong>'}</span><span aria-hidden="true">⌄</span></button><div class="rv-library-manage-link"><button type="button" data-course-open="manage" aria-haspopup="dialog">${t('保存コースを管理','Manage saved courses')}</button></div>`:'<p class="rv-empty-mini">'+t('保存したコースはありません。','No saved courses yet.')+'</p>'):'<p class="rv-error" role="alert" data-inquiry-localized>'+escape(localizeCourseNotice(library.reason,language))+'</p>'}</div>
 <div class="rv-course-name-inline"><label class="rv-field"><span>コース名 <small>${fromHome?'保存コースの保存・更新時のみ必須／走行記録では任意':'コース保存時のみ必須'}</small></span><input type="text" maxlength="80" data-draft="courseName" value="${courseValue(d,'courseName')}" placeholder="例：川沿い往復"></label></div>
 ${fromHome?quickSave:''}
 </section>
 <section class="rv-panel rv-course-conditions rv-course-step" aria-label="坂道と路面の条件"><div class="rv-section-title rv-block-heading"><span class="rv-step-index">02</span><h2>今回の走行条件</h2></div>
 ${fromHome?'':`<button type="button" data-conditions-jump>${t('設定内容の確認へ ↓','Review conditions ↓')}</button>`}<div class="rv-condition-pair">${slopeSection(d,ui,!fromHome).replace('class="rv-panel"','class="rv-panel rv-step-slope"')}${surfaceSection(d,ui).replace('class="rv-panel"','class="rv-panel rv-step-surface"')}</div></section>
 <section class="rv-panel rv-course-summary rv-course-step"><div class="rv-section-title rv-block-heading"><span class="rv-step-index">03</span><h2>設定内容の確認</h2></div>
 <div class="rv-summary-facts"><div class="rv-summary-line"><span>コース名</span><strong data-rv-summary-name${filled(d.courseName)?' data-user-authored':''}>${escape(d.courseName||'未入力')}</strong></div><div class="rv-summary-line"><span>坂道</span><strong data-rv-summary-slope>${escape(s.slope)}</strong></div><div class="rv-summary-line"><span>路面</span><strong data-rv-summary-surface>${escape(s.surface)}</strong></div></div>
 ${!fromHome?`<div class="rv-r6-current-hint">今回の記録に使用する条件</div>`:''}
 ${!selectedPreset?`<div class="rv-summary-actions"><div class="rv-commit-group rv-commit-group--save">
  <div class="rv-commit-label">${fromHome?'次回も再利用する場合だけ保存コースとして残す':'次回も使う場合'}</div>
  <div class="rv-course-save-actions"><button type="button" data-course-save ${!library.ok?'disabled':''}>コースを保存</button></div>
  </div></div>`:''}
 ${!fromHome&&selectedPreset?`<div class="rv-r6-reuse"><p>次回も使うコースを更新・保存</p>${quickSave}</div>`:''}
 ${summary?`<div class="rv-error" role="alert" data-inquiry-localized>${escape(summary)}</div>`:''}
 </section>
 <footer class="rl-record-footer rv-course-return">
   <button type="button" data-rv-apply class="rv-main-button rl-record-return">条件を反映して記録に戻る <span aria-hidden="true">→</span></button>
 </footer>
 </div>${library.ok&&records.length?dialog('pick')+dialog('manage'):''}</div>`;
}
export function courseReadiness(d,ui){
 const errors=[];
 if(d.gradeMode==='SUMMARY'&&(derivedFlat(d)===null))errors.push('上り・下りの割合を両方入力し、合計100%以下にしてください。');
 if(d.gradeMode==='SECTIONS'){
  if(!ui.sections)errors.push('区間を追加してください。');
  else {
   const shares=Array.from({length:ui.sections},(_,i)=>d['sectionShare'+i]);
   if(shares.some(v=>!filled(v)||!Number.isFinite(Number(v))||Number(v)<0||Number(v)>100)||Math.abs(shares.reduce((a,v)=>a+(filled(v)?Number(v):0),0)-100)>.01)errors.push('各区間の割合の合計を100%にしてください。');
  }
 }
 if(d.surfaceMode==='SINGLE'&&!d.primarySurface)errors.push('路面を1種類選択してください。');
 if(d.surfaceMode==='MIXED'){
  if(ui.surfaceSelected.length<2)errors.push('路面を2種類以上選択してください。');
  else if(ui.surfaceSelected.some(k=>!filled(d['surface'+k])||!Number.isFinite(Number(d['surface'+k]))||Number(d['surface'+k])<=0)||Math.abs(ui.surfaceSelected.reduce((sum,k)=>sum+Number(d['surface'+k]),0)-100)>.01)errors.push('選択した路面の割合を合計100%にしてください。');
 }
 return errors;
}
export function initialCourseUi(d){
 const selected=SURFACES.map(x=>x[0]).filter(k=>filled(d['surface'+k])&&Number(d['surface'+k])>0);
 const used=Array.from({length:5},(_,i)=>i).filter(i=>filled(d['sectionShare'+i])||filled(d['sectionGrade'+i])||d['sectionSurface'+i]!=='UNKNOWN'&&filled(d['sectionSurface'+i]));
 return {slope:'up',surfaceSelected:selected,surfaceFocus:selected[0]||null,sections:used.length?Math.max(...used)+1:0,notice:''};
}