// Persistent notes: read, save, revise, delete; independent of presentation.
import {isRunId,resolveOptionalNoteRunLink} from "./noteRunLink.js";
import {articleByTopic} from "./explorationV2Model.js";
const NOTE_CATEGORIES=Object.freeze({"A01":"01","A02":"01","A03":"01","A04":"01","A05":"02","B01":"02","B02":"02","B03":"02","B04":"02","B05":"04","B06":"06","B07":"06","C01":"03","C02":"03","C03":"03","C04":"03","C05":"03","D01":"05","D02":"05","D03":"05","D04":"04","D05":"07"});
export const EXPLORATION_NOTE_KEY="running-app-v2-exploration-notes-v1";
export const EXPLORATION_NOTE_LIMIT=2000;
const LIMIT=EXPLORATION_NOTE_LIMIT;
export function makeUi(storage){
 const ui={selected:"03",topic:"上り坂・下り坂",search:"",notes:[],emptyNotesRaw:null,storage,canSave:true,notice:"",modal:"",toolChoice:"up",bodyChoice:"hip",followup:"",editingNoteId:null,deletingNoteId:null};
 if(!storage){ui.canSave=false;return ui;}
 try{
  const raw=storage.getItem(EXPLORATION_NOTE_KEY);
  if(raw===null)return ui;
  const list=JSON.parse(raw);
  if(!Array.isArray(list)||list.length>LIMIT||new Set(list.map(n=>n?.id)).size!==list.length||list.some(n=>!n||typeof n!=="object"||typeof n.id!=="string"||typeof n.category!=="string"||typeof n.text!=="string"||!n.text.trim()||n.text.length>500||!/^[A-Za-z0-9_-]{1,32}$/.test(n.category)||n.id.length>80||typeof n.createdAt!=="string"||(n.topicId!==undefined&&typeof n.topicId!=="string")||(n.recordId!==undefined&&!isRunId(n.recordId))||(n.continuedFromNoteId!==undefined&&(typeof n.continuedFromNoteId!=='string'||!n.continuedFromNoteId||n.continuedFromNoteId.length>80))||(n.updatedAt!==undefined&&(typeof n.updatedAt!=='string'||Number.isNaN(Date.parse(n.updatedAt))))||(n.revisions!==undefined&&(!Array.isArray(n.revisions)||n.revisions.length>50||n.revisions.some(v=>!v||typeof v.text!=='string'||!v.text.trim()||v.text.length>500||typeof v.editedAt!=='string'||Number.isNaN(Date.parse(v.editedAt)))))))throw Error("invalid notes");
  ui.notes=list;
  // Preserve the exact empty-array snapshot left by a prior last-note deletion.
  // A missing key (null) remains distinct for cross-tab write protection.
  ui.emptyNotesRaw=list.length===0?raw:null;
 }catch{ui.canSave=false;ui.notice="メモを読み取れません。保存済みのデータは変更していません。";}
 return ui;
}

