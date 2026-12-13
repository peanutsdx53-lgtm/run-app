import {renderDataBackup,renderDataDelete,makeDataUi} from "./dataManagementUi.js?v=20261202.2";
import {validDisplayPreferences,normalizeDisplayPreferences} from './dataManagement.js';
// Local-only opt-in display preferences. Legal consent is handled separately.
export const PROFILE_KEY='running-app-v2-user-profile-v1';
export const DISPLAY_KEY='running-app-v2-display-preferences-v1';
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const purposeOptions=Object.freeze([['','選択しない'],['health','健康のため'],['record','ランニングの記録'],['learn','身体への理解・探究'],['other','その他']]);
const ageOptions=Object.freeze([['','回答しない'],['under18','18歳未満'],['18-29','18〜29歳'],['30-39','30〜39歳'],['40-49','40〜49歳'],['50-59','50〜59歳'],['60plus','60歳以上']]);
const within=(value,min,max)=>{const n=Number(value);return value!==''&&Number.isFinite(n)&&n>=min&&n<=max?n:null};
function parse(storage,key){try{const v=JSON.parse(storage?.getItem(key)||'null');return v&&typeof v==='object'&&!Array.isArray(v)?v:null}catch{return null}}
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const validProfile=x=>plain(x)&&Object.keys(x).every(k=>['nickname','purpose','heightCm','weightKg','ageBand'].includes(k))&&
 typeof x.nickname==='string'&&x.nickname.length<=40&&purposeOptions.some(([v])=>v===x.purpose)&&
 [x.heightCm,x.weightKg].every((v,i)=>v===null||typeof v==='number'&&Number.isFinite(v)&&v>=(i===0?80:15)&&v<=(i===0?250:400))&&
 ageOptions.some(([v])=>v===x.ageBand);
