import assert from 'node:assert/strict';
import {test} from 'node:test';
import {checkLesson,markup} from './learningCurrentContract.mjs';
test('current record-origin lesson: missing, zero, failure and out-of-scope remain distinct',()=>{
 const x=checkLesson('record-origin-missing');const html=markup(x.id);
 for(const term of ['手入力','GPS','算術値','本人の感覚','文献参考値','後からの申告','疲労感0は有効な回答','未回答は値なし','読取失敗は状態が不明','適用外の不算出','文献参考値は研究条件を基準とした値','正常・安全の基準や本人の身体負荷を示すものではありません','前後の回答区分と実際の回答時刻は区別します'])assert.ok(html.includes(term),term);
 const picker=html.match(/<select data-lc-select="origin"[^>]*>([\s\S]*?)<\/select>/);assert.ok(picker);assert.equal((picker[1].match(/<option value="[0-5]"/g)||[]).length,6);
 assert.match(html,/例はすべて架空/);assert.equal(x.practice.correct,1);assert.equal(x.review.correct,2);
 assert.equal(x.topic,'personal-record-use');
});
