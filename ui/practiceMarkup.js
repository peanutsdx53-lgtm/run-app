export const PRACTICE_HTML="<header class=\"practice-main-head\"><a href=\"#/home\" class=\"practice-back\" aria-label=\"ホームに戻る\">‹</a><h1>実践</h1><details class=\"practice-screen-help\" id=\"planScreenHelp\"><summary aria-label=\"練習設計の使い方\"><span aria-hidden=\"true\">?</span></summary><div class=\"practice-help-copy\" id=\"planScreenHelpCopy\"><p>週間予定を保存すると、この端末に予定が残ります。実際の走行は記録画面から別に記録します。</p><p>バックアップは設定から作成できます。</p></div></details><details hidden class=\"practice-screen-help\" id=\"guideScreenHelp\"><summary aria-label=\"運動ガイドの使い方\"><span aria-hidden=\"true\">?</span></summary><div class=\"practice-help-copy\" id=\"guideScreenHelpCopy\"><p>運動の概要を図と文章で確認できます。詳しい方法は公的機関の資料を参照してください。外部資料の閲覧には通信が必要です。</p><p>図は一般的な動作の概要です。個別の効果や傷害予防を保証するものではありません。個別のフォーム指導は専門職に相談してください。</p></div></details></header><div aria-label=\"実践機能の切替\" class=\"grid\"><button aria-pressed=\"true\" id=\"planNav\">練習設計</button><button aria-pressed=\"false\" id=\"guideNav\">運動ガイド</button></div><div id=\"planPane\"><section class=\"pr-week\"><div class=\"row\"><h2>週間予定</h2><span class=\"muted\" id=\"savedStatus\"></span></div><div class=\"row\"><button aria-label=\"前の週\" id=\"prev\">前の週</button><strong id=\"range\"></strong><button aria-label=\"次の週\" id=\"next\">次の週</button></div><div class=\"week\" id=\"week\" style=\"margin-top:12px\"></div></section><div class=\"workspace\" data-view=\"edit\"><section id=\"editPanel\"><h2 id=\"editTitle\"></h2><label class=\"field\">予定の種類<select id=\"kind\"><option value=\"unset\">未定</option><option value=\"run\">走行</option><option value=\"walk\">歩行</option><option value=\"rest\">休養</option></select></label><div id=\"fields\"></div><button id=\"openPlanTips\" style=\"width:100%;margin-top:10px\">時間・強度の考え方</button><p class=\"error\" id=\"inputError\" role=\"alert\"></p></section><details class=\"pr-purpose\"><summary>選んだ週の目的（任意）</summary><select aria-label=\"選んだ週の目的（任意）\" id=\"purposeSelect\"></select><div class=\"notice\" id=\"goalTip\"></div></details><section id=\"reviewPanel\"><h2>予定の見直し</h2><p class=\"notice\" hidden=\"\" id=\"unappliedNotice\" role=\"status\">未反映の編集は集計・比較の対象外。</p><div class=\"metrics\" id=\"metrics\"></div><details class=\"pr-review-more\"><summary>詳しい見直し</summary><div id=\"details\"></div><div class=\"notice\" id=\"review\" role=\"status\"></div><details id=\"distributionReview\"><summary>走行時間・予定強度の内訳</summary><div id=\"distributionFacts\" role=\"status\"></div><p class=\"muted\">予定強度は本人の想定です。実際の強度や疲労感、医学的評価とは異なります。</p></details><h3>目的に合わせた見直し</h3><p class=\"notice\" id=\"goalReview\"></p><details id=\"historyReview\"><summary>過去の記録を参照</summary><p class=\"muted\">選んだ出所の保存済み記録だけを読み取ります。予定や記録は変更しません。</p><label class=\"field\">参照する週<select id=\"historyOffset\"><option value=\"1\">予定の1週前</option><option value=\"2\">予定の2週前</option><option value=\"3\">予定の3週前</option><option value=\"4\">予定の4週前</option></select></label><p class=\"compact\" id=\"historyRange\"></p><div class=\"grid\"><button aria-pressed=\"false\" id=\"historyManual\">手入力</button><button aria-pressed=\"false\" id=\"historyGps\">GPS</button></div><div aria-live=\"polite\" id=\"historyResult\" role=\"status\"></div><button id=\"historyClose\">参照を解除</button><a href=\"#/history\">履歴を開く</a></details><p class=\"muted\">計画の特徴を表示しています。安全性・組織負荷・傷害リスクを判定しません。</p><details id=\"energyDetails\"><summary>推定消費エネルギー（任意）</summary><p class=\"muted\">設定済み体重があれば初期値として表示します。本人が確認・変更できます。</p><p class=\"muted\" id=\"profileEnergyNote\"></p><label class=\"check\"><input id=\"adult\" type=\"checkbox\"/>19〜59歳であることを確認</label><label class=\"check\"><input id=\"consent\" type=\"checkbox\"/>推定値を表示する</label><label class=\"field\">計算に使う体重（kg）<input id=\"mass\" inputmode=\"decimal\" max=\"180\" min=\"25\" placeholder=\"未入力\" step=\"0.1\" type=\"number\"/></label><div class=\"notice\" id=\"energy\" role=\"status\"></div><p class=\"muted\">平坦な走行予定で、距離・時間・体重が適用範囲内の場合に算出します。掲載速度の間では最も近い掲載区分を使用します。安静時の消費分を含む概算値であり、減量目標には使いません。体重・同意は予定に保存しません。</p><a href=\"https://pacompendium.com/running/\" referrerpolicy=\"no-referrer\" rel=\"noopener noreferrer\" target=\"_blank\">2024 Adult Compendium：Running</a></details></details></section></div><section class=\"pr-save\"><div class=\"actions\"><button class=\"primary\" id=\"save\">週間予定を保存</button><button id=\"discard\">編集を取消</button></div><p id=\"status\" role=\"status\"></p><details class=\"pr-management\"><summary>保存した週の管理</summary><div class=\"actions\"><button id=\"reload\">保存内容を再読込</button><button id=\"delete\">保存した週を削除</button></div></details></section><details class=\"pr-planning-help\" id=\"planningHelp\"><summary>予定を考えるヒント</summary>\n<p>目的に加え、最近の運動状況を振り返り、取り入れやすい配置を考えます。回答は任意で保存しません。</p>\n<h3>最近の運動状況</h3><div class=\"grid choices\" id=\"experience\"></div><p class=\"notice\" id=\"experienceTip\" role=\"status\"></p>\n<h3>時間・頻度・強度を決める</h3><div aria-label=\"計画の着眼点\" class=\"guide-choice\" role=\"group\"><button aria-pressed=\"true\" id=\"tipTime\">時間</button><button aria-pressed=\"false\" id=\"tipFreq\">頻度</button><button aria-pressed=\"false\" id=\"tipEffort\">強度</button></div>\n<div class=\"guide-info\" id=\"tipTimePanel\"><h3>どのくらいの時間を取れる？</h3><p id=\"purposeTime\"></p><p>最近無理なく動けた時間を参考に、生活に合う予定を考えます。走り続けるのが難しい日は、歩行も選べます。</p><p class=\"compact\">成人向けの目安：息が弾み汗をかく程度以上（3メッツ以上）の運動を<span class=\"nowrap\">週60分以上</span>。走行だけの目標でも、安全上限でもありません。少しずつ始めることも大切です。</p><a href=\"https://kennet.mhlw.go.jp/information/information/exercise/s-00-002.html\" referrerpolicy=\"no-referrer\" rel=\"noopener noreferrer\" target=\"_blank\">厚生労働省：成人向けの目安</a><label class=\"field\" style=\"margin-top:12px\">1回に確保できる時間（分・任意）<input id=\"sampleMinutes\" inputmode=\"numeric\" max=\"1440\" min=\"1\" placeholder=\"未設定\" step=\"1\" type=\"number\"/></label><div id=\"allocation\" role=\"status\"></div><p class=\"muted\">計算例です。予定には反映しません。</p></div>\n<div class=\"guide-info\" hidden=\"\" id=\"tipFreqPanel\"><h3>どの日に運動する？</h3><p>予定を立てる際は、運動できる日だけでなく翌日の生活や休養も考えます。NHSの初心者向け例では走行日を週3日とし、その間に休養日を設けています。</p><p>この配置を全員の必要回数とみなさず、下の参考配置から本人の生活に合うものを比較できます。連日の走行やきつめの予定が続く場合は、休養や時間の変更を考えましょう。</p><a href=\"https://www.nhs.uk/better-health/\" referrerpolicy=\"no-referrer\" rel=\"noopener noreferrer\" target=\"_blank\">NHS Better Health：トップから Couch to 5K</a><p class=\"muted\">原資料は交互運動を含みますが、本機能では1日につき1種類の予定のみを登録します。走行と歩行の混在セッションは予定・計算しません。</p></div>\n<div class=\"guide-info\" hidden=\"\" id=\"tipEffortPanel\"><h3>どの程度のきつさを想定する？</h3><p>同じ速さでも、人によってきつさは異なります。</p><div class=\"mini\"><div><small>中程度の例</small><b>話せる</b><span>歌うのは難しい</span></div><div><small>強い運動の例</small><b>数語で息継ぎ</b><span>話し続けにくい</span></div></div><p>会話の目安は運動中に感じる相対強度の参考です。予定強度とは別の情報です。疲労感や文献参考値への換算も行いません。</p><a href=\"https://www.cdc.gov/physical-activity-basics/measuring/index.html\" referrerpolicy=\"no-referrer\" rel=\"noopener noreferrer\" target=\"_blank\">CDC：運動強度の考え方</a><p class=\"muted\">体調に異変があれば、運動を中止してください。</p></div>\n<h3>参考の配置を比較する</h3><div class=\"grid choices\" id=\"patterns\"></div><p id=\"patternTip\"></p><div aria-label=\"架空の週間配置\" class=\"pattern-week\" id=\"patternWeek\"></div><p class=\"muted\" id=\"patternFacts\"></p><p class=\"muted\">架空の配置例です。時間・距離・強度は本人が設定します。安全性の判定は行いません。</p><button class=\"primary\" id=\"example\" style=\"width:100%\">この配置を予定に取り込む</button><p class=\"muted\">選択だけでは予定を変更しません。取り込み後も週間予定の保存は別操作です。</p>\n<details><summary>考え方の出典</summary><p>NHSの初心者向け例では走行日の間に休養を設けています。計算は走行と歩行それぞれの予定を対象にします。厚生労働省は現在の活動量・運動目的・体調等の確認を重視しています。</p><p>原資料には走行と歩行を交互に行う内容もありますが、本機能の予定への取り込み対象ではありません。曜日配置は、このアプリの練習設計例です。原資料は別途参照できます。</p><p><a href=\"https://www.nhs.uk/better-health/\" referrerpolicy=\"no-referrer\" rel=\"noopener noreferrer\" target=\"_blank\">NHS Better Health：トップから Couch to 5K</a> ／ <a href=\"https://kennet.mhlw.go.jp/information/information/exercise/s-00-008\" referrerpolicy=\"no-referrer\" rel=\"noopener noreferrer\" target=\"_blank\">厚生労働省：運動時の安全</a></p></details></details></div><div hidden=\"\" id=\"guidePane\"><p class=\"muted\">準備運動・補助運動の方法を図と文章で確認します。</p><section class=\"pr-guide-picker\"><h2>運動を選ぶ</h2><div class=\"grid\" id=\"guideCategories\"></div><div class=\"guide-list\" id=\"guideList\"></div></section><section class=\"pr-guide-detail\" hidden=\"\" id=\"guideDetail\"><button id=\"guideBackTop\">運動一覧へ戻る</button><h2 id=\"guideTitle\" tabindex=\"-1\"></h2><p id=\"guideGoal\"></p><div class=\"pr-guide-safety\"><h3>運動する前に</h3><p class=\"notice\" id=\"guideSetup\"></p><p class=\"notice caution\" id=\"guideCaution\"></p><p class=\"muted\">胸痛、めまい、強い痛みなどの異変があれば運動を中止してください。運動の適否に不安がある場合は医療専門職に相談してください。</p></div><h3>基本の動作</h3><div aria-label=\"動作の模式図\" class=\"guide-figures\" id=\"guideFigures\"></div><p id=\"guideBasic\"></p><p class=\"muted\">動作の概略図です。個別の指導ではなく、傷害予防や効果を保証するものではありません。</p><h3>出典・詳しい方法</h3><p class=\"muted\">外部サイトの閲覧には通信が必要です。</p><div class=\"guide-links\" id=\"guideLinks\"></div><p class=\"muted pr-guide-limit\" id=\"guideLimit\"></p><p class=\"muted\"><a href=\"https://kennet.mhlw.go.jp/information/information/exercise/s-00-008.html\" referrerpolicy=\"no-referrer\" rel=\"noopener noreferrer\" target=\"_blank\">厚生労働省：運動時の安全（日本語・外部）</a></p><button id=\"guideEnd\" style=\"width:100%;margin-top:12px\">運動一覧へ戻る</button></section><p class=\"muted\" id=\"guideStatus\" role=\"status\"></p></div>";
export const PRACTICE_CSS="\n:host{display:block;background:var(--bg);color:var(--ink);color-scheme:light;--bg:#f2f5f3;--card:#fff;--ink:#19322f;--muted:#526862;--line:#cbd9d3;--accent:#206d61;--soft:#e6f1ed;--warn:#815018}:host([data-theme=\"dark\"]){color-scheme:dark;--bg:#101e1c;--card:#182d29;--ink:#e3f2ed;--muted:#b7cdc5;--line:#43645b;--accent:#9ad8c6;--soft:#29433d;--warn:#efc28c}*{box-sizing:border-box}:host{display:block;min-width:0;margin:0;background:var(--bg);color:var(--ink);font:1rem/1.65 system-ui,sans-serif;overflow-wrap:anywhere}main{max-width:1100px;margin:auto;padding:0 0 24px}header,.row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}h1{font-size:1.55rem;margin:5px 0}h2{font-size:1.12rem;margin:0 0 12px}h3{font-size:1rem;margin:0 0 8px}p{margin:6px 0}small,.muted{color:var(--muted);font-size:.86rem}a{color:var(--accent)}section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:15px;margin-top:12px}button,input,select{font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:8px;min-height:44px;padding:8px 10px;max-width:100%}button{cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--accent);outline-offset:2px}button[aria-pressed=true]{border:2px solid var(--accent);background:var(--soft);font-weight:650}button.primary{background:var(--accent);color:var(--bg);border-color:var(--accent);font-weight:650}button:disabled{opacity:.55;cursor:default}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.week button{padding:8px 2px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:84px;gap:3px}.week strong{font-size:.9rem}.week small{font-size:.75rem}.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.metrics div{background:var(--soft);border-radius:9px;padding:10px;min-width:0}.metrics b{display:block;font-size:1.18rem;line-height:1.4}.field{display:flex;flex-direction:column;gap:4px;min-width:0}.field input,.field select{width:100%;min-width:0}.notice{padding:10px;border-left:3px solid var(--accent);background:var(--soft);border-radius:4px;margin:10px 0}.caution{border-left-color:var(--warn)}.actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.error{color:var(--warn);font-weight:600}details summary{cursor:pointer;color:var(--accent);font-weight:600}label.check{display:flex;align-items:flex-start;gap:8px;margin:8px 0}label.check input{min-height:0;flex-shrink:0;width:20px;height:20px}#status{min-height:1.5em}.nowrap{white-space:nowrap} @container (max-width:360px){main{padding:12px}.week{grid-template-columns:1fr}.week button{flex-direction:row;justify-content:space-between;min-height:46px;padding:7px 12px}.metrics{grid-template-columns:1fr}.actions{grid-template-columns:1fr}}@container (min-width:720px){.workspace{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.workspace section{margin-top:12px}.week button{min-height:93px}}@container (max-width:480px){:host([data-large]) .week,:host([data-large]) .grid,:host([data-large]) .metrics,:host([data-large]) .actions{grid-template-columns:1fr}:host([data-large]) .week button{flex-direction:row;justify-content:space-between}}:host([data-large]){font-size:200%}:host([data-large]) .week{grid-template-columns:1fr}:host([data-large]) .week button{flex-direction:row;justify-content:space-between}:host([data-large]) .workspace,:host([data-large]) .grid,:host([data-large]) .metrics,:host([data-large]) .actions{grid-template-columns:1fr}\n.mobile-tabs{display:none}@container (max-width:719px){.mobile-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}.workspace[data-view=\"edit\"] #reviewPanel,.workspace[data-view=\"review\"] #editPanel{display:none}}:host([data-large]) .mobile-tabs{grid-template-columns:1fr}[hidden]{display:none!important}.choices button{min-height:48px}.pattern-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:10px 0}.pattern-week div{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:60px;border:1px solid var(--line);border-radius:7px;padding:3px 1px;font-size:.83rem}.pattern-week div[data-active=true]{background:var(--soft)}.guide-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}.guide-list.three{grid-template-columns:repeat(3,minmax(0,1fr))}.steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.stage{background:var(--soft);border-radius:10px;min-height:145px;padding:16px;margin:12px 0}.stage h3{margin:8px 0}.stage p{margin:8px 0}#planPane,#guidePane{min-width:0}@container (max-width:360px){.pattern-week{grid-template-columns:1fr}.pattern-week div{flex-direction:row;justify-content:space-between;padding:6px 12px;min-height:35px}.guide-list.three,.steps{grid-template-columns:1fr}}:host([data-large]) .pattern-week,:host([data-large]) .guide-list,:host([data-large]) .steps{grid-template-columns:1fr}:host([data-large]) .pattern-week div{flex-direction:row;justify-content:space-between;padding:6px 10px}#patterns{grid-template-columns:repeat(3,minmax(0,1fr))}#patterns button,.guide-list button{padding:8px 3px;word-break:keep-all;overflow-wrap:anywhere}@container (max-width:360px){#patterns{grid-template-columns:1fr}}:host([data-large]) #patterns{grid-template-columns:1fr}.historyCompare{width:100%;table-layout:fixed;border-collapse:collapse;margin:10px 0;font-size:.9rem}.historyCompare th,.historyCompare td{padding:8px 5px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top;overflow-wrap:anywhere}.historyCompare th:first-child{width:28%}.historyCompare th{font-weight:600}:host([data-large]) .historyCompare{font-size:.75rem}@container (max-width:360px){.historyCompare{font-size:.83rem}}\n.guide-choice{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:10px 0}.guide-choice button{padding:8px 3px;white-space:nowrap}.guide-info{margin:10px 0;padding:12px;border:1px solid var(--line);border-radius:9px}.guide-info h3{margin-bottom:6px}.guide-info .mini{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.guide-info .mini>div{padding:10px;border-radius:8px;background:var(--soft);min-width:0}.guide-info .mini b{display:block;font-size:1.16rem;line-height:1.4}.guide-info .mini small{display:block}.guide-info .mini span{display:block}.guide-info a{display:inline-block;margin-top:5px}.guide-info input{width:100%}.guide-info p{margin:8px 0}.guide-info .compact{font-size:.88rem}.fact-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0}.fact-grid div{padding:9px 6px;border:1px solid var(--line);border-radius:8px;text-align:center}.fact-grid strong{display:block;font-size:1.12rem}.fact-grid small{display:block}.guide-info h3,.fact-grid small{word-break:keep-all;overflow-wrap:anywhere}@container (max-width:360px){.guide-choice,.guide-info .mini,.fact-grid{grid-template-columns:1fr}}:host([data-large]) .guide-choice,:host([data-large]) .guide-info .mini,:host([data-large]) .fact-grid{grid-template-columns:1fr}:host([data-large]) .guide-choice button{white-space:normal}.motion-figure{margin:0 0 12px;text-align:center}.motion-figure img{display:block;width:100%;height:auto;max-width:320px;margin:0 auto;border-radius:12px}.motion-figure figcaption{font-size:.85rem;color:var(--muted);margin:4px 0 0}.stage{min-width:0}.guide-figures{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}.guide-figures figure{margin:0;min-width:0;text-align:center}.guide-figures img{display:block;width:100%;height:auto;border-radius:10px}.guide-figures figcaption{margin-top:6px;font-weight:600}#guideDetail p{text-wrap:pretty}.guide-links{display:grid;gap:8px}.guide-link{display:block;border:1px solid var(--line);border-radius:10px;padding:12px;text-decoration:none;overflow-wrap:anywhere}.guide-link strong,.guide-link small{display:block}.guide-link small{color:var(--muted);margin-top:4px}.guide-link:focus-visible{outline:2px solid currentColor;outline-offset:2px}@container (max-width:340px){.guide-figures{grid-template-columns:1fr}}:host([data-large]) .guide-figures{grid-template-columns:1fr}\n:host{container-type:inline-size;font-family:inherit;font-size:inherit;color:var(--ink);background:transparent} :host([data-large]){font-size:inherit} h1,h2,h3,p{overflow-wrap:break-word} button[aria-pressed=true]{padding:7px 9px}.week button[aria-pressed=true]{padding:7px 1px} a:focus-visible{outline:2px solid currentColor;outline-offset:2px} main{min-width:0} .grid>*{min-width:0} .guide-choice button{white-space:normal} .row>*{min-width:0} .review-note{margin:0 0 12px} :host([data-large]) .week button{padding:7px 12px} ";

