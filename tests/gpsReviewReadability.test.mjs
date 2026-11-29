import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const view=readFileSync(new URL('../ui/measurementExperience.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../ui/measurementExperience.css',import.meta.url),'utf8');
test('GPS fatigue entry cards use plain language and keep the scale name on its own explanation screen',()=>{
 for(const label of ['運動前','運動後']){
  assert.ok(view.includes('<strong>'+label+'の疲労感</strong><small>任意・イラストで選択</small></span>'));
 }
 assert.doesNotMatch(view,/class="gps-rof-term"/);
 assert.doesNotMatch(css,/\.gps-rof-term/);
 assert.match(readFileSync(new URL('../ui/rofExperience.js',import.meta.url),'utf8'),/ROF-J/);
});
test('GPS review save controls scale with text magnification while keeping responsive layouts',()=>{
 assert.match(css,/\.gps-review \.gps-live-actions>\*\{min-height:52px;font-size:clamp\(\.8rem,3vw,\.92rem\)/);
 assert.doesNotMatch(css,/\.gps-review \.gps-live-actions>\*\{min-height:50px;font-size:clamp\(11px/);
 assert.match(css,/@media\(max-width:480px\)\{\.gps-review \.gps-live-actions\{grid-template-columns:minmax\(0,1fr\)\}\}/);
 assert.match(view,/data-gps-save-route/);
 assert.match(view,/data-gps-action="save"/);
});
