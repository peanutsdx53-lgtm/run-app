/** Historical namespace names ONLY for explicitly confirmed total erasure.
 * Never read, copy, write or erase old data during startup or normal operation.
 * Before publishing this namespace change, export the previous public version's
 * current portable backup (v3 when including GPS private notes) and verify it.
 */
export const PREVIOUS_LOCAL_RESET_KEYS=Object.freeze([
 'runload-v2-action-intents-v1',
 'runload-v2-condition-insights-v1',
 'runload-v2-course-presets-v1',
 'runload-v2-display-preferences-v1',
 'runload-v2-exploration-notes-v1',
 'runload-v2-home-dashboard-layout-v1',
 'runload-v2-introduction-preview-v1',
 'runload-v2-legal-consent-v1',
 'runload-v2-life-condition-v1',
 'runload-v2-manual-runs-v2',
 'runload-v2-rest-days-v1',
 'runload-v2-user-profile-v1',
 'runload-v2-learning-checklist-v1',
 'runload-v2-manual-runs-v1',
 'runload-v2-gps-runs-v1'
]);
export const PREVIOUS_DATABASES=Object.freeze([
 'runload-v2-manual-authoritative-v1',
 'runload-v2-gps-dynamic-v2',
 'runload-v2-annotations-v1',
 'runload-v2-gps-measurements-v1'
]);
export const PREVIOUS_WRITE_LOCK='runload-v2-manual-run-write-v1';
// Current and previous same-tab operation receipts are not portable user records.
export const RESET_SESSION_KEYS=Object.freeze([
 'running-app-v2-pending-gps-operation-v1','running-app-v2-pending-manual-commit-id',
 'runload-v2-pending-gps-operation-v1','runload-v2-pending-manual-commit-id'
]);
const failed=partial=>({ok:false,partial,reason:'保存領域の削除を確認できません。ほかの画面を閉じ、記録を確認してから再試行してください'});
/** Caller holds the current write lock and has completed the user's explicit
 * deletion confirmation. Acquire the former write lock BEFORE any mutation.
 * An outstanding IDB delete may complete when a blocking tab closes; do not
 * report success until every request completes. No implicit data migration. */
export async function eraseAllAcrossNamespaces(eraseCurrent,{
 confirmed=false,idb=globalThis.indexedDB,locks=globalThis.navigator?.locks,
 session,timeoutMs=8000
}={}){
 if(confirmed!==true||typeof eraseCurrent!=='function'||typeof idb?.deleteDatabase!=='function'||typeof locks?.request!=='function')return failed(false);
 try{session??=globalThis.sessionStorage}catch{return failed(false)}
 if(typeof session?.removeItem!=='function'||typeof session?.getItem!=='function')return failed(false);
 const remove=name=>new Promise(resolve=>{
  let done=false;const timer=setTimeout(()=>finish(false),timeoutMs);
  function finish(value){if(done)return;done=true;clearTimeout(timer);resolve(value)}
  try{const request=idb.deleteDatabase(name);request.onsuccess=()=>finish(true);request.onerror=()=>finish(false);request.onblocked=()=>finish(false)}catch{finish(false)}
 });
 let began=false;
 try{
  return await locks.request(PREVIOUS_WRITE_LOCK,{mode:'exclusive',ifAvailable:true},async lock=>{
   if(!lock)return failed(false);
   began=true;
   const current=await eraseCurrent();
   if(!current?.ok)return current||failed(true);
   for(const name of PREVIOUS_DATABASES)if(!await remove(name))return failed(true);
   for(const key of RESET_SESSION_KEYS){session.removeItem(key);if(session.getItem(key)!==null)return failed(true)}
   return current;
  });
 }catch{return failed(began)}
}
