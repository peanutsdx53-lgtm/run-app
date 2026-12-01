import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DATA_KEYS,RESET_KEYS,PORTABLE_LOCAL_FIELDS,exportPortableBackup,inspectPortableBackup,planPortableRestore} from '../ui/dataManagement.js';
import {saveDisplay,DISPLAY_KEY} from '../ui/settingsExperience.js';
import {MANUAL_DB} from '../ui/manualRunCanonical.js';
import {ANNOTATION_DB} from '../ui/annotationStore.js';
import {GPS_V2_DB} from '../ui/gpsReplayIndexedDbStore.js';
import {MANUAL_RUN_WRITE_LOCK} from '../ui/manualRunLock.js';
import {eraseAllAcrossNamespaces,PREVIOUS_DATABASES,PREVIOUS_LOCAL_RESET_KEYS,PREVIOUS_WRITE_LOCK,RESET_SESSION_KEYS} from '../ui/previousNamespaceCleanup.js';
const storage=entries=>{const values=new Map(Object.entries(entries||{}));return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k),values}};
const mock=({locked=false,failDb=null}={})=>{const calls=[];const session=storage(Object.fromEntries([...RESET_SESSION_KEYS,'unrelated'].map(x=>[x,'keep'])));const idb={deleteDatabase(name){calls.push(name);const request={};queueMicrotask(()=>name===failDb?request.onblocked():request.onsuccess());return request}};const locks={request:async(name,options,fn)=>{assert.equal(name,PREVIOUS_WRITE_LOCK);assert.deepEqual(options,{mode:'exclusive',ifAvailable:true});return fn(locked?null:{name})}};return {calls,session,idb,locks}};
test('P08-J: neutral active storage and portable names are independent of exact deletion-only history',()=>{
 const active=[...DATA_KEYS,MANUAL_DB,ANNOTATION_DB,GPS_V2_DB,MANUAL_RUN_WRITE_LOCK];
 assert.equal(new Set(active).size,active.length);assert.ok(active.every(x=>x.startsWith('running-app-v2-')));
 assert.equal(Object.keys(PORTABLE_LOCAL_FIELDS).length,10);assert.ok(Object.values(PORTABLE_LOCAL_FIELDS).every(x=>!x.includes('running-app')&&!x.includes('runload')));
 assert.ok(PREVIOUS_LOCAL_RESET_KEYS.every(k=>RESET_KEYS.includes(k)&&!DATA_KEYS.includes(k)));assert.ok(PREVIOUS_DATABASES.every(k=>!active.includes(k)));
 assert.equal(new Set(RESET_KEYS).size,RESET_KEYS.length);
 const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');assert.equal((app.match(/eraseAllAcrossNamespaces\(/g)||[]).length,1);assert.match(app,/if\(!dataUi\.deleteAgreed\|\|!confirmedDeleteWord\(\)\)return;/);
});
test('P08-J: current display save including language can be exported; invalid or unknown fields fail closed',async()=>{
 const s=storage();assert.equal(saveDisplay(s,{language:'en',textSize:'large',motion:'reduce'}).ok,true);
 const original=s.getItem(DISPLAY_KEY),exp=await exportPortableBackup(s);assert.equal(exp.ok,true,exp.reason);const b=JSON.parse(exp.text);
 assert.equal(b.local.displayPreferences,original);assert.equal(inspectPortableBackup(exp.text).ok,true);
 assert.equal(planPortableRestore(storage(),exp.text).writes[DISPLAY_KEY],original);
 for(const bad of [{textSize:'large',motion:'reduce',language:'other'},{textSize:'large',motion:'reduce',unknown:true}]){b.local.displayPreferences=JSON.stringify(bad);assert.equal(inspectPortableBackup(JSON.stringify(b)).ok,false)}
 assert.equal(s.getItem(DISPLAY_KEY),original);
});
test('P08-J: no explicit confirmation or unavailable former lock means no deletion',async()=>{
 for(const opts of [{confirmed:false},{confirmed:true,locked:true}]){const m=mock(opts);let invoked=false;const result=await eraseAllAcrossNamespaces(()=>{invoked=true;return {ok:true}},{...m,confirmed:opts.confirmed});assert.equal(result.ok,false);assert.equal(result.partial,false);assert.equal(invoked,false);assert.deepEqual(m.calls,[]);assert.equal(m.session.values.size,RESET_SESSION_KEYS.length+1)}
});
test('P08-J: complete explicit deletion uses exact DB allowlist, removes only owned session receipts',async()=>{
 const m=mock();let invoked=0;const result=await eraseAllAcrossNamespaces(()=>{invoked++;return {ok:true,reason:'current cleared'}},{...m,confirmed:true});assert.equal(result.ok,true);assert.equal(invoked,1);assert.deepEqual(m.calls,PREVIOUS_DATABASES);assert.deepEqual([...m.session.values],[['unrelated','keep']]);
});
test('P08-J: failed current deletion or blocked former database never claims completion',async()=>{
 const a=mock(),x=await eraseAllAcrossNamespaces(()=>({ok:false,partial:true}),{...a,confirmed:true});assert.equal(x.ok,false);assert.deepEqual(a.calls,[]);
 const b=mock({failDb:PREVIOUS_DATABASES[1]}),y=await eraseAllAcrossNamespaces(()=>({ok:true}),{...b,confirmed:true});assert.equal(y.ok,false);assert.equal(y.partial,true);assert.deepEqual(b.calls,PREVIOUS_DATABASES.slice(0,2));assert.equal(b.session.values.size,RESET_SESSION_KEYS.length+1);
});
