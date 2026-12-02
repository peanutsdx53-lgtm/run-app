import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {LESSON_CONTENT} from '../ui/learningContent.js';
import {inquiryHref,parseInquiryRoute} from '../ui/inquiryIntegration.js';
import {CONTENT} from '../ui/explorationContent.js';
import {markup} from './learningCurrentContract.mjs';
import {EXPLORE_LEGACY} from '../ui/inquiryTopics.js';
import {parseLegacyOrTypedLink} from '../ui/recordRef.js';

test('I0 cross-feature scientific and personal-data contract: learning never becomes a saved run',()=>{
  assert.equal(LESSON_CONTENT.length,21);
  assert.equal(new Set(LESSON_CONTENT.map(x=>x.group)).size,5);
  assert.equal(LESSON_CONTENT.flatMap(x=>[x.practice,x.review]).length,42);
  for(const x of LESSON_CONTENT){
    assert.ok(CONTENT[x.topic]);
    const h=inquiryHref(null,x.topic,{entry:'learning'});
    assert.equal(parseInquiryRoute(h).ref,null);
    assert.equal(parseInquiryRoute(h).topicId,x.topic);
    assert.doesNotMatch(h,/record=|source=|gps=|compare=/);
    for(const lang of ['ja','en']){
      const html=markup(x.id,lang);
      assert.ok(html.includes('data-lc-explore'));
      assert.ok(html.includes('data-lc-home'));
      assert.doesNotMatch(html,/data-xc-note|data-record-id/);
    }
  }
  for(const k of ['01|距離・時間・ペース','02|足・膝・股関節','04|疲れの感じ方','01|過去の走りとの比較']){
    assert.ok(EXPLORE_LEGACY[k]?.id,k+' existing topic contract');
  }
  for(const [category,topic] of [['01','距離・時間・ペース'],['02','足・膝・股関節'],['04','疲れの感じ方']]){
    const hash='#/exploration-tree?category='+category+'&topic='+encodeURIComponent(topic)+'&entry=learning';
    const parsed=parseLegacyOrTypedLink(hash,'exploration');
    assert.equal(parsed.ok,true,'learning topic URL remains valid');
    assert.equal(parsed.value,null,'no implicit saved record reference on knowledge route');
  }
  const selected='run-v1-12345678-1234-4123-8123-123456789012';
  const parsed=parseLegacyOrTypedLink('#/exploration-tree?source=manual&record='+selected+'&category=01&entry=learning','exploration');
  assert.deepEqual(parsed.value,{sourceType:'MANUAL',recordId:selected},'explicit user choice is not overwritten');
  const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
  assert.match(app,/inquiryIntegration\.mountLearn\(/);
  const route=readFileSync(new URL('../ui/inquiryIntegration.js',import.meta.url),'utf8');
  assert.match(route,/inquiryHref\(null,id,\{entry:'learning'\}\)/);
  const view=readFileSync(new URL('../ui/learningContentView.js',import.meta.url),'utf8');
  assert.doesNotMatch(view,/localStorage|sessionStorage|indexedDB|fetch\(|RecordRef|recordId/);
  const explicit=inquiryHref({sourceType:'MANUAL',recordId:selected},'distance-time-pace',{entry:'learning'});
  assert.deepEqual(parseInquiryRoute(explicit).ref,{sourceType:'MANUAL',recordId:selected});
});
