const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
export const CONTENT=freeze({
  "running-effort": {
    "title": [
      "走っている間のきつさ",
      "How hard a run felt"
    ],
    "sources": [
      "INTENSITY",
      "D"
    ],
    "links": [
      "perceived-intensity",
      "effort-fatigue-recovery"
    ],
    "question": [
      "走っている間、どのくらい大変に感じた？",
      "How demanding did running feel?"
    ],
    "insight": [
      "選んだ走行のペースと、そのとき覚えている呼吸や会話の余裕を照らし合わせてみましょう。坂道や暑さ、その日の調子も手掛かりになります。",
      "Compare the pace of the chosen run with what you recall about breathing or ease of conversation. Hills, heat and daily condition may also be clues."
    ],
    "limit": [
      "運動中のきつさは運動前後の疲労感の回答とは別の情報です。会話の余裕を思い出せないときは、記録だけを確認できます。",
      "Effort during exercise is separate from fatigue responses before and after exercise. If you do not remember how easily you could talk, you can review the record alone."
    ],
    "prompt": [
      "思い出せる会話の余裕",
      "What do you recall about ease of conversation?"
    ],
    "choices": [
      [
        "会話する余裕があった",
        "I could talk comfortably"
      ],
      [
        "数語話すだけでも息継ぎが必要だった",
        "I needed a breath after a few words"
      ],
      [
        "覚えていない・その他",
        "I do not remember / other"
      ]
    ],
    "next": [
      "どの場面でそのように感じたか、次に確認したいことはありますか？",
      "Is there a particular part of the run or a question you want to revisit?"
    ],
    "visual": "pace",
    "theme": "A1"
  },
  "distance-time-pace": {
    "title": [
      "距離・時間・ペース",
      "Distance, time and pace"
    ],
    "sources": [
      "A",
      "D"
    ],
    "links": [
      "pace-basics",
      "step-pace"
    ],
    "question": [
      "平均ペースは途中の速さも表す？",
      "Does average pace describe every part of a run?"
    ],
    "insight": [
      "平均ペースは全体の時間を距離で割った値です。途中で速さを変えても、同じ平均になることがあります。",
      "Average pace divides total time by distance. Different changes in speed can produce the same average."
    ],
    "limit": [
      "途中の区間が記録されていなければ、途中のペースは分かりません。GPSの移動時間と手入力の経過時間は区別します。",
      "Without segment records, the pace within the run is unknown. GPS active time and manually recorded elapsed time are different."
    ],
    "prompt": [
      "思い出せる走り方",
      "What do you remember about pacing?"
    ],
    "choices": [
      [
        "最初はゆっくり",
        "Slower at the start"
      ],
      [
        "途中で変えた",
        "Changed during the run"
      ],
      [
        "ほぼ一定に感じた",
        "Felt fairly steady"
      ]
    ],
    "next": [
      "どの区間についてもっと知りたいですか？",
      "Which part would you like to know more about?"
    ],
    "visual": "pace",
    "theme": "A1"
  },
  "felt-fatigue": {
    "title": [
      "自分が感じた疲れ",
      "My perceived fatigue"
    ],
    "sources": [
      "D",
      "R"
    ],
    "links": [
      "effort-fatigue-recovery",
      "record-origin-missing"
    ],
    "question": [
      "前と後の回答をどう捉えた？",
      "How do you interpret your before and after responses?"
    ],
    "insight": [
      "疲労感の数字は本人が選んだ回答です。0も回答の一つで、回答しなかったこととは違います。",
      "Fatigue ratings are personal responses. Zero is a response, not an unanswered item."
    ],
    "limit": [
      "運動前・後は回答区分です。後から回答することもあり、実際に評価した時刻や疲れの原因を証明しません。",
      "Before and after are response phases. A later report does not establish the actual assessment time or the cause of fatigue."
    ],
    "prompt": [
      "回答したときの記憶",
      "What do you remember about answering?"
    ],
    "choices": [
      [
        "その場で答えた",
        "Answered at the time"
      ],
      [
        "後で思い出した",
        "Recalled later"
      ],
      [
        "時点が不明",
        "Timing uncertain"
      ]
    ],
    "next": [
      "数字では表せなかった感覚はありますか？",
      "What did the number leave out?"
    ],
    "visual": "fatigue",
    "theme": "B1"
  },
  "saved-comparison": {
    "title": [
      "過去の走りとの比較",
      "Compare past runs"
    ],
    "sources": [
      "D",
      "S"
    ],
    "links": [
      "distance-patterns",
      "record-origin-missing"
    ],
    "question": [
      "以前の走りと比べて、距離や感覚はどう変わった？",
      "How did distance and sensations change compared with an earlier run?"
    ],
    "insight": [
      "一回に走った距離を以前の記録と並べ、ペースや走ったときの感覚も振り返ると、練習の変化を具体的に捉えられます。",
      "Comparing individual run distances alongside pace and sensations helps you describe changes in your running."
    ],
    "limit": [
      "距離・時間・ペースは比較可能な手入力記録で確認します。文献参考値は同じ部位・指標・計算方法・基準で比べます。変化の理由は当時の状況や感覚も手掛かりに考えましょう。",
      "Review distance, time and pace in eligible manual records. Compare literature references within the same region, measure, calculation method and baseline. Consider context and sensations when reflecting on changes."
    ],
    "prompt": [
      "違いを見たい情報",
      "What difference interests you?"
    ],
    "choices": [
      [
        "距離・時間",
        "Distance and time"
      ],
      [
        "ペース",
        "Pace"
      ],
      [
        "本人の感覚",
        "Personal sensations"
      ]
    ],
    "next": [
      "似ていた条件と違った条件を何か覚えていますか？",
      "Which conditions were similar or different?"
    ],
    "visual": "compare",
    "theme": "A2"
  },
  "voluntary-reflection": {
    "title": [
      "気付きと次の確認",
      "Insights and next questions"
    ],
    "sources": [
      "D"
    ],
    "links": [],
    "question": [
      "以前の疑問に今どう考える？",
      "How do you now think about an earlier question?"
    ],
    "insight": [
      "以前のメモを開くと、当時何を気にしていたかを確かめられます。今の気づきは別の言葉で残せます。記録を中断しても、以前のメモから再開できます。",
      "An earlier note can show what concerned you at the time. You can record today's thoughts separately. You can pause recording and resume from an earlier note."
    ],
    "limit": [
      "以前のメモは書き換えません。次の走行との関連は本人が選ぶもので、疑問の解決や継続を義務にしません。",
      "Earlier notes are not rewritten. Only you choose a later run to connect; resolving or continuing a question is optional."
    ],
    "prompt": [
      "問いの今の状態",
      "How does the question stand now?"
    ],
    "choices": [
      [
        "まだ気になる",
        "Still curious"
      ],
      [
        "別の疑問が出た",
        "A new question"
      ],
      [
        "今は保留したい",
        "Leave it for now"
      ]
    ],
    "next": [
      "以前の言葉と今の考えにどんな違いがありますか？",
      "What has changed in how you think about it?"
    ],
    "visual": "notes",
    "theme": "D2"
  },
  "body-posture": {
    "title": [
      "姿勢と走る動作",
      "Posture and movement"
    ],
    "sources": [
      "F",
      "G",
      "L"
    ],
    "links": [
      "running-motion-basics",
      "speed-motion",
      "conditioning"
    ],
    "question": [
      "見た動きと感じた動きは同じ？",
      "Did observed movement match how it felt?"
    ],
    "insight": [
      "同じ脚が地面に触れ、離れて、次に触れるまでには、地面に触れる期間と空中で脚を運ぶ期間があります。",
      "One leg goes from contact to leaving the ground and then to its next contact, with a contact phase and a swing phase."
    ],
    "limit": [
      "図は順序を表す説明用です。本人の関節角度や着地方法、良いフォームを測定・判定しません。",
      "The diagram illustrates the sequence only. It does not measure your joint angles or foot contact, or judge your form."
    ],
    "prompt": [
      "何を手掛かりにした？",
      "What was your observation based on?"
    ],
    "choices": [
      [
        "自分で見た",
        "Saw it myself"
      ],
      [
        "走りながら感じた",
        "Felt it while running"
      ],
      [
        "他者の言葉を聞いた",
        "Heard a description"
      ]
    ],
    "next": [
      "次にどの動きの意味を調べたいですか？",
      "Which movement would you like to understand next?"
    ],
    "visual": "phase",
    "theme": "B2"
  },
  "body-movement": {
    "title": [
      "足・膝・股関節",
      "Feet, knees and hips"
    ],
    "sources": [
      "N",
      "S"
    ],
    "links": [
      "running-motion-basics",
      "speed-motion",
      "joint-work",
      "muscle-signal",
      "tissue-stress",
      "tendon-strain",
      "sole-force"
    ],
    "question": [
      "身体のどこが気になった？",
      "Which part of the body interests you?"
    ],
    "insight": [
      "脚には関節・骨・筋肉・腱など異なる構造があります。部位を選び、その位置と研究で調べる量を確かめます。",
      "Joints, bones, muscles and tendons are different structures. Choose a region to see its location and the quantity studied there."
    ],
    "limit": [
      "選択色は身体状態を表しません。位置の図は模式図で、痛みの原因や個人の身体への力は分かりません。",
      "Selection colour does not represent bodily state. The location diagram does not establish pain causes or personal forces."
    ],
    "prompt": [
      "その部位が気になった場面",
      "When did the region catch your attention?"
    ],
    "choices": [
      [
        "走り始め",
        "Start"
      ],
      [
        "途中",
        "During"
      ],
      [
        "走った後",
        "After the run"
      ]
    ],
    "next": [
      "その部位についてどんな知識が欲しいですか？",
      "What would you like to know about that region?"
    ],
    "visual": "body",
    "theme": "B2"
  },
  "body-upper": {
    "title": [
      "体幹と腕の動き",
      "Torso and arm movement"
    ],
    "sources": [
      "D"
    ],
    "links": [],
    "question": [
      "腕や体幹の何が気になった？",
      "What did you notice about your arms or torso?"
    ],
    "insight": [
      "腕の動き、肩の感じ、体幹の姿勢など、本人が覚えていることを言葉に分けて整理します。",
      "Separate what you remember about arm movement, shoulder sensations and torso posture."
    ],
    "limit": [
      "下肢の研究結果から上半身の動きや効果は判断できません。見たことと感じたことを分けます。",
      "Lower-limb research does not establish upper-body motion or its effects. Keep observation and sensation separate."
    ],
    "prompt": [
      "気になった場所",
      "Which area interests you?"
    ],
    "choices": [
      [
        "肩",
        "Shoulders"
      ],
      [
        "腕",
        "Arms"
      ],
      [
        "体幹",
        "Torso"
      ]
    ],
    "next": [
      "見たことと感じたことをどう区別しますか？",
      "How would you distinguish what you saw from what you felt?"
    ],
    "visual": "upper",
    "theme": "B2"
  },
  "reference-reading": {
    "title": [
      "12部位の参考値の見方",
      "Reading body-region references"
    ],
    "sources": [
      "S"
    ],
    "links": [
      "joint-work",
      "muscle-signal",
      "tissue-stress",
      "tendon-strain",
      "sole-force",
      "step-repeat",
      "record-origin-missing"
    ],
    "question": [
      "この部位の100は何を表す？",
      "What does 100 mean for this region?"
    ],
    "insight": [
      "100は同じ部位・同じ研究指標の参照条件です。筋肉の電気信号、関節の仕事、足裏の力などは別の量です。",
      "100 refers to the reference condition for the same region and measure. Muscle signals, joint work and plantar force are different quantities."
    ],
    "limit": [
      "100は正常・安全の境界ではありません。別部位を順位付けせず、条件外は算出しません。",
      "100 is not a normal or safe threshold. Regions are not ranked, and values outside the supported conditions are not calculated."
    ],
    "prompt": [
      "知りたいこと",
      "What would you like to clarify?"
    ],
    "choices": [
      [
        "100の基準",
        "Reference condition"
      ],
      [
        "測っている量",
        "Quantity studied"
      ],
      [
        "使える範囲",
        "Supported conditions"
      ]
    ],
    "next": [
      "この数字と自分の感覚はどう違う情報ですか？",
      "How is this number different from your own sensations?"
    ],
    "visual": "reference",
    "theme": "A3"
  },
  "slope-running": {
    "title": [
      "上り坂・下り坂",
      "Uphill and downhill"
    ],
    "sources": [
      "V",
      "D"
    ],
    "links": [
      "slope-body",
      "step-repeat"
    ],
    "question": [
      "坂道の向きや角度を覚えている？",
      "What do you remember about hill direction or angle?"
    ],
    "insight": [
      "坂道がコースに占める割合と傾斜角度は別です。研究では一定速度で傾斜を変え、部位ごとの指標を調べています。",
      "The share of a route on hills is different from its slope angle. Researchers changed gradient at a fixed speed and examined separate body-region measures."
    ],
    "limit": [
      "平坦との比較結果は研究参加者の平均です。坂道の割合から角度や本人の負荷、怪我の可能性は求めません。",
      "Comparisons with level running are study group means. Route shares do not determine slope angle, personal load or injury likelihood."
    ],
    "prompt": [
      "覚えている坂道",
      "What kind of slope do you remember?"
    ],
    "choices": [
      [
        "上り",
        "Uphill"
      ],
      [
        "平坦",
        "Level"
      ],
      [
        "下り",
        "Downhill"
      ]
    ],
    "next": [
      "坂の向きと気になった身体部位を別々に思い出せますか？",
      "Can you recall slope direction and the region you noticed separately?"
    ],
    "visual": "slope",
    "theme": "C1"
  },
  "course-surface": {
    "title": [
      "路面",
      "Running surfaces"
    ],
    "sources": [
      "M",
      "L"
    ],
    "links": [
      "surface-measures",
      "sole-force",
      "running-motion-basics"
    ],
    "question": [
      "道の種類と足元の特徴は同じ？",
      "Does surface type tell you all about the footing?"
    ],
    "insight": [
      "路面の種類とは別に、凹凸や滑りやすさ、足元の感覚を考えられます。硬さの研究では、測定項目によって結果が異なりました。",
      "Unevenness, slipperiness and sensations are separate from surface type. Research on compliance reported different findings across measures."
    ],
    "limit": [
      "舗装・土などの名前だけで硬さを決めたり、安全性や負荷を順位付けしたりしません。",
      "Surface names alone do not establish compliance, safety rankings or loading."
    ],
    "prompt": [
      "覚えている足元",
      "What do you remember underfoot?"
    ],
    "choices": [
      [
        "凹凸",
        "Unevenness"
      ],
      [
        "滑りやすさ",
        "Slipperiness"
      ],
      [
        "沈み込み",
        "Yielding surface"
      ]
    ],
    "next": [
      "足元が気になった場面で、脚の感覚やペース、歩く・休むなどの行動に変化はありましたか？",
      "When the footing stood out, did your leg sensations, pace or actions such as walking or resting change?"
    ],
    "visual": "surface",
    "theme": "C1"
  },
  "course-weather": {
    "title": [
      "気温・天候",
      "Temperature and weather"
    ],
    "sources": [
      "H",
      "D"
    ],
    "links": [
      "weather-safety"
    ],
    "question": [
      "気温以外に何を覚えている？",
      "What do you remember besides temperature?"
    ],
    "insight": [
      "日差し・湿度・風は暑さを考える別の情報です。気温だけから暑さ指数は求められません。",
      "Sun, humidity and wind provide other context for heat. Air temperature alone cannot establish wet-bulb globe temperature (WBGT)."
    ],
    "limit": [
      "本人の記録以外の当時の天候や現在の暑さ指数は推定しません。強い異変があれば運動を中止することを優先します。",
      "Past weather and current WBGT are not inferred. If severe symptoms occur, stopping exercise takes priority."
    ],
    "prompt": [
      "印象に残った環境",
      "Which conditions stood out?"
    ],
    "choices": [
      [
        "日差し",
        "Sun"
      ],
      [
        "風",
        "Wind"
      ],
      [
        "蒸し暑さ",
        "Humid heat"
      ]
    ],
    "next": [
      "その環境で、暑さの感じ方や息の弾み方、休憩などの行動はどう変わりましたか？",
      "In those conditions, how did heat sensation, breathing or actions such as taking a break change?"
    ],
    "visual": "weather",
    "theme": "C2"
  },
  "course-location": {
    "title": [
      "屋外・室内",
      "Outdoor and indoor running"
    ],
    "sources": [
      "D",
      "F"
    ],
    "links": [
      "record-origin-missing",
      "running-motion-basics"
    ],
    "question": [
      "どこで、どう記録した？",
      "Where and how was the run recorded?"
    ],
    "insight": [
      "屋外・室内という場所の違いと、GPS・機器の表示・本人入力という記録方法の違いは別です。",
      "Outdoor or indoor location is separate from recording by GPS, a machine display or personal entry."
    ],
    "limit": [
      "トレッドミル研究の条件を本人の屋外走行と同一視しません。屋内の距離や経路をGPSのない情報から補いません。",
      "Treadmill study conditions are not your outdoor run. Indoor distance or routes are not filled in from missing GPS data."
    ],
    "prompt": [
      "覚えている記録方法",
      "Which method do you remember?"
    ],
    "choices": [
      [
        "機器の表示",
        "Machine display"
      ],
      [
        "GPS",
        "GPS"
      ],
      [
        "自分で入力",
        "Manual entry"
      ]
    ],
    "next": [
      "今回の記録で何が測られ、何を自分で入力しましたか？",
      "What was measured, and what did you enter yourself?"
    ],
    "visual": "location",
    "theme": "C2"
  },
  "fatigue-reading": {
    "title": [
      "疲れの感じ方",
      "Understanding fatigue"
    ],
    "sources": [
      "R"
    ],
    "links": [
      "effort-fatigue-recovery",
      "perceived-intensity"
    ],
    "question": [
      "きつさと疲れをどう言葉にする？",
      "How would you describe effort and fatigue?"
    ],
    "insight": [
      "運動のきつさと疲れている感覚は、研究では異なる問いとして扱われることがあります。本人がいつも明確に区別できるとは限りません。",
      "Research may ask different questions about exertion and fatigue. People do not always distinguish them clearly."
    ],
    "limit": [
      "研究で使う別の尺度に本人の回答を換算しません。言葉や数値は身体の損傷や回復完了を示しません。",
      "Your responses are not converted to another scale. Words and ratings do not establish tissue damage or completed recovery."
    ],
    "prompt": [
      "考えたい場面",
      "Which situation interests you?"
    ],
    "choices": [
      [
        "運動中のきつさ",
        "Effort during exercise"
      ],
      [
        "終わった後の疲れ",
        "Fatigue afterwards"
      ],
      [
        "区別しづらかった",
        "Hard to distinguish"
      ]
    ],
    "next": [
      "どんな言葉ならそのときの感覚を伝えられそうですか？",
      "What words best describe what you felt?"
    ],
    "visual": "sensations",
    "theme": "B1"
  },
  "recovery-discomfort": {
    "title": [
      "筋肉痛・違和感",
      "Soreness and discomfort"
    ],
    "sources": [
      "N",
      "R",
      "Q"
    ],
    "links": [
      "exercise-safety",
      "tissue-stress",
      "tendon-strain"
    ],
    "question": [
      "いつ、どこで、何を感じた？",
      "When and where did you notice something?"
    ],
    "insight": [
      "身体の場所、感じた場面、本人の言葉を分けて考えます。研究上の参考値と痛み・違和感は別の情報です。",
      "Separate the location, situation and your own description. Research references and pain or discomfort are different information."
    ],
    "limit": [
      "強い痛みや体調の異変があれば運動を中止してください。原因を推定せず、痛みを再現するために走ることも勧めません。",
      "Stop exercising if you develop severe pain or feel seriously unwell. No cause is inferred, and running to reproduce pain is not encouraged."
    ],
    "prompt": [
      "感じた場面",
      "When did you notice it?"
    ],
    "choices": [
      [
        "運動中",
        "During"
      ],
      [
        "運動後",
        "After"
      ],
      [
        "後日",
        "A later day"
      ]
    ],
    "next": [
      "部位と場面について覚えている範囲で何を残したいですか？",
      "What do you want to remember about the location and timing?"
    ],
    "visual": "discomfort",
    "theme": "B3"
  },
  "recovery-rest": {
    "title": [
      "休養と回復",
      "Rest and recovery"
    ],
    "sources": [
      "D",
      "W"
    ],
    "links": [
      "sleep-rest",
      "effort-fatigue-recovery"
    ],
    "question": [
      "休んだ日と休めた日は同じ？",
      "Is taking a rest day the same as feeling rested?"
    ],
    "insight": [
      "走行記録、本人が残した休養の記録、記録がない日は別です。休養の申告と休めた感覚も分けて考えます。",
      "A recorded run, a declared rest day and a day without records differ. A rest declaration and feeling rested are also different."
    ],
    "limit": [
      "記録がない日を休養日とみなしません。休養日数や回復の程度を自動で決めません。",
      "A day without a record is not automatically a rest day. Rest duration and recovery are not assigned."
    ],
    "prompt": [
      "振り返りたいこと",
      "What would you like to reflect on?"
    ],
    "choices": [
      [
        "走らなかった日",
        "A day without running"
      ],
      [
        "休めた感覚",
        "Feeling rested"
      ],
      [
        "記録がない日",
        "A day without a record"
      ]
    ],
    "next": [
      "休養について記録していないことは何ですか？",
      "What is missing from your rest-day records?"
    ],
    "visual": "rest",
    "theme": "C4"
  },
  "recovery-context": {
    "title": [
      "疲れを考える視点",
      "Context of fatigue"
    ],
    "sources": [
      "D",
      "R",
      "W"
    ],
    "links": [
      "effort-fatigue-recovery",
      "record-origin-missing"
    ],
    "question": [
      "走った日の状況はどこまで分かる？",
      "How much do your records tell you about that day?"
    ],
    "insight": [
      "走行の記録と生活の記録を、本人が選んで並べられます。疲労感・睡眠・一日の調子は別の情報です。",
      "You can explicitly choose a run and a daily record to examine together. Fatigue, sleep and daily condition are separate information."
    ],
    "limit": [
      "同じ日付でも出来事が同時とは限りません。生活条件が疲労の原因だったとは決めません。",
      "Matching dates do not establish simultaneous events. Daily conditions are not assigned as the cause of fatigue."
    ],
    "prompt": [
      "照合したいこと",
      "What would you like to look at together?"
    ],
    "choices": [
      [
        "睡眠",
        "Sleep"
      ],
      [
        "その日の調子",
        "Daily condition"
      ],
      [
        "走行の条件",
        "Run conditions"
      ]
    ],
    "next": [
      "まだ分からないことはどんな情報があれば考えられますか？",
      "What other information might help you think about what is unknown?"
    ],
    "visual": "context",
    "theme": "B1"
  },
  "life-food": {
    "title": [
      "食事・水分",
      "Food and fluids"
    ],
    "sources": [
      "D",
      "H"
    ],
    "links": [
      "fueling-basics",
      "weather-safety",
      "exercise-safety"
    ],
    "question": [
      "どの場面で食事や水分を取れた？",
      "When could you eat or drink?"
    ],
    "insight": [
      "走る時間や暑さ、途中の休憩などと合わせて、食事や水分を取れた場面を振り返りましょう。",
      "Recall opportunities to eat or drink alongside duration, heat and breaks."
    ],
    "limit": [
      "この記録から栄養不足や脱水を診断せず、必要量・補給間隔も決めません。",
      "These records do not diagnose nutrient deficiency or dehydration, or prescribe amounts or intervals."
    ],
    "prompt": [
      "思い出したい場面",
      "Which period would you like to recall?"
    ],
    "choices": [
      [
        "走る前",
        "Before"
      ],
      [
        "走行中",
        "During"
      ],
      [
        "走った後",
        "After"
      ]
    ],
    "next": [
      "補給できた場所や場面と、そのときの身体の感覚について、覚えていることはありますか？",
      "What do you remember about opportunities to eat or drink and how your body felt then?"
    ],
    "visual": "food",
    "theme": "C3"
  },
  "life-daily": {
    "title": [
      "日々のコンディション",
      "Daily condition"
    ],
    "sources": [
      "D",
      "W"
    ],
    "links": [
      "record-origin-missing",
      "sleep-rest"
    ],
    "question": [
      "その日の調子をどう残した？",
      "How did you record your daily condition?"
    ],
    "insight": [
      "起きたときの感覚、一日の調子、自由記述はそれぞれ別の情報です。本人が選んだ日付の回答だけを確認します。",
      "How you felt on waking, daily condition and personal notes are distinct. Only the date you choose is reviewed."
    ],
    "limit": [
      "回答を点数にまとめません。走行との自動関連付けや、翌日の走行可否の判断もしません。",
      "Responses are not combined into a score or automatically linked to a run. They do not determine whether you can run tomorrow."
    ],
    "prompt": [
      "確認したい生活情報",
      "Which daily information interests you?"
    ],
    "choices": [
      [
        "起きたとき",
        "On waking"
      ],
      [
        "一日の調子",
        "During the day"
      ],
      [
        "自由記述",
        "Personal note"
      ]
    ],
    "next": [
      "自分の言葉で調子を残すなら何を残したいですか？",
      "What would you want to describe in your own words?"
    ],
    "visual": "daily",
    "theme": "C3"
  },
  "sleep-recovery": {
    "title": [
      "睡眠",
      "Sleep"
    ],
    "sources": [
      "D",
      "W"
    ],
    "links": [
      "sleep-rest"
    ],
    "question": [
      "布団にいた時間と眠った時間は同じ？",
      "Is time in bed the same as sleep duration?"
    ],
    "insight": [
      "就床から起床までの時間には、眠る前や途中で目が覚めた時間も含まれ得ます。睡眠時間を本人が申告した場合とは記録方法が異なります。",
      "Time from going to bed to getting up may include time awake. It differs from self-reported sleep duration."
    ],
    "limit": [
      "入力方法が不明な時間を同じ量として扱いません。休養感から睡眠の質や翌日の安全性を判定しません。",
      "Times of unknown origin are not treated as equivalent. Feeling rested does not establish sleep quality or next-day safety."
    ],
    "prompt": [
      "睡眠記録の意味",
      "What did your sleep record describe?"
    ],
    "choices": [
      [
        "就床・起床の時刻",
        "Bedtime and getting-up time"
      ],
      [
        "眠った時間の申告",
        "Self-reported sleep duration"
      ],
      [
        "休まった感覚",
        "Feeling rested"
      ]
    ],
    "next": [
      "時間の長さと起きた時の感覚はどう違いましたか？",
      "How did duration differ from how you felt on waking?"
    ],
    "visual": "sleep",
    "theme": "C3"
  },
  "practice-warmup": {
    "title": [
      "ウォームアップ",
      "Preparing to run"
    ],
    "sources": [
      "Q",
      "D"
    ],
    "links": [
      "exercise-safety"
    ],
    "question": [
      "走る前に何を確認した？",
      "What did you check before running?"
    ],
    "insight": [
      "一般的な運動の注意では、体調や天候を確認し、準備をしてから運動することが案内されています。",
      "General exercise guidance advises checking how you feel and the weather, and preparing before activity."
    ],
    "limit": [
      "準備をしたことだけで安全や怪我の予防を保証しません。異変があれば運動の開始を優先しないでください。",
      "Preparing does not guarantee safety or injury prevention. Do not prioritise starting exercise if you feel unwell."
    ],
    "prompt": [
      "覚えている準備",
      "What preparation do you remember?"
    ],
    "choices": [
      [
        "体調の確認",
        "Checked how I felt"
      ],
      [
        "天候の確認",
        "Checked weather"
      ],
      [
        "身体を動かす準備",
        "Prepared to move"
      ]
    ],
    "next": [
      "次に走る前に確認したいことは何ですか？",
      "What would you want to check before another run?"
    ],
    "visual": "warmup",
    "theme": "C4"
  },
  "practice-during": {
    "title": [
      "走行中の対応",
      "During the run"
    ],
    "sources": [
      "Q",
      "D"
    ],
    "links": [
      "exercise-safety",
      "weather-safety"
    ],
    "question": [
      "途中で行動を変えた理由は？",
      "Why did you change what you were doing during the run?"
    ],
    "insight": [
      "ペースを変えた、休んだ、終えたなど、途中の行動を覚えている範囲で整理できます。保存した目印があれば、その場面を振り返る手掛かりになります。",
      "Recall changes such as slowing, resting or stopping. A saved flag can mark a recorded moment."
    ],
    "limit": [
      "目印は記録した場面を探す手掛かりです。強い痛みや体調の異変があれば記録より中止を優先してください。",
      "A marker helps locate a recorded moment. Stop exercise rather than prioritise logging if severe pain or serious symptoms occur."
    ],
    "prompt": [
      "思い出す行動",
      "What action do you remember?"
    ],
    "choices": [
      [
        "ペースを変えた",
        "Changed pace"
      ],
      [
        "途中で休んだ",
        "Took a break"
      ],
      [
        "走るのをやめた",
        "Stopped running"
      ]
    ],
    "next": [
      "行動を変えた理由を覚えていますか？",
      "What do you remember about why you changed your action?"
    ],
    "visual": "during",
    "theme": "C4"
  },
  "practice-after": {
    "title": [
      "クールダウン・ストレッチ",
      "After the run"
    ],
    "sources": [
      "Q",
      "D"
    ],
    "links": [
      "exercise-safety"
    ],
    "question": [
      "終わった後に何をして、どう感じた？",
      "What did you do and feel after finishing?"
    ],
    "insight": [
      "通常の運動終了後は、身体の調子を確認し、整理運動を行うことが一般的な注意に含まれます。実施した行動と感覚は別です。",
      "After a routine finish, general guidance includes checking how you feel and cooling down. Actions and sensations are separate."
    ],
    "limit": [
      "ストレッチの効果や回復を本人記録から決めません。体調の異変があるときは整理運動のために継続しないでください。",
      "Your record does not establish stretching effects or recovery. Do not continue just to cool down if you feel unwell."
    ],
    "prompt": [
      "振り返りたい行動",
      "Which action do you remember?"
    ],
    "choices": [
      [
        "整理運動",
        "Cooling down"
      ],
      [
        "休憩",
        "Resting"
      ],
      [
        "体調の確認",
        "Checking how I felt"
      ]
    ],
    "next": [
      "終了後に気になった感覚はありますか？",
      "What did you notice after finishing?"
    ],
    "visual": "after",
    "theme": "C4"
  },
  "practice-boundaries": {
    "title": [
      "無理をしない判断",
      "When to stop"
    ],
    "sources": [
      "Q"
    ],
    "links": [
      "exercise-safety"
    ],
    "question": [
      "記録より中止を優先する場面は？",
      "When should stopping take priority over recording?"
    ],
    "insight": [
      "強い痛みや体調の異変がある場合、運動を中止することが一般的な注意です。必要に応じ医療機関などに相談してください。",
      "General guidance advises stopping exercise if severe pain or serious symptoms occur. Seek medical advice as needed."
    ],
    "limit": [
      "この画面は個人の安全性や運動可否を判定しません。記録・質問への回答を続ける必要はありません。",
      "This screen does not determine personal safety or fitness to exercise. You do not need to continue recording or answering."
    ],
    "prompt": [
      "後から考えたいこと（任意）",
      "Optional reflection for later"
    ],
    "choices": [
      [
        "体調の変化",
        "Change in how I felt"
      ],
      [
        "中止を選んだ場面",
        "When I chose to stop"
      ],
      [
        "相談したい疑問",
        "A question for advice"
      ]
    ],
    "next": [
      "無理に運動を続けず、必要なら何を相談したいですか？",
      "Without continuing exercise unnecessarily, what might you want to ask about?"
    ],
    "visual": "stop",
    "theme": "C4"
  },
  "goal-meaning": {
    "title": [
      "走る目的",
      "Why I run"
    ],
    "sources": [
      "D"
    ],
    "links": [],
    "question": [
      "いま走ることで何を得たい？",
      "What do you want from running now?"
    ],
    "insight": [
      "走る目的は人によって異なり、以前の自分と違ってもかまいません。距離や速さだけで目的を決める必要はありません。",
      "People run for different reasons, and yours may change. Your purpose need not be defined by distance or speed."
    ],
    "limit": [
      "目的を自動で推定・採点しません。理由を選んだり書いたりすることも任意です。",
      "Purposes are not inferred or graded. Choosing or writing a reason is optional."
    ],
    "prompt": [
      "今考えたいこと",
      "What matters to you now?"
    ],
    "choices": [
      [
        "気分転換",
        "A change of pace"
      ],
      [
        "走る経験そのもの",
        "The experience itself"
      ],
      [
        "自分の目標",
        "A personal goal"
      ]
    ],
    "next": [
      "以前の目的と今の目的は同じですか？休む・保留することも含め、今大切にしたいことを言葉にできます。",
      "Has your purpose changed? You can describe what matters now, including resting or leaving the question open."
    ],
    "visual": "purpose",
    "theme": "D1"
  },
  "goal-choices": {
    "title": [
      "目標との付き合い方",
      "Working with goals"
    ],
    "sources": [
      "D"
    ],
    "links": [],
    "question": [
      "目標の数字と経験にはどんな違いがある？",
      "How do a target and the experience differ?"
    ],
    "insight": [
      "距離や時間の目標があっても、それを達成したかどうかと、本人がどう感じたかは別です。",
      "Even with a distance or time target, whether it was reached is separate from how you felt."
    ],
    "limit": [
      "目標の未達を失敗と採点しません。目標が保存されていない場合は推定しません。",
      "Missing a target is not graded as failure. An unsaved target is not inferred."
    ],
    "prompt": [
      "考えたい目標",
      "What aspect of a target interests you?"
    ],
    "choices": [
      [
        "距離",
        "Distance"
      ],
      [
        "時間",
        "Time"
      ],
      [
        "数字以外の目的",
        "A non-numeric purpose"
      ]
    ],
    "next": [
      "数字以外に今回の経験から得たものはありますか？",
      "What did you gain besides the numbers?"
    ],
    "visual": "goal",
    "theme": "D1"
  },
  "goal-enjoyment": {
    "title": [
      "楽しみ方",
      "Enjoying running"
    ],
    "sources": [
      "D"
    ],
    "links": [],
    "question": [
      "数字とは別に何が印象に残った？",
      "What stood out besides numbers?"
    ],
    "insight": [
      "道の景色、走っている時間、走った後の気分など、本人が覚えている経験に目を向けます。",
      "Consider experiences you remember, such as scenery, time spent running or how you felt afterwards."
    ],
    "limit": [
      "楽しさを点数化しません。楽しめなかった日も書かなくてもよく、行動を強制しません。",
      "Enjoyment is not scored. You need not write about an unenjoyable day, and no behaviour is required."
    ],
    "prompt": [
      "印象に残ったこと",
      "What stood out?"
    ],
    "choices": [
      [
        "場所や景色",
        "Place or scenery"
      ],
      [
        "走っている感覚",
        "The feeling of running"
      ],
      [
        "終わった後の気分",
        "Mood afterwards"
      ]
    ],
    "next": [
      "もう一度思い出したい場面はありますか？",
      "Is there a moment you would like to remember?"
    ],
    "visual": "enjoyment",
    "theme": "D1"
  },
  "personal-record-use": {
    "title": [
      "自分に合う記録の使い方",
      "Using records in my own way"
    ],
    "sources": [
      "D"
    ],
    "links": [
      "record-origin-missing"
    ],
    "question": [
      "次の疑問に何の記録が役立つ？",
      "Which records help with your next question?"
    ],
    "insight": [
      "距離、感覚、走行条件など、必要な情報は本人の疑問によって変わります。記録しないことも選べます。",
      "Useful information depends on your question: distance, sensations, conditions or something else. Not recording is also a choice."
    ],
    "limit": [
      "記録量を評価せず、追跡や学習を強制しません。空欄と保存失敗を区別します。",
      "The amount of logging is not graded and neither logging nor learning is required. Blank fields differ from failed reads."
    ],
    "prompt": [
      "残したい手掛かり",
      "Which information would you like to keep?"
    ],
    "choices": [
      [
        "距離・時間",
        "Distance and time"
      ],
      [
        "身体の感覚",
        "Body sensations"
      ],
      [
        "道や生活の条件",
        "Route or daily context"
      ]
    ],
    "next": [
      "自分の問いに不要だった情報はありますか？",
      "Was any recorded information unnecessary for your question?"
    ],
    "visual": "record",
    "theme": "D2"
  }
});
export const THEMES=freeze({
  "A1": [
    "distance-time-pace",
    "running-effort"
  ],
  "A2": [
    "saved-comparison"
  ],
  "A3": [
    "reference-reading"
  ],
  "B1": [
    "felt-fatigue",
    "fatigue-reading",
    "recovery-context"
  ],
  "B2": [
    "body-posture",
    "body-movement",
    "body-upper"
  ],
  "B3": [
    "recovery-discomfort"
  ],
  "C1": [
    "slope-running",
    "course-surface"
  ],
  "C2": [
    "course-weather",
    "course-location"
  ],
  "C3": [
    "life-food",
    "life-daily",
    "sleep-recovery"
  ],
  "C4": [
    "recovery-rest",
    "practice-warmup",
    "practice-during",
    "practice-after",
    "practice-boundaries"
  ],
  "D1": [
    "goal-meaning",
    "goal-choices",
    "goal-enjoyment"
  ],
  "D2": [
    "voluntary-reflection",
    "personal-record-use"
  ]
});
