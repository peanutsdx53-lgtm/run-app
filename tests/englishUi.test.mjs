import test from 'node:test';
import assert from 'node:assert/strict';
import {ENGLISH_UI_TEXT,translateUiText} from '../ui/englishUi.js';
import {readFileSync} from 'node:fs';
import {LESSON_CONTENT} from '../ui/learningContent.js';
import {grade} from '../ui/learningContentView.js';
import {checkLesson,markup,lesson} from './learningCurrentContract.mjs';

test('English phrase table covers shared navigation and evidence with precise terminology',()=>{
 for(const [ja,en] of [
  ['ホーム','Home'],['記録','Record'],['結果','Results'],['履歴','History'],
  ['探究','Explore'],['設定','Settings'],
  ['文献の根拠と条件','Research Source & Conditions'],
  ['出所：GPSの保存記録','Source: Saved GPS Record'],
  ['未回答','Not answered'],['日々のコンディション','Daily Condition']
 ]){
  assert.equal(translateUiText(ja),en);
 }
 assert.ok(Object.keys(ENGLISH_UI_TEXT).length>=220,'documented preview coverage');
});

test('translation never guesses the meaning of variable data, times, IDs, or novel user text',()=>{
 for(const value of ['run-v1-0d6d1228-b3e5-4b42-b4e3-ad826fe134d9','2026-11-11','私の日本語メモ','ROF-J: 0','6.00 km / 33分','医学診断を確定する']){
  assert.equal(translateUiText(value),value);
 }
 assert.equal(translateUiText('  記録  '),'  Record  ');
 assert.equal(translateUiText(''),'');
 const rowDate='2026年9月15日';
 const dateElement=(stored,owned=true,user=false)=>({matches:s=>owned&&s==='.hx-entry-month',closest:s=>s==='[data-user-authored]'?(user?{}:null):s==='.entry'?{querySelector:()=>({getAttribute:()=>stored})}:null});
 assert.equal(translateUiText('条件を解除する'),'Clear Filters');
 assert.equal(translateUiText('全期間の記録を見る'),'View Records Across All Dates');
 const jumpElement=month=>({matches:s=>s==='button[data-jump-month]',closest:()=>null,getAttribute:()=>month});
 assert.equal(translateUiText('2026年11月の記録を見る',{element:jumpElement('2026-11')}),'View Records in November 2026');
 assert.equal(translateUiText('2026年11月の記録を見る',{element:jumpElement('2026-10')}),'2026年11月の記録を見る');
 assert.equal(translateUiText(rowDate,{element:dateElement('2026-09-15')}),'September 15, 2026');
 assert.equal(translateUiText(rowDate,{element:dateElement('2026-09-16')}),rowDate);
 assert.equal(translateUiText(rowDate,{element:dateElement('2026-09-15',false)}),rowDate);
 assert.equal(translateUiText(rowDate,{element:dateElement('2026-09-15',true,true)}),rowDate);
 assert.equal(translateUiText('条件を解除する',{element:dateElement('2026-09-15',true,true)}),'条件を解除する');
});


test('S09 T06: brief English reference heading preserves both applicability and limits',()=>{
 const label=translateUiText('文献参考値の条件と限界');
 assert.equal(label,'Reference Scope & Limits');
 const html=readFileSync(new URL('../ui/englishResultCopy.js',import.meta.url),'utf8');
 assert.ok(html.includes('"文献参考値の条件と限界": "Reference Scope & Limits"'));
 assert.match(translateUiText('この色は各部位自身の文献基準100との差を示し、危険度や部位間の順位ではありません。個人の身体負荷を直接測定した値ではありません。'),/not directly measure/);
});

