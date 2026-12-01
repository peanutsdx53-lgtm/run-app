import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {RESET_KEYS,DATA_KEYS} from '../ui/dataManagement.js';
import {markup} from './learningCurrentContract.mjs';
import {LESSON_IDS} from '../ui/learningContentView.js';
const source=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('learning checklist cards and quiz pager are absent in the current catalogue and every lesson',()=>{
 const code=source('ui/learningContentView.js');assert.doesNotMatch(code,/buildProgressPanel|readLearningChecklist|setLearningChecked|paginateReview|data-lr-progress|data-lr-quiz-all/);
 for(const lang of ['ja','en'])for(const id of [null,...LESSON_IDS])assert.doesNotMatch(markup(id,lang),/data-lr-progress|lr-quiz-pages|lr-quiz-toolbar|data-lc-progress/);
});

test('older lesson marks remain deletable but are not exported as running records',()=>{
 assert.equal(RESET_KEYS.includes('runload-v2-learning-checklist-v1'),true);
 assert.equal(DATA_KEYS.includes('runload-v2-learning-checklist-v1'),false);
});
test('both knowledge questions remain visible together and controls have explicit dark palette',()=>{
 const css=source('ui/learningContentView.css');assert.match(css,/\.lc-root button\{[^}]*background:#1d4251/);assert.match(css,/\.lc-root button\[aria-pressed=true\]/);assert.match(css,/:focus-visible/);
 for(const id of LESSON_IDS){const h=markup(id);assert.equal((h.match(/data-quiz="(?:practice|review)"/g)||[]).length,2);assert.equal((h.match(/role="status" hidden/g)||[]).length,2);assert.doesNotMatch(h,/data-lr-quiz-all|lr-quiz-pages/);}
});
