// C9 presentation policy. No DOM, storage, networking or product writes.
const tip=(id,route,anchor,level,pattern,when,variant='normal',rank=0)=>Object.freeze({id,route,anchor,level,pattern,variant,priority:(4-level)*100+rank,when});
export const tips=Object.freeze([
 tip('home.record','home','home.manual-entry',1,'CB',c=>c.canRecord===true&&c.todayGuide==='needed'),
 tip('method.manual','record-start','method.manual',1,'CB',c=>c.canRecord===true,'gentle'),
 tip('record.required','record','record.required',1,'AI',c=>c.activity==='run'&&c.requiredValid===false,'normal',10),
 tip('record.review','record','record.review',1,'CB',c=>c.activity==='run'&&c.requiredValid===true),
 tip('review.jump','record-review','review.jump',1,'J',c=>c.reviewReady===true),
 tip('review.confirm','record-review','review.confirm',1,'CB',c=>c.reviewReady===true,'normal',10),
 tip('review.rest','record-review','review.rest',1,'CB',c=>c.restReviewReady===true,'gentle',10),
 tip('result.explore','result','result.explore',2,'CB',c=>c.resultEngaged===true&&!c.resultVisited),
 tip('explore.article','exploration-tree','explore.article',2,'CB',c=>c.articleChoiceNeeded===true),
 tip('explore.note','exploration-tree','explore.note',2,'CB',c=>c.noteGuideReady===true),
 tip('explore.review','exploration-tree','explore.review',2,'CB',c=>c.noteReviewReady===true,'gentle'),
 tip('history.result','history','history.result',2,'J',c=>c.historyReady===true),
 ...[['record-course','course.return'],['record-rof','rof.return'],['record-compare','compare.return'],['record-reflection','reflection.return'],['record-environment','environment.return']].map(([route,id])=>tip(id,route,id,3,'E',c=>c.optionalEngaged===true&&!c.completedHints?.includes(id))),
 tip('explore.complete','exploration-tree','explore.complete',3,'E',c=>c.exploreComplete===true&&!c.completedHints?.includes('explore.complete')),
 tip('home.result','home','home.result',3,'E',c=>c.todayGuide==='complete'&&c.homeEngaged===true&&!c.completedHints?.includes('home.result')),
 tip('report.article','result','report.article',3,'E',c=>c.reportEngaged===true&&!c.completedHints?.includes('report.article')),
]);
export function motionProfile(t){
 const strong=t.level===1&&t.variant!=='gentle';
 if(t.pattern==='AI')return {duration:4200,first:1400,secondStart:1400,second:1500,strong:true};
 if(t.pattern==='CB')return strong?{duration:4200,first:1200,secondStart:1400,second:1500,strong}:{duration:4800,first:1300,secondStart:1300,second:1500,strong};
 return {duration:t.pattern==='J'?3500:1200,first:t.pattern==='J'?1500:1200,strong:false};
}
// Old v1 IDs remain readable; their display counters/used flags do not complete a task.
export const preferenceIds=Object.freeze([...tips.map(t=>t.id),'result.file','explore.file']);
export function dailyGuideState(today,manual,gps,rests){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(today)||![manual,gps,rests].every(x=>x?.ok===true&&Array.isArray(x.records)))return 'unknown';
 return [manual,gps,rests].some(x=>x.records.some(r=>r.date===today))?'complete':'needed';
}
const empty=()=>({enabled:true,history:{},shownThisVisit:false,sessionCount:0,shownIds:[],lastShownAt:null});
export function initial(){return empty()}
export function eligible(c,s,manualId=null){
 if(!c||!s||c.blocked||c.keyboard||c.modal||c.error||c.saving||c.storageFault||c.editing||c.background)return null;
 const candidates=tips.filter(t=>t.route===c.route&&t.when(c)&&c.visibleAnchors?.includes(t.anchor));
 if(manualId)return candidates.find(t=>t.id===manualId)??null;
 if(!s.enabled)return null;
 return candidates.filter(t=>!s.history[t.id]?.dismissed).sort((a,b)=>b.priority-a.priority)[0]??null;
}
export function transition(s,e){
 if(e.type==='toggle')return {...s,enabled:!!e.enabled};
 if(e.type==='visit')return {...s,shownThisVisit:false};
 if(e.type==='reset')return {...s,history:{},shownThisVisit:false}; // reset explicit preferences
 if(!preferenceIds.includes(e.id))return s;
 const prev=s.history[e.id]??{count:0,used:false,dismissed:false};
 // Exposure and old success events no longer change preferences.
 if(e.type==='auto-visible'||e.type==='success')return s;
 if(e.type==='allow')return {...s,history:{...s.history,[e.id]:{...prev,dismissed:false}}};
 if(e.type==='dismiss')return {...s,history:{...s.history,[e.id]:{...prev,dismissed:true}}};
 return s;
}
