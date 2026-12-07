/* Strictly typed saved-record inquiry, without changing legacy notes. */
import {parseLegacyOrTypedLink} from './recordRef.js';
import {explorationV2Href} from './explorationV2Screen.js';

const fail=(code,reason)=>({ok:false,code,reason});
const ok=value=>({ok:true,value});

export function explorationHref(ref,topicId=null){return explorationV2Href(ref,topicId);}
export function resolveExplorationContext(hash,{manual,gpsV2}={}){
 const parsed=parseLegacyOrTypedLink(hash,'exploration');
 if(!parsed.ok)return parsed;
 if(!parsed.value)return ok({kind:'GENERAL',ref:null,record:null});
 const ref=parsed.value;
 const source=ref.sourceType==='MANUAL'?manual:gpsV2;
 if(source?.ok!==true||!Array.isArray(source.records))return fail('READ_FAILED','指定した記録の保存領域を確認できません。別の記録には移動しません。');
 const matches=source.records.filter(r=>r?.id===ref.recordId);
 if(matches.length>1)return fail('DUPLICATE_RECORD','指定した記録を一意に確認できません。');
 const record=matches[0];
 if(!record)return fail('NOT_FOUND','指定した保存済み走行記録がありません。別の走行へ自動的に切り替えません。');
 if(ref.sourceType==='MANUAL'&&!(record.schema===2&&record.source==='manual'&&record.type==='run'))return fail('SOURCE_MISMATCH','手入力の走行として検証できません。');
 if(ref.sourceType==='GPS_V2'&&!(record.schema===2&&typeof record.activeSeconds==='number'&&record.finalReference))return fail('SOURCE_MISMATCH','GPS記録の形式を確認できません。');
 return ok({kind:ref.sourceType==='MANUAL'?'MANUAL':'GPS_READONLY',ref,record});
}
// Ephemeral navigation context: only the route, selected controls and a
// verified manual ID. No user text, record payload, GPS data or share choices.
export function captureConsultationFromExplore(route,ui,sources){
 const resolved=resolveExplorationContext(route,sources);
 const selection=Object.fromEntries(['selected','topic','bodyChoice','toolChoice'].map(k=>[k,ui[k]]));
 return {route,selection,recordId:resolved.ok&&resolved.value.kind==='MANUAL'?resolved.value.record.id:null};
}
