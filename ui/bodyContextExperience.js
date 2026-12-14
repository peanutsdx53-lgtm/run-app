import {readNoteSelection,replaceNoteSelection,noteEditorModel,editNoteEditorText} from './recordNoteSelections.js';
/* Body context presentation.
 * Shared BODY_REGION_VIEWS supplies the anatomical geometry.
 * No scientific comparison values, injury interpretations or persistent region flags. */
import { BODY_REGION_VIEWS } from '../assets/bodyRegionVisuals.js';
export const REGIONS = Object.freeze([
  ['BA-DISP-014','股関節部'],['BA-DISP-015','殿部'],['BA-DISP-016','大腿前面'],
  ['BA-DISP-018','大腿後面'],['BA-DISP-019','膝蓋大腿関節部'],['BA-DISP-021','脛骨部'],
  ['BA-DISP-023','下腿後面'],['BA-DISP-024','足関節部'],['BA-DISP-025','アキレス腱部'],
  ['BA-DISP-027','後足部'],['BA-DISP-028','足底中部・内側縦足弓'],['BA-DISP-029','前足部']
].map(([id,name])=>Object.freeze({id,name})));
export const VIEWS = BODY_REGION_VIEWS;
// Record-only pointer geometry: adjacent original display regions can overlap.
// Keep the original visual artwork and all region IDs; use non-overlapping hit fills.
// Derived from original SVG curves at <=0.3 SVG-unit sampling; trim only preceding
// overlap plus 0.55-unit clearance; 0.1-unit simplification. Not anatomical data.
const RECORD_HIT_PATHS=Object.freeze({"BA-DISP-016":"M108.0 226.0 L106.9 237.0 L106.0 248.1 L105.5 257.9 L105.2 267.2 L105.2 276.2 L105.6 284.3 L106.2 291.8 L107.0 298.0 L112.5 299.6 L117.1 300.6 L121.6 301.4 L125.7 301.8 L129.6 301.9 L133.5 301.7 L137.4 301.0 L140.8 300.1 L141.0 299.9 L141.2 299.3 L142.7 293.8 L144.2 285.6 L145.0 277.8 L145.3 270.0 L145.1 265.6 L144.7 260.5 L143.5 250.1 L142.8 246.2 L142.0 243.0 L141.1 240.2 L140.0 237.4 L138.2 234.0 L136.2 231.2 L134.5 233.3 L133.8 233.5 L130.0 230.6 L127.6 229.0 L125.0 227.6 L122.6 226.6 L120.3 226.0 L117.9 225.5 L116.7 224.8 L115.7 224.8 L112.7 225.0 L110.0 225.4 Z  M192.0 226.0 L187.6 225.0 L183.3 224.8 L182.1 225.5 L178.0 226.5 L174.2 228.0 L170.9 230.0 L166.2 233.5 L165.5 233.2 L163.8 231.2 L161.7 234.2 L159.9 237.7 L158.8 240.5 L157.9 243.3 L156.5 250.1 L155.3 260.5 L154.9 265.6 L154.7 270.0 L155.0 277.8 L155.8 285.6 L157.3 293.8 L158.8 299.3 L159.0 299.9 L159.2 300.1 L162.6 301.0 L166.5 301.7 L170.4 301.9 L174.3 301.8 L178.4 301.4 L182.9 300.6 L187.5 299.6 L193.0 298.0 L193.9 291.2 L194.5 283.4 L194.8 274.7 L194.7 264.8 L194.3 252.9 L193.4 239.7 Z","BA-DISP-019":"M106.7 298.4 L106.0 301.9 L105.7 304.9 L105.7 307.9 L106.0 310.6 L106.5 313.5 L107.5 316.7 L109.0 320.0 L109.7 320.5 L113.1 322.4 L117.1 323.8 L121.5 324.7 L125.9 325.0 L130.4 324.8 L134.2 324.0 L137.6 322.6 L139.1 321.7 L140.0 320.9 L140.9 318.4 L141.7 315.5 L142.2 312.5 L142.5 309.9 L142.5 307.2 L142.3 304.8 L141.8 302.4 L141.2 300.5 L137.8 301.5 L133.9 302.2 L130.0 302.5 L126.0 302.4 L122.1 302.0 L117.9 301.4 L112.3 300.1 Z  M158.8 300.5 L158.0 303.3 L157.5 306.3 L157.5 309.3 L157.8 312.5 L158.7 316.9 L160.0 320.9 L161.6 322.2 L164.6 323.6 L168.1 324.5 L172.0 325.0 L176.2 324.9 L180.3 324.4 L184.4 323.3 L188.0 321.9 L191.0 320.0 L192.2 317.2 L193.1 314.7 L193.8 312.0 L194.1 309.7 L194.3 307.0 L194.2 304.3 L193.9 301.6 L193.3 298.4 L188.2 299.9 L183.3 301.1 L178.8 301.9 L174.6 302.4 L170.7 302.5 L166.7 302.2 L162.5 301.5 Z","BA-DISP-021":"M108.6 320.3 L107.7 323.8 L107.1 327.7 L106.8 331.8 L106.9 336.0 L107.7 344.1 L110.7 361.2 L111.7 368.6 L112.2 376.4 L112.0 383.9 L113.2 385.2 L114.9 386.4 L116.8 387.3 L119.2 387.9 L121.5 388.1 L124.2 388.0 L126.9 387.6 L129.5 387.0 L132.9 385.7 L136.0 384.0 L136.0 371.1 L139.5 348.3 L140.3 342.3 L140.7 336.9 L140.9 332.4 L140.9 328.5 L140.6 325.0 L140.1 321.6 L137.3 323.4 L133.8 324.7 L129.6 325.4 L125.0 325.6 L120.2 325.0 L115.7 324.0 L111.8 322.3 L109.9 321.3 Z  M159.9 321.7 L159.4 325.0 L159.1 328.5 L159.1 332.4 L159.3 336.9 L159.7 342.3 L160.5 348.3 L164.0 371.1 L164.0 384.0 L166.3 385.3 L168.8 386.4 L171.4 387.2 L174.0 387.8 L176.4 388.1 L178.8 388.1 L181.1 387.8 L183.2 387.3 L184.8 386.6 L186.1 385.8 L187.3 384.8 L188.0 383.9 L187.8 376.4 L188.3 368.6 L189.3 361.2 L192.3 344.1 L193.1 336.0 L193.2 331.8 L192.9 327.7 L192.3 323.8 L191.4 320.3 L190.1 321.3 L188.2 322.3 L184.3 324.0 L179.8 325.0 L175.3 325.5 L170.7 325.4 L166.5 324.7 L163.0 323.5 Z","BA-DISP-024":"M112.0 384.9 L111.6 390.0 L110.0 401.9 L110.1 402.1 L112.5 403.4 L115.1 404.2 L118.0 404.9 L121.0 405.1 L124.0 405.1 L127.3 404.7 L130.2 404.0 L133.0 403.0 L134.2 399.3 L135.1 394.9 L135.7 389.8 L136.0 384.6 L132.5 386.4 L129.1 387.7 L125.8 388.4 L122.4 388.7 L119.4 388.5 L116.6 387.8 L114.1 386.6 Z  M164.0 384.7 L164.3 389.8 L164.9 394.9 L165.8 399.3 L167.0 403.0 L169.8 404.0 L172.7 404.7 L176.0 405.1 L179.0 405.1 L182.0 404.9 L184.9 404.2 L187.5 403.4 L189.9 402.1 L190.0 401.9 L188.4 390.0 L188.0 384.8 L186.2 386.4 L183.6 387.7 L180.6 388.5 L177.6 388.7 L174.2 388.4 L170.9 387.7 L167.7 386.5 Z","BA-DISP-018":"M110.5 231.4 L109.5 238.5 L108.8 247.1 L108.5 256.4 L108.5 266.6 L108.9 277.1 L109.7 287.6 L110.7 297.4 L112.0 306.0 L115.9 307.6 L119.6 308.9 L123.1 309.8 L126.6 310.5 L129.9 310.8 L132.9 310.7 L135.6 310.4 L138.2 309.7 L140.9 308.4 L142.6 307.3 L143.0 306.9 L144.2 299.1 L145.8 285.1 L147.0 269.3 L147.8 252.5 L148.0 237.2 L147.9 237.0 L145.8 238.1 L143.5 238.9 L141.5 239.4 L139.1 239.7 L135.2 239.8 L126.7 239.0 L121.9 237.9 L117.7 236.2 L114.0 234.1 Z  M193.0 229.0 L188.3 232.7 L183.2 235.8 L179.3 237.5 L173.8 239.1 L169.1 239.8 L166.7 239.8 L164.3 239.7 L160.5 238.9 L156.0 237.2 L156.3 253.7 L157.1 270.5 L158.4 287.2 L160.0 300.9 L161.0 306.9 L161.1 307.1 L163.6 308.7 L166.4 309.8 L169.0 310.5 L171.7 310.8 L174.7 310.8 L177.7 310.5 L180.9 309.8 L184.4 308.9 L188.1 307.6 L192.0 306.0 L193.4 296.8 L194.5 285.5 L195.2 274.1 L195.5 262.7 L195.4 251.3 L194.8 241.5 L194.0 234.9 Z","BA-DISP-023":"M112.0 309.0 L110.1 316.5 L108.9 323.6 L108.1 331.4 L108.0 338.9 L108.3 346.7 L109.3 354.4 L110.7 361.8 L112.6 369.0 L114.0 373.0 L114.2 373.2 L117.2 375.7 L120.6 377.6 L123.9 378.9 L127.1 379.5 L130.4 379.6 L133.7 378.9 L135.6 378.2 L136.0 377.8 L137.5 370.5 L140.7 356.5 L142.0 350.0 L143.4 344.8 L144.2 340.7 L144.6 335.0 L144.4 329.0 L143.5 323.1 L142.1 317.3 L141.0 315.8 L139.0 314.0 L136.8 312.4 L134.5 311.1 L130.5 311.4 L125.9 311.0 L120.9 309.9 L115.7 308.1 Z  M192.0 309.0 L188.3 308.1 L183.1 309.9 L178.1 311.0 L173.5 311.4 L169.5 311.1 L166.9 312.6 L164.7 314.2 L162.6 316.3 L162.0 317.0 L161.8 317.5 L160.4 323.4 L159.6 329.3 L159.4 335.3 L159.9 341.0 L160.6 344.8 L162.0 350.0 L163.3 356.5 L166.5 370.5 L168.0 377.8 L168.1 378.1 L168.6 378.3 L170.6 379.0 L173.9 379.6 L177.4 379.5 L180.9 378.6 L184.5 377.1 L187.5 375.1 L190.0 373.0 L191.8 367.6 L193.7 360.3 L195.0 352.6 L195.8 344.6 L196.0 336.8 L195.7 328.7 L194.7 320.7 L193.7 315.7 L192.6 311.0 Z","BA-DISP-025":"M124.6 379.6 L124.2 385.0 L124.0 390.6 L124.0 402.0 L124.2 406.5 L124.7 409.5 L125.5 411.8 L126.5 413.6 L128.0 415.0 L129.6 414.2 L130.9 412.9 L131.8 411.0 L132.5 408.7 L132.9 405.1 L133.3 396.5 L134.6 383.9 L135.0 379.1 L132.6 379.8 L130.2 380.1 L127.4 380.1 Z  M169.0 379.2 L169.4 383.9 L170.7 396.5 L171.1 405.1 L171.5 408.7 L172.2 411.0 L173.1 412.9 L174.4 414.2 L176.0 415.0 L177.5 413.6 L178.5 411.8 L179.3 409.5 L179.8 406.5 L180.0 402.0 L180.0 390.6 L179.8 384.4 L179.4 379.6 L176.9 380.1 L174.1 380.2 L171.7 379.9 Z","BA-DISP-028":"M91.5 212.8 L95.3 221.3 L98.7 230.6 L101.7 240.9 L104.4 252.3 L106.5 263.8 L109.0 281.0 L110.6 289.0 L112.1 298.2 L118.0 340.0 L123.2 337.5 L128.7 335.1 L133.4 333.3 L139.6 331.1 L148.3 328.5 L157.3 326.6 L162.1 325.9 L167.2 325.3 L172.3 325.0 L177.0 325.0 L181.8 325.1 L186.3 325.5 L190.8 326.1 L194.9 327.0 L188.0 306.7 L185.5 298.4 L183.3 290.2 L181.6 282.6 L180.3 275.3 L179.4 268.4 L178.9 262.4 L179.0 258.5 L179.4 254.4 L180.1 250.2 L181.1 246.1 L183.6 238.4 L190.4 220.2 L191.9 215.0 L193.0 210.0 L192.1 209.9 L187.9 211.8 L183.3 213.4 L179.5 214.3 L175.0 215.2 L172.9 215.5 L168.1 214.9 L163.0 214.6 L158.9 214.8 L154.4 215.2 L150.0 215.9 L145.3 216.9 L129.7 221.1 L123.5 222.3 L119.6 222.7 L116.3 222.6 L113.0 222.1 L104.3 219.7 L100.9 218.3 L97.6 216.7 L94.5 214.8 Z","BA-DISP-027":"M117.0 340.0 L117.0 337.0 L114.7 340.5 L113.0 344.0 L111.7 347.7 L110.9 351.8 L110.6 356.0 L110.9 360.5 L111.7 364.9 L113.1 369.5 L114.8 373.6 L117.0 377.9 L120.3 381.8 L123.4 384.6 L127.0 387.2 L131.1 389.7 L135.4 391.8 L139.6 393.4 L143.9 394.7 L148.3 395.6 L152.8 396.2 L157.3 396.3 L161.8 396.0 L165.0 395.3 L168.2 394.4 L172.4 392.9 L176.5 390.9 L180.3 388.6 L183.7 386.1 L186.7 383.3 L189.5 380.1 L191.9 376.7 L194.0 373.0 L196.2 366.8 L197.9 360.4 L199.0 354.2 L199.6 348.0 L199.5 342.0 L198.8 336.6 L197.5 331.7 L196.4 328.9 L196.1 328.1 L195.8 327.9 L193.2 327.2 L188.6 326.4 L183.9 325.8 L179.1 325.6 L174.4 325.5 L169.6 325.7 L164.8 326.1 L159.8 326.8 L151.6 328.3 L143.5 330.4 L139.0 331.9 L130.8 334.9 L124.5 337.5 L118.2 340.5 L117.7 340.4 L117.4 339.8 Z"});

