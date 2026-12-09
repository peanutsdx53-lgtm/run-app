import assert from 'node:assert/strict';
import {lessonLinks} from '../ui/explorationContentView.js';
import {LESSON_IDS} from '../ui/learningContentView.js';
import {BODY_REFERENCE_IDS} from '../ui/bodyReferencePresentation.js';
import {referenceKnowledge,regionKnowledge} from '../ui/knowledgeNavigation.js';
import {ENGLISH_CONTEXTUAL_COPY} from '../ui/englishContextualCopy.js';
import {existsSync,readFileSync} from 'node:fs';
const expected={"R01":["joint-work","speed-motion"],"R02":["muscle-signal","running-motion-basics"],"R03":["muscle-signal","running-motion-basics"],"R04":["muscle-signal","running-motion-basics"],"R05":["tissue-stress","slope-body"],"R06":["tissue-stress","slope-body","surface-measures"],"R07":["muscle-signal","running-motion-basics"],"R08":["joint-work","speed-motion"],"R09":["tendon-strain","slope-body"],"R10":["sole-force","running-motion-basics"],"R11":["sole-force","surface-measures"],"R12":["sole-force","running-motion-basics"]};
const enabled=new Set(LESSON_IDS);
for(const [index,[region,ids]] of Object.entries(expected).entries()){
 const displayId=BODY_REFERENCE_IDS[index];
 assert.deepEqual(lessonLinks(region,enabled).map(x=>x.id),ids);
 assert.deepEqual(lessonLinks(region,new Set()).map(x=>x.id),[]);
 assert.deepEqual(regionKnowledge(displayId),{region,lesson:ids[0]});
 assert.deepEqual(referenceKnowledge(null,displayId,'measure'),{href:'#/learning?lesson='+ids[0]+'&context=1',region:null});
}
for(const invalid of [null,'R00','R13','constructor']){
 assert.deepEqual(lessonLinks(invalid,enabled),[]);
 assert.equal(referenceKnowledge(null,invalid,'measure'),null);
}
for(const p of ["ui/explorationContent.js","ui/explorationBodyArticles.js","ui/explorationRecordArticles.js","ui/explorationRecoveryArticles.js","ui/noteWritingAid.js"])assert(!existsSync(p),p);
for(const key of ['仮のコース距離','歩くペース','歩く時間','走るペース','03 比較結果','GPS実走履歴','GPX読込'])assert(!Object.hasOwn(ENGLISH_CONTEXTUAL_COPY,key),key);
console.log(JSON.stringify({passed:true,regionLinks:12,liveMeasurementLinks:12,disabled:12,invalid:4,removedFiles:5,removedTranslations:7}));

for(const p of ["assets/explore-recovery/action-finish-dark.svg","assets/explore-recovery/action-finish-light.svg","assets/explore-recovery/action-jog-existing.svg","assets/explore-recovery/action-prep-dark.svg","assets/explore-recovery/action-prep-light.svg","assets/explore-recovery/action-rest-dark.svg","assets/explore-recovery/action-rest-light.svg","assets/explore-recovery/action-walk-dark.svg","assets/explore-recovery/action-walk-light.svg","assets/explore-recovery/fatigue-perspective-0-dark.svg","assets/explore-recovery/fatigue-perspective-0-light.svg","assets/explore-recovery/fatigue-perspective-1-dark.svg","assets/explore-recovery/fatigue-perspective-1-light.svg","assets/explore-recovery/fatigue-perspective-2-dark.svg","assets/explore-recovery/fatigue-perspective-2-light.svg","assets/explore-recovery/nutrition-roles-dark.svg","assets/explore-recovery/nutrition-roles-light.svg","assets/explore-recovery/purpose-0-dark.svg","assets/explore-recovery/purpose-0-light.svg","assets/explore-recovery/purpose-1-dark.svg","assets/explore-recovery/purpose-1-light.svg","assets/explore-recovery/purpose-2-dark.svg","assets/explore-recovery/purpose-2-light.svg","assets/explore-recovery/purpose-3-dark.svg","assets/explore-recovery/purpose-3-light.svg","assets/explore-recovery/purpose-4-dark.svg","assets/explore-recovery/purpose-4-light.svg","assets/explore-recovery/reflect-0-dark.svg","assets/explore-recovery/reflect-0-light.svg","assets/explore-recovery/reflect-1-dark.svg","assets/explore-recovery/reflect-1-light.svg","assets/explore-recovery/reflect-2-dark.svg","assets/explore-recovery/reflect-2-light.svg","assets/explore-recovery/rest-week-0-dark.svg","assets/explore-recovery/rest-week-0-light.svg","assets/explore-recovery/rest-week-1-dark.svg","assets/explore-recovery/rest-week-1-light.svg","assets/explore-recovery/rest-week-2-dark.svg","assets/explore-recovery/rest-week-2-light.svg","assets/explore-recovery/safety-0-dark.svg","assets/explore-recovery/safety-0-light.svg","assets/explore-recovery/safety-1-dark.svg","assets/explore-recovery/safety-1-light.svg","assets/explore-recovery/safety-2-dark.svg","assets/explore-recovery/safety-2-light.svg","assets/explore-recovery/sleep-environment-dark.svg","assets/explore-recovery/sleep-environment-light.svg","assets/explore-recovery/sleep-timeline-0-dark.svg","assets/explore-recovery/sleep-timeline-0-light.svg","assets/explore-recovery/sleep-timeline-1-dark.svg","assets/explore-recovery/sleep-timeline-1-light.svg","assets/explore-recovery/treadmill-mechanism-dark.svg","assets/explore-recovery/treadmill-mechanism-light.svg","assets/guide/en-dark-marks.png","assets/guide/en-dark-record.png","assets/guide/en-dark-review.png","assets/guide/en-light-marks.png","assets/guide/en-light-record.png","assets/guide/en-light-review.png","assets/guide/ja-dark-marks.png","assets/guide/ja-dark-record.png","assets/guide/ja-dark-review.png","assets/guide/ja-light-marks.png","assets/guide/ja-light-record.png","assets/guide/ja-light-review.png"])assert(!existsSync(p),p);
assert(existsSync('assets/explore-recovery/muscle-lengthening-light.svg'));assert(existsSync('assets/explore-recovery/muscle-lengthening-dark.svg'));
console.log(JSON.stringify({removedHistoricalArtwork:65,retainedCurrentArtwork:2}));

assert.doesNotMatch(readFileSync('app.js','utf8'),/takeReturnPosition|data-xc-lesson/);
assert.doesNotMatch(readFileSync('ui/inquiryIntegration.js','utf8'),/takeReturnPosition/);
