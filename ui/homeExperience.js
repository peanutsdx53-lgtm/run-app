import {readStore as readPracticeWeeks,addDays,monday,effortLabel} from './practiceStore.js';
import {findLinkableRun} from './noteRunLink.js';
import {activityDuration,averagePaceSeconds,paceClock} from './activityDisplay.js';
const KEY = "running-app-v2-life-condition-v1";
const FEELINGS = Object.freeze(["とても良い","良い","ふつう","疲れ気味","良くない"]);
export const CONDITION_KEY = KEY;
// Daily experience labels; no score or classification.
export const DAILY_STATE_LABELS=Object.freeze({heavy:"体が重い・だるい",sleepy:"眠気がある",focus:"集中しにくい",motivation:"やる気が出にくい",strain:"気持ちに余裕がない",other:"その他",none:"特にない",unsure:"よく分からない"});
export function validDailyChoices(choices){
 return Array.isArray(choices)&&choices.length<=Object.keys(DAILY_STATE_LABELS).length&&new Set(choices).size===choices.length&&choices.every(c=>typeof c==="string"&&Object.hasOwn(DAILY_STATE_LABELS,c))&&(!(choices.includes("none")||choices.includes("unsure"))||choices.length===1);
}
const validDailyState=v=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).every(k=>k==="choices"||k==="recordedAt")&&validDailyChoices(v.choices)&&v.choices.length>0&&typeof v.recordedAt==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v.recordedAt)&&Number.isFinite(Date.parse(v.recordedAt))&&new Date(v.recordedAt).toISOString()===v.recordedAt;

const CLOCK_PATTERN=/^([01]\d|2[0-3]):([0-5]\d)$/;
function clockMinutes(value) {
 const match=CLOCK_PATTERN.exec(value||"");
 return match?Number(match[1])*60+Number(match[2]):null;
}
export function calculatedTimeInBed(bedTime,wakeTime,relation="auto"){
 const start=clockMinutes(bedTime),end=clockMinutes(wakeTime);
 if(start===null||end===null||!["auto","previous","same"].includes(relation))return null;
 const offset=relation==="previous"?1:relation==="same"?0:Number(start>end);
 const minutes=end-start+offset*1440;
 if(minutes<=0||minutes>=1440)return null;
 return {minutes,bedDayOffset:offset};
}
export function conditionEntryFromForm(fields,now=()=>new Date().toISOString()) {
 const date=String(fields.date||""),feeling=String(fields.feeling||""),
  memo=String(fields.memo||""),mode=String(fields.sleepMode||"");
 let entry={date,feeling,memo,sleepMinutes:null};
 if(mode==="clock"){
  const bedTime=String(fields.bedTime||""),wakeTime=String(fields.wakeTime||""),
   bedDayRule=String(fields.bedDayRule||"auto"),
   calculated=calculatedTimeInBed(bedTime,wakeTime,bedDayRule);
  if(!calculated)return {ok:false,reason:"就寝・起床時刻と日付の関係を確認してください"};
  entry={...entry,sleepMinutes:calculated.minutes,sleepSource:"clock",bedTime,wakeTime,
   bedDayOffset:calculated.bedDayOffset,bedDayRule};
 }else if(mode==="duration"){
  const explicit=fields.durationHours!==undefined||fields.durationMinutes!==undefined;
  const hours=explicit?String(fields.durationHours??"").trim():null;
  const minuteText=explicit?String(fields.durationMinutes??"").trim():null;
  const parts=explicit
   ?(/^(?:[0-9]|1[0-9]|2[0-3])$/.test(hours)&&/^(?:[0-9]|[1-5][0-9])$/.test(minuteText)?[null,hours,minuteText]:null)
   :/^([0-9]{1,2}):([0-5][0-9])$/.exec(String(fields.duration||"").trim());
  if(!parts)return {ok:false,reason:"合計時間の「時間」「分」を確認してください"};
  const minutes=Number(parts[1])*60+Number(parts[2]);
  if(minutes<=0||minutes>=1440)return {ok:false,reason:"合計時間は1分以上24時間未満にしてください"};
  entry={...entry,sleepMinutes:minutes,sleepSource:"duration"};
 }else if(mode!=="none")return {ok:false,reason:"睡眠の入力方法を選択してください"};
 const choices=fields.dailyChoices??[];
 if(!validDailyChoices(choices))return {ok:false,reason:"疲れ・気分の選択内容を確認してください"};
 if(choices.length)entry.dailyState={choices:Object.keys(DAILY_STATE_LABELS).filter(k=>choices.includes(k)),recordedAt:now()};
 if(feeling!==""&&!FEELINGS.includes(feeling))return {ok:false,reason:"起床時の調子を確認してください"};
 if(entry.sleepMinutes===null&&feeling===""&&!memo.trim()&&!choices.length)return {ok:false,reason:"記録する項目を一つ以上入力してください"};
 if(!validEntry(entry))return {ok:false,reason:"日付・起床時の調子・メモを確認してください"};
 return {ok:true,entry};
}
export function updateSleepForm(form){
 if(!form)return;
 const mode=form.querySelector('[name="sleepMode"]')?.value||"clock";
 form.querySelectorAll("[data-sleep-mode]").forEach(btn=>{
  const active=btn.dataset.sleepMode===mode;
  btn.setAttribute("aria-pressed",String(active));btn.classList.toggle("is-selected",active);
 });
 form.querySelectorAll("[data-sleep-panel]").forEach(el=>el.hidden=el.dataset.sleepPanel!==mode);
 const result=form.querySelector("[data-sleep-result]");
 const label=form.querySelector("[data-sleep-result-label]");
 const note=form.querySelector("[data-sleep-result-note]");
 const error=form.querySelector("[data-sleep-error]");
 if(error){error.hidden=true;error.textContent="";}
 let minutes=null,message="";
 if(mode==="none"){
  if(result)result.textContent="—";
  if(label)label.textContent="睡眠は未入力";
  if(note)note.textContent="";
  form.querySelector(".hx-sleep-result").hidden=true;
  return;
 }
 form.querySelector(".hx-sleep-result").hidden=false;
 if(mode==="clock"){
  const bed=form.querySelector('[name="bedTime"]')?.value,
    wake=form.querySelector('[name="wakeTime"]')?.value,
    rule=form.querySelector('[name="bedDayRule"]:checked')?.value||"auto";
  const calc=calculatedTimeInBed(bed,wake,rule);
  minutes=calc?.minutes??null;
  message=calc?(calc.bedDayOffset===1?"前日に就寝した記録として計算":"当日に就寝した記録として計算"):
   (bed&&wake?"時刻と就寝日を確認してください":"就寝・起床時刻を選んでください");
 }else{
  const hours=form.querySelector('[name="durationHours"]')?.value.trim()||"";
  const fraction=form.querySelector('[name="durationMinutes"]')?.value.trim()||"";
  const complete=/^(?:[0-9]|1[0-9]|2[0-3])$/.test(hours)&&/^(?:[0-9]|[1-5][0-9])$/.test(fraction);
  const parsed=complete?Number(hours)*60+Number(fraction):null;
  minutes=parsed!==null&&parsed>0&&parsed<1440?parsed:null;
  message=minutes!==null?"本人が申告した睡眠時間として記録":"時間と分を入力してください";
  form.querySelectorAll("[data-duration-minute]").forEach(button=>{
   const pressed=fraction!==""&&Number(button.dataset.durationMinute)===Number(fraction);
   button.setAttribute("aria-pressed",String(pressed));
  });
 }
 if(result)result.textContent=minutes!==null?sleepText(minutes):"—";
 if(label)label.textContent=mode==="clock"?"就寝から起床までの経過時間":"申告した睡眠時間";
 if(note)note.textContent=message;
}

