// Production candidate: session-only drafts, no persistence or automatic experience inference.
// Host must supply existing lock/atomic persistence adapter. resolveRecord is the canonical reader.
import {normalizeRecordRef,resolveRecord} from './recordRef.js';
import {RUN_FILE_CHOICES} from './runFileChoiceData.js';
const byTopic=new Map(RUN_FILE_CHOICES.articles.map(a=>[a.topicId,a]));
const lang=v=>v==='en'?'en':'ja';
const same=(a,b)=>a?.sourceType===b?.sourceType&&a?.recordId===b?.recordId;
const fail=code=>({ok:false,code});
const validText=v=>typeof v==='string'&&v.trim().length>=1&&v.trim().length<=500&&v.length<=500;
export function composeRunFile(topicId,choices,language='ja'){
 const a=byTopic.get(topicId);if(!a||!Array.isArray(choices)||choices.length!==3)return fail('INVALID_CHOICE');
 const selected=choices.map((v,i)=>v===null?null:a.stages[i].find(c=>c.id===v));
 if(selected.some(v=>v===undefined))return fail('INVALID_CHOICE');
 return {ok:true,text:selected.filter(Boolean).map(x=>x[lang(language)]).join(lang(language)==='ja'?'':' ')};
}
export function createRunFileSession({resolve=resolveRecord,commit}={}){
 const drafts=new Map(),unconfirmed=new Set();let current=null,epoch=0,busy=false,review=null,issue=null;
 const key=(ref,topic)=>JSON.stringify([ref.sourceType,ref.recordId,topic]);
 const get=()=>current?drafts.get(current.key):null;
 const text=d=>d.mode==='free'?d.free:composeRunFile(d.topicId,d.choices,d.language).text;
 const mutate=fn=>{if(busy||!current||issue==='UNCONFIRMED_SAVE')return fail('NOT_READY');const d=get();fn(d);d.revision++;review=null;return {ok:true};};
 async function open(ref,topicId,language='ja',{fromArticle=false}={}){
  if(busy)return fail('BUSY');const token=++epoch;current=null;review=null;issue=null;
  const n=normalizeRecordRef(ref),a=byTopic.get(topicId);if(!n.ok||!a||fromArticle&&a.retrospectiveOnly)return fail('INVALID_TARGET');
  let r;try{r=await resolve(n.value);}catch{return fail('READ_FAILED');}
  if(token!==epoch)return fail('STALE');if(r?.ok!==true||!same(r.value?.ref,n.value)||r.value?.record?.id!==n.value.recordId)return fail(r?.code||'READ_FAILED');
  const k=key(n.value,topicId);if(!drafts.has(k))drafts.set(k,{topicId,language:lang(language),choices:[null,null,null],mode:'choices',free:null,revision:0});
  current={ref:n.value,topicId,key:k};if(unconfirmed.has(k))issue='UNCONFIRMED_SAVE';return {ok:true};
 }
 function close(){if(busy)return fail('BUSY');++epoch;current=null;review=null;issue=null;return {ok:true};}
 function snapshot(){const d=get();return {ready:!!d,busy,issue,ref:current?{...current.ref}:null,topicId:current?.topicId??null,draft:d?{...d,choices:[...d.choices],text:text(d),canSave:validText(text(d))&&!busy&&!issue}:null};}
 function choose(stage,id){const d=get();if(!d||d.mode!=='choices'||!Number.isInteger(stage)||stage<0||stage>2||!(id===null||byTopic.get(d.topicId).stages[stage].some(x=>x.id===id)))return fail('INVALID_CHOICE');return mutate(d=>{d.choices[stage]=id;});}
 function mode(next){const d=get();if(!d||!['choices','free'].includes(next))return fail('INVALID_MODE');return mutate(d=>{if(next==='free'&&d.free===null)d.free=text(d);d.mode=next;});}
 function edit(value){if(get()?.mode!=='free'||typeof value!=='string')return fail('INVALID_TEXT');return mutate(d=>{d.free=value;});}
 function discardFree(){if(get()?.mode!=='choices')return fail('INVALID_MODE');return mutate(d=>{d.free=null;});}
 function confirm(){const d=get();if(!d||busy||issue||!validText(text(d)))return fail('INVALID_TEXT');review=Object.freeze({ref:current.ref,topicId:current.topicId,text:text(d).trim(),revision:d.revision,epoch,retainedFree:d.mode==='choices'&&d.free!==null&&d.free.trim()!==text(d).trim()});return {ok:true,value:review};}
 function cancel(){review=null;return {ok:true};}
 async function save(ticket,{discardRetainedFree=false}={}){
  if(busy||issue||!current||!ticket||ticket!==review||ticket.epoch!==epoch||ticket.revision!==get()?.revision||!validText(ticket.text)||typeof commit!=='function')return fail('INVALID_CONFIRMATION');
  if(ticket.retainedFree&&!discardRetainedFree)return fail('RETAINED_FREE_TEXT');
  busy=true;const target=current;review=null;
  try{
   let r;try{r=await resolve(target.ref);}catch{return fail('READ_FAILED');}
   if(r?.ok!==true||!same(r.value?.ref,target.ref)||r.value?.record?.id!==target.ref.recordId||current!==target)return fail('PARENT_UNAVAILABLE');
   // commit must atomically verify the current parent and expected store state. It must return
   // ok:true only after read-back; ok:false with noWrite:true only if no write is proven.
   let result;try{result=await commit({ref:target.ref,topicId:ticket.topicId,text:ticket.text});}catch{unconfirmed.add(target.key);issue='UNCONFIRMED_SAVE';return fail(issue);}
   if(result?.ok!==true){if(result?.noWrite!==true){unconfirmed.add(target.key);issue='UNCONFIRMED_SAVE';}return fail(issue||result?.code||'SAVE_FAILED');}
   drafts.delete(target.key);current=null;++epoch;return {ok:true};
  }finally{busy=false;}
 }
 return Object.freeze({open,close,snapshot,choose,mode,edit,discardFree,confirm,cancel,save});
}
