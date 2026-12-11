import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EXPLORATION_V2} from '../ui/explorationV2Data.js';
import {provisionalFigures,trackedPhaseMarkup} from '../ui/explorationV2Figures.js';
import {ROF_J_ANCHORS,referenceImageUrl} from '../ui/rofJScale.js';
import {environmentPhotos} from '../ui/environmentPhotos.js';
import {mountLearningContent,LESSON_IDS} from '../ui/learningContentView.js';
import {currentTopicId} from '../ui/inquiryTopics.js';
import {parseLegacyOrTypedLink} from '../ui/recordRef.js';
import {DATA_KEYS,PORTABLE_LOCAL_FIELDS,PORTABLE_FORMAT,PORTABLE_VERSION,inspectPortableBackup,validDisplayPreferences} from '../ui/dataManagement.js';
import {GPS_ACTIVITY,GPS_HISTORIC_ACTIVITY} from '../ui/gpsMeasurementCore.js';
import {prepareGpsMeasurement} from '../ui/gpsMeasurementValidation.js';
import {validGpsExperience} from '../ui/gpsReplayIndexedDbStore.js';
import {makeUi,EXPLORATION_NOTE_KEY} from '../ui/inquiryNotes.js';
const removed=["assets/editorial/body-study-reference-thumb.svg","assets/editorial/comparison-thumb.svg","assets/editorial/fatigue-thumb.svg","assets/editorial/entry/course-location.svg","assets/editorial/entry/practice-during.svg","assets/editorial/entry/recovery-context.svg","assets/editorial/entry/voluntary-reflection.svg","assets/editorial/indoor-track-article.webp","assets/editorial/park-path-article.webp","assets/editorial/post-run-meal-article.webp","assets/editorial/walk-article.webp","assets/editorial/walk-thumb.webp","assets/environment/05_surface_treadmill.webp","assets/environment/06_surface_trail.webp","assets/environment/07_surface_natural_grass.webp","assets/environment/08_surface_artificial_turf.webp","assets/environment/09_surface_sand.webp","assets/environment/10_weather_winter_park.webp"];
const refs=new Set(),check=p=>{const q=p.replace(/^\.\//,'');assert(existsSync(q),q);refs.add(q);};
const htmlPaths=h=>{for(const m of h.matchAll(/src="((?:\.\/)?assets\/[^"]+)"/g))check(m[1]);};
for(const a of EXPLORATION_V2.articles){for(const v of a.photo?.variants??[])check(v.path);for(const l of ['ja','en'])for(let i=0;i<a.content[l].parts.length;i++)htmlPaths(provisionalFigures(l).figureForPart(a.id,i));}
for(let i=0;i<4;i++)htmlPaths(trackedPhaseMarkup(i));
for(const anchor of ROF_J_ANCHORS)check(referenceImageUrl(anchor));
for(const l of ['ja','en']){for(const kind of ['surface','weather'])htmlPaths(environmentPhotos(l,kind));for(const lessonId of LESSON_IDS){const host={innerHTML:'',addEventListener(){},removeEventListener(){},querySelector(){return null},replaceChildren(){}};const dispose=mountLearningContent(host,{language:l,lessonId});htmlPaths(host.innerHTML);dispose();}}
const entrySource=readFileSync('ui/inquiryIntegration.js','utf8');
const entry=entrySource.match(/const entryArt=Object.freeze\(\{([^}]+)\}\);/)[1];for(const m of entry.matchAll(/:'([^']+)'/g))check('assets/editorial/'+m[1]);
for(const f of ['body-study-strike0.svg','body-study-strike1.svg','body-study-strike2.svg','effort-talk.svg','effort-breath.svg'])check('assets/editorial/'+f);
for(const f of ['assets/explore-recovery/muscle-lengthening-light.svg','assets/explore-recovery/muscle-lengthening-dark.svg'])check(f);
for(const f of ['manifest.webmanifest','manifest.en.webmanifest']){const m=JSON.parse(readFileSync(f,'utf8'));for(const i of m.icons)check(i.src);}
for(const f of ['assets/editorial/ATTRIBUTION.json','assets/environment/ATTRIBUTION.json'])for(const r of JSON.parse(readFileSync(f,'utf8'))){for(const v of r.variants??[{path:'assets/environment/'+r.name,sha256:r.sha256}]){check(v.path);assert.equal(createHash('sha256').update(readFileSync(v.path)).digest('hex'),v.sha256);}}
for(const p of removed)assert(!existsSync(p),p);
const present=[...readdirSync('assets',{recursive:true}),...readdirSync('icons',{recursive:true}).map(x=>'../icons/'+x)].filter(x=>/\.(svg|jpg|png|webp)$/.test(x)).map(x=>x.startsWith('../')?x.slice(3):'assets/'+x);
assert.equal(present.length,47);assert.deepEqual(present.filter(p=>!refs.has(p)),[]);
const oldTopics={'fatigue-reading':'felt-fatigue','personal-record-use':'voluntary-reflection','body-upper':'body-posture','life-daily':'recovery-context','practice-warmup':'practice-during','practice-after':'practice-during','goal-choices':'goal-meaning','goal-enjoyment':'goal-meaning'};for(const [k,v] of Object.entries(oldTopics))assert.equal(currentTopicId(k),v);assert.equal(currentTopicId('unknown'),'unknown');
const mid='run-v1-11111111-1111-4111-8111-111111111111',gid='gps-v2-12345678';
assert.deepEqual(parseLegacyOrTypedLink('#/result?record='+mid,'result').value,{sourceType:'MANUAL',recordId:mid});
assert.deepEqual(parseLegacyOrTypedLink('#/result?gps='+gid,'result').value,{sourceType:'GPS_V2',recordId:gid});
assert(!parseLegacyOrTypedLink('#/result?gps='+gid+'&record='+mid,'result').ok);
assert(!parseLegacyOrTypedLink('#/result?source=manual&record='+gid,'result').ok);
assert(!Object.hasOwn(GPS_ACTIVITY,'MIXED'));assert(Object.hasOwn(GPS_HISTORIC_ACTIVITY,'MIXED'));assert(!prepareGpsMeasurement({phase:'finished',activity:'MIXED'}).ok);
const exp={source:'USER_REPORTED',rofBefore:0,rofAfter:null,beforeCapturedAt:null,afterCapturedAt:null,memo:''};assert(validGpsExperience(exp));assert(validGpsExperience({...exp,surface:'UNKNOWN'}));assert(!validGpsExperience({...exp,rofAfter:11}));
assert(validDisplayPreferences({textSize:'standard',motion:'system'}));assert(!validDisplayPreferences({textSize:'standard',motion:'system',unknown:true}));
const base={format:PORTABLE_FORMAT,version:PORTABLE_VERSION,exportedAt:'2026-12-09T00:00:00.000Z',gps:null};
const oldFields=Object.fromEntries(DATA_KEYS.map(k=>[k,null]));const publicFields=Object.fromEntries(DATA_KEYS.map(k=>[PORTABLE_LOCAL_FIELDS[k],null]));assert(inspectPortableBackup(JSON.stringify({...base,local:oldFields})).ok);assert(inspectPortableBackup(JSON.stringify({...base,local:publicFields})).ok);assert(!inspectPortableBackup(JSON.stringify({...base,local:{...publicFields,[DATA_KEYS[0]]:null}})).ok);
const note={id:'old-1',category:'01',text:'old note',createdAt:'2026-12-01T00:00:00.000Z'};let writes=0;const storage={getItem:k=>k===EXPLORATION_NOTE_KEY?JSON.stringify([note]):null,setItem(){writes++}};const u=makeUi(storage);assert(u.canSave);assert.deepEqual(u.notes,[note]);assert.equal(writes,0);
console.log(JSON.stringify({passed:true,removed:removed.length,retainedAssets:present.length,checkedAssetPaths:refs.size,legacyTopicMappings:8,legacyContracts:'isolated old links, GPS gait and experience, display, backup namespaces, read-only historical note; not real IndexedDB migration'}));

import {ENGLISH_CONTEXTUAL_COPY,translateContextualText} from '../ui/englishContextualCopy.js';
import {ENGLISH_GUIDE_COPY} from '../ui/englishGuideCopy.js';
for(const k of ["条件を変えて考える","学習の一覧へ戻る","疲れと回復、2026-11-11 に保存したROF-Jの入力に関連","走りの記録、入力中の走行距離・時間などに関連"])assert(!Object.hasOwn(ENGLISH_CONTEXTUAL_COPY,k));
for(const k of ["アプリ内の表示には日本語を使用します。","初回の利用規約・プライバシー確認は日本語です。英語プレビューは利用開始後の設定で選択できます。","この設定画面で英語プレビューを選べます。初回の利用規約・プライバシー確認は正式な日本語の文書で行います。"])assert(!Object.hasOwn(ENGLISH_GUIDE_COPY,k));
for(const phrase of ['30分の時間枠 · 5分/km','30分走る（一定ペース）','5分走る → 2分歩く · 7分サイクル','走る5分 ＋ 歩く2分','目標距離まで 30分','30分間、入力したペースが変わらないと仮定すると、Aは6km、Bは5kmです。進行距離の差は1kmです。実際の道路上の到達地点は不明です。手動設定だけでは位置・坂道の順序を特定できません。'])assert.equal(translateContextualText(phrase),null);
assert.equal(translateContextualText('目標 5 km ／ 残り 2 km',{element:{matches:s=>s==='[data-gps-goal]'}}),'Goal 5 km / Remaining 2 km');
console.log(JSON.stringify({obsoleteTranslationChecks:13,currentGpsGoalPreserved:true}));

import {ENGLISH_SETTINGS_COPY} from '../ui/englishSettingsCopy.js';
import {ENGLISH_INQUIRY_COPY} from '../ui/englishInquiryCopy.js';
assert(!Object.hasOwn(ENGLISH_SETTINGS_COPY,'日本語・English (preview)'));
for(const k of ['一般知識・比較計算・記録編集とは別の問いです。ここでは保存も採点もしません。既存テーマの任意メモはそのまま利用できます。','ここは新しい睡眠・休養入力や比較計算ではありません。学習の採点や自動的な走行処方も行いません。既存テーマの任意メモとは独立した読取専用の問いです。'])assert(!Object.hasOwn(ENGLISH_INQUIRY_COPY,k));
console.log(JSON.stringify({obsoleteGuideAndInquiryEntries:3}));

import {ENGLISH_GPS_EXPLORATION_COPY} from '../ui/englishGpsExplorationCopy.js';
for(const retired of [
 '学習から探究に移りました。走行記録は未選択です。',
 '学びの内容は一般的な知識です。あなたの身体や調子の原因を自動的に判定しているわけではありません。'
])assert(!Object.hasOwn(ENGLISH_GPS_EXPLORATION_COPY,retired),retired);
assert.equal(ENGLISH_GPS_EXPLORATION_COPY['指定された走行記録が見つかりません。保存済み記録との関連づけは行いません。'],
 'The specified saved activity was not found. No link to another record is created.');
console.log(JSON.stringify({retiredIndependentLearningCopy:2,currentMissingRecordCopy:true}));

/* The OS can delay, reject, cancel or revoke permission. A cancelled callback must not start a measurement. */
import {createGpsSession} from '../ui/gpsMeasurementCore.js';
{
 let time=1000,callbacks=[],clears=[],foreground=true;
 const geo={getCurrentPosition(ok){ok()},watchPosition(ok,err){callbacks.push({ok,err});return callbacks.length},clearWatch(id){clears.push(id)}};
 const gps=createGpsSession({geo,now:()=>time,canActivate:()=>foreground,pendingTimeoutMs:30000});
 const fix=(index,lat=37,accuracy=5)=>callbacks[index].ok({coords:{latitude:lat,longitude:139,accuracy},timestamp:time});
 assert(gps.start());assert.equal(gps.state.phase,'ready');assert(gps.state.permissionPending);time+=10000;assert.equal(gps.elapsed(),0);
 callbacks[0].err({code:1});assert.equal(gps.state.phase,'ready');assert(!gps.state.permissionPending);assert.equal(gps.elapsed(),0);
 fix(0);assert.equal(gps.state.accepted,0);
 assert(gps.start());callbacks[1].err({code:2});callbacks[1].err({code:3});assert(gps.state.permissionPending);time+=2000;fix(1,37,100);assert.equal(gps.elapsed(),0);assert(gps.state.permissionPending);
 assert(gps.cancelPending());fix(1);assert.equal(gps.state.accepted,0);
 assert(gps.start());time+=2000;foreground=false;fix(2);assert.equal(gps.state.phase,'ready');assert(gps.state.permissionPending);assert.equal(gps.state.accepted,0);foreground=true;
 assert(gps.refreshPendingVisibility());fix(2);assert.equal(gps.state.accepted,0);time+=1000;fix(3);assert.equal(gps.elapsed(),0);assert.equal(gps.state.phase,'running');
 time+=3500;fix(3,37.00018);assert(gps.state.distanceM>=10);assert.equal(gps.elapsed(),3500);assert(gps.pause());
 assert(gps.resume());time+=10000;assert.equal(gps.elapsed(),3500);callbacks[4].err({code:1});assert.equal(gps.state.phase,'paused');assert(!gps.state.permissionPending);assert.equal(gps.elapsed(),3500);
 assert(gps.resume());time+=10000;fix(5,37.001);assert.equal(gps.elapsed(),3500);assert.equal(gps.state.phase,'running');assert(gps.state.distanceM<30);
 time+=1000;assert(gps.finish());assert.equal(gps.elapsed(),4500);assert.equal(gps.state.phase,'finished');assert.deepEqual(clears,[1,2,3,4,5,6]);
 const immediate=createGpsSession({geo:{getCurrentPosition(ok){ok()},watchPosition(ok,err){err({code:1});return 9},clearWatch(id){assert.equal(id,9)}},now:()=>1000});
 assert(!immediate.start());assert.equal(immediate.state.phase,'ready');assert(!immediate.state.permissionPending);
 const timeout=createGpsSession({geo:{getCurrentPosition(){},watchPosition(){throw Error('Unexpected watch')},clearWatch(){}},pendingTimeoutMs:5});
 assert(timeout.start());await new Promise(r=>setTimeout(r,20));assert(!timeout.state.permissionPending);assert.equal(timeout.state.phase,'ready');assert.equal(timeout.elapsed(),0);
 console.log(JSON.stringify({gpsPermissionLifecycle:true,initialDenial:true,resumeDenial:true,lateCallbackIgnored:true,timeout:true,backgroundGuard:true}));
}

/* Explicit one-shot acquisition: no watch on denial/cancel, no clock before foreground fix. */
{
 let request,watchCount=0,now=1000,fixWatch,failWatch;
 const geo={getCurrentPosition(ok,err){request={ok,err}},watchPosition(ok,err){watchCount++;fixWatch=ok;failWatch=err;return watchCount},clearWatch(){}};
 const gps=createGpsSession({geo,now:()=>now});
 assert(gps.start());assert.equal(watchCount,0);request.err({code:1});assert(!gps.state.permissionPending);assert.equal(watchCount,0);
 assert(gps.start());const cancelled=request;assert(gps.cancelPending());cancelled.ok();assert.equal(watchCount,0);
 assert(gps.start());const pending=request;now+=1000;pending.ok({coords:{latitude:37,longitude:139,accuracy:5},timestamp:now});assert.equal(watchCount,1);assert.equal(gps.elapsed(),0);assert.equal(gps.state.phase,'running');assert.equal(gps.state.accepted,1);
 now+=500;fixWatch({coords:{latitude:37,longitude:139,accuracy:5},timestamp:now});assert.equal(gps.state.distanceM,0);assert.equal(gps.state.accepted,1);
 now+=500;failWatch({code:1});assert.equal(gps.state.phase,'paused');assert.equal(gps.elapsed(),1000);
 console.log(JSON.stringify({initialPermissionRequest:true,denialNoWatch:true,cancelNoWatch:true,foregroundFixStartsClock:true}));
}

{
 let initial,watchFix,visible=true,now=1000;
 const geo={getCurrentPosition(ok){initial=ok},watchPosition(ok){watchFix=ok;return 1},clearWatch(){}};
 const gps=createGpsSession({geo,now:()=>now,canActivate:()=>visible});
 const pos=(accuracy)=>({coords:{latitude:37,longitude:139,accuracy},timestamp:now});
 assert(gps.start());initial(pos(100));assert(gps.state.permissionPending);assert.equal(gps.elapsed(),0);
 now+=1000;watchFix(pos(5));assert.equal(gps.state.phase,'running');assert.equal(gps.elapsed(),0);assert(gps.pause());
 assert(gps.resume());visible=false;now+=1000;initial(pos(5));assert(gps.state.permissionPending);assert.equal(gps.state.phase,'paused');
 visible=true;assert(gps.refreshPendingVisibility());now+=1000;watchFix(pos(5));assert.equal(gps.state.phase,'running');assert.equal(gps.state.distanceM,0);assert(gps.pause());
 console.log(JSON.stringify({invalidInitialFixWaits:true,hiddenInitialFixRequiresForegroundFix:true}));
}

{
 let fail,events=[];
 const gps=createGpsSession({geo:{getCurrentPosition(ok,err){fail=err},watchPosition(){throw Error('Unexpected watch')},clearWatch(){}},onAccess:e=>events.push(e)});
 assert(gps.start());fail({code:1,message:'Geolocation disabled by permissions policy. 37.1 139.2'});
 assert.equal(gps.state.phase,'ready');assert(!gps.state.permissionPending);
 assert.deepEqual(events,[{stage:'initial',outcome:'request',code:0,hint:'unknown'},{stage:'initial',outcome:'error',code:1,hint:'policy'}]);
 assert(!JSON.stringify(events).includes('37.1'));
 const resilient=createGpsSession({geo:{getCurrentPosition(ok,err){err({code:1})}},onAccess(){throw Error('observer') }});
 assert(!resilient.start());assert(!resilient.state.permissionPending);
 console.log(JSON.stringify({localAccessStatus:true,rawErrorExcluded:true,observerCannotBlockPermissionRequest:true}));
}
