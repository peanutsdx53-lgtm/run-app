import assert from 'node:assert/strict';
import {test} from 'node:test';
import {checkLesson,markup} from './learningCurrentContract.mjs';
import {paceSeconds,LESSON_IDS} from '../ui/learningContentView.js';
test('current pace lesson: equal averages do not identify individual splits',()=>{
 const x=checkLesson('pace-basics');assert.equal(LESSON_IDS[0],x.id);
 for(let first=4;first<=8;first++)assert.equal(paceSeconds(2,first+(12-first)),360);
 assert.equal(paceSeconds(6,33),330);assert.equal(paceSeconds(4,24),360);
 assert.match(x.example[0],/6分＋6分でも5分＋7分でも平均は6分/);
 assert.match(x.limit[0],/平均だけでは各区間の速さは分かりません/);
 assert.match(x.limit[0],/経過時間と移動時間は区別/);
 const html=markup(x.id);assert.match(html,/data-lc-range="split" type="range" min="4" max="8"/);assert.match(html,/6:00\/km/);assert.match(html,/最初5分＋次7分＝12分/);
 assert.equal(x.practice.correct,0);assert.equal(x.review.correct,1);
});