const safe = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const region = id => REGIONS.find(r=>r.id===id);
export function makeUi(){return {view:'front',focusId:null,selected:[],pickerOpen:false,selectedExpanded:false,notice:''};}
export function setView(ui,key){if(!VIEWS.some(v=>v.key===key))return false;ui.view=key;ui.focusId=null;ui.pickerOpen=false;return true;}
export function focusRegion(ui,id){if(!region(id))return false;const view=VIEWS.find(v=>v.key===ui.view);if(!view?.paths.some(p=>p[0]===id))return false;ui.focusId=id;ui.pickerOpen=false;return true;}
export function toggleRegion(ui,id){if(!region(id))return false;ui.selected=ui.selected.includes(id)?ui.selected.filter(x=>x!==id):[...ui.selected,id];ui.notice='';return true;}
export function clearSelected(ui){ui.selected=[];ui.focusId=null;ui.selectedExpanded=false;ui.notice='';}
const prefix='気になった部位：';
const encode=ids=>REGIONS.filter(r=>ids.includes(r.id)).map(r=>r.name).join('、');
const decode=raw=>{const ids=raw.split('、').map(name=>REGIONS.find(r=>r.name===name)?.id);return ids.every(Boolean)?ids:null;};
export function syncBodySelection(d,ui){const r=readNoteSelection(d.bodyObservation,prefix,decode,encode);ui.selected=r.items;ui.blocked=r.blocked;return r;}
export function changeBodySelection(d,ui,id){
 syncBodySelection(d,ui);const next={...ui,selected:[...ui.selected]};
 if(id===null)clearSelected(next);else if(!toggleRegion(next,id))return false;
 const r=replaceNoteSelection(d.bodyObservation,prefix,decode,encode,next.selected);
 if(!r.ok){ui.notice=r.reason;return false;}
 d.bodyObservation=r.value;syncBodySelection(d,ui);ui.notice='';return true;
}

