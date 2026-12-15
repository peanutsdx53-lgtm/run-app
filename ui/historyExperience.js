import {buttonRoleStyles} from './buttonDesignSystem.js';
import {bindViewSwitch,disposeViewSwitch} from './navigationMotion.js';
const HISTORY_RAILS=[['.hx-scope','button[data-history-scope]'],['.hx-source-controls','button[data-record-source]'],['.segmented','button[data-record-kind]']];
const disposeHistoryRails=root=>HISTORY_RAILS.forEach(([group])=>disposeViewSwitch(root.querySelector(group)));
import {activityDuration,averagePaceSeconds,paceClock} from './activityDisplay.js';
import {HISTORY_STYLES,HISTORY_LIGHT_STYLES} from "./historyInlineStyles.js?v=20261205.layout1";
import {linkedReflectionNotes} from "./noteRunLink.js";
/* History interface
 * Presentation only: receives saved records explicitly from an authorised source.
 * No localStorage reads, no synthetic history, no draft fallback, no speculative results.
 */
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICONS={
  history:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  run:'<path d="m7 20 3-6 3 3 5 2M13 6l3 3-3 5-4-2-3 3M16 4a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z"/>',
  route:'<path d="M3 18h18M6 18V5l7 4-2 4 5 5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  arrow:'<path d="m9 18 6-6-6-6"/>',
  back:'<path d="m15 18-6-6 6-6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>'
};
const ico=name=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[name]||ICONS.info)+'</svg>';
const finite=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
const positive=v=>{const n=finite(v);return n!==null&&n>0?n:null;};
const dateParts=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v)))return null;const [y,m,d]=v.split('-').map(Number);const dt=new Date(Date.UTC(y,m-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d?{y,m,d}:null;};
const todayMonth=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};
const monthShift=(month,offset)=>{const m=/^(\d{4})-(\d{2})$/.exec(month||'');if(!m)return todayMonth();const d=new Date(Date.UTC(+m[1],+m[2]-1+offset,1));return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0');};
const formattedSeconds=s=>activityDuration(finite(s));
const distanceText=n=>positive(n)===null?'—':n.toFixed(2);
const activityName=r=>({RUNNING:'ランニング',JOGGING:'ジョギング',WALK:'ウォーキング',RUN_WALK:'走歩混在'})[r.activityGait]||'活動種別不明';
const pace=r=>paceClock(averagePaceSeconds(positive(r.durationSeconds)===null?null:Math.round(r.durationSeconds),positive(r.distanceKm)));
const humanDate=iso=>{const p=dateParts(iso);return p?`${p.y}年${p.m}月${p.d}日`:'日付未取得';};
const weekday=iso=>{const p=dateParts(iso);return p?['日','月','火','水','木','金','土'][new Date(Date.UTC(p.y,p.m-1,p.d)).getUTCDay()]:'';};
// A saved record must carry a stable explicit identity, valid date, and type.
// Invalid rows are *not* guessed from drafts or substituted with unrelated records.
export function normalizeRecords(rows){
 if(!Array.isArray(rows))return [];
 const ids=new Set();
 return rows.flatMap(item=>{
  if(!item||typeof item!=='object')return [];
  const id=typeof item.id==='string'?item.id.trim():'';
  const type=item.type==='run'?'run':item.type==='rest'?'rest':null;
  const sourceType=item.sourceType===undefined||item.sourceType==='MANUAL'?'MANUAL':item.sourceType==='GPS_V2'?'GPS_V2':null;
  const date=typeof item.date==='string'?item.date:'';
  if(!id||ids.has(id)||!type||!sourceType||!dateParts(date)||(sourceType==='GPS_V2'&&(type!=='run'||!/^gps-v2-[0-9a-z-]{8,64}$/.test(id))))return [];
  ids.add(id);
  return [{id,sourceType,type,date,detailSaved:sourceType==='GPS_V2'&&item.detailSaved===true,time:typeof item.time==='string'?item.time:'',activityGait:item.type==='run'&&['RUNNING','JOGGING','WALK','RUN_WALK'].includes(item.activityGait)?item.activityGait:'UNKNOWN',distanceKm:positive(item.distanceKm),durationSeconds:positive(item.durationSeconds),courseName:String(item.courseName??''),shoeName:String(item.shoeName??''),memo:String(item.memo??''),rofBefore:Number.isInteger(item.rofBefore)&&item.rofBefore>=0&&item.rofBefore<=10?item.rofBefore:null,rofAfter:Number.isInteger(item.rofAfter)&&item.rofAfter>=0&&item.rofAfter<=10?item.rofAfter:null}];
 }).sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time)||a.id.localeCompare(b.id));
}
export const lookupRecord=(records,id)=>records.find(r=>r.id===id)??null;
export function createHistoryUi(){return {month:todayMonth(),day:null,type:'all',source:'all',query:'',allMonths:false,selectedId:null,advancedOpen:false,calendarOpen:null,moreOpen:false,detailOpenId:null,visibleCount:12,pageIndex:0,listScroll:0};}
export function filterRecords(records,ui){return records.filter(r=>(ui.allMonths===true||r.date.startsWith(ui.month))&&(ui.day===null||Number(r.date.slice(-2))===ui.day)&&(ui.type==='all'||r.type===ui.type)&&(ui.source==='all'||!ui.source||r.sourceType===ui.source)&&(!ui.query||[r.courseName,r.memo,r.shoeName,r.date].some(s=>s.toLocaleLowerCase('ja').includes(ui.query.toLocaleLowerCase('ja')))));}
export function summarizeHistoryMonth(records,month){
 const entries=records.filter(r=>r.date.startsWith(month)),runs=entries.filter(r=>r.type==='run');
 const measure=key=>{const known=runs.filter(r=>positive(r[key])!==null);return {value:known.length?known.reduce((a,r)=>a+r[key],0):runs.length?null:0,missing:runs.length-known.length,known:known.length};};
 return {count:runs.length,restCount:entries.length-runs.length,distance:measure('distanceKm'),duration:measure('durationSeconds')};
}
function hero(ui,records,connected,english=false,gpsReadFailed=false){
 const t=(ja,en)=>english?en:ja,summary=summarizeHistoryMonth(records,ui.month);
 const missing=(m)=>m.missing?`<small class="h6-missing">${t(`${m.missing}件未取得`,`${m.missing} missing`)}</small>`:'';
 const distance=gpsReadFailed&&!summary.distance.known?null:summary.distance.value,seconds=gpsReadFailed&&!summary.duration.known?null:summary.duration.value;
 const title=english?new Date(Date.UTC(+ui.month.slice(0,4),+ui.month.slice(5,7)-1,1)).toLocaleDateString('en',{year:'numeric',month:'long',timeZone:'UTC'}):`${+ui.month.slice(0,4)}年${+ui.month.slice(5,7)}月`;
 return `<section class="surface hero h4-summary" data-inquiry-localized lang="${english?'en':'ja'}" aria-label="${t('月間集計','Monthly summary')}"><div class="h4-month"><button type="button" data-month="-1" aria-label="${t('前の月','Previous month')}">${ico('back')}</button><button type="button" data-calendar-toggle aria-expanded="${ui.calendarOpen===true}" aria-controls="h4-calendar"><strong>${title}</strong>${ico('history')} <span aria-hidden="true">⌄</span></button><button type="button" data-month="1" aria-label="${t('次の月','Next month')}">${ico('arrow')}</button></div><p class="h10-scope" data-inquiry-localized>${t('月間集計（絞り込み前）','Monthly summary · before filters')}</p><div class="h4-stats"><div><small>${t('運動距離','Distance')}</small><strong data-h6-distance>${connected&&distance!==null?distance.toFixed(1):'—'}${connected&&distance!==null?' <em>km</em>':''}</strong>${missing(summary.distance)}</div><div><small>${t('運動回数','Activities')}</small><strong>${connected?summary.count:'—'} <em>${t('回','')}</em></strong></div><div><small>${t('運動時間','Activity time')}</small><strong data-h6-duration>${connected&&seconds!==null?(seconds===0?'0:00':formattedSeconds(seconds)):'—'}</strong>${missing(summary.duration)}</div></div><p class="h11-time-short" data-inquiry-localized>${t('手入力の経過時間 ＋ GPS計測時間','Manual elapsed + GPS active time')}</p><div class="h11-summary-foot"><span class="h11-rest">${connected?t('休養 '+summary.restCount+'件','Rest '+summary.restCount):'—'}</span><details class="h11-time-info"><summary>${t('集計の範囲・時間','Summary & time')}</summary><small class="h4-time-note">${gpsReadFailed?t('GPS読取不可・読み取れた記録のみ','GPS unreadable · readable records only'):t('手入力の経過時間とGPSの計測時間（停止中を除く）を合計しています。','Sum of manual elapsed time and GPS active time (excluding paused time).')}${summary.distance.missing||summary.duration.missing?`<span class="h6-summary-scope">${t('距離・時間は確認できた値のみ集計','Distance and time sum known values only')}</span>`:''}</small></details></div>${gpsReadFailed||summary.distance.missing||summary.duration.missing?`<p class="h11-partial">${t('読み取れた値のみ集計','Readable values only')}</p>`:''}</section>`;
}
function calendar(ui,records){const [y,m]=ui.month.split('-').map(Number),start=new Date(Date.UTC(y,m-1,1)).getUTCDay(),limit=new Date(Date.UTC(y,m,0)).getUTCDate();const monthRecords=records.filter(r=>r.date.startsWith(ui.month));const days=Array.from({length:start+limit},(_,i)=>{const n=i-start+1;if(n<1)return '<span class="day-empty"></span>';const date=ui.month+'-'+String(n).padStart(2,'0');const entries=monthRecords.filter(r=>r.date===date),isRun=entries.some(r=>r.type==='run'),isRest=entries.some(r=>r.type==='rest');const now=new Date(),isToday=y===now.getFullYear()&&m===now.getMonth()+1&&n===now.getDate();return `<button type="button" data-day="${n}" class="${entries.length?'has-record':''} ${isRest&&!isRun?'has-rest':''} ${ui.day===n?'selected':''} ${isToday?'today':''}" aria-label="${n}日、${entries.length}件" aria-pressed="${ui.day===n}">${n}</button>`;});
return `<section class="surface calendar-panel" aria-label="記録カレンダー"><div class="section-head"><h2>カレンダー</h2></div><div class="week-grid">${['日','月','火','水','木','金','土'].map(x=>`<span>${x}</span>`).join('')}</div><div class="day-grid">${days.join('')}</div><div class="legend"><span><i></i>運動記録</span><span><i class="rest"></i>休養記録</span></div><div class="calendar-footer"><span>${ui.day?`${ui.day}日を選択中`:'日付を選ぶと一覧を絞れます'}</span>${ui.day?'<button type="button" class="link-button" data-clear-day>解除</button>':'<button type="button" class="link-button" data-month="0">今月へ</button>'}</div></section>`;}
// one date, followed by activity/source, course and three independent metrics.
const row=(r,selected,allMonths=false,showYear=false,english=false)=>{
 const t=(ja,en)=>english?en:ja,run=r.type==='run';
 const activity=run?(english?({RUNNING:'Running',JOGGING:'Jogging',WALK:'Walking',RUN_WALK:'Run/walk'})[r.activityGait]||'Unknown activity':activityName(r)):t('休養','Rest');
 const source=r.sourceType==='GPS_V2'?t('GPS','GPS'):t('手入力','Manual');
 return `<button class="h4-entry ${run?'h10-run':'h10-rest'}" type="button" data-inquiry-localized lang="${english?'en':'ja'}" data-select-id="${escapeHtml(r.id)}" aria-pressed="${selected===r.id}"><span class="h4-entry-content"><span class="h4-entry-meta">${r.time?'<time class="h10-clock">'+escapeHtml(r.time)+'</time> · ':''}${activity} · ${source}</span><strong class="entry-title" ${run&&r.courseName?'data-user-authored':''}>${run?escapeHtml(r.courseName||t('走行記録','Run record')):t('休養日の記録','Rest day record')}</strong>${run?`<span class="h4-entry-metrics"><span class="h4-distance"><strong>${distanceText(r.distanceKm)}</strong>${r.distanceKm!==null?' <small>km</small>':''}</span><small>${r.sourceType==='GPS_V2'?t('GPS計測時間','GPS active time'):t('経過時間','Elapsed time')} ${formattedSeconds(r.durationSeconds)} · ${t('平均','Avg')} ${pace(r)}${pace(r)==='—'?'':'/km'}</small></span>`:''}</span>${selected===r.id?`<span class="h10-selected">${t('選択中','Selected')}</span>`:''}<span class="h4-chevron">${ico('arrow')}</span></button>`;
};
function focusCard(ui,records,connected,options={}){const selected=lookupRecord(filterRecords(records,ui),ui.selectedId);const english=options.reportLanguage==='en';const t=(ja,en)=>english?en:ja;const linked=selected?.type==='run'&&selected.sourceType==='MANUAL'&&connected?linkedReflectionNotes(options.reflectionData,selected.id):null;
 const noteCount=n=>english?' ('+n+')':'（'+n+'）';
 const reflection=linked?(linked.status==='unavailable'?'<div class="hx-focus-reflection" role="status">'+t('記事メモを確認できません','Article notes unavailable')+'</div>':linked.status==='ready'?'<div class="hx-focus-reflection" data-history-reflection-count>'+(linked.notes.length&&typeof options.onOpenReflection==='function'?'<button class="h9-reflection-link" type="button" data-open-reflections><span>'+t('記事メモを開く','Open Article Notes')+noteCount(linked.notes.length)+'</span>'+ico('arrow')+'</button>':'<strong>'+t('記事メモ','Article Notes')+noteCount(linked.notes.length)+'</strong>')+'</div>':''):'';
 return {facts:`<aside class="surface focus-panel" data-history-selected="${Boolean(selected)}" aria-label="選択した記録の補足情報"><div class="focus-fact"><span>シューズ</span><strong data-user-authored>${selected?escapeHtml(selected.shoeName||'—'):'—'}</strong></div><div class="focus-fact h9-note"><span>本人のメモ</span>${selected?.memo?.length>120?`<details class="h6-memo"><summary data-inquiry-localized>${t('メモを表示','Show full note')}</summary><p data-user-authored>${escapeHtml(selected.memo)}</p></details>`:`<strong data-user-authored>${selected?escapeHtml(selected.memo||'—'):'—'}</strong>`}</div><div class="focus-id">${selected?'':connected?'記録を選ぶと詳細を確認できます':'この画面では保存履歴を確認できません'}</div></aside>`,reflection};}
