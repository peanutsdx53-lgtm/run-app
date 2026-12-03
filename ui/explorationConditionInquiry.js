/** Personal inquiry about declared course and weather conditions.
 * NO GPS route analysis, weather API, new measurements or scientific loads.
 * Generic guides own general questions; manual input and annotations handle writing. This only
 * exposes the runner's specific signed and source-checked claims after opt-in.
 */
import {normalizeRecordRef} from './recordRef.js';
import {fatigueInquiryModel} from './explorationInquiry.js';
import {originalFieldValue,postHocValue} from './annotationEditorCore.js';
import {validateAnnotationPayload} from './annotationSchema.js';
import {ANNOTATION_PHASE_LABELS,ANNOTATION_TIME_BASIS_LABELS} from './annotationEditorCore.js';

export const CONDITION_FIELDS=Object.freeze([
 Object.freeze({field:'courseName',label:'コース名'}),
 Object.freeze({field:'gradeBundle',label:'坂道・傾斜'}),
 Object.freeze({field:'surfaceBundle',label:'路面'}),
 Object.freeze({field:'temperatureC',label:'気温'}),
 Object.freeze({field:'environmentNote',label:'天候・環境メモ'})
]);
const err=(status,reason,extra={})=>Object.freeze({status,reason,...extra});
const hasOwn=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);

export function conditionInquiryModel({ref=null,record=null,reads=null}={}){
 const parent=fatigueInquiryModel({ref,record});
 if(parent.state==='NO_RECORD')return err('NO_RECORD','本人の走行記録は指定されていません');
 if(parent.state!=='VERIFIED')return err('UNVERIFIED','指定した元の走行記録を安全に照合できません');
 const nr=normalizeRecordRef(ref);
 if(!nr.ok)return err('UNVERIFIED','対象の記録と情報の出所を照合できません');
 if(reads===null)return err('NOT_REQUESTED','本人の条件申告はまだ開いていません',{ref:nr.value});
 if(!reads||typeof reads!=='object'||Array.isArray(reads))
  return err('READ_ERROR','保存領域の応答を照合できません',{ref:nr.value});
 const rows=[];
 for(const {field,label} of CONDITION_FIELDS){
  if(!hasOwn(reads,field)||reads[field]?.ok!==true)
   return err('READ_ERROR','走行条件の一部を安全に読み取れません',{ref:nr.value});
  const item=reads[field].value;
  if(item?.status==='ORPHANED')return err('UNVERIFIED','元記録のない追記は表示できません');
  if(!['NO_ANSWER','ACTIVE','RETRACTED'].includes(item?.status))
   return err('READ_ERROR','走行条件の申告状態を確認できません',{ref:nr.value});
  let posthoc=null,phase=null,basis=null;
  if(item.status==='ACTIVE'){
   const e=item.latest;
   if(item.provenance!=='POST_HOC_SELF_REPORT'||!e||
      e.fieldKey!==field||!['ADD','CORRECT'].includes(e.operation)||
      e.recordRef?.sourceType!==nr.value.sourceType||e.recordRef?.recordId!==nr.value.recordId||
      !Object.hasOwn(ANNOTATION_PHASE_LABELS,e.declaredPhase)||
      !Object.hasOwn(ANNOTATION_TIME_BASIS_LABELS,e.timeBasis)||
      !validateAnnotationPayload(field,e.payload,{ref:nr.value,record}).ok)
    return err('READ_ERROR','走行条件の追記形式・出所が不正です',{ref:nr.value});
   posthoc=postHocValue(field,e.payload);
   phase=e.declaredPhase;basis=e.timeBasis;
  }else if(item.status==='RETRACTED'&&item.latest?.operation!=='RETRACT')
   return err('READ_ERROR','撤回状態を照合できません',{ref:nr.value});
  const original=nr.value.sourceType==='MANUAL'
   ?originalFieldValue(nr.value,record,field):null;
  rows.push(Object.freeze({field,label,original,status:item.status,posthoc,phase,basis}));
 }
 return err('READY','選択した本人の条件申告を出所別に確認しました',
  {ref:nr.value,source:nr.value.sourceType,rows:Object.freeze(rows)});
}