function dayText(date) {
 const d = date instanceof Date ? date : new Date(date);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
export function todayLocal(){return dayText(new Date());}
function pastDay(offset) {const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-offset);return dayText(d);}
export function validEntry(v) {
 return !!v && typeof v==="object" && !Array.isArray(v) &&
 /^\d{4}-\d{2}-\d{2}$/.test(v.date) && !Number.isNaN(new Date(v.date+"T12:00:00Z").getTime()) && new Date(v.date+"T12:00:00Z").toISOString().slice(0,10)===v.date &&
 (v.sleepMinutes===null||(Number.isInteger(v.sleepMinutes)&&v.sleepMinutes>=0&&v.sleepMinutes<=1440)) &&
 (v.feeling===""||FEELINGS.includes(v.feeling)) && typeof v.memo==="string" && v.memo.length<=160 &&
 (!("dailyState" in v)||validDailyState(v.dailyState)) &&
 (v.sleepMinutes!==null||v.feeling!==""||!!v.memo.trim()||!!v.dailyState) &&
 (v.sleepMinutes===null?(v.sleepSource===undefined&&!("bedTime" in v)&&!("wakeTime" in v)):
 (v.sleepSource===undefined ||
  (v.sleepSource==="duration" && v.sleepMinutes>0 && v.sleepMinutes<1440 &&
   !("bedTime" in v) && !("wakeTime" in v)) ||
  (v.sleepSource==="clock" && typeof v.bedTime==="string" && typeof v.wakeTime==="string" &&
   ["auto","previous","same"].includes(v.bedDayRule) &&
   (v.bedDayOffset===0||v.bedDayOffset===1) &&
   (()=>{const r=calculatedTimeInBed(v.bedTime,v.wakeTime,v.bedDayRule);
   return !!r&&r.minutes===v.sleepMinutes&&r.bedDayOffset===v.bedDayOffset;})())));
}
export function readConditions(storage) {
 try {
  if(!storage || typeof storage.getItem!=="function" || typeof storage.setItem!=="function")
   return {entries:[],canSave:false,reason:"保存領域にアクセスできません"};
  const raw=storage.getItem(KEY);
  if(raw===null)return {entries:[],canSave:true,reason:""};
  const data=JSON.parse(raw);
  if(!Array.isArray(data)||data.length>366||data.some(v=>!validEntry(v))||new Set(data.map(v=>v.date)).size!==data.length)
   return {entries:[],canSave:false,reason:"保存済みの入力を読み取れません。元のデータは保護しています"};
  return {entries:data.slice().sort((a,b)=>a.date.localeCompare(b.date)),canSave:true,reason:""};
 }catch{return {entries:[],canSave:false,reason:"入力データにアクセスできません。元のデータは保護しています"};}
}
export function saveCondition(storage, entry) {
 if(!validEntry(entry))return {ok:false,reason:"睡眠時間・体調の入力を確認してください"};
 const before=readConditions(storage);
 if(!before.canSave)return {ok:false,reason:before.reason};
 try {
  const old=storage.getItem(KEY);
  const prior=before.entries.find(v=>v.date===entry.date);
  const nextEntry={...entry};
  if(prior?.dailyState&&entry.dailyState&&prior.dailyState.choices.length===entry.dailyState.choices.length&&prior.dailyState.choices.every(k=>entry.dailyState.choices.includes(k)))nextEntry.dailyState=prior.dailyState;
  const entries=before.entries.filter(v=>v.date!==entry.date).concat([nextEntry]).sort((a,b)=>a.date.localeCompare(b.date));
  // A new date must never silently evict an older self-report.
  // The user can explicitly manage old data before another save.
  if(entries.length>366)return {ok:false,reason:"生活記録が保存上限の366日分に達しました。以前の記録を自動削除せず保存を中止しました"};
  const next=JSON.stringify(entries);
  if(storage.getItem(KEY)!==old)return {ok:false,reason:"別の画面で内容が変更されました"};
  storage.setItem(KEY,next);
  if(storage.getItem(KEY)!==next)return {ok:false,reason:"保存を確認できません"};
  return {ok:true,reason:""};
 }catch{return {ok:false,reason:"保存できませんでした"};}
}
/** Delete only a consciously selected date; byte-identical storage on errors,
 * and no mutation of independent reflection or next-check records. */