test('language selection does not mutate canonical model or legal document source',()=>{
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
 const ui=read('ui/englishUi.js'),app=read('app.js'),settings=read('ui/settingsExperience.js');
 assert.match(ui,/const SKIP=.*\[data-legal-backdrop\]/,'do not translate legal bodies');
 assert.match(app,/settingsExperience.saveDisplay\(onboardStorage,updated,settingsUi.displaySnapshot\)/);
 assert.match(settings,/data-settings-language="en"/);
 assert.match(settings,/data-settings-language="en"[^>]*>English<\/button>/);
 assert.doesNotMatch(ui,/fetch\(|XMLHttpRequest|localStorage\.setItem|indexedDB\.open/);
 assert.match(read('ui/firstUseExperience.js'),/data-legal-japanese-original/,'the Japanese original has its own language-marked block');
});

test('extended English copy preserves scientific and consent limits across four UI areas',()=>{
 const pairs=[
  ['日付・距離・時間・活動種目を入力します。追加情報は任意です。入力後に内容を確認して保存します。','Enter a date'],
  ['保存した走行情報を現在の同一モデルで再計算した参考値です。記録当時の結果を再現したものではありません。','do not reproduce'],
  ['未回答は「—」で、0と区別します。','valid response of 0'],
  ['この色は各部位自身の文献基準100との差を示し、危険度や部位間の順位ではありません。個人の身体負荷を直接測定した値ではありません。','do not directly measure'],
  ['位置・速度・フラッグを含みます。初期OFFで、本人が選んだ場合だけ保存します。','Off by default'],
  ['学びの内容は一般的な知識です。あなたの身体や調子の原因を自動的に判定しているわけではありません。','general information'],
  ['保存記録を確認できません。記録がないと決めつけず、未保存の入力も表示しません。','does not assume'],
  ['位置情報へのアクセスはGPS測定を利用する際に端末が確認します。権限は端末・ブラウザ側で変更できます。この設定画面では位置情報の許可を変更できません。','not on this page']
 ];
 for(const [source,meaning] of pairs)assert.ok(translateUiText(source).includes(meaning),source);
 assert.ok(Object.keys(ENGLISH_UI_TEXT).length>=550,'expanded English coverage must not regress');
});

test('English UI is an explicit reviewed dictionary with offline assets and no legal-body translation',()=>{
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
 const sw=read('sw.js');
 const assets=JSON.parse(sw.match(/const ASSETS=(\[[^\n]*\]);/)[1]);
 for(const path of ['englishUi.js','englishRecordHistoryCopy.js','englishResultCopy.js','englishGpsExplorationCopy.js','englishSettingsCopy.js','englishGuideCopy.js']){
  assert.ok(assets.includes('./ui/'+path),'offline copy unavailable: '+path);
 }
 const english=read('ui/englishUi.js');
 assert.match(english,/element\.matches\('input,textarea'\)/,'input values must not be translated');
 assert.match(english,/element\.closest\('\[data-legal-backdrop\],\.fu-doc-scroll'\)/);
 assert.doesNotMatch(english,/\.value\s*=|localStorage\.setItem|indexedDB\.open/);
});

test('first-use guide has exact English coverage without altering Japanese legal consent',()=>{
 const pairs=[
  ['運動の記録と日々の体調を保存し、運動の経過を確認できます。','daily-condition records'],
  ['記録・主観・文献参考値の意味と限界を区別して確かめます。','separately'],
  ['初回の利用規約・プライバシー確認は日本語です。英語プレビューは利用開始後の設定で選択できます。','Official Terms and Privacy confirmation']
 ];
 for(const [ja,en] of pairs)assert.ok(translateUiText(ja).includes(en),'missing or unsafe translation: '+ja);
 const original=readFileSync(new URL('../ui/firstUseExperience.js',import.meta.url),'utf8');
 assert.match(original,/data-onboard-legal-step lang=/);
 assert.match(original,/renderLegalDocumentModal/);
 assert.doesNotMatch(readFileSync(new URL('../ui/englishUi.js',import.meta.url),'utf8'),/element\.closest\('\[data-legal-backdrop\],\.fu-doc-scroll,\[data-onboard-legal-step\]'\)/);
});

test('English current quiz prompts, choice reasons, source and missingness are explicitly bilingual',()=>{
 for(const x of LESSON_CONTENT){checkLesson(x.id);for(const key of ['practice','review']){const q=x[key];assert.doesNotMatch(q.prompt[1],/[ぁ-ゟァ-ヿ一-龯]/);for(const v of [...q.choices,...q.reasons]){assert.ok(v[1].trim());assert.doesNotMatch(v[1],/[ぁ-ゟァ-ヿ一-龯]/);}}}
 assert.match(markup('record-origin-missing','en'),/response of 0 is valid; unanswered means no value, read failure means the state is unknown/);
});

test('unreviewed English legal translation retains all Japanese articles and user consent',async()=>{
 const m=await import('../ui/englishLegalDocuments.js');
 assert.equal(m.ENGLISH_LEGAL_REVIEW_STATUS,'DRAFT_UNREVIEWED');
 assert.equal(m.englishLegalParity(),true);
 assert.doesNotMatch(m.englishLegalDocumentMarkup('terms'),/authoritative version|Unofficial English reference translation|legal review pending/);
 assert.match(m.englishLegalDocumentMarkup('privacy'),/Article 17 \(Inquiries\)/);
});

test('current lessons use direct bilingual questions and no legacy translated pagination or checklist',()=>{
 for(const x of LESSON_CONTENT)for(const lang of ['ja','en']){
  const html=markup(x.id,lang);assert.equal((html.match(/data-quiz="(?:practice|review)"/g)||[]).length,2);
  assert.doesNotMatch(html,/data-lr-progress|data-lr-quiz|lr-quiz-pages|data-lc-progress/);
 }
 assert.doesNotMatch(readFileSync(new URL('../ui/englishUi.js',import.meta.url),'utf8'),/translateLessonComposite|\.lr-root/);
});

test('English DELETE confirmation never weakens the destructive-action double check',async()=>{
 const {renderDataDelete,makeDataUi}=await import('../ui/dataManagementUi.js');
 const empty=makeDataUi();
 const en=renderDataDelete(empty,'en'),ja=renderDataDelete(empty,'ja');
 assert.match(en,/<label class="dm-confirm">Enter DELETE/);
 assert.match(en,/data-dm-delete-word maxlength="6"/);
 assert.match(en,/data-dm-delete-confirm[^>]*disabled/);
 assert.match(ja,/data-dm-delete-word maxlength="2"/);
 assert.match(ja,/placeholder="削除"/);
 const enabled=renderDataDelete({...empty,deleteAgreed:true,deleteWord:'DELETE'},'en');
 assert.doesNotMatch(enabled,/data-dm-delete-confirm[^>]*disabled/);
 const wrong=renderDataDelete({...empty,deleteAgreed:true,deleteWord:'削除'},'en');
 assert.match(wrong,/data-dm-delete-confirm[^>]*disabled/);
});

test('English learning catalogue directly renders all 21 titles and leaves other shared labels unchanged',()=>{
 const html=markup(null,'en');assert.equal((html.match(/data-lc-open=/g)||[]).length,21);
 for(const x of LESSON_CONTENT)assert.ok(html.includes(x.title[1].replaceAll('&','&amp;')),x.id);
 assert.doesNotMatch(html,/学習済みとして記録|Marked as Studied|data-lr-progress/);
 assert.equal(translateUiText('起床時の調子'),'Waking Condition');
 assert.equal(translateUiText('直近7日の入力'),'Days Logged');
 assert.equal(translateUiText('私が書いたメモ'),'私が書いたメモ','a novel user note is not translatable interface copy');
});

test('Home edit auto-save has a complete English sentence and exit action',()=>{
 const copy='ハンドルを長押しして移動できます。上下ボタン・表示・サイズ変更も使えます。操作するとすぐに保存されます。';
 assert.equal(translateUiText(copy),'Long-press a handle to rearrange cards, or use Up/Down, show/hide and width controls. Each change is saved immediately.');
 assert.equal(translateUiText('編集を終了'),'Finish Editing');
 const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
 assert.ok(app.includes(copy));
 assert.doesNotMatch(app,/data-home-save|data-home-cancel/,'obsolete manual-save controls must not reappear');
});

test('merged English dictionary preserves effective translations without redundant earlier entries',()=>{
 const pairs=[
  ['探究','Explore'],
  ['日々のコンディション','Daily Condition'],
  ['プロフィール','Profile'],
  ['平均速度','Average Speed'],
  ['記録する','Record Activity'],
  ['結果を開く','Open Results'],
  ['保存済みの履歴を見る','View Saved History'],
  ['結果を見る','View Results']
 ];
 const ui=readFileSync(new URL('../ui/englishUi.js',import.meta.url),'utf8');
 const explicit=ui.split(' ...ENGLISH_RECORD_HISTORY_COPY')[0];
 for(const [source,english] of pairs){
  assert.equal(ENGLISH_UI_TEXT[source],english,'dictionary must preserve active translation');
  assert.equal(translateUiText(source),english,'visible translation must remain unchanged');
  assert.equal(explicit.split('\n').some(line=>line.trim().startsWith(JSON.stringify(source)+':')),false,
   'identical earlier override should not return: '+source);
 }
});

test('earlier shell dictionary contains no keys already defined in later final UI dictionaries',()=>{
 const source=readFileSync(new URL('../ui/englishUi.js',import.meta.url),'utf8');
 const original=source.split(' ...ENGLISH_RECORD_HISTORY_COPY')[0];
 const early=new Set([...original.matchAll(/^\s*"([^"]+)"\s*:\s*"/gm)].map(m=>m[1]));
 const laterFiles=[
  'englishFinalAppShell.js','englishFinalOnboarding.js','englishFinalRecording.js',
  'englishFinalConditions.js','englishFinalHomeData.js','englishFinalBackup.js',
  'englishFinalAnnotation.js','englishFinalGps.js','englishFinalInquiry.js'
 ];
 for(const name of laterFiles){
  const later=readFileSync(new URL('../ui/'+name,import.meta.url),'utf8');
  for(const match of later.matchAll(/^\s*"([^"]+)"\s*:\s*"/gm))
   assert.equal(early.has(match[1]),false,'redundant earlier UI translation: '+match[1]+' in '+name);
 }
 for(const [ja,en] of [
  ['距離・時間・ペース','Distance, Duration and Pace'],
  ['記録内容の確認','Review Activity Record'],
  ['保存済みの履歴を見る','View Saved History'],
  ['記録する','Record Activity']
 ])assert.equal(translateUiText(ja),en,'final translation remains unchanged: '+ja);
});

