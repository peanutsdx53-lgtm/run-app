// Selection controls update the existing optional draft note, not persistent storage.
// Never rewrite free text or ambiguous legacy lines. Only a single exact canonical line is editable by selectors.
export function readNoteSelection(note,prefix,decode,encode,legacyPrefixes=[]){
 const lines=String(note??'').split('\n');
 const prefixes=[prefix,...legacyPrefixes];
 const matches=lines.map((line,index)=>({line,index,matchedPrefix:prefixes.find(k=>line.trimStart().startsWith(k))})).filter(x=>x.matchedPrefix);
 if(!matches.length)return {items:[],index:-1,blocked:false,lines};
 if(matches.length!==1)return {items:[],index:-1,blocked:true,lines};
 const {line,index,matchedPrefix}=matches[0],items=line.startsWith(matchedPrefix)?decode(line.slice(matchedPrefix.length)):null;
 return items?.length&&matchedPrefix+encode(items)===line?{items,index,blocked:false,lines}:{items:[],index:-1,blocked:true,lines};
}
export function replaceNoteSelection(note,prefix,decode,encode,items,max=500,legacyPrefixes=[]){
 const old=String(note??''),r=readNoteSelection(old,prefix,decode,encode,legacyPrefixes);
 if(r.blocked)return {ok:false,reason:'以前の選択内容をメモで確認・編集してください。文章は変更していません。'};
 const line=items.length?prefix+encode(items):'';
 let next=old;
 if(r.index>=0){if(line)r.lines[r.index]=line;else r.lines.splice(r.index,1);next=r.lines.join('\n');}
 else if(line)next=old?old+'\n'+line:line;
 if(next.length>max)return {ok:false,reason:'メモが500文字を超えるため変更できません。文章は変更していません。'};
 return {ok:true,value:next};
}

/** Display-only separation for a canonical trailing generated line. Preserve all raw text otherwise. */
export function noteEditorModel(note,selection,max=500){
 const raw=String(note??'');
 if(selection.blocked||selection.index<0||selection.index!==selection.lines.length-1)return {value:raw,managed:false,line:'',items:[],maxLength:max};
 const line=selection.lines[selection.index],value=selection.lines.slice(0,-1).join('\n');
 return {value,managed:true,line,items:selection.items,maxLength:Math.max(0,max-line.length-1)};
}
/** Only an explicit edit of the visible user text may change that text. Never modify the managed line. */
export function editNoteEditorText(note,selection,value,max=500){
 const m=noteEditorModel(note,selection,max),text=String(value??'');
 if(text===m.value)return {ok:true,value:String(note??'')};
 const next=m.managed?(text?text+'\n'+m.line:m.line):text;
 return next.length<=max?{ok:true,value:next}:{ok:false,value:String(note??'')};
}
