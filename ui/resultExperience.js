import {buttonRoleStyles} from './buttonDesignSystem.js';
import {restoreResultSelection} from './knowledgeNavigation.js';
import {bindResultNavigation,disposeResultNavigation} from "./resultNavigationMotion.js";
import {activityDuration,averagePaceSeconds,paceClock,comparisonDifference,comparisonRecordDetails,comparisonRecordLabels} from './activityDisplay.js';
import {BODY_REGION_VIEWS} from '../assets/bodyRegionVisuals.js';
import {bodyReferenceRow,bodyReferenceEngineId,bodyReferenceColor,bodyReferenceScale,BODY_REFERENCE_GRADIENT,renderBodyReferenceLabels,referenceReliefDefs,referenceReliefOverlays,bodyReferenceSilhouetteClipDef} from './bodyReferencePresentation.js';
import {RESULT_STYLES,RESULT_GAIT_STYLES,RESULT_VISUAL_STYLES,RESULT_BODY_LAYOUT_STYLES,RESULT_ANATOMY_RELIEF_STYLES,RESULT_GPS_GATE_STYLES,RESULT_REFLECTION_STYLES,RESULT_ROF_LAYOUT_STYLES,RESULT_QUESTION_STYLES,RESULT_CONTROL_LAYOUT_STYLES,RESULT_HEADER_AND_PROVENANCE_STYLES,RESULT_LIGHT_STYLES} from './resultInlineStyles.js?v=20261205.layout1';
import {REGIONS} from './bodyContextExperience.js';
import {comparableRunChoices,compareSavedRuns,gaitOf} from './runReflection.js';
import {compareBodyReferenceRows} from './regionReferenceComparison.js';
import {ENGLISH_RESULT_COPY} from './englishResultCopy.js';
import {calculateActivityReference,ACTIVITY_LABELS} from '../core/activity/activityReference.js';
import {describeRegionEvidence} from './referenceEvidenceInfo.js';
import {explorationHref} from './explorationLinkPolicy.js';
import {isRunId} from './noteRunLink.js';
import {resultExportDisclosure,sourceProvenance} from './resultSharingPolicy.js';
import {englishResultImageCopy} from './englishResultExport.js';
import {ROF_J_ANCHORS,ROF_J_RIGHTS} from './rofJScale.js';
import {formatLocalInstant} from './localInstantDisplay.js';
const clean=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROF_TIME_BASIS_DISPLAY=Object.freeze({AT_ENTRY:'入力した時点で評価',RECALLED:'過去の状態を思い出して申告'});
const number=v=>v===null||v===undefined||String(v).trim()===''?null:Number.isFinite(Number(v))?Number(v):null;
const positive=v=>{const n=number(v);return n!==null&&n>0?n:null};
const format=(n,d=0)=>n===null||!Number.isFinite(n)?'—':n.toLocaleString('ja-JP',{minimumFractionDigits:d,maximumFractionDigits:d});
const icon=(name)=>({body:'◈',run:'↗',time:'◷',pace:'◉',fatigue:'♡',radar:'⬡',memo:'▤',save:'⇩',location:'⌁'})[name]||'◈';
export const OFFICIAL_NAMES=Object.freeze(REGIONS.map(r=>Object.freeze([r.id,r.name])));
/** The saved PNG must never misrepresent the scientific reference state. */
export function resultConditionHref({gps=null,saved=false,recordId=null,record=null}={}){
 const date=gps?.schema===2?gps.date:saved&&record?.id===recordId&&record?.source==='manual'&&record?.type==='run'?record.date:null;
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const instant=new Date(date+'T12:00:00Z');
 if(!Number.isFinite(instant.getTime())||instant.toISOString().slice(0,10)!==date)return null;
 return '#/condition?date='+encodeURIComponent(date);
}
export function resultImageAnnotation({gps=false,saved=false,reference=null}={}){
 if(!gps&&!saved)return Object.freeze({status:'保存前：部位別値は未表示',detail:'保存した走行の文献適用条件を確認します'});
 const count=Number.isInteger(reference?.count)&&reference.count>0&&reference.count<=12?reference.count:0;
 if(count)return Object.freeze({status:'文献参考値：'+count+'/12 部位算出',detail:'各部位自身の文献基準を100とした参考値'});
 const reasons={GAIT_NOT_SELECTED:'活動種別が未選択のため算出しません',MIXED_GAIT_NOT_QUANTIFIED:'走歩混在を一つの値に換算しません',OUT_OF_SPEED_RANGE:'文献が扱う速度範囲外のため算出できません'};
 return Object.freeze({status:'文献参考値：算出対象外',detail:reasons[reference?.reason]||'該当条件で算出できる部位はありません'});
}
const PRIVATE_PRINT_STYLES=`
@media print{
 .rv4-date,.rv4-fatigue,.rv4-history,.rv4-next-path,.rv4-export-menu,.rv4-details:not(.rv4-region-evidence){display:none!important}
 .rv4-posthoc-summary{display:none!important}
  .rv4-fatigue-method{display:none!important}
 .rv4-app[data-print-rof="true"] .rv4-fatigue{display:block!important}
 .rv4-export-privacy{display:none!important}
 .rv4-mobile-tabs,.rv4-figure-actions,.rv4-knowledge-links,.rv4-view-tabs,.rv4-region-selection{display:none!important}
 .rv4-fatigue{break-inside:avoid;page-break-inside:avoid}
}
.rv4-export-privacy{display:grid;gap:9px;padding:10px;max-width:320px;font-size:12px;line-height:1.5}
.rv4-export-privacy label{display:flex;align-items:flex-start;gap:8px;color:#d5f1f5;cursor:pointer;white-space:normal}
.rv4-export-privacy input{width:17px;height:17px;flex:none}
.rv4-export-privacy small{display:block;color:#a8d0d9;overflow-wrap:anywhere}
.rv4-export-status:not([hidden]){display:block;margin:0;color:#ffddab;line-height:1.5;overflow-wrap:anywhere}
.rv4-posthoc-summary{margin:12px 0;padding:14px 16px;border:1px solid #357e90;border-radius:12px;background:#0b3041;color:#e1fcfd;line-height:1.65;overflow-wrap:anywhere}.rv4-posthoc-summary:empty{display:none}.rv4-posthoc-row{padding:8px 0}.rv4-posthoc-row span{display:block}

`;
const RESULT_ACTIONS_V2_STYLES="\n/* Result layout redesign: facts first, one secondary More menu in Japanese and English. */\n.rv4-header{align-items:center;justify-content:space-between;flex-wrap:nowrap;gap:10px}\n.rv4-header-left{flex:1 1 auto;min-width:0}\n.rv4-actions{flex:0 0 auto;min-width:0}\n.rv4-export-menu{position:relative;min-width:0}\n.rv4-export-menu>summary{min-width:94px;min-height:44px;white-space:normal;gap:8px}\n.rv4-export-options{position:absolute;right:0;left:auto;top:calc(100% + 6px);width:min(330px,calc(calc(100 * var(--content-unit, 1vw)) - 28px));max-height:min(72vh,580px);overflow-y:auto;overscroll-behavior:contain;z-index:50;padding:12px;gap:9px}\n.rv4-export-options .rv4-posthoc-entry{display:block;width:100%;min-width:0;min-height:44px;padding:12px 13px;border:1px solid #56a4ae;border-radius:10px;color:#efffff;background:#124456;font-size:14px;font-weight:720;text-decoration:none;line-height:1.45;overflow-wrap:anywhere}\n.rv4-export-options .rv4-posthoc-entry:focus-visible{outline:2px solid #a8fff0;outline-offset:2px}\n.rv4-export-options .rv4-export-heading{padding:8px 0 2px;margin:0;font-size:12px;color:#aed4dc;border-top:1px solid #2e6678}\n.rv4-export-options button{white-space:normal;min-height:44px;font-size:13px;text-align:left}\n.rv4-export-privacy{padding:8px 4px 4px;max-width:100%}\n.rv4-hero{margin-top:3px}\n.rv4-notice{background:transparent;border:0;border-bottom:1px solid #2d6073;border-radius:0;box-shadow:none;margin:9px 0 3px;padding:8px 3px;color:#b4d2db;font-size:12px;line-height:1.5}\n.rv4-notice strong{font-size:12px;color:#95e6dd}\n.rv4-method-disclosure{margin:12px 2px 0;border-top:1px solid #2b6376;padding-top:8px}\n.rv4-method-disclosure>summary{font-size:13px;min-height:44px}\n.rv4-method-disclosure p{font-size:13px;line-height:1.7;overflow-wrap:anywhere}\n@media (max-width:800px), print{@media(max-width:800px){.rv4-header{flex-wrap:nowrap}.rv4-actions{width:auto}.rv4-export-options{max-width:calc(calc(100 * var(--content-unit, 1vw)) - 28px)}.rv4-hero{margin-top:2px}}}@media screen and (min-width:801px){@container content-pane (min-width:0px){.rv4-header{flex-wrap:nowrap}.rv4-actions{width:auto}.rv4-export-options{max-width:calc(calc(100 * var(--content-unit, 1vw)) - 28px)}.rv4-hero{margin-top:2px}}}\n@media (max-width:800px), print{@media(max-width:375px){.rv4-header-left{gap:6px}.rv4-header h1{font-size:24px}.rv4-export-menu>summary{min-width:82px;padding:8px 10px}}}\n@media print{.rv4-export-menu,.rv4-export-options,.rv4-method-disclosure,.rv4-header-help{display:none!important}}\n";

/** Only a validated, explicitly selected saved manual run may start a linked note. */
export function resultReflectionEntry({saved=false,recordId=null,record=null}={}){
 if(!saved||!isRunId(recordId)||record?.id!==recordId||record?.source!=='manual'||record?.schema!==2||record?.type!=='run')return null;
 return explorationHref({sourceType:'MANUAL',recordId});
}
const RESULT_REFLECTION_ENTRY_STYLES=String.raw`
.rv4-next-phase{display:grid;gap:5px;margin:16px 0 8px;padding:0 2px}
.rv4-next-link{display:grid;grid-template-columns:2rem minmax(0,1fr) 1rem;gap:12px;align-items:center;min-height:60px;padding:10px 10px;color:var(--rl-theme-text);border-radius:14px;text-decoration:none;line-height:1.45}
.rv4-next-link[data-result-knowledge="explore"]{background:radial-gradient(ellipse at 12% 0%,var(--result-blue-wash,transparent),transparent 70%),var(--result-satin,var(--rl-theme-surface));border:1px solid var(--rl-theme-action,var(--rl-theme-control-border));box-shadow:var(--result-shadow,none)}
.rv4-next-link[data-result-reflection-entry]{background:transparent;border:1px solid transparent;border-radius:10px;box-shadow:none}
.rv4-next-link svg{width:1.65rem;height:1.65rem;color:var(--rl-theme-action)}
.rv4-next-link strong,.rv4-next-link small{display:block;overflow-wrap:anywhere}
.rv4-next-link strong{font-size:1rem;font-weight:740}
.rv4-next-link small{margin-top:4px;font-size:.8rem;color:var(--rl-theme-muted)}
.rv4-next-link[data-result-knowledge="explore"] strong,.rv4-next-link[data-result-knowledge="explore"] small{color:var(--rl-theme-text)}
.rv4-next-link>span:last-child{font-size:1.5rem;color:var(--rl-theme-action);text-align:end}
.rv4-next-link:focus-visible{outline:3px solid var(--rl-theme-focus);outline-offset:2px}
.rv4-next-link:active{background:var(--rl-theme-selected)}
.rv4-reflection-memory{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;width:100%;padding-top:9px;border-top:1px solid #316574;font-size:12px;line-height:1.6;color:#d6ebee}
.rv4-reflection-memory>a{min-height:44px;display:inline-flex;align-items:center;padding:8px 12px;border-radius:9px;border:1px solid #6fabb5;color:#e8fcff;text-decoration:none}
.rv4-reflection-memory>a:focus-visible{outline:3px solid #a1f6e8;outline-offset:3px}
.rv4-hero .rv4-run-details{grid-column:1/-1;margin:0;padding:0;border:0;border-top:1px solid #2c6679;border-radius:0;box-shadow:none;background:transparent;overflow:visible}
.rv4-hero .rv4-run-details>summary{min-height:44px;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 1px;list-style:none;color:#c4e7ed;font-size:13px}
.rv4-hero .rv4-run-details>summary::-webkit-details-marker{display:none}
.rv4-hero .rv4-run-details .rv4-note p{white-space:pre-wrap;overflow-wrap:anywhere}
.rv4-condition-link{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;margin:12px 0 0;padding:10px 12px;border:1px solid #526f83;border-radius:11px;color:#d8d1fb;text-decoration:none;font-size:.875rem;overflow-wrap:anywhere}
.rv4-condition-link:focus-visible,.rv4-run-details>summary:focus-visible{outline:3px solid #a1f6e8;outline-offset:3px}
.rv4-body .rv4-method-disclosure{margin:12px 0 0}
@media print{.rv4-condition-link,.rv4-run-details{display:none!important}.rv4-next-phase{display:none!important}}
`;
const RESULT_HELP_RIGHT_STYLES=String.raw`
/* Screen help: identical control to all ordinary application screen headers. */
.rv4-header{display:flex;align-items:center;justify-content:space-between;flex-wrap:nowrap;gap:9px}
.rv4-header-left{min-width:0;flex:1 1 auto}
.rv4-actions{min-width:0;flex:0 1 auto}
.rv4-header>.rv4-header-help{flex:0 0 44px;margin-left:0;align-self:flex-start;position:relative;z-index:60}
.rv4-header>.rv4-header-help>summary{
 box-sizing:border-box;display:grid;place-items:center;list-style:none;
 width:44px;height:44px;min-width:44px;min-height:44px;padding:0;margin:0;
 appearance:none;border:1px solid #579eab;border-radius:11px;background:#12485b;
 color:#cff8f5;font:850 20px/1 system-ui,-apple-system,sans-serif;cursor:pointer
}
.rv4-header>.rv4-header-help[open]>summary{border-color:#89e8e7;background:#176276}
.rv4-header>.rv4-header-help>summary:focus-visible{outline:3px solid #a4f7ed;outline-offset:3px}
.rv4-header>.rv4-header-help>p{
 box-sizing:border-box;position:absolute;left:auto;right:0;top:calc(100% + 8px);
 width:min(320px,calc(calc(100 * var(--content-unit, 1vw)) - 32px));max-width:calc(calc(100 * var(--content-unit, 1vw)) - 32px);
 padding:13px 15px;margin:0;border:1px solid #5399aa;border-radius:12px;
 background:#0b3447;color:#e9fbff;box-shadow:0 15px 32px #001522c4;
 font-size:13px;line-height:1.75;font-weight:450;letter-spacing:normal;
 text-align:left;overflow-wrap:anywhere;z-index:61
}
@media (max-width:800px), print{@media(max-width:380px){.rv4-header{gap:6px}.rv4-actions{min-width:0}}}
@media print{.rv4-header-help{display:none!important}}

/* Anchor the menu to the entire header rather than the center action button. */
@media (max-width:800px), print{@media screen and (max-width:800px){
 .rv4-header{position:relative}
 .rv4-actions,.rv4-export-menu{position:static}
 .rv4-export-options{left:auto;right:0;top:calc(100% + 6px);width:min(330px,100%);min-width:0;max-width:100%}
}}@media screen and (min-width:801px){@container content-pane (min-width:0px){
 .rv4-header{position:relative}
 .rv4-actions,.rv4-export-menu{position:static}
 .rv4-export-options{left:auto;right:0;top:calc(100% + 6px);width:min(330px,100%);min-width:0;max-width:100%}
}}
`;

