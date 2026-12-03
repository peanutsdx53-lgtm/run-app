/** Inquiry about a selected pair, never a second comparison engine.
 * The result comparison is the only source of eligibility and differences.
 * No reference-100 computation, no inferred pair, and no writes.
 */
import {normalizeRecordRef} from './recordRef.js';
import {compareSavedRuns,isComparableManualRun} from './runReflection.js';

const state=(status,reason,extra={})=>Object.freeze({status,reason,...extra});
export function comparisonInquiryModel({currentRef=null,current=null,previousRef=null,previous=null,
 explicit=false,duplicate=false,readable=true}={}){
 if(!currentRef&&current===null&&!explicit)return state('NO_RECORD','走行記録はまだ選ばれていません');
 const first=normalizeRecordRef(currentRef);
 if(!first.ok||first.value.sourceType!=='MANUAL'||!current||
    !isComparableManualRun(current)||current.id!==first.value.recordId)
  return state('UNVERIFIED','今回の手入力走行を安全に照合できません');
 if(!explicit)return state('NEED_SELECTION','比較する記録をまだ選んでいません',{current});
 if(duplicate||!readable)return state('UNVERIFIED','比較相手の指定または保存元を確認できません',{current});
 const otherRef=normalizeRecordRef(previousRef);
 if(!otherRef.ok||otherRef.value.sourceType!=='MANUAL')
  return state('INVALID_SELECTION','比較相手の記録または情報の出所を確認できません',{current});
 if(!previous||previous.id!==otherRef.value.recordId||!isComparableManualRun(previous))
  return state('MISSING','指定された比較相手が保存済みの手入力走行として見つかりません',{current});
 const comparison=compareSavedRuns(current,previous);
 if(comparison.status!=='ready')
  return state('INELIGIBLE',comparison.reason||'この2件は比較できません',{current});
 // Only dates are declared by the runner: they cannot prove start/end times.
 // Same-date saves cannot reliably be called an earlier "run".
 if(previous.date>=current.date)
  return state('ORDER_UNCLEAR','入力された走行日から以前の走行だと確認できません。同日・新しい日付を前回として扱いません',{current});
 const changed=comparison.rows.filter(r=>r.change!==null&&r.change!==0).map(r=>r.label);
 const unavailable=comparison.rows.filter(r=>r.change===null).map(r=>r.label);
 return state('READY','適格な本人の手入力走行2件を選択しています',{
  current,previous,changed,unavailable,comparison});
}
