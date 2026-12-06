const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
export const LESSON_CONTENT=freeze([
  {
    "id": "pace-basics",
    "group": 0,
    "title": [
      "平均ペースと区間ペース",
      "Average pace and splits"
    ],
    "goal": [
      "全体の平均と途中の速さを区別する",
      "Distinguish average pace from individual splits"
    ],
    "concept": [
      "合計時間を距離で割ると、1kmにかかった平均時間が分かります。同じ距離なら、時間が短い方が速い走りです。",
      "Divide total time by distance to get the average time per kilometre. For the same distance, a shorter time means a faster run."
    ],
    "example": [
      "6kmを33分で走る仮想例：33÷6＝5.5分、つまり5分30秒/km。2kmを12分で走る場合、6分＋6分でも5分＋7分でも平均は6分/kmです。",
      "Example: 6 km in 33 minutes gives 33 ÷ 6 = 5.5 minutes, or 5:30/km. Over 2 km, splits of 6 + 6 and 5 + 7 minutes both average 6:00/km."
    ],
    "limit": [
      "平均だけでは各区間の速さは分かりません。手入力は記録した経過時間、GPSは測定中の時間を用います。",
      "An average alone cannot reveal splits. Manual entries use elapsed time and GPS uses active measurement time."
    ],
    "sources": [
      "A",
      "D"
    ],
    "topic": "distance-time-pace",
    "practice": {
      "prompt": [
        "4kmを24分で走ると？",
        "What is the pace for 4 km in 24 minutes?"
      ],
      "choices": [
        [
          "6分/km",
          "6 min/km"
        ],
        [
          "4分/km",
          "4 min/km"
        ],
        [
          "24分/km",
          "24 min/km"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "24÷4＝6。",
          "24 ÷ 4 = 6."
        ],
        [
          "4は距離です。",
          "4 is the distance."
        ],
        [
          "24は合計時間です。",
          "24 is the total time."
        ]
      ]
    },
    "review": {
      "prompt": [
        "2km・12分だけを知っているとき、最初の1kmは？",
        "If you know only 2 km in 12 minutes, what was the first split?"
      ],
      "choices": [
        [
          "必ず6分",
          "Always 6 min"
        ],
        [
          "分からない",
          "Unknown"
        ],
        [
          "必ず5分",
          "Always 5 min"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "平均と区間は別です。",
          "An average is not a split."
        ],
        [
          "区間の記録が必要です。",
          "You need split data."
        ],
        [
          "5分は可能な例に過ぎません。",
          "5 minutes is only one possible example."
        ]
      ]
    },
    "question": [
      "同じ平均ペースでも走り方は違う？",
      "Can runs with the same average pace differ?"
    ],
    "headline": [
      "平均ペースはどうやって求める？",
      "How is average pace calculated?"
    ],
    "lead": [
      "1kmにかかった平均時間の意味を、短い計算例で理解します。",
      "Use a short calculation to understand the average time per kilometre."
    ]
  },
  {
    "id": "record-origin-missing",
    "group": 0,
    "title": [
      "記録の出所と欠けている情報",
      "Record origins and missing information"
    ],
    "goal": [
      "情報の由来と値がない理由を見分ける",
      "Identify where information comes from and why values are absent"
    ],
    "concept": [
      "手入力・GPSの取得ログ・算術値・本人の感覚・文献参考値は別です。後からの申告は元の計測ではありません。",
      "Manual input, GPS logs, calculated values, personal reports and literature references differ. A later report is not an original measurement."
    ],
    "example": [
      "仮に距離6kmと33分を入力した場合、5:30/kmは算術値です。疲労感0は有効な回答、未回答は値なし、読取失敗は状態が不明です。適用外の不算出も別です。",
      "If 6 km and 33 minutes are entered, 5:30/km is calculated. A fatigue response of 0 is valid; unanswered means no value, read failure means the state is unknown, and out-of-range non-calculation is different again."
    ],
    "limit": [
      "情報の出所と記録方法を確かめましょう。文献参考値は研究条件を基準とした値で、正常・安全の基準や本人の身体負荷を示すものではありません。前後の回答区分と実際の回答時刻は区別します。",
      "Check the origin and recording method of each value. Literature reference values use a study condition as a baseline; they do not indicate normality, safety or personal load. Distinguish before/after response categories from actual response times."
    ],
    "sources": [
      "A",
      "D",
      "R",
      "S"
    ],
    "topic": "voluntary-reflection",
    "practice": {
      "prompt": [
        "GPS距離だけで路面の種類は分かる？",
        "Does GPS distance reveal the surface type?"
      ],
      "choices": [
        [
          "分かる",
          "Yes"
        ],
        [
          "本人の記録などが別に必要",
          "Separate information is needed"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "距離と路面は別情報です。",
          "Distance and surface are different information."
        ],
        [
          "記録されていない内容は補えません。",
          "Missing information cannot be filled by guessing."
        ]
      ]
    },
    "review": {
      "prompt": [
        "疲労感の読み取りに失敗したときは？",
        "What if reading a fatigue response fails?"
      ],
      "choices": [
        [
          "0にする",
          "Set it to 0"
        ],
        [
          "未回答と断定",
          "Declare unanswered"
        ],
        [
          "読取失敗と示す",
          "Show read failure"
        ]
      ],
      "correct": 2,
      "reasons": [
        [
          "0は本人の回答です。",
          "0 is a personal response."
        ],
        [
          "保存状態が分かりません。",
          "The stored state is unknown."
        ],
        [
          "読み取れないことをそのまま示します。",
          "Report that the value cannot be read."
        ]
      ]
    },
    "question": [
      "この数字はどこから来た？",
      "Where did this value come from?"
    ],
    "headline": [
      "記録の数字は、どこから来た？",
      "Where did the numbers come from?"
    ],
    "lead": [
      "本人入力、計算値、感覚、研究の参考値などの違いを知ります。",
      "Learn how entered information, calculated values, feelings and literature reference values differ."
    ]
  },
  {
    "id": "step-pace",
    "group": 0,
    "title": [
      "歩幅・歩数と速さ",
      "Step length, step rate and speed"
    ],
    "goal": [
      "一歩の長さと1分間の歩数から速さを考える",
      "Understand speed from step length and steps per minute"
    ],
    "concept": [
      "一歩の長さ×1分間の歩数が、仮に一定なら1分で進む距離になります。研究でいうストライドは同じ足から次の同じ足までの2歩分です。",
      "With constant steps, step length × steps per minute gives distance per minute. A stride in research is the two steps between successive contacts of the same foot."
    ],
    "example": [
      "一歩80cm、毎分160歩なら128m/分。1000÷128＝約7分49秒/kmです。",
      "At 80 cm per step and 160 steps/min, distance is 128 m/min, giving about 7:49/km."
    ],
    "limit": [
      "仮想計算です。理想の歩数・歩幅を示さず、本人の歩幅も推定しません。",
      "This is hypothetical arithmetic, not an ideal step rate or an estimate of your step length."
    ],
    "sources": [
      "A"
    ],
    "topic": "distance-time-pace",
    "practice": {
      "prompt": [
        "一歩1m、毎分150歩なら？",
        "At 1 m per step and 150 steps/min?"
      ],
      "choices": [
        [
          "150m/分",
          "150 m/min"
        ],
        [
          "150km/分",
          "150 km/min"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "1×150＝150m。",
          "1 × 150 = 150 m."
        ],
        [
          "長さの単位はmです。",
          "The length unit is metres."
        ]
      ]
    },
    "review": {
      "prompt": [
        "歩幅が同じで毎分歩数が増える仮想例では？",
        "In this model, step length is fixed and step rate increases. What happens?"
      ],
      "choices": [
        [
          "進む距離が減る",
          "Distance per minute falls"
        ],
        [
          "進む距離が増える",
          "Distance per minute rises"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "掛ける回数が増えています。",
          "The number of steps increases."
        ],
        [
          "同じ一歩の長さをより多く繰り返します。",
          "The same step length repeats more often."
        ]
      ]
    },
    "question": [
      "一歩の長さと歩数で速さはどう変わる？",
      "How do step length and step rate change speed?"
    ],
    "headline": [
      "一歩の長さと歩数で速さはどう変わる？",
      "How do step length and step rate affect speed?"
    ],
    "lead": [
      "一歩の長さと1分間の歩数を使って、進む距離の例を考えます。",
      "Explore distance travelled using step length and steps per minute."
    ]
  },
  {
    "id": "running-motion-basics",
    "group": 1,
    "title": [
      "走る身体の動き",
      "Running movement"
    ],
    "goal": [
      "関節の位置、接地から次の接地まで、測る量を区別する",
      "Identify joints, phases of a gait cycle and different measurements"
    ],
    "concept": [
      "股関節は骨盤と脚のつなぎ目、膝は太ももの骨とすねの骨の間、足首はすねと足のつなぎ目です。同じ脚で接地から離地までが支持期、離地から次の接地までが遊脚期です。",
      "The hip connects pelvis and thigh, the knee thigh and shin, and the ankle lower leg and foot. For one leg, stance runs from contact to toe-off; swing runs from toe-off to the next contact."
    ],
    "example": [
      "かかと側、足裏の中央付近、前足部から接地する違いは、最初に地面へ触れる位置の違いです。角度を調べる動作計測、地面からの力を調べる力計、筋の電気信号を調べる電極は別の方法です。",
      "Heel-first, approximately simultaneous heel and forefoot, and forefoot-first contacts describe where the foot first meets the ground. Motion capture measures angles, force instruments measure ground forces, and electrodes record muscle signals."
    ],
    "limit": [
      "位置・動作の模式図であり、本人のフォームの計測や着地方法の優劣ではありません。Fukuchiは定期ランナー28名、Gazendamは活動的な男性10名の実験です。",
      "Schematic positions and phases are not a measurement of your form or a ranking of foot strikes. Fukuchi studied 28 regular runners and Gazendam studied 10 active men."
    ],
    "sources": [
      "F",
      "G",
      "L",
      "N"
    ],
    "topic": "body-posture",
    "practice": {
      "prompt": [
        "離地から同じ足が再び接地するまでを何と呼ぶ？",
        "What is the phase from toe-off to the same foot contacting again?"
      ],
      "choices": [
        [
          "支持期",
          "Stance"
        ],
        [
          "遊脚期",
          "Swing"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "支持期は地面に触れている期間。",
          "Stance is the contact period."
        ],
        [
          "遊脚期は足が地面を離れている期間。",
          "Swing is the period off the ground."
        ]
      ]
    },
    "review": {
      "prompt": [
        "関節角度を調べたい場合の方法は？",
        "Which method examines joint angles?"
      ],
      "choices": [
        [
          "動作計測",
          "Motion capture"
        ],
        [
          "筋電図だけ",
          "EMG alone"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "動作の位置関係から角度を求めます。",
          "Angles are obtained from relative positions."
        ],
        [
          "筋電図は電気信号です。",
          "EMG is an electrical signal."
        ]
      ]
    },
    "question": [
      "脚はどう動き、何を測れる？",
      "How does the leg move, and what can be measured?"
    ],
    "headline": [
      "同じ足の接地から次の接地まで",
      "From one foot contact to the next"
    ],
    "lead": [
      "支持期と遊脚期、関節の位置や測定方法を図で知ります。",
      "Use diagrams to learn about stance, swing, joint locations and measurement methods."
    ]
  },
  {
    "id": "speed-motion",
    "group": 1,
    "title": [
      "速さと身体の動き",
      "Speed and body movement"
    ],
    "goal": [
      "速度条件ごとの研究結果を同じ指標内で読む",
      "Read research results across speed conditions within a measure"
    ],
    "concept": [
      "Fukuchiらは定期ランナー28人がトレッドミルで走る3つの速度を調べました。一歩の長さと毎分歩数、股関節・膝の最大屈曲角度の平均は速い条件ほど大きくなりました。",
      "Fukuchi and colleagues studied 28 regular runners at three treadmill speeds. Mean step length, step rate, and maximum hip and knee flexion were greater at faster speeds."
    ],
    "example": [
      "6:40/kmでは一歩93cm、4:46/kmでは123cmで、掲載平均から約32%長い計算です。足首の最大背屈角度については速度の明確な主効果が検出されませんでした。",
      "At 6:40/km, mean step length was 93 cm; at 4:46/km it was 123 cm, about 32% longer from the published means. A clear main effect of speed was not detected for maximum ankle dorsiflexion."
    ],
    "limit": [
      "群平均、標準靴、30秒計測。角度は度で比べ、個人の変化率・同一姿勢・推奨フォームではありません。明確な差がないことは同じと証明したことではありません。",
      "Group means, standard shoes and 30-second measurements. Compare angles in degrees, not as individual changes, simultaneous poses or recommended form. No clear effect does not prove equality."
    ],
    "sources": [
      "F"
    ],
    "topic": "body-posture",
    "practice": {
      "prompt": [
        "2.5m/sの2歩分1.86mを一歩に直すと？",
        "A stride of 1.86 m at 2.5 m/s gives what step length?"
      ],
      "choices": [
        [
          "0.93m",
          "0.93 m"
        ],
        [
          "1.86m",
          "1.86 m"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "2歩分なので2で割ります。",
          "Divide the two-step length by two."
        ],
        [
          "これは2歩分の長さです。",
          "This is the stride length."
        ]
      ]
    },
    "review": {
      "prompt": [
        "足首の角度について研究で明確な差が検出されなかったら？",
        "If a clear ankle-angle effect was not detected?"
      ],
      "choices": [
        [
          "全員が同じ角度",
          "Everyone used the same angle"
        ],
        [
          "明確な差が確認されなかった",
          "A clear effect was not found"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "個人の一致を示しません。",
          "It does not establish equality for individuals."
        ],
        [
          "統計結果をその範囲で読みます。",
          "Interpret the statistical result within its scope."
        ]
      ]
    },
    "question": [
      "速く走ると身体の動きはどう変わる？",
      "What changes when people run faster?"
    ],
    "headline": [
      "走る速さが変わると、身体の動きは？",
      "How does movement change with running speed?"
    ],
    "lead": [
      "定期ランナーの研究から、歩幅や関節角度の群平均を読みます。",
      "Read group averages for stride length and joint angles in a study of regular runners."
    ]
  },
  {
    "id": "joint-work",
    "group": 2,
    "title": [
      "関節の仕事",
      "Joint work"
    ],
    "goal": [
      "関節の正の仕事と消費カロリーを区別する",
      "Distinguish positive joint work from calorie expenditure"
    ],
    "concept": [
      "関節が動くときの力学的なエネルギーのやりとりを研究します。正の仕事は、正の関節パワーを時間について積み上げた量です。",
      "Research examines mechanical energy exchange as joints move. Positive work integrates positive joint power over time."
    ],
    "example": [
      "股関節では6:40/kmに比べ、4:46/kmの条件で正の仕事の平均が約86%大きくなりました。これは体重1kgあたりの機械的エネルギーの指標です。",
      "Compared with 6:40/km, mean positive hip work was about 86% higher at 4:46/km. It measures mechanical energy per kilogram of body mass."
    ],
    "limit": [
      "28人の定期ランナーのトレッドミル研究。関節仕事は体全体の消費エネルギーや個人の組織負荷ではありません。",
      "Treadmill study of 28 regular runners. Joint work is not total energy expenditure or personal tissue load."
    ],
    "sources": [
      "F",
      "S"
    ],
    "topic": "reference-reading",
    "practice": {
      "prompt": [
        "関節仕事のJ/kgのkgは？",
        "What does kg in J/kg represent here?"
      ],
      "choices": [
        [
          "体重で規格化",
          "Normalised by body mass"
        ],
        [
          "走った距離",
          "Running distance"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "体重1kgあたりのエネルギーです。",
          "Energy per kilogram of body mass."
        ],
        [
          "距離の単位ではありません。",
          "It is not a distance unit."
        ]
      ]
    },
    "review": {
      "prompt": [
        "関節の仕事が大きいという情報は？",
        "A greater joint work value means?"
      ],
      "choices": [
        [
          "消費カロリーが同じ比率で増えた",
          "Calories rose by the same ratio"
        ],
        [
          "その研究の関節仕事の指標が大きい",
          "The study measure of joint work is greater"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "全身の代謝エネルギーとは別です。",
          "It differs from whole-body metabolic energy."
        ],
        [
          "同じ観測量の範囲で読みます。",
          "Interpret within that measure."
        ]
      ]
    },
    "question": [
      "関節の仕事は何を表す？",
      "What does joint work mean?"
    ],
    "headline": [
      "股関節や足首の「仕事」とは？",
      "What is mechanical work at the hip and ankle?"
    ],
    "lead": [
      "関節の正の仕事という力学的エネルギーの指標を知ります。",
      "Learn about positive joint work, a measure of mechanical energy."
    ]
  },
  {
    "id": "muscle-signal",
    "group": 2,
    "title": [
      "筋肉の電気信号",
      "Muscle electrical signals"
    ],
    "goal": [
      "電気信号の一成分と筋力を区別する",
      "Distinguish an electrical signal component from muscle force"
    ],
    "concept": [
      "皮膚の表面に付けた電極は筋活動に伴う電気信号を捉えます。研究では信号の時間パターンを複数の基本成分に分けて調べることがあります。",
      "Electrodes on the skin record electrical signals associated with muscle activity. Researchers may separate time patterns into basic components."
    ],
    "example": [
      "GazendamとHofは活動的な男性10人の右脚14筋を調べ、走行速度と成分係数の関係を式で表しました。殿部の大殿筋ではFF6という一成分を扱います。",
      "Gazendam and Hof examined 14 right-leg muscles in 10 active men, modelling component coefficients across speeds. For gluteus maximus, the selected component is FF6."
    ],
    "limit": [
      "一成分は筋全体の活動量・筋力・損傷ではありません。採用式では原著の表2注記にある脚長0.99mを用います。方法欄には単位の不整合があり、表2の正規化速度の一部もこの値からの丸めと一致しません。",
      "A component is not total activation, muscle force or damage. The adopted equation uses the 0.99 m leg length specified in the Table 2 note. The Methods section has an inconsistent unit, and some Table 2 normalised speeds differ from rounding based on that length."
    ],
    "sources": [
      "G",
      "S"
    ],
    "topic": "reference-reading",
    "practice": {
      "prompt": [
        "皮膚に貼る電極で直接記録するものは？",
        "What does a surface electrode directly record?"
      ],
      "choices": [
        [
          "電気信号",
          "Electrical signal"
        ],
        [
          "筋肉の最大の力",
          "Maximum muscle force"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "筋活動に伴う信号です。",
          "A signal associated with activity."
        ],
        [
          "力そのものを測る装置ではありません。",
          "It does not directly measure force."
        ]
      ]
    },
    "review": {
      "prompt": [
        "一つの成分係数が増えたら？",
        "If one component coefficient increases?"
      ],
      "choices": [
        [
          "筋全体の筋力が同じ比率で増加",
          "Total muscle force rose by the same ratio"
        ],
        [
          "選択された成分の指標が変わった",
          "The selected component measure changed"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "一成分から筋力を求められません。",
          "A single component cannot determine force."
        ],
        [
          "原著の式が扱う量に限定します。",
          "Stay within the quantity modelled by the equation."
        ]
      ]
    },
    "question": [
      "筋肉の電気信号で何が分かる？",
      "What does a muscle signal tell us?"
    ],
    "headline": [
      "筋肉の電気信号は何を測っている？",
      "What does a muscle electrical signal measure?"
    ],
    "lead": [
      "筋電図と、研究で分析する基本パターンの成分係数を区別します。",
      "Distinguish muscle electrical signals from the coefficients of basic patterns analysed in research."
    ]
  },
  {
    "id": "tissue-stress",
    "group": 2,
    "title": [
      "内部の力と時間",
      "Internal stress and time"
    ],
    "goal": [
      "面積あたりの力と距離あたりの累積指標を区別する",
      "Distinguish force per area from a cumulative measure per distance"
    ],
    "concept": [
      "同じ力でも、力がかかる面積によって面積あたりの力（応力）は異なります。走行研究ではさらに時間と距離を考慮したモデル指標を扱う場合があります。",
      "The same force over a different area gives a different force per area (stress). Running studies may also use model-based measures that account for time and distance."
    ],
    "example": [
      "仮に100Nを10cm²に均等にかければ10N/cm²、20cm²なら5N/cm²。これは意味を知るための単純計算です。",
      "Hypothetically, 100 N spread evenly over 10 cm² gives 10 N/cm²; over 20 cm² it gives 5 N/cm². This simple calculation illustrates the concept."
    ],
    "limit": [
      "Van Hoorenらの膝・脛骨の通常累積応力積（MPa·s/km）は筋骨格モデル由来です。単純な割り算で本人の値を再現できません。",
      "Van Hooren’s ordinary cumulative stress impulse for the knee and tibia (MPa·s/km) is model-derived. Simple division cannot reproduce a personal value."
    ],
    "sources": [
      "V",
      "S",
      "A"
    ],
    "topic": "reference-reading",
    "practice": {
      "prompt": [
        "同じ力で面積が2倍になる仮想例では？",
        "In the simple example, the same force acts over twice the area. What happens?"
      ],
      "choices": [
        [
          "面積あたりの力は半分",
          "Force per area halves"
        ],
        [
          "面積あたりの力は2倍",
          "Force per area doubles"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "力を面積で割るからです。",
          "Divide force by area."
        ],
        [
          "分母が2倍です。",
          "The denominator doubles."
        ]
      ]
    },
    "review": {
      "prompt": [
        "MPa·s/kmの累積指標は？",
        "A cumulative measure in MPa·s/km is?"
      ],
      "choices": [
        [
          "一瞬の力そのもの",
          "Instantaneous force itself"
        ],
        [
          "時間と距離を含む研究指標",
          "A research measure including time and distance"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "時間と距離の単位が含まれます。",
          "The units include time and distance."
        ],
        [
          "単発の力と区別します。",
          "Distinguish it from a single force."
        ]
      ]
    },
    "question": [
      "同じ力でも面積が違ったら？",
      "What if the same force acts over different areas?"
    ],
    "headline": [
      "同じ力でも、面積や回数で何が変わる？",
      "How do area and repetition change what a force represents?"
    ],
    "lead": [
      "応力、時間、距離、繰り返しの意味を別々の例で知ります。",
      "Explore stress, time, distance and repetition using separate examples."
    ],
    "repetition": {
      "title": [
        "一歩と繰り返し",
        "One step and repetition"
      ],
      "goal": [
        "一回の量と繰り返した合計を区別する",
        "Distinguish one occurrence from the accumulated total"
      ],
      "concept": [
        "仮に毎回同じ量が加わるなら、一回の量と回数の両方で合計が変わります。",
        "If the same amount is added each time, both the amount and number of repetitions determine the total."
      ],
      "example": [
        "一回4の量を5回なら20。一回2の量を10回でも20です。",
        "An amount of 4 repeated 5 times totals 20; an amount of 2 repeated 10 times also totals 20."
      ],
      "limit": [
        "説明用の加算です。原著の応力・ひずみの積分や重み付き指標、身体の損傷・回復を計算するものではありません。",
        "This is illustrative addition, not the published stress/strain integrations, weighted measures, tissue damage or recovery."
      ],
      "sources": [
        "A",
        "V"
      ],
      "practice": {
        "prompt": [
          "一回3の量を8回繰り返すと？",
          "What is 3 repeated 8 times?"
        ],
        "choices": [
          [
            "24",
            "24"
          ],
          [
            "11",
            "11"
          ]
        ],
        "correct": 0,
        "reasons": [
          [
            "3×8＝24。",
            "3 × 8 = 24."
          ],
          [
            "回数分の加算が必要です。",
            "Add the amount eight times."
          ]
        ]
      },
      "review": {
        "prompt": [
          "一歩の仮の量が小さいなら合計も必ず小さい？",
          "If the amount per step is smaller, must the total be smaller?"
        ],
        "choices": [
          [
            "必ず小さい",
            "Always smaller"
          ],
          [
            "回数も必要",
            "The number of steps matters"
          ]
        ],
        "correct": 1,
        "reasons": [
          [
            "回数が多い場合があります。",
            "There may be more repetitions."
          ],
          [
            "一回の量と回数の両方で決まります。",
            "Both quantities determine the total."
          ]
        ]
      },
      "question": [
        "一歩が小さければ合計も小さい？",
        "Does a smaller amount per step mean a smaller total?"
      ]
    }
  },
  {
    "id": "tendon-strain",
    "group": 2,
    "title": [
      "腱の伸び",
      "Tendon strain"
    ],
    "goal": [
      "長さの変化の割合と累積指標を区別する",
      "Distinguish relative length change from a cumulative measure"
    ],
    "concept": [
      "元の長さに対してどれだけ長さが変わったかを、割合（ひずみ）で表せます。",
      "Strain expresses how much length changes relative to the original length."
    ],
    "example": [
      "仮の長さ100mmが104mmになったとき、(104−100)÷100×100＝4%です。",
      "If a hypothetical length of 100 mm becomes 104 mm, strain is (104 − 100) ÷ 100 × 100 = 4%."
    ],
    "limit": [
      "Van Hoorenらのアキレス腱の通常累積ひずみ積（%·s/km）は時間と距離を考慮したモデル指標です。本人の腱の伸びや傷害の値ではありません。",
      "Van Hooren’s ordinary cumulative Achilles strain impulse (%·s/km) is model-derived and accounts for time and distance. It is not your tendon elongation or injury value."
    ],
    "sources": [
      "V",
      "S",
      "A"
    ],
    "topic": "reference-reading",
    "practice": {
      "prompt": [
        "50mmが51mmになったら？",
        "What strain is a change from 50 mm to 51 mm?"
      ],
      "choices": [
        [
          "1%",
          "1%"
        ],
        [
          "2%",
          "2%"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "1mmは長さの変化です。",
          "1 mm is the length change."
        ],
        [
          "1÷50×100＝2%。",
          "1 ÷ 50 × 100 = 2%."
        ]
      ]
    },
    "review": {
      "prompt": [
        "%·s/kmは一瞬の伸びの割合だけ？",
        "Is %·s/km just instantaneous strain?"
      ],
      "choices": [
        [
          "はい",
          "Yes"
        ],
        [
          "いいえ、時間と距離も含む",
          "No, it includes time and distance"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "単位が異なります。",
          "The units differ."
        ],
        [
          "単回の割合と累積指標は別です。",
          "Single strain and cumulative measures differ."
        ]
      ]
    },
    "question": [
      "腱の伸びをどう表す？",
      "How is tendon elongation expressed?"
    ],
    "relatedLessons": [
      "tissue-stress"
    ],
    "headline": [
      "腱が伸びる割合は、どう表す？",
      "How is tendon strain expressed?"
    ],
    "lead": [
      "元の長さに対する変化の割合と、研究の累積指標を区別します。",
      "Distinguish relative change in length from cumulative measures used in research."
    ]
  },
  {
    "id": "sole-force",
    "group": 2,
    "title": [
      "足裏の力と圧力",
      "Force and pressure under the foot"
    ],
    "goal": [
      "足裏の区域ごとの最大力と圧力を見分ける",
      "Distinguish maximum regional plantar force from pressure"
    ],
    "concept": [
      "足裏を複数の区域に分けて研究することがあります。力の大きさ（N）と面積あたりの力（圧力）は別です。",
      "Studies can divide the sole into regions. Force (N) and force per area (pressure) are different."
    ],
    "example": [
      "Liらは自然にかかとから接地する男性39名を標準靴・トレッドミルで調べました。採用指標はかかと、内側中足、中央中足骨区域の最大力です。",
      "Li studied 39 men who naturally landed heel-first, using standard shoes and a treadmill. Adopted measures are maximum forces in the heel, medial midfoot and central metatarsal regions."
    ],
    "limit": [
      "5〜12km/hで各20秒測定した研究です。他の接地方法や本人の足裏分布、痛み・安全性を示しません。",
      "Measurements lasted 20 seconds at each speed from 5 to 12 km/h. They do not reveal other strike patterns, your plantar distribution, pain or safety."
    ],
    "sources": [
      "L",
      "S",
      "A"
    ],
    "topic": "reference-reading",
    "practice": {
      "prompt": [
        "同じ力が狭い面積に均等にかかる仮想例の圧力は？",
        "For the same force evenly spread over a smaller area, pressure is?"
      ],
      "choices": [
        [
          "大きい",
          "Higher"
        ],
        [
          "必ず同じ",
          "Always equal"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "面積で割るので大きくなります。",
          "Dividing by a smaller area increases it."
        ],
        [
          "力が同じでも面積が違います。",
          "The area differs even if force is equal."
        ]
      ]
    },
    "review": {
      "prompt": [
        "研究のかかと区域の最大力を見たら？",
        "A published heel-region maximum force tells us?"
      ],
      "choices": [
        [
          "本人のかかとの圧力",
          "Your heel pressure"
        ],
        [
          "研究条件での区域の最大力",
          "Maximum regional force under study conditions"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "本人測定でも圧力でもありません。",
          "It is neither a personal measurement nor pressure."
        ],
        [
          "対象・単位の範囲で読みます。",
          "Respect the population and units."
        ]
      ]
    },
    "question": [
      "足裏の力と圧力はどう違う？",
      "How do force and pressure differ?"
    ],
    "headline": [
      "足裏の力と圧力は何が違う？",
      "What is the difference between sole force and pressure?"
    ],
    "lead": [
      "足裏の位置と最大力、面積あたりの力を区別します。",
      "Explore sole regions, peak force and force per area."
    ]
  },
  {
    "id": "slope-body",
    "group": 3,
    "title": [
      "坂道と身体",
      "Hills and the body"
    ],
    "goal": [
      "傾斜条件の違いを同じ部位・指標の中で読む",
      "Read gradient conditions within the same region and measure"
    ],
    "concept": [
      "Van Hoorenらは19人のランナーを対象に、約6分/kmで傾斜を変えたトレッドミル走のモデル指標を比較しました。膝蓋大腿関節部、脛骨部、アキレス腱部では変化の方向が異なります。",
      "Van Hooren and colleagues compared model-based measures for 19 runners on a treadmill at about 6 min/km across gradients. The Patellofemoral Region, Tibial Region and Achilles Tendon Region do not all change in the same direction."
    ],
    "example": [
      "膝蓋大腿関節部の重み付き指標は、平坦に比べて下り3度で約15%大きい値でした。脛骨部は下り3度と6度で平坦との差の方向が異なります。研究の平均値と単位は下の詳細で確認できます。",
      "The weighted Patellofemoral Region measure was about 15% higher at −3° than on level ground. For the Tibial Region, −3° and −6° differ in direction relative to level ground. See study means and units in the details below."
    ],
    "limit": [
      "通常と重み付きは別の指標です。掲載平均からの概算で、個人の変化や有意差・怪我の確率を示しません。",
      "Ordinary and weighted measures differ. Ratios of published means are not individual changes, significance tests or injury probabilities."
    ],
    "sources": [
      "V"
    ],
    "topic": "slope-running",
    "practice": {
      "prompt": [
        "膝蓋大腿関節部の重み付き指標13.2と平坦11.5の概算差は？",
        "Approximate relative difference between 13.2 and baseline 11.5?"
      ],
      "choices": [
        [
          "約15%大きい",
          "About 15% higher"
        ],
        [
          "約15%小さい",
          "About 15% lower"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "(13.2÷11.5−1)×100。",
          "(13.2 ÷ 11.5 − 1) × 100."
        ],
        [
          "13.2は11.5より大きい値です。",
          "13.2 is greater than 11.5."
        ]
      ]
    },
    "review": {
      "prompt": [
        "別の部位の%同士で怪我の危険度を比較できる？",
        "Can percentages across different regions rank injury risk?"
      ],
      "choices": [
        [
          "できる",
          "Yes"
        ],
        [
          "できない",
          "No"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "部位・観測量が異なります。",
          "Regions and measures differ."
        ],
        [
          "個人の傷害確率ではありません。",
          "These are not individual injury probabilities."
        ]
      ]
    },
    "question": [
      "坂道で研究の指標はどう変わる？",
      "How do research measures change on hills?"
    ],
    "headline": [
      "坂道によって、研究の身体指標はどう変わる？",
      "How do hills change research measures?"
    ],
    "lead": [
      "平坦・上り・下りの研究平均を、同じ部位と指標で比べます。",
      "Compare research averages on level, uphill and downhill surfaces within the same region and measure."
    ]
  },
  {
    "id": "surface-measures",
    "group": 3,
    "title": [
      "路面と研究で測るもの",
      "Surfaces and research measures"
    ],
    "goal": [
      "路面研究が測定した量と分かった範囲を区別する",
      "Distinguish measures and findings in surface research"
    ],
    "concept": [
      "柔らかい路面では、すねの速度が変化する速さ（脛骨のピーク加速度）が小さくなりました。一方、床反力・足底圧を標準化した指標、荷重率、接地時間では明確な差が確認されませんでした。Mitchellらのレビューは25研究492人（定量統合22研究392人）を対象としています。",
      "Peak tibial acceleration was lower on softer surfaces. No clear differences were detected in standardized ground reaction force/plantar pressure measures, loading rate or contact time. Mitchell’s review included 25 studies (492 people), with 22 studies (392 people) in the quantitative synthesis."
    ],
    "example": [
      "加速度は単位時間あたりの速度の変化（向きの変化も含む）です。地面からの力は身体を押し返す力、荷重率はその力の増え方、接地時間は足が地面に触れている時間です。",
      "Acceleration is how rapidly velocity changes; ground reaction force is the ground pushing on the body; loading rate describes how quickly force increases; contact time is the time the foot touches the ground."
    ],
    "limit": [
      "対象は走歴1年以上の健康な成人です。硬さの測定法や靴は研究ごとに異なり、床反力と足底圧を標準化して統合しています。荷重率と接地時間の結果にも研究間のばらつきがあります。明確な差が確認されないことは、同等である証明ではありません。路面の安全順位や個人の傷害を示す結果ではありません。",
      "Participants were healthy adults with at least one year of running experience. Surface hardness measurements and shoes varied; the synthesis standardized and pooled ground reaction force and plantar pressure. Loading rate and contact time findings also varied across studies. A lack of clear differences does not establish equivalence. These findings do not rank surface safety or predict individual injury."
    ],
    "sources": [
      "M"
    ],
    "topic": "course-surface",
    "practice": {
      "prompt": [
        "すねの加速度と床反力は同じもの？",
        "Are tibial acceleration and ground reaction force the same measure?"
      ],
      "choices": [
        [
          "同じ",
          "Yes"
        ],
        [
          "異なる",
          "No"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "一方は単位時間あたりの速度の変化、もう一方は力です。",
          "One is the rate of change of velocity, the other is force."
        ],
        [
          "単位と意味が異なります。",
          "Their units and meanings differ."
        ]
      ]
    },
    "review": {
      "prompt": [
        "柔らかい路面で加速度が低かったことから？",
        "Lower acceleration on softer surfaces establishes?"
      ],
      "choices": [
        [
          "すべての人の怪我が減る",
          "Everyone has fewer injuries"
        ],
        [
          "研究の加速度指標の違い",
          "A difference in the acceleration measure"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "傷害発生を調べた結果ではありません。",
          "The result is not an injury incidence study."
        ],
        [
          "測定された量だけを読み取ります。",
          "Interpret the measured outcome only."
        ]
      ]
    },
    "question": [
      "路面で何が変わると分かった？",
      "What did surface research find?"
    ],
    "headline": [
      "柔らかい路面と硬い路面で何が違う？",
      "What differs between softer and harder surfaces?"
    ],
    "lead": [
      "路面研究で調べた加速度・力・接地時間の違いを知ります。",
      "Learn how acceleration, force and contact time differ in research on running surfaces."
    ]
  },
  {
    "id": "weather-safety",
    "group": 3,
    "title": [
      "暑さと運動",
      "Heat and exercise"
    ],
    "goal": [
      "気温だけでは暑さの条件が決まらないことを知る",
      "Understand why air temperature alone does not determine heat conditions"
    ],
    "concept": [
      "暑さ指数（WBGT）は気温だけでなく湿度、日差しなどの輻射熱、風の影響も反映します。暑いときは休憩や水分補給、場所の条件に注意します。",
      "Wet-bulb globe temperature (WBGT) reflects humidity, radiant heat such as sunlight, and wind as well as air temperature. In heat, consider breaks, fluids and local conditions."
    ],
    "example": [
      "気温30℃の仮想の2地点でも、日なたと日陰、湿度や風が異なれば、気温だけで暑さ指数を決められません。",
      "Two hypothetical places at 30°C may differ in sun, shade, humidity and wind. Air temperature alone cannot determine WBGT."
    ],
    "limit": [
      "現地の暑さ指数や警報は環境省などの公式情報で確認します。この補足説明はリアルタイム情報・個人の安全判定・補給量の処方を行いません。",
      "Check official local WBGT and alerts. This lesson does not provide live data, personal safety clearance or hydration prescriptions."
    ],
    "sources": [
      "H"
    ],
    "topic": "course-weather",
    "practice": {
      "prompt": [
        "同じ気温でも追加で確認したい情報は？",
        "What else should you check at the same temperature?"
      ],
      "choices": [
        [
          "湿度・日差し・風",
          "Humidity, sunlight and wind"
        ],
        [
          "距離だけ",
          "Distance alone"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "暑さの条件に関係します。",
          "These affect heat conditions."
        ],
        [
          "距離からWBGTは分かりません。",
          "Distance cannot determine WBGT."
        ]
      ]
    },
    "review": {
      "prompt": [
        "この教材で現地の暑さ指数は？",
        "Can this lesson provide current local WBGT?"
      ],
      "choices": [
        [
          "気温から計算できる",
          "Calculate it from temperature"
        ],
        [
          "公式情報を確認する",
          "Check official information"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "気温だけでは足りません。",
          "Temperature alone is insufficient."
        ],
        [
          "教材は現在値を測っていません。",
          "This lesson does not measure current conditions."
        ]
      ]
    },
    "question": [
      "同じ気温でも暑さは違う？",
      "Can heat conditions differ at the same temperature?"
    ],
    "headline": [
      "暑さ指数を知って、走る環境を考える",
      "Use WBGT to understand exercise conditions"
    ],
    "lead": [
      "気温以外の暑さの条件と、公的な運動指針を確認します。",
      "Explore conditions beyond air temperature and official guidance for exercise in heat."
    ]
  },
  {
    "id": "effort-fatigue-recovery",
    "group": 4,
    "title": [
      "運動中の努力・疲労感・休養",
      "Effort, fatigue and rest"
    ],
    "goal": [
      "運動中に感じる努力の程度と疲労感、回答区分を区別する",
      "Distinguish perceived exertion, fatigue and response phases"
    ],
    "concept": [
      "運動中に感じる努力の程度と疲労感は、調べようとしている感覚が異なります。ただし、いつも明確に区別できるとは限りません。",
      "Exertion and fatigue refer to different intended feelings, although they may not always be easy to distinguish."
    ],
    "example": [
      "Micklewrightらの自転車運動から30分の安静回復までの研究では、運動中に感じる努力の程度と疲労感の関係が場面によって異なりました。日本語の疲労感尺度（ROF-J）は大学生85名と運動部員35名の調査です。同じ3km・18分の仮想の2人でも感覚は決まりません。",
      "Micklewright’s cycling experiment with 30 minutes of resting recovery found different relationships between exertion and fatigue across phases. The Japanese ROF-J was studied in 85 university students and 35 student athletes. Two hypothetical people running 3 km in 18 minutes need not feel the same."
    ],
    "limit": [
      "本人の回答を採点せず、尺度の相互換算・必要休養時間・回復状態は推定しません。運動前後の回答区分と実際の回答時刻は別です。睡眠や生活の条件は考える手掛かりですが、休養日数を決めるものではありません。",
      "Personal responses are not graded, scales are not converted, and required rest or recovery is not inferred. Response phases differ from actual response times. Sleep and daily conditions are context, not a prescription for rest days."
    ],
    "sources": [
      "R",
      "W",
      "A",
      "D"
    ],
    "topic": "felt-fatigue",
    "practice": {
      "prompt": [
        "同じ距離と平均ペースなら疲労感は必ず同じ？",
        "Do identical distance and pace guarantee identical fatigue?"
      ],
      "choices": [
        [
          "同じ",
          "Yes"
        ],
        [
          "同じとは決まらない",
          "Not necessarily"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "本人の感じ方は別の情報です。",
          "Personal feelings are separate information."
        ],
        [
          "算術値だけから主観は決まりません。",
          "Arithmetic does not determine feelings."
        ]
      ]
    },
    "review": {
      "prompt": [
        "自転車実験の30分を初心者の必要休養時間にできる？",
        "Does the cycling study establish 30 minutes as a beginner runner’s required rest?"
      ],
      "choices": [
        [
          "できる",
          "Yes"
        ],
        [
          "できない",
          "No"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "実験の手順です。",
          "It is a study procedure."
        ],
        [
          "必要な休養を個人別に決める結果ではありません。",
          "It does not establish individual rest requirements."
        ]
      ]
    },
    "question": [
      "運動中の努力の程度と疲労感は同じ感覚？",
      "Are exertion and fatigue the same feeling?"
    ],
    "headline": [
      "運動中の努力の程度と疲労感の違い",
      "How do exertion and fatigue differ?"
    ],
    "lead": [
      "運動中に感じる努力の程度と疲労感を別の手掛かりとして知ります。",
      "Understand effort during exercise and perceived fatigue as separate clues."
    ]
  },
  {
    "id": "sleep-rest",
    "group": 4,
    "title": [
      "睡眠時間と休養",
      "Sleep duration and rest"
    ],
    "goal": [
      "在床時間・実際の睡眠・休まった感覚を区別する",
      "Distinguish time in bed, sleep duration and restfulness"
    ],
    "concept": [
      "寝床に入ってから起きるまでの時間と実際に眠った時間は別です。眠って休まった感覚も別の情報です。",
      "Time between going to bed and getting up differs from time actually asleep. Restfulness is separate information."
    ],
    "example": [
      "仮に23時に寝床へ入り翌朝7時に起きると在床8時間。眠りにつくまでの時間や夜中に起きていた時間が不明なら、睡眠時間は分かりません。走行記録がない日は休養したと決まりません。",
      "Going to bed at 23:00 and rising at 07:00 gives eight hours in bed. Without sleep onset and waking periods, sleep duration is unknown. No run record does not establish a rest day."
    ],
    "limit": [
      "Walshらは主に競技者の総説・専門家合意です。睡眠の必要量、回復、翌日の走行可否を本人に一律に決めません。",
      "Walsh is mainly an athlete review and expert consensus. Do not prescribe sleep needs, infer recovery or decide whether a person can run tomorrow."
    ],
    "sources": [
      "A",
      "W",
      "D"
    ],
    "topic": "sleep-recovery",
    "practice": {
      "prompt": [
        "22時から翌6時まで寝床にいた時間は？",
        "Time in bed from 22:00 to 06:00 next day?"
      ],
      "choices": [
        [
          "8時間",
          "8 hours"
        ],
        [
          "16時間",
          "16 hours"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "日付をまたいで8時間です。",
          "Eight hours across midnight."
        ],
        [
          "日付またぎを考慮します。",
          "Account for midnight."
        ]
      ]
    },
    "review": {
      "prompt": [
        "走行記録のない日は？",
        "What does a day without a run record establish?"
      ],
      "choices": [
        [
          "必ず休養した",
          "Definitely rested"
        ],
        [
          "走ったか・休養したかは記録だけでは不明",
          "Running or resting is unknown from the record alone"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "未記録と休養は違います。",
          "Missing records differ from rest."
        ],
        [
          "本人の申告があれば別に扱います。",
          "A personal report would be separate information."
        ]
      ]
    },
    "question": [
      "寝床にいた時間は睡眠時間と同じ？",
      "Is time in bed the same as sleep time?"
    ],
    "headline": [
      "寝床にいた時間から、睡眠時間は分かる？",
      "Does time in bed reveal sleep duration?"
    ],
    "lead": [
      "入眠や途中の覚醒を含む在床時間と、実際に眠った時間を区別します。",
      "Distinguish time in bed, including time awake, from time actually asleep."
    ]
  },
  {
    "id": "exercise-safety",
    "group": 4,
    "title": [
      "運動前・中・後の注意",
      "Before, during and after exercise"
    ],
    "goal": [
      "場面ごとの一般的な注意を理解する",
      "Understand general precautions in different exercise phases"
    ],
    "concept": [
      "運動前は体調・天候・準備を確認します。運動中に強い痛みや体調の異変があれば運動を中止し、必要に応じて医療機関などへ相談します。通常終了後は体調を確認し、整理運動を行います。",
      "Before exercise, check how you feel, weather and preparation. Stop exercising for severe pain or unusual symptoms and seek medical advice as needed. After normal completion, check how you feel and cool down."
    ],
    "example": [
      "仮に走っている途中で強い痛みが出た場合は、距離目標や整理運動よりも中止を優先します。",
      "If severe pain arises mid-run, stopping takes priority over a distance target or completing a cool-down."
    ],
    "limit": [
      "厚労省の一般的な運動時の注意です。症状の診断や個人の運動可否、準備・整理運動による傷害予防効果を判定しません。",
      "This is general public-health guidance. It does not diagnose symptoms, clear individuals to exercise or establish injury prevention from warm-ups or cool-downs."
    ],
    "sources": [
      "Q",
      "H"
    ],
    "topic": "practice-boundaries",
    "practice": {
      "prompt": [
        "運動前の確認に当たるのは？",
        "What belongs to preparation before exercise?"
      ],
      "choices": [
        [
          "体調と天候の確認",
          "Check how you feel and the weather"
        ],
        [
          "目標距離だけの確認",
          "Only check target distance"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "体調や環境も確認します。",
          "Consider condition and environment."
        ],
        [
          "距離だけでは状況を確認できません。",
          "Distance alone is insufficient."
        ]
      ]
    },
    "review": {
      "prompt": [
        "走行中に強い痛みがある場合は？",
        "If severe pain occurs during a run?"
      ],
      "choices": [
        [
          "整理運動まで続ける",
          "Continue until cool-down"
        ],
        [
          "運動を中止し必要に応じ相談",
          "Stop and seek advice as needed"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "異変時は中止が優先です。",
          "Stopping takes priority for unusual symptoms."
        ],
        [
          "一般的な中止の注意に沿います。",
          "This follows general stop guidance."
        ]
      ]
    },
    "question": [
      "走る前・中・後に何を確かめる？",
      "What should you check before, during and after exercise?"
    ],
    "headline": [
      "走る前の準備と、途中で体調が変わったとき",
      "Preparation and responding to changes during a run"
    ],
    "lead": [
      "体調確認と、異変があったときに中止することを知ります。",
      "Learn how to check your condition and when to stop exercising if you notice unusual symptoms."
    ]
  },
  {
    "id": "distance-patterns",
    "group": 0,
    "title": [
      "走行距離の増え方",
      "How running distance changes"
    ],
    "goal": [
      "週間距離と一回の距離を別々に見る",
      "Consider weekly distance and distance per run separately"
    ],
    "question": [
      "合計が同じでも、一回の距離は違う？",
      "Can individual run distances differ when totals match?"
    ],
    "concept": [
      "一週間の合計距離に加え、一回にどのくらい走ったか、最近経験した距離との違いにも注目しましょう。",
      "Alongside weekly distance, consider the distance of each run and how it differs from recent experience."
    ],
    "example": [
      "仮想例：3kmを4回走る場合と4km、8kmを走る場合は、どちらも合計12kmですが、最長の距離は異なります。最近30日間の最長が4.5kmなら、6kmは1.5km長い走りです。",
      "Example: four 3 km runs and a 4 km plus an 8 km run both total 12 km, but their longest runs differ. If the longest in the past 30 days was 4.5 km, a 6 km run is 1.5 km longer."
    ],
    "limit": [
      "成人5,205人（走歴中央値9.5年）の観察研究では、最近30日の最長セッションを基準とした単回距離の増加と傷害発生率との関連が報告されました。個人の安全な距離や因果関係を決める研究ではありません。15分未満の中断は同じセッションにまとめています。",
      "An observational study of 5,205 adults (median running experience 9.5 years) reported an association between single-session distance increases relative to the longest session in the preceding 30 days and injury rates. It does not establish causation or an individual safe distance. Breaks shorter than 15 minutes were combined into one session."
    ],
    "sources": [
      "A",
      "DIST"
    ],
    "topic": "saved-comparison",
    "practice": {
      "prompt": [
        "どちらの配分も合計12km。最長の一回は？",
        "Both schedules total 12 km. Which has the longer individual run?"
      ],
      "choices": [
        [
          "3kmを4回",
          "Four 3 km runs"
        ],
        [
          "4kmと8km",
          "4 km and 8 km"
        ],
        [
          "同じ",
          "The same"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "最長は3kmです。",
          "The longest is 3 km."
        ],
        [
          "最長は8kmです。",
          "The longest is 8 km."
        ],
        [
          "合計が同じでも最長は異なります。",
          "Equal totals can have different longest runs."
        ]
      ]
    },
    "review": {
      "prompt": [
        "以前より長く走った記録から、次に何を考える？",
        "What could you consider after recording a longer run?"
      ],
      "choices": [
        [
          "安全だったと決める",
          "Conclude it was safe"
        ],
        [
          "走った感覚や条件も振り返る",
          "Reflect on sensations and conditions too"
        ],
        [
          "必ず能力が上がったと判断する",
          "Conclude ability always improved"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "距離だけで安全性は判断できません。",
          "Distance alone does not establish safety."
        ],
        [
          "記録と経験を照らし合わせる手掛かりになります。",
          "It helps connect records and experience."
        ],
        [
          "距離の差には走り方や条件も関わります。",
          "Pacing and conditions also matter."
        ]
      ]
    },
    "headline": [
      "一週間の距離が同じでも、走り方は違う？",
      "Can the same weekly distance come from different runs?"
    ],
    "lead": [
      "合計距離と一回の距離を分け、最近の走行経験を振り返る視点を学びます。",
      "Distinguish weekly totals from individual run distances and reflect on recent running experience."
    ],
    "boundarySummary": [
      "走歴中央値9.5年の成人の観察研究です。個人の安全な距離は決められません。",
      "This observational study involved adults with a median 9.5 years of running experience. It does not establish an individual safe distance."
    ]
  },
  {
    "id": "perceived-intensity",
    "group": 0,
    "title": [
      "ペースと運動強度",
      "Pace and exercise intensity"
    ],
    "goal": [
      "相対的な運動強度を理解する",
      "Understand relative exercise intensity"
    ],
    "question": [
      "同じペースでも、運動強度は異なる？",
      "Can the same pace feel different?"
    ],
    "concept": [
      "同じ速さでも体力や走行条件によって、運動がどれほど大変に感じられるかは異なります。会話の余裕は相対的な運動強度を考える手掛かりです。",
      "At the same speed, how demanding exercise feels varies with fitness and conditions. Ease of conversation can help interpret relative exercise intensity."
    ],
    "example": [
      "仮想例：同じ6分/kmで、Aは会話できるが歌う余裕がなく、Bは数語ごとに息継ぎが必要でした。一般的な会話の目安では、それぞれ中強度、高強度の例です。",
      "Example: at 6 min/km, A can talk but cannot sing; B needs to pause for breath after a few words. General talk-test guidance illustrates moderate and vigorous intensity respectively."
    ],
    "limit": [
      "会話の目安は一般的な知識です。運動中に無理に話したり歌ったりする必要はありません。疲労感の数値や安全性に換算しません。",
      "The talk test is general guidance. There is no need to force talking or singing during exercise. It does not convert to fatigue scores or safety judgments."
    ],
    "sources": [
      "INTENSITY"
    ],
    "topic": "running-effort",
    "practice": {
      "prompt": [
        "同じ6分/kmで、Aは会話でき、Bは数語で息継ぎ。何が違う？",
        "At 6 min/km, A can talk; B pauses after a few words. What differs?"
      ],
      "choices": [
        [
          "平均ペース",
          "Average pace"
        ],
        [
          "会話の余裕",
          "Ease of conversation"
        ],
        [
          "必ず走行距離",
          "Always distance"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "ペースは同じです。",
          "Pace is the same."
        ],
        [
          "相対的な運動強度を考える手掛かりです。",
          "This is a clue to exertion."
        ],
        [
          "距離は示されていません。",
          "Distance is unspecified."
        ]
      ]
    },
    "review": {
      "prompt": [
        "運動中の会話の余裕から分かることは？",
        "What can ease of conversation tell you?"
      ],
      "choices": [
        [
          "運動強度を考える手掛かり",
          "A clue to exertion"
        ],
        [
          "疲労感の点数",
          "A fatigue score"
        ],
        [
          "運動が安全という保証",
          "A guarantee of safety"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "相対的な強度の一般的な手掛かりです。",
          "It is a general clue to relative intensity."
        ],
        [
          "疲労感は別の感覚です。",
          "Fatigue is a separate sensation."
        ],
        [
          "症状や環境にも注意が必要です。",
          "Symptoms and conditions also matter."
        ]
      ]
    },
    "headline": [
      "同じペース、異なる運動強度",
      "Why the same pace can feel different"
    ],
    "lead": [
      "会話の余裕を手掛かりに、相対的な運動強度の考え方を知ります。",
      "Learn how ease of conversation can help you understand relative exercise intensity."
    ]
  },
  {
    "id": "fueling-basics",
    "group": 4,
    "title": [
      "走る時間と補給",
      "Running duration and fuelling"
    ],
    "goal": [
      "糖質と水分の役割、補給機会を考える",
      "Distinguish carbohydrate, fluids and opportunities to refuel"
    ],
    "question": [
      "走る時間や環境で補給の考え方は変わる？",
      "How do duration and conditions affect fuelling considerations?"
    ],
    "concept": [
      "身体は糖質や脂質をエネルギー源として使います。長い持久的運動では途中で糖質を補うことも選択肢です。水分補給には汗などで失われる水分を補う役割があります。",
      "The body uses carbohydrate and fat for energy. During prolonged endurance exercise, consuming carbohydrate along the way is an option. Drinking replaces fluids lost through sweat and other processes."
    ],
    "example": [
      "25分の軽い走りと100分の持久的な走りでは補給を考える視点が異なります。同じ60分でも、暑さや給水できる場所に違いがあれば、準備を考える手掛かりになります。",
      "A light 25-minute run and a prolonged 100-minute run involve different fuelling considerations. Even for 60 minutes, heat and access to drinks can affect preparation."
    ],
    "limit": [
      "競技者向け補給資料の一般的な説明です。個人の必要量は発汗や体調などで変わります。水分の不足にも過剰摂取にも注意し、体調に異変があれば中止を優先します。",
      "This is general information from guidance for athletes. Individual needs depend on sweating, condition and other factors. Avoid both insufficient and excessive drinking, and stop if unusual symptoms occur."
    ],
    "sources": [
      "FUEL",
      "FLUID",
      "Q"
    ],
    "topic": "life-food",
    "practice": {
      "prompt": [
        "水分補給と糖質補給の役割は？",
        "What are the roles of fluids and carbohydrate?"
      ],
      "choices": [
        [
          "同じ役割だけ",
          "Exactly the same role"
        ],
        [
          "失われる水分とエネルギーをそれぞれ考える",
          "Consider fluid replacement and energy separately"
        ],
        [
          "水分は多いほどよい",
          "More fluid is always better"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "役割を分けて考えましょう。",
          "Consider the roles separately."
        ],
        [
          "水分補給とエネルギー補給を区別できます。",
          "This distinguishes fluid replacement from energy intake."
        ],
        [
          "過剰な水分摂取にも注意が必要です。",
          "Excessive fluid intake can also be harmful."
        ]
      ]
    },
    "review": {
      "prompt": [
        "同じ60分、暑く給水場所の少ない道なら？",
        "For the same 60 minutes on a hot route with few water stops?"
      ],
      "choices": [
        [
          "時間が同じなら準備も同じ",
          "Prepare identically because the time is the same"
        ],
        [
          "暑さと給水場所、途中で切り上げる方法を確認",
          "Check heat, drink access and ways to stop early"
        ],
        [
          "できるだけ多く飲めば安心",
          "Drink as much as possible"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "時間以外の条件も関わります。",
          "Conditions beyond duration matter."
        ],
        [
          "環境と行動の選択肢を確認できます。",
          "This considers conditions and available actions."
        ],
        [
          "過剰摂取にも注意します。",
          "Avoid excessive drinking too."
        ]
      ]
    },
    "headline": [
      "水分とエネルギー、それぞれの役割",
      "Different roles of fluids and energy"
    ],
    "lead": [
      "走る時間や環境によって、補給を考える視点が変わります。",
      "Consider how duration and environmental conditions affect fuelling and drinking opportunities."
    ]
  },
  {
    "id": "conditioning",
    "group": 1,
    "title": [
      "ランニングを支える身体づくり",
      "Conditioning to support running"
    ],
    "goal": [
      "補助運動の目的と研究プログラムの違いを知る",
      "Understand exercise purposes and study programmes"
    ],
    "question": [
      "走る動きと、身体づくりはどう関わる？",
      "How can conditioning relate to running movement?"
    ],
    "concept": [
      "走るときは脚を動かしながら身体を支えます。体幹を支える運動や、股関節周囲を動かす運動は身体づくりの選択肢です。",
      "Running involves supporting the body while moving the legs. Trunk-support exercises and exercises involving the hip region are conditioning options."
    ],
    "example": [
      "初心者325人の24週間の研究では、理学療法士の指導下で共通の走行プログラムに股関節・体幹、足首・足部、静的ストレッチの各プログラムを組み合わせました。股関節・体幹群では対照群より下肢傷害の発生率に関する指標が低く、足首・足部群では過用傷害の明確な低下は確認されず、急性傷害の発生率は高くなりました。",
      "A 24-week study of 325 novice runners compared hip/core, ankle/foot and static stretching programmes alongside a shared running programme under physiotherapist supervision. Lower-limb injury hazard was lower in the hip/core group than in the control group; the ankle/foot group showed no clear reduction in overuse injuries and a higher acute injury hazard."
    ],
    "limit": [
      "理学療法士が指導した複数の運動を組み合わせた研究です。個々の種目の効果、予防の仕組み、個人に適した強度・回数は確定していません。持久系ランナーを対象とした運動介入のレビューでは、全研究を統合した結果に明確な予防効果は確認されませんでした。指導を含む研究に限った事後分析では傷害リスクの低下が示されましたが、指導の効果そのものを確定する結果ではありません。2026年の関連研究（178人の分析）では、走行動作・筋力の臨床的に意味のある改善は確認されませんでした。急性傷害の分析には検出力の制約があります。",
      "The study involved a combination of exercises supervised by physiotherapists. Effects of individual exercises, mechanisms and suitable personal doses are not established. In a review of exercise interventions in endurance runners, the overall pooled results did not show a clear preventive effect. A post hoc analysis restricted to supervised programmes showed lower injury risk, but did not establish the effect of supervision itself. A related 2026 analysis of 178 participants did not find clinically meaningful changes in running mechanics or strength. The acute injury analysis had limited statistical power."
    ],
    "sources": [
      "COND",
      "CONDREVIEW",
      "CONDMOTION"
    ],
    "topic": "body-movement",
    "practice": {
      "prompt": [
        "体幹を支える運動の目的として適切なのは？",
        "Which is an appropriate purpose of a trunk-support exercise?"
      ],
      "choices": [
        [
          "身体を支える働きに取り組む",
          "Work on supporting the body"
        ],
        [
          "必ず速くなる",
          "Always run faster"
        ],
        [
          "痛みを診断する",
          "Diagnose pain"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "身体づくりの一つの目的です。",
          "This is one conditioning purpose."
        ],
        [
          "速さの向上を保証するものではありません。",
          "It does not guarantee faster running."
        ],
        [
          "診断のための運動ではありません。",
          "It is not a diagnostic exercise."
        ]
      ]
    },
    "review": {
      "prompt": [
        "複数の運動の研究で良い結果が得られたとき、何を読み取る？",
        "What can you interpret from favourable results for a multi-exercise programme?"
      ],
      "choices": [
        [
          "一種目だけで予防できる",
          "One exercise alone prevents injury"
        ],
        [
          "研究で比較した組み合わせの結果",
          "The outcome of the studied combination"
        ],
        [
          "全員に同じ回数が適する",
          "The same repetitions suit everyone"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "個別種目の効果は分けて確認されていません。",
          "Individual effects were not isolated."
        ],
        [
          "研究の条件と組み合わせを確認します。",
          "Consider the study conditions and combination."
        ],
        [
          "個人への処方は別の判断です。",
          "Personal prescription is a separate decision."
        ]
      ]
    },
    "headline": [
      "体幹と股関節は走りをどう支える？",
      "How do the trunk and hip region support running?"
    ],
    "lead": [
      "体幹や股関節を支える働きと、補助運動の研究を知ります。",
      "Explore how the trunk and hip region support movement and what conditioning research has examined."
    ],
    "boundarySummary": [
      "研究結果は指導下で行った複数の運動の組み合わせに関するものです。個々の運動の予防効果や適切な回数は未確定です。",
      "The findings concern supervised combinations of exercises. Individual preventive effects and suitable doses remain uncertain."
    ]
  },
  {
    "id": "activity-types",
    "group": 1,
    "title": [
      "活動種目の違い",
      "Activity types"
    ],
    "goal": [
      "自分の動きに合う種目を選ぶ",
      "Choose an activity that matches how you moved"
    ],
    "concept": [
      "ウォーキングは歩く活動です。ジョギングはゆっくり走る活動として使われる言葉で、ランニングは走る活動を指します。歩行と走行の速度範囲は重なることがあり、ジョギングとランニングを分ける共通の速度境界もここでは設けません。",
      "Walking is moving on foot with a walking gait. Jogging commonly describes easy running; running describes running activity. Walking and running speed ranges can overlap. This app sets no universal speed boundary between jogging and running."
    ],
    "example": [
      "GazendamとHof（2007）は、10名の歩行（1.25〜2.25 m/s）と走行（1.25〜4.5 m/s）を調べました。速度の範囲が重なっています。歩きと走りが混ざった記録は、手入力の「歩数・走り方」で走歩混在を選べます。",
      "Gazendam and Hof (2007) examined 10 people walking (1.25–2.25 m/s) and running (1.25–4.5 m/s). The ranges overlap. For a mixed walk/run, use the mixed option under Steps & Running Style in manual entry."
    ],
    "limit": [
      "種目選択と文献参考値の適用条件は別です。種目を選んでも条件に合わない参考値は表示されない場合があります。",
      "Activity choice is separate from the eligibility of literature reference values; choosing an activity does not ensure a reference value is available."
    ],
    "sources": [
      "G",
      "D"
    ],
    "topic": "body-posture",
    "question": [
      "平均速度だけで活動種目が分かる？",
      "Can average speed alone identify your activity?"
    ],
    "practice": {
      "prompt": [
        "平均速度が同じ2つの記録で、活動種目は必ず同じ？",
        "Must two records with the same average speed have the same activity type?"
      ],
      "choices": [
        [
          "必ず同じ",
          "Always the same"
        ],
        [
          "違うこともある",
          "They may differ"
        ]
      ],
      "correct": 1,
      "reasons": [
        [
          "速度だけでは動き方を特定できません。",
          "Speed alone cannot establish gait."
        ],
        [
          "歩行と走行の速度条件は重なることがあります。",
          "Walking and running speed ranges can overlap."
        ]
      ]
    },
    "review": {
      "prompt": [
        "文献参考値が出ない場合、種目を変えるべき？",
        "Should you change the activity type just to obtain a reference value?"
      ],
      "choices": [
        [
          "実際の動きに合う種目のまま記録する",
          "Keep the activity that matches what you did"
        ],
        [
          "参考値が出る種目を選ぶ",
          "Choose an activity that produces a value"
        ]
      ],
      "correct": 0,
      "reasons": [
        [
          "本人の記録と研究の適用条件は別です。",
          "Your record and research eligibility are separate."
        ],
        [
          "数値表示のために記録内容を変える必要はありません。",
          "There is no need to change a record to obtain a value."
        ]
      ]
    },
    "relatedLessons": [
      "running-motion-basics",
      "pace-basics"
    ],
    "headline": [
      "歩く・ゆっくり走る・走る",
      "Walking, jogging and running"
    ],
    "lead": [
      "当時の動きや本人が選んだ活動を確認し、記録の種類を決めましょう。",
      "Recall how you moved and choose the activity that best describes your record."
    ]
  }
]);
export const LESSON_SOURCES=freeze({

  "DIST": [
    [
      "Schuster Brandt Frandsenら（2025）観察研究、5,205名。",
      "Schuster Brandt Frandsen et al. (2025), observational study, 5,205 adults."
    ],
    "https://doi.org/10.1136/bjsports-2024-109380"
  ],
  "INTENSITY": [
    [
      "CDC 運動強度の測り方（会話の目安）。",
      "CDC, Measuring Physical Activity Intensity (talk test)."
    ],
    "https://www.cdc.gov/physical-activity-basics/measuring/"
  ],
  "FUEL": [
    [
      "Australian Institute of Sport、Sports drinks、表1。",
      "Australian Institute of Sport, Sports drinks, Table 1."
    ],
    "https://www.ausport.gov.au/ais/nutrition/supplements/group_a/sports-foods2/sports-drink"
  ],
  "FLUID": [
    [
      "McDermottら（2017）NATA水分補給声明。",
      "McDermott et al. (2017), NATA fluid replacement position statement."
    ],
    "https://pubmed.ncbi.nlm.nih.gov/28985128/"
  ],
  "COND": [
    [
      "Leppänenら（2024）Run RCT、24週間。",
      "Leppänen et al. (2024), Run RCT, 24 weeks."
    ],
    "https://pubmed.ncbi.nlm.nih.gov/38724071/",
    "https://ukkinstituutti.fi/en/aineistot/the-runrct-hip-and-core-program/"
  ],
  "CONDMOTION": [
    ["Jarskeら（2026）走行動作・筋力の関連研究、公開抄録。","Jarske et al. (2026), related analysis of running kinematics and strength; published abstract."],
    "https://doi.org/10.1016/j.gaitpost.2026.110174"
  ],
  "CONDREVIEW": [
    [
      "Wuら（2024）運動介入のレビュー。",
      "Wu et al. (2024), review of exercise interventions."
    ],
    "https://link.springer.com/article/10.1007/s40279-024-01993-7"
  ]
,
  "A": [
    [
      "算術・説明用の仮想例",
      "Arithmetic and hypothetical examples"
    ],
    ""
  ],
  "D": [
    [
      "記録の出所・状態を区別する設計（研究上の設計判断）",
      "Design distinction between record origins and states (a design decision)"
    ],
    ""
  ],
  "S": [
    [
      "採用文献内の同一指標・基準に限定する参考値の規則",
      "Reference values restricted to the same published measure and baseline"
    ],
    ""
  ],
  "F": [
    [
      "Fukuchiら（2017） Methods、Table 4、定期ランナー28名・トレッドミル。",
      "Fukuchi et al. (2017), Methods and Table 4; 28 regular runners, treadmill."
    ],
    "https://doi.org/10.7717/peerj.3298"
  ],
  "G": [
    [
      "Gazendam & Hof（2007） Methods、Table 3、式4。活動的男性10名。",
      "Gazendam & Hof (2007), Methods, Table 3 and Eq. 4; 10 active men."
    ],
    "https://doi.org/10.1016/j.gaitpost.2006.06.013"
  ],
  "V": [
    [
      "Van Hoorenら（2024） §2.5.3、Table 2、§3.4。19名、筋骨格モデル。",
      "Van Hooren et al. (2024), §2.5.3, Table 2 and §3.4; 19 runners, musculoskeletal model."
    ],
    "https://doi.org/10.1111/sms.14570"
  ],
  "M": [
    [
      "Mitchellら（2025、オンライン2023） Methods、Quantitative comparison、Limitations。",
      "Mitchell et al. (2025, online 2023), Methods, Quantitative comparison and Limitations."
    ],
    "https://doi.org/10.1080/14763141.2023.2236058"
  ],
  "L": [
    [
      "Liら（2020） Methods、Table 1。自然なかかと接地男性39名。",
      "Li et al. (2020), Methods and Table 1; 39 natural rearfoot-strike men."
    ],
    "https://doi.org/10.24264/lfj.20.2.7"
  ],
  "N": [
    [
      "OpenStax Anatomy and Physiology 2e §8.4、§11.6。",
      "OpenStax Anatomy and Physiology 2e, §8.4 and §11.6."
    ],
    "https://openstax.org/books/anatomy-and-physiology-2e/pages/8-4-bones-of-the-lower-limb"
  ],
  "R": [
    [
      "Micklewrightら（2017）Experiment 3、Suzuki & Arai（2026）Methods・Discussion。",
      "Micklewright et al. (2017), Experiment 3; Suzuki & Arai (2026), Methods and Discussion."
    ],
    "https://doi.org/10.1007/s40279-017-0711-5",
    "https://doi.org/10.1186/s40798-026-01108-8"
  ],
  "W": [
    [
      "Walshら（2021）Measuring sleep、厚労省「健やかな眠りの意義」。",
      "Walsh et al. (2021), Measuring sleep; MHLW healthy sleep information."
    ],
    "https://doi.org/10.1136/bjsports-2020-102025",
    "https://kennet.mhlw.go.jp/information/information/heart/k-01-001"
  ],
  "H": [
    [
      "環境省「暑さ指数」・日本スポーツ協会「熱中症予防運動指針」。",
      "Ministry of the Environment, WBGT; JSPO exercise guidelines for heat illness prevention."
    ],
    "https://www.wbgt.env.go.jp/wbgt_lp.php",
    "https://www.japan-sports.or.jp/medicine/heatstroke/tabid922.html",
    "https://www.wbgt.env.go.jp/wbgt.php"
  ],
  "Q": [
    [
      "厚労省「身体活動・運動を安全に行うためのポイント」・「こんな時は迷わず119へ」。",
      "MHLW, safe physical activity and exercise; when to call emergency services."
    ],
    "https://kennet.mhlw.go.jp/information/information/exercise/s-00-008.html",
    "https://kakarikata.mhlw.go.jp/kakaritsuke/urgency.html"
  ]
});
