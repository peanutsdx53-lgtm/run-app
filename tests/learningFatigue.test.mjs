import assert from 'node:assert/strict';
import {test} from 'node:test';
import {checkLesson,markup} from './learningCurrentContract.mjs';
test('current fatigue lesson: subjective report, distinct phases, research limitations',()=>{
 const x=checkLesson('effort-fatigue-recovery');const html=markup(x.id);
 for(const term of ['いつも明確に区別できるとは限りません','自転車運動','30分','85名','35名','仮想の2人','本人の回答を採点せず','尺度の相互換算','必要休養時間','実際の回答時刻は別','休養日数を決めるものではありません'])assert.ok(html.includes(term),term);
 assert.equal((html.match(/data-lc-set="phase"/g)||[]).length,3);assert.match(html,/異なる場面、時間曲線ではない/);
 assert.equal(x.practice.correct,1);assert.equal(x.review.correct,1);assert.deepEqual(x.sources,['R','W','A','D']);
});