// T01: legible interpretation-supporting copy that scales with root text size.
// Keep anatomy geometry and numeric reference values unchanged; the upper cap
// prevents narrow 320–414px comparisons from becoming unreadable through overflow.
/* Result is a shadow root. Global button-role CSS does not cross it. */
const RESULT_BUTTON_CONTRAST_STYLES=String.raw`
.rv4-app :is(
 .rv4-view-tabs button.active,
 .rv4-mobile-tabs button.active,
 .rv4-choices button.active,
 .rv4-actions [data-download],
 .rv4-rof-correct-form button,
 .rv4-question-continuation button
){
 background:var(--rl-button-bright,#39cfd0)!important;
 color:var(--rl-button-bright-text,#052939)!important;
 border-color:var(--rl-button-bright-border,#7bf5eb)!important;
 -webkit-text-fill-color:var(--rl-button-bright-text,#052939);
}
.rv4-app :is(
 .rv4-view-tabs button.active,
 .rv4-mobile-tabs button.active,
 .rv4-actions [data-download]
) :is(span,small,strong,b){
 color:inherit!important;
 -webkit-text-fill-color:inherit;
}
`;
const RESULT_READABILITY_STYLES=String.raw`
.rv4-app .rv4-card-heading p,
.rv4-app .rv4-date,
.rv4-app .rv4-reading>small,
.rv4-app .rv4-body .rv4-figure-actions span,
.rv4-app .rv4-body .rv4-value-diff,
.rv4-app .rv4-body .rv4-score-caption,
.rv4-app .rv4-body .rv4-scale-labels,
.rv4-app .rv4-body .rv4-scale-note,
.rv4-app .rv4-fatigue-caption,
.rv4-app .rv4-details summary small,
.rv4-app .rv4-extra-grid small,
.rv4-app .rv4-note small,
.rv4-app .rv4-activity-missing small,
.rv4-app .rv4-compare-summary small,
.rv4-app .rv4-compare-summary span,
.rv4-app .rv4-region-compare-heading span,
.rv4-app .rv4-comparison-caution,
.rv4-app .rv4-comparison-empty,
.rv4-app .rv4-comparison-memos small,
/* T02/T06: disclosure-only sources and scope must remain readable at root 200%. */
.rv4-app .rv4-hero-source-grid p,
.rv4-app .rv4-hero-source-grid strong,
.rv4-app .rv4-method-disclosure>summary,
.rv4-app .rv4-method-disclosure p{
 font-size:clamp(12px,0.8125rem,18px);
 line-height:1.6;
 overflow-wrap:anywhere;
 min-width:0;
}
/* visible reference legend/cap remain legible under root font enlargement. */
.rv4-app .rv4-body .rv4-reference-scale-section .rv4-scale-note{
 font-size:clamp(13px,0.75rem,21px);
 line-height:1.55;
 overflow-wrap:anywhere;
}
`;

