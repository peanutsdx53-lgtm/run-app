// Standalone decision prototype. No DOM, storage, networking or product writes.
export const tips=Object.freeze([
 {id:'home.record',route:'home',anchor:'home.manual-entry',priority:90,when:c=>c.canRecord===true},
 {id:'method.manual',route:'record-start',anchor:'method.manual',priority:90,when:c=>c.canRecord===true},
 {id:'record.required',route:'record',anchor:'record.required',priority:100,when:c=>c.activity==='run'&&c.requiredValid===false},
 {id:'record.review',route:'record',anchor:'record.review',priority:80,when:c=>c.activity==='run'&&c.requiredValid===true},
 {id:'review.jump',route:'record-review',anchor:'review.jump',priority:80,when:c=>c.reviewReady===true},
 {id:'review.confirm',route:'record-review',anchor:'review.confirm',priority:90,when:c=>c.reviewReady===true},
 {id:'result.explore',route:'result',anchor:'result.explore',priority:90,when:c=>c.resultEngaged===true},
 {id:'result.file',route:'result',anchor:'result.file',priority:80,when:c=>c.resultFileIntent===true},
 {id:'explore.file',route:'exploration-tree',anchor:'explore.file',priority:90,when:c=>c.exploreReady===true},
]);
const empty=()=>({enabled:true,history:{},shownThisVisit:false,sessionCount:0,shownIds:[],lastShownAt:null});
export function initial(){return empty()}
export function eligible(c,s,manualId=null){
 if(!c||!s||c.blocked||c.keyboard||c.modal||c.error||c.saving||c.storageFault||c.editing||c.background)return null;
 const candidates=tips.filter(t=>t.route===c.route&&t.when(c)&&c.visibleAnchors?.includes(t.anchor));
 if(manualId)return candidates.find(t=>t.id===manualId)??null;
 if(!s.enabled)return null;
 return candidates.filter(t=>!s.shownIds.includes(t.id)&&!s.history[t.id]?.used&&!s.history[t.id]?.dismissed&&(s.history[t.id]?.count??0)<2).sort((a,b)=>b.priority-a.priority)[0]??null;
}
export function transition(s,e){
 if(e.type==='toggle')return {...s,enabled:!!e.enabled};
 if(e.type==='visit')return {...s,shownThisVisit:false};
 if(e.type==='reset')return {...s,history:{},shownThisVisit:false}; // no new burst, budget remains
 if(!tips.some(t=>t.id===e.id))return s;
 const prev=s.history[e.id]??{count:0,used:false,dismissed:false};
 if(e.type==='auto-visible'){
  if(!s.enabled||s.shownIds.includes(e.id)||prev.used||prev.dismissed||prev.count>=2||!Number.isFinite(e.now))return s;
  return {...s,shownThisVisit:true,sessionCount:s.sessionCount+1,shownIds:[...s.shownIds,e.id],lastShownAt:e.now,history:{...s.history,[e.id]:{...prev,count:prev.count+1}}};
 }
 if(e.type==='allow')return {...s,history:{...s.history,[e.id]:{...prev,dismissed:false}}};
 if(e.type==='success'||e.type==='dismiss')return {...s,history:{...s.history,[e.id]:{...prev,...(e.type==='success'?{used:true}:{dismissed:true})}}};
 return s;
}
