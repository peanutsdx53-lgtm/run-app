import test from 'node:test';
import assert from 'node:assert/strict';
import {createGpsSession,isGpsGoalValid} from '../ui/gpsMeasurementCore.js';
import {measurementPage,updateGpsGoalControls} from '../ui/measurementExperience.js';
import {ENGLISH_UI_TEXT} from '../ui/englishUi.js';
test('a selected goal is validated before a session can obtain location',()=>{
 let watches=0;const session=createGpsSession({geo:{watchPosition(){watches++;return 1;}}});
 for(const mode of ['time','distance']){
  session.setGoalMode(mode);
  for(const value of ['', '0','-1','0.01','1000.1','1e2','0.15','Infinity','abc']){
   session.setGoalValue(value);assert.equal(isGpsGoalValid(session.state),false,mode+': '+value);
   assert.match(measurementPage(session.state),/data-gps-action="start"[^>]*disabled/);
   assert.equal(session.start(),false);assert.equal(session.state.phase,'ready');assert.equal(watches,0);
  }
  for(const value of ['.1','0.1','1','2.5','1000']){session.setGoalValue(value);assert.equal(isGpsGoalValid(session.state),true);assert.doesNotMatch(measurementPage(session.state),/data-gps-action="start"[^>]*disabled/);}
 }
 session.setGoalMode('free');assert.equal(isGpsGoalValid(session.state),true);assert.equal(watches,0);assert.equal(session.start(),true);assert.equal(watches,1);
});
test('goal mode, missing input and disabled-action labels have English copy',()=>{
 for(const k of ['時間で設定','距離で設定','目標時間を入力してください（0.1〜1000分）。','目標距離を入力してください（0.1〜1000km）。','目標を入力すると開始できます'])assert.ok(ENGLISH_UI_TEXT[k],k);
});

test('same-mode target updates work without replacing or starting the session',()=>{
 const session=createGpsSession();session.setGoalMode('distance');
 const input={setAttribute(k,v){this[k]=v;}},hint={dataset:{},hidden:true},start={dataset:{},setAttribute(k,v){this[k]=v;},removeAttribute(k){delete this[k];}};
 const root={querySelector(q){return q==='[data-gps-goal-value]'?input:q==='[data-gps-goal-hint]'?hint:start;}};
 for(const [value,enabled] of [['',false],['0',false],['5',true],['',false],['10',true]]){
  session.setGoalValue(value);updateGpsGoalControls(root,session.state);
  assert.equal(start.disabled,!enabled);assert.equal(hint.hidden,enabled);assert.equal(input['aria-invalid'],String(!enabled));assert.equal(session.state.phase,'ready');
 }
});