test('an unavailable Learning route has useful Japanese and English guidance',()=>{
 const integration=readFileSync(new URL('../ui/inquiryIntegration.js',import.meta.url),'utf8');
 assert.match(integration,/p\.has\('lesson'\)&&!id/);
 assert.match(integration,/指定された教材は利用できません。一覧から選んでください。/);
 assert.match(integration,/The requested lesson is unavailable. Choose a lesson from the list./);
 for(const lang of ['ja','en'])assert.equal(markup('unavailable-lesson',lang),markup(null,lang));
});

test('S09 comparison retains English labels and translates only activity-type display composites',()=>{
 for(const [ja,en] of [
  ['比較相手','Comparison Record'],['選択中','Current Record'],
  ['参考値の差','Reference Value Difference'],['ポイント','points'],
  ['ランニング','Running'],['ジョギング','Jogging'],['ウォーキング','Walking']
 ]) assert.equal(translateUiText(ja),en,ja);
 const option={closest:selector=>selector==='.rv4-history'?{}:null,
  matches:selector=>selector==='select[data-compare-select] option'};
 const summary={closest:selector=>selector==='.rv4-history'?{}:null,
  matches:selector=>selector==='.rv4-compare-summary span'};
 assert.equal(translateUiText('2026-11-20 ・ 5.00 km ・ ランニング',{element:option}),
  '2026-11-20 · 5.00 km · Running');
 assert.equal(translateUiText('2026-11-20 ・ 5.00 km ・ ジョギング ・ 同条件2/3（活動種別が異なる）',{element:option}),
  '2026-11-20 · 5.00 km · Jogging · Same-Condition Record 2/3 (Different Activity Type)');
 assert.equal(translateUiText('5.00 km ・ ウォーキング',{element:summary}),'5.00 km · Walking');
 // Composite translation is tightly scoped to comparison UI elements.
 assert.equal(translateUiText('5.00 km ・ ランニング'),'5.00 km ・ ランニング');
 const userText={closest:selector=>selector==='[data-user-authored]'?{}:null,
  matches:selector=>selector==='.rv4-compare-summary span'};
 assert.equal(translateUiText('5.00 km ・ ランニング',{element:userText}),
  '5.00 km ・ ランニング','user-authored text must be immutable');
});