function recordDetail(ui,records,options){
 const r=lookupRecord(filterRecords(records,ui),ui.selectedId);if(!r)return '';
 const english=options.reportLanguage==='en',t=(ja,en)=>english?en:ja,run=r.type==='run',facts=focusCard(ui,records,options.connected,options);
 return `<section class="h4-detail" data-history-detail><button type="button" class="h4-back" data-detail-back>${ico('back')} <span data-inquiry-localized>${t('履歴一覧へ','Back to history')}</span></button><h1 tabindex="-1" data-detail-heading data-inquiry-localized>${t('記録の詳細','Record details')}</h1><div class="surface h4-detail-record"><time datetime="${r.date}" data-inquiry-localized>${new Date(r.date+'T00:00:00Z').toLocaleDateString(english?'en-US':'ja-JP',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})}</time><div class="h5-detail-meta" data-inquiry-localized>${r.time?escapeHtml(r.time)+' · ':''}${run?(english?({RUNNING:'Running',JOGGING:'Jogging',WALK:'Walking',RUN_WALK:'Run/walk'})[r.activityGait]||'Unknown activity':activityName(r)):t('休養','Rest')} · ${r.sourceType==='GPS_V2'?'GPS':t('手入力','Manual')}</div><h2 ${run&&r.courseName?'data-user-authored':'data-inquiry-localized'}>${run?escapeHtml(r.courseName||t('走行記録','Run record')):t('休養日の記録','Rest day record')}</h2>${run?`<dl class="h5-detail-metrics" data-inquiry-localized><div><dt>${t('距離','Distance')}</dt><dd><strong>${distanceText(r.distanceKm)}</strong>${r.distanceKm!==null?' <small>km</small>':''}</dd></div><div><dt>${r.sourceType==='GPS_V2'?t('GPS計測時間','GPS active time'):t('経過時間','Elapsed time')}</dt><dd>${formattedSeconds(r.durationSeconds)}</dd></div><div><dt>${t('平均ペース','Avg pace')}</dt><dd>${pace(r)}${pace(r)==='—'?'':'/km'}</dd></div></dl>`:''}</div><div class="selected-footer${run&&options.onAnnotate?' with-annotation':''}">${run&&options.onOpen?`<div class="h11-action-group"><button class="primary h10-action" type="button" data-open-record data-inquiry-localized><span>${t('結果を開く','Open results')}</span><span aria-hidden="true" class="og-inline-direction">›</span></button><small data-inquiry-localized>${t('参考値・疲労感・比較','Reference values, fatigue & comparison')}</small></div>`:`<p data-inquiry-localized>${run?t('結果を開けません','Result unavailable'):t('休養日：走行結果・参考値なし','Rest day: no running result or reference values')}</p>`}${run&&options.onAnnotate?`<div class="h11-action-group"><button class="h10-action" type="button" data-annotate-record data-inquiry-localized>${t('修正・追記','Edit or add details')}</button><small class="h10-report-status" data-h10-report-status role="status" data-inquiry-localized>${t('後日の申告：確認中','Later reports: checking')}</small>${r.sourceType==='MANUAL'?`<small class="h11-fatigue-note" data-inquiry-localized>${t('疲労感の訂正は結果画面','Fatigue correction is in results')}</small>`:''}</div>`:''}</div><div class="h4-detail-facts"><h2 data-inquiry-localized>${t('記録時の情報','Original record information')}</h2>${facts.facts}</div>${facts.reflection?`<section class="h6-reflections" aria-label="${t('記事メモ','Article Notes')}"><h2 class="h11-reflection-heading" data-inquiry-localized>${t('後からの振り返り','Later reflection')}</h2>${facts.reflection}</section>`:''}${r.sourceType==='GPS_V2'&&options.onDeleteGps?'<div class="h4-management"><button type="button" class="hx-gps-delete" data-delete-gps-record>GPS記録を削除</button></div>':''}</section>`;
}
function list(ui,records,connected,canOpen,canAnnotate=false,canDeleteGps=false,options={}){
 const rows=filterRecords(records,ui),english=options.reportLanguage==='en',t=(ja,en)=>english?en:ja,allMonths=ui.allMonths===true,total=records.length;
 const monthRows=records.filter(r=>r.date.startsWith(ui.month)),anotherMonth=records.find(r=>!r.date.startsWith(ui.month));
 const count=Number(ui.source!=='all')+Number(ui.type!=='all')+Number(ui.day!==null)+Number(Boolean(ui.query));
 const chips=[ui.day!==null?['day',ui.month+'-'+String(ui.day).padStart(2,'0')]:null,ui.query?['query',ui.query]:null,ui.source!=='all'?['source',ui.source==='MANUAL'?t('手入力','Manual'):'GPS']:null,ui.type!=='all'?['type',ui.type==='run'?t('走行','Run'):t('休養','Rest')]:null].filter(Boolean);
 const size=12,pageCount=Math.max(1,Math.ceil(rows.length/size)),pageIndex=Math.max(0,Math.min(pageCount-1,Number.isInteger(ui.pageIndex)?ui.pageIndex:0)),offset=pageIndex*size,shown=rows.slice(offset,offset+size),groups=[];
 for(const r of shown){if(groups.at(-1)?.date!==r.date)groups.push({date:r.date,rows:[]});groups.at(-1).rows.push(r);}
 const dateLabel=date=>{const p=dateParts(date);return english?new Date(Date.UTC(p.y,p.m-1,p.d)).toLocaleDateString('en',{year:allMonths?'numeric':undefined,month:'short',day:'numeric',weekday:'short',timeZone:'UTC'}):`${allMonths?p.y+'年':''}${p.m}月${p.d}日　${weekday(date)}曜日`;};
 const pageChooser=pageCount>1?`<div class="h6-page-jump" data-inquiry-localized><span>${t(`${rows.length}件中 ${offset+1}–${offset+shown.length}件`,`Showing ${offset+1}–${offset+shown.length} of ${rows.length}`)}</span><label>${t('ページ','Page')} <select data-history-page aria-label="${t('表示ページ','Page')}">${Array.from({length:pageCount},(_,i)=>`<option value="${i}" ${i===pageIndex?'selected':''}>${i+1} / ${pageCount}</option>`).join('')}</select></label></div>`:'';
 const content=groups.map(g=>`<section class="h4-day" data-day-group="${g.date}"><h3 data-inquiry-localized lang="${english?'en':'ja'}"><time datetime="${g.date}">${dateLabel(g.date)}</time></h3><div class="h4-day-rows">${g.rows.map(r=>row(r,ui.selectedId,allMonths,false,english)).join('')}</div></section>`).join('');
 let empty=!connected?t('保存した履歴を確認できません','Saved history is unavailable'):!total?t('保存した記録はまだありません','No saved records yet'):!monthRows.length&&!allMonths?t('この月の記録はありません','No records this month'):t('この条件の記録はありません','No matching records');
 return `<section class="list-panel h4-list"><div class="h4-searchbar"><label class="search">${ico('search')}<input id="hx-search" aria-label="${t('記録を検索','Search records')}" placeholder="${t('コース・メモ・靴を検索','Course, notes or shoes')}" data-inquiry-localized autocomplete="off" value="${escapeHtml(ui.query)}"/></label><button type="button" class="h4-filter-toggle" data-history-advanced aria-expanded="${ui.advancedOpen===true}" aria-controls="hx-advanced-panel" data-inquiry-localized lang="${english?'en':'ja'}">${t('絞り込み','Filters')}${count?` (${count})`:''}</button></div>
 <div class="h4-advanced" id="hx-advanced-panel" ${ui.advancedOpen?'':'hidden'}><div class="hx-scope" role="group" aria-label="履歴の検索範囲">${[['month','この月'],['all','全期間']].map(([id,label])=>`<button type="button" data-history-scope="${id}" aria-pressed="${allMonths===(id==='all')}" class="${allMonths===(id==='all')?'active':''}"><span class="hx-rail-label">${label}</span></button>`).join('')}</div><div class="hx-filter-group"><span class="hx-filter-label">記録方法</span><div class="hx-source-controls" role="group" aria-label="記録方法">${[['all','すべて'],['MANUAL','手入力'],['GPS_V2','GPS']].map(([id,label])=>`<button type="button" data-record-source="${id}" aria-pressed="${ui.source===id}" class="${ui.source===id?'active':''}"><span class="hx-rail-label">${label}</span></button>`).join('')}</div></div><div class="hx-filter-group"><span class="hx-filter-label">記録の種類</span><div class="segmented" role="group" aria-label="記録の種類">${[['all','すべて'],['run','走行'],['rest','休養']].map(([id,label])=>`<button type="button" data-record-kind="${id}" aria-pressed="${ui.type===id}" class="${ui.type===id?'active':''}"><span class="hx-rail-label">${label}</span></button>`).join('')}</div></div></div>
 <div class="hx-active-conditions h4-chips" ${count?'':'hidden'}>${chips.map(([key,label])=>`<button type="button" data-clear-filter="${key}" data-inquiry-localized aria-label="${t('解除','Clear')} ${escapeHtml(label)}"><span ${key==='query'?'data-user-authored':''}>${escapeHtml(label)}</span> ×</button>`).join('')}${count?'<button type="button" data-reset-filters>条件を解除する</button>':''}</div>
 <div class="results-counter"><strong data-inquiry-localized>${allMonths?t('全期間の記録','All records'):t('この月の記録','This month')}</strong><span data-inquiry-localized>${connected?t(rows.length+'件',rows.length+' records'):t('確認不可','Unavailable')}</span>${connected&&total&&!allMonths?'<button type="button" data-history-scope="all" class="h4-scope-link" data-inquiry-localized>'+t('全期間を見る','All dates')+'</button>':allMonths?'<button type="button" data-history-scope="month" class="h4-scope-link" data-inquiry-localized>'+t('この月に戻る','This month')+'</button>':''}</div>
 <div class="timeline h4-timeline">${pageChooser}${rows.length?`<div class="h5-sheet">${content}</div>`:`<div class="empty" data-history-unconnected="${!connected}"><strong data-inquiry-localized>${empty}</strong>${connected&&count?'<button type="button" class="hx-empty-secondary" data-reset-filters>条件を解除する</button>':''}${connected&&anotherMonth&&!allMonths?'<button type="button" class="hx-empty-action" data-history-scope="all">全期間の記録を見る</button><button type="button" class="hx-empty-secondary" data-jump-month="'+anotherMonth.date.slice(0,7)+'">'+t('直近の別月を見る','View another month')+'</button>':''}</div>`}${rows.length?`<div class="h4-pagination" data-inquiry-localized lang="${english?'en':'ja'}">${pageCount===1?'':`<small role="status">${t(`${pageIndex+1} / ${pageCount}ページ`, `Page ${pageIndex+1} / ${pageCount}`)}</small>`}${pageCount>1?`<div class="h5-page-controls"><button type="button" data-history-prev ${pageIndex===0?'disabled':''}>${ico('back')}${t('前へ','Previous')}</button><button type="button" data-history-more ${pageIndex+1>=pageCount?'disabled':''}>${t('次へ','Next')}${ico('arrow')}</button></div>`:''}</div>`:''}</div></section>`;
}
export function renderHistory(ui,rawRecords=[],options={}){const records=normalizeRecords(rawRecords),connected=options.connected===true,visible=connected?records:[],english=options.reportLanguage==='en';const detail=recordDetail(ui,visible,options);return `<div class="stage h4-stage"><div class="workspace h4-workspace">${!connected?'<div class="review-notice" role="status">保存記録を確認できません。記録がないと決めつけず、未保存の入力も表示しません。</div>':options.gpsReadFailed?'<div class="review-notice" role="alert" data-gps-history-partial>GPS記録を読み取れません。月間集計は読み取れた手入力・休養日だけで計算しています。</div>':''}${detail||`<div class="topline"><div class="hx-title-line"><h1>履歴</h1><details class="hx-screen-help rl-screen-help"><summary aria-label="履歴の使い方">？</summary><p>日付や種類で記録を探し、選択して結果を開きます。全期間検索でも月間集計は表示月のみです。</p></details></div></div>${hero(ui,visible,connected,english,options.gpsReadFailed===true)}<div id="h4-calendar" ${ui.calendarOpen?'':'hidden'}>${calendar(ui,visible)}</div>${list(ui,visible,connected,typeof options.onOpen==='function',typeof options.onAnnotate==='function',typeof options.onDeleteGps==='function',options)}`}</div></div>`;}
export function disposeHistory(host){
 if(!host)return;
 host._historyThemeObserver?.disconnect();
 host._historyEvents?.abort();
 if(host.shadowRoot)disposeHistoryRails(host.shadowRoot);
}
export function mountHistory(host,{records=[],connected=false,gpsReadFailed=false,onOpen=null,onAnnotate=null,onDeleteGps=null,onOpenReflection=null,reflectionData=null,readLaterReports=null,reportLanguage="ja",onDetailChange=null,ui=createHistoryUi()}={}){
 if(!host)return;
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 disposeHistoryRails(root);
 root.innerHTML='<style data-history-inline-styles>'+HISTORY_STYLES+'\n/* Selected record card: maintain readable metadata over elevated teal fill. */\n.entry.selected .entry-caption{color:#e5f8fc}\n.entry.selected .entry-number small{color:#d1e8ef}\n'+"/* History shadow-root help shares Settings dimensions and appearance. */\n.hx-title-line .rl-screen-help{position:relative;flex:0 0 auto;margin-left:auto;z-index:40}\n.hx-title-line .rl-screen-help>summary{list-style:none;display:grid;place-items:center;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border:1px solid #579eab;border-radius:11px;background:#12485b;color:#cff8f5;font-size:20px;line-height:1;font-weight:850;cursor:pointer}\n.hx-title-line .rl-screen-help[open]>summary{border-color:#89e8e7;background:#176276}\n.hx-title-line .rl-screen-help>summary:focus-visible{outline:3px solid #a4f7ed;outline-offset:3px}\n.hx-title-line .rl-screen-help>p{position:absolute;top:calc(100% + 8px);right:0;width:min(320px,calc(calc(100 * var(--content-unit, 1vw)) - 38px));padding:13px 15px;margin:0;border:1px solid #5399aa;border-radius:12px;background:#0b3447;color:#e9fbff;box-shadow:0 15px 32px #001522c4;font-size:13px;line-height:1.75;z-index:41;overflow-wrap:anywhere;font-weight:450;letter-spacing:normal;text-align:left}\n"+'\n.selected-footer{scroll-margin-bottom:calc(110px + env(safe-area-inset-bottom))}.selected-footer.with-annotation{flex-wrap:wrap;gap:10px}.selected-footer.with-annotation>div{flex:1 1 180px;min-width:0}.selected-footer.with-annotation button{white-space:normal;min-height:44px;max-width:100%}@media (max-width:800px), print{@media(max-width:750px){.selected-footer.with-annotation{flex-direction:column;align-items:stretch}.selected-footer.with-annotation>div{flex:1 1 auto;width:100%}.selected-footer.with-annotation button{width:100%}}}@media screen and (min-width:801px){@container content-pane (min-width:0px){.selected-footer.with-annotation{flex-direction:column;align-items:stretch}.selected-footer.with-annotation>div{flex:1 1 auto;width:100%}.selected-footer.with-annotation button{width:100%}}}.hx-source-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 16px}.hx-source-controls button{min-height:44px;min-width:72px;padding:9px 14px;border:1px solid #427c8d;border-radius:11px;color:#d1ebf2;background:#12394b;font-weight:750}.hx-source-controls button.active{border-color:#5bd9dc;background:#155f70;color:#fff}.hx-record-source{display:inline-block;border:1px solid #428699;background:#164052;padding:2px 7px;border-radius:7px;font-size:11px;font-weight:700;line-height:1.55;vertical-align:middle}.hx-focus-source{font-size:12px;color:#b9dfe4;line-height:1.55}.hx-gps-delete{border:1px solid #c49a81;background:#392b31;color:#ffddc9;border-radius:11px;min-height:44px;padding:10px 13px;white-space:normal}.hx-gps-delete:focus-visible{outline:3px solid #ffe5bd;outline-offset:3px}.hx-focus-reflection{margin-top:12px;padding-top:10px;border-top:1px solid #356779;display:flex;flex-wrap:wrap;align-items:center;gap:8px;line-height:1.6;font-size:12px;color:#cdeef0}\n.hx-focus-reflection button{min-height:44px;padding:8px 12px;border-radius:9px;background:#155469;color:#eff;border:1px solid #65a8b4;cursor:pointer}\n\n.hx-focus-reflection button:focus-visible{outline:3px solid #a4f7ed;outline-offset:3px}\n@media print{.hx-focus-reflection{display:none!important}}\n@media (max-width:800px), print{@media(max-width:420px){.hx-source-controls button{flex:1 1 0;min-width:0;padding:9px 6px}}}</style><div id="hx-view"></div>';
 // History is in a shadow root: page-level theme CSS cannot style its controls.
 // Preserve dark/secondary labels and only brighten the selected filter roles.
 root.querySelector('style[data-history-inline-styles]').textContent+=`
 .hx-scope button.active,.hx-source-controls button.active,.segmented button.active{
  background:#39cfd0!important;color:#052939!important;border-color:#7bf5eb!important;
  -webkit-text-fill-color:#052939;
 }
 .hx-scope button:focus-visible,.hx-source-controls button:focus-visible,
 .segmented button:focus-visible{outline:3px solid #a4faf1;outline-offset:2px}
 `;
 if(ui.calendarOpen===null||ui.calendarOpen===undefined)ui.calendarOpen=false;
 root.querySelector('style[data-history-inline-styles]').textContent+=String.raw`

@media (prefers-reduced-motion:no-preference) and (forced-colors:none){
 :host-context(:root:not(.rl-reduce-motion)) .hx-advanced-body:not([hidden]){
  animation:hx-details-arrival 120ms ease-out;
 }
}
@keyframes hx-details-arrival{from{opacity:.82}to{opacity:1}}
.hx-calendar-fold{min-width:0}
.hx-calendar-fold>summary{display:none}
.hx-active-conditions{display:flex;gap:6px 8px;flex-wrap:wrap;align-items:center;margin:0 0 8px;font-size:12px;line-height:1.55;color:#d5ecf0;overflow-wrap:anywhere}
.hx-active-conditions>strong{font-size:12px;color:#eaffff}
.hx-active-conditions>span{display:inline-flex;flex-wrap:wrap;gap:5px;padding:5px 9px;border:1px solid #386c7d;border-radius:9px;background:#123848;color:#daf1f5;min-width:0;overflow-wrap:anywhere}
.hx-active-conditions b{font-weight:700;overflow-wrap:anywhere}
.hx-recent-shortcut{min-height:44px;padding:8px 10px;border:1px solid #5babb5;border-radius:10px;background:#145269;color:#f0ffff;font-size:12px;font-weight:750;line-height:1.4;cursor:pointer}
.hx-recent-shortcut:focus-visible,.hx-calendar-fold>summary:focus-visible{outline:3px solid #a4f7ed;outline-offset:3px}
@media (max-width:800px), print{@media(max-width:870px){
 .hx-calendar-fold>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:11px 15px;border:1px solid #46899a;border-radius:11px;background:#104353;color:#edffff;cursor:pointer;font-size:clamp(13px,0.8125rem,19px);font-weight:750;line-height:1.55}
 .hx-calendar-fold>summary::after{content:'⌄';font-size:18px}
 .hx-calendar-fold[open]>summary::after{content:'⌃'}
 .hx-calendar-fold .calendar-panel{margin-top:9px}
 .focus-panel[data-history-selected="false"]{display:none}
 .list-head{align-items:center;flex-wrap:wrap}
 .hx-recent-shortcut{flex:0 1 auto;white-space:normal}
}}@media screen and (min-width:801px){@container content-pane (min-width:0px){
 .hx-calendar-fold>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:11px 15px;border:1px solid #46899a;border-radius:11px;background:#104353;color:#edffff;cursor:pointer;font-size:clamp(13px,0.8125rem,19px);font-weight:750;line-height:1.55}
 .hx-calendar-fold>summary::after{content:'⌄';font-size:18px}
 .hx-calendar-fold[open]>summary::after{content:'⌃'}
 .hx-calendar-fold .calendar-panel{margin-top:9px}
 .focus-panel[data-history-selected="false"]{display:none}
 .list-head{align-items:center;flex-wrap:wrap}
 .hx-recent-shortcut{flex:0 1 auto;white-space:normal}
}}
`;
 root.querySelector('style[data-history-inline-styles]').textContent+=HISTORY_LIGHT_STYLES;
 root.querySelector('style[data-history-inline-styles]').textContent+=String.raw`
 /* Keep the monthly value whole, wrap groups on narrow/large text. */
 :host .stage .hero .stats{display:flex;flex-wrap:wrap;align-items:stretch;gap:12px;}
 :host .stage .hero .stats .stat{flex:1 1 auto;min-width:min-content;max-width:100%;padding:0;border:0;display:grid;align-content:start;gap:4px;}
 :host .stage .hero .stats .stat strong{font-size:clamp(1rem,calc(4.8 * var(--content-unit, 1vw)),1.5rem);line-height:1.25;white-space:nowrap;overflow-wrap:normal;margin:0;font-variant-numeric:tabular-nums;}
 :host .stage .entry-main .entry-caption{overflow-wrap:normal;word-break:normal;}
 :host .stage .entry-side .entry-number{white-space:nowrap;font-variant-numeric:tabular-nums;}
 `;

 root.querySelector('style[data-history-inline-styles]').textContent+=String.raw`

 .list-panel{container:history-list / inline-size}
 @container history-list (max-width:19rem){
  :host .stage .selected-footer.with-annotation{grid-template-columns:minmax(0,1fr)}
  :host .stage .selected-footer:has([data-open-record]):has([data-annotate-record]){
   grid-template-rows:auto repeat(2,minmax(0,1fr));
  }
 }
 .selected-footer.with-annotation{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;gap:10px}
 .selected-footer.with-annotation>div,.selected-footer.with-annotation>.pill,.selected-footer.with-annotation>.hx-gps-delete{grid-column:1/-1;width:100%;min-width:0}
 .selected-footer.with-annotation>div>strong{white-space:normal;overflow-wrap:anywhere}
 .selected-footer.with-annotation>button:not(.hx-gps-delete){display:flex;align-items:center;justify-content:center;text-align:center;min-width:0;width:100%;min-height:44px;max-width:100%;padding:10px 6px;white-space:normal;line-height:1.45;overflow-wrap:anywhere;box-sizing:border-box;font-size:clamp(12px,.8125rem,20px)}

 .selected-footer [data-open-record]{position:relative}
 .selected-footer [data-open-record]>span:first-child{padding-inline:1em}
 .selected-footer [data-open-record]>span[aria-hidden=true]{position:absolute;inset-inline-end:.55rem}
 .selected-footer :is([data-open-record],[data-annotate-record]){text-wrap:balance}
 .selected-footer.with-annotation:not(:has([data-open-record]))>[data-annotate-record]{grid-column:1/-1}
 .hx-title-line .rl-screen-help>p{font-size:.875rem!important;line-height:1.55!important;max-height:min(55vh,25rem);overflow-y:auto;overscroll-behavior:contain;overflow-wrap:break-word}
 :host([data-history-theme="light"]) .stage .hx-title-line .rl-screen-help>summary{background:var(--rl-theme-surface)!important;color:var(--rl-theme-action)!important;-webkit-text-fill-color:currentColor!important;border-color:var(--rl-theme-control-border)!important}
 :host([data-history-theme="light"]) .stage .hx-title-line .rl-screen-help[open]>summary{background:var(--rl-theme-selected)!important;border-color:var(--rl-theme-selected-border)!important}
 :host([data-history-theme="light"]) .stage .hx-title-line .rl-screen-help>p{background:var(--rl-theme-surface)!important;color:var(--rl-theme-text)!important;border-color:var(--rl-theme-control-border)!important;box-shadow:var(--rl-theme-shadow)!important}
 `;
 root.querySelector('style[data-history-inline-styles]').textContent+=`
 @media screen{
 :host([data-history-theme]) .stage .list-panel :is(.hx-scope,.hx-source-controls,.segmented){background:var(--rl-control-track);border:1px solid var(--rl-theme-control-border);border-radius:16px;padding:4px;gap:4px;}
 :host([data-history-theme]) .stage .list-panel :is(.hx-scope,.hx-source-controls,.segmented)>button{min-height:50px!important;}
 }
 
 @media screen and (forced-colors:none){
  :host([data-history-theme]){--rl-control-rest-shadow:0 1px 3px color-mix(in srgb,var(--rl-theme-text) 9%,transparent),inset 0 1px 0 var(--rl-material-rim);--rl-control-selected-shadow:inset 0 0 0 1px var(--rl-theme-selected-border),var(--rl-material-selection-shadow);}
  :host([data-history-theme]) .stage{background:var(--rl-v4-canvas-wash,none),var(--rl-v4-canvas);color:var(--rl-v4-ink)}
  :host([data-history-theme]) .stage :is(.surface,.hero,.focus-panel){
   background:var(--rl-v4-elevation,none),var(--rl-v4-surface);border-color:var(--rl-v4-edge);border-radius:var(--rl-v4-radius);
   box-shadow:var(--rl-v4-shadow);
  }
  :host([data-history-theme]) .stage .surface::after,:host([data-history-theme]) .stage .hero::before{display:none}
  :host([data-history-theme]) .stage .hero{background:var(--rl-v4-hero,none),var(--rl-v4-surface)}
  :host([data-history-theme]) .stage .ridge{opacity:.10}
  :host([data-history-theme]) .stage .hero-title strong{color:var(--rl-v4-ink)}
  :host([data-history-theme]) .stage :is(.stat-label,.stat-sub,.stat strong em){color:var(--rl-v4-muted)}
  :host([data-history-theme]) .stage .timeline{gap:10px}
  :host([data-history-theme]) .stage .entry:not(.selected):not(:hover){
   background:var(--rl-v4-elevation),var(--rl-v4-surface);border-color:var(--rl-v4-control);border-radius:15px;box-shadow:none;color:var(--rl-v4-ink);
  }
  :host([data-history-theme]) .stage .entry:not(.selected) .datebox{
   background:transparent;border-color:transparent;color:var(--rl-v4-ink);
  }
  :host([data-history-theme]) .stage .entry:not(.selected) :is(.entry-caption,.entry-type,.datebox span,.entry-number small,.hx-entry-month){color:var(--rl-v4-muted)}
 }
 
 @media(prefers-contrast:more){:host([data-history-theme]){--rl-control-rest-shadow:none;--rl-control-selected-shadow:inset 0 0 0 1px var(--rl-theme-selected-border);}}
 /* Run cards: date once; metadata and numeric groups can wrap independently. */
 :host .stage .hx-run-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 10px;padding:13px;align-items:center;border-radius:15px}
 :host .stage .hx-run-row .hx-run-head{display:flex;align-items:center;gap:10px;min-width:0}
 :host .stage .hx-run-row .datebox{width:auto;min-width:44px;flex:none;padding:5px 7px;white-space:nowrap;min-height:44px}
 :host .stage .hx-run-row .datebox strong{font-size:1rem;letter-spacing:0}
 :host .stage .hx-run-row .entry-main{flex:1;min-width:0}
 :host .stage .hx-run-row .entry-type{flex-wrap:wrap;gap:4px 6px;margin:0 0 4px}
 :host .stage .hx-run-row .entry-title{white-space:normal;overflow-wrap:anywhere;text-overflow:clip;font-size:.95rem;line-height:1.4}
 :host .stage .hx-run-row .entry-side{display:flex;align-items:center;justify-content:center;min-width:16px}
 /* Match the mobile navigation's direct ink: iOS compositing can lose difference blending. */
 @media screen and (max-width:800px) and (forced-colors:none) and (prefers-contrast:no-preference){
  :host .stage :is(.hx-scope,.hx-source-controls,.segmented)[data-slide-ready][data-slide-indicator]{
   --rl-view-track:var(--rl-inverse-track);--rl-view-selection:var(--rl-inverse-fill);--rl-view-selected-line:var(--rl-inverse-edge);
   --rl-view-ink:var(--rl-inverse-focus-idle);--rl-view-selected-ink:var(--rl-inverse-ink);
   --rl-view-focus:var(--rl-inverse-focus-idle);--rl-theme-focus:var(--rl-inverse-focus-idle);
   --rl-material-selection-glint:var(--rl-inverse-gloss);--rl-material-selection-shadow:var(--rl-inverse-shadow);
  }
  :host .stage :is(.hx-scope,.hx-source-controls,.segmented)[data-slide-ready][data-slide-indicator]>button:not(:disabled,[aria-disabled="true"]){
   --rl-rail-ink:var(--rl-inverse-focus-idle);--rl-rail-label-surface:var(--rl-inverse-track);
  }
  :host .stage :is(.hx-scope,.hx-source-controls,.segmented)[data-slide-ready][data-slide-indicator]:not([data-slide-dragging])>button:not(:disabled,[aria-disabled="true"])[aria-pressed="true"],
  :host .stage :is(.hx-scope,.hx-source-controls,.segmented)[data-slide-ready][data-slide-indicator][data-slide-dragging]>button:not(:disabled,[aria-disabled="true"])[data-slide-preview]{
   --rl-rail-ink:var(--rl-inverse-ink);--rl-rail-label-surface:var(--rl-inverse-fill);
   --rl-view-focus:var(--rl-inverse-focus-selected);--rl-theme-focus:var(--rl-inverse-focus-selected);
  }
  :host .stage :is(.hx-scope,.hx-source-controls,.segmented)[data-slide-ready][data-slide-indicator]>button:not(:disabled,[aria-disabled="true"]) .hx-rail-label{
   color:var(--rl-rail-ink)!important;-webkit-text-fill-color:currentColor!important;mix-blend-mode:normal;
  }
  /* Keep the text readable where the moving selection crosses a glyph. */
  :host .stage :is(.hx-scope,.hx-source-controls,.segmented)[data-slide-ready][data-slide-indicator]:is([data-slide-dragging],[data-slide-label-settling])>button:not(:disabled,[aria-disabled="true"]) .hx-rail-label{
   background:var(--rl-rail-label-surface);border-radius:4px;box-shadow:0 0 0 2px var(--rl-rail-label-surface);
  }
 }
 :host .stage .hx-run-row{container:history-run / inline-size}
 :host .stage .hx-run-row .hx-run-metrics{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--rl-metric-rule,var(--rl-v4-edge));min-width:0;gap:5px}
 :host .stage .hx-run-row .hx-run-metric{display:flex;flex-direction:column;justify-content:flex-end;gap:3px;min-width:0;padding:7px 6px 0}
 :host .stage .hx-run-row .hx-run-metric:first-child{padding-inline-start:0}
 :host .stage .hx-run-row .hx-run-metric+.hx-run-metric{border-inline-start:0}
 @container history-run (max-width:17rem){
  :host .stage .hx-run-row .hx-run-metrics{grid-template-columns:1fr}
  :host .stage .hx-run-row .hx-run-metric{display:flex;flex-direction:row;align-items:baseline;justify-content:space-between;gap:8px;padding:5px 0}
  :host .stage .hx-run-row .hx-run-metric+.hx-run-metric{border-inline-start:0;border-block-start:1px solid var(--rl-metric-rule,var(--rl-v4-edge))}
 }
 :host .stage .hx-run-row .hx-run-metric small{font-size:.72rem;line-height:1.35;color:var(--rl-v4-muted)}
 :host .stage .hx-run-row.selected .hx-run-metric small{color:inherit}
 :host .stage .hx-run-row .hx-run-value{display:flex;align-items:baseline;gap:.2em;white-space:nowrap;font-variant-numeric:tabular-nums}
 :host .stage .hx-run-row .hx-run-value strong{font-size:1rem;line-height:1.25;white-space:nowrap}
 :host .stage .hx-run-row .hx-run-value em{font-style:normal;font-size:.72rem;white-space:nowrap}

 @container history-run (max-width:10rem){
  :host .stage .hx-run-row .hx-run-metric{display:grid;justify-content:start;gap:2px}
 }
 :host .stage .hx-run-row .hx-run-metric small{white-space:nowrap}
 :host .stage .hx-run-row>.entry-caption{grid-column:1/-1}

 @container history-run (max-width:13rem){
  :host .stage .hx-run-row .hx-run-head{display:grid;justify-items:start}
  :host .stage .hx-run-row .entry-main{width:100%}
  :host .stage .hx-run-row .entry-title:not([data-user-authored]){overflow-wrap:normal;text-wrap:balance}
  :host .stage .hx-run-row .hx-run-metric{display:grid;justify-content:start;gap:2px}
 }
 @container content-pane (max-width:24rem){:host .stage .hx-run-row .hx-run-head{flex-wrap:wrap}}
 @media(max-width:350px){:host .stage .hx-run-row .hx-run-head{flex-wrap:wrap}}

 /* HISTORY-01: selected actions and original supplemental facts are one adjacent group. */
 :host .stage .hx-selection-details{min-width:0;display:grid;gap:6px;margin:-5px 0 5px;padding:5px 10px 9px;border-inline-start:3px solid var(--rl-theme-selected-border);border-radius:0 0 12px 12px}
 :host .stage .hx-selection-details .selected-footer{margin:0;padding:8px 0;border:0;background:none;box-shadow:none;display:grid;gap:8px;min-width:0}
 :host .stage .hx-selection-details .focus-panel{display:block;padding:0;background:none;border:0;box-shadow:none;border-radius:0;margin:0;min-width:0}
 :host .stage .hx-selection-details .focus-panel .focus-fact{grid-template-columns:minmax(75px,.32fr) minmax(0,1fr);padding:9px 0;gap:8px;font-size:.8rem}
 :host .stage .hx-selection-details .focus-panel .focus-fact strong{font-size:.875rem;white-space:pre-wrap;font-weight:550;overflow-wrap:anywhere}
 :host .stage .hx-selection-details .hx-focus-reflection{padding:8px 0 0;margin:0}
 :host .stage .hx-selected-label strong{white-space:normal;overflow-wrap:anywhere;text-overflow:clip;line-height:1.5}
 :host .stage .hx-reset-inline{min-height:44px;padding:6px 10px;border:1px solid var(--rl-theme-control-border);border-radius:10px;background:var(--rl-theme-surface);color:var(--rl-theme-action);font-size:.8rem;font-weight:700}
 :host .stage .list-panel{padding:0;min-height:0}
 :host .stage .hx-filter-panel{position:relative;padding:14px;margin-bottom:14px;min-width:0}
 :host .stage .results-counter{padding-inline:3px}
 :host .stage .hx-run-row .hx-run-metrics{padding-top:2px}
 :host .stage .hero .stat-label{font-size:.8rem}
 :host .stage .hero .stat strong{font-size:clamp(1rem,calc(4.8 * var(--content-unit, 1vw)),1.5rem)}
 :host .stage .hero .stat:nth-child(2) strong{font-size:clamp(1rem,calc(6 * var(--content-unit, 1vw)),1.65rem);line-height:1.12}
 :host .stage .hero .stat-sub{font-size:.75rem}
 :host .stage .list-panel .list-head{min-height:44px;margin-bottom:8px}
 :host .stage .list-panel .hx-find-help>summary{top:14px;right:14px;border-radius:12px}
 :host .stage .hx-title-line .rl-screen-help>summary{border-radius:12px}
 :host .stage .list-panel .search{margin-bottom:10px}
 :host .stage .list-panel .hx-filter-group{gap:5px;margin-bottom:10px}
 :host .stage .list-panel .hx-advanced-filters{margin-bottom:10px}
 :host .stage .list-panel .hx-advanced-toggle{min-height:46px;padding:8px 10px}
 :host .stage .hx-recent-shortcut{border-radius:11px;min-height:44px;padding:6px 8px}
 :host .stage .hx-run-row .hx-run-metric:first-child .hx-run-value strong{font-size:1.2rem}
 :host .stage .hx-run-row .hx-run-metric small{white-space:normal}
 :host .stage .hx-run-row .hx-run-value{flex-wrap:wrap}
 :host .stage .hx-run-row .hx-run-value strong{white-space:normal;overflow-wrap:anywhere}
 :host .stage .hx-run-row .datebox{border-radius:10px}
 @media screen and (forced-colors:none){
 :host([data-history-theme]) .stage .hx-selection-details .focus-panel,:host([data-history-theme]) .stage .hx-selection-details .selected-footer{background:none;box-shadow:none;border:0}
 :host([data-history-theme]) .stage .hx-run-row{border-radius:15px}
 :host([data-history-theme]) .stage .hx-run-row.selected{box-shadow:inset 0 0 0 2px var(--rl-theme-selected-border)}
 :host([data-history-theme]) .stage .hx-run-row.selected .datebox{background:transparent;border-color:transparent}
 }
 @media(forced-colors:active){:host .stage .hx-selection-details{border-color:Highlight}:host .stage .hx-run-row.selected{outline:2px solid Highlight}}

 /* HISTORY-03/H2: local editorial hierarchy. The original font stack and shared controls are unchanged. */
 :host .stage .list-panel .list-head{padding-right:0;min-height:44px;margin:0 0 5px;gap:8px;flex-wrap:wrap}
 :host .stage .hx-filter-panel{padding:12px;margin-bottom:12px}
 :host .stage .list-panel .search{margin-bottom:8px;min-height:44px}
 :host .stage .list-panel .hx-filter-group{margin-bottom:8px}
 :host .stage .list-panel .hx-advanced-filters{margin-bottom:0}
 :host .stage .list-panel .hx-advanced-toggle{min-height:44px}
 :host .stage .hx-active-conditions[hidden]{display:none!important}
 :host .stage .hx-active-conditions:not([hidden]){margin-top:10px}
 :host .stage .hx-run-row{padding:12px;gap:6px 10px}
 :host .stage .hx-run-row .hx-run-metrics{padding-top:3px}
 :host .stage .hx-run-row .hx-run-value strong{overflow-wrap:normal;word-break:normal}
 :host .stage .hx-run-row .hx-run-value{column-gap:3px}
 :host .stage .hx-run-row .entry-title{line-height:1.4}
 :host .stage .hx-selection-details{padding-top:3px;gap:2px}
 :host .stage .hx-selection-details .selected-footer{padding:6px 0}
 :host .stage :is(.hx-record-extra,.hx-more-records){min-width:0;width:100%;box-sizing:border-box}
 :host .stage :is(.hx-record-extra,.hx-more-records)>summary{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:8px 12px;box-sizing:border-box;list-style:none;cursor:pointer;font-size:.875rem;font-weight:700;line-height:1.5;color:var(--rl-theme-text);background:var(--rl-theme-surface);border:1px solid var(--rl-theme-control-border);border-radius:12px}
 :host .stage :is(.hx-record-extra,.hx-more-records)>summary::-webkit-details-marker{display:none}
 :host .stage :is(.hx-record-extra,.hx-more-records)>summary:focus-visible{outline:3px solid var(--rl-theme-focus);outline-offset:2px}
 :host .stage .hx-disclosure-chevron{flex:none;color:var(--rl-theme-action);font-size:1.2em;line-height:1}
 :host .stage details[open]>summary>.hx-disclosure-chevron{transform:rotate(180deg)}
 :host .stage .hx-more-records .hx-more-hide,:host .stage .hx-more-records[open] .hx-more-show{display:none}
 :host .stage .hx-more-records[open] .hx-more-hide{display:inline}
 :host .stage .hx-more-list{display:grid;gap:10px;padding-top:10px}
 :host .stage .hx-record-extra[open] .focus-panel{padding:6px 0 0}
 @media screen and (forced-colors:none){
 :host([data-history-theme]) .stage .hx-run-row:not(.selected):not(:hover){border-color:var(--rl-v4-edge);background:var(--rl-v4-elevation),var(--rl-v4-surface);box-shadow:0 2px 6px color-mix(in srgb,var(--rl-theme-text) 5%,transparent)}
 :host([data-history-theme]) .stage .hx-run-row .hx-run-metrics{border-color:var(--rl-v4-edge)}
 :host([data-history-theme]) .stage .hx-run-row .hx-record-source{background:transparent;border-color:var(--rl-v4-edge)}
 :host([data-history-theme]) .stage .hx-filter-panel{border-color:var(--rl-v4-edge)}
 }
 @media(forced-colors:active){:host .stage :is(.hx-record-extra,.hx-more-records)>summary{border:1px solid ButtonText;color:ButtonText;background:ButtonFace}}
 /* HISTORY-04/H3: local editorial polish. */
 @media screen and (forced-colors:none){
 :host([data-history-theme]) .stage .hx-filter-panel{box-shadow:0 2px 7px color-mix(in srgb,var(--rl-v4-ink) 8%,transparent),inset 0 1px 0 var(--rl-material-rim);}
 :host([data-history-theme]) .stage .hx-run-row:not(.selected):not(:hover){box-shadow:inset 0 1px 0 var(--rl-material-rim);}
 :host([data-history-theme]) .stage .hx-selection-details{border-inline-start-width:2px;}
 }
 :host .stage .hx-selected-label{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;}
 :host .stage .hx-selected-label strong{flex:1 1 auto;}
 :host .stage .selected-footer.with-annotation{gap:7px;}
 `+buttonRoleStyles('history')+String.raw`
 :host .stage.h4-stage .workspace{display:block;max-width:900px;margin-inline:auto;min-width:0}
 :host .h4-stage .topline{margin-bottom:10px;padding:0}
 :host .h4-stage .h4-summary{padding:12px 14px;min-height:0;margin-bottom:12px;display:block}
 :host .h4-stage .h4-month{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px}
 :host .h4-stage .h4-month button{font:inherit;color:var(--rl-theme-text);min-height:44px;min-width:44px;border:0;background:transparent;border-radius:9px;display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer}
 :host .h4-stage .h4-month button[data-calendar-toggle]{flex:1;flex-wrap:wrap;font-size:1rem}
 :host .h4-stage .h4-month svg,.h4-back svg{width:19px;height:19px;flex:none}
 :host .h4-stage .h4-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 :host .h4-stage .h4-stats>div{display:grid;align-content:start;gap:5px;min-width:0}
 :host .h4-stage .h4-stats>div+div{border-inline-start:1px solid var(--rl-v4-edge);padding-inline-start:9px}
 :host .h4-stage .h4-stats small,.h4-time-note{font-size:.72rem;color:var(--rl-theme-muted);line-height:1.4}
 :host .h4-stage .h4-stats strong{font-size:1.25rem;line-height:1.2;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;letter-spacing:-.025em;color:var(--rl-theme-text)}
 :host .h4-stage .h4-stats em{font-size:.7rem;font-style:normal;letter-spacing:0}
 :host .h4-stage .h4-time-note{display:block;margin-top:8px}
 :host .h4-stage #h4-calendar:not([hidden]){margin-bottom:12px}
 :host .h4-stage #h4-calendar .section-head .month-nav{display:none}
 :host .h4-stage .h4-searchbar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center}
 :host .h4-stage .h4-searchbar .search{margin:0;min-width:0;min-height:44px;padding:0 10px;border-radius:12px}
 :host .h4-stage .h4-searchbar input{min-width:0;width:100%}
 :host .h4-stage .h4-filter-toggle,:host .h4-stage .h4-pagination button,:host .h4-stage .h4-chips button{font:inherit;font-size:.82rem;font-weight:700;min-height:44px;padding:7px 11px;border:1px solid var(--rl-theme-control-border);border-radius:10px;background:var(--rl-theme-surface);color:var(--rl-theme-text);cursor:pointer;overflow-wrap:anywhere}
 :host .h4-stage .h4-advanced:not([hidden]){padding:12px;margin-top:8px;border:1px solid var(--rl-v4-edge);border-radius:12px;background:var(--rl-theme-surface)}
 :host .h4-stage .h4-chips:not([hidden]){margin:8px 0 0}
 :host .h4-stage .h4-chips button{min-height:44px;max-width:100%}
 :host .h4-stage .results-counter{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 5px;padding:0;font-size:.83rem}
 :host .h4-stage .results-counter>strong{margin-right:auto;font-size:.95rem}
 :host .h4-stage .h4-scope-link{min-height:44px;border:0;background:transparent;color:var(--rl-theme-action);font:inherit;font-weight:700;cursor:pointer;padding:4px}
 :host .h4-stage .h4-timeline{display:grid;gap:13px;margin:0}
 :host .h4-stage .h4-day h3{margin:0 0 5px 3px;font-size:.8rem;line-height:1.4;color:var(--rl-theme-muted);font-weight:700}
 :host .h4-stage .h4-day-rows{border:1px solid var(--rl-v4-edge);border-radius:14px;background:var(--rl-theme-surface);overflow:hidden}
 :host .h4-stage .h4-entry{width:100%;min-width:0;min-height:48px;display:flex;align-items:center;gap:8px;text-align:left;padding:10px 12px;border:0;background:transparent;color:var(--rl-theme-text);font:inherit;cursor:pointer}
 :host .h4-stage .h4-entry+.h4-entry{border-top:1px solid var(--rl-v4-edge)}
 :host .h4-stage .h4-entry:hover:not(.h4-static){background:var(--rl-theme-selected)}
 :host .h4-stage .h4-entry-content{display:grid;gap:4px;flex:1;min-width:0}
 :host .h4-stage .h4-entry-meta{font-size:.73rem;line-height:1.4;color:var(--rl-theme-muted);overflow-wrap:anywhere}
 :host .h4-stage .h4-entry .entry-title{font-size:.97rem;line-height:1.4;font-weight:700;white-space:normal;overflow-wrap:anywhere;display:block}
 :host .h4-stage .h4-entry-metrics{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;font-variant-numeric:tabular-nums;min-width:0}
 :host .h4-stage .h4-distance strong{font-size:1.2rem;line-height:1.2;letter-spacing:-.025em}
 :host .h4-stage .h4-entry-metrics small{font-size:.74rem;color:var(--rl-theme-muted);overflow-wrap:anywhere;line-height:1.5}
 :host .h4-stage .h4-chevron{flex:none;color:var(--rl-theme-action)}
 :host .h4-stage .h4-chevron svg{width:18px;height:18px}
 :host .h4-stage .h4-pagination{display:grid;gap:7px;text-align:center;padding:5px 0 10px;color:var(--rl-theme-muted)}
 :host .h4-stage .h4-back{min-height:44px;display:inline-flex;align-items:center;justify-content:flex-start;gap:9px!important;width:fit-content;max-width:100%;font:inherit;color:var(--rl-theme-action);background:transparent;border:0;padding:8px 12px 8px 8px!important;cursor:pointer;font-weight:650;line-height:1.55!important;letter-spacing:.025em!important;text-align:start;white-space:normal;border-radius:10px}
 :host .h4-stage .h4-back svg{width:1.15em;height:1.15em;flex:0 0 auto}
 :host .h4-stage .h4-back span{min-width:0;line-height:1.55;letter-spacing:.025em;overflow-wrap:anywhere;white-space:normal}
 :host .h4-stage .h4-back:hover{background:var(--rl-theme-selected)}
 :host .h4-stage .h4-detail{display:grid;gap:12px;max-width:650px;margin:auto}
 :host .h4-stage .h4-detail h1{margin:0;font-size:1.5rem}
 :host .h4-stage .h4-detail-record{padding:12px 14px;background:var(--rl-v4-hero),var(--rl-theme-surface)}
 :host .h4-stage .h4-detail-record time{font-size:.85rem;color:var(--rl-theme-muted)}
 :host .h4-stage .h4-static{padding:8px 0 0;cursor:default}
 :host .h4-stage .h4-static .h4-chevron{display:none}
 :host .h4-stage .selected-footer{display:grid;gap:8px;padding:0;margin:0;border:0;background:none;box-shadow:none}
 :host .h4-stage .selected-footer button{width:100%;min-height:48px}
 :host .h4-stage .h4-detail-facts{padding:12px;border-block:1px solid var(--rl-v4-edge)}
 :host .h4-stage .h4-detail-facts h2{font-size:1rem;margin:0 0 8px}
 :host .h4-stage .h4-detail-facts .focus-panel{display:block;background:none;border:0;box-shadow:none;padding:0;min-width:0}
 :host .h4-stage .h4-detail-facts .focus-fact{white-space:pre-wrap;overflow-wrap:anywhere}
 :host .h4-stage .h4-management{padding-top:8px;border-top:1px solid var(--rl-v4-edge)}
 :host .h4-stage button:focus-visible{outline:3px solid var(--rl-theme-focus);outline-offset:-3px}
 @media(max-width:350px){:host .h4-stage .h4-stats{grid-template-columns:repeat(2,minmax(0,1fr))}:host .h4-stage .h4-stats>div:last-child{grid-column:1/-1;border-inline-start:0;border-top:1px solid var(--rl-v4-edge);padding:8px 0 0}:host .h4-stage .h4-searchbar{grid-template-columns:minmax(0,1fr)}}
 /* H5: one list surface, bounded paging and a distinct detail dashboard. */
 :host .h4-stage .h4-summary{padding:9px 12px;margin-bottom:10px}
 :host .h4-stage .h4-month{margin-bottom:4px}
 :host .h4-stage .h4-stats>div{gap:3px}
 :host .h4-stage .h4-time-note{margin-top:6px}
 :host .h4-stage .h5-sheet{border:1px solid var(--rl-v4-edge);border-radius:16px;background:var(--rl-theme-surface);overflow:hidden}
 :host .h4-stage .h4-day:not(:first-child){border-top:1px solid var(--rl-v4-edge)}
 :host .h4-stage .h4-day h3{margin:0;padding:7px 12px;background:color-mix(in srgb,var(--rl-theme-surface) 94%,var(--rl-theme-text));color:var(--rl-theme-text);font-size:.8rem;letter-spacing:.01em}
 :host .h4-stage .h4-day-rows{border:0;border-radius:0;background:transparent}
 :host .h4-stage .h4-entry{padding:9px 12px}
 :host .h4-stage .h4-entry-content{gap:3px}
 :host .h4-stage .h4-entry-metrics{gap:4px 12px}
 :host .h4-stage .h4-entry .h4-chevron{opacity:.9}
 :host .h4-stage .h5-page-controls{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center;font-variant-numeric:tabular-nums}
 :host .h4-stage .h5-page-controls button{display:flex;align-items:center;justify-content:center;gap:4px;min-width:0}
 :host .h4-stage .h5-page-controls select{font:inherit;min-height:44px;min-width:0;max-width:100%;border-radius:10px;border:1px solid var(--rl-theme-control-border);background:var(--rl-theme-surface);color:var(--rl-theme-text);padding:6px}
 :host .h4-stage .h5-page-controls button:disabled{opacity:.6;cursor:default}
 :host .h4-stage .h5-page-controls svg{width:16px;height:16px;flex:none}
 :host .h4-stage .h4-detail-record{padding:15px 14px}
 :host .h4-stage .h5-detail-meta{font-size:.8rem;color:var(--rl-theme-muted);margin:4px 0 7px}
 :host .h4-stage .h4-detail-record h2{font-size:1.12rem;line-height:1.4;margin:0 0 12px;overflow-wrap:anywhere}
 :host .h4-stage .h5-detail-metrics{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;margin:0;font-variant-numeric:tabular-nums}
 :host .h4-stage .h5-detail-metrics>div:first-child{grid-column:1/-1;border-bottom:1px solid var(--rl-v4-edge);padding-bottom:10px}
 :host .h4-stage .h5-detail-metrics dt{font-size:.75rem;color:var(--rl-theme-muted)}
 :host .h4-stage .h5-detail-metrics dd{font-weight:750;font-size:1.02rem;margin:4px 0 0;overflow-wrap:anywhere}
 :host .h4-stage .h5-detail-metrics dd strong{font-size:1.9rem;line-height:1.2;letter-spacing:-.035em}
 :host .h4-stage .h5-detail-metrics dd small{font-size:.9rem}
 :host .h4-stage .h4-detail-facts{border:1px solid var(--rl-v4-edge);border-radius:14px;background:var(--rl-theme-surface)}
 @media(max-width:350px){:host .h4-stage .h5-page-controls{grid-template-columns:1fr 1fr}:host .h4-stage .h5-page-controls select{grid-row:1;grid-column:1/-1}}
 /* H6: retain access to paging before long lists; distinguish original facts and later notes. */
 :host .h4-stage .h6-page-jump{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px 12px;color:var(--rl-theme-muted);font-size:.82rem;margin:0 0 8px}
 :host .h4-stage .h6-page-jump label{display:flex;align-items:center;gap:8px;min-width:0}
 :host .h4-stage .h6-page-jump select{font:inherit;min-height:44px;max-width:100%;border:1px solid var(--rl-theme-control-border);border-radius:10px;background:var(--rl-theme-surface);color:var(--rl-theme-text);padding:6px 9px}
 :host .h4-stage .h5-page-controls{grid-template-columns:repeat(2,minmax(0,1fr))}
 :host .h4-stage .h6-reflections{padding:2px 0 0}
 :host .h4-stage .h6-reflections .hx-focus-reflection{margin:0;padding:10px 12px;border:1px solid var(--rl-v4-edge);border-radius:12px;background:var(--rl-theme-surface);color:var(--rl-theme-text);justify-content:space-between;gap:8px}
 :host .h4-stage .h6-reflections button{min-height:44px;max-width:100%;white-space:normal;overflow-wrap:anywhere}
 :host .h4-stage .h6-memo{min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}
 :host .h4-stage .h6-memo summary{cursor:pointer;min-height:44px;display:flex;align-items:center;color:var(--rl-theme-action)}
 :host .h4-stage .h6-memo p{margin:4px 0;font-weight:500;white-space:pre-wrap}
 :host .h4-stage .h6-summary-scope{display:block;font-weight:650;margin-top:3px}
 :host .h4-stage .h6-missing{color:var(--rl-theme-muted);font-weight:650}
 :host .h4-stage .h4-detail-record time{font-variant-numeric:tabular-nums;font-weight:650}
 :host .h4-stage .h4-detail-record h2{margin-bottom:9px}
 :host .h4-stage .h4-detail-facts .focus-fact{padding-block:9px}
 @media(forced-colors:active){:host .h4-stage .h6-reflections .hx-focus-reflection{background:Canvas;color:CanvasText;border-color:ButtonText}}
 @media(forced-colors:active){:host .h4-stage .h5-sheet,:host .h4-stage .h4-day h3{background:Canvas;color:CanvasText;border-color:ButtonText}}
 @media(forced-colors:active){:host .h4-stage .h4-day-rows,:host .h4-stage .h4-entry,:host .h4-stage .h4-filter-toggle,:host .h4-stage .h4-pagination button{background:Canvas;color:CanvasText;border-color:ButtonText}:host .h4-stage button:focus-visible{outline-color:Highlight}}

 /* H8: local satin instrument surfaces; quiet record rows, no scientific meaning encoded by color. */
 :host .h4-stage .h4-stats{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:5px 12px;align-items:start}
 :host .h4-stage .h4-stats>div,:host .h4-stage .h4-stats>div+div{border:0;padding:0;gap:3px}
 :host .h4-stage .h4-stats>div:first-child{grid-row:span 2;align-self:stretch;align-content:center;border-inline-end:1px solid var(--rl-v4-edge);padding-inline-end:12px}
 :host .h4-stage .h4-stats>div:last-child{grid-column:auto;border:0;padding:0}
 :host .h4-stage .h4-stats>div:first-child strong{font-size:2.05rem;letter-spacing:-.035em;line-height:1.15}
 :host .h4-stage .h4-stats>div:not(:first-child) strong{font-size:1.08rem;line-height:1.25}
 :host .h4-stage .h4-stats>div:nth-child(2){display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 8px}
 :host .h4-stage .h4-stats>div:nth-child(2)>small:first-child{flex-basis:100%}
 :host .h4-stage .h4-month{margin-bottom:3px}
 :host .h4-stage .h4-stats .h8-rest{font-size:.69rem}
 :host .h4-stage .h4-stats>div:first-child em{font-size:.88rem}
 :host .h4-stage .h4-time-note{margin-top:7px;padding-top:5px;border-top:1px solid var(--rl-v4-edge);color:var(--rl-v4-muted)}
 :host .h4-stage .h4-stats small{color:var(--rl-v4-muted)}
 :host .h4-stage .h4-summary{padding:10px 14px 12px}
 :host .h4-stage .h4-day h3{padding:8px 12px 4px;color:var(--rl-v4-muted);background:transparent;font-size:.8rem}
 :host .h4-stage .h4-entry{padding:8px 12px 9px}
 :host .h4-stage .h4-day:not(:first-child){border-top:1px solid var(--rl-v4-edge)}
 :host .h4-stage .h4-entry+.h4-entry{border-top:1px solid color-mix(in srgb,var(--rl-v4-edge) 68%,transparent)}
 :host .h4-stage .h5-detail-metrics{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:9px 12px;align-items:center}
 :host .h4-stage .h5-detail-metrics>div:first-child{grid-column:auto;grid-row:span 2;align-self:stretch;display:grid;align-content:center;border-bottom:0;border-inline-end:1px solid var(--rl-v4-edge);padding:0 10px 0 0}
 :host .h4-stage .h5-detail-metrics dd strong{font-size:2.15rem}
 :host .h4-stage .h5-detail-metrics dd{line-height:1.3}
 :host .h4-stage .h5-detail-metrics dt{color:var(--rl-v4-muted)}
 :host .h4-stage .h6-reflections .hx-focus-reflection{gap:4px 10px}
 :host .h4-stage .h6-reflections button{background:transparent;color:var(--rl-theme-action);border:1px solid var(--rl-theme-control-border);font-weight:700}
 :host .h4-stage .h4-back{border:1px solid var(--rl-theme-control-border);background:var(--rl-v4-surface)}
 @media screen and (forced-colors:none){
 :host([data-history-theme="light"]) .h4-stage :is(.h4-summary,.h4-detail-record){background:radial-gradient(ellipse at 95% 0%,#b2c8e266,transparent 55%),linear-gradient(145deg,#f9fcff,#e0e9f4 78%);box-shadow:0 5px 16px #28425d18,inset 0 1px 0 #fff;border-color:#bccddd}
 :host([data-history-theme="dark"]) .h4-stage :is(.h4-summary,.h4-detail-record){background:radial-gradient(ellipse at 96% 0%,#93b5e13b,transparent 55%),linear-gradient(145deg,#354b64,#1c2d40 82%);box-shadow:0 6px 19px #02081155,inset 0 1px 0 #a6c2df44;border-color:#536b82}
 :host([data-history-theme]) .h4-stage :is(.h5-sheet,.h4-detail-facts,.h6-reflections .hx-focus-reflection){background:var(--rl-v4-surface)}
 :host([data-history-theme]) .h4-stage .h4-day h3{background:transparent;color:var(--rl-v4-muted)}
 :host([data-history-theme]) .h4-stage .h4-entry-meta,:host([data-history-theme]) .h4-stage .h4-entry-metrics small{color:var(--rl-v4-muted)}
 }
 @media(max-width:350px){:host .h4-stage .h4-stats,:host .h4-stage .h5-detail-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}:host .h4-stage .h4-stats>div:first-child,:host .h4-stage .h5-detail-metrics>div:first-child{grid-column:1/-1;grid-row:auto;border-inline-end:0;border-bottom:1px solid var(--rl-v4-edge);padding:0 0 8px}:host .h4-stage .h4-stats>div:last-child{grid-column:auto}}
 @media(forced-colors:active){:host .h4-stage :is(.h4-summary,.h4-detail-record,.h4-back){background:Canvas;color:CanvasText;border-color:ButtonText}}

 /* H9: space separates semantic groups; local satin reflection only on major surfaces. */
 :host .h4-stage .topline{margin-bottom:18px}
 :host .h4-stage .h4-summary{padding:16px 18px 17px;margin-bottom:22px;border-radius:20px}
 :host .h4-stage .h4-month{margin-bottom:12px;gap:8px}
 :host .h4-stage .h4-stats{gap:10px 17px}
 :host .h4-stage .h4-stats>div,:host .h4-stage .h4-stats>div+div{gap:5px}
 :host .h4-stage .h4-stats>div:first-child{padding-inline-end:14px}
 :host .h4-stage .h4-stats>div:not(:first-child) strong{font-size:1.12rem}
 :host .h4-stage .h4-stats small{font-size:.77rem;line-height:1.5}
 :host .h4-stage .h4-stats .h8-rest{font-size:.73rem}
 :host .h4-stage .h4-time-note{margin-top:13px;padding-top:10px;line-height:1.55}
 :host .h4-stage .h4-searchbar{gap:10px}
 :host .h4-stage .h4-searchbar .search,:host .h4-stage .h4-filter-toggle{min-height:48px;border-radius:12px;background:var(--rl-v4-surface)}
 :host .h4-stage .results-counter{margin:20px 0 10px;gap:10px}
 :host .h4-stage .h4-timeline{gap:16px}
 :host .h4-stage .h6-page-jump{margin:0;gap:10px 14px}
 :host .h4-stage .h5-sheet{border-radius:18px;padding:3px 0 5px}
 :host .h4-stage .h4-day:not(:first-child){margin-top:10px;border-top:1px solid var(--rl-v4-edge)}
 :host .h4-stage .h4-day h3{padding:12px 16px 5px;margin:0;font-size:.81rem;letter-spacing:.015em}
 :host .h4-stage .h4-entry{padding:13px 16px;gap:12px}
 :host .h4-stage .h4-entry-content{gap:5px}
 :host .h4-stage .h4-entry-metrics{gap:6px 12px;align-items:baseline}
 :host .h4-stage .h4-pagination{padding-top:4px;gap:12px}
 :host .h4-stage .h4-detail{gap:20px;max-width:650px}
 :host .h4-stage .h4-detail-record{padding:18px;border-radius:20px}
 :host .h4-stage .h5-detail-meta{margin:6px 0 12px;line-height:1.55}
 :host .h4-stage .h4-detail-record h2{margin-bottom:18px}
 :host .h4-stage .h5-detail-metrics{gap:12px 16px}
 :host .h4-stage .h5-detail-metrics dd{margin-top:6px}
 :host .h4-stage .h5-detail-metrics dd strong{font-size:2rem}
 :host .h4-stage .selected-footer{gap:12px}
 :host .h4-stage .selected-footer button{min-height:50px}
 :host .h4-stage .h4-detail-facts{padding:16px;border-radius:16px}
 :host .h4-stage .h4-detail-facts h2{margin-bottom:10px}
 :host .h4-stage .h4-detail-facts .focus-fact{padding-block:12px;gap:10px}
 :host .h4-stage .h4-detail-facts .h9-note{display:grid;grid-template-columns:minmax(0,1fr);gap:9px}
 :host .h4-stage .h9-note strong{font-weight:500;line-height:1.7;text-align:start;white-space:pre-wrap;overflow-wrap:anywhere}
 :host .h4-stage .h6-reflections{padding:0}
 :host .h4-stage .h6-reflections .hx-focus-reflection:has(.h9-reflection-link){padding:0;border:0;background:transparent}
 :host .h4-stage .h6-reflections .h9-reflection-link{display:flex;align-items:center;justify-content:space-between;text-align:start;gap:14px;width:100%;min-height:54px;padding:12px 16px;border-radius:14px;background:var(--rl-v4-surface)}
 :host .h4-stage .h9-reflection-link svg{width:18px;height:18px;flex:none}
 @media screen and (forced-colors:none){
 :host([data-history-theme="light"]) .h4-stage :is(.h4-summary,.h4-detail-record){background:linear-gradient(132deg,#ffffff9c 0%,#ffffff20 38%,transparent 39%),radial-gradient(ellipse at 96% 0%,#c4bde64d,transparent 55%),linear-gradient(145deg,#f5faff,#dce7f2 80%);box-shadow:0 8px 22px #28425d20,inset 0 1px 0 #fff;border-color:#b8c9da}
 :host([data-history-theme="dark"]) .h4-stage :is(.h4-summary,.h4-detail-record){background:linear-gradient(132deg,#b4c9e91a 0%,#b4c9e905 38%,transparent 39%),radial-gradient(ellipse at 96% 0%,#a3a8e533,transparent 55%),linear-gradient(145deg,#354b64,#18283d 82%);box-shadow:0 8px 24px #02081160,inset 0 1px 0 #a6c2df55;border-color:#536b82}
 }
 @media(max-width:350px){:host .h4-stage .h4-summary,:host .h4-stage .h4-detail-record{padding:14px}:host .h4-stage .h4-stats>div:first-child{padding:0 0 10px}:host .h4-stage .h4-entry{padding:12px}:host .h4-stage .h4-detail-facts{padding:14px}}

 /* H10: an index rather than a dashboard. Comparable metrics, readable metadata, independent action hierarchy. */
 :host .h4-stage .topline{margin-bottom:14px}
 :host .h4-stage .h4-summary{padding:14px 16px;margin-bottom:18px;border-radius:18px}
 :host .h4-stage .h4-month{margin-bottom:5px}
 :host .h4-stage .h10-scope{font-size:.8125rem;line-height:1.5;color:var(--rl-theme-muted);margin:0 0 12px;text-align:center}
 :host .h4-stage .h4-stats,:host .h4-stage .h5-detail-metrics{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px;align-items:start}
 :host .h4-stage .h4-stats>div,:host .h4-stage .h4-stats>div+div,:host .h4-stage .h4-stats>div:first-child,:host .h4-stage .h4-stats>div:nth-child(2),:host .h4-stage .h4-stats>div:last-child{display:grid;grid-column:auto;grid-row:auto;align-content:start;align-self:start;border:0;padding:0;gap:4px}
 :host .h4-stage .h4-stats>div+div{border-inline-start:1px solid var(--rl-v4-edge);padding-inline-start:10px}
 :host .h4-stage .h4-stats>div:first-child strong,:host .h4-stage .h4-stats>div:not(:first-child) strong{font-size:1.22rem;line-height:1.3;letter-spacing:-.025em;overflow-wrap:anywhere}
 :host .h4-stage .h4-stats small,:host .h4-stage .h4-stats .h8-rest,:host .h4-stage .h4-time-note{font-size:.8125rem;line-height:1.5}
 :host .h4-stage .h4-time-note{margin-top:10px;padding-top:8px}
 :host .h4-stage .results-counter{margin:16px 0 8px}
 :host .h4-stage .h5-sheet{padding:0;border:0;background:transparent!important;box-shadow:none}
 :host .h4-stage .h4-day:not(:first-child){margin-top:18px;border:0}
 :host .h4-stage .h4-day h3{padding:0 4px 8px;font-size:.94rem;font-weight:750;line-height:1.5;color:var(--rl-theme-text)}
 :host .h4-stage .h4-day-rows{border:1px solid var(--rl-v4-edge);border-radius:14px;background:var(--rl-v4-surface);overflow:hidden}
 :host .h4-stage .h4-entry{padding:12px 14px;gap:10px}
 :host .h4-stage .h4-rest{min-height:56px;padding-block:8px}
 :host .h4-stage .h4-entry-meta,:host .h4-stage .h4-entry-metrics small{font-size:.8125rem;line-height:1.55}
 :host .h4-stage .h10-clock{font-weight:750;font-variant-numeric:tabular-nums;color:var(--rl-theme-text)}
 :host .h4-stage .h4-entry-metrics{display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);align-items:baseline;gap:8px}
 :host .h4-stage .h4-entry .entry-title{font-size:1rem}
 :host .h4-stage .h4-entry .h4-distance{white-space:nowrap}
 :host .h4-stage .h10-selected{font-size:.75rem;font-weight:700;border:1px solid currentColor;border-radius:6px;padding:3px;overflow-wrap:anywhere}
 :host .h4-stage .h4-entry[aria-pressed=true]{outline:2px solid var(--rl-theme-action);outline-offset:-3px}
 :host .h4-stage .h4-pagination{padding:8px 0 0}
 :host .h4-stage .h4-detail{max-width:780px;gap:18px}
 :host .h4-stage .h4-detail-record{padding:16px 18px;border-radius:18px}
 :host .h4-stage .h5-detail-meta{margin:3px 0 8px}
 :host .h4-stage .h4-detail-record h2{margin-bottom:15px}
 :host .h4-stage .h5-detail-metrics>div:first-child,:host .h4-stage .h5-detail-metrics>div:not(:first-child){grid-column:auto;grid-row:auto;border:0;padding:0;align-self:start}
 :host .h4-stage .h5-detail-metrics>div+div{border-inline-start:1px solid var(--rl-v4-edge);padding-inline-start:9px}
 :host .h4-stage .h5-detail-metrics dt{font-size:.8125rem;line-height:1.5}
 :host .h4-stage .h5-detail-metrics dd,:host .h4-stage .h5-detail-metrics dd strong{font-size:1.23rem;line-height:1.35;overflow-wrap:anywhere}
 :host .h4-stage .selected-footer .h10-action{display:grid;justify-items:center;align-content:center;gap:4px;padding:11px 9px;min-height:66px;text-align:center}
 :host .h4-stage .selected-footer .h10-action>span:first-child{padding:0}
 :host .h4-stage .h10-action small{font-size:.8125rem;line-height:1.4;font-weight:500;white-space:normal;color:inherit}
 :host .h4-stage .h10-report-status{font-size:.875rem;line-height:1.55;color:var(--rl-theme-muted);margin:-7px 0 0;padding:0 3px}
 :host .h4-stage .h4-detail-facts{padding:14px 16px}
 :host .h4-stage .h6-reflections .h9-reflection-link{margin:0;min-height:52px}
 @media screen and (forced-colors:none){
 :host([data-history-theme="light"]) .h4-stage .h4-summary{background:radial-gradient(ellipse at 85% 0%,#fff9,transparent 68%),radial-gradient(ellipse at 100% 10%,#c4bde640,transparent 55%),linear-gradient(145deg,#f2f7fc,#d7e3ef);box-shadow:0 6px 18px #28425d20,inset 0 1px 0 #fff;border-color:#b8c9da}
 :host([data-history-theme="dark"]) .h4-stage .h4-summary{background:radial-gradient(ellipse at 85% 0%,#a6b9db38,transparent 68%),radial-gradient(ellipse at 100% 8%,#a3a8e52a,transparent 55%),linear-gradient(145deg,#354b64,#18283d);box-shadow:0 6px 18px #02081150,inset 0 1px 0 #a6c2df55;border-color:#536b82}
 :host([data-history-theme="light"]) .h4-stage .h4-detail-record{background:radial-gradient(ellipse at 0% 0%,#fff9,transparent 65%),linear-gradient(165deg,#f5f9fd,#e0e9f2);box-shadow:0 4px 14px #28425d15,inset 0 1px 0 #fff}
 :host([data-history-theme="dark"]) .h4-stage .h4-detail-record{background:radial-gradient(ellipse at 0% 0%,#92b5d227,transparent 65%),linear-gradient(165deg,#2d4057,#1b2c41);box-shadow:0 4px 14px #02081140,inset 0 1px 0 #a6c2df33}
 }
 @media(min-width:801px){:host .h4-stage .h4-entry-content{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:baseline;column-gap:22px}:host .h4-stage .h4-entry-meta{grid-column:1/-1}:host .h4-stage .h4-entry-metrics{grid-column:2;grid-row:2}:host .h4-stage .h4-stats>div:first-child strong,:host .h4-stage .h4-stats>div:not(:first-child) strong{font-size:1.65rem}}
 @media(max-width:350px){:host .h4-stage .h4-stats,:host .h4-stage .h5-detail-metrics{grid-template-columns:repeat(auto-fit,minmax(min(6.2rem,100%),1fr))}:host .h4-stage .h4-stats>div+div,:host .h4-stage .h5-detail-metrics>div+div{border:0;padding:0}:host .h4-stage .h4-entry-metrics{display:flex;flex-wrap:wrap}:host .h4-stage .h4-entry .h4-distance{white-space:normal}}
 :host .h4-stage .topline{margin-bottom:10px}
 :host .h4-stage .h4-summary{margin-bottom:16px}
 :host .h4-stage .h10-scope{margin-bottom:10px}
 :host .h4-stage .results-counter{margin-top:10px}
 :host .h4-stage .h4-pagination:empty{display:none}
 :host([data-history-theme]) .h4-stage .h4-day h3{color:var(--rl-theme-text)}
 :host([data-history-theme]) .h4-stage .h4-searchbar .search{background:var(--rl-v4-surface);border-color:var(--rl-theme-control-border)}
 :host .h4-stage .h4-detail-record time,:host .h4-stage .h5-detail-meta{font-size:.875rem;line-height:1.5}
 /* H11: role-based surfaces, summary disclosure, readable action groups. */
 :host .h4-stage .h11-time-short{font-size:.8125rem;line-height:1.5;color:var(--rl-theme-muted);margin:10px 0 0}
 :host .h4-stage .h11-summary-foot{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:6px 14px;margin-top:10px;padding-top:4px;border-top:1px solid var(--rl-v4-edge);font-size:.875rem;color:var(--rl-theme-muted)}
 :host .h4-stage .h11-rest{font-weight:650;line-height:1.5}
 :host .h4-stage .h11-time-info{flex:1 1 8rem;min-width:0;text-align:end}
 :host .h4-stage .h11-time-info summary{cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:flex-end;gap:6px;font-size:.8125rem;font-weight:650;color:var(--rl-theme-text);list-style:none;line-height:1.5;overflow-wrap:anywhere}
 :host .h4-stage .h11-time-info summary::-webkit-details-marker{display:none}
 :host .h4-stage .h11-time-info summary::after{content:'⌄';font-size:1rem}
 :host .h4-stage .h11-time-info[open]{flex-basis:100%;text-align:start}
 :host .h4-stage .h11-time-info[open] summary{justify-content:flex-start}
 :host .h4-stage .h11-time-info[open] summary::after{content:'⌃'}
 :host .h4-stage .h11-time-info .h4-time-note{margin:0 0 5px;line-height:1.6;font-size:.8125rem}
 :host .h4-stage .h11-partial{margin:6px 0 0;font-size:.8125rem;color:var(--rl-theme-text)}
 :host .h4-stage .h4-day-rows{box-shadow:none;border-color:var(--rl-v4-edge)}
 :host .h4-stage .h4-entry-content{gap:6px}
 :host .h4-stage .h4-entry-metrics>small{line-height:1.55;white-space:normal}
 :host .h4-stage .h4-entry .entry-title{font-size:1rem;font-weight:700;line-height:1.45}
 :host .h4-stage .h4-detail-record h2{margin-bottom:16px;line-height:1.4}
 :host .h4-stage .h5-detail-metrics dd,:host .h4-stage .h5-detail-metrics dd strong{font-size:1.3rem;font-weight:750;line-height:1.35}
 :host([data-history-theme]) .h4-stage .selected-footer.with-annotation{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(10rem,100%),1fr));align-items:start;gap:12px;background:none;box-shadow:none;border:0;padding:0}
 :host .h4-stage .selected-footer.with-annotation>.h11-action-group{grid-column:auto;width:100%}
 :host .h4-stage .selected-footer .h11-action-group{display:grid;align-content:start;gap:8px;min-width:0;text-align:center}
 :host .h4-stage .selected-footer .h11-action-group>button.h10-action{--rl-control-height:var(--rl-control-primary-height,52px);width:100%;padding:10px 12px;display:flex;align-items:center;justify-content:center;line-height:1.45}
 /* C9.1: legacy selected-footer rules hide nested spans; retain the label and arrow. */
 :host .h4-stage .selected-footer .h11-action-group>[data-open-record]{gap:6px}
 :host .h4-stage .selected-footer .h11-action-group>[data-open-record]>span{display:inline-block;color:inherit;font-size:inherit;position:static;padding:0}
 :host .h4-stage .selected-footer .h11-action-group>[data-open-record]>span:first-child{min-width:0;overflow-wrap:anywhere}
 :host .h4-stage .selected-footer .h11-action-group>[data-open-record]>.og-inline-direction{flex:none;line-height:1}
@media screen and (forced-colors:none) and (prefers-contrast:no-preference){
 :host([data-history-theme="light"]) .h4-stage .selected-footer .h11-action-group>[data-open-record]:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled){background:linear-gradient(155deg,#e5f2ff,#b6d2ed 58%,#8eafd4)!important;color:#233e60!important;-webkit-text-fill-color:currentColor!important;border-color:#5e81a9!important;box-shadow:0 3px 9px #142c3a26,inset 0 1px 0 #ffffff44!important;}
 :host([data-history-theme="dark"]) .h4-stage .selected-footer .h11-action-group>[data-open-record]:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled){background:linear-gradient(155deg,#233a59,#31547a 58%,#3b648b)!important;color:#f3f9ff!important;-webkit-text-fill-color:currentColor!important;border-color:#87afd3!important;box-shadow:0 3px 9px #142c3a26,inset 0 1px 0 #ffffff44!important;}
}
 :host .h4-stage .h11-action-group>small{font-size:.8125rem;color:var(--rl-theme-muted);line-height:1.5;margin:0;padding:0 2px;overflow-wrap:anywhere}
 :host .h4-stage .h11-reflection-heading{font-size:1rem;line-height:1.5;margin:0 0 10px 2px;color:var(--rl-theme-text)}
 :host .h4-stage .h6-reflections .hx-focus-reflection{box-shadow:none}
 @media(max-width:350px){:host .h4-stage .selected-footer.with-annotation{grid-template-columns:minmax(0,1fr)}:host .h4-stage .h5-detail-metrics dd,:host .h4-stage .h5-detail-metrics dd strong{font-size:1.2rem}}
 @media(forced-colors:active){:host .h4-stage .h4-entry[aria-pressed=true]{outline-color:Highlight}:host .h4-stage .h10-selected{border-color:ButtonText}}
 @media screen {
 :host .h4-stage .h4-stats{grid-template-columns:repeat(auto-fit,minmax(min(100%,5.9rem),1fr))!important;row-gap:14px}
 :host .h4-stage .h4-stats>div{min-width:0}
 :host .h4-stage .h4-stats strong{font-variant-numeric:tabular-nums}
 :host .h4-stage :is(.h4-summary,.h4-entry-content){container-type:inline-size}
 @container (max-width:16rem){
  :host .h4-stage .h4-entry .h4-entry-metrics{display:flex!important;flex-direction:column;align-items:flex-start;gap:4px}
  :host .h4-stage .h4-entry .h4-entry-metrics>small{width:100%;overflow-wrap:anywhere}
 }
 @container (max-width:19.6rem){
 :host .h4-stage .h4-stats>div:last-child{grid-column:1/-1!important;border-inline:0!important;padding-inline:0!important}
 :host .h4-stage .h4-stats>div+div{border-inline:0!important;padding-inline:0!important}
 }
 }
 /* RC23 H-01/H-02: a date group owns the full perimeter. Its rows must
    never paint over the perimeter or depend on ancestor clipping for rounding.
    Preserve the existing date grouping and detail navigation. */
 :host([data-history-theme]) .h4-stage .h5-sheet{overflow:visible}
 :host([data-history-theme]) .h4-stage .h4-day-rows{position:relative;isolation:isolate;border:1px solid var(--history-card-edge,var(--rl-v4-edge));border-radius:14px;overflow:visible;background:var(--history-card-fill,var(--rl-v4-surface));box-shadow:none}
 :host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry{border:0;border-radius:0;background:transparent;background-clip:padding-box;box-shadow:none;color:var(--rl-theme-text);-webkit-tap-highlight-color:transparent}
 :host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry:first-child{border-start-start-radius:13px;border-start-end-radius:13px}
 :host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry:last-child{border-end-start-radius:13px;border-end-end-radius:13px}
 :host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry+.h4-entry{border-top:1px solid var(--history-card-divider,var(--rl-v4-edge))}
 :host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry:hover:not(.h4-static){background:transparent}
 :host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry:active{background:var(--history-card-active,var(--rl-theme-selected))}
 :host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry[aria-pressed=true]{background:var(--history-card-active,var(--rl-theme-selected));outline:2px solid var(--rl-theme-action);outline-offset:-3px}
 :host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry:focus-visible{outline:3px solid var(--rl-theme-focus);outline-offset:-3px}
 @media(hover:hover) and (pointer:fine){:host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry:hover:not(.h4-static){background:var(--history-card-active,var(--rl-theme-selected))}}
 @media screen and (forced-colors:none){
 :host([data-history-theme="light"]){--history-card-fill:#f9fcff;--history-card-edge:#748996;--history-card-divider:#a7b7c2;--history-card-active:#e2eff4}
 :host([data-history-theme="dark"]){--history-card-fill:#2a4052;--history-card-edge:#78909e;--history-card-divider:#627b8c;--history-card-active:#345466}
 }
 @media(forced-colors:active){:host([data-history-theme]) .h4-stage .h4-day-rows{border-color:ButtonText;background:Canvas}:host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry+.h4-entry{border-top-color:ButtonText}:host([data-history-theme]) .h4-stage .h4-day-rows>.h4-entry:focus-visible{outline-color:Highlight}}
`;

 const themeRoot=host.ownerDocument.documentElement;
 host._historyThemeObserver?.disconnect();
 const syncTheme=()=>{host.dataset.historyTheme=themeRoot.dataset.appTheme==='light'?'light':'dark';};
 syncTheme();
 const themeObserver=new MutationObserver(()=>{if(!host.isConnected){themeObserver.disconnect();return;}syncTheme();});
 themeObserver.observe(themeRoot,{attributes:true,attributeFilter:['data-app-theme']});
 host._historyThemeObserver=themeObserver;
 const safeRecords=connected===true?normalizeRecords(records):[];
 const context={connected:connected===true,gpsReadFailed,onOpen,onAnnotate,onDeleteGps,onOpenReflection,reflectionData,reportLanguage};
 const railKeys=HISTORY_RAILS.map(()=>({}));
 let reportToken=0;
 const draw=()=>{
  ui.pageIndex=Math.max(0,Math.min(Math.max(0,Math.ceil(filterRecords(safeRecords,ui).length/12)-1),Number.isInteger(ui.pageIndex)?ui.pageIndex:0));
  disposeHistoryRails(root);
  root.querySelector('#hx-view').innerHTML=renderHistory(ui,safeRecords,context);
  const detailVisible=!!root.querySelector('[data-history-detail]');if(!detailVisible)ui.selectedId=null;
  const token=++reportToken, status=root.querySelector('[data-h10-report-status]'),choice=lookupRecord(safeRecords,ui.selectedId);
  if(status&&choice){const en=reportLanguage==='en';const label=v=>{status.textContent=v;};
   if(typeof readLaterReports!=='function')label(en?'Later reports: unavailable':'後日の申告：確認不可');
   else Promise.resolve().then(()=>readLaterReports({sourceType:choice.sourceType,recordId:choice.id})).then(v=>{
    if(token!==reportToken||!host.isConnected||!status.isConnected)return;
    const count=Number.isInteger(v?.active)?v.active:0;
    label(v?.complete?(count?(en?`Later reports: ${count} saved fields`:`後日申告：${count}項目保存済み`):(en?'Later reports: none currently saved':'後日の申告：現在の保存なし')):(count?(en?`Later reports: ${count} saved fields · some unavailable`:`後日の申告：${count}項目保存済み・一部確認不可`):(en?'Later reports: unable to check all fields':'後日の申告：確認不可（一部または全項目）')));
   }).catch(()=>{if(token===reportToken&&status.isConnected)label(en?'Later reports: unavailable':'後日の申告：確認不可');});
  }
  if(typeof onDetailChange==='function')onDetailChange(detailVisible);
  HISTORY_RAILS.forEach(([group,selector],i)=>bindViewSwitch(root.querySelector(group),{selector,scopeKey:railKeys[i],styleRoot:root,useSurfaceElement:true,allow:()=>host.isConnected}));
 };
 host._historyEvents?.abort();const events=new AbortController();host._historyEvents=events;
 root.addEventListener('click',event=>{
  const target=event.target.closest('button');if(!target)return;const d=target.dataset;
  const y=window.scrollY;
  if('selectId'in d){const choice=lookupRecord(filterRecords(safeRecords,ui),d.selectId);if(!choice)return;ui.listScroll=y;ui.selectedId=choice.id;draw();window.scrollTo(0,0);root.querySelector('[data-detail-heading]')?.focus({preventScroll:true});return;}
  if('detailBack'in d){const id=ui.selectedId;const index=filterRecords(safeRecords,ui).findIndex(r=>r.id===id);if(index>=0)ui.pageIndex=Math.floor(index/12);ui.selectedId=null;draw();window.scrollTo(0,ui.listScroll||0);[...root.querySelectorAll('[data-select-id]')].find(x=>x.dataset.selectId===id)?.focus({preventScroll:true});return;}
  const choice=lookupRecord(filterRecords(safeRecords,ui),ui.selectedId);
  if('openRecord'in d){if(choice?.type==='run'&&typeof onOpen==='function')onOpen(choice.id,choice.sourceType);return;}
  if('annotateRecord'in d){if(choice?.type==='run'&&typeof onAnnotate==='function')onAnnotate(choice.id,choice.sourceType);return;}
  if('deleteGpsRecord'in d){if(choice?.type==='run'&&choice.sourceType==='GPS_V2'&&typeof onDeleteGps==='function')onDeleteGps(choice.id);return;}
  if('openReflections'in d){const scope=choice?.sourceType==='MANUAL'&&choice.type==='run'?linkedReflectionNotes(reflectionData,choice.id):null;if(scope?.status==='ready'&&scope.notes.length>0&&typeof onOpenReflection==='function')onOpenReflection(choice.id,'MANUAL');return;}
  if('historyMore'in d||'historyPrev'in d){const max=Math.max(0,Math.ceil(filterRecords(safeRecords,ui).length/12)-1);ui.pageIndex=Math.max(0,Math.min(max,(Number(ui.pageIndex)||0)+('historyMore'in d?1:-1)));draw();const first=root.querySelector('[data-select-id]');first?.focus({preventScroll:true});root.querySelector('.timeline')?.scrollIntoView({block:'start',behavior:'instant'});return;}
  let reset=true;
  if('calendarToggle'in d){ui.calendarOpen=!ui.calendarOpen;reset=false;}
  else if('month'in d){ui.month=d.month==='0'?todayMonth():monthShift(ui.month,Number(d.month));ui.day=null;ui.allMonths=false;}
  else if('day'in d){const day=Number(d.day);ui.day=ui.day===day?null:day;ui.allMonths=false;ui.calendarOpen=false;}
  else if('clearDay'in d){ui.day=null;}
  else if('historyAdvanced'in d){ui.advancedOpen=!ui.advancedOpen;reset=false;}
  else if('recordKind'in d){ui.type=d.recordKind;}
  else if('recordSource'in d){if(!['all','MANUAL','GPS_V2'].includes(d.recordSource))return;ui.source=d.recordSource;}
  else if('clearFilter'in d){if(d.clearFilter==='day')ui.day=null;else if(d.clearFilter==='query')ui.query='';else if(d.clearFilter==='source')ui.source='all';else if(d.clearFilter==='type')ui.type='all';else return;}
  else if('resetFilters'in d){ui.day=null;ui.type='all';ui.source='all';ui.query='';}
  else if('historyScope'in d){ui.allMonths=d.historyScope==='all';ui.day=null;}
  else if('jumpMonth'in d){if(!safeRecords.some(r=>r.date.startsWith(d.jumpMonth)))return;ui.month=d.jumpMonth;ui.day=null;ui.type='all';ui.source='all';ui.query='';ui.allMonths=false;}
  else return;
  if(reset){ui.visibleCount=12;ui.pageIndex=0;ui.selectedId=null;}
  draw();window.scrollTo(0,y);
  const key=Object.keys(d)[0],attr=key?.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());const next=attr?[...root.querySelectorAll('button[data-'+attr+']')].find(b=>b.dataset[key]===d[key]):null;(next||root.querySelector('#hx-search'))?.focus({preventScroll:true});
 },{signal:events.signal});
 root.addEventListener('change',event=>{if(!event.target.matches('[data-history-page]'))return;const index=Number(event.target.value);if(!Number.isInteger(index)||index<0||index>=Math.ceil(filterRecords(safeRecords,ui).length/12))return;ui.pageIndex=index;draw();root.querySelector('[data-history-page]')?.focus({preventScroll:true});root.querySelector('.timeline')?.scrollIntoView({block:'start',behavior:'instant'});},{signal:events.signal});
 root.addEventListener('input',event=>{
  if(event.target.id!=='hx-search')return;ui.query=event.target.value;ui.visibleCount=12;ui.pageIndex=0;ui.selectedId=null;
  const panel=root.querySelector('.list-panel');if(!panel)return;const template=document.createElement('template');template.innerHTML=list(ui,safeRecords,context.connected,typeof context.onOpen==='function',typeof context.onAnnotate==='function',typeof context.onDeleteGps==='function',context);
  for(const selector of ['.h4-filter-toggle','.hx-active-conditions','.results-counter','.timeline']){const a=panel.querySelector(selector),b=template.content.querySelector(selector);if(a&&b)a.replaceWith(b);}
 },{signal:events.signal});
 draw();
}
