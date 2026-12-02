import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CONTENT,THEMES} from '../ui/explorationContent.js';
import {GROUPS,THEME_LABELS,LESSON_LABELS} from '../ui/explorationCatalog.js';
import {EXPLORE_LEGACY} from '../ui/inquiryTopics.js';
import {mountExplorationContent,lessonLinks} from '../ui/explorationContentView.js';
import {projectEvidence} from '../ui/explorationEvidenceView.js';
import {recommendTopics,inquiryHref,parseInquiryRoute} from '../ui/inquiryIntegration.js';
import {makeUi,saveNote,editNote,deleteNote,EXPLORATION_NOTE_KEY} from '../ui/inquiryNotes.js';
import {markup,integratedMarkup,manualId,manualRef,manualRecord,manualReads,gpsFixture} from './inquiryCurrentContract.mjs';
import {translateUiText} from '../ui/englishUi.js';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k),map:m}};
const select=(ui,id)=>{[ui.selected,ui.topic]=Object.keys(EXPLORE_LEGACY).find(k=>EXPLORE_LEGACY[k].id===id).split('|');return ui;};
const ids=Object.keys(CONTENT),count=(s,re)=>(s.match(re)||[]).length;
const ctx={ref:manualRef(1),reads:manualReads};
const get=(m,k)=>m.rows.find(r=>r.label[0]===k)?.value;
function search(query,language='ja'){
 const handlers={},host={innerHTML:'',addEventListener:(k,f)=>handlers[k]=f,removeEventListener(){},querySelector(){return null}};
 const v=mountExplorationContent(host,{language});const target={value:query,matches:s=>s==='[data-xc-search]'};
 handlers.input({target});handlers.keydown({target,type:'keydown',key:'Enter',isComposing:false,preventDefault(){}});return host.innerHTML;
}

test('every article renders its actual bilingual title, question, insight, limit, next question and source once',()=>{for(const id of ids)for(const [l,lang] of [[0,'ja'],[1,'en']]){const h=markup(id,{},lang),c=CONTENT[id];assert.ok(h.includes('data-xc-article="'+id+'"'));assert.equal(count(h,/class="xc-question"/g),1);for(const k of ['question','insight','limit','prompt','next'])assert.ok(h.includes(c[k][l].replaceAll('&','&amp;').replaceAll('>','&gt;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')),id+' '+k);assert.equal(count(h,/class="xc-sources"/g),1);assert.doesNotMatch(h,/<details class="xc-sources"[^>]*open/);assert.equal(count(h,/data-xc-choice=/g),['recovery-discomfort','practice-during','goal-meaning'].includes(id)?5:4);assert.match(h,/data-xc-note/);assert.match(h,/data-ex-consultation/);}});
test('specialized reads occur only after explicit record selection, and general view exposes no private rows',()=>{for(const id of ['felt-fatigue','recovery-discomfort','course-weather','life-daily','saved-comparison']){const h=markup(id,{reads:manualReads});assert.match(h,/data-xc-state="none"/);assert.doesNotMatch(h,/data-xc-action="reveal"|5\.00 km/);assert.equal(count(h,/class="xc-panel xc-evidence"/g),1);assert.match(markup(id,ctx),/data-xc-state="ready"/);}});
test('catalog search contains no duplicate topics or score badges',()=>{for(const lang of ['ja','en'])for(const id of ids){const h=search(CONTENT[id].title[lang==='en'?1:0],lang);assert.equal(count(h,new RegExp('data-xc-topic="'+id+'"','g')),1);assert.doesNotMatch(h,/class="ex-count"|data-ex-topic-step/);}});
