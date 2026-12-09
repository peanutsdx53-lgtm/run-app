import {bindViewSwitch,disposeViewSwitch} from './navigationMotion.js';
import {findLinkableRun,linkedReflectionNotes} from './noteRunLink.js';
import {readCourseDraft} from './explorationReadAdapter.js';
import {recordedSurfaceContext} from './explorationEvidenceView.js';
import {articleByTopic} from './explorationV2Model.js';
const currentTopicId=id=>articleByTopic(id)?.topicId??null;
import {activityDuration,averagePaceSeconds,paceClock} from './activityDisplay.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tx=(l,ja,en)=>l==='en'?en:ja;
export function assembleRunArticle(snapshot,id,language='ja'){
 const l=language==='en'?'en':'ja',t=(a,b)=>tx(l,a,b),scoped=linkedReflectionNotes(snapshot,id),run=findLinkableRun(snapshot?.manualRuns,id);
 if(scoped.status!=='ready'||!run)return {ok:false,status:scoped.status};
 if(scoped.notes.some(n=>typeof n.id!=='string'||!n.id||typeof n.text!=='string'||!n.text.trim())||new Set(scoped.notes.map(n=>n.id)).size!==scoped.notes.length)return {ok:false,status:'invalid-notes'};
 const title=n=>articleByTopic(n.topicId)?.content[l].title||t('テーマ未設定','No topic');
 const rof=v=>Number.isInteger(v)&&v>=0&&v<=10?`${v} / 10`:t('未回答','Unanswered');
 const facts=[[t('距離','Distance'),`${run.distanceKm.toFixed(2)} km`],[t('経過時間','Elapsed time'),activityDuration(run.durationSeconds)],[t('平均ペース','Average pace'),`${paceClock(averagePaceSeconds(run.durationSeconds,run.distanceKm))} /km`]];
 const conditions=[];const d=run.draft||{},course=readCourseDraft(d);
 if(course.status==='complete'&&course.mode==='flat')conditions.push([t('坂道','Slope'),t('ほぼ平坦（本人入力）','Mostly flat (self-reported)')]);
 else if(course.status==='complete')for(const [key,ja,en] of [['up','上り割合','Uphill share'],['flat','平坦割合','Flat share'],['down','下り割合','Downhill share']])conditions.push([t(ja,en),`${course.shares[key]}%`]);
 const surfaceLabels={paved:['舗装路','Paved road'],track:['競技場走路','Track'],treadmill:['トレッドミル','Treadmill'],soil:['土','Soil'],trail:['トレイル','Trail'],naturalGrass:['天然芝','Natural grass'],artificialTurf:['人工芝','Artificial turf'],sand:['砂','Sand']};
 if(d.surfaceMode==='SINGLE'&&Object.hasOwn(surfaceLabels,d.primarySurface))conditions.push([t('路面','Surface'),surfaceLabels[d.primarySurface][l==='en'?1:0]]);
 if(d.temperatureC!==null&&d.temperatureC!==undefined&&String(d.temperatureC).trim()!==''&&Number.isFinite(Number(d.temperatureC))&&Number(d.temperatureC)>=-50&&Number(d.temperatureC)<=60)conditions.push([t('気温','Temperature'),`${Number(d.temperatureC)} °C`]);
 return {ok:true,id:run.id,language:l,date:run.date,facts,conditions,originalMemo:typeof run.memo==='string'?run.memo:'',rof:[[t('運動前','Before exercise'),rof(run.rofBefore)],[t('運動後','After exercise'),rof(run.rofAfter)]],notes:scoped.notes.map(n=>({id:n.id,topic:currentTopicId(n.topicId)||null,title:title(n),text:n.text}))};
}
const style=`.run-article{min-width:0;overflow-wrap:anywhere;line-height:1.75;font-size:1rem;text-align:start}.run-article h2{font-size:1.5rem;line-height:1.35;margin:0 0 .35rem}.run-article h3{font-size:1.25rem;line-height:1.4;margin:1.6rem 0 .45rem}.run-article h4{font-size:1.05rem;line-height:1.5;margin:0 0 .3rem}.run-article p{margin:.45rem 0;white-space:pre-wrap}.run-article small{font-size:.875rem}.run-article dl{margin:.75rem 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,5.7rem),1fr));gap:.75rem}.run-article dl div{border-top:1px solid var(--rl-theme-divider,#71909c);padding-top:.4rem;min-width:0}.run-article dt{font-size:.875rem}.run-article dd{margin:0;font-weight:700;font-variant-numeric:tabular-nums}.run-article .ra-note{margin:.9rem 0;padding-bottom:.85rem;border-bottom:1px solid var(--rl-theme-divider,#71909c)}.run-article-controls{display:grid;gap:.7rem;margin:1rem 0;min-width:0}.run-article-controls small{line-height:1.6}.run-article-disclosure{min-width:0;margin:1.2rem 0;padding:1rem;border:1px solid var(--rl-theme-divider,#71909c);border-radius:12px;overflow-wrap:anywhere}.run-article-disclosure summary{cursor:pointer;min-height:44px;font-weight:700;font-size:1.15rem;line-height:1.5}:host([data-result-theme="light"]) .run-article-disclosure{background:#f7fafb;color:#18333e;border-color:#bacbd0}:host([data-result-theme="light"]) .run-article-disclosure :is(h2,h3,h4,p,dt,dd,small,summary,label,a){color:#18333e!important;-webkit-text-fill-color:#18333e!important}:host([data-result-theme="light"]) .run-article-disclosure a{text-decoration:underline}`;
export function articleMarkup(m){
 const t=(a,b)=>tx(m.language,a,b),groups=new Map();for(const n of m.notes){const key=n.topic||'legacy:'+n.id;if(!groups.has(key))groups.set(key,{title:n.title,notes:[]});groups.get(key).notes.push(n);}const dl=rows=>`<dl>${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
 return `<article class="run-article" data-user-authored><small>${esc(t('手入力の走行記録','Manual run record'))}</small><h2>${esc(m.date?(m.language==='ja'&&/^\d{4}-\d{2}-\d{2}$/.test(m.date)?`${Number(m.date.slice(0,4))}年${Number(m.date.slice(5,7))}月${Number(m.date.slice(8,10))}日`:m.date):t('日付未取得','Date unavailable'))}</h2>${dl(m.facts)}${m.conditions.length?`<h3>${t('走行条件','Running conditions')}</h3>${dl(m.conditions)}`:''}${m.rof.length?`<h3>${t('運動前後の疲労感','Fatigue before and after exercise')}</h3>${dl(m.rof)}`:''}${m.originalMemo?`<h3>${t('記録時のメモ','Note at entry')}</h3><p>${esc(m.originalMemo)}</p>`:''}<h3>${t('探究で残したメモ','Exploration notes')}</h3>${m.notes.length?[...groups.values()].map(g=>`<section class="ra-note"><h4>${esc(g.title)}</h4>${g.notes.map(n=>`<p>${esc(n.text)}</p>`).join('')}</section>`).join(''):`<p>${t('この走行の探究メモはまだありません。','No exploration notes for this run yet.')}</p>`}</article>`;
}
export function reportDisclosure(snapshot,id,language,open=false,editHref=null){
 const m=assembleRunArticle(snapshot,id,language),t=(a,b)=>tx(language,a,b);if(!m.ok)return '';
 return `<details class="run-article-disclosure" data-run-article data-user-authored ${open?'open':''}><summary>${t('記録ファイル','Record File')}</summary><style>${style}</style><div data-run-article-preview>${articleMarkup(m)}</div><div class="run-article-controls"><small>${t('保存した走行情報と探究メモがまとまります。探究メモを追加・修正すると、次に開いたときに反映されます。','Your saved run details and exploration notes are collected here. Add or edit notes and the changes will appear the next time you open this reflection.')}</small>${editHref?`<a href="${esc(editHref)}">${m.notes.length?t('探究メモを確認・修正','Review or edit exploration notes'):t('探究でメモを残す','Write an exploration note')}</a>`:''}</div></details>`;
}

// A reflection is a read-only view, not a newly persisted copy of the source records.
// Private GPS notes and post-hoc annotations are read only when the report route is opened.
const memoFields=[['bodyObservation','身体の観察','Body observations'],['environmentNote','環境メモ','Environment note'],['memo','走行時のメモ','Run note']];
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const score=v=>Number.isInteger(v)&&v>=0&&v<=10?v:null;
// Display of recorded answers, not a clinical classification or a new score.
export function fatigueReflectionMarkup(before,after,language='ja'){
 const t=(a,b)=>tx(language,a,b),vs=[score(before),score(after)],labels=[t('運動前','Before'),t('運動後','After')],both=vs.every(v=>v!==null),delta=both?vs[1]-vs[0]:null;
 const signed=delta>0?'+'+delta:String(delta??'');
 const row=(v,i)=>`<div class="ra-fatigue-row ra-fatigue-${i}"><div class="ra-fatigue-head"><span class="ra-time-label">${labels[i]}</span><span class="ra-score">${v===null?'<span class="ra-unanswered">'+t('未回答','Unanswered')+'</span>':'<strong>'+v+'</strong><small> / 10</small>'}</span></div>${v===null?'<p class="ra-muted">'+t('回答が記録されていません。','No recorded answer.')+'</p>':`<div class="ra-scale" role="img" aria-label="${labels[i]} ${v}/10"><div class="ra-scale-track"><span class="ra-scale-fill" style="width:${v*10}%"></span>${Array.from({length:11},(_,j)=>'<i class="ra-scale-tick" style="left:'+j*10+'%"></i>').join('')}<span class="ra-scale-dot" style="left:${v*10}%"></span></div><div class="ra-scale-labels"><span>0</span><span>5</span><span>10</span></div></div>`}</div>`;
 return `<section class="ra-fatigue"><h2>${t('今回の疲労感','Fatigue for this activity')}</h2><p class="ra-muted">${t('本人が回答したROF（0〜10）','Self-reported ROF (0–10)')}</p><div class="ra-change"><span>${t('回答値の差（運動後 − 運動前）','Difference (after − before)')}</span><strong>${both?signed+' '+t('点','points'):t('比較できません','Not comparable')}</strong><p>${both?(delta===0?t('回答値は同じでした。','The answers were the same.'):delta>0?t('運動後の回答値が高くなっています。','The answer after exercise is higher.'):t('運動後の回答値が低くなっています。','The answer after exercise is lower.')):t('両方の回答がある場合に差を表示します。','Both answers are needed to show the difference.')}</p></div><div class="ra-fatigue-pair">${vs.map(row).join('')}</div><p class="ra-muted">${t('その時点で感じた疲れの記録です。色は回答時点の区別であり、危険度・回復状態を示しません。','These are feelings reported at each time. Colors distinguish the time of the response, not risk or recovery.')}</p></section>`;
}
// Recognize only exact, canonical selector lines; retain all ambiguous or free
// text verbatim, including multiple selector lines as separate observations.
function environmentProjection(value,l){
 const t=(a,b)=>tx(l,a,b),weather={'晴れ':'Sunny','くもり':'Cloudy','雨':'Rain','雪':'Snow'},flags={'風が強い':'Strong wind','湿度が高い':'High humidity'},rows=[],raw=[];
 for(const line of String(value??'').split('\n')){
  const prefix='【本人申告の環境選択】';
  if(!line.startsWith(prefix)){raw.push(line);continue;}
  const tokens=line.slice(prefix.length).split('、'),valid=tokens.length>0&&new Set(tokens).size===tokens.length&&tokens.filter(x=>x.startsWith('天候：')).length<=1&&tokens.every(x=>Object.hasOwn(flags,x)||x.startsWith('天候：')&&Object.hasOwn(weather,x.slice(3)));
  if(!valid){raw.push(line);continue;}
  rows.push(tokens.map(x=>x.startsWith('天候：')?t('天候：'+x.slice(3),'Weather: '+weather[x.slice(3)]):t(x,flags[x])).join(t('、',', ')));
 }
 return {rows,text:raw.join('\n')};
}
export function makeUnifiedReflection(ref,record,notesState,gpsNotes,annotations,language='ja'){
 const l=language==='en'?'en':'ja',t=(a,b)=>tx(l,a,b),manual=ref?.sourceType==='MANUAL';
 if(!record||record.id!==ref?.recordId||!['MANUAL','GPS_V2'].includes(ref?.sourceType)||!Number.isFinite(record.distanceKm)||record.distanceKm<=0)return {ok:false};
 const sec=manual?record.durationSeconds:record.activeSeconds;
 if(!Number.isFinite(sec)||sec<=0)return {ok:false};
 const d=manual?(record.draft||{}):(record.experience||{}),original=[];
 const memo=manual?record.memo:d.memo;if(nonempty(memo))original.push({title:t('記録時のメモ','Note at entry'),text:memo});
 const env=manual?environmentProjection(d.environmentNote,l):{rows:[],text:''};
 if(manual)for(const [key,ja,en] of memoFields.slice(0,2)){const value=key==='environmentNote'?env.text:d[key];if(nonempty(value))original.push({title:t(ja,en),text:value});}
 const linked=manual&&notesState?.canSave&&Array.isArray(notesState.notes)?notesState.notes.filter(n=>n?.recordId===record.id):[];
 const noteValid=linked.every(n=>nonempty(n.id)&&nonempty(n.text))&&new Set(linked.map(n=>n.id)).size===linked.length;
 const notes=manual&&noteValid?linked.map(n=>({id:n.id,topic:currentTopicId(n.topicId)||null,title:articleByTopic(n.topicId)?.content[l].title||t('テーマ未設定','No topic'),text:n.text,continued:typeof n.continuedFromNoteId==='string'&&!!n.continuedFromNoteId})):[];
 const gpsValid=!manual&&gpsNotes?.ok&&Array.isArray(gpsNotes.notes)&&gpsNotes.notes.every(n=>nonempty(n.noteId)&&nonempty(n.text))&&new Set(gpsNotes.notes.map(n=>n.noteId)).size===gpsNotes.notes.length;
 const conditions=[];
 if(manual){const base=assembleRunArticle({readable:true,notes:[],manualRuns:{ok:true,records:[record]}},record.id,l);if(base.ok)conditions.push(...base.conditions.map(([k,v])=>[k,v===t('ほぼ平坦（本人入力）','Mostly flat (self-reported)')?t('ほぼ平坦','Mostly flat'):v]));}
 const surface=recordedSurfaceContext({state:'ready',source:ref.sourceType,record});
 const names={paved:['舗装路','Paved road'],track:['競技場走路','Track'],treadmill:['トレッドミル','Treadmill'],soil:['土','Soil'],trail:['トレイル','Trail'],naturalGrass:['天然芝','Natural grass'],artificialTurf:['人工芝','Artificial turf'],sand:['砂','Sand']};
 if(surface&&surface.kind!=='manual-single')conditions.push([t('路面','Surface'),surface.items.map(x=>t(...names[x.id])+(x.share===undefined?'':' '+x.share+'%')).join(t('、',', '))]);
 const gait=manual?(d.runningFormat==='RUN_WALK'?'RUN_WALK':d.activityGait):record.activity;
 const activity=({RUNNING:t('ランニング','Running'),JOGGING:t('ジョギング','Jogging'),WALK:t('ウォーキング','Walking'),RUN_WALK:t('走歩混在','Run/walk'),MIXED:t('走歩混在','Run/walk')})[gait]||t('走行記録','Activity record');
 return {ok:true,id:record.id,manual,language:l,date:record.date,activity,course:manual?record.courseName:'',shoe:manual?record.shoeName:'',environment:env.rows,facts:[[t('距離','Distance'),record.distanceKm.toFixed(2)+' km'],[manual?t('経過時間','Elapsed time'):t('測定中の時間','Active time'),activityDuration(sec)],[t('平均ペース','Average pace'),paceClock(averagePaceSeconds(sec,record.distanceKm))+' /km']],before:manual?record.rofBefore:d.rofBefore,after:manual?record.rofAfter:d.rofAfter,conditions,original,notes,corrected:manual&&Array.isArray(record.rofCorrections)&&record.rofCorrections.length>0,notesOk:manual?notesState?.canSave===true&&Array.isArray(notesState.notes)&&noteValid:!!gpsValid,gpsNotes:gpsValid?gpsNotes.notes:[],annotations:annotations?.ok?annotations.items:[],annotationsOk:annotations?.ok===true};
}
const unifiedStyle=`<style>.ra-unified{max-width:48rem;margin:auto;padding:1rem;line-height:1.7;color:var(--rl-theme-text,#e4f3f6);overflow-wrap:anywhere;--ra-before:#8bc8d7;--ra-after:#e2bd88;--ra-panel:#173542;--ra-link:#9adfdb;--ra-line:#64818e}.ra-unified *{box-sizing:border-box}.ra-unified h1{font-size:1.65rem;margin:.5rem 0}.ra-unified h2{font-size:1.35rem;margin:0 0 .7rem}.ra-unified h3{font-size:1.16rem;margin:.5rem 0}.ra-unified h4{font-size:1rem;color:var(--ra-link);margin:.1rem 0}.ra-unified p{white-space:pre-wrap;margin:.35rem 0}.ra-unified a,.ra-result-entry a{color:var(--rl-theme-action,#9adfdb);text-decoration:underline;text-underline-offset:3px;display:inline-flex;align-items:center;min-height:44px}.ra-unified a:focus-visible{outline:3px solid var(--rl-theme-focus,#9adfdb)}.ra-unified .ra-section{margin:1.4rem 0;padding-top:1rem;border-top:1px solid var(--ra-line)}.ra-unified .ra-note{padding:.7rem 0;border-bottom:1px solid var(--ra-line)}.ra-unified .ra-note:last-child{border-bottom:0}.ra-unified .ra-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,6rem),1fr));gap:1rem;margin:.9rem 0}.ra-unified dt,.ra-unified .ra-muted{font-size:.88rem;color:var(--rl-theme-muted,#bed4de)}.ra-unified dd{margin:0;font-size:1.12rem;font-weight:700;font-variant-numeric:tabular-nums}.ra-fatigue{background:var(--ra-panel);border-radius:12px;padding:1rem;margin:1rem 0}.ra-fatigue-values{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:.5rem;align-items:center;text-align:center}.ra-fatigue-values>div{display:grid;gap:.25rem}.ra-fatigue-values strong{font-size:1.75rem;line-height:1.3}.ra-unified .ra-fatigue-values small{color:var(--rl-theme-text,#e4f3f6);font-size:.9rem}.ra-unified .ra-fatigue-values .ra-arrow{color:var(--rl-theme-muted,#bed4de)}.ra-fatigue-0{color:var(--ra-before)}.ra-fatigue-1{color:var(--ra-after)}.ra-fatigue-axis{display:block;width:100%;max-width:22rem;margin:auto}.ra-before-dot{fill:var(--ra-before);stroke:currentColor}.ra-after-dot{fill:var(--ra-after);stroke:currentColor}.ra-axis-legend{display:flex;justify-content:center;gap:1rem;flex-wrap:wrap;font-size:.85rem}.ra-actions{display:grid;gap:.25rem}.ra-result-entry{padding:0 1rem}:root[data-app-theme=light] .ra-unified{--ra-before:#23657c;--ra-after:#805016;--ra-panel:#eef5f6;--ra-link:#17665b;--ra-line:#8da7ad;color:var(--rl-theme-text,#18333e)}@media(max-width:340px){.ra-unified{padding:.6rem}}@media print{.ra-unified{display:none!important}}
.ra-file-header{display:flex;align-items:center;gap:.75rem;margin:0 0 1rem;min-width:0}.ra-file-header h1{margin:0;flex:1;min-width:0}.ra-unified .ra-file-back{flex:none;min-width:44px;justify-content:center;text-decoration:none;border:1px solid var(--ra-line);border-radius:11px;font-size:1.6rem;line-height:1;background:var(--ra-panel)}.ra-file-sheet{border:1px solid var(--ra-line);border-radius:16px;padding:clamp(.75rem,3vw,1.3rem);background:var(--rl-theme-surface,#102e3d)}.ra-file-meta{display:flex;align-items:center;justify-content:space-between;gap:.75rem;flex-wrap:wrap;border-bottom:1px solid var(--ra-line);padding:0 0 .85rem;margin:0 0 1rem}.ra-file-meta h2{font-size:1.25rem;margin:0;font-variant-numeric:tabular-nums}.ra-file-meta span{color:var(--rl-theme-muted,#bed4de);font-size:.88rem}.ra-file-record>.ra-facts:first-of-type{background:var(--ra-panel);border-radius:10px;padding:.8rem;grid-template-columns:repeat(auto-fit,minmax(min(100%,6rem),1fr))}.ra-file-record .ra-facts>div{min-width:0}.ra-memo-group{padding:1rem 0;border-top:1px solid var(--ra-line)}.ra-memo-group:first-of-type{border-top:0;padding-top:0}.ra-memo-group h3{margin:0 0 .5rem}.ra-memo-group .ra-actions{margin-top:.65rem;gap:.5rem}.ra-unified .ra-actions a{min-width:0;min-height:44px;border:1px solid var(--ra-line);border-radius:10px;padding:.55rem .7rem;text-decoration:none;justify-content:space-between;line-height:1.5}.ra-file-memos{margin-bottom:0}

/* V4 journal: B+ blue-gray frame with a quiet warm paper accent. */
.ra-unified{--ra-paper:#243442;--ra-page:#182635;--ra-panel:#2d3e48;--ra-line:#536777;--ra-ink:#eef5f8;--ra-muted:#c0d0d6;--ra-paper-accent:#e2c8a5;--ra-before:#9bcddd;--ra-after:#e2c8a5;--ra-link:#a5dfdb;--ra-control:#8cabb5;max-width:48rem;padding:clamp(.55rem,2.5vw,1rem);color:var(--ra-ink)}
:root[data-app-theme=light] .ra-unified{--ra-paper:#f8f5ee;--ra-page:#e8edf2;--ra-panel:#eee9df;--ra-line:#c6c0b4;--ra-ink:#24353c;--ra-muted:#4c6067;--ra-paper-accent:#80613c;--ra-before:#286579;--ra-after:#805b2e;--ra-link:#14675e;--ra-control:#75858a;color:var(--ra-ink)}
:root[data-app-theme] #app .app-shell:has(.ra-unified)>.main-frame,:root[data-app-theme] #app .app-shell:has(.ra-unified)>.main-frame>.main-content{background:var(--ra-page,var(--rl-v4-canvas))!important}
/* A quiet notebook margin, no decorative texture behind the text. */
.ra-unified .ra-journal-cover{background-image:linear-gradient(135deg,color-mix(in srgb,var(--ra-paper-accent) 8%,transparent),transparent 64%)}


.ra-unified{container:run-file / inline-size}
.ra-unified .ra-file-sheet{padding:0;border:0;background:transparent;box-shadow:none}
.ra-unified .ra-journal-cover{position:relative;isolation:isolate;overflow:hidden;border-radius:20px;background:linear-gradient(135deg,color-mix(in srgb,var(--ra-paper-accent) 9%,transparent),transparent 65%),var(--ra-paper);border:1px solid var(--ra-line);padding:1rem;box-shadow:var(--rl-v4-shadow);margin-bottom:.85rem}
.ra-journal-cover:before{content:"";position:absolute;inset:0 auto 0 0;width:4px;background:var(--ra-paper-accent);pointer-events:none}
.ra-unified .ra-file-meta{margin:0;padding:0 0 .65rem;border:0;align-items:center}
.ra-unified .ra-file-meta h2{font-size:.9rem;color:var(--ra-muted);letter-spacing:.02em}
.ra-unified .ra-activity-title{font-size:1.55rem;line-height:1.35;margin:0 0 .35rem}
.ra-unified .ra-source-pill{border:1px solid var(--ra-control);padding:2px 8px;border-radius:7px;color:var(--ra-muted)}
.ra-unified .ra-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,6.5rem),1fr));gap:.6rem;margin:.7rem 0 0}
.ra-unified .ra-journal-cover{container:journal-run / inline-size}
.ra-unified .ra-cover-facts{gap:0;grid-template-columns:repeat(3,minmax(0,1fr));border-block-start:1px solid var(--ra-line)}
.ra-unified .ra-cover-facts>div{min-width:0;padding:.6rem .45rem 0}
.ra-unified .ra-cover-facts>div:first-child{padding-inline-start:0}
.ra-unified .ra-cover-facts>div+div{border-inline-start:1px solid var(--ra-line)}
@container journal-run (max-width:18rem){
 .ra-unified .ra-cover-facts{grid-template-columns:1fr}
 .ra-unified .ra-cover-facts>div{display:flex;align-items:baseline;justify-content:space-between;gap:.45rem;padding:.35rem 0}
 .ra-unified .ra-cover-facts>div+div{border-inline-start:0;border-block-start:1px solid var(--ra-line)}
}
.ra-unified dt,.ra-unified .ra-muted{font-size:.84rem;color:var(--ra-muted)}

@container journal-run (max-width:11rem){
 .ra-unified .ra-cover-facts>div{display:grid;justify-content:start;gap:2px}
}
.ra-unified .ra-file-header,.ra-unified .ra-journal-cover,.ra-unified .ra-page-card{
 --ra-panel-edge:var(--ra-line);
}
.ra-unified .ra-file-header h1{text-wrap:balance;overflow-wrap:normal}
.ra-unified .ra-page-card{border-color:var(--ra-panel-edge)}
.ra-unified .ra-cover-facts dd{font-size:1.22rem;line-height:1.4;white-space:nowrap;font-variant-numeric:tabular-nums}
.ra-unified .ra-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:4px;background:var(--ra-panel);border:1px solid var(--ra-control);border-radius:15px;margin:.9rem 0;overflow:clip;overflow-clip-margin:4px}

@container run-file (max-width:18rem){
 .ra-unified .ra-tabs{grid-template-columns:minmax(0,1fr)}
}
.ra-unified .ra-tabs button{min-height:48px;min-width:0;white-space:normal;overflow-wrap:anywhere;background:transparent;color:var(--ra-ink);border:1px solid transparent;border-radius:11px;font:inherit;font-weight:700;padding:7px 4px}
.ra-unified .ra-tabs{--ra-tab-track:#2d3e48;--ra-tab-selected:#3e5360;--ra-tab-line:#8cabb5;--rl-view-track:var(--ra-tab-track);--rl-view-selection:var(--ra-tab-selected);--rl-view-line:var(--ra-tab-line);--rl-view-selected-line:var(--ra-tab-line);--rl-view-ink:var(--ra-ink);--rl-view-selected-ink:var(--ra-ink);--rl-material-selection-glint:transparent;--rl-material-selection-shadow:0 2px 6px #0002;background:var(--ra-tab-track);border-color:var(--ra-tab-line)}
:root[data-app-theme=light] .ra-unified .ra-tabs{--ra-tab-track:#e1d9cc;--ra-tab-selected:#fffaf0;--ra-tab-line:#65757a}
.ra-unified .ra-tabs button[aria-pressed=true]{background:var(--ra-tab-selected);border-color:var(--ra-tab-line);box-shadow:none;font-weight:800}
@media(min-width:801px){.ra-unified .ra-tabs{position:relative}.ra-unified .ra-tabs>[data-slide-surface]{display:none}}
@media(forced-colors:active){.ra-unified .ra-tabs button[aria-pressed=true]{border:2px solid Highlight}}

.ra-unified .ra-tabs button:focus-visible{outline:3px solid var(--rl-theme-focus);outline-offset:2px}
.ra-unified [data-ra-panel][hidden]{display:none!important}
.ra-unified .ra-page-card{border:1px solid var(--ra-line);border-radius:18px;background:var(--ra-paper);padding:1rem;margin:.85rem 0;box-shadow:var(--rl-v4-shadow)}

.ra-unified :is(.ra-activity-title,.ra-page-card h2,.ra-fatigue h2,.ra-page-card p:not([data-user-authored])){
 overflow-wrap:normal;text-wrap:balance;
}
.ra-unified .ra-page-card h2,.ra-unified .ra-fatigue h2{font-size:1.16rem;margin:0 0 .35rem}
.ra-unified .ra-condition-grid>div{border-radius:10px;background:var(--ra-panel);padding:.65rem;min-width:0}
.ra-unified .ra-condition-grid dd{font-size:.96rem;line-height:1.5}
.ra-unified .ra-fatigue{background:var(--ra-paper);padding:1rem;border:1px solid var(--ra-line);border-radius:18px;box-shadow:var(--rl-v4-shadow);margin:0 0 .85rem}
.ra-unified .ra-fatigue-pair{display:grid;gap:.85rem;margin:.9rem 0}
.ra-unified .ra-fatigue-row{background:var(--ra-panel);border-radius:12px;padding:.85rem;min-width:0}
.ra-unified .ra-fatigue-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.4rem}
.ra-unified .ra-time-label{font-weight:750;color:var(--ra-ink)}
.ra-unified .ra-score{display:flex;align-items:baseline;gap:.15rem;font-variant-numeric:tabular-nums}
.ra-unified .ra-score strong{font-size:2.25rem;line-height:1.2}.ra-unified .ra-score small{font-size:.95rem;color:var(--ra-muted)}
.ra-unified .ra-unanswered{font-size:1rem;font-weight:750;color:var(--ra-muted)}
.ra-unified .ra-scale{padding:.4rem .45rem 0}
.ra-unified .ra-scale-track{height:12px;border:1px solid var(--ra-control);border-radius:999px;position:relative;margin:.8rem 0 .35rem;background:var(--ra-paper)}
.ra-unified .ra-scale-fill{position:absolute;inset:0 auto 0 0;border-radius:999px;background:currentColor;opacity:.55}
.ra-unified .ra-scale-tick{height:5px;position:absolute;top:calc(100% + 3px);border-left:1px solid var(--ra-control)}
.ra-unified .ra-scale-dot{position:absolute;top:50%;transform:translate(-50%,-50%);width:15px;height:15px;background:currentColor;border:2px solid var(--ra-paper);border-radius:50%;box-shadow:0 0 0 1px currentColor}
.ra-unified .ra-fatigue-1 .ra-scale-dot{border-radius:3px;transform:translate(-50%,-50%) rotate(45deg)}
.ra-unified .ra-scale-labels{display:flex;justify-content:space-between;color:var(--ra-muted);font-size:.78rem;margin-top:.65rem}
.ra-unified .ra-change{border:1px solid var(--ra-line);border-radius:10px;background:var(--ra-panel);padding:.55rem .75rem;display:flex;align-items:center;flex-wrap:wrap;gap:.2rem .65rem;color:var(--ra-ink)}
.ra-unified .ra-change>span{flex:1 1 8rem;font-size:.82rem;line-height:1.4}
.ra-unified .ra-change>strong{margin-left:auto}
.ra-unified .ra-change p{flex-basis:100%;margin:0}
.ra-unified .ra-fatigue-row{padding:.55rem .75rem}
.ra-unified .ra-fatigue-pair{gap:.6rem;margin:.65rem 0}
.ra-unified .ra-scale{padding-top:0}
.ra-unified .ra-scale-track{margin-top:.45rem}
.ra-unified .ra-fatigue-row .ra-score strong{font-size:1.9rem}
.ra-unified .ra-change>strong{font-size:1.45rem;font-variant-numeric:tabular-nums}
.ra-unified .ra-change p{font-size:.88rem;color:var(--ra-muted)}
.ra-unified .ra-memo-group{padding:1rem;border:1px solid var(--ra-line);margin:.85rem 0}
.ra-unified .ra-note{padding:.8rem .75rem;border:0;border-left:3px solid var(--ra-paper-accent);background:var(--ra-panel);border-radius:0 10px 10px 0;margin:.7rem 0}
.ra-unified .ra-note h4{color:var(--ra-ink);font-size:.92rem}
.ra-unified .ra-note p[data-user-authored]{
 line-height:1.85;font-size:1rem;color:var(--ra-ink);
 white-space:pre-wrap;overflow-wrap:anywhere;text-wrap:pretty;
}
.ra-unified:lang(ja) .ra-note p[data-user-authored]{line-break:strict;word-break:auto-phrase}
.ra-unified .ra-actions a{color:var(--ra-link);border-color:var(--ra-control)}
.ra-unified .ra-file-back{color:var(--ra-link);border-color:var(--ra-control)}
@media(forced-colors:active){.ra-unified .ra-tabs button[aria-pressed=true]{border:2px solid Highlight}.ra-unified .ra-scale-dot{forced-color-adjust:none;background:CanvasText;border-color:Canvas}.ra-unified .ra-scale-fill{display:none}}
</style>`;
export function unifiedReflectionMarkup(m,annotationHref='',origin=''){
 const t=(a,b)=>tx(m.language,a,b),href='#/result?'+(m.manual?'record=':'gps=')+encodeURIComponent(m.id),noteHref='#/exploration-tree?'+(m.manual?'record=':'source=gps-v2&record=')+encodeURIComponent(m.id);
 const back=origin==='explore'?noteHref:href;
 const backLabel=origin==='explore'?t('探究へ戻る','Return to Explore'):t('走行結果へ戻る','Return to results');
 const dl=rows=>`<dl class="ra-facts">${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
 const texts=items=>items.map(n=>`<section class="ra-note"><h4>${esc(n.title)}</h4><p data-user-authored>${esc(n.text)}</p></section>`).join('');
 const groups=new Map();for(const n of m.notes){const key=n.topic||n.id;if(!groups.has(key))groups.set(key,{title:n.title,items:[]});groups.get(key).items.push(n);}
 const content=m.notesOk?(m.manual?(m.notes.length?[...groups.values()].map(g=>`<section class="ra-note"><h4>${esc(g.title)}</h4>${g.items.map(n=>`${n.continued?`<p class="ra-muted">${t('結果から以前の問いを振り返ったメモ','Follow-up to an earlier question from results')}</p>`:''}<p data-user-authored>${esc(n.text)}</p>`).join('<hr>')}</section>`).join(''):`<p>${t('探究メモはまだありません。','No exploration notes yet.')}</p>`):(m.gpsNotes.length?m.gpsNotes.map((n,i)=>`<section class="ra-note"><h4>${n.topicId?esc(articleByTopic(n.topicId)?.content[m.language].title||t('探究メモ','Exploration note'))+' · '+t('探究','Explore'):t('結果のメモ','Result note')+' '+(i+1)}</h4><p data-user-authored>${esc(n.text)}</p></section>`).join(''):`<p>${t('メモはまだありません。','No notes yet.')}</p>`)):`<p role="alert">${t('メモを読み取れません。記録なしとは判断しません。','Notes unavailable; this does not mean there are no notes.')}</p>`;
 const date=m.language==='ja'&&/^\d{4}-\d{2}-\d{2}$/.test(m.date)?m.date.replace(/-/g,'/'):m.date;
 const annotations=m.annotationsOk?(m.annotations.length?texts(m.annotations):`<p>${t('補完メモはありません。','No supplemental notes.')}</p>`):`<p role="alert">${t('補完メモを確認できません。','Supplemental notes unavailable.')}</p>`;
 const noteActions=`<div class="ra-actions"><a href="${esc(noteHref)}">${t('探究メモを追加','Add an exploration note')} ›</a>${(!m.manual||m.notesOk&&m.notes.length)?`<a href="${esc(noteHref+'&memories=1')}">${t('探究メモを確認・修正','Review or edit exploration notes')} ›</a>`:''}${m.manual?'':`<a href="${esc(href)}">${t('結果のメモを確認・修正','Review or edit result notes')} ›</a>`}</div>`;
 const panel=(id,body,active=false)=>`<section data-ra-panel="${id}" aria-label="${id==='record'?t('走行記録','Activity record'):id==='fatigue'?t('疲労感','Fatigue'):t('メモ','Notes')}" ${active?'':'hidden'}>${body}</section>`;
 const conditions=dl(m.conditions);
 return unifiedStyle+`<article class="ra-unified" data-unified-reflection data-inquiry-localized lang="${m.language}"><header class="ra-file-header"><a class="ra-file-back" href="${esc(back)}" aria-label="${backLabel}">‹</a><h1>${t('記録ファイル','Record File')}</h1></header><div class="ra-file-sheet"><section class="ra-journal-cover"><header class="ra-file-meta"><h2><time datetime="${esc(m.date)}">${esc(date||t('日付未取得','Date unavailable'))}</time></h2><span class="ra-source-pill">${m.manual?t('手入力','Manual'):'GPS'}</span></header><h2 class="ra-activity-title">${esc(m.activity||t('走行記録','Activity record'))}</h2>${m.course?'<p data-user-authored>'+esc(m.course)+'</p>':''}<dl class="ra-facts ra-cover-facts">${m.facts.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v.replace(/ (km|\/km)$/,'\u00a0$1'))+'</dd></div>').join('')}</dl></section><div class="ra-tabs" role="group" aria-label="${t('記録ファイルの表示切替','Record File sections')}">${[['record',t('走行記録','Activity')],['fatigue',t('疲労感','Fatigue')],['notes',t('メモ','Notes')]].map(([id,label],i)=>`<button type="button" data-ra-tab="${id}" aria-pressed="${i===0}">${label}</button>`).join('')}</div>${panel('record',`<section class="ra-page-card ra-file-record" data-run-file-record><h2>${t('走行環境','Running environment')}</h2><p class="ra-muted">${t('本人が記録した条件','Conditions reported by you')}</p>${m.conditions.length?conditions.replace('class="ra-facts"','class="ra-facts ra-condition-grid"'):m.environment?.length?'':'<p>'+t('確認できる条件の入力はありません。','No verified condition entries.')+'</p>'}${m.environment?.length?'<dl class="ra-facts ra-condition-grid">'+m.environment.map((v,i)=>'<div><dt>'+t('天候・環境の申告','Weather and conditions')+(m.environment.length>1?' '+(i+1):'')+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>':''}${m.shoe?'<dl class="ra-facts ra-condition-grid"><div><dt>'+t('シューズ','Shoes')+'</dt><dd data-user-authored>'+esc(m.shoe)+'</dd></div></dl>':''}<div class="ra-actions"><a href="${esc(href)}">${t('走行結果を見る','View results')} ›</a></div></section>`,true)}${panel('fatigue',fatigueReflectionMarkup(m.before,m.after,m.language)+(m.corrected?'<p class="ra-muted">'+t('疲労感は訂正後の保存値を表示しています。訂正履歴は結果で確認できます。','Fatigue shows the current saved values, including corrections. Review the correction history in results.')+'</p>':''))}${panel('notes',`<section class="ra-file-memos" data-run-file-memos><div class="ra-page-card ra-memo-group"><h2>${t('記録時のメモ','Notes at entry')}</h2>${m.original.length?texts(m.original):'<p class="ra-muted">'+t('自由記述はありません。','No free-text entries.')+'</p>'}</div><div class="ra-page-card ra-memo-group"><h2>${m.manual?t('探究メモ','Exploration notes'):t('探究・結果のメモ','Exploration and result notes')}</h2>${content}${noteActions}</div><div class="ra-page-card ra-memo-group"><h2>${t('後日追加した情報','Later self-reports')}</h2><p class="ra-muted">${t('記録時の原本と区別します。科学計算には使用しません。','Separate from the original record. Not used in scientific calculations.')}</p>${annotations}${annotationHref?'<div class="ra-actions"><a href="'+esc(annotationHref)+'">'+t('記録を補完する','Supplement the record')+' ›</a></div>':''}</div></section>`)}</div></article>`;

}
export async function readReflectionAnnotations(ref,resolve,language='ja'){
 let db;try{const [store,model]=await Promise.all([import('./annotationStore.js'),import('./annotationReadModel.js')]);const opened=await store.openAnnotationStore();if(!opened.ok)return {ok:false};db=opened.value.db;const items=[];for(const [field,ja,en] of memoFields){const v=await model.readEffectiveAnnotation(db,ref,field,resolve);if(!v.ok||v.value.status==='ORPHANED')return {ok:false};if(v.value.status==='ACTIVE'&&nonempty(v.value.latest?.payload?.text))items.push({title:tx(language,ja,en),text:v.value.latest.payload.text});}return {ok:true,items};}catch{return {ok:false};}finally{db?.close();}
}
export async function mountUnifiedReflection(host,ref,{language='ja',resolve,readNotes,readGpsNotes,readAnnotations=readReflectionAnnotations,annotationHref='',origin='',isCurrent=()=>host.isConnected}={}){
 const t=(a,b)=>tx(language,a,b);host.innerHTML=`<p role="status">${t('記録ファイルを読み込んでいます。','Loading Record File…')}</p>`;
 const active=()=>host.isConnected&&isCurrent();
 try{const result=await resolve(ref);if(!active())return;if(!result?.ok||result.value?.record?.id!==ref.recordId||result.value?.ref?.sourceType!==ref.sourceType)throw Error('parent');
 const safe=async f=>{try{return await f()}catch{return {ok:false}}};
 const [notes,gpsNotes,annotations]=await Promise.all([ref.sourceType==='MANUAL'?safe(readNotes):null,ref.sourceType==='GPS_V2'?safe(()=>readGpsNotes(ref.recordId)):null,safe(()=>readAnnotations(ref,resolve,language))]);
 if(!active())return;const check=await resolve(ref);if(!active())return;if(!check?.ok||check.value?.record?.id!==ref.recordId||check.value?.ref?.sourceType!==ref.sourceType||JSON.stringify(check.value.record)!==JSON.stringify(result.value.record))throw Error('changed parent');
 const m=makeUnifiedReflection(ref,result.value.record,notes,gpsNotes,annotations,language);if(!m.ok)throw Error('model');host.innerHTML=unifiedReflectionMarkup(m,annotationHref,origin);
 const journal=host.querySelector('[data-unified-reflection]');
 journal?.querySelectorAll('[data-ra-tab]').forEach(button=>button.addEventListener('click',()=>{if(!active())return;const id=button.dataset.raTab;for(const b of journal.querySelectorAll('[data-ra-tab]'))b.setAttribute('aria-pressed',String(b===button));for(const panel of journal.querySelectorAll('[data-ra-panel]'))panel.hidden=panel.dataset.raPanel!==id;}));
 if(journal)bindViewSwitch(journal.querySelector('.ra-tabs'),{selector:'button[data-ra-tab]',scopeKey:journal,useSurfaceElement:true,allow:active});
 }catch{if(active())host.innerHTML=`<p role="alert">${t('対象の走行記録を確認できません。元の記録は変更していません。','The run could not be verified. Saved records are unchanged.')}</p><a href="#/history">${t('履歴へ戻る','Return to history')}</a>`;}
}