function mapSvg(v,ui){const sid=`cx-${v.key}`;return `<svg class="cx-map-svg" viewBox="70 10 160 430" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${v.title}の人体図">
<defs><linearGradient id="${sid}-body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#32677a"/><stop offset=".5" stop-color="#1b485e"/><stop offset="1" stop-color="#0a2637"/></linearGradient><linearGradient id="${sid}-focus" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#79fff0"/><stop offset="1" stop-color="#12a8d6"/></linearGradient><filter id="${sid}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<g class="cx-body-halo" fill="none" stroke="#31a8c8" stroke-width="3.6" opacity=".18" filter="url(#${sid}-glow)">${v.silhouette}</g>
<g class="cx-body-base" fill="url(#${sid}-body)" stroke="#70b6cc" stroke-width="1.05">${v.silhouette}</g>
${v.paths.map(([id,path])=>{const chosen=ui.selected.includes(id),focused=ui.focusId===id;return `<path d="${path}" data-cx-visual="${id}" class="cx-region cx-region-visual${chosen?' cx-selected':''}${focused?' cx-focused':''}" aria-hidden="true" pointer-events="none"/><path d="${RECORD_HIT_PATHS[id]??path}" class="cx-region-hit" fill="transparent" stroke="none" stroke-width="0" pointer-events="fill" data-region-focus="${id}" tabindex="0" role="button" aria-label="${safe(region(id)?.name)}" aria-pressed="${chosen}"><title>${safe(region(id)?.name)}</title></path>`;}).join('')}
</svg>`;}
const icon=(type)=>({note:'✎',shoe:'◇',memo:'▤'}[type]||'•');
const fields=[['bodyObservation','身体の自覚情報','note',500,'例：右ふくらはぎに張りを感じた'],['shoeName','使用したシューズ','shoe',100,'今回のシューズ名を入力'],['memo','走行・休養時のメモ','memo',500,'自由に記録できます']];
export function bodyNoteEditor(d,ui){return noteEditorModel(d.bodyObservation,syncBodySelection(d,ui));}
export function editBodyNoteText(d,ui,value){const r=editNoteEditorText(d.bodyObservation,syncBodySelection(d,ui),value);if(r.ok)d.bodyObservation=r.value;else ui.notice='メモが500文字を超えるため変更できません。文章は変更していません。';return r.ok;}
function fieldCard(d,[key,label,symbol,max,placeholder],editor=null){const single=key==='shoeName';
 if(globalThis.document?.documentElement?.lang==='en')
  placeholder=({shoeName:'Enter the shoes worn',memo:'Add a note if you like',bodyObservation:'For example, my right calf felt tight.'})[key]||placeholder;
 return `<section class="cx-field-card"><div class="cx-field-title"><span class="cx-field-icon">${icon(symbol)}</span><label for="cx-${key}">${label}</label></div>${editor?`<div class="rl-r7-note-selection" data-cx-note-selection ${editor.managed?'':'hidden'}><span class="rl-r7-note-label">選択部位も記録します</span></div>`:''}${single?`<input id="cx-${key}" type="text" maxlength="${max}" data-draft="${key}" placeholder="${placeholder}" value="${safe(d[key])}">`:`<textarea data-user-authored id="cx-${key}" maxlength="${editor?.maxLength??max}" data-draft="${key}" placeholder="${placeholder}" rows="${key==='memo'?3:3}">${safe(editor?.value??d[key])}</textarea>`}<div class="cx-counter" data-counter="${key}">${String(editor?.value??d[key]??'').length}/${editor?.maxLength??max}</div></section>`;}
