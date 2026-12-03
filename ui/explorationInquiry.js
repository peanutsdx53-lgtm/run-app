/** Personal examination, not a lesson, diagnosis or fatigue score. */
import {normalizeRecordRef} from './recordRef.js';
const empty=state=>Object.freeze({state,source:'none',before:null,after:null,hasAnswer:false});
const rof=x=>Number.isInteger(x)&&x>=0&&x<=10?x:null;
export function fatigueInquiryModel({ref=null,record=null}={}){
 if(ref===null&&record===null)return empty('NO_RECORD');
 const n=normalizeRecordRef(ref);
 if(!n.ok||!record||record.id!==n.value.recordId)return empty('UNVERIFIED');
 const source=n.value.sourceType;
 const valid=source==='MANUAL'?
  record.schema===2&&record.source==='manual'&&record.type==='run':
  record.schema===2&&Number.isFinite(record.activeSeconds)&&record.activeSeconds>0&&!!record.finalReference;
 if(!valid)return empty('UNVERIFIED');
 const a=source==='MANUAL'?record:record.experience;
 const before=rof(a?.rofBefore),after=rof(a?.rofAfter);
 return Object.freeze({state:'VERIFIED',source,before,after,hasAnswer:before!==null||after!==null});
}
