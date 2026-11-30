import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gaitPage,gaitValidation} from '../ui/gaitExperience.js';
import {markup} from './learningCurrentContract.mjs';
import {LESSON_IDS} from '../ui/learningContentView.js';
import {ENGLISH_SURFACE_REMAINDERS} from '../ui/englishSurfaceRemainders.js';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const plainDraft={steps:'',stepsProvenance:'UNKNOWN',runningFormat:'UNKNOWN',
 distance:'',minutes:'',activityGait:'RUNNING'};

test('both Gait choice groups render two actionable options followed by Unknown',()=>{
 const markup=gaitPage(plainDraft);
 const source=[...markup.matchAll(/data-g4-source="([^"]+)"/g)].map(m=>m[1]);
 const format=[...markup.matchAll(/data-g4-format="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(source,['DEVICE_MEASURED','ESTIMATED','UNKNOWN']);
 assert.deepEqual(format,['CONTINUOUS_RUN','RUN_WALK','UNKNOWN']);
 assert.match(markup,/data-g4-source="UNKNOWN" aria-pressed="true"/);
 assert.match(markup,/data-g4-format="UNKNOWN" aria-pressed="true"/);
 const css=read('ui/buttonContrastSystem.css');
 assert.match(css,/\.gait-v4 \.g4-choice button:last-child\{\s*grid-column:1\/-1/);
 assert.match(css,/\.gait-v4 \.g4-choice\{\s*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
 assert.match(css,/::-webkit-inner-spin-button/);
 assert.match(markup,/data-draft="steps" type="number"/);
});

test('changing option visual order does not affect running/walking input validity',()=>{
 const old={...plainDraft,runningFormat:'RUN_WALK',distance:'6',minutes:'33'};
 assert.ok(gaitValidation(old).errors.length>0,'run/walk requires segment distance/time');
 assert.ok(gaitValidation({...old,runWalkRunningDistanceKm:'3',runWalkRunningDurationMinutes:'17'}).valid);
 assert.equal(gaitValidation({...plainDraft,runningFormat:'CONTINUOUS_RUN'}).valid,true);
});

test('Learning catalogue has a left back-to-Home and every lesson header back to Learning',()=>{
 for(const lang of ['ja','en']){
  const html=markup(null,lang);assert.match(html,/class="lc-back"\s+href="#\/home" aria-label="[^"]+"/);assert.equal((html.match(/class="lc-back"/g)||[]).length,1);
  for(const id of LESSON_IDS){const page=markup(id,lang);assert.match(page,/class="lc-back" data-lc-home href="#\/learning" aria-label="[^"]+"/);assert.equal((page.match(/class="lc-back"/g)||[]).length,1);}
 }
 const css=read('ui/learningContentView.css');assert.match(css,/grid-template-columns:44px minmax\(0,1fr\) 44px/);assert.match(css,/\.lc-root \.lc-back\{[^}]*width:44px;height:44px/);
});

test('Body button family uses the shared typeface and intentional weight hierarchy',()=>{
 const body=read('ui/bodyContextExperience.css');
 const system=read('ui/buttonContrastSystem.css');
 assert.match(body,/\.cx-page\{font-family:system-ui/);
 assert.match(system,/\.cx-page :is\(button,input,textarea,select\)\{font-family:inherit!important\}/);
 assert.match(system,/\.cx-page :is\(\.cx-tab,\.cx-picker-trigger,\.cx-picker-option/);
 assert.match(system,/\.cx-page \.cx-apply\{font-size:clamp\(13px,2\.8vw,15px\)/);
});

test('current bilingual mobile assets are versioned and cached consistently',()=>{
 const index=read('index.html'),app=read('app.js'),sw=read('sw.js'),
  english=read('ui/englishUi.js');
 const v='20261122-record-return-v1',previous='20261122-gait-learning-type-v1',shell='20261130-inquiry-namespace-v1',cacheGeneration='20261130-inquiry-namespace-v1',resultVersion='20261123-ux11-result-source-v1';
 for(const [content,asset] of [
  [index,'buttonContrastSystem.css?v=20261130-inquiry-namespace-v1'],
  [index,'app.js?v=20261130-inquiry-namespace-v1'],
  [index,'ui/recordReturnActions.css?v=20261123-ux09-environment-states-v1'],
  [app,'gaitExperience.js?v=20261126-cleanup-v5'],
  [app,'inquiryIntegration.mountLearn('],
  [app,'englishUi.js?v=20261130-inquiry-namespace-v1'],
  [english,'englishSurfaceRemainders.js?v=20261125-ux16-19-batch-v1-readable-history-daily-only'],
  [sw,'running-app-ui-shell-'+cacheGeneration],
  [sw,'ui/learningContentView.js'],
  [sw,'ui/gaitExperience.js?v=20261126-cleanup-v5'],
  [sw,'ui/buttonContrastSystem.css?v=20261130-inquiry-namespace-v1']
 ])assert.ok(content.includes(asset),'missing current version '+asset);
 assert.doesNotMatch(app,/localStorage\.clear\(\)/);
});
