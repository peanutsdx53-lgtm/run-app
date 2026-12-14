// RC11: scoped reproducibility checks. Presence is not functional acceptance.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const [base,out]=process.argv.slice(2);
const read=(dir,file)=>fs.readFileSync(path.join(base,dir,file));
const save=(name,obj)=>fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(obj,null,2)+'\n');
const rows=[["F01",["Q01","Q11"],["S01"],[["ui/firstUseExperience.js","renderFirstUse"],["ui/firstUseExperience.js","firstUseSequence"]]],
["F02",["Q01","Q06","Q11"],["S03","S04","S05","S07","S08"],[["ui/recordExperience.js","manualPage"],["ui/manualRunStore.js","validateManualRunDraft"],["ui/manualRunStore.js","saveManualRun"]]],
["F03",["Q03"],["S06","S22"],[["ui/rofJScale.js","isValidRofJ"],["ui/rofExperience.js","recordRofInput"],["ui/rofExperience.js","clearRofScore"]]],
["F04",["Q02"],["S09"],[["ui/resultExperience.js","mountResult"],["ui/resultSharingPolicy.js","sourceProvenance"]]],
["F05",["Q04"],["S09"],[["core/runningEvidence/runningEvidenceEngine.js","evaluateRunningRegion"],["ui/bodyReferencePresentation.js","bodyReferenceColor"]]],
["F06",["Q04","Q10"],["S09","C01"],[["ui/referenceEvidenceInfo.js","describeRegionEvidence"],["ui/knowledgeNavigation.js","referenceKnowledge"]]],
["F07",["Q05","Q07"],["S10","P04"],[["ui/historyExperience.js","filterRecords"],["ui/historyExperience.js","lookupRecord"]]],
["F08",["Q05"],["S09","S10"],[["ui/runReflection.js","compareSavedRuns"],["ui/regionReferenceComparison.js","compareBodyReferenceRows"]]],
["F09",["Q06"],["S14"],[["ui/homeExperience.js","conditionEntryFromForm"],["ui/homeExperience.js","saveCondition"]]],
["F10",["Q06"],["S14","S12"],[["ui/explorationEvidenceView.js","projectEvidence"],["ui/explorationReadAdapter.js","readLifeEntries"],["ui/conditionJourney.js","prepareConditionJourney"]]],
["F11",["Q10"],["S11"],[["ui/explorationV2Data.js","EXPLORATION_V2"],["ui/explorationV2Model.js","findArticles"],["ui/explorationV2Screen.js","parseExplorationV2Route"],["ui/inquiryIntegration.js","relatedFor"]]],
["F12",["Q10"],["S12","C01","C02"],[["ui/explorationV2Model.js","renderArticle"],["ui/explorationV2Model.js","renderSupplement"],["ui/explorationV2Screen.js","render"],["ui/inquiryIntegration.js","mountLearn"],["ui/learningContentView.js","mountLearningContent"]]],
["F13",["Q07","Q10"],[],[["ui/explorationV2Screen.js","capture"],["ui/explorationV2Screen.js","restore"],["ui/explorationV2Screen.js","back"],["ui/knowledgeNavigation.js","restoreResultSelection"],["ui/inquiryIntegration.js","mountExplore"]]],
["F14",["Q08"],["S13","P04","S21"],[["ui/runFileDraft.js","createRunFileSession"],["ui/runFilePersistence.js","createRunFilePersistence"],["ui/explorationV2Host.js","changeNote"],["ui/runArticle.js","makeUnifiedReflection"],["ui/gpsReflectionScreen.js","changeGpsInquiryNote"]]],
["F15",["Q09"],["S13","S09"],[["ui/runQuestionContinuation.js","candidateQuestions"],["ui/runQuestionContinuation.js","saveRunQuestionContinuation"],["ui/resultExperience.js","questionPanel"],["app.js","onContinueQuestion"]]],
["F16",["Q01","Q07","Q11"],["S02","P03","P04"],[["ui/homeExperience.js","homeStartActions"],["ui/homeExperience.js","latestCard"],["app.js","mobileNav"],["ui/homeExperience.js","practiceCalendarCard"],["ui/homeExperience.js","reflectionCard"]]],
["F17",["Q11"],["S02"],[["ui/homeExperience.js","achievementSummary"],["ui/homeExperience.js","achievementCard"]]],
["F18",["Q11"],["S02"],[["ui/homeDashboardLayout.js","editHomeDashboardLayout"],["ui/homeDashboardDrag.js","bindHomeDashboardDrag"],["ui/homeDashboardLayout.js","HOME_DASHBOARD_WIDGETS"]]],
["F19",["Q11"],["S17","S22"],[["ui/gpsMeasurementCore.js","createGpsSession"],["ui/measurementExperience.js","measurementPage"]]],
["F20",["Q11"],["S05"],[["ui/coursePresetStore.js","applyCoursePreset"],["ui/coursePresetStore.js","saveCoursePreset"]]],
["F22",["Q13"],["S15","S19"],[["ui/consultationExperience.js","mountConsultation"],["ui/consultationExperience.js","consultationChoiceLabels"]]],
["F23",["Q13"],["S16","P01"],[["ui/dataManagement.js","planPortableRestore"],["ui/dataManagement.js","restorePortableBackup"],["ui/dataManagement.js","removeAllPortableData"]]],
["F24",["Q13"],["S20"],[["sw.js","cache.addAll"],["pwa.js","registerAfterReady"],["pwa.js","registerAfterReady"]]],
["F25",["Q13"],["S19"],[["ui/resultExperience.js","saveCard"],["ui/resultSharingPolicy.js","resultExportDisclosure"]]],
["F26",["Q14"],["S20"],[["ui/desktopContentLayout.css","max-width"],["ui/screenHelpUnified.css","font-size"],["ui/consultationExperience.css","@media"]]],
["G01",["Q05"],[],[["ui/regionReferenceComparison.js","signature"]]],
["G02",["Q05","Q07","Q08","Q09"],["S13","P04"],[["ui/recordRef.js","normalizeRecordRef"],["ui/explorationV2Host.js","readNotes"],["ui/runFilePersistence.js","createRunFilePersistence"],["ui/explorationV2Screen.js","openRunFile"]]],
["G03",["Q07","Q13"],[],[["ui/manualRunLock.js","withManualRunWriteLock"],["ui/manualRunCanonical.js","mutate"]]],
["G04",["Q03"],[],[["ui/rofExperience.js","setRofTiming"],["ui/manualRunStore.js","correctSavedRof"]]],
["G05",["Q04"],[],[["core/runningEvidence/runningEvidenceRegistry.js","SCIENCE_REGISTRY_VERSION"],["core/runningEvidence/runningEvidenceEngine.js","RUNNING_MODEL_VERSION"]]],
["G06",["Q10"],["S12","C01"],[["ui/explorationV2Data.js","EXPLORATION_V2"],["ui/explorationV2Model.js","renderSupplement"],["ui/explorationV2Model.js","supplementBridge"],["ui/learningContent.js","LESSON_CONTENT"]]],
["G07",["Q01","Q02","Q14"],[],[["app.js","pageLabels"],["ui/resultExperience.js","mountResult"]]],
["G09",["Q01","Q03","Q05","Q13"],[],[["ui/recordRef.js","normalizeRecordRef"],["ui/manualRunCanonical.js","readCanonical"],["ui/dataManagement.js","DATA_KEYS"],["ui/practiceStore.js","writeWeek"],["ui/runArticle.js","makeUnifiedReflection"]]],
["G10",["Q08","Q09","Q11"],[],[["ui/runFileDraft.js","createRunFileSession"],["ui/runFilePersistence.js","createRunFilePersistence"],["ui/explorationV2Host.js","changeNote"],["ui/runArticle.js","makeUnifiedReflection"],["ui/gpsReflectionScreen.js","changeGpsInquiryNote"]]]];
const screens=[["S01",["F01"]],["S02",["F16","F17","F18","P03","P04"]],["S03",["F02"]],["S04",["F02"]],["S05",["F02","F20"]],["S06",["F03"]],["S07",["F02"]],["S08",["F02"]],["S09",["F04","F05","F06","F08","F15"]],["S10",["F07","F08"]],["S11",["F11"]],["S12",["F12","G06","F10"]],["S13",["F14","F15","G02"]],["S14",["F09","F10"]],["S15",["F22"]],["S16",["F23"]],["S17",["F19"]],["S19",["F22","F25"]],["S20",["F26","F24"]],["C01",["F06","F12","F13","G06"]],["C02",["F12","F13"]],["P01",["P01","F23","G09"]],["P02",["P02"]],["P03",["P03","F16","G09"]],["P04",["P04","F07","F14","G02","G09","F16"]],["S21",["F14","G09"]],["S22",["F19","F03","G04","G09"]]];
const reconciled=["C01-F06","P01-F23","P04-F07","P04-G02","S22-F19","S22-F03","P04-F16","S09-F15"];
const refs={
  "core/internal/mobileWalkJogRegistry.js": "5e63bf8443ee7c0064d648c1d1e2e0b986517ea3",
  "core/internal/mobileWalkJogSpeedModel.js": "6aaa37ed62132a0181b19130570acba353dbfcc2",
  "core/runningEvidence/runningEvidenceEngine.js": "a1d37349f660aa01bc89bd8bed0147d88ed9c1e9",
  "core/runningEvidence/runningEvidenceRegistry.js": "2e8069ad4e447c824c3cb5203e59580febe65cac"
};
const files=fs.readFileSync(path.join(out,'actual.tsv'),'utf8').trim().split('\n').map(line=>line.split('\t')[2]);
const previous=fs.readdirSync(path.join(base,'old'),{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>path.relative(path.join(base,'old'),path.join(f.parentPath,f.name)));
assert.deepEqual(files.slice().sort(),previous.sort());
const changed=files.filter(f=>!read('old',f).equals(read('candidate',f)));
const assets=files.filter(f=>f.startsWith('assets/'));
assert.equal(changed.length,30);
assert.equal(assets.length,47);
assert.equal(assets.filter(f=>f.startsWith('assets/rof/')).length,5);
assert.deepEqual(assets.filter(f=>changed.includes(f)),[]);
for(const [f,sha] of Object.entries(refs)){
 const b=read('candidate',f);
 assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),sha);
 assert(!changed.includes(f));
}
save('identity',{changed,assets,refs});
console.log('Identity PASS: 236 paths, 30 modified, 47 unchanged assets including 5 ROF, 4 science blobs unchanged');
const forward=rows.flatMap(([id,,ids])=>ids.map(s=>s+'-'+id));
const reverse=screens.flatMap(([s,ids])=>ids.map(id=>s+'-'+id));
const other=reverse.filter(x=>!forward.includes(x));
const cross=other.filter(x=>!x.includes('-P'));
const product=other.filter(x=>x.includes('-P'));
assert.deepEqual(forward.filter(x=>!reverse.includes(x)),[]);
assert.deepEqual(reconciled.filter(x=>!forward.includes(x)),[]);
assert.deepEqual(cross.sort(),['C01-F13','C02-F13','P01-G09','P03-G09','P04-G09','S21-G09','S22-G04','S22-G09']);
assert.deepEqual(product.sort(),['P01-P01','P02-P02','P03-P03','P04-P04','S02-P03','S02-P04']);
const anchors=rows.flatMap(([id,,,list])=>list.map(([file,symbol])=>{
 const position=read('candidate',file).toString().split('\n').findIndex(line=>line.includes(symbol));
 assert(position>=0,id+' '+file+' '+symbol);
 return {id,file,symbol,firstTextMatch:position+1};
}));
const counts=[new Set(rows.map(x=>x[0])).size,new Set(screens.map(x=>x[0])).size,rows.flatMap(x=>x[1]).length,new Set(forward).size,new Set(reverse).size,anchors.length,new Set(anchors.map(a=>a.file+' '+a.symbol)).size];
assert.deepEqual(counts,[34,27,53,47,61,100,88]);
save('trace',{rows,screens,reconciled,forward,cross,product,anchors,counts,scope:'Static text hits only. Normal and negative behavioral tests require separate evidence.'});
console.log('Trace PASS: 34 IDs, 27 screens, 53 question links, 47 direct links, 8 cross-cutting and 6 auxiliary reverse links, 100 anchors, 88 distinct locations');
const moduleAt=(d,name)=>import(pathToFileURL(path.join(base,d,'ui',name+'.js')));
const [now,old,{EXPLORATION_V2:{articles}},{LESSON_CONTENT,LESSON_SOURCES}]=await Promise.all([moduleAt('candidate','explorationV2Model'),moduleAt('old','explorationV2Model'),moduleAt('candidate','explorationV2Data'),moduleAt('candidate','learningContent')]);
assert.deepEqual(articles.map(a=>[a.id,a.topicId]).sort(),[["A01","running-effort"],["A02","distance-time-pace"],["A03","felt-fatigue"],["A04","saved-comparison"],["A05","reference-reading"],["B01","body-movement"],["B02","body-knee-lower-leg"],["B03","body-ankle-foot"],["B04","body-posture"],["B05","recovery-discomfort"],["B06","conditioning-strength"],["B07","practice-boundaries"],["C01","slope-running"],["C02","course-surface"],["C03","course-location"],["C04","course-weather"],["C05","running-shoes"],["D01","life-food"],["D02","hydration"],["D03","sleep-recovery"],["D04","recovery-rest"],["D05","goal-meaning"]].sort());
assert.deepEqual(LESSON_CONTENT.map(x=>x.id).sort(),["pace-basics","record-origin-missing","step-pace","running-motion-basics","speed-motion","joint-work","muscle-signal","tissue-stress","tendon-strain","sole-force","slope-body","surface-measures","weather-safety","effort-fatigue-recovery","sleep-rest","exercise-safety","distance-patterns","perceived-intensity","fueling-basics","conditioning","activity-types"].sort());
for(const lesson of LESSON_CONTENT){
 for(const f of ['concept','example','limit']){
  assert.equal(lesson[f].length,2);
  assert(lesson[f].every(v=>typeof v==='string'&&v.trim()));
 }
 assert(lesson.sources.length&&lesson.sources.every(k=>Object.hasOwn(LESSON_SOURCES,k)));
}
const links=[],checks=[];
for(const {id,topicId,content} of articles)for(const language of ['ja','en']){
 for(const canWrite of [false,true]){
  const html=now.renderArticle(topicId,{language,canWrite});
  assert(html&&html===old.renderArticle(topicId,{language,canWrite}),id+' article '+language);
  assert.equal(html.includes('data-v2-open-runfile'),canWrite&&id!=='B07');
 }
 const sup=now.renderSupplement(topicId,language);
 assert(sup&&sup===old.renderSupplement(topicId,language),id+' supplement '+language);
 checks.push({id,language,bridge:sup.includes('data-xv2-bridge')});
 for(const m of content[language].references.html.matchAll(/href="([^"]+)"/g))links.push({id,language,url:m[1].replaceAll('&amp;','&')});
}
for(const bad of [null,'','unknown-topic']){
 assert.equal(now.articleByTopic(bad),null);
 assert.equal(now.renderArticle(bad,{canWrite:true}),null);
 assert.equal(now.renderSupplement(bad),null);
}
const fixed='https://www.iii.u-tokyo.ac.jp/manage/wp-content/uploads/2016/03/33_2005.pdf#page=314';
assert.deepEqual(links.filter(x=>x.url===fixed).map(x=>x.id+x.language).sort(),['A05en','A05ja']);
assert.deepEqual([checks.length,checks.filter(x=>x.bridge).length,links.length,new Set(links.map(x=>x.url)).size],[44,38,206,76]);
save('content',{checks,links,lessons:LESSON_CONTENT.map(x=>x.id)});
console.log('Content PASS: 88 article, 44 supplement projections, 38 bridges, 3 unknown inputs, 21 lessons, 206 reference links (76 unique); no live link checks');
