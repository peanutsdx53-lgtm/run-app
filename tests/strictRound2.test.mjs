import test from 'node:test';
import assert from 'node:assert/strict';
import {CONTENT} from '../ui/explorationContent.js';
import {LESSON_CONTENT,LESSON_SOURCES} from '../ui/learningContent.js';
import {lessonLinks} from '../ui/explorationContentView.js';
import {LESSON_IDS,heatGuidanceIndex} from '../ui/learningContentView.js';
import {PRIMARY_INQUIRY,PRIMARY_LESSON} from '../ui/explorationCatalog.js';
import {markup,manualRecord,manualRef,gpsFixture} from './inquiryCurrentContract.mjs';
const enabled=new Set(LESSON_IDS);
for(const [topic,lesson] of [['saved-comparison','distance-patterns'],['life-food','fueling-basics'],['running-effort','perceived-intensity']])test(`${topic}: corresponding lesson first and contains no record identifier`,()=>{
 const links=lessonLinks(topic,null,enabled);assert.equal(links[0].id,lesson);assert.equal(links[0].href,'#/learning?lesson='+lesson);assert.doesNotMatch(links[0].href,/record|gps=|compare=/);
});
const ref=manualRef(1),r={...manualRecord(1),draft:{activityGait:'RUNNING',surfaceMode:'SINGLE',primarySurface:'paved',temperatureC:30}};
const ctx={ref,reads:{MANUAL:{ok:true,records:[r]}}};
for(const [topic,pattern] of [['course-surface',/舗装路/],['course-weather',/30 °C/],['life-food',/30 °C/]])test(`${topic}: actual fact and optional recall separated in diagram; absent record has no fact panel`,()=>{
 const h=markup(topic,ctx);assert.match(h,/atlas-context-review/);assert.match(h,pattern);assert.match(h,/未選択（任意）/);assert.doesNotMatch(markup(topic,{}),/class="atlas-context-review"/);assert.doesNotMatch(markup(topic,{ref,reads:{MANUAL:{ok:false,records:[r]}}}),/class="atlas-context-review"/);
});
for(const id of ['practice-during','practice-boundaries','recovery-discomfort'])test(`${id}: emergency guidance before any optional interaction in both languages`,()=>{
 for(const lang of ['ja','en']){const h=markup(id,{},lang);assert.ok(h.indexOf('119')>=0&&h.indexOf('119')<h.indexOf('data-xc-choice'));}
});
test('conditioning distinguishes study programmes and reports limits with related analysis',()=>{const x=LESSON_CONTENT.find(x=>x.id==='conditioning');assert.ok(x.sources.includes('CONDMOTION'));assert.match(LESSON_SOURCES.CONDMOTION[1],/10\.1016\/j\.gaitpost\.2026\.110174/);assert.match(x.limit[0],/178人/);assert.match(x.example[0],/足首・足部群/);assert.doesNotMatch(x.example[0],/ハザード/);});
test('the complete catalog has usable content and registered source identifiers',()=>{
 assert.equal(Object.keys(CONTENT).length,28);assert.equal(LESSON_CONTENT.length,21);assert.equal(PRIMARY_INQUIRY.length,12);assert.equal(PRIMARY_LESSON.length,11);
 for(const [id,c] of Object.entries(CONTENT)){for(const k of ['title','question','insight','limit','prompt','next'])assert.ok(c[k].length===2&&c[k].every(Boolean),id+' '+k);assert.ok(c.links.every(x=>enabled.has(x)),id);}
 for(const x of LESSON_CONTENT){for(const k of ['title','question','goal','concept','example','limit'])assert.ok(x[k].length===2&&x[k].every(Boolean),x.id+' '+k);assert.ok(Object.hasOwn(CONTENT,x.topic));assert.ok(x.sources.every(s=>Object.hasOwn(LESSON_SOURCES,s)));for(const q of [x.practice,x.review]){assert.ok(q.correct>=0&&q.correct<q.choices.length);assert.equal(q.reasons.length,q.choices.length);}}
});
test('goal review diagram prioritises selected run and never duplicates private note text',()=>{
 const h=markup('goal-meaning',ctx);const figure=h.split('data-atlas-figure="goal-meaning"')[1].split('</figure>')[0];assert.match(figure,/atlas-context-review/);assert.match(figure,/km/);assert.doesNotMatch(figure,/5 km · 30分/);assert.match(markup('goal-meaning',{}),/仮想例/);
});
