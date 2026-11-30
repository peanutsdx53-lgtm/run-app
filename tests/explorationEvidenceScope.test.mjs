import test from 'node:test';import assert from 'node:assert/strict';
import {markup,manualRef,manualReads} from './inquiryCurrentContract.mjs';
import {lesson,markup as lessonMarkup} from './learningCurrentContract.mjs';
import {CONTENT} from '../ui/explorationContent.js';
import {projectEvidence} from '../ui/explorationEvidenceView.js';
for(const [id,linked,scope] of [['body-movement','running-motion-basics',/定期ランナー28名/],['slope-running','slope-body',/19人のランナー/],['saved-comparison','record-origin-missing',/出所/],['voluntary-reflection',null,/以前のメモは書き換えません/],['sleep-recovery','sleep-rest',/競技者の総説・専門家合意/],['personal-record-use','record-origin-missing',/未回答/]])test('cited source scope is visible: '+id,()=>{
 const html=markup(id);assert.match(html,/xc-sources/);assert.match(html,/xc-boundary|xc-safety/);assert.ok(CONTENT[id].sources.length);if(linked){assert.ok(CONTENT[id].links.includes(linked));assert.match(lessonMarkup(linked),scope);}else assert.match(html,scope);assert.doesNotMatch(html,/自己理解の向上を実証しました/);
});
test('course composition is not experimental slope',()=>{
 const ref=manualRef(1),record={...manualReads.MANUAL.records[0],draft:{activityGait:'RUNNING',gradeMode:'SUMMARY',upPercent:'30',downPercent:'20'}};const ctx={ref,reads:{MANUAL:{ok:true,records:[record]}}};const m=projectEvidence('slope-running',ctx);const row=label=>m.rows.find(x=>x.label[0]===label)?.value;assert.equal(row('上りの割合'),'30%');assert.equal(row('下りの割合'),'20%');assert.equal(row('平坦の割合'),'50%');assert.equal(row('上りの勾配（%）'),null);assert.match(markup('slope-running',ctx),/坂道がコースに占める割合と傾斜角度は別/);
});
test('ROF-J learning never calls a response phase a verified measurement-time difference',()=>{
 for(const id of ['felt-fatigue','fatigue-reading']){assert.match(markup(id),/Suzuki.*Arai/);assert.match(markup(id),/data-xc-lesson="effort-fatigue-recovery"/);}
 assert.match(markup('felt-fatigue'),/運動前・後は回答区分/);assert.match(lessonMarkup('effort-fatigue-recovery'),/運動前後の回答区分と実際の回答時刻は別/);
});
test('2026 ROF-J study population is not treated as a retrospective run measurement',()=>{const h=lessonMarkup('effort-fatigue-recovery');assert.match(h,/大学生85名と運動部員35名/);assert.match(h,/本人の回答を採点せず/);assert.match(h,/運動前後の回答区分と実際の回答時刻は別/);assert.ok(lesson('effort-fatigue-recovery').sources.includes('R'));assert.doesNotMatch(h,/初心者ランナーに対する予測検査/);});
