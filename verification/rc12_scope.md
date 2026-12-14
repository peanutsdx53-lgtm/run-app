# Stage 21, candidate RC12

Product tree 39d3a7115562bf72ddc22dab7de5c2f9839f0811, 236 files. Base cef8b826ad3d439352a35d7da3e8a143005f0268 (publication14). Reconstruct RC11, check its full manifest and tree, run rc12_build.py in that isolated staging directory, then compare rc12_manifest.tsv and the result tree. Never serve the verification directory.

## Reproduction and decision

- [RC11 existing-record probe](https://github.com/peanutsdx53-lgtm/run-app/actions/runs/49419193263) initially seeded storage directly after application boot. This bypasses the import UI refresh. The warm view was missing seeded IDs. Keep that observation separate from a boot with existing records.
- [Cold start with stored data](https://github.com/peanutsdx53-lgtm/run-app/actions/runs/49419443765) confirmed one manual and three GPS IDs on the same date and distance. Both English jobs failed on the original score qualifier for zero and six. Japanese passed. Missing values stayed distinct, with later reports stored separately.
- Functional constraint: a self-report must remain identifiable as such. The original, later response, time interpretation, reference calculation and stored text must retain their meanings. Screen decision: pass the existing editor language to the original-value formatter for the GPS score suffix only. No blanket text replacement. Keep explicit zero and the existing unanswered path. Keep GPS capture disabled.
- RC12 changes only ui/annotationEditor.js, ui/annotationEditorCore.js, index.html and sw.js. The two shell changes select the release and preserve prior aliases. [Initial build check](https://github.com/peanutsdx53-lgtm/run-app/actions/runs/49419910670) mistakenly required a clean committed HEAD for a staged tree with no commit. The corrected build checks the full staged tree, unstaged changes and untracked files.
- [RC12 measured impact](https://github.com/peanutsdx53-lgtm/run-app/actions/runs/49420031194) at af2812f3b9c50cafe1a7eb92a81136797699e990: 5/5 jobs, identical tree across jobs. Both engines in ja-light and en-dark, 17 checks per combination, plus 20 formatting and memo checks. Invalid empty and 11 rejected. Explicit later zero retained after restart without rewriting the original or other parents. Synthetic inputs in disposable profiles. No actual location sampled. 147 scripts, 376 literal dependencies, 233 cache resources and 2889 aliases. No structural error. Static word matches are leads only.
- Prior RC11 regression [run](https://github.com/peanutsdx53-lgtm/run-app/actions/runs/49418731487) has separate job results. Do not transfer its status to RC12. The matrix in rc12-regress.yml checks the fixed product again. Browser foreground probes log whether trusted signals arrived before using a fallback focus event. Only the former count as browser-generated events. Neither represents a real OS suspend/resume. No deployment or formal research acceptance.

|RC12 evidence|Artifact|Upload SHA-256|
|---|---:|---|
|rc12-gps-ja-light-chromium|16824350695|59fe3b1778ba51f848ba792c76935515d46f2a26be53df4bc457f66e5116b876|
|rc12-gps-scope|16824225607|21d2c2aaef38000040e0e0b3b0af9a8a42f9ed7aec1e41103995bbac335838cd|
|rc12-gps-en-dark-webkit|16823816059|4ab96363d2ff43ae9f2b58a7ee071e3fa4171af8f4c534b2f4f4a8b0efa72176|
|rc12-gps-en-dark-chromium|16823815961|dc8a25c10ef010706b7a68ed160b9cf883fae6916e5cf1f7295a2203fdaf9940|
|rc12-gps-ja-light-webkit|16822337328|08a665bc165acc20e0a7a8f70d0194cd96b0fcea49aec9236af93f49faa5b662|
