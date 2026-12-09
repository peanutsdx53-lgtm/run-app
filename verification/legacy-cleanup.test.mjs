import assert from 'node:assert/strict';
import {lessonLinks} from '../ui/explorationContentView.js';
import {LESSON_IDS} from '../ui/learningContentView.js';
import {ENGLISH_CONTEXTUAL_COPY} from '../ui/englishContextualCopy.js';
import {existsSync} from 'node:fs';
const expected={"R01":["joint-work","speed-motion"],"R02":["muscle-signal","running-motion-basics"],"R03":["muscle-signal","running-motion-basics"],"R04":["muscle-signal","running-motion-basics"],"R05":["tissue-stress","slope-body"],"R06":["tissue-stress","slope-body","surface-measures"],"R07":["muscle-signal","running-motion-basics"],"R08":["joint-work","speed-motion"],"R09":["tendon-strain","slope-body"],"R10":["sole-force","running-motion-basics"],"R11":["sole-force","surface-measures"],"R12":["sole-force","running-motion-basics"]};
for(const [region,ids] of Object.entries(expected)){
 for(const topic of ['reference-reading','body-movement'])assert.deepEqual(lessonLinks(topic,region,new Set(LESSON_IDS)).map(x=>x.id),ids);
 assert.deepEqual(lessonLinks('reference-reading',region,new Set()).map(x=>x.id),[]);
}
for(const p of ["ui/explorationContent.js","ui/explorationBodyArticles.js","ui/explorationRecordArticles.js","ui/explorationRecoveryArticles.js","ui/noteWritingAid.js"])assert(!existsSync(p),p);
for(const key of ['仮のコース距離','歩くペース','歩く時間','走るペース','03 比較結果','GPS実走履歴','GPX読込'])assert(!Object.hasOwn(ENGLISH_CONTEXTUAL_COPY,key),key);
console.log(JSON.stringify({passed:true,regionLinks:24,disabled:12,removedFiles:5,removedTranslations:7}));
