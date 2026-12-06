/* Supplemental, speed-only reference adapter; not a personal load estimate. */
import {evaluateMobileWalkJogAllRegions,MOBILE_WALK_JOG_MODEL_VERSION,MOBILE_WALK_JOG_SEMANTIC_VERSION} from '../internal/mobileWalkJogSpeedModel.js';
export function calculateJoggingReference(args={}){
 const speedMps=args?.speedMps;
 const result=evaluateMobileWalkJogAllRegions({gaitId:'JOGGING',speedMps});
 return {activity:'JOGGING',modelVersion:MOBILE_WALK_JOG_MODEL_VERSION,semanticVersion:MOBILE_WALK_JOG_SEMANTIC_VERSION,
  speedMps:typeof speedMps==='number'&&Number.isFinite(speedMps)?speedMps:null,
  rows:result.map(x=>({regionId:x.regionId,value:x.index,calculationState:x.index===null?'NOT_CALCULABLE':'CALCULATED',reasonCode:x.reason,route:x.evidenceTier,sourceSha256:x.sourceSha256,evidence:x})),
  source:'activity-reference/mobileWalkJogSpeedModel/v2'};
}
