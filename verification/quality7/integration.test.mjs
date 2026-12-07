import assert from 'node:assert/strict';
import {BUTTON_ROLES,buttonRoleStyles} from '../ui/buttonDesignSystem.js';
import {EXPLORATION_V2} from '../ui/explorationV2Data.js';
import {articleByTopic,renderArticle} from '../ui/explorationV2Model.js';
import {referenceKnowledge} from '../ui/knowledgeNavigation.js';
import {BODY_REFERENCE_IDS} from '../ui/bodyReferencePresentation.js';
import {parseExplorationV2Route,explorationV2Href} from '../ui/explorationV2Screen.js';
import {provisionalFigures} from '../ui/explorationV2Figures.js';
import {existsSync} from 'node:fs';
const ref={sourceType:'MANUAL',recordId:'run-v1-12345678-1234-4234-8234-123456789abc'};
for(const [i,id] of BODY_REFERENCE_IDS.entries()){const r=referenceKnowledge(ref,id,'body');assert(r&&parseExplorationV2Route(r.href).ok);assert.equal(parseExplorationV2Route(r.href).topicId,i<4?'body-movement':i<7?'body-knee-lower-leg':'body-ankle-foot');assert.equal(parseExplorationV2Route(referenceKnowledge(ref,id,'reference').href).topicId,'reference-reading');}
for(const a of EXPLORATION_V2.articles){assert.equal(parseExplorationV2Route(explorationV2Href(ref,a.topicId)).topicId,a.topicId);for(const l of ['ja','en']){const f=provisionalFigures(l);assert.equal(typeof f.figureForPart(a.id,0),'string');assert.equal(f.figureForPart(a.id,0)==='',a.retrospectiveOnly);f.figureForPart(a.id,1);}for(const p of a.photo?.variants??[])assert(existsSync(p.path),p.path);}


for(const selector of ['[data-xv2-reset]','[data-xv2-retry-notes]']){assert.equal(BUTTON_ROLES.document.secondary.filter(s=>s===selector).length,1);assert.equal(Object.values(BUTTON_ROLES.document).flat().filter(s=>s===selector).length,1);assert(buttonRoleStyles('document').includes(selector));}
// B06 now has a distinct overview figure in chapter 1; its strength figure remains in chapter 2.
const moved=new Set(['A05','C03','C05']);let placementChecks=0;
for(const a of EXPLORATION_V2.articles)for(const lang of ['ja','en']){
 const html=renderArticle(a.topicId,{language:lang,canWrite:true,figureForPart:(id,i)=>'<figure data-test-part="'+i+'"></figure>'});
 const chapters=[...html.matchAll(/<section class="xv2-chapter"[^>]*>([\s\S]*?)<\/section>/g)].map(x=>x[1]);
 assert.equal(chapters.length,a.content[lang].parts.length);
 for(let i=0;i<chapters.length;i++){
  const expected=a.retrospectiveOnly?[]:moved.has(a.id)&&i===0?[]:moved.has(a.id)&&i===1?[0,1]:[i];
  assert.deepEqual([...chapters[i].matchAll(/data-test-part="(\d+)"/g)].map(x=>Number(x[1])),expected);
 }
 placementChecks++;
}
console.log(JSON.stringify({passed:true,bodyRoutes:12,articleRoutes:22,figureLanguages:44,allPhotoPaths:true,additionalControlRoles:2,placementChecks}));
