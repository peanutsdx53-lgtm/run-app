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

test('all 28 adopted perspectives have substantive bilingual content, limits, and named evidence basis',()=>{const valid=new Set(['A','D','S','F','G','V','M','L','N','R','W','Q','H','INTENSITY']);for(const id of ids){const c=CONTENT[id];assert.ok(c.sources.length&&c.sources.every(k=>valid.has(k)),id);for(const k of ['question','insight','limit','next'])assert.ok(c[k].every(x=>x.length>=8),id+' '+k);assert.doesNotMatch(c.limit.join(' '),/必ず回復|確実に予防|本人の負担を測定/);for(const lang of ['ja','en'])assert.match(markup(id,{},lang),/class="xc-sources"/);}});
test('unlinked observation is not a property of a selected run',()=>{const s=memory(),u=select(makeUi(s),'practice-warmup');assert.ok(saveNote(u,'走る前に確かめる').ok);const raw=s.getItem(EXPLORATION_NOTE_KEY);assert.match(integratedMarkup('practice-warmup',{raw,memories:true}).dialog,/走る前に確かめる/);const focused=integratedMarkup('practice-warmup',{ref:manualRef(1),raw,memories:true});assert.doesNotMatch(focused.html+focused.dialog,/走る前に確かめる/);assert.ok(focused.html.includes('#/result?record='+manualId(1)));});
test('current offline resources include all active modules and never retired editorial guides',()=>{const sw=read('sw.js');assert.doesNotMatch(sw,/explorationTopicGuides\.js/);for(const f of ['explorationContent.js','explorationContentView.js','inquiryTopics.js','inquiryNotes.js','manualRunLock.js','regionReferenceComparison.js','noteRunLink.js'])assert.ok(sw.includes('./ui/'+f),f);});
