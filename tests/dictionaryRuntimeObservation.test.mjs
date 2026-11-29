import test from 'node:test';
import assert from 'node:assert/strict';
import {dictionaryKeys,summarizeDictionaryObservations} from './dictionaryRuntimeObservation.mjs';

test('runtime dictionary observations preserve overlapping dictionary membership and unobserved keys',()=>{
 const keys={common:['a','b'],dynamic:['a','c'],redesign:['a','d']};
 const result=summarizeDictionaryObservations([{common:['a','unknown','a'],dynamic:['a']},{common:['b'],redesign:['d']}],keys);
 assert.deepEqual(result,{common:{total:2,observed:['a','b'],unobserved:[]},dynamic:{total:2,observed:['a'],unobserved:['c']},redesign:{total:2,observed:['d'],unobserved:['a']}});
 for(const [name,ks] of Object.entries(dictionaryKeys))assert.ok(ks.length>0,name);
 assert.deepEqual(summarizeDictionaryObservations([]).common.unobserved,dictionaryKeys.common);
});
