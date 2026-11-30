import test from 'node:test';
import assert from 'node:assert/strict';
import {dictionaryKeys,directKeys,summarizeDictionaryObservations} from './dictionaryRuntimeObservation.mjs';

test('runtime dictionary observations preserve overlapping dictionary membership and unobserved keys',()=>{
 const keys={common:['a','b'],dynamic:['a','c'],redesign:['a','d']};
 const result=summarizeDictionaryObservations([{common:['a','unknown','a'],dynamic:['a']},{common:['b'],redesign:['d']}],keys);
 assert.deepEqual(result,{common:{total:2,observed:['a','b'],unobserved:[]},dynamic:{total:2,observed:['a'],unobserved:['c']},redesign:{total:2,observed:['d'],unobserved:['a']}});
 for(const [name,ks] of Object.entries(dictionaryKeys))assert.ok(ks.length>0,name);
 assert.deepEqual(summarizeDictionaryObservations([]).common.unobserved,dictionaryKeys.common);
});

test('direct localized content observation keys cover every adopted title and question, separately from legacy dictionary keys',()=>{
 assert.equal(directKeys.inquiry.length,54);
 assert.equal(directKeys.learning.length,34);
 for(const scope of ['inquiry','learning']){
  assert.ok(directKeys[scope].every(x=>typeof x==='string'&&x.trim()&&!/[ぁ-ゟァ-ヿ一-龯]/.test(x)),scope);
  const key=directKeys[scope][0];
  const report=summarizeDictionaryObservations([{[scope]:[key]}]);
  assert.deepEqual(report[scope].observed,[key]);
  assert.deepEqual(report.redesign.observed,[]);
 }
});