export function deleteCondition(storage,date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return {ok:false,reason:"削除対象の日付が不正です"};
 const state=readConditions(storage);
 if(!state.canSave)return {ok:false,reason:state.reason};
 if(!state.entries.some(e=>e.date===date))return {ok:false,reason:"指定した日の生活記録がありません"};
 const next=JSON.stringify(state.entries.filter(e=>e.date!==date));
 try{
  const old=storage.getItem(KEY);
  if(old===null||JSON.stringify(JSON.parse(old).slice().sort((a,b)=>a.date.localeCompare(b.date)))!==JSON.stringify(state.entries))
   return {ok:false,reason:"保存済み記録の照合に失敗しました。元の記録は変更しません"};
  if(storage.getItem(KEY)!==old)return {ok:false,reason:"別の画面で生活記録が変更されています。再読込してください"};
  storage.setItem(KEY,next);
  if(storage.getItem(KEY)!==next)return {ok:false,reason:"削除後の保存を確認できませんでした"};
  return {ok:true};
 }catch{return {ok:false,reason:"削除できませんでした。保存領域を確認してください"}}
}
function escape(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function icon(which){
 const shape={
 run:'<circle cx="15.5" cy="4" r="1.8"/><path d="m13 8-3 5 4 3-2 5m-2-8-4 5H3m10-10 4 3 4-3m-8 0-4-1-3 3"/>',
 moon:'<path d="M20.5 14a8.5 8.5 0 0 1-10.5-10.5A9 9 0 1 0 20.5 14Z"/><path d="M17 3v4m-2-2h4"/>',
 trophy:'<path d="M8 3h8v8a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4M12 15v5M8 21h8"/>',
 bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7Z"/>',
 chart:'<path d="M3 21h18"/><rect x="4" y="12" width="4" height="6" rx="1"/><rect x="10" y="5" width="4" height="13" rx="1"/><rect x="16" y="9" width="4" height="9" rx="1"/>',
 map:'<path d="M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3V6ZM9 3v15M15 6v15"/>',
 learn:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
 share:'<path d="M7 12 17 6M7 12l10 6"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/>'
 }[which]||'';
 return '<svg viewBox="0 0 24 24" aria-hidden="true" class="hx-icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+shape+'</svg>';
}

function designMedal(active){const c=active?['#ffedbd','#98713c','#e5c486','#674925']:['#b9c2c5','#58636a','#a8b3b8','#38444b'];return '<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="design-metal" x2=".8" y2="1"><stop stop-color="'+c[0]+'"/><stop offset=".3" stop-color="'+c[1]+'"/><stop offset=".55" stop-color="'+c[2]+'"/><stop offset="1" stop-color="'+c[3]+'"/></linearGradient></defs><path d="M48 5 68 10 85 27 91 48 85 69 68 86 48 91 28 86 11 69 5 48 11 27 28 10Z" fill="url(#design-metal)" stroke="'+c[0]+'"/><circle cx="48" cy="48" r="35" fill="#252b30" stroke="'+c[2]+'" stroke-width="2"/><circle cx="48" cy="48" r="30" fill="none" stroke="'+c[2]+'" stroke-dasharray="1 3" opacity=".7"/><path d="M48 26 54 41 70 42 58 52 62 68 48 59 34 68 38 52 26 42 42 41Z" fill="url(#design-metal)" stroke="'+c[0]+'" stroke-width=".8"/></svg>'}
function designMark(i){const p=['<path d="M5 20V4m0 1h13l-3 4 3 4H5"/>','<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>','<path d="M4 18 9 6l5 9 6-4M4 21h16"/>','<path d="M5 18V7l7-3 7 3v11l-7 3Z M9 12l2 2 4-4"/>'][i];return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}

function head(title,which,extra){
 return '<div class="hx-head"><span class="hx-symbol">'+icon(which)+'</span><h2>'+title+'</h2>'+(extra||"")+'</div>';
}
function sleepText(minutes){return Number.isInteger(minutes)?Math.floor(minutes/60)+'時間'+String(minutes%60).padStart(2,"0")+'分':"未入力";}
function sevenBars(entries){
 const map=new Map(entries.map(x=>[x.date,x])), pieces=[];
 for(let offset=6;offset>=0;offset--){
  const date=pastDay(offset),item=map.get(date),m=item?.sleepMinutes;
  const pct=Number.isInteger(m)?Math.max(4,Math.min(100,Math.round(m/600*100))):0;
  pieces.push('<span class="hx-bar-col"><span class="hx-bar '+(Number.isInteger(m)?"":"hx-missing")+'" style="height:'+pct+'%" aria-label="'+escape(date+(Number.isInteger(m)?" "+(item.sleepSource==="clock"?"就床 ":"睡眠 ")+sleepText(m):" 未入力"))+'"></span><small>'+Number(date.slice(-2))+'</small></span>');
 }
 return '<div class="hx-bars" role="img" aria-label="直近7日間の睡眠・就床の記録時間。未入力日は棒を表示しません">'+pieces.join("")+'</div>';
}
export function latestCard(record=null,savedRuns=null,{showEmptyAction=true}={}){
 const recent=record?.source==='manual'&&record?.type==='run'&&typeof record?.id==='string'&&Number.isFinite(record.distanceKm)&&Number.isInteger(record.durationSeconds)?record:null;
 const pace=recent?paceClock(averagePaceSeconds(recent.durationSeconds,recent.distanceKm)):'—';
 const time=recent?activityDuration(recent.durationSeconds):'—';
 const body=recent?'<div class="hx-latest-fig h8-metrics"><div><small>距離</small><span class="hx-latest-value"><strong>'+escape(recent.distanceKm.toFixed(2))+'</strong> <em>km</em></span></div><div><small>時間</small><span class="hx-latest-value"><strong>'+escape(time)+'</strong></span></div><div><small>平均ペース</small><span class="hx-latest-value"><strong>'+escape(pace)+'</strong> <em>/km</em></span></div></div><a class="hx-condition-explore" href="#/result?record='+encodeURIComponent(recent.id)+'">保存した走行の結果を見る <span aria-hidden="true">›</span></a>'
  :savedRuns&&(!savedRuns.ok||!Array.isArray(savedRuns.records))?
   '<div class="hx-latest-empty" role="alert"><span class="hx-runmark">'+icon("run")+'</span><div><strong>走行記録を確認できません</strong><p>'+escape(savedRuns.reason||'保存済みの記録を読み取れません。端末の保存領域を確認してください。')+'</p><p>記録が0件という意味ではありません。元の記録は変更していません。</p></div></div>'
  : '<div class="hx-latest-empty"><div><strong>走行記録はまだありません</strong></div></div>';
 // Offer an optional record entry only in a readable empty state.
 // Do not override saved dashboard layout or show this when reads fail.
 const emptyRecordAction=showEmptyAction&&!recent&&savedRuns?.ok===true&&Array.isArray(savedRuns.records)
  ?'<div class="home-latest-action"><a href="#/record-start">走行を記録する <span aria-hidden="true">›</span></a></div>':'';
 return '<section class="hx-card hx-latest'+(emptyRecordAction?' hx-latest--start':'')+'">'+head("最新の走行","run",recent?.date?'<time class="hx-run-date">'+escape(recent.date)+'</time>':"")+body+emptyRecordAction+'<div class="hx-orbit" aria-hidden="true"></div></section>';
}
export function conditionCard(storage){
 const state=readConditions(storage),entries=state.entries,map=new Map(entries.map(x=>[x.date,x])),today=map.get(todayLocal());
 const recentDates=Array.from({length:7},(_,i)=>pastDay(i));
 const count=recentDates.filter(d=>map.has(d)).length;
 const sleepCount=recentDates.filter(d=>Number.isInteger(map.get(d)?.sleepMinutes)).length;
 const sleep= sleepText(today?.sleepMinutes),feeling=today?.feeling||"未入力",sleepLabel=today?.sleepSource==="clock"?"就床時間":"睡眠";
 const stat='<div class="hx-condition-stats"><div><small>'+sleepLabel+'</small><strong>'+escape(sleep)+'</strong>'+(today?.sleepSource==="clock"?'<span class="hx-wake-time">起床 '+escape(today.wakeTime)+'</span>':'')+'</div><div><small>起床時の調子</small><strong>'+escape(feeling)+'</strong></div><div><small>直近7日の入力</small><strong>'+count+'<em> / 7日</em></strong></div></div>';
 return '<section class="hx-card hx-condition">'+
 head("コンディション","moon")+
 stat+'<button type="button" class="h4-condition-record" data-condition-open aria-label="コンディションの記録・編集を開く"><span>記録・編集</span><span aria-hidden="true">›</span></button>'+(today?.dailyState?'<div class="hx-daily-summary"><small>その日の疲れ・気分</small><div>'+today.dailyState.choices.map(k=>'<span>'+escape(DAILY_STATE_LABELS[k])+'</span>').join('')+'</div></div>':'')+'<div class="hx-chart-label">睡眠・就床の記録 <span>直近7日</span></div>'+
 (count===0?'<div class="hx-condition-empty" role="status"><strong>'+(state.canSave?'直近7日の記録はまだありません':'生活記録を確認できません')+'</strong><p>'+(state.canSave?'未記録日は0時間として扱いません。':'保存領域の状態を確認してください。')+'</p></div>'
 :sleepCount?sevenBars(entries)+'<p class="hx-condition-source">記録した日のみ表示します。未記録日は空欄です。</p>':'<p class="hx-condition-source">睡眠の記録はまだありません</p>')+
 '<a class="hx-condition-explore h4-condition-history" href="#/condition" aria-label="コンディションの履歴を見る">履歴を見る <span aria-hidden="true">›</span></a>'+
 (!state.canSave?'<p class="hx-warning">'+escape(state.reason)+'</p>':"")+'</section>';
}
// Derived display-only milestones. The only source is a successfully read, saved
// manual run collection; no new storage key or scientific inference is used.
export function achievementSummary(savedRuns){
 if(!savedRuns?.ok||!Array.isArray(savedRuns.records))return {ok:false,reason:savedRuns?.reason||"保存済みの走行記録を読み取れません"};
 const runs=savedRuns.records.filter(r=>r?.source==="manual"&&r.type==="run"&&typeof r.id==="string"&&Number.isFinite(r.distanceKm)&&r.distanceKm>0&&Number.isInteger(r.durationSeconds)&&r.durationSeconds>0);
 const distance=runs.reduce((n,r)=>n+r.distanceKm,0);
 const achieved=[runs.length>0,runs.some(r=>r.durationSeconds>=1800),distance>=50,distance>=100];
 return {ok:true,runs:runs.length,distance,achieved,count:achieved.filter(Boolean).length,
  target:distance<50?50:100,progress:Math.min(100,Math.round(distance/(distance<50?50:100)*100))};
}
// Presentation only. Keep the exact milestone comparison in achievementSummary.
// If rounding would imply a milestone was reached, show another decimal or an
// explicit upper bound. Do not invent precision for arbitrary stored floats.
function achievementDistanceText(distance){
 const one=distance.toFixed(1),two=distance.toFixed(2),three=distance.toFixed(3);
 for(const threshold of [50,100]){
  if(distance<threshold&&Number(one)>=threshold)return Number(two)<threshold?two:Number(three)<threshold?three:'< '+threshold;
 }
 if(distance>0&&Number(one)===0)return Number(two)>0?two:'< 0.01';
 return one;
}
function achievementProgressValue(result){
 const distance=Math.min(result.distance,result.target),one=distance.toFixed(1);
 return (distance<result.target&&Number(one)>=result.target)||(distance>0&&Number(one)===0)?String(distance):one;
}
export function achievementCard(savedRuns={ok:true,records:[]}){
 const result=achievementSummary(savedRuns);
 const track=!result.ok?'<div class="hx-ach-main"><div class="hx-medal hx-unearned" aria-hidden="true">'+designMedal(false)+'</div><div class="hx-ach-data"><strong>実績を確認できません</strong><small>'+escape(result.reason)+'</small></div></div>'
 :'<div class="hx-ach-main"><div class="hx-medal '+(result.count?'':'hx-unearned')+'" aria-hidden="true">'+designMedal(result.count>0)+'</div><div class="hx-ach-data"><strong>'+escape(achievementDistanceText(result.distance))+' <em>/ '+result.target+' km</em></strong><div class="hx-progress" role="progressbar" aria-label="累計走行距離の節目" aria-valuemin="0" aria-valuemax="'+result.target+'" aria-valuenow="'+achievementProgressValue(result)+'"><span style="width:'+(result.distance<result.target?Math.min(99,result.progress):result.progress)+'%"></span></div><small>'+(result.runs?'累計走行距離 '+escape(achievementDistanceText(result.distance))+' km':'記録を保存すると実績を確認できます')+'</small></div></div><div class="hx-awards" role="list" aria-label="保存済み走行による実績4項目">'+result.achieved.map((yes,i)=>
 '<div class="hx-award-item '+(yes?'won':'locked')+'" role="listitem" aria-label="'+['初回の走行','30分以上の走行','累計50 km','累計100 km'][i]+' '+(yes?'達成':'未達成')+'">'+
 '<span class="hx-award-symbol" aria-hidden="true">'+designMark(i)+'</span><div class="hx-award-copy"><strong>'+['初回の走行','30分以上','累計50 km','累計100 km'][i]+'</strong><small>'+(yes?'達成':'未達成')+'</small></div></div>'
 ).join('')+'</div>';
 return '<section class="hx-card hx-achievement"><button type="button" class="hx-title-button" data-achievement-open aria-label="実績の詳細を開く">'+head("実績","trophy",'<span class="hx-right">詳細 ›</span>')+'</button>'+track+'</section>';
}
export function homeStartActions(savedRuns,hasShortcuts,language="ja"){
 const ready=savedRuns?.ok===true&&Array.isArray(savedRuns.records);
 return '<section class="hx-start-actions" aria-label="走行を始める">'+(ready?'<a class="hx-start-primary" href="#/record">'+icon("run")+'<span>手入力で記録</span><span aria-hidden="true">›</span></a>':'<a class="hx-start-secondary" href="#/record-start">記録方法 <span aria-hidden="true">›</span></a>')+(!hasShortcuts?'<a class="hx-start-secondary" href="#/practice">'+(language==='en'?'Practice':'実践')+' <span aria-hidden="true">›</span></a>':'')+'</section>';
}
export function shortcutsCard(language="ja"){
 const links=[["practice",language==="en"?"Practice":"実践","learn"],["course","コース設計","map"],["consultation","相談・共有","share"]];
 return '<section class="hx-card hx-shortcuts">'+head("クイックアクセス","bolt")+'<div class="hx-shortcut-grid">'+links.map(([url,label,ico])=>'<a href="#/'+url+'" class="hx-shortcut hx-shortcut-'+ico+'"><span>'+icon(ico)+'</span><strong>'+label+'</strong></a>').join("")+'</div></section>';
}
/** C F18: optional trend reads only confirmed, saved manual running records.
 * Each point is a recorded run (not a day); unrecorded days have no zero.
 * An inaccessible save is an error, never a zero-run history. */
export function trendCard(savedRuns={ok:true,records:[]},language="ja"){
 const shell=head("記録の移り変わり","chart");
 if(!savedRuns?.ok||!Array.isArray(savedRuns.records))
  return '<section class="hx-card hx-optional">'+shell+
   '<p role="alert">走行履歴を確認できません。記録が0件という意味ではありません。'+escape(savedRuns?.reason||'保存領域を確認してください。')+'</p></section>';
 const actual=savedRuns.records.filter(r=>r?.source==='manual'&&r?.type==='run'&&typeof r.id==='string'&&
  /^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(r.distanceKm)&&r.distanceKm>0&&
  Number.isInteger(r.durationSeconds)&&r.durationSeconds>0)
  .slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt||'').localeCompare(a.createdAt||'')).slice(0,7).reverse();
 if(!actual.length)return '<section class="hx-card hx-optional">'+shell+
   '<p>保存済みの手入力走行はまだありません。新たな走行を記録すると確認できます。</p></section>';
 const max=Math.max(...actual.map(r=>r.distanceKm));
 const items=actual.map(r=>'<li class="hx-run-trend-point"><span class="hx-run-trend-date">'+escape(r.date)+'</span>'+
  '<span class="hx-run-trend-bar"><span style="width:'+Math.max(2,Math.round(100*r.distanceKm/max))+'%"></span></span>'+
  '<strong>'+r.distanceKm.toFixed(2)+' km</strong></li>').join('');
 return '<section class="hx-card hx-optional">'+shell+
  '<p class="hx-run-trend-source h3-trend-meta">'+(language==='en'?'Manual · last '+actual.length+' records':'手入力・直近'+actual.length+'件')+'</p>'+
  '<ol class="hx-run-trend-list" aria-label="保存済み手入力走行の距離（活動1件ごと）">'+items+'</ol>'+
  '</section>';
}
export function reflectionCard(savedRuns,noteState,language='ja',{gpsRows=[],gpsOk=true}={}){
 const t=(ja,en)=>language==='en'?en:ja,shell=head(t('記録ファイル','Record Files'),'learn'),wrap=body=>'<section class="hx-card hx-reflection-card">'+shell+body+'</section>';
 const manualOk=savedRuns?.ok===true&&Array.isArray(savedRuns.records),notesOk=noteState?.canSave===true&&Array.isArray(noteState.notes),partial=!manualOk||!gpsOk||!notesOk;
 const runs=[...(manualOk?savedRuns.records.filter(r=>findLinkableRun(savedRuns,r?.id)).map(r=>({...r,sourceType:'MANUAL'})):[]),...(gpsOk?gpsRows.filter(r=>r.sourceType==='GPS_V2'&&/^gps-v2-[a-z0-9-]{8,64}$/.test(r.id)):[])].sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt||'').localeCompare(a.createdAt||'')||a.id.localeCompare(b.id));
 const linked=r=>notesOk&&r.sourceType==='MANUAL'?noteState.notes.filter(n=>n.recordId===r.id&&typeof n.text==='string'&&n.text.trim()):[];
 const countText=r=>r.sourceType==='GPS_V2'?t('GPSのメモは開いて確認','GPS · open to read notes'):notesOk?t('記事メモ '+linked(r).length+'件',linked(r).length+(linked(r).length===1?' article note':' article notes')):t('記事メモを確認できません','Article notes unavailable');
 const href=r=>'#/result?'+(r.sourceType==='GPS_V2'?'gps=':'record=')+encodeURIComponent(r.id)+'&amp;report=1';
 const fmt=r=>language==='en'?r.date:`${Number(r.date.slice(0,4))===new Date().getFullYear()?'':r.date.slice(0,4)+'年'}${Number(r.date.slice(5,7))}月${Number(r.date.slice(8,10))}日`;
 const error=partial?`<p role="status">${t('一部の記録・メモを確認できません。','Some records or notes are unavailable.')}</p>`:'';
 if(!runs.length)return wrap(error+`<p>${partial?t('確認できた走行記録はありません。','No verified runs.'):t('走行記録を保存すると記録ファイルを確認できます。','Save an activity to view its Record File.')}</p>`);
 const hasMemo=r=>r.sourceType==='MANUAL'&&(linked(r).length>0||[r.memo,r.draft?.bodyObservation,r.draft?.environmentNote].some(x=>typeof x==='string'&&x.trim()));
 const recent=runs.find(hasMemo)||runs[0],last=linked(recent).slice().sort((a,b)=>(b.updatedAt||b.createdAt||'').localeCompare(a.updatedAt||a.createdAt||''))[0];
 const preview=last?Array.from(last.text).slice(0,100).join(''):'';
 const row=r=>`<li><a class="hx-reflection-row" href="${href(r)}"><span><strong>${escape(fmt(r))} · ${r.sourceType==='GPS_V2'?'GPS':t('手入力','Manual')}</strong><small>${escape(r.distanceKm.toFixed(2))} km · ${escape(activityDuration(r.durationSeconds))}</small><small>${escape(countText(r))}</small></span><span aria-hidden="true">›</span></a></li>`;
 return wrap(error+`<div class="hx-reflection-latest"><small>${hasMemo(recent)?t('直近のメモがある手入力記録','Recent manual run with notes'):t('直近の記録','Recent record')}</small><div class="hx-journal-heading"><strong>${escape(fmt(recent))}</strong><span class="hx-journal-source">${recent.sourceType==='GPS_V2'?'GPS':t('手入力','Manual')}</span></div><div class="hx-reflection-facts"><div><small>${t('距離','Distance')}</small><b>${escape(recent.distanceKm.toFixed(2))} km</b></div><div><small>${recent.sourceType==='GPS_V2'?t('測定中の時間','Active time'):t('経過時間','Elapsed')}</small><b>${escape(activityDuration(recent.durationSeconds))}</b></div><div><small>${t('平均ペース','Avg pace')}</small><b>${escape(paceClock(averagePaceSeconds(recent.durationSeconds,recent.distanceKm)))}<em> /km</em></b></div></div>${preview?`<p data-user-authored class="hx-reflection-preview">${escape(preview)}${Array.from(last.text).length>100?'…':''}</p>`:''}<small>${escape(countText(recent))}</small><a class="hx-condition-explore" href="${href(recent)}">${t('記録ファイルを開く','Open Record File')} ›</a></div>${runs.length>1?`<details class="hx-reflection-archive"><summary>${t('過去の記録ファイル','Previous Record Files')} (${runs.length-1})</summary><ul>${runs.filter(r=>r.id!==recent.id||r.sourceType!==recent.sourceType).map(row).join('')}</ul></details>`:''}`);
}
export function conditionPanel(storage,selectedDate=todayLocal(),deletePendingDate=null){
 const state=readConditions(storage),chartEntries=state.entries;
 state.deletePendingDate=deletePendingDate;
 const existing=state.entries.find(x=>x.date===selectedDate);
 const mode=existing?.sleepMinutes===null?"none":existing?.sleepSource==="clock"||!existing?"clock":"duration";
 const feeling=existing?.feeling||"";
 // A first-time answer must never be inferred from a pre-selected neutral category.
 const opts='<option value=""'+(feeling===""?' selected':'')+'>未回答</option>'+FEELINGS.map(v=>'<option value="'+escape(v)+'"'+(feeling===v?' selected':'')+'>'+escape(v)+'</option>').join("");
 const bars=chartEntries.some(e=>Number.isInteger(e.sleepMinutes))?sevenBars(chartEntries):'<p class="hx-no-sleep">睡眠の記録はまだありません</p>';
 const durationHours=Number.isInteger(existing?.sleepMinutes)?Math.floor(existing.sleepMinutes/60):"";
 const durationMinutes=Number.isInteger(existing?.sleepMinutes)?existing.sleepMinutes%60:"";
 const bed=existing?.sleepSource==="clock"?existing.bedTime:"";
 const wake=existing?.sleepSource==="clock"?existing.wakeTime:"";
 const dayRule=existing?.sleepSource==="clock"?existing.bedDayRule:"auto";
 const modeButtons=[["clock","時刻から入力"],["duration","合計時間だけ"],["none","睡眠は未入力"]].map(([value,label])=>
  '<button type="button" data-sleep-mode="'+value+'" class="'+(mode===value?'is-selected':'')+'" aria-pressed="'+String(mode===value)+'">'+label+'</button>').join("");
 const dayRadios=[["auto","自動判定"],["previous","前日に就寝"],["same","当日に就寝"]].map(([v,label])=>
  '<label class="hx-day-radio"><input type="radio" name="bedDayRule" value="'+v+'"'+(dayRule===v?' checked':'')+'><span>'+label+'</span></label>').join("");
 return '<div class="hx-overlay" data-home-overlay><section class="hx-dialog hx-condition-dialog" role="dialog" aria-modal="true" aria-labelledby="hx-dialog-label">'+
 '<header class="hx-dialog-head"><h2 id="hx-dialog-label">コンディション</h2><button class="hx-dialog-close" data-home-close aria-label="コンディションを閉じる" type="button">×</button></header>'+'<div class="hx-dialog-scroll">'+

 '<form data-condition-form novalidate><h3>任意の生活記録</h3>'+
 '<label class="hx-date-row"><span>日付</span><span class="rl-date-control"><span class="rl-date-value" data-date-display aria-hidden="true">'+selectedDate.replaceAll("-", "/")+'</span><svg class="rl-date-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></svg><input type="date" name="date" required value="'+selectedDate+'" aria-label="生活記録の日付"></span></label>'+
 '<section class="hx-sleep-section" aria-label="睡眠の記録"><div class="hx-sleep-head"><h3>睡眠の記録</h3></div>'+
 '<input type="hidden" name="sleepMode" value="'+mode+'"><div class="hx-sleep-modes" role="group" aria-label="睡眠の入力方法">'+modeButtons+'</div>'+
 '<div data-sleep-panel="clock"'+(mode!=="clock"?' hidden':'')+'><div class="hx-time-grid">'+
 '<label class="hx-time-card"><span class="hx-time-label">'+icon("moon")+' 就寝</span><span class="hx-time-control"><span data-time-display="bedTime" aria-hidden="true">'+escape(bed||"時刻を選択")+'</span><svg viewBox="0 0 24 24" class="hx-time-clock" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg><input type="time" name="bedTime" value="'+escape(bed)+'" aria-label="就寝時刻"></span><small>起床日より前の場合もあります</small></label>'+
 '<label class="hx-time-card"><span class="hx-time-label">☀ 起床</span><span class="hx-time-control"><span data-time-display="wakeTime" aria-hidden="true">'+escape(wake||"時刻を選択")+'</span><svg viewBox="0 0 24 24" class="hx-time-clock" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg><input type="time" name="wakeTime" value="'+escape(wake)+'" aria-label="起床時刻"></span><small>記録した日の時刻</small></label></div>'+
 '<details class="hx-day-details"><summary>就寝日を修正</summary><div class="hx-day-options">'+dayRadios+'</div></details></div>'+
 '<div data-sleep-panel="duration"'+(mode!=="duration"?' hidden':'')+'><div class="hx-duration-entry"><strong>覚えている睡眠時間</strong><div class="hx-duration-grid">'+
 '<label>時間<input type="number" inputmode="numeric" name="durationHours" min="0" max="23" step="1" placeholder="例：7" value="'+durationHours+'" aria-label="睡眠時間（時間）"></label>'+
 '<label>分<input type="number" inputmode="numeric" name="durationMinutes" min="0" max="59" step="1" placeholder="例：30" value="'+durationMinutes+'" aria-label="睡眠時間（分）"></label></div>'+
 '<div class="hx-duration-picks" role="group" aria-label="分を簡単に選択">'+
 [0,15,30,45].map(v=>'<button type="button" data-duration-minute="'+v+'" aria-pressed="'+String(durationMinutes!==""&&Number(durationMinutes)===v)+'">'+String(v).padStart(2,"0")+'分</button>').join("")+
 '</div><small>分は1分単位で直接入力もできます。</small></div></div>'+
 '<div class="hx-sleep-result" aria-live="polite"><div data-sleep-result-label></div><strong data-sleep-result>—</strong><p data-sleep-result-note></p><small>時刻からの計算は実際に眠っていた時間とは異なる場合があります。</small></div></section>'+
 '<label>起床時の調子（任意）<select name="feeling">'+opts+'</select></label>'+
 '<fieldset class="hx-daily-state"><legend>その日の疲れ・気分（任意）</legend><p>この日に感じたことを選んでください。複数選択できます。</p><div class="hx-daily-choices">'+Object.entries(DAILY_STATE_LABELS).map(([key,label])=>'<label><input type="checkbox" name="dailyChoices" value="'+key+'" '+(existing?.dailyState?.choices.includes(key)?'checked':'')+'><span>'+label+'</span></label>').join('')+'</div><details><summary>この項目の見方</summary><p>本人が選んだ生活上の状態を記録します。疲労の種類や原因を判定する尺度ではありません。</p><p>疲労を多面的に捉える研究を参考にした独自の記録項目です。</p><p class="hx-source-note">Smets et al. (1995). The Multidimensional Fatigue Inventory (MFI) psychometric qualities of an instrument to assess fatigue. PMID: 7636775.</p><p>産業疲労研究会「自覚症しらべ」（調査ツール）</p></details></fieldset>'+
 '<label>生活のメモ（任意）<textarea name="memo" maxlength="160" rows="2">'+escape(existing?.memo||"")+'</textarea></label>'+
 '<p class="hx-form-error" data-sleep-error role="alert" hidden></p>'+
 '<div class="hx-dialog-foot"><button type="button" data-home-close>キャンセル</button><button type="submit" class="hx-save" '+(!state.canSave?'disabled':'')+'>保存</button></div></form>'+
 (existing?'<div class="hx-delete-record">'+
 (state.deletePendingDate===selectedDate?'<p>選択した'+escape(selectedDate)+'の生活記録だけを削除します。関連する気づきや問いは他の保存先に残りますが、元の記録がない旨を表示します。</p><button type="button" data-condition-delete-confirm="'+escape(selectedDate)+'">この日の記録を削除する</button><button type="button" data-condition-delete-cancel>削除しない</button>':
 '<button type="button" data-condition-delete-start="'+escape(selectedDate)+'">この日の生活記録を削除…</button>')+
 '</div>':'')+
 '<div class="hx-dialog-trend"><h3>睡眠・就床の記録推移</h3>'+bars+'</div>'+
 (!state.canSave?'<p class="hx-warning">'+escape(state.reason)+'</p>':'')+'</div></section></div>';
}
export function achievementPanel(savedRuns={ok:true,records:[]}){
 const r=achievementSummary(savedRuns);
 const labels=['初回の走行記録を保存','30分以上の走行記録を保存','累計50 km','累計100 km'];
 const shortLabels=['初回の走行','30分以上の走行','累計50 km','累計100 km'];
 const body=!r.ok?'<p role="alert">'+escape(r.reason)+'。元のデータは変更しません。</p>'
 :'<div class="hx-ach-summary" aria-label="保存済み手入力走行の集計"><div><small>保存済み手入力走行</small><strong>'+r.runs+' 件</strong></div><div><small>累計走行距離</small><strong class="hx-ach-distance">'+escape(achievementDistanceText(r.distance))+' <span class="hx-ach-unit">km</span></strong></div></div>'+
 '<h3 class="hx-ach-section-title">4つの節目</h3>'+
 '<div class="hx-ach-grid hx-ach-milestones" role="list" aria-label="走行記録に基づく4つの節目">'+labels.map((label,i)=>
 '<div class="hx-ach-milestone '+(r.achieved[i]?'is-earned':'is-unearned')+'" role="listitem" aria-label="'+label+'（'+(r.achieved[i]?'達成':'未達成')+'）">'+
 '<div class="hx-ach-milestone-symbol" aria-hidden="true">'+designMark(i)+'</div>'+
 '<strong class="hx-ach-milestone-label">'+(i===1?'<span class="hx-ach-phrase">30分以上</span><wbr><span class="hx-ach-phrase">の走行</span>':shortLabels[i])+'</strong>'+
 '<small class="hx-ach-milestone-status">'+(r.achieved[i]?'達成':'未達成')+'</small></div>').join('')+'</div>'+
 ''+
 '';
 return '<div class="hx-overlay" data-home-overlay><section class="hx-dialog hx-ach-dialog" role="dialog" aria-modal="true" aria-labelledby="hx-ach-label"><header class="hx-dialog-head"><h2 id="hx-ach-label">実績</h2><details class="rl-screen-help hx-ach-help"><summary aria-label="実績の対象と節目について">？</summary><p><span>この端末に保存した手入力の走行記録だけが対象です。GPSの未保存データや入力途中の内容は含みません。</span><span>節目は記録を振り返るための表示であり、健康状態・走力の判定や達成の推奨ではありません。</span></p></details><button type="button" class="hx-dialog-close" data-home-close aria-label="実績詳細を閉じる">×</button></header><div class="hx-dialog-scroll">'+body+'</div></section></div>';
}

