import assert from 'node:assert/strict';
import {test} from 'node:test';
import {checkLesson,markup} from './learningCurrentContract.mjs';
test('current motion lesson: anatomy, phases, separate measurements and bounded source populations',()=>{
 const x=checkLesson('running-motion-basics');const html=markup(x.id);
 for(const term of ['股関節','膝','足首','支持期','遊脚期','動作計測','地面からの力','電気信号','28名','10名','本人のフォームの計測や着地方法の優劣ではありません'])assert.ok(html.includes(term),term);
 assert.match(html,/<svg[^>]+role="img"[^>]+aria-label="股関節・膝・足首の模式位置"/);
 const picker=html.match(/<select data-lc-select="motion"[^>]*>([\s\S]*?)<\/select>/);assert.ok(picker);assert.equal((picker[1].match(/<option value="[0-5]"/g)||[]).length,6);
 assert.equal(x.practice.correct,1);assert.equal(x.review.correct,0);assert.deepEqual(x.sources,['F','G','L','N']);
});
