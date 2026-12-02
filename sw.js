// Cache only publicly served application resources.
// Navigation revalidates; explicitly precached code is served from the active release.
// Cache each resource once by its unversioned URL, plus the exact versioned URLs
// referenced by the current application. Query revisions are distinct offline keys.
const CACHE="running-app-ui-shell-20261202.2";
const BASE=new URL("./",self.location.href);
const ASSETS=["./ui/unifiedLearningShell.css","./ui/screenHelpAndCards.css","./ui/historyAndLessonLayout.css","./ui/screenTypographyAndActions.css","./","./index.html","./styles.css","./app.js","./pwa.js","./assets/bodyRegionVisuals.js","./ui/homeDashboardLayout.js","./ui/homeDashboardDrag.js","./ui/homeExperience.js","./ui/homeExperience.css","./ui/recordExperience.js","./ui/coursePresetStore.js","./ui/recordExperience.css","./ui/gaitExperience.js","./ui/environmentExperience.js","./ui/bodyContextExperience.js","./ui/bodyContextExperience.css","./ui/resultExperience.js","./ui/localInstantDisplay.js","./ui/referenceEvidenceInfo.js","./ui/bodyReferencePresentation.js","./ui/resultInlineStyles.js","./ui/historyExperience.js","./ui/historyInlineStyles.js","./ui/settingsExperience.js","./ui/settingsExperience.css","./ui/dataManagement.js","./ui/portableDataV2.js","./ui/annotationBackup.js","./ui/annotationStore.js","./ui/annotationSchema.js","./ui/annotationReadModel.js","./ui/recordRef.js","./ui/gpsReflectionPreflight.js","./ui/gpsReflectionEventContract.js","./ui/annotationEditor.js","./ui/annotationEditorCore.js","./ui/annotationEditor.css","./ui/explorationLinkPolicy.js","./ui/explorationInquiry.js","./ui/explorationComparisonInquiry.js","./ui/explorationBodyInquiry.js","./ui/explorationConditionInquiry.js","./ui/resultSharingPolicy.js","./ui/dataManagementUi.js","./ui/dataManagement.css","./ui/firstUseExperience.js","./ui/legalDocuments.js","./ui/firstUseExperience.css","./ui/consultationExperience.js","./ui/consultationExperience.css","./ui/explorationReadAdapter.js","./ui/interpretationRules.js","./ui/actionIntentStore.js","./ui/restDayStore.js","./ui/manualRunStore.js","./ui/manualRunLock.js","./ui/manualRunCanonical.js","./ui/runReflection.js","./ui/regionReferenceComparison.js","./ui/noteRunLink.js","./ui/runQuestionContinuation.js","./ui/conditionJourney.js","./ui/conditionInsights.js","./ui/conditionJourney.css","./ui/mobileInputFocus.css","./ui/buttonContrastSystem.css","./ui/recordReturnActions.css","./ui/screenHelpUnified.css","./ui/recordIcons.js","./ui/recordReviewExperience.js","./ui/recordReviewExperience.css","./ui/rofExperience.js","./ui/rofExperience.css","./ui/gpsPlatform.js","./ui/measurementExperience.js","./ui/gpsLiveMap.js","./ui/gpsMeasurementCore.js","./ui/gpsMeasurementValidation.js","./ui/gpsReplayIndexedDbStore.js","./ui/gpsReplayReference.js","./ui/gpsMeasurementEnergy.js","./ui/gpsEnergyDisplay.js","./ui/gpsDynamicResult.js","./ui/gpsDynamicResult.css","./ui/gpsStorageHealth.js","./ui/measurementExperience.css","./ui/rofJScale.js","./assets/rof/rof-visual-lowest.png","./assets/rof/rof-visual-low.png","./assets/rof/rof-visual-moderate.png","./assets/rof/rof-visual-high.png","./assets/rof/rof-visual-highest.png","./ui/recordDraftReview.js","./core/activity/activityReference.js","./core/activity/running.js","./core/activity/jogging.js","./core/activity/walking.js","./core/runningEvidence/runningEvidenceProductBridge.js","./core/runningEvidence/runningEvidenceEngine.js","./core/runningEvidence/runningEvidenceRegistry.js","./core/internal/mobileWalkJogSpeedModel.js","./manifest.webmanifest","./icons/icon.svg","./icons/icon-192.png","./icons/icon-512.png","./ui/englishUi.js","./ui/actionCopyKeys.js","./ui/englishContextualCopy.js","./ui/englishContextualCopy.js?v=20261202.2.29","./ui/englishResultExport.js","./ui/englishRecordHistoryCopy.js","./ui/englishRecordHistoryCopy.js?v=20261202.2.47","./ui/englishResultCopy.js","./ui/englishResultCopy.js?v=20261202.2.23","./ui/englishGpsExplorationCopy.js","./ui/englishSettingsCopy.js","./ui/englishSettingsCopy.js?v=20261202.2.44","./ui/englishGuideCopy.js","./ui/englishGuideCopy.js?v=20261202.2.44","./ui/englishSharingCopy.js","./ui/englishSharingCopy.js?v=20261202.2.28","./ui/responsiveFeatureLayout.css","./ui/responsiveFeatureLayout.css?v=20261202.2.30","./ui/englishConsultationReport.js","./ui/englishErrorsCopy.js","./ui/englishErrorsCopy.js?v=20261202.2.46","./ui/englishLegalDocuments.js","./ui/englishLegalDocuments.js?v=20261202.2.16","./ui/englishOnboardingCopy.js","./ui/englishOnboardingCopy.js?v=20261202.2.45","./ui/englishRecordingCopy.js","./ui/englishConditionsCopy.js?v=20261202.2.35","./ui/englishHomeDataCopy.js","./ui/englishHomeDataCopy.js?v=20261202.2.27","./ui/englishBackupCopy.js","./ui/englishGpsCopy.js","./ui/englishAnnotationCopy.js","./ui/englishAnnotationCopy.js?v=20261202.2.46","./ui/englishInquiryCopy.js","./ui/englishAppShellCopy.js","./manifest.en.webmanifest","./manifest.webmanifest?v=20261202.2.10","./pwa.js?v=20261202.2","./styles.css?v=20261202.2.39","./ui/actionIntentStore.js?v=20261202.2","./ui/annotationEditor.css?v=20261202.2.30","./ui/annotationEditor.js?v=20261202.2.36","./ui/bodyContextExperience.css?v=20261202.2.30","./ui/bodyContextExperience.js?v=20261202.2.33","./ui/conditionInsights.js?v=20261202.2","./ui/conditionJourney.css?v=20261202.2.25","./ui/conditionJourney.js?v=20261202.2.26","./ui/consultationExperience.css?v=20261202.2.30","./ui/consultationExperience.js?v=20261202.2.37","./ui/coursePresetStore.js?v=20261202.2","./ui/dataManagement.css?v=20261202.2.11","./ui/dataManagementUi.js?v=20261202.2","./ui/englishBackupCopy.js?v=20261202.2.35","./ui/englishGpsExplorationCopy.js?v=20261202.2.43","./ui/environmentExperience.css?v=20261202.2.22","./ui/environmentExperience.js?v=20261202.2.22","./ui/explorationLinkPolicy.js?v=20261202.2.05","./ui/firstUseExperience.css?v=20261202.2.20","./ui/firstUseExperience.js?v=20261202.2.30","./ui/gaitExperience.css?v=20261202.2.06","./ui/gaitExperience.js?v=20261202.2.30","./ui/gpsDynamicResult.css?v=20261202.2.32","./ui/gpsDynamicResult.js?v=20261202.2.30","./ui/gpsMeasurementCore.js?v=20261202.2","./ui/gpsPlatform.js?v=20261202.2.03","./ui/gpsStorageHealth.js?v=20261202.2.02","./ui/historyInlineStyles.js?v=20261202.2.17","./ui/homeExperience.css?v=20261202.2.40","./ui/homeExperience.js?v=20261202.2","./ui/interpretationRules.js?v=20261202.2.30","./ui/legalDocuments.js?v=20261202.2","./ui/manualRunStore.js?v=20261202.2","./ui/measurementExperience.css?v=20261202.2","./ui/mobileInputFocus.css?v=20261202.2.01","./ui/buttonContrastSystem.css?v=20261202.2","./ui/recordReturnActions.css?v=20261202.2.22","./ui/screenHelpUnified.css?v=20261202.2.14","./ui/portableDataV2.js?v=20261202.2.30","./ui/recordExperience.css?v=20261202.2.31","./ui/recordExperience.js?v=20261202.2.38","./ui/recordIcons.js?v=20261202.2.04","./ui/recordReviewExperience.css?v=20261202.2.30","./ui/resultInlineStyles.js?v=20261202.2.15","./ui/rofExperience.css?v=20261202.2.21","./ui/rofExperience.js?v=20261202.2.42","./ui/screenHelpAndCards.css?v=20261202.2.07","./ui/screenTypographyAndActions.css?v=20261202.2.09","./ui/historyAndLessonLayout.css?v=20261202.2.08","./ui/settingsExperience.css?v=20261202.2.30","./ui/settingsExperience.js?v=20261202.2","./ui/unifiedLearningShell.css?v=20261202.2.18","./ui/recordReviewExperience.js?v=20261202.2.34","./ui/measurementExperience.js?v=20261202.2","./ui/gpsReplayIndexedDbStore.js?v=20261202.2","./ui/saveReviewShared.js","./ui/saveReviewShared.css","./ui/saveReviewShared.js?v=20261202.2.12","./ui/saveReviewShared.css?v=20261202.2.12","./app.js?v=20261202.2","./ui/actionCopyKeys.js?v=20261202.2.19","./ui/resultExperience.js?v=20261202.2.41","./ui/historyExperience.js?v=20261202.2.30","./ui/historyGpsAdapter.js","./ui/historyGpsAdapter.js?v=20261202.2.13","./ui/gpsReflectionScreen.js","./ui/gpsPrivatePortableUiFlow.js","./ui/gpsReflectionBackupScope.js","./ui/gpsReflectionBackupSnapshot.js","./ui/gpsReflectionPortableV3.js","./ui/gpsPrivateAtomicRestore.js","./ui/englishUi.js?v=20261202.2.48","./ui/englishRecordingCopy.js?v=20261202.2.24","./ui/englishGpsCopy.js?v=20261202.2","./ui/inquiryIntegration.js","./ui/inquiryNotes.js","./ui/previousNamespaceCleanup.js","./ui/inquiryTopics.js","./ui/explorationContent.js","./ui/explorationCatalog.js","./ui/explorationContentView.js","./ui/explorationContentView.css","./ui/explorationEvidenceView.js","./ui/learningContent.js","./ui/learningContentView.js","./ui/learningContentView.css","./ui/learningContentView.css?v=20261202.2","./ui/explorationContentView.css?v=20261202.2","./ui/environmentPhotos.js","./assets/environment/01_surface_asphalt.jpg","./assets/environment/02_surface_packed_gravel.jpg","./assets/environment/03_surface_wet_cracks.jpg","./assets/environment/04_weather_sun_and_shade.jpg"];
const shellURL=new URL("./index.html",BASE).href;
const precachedCodeURLs=new Set(ASSETS.filter(name=>/\.(?:js|css)(?:\?|$)/.test(name)).map(name=>new URL(name,BASE).href));
// Expose only the build identifier; never send stored records to the page.
self.addEventListener("message",event=>{
 const request=event.data?.type;
 // Historical update handshake only: an already-open previous page must still
 // receive the new release notification before it reloads.
 const type=request==="RUNNING_APP_GET_RELEASE"?"RUNNING_APP_RELEASE":request==="RUNLOAD_GET_RELEASE"?"RUNLOAD_RELEASE":null;
 if(type)event.ports?.[0]?.postMessage({type,release:CACHE.slice("running-app-ui-shell-".length)});
});
self.addEventListener("install",event=>event.waitUntil(
 caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(name=>new URL(name,BASE).href))).then(()=>self.skipWaiting())
));
self.addEventListener("activate",event=>event.waitUntil(Promise.all([
 caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith("running-app-ui-shell-")||k.startsWith("runload-ui-next-shell-"))&&k!==CACHE).map(async k=>{
  const entries=await (await caches.open(k)).keys();
  // CacheStorage is origin-wide; never delete another path's cache.
  const own=entries.length>0&&entries.every(req=>{const url=new URL(req.url);return url.origin===BASE.origin&&url.pathname.startsWith(BASE.pathname)})&&entries.some(req=>new URL(req.url).href===shellURL);
  if(own)await caches.delete(k);
 }))),
 self.clients.claim()
])));
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin||!url.pathname.startsWith(BASE.pathname))return;
 event.respondWith((async()=>{
  // All explicitly precached code and CSS belong to the active release,
  // including unversioned module imports. Avoid failed concurrent network
  // requests during offline startup. Never use another release's cache.
  // Navigation and non-code resources retain network revalidation.
  if(precachedCodeURLs.has(url.href)||(url.searchParams.has("v")&&/\.(?:js|css|webmanifest)$/.test(url.pathname))){
   const activeCache=await caches.open(CACHE);
   const cachedVersion=await activeCache.match(req);
   if(cachedVersion)return cachedVersion;
  }
  try{
   const response=await fetch(new Request(req,{cache:"no-cache"}));
   if(response.ok){
    const copy=response.clone();
    const cache=await caches.open(CACHE);
    await cache.put(req.mode==="navigate"?shellURL:req,copy);
   }
   return response;
  }catch{
   const cached=await (await caches.open(CACHE)).match(req.mode==="navigate"?shellURL:req);
   return cached||Response.error();
  }
 })());
});
// 2026-11-11: refresh installed optional post-hoc and result action layout, both languages.
