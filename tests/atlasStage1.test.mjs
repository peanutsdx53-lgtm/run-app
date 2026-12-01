import test from 'node:test';
import assert from 'node:assert/strict';
import {markup as explore,integratedMarkup,manualRef,manualRecord} from './inquiryCurrentContract.mjs';
import {markup as learn} from './learningCurrentContract.mjs';
import {CONTENT} from '../ui/explorationContent.js';
import {LESSON_CONTENT} from '../ui/learningContent.js';
for(const language of ['ja','en']){
 test(`atlas ${language}: complete direct visual index, one search and field selector, no content accordions`,()=>{
  const e=explore(null,{},language),l=learn(null,language);
  for(const [h,p,ids,attr] of [[e,'xc',Object.keys(CONTENT),'data-xc-topic'],[l,'lc',LESSON_CONTENT.map(x=>x.id),'data-lc-open']]){
   assert.equal((h.match(new RegExp('data-'+p+'-category','g'))||[]).length,1);
   assert.equal((h.match(new RegExp('data-'+p+'-search','g'))||[]).length,1);
   for(const id of ids)assert.equal((h.match(new RegExp(attr+'="'+id+'"','g'))||[]).length,1);
   assert.doesNotMatch(h,/<details[^>]*>\s*<summary[^>]*>\s*(?:ペースと走り方|Pace and pacing)/);
   assert.doesNotMatch(h,/PRIVATE-FIXTURE/);
  }
 });
 test(`atlas ${language}: shares use only verified saved fields; hypothetical example is distinct`,()=>{
  const rec={...manualRecord(1),draft:{activityGait:'RUNNING',gradeMode:'SUMMARY',upPercent:'30',downPercent:'20'}};
  const reads={MANUAL:{ok:true,records:[rec]}};
  const ready=explore('slope-running',{ref:manualRef(1),reads},language);assert.match(ready,/data-atlas-share-source="record"/);assert.match(ready,/<strong>30%<\/strong>/);assert.match(ready,/<strong>50%<\/strong>/);assert.match(ready,/<strong>20%<\/strong>/);
  for(const ctx of [{},{ref:manualRef(1),reads:{MANUAL:{ok:true,records:[]}}},{ref:manualRef(1),reads:{MANUAL:{ok:true,records:[{...rec,draft:{...rec.draft,downPercent:''}}]}}}]){const h=explore('slope-running',ctx,language);assert.match(h,/data-atlas-share-source="example"/);assert.doesNotMatch(h,/data-atlas-share-source="record"/);}
  const h=explore('slope-running',{ref:manualRef(1),reads:{MANUAL:{ok:true,records:[{...rec,draft:{...rec.draft,upPercent:0,downPercent:0}}]}}},language);assert.match(h,/data-atlas-share-source="record"/);assert.match(h,/<strong>100%<\/strong>/);
 });
 test(`atlas ${language}: independent chapter and source routes preserve both quizzes and data`,()=>{
  const h=learn('slope-body',language);for(const chapter of [0,1,2,'source'])assert.equal((h.match(new RegExp('data-atlas-chapter="'+chapter+'"','g'))||[]).length,1);
  assert.match(h,/data-lc-select="part"/);assert.match(h,/data-lc-select="kind"/);assert.equal((h.match(/data-lc-set="angle"/g)||[]).length,5);assert.match(h,/13\.2/);assert.match(h,/11\.5/);assert.match(h,/10\.1111\/sms\.14570/);assert.match(h,/data-quiz="practice"/);assert.match(h,/data-quiz="review"/);assert.doesNotMatch(h,/run-v1-/);
 });
 test(`atlas ${language}: integrated record index does not reveal unselected runs`,()=>{
  const rec={...manualRecord(1),distanceKm:99,durationSeconds:9000,draft:{activityGait:'RUNNING',gradeMode:'SUMMARY',upPercent:'30',downPercent:'20'}};const reads={MANUAL:{ok:true,records:[rec]}};
  const h=integratedMarkup(null,{reads,language}).html;assert.doesNotMatch(h,/99\.00 km|data-xc-related/);
  const yes=integratedMarkup(null,{ref:manualRef(1),reads,language}).html;assert.match(yes,/99\.00 km/);assert.match(yes,/data-xc-related="slope-running"/);
 });
}
