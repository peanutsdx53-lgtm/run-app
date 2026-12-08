// Derived reference anchors and source metadata; no original figures or raw EMG.
const deepFreeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(deepFreeze);Object.freeze(x);}return x;};
export const WALK_JOG_REGISTRY=deepFreeze({
  "JOGGING:R01": {
    "gaitId": "JOGGING",
    "regionId": "R01",
    "constructId": "JOG_HIP_STANCE_WORK_JIN_ABS_TOTAL",
    "sourceId": "JIN_2018_UO",
    "sourceSha256": "7f7e6bf44a983c3d547c9f04040abacae3d19e00a188de89285414b3df6418fe",
    "supplementSha256": [],
    "sourceLocation": "Table 3.2 PDF pp52–53",
    "sourceUrl": "https://scholarsbank.uoregon.edu/items/1c42320a-98c3-4df6-8a6d-dfa6349dba2e/full",
    "citationJa": "Jin（2018）",
    "citationEn": "Jin (2018)",
    "metricJa": "股関節支持期の正・負仕事絶対値合計の比",
    "metricEn": "Hip total absolute stance-work ratio",
    "noteJa": "健康な若年成人10名・トレッドミル。支持期の正仕事と負仕事の絶対値を合計し基準化。正味仕事・筋力・組織負荷・全運動の累積仕事ではない。",
    "noteEn": "10 healthy young adults; treadmill. Sum of positive work and absolute negative work during stance, normalized to the reference; not net work, muscle force, tissue load or accumulated session work.",
    "sourceUnit": "J/kg (components)",
    "sourceDomain": {
      "minMps": 1.8,
      "maxMps": 3.8
    },
    "approvedDomain": {
      "minMps": 1.8,
      "maxMps": 3.8
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "INTERPOLATED",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "sum positive and absolute negative stance work; adjacent linear interpolation; normalize total at reference",
    "speeds": [
      1.8,
      2.2,
      2.6,
      3,
      3.4,
      3.8
    ],
    "components": [
      [
        0.04,
        0.05,
        0.13,
        0.14,
        0.21,
        0.21
      ],
      [
        0.11,
        0.12,
        0.13,
        0.18,
        0.2,
        0.22
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "SUM_ABSOLUTE_WORK",
    "methodSignature": "b8209df6b1ccbd79be697f49f713f1297ef5ed0c424076f16bcb606911339b7b"
  },
  "JOGGING:R02": {
    "gaitId": "JOGGING",
    "regionId": "R02",
    "constructId": "JOG_GLUTEAL_EMG_HAMNER",
    "sourceId": "HAMNER_DELP_2013",
    "sourceSha256": "f1aa86bfb3deab2daebcabadded2d1c993b875788892350131cf1cd5546cba6f",
    "supplementSha256": [
      "5edece36641ff99600c64529c2f21824ff8a3f66dfbe41d9bdb638f82396e16c",
      "1abe334ad2a866bcd12d50704f42d75af8802d3874cf66ba1b8ce8a2282dcc4e",
      "83456baf2e0c0725e423d2a89b1a2c58a31d1da02bd276458333e77e127ba5d0"
    ],
    "sourceLocation": "Supplement Figs 6–8, measured EMG gray band midpoint GX,GD",
    "sourceUrl": "https://doi.org/10.1016/j.jbiomech.2012.11.024",
    "citationJa": "Hamner・Delp（2013）",
    "citationEn": "Hamner & Delp (2013)",
    "metricJa": "殿筋の位相平均EMG比",
    "metricEn": "Gluteal phase-average EMG ratio",
    "noteJa": "経験豊富な男性長距離ランナー10名・トレッドミル。実測EMG平均±SDの灰色帯中央を位相積分した図推定値。筋別基準化の等平均。生EMG・シミュレーション・時間積分ではない。 2.5 m/sは補間基準。 原著は5 m/sも測定したが、採用は2〜4 m/sのみ。",
    "noteEn": "10 experienced male distance runners; treadmill. Figure-derived phase integral of midpoint of measured EMG mean ± SD band, normalized per muscle and equally averaged; not raw EMG, simulation or time integration. The 2.5 m/s baseline is interpolated. The paper also tested 5 m/s; this model adopts only 2–4 m/s.",
    "sourceUnit": "normalized EMG phase integral (digitized)",
    "sourceDomain": {
      "minMps": 2,
      "maxMps": 5
    },
    "approvedDomain": {
      "minMps": 2,
      "maxMps": 4
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "INTERPOLATED",
    "kind": "DIGITIZED_ORIGINAL_FIGURE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      2,
      3,
      4
    ],
    "components": [
      [
        0.11225175944486548,
        0.16361671250701817,
        0.17903249386322106
      ],
      [
        0.12205741593308225,
        0.12298558644644739,
        0.20667270346839367
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "1f19a767fbd342e57c8a6e46c1ebb5d1a090e3f4a4f42ecee84e690dab49a371"
  },
  "JOGGING:R03": {
    "gaitId": "JOGGING",
    "regionId": "R03",
    "constructId": "JOG_ANTERIOR_THIGH_EMG_HAMNER",
    "sourceId": "HAMNER_DELP_2013",
    "sourceSha256": "f1aa86bfb3deab2daebcabadded2d1c993b875788892350131cf1cd5546cba6f",
    "supplementSha256": [
      "5edece36641ff99600c64529c2f21824ff8a3f66dfbe41d9bdb638f82396e16c",
      "1abe334ad2a866bcd12d50704f42d75af8802d3874cf66ba1b8ce8a2282dcc4e",
      "83456baf2e0c0725e423d2a89b1a2c58a31d1da02bd276458333e77e127ba5d0"
    ],
    "sourceLocation": "Supplement Figs 6–8, measured EMG gray band midpoint VM,VL,RF",
    "sourceUrl": "https://doi.org/10.1016/j.jbiomech.2012.11.024",
    "citationJa": "Hamner・Delp（2013）",
    "citationEn": "Hamner & Delp (2013)",
    "metricJa": "大腿前面の位相平均EMG比",
    "metricEn": "Anterior-thigh phase-average EMG ratio",
    "noteJa": "経験豊富な男性長距離ランナー10名・トレッドミル。実測EMG平均±SDの灰色帯中央を位相積分した図推定値。筋別基準化の等平均。生EMG・シミュレーション・時間積分ではない。 2.5 m/sは補間基準。 原著は5 m/sも測定したが、採用は2〜4 m/sのみ。",
    "noteEn": "10 experienced male distance runners; treadmill. Figure-derived phase integral of midpoint of measured EMG mean ± SD band, normalized per muscle and equally averaged; not raw EMG, simulation or time integration. The 2.5 m/s baseline is interpolated. The paper also tested 5 m/s; this model adopts only 2–4 m/s.",
    "sourceUnit": "normalized EMG phase integral (digitized)",
    "sourceDomain": {
      "minMps": 2,
      "maxMps": 5
    },
    "approvedDomain": {
      "minMps": 2,
      "maxMps": 4
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "INTERPOLATED",
    "kind": "DIGITIZED_ORIGINAL_FIGURE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      2,
      3,
      4
    ],
    "components": [
      [
        0.1131607382599091,
        0.13096180518242292,
        0.15217556425704037
      ],
      [
        0.11134412555085577,
        0.1355681491733829,
        0.1559191384333736
      ],
      [
        0.09196266080313868,
        0.13569749832862488,
        0.19791496184932622
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "a97303595f73240481c9eeb167590732196c50df6593850a208ec70f8f9d1b18"
  },
  "JOGGING:R04": {
    "gaitId": "JOGGING",
    "regionId": "R04",
    "constructId": "JOG_BF_LONG_HEAD_EMG_HAMNER",
    "sourceId": "HAMNER_DELP_2013",
    "sourceSha256": "f1aa86bfb3deab2daebcabadded2d1c993b875788892350131cf1cd5546cba6f",
    "supplementSha256": [
      "5edece36641ff99600c64529c2f21824ff8a3f66dfbe41d9bdb638f82396e16c",
      "1abe334ad2a866bcd12d50704f42d75af8802d3874cf66ba1b8ce8a2282dcc4e",
      "83456baf2e0c0725e423d2a89b1a2c58a31d1da02bd276458333e77e127ba5d0"
    ],
    "sourceLocation": "Supplement Figs 6–8, measured EMG gray band midpoint BF",
    "sourceUrl": "https://doi.org/10.1016/j.jbiomech.2012.11.024",
    "citationJa": "Hamner・Delp（2013）",
    "citationEn": "Hamner & Delp (2013)",
    "metricJa": "大腿二頭筋長頭の位相平均EMG比",
    "metricEn": "Biceps femoris long-head phase-average EMG ratio",
    "noteJa": "経験豊富な男性長距離ランナー10名・トレッドミル。実測EMG平均±SDの灰色帯中央を位相積分した図推定値。筋別基準化の等平均。生EMG・シミュレーション・時間積分ではない。 2.5 m/sは補間基準。 原著は5 m/sも測定したが、採用は2〜4 m/sのみ。",
    "noteEn": "10 experienced male distance runners; treadmill. Figure-derived phase integral of midpoint of measured EMG mean ± SD band, normalized per muscle and equally averaged; not raw EMG, simulation or time integration. The 2.5 m/s baseline is interpolated. The paper also tested 5 m/s; this model adopts only 2–4 m/s.",
    "sourceUnit": "normalized EMG phase integral (digitized)",
    "sourceDomain": {
      "minMps": 2,
      "maxMps": 5
    },
    "approvedDomain": {
      "minMps": 2,
      "maxMps": 4
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "INTERPOLATED",
    "kind": "DIGITIZED_ORIGINAL_FIGURE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      2,
      3,
      4
    ],
    "components": [
      [
        0.1418269127481685,
        0.1871946732146645,
        0.2258894211094292
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "92c3d572ae4bffd2c58d0d972306de5c143183c1ee3e45c3303e9869892eb7f2"
  },
  "JOGGING:R05": {
    "gaitId": "JOGGING",
    "regionId": "R05",
    "constructId": "JOG_PFJ_PEAK_STRESS_HO2021",
    "sourceId": "HO_2021",
    "sourceSha256": "105c1b40c56b0697906976a8cdea8946249ac3f5c459b2ceb273fa265923c1ec",
    "supplementSha256": [],
    "sourceLocation": "Table 1 PDF p2, Table 2 PDF p4 (pain-free group)",
    "sourceUrl": "https://www.jstage.jst.go.jp/article/jpts/33/10/33_2021-082/_article/-char/en",
    "citationJa": "Ho ほか（2021）",
    "citationEn": "Ho et al. (2021)",
    "metricJa": "膝蓋大腿関節ピーク応力",
    "metricEn": "Peak patellofemoral joint stress",
    "noteJa": "予備研究の無痛対照5名・トレッドミル。個人別設定速度の群平均に対するモデル推定ピーク膝蓋大腿関節応力。",
    "noteEn": "Preliminary study, five pain-free controls; treadmill. Model-estimated peak PFJ stress at group-mean speeds of individual speed conditions.",
    "sourceUnit": "MPa",
    "sourceDomain": {
      "minMps": 2.1,
      "maxMps": 3
    },
    "approvedDomain": {
      "minMps": 2.1,
      "maxMps": 3
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "ANCHOR",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      2.1,
      2.5,
      3
    ],
    "components": [
      [
        10.9,
        12.3,
        12.6
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "5929762b71ab548022d88babcffd0858a0e9f551f4ab16a377e2e4d07194ba9b"
  },
  "JOGGING:R06": {
    "gaitId": "JOGGING",
    "regionId": "R06",
    "constructId": "JOG_TIBIAL_TORSIONAL_MOMENT_KAWAMOTO",
    "sourceId": "KAWAMOTO_2002",
    "sourceSha256": "d0e418a186bdc4b36b8c31e6ce218257471aa1337c10dc3342ee14c5895df60f",
    "supplementSha256": [],
    "sourceLocation": "Fig. 5 & text PDF p5 (printed p254)",
    "sourceUrl": "https://www.iii.u-tokyo.ac.jp/manage/wp-content/uploads/2016/03/33_2005.pdf#page=314",
    "citationJa": "川本ほか（2002）バイオメカニクス研究 6(4), 250–258（リンク先：東京大学年報の書誌情報）",
    "citationEn": "Kawamoto et al. (2002), Biomechanics Research 6(4), 250–258 (link: University of Tokyo annual report bibliographic record)",
    "metricJa": "最大脛骨ねじれモーメント",
    "metricEn": "Maximum tibial torsional moment",
    "noteJa": "男性6名・走路。逆動力学等で推定した最大脛骨ねじれモーメントの回帰式。骨応力ではない。",
    "noteEn": "Six men; overground running. Published regression of maximum tibial torsional moment estimated from inverse dynamics and equilibrium; not bone stress.",
    "sourceUnit": "% BW × Ht",
    "sourceDomain": {
      "minMps": 2,
      "maxMps": 5
    },
    "approvedDomain": {
      "minMps": 2,
      "maxMps": 5
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "SOURCE_MODEL",
    "kind": "SOURCE_AUTHORED_MODEL",
    "interpolationRule": "source regression; normalize at reference",
    "speeds": [
      2,
      5
    ],
    "components": [
      [
        0.849,
        1.608
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "7dd25c1126e470074979f29eae7b418069c3e40935a06718750f2e76fef036eb"
  },
  "JOGGING:R07": {
    "gaitId": "JOGGING",
    "regionId": "R07",
    "constructId": "JOG_POSTERIOR_SHANK_EMG_HAMNER",
    "sourceId": "HAMNER_DELP_2013",
    "sourceSha256": "f1aa86bfb3deab2daebcabadded2d1c993b875788892350131cf1cd5546cba6f",
    "supplementSha256": [
      "5edece36641ff99600c64529c2f21824ff8a3f66dfbe41d9bdb638f82396e16c",
      "1abe334ad2a866bcd12d50704f42d75af8802d3874cf66ba1b8ce8a2282dcc4e",
      "83456baf2e0c0725e423d2a89b1a2c58a31d1da02bd276458333e77e127ba5d0"
    ],
    "sourceLocation": "Supplement Figs 6–8, measured EMG gray band midpoint SO,GM,GL",
    "sourceUrl": "https://doi.org/10.1016/j.jbiomech.2012.11.024",
    "citationJa": "Hamner・Delp（2013）",
    "citationEn": "Hamner & Delp (2013)",
    "metricJa": "下腿後面の位相平均EMG比",
    "metricEn": "Posterior-shank phase-average EMG ratio",
    "noteJa": "経験豊富な男性長距離ランナー10名・トレッドミル。実測EMG平均±SDの灰色帯中央を位相積分した図推定値。筋別基準化の等平均。生EMG・シミュレーション・時間積分ではない。 2.5 m/sは補間基準。 原著は5 m/sも測定したが、採用は2〜4 m/sのみ。",
    "noteEn": "10 experienced male distance runners; treadmill. Figure-derived phase integral of midpoint of measured EMG mean ± SD band, normalized per muscle and equally averaged; not raw EMG, simulation or time integration. The 2.5 m/s baseline is interpolated. The paper also tested 5 m/s; this model adopts only 2–4 m/s.",
    "sourceUnit": "normalized EMG phase integral (digitized)",
    "sourceDomain": {
      "minMps": 2,
      "maxMps": 5
    },
    "approvedDomain": {
      "minMps": 2,
      "maxMps": 4
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "INTERPOLATED",
    "kind": "DIGITIZED_ORIGINAL_FIGURE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      2,
      3,
      4
    ],
    "components": [
      [
        0.1538932636467559,
        0.15660582372762175,
        0.17516036421384495
      ],
      [
        0.16614978952611442,
        0.1703780916938149,
        0.20589780696402865
      ],
      [
        0.1359612137054469,
        0.15383968705286427,
        0.19172301250118967
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "e5f386dfaafcb2a1d2372da3631864f0a6907bfdd5e85c6996f3e1f5e9535a33"
  },
  "JOGGING:R08": {
    "gaitId": "JOGGING",
    "regionId": "R08",
    "constructId": "JOG_ANKLE_STANCE_WORK_JIN_ABS_TOTAL",
    "sourceId": "JIN_2018_UO",
    "sourceSha256": "7f7e6bf44a983c3d547c9f04040abacae3d19e00a188de89285414b3df6418fe",
    "supplementSha256": [],
    "sourceLocation": "Table 3.2 PDF pp52–53",
    "sourceUrl": "https://scholarsbank.uoregon.edu/items/1c42320a-98c3-4df6-8a6d-dfa6349dba2e/full",
    "citationJa": "Jin（2018）",
    "citationEn": "Jin (2018)",
    "metricJa": "足関節支持期の正・負仕事絶対値合計の比",
    "metricEn": "Ankle total absolute stance-work ratio",
    "noteJa": "健康な若年成人10名・トレッドミル。支持期の正仕事と負仕事の絶対値を合計し基準化。正味仕事・筋力・組織負荷・全運動の累積仕事ではない。",
    "noteEn": "10 healthy young adults; treadmill. Sum of positive work and absolute negative work during stance, normalized to the reference; not net work, muscle force, tissue load or accumulated session work.",
    "sourceUnit": "J/kg (components)",
    "sourceDomain": {
      "minMps": 1.8,
      "maxMps": 3.8
    },
    "approvedDomain": {
      "minMps": 1.8,
      "maxMps": 3.8
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "INTERPOLATED",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "sum positive and absolute negative stance work; adjacent linear interpolation; normalize total at reference",
    "speeds": [
      1.8,
      2.2,
      2.6,
      3,
      3.4,
      3.8
    ],
    "components": [
      [
        0.46,
        0.51,
        0.46,
        0.5,
        0.52,
        0.7
      ],
      [
        0.3,
        0.31,
        0.31,
        0.35,
        0.33,
        0.44
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "SUM_ABSOLUTE_WORK",
    "methodSignature": "4982e8253da5864f8ef8c62c395db009f927c27add612efadf4850a517d33560"
  },
  "JOGGING:R09": {
    "gaitId": "JOGGING",
    "regionId": "R09",
    "constructId": "JOG_AT_MAX_FORCE_ARAMPATZIS",
    "sourceId": "ARAMPATZIS_2023",
    "sourceSha256": "04c01b750209c390e8ea986111fdafcb96a6d41679639de599e43b788f6accb2",
    "supplementSha256": [],
    "sourceLocation": "Table 2 PDF p9",
    "sourceUrl": "https://doi.org/10.1098/rsos.230007",
    "citationJa": "Arampatzis ほか（2023）",
    "citationEn": "Arampatzis et al. (2023)",
    "metricJa": "アキレス腱最大張力",
    "metricEn": "Maximum Achilles tendon force",
    "noteJa": "健康な成人13名・トレッドミル。方法節の高速3.0 m/sと表2の3.5 m/sが不一致。高速区間は保留し2〜2.5 m/sのみ使用。 原著表の高速点は非採用。",
    "noteEn": "13 healthy adults; treadmill. Methods give 3.0 m/s, Table 2 gives 3.5 m/s for fast running. High-speed segment withheld; only 2–2.5 m/s used. The fast condition in the source table is not adopted.",
    "sourceUnit": "N",
    "sourceDomain": {
      "minMps": 2,
      "maxMps": 3.5
    },
    "approvedDomain": {
      "minMps": 2,
      "maxMps": 2.5
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "ANCHOR",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      2,
      2.5
    ],
    "components": [
      [
        2471,
        2441
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "c9e9d669602e229e8c390008b0142b11abc07e45ecfe085970f59b8c403e94f8"
  },
  "JOGGING:R10": {
    "gaitId": "JOGGING",
    "regionId": "R10",
    "constructId": "JOG_HEEL_PEAK_PRESSURE_HO2010",
    "sourceId": "HO_2010",
    "sourceSha256": "5723901cc3df403cbaf9f33f88ef221855a68a4546ec70f9c49b04961344d84e",
    "supplementSha256": [],
    "sourceLocation": "Table 1 PDF p3 (0% grade)",
    "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3737957/",
    "citationJa": "Ho ほか（2010）",
    "citationEn": "Ho et al. (2010)",
    "metricJa": "後足部ピーク圧の参考比",
    "metricEn": "Rearfoot peak-pressure reference ratio",
    "noteJa": "健康な若年女性20名・トレッドミル0%勾配・靴内圧。ピーク圧。中足部はMM/LM、前足部はMF/CF/LFの等平均（足趾除外）。 この系列は踵マスクのみ。",
    "noteEn": "20 healthy young women; treadmill at 0% grade; in-shoe peak pressure. Midfoot MM/LM and forefoot MF/CF/LF equally averaged after normalization (toes excluded). This series is the heel mask only.",
    "sourceUnit": "kPa",
    "sourceDomain": {
      "minMps": 1.5,
      "maxMps": 2.5
    },
    "approvedDomain": {
      "minMps": 1.5,
      "maxMps": 2.5
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "ANCHOR",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      1.5,
      2,
      2.5
    ],
    "components": [
      [
        143.6,
        170.7,
        191.3
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "a2397cd6f2415dbfae7b2dc3751a9276f3e46c1c0d63b0a369576ecdff89899e"
  },
  "JOGGING:R11": {
    "gaitId": "JOGGING",
    "regionId": "R11",
    "constructId": "JOG_MIDFOOT_PEAK_PRESSURE_HO2010",
    "sourceId": "HO_2010",
    "sourceSha256": "5723901cc3df403cbaf9f33f88ef221855a68a4546ec70f9c49b04961344d84e",
    "supplementSha256": [],
    "sourceLocation": "Table 1 PDF p3 (0% grade)",
    "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3737957/",
    "citationJa": "Ho ほか（2010）",
    "citationEn": "Ho et al. (2010)",
    "metricJa": "中足部ピーク圧の参考比",
    "metricEn": "Midfoot peak-pressure reference ratio",
    "noteJa": "健康な若年女性20名・トレッドミル0%勾配・靴内圧。ピーク圧。中足部はMM/LM、前足部はMF/CF/LFの等平均（足趾除外）。",
    "noteEn": "20 healthy young women; treadmill at 0% grade; in-shoe peak pressure. Midfoot MM/LM and forefoot MF/CF/LF equally averaged after normalization (toes excluded).",
    "sourceUnit": "kPa",
    "sourceDomain": {
      "minMps": 1.5,
      "maxMps": 2.5
    },
    "approvedDomain": {
      "minMps": 1.5,
      "maxMps": 2.5
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "ANCHOR",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      1.5,
      2,
      2.5
    ],
    "components": [
      [
        154.1,
        172.9,
        178.2
      ],
      [
        130.3,
        149.5,
        162.3
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "338f5e8ee9f039b4cb1ee67d3fba3e578c18519df9acf784133c518ab9c951fa"
  },
  "JOGGING:R12": {
    "gaitId": "JOGGING",
    "regionId": "R12",
    "constructId": "JOG_FOREFOOT_PEAK_PRESSURE_HO2010",
    "sourceId": "HO_2010",
    "sourceSha256": "5723901cc3df403cbaf9f33f88ef221855a68a4546ec70f9c49b04961344d84e",
    "supplementSha256": [],
    "sourceLocation": "Table 1 PDF p3 (0% grade)",
    "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3737957/",
    "citationJa": "Ho ほか（2010）",
    "citationEn": "Ho et al. (2010)",
    "metricJa": "前足部ピーク圧の参考比",
    "metricEn": "Forefoot peak-pressure reference ratio",
    "noteJa": "健康な若年女性20名・トレッドミル0%勾配・靴内圧。ピーク圧。中足部はMM/LM、前足部はMF/CF/LFの等平均（足趾除外）。 等平均は原著の単一の前足部測定量ではない。",
    "noteEn": "20 healthy young women; treadmill at 0% grade; in-shoe peak pressure. Midfoot MM/LM and forefoot MF/CF/LF equally averaged after normalization (toes excluded). The equal average is not a single forefoot measure reported by the authors.",
    "sourceUnit": "kPa",
    "sourceDomain": {
      "minMps": 1.5,
      "maxMps": 2.5
    },
    "approvedDomain": {
      "minMps": 1.5,
      "maxMps": 2.5
    },
    "referenceSpeedMps": 2.5,
    "referenceKind": "ANCHOR",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      1.5,
      2,
      2.5
    ],
    "components": [
      [
        339.8,
        360.7,
        377.8
      ],
      [
        223.8,
        244.5,
        266.5
      ],
      [
        172.7,
        189,
        203.9
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "7c75e7a1b1201f5a074f404b09699bb00182b1b49f4710316f31235467b155f6"
  },
  "WALK:R01": {
    "gaitId": "WALK",
    "regionId": "R01",
    "constructId": "WALK_HIP_WORK_JIN_ABS_TOTAL",
    "sourceId": "JIN_2018_UO",
    "sourceSha256": "7f7e6bf44a983c3d547c9f04040abacae3d19e00a188de89285414b3df6418fe",
    "supplementSha256": [],
    "sourceLocation": "Table 3.1 PDF p50",
    "sourceUrl": "https://scholarsbank.uoregon.edu/items/1c42320a-98c3-4df6-8a6d-dfa6349dba2e/full",
    "citationJa": "Jin（2018）",
    "citationEn": "Jin (2018)",
    "metricJa": "股関節支持期の正・負仕事絶対値合計の比",
    "metricEn": "Hip total absolute stance-work ratio",
    "noteJa": "健康な若年成人10名・トレッドミル。支持期の正仕事と負仕事の絶対値を合計し基準化。正味仕事・筋力・組織負荷・全運動の累積仕事ではない。",
    "noteEn": "10 healthy young adults; treadmill. Sum of positive work and absolute negative work during stance, normalized to the reference; not net work, muscle force, tissue load or accumulated session work.",
    "sourceUnit": "J/kg (components)",
    "sourceDomain": {
      "minMps": 0.8,
      "maxMps": 2
    },
    "approvedDomain": {
      "minMps": 0.8,
      "maxMps": 2
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "INTERPOLATED",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "sum positive and absolute negative stance work; adjacent linear interpolation; normalize total at reference",
    "speeds": [
      0.8,
      1,
      1.2,
      1.4,
      1.6,
      1.8,
      2
    ],
    "components": [
      [
        0.09,
        0.13,
        0.09,
        0.12,
        0.13,
        0.16,
        0.18
      ],
      [
        0.07,
        0.11,
        0.23,
        0.13,
        0.32,
        0.36,
        0.22
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "SUM_ABSOLUTE_WORK",
    "methodSignature": "780649a937ebc682c868c25f05e783474b43ee1e60ae142655de16e153030aeb"
  },
  "WALK:R02": {
    "gaitId": "WALK",
    "regionId": "R02",
    "constructId": "WALK_EMG_GLUTEAL_HOF",
    "sourceId": "HOF_2002_CGA",
    "sourceSha256": "aa6c7d26528b53ca64171f84695a5094a1de62ada76abd8ce1ca33bb230c501a",
    "supplementSha256": [
      "fda639b6eaf4232bf2a66951c0d3bdac89bc7cff18a997143a0bdf29ab0e1bd1"
    ],
    "sourceLocation": "Table 1 + CGA allmeas.txt, 100 samples × 5 speeds; GX,GD",
    "sourceUrl": "https://doi.org/10.1016/S0966-6362(01)00206-5",
    "citationJa": "Hof ほか（2002）",
    "citationEn": "Hof et al. (2002)",
    "metricJa": "殿筋の位相平均EMG比",
    "metricEn": "Gluteal phase-average EMG ratio",
    "noteJa": "健康な若年男性2群（9名・11名）、屋内10m歩路。平均EMG波形の位相積分を筋別に基準化し等平均。時間積分・筋力ではない。 100点の記録波形を99区間の台形積分（周期端点の補完なし）。",
    "noteEn": "Two groups of healthy young men (9 and 11), 10-m indoor walkway. Phase integration of mean EMG profiles, normalized per muscle and equally averaged; not time integration or muscle force. Trapezoidal integration across the 99 intervals of the 100 recorded samples, without filling a cyclic endpoint.",
    "sourceUnit": "EMG profile phase integral (relative)",
    "sourceDomain": {
      "minMps": 0.75,
      "maxMps": 1.75
    },
    "approvedDomain": {
      "minMps": 0.75,
      "maxMps": 1.75
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "ANCHOR",
    "kind": "PROFILE_DERIVED",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      0.75,
      1,
      1.25,
      1.5,
      1.75
    ],
    "components": [
      [
        814.0000000000001,
        976.8499999999999,
        1548.7000000000003,
        2125.599999999999,
        2676.1
      ],
      [
        2982.5454520000003,
        3320.0909105000005,
        3564.045452499999,
        5169.318180999998,
        6327.454543000002
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "0b5c9c95c3e28c3f34764e5e14f0539ac62ea6e09b2d83d4e89cb3af1128ba4c"
  },
  "WALK:R03": {
    "gaitId": "WALK",
    "regionId": "R03",
    "constructId": "WALK_EMG_ANTERIOR_THIGH_HOF",
    "sourceId": "HOF_2002_CGA",
    "sourceSha256": "aa6c7d26528b53ca64171f84695a5094a1de62ada76abd8ce1ca33bb230c501a",
    "supplementSha256": [
      "fda639b6eaf4232bf2a66951c0d3bdac89bc7cff18a997143a0bdf29ab0e1bd1"
    ],
    "sourceLocation": "Table 1 + CGA allmeas.txt, 100 samples × 5 speeds; RF,VL,VM",
    "sourceUrl": "https://doi.org/10.1016/S0966-6362(01)00206-5",
    "citationJa": "Hof ほか（2002）",
    "citationEn": "Hof et al. (2002)",
    "metricJa": "大腿前面の位相平均EMG比",
    "metricEn": "Anterior-thigh phase-average EMG ratio",
    "noteJa": "健康な若年男性2群（9名・11名）、屋内10m歩路。平均EMG波形の位相積分を筋別に基準化し等平均。時間積分・筋力ではない。 100点の記録波形を99区間の台形積分（周期端点の補完なし）。",
    "noteEn": "Two groups of healthy young men (9 and 11), 10-m indoor walkway. Phase integration of mean EMG profiles, normalized per muscle and equally averaged; not time integration or muscle force. Trapezoidal integration across the 99 intervals of the 100 recorded samples, without filling a cyclic endpoint.",
    "sourceUnit": "EMG profile phase integral (relative)",
    "sourceDomain": {
      "minMps": 0.75,
      "maxMps": 1.75
    },
    "approvedDomain": {
      "minMps": 0.75,
      "maxMps": 1.75
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "ANCHOR",
    "kind": "PROFILE_DERIVED",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      0.75,
      1,
      1.25,
      1.5,
      1.75
    ],
    "components": [
      [
        1214.6999999999996,
        1496.649999999999,
        2686.8500000000013,
        2697.1000000000004,
        3596.85
      ],
      [
        972.8500000000004,
        1343.9500000000003,
        1689.6,
        2100.7,
        2578.5
      ],
      [
        895.1999999999997,
        1238.05,
        1623.6999999999991,
        2096.149999999999,
        2629.100000000001
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "cbf688fa5fde4495ec526d21eb7d27a2cb6956c0e59a53d5cb4af704a9cea31d"
  },
  "WALK:R04": {
    "gaitId": "WALK",
    "regionId": "R04",
    "constructId": "WALK_EMG_POSTERIOR_THIGH_HOF",
    "sourceId": "HOF_2002_CGA",
    "sourceSha256": "aa6c7d26528b53ca64171f84695a5094a1de62ada76abd8ce1ca33bb230c501a",
    "supplementSha256": [
      "fda639b6eaf4232bf2a66951c0d3bdac89bc7cff18a997143a0bdf29ab0e1bd1"
    ],
    "sourceLocation": "Table 1 + CGA allmeas.txt, 100 samples × 5 speeds; BF,ST,SM",
    "sourceUrl": "https://doi.org/10.1016/S0966-6362(01)00206-5",
    "citationJa": "Hof ほか（2002）",
    "citationEn": "Hof et al. (2002)",
    "metricJa": "大腿後面の位相平均EMG比",
    "metricEn": "Posterior-thigh phase-average EMG ratio",
    "noteJa": "健康な若年男性2群（9名・11名）、屋内10m歩路。平均EMG波形の位相積分を筋別に基準化し等平均。時間積分・筋力ではない。 100点の記録波形を99区間の台形積分（周期端点の補完なし）。",
    "noteEn": "Two groups of healthy young men (9 and 11), 10-m indoor walkway. Phase integration of mean EMG profiles, normalized per muscle and equally averaged; not time integration or muscle force. Trapezoidal integration across the 99 intervals of the 100 recorded samples, without filling a cyclic endpoint.",
    "sourceUnit": "EMG profile phase integral (relative)",
    "sourceDomain": {
      "minMps": 0.75,
      "maxMps": 1.75
    },
    "approvedDomain": {
      "minMps": 0.75,
      "maxMps": 1.75
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "ANCHOR",
    "kind": "PROFILE_DERIVED",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      0.75,
      1,
      1.25,
      1.5,
      1.75
    ],
    "components": [
      [
        1033.6,
        1197.15,
        1390.65,
        1561.0500000000002,
        2059.2
      ],
      [
        1677.0000000000007,
        2128.9999999999995,
        2312.95,
        2583.0000000000005,
        3149.9500000000007
      ],
      [
        1476.181818,
        1599.9090935,
        1797.6818199999998,
        2746.4090855000004,
        3965.5000025000027
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "504c0ac59dc69c60c5282c30ca57277c4d0a6417e5e5195273fbf2bc0802b760"
  },
  "WALK:R05": {
    "gaitId": "WALK",
    "regionId": "R05",
    "constructId": "WALK_PFJ_PEAK_STRESS",
    "sourceId": "WARD_2004",
    "sourceSha256": "6b8f6b8182b6d4eebde01ce66594dfd8373e79d3a63038eaf3638773f3b442f6",
    "supplementSha256": [],
    "sourceLocation": "Methods PDF p3; Results PDF p6 (control)",
    "sourceUrl": "https://doi.org/10.1016/j.clinbiomech.2004.07.009",
    "citationJa": "Ward ほか（2004）",
    "citationEn": "Ward et al. (2004)",
    "metricJa": "膝蓋大腿関節ピーク応力",
    "metricEn": "Peak patellofemoral joint stress",
    "noteJa": "無痛対照11名・歩路・85/120m/minの指定速度。モデル推定ピーク応力。2条件間の線形補間。",
    "noteEn": "11 pain-free controls; walkway, target speeds of 85/120 m/min. Model-estimated peak stress; linear interpolation between two conditions.",
    "sourceUnit": "MPa",
    "sourceDomain": {
      "minMps": 1.4166666666666667,
      "maxMps": 2
    },
    "approvedDomain": {
      "minMps": 1.4166666666666667,
      "maxMps": 2
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "INTERPOLATED",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      1.4166666666666667,
      2
    ],
    "components": [
      [
        2.37,
        3.12
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "f605eb5b18a9cd7c3443212b535d6dfdf757aff3752f20ba329237fe21762898"
  },
  "WALK:R06": {
    "gaitId": "WALK",
    "regionId": "R06",
    "constructId": "WALK_PROX_TIBIAL_PEAK_ACCEL",
    "sourceId": "VOLOSHIN_2000",
    "sourceSha256": "ffadcb5f7c4b9a71bf3ab81c7326264766c87fc96364ba5875756daa1d516ab4",
    "supplementSha256": [],
    "sourceLocation": "Table 1 PDF p2; regression PDF p3",
    "sourceUrl": "https://doi.org/10.1097/00005768-200006000-00019",
    "citationJa": "Voloshin（2000）",
    "citationEn": "Voloshin (2000)",
    "metricJa": "脛骨粗面のピーク加速度",
    "metricEn": "Peak tibial-tuberosity acceleration",
    "noteJa": "健康な若年男性15名・トレッドミル。脛骨粗面の加速度の原著回帰。骨応力ではない。",
    "noteEn": "15 healthy young men; treadmill. Published tibial-tuberosity acceleration regression; not bone stress.",
    "sourceUnit": "g",
    "sourceDomain": {
      "minMps": 0.894,
      "maxMps": 1.788
    },
    "approvedDomain": {
      "minMps": 0.894,
      "maxMps": 1.788
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "SOURCE_MODEL",
    "kind": "SOURCE_AUTHORED_MODEL",
    "interpolationRule": "source regression; normalize at reference",
    "speeds": [
      0.894,
      1.788
    ],
    "components": [
      [
        2.21608,
        5.63116
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "ddcf8f2efb17beea739c844809b7a9b71204a86b211040ec24bfda1be168ff4c"
  },
  "WALK:R07": {
    "gaitId": "WALK",
    "regionId": "R07",
    "constructId": "WALK_EMG_POSTERIOR_SHANK_HOF",
    "sourceId": "HOF_2002_CGA",
    "sourceSha256": "aa6c7d26528b53ca64171f84695a5094a1de62ada76abd8ce1ca33bb230c501a",
    "supplementSha256": [
      "fda639b6eaf4232bf2a66951c0d3bdac89bc7cff18a997143a0bdf29ab0e1bd1"
    ],
    "sourceLocation": "Table 1 + CGA allmeas.txt, 100 samples × 5 speeds; GL,GM,SO",
    "sourceUrl": "https://doi.org/10.1016/S0966-6362(01)00206-5",
    "citationJa": "Hof ほか（2002）",
    "citationEn": "Hof et al. (2002)",
    "metricJa": "下腿後面の位相平均EMG比",
    "metricEn": "Posterior-shank phase-average EMG ratio",
    "noteJa": "健康な若年男性2群（9名・11名）、屋内10m歩路。平均EMG波形の位相積分を筋別に基準化し等平均。時間積分・筋力ではない。 100点の記録波形を99区間の台形積分（周期端点の補完なし）。",
    "noteEn": "Two groups of healthy young men (9 and 11), 10-m indoor walkway. Phase integration of mean EMG profiles, normalized per muscle and equally averaged; not time integration or muscle force. Trapezoidal integration across the 99 intervals of the 100 recorded samples, without filling a cyclic endpoint.",
    "sourceUnit": "EMG profile phase integral (relative)",
    "sourceDomain": {
      "minMps": 0.75,
      "maxMps": 1.75
    },
    "approvedDomain": {
      "minMps": 0.75,
      "maxMps": 1.75
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "ANCHOR",
    "kind": "PROFILE_DERIVED",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      0.75,
      1,
      1.25,
      1.5,
      1.75
    ],
    "components": [
      [
        813.3500000000004,
        1109.55,
        1015.4,
        1552.000000000001,
        1721.2500000000005
      ],
      [
        3407.7,
        3626.5999999999976,
        3897.799999999998,
        4090.499999999999,
        4791.35
      ],
      [
        3225.3636334999983,
        3343.181819500001,
        3792.500002999999,
        4632.909094500001,
        5916.727272499998
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "1f8d8b47cae86e05f9bb92680a4a6a55e6d0e5a6e1f9f5d32bdf7826e3af3771"
  },
  "WALK:R08": {
    "gaitId": "WALK",
    "regionId": "R08",
    "constructId": "WALK_ANKLE_WORK_JIN_ABS_TOTAL",
    "sourceId": "JIN_2018_UO",
    "sourceSha256": "7f7e6bf44a983c3d547c9f04040abacae3d19e00a188de89285414b3df6418fe",
    "supplementSha256": [],
    "sourceLocation": "Table 3.1 PDF p50",
    "sourceUrl": "https://scholarsbank.uoregon.edu/items/1c42320a-98c3-4df6-8a6d-dfa6349dba2e/full",
    "citationJa": "Jin（2018）",
    "citationEn": "Jin (2018)",
    "metricJa": "足関節支持期の正・負仕事絶対値合計の比",
    "metricEn": "Ankle total absolute stance-work ratio",
    "noteJa": "健康な若年成人10名・トレッドミル。支持期の正仕事と負仕事の絶対値を合計し基準化。正味仕事・筋力・組織負荷・全運動の累積仕事ではない。",
    "noteEn": "10 healthy young adults; treadmill. Sum of positive work and absolute negative work during stance, normalized to the reference; not net work, muscle force, tissue load or accumulated session work.",
    "sourceUnit": "J/kg (components)",
    "sourceDomain": {
      "minMps": 0.8,
      "maxMps": 2
    },
    "approvedDomain": {
      "minMps": 0.8,
      "maxMps": 2
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "INTERPOLATED",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "sum positive and absolute negative stance work; adjacent linear interpolation; normalize total at reference",
    "speeds": [
      0.8,
      1,
      1.2,
      1.4,
      1.6,
      1.8,
      2
    ],
    "components": [
      [
        0.13,
        0.18,
        0.18,
        0.25,
        0.27,
        0.31,
        0.34
      ],
      [
        0.24,
        0.22,
        0.16,
        0.18,
        0.13,
        0.13,
        0.11
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "SUM_ABSOLUTE_WORK",
    "methodSignature": "3b05a6ae63f5e928eec8ca8aa1b3136d4c7d40b359fdeee72b2ab3b351cf0e58"
  },
  "WALK:R09": {
    "gaitId": "WALK",
    "regionId": "R09",
    "constructId": "WALK_AT_PEAK_STRESS_KEULER",
    "sourceId": "KEULER_2019",
    "sourceSha256": "4c133fc363d19703c15171eaae1a06516542808daa43ad1d4c772e1a995d2784",
    "supplementSha256": [],
    "sourceLocation": "Table 4 PDF p6",
    "sourceUrl": "https://doi.org/10.1038/s41598-019-49063-7",
    "citationJa": "Keuler ほか（2019）",
    "citationEn": "Keuler et al. (2019)",
    "metricJa": "アキレス腱ピーク応力",
    "metricEn": "Peak Achilles tendon stress",
    "noteJa": "健康な若年成人12名・トレッドミル。校正した腱張力計によるピーク応力の推定。",
    "noteEn": "12 healthy young adults; treadmill. Peak stress estimated using calibrated tendon tensiometry.",
    "sourceUnit": "MPa",
    "sourceDomain": {
      "minMps": 1,
      "maxMps": 2
    },
    "approvedDomain": {
      "minMps": 1,
      "maxMps": 2
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "ANCHOR",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      1,
      1.25,
      1.5,
      1.75,
      2
    ],
    "components": [
      [
        40.7,
        43,
        44.9,
        46.8,
        47.9
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "e4c525f6760b30770af85a96ec9124bc4cc5d6cd260a9aa6265595287f299e2c"
  },
  "WALK:R10": {
    "gaitId": "WALK",
    "regionId": "R10",
    "constructId": "WALK_REARFOOT_RELATIVE_PEAK_PRESSURE_LEYH",
    "sourceId": "LEYH_2022",
    "sourceSha256": "2a6019dca895f9b96413ccd42c1d67deb60c2d17ffb9fce3325b7ced133ac4e0",
    "supplementSha256": [],
    "sourceLocation": "Table 2 PDF p4, Table 3 PDF p5 (midfoot median)",
    "sourceUrl": "https://doi.org/10.3390/jfmk7040106",
    "citationJa": "Leyh・Feipel（2022）",
    "citationEn": "Leyh & Feipel (2022)",
    "metricJa": "後足部相対ピーク圧",
    "metricEn": "Rearfoot relative peak pressure",
    "noteJa": "成人170名・計測歩路。足底領域の相対ピーク圧（全体最大圧に対する割合）。3速度カテゴリの平均速度に対応。中足部は中央値、後足部・前足部は平均。絶対圧ではない。",
    "noteEn": "170 adults; instrumented walkway. Regional relative peak pressure (% of overall maximum); mean speeds of three categories. Midfoot median, rearfoot/forefoot mean; not absolute pressure.",
    "sourceUnit": "% of overall maximum pressure",
    "sourceDomain": {
      "minMps": 0.79,
      "maxMps": 1.86
    },
    "approvedDomain": {
      "minMps": 0.79,
      "maxMps": 1.86
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "INTERPOLATED",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      0.79,
      1.25,
      1.86
    ],
    "components": [
      [
        23.7,
        22.4,
        23.9
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "9fbbf82ed0adc0723b1101e0e676d2788dfa47b88262cfe64475f3807c2f130f"
  },
  "WALK:R11": {
    "gaitId": "WALK",
    "regionId": "R11",
    "constructId": "WALK_MIDFOOT_RELATIVE_PEAK_PRESSURE_LEYH",
    "sourceId": "LEYH_2022",
    "sourceSha256": "2a6019dca895f9b96413ccd42c1d67deb60c2d17ffb9fce3325b7ced133ac4e0",
    "supplementSha256": [],
    "sourceLocation": "Table 2 PDF p4, Table 3 PDF p5 (midfoot median)",
    "sourceUrl": "https://doi.org/10.3390/jfmk7040106",
    "citationJa": "Leyh・Feipel（2022）",
    "citationEn": "Leyh & Feipel (2022)",
    "metricJa": "中足部相対ピーク圧",
    "metricEn": "Midfoot relative peak pressure",
    "noteJa": "成人170名・計測歩路。足底領域の相対ピーク圧（全体最大圧に対する割合）。3速度カテゴリの平均速度に対応。中足部は中央値、後足部・前足部は平均。絶対圧ではない。",
    "noteEn": "170 adults; instrumented walkway. Regional relative peak pressure (% of overall maximum); mean speeds of three categories. Midfoot median, rearfoot/forefoot mean; not absolute pressure.",
    "sourceUnit": "% of overall maximum pressure",
    "sourceDomain": {
      "minMps": 0.79,
      "maxMps": 1.86
    },
    "approvedDomain": {
      "minMps": 0.79,
      "maxMps": 1.86
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "INTERPOLATED",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      0.79,
      1.25,
      1.86
    ],
    "components": [
      [
        3.6,
        3.3,
        2.2
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "da87ce53adbe07fe7f154238eda7fecafba15fbad755e00ce31934b4c90ea27a"
  },
  "WALK:R12": {
    "gaitId": "WALK",
    "regionId": "R12",
    "constructId": "WALK_FOREFOOT_RELATIVE_PEAK_PRESSURE_LEYH",
    "sourceId": "LEYH_2022",
    "sourceSha256": "2a6019dca895f9b96413ccd42c1d67deb60c2d17ffb9fce3325b7ced133ac4e0",
    "supplementSha256": [],
    "sourceLocation": "Table 2 PDF p4, Table 3 PDF p5 (midfoot median)",
    "sourceUrl": "https://doi.org/10.3390/jfmk7040106",
    "citationJa": "Leyh・Feipel（2022）",
    "citationEn": "Leyh & Feipel (2022)",
    "metricJa": "前足部相対ピーク圧",
    "metricEn": "Forefoot relative peak pressure",
    "noteJa": "成人170名・計測歩路。足底領域の相対ピーク圧（全体最大圧に対する割合）。3速度カテゴリの平均速度に対応。中足部は中央値、後足部・前足部は平均。絶対圧ではない。",
    "noteEn": "170 adults; instrumented walkway. Regional relative peak pressure (% of overall maximum); mean speeds of three categories. Midfoot median, rearfoot/forefoot mean; not absolute pressure.",
    "sourceUnit": "% of overall maximum pressure",
    "sourceDomain": {
      "minMps": 0.79,
      "maxMps": 1.86
    },
    "approvedDomain": {
      "minMps": 0.79,
      "maxMps": 1.86
    },
    "referenceSpeedMps": 1.5,
    "referenceKind": "INTERPOLATED",
    "kind": "SOURCE_TABLE",
    "interpolationRule": "adjacent linear interpolation; normalize each component at reference, then equal average",
    "speeds": [
      0.79,
      1.25,
      1.86
    ],
    "components": [
      [
        21.5,
        23.6,
        23.0
      ]
    ],
    "methodVersion": "wj-v2.0-candidate",
    "aggregation": "MEAN_COMPONENT_RATIOS",
    "methodSignature": "0c03f4579953d3806434bb580cc0c723d7030288c04e2d3accedad39f2ecb253"
  }
});
