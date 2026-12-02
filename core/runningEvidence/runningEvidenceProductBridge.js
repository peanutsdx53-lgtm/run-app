import {SCIENCE_REGISTRY_VERSION} from './runningEvidenceRegistry.js';
import {evaluateRunningAtSpeed,RUNNING_MODEL_VERSION,RUNNING_SEMANTIC_VERSION} from './runningEvidenceEngine.js';

export const V4_MODEL_VERSION = RUNNING_MODEL_VERSION;
export const V4_OUTPUT_SEMANTIC_VERSION = RUNNING_SEMANTIC_VERSION;
const finite=x=>typeof x==='number'&&Number.isFinite(x);
export function calculateEvidenceRunningForProduct(input={}) {
  const mixed=String(input.runningFormat||'RUN').toUpperCase()==='RUN_WALK';
  const distance=mixed?Number(input.runningDistanceKm):Number(input.distanceKm);
  const duration=mixed?Number(input.runningDurationMinutes):Number(input.durationMinutes);
  const speed=distance>0&&duration>0?distance*1000/(duration*60):NaN;
  // RUN_WALK is not the 12-region running-only domain, even when running-phase facts exist.
  const snap=evaluateRunningAtSpeed(speed,{activity:'RUNNING_PRIMARY',walkingMixed:mixed,
    speedContext:'HYPOTHETICAL',protocolMatched:false});
  const regions=Object.fromEntries(Object.entries(snap.regions).map(([id,x])=>[id,{
    value:x.reference100,state:x.reference100===null?'EVIDENCE_INSUFFICIENT':'OK',
    segmentEvidence:[x.route||'EVIDENCE_INSUFFICIENT'],supportedDistanceKm:x.reference100===null?0:distance,
    unsupportedDistanceKm:x.reference100===null?distance:0,coverageProportion:x.reference100===null?0:1,
    routeTrace:[{speedMps:speed,route:x.route,reasonCode:x.reasonCode,sourceSha256:x.sourceSha256,anchorIds:x.anchorIds||[],metricId:x.metricId,seriesId:x.seriesId,rawValue:x.rawValue,unit:x.unit}],
    scientificReference:x
  }]));
  return {state:finite(speed)&&speed>0?'OK':'INVALID_REQUIRED_RUNNING_FACT',courseState:'LITERATURE_SPEED_REFERENCE_ONLY',
    combinedConditionState:'RUNNING_CONDITIONS_NOT_QUANTIFIED',
    speedMps:speed,exposure:{state:finite(speed)&&speed>0?'OK':'INVALID',speedMps:speed,distanceKm:distance,durationMinutes:duration},
    regions,modelVersion:V4_MODEL_VERSION,outputSemanticVersion:V4_OUTPUT_SEMANTIC_VERSION,
    sourceRegistryVersion:SCIENCE_REGISTRY_VERSION};
}
