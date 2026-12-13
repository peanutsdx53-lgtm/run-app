// C8 presentation policy. No DOM, storage, networking or product writes.
export const tips=Object.freeze([
 {id:'home.record',route:'home',anchor:'home.manual-entry',priority:90,when:c=>c.canRecord===true&&c.todayGuide==='needed'},
 {id:'method.manual',route:'record-start',anchor:'method.manual',priority:90,when:c=>c.canRecord===true},
 {id:'record.required',route:'record',anchor:'record.required',priority:100,when:c=>c.activity==='run'&&c.requiredValid===false},
 {id:'record.review',route:'record',anchor:'record.review',priority:80,when:c=>c.activity==='run'&&c.requiredValid===true},
 {id:'review.jump',route:'record-review',anchor:'review.jump',priority:80,when:c=>c.reviewReady===true},
 {id:'review.confirm',route:'record-review',anchor:'review.confirm',priority:90,when:c=>c.reviewReady===true},
 {id:'result.explore',route:'result',anchor:'result.explore',priority:90,when:c=>c.resultEngaged===true&&!c.resultVisited},
 {id:'explore.article',route:'exploration-tree',anchor:'explore.article',priority:90,when:c=>c.articleChoiceNeeded===true},
 {id:'explore.note',route:'exploration-tree',anchor:'explore.note',priority:90,when:c=>c.noteGuideReady===true},
]);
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