export const PRACTICE_HISTORY_CSS=`.history-table{width:100%;border-collapse:collapse;table-layout:fixed;margin:10px 0}.history-table th,.history-table td{padding:8px 3px;border-bottom:1px solid var(--line);text-align:right;overflow-wrap:anywhere;font-size:.9rem}.history-table th:first-child{text-align:left}.history-table th{font-weight:600}.history-table td small{display:block;color:var(--muted)}#historyClose{width:100%;margin:8px 0}#historyResult p{margin:8px 0}.history-delta>div{display:flex;justify-content:space-between;gap:8px;margin-top:6px}.history-delta b{white-space:nowrap}`;

export const PRACTICE_EN_CSS=`:host([lang="en"]) .row:has(#prev){display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:6px;align-items:center} :host([lang="en"]) .row:has(#prev) button{padding-inline:6px} :host([lang="en"]) #range{text-align:center;white-space:nowrap} :host([lang="en"][data-large]) .row:has(#prev){grid-template-columns:1fr} :host([lang="en"]) .week button,:host([lang="en"]) .pattern-week>div{padding-inline:1px;min-width:0} :host([lang="en"]) .week button span,:host([lang="en"]) .pattern-week span{overflow-wrap:normal;font-size:.86rem} :host([lang="en"][data-large]) .week button span,:host([lang="en"][data-large]) .pattern-week span{font-size:inherit} :host([lang="en"]) .guide-list.three button{hyphens:none;overflow-wrap:normal} :host([lang="en"]) .metrics b,:host([lang="en"]) .fact-grid strong{white-space:normal;overflow-wrap:normal} :host([lang="en"]) #guideLinks a{overflow-wrap:break-word} @container (max-width:360px){:host([lang="en"]) .row:has(#prev){grid-template-columns:1fr} :host([lang="en"]) .guide-list.three{grid-template-columns:1fr}}
/* A width expressed in text units also responds to enlarged root text. */
.week button :is(strong,small){white-space:nowrap;word-break:normal}
.week button span{word-break:normal;overflow-wrap:break-word;text-wrap:balance}
.row:has(#prev) button{white-space:normal;overflow-wrap:break-word;word-break:normal;text-wrap:balance}
@container (max-width:22.5em){
 .week,.pattern-week{grid-template-columns:minmax(0,1fr)}
 .week button,.pattern-week>div{flex-direction:row;justify-content:space-between;min-height:48px;padding:8px 12px}
 .week button{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) minmax(0,1.5fr);gap:6px;text-align:left}
 .week button small{text-align:center}
 .week button span,.pattern-week span{min-width:0;text-align:right}
 :host([lang="en"]) .week button{padding-inline:12px}
 .row:has(#prev),:host([lang="en"]) .row:has(#prev){display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
 #range,:host([lang="en"]) #range{text-align:center;white-space:normal;overflow-wrap:normal;word-break:normal;text-wrap:balance}
 .guide-list.three,.steps,.guide-choice{grid-template-columns:minmax(0,1fr)}
 #patterns{grid-template-columns:minmax(0,1fr)}
}
/* Preserve complete words in the two equal-role navigation controls. */
#planNav,#guideNav{word-break:normal;overflow-wrap:normal;hyphens:none;text-wrap:balance;white-space:normal}
@container (max-width:18rem){
 main>.grid:has(>#planNav){grid-template-columns:minmax(0,1fr)}
 .mobile-tabs{grid-template-columns:minmax(0,1fr)}
}
`;

