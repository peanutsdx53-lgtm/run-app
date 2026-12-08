/* Real GPS presentation. Unlike the former mock, the UI never fabricates metrics.
 * Measurement is user-triggered and GPS samples remain device-local by default.
 */
import {GPS_ACTIVITY,formatGpsClock,gpsPace,isGpsGoalValid} from './gpsMeasurementCore.js';
import {gpsEnergyDisplay} from './gpsEnergyDisplay.js';
import {updateGpsLiveMap} from './gpsLiveMap.js';
import {SURFACES} from './recordExperience.js';
import {saveReviewScope} from './saveReviewShared.js?v=20261202.2.12';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gpsIcon='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg>';
const opt=(data,selected)=>data.map(([key,label])=>`<option value="${key}" ${selected===key?'selected':''}>${label}</option>`).join('');
function format(s,elapsedMs){const energy=gpsEnergyDisplay({...s,elapsedMs});return {distance:(s.distanceM/1000).toFixed(2),time:formatGpsClock(elapsedMs),pace:gpsPace(s.distanceM,elapsedMs),energy};}
const canSave=s=>s.distanceM>=10&&s.accepted>=2;
const flagCards=s=>`<details class="gps-flag-review"><summary><strong>⚑ フラッグのメモ</strong><span>${s.flags.length}地点・任意</span></summary><div class="gps-flag-review-body"><p>地点の出来事を記録できます。メモと位置は「コースと動的結果用データを保存する」を選んだ場合だけ保存されます。</p>${s.flags.map((f,i)=>`<label class="gps-flag-note-card"><span class="gps-flag-note-heading"><b>⚑ ${i+1}</b><strong>${f.km.toFixed(2)} km の地点</strong></span><span class="gps-flag-note-label">この地点のメモ <small>省略可</small></span><textarea data-gps-flag-note="${esc(f.id)}" maxlength="240" rows="2" placeholder="例：上り坂に入った、足が重く感じた">${esc(f.note)}</textarea></label>`).join('')}</div></details>`;
const reportedScore=score=>Number.isInteger(score)&&score>=0&&score<=10?score+' / 10':'未回答';
const gpsSurfaceChoices=[['UNKNOWN','不明・回答しない'],...SURFACES];
// Time counts active session time even before the first accepted GPS position.
// State text deliberately distinguishes a running timer from received GPS points.
export function gpsMeasurementStatus(s){
 if(s.phase==='running')return s.positionError?'測位を確認してください':s.lastPosition?'GPS受信中・計測中':'位置取得待ち・計測中';
 if(s.phase==='paused')return '一時停止中';
 if(s.phase==='finished')return '計測終了';
 return '開始前';
}
export function gpsPositionIndicator(s){
 if(s.phase!=='running')return 'gps-v2-dot--pause';
 if(s.positionError)return 'gps-v2-dot--error';
 return s.lastPosition?'':'gps-v2-dot--waiting';
}
export function gpsGoalProgress(s,elapsedMs=0){
 if(s.goalMode==='free')return '';
 const value=Number(s.goalValue);
 if(!(value>0&&Number.isFinite(value)))return '';
 const unit=s.goalMode==='distance'?'km':'分';
 const remaining=s.goalMode==='distance'
  ?Math.max(0,value-(s.distanceM||0)/1000).toFixed(2)+' km'
  :formatGpsClock(Math.max(0,value*60000-elapsedMs));
 return s.goalReached?'目標に到達しました。測定は自動で終了しません。'
  :'目標 '+value+' '+unit+' ／ 残り '+remaining;
}
export function gpsReviewPage(s,elapsedMs=0,experience={},reviewUi={}){
 if(s.phase!=='finished')return '<section class="gps-v2 gps-review" data-gps-review><h1>GPS記録内容の確認</h1><p role="alert">終了したGPS測定がありません。未保存の記録は再読込後に復元できません。</p><a href="#/measurement">GPS測定へ戻る</a></section>';
 const data=format(s,elapsedMs);
 const ready=canSave(s);
 return '<div class="gps-v2 gps-review" data-gps-review><header class="gps-v2-header"><a href="#/measurement" class="gps-v2-back" aria-label="測定終了画面へ戻る">‹</a><div><h1>GPS記録内容の確認</h1></div><details class="rl-screen-help"><summary aria-label="GPS記録内容の確認方法">？</summary><p>取得した測定内容を確認し、保存対象を選択します。軌跡の保存と、運動前後の疲労感・本人申告は区別して扱います。</p></details></header>'+
 '<section class="gps-v35-panel gps-review-facts"><h2>GPSで取得した記録</h2><dl><div class="gps-review-activity"><dt>活動</dt><dd>'+esc(GPS_ACTIVITY[s.activity])+'</dd></div><div class="gps-review-metric"><dt>GPS移動距離</dt><dd><strong>'+data.distance+'</strong><small>km</small></dd></div><div class="gps-review-metric"><dt>測定した活動時間</dt><dd><strong>'+data.time+'</strong></dd></div><div class="gps-review-metric"><dt>平均ペース</dt><dd><strong>'+data.pace+'</strong><small>/km</small></dd></div></dl></section>'+
 '<section class="gps-v35-panel gps-review-subjective"><h2>任意の記録</h2>'+
 '<div class="gps-review-surface"><label for="gps-reported-surface"><span class="gps-review-surface-heading"><strong>路面（本人入力・任意）</strong><small>GPSでは測定していません</small></span><select id="gps-reported-surface" data-gps-surface>'+opt(gpsSurfaceChoices,experience.surface||'UNKNOWN')+'</select></label><details><summary>路面について</summary><p>GPSから路面は判定できません。本人が把握している場合だけ選択してください。複数の路面を通った場合や不確かな場合は「不明・回答しない」を選べます。路面の回答はGPS距離・時間・文献参考値を変更しません。</p></details></div>'+
 '<div class="gps-review-rof-pair"><p class="gps-review-rof-before"><span>運動前</span><output>'+reportedScore(experience.rofBefore)+'</output></p><a href="#/gps-rof" class="gps-rof-link" data-gps-rof-entry="after"><span><strong>運動後の疲労感</strong><small>任意・イラストで選択</small></span><output>'+reportedScore(experience.rofAfter)+'</output><span aria-hidden="true">›</span></a></div>'+
 '<p class="gps-review-provenance">疲労感は本人の任意回答（0〜10）です。0は回答済み、未回答は未回答のまま保存します。「運動前／後」の区分だけで実際の時間的前後差を判定しません。</p>'+
 '<label class="gps-review-note">今回の気づき・メモ（任意）<textarea data-gps-note maxlength="500" rows="3" placeholder="次に確かめたいこと、気づいたことなど">'+esc(experience.memo||'')+'</textarea></label>'+
 '</section>'+
 '<section class="gps-v35-panel gps-review-save"><h2>保存する</h2>'+saveReviewScope({source:'gps',routeOptIn:experience.saveRoute===true,notice:reviewUi.notice||'',busy:!!reviewUi.saving})+'<p class="gps-review-storage-note">記録の距離・時間と本人の任意回答をこの端末に保存します。位置情報を含むコース詳細は、次のチェックを入れた場合だけ追加保存します。</p>'+
 '<label class="gps-live-checkbox"><input type="checkbox" data-gps-save-route '+(experience.saveRoute?'checked':'')+'><span><b>コースと動的結果用データを保存する</b><small>位置・速度・フラッグを含みます。初期OFFで、本人が選んだ場合だけ保存します。</small></span></label>'+
 (s.flags?.length?flagCards(s):'')+
 '<div class="gps-live-actions"><button type="button" data-gps-action="save" class="gps-v2-button gps-v2-primary" '+(ready&&!reviewUi.saving?'':'disabled')+'>'+(reviewUi.notice?'同じ保存操作を再確認':'走行記録を保存する')+'</button><a href="#/measurement" class="gps-v2-button gps-v2-secondary">測定終了画面に戻る</a></div>'+
 (!ready?'<p role="alert">有効なGPS移動距離が10m未満のため保存できません。</p>':'')+'</section></div>';
}
const goalHint=s=>s.goalMode==='time'?'目標時間を入力してください（0.1〜1000分）。':s.goalMode==='distance'?'目標距離を入力してください（0.1〜1000km）。':'';
export function updateGpsGoalControls(root,s){
 if(!root||s.phase!=='ready')return;
 const valid=isGpsGoalValid(s),input=root.querySelector('[data-gps-goal-value]'),hint=root.querySelector('[data-gps-goal-hint]'),start=root.querySelector('[data-gps-action="start"]');
 if(input){input.required=s.goalMode!=='free';input.disabled=s.goalMode==='free';input.setAttribute('aria-invalid',String(!valid));}
 if(hint){hint.hidden=valid;const copy=goalHint(s);if(hint.dataset.copy!==copy){hint.dataset.copy=copy;hint.textContent=copy;}}
 if(start){start.disabled=!valid;if(valid)start.removeAttribute('aria-describedby');else start.setAttribute('aria-describedby','gps-goal-hint');const copy=valid?'位置情報を許可して測定開始':'目標を入力すると開始できます';if(start.dataset.copy!==copy){start.dataset.copy=copy;start.textContent=copy;}}
}
export function measurementPage(s,elapsedMs=0,experience={},reviewUi={}){
 const ready=s.phase==='ready',active=s.phase==='running',paused=s.phase==='paused',finished=s.phase==='finished',working=active||paused;
 const data=format(s,elapsedMs);
 const status=gpsMeasurementStatus(s),goalValid=isGpsGoalValid(s);
 const goal=gpsGoalProgress(s,elapsedMs);
 const actions=working?`<div class="gps-live-actions gps-live-actions--measuring ${active?'':'gps-live-actions--paused'}" role="group" aria-label="測定中の操作">${active?`<button data-gps-action="flag" class="gps-v2-button gps-v2-secondary gps-action-flag" type="button">⚑ フラッグ <span data-gps-flag-count>${s.flags.length?`(${s.flags.length})`:''}</span></button>`:''}<button data-gps-action="${active?'pause':'resume'}" class="gps-v2-button gps-v2-primary gps-action-pause" type="button">${active?'一時停止':'測定を再開'}</button><button data-gps-action="finish" class="gps-v2-button gps-action-finish" type="button">測定を終了</button></div>`:'';

 return `<div class="gps-v2 gps-v35" data-measurement-v2 data-gps-live-page data-phase="${s.phase}">
  <header class="gps-v2-header"><a class="gps-v2-back" href="#/record-start" aria-label="記録方法へ戻る">‹</a><div><h1>GPSで走行を記録</h1></div><details class="rl-screen-help"><summary aria-label="GPS測定の使い方">？</summary><p>測定開始時に位置情報の許可を確認します。未保存の測定はアプリ終了・再読み込みで失われます。測定中に別画面へ移動すると一時停止します。測位には誤差があり、軌跡は本人が選んだ場合だけ端末に保存します。 GPS測定は年齢を問わず利用でき、体重登録も任意です。推定消費カロリーは走行・ジョギングの平均速度と登録体重（25〜180kg）を使う概算です。原典は19〜59歳の成人の平坦な走行を対象とするため、他の年齢や条件では参考としての適用が限られます。安静時の消費分を含み、掲載速度の間は最も近い掲載区分を使います。個人の実測値や減量目標には使用しません。</p></details></header>
  ${ready&&reviewUi.pendingSave?'<section class="gps-v35-panel gps-recovery" data-gps-recovery role="status"><strong>前回のGPS保存結果が未確認です</strong><p>測定内容は再読込で復元できません。前回の測定が保存済みかどうかを確認できます。新しく測定を始めても前回の記録は自動保存しません。</p><button type="button" class="gps-v2-button gps-v2-secondary" data-gps-action="recover">前回の保存結果を確認</button></section>':''}
  <div class="gps-live-steps" aria-label="操作順序"><span class="${ready?'is-current':''}" ${ready?'aria-current="step"':''}><b>01</b> 準備</span><span class="${working?'is-current':''}" ${working?'aria-current="step"':''}><b>02</b> 測定</span><span class="${finished?'is-current':''}" ${finished?'aria-current="step"':''}><b>03</b> 保存</span></div>
  ${ready?`<section class="gps-v35-panel gps-live-prep"><div class="gps-live-section-head"><b>01</b><div><h2>今回の活動</h2></div></div>
   <div class="gps-activity-surface"><label for="gps-activity"><span class="gps-activity-icon">${gpsIcon}</span><span><small>運動の形式</small><select id="gps-activity" data-gps-activity>${opt(Object.entries(GPS_ACTIVITY),s.activity)}</select></span><span class="gps-activity-arrow" aria-hidden="true">⌄</span></label></div>
   <p class="activity-knowledge-copy">実際の歩き方・走り方に合う種目を選びます。</p><button type="button" class="activity-knowledge-link" data-activity-knowledge><span>活動種目の違いを知る</span><span aria-hidden="true">→</span></button>
   <div class="gps-live-prep-grid"><label>測定の目標<select data-gps-goal-mode>${opt([['free','目標なし'],['time','時間で設定'],['distance','距離で設定']],s.goalMode||'free')}</select></label><label ${s.goalMode==='free'?'hidden':''}>${s.goalMode==='time'?'目標時間（分）':'目標距離（km）'}<span class="gps-goal-input"><input type="number" data-gps-goal-value inputmode="decimal" step="0.1" min="0.1" max="1000" aria-describedby="gps-goal-hint" aria-invalid="${!goalValid}" ${s.goalMode==='free'?'disabled':'required'} value="${esc(s.goalValue||'')}"><small>${s.goalMode==='time'?'分':'km'}</small></span></label><p id="gps-goal-hint" data-gps-goal-hint data-copy="${esc(goalHint(s))}" ${goalValid?'hidden':''} role="status">${esc(goalHint(s))}</p></div>
   <a href="#/gps-rof" class="gps-rof-link" data-gps-rof-entry="before"><span><strong>運動前の疲労感</strong><small>任意・イラストで選択</small></span><output>${reportedScore(experience.rofBefore)}</output><span aria-hidden="true">›</span></a>
   <label class="gps-live-checkbox gps-screen-awake-pref"><input type="checkbox" data-gps-keep-awake ${s.keepScreenAwake?'checked':''}><span><b>測定中は画面を点灯したままにする（任意）</b><small>対応する端末で利用できます</small></span></label>
   <div class="gps-prestart-scope"><strong>測定前に確認</strong><p>位置情報の許可が必要です。測定した距離・時間は終了後に確認して保存し、詳細な軌跡は本人が選択した場合だけ保存します。</p><p>未保存の測定は再読み込み・強制終了で失われます。</p></div>
   <button class="gps-v2-button gps-v2-primary" type="button" data-gps-action="start" data-copy="${goalValid?'位置情報を許可して測定開始':'目標を入力すると開始できます'}" ${goalValid?'':'disabled aria-describedby="gps-goal-hint"'}>${goalValid?'位置情報を許可して測定開始':'目標を入力すると開始できます'}</button></section>`:''}
  <section class="gps-v35-panel gps-live-measure"><div class="gps-live-section-head"><b>02</b><div><h2>走行の記録</h2></div></div>
   <div class="gps-live-status" role="status"><i class="gps-v2-dot ${gpsPositionIndicator(s)}"></i><strong data-gps-status>${status}</strong><span data-gps-accuracy ${active&&s.lastPosition&&!s.positionError?'':'hidden'}>${active&&s.lastPosition&&!s.positionError?`受信精度 ±${Math.round(s.lastPosition.accuracyM)}m`:''}</span></div>
   ${working&&goal?`<p class="gps-live-goal" data-gps-goal>${esc(goal)}</p>`:''}
   <div class="gps-live-time"><small>計測した時間（停止中を除く）</small><strong data-gps-elapsed>${data.time}</strong></div>
   <div class="gps-v2-metrics gps-v35-metrics"><div><span>GPSの移動距離</span><strong data-gps-distance>${data.distance}</strong><small>km</small></div><div><span>平均ペース</span><strong data-gps-pace>${data.pace}</strong><small>/km</small></div><div class="gps-v35-energy"><span>推定消費カロリー</span><strong data-gps-energy>${data.energy.text}</strong><small>kcal</small><em data-gps-energy-note>${data.energy.text==='—'?'':esc(data.energy.note)}</em></div></div>
   ${actions}
   <div class="gps-live-map-box"><div class="gps-live-map-heading"><strong>現在地と走行ルート</strong></div><div class="gps-live-map-canvas" data-gps-map role="img" aria-label="現在地付近の道路地図と測定したGPS軌跡"><span class="gps-map-waiting">GPS測位後に、この場所の地図を表示します。</span></div><div class="gps-live-map-foot"><span>© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a></span><span>地図の表示には通信が必要です</span></div></div>
   <div class="gps-live-map-flags" data-gps-map-flags role="status" aria-live="polite" ${s.flags.length?'':'hidden'}>${s.flags.length?'⚑ フラッグ '+s.flags.length+'件を地図に表示中':''}</div>
   <p data-gps-notice class="gps-live-notice" role="status" ${s.positionError||s.notice?'':'hidden'}>${esc(s.positionError||s.notice||'')}</p>

   ${finished?`<div class="gps-live-finish">${canSave(s)?`<p class="gps-finish-success">測定終了：${data.distance} km・${esc(GPS_ACTIVITY[s.activity])}</p><div class="gps-live-actions gps-live-actions--finished"><button type="button" data-gps-action="review" class="gps-v2-button gps-v2-primary">記録内容の確認へ進む</button><button type="button" data-gps-action="discard" class="gps-v2-button gps-v2-secondary">保存せず戻る</button></div>`:`<div class="gps-finish-unavailable" role="alert"><strong>この測定は保存できません</strong><p>GPSによる有効な移動距離が10mに達していません。移動しないまま終了した場合は記録を作成できません。</p></div><button type="button" data-gps-action="discard" class="gps-v2-button gps-v2-primary gps-finish-back">保存せず戻る</button>`}</div>`:''}
  </section>
  <details class="gps-live-info"><summary>測定値と保存の範囲</summary><p>GPS距離・時間には測位条件による誤差があります。12部位の参考値は適用条件を満たす場合に限り、身体負荷の直接測定ではありません。走行軌跡は選択した場合のみ端末に保存します。</p></details>
  <dialog data-gps-finish-dialog class="gps-finish-dialog" aria-labelledby="gps-finish-title" aria-describedby="gps-finish-description">
   <h2 id="gps-finish-title">測定を終了しますか？</h2>
   <p id="gps-finish-description">終了するとこの測定は再開できません。測定値を保存する前に、記録内容を確認できます。GPS移動距離が10m未満の場合は保存できません。</p>
   <div class="gps-finish-dialog-actions"><button class="gps-v2-button gps-v2-secondary" type="button" data-gps-action="finish-cancel">測定を続ける</button><button class="gps-v2-button gps-action-finish" type="button" data-gps-action="finish-confirm">測定を終了する</button></div>
  </dialog></div>`;
}
const liveTextSources=new WeakMap(),controlObservers=new WeakMap();
export function releaseGpsControlSpace(root){if(!root)return;controlObservers.get(root)?.disconnect();controlObservers.delete(root);}
function reserveGpsControlSpace(root){
 const bar=root.querySelector('.gps-live-actions--measuring');if(!bar)return;
 const sync=()=>{const height=bar.getBoundingClientRect().height;if(height>0){const size=Math.ceil(height)+'px';if(root.style.getPropertyValue('--gps-controls-height')!==size)root.style.setProperty('--gps-controls-height',size);}};
 sync();
 if(typeof ResizeObserver==='function'&&!controlObservers.has(root)){const observer=new ResizeObserver(sync);observer.observe(bar);controlObservers.set(root,observer);}
}
export function updateMeasurementDom(root,s,elapsedMs){
 if(!root)return;
 // Sensor callbacks update the view without a full render: keep global navigation
 // inaccessible while a running or paused measurement has not been saved.
 const navigation=root.closest('.app-shell')?.querySelector('.mobile-nav');
 if(navigation)navigation.hidden=s.phase==='running'||s.phase==='paused';
 if(s.phase==='ready')updateGpsGoalControls(root,s);
 const d=format(s,elapsedMs);const set=(sel,v)=>{const e=root.querySelector(sel),copy=String(v??'');if(!e||liveTextSources.get(e)===copy)return;liveTextSources.set(e,copy);if(e.textContent!==copy)e.textContent=copy;};
 // Reserve space after the final content for the actual measured control bar.
 reserveGpsControlSpace(root);

 set('[data-gps-elapsed]',d.time);set('[data-gps-distance]',d.distance);set('[data-gps-pace]',d.pace);set('[data-gps-energy]',d.energy.text);set('[data-gps-energy-note]',d.energy.text==='—'?'':d.energy.note);set('[data-gps-flag-count]',s.flags?.length?'('+s.flags.length+')':'');set('[data-gps-map-flags]',s.flags?.length?'⚑ フラッグ '+s.flags.length+'件を地図に表示中':'フラッグを記録すると地図上に番号が表示されます');set('[data-gps-status]',gpsMeasurementStatus(s));set('[data-gps-accuracy]',s.phase==='running'&&s.lastPosition&&!s.positionError?`受信精度 ±${Math.round(s.lastPosition.accuracyM)}m`:'');const accuracy=root.querySelector('[data-gps-accuracy]');if(accuracy)accuracy.hidden=!(s.phase==='running'&&s.lastPosition&&!s.positionError);set('[data-gps-goal]',gpsGoalProgress(s,elapsedMs));set('[data-gps-notice]',s.positionError||s.notice||'');
 const indicator=root.querySelector('.gps-live-status .gps-v2-dot');
 if(indicator){const next='gps-v2-dot '+gpsPositionIndicator(s);if(indicator.className!==next)indicator.className=next;}
 const notice=root.querySelector('[data-gps-notice]');if(notice)notice.hidden=!(s.positionError||s.notice);
 const flags=root.querySelector('[data-gps-map-flags]');if(flags)flags.hidden=!s.flags?.length;
 updateGpsLiveMap(root,s);
}
