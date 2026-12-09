import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mountLearningContent,LESSON_IDS} from '../ui/learningContentView.js';
const hashes=[];
for(const language of ['ja','en'])for(const lessonId of [...LESSON_IDS,'step-repeat','invalid',null]){
 const listeners=new Map();
 const host={innerHTML:'',addEventListener(k,v){listeners.set(k,v)},removeEventListener(k){listeners.delete(k)},querySelector(){return null},replaceChildren(){}};
 const dispose=mountLearningContent(host,{language,lessonId});
 assert(!/data-lc-answer|data-lc-chapter|data-lc-open/.test(host.innerHTML));
 hashes.push(createHash('sha256').update(host.innerHTML).digest('hex'));
 dispose();assert.equal(listeners.size,0);
}
assert.equal(hashes.length,48);
assert.equal(createHash('sha256').update(hashes.join('\n')).digest('hex'),'855dc79fd60a962de1e1af0c5961e2f2e1ccad0e990c0f9565eda22969cf53b9','Baseline context HTML changed; review and explicitly update golden only for approved copy/UI changes');
console.log(JSON.stringify({passed:true,contextStates:48,oldQuizControls:0,scope:'initial markup and listener cleanup; not a browser interaction test'}));
