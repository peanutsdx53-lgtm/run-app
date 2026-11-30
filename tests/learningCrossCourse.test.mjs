import assert from 'node:assert/strict';
import {test} from 'node:test';
import {checkLesson,markup} from './learningCurrentContract.mjs';
import {LESSON_CONTENT} from '../ui/learningContent.js';
import {CONTENT} from '../ui/explorationContent.js';
import {inquiryHref,parseInquiryRoute} from '../ui/inquiryIntegration.js';
import {readFileSync} from 'node:fs';
test('all 17 current lessons connect to a known general inquiry without selecting a run',()=>{
 assert.equal(LESSON_CONTENT.length,17);
 for(const x of LESSON_CONTENT){checkLesson(x.id);assert.ok(CONTENT[x.topic]);const h=inquiryHref(null,x.topic,{entry:'learning'});const p=new URLSearchParams(h.split('?')[1]);assert.equal(p.get('entry'),'learning');for(const k of ['record','source','gps','compare'])assert.equal(p.has(k),false);assert.equal(parseInquiryRoute(h).ref,null);assert.equal(parseInquiryRoute(h).topicId,x.topic);}
 for(const i of [0,1]){const prompts=LESSON_CONTENT.flatMap(x=>[x.practice.prompt[i],x.review.prompt[i]]);assert.equal(new Set(prompts).size,34);}
 const view=readFileSync(new URL('../ui/learningContentView.js',import.meta.url),'utf8');assert.doesNotMatch(view,/localStorage|sessionStorage|indexedDB|fetch\(|RecordRef|recordId/);
 const route=readFileSync(new URL('../ui/inquiryIntegration.js',import.meta.url),'utf8');assert.match(route,/inquiryHref\(null,id,\{entry:'learning'\}\)/);
});