export const PRACTICE_SCREEN_HELP_CSS="\n/* Match the ordinary screen-help palette in both themes. */\n:host{--practice-help-border:var(--rl-help-border,#579eab);--practice-help-bg:var(--rl-help-bg,#12485b);--practice-help-ink:var(--rl-help-ink,#cff8f5);--practice-help-active-bg:var(--rl-help-active-bg,#176276);--practice-help-active-border:var(--rl-help-active-border,#89e8e7);--practice-help-copy-bg:#0b3447;--practice-help-copy-ink:#e9fbff;--practice-help-focus:#a4f7ed}\n:host([data-theme=\"light\"]){--practice-help-border:var(--rl-theme-control-border,#617f73);--practice-help-bg:var(--rl-theme-surface,#fff);--practice-help-ink:var(--rl-theme-action,#14675e);--practice-help-active-bg:var(--rl-theme-selected,#dceee4);--practice-help-active-border:var(--rl-theme-selected-border,#14675e);--practice-help-copy-bg:var(--rl-theme-surface,#fff);--practice-help-copy-ink:var(--rl-theme-text,#17333b);--practice-help-focus:var(--rl-theme-focus,#14675e)}\n/* Native disclosure. The title reserves space for the 44px help target; expanded content follows the title in normal flow. */\n.practice-heading{position:relative;display:block;margin-top:10px;min-width:0}\n.practice-heading h1{margin:0 52px 0 0;min-height:44px;min-width:0;padding-block:4px;word-break:normal;overflow-wrap:normal;text-wrap:balance}\n.practice-screen-help{margin:0;min-width:0}\n.practice-screen-help>summary{position:absolute;right:0;top:0;box-sizing:border-box;display:grid;place-items:center;width:44px;height:44px;min-width:44px;min-height:44px;padding:0;border:1px solid var(--practice-help-border);border-radius:11px;color:var(--practice-help-ink);background:var(--practice-help-bg);font:850 20px/1 system-ui,sans-serif;list-style:none;cursor:pointer}\n.practice-screen-help>summary::-webkit-details-marker{display:none}\n.practice-screen-help>summary:focus-visible{outline:3px solid var(--practice-help-focus);outline-offset:3px}\n.practice-screen-help[open]>summary{background:var(--practice-help-active-bg);border-color:var(--practice-help-active-border)}\n.practice-screen-help[open]>.practice-help-copy{margin-top:8px;padding:12px 14px;border:1px solid var(--practice-help-border);border-radius:12px;background:var(--practice-help-copy-bg);font-size:.875rem;line-height:1.55;word-break:normal;overflow-wrap:normal;text-wrap:pretty;color:var(--practice-help-copy-ink)}\n.practice-help-copy p{margin:0;word-break:normal;overflow-wrap:normal;text-wrap:pretty}.practice-help-copy p+p{margin-top:8px}\n@container (max-width:18rem){.practice-heading h1{font-size:1.3rem}}\n";

