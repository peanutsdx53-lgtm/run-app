import {createOperationGuide,dailyGuideState} from "./ui/operationGuide.js?v=20261217.figure3align1";
import {decorateHome,captureHomeRows,animateHomeRows} from "./ui/homeDashboardPresentation.js?v=20261211.home1";
import {installButtonDesign} from './ui/buttonDesignSystem.js?v=20261217.figure3align1';
import {bindSlideNavigation,disposeSlideNavigation,disposeViewSwitch,markRouteArrival} from "./ui/navigationMotion.js";
import {mountUnifiedReflection} from './ui/runArticle.js';
import {createPracticeIntegration} from './ui/practiceExperience.js';
import {activityLesson,referenceKnowledge,createKnowledgeReturn} from './ui/knowledgeNavigation.js';
import {eraseCurrentRecords} from "./ui/sessionReceiptCleanup.js";
import {createInquiryIntegration,inquiryHref} from './ui/inquiryIntegration.js';
import {isCurrentArticle} from './ui/explorationV2Model.js';
import * as restDayStore from './ui/restDayStore.js';
import {gpsSummariesToHistoryRows} from './ui/historyGpsAdapter.js?v=20261202.2.13';
import {startEnglishUi,translateUiText} from './ui/englishUi.js?v=20261213.publication13';
import {setSaveReviewBusy} from './ui/saveReviewShared.js?v=20261213.publication13';
(async function appMain(){
  "use strict";
  installButtonDesign();
  // Load independent screen modules concurrently instead of a 48-request serial waterfall.
  // No stored data is read or written by this import stage.
  const [
    dashboardPrefs,
    dashboardDrag,
    homeExperience,
    rofExperience,
    reviewDraft,
    recordReviewExperience,
    manualRunStore,
    manualRunLock,
    canonical,
    recordExperience,
    coursePresets,
    gaitExperience,
    environmentExperience,
    bodyExperience,
    gpsPlatform,
    measurementExperience,
    gpsCore,
    gpsV2,
    gpsDynamic,
    gpsStorageHealth,
    resultExperience,
    questionContinuation,
    historyExperience,
    settingsExperience,
    dataManagement,
    recordRef,
    explorationLinkPolicy,
    annotationEditor,
    dataManagementUi,
    firstUseExperience,
    legalDocuments,
    consultationExperience,
    inquiryNotes,
    interpretationRules,
    actionIntentStore,
    conditionJourney,
    conditionInsights
  ]=await Promise.all([
    import("./ui/homeDashboardLayout.js?v=20261211.home1"),
    import("./ui/homeDashboardDrag.js?v=20261211.home1"),
    import("./ui/homeExperience.js?v=20261213.publication13"),
    import("./ui/rofExperience.js?v=20261217.figure3align1"),
    import("./ui/recordDraftReview.js"),
    import("./ui/recordReviewExperience.js?v=20261213.publication13"),
    import("./ui/manualRunStore.js?v=20261202.2"),
    import("./ui/manualRunLock.js"),
    import("./ui/manualRunCanonical.js"),
    import("./ui/recordExperience.js?v=20261217.figure3align1"),
    import("./ui/coursePresetStore.js?v=20261202.2"),
    import("./ui/gaitExperience.js?v=20261213.publication13"),
    import("./ui/environmentExperience.js?v=20261213.publication13"),
    import("./ui/bodyContextExperience.js?v=20261213.publication13"),
    import("./ui/gpsPlatform.js?v=20261202.2.03"),
    import("./ui/measurementExperience.js?v=20261213.publication13"),
    import("./ui/gpsMeasurementCore.js?v=20261213.publication13"),
    import("./ui/gpsReplayIndexedDbStore.js?v=20261202.2"),
    import("./ui/gpsDynamicResult.js?v=20261202.2.30"),
    import("./ui/gpsStorageHealth.js?v=20261202.2.02"),
    import("./ui/resultExperience.js?v=20261217.figure3align1"),
    import("./ui/runQuestionContinuation.js"),
    import("./ui/historyExperience.js?v=20261217.figure3align1"),
    import("./ui/settingsExperience.js?v=20261213.publication13"),
    import("./ui/portableDataV2.js?v=20261202.2.30"),
    import("./ui/recordRef.js"),
    import("./ui/explorationLinkPolicy.js?v=20261202.2.05"),
    import("./ui/annotationEditor.js?v=20261217.figure3align1"),
    import("./ui/dataManagementUi.js?v=20261202.2"),
    import("./ui/firstUseExperience.js?v=20261213.publication13"),
    import("./ui/legalDocuments.js?v=20261203.2"),
    import("./ui/consultationExperience.js?v=20261213.publication13"),
    import("./ui/inquiryNotes.js"),
    import("./ui/interpretationRules.js?v=20261202.2.30"),
    import("./ui/actionIntentStore.js?v=20261202.2"),
    import("./ui/conditionJourney.js?v=20261213.publication13"),
    import("./ui/conditionInsights.js?v=20261202.2")
  ]);
  // Independent IndexedDB stores can initialize together. Wait for canonical data
  // before the first actual screen to avoid treating unread records as absent.
  const [initialGpsV2Cache,canonicalStartup]=await Promise.all([
    gpsV2.readGpsV2Summaries(),
    canonical.initialize()
  ]);
  // GPS summaries can be refreshed after saves, deletes and app focus.
  let gpsV2Cache=initialGpsV2Cache;
  const app=document.querySelector("#app");
  // Legal dialogs live in the viewport; retain the originating control for focus return.
  let legalReturnFocus=null;
  function dismissLegalDialog(){
    document.body.querySelector(':scope > .fu-doc-backdrop')?.remove();
    const trigger=legalReturnFocus;legalReturnFocus=null;
    if(trigger?.isConnected)trigger.focus({preventScroll:true});
  }
  const esc=(v)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const state={mode:"today",category:"03",topic:"上り坂・下り坂",recordType:"run",feeling:"",recordDraft:{distance:"",hours:"",minutes:"",seconds:"",date:new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10),memo:"",rofBefore:null,rofAfter:null,steps:"",stepsProvenance:"UNKNOWN",activityGait:"UNKNOWN",runningFormat:"UNKNOWN",runWalkRunningDistanceKm:"",runWalkRunningDurationMinutes:"",courseName:"",gradeMode:"UNKNOWN",upPercent:"",downPercent:"",upGradePercent:"",downGradePercent:"",surfaceMode:"UNKNOWN",primarySurface:"",temperatureC:"",environmentNote:"",bodyObservation:"",shoeName:"",...Object.fromEntries(Array.from({length:5},(_,i)=>[[`sectionShare${i}`,""],[`sectionDirection${i}`,"FLAT"],[`sectionGrade${i}`,""],[`sectionSurface${i}`,"UNKNOWN"]]).flat()),...Object.fromEntries(["paved","track","treadmill","soil","trail","naturalGrass","artificialTurf","sand"].map(k=>[`surface${k}`,""]))},recordReviewSource:"manual",recordReviewReturn:false,recordOpenSections:[],treeZoom:1,treeScroll:null,toast:""};
  state.recordCourseUi=recordExperience.initialCourseUi(state.recordDraft);
  const homePreferenceStorage=(()=>{try{return window.localStorage}catch{return null}})();
  const homePreferenceState=dashboardPrefs.loadHomeDashboardLayout(homePreferenceStorage);
  const homeEditState={editing:false,draft:null,notice:"",preview:false};
  const homeUi={guideOpen:false,conditionOpen:false,achievementOpen:false,conditionDate:homeExperience.todayLocal(),deletePendingDate:null,calendarDate:null};
 // Each successful display-only edit is saved before it is shown as committed.
 // Failed writes retain the last known good layout; another tab's changes win.
 function commitHomeLayout(next){
  if(!homeEditState.editing||!dashboardPrefs.isValidHomeDashboardLayout(next)){
   homeEditState.notice="表示の変更を確認できませんでした";return false;
  }
  if(JSON.stringify(next)===JSON.stringify(homePreferenceState.layout)){
   homeEditState.draft=dashboardPrefs.copyHomeDashboardLayout(homePreferenceState.layout);
   homeEditState.notice="";return true;
  }
  if(!homePreferenceState.canSave){
   homeEditState.notice=homePreferenceState.reason||"表示設定を保存できません";return false;
  }
  const saved=dashboardPrefs.saveHomeDashboardLayout(homePreferenceStorage,next,{expectedLayout:homePreferenceState.layout});
  if(!saved.ok){homeEditState.notice=saved.reason;return false;}
  homePreferenceState.layout=dashboardPrefs.copyHomeDashboardLayout(next);
  homePreferenceState.migrationNotice="";
  homeEditState.draft=dashboardPrefs.copyHomeDashboardLayout(next);
  homeEditState.notice="";
  return true;
 }
  let gpsController=null;
  const emptyGpsReport=()=>({rofBefore:null,rofAfter:null,beforeCapturedAt:null,afterCapturedAt:null,surface:'UNKNOWN',memo:'',saveRoute:false});
  let gpsSelfReport=emptyGpsReport();
  let gpsSaveNotice='';
  // Only an opaque request ID and calendar date survive reload; raw locations
  // and the unsaved measurement are never written to sessionStorage.
  const pendingGpsOperationKey='running-app-v2-pending-gps-operation-v1';
  let gpsSaveOperation=null;
  try{
    const entry=JSON.parse(sessionStorage.getItem(pendingGpsOperationKey)||'null');
    if(gpsV2.validNewGpsRequestId(entry?.id)&&/^\d{4}-\d{2}-\d{2}$/.test(entry.date||'')){
      gpsSaveOperation={id:entry.id,date:entry.date};
    }
  }catch{}
  const clearGpsSaveOperation=()=>{
    gpsSaveOperation=null;
    try{sessionStorage.removeItem(pendingGpsOperationKey)}catch{}
  };
  const currentGpsSaveOperation=()=>{
    if(gpsSaveOperation)return gpsSaveOperation;
    const id='gps-v2-'+(globalThis.crypto?.randomUUID?.()||'');
    if(!gpsV2.validNewGpsRequestId(id))return null;
    const now=new Date(),date=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
    gpsSaveOperation={id,date};
    try{sessionStorage.setItem(pendingGpsOperationKey,JSON.stringify(gpsSaveOperation))}catch{}
    return gpsSaveOperation;
  };
  let dynamicPlayback=null;
  let gpsTicker=null;
  let gpsWakeLock=null,gpsWakeLockGeneration=0;
  const releaseGpsWakeLock=()=>{
    // Invalidate pending lock requests, including rapid pause/resume cycles.
    gpsWakeLockGeneration++;
    const lock=gpsWakeLock;gpsWakeLock=null;
    if(lock)Promise.resolve().then(()=>lock.release()).catch(()=>{});
  };
  const requestGpsWakeLock=async()=>{
    const gps=gpsController,generation=gpsWakeLockGeneration;
    if(!gps?.state.keepScreenAwake||gps.state.phase!=='running'||document.hidden||gpsWakeLock)return;
    if(typeof navigator.wakeLock?.request!=='function'){
      gps.state.notice='この端末は画面の点灯保持に対応していません。GPS計測は続きます。';
      measurementExperience.updateMeasurementDom(app.querySelector('[data-gps-live-page]'),gps.state,gps.elapsed());return;
    }
    try{
      const lock=await navigator.wakeLock.request('screen');
      if(gpsWakeLockGeneration!==generation||gpsController!==gps||gps.state.phase!=='running'||document.hidden||gpsWakeLock){await lock.release();return;}
      gpsWakeLock=lock;
      lock.addEventListener?.('release',()=>{if(gpsWakeLock===lock)gpsWakeLock=null;});
    }catch{
      if(gpsController===gps&&gps.state.phase==='running'){
        gps.state.notice='画面の点灯保持を利用できませんでした。GPS計測は続きます。';
        measurementExperience.updateMeasurementDom(app.querySelector('[data-gps-live-page]'),gps.state,gps.elapsed());
      }
    }
  };
  let pendingGpsV2Backup=null,gpsV2BackupNotice="";
  let gpsCapacity=null,gpsCapacityNotice="";
  // GPS access needs a fresh, app-level affirmative choice on every start/resume.
  // Browser OS permission persistence is not equivalent to session consent.
  let gpsConsentAction="";
  // Publication scope: new GPS measurements are deliberately disabled; saved GPS records remain readable.
  const GPS_MEASUREMENT_ENABLED=false;
  const ensureGps=()=>{
    if(!gpsController)gpsController=gpsCore.createGpsSession({
      geo:GPS_MEASUREMENT_ENABLED?(()=>{try{return navigator.geolocation}catch{return null}})():null,
      canActivate:()=>currentPage()==='measurement'&&!document.hidden,
      onChange:current=>{
        if(currentPage()!=='measurement')return;
        const live=app.querySelector('[data-gps-live-page]');
        const changed=live?.dataset.phase!==current.phase||live?.dataset.pending!==String(current.permissionPending);
        if(current.phase!=='running'){refreshGpsTicker();releaseGpsWakeLock();}
        if(changed){render();if(current.phase==='running'){refreshGpsTicker();void requestGpsWakeLock();}}
        else measurementExperience.updateMeasurementDom(live,current,gpsController?.elapsed()||0);
      }
    });
    return gpsController;
  };
  function refreshGpsTicker(){
    if(gpsTicker!==null){clearInterval(gpsTicker);gpsTicker=null;}
    if(gpsController?.state.phase==='running'&&currentPage()==='measurement')gpsTicker=setInterval(()=>{
      if(currentPage()!=='measurement'){clearInterval(gpsTicker);gpsTicker=null;return;}
      gpsController.checkGoal();measurementExperience.updateMeasurementDom(app.querySelector('[data-gps-live-page]'),gpsController.state,gpsController.elapsed());
    },1000);
  }
  const historyUi=historyExperience.createHistoryUi();
  // Presentation-only state; never persisted to saved-run or GPS storage.
  let gpsHistoryExpanded=false,gpsHistoryManageExpanded=false;

  const exploreConsultationRoute='#/consultation?from=explore';
  let exploreConsultation=null;
  const consultationEntry=()=>location.hash===exploreConsultationRoute?{fromExplore:true,recordId:exploreConsultation?.recordId||null,returnHref:exploreConsultation?.route||'#/exploration-tree'}:{};
  const lifeCompareUi={a:"",b:"",open:false,notice:""};
  let manualSaveNotice="";
  // When the success acknowledgment is lost, a repeated click must reuse one
  // request ID, including after a same-tab reload. No implicit new parent ID.
  const pendingManualKey='running-app-v2-pending-manual-commit-id';
  let manualSaveRequestId=null;
  try{const id=sessionStorage.getItem(pendingManualKey);
   if(/^run-v1-[0-9a-f-]{36}$/.test(id||''))manualSaveRequestId=id;}catch{}
  const manualSaveIdentity=()=>{
   if(manualSaveRequestId)return manualSaveRequestId;
   const id=globalThis.crypto?.randomUUID?.();if(!id)return null;
   manualSaveRequestId='run-v1-'+id;
   try{sessionStorage.setItem(pendingManualKey,manualSaveRequestId);}catch{}
   return manualSaveRequestId;
  };
  const clearManualSaveIdentity=()=>{
   manualSaveRequestId=null;try{sessionStorage.removeItem(pendingManualKey);}catch{}
  };

  let recordSaveBusy=false;

  // A result's append-only annotations live in a separate IndexedDB. The
  // manual/GPS/localStorage foreground snapshot does not cover that store.
  const resultPostHocRefreshers=new WeakMap();
  function resultPostHocOptions(ref,host){
    let html='',generation=0;
    const mountedRoute=location.hash;
    const en=settingsUi.display.language==='en';
    const label=en?'Original record and later self-reports':'記録時と後日申告の区別';
    // Localize system-owned labels only; do not translate personal observations.
    const userText=value=>'<span data-user-authored style="display:inline">'+esc(value)+'</span>';
    const paint=()=>{const node=host.shadowRoot?.querySelector('[data-posthoc-summary]');if(node)node.innerHTML=html;};
    async function inspect(){
      const [storage,model,core]=await Promise.all([
       import('./ui/annotationStore.js'),import('./ui/annotationReadModel.js'),import('./ui/annotationEditorCore.js')]);
      const parent=await recordRef.resolveRecord(ref);
      if(!parent.ok)throw Error('parent unreadable');
      const opened=await storage.openAnnotationStore();if(!opened.ok)throw Error('annotations unreadable');
      const fields=ref.sourceType==='MANUAL'?['bodyObservation']:['bodyObservation','rofBefore','rofAfter'];
      const rows=[];
      try{
       for(const field of fields){
        const v=await model.readEffectiveAnnotation(opened.value.db,ref,field);
        if(!v.ok)throw Error('annotation readback failed');
        if(v.value.status!=='ACTIVE')continue;
        const fieldLabel=(en?{bodyObservation:'Body Observations',rofBefore:'Fatigue Before Activity',rofAfter:'Fatigue After Activity'}:
          {bodyObservation:'身体の観察',rofBefore:'運動前の疲労感',rofAfter:'運動後の疲労感'})[field];
        const record=parent.value.record;
        let original;
        if(field==='bodyObservation'&&ref.sourceType==='MANUAL'){
         const text=String(record.draft?.bodyObservation??'');
         original=text.trim()?(en?'':'記録時：')+userText(text):esc(en?'Not recorded originally':'記録時は未入力');
        }else if(en&&field==='bodyObservation'){
         original='The original GPS record has no field for this report';
        }else if(en&&(field==='rofBefore'||field==='rofAfter')){
         const score=ref.sourceType==='GPS_V2'?record.experience?.[field]:record[field];
         original=score===null||score===undefined?'Unanswered':esc(String(score)+' / 10 (self-reported)');
        }else original=esc(core.originalFieldValue(ref,record,field));
        const payload=v.value.latest.payload;
        const later=field==='bodyObservation'&&payload&&'text' in payload?userText(payload.text):esc(core.postHocValue(field,payload));
        rows.push('<div class="rv4-posthoc-row"><strong>'+esc(fieldLabel)+'</strong>'+
         '<span>'+esc(en?'At recording (original): ':'記録時（原本）：')+original+'</span>'+
         '<span>'+esc(en?'Later self-report (not used in scientific calculations): ':'後日申告（科学計算に未使用）：')+later+'</span></div>');
       }
      }finally{opened.value.db.close();}
      return rows.length?'<strong>'+esc(en?'Original and retrospective reports are different sources.':'記録時と後日申告は別の情報です')+'</strong>'+rows.join('')+
       '<small>'+esc(en?'Later self-reports are not used in the original scientific calculations or past comparisons. Causes and changes are not automatically determined.':'後日申告は元の科学計算・過去比較に使用しません。原因や変化を自動判定しません。')+'</small>':'';
    }
    async function refresh(){
      const request=++generation;
      let next;
      try{next=await inspect();}catch{next='<p role="alert">'+esc(en?'Cannot verify later self-reports safely. Review them in the annotation screen.':'後日申告を安全に確認できません。補完画面から確認してください。')+'</p>';}
      // Ignore late reads from an older foreground request or a disposed view.
      if(request!==generation||!host.isConnected||location.hash!==mountedRoute)return;
      if(next!==html){html=next;paint();}
    }
    resultPostHocRefreshers.set(host,refresh);
    void Promise.resolve().then(refresh);
    return {getPostHocHtml:()=>html,postHocLabel:label};
  }
  let selectedRunId=null;
  const conditionUi={days:30,method:"auto",focus:"all",selected:"",dailySelected:"",route:null,notice:"",scrollLeft:null};
  const environmentUi=environmentExperience.newEnvironmentUi();
  const bodyUi=bodyExperience.makeUi();
  const rofUi=rofExperience.createRofUiState();
  const gpsRofUi=rofExperience.createRofUiState();
  const gpsRofActive=()=>currentPage()==='gps-rof'&&gpsPlatform.currentGpsSmartphone()&&['ready','finished'].includes(ensureGps().state.phase);
  const getRofData=()=>gpsRofActive()?gpsSelfReport:state.recordDraft;
  const getRofUi=()=>gpsRofActive()?gpsRofUi:rofUi;
  const syncGpsRofCapture=phase=>{
    const key=phase==='before'?'rofBefore':'rofAfter';
    const stamp=phase==='before'?'beforeCapturedAt':'afterCapturedAt';
    gpsSelfReport[stamp]=Number.isInteger(gpsSelfReport[key])?new Date().toISOString():null;
  };
  const onboardingKey="running-app-v2-introduction-preview-v1";
  const nativeStorage=(()=>{try{return window.localStorage}catch{return null}})();
  const onboardStorage=canonical.viewStorage(nativeStorage);
  const loadIntro=()=>{try{return JSON.parse(onboardStorage?.getItem(onboardingKey)||"null")}catch{return null}};
  const introStored=loadIntro();
  if(!canonicalStartup.ok)state.toast='手入力の保存済み記録を確認できません。保存は停止しました。';
  const readSettingsSnapshot=key=>{try{return onboardStorage?.getItem(key)??null}catch{return undefined}};
  const displayAtStartup=settingsExperience.readDisplaySnapshot(onboardStorage);
  const settingsUi={profile:settingsExperience.loadProfile(onboardStorage,introStored||{}),display:displayAtStartup.value,notice:"",
   profileSnapshot:readSettingsSnapshot(settingsExperience.PROFILE_KEY),displaySnapshot:displayAtStartup.raw};
  const dataUi=dataManagementUi.makeDataUi();
  const gpsNotesUi={recordId:null,loaded:null,selectedId:null,draft:null,busy:false,notice:""};
  const gpsNoteScreen=await import("./ui/gpsReflectionScreen.js");
  const gpsPrivatePortableFlow=await import("./ui/gpsPrivatePortableUiFlow.js");
  const confirmedDeleteWord=()=>dataUi.deleteWord===(settingsUi.display.language==='en'?'DELETE':'削除');
  settingsExperience.applyDisplay(settingsUi.display,document.documentElement);
  const englishUi=startEnglishUi(document,{language:settingsUi.display.language});
  const hasPriorLegalRecord=(()=>{try{return !!onboardStorage?.getItem(legalDocuments.LEGAL_CONSENT_KEY)}catch{return false}})();
  const needsLegalReconfirmation=!!introStored?.completed&&hasPriorLegalRecord&&!legalDocuments.readLegalConsent(onboardStorage);
  const onboardingState={open:!introStored?.completed||needsLegalReconfirmation,step:needsLegalReconfirmation?1:0,reconsentOnly:needsLegalReconfirmation,replay:false,language:settingsUi.display.language,termsAccepted:false,privacyConfirmed:false,error:"",nickname:settingsUi.profile.nickname,purpose:settingsUi.profile.purpose,heightCm:String(settingsUi.profile.heightCm??""),weightKg:String(settingsUi.profile.weightKg??""),ageBand:settingsUi.profile.ageBand};
  const pageLabels={practice:"実践",condition:"コンディションの歩み",home:"ホーム",record:"記録","record-start":"記録を始める","record-review":"記録内容の確認","record-course":"コース・走行条件","record-rof":"運動前後の疲労感","record-more":"追加情報","record-compare":"歩数・走り方","record-reflection":"身体・使用品・メモ","record-environment":"環境",result:"結果","dynamic-result":"動的結果",history:"履歴",annotation:"記録の修正・追記","exploration-tree":"記事とメモ",learning:"補足説明",settings:"設定",measurement:"測定","gps-review":"GPS記録内容の確認","gps-rof":"GPSの疲労感",course:"コース設計",consultation:"相談・共有","body-part-detail":"部位詳細"};
  const desktopNav=[["home","ホーム"],["record","記録"],["result","結果"],["history","履歴"],["exploration-tree","記事"],["practice","実践"],["settings","設定"]];
  const mobileNav=[["home","ホーム"],["record-start","記録"],["history","履歴"],["exploration-tree","記事"],["settings","設定"]];
  const currentPage=()=>{const raw=location.hash.replace(/^#\/?/,"");const path=raw.split("?")[0];return path==="history"&&raw.includes("life=1")?"condition":pageLabels[path]?path:"home"};
  const navIcon=function navIcon(name){
  const shapes={
   home:'<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
   record:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h3"/>',
   result:'<path d="M3 21h18"/><rect x="4" y="12" width="4" height="6" rx="1"/><rect x="10" y="5" width="4" height="13" rx="1"/><rect x="16" y="9" width="4" height="9" rx="1"/>',
   history:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3"/>',
   practice:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
   learning:'<path d="M12 6C9 3 5 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-2-9 1Zm0 0v14"/>',
   "exploration-tree":'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5M10.5 7v7M7 10.5h7"/>',
   settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3 4 0 .8 3 2 .9 2.7-1.5 2 3.5-2 2.2v2l2 2.2-2 3.5-2.7-1.5-2 .9-.8 3h-4l-.8-3-2-.9-2.7 1.5-2-3.5 2-2.2v-2l-2-2.2 2-3.5 2.7 1.5 2-.9Z"/>'
  };
  return `<svg class="nav-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name==="record-start"?"record":name]||shapes.home}</svg>`;
};
  const navHtml=(items,page,mobile)=>items.map(([path,label])=>{
    const title=path==="practice"&&settingsUi.display.language==="en"?"Practice":label;
    const text=mobile?`<span class="mobile-label" data-ui-copy-key="nav.${path}">${title}</span>`:title;
    return `<a class="${mobile?"mobile-link":"side-link"} ${page===path?"is-active":""}" href="#/${path}" data-ui-copy-key="nav.${path}" data-ui-action-kind="navigate" ${mobile?'draggable="false"':""} ${page===path?'aria-current="page"':""}><span class="nav-icon">${navIcon(path)}</span>${text}</a>`;
  }).join("");
  // Optional screen-specific guidance. Does not write user data.
  function homeScreenGuide(){
    if(!homeUi.guideOpen)return '<section id="home-screen-guide" hidden aria-label="ホーム画面の使い方"></section>';
    return `<section id="home-screen-guide" class="hx-screen-guide" role="region" aria-labelledby="home-screen-guide-title">
      <div class="hx-guide-bar"><div><h2 id="home-screen-guide-title" tabindex="-1">ホームの使い方</h2></div>
      <button type="button" class="hx-guide-close" data-home-guide-close aria-label="ホーム画面の使い方ガイドを閉じる">閉じる ×</button></div>
      <ol class="hx-guide-steps">
        <li><span aria-hidden="true">01</span><div><strong>走行を記録する</strong><p>「手入力で記録」から距離と時間を入力できます。今回の公開版ではGPSによる新規測定を行いません。</p></div></li>
        <li><span aria-hidden="true">02</span><div><strong>保存した走行を見る</strong><p>最新の走行結果はこの画面から、過去の走行は「履歴」から確認できます。</p></div></li>
        <li><span aria-hidden="true">03</span><div><strong>ホームを編集する</strong><p>右上の「編集」で、カードの順番・表示・サイズを変更できます。</p></div></li>
      </ol>
      <p class="hx-guide-note">${settingsUi.display.language==='en'?'Use Record / Edit under Condition to review sleep, time in bed and how you felt on waking.':'「コンディション」の「記録・編集」から、睡眠・就床時間や起床時の調子を記録・確認できます。'}</p>
    </section>`;
  }
  function home(){
    const homeNotes=inquiryNotes.makeUi(onboardStorage);
   
 const editing=homeEditState.editing;
 const pref=editing?homeEditState.draft:homePreferenceState.layout;
 const names=dashboardPrefs.HOME_DASHBOARD_WIDGETS;
 const savedRunState=manualRunStore.readManualRuns(onboardStorage);
 const cards={
  calendar:homeExperience.practiceCalendarCard(homeExperience.projectPracticeCalendar({storage:onboardStorage,manual:savedRunState,gpsRows:gpsSummariesToHistoryRows(gpsV2Cache),gpsOk:gpsV2Cache.ok,rests:restDayStore.readRestDays(onboardStorage),date:homeUi.calendarDate||homeExperience.todayLocal()}),settingsUi.display.language),
  latest:homeExperience.latestCard(savedRunState.ok?savedRunState.records.slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt||'').localeCompare(a.createdAt||''))[0]||null:null,savedRunState,{showEmptyAction:editing&&!homeEditState.preview}),
  condition:pref.sizes.condition==="half"?homeExperience.compactConditionCard(homePreferenceStorage,settingsUi.display.language):homeExperience.conditionCard(homePreferenceStorage),
  topics:pref.sizes.topics==="half"?homeExperience.compactAchievementCard(savedRunState,settingsUi.display.language):homeExperience.achievementCard(savedRunState),
  shortcuts:homeExperience.shortcutsCard(settingsUi.display.language),
  trend:homeExperience.trendCard(savedRunState,settingsUi.display.language),
  reflection:homeExperience.reflectionCard(savedRunState,homeNotes,settingsUi.display.language,{gpsRows:gpsSummariesToHistoryRows(gpsV2Cache),gpsOk:gpsV2Cache.ok})
 };
 const storedLayout=pref||dashboardPrefs.defaultHomeDashboardLayout();
 const current=storedLayout;
 const widgets=current.order.map(id=>{
  const w=names.find(e=>e.id===id);
  const visible=current.visible.includes(id);
  if(!w||(!visible&&(!editing||homeEditState.preview)))return "";
  const idx=current.order.indexOf(id);
  const editorIsEnglish=settingsUi.display.language==="en";
  const englishWidgetNames={calendar:"Training calendar",latest:"Latest Activity",condition:"Condition",topics:"Milestones",shortcuts:"Quick Access",trend:"Changes in Activity Records",reflection:"Record Files"};
  const widgetEditName=editorIsEnglish?(englishWidgetNames[id]||translateUiText(w.title)):w.title;
  const editingControls=editing&&!homeEditState.preview?`<div class="dashboard-widget-controls" role="group" aria-label="${esc(widgetEditName)}${editorIsEnglish?" editing controls":"の編集"}">
   <div class="widget-drag-title"><button type="button" class="widget-drag-handle" data-home-drag-handle aria-label="${esc(widgetEditName)}${editorIsEnglish?" — hold to reorder":"を長押しして並べ替える"}" title="${editorIsEnglish?"Hold to move":"長押しして移動"}">⠿</button>
   <span class="h10-edit-icon" aria-hidden="true"></span><span class="widget-edit-label">${esc(widgetEditName)}</span></div>
   <div class="widget-edit-actions" data-h10-size="${dashboardPrefs.supportsCompact(id)?current.sizes[id]:'fixed'}">
    <button type="button" data-widget-action="toggle" aria-pressed="${visible}" ${visible&&current.visible.length===1?"disabled":""} data-widget-id="${id}" aria-label="${esc(widgetEditName)}${editorIsEnglish?(visible?" — hide":" — show"):(visible?"を隠す":"を表示")}"><span class="h12-switch" aria-hidden="true"><span></span></span><span class="h12-switch-label">${editorIsEnglish?(visible?"Visible":"Hidden"):(visible?"表示中":"非表示")}</span></button>
    <button type="button" data-widget-action="up" data-widget-id="${id}" ${idx===0?"disabled":""} aria-label="${esc(widgetEditName)}${editorIsEnglish?" — move up":"を上へ"}">↑</button>
    <button type="button" data-widget-action="down" data-widget-id="${id}" ${idx===current.order.length-1?"disabled":""} aria-label="${esc(widgetEditName)}${editorIsEnglish?" — move down":"を下へ"}">↓</button>
    ${dashboardPrefs.supportsCompact(id)?`<button type="button" data-widget-action="size" data-widget-id="${id}" aria-label="${esc(widgetEditName)}${editorIsEnglish?" — change width":"のサイズ変更"}"><span class="h12-size-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/>${current.sizes[id]==="half"?'<path d="M12 5v14"/>':''}</svg></span><span>${editorIsEnglish?(current.sizes[id]==="full"?"Full → Compact":"Compact → Full"):(current.sizes[id]==="full"?"大表示 → 小":"小表示 → 大")}</span></button>`:""}
   </div></div>`:"";
  return `<div data-home-dashboard-id="${id}" class="dashboard-widget ${current.sizes[id]==="full"?"dashboard-widget--wide":"dashboard-widget--half"} ${!visible?"dashboard-widget--hidden":""}" ${editing?`data-home-editable="true"`:""}>${editingControls}<div class="dashboard-widget-content" ${editing?"inert":""}>${cards[id]||""}</div></div>`;
 }).join("");
 const controls=editing?`<section class="dashboard-edit-toolbar" role="group" aria-label="ホームの表示を編集"><div><strong>ホームの表示を編集</strong><p>ハンドルを長押しして移動できます。上下ボタン・表示・サイズ変更も使えます。操作するとすぐに保存されます。</p>${homeEditState.preview?`<p role="status">${settingsUi.display.language==="en"?"Preview only. Return to the list to edit cards, or finish editing to use them.":"表示確認中です。カードを編集するには一覧表示へ、操作するには編集を終了してください。"}</p>`:""}</div><div class="dashboard-edit-buttons"><button type="button" class="btn" data-home-reset>初期配置に戻す</button><button type="button" class="btn h10-preview" data-home-preview aria-pressed="${homeEditState.preview}">${settingsUi.display.language==="en"?(homeEditState.preview?"List view":"Preview"):(homeEditState.preview?"一覧表示":"プレビュー")}</button></div></section>`:"";
 return `<div class="home-v3"><section class="home-head"><h1>ホーム</h1><div class="home-heading-actions">
 <button type="button" class="btn dashboard-edit-trigger" data-home-edit aria-pressed="${editing}" aria-label="${editing?'編集を終了':'ホームの表示を編集'}" ${!homePreferenceState.canSave?"disabled":""}>${editing?"編集を終了":"編集"}</button>
 <button type="button" class="hx-help-toggle" data-home-guide-toggle aria-expanded="${homeUi.guideOpen}" aria-controls="home-screen-guide" aria-label="ホーム画面の使い方" title="ホーム画面の使い方">？</button>
 </div></section>
 ${homeEditState.notice?`<div class="dashboard-edit-notice" role="status">${esc(homeEditState.notice)}</div>`:""}
 ${homePreferenceState.migrationNotice==='retired-only'?`<p class="dashboard-storage-warning" role="status">${settingsUi.display.language==='en'?"The previous home card has been retired. Other cards are shown instead; you can change them in Edit. Your records are unchanged.":"以前表示していたカードは廃止されたため、別のカードを表示しています。編集から変更できます。記録は変更していません。"}</p>`:""}
 ${!homePreferenceState.canSave?`<p class="dashboard-storage-warning" role="alert">${esc(homePreferenceState.reason)}</p>`:""}
 ${controls}
 ${homeScreenGuide()}

 ${editing&&!homeEditState.preview?"":homeExperience.homeStartActions(savedRunState,current.visible.includes("shortcuts"),settingsUi.display.language).replace('<section class="hx-start-actions"',editing?'<section inert class="hx-start-actions"':'<section class="hx-start-actions"')}
 <div class="dashboard-custom-grid ${editing&&!homeEditState.preview?"dashboard-custom-grid--editing":""} ${editing&&!homeEditState.preview?"h10-edit-list":""}" aria-label="ホームの表示">${widgets}</div>
  ${(()=>{const r=actionIntentStore.loadIntent(onboardStorage);const conditions=homeExperience.readConditions(onboardStorage);const insights=conditionInsights.loadConditionInsights(onboardStorage);return conditionJourney.renderHomeConditionFollowup(r.intent,conditions,insights,r.ok?"":r.reason,conditionUi.notice,{inert:editing});})()}
 ${homeUi.conditionOpen?homeExperience.conditionPanel(homePreferenceStorage,homeUi.conditionDate,homeUi.deletePendingDate):""}
 ${homeUi.achievementOpen?homeExperience.achievementPanel(savedRunState):""}
 </div>`;
}
  function onboardingView(){return firstUseExperience.renderFirstUse(onboardingState);}
  function finishOnboarding(){
    onboardingState.open=false;onboardingState.replay=false;onboardingState.error="";
    try{onboardStorage?.setItem(onboardingKey,JSON.stringify({completed:true,language:onboardingState.language}))}catch{}
    render();
  }
  function recordStart(){const base=recordExperience.recordMethodPage(gpsPlatform.currentGpsSmartphone(),GPS_MEASUREMENT_ENABLED),saved=manualRunStore.readManualRuns(onboardStorage),notes=inquiryNotes.makeUi(onboardStorage),en=settingsUi.display.language==='en';
 const recent=saved.ok&&notes.canSave?saved.records.filter(r=>notes.notes.some(n=>n.recordId===r.id&&typeof n.text==='string'&&n.text.trim())).sort((a,b)=>b.date.localeCompare(a.date)||(b.createdAt||'').localeCompare(a.createdAt||''))[0]:null;
 if(!recent)return base;const link=`<a class="rv-method-card rv-method-reflection" href="#/result?record=${encodeURIComponent(recent.id)}&amp;report=1"><span class="rv-method-mark" aria-hidden="true">↶</span><span><strong>${en?'Revisit a record file':'記録ファイルを読み返す'}</strong><small>${esc(recent.date)}</small></span><span class="rv-chevron">›</span></a>`;return base.replace('<div class="rv-method-cards">','<div class="rv-method-cards">'+link); }
function recordExtras(){
 const d=state.recordDraft, field=(id)=>esc(d[id]??"");
 const select=(name,items,extra="")=>`<select data-draft="${name}" ${extra}>${items.map(([value,label])=>`<option value="${value}" ${d[name]===value?"selected":""}>${label}</option>`).join("")}</select>`;
 const num=(name,label,opts={})=>`<label class="record-extra-field"><span>${label}</span><input data-draft="${name}" type="number" inputmode="${opts.integer?"numeric":"decimal"}" min="${opts.min??0}" max="${opts.max??(opts.integer?10000000:100)}" step="${opts.step??(opts.integer?1:.1)}" placeholder="${opts.placeholder??"未入力"}" value="${field(name)}"></label>`;
 return `<details class="record-extra-section" data-record-section="compare"><summary><span class="record-extra-step">3</span><span><strong>歩数・走り方・環境</strong><small>比較に役立つ情報（任意）</small></span><span class="record-extra-chevron" aria-hidden="true">⌄</span></summary>
 <div class="record-extra-content">
 <div class="record-extra-grid">${num("steps","歩数（歩）",{integer:true,max:10000000,placeholder:"例：6000"})}<label class="record-extra-field"><span>歩数の取得方法</span>${select("stepsProvenance",[["UNKNOWN","不明・未設定"],["DEVICE_MEASURED","端末・時計で計測"],["ESTIMATED","手入力・おおよそ"]])}</label></div>
 <p class="record-extra-help">歩数の出所を区別します。GPS距離から歩数を自動推定しません。</p>
 <label class="record-extra-field"><span>走り方</span>${select("runningFormat",[["UNKNOWN","不明・未設定"],["CONTINUOUS_RUN","連続して走った"],["RUN_WALK","走行と歩行を組み合わせた"]])}</label>
 <div class="record-runwalk-fields" data-running-format="RUN_WALK" ${d.runningFormat==="RUN_WALK"?"":"hidden"}><p class="record-extra-help">走歩混在の記録では、単一活動の12部位文献参考値は算出しません。走った距離・時間は本人が入力した区間情報としてのみ記録します。</p><div class="record-extra-grid">${num("runWalkRunningDistanceKm","走った距離（km）",{max:10000,step:.01})}${num("runWalkRunningDurationMinutes","走った時間（分）",{max:100000,step:.1})}</div></div>
 <div class="record-extra-grid">${num("temperatureC","気温（℃）",{min:-50,max:60,step:.1})}<label class="record-extra-field"><span>環境メモ</span><textarea data-draft="environmentNote" rows="2" maxlength="500" placeholder="天気、湿度、向かい風など">${field("environmentNote")}</textarea></label></div>
 </div></details>
 <details class="record-extra-section" data-record-section="reflection"><summary><span class="record-extra-step">4</span><span><strong>身体・使用したもの・メモ</strong><small>自覚したことやシューズなど（任意）</small></span><span class="record-extra-chevron" aria-hidden="true">⌄</span></summary>
 <div class="record-extra-content"><p class="record-extra-help">身体の自覚情報は疲労感の回答や12部位の計算結果とは別に扱います。選んだ部位は、必要に応じて文章として記録できます。</p><label class="record-extra-field"><span>身体の気づき（自由記述）</span><textarea data-draft="bodyObservation" rows="2" maxlength="500" placeholder="気になった部位、違和感など">${field("bodyObservation")}</textarea></label><label class="record-extra-field"><span>今回のシューズ</span><input type="text" data-draft="shoeName" maxlength="100" placeholder="未入力" value="${field("shoeName")}"></label><label class="record-extra-field"><span>走行・休養時のメモ</span><textarea data-draft="memo" rows="3" maxlength="500" placeholder="自分が感じたことを記入">${field("memo")}</textarea></label></div></details>`;
}
  function record(){return recordExperience.manualPage(state);}
  function recordReview(){return recordReviewExperience.reviewView(state.recordDraft,{
    recordType:state.recordType,source:state.recordReviewSource,courseUi:state.recordCourseUi,bodySelected:bodyUi.selected,saveNotice:manualSaveNotice
  });}
  function recordCourse(fromHome=false){return recordExperience.coursePage(state,state.recordCourseUi,coursePresets.readCoursePresets(onboardStorage),fromHome,settingsUi.display.language);}
  function recordRof(){return rofExperience.rofPage(state.recordDraft,rofUi);}
  function recordMore(){
    const fields=recordExtras().replace('record-extra-step">3<','record-extra-step">1<').replace('record-extra-step">4<','record-extra-step">2<');
    const title="追加情報";
    return `<div class="record-v3 rv-aux"><header class="rv-head"><a href="#/record" class="rv-back" aria-label="手入力へ戻る">‹</a><h1>${title}</h1><details class="rv-screen-help"><summary aria-label="追加情報の入力方法">？</summary><p>必要な情報だけ記録します。入力内容は保存前に確認できます。</p></details></header><div class="rv-aux-wrap"><section class="rv-panel rl-more"><p class="rl-more-intro" data-inquiry-localized>${settingsUi.display.language==='en'?'Optional · Choose only what you remember. Return to manual entry to review before saving.':'任意入力　覚えている項目だけ選べます。手入力に戻ってから、保存前に内容を確認できます。'}</p><div class="record-optional-stack" aria-label="走行条件などの任意入力項目">${fields}</div><a class="rl-quiet-return" href="#/record">${settingsUi.display.language==='en'?'Back to manual entry':'手入力に戻る'}</a></section></div></div>`;
  }
  const recordCompare=()=>gaitExperience.gaitPage(state.recordDraft),recordReflection=()=>bodyExperience.renderScreen(state.recordDraft,bodyUi);
  function recordEnvironment(){return environmentExperience.environmentPage(state.recordDraft,environmentUi);}
  
    // The current result is mounted exclusively by resultExperience.mountResult
    // with explicit saved input and the three-tab presentation.
    // History records are intentionally not sourced from the unsaved input draft.
    // Saved-history repository integration is a separate protected milestone.
    // Running history retains its independent visual structure.
    function history(){
      return '<section id="activity-history" aria-label="履歴"></section>';
    }
    // Condition inspection lives off the home dashboard, not inside running history.
    // Drafts live only on the mounted condition screen. Never copy a note to
    // a new day or a revised source record, even if its date is the same.
    let displayedCondition=null;
    function conditionSource(conditions,date){
      const entry=conditions.entries.find(row=>row.date===date);
      return entry ? JSON.stringify(entry) : null;
    }
    function captureConditionDraft(){
      if(currentPage()!=="condition" || conditionUi.route!==location.hash)return null;
      const note=app.querySelector("[data-cj-note]");
      const copies=[...app.querySelectorAll("[data-cj-unsaved]")];
      return {note,source:displayedCondition,focused:note===document.activeElement,copies,
        date:app.querySelector("[data-cj-save-insight]")?.dataset.cjOrigin};
    }
    function restoreConditionDraft(draft){
      const panel=app.querySelector("[data-condition-journey]");
      if(!panel)return;
      const note=panel.querySelector("[data-cj-note]");
      const status=panel.querySelector(".cj-message");
      if(status && conditionUi.noticeTarget){
        const button=panel.querySelector(conditionUi.noticeTarget);
        if(button)button.after(status);
        if(conditionUi.failed){
          status.classList.add("cj-warning");
          status.setAttribute("role","alert");
        }
      }
      if(!draft)return;
      // Keep recovered, read-only text separate from the next editable form.
      const anchor=panel.querySelector(".cj-write:not([data-cj-unsaved])") || status;
      function place(copy){
        if(anchor)anchor.before(copy);
        else panel.append(copy);
      }
      for(const copy of draft.copies)place(copy);
      if(!draft.note)return;
      if(note && displayedCondition && draft.source===displayedCondition){
        note.value=draft.note.value;
        note.setSelectionRange(draft.note.selectionStart,draft.note.selectionEnd,draft.note.selectionDirection);
        note.scrollTop=draft.note.scrollTop;
        if(draft.focused)note.focus({preventScroll:true});
      }else if(draft.note.value){
        const label=document.createElement("label");
        label.dataset.cjUnsaved="";
        label.className="cj-write";
        label.setAttribute("data-inquiry-localized","");
        label.textContent=draft.date+(settingsUi.display.language==="en"
          ?" · Unsaved note. Copy it before leaving this screen."
          :" の未保存の気づきです。画面を離れる前にコピーしてください。");
        const copy=document.createElement("textarea");
        copy.readOnly=true;
        copy.value=draft.note.value;
        copy.rows=2;
        label.append(copy);
        place(label);
      }
    }
    function condition(){
      if(conditionUi.route!==location.hash){
        conditionUi.route=location.hash;
        conditionUi.dailySelected=new URLSearchParams(location.hash.split('?')[1]||'').get('date')||'';
      }
      const conditions=homeExperience.readConditions(onboardStorage);
      const shown=conditionJourney.prepareConditionJourney(conditions,conditionUi).selected;
      displayedCondition=conditionSource(conditions,shown?.date);
      const insights=conditionInsights.loadConditionInsights(onboardStorage);
      return '<section class="cj-screen" aria-label="コンディションの歩み"><header class="cj-page-head"><a href="#/home" class="cj-back" aria-label="ホームに戻る">‹</a><div><h1>コンディションの歩み</h1></div><details class="rl-screen-help"><summary aria-label="コンディションの見方">？</summary><p>保存した睡眠・在床時間と、その日の調子を日付から確認できます。本人の記録であり、睡眠や健康状態を測定・診断するものではありません。</p></details></header>'+conditionJourney.renderConditionJourney(conditions,conditionUi,insights)+'</section>';
    }
    function settings(){return settingsExperience.renderSettings({...settingsUi,dataUi});}
    function secondary(page){
 const title=page==="practice"&&settingsUi.display.language==="en"?"Practice":pageLabels[page]||"その他";
 const top=`<section class="home-head"><div><h1>${esc(title)}</h1><p class="lead">${esc({measurement:"走る時間とルートを確かめる。",course:"走りたいコースを、自分で組み立てる。",consultation:"記録を振り返り、必要な情報を整理する。","body-part-detail":"気になる部位を、過去の記録と照らし合わせる。"}[page]||"自分の記録を大切に扱う。")}</p></div></section>`;

 if(['measurement','gps-review','gps-rof'].includes(page)&&!GPS_MEASUREMENT_ENABLED)return measurementExperience.gpsPublicationPage({pendingSave:!!gpsSaveOperation,page,language:settingsUi.display.language});
 if(['measurement','gps-review','gps-rof'].includes(page)&&!gpsPlatform.currentGpsSmartphone())
   return '<section class="gps-v2 gps-platform-unavailable" role="status"><h1>GPS測定はスマートフォン専用です</h1><p>PCでは手入力をご利用ください。</p><a href="#/record-start" class="gps-v2-button gps-v2-primary">記録方法に戻る</a></section>';
 if(page==="measurement")return measurementExperience.measurementPage(ensureGps().state,ensureGps().elapsed(),gpsSelfReport,{pendingSave:!!gpsSaveOperation});
 if(page==="gps-review")return measurementExperience.gpsReviewPage(ensureGps().state,ensureGps().elapsed(),gpsSelfReport,{notice:gpsSaveNotice,saving:recordSaveBusy});
 if(page==="gps-rof"){
   const phase=ensureGps().state.phase;
   if(!['ready','finished'].includes(phase))
     return '<section class="gps-v2 gps-platform-unavailable"><h1>測定中は疲労感を入力できません</h1><a href="#/measurement">GPS測定に戻る</a></section>';
   gpsRofUi.phase=phase==='ready'?'before':'after';
   return rofExperience.rofPage(gpsSelfReport,gpsRofUi,{gps:true});
 }
   if(page==="course")return recordCourse(true);
 if(page==="consultation")return consultationExperience.renderConsultation(consultationEntry());
 // The legacy body-part detail hash must never display fixed demo numbers as
 // if they came from a saved run. The real 12-region evidence lives in Result.
 const params=new URLSearchParams(location.hash.split('?')[1]||'');
 const recordId=params.get('record');
 const regionId=params.get('region');
 const selected=regionId&&resultExperience.OFFICIAL_NAMES.find(([id])=>id===regionId);
 const label=selected?'<p>確認したい部位：'+esc(selected[1])+'</p>':'';
 const link=recordId?'#/result?record='+encodeURIComponent(recordId):'#/result';
 return top+`<section class="card stack" data-body-detail-source="saved-only"><h2>部位ごとの参考値を確認する</h2>${label}<p>部位別の参考値・適用条件・文献の根拠は、保存済みの走行結果画面で確認できます。未保存の入力や活動種別が不明な記録からは、数値を推定しません。</p><p class="rl-reference-limit">文献由来の参考値は、本人の身体組織負荷・健康状態・傷害リスクの実測ではありません。</p><a class="btn primary" href="${esc(link)}">走行結果で確認する</a><a class="btn" href="#/history">保存済みの履歴を見る</a></section>`;
}
    let stopHomeDrag=null;
    let focusRenderedRoute=null,focusRenderedInputs=null;
    function focusInputSnapshot(){
      // Contextual explanations read no canonical run data. Preserve local
      // interactive figure state when window focus returns.
      if(currentPage()==='practice')return JSON.stringify(['practice',settingsUi.display.language,settingsUi.display.textSize,settingsUi.display.theme]);
      if(currentPage()==='learning')return JSON.stringify(['learning',settingsUi.display.language,settingsUi.display.textSize,settingsUi.display.motion,settingsUi.display.theme]);
      if(currentPage()==="condition"){
        const life=homeExperience.readConditions(onboardStorage);
        const notes=conditionInsights.loadConditionInsights(onboardStorage);
        if(!life.canSave||!notes.ok||!app.querySelector("[data-condition-journey]"))return null;
        return JSON.stringify([new Date().toDateString(),life,notes,settingsUi.display]);
      }
      // Preserve local controls only on a still-mounted result for the same URL and inputs.
      if(!['consultation','exploration-tree','result'].includes(currentPage()))return null;
      if(currentPage()==='result'&&!app.querySelector('#activity-result')?.shadowRoot?.querySelector('.rv4-app'))return null;
      try{
        if(!nativeStorage)return null;
        const local=[];
        for(let i=0;i<nativeStorage.length;i++){
          const key=nativeStorage.key(i);
          if(key?.startsWith('running-app-v2-'))local.push([key,nativeStorage.getItem(key)]);
        }
        local.sort((a,b)=>a[0].localeCompare(b[0]));
        const runs=manualRunStore.readManualRuns(onboardStorage);
        if(currentPage()==='result'&&(!runs.ok||!gpsV2Cache?.ok))return null;
        return JSON.stringify([new Date().toDateString(),runs,gpsV2Cache,local,currentPage()==='result'?selectedRunId:null]);
      }catch{return null;}
    }
    const practiceIntegration=createPracticeIntegration({storage:onboardStorage,withWriteLock:manualRunLock.withManualRunWriteLock,readHistory:async source=>{if(source==='MANUAL'){const read=await canonical.readCanonical();return read.ok?read.read:{ok:false};}if(source==='GPS_V2')return gpsV2.readGpsV2Summaries();return {ok:false};}});
    const inquiryIntegration=createInquiryIntegration({
      storage:onboardStorage,language:()=>settingsUi.display.language,
      reads:()=>({MANUAL:manualRunStore.readManualRuns(onboardStorage),GPS_V2:gpsV2Cache}),
      conditions:()=>homeExperience.readConditions(onboardStorage),rests:()=>restDayStore.readRestDays(onboardStorage),
      notes:inquiryNotes,lock:manualRunLock.withManualRunWriteLock,refreshManual:canonical.refresh,gpsDetail:gpsV2.readGpsV2Detail
    });
    const knowledgeReturn=createKnowledgeReturn();
    let returnedKnowledge=null;
    function openKnowledge(destination,{result=null,region=null,focus='activity',origin=location.hash}={}){
      if(!knowledgeReturn.start({origin,destination,result,region,scroll:window.scrollY,focus}))return false;
      if(origin!==location.hash)window.history.replaceState(window.history.state,'',origin);
      location.hash=destination;return true;
    }
    function resultKnowledgeOptions(ref,origin){
      const recordKey=ref.sourceType+':'+ref.recordId;
      return {knowledgeState:returnedKnowledge?.result?.recordKey===recordKey?returnedKnowledge.result:null,
        onKnowledge(kind,snapshot){const target=referenceKnowledge(ref,snapshot.chosen,kind);if(!target)return;
          openKnowledge(target.href,{origin,result:{...snapshot,recordKey},region:target.region,focus:kind});},
        onExplore(snapshot){
          openKnowledge(inquiryHref(ref),{origin,result:{...snapshot,recordKey},focus:'explore'});
        },
        onRecordFile(destination,snapshot){return openKnowledge(destination,{origin,result:{...snapshot,recordKey},focus:'record-file'});}};
    }
    let historyReturn=null;
    function openFromHistory(destination,id,action){
      historyReturn={origin:location.hash,destination,id,action,scroll:window.scrollY};
      location.hash=destination;
    }
    let lastRenderedHash="";
    // Index entries belonging to this running document so cancellation of a
    // Back/Forward traversal can return to the same entry without erasing the
    // forward stack. Never persist the contents of a draft in window.history.state.
    const ROUTE_POSITION='rlRoutePosition';
    const readRoutePosition=()=>Number.isSafeInteger(window.history.state?.[ROUTE_POSITION])?window.history.state[ROUTE_POSITION]:null;
    const tagRoutePosition=(position,url=location.href)=>window.history.replaceState({...window.history.state,[ROUTE_POSITION]:position},'',url);
    let routePosition=readRoutePosition()??0,restoringRoute=false;
    tagRoutePosition(routePosition);
    // Optional presentation must not prevent startup or record operations.
    const noGuide={afterRender(){},used(){},stop(){},quiet(){}};
    let operationGuide=noGuide;
    try{operationGuide=createOperationGuide({app,storage:onboardStorage,context:()=>{
      const route=currentPage(),required=reviewDraft.checkManualRequiredFields(state.recordDraft);
      const todayGuide=route==='home'?dailyGuideState(homeExperience.todayLocal(),manualRunStore.readManualRuns(onboardStorage),{ok:gpsV2Cache.ok,records:gpsSummariesToHistoryRows(gpsV2Cache)},restDayStore.readRestDays(onboardStorage)):'unknown';
      const selected=route==='exploration-tree'?inquiryIntegration.selectedRef():null;
      return {route,renderedHash:lastRenderedHash,todayGuide,exploreRecordKey:selected?selected.sourceType+':'+selected.recordId:null,english:settingsUi.display.language==='en',activity:state.recordType,requiredValid:state.recordType==='run'&&required.ok,
        canRecord:!homeEditState.editing,reviewReady:state.recordReviewSource==='manual'&&state.recordType==='run'&&!!app.querySelector('[data-manual-run-save]:not(:disabled)'),
        restReviewReady:state.recordReviewSource==='manual'&&state.recordType==='rest'&&!!app.querySelector('[data-rest-day-save]:not(:disabled)')&&restDayStore.readRestDays(onboardStorage).ok===true,
        blocked:onboardingState.open,editing:homeEditState.editing,error:route==='record-review'&&(!!manualSaveNotice||!!app.querySelector('#rr-review-validation,#rr-review-notice')),saving:recordSaveBusy,storageFault:!canonical.isReady()};
    }});}catch{operationGuide=noGuide;}
    canonical.onReadinessChange(ready=>{if(!ready)operationGuide.stop();else operationGuide.afterRender();});
    function render(){
      operationGuide.stop();
      lastRenderedHash=location.hash;
      const oldShell=app.querySelector(":scope > .app-shell");
      disposeSlideNavigation(app.querySelector(".cp-mobile-switch"));
      disposeViewSwitch(app.querySelector(".ra-tabs"));
      resultExperience.disposeResult(app.querySelector("#activity-result"));
      historyExperience.disposeHistory(app.querySelector("#activity-history"));
      inquiryIntegration.dispose();
      measurementExperience.releaseGpsControlSpace(app.querySelector('[data-gps-live-page]'));
      if(dynamicPlayback){dynamicPlayback.dispose?.();dynamicPlayback=null;}
      if(stopHomeDrag){stopHomeDrag();stopHomeDrag=null;}
      const previousDraft=captureConditionDraft();
      if(!previousDraft){
        displayedCondition=null;
        conditionUi.notice="";
        conditionUi.noticeTarget=null;
      }
      const previousConditionStrip=app.querySelector("[data-cj-chart]");
      if(previousConditionStrip&&conditionUi.scrollLeft!==null)conditionUi.scrollLeft=previousConditionStrip.scrollLeft;
      // Dispose the old consultation resize listener before replacing its host.
      app.querySelector('#consultation-root')?._consultationAbort?.abort();
      const openedRecordSections=app.querySelectorAll(".record-extra-section[open]");
      if(openedRecordSections.length||app.querySelector(".record-extra-section"))state.recordOpenSections=[...openedRecordSections].map(el=>el.dataset.recordSection);
 const page=currentPage();
  // Never retain an opened GPS private text panel after leaving that exact run.
  if(page!=='result'||!location.hash.includes('?gps=')||new URLSearchParams(location.hash.split('?')[1]||'').get('gps')!==gpsNotesUi.recordId)
   Object.assign(gpsNotesUi,{recordId:null,loaded:null,selectedId:null,draft:null,busy:false,notice:''});
 const content={practice:()=>`<section id="practice-root" aria-label="${settingsUi.display.language==='en'?'Practice':'実践'}"></section>`,home,condition,record,"record-review":recordReview,result:()=>'<section id="activity-result" aria-label="'+(new URLSearchParams(location.hash.split('?')[1]||'').get('report')==='1'?(settingsUi.display.language==='en'?'Record File':'記録ファイル'):(settingsUi.display.language==='en'?'Activity results':'走行結果'))+'"></section>',"dynamic-result":()=>`<section data-gps-dynamic aria-label="GPS動的結果"><p class="gd-empty" role="status">${settingsUi.display.language==='en'?'Loading dynamic results…':'動的結果を読み込んでいます…'}</p></section>`,annotation:()=>'<section id="annotation-editor-root" aria-label="記録の修正・追記"></section>',history,"exploration-tree":()=>'<section id="inquiry-root" class="inquiry-page" aria-label="記事とメモ"></section>',learning:()=>`<section id="learning-root" aria-label="${settingsUi.display.language==='en'?'Reference help':'補足説明'}"></section>`,settings,"record-start":recordStart,"record-course":recordCourse,course:()=>recordCourse(true),"record-rof":recordRof,"record-more":recordMore,"record-compare":recordCompare,"record-reflection":recordReflection,"record-environment":recordEnvironment}[page]?.()||secondary(page);
 const navPage=page==="condition"?"home":page==="result"||page==="dynamic-result"?"result":["measurement","gps-review"].includes(page)?"record":["record-review","record-course","record-rof","record-more","record-compare","record-reflection","record-environment","gps-rof"].includes(page)?"record":page;
 // Return links to the common confirmation when a detail was opened from that screen.
 const detailPages=["record-course","record-rof","record-more","record-compare","record-environment","record-reflection"];
 const detailContent=(state.recordReviewReturn&&detailPages.includes(page))
   ? content.replaceAll('href="#/record"','href="#/record-review"') : content;
 const gpsConsentMarkup=GPS_MEASUREMENT_ENABLED&&gpsConsentAction&&page==="measurement"
   ?`<div class="gps-consent-backdrop" data-gps-consent-overlay><section class="gps-consent-dialog" role="dialog" aria-modal="true" aria-labelledby="gps-consent-title" aria-describedby="gps-consent-description gps-consent-interruption"><div class="gps-consent-symbol" aria-hidden="true">⌖</div><h2 id="gps-consent-title">${gpsConsentAction==="resume"?"位置情報の取得を再開しますか？":"位置情報を使用しますか？"}</h2><p id="gps-consent-description"><span class="r9-consent-row"><span aria-hidden="true">⌖</span><span>現在地・経路・取得可能な標高を計測に使用</span></span><span class="r9-consent-row"><span aria-hidden="true">↗</span><span>地図の表示範囲をOpenStreetMapに送信</span></span><span class="r9-consent-row"><span aria-hidden="true">✓</span><span>経路の保存は終了後に選択</span></span></p><div class="gps-consent-interruption" id="gps-consent-interruption" role="note"><strong>画面ロック・アプリ切り替え時の動作</strong><p class="r9-interruption-copy"><b>タイマーとGPSは自動で一時停止</b><span>再開には再確認が必要です。</span><span>停止中の時間・距離は加算しません。</span></p></div><div class="gps-consent-actions"><button type="button" data-gps-consent-cancel class="gps-v2-button gps-v2-secondary">使用しない</button><button type="button" data-gps-consent-confirm class="gps-v2-button gps-v2-primary">${gpsConsentAction==="resume"?"許可して再開":"許可して開始"}</button></div></section></div>` : "";
 const languageNotice='';
 const pageMarkup=document.createElement("template");
 pageMarkup.innerHTML=`<div class="app-shell ${page==="consultation"?"cp-app":""}" data-mobile-view="edit" data-mode-preview="single" data-nav-language="${settingsUi.display.language}"><aside class="sidebar"><nav class="side-nav" aria-label="メニュー">${navHtml(desktopNav,navPage,false)}</nav></aside><div class="main-frame"><header class="topbar" hidden aria-hidden="true"></header><main class="main-content">${languageNotice}${state.toast?`<div class="toast-notice" role="status">${esc(state.toast)}</div>`:""}${detailContent}</main></div><nav class="mobile-nav" aria-label="スマートフォンのメニュー">${navHtml(mobileNav,page==="condition"?"home":["record","record-start","record-review","record-course","record-rof","record-more","record-compare","record-reflection","record-environment","measurement","gps-review","gps-rof"].includes(page)?"record-start":page,true)}</nav></div>${onboardingState.open?onboardingView():""}${gpsConsentMarkup}`;
 if(!oldShell){
   app.replaceChildren(pageMarkup.content);
 }else{
   const nextShell=pageMarkup.content.firstElementChild;
   const currentRail=oldShell.querySelector(".mobile-nav");
   const nextRail=nextShell.querySelector(".mobile-nav");
   const languageChanged=oldShell.dataset.navLanguage!==nextShell.dataset.navLanguage;
   if(languageChanged){
     oldShell.dataset.navLanguage=nextShell.dataset.navLanguage;
     currentRail.setAttribute("aria-label",nextRail.getAttribute("aria-label"));
   }
   // Keep the rail and its painted selection attached while route content changes.
   // The link elements own focus and a continuous indicator on slow route reads.
   for(const nextLink of nextRail.querySelectorAll("a.mobile-link")){
     const link=[...currentRail.querySelectorAll("a.mobile-link")].find(a=>a.hash===nextLink.hash);
     if(!link)continue;
     if(languageChanged)link.querySelector(".mobile-label").textContent=nextLink.querySelector(".mobile-label").textContent;
     const selected=nextLink.hasAttribute("aria-current");
     link.classList.toggle("is-active",selected);
     if(selected){if(!link.hasAttribute("aria-current"))link.setAttribute("aria-current","page");}
     else link.removeAttribute("aria-current");
   }
   oldShell.className=nextShell.className;
   oldShell.dataset.mobileView=nextShell.dataset.mobileView;
   oldShell.dataset.modePreview=nextShell.dataset.modePreview;
   oldShell.querySelector(".sidebar").replaceWith(nextShell.querySelector(".sidebar"));
   oldShell.querySelector(".main-frame").replaceWith(nextShell.querySelector(".main-frame"));
   while(oldShell.nextSibling)oldShell.nextSibling.remove();
   nextShell.remove();
   app.append(pageMarkup.content);
 }
 // The preserved rail belongs to the new route, not the outgoing GPS session.
 const rail=app.querySelector('.mobile-nav');
 if(rail)rail.hidden=page==='measurement'&&(gpsController?.state.permissionPending===true||['running','paused'].includes(gpsController?.state.phase));
 if(page==="home")decorateHome(app);
 if(page!=="practice")practiceIntegration.clearHistory();
 if(page==="practice")practiceIntegration.mount(app.querySelector("#practice-root"),{...settingsUi.display,weightKg:settingsUi.profile.weightKg,ageBand:settingsUi.profile.ageBand,date:new URLSearchParams(location.hash.split("?")[1]||"").get("date")});
 if(page==="learning")inquiryIntegration.mountLearn(app.querySelector('#learning-root'),location.hash);
 if(page==="exploration-tree")inquiryIntegration.mountExplore(app.querySelector('#inquiry-root'),location.hash,knowledgeReturn.takeRegion(location.hash));
 inquiryIntegration.paintNavigation();
 bindSlideNavigation(app.querySelector(".mobile-nav"),{selector:"a.mobile-link",scrollFeedback:true,allow:()=>mobileNav.some(([path])=>path===currentPage())&&!onboardingState.open&&!app.querySelector('dialog[open],[role=dialog][aria-modal=true],[data-home-overlay],[data-gps-overlay],[data-gps-consent-overlay],.rfv2-editor,.home-v3 [data-home-editable=true]')});
 if(['learning','exploration-tree'].includes(page)){
   const journey=knowledgeReturn.active(location.hash);
   if(journey){const back=document.createElement('button');back.type='button';back.className='inquiry-return knowledge-return';back.dataset.inquiryLocalized='';back.textContent=settingsUi.display.language==='en'?'← Return to '+(journey.result?'results':journey.origin.startsWith('#/measurement')?'GPS setup':'entry'):'← '+(journey.result?'結果':journey.origin.startsWith('#/measurement')?'GPS測定の準備':'入力画面')+'に戻る';back.addEventListener('click',()=>{location.hash=journey.origin;});app.querySelector(page==='learning'?'#learning-root':'#inquiry-root')?.before(back);}
 }
 if(page==="consultation"){
  consultationExperience.mountConsultation(app.querySelector('#consultation-root'),consultationExperience.consultationSources({
   manual:manualRunStore.readManualRuns(onboardStorage),gpsV2:gpsV2Cache,conditions:homeExperience.readConditions(onboardStorage)
  }),consultationEntry());
 }
 if(page==="annotation")void annotationEditor.mountAnnotationEditor(app.querySelector("#annotation-editor-root"),location.hash,{appRouteGuard:true,historyOrigin:historyReturn?.destination===location.hash?historyReturn.origin:null});
 if(page==="result"){
   const params=new URLSearchParams(location.hash.split("?")[1]||"");
   if(params.get('report')==='1'){
    const host=app.querySelector('#activity-result');
    const ref=params.has('gps')?{sourceType:'GPS_V2',recordId:params.get('gps')}:{sourceType:'MANUAL',recordId:params.get('record')};
    if(params.has('gps')&&params.has('record')||params.getAll('gps').length>1||params.getAll('record').length>1||!recordRef.normalizeRecordRef(ref).ok){host.textContent=settingsUi.display.language==='en'?'Ambiguous record reference.':'対象の記録が一意に指定されていません。';}
    else void mountUnifiedReflection(host,ref,{language:settingsUi.display.language,resolve:async r=>recordRef.resolveRecord(r),readNotes:()=>inquiryNotes.makeUi(onboardStorage),readGpsNotes:gpsNoteScreen.readPrivateGpsRunNotes,annotationHref:annotationEditor.editorLink(ref),origin:params.get('from')==='explore'?'explore':'',returnHref:knowledgeReturn.active(location.hash)?.recordFile?knowledgeReturn.active(location.hash).origin:'',isCurrent:()=>host.isConnected&&currentPage()==='result'&&new URLSearchParams(location.hash.split('?')[1]||'').get('report')==='1'});
   }else if(params.has('gps')){
    const v2id=params.get('gps');
    const saved=gpsV2Cache.ok?gpsV2Cache.records.find(r=>r.id===v2id):null;
    const host=app.querySelector('#activity-result');
    if(saved){
     resultExperience.mountResult(host,{}, {gpsSummary:saved,...resultKnowledgeOptions({sourceType:'GPS_V2',recordId:saved.id},location.hash),annotationLink:annotationEditor.editorLink({sourceType:'GPS_V2',recordId:saved.id}),showFatigue:params.get('view')==='fatigue',...resultPostHocOptions({sourceType:'GPS_V2',recordId:saved.id},host)});
     if(gpsNotesUi.recordId!==saved.id)Object.assign(gpsNotesUi,{recordId:saved.id,loaded:null,selectedId:null,draft:null,busy:false,notice:''});
     host.insertAdjacentHTML('afterend',gpsNoteScreen.renderGpsNotes(gpsNotesUi));
    }
    else host.innerHTML='<div class="gd-empty">指定されたGPS記録がありません。</div>';
   }else{
   const stored=manualRunStore.readManualRuns(onboardStorage);
   const recent=stored.ok?stored.records.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt))[0]||null:null;
   // An invalid explicit ID never silently displays a different run.
   const runId=params.has("record")?params.get("record"):selectedRunId||recent?.id||null;
   const found=manualRunStore.findManualRun(onboardStorage,runId);
   const record=found.ok?found.record:null;
   const resultHost=app.querySelector("#activity-result");
   const reflectionState=record?inquiryNotes.makeUi(onboardStorage):null;
   if(params.has("record")&&!record){
    // Explicit deleted/unknown IDs never fall through to another saved run.
    const message=found.ok
     ?"指定された保存済み走行記録が見つかりません。削除されたか、この端末に保存されていない可能性があります。"
     :found.reason||"保存済み走行記録を安全に読み取れません。元のデータを確認してください。";
    resultHost.innerHTML='<div class="gd-empty" role="status">'+esc(message)+' <a href="#/history">履歴へ戻る</a></div>';
   }else{
    resultExperience.mountResult(resultHost,record?.draft||{},record?{
     ...resultPostHocOptions({sourceType:'MANUAL',recordId:record.id},resultHost),
     ...resultKnowledgeOptions({sourceType:'MANUAL',recordId:record.id},params.has('record')?location.hash:'#/result?record='+encodeURIComponent(record.id)),
     annotationLink:annotationEditor.editorLink({sourceType:'MANUAL',recordId:record.id}),showFatigue:params.get('view')==='fatigue',
     saved:true,recordId:record.id,record,reportLanguage:settingsUi.display.language,openRunArticle:params.get("report")==="1",compareRecords:stored,questionNotes:reflectionState.notes,reflectionData:{readable:reflectionState.canSave,notes:reflectionState.notes,manualRuns:stored},compareId:params.has('compare')?params.get('compare'):undefined,showCompare:params.get('view')==='compare',
     onContinueQuestion:async (sourceNoteId,text,fromRunId)=>{
      const saved=await manualRunLock.withManualRunWriteLock(()=>
       questionContinuation.saveRunQuestionContinuation(onboardStorage,manualRunStore.readManualRuns(onboardStorage),
        {sourceNoteId,text,fromRunId,toRunId:record.id}));
      state.toast=saved.ok?'元の問いと今回の振り返りを関連づけて保存しました。':'振り返りを保存できません：'+saved.reason;
      if(saved.ok){
       location.hash=inquiryHref({sourceType:'MANUAL',recordId:record.id},isCurrentArticle(saved.note.topicId)?saved.note.topicId:null);
      }
      render();
     },
     onCorrectRof:async (phase,score,meta)=>{
      const updated=await manualRunLock.withManualRunWriteLock(()=>
       canonical.mutate(s=>manualRunStore.correctSavedRof(s,record.id,phase,score,meta)));
      state.toast=updated.ok?'疲労感と訂正履歴を保存しました。時系列の前後差は判定しません。':updated.reason;
      render();
     },
     onAssignGait:async gait=>{
      const changed=await manualRunLock.withManualRunWriteLock(()=>
        canonical.mutate(s=>manualRunStore.classifySavedManualRun(s,record.id,gait)));
      state.toast=changed.ok?'活動種別を保存しました。文献の適用範囲内で参考値を更新しました。':changed.reason;
      render();
     }
    }:{});
   }
   }
 }
 if(page==="dynamic-result"){
  const id=new URLSearchParams(location.hash.split("?")[1]||"").get("record");
  void gpsV2.readGpsV2Detail(id).then(saved=>{
   const currentId=new URLSearchParams(location.hash.split("?")[1]||"").get("record");
   if(currentPage()!=="dynamic-result"||id!==currentId)return;
   const host=app.querySelector("[data-gps-dynamic]");
   if(!host)return;
   if(!saved.ok){
    const en=settingsUi.display.language==='en';
    const message=saved.reason==='INVALID_ID'
     ?(en?'The requested GPS record ID is invalid.':'指定されたGPS記録の識別子が正しくありません。')
     :saved.reason==='動的結果の保存データを確認できません'
      ?(en?'Saved data for dynamic results could not be verified.':'動的結果の保存データを確認できません')
      :(en?'GPS storage could not be safely read. Existing records have not been changed.':saved.reason);
    host.innerHTML=`<section class="gd-return"><h1>${settingsUi.display.language==='en'?'Dynamic results':'動的結果'}</h1><p class="gd-empty" role="status">${esc(message)}</p><a href="#/history">${settingsUi.display.language==='en'?'Back to history':'履歴へ戻る'}</a><a href="#/record-start">${settingsUi.display.language==='en'?'Recording options':'記録方法へ'}</a></section>`;
    return;
   }
   dynamicPlayback=gpsDynamic.mountGpsDynamicResult(host,saved.summary,saved.detail);
  }).catch(()=>{
   const currentId=new URLSearchParams(location.hash.split("?")[1]||"").get("record");
   if(currentPage()!=="dynamic-result"||id!==currentId)return;
   const host=app.querySelector("[data-gps-dynamic]");
   if(host)host.innerHTML=`<section class="gd-return"><h1>${settingsUi.display.language==='en'?'Dynamic results':'動的結果'}</h1><p class="gd-empty" role="status">${settingsUi.display.language==='en'?'Dynamic results could not be loaded.':'動的結果を読み込めませんでした'}</p><a href="#/history">${settingsUi.display.language==='en'?'Back to history':'履歴へ戻る'}</a><a href="#/record-start">${settingsUi.display.language==='en'?'Recording options':'記録方法へ'}</a></section>`;
  });
 }
 if(page==="measurement"&&GPS_MEASUREMENT_ENABLED){
   measurementExperience.updateMeasurementDom(app.querySelector("[data-gps-live-page]"),ensureGps().state,ensureGps().elapsed());
 }
 if(page==="history"){
   const saved=manualRunStore.readManualRuns(onboardStorage);
   const restDays=restDayStore.readRestDays(onboardStorage);
   if(!restDays.ok){const alert=document.createElement('p');alert.setAttribute('role','alert');alert.className='toast-notice';alert.textContent=restDays.reason;app.querySelector('#activity-history')?.before(alert);}
   if(!saved.ok){
     const alert=document.createElement("p");
     alert.setAttribute("role","alert");alert.className="toast-notice";
     alert.textContent=saved.reason;
     app.querySelector("#activity-history")?.before(alert);
   }
   const gpsPanel=document.createElement('section');gpsPanel.className='gps-history-section';
   const gpsCount=gpsV2Cache.ok?gpsV2Cache.records.length:null;
   const gpsAttention=!gpsV2Cache.ok||Boolean(pendingGpsV2Backup);
   gpsPanel.innerHTML='<p class="gps-history-privacy">保存済みのGPS記録とデータ管理を確認できます。位置情報はこの端末内で扱います。</p>';
   if(!gpsV2Cache.ok)gpsPanel.insertAdjacentHTML("beforeend",`<p role="alert">${esc(gpsV2Cache.reason)}</p>`);
   // The common history now owns selection and navigation for both sources;
    // this disclosure is retained exclusively for GPS storage management.
    gpsPanel.insertAdjacentHTML('beforeend','<p class="gps-history-integrated">GPSの記録は上の履歴一覧に含まれます。ここではバックアップと保存容量を管理します。</p>');
   gpsPanel.insertAdjacentHTML('beforeend',`<div class="gps-history-backup"><h3>GPS記録のバックアップ</h3><p>位置情報を含む場合があり、ファイルは暗号化されません。保存場所に注意してください。</p><div class="gps-history-backup-actions"><button data-gps-v2-backup-export type="button">GPS記録を書き出す</button><label>GPS記録のバックアップを読み込む<input data-gps-v2-backup-file type="file" accept=".json,application/json"></label></div>${gpsV2BackupNotice?`<p role="status" class="gps-history-backup-notice">${esc(gpsV2BackupNotice)}</p>`:''}${pendingGpsV2Backup?`<div class="gps-history-backup-confirm"><p>${pendingGpsV2Backup.count}件（詳細保存 ${pendingGpsV2Backup.detailCount}件）を検証しました。</p><button data-gps-v2-backup-confirm type="button">GPS記録の復元を確定</button><button data-gps-v2-backup-cancel type="button">キャンセル</button></div>`:''}</div>`);
   gpsPanel.insertAdjacentHTML('beforeend',`<div class="gps-history-capacity"><h3>保存容量</h3><p>サイト全体（GPS以外の記録・キャッシュを含む）の概算です。保存容量に余裕があっても消去される場合があります。</p><div data-gps-capacity-status role="status">${gpsCapacity?(gpsCapacity.ok?(gpsCapacity.percent===null?'容量の割合は取得できません':`サイト全体の使用率 ${gpsCapacity.percent}%／使用 ${gpsCapacity.usageMiB} MiB・上限目安 ${gpsCapacity.quotaMiB} MiB`)+`。永続化：${gpsCapacity.persistent===true?'許可済み':gpsCapacity.persistent===false?'未許可':'確認できません'}。`+(gpsCapacity.warning?'容量不足に注意してください。バックアップを推奨します。':''):esc(gpsCapacity.reason)):'容量は未確認です'}</div><div class="gps-history-backup-actions"><button type="button" data-gps-capacity-check>容量を確認</button><button type="button" data-gps-persist-request>保存領域の永続化を依頼</button></div>${gpsCapacityNotice?`<p role="status" class="gps-history-capacity-notice">${esc(gpsCapacityNotice)}</p>`:''}<p>永続化はブラウザーが拒否する場合があり、端末故障・手動削除からは保護されません。</p>${gpsStorageHealth.sharedGithubPagesOrigin(location.href)?'<p class="gps-history-origin-warning">注意：GitHub Pagesのプロジェクトは同じオリジンの他アプリと保存領域を共有します。GPSデータを分離するには専用ドメイン等で独立したオリジンが必要です。</p>':''}</div>`);
   // Build nested disclosures with DOM nodes. Appending unmatched closing tags
   // through insertAdjacentHTML does NOT close elements across fragments.
   const manager=document.createElement('details');
   manager.className='gps-history-tools';manager.dataset.gpsHistoryTools='';
   manager.open=gpsHistoryManageExpanded||Boolean(pendingGpsV2Backup);
   manager.innerHTML='<summary><span class="gps-history-tools-label">バックアップ・保存容量</span><small>必要なときに開く</small></summary>';
   const managerContent=document.createElement('div');managerContent.className='gps-history-tools-content';
   gpsPanel.querySelectorAll('.gps-history-backup,.gps-history-capacity').forEach(node=>managerContent.append(node));
   manager.append(managerContent);gpsPanel.append(manager);
   const disclosure=document.createElement('details');
   disclosure.className='gps-history-disclosure';disclosure.dataset.gpsHistoryDisclosure='';
   disclosure.open=gpsHistoryExpanded||gpsAttention;
   disclosure.innerHTML='<summary><span class="gps-history-heading">GPS記録のデータ管理</span><span class="gps-history-count">'+
    (gpsCount===null?'確認できません':gpsCount+'件')+
    '</span><span class="gps-history-chevron" aria-hidden="true">⌄</span></summary>';
   const content=document.createElement('div');content.className='gps-history-content';
   while(gpsPanel.firstChild)content.append(gpsPanel.firstChild);
   disclosure.append(content);gpsPanel.append(disclosure);
   gpsPanel.querySelector('[data-gps-history-disclosure]')?.addEventListener('toggle',event=>{
     gpsHistoryExpanded=event.currentTarget.open;
   });
   gpsPanel.querySelector('[data-gps-history-tools]')?.addEventListener('toggle',event=>{
     gpsHistoryManageExpanded=event.currentTarget.open;
   });
   app.querySelector('#activity-history')?.after(gpsPanel);
   const historyNoteState=inquiryNotes.makeUi(onboardStorage);
   historyExperience.mountHistory(app.querySelector("#activity-history"),{
    readLaterReports:ref=>annotationEditor.inspectPostHocFields(ref),
    reflectionData:{readable:historyNoteState.canSave,notes:historyNoteState.notes,manualRuns:saved},reportLanguage:settingsUi.display.language,
    onOpenReflection:(id,sourceType)=>{if(sourceType==='MANUAL'&&manualRunStore.findManualRun(onboardStorage,id).record?.id===id){
      openFromHistory(inquiryHref({sourceType:'MANUAL',recordId:id})+'&memories=1',id,'reflection');
    }},
    records:[...manualRunStore.toHistoryRows(saved),...(restDays.ok?restDays.records:[]),...gpsSummariesToHistoryRows(gpsV2Cache)],
    connected:saved.ok&&restDays.ok,gpsReadFailed:!gpsV2Cache.ok,ui:historyUi,
    onDetailChange:visible=>{gpsPanel.hidden=visible;gpsPanel.style.display=visible?'none':'';},
    onOpen:(id,sourceType)=>{
      if(sourceType==='GPS_V2'&&gpsV2Cache.ok&&gpsV2Cache.records.some(r=>r.id===id)){
        openFromHistory('#/result?gps='+encodeURIComponent(id),id,'open');
      }else if(sourceType==='MANUAL'&&id.startsWith('run-v1-')){
        selectedRunId=id;openFromHistory('#/result?record='+encodeURIComponent(id),id,'open');
      }
    },
    onAnnotate:(id,sourceType)=>{
      if(sourceType==='GPS_V2'&&gpsV2Cache.ok&&gpsV2Cache.records.some(r=>r.id===id))
        openFromHistory(annotationEditor.editorLink({sourceType:'GPS_V2',recordId:id}),id,'annotate');
      else if(sourceType==='MANUAL'&&id.startsWith('run-v1-'))
        openFromHistory(annotationEditor.editorLink({sourceType:'MANUAL',recordId:id}),id,'annotate');
    },
    onDeleteGps:async id=>{
      if(!gpsV2Cache.ok||!gpsV2Cache.records.some(r=>r.id===id))return;
      if(!confirm('このGPS記録を削除しますか？'))return;
      const removed=await gpsV2.deleteGpsV2Run(id);
      gpsV2Cache=await gpsV2.readGpsV2Summaries();
      state.toast=removed.ok?'GPS記録を削除しました':removed.reason||'GPS記録を削除できませんでした';
      if(removed.ok&&historyUi.selectedId===id)historyUi.selectedId=null;
      render();
    }
   });

 }
 if(page==="condition"){
   restoreConditionDraft(previousDraft);
   const strip=app.querySelector("[data-cj-chart]");
   if(strip)strip.scrollLeft=conditionUi.scrollLeft===null?strip.scrollWidth:conditionUi.scrollLeft;
 }
 document.body.classList.toggle("app-dialog-open",Boolean(app.querySelector("[data-home-overlay],[data-gps-overlay],[data-gps-consent-overlay]")));
 if(page==="home"&&homeUi.conditionOpen)homeExperience.updateSleepForm(app.querySelector("[data-condition-form]"));
 if(page==="record-compare")gaitExperience.paintGait(app.querySelector("[data-g4-page]"),state.recordDraft);
 if(page==="record-environment")environmentExperience.paintEnvironment(app.querySelector("[data-e4-page]"),state.recordDraft,environmentUi);
  if(page==="record-reflection")bodyExperience.fitTextareas(app);
 if(page==="record-more"){
  for(const id of state.recordOpenSections){const el=app.querySelector('.record-extra-section[data-record-section="'+id+'"]');if(el)el.open=true}
 }
 if(page==="home"&&homeEditState.editing&&!homeEditState.preview){
  stopHomeDrag=dashboardDrag.bindHomeDashboardDrag(app.querySelector(".dashboard-custom-grid"),{
   onDrop:({sourceId,targetId,after})=>{
    if(!homeEditState.editing||!homeEditState.draft)return;
    const oldOrder=homeEditState.draft.order.join("|");
    const moved=dashboardPrefs.moveHomeDashboardWidget(homeEditState.draft,sourceId,targetId,after);
    if(moved.order.join("|")!==oldOrder){
      const y=window.scrollY;
      const previous=captureHomeRows(app);
      const saved=commitHomeLayout(moved);
      render();
      window.scrollTo(0,y);
      app.querySelector(`[data-home-dashboard-id="${sourceId}"] [data-home-drag-handle]`)?.focus({preventScroll:true});
      if(saved)animateHomeRows(app,previous);
    }
   }
  });
 }
 focusRenderedRoute=location.hash;
 focusRenderedInputs=focusInputSnapshot();
 if(!onboardingState.open&&page==="record"&&app.querySelector(".rv-manual"))operationGuide.used("home.record");
 if(!onboardingState.open&&page==="record-review"&&app.querySelector("[data-manual-run-save]:not(:disabled)")&&reviewDraft.checkManualRequiredFields(state.recordDraft).ok)operationGuide.used("record.review");
 if(page==="record"&&state.recordType==="run")recordExperience.paintRequiredFeedback(app,state.recordDraft,{attempted:!!state.guideReviewAttempted,english:settingsUi.display.language==='en'});
 operationGuide.afterRender();
}
  const refreshDataSettings=()=>{
    // Stable presentation IDs, never translated text. Restore only this settings view.
    const opened=new Set([...app.querySelectorAll('.s2-item[open][data-settings-item]')].map(node=>node.dataset.settingsItem));
    const controls=['data-dm-include-gps','data-dm-include-private','data-dm-private-restore-agree','data-dm-export','data-dm-file','data-dm-restore','data-dm-isolate'];
    const active=document.activeElement,focused=active?.closest('[data-settings-v2]')?controls.find(key=>active.hasAttribute(key)):null;
    const y=window.scrollY;
    render();
    app.querySelectorAll('.s2-item[data-settings-item]').forEach(node=>{if(opened.has(node.dataset.settingsItem))node.open=true;});
    if(focused){const next=app.querySelector('[data-settings-v2] ['+focused+']');if(next&&!next.disabled&&next.getClientRects().length)next.focus({preventScroll:true});}
    window.scrollTo(0,y);
  };
  const downloadDataFile=(text,kind='backup')=>{
    const blob=new Blob([text],{type:'application/json;charset=utf-8'});
    const url=URL.createObjectURL(blob),anchor=document.createElement("a");
    anchor.href=url;anchor.download=(kind==='orphan'?'隔離された補助回答-':'運動記録バックアップ-')+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(anchor);anchor.click();anchor.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  app.addEventListener("change",async(event)=>{
    const portable=event.target.closest('[data-dm-file]');
    if(portable){
      const file=portable.files?.[0];dataUi.pendingText="";dataUi.preview=null;dataUi.safetyCopy=false;dataUi.orphanBlocked=false;dataUi.orphanConsent=false;dataUi.privateRestoreAgree=false;
      if(file){
        if(file.size>dataManagement.PORTABLE_MAX_BYTES){dataUi.notice="80MB以内のJSONファイルを選択してください。";}
        else{
          try{
            const text=await file.text(),plan=gpsPrivatePortableFlow.isPrivateV3(text)?
              await gpsPrivatePortableFlow.preflightPrivatePortableRestore(onboardStorage,text):
              await dataManagement.preflightPortableRestore(onboardStorage,text);
            if(plan.ok){dataUi.pendingText=text;dataUi.preview=plan;dataUi.notice="ファイルを検証しました。対象の内容を確認してください。";}
            else{dataUi.notice=plan.reason;if(plan.code==='ORPHANED'){dataUi.pendingText=text;dataUi.orphanBlocked=true;}}
          }catch{dataUi.notice="バックアップファイルを安全に確認できませんでした。";}
        }
      }
      refreshDataSettings();return;
    }
    if(event.target.matches('[data-dm-include-gps]')){dataUi.includeGps=event.target.checked;if(!dataUi.includeGps)dataUi.includeGpsReflections=false;refreshDataSettings();return;}
     if(event.target.matches('[data-dm-include-private]')){dataUi.includeGpsReflections=dataUi.includeGps&&event.target.checked;refreshDataSettings();return;}
     if(event.target.matches('[data-dm-private-restore-agree]')){dataUi.privateRestoreAgree=event.target.checked;refreshDataSettings();return;}
    if(event.target.matches('[data-dm-orphan-consent]')){
       dataUi.orphanConsent=event.target.checked;
       const button=app.querySelector('[data-dm-isolate]');
       if(button)button.disabled=!dataUi.orphanConsent;
       return;
     }
     if(event.target.matches('[data-dm-safety]')){
      dataUi.safetyCopy=event.target.checked;
      const button=app.querySelector('[data-dm-restore]');
      if(button)button.disabled=!(dataUi.preview?.ok&&(!dataUi.preview.hasExisting||dataUi.safetyCopy)&&(!dataUi.preview.privateV3||dataUi.privateRestoreAgree));
      return;
    }
    if(event.target.matches('[data-dm-delete-agree]')){
      dataUi.deleteAgreed=event.target.checked;
      const button=app.querySelector('[data-dm-delete-confirm]');
      if(button)button.disabled=!(dataUi.deleteAgreed&&confirmedDeleteWord());
      return;
    }
     const v2BackupFile=event.target.closest('[data-gps-v2-backup-file]');
     if(v2BackupFile){
      const file=v2BackupFile.files?.[0];pendingGpsV2Backup=null;gpsV2BackupNotice='';
      if(!file){render();return;}
      if(file.size>50_000_000){gpsV2BackupNotice='バックアップは50MB以内にしてください';render();return;}
      try{
       const text=await file.text(),checked=gpsV2.inspectGpsV2Backup(text);
       if(!checked.ok)gpsV2BackupNotice=checked.reason;
       else{pendingGpsV2Backup={text,count:checked.count,detailCount:checked.detailCount};gpsV2BackupNotice='検証が完了しました。復元する場合は確定してください。';}
      }catch{gpsV2BackupNotice='バックアップを読み取れませんでした';}
      render();return;
     }
    if(event.target.matches('[data-gps-flag-note]')){
      ensureGps().setFlagNote(event.target.dataset.gpsFlagNote,event.target.value);return;
    }
    if(event.target.matches('[data-gps-keep-awake]')){ensureGps().setKeepScreenAwake(!!event.target.checked);return;}
    if(event.target.matches('[data-gps-activity]')){if(event.target.type==='radio'&&!event.target.checked)return;const gps=ensureGps(),value=event.target.value;gps.setActivity(value);const y=window.scrollY,innerY=app.querySelector('.main-content')?.scrollTop||0;render();window.scrollTo(0,y);const pane=app.querySelector('.main-content');if(pane)pane.scrollTop=innerY;app.querySelector('[data-gps-activity]:checked')?.focus({preventScroll:true});return;}
    if(event.target.matches('[data-gps-goal-mode]')){if(event.target.type==='radio'&&!event.target.checked)return;const gps=ensureGps(),value=event.target.value;gps.setGoalMode(value);const y=window.scrollY,innerY=app.querySelector('.main-content')?.scrollTop||0;render();window.scrollTo(0,y);const pane=app.querySelector('.main-content');if(pane)pane.scrollTop=innerY;app.querySelector('[data-gps-goal-mode]:checked')?.focus({preventScroll:true});return;}
    if(event.target.matches('[data-gps-goal-value]')){const gps=ensureGps();gps.setGoalValue(event.target.value);measurementExperience.updateGpsGoalControls(app.querySelector('[data-gps-live-page]'),gps.state);return;}
    if(event.target.matches("[data-onboard-purpose]"))onboardingState.purpose=event.target.value;
    if(event.target.matches("[data-cj-daily-date]")){
      conditionUi.dailySelected=event.target.value;
      const y=window.scrollY;render();window.scrollTo(0,y);app.querySelector("[data-cj-daily-date]")?.focus({preventScroll:true});return;
    }
    if(event.target.matches("[data-cj-method],[data-cj-focus]")){
      if(event.target.matches("[data-cj-method]"))conditionUi.method=event.target.value;
      else conditionUi.focus=event.target.value;
      conditionUi.selected="";conditionUi.scrollLeft=null;
      const y=window.scrollY,selector=event.target.matches("[data-cj-method]")?"[data-cj-method]":"[data-cj-focus]";render();window.scrollTo(0,y);app.querySelector(selector)?.focus({preventScroll:true});return;
    }
    if(event.target.matches("[data-interpret-date]")){
      lifeCompareUi[event.target.dataset.interpretDate]=event.target.value;
      const y=window.scrollY;render();window.scrollTo(0,y);
    }
  });
  const reportSettingsNotice=(message)=>{
    settingsUi.notice=message;
    const page=app.querySelector('[data-settings-v2]');if(!page)return;
    let notice=page.querySelector('.s2-notice');
    if(!notice){notice=document.createElement('p');notice.className='s2-notice';notice.setAttribute('role','status');page.querySelector('.s2-heading')?.after(notice)}
    notice.textContent=message;
  };
  // Native modal keeps selection and destructive management mutually exclusive.
  function filterCourseDialog(dialog,query){
    const q=String(query).normalize('NFKC').toLocaleLowerCase().trim();let count=0;
    dialog.querySelectorAll('[data-course-row]').forEach(row=>{
      const name=row.querySelector('.rv-course-row-copy [data-user-authored]')?.textContent||'';
      row.hidden=!!q&&!name.normalize('NFKC').toLocaleLowerCase().includes(q);
      if(!row.hidden)count++;
    });
    dialog.querySelector('[data-course-visible-count]').textContent=String(count);
    dialog.querySelector('[data-course-no-match]').hidden=count!==0;
  }
  function showCourseDialog(mode,{query='',scroll=0,focus='heading',focusId=''}={}){
    if(!['pick','manage'].includes(mode))return;
    const dialog=app.querySelector('[data-course-dialog="'+mode+'"]');
    if(!dialog||!dialog.isConnected||dialog.open||app.querySelector('[data-course-dialog][open]'))return;
    const input=dialog.querySelector('[data-course-search]');
    input.value=query;filterCourseDialog(dialog,query);
    dialog.oncancel=e=>{e.preventDefault();closeCourseDialog(dialog);};
    dialog.onkeydown=e=>{if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();closeCourseDialog(dialog);}};
    dialog.showModal();
    dialog.querySelector('[data-course-scroll]').scrollTop=scroll;
    const heading=dialog.querySelector('.rv-library-head h2');
    const target=focus==='confirm'?dialog.querySelector('[data-course-cancel-delete]'):focus==='cancelled'?[...dialog.querySelectorAll('[data-course-delete]')].find(b=>b.dataset.courseDelete===focusId&&!b.closest('[hidden]')):heading;
    // Default to cancel so repeated Enter cannot approve deletion.
    (target||heading).focus({preventScroll:true});
    if(focus==='confirm'&&target){
      // Scroll both actions into view, even when the destructive label wraps to another line.
      const other=dialog.querySelector('[data-course-confirm-delete]');
      const lower=other&&other.getBoundingClientRect().bottom>target.getBoundingClientRect().bottom?other:target;
      lower.scrollIntoView({block:'nearest',behavior:'instant'});
    }else target?.scrollIntoView({block:'nearest'});
  }
  function closeCourseDialog(dialog){
    if(!dialog?.open)return;
    const mode=dialog.dataset.courseDialog,wasPending=!!state.recordCourseUi.pendingDelete,y=window.scrollY;
    state.recordCourseUi.pendingDelete='';dialog.close();
    if(wasPending){render();window.scrollTo(0,y);}
    app.querySelector('[data-course-open="'+mode+'"]')?.focus({preventScroll:true});
  }
  function showDraftCourseName(value){
    const name=app.querySelector('[data-rv-summary-name]');
    if(!name)return;
    name.toggleAttribute('data-user-authored',value!=='');
    name.textContent=value||(settingsUi.display.language==='en'?'Not Entered':'未入力');
  }
  app.addEventListener("focusin",event=>{if(event.target.matches("input,textarea,select"))operationGuide.quiet();});
  app.addEventListener('focusout',event=>{if(currentPage()==='record'&&state.recordType==='run'&&event.target.matches('.rv-manual [data-draft="distance"],.rv-manual [data-draft="minutes"]')&&!event.relatedTarget?.closest?.('button,a[href]')){recordExperience.paintRequiredFeedback(app,state.recordDraft,{attempted:!!state.guideReviewAttempted,english:settingsUi.display.language==='en'});operationGuide.afterRender();}});
  app.addEventListener("input",event=>{
    if(event.target.matches("[data-cj-note]")){
      conditionUi.notice="";
      app.querySelector(".cj-screen .cj-message")?.remove();
    }
  });
  app.addEventListener("input",(event)=>{
    if(event.target.matches('[data-course-search]')){
      const dialog=event.target.closest('[data-course-dialog][open]');if(dialog)filterCourseDialog(dialog,event.target.value);return;
    }
    if(event.target.matches('[data-dm-delete-word]')){
      dataUi.deleteWord=event.target.value;
      const button=app.querySelector('[data-dm-delete-confirm]');
      if(button)button.disabled=!(dataUi.deleteAgreed&&confirmedDeleteWord());
      return;
    }
    if(event.target.matches('[data-gps-goal-value]')){const gps=ensureGps();gps.setGoalValue(event.target.value);measurementExperience.updateGpsGoalControls(app.querySelector('[data-gps-live-page]'),gps.state);return;}
    const target=event.target,ui=state.recordCourseUi,d=state.recordDraft;
    if(target.matches('.hx-time-control input[type=time]')){
      const visual=target.closest('.hx-time-control')?.querySelector('[data-time-display]');
      if(visual)visual.textContent=target.value||"時刻を選択";
    }
    const sleepForm=target.closest("[data-condition-form]");
    if(sleepForm&&(target.matches('[name="bedTime"],[name="wakeTime"],[name="durationHours"],[name="durationMinutes"],[name="bedDayRule"]'))){
      homeExperience.updateSleepForm(sleepForm);
      return;
    }
    if(target.matches(".rl-date-control input[type=date]")){
      const visual=target.closest(".rl-date-control")?.querySelector("[data-date-display]");
      if(visual)visual.textContent=/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(target.value)?target.value.replaceAll("-","/"):"日付を選択";
    }
    if(target.matches("[data-rv-slope-number],[data-rv-slope-range]")){
      const key=ui.slope==="down"?"downPercent":"upPercent",other=key==="upPercent"?"downPercent":"upPercent";
      const cap=100-(d[other]===""?0:Number(d[other]));
      if(target.value==="")d[key]="";
      else if(Number.isFinite(Number(target.value)))d[key]=String(Math.max(0,Math.min(cap,Math.round(Number(target.value)))));
      ui.notice="";
      const oldError=app.querySelector(".rv-error");if(oldError)oldError.remove();
      if(target.value!==d[key])target.value=d[key];
      const direct=app.querySelector("[data-rv-slope-number]"),slide=app.querySelector("[data-rv-slope-range]");
      if(direct&&direct!==target)direct.value=d[key];if(slide&&slide!==target)slide.value=d[key]===""?0:d[key];
      for(const [k,v] of [["up",d.upPercent],["down",d.downPercent],["flat",recordExperience.derivedFlat(d)]]){
        const el=app.querySelector('[data-rv-slope-tile="'+k+'"] b');if(el)el.textContent=v===null||v===""?"—":v+"%";
      }
      const sumSlope=app.querySelector("[data-rv-summary-slope]");if(sumSlope)sumSlope.textContent=recordExperience.courseSummary(d,ui).slope;
      const barUp=app.querySelector(".rv-mix-up"),barDown=app.querySelector(".rv-mix-down");
      if(barUp)barUp.style.width=(d.upPercent===""?0:Number(d.upPercent))+"%";
      if(barDown)barDown.style.width=(d.downPercent===""?0:Number(d.downPercent))+"%";
      return;
    }
    if(target.matches("[data-rv-surface-range],[data-rv-surface-value]")){
      const k=target.dataset.rvSurfaceRange||target.dataset.rvSurfaceValue;
      if(!ui.surfaceSelected.includes(k))return;
      const before=recordExperience.surfaceShareState(d,ui);
      const value=target.value;
      d['surface'+k]=value===""?"":String(Math.max(0,Math.min(before.max,Math.round(Number(value)))));
      ui.notice="";
      const oldError=app.querySelector('.rv-error');if(oldError)oldError.remove();
      if(target.value!==d['surface'+k])target.value=d['surface'+k];
      const direct=app.querySelector('[data-rv-surface-value="'+k+'"]');
      const slide=app.querySelector('[data-rv-surface-range="'+k+'"]');
      if(direct&&direct!==target)direct.value=d['surface'+k];
      if(slide&&slide!==target)slide.value=d['surface'+k]||0;
      const stateNow=recordExperience.surfaceShareState(d,ui);
      const label=stateNow.share(k)===null?'—':stateNow.share(k)+'%';
      const tile=app.querySelector('[data-rv-surface-tile-value="'+k+'"]');
      const pick=app.querySelector('[data-rv-surface-pick-value="'+k+'"]');
      const bar=app.querySelector('[data-rv-surface-bar="'+k+'"]');
      if(tile)tile.textContent=label;if(pick)pick.textContent=label;
      if(bar)bar.style.width=(stateNow.share(k)??0)+'%';
      const total=app.querySelector('[data-rv-surface-total]');
      const warn=app.querySelector('[data-rv-surface-warning]');
      if(total){total.textContent='合計 '+stateNow.total+'% / 100%';total.className=stateNow.valid?'rv-ok':'rv-invalid';}
      if(warn){warn.textContent=stateNow.valid?'割合の合計は100%です。':'選択した路面の割合を合計100%にしてください。';warn.className='rv-hint '+(stateNow.valid?'rv-ok':'rv-invalid');}
      const summary=app.querySelector('[data-rv-summary-surface]');
      if(summary)summary.textContent=recordExperience.courseSummary(d,ui).surface;
      return;
    }
    if(event.target.matches('[data-gps-surface]')&&currentPage()==='gps-review'&&ensureGps().state.phase==='finished'){
      const surface=event.target.value;
      if(surface==='UNKNOWN'||reviewDraft.surfaceKeys.includes(surface))gpsSelfReport.surface=surface;
      return;
    }
    if(event.target.matches('[data-gps-note]')&&currentPage()==='gps-review'&&ensureGps().state.phase==='finished'){
      gpsSelfReport.memo=event.target.value.slice(0,500);return;
    }
    if(event.target.matches("[data-draft]")){
      const draftKey=event.target.dataset.draft;
      if(draftKey==='environmentNote'&&event.target.closest('[data-e4-page]')){environmentUi.notice='';environmentExperience.editEnvironmentText(state.recordDraft,environmentUi,event.target.value);}
      else if(draftKey==='bodyObservation'&&event.target.closest('[data-cx-page]')){bodyUi.notice='';bodyExperience.editBodyNoteText(state.recordDraft,bodyUi,event.target.value);}
      else state.recordDraft[draftKey]=event.target.value;
      if(draftKey==='courseName')showDraftCourseName(event.target.value);
       if(event.target.closest('.rv-manual')&&['distance','minutes'].includes(event.target.dataset.draft)){
         const validation=reviewDraft.checkManualRequiredFields(state.recordDraft);
         if(validation.ok&&state.recordType==='run')operationGuide.used('record.required');
         recordExperience.paintRequiredFeedback(app,state.recordDraft,{attempted:!!state.guideReviewAttempted,english:settingsUi.display.language==='en',editing:draftKey==='distance'?'distance':'time'});
         operationGuide.afterRender();
       }
      if(event.target.closest('.rv-course')&&/^sectionShare[0-4]$/.test(event.target.dataset.draft)){
        const result=recordExperience.sectionShareProgress(state.recordDraft,ui);
        const progress=app.querySelector('[data-rv-section-progress]');
        if(progress){if(progress.hasAttribute('data-rv-r7-progress'))progress.innerHTML=recordExperience.sectionShareProgressMarkup(result);else progress.textContent=result.text;progress.classList.toggle('is-complete',result.complete);}
        const rowLabel=event.target.closest('.rv-section-row')?.querySelector('.rv-section-row-head small');
        if(rowLabel)rowLabel.textContent=event.target.value.trim()?'割合 '+event.target.value+'%':'割合 未入力';
      }
      if(event.target.closest("[data-g4-page]"))gaitExperience.paintGait(app.querySelector("[data-g4-page]"),state.recordDraft);
      if(event.target.closest("[data-e4-page]")){environmentExperience.paintEnvironment(app.querySelector("[data-e4-page]"),state.recordDraft,environmentUi);}
      if(event.target.closest("[data-cx-page]")){
        const k=event.target.dataset.draft;
        const count=app.querySelector(`[data-counter="${k}"]`);
        if(k==='bodyObservation')bodyExperience.paintBodyNoteSelection(app,state.recordDraft,bodyUi);
        else if(count)count.textContent=`${String(state.recordDraft[k]??'').length}/${k==='shoeName'?100:500}`;
        bodyExperience.fitTextareas(app);
      }
    }
    if(event.target.matches("[data-onboard-nickname]"))onboardingState.nickname=event.target.value;
    if(event.target.matches("[data-onboard-height]"))onboardingState.heightCm=event.target.value;
    if(event.target.matches("[data-onboard-weight]"))onboardingState.weightKg=event.target.value;
    if(event.target.matches("[data-rof-v4-range]")){
      const ui=getRofUi(),d=getRofData();
      rofExperience.setRofScore(ui,d,event.target.value);
      if(gpsRofActive())syncGpsRofCapture(ui.phase);
      rofExperience.reflectRofPage(app,d,ui);
      return;
    }
  });
  app.addEventListener("change",(event)=>{
    if(event.target.matches('[data-gps-save-route]')){
      if(currentPage()==='gps-review'&&ensureGps().state.phase==='finished'){
        gpsSelfReport.saveRoute=event.target.checked;
        const status=app.querySelector('[data-route-consent-status]');
        if(status)status.textContent=gpsSelfReport.saveRoute
         ?'本人が選択：位置・速度・フラッグを端末に保存':'保存しない（初期設定）';
      }
      return;
    }
    if(event.target.matches("[data-onboard-terms],[data-onboard-privacy]")){
      if(event.target.hasAttribute("data-onboard-terms"))onboardingState.termsAccepted=event.target.checked;
      else onboardingState.privacyConfirmed=event.target.checked;
      const advance=app.querySelector("[data-onboard-next]");if(advance)advance.disabled=!(onboardingState.termsAccepted&&onboardingState.privacyConfirmed);
      return;
    }
    if(event.target.matches('[data-condition-form] [name="dailyChoices"]')){
      const target=event.target,exclusive=['none','unsure'];
      if(target.checked)for(const input of target.form.querySelectorAll('[name="dailyChoices"]'))if(input!==target&&(exclusive.includes(target.value)||exclusive.includes(input.value)))input.checked=false;
      return;
    }
    if(event.target.matches('[data-condition-form] [name="date"]')){
      if(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(event.target.value)){
        homeUi.conditionDate=event.target.value;homeUi.deletePendingDate=null;render();
      }
      return;
    }
    if(event.target.matches('[data-condition-form] [name="bedDayRule"]')){
      homeExperience.updateSleepForm(event.target.closest("[data-condition-form]"));
      return;
    }
    if(event.target.matches('[data-rof-run-start],[data-rof-run-end],[data-rof-end-day-rule]')){
      const dayRule=app.querySelector('[data-rof-end-day-rule]:checked')?.value||'auto';
      const isDayRule=event.target.matches('[data-rof-end-day-rule]');
      const phase=event.target.matches('[data-rof-run-start]')?'start':'end';
      const value=isDayRule?app.querySelector('[data-rof-run-end]')?.value||'':event.target.value;
      const ok=rofExperience.setExerciseClockTime(state.recordDraft,phase,value,dayRule);
      if(!ok){
        state.toast='入力した終了時刻が開始時刻より前です。終了日を翌日にするか、時刻を確認してください。';
        rofUi.metaOpen=true;const y=window.scrollY;render();window.scrollTo(0,y);return;
      }
      if(isDayRule){
        rofUi.metaOpen=true;
        const y=window.scrollY;render();window.scrollTo(0,y);return;
      }
      const output=app.querySelector('[data-rof-time-display="'+phase+'"]');
      if(output)output.textContent=value||'時刻を選択';
      const day=app.querySelector('.rv4-end-day-caption');
      const computed=state.recordDraft.exerciseTimingDraft;
      if(day){
        const show=!!computed?.endedLocal;
        day.hidden=!show;
        if(show)day.textContent='終了日：'+computed.endedLocal.slice(0,10).replaceAll('-','/')+
          (computed.endDayOffset?'（翌日）':'（当日）');
        else day.textContent='';
      }
      return;
    }
    if(event.target.matches("[data-rof-v4-timing]")){
     rofExperience.setRofTiming(state.recordDraft,rofUi.phase,event.target.value);
     rofUi.metaOpen=!!app.querySelector('.rv4-optional-meta')?.open;
     const y=window.scrollY;render();window.scrollTo(0,y);return;
    }
    if(event.target.matches("[data-rof-v4-declared]")){
     rofExperience.setRofTiming(state.recordDraft,rofUi.phase,'RECALLED',event.target.value);
     rofUi.metaOpen=!!app.querySelector('.rv4-optional-meta')?.open;
     const y=window.scrollY;render();window.scrollTo(0,y);return;
    }
    if(!event.target.matches("[data-draft]"))return;
    const key=event.target.dataset.draft,value=event.target.value;
    // The visible editor omits the managed selection line. Commit its free text
    // with the same contract as the input event; never overwrite the raw note.
    if(key==='environmentNote'&&event.target.closest('[data-e4-page]')){environmentExperience.editEnvironmentText(state.recordDraft,environmentUi,value);return;}
    if(key==='bodyObservation'&&event.target.closest('[data-cx-page]')){bodyExperience.editBodyNoteText(state.recordDraft,bodyUi,value);return;}
    state.recordDraft[key]=value;
    if(key==='courseName')showDraftCourseName(value);
    if(key==='date'&&state.recordDraft.exerciseTimingDraft){
      const old=state.recordDraft.exerciseTimingDraft;
      const start=String(old.startedLocal||'').slice(11),end=String(old.endedLocal||'').slice(11);
      const result=rofExperience.resolveExerciseTimes(value,start,end,old.endDayRule||'auto');
      if(result.ok)state.recordDraft.exerciseTimingDraft={...old,...result};
    }
    const container=event.target.closest(".record-editor, .record-v3");
    if(!container||!["gradeMode","surfaceMode","runningFormat"].includes(key))return;
    const attr=key==="gradeMode"?"data-grade-submode":key==="surfaceMode"?"data-surface-submode":"data-running-format";
    container.querySelectorAll("["+attr+"]").forEach(node=>node.hidden=node.getAttribute(attr)!==value);
  });
  app.addEventListener("submit",(event)=>{
    const profileForm=event.target.closest('[data-settings-profile-form]');
    if(profileForm){
      event.preventDefault();
      const fields=Object.fromEntries(new FormData(profileForm).entries());
      const stored=settingsExperience.saveProfile(onboardStorage,fields,settingsUi.profileSnapshot);
      if(stored.ok){settingsUi.profile=stored.value;settingsUi.profileSnapshot=stored.raw;onboardingState.nickname=stored.value.nickname;onboardingState.purpose=stored.value.purpose;onboardingState.heightCm=String(stored.value.heightCm??'');onboardingState.weightKg=String(stored.value.weightKg??'');reportSettingsNotice('プロフィールをこの端末に保存しました。');}
      else reportSettingsNotice(stored.message);
      return;
    }
    const form=event.target.closest("[data-condition-form]");
    if(!form)return;
    event.preventDefault();
    const fields=new FormData(form);
    const result=homeExperience.conditionEntryFromForm({
      date:String(fields.get("date")||""),feeling:String(fields.get("feeling")||""),
      memo:String(fields.get("memo")||""),sleepMode:String(fields.get("sleepMode")||""),
      bedTime:String(fields.get("bedTime")||""),wakeTime:String(fields.get("wakeTime")||""),
      bedDayRule:String(fields.get("bedDayRule")||"auto"),
      durationHours:String(fields.get("durationHours")??""),durationMinutes:String(fields.get("durationMinutes")??""),
      dailyChoices:fields.getAll("dailyChoices")
    });
    const saved=result.ok?homeExperience.saveCondition(homePreferenceStorage,result.entry):result;
    if(!saved.ok){
      const msg=form.querySelector("[data-sleep-error]");
      if(msg){msg.hidden=false;msg.textContent=saved.reason;}return;
    }
    homeEditState.notice="生活記録を保存しました";
    homeUi.conditionOpen=false;homeUi.deletePendingDate=null;
    render();app.querySelector("[data-condition-open]")?.focus({preventScroll:true});
  });
  // Native focus scrolling is not consistent across engines after a viewport
  // resize. Keep only the review controls clear of the measured fixed nav.
  // Never change the selected control, draft, validation or save state.
  // A pointer press (including a synthesized mouse press after touch) can
  // focus a button before click dispatch. Scrolling during that sequence can
  // move the target out from under the pointer and cancel the save/retry.
  // The record-type switch owns its horizontal gesture; global navigation remains tap-only.
  function selectRecordType(value,from){
    if(!['run','rest'].includes(value)||state.recordType===value)return;
    const previous=from??(state.recordType==='rest'?1:0),y=window.scrollY,focused=document.activeElement?.matches?.('[data-record-type]');
    state.recordType=value;state.guideReviewAttempted=false;render();window.scrollTo(0,y);
    const row=app.querySelector('[data-record-type-slider]');
    if(row&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('rl-reduce-motion')){
      row.style.setProperty('--record-slide',String(previous));row.getBoundingClientRect();
      row.style.setProperty('--record-slide',value==='rest'?'1':'0');
    }
    if(focused)row?.querySelector(`[data-record-type="${value}"]`)?.focus({preventScroll:true});
  }
  let recordSlide=null,recordSlideClickBlockedUntil=0;
  app.addEventListener('pointerdown',event=>{
    const row=event.target.closest('[data-record-type-slider]'),item=event.target.closest('[data-record-type]');
    if(!row||!item||!event.isPrimary||event.button!==0)return;
    recordSlideClickBlockedUntil=0;
    recordSlide={row,target:item.dataset.recordType,id:event.pointerId,x:event.clientX,y:event.clientY,base:state.recordType==='rest'?1:0,drag:false};
  });
  window.addEventListener('pointermove',event=>{
    const g=recordSlide;if(!g||g.id!==event.pointerId)return;
    if(!g.row.isConnected){recordSlide=null;return;}
    const dx=event.clientX-g.x,dy=event.clientY-g.y;
    if(!g.drag){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){recordSlide=null;return;}if(Math.abs(dx)<10||Math.abs(dx)<=Math.abs(dy))return;g.drag=true;g.row.dataset.dragging='true';try{g.row.setPointerCapture(event.pointerId)}catch{}}
    if(event.cancelable)event.preventDefault();
    g.position=Math.max(0,Math.min(1,g.base+dx/Math.max(1,g.row.clientWidth/2)));
    g.row.style.setProperty('--record-slide',String(g.position));
  },{passive:false});
  function endRecordSlide(event,cancel=false){
    const g=recordSlide;if(!g||g.id!==event.pointerId)return;recordSlide=null;
    if(!g.drag){
      if(!cancel&&g.row.isConnected&&Math.abs(event.clientX-g.x)<10&&Math.abs(event.clientY-g.y)<10){
        recordSlideClickBlockedUntil=performance.now()+350;selectRecordType(g.target);
      }
      return;
    }
    recordSlideClickBlockedUntil=performance.now()+350;
    try{if(g.row.hasPointerCapture(event.pointerId))g.row.releasePointerCapture(event.pointerId)}catch{}
    if(event.cancelable)event.preventDefault();delete g.row.dataset.dragging;
    const delta=event.clientX-g.x,selected=cancel?g.base:Math.abs(delta)>=24?(delta>0?1:0):g.base;
    if(selected!==g.base)selectRecordType(selected?'rest':'run',g.position??g.base);
    else g.row.style.setProperty('--record-slide',String(g.base));
  }
  window.addEventListener('pointerup',e=>endRecordSlide(e));
  window.addEventListener('pointercancel',e=>endRecordSlide(e,true));
  const reviewPointers=new Set();
  let reviewMousePressed=false,reviewFocusEpoch=0;
  const reviewPointerBusy=()=>reviewPointers.size>0||reviewMousePressed;
  window.addEventListener('pointerdown',event=>{
    reviewPointers.add(event.pointerId);reviewFocusEpoch++;
  },true);
  const releaseReviewPointer=event=>reviewPointers.delete(event.pointerId);
  window.addEventListener('pointerup',releaseReviewPointer,true);
  window.addEventListener('pointercancel',releaseReviewPointer,true);
  window.addEventListener('mousedown',()=>{reviewMousePressed=true;reviewFocusEpoch++;},true);
  window.addEventListener('mouseup',()=>{reviewMousePressed=false;},true);
  window.addEventListener('blur',()=>{reviewPointers.clear();reviewMousePressed=false;reviewFocusEpoch++;});
  function focusSaveFailure(){
    const notice=app.querySelector('[data-save-failure]');
    if(!notice)return;
    notice.tabIndex=-1;
    notice.focus({preventScroll:true});
    notice.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function keepReviewControlVisible(target){
    if(reviewPointerBusy()||currentPage()!=='record-review'||!target?.isConnected||document.activeElement!==target||
       !matchMedia('(max-width:800px)').matches)return;
    const nav=app.querySelector('.mobile-nav');
    if(!nav||getComputedStyle(nav).position!=='fixed')return;
    const r=target.getBoundingClientRect(),n=nav.getBoundingClientRect();
    if(r.height<=0||n.height<=0)return;
    const top=8,bottom=Math.min(innerHeight,n.top)-8;
    if(bottom<=top)return;
    const delta=r.height>bottom-top||r.top<top?r.top-top:r.bottom>bottom?r.bottom-bottom:0;
    if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
  }
  app.addEventListener('focusin',event=>{
    const target=event.target;
    if(reviewPointerBusy()||!target?.matches?.('.rr-page [data-review-jump-scope],.rr-page [data-manual-run-save],.rr-page [data-rest-day-save]'))return;
    const epoch=reviewFocusEpoch;
    const correct=()=>{if(epoch===reviewFocusEpoch)keepReviewControlVisible(target);};
    correct();
    // Native focus scrolling may finish later. A new pointer press invalidates
    // all scheduled corrections, even if released before the next frame.
    requestAnimationFrame(()=>{
      correct();
      requestAnimationFrame(correct);
    });
  });
  app.addEventListener("click",async(event)=>{
    const activityHelp=event.target.closest('[data-activity-knowledge]');
    if(activityHelp&&app.contains(activityHelp)){
     if(onboardingState.open||!(currentPage()==='record'||(currentPage()==='measurement'&&gpsController?.state.phase==='ready')))return;
     openKnowledge(activityLesson);return;
    }
    const noteAction=event.target.closest('[data-gps-n-open],[data-gps-n-select],[data-gps-n-new],[data-gps-n-save],[data-gps-n-delete],[data-gps-n-close]');
    if(noteAction){
     const panel=noteAction.closest('[data-gps-reflect-id]'),id=panel?.dataset.gpsReflectId;
     const params=new URLSearchParams(location.hash.split('?')[1]||'');
     if(!panel||currentPage()!=='result'||params.get('gps')!==id||
        !gpsV2Cache.ok||!gpsV2Cache.records.some(x=>x.id===id)||gpsNotesUi.busy)return;
     const refresh=()=>{const active=app.querySelector('[data-gps-reflect-id]');if(active?.dataset.gpsReflectId===id)active.outerHTML=gpsNoteScreen.renderGpsNotes(gpsNotesUi);};
     if(noteAction.matches('[data-gps-n-close]')){
      Object.assign(gpsNotesUi,{loaded:null,selectedId:null,draft:null,notice:''});refresh();return;
     }
     if(noteAction.matches('[data-gps-n-new]')){
      Object.assign(gpsNotesUi,{selectedId:null,draft:'',notice:''});refresh();return;
     }
     if(noteAction.matches('[data-gps-n-select]')){
      const note=gpsNotesUi.loaded?.notes?.find(n=>n.noteId===noteAction.dataset.gpsNSelect&&!n.topicId);
      if(!note)return;
      Object.assign(gpsNotesUi,{selectedId:note.noteId,draft:note.text,notice:''});refresh();return;
     }
     if(noteAction.matches('[data-gps-n-open]')){
      gpsNotesUi.busy=true;gpsNotesUi.notice='読み取り中です。';refresh();
      const loaded=await gpsNoteScreen.readPrivateGpsRunNotes(id);
      if(gpsNotesUi.recordId!==id||currentPage()!=='result')return;
      Object.assign(gpsNotesUi,{loaded,busy:false,selectedId:null,draft:null,notice:loaded.ok?'記述を読み込みました。':loaded.reason});
      refresh();return;
     }
     if(!gpsNotesUi.loaded?.ok)return;
     const chosen=gpsNotesUi.loaded.notes.find(n=>n.noteId===gpsNotesUi.selectedId&&!n.topicId);
     const remove=noteAction.matches('[data-gps-n-delete]');
     if(remove&&!chosen)return;
     if(remove&&!window.confirm('現在の本文を完全に削除します。取り消せません。削除しますか？'))return;
     const guid=globalThis.crypto?.randomUUID?.();
     if(!guid){gpsNotesUi.notice='保存に必要な準備ができません。保存は行っていません';refresh();return;}
     const draft=panel.querySelector('[data-gps-n-text]')?.value??'';
     const action=remove?'DELETE':chosen?'EDIT':'CREATE';
     const noteId=chosen?.noteId||'gps-refnote-'+guid;
     gpsNotesUi.busy=true;gpsNotesUi.draft=draft;gpsNotesUi.notice='保存中です。';refresh();
     const result=await gpsV2.commitGpsV2ReflectionChange({
      action,recordRef:{sourceType:'GPS_V2',recordId:id},noteId,
      requestId:'gps-refrequest-'+globalThis.crypto.randomUUID(),
      expectedRevision:chosen?.revision??0,
      expectedLastEventId:chosen?.lastEventId??null,
      ...(remove?{}:{text:draft})
     });
     if(gpsNotesUi.recordId!==id||currentPage()!=='result')return;
     if(result.ok){
      const loaded=await gpsNoteScreen.readPrivateGpsRunNotes(id);
      Object.assign(gpsNotesUi,{loaded,busy:false,selectedId:remove?null:noteId,draft:null,
       notice:loaded.ok?(remove?'本文を削除しました。':'自由記述を保存しました。'):loaded.reason});
     }else Object.assign(gpsNotesUi,{busy:false,notice:'保存できません：'+(result.reason||result.code)});
     refresh();return;
    }

    const dataAction=event.target.closest('[data-dm-export],[data-dm-isolate],[data-dm-restore],[data-dm-delete-confirm]');
    if(dataAction){
      if(dataUi.busy)return;
      dataUi.busy=true;
      try{
        if(dataAction.hasAttribute('data-dm-export')){
          const result=await manualRunLock.withManualRunWriteLock(()=>canonical.snapshotTask(nativeStorage,s=>
            dataUi.includeGpsReflections&&dataUi.includeGps?gpsPrivatePortableFlow.exportPrivatePortableV3(s):
            dataManagement.exportPortableBackup(s,{includeGps:dataUi.includeGps})));
          if(!result.ok)dataUi.notice=result.reason;
          else{
            try{downloadDataFile(result.text);dataUi.notice="ファイルの保存を開始しました。端末のダウンロード先を確認してください。";}
            catch{dataUi.notice="ファイルを保存できませんでした。ブラウザの設定を確認してください。";}
          }
        }else if(dataAction.hasAttribute('data-dm-isolate')){
           if(!dataUi.orphanBlocked||!dataUi.orphanConsent||!dataUi.pendingText)return;
           const result=await manualRunLock.withManualRunWriteLock(()=>
            canonical.snapshotTask(nativeStorage,storage=>dataManagement.isolateOrphanBackup(
             storage,dataUi.pendingText,{consent:true})));
           if(!result.ok)dataUi.notice=result.reason;
           else{
            try{downloadDataFile(result.isolatedText,'orphan');
             dataUi.notice='隔離ファイルの保存を開始しました。元の走行・補助回答は変更していません。';}
            catch{dataUi.notice='隔離ファイルを保存できませんでした。元の情報は変更していません。';}
           }
         }else if(dataAction.hasAttribute('data-dm-restore')){
          if(!dataUi.preview?.ok||!dataUi.pendingText||(dataUi.preview.hasExisting&&!dataUi.safetyCopy)||
              (dataUi.preview.privateV3&&!dataUi.privateRestoreAgree))return;
          const restored=await manualRunLock.withManualRunWriteLock(async()=>{
            if(dataUi.preview.privateV3)return gpsPrivatePortableFlow.restorePrivatePortableV3(onboardStorage,dataUi.pendingText,{
             confirmed:dataUi.privateRestoreAgree,restoreOthers:async(v2Text)=>{
              const saved=await canonical.portableMutation(nativeStorage,s=>dataManagement.restorePortableBase(s,v2Text));
              return saved.ok?dataManagement.restorePortableAnnotations(v2Text,saved):saved;
             }
            });
            const saved=await canonical.portableMutation(nativeStorage,s=>dataManagement.restorePortableBase(s,dataUi.pendingText));
            return saved.ok?dataManagement.restorePortableAnnotations(dataUi.pendingText,saved):saved;
           });
          if(restored.ok){location.reload();return;}
          dataUi.notice=restored.reason;
          if(restored.partial){dataUi.preview=null;dataUi.pendingText="";}
        }else if(dataAction.hasAttribute('data-dm-delete-confirm')){
          if(!dataUi.deleteAgreed||!confirmedDeleteWord())return;
          const removed=await manualRunLock.withManualRunWriteLock(()=>eraseCurrentRecords(async()=>{
            const cleared=await canonical.portableMutation(nativeStorage,s=>dataManagement.removeAllPortableBase(s));
            return cleared.ok?dataManagement.removeAllPortableAnnotations(cleared):cleared;
          },{confirmed:true}));
          if(removed.ok){practiceIntegration.reset();location.reload();return;}
          dataUi.notice=removed.reason;
        }
      }catch{dataUi.notice="操作を完了できませんでした。記録の状態を確認してください。";}
      finally{dataUi.busy=false;}
      refreshDataSettings();return;
    }
    const showLegal=event.target.closest("[data-onboard-document],[data-legal-open]");
    if(showLegal){const kind=showLegal.dataset.onboardDocument||showLegal.dataset.legalOpen;
      if(kind==="terms"||kind==="privacy"){
        dismissLegalDialog();
        legalReturnFocus=showLegal;
        document.body.insertAdjacentHTML("beforeend",firstUseExperience.renderLegalDocumentModal(kind,{showEnglishReference:(onboardingState.open?onboardingState.language:settingsUi.display.language)==='en'}));
        const doc=document.body.querySelector(':scope > .fu-doc-backdrop');
        const scroll=doc?.querySelector(".fu-doc-scroll");
        if(scroll)scroll.scrollTop=0;
        doc?.querySelector(".fu-doc-close")?.focus({preventScroll:true});
      }return;
    }
    if(event.target.closest("[data-legal-dismiss]")){dismissLegalDialog();app.querySelector(".fu-doc-backdrop")?.remove();return;}
    const manualGait=event.target.closest("[data-manual-gait]");
    if(manualGait&&currentPage()==='record'){
      const gait=manualGait.dataset.manualGait;
      if(['RUNNING','JOGGING','WALK'].includes(gait)){
       state.recordDraft.activityGait=gait;
       if(reviewDraft.checkManualRequiredFields(state.recordDraft).ok)operationGuide.used("record.required");
       const y=window.scrollY;render();window.scrollTo(0,y);
      }
      return;
    }
    if(event.target.closest('[data-review-jump-scope]')&&currentPage()==='record-review'){
      const target=app.querySelector('#rr-save-scope');
      if(target){target.scrollIntoView({block:'start',behavior:'instant'});target.focus({preventScroll:true});}
      return;
    }
    const reviewGait=event.target.closest("[data-review-gait]");
    if(reviewGait&&currentPage()==='record-review'){
     const gait=reviewGait.dataset.reviewGait;
     if(['RUNNING','JOGGING','WALK'].includes(gait)){
      state.recordDraft.activityGait=gait;
      const y=window.scrollY;render();window.scrollTo(0,y);
     }
     return;
    }
    if(event.target.closest("[data-rest-day-save]")){
      if(recordSaveBusy)return;
      if(state.recordReviewSource!=='manual'||state.recordType!=='rest'){
        manualSaveNotice='休養日以外の保存はこの操作ではできません';render();return;
      }
      recordSaveBusy=true;operationGuide.stop();setSaveReviewBusy(event.target.closest('[data-rest-day-save]'),true);
      let saved;try{saved=await manualRunLock.withManualRunWriteLock(()=>restDayStore.saveRestDay(onboardStorage,state.recordDraft))}
      catch{saved={ok:false,reason:'休養日の保存結果が不明です。日付と履歴を確認してください'}}
      finally{recordSaveBusy=false}
      if(!saved.ok){
        // A failed acknowledgment does not mean the date-keyed rest record was
        // never committed. Verify every user-entered field before reusing it.
        const listing=restDayStore.readRestDays(onboardStorage);
        const prior=listing.ok?listing.records.find(x=>x.date===state.recordDraft.date):null;
        if(prior&&['memo','bodyObservation','environmentNote','shoeName'].every(
          key=>prior[key]===String(state.recordDraft[key]??''))){
          saved={ok:true,record:prior,duplicate:true};
        }else{
          manualSaveNotice='休養日の保存結果を確認できません。日付と履歴を確認し、同じ内容で再試行してください。';
          render();return;
        }
      }
      inquiryIntegration.acceptSavedRest(saved.record.date);
      manualSaveNotice='';state.recordReviewReturn=false;
      historyUi.month=saved.record.date.slice(0,7);historyUi.day=Number(saved.record.date.slice(-2));
      historyUi.type='rest';historyUi.query='';historyUi.selectedId=saved.record.id;
      state.toast=saved.duplicate?'既存の休養日を照合しました。重複して保存していません。':'休養日を保存しました。距離や部位別参考値は算出しません。';
      location.hash='#/history';return;
    }
    if(event.target.closest("[data-manual-run-save]")){
      if(recordSaveBusy)return;
      if(state.recordReviewSource!=="manual"||state.recordType!=="run"){
        manualSaveNotice="手入力の走行記録以外は保存できません";render();return;
      }
      const stableId=manualSaveIdentity();
      if(!stableId){manualSaveNotice='保存の準備ができないため保存を中止しました';render();return;}
      recordSaveBusy=true;operationGuide.stop();
      setSaveReviewBusy(event.target.closest('[data-manual-run-save]'),true);
      try{
        const saved=await manualRunLock.withManualRunWriteLock(()=>canonical.mutate(s=>
          manualRunStore.saveManualRun(s,state.recordDraft,{
           source:state.recordReviewSource,type:state.recordType,requestId:stableId})));
        if(!saved.ok){
          const read=await canonical.refresh();
          const found=read.ok?read.read.records.find(r=>r.id===stableId):null;
          if(found&&saved.code!=='REQUEST_CONFLICT'){
            inquiryIntegration.acceptSavedRun({sourceType:'MANUAL',recordId:stableId});
            operationGuide.used("review.confirm");
            clearManualSaveIdentity();selectedRunId=stableId;
            state.toast='保存後の照合で原本を確認しました。';
            location.hash='#/result?record='+encodeURIComponent(stableId);return;
          }
          manualSaveNotice=saved.code==='REQUEST_CONFLICT'?'前回の保存操作に別の入力内容があります。履歴を確認してください。':'保存の結果を確認できません。入力内容は保持しています。履歴を確認してから、前回の保存を再試行してください。';
          render();focusSaveFailure();return;
        }
        clearManualSaveIdentity();
        inquiryIntegration.acceptSavedRun({sourceType:'MANUAL',recordId:saved.record.id});
        operationGuide.used("review.confirm");
        selectedRunId=saved.record.id;manualSaveNotice="";state.recordReviewReturn=false;
        state.toast=saved.duplicate?'既存の走行記録を照合しました。重複して保存していません。':'手入力の走行記録を保存しました';
        location.hash="#/result?record="+encodeURIComponent(saved.record.id);
        return;
      }catch{
        const read=await canonical.refresh();
        const existing=read.ok?read.read.records.find(r=>r.id===stableId):null;
        if(existing){
          inquiryIntegration.acceptSavedRun({sourceType:'MANUAL',recordId:stableId});
            operationGuide.used("review.confirm");
            clearManualSaveIdentity();selectedRunId=stableId;
          state.toast='不明だった保存結果を再照合し、原本を確認しました。';
          location.hash='#/result?record='+encodeURIComponent(stableId);return;
        }
        manualSaveNotice='保存の結果を確認できません。入力内容は保持しています。履歴を確認してから、前回の保存を再試行してください。';
        render();return;
      }finally{recordSaveBusy=false}
    }
    if(event.target.closest('[data-cj-jump]')){
      const target=app.querySelector('#condition-journey .cj-detail-head');
      if(target){
        target.tabIndex=-1;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start',behavior:'instant'});
      }
      return;
    }
    const conditionControl=event.target.closest("[data-cj-range],[data-cj-day],[data-cj-save-insight],[data-cj-delete-insight],[data-cj-create-intent]");
    if(conditionControl){
      const y=window.scrollY;
      const origin=conditionControl.dataset.cjOrigin;
      conditionUi.notice="";
      conditionUi.noticeTarget=null;
      conditionUi.failed=false;
      const live=origin===undefined?null:homeExperience.readConditions(onboardStorage);
      if(origin!==undefined){
        if(!displayedCondition || conditionSource(live,origin)!==displayedCondition){
          conditionUi.notice="生活記録が変わったか読み取れません。保存していません。内容を確認してください";
          conditionUi.failed=true;
          conditionUi.noticeTarget=conditionControl.hasAttribute("data-cj-save-insight")?"[data-cj-save-insight]":"[data-cj-create-intent]";
          render();window.scrollTo(0,y);return;
        }
      }
      if(conditionControl.hasAttribute("data-cj-range")){
        conditionUi.days=Number(conditionControl.dataset.cjRange);conditionUi.selected="";conditionUi.scrollLeft=null;
      }else if(conditionControl.hasAttribute("data-cj-day")){
        conditionUi.scrollLeft=app.querySelector("[data-cj-chart]")?.scrollLeft??null;
        conditionUi.selected=conditionControl.dataset.cjDay;
      }else if(conditionControl.hasAttribute("data-cj-create-intent")){
        const data=conditionJourney.prepareConditionJourney(live,{...conditionUi,selected:conditionControl.dataset.cjOrigin});
        const existing=actionIntentStore.loadIntent(onboardStorage);
        const result=!existing.ok?{ok:false,reason:existing.reason}:existing.intent?{ok:false,reason:"次回確認がすでに保存されています。ホームで確認事項を整理してから登録してください"}:data.selected?.date===conditionControl.dataset.cjOrigin?actionIntentStore.createLifeIntent(onboardStorage,data.selected):{ok:false,reason:"基準記録を確認できません"};
        conditionUi.noticeTarget="[data-cj-create-intent]";
        conditionUi.failed=!result.ok;
        conditionUi.notice=result.ok?"次回の確認事項をホームに保存しました":result.reason;
      }else if(conditionControl.hasAttribute("data-cj-save-insight")){
        conditionUi.scrollLeft=app.querySelector("[data-cj-chart]")?.scrollLeft??null;
        const note=conditionControl.closest(".cj-write")?.querySelector("[data-cj-note]")?.value||"";
        const result=conditionInsights.addConditionInsight(onboardStorage,live,conditionControl.dataset.cjOrigin,note);
        conditionUi.noticeTarget="[data-cj-save-insight]";
        conditionUi.failed=!result.ok;
        if(result.ok)conditionControl.closest(".cj-write").querySelector("[data-cj-note]").value="";
        conditionUi.notice=result.ok?"気づきを保存しました":result.reason;
      }else{
        const result=conditionInsights.removeConditionInsight(onboardStorage,conditionControl.dataset.cjDeleteInsight);
        conditionUi.notice=result.ok?"気づきを削除しました":result.reason;
      }
      render();window.scrollTo(0,y);
      if(conditionUi.noticeTarget)app.querySelector(conditionUi.noticeTarget)?.focus({preventScroll:true});
      // preserve focus on the actual chart control after rebuilding the graph.
      if(conditionControl.hasAttribute("data-cj-day"))app.querySelector('[data-cj-day="'+conditionUi.selected+'"]')?.focus({preventScroll:true});
      else if(conditionControl.hasAttribute("data-cj-range"))app.querySelector('[data-cj-range="'+conditionUi.days+'"]')?.focus({preventScroll:true});
      return;
    }
    const lifeAction=event.target.closest("[data-interpret-save-intent],[data-interpret-mark-reviewed],[data-interpret-pause],[data-interpret-resume],[data-interpret-delete]");
    if(lifeAction){
      const old=actionIntentStore.loadIntent(onboardStorage);
      if(!old.ok){lifeCompareUi.notice=old.reason;render();return;}
      let result;
      if(lifeAction.hasAttribute("data-interpret-save-intent")){
        const baseline=interpretationRules.latestEligibleLifeBaseline(homeExperience.readConditions(onboardStorage));
        result=actionIntentStore.createLifeIntent(onboardStorage,baseline);
      }else if(lifeAction.hasAttribute("data-interpret-delete"))result=actionIntentStore.updateIntent(onboardStorage,null);
      else if(old.intent){
        const newStatus=lifeAction.hasAttribute("data-interpret-pause")?"paused":lifeAction.hasAttribute("data-interpret-resume")?"active":"reviewed";
        result=actionIntentStore.updateIntent(onboardStorage,{...old.intent,status:newStatus});
      }else result={ok:false,reason:"保存された確認事項がありません"};
      lifeCompareUi.notice=result.ok?"確認事項を更新しました":result.reason;
      const y=window.scrollY;render();window.scrollTo(0,y);return;
    }
    const setting=event.target.closest('[data-settings-text],[data-settings-motion],[data-settings-language],[data-settings-theme]');
    if(setting){
      const key=setting.hasAttribute('data-settings-text')?'textSize':
       setting.hasAttribute('data-settings-motion')?'motion':setting.hasAttribute('data-settings-theme')?'theme':'language';
      const value=setting.dataset[key==='textSize'?'settingsText':key==='motion'?'settingsMotion':key==='theme'?'settingsTheme':'settingsLanguage'];
      const saved=settingsExperience.changeDisplayPreference(onboardStorage,settingsUi.display,settingsUi.displaySnapshot,key,value);
      if(saved.ok){
        settingsUi.display=saved.value;settingsUi.displaySnapshot=saved.raw;
        settingsExperience.applyDisplay(settingsUi.display,document.documentElement);
        if(key==='language'){
          englishUi.setLanguage(saved.value.language);
          render();
          reportSettingsNotice(saved.value.language==='en'
           ?'Language changed to English.'
           :'日本語表示に切り替えました。');
        }else{
          setting.parentElement?.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===setting)));
          if(key==='theme'){
            setting.parentElement?.querySelectorAll('[data-settings-theme]').forEach(el=>{const check=el.querySelector('[data-settings-theme-check]');if(check)check.hidden=el!==setting;});
            const hint=setting.closest('.s2-item')?.querySelector('.s2-indicator');
            if(hint)hint.textContent=saved.value.language==='en'?(value==='light'?'Light':'Dark'):(value==='light'?'ライト':'ダーク');
          }
          reportSettingsNotice(saved.value.language==='en'?'Display preferences saved.':'表示設定を保存しました。');
        }
      }else reportSettingsNotice(saved.message);
      return;
    }
    const gpsCapacityAction=event.target.closest('[data-gps-capacity-check],[data-gps-persist-request]');
    if(gpsCapacityAction){
      if(gpsCapacityAction.hasAttribute('data-gps-persist-request')){
        const requested=await gpsStorageHealth.requestGpsStoragePersistence();
        gpsCapacityNotice=requested.ok?requested.message:requested.reason;
      }else gpsCapacityNotice='';
      gpsCapacity=await gpsStorageHealth.readGpsOriginStorage();
      render();return;
    }
    const v2BackupAction=event.target.closest('[data-gps-v2-backup-export],[data-gps-v2-backup-confirm],[data-gps-v2-backup-cancel]');
    if(v2BackupAction){
     if(v2BackupAction.hasAttribute('data-gps-v2-backup-export')){
      const result=await gpsV2.exportGpsV2Backup();
      if(result.ok){
       try{
        const blob=new Blob([result.text],{type:'application/json;charset=utf-8'});
        const url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download='gps-detailed-track-backup-'+new Date().toISOString().slice(0,10)+'.json';
        document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
        gpsV2BackupNotice='GPS記録のバックアップをダウンロードしました。保存先を確認してください。';
       }catch{gpsV2BackupNotice='バックアップファイルを生成できませんでした';}
      }else gpsV2BackupNotice=result.reason;
     }else if(v2BackupAction.hasAttribute('data-gps-v2-backup-cancel')){
      pendingGpsV2Backup=null;gpsV2BackupNotice='復元を取り消しました';
     }else if(pendingGpsV2Backup){
      const result=await gpsV2.importGpsV2Backup(pendingGpsV2Backup.text);
      pendingGpsV2Backup=null;
      gpsV2BackupNotice=result.ok?`GPS記録を${result.added}件復元しました。`:result.reason;
      gpsV2Cache=await gpsV2.readGpsV2Summaries();
     }
     render();return;
    }
    const gpsConsentChoice=event.target.closest('[data-gps-consent-confirm],[data-gps-consent-cancel]');
    if(gpsConsentChoice){
      const pending=gpsConsentAction;
      gpsConsentAction="";
      if(GPS_MEASUREMENT_ENABLED&&gpsConsentChoice.hasAttribute('data-gps-consent-confirm')&&currentPage()==='measurement'&&gpsPlatform.currentGpsSmartphone()){
        const gps=ensureGps();
        if(pending==='start'&&gps.state.phase==='ready'){
          // Capture optional profile body mass only when measurement begins.
          // A later profile edit must not retroactively change this session.
          const mass=settingsExperience.loadProfile(onboardStorage).weightKg;
          gps.setBodyMassKg(typeof mass==='number'?mass:null);
          if(gps.start()){clearGpsSaveOperation();gpsSaveNotice='';}
        }
        if(pending==='resume'&&gps.state.phase==='paused')gps.resume();
        refreshGpsTicker();if(gps.state.phase==='running')void requestGpsWakeLock();render();
      }else{
        render();app.querySelector(pending==='resume'?'[data-gps-action="resume"]':'[data-gps-action="start"]')?.focus();
      }
      return;
    }
    const gpsAction=event.target.closest('[data-gps-action]');
    if(gpsAction){
      const action=gpsAction.dataset.gpsAction;
      if(!GPS_MEASUREMENT_ENABLED&&action!=='recover')return;
      const gps=ensureGps();
      if(action==='cancel-pending'){gps.cancelPending();render();return;}
      if(action==='start'){
        if(!gpsPlatform.currentGpsSmartphone()){gps.state.notice='GPS測定はスマートフォン専用です';render();return;}
        if(!window.isSecureContext){gps.state.notice='GPS計測はHTTPSで開いてください';render();return;}
        if(gps.state.phase==='ready'&&!gps.state.permissionPending){if(!gpsCore.isGpsGoalValid(gps.state)){measurementExperience.updateGpsGoalControls(app.querySelector('[data-gps-live-page]'),gps.state);app.querySelector('[data-gps-goal-value]')?.focus({preventScroll:true});return;}gpsConsentAction='start';render();app.querySelector('[data-gps-consent-confirm]')?.focus();return;}
      }else if(action==='flag'){
        // The live view already receives the changed flag and notice; keep the scroll position and focus.
        gps.addFlag();return;
      }
      else if(action==='pause'){
        // The session change callback renders the paused state exactly once.
        const focused=document.activeElement===gpsAction;
        gps.pause();releaseGpsWakeLock();
        if(focused)app.querySelector('[data-gps-action="resume"]')?.focus({preventScroll:true});
        return;
      }
      else if(action==='resume'){
        if(gps.state.phase==='paused'&&!gps.state.permissionPending){gpsConsentAction='resume';render();app.querySelector('[data-gps-consent-confirm]')?.focus();return;}
      }
      else if(action==='finish'){
        // Native modal keeps background controls unfocusable and allows Escape.
        // The timer/watcher are unaffected until the person confirms the end.
        if(['running','paused'].includes(gps.state.phase)){
          const dialog=app.querySelector('[data-gps-finish-dialog]');
          if(dialog&&!dialog.open){dialog.showModal();dialog.querySelector('[data-gps-action="finish-cancel"]')?.focus();}
        }
        return;
      }else if(action==='finish-cancel'){
        app.querySelector('[data-gps-finish-dialog]')?.close();
        app.querySelector('[data-gps-action="finish"]')?.focus();
        return;
      }else if(action==='finish-confirm'){
        const dialog=app.querySelector('[data-gps-finish-dialog]');
        if(!dialog?.open||!['running','paused'].includes(gps.state.phase))return;
        dialog.close();
        if(gps.finish()){
          releaseGpsWakeLock();
          if(gps.state.distanceM>=10&&gps.state.accepted>=2){location.hash='#/gps-review';return;}
        }
        releaseGpsWakeLock();
      }
      else if(action==='discard'){if(gps.state.phase==='finished'&&gps.state.distanceM>=10&&gps.state.accepted>=2&&!window.confirm(settingsUi.display.language==='en'?'Discard this unsaved GPS record? It cannot be recovered.':'未保存のGPS記録を破棄しますか？ 元に戻せません。'))return;gps.discard();releaseGpsWakeLock();gpsController=null;gpsSelfReport=emptyGpsReport();location.hash='#/record-start';return;}
      else if(action==='review'){if(gps.state.phase==='finished'){location.hash='#/gps-review';return;}}
      else if(action==='recover'){
        if(recordSaveBusy)return;
        if(!gpsSaveOperation)return;
        recordSaveBusy=true;
        try{
          const read=await gpsV2.readGpsV2RunById(gpsSaveOperation.id);
          if(read.ok&&read.found){
            const latest=await gpsV2.readGpsV2Summaries();
            if(latest.ok&&latest.records.some(x=>x.id===read.summary.id)){
              gpsV2Cache=latest;
              inquiryIntegration.acceptSavedRun({sourceType:'GPS_V2',recordId:read.summary.id});
              clearGpsSaveOperation();
              state.toast='以前のGPS保存結果を照合しました。';
              location.hash='#/result?gps='+encodeURIComponent(read.summary.id);return;
            }
            gps.state.notice='保存済みのGPS記録を一覧で確認できません。履歴から確認してください。';
          }else if(read.ok&&!read.found){
            clearGpsSaveOperation();
            gps.state.notice='前回のGPS記録は保存されていません。再読込前の測定値・経路は復元できません。';
          }else{
            gps.state.notice='保存先を確認できません。前回の保存結果と端末の保存領域を確認してください。';
          }
        }catch{gps.state.notice='前回の保存状態を照合できません。履歴を確認してください。'}
        finally{recordSaveBusy=false}
      }
      else if(action==='save'){
        if(recordSaveBusy)return;
        if(gps.state.phase!=='finished'||currentPage()!=='gps-review'){
          gpsSaveNotice='終了したGPSの保存前確認から操作してください';render();return;
        }
        const operation=currentGpsSaveOperation();
        if(!operation){
          gpsSaveNotice='GPS記録の保存を準備できません。保存は行っていません';render();return;
        }
        const snapshot=gps.getSnapshot();
        const options={
          requestId:operation.id,date:operation.date,saveDetails:gpsSelfReport.saveRoute===true,
          experience:{source:'USER_REPORTED',rofBefore:gpsSelfReport.rofBefore,
            rofAfter:gpsSelfReport.rofAfter,beforeCapturedAt:gpsSelfReport.beforeCapturedAt,
            afterCapturedAt:gpsSelfReport.afterCapturedAt,surface:gpsSelfReport.surface,
            memo:gpsSelfReport.memo}
        };
        const prepared=gpsV2.prepareGpsV2Run(snapshot,options);
        if(!prepared.ok){gpsSaveNotice=prepared.reason;render();return;}
        gpsSaveNotice='';
        recordSaveBusy=true;
        setSaveReviewBusy(gpsAction,true);
        app.querySelector('[data-gps-review]')?.setAttribute('aria-busy','true');
        const finishConfirmed=async saved=>{
          const listing=await gpsV2.readGpsV2Summaries();
          if(!listing.ok||!listing.records.some(item=>item.id===saved.summary.id)){
            gpsSaveNotice='GPS記録の保存は確認できましたが、一覧を確認できません。新しく保存せず、前回の保存結果を確認してください。';
            return false;
          }
          gpsV2Cache=listing;
          inquiryIntegration.acceptSavedRun({sourceType:'GPS_V2',recordId:saved.summary.id});
          clearGpsSaveOperation();
          state.toast=saved.duplicate?'同じGPS記録を再照合しました。重複保存はしていません。':'GPS実走の記録と本人申告を保存しました';
          gpsController=null;gpsSelfReport=emptyGpsReport();
          gpsSaveNotice='';
          location.hash='#/result?gps='+encodeURIComponent(saved.summary.id);
          return true;
        };
        try{
          const saved=await gpsV2.saveGpsV2Run(snapshot,options);
          if(saved.ok){if(await finishConfirmed(saved))return;}
          else if(saved.code==='WRITE_UNKNOWN'){
            const checked=await gpsV2.verifyGpsV2Commit(snapshot,options);
            if(checked.ok){if(await finishConfirmed(checked))return;}
            else gpsSaveNotice='保存結果が未確認です。保存済みの記録がないか確認してから、前回の保存を再試行してください。';
          }else{
            gpsSaveNotice=saved.code==='REQUEST_CONFLICT'?'前回の保存操作に異なるGPS記録があります。履歴を確認してください。':'GPSの保存を確認できません。入力内容は保持しています。保存内容を確認してから前回の保存を再試行してください。';
          }
        }catch{
          const checked=await gpsV2.verifyGpsV2Commit(snapshot,options);
          if(checked.ok){if(await finishConfirmed(checked))return;}
          else gpsSaveNotice='保存結果が未確認です。履歴と保存済みの記録を確認してから、前回の保存を再試行してください。';
        }finally{recordSaveBusy=false;}
      }
      refreshGpsTicker();render();return;
    }
    const ui=state.recordCourseUi,d=state.recordDraft;
    const openLibrary=event.target.closest('[data-course-open]');
    if(openLibrary){
      ui.pendingDelete='';
      const latest=coursePresets.readCoursePresets(onboardStorage),mode=openLibrary.dataset.courseOpen;
      const dialog=app.querySelector('[data-course-dialog="'+mode+'"]');
      if(!latest.ok||!dialog||Number(dialog.dataset.courseRevision)!==latest.revision){const y=window.scrollY;render();window.scrollTo(0,y);}
      showCourseDialog(mode);return;
    }
    const closeLibrary=event.target.closest('[data-course-close]');
    if(closeLibrary){closeCourseDialog(closeLibrary.closest('[data-course-dialog][open]'));return;}
    const courseButton=event.target.closest('[data-course-save],[data-course-save-new],[data-course-use],[data-course-delete],[data-course-confirm-delete],[data-course-cancel-delete]');
    if(courseButton){
      const key=courseButton.dataset;
      const current=coursePresets.readCoursePresets(onboardStorage);
      const dialog=courseButton.closest('[data-course-dialog][open]');
      const mode=dialog?.dataset.courseDialog;
      const query=dialog?.querySelector('[data-course-search]')?.value||'';
      const scroll=dialog?.querySelector('[data-course-scroll]')?.scrollTop||0;
      const libraryAction=key.courseUse||key.courseDelete||key.courseConfirmDelete||key.courseCancelDelete!==undefined;
      if(libraryAction&&(!dialog||(key.courseUse?mode!=='pick':mode!=='manage')))return;
      const refresh=(keep=false,focus='heading',focusId='')=>{const y=window.scrollY;if(dialog?.open)dialog.close();render();window.scrollTo(0,y);if(keep&&mode)showCourseDialog(mode,{query,scroll,focus,focusId});else if(mode)app.querySelector('[data-course-open="'+mode+'"]')?.focus({preventScroll:true});};
      if(libraryAction&&(!current.ok||Number(dialog.dataset.courseRevision)!==current.revision)){
        ui.pendingDelete='';ui.notice=current.ok?'ほかの画面で保存コースが変更されています。再読込してください':current.reason;refresh(true);return;
      }
      if(key.courseCancelDelete!==undefined){const cancelled=ui.pendingDelete;ui.pendingDelete='';refresh(true,'cancelled',cancelled);return;}
      if(key.courseDelete){if(!current.records.some(r=>r.id===key.courseDelete))return;ui.pendingDelete=key.courseDelete;ui.notice='';refresh(true,'confirm');return;}
      if(key.courseConfirmDelete){
        if(ui.pendingDelete!==key.courseConfirmDelete){ui.notice='削除対象を再確認してください';refresh(true);return;}
        const result=coursePresets.deleteCoursePreset(onboardStorage,key.courseConfirmDelete);
        if(result.ok){if(ui.selectedPresetId===key.courseConfirmDelete)ui.selectedPresetId='';ui.notice='保存したコースを削除しました。現在の入力内容や走行記録は変更されません';}
        else ui.notice=result.reason;
        ui.pendingDelete='';refresh(true);return;
      }
      if(key.courseUse){
        const found=current.ok?current.records.find(r=>r.id===key.courseUse):null;
        const applied=coursePresets.applyCoursePreset(d,found);
        if(!applied.ok){ui.notice=current.ok?applied.reason:current.reason;refresh(true);return;}
        state.recordDraft=applied.draft;
        state.recordCourseUi={...applied.ui,selectedPresetId:found.id,pendingDelete:'',notice:'「'+found.data.courseName+'」を今回のコースとして読み込みました'};
        refresh();return;
      }
      const saving=coursePresets.saveCoursePreset(onboardStorage,d,ui,key.courseSaveNew!==undefined?'':(ui.selectedPresetId||''));
      if(saving.ok){ui.selectedPresetId=saving.preset.id;ui.pendingDelete='';ui.notice='「'+saving.preset.data.courseName+'」を保存しました';}
      else ui.notice=saving.reason;
      refresh();return;
    }
    const bodyRoot=event.target.closest('[data-cx-page]');
    if(bodyRoot){
      const obj=event.target.closest('[data-map-view],[data-region-focus],[data-picker-id],[data-unselect],[data-picker-toggle],[data-clear-all],[data-apply]');
      if(obj){
        if(obj.matches('[data-map-view]'))bodyExperience.setView(bodyUi,obj.dataset.mapView);
        else if(obj.matches('[data-region-focus]')){bodyExperience.changeBodySelection(d,bodyUi,obj.dataset.regionFocus);bodyUi.focusId=null;}
        else if(obj.matches('[data-picker-id]'))bodyExperience.changeBodySelection(d,bodyUi,obj.dataset.pickerId);
        else if(obj.matches('[data-unselect]'))bodyExperience.changeBodySelection(d,bodyUi,obj.dataset.unselect);
        else if(obj.matches('[data-picker-toggle]'))bodyUi.pickerOpen=!bodyUi.pickerOpen;
        else if(obj.matches('[data-clear-all]'))bodyExperience.changeBodySelection(d,bodyUi,null);
        else if(obj.matches('[data-apply]')){location.hash=state.recordReviewReturn?'#/record-review':'#/record';return;}
        const y=window.scrollY;render();window.scrollTo(0,y);
        const focusAttr=['data-region-focus','data-picker-id','data-map-view','data-picker-toggle'].find(k=>obj.hasAttribute(k));
        if(focusAttr)app.querySelector(`[${focusAttr}="${obj.getAttribute(focusAttr)}"]`)?.focus({preventScroll:true});
        else app.querySelector('[data-picker-toggle]')?.focus({preventScroll:true});
        return;
      }
    }
    const weather=event.target.closest('[data-e4-weather]'),flag=event.target.closest('[data-e4-flag]');
    if(weather||flag){
      const ok=environmentExperience.changeEnvironmentSelection(d,environmentUi,weather?'weather':'flag',weather?weather.dataset.e4Weather:flag.dataset.e4Flag);
      environmentExperience.paintEnvironment(app.querySelector('[data-e4-page]'),d,environmentUi);return;
    }
    const e4Return=event.target.closest('[data-e4-done],[data-e4-back]');
    if(e4Return){
      event.preventDefault();if(e4Return.matches('[data-e4-done]')&&environmentExperience.temperatureError(d.temperatureC))return;
      environmentUi.notice='';location.hash=state.recordReviewReturn?'#/record-review':'#/record';return;
    }
    const gaitSource=event.target.closest("[data-g4-source]");
    if(gaitSource){d.stepsProvenance=gaitSource.dataset.g4Source;gaitExperience.paintGait(app.querySelector("[data-g4-page]"),d);return;}
    const gaitFormat=event.target.closest("[data-g4-format]");
    if(gaitFormat){d.runningFormat=gaitFormat.dataset.g4Format;gaitExperience.paintGait(app.querySelector("[data-g4-page]"),d);return;}
    if(event.target.closest("[data-g4-apply]")){
      const check=gaitExperience.gaitValidation(d);
      if(check.valid){location.hash=state.recordReviewReturn?"#/record-review":"#/record";render();}
      return;
    }
    const drawRecord=()=>{const y=window.scrollY;render();window.scrollTo(0,y)};
    const grade=event.target.closest("[data-rv-grade]");
    if(grade){d.gradeMode=grade.dataset.rvGrade;ui.notice="";drawRecord();return;}
    const slopeTile=event.target.closest("[data-rv-slope-tile]");
    if(slopeTile&&slopeTile.dataset.rvSlopeTile!=="flat"){ui.slope=slopeTile.dataset.rvSlopeTile;drawRecord();return;}
    const slopeStep=event.target.closest("[data-rv-step]");
    if(slopeStep){
      const own=ui.slope==="down"?"downPercent":"upPercent",other=own==="upPercent"?"downPercent":"upPercent";
      const old=d[own]===""?0:Number(d[own]),max=100-(d[other]===""?0:Number(d[other]));
      d[own]=String(Math.max(0,Math.min(max,old+Number(slopeStep.dataset.rvStep))));ui.notice="";drawRecord();return;
    }
    const surfaceMode=event.target.closest("[data-rv-surface-mode]");
    if(surfaceMode){d.surfaceMode=surfaceMode.dataset.rvSurfaceMode;ui.notice="";drawRecord();return;}
    const surfaceFocus=event.target.closest("[data-rv-surface-focus]");
    if(surfaceFocus){ui.surfaceFocus=surfaceFocus.dataset.rvSurfaceFocus;drawRecord();return;}
    const surfaceStep=event.target.closest("[data-rv-surface-step]");
    if(surfaceStep){
      const info=recordExperience.surfaceShareState(d,ui),k=info.active;
      if(k){
        const previous=info.share(k)??0;
        d['surface'+k]=String(Math.max(0,Math.min(info.max,previous+Number(surfaceStep.dataset.rvSurfaceStep))));
        ui.notice="";drawRecord();
      }
      return;
    }
    const surface=event.target.closest("[data-rv-surface]");
    if(surface){const k=surface.dataset.rvSurface;
      if(d.surfaceMode==="SINGLE")d.primarySurface=k;
      else if(d.surfaceMode==="MIXED"){
        if(ui.surfaceSelected.includes(k)){
          ui.surfaceSelected=ui.surfaceSelected.filter(x=>x!==k);
          // A deselected surface is no longer part of this draft's mixed course.
          // Keep the displayed selection and the saved percentage fields aligned.
          d['surface'+k]='';
        }else ui.surfaceSelected=[...ui.surfaceSelected,k];
        if(!ui.surfaceSelected.includes(ui.surfaceFocus))ui.surfaceFocus=ui.surfaceSelected[0]||null;
        else if(ui.surfaceSelected.includes(k))ui.surfaceFocus=k;
      }
      ui.notice="";drawRecord();return;
    }
    if(event.target.closest("[data-rv-add]")){if(ui.sections<5){ui.sections++;ui.notice="";drawRecord()}return;}
    const remove=event.target.closest("[data-rv-remove]");
    if(remove){const n=Number(remove.dataset.rvRemove);
      if(n>=0&&n<ui.sections){for(let i=n;i<ui.sections-1;i++)for(const stem of ["sectionShare","sectionDirection","sectionGrade","sectionSurface"])d[stem+i]=d[stem+(i+1)];
      const last=ui.sections-1;d["sectionShare"+last]="";d["sectionDirection"+last]="FLAT";d["sectionGrade"+last]="";d["sectionSurface"+last]="UNKNOWN";ui.sections--;ui.notice="";drawRecord()}return;
    }
    if(event.target.closest('[data-conditions-jump]')){
      const title=app.querySelector('.rv-course-summary h2');
      if(title){
        title.tabIndex=-1;
        title.focus({preventScroll:true});
        title.scrollIntoView({block:'start',behavior:'instant'});
      }
      return;
    }
    if(event.target.closest("[data-rv-apply]")){
      const err=recordExperience.courseReadiness(d,ui);
      if(err.length){ui.notice=err.join(" ");drawRecord();return;}
      ui.notice="";location.hash=state.recordReviewReturn?"#/record-review":"#/record";return;
    }
    const pick=event.target.closest("[data-duration-minute]");
    if(pick){
      const form=pick.closest("[data-condition-form]");
      const input=form.querySelector('[name="durationMinutes"]');
      input.value=String(Number(pick.dataset.durationMinute));
      homeExperience.updateSleepForm(form);
      return;
    }
    const modeButton=event.target.closest("[data-sleep-mode]");
    if(modeButton){
      const form=modeButton.closest("[data-condition-form]");
      form.querySelector('[name="sleepMode"]').value=modeButton.dataset.sleepMode;
      homeExperience.updateSleepForm(form);
      return;
    }
    const deleteLifeStart=event.target.closest("[data-condition-delete-start]");
    if(deleteLifeStart){homeUi.deletePendingDate=deleteLifeStart.dataset.conditionDeleteStart;render();return;}
    if(event.target.closest("[data-condition-delete-cancel]")){homeUi.deletePendingDate=null;render();return;}
    const deleteLifeConfirm=event.target.closest("[data-condition-delete-confirm]");
    if(deleteLifeConfirm){
      const requested=deleteLifeConfirm.dataset.conditionDeleteConfirm;
      const eligible=homeUi.deletePendingDate===requested&&homeUi.conditionDate===requested;
      const outcome=eligible?homeExperience.deleteCondition(homePreferenceStorage,requested):{ok:false,reason:"削除対象の日付を再確認してください"};
      homeUi.deletePendingDate=null;
      if(outcome.ok){homeUi.conditionOpen=false;homeEditState.notice="選択した日の生活記録を削除しました。その他の記録と本人の気づきは変更していません";}
      else{homeEditState.notice=outcome.reason;}
      render();return;
    }
    if(event.target.closest("[data-condition-open]")){homeUi.conditionDate=homeExperience.todayLocal();homeUi.deletePendingDate=null;homeUi.conditionOpen=true;homeUi.achievementOpen=false;render();app.querySelector(".hx-condition-dialog .hx-dialog-head [data-home-close]")?.focus({preventScroll:true});return;}
    if(event.target.closest("[data-achievement-open]")){homeUi.achievementOpen=true;homeUi.conditionOpen=false;render();app.querySelector(".hx-ach-dialog .hx-dialog-head [data-home-close]")?.focus({preventScroll:true});return;}
    if(event.target.closest("[data-home-close]")||(event.target.matches("[data-home-overlay]"))){
      const trigger=homeUi.conditionOpen?"[data-condition-open]":homeUi.achievementOpen?"[data-achievement-open]":null;
      homeUi.conditionOpen=false;homeUi.achievementOpen=false;homeUi.deletePendingDate=null;render();
      if(trigger)app.querySelector(trigger)?.focus({preventScroll:true});
      return;
    }
    if(event.target.closest("[data-onboard-open]")){onboardingState.open=true;onboardingState.replay=true;onboardingState.language=settingsUi.display.language;onboardingState.step=2;onboardingState.error="";render();return;}
    if(event.target.closest("[data-onboard-close]")){if(onboardingState.replay){onboardingState.open=false;onboardingState.replay=false;render();}return;}
    const onboardLang=event.target.closest('[data-onboard-language]');
    if(onboardLang&&onboardingState.open&&onboardingState.step===0){
      const lang=onboardLang.dataset.onboardLanguage==='en'?'en':'ja';
      const saved=settingsExperience.changeDisplayPreference(onboardStorage,settingsUi.display,settingsUi.displaySnapshot,'language',lang);
      if(saved.ok){
        settingsUi.display=saved.value;settingsUi.displaySnapshot=saved.raw;
        onboardingState.language=lang;
        settingsExperience.applyDisplay(saved.value,document.documentElement);
        englishUi.setLanguage(lang);
        onboardingState.error='';
      }else onboardingState.error=saved.message;
      render();return;
    }
    if(event.target.closest("[data-onboard-back]")){onboardingState.step=firstUseExperience.adjacentFirstUseStep(onboardingState,-1);onboardingState.error="";render();return;}
    if(event.target.closest("[data-onboard-skip-profile]")&&onboardingState.step===7){finishOnboarding();return;}
    if(event.target.closest("[data-onboard-next]")){
      if(onboardingState.step===1){
        if(!onboardingState.termsAccepted||!onboardingState.privacyConfirmed)return;
        const accepted=legalDocuments.saveLegalConsent(onboardStorage);
        if(!accepted.ok){onboardingState.error=accepted.message;render();return;}
        if(onboardingState.reconsentOnly){onboardingState.reconsentOnly=false;finishOnboarding();return;}
      }
      if(onboardingState.replay&&onboardingState.step===6){onboardingState.open=false;onboardingState.replay=false;onboardingState.error="";render();return;}
      if(onboardingState.step!==7){onboardingState.step=firstUseExperience.adjacentFirstUseStep(onboardingState,1);onboardingState.error="";render();return;}
      const savedProfile=settingsExperience.saveProfile(onboardStorage,{nickname:onboardingState.nickname,purpose:onboardingState.purpose,heightCm:onboardingState.heightCm,weightKg:onboardingState.weightKg,ageBand:onboardingState.ageBand},settingsUi.profileSnapshot);
      if(!savedProfile.ok){onboardingState.error=savedProfile.message;render();return;}
      settingsUi.profile=savedProfile.value;settingsUi.profileSnapshot=savedProfile.raw;finishOnboarding();return;
    }
    if(event.target.closest("[data-home-guide-toggle]")){
      homeUi.guideOpen=!homeUi.guideOpen;
      render();
      const focusTarget=homeUi.guideOpen?app.querySelector("#home-screen-guide-title"):app.querySelector("[data-home-guide-toggle]");
      focusTarget?.focus({preventScroll:!homeUi.guideOpen});
      return;
    }
    if(event.target.closest("[data-home-guide-close]")){
      homeUi.guideOpen=false;
      render();
      app.querySelector("[data-home-guide-toggle]")?.focus({preventScroll:true});
      return;
    }
    const calHelp=event.target.closest('[data-home-cal-help]');
    if(calHelp){const d=app.querySelector('[data-home-cal-help-dialog]');if(d&&!d.open)d.showModal();return;}
    if(event.target.closest('[data-home-cal-help-close]')){app.querySelector('[data-home-cal-help-dialog]')?.close();return;}
    const calClose=event.target.closest('[data-home-cal-close]');
    if(calClose){calClose.closest('dialog')?.close();return;}
    const cal=event.target.closest('[data-home-cal-date]');
    if(cal&&currentPage()==='home'&&!homeEditState.editing){
      const date=cal.dataset.homeCalDate;
      if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date+'T12:00:00Z'))&&new Date(date+'T12:00:00Z').toISOString().slice(0,10)===date){const open=cal.classList.contains('hc-day');homeUi.calendarDate=date;const y=window.scrollY;render();window.scrollTo(0,y);const day=app.querySelector('.hc-day[aria-pressed="true"]');day?.focus({preventScroll:true});if(open){const dialog=app.querySelector('[data-home-cal-dialog]');if(dialog?.showModal){dialog.addEventListener('close',()=>{if(day?.isConnected)day.focus({preventScroll:true});},{once:true});dialog.showModal();}}}return;
    }
    const homeEdit=event.target.closest("[data-home-edit]");
    if(homeEdit){homeEditState.notice="";if(homeEditState.editing){homeEditState.editing=false;homeEditState.draft=null}else{homeEditState.editing=true;homeEditState.preview=false;homeEditState.draft=dashboardPrefs.copyHomeDashboardLayout(homePreferenceState.layout)}render();app.querySelector("[data-home-edit]")?.focus({preventScroll:true});return}
    if(event.target.closest("[data-home-preview]")&&homeEditState.editing){homeEditState.preview=!homeEditState.preview;render();app.querySelector("[data-home-preview]")?.focus({preventScroll:true});return;}
    if(event.target.closest("[data-home-reset]")){commitHomeLayout(dashboardPrefs.defaultHomeDashboardLayout());render();app.querySelector("[data-home-reset]")?.focus({preventScroll:true});return;}
    const widgetAction=event.target.closest("[data-widget-action]");
    if(widgetAction&&homeEditState.editing){
      const y=window.scrollY;
      const id=widgetAction.dataset.widgetId,action=widgetAction.dataset.widgetAction;
      const previous=captureHomeRows(app);
      const next=dashboardPrefs.editHomeDashboardLayout(homeEditState.draft,action,id);
      const saved=commitHomeLayout(next);
      render();window.scrollTo(0,y);
      const group=app.querySelector(`[data-home-dashboard-id="${id}"]`);
      const target=group?.querySelector(`[data-widget-action="${action}"]:not(:disabled)`)||group?.querySelector('[data-home-drag-handle]');
      target?.focus({preventScroll:true});
      if(saved&&['up','down'].includes(action))animateHomeRows(app,previous);
      return;
    }
    const consultationLink=event.target.closest('[data-ex-consultation]');
    if(consultationLink&&currentPage()==='exploration-tree'){
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      const selected=inquiryIntegration.selectedRef();
      exploreConsultation=explorationLinkPolicy.captureConsultationFromExplore(selected?inquiryHref(selected,null):location.hash,{},{manual:manualRunStore.readManualRuns(onboardStorage),gpsV2:gpsV2Cache});
      exploreConsultation.route=location.hash;
      location.hash=exploreConsultationRoute;return;
    }
    const rofTab=event.target.closest("[data-rof-v4-phase]");
    if(rofTab){
      const ui=getRofUi(),d=getRofData();
      if(gpsRofActive()&&rofTab.dataset.rofV4Phase!==ui.phase)return;
      ui.metaOpen=!!app.querySelector('.rv4-optional-meta')?.open;
      rofExperience.setRofPhase(ui,rofTab.dataset.rofV4Phase,d);
      const y=window.scrollY;render();window.scrollTo(0,y);return;
    }
    const rofRange=event.target.closest('[data-rof-v4-range]');
    if(rofRange&&app.querySelector('.rv4-current.is-empty')){const ui=getRofUi(),data=getRofData();rofExperience.setRofScore(ui,data,rofRange.value);if(gpsRofActive())syncGpsRofCapture(ui.phase);rofExperience.reflectRofPage(app,data,ui);return;}
    const rofAnchor=event.target.closest("[data-rof-v4-anchor]");
    if(rofAnchor){
      const ui=getRofUi(),d=getRofData();
      rofExperience.focusRofAnchor(ui,Number(rofAnchor.dataset.rofV4Anchor));
      rofExperience.reflectRofPage(app,d,ui);return;
    }
    const rofStep=event.target.closest("[data-rof-v4-step]");
    if(rofStep){
      const ui=getRofUi(),d=getRofData();
      rofExperience.adjustRofScore(ui,d,Number(rofStep.dataset.rofV4Step));
      if(gpsRofActive())syncGpsRofCapture(ui.phase);
      rofExperience.reflectRofPage(app,d,ui);return;
    }
    if(event.target.closest("[data-rof-v4-clear]")){
      const ui=getRofUi(),d=getRofData();
      rofExperience.clearRofScore(ui,d);
      if(gpsRofActive())syncGpsRofCapture(ui.phase);
      rofExperience.reflectRofPage(app,d,ui);return;
    }
    const feeling=event.target.closest("[data-feeling]");
    if(feeling){const y=window.scrollY;state.feeling=feeling.dataset.feeling;render();window.scrollTo(0,y);return}
    const type=event.target.closest("[data-record-type]");
    if(type){if(event.detail!==0&&performance.now()<recordSlideClickBlockedUntil){event.preventDefault();return;}selectRecordType(type.dataset.recordType);return}
    if(event.target.closest("[data-open-record-review]")){
      state.guideReviewAttempted=state.recordType==='run'&&!reviewDraft.checkManualRequiredFields(state.recordDraft).ok;
      state.recordReviewSource="manual";
      state.recordReviewReturn=false;manualSaveNotice="";
      // The hashchange handler refreshes the canonical store and renders the
      // review. Do not mount a transient first copy whose save button can be
      // detached during the asynchronous refresh.
      location.hash="#/record-review";return;
    }
    if(event.target.closest(".rr-date-edit")&&state.recordReviewSource==="gps"){
      state.recordReviewSource="manual";
      state.recordReviewReturn=false;
    }
    if(event.target.closest("[data-review-link]")){
      if(state.recordReviewSource==="gps")state.recordReviewSource="manual";
      state.recordReviewReturn=true;
    }
    if(event.target.closest(".rv-link"))state.recordReviewReturn=false;
  });
  // Keep focus and Escape handling inside the top-level legal dialog.
  document.addEventListener("click",event=>{
    if(event.target.closest("body > .fu-doc-backdrop [data-legal-dismiss]"))dismissLegalDialog();
  });
  document.addEventListener("keydown",event=>{
    const dialog=document.body.querySelector(':scope > .fu-doc-backdrop .fu-doc-dialog');
    if(!dialog)return;
    if(event.key==="Escape"){event.preventDefault();dismissLegalDialog();return;}
    if(event.key!=="Tab")return;
    const controls=[...dialog.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')]
      .filter(el=>el.getClientRects().length>0);
    if(!controls.length)return;
    const first=controls[0],last=controls.at(-1),inside=dialog.contains(document.activeElement);
    if(event.shiftKey&&(!inside||document.activeElement===first)){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&(!inside||document.activeElement===last)){event.preventDefault();first.focus();}
  });
  app.addEventListener("keydown",(event)=>{
    if(gpsConsentAction){
      if(event.key==="Escape"){event.preventDefault();const pending=gpsConsentAction;gpsConsentAction="";render();app.querySelector(pending==='resume'?'[data-gps-action="resume"]':'[data-gps-action="start"]')?.focus();return;}
      if(event.key==="Tab"){
        const dialog=app.querySelector('.gps-consent-dialog');
        const controls=[...dialog?.querySelectorAll('button:not([disabled])')||[]];
        if(controls.length){
          const first=controls[0],last=controls.at(-1);
          if(event.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){event.preventDefault();last.focus();return;}
          if(!event.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){event.preventDefault();first.focus();return;}
        }
      }
    }
    if((event.key==="Enter"||event.key===" ")&&event.target.matches("[data-region-focus]")){
      event.preventDefault();event.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));return;
    }
    const homeDetail=app.querySelector(".hx-condition-dialog,.hx-ach-dialog");
    if(homeDetail&&(homeUi.conditionOpen||homeUi.achievementOpen)){
      if(event.key==="Escape"){
        event.preventDefault();
        const trigger=homeUi.conditionOpen?"[data-condition-open]":"[data-achievement-open]";
        homeUi.conditionOpen=false;homeUi.achievementOpen=false;homeUi.deletePendingDate=null;
        render();app.querySelector(trigger)?.focus({preventScroll:true});return;
      }
      if(event.key==="Tab"){
        const controls=[...homeDetail.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')]
          .filter(el=>el.getClientRects().length>0&&getComputedStyle(el).visibility!=="hidden");
        if(controls.length){
          const first=controls[0],last=controls.at(-1),inside=homeDetail.contains(document.activeElement);
          if(event.shiftKey&&(!inside||document.activeElement===first)){event.preventDefault();last.focus();return;}
          if(!event.shiftKey&&(!inside||document.activeElement===last)){event.preventDefault();first.focus();return;}
        }
      }
    }
  });
  const pauseGpsOnHidden=()=>{
    if(gpsController?.state.phase==='running'){
      gpsController.pause();
      gpsController.state.notice='画面の非表示・ロックを検知したためGPS測定を一時停止しました。再開には位置情報の使用確認が必要です。';
      refreshGpsTicker();
      measurementExperience.updateMeasurementDom(app.querySelector('[data-gps-live-page]'),gpsController.state,gpsController.elapsed());
    }
    releaseGpsWakeLock();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGpsOnHidden();});
  window.addEventListener('pagehide',()=>{gpsController?.cancelPending();pauseGpsOnHidden();});
  // Returning from browser chrome (including a full Tab cycle) is not an
  // instruction to discard a transient draft or keyboard focus. Still reread
  // canonical records and GPS summaries; changed/unreadable inputs fail closed
  // through the existing render path, and navigation cannot reuse an old view.
  async function refreshForeground(){
    if(currentPage()==='measurement'&&!document.hidden)gpsController?.refreshPendingVisibility();
    const route=location.hash;
    // The manual confirmation is a local draft. Replacing its controls on
    // focus can move the target underneath a pointer before the click arrives.
    const review=currentPage()==='record-review' && state.recordReviewSource==='manual'
      ? app.querySelector('[data-record-review][data-review-source="manual"]') : null;
    await canonical.refresh();
    gpsV2Cache=await gpsV2.readGpsV2Summaries();
    if(location.hash!==route)return;
    if(review && review.isConnected && currentPage()==='record-review' &&
       state.recordReviewSource==='manual' && focusRenderedRoute===route &&
       app.querySelector('[data-record-review]')===review){
      // The stores have refreshed. Keep the original draft, disabled state
      // and focus intact. Saving still revalidates through its normal lock.
      operationGuide.afterRender();
      return;
    }
    // Hash traversal/confirmation can temporarily change the URL before the
    // router has accepted it. A mounted editor owns its draft until the
    // router, not a foreground refresh, disposes it.
    if(app.querySelector('#annotation-editor-root [data-ax-editor]'))return;
    const live=app.querySelector('[data-gps-live-page]');
    if(currentPage()==='measurement'&&gpsController&&live?.dataset.phase===gpsController.state.phase&&live.dataset.pending===String(gpsController.state.permissionPending)&&(gpsController.state.permissionPending||['running','paused'].includes(gpsController.state.phase))){
      // A live session is not a stored-record view. Retain the map, disclosure and focus.
      measurementExperience.updateMeasurementDom(live,gpsController.state,gpsController.elapsed());return;
    }
    const fresh=focusInputSnapshot();
    if(currentPage()==="condition" && fresh!==focusRenderedInputs){
      conditionUi.notice="";
      conditionUi.noticeTarget=null;
    }
    if(fresh!==null&&fresh===focusRenderedInputs&&currentPage()==='learning'&&inquiryIntegration.isMountedLearning(route)){
      focusRenderedRoute=route;return;
    }
    if(fresh!==null&&focusRenderedRoute===route&&fresh===focusRenderedInputs){
      if(currentPage()!=='result')return;
      // Retain the same-result tab and export choices, but re-read the
      // independent annotation store before considering its view current.
      const host=app.querySelector('#activity-result');
      const refresh=resultPostHocRefreshers.get(host);
      if(refresh){await refresh();return;}
      // Non-saved / different result presentations lack this refresher.
      // Retain the original conservative full-render path for those views.
    }
    render();
  }
  window.addEventListener("focus",refreshForeground);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)void refreshForeground();});
  function applyHomeRestLink(destination){
    if(currentPage()==='history'){
      const restId=new URLSearchParams(destination.split('?')[1]||'').get('rest');
      if(restId){const r=restDayStore.readRestDays(onboardStorage);const match=r.ok&&r.records.find(x=>x.id===restId);if(match)Object.assign(historyUi,{month:match.date.slice(0,7),day:Number(match.date.slice(-2)),type:'rest',source:'MANUAL',allMonths:false,query:'',selectedId:match.id});}
    }
  }
  // Explicit route links must not discard an unfinished later report.
  app.addEventListener('click',event=>{
    const editor=app.querySelector('#annotation-editor-root');
    if(!editor||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const anchor=event.target.closest('a[href^="#/"]');
    if(!anchor)return;
    const destination=anchor.getAttribute('href');
    if(restoringRoute){event.preventDefault();event.stopImmediatePropagation();return;}
    if(destination===location.hash||!annotationEditor.annotationHasUnsaved(editor))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(annotationEditor.annotationCanLeave(editor,destination,{preflight:true}))location.hash=destination;
  },true);
  window.addEventListener('beforeunload',event=>{
    if(annotationEditor.annotationHasUnsaved(app.querySelector('#annotation-editor-root'))){event.preventDefault();event.returnValue='';}
  });
  window.addEventListener("hashchange",async()=>{
    operationGuide.stop();
    const destination=location.hash;
    const destinationPosition=readRoutePosition();
    if(restoringRoute){
      restoringRoute=false;
      if(destination===lastRenderedHash&&destinationPosition===routePosition)return;
    }
    const outgoingEditor=app.querySelector('#annotation-editor-root');
    if(outgoingEditor&&destination!==lastRenderedHash&&!annotationEditor.annotationCanLeave(outgoingEditor,destination)){
      // A known traversal is reversible without creating an entry or losing
      // Forward. For an untagged entry (e.g. before boot or a direct fragment
      // assignment), conservatively restore the mounted editor's URL in place;
      // its contents must survive even when the original index is unknown.
      if(destinationPosition!==null&&destinationPosition!==routePosition){
        restoringRoute=true;
        window.history.go(routePosition-destinationPosition);
      }else tagRoutePosition(routePosition,lastRenderedHash);
      return;
    }
    routePosition=destinationPosition??(routePosition+1);
    tagRoutePosition(routePosition);
    if(currentPage()!=='measurement')gpsController?.cancelPending();
    app.querySelector('[data-course-dialog][open]')?.close();state.recordCourseUi.pendingDelete='';
    applyHomeRestLink(destination);
    knowledgeReturn.route(destination);
    inquiryIntegration.onRoute(destination);
    const returningFromConsultation=!!exploreConsultation&&destination===exploreConsultation.route;
    if(location.hash!==exploreConsultationRoute&&!returningFromConsultation)exploreConsultation=null;
    if(currentPage()!=="condition")conditionUi.route=null;
    dismissLegalDialog();
    // The current view disposes its host and closes dialogs synchronously.
    // Seal the outgoing host as well, before any asynchronous record read.
    const outgoingInquiry=app.querySelector('#inquiry-root');
    if(outgoingInquiry){outgoingInquiry.hidden=true;outgoingInquiry.replaceChildren();}
    app.querySelector('main')?.setAttribute('aria-busy','true');
    await canonical.refresh();
    if(currentPage()==='exploration-tree')gpsV2Cache=await gpsV2.readGpsV2Summaries();
    if(location.hash!==destination)return;
    if(currentPage()!=="home")homeUi.guideOpen=false;
    gpsConsentAction="";
    if(currentPage()!=='measurement'&&gpsController?.state.phase==='running'){gpsController.pause();refreshGpsTicker();releaseGpsWakeLock();}
    // GPS saves and deletes show toast; do not immediately erase them on navigation.
    returnedKnowledge=knowledgeReturn.take(destination);
    const previousHash=lastRenderedHash;
    render();state.toast='';
    if(historyReturn&&destination===historyReturn.origin){
      const saved=historyReturn;historyReturn=null;
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(location.hash!==destination)return;
        const root=app.querySelector('#activity-history')?.shadowRoot;
        const row=root&&[...root.querySelectorAll('[data-select-id]')].find(node=>node.dataset.selectId===saved.id);
        const action=historyUi.selectedId===saved.id?root?.querySelector(saved.action==='open'?'[data-open-record]':saved.action==='reflection'?'[data-open-reflections]':'[data-annotate-record]'):null;
        (action||row)?.focus({preventScroll:true});
        window.scrollTo(0,saved.scroll);
      }));
      return;
    }
    if(historyReturn&&destination!==historyReturn.destination)historyReturn=null;
    if(returnedKnowledge){const saved=returnedKnowledge;returnedKnowledge=null;requestAnimationFrame(()=>{if(location.hash!==destination)return;const focus=saved.result?app.querySelector('#activity-result')?.shadowRoot?.querySelector(saved.focus==='record-file'?'[data-result-reflection-entry]':'[data-result-knowledge="'+saved.focus+'"]'):app.querySelector('[data-activity-knowledge]');focus?.focus({preventScroll:true});window.scrollTo(0,saved.scroll);});return;}
    if(returningFromConsultation){exploreConsultation=null;const link=app.querySelector('[data-ex-consultation]');link?.focus({preventScroll:true});link?.scrollIntoView({block:'center',behavior:'instant'});return;}if(location.hash.includes("life=1"))app.querySelector("#interpret-life")?.scrollIntoView({block:"start",behavior:"instant"});else {window.scrollTo(0,0);markRouteArrival(app,previousHash,destination);}});
  applyHomeRestLink(location.hash);
  render();
  window.appBoot?.ready();
})().catch(error=>{
  console.error('アプリの起動処理で問題が発生しました',error);
  window.appBoot?.fail();
});