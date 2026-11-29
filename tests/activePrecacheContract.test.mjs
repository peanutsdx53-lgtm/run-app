import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {posix} from 'node:path';

const files=new Set(execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean));
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const sw=read('sw.js');
const match=sw.match(/const ASSETS=(\[[^\n]*\]);/);
assert.ok(match,'precache must be a single JSON array');
const assets=JSON.parse(match[1]);
const cached=new Set(assets);

// Browser DOM links embedded in UI modules are document-relative; ES module imports
// are source-relative. Root-relative UI links and app shell links are normalized here.
function expectedURL(source,reference){
 if(reference.startsWith('./ui/')||reference.startsWith('./assets/')||
    reference.startsWith('./icons/')||/^\.(?:\/)(?:app|pwa|styles)\.(?:js|css)\?/.test(reference)||
    reference.startsWith('./manifest.'))return reference;
 const [target,query]=reference.split('?');
 const path=target.startsWith('/')?target.slice(1):posix.normalize(posix.join(posix.dirname(source),target));
 return './'+path+'?'+query;
}
const active=new Set(),invalid=[];
for(const path of files){
 if(!/^(?:app\.js|pwa\.js|index\.html|styles\.css|manifest(?:\.en)?\.webmanifest)$/.test(path)&&
    !/^(?:ui|core|assets)\/.*\.(?:js|css|svg)$/.test(path))continue;
 if(path==='sw.js')continue;
 const source=read(path);
 for(const item of source.matchAll(/['"\x60]((?:\.{1,2}\/|\/)[^'"\x60\s<>?#]+\.(?:js|css|webmanifest)\?v=[\w.-]+)['"\x60]/g)){
  const url=expectedURL(path,item[1]);
  const base=url.slice(2).split('?')[0];
  if(!files.has(base))invalid.push(path+': '+item[1]+' -> '+base);
  active.add(url);
 }
}

test('all current versioned JavaScript, CSS and manifest requests are exactly precached',()=>{
 assert.deepEqual(invalid,[],'every literal versioned reference must resolve to a tracked resource');
 for(const url of active)assert.ok(cached.has(url),'missing current offline URL: '+url);
 assert.ok(active.size>=70,'unexpected loss of versioned offline entry points');
});

test('obsolete query revisions are not retained solely for historical compatibility',()=>{
 assert.equal(assets.length,cached.size,'precache URLs must not be duplicated');
 for(const url of assets.filter(x=>x.includes('?v='))){
  assert.ok(active.has(url),'obsolete versioned URL without active reference: '+url);
 }
 for(const url of assets){
  assert.match(url,/^\.\//,'precache must remain in application scope');
  if(url==='./')continue;
  assert.ok(files.has(url.slice(2).split('?')[0]),'precache target missing: '+url);
 }
});

test('offline entry points and dynamic Shadow DOM stylesheet are preserved',()=>{
 for(const url of [
  './app.js?v=20261126-cleanup-v5-css-retired-mirror-stage3-readable-history-daily-compact-daily-only-stage3-copy-notes-copy-dictionary-core-copy-remaining-copy-condition-copy-design1-metrics-design2-usability1-inquiry2-searchfix-copyfix-ux109-terms-focusfix-retirednav-course-reflow-share-choice-quiz-feedback',
  './ui/resultExperience.js?v=20261126-cleanup-v5-readable-history-compact-daily-only',
  './ui/buttonContrastSystem.css?v=20261126-cleanup-v5',
  './ui/resultInlineStyles.js?v=20261119-s09-focus-controls-v1-readable-history-daily-only',
  './ui/gpsReplayIndexedDbStore.js?v=20261126-cleanup-v5',
  './ui/annotationEditor.css?v=20261126-cleanup-v5',
  './ui/historyInlineStyles.js?v=20261121-history-more-filters-v2',
  './ui/englishUi.js?v=20261126-cleanup-v5-readable-history-daily-compact-daily-only-stage3-copy-notes-copy-dictionary-core-copy-remaining-copy-condition-copy-usability1-inquiry2-copyfix-ux109-terms-retirednav-quiz-feedback',
  './ui/actionCopyKeys.js?v=20261122-ux04-stable-actions-v1',
  './manifest.en.webmanifest'
 ])assert.ok(cached.has(url),'necessary offline resource missing: '+url);
 assert.ok(cached.has('./ui/historyInlineStyles.js'));
 assert.ok(!cached.has('./ui/historyExperience.css'),'deleted history mirror must not return');
});
