/** Clear this application's session receipts after explicitly confirmed data erasure.
 * The caller holds the current manual-run write lock. Never touch another namespace.
 */
const RESET_SESSION_KEYS=Object.freeze([
 'running-app-v2-pending-gps-operation-v1','running-app-v2-pending-manual-commit-id'
]);
const failed=partial=>({ok:false,partial,reason:'保存領域の削除を確認できません。ほかの画面を閉じ、記録を確認してから再試行してください'});
export async function eraseCurrentRecords(eraseCurrent,{confirmed=false,session}={}){
 if(confirmed!==true||typeof eraseCurrent!=='function')return failed(false);
 try{session??=globalThis.sessionStorage}catch{return failed(false)}
 if(typeof session?.removeItem!=='function'||typeof session?.getItem!=='function')return failed(false);
 let began=false;
 try{
  began=true;
  const current=await eraseCurrent();
  if(!current?.ok)return current||failed(true);
  for(const key of RESET_SESSION_KEYS){session.removeItem(key);if(session.getItem(key)!==null)return failed(true)}
  return current;
 }catch{return failed(began)}
}
