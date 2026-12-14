import {readNoteSelection,replaceNoteSelection,noteEditorModel,editNoteEditorText} from './recordNoteSelections.js';
// Environment: visual inputs and draft editing only.
// An explicit choice updates environmentNote immediately; final save remains separate.
const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const weatherOptions=Object.freeze([['SUN','晴れ','☀'],['CLOUD','くもり','☁'],['RAIN','雨','☂'],['SNOW','雪','❄']]);
export const conditionOptions=Object.freeze([['WIND','風が強い'],['HUMID','湿度が高い']]);
export function newEnvironmentUi(){return {weather:null,flags:[],notice:''};}
export function temperatureError(value){
 const raw=String(value??'').trim();
 if(raw==='')return '';
 const x=Number(raw);
 return !Number.isFinite(x)||x< -50||x>60?'気温は−50〜60℃の範囲で入力してください。':'';
}
/** Discard only transient UI choices; never erase the person-authored draft note. */
export function clearEnvironmentSelections(ui){ui.weather=null;ui.flags=[];ui.notice='';}
export function toggleWeather(ui,key){if(!weatherOptions.some(x=>x[0]===key))return false;ui.weather=ui.weather===key?null:key;ui.notice='';return true;}
export function toggleFlag(ui,key){if(!conditionOptions.some(x=>x[0]===key))return false;ui.flags=ui.flags.includes(key)?ui.flags.filter(k=>k!==key):[...ui.flags,key];ui.notice='';return true;}
/** Explicit selections update the draft; the review screen controls final save. */
const prefix='【天候・条件】';
const legacyPrefixes=['【本人申告の環境選択】'];
const entries=[...weatherOptions.map(([k,v])=>[k,'天候：'+v]),...conditionOptions];
const encode=items=>entries.filter(([k])=>items.includes(k)).map(([,v])=>v).join('、');
const decode=raw=>{const parts=raw.split('、'),keys=parts.map(v=>entries.find(x=>x[1]===v)?.[0]);return keys.every(Boolean)&&keys.filter(k=>weatherOptions.some(x=>x[0]===k)).length<=1?keys:null;};
export function syncEnvironment(d,ui){const r=readNoteSelection(d.environmentNote,prefix,decode,encode,legacyPrefixes);ui.weather=weatherOptions.find(x=>r.items.includes(x[0]))?.[0]??null;ui.flags=conditionOptions.filter(x=>r.items.includes(x[0])).map(x=>x[0]);ui.blocked=r.blocked;return r;}
export function changeEnvironmentSelection(d,ui,kind,key){
 syncEnvironment(d,ui);const next={...ui,flags:[...ui.flags]};
 if(!(kind==='weather'?toggleWeather(next,key):kind==='flag'?toggleFlag(next,key):false))return false;
 const result=replaceNoteSelection(d.environmentNote,prefix,decode,encode,[...(next.weather?[next.weather]:[]),...next.flags],500,legacyPrefixes);
 if(!result.ok){ui.notice=result.reason;return false;}
 d.environmentNote=result.value;syncEnvironment(d,ui);ui.notice='';return true;
}
export function environmentEditor(d,ui){return noteEditorModel(d.environmentNote,syncEnvironment(d,ui));}
export function editEnvironmentText(d,ui,value){const r=editNoteEditorText(d.environmentNote,syncEnvironment(d,ui),value);if(r.ok)d.environmentNote=r.value;else ui.notice='メモが500文字を超えるため変更できません。文章は変更していません。';return r.ok;}
function selectionMarkup(m){return m.items.map(k=>'<span class="rl-r7-note-term">'+safe(weatherOptions.find(e=>e[0]===k)?.[1]??entries.find(e=>e[0]===k)?.[1])+'</span>').join('');}
export function environmentPage(d={},ui=newEnvironmentUi()){
 const editor=environmentEditor(d,ui);
 const options=weatherOptions.map(([key,label,icon])=>`<button type="button" class="e4-chip" data-e4-weather="${key}" aria-pressed="${ui.weather===key}"><span aria-hidden="true">${icon}</span>${label}</button>`).join('');
 const checks=conditionOptions.map(([key,label])=>`<button type="button" class="e4-flag" data-e4-flag="${key}" aria-pressed="${ui.flags.includes(key)}">${label}</button>`).join('');
 return `<div class="record-v3 environment-v4" data-e4-page><header class="rv-head"><a href="#/record" class="rv-back" data-e4-back aria-label="手入力に戻る">‹</a><h1>環境</h1><details class="rv-screen-help"><summary aria-label="環境の記録方法">？</summary><p>天候・条件を選ぶと環境メモに反映します。同じ項目を押すと解除できます。自由記述は残ります。保存は記録確認画面で行います。</p></details></header>
 <div class="e4-grid"><section class="rv-panel e4-panel"><div class="e4-top"><h2>気温と天候</h2></div>
 <label class="e4-label">気温<span class="e4-temperature"><input data-draft="temperatureC" type="number" min="-50" max="60" inputmode="decimal" step="0.1" placeholder="未入力" value="${safe(d.temperatureC)}" aria-label="気温（摂氏）"><b>℃</b></span></label><p class="e4-error" data-e4-error role="alert" ${temperatureError(d.temperatureC)?'':'hidden'}>${safe(temperatureError(d.temperatureC))}</p><div class="e4-divider"></div>
 <p class="e4-label-text">天候を選択</p><div class="e4-chips" role="group" aria-label="天候の選択">${options}</div>
 <p class="e4-label-text e4-gap">気になった条件（複数可）</p><div class="e4-flags" role="group" aria-label="環境に関する補足">${checks}</div>
 <div class="e4-note-group"><div class="e4-top"><h2>環境メモ</h2></div>
 <p data-e4-notice role="status">${safe(ui.notice||(ui.blocked?'以前の選択内容をメモで確認・編集してください。文章は変更していません。':''))}</p>
 <div class="rl-r7-note-selection" data-e4-note-selection ${editor.managed?'':'hidden'}><span class="rl-r7-note-label">選択した条件</span><div data-e4-note-terms class="rl-r7-note-terms">${selectionMarkup(editor)}</div></div>
 <label class="e4-label">気づいたこと<textarea data-draft="environmentNote" data-user-authored rows="4" maxlength="${editor.maxLength}" placeholder="${globalThis.document?.documentElement?.lang==='en'?'For example, a strong headwind. Cooler in the shade.':'例：向かい風が強かった。日陰は涼しかった。'}">${safe(editor.value)}</textarea></label></div>
 </section></div><footer class="e4-bottom rl-record-footer"><a class="e4-done rl-record-return" data-e4-done href="#/record">記録に戻る <span aria-hidden="true">→</span></a></footer></div>`;
}
export function paintEnvironment(root,d,ui){
 if(!root)return;const editor=environmentEditor(d,ui);
 const selection=root.querySelector('[data-e4-note-selection]'),terms=root.querySelector('[data-e4-note-terms]'),note=root.querySelector('[data-draft="environmentNote"]');
 if(selection)selection.hidden=!editor.managed;
 if(terms)terms.innerHTML=selectionMarkup(editor);
 if(note){if(note.value!==editor.value)note.value=editor.value;note.maxLength=editor.maxLength;}
 root.querySelectorAll('[data-e4-weather]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.e4Weather===ui.weather)));
 root.querySelectorAll('[data-e4-flag]').forEach(el=>el.setAttribute('aria-pressed',String(ui.flags.includes(el.dataset.e4Flag))));
 const err=temperatureError(d.temperatureC),label=root.querySelector('[data-e4-error]');if(label){label.textContent=err;label.hidden=!err;}
 const done=root.querySelector('[data-e4-done]');if(done){done.setAttribute('aria-disabled',String(!!err));done.classList.toggle('e4-disabled',!!err);}
 const notice=root.querySelector('[data-e4-notice]');if(notice)notice.textContent=ui.notice||(ui.blocked?'以前の選択内容をメモで確認・編集してください。文章は変更していません。':'');
}