export const PRACTICE_REDESIGN_CSS=`
:host{--bg:#f4f8fa;--card:#fff;--ink:#18333e;--muted:#4b6370;--line:#bacdd4;--accent:#14675e;--soft:#e3f1ef;--warn:#80511e;--pr-warn-bg:#fff4e4;--pr-violet:#65538d}
:host([data-theme="dark"]){--bg:#0d2632;--card:#173542;--ink:#e6f1f5;--muted:#bcd4de;--line:#466572;--accent:#9adfdb;--soft:#234a56;--warn:#f1c997;--pr-warn-bg:#3b3430;--pr-violet:#c8b8f2}
main{display:block;padding:0 0 24px}main>.grid{gap:8px;margin-bottom:1.2rem}main>.grid>button{border-radius:10px;background:transparent;border:1px solid var(--line);min-height:48px}main>.grid>button[aria-pressed=true]{background:var(--soft);border-color:var(--accent);color:var(--accent);box-shadow:inset 0 -3px var(--accent)}
section{background:transparent;border:0;border-radius:0;margin:0;padding:1.2rem 0;border-top:1px solid var(--line)}
section h2{font-size:1.2rem;line-height:1.4;margin:0 0 .9rem;display:flex;gap:.55rem;align-items:baseline}section h2::before{content:'';flex:none;width:22px;height:3px;background:var(--accent);border-radius:3px;align-self:center}
section h3,.pr-planning-help h3{font-size:1.05rem;margin:1.1rem 0 .45rem;color:var(--ink)}
p{line-height:1.7}small,.muted{font-size:.875rem}button,input,select{border:1px solid var(--line);border-radius:9px;background:var(--card);padding:.55rem .65rem;white-space:normal;line-height:1.45}button[aria-pressed=true]{border:1px solid var(--accent);background:var(--soft);padding:.55rem .65rem;color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
#goalTip,#experienceTip,#patternTip,#goalReview{background:transparent;border:none;padding:0;color:var(--muted);margin:.65rem 0;font-size:.9rem}
#noPurpose{background:transparent}.pr-purpose .grid{gap:7px}.pr-purpose{padding-bottom:.8rem}.pr-planning-help{margin:1rem 0;padding:1rem 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}.pr-planning-help>summary{min-height:44px;padding:.5rem 0}.guide-info{padding:0;border:none;margin:.8rem 0}.guide-info .mini>div,.metrics div{background:var(--card);border-radius:9px}.fact-grid div{background:var(--card);border:0}.fact-grid{gap:8px;grid-template-columns:repeat(2,minmax(0,1fr))}.fact-grid small{word-break:normal}.fact-grid strong{font-variant-numeric:tabular-nums}
.week{gap:4px}.week button{min-height:76px;border-color:transparent;background:var(--card);padding:.35rem .15rem}.week button[aria-pressed=true]{padding:.35rem .15rem;border-color:var(--accent);background:var(--soft)}.week small{color:var(--muted)}.week button span{font-size:.85rem}
.field{gap:.45rem;margin:.7rem 0}.field select,.field input{min-height:48px}.pr-effort-hint{border-left:2px solid var(--accent);padding:.1rem .65rem;margin:.5rem 0;color:var(--muted);font-size:.9rem}.pr-effort-source{font-size:.85rem}.pr-effort-source a{display:inline-block;min-height:44px;padding:.5rem 0}.workspace section{margin-top:0}.pr-save .primary{min-height:50px}.pr-save button:not(.primary){background:transparent}
#guideCategories{grid-template-columns:repeat(2,minmax(0,1fr))}#guideList,#guideList.three{grid-template-columns:1fr;gap:0}#guideList button{border:0;border-bottom:1px solid var(--line);border-radius:0;display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;padding:.8rem .65rem;min-height:48px;background:transparent;word-break:normal}#guideList button::after{content:'›';color:var(--accent);font-size:1.3rem}#guideList button[aria-pressed=true]{background:var(--soft);box-shadow:inset 3px 0 var(--accent)}
.pr-guide-safety{margin:1rem 0;padding:.8rem 1rem;background:var(--pr-warn-bg);border-radius:10px}.pr-guide-safety h3{margin:0 0 .5rem;color:var(--warn)}.pr-guide-safety .notice{padding:0;background:none;border:none;margin:.45rem 0}.pr-guide-safety .caution{font-weight:600;color:var(--warn)}.pr-guide-safety .muted{color:var(--ink)}.pr-guide-limit{border-top:1px solid var(--line);padding-top:.7rem}.guide-figures{gap:12px;margin:.8rem 0}.guide-figures figure{background:var(--card);border-radius:10px;padding:.4rem}.guide-figures figcaption{color:var(--ink);font-size:.9rem}.guide-links{gap:0}.guide-link{border:0;border-bottom:1px solid var(--line);border-radius:0;padding:.8rem .2rem}.guide-link strong{color:var(--accent)}
@container (max-width:24rem){.week{grid-template-columns:1fr}.week button,.week button[aria-pressed=true]{display:grid;grid-template-columns:1fr 1fr 1.4fr;min-height:46px;padding:.4rem .65rem;text-align:left}.week button span{text-align:right}.fact-grid{grid-template-columns:1fr}.pr-purpose .grid{grid-template-columns:1fr 1fr}}
:host([data-large]) .pr-purpose .grid,:host([data-large]) .fact-grid,:host([data-large]) #guideCategories{grid-template-columns:1fr}:host([data-large]) .week button,:host([data-large]) .week button[aria-pressed=true]{display:grid;grid-template-columns:1fr 1fr 1.4fr;min-height:48px;padding:.5rem .65rem}:host([data-large]) .guide-figures{grid-template-columns:1fr}
`;

// Second review: reduce control density and keep weekly editing and saving adjacent.
export const PRACTICE_REFINEMENT_CSS=`
#purposeSelect{width:100%;min-width:0}#goalTip{margin:.45rem 0 0}.pr-purpose{padding:.85rem 0}.pr-week{padding-bottom:.8rem}.pr-save{padding-top:1rem}.pr-save>.actions{grid-template-columns:1fr}.pr-save .primary{order:-1}.pr-management{margin-top:.6rem}.pr-management>summary{padding:.6rem 0;min-height:44px}.pr-management .actions{margin-top:.5rem}.pr-planning-help{border-bottom:0}.pr-guide-detail #guideBasic{margin:.8rem 0}.pr-guide-detail .guide-figures{margin:.6rem 0}.pr-guide-safety .notice{line-height:1.65}
@container (min-width:22rem){:host(:not([data-large])) .week{grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}:host(:not([data-large])) .week button,:host(:not([data-large])) .week button[aria-pressed=true]{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:82px;padding:.35rem .05rem;gap:3px;text-align:center;line-height:1.3}:host(:not([data-large])) .week button small{font-size:.69rem;white-space:nowrap}:host(:not([data-large])) .week button span{font-size:.72rem;text-align:center;overflow-wrap:normal}}
`;

