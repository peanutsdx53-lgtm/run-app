import {translateOptInActionText} from './actionCopyKeys.js?v=20261202.2.19';
import {ENGLISH_RECORD_HISTORY_COPY} from './englishRecordHistoryCopy.js?v=20261213.publication13';
import {ENGLISH_RESULT_COPY} from './englishResultCopy.js?v=20261203.4';
import {ENGLISH_GPS_EXPLORATION_COPY} from './englishGpsExplorationCopy.js?v=20261202.2.43';
import {ENGLISH_SETTINGS_COPY} from './englishSettingsCopy.js?v=20261202.2.44';
import {ENGLISH_GUIDE_COPY} from './englishGuideCopy.js?v=20261202.2.44';
import {ENGLISH_SHARING_COPY} from './englishSharingCopy.js?v=20261213.publication13';
import {ENGLISH_ERRORS_COPY} from './englishErrorsCopy.js?v=20261202.2.46';
import {ENGLISH_ONBOARDING_COPY} from './englishOnboardingCopy.js?v=20261213.publication13';
import {ENGLISH_RECORDING_COPY} from './englishRecordingCopy.js?v=20261213.publication13';
import {ENGLISH_CONDITIONS_COPY} from './englishConditionsCopy.js?v=20261213.publication13';
import {ENGLISH_HOME_DATA_COPY} from './englishHomeDataCopy.js?v=20261213.publication13';
import {ENGLISH_BACKUP_COPY} from './englishBackupCopy.js?v=20261202.2.35';
import {ENGLISH_GPS_COPY} from './englishGpsCopy.js?v=20261213.publication13';
import {ENGLISH_ANNOTATION_COPY} from './englishAnnotationCopy.js?v=20261213.publication13';
import {ENGLISH_INQUIRY_COPY} from './englishInquiryCopy.js';
import {ENGLISH_APP_SHELL_COPY} from './englishAppShellCopy.js?v=20261213.publication13';
import {ENGLISH_CONTEXTUAL_COPY,translateContextualText} from './englishContextualCopy.js?v=20261213.publication13';

/* English interface: explicit, offline display phrase mappings. Never translate saved
 * user text, record IDs, scientific numbers, consent or legal document bodies.
 * The Japanese app remains the canonical source of UI behavior and evidence. */
