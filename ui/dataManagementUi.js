// Settings: user-directed backup, review, restore, and deletion controls.
import {DATA_KEYS,BACKUP_NOTICE} from "./dataManagement.js";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&quot;"}[c]));
// Keep the full 10-key backup contract aligned with the labels shown before restore.
export const fieldTitles=Object.freeze({
 [DATA_KEYS[0]]:"手入力の運動記録",
 [DATA_KEYS[1]]:"休養日の記録",
 [DATA_KEYS[2]]:"日々の体調・睡眠",
 [DATA_KEYS[3]]:"保存コース",
 [DATA_KEYS[4]]:"コンディションの振り返り",
 [DATA_KEYS[5]]:"探究メモ",
 [DATA_KEYS[6]]:"確認事項",
 [DATA_KEYS[7]]:"ホームの表示設定",
 [DATA_KEYS[8]]:"プロフィール",
 [DATA_KEYS[9]]:"表示設定",
 [DATA_KEYS[10]]:"週間予定"
});
export function makeDataUi(){return {includeGps:false,includeGpsReflections:false,privateRestoreAgree:false,pendingText:"",preview:null,safetyCopy:false,deleteWord:"",deleteAgreed:false,notice:"",busy:false,orphanBlocked:false,orphanConsent:false};}
function summary(counts,gpsCount,annotationCount=0){
 const pieces=DATA_KEYS.map(k=>({name:fieldTitles[k],count:counts?.[k]||0})).filter(x=>x.count>0);
 if(gpsCount>0)pieces.push({name:"GPS記録・結果",count:gpsCount});
 if(annotationCount>0)pieces.push({name:"本人の補助回答・後日追記",count:annotationCount});
 return pieces.length?'<ul class="dm-summary">'+pieces.map(x=>'<li><span>'+esc(x.name)+'</span><strong>'+x.count+'件</strong></li>').join('')+'</ul>':
  '<p class="dm-help">対象の記録がない場合でも、保存されている設定を含むファイルを作成できます。</p>';
}
export function renderDataBackup(ui){
 const count=ui.preview?.parsed?.counts,gps=ui.preview?.parsed?.gpsCount||0,annotations=ui.preview?.annotationCount||0;
 const ready=!!ui.preview?.ok;
 const present=!!ui.preview?.hasExisting;
 const canRestore=ready&&(!present||ui.safetyCopy)&&(!ui.preview?.privateV3||ui.privateRestoreAgree);
 return '<div class="dm-stack" data-dm-ui>'
  +'<div class="dm-section"><h3>バックアップを作成</h3>'
  +'<p class="dm-lead">運動記録などをJSONファイルに保存します。外部へ自動送信されません。</p>'
  +'<p class="dm-lead">記録はこの端末に保存され、他の端末と自動同期しません。機種変更や端末の保存領域の消去に備え、必要な記録を別の場所にバックアップしてください。</p>'
  +'<p class="dm-warning dm-critical"><strong>個人情報を含み、暗号化されません。</strong> 第三者と共有せず、安全な場所に保管してください。</p>'
  +'<label class="dm-choice"><input type="checkbox" data-dm-include-gps '+(ui.includeGps?'checked':'')+'><span>GPS記録・走行経路も含める</span></label>'
  +'<p class="dm-gps-notice">GPSを含めると自宅周辺の経路などの位置情報も保存されます。</p>'
  +'<label class="dm-choice"><input type="checkbox" data-dm-include-private '+(ui.includeGpsReflections?'checked ':'')+(ui.includeGps?'':'disabled ')+'><span>GPS走行後の自由記述も含める（初期OFF・別途明示選択）</span></label>'
  +'<p class="dm-gps-notice">現在の本文と本文を含まない改訂履歴を未暗号化v3形式で保存します。第三者と共有しないでください。</p>'
  +'<button class="dm-btn dm-primary" type="button" data-dm-export '+(ui.busy?'disabled':'')+'>バックアップファイルを保存</button>'
  +'<details class="dm-details"><summary>保存対象・対象外</summary><div class="dm-details-body">'
  +'<p>保存対象：運動記録、週間予定、体調、保存コース、メモ、プロフィール、表示設定、任意回答・後日追記。</p>'
  +'<p>GPS由来の走行に結び付いた補助回答は、GPSを含めると選んだ場合だけ含まれます。学習教材の「学習済み」チェックは含まれません。</p>'
  +'<p>'+esc(BACKUP_NOTICE)+'</p>'
  +'</div></details>'
  +'</div>'
  +(ui.orphanBlocked?'<div class="dm-section dm-orphan-choice" role="group" aria-label="親のない補助回答の隔離">'+
   '<p class="dm-warning">親のない補助回答の通常復元は拒否しました。本人が明示的に選んだ場合のみ、復元できない読み取り専用の隔離ファイルを作れます。未暗号化です。元記録は変更しません。</p>'+
   '<label class="dm-choice"><input type="checkbox" data-dm-orphan-consent '+(ui.orphanConsent?'checked':'')+'><span>隔離ファイルを保存する（走行記録には復元しない）</span></label>'+
   '<button class="dm-btn" data-dm-isolate type="button" '+(ui.orphanConsent&&!ui.busy?'':'disabled')+'>隔離ファイルを保存する</button></div>':'')
  +'<div class="dm-section"><h3>バックアップを復元</h3>'
  +'<p class="dm-lead">JSONファイルを選択して内容を確認します。</p>'
  +'<p class="dm-warning dm-critical">復元前に現在の記録をバックアップしてください。GPSを含む復元では、失敗時に一部だけ復元される場合があります。</p>'
  +'<details class="dm-details"><summary>復元の詳細と注意点</summary><div class="dm-details-body">'
  +'<p>形式と記録の内容を検証し、既存の記録を上書きせずに追加します。内容が競合した場合は復元を中止します。</p>'
  +'<p>復元・保存・削除の前に、古いバージョンのアプリを開いた別タブを閉じてください。Web Locksを使わない画面や外部からの同時書込みは防止できません。</p>'
  +'<p>GPSを含む場合は複数の保存先に順番に追加します。失敗時は既存の記録と追加済みの記録を確認してください。</p>'
  +'</div></details>'
  +'<label class="dm-file"><strong>ファイルを選択</strong><input type="file" data-dm-file accept=".json,application/json" '+(ui.busy?'disabled':'')+'></label>'
  +(ui.preview?.ok?'<div class="dm-preview"><strong>読み込む内容</strong>'+summary(count,gps,annotations)
    +(present?'<label class="dm-choice"><input type="checkbox" data-dm-safety '+(ui.safetyCopy?'checked':'')+'><span>現在のデータを別のファイルに保存し、保存先を確認しました。</span></label>':'')
    +(ui.preview.privateV3?'<p class="dm-warning">GPS自由記述：現在本文'+esc(ui.preview.privateNoteCount)+'件、改訂履歴'+esc(ui.preview.privateEventCount)+'件。別の保存領域は一括復元ではなく、途中で失敗すると部分復元の可能性があります。</p><label class="dm-choice"><input type="checkbox" data-dm-private-restore-agree '+(ui.privateRestoreAgree?'checked':'')+'><span>GPS記録と本人の自由記述の復元を別途確認しました。</span></label>':'')
    +'<button class="dm-btn dm-primary" type="button" data-dm-restore '+(canRestore&&!ui.busy?'':'disabled')+'>内容を確認して復元する</button></div>':'')
  +'</div>'
  
  +(ui.notice?'<p class="dm-status" role="status">'+esc(ui.notice)+'</p>':'')
  +'</div>';
}
export function renderDataDelete(ui,language='ja'){
 const en=language==='en',word=en?'DELETE':'削除';
 return '<div class="dm-stack" data-dm-delete>'
  +'<p class="dm-lead">この端末の記録と設定を削除します。</p>'
  +'<p class="dm-warning dm-critical"><strong>削除後は元に戻せません。</strong> 必要な記録は先にバックアップしてください。</p>'
  +'<p class="dm-lead">'+(en?'Close all other tabs and older versions before deleting.':'削除前にほかのタブや旧版のアプリを閉じてください。')+'</p>'
  +'<details class="dm-details"><summary>削除する情報・削除されない情報</summary><div class="dm-details-body">'
  +'<p>削除対象：週間予定、補助回答・後日追記、プロフィール、学習済みチェック、利用開始時の確認記録など、本アプリが端末に保存したデータ。</p>'
  +'<p>削除されないもの：ダウンロード済みのJSONファイルやPDF、ブラウザのキャッシュ、他のWebサイトの情報。</p>'
  +'</div></details>'
    +'<label class="dm-choice"><input type="checkbox" data-dm-delete-agree '+(ui.deleteAgreed?'checked':'')+'><span>削除する内容と、復元できないことを確認しました。</span></label>'
  +'<label class="dm-confirm">'+(en?'Enter DELETE':'「削除」を入力')+'<input type="text" data-dm-delete-word maxlength="'+word.length+'" autocomplete="off" value="'+esc(ui.deleteWord)+'" placeholder="'+word+'"></label>'
  +'<button class="dm-btn dm-danger" type="button" data-dm-delete-confirm '+(ui.deleteAgreed&&ui.deleteWord===word&&!ui.busy?'':'disabled')+'>端末内の記録と設定を削除</button>'
  +(ui.notice?'<p class="dm-status" role="status">'+esc(ui.notice)+'</p>':'')
  +'</div>';
}
