import test from 'node:test';
import assert from 'node:assert/strict';
import {projectEvidence} from '../ui/explorationEvidenceView.js';
import {inquiryHref,parseInquiryRoute} from '../ui/inquiryIntegration.js';
import {markup,manualRef,manualReads} from './inquiryCurrentContract.mjs';
const ref=manualRef(1),day='2026-11-08';
const life=(date=day,sleepSource='duration',sleepMinutes=450)=>({canSave:true,entries:[{date,sleepSource,sleepMinutes,feeling:'良い',memo:'PRIVATE-LIFE-ANSWER'}]});
const rests={ok:true,records:[{id:'rest-v1-'+day,source:'manual',type:'rest',date:day,memo:'PRIVATE-REST-ANSWER',bodyObservation:'PRIVATE-BODY',environmentNote:'PRIVATE-ENV',shoeName:'',createdAt:'2026-11-08T01:00:00Z'}]};
const input={ref,reads:manualReads,conditions:life(),rests};
const row=(m,label)=>m.rows.find(x=>x.label[0]===label)?.value;
const render=(ctx,lang='ja')=>markup('recovery-context',ctx,lang);
test('E6 no automatic same-day join, no implicit disclosure or writes',()=>{
 const before=JSON.stringify(input),html=render(input);assert.match(html,/data-xc-action="day"/);assert.doesNotMatch(html,/PRIVATE-|7:30:00/);assert.equal(JSON.stringify(input),before);
});
test('E6 explicit life origin preserves self-report versus time-in-bed versus unknown',()=>{
 for(const [source,label,minute] of [['duration','本人申告の睡眠時間','7:30:00'],['clock','就床から起床まで','7:30:00'],[undefined,'記録方法が不明',null]]){
  const conditions=life();conditions.entries[0].sleepSource=source;if(source==='clock')Object.assign(conditions.entries[0],{bedTime:'23:00',wakeTime:'06:30',bedDayOffset:1,bedDayRule:'auto'});
  const ctx={...input,conditions,day,dayKind:'life'},m=projectEvidence('recovery-context',ctx);assert.equal(row(m,'時間の意味')[0],label);assert.equal(row(m,'時間'),minute);assert.match(render(ctx),/PRIVATE-LIFE-ANSWER/);assert.doesNotMatch(render(ctx),/PRIVATE-REST-ANSWER/);
 }
});
test('E6 same-date rest is an independent self-report, not proof that no running occurred',()=>{
 for(const r of [null,ref]){const ctx={...input,ref:r,day,dayKind:'rest'},before=JSON.stringify(ctx),m=projectEvidence('recovery-context',ctx);assert.deepEqual(m.rows.filter(x=>x.userAuthored).map(x=>x.value),['PRIVATE-REST-ANSWER','PRIVATE-BODY','PRIVATE-ENV']);assert.match(render(ctx),/走らなかったことの計測ではありません/);assert.doesNotMatch(render(ctx),/PRIVATE-LIFE-ANSWER/);assert.equal(JSON.stringify(ctx),before);}
});
test('E6 invalid, missing, duplicate, unreadable or changed sources refuse fallback',()=>{
 for(const [day,dayKind] of [['2026-11-07','life'],['2026-11-07','rest'],['2026-02-30','life'],['2026-02-30','rest']])assert.doesNotMatch(render({...input,day,dayKind}),/PRIVATE-/);
 const href=inquiryHref(ref,'recovery-context',{day,dayKind:'life'});for(const suffix of ['&lifeKind=rest','&lifeDate=2026-11-07']){const p=parseInquiryRoute(href+suffix);assert.equal(p.day,null);assert.doesNotMatch(render({...input,...p}),/PRIVATE-/);}
 for(const ctx of [{...input,day,dayKind:'life',conditions:{canSave:false,entries:life().entries}},{...input,day,dayKind:'life',conditions:{canSave:true,entries:[...life().entries,...life().entries]}},{...input,day,dayKind:'rest',rests:{ok:false,records:rests.records}},{...input,day,dayKind:'rest',rests:{ok:true,records:[...rests.records,...rests.records]}},{...input,day,dayKind:'rest',rests:{ok:true,records:[{...rests.records[0],bodyObservation:123}]}}])assert.doesNotMatch(render(ctx),/PRIVATE-/);
});
test('E6 HTML escaping, no sleep-to-ROF conversion or identity mutation',()=>{
 const conditions=life();conditions.entries[0].memo='<img src=x onerror=alert(1)>';const ctx={...input,conditions,day,dayKind:'life'},before=JSON.stringify(ctx);for(const lang of ['ja','en']){const html=render(ctx,lang);assert.match(html,/&lt;img src=x onerror=alert\(1\)&gt;/);assert.doesNotMatch(html,/<img src=x|改善した|診断結果|睡眠のおかげで/);}
 assert.equal(JSON.stringify(ctx),before);
});
test('T06 keeps source and limits separate from personal data, with an explicit daily-record selector',()=>{const html=render(input);assert.match(html,/xc-boundary|xc-safety/);assert.match(html,/data-xc-action="day"/);assert.doesNotMatch(html,/PRIVATE-/);});