export const PRACTICE_REVIEW_CSS=`
/* Count labels and numbers are kept in the same row; no 5+ stacked KPI tiles. */
#distributionFacts .pr-effort-distribution{display:grid;grid-template-columns:1fr;gap:0;margin:.65rem 0}#distributionFacts .pr-effort-distribution>div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;text-align:left;gap:.75rem;padding:.65rem .25rem;background:transparent;border-bottom:1px solid var(--line);border-radius:0}#distributionFacts .pr-effort-distribution small{font-size:.9rem;color:var(--ink);overflow-wrap:anywhere}#distributionFacts .pr-effort-distribution strong{font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--accent);font-size:1.1rem}
#review.notice{background:transparent;padding:.2rem .8rem;border-left:2px solid var(--accent)}
`;

export const PRACTICE_DIRECT_EDIT_CSS=`
.practice-main-head{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:.65rem;align-items:center;margin:0 0 1rem;min-width:0}
.practice-main-head h1{margin:0;font-size:1.65rem;line-height:1.25}
.practice-back{display:grid;place-items:center;width:44px;height:44px;border:1px solid var(--line);border-radius:10px;color:var(--ink);text-decoration:none;font-size:1.6rem;background:var(--card)}
.practice-main-head details{justify-self:end;position:relative;width:44px;min-width:44px;min-height:44px;align-self:center;z-index:4}
.practice-main-head .practice-screen-help>summary{position:static}
.practice-main-head .practice-screen-help[open]>.practice-help-copy{position:absolute;right:0;top:100%;width:min(320px,calc(100vw - 40px));max-height:60dvh;overflow:auto;margin-top:6px;z-index:5}
.practice-main-head [hidden]{display:none!important}

/* Keep the English practice heading intact when enlarged text leaves insufficient inline space. */
@container (max-width:calc(88px + 8.6rem)){
 :host([lang="en"]) .practice-main-head{grid-template-columns:44px minmax(0,1fr) 44px;row-gap:.3rem}
 :host([lang="en"]) .practice-main-head .practice-back{grid-column:1;grid-row:1}
 :host([lang="en"]) .practice-main-head .practice-screen-help{grid-column:3;grid-row:1}
 :host([lang="en"]) .practice-main-head h1{grid-column:1/-1;grid-row:2}
}
.workspace[data-view]{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:1rem}
.workspace[data-view] #editPanel,.workspace[data-view] #reviewPanel{display:block!important;min-width:0}
.pr-purpose{margin-top:0}
.pr-purpose summary,.pr-review-more>summary{font-weight:650;cursor:pointer;min-height:44px;align-content:center}
.pr-review-more{margin-top:.75rem}
#kind{width:100%;min-height:44px;font:inherit}
#planNav,#guideNav{min-height:44px;white-space:normal;overflow-wrap:break-word;word-break:normal}

/* weekly planner. Keep the native seven-day layout and original plan states. */
@media screen and (forced-colors:none){
 :host([data-theme]){--bg:var(--rl-v4-canvas);--card:var(--rl-v4-surface);--ink:var(--rl-v4-ink);--muted:var(--rl-v4-muted);--line:var(--rl-v4-edge);--accent:var(--rl-v4-accent);--soft:var(--rl-v4-detail)}
 :host([data-theme]) :is(.pr-week,#editPanel,#reviewPanel,.pr-save,.pr-guide-picker){background:var(--rl-v4-surface);border:1px solid var(--rl-v4-edge);border-radius:var(--rl-v4-radius);padding:.9rem;box-shadow:var(--rl-v4-shadow);min-width:0}
 :host([data-theme]) .pr-week{background:linear-gradient(130deg,var(--rl-v4-glint),transparent 65%),var(--rl-v4-surface)}
 :host([data-theme]) .pr-week>.row{flex-wrap:wrap;gap:.4rem;min-width:0}
 :host([data-theme]) .pr-week h2{margin:0;font-size:1.15rem}
 :host([data-theme]) .pr-week #range{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
 :host([data-theme]) .week button:not([aria-pressed=true]){background:var(--rl-v4-detail);border-color:var(--rl-v4-control);box-shadow:none}
 :host([data-theme]) .week button[aria-pressed=true]{background:var(--rl-theme-selected);color:var(--rl-theme-selected-text);border-color:var(--rl-theme-selected-border);box-shadow:inset 0 0 0 1px var(--rl-theme-selected-border)}
 :host([data-theme]) .week button[aria-pressed=true] small{color:inherit}
 :host([data-theme]) .metrics>div{background:var(--rl-v4-detail);border-radius:12px;min-width:0;overflow-wrap:anywhere}
 :host([data-theme]) :is(.pr-purpose,.pr-planning-help){padding:.75rem;border:1px solid var(--rl-v4-edge);border-radius:14px;background:var(--rl-v4-surface)}
 :host([data-theme]) .pr-save{margin-top:1rem}
 :host([data-theme]) .workspace{margin-top:.8rem}
 :host([data-theme]) :is(.pr-week,#editPanel,#reviewPanel,.pr-save,.pr-guide-picker) h2::before{display:none}
 @container(max-width:22.99rem){:host([data-theme]) .pr-week .week{grid-template-columns:minmax(0,1fr);gap:4px}:host([data-theme]) .pr-week .week button{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);align-items:center;text-align:start;justify-items:start;gap:.5rem;padding:.5rem .7rem;min-height:44px}:host([data-theme]) .pr-week .week button span{justify-self:end;text-align:end;overflow-wrap:anywhere}}
}

@media screen and (forced-colors:none){
 @container(min-width:23rem){:host([data-theme]:not([data-large])) .pr-week .week{grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
 :host([data-theme]:not([data-large])) .pr-week .week button{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;min-height:82px;min-width:0;padding:.35rem .1rem;gap:3px}
 :host([data-theme]:not([data-large])) .pr-week .week button small{font-size:.69rem;white-space:nowrap}
 :host([data-theme]:not([data-large])) .pr-week .week button span{font-size:.72rem;line-height:1.3;overflow-wrap:anywhere}}
 :host([data-large][data-theme]) .pr-week .week{grid-template-columns:minmax(0,1fr)}
}

/* Planner and exercise guide: role-specific material and responsive day layout. */
@media screen and (forced-colors:none){
 :host([data-theme]){--pr-calendar:#45839b;--pr-editor:#318b80;--pr-review:#7d78a6;--pr-guide:#a48254}
 :host([data-theme=dark]){--pr-calendar:#77afc3;--pr-editor:#69b4a4;--pr-review:#aaa0d1;--pr-guide:#d0ad79}
 :host([data-theme]) :is(.pr-week,#editPanel,#reviewPanel,.pr-save,.pr-guide-picker,.pr-guide-detail,.pr-purpose,.pr-planning-help){--pr-tone:var(--pr-editor);border-radius:18px;box-shadow:var(--rl-v4-shadow);background:linear-gradient(145deg,color-mix(in srgb,var(--pr-tone) 8%,transparent),transparent 48%),var(--rl-v4-surface);padding:clamp(12px,3.5%,18px);border:1px solid var(--rl-v4-edge);min-width:0}
 :host([data-theme]) .pr-week{--pr-tone:var(--pr-calendar);background:radial-gradient(ellipse at 98% 0,color-mix(in srgb,var(--pr-tone) 20%,transparent),transparent 48%),linear-gradient(145deg,var(--rl-v4-glint),transparent 70%),var(--rl-v4-surface)}
 :host([data-theme]) #reviewPanel{--pr-tone:var(--pr-review)}
 :host([data-theme]) :is(.pr-guide-picker,.pr-guide-detail,.pr-planning-help){--pr-tone:var(--pr-guide)}
 :host([data-theme]) .pr-save{background:var(--rl-v4-surface)}
 :host([data-theme]) :is(.pr-week,#editPanel,#reviewPanel,.pr-guide-picker,.pr-guide-detail) h2{font-size:1.13rem;line-height:1.4;letter-spacing:.015em;display:flex;align-items:center;gap:9px;min-width:0}
 :host([data-theme]) :is(.pr-week,#editPanel,#reviewPanel,.pr-guide-picker,.pr-guide-detail) h2::before{content:'';display:block;flex:0 0 4px;height:1.1em;border-radius:3px;background:var(--pr-tone)}
 :host([data-theme]) .pr-week>.row:nth-child(2){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) minmax(0,1fr);align-items:stretch;gap:6px;margin-top:8px;text-align:center}
 :host([data-theme]) .pr-week #range{align-self:center;line-height:1.35;font-size:.94rem;white-space:normal}
 :host([data-theme]) .pr-week :is(#prev,#next){width:100%;min-height:44px;padding:6px;line-height:1.3;white-space:normal;overflow-wrap:anywhere}
 :host([data-theme]:not([data-large])) .pr-week .week{display:grid;grid-template-columns:minmax(0,1fr);gap:0;border-block:1px solid var(--rl-v4-edge)}
 :host([data-theme]:not([data-large])) .pr-week .week button{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr) minmax(0,1.6fr);grid-template-rows:auto;align-items:center;justify-items:start;min-height:44px;min-width:0;padding:6px 10px;gap:6px;text-align:start;border-radius:0;border:0;border-bottom:1px solid var(--rl-v4-edge);box-shadow:none}
 :host([data-theme]:not([data-large])) .pr-week .week button small{font-size:.86rem;white-space:normal;font-variant-numeric:tabular-nums;font-weight:500}
 :host([data-theme]:not([data-large])) .pr-week .week button span{font-size:.85rem;line-height:1.35;overflow-wrap:anywhere;text-align:end;justify-self:end}
 :host([data-theme]) .week button[data-plan-kind=run]{--pr-kind:#398b7b}
 :host([data-theme]) .week button[data-plan-kind=walk]{--pr-kind:#528cb8}
 :host([data-theme]) .week button[data-plan-kind=rest]{--pr-kind:#a38b60}
 :host([data-theme]) .week button[data-plan-kind=unset]{--pr-kind:var(--rl-v4-edge)}
 :host([data-theme]) .week button:not([aria-pressed=true]){border:0;border-bottom:1px solid var(--rl-v4-edge);border-radius:0;background:transparent;box-shadow:none}
 :host([data-theme]) .week button[aria-pressed=true]{border:0;border-bottom:1px solid var(--rl-v4-edge);border-radius:0;box-shadow:inset 3px 0 var(--rl-theme-selected-border);background:var(--rl-theme-selected);color:var(--rl-theme-selected-text)}
 :host([data-theme]) #editPanel .field{gap:5px;margin-bottom:8px}
 :host([data-theme]) #editPanel #fields h3{margin-bottom:8px;font-size:1rem}
 :host([data-theme]) #editPanel input[type=number]{font-variant-numeric:tabular-nums}
 :host([data-theme]) #editPanel select{min-height:48px}
 :host([data-theme]) #openPlanTips{background:var(--rl-v4-detail);border-color:var(--rl-v4-control);min-height:44px}
 :host([data-theme]) #reviewPanel .metrics{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px;border-top:1px solid var(--rl-v4-edge)}
 :host([data-theme]) #reviewPanel .metrics>div{background:none;border-radius:0;border-bottom:1px solid var(--rl-v4-edge);padding:10px 2px;box-shadow:none}
 :host([data-theme]) #reviewPanel .metrics b{font-size:1.25rem;line-height:1.35;font-variant-numeric:tabular-nums;color:var(--rl-v4-ink)}
 :host([data-theme]) #reviewPanel .metrics small{font-size:.82rem}
 :host([data-theme]) :is(.pr-purpose,.pr-review-more,.pr-management,.pr-planning-help)>summary{min-height:44px;align-content:center;line-height:1.45;color:var(--rl-v4-ink)}
 :host([data-theme]) .pr-save>.actions{grid-template-columns:repeat(2,minmax(0,1fr))}
 :host([data-theme]) .pr-save #status:empty{min-height:0;margin:0}
 :host([data-theme]) .pr-management{margin-top:10px;border-top:1px solid var(--rl-v4-edge)}
 :host([data-theme]) .pr-management .actions{grid-template-columns:minmax(0,1fr)}
 :host([data-theme]) #guideCategories{margin-bottom:12px}
 :host([data-theme]) .guide-list{gap:6px;grid-template-columns:minmax(0,1fr)}
 :host([data-theme]) .guide-list button{min-height:54px;text-align:start;padding:10px 14px;white-space:normal;overflow-wrap:anywhere}
 :host([data-theme]) .pr-guide-safety{padding:12px;border-radius:12px;background:color-mix(in srgb,var(--pr-guide) 9%,var(--rl-v4-detail));border:1px solid var(--rl-v4-edge)}
 :host([data-theme]) .guide-figures figure{background:var(--rl-v4-detail);border-radius:12px;padding:6px}
 :host([data-theme]) .guide-figures figcaption{padding:4px;line-height:1.4}
 :host([data-theme]) .guide-links .guide-link{border-width:0 0 1px;border-radius:0;padding:12px 2px;min-height:44px}
 @container(min-width:34rem){:host([data-theme]:not([data-large])) .pr-week .week{grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;border:0}:host([data-theme]:not([data-large])) .pr-week .week button{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto 1fr;justify-items:center;text-align:center;min-height:88px;gap:4px;border-radius:10px;padding:8px 2px;border:1px solid var(--rl-v4-edge);border-bottom:3px solid var(--pr-kind)}:host([data-theme]:not([data-large])) .pr-week .week button[aria-pressed=true]{border-color:var(--rl-theme-selected-border);box-shadow:inset 0 0 0 1px var(--rl-theme-selected-border)}:host([data-theme]:not([data-large])) .pr-week .week button span{justify-self:center;text-align:center}:host([data-theme]) #reviewPanel .metrics{grid-template-columns:repeat(3,minmax(0,1fr))}}
 @container(max-width:17rem){:host([data-theme]) .pr-week>.row:nth-child(2){grid-template-columns:1fr 1fr}:host([data-theme]) .pr-week #range{grid-column:1/-1;grid-row:1}:host([data-theme]) .pr-save>.actions{grid-template-columns:1fr}}
 :host([data-large][data-theme]) .pr-week .week,:host([data-large][data-theme]) #reviewPanel .metrics,:host([data-large][data-theme]) .pr-save>.actions{grid-template-columns:minmax(0,1fr)}
 :host([data-large][data-theme]) .pr-week .week button{grid-template-columns:minmax(0,.8fr) minmax(0,1.15fr) minmax(0,1.6fr);min-height:52px;overflow-wrap:anywhere}
 :host([data-theme]) .pr-week{background:repeating-linear-gradient(135deg,transparent 0 10px,color-mix(in srgb,var(--pr-calendar) 12%,transparent) 10px 11px,transparent 11px 18px) right top/108px 48px no-repeat,radial-gradient(ellipse at 100% 0,color-mix(in srgb,var(--pr-calendar) 23%,transparent),transparent 42%),var(--rl-v4-surface)}
 :host([data-theme]) #editPanel{background:radial-gradient(ellipse at 100% 0,color-mix(in srgb,var(--pr-editor) 19%,transparent),transparent 36%),linear-gradient(160deg,var(--rl-v4-glint),transparent 50%),var(--rl-v4-surface)}
 :host([data-theme]) #reviewPanel{background:repeating-linear-gradient(90deg,transparent 0 11px,color-mix(in srgb,var(--pr-review) 13%,transparent) 11px 12px) right top/84px 42px no-repeat,radial-gradient(ellipse at 100% 0,color-mix(in srgb,var(--pr-review) 22%,transparent),transparent 40%),var(--rl-v4-surface)}
 :host([data-theme]) :is(.pr-guide-picker,.pr-guide-detail){background:repeating-radial-gradient(ellipse at 100% 0,transparent 0 15px,color-mix(in srgb,var(--pr-guide) 13%,transparent) 15px 16px,transparent 16px 24px) right top/110px 62px no-repeat,radial-gradient(ellipse at 100% 0,color-mix(in srgb,var(--pr-guide) 19%,transparent),transparent 42%),var(--rl-v4-surface)}
 :host([data-theme]) .week button span{padding:3px 7px;border-radius:7px;border-inline-start:3px solid var(--pr-kind);background:color-mix(in srgb,var(--pr-kind) 12%,transparent);font-weight:650;line-height:1.35;min-width:0;max-width:100%;overflow-wrap:anywhere}
 :host([data-theme]) .week button[aria-pressed=true] span{color:inherit;background:transparent;border-color:currentColor}
 :host([data-theme]) .week button:focus-visible{outline:2px solid var(--rl-theme-selected-border);outline-offset:-2px}
 :host([data-theme]) .pr-week #savedStatus{font-size:.84rem;text-align:end;line-height:1.4}
 :host([data-theme]) #reviewPanel .metrics>div{padding:9px 3px}
 :host([data-theme]) #reviewPanel .metrics b{letter-spacing:-.02em}
 :host([data-theme]) #guideList button{padding:12px 8px;border-bottom:1px solid var(--rl-v4-edge)}
 @container(max-width:21.99rem){:host([data-theme]) .pr-week .week{gap:0;border-block:1px solid var(--rl-v4-edge)}:host([data-theme]) .pr-week .week button,:host([data-theme]) .pr-week .week button[aria-pressed=true]{display:grid;grid-template-rows:auto;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr) minmax(0,1.6fr);justify-items:start;text-align:start;gap:5px;min-height:44px;padding:5px 9px;border-radius:0}:host([data-theme]) .pr-week .week button span{justify-self:end;text-align:end}:host([data-theme]) .pr-week .week button:last-child{border-bottom:0}}

 @container(max-width:21.99rem){:host([data-theme]) main .pr-week #week button[data-day]{border-radius:0!important;border-width:0 0 1px!important;border-color:var(--rl-v4-edge)!important;box-shadow:none!important}:host([data-theme]) main .pr-week #week button[data-day][aria-pressed=true]{box-shadow:inset 3px 0 var(--rl-theme-selected-border)!important}:host([data-theme]) main .pr-week #week button[data-day]:last-child{border-bottom-width:0!important}}

 @container(min-width:22rem) and (max-width:33.99rem){
  :host([data-theme]:not([data-large])) main .pr-week #week{grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;border:0}
  :host([data-theme]:not([data-large])) main .pr-week #week button[data-day]{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto;align-content:center;align-items:center;justify-items:center;text-align:center;gap:3px;min-height:84px;min-width:44px;padding:6px 0;border:1px solid var(--rl-v4-edge);border-bottom:3px solid var(--pr-kind);border-radius:7px;box-shadow:none;background:linear-gradient(160deg,var(--rl-v4-glint),transparent 60%),var(--rl-v4-detail)}
  :host([data-theme]:not([data-large])) main .pr-week #week button[data-day][aria-pressed=true]{background:var(--rl-theme-selected);color:var(--rl-theme-selected-text);border-color:var(--rl-theme-selected-border);box-shadow:inset 0 0 0 1px var(--rl-theme-selected-border)}
  :host([data-theme]:not([data-large])) main .pr-week #week button[data-day] strong{font-size:.9rem;line-height:1.2}
  :host([data-theme]:not([data-large])) main .pr-week #week button[data-day] small{font-size:.75rem;line-height:1.3;white-space:nowrap}
  :host([data-theme]:not([data-large])) main .pr-week #week button[data-day] span{font-size:.75rem;line-height:1.3;white-space:nowrap;overflow-wrap:normal;justify-self:center;text-align:center;padding:0;border:0;background:none;border-radius:0}
 }

}
`;

