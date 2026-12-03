// Running-only literature-reference calculation kernel.
import { RUNNING_REGION_SERIES, RUNNING_REGION_BY_ID, SCIENCE_REGISTRY_VERSION } from './runningEvidenceRegistry.js';
export const RUNNING_MODEL_VERSION='running-a1a2b-v4.0';
export const RUNNING_SEMANTIC_VERSION='running-evidence-construct-v4.0';
const SAME_SPEED_EPS = 1e-11; // numeric unit conversion only; cannot snap 10.000 to 10.008km/h
const finite = x => typeof x === 'number' && Number.isFinite(x);
const unavailable = (regionId,reasonCode, context='FIXED_LITERATURE_SPEED') => ({
  activity:'RUNNING_PRIMARY',regionId,state:'NOT_CALCULABLE',reasonCode,
  rawValue:null,unit:null,reference100:null,route:null,sourceSha256:null,
  modelVersion:RUNNING_MODEL_VERSION,semanticVersion:RUNNING_SEMANTIC_VERSION,
  sourceRegistryVersion:SCIENCE_REGISTRY_VERSION,speedContext:context,hypothetical:context==='HYPOTHETICAL'
});
function formula(eq, speedMps){
  if(eq?.type!=='GAZENDAM_FF_POLYNOMIAL') return null;
  const q=speedMps/Math.sqrt(eq.gravityMps2*eq.legLengthM);
  return eq.D0+eq.D1*q+eq.D2*q*q;
}
function speedValue(series,speedMps){
  const anchors=series.anchors;
  if(series.routePolicy==='A2') {
    const raw=formula(series.equation,speedMps);
    return {raw,route:'A2_PUBLISHED_EQUATION',anchorIds:[`Table3:${series.equation.muscleCode}:FF${series.equation.ffComponent}`]};
  }
  for(let j=0;j<anchors.length;j++) {
    if(Math.abs(speedMps-anchors[j].speedMps)<=SAME_SPEED_EPS) {
      return {raw:anchors[j].raw,route:'A1_PUBLISHED_TABLE',anchorIds:[`${series.sourceLocation}@${anchors[j].speedMps}mps`]};
    }
  }
  for(let j=0;j<anchors.length-1;j++) {
    const a=anchors[j],b=anchors[j+1];
    if(speedMps>a.speedMps && speedMps<b.speedMps) {
      return {raw:a.raw + (b.raw-a.raw)*(speedMps-a.speedMps)/(b.speedMps-a.speedMps),
        route:'B_INTRA_SOURCE_INTERPOLATION',anchorIds:[`${series.sourceLocation}@${a.speedMps}mps`,`${series.sourceLocation}@${b.speedMps}mps`]};
    }
  }
  return null;
}
export function evaluateRunningRegion(regionId, speedMps, options={}) {
  const context = options.speedContext ?? 'FIXED_LITERATURE_SPEED';
  if(!finite(speedMps)||speedMps<=0) return unavailable(regionId,'INVALID_SPEED',context);
  if(options.activity && options.activity!=='RUNNING_PRIMARY') return unavailable(regionId,'ACTIVITY_MISMATCH',context);
  const series=RUNNING_REGION_BY_ID[regionId];
  if(!series) return unavailable(regionId,'UNKNOWN_REGION',context);
  if(options.walkingMixed===true) return unavailable(regionId,'MIXED_GAIT',context);
  // Grade/terrain/cadence are recorded context, not arbitrary numerical multipliers.
  if(options.requireMatchedProtocol && options.protocolMatched!==true) return unavailable(regionId,'CONDITION_NOT_VERIFIED',context);
  if(options.extensionId) return unavailable(regionId,'UNAPPROVED_EVIDENCE',context);
  if(series.evidenceApproval!=='APPROVED_RESEARCH_CURRENT_SPECIFICATION') return unavailable(regionId,'UNAPPROVED_EVIDENCE',context);
  const [min,max]=series.approvedSpeedMps;
  if(speedMps<min-SAME_SPEED_EPS||speedMps>max+SAME_SPEED_EPS) return unavailable(regionId,'OUTSIDE_SOURCE_RANGE',context);
  const at=Math.max(min,Math.min(max,speedMps));
  const val=speedValue(series,at);
  if(!val||!finite(val.raw)) return unavailable(regionId,'NO_ELIGIBLE_ROUTE',context);
  const ref=series.reference;
  if(!finite(ref.raw)||ref.raw<=0||series.referenceSignature===null||series.reference.unit && series.reference.unit!==series.unit) return unavailable(regionId,'INVALID_REFERENCE',context);
  const normalized = 100*val.raw/ref.raw;
  if(!finite(normalized)) return unavailable(regionId,'NONFINITE_RESULT',context);
  const contextLimited=context==='RECORD_AVERAGE_UNVERIFIED'||context==='HYPOTHETICAL'||options.protocolMatched!==true;
  return {
    activity:'RUNNING_PRIMARY',regionId,metricId:series.metricId,seriesId:series.seriesId,
    state:contextLimited?'CONTEXT_LIMITED':'CALCULATED',reasonCode:contextLimited?'LITERATURE_REFERENCE_NOT_PERSONAL_MEASUREMENT':null,
    rawValue:val.raw,unit:series.unit,reference100:normalized,route:val.route,
    anchorIds:val.anchorIds,reference:ref,referenceSignature:series.referenceSignature,
    sourceSha256:series.sourceSha256,sourceLocation:series.sourceLocation,
    sourceFile:series.sourceFile,metricDescription:series.metricDescription,
    modelVersion:RUNNING_MODEL_VERSION,semanticVersion:RUNNING_SEMANTIC_VERSION,
    sourceRegistryVersion:SCIENCE_REGISTRY_VERSION,speedMps:at,speedContext:context,
    hypothetical:context==='HYPOTHETICAL',estimated:true,
    note:'Published cohort reference or model-derived comparison; not a personal physiological measurement or injury risk.'
  };
}
export function evaluateRunningAtSpeed(speedMps,options={}) {
  return {
    activity:'RUNNING_PRIMARY', modelVersion:RUNNING_MODEL_VERSION, semanticVersion:RUNNING_SEMANTIC_VERSION,
    speedMps,regions:Object.fromEntries(RUNNING_REGION_SERIES.map(r=>[r.regionId,evaluateRunningRegion(r.regionId,speedMps,options)]))
  };
}