export function renderScreen(d={},ui=makeUi()){
 syncBodySelection(d,ui);
 const current=VIEWS.find(v=>v.key===ui.view)||VIEWS[0];
 const focus=region(ui.focusId),picked=focus&&ui.selected.includes(focus.id);
 const selected=REGIONS.filter(r=>ui.selected.includes(r.id));

 const tabs=VIEWS.map(v=>`<button type="button" data-map-view="${v.key}" aria-pressed="${v.key===ui.view}" class="cx-tab">${v.title}</button>`).join('');
 const namedPicker=current.paths.map(([id])=>{const r=region(id),on=ui.selected.includes(id);return `<button type="button" data-picker-id="${id}" class="cx-picker-option${on?' is-on':''}" aria-pressed="${on}">${safe(r.name)}<span>${on?'✓':'＋'}</span></button>`;}).join('');
 const countUnit=globalThis.document?.documentElement?.lang==='en'
  ? (selected.length===1?'region':'regions') : '部位';
 const shown=selected;

 const chips=shown.map(r=>`<button type="button" class="cx-selected-chip" data-unselect="${r.id}" aria-label="${safe(r.name)}の選択を解除">${safe(r.name)} <span aria-hidden="true">×</span></button>`).join('');
 return `<div class="cx-page" data-cx-page>
<header class="cx-header"><a class="cx-back" href="#/record" aria-label="記録に戻る">‹</a><div><h1>身体・使用品</h1></div><details class="cx-screen-help"><summary aria-label="身体と使用品の入力方法">？</summary><p>図や部位名を押すと身体の自覚情報に反映します。再度押すと解除できます。自由記述は残ります。本人の申告であり、診断ではありません。保存は記録確認画面で行います。</p></details></header>
<div class="cx-main-grid"><section class="cx-main-card" aria-label="気になった部位の選択"><div class="cx-card-header"><div class="cx-heading-mark"></div><h2>気になった部位</h2><span class="cx-main-hint">図をタップして選択</span></div>
<div class="cx-tabs" role="group" aria-label="表示面の切り替え">${tabs}</div>
<div class="cx-stage" data-current-view="${ui.view}"><div class="cx-stage-grain"></div><div class="cx-stage-light"></div><div class="cx-floor cx-floor-one"></div><div class="cx-floor cx-floor-two"></div><span class="cx-stage-caption">${current.title} <span class="cx-stage-separator">/</span> 身体の部位</span><div class="cx-person">${mapSvg(current,ui)}</div>

</div>
<div class="cx-toolbar"><div class="cx-chosen-head"><strong>記録する部位</strong><span class="cx-chosen-count">${selected.length}<small> ${countUnit}</small></span></div><div class="cx-chosen-row" aria-live="polite">${chips||'<span class="cx-no-selection">未選択</span>'}</div><div class="cx-toolbar-actions"><button type="button" data-picker-toggle aria-expanded="${ui.pickerOpen}" class="cx-picker-trigger">部位名から探す <span>${ui.pickerOpen?'−':'＋'}</span></button>${selected.length?'<button type="button" data-clear-all class="cx-clear">すべて解除</button>':''}</div></div>
${ui.pickerOpen?`<div class="cx-picker" role="group" aria-label="${current.title}の部位名から選ぶ"><div class="cx-picker-title">${current.title}で選べる部位 <span>${current.paths.length}件</span></div><div class="cx-picker-grid">${namedPicker}</div></div>`:''}
<p class="cx-r6-notice" data-status role="status">${safe(ui.notice||(ui.blocked?'以前の選択内容をメモで確認・編集してください。文章は変更していません。':''))}</p>
<div class="rl-note-parts" ${selected.length?'':'hidden'}><strong data-inquiry-localized>${globalThis.document?.documentElement?.lang==='en'?'Selected on diagram':'図で選択中'}</strong>${shown.map(r=>`<span>${safe(r.name)}</span>`).join('')}</div>
${fieldCard(d,fields[0],bodyNoteEditor(d,ui))}
</section>
<section class="cx-notes-column" aria-label="自覚情報と使用品の入力"><div class="cx-notes-heading"><h2>使用品・メモ</h2></div>${fields.slice(1).map(f=>fieldCard(d,f)).join('')}
</section></div>
<footer class="cx-footer rl-record-footer"><button class="cx-apply rl-record-return" type="button" data-apply>記録に戻る <span aria-hidden="true">→</span></button></footer>

</div>`;
}

