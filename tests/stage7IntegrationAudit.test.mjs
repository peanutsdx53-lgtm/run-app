import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('stage7: responsive 200% navigation text remains full-length and PWA uses one new stylesheet generation',()=>{
 const shell=read('ui/unifiedLearningShell.css'),html=read('index.html'),sw=read('sw.js');
 assert.match(shell,/grid-template-columns:repeat\(auto-fit,minmax\(min\(100%,clamp\(60px,3\.2rem,112px\)\),1fr\)\)!important/);
 assert.match(shell,/white-space:nowrap!important/);
 const learning=read('ui/learningContentView.css');assert.match(learning,/grid-template-columns:44px minmax\(0,1fr\) 44px/);
 assert.match(html,/styles\.css\?v=20261126-cleanup-v5/);
 assert.match(sw,/running-app-ui-shell-20261130-inquiry-namespace-v1/);
 assert.match(sw,/\.\/styles\.css\?v=20261126-cleanup-v5/);
 assert.doesNotMatch(sw,/styles\.css\?v=20261115-retire-whatif-v1/);
 const record=read('ui/recordExperience.css');
 assert.match(record,/font-size:min\(1\.3rem,10vw\)!important/);
 assert.match(learning,/@container \(max-width: 12rem\)/);
 assert.match(learning,/\.lc-root \.lc-top>div\{grid-column:1\/-1;grid-row:2\}/);
});
test('stage7: final research and privacy invariants retained across merged stages',()=>{
 const app=read('app.js'),result=read('ui/resultExperience.js'),
  gps=read('ui/gpsDynamicResult.js'),hist=read('ui/historyExperience.js');
 assert.match(result,/\['body','身体'\],\['fatigue','疲労感'\],\['radar','過去と比較'\]/);
 assert.match(gps,/GPS_GAP/);
 assert.match(gps,/身体負荷の実測ではありません/);
 assert.match(hist,/GPS_V2/);
 assert.match(app,/saveDetails:gpsSelfReport\.saveRoute===true/);
 assert.doesNotMatch(app,/gps-history-item/);
});
