import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EXPLORATION_V2} from '../ui/explorationV2Data.js';
import {provisionalFigures} from '../ui/explorationV2Figures.js';
import {renderArticle} from '../ui/explorationV2Model.js';
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
assert.equal(hash('assets/bodyRegionVisuals.js'),'1b76ac3fbc0d005137f8b8a9e573b8e0167b1082ab2afff1093d46bc853395f1');
for(const [p,h] of Object.entries({"ui/explorationV2Figures.js":"080e5c22f15b920fe52a0c6827b730d67e394d7e0aa78ac3330f51af9376125c","ui/inquiryIntegration.js":"6fa46bb59144581ea222903264cdeecd28d4ad15ee260fe027f1c5691c2ad2a4","ui/learningContentView.css":"c9ff36a2f032ecb832253da747f3c509eaf3ef6e0a95a8941ba672559114828b"}))assert.equal(hash(p),h,p);
// Approved V4 change: article-opened markers and return state only; keep the original figure/thumbnail bindings exact.
const bindingSource=readFileSync('ui/inquiryIntegration.js','utf8');
assert(bindingSource.includes('figureForPart:(id,i,l)=>provisionalFigures(l).figureForPart(id,i),bindFigures:(node,id,l)=>provisionalFigures(l).bind(node,id)'));
let articles=0,thumbs=0,assets=0,svgNames=0;
for(const lang of ['ja','en']){
 const f=provisionalFigures(lang);
 for(const id of ['B02','B03','B06','C05']){const markup=f.thumbnail(id);assert(markup.includes('class="rl-thumb"')&&markup.includes('aria-hidden="true"')&&markup.includes('viewBox='));thumbs++;}
 for(const a of EXPLORATION_V2.articles){
  const parts=[0,1].map(i=>f.figureForPart(a.id,i)),html=renderArticle(a.topicId,{language:lang,canWrite:false,figureForPart:f.figureForPart});
  assert.equal(parts[0]==='',a.retrospectiveOnly,a.id);
  if(a.retrospectiveOnly){assert.equal(parts[1],'');assert(!html.includes('data-v2-open-runfile'));assert(!html.includes('data-demo='));}
  for(const part of parts){
   for(const hit of part.matchAll(/<svg\b([^>]*)>/g)){const tag=hit[1];assert(tag.includes('viewBox='),a.id);assert(/aria-hidden="true"|aria-label="[^"]+"/.test(tag),a.id);svgNames++;}
   for(const hit of part.matchAll(/<img\b[^>]*\bsrc="(\.\/assets\/[^"]+)"/g)){assert(existsSync(hit[1]),hit[1]);assets++;}
  }
  articles++;
 }
}
console.log(JSON.stringify({passed:true,articleLanguages:articles,thumbnails:thumbs,svgNames,assetReferences:assets,bodyGeometryPreserved:true}));
