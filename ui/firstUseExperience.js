// Initial setup and optional detailed guide.
import {BODY_REGION_VIEWS} from "../assets/bodyRegionVisuals.js";
import {LEGAL_VERSION,legalDocumentMarkup,escapeLegalHtml} from "./legalDocuments.js";
import {englishLegalDocumentMarkup,englishLegalParity} from "./englishLegalDocuments.js?v=20261203.2";

export const FIRST_USE_STEPS=Object.freeze(["表示言語","利用規約・プライバシー","記録と振り返り","記録する","結果を確認する","履歴と体調","情報を調べる・共有する","プロフィール"]);
const h=escapeLegalHtml;
const panel=(heading,body)=>'<section class="fu-panel"><h3>'+heading+'</h3>'+body+'</section>';
const shortCard=(number,heading,description)=>'<div class="fu-number-card"><span>'+number+'</span><div><strong>'+heading+'</strong><p>'+description+'</p></div></div>';
const shell=(title,lead,body,kicker)=>'<header class="fu-screen-title">'+(kicker?'<span class="fu-eyebrow">'+kicker+'</span>':'')+'<h1 id="onboard-title">'+title+'</h1>'+(lead?'<p>'+lead+'</p>':'')+'</header>'+body;

const localized=(state,ja,en)=>state.language==='en'?en:ja;
const notice=()=>'<section class="fu-panel fu-publication" data-onboard-localized aria-label="本アプリについて / About this application">'
 +'<div lang="ja"><h3>本アプリについて</h3><p>本アプリは、卒業研究の成果物の評価を目的として、期間を限定して公開しています。</p><p data-gps-publication-notice>GPS測定は卒業研究の評価対象外の拡張機能のため、今回の公開版では新規測定を停止しています。走行記録は手入力をご利用ください。</p><p>公開期間の終了後は利用できなくなる場合があります。必要な記録は設定からバックアップできます。</p></div>'
 +'<div lang="en"><h3>About this application</h3><p>This web application is made available for a limited period to support the evaluation of a graduation research project.</p><p data-gps-publication-notice>GPS measurement is an extension outside the scope of the graduation research evaluation. New GPS measurements are disabled in this release. Please use manual entry to record your runs.</p><p>It may no longer be available after the publication period ends. You can back up your records in Settings.</p></div></section>';