test('S09 English comparison covers numeric cells, dated headers, note fallbacks and scientific limitations',()=>{
 const context=selector=>({element:{matches:pattern=>pattern===selector,
  closest:query=>query==='.rv4-history'?{}:null}});
 const th=context('.rv4-comparison-table th'),td=context('.rv4-comparison-table td,.rv4-compare-card span');
 const method=context('.rv4-region-compare-method p'),question=context('.rv4-question-continuation > p');
 assert.equal(translateUiText('比較相手 2026-11-20',th),'Comparison Record 2026-11-20');
 assert.equal(translateUiText('選択中 2026-11-21',th),'Current Record 2026-11-21');
 for(const [input,expected] of [['28.0 分','28.0 min'],['5:36 分/km','5:36 min/km'],['+7.4 点','+7.4 points']])
  assert.equal(translateUiText(input,td),expected);
 assert.equal(translateUiText('2026-11-20の記録に残した問いです。自動では転記しません。',question),
  'This question was saved with the 2026-11-20 record. It is not copied automatically.');
 const source=readFileSync(new URL('../ui/runReflection.js',import.meta.url),'utf8');
 const region=readFileSync(new URL('../ui/regionReferenceComparison.js',import.meta.url),'utf8');
 const caution=source.match(/uncertainty:'([^']+)'/)[1],note=region.match(/note:'([^']+)'/)[1];
 assert.match(translateUiText(caution),/does not infer within-record/);
 const intro='保存した走行情報を現在の同一モデルで再計算した参考値です。記録当時の結果を再現したものではありません。';
 assert.match(translateUiText(intro+note,method),/injury risk/);
 assert.equal(translateUiText('メモなし'),'No Notes');
 const ui=readFileSync(new URL('../ui/englishUi.js',import.meta.url),'utf8');
 const result=readFileSync(new URL('../ui/resultExperience.js',import.meta.url),'utf8');
 assert.ok(!ui.includes('.rv4-comparison-memos, .rv4-note p'));
 assert.match(result,/comparison\.other\.memo\?' data-user-authored'/);
 assert.match(result,/comparison\.current\.memo\?' data-user-authored'/);
});

