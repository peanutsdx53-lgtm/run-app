// Region-specific links to the existing contextual reference explanations.
import {LESSON_LABELS} from './explorationCatalog.js';
const regionLessons=Object.freeze({"R01":["joint-work","speed-motion"],"R02":["muscle-signal","running-motion-basics"],"R03":["muscle-signal","running-motion-basics"],"R04":["muscle-signal","running-motion-basics"],"R05":["tissue-stress","slope-body"],"R06":["tissue-stress","slope-body","surface-measures"],"R07":["muscle-signal","running-motion-basics"],"R08":["joint-work","speed-motion"],"R09":["tendon-strain","slope-body"],"R10":["sole-force","running-motion-basics"],"R11":["sole-force","surface-measures"],"R12":["sole-force","running-motion-basics"]});
export function lessonLinks(regionId,enabled){
 if(!Object.hasOwn(regionLessons,regionId))return [];
 const ids=regionLessons[regionId];
 return [...new Set(ids)].filter(id=>Object.hasOwn(LESSON_LABELS,id)&&enabled.has(id)).map(id=>({id,title:LESSON_LABELS[id],href:'#/learning?lesson='+encodeURIComponent(id)}));
}
