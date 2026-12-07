import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {EXPLORATION_V2} from '../ui/explorationV2Data.js';
import {provisionalFigures} from '../ui/explorationV2Figures.js';
import {renderArticle} from '../ui/explorationV2Model.js';
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
assert.equal(hash('assets/bodyRegionVisuals.js'),'1b76ac3fbc0d005137f8b8a9e573b8e0167b1082ab2afff1093d46bc853395f1');
for(const [p,h] of Object.entries({"ui/explorationV2Figures.js":"6e63ef41cbd00fd8c9c8cebeb0652dd8837f54b1164cf0a55042ae91cac22c6c","ui/inquiryIntegration.js":"7e1aea252ae942b0fd7e51a797225e90f6393ca1c55a5b46ed39939e078389f5","ui/learningContentView.css":"0391b6895a2a1e83c534f0c608d5fa9a0d14a847612b922cbcc66ad8583138cf"}))assert.equal(hash(p),h,p);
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
