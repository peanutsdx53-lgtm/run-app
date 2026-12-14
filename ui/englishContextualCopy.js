/** Exact-match interface translations.
 * Do not translate user-authored content or the authoritative Japanese legal text.
 * Numerical composites are handled separately with narrow, contextual rules.
 */
export const ENGLISH_CONTEXTUAL_COPY=Object.freeze({
 // Desktop result disclosure labels.
 '今回の記録・保存コース':'Current Record and Saved Courses',
 '訂正して履歴を保存':'Save Correction and Revision History',
 '「運動前／後」は回答区分です。入力操作時刻と本人申告の評価時刻を記録しますが、実際の時間的な順序が検証できないため、変化量や原因は判定しません。未回答は「—」で、0と区別します。':'Before/after are response categories. Entry times and self-reported assessment times may be recorded, but their actual chronological order is not verified, so changes or causes cannot be determined. An unanswered item (—) is distinct from a valid zero.',
 '出所：疲労感／本人回答。数値が同じ場合も経験が同じとは限らず、前後差や原因の測定ではありません。':'Source: fatigue self-report. Equal scores do not establish identical experiences, and neither actual timing differences nor causes are measured.',

 // Home and first-launch background
 'コンディションの歩みを開き、長期の変化とメモを確認':'Open condition history to review longer-term changes and notes',
 'コンディションの入力と詳細を開く':'Open condition entry and details',
 '実績の詳細を開く':'Open milestone details',
 'ホームの表示':'Home display',
 '保存済み走行による実績4項目':'Four milestones based on saved running records',
 '累計走行距離の節目':'Cumulative distance milestones',
 'クイックアクセス':'Quick Access',
 '実績':'Milestones',
 '最新の走行':'Latest Run',
 '直近7日':'Last 7 Days',
 '/ 7日':'/ 7 days',
 '未達成':'Not yet reached',
 '達成':'Reached',
 '記録を保存すると実績を確認できます':'Save a running record to view milestones',
 '30分以上':'At Least 30 min',
 '累計100 km':'Total 100 km',
 '累計50 km':'Total 50 km',
 '対象外':'Not Applicable',
 // Manual recording, review and optional fields
 '休養':'Rest',
 '走行':'Running',
 '分':'min',
 '日付':'Date',
 '必須':'Required',
 '前：未入力・後：未入力':'Before: Unanswered · After: Unanswered',
 '割合':'Percentage',
 '区間':'Segments',
 '坂道':'Hills',
 '例：6000':'Example: 6000',
 '天気、湿度、向かい風など':'Weather, humidity, headwinds, etc.',
 '気になった部位、違和感など':'Body regions of concern or discomfort, etc.',
 '自分が感じたことを記入':'Describe what you noticed or felt',
 '歩数（歩）':'Step Count (steps)',
 '気温（℃）':'Temperature (°C)',
 '気温（摂氏）':'Temperature (°C)',
 '時間：入力済み':'Duration: Entered',
 '活動種目：入力済み':'Activity Type: Entered',
 '距離：入力済み':'Distance: Entered',
 '時間：要入力':'Duration: Required',
 '活動種目：要入力':'Activity Type: Required',
 '距離：要入力':'Distance: Required',
 '要入力':'Required',
 '記録後に参考値を表示します。':'Reference values appear after you record an activity.',
 '保存済み走行の後日補完':'Add details to a saved run',
 'ホームへ戻る':'Back to Home',
 '編集 ↗':'Edit ↗',
 '入力済み':'Entered',
 '坂道は未設定・路面は未設定':'Hills not set · Surface not set',
 '運動前 — ／ 運動後 —':'Before — / After —',
 // Fatigue rating and timing safeguards
 '疲労感を1上げる':'Increase fatigue rating by 1',
 '疲労感を1下げる':'Decrease fatigue rating by 1',
 '運動前の疲労感、0から10まで1ずつ':'Before-activity fatigue rating, 0 to 10 in steps of 1',
 '運動後の疲労感、0から10まで1ずつ':'After-activity fatigue rating, 0 to 10 in steps of 1',
 '運動終了時刻':'Activity End Time',
 '運動開始時刻':'Activity Start Time',
 '任意の運動時刻':'Optional Activity Times',
 '疲労感を評価した時点':'Time of Fatigue Assessment',
 '走行日：':'Activity Date:',
 'とても':'Very',
 '中程度':'Moderate',
 '完全':'Complete',
 '少し':'A Little',
 '運動前 / 10':'Before / 10',
 '運動後 / 10':'After / 10',
 '中程度に疲れている':'Moderately Tired',
 'まったく疲れていない':'Not Tired at All',
 '少し疲れている':'A Little Tired',
 'とても疲れている':'Very Tired',
 '完全な疲労困憊':'Completely Exhausted',
 '完全な疲労困憊（何も残っていない状態）':'Completely Exhausted (Nothing Left)',
 '翌日':'Following Day',
 '自動判定':'Automatic Day Selection',
 '（目安：5）':'(Anchor: 5)',
 '2と3の間':'Between 2 and 3',
 '7と8の間':'Between 7 and 8',
 '運動終了時刻（任意）':'Activity End Time (Optional)',
 '運動開始時刻（任意）':'Activity Start Time (Optional)',
 // Result, reference, output/privacy
 '前面':'Front',
 '後面':'Back',
 '足裏':'Sole',
 '画像で保存':'Save as Image',
 '印刷':'Print',
 '現在値は配色表示範囲（60〜140）の外側です。数値はそのまま表示しています。':'Current value is outside the color display range (60–140). The numeric value remains unchanged.',
 '部位内基準100との差':'Difference from This Region’s Reference of 100',
 '部位の文献基準100との差':'vs. This Region’s Source-Study Baseline of 100',
 '自分で回答した疲労感を画像・印刷に含める（任意）':'Include Your Fatigue Ratings in Image or Print (Optional)',
 '日付を画像に含める（任意）':'Include Date in Image (Optional)',
 'シューズ':'Shoes',
 '出所：本人入力':'Source: Entered by You',
 '出所：距離・時間から算出':'Source: Calculated from Distance and Duration',
 '既定では日付・疲労感・後日申告・自由記述・GPS経路を出力しません。本人が明示的に選んだ項目だけを追加できます。':'Dates, fatigue ratings, later reports, personal notes, and GPS routes are excluded from output by default. Only items you explicitly select are added.',
 '算出対象':'Eligible for Calculation',
 '今回の記録・疲労感（本人申告）':'This Record and Self-Reported Fatigue',
 '保存・出力':'Save & Export',
 '？ 参考値の出典と条件':'? Reference Sources and Conditions',
 '前面の身体図と部位別参考値':'Front Body Diagram and Region-Specific Reference Values',
 '前面の人体図':'Front Body Diagram',
 '前面の部位別文献参考値':'Front Diagram of Region-Specific Literature Reference Values',
 '後面の人体図':'Back Body Diagram',
 '後面の部位別文献参考値':'Back Diagram of Region-Specific Literature Reference Values',
 '後面の身体図と部位別参考値':'Back Body Diagram and Region-Specific Reference Values',
 '足裏の人体図':'Sole Body Diagram',
 '足裏の部位別文献参考値':'Sole Diagram of Region-Specific Literature Reference Values',
 '足裏の身体図と部位別参考値':'Sole Body Diagram and Region-Specific Reference Values',
 '股関節部':'Hip Region',
 '大腿前面':'Front Thigh',
 '膝蓋大腿関節部':'Patellofemoral Region',
 '脛骨部':'Tibial Region',
 '足関節部':'Ankle Region',
 // History and storage
 'この月':'This Month',
 '今月へ':'Go to Current Month',
 '容量は未確認です':'Storage Capacity Not Verified',
 '保存容量':'Storage Capacity',
 '回':'times',
 '月':'Mon',
 '火':'Tue',
 '水':'Wed',
 '木':'Thu',
 '金':'Fri',
 '土':'Sat',
 '日':'Sun',
 '水曜日':'Wednesday',
 '保存済み 0件':'0 Saved Records',
 // Explore, guides, observations
 '坂道の方向':'Hill Direction',
 '探し方':'How to Browse',
 'ふり返りノート':'Reflection Notes',
 '自分のコース入力を確認 ›':'Review Your Course Entry ›',
 'ふり返り':'Reflections',
 'どれから読んでみる？':'Where Would You Like to Start?',
 '上りでは重力に逆らって身体を持ち上げる必要があり、平坦路とは動きや力の使い方が異なります。':'Running uphill requires lifting the body against gravity, so movement and force application differ from level running.',
 '確定できる坂道の割合はありません。走行の入力がない場合も学べます。':'No reliable hill percentage is available here. You can explore the topic even without a running record.',
 '自分の言葉で':'In Your Own Words',
 '4 テーマ · 横に動かして選ぶ':'4 Topics · Swipe to Choose',
 '記録からも広がる発見':'Discover More from Your Records',
 '押して進む':'Push Uphill',
 '目的と':'Goals &',
 '探究の使い方':'How to Use Explore',
 '内容の根拠と注意点':'Sources and Important Limitations',
 'この情報からは言えないこと':'What This Information Cannot Tell You',
 '何を見てみる？':'What Could You Look At?',
 '次に確かめたいこと':'What to Check Next',
 '自分の記録とのつながり':'Connections to Your Own Records',
 '必要なときだけ、本人の言葉で保存できます。':'You can save reflections in your own words whenever you choose.',
 '次回の走る前に何を確かめたいですか？':'What would you like to check before your next run?',
 '特定の準備運動の効果や傷害予防を、本アプリでは検証していません。':'This application has not verified the effects of any specific warm-up or its ability to prevent injury.',
 '走る前に何をしていたか、自分の習慣を整理しましょう。':'Reflect on what you did before running and consider your usual habits.',
 '運動前の本人の疲労感やメモを確認することができます。':'You can review your self-reported pre-activity fatigue and notes.',
 '自分の記録から考える':'Reflect Using Your Own Records',
 '例：上り坂は思っていたより息が上がった。次回はペースを意識してみたい。':'Example: Uphill running felt harder than expected. Next time I want to pay attention to my pace.',
 // Daily condition and dated records
 'ホームに戻る':'Return to Home',
 '記録なし':'No Record',
 '表示期間':'Displayed Period',
 'コンディションの見方':'How to Read Condition History',
 '参考研究：Walsh ほか（2021）':'Reference Study: Walsh et al. (2021)',
 '参考研究：Walsh ほか（2021） — Sleep and the athlete: narrative review and 2021 expert consensus recommendations. DOI: 10.1136/bjsports-2020-102025.':'Reference study: Walsh et al. (2021). Sleep and the athlete: narrative review and 2021 expert consensus recommendations. DOI: 10.1136/bjsports-2020-102025.',
 '7日':'7 Days',
 '30日':'30 Days',
 '90日':'90 Days',
 '睡眠は運動後の回復や日中の調子に関係します。ただし必要な睡眠には個人差があります。':'Sleep is related to recovery after exercise and daytime well-being, but individual sleep needs vary.',
 '運動選手を対象とする研究を含む一般的知識です。個人の記録から原因を特定するものではありません。':'This is general knowledge that includes research involving athletes. Individual records cannot establish causes.',
 // Settings and platform details
 '表示言語 / Display language':'Display Language',
 'English · 設定はこの端末に保存されます':'English · Preferences Are Stored on This Device',
 '同意記録、利用開始時の案内の完了状態及びブラウザのキャッシュはバックアップに含まれません。':'Consent records, first-use guide completion status, and browser caches are not included in the backup.',
 '外観':'Appearance',
 '記録方法に戻る':'Return to Recording Options',
 'GPS測定はスマートフォン専用':'GPS Measurement Is Available Only on Smartphones',
 '測定前に確認':'Before Measurement',
 '位置情報の許可が必要です。測定した距離・時間は終了後に確認して保存し、詳細な軌跡は本人が選択した場合だけ保存します。':'Location permission is required. Review measured distance and duration before saving; detailed routes are saved only if you choose to include them.',
 '未保存の測定は再読み込み・強制終了で失われます。':'Unsaved measurements are lost after reloading or force-closing the app.',
});
const MONTHS=Object.freeze(['January','February','March','April','May','June','July','August','September','October','November','December']);
const ANCHOR=Object.freeze({
 'まったく疲れていない':'Not tired at all',
 '少し疲れている':'A little tired',
 '中程度に疲れている':'Moderately tired',
 'とても疲れている':'Very tired',
 '完全な疲労困憊（何も残っていない状態）':'Completely exhausted (nothing left)'
});
const BODY_CONTEXT_NAMES={'股関節部':'Hip Region','殿部':'Gluteal Region','大腿前面':'Front Thigh',
   '大腿後面':'Back Thigh','膝蓋大腿関節部':'Patellofemoral Region','脛骨部':'Tibial Region',
   '下腿後面':'Back of Lower Leg','足関節部':'Ankle Region','アキレス腱部':'Achilles Tendon Region',
   '後足部':'Hindfoot','足底中部・内側縦足弓':'Midfoot / Medial Longitudinal Arch','前足部':'Forefoot'};
