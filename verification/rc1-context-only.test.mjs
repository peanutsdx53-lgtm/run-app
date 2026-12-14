import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mountLearningContent,LESSON_IDS} from '../ui/learningContentView.js';
// RC1: preserve legacy markup hash after removing only eight explicitly reviewed disclosures.
const hashes=[],rawHashes=[];
const keys={
 ja:{'pace-basics':'本人の測定値ではありません · 計算例　分/km','step-pace':'本人の測定値ではありません · 計算例　cm × 歩/分','speed-motion':'本人の測定値ではありません · 研究例　m/s','slope-body':'本人の測定値ではありません · 研究例　傾斜'},
 en:{'pace-basics':'Not personal measurements · Example · min/km','step-pace':'Not personal measurements · Example · cm × steps/min','speed-motion':'Not personal measurements · Study · m/s','slope-body':'Not personal measurements · Study · slope'}
};
let disclosures=0;
for(const language of ['ja','en'])for(const lessonId of [...LESSON_IDS,'step-repeat','invalid',null]){
 const listeners=new Map();
 const host={innerHTML:'',addEventListener(k,v){listeners.set(k,v)},removeEventListener(k){listeners.delete(k)},querySelector(){return null},replaceChildren(){}};
 const dispose=mountLearningContent(host,{language,lessonId});
 assert(!/data-lc-answer|data-lc-chapter|data-lc-open/.test(host.innerHTML));
 let html=host.innerHTML;
 rawHashes.push(createHash('sha256').update(html).digest('hex'));
 const added=keys[language][lessonId];
 const markers=[...html.matchAll(/<p class="rl-lesson-key">[^<]*<\/p>/g)].map(m=>m[0]);
 if(added){
  const tag='<p class="rl-lesson-key">'+added+'</p>';
  assert.deepEqual(markers,[tag],language+':'+lessonId);
  const prefix='<article class="lc-article">';
  assert(html.includes(prefix+tag+'<h2 '),language+':'+lessonId+' disclosure placement');
  html=html.replace(prefix+tag,prefix);
  disclosures++;
 }else assert.deepEqual(markers,[],language+':'+lessonId);
 hashes.push(createHash('sha256').update(html).digest('hex'));
 dispose();assert.equal(listeners.size,0);
}
assert.equal(hashes.length,48);assert.equal(disclosures,8);
assert.equal(createHash('sha256').update(rawHashes.join('\n')).digest('hex'),'f54f2d217e88f3f26d005f8a58df2d49e5b67622cf8ea7b4df524c163daad5ad','RC1 exact context HTML');
console.log(JSON.stringify({disclosures,unchanged:40,legacyNormalized:48}));
assert.equal(createHash('sha256').update(hashes.join('\n')).digest('hex'),'855dc79fd60a962de1e1af0c5961e2f2e1ccad0e990c0f9565eda22969cf53b9','Baseline context HTML changed; review and explicitly update golden only for approved copy/UI changes');
console.log(JSON.stringify({passed:true,contextStates:48,oldQuizControls:0,scope:'initial markup and listener cleanup; not a browser interaction test'}));

import {createInquiryIntegration} from '../ui/inquiryIntegration.js';
import {renderDataBackup,renderDataDelete,makeDataUi} from '../ui/dataManagementUi.js';
import {ENGLISH_BACKUP_COPY} from '../ui/englishBackupCopy.js';
import {readFileSync} from 'node:fs';
let routeCases=0;
for(const language of ['ja','en'])for(const [hash,expected] of [['#/learning',false],['#/learning?lesson=step-repeat',true],['#/learning?lesson=pace-basics&context=1',true],['#/learning?lesson=pace-basics&lesson=step-repeat',false],['#/learning?lesson=pace-basics&context=0',false],['#/learning?lesson=unknown',false]]){
 const host={innerHTML:'',isConnected:true,addEventListener(){},removeEventListener(){},querySelector(){return null},replaceChildren(){}};
 const app=createInquiryIntegration({language:()=>language});
 app.mountLearn(host,hash);
 assert.equal(host.innerHTML.includes('data-context-help'),expected);
 assert(!/data-lc-answer|data-lc-chapter|data-lc-open/.test(host.innerHTML));
 if(!expected){assert(host.innerHTML.includes('#/practice'));assert(host.innerHTML.includes('#/exploration-tree'))}
 app.dispose();routeCases++;
}
for(const html of [renderDataBackup(makeDataUi()),renderDataDelete(makeDataUi())]){
 assert(!html.includes('学習済み'));
}
assert.equal(ENGLISH_BACKUP_COPY['GPS由来の走行に結び付いた補助回答は、GPSを含めると選んだ場合だけ含まれます。'],'Responses linked to GPS runs are included only when you opt to include GPS.');
assert.equal(ENGLISH_BACKUP_COPY['削除対象：週間予定、補助回答・後日追記、プロフィール、利用開始時の確認記録など、本アプリが端末に保存したデータ。'],'Deletes weekly plans, optional responses and later entries, profiles, initial confirmations and other data saved by this app on the device.');
const m=JSON.parse(readFileSync('manifest.webmanifest','utf8'));
assert.equal(m.shortcuts.find(x=>x.url==='./#/exploration-tree').name,'探究');
console.log(JSON.stringify({routeCases,copyChecks:4,manifestShortcut:true}));

import {LESSON_CONTENT} from '../ui/learningContent.js';
assert.equal(LESSON_CONTENT.length,21);
for(const item of LESSON_CONTENT){for(const key of ['group','topic','question','relatedLessons'])assert(!Object.hasOwn(item,key),item.id+': '+key);for(const key of ['title','goal','concept','example','limit','sources','practice','review','headline','lead'])assert(Object.hasOwn(item,key),item.id+': '+key);if(item.repetition)assert(!Object.hasOwn(item.repetition,'question'));}
console.log(JSON.stringify({retiredMetadataAbsent:true,contextCount:21}));

for(const language of ['ja','en']){
 const listeners=new Map(), rendered=[];
 const activity={children:[],firstElementChild:null,querySelector(){return null}};
 const host={
  innerHTML:'',
  addEventListener(name,fn){listeners.set(name,fn)},
  removeEventListener(name){listeners.delete(name)},
  querySelector(selector){return selector==='[data-lc-activity]'?activity:null},
  replaceChildren(){},
  contains(){return true}
 };
 const previousDocument=globalThis.document;
 globalThis.document={createElement(){return {children:[],set innerHTML(html){rendered.push(html)}}}};
 const dispose=mountLearningContent(host,{language,lessonId:'slope-body'});
 try{
  const selectAngle=value=>{
   const button={dataset:{lcSet:'angle',value:String(value)},hasAttribute(){return false}};
   listeners.get('click')({target:{closest(){return button}}});
  };
  for(let angle=0;angle<5;angle++){
   selectAngle(angle);
   assert.equal(rendered.length,angle+1);
   assert(rendered[angle].includes(`data-value="${angle}" aria-pressed="true" data-selected="true"`));
  }
  assert.match(rendered[2],language==='en'?/Baseline/:/基準と同じ/);
  for(const invalid of [-1,5,1.5,'invalid'])selectAngle(invalid);
  assert.equal(rendered.length,5);
 }finally{
  dispose();
  if(previousDocument===undefined)delete globalThis.document;
  else globalThis.document=previousDocument;
 }
}
console.log(JSON.stringify({slopeAngleCases:10,invalidSlopeAngleCases:8}));