const KNOWLEDGE_STYLES=`
.rv4-knowledge-links{display:grid;gap:8px;margin:12px 0;min-width:0}
.rv4-knowledge-links button{display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:start;width:100%;min-width:0;min-height:44px;box-sizing:border-box;padding:10px 12px;border:1px solid #56a4ae;border-radius:10px;background:#124456;color:#efffff;font:inherit;line-height:1.45;white-space:normal;overflow-wrap:anywhere;cursor:pointer}
.rv4-knowledge-links button span:first-child{min-width:0}.rv4-knowledge-links button span:last-child{flex:none}.rv4-knowledge-links button:focus-visible{outline:2px solid #a8fff0;outline-offset:2px}.rv4-knowledge-links button:active{background:#197e8e}@media print{.rv4-knowledge-links{display:none}}
`;
export function disposeResult(host){
 if(!host)return;
 host._resultFontObserver?.disconnect();
 if(host.shadowRoot)disposeResultNavigation(host.shadowRoot);
}
export function mountResult(host,inputDraft={},options={}){
 // GPS summaries reuse the same result experience; never convert GPS
 // reference values into an invented manual record.
 const gps=options.gpsSummary?.schema===2?options.gpsSummary:null;
 const gpsSeconds=gps?Math.round(gps.activeSeconds):0;
 const draft=gps?{date:gps.date,distance:gps.distanceKm,
  rofBefore:gps.experience?.rofBefore??null,rofAfter:gps.experience?.rofAfter??null,memo:gps.experience?.memo||'',
  hours:Math.floor(gpsSeconds/3600),minutes:Math.floor(gpsSeconds%3600/60),seconds:gpsSeconds%60}:inputDraft;
 const fromGps=!!gps,fromSaved=options.saved===true&&typeof options.recordId==="string"&&options.recordId.length>0;
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 // I02: keep only same-mount disclosure and unsaved form state across local redraws.
 // Explicitly bounded to known controls: never persist drafts or mix different runs.
 const disclosureSelectors=Object.freeze([
  '.rv4-export-menu','.rv4-header-help','.rv4-hero-sources',
  '.rv4-region-evidence','.rv4-fatigue-method','.rv4-rof-time-help','.rv4-rof-revisions','.rv4-rof-correction',
  '.rv4-region-compare-method','.rv4-comparison-caution','.rv4-comparison-notes',
  '.rv4-gps-compare-method','.rv4-question-continuation',
  '.rv4-run-details','.rv4-reference-help','[data-run-article]'
 ]);
 const draftSelectors=Object.freeze([
  '[data-rof-correct-phase]','[data-rof-correct-score]',
  '[data-rof-correct-basis]','[data-rof-correct-assessed]',
  '[data-rof-correct-reason]','[data-run-question-source]',
  '[data-run-question-text]'
 ]);
 let rendered=false,drawRevision=0;
 let exportDate=false,exportRof=false;
 const origin=sourceProvenance({gps:fromGps,saved:fromSaved});
 let chosen='BA-DISP-019',view='front',tab=options.showFatigue?'fatigue':options.showCompare?'radar':'body',showBodyNumbers=false;
 const distance=positive(draft.distance),h=number(draft.hours),m=number(draft.minutes),s=number(draft.seconds);
 const duration=h===null&&m===null&&s===null?null:(h??0)*60+(m??0)+(s??0)/60;
 const recordedSeconds=fromSaved&&Number.isInteger(options.record?.durationSeconds)?options.record.durationSeconds:duration>0?Math.round(duration*60):null;
 const durationText=activityDuration(recordedSeconds);
 const pace=paceClock(averagePaceSeconds(recordedSeconds,distance));
 const validRof=x=>{const n=number(x);return n!==null&&Number.isInteger(n)&&n>=0&&n<=10?n:null};
 const before=validRof(draft.rofBefore),after=validRof(draft.rofAfter);
 const hasInput=[distance,duration>0?duration:null,before,after,positive(draft.steps),draft.bodyObservation,draft.shoeName,draft.memo].some(x=>x!==null&&x!==undefined&&x!=='');
 const titleDate=hasInput?clean(draft.date||''):'記録未取得';
 const data=OFFICIAL_NAMES.map(([id,name])=>({id,name,value:null}));
 // Derive reference values on demand from the real saved record. Never
 // silently reclassify an old/unknown activity or use an unsaved preview.
 const reference=fromGps?{rows:gps.finalReference.regions,
  count:gps.finalReference.regions.filter(r=>r.calculationState==='CALCULATED'&&Number.isFinite(r.value)).length,
  activity:gps.activity,speedMps:gps.finalReference.speedMps}
  :fromSaved&&options.record?.id===options.recordId?calculateActivityReference(options.record):null;
 const activityMissing=fromSaved&&reference?.reason==='GAIT_NOT_SELECTED';
 // Explicit saved ID only. An invalid ?compare= never silently selects another run.
 const choices=fromSaved?comparableRunChoices(options.compareRecords,options.recordId):[];
 const sameGait=choices.filter(r=>gaitOf(r)===gaitOf(options.record));
 const restoredCompare=fromSaved&&options.knowledgeState?.recordKey==='MANUAL:'+options.recordId&&Object.hasOwn(options.knowledgeState,'compareId')?options.knowledgeState.compareId:undefined;
 const compareId=restoredCompare!==undefined?restoredCompare:options.compareId!==undefined?options.compareId:(sameGait[0]?.id||null);
 const other=choices.find(r=>r.id===compareId)||null;
 const comparison=fromSaved&&other?compareSavedRuns(options.record,other):null;
 const hasInvalidCompare=(restoredCompare!==undefined||options.compareId!==undefined)&&compareId!==null&&!other;
 const resultLink=fromSaved?'#/result?record='+encodeURIComponent(options.recordId):'#/result';
 const resultReflectionHref=resultReflectionEntry({saved:fromSaved,recordId:options.recordId,record:options.record});
 for(const item of data){
   const row=bodyReferenceRow(reference?.rows,item.id);
   if(row?.calculationState==='CALCULATED'&&Number.isFinite(row.value))item.value=row.value;
 }
 // The previous fixed knee selection can legitimately be unavailable while
 // other body regions have calculated values. Start on a real available region.
 const firstAvailable=data.find(item=>item.value!==null);
 if(firstAvailable){
  chosen=firstAvailable.id;
  view=BODY_REGION_VIEWS.find(v=>v.paths.some(([id])=>id===chosen))?.key||view;
 }
 const recordKey=fromGps?'GPS_V2:'+gps.id:fromSaved?'MANUAL:'+options.recordId:null;
 if(recordKey){({chosen,view,tab,showBodyNumbers}=restoreResultSelection(options.knowledgeState,recordKey,{chosen,view,tab,showBodyNumbers}));}
 const current=()=>data.find(x=>x.id===chosen)||data[0];
 const selectedView=()=>BODY_REGION_VIEWS.find(x=>x.key===view)||BODY_REGION_VIEWS[0];
 const svgMap=()=>{
   const v=selectedView();
   const outerBoundary=/^<path d="([^"]+)"/.exec(v.silhouette)?.[1]||'';
   const paths=v.paths.map(([id,path])=>{
    const item=data.find(r=>r.id===id),row=bodyReferenceRow(reference?.rows,id),tone=bodyReferenceColor(row);
    const label=item?.name||id,reading=item?.value===null?'算出できません':format(item.value,1);
    return '<g class="rv4-region-stack"><path d="'+path+'" class="rv4-region '+(id===chosen?'selected':'')+
      '" data-region="'+id+'" data-reference-state="'+tone.state+'" style="fill:'+tone.fill+
      '" tabindex="0" role="button" aria-label="'+clean(label)+'：'+reading+
      '" aria-pressed="'+(id===chosen)+'"><title>'+clean(label)+'：'+reading+'</title></path>'+referenceReliefOverlays(path,'rv4',tone.state)+'</g>';
   }).join('');
   // The original path geometry is unchanged. Draw all boundaries after every fill and relief overlay.
   const outline=(id,path,selected=false)=>'<path d="'+path+'" class="rv4-region-outline'+(selected?' is-selected-outline':'')+'" data-region-outline="'+clean(id)+'" aria-hidden="true" pointer-events="none" vector-effect="non-scaling-stroke"/>';
   const borders=v.paths.map(([id,path])=>outline(id,path)).join('');
   const selectedPath=v.paths.find(([id])=>id===chosen);
   const selection=selectedPath?outline(selectedPath[0],selectedPath[1],true):'';
   return '<svg class="rv4-body-svg" viewBox="70 10 160 430" role="group" aria-label="'+v.title+'の身体図と部位別参考値">'+
      '<defs><linearGradient id="rv4skin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#22687e"/>'+
      '<stop offset="1" stop-color="#09283a"/></linearGradient>'+referenceReliefDefs('rv4')+bodyReferenceSilhouetteClipDef(v,'rv4')+'</defs>'+
      '<g class="rv4-silhouette" fill="url(#rv4skin)">'+v.silhouette+'</g>'+
      '<g clip-path="url(#rv4-silhouette-clip)">'+paths+'<g class="rv4-region-boundaries" aria-hidden="true" pointer-events="none">'+borders+'</g></g><path class="rv4-silhouette-outline" d="'+outerBoundary+'" /><g class="rv4-selected-boundary" clip-path="url(#rv4-silhouette-clip)" aria-hidden="true" pointer-events="none">'+selection+'</g>'+(showBodyNumbers?renderBodyReferenceLabels(v,reference?.rows||[]):'')+
      '</svg>';
  };
 const nav=()=>{
  const english=document.documentElement.lang==='en';
  const names=english?[['body','Body'],['fatigue','Fatigue'],['radar','Compare']]:[['body','身体'],['fatigue','疲労感'],['radar','過去と比較']];
  return '<div class="rv4-mobile-tabs" role="group" aria-label="'+(english?'Switch Result Views':'結果の表示切替')+'">'+names.map(([k,label])=>'<button type="button" data-tab="'+k+'" aria-pressed="'+(tab===k)+'" class="'+(tab===k?'active':'')+'"><span class="rv4-tab-label">'+label+'</span></button>').join('')+'</div>';
 };
  const evidencePanel=()=>{
  if(!fromSaved&&!fromGps)return '';
  const selected=current(),row=bodyReferenceRow(reference?.rows,selected.id);
  const evidence=describeRegionEvidence({row,bodyId:selected.id,activity:reference?.activity,
   source:fromSaved?'saved-manual':'gps',locale:document.documentElement.lang});
  const badge=evidence.kind==='unavailable'?'出典の確認が必要':evidence.status;
  const entry=evidence.kind==='unavailable'?'<p>'+clean(evidence.message)+'</p>':
   '<p><strong>参考値が表すもの：</strong>'+clean(evidence.metric)+'</p>'+
   '<p><strong>参考にした文献：</strong>'+clean(evidence.citation)+'</p>'+
   '<p><strong>'+clean(evidence.domainLabel||'文献の速度範囲')+'：</strong>'+clean(evidence.domain)+'</p>'+
   '<p>基準100：'+clean(evidence.reference)+'</p>'+
   (evidence.unit?'<p>原著の単位：'+clean(evidence.unit)+'</p>':'')+
   (evidence.sourceLocation?'<p>出典内の位置：'+clean(evidence.sourceLocation)+'</p>':'')+
   (evidence.url?'<p data-source-identifier>'+clean(evidence.url.replace(/^https?:\/\/doi\.org\//i,'DOI: '))+'</p>':'')+
   '<p>'+clean(evidence.note)+'</p>';
  return '<details class="rv4-method-disclosure rv4-region-evidence" data-region-evidence="'+clean(selected.id)+'">'+
   referenceSummary('文献の根拠と条件')+'<p>'+clean(badge)+'</p><div class="rv4-evidence-content">'+entry+'</div></details>';
 };
 const supplementalNote=()=>['WALK','JOGGING'].includes(reference?.activity)?'<p class="rv4-scale-note" data-wj-supplemental>'+clean(document.documentElement.lang==='en'?(fromGps?'Supplemental reference outside the thesis evaluation. Saved GPS summary values retain their calculation version.':'Supplemental reference outside the thesis evaluation. Values are calculated using the current model from recorded speed.'):(fromGps?'卒論評価範囲外の補助参考値です。GPS概要値は保存時の計算版を保持します。':'卒論評価範囲外の補助参考値です。記録速度から現行モデルで算出します。'))+'</p>':'';
 const body=()=>{if(!hasInput)return '<section class="rv4-card rv4-body rv4-empty-card" data-pane="body"><div class="rv4-card-heading"><span class="rv4-icon">'+icon('body')+'</span><div><h2>部位の文献参考値</h2></div></div><p class="rv4-empty-note">記録後に参考値を表示します。</p></section>';
   const r=current(),v=selectedView(),scale=bodyReferenceScale(r.value);
   const delta=r.value===null?'':(r.value>=100?'+':'')+format(r.value-100,1);
   return '<section class="rv4-card rv4-body" data-pane="body"><div class="rv4-card-heading"><span class="rv4-icon">'+icon('body')+'</span><div><h2>部位の文献参考値</h2></div></div>'

    +'<div class="rv4-view-tabs" role="group" aria-label="'+(document.documentElement.lang==='en'?'Body View':'人体図の表示方向')+'">'+BODY_REGION_VIEWS.map(item=>'<button type="button" data-view="'+item.key+'" aria-pressed="'+(view===item.key)+'" class="'+(view===item.key?'active':'')+'">'+item.title+'</button>').join('')+'</div>'

    +'<div class="rv4-body-content"><div class="rv4-body-figure"><span class="rv4-orbit"></span>'+svgMap()+'</div>'
    +'<div class="rv4-reading"><small>選択中の部位</small><h3>'+clean(r.name)+'</h3>'
    +'<div class="rv4-native-region-selection"><select data-result-region-select aria-label="部位を選ぶ">'+v.paths.map(([id])=>'<option value="'+clean(id)+'" '+(id===chosen?'selected':'')+'>'+clean(data.find(x=>x.id===id)?.name||id)+'</option>').join('')+'</select></div>'
    +'<div class="rv4-big-score" data-reference-region="'+clean(r.id)+'">'+(r.value===null?'—':format(r.value,1))+'</div>'
    +(r.value!==null?'<div class="rv4-value-diff">部位の文献基準100との差 <strong>'+delta+'</strong></div>':'')
    +(scale?.clipped?'<small class="rv4-scale-cap" aria-label="'+(document.documentElement.lang==='en'?'Color display is limited to 60 through 140':'色の表示範囲は60から140です')+'">'+(document.documentElement.lang==='en'?(r.value>140?'Color upper limit: 140':'Color lower limit: 60'):(r.value>140?'色表示の上限：140':'色表示の下限：60'))+'</small>':'')
     +'<div class="rv4-figure-actions"><button type="button" data-label-toggle aria-pressed="'+showBodyNumbers+'">'+(showBodyNumbers?'数値を隠す':'図に数値を表示')+'</button></div></div>'
    +(r.value===null?'<div class="rv4-score-caption">この部位の参考値は算出できません</div>':
      '<div class="rv4-reference-scale-section"><div class="rv4-scale" style="background-image:'+BODY_REFERENCE_GRADIENT+';background-color:#66C4B5" role="img" aria-label="部位ごとの文献参考値の色目盛り。左端60、中央は文献基準100、右端140。色は数値の相対的な違いを示します。">'+
      '<span class="rv4-scale-ref"></span>'+(scale?'<span class="rv4-scale-current" style="left:'+scale.position.toFixed(2)+'%"></span>':'')+'</div>'+
      '<div class="rv4-scale-labels"><span>60</span><span>'+(document.documentElement.lang==='en'?'Baseline 100':'文献基準 100')+'</span><span>140</span></div>'+
      '<div class="rv4-scale-note" data-reference-scale-meaning>本人の負荷・危険度の測定値ではありません。</div>'+
      '</div>')
     +'</div>'
    +(fromGps&&gps.detailSaved&&['RUNNING','JOGGING','WALK'].includes(gps.activity)?
       '<div class="rv4-gps-gate"><div><small>GPSコースと身体の変化</small><strong>フラッグ地点の参考値を振り返る</strong><span>コース上の地点・速度・人体図を連動表示します</span></div><a data-gps-dynamic-gate href="#/dynamic-result?record='+encodeURIComponent(gps.id)+'">動的結果を見る ›</a></div>':'')

    +supplementalNote()+referenceHelp()+evidencePanel()+'</section>';
  };

 const fatigueScaleRow=(phase,value)=>{
  const stage=phase==='before'?'運動前':'運動後';
  const valid=value!==null&&Number.isFinite(value);
  const shown=valid?value+' / 10':'未回答';
  return '<div class="rv4-fatigue-scale-row" data-rof-stage="'+phase+'"><div class="rv4-fatigue-scale-heading"><span>'+stage+'</span><strong>'+shown+'</strong></div>'+
    '<div class="rv4-fatigue-scale-rail'+(!valid?' is-unanswered':value===0?' is-zero':'')+'" aria-hidden="true">'+
    (valid?'<span class="rv4-fatigue-scale-marker" style="left:'+(value*10)+'%"></span>':'')+'</div></div>';
 };
 const fatigueScale=()=>'<div class="rv4-fatigue-scale" role="group" aria-label="自分で回答した疲労感（0〜10）">'+
   fatigueScaleRow('before',before)+fatigueScaleRow('after',after)+
   '<div class="rv4-fatigue-scale-axis" aria-hidden="true">'+Array.from({length:11},(_,i)=>'<span style="--rof-position:'+i*10+'%">'+i+'</span>').join('')+'</div></div>';
 const instant=value=>{
  const display=formatLocalInstant(value,{language:document.documentElement.lang==='en'?'en':'ja'});
  return display?'<time datetime="'+clean(value)+'"><span>'+clean(display.date)+'</span> <span>'+clean(display.time)+'</span> <small>'+clean(display.offset)+'</small></time>':'<span>不明</span>';
 };
 const timeField=(label,value)=>'<div class="rv4-rof-time-field"><dt>'+label+'</dt><dd>'+instant(value)+'</dd></div>';
 const responseTimeCard=(phase,e,score,gpsOnly=false)=>'<section class="rv4-rof-time-card"><h4><span>'+(phase==='before'?'運動前':'運動後')+'</span><strong>'+(score===null?'未回答':clean(score)+' / 10')+'</strong></h4><dl>'+timeField('入力日時',e?.capturedAt)+(gpsOnly?'':timeField('評価日時（本人申告）',e?.assessedAt)+(ROF_TIME_BASIS_DISPLAY[e?.timeBasis]?'<div class="rv4-rof-time-field"><dt>評価方法</dt><dd>'+ROF_TIME_BASIS_DISPLAY[e.timeBasis]+'</dd></div>':''))+'</dl></section>';
 const correctionForm=()=>'<details class="rv4-rof-correction"><summary>回答を訂正する</summary>'+
 '<div class="rv4-rof-correct-form"><label>訂正する区分<select data-rof-correct-phase><option value="before">運動前</option><option value="after">運動後</option></select></label><label>訂正後の値（空欄は未回答）<input data-rof-correct-score type="number" min="0" max="10" step="1" placeholder="未回答"></label>'+
 '<label>評価時点（本人申告）<select data-rof-correct-basis><option value="UNKNOWN">不明</option><option value="AT_ENTRY">今、この画面で評価した</option><option value="RECALLED">過去の状態を思い出して入力</option></select></label><label>過去の評価日時（任意・本人申告）<input data-rof-correct-assessed type="datetime-local"></label><label>訂正理由（任意）<input data-rof-correct-reason maxlength="140"></label><button type="button" data-rof-correct-save>訂正して履歴を保存</button></div>'+'</details>';
 const responseHistory=()=>{
  if(fromGps&&gps.experience)return '<section class="rv4-rof-audit"><h3>GPS時の入力操作時刻</h3><p>端末のタイムゾーンで表示しています。</p><div class="rv4-rof-time-grid">'+responseTimeCard('before',{capturedAt:gps.experience.beforeCapturedAt},before,true)+responseTimeCard('after',{capturedAt:gps.experience.afterCapturedAt},after,true)+'</div></section>';
  if(!fromSaved||!options.record?.rofEvidence)return '';
  const record=options.record,corrections=record.rofCorrections||[];
  const evidence=phase=>corrections.filter(x=>x.phase===phase).at(-1)?.next||record.rofEvidence[phase];
  const scoreText=value=>value===null||value===undefined?'<span>未回答</span>':'<span>'+clean(value)+' / 10</span>';
  return '<section class="rv4-rof-audit"><h3>回答履歴</h3><details class="rv4-rof-time-help"><summary>日時の見方</summary><p>入力日時は端末に回答を入力した日時です。評価日時は本人が申告した日時です。運動との実際の前後関係は確認されていません。</p></details><div class="rv4-rof-time-grid">'+responseTimeCard('before',evidence('before'),before)+responseTimeCard('after',evidence('after'),after)+'</div><section class="rv4-rof-time-card rv4-rof-exercise"><h4>運動日時（本人申告）</h4><dl>'+timeField('開始',record.exerciseTiming?.startedAt)+timeField('終了',record.exerciseTiming?.endedAt)+'</dl></section><p class="rv4-rof-zone">端末のタイムゾーンで表示しています。</p><div class="rv4-rof-revision-count"><span>訂正履歴</span><strong>'+corrections.length+'</strong></div>'+
   (corrections.length?'<details class="rv4-rof-revisions"><summary>訂正履歴を開く</summary><p>訂正前の回答も保存されています。</p>'+corrections.map(x=>'<section class="rv4-rof-time-card"><h4>'+(x.phase==='before'?'運動前':'運動後')+'</h4><dl>'+timeField('訂正日時',x.changedAt)+'<div class="rv4-rof-time-field"><dt>訂正した値</dt><dd>'+scoreText(x.from)+' → '+scoreText(x.to)+'</dd></div><div class="rv4-rof-time-field"><dt>訂正理由</dt><dd>'+(x.reason?'<span data-user-authored>'+clean(x.reason)+'</span>':'<span>理由未記入</span>')+'</dd></div></dl></section>').join('')+'</details>':'')+correctionForm()+'</section>';
 };
 const fatigue=()=>!hasInput?'<section class="rv4-card rv4-fatigue rv4-empty-card" data-pane="fatigue"><div class="rv4-card-heading"><span class="rv4-icon warm">'+icon('fatigue')+'</span><div><h2>疲労感の記録</h2></div></div><p class="rv4-empty-note">疲労感の回答はありません。</p></section>':'<section class="rv4-card rv4-fatigue" data-pane="fatigue" data-rof-time-status="unverified"><div class="rv4-card-heading"><span class="rv4-icon warm">'+icon('fatigue')+'</span><div><h2>疲労感の記録</h2><p class="rv4-fatigue-caption" data-source-rof>自分で回答した疲労感（0〜10）</p></div></div>'+fatigueScale()+'<details class="rv4-fatigue-method"><summary>'+(fromSaved&&options.record?.rofEvidence?'疲労感の見方・回答履歴・訂正':fromGps?'疲労感の見方・回答履歴':'疲労感の見方')+'</summary><div class="rv4-fatigue-method-content"><p><strong>疲労感の評価方法（ROF-J）</strong></p><p>感じている疲労感を0〜10で回答する日本語版の尺度です。</p><p>'+ROF_J_ANCHORS.filter(a=>Number.isInteger(a.position)).map(a=>'<span>'+clean(a.positionLabel)+'</span>: <span>'+clean(a.descriptor)+'</span>').join('<br>')+'</p><p>'+clean(ROF_J_RIGHTS.scale)+' <span data-source-identifier>DOI: 10.1186/s40798-026-01108-8</span></p><p>'+(fromGps?'GPSが測定した疲労感ではなく、本人の回答です。入力操作時刻は評価・発生時刻の実測ではないため、時間的な差や原因は判定しません。':'「運動前／後」は回答区分です。入力操作時刻と本人申告の評価時刻を記録しますが、実際の時間的な順序が検証できないため、変化量や原因は判定しません。')+'未回答は「—」で、0と区別します。</p>'
 +responseHistory()+'</div></details></section>';
 const radar=()=>{
  const activityName=r=>ACTIVITY_LABELS[gaitOf(r)]||'活動種別不明';
  const labels=comparisonRecordLabels(choices,activityName,(_record,activity)=>activity);

  const selectedSequence=labels.find(r=>r.id===compareId)?.sequence;
  const comparisonFacts=r=>'<span class="rv4-compare-facts">'+(comparison?.status==='ready'?[activityName(r)]:comparisonRecordDetails(r,activityName(r)).split(' ・ ')).map(part=>'<span>'+clean(part)+'</span>').join('')+'</span>';
  const english=document.documentElement.lang==='en';
  const englishActivities={RUNNING:'Running',JOGGING:'Jogging',WALK:'Walking'};
  const optionsHtml=choices.map((r,i)=>{
   const {label,sequence}=labels[i],gait=gaitOf(r);
   const caption=english?[sequence?'Record '+sequence:null,r.date,comparisonRecordDetails(r,englishActivities[gait]||'Activity Type Unknown')].filter(Boolean).join(' · '):label;
   const difference=gait===gaitOf(options.record)?'':english?' (Different Activity Type)':'（活動種別が異なる）';
   return '<option value="'+clean(r.id)+'"'+(compareId===r.id?' selected':'')+'>'+clean(caption+difference)+'</option>';
  }).join('');
  const selector=fromSaved&&choices.length?'<label class="rv4-compare-label" for="rv4-compare-select">'+(english?'Compare with a record':'比較する記録')+'</label><select id="rv4-compare-select" data-compare-select><option value="">'+(english?'Choose a record':'記録を選ぶ')+'</option>'+optionsHtml+'</select>':'';
  // The OS select may visually elide its long option labels. Preserve the native
  // options and render the chosen record's complete identification as wrapping text.
  const selectedCaption=fromSaved&&other?'<div class="rv4-compare-caption" data-compare-caption data-inquiry-localized lang="'+(english?'en':'ja')+'"><small>'+(english?'Comparison record details':'比較相手の詳細')+'</small><strong>'+clean(other.date)+(selectedSequence?' · '+(english?'Record ':'記録')+clean(selectedSequence):'')+'</strong><div class="rv4-compare-caption-facts">'+comparisonRecordDetails(other,english?(englishActivities[gaitOf(other)]||'Activity Type Unknown'):activityName(other)).split(' ・ ').map(part=>'<span>'+clean(part)+'</span>').join('')+'</div>'+(gaitOf(other)!==gaitOf(options.record)?'<p class="rv4-compare-caption-warning">'+(english?'Different Activity Type':'活動種別が異なる')+'</p>':'')+'</div>':'';
  // Reference values are re-evaluated from both saved records using the current model.
  // This is not a stored historical output snapshot from the original run date.
  const regionCmp=fromSaved&&other?compareBodyReferenceRows(
    options.record,other,reference,calculateActivityReference(other),bodyReferenceEngineId(chosen)):null;
  // The compared record may share a date or be later than the selected record.
   const provenance=fromSaved&&other&&comparison?.status!=='ready'?'<div class="rv4-compare-summary" aria-label="比較中の記録"><div><small>比較相手</small><strong>'+clean(other.date)+(selectedSequence?' · '+(document.documentElement.lang==='en'?'Record ':'記録')+clean(selectedSequence):'')+'</strong>'+comparisonFacts(other)+'</div><div><small>選択中</small><strong>'+clean(options.record.date)+'</strong>'+comparisonFacts(options.record)+'</div></div>':'';
   // Localize the system-generated comparison explanation at render time.
   const regionCopy=message=>clean(english?(ENGLISH_RESULT_COPY[message]||message):message);
   const regionCmpView=fromSaved&&other&&comparison?.status==='ready'?'<section class="rv4-region-compare" aria-label="同一部位の文献参考値比較">'+
    '<div class="rv4-region-compare-heading"><h3>部位の文献参考値</h3><span>同一部位</span></div>'+
    '<label class="rv4-region-compare-picker">比較する部位 <select data-reference-compare-region aria-label="文献参考値を比較する部位">'+
    OFFICIAL_NAMES.map(([id,name])=>'<option value="'+clean(id)+'"'+(id===chosen?' selected':'')+'>'+clean(name)+'</option>').join('')+
    '</select></label>'+
    (regionCmp?.status==='ready'?
      '<div class="rv4-region-compare-stats" role="group" aria-label="同一部位の文献参考値の差">'+
        '<div><small>比較相手</small><strong>'+format(regionCmp.previousValue,1)+'</strong></div>'+
        '<div><small>選択中</small><strong>'+format(regionCmp.currentValue,1)+'</strong></div>'+
        '<div class="rv4-region-compare-change"><small>参考値の差</small><strong>'+(regionCmp.difference>0?'+':'')+format(regionCmp.difference,1)+' <em>ポイント</em></strong></div>'+
      '</div>':
      '<p class="rv4-region-compare-unavailable" role="status" data-inquiry-localized>'+(english?'Reference values for this region cannot be compared.':'この部位の参考値は比較できません')+'</p>')+
    '<details class="rv4-region-compare-method"><summary data-inquiry-localized>'+(regionCmp?.status==='ready'?(english?'Calculation Conditions and Limits':'比較値の算出条件と限界'):(english?'Why Comparison Is Unavailable':'比較できない理由'))+'</summary><p data-inquiry-localized>'+(regionCmp?.status==='ready'?regionCopy('保存した走行情報を現在の同一モデルで再計算した参考値です。記録当時の結果を再現したものではありません。')+(english?' ':'')+regionCopy(regionCmp.note):regionCopy(regionCmp?.reason||'両方の記録について参考情報を確認できません'))+'</p></details></section>':'';
  const comparisonCell=(r,record,value)=>{
   const metric=r.key==='distance'?'distanceKm':r.key==='duration'?'durationSeconds':null;
   if(!metric)return clean(value);
   const displayed=entry=>metric==='distanceKm'?Number(entry[metric].toFixed(2)):entry[metric];
   const max=Math.max(displayed(comparison.current),displayed(comparison.other));
   if(!Number.isFinite(max)||max<=0)return clean(value);
   const percent=Math.max(0,Math.min(100,displayed(record)/max*100));
   return clean(value)+'<span class="rv4-compare-meter" aria-hidden="true"><i style="width:'+percent.toFixed(2)+'%"></i></span>';
  };
  const comparisonRowLabel=row=>row.key==='rofBefore'?(english?'Fatigue (before activity)':'疲労感（運動前）'):row.key==='rofAfter'?(english?'Fatigue (after activity)':'疲労感（運動後）'):row.label;
  const columnRecord=(label,record,sequence)=>'<span>'+label+'</span><small class="rv4-compare-column-date">'+clean(record.date)+'</small>'+(sequence?'<small class="rv4-compare-column-date">'+(english?'Record ':'記録')+clean(sequence)+'</small>':'');
  const compareTable=comparison?.status==='ready'?'<div class="rv4-comparison-scroller"><table class="rv4-comparison-table" role="table"><caption>'+ (english?'Activity and self-reported fatigue':'走行記録・本人の疲労感の比較') +'</caption><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">項目</th><th scope="col" role="columnheader">'+columnRecord(english?'Compared Record':'比較相手',comparison.other,selectedSequence)+'</th><th scope="col" role="columnheader">'+columnRecord(english?'Selected Record':'選択中',comparison.current,null)+'</th><th scope="col" role="columnheader">差</th></tr></thead><tbody role="rowgroup">'+comparison.rows.map(r=>'<tr role="row"><th scope="row" role="rowheader">'+clean(comparisonRowLabel(r))+'</th><td role="cell">'+comparisonCell(r,comparison.other,r.first)+'</td><td role="cell">'+comparisonCell(r,comparison.current,r.second)+'</td><td role="cell" data-difference-label="'+(english?'Difference: ':'差：')+'">'+clean(comparisonDifference(r,document.documentElement.lang==='en'))+'</td></tr>').join('')+'</tbody></table></div>'+'<details class="rv4-comparison-caution"><summary>比較結果の限界</summary><p>'+comparison.uncertainty+'</p><p>'+(english?'The longer bar within each distance or duration row represents the larger displayed value. Do not compare bar lengths across different metrics.':'距離・経過時間の棒は、各行の大きい表示値を基準にしています。異なる項目同士の棒の長さは比較できません。')+'</p></details>':
   '<p class="rv4-comparison-empty">'+clean(!hasInput?'走行記録を保存すると、過去との比較を確認できます。':fromGps?'GPS記録の文献参考値は自動で比較しません。':hasInvalidCompare?'指定された比較相手は保存記録にありません。':comparison?.reason||'同じ活動種別の保存記録をもう1件残すと、距離・時間・疲労感を見比べられます。')+'</p>';

  const compareMemos=comparison?.status==='ready'?'<details class="rv4-comparison-notes"><summary>記録のメモ</summary><div class="rv4-comparison-memos"><div><small>比較相手のメモ</small><p'+(comparison.other.memo?' data-user-authored':'')+'>'+clean(comparison.other.memo||'メモなし')+'</p></div><div><small>選択中の記録のメモ</small><p'+(comparison.current.memo?' data-user-authored':'')+'>'+clean(comparison.current.memo||'メモなし')+'</p></div></div></details>':'';

  // A previous note remains on its original run. The user chooses a specific
  // note AND writes a new observation before any new run-linked note is saved.
  const applicable=fromSaved&&other&&comparison?.status==='ready'&&
   other.date<=options.record.date&&
   (other.date!==options.record.date||Date.parse(other.createdAt)<Date.parse(options.record.createdAt));
  const notes=applicable&&Array.isArray(options.questionNotes)?
   options.questionNotes.filter(n=>n.recordId===other.id&&typeof n.text==='string'&&n.text.trim()&&typeof n.id==='string'):[];
  const questionPanel=notes.length?'<details class="rv4-question-continuation" aria-label="元の問いを今回の記録で振り返る">'+
   '<summary>前回の問いを見返す（任意）</summary><p>'+clean(other.date)+'の記録に残した問いです。自動では転記しません。</p>'+ 
   '<label>元の問いを選ぶ<select data-run-question-source><option value="">選択してください</option>'+
   notes.map(n=>'<option value="'+clean(n.id)+'">'+clean(n.text.slice(0,90))+'</option>').join('')+'</select></label>'+
   '<label>今回考えたこと（1〜500文字）<textarea data-run-question-text maxlength="500" rows="3" placeholder="前回の問いを見て、今回どう感じたかを書きます"></textarea></label>'+
   '<button type="button" data-run-question-save>本人が選んで保存する</button><p role="status" class="rv4-question-notice"></p><small>元の問いや走行記録は変更しません。科学的な因果や改善を判定する機能ではありません。</small></details>':'';
  return '<section class="rv4-card rv4-history" data-pane="radar"><div class="rv4-card-heading"><span class="rv4-icon">'+icon('radar')+'</span><div><h2>過去と比較</h2></div></div>'+selector+selectedCaption+provenance+compareTable+regionCmpView+compareMemos+(fromGps?'<a class="rv4-history-back" href="#/history">保存履歴でほかの記録を確認する</a><details class="rv4-gps-compare-method"><summary>GPS比較の条件と限界</summary><p>保存方法・活動条件・計算基準を確認できない参考値は同列に並べません。</p></details>':'')+questionPanel+
   '</section>';
 };
  const reflectionInvite=()=>{
   const explore=fromGps?explorationHref({sourceType:'GPS_V2',recordId:gps.id}):resultReflectionHref;
   if(!explore)return '';
   const recordQuery=fromGps?'gps='+encodeURIComponent(gps.id):'record='+encodeURIComponent(options.recordId);
   const en=document.documentElement.lang==='en';
   return `<nav class="rv4-next-phase" aria-label="${en?'Related actions':'次にできること'}">
    <a class="rv4-next-link" href="${clean(explore)}" data-result-knowledge="explore">
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5c4-1 7 0 9 2 2-2 5-3 9-2v14c-4-1-7 0-9 2-2-2-5-3-9-2zM12 7v14"/></svg>
     <span><strong>${en?'Read articles about this run':'この走行の関連記事を読む'}</strong><small>${en?'Save observations or questions for each article.':'記事ごとに気づきや疑問をメモできます。'}</small></span><span aria-hidden="true">›</span>
    </a>
    <a class="rv4-next-link" data-result-reflection-entry href="#/result?${recordQuery}&amp;report=1">
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h7l2 2h9v12H3zM3 6V4h8l2 2h8v2"/></svg>
     <span><strong>${en?'View record file':'記録ファイルを見る'}</strong><small>${en?'Records and notes for this activity':'この走行の記録とメモ'}</small></span><span aria-hidden="true">›</span>
    </a>
   </nav>`;
  };
  const extras=()=>!hasInput?'':'<details class="rv4-details rv4-run-details"><summary><span><strong>走行の詳細</strong></span></summary><div class="rv4-extra-grid"><div><small>シューズ</small><strong data-user-authored>'+clean(draft.shoeName||'—')+'</strong></div><div><small>歩数</small><strong>'+(positive(draft.steps)!==null?format(positive(draft.steps))+' 歩':'—')+'</strong></div><div><small>上り割合</small><strong>'+(number(draft.upPercent)!==null?format(number(draft.upPercent))+'%':'—')+'</strong></div></div><div class="rv4-note"><small>記録時のメモ</small><p '+(draft.memo?'data-user-authored':'')+'>'+clean(draft.memo||'記録がありません')+'</p></div></details>';

 const missingActivityPanel=()=>!activityMissing?'':`<section class="rv4-activity-missing" role="group" aria-label="保存済み記録の活動種別を設定"><div><strong>12部位の参考値を表示するために、活動種別を選択してください</strong><p>この記録は活動種別が未設定です。距離と時間から活動の種類を推測しないため、数値は未取得となっています。</p></div><div class="rv4-activity-options">${[['RUNNING','ランニング'],['JOGGING','ジョギング'],['WALK','ウォーキング']].map(([id,label])=>`<button type="button" data-result-gait="${id}">${label}</button>`).join('')}</div><small>選択した活動種別だけをこの記録に保存します。走歩混在や文献の適用速度範囲外では、数値を算出できない場合があります。</small></section>`;
 const reflectionPath=()=>'<details class="rv4-reading-route rv4-header-help"><summary aria-label="結果の見方を開く">？</summary><p>記録を理解する順番：走行の事実、疲労感、文献の参考情報、過去比較。詳しい条件は各項目で確認できます。</p></details>';
 const resultNotice=()=>{
  const label=fromGps?'GPS記録':fromSaved?'保存した手入力記録':hasInput?'保存前の入力':'記録なし';
  const unavailableHint=reference?.reason==='MIXED_GAIT_NOT_QUANTIFIED'?'（走歩混在）':reference?.reason==='GAIT_NOT_SELECTED'?'（活動種別未設定）':reference?.state==='NO_AUTHORIZED_SPEED_REFERENCE'?'（文献条件外）':'';
  const status=fromGps||fromSaved?(reference?.count!==undefined?'参考値 '+reference.count+'/12部位'+(reference.count===0?unavailableHint:''):'参考値なし'+unavailableHint):'';
  if(!hasInput)return '<div class="rv4-notice" role="status"><span>記録なし</span><span>走行記録を保存すると結果を確認できます。</span></div><div class="rv4-empty-path"><a href="#/record">'+(document.documentElement.lang==='en'?'Enter a record manually':'手入力で記録')+'</a><a href="#/history">'+(document.documentElement.lang==='en'?'History':'履歴')+'</a></div>';
  return '<div class="rv4-notice rv4-result-status" role="status" data-result-source="'+(fromGps?'GPS_V2':fromSaved?'MANUAL':'DRAFT')+'"><span>'+label+'</span>'+(fromGps?'<small class="rv4-result-detail-state">'+(gps.detailSaved?'GPSコース詳細を保存済み':'GPS概要のみ（位置情報なし）')+'</small>':'')+(status?'<strong>'+status+'</strong>':'')+'</div>';
 };
 const referenceSummary=label=>'<summary><span class="rv4-method-label">'+clean(label)+'</span></summary>';
 const referenceHelp=()=>{
  if(!hasInput)return '';
  const reason=reference?.reason==='MIXED_GAIT_NOT_QUANTIFIED'?'走歩混在は単一活動として数値化しません。':reference?.reason==='GAIT_NOT_SELECTED'?'活動種別が未選択のため部位別値は表示しません。':'この速度条件で算出可能な部位別文献参考値はありません。';
  const detail=reference?.count?'活動種別：'+clean(ACTIVITY_LABELS[reference.activity]||'未設定')+'。平均速度：'+format(reference.speedMps,2)+' m/s。文献条件に合う'+reference.count+'/12部位のみ算出。路面・勾配は数値補正していません。':reason;
  return '<details class="rv4-method-disclosure rv4-reference-help">'+referenceSummary('参考値の見方・限界')+'<p>タップで部位を確認</p><p>100はその部位の研究基準です。例えば120は、同じ文献指標の基準値に対して1.2倍の参考値を表します。</p><p>色は60〜140で表示します。参考値は変更しません。</p><p>'+detail+' この色は各部位自身の文献基準100との差を示し、危険度や部位間の順位ではありません。個人の身体負荷を直接測定した値ではありません。</p></details>';
 };
 const resultActions=()=>!hasInput&&!options.annotationLink?'':'<div class="rv4-actions"><details class="rv4-export-menu"><summary><span>操作</span><span class="rv4-export-chevron" aria-hidden="true"></span></summary><div class="rv4-export-options">'+
   (options.annotationLink?'<a class="rv4-posthoc-entry" data-posthoc-entry href="'+clean(options.annotationLink)+'">記録の修正・追記</a>':'')+
   (hasInput?'<p class="rv4-export-heading">保存・出力</p><button type="button" data-download '+(!(distance!==null&&duration>0)?'disabled':'')+'>画像で保存</button><button type="button" data-print>印刷</button><div class="rv4-export-privacy"><label><input type="checkbox" data-export-date '+(exportDate?'checked':'')+'>日付を画像に含める（任意）</label><label><input type="checkbox" data-export-rof '+(exportRof?'checked':'')+'>自分で回答した疲労感を画像・印刷に含める（任意）</label><small>既定では日付・疲労感・後日申告・自由記述・GPS経路を出力しません。本人が明示的に選んだ項目だけを追加できます。</small><p class="rv4-export-status" data-export-status role="status" aria-live="polite" hidden></p></div>':'')+
   '</div></details></div>';
 const sourceDetails=()=>'<details class="rv4-hero-sources"><summary>記録の出所を確認</summary><div class="rv4-hero-source-grid">'+
 '<p><strong>距離</strong><span data-source-distance>出所：'+clean(origin.distance)+'</span></p>'+
 '<p><strong>時間</strong><span data-source-duration>出所：'+clean(origin.duration)+'</span></p>'+
 '<p><strong>平均ペース</strong><span data-source-pace>出所：'+clean(origin.pace)+'</span></p>'+
 '<p><strong>疲労感</strong><span data-source-rof-detail>出所：'+clean(origin.rof)+'</span></p></div></details>';
 const hero=()=>!hasInput?'':'<section class="rv4-hero"><div class="rv4-hero-left"><small class="rv4-date">'+titleDate+'　<span>'+clean(ACTIVITY_LABELS[fromGps?gps.activity:fromSaved?gaitOf(options.record):draft.activityGait]||'活動種別未設定')+'</span></small><div class="rv4-measures"><div class="rv4-distance"><small>距離</small><strong>'+format(distance,2)+'</strong><span>km</span></div><div class="rv4-secondary"><div><small>'+(fromGps?'測定中の時間':'経過時間')+'</small><strong>'+durationText+'</strong></div><div><small>平均ペース</small><strong>'+pace+' <em>/km</em></strong></div></div></div></div>'+resultNotice()+'<div class="rv4-hero-details">'+extras()+sourceDetails()+'</div></section>';
 // WebKit can keep a native <summary> at 13px even when its rem-based
 // style is important. Match the *visible* text to the actual document root.
 // This does not measure or change any running/scientific reference values.
 const syncReferenceLabelFont=()=>{
  const rootPx=parseFloat(getComputedStyle(document.documentElement).fontSize);
  const size=Math.min(18,Math.max(12,(Number.isFinite(rootPx)?rootPx:16)*0.8125));
  root.querySelectorAll('.rv4-method-label').forEach(label=>label.style.setProperty('font-size',size+'px','important'));
 };
 function draw(){
  drawRevision++;
  disposeResultNavigation(root);
  const app=root.querySelector('.rv4-app');
  const openState=new Map(),draftState=new Map();
  let focusedDisclosure=null;
  if(rendered){
   for(const selector of disclosureSelectors){
    const el=app.querySelector(selector);
    if(!el)continue;
    openState.set(selector,el.open);
    if(el.querySelector(':scope > summary')===root.activeElement)focusedDisclosure=selector;
   }
   for(const selector of draftSelectors){
    const control=app.querySelector(selector);
    if(control)draftState.set(selector,control.value);
   }
  }
  app.innerHTML='<div class="rv4-frame"><header class="rv4-header"><div class="rv4-header-left"><h1>結果</h1></div>'+resultActions()+reflectionPath()+'</header>'+hero()+(hasInput?'':resultNotice())+missingActivityPanel()+nav()+'<div class="rv4-grid" data-tab-state="'+tab+'">'+body()+'<div class="rv4-side">'+fatigue()+radar()+'</div></div>'+(options.getPostHocHtml?'<section class="rv4-posthoc-summary" data-posthoc-summary aria-label="'+clean(options.postHocLabel||'記録時と後日申告の区別')+'">'+options.getPostHocHtml()+'</section>':'')+reflectionInvite()+'</div>';
  app.querySelector('[data-result-knowledge="explore"]')?.addEventListener('click',event=>{
   if(!options.onExplore||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
   event.preventDefault();
   options.onExplore({chosen,view,tab,showBodyNumbers,compareId,openEvidence:app.querySelector('.rv4-region-evidence')?.open===true});
  });
  app.querySelector('[data-result-reflection-entry]')?.addEventListener('click',event=>{
   if(!options.onRecordFile||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
   const snapshot={chosen,view,tab,showBodyNumbers,compareId,openEvidence:app.querySelector('.rv4-region-evidence')?.open===true};
   if(options.onRecordFile(event.currentTarget.getAttribute('href'),snapshot))event.preventDefault();
  });
  if(!rendered&&options.knowledgeState?.recordKey===recordKey&&options.knowledgeState?.openEvidence===true){const detail=app.querySelector('.rv4-region-evidence');if(detail)detail.open=true;}
  for(const [selector,open] of openState){
   const el=app.querySelector(selector);
   if(el)el.open=open;
  }
  for(const [selector,value] of draftState){
   const el=app.querySelector(selector);
   if(!el)continue;
   // If the available choices changed, do not manufacture a selection.
   if(el.tagName==='SELECT'&&![...el.options].some(opt=>opt.value===value))continue;
   el.value=value;
  }
  if(focusedDisclosure)app.querySelector(focusedDisclosure)?.querySelector(':scope > summary')?.focus({preventScroll:true});
  const reportEl=app.querySelector("[data-run-article]");
  if(!rendered&&options.openRunArticle===true&&reportEl)requestAnimationFrame(()=>reportEl.scrollIntoView({block:"start"}));
  rendered=true;
  syncReferenceLabelFont();
  root.querySelector('.rv4-app').dataset.printRof=exportRof?'true':'false';
  root.querySelector('[data-export-date]')?.addEventListener('change',e=>{exportDate=e.target.checked});
  root.querySelector('[data-export-rof]')?.addEventListener('change',e=>{
   exportRof=e.target.checked;root.querySelector('.rv4-app').dataset.printRof=exportRof?'true':'false';
  });
  root.querySelectorAll('[data-result-gait]').forEach(b=>b.addEventListener('click',()=>{
    if(!activityMissing||!['RUNNING','JOGGING','WALK'].includes(b.dataset.resultGait))return;
    options.onAssignGait?.(b.dataset.resultGait);
   }));
  root.querySelector('[data-rof-correct-save]')?.addEventListener('click',()=>{
   const phase=root.querySelector('[data-rof-correct-phase]')?.value;
   const raw=root.querySelector('[data-rof-correct-score]')?.value;
   const timeBasis=root.querySelector('[data-rof-correct-basis]')?.value||'UNKNOWN';
   const text=root.querySelector('[data-rof-correct-assessed]')?.value||'';
   const assessedAt=timeBasis==='RECALLED'&&text&&!Number.isNaN(Date.parse(text))?new Date(text).toISOString():null;
   const reason=root.querySelector('[data-rof-correct-reason]')?.value||'';
   options.onCorrectRof?.(phase,raw===''?null:Number(raw),{timeBasis,assessedAt,reason});
  });
  // Local anatomy interactions stay on the current result and preserve the viewport.
  const redrawBody=(selector)=>{
   const y=window.scrollY,x=window.scrollX;
   draw();
   const revision=drawRevision;
   root.querySelector(selector)?.focus({preventScroll:true});
   const restore=()=>window.scrollTo({top:y,left:x,behavior:'instant'});
   restore();
   // English copy is applied by the document's mutation observer. Restore once
   // before the next paint, after that localized layout has settled.
   requestAnimationFrame(()=>{if(host.isConnected&&drawRevision===revision)restore()});
  };
  root.querySelector('[data-label-toggle]')?.addEventListener('click',()=>{showBodyNumbers=!showBodyNumbers;redrawBody('[data-label-toggle]')});
  root.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;const v=selectedView();if(!v.paths.some(x=>x[0]===chosen))chosen=v.paths[0][0];redrawBody('[data-view="'+view+'"]')}));
  root.querySelector('[data-result-region-select]')?.addEventListener('change',e=>{
   const id=e.currentTarget.value;if(!selectedView().paths.some(([key])=>key===id))return;
   chosen=id;redrawBody('[data-result-region-select]');
  });
  root.querySelectorAll('.rv4-body-svg [data-region]').forEach(b=>{const select=()=>{
   chosen=b.dataset.region;redrawBody('.rv4-body-svg [data-region="'+chosen+'"]');
  };b.addEventListener('click',select);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}})});
  // Accept taps on the SVG itself when a thin/nonconvex region is hit but the
  // browser targets the SVG container instead of its path.
  root.querySelector('.rv4-body-svg')?.addEventListener('click',e=>{
    if(e.target.closest?.('[data-region]'))return;
    const svg=e.currentTarget,point=svg.createSVGPoint();
    point.x=e.clientX;point.y=e.clientY;
    const transform=svg.getScreenCTM();
    if(!transform)return;
    const local=point.matrixTransform(transform.inverse());
    const parts=[...svg.querySelectorAll('.rv4-region')];
    let hit=parts.find(path=>path.isPointInFill(local));
    if(!hit){
      const distance=path=>{
        const b=path.getBBox();
        const dx=Math.max(b.x-local.x,0,local.x-(b.x+b.width));
        const dy=Math.max(b.y-local.y,0,local.y-(b.y+b.height));
        return Math.hypot(dx,dy);
      };
      const ranked=parts.map(path=>({path,d:distance(path)})).sort((a,b)=>a.d-b.d);
      if(ranked[0]?.d<=12)hit=ranked[0].path;
    }
    if(hit){chosen=hit.dataset.region;redrawBody('.rv4-body-svg [data-region="'+chosen+'"]')}
  });
  // Invisible accessible tap targets supplement narrow multi-contour official paths;
  // no official region geometry or scientific data is modified.
  const liveSvg=root.querySelector('.rv4-body-svg');
  liveSvg?.querySelectorAll('.rv4-region').forEach(path=>{
    const b=path.getBBox();
    let best=null;
    const svgPoint=liveSvg.createSVGPoint();
    for(let yi=1;yi<=15;yi++)for(let xi=1;xi<=15;xi++){
      svgPoint.x=b.x+b.width*xi/16;svgPoint.y=b.y+b.height*yi/16;
      if(!path.isPointInFill(svgPoint))continue;
      const score=Math.hypot(svgPoint.x-(b.x+b.width/2),svgPoint.y-(b.y+b.height/2));
      if(!best||score<best.score)best={x:svgPoint.x,y:svgPoint.y,score};
    }
    if(!best)return;
    const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
    dot.setAttribute('cx',String(best.x));dot.setAttribute('cy',String(best.y));
    dot.setAttribute('r','9');dot.setAttribute('fill','transparent');
    dot.setAttribute('stroke','none');dot.setAttribute('pointer-events','all');
    dot.setAttribute('data-tap-region',path.dataset.region);
    dot.setAttribute('aria-hidden','true');
    dot.style.cursor='pointer';
    dot.addEventListener('click',e=>{e.stopPropagation();chosen=path.dataset.region;redrawBody('.rv4-body-svg [data-region="'+chosen+'"]')});
    liveSvg.append(dot);
  });
  root.querySelector('[data-run-question-save]')?.addEventListener('click',()=>{
    const sourceNoteId=root.querySelector('[data-run-question-source]')?.value||'';
    const text=root.querySelector('[data-run-question-text]')?.value||'';
    if(!sourceNoteId||!text.trim()){
      const notice=root.querySelector('.rv4-question-notice');
      if(notice)notice.textContent='元の問いを選び、今回の気づきを入力してください';
      return;
    }
    options.onContinueQuestion?.(sourceNoteId,text,other?.id);
  });
  root.querySelector('[data-compare-select]')?.addEventListener('change',event=>{
    const target=event.currentTarget.value;
    // Stay on the same saved record; never treat a missing comparison as a different run.
    if(target&&choices.some(r=>r.id===target))location.hash=resultLink+'&compare='+encodeURIComponent(target)+'&view=compare';
    else location.hash=resultLink+'&compare=&view=compare';
  });
  root.querySelector('[data-reference-compare-region]')?.addEventListener('change',event=>{
    const id=event.currentTarget.value;
    if(OFFICIAL_NAMES.some(([official])=>official===id)){
      chosen=id;
      view=BODY_REGION_VIEWS.find(v=>v.paths.some(([bodyId])=>bodyId===chosen))?.key||view;
      draw();
      root.querySelector('[data-reference-compare-region]')?.focus({preventScroll:true});
    }
  });
  const exportMenu=root.querySelector('.rv4-export-menu');
  exportMenu?.addEventListener('keydown',event=>{
   if(event.key==='Escape'&&exportMenu.open){event.preventDefault();exportMenu.open=false;exportMenu.querySelector('summary')?.focus();}
  });
  root.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{
   const changed=tab!==b.dataset.tab,rail=root.querySelector('.rv4-mobile-tabs');
   const pinned=changed&&rail&&getComputedStyle(rail).position==='sticky'&&root.querySelector('.rv4-hero')?.getBoundingClientRect().bottom<0;
   tab=b.dataset.tab;draw();const next=root.querySelector('[data-tab="'+tab+'"]');next?.focus({preventScroll:true});
   const pane=root.querySelector('[data-pane="'+tab+'"]');
   if(changed&&pane)pane.dataset.panelArrival='';
   if(pinned&&pane)pane.scrollIntoView({block:'start',behavior:'instant'});
  }));
  bindResultNavigation(root);
  root.querySelector('[data-print]')?.addEventListener('click',()=>window.print());
  root.querySelector('[data-download]')?.addEventListener('click',saveCard);
 }
 function exportNotice(message,error=false){
  const status=root.querySelector('[data-export-status]');
  if(!status)return;
  status.textContent=message;status.hidden=!message;
  status.setAttribute('role',error?'alert':'status');
 }
 function saveCard(){
  if(distance===null||!(duration>0))return;
  exportNotice('');
  const isEnglish=document.documentElement.lang==='en';
  const disclosure=resultExportDisclosure({date:draft.date,before,after,includeDate:exportDate,includeRof:exportRof});
  const evidence=resultImageAnnotation({gps:fromGps,saved:fromSaved,reference});
  const copy=isEnglish?englishResultImageCopy({evidence,disclosure,gps:fromGps,saved:fromSaved}):null;
  const failText=isEnglish?copy.imageError:'画像を作成できませんでした。端末やブラウザーの状態を確認してください。';
  try{
   const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=630;const c=canvas.getContext('2d');
   if(!c){exportNotice(failText,true);return;}
   const fill=c.createLinearGradient(0,0,1200,630);fill.addColorStop(0,'#0e4158');fill.addColorStop(1,'#061622');c.fillStyle=fill;c.fillRect(0,0,1200,630);
   c.strokeStyle='#35d4da';c.lineWidth=3;c.strokeRect(38,38,1124,554);
   // The PNG has its own fixed columns. Fit complete text in either language
   // using the real font metrics, without clipping or horizontal distortion.
   const t=(value,x,y,size,color='#effdff',width=x<685?590:450)=>{
    const text=String(value);
    const font=px=>'700 '+px+'px system-ui,sans-serif';
    c.font=font(size);c.fillStyle=color;
    const measured=c.measureText(text).width;
    if(measured>width)c.font=font(Math.floor(size*width/measured*10)/10);
    c.fillText(text,x,y,width);
   };
   const activity=fromGps?gps.activity:fromSaved?gaitOf(options.record):draft.activityGait;
   const mixed=fromGps?activity==='MIXED':draft.runningFormat==='RUN_WALK';
   const activityName=mixed?(isEnglish?'Run–walk':'走歩混在'):
    (isEnglish?({RUNNING:'Running',JOGGING:'Jogging',WALK:'Walking'})[activity]:ACTIVITY_LABELS[activity])||(isEnglish?'Activity type unset':'活動種別未設定');
   t((isEnglish?copy.title:'活動結果')+' · '+activityName,70,100,28);
   t(isEnglish?copy.dateText:disclosure.dateText,70,148,20,'#9ecbd7',540);
   t(isEnglish?copy.distance:'距離',70,205,22,'#9ecbd7');
   t(format(distance,2)+' km',65,333,100,'#effdff',590);
   t((isEnglish?copy.duration:'時間')+'  '+durationText,70,414,28,'#effdff',545);
   t(isEnglish?copy.pace+'  '+pace+' /km':'平均ペース  '+pace+' /km',70,465,28,'#effdff',545);
   t(isEnglish?copy.source:fromGps?'端末に保存したGPS記録':fromSaved?'端末に保存した手入力記録':'まだ保存していない記録',70,553,20,'#9ecbd7',545);
   t(isEnglish?copy.referenceHeading:'文献参考値の表示状況',685,211,20,'#abd6de',450);
   t(isEnglish?copy.evidence.status:evidence.status,685,255,21,'#effdff',450);
   t(isEnglish?copy.evidence.detail:evidence.detail,685,298,16,'#abd6de',450);
   t(isEnglish?copy.notMeasured:'本人の身体負荷の実測値ではありません',685,353,17,'#effdff',450);
   t(isEnglish?copy.notRisk:'部位間の順位・傷害リスクを示しません',685,387,17,'#effdff',450);
   t(isEnglish?copy.rofText:disclosure.rofText,685,462,disclosure.includeRof?17:16,'#abd6de',450);
   t(isEnglish?copy.privateLine:disclosure.includeRof?'回答の実際の時間的前後差は判定しません':'自由記述・後日申告・経路は掲載しません',685,506,15,'#abd6de',450);
   t(isEnglish?copy.detailLine:'部位別数値の詳細はアプリ内で確認',685,550,16,'#abd6de',450);
   /* No internal branding and no private content without an opt-in. */
   canvas.toBlob(blob=>{
    if(!blob){exportNotice(failText,true);return;}
    let url=null;
    try{
     url=URL.createObjectURL(blob);
     const a=document.createElement('a');a.href=url;a.download=activity==='RUNNING'&&!mixed?(isEnglish?copy.fileName:'走行結果.png'):(isEnglish?'Activity Results.png':'活動結果.png');a.click();
     exportNotice(isEnglish?copy.imageStarted:'画像の保存操作を開始しました。端末のダウンロード状況をご確認ください。');
    }catch{exportNotice(failText,true);}
    finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),2000);}
   },'image/png');
  }catch{exportNotice(failText,true);}
 }
 if(!root.querySelector('.rv4-app'))root.innerHTML='<style data-result-inline-styles>'+RESULT_STYLES+RESULT_GAIT_STYLES+RESULT_VISUAL_STYLES+RESULT_ANATOMY_RELIEF_STYLES+RESULT_GPS_GATE_STYLES+RESULT_REFLECTION_STYLES+RESULT_ROF_LAYOUT_STYLES+RESULT_QUESTION_STYLES+RESULT_CONTROL_LAYOUT_STYLES+RESULT_HEADER_AND_PROVENANCE_STYLES+PRIVATE_PRINT_STYLES+RESULT_ACTIONS_V2_STYLES+RESULT_BUTTON_CONTRAST_STYLES+RESULT_BODY_LAYOUT_STYLES+RESULT_REFLECTION_ENTRY_STYLES+KNOWLEDGE_STYLES+RESULT_HELP_RIGHT_STYLES+RESULT_READABILITY_STYLES+RESULT_LIGHT_STYLES+String.raw`
@media screen and (forced-colors:none) and (prefers-contrast:no-preference){
 :host([data-result-theme="light"]) .rv4-app .rv4-next-link[data-result-knowledge="explore"]:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled){background:linear-gradient(155deg,#eaf4e6,#c3ddbf 58%,#98beaa)!important;color:#183d30!important;-webkit-text-fill-color:currentColor!important;border-color:#507c66!important;box-shadow:0 3px 9px #142c3a26,inset 0 1px 0 #ffffff44!important;}
 :host([data-result-theme="light"]) .rv4-app .rv4-next-link[data-result-knowledge="explore"]:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled) :is(strong,small,svg,span){color:inherit!important;-webkit-text-fill-color:currentColor!important;}
 :host([data-result-theme="dark"]) .rv4-app .rv4-next-link[data-result-knowledge="explore"]:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled){background:linear-gradient(155deg,#233f3c,#345b50 58%,#3f6c5a)!important;color:#f6fff8!important;-webkit-text-fill-color:currentColor!important;border-color:#8cb6a0!important;box-shadow:0 3px 9px #142c3a26,inset 0 1px 0 #ffffff44!important;}
 :host([data-result-theme="dark"]) .rv4-app .rv4-next-link[data-result-knowledge="explore"]:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled) :is(strong,small,svg,span){color:inherit!important;-webkit-text-fill-color:currentColor!important;}
}
 .rv4-header>.rv4-header-help>p{font-size:.875rem!important;line-height:1.55!important;max-height:min(55vh,25rem);overflow-y:auto;overscroll-behavior:contain;overflow-wrap:break-word}
 :host([data-result-theme="light"]) .rv4-app .rv4-header>.rv4-header-help>summary{background:var(--rl-theme-surface)!important;color:var(--rl-theme-action)!important;-webkit-text-fill-color:currentColor!important;border-color:var(--rl-theme-control-border)!important}
 :host([data-result-theme="light"]) .rv4-app .rv4-header>.rv4-header-help[open]>summary{background:var(--rl-theme-selected)!important;border-color:var(--rl-theme-selected-border)!important}
 :host([data-result-theme="light"]) .rv4-app .rv4-header>.rv4-header-help>p{background:var(--rl-theme-surface)!important;color:var(--rl-theme-text)!important;border-color:var(--rl-theme-control-border)!important;box-shadow:var(--rl-theme-shadow)!important}
 :host{overflow-anchor:none}
 .rv4-body .rv4-region-outline{fill:none;stroke:#153b4b;stroke-width:1.15;stroke-linejoin:round;stroke-linecap:round;pointer-events:none}
 .rv4-body .rv4-region-outline.is-selected-outline{stroke:#f5ffff;stroke-width:2.6;filter:drop-shadow(0 0 1px #081e2b)}
 .rv4-body .rv4-native-region-selection{display:block;margin:6px 0 8px;padding:0;border:0;min-width:0}
 .rv4-body .rv4-native-region-selection select{display:block;width:100%;min-width:0;max-width:100%;min-height:44px;padding:8px 6px;border-radius:11px;border:1px solid #65a4b0;background:#103e50;color:#e9ffff;color-scheme:dark;font:inherit;line-height:1.4}
 .rv4-body .rv4-native-region-selection select:focus-visible{outline:2px solid #a8fff0;outline-offset:2px}
 .rv4-body .rv4-method-disclosure p+p{margin-top:8px}
 .rv4-body .rv4-method-disclosure{margin:5px 0 0;border:0;border-top:1px solid #376777;padding:0;background:none;box-shadow:none;border-radius:0}
 .rv4-body .rv4-method-disclosure>summary{display:flex;width:100%;justify-content:space-between;align-items:center;min-height:44px;padding:12px 0;gap:12px;list-style:none;cursor:pointer}
 .rv4-body .rv4-method-disclosure>summary::-webkit-details-marker{display:none}
 .rv4-body .rv4-method-label{min-width:0;line-height:1.6;overflow-wrap:anywhere}
 .rv4-body .rv4-evidence-content{display:grid;gap:6px}
 .rv4-body .rv4-evidence-content p{margin:0;min-width:0;overflow-wrap:anywhere}
 :host([data-result-theme="light"]) .rv4-body .rv4-method-disclosure{border-top-color:var(--rl-theme-divider)}
 @media print{.rv4-body .rv4-region-evidence[open]{display:block!important}}
 :host([data-result-theme="light"]) .rv4-body .rv4-native-region-selection select{color-scheme:light;background:var(--rl-theme-surface);color:var(--rl-theme-text);border-color:var(--rl-theme-control-border)}
 :host([data-result-theme="light"]) .rv4-body .rv4-region-outline.is-selected-outline{stroke:#ffffff;filter:drop-shadow(0 0 1px #061d2d)}
 @media screen{.rv4-body .rv4-reading:has(.rv4-native-region-selection) h3{display:none}}
 @media print{.rv4-body .rv4-native-region-selection{display:none!important}}


@media screen{
 :host .rv4-app :is(.rv4-card-heading h2,.rv4-card-heading h3,.rv4-card-heading p,.rv4-region-compare-heading h3,.rv4-region-compare-method summary,.rv4-method-label){
  overflow-wrap:normal;word-break:normal;text-wrap:balance;
 }
}

@media screen{
 :host .rv4-app .rv4-compare-summary>div{display:grid;grid-template-rows:auto auto auto;gap:.2rem;min-width:0}
 :host .rv4-app .rv4-compare-summary .rv4-compare-facts{
  display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.24rem .55rem;
  justify-content:start;border-top:1px solid var(--rl-v4-edge);padding-top:.3rem;font-variant-numeric:tabular-nums;
 }
 :host .rv4-app .rv4-compare-summary .rv4-compare-facts>span{white-space:normal;overflow-wrap:anywhere}
 :host .rv4-app .rv4-compare-summary .rv4-compare-facts:has(>span:only-child){grid-template-columns:1fr}
 @container result-tabs (max-width:20rem){
  :host .rv4-app .rv4-compare-summary .rv4-compare-facts{grid-template-columns:1fr}
 }
 @container result-tabs (max-width:13rem){
  :host .rv4-app .rv4-compare-summary{grid-template-columns:1fr}
 }
 @container result-run (max-width:11rem){
  :host .rv4-app .rv4-hero .rv4-measures :is(.rv4-distance,.rv4-secondary>div){flex-wrap:wrap}
  :host .rv4-app .rv4-hero .rv4-measures small{flex-basis:100%}
 }
}

@media (prefers-reduced-motion:no-preference) and (forced-colors:none){
 :host-context(:root:not(.rl-reduce-motion)) .rv4-app .rv4-hero-sources[open]>.rv4-hero-source-grid{
  animation:rv4-sources-arrival 125ms ease-out;
 }
}
@keyframes rv4-sources-arrival{from{opacity:.82}to{opacity:1}}
/* Shared result material: emphasize recorded measures and use dividers for supporting information.
   Decorative light and arc remain separate from data. */
@media screen and (forced-colors:none){
 :host{--result-satin:linear-gradient(148deg,#526a82 0%,#354a60 21%,#293e54 48%,#233449 73%,#1c2b3b 100%);--result-material-edge:#526b82;--result-material-rim:#a0bad775;--result-shadow:0 10px 26px #050d1c4d,0 2px 5px #050d1c38,inset 0 1px 0 #d7e9ff30;--result-mint-wash:#50aa9940;--result-blue-wash:#548bd638;--result-warm-wash:#d9ae783b;--rl-control-rest-shadow:0 1px 3px color-mix(in srgb,var(--rl-theme-text) 9%,transparent),inset 0 1px 0 var(--rl-material-rim);--rl-control-selected-shadow:inset 0 0 0 1px var(--rl-theme-selected-border),var(--rl-material-selection-shadow);}
 :host([data-result-theme="light"]){--result-satin:linear-gradient(148deg,#fcfdff 0%,#dce8f3 21%,#f7fafc 43%,#e1eaf3 70%,#d5e2ed 100%);--result-material-edge:#acbfd1;--result-material-rim:#fff;--result-shadow:0 9px 22px #284d7023,0 2px 4px #284d7010,inset 0 1px 0 #fff;--result-mint-wash:#9ed6c969;--result-blue-wash:#b8d2f369;--result-warm-wash:#eed9b075;}
 :host .rv4-app{background:transparent;color:var(--rl-v4-ink);box-shadow:none}
 :host .rv4-app .rv4-hero{
  border:1px solid var(--result-material-edge);border-top-color:var(--result-material-rim);border-radius:20px;
  padding:13px 13px 2px;gap:4px;
  background:radial-gradient(ellipse at 10% 0%,var(--result-blue-wash),transparent 65%),linear-gradient(148deg,transparent 12%,color-mix(in srgb,var(--result-material-rim) 62%,transparent) 43%,transparent 68%),var(--result-satin);box-shadow:var(--result-shadow);
 }
 :host .rv4-app .rv4-hero .rv4-distance strong,
 :host .rv4-app .rv4-hero .rv4-secondary strong{color:var(--rl-v4-ink);font-variant-numeric:tabular-nums}
 :host .rv4-app .rv4-hero :is(.rv4-distance small,.rv4-secondary small,.rv4-distance>span,.rv4-secondary em,.rv4-date){
  color:var(--rl-v4-muted);
 }
 :host .rv4-app .rv4-hero-left{container:result-run / inline-size}
 :host .rv4-app .rv4-hero .rv4-measures{
  display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:0 12px;align-items:center;
  border:0;border-radius:0;background:transparent;
 }
 :host .rv4-app .rv4-hero .rv4-secondary{display:grid;gap:5px;min-width:0;border-inline-start:1px solid var(--rl-metric-rule,var(--rl-v4-edge));padding-inline-start:10px}
 :host .rv4-app .rv4-hero .rv4-measures :is(.rv4-distance,.rv4-secondary>div){
  min-width:0;padding:3px 0;align-content:center;
 }
 :host .rv4-app .rv4-hero .rv4-secondary>div{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 7px;border:0;padding:2px 0}
 :host .rv4-app .rv4-hero .rv4-measures strong{font-size:1.08rem;letter-spacing:0;line-height:1.3;white-space:normal;overflow-wrap:anywhere}
 :host .rv4-app .rv4-hero .rv4-measures .rv4-distance strong{font-size:clamp(2.2rem,12vw,3.5rem);line-height:1.04;letter-spacing:-.05em}
 :host .rv4-app .rv4-hero .rv4-distance>span{font-size:.72rem;margin-inline-start:.25em;white-space:nowrap}
 :host .rv4-app .rv4-hero .rv4-measures small{margin-bottom:3px}
 @container result-run (max-width:16rem){
  :host .rv4-app .rv4-hero .rv4-measures{grid-template-columns:1fr}
  :host .rv4-app .rv4-hero .rv4-secondary{border:0;padding-inline-start:0}
  :host .rv4-app .rv4-hero .rv4-measures .rv4-distance{white-space:normal}
  :host .rv4-app .rv4-hero .rv4-measures small{display:inline-block;margin:0 auto 0 0;white-space:normal}
  :host .rv4-app .rv4-hero .rv4-measures :is(.rv4-distance,.rv4-secondary>div){display:flex;flex-wrap:wrap;align-items:baseline;gap:.3rem;padding:6px 0}
  :host .rv4-app .rv4-hero .rv4-secondary>div{border-inline-start:0;border-block-start:1px solid var(--rl-metric-rule,var(--rl-v4-edge))}
 }

 :host .rv4-app .rv4-hero .rv4-notice{
  background:transparent;border:0;border-top:1px solid var(--rl-v4-edge);
  border-radius:0;color:var(--rl-v4-muted);padding:5px 0 3px;margin:2px 0;box-shadow:none;
 }
 :host .rv4-app .rv4-hero-details{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 10px;grid-column:1/-1}
 :host .rv4-app .rv4-hero-details:has(details[open]){grid-template-columns:minmax(0,1fr)}
 :host .rv4-app .rv4-hero :is(.rv4-run-details,.rv4-hero-sources){
  margin:0;grid-column:auto;min-width:0;padding:0;
  border:0;border-top:1px solid var(--rl-v4-control);border-radius:0;
  background:transparent;box-shadow:none;overflow:visible;
 }
 :host .rv4-app .rv4-hero :is(.rv4-run-details,.rv4-hero-sources)>summary{
  min-height:44px;padding:7px 3px;border-radius:0;font-size:.82rem;
  color:var(--rl-v4-ink);background:transparent;line-height:1.5;
  cursor:pointer;
 }
 :host .rv4-app .rv4-hero :is(.rv4-run-details,.rv4-hero-sources)>summary:focus-visible{
  outline:3px solid var(--rl-theme-focus);outline-offset:2px;
 }
 :host .rv4-app .rv4-hero :is(.rv4-run-details,.rv4-hero-sources)[open]>summary{
  border-bottom:1px solid var(--rl-v4-edge);border-bottom-left-radius:0;border-bottom-right-radius:0;
 }
 :host .rv4-app .rv4-hero .rv4-extra-grid{margin:10px 12px;gap:8px}
 :host .rv4-app .rv4-hero .rv4-extra-grid>div{
  background:var(--rl-v4-surface);border-color:var(--rl-v4-edge);border-radius:10px;
 }
 :host .rv4-app .rv4-hero .rv4-note{
  margin:0 12px 12px;padding:12px;background:var(--rl-v4-surface);border:0;border-radius:10px;
 }
 :host .rv4-app .rv4-hero :is(.rv4-extra-grid small,.rv4-note small){color:var(--rl-v4-muted)}
 :host .rv4-app .rv4-hero :is(.rv4-extra-grid strong,.rv4-note p,.rv4-hero-source-grid p,.rv4-hero-source-grid strong){color:var(--rl-v4-ink)}
 :host .rv4-app .rv4-hero .rv4-hero-source-grid{padding:12px}
 :host .rv4-app .rv4-card:not([role=alert]){
  background:transparent;border:0;border-radius:0;padding:12px 4px;
  box-shadow:none;
 }
 :host .rv4-app .rv4-card::before{display:none}
 :host .rv4-app .rv4-card-heading{gap:10px;margin:0 0 12px}
 :host .rv4-app .rv4-card-heading h2{font-size:1.14rem;font-weight:800;letter-spacing:-.018em;line-height:1.35}
 :host .rv4-app .rv4-card-heading .rv4-icon{border:0;border-radius:11px;box-shadow:inset 0 1px 0 var(--result-material-rim);background:var(--result-mint-wash);color:var(--rl-theme-action)}
 :host .rv4-app .rv4-fatigue .rv4-card-heading .rv4-icon{background:var(--result-warm-wash);color:var(--rl-v4-ink)}
 :host .rv4-app .rv4-history .rv4-card-heading .rv4-icon{background:var(--result-blue-wash);color:var(--rl-v4-ink)}
 :host .rv4-app :is(.rv4-mobile-tabs,.rv4-view-tabs){border-color:var(--result-material-edge);background:var(--result-satin);box-shadow:inset 0 1px 3px color-mix(in srgb,var(--rl-v4-ink) 10%,transparent)}
 :host .rv4-app .rv4-mobile-tabs{margin-top:16px}

 :host .rv4-app .rv4-mobile-tabs button{font-size:.88rem;min-height:44px;line-height:1.3}
 :host .rv4-app .rv4-view-tabs button{min-height:44px;font-size:.83rem;line-height:1.3}
 :host .rv4-app .rv4-body .rv4-body-content{background:radial-gradient(ellipse at 25% 28%,var(--result-mint-wash),transparent 72%),linear-gradient(148deg,transparent 24%,color-mix(in srgb,var(--result-material-rim) 25%,transparent) 46%,transparent 68%),var(--result-satin);border:1px solid var(--result-material-edge);border-top-color:var(--result-material-rim);border-radius:21px;padding:9px;gap:7px;box-shadow:var(--result-shadow);margin-top:7px;grid-template-columns:minmax(0,1.04fr) minmax(0,.96fr)}
 :host .rv4-app .rv4-body .rv4-body-figure{min-height:0;padding:0}
 :host .rv4-app .rv4-body .rv4-body-svg{height:clamp(260px,75vw,328px);width:100%;max-width:100%}
 :host .rv4-app .rv4-body .rv4-reading{padding:3px 3px 3px 6px;min-width:0;align-self:center}
 :host .rv4-app .rv4-body .rv4-big-score{font-size:clamp(2.2rem,10vw,3.2rem);letter-spacing:-.045em;line-height:1.08}
 :host .rv4-app .rv4-body .rv4-value-diff{display:grid;gap:4px;font-size:.76rem;line-height:1.4}
 :host .rv4-app .rv4-body .rv4-value-diff strong{font-size:1.15rem;font-variant-numeric:tabular-nums;color:var(--rl-v4-ink)}
 :host .rv4-app .rv4-body .rv4-orbit{border:0;background:radial-gradient(ellipse,var(--result-mint-wash),transparent 72%);width:100%;max-width:240px;box-shadow:none}
 :host .rv4-app .rv4-body :is(.rv4-reference-scale-section,.rv4-score-caption){grid-column:1/-1}
 :host .rv4-app .rv4-body .rv4-reference-scale-section{margin:0;padding:8px 3px 1px;border-top:1px solid var(--result-material-edge)}
 :host .rv4-app .rv4-body .rv4-reference-scale-section .rv4-scale-note{font-size:.76rem;margin:6px 0 0;line-height:1.5}
 :host .rv4-app .rv4-scale-cap{display:block;font-size:.76rem;color:var(--rl-v4-ink);margin-top:6px;line-height:1.45;font-weight:650}
 :host .rv4-app .rv4-body .rv4-figure-actions{justify-content:flex-start;margin-top:8px}
 :host .rv4-app .rv4-body .rv4-figure-actions button{max-width:100%;min-height:44px;white-space:normal;overflow-wrap:anywhere;line-height:1.45}
 :host .rv4-app .rv4-fatigue-scale{border:1px solid var(--result-material-edge);border-top-color:var(--result-material-rim);border-radius:21px;background:radial-gradient(ellipse at 90% 0%,var(--result-warm-wash),transparent 70%),var(--result-satin);box-shadow:var(--result-shadow);padding:12px 14px;margin:9px 0 7px;gap:8px;grid-template-columns:minmax(0,1fr)}
 :host .rv4-app .rv4-fatigue-scale-row,:host .rv4-app .rv4-fatigue-scale-axis{grid-column:1/-1}
 :host .rv4-app .rv4-fatigue-scale-heading span{font-size:.85rem;font-weight:700;display:flex;align-items:center;gap:6px}
 :host .rv4-app .rv4-fatigue-scale-heading span::before{content:'';width:9px;height:9px;border-radius:50%;background:#507ca8;flex:none;box-shadow:0 0 0 1px var(--rl-v4-ink)}
 :host .rv4-app [data-rof-stage=after] .rv4-fatigue-scale-heading span::before{border-radius:2px;background:#aa7745}
 :host .rv4-app .rv4-fatigue-scale-row[data-rof-stage=after]{border-top:1px solid var(--result-material-edge);padding-top:6px}
  :host .rv4-app .rv4-fatigue-scale-axis{font-size:.72rem;position:relative;height:1.1rem;margin-inline:7px;padding:0}
 :host .rv4-app .rv4-fatigue-scale-axis span{position:absolute;left:var(--rof-position);transform:translateX(-50%)}
 :host .rv4-app .rv4-fatigue-scale-row{display:grid;gap:4px;grid-template-columns:minmax(0,1fr)}
 :host .rv4-app .rv4-fatigue-scale-heading{display:flex;justify-content:space-between;align-items:center;gap:4px 8px;min-width:0}
 :host .rv4-app .rv4-fatigue-scale-heading strong{font-size:clamp(1.55rem,7vw,2.35rem);line-height:1.12;font-variant-numeric:tabular-nums;letter-spacing:-.035em;white-space:normal}
 :host .rv4-app .rv4-fatigue-scale-rail{margin-inline:7px;background-image:repeating-linear-gradient(90deg,transparent 0,transparent calc(10% - 1px),color-mix(in srgb,var(--rl-v4-ink) 26%,transparent) calc(10% - 1px),color-mix(in srgb,var(--rl-v4-ink) 26%,transparent) 10%)}

 :host .rv4-app .rv4-compare-summary{gap:0;margin:7px 0 13px;border:1px solid var(--result-material-edge);border-radius:13px;overflow:hidden;background:var(--result-satin);box-shadow:none}
 :host .rv4-app .rv4-compare-summary>div{border:0;padding:8px 9px;gap:2px;min-width:0}
 :host .rv4-app .rv4-compare-summary>div+div{background:var(--result-blue-wash);border-inline-start:1px solid var(--result-material-edge)}
 :host .rv4-app .rv4-compare-summary strong{font-size:.9rem;margin:0;font-variant-numeric:tabular-nums;overflow-wrap:normal}
 :host .rv4-app .rv4-compare-summary .rv4-compare-facts{border:0;padding:0}
 :host .rv4-app .rv4-comparison-scroller{container:result-comparison / inline-size}
 :host .rv4-app .rv4-comparison-table{font-size:.84rem;margin:0 0 8px}
 :host .rv4-app .rv4-comparison-table caption{text-align:start;font-size:.98rem;font-weight:800;padding:9px 2px 7px;color:var(--rl-v4-ink)}
 :host .rv4-app .rv4-comparison-table th,:host .rv4-app .rv4-comparison-table td{font-size:.82rem;padding:7px 4px;line-height:1.35;font-variant-numeric:tabular-nums}
 :host .rv4-app .rv4-comparison-table thead th{font-size:.72rem;background:var(--result-blue-wash);border-bottom:0;vertical-align:top}
 :host .rv4-app .rv4-comparison-table thead th:nth-child(3){background:color-mix(in srgb,var(--result-blue-wash) 80%,var(--rl-v4-surface))}
 :host .rv4-app .rv4-compare-column-date{display:block;font-size:.66rem;line-height:1.35;font-weight:600;overflow-wrap:anywhere;margin-top:2px;font-variant-numeric:tabular-nums}
 :host .rv4-app .rv4-comparison-table thead th:first-child{border-radius:8px 0 0 8px}
 :host .rv4-app .rv4-comparison-table thead th:last-child{border-radius:0 8px 8px 0}
 :host .rv4-app .rv4-comparison-table td:nth-child(3){font-weight:800;background:var(--result-blue-wash)}
 :host .rv4-app .rv4-comparison-table tbody tr:nth-child(4)>*{border-top:2px solid var(--result-material-edge)}
 :host .rv4-app .rv4-compare-meter{display:block;height:4px;border-radius:4px;background:color-mix(in srgb,var(--rl-v4-ink) 11%,transparent);margin-top:4px;overflow:hidden}
 :host .rv4-app .rv4-compare-meter i{display:block;height:100%;border-radius:inherit;background:#839bb1}
 :host .rv4-app .rv4-comparison-table td:nth-child(3) .rv4-compare-meter i{background:var(--rl-theme-action)}
 @container result-comparison (max-width:22rem){
  :host .rv4-app .rv4-comparison-table{display:block;width:100%;min-width:0}
  :host .rv4-app .rv4-comparison-table :is(caption,thead,tbody){display:block}
  :host .rv4-app .rv4-comparison-table tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 10px;position:relative}
  :host .rv4-app .rv4-comparison-table thead th{padding:8px 6px;text-align:start;border-radius:8px;min-width:0}
  :host .rv4-app .rv4-comparison-table thead th:is(:first-child,:last-child){position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  :host .rv4-app .rv4-comparison-table tbody tr{padding:7px 0 6px;border-bottom:1px solid var(--result-material-edge)}
  :host .rv4-app .rv4-comparison-table tbody tr:nth-child(4){border-top:2px solid var(--result-material-edge)}
  :host .rv4-app .rv4-comparison-table tbody tr:nth-child(4)>*{border-top:0}
  :host .rv4-app .rv4-comparison-table tbody :is(th,td){border:0;text-align:start;min-width:0;overflow-wrap:anywhere;padding:4px 6px;line-height:1.4}
  :host .rv4-app .rv4-comparison-table tbody th{grid-column:1;grid-row:1;font-weight:750;width:auto}
  :host .rv4-app .rv4-comparison-table tbody td:nth-child(2){grid-column:1;grid-row:2;font-size:1rem}
  :host .rv4-app .rv4-comparison-table tbody td:nth-child(3){grid-column:2;grid-row:2;font-size:1rem;border-radius:6px}
  :host .rv4-app .rv4-comparison-table tbody td:last-child{grid-column:2;grid-row:1;font-weight:600;font-size:.78rem}
  :host .rv4-app .rv4-comparison-table tbody td:last-child::before{content:attr(data-difference-label);font-weight:500}
 }
 /* RC25 F-07: allow full English words in the existing two-column comparison layout. */
 @container result-comparison (max-width:28rem){
  :host .rv4-app .rv4-comparison-table:lang(en){display:block;width:100%;min-width:0}
  :host .rv4-app .rv4-comparison-table:lang(en) :is(caption,thead,tbody){display:block}
  :host .rv4-app .rv4-comparison-table:lang(en) tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 10px;position:relative}
  :host .rv4-app .rv4-comparison-table:lang(en) thead th{padding:8px 6px;text-align:start;border-radius:8px;min-width:0}
  :host .rv4-app .rv4-comparison-table:lang(en) thead th:is(:first-child,:last-child){position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody tr{padding:7px 0 6px;border-bottom:1px solid var(--result-material-edge)}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody tr:nth-child(4){border-top:2px solid var(--result-material-edge)}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody tr:nth-child(4)>*{border-top:0}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody :is(th,td){border:0;text-align:start;min-width:0;overflow-wrap:anywhere;padding:4px 6px;line-height:1.4}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody th{grid-column:1;grid-row:1;font-weight:750;width:auto}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody td:nth-child(2){grid-column:1;grid-row:2;font-size:1rem}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody td:nth-child(3){grid-column:2;grid-row:2;font-size:1rem;border-radius:6px}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody td:last-child{grid-column:2;grid-row:1;font-weight:600;font-size:.78rem}
  :host .rv4-app .rv4-comparison-table:lang(en) tbody td:last-child::before{content:attr(data-difference-label);font-weight:500}
 }
 :host .rv4-app :is(.rv4-native-region-selection select,.rv4-region-compare-picker select,[data-compare-select]){border-color:var(--result-material-edge);border-radius:10px;box-shadow:inset 0 1px 0 var(--result-material-rim),0 2px 4px color-mix(in srgb,var(--rl-v4-ink) 6%,transparent);min-height:44px;padding-inline:10px 20px;appearance:auto;-webkit-appearance:auto;background-color:var(--rl-v4-surface);background-image:none}
 :host .rv4-app .rv4-region-compare{padding:10px 10px 4px;border:1px solid var(--result-material-edge);border-radius:18px;background:radial-gradient(ellipse at 95% 0%,var(--result-blue-wash),transparent 72%),var(--result-satin);box-shadow:var(--result-shadow);margin-top:8px}
 :host .rv4-app .rv4-history select[data-compare-select]{margin-bottom:5px;max-width:100%;min-width:0;box-sizing:border-box}
 /* RC24 F-05: native selection remains available; full identification never relies on its single line. */
 :host .rv4-app .rv4-compare-caption{display:grid;gap:4px;min-width:0;max-width:100%;box-sizing:border-box;margin:2px 0 12px;padding:8px 10px;border-inline-start:2px solid var(--result-material-edge);color:var(--rl-theme-text);line-height:1.5;overflow-wrap:anywhere}
 :host .rv4-app .rv4-compare-caption>small{font-size:.8125rem;color:var(--rl-theme-muted)}
 :host .rv4-app .rv4-compare-caption>strong{font-size:1rem;line-height:1.45;overflow-wrap:anywhere;min-width:0}
 :host .rv4-app .rv4-compare-caption-facts{display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 12px;font-size:.875rem;min-width:0}
 :host .rv4-app .rv4-compare-caption-facts>span{min-width:0;max-width:100%;overflow-wrap:anywhere}
 :host .rv4-app .rv4-compare-caption-warning{margin:0;font-size:.875rem;font-weight:650;color:var(--rl-theme-warning-text);overflow-wrap:anywhere}
 :host .rv4-app .rv4-region-compare-heading{margin-bottom:7px}
 :host .rv4-app .rv4-region-compare-picker{gap:5px;margin-bottom:7px}
 :host .rv4-app .rv4-region-compare-method{margin-top:5px;padding-top:5px}
 :host .rv4-app .rv4-region-compare-stats{gap:4px;margin:6px 0 8px}
 :host .rv4-app .rv4-region-compare-stats>div{border:0;padding:5px 2px}
 :host .rv4-app .rv4-region-compare-stats strong{font-size:clamp(1.15rem,5.4vw,1.7rem);letter-spacing:-.02em}
 :host .rv4-app .rv4-region-compare-stats .rv4-region-compare-change{background:var(--result-blue-wash);padding:5px 4px}
 @container (max-width:314px){:host .rv4-app .rv4-body .rv4-body-content{grid-template-columns:minmax(0,1fr)} :host .rv4-app .rv4-body .rv4-body-svg{height:246px} :host .rv4-app .rv4-region-compare-stats{grid-template-columns:repeat(2,minmax(0,1fr))} :host .rv4-app .rv4-region-compare-stats .rv4-region-compare-change{grid-column:1/-1}}
}
/* Supporting text is disclosed through native details; the header help stays a question mark. */
.rv4-app :is(.rv4-run-details,.rv4-hero-sources,.rv4-method-disclosure,.rv4-fatigue-method,.rv4-region-compare-method,.rv4-comparison-caution,.rv4-comparison-notes,.rv4-rof-time-help,.rv4-rof-revisions,.rv4-rof-correction,.rv4-question-continuation,.rv4-gps-compare-method)>summary{display:flex;align-items:center;justify-content:flex-start;gap:10px;min-height:44px;list-style:none;cursor:pointer;line-height:1.45;font-weight:650}
.rv4-app :is(.rv4-run-details,.rv4-hero-sources,.rv4-method-disclosure,.rv4-fatigue-method,.rv4-region-compare-method,.rv4-comparison-caution,.rv4-comparison-notes,.rv4-rof-time-help,.rv4-rof-revisions,.rv4-rof-correction,.rv4-question-continuation,.rv4-gps-compare-method)>summary::-webkit-details-marker{display:none}
.rv4-app :is(.rv4-run-details,.rv4-hero-sources,.rv4-method-disclosure,.rv4-fatigue-method,.rv4-region-compare-method,.rv4-comparison-caution,.rv4-comparison-notes,.rv4-rof-time-help,.rv4-rof-revisions,.rv4-rof-correction,.rv4-question-continuation,.rv4-gps-compare-method)>summary::before{content:'';flex:none;width:0;height:0;border-block:5px solid transparent;border-inline-start:7px solid currentColor;opacity:.8}
.rv4-app :is(.rv4-run-details,.rv4-hero-sources,.rv4-method-disclosure,.rv4-fatigue-method,.rv4-region-compare-method,.rv4-comparison-caution,.rv4-comparison-notes,.rv4-rof-time-help,.rv4-rof-revisions,.rv4-rof-correction,.rv4-question-continuation,.rv4-gps-compare-method)[open]>summary::before{transform:rotate(90deg)}
.rv4-app :is(.rv4-run-details,.rv4-hero-sources,.rv4-method-disclosure,.rv4-fatigue-method,.rv4-region-compare-method,.rv4-comparison-caution,.rv4-comparison-notes,.rv4-rof-time-help,.rv4-rof-revisions,.rv4-rof-correction,.rv4-question-continuation,.rv4-gps-compare-method)>summary::after{content:none}
.rv4-app :is(.rv4-run-details,.rv4-hero-sources,.rv4-method-disclosure,.rv4-fatigue-method,.rv4-region-compare-method,.rv4-comparison-caution,.rv4-comparison-notes,.rv4-rof-time-help,.rv4-rof-revisions,.rv4-rof-correction,.rv4-question-continuation,.rv4-gps-compare-method)>summary:focus-visible{outline:3px solid var(--rl-theme-focus);outline-offset:2px}
@media screen and (prefers-reduced-motion:no-preference) and (forced-colors:none) and (prefers-contrast:no-preference){
 :host-context(:root:not(.rl-reduce-motion)) .rv4-app [data-panel-arrival]:not([hidden]){animation:rv4-panel-arrival 160ms ease-out}
}
@keyframes rv4-panel-arrival{from{opacity:.86;transform:translateY(2px)}to{opacity:1;transform:none}}
@media(prefers-contrast:more){:host{--rl-control-rest-shadow:none;--rl-control-selected-shadow:inset 0 0 0 1px var(--rl-theme-selected-border);}}
@media screen and (forced-colors:active){
 :host .rv4-app .rv4-hero :is(.rv4-run-details,.rv4-hero-sources){
  border:1px solid CanvasText;border-radius:12px;
 }
}
`+buttonRoleStyles('result')+String.raw`
/* The header and tabs must be ordered at the same stacking level. */
@media screen {
 :host .rv4-app .rv4-hero .rv4-measures{border-radius:12px;padding:7px 9px;background:linear-gradient(112deg,var(--result-blue-wash),transparent 80%);box-shadow:inset 0 1px var(--result-material-rim)}
 :host .rv4-app .rv4-hero .rv4-distance{min-width:0}
 :host .rv4-app .rv4-region-compare-stats strong{font-variant-numeric:tabular-nums}
 :host .rv4-app .rv4-comparison-table tbody td{font-variant-numeric:tabular-nums;line-height:1.45}
 :host .rv4-app .rv4-comparison-caution{border-inline-start:3px solid var(--result-material-edge);padding-inline-start:.75em}
 :host .rv4-app .rv4-empty-path{display:flex;flex-wrap:wrap;gap:10px;margin-block:12px}
 :host .rv4-app .rv4-empty-path a{display:flex;flex:1 1 auto;min-height:46px;align-items:center;justify-content:center;color:var(--rl-theme-action);background:var(--rl-theme-surface);border:1px solid var(--rl-theme-control-border);border-radius:14px;font-weight:bold}
 :host .rv4-app .rv4-header:has(details[open]){position:relative;z-index:25;isolation:isolate}
 :host .rv4-app .rv4-export-menu[open]{z-index:70}
 :host .rv4-app .rv4-export-options{max-height:58dvh;overflow:auto;overscroll-behavior:contain;padding:14px;box-sizing:border-box}
 :host .rv4-app .rv4-export-privacy label{min-height:44px;align-items:center;display:flex;gap:10px;cursor:pointer;line-height:1.5;font-size:.875rem}
 :host .rv4-app .rv4-export-privacy input{width:20px;height:20px;flex:none}
 :host .rv4-app .rv4-export-privacy label:focus-within{outline:2px solid currentColor;outline-offset:1px}
 :host .rv4-app .rv4-body .rv4-reference-scale-section .rv4-scale-note{font-size:.875rem;line-height:1.55}
}
@media screen and (forced-colors:none) and (prefers-contrast:no-preference){
 @layer rl-control-contract {
 :host([data-result-theme=light]){--rl-reading-ink:#183d30}
 :host([data-result-theme=dark]){--rl-reading-ink:#f6fff8}
 :host .rv4-app .rv4-next-phase a.rv4-next-link[data-result-knowledge=explore],
 :host .rv4-app .rv4-next-phase a.rv4-next-link[data-result-knowledge=explore] :is(strong,small,span,svg){
  --rl-theme-action:var(--rl-reading-ink);color:var(--rl-reading-ink)!important;-webkit-text-fill-color:var(--rl-reading-ink)!important;
 }
 :host .rv4-app .rv4-next-phase [data-result-knowledge=explore] small{font-size:.875rem!important;line-height:1.5!important}
 }
}
`+'</style><div class="rv4-app"></div>';
 // Keep the visible label in sync when the user changes document font scale
 // while the result is open. Disconnect a previous observer on remount.
 host._resultFontObserver?.disconnect();
 const syncTheme=()=>{host.dataset.resultTheme=document.documentElement.dataset.appTheme==='light'?'light':'dark';};
 syncTheme();
 const rootFontObserver=new MutationObserver(()=>{
  if(!host.isConnected){rootFontObserver.disconnect();return;}
  syncTheme();
  syncReferenceLabelFont();
 });
 rootFontObserver.observe(document.documentElement,{attributes:true,attributeFilter:['style','class','data-app-theme']});
 host._resultFontObserver=rootFontObserver;
 draw();
}