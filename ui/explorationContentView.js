// Region-specific links to the existing contextual reference explanations.
import {LESSON_LABELS} from './explorationCatalog.js';
const regionLessons=Object.freeze({"R01":["joint-work","speed-motion"],"R02":["muscle-signal","running-motion-basics"],"R03":["muscle-signal","running-motion-basics"],"R04":["muscle-signal","running-motion-basics"],"R05":["tissue-stress","slope-body"],"R06":["tissue-stress","slope-body","surface-measures"],"R07":["muscle-signal","running-motion-basics"],"R08":["joint-work","speed-motion"],"R09":["tendon-strain","slope-body"],"R10":["sole-force","running-motion-basics"],"R11":["sole-force","surface-measures"],"R12":["sole-force","running-motion-basics"]});
export function lessonLinks(topicId,regionId,enabled=new Set(['pace-basics','record-origin-missing','running-motion-basics','effort-fatigue-recovery'])){
 if(!['reference-reading','body-movement'].includes(topicId))return [];
 const ids=Object.hasOwn(regionLessons,regionId)?regionLessons[regionId]:topicId==='reference-reading'?['joint-work','muscle-signal','tissue-stress','tendon-strain','sole-force','record-origin-missing']:[];
 return [...new Set(ids)].filter(id=>Object.hasOwn(LESSON_LABELS,id)&&enabled.has(id)).map(id=>({id,title:LESSON_LABELS[id],href:'#/learning?lesson='+encodeURIComponent(id)}));
}
