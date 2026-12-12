import {BODY_REGION_VIEWS} from '../assets/bodyRegionVisuals.js';
import {bodyReferenceEngineId} from './bodyReferencePresentation.js';
import {inquiryHref} from './inquiryIntegration.js';
import {lessonLinks} from './explorationContentView.js';
import {LESSON_IDS} from './learningContentView.js';
const enabledLessons=new Set(LESSON_IDS);
export function regionKnowledge(bodyId){
 const region=bodyReferenceEngineId(bodyId);
 if(!region)return null;
 const lesson=lessonLinks(region,enabledLessons)[0]?.id;
 return lesson?{region,lesson}:null;
}
export const activityLesson='#/learning?lesson=activity-types&context=1';
export function referenceKnowledge(ref,bodyId,kind){
 const k=regionKnowledge(bodyId);if(!k)return null;
 if(kind==='measure')return {href:'#/learning?lesson='+k.lesson+'&context=1',region:null};
 if(kind==='reference'||kind==='body'){const n=Number(k.region.slice(1)),id=kind==='reference'?'reference-reading':n<=4?'body-movement':n<=7?'body-knee-lower-leg':'body-ankle-foot';return {href:inquiryHref(ref,id),region:k.region};}
 return null;
}
const page=h=>String(h||'').split('?')[0];
const knowledgePage=h=>['#/learning','#/exploration-tree'].includes(page(h));
function sameRecordFile(origin,destination){
 if(page(origin)!=='#/result'||page(destination)!=='#/result')return false;
 const a=new URLSearchParams(origin.split('?')[1]||''),b=new URLSearchParams(destination.split('?')[1]||'');
 if(a.has('report')||b.getAll('report').length!==1||b.get('report')!=='1')return false;
 return ['record','gps'].some(key=>{
  const other=key==='record'?'gps':'record';
  return a.getAll(key).length===1&&b.getAll(key).length===1&&!!a.get(key)&&a.get(key)===b.get(key)&&!a.has(other)&&!b.has(other);
 });
}
export function createKnowledgeReturn(){
 let journey=null,arrival=null;
 return {
  start({origin,destination,result=null,region=null,scroll=0,focus='activity'}){
   const recordFile=!!result&&sameRecordFile(origin,destination);
   if(!['#/record','#/measurement','#/result'].includes(page(origin))||(!knowledgePage(destination)&&!recordFile)||origin===destination)return false;
   journey={origin,destination,result,region,recordFile,scroll:Number.isFinite(scroll)?Math.max(0,scroll):0,focus};arrival=null;return true;
  },
  route(hash){
   if(!journey)return;
   if(hash===journey.origin){arrival=journey;journey=null;return;}
   if(journey.recordFile?hash!==journey.destination:!knowledgePage(hash)){journey=null;arrival=null;}
  },
  active(hash){return journey&&(journey.recordFile?hash===journey.destination:knowledgePage(hash))?journey:null;},
  takeRegion(hash){if(journey?.destination!==hash)return null;const region=journey.region;journey.region=null;return region;},
  take(hash){const value=arrival?.origin===hash?arrival:null;arrival=null;return value;}
 };
}
export function restoreResultSelection(snapshot,recordKey,defaultState){
 if(!snapshot||snapshot.recordKey!==recordKey)return defaultState;
 const view=BODY_REGION_VIEWS.find(v=>v.key===snapshot.view&&v.paths.some(([id])=>id===snapshot.chosen));
 return {...defaultState,...(view?{view:view.key,chosen:snapshot.chosen}:{}),tab:['body','fatigue','radar'].includes(snapshot.tab)?snapshot.tab:defaultState.tab,picker:snapshot.picker===true,showBodyNumbers:snapshot.showBodyNumbers===true};
}
