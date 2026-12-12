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
export function createHistoryUi(){return {month:todayMonth(),day:null,type:'all',source:'all',query:'',allMonths:false,selectedId:null,advancedOpen:false,calendarOpen:null};}
export function filterRecords(records,ui){return records.filter(r=>(ui.allMonths===true||r.date.startsWith(ui.month))&&(ui.day===null||Number(r.date.slice(-2))===ui.day)&&(ui.type==='all'||r.type===ui.type)&&(ui.source==='all'||!ui.source||r.sourceType===ui.source)&&(!ui.query||[r.courseName,r.memo,r.shoeName,r.date].some(s=>s.toLocaleLowerCase('ja').includes(ui.query.toLocaleLowerCase('ja')))));}
function hero(ui,records,connected){const month=records.filter(r=>r.date.startsWith(ui.month)),runs=month.filter(r=>r.type==='run');const distance=runs.reduce((a,r)=>a+(r.distanceKm??0),0),seconds=runs.reduce((a,r)=>a+(r.durationSeconds??0),0);const monthTitle=`${Number(ui.month.slice(0,4))}年${Number(ui.month.slice(5,7))}月の記録`;
 return `<section class="surface hero" aria-label="月間実績"><svg class="ridge" viewBox="0 0 600 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#1f7391" opacity=".22" d="M0 135L89 75 153 128 247 42 314 126 405 51 467 114 525 57 600 125V180H0Z"/><path fill="#2e91a1" opacity=".23" d="M0 175L105 119 181 153 285 93 361 147 449 115 528 138 600 99V180H0Z"/></svg><div class="hero-main"><div class="hero-row"><div class="hero-title"><strong>${monthTitle}</strong></div></div><div class="stats"><div class="stat"><div class="stat-label">${ico('run')} 運動回数</div><strong>${connected?runs.length:'—'}${connected?'<em>回</em>':''}</strong><div class="stat-sub">${connected?`休養 ${month.length-runs.length}日`:'保存履歴を確認できません'}</div></div><div class="stat"><div class="stat-label">${ico('route')} 運動距離</div><strong>${connected?distance.toFixed(1):'—'}${connected?'<em>km</em>':''}</strong><div class="stat-sub">${connected?'この月の合計':'保存履歴を確認できません'}</div></div><div class="stat"><div class="stat-label">${ico('clock')} 運動時間</div><strong>${connected?formattedSeconds(seconds):'—'}</strong><div class="stat-sub">${connected?'この月の合計':'保存履歴を確認できません'}</div></div></div></div></section>`;
}
function calendar(ui,records){const [y,m]=ui.month.split('-').map(Number),start=new Date(Date.UTC(y,m-1,1)).getUTCDay(),limit=new Date(Date.UTC(y,m,0)).getUTCDate();const monthRecords=records.filter(r=>r.date.startsWith(ui.month));const days=Array.from({length:start+limit},(_,i)=>{const n=i-start+1;if(n<1)return '<span class="day-empty"></span>';const date=ui.month+'-'+String(n).padStart(2,'0');const entries=monthRecords.filter(r=>r.date===date),isRun=entries.some(r=>r.type==='run'),isRest=entries.some(r=>r.type==='rest');const now=new Date(),isToday=y===now.getFullYear()&&m===now.getMonth()+1&&n===now.getDate();return `<button type="button" data-day="${n}" class="${entries.length?'has-record':''} ${isRest&&!isRun?'has-rest':''} ${ui.day===n?'selected':''} ${isToday?'today':''}" aria-label="${n}日、${entries.length}件" aria-pressed="${ui.day===n}">${n}</button>`;});
return `<section class="surface calendar-panel" aria-label="記録カレンダー"><div class="section-head"><h2>カレンダー</h2><div class="month-nav"><button class="round-btn" data-month="-1" aria-label="前の月">${ico('back')}</button><strong>${y}年${m}月</strong><button class="round-btn" data-month="1" aria-label="次の月">${ico('arrow')}</button></div></div><div class="week-grid">${['日','月','火','水','木','金','土'].map(x=>`<span>${x}</span>`).join('')}</div><div class="day-grid">${days.join('')}</div><div class="legend"><span><i></i>運動記録</span><span><i class="rest"></i>休養記録</span></div><div class="calendar-footer"><span>${ui.day?`${ui.day}日を選択中`:'日付を選ぶと一覧を絞れます'}</span>${ui.day?'<button type="button" class="link-button" data-clear-day>解除</button>':'<button type="button" class="link-button" data-month="0">今月へ</button>'}</div></section>`;}
// one date, followed by activity/source, course and three independent metrics.
const row=(r,selected,allMonths=false,showYear=false,english=false)=>{
 const t=(ja,en)=>english?en:ja,run=r.type==='run',p=dateParts(r.date),day=english?['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(Date.UTC(p.y,p.m-1,p.d)).getUTCDay()]:weekday(r.date)+'曜日';
 const date=allMonths?(showYear?p.y+'/':'')+p.m+'/'+p.d:t(p.d+'日',String(p.d));
 const activity=run?(english?({RUNNING:'Running',JOGGING:'Jogging',WALK:'Walking',RUN_WALK:'Run/walk'})[r.activityGait]||'Unknown activity':activityName(r)):t('休養','Rest');
 const source=r.sourceType==='GPS_V2'?t('GPS計測','GPS'):t('手入力','Manual');
 const metric=(label,value,unit='')=>'<span class="hx-run-metric"><small>'+label+'</small><span class="hx-run-value"><strong>'+escapeHtml(value)+'</strong>'+(unit?'<em>'+unit+'</em>':'')+'</span></span>';
 return `<button class="entry hx-run-row ${selected===r.id?'selected':''}" type="button" data-inquiry-localized lang="${english?'en':'ja'}" data-select-id="${escapeHtml(r.id)}" aria-pressed="${selected===r.id}"><span class="hx-run-head"><time class="datebox" datetime="${r.date}" aria-label="${r.date}"><strong>${date}</strong><span>${day}</span></time><span class="entry-main"><span class="entry-type"><i class="type-dot ${run?'':'rest'}"></i><span>${activity}</span><span class="hx-record-source" data-source-label="${r.sourceType}">${source}</span>${r.time?'<span>'+escapeHtml(r.time)+' '+t('開始','start')+'</span>':''}</span><strong class="entry-title" ${run&&r.courseName?'data-user-authored':''}>${run?escapeHtml(r.courseName||t('走行記録','Run record')):t('休養日の記録','Rest day record')}</strong></span></span><span class="entry-side">${ico('arrow')}</span>${run?'<span class="hx-run-metrics">'+metric(t('距離','Distance'),distanceText(r.distanceKm),'km')+metric(r.sourceType==='GPS_V2'?t('測定中の時間','Active time'):t('経過時間','Elapsed'),formattedSeconds(r.durationSeconds))+metric(t('平均ペース','Avg pace'),pace(r),'/km')+'</span>':'<span class="entry-caption">'+t('その日の状態を記録','Daily condition recorded')+'</span>'}</button>`;
};
function focusCard(ui,records,connected,options={}){const selected=lookupRecord(filterRecords(records,ui),ui.selectedId);const english=options.reportLanguage==='en';const t=(ja,en)=>english?en:ja;const linked=selected?.type==='run'&&selected.sourceType==='MANUAL'&&connected?linkedReflectionNotes(options.reflectionData,selected.id):null;
 const reflection=linked?(linked.status==='unavailable'?'<div class="hx-focus-reflection" role="status">'+t('探究メモ：確認不可','Reflection notes: unavailable')+'</div>':linked.status==='ready'?'<div class="hx-focus-reflection" data-history-reflection-count><strong><span>'+t('探究メモ','Reflection notes')+'</span>（'+linked.notes.length+'）</strong>'+(linked.notes.length&&typeof options.onOpenReflection==='function'?'<button type="button" data-open-reflections>'+t('この走行のメモを確認・修正','View or edit notes for this run')+'</button>':'')+'</div>':''):'';
 return `<aside class="surface focus-panel" data-history-selected="${Boolean(selected)}" aria-label="選択した記録の補足情報"><div class="focus-fact"><span>シューズ</span><strong data-user-authored>${selected?escapeHtml(selected.shoeName||'—'):'—'}</strong></div><div class="focus-fact"><span>本人のメモ</span><strong data-user-authored>${selected?escapeHtml(selected.memo||'—'): '—'}</strong></div><div class="focus-id">${selected?'':connected?'記録を選ぶと詳細を確認できます':'この画面では保存履歴を確認できません'}</div>${reflection}</aside>`;}
function list(ui,records,connected,canOpen,canAnnotate=false,canDeleteGps=false,options={}){
 const rows=filterRecords(records,ui),selected=lookupRecord(rows,ui.selectedId);
 const monthRows=records.filter(r=>r.date.startsWith(ui.month));
 const anotherMonth=records.find(r=>!r.date.startsWith(ui.month));
 const targetMonth=anotherMonth?.date.slice(0,7)||'';
 const allMonths=ui.allMonths===true;
 const total=records.length;
 let emptyText='';
 if(!connected){
  emptyText='<strong>保存した履歴をこの画面では確認できません</strong><p>未保存の入力内容やサンプル記録は履歴として表示しません。</p>';
 }else if(!total){
  emptyText='<strong>保存した記録はまだありません</strong><p>走行や休養日を記録すると、ここから確認できます。</p>';
 }else if(!monthRows.length&&!allMonths){
  emptyText='<strong>この月の記録はありません</strong><p>別の月に保存済みの記録があります。</p><button type="button" class="hx-empty-action" data-history-scope="all">全期間の記録を見る</button>'+
   (targetMonth?'<button type="button" class="hx-empty-secondary" data-jump-month="'+escapeHtml(targetMonth)+'">'+escapeHtml(humanDate(anotherMonth.date).replace(/\d+日$/,''))+'の記録を見る</button>':'');
 }else{
  emptyText='<strong>'+ (allMonths?'全期間で一致する記録はありません':'この条件の記録はありません')+'</strong><p>検索語・日付・種類を変更してください。</p><button type="button" class="hx-empty-secondary" data-reset-filters>条件を解除する</button>';
  if(!allMonths&&anotherMonth)emptyText+='<button type="button" class="hx-empty-action" data-history-scope="all">全期間の記録を見る</button>';
 }
 const hint=allMonths?'全期間で検索中（月間集計は表示月のみ）':'この月の記録を検索中';
 const advancedCount=Number((ui.source||'all')!=='all')+Number(ui.type!=='all');
 const selectedDate=ui.day===null?'':ui.month+'-'+String(ui.day).padStart(2,'0');
 const activeTerms=[
  '<span>'+(allMonths?'全期間を表示':'この月を表示')+'</span>',
  selectedDate?'<span>日付 <time datetime="'+selectedDate+'">'+selectedDate+'</time></span>':'',
  ui.query?'<span>検索語 <b data-user-authored>'+escapeHtml(ui.query)+'</b></span>':'',
  ui.source==='MANUAL'?'<span>手入力のみ</span>':ui.source==='GPS_V2'?'<span>GPSのみ</span>':'',
  ui.type==='run'?'<span>走行のみ</span>':ui.type==='rest'?'<span>休養のみ</span>':''
 ].filter(Boolean).join('');
 return `<section class="list-panel"><div class="surface hx-filter-panel"><div class="list-head"><div><h2>記録を探す</h2></div>${connected&&total>0&&!allMonths?'<button type="button" class="hx-recent-shortcut" data-history-recent>最近の記録を見る</button>':''}</div>
 <details class="hx-find-help"><summary aria-label="検索条件の説明">？</summary><div class="hx-find-help-body"><p class="hx-scope-hint">${hint}</p><p>全期間を選んでも、月間集計は表示中の月のみです。</p></div></details>
 <label class="search">${ico('search')}<input id="hx-search" aria-label="記録を検索" placeholder="コース・メモで検索" autocomplete="off" value="${escapeHtml(ui.query)}"/></label>
  <div class="hx-filter-group"><span class="hx-filter-label">検索期間</span><div class="hx-scope" role="group" aria-label="履歴の検索範囲"><button type="button" data-history-scope="month" aria-pressed="${!allMonths}" class="${!allMonths?'active':''}"><span class="hx-rail-label">この月</span></button><button type="button" data-history-scope="all" aria-pressed="${allMonths}" class="${allMonths?'active':''}"><span class="hx-rail-label">全期間</span></button></div></div>
 <div class="hx-advanced-filters"><button type="button" class="hx-advanced-toggle" data-history-advanced aria-expanded="${ui.advancedOpen===true}" aria-controls="hx-advanced-panel"><span class="hx-advanced-icon" aria-hidden="true">${ico('info')}</span><span class="hx-advanced-text">詳細な絞り込み</span>${advancedCount?`<span class="hx-filter-count" aria-label="有効な絞り込み">${advancedCount}</span>`:''}<span class="hx-advanced-chevron" aria-hidden="true">⌄</span></button>
 <div class="hx-advanced-body" id="hx-advanced-panel" ${ui.advancedOpen===true?'':'hidden'}>
  <div class="hx-filter-group"><span class="hx-filter-label">記録方法</span><div class="hx-source-controls" role="group" aria-label="記録方法">${[['all','すべて'],['MANUAL','手入力'],['GPS_V2','GPS']].map(([id,label])=>`<button type="button" data-record-source="${id}" aria-pressed="${(ui.source||'all')===id}" class="${(ui.source||'all')===id?'active':''}"><span class="hx-rail-label">${label}</span></button>`).join('')}</div></div>
  <div class="hx-filter-group"><span class="hx-filter-label">記録の種類</span><div class="controls"><div class="segmented" role="group" aria-label="記録の種類">${[['all','すべて'],['run','走行'],['rest','休養']].map(([id,label])=>`<button data-record-kind="${id}" type="button" class="${ui.type===id?'active':''}" aria-pressed="${ui.type===id}"><span class="hx-rail-label">${label}</span></button>`).join('')}</div></div></div>
 </div></div>
 <div class="hx-active-conditions" data-history-active-conditions aria-live="polite"><strong>表示中の条件</strong>${activeTerms}${ui.day!==null||ui.query||advancedCount?'<button class="hx-reset-inline" type="button" data-reset-filters>条件を解除する</button>':''}</div></div>
 <div class="results-counter"><span><strong>${allMonths?'全期間の記録':ui.day?`${ui.day}日の記録`:'この月の記録'}</strong></span><span>${connected?rows.length+'件':'確認不可'}</span></div>
 <div class="timeline">${rows.length?rows.map(r=>row(r,ui.selectedId,allMonths,rows.some(x=>x.date.slice(0,4)!==ui.month.slice(0,4)),options.reportLanguage==='en')+(selected?.id===r.id?`<div class="hx-selection-details"><div class="selected-footer${selected.type==='run'&&canAnnotate?' with-annotation':''}"><div class="hx-selected-label"><span class="kicker">選択した記録</span><strong data-inquiry-localized>${options.reportLanguage==='en'?selected.date+' · '+(selected.type==='rest'?'Rest':({RUNNING:'Running',JOGGING:'Jogging',WALK:'Walking',RUN_WALK:'Run/walk'})[selected.activityGait]||'Unknown activity'):humanDate(selected.date)+'　'+(selected.type==='run'?escapeHtml(activityName(selected)):'休養')}${selected.time?' · '+escapeHtml(selected.time):''}</strong></div>${selected.type==='rest'?'<span class="pill">休養日：走行結果・参考値なし</span>':canOpen?'<button class="primary" type="button" data-open-record><span>結果を開く</span><span aria-hidden="true">›</span></button>':'<span class="pill">結果を開けません</span>'}${selected.type==='run'&&canAnnotate?'<button type="button" data-annotate-record class="primary">この記録を補う</button>':''}${selected.sourceType==='GPS_V2'&&canDeleteGps?'<button type="button" class="hx-gps-delete" data-delete-gps-record>GPS記録を削除</button>':''}</div>${focusCard(ui,records,connected,options)}</div>`:'')).join(''):`<div class="empty" data-history-unconnected="${!connected}"><div class="empty-symbol">${ico(connected?'search':'history')}</div>${emptyText}</div>`}</div>
</section>`;
}
export function renderHistory(ui,rawRecords=[],options={}){const records=normalizeRecords(rawRecords),connected=options.connected===true;const visible=connected?records:[];return `<div class="stage"><div class="workspace"><div class="topline"><div class="hx-title-line"><h1>履歴</h1><details class="hx-screen-help rl-screen-help"><summary aria-label="履歴の使い方">？</summary><p>日付や種類で記録を探し、選択して結果を開きます。全期間検索でも月間集計は表示月のみです。</p></details></div></div>${!connected?'<div class="review-notice" role="status"><i class="notice-dot"></i>保存記録を確認できません。記録がないと決めつけず、未保存の入力も表示しません。</div>':options.gpsReadFailed?'<div class="review-notice" role="alert" data-gps-history-partial><i class="notice-dot"></i>GPS記録を読み取れません。月間集計は読み取れた手入力・休養日だけで計算しています。</div>':''}${hero(ui,visible,connected)}<div class="layout"><div class="calendar-column"><details class="hx-calendar-fold" data-history-calendar ${ui.calendarOpen===false?'':'open'}><summary>日付を指定して探す</summary>${calendar(ui,visible)}</details></div>${list(ui,visible,connected,typeof options.onOpen==='function',typeof options.onAnnotate==='function',typeof options.onDeleteGps==='function',options)}</div></div></div>`;}
export function disposeHistory(host){
 if(!host)return;
 host._historyThemeObserver?.disconnect();
 if(host.shadowRoot)disposeHistoryRails(host.shadowRoot);
}
export function mountHistory(host,{records=[],connected=false,gpsReadFailed=false,onOpen=null,onAnnotate=null,onDeleteGps=null,onOpenReflection=null,reflectionData=null,reportLanguage="ja",ui=createHistoryUi()}={}){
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
 if(ui.calendarOpen===null||ui.calendarOpen===undefined)ui.calendarOpen=!((document.querySelector('.main-frame')?.clientWidth||window.innerWidth)<=870);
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
 `+buttonRoleStyles('history');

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
 const draw=()=>{
  disposeHistoryRails(root);
  root.querySelector('#hx-view').innerHTML=renderHistory(ui,safeRecords,context);
  HISTORY_RAILS.forEach(([group,selector],i)=>bindViewSwitch(root.querySelector(group),{selector,scopeKey:railKeys[i],styleRoot:root,useSurfaceElement:true,allow:()=>host.isConnected}));
 };
 root.addEventListener('toggle',event=>{if(event.target?.matches?.('.hx-calendar-fold'))ui.calendarOpen=event.target.open;},true);
 root.addEventListener('click',event=>{
  const target=event.target.closest('button');if(!target)return;
  const d=target.dataset;
  if('month'in d){ui.month=d.month==='0'?todayMonth():monthShift(ui.month,Number(d.month));ui.day=null;ui.allMonths=false;}
  else if('day'in d){const day=Number(d.day);ui.day=ui.day===day?null:day;ui.allMonths=false;}
  else if('clearDay'in d){ui.day=null;}
  else if('historyAdvanced'in d){ui.advancedOpen=ui.advancedOpen!==true;}
   else if('recordKind'in d){ui.type=d.recordKind;}
  else if('recordSource'in d){if(!['all','MANUAL','GPS_V2'].includes(d.recordSource))return;ui.source=d.recordSource;}
  else if('resetFilters'in d){ui.day=null;ui.type='all';ui.source='all';ui.query='';}
  else if('historyRecent'in d){ui.allMonths=true;ui.day=null;ui.type='all';ui.source='all';ui.query='';}
  else if('historyScope'in d){ui.allMonths=d.historyScope==='all';ui.day=null;}
  else if('jumpMonth'in d){if(!safeRecords.some(r=>r.date.startsWith(d.jumpMonth)))return;ui.month=d.jumpMonth;ui.day=null;ui.type='all';ui.query='';ui.allMonths=false;}
  else if('selectId'in d){const choice=lookupRecord(filterRecords(safeRecords,ui),d.selectId);ui.selectedId=choice?.id??null;}
  else if('openRecord'in d){const choice=lookupRecord(filterRecords(safeRecords,ui),ui.selectedId);if(choice?.type==='run'&&typeof onOpen==='function')onOpen(choice.id,choice.sourceType);return;}
  else if('openReflections'in d){const choice=lookupRecord(filterRecords(safeRecords,ui),ui.selectedId);const scope=choice?.sourceType==='MANUAL'&&choice.type==='run'?linkedReflectionNotes(reflectionData,choice.id):null;
   if(scope?.status==='ready'&&scope.notes.length>0&&typeof onOpenReflection==='function')onOpenReflection(choice.id,'MANUAL');return;}
  else if('annotateRecord'in d){const choice=lookupRecord(filterRecords(safeRecords,ui),ui.selectedId);if(choice?.type==='run'&&typeof onAnnotate==='function')onAnnotate(choice.id,choice.sourceType);return;}
  else if('deleteGpsRecord'in d){const choice=lookupRecord(filterRecords(safeRecords,ui),ui.selectedId);if(choice?.type==='run'&&choice.sourceType==='GPS_V2'&&typeof onDeleteGps==='function')onDeleteGps(choice.id);return;}
  else return;
  if(!lookupRecord(filterRecords(safeRecords,ui),ui.selectedId))ui.selectedId=null;
  const focusKey=['historyScope','recordSource','recordKind','selectId','historyAdvanced','resetFilters','historyRecent','month','day','clearDay','jumpMonth'].find(k=>k in d);
  const focusValue=focusKey?d[focusKey]:null;
  const y=window.scrollY;draw();window.scrollTo(0,y);
  if(focusKey){const attr=focusKey.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());const next=[...root.querySelectorAll('button[data-'+attr+']')].find(b=>b.dataset[focusKey]===focusValue);(next||(focusKey==='historyRecent'?root.querySelector('[data-history-scope=all]'):focusKey==='resetFilters'?root.querySelector('#hx-search'):null))?.focus({preventScroll:true});}
  if('selectId' in d&&ui.selectedId&&((document.querySelector('.main-frame')?.clientWidth||window.innerWidth)<=800)){
   const footer=root.querySelector('.selected-footer');
   if(footer&&footer.getBoundingClientRect().bottom>window.innerHeight-100)footer.scrollIntoView({block:'end',behavior:'instant'});
   // A fixed bottom navigation lives outside this shadow root. Scroll-margin
   // alone is not honored consistently when scrolling a shadow descendant.
   // Measure the actual navigation rather than assuming a device height.
   const nav=document.querySelector('.mobile-nav');
   if(footer&&nav){
    const clearBy=Math.ceil(footer.getBoundingClientRect().bottom-nav.getBoundingClientRect().top+12);
    if(clearBy>0)window.scrollBy(0,clearBy);
   }
  }
 });
 root.addEventListener('input',event=>{
  if(event.target.id!=='hx-search')return;
  // Keep the *same* focused input while filtering. Replacing and refocusing it
  // on every keystroke makes iOS Safari pan/zoom and can disturb the keyboard.
  ui.query=event.target.value;if(!lookupRecord(filterRecords(safeRecords,ui),ui.selectedId))ui.selectedId=null;
  const panel=root.querySelector('.list-panel');
  if(!panel)return;
  const template=document.createElement('template');
  template.innerHTML=list(ui,safeRecords,context.connected,typeof context.onOpen==='function',typeof context.onAnnotate==='function',typeof context.onDeleteGps==='function',context);
  const updated=template.content.querySelector('.list-panel');
  for(const selector of ['.hx-active-conditions','.results-counter','.timeline']){
   const previous=panel.querySelector(selector),replacement=updated?.querySelector(selector);
   if(previous&&replacement)previous.replaceWith(replacement);
  }

 });
 draw();
}
