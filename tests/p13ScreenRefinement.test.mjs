import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {reviewView} from '../ui/recordReviewExperience.js';
import {HISTORY_STYLES} from '../ui/historyInlineStyles.js';
import {markup} from './learningCurrentContract.mjs';
import {LESSON_CONTENT} from '../ui/learningContent.js';
import {inquiryHref,parseInquiryRoute} from '../ui/inquiryIntegration.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const cacheVersion='20261202-atlas-review-v1';

test('P13 history help is right-aligned and GPS content is a single compact disclosure',()=>{
 const app=read('app.js'),hist=HISTORY_STYLES;
 assert.match(read('ui/historyExperience.js'),/data-history-inline-styles/,'History must render bundled styles synchronously');
 assert.match(hist,/\.stage \.hx-title-line\{width:100%;/);
 assert.match(hist,/\.stage \.hx-title-line \.rl-screen-help\{margin-left:auto/);
 assert.doesNotMatch(app,/gps-history-shortcut|GPS実走記録 \$\{/);
 for(const token of ['data-gps-history-disclosure','data-gps-history-tools','gps-history-count','gpsHistoryExpanded','gpsHistoryManageExpanded','data-gps-v2-backup-confirm','data-gps-capacity-check'])assert.ok(app.includes(token),'missing GPS capability '+token);
 assert.match(app,/while\(gpsPanel\.firstChild\)content\.append\(gpsPanel\.firstChild\)/);
 assert.match(app,/gpsPanel\.querySelectorAll\('\.gps-history-backup,\.gps-history-capacity'\)/);
});

test('P13 learning removes duplicate menus and progress while preserving sections and explicit inquiry entry',()=>{
 for(const x of LESSON_CONTENT)for(const lang of ['ja','en']){const h=markup(x.id,lang);assert.doesNotMatch(h,/data-lr-expand-all|lr-lesson-index|data-lr-progress|lr-quiz-pages/);assert.equal((h.match(/data-atlas-chapter="source"/g)||[]).length,1);assert.equal((h.match(/data-lc-chapter="source"/g)||[]).length,1);assert.equal((h.match(/data-lc-chapter="back"/g)||[]).length,1);assert.doesNotMatch(h,/<summary>(?:研究の出典と説明の範囲|Sources and scope)<\/summary>/);assert.equal((h.match(/data-lc-explore/g)||[]).length,1);assert.match(h,/data-lc-activity/);const route=parseInquiryRoute(inquiryHref(null,x.topic,{entry:'learning'}));assert.equal(route.ref,null);assert.equal(route.topicId,x.topic);}
 const code=read('ui/learningContentView.js');assert.doesNotMatch(code,/setLearningChecked|buildProgressPanel|paginateReview|localStorage|sessionStorage|indexedDB/);
});

test('P13 transient learning entry preserves record fields and current review',()=>{
 const app=read('app.js');
 assert.doesNotMatch(app,/data-ex-learning-entry|learningEntryHintShown/);
 for(const x of LESSON_CONTENT)assert.equal(parseInquiryRoute(inquiryHref(null,x.topic,{entry:'learning'})).ref,null);
 const draft={date:'2026-11-10',distance:'6',minutes:'42',activityGait:'RUNNING'};
 const html=reviewView(draft,{source:'manual',mentalSummary:'FELT'});
 assert.doesNotMatch(html,/rr-mental-preview|任意の回答を確認・編集する/);
 assert.doesNotMatch(html,/data-review-mental/);
 assert.doesNotMatch(html,/気持ち・考える面の疲れ（任意）/);
 assert.doesNotMatch(html,/ROF-Jとは別の本人申告/);
 assert.doesNotMatch(html,/FELT/);
 assert.equal((html.match(/data-review-link=/g)||[]).length,5);
 assert.doesNotMatch(reviewView(draft,{source:'manual',mentalSummary:'未回答'}),/data-review-mental/);
 assert.match(html,/data-manual-run-save/);
 assert.match(html,/data-review-link="record-reflection"/);
});

test('P13 version and mobile style are cached with the active application',()=>{
 const version='20261202-atlas-review-v1',pwaVersion='20261202-atlas-review-v1',presentationVersion='20261110-p14-visual-v4-daily',previous='20261110-p13-compact-v1',index=read('index.html'),sw=read('sw.js'),app=read('app.js'),css=read('ui/screenRefinementP13.css');
 assert.ok(index.includes('app.js?v='+version));
 assert.ok(index.includes('pwa.js?v='+pwaVersion));
 assert.ok(index.includes('ui/screenCoherenceP14.css?v='+presentationVersion));
 assert.ok(sw.includes('running-app-ui-shell-'+cacheVersion));
 assert.ok(sw.includes('app.js?v='+version));
 assert.ok(sw.includes('ui/historyExperience.js?v=20261126-cleanup-v5'));assert.ok(sw.includes('ui/screenCoherenceP14.css?v='+presentationVersion));
 assert.ok(sw.includes('ui/learningContentView.js'));
 assert.ok(sw.includes('ui/inquiryNotes.js'));assert.ok(sw.includes('ui/inquiryTopics.js'));
 assert.ok(sw.includes('ui/recordReviewExperience.js?v=20261126-cleanup-v5'));
 assert.ok(sw.includes('ui/screenRefinementP13.css?v='+previous));
 assert.ok(app.includes('ui/historyExperience.js?v=20261126-cleanup-v5'));
 assert.ok(app.includes('inquiryIntegration.mountLearn('));
 assert.ok(app.includes('ui/inquiryNotes.js'));
 assert.ok(app.includes('ui/recordReviewExperience.js?v=20261126-cleanup-v5'));
 for(const token of ['.gps-history-disclosure','.gps-history-tools','.ex-learning-entry-hint'])assert.ok(css.includes(token));
 assert.match(read('ui/learningContentView.js'),/data-lc-explore/);
});
