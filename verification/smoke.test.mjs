import assert from 'node:assert/strict';
import {evaluateRunningRegion as r} from '../core/runningEvidence/runningEvidenceEngine.js';
import {evaluateMobileWalkJogRegion as w} from '../core/internal/mobileWalkJogSpeedModel.js';
import {isValidRofJ,ROF_J_ANCHORS} from '../ui/rofJScale.js';
import {checkManualRequiredFields,checkRecordDraft} from '../ui/recordDraftReview.js';
const results=[];function test(name,fn){try{fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:String(e)})}}
for(const [id,raw,index] of [['R01',1.145,143.125],['R02',0.0895266022499757,100.0000025131924],['R05',742,94.28208386277001],['R10',376.942,116.7183774578108]])test('r15 golden '+id,()=>{const a=r(id,3);assert(Math.abs(a.rawValue-raw)<1e-9);assert(Math.abs(a.reference100-index)<1e-4);assert.equal(a.state,'CONTEXT_LIMITED')});
for(let i=1;i<=12;i++){const id='R'+String(i).padStart(2,'0');for(const v of [0,-1,NaN,Infinity,null,99])test('invalid/outside '+id+' '+v,()=>{const a=r(id,v);assert.equal(a.state,'NOT_CALCULABLE');assert.equal(a.reference100,null)});test('mixed '+id,()=>assert.equal(r(id,3,{walkingMixed:true}).reasonCode,'MIXED_GAIT'))}
for(const [g,v] of [['WALK',1.5],['JOGGING',2.5]])test(g+' reference',()=>{const a=w({gaitId:g,regionId:'R01',speedMps:v});assert.equal(a.index,100);assert.equal(a.outputStatus,'OK')});
test('ROF-J 0/null and anchors',()=>{assert(isValidRofJ(0));assert(isValidRofJ(10));for(const v of [null,undefined,'0',-1,11,2.5,NaN])assert(!isValidRofJ(v));assert.deepEqual(ROF_J_ANCHORS.map(x=>x.position),[0,2.5,5,7.5,10])});
const draft={distance:'6',minutes:'33',activityGait:'RUNNING'};
test('manual valid',()=>assert(checkManualRequiredFields(draft).ok));
for(const patch of [{distance:''},{distance:'0'},{distance:'-1'},{distance:'NaN'},{minutes:'0'},{minutes:''},{activityGait:'UNKNOWN'}])test('manual reject '+JSON.stringify(patch),()=>assert(!checkManualRequiredFields({...draft,...patch}).ok));
test('mixed distance invalid',()=>assert(!checkRecordDraft({...draft,runningFormat:'RUN_WALK',runWalkRunningDistanceKm:'6',runWalkRunningDurationMinutes:'20'}).ready));
console.log(JSON.stringify({scope:'r15 golden regression and boundary checks; not original-source validation or native IDB',passed:results.filter(x=>x.pass).length,total:results.length,results},null,2));if(results.some(x=>!x.pass))process.exitCode=1;
