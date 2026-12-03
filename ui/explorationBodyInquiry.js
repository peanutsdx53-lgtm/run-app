/** Inspect the runner's own bodily observations, not inferred pathology.
 * Observation guide = generic prompts; annotation editor = collection/correction;
 * result = scientific reference conditional values; inquiry = contextual question.
 * This module never writes and never opens private text before explicit opt-in.
 */
import {normalizeRecordRef} from './recordRef.js';
import {fatigueInquiryModel} from './explorationInquiry.js';
import {ANNOTATION_PHASE_LABELS,ANNOTATION_TIME_BASIS_LABELS} from './annotationEditorCore.js';
const result=(status,reason,other={})=>Object.freeze({status,reason,...other});
export function bodyInquiryModel({ref=null,record=null,read=null}={}){
 const parent=fatigueInquiryModel({ref,record});
 if(parent.state==='NO_RECORD')return result('NO_RECORD','保存した走行記録を選んでいません');
 if(parent.state!=='VERIFIED')return result('UNVERIFIED','元の走行記録を安全に照合できません');
 const nr=normalizeRecordRef(ref);if(!nr.ok)return result('UNVERIFIED','対象の記録とその種類を確認できません');
 if(read===null)return result('NOT_REQUESTED','自分の身体についての記述はまだ開いていません',{ref:nr.value});
 if(read?.ok!==true)return result('READ_ERROR','保存済みの身体の追記状態を読み取れません',{ref:nr.value});
 const status=read.value?.status;
 if(status==='ORPHANED')return result('UNVERIFIED','元の走行記録がないため追記の内容を表示できません');
 if(!['ACTIVE','NO_ANSWER','RETRACTED'].includes(status))
  return result('READ_ERROR','追記の状態を確認できません',{ref:nr.value});
 // Data disclosure starts here, AFTER the caller has opted in and the annotation editor has
 // validated its event chain and source's immutable parent.
 const raw=nr.value.sourceType==='MANUAL'?record.draft?.bodyObservation:null;
 const original=typeof raw==='string'&&raw.trim()&&raw.length<=500?raw:null;
 const common={ref:nr.value,source:nr.value.sourceType,original};
 if(status!=='ACTIVE')return result(status,status==='RETRACTED'?'後から追加された記述は撤回済みです':'後日追記の回答はありません',common);
 const e=read.value.latest;
 if(read.value.provenance!=='POST_HOC_SELF_REPORT'||!e||
    e.fieldKey!=='bodyObservation'||!['ADD','CORRECT'].includes(e.operation)||
    e.recordRef?.sourceType!==nr.value.sourceType||e.recordRef?.recordId!==nr.value.recordId||
    typeof e.payload?.text!=='string'||!e.payload.text.trim()||e.payload.text.length>500||
    !Object.hasOwn(ANNOTATION_PHASE_LABELS,e.declaredPhase)||
    !Object.hasOwn(ANNOTATION_TIME_BASIS_LABELS,e.timeBasis))
  return result('READ_ERROR','追記の出所・形式を確認できません',{ref:nr.value});
 return result('ACTIVE','元記録と後日申告を区別して表示します',
  {...common,posthoc:e.payload.text,phase:e.declaredPhase,basis:e.timeBasis,
   enteredAt:typeof e.enteredAt==='string'?e.enteredAt:null});
}