/** Resize long subjective text fields for reviewing populated input.
 * No persisted field or value is changed; explicit user resize remains available. */
export function fitTextareas(root){
 const page=root?.querySelector?.('[data-cx-page]')||root;
 if(!page)return;
 for(const field of page.querySelectorAll('#cx-bodyObservation,#cx-memo')){
  const max=((document.querySelector('.main-frame')?.clientWidth||window.innerWidth)<=800)?210:240;
  field.style.height='auto';
  const desired=Math.max(96,field.scrollHeight);
  field.style.height=Math.min(max,desired)+'px';
  field.style.overflowY=desired>max?'auto':'hidden';
 }
}

export function paintBodyNoteSelection(root,d,ui){
 const page=root?.querySelector('[data-cx-page]');if(!page)return;
 const editor=bodyNoteEditor(d,ui);
 const note=page.querySelector('#cx-bodyObservation'),managed=page.querySelector('[data-cx-note-selection]');if(note){if(note.value!==editor.value)note.value=editor.value;note.maxLength=editor.maxLength;}if(managed)managed.hidden=!editor.managed;
 const counter=page.querySelector('[data-counter="bodyObservation"]');if(counter)counter.textContent=`${editor.value.length}/${editor.maxLength}`;
 const tmp=document.createElement('template');tmp.innerHTML=renderScreen(d,ui);
 for(const selector of ['.cx-toolbar','.cx-picker','.cx-r6-notice','.rl-note-parts']){const before=page.querySelector(selector),after=tmp.content.querySelector(selector);if(before&&after)before.replaceWith(after);}
 for(const el of page.querySelectorAll('[data-region-focus]'))el.setAttribute('aria-pressed',String(ui.selected.includes(el.dataset.regionFocus)));
 for(const el of page.querySelectorAll('[data-cx-visual]'))el.classList.toggle('cx-selected',ui.selected.includes(el.dataset.cxVisual));
}
