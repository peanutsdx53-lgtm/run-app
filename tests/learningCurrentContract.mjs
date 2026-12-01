// Deterministic markup and content checks. Real DOM actions remain in browser CI.
import assert from 'node:assert/strict';
import {LESSON_CONTENT,LESSON_SOURCES} from '../ui/learningContent.js';
import {grade,mountLearningContent} from '../ui/learningContentView.js';
export const lesson=id=>{const x=LESSON_CONTENT.find(l=>l.id===id);assert.ok(x,id);return x;};
export function markup(id,language='ja'){
 const host={innerHTML:'',addEventListener(){},removeEventListener(){}};
 mountLearningContent(host,{lessonId:id,language,onExplore(){}});return host.innerHTML;
}
export function checkLesson(id){
 const x=lesson(id);
 for(const [i,lang] of ['ja','en'].entries()){
  const html=markup(id,lang);
  assert.ok(html.includes('lang="'+lang+'"'));
  assert.ok(html.includes('class="lc-article"'));
  assert.ok(html.includes('data-lc-activity'));
  assert.equal((html.match(/data-quiz="(?:practice|review)"/g)||[]).length,2);
  assert.equal((html.match(/data-lc-explore/g)||[]).length,1);
  for(const k of ['practice','review']){
   const q=x[k];assert.ok(q.choices.length>=2);assert.equal(q.choices.length,q.reasons.length);
   for(let n=0;n<q.choices.length;n++){assert.deepEqual(grade(q,n),{correct:n===q.correct,reason:q.reasons[n]});assert.ok(q.reasons[n][i].trim());assert.ok(html.includes(`data-lc-answer="${k}" data-value="${n}"`));}
   for(const bad of [undefined,null,'0',NaN,-1,q.choices.length])assert.equal(grade(q,bad),null);
  }
  assert.ok(x.sources.length);for(const s of x.sources){const src=LESSON_SOURCES[s];assert.ok(src?.[0]?.[i]);for(const url of src.slice(1).filter(Boolean))assert.ok(html.includes(url.replaceAll('&','&amp;')),url);}
 }
 return x;
}
