import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {markup} from './learningCurrentContract.mjs';
import {LESSON_IDS} from '../ui/learningContentView.js';
import {shortcutsCard} from '../ui/homeExperience.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const cacheVersion='20261130-inquiry-namespace-v1';
function visibleText(markup){
 return markup.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ')
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ')
  .replace(/<[^>]*>/g,' ').replace(/&(?:amp|nbsp|lt|gt);/gi,' ').replace(/\s+/g,' ');
}
test('P11: no banned product name appears in the current catalogue and all 17 lessons in both languages',()=>{
 for(const lang of ['ja','en'])for(const id of [null,...LESSON_IDS]){const html=markup(id,lang);assert.doesNotMatch(visibleText(html),/runload|chatgpt|\bAI\b/i,`${lang}:${id}`);assert.ok(visibleText(html).length>50);}
});

test('P11: the extra three functions remain in Home quick access, never Settings',()=>{
 const home=shortcutsCard(),settings=read('ui/settingsExperience.js');
 for(const route of ['course','learning','consultation']){
  assert.match(home,new RegExp('href="#/'+route+'"'),'Home missing '+route);
  assert.doesNotMatch(settings,new RegExp('href="#/'+route+'"'),'Do not move '+route+' to Settings');
 }
 const app=read('app.js');
 assert.match(app,/const mobileNav=\[[^\n]*\["settings","⚙","設定"\]/);
 assert.doesNotMatch(app,/class="rl-tools-menu"/,'header menu was not removed');
 assert.doesNotMatch(app,/class="icon-install"/,'down-arrow in header was not removed');
 assert.match(app,/class="topbar" hidden aria-hidden="true"/);
});
test('P11: the last stylesheet and offline version are really new',()=>{
 const index=read('index.html'),sw=read('sw.js'),css=read('ui/unifiedLearningShell.css');
 const version='20261130-inquiry-namespace-v1',presentationVersion='20261130-inquiry-namespace-v1';
 assert.ok(index.includes('unifiedLearningShell.css?v=20261122-ux03-reflow-v1'));
 assert.match(index,new RegExp('app\\.js\\?v='+version));
 assert.match(sw,new RegExp('running-app-ui-shell-'+cacheVersion));
 assert.ok(sw.includes('unifiedLearningShell.css?v=20261122-ux03-reflow-v1'));
 assert.match(index,new RegExp('pwa\\.js\\?v='+presentationVersion));
 assert.match(sw,new RegExp('pwa\\.js\\?v='+presentationVersion));
 assert.match(css,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
 assert.match(css,/\.app-shell \.topbar\{display:none!important\}/);
 assert.match(read('ui/learningContentView.css'),/\.lc-root h1/);
 assert.doesNotMatch(index,/s2-utility-links/,'no settings relocation');
});
