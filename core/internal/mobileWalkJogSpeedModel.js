/** Supplemental WALK/JOG reference-only engine. No dependency on RUNNING. */
import {WALK_JOG_REGISTRY} from './mobileWalkJogRegistry.js';
export const MOBILE_WALK_JOG_MODEL_VERSION='2026-12-05.wj2-candidate';
export const MOBILE_WALK_JOG_SEMANTIC_VERSION='mobile-walk-jog-reference-v2';
export const REGION_IDS=Object.freeze(Array.from({length:12},(_,i)=>'R'+String(i+1).padStart(2,'0')));
const numeric=v=>typeof v==='number'&&Number.isFinite(v);
export function getMobileWalkJogRoute(gaitId,regionId){
 if(!['WALK','JOGGING'].includes(gaitId)||!REGION_IDS.includes(regionId))return null;
 return WALK_JOG_REGISTRY[gaitId+':'+regionId]??null;
}
function interpolate(x,xs,ys){
 if(!numeric(x)||x<xs[0]||x>xs.at(-1))return null;
 const exact=xs.indexOf(x);if(exact>=0)return ys[exact];
 for(let i=1;i<xs.length;i++)if(x<xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);
 return null;
}
function verifyRegistry(){
 if(Object.keys(WALK_JOG_REGISTRY).length!==24)throw Error('invalid registry count');
 for(const g of ['WALK','JOGGING'])for(const id of REGION_IDS){const r=getMobileWalkJogRoute(g,id);
  if(!r||r.gaitId!==g||r.regionId!==id||r.speeds.length<2||!r.speeds.every((x,i)=>numeric(x)&&x>0&&(!i||x>r.speeds[i-1]))||
   r.approvedDomain.minMps!==r.speeds[0]||r.approvedDomain.maxMps!==r.speeds.at(-1)||r.referenceSpeedMps<r.speeds[0]||r.referenceSpeedMps>r.speeds.at(-1)||
   !['MEAN_COMPONENT_RATIOS','SUM_ABSOLUTE_WORK'].includes(r.aggregation)||!r.components.length||!r.components.every(y=>y.length===r.speeds.length&&y.every(v=>numeric(v)&&v>=0)&&interpolate(r.referenceSpeedMps,r.speeds,y)>0)||
   !/^[a-f0-9]{64}$/.test(r.sourceSha256)||! /^(?:[a-f0-9]{64})$/.test(r.methodSignature))throw Error('invalid registry: '+g+':'+id);
 }
}
verifyRegistry();
function result(route,speed,index,tier,reason=null){
 const {components,speeds,...evidence}=route;
 return Object.freeze({...evidence,inputSpeedMps:speed,index,evidenceTier:tier,outputStatus:index===null?'NO_OUTPUT':'OK',reason,
  usedConditions:Object.freeze(index===null?[]:['speed']),ignoredConditions:Object.freeze(['surface','grade','estimated_steps','distance','fatigue','individual_characteristics']),
  comparabilityNote:'Same activity, region, method and reference only; not personal load or risk.'});
}
export function evaluateMobileWalkJogRegion(args={}){
 if(!args||typeof args!=='object')return null;
 const {gaitId,regionId,speedMps}=args;
 const r=getMobileWalkJogRoute(gaitId,regionId);if(!r)return null;
 const speed=numeric(speedMps)?speedMps:null;
 if(speed===null||speed<=0)return result(r,speed,null,'NO_OUTPUT','INVALID_SPEED');
 if(speed<r.approvedDomain.minMps||speed>r.approvedDomain.maxMps){
  const reason=r.sourceId==='ARAMPATZIS_2023'&&speed>2.5&&speed<=3.5?'SOURCE_CONDITION_UNRESOLVED':'OUTSIDE_AUTHORIZED_ROUTE';
  return result(r,speed,null,'NO_OUTPUT',reason);
 }
 const parts=r.components.map(y=>100*interpolate(speed,r.speeds,y)/interpolate(r.referenceSpeedMps,r.speeds,y));
 const sumAt=x=>r.components.reduce((total,y)=>total+interpolate(x,r.speeds,y),0);
 const index=speed===r.referenceSpeedMps?100:r.aggregation==='SUM_ABSOLUTE_WORK'?100*sumAt(speed)/sumAt(r.referenceSpeedMps):parts.reduce((a,b)=>a+b,0)/parts.length;
 if(!numeric(index)||index<0)return result(r,speed,null,'NO_OUTPUT','INVALID_MODEL');
 const tier=r.kind==='SOURCE_AUTHORED_MODEL'?r.kind:r.speeds.includes(speed)?r.kind:'WITHIN_SOURCE_INTERPOLATION';
 return result(r,speed,index,tier);
}
export function evaluateMobileWalkJogAllRegions(args={}){
 if(!args||typeof args!=='object')return Object.freeze([]);
 const {gaitId,speedMps}=args;
 if(!['WALK','JOGGING'].includes(gaitId))return Object.freeze([]);
 return Object.freeze(REGION_IDS.map(regionId=>evaluateMobileWalkJogRegion({gaitId,regionId,speedMps})));
}
