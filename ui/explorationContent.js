const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
export const CONTENT=freeze({
  "running-effort": {
    "title": [
      "走行中の運動強度",
      "Exercise intensity during a run"
    ],
    "sources": [
      "INTENSITY",
      "TALKTEST",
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
      "同じペースでも、坂道や暑さ、その日の調子によって運動中に感じる努力の程度は変わり得ます。",
      "The same pace can feel different depending on hills, heat and how you feel that day."
    ],
    "limit": [
      "運動中に感じる努力の程度は運動前後の疲労感の回答とは別の情報です。会話の余裕を思い出せないときは、記録だけを確認できます。",
      "Effort during exercise is separate from fatigue responses before and after exercise. If you do not remember how easily you could talk, you can review the record alone."
    ],
    "prompt": [
      "思い出せる会話の余裕",
      "What do you recall about ease of conversation?"
    ],
    "choices": [
      [
        "会話する余裕があった",
        "I could keep talking"
      ],
      [
        "数語話すと息継ぎが必要だった",
        "I needed a breath after a few words"
      ],
      [
        "走っている途中で変化した",
        "It changed during the run"
      ],
      [
        "覚えていない",
        "I don’t remember"
      ]
    ],
    "next": [
      "どの場面でそのように感じたか、次に確認したいことはありますか？",
      "Is there a particular part of the run or a question you want to revisit?"
    ],
    "visual": "pace",
    "theme": "A1",
    "headline": [
      "走行中の運動強度",
      "Exercise intensity during a run"
    ],
    "lead": [
      "走っている間の呼吸や会話の余裕を、ペースや坂道と照らし合わせてみましょう。",
      "Review your breathing and ease of conversation alongside your pace and any hills you ran."
    ],
    "photoIds": [],
    "sections": []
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
    "theme": "A1",
    "headline": [
      "距離・時間・ペース",
      "Distance, time and pace"
    ],
    "lead": [
      "全体の時間と距離から平均ペースを読み、途中の走りを思い出してみましょう。",
      "Read your average pace from total distance and time, then think back to how you ran along the way."
    ],
    "photoIds": [],
    "sections": []
  },
  "felt-fatigue": {
    "title": [
      "自分が感じた疲れ",
      "My perceived fatigue"
    ],
    "sources": [
      "D",
      "R",
      "FATIGUE2017"
    ],
    "links": [
      "effort-fatigue-recovery",
      "record-origin-missing",
      "perceived-intensity"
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
    "theme": "B1",
    "headline": [
      "自分が感じた疲れ",
      "My perceived fatigue"
    ],
    "lead": [
      "疲労感の回答と、そのときの身体の感覚を見直してみましょう。",
      "Revisit your fatigue responses and how your body felt at the time."
    ],
    "photoIds": [],
    "sections": [
      {
        "id": "fatigue-reading",
        "title": [
          "疲れの感じ方",
          "Understanding fatigue"
        ],
        "insight": [
          "運動中に感じる努力の程度と疲労感は、研究では異なる問いとして扱われることがあります。本人がいつも明確に区別できるとは限りません。",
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
            "運動中に感じる努力の程度",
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
        "sources": [
          "R"
        ]
      }
    ]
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
      "比較する2件を自分で選び、一回の走行距離と平均ペースを並べます。",
      "Choose two runs yourself to compare their distances and average pace."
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
    "theme": "A2",
    "headline": [
      "過去の走りとの比較",
      "Compare past runs"
    ],
    "lead": [
      "距離やペースに加えて、走った条件や感じ方を比べてみましょう。",
      "Compare distance and pace alongside the conditions and how each run felt."
    ],
    "photoIds": [],
    "sections": []
  },
  "voluntary-reflection": {
    "title": [
      "気付きと次の確認",
      "Insights and next questions"
    ],
    "sources": [
      "D"
    ],
    "links": [
      "record-origin-missing"
    ],
    "question": [
      "以前の疑問に今どう考える？",
      "How do you now think about an earlier question?"
    ],
    "insight": [
      "中断しても以前のメモから再開し、今の気づきを残せます。",
      "Pause and resume from an earlier note, then record your current thoughts."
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
    "theme": "D2",
    "headline": [
      "次に走るとき、何を確かめたい？",
      "What would you like to notice next time?"
    ],
    "lead": [
      "気づいたことや気になることを、必要なときに自分の言葉で残せます。",
      "Whenever useful, write down what you noticed or would like to find out, in your own words."
    ],
    "photoIds": [],
    "sections": [
      {
        "id": "personal-record-use",
        "title": [
          "自分に合う記録の使い方",
          "Using records in my own way"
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
        "sources": [
          "D"
        ]
      }
    ]
  },
  "body-posture": {
    "title": [
      "姿勢と走る動作",
      "Posture and movement"
    ],
    "sources": [
      "F",
      "G",
      "L",
      "D"
    ],
    "links": [
      "running-motion-basics",
      "speed-motion",
      "conditioning",
      "activity-types"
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
    "theme": "B2",
    "headline": [
      "走るとき、脚や腕はどう動く？",
      "How do your legs and arms move when you run?"
    ],
    "lead": [
      "接地から次の接地までの動きと、自分が覚えている姿勢や腕の感覚を考えます。",
      "Explore the movement from one foot contact to the next, and recall your posture and how your arms felt."
    ],
    "photoIds": [],
    "sections": [
      {
        "id": "body-upper",
        "title": [
          "体幹と腕の動き",
          "Torso and arm movement"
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
        "sources": [
          "D"
        ]
      }
    ]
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
      "脚には関節・骨・筋肉・腱などがあり、それぞれ働きが異なります。",
      "The legs contain joints, bones, muscles and tendons with different functions."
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
    "theme": "B2",
    "headline": [
      "足・膝・股関節はどこにある？",
      "Where are the ankle, knee and hip?"
    ],
    "lead": [
      "身体の部位を選び、その位置や研究で調べる量を見てみましょう。",
      "Choose a body region to explore its location and what researchers measure there."
    ],
    "photoIds": [],
    "sections": []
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
    "theme": "A3",
    "headline": [
      "身体の参考値「100」は何を表す？",
      "What does a reference value of 100 mean?"
    ],
    "lead": [
      "研究の条件を基準にした数値の読み方を、部位ごとに確認しましょう。",
      "Explore how research-based reference values are read within each body region."
    ],
    "photoIds": [],
    "sections": []
  },
  "slope-running": {
    "title": [
      "上り坂・下り坂",
      "Uphill and downhill"
    ],
    "sources": [
      "V",
      "D",
      "Q",
      "HILLREVIEW"
    ],
    "links": [
      "slope-body",
      "tissue-stress"
    ],
    "question": [
      "坂道の向きや角度を覚えている？",
      "What do you remember about hill direction or angle?"
    ],
    "insight": [
      "同じ距離でも、坂の向きや急さが違えば走った印象は変わり得ます。坂道の割合と勾配を区別して、自分の感覚を振り返ってみましょう。",
      "Even over the same distance, direction and steepness may change how a run feels. Distinguish route shares from gradient as you reflect."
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
    "theme": "C1",
    "headline": [
      "坂道では、走った感覚がどう変わる？",
      "How does running on hills feel?"
    ],
    "lead": [
      "坂道の割合や傾きと、上り下りで感じた違いを整理してみましょう。",
      "Think about the share and gradient of hills, and how uphill and downhill running felt."
    ],
    "photoIds": [
      "hill-road"
    ],
    "sections": []
  },
  "course-surface": {
    "title": [
      "路面",
      "Running surfaces"
    ],
    "sources": [
      "M",
      "SAND98",
      "ROUGH23",
      "GRIP",
      "Q"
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
    "theme": "C1",
    "headline": [
      "舗装路と土の道、足元はどう違う？",
      "How do paved and unpaved routes feel?"
    ],
    "lead": [
      "路面の種類や凹凸、滑りやすさなどを、自分の感覚と照らし合わせます。",
      "Compare surface type, unevenness and slipperiness with your own experience."
    ],
    "photoIds": [
      "existing-surface"
    ],
    "sections": []
  },
  "course-weather": {
    "title": [
      "気温・天候",
      "Temperature and weather"
    ],
    "sources": [
      "H",
      "WEATHER_JSPO",
      "WEATHER_WBGT",
      "WEATHER_HOT",
      "WEATHER_COLD",
      "WEATHER_CDC",
      "WEATHER_HEAT",
      "WEATHER_EVAPORATION",
      "WEATHER_WIND",
      "Q",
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
      "暑さ指数には気温だけでなく湿度や輻射熱も関わります。",
      "WBGT reflects humidity and radiant heat as well as air temperature."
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
    "theme": "C2",
    "headline": [
      "日なたと日陰で、走りやすさは違う？",
      "How do sun and shade change the run?"
    ],
    "lead": [
      "気温に加え、日差しや湿度、風も思い出してみましょう。",
      "Think back to sunlight, humidity and wind as well as air temperature."
    ],
    "photoIds": [
      "existing-weather"
    ],
    "sections": []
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
      "running-motion-basics",
      "activity-types"
    ],
    "question": [
      "どこで、どう記録した？",
      "Where and how was the run recorded?"
    ],
    "insight": [
      "屋外でも機器表示や本人入力、屋内でも本人入力など、記録方法は場所と分けて考えます。",
      "Consider recording methods separately from location, including device readings or manual entry."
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
    "theme": "C2",
    "headline": [
      "屋外と室内、記録の取り方はどう違う？",
      "How do indoor and outdoor records differ?"
    ],
    "lead": [
      "走った場所と、距離・時間を調べた方法を分けて確認します。",
      "Review where you ran separately from how you obtained your distance and time."
    ],
    "photoIds": [],
    "sections": []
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
    "theme": "B3",
    "headline": [
      "痛みや違和感は、いつ・どこで感じた？",
      "When and where did discomfort occur?"
    ],
    "lead": [
      "覚えている場所や場面、感覚を整理しましょう。",
      "Review the location, circumstances and sensations you remember."
    ],
    "photoIds": [],
    "sections": []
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
      "休養の申告、走行記録、記録のない日を区別します。",
      "Distinguish a rest declaration, a run record and a day with no record."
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
    "theme": "C4",
    "headline": [
      "走らなかった日は、どんな過ごし方だった？",
      "How did you spend a day away from running?"
    ],
    "lead": [
      "休養したという記録と、休まったという感覚を別々に確認します。",
      "Review a recorded rest day separately from how rested you felt."
    ],
    "photoIds": [
      "sleep"
    ],
    "sections": []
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
      "record-origin-missing",
      "sleep-rest"
    ],
    "question": [
      "走った日の状況はどこまで分かる？",
      "How much do your records tell you about that day?"
    ],
    "insight": [
      "疲労感・睡眠・起床時や日中の調子は、それぞれ別の情報として確認します。",
      "Review fatigue, sleep, and how you felt on waking or during the day as separate information."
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
    "theme": "B1",
    "headline": [
      "走った日の体調や生活はどうだった？",
      "How did daily life and condition relate to your run?"
    ],
    "lead": [
      "選んだ日の生活記録と走行記録を並べ、気づいたことを整理しましょう。",
      "Place daily and running records you choose side by side and consider what stands out."
    ],
    "photoIds": [
      "sleep"
    ],
    "sections": [
      {
        "id": "life-daily",
        "title": [
          "日々のコンディション",
          "Daily condition"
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
        "sources": [
          "D",
          "W"
        ]
      }
    ]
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
      "走る時間や暑さ、途中の休憩は、補給できた場面を思い出す手掛かりです。",
      "Duration, heat and breaks can help you recall opportunities to eat or drink."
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
    "theme": "C3",
    "headline": [
      "走る前後、食事や水分をどう取った？",
      "How did you eat and drink around your run?"
    ],
    "lead": [
      "走る時間、暑さ、給水できる場所を思い出しながら振り返ります。",
      "Recall your running duration, heat and opportunities to drink."
    ],
    "photoIds": [
      "water-outdoor"
    ],
    "sections": []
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
    "theme": "C3",
    "headline": [
      "寝た時間と、休まった感覚は同じ？",
      "How do sleep duration and restfulness differ?"
    ],
    "lead": [
      "寝床にいた時間、眠った時間の申告、起床時の感覚を区別します。",
      "Distinguish time in bed, reported sleep time and how you felt on waking."
    ],
    "photoIds": [
      "sleep"
    ],
    "sections": []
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
      "途中でペースを変えた、休んだ、終えたなどの行動を思い出します。GPSの保存した目印も手掛かりになります。",
      "Recall actions such as changing pace, resting or ending the run. Saved GPS markers can help you revisit a moment."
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
    "theme": "C4",
    "headline": [
      "走る前・途中・終わった後に何をした？",
      "What did you do before, during and after your run?"
    ],
    "lead": [
      "準備、途中での調整、通常終了後の体調確認を振り返ります。",
      "Think back to preparation, adjustments during a run and how you checked your condition after a routine finish."
    ],
    "photoIds": [],
    "sections": [
      {
        "id": "practice-warmup",
        "title": [
          "ウォームアップ",
          "Preparing to run"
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
        "sources": [
          "Q",
          "D"
        ]
      },
      {
        "id": "practice-after",
        "title": [
          "クールダウン・ストレッチ",
          "After the run"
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
        "sources": [
          "Q",
          "D"
        ]
      }
    ]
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
    "theme": "C4",
    "headline": [
      "いつ走るのをやめ、助けを求める？",
      "When should you stop and seek help?"
    ],
    "lead": [
      "体調の異変に気づいたら中止し、必要に応じて相談する選択肢を確認します。",
      "Learn when to stop exercising after noticing unusual symptoms and when to seek help."
    ],
    "photoIds": [],
    "sections": []
  },
  "goal-meaning": {
    "title": [
      "走る目的",
      "Why I run"
    ],
    "sources": [
      "D",
      "McCormick2024"
    ],
    "links": [],
    "question": [
      "いま走ることで何を得たい？",
      "What do you want from running now?"
    ],
    "insight": [
      "走る目的は人によって異なり、以前の自分と違ってもかまいません。",
      "Running purposes differ between people and can change over time."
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
    "theme": "D1",
    "headline": [
      "自分にとって、走る楽しさとは？",
      "What makes running meaningful to you?"
    ],
    "lead": [
      "景色、気分、目的や目標との付き合い方など、自分にとって大切な経験を考えます。",
      "Consider scenery, mood, personal goals and what makes running meaningful to you."
    ],
    "photoIds": [
      "track-night"
    ],
    "sections": [
      {
        "id": "goal-choices",
        "title": [
          "目標との付き合い方",
          "Working with goals"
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
        "sources": [
          "D"
        ]
      },
      {
        "id": "goal-enjoyment",
        "title": [
          "楽しみ方",
          "Enjoying running"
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
        "sources": [
          "D"
        ]
      },
      {
        "id": "research-context",
        "title": [
          "走る理由と暮らし",
          "Reasons to run and daily life"
        ],
        "insight": [
          "新たに走り始めた人への面接研究では、本人にとって意味のある理由や生活上の制約が語られました。自分にとって何が大切か、振り返る手掛かりにできます。",
          "Interviews with people new to running identified personally meaningful reasons to run and constraints in daily life. These can prompt reflection on what matters to you."
        ],
        "sources": [
          "McCormick2024"
        ]
      }
    ]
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
    "recovery-context"
  ],
  "B2": [
    "body-posture",
    "body-movement"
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
    "sleep-recovery"
  ],
  "C4": [
    "recovery-rest",
    "practice-during",
    "practice-boundaries"
  ],
  "D1": [
    "goal-meaning"
  ],
  "D2": [
    "voluntary-reflection"
  ]
});
