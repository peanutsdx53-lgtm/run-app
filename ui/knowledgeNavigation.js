import {BODY_REGION_VIEWS} from '../assets/bodyRegionVisuals.js';
import {bodyReferenceEngineId} from './bodyReferencePresentation.js';
import {inquiryHref} from './inquiryIntegration.js';
import {lessonLinks} from './explorationContentView.js';
import {LESSON_IDS} from './learningContentView.js';
const enabledLessons=new Set(LESSON_IDS);
export function regionKnowledge(bodyId){
 const region=bodyReferenceEngineId(bodyId);
 if(!region)return null;
 const lesson=lessonLinks('reference-reading',region,enabledLessons)[0]?.id;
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
export function createKnowledgeReturn(){
 let journey=null,arrival=null;
 return {
  start({origin,destination,result=null,region=null,scroll=0,focus='activity'}){
   if(!['#/record','#/measurement','#/result'].includes(page(origin))||!knowledgePage(destination)||origin===destination)return false;
   journey={origin,destination,result,region,scroll:Number.isFinite(scroll)?Math.max(0,scroll):0,focus};arrival=null;return true;
  },
  route(hash){
   if(!journey)return;
   if(hash===journey.origin){arrival=journey;journey=null;return;}
   if(!knowledgePage(hash)){journey=null;arrival=null;}
  },
  active(hash){return journey&&knowledgePage(hash)?journey:null;},
  takeRegion(hash){if(journey?.destination!==hash)return null;const region=journey.region;journey.region=null;return region;},
  take(hash){const value=arrival?.origin===hash?arrival:null;arrival=null;return value;}
 };
}
export function restoreResultSelection(snapshot,recordKey,defaultState){
 if(!snapshot||snapshot.recordKey!==recordKey)return defaultState;
 const view=BODY_REGION_VIEWS.find(v=>v.key===snapshot.view&&v.paths.some(([id])=>id===snapshot.chosen));
 return {...defaultState,...(view?{view:view.key,chosen:snapshot.chosen}:{}),tab:['body','fatigue','radar'].includes(snapshot.tab)?snapshot.tab:defaultState.tab,picker:snapshot.picker===true,showBodyNumbers:snapshot.showBodyNumbers===true};
}
