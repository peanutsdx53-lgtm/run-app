/** Test-only passive DOM sampling. A seen key is not proof of a translation branch;
 * a key not seen is not proof of dead code. No unknown text or input values retained. */
import {ENGLISH_UI_TEXT} from '../ui/englishUi.js';
import {ENGLISH_EXPLORE_UI} from '../ui/englishExploreDynamic.js';
import {ENGLISH_EXPLORE_REDESIGN} from '../ui/explorationRedesign.js';
import {CONTENT} from '../ui/explorationContent.js';
import {LESSON_CONTENT} from '../ui/learningContent.js';
export const dictionaries={common:ENGLISH_UI_TEXT,dynamic:ENGLISH_EXPLORE_UI,redesign:ENGLISH_EXPLORE_REDESIGN};
// The new inquiry and learning views render the selected language directly.
// Observe only known English strings, not arbitrary record text. Keep legacy
// dictionary observations separate: absence of a legacy key is not a failure.
export const directKeys={inquiry:Object.values(CONTENT).flatMap(x=>[x.title[1],x.question[1]]),learning:LESSON_CONTENT.flatMap(x=>[x.title[1],x.question[1]])};
export const dictionaryKeys={...Object.fromEntries(Object.entries(dictionaries).map(([name,dict])=>[name,Object.keys(dict)])),...directKeys};
export function summarizeDictionaryObservations(samples,keys=dictionaryKeys){
 return Object.fromEntries(Object.entries(keys).map(([name,expected])=>{
  const seen=new Set(samples.flatMap(s=>s?.[name]||[]));
  return [name,{total:expected.length,observed:expected.filter(k=>seen.has(k)),unobserved:expected.filter(k=>!seen.has(k))}];
 }));
}
// Passed to addInitScript, so deliberately has no external dependencies.
export function installDictionaryObservation(keys){
 const known=Object.fromEntries(Object.entries(keys).map(([n,ks])=>[n,new Set(ks)]));
 const seen=Object.fromEntries(Object.keys(keys).map(n=>[n,new Set()]));
 const attrs=['aria-label','aria-valuetext','title','alt','placeholder'];
 const skip='script,style,textarea,input,[contenteditable],code,pre,noscript,[data-user-authored],[data-legal-backdrop],.fu-doc-scroll,.hx-discovery-note,.rv4-note p,.focus-fact strong,.entry-caption:not([data-history-system-caption]),[data-ax-editor] [data-ax-notice],[data-report-purpose],[data-report-observation],[data-report-question],.cp-condition strong,#cp-target,.cp-report-mode-usertext';
 const within=(el,selector)=>{for(let e=el;e;e=e.getRootNode()?.host){if(e.closest?.(selector))return true;}return false;};
 function sample(value,el,attr=false){
  if(!el||within(el,skip)&&!(attr&&el.matches('input,textarea')&&!within(el,'[data-user-authored],[data-legal-backdrop],.fu-doc-scroll,[contenteditable]')))return;
  const key=String(value??'').trim();if(!key)return;
  if(known.common.has(key))seen.common.add(key);
  if(within(el,'.ex-page'))for(const n of ['dynamic','redesign'])if(known[n].has(key))seen[n].add(key);
  if(within(el,'.xc-root[lang="en"]')&&known.inquiry?.has(key))seen.inquiry.add(key);
  if(within(el,'.lc-root[lang="en"]')&&known.learning?.has(key))seen.learning.add(key);
 }
 const roots=new WeakSet();
 function scan(node){
  if(node.nodeType===3){sample(node.data,node.parentElement);return;}
  if(node.nodeType===1){for(const a of attrs)sample(node.getAttribute(a),node,true);if(node.shadowRoot)observe(node.shadowRoot);}
  for(const child of node.childNodes||[])scan(child);
 }
 const observer=new MutationObserver(records=>consume(records));
 function consume(records){for(const m of records){
  if(m.type==='characterData'){sample(m.oldValue,m.target.parentElement);sample(m.target.data,m.target.parentElement);}
  else if(m.type==='attributes'){sample(m.oldValue,m.target,true);sample(m.target.getAttribute(m.attributeName),m.target,true);}
  else for(const node of m.addedNodes)scan(node);
 }}
 function observe(root){if(roots.has(root))return;roots.add(root);observer.observe(root,{subtree:true,childList:true,characterData:true,characterDataOldValue:true,attributes:true,attributeOldValue:true,attributeFilter:attrs});scan(root);}
 observe(document);
 // Open shadow roots discovered during DOM sampling are included; closed roots and
 // transient pre-observation mutations can be missed. Do not patch app APIs.
 window.__runloadDictionaryObservation=()=>{consume(observer.takeRecords());scan(document);return Object.fromEntries(Object.entries(seen).map(([n,s])=>[n,[...s].sort()]));};
}
