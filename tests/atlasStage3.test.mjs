import test from 'node:test';
import assert from 'node:assert/strict';
import {LESSON_CONTENT,LESSON_SOURCES} from '../ui/learningContent.js';
import {markup,checkLesson} from './learningCurrentContract.mjs';
import {parseInquiryRoute,inquiryHref} from '../ui/inquiryIntegration.js';
for(const x of LESSON_CONTENT)for(const [l,lang] of ['ja','en'].entries())test(`atlas lesson ${lang} ${x.id}: direct chapters, worked visual, both original questions and sources`,()=>{
 const h=markup(x.id,lang);for(const c of [0,1,2,'source'])assert.equal((h.match(new RegExp(`data-atlas-chapter="${c}"`,'g'))||[]).length,1);
 assert.match(h,new RegExp(`data-atlas-lesson-figure="${x.id}"`));assert.match(h,/data-atlas-chapter="0"\s*>/);for(const c of [1,2,'source'])assert.match(h,new RegExp(`data-atlas-chapter="${c}" hidden`));
 assert.match(h,/data-lc-chapter="back"/);const related=[...h.matchAll(/data-lc-related="([^"]+)"/g)].map(m=>m[1]);assert.equal(related.length,2);assert.equal(new Set(related).size,2);assert.ok(related.every(id=>id!==x.id&&LESSON_CONTENT.some(y=>y.id===id))); assert.equal((h.match(/data-lc-explore/g)||[]).length,1);assert.doesNotMatch(h,/run-v1-|data-record-id|<details><summary>(?:研究の出典|Sources and scope)/);
 checkLesson(x.id);assert.equal(parseInquiryRoute(inquiryHref(null,x.topic,{entry:'learning'})).ref,null);
 assert.ok(h.includes(x.limit[l].replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')));
});
