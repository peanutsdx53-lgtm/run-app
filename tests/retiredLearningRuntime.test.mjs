import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {RESET_KEYS,DATA_KEYS} from '../ui/dataManagement.js';
import {LESSON_CONTENT} from '../ui/learningContent.js';
const retired=['learningExperience.js','learningExperience.css','learningFatigueLesson.js','learningMotionLesson.js','learningOriginLesson.js','learningPresentation.js','englishLearningCopy.js','englishCurriculumCopy.js','englishCurriculumPace.js','englishCurriculumMotion.js','englishCurriculumFatigue.js'];
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(p,e.name)):[resolve(p,e.name)]);
test('retired learning view files have no production path or precache reference',()=>{
 const root=new URL('../',import.meta.url).pathname;
 const paths=['app.js','index.html','sw.js','pwa.js','styles.css'].map(p=>resolve(root,p)).concat(...['ui','core','assets'].map(p=>walk(resolve(root,p))));
 for(const name of retired){
  assert.equal(existsSync(resolve(root,'ui',name)),false);
  assert.equal(existsSync(resolve(root,'tests','fixtures','retired-learning',name)),false);
  for(const p of paths.filter(p=>/\.(js|css|html)$/.test(p)))assert.ok(!readFileSync(p,'utf8').includes(name),p+' references retired '+name);
 }
 const assets=JSON.parse(read('sw.js').match(/const ASSETS=(\[[^\n]*\]);/)[1]);
 for(const f of ['learningContent.js','learningContentView.js','learningContentView.css'])assert.ok(assets.includes('./ui/'+f));
 assert.match(read('app.js'),/inquiryIntegration\.mountLearn\(/);
 assert.match(read('index.html'),/ui\/learningContentView\.css/);
 assert.equal(LESSON_CONTENT.length,21);
 for(const p of paths.filter(p=>/\.css$/.test(p)))assert.doesNotMatch(readFileSync(p,'utf8'),/\.(?:lr|lm|lf|lo)-[a-z]/,p+' contains retired learning CSS');
 assert.doesNotMatch(read('ui/englishUi.js'),/translateLessonComposite/);
});
test('retiring the lesson runtime keeps complete data reset and excludes old checklist from portable records',()=>{
 const key='runload-v2-learning-checklist-v1';
 assert.equal(RESET_KEYS.filter(x=>x===key).length,1);
 assert.ok(!DATA_KEYS.includes(key));
});