export const PRACTICE_EDITORIAL_CSS=`
#guidePane .pr-guide-picker[hidden]{display:none!important}
#guidePane[data-guide-open="true"]>p:first-child{display:none}
#guideBackTop{width:100%;min-height:44px;margin:0 0 12px;text-align:start}
#guideBackTop::before{content:'‹';margin-inline-end:.6em;font-weight:700}
#guideList button{display:grid;grid-template-columns:minmax(0,76px) minmax(0,1fr) auto;gap:10px;align-items:center;text-align:start;min-height:80px!important;padding:8px 5px!important}
#guideList button .pr-guide-thumb{width:100%;height:auto;aspect-ratio:16/15;object-fit:contain;border-radius:9px;background:#edf3f1;display:block}
#guideList button .pr-guide-item-copy{min-width:0;display:grid;gap:4px;line-height:1.4;text-align:start;text-wrap:pretty}
#guideList button .pr-guide-item-copy small{font-weight:400!important;line-height:1.45;display:block;overflow-wrap:anywhere}
#guideList button::after{font-size:1.4rem;line-height:1}
#guideDetail #guideTitle{font-size:1.35rem;line-height:1.45;margin:.4rem 0 .5rem}
#guideDetail #guideGoal{margin:0 0 12px;line-height:1.65}
#guideDetail .guide-figures{gap:10px}
#guideDetail .guide-figures figure{min-width:0;display:grid;align-content:start;gap:5px}
#guideDetail .guide-figures img{width:100%;height:auto;aspect-ratio:16/15;object-fit:contain}
#guideDetail .guide-figures figcaption{margin:0;padding:4px 2px 6px;line-height:1.45}
#guideDetail .guide-links a{display:block;min-height:44px;padding:10px 4px;line-height:1.5}
:host([data-large]) #guideList button{grid-template-columns:minmax(0,58px) minmax(0,1fr) auto;gap:7px}
@container(max-width:18rem){#guideList button{grid-template-columns:minmax(0,58px) minmax(0,1fr) auto;gap:7px}}
@media screen and (forced-colors:none){
 :host([data-theme]) main #guidePane{--guide-tone:#89632b;--guide-glow:#d8b681}
 :host([data-theme=dark]) main #guidePane{--guide-tone:#e8c58f;--guide-glow:#bd9058}
 :host([data-theme]) main #guidePane .pr-guide-picker,:host([data-theme]) main #guideDetail{background:repeating-radial-gradient(ellipse at 100% 0,transparent 0 19px,color-mix(in srgb,var(--guide-glow) 28%,transparent) 19px 20px,transparent 20px 30px) right top/136px 72px no-repeat,radial-gradient(ellipse at 100% 0,color-mix(in srgb,var(--guide-glow) 25%,transparent),transparent 43%),linear-gradient(155deg,var(--rl-v4-glint),transparent 46%),var(--rl-v4-surface);border-color:color-mix(in srgb,var(--guide-glow) 32%,var(--rl-v4-edge));padding:14px}
 :host([data-theme]) main #guidePane h2::before{background:var(--guide-tone)}
 :host([data-theme]) main #guideCategories{gap:7px;margin:0 0 8px}
 :host([data-theme]) main #guideCategories button[aria-pressed=true]{background:color-mix(in srgb,var(--guide-glow) 25%,var(--rl-v4-surface))!important;border-color:var(--guide-tone)!important;color:var(--rl-v4-ink)!important;-webkit-text-fill-color:currentColor!important;box-shadow:inset 0 2px var(--guide-tone)!important}
 :host([data-theme]) main #guideList{gap:0;border-top:1px solid var(--rl-v4-edge)}
 :host([data-theme]) main #guideList button[data-guide]{background:transparent!important;border:0!important;border-bottom:1px solid var(--rl-v4-edge)!important;border-radius:0!important;box-shadow:none!important;color:var(--rl-v4-ink)!important;-webkit-text-fill-color:currentColor!important}
 :host([data-theme]) main #guideList button[data-guide] .pr-guide-item-copy small{color:var(--rl-v4-muted)!important}
 :host([data-theme]) main #guideList button[data-guide]::after{color:var(--guide-tone)}
 :host([data-theme]) main #guideDetail .pr-guide-safety{background:color-mix(in srgb,var(--guide-glow) 13%,var(--rl-v4-detail));border:0;border-inline-start:3px solid var(--guide-tone);border-radius:0 10px 10px 0;padding:12px;margin:12px 0 16px}
 :host([data-theme]) main #guideDetail .guide-figures{padding:7px;border:1px solid var(--rl-v4-edge);border-radius:13px;background:var(--rl-v4-detail)}
 :host([data-theme]) main #guideDetail .guide-figures figure{background:transparent;border-radius:0;padding:0}
 :host([data-theme]) main #guideDetail .guide-figures img{border-radius:8px;background:#edf3f1}
 :host([data-theme]) main #guideDetail .guide-figures figcaption{color:var(--rl-v4-ink);font-weight:650}
 :host([data-theme]) main #guideDetail .guide-link strong{color:var(--guide-tone)}
 :host([data-theme]) main #guideBackTop{background:transparent;border:1px solid var(--rl-v4-edge);border-radius:10px;color:var(--rl-v4-ink)}
 :host([data-theme]) main .pr-week{background:repeating-linear-gradient(135deg,transparent 0 11px,color-mix(in srgb,var(--pr-calendar) 23%,transparent) 11px 12px,transparent 12px 20px) right top/112px 54px no-repeat,radial-gradient(ellipse at 100% 0,color-mix(in srgb,var(--pr-calendar) 24%,transparent),transparent 45%),linear-gradient(140deg,var(--rl-v4-glint),transparent 65%),var(--rl-v4-surface)}
 :host([data-theme]) main .pr-week #week button[data-day]{border-radius:9px!important;box-shadow:none!important}
 :host([data-theme]) main .pr-week #week button[data-day][aria-pressed=true]{box-shadow:inset 0 0 0 1px var(--rl-theme-selected-border)!important}
 :host([data-theme]) main #reviewPanel .metrics b{font-size:1.42rem;font-weight:750;letter-spacing:-.025em}
 :host([data-theme]) main #reviewPanel .metrics>div{padding-block:8px}
 :host([data-theme]) main #editPanel{background:radial-gradient(ellipse at 100% 0,color-mix(in srgb,var(--pr-editor) 22%,transparent),transparent 38%),linear-gradient(155deg,var(--rl-v4-glint),transparent 50%),var(--rl-v4-surface)}
}

/* P5 — semantic spacing: label 4, item 8, group 12, section 16. */
@media screen {
 :host([data-theme]) main{--pr-label-gap:4px;--pr-item-gap:8px;--pr-group-gap:12px;--pr-section-gap:16px}
 :host([data-theme]) main #planPane>.pr-week,:host([data-theme]) main #planPane>.pr-save,:host([data-theme]) main #planPane>.pr-planning-help{margin-block-start:var(--pr-section-gap)}
 :host([data-theme]) main #planPane>.workspace{margin-block-start:var(--pr-section-gap);gap:var(--pr-section-gap)}
 :host([data-theme]) main #editPanel>h2{margin:0 0 var(--pr-group-gap)}
 :host([data-theme]) main #editPanel .field{gap:var(--pr-label-gap);margin:0}
 :host([data-theme]) main #editPanel #fields>h3{margin:var(--pr-group-gap) 0 var(--pr-item-gap)!important}
 :host([data-theme]) main #editPanel #fields>.grid{gap:var(--pr-item-gap)}
 :host([data-theme]) main #editPanel #fields>label.field{margin:var(--pr-group-gap) 0 0!important}
 :host([data-theme]) main #editPanel #plannedEffortHint{margin:var(--pr-item-gap) 0 0;padding-block:2px}
 :host([data-theme]) main #editPanel .pr-effort-source{margin:var(--pr-label-gap) 0 0}
 :host([data-theme]) main #editPanel .pr-effort-source a{padding-block:8px;min-height:44px;display:inline-flex;align-items:center}
 :host([data-theme]) main #editPanel #openPlanTips{margin-top:var(--pr-group-gap)!important}
 :host([data-theme]) main #editPanel #inputError:empty{margin:0}
 :host([data-theme]) main #editPanel #inputError:not(:empty){margin:var(--pr-item-gap) 0 0}
 :host([data-theme]) main #reviewPanel>h2{margin:0 0 var(--pr-group-gap)}
 :host([data-theme]) main #reviewPanel .metrics{column-gap:var(--pr-group-gap)}
 :host([data-theme]) main #reviewPanel .pr-review-more{margin-top:var(--pr-item-gap)}
 :host([data-theme]) main .pr-save>.pr-management{margin-top:var(--pr-item-gap)}
 :host([data-theme]) main #guidePane>p:first-child{margin:var(--pr-group-gap) 0 var(--pr-item-gap)}
 :host([data-theme]) main #guidePane .pr-guide-picker{margin-top:0}
 :host([data-theme]) main #guidePane .pr-guide-picker h2{margin:0 0 var(--pr-group-gap)}
 :host([data-theme]) main #guideCategories{margin:0 0 var(--pr-group-gap);gap:var(--pr-item-gap)}
 :host([data-theme]) main #guideList{margin:0;gap:0}
 :host([data-theme]) main #guideList button[data-guide]{padding:10px 6px!important;gap:var(--pr-group-gap)}
 :host([data-theme]) main #guideList .pr-guide-item-copy{gap:var(--pr-label-gap)}
 :host([data-theme]) main #guideDetail{margin-top:var(--pr-section-gap)}
 :host([data-theme]) main #guideDetail #guideBackTop{margin:0 0 var(--pr-section-gap)}
 :host([data-theme]) main #guideDetail #guideTitle{margin:0 0 var(--pr-label-gap)}
 :host([data-theme]) main #guideDetail #guideGoal{margin:0 0 var(--pr-section-gap)}
 :host([data-theme]) main #guideDetail .pr-guide-safety{padding:var(--pr-group-gap);margin:0 0 var(--pr-section-gap)}
 :host([data-theme]) main #guideDetail .pr-guide-safety h3{margin:0 0 var(--pr-item-gap)}
 :host([data-theme]) main #guideDetail .pr-guide-safety p{margin:0 0 var(--pr-item-gap)}
 :host([data-theme]) main #guideDetail .pr-guide-safety p:last-child{margin-bottom:0}
 :host([data-theme]) main #guideDetail>h3{margin:0 0 var(--pr-item-gap)}
 :host([data-theme]) main #guideDetail .guide-figures{margin:0 0 var(--pr-item-gap);gap:var(--pr-item-gap);padding:var(--pr-item-gap)}
 :host([data-theme]) main #guideDetail .guide-figures figure{gap:var(--pr-label-gap)}
 :host([data-theme]) main #guideDetail .guide-figures figcaption{padding:2px 2px 4px}
 :host([data-theme]) main #guideDetail #guideBasic{margin:0 0 var(--pr-item-gap)}
 :host([data-theme]) main #guideDetail #guideBasic+p{margin:0 0 var(--pr-section-gap)}
 :host([data-theme]) main #guideDetail>h3+p{margin:0 0 var(--pr-item-gap)}
 :host([data-theme]) main #guideDetail .guide-links{gap:0;margin:0 0 var(--pr-group-gap)}
 :host([data-theme]) main #guideDetail .guide-links a{padding:var(--pr-item-gap) 4px}
 :host([data-theme]) main #guideDetail #guideLimit{margin:0 0 var(--pr-item-gap)}
 :host([data-theme]) main #guideDetail #guideEnd{margin-top:var(--pr-group-gap)!important}
}

/* P5.1 — local row variant inside the existing important control layer. */
@layer rl-control-contract {
 @media screen {
  :host([data-theme]) main #guideList button[data-guide]{
   background:transparent!important;border:0!important;border-block-end:1px solid var(--rl-v4-edge)!important;
   border-radius:0!important;box-shadow:none!important;min-height:80px!important;
   color:var(--rl-v4-ink)!important;-webkit-text-fill-color:currentColor!important;
  }
  :host([data-theme]) main #guideList button[data-guide]:last-child{border-block-end:0!important}
  :host([data-theme]) main #guideList button[data-guide] .pr-guide-item-copy small{color:var(--rl-v4-muted)!important}
  :host([data-theme]) main #guideList button[data-guide]:focus-visible{outline:3px solid var(--rl-theme-focus)!important;outline-offset:-3px!important}
  @media (hover:hover) and (pointer:fine){
   :host([data-theme]) main #guideList button[data-guide]:hover{background:color-mix(in srgb,var(--guide-glow) 15%,transparent)!important}
  }
  @media (forced-colors:active){
   :host([data-theme]) main #guideList button[data-guide]{color:ButtonText!important;border-block-end-color:ButtonText!important;background:Canvas!important}
   :host([data-theme]) main #guideList button[data-guide] .pr-guide-item-copy small,:host([data-theme]) main #guideList button[data-guide]::after{color:ButtonText!important}
   :host([data-theme]) main #guideList button[data-guide]:focus-visible{outline-color:Highlight!important}
  }
 }
}
@media screen {
 :host([data-theme]) main :is(#distributionReview,#historyReview,#energyDetails,#planningHelp>details)>summary{min-height:44px;align-content:center;padding-block:8px;line-height:1.45}
 :host([data-theme]) main :is(#distributionReview,#historyReview,#energyDetails,#planningHelp>details)>summary:focus-visible{outline:3px solid var(--rl-theme-focus);outline-offset:2px}
 :host([data-theme]) main #energyDetails label.check{min-height:44px;align-items:center;margin:4px 0;padding-block:6px}
 :host([data-theme]) main :is(#historyReview,#energyDetails,#planningHelp .guide-info)>a{display:flex;width:fit-content;max-width:100%;min-height:44px;align-items:center;padding-block:6px;overflow-wrap:anywhere}
 :host([data-theme]) main #historyReview>a{margin-block-start:4px}
 @media (forced-colors:active){
  :host([data-theme]) main :is(#distributionReview,#historyReview,#energyDetails,#planningHelp>details)>summary:focus-visible{outline-color:Highlight}
 }
}

/* D4b: distinguish saving a plan from importing a hypothetical layout.
   No automatic motion and no change to the plan/confirmation logic. */
@media screen and (forced-colors:none) and (prefers-contrast:no-preference){
 :host([data-theme=light]) main .pr-save #save:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled){
  --rl-button-variant-fill:#92d0ba;--rl-button-variant-glint:linear-gradient(155deg,#cdeee1,#92d0ba 58%,#6db9a5);--rl-button-variant-edge:#427e70;--rl-button-primary-ink:#173f36;
 }
 :host([data-theme=dark]) main .pr-save #save:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled){
  --rl-button-variant-fill:#23594f;--rl-button-variant-glint:linear-gradient(155deg,#1a4944,#23594f 58%,#2c6d60);--rl-button-variant-edge:#79c1ae;--rl-button-primary-ink:#f5fff9;
 }
 :host([data-theme=light]) main #example:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled){
  --rl-button-variant-fill:#dce5ed;--rl-button-variant-glint:linear-gradient(155deg,#f6f8fb,#dce5ed 58%,#bccddc);--rl-button-variant-edge:#738da5;--rl-button-primary-ink:#30495d;
 }
 :host([data-theme=dark]) main #example:not(:disabled,[aria-disabled=true],[aria-invalid=true],.e4-disabled){
  --rl-button-variant-fill:#35495b;--rl-button-variant-glint:linear-gradient(155deg,#263747,#35495b 58%,#445b70);--rl-button-variant-edge:#8ba5b9;--rl-button-primary-ink:#f3f9fc;
 }
}
`;