// Read-only home calendar: day-level juxtaposition, never a guessed completion link.
export function projectPracticeCalendar({storage,manual,gpsRows=[],gpsOk=false,rests,date}){
 const plans=readPracticeWeeks(storage),start=monday(date),end=addDays(start,6);
 const week=plans.ok?plans.weeks.find(w=>w.start===start):null;
 const sourceOk={manual:manual?.ok===true&&Array.isArray(manual.records),gps:gpsOk===true,rest:rests?.ok===true&&Array.isArray(rests.records)};
 const records=[];
 if(sourceOk.manual)for(const r of manual.records){if(!findLinkableRun(manual,r.id))continue;records.push({id:r.id,date:r.date,kind:r.draft?.activityGait??'UNKNOWN',source:'manual',km:r.distanceKm,seconds:r.durationSeconds,href:'#/result?record='+encodeURIComponent(r.id)});}
 if(sourceOk.gps)for(const r of gpsRows){if(r.sourceType!=='GPS_V2'||typeof r.id!=='string'||!/^gps-v2-[0-9a-z-]{8,64}$/.test(r.id))continue;records.push({id:r.id,date:r.date,kind:r.activityGait??'UNKNOWN',source:'gps',km:r.distanceKm,seconds:r.durationSeconds,href:'#/result?gps='+encodeURIComponent(r.id)});}
 if(sourceOk.rest)for(const r of rests.records){if(r.type==='rest')records.push({id:r.id,date:r.date,kind:'rest',source:'rest',href:'#/history?rest='+encodeURIComponent(r.id)});}
 return {start,end,selected:date,planOk:plans.ok,weekSaved:!!week,sourceOk,days:Array.from({length:7},(_,i)=>{const d=addDays(start,i);return {date:d,plan:week?.days[i]??null,records:records.filter(r=>r.date===d)};})};
}
export function practiceCalendarCard(model,language='ja',today=todayLocal()){
 const en=language==='en',t=(ja,eng)=>en?eng:ja,fmt=d=>en?d:`${Number(d.slice(5,7))}/${Number(d.slice(8,10))}`;
 const types={run:t('走行','Run'),walk:t('歩行','Walk'),rest:t('休養','Rest'),unset:t('未定','Unset')};
 const kinds={RUNNING:t('ランニング','Running'),JOGGING:t('ジョギング','Jogging'),WALK:t('歩行','Walking'),RUN_WALK:t('走歩交互','Run/walk'),rest:t('休養日','Rest day'),UNKNOWN:t('種別未設定','Type unspecified')};
 const partial=Object.values(model.sourceOk).some(v=>!v),date=model.selected,d=model.days.find(x=>x.date===date),plan=d?.plan;
 const weekLabel=`${fmt(model.start)} — ${fmt(model.end)}`;const detailDate=en?date:`${Number(date.slice(0,4))}年${Number(date.slice(5,7))}月${Number(date.slice(8,10))}日（${["月","火","水","木","金","土","日"][model.days.findIndex(x=>x.date===date)]}）`;
 const nav=`<div class="hc-nav"><button type="button" data-home-cal-date="${addDays(date,-7)}" aria-label="${t('前の週','Previous week')}">‹</button><strong>${escape(weekLabel)}</strong><button type="button" data-home-cal-date="${addDays(date,7)}" aria-label="${t('次の週','Next week')}">›</button></div>${model.start!==monday(today)?`<button type="button" class="hc-today" data-home-cal-date="${today}">${t('今週へ戻る','Return to this week')}</button>`:''}`;
 const cells=model.days.map((x,i)=>{const kind=x.plan?.type,pl=model.planOk?(kind?types[kind]:t('未保存','No plan')):t('確認不可','Unavailable');const count=x.records.length;const status=count?`${count}${partial?'+':''}`:partial?'?':'—';const mark=!model.planOk?'?':!kind?'—':kind==='unset'?'·':kind==='run'?t('走','R'):kind==='walk'?t('歩','W'):t('休','Rest');return `<button type="button" class="hc-day" data-home-cal-date="${x.date}" aria-haspopup="dialog" aria-pressed="${x.date===date}" ${x.date===today?'aria-current="date"':''} aria-label="${escape(x.date+' '+pl+' '+t('保存記録','Records')+' '+status)}"><span>${(en?['M','T','W','T','F','S','S']:['月','火','水','木','金','土','日'])[i]}</span><strong>${Number(x.date.slice(-2))}</strong><small class="hc-plan-kind" data-kind="${kind||'none'}"><span class="hc-fallback-label">${t('予定','Plan')} </span>${escape(mark)}</small><b class="hc-count" data-records="${count>0}"><span class="hc-fallback-label">${t('記録','Log')} </span>${count===1&&!partial?'<span class="h2-log-mark" aria-hidden="true">✓</span>':status}</b></button>`;}).join('');
 const planText=!model.planOk?t('保存予定を読み取れません','Saved plans unavailable'):!plan?t('この週の保存予定はありません','No saved plan for this week'):types[plan.type];
 const details=plan&&['run','walk'].includes(plan.type)?[plan.type==='run'?plan.runKm:plan.walkKm,plan.type==='run'?plan.runMin:plan.walkMin]:null;
 const amount=details?`<p>${details[0]===null?t('距離未設定','Distance unset'):details[0]+' km'} · ${details[1]===null?t('時間未設定','Time unset'):details[1]+t('分',' min')}</p>`:'';
 const effort=plan?.type==='run'&&plan.effort!=='unset'?`<p>${escape(effortLabel(plan.effort,language))}</p>`:'';
 const actual=d.records.map(r=>`<li><a href="${escape(r.href)}">${escape(kinds[r.kind]??kinds.UNKNOWN)} · ${r.source==='gps'?'GPS':t('手入力','Manual')}${r.kind==='rest'?'':`<span>${Number.isFinite(r.km)?r.km.toFixed(2)+' km':'—'} · ${activityDuration(r.seconds)} (${r.source==='gps'?t('測定中','active'):t('経過','elapsed')})</span>`}</a></li>`).join('');
 return '<section class="hx-card hx-practice-calendar">'+head(t('練習カレンダー','Training calendar'),'learn',`<button type="button" class="hc-help" data-home-cal-help aria-label="${t('カレンダーの記号','Calendar symbols')}" aria-haspopup="dialog">？</button>`) +`<dialog class="hc-dialog" data-home-cal-help-dialog aria-labelledby="hc-help-title"><div class="hc-dialog-head"><h3 id="hc-help-title">${t('カレンダーの記号','Calendar symbols')}</h3><button type="button" data-home-cal-help-close aria-label="${t('閉じる','Close')}">×</button></div><p class="hc-legend">${t('走：走行　歩：歩行　休：休養　·：未定　—：未保存','R: run · W: walk · Rest · ·: unset · —: unsaved')}<br>${t('記録：✓ は1件、2以上は件数、— は記録なし。予定達成の判定ではありません。','Log: ✓ one record, 2+ count, — none. Not plan completion.')}${partial?t('。? は確認不可、+ は一部未確認。','; ? unavailable, + partial.'):''}</p></dialog>`+nav+`<div class="hc-week"><div class="hc-track-labels" aria-hidden="true"><span></span><span></span><span>${t('予定','Plan')}</span><span>${t('記録','Log')}</span></div><div class="hc-grid">${cells}</div></div><p class="h2-calendar-note">${t('✓ 記録あり（予定達成の判定なし）','✓ Record present (not plan completion)')}</p><dialog class="hc-dialog" data-home-cal-dialog aria-labelledby="hc-dialog-title"><div class="hc-dialog-head"><h3 id="hc-dialog-title">${escape(detailDate)}</h3><button type="button" data-home-cal-close autofocus aria-label="${t('閉じる','Close')}">×</button></div><div class="hc-details"><section><h4>${t('練習予定','Plan')}</h4><strong>${escape(planText)}</strong>${amount}${effort}</section><section><h4>${t('同日の保存記録','Saved records on this day')}</h4>${actual?`<ul>${actual}</ul>`:partial?`<p>${t('確認できた記録はありません','No verified records')}</p>`:`<p>${t('保存記録なし','No saved records')}</p>`}${partial?`<p role="status">${t('読み取れない記録があります。未実施とは判断しません。','Some records unavailable. This does not establish inactivity.')}</p>`:''}</section></div><p class="hc-legend">${t('予定と記録を日付で並べています。達成・未達成は判定しません。','Plans and records share a date, not a completion status.')}</p><a class="hx-condition-explore" href="#/practice?date=${encodeURIComponent(date)}">${t('この日の練習設計を開く','Open this day in training design')} ›</a></dialog></section>`;
}
export function compactConditionCard(storage,language='ja'){
 const t=(a,b)=>language==='en'?b:a,state=readConditions(storage),today=state.entries.find(x=>x.date===todayLocal());
 const sleep=today?.sleepMinutes==null?t('未入力','Unentered'):language==='en'?`${Math.floor(today.sleepMinutes/60)}h ${today.sleepMinutes%60}m`:sleepText(today.sleepMinutes);
 const label=today?.sleepSource==='clock'?t('就床時間','Time in bed'):t('睡眠時間','Sleep duration');
 return `<section class="hx-card hx-compact-card">${head(t('コンディション','Condition'),'moon')}${!state.canSave?`<p role="alert">${t('記録を確認できません','Records unavailable')}</p>`:`<div class="hc-mini-metric"><small>${label}</small><strong>${escape(sleep)}</strong></div><div class="hc-mini-metric"><small>${t('起床時の調子','On waking')}</small><strong>${escape(today?.feeling||t('未入力','Unentered'))}</strong></div>`}<button type="button" class="hc-mini-link h4-condition-record" data-condition-open>${t('記録・編集','Log / edit')} ›</button></section>`;
}
export function compactAchievementCard(savedRuns,language='ja'){
 const t=(a,b)=>language==='en'?b:a,m=achievementSummary(savedRuns);
 return `<section class="hx-card hx-compact-card">${head(t('実績','Milestones'),'trophy')}${!m.ok?`<p role="alert">${t('実績を確認できません','Milestones unavailable')}</p>`:`<div class="hc-mini-metric"><small>${t('累計距離（手入力）','Recorded distance')}</small><strong>${escape(achievementDistanceText(m.distance))} km</strong></div><div class="hc-mini-metric"><small>${t('手入力の運動記録','Manual activities')}</small><strong>${m.runs}${t('件','')}</strong></div>`}<button type="button" class="hc-mini-link" data-achievement-open>${t('詳細','Details')} ›</button></section>`;
}