test('S09 T10: selected reference region is singular in English, without changing plural conditions or saved notes',()=>{
 const selected={matches:selector=>selector==='.rv4-reading > small',
  closest:selector=>selector==='.rv4-body'?{}:null};
 assert.equal(translateUiText('選択中の部位',{element:selected}),'Selected Region');
 assert.equal(translateUiText('  選択中の部位  ',{element:selected}),'  Selected Region  ');
 assert.equal(translateUiText('選択中の部位'),'Selected Regions',
  'the multi-region conditions label must keep its plural dictionary entry');
 const other={matches:()=>false,closest:()=>null};
 assert.equal(translateUiText('選択中の部位',{element:other}),'Selected Regions');
 const authored={matches:selector=>selector==='.rv4-reading > small',
  closest:selector=>selector==='[data-user-authored]'||selector==='.rv4-body'?{}:null};
 assert.equal(translateUiText('選択中の部位',{element:authored}),'選択中の部位',
  'a personally written note may contain the same words without being translated');
});


test('History search help is bilingual and Manual abbreviation is limited to its filter',()=>{
 assert.equal(translateUiText('検索期間'),'Search Period');
 assert.equal(translateUiText('検索条件の説明'),'Search Filter Help');
 assert.match(translateUiText('全期間を選んでも、月間集計は表示中の月のみです。'),/monthly summary/);
 const element={matches:selector=>selector==='.hx-source-controls button[data-record-source="MANUAL"]'};
 assert.equal(translateUiText('手入力',{element}),'Manual');
 assert.equal(translateUiText('手入力'),'Manual Entry');
});


