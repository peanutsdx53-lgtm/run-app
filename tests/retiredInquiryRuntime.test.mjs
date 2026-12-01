import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {EXPLORE_LEGACY} from '../ui/inquiryTopics.js';
import {CONTENT} from '../ui/explorationContent.js';
import {makeUi,saveNote,EXPLORATION_NOTE_KEY} from '../ui/inquiryNotes.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('detached historical renderers are not startup imports, HTML resources, or precached assets',()=>{
 const sw=read('sw.js'),app=read('app.js'),html=read('index.html');
 for(const f of ['explorationExperience.js','explorationDiagrams.js','explorationTopicView.js','explorationTopicGuides.js','explorationLifeInquiry.js','gpsInquiryBridge.js']){
  assert.ok(!readdirSync(new URL('../ui/',import.meta.url)).includes(f),f);
  for(const [name,s] of [['app',app],['html',html],['sw',sw]])assert.ok(!s.includes(f),name+' '+f);
 }
 for(const f of ['inquiryTopics.js','inquiryNotes.js','inquiryIntegration.js','explorationContentView.js'])assert.ok(sw.includes('./ui/'+f),f);
 assert.doesNotMatch(app,/function explore\(|data-ex-search|data-ex-category|data-ex-action|data-e-body-reveal|data-e-condition-reveal|data-e-life-kind/);
});
test('all 27 note topic identities are exact, isolated from presentation, and preserve storage fields',()=>{
 assert.equal(Object.keys(EXPLORE_LEGACY).length,27);
 assert.deepEqual(Object.values(EXPLORE_LEGACY).map(x=>x.id).sort(),Object.keys(CONTENT).sort());
 for(const [k,v] of Object.entries(EXPLORE_LEGACY)){
  const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  const ui=makeUi(storage);[ui.selected,ui.topic]=k.split('|');
  assert.ok(saveNote(ui,'本人の文章 <private>').ok,k);
  assert.deepEqual([...map.keys()],[EXPLORATION_NOTE_KEY]);
  const note=JSON.parse(map.get(EXPLORATION_NOTE_KEY))[0];
  assert.equal(note.category,ui.selected);assert.equal(note.topicId,v.id);assert.equal(note.text,'本人の文章 <private>');
  assert.deepEqual(Object.keys(note).sort(),['category','createdAt','id','text','topicId']);
  assert.deepEqual(makeUi(storage).notes,[note]);
 }
});
