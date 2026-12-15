// Current 22-article routing and application lifecycle. No legacy article migration.
import {makeExplorationV2Host} from './explorationV2Host.js';
import {explorationV2Href,parseExplorationV2Route} from './explorationV2Screen.js';
import {articleByTopic} from './explorationV2Model.js';
import {provisionalFigures} from './explorationV2Figures.js';
import {relationTopics,createRelationSession} from './inquiryRelationSession.js';
import {explicitRun} from './explorationEvidenceView.js';
import {mountLearningContent,resolveLessonId} from './learningContentView.js';
import {LESSON_LABELS} from './explorationCatalog.js';
import {REGIONS} from './bodyContextExperience.js';
const entryArt=Object.freeze({'distance-time-pace':'pace-jogging-thumb.webp','running-effort':'entry/running-effort.svg','saved-comparison':'entry/saved-comparison.svg','reference-reading':'entry/reference-reading.svg','felt-fatigue':'entry/felt-fatigue.svg','body-movement':'body-study-body-thumb.svg','body-posture':'body-study-motion-thumb.svg','recovery-discomfort':'entry/recovery-discomfort.svg','practice-boundaries':'entry/practice-boundaries.svg','recovery-rest':'entry/recovery-rest.svg'});
const lessonThumb=Object.freeze({'body-knee-lower-leg':'B02','body-ankle-foot':'B03','running-shoes':'C05','conditioning-strength':'B06'});
const thumbnailFor=id=>Object.hasOwn(lessonThumb,id)?provisionalFigures().thumbnail(lessonThumb[id]):Object.hasOwn(entryArt,id)?`<img src="./assets/editorial/${entryArt[id]}" alt="" width="76" height="56" loading="lazy" decoding="async">`:'';
const entryCredits=Object.freeze([{"id":"pace-jogging","title":"Jogging couple - legs.jpg","author":"Ed Yourdon","license":"CC BY-SA 2.0","license_url":"https://creativecommons.org/licenses/by-sa/2.0/","source_url":"https://commons.wikimedia.org/wiki/File:Jogging_couple_-_legs.jpg","modifications":"Received WebP resized with aspect ratio preserved; WebP re-encoding. Original JPEG not independently obtained.","alt":["屋外の道を走る二人の足元","Legs of two people jogging outdoors"],"variants":[{"role":"thumb","path":"assets/editorial/pace-jogging-thumb.webp","width":320,"height":190,"bytes":12706,"sha256":"9028016aad13e24d02a94300883422c5ef277dccf7e90e1c91918acf76f99f76"}]}]);
export const inquiryHref=explorationV2Href;
export function createInquiryIntegration(deps){
 const relation=createRelationSession();let host=null,route=null,lessonCleanup=null;
 // Document-lifetime presentation state only. Never write a run, note or scientific flag.
 const opened=new Map();
 const language=()=>deps.language()==='en'?'en':'ja',t=(ja,en)=>language()==='en'?en:ja,reads=()=>deps.reads();
 function relatedFor(ref,record){const snap=reads(),source=ref?.sourceType,read=snap[source];
  // The screen has already verified this exact record through the canonical reader.
  // If the view cache is stale, use only that verified record; do not infer past comparisons.
  const selected=record?.id===ref?.recordId&&source&&!(read?.ok&&read.records?.some(x=>x.id===ref.recordId))?{...snap,[source]:{ok:true,records:[record]}}:snap;const items=relationTopics(ref,selected);const ids=items.filter(x=>articleByTopic(x.id)&&x.id!=='body-movement'&&x.reasons.some(r=>r.code!=='interest')).map(x=>x.id);
  // Only the exact, explicitly transferred body-region names are eligible for a body flag.
  // Arbitrary notes are not symptom classification or a medical diagnosis.
  if(ref?.sourceType==='MANUAL'&&record?.id===ref.recordId){const lines=String(record.draft?.bodyObservation??'').split('\n').filter(x=>x.startsWith('気になった部位：'));if(lines.length===1){const names=lines[0].slice('気になった部位：'.length).split('、');if(names.length&&names.every(n=>REGIONS.some(r=>r.name===n))){for(const name of names){const i=REGIONS.findIndex(r=>r.name===name);ids.push(i<4?'body-movement':i<7?'body-knee-lower-leg':'body-ankle-foot');}}}}
  if(ref?.sourceType==='MANUAL'&&record?.id===ref.recordId&&typeof record.draft?.shoeName==='string'&&record.draft.shoeName.trim()&&record.draft.shoeName.length<=100)ids.push('running-shoes');
  if(ids.includes('saved-comparison'))ids.push('recovery-rest');return [...new Set(ids)];}
 function openedTopics(ref,record){if(!ref||record?.id!==ref.recordId)return null;const k=JSON.stringify([ref.sourceType,ref.recordId]),sig=JSON.stringify(record);let item=opened.get(k);if(!item||item.signature!==sig){item={signature:sig,topics:new Set()};opened.set(k,item);}return item.topics;}
 function isArticleOpened(ref,record,id){return openedTopics(ref,record)?.has(id)===true;}
 function onArticleOpened(ref,record,id){if(!relatedFor(ref,record).includes(id))return;const current=explicitRun(ref,reads());if(current.state!=='ready'||JSON.stringify(current.record)!==JSON.stringify(record))return;const set=openedTopics(ref,record);if(set&&!set.has(id)){set.add(id);paintNavigation();}}
 function paintNavigation(){const snap=reads(),active=relation.current(snap,deps.rests()),run=active?.ref?explicitRun(active.ref,snap):null,pending=run?.state==='ready'&&relatedFor(run.ref,run.record).some(id=>!isArticleOpened(run.ref,run.record,id));for(const link of document.querySelectorAll('a[href="#/exploration-tree"]:is(.side-link,.mobile-link)')){const icon=link.querySelector('.nav-icon');if(!icon)continue;icon.classList.add('relation-nav-icon');icon.querySelector('.relation-mark')?.remove();if(pending){const mark=document.createElement('span');mark.className='relation-mark relation-mark-small';mark.dataset.relationState='pending';mark.setAttribute('aria-hidden','true');icon.append(mark);link.setAttribute('aria-label',t('記事 — 未閲覧の関連記事あり','Articles — unopened related articles available'));}else link.removeAttribute('aria-label');}}
 const view=makeExplorationV2Host({storage:deps.storage,language,relatedFor,isArticleOpened,onArticleOpened,thumbnailFor,entryCredits,figureForPart:(id,i,l)=>provisionalFigures(l).figureForPart(id,i),bindFigures:(node,id,l)=>provisionalFigures(l).bind(node,id),lessonLabels:LESSON_LABELS,mountSupplement:(node,id,l)=>mountLearningContent(node,{language:l,lessonId:id}),onSelection:ref=>{relation.choose(ref,reads());paintNavigation();}});
 function dispose(){view.dispose();lessonCleanup?.();lessonCleanup=null;host=null;route=null;}
 function mountExplore(node,hash){host=node;route=hash;const p=parseExplorationV2Route(hash);const active=relation.current(reads(),deps.rests());const defaultRef=p.ok&&!p.ref&&!new URLSearchParams(hash.split('?')[1]||'').has('record')?active?.ref??null:null;void view.mount(node,hash,{defaultRef});}
 function mountLearn(node,hash){host=node;route=hash;const p=new URLSearchParams(hash.split('?')[1]||'');const id=p.getAll('lesson').length===1?resolveLessonId(p.get('lesson')):null;
  if(!p.has('lesson')&&!p.has('context')){node.innerHTML=`<section class="card stack rl-paths" data-inquiry-localized lang="${language()}"><h1>${t('実践と記事','Practice and Articles')}</h1><p>${t('補足説明は関連する画面から開けます。','Open reference help from relevant screens.')}</p><a class="btn rl-route" href="#/practice"><span>${t('実践へ','Practice')}<small>${t('走る前の準備や走り方を確認する','Review how to prepare for a run')}</small></span><b aria-hidden="true">›</b></a><a class="btn rl-route" href="#/exploration-tree"><span>${t('記事とメモ','Articles & Notes')}<small>${t('走行記録と記事を照らし合わせる','Read articles alongside a saved run')}</small></span><b aria-hidden="true">›</b></a></section>`;return;}
  lessonCleanup=mountLearningContent(node,{language:language(),lessonId:(!p.has('context')||p.getAll('context').length===1&&p.get('context')==='1')?id:null});}
 return {mountExplore,mountLearn,dispose,onRoute(hash){view.onRoute(hash);if(route&&hash!==route)dispose();},isMountedLearning(hash){return hash===route&&hash.startsWith('#/learning')&&!!lessonCleanup&&!!host?.isConnected;},acceptSavedRun(ref){return relation.acceptRun(ref,reads());},acceptSavedRest(day){return relation.acceptRest(day,deps.rests());},paintNavigation,selectedRef:view.selectedRef};
}