test('History advanced disclosure labels are translated without altering user data',()=>{
 assert.equal(translateUiText('詳細な絞り込み'),'More Filters');
 assert.equal(translateUiText('有効な絞り込み'),'Active Filters');
 assert.equal(translateUiText('検索期間'),'Search Period');
 assert.equal(translateUiText('手入力'),'Manual Entry');
});


test('Profile Optional heading and description are bilingual and concise',()=>{
 assert.equal(translateUiText('任意'),'Optional');
 assert.equal(translateUiText('身長・体重・走る目的など'),'Height, Weight, Goals, and More');
});

test('Course-only short labels do not change research or accessible full terms',()=>{
 const grade={matches:s=>s==='.rv-course [data-rv-grade]'};
 const mode={matches:s=>s==='.rv-course [data-rv-surface-mode]'};
 const tile={matches:s=>s==='.rv-course .rv-surface-tile span:first-child'};
 assert.equal(translateUiText('割合',{element:grade}),'By %');
 assert.equal(translateUiText('1種類',{element:mode}),'Single');
 assert.equal(translateUiText('複数・割合',{element:mode}),'Mixed %');
 assert.equal(translateUiText('陸上トラック',{element:tile}),'Running Track');
 assert.equal(translateUiText('締まった土道',{element:tile}),'Packed Dirt');
 assert.equal(translateUiText('割合'),'Percentage');
 assert.equal(translateUiText('複数・割合'),'Multiple Surfaces by Proportion');
 assert.equal(translateUiText('締まった土道'),'Compacted Dirt');
});


test('Course shortened text has descriptive aria labels and English percentage editor copy',()=>{
 const a={matches:sel=>sel==='.rv-course [data-rv-grade],.rv-course [data-rv-surface-mode]'};
 const n={matches:sel=>sel==='.rv-course [data-rv-slope-number],.rv-course [data-rv-surface-value]'};
 const strong={matches:sel=>sel==='.rv-course .rv-fine-top > strong'};
 assert.equal(translateUiText('上り・下りの距離割合を設定',{element:a,attribute:'aria-label'}),'Set Uphill and Downhill Distance Shares');
 assert.equal(translateUiText('複数路面の距離割合を設定',{element:a,attribute:'aria-label'}),'Set Distance Shares for Multiple Surfaces');
 assert.equal(translateUiText('未入力',{element:n,attribute:'placeholder'}),'—');
 assert.equal(translateUiText('未入力'),'Not Entered');
 assert.equal(translateUiText('上りを調整',{element:strong}),'Adjust Uphill');
 assert.equal(translateUiText('締まった土道を調整',{element:strong}),'Adjust Compacted Dirt');
});


test('UX12 generated history date accessible names preserve the exact activity or rest date',()=>{
 const element=(iso,{authored=false,match=true}={})=>({
  matches:selector=>match&&selector==='time.datebox[datetime]',
  closest:selector=>authored&&selector==='[data-user-authored]'?{}:null,
  getAttribute:name=>name==='datetime'?iso:null
 });
 for(const [ja,iso,en] of [
  ['走行日：2026年11月11日','2026-11-11','Activity Date: 2026-11-11'],
  ['休養日：2026年1月2日','2026-01-02','Rest Day Date: 2026-01-02'],
  ['走行日：2024年2月29日','2024-02-29','Activity Date: 2024-02-29']
 ]){
  const context={element:element(iso),attribute:'aria-label'};
  assert.equal(translateUiText(ja,context),en);
  assert.equal(translateUiText(' '+ja+' ',context),' '+en+' ');
  assert.equal(translateUiText(en,context),en);
  assert.equal(translateUiText(ja,{...context,element:element('2026-01-01')}),ja,'mismatched dates not reinterpreted');
  assert.equal(translateUiText(ja,{...context,element:element(iso,{authored:true})}),ja,'user text untouched');
  assert.equal(translateUiText(ja,{...context,element:element(iso,{match:false})}),ja,'unrelated element untouched');
  assert.equal(translateUiText(ja,{...context,attribute:'title'}),ja,'unrelated attribute untouched');
 }
 assert.equal(translateUiText('走行日：日付未取得',{element:element(''),attribute:'aria-label'}),'走行日：日付未取得');
});