const REGIONS=Object.freeze({'股関節部':'Hip region','大腿前面':'Front thigh','膝蓋大腿関節部':'Patellofemoral region','脛骨部':'Tibial region','足関節部':'Ankle region'});
export function translateContextualText(text,{element=null,attribute=null}={}){
 const s=String(text??'').trim();
 let m;
 // Populated recording views: these strings are UI-generated and have known
 // rendering contexts. Do not process textarea/input values or user-entered
 // course names, notes, dates, region annotations, or saved record bodies.
 const inView=selector=>!!element?.closest?.(selector);
 // Generated home condition copy only; leave user-authored text and values unchanged.
 if(inView('.hx-condition-dialog')||inView('.hx-condition')){
  if(!inView('[data-user-authored]')){
   if((s==='良い'||s==='ふつう')&&(element?.matches?.('option')||element?.matches?.('.hx-condition-stats strong')))return s==='良い'?'Good':'Normal';
   if((m=s.match(/^(\d+)時間(\d{2})分$/)))return m[1]+' h '+m[2]+' min';
   if((m=s.match(/^起床 (\d{2}:\d{2})$/)))return 'Wake-up '+m[1];
   if(attribute==='aria-label'&&(m=s.match(/^(\d{4}-\d{2}-\d{2}) (?:(就床|睡眠) (\d+)時間(\d{2})分|(未入力))$/)))return m[1]+' '+(m[5]?'Not entered':(m[2]==='就床'?'Time in bed':'Sleep')+' '+m[3]+' h '+m[4]+' min');
   if((m=s.match(/^選択した(\d{4}-\d{2}-\d{2})の生活記録だけを削除します。関連する気づきや問いは他の保存先に残りますが、元の記録がない旨を表示します。$/)))return 'Only the selected daily record for '+m[1]+' will be deleted. Related observations and questions remain in their separate stores, but will indicate that the original record is missing.';
  }
 }


 // translate only generated condition-history labels, never the user's notes.
 if(inView('.cj-panel') && !inView('[data-user-authored]') && !attribute){
  const messages={
   '気づきを1〜160文字で入力してください':'Enter an observation of 1 to 160 characters.',
   '保存領域を利用できません':'Storage is unavailable.',
   'ほかの画面で記録が変更されています':'Records changed in another window.',
   '気づきの保存を確認できませんでした':'Could not verify the save. Check your observations before retrying.',
   '気づきを保存できませんでした。元の記録は変更していません':'Could not save the observation. The original record is unchanged.',
   '気づきの保存上限に達しました。既存の記録を確認してください':'Observation limit reached. Review your saved observations.',
   '気づきの保存データを読み取れません。元のデータは変更しません':'Cannot read saved observations. Original data is unchanged.',
   '生活記録が変わったか読み取れません。保存していません。内容を確認してください':'The daily record changed or is unavailable. Nothing was saved. Check the record.',
   '元の生活記録を読み取れません':'Cannot read the original daily record.',
   'この日付には有効な生活記録がありません':'No valid daily record for this date.',
   '元の記録は後から変更されています':'The original record has changed.',
   '元の記録は削除されています':'The original record was deleted.',
   '元の記録を照合できません':'Cannot verify the original record.',
   '削除する気づきが見つかりません':'The observation to delete was not found.',
   '記録日が正しくありません':'Invalid record date.',
   '基準記録を確認できません':'Cannot verify the reference record.',
   'ほかの画面で内容が変更されています':'Data changed in another window.',
   '保存を確認できませんでした':'Could not verify the save.',
   '書き込めませんでした。以前の保存内容は変更していません':'Could not save. Previously saved data is unchanged.',
   '確認事項の保存データが不正です。元のデータを変更しません':'Invalid follow-up data. Original data is unchanged.',
   '確認事項を安全に読み取れません。元のデータを変更しません':'Cannot read the follow-up safely. Original data is unchanged.'
  };
  if(Object.hasOwn(messages,s))return messages[s];
 }
 if(inView('.cj-panel')&&!inView('[data-user-authored]')){
  const moods={'とても良い':'Very Good','良い':'Good','ふつう':'Normal','疲れ気味':'Somewhat Tired','良くない':'Not Good','未入力':'Not Entered'};
  const sources={'本人申告の睡眠時間':'Self-Reported Sleep Duration','申告した睡眠時間':'Self-Reported Sleep Duration','就床から起床までの経過時間':'Elapsed Time in Bed','就寝から起床までの経過時間':'Elapsed Time in Bed'};
  const copy={'履歴 / 生活記録':'History / Daily Records','気になったことを書いて残せます':'Write down anything you noticed','気づいたことを自分の言葉で残せます':'Write your observations in your own words','方法不明':'Method Unknown'};
  if(Object.hasOwn(moods,s))return moods[s];
  if(Object.hasOwn(copy,s))return copy[s];
  if((m=s.match(/^([☀☺◐☁☂·]) (とても良い|良い|ふつう|疲れ気味|良くない|未入力)$/u)))return m[1]+' '+moods[m[2]];
  if((m=s.match(/^(\d{4}-\d{2}-\d{2})の記録$/)))return 'Record for '+m[1];
  if((m=s.match(/^(\d+)時間(\d{2})分$/)))return m[1]+' h '+m[2]+' min';
  if((m=s.match(/^(\d{4}-\d{2}-\d{2}) (本人申告の睡眠時間|就床から起床までの経過時間) (\d+)時間(\d{2})分、調子 (とても良い|良い|ふつう|疲れ気味|良くない|未入力)$/)))return m[1]+' '+sources[m[2]]+' '+m[3]+' h '+m[4]+' min, condition: '+moods[m[5]];
  if((m=s.match(/^(\d{4}-\d{2}-\d{2})と(\d{4}-\d{2}-\d{2})で、(申告した睡眠時間|就寝から起床までの経過時間)に(\d+)時間(\d{2})分の差があります。$/)))return 'Between '+m[1]+' and '+m[2]+', '+sources[m[3]]+' differs by '+m[4]+' h '+m[5]+' min.';
  if((m=s.match(/^本人の調子：(とても良い|良い|ふつう|疲れ気味|良くない|未入力) ／ (とても良い|良い|ふつう|疲れ気味|良くない|未入力)$/)))return 'Self-reported condition: '+moods[m[1]]+' / '+moods[m[2]];
  if((m=s.match(/^(\d{4}-\d{2}-\d{2})に記録した気づき$/)))return 'Observation recorded on '+m[1];
  if((m=s.match(/^(\d{4}-\d{2}-\d{2})の気づきを削除$/)))return 'Delete observation for '+m[1];
 }


 // generated labels concatenate immutable record metadata and an activity
 // code's display name. Translate only these exact system-generated surfaces.
 // Never rewrite record dates, distances, source objects, or user-entered notes.
 if(inView('.rv4-history')){
  const activities={'ランニング':'Running','ジョギング':'Jogging','ウォーキング':'Walking',
   '活動種別不明':'Activity Type Unknown','種別不明':'Type Unknown'};
  if(element?.matches?.('select[data-compare-select] option')){
   const choice=s.match(/^(?:記録(\d+)\/(\d+) ・ )?(\d{4}-\d{2}-\d{2}) ・ ([\d,.]+) km ・ ([\d:]+|—) ・ ([\d:]+|—) \/km ・ (ランニング|ジョギング|ウォーキング|活動種別不明|種別不明)(（活動種別が異なる）)?$/);
   if(choice)return (choice[1]?'Record '+choice[1]+'/'+choice[2]+' · ':'')+choice[3]+' · '+choice[4]+' km · '+choice[5]+' · '+choice[6]+' /km · '+activities[choice[7]]+(choice[8]?' (Different Activity Type)':'');
  }
  if(element?.matches?.('.rv4-compare-summary span')){
   const summary=s.match(/^([\d,.]+) km ・ ([\d:]+|—) ・ ([\d:]+|—) \/km ・ (ランニング|ジョギング|ウォーキング|活動種別不明|種別不明)$/);
   if(summary)return summary[1]+' km · '+summary[2]+' · '+summary[3]+' /km · '+activities[summary[4]];
  }
 }


 // Comparison table: generated headers, durations and same-region limits.
 // This is deliberately scoped to system-generated cells, never saved notes.
 if(inView('.rv4-history')){
  if(element?.matches?.('.rv4-comparison-table th')){
   const h=s.match(/^(比較相手|選択中) (\d{4}-\d{2}-\d{2})$/);
   if(h)return (h[1]==='比較相手'?'Comparison Record ':'Current Record ')+h[2];
  }
  if(element?.matches?.('.rv4-comparison-table td')){
   const n=s.match(/^([+-]?(?:[\d,]+(?:\.\d+)?|\d+:\d{2})) (分\/km|分|点)$/);
   if(n)return n[1]+' '+({'分/km':'min/km','分':'min','点':'points'}[n[2]]);
  }
  if(element?.matches?.('.rv4-question-continuation > p')){
   const q=s.match(/^(\d{4}-\d{2}-\d{2})の記録に残した問いです。自動では転記しません。$/);
   if(q)return 'This question was saved with the '+q[1]+' record. It is not copied automatically.';
  }
  if(element?.matches?.('.rv4-region-compare-method p')){
   if(s==="保存した走行情報を現在の同一モデルで再計算した参考値です。記録当時の結果を再現したものではありません。"+"同一部位・同一科学的指標の文献参考値の差（ポイント）です。個人の身体負荷・傷害リスク・変化の原因は示しません。")return "Reference values are recalculated from saved activity data using the same current model. They do not reproduce the results originally shown when those activities were recorded. This difference (in points) is between research reference values for the same region and scientific measure. It does not establish the person's physical load, injury risk, or causes of change.";
  }
 }

 // Home optional cards: system-generated captions only, not user-authored notes.
 if(element?.matches?.('.hx-run-trend-source')&&(m=s.match(/^保存済み手入力走行の直近([1-7])件。過去から今回の順に並べています。$/)))
  return Number(m[1])===1?'The most recent saved manual run.':
   'The '+m[1]+' most recent saved manual runs, shown oldest to newest.';

 // Only system-generated, source-bound GPS private counts and restore warnings.
 // User-authored note spans carry data-user-authored and are excluded upstream.
 if(inView('[data-gps-reflect-id]')&&(m=s.match(/^現在の記述：(\d+)件／削除済み：(\d+)件（本文なし）$/)))
  return 'Current reflections: '+m[1]+' / Deleted: '+m[2]+' (text erased)';
 if(inView('[data-dm-ui]')&&(m=s.match(/^GPS自由記述：現在本文(\d+)件、改訂履歴(\d+)件。別の保存領域は一括復元ではなく、途中で失敗すると部分復元の可能性があります。$/)))
  return 'GPS private reflections: '+m[1]+' current texts, '+m[2]+' revision events. Other storage areas are not restored atomically; partial restore is possible if a step fails.';
 const is=selector=>!!element?.matches?.(selector);
 if(is('[data-gps-capacity-status]')){
  const match=s.match(/^(?:サイト全体の使用率 (\d+)%／使用 (\d+(?:\.\d+)?) MiB・上限目安 (\d+(?:\.\d+)?) MiB|容量の割合は取得できません)。永続化：(許可済み|未許可|確認できません)。(容量不足に注意してください。バックアップを推奨します。)?$/);
  if(match){
   const [,percent,used,quota,permission,warning]=match;
   const estimate=percent===undefined?'Storage usage percentage is unavailable.':
    'Site-wide storage: '+percent+'% used · '+used+' MiB used of about '+quota+' MiB.';
   const persistence={'許可済み':'Granted','未許可':'Not granted','確認できません':'Unknown'};
   return estimate+' Persistent storage: '+persistence[permission]+'.'+
    (warning?' Storage is running low. Keep a backup.':'');
  }
 }
 if(inView('.rv-course')){
  // Generated course conditions and focus messages, never user-authored names.
  const surfaceLabels={'舗装路':'Paved Road','陸上トラック':'Athletics Track',
   'トレッドミル':'Treadmill','締まった土道':'Compacted Dirt Road',
   '不整地トレイル':'Uneven Trail','天然芝':'Natural Grass',
   '人工芝':'Artificial Turf','砂地':'Sand'};
  if(is('.rv-surface-fine .rv-fine-top strong')&&
   (m=s.match(/^(.+)を調整$/))&&Object.hasOwn(surfaceLabels,m[1]))
   return 'Adjust '+surfaceLabels[m[1]];
  if(is('[data-rv-course-heading]')&&s==='コースの選択')return 'Choose a Course';
  if(is('[data-rv-course-list-label]')&&s==='保存コースから選ぶ')return 'Saved Courses';
  if(is('[data-rv-course-delete-label]')&&s==='削除するコース：')return 'Course to delete:';
  if(is('.rv-course-confirm p span')&&s==='保存済みの走行記録は変わりません。')return 'Saved activity records will not change.';
  if(is('[data-rv-course-count]')&&(m=s.match(/^保存済み (\d+)件$/)))return m[1]+(m[1]==='1'?' Saved Course':' Saved Courses');
  if(is('[data-rv-preset-grade],[data-rv-summary-slope]')){
   const grade={'ほぼ平坦':'Mostly flat','区間で設定':'By segment','坂道は未設定':'Grade not set','割合未入力':'Percentages not entered'};
   if(Object.hasOwn(grade,s))return grade[s];
   const parts=s.match(/^上り ([\d.]+)%・下り ([\d.]+)%・平坦 ([\d.]+)%$/);
   if(parts)return 'Uphill '+parts[1]+'% · Downhill '+parts[2]+'% · Flat '+parts[3]+'%';
  }
  if(is('[data-rv-summary-surface],[data-rv-preset-surface]')){
   const missing={'路面未選択':'Surface not selected','路面は未設定':'Surface not set','割合未入力':'Percentages not entered'};
   if(Object.hasOwn(missing,s))return missing[s];
   const parts=s.split('・');
   if(parts.length>0&&parts.every(x=>Object.hasOwn(surfaceLabels,x)))
    return parts.map(x=>surfaceLabels[x]).join(' · ');
  }

  if(is('[data-rv-section-progress]')&&(m=s.match(/^区間割合 (\d+) \/ (\d+) 件入力・入力分の合計 ([\d.]+)%(（100%）)?$/)))
   return 'Segment Shares: '+m[1]+' / '+m[2]+' Entered · Entered Total '+m[3]+'%'+(m[4]?' (100%)':'');
  if(is('.rv-section-row-head strong')&&(m=s.match(/^区間 (\d+)$/)))return 'Segment '+m[1];
  if(is('.rv-section-row-head small')&&(m=s.match(/^割合 ([\d.]+%|未入力)$/)))
   return 'Share: '+(m[1]==='未入力'?'Unanswered':m[1]);
  if(attribute==='aria-label'&&is('[data-rv-remove]')&&(m=s.match(/^区間 (\d+) を削除$/)))return 'Remove Segment '+m[1];
  if(is('[data-rv-add]')&&(m=s.match(/^＋ 区間を追加（(\d+) \/ 5）$/)))return '+ Add Segment ('+m[1]+' / 5)';
  if(is('[data-rv-surface-total]')&&(m=s.match(/^合計 ([\d.]+)% \/ 100%$/)))return 'Total '+m[1]+'% / 100%';
  if(is('.rv-section-fields label,.rv-fine-top label')&&s==='割合 (%)')return 'Share (%)';
  if(is('.rv-section-fields label')&&s==='傾斜 (%)')return 'Grade (%)';
  if(is('.rv-section-fields label')&&s==='坂道')return 'Grade';
  if(is('.rv-section-fields label')&&s==='路面')return 'Surface';
  if(is('.rv-section-row-head button')&&s==='削除')return 'Remove';
 }
 if(inView('[data-e4-page]')&&is('.rl-r7-note-term')){const weather={'晴れ':'Sunny','くもり':'Cloudy','雨':'Rain','雪':'Snow'};if(Object.hasOwn(weather,s))return weather[s];}
 if(inView('[data-g4-page]')){
  if(is('.g4-r6-total strong span')){if(s==='距離未入力')return 'Distance not entered';if(s==='時間未入力')return 'Time not entered';if((m=s.match(/^([\d.]+) 分$/)))return m[1]+' min';}

  // The overall-activity summary combines two system-generated values in one
  // text node. Translate each part without modifying the recorded numbers.
  if(is('.g4-summary p:first-child strong')){
   const parts=s.match(/^(.+) \/ (.+)$/);
   if(parts){
    const distance=parts[1]==='距離未入力'?'Distance Not Entered':parts[1];
    const duration=parts[2]==='時間未入力'?'Time Not Entered':
     parts[2].replace(/^([\d.]+) 分$/,'$1 min');
    return distance+' / '+duration;
   }
  }

  if(is('.g4-step-input b')&&s==='歩')return 'steps';
  const stepsLabels={'端末計測':'Device count','概数入力':'Estimate','連続走行':'Run only',
   '走行＋歩行':'Run + Walk','不明・未設定':'Unknown / Unspecified'};
  if(is('[data-g4-source],[data-g4-format],[data-g4-summary-format]')&&Object.hasOwn(stepsLabels,s))
   return stepsLabels[s];
  if(is('[data-g4-summary-steps]')&&(m=s.match(/^(\d+)歩・(取得方法不明|端末・時計で計測|手入力・概数)$/))){
   const sources={'取得方法不明':'Source Unknown','端末・時計で計測':'Measured by Device or Watch','手入力・概数':'Manual Entry / Estimate'};
   return m[1]+' steps · '+sources[m[2]];
  }
  if(is('[data-g4-run-text]')&&(m=s.match(/^走行 ([\d.]+) km$/)))return 'Running '+m[1]+' km';
  if(is('[data-g4-other]')&&(m=s.match(/^残り（差分） ([\d.]+) km$/)))return 'Remaining (Difference) '+m[1]+' km';
  const labels={'記録全体':'Entire Activity','走り方':'Running Pattern','全体距離に占める走行部分':'Running Portion of Total Distance'};
  if(is('.g4-summary p,.g4-bar-title')&&Object.hasOwn(labels,s))return labels[s];
 }
 if(inView('[data-e4-page]')){
  const weather={'晴れ':'Sunny','くもり':'Cloudy','雨':'Rain','雪':'Snow',
   '風が強い':'Strong Wind','湿度が高い':'High Humidity'};
  if(is('[data-e4-weather],[data-e4-flag]')&&Object.hasOwn(weather,s))return weather[s];
  if(is('.e4-label')&&s==='気温')return 'Temperature';
  // This is an ephemeral UI summary, not the user's environmentNote text.
  if(is('[data-e4-summary]')){
   const words={'気温未入力':'Temperature Unanswered','天候未入力':'Weather Unselected',
    '気温を確認':'Check Temperature','選択は未反映':'Choices Pending',...weather};
   const translated=s.split(' · ').map(part=>{
    if(Object.hasOwn(words,part))return words[part];
    const match=part.match(/^(-?[\d.]+)℃$/);
    return match?match[1]+'°C':null;
   });
   if(translated.every(x=>x!==null))return translated.join(' · ');
  }
 }
 if(inView('[data-rof-v4-root]')){
  const guidance={'少し疲れている付近':'Near A Little Fatigued',
   'とても疲れている付近':'Near Very Fatigued',
   '目安の間の値':'Between Illustrated Reference Points'};
  if(is('.rv4-description-main')&&Object.hasOwn(guidance,s))return guidance[s];
  if(is('[data-rof-v4-caption]')&&(m=s.match(/^選択値：(\d+) \/ 10$/)))
   return 'Selected Rating: '+m[1]+' / 10';
  if(is('.rv4-end-day-caption')&&(m=s.match(/^終了日：(\d{4}\/\d{1,2}\/\d{1,2})（(当日|翌日)）$/)))
   return 'End Date: '+m[1]+' ('+(m[2]==='当日'?'Same Day':'Next Day')+')';
 }
 if(inView('[data-cx-page]')){

  if(is('.cx-picker-title span')&&(m=s.match(/^(\d+)件$/)))return m[1]+' Regions';
  if(attribute==='aria-label'&&is('path[data-region-focus]')&&(m=s.match(/^(.+)を確認$/))&&Object.hasOwn(BODY_CONTEXT_NAMES,m[1]))
   return 'Review '+BODY_CONTEXT_NAMES[m[1]];
  if(is('.cx-selected-chip,.cx-picker-option,.cx-context strong,.cx-stage svg title')&&Object.hasOwn(BODY_CONTEXT_NAMES,s))
   return BODY_CONTEXT_NAMES[s];
  if(attribute==='aria-label'&&is('.cx-selected-chip')&&(m=s.match(/^(.+)の選択を解除$/))&&Object.hasOwn(BODY_CONTEXT_NAMES,m[1]))
   return 'Deselect '+BODY_CONTEXT_NAMES[m[1]];
  if(is('[data-selected-expand]')&&s==='折りたたむ')return 'Collapse';
  if(is('[data-selected-expand]')&&(m=s.match(/^ほか (\d+) 部位を表示$/)))return 'Show '+m[1]+' More Regions';
  if(is('.cx-context-action')&&s==='選択を解除')return 'Deselect Region';
  if(is('.cx-picker-title')&&(m=s.match(/^(.+)で選べる部位$/))&&Object.hasOwn({'前面':'Front','後面':'Back','足裏':'Sole'},m[1]))
   return 'Regions on '+({'前面':'Front','後面':'Back','足裏':'Sole'}[m[1]]);
 }
 if(inView('[data-record-review]')&&inView('.rr-row-desc')){
  const reviewTerms={'連続走行':'Continuous Running','晴れ':'Clear','くもり':'Cloudy','雨':'Rain','雪':'Snow'};
  if(Object.hasOwn(reviewTerms,s))return reviewTerms[s];
  if(Object.hasOwn(BODY_CONTEXT_NAMES,s))return BODY_CONTEXT_NAMES[s];
  if((m=s.match(/^([\d.]+) 歩$/)))return m[1]+' steps';
  const parts={'本人申告：':'Self-reported: ','シューズ：':'Shoes: ',
   'メモあり':'Note Entered','環境メモあり':'Environment Note Entered'};
  if(Object.hasOwn(parts,s))return parts[s];
  if((m=s.match(/^気になった部位 (\d+)件$/)))return m[1]+' Regions of Interest';
  if((m=s.match(/^(\d+)歩 ・ (端末で計測|推定・手入力|出所不明)$/))){
   const t={'端末で計測':'Measured by Device','推定・手入力':'Estimated / Manually Entered','出所不明':'Source Unknown'};
   return m[1]+' steps · '+t[m[2]];
  }
  if((m=s.match(/^運動前 ([\d—]+) ／ 運動後 ([\d—]+)$/)))return 'Before '+m[1]+' / After '+m[2];
  if(s==='走歩混在（歩数未入力）')return 'Run + Walk (Steps Unanswered)';
  if(s==='連続走行（歩数未入力）')return 'Continuous Running (Steps Unanswered)';
  if((m=s.match(/^気温 (-?[\d.]+)℃$/)))return 'Temperature '+m[1]+'°C';
 }
 // Only system-owned history fields are translated; stored user notes remain untouched.
 if(element?.closest?.('.datebox')&&(m=s.match(/^([日月火水木金土])曜日$/))){
  const day={日:'Sunday',月:'Monday',火:'Tuesday',水:'Wednesday',木:'Thursday',金:'Friday',土:'Saturday'};
  return day[m[1]];
 }
 if(element?.matches?.('[data-history-system-caption]')&&(m=s.match(/^走行時間 ([0-9:]+)\s*・\s*ペース ([0-9:—]+)\s+\/km$/)))
  return 'Duration '+m[1]+' · Pace '+m[2]+'\u00a0/km';
 if((element?.matches?.('.focus-panel h3,.selected-footer strong'))&&
  (m=s.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日[の　](.+)$/))){
  const activity={'ランニング':'Running','ジョギング':'Jogging','ウォーキング':'Walking',
   '走歩混在':'Mixed Running and Walking','休養':'Rest'}[m[4]];
  const month=MONTHS[Number(m[2])-1];
  if(!activity||!month)return null;
  return month+' '+Number(m[3])+', '+m[1]+' · '+activity;
 }
 if(attribute==='aria-label'&&element?.tagName?.toLowerCase()==='path'&&(m=s.match(/^(.+?)：([0-9.]+)$/))&&REGIONS[m[1]])
  return REGIONS[m[1]]+': '+m[2];
 if(attribute==='aria-label'&&(m=s.match(/^(\d{1,2})日、(\d+)件$/)))
  return 'Day '+m[1]+', '+m[2]+' records';
 if(attribute==='aria-label'&&(m=s.match(/^(\d{4}-\d{2}-\d{2}) 記録なし$/)))
  return m[1]+': No Record';
 if(attribute==='aria-label'&&(m=s.match(/^代表位置 (.+?)：(.+)。説明を確認します。数値は変えません。$/))&&ANCHOR[m[2]])
  return 'Illustration Anchor '+m[1].replace('と',' and ').replace('の間',' (between)')+': '+ANCHOR[m[2]]+'. View its explanation; the rating does not change.';
 if(attribute==='aria-label'&&(m=s.match(/^疲れと回復、(\d{4}-\d{2}-\d{2}) に保存したROF-Jの入力に関連$/)))
  return 'Fatigue & Recovery: Related to ROF-J Responses Saved on '+m[1];
 if((m=s.match(/^(\d{4})年(\d{1,2})月(の記録)?$/))&&Number(m[2])>=1&&Number(m[2])<=12)
  return (m[3]?'Records in ':'')+MONTHS[Number(m[2])-1]+' '+m[1];
 if((m=s.match(/^保存済み手入力走行から確認 · (\d+) \/ 4 項目$/)))
  return 'Based on Saved Manually Entered Runs · '+m[1]+' / 4 Milestones';
 if((m=s.match(/^累計走行距離 ((?:< )?[\d.]+) km$/)))return 'Total Running Distance '+m[1]+' km';
 if((m=s.match(/^(30分以上の走行|初回の走行|累計(?:50|100) km) (達成|未達成)$/))){
  const titles={'30分以上の走行':'Run of At Least 30 min','初回の走行':'First Run','累計50 km':'Cumulative 50 km','累計100 km':'Cumulative 100 km'};
  return titles[m[1]]+': '+(m[2]==='達成'?'Reached':'Not Yet Reached');
 }
 if((m=s.match(/^(\d+) \/ (\d+) 項目に入力あり(・未入力は省略可)?$/)))return m[1]+' of '+m[2]+' Fields Entered'+(m[3]?' · Optional blanks allowed':'');
 if((m=s.match(/^(\d+)\s+件$/))&&element?.closest?.('.hx-ach-summary'))return m[1]+' Runs';
 if((m=s.match(/^保存済み (\d+)件$/)))return m[1]+' Saved Records';
 if((m=s.match(/^(\d+)件$/)))return m[1]+' Records';
 if((m=s.match(/^休養 (\d+)日$/)))return 'Rest: '+m[1]+' Days';
 if((m=s.match(/^(\d+)\/(\d+) 算出$/)))return m[1]+'/'+m[2]+' Calculated';
 if((m=s.match(/^参考値 (\d+)\/(\d+)部位$/)))return 'Reference Values: '+m[1]+'/'+m[2]+' Regions';
 if((m=s.match(/^(\d+)\s*分$/)))return m[1]+' min';
 if((m=s.match(/^（目安：(.+)）$/)))return '(Anchor: '+(ENGLISH_CONTEXTUAL_COPY[m[1]]||m[1])+')';
 if((m=s.match(/^尺度：(.+)。図：(.+)。$/)))return 'Scale Source: '+m[1]+'. Illustration Source: '+m[2]+'.';
 if(s==='棒の基準：最大'&&element?.matches?.('.cj-legend-scale-label'))return 'Chart Maximum:';
 if((m=s.match(/^(本人申告の睡眠時間|就床から起床までの経過時間)：(\d+)日分(?: ／ 棒の基準：最大(\d+)時間(\d{2})分)?$/)))
  return (m[1]==='本人申告の睡眠時間'?'Self-Reported Sleep Duration':'Elapsed Time in Bed') +': '+m[2]+(m[2]==='1'?' Day':' Days')+(m[3]?' / Chart Maximum: '+m[3]+' h '+m[4]+' min':'');
 if((m=s.match(/^(\d{4}-\d{2}-\d{2}) (記録なし|選択した方法の記録なし)$/)))return m[1]+' '+(m[2]==='記録なし'?'No Record':'No Record for the Selected Method');
  if(element?.matches?.('[data-gps-map-location]')&&(m=s.match(/^最終測位地点\s+誤差 ±(\d+)m$/)))return 'Last GPS fix · ±'+m[1]+' m';
  if(element?.matches?.('[data-gps-map-location]')&&(m=s.match(/^現在地付近\s+誤差 ±(\d+)m$/)))return 'Near current location · ±'+m[1]+' m';
  if(element?.closest?.('.gps-flag-review')&&(m=s.match(/^(\d+)地点・任意$/)))return m[1]+' location(s) · optional';
  if(element?.closest?.('.gps-flag-review')&&(m=s.match(/^([\d.]+) km の地点$/)))return 'At '+m[1]+' km';
  if(element?.matches?.('[data-gps-accuracy]')&&(m=s.match(/^受信精度 ±(\d+)m$/)))
   return 'GPS accuracy ±'+m[1]+' m';
  if(element?.matches?.('[data-gps-notice]')&&(m=s.match(/^フラッグ（(\d+)）を地図に記録しました。メモは測定終了後に追加できます。$/)))
   return 'Flag '+m[1]+' recorded on the map. You can add a note after measurement.';
  if(element?.matches?.('[data-gps-map-flags]')&&(m=s.match(/^⚑ フラッグ (\d+)件を地図に表示中$/)))
   return '⚑ '+m[1]+' flag'+(m[1]==='1'?'':'s')+' on the map';
  if(element?.matches?.('[data-gps-goal]')&&(m=s.match(/^目標 ([\d.]+) (km|分) ／ 残り (.+)$/)))
   return 'Goal '+m[1]+' '+(m[2]==='分'?'min':'km')+' / Remaining '+m[3];
 if((m=s.match(/^活動種別：(.+)。平均速度：([\d.]+) m\/s。文献条件に合う(\d+)\/12部位のみ算出。路面・勾配は数値補正していません。 この色は各部位自身の文献基準100との差を示し、危険度や部位間の順位ではありません。個人の身体負荷を直接測定した値ではありません。$/))){
  const gait={'ランニング':'Running','ウォーキング':'Walking','ジョギング':'Jogging'}[m[1]]||m[1];
  return 'Activity: '+gait+'. Average Speed: '+m[2]+' m/s. Values are calculated only for '+m[3]+' of 12 regions meeting the source-study conditions; road surface and grade do not numerically adjust them. Each color shows the difference from that region’s own study reference of 100, not danger or rankings between regions. These values do not directly measure the individual’s physical tissue load.';
 }
 return null;
}