export function saveNote(ui,text,{focusRunId=null,manualRuns=null,topicId=null}={}){
 const fail=(code,reason)=>({ok:false,noWrite:true,code,reason});
 const a=articleByTopic(topicId);
 if(!a)return fail('INVALID_TOPIC','記事を選んでください');
 if(!focusRunId)return fail('INVALID_PARENT','関連する走行記録を選んでください');
 const link=resolveOptionalNoteRunLink(focusRunId,manualRuns);
 if(!link.ok||!link.recordId)return fail('INVALID_PARENT',link.reason||'関連する走行記録を確認できません');
 if(!ui?.canSave||!ui.storage)return fail('STORE_UNAVAILABLE','保存領域が利用できません');
 if(typeof text!=='string'||!text.trim()||text.length>500)return fail('BAD_TEXT','1〜500文字で入力してください');
 if(ui.notes.length>=LIMIT)return fail('CAPACITY','メモの保存上限に達しています。既存メモを自動削除しません');
 const time=new Date().toISOString(),id=`${time}-${Math.random().toString(36).slice(2,12)}`;
 if(ui.notes.some(n=>n.id===id))return fail('ID_CONFLICT','メモの識別子が重複しています');
 // Retain the current record schema and category semantics for active readers, not old-note migration.
 const category=NOTE_CATEGORIES[a.id];
 if(!category)return fail('INVALID_TOPIC','記事の分類を確認できません');
 const note={id,category,topicId,recordId:link.recordId,text:text.trim(),createdAt:time};
 const next=[note,...ui.notes],expected=JSON.stringify(next);let attempted=false;
 try{
  const old=ui.storage.getItem(EXPLORATION_NOTE_KEY);
  if(old!==(ui.notes.length?JSON.stringify(ui.notes):ui.emptyNotesRaw)){ui.canSave=false;return fail('CONFLICT','他の画面で変更されています。元のデータを保護しました');}
  attempted=true;ui.storage.setItem(EXPLORATION_NOTE_KEY,expected);
  if(ui.storage.getItem(EXPLORATION_NOTE_KEY)!==expected)return {ok:false,code:'WRITE_UNKNOWN',reason:'保存を確認できませんでした'};
  ui.notes=next;ui.emptyNotesRaw=null;return {ok:true,note};
 }catch{return attempted?{ok:false,code:'WRITE_UNKNOWN',reason:'保存状態を確認できませんでした'}:fail('READ_FAILED','保存領域を読み取れません');}
}
export function deleteNote(ui,id){if(!ui.canSave||!ui.storage)return false;const oldList=ui.notes;const matches=oldList.filter(n=>n.id===id);if(matches.length!==1)return false;const next=oldList.filter(n=>n.id!==id);try{const old=ui.storage.getItem(EXPLORATION_NOTE_KEY);if(old!==JSON.stringify(oldList)){ui.canSave=false;return false;}const nextRaw=JSON.stringify(next);ui.storage.setItem(EXPLORATION_NOTE_KEY,nextRaw);if(ui.storage.getItem(EXPLORATION_NOTE_KEY)!==nextRaw)return false;ui.notes=next;ui.emptyNotesRaw=next.length===0?nextRaw:null;return true}catch{return false}}

/** Explicit revision: old text and identity are retained, including the
 * original record link and any continuation chain. No silent migration. */
export function editNote(ui,id,text){
 if(!ui?.canSave||!ui.storage)return {ok:false,reason:"保存領域が利用できません"};
 const index=ui.notes.findIndex(n=>n?.id===id);
 if(index<0||ui.notes.filter(n=>n?.id===id).length!==1)return {ok:false,reason:"修正対象のメモを一意に確認できません。別の記録を変更しません"};
 const nextText=String(text??"").trim();
 if(!nextText||nextText.length>500)return {ok:false,reason:"1〜500文字で入力してください"};
 const current=ui.notes[index];
 if(nextText===current.text)return {ok:false,reason:"文章が変更されていません"};
 const revisions=Array.isArray(current.revisions)?current.revisions:[];
 if(revisions.length>=50)return {ok:false,reason:"修正履歴が上限です。古い文章を自動削除しません"};
 const now=new Date().toISOString();
 const revised={...current,text:nextText,updatedAt:now,
  revisions:[...revisions,{text:current.text,editedAt:now}]};
 const next=ui.notes.map((note,i)=>i===index?revised:note);
 const original=JSON.stringify(ui.notes),expected=JSON.stringify(next);
 try{
  if(ui.storage.getItem(EXPLORATION_NOTE_KEY)!==original){
   ui.canSave=false;
   return {ok:false,reason:"ほかの画面でメモが変更されています。以前の内容は保護しました"};
  }
  ui.storage.setItem(EXPLORATION_NOTE_KEY,expected);
  if(ui.storage.getItem(EXPLORATION_NOTE_KEY)!==expected)
   return {ok:false,reason:"修正内容の保存を確認できませんでした"};
  ui.notes=next;
  return {ok:true,note:revised};
 }catch{return {ok:false,reason:"修正内容を保存できませんでした。以前の内容は変更していません"}}
}