test('history calendar labels use the selected system date and preserve unrelated or authored copy',()=>{
 const element=(selector,day='15',authored=false)=>({
  matches:s=>s.split(',').includes(selector),
  closest:s=>authored&&s==='[data-user-authored]'?{}:null,
  getRootNode:()=>({querySelector:()=>day===null?null:{getAttribute:()=>day}})
 });
 for(const [selector,ja,en] of [
  ['.calendar-footer > span','15日を選択中','Day 15 selected'],
  ['.results-counter > span > strong','15日の記録','Records for Day 15']
 ]){
  const ctx={element:element(selector)};
  assert.equal(translateUiText(ja,ctx),en);
  assert.equal(translateUiText(en,ctx),en);
  assert.equal(translateUiText(ja,{element:element(selector,'16')}),ja);
  assert.equal(translateUiText(ja,{element:element(selector,null)}),ja);
  assert.equal(translateUiText(ja,{element:element(selector,'15',true)}),ja);
  assert.equal(translateUiText(ja,{element:element('.entry-title')}),ja);
  assert.equal(translateUiText(ja,{...ctx,attribute:'title'}),ja);
 }
 assert.equal(translateUiText('解除',{element:element('.calendar-footer button[data-clear-day]')}),'Clear Date');
 assert.equal(translateUiText('解除',{element:element('.calendar-footer button[data-clear-day]','15',true)}),'解除');
 assert.equal(translateUiText('解除',{element:element('.entry-title')}),'解除');
});

test('linked-note presentation translates without exposing machine terminology',()=>{
 for(const [ja,en] of [
 ['以前の文章を保持し、本人の言葉だけを修正します。元の走行との関連は変更しません。','Previous text is kept. Editing your note does not change its link to the original activity.'],
 ['関連する走行記録：','Linked activity:'],
 ['関連する走行記録あり','Linked to an activity'],
 ['関連する走行記録を確認できません','The linked activity could not be verified'],
 ['走行記録に関連づけていないメモ','Note not linked to an activity']
 ])assert.equal(translateUiText(ja),en);
});

test('cleaned dictionaries contain only definitions not superseded by later exact-copy dictionaries',async()=>{
 const source=readFileSync(new URL('../ui/englishUi.js',import.meta.url),'utf8');
 const imports=new Map();
 for(const m of source.matchAll(/import \{([^}]+)\} from '\.\/([^'?]+)(?:\?[^']*)?';/g)){
  for(const name of m[1].split(',').map(s=>s.trim()))if(name.startsWith('ENGLISH_'))imports.set(name,m[2]);
 }
 const order=[...source.matchAll(/^\s*\.\.\.(ENGLISH_\w+)/gm)].map(m=>m[1]);
 for(const current of order.slice(0,-1)){
 const index=order.indexOf(current);
 assert.ok(index>=0&&index<order.length-1);
 const target=(await import(new URL('../ui/'+imports.get(current),import.meta.url)))[current];
 const later=new Set();
 for(const name of order.slice(index+1)){
  assert.ok(imports.has(name),name);
  const dict=(await import(new URL('../ui/'+imports.get(name),import.meta.url)))[name];
  for(const key of Object.keys(dict))later.add(key);
 }
 assert.deepEqual(Object.keys(target).filter(key=>later.has(key)),[],'do not restore overwritten phrases: '+current);
 for(const [key,value] of Object.entries(target))assert.equal(ENGLISH_UI_TEXT[key],value,key);
 }
 const allKeys=new Set();
 for(const name of order){
  const dict=(await import(new URL('../ui/'+imports.get(name),import.meta.url)))[name];
  for(const key of Object.keys(dict))allKeys.add(key);
 }
 const inline=source.slice(source.indexOf('export const ENGLISH_UI_TEXT=Object.freeze({'),source.indexOf(' ...'+order[0]));
 for(const m of inline.matchAll(/^\s*("(?:[^"\\]|\\.)*")\s*:/gm))assert.ok(!allKeys.has(JSON.parse(m[1])),'do not restore shadowed inline phrase '+m[1]);
});