const validDisplay=validDisplayPreferences;
// Best-effort compare-and-save. localStorage does not offer atomic cross-tab CAS.
const saveVerified=(storage,key,data,valid,expectedRaw)=>{
 try{
  if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw Error('unavailable');
  const previous=storage.getItem(key);
  if(expectedRaw!==undefined&&previous!==expectedRaw)
   return {ok:false,message:'別の画面で設定が変更されています。再読込してから保存してください。'};
  if(previous!==null){
   let stored;try{stored=JSON.parse(previous);}catch{return {ok:false,message:'保存済みの設定が破損しています。元のデータを保護しました。'};}
   if(!valid(stored))return {ok:false,message:'保存済みの設定形式を確認できません。元のデータを保護しました。'};
  }
  if(storage.getItem(key)!==previous)
   return {ok:false,message:'保存中に別の変更がありました。元の情報は上書きしていません。'};
  const next=JSON.stringify(data);
  storage.setItem(key,next);
  if(storage.getItem(key)!==next)
   return {ok:false,message:'保存した内容を確認できませんでした。再読込してください。'};
  return {ok:true,raw:next};
 }catch{return {ok:false,message:'保存領域に書き込めませんでした。以前の内容を再確認してください。'};}
};
export function loadProfile(storage,legacy={}){
 const saved=parse(storage,PROFILE_KEY)||{};
 const nickname=String(saved.nickname??legacy.nickname??'').slice(0,40);
 const purpose=purposeOptions.some(x=>x[0]===saved.purpose)?saved.purpose:(purposeOptions.some(x=>x[0]===legacy.purpose)?legacy.purpose:'');
 return {nickname,purpose,heightCm:within(saved.heightCm??'',80,250),weightKg:within(saved.weightKg??'',15,400),ageBand:ageOptions.some(x=>x[0]===saved.ageBand)?saved.ageBand:'',};
}
export function saveProfile(storage,raw,expectedRaw=undefined){
 const nickname=String(raw.nickname??'').trim();
 if(nickname.length>40)return {ok:false,message:'表示名は40文字以内にしてください。'};
 const height=String(raw.heightCm??'').trim(),weight=String(raw.weightKg??'').trim();
 if(height!==''&&within(height,80,250)===null)return {ok:false,message:'身長は80〜250cmの範囲で入力してください。'};
 if(weight!==''&&within(weight,15,400)===null)return {ok:false,message:'体重は15〜400kgの範囲で入力してください。'};
 const profile={nickname,purpose:purposeOptions.some(x=>x[0]===raw.purpose)?raw.purpose:'',heightCm:height===''?null:Number(height),weightKg:weight===''?null:Number(weight),ageBand:ageOptions.some(x=>x[0]===raw.ageBand)?raw.ageBand:''};
 const result=saveVerified(storage,PROFILE_KEY,profile,validProfile,expectedRaw);
 return result.ok?{...result,value:profile}:result;
}
// Pair the visible values with exactly the raw snapshot they came from. A failed
// read is not equivalent to an empty store and may not authorize a later write.
export function readDisplaySnapshot(storage){
 let raw;try{if(!storage||typeof storage.getItem!=='function')throw Error('unavailable');raw=storage.getItem(DISPLAY_KEY);}
 catch{return {raw:undefined,value:normalizeDisplayPreferences()};}
 let stored;try{stored=JSON.parse(raw??'null')}catch{stored=null}
 return {raw,value:normalizeDisplayPreferences(validDisplay(stored)?stored:{})};
}
export function loadDisplay(storage){return readDisplaySnapshot(storage).value;}
export function saveDisplay(storage,settings,expectedRaw=undefined){
 const snapshot=readDisplaySnapshot(storage);
 if(snapshot.raw===undefined)return {ok:false,message:'保存領域に書き込めませんでした。以前の内容を再確認してください。'};
 if(expectedRaw!==undefined&&expectedRaw!==snapshot.raw)return {ok:false,message:'別の画面で設定が変更されています。再読込してから保存してください。'};
 // Legacy callers that omit theme cannot accidentally reset a stored light choice.
 const requested={...settings,theme:settings.theme===undefined?snapshot.value.theme:settings.theme};
 if(!validDisplay(requested))return {ok:false,message:'表示設定の値が正しくありません。'};
 const data=normalizeDisplayPreferences(requested);
 const result=saveVerified(storage,DISPLAY_KEY,data,validDisplay,snapshot.raw);
 return result.ok?{...result,value:data}:result;
}
const preferenceValues=Object.freeze({textSize:['standard','large'],motion:['system','reduce'],language:['ja','en'],theme:['dark','light']});
export function changeDisplayPreference(storage,current,expectedRaw,key,value){
 if(expectedRaw===undefined)return {ok:false,message:'保存領域に書き込めませんでした。以前の内容を再確認してください。'};
 if(!Object.hasOwn(preferenceValues,key)||!preferenceValues[key].includes(value))return {ok:false,message:'表示設定の値が正しくありません。'};
 return saveDisplay(storage,{...current,[key]:value},expectedRaw);
}
export function applyDisplay(settings,root){
 if(!root)return;
 root.classList.toggle('rl-text-large',settings.textSize==='large');root.classList.toggle('rl-reduce-motion',settings.motion==='reduce');root.lang=settings.language==='en'?'en':'ja';
 const theme=settings.theme==='light'?'light':'dark';
 root.setAttribute('data-app-theme',theme);
 const meta=root.ownerDocument?.querySelector('meta[name="theme-color"]');
 if(meta)meta.content=theme==='light'?'#f7f8f4':'#061725';
}
const choice=(options,selected)=>options.map(([value,label])=>`<option value="${escape(value)}" ${selected===value?'selected':''}>${escape(label)}</option>`).join('');
const iconPaths={appearance:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',language:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18"/>', 'text-size':'<path d="M3 19 9 5l6 14M5 14h8m3 5 3-7 3 7m-5-2h4"/>',motion:'<path d="M3 7h13m-9 5h14M3 17h13"/><circle cx="17" cy="7" r="2"/><circle cx="6" cy="12" r="2"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',location:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',backup:'<path d="M4 7h16v14H4zM3 3h18v4H3zM9 12h6m-3 0v5m-2-2 2 2 2-2"/>',legal:'<path d="M12 3 4 6v6c0 4 4 7 8 9 4-2 8-5 8-9V6l-8-3Z"/><path d="m8 12 3 3 5-6"/>',delete:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',install:'<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M12 7v7m-3-3 3 3 3-3m-4 4h2"/>',guide:'<path d="M3 4h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6v15h-6a3 3 0 0 0-3 2 3 3 0 0 0-3-2H3zM12 7v14"/>',about:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>'};
const icon=id=>`<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[id]||''}</svg>`;
const item=(id,symbol,title,desc,body,{hint='',open=false}={})=>`<details class="s2-item" data-settings-item="${id}" ${open?'open':''}><summary><span class="s2-item-icon" aria-hidden="true">${icon(id)}</span><span class="s2-item-copy"><strong>${title}</strong><small>${desc}</small></span>${hint?`<em class="s2-indicator">${hint}</em>`:''}<span class="s2-chevron" aria-hidden="true">⌄</span></summary><div class="s2-item-content">${body}</div></details>`;
const preference=(id,symbol,title,desc,body)=>`<div class="s2-preference" data-preference="${id}"><div class="s2-pref-label"><span class="s2-item-icon">${icon(id)}</span><span class="s2-item-copy"><strong>${title}</strong><small>${desc}</small></span></div>${body}</div>`;
const group=(iconName,title,children)=>{const tones={'表示と言語':'aqua','利用者情報':'mint','記録と測定':'blue','データとプライバシー':'violet','アプリとヘルプ':'slate'};return `<section class="s2-panel" data-settings-tone="${tones[title]||'aqua'}"><header class="s2-panel-head"><h2>${title}</h2></header><div class="s2-rows">${children.join('')}</div></section>`;};
export function renderSettings({profile,display,notice='',dataUi}){
 const p=profile||loadProfile(null),d=display||loadDisplay(null),management=dataUi||makeDataUi();
 const textOptions=`<div class="s2-choice-row" role="group" aria-label="文字サイズ"><button type="button" data-settings-text="standard" aria-pressed="${d.textSize==='standard'}">標準</button><button type="button" data-settings-text="large" aria-pressed="${d.textSize==='large'}">大きめ</button></div>`;
 const motionOptions=`<div class="s2-choice-row" role="group" aria-label="画面の動き"><button type="button" data-settings-motion="system" aria-pressed="${d.motion==='system'}">端末に合わせる</button><button type="button" data-settings-motion="reduce" aria-pressed="${d.motion==='reduce'}">動きを抑える</button></div>`;
 const languageOptions=`<div class="s2-choice-row" role="group" aria-label="表示言語 / Display language"><button type="button" data-settings-language="ja" aria-pressed="${d.language!=='en'}">日本語</button><button type="button" data-settings-language="en" aria-pressed="${d.language==='en'}">English</button></div>`;
 const compactPurposes={'':'No selection',health:'For health',record:'Run records',learn:'Explore my body',other:'Other'};
 const purposeChoices=choice(d.language==='en'?purposeOptions.map(([key])=>[key,compactPurposes[key]]):purposeOptions,p.purpose);
 const ages=d.language==='en'?ageOptions.map(([key,label])=>[key,key===''?'No answer':label]):ageOptions;
 const profileForm=`<div class="s3-profile-intro"><p>入力した項目は端末内に保存します。<br>自動送信はありません。</p></div>
 <form data-settings-profile-form class="s3-profile-form">
 <div class="s3-field s3-full"><label for="s3-nickname">表示名</label><input id="s3-nickname" name="nickname" maxlength="40" autocomplete="nickname" value="${escape(p.nickname)}" placeholder="例：ランナー / 未入力でもOK"></div>
 <div class="s3-field s3-full s4-purpose-field"><label for="s4-purpose">走る目的</label><select id="s4-purpose" name="purpose">${purposeChoices}</select><p class="s4-purpose-help">選択肢は必要なときだけ表示します。</p></div>
 <div class="s3-profile-metrics"><div class="s3-field"><label for="s3-height">身長</label><div class="s3-measure"><input id="s3-height" name="heightCm" type="number" inputmode="decimal" min="80" max="250" step="0.1" value="${p.heightCm??''}" placeholder="未入力"><span aria-hidden="true">cm</span></div></div><div class="s3-field"><label for="s3-weight">体重</label><div class="s3-measure"><input id="s3-weight" name="weightKg" type="number" inputmode="decimal" min="15" max="400" step="0.1" value="${p.weightKg??''}" placeholder="未入力"><span aria-hidden="true">kg</span></div></div></div>
 <div class="s3-field s3-full"><label for="s3-age">年齢帯</label><select id="s3-age" name="ageBand">${choice(ages,p.ageBand)}</select></div>
 <div class="s3-profile-action"><button class="s2-save s3-save-primary" type="submit"><span aria-hidden="true">✓</span> プロフィールを保存</button><p>登録した情報は、後から設定画面で変更できます。</p></div>
 </form>`;
 const groups=[
  group('◈','表示と言語',[
   preference('appearance','☾','外観','ダーク・ライトを切り替える',`<div class="s2-choice-row" role="group" aria-label="外観"><button type="button" data-settings-theme="dark" aria-pressed="${d.theme!=='light'}"><span aria-hidden="true">☾ </span>ダーク</button><button type="button" data-settings-theme="light" aria-pressed="${d.theme==='light'}"><span aria-hidden="true">☀ </span>ライト</button></div>`),
   preference('language','あ','表示言語','日本語・English',languageOptions),
   preference('text-size','文','文字サイズ','読みやすい大きさに調整',textOptions),
   preference('motion','◌','画面の動き','端末の設定を尊重',motionOptions)
  ]),
  group('♧','利用者情報',[
   item('profile','♙','プロフィール','身長・体重・走る目的など',profileForm,{hint:'任意'})
  ]),
  group('◉','記録と測定',[
   item('location','◎','位置情報','GPS測定は今回の公開版では利用できません',`<p>今回の公開版ではGPSによる新規測定を停止しており、位置情報の許可は必要ありません。</p>`)
  ]),
  group('▤','データとプライバシー',[
   item('backup','▣','バックアップ・復元','記録と設定をファイルで管理',renderDataBackup(management)),
   item('legal','§','利用規約・プライバシー','利用条件と情報の取扱い',`<div class="s2-choice-row"><button type="button" class="s2-inline-btn" data-legal-open="terms">利用規約を読む</button><button type="button" class="s2-inline-btn" data-legal-open="privacy">プライバシーポリシーを読む</button></div><p>文書の閲覧だけで同意済みになることはありません。</p>`,{hint:'全文を確認'}),
   item('delete','×','データの削除','端末内の記録を削除',renderDataDelete(management,d.language),{hint:'確認が必要'})
  ]),
  group('ⓘ','アプリとヘルプ',[
   item('install','⇩','アプリをインストール','ホーム画面やPCに追加',`<button type="button" class="s2-inline-btn" data-install-app>インストール方法を見る →</button>`),
   item('guide','?','初回ガイド','使い始めの案内を再確認',`<button type="button" class="s2-inline-btn" data-onboard-open>初回ガイドを開く →</button>`),
   item('about','ⓘ','このアプリについて','アプリの現在の状態',`<p>手入力した走行記録を端末に保存できます。保存済みのGPS記録も確認できます。身体部位別の参考値は医学的な診断や傷害の予測を示すものではありません。</p>`)
  ])
 ];
 return `<div class="s2-page" data-settings-v2><header class="s2-heading"><div class="s2-heading-main"><h1>設定</h1></div><details class="rl-screen-help"><summary aria-label="設定画面の使い方">？</summary><p>表示・利用者情報・記録・バックアップとプライバシーを管理します。保存と削除の操作はそれぞれの項目で確認できます。体重は任意登録です。今回の公開版ではGPSによる新規測定を行いません。</p></details></header>${notice?`<p class="s2-notice" role="status">${escape(notice)}</p>`:''}<div class="s2-grid"><div class="s2-column">${groups.slice(0,3).join('')}</div><div class="s2-column">${groups.slice(3).join('')}</div></div><p class="s2-footer">${d.language==='en'?'English':'日本語版'} · 設定はこの端末に保存されます</p></div>`;
}
