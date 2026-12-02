# 利用者向け用語・全ファイル横断監査

- 基準コミット: local
- Git追跡ファイル: 486
- テキスト走査: 475（実行時: 149、非実行時: 326）
- バイナリ等: 11（画像の内部文字は目視・別経路で確認）
- 読取失敗: 0
- 候補のある行: 940
- 実行時ファイルの要確認行: 11
- マッチ数: {"brand":579,"research-internal":97,"provisional":354,"draft-example":130,"technical-id":30}

## 利用者表示の可能性がある箇所（必ず人手で分類）

- core/activity/running.js:10 [reference100, reference100] regionId,value:x.scientificReference?.reference100??null,calculationState:x.scientificReference?.reference100==null?'NOT_CALCULABLE':'CALCULATED',
- core/runningEvidence/runningEvidenceEngine.js:10 [reference100] rawValue:null,unit:null,reference100:null,route:null,sourceSha256:null,
- core/runningEvidence/runningEvidenceEngine.js:63 [reference100] rawValue:val.raw,unit:series.unit,reference100:normalized,route:val.route,
- core/runningEvidence/runningEvidenceEngine.js:86 [reference100, reference100] return Boolean(a && b && finite(a.reference100) && finite(b.reference100) &&
- core/runningEvidence/runningEvidenceProductBridge.js:18 [reference100, reference100] value:x.reference100,state:x.reference100===null?'EVIDENCE_INSUFFICIENT':'OK',
- core/runningEvidence/runningEvidenceProductBridge.js:19 [reference100] segmentEvidence:[x.route｜｜'EVIDENCE_INSUFFICIENT'],supportedDistanceKm:x.reference100===null?0:distance,
- core/runningEvidence/runningEvidenceProductBridge.js:20 [reference100, reference100] unsupportedDistanceKm:x.reference100===null?distance:0,coverageProportion:x.reference100===null?0:1,
- core/runningEvidence/runningEvidenceProductBridge.js:47 [reference100] const r=raw.regions[s.regionId];const calculated=finite(r.reference100);
- core/runningEvidence/runningEvidenceProductBridge.js:49 [reference100, reference100] value:calculated?r.reference100:null,indexValue:calculated?r.reference100:null,
- ui/explorationEvidenceView.js:101 [reference100] if(runReady&&RUNNING_REGION_BY_ID[regionId]){const s=RUNNING_REGION_BY_ID[regionId];const snap=ctx.reference;const item=snap?.rows?.find(x=>x.regionId===regionId);const e=item?.evidence;const input=snap?.calculationInput;const matches=isManual&&r.draft?.activityGait==='RUNNING'&&r.draft?.runningFormat!=='RUN_WALK'&&snap?.activity==='RUNNING'&&snap.state==='REFERENCE_ONLY'&&input?.source==='saved-manual-run'&&input.recordId===r.id&&input.distanceKm===r.distanceKm&&input.durationSeconds===r.durationSeconds&&input.act
- ui/learningContentView.js:126 [研究上の指標] function slopeLesson(){const baseline=SLOPE_ROWS[2][4],down=SLOPE_ROWS[1][4],ratio=Math.round(percent(down,baseline));return `<article class="lc-article" data-atlas-slope-lesson><h2 data-heading tabindex="-1">${e(p(lesson.question))}</h2><p class="atlas-subtext">${e(p(lesson.goal))}</p><nav class="atlas-chapters" aria-label="${label('教材の章','Lesson chapters')}">${[[0,'知る','Know'],[1,'試す','Try'],[2,'確かめる','Check']].map(([i,a,b])=>`<button type="button" data-lc-chapter="${i}" aria-pressed="${chapter===i}">${i+1} ${lab

## バイナリ・非テキスト
- assets/environment/01_surface_asphalt.jpg
- assets/environment/02_surface_packed_gravel.jpg
- assets/environment/03_surface_wet_cracks.jpg
- assets/environment/04_weather_sun_and_shade.jpg
- assets/rof/rof-visual-high.png
- assets/rof/rof-visual-highest.png
- assets/rof/rof-visual-low.png
- assets/rof/rof-visual-lowest.png
- assets/rof/rof-visual-moderate.png
- icons/icon-192.png
- icons/icon-512.png

※コメント・保存キー・研究資料・テスト仕様は機械的に削除しない。研究上必要な限界説明は残す。