test('daily-condition English copy preserves source, date, user notes and input values',()=>{
 const element={closest:s=>s==='.hx-condition-dialog'?{}:null,matches:s=>s==='option'};
 const ctx={element};
 for(const [ja,en] of [['就寝','Bedtime'],['☀ 起床','☀ Wake-up'],['就寝時刻','Bedtime'],['起床時刻','Wake-up time'],['睡眠時間（時間）','Sleep duration (hours)'],['良い','Good'],['ふつう','Normal'],['7時間30分','7 h 30 min'],['起床 06:30','Wake-up 06:30']])assert.equal(translateUiText(ja,ctx),en);
 assert.equal(translateUiText('2026-11-28 就床 7時間30分',{element,attribute:'aria-label'}),'2026-11-28 Time in bed 7 h 30 min');
 assert.equal(translateUiText('2026-11-28 睡眠 7時間30分',{element,attribute:'aria-label'}),'2026-11-28 Sleep 7 h 30 min');
 assert.equal(translateUiText('2026-11-28 未入力',{element,attribute:'aria-label'}),'2026-11-28 Not entered');
 const confirmation='選択した2026-11-28の生活記録だけを削除します。関連する気づきや問いは他の保存先に残りますが、元の記録がない旨を表示します。';
 assert.match(translateUiText(confirmation,ctx),/Only the selected daily record for 2026-11-28.*Related observations and questions remain.*original record is missing/);
 assert.equal(translateUiText(confirmation),confirmation);
 assert.equal(translateUiText('7時間30分'),'7時間30分');
 assert.equal(translateUiText('就寝',{element:{closest:q=>q==='[data-user-authored]'?{}:null}}),'就寝');
 assert.equal(translateUiText('良い'), '良い');
});


test('pace quiz preserves unanswered state and supplies an English reason for every choice',()=>{
 const x=lesson('pace-basics');const html=markup(x.id,'en');
 for(const key of ['practice','review']){const q=x[key];
  for(const v of [null,undefined,'',' ','-1','3','1.5',false,NaN,-1,q.choices.length])assert.equal(grade(q,v),null);
  for(let i=0;i<q.choices.length;i++){const r=grade(q,i);assert.equal(r.correct,i===q.correct);assert.equal(r.reason[1],q.reasons[i][1]);assert.doesNotMatch(r.reason[1],/[ぁ-ゟァ-ヿ一-龯]/);assert.doesNotMatch(r.reason[1],/^(Correct\. |Review the reason\. )/);}
  assert.ok(html.includes(`data-feedback="${key}" role="status" hidden`));
 }
});


test('history month scope is the displayed month and singular counts are precise without translating authored text',()=>{
 const ctx=(selector,authored=false,day='15',attribute=null)=>({attribute,element:{matches:s=>s===selector,closest:s=>s==='[data-user-authored]'&&authored?{}:null,getAttribute:k=>k==='data-day'?day:null}});
 const cases=[
  ['この月','.hx-scope button[data-history-scope="month"]','Displayed Month'],
  ['この月を表示','.hx-active-conditions > span','Displayed Month'],
  ['この月の記録を検索中','.hx-scope-hint','Searching the Displayed Month'],
  ['この月の記録','.results-counter > span > strong','Records in Displayed Month'],
  ['この月の記録はありません','.timeline .empty > strong','No Records in Displayed Month'],
  ['0件','.results-counter > span:last-child','0 Records'],['1件','.results-counter > span:last-child','1 Record'],['2件','.results-counter > span:last-child','2 Records']
 ];
 for(const [ja,selector,en] of cases){assert.equal(translateUiText(ja,ctx(selector)),en);assert.equal(translateUiText(ja,ctx(selector,true)),ja);}
 assert.equal(translateUiText('15日、1件',ctx('.calendar-panel [data-day]',false,'15','aria-label')),'Day 15, 1 record');
 assert.equal(translateUiText('15日、2件',ctx('.calendar-panel [data-day]',false,'15','aria-label')),'Day 15, 2 records');
 assert.equal(translateUiText('15日、1件',ctx('.calendar-panel [data-day]',true,'15','aria-label')),'15日、1件');
});
