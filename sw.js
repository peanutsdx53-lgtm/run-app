// Cache only publicly served application resources.
// The cached entry document and registered assets belong to the active release.
// Exact registered aliases share one release-local cache entry per resource.
// Unregistered query revisions are not mapped to a cached resource.
const RELEASE="20261203.11";
const BASE=new URL("./",self.location.href);
const CACHE="running-app-ui-shell-"+encodeURIComponent(BASE.pathname)+"-"+RELEASE;
const ASSETS=["./ui/knowledgeNavigation.js","./ui/unifiedLearningShell.css","./ui/screenHelpAndCards.css","./ui/historyAndLessonLayout.css","./ui/screenTypographyAndActions.css","./","./index.html","./styles.css","./app.js","./pwa.js","./assets/bodyRegionVisuals.js","./ui/homeDashboardLayout.js?v=20261203.11","./ui/homeDashboardDrag.js","./ui/homeExperience.js","./ui/homeExperience.css","./ui/recordExperience.js","./ui/coursePresetStore.js","./ui/recordExperience.css","./ui/gaitExperience.js","./ui/environmentExperience.js","./ui/bodyContextExperience.js","./ui/bodyContextExperience.css","./ui/resultExperience.js","./ui/localInstantDisplay.js","./ui/referenceEvidenceInfo.js","./ui/bodyReferencePresentation.js","./ui/resultInlineStyles.js","./ui/historyExperience.js","./ui/historyInlineStyles.js","./ui/settingsExperience.js","./ui/settingsExperience.css","./ui/dataManagement.js","./ui/portableDataV2.js","./ui/annotationBackup.js","./ui/annotationStore.js","./ui/annotationSchema.js","./ui/annotationReadModel.js","./ui/recordRef.js","./ui/gpsReflectionPreflight.js","./ui/gpsReflectionEventContract.js","./ui/annotationEditor.js","./ui/annotationEditorCore.js","./ui/annotationEditor.css","./ui/explorationLinkPolicy.js","./ui/explorationInquiry.js","./ui/explorationComparisonInquiry.js","./ui/explorationBodyInquiry.js","./ui/explorationConditionInquiry.js","./ui/resultSharingPolicy.js","./ui/dataManagementUi.js","./ui/dataManagement.css","./ui/firstUseExperience.js","./ui/legalDocuments.js","./ui/firstUseExperience.css","./ui/consultationExperience.js","./ui/consultationExperience.css","./ui/explorationReadAdapter.js","./ui/interpretationRules.js","./ui/actionIntentStore.js","./ui/restDayStore.js","./ui/manualRunStore.js","./ui/manualRunLock.js","./ui/manualRunCanonical.js","./ui/runReflection.js","./ui/activityDisplay.js","./ui/regionReferenceComparison.js","./ui/noteRunLink.js","./ui/runQuestionContinuation.js","./ui/conditionJourney.js","./ui/conditionInsights.js","./ui/conditionJourney.css","./ui/mobileInputFocus.css","./ui/buttonContrastSystem.css","./ui/recordReturnActions.css","./ui/screenHelpUnified.css","./ui/recordIcons.js","./ui/recordReviewExperience.js","./ui/recordReviewExperience.css","./ui/rofExperience.js","./ui/rofExperience.css","./ui/gpsPlatform.js","./ui/measurementExperience.js","./ui/gpsLiveMap.js","./ui/gpsMeasurementCore.js","./ui/gpsMeasurementValidation.js","./ui/gpsReplayIndexedDbStore.js","./ui/gpsReplayReference.js","./ui/gpsMeasurementEnergy.js","./ui/gpsEnergyDisplay.js","./ui/gpsDynamicResult.js","./ui/gpsDynamicResult.css","./ui/gpsStorageHealth.js","./ui/measurementExperience.css","./ui/rofJScale.js","./assets/rof/rof-visual-lowest.png","./assets/rof/rof-visual-low.png","./assets/rof/rof-visual-moderate.png","./assets/rof/rof-visual-high.png","./assets/rof/rof-visual-highest.png","./ui/recordDraftReview.js","./core/activity/activityReference.js","./core/activity/running.js","./core/activity/jogging.js","./core/activity/walking.js","./core/runningEvidence/runningEvidenceProductBridge.js","./core/runningEvidence/runningEvidenceEngine.js","./core/runningEvidence/runningEvidenceRegistry.js","./core/internal/mobileWalkJogSpeedModel.js","./manifest.webmanifest","./icons/icon.svg","./icons/icon-192.png","./icons/icon-512.png","./ui/englishUi.js","./ui/actionCopyKeys.js","./ui/englishContextualCopy.js","./ui/englishResultExport.js","./ui/englishRecordHistoryCopy.js","./ui/englishRecordHistoryCopy.js?v=20261202.2.47","./ui/englishResultCopy.js","./ui/englishGpsExplorationCopy.js","./ui/englishSettingsCopy.js","./ui/englishSettingsCopy.js?v=20261202.2.44","./ui/englishGuideCopy.js","./ui/englishGuideCopy.js?v=20261202.2.44","./ui/englishSharingCopy.js","./ui/englishSharingCopy.js?v=20261202.2.28","./ui/responsiveFeatureLayout.css","./ui/responsiveFeatureLayout.css?v=20261202.2.30","./ui/englishConsultationReport.js","./ui/englishErrorsCopy.js","./ui/englishErrorsCopy.js?v=20261202.2.46","./ui/englishLegalDocuments.js","./ui/englishLegalDocuments.js?v=20261203.2","./ui/englishOnboardingCopy.js","./ui/englishOnboardingCopy.js?v=20261203.11","./ui/englishRecordingCopy.js","./ui/englishConditionsCopy.js?v=20261203.11","./ui/englishHomeDataCopy.js","./ui/englishHomeDataCopy.js?v=20261203.11","./ui/englishBackupCopy.js","./ui/englishGpsCopy.js","./ui/englishAnnotationCopy.js","./ui/englishAnnotationCopy.js?v=20261202.2.46","./ui/englishInquiryCopy.js","./ui/englishAppShellCopy.js?v=20261203.11","./manifest.en.webmanifest","./manifest.webmanifest?v=20261202.2.10","./pwa.js?v=20261203.11","./styles.css?v=20261202.2.39","./ui/actionIntentStore.js?v=20261202.2","./ui/annotationEditor.css?v=20261202.2.30","./ui/annotationEditor.js?v=20261202.2.36","./ui/bodyContextExperience.css?v=20261202.2.30","./ui/bodyContextExperience.js?v=20261202.2.33","./ui/conditionInsights.js?v=20261202.2","./ui/conditionJourney.css?v=20261202.2.25","./ui/conditionJourney.js?v=20261203.11","./ui/consultationExperience.css?v=20261202.2.30","./ui/consultationExperience.js?v=20261202.2.37","./ui/coursePresetStore.js?v=20261202.2","./ui/dataManagement.css?v=20261202.2.11","./ui/dataManagementUi.js?v=20261202.2","./ui/englishBackupCopy.js?v=20261202.2.35","./ui/englishGpsExplorationCopy.js?v=20261202.2.43","./ui/environmentExperience.css?v=20261202.2.22","./ui/environmentExperience.js?v=20261203.11","./ui/explorationLinkPolicy.js?v=20261202.2.05","./ui/firstUseExperience.css?v=20261203.11","./ui/firstUseExperience.js?v=20261203.11","./ui/gaitExperience.css?v=20261202.2.06","./ui/gaitExperience.js?v=20261202.2.30","./ui/gpsDynamicResult.css?v=20261202.2.32","./ui/gpsDynamicResult.js?v=20261202.2.30","./ui/gpsMeasurementCore.js?v=20261202.2","./ui/gpsPlatform.js?v=20261202.2.03","./ui/gpsStorageHealth.js?v=20261202.2.02","./ui/homeExperience.css?v=20261203.11","./ui/homeExperience.js?v=20261203.11","./ui/interpretationRules.js?v=20261202.2.30","./ui/legalDocuments.js?v=20261203.2","./ui/manualRunStore.js?v=20261202.2","./ui/measurementExperience.css?v=20261202.2","./ui/mobileInputFocus.css?v=20261202.2.01","./ui/buttonContrastSystem.css?v=20261202.2","./ui/recordReturnActions.css?v=20261202.2.22","./ui/screenHelpUnified.css?v=20261203.11","./ui/portableDataV2.js?v=20261202.2.30","./ui/recordExperience.css?v=20261203.11","./ui/recordExperience.js?v=20261203.11","./ui/recordIcons.js?v=20261202.2.04","./ui/recordReviewExperience.css?v=20261202.2.30","./ui/rofExperience.css?v=20261202.2.21","./ui/rofExperience.js?v=20261202.2.42","./ui/screenHelpAndCards.css?v=20261202.2.07","./ui/screenTypographyAndActions.css?v=20261203.11","./ui/historyAndLessonLayout.css?v=20261202.2.08","./ui/settingsExperience.css?v=20261202.2.30","./ui/settingsExperience.js?v=20261203.11","./ui/unifiedLearningShell.css?v=20261202.2.18","./ui/recordReviewExperience.js?v=20261203.11","./ui/measurementExperience.js?v=20261203.11","./ui/gpsReplayIndexedDbStore.js?v=20261202.2","./ui/saveReviewShared.js","./ui/saveReviewShared.css","./ui/saveReviewShared.js?v=20261202.2.12","./ui/saveReviewShared.css?v=20261202.2.12","./app.js?v=20261203.11","./ui/actionCopyKeys.js?v=20261202.2.19","./ui/resultExperience.js?v=20261203.11","./ui/historyExperience.js?v=20261203.11","./ui/historyGpsAdapter.js","./ui/historyGpsAdapter.js?v=20261202.2.13","./ui/gpsReflectionScreen.js","./ui/gpsPrivatePortableUiFlow.js","./ui/gpsReflectionBackupScope.js","./ui/gpsReflectionBackupSnapshot.js","./ui/gpsReflectionPortableV3.js","./ui/gpsPrivateAtomicRestore.js","./ui/englishUi.js?v=20261203.11","./ui/englishRecordingCopy.js?v=20261203.11","./ui/englishGpsCopy.js?v=20261202.2","./ui/inquiryIntegration.js","./ui/inquiryNotes.js","./ui/sessionReceiptCleanup.js","./ui/inquiryTopics.js","./ui/explorationContent.js","./ui/explorationCatalog.js","./ui/explorationContentView.js","./ui/explorationContentView.css","./ui/explorationEvidenceView.js","./ui/learningContent.js","./ui/learningContentView.js","./ui/learningContentView.css","./ui/learningContentView.css?v=20261203.11","./ui/explorationContentView.css?v=20261203.11","./ui/environmentPhotos.js","./assets/environment/01_surface_asphalt.jpg","./assets/environment/02_surface_packed_gravel.jpg","./assets/environment/03_surface_wet_cracks.jpg","./assets/environment/04_weather_sun_and_shade.jpg","./ui/editorialPhotos.js","./assets/editorial/ATTRIBUTION.json","./assets/editorial/track-day-thumb.webp","./assets/editorial/track-day-article.webp","./assets/editorial/hill-road-thumb.webp","./assets/editorial/hill-road-article.webp","./assets/editorial/water-outdoor-thumb.webp","./assets/editorial/water-outdoor-article.webp","./assets/editorial/track-night-thumb.webp","./assets/editorial/track-night-article.webp","./assets/editorial/sleep-thumb.webp","./assets/editorial/sleep-article.webp","./assets/editorial/existing-surface-thumb.webp","./assets/editorial/existing-weather-thumb.webp","./assets/editorial/walk-article.webp","./assets/editorial/banana-article.webp","./assets/editorial/walk-thumb.webp","./assets/editorial/banana-thumb.webp","./ui/englishContextualCopy.js?v=20261203.4","./ui/englishResultCopy.js?v=20261203.4","./ui/historyInlineStyles.js?v=20261203.4","./ui/resultInlineStyles.js?v=20261203.4","./ui/homeDashboardLayout.js"];
const shellURL=new URL("./index.html",BASE).href;
const assetAliases=new Map();
const resourceKeys=new Map();
for(const name of ASSETS){
 const url=new URL(name,BASE);
 const path=url.pathname===BASE.pathname?new URL(shellURL).pathname:url.pathname;
 const key=resourceKeys.get(path);
 if(!key||url.searchParams.has("v"))resourceKeys.set(path,url.pathname===BASE.pathname?shellURL:url.href);
}
for(const name of ASSETS){
 const url=new URL(name,BASE);
 const path=url.pathname===BASE.pathname?new URL(shellURL).pathname:url.pathname;
 assetAliases.set(url.href,resourceKeys.get(path));
}
const cacheKeys=[...new Set(assetAliases.values())];
// Expose only the build identifier; never send stored records to the page.
self.addEventListener("message",event=>{
 const request=event.data?.type;
 const type=request==="RUNNING_APP_GET_RELEASE"?"RUNNING_APP_RELEASE":null;
 if(type)event.ports?.[0]?.postMessage({type,release:RELEASE});
});
self.addEventListener("install",event=>event.waitUntil(
 caches.open(CACHE).then(cache=>cache.addAll(cacheKeys.map(url=>new Request(url,{cache:"reload"})))).then(()=>self.skipWaiting())
));
self.addEventListener("activate",event=>event.waitUntil(Promise.all([
 caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("running-app-ui-shell-")&&k!==CACHE).map(async k=>{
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
  const activeCache=await caches.open(CACHE);
  // Keep the installed entry document in the same release as its modules.
  const knownKey=req.mode==="navigate"&&(url.pathname===BASE.pathname||url.pathname===new URL(shellURL).pathname)?shellURL:assetAliases.get(url.href);
  if(knownKey){
   const cachedVersion=await activeCache.match(knownKey);
   if(cachedVersion)return cachedVersion;
  }
  try{
   const response=await fetch(new Request(knownKey||req,{cache:"no-cache"}));
   if(response.ok&&knownKey)await activeCache.put(knownKey,response.clone());
   return response;
  }catch{
   const cached=knownKey?await activeCache.match(knownKey):null;
   return cached||Response.error();
  }
 })());
});
