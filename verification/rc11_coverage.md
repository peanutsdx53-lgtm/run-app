# RC11 verification coverage, stage 20

The decision here is whether existing evidence has a version, a scope, and an explicit disposition. Product acceptance and deployment remain open. No end-user outcome is inferred from these tests.

Candidate `d12b79729ceb7cd74657fbcb9d43aa299999aee6` (236 paths). Base publication14 `cef8b826ad3d439352a35d7da3e8a143005f0268`. Installed RC3 source tree `38bb1ff7ef1dded0b79314eb3af11e58ee5d2bcd`. Verification code `d4368bb7c9bbdc3f5e6f8601a933d51ced68c371`. Use rc11-accept.yml to reconstruct from the base. Checking out the branch alone does not produce RC11. Its pre-existing product differences are index.html, sw.js and ui/visualMaterial.css. Check all three against bfcbdda6a11140d362a3f797be56fea720873d3d. Keep all verification files outside the served root.

## Evidence key

- D = [RC11 design impact](https://github.com/peanutsdx53-lgtm/run-app/actions/runs/49360909079), 24 browser configurations. Full 672-condition rating belongs to RC10, with 20 targeted checks after the report wording change. Do not attribute 672 measurements to RC11.
- S = rc11_accept.mjs, trace.json, identity.json, content.json. The first textual match is a source locator. No assertion about control flow follows from a text match.
- F = rc2_freshness_locale.py, explicit focus event in a shared browser context. P = rc2_picker.py, blocked reads, cancellation, 100/500 records, ID and focus. L = rc3_learning_practice.py, including app-large and CSS 200% stress. U = update_h11.py, registration, retained synthetic data and HTTP origin stopped after update.
- No personal records, private source materials or rights correspondence are test fixtures.

## Coverage decisions

PASS applies to the stated check alone. OPEN means unverified. OUT means excluded for the reason given. A superseded failed run stays failed.

|Category|Disposition and evidence|Boundary|
|---|---|---|
|01 Research|PASS, no change to recording, interpretation, comparison and optional writing as the four design tasks|OUT, measured improvement in self-understanding is outside internal tests|
|02 Rationale|PASS S, trace IDs, screen links and symbol locations|OPEN, full positive and negative behavior|
|03 Layout|PASS D, report zoom, horizontal navigation and return|OPEN, other device combinations|
|04 Selection|PASS D, region counts and opt-in behavior|OPEN, broader mixed history|
|05 Alignment and wrapping|PASS D for measured widths|OPEN, arbitrary text scaling|
|06 Hierarchy|PASS D, preserved choices across report preview|OPEN, user comprehension|
|07 Color and accessibility|PASS D for sampled themes and widths|OPEN, complete accessibility conformance|
|08 Terminology|PASS D, singular period count and trend caption|OPEN, exhaustive wording review|
|09 Explanations|PASS S, matched supplemental projections and 38 bridges|OUT, learning efficacy|
|10 Articles|PASS S, bilingual content projections, safety exception and unknown topics|OPEN, external URL availability|
|11 Images|PASS S, unchanged 47 asset files including five ROF images|OPEN, independent source pixel comparison|
|12 Science|PASS S, exact four computational blobs|OUT, new extraction of published values and participant analysis|
|13 Interaction|PASS D, draft retention and paused measurement navigation. F, P and L pass|OPEN, natural OS transitions|
|14 Storage|PASS D, rejected save, retry and conflict retention on the same screen|OPEN, partial failures across stores|
|15 Language and offline|PASS D for localized report cases, U 4/4 updates and offline reload|OPEN, pre-install interruption and physical devices|
|16 Tests|PASS on correction, 7/7. FAIL run 49417997274 assumed synchronized branches|Resolved guard uses both the three-file list and exact old branch blobs|
|17 Quality|PASS for stage 19 scope only, RC10 mean 90.20 and minimum 87|OPEN, final assessment|
|18 GitHub|PASS for isolated reconstruction and unchanged branch product paths|OPEN, later synchronization and main|
|19 Files|PASS S, exact manifest and tree, no extra candidate path|OPEN, long-term archive recheck|
|20 Procedure|PASS for preserving failed evidence and pinning versions|OUT, publication without separate authorization|
|21 Reporting|PASS for separating measured, inherited, open and excluded claims|OPEN, final report after regression|

## Requirement probes and remaining checks

Each row has a static anchor in S. The additional column names a measured subset or a gap. All behavioral contracts remain open until the corresponding positive and counterexample evidence is reviewed. P01–P04 are auxiliary routes. The F19 live capture route is intentionally paused. Existing GPS records are in scope.

|ID|Additional evidence or required probe|Counterexample still to cover or retain|
|---|---|---|
|F01|First use and consent|Language choice cannot replace consent|
|F02|U manual save before upgrade|Unknown values and invalid distance|
|F03|Fatigue input|Zero distinct from missing|
|F04|F result state|Stored versus draft and subjective versus calculated|
|F05|S calculation identity|No cross-region ranking or diagnosis|
|F06|Region source details|Retain applicability limits|
|F07|P exact target links, U retained history|Deleted target must not fall back|
|F08|Two eligible records|Descriptive differences versus scientific comparison|
|F09|D condition entry|Time in bed versus sleep|
|F10|Date selection|No implied causation or alternate date|
|F11|S known and unknown topics|Reject duplicate route fields|
|F12|S read-only article and supplement|No forced learning or implicit diagnosis|
|F13|P cancellation and restored focus|No implicit change of run|
|F14|Optional writing|Empty text and wrong parent|
|F15|Explicit continuation|Reversed, repeated, ineligible or missing source|
|F16|L return home|Manual access without GPS|
|F17|Dashboard totals|No claims about user effects|
|F18|Dashboard edits|Preserve source records|
|F19|D paused entry, live capture OUT|Do not enable capture, inspect legacy data separately|
|F20|Course reuse|Prevent implicit overwrite|
|F22|D report preview and notes off by default|Empty export and unselected private fields|
|F23|Backup and restore|Partial failure must not report success|
|F24|U installed upgrade|First-install interruption distinct from offline restart|
|F25|F retained output options|Generation failure and output privacy|
|F26|D narrow widths, L large text|OS text scale remains separate|
|G01|Compare identical region and method|Reject incompatible version or baseline|
|G02|Explicit note identity|Missing parent and invalid source|
|G03|D local draft conflict|Separate canonical multi-tab lock checks|
|G04|Fatigue timestamps|Distinguish retrospective input|
|G05|S model identity|Refuse extrapolation and model mixing|
|G06|S source links and reading modes|No outcome inference from citation|
|G07|S trace with this scope record|No acceptance by counts alone|
|G09|U retained data, P immutable selection|No implicit cross-store merge|
|G10|S safety exception, optional writing|No mandatory reflection or automatic text|

## Review boundaries

G1 preserves the approved four tasks. G2 uses prior source review where text is unchanged. G3 checks model identity against existing reference tests. G4 maps the requirement probes above. G5 needs integrated regression, with post-deployment checks kept separate. G6 must follow actual results when documenting findings. G7 retains existing asset and rights boundaries. G8 tracks the exact tree, run and reproduction procedure. These review groups are distinct from the zero-padded IDs above. None of the eight is formally re-certified by this coverage record.

## [Stage 20 run](https://github.com/peanutsdx53-lgtm/run-app/actions/runs/49418137922)

7/7 jobs passed. F, P, L each passed ja-light and en-dark on Chromium and WebKit. L includes five view configurations per combination. U passed publication14 and RC3 on both engines. The earlier run failed before testing the application. The fixed guard checks for zero product drift since the pinned verification commit and independently enforces all candidate files. Artifact digests are from Actions metadata matched to uploader logs. Independent local ZIP inspection remains open.

|Artifact|ID|Bytes|SHA-256|
|---|---:|---:|---|
|rc11-accept-update-chromium|16822895286|25050|818b5e4b5aa8d67c93f7454bdf7410e5e22a0197f82f7e53d28053d4ba1f1587|
|rc11-accept-update-webkit|16822705400|25042|5efc66e2c04d63312a1936eb58d33aedfb53624667c04e1325fb5fc4d4ee16c5|
|rc11-accept-scope|16822370306|25330|2cc37106e7552ceebcea33cbd2d4769ab3949d6352c1372db7b9a69446e3a1b5|
|rc11-accept-en-dark-webkit|16821537695|4879954|03a5c0371ef2c67dc79395fd44a3f6fdff39dc0b25c56518ad9111c19b984721|
|rc11-accept-ja-light-webkit|16821038427|5376680|78fef1600400975d170a01c45dcff1db5e91d77254861b18894ddf1ca3895bb8|
|rc11-accept-en-dark-chromium|16821002292|5212522|341abbe25df2ff306d0bdaf2b9da82db148d4928bfd7e28323b924bfc9b55c32|
|rc11-accept-ja-light-chromium|16819834086|4710103|46903a6f695d99ae24404da589e93d1e4abda5c506d05ac88547e8fec5a6591f|
