import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {projectEvidence} from '../ui/explorationEvidenceView.js';
import {recommendTopics} from '../ui/inquiryIntegration.js';
import {markup,manualRef,manualReads} from './inquiryCurrentContract.mjs';
import {conditionPanel,conditionCard} from '../ui/homeExperience.js';
import {renderConditionJourney} from '../ui/conditionJourney.js';
import {translateUiText} from '../ui/englishUi.js';
const id='run-v1-11111111-1111-4111-8111-111111111111';
const ref={sourceType:'MANUAL',recordId:id};
const record={id,source:'manual',type:'run',schema:2,date:'2026-11-08',rofBefore:0,rofAfter:null};
const day='2026-11-07',instant='2026-11-07T00:00:00.000Z';
const daily={date:day,sleepMinutes:null,feeling:'',memo:'良い',dailyState:{choices:['focus','motivation'],recordedAt:instant}};
const conditions={canSave:true,entries:[daily]};
const input={ref,record,conditions,selection:{kind:'life',date:day}};
const storage={getItem:k=>k==='running-app-v2-life-condition-v1'?JSON.stringify(conditions.entries):null,setItem:()=>{throw Error('unexpected write')}};
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('a day with only daily choices and no sleep is a legitimate explicitly selected record',()=>{
 const ctx={ref:manualRef(1),reads:manualReads,conditions,day,dayKind:'life'},before=JSON.stringify(ctx),m=projectEvidence('life-daily',ctx),html=markup('life-daily',ctx);
 const row=label=>m.rows.find(x=>x.label[0]===label)?.value;
 assert.deepEqual(row('時間の意味'),['未記録','Not recorded']);assert.equal(row('時間'),null);
 assert.match(html,/集中しにくい \/ やる気が出にくい/);assert.match(html,/2026-11-07T00:00:00.000Z/);assert.match(html,/<dd data-user-authored>良い<\/dd>/);
 assert.equal((html.match(/href="#\/condition\?date=2026-11-07"/g)||[]).length,1);assert.equal(JSON.stringify(ctx),before);
});
test('daily records are never joined to a chosen run',()=>{
 const ctx={ref:manualRef(1),reads:manualReads,conditions};assert.doesNotMatch(JSON.stringify(recommendTopics(ctx.ref,ctx.reads)),/集中しにくい|やる気が出にくい|良い|life-daily/);
 for(const bad of [{...ctx},{...ctx,day:'2026-11-06'},{...ctx,day,conditions:{canSave:false,entries:[daily]}},{...ctx,day,conditions:{canSave:true,entries:[{...daily,dailyState:{choices:['none','focus'],recordedAt:instant}}]}}])assert.doesNotMatch(markup('life-daily',bad),/集中しにくい|やる気が出にくい|<dd data-user-authored>/);
});
test('only one relevant condition navigation link; historical date wording shared by entry and history',()=>{
 const html=markup('life-daily',{conditions,day,dayKind:'life'});assert.equal((html.match(/href="#\/condition\?date=[^"]+"/g)||[]).length,1);
 assert.equal((markup('life-daily',{conditions}).match(/href="#\/condition(?:\?date=[^"]+)?"/g)||[]).length,0);
 assert.match(conditionPanel(storage,day),/その日の疲れ・気分（任意）/);assert.match(renderConditionJourney(conditions,{dailySelected:day}),/その日の疲れ・気分/);
});
test('exact English labels use current wording and leave an authored value unchanged',()=>{
 for(const [ja,en] of [['その日の疲れ・気分','Fatigue and mood for this day'],['その日の疲れ・気分（任意）','Fatigue and mood for this day (optional)'],['部位の文献基準100との差','vs. This Region’s Source-Study Baseline of 100'],['選択した生活記録','Selected daily record'],['選択中の走行','Selected run'],['休養日のメモ','Rest-day notes']])assert.equal(translateUiText(ja),en);
 assert.equal(translateUiText('良い',{element:{closest:sel=>sel==='[data-user-authored]'}}),'良い');
 for(const p of ['ui/homeExperience.js','ui/conditionJourney.js','ui/explorationEvidenceView.js','ui/englishFinalHomeData.js','ui/englishSurfaceRemainders.js'])assert.doesNotMatch(read(p),/今日の疲れ・気分|Fatigue and mood today|Reference 100/);
});
