import test from 'node:test';
import assert from 'node:assert/strict';
import {EXPLORE_LEGACY} from '../ui/inquiryTopics.js';
import {CONTENT} from '../ui/explorationContent.js';
import {LESSON_CONTENT} from '../ui/learningContent.js';
import {lessonLinks} from '../ui/explorationContentView.js';
import {LESSON_IDS} from '../ui/learningContentView.js';
import {projectEvidence} from '../ui/explorationEvidenceView.js';
import {inquiryHref,parseInquiryRoute,noteTarget} from '../ui/inquiryIntegration.js';
import {makeUi,saveNote,EXPLORATION_NOTE_KEY} from '../ui/inquiryNotes.js';
import {markup,manualRef,manualRecord,gpsFixture,storage} from './inquiryCurrentContract.mjs';
const oldRoutes={"01|距離・時間・ペース":{"id":"distance-time-pace","main":"A1","default":true},"01|自分が感じた疲れ":{"id":"felt-fatigue","main":"B1","default":true},"01|過去の走りとの比較":{"id":"saved-comparison","main":"A2","default":true},"01|気付きと次の確認":{"id":"voluntary-reflection","main":"D2","default":true},"02|姿勢と走る動作":{"id":"body-posture","main":"B2","default":false},"02|足・膝・股関節":{"id":"body-movement","main":"B2","default":true},"02|体幹と腕の動き":{"id":"body-upper","main":"B2","default":false},"02|12部位の参考値の見方":{"id":"reference-reading","main":"A3","default":true},"03|上り坂・下り坂":{"id":"slope-running","main":"C1","default":true},"03|路面":{"id":"course-surface","main":"C1","default":false},"03|気温・天候":{"id":"course-weather","main":"C2","default":true},"03|屋外・室内":{"id":"course-location","main":"C2","default":false},"04|疲れの感じ方":{"id":"fatigue-reading","main":"B1","default":false},"04|筋肉痛・違和感":{"id":"recovery-discomfort","main":"B3","default":true},"04|休養と回復":{"id":"recovery-rest","main":"C4","default":true},"04|疲れを考える視点":{"id":"recovery-context","main":"B1","default":false},"05|食事・水分":{"id":"life-food","main":"C3","default":false},"05|日々のコンディション":{"id":"life-daily","main":"C3","default":true},"05|睡眠":{"id":"sleep-recovery","main":"C3","default":false},"06|ウォームアップ":{"id":"practice-warmup","main":"C4","default":false},"06|走行中の対応":{"id":"practice-during","main":"C4","default":false},"06|クールダウン・ストレッチ":{"id":"practice-after","main":"C4","default":false},"06|無理をしない判断":{"id":"practice-boundaries","main":"C4","default":false},"07|走る目的":{"id":"goal-meaning","main":"D1","default":true},"07|目標との付き合い方":{"id":"goal-choices","main":"D1","default":false},"07|楽しみ方":{"id":"goal-enjoyment","main":"D1","default":false},"07|自分に合う記録の使い方":{"id":"personal-record-use","main":"D2","default":false}};
const oldLessons=["pace-basics","record-origin-missing","step-pace","running-motion-basics","speed-motion","joint-work","muscle-signal","tissue-stress","tendon-strain","sole-force","step-repeat","slope-body","surface-measures","weather-safety","effort-fatigue-recovery","sleep-rest","exercise-safety"];
const addedLessons=['distance-patterns','perceived-intensity','fueling-basics','conditioning'];
const records=[{...manualRecord(1),date:'2026-10-01',distanceKm:4},{...manualRecord(2),date:'2026-10-09',distanceKm:6}];
const reads={MANUAL:{ok:true,records}};
const earlier=manualRef(1),current=manualRef(2),ctx={ref:current,previousRef:earlier,reads};
const row=(m,k)=>m.rows.find(x=>x.label[0]===k)?.value;
test('new catalog preserves every original route and lesson identity',()=>{
 for(const [k,v] of Object.entries(oldRoutes))assert.deepEqual(EXPLORE_LEGACY[k],v,k);
 assert.deepEqual(LESSON_IDS.slice(0,oldLessons.length),oldLessons);
 assert.deepEqual(LESSON_IDS.slice(oldLessons.length),addedLessons);
 assert.equal(Object.keys(CONTENT).length,28);assert.equal(Object.keys(EXPLORE_LEGACY).length,28);
 assert.deepEqual(EXPLORE_LEGACY['01|走っている間のきつさ'],{id:'running-effort',main:'A1',default:false});
});
test('new inquiry retains explicit typed record, note key and manual-only note contract',()=>{
 for(const ref of [null,current]){
  const href=inquiryHref(ref,'running-effort');assert.deepEqual(parseInquiryRoute(href).ref,ref);assert.equal(parseInquiryRoute(href).topicId,'running-effort');
  const target=noteTarget('running-effort',ref,reads);assert.ok(target);const store=storage();const ui=makeUi(store);Object.assign(ui,{selected:target.selected,topic:target.topic});
  assert.ok(saveNote(ui,'呼吸を振り返る',{focusRunId:target.recordId,manualRuns:reads.MANUAL}).ok);const saved=JSON.parse(store.getItem(EXPLORATION_NOTE_KEY))[0];assert.equal(saved.topicId,'running-effort');assert.equal(saved.recordId??null,ref?.recordId??null);
 }
 const gps=gpsFixture();assert.equal(noteTarget('running-effort',gps.ref,gps.reads),null);
});
test('selected distance pair is exactly the approved pair and remains read-only',()=>{
 const before=JSON.stringify(ctx);const m=projectEvidence('saved-comparison',ctx);assert.deepEqual(m.distancePair,[{date:'2026-10-01',km:4},{date:'2026-10-09',km:6}]);assert.equal(JSON.stringify(ctx),before);
 for(const x of [{...ctx,previousRef:null},{...ctx,previousRef:current},{...ctx,ref:earlier,previousRef:current},{...ctx,reads:{MANUAL:{ok:false,records}}},{...ctx,reads:{MANUAL:{ok:true,records:[records[1]]}}},{...ctx,reads:{MANUAL:{ok:true,records:[records[0],records[0],records[1]]}}}]){
  assert.equal(projectEvidence('saved-comparison',x).distancePair,undefined);const h=markup('saved-comparison',x);assert.doesNotMatch(h,/--bar:/);
 }
 const h=markup('saved-comparison',ctx);assert.match(h,/4\.00 km/);assert.match(h,/6\.00 km/);assert.match(h,/\+2\.00 km/);assert.doesNotMatch(h,/仮想例/);
});
test('effort and fueling only use verified run facts, not fatigue or nutrition estimates',()=>{
 for(const id of ['running-effort','life-food']){const a=projectEvidence(id,ctx);assert.equal(row(a,'距離'),'6.00 km');assert.equal(row(a,'経過時間'),'0:30:00');assert.equal(row(a,'運動後の回答'),undefined);assert.equal(row(a,'平均ペース'),'5:00 /km');assert.equal(projectEvidence(id,{reads}).rows.length,0);assert.equal(projectEvidence(id,{ref:current,reads:{MANUAL:{ok:false,records}}}).rows.length,0);const gps=gpsFixture();const g=projectEvidence(id,gps);assert.equal(row(g,'経過時間'),undefined);assert.ok(row(g,'測定中の時間'));assert.equal(g.canWrite,false);}
});
test('all added lessons have exact links with no personal data in either direction',()=>{
 for(const id of addedLessons){const l=LESSON_CONTENT.find(x=>x.id===id);assert.ok(l);assert.ok(lessonLinks(l.topic,null,new Set(LESSON_IDS)).some(x=>x.id===id)||id==='conditioning');const href=inquiryHref(null,l.topic,{entry:'learning'});assert.equal(parseInquiryRoute(href).ref,null);assert.doesNotMatch(href,/record=|gps=|compare=/);}
 assert.ok(lessonLinks('body-posture',null,new Set(LESSON_IDS)).some(x=>x.id==='conditioning'));
});
