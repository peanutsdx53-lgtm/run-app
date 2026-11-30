import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=x=>readFileSync(new URL(x,import.meta.url),'utf8');
test('I3: revealed private inquiry is hidden before asynchronous route refresh',()=>{
 const app=read('../app.js'),start=app.indexOf('window.addEventListener("hashchange",async()=>{');
 const dispose=app.indexOf('inquiryIntegration.onRoute(destination)',start);
 const outgoing=app.indexOf("const outgoingInquiry=app.querySelector('#inquiry-root')",start);
 const seal=app.indexOf('outgoingInquiry.hidden=true;outgoingInquiry.replaceChildren()',outgoing);
 const resume=app.indexOf('await canonical.refresh();',start);
 assert.ok(start>=0&&dispose>start&&outgoing>dispose&&seal>outgoing&&resume>seal,'synchronous disposal and redaction before reads');
 const integration=read('../ui/inquiryIntegration.js');
 assert.match(integration,/function onRoute\(hash\)\{if\(route&&hash!==route\)dispose\(\)/);
 assert.match(integration,/function dispose\(\)\{epoch\+\+;closeDialog\(\);view\?\.destroy\(\)/);
 assert.match(integration,/if\(epoch!==token\|\|revealSequence!==sequence\|\|!ctx\|\|JSON.stringify\(ctx.ref\)!==ref\|\|location.hash!==route\|\|view\?\.getState\(\).topic!==topic\)return;/);
 assert.match(read('../ui/explorationContentView.js'),/host.replaceChildren\(\)/);
});
test('I3: retired private inquiry is not rendered or read by active routes',()=>{
 const app=read('../app.js');
 assert.doesNotMatch(app,/data-e-mental-reveal|explorationMentalInquiry|mentalInquiryModel/);
});
test('I3: new cache generation is aligned with the private route repair',()=>{
 const index=read('../index.html'),sw=read('../sw.js');
 const version=index.match(/app\.js\?v=([\w-]+)/)?.[1];
 assert.ok(version,'current versioned app entry is present');
 assert.ok(sw.includes('app.js?v='+version),'current app entry is precached');
 assert.match(sw,/running-app-ui-shell-20261130-inquiry-namespace-v1/);
});
