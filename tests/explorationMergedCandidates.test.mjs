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

test('all merged candidate topics resolve to adopted unique views, one optional note each',()=>{for(const id of ['voluntary-reflection','practice-during','practice-warmup','practice-after','practice-boundaries','goal-meaning','goal-enjoyment','personal-record-use']){assert.ok(CONTENT[id]);const h=markup(id);assert.equal(count(h,/data-xc-action="note"/g),1);assert.doesNotMatch(h,/入力必須|正答率|心理状態を診断した|危険度スコア/);assert.match(h,/任意/);assert.match(h,/class="xc-sources"/);}});
test('reflection retains note identity and revision, with no new store',()=>{const s=memory(),u=select(makeUi(s),'voluntary-reflection');assert.ok(saveNote(u,'次の走行で確かめたいこと').ok);const n=u.notes[0];assert.ok(editNote(u,n.id,'以前の問いを更新').ok);const reopened=makeUi(s);assert.equal(reopened.notes[0].id,n.id);assert.equal(reopened.notes[0].topicId,'voluntary-reflection');assert.equal(reopened.notes[0].revisions[0].text,n.text);const h=integratedMarkup('voluntary-reflection',{raw:s.getItem(EXPLORATION_NOTE_KEY),memories:true}).dialog;assert.match(h,/以前の問いを更新/);assert.match(h,/次の走行で確かめたいこと/);assert.ok(deleteNote(reopened,n.id));assert.deepEqual(makeUi(s).notes,[]);assert.deepEqual([...s.map.keys()],[EXPLORATION_NOTE_KEY]);});