export const ENGLISH_UI_TEXT=Object.freeze({
 "追記の内容に不正な値または重複があります": "The additional information contains invalid or duplicate entries.",
 "追記の履歴が既存の記録と一致しません": "The additional information history conflicts with existing records.",
 "追記が既存の記録と重複しています": "The additional information conflicts with an existing entry.",
 "保存操作または本人が申告した時点を確認できません": "The save operation or reported time could not be verified.",
 "追記の履歴情報が正しくありません": "The additional information history is invalid.",
 "同じ追記の履歴がすでに存在します": "The same additional information entry already exists.",
 "追記の保存を確認できません。前回の保存結果を読み直してから再試行してください": "The additional information save could not be verified. Recheck the previous save before retrying.",
 "対象の保存操作を確認できません": "The save operation could not be verified.",
 "保存操作の履歴を読み取れません": "The save history could not be read.",
 "同じ記録または日付に異なる内容があります。現在の記録を保護しました": "Different content exists for the same record or date. Your current records are protected.",
 "同じGPS記録に異なる内容があります": "The same GPS record contains different content.",
 "対象の記録と情報の出所を確認できません": "The selected record and its source could not be verified.",
 "元のGPS記録の指定に不整合または重複があります": "The original GPS record selection is inconsistent or duplicated.",
 "自由記述の履歴情報が正しくありません": "The note history is invalid.",
 "対象の自由記述を確認できません": "The selected note could not be verified.",
 "同じ保存操作が重複しています": "The same save operation is duplicated.",
 "同じ元のGPS記録に異なる内容があります": "Different content exists for the same original GPS record.",
 "別の自由記述と保存履歴が重複しています": "The save history overlaps with a different note.",
 "対象の保存済みGPS記録を確認できません": "The selected saved GPS record could not be verified.",
 "GPS記録の保存操作が正しくありません": "The GPS save operation is invalid.",
 "前回の保存操作の記録が見つかりません": "No record was found for the previous save.",
 "前回の保存内容またはコース詳細の保存選択が一致しません。履歴を確認してください": "The previous save content or route detail choice does not match. Check your history.",
 "バックアップ内の記録に重複または不整合があります": "Records in the backup are duplicated or inconsistent.",
 "記録数の上限を超えるか、同じ記録に異なる内容があります": "The record limit is exceeded or the same record contains different content.",
 "自由記述の保存操作を確認できません": "The note save operation could not be verified.",
 "保存操作を安全に準備できません": "The save operation could not be prepared safely.",
 "同じ保存操作がすでに行われています": "The same save operation has already been performed.",
 "保存操作の内容を確認できません": "The save operation could not be verified.",
 "前回の保存操作と入力内容が一致しません。履歴を確認してください": "The entry does not match the previous save. Check your history.",
 "記録の保存を安全に準備できないため保存を中止しました": "Saving was stopped because the record could not be prepared safely.",
 "対象の記録を確認できません": "The selected record could not be verified.",
 "同じ元の記録に異なる内容があります": "Different content exists for the same original record.",
 "対象の記録またはその種類が正しくありません": "The selected record or its type is invalid.",
 "対象の記録とその種類が一致しません": "The selected record does not match its type.",
 "対象の記録が指定されていません": "No record was selected.",
 "以前の文章を保持し、本人の言葉だけを修正します。元の走行との関連は変更しません。": "Previous text is kept. Editing your note does not change its link to the original activity.",
 "関連する走行記録：": "Linked activity:",
 "関連する走行記録あり": "Linked to an activity",
 "関連する走行記録を確認できません": "The linked activity could not be verified",
 "走行記録に関連づけていないメモ": "Note not linked to an activity",
 "メモを修正": "Edit note",
 "この走行の気づきだけを表示しています。": "Showing Notes Linked to This Activity Only.",
 "すべてのメモを表示しています。記録に結びついた文章は、その記録と区別して扱います。": "Showing All Notes. Each Activity-Linked Note Retains Its Original Activity.",
 "元の走行が見つかりません。以前に結びつけたメモは残っています。": "The Original Activity Is Missing. Its Notes Remain Available.",
 "この範囲にはまだメモがありません。記録を変更したり、ほかの走行の文章を移したりしません。": "No Notes in This Scope. We Do Not Reassign Notes from Other Activities.",
 "走行記録と振り返り": "Running Records & Reflection",
 "ホーム": "Home",
 "記録": "Record",
 "結果": "Results",
 "記録詳細へ": "Record details",
 "‹ 記録詳細へ": "‹ Record details",
 "項目一覧へ": "Back to fields",
 "申告内容": "Report content",
 "いつの経験について？": "When was the experience?",
 "どの時点の感覚？": "When was the feeling?",
 "以前の申告の管理": "Manage previous report",
 "記録時の値は保持し、後日の申告を別に保存します。距離・時間・文献参考値は変わりません。": "Original values are kept. Later reports are saved separately. Distance, time and literature reference values do not change.",
 "履歴": "History",
 "学習": "Learning",
 "補助教材": "Supplementary Lesson",
 "設定": "Settings",
 "コンディションの歩み": "Condition History",
 "記録を始める": "Start Recording",
 "追加情報": "Additional Information",
 "環境": "Environment",
 "動的結果": "Dynamic GPS Results",
 "記録の後日補完": "Add Information Later",
 "測定": "Measurement",
 "GPSの疲労感": "GPS Fatigue Response",
 "コース設計": "Course Planning",
 "部位詳細": "Body Region Details",
 "メニュー": "Menu",
 "スマートフォンのメニュー": "Mobile menu",
 "走行結果": "Running results",
 "GPS動的結果": "Dynamic GPS results",
 "走りの記録": "Your Running Records",
 "身体のしくみ": "How the Body Works",
 "コースと環境": "Course & Environment",
 "疲れと回復": "Fatigue & Recovery",
 "暮らしと気持ち": "Life & Feelings",
 "走る前後の工夫": "Before & After Runs",
 "目的と楽しみ方": "Goals & Enjoyment",
 "足・膝・股関節": "Feet, Knees & Hips",
 "上り坂・下り坂": "Uphill & Downhill",
 "路面": "Surface",
 "疲れの感じ方": "How Fatigue Feels",
 "睡眠": "Sleep",
 "ウォームアップ": "Warm-up",
 "今日": "Today",
 "保存済み": "Saved",
 "未回答": "Not answered",
 "不明": "Unknown",
 "任意": "Optional",
 "確認": "Review",
 "保存": "Save",
 "変更": "Change",
 "編集": "Edit",
 "削除": "Delete",
 "閉じる": "Close",
 "続ける": "Continue",
 "開始": "Start",
 "停止": "Stop",
 "一時停止": "Pause",
 "再開": "Resume",
 "完了": "Finish",
 "詳細": "Details",
 "全期間": "All time",
 "今月": "This month",
 "すべて": "All",
 "なし": "None",
 "はい": "Yes",
 "いいえ": "No",
 "標準": "Standard",
 "利用者情報": "Profile Information",
 "位置情報": "Location",
 "対応予定": "Planned",
 "使用中": "In use",
 "利用可能": "Available",
 "回答しない": "Prefer not to answer",
 "表示名": "Display name",
 "身長": "Height",
 "体重": "Weight",
 "年齢帯": "Age range",
 "変更可能": "Adjustable",
 "案内": "Information",
 "この端末に保存されます": "Stored on this device",
 "時間": "Time",
 "歩数": "Steps",
 "記録日": "Record Date",
 "走行距離": "Distance Recorded",
 "疲労感": "Perceived Fatigue",
 "運動前後の疲労感（本人回答）": "Before/After Fatigue (self-reported)",
 "手入力": "Manual Entry",
 "GPS測定": "GPS Measurement",
 "保存して続ける": "Save & Continue",
 "記録を確認": "Review Record",
 "記録を保存": "Save Record",
 "記録の確認": "Review Record",
 "保存済みの記録": "Saved Records",
 "保存した記録": "Saved Record",
 "結果を開く　›": "Open Results ›",
 "記録はありません": "No records yet",
 "部位の参考値": "Region Reference Values",
 "文献の根拠と条件": "Research Source & Conditions",
 "文献条件にもとづく参考情報": "Reference information subject to study conditions",
 "部位を選ぶ": "Select a Region",
 "算出できません": "Unavailable",
 "未取得": "Not available",
 "数値を隠す": "Hide Values",
 "図に数値を表示": "Show Values on Diagram",
 "タップで部位を確認": "Tap a region to inspect",
 "身体": "Body",
 "過去と比較": "Compare Past Records",
 "比較する記録": "Comparison Record",
 "今回の記録": "Current Record",
 "比較する部位": "Select Region",
 "比較値の算出条件と限界": "Calculation Conditions & Limits",
 "比較できない理由": "Why Comparison Is Unavailable",
 "同一部位": "Same Region",
 "前後の疲れ": "Before & After Fatigue",
 "比較する記録はありません": "No comparison record selected",
 "今後の記録を振り返れます": "You can review future records",
 "後で": "Later",
 "更新する": "Update",
 "再読み込み": "Reload",
 "画面を準備しています": "Preparing the screen",
 "画面の準備を続けています": "Still preparing the screen",
 "通常より時間がかかっています": "This is taking longer than usual",
 "ホーム画面に追加する": "Add to Home Screen",
 "インストールする": "Install",
 "履歴を見る": "View History",
 "記事を見る": "View Articles",
 "学ぶ": "Learn",
 "学習を始める": "Start Learning",
 "一般知識": "General Knowledge",
 "体験を振り返る": "Reflect on Your Experience",
 "保存しない": "Do Not Save",
 "GPSが測定した疲労感ではなく、本人の回答です。入力操作時刻は評価・発生時刻の実測ではないため、時間的な差や原因は判定しません。未回答は「—」で、0と区別します。": "Fatigue is self-reported, not measured by GPS. Input timestamps do not establish when fatigue occurred. Timing differences or causes cannot be inferred. Unanswered (—) is distinct from a valid zero.",
 "この部位の参考値は算出できません": "No reference value is available for this region",
 "保存前：部位別値は未表示": "Before saving: no region values shown",
 "文献参考値の適用条件": "Research reference applicability",
 "医学的な診断ではありません": "Not a medical diagnosis",
 "身体負荷の実測ではありません": "Not a direct measurement of physical load",
 "この走行の記録を確認する": "Review This Activity Record",
 "この疲れの回答をどう捉えた？": "How Do You Interpret This Fatigue Response?",
 "そのときの経験について何が気になりますか？": "What Do You Wonder About That Experience?",
 "記録と関連づけず一般テーマを見る": "Browse General Topics Without Linking This Record",
 "出所：GPSの保存記録": "Source: Saved GPS Record",
 "このGPS記録へ戻る": "Return to This GPS Record",
 "気付き": "Observations",
 "次回の確認": "Next Questions",
 "問いを残す": "Save a Question",
 "メモを保存": "Save Notes",
 "記述は任意です。": "Writing is optional.",
 ...ENGLISH_RECORD_HISTORY_COPY,
 ...ENGLISH_RESULT_COPY,
 ...ENGLISH_GPS_EXPLORATION_COPY,
 ...ENGLISH_SETTINGS_COPY,
 ...ENGLISH_GUIDE_COPY,
 // Shared interface phrases; not a lesson translation path.
 "Li, Dey & Forlizzi（2011）": "Li, Dey and Forlizzi (2011)",
 "次は走るときの股関節の動きを意識してみたい": "Next time I might pay attention to hip motion while running",
 "足首の動きについてもう少し調べたい": "I would like to learn more about ankle movement",
 "次は上りと下りで感じ方を確かめたい": "Next time I might compare how uphill and downhill sections feel",
 "坂道のある日とない日の記録を見比べたい": "I would like to compare records from routes with and without hills",
 "次は起床時の調子も記録してみたい": "Next time I might also record how I feel on waking",
 "睡眠の記録を数日分見返してみたい": "I would like to review several days of sleep records",
 "出所": "Source",
 "欠測": "Missing Data",
 "後日申告": "Later Self-report",
 "文献参考値": "Research References",
 "記事": "Articles",
 "記事とメモ": "Articles & Notes",
 "本人が入力した情報": "User-Entered Information",
 "選んでください": "Please Select",
 "理由を確認": "Review Reason",
 "読取失敗": "Read Failure",
 "本人の後日申告": "The Person's Retrospective Report",
 "確認しましょう。": "Review this. ",
 "使い方": "How to Use Learning",
 "教材": "Lesson",
 "Suzuki & Arai（2026）": "Suzuki and Arai (2026)",
 "きつさ・疲労感・休養": "Exertion, Fatigue and Rest",
 "運動中の努力・疲労感・休養": "Exertion, Fatigue and Rest",
 "平均ペースと区間ペース": "Average Pace and Split Pace",
 "一定の配分": "Even Pacing",
 "体験": "Try It",
 "5分30秒/km": "5 minutes 30 seconds/km",
 "身体の動き": "Body Movement",
 "記録の読み方": "Interpreting Records",
 "股関節": "Hip",
 "膝": "Knee",
 "足関節": "Ankle",
 "脚の関節": "Leg Joints",
 "測定方法": "Measurement Methods",
 "練習": "Exercise",
 "記事へ": "Go to Articles",
 "接地": "Foot Strike",
 "支持期": "Stance",
 "離地": "Toe-Off",
 "遊脚期": "Swing",
 "次の接地": "Next Foot Strike",
 "Fukuchiら（2017）": "Fukuchi et al. (2017)",
 "Gazendam・Hof（2007）": "Gazendam and Hof (2007)",
 "地面から受ける力": "Forces From the Ground",
 "走行中": "During Running",
 "走行後": "After Running",
 "生活・睡眠": "Daily Life and Sleep",
 "感じ方": "How It Feels",
 "要約": "Abstract",
 "原著": "Original Study",
 "自転車運動": "Cycling Exercise",
 "Micklewrightら（2017）": "Micklewright et al. (2017)",
 "Walshら（2021）": "Walsh et al. (2021)",
 "目標：": "Goal:",
 "部分練習": "Short Exercise",
 "計算された情報": "Calculated Information",
 "文献からの参考情報": "Research Reference Information",
 "研究文献の参考値": "Reference Value From a Research Publication",
 "適用範囲外の不算出": "Not Calculated: Outside Applicability",
 "基礎": "Basics",
 "ヒントを見る": "Show Hint",
 "研究の例": "Research Examples",
 "筋電図（EMG）": "Electromyography (EMG)",
 "表面筋電図（EMG）": "Surface EMG",
 "ヒント": "Hint",
 "睡眠と生活": "Sleep and Daily Life",
 "正解。": "Correct. ",
 "確かめましょう。": "Review this. ",
 "理由を確認する": "Review the Reason",
 ...ENGLISH_SHARING_COPY,
 ...ENGLISH_ERRORS_COPY,
 ...ENGLISH_ONBOARDING_COPY,
 ...ENGLISH_RECORDING_COPY,
 ...ENGLISH_CONDITIONS_COPY,
 ...ENGLISH_HOME_DATA_COPY,
 ...ENGLISH_BACKUP_COPY,
 ...ENGLISH_GPS_COPY,
 ...ENGLISH_ANNOTATION_COPY,
 ...ENGLISH_INQUIRY_COPY,
 ...ENGLISH_APP_SHELL_COPY,
 ...ENGLISH_CONTEXTUAL_COPY,
 "記録の選択と比較の範囲": "Record Selection and Comparison Scope",
 "別の走行や数値に自動で差し替えません。比較は結果画面で本人が選んだ記録に限ります。": "No other run or value is substituted automatically. Comparisons are limited to the records you choose in Results.",
 "任意のメモについて": "About Optional Notes",
 "メモを読み取れません。保存済みのデータは変更していません。": "Saved notes could not be read. Existing data was not changed.",
 "Fukuchi ほか（2017）": "Fukuchi et al. (2017)",
 "Walsh ほか（2021）": "Walsh et al. (2021)"
});
export function translateUiText(text,context={}){
 const raw=String(text??'');const trimmed=raw.trim();
 if(context.element?.closest?.('[data-user-authored]'))return raw;
 // this card describes one selected region. The conditions screen
 // uses the same Japanese words for a multiple-region picker, so its plural
 // English dictionary entry must remain untouched.
 if(trimmed==='手入力'&&context.element?.matches?.('.hx-source-controls button[data-record-source="MANUAL"]'))return raw.replace(trimmed,'Manual');
 // Only on Course editor: preserve long wording elsewhere and full surface aria-labels.
 const e=context.element;
 // History's month scope refers to the displayed calendar month, not today.
 // Restrict these labels and counts to system-owned history elements.
 if(!context.attribute&&e?.matches?.('.hx-scope button[data-history-scope="month"]')&&trimmed==='この月')return raw.replace(trimmed,'Displayed Month');
 if(!context.attribute&&e?.matches?.('.hx-active-conditions > span')&&trimmed==='この月を表示')return raw.replace(trimmed,'Displayed Month');
 if(!context.attribute&&e?.matches?.('.hx-scope-hint')&&trimmed==='この月の記録を検索中')return raw.replace(trimmed,'Searching the Displayed Month');
 if(!context.attribute&&e?.matches?.('.results-counter > span > strong')&&trimmed==='この月の記録')return raw.replace(trimmed,'Records in Displayed Month');
 if(!context.attribute&&e?.matches?.('.timeline .empty > strong')&&trimmed==='この月の記録はありません')return raw.replace(trimmed,'No Records in Displayed Month');
 if(!context.attribute&&e?.matches?.('.results-counter > span:last-child')){
  const count=trimmed.match(/^(\d+)件$/);
  if(count)return raw.replace(trimmed,count[1]+(count[1]==='1'?' Record':' Records'));
 }
 if(context.attribute==='aria-label'&&e?.matches?.('.calendar-panel [data-day]')){
  const count=trimmed.match(/^(\d{1,2})日、(\d+)件$/);
  if(count&&e.getAttribute('data-day')===count[1])return raw.replace(trimmed,'Day '+count[1]+', '+count[2]+(count[2]==='1'?' record':' records'));
 }
 // Calendar selection is a system-owned state, not user-entered text.
 // Bind dynamic labels to the actual pressed day; leave mismatches unchanged.
 if(!context.attribute&&e?.matches?.('.calendar-footer > span,.results-counter > span > strong')){
  const footer=e.matches('.calendar-footer > span');
  const match=trimmed.match(footer?/^(\d{1,2})日を選択中$/:/^(\d{1,2})日の記録$/);
  const day=e.getRootNode?.()?.querySelector?.('.calendar-panel [data-day][aria-pressed="true"]')?.getAttribute('data-day');
  if(match&&day===match[1]&&Number(day)>=1&&Number(day)<=31){
   return raw.replace(trimmed,footer?'Day '+day+' selected':'Records for Day '+day);
  }
 }
 if(!context.attribute&&e?.matches?.('.calendar-footer button[data-clear-day]')&&trimmed==='解除')return raw.replace(trimmed,'Clear Date');
 // Month-jump buttons are system UI, not free text. Match the exact
 // target month before translating the label (no change to the stored date).
 if(!context.attribute&&e?.matches?.('button[data-jump-month]')){
  const m=trimmed.match(/^(\d{4})年(\d{1,2})月の記録を見る$/);
  if(m&&Number(m[2])>=1&&Number(m[2])<=12&&e.getAttribute('data-jump-month')===m[1]+'-'+m[2].padStart(2,'0')){
   const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
   return raw.replace(trimmed,'View Records in '+months[Number(m[2])-1]+' '+m[1]);
  }
 }
 // Only the system-rendered history row date; verify it against its saved ISO
 // datetime. A user's course name, note or search query is not a date label.
 if(!context.attribute&&e?.matches?.('.hx-entry-month')){
  const m=trimmed.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/);
  const iso=m&&m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
  const date=e.closest('.entry')?.querySelector('time.datebox[datetime]')?.getAttribute('datetime');
  if(m&&date===iso&&Number(m[2])>=1&&Number(m[2])<=12&&Number(m[3])>=1&&Number(m[3])<=31){
   const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
   return raw.replace(trimmed,months[Number(m[2])-1]+' '+Number(m[3])+', '+m[1]);
  }
 }

 if(trimmed==='GPS測定はスマートフォン専用です'&&e?.closest?.('.gps-platform-unavailable'))return raw.replace(trimmed,'GPS: Smartphones Only');
 // History dates combine a fixed UI label with the exact stored calendar date.
 // Translate only the accessible name; never reinterpret or rewrite the date.
 if(context.attribute==='aria-label'&&e?.matches?.('time.datebox[datetime]')){
  const dateLabel=trimmed.match(/^(走行日|休養日)：(\d{4})年(\d{1,2})月(\d{1,2})日$/);
  if(dateLabel){
   const iso=dateLabel[2]+'-'+dateLabel[3].padStart(2,'0')+'-'+dateLabel[4].padStart(2,'0');
   if(e.getAttribute('datetime')===iso)
    return raw.replace(trimmed,(dateLabel[1]==='走行日'?'Activity Date':'Rest Day Date')+': '+iso);
  }
 }
 if(context.attribute==='aria-label'&&e?.matches?.('.rv-course [data-rv-grade],.rv-course [data-rv-surface-mode]')){
  const full={'上り・下りの距離割合を設定':'Set Uphill and Downhill Distance Shares',
   '区間ごとの坂道を設定':'Set Gradients by Segments',
   '路面を1種類選択':'Select a Single Surface',
   '複数路面の距離割合を設定':'Set Distance Shares for Multiple Surfaces'};
  if(Object.hasOwn(full,trimmed))return raw.replace(trimmed,full[trimmed]);
 }
 if(context.attribute==='placeholder'&&trimmed==='未入力'&&
    e?.matches?.('.rv-course [data-rv-slope-number],.rv-course [data-rv-surface-value]'))
  return raw.replace(trimmed,'—');
 if(e?.matches?.('.rv-course .rv-fine-top > strong')&&trimmed.endsWith('を調整')){
  const base=trimmed.slice(0,-3);
  const labels={'上り':'Uphill','下り':'Downhill','舗装路':'Paved Road',
   '陸上トラック':'Athletics Track','トレッドミル':'Treadmill',
   '締まった土道':'Compacted Dirt','不整地トレイル':'Uneven Trail',
   '天然芝':'Natural Grass','人工芝':'Artificial Turf','砂地':'Sand'};
  if(Object.hasOwn(labels,base))return raw.replace(trimmed,'Adjust '+labels[base]);
 }
 if(e?.matches?.('.rv-course [data-rv-grade]')&&trimmed==='割合')return raw.replace(trimmed,'By %');
 if(e?.matches?.('.rv-course [data-rv-surface-mode]')){
  const aliases={'1種類':'Single','複数・割合':'Mixed %'};
  if(Object.hasOwn(aliases,trimmed))return raw.replace(trimmed,aliases[trimmed]);
 }
 if(e?.matches?.('.rv-course .rv-surface-tile span:first-child')){
  const aliases={'陸上トラック':'Running Track','締まった土道':'Packed Dirt'};
  if(Object.hasOwn(aliases,trimmed))return raw.replace(trimmed,aliases[trimmed]);
 }
 if(trimmed==='選択中の部位'&&
    context.element?.matches?.('.rv4-reading > small')&&
    context.element?.closest?.('.rv4-body'))return raw.replace(trimmed,'Selected Region');
 // explicit labels opt into stable action IDs; all existing legacy
 // exact-phrase mapping and context-specific scientific terms remain intact.
 const keyed=translateOptInActionText(trimmed,context);
 if(keyed!==null)return raw.replace(trimmed,keyed);
 // System-generated course summary fragments need their local grammar and
 // consistent labels, even when the general dictionary has a matching word.
 if(!context.attribute&&e?.matches?.('[data-rv-preset-grade],[data-rv-preset-surface],[data-rv-summary-slope],[data-rv-summary-surface],[data-rv-course-count]')){
  const local=translateContextualText(trimmed,context);if(local!==null)return raw.replace(trimmed,local);
 }
 // Achievement detail only: compact readable labels and complete accessible names.
 if(e?.closest?.('.hx-ach-dialog')){
  if(e.matches('.hx-ach-phrase')&&!context.attribute){if(trimmed==='30分以上')return '30+ min';if(trimmed==='の走行')return ' run';}
  const copy={'保存済み手入力走行':'Saved manual runs','累計走行距離':'Total running distance','4つの節目':'Four milestones','初回の走行':'First run','30分以上の走行':'30+ min run','累計50 km':'Total 50 km','累計100 km':'Total 100 km','達成':'Reached','未達成':'Not reached','実績詳細を閉じる':'Close milestone details','保存済み手入力走行の集計':'Saved manual run totals','走行記録に基づく4つの節目':'Four milestones based on saved runs','保存済みの走行記録を読み取れません。元のデータは変更しません。':'Saved running records could not be read. Original data is unchanged.'};
  if(Object.hasOwn(copy,trimmed))return raw.replace(trimmed,copy[trimmed]);
  const count=trimmed.match(/^(\d+)\s+件$/);
  if(count&&e.matches('.hx-ach-summary strong'))return raw.replace(trimmed,count[1]+(count[1]==='1'?' run':' runs'));
  if(context.attribute==='aria-label'){
   const m=trimmed.match(/^(初回の走行記録を保存|30分以上の走行記録を保存|累計50 km|累計100 km)（(達成|未達成)）$/);
   if(m){const title={'初回の走行記録を保存':'First run saved','30分以上の走行記録を保存':'Run of at least 30 min saved','累計50 km':'Total 50 km','累計100 km':'Total 100 km'};return raw.replace(trimmed,title[m[1]]+': '+copy[m[2]]);}
  }
 }
 if(!context.attribute&&e?.matches?.('.cj-screen select[data-cj-method] option')){const short={'最新の方法':'Latest method','申告した睡眠時間':'Self-reported sleep','就床〜起床の経過時間':'Elapsed time in bed'};if(Object.hasOwn(short,trimmed))return raw.replace(trimmed,short[trimmed]);}
 const exact=Object.prototype.hasOwnProperty.call(ENGLISH_UI_TEXT,trimmed)?ENGLISH_UI_TEXT[trimmed]:null;
 const translated=exact??translateContextualText(trimmed,context);
 return translated===null?raw:raw.replace(trimmed,translated);
}
const SKIP='script,style,textarea,input,code,pre,[contenteditable], [data-legal-backdrop], .fu-doc-scroll, [data-user-authored], .rv4-note p, .focus-fact strong, .entry-caption:not([data-history-system-caption]), [data-ax-editor] [data-ax-notice], [data-report-purpose], [data-report-observation], [data-report-question], .cp-condition strong, #cp-target, .cp-report-mode-usertext';
export function startEnglishUi(doc,{language='ja'}={}){
 let selected=language==='en'?'en':'ja',queued=false;
 const seen=new WeakSet();
 const watch=new MutationObserver(()=>schedule());
 function schedule(){if(selected!=='en'||queued)return;queued=true;queueMicrotask(()=>{queued=false;renderEnglish()});}
 function renderEnglish(){if(selected!=='en')return;
  const root=doc.documentElement;
  const visit=node=>{
   if(node.nodeType===1){
    const element=node;
    // Legal consent bodies and user-authored notes must not be translated.
    if(element.closest('[data-legal-backdrop],.fu-doc-scroll'))return;
    // The new bilingual modules own their text and accessible labels.
    if(element.closest('.xc-root,.lc-root,[data-inquiry-dialog],[data-inquiry-localized],[data-onboard-localized]'))return;
    // Labels and placeholders are UI copy, but input/textarea values are user data.
    if(element.matches('input,textarea')){
     for(const attr of ['placeholder','aria-label','title']){
      const old=element.getAttribute(attr);if(old===null)continue;
      const next=translateUiText(old,{element,attribute:attr});if(next!==old)element.setAttribute(attr,next);
     }
     return;
    }
    if(element.matches(SKIP))return;
    if(element.shadowRoot){observe(element.shadowRoot);visit(element.shadowRoot);}
    for(const attr of ['aria-label','title','placeholder','alt','aria-valuetext']){
     const old=element.getAttribute(attr);if(old===null)continue;
     let next=translateUiText(old,{element,attribute:attr});
     if(next!==old)element.setAttribute(attr,next);
    }
   }else if(node.nodeType===3){
    const parent=node.parentElement;
    if(parent&&!parent.closest(SKIP)){let next=translateUiText(node.data,{element:parent});if(next!==node.data)node.data=next;}
   }
   for(const child of node.childNodes)visit(child);
  };
  visit(root);
  const title=doc.querySelector('title');if(title&&title.textContent!=='Running Records & Reflection')title.textContent='Running Records & Reflection';
  const meta=doc.querySelector('meta[name="description"]');
  if(meta)meta.content='Review your runs, read related articles and jot down observations or questions. Not a medical diagnosis.';
 }
 function observe(root){if(seen.has(root))return;seen.add(root);watch.observe(root,{childList:true,characterData:true,subtree:true});}
 observe(doc.documentElement);
 // Some screen modules mount Shadow DOM after asynchronous IndexedDB reads.
 const onHash=()=>schedule();doc.defaultView?.addEventListener('hashchange',onHash);
 function setLanguage(next){selected=next==='en'?'en':'ja';doc.documentElement.lang=selected;
  const manifest=doc.querySelector('link[rel="manifest"]');
  if(manifest)manifest.setAttribute('href',selected==='en'?'./manifest.en.webmanifest':'./manifest.webmanifest?v=20261202.2.10');
  const apple=doc.querySelector('meta[name="apple-mobile-web-app-title"]');
  if(apple)apple.setAttribute('content',selected==='en'?'Running Records':'走行記録');
  if(selected==='en')schedule();else{doc.title='走行記録と振り返り';const m=doc.querySelector('meta[name="description"]');if(m)m.content='走行記録を振り返り、関連記事を読んだり、気づきや疑問をメモしたりできます。';}
 }
 setLanguage(selected);
 return {setLanguage,refresh:schedule,get language(){return selected},disconnect(){watch.disconnect();doc.defaultView?.removeEventListener('hashchange',onHash);}};
}