function language(state){
  const en=state.language==='en';
  return shell("表示言語","",
    notice()+'<div class="fu-language-list" aria-label="表示言語">'
    +'<button type="button" data-onboard-language="ja" class="fu-language-option '+(!en?'fu-chosen':'')+'" aria-pressed="'+String(!en)+'"><span class="fu-language-mark" aria-hidden="true">あ</span><div><strong>日本語</strong></div><span class="fu-language-status">'+(!en?'✓ 使用中':'選択する')+'</span></button>'
    +'<button type="button" data-onboard-language="en" lang="en" class="fu-language-option '+(en?'fu-chosen':'')+'" aria-pressed="'+String(en)+'"><span class="fu-language-mark" aria-hidden="true">A</span><div><strong>English</strong></div><span class="fu-language-status">'+(en?'✓ Selected':'Select')+'</span></button>'
    +'</div>','');
}
function legal(state){
  return shell("利用規約とプライバシー","利用を開始する前に、利用条件と個人情報の取扱いを確認してください。",
    '<div class="fu-doc-links">'
    +'<button type="button" data-onboard-document="terms" class="fu-doc-link"><span class="fu-doc-symbol">§</span><span><strong>利用規約</strong><small>運動時の注意、測定結果、記録の保存と共有、運営者の責任</small></span><span class="fu-doc-chevron">全文を読む ›</span></button>'
    +'<button type="button" data-onboard-document="privacy" class="fu-doc-link"><span class="fu-doc-symbol">◇</span><span><strong>プライバシーポリシー</strong><small>保存する情報、GPS、外部サービスへの通信、削除と請求</small></span><span class="fu-doc-chevron">全文を読む ›</span></button>'
    +'</div>'
    +'<div class="fu-legal-checks"><label><input type="checkbox" data-onboard-terms '+(state.termsAccepted?'checked':'')+'> <span>利用規約を読み、内容に同意します。</span></label>'
    +'<label><input type="checkbox" data-onboard-privacy '+(state.privacyConfirmed?'checked':'')+'> <span>プライバシーポリシーを読み、内容を確認しました。</span></label></div>'
    +(state.error?'<p class="fu-error" role="alert">'+h(state.error)+'</p>':'')
    +'<p class="fu-muted">今回の公開版ではGPSによる新規測定を行いません。</p>','');
}
function intro(){
  return shell("記録と振り返り","運動の記録と日々の体調を保存し、運動の経過を確認できます。",
    '<div class="fu-intro-cards">'+shortCard("01","手入力で記録する","本人の走行情報と感じたことを記録します。")
    +shortCard("02","結果を確認する","記録・主観・文献参考値の意味と限界を区別して確かめます。")
    +shortCard("03","過去と比較する","保存した過去の走行と、同じ意味・方法で比較できる情報だけを見比べます。")
    +shortCard("04","任意で気づきを書く","気づいたことや次に確かめたい問いを、自分の言葉で必要なときだけ残します。")+'</div>'
    +panel("利用の流れ",'<p>ホーム画面から手入力を始め、結果・過去比較を必要に応じて確認し、任意で気づきや問いを書き残せます。毎回すべての操作を行う必要はありません。</p>'),"初回ガイド 1 / 5");
}
function recording(){
  return shell("運動を記録する","今回の公開版では、運動を手入力で記録します。",
    '<div class="fu-two-col">'
    +panel("GPSで測定",'<div class="fu-icon-graphic">⌖</div><p>GPS測定は卒業研究の評価対象外の拡張機能のため、今回の公開版では新規測定を停止しています。走行記録は手入力をご利用ください。</p>')
    +panel("手入力で記録",'<div class="fu-icon-graphic">✎</div><p>運動の種類、距離、時間、コース等を入力できます。位置情報の使用は必要ありません。</p>')
    +'</div>'+panel("運動前後の疲労感",'<p>運動前と運動後の疲労感を、それぞれ0〜10の数値で入力できます。入力は任意です。</p>')
    +'<p class="fu-muted">手入力での記録に位置情報の許可は必要ありません。</p>',"初回ガイド 2 / 5");
}
function results(){
  const maps=BODY_REGION_VIEWS.map(function(view){
    return '<div class="fu-body-map"><svg viewBox="70 10 160 430" role="img" aria-label="'+h(view.title)+'の人体図"><g fill="#c2dee4" stroke="#416f7d" stroke-width="0.45">'+view.silhouette+'</g></svg><strong>'+h(view.title)+'</strong></div>';
  }).join('');
  return shell("結果を確認する","保存した運動記録から、距離、時間、運動の結果及び参考値を確認できます。",
    '<div class="fu-body-maps">'+maps+'</div>'
    +panel("身体部位別の参考値",'<p>人体図から対象の部位を選び、表示された参考値の説明を確認できます。数値は医学的な診断や傷害の予測を示すものではありません。</p>')
    +'<p class="fu-muted">参考値には計算上の前提や適用範囲があります。数値のみで身体の状態や運動の安全性を判断しないでください。</p>',"初回ガイド 3 / 5");
}
function history(){
  return shell("履歴と体調を確認する","保存した記録を日付ごとに確認し、運動の経過を振り返ることができます。",
    '<div class="fu-two-col">'+panel("運動履歴",shortCard("01","日付から選ぶ","保存済みの運動記録を日付や種類で確認します。")
    +shortCard("02","結果を開く","選択した記録の詳細と結果を確認します。"))
    +panel("日々の体調",shortCard("01","体調を記録","日々の調子や睡眠等を記録できます。")
    +shortCard("02","変化を確認","保存した情報を日付に沿って確認します。"))+'</div>'
    +'<p class="fu-muted">記録のない日や入力しなかった項目は、測定結果があるものとして補完されません。</p>',"初回ガイド 4 / 5");
}
function relationGuide(state){
 const t=(ja,en)=>localized(state,ja,en),lang=state.language==='en'?'en':'ja';
 const items=[
  [t('走行記録を選ぶ','Choose a saved run'),t('保存直後は今回の記録が選ばれます。選択は変更・解除できます。','After saving, the current run is selected. You can change or clear the selection.')],
  [t('関連する記事を開く','Open a related article'),t('目印のある記事を開くと、チェックマークに変わります。関連記事だけに絞ることもできます。','Opening a marked article changes its mark to a check. You can filter to related articles.')],
  [t('気づきを残す（任意）','Keep a note (optional)'),t('必要な記事だけ読み、「探究メモを書く」から自分の言葉を残せます。すべての記事を読む必要はありません。','Read the articles you need and use Write an exploration note to keep your own thoughts. You do not need to read every article.')]
 ];
 return '<section class="fu-panel fu-relation-guide" data-onboard-localized lang="'+lang+'"><h3>'+t('記録から探究へ','From recording to exploration')+'</h3><ol class="fu-guide-flow">'+items.map(([title,desc])=>'<li><strong>'+title+'</strong><p>'+desc+'</p></li>').join('')+'</ol><p class="fu-guide-boundary">'+t('チェックは記事を開いたことを示すだけで、理解度・原因・危険性を示しません。未閲覧の関連記事がなくなると探究ナビの目印は消えます。閲覧の目印はページの新規起動でリセットされますが、保存済み記録やメモは残ります。','A check only indicates that an article was opened, not understanding, cause or risk. The Explore navigation mark disappears when no related articles remain unopened. Marks reset on a new page session; saved records and notes remain.')+'</p></section>';
}
function explore(state){
  const guide=relationGuide(state)+'<section class="fu-panel" data-onboard-localized lang="'+(state.language==='en'?'en':'ja')+'"><h3>'+localized(state,'メモを残す（任意）','Write a note (optional)')+'</h3><p>'+localized(state,'自分の言葉で自由に記述できます。必要な場合は「文章のヒントを使う（任意）」を開き、保存前に内容を確認します。','Write in your own words. If helpful, open Use writing prompts (optional). Review the text before saving.')+'</p></section>';
  const reportGuide='<section class="fu-panel" data-onboard-localized lang="'+(state.language==='en'?'en':'ja')+'"><h3>'+localized(state,'記録ファイル','Record File')+'</h3><p>'+localized(state,'同じ走行の記録・疲労感・メモをまとめて読み返せます。ホーム・履歴・結果・探究の「記録ファイル」から開きます。','Revisit activity details, reported fatigue and notes for the same run. Open Record File from Home, History, Results or Explore.')+'</p></section>';
  if(!state.replay)return shell("探究","",guide+reportGuide,"");
  return shell("情報を確認・共有する","運動記録に関連する情報を調べたり、必要な内容を整理して共有したりできます。",
    guide+reportGuide+'<div class="fu-two-col">'+panel("関連情報を調べる",'<div class="fu-icon-graphic">✧</div><p>運動、身体、環境、疲労等の分野から情報を選び、記録と照らし合わせて確認できます。</p>')
    +panel("相談・共有",'<div class="fu-icon-graphic">▤</div><p>共有する項目を選択して、記録の内容を印刷又はPDFに保存できます。指導者等に提供する前に内容を確認してください。</p>')+'</div>'
    +panel("設定の変更",'<p>表示名、表示設定及び利用ガイドは、利用開始後も設定画面から確認できます。</p>'),"初回ガイド 5 / 5");
}
function profile(state){
  return shell("プロフィールの設定","利用目的や身体情報を必要に応じて登録できます。すべて任意で、後から設定できます。",
    '<div class="fu-profile-form">'
    +'<label>表示名（任意）<input data-onboard-nickname maxlength="40" autocomplete="nickname" placeholder="未入力でも利用できます" value="'+h(state.nickname)+'"></label>'
    +'<label>運動の目的（任意）<select data-onboard-purpose>'+[
      ["","選択しない"],["health","健康のため"],["record","ランニングの記録"],["learn","身体に関する理解"],["other","その他"]
    ].map(function(item){return '<option value="'+item[0]+'" '+(state.purpose===item[0]?'selected':'')+'>'+item[1]+'</option>';}).join('')+'</select></label>'
    +'<div class="fu-profile-pair"><label>身長（cm・任意）<input data-onboard-height type="number" inputmode="decimal" min="80" max="250" step="0.1" placeholder="未入力" value="'+h(state.heightCm)+'"></label>'
    +'<label>体重（kg・任意）<input data-onboard-weight type="number" inputmode="decimal" min="15" max="400" step="0.1" placeholder="未入力" value="'+h(state.weightKg)+'"></label></div>'
    +(state.error?'<p class="fu-error" role="alert">'+h(state.error)+'</p>':'')
    +'</div><p class="fu-muted">入力したプロフィールはこの端末に保存します。共有資料への掲載内容は共有時に確認できます。</p>',"任意プロフィール");
}
const pages=[language,legal,intro,recording,results,history,explore,profile];
const SETUP_STEPS=Object.freeze([0,1,2,6,7]);
const GUIDE_STEPS=Object.freeze([2,3,4,5,6]);
export function firstUseSequence(state){return state.reconsentOnly?[1]:state.replay?GUIDE_STEPS:SETUP_STEPS;}
export function adjacentFirstUseStep(state,offset){const seq=firstUseSequence(state);const i=seq.indexOf(state.step);return seq[Math.max(0,Math.min(seq.length-1,(i<0?0:i)+offset))];}
function compactIntro(){return shell("記録と振り返り","自分の走りを知る4つの操作",'<div class="fu-intro-cards fu-compact-guide">'+shortCard("01","手入力で記録する","距離・時間と走った感覚を残す。")+shortCard("02","結果を確認する","ペース・疲労感・文献参考値の意味を知る。")+shortCard("03","過去と比較する","同じ指標・方法で比較できる記録を見る。")+shortCard("04","任意で気づきを書く","気づきや次の疑問を残す。")+'</div><p class="fu-muted">比較や気づきの記入は任意です。詳しいガイドは設定から確認できます。</p>',"");}
export function renderFirstUse(state){
  const sequence=firstUseSequence(state);
  const step=sequence.includes(state.step)?state.step:sequence[0];
  const index=sequence.indexOf(step),total=sequence.length;
  const current=step===2&&!state.replay?compactIntro():pages[step](state);
  const canAdvance=step!==1 || (state.termsAccepted===true && state.privacyConfirmed===true);
  const final=step===7,guideEnd=state.replay&&step===6;
  const stepName=id=>id===6&&!state.replay?"探究":FIRST_USE_STEPS[id];
  const currentStep='<span class="fu-step-indicator" data-onboard-step-indicator><span class="fu-step-name">'+h(stepName(step))+'</span><span class="fu-step-count">'+(index+1)+' / '+total+'</span></span>';
  const progress='<div class="fu-progress" style="--fu-step-total:'+total+'" role="progressbar" aria-label="初回利用の進行状況" aria-valuenow="'+(index+1)+'" aria-valuemin="1" aria-valuemax="'+total+'">'+sequence.map((_,i)=>'<span class="'+(i<=index?'is-done':'')+'"></span>').join('')+'</div>';
  const sidebar='<aside class="fu-rail"><span class="fu-rail-mark" aria-hidden="true">◈</span><strong>走行記録</strong><ol>'
    +sequence.map((id,i)=>'<li class="'+(i===index?'is-current':i<index?'is-done':'')+'"><span>'+String(i+1).padStart(2,"0")+'</span>'+h(stepName(id))+'</li>').join('')+'</ol></aside>';
  const footer='<footer class="fu-footer" '+(final?'data-onboard-profile-footer':'')+'><button class="fu-button fu-secondary" type="button" data-onboard-back '+(index===0?'disabled':'')+'>戻る</button><div class="fu-footer-actions">'
    +(final?'<button class="fu-button fu-secondary" type="button" data-onboard-skip-profile>設定せずに始める</button>':'')
    +'<button class="fu-button fu-primary" type="button" data-onboard-next '+(canAdvance?'':'disabled')+'>'+(guideEnd?'ガイドを終了':final?'保存して始める':step===1?'同意して次へ':'次へ')+'</button></div></footer>';
  const doc=state.documentOpen?renderLegalDocumentModal(state.documentOpen,{showEnglishReference:state.language==='en'}):'';
  return '<div class="onboard-overlay fu-overlay" data-onboard-overlay><section class="onboard-dialog fu-shell" '+(step===1?'data-onboard-legal-step lang="'+(state.language==='en'?'en':'ja')+'" ':'')+'role="dialog" aria-modal="true" aria-labelledby="onboard-title"><div class="fu-layout">'
    +sidebar+'<div class="fu-workspace"><div class="fu-topbar"><div class="fu-topbrand">走行記録</div>'+currentStep+(state.replay?'<button type="button" data-onboard-close aria-label="ガイドを閉じる">閉じる ×</button>':'')+'</div>'
    +progress+'<main class="fu-content">'+current+'</main>'+footer+'</div></div></section></div>'+doc;
}
export function renderLegalDocumentModal(kind,{showEnglishReference=false}={}){
  // Language affects visible chrome, never the Japanese source or consent.
  const en=showEnglishReference&&englishLegalParity();
  const title=kind==="privacy"?(en?"Privacy Policy":"プライバシーポリシー"):(en?"Terms of Use":"利用規約");
  const close=en?"Close":"閉じる";
  const back=en?"Back":"戻る";
  const dateLabel=en?"Effective Date: ":"制定日：";
  const translation=en?englishLegalDocumentMarkup(kind):"";
  const original=en?'<div lang="ja" data-legal-japanese-original>'+legalDocumentMarkup(kind)+'</div>':legalDocumentMarkup(kind);
  const scrollLabel=en?title+" and Japanese original":title+"の本文";
  return '<div class="fu-doc-backdrop" data-legal-backdrop><section lang="'+(en?'en':'ja')+'" class="fu-doc-dialog" role="dialog" aria-modal="true" aria-labelledby="fu-doc-heading">'
    +'<header><strong id="fu-doc-heading">'+title+'</strong><button type="button" class="fu-doc-close" data-legal-dismiss aria-label="'+close+'" title="'+close+'"><span aria-hidden="true">×</span></button></header>'
    +'<div class="fu-doc-scroll" tabindex="0" aria-label="'+scrollLabel+'">'+translation+original+'</div>'
    +'<footer><span>'+dateLabel+LEGAL_VERSION+'</span><button type="button" data-legal-dismiss>'+back+'</button></footer></section></div>';
}
