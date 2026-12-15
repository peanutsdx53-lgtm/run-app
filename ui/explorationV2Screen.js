// Screen controller for the approved 22-article experience. Host owns canonical reads,
// existing header/help, route lifecycle, trusted figure renderer and supplementary lessons.
import {EXPLORATION_V2 as data} from './explorationV2Data.js';
import {articleByTopic,findArticles,renderArticle,renderSupplement,photoCredits,parseCurrentTopic} from './explorationV2Model.js';
import {normalizeRecordRef,parseLegacyOrTypedLink,encodeTypedRecordQuery,resolveRecord} from './recordRef.js';
import {createRunFileSession} from './runFileDraft.js';
import {createRunFilePersistence} from './runFilePersistence.js';
import {mountRunFileV2Editor} from './runFileV2View.js';
import {activityDuration,averagePaceSeconds,paceClock} from './activityDisplay.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=x=>x==='en'?'en':'ja';
const same=(a,b)=>a?.sourceType===b?.sourceType&&a?.recordId===b?.recordId;
export function explorationV2Href(ref=null,topicId=null){const p=new URLSearchParams();if(ref){const n=normalizeRecordRef(ref);if(!n.ok)throw new TypeError('Invalid record');for(const [k,v] of new URLSearchParams(encodeTypedRecordQuery(n.value)))p.set(k,v);}if(topicId!==null){if(!articleByTopic(topicId))throw new TypeError('Unknown article');p.set('article',topicId);}return '#/exploration-tree'+(p.size?'?'+p:'');}
export function parseExplorationV2Route(hash){if(typeof hash!=='string')return {ok:false};const r=parseLegacyOrTypedLink(hash,'exploration');const a=parseCurrentTopic(new URLSearchParams(hash.split('?')[1]||''));return r.ok&&a.ok?{ok:true,ref:r.value,topicId:a.topicId}:{ok:false};}
export function createExplorationV2Screen({resolve=resolveRecord,persistence,session=createRunFileSession({resolve,commit:createRunFilePersistence(persistence)}),readRuns,readNotes,changeNote,relatedFor=()=>[],isArticleOpened=()=>false,onArticleOpened,figureForPart=()=>'',thumbnailFor=()=>'',entryCredits=[],lessonLabels={},mountSupplement,bindFigures,onSelection,language=()=> 'ja',formatRun}={}){
 let host=null,ref=null,record=null,screen='index',topic=null,editor=null,disposed=true,serial=0,group='',query='',relatedOnly=false,indexPosition=null,articlePosition=null,notes=[],notice='',selectionDialog=null,disposeSupplement=null,articleOrigin=null,editorFromArticle=false,runfilePanel=false,mountEpoch=0,selecting=false,noteSaved=false,disposeFieldRail=null;
 // Only the immediately adjacent, verified round trip may restore presentation state.
 // No note text or record data is persisted here.
 let returnState=null,guideArticleChosen=false,guideNotes=new Set();
 function onRoute(hash){
  const saved=returnState;if(!saved)return;
  if(saved.phase==='leaving'&&hash===saved.destination){saved.phase='away';return;}
  if(saved.phase==='away'&&(hash===saved.back||hash===saved.origin)){saved.phase='returning';return;}
  returnState=null;
 }
 const t=(j,e)=>lang(language())==='en'?e:j;
 const label=(r,x)=>formatRun?.(r,x,lang(language()))??`${x.date||''} · ${r.sourceType==='MANUAL'?t('手入力','Manual'):t('GPS記録','GPS')} · ${Number(x.distanceKm).toFixed(2)} km · ${r.sourceType==='MANUAL'?t('経過時間','Elapsed'):t('測定中','Active')} ${Math.floor((r.sourceType==='MANUAL'?x.durationSeconds:x.activeSeconds)/60)}:${String((r.sourceType==='MANUAL'?x.durationSeconds:x.activeSeconds)%60).padStart(2,'0')}`;
 // Use the same recorded duration and pace formatters as history. No identifier,
 // inferred activity, GPS route or location information is exposed.
 function runCard(r,x,{showYear=false,ordinal='',courseFirst=false}={}){
  const gps=r.sourceType==='GPS_V2',raw=gps?x.activity:x.draft?.runningFormat==='RUN_WALK'?'RUN_WALK':x.draft?.activityGait;
  const activity=({RUNNING:t('ランニング','Running'),JOGGING:t('ジョギング','Jogging'),WALK:t('ウォーキング','Walking'),RUN_WALK:t('走歩混在','Run/walk'),MIXED:t('走歩混在','Run/walk')})[raw]||t('活動種別不明','Unknown activity');
  const source=gps?t('GPS計測','GPS'):t('手入力','Manual'),seconds=gps?x.activeSeconds:x.durationSeconds;
  const [year,month,day]=String(x.date||'').split('-'),date=(showYear?year+'/':'')+Number(month)+'/'+Number(day);
  const course=!gps&&typeof x.courseName==='string'?x.courseName:'';
  const metric=(name,value,unit='')=>`<span class="xv2-run-metric"><small>${name}</small><span class="xv2-run-value"><b>${esc(value)}</b>${unit?'<em>'+unit+'</em>':''}</span></span>`;
  const details=`<span class="xv2-run-head"><time datetime="${esc(x.date)}" aria-label="${esc(x.date)}">${esc(date)}</time><span>${activity}</span><span class="xv2-run-source">${source}</span>${ordinal?'<small>'+esc(ordinal)+'</small>':''}</span>`;
  const title=`<span class="xv2-run-course" ${course?'data-user-authored':''}>${esc(course||t('走行記録','Run record'))}</span>`;
  return `<span class="xv2-run-card">${courseFirst?title+details:details+title}<span class="xv2-run-metrics">${metric(t('距離','Distance'),Number.isFinite(x.distanceKm)?x.distanceKm.toFixed(2):'—','km')}${metric(gps?t('測定中の時間','Active time'):t('経過時間','Elapsed'),activityDuration(seconds))}${metric(t('平均ペース','Avg pace'),paceClock(averagePaceSeconds(seconds,x.distanceKm)),'/km')}</span></span>`;
 }
 const otherYear=x=>String(x.date).slice(0,4)!==String(new Date().getFullYear());

 const closeDialog=()=>{if(selectionDialog){const d=selectionDialog;selectionDialog=null;d.close?.();d.remove();}};
 function focusPage(){const h=host?.querySelector('.xv2-screen h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
 function focusRunControl(){host?.querySelector('[data-xv2-select-run]')?.focus({preventScroll:true});}
 const focusTargets=()=>[...host.querySelectorAll('button,a[href],input,select,summary')];
 function capture(opener=document.activeElement){return {scroll:globalThis.scrollY||0,chipScroll:host.querySelector('.xv2-fields')?.scrollLeft||0,open:[...host.querySelectorAll('details')].map(e=>e.open),figureChoices:[...host.querySelectorAll('button[data-choice],button[data-demo]')].map(e=>e.getAttribute('aria-pressed')==='true'),focus:focusTargets().indexOf(opener)};}
 function restore(pos){if(!pos){globalThis.scrollTo?.(0,0);focusPage();return;}host.querySelectorAll('button[data-choice],button[data-demo]').forEach((e,i)=>{if(pos.figureChoices?.[i]&&e.getAttribute('aria-pressed')!=='true')e.click();});host.querySelectorAll('details').forEach((e,i)=>{e.open=pos.open[i]===true;});const fields=host.querySelector('.xv2-fields');if(fields)fields.scrollLeft=pos.chipScroll||0;const target=focusTargets()[pos.focus];if(target&&target.getClientRects().length)target.focus({preventScroll:true});else focusPage();globalThis.scrollTo?.(0,pos.scroll);}
 function cleanup(){disposeFieldRail?.();disposeFieldRail=null;globalThis.removeEventListener?.('scroll',updateReadingProgress);globalThis.removeEventListener?.('resize',updateReadingProgress);editor?.dispose();editor=null;closeDialog();disposeSupplement?.();disposeSupplement=null;}
 function updateReadingProgress(){const bar=host?.querySelector('[data-xv2-reading]'),article=host?.querySelector('.xv2-article');if(!bar||!article)return;const box=article.getBoundingClientRect(),height=globalThis.innerHeight||1,range=Math.max(1,box.height-height*.7);const v=Math.min(100,Math.max(0,Math.round((height*.3-box.top)/range*100)));bar.value=v;}
 function ready(){return !!ref&&!!record;}
 function related(){if(!ready())return [];try{return (relatedFor(ref,record)||[]).filter(x=>articleByTopic(x));}catch{return [];}}
 function relationMark(id){const seen=ready()&&isArticleOpened(ref,record,id);return `<span class="relation-mark" data-xv2-related-mark data-relation-state="${seen?'reviewed':'pending'}" role="img" aria-label="${seen?t('関連する記事・閲覧済み','Related article, opened'):t('関連する記事・未閲覧','Related article, not opened')}">${seen?'<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.8 10L8.7 13L14.4 6.8" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</span>`;}
 function itemMarkup(x){const a=articleByTopic(x.topicId),p=a.photo?.variants.find(v=>v.role==='thumb'||v.role==='entry')??a.photo?.variants[0],custom=thumbnailFor(x.topicId,lang(language())),image=custom||(p?`<img src="./${esc(p.path)}" alt="" width="${p.width}" height="${p.height}" loading="lazy" decoding="async">`:'');const kind=p||x.topicId==='distance-time-pace'?'photo':image?'illustration':'pending';return `<button type="button" class="xv2-item" data-field="${x.group}" data-xv2-topic="${esc(x.topicId)}"><span class="xv2-media" data-entry-kind="${kind}" aria-hidden="true">${image||`<span class="xv2-media-placeholder">${t('図解','Diagram')}</span>`}</span><span class="xv2-copy"><strong>${esc(x.title.replace(/([a-z])-(?=[a-z])/gi,'$1‑'))}</strong><small>${esc(x.question)}</small></span><span class="xv2-end">${x.recordRelated?relationMark(x.topicId):''}<span aria-hidden="true">›</span></span></button>`;}
 // Keep edge cues and the visible-fraction thumb synchronized with native scrolling.
 function fieldMotion(){return !document.documentElement.classList.contains('rl-reduce-motion')&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-contrast: more)').matches;}
 function bindFieldRail(){const wrap=host?.querySelector('[data-xv2-field-rail]'),rail=wrap?.querySelector('.xv2-fields'),controls=wrap?.querySelector('[data-xv2-field-controls]');if(!rail||!controls)return;
  const prev=controls.querySelector('[data-xv2-field-scroll="prev"]'),next=controls.querySelector('[data-xv2-field-scroll="next"]'),thumb=controls.querySelector('[data-xv2-field-thumb]');
  const update=()=>{if(!wrap.isConnected)return;const width=rail.clientWidth,total=rail.scrollWidth,max=Math.max(0,total-width),left=Math.max(0,Math.min(max,rail.scrollLeft)),overflow=max>2,morePrev=overflow&&left>2,moreNext=overflow&&left<max-2;
   const active=document.activeElement;wrap.toggleAttribute('data-more-prev',morePrev);wrap.toggleAttribute('data-more-next',moreNext);
   controls.hidden=!overflow;prev.toggleAttribute('data-unavailable',!morePrev);next.toggleAttribute('data-unavailable',!moreNext);
   prev.tabIndex=morePrev?0:-1;next.tabIndex=moreNext?0:-1;prev.setAttribute('aria-hidden',String(!morePrev));next.setAttribute('aria-hidden',String(!moreNext));
   thumb.style.width=(total?Math.min(100,width/total*100):100)+'%';thumb.style.left=(total?left/total*100:0)+'%';
   if((active===prev&&!morePrev)||(active===next&&!moreNext)){const target=morePrev?prev:moreNext?next:rail.querySelector('[aria-pressed="true"]');target?.focus({preventScroll:true});}
  };
  rail.addEventListener('scroll',update,{passive:true});globalThis.addEventListener('resize',update);const observer=typeof ResizeObserver==='function'?new ResizeObserver(update):null;observer?.observe(rail);for(const b of rail.children)observer?.observe(b);update();
  disposeFieldRail=()=>{rail.removeEventListener('scroll',update);globalThis.removeEventListener('resize',update);observer?.disconnect();};
 }
 function moveFieldRail(direction){const rail=host?.querySelector('.xv2-fields');if(!rail)return;const max=Math.max(0,rail.scrollWidth-rail.clientWidth),step=Math.max(44,rail.clientWidth*.72);rail.scrollTo({left:Math.max(0,Math.min(max,rail.scrollLeft+(direction==='prev'?-step:step))),behavior:fieldMotion()?'smooth':'auto'});}
 // Scroll the filter rail only, never the document. Avoid animation for reduced-motion.
 function revealField(animate=false,target=null){const rail=host?.querySelector('.xv2-fields'),selected=target||rail?.querySelector('button[data-xv2-field][aria-pressed="true"]');if(!rail||!selected)return;const r=rail.getBoundingClientRect(),b=selected.getBoundingClientRect(),pad=4;let delta=0;if(b.width>rail.clientWidth-pad*2||b.left<r.left+pad)delta=b.left-r.left-pad;else if(b.right>r.right-pad)delta=b.right-r.right+pad;if(Math.abs(delta)<1)return;rail.scrollTo({left:Math.max(0,Math.min(rail.scrollWidth-rail.clientWidth,rail.scrollLeft+delta)),behavior:animate&&fieldMotion()?'smooth':'auto'});}
 // Presentation only: keep active non-default filters readable even when their chips are off-screen.
 function updateFilterStatus(){const status=host?.querySelector('[data-xv2-filter-status]');if(!status)return;const terms=[];if(relatedOnly&&ready())terms.push(t('記録に関連','Related to run'));if(group&&Object.hasOwn(data.groups,group))terms.push(data.groups[group][lang(language())]);const label=terms.length?t('絞り込み中：','Active filters: ')+terms.join(t(' ＋ ',' + ')):'';if(status.textContent!==label)status.textContent=label;status.hidden=!terms.length;}
 function renderList(){if(!host||screen!=='index')return;const ids=related(),items=findArticles({language:language(),query,group:group||null,relatedOnly,relatedIds:ids});const list=host.querySelector('[data-xv2-list]');if(!list)return;for(const b of host.querySelectorAll('[data-xv2-field]'))b.setAttribute('aria-pressed',String(b.dataset.xv2Field===group));host.querySelector('[data-xv2-related-only]')?.setAttribute('aria-pressed',String(relatedOnly));updateFilterStatus();list.innerHTML=Object.keys(data.groups).map(g=>{const a=items.filter(x=>x.group===g);return a.length?`<section class="xv2-list-group" data-field="${g}"><h2>${esc(data.groups[g][lang(language())])}</h2><div class="xv2-rows">${a.map(itemMarkup).join('')}</div></section>`:'';}).join('')||`<p role="status">${t('この条件に該当する記事はありません。','No articles match these filters.')}</p>`;}
 function backButton(){return `<button class="xv2-back" type="button" data-xv2-back aria-label="${screen==='supplement'||(screen==='runfile'&&editorFromArticle)?t('記事に戻る','Return to Article'):t('記事一覧に戻る','Back to Article List')}"><svg class="atlas-back-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5 8 12 15 19" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;}
 function help(){return `<details class="rl-screen-help"><summary aria-label="${t('使い方','Help')}">？</summary><p>${t('検索や分野から気になる記事を選びます。走行を選ぶと関連する記事に印が付きます。「記録に関連」は選択した走行の関連記事に絞り込む条件で、分野や検索と併用できます。記事を開くとチェックに変わります。印は危険度や理解度ではありません。選んだ走行の記録ファイルでは走行記録とメモを確認できます。記事メモの作成は任意です。','Find topics by search or field. Selecting a run marks related articles. Related to run filters articles for the selected run and can be combined with a field or search. Opening an article changes its mark to a check. Marks do not indicate risk or understanding. The record file for the selected run shows its activity and notes. Adding a note to an article is optional.')}</p></details>`;}function top(title){return `<header class="xv2-top">${screen==='index'?'':backButton()}${screen==='article'||screen==='supplement'?`<span class="xv2-page-label">${esc(title)}</span>`:`<h1>${esc(title)}</h1>`}${help()}</header>`;}
 function context(){
  const heading=t('振り返る走行','Run to reflect on');
  if(!ready())return `<section class="xv2-context" aria-label="${heading}">
   <div class="xv2-context-copy"><strong>${heading}</strong>
    <div class="xv2-run-summary"><p>${t('未選択','No run selected')}</p></div>
    <small>${t('走行を選ぶと関連する記事に印が付きます。','Choose a run to mark related articles.')}</small>
   </div>
   <div class="xv2-context-actions"><button type="button" data-xv2-select-run>${t('走行を選ぶ','Choose run')}</button></div>
  </section>`;
  const resultHref='#/result?'+(ref.sourceType==='MANUAL'?'record=':'gps=')+encodeURIComponent(ref.recordId);
  return `<section class="xv2-context xv2-context-selected" aria-label="${heading}">
   <div class="xv2-context-header">
    <strong>${heading}</strong>
    <div class="xv2-context-selection">
     <button type="button" data-xv2-select-run aria-label="${t('振り返る走行を変更','Change selected run')}">${t('変更','Change')}</button>
     <button type="button" data-xv2-clear-run aria-label="${t('走行の選択を解除','Clear selected run')}">${t('解除','Clear')}</button>
    </div>
   </div>
   <div class="xv2-context-copy">
    <div class="xv2-run-summary">${runCard(ref,record,{showYear:otherYear(record),courseFirst:true})}</div>
    <div class="xv2-context-links">
     <a class="xv2-result-link" href="${resultHref}">${t('走行結果','Run results')}</a>
     <a class="xv2-result-link" data-xv2-record-file href="${resultHref}&amp;report=1&amp;from=explore">${t('記録ファイル','Record file')}</a>
    </div>
    <button type="button" data-xv2-runfile-list aria-expanded="${runfilePanel}">${t('記事メモ','Article Notes')}<span class="xv2-context-chevron" aria-hidden="true"></span></button>
   </div>
  </section>`;
 }
 function filters(){const fields=[['',t('すべて','All')],...Object.entries(data.groups).map(([k,v])=>[k,v[lang(language())]])];return `<section class="xv2-discover" aria-label="${t('記事を探す','Find articles')}"><div class="xv2-search-line"><label class="xv2-search"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input type="search" data-xv2-search aria-label="${t('記事を検索','Search articles')}" placeholder="${t('知りたいことを検索','Search topics')}" value="${esc(query)}"></label><button type="button" data-xv2-reset aria-label="${t('検索と絞り込みを解除','Clear search and filters')}">${t('解除','Reset')}</button></div><div class="xv2-field-rail" data-xv2-field-rail><div class="xv2-field-window"><div class="xv2-fields" id="xv2-fields" role="group" aria-label="${t('記事の絞り込み','Article filters')}">${fields.map(([k,v],i)=>`<button type="button" data-xv2-field="${k}" aria-pressed="${group===k}">${esc(v)}</button>`+(i===0&&ready()?`<button type="button" data-xv2-related-only aria-pressed="${relatedOnly}"><span class="relation-mark" aria-hidden="true" data-relation-state="pending"></span>${t('記録に関連','Related to run')}</button>`:'')).join('')}</div></div><div class="xv2-field-controls" data-xv2-field-controls hidden><button type="button" data-xv2-field-scroll="prev" data-unavailable tabindex="-1" aria-hidden="true" aria-controls="xv2-fields" aria-label="${t('前の分野を表示','Show previous fields')}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m14 6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="xv2-field-track" aria-hidden="true"><span data-xv2-field-thumb></span></div><button type="button" data-xv2-field-scroll="next" data-unavailable tabindex="-1" aria-hidden="true" aria-controls="xv2-fields" aria-label="${t('次の分野を表示','Show more fields')}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m10 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div></div><p class="xv2-filter-status" data-xv2-filter-status role="status" aria-atomic="true" hidden></p></section>`;}
 function runfilePanelMarkup(l){return ready()&&runfilePanel?`<section class="xv2-runfile-panel"><h2>${t('記事メモ','Article Notes')}</h2>`+`<p>${t("選択した走行について、記事ごとにメモを残せます。","Keep notes by article for the selected run.")}</p><label>${t('記事を選ぶ','Choose an article')}<select data-xv2-runfile-topic><option value="">${t('選ぶ','Choose')}</option>${data.articles.map(x=>`<option value="${esc(x.topicId)}">${esc(x.content[l].title)}</option>`).join('')}</select></label><section class="xv2-saved-section" data-xv2-saved></section>`+'</section>':'';}
 // Completion is presentation-only and is set only by the verified save callback.
 function savedCompletion(){return `<section class="xv2-save-complete" data-xv2-save-complete><h2 tabindex="-1" data-xv2-complete-heading><span aria-hidden="true">✓</span> ${t('メモを保存しました','Note saved')}</h2><p>${t('選択した走行の「記事メモ」から読み返せます。','You can revisit this note in Article Notes for the selected run.')}</p><div class="xv2-complete-actions"><button type="button" data-xv2-complete-top>${t('記事一覧に戻る','Back to Article List')} <span aria-hidden="true" class="og-inline-direction">›</span></button>${editorFromArticle?`<button type="button" data-xv2-complete-article>${t('記事に戻る','Return to Article')} <span aria-hidden="true" class="og-inline-direction">›</span></button>`:''}</div></section>`;}
 function returnToExplore(){if(!noteSaved||screen!=='runfile'||session.snapshot().busy)return;++serial;session.close();noteSaved=false;notice='';screen='index';topic=null;articleOrigin=null;articlePosition=null;editorFromArticle=false;render();const rail=host?.querySelector('.xv2-fields');if(rail&&indexPosition)rail.scrollLeft=indexPosition.chipScroll||0;revealField();globalThis.scrollTo?.(0,0);focusPage();}
 function render(){if(disposed||!host)return;cleanup();let h='';const a=articleByTopic(topic),l=lang(language());if(screen==='index'){
 h=top(t('記事とメモ','Articles & Notes'))+context()+`<p role="status" data-xv2-notice>${esc(notice)}</p>`+runfilePanelMarkup(l)+filters()+`<div data-xv2-list></div><footer>${photoCredits([...data.articles.map(a=>a.photo).filter(Boolean),...entryCredits],l)}</footer>`;
 }else if(screen==='article'&&a){guideArticleChosen=true;h=top(t('記事','Article'))+`<progress class="xv2-reading" data-xv2-reading max="100" value="0" aria-label="${t('記事の閲覧位置','Reading position')}"></progress>`+renderArticle(topic,{language:l,canWrite:ready(),figureForPart,heroForTopic:(id)=>{const art=thumbnailFor(id,l);return typeof art==='string'&&/\.svg["\']/i.test(art)?art:'';}});}
 else if(screen==='supplement'&&a){const more=a.existingSupplementCandidates.filter(id=>Object.hasOwn(lessonLabels,id));const extra=more.length?`<section class="xv2-extended"><h2>${t('詳しい補足説明','Further detail')}</h2>${more.map(id=>`<details class="xv2-inline-lesson" data-xv2-lesson="${esc(id)}"><summary>${esc(lessonLabels[id][l==='en'?1:0])}</summary><div data-xv2-lesson-host></div></details>`).join('')}</section>`:'';h=top(t('補足説明','Further explanation'))+renderSupplement(topic,l).replace('<footer>',extra+'<footer>');}
  else if(screen==='runfile'&&ready()&&a){h=top(t('記事メモ','Article Notes'))+(noteSaved?savedCompletion():`<div data-xv2-editor></div>`)+`<section class="xv2-saved-section" data-xv2-saved></section>`;}
 else {screen='index';topic=null;render();return;}
 host.innerHTML=`<div class="xv2-screen" data-xv2-page="${screen}" data-og-article-chosen="${guideArticleChosen}" data-og-note-complete="${guideNotes.has(topic)}" data-field="${a?.group||''}" data-inquiry-localized lang="${l}">${h}${screen==='index'?'':`<p role="status" data-xv2-notice>${esc(notice)}</p>`}</div>`;
 if(screen==='index'){renderList();bindFieldRail();revealField();}if(screen==='article'&&a){bindFigures?.(host,a.id,l);globalThis.addEventListener?.('scroll',updateReadingProgress,{passive:true});globalThis.addEventListener?.('resize',updateReadingProgress,{passive:true});updateReadingProgress();if(ready()&&host.isConnected&&host.querySelector('[data-v2-article]')?.dataset.v2Article===topic&&related().includes(topic))onArticleOpened?.(ref,record,topic);}if(screen==='runfile'&&!noteSaved){editor=mountRunFileV2Editor(host.querySelector('[data-xv2-editor]'),{session,language:l,runLabel:label(ref,record),onSaveUnconfirmed:()=>showSaved({reveal:true}),onSaved:()=>{if(disposed||screen!=='runfile'||!ready())return;noteSaved=true;guideNotes.add(topic);notice='';render();globalThis.scrollTo?.(0,0);host?.querySelector('[data-xv2-complete-heading]')?.focus({preventScroll:true});}});}if(screen==='runfile'||(screen==='index'&&runfilePanel&&ready()))return showSaved({reveal:screen==='runfile'&&noteSaved});
 }
 async function showSaved({focus=false,reveal=false}={}){const stamp=serial,chosen=ref,place=host?.querySelector('[data-xv2-saved]');if(!place||!ready())return;if(reveal)place.dataset.reveal='true';place.innerHTML=`<p role="status">${t('保存済みメモを確認中','Checking saved notes')}</p>`;let result;try{result=await readNotes?.(chosen);}catch{}if(disposed||stamp!==serial||!same(ref,chosen)||!place.isConnected)return;if(result?.ok!==true||!Array.isArray(result.notes)){notes=[];place.innerHTML=`<p role="status">${t('保存済みメモを読み取れません。','Saved notes unavailable.')}</p><button type="button" data-xv2-retry-notes>${t('再読み込み','Reload saved notes')}</button>`;if(focus)place.querySelector('[data-xv2-retry-notes]')?.focus();return;}notes=result.notes.filter(n=>same(n.ref,chosen)&&articleByTopic(n.topicId)&&typeof n.text==='string');place.innerHTML=`<details class="xv2-saved-details" ${place.dataset.reveal==='true'?'open':''}><summary>${t('保存済みメモ','Saved notes')} <span>${notes.length}</span></summary><div class="xv2-note-list">${notes.map((n,i)=>`<article class="xv2-note"><h3>${esc(articleByTopic(n.topicId).content[lang(language())].title)}</h3><p data-user-authored>${esc(n.text)}</p>${typeof changeNote==='function'?`<div class="xv2-note-actions"><button type="button" data-xv2-note-edit="${i}">${t('修正','Edit')}</button><button type="button" data-xv2-note-delete="${i}">${t('削除','Delete')}</button></div>`:''}</article>`).join('')||`<p>${t('保存済みメモはありません。','No saved notes.')}</p>`}</div></details>`;if(focus)place.querySelector('summary')?.focus();}
 async function select(refInput){if(session.snapshot().busy||selecting)return false;const token=++serial;const resetSelection=()=>{guideArticleChosen=false;guideNotes.clear();session.close();ref=null;record=null;relatedOnly=false;runfilePanel=false;notes=[];};notice='';if(refInput===null){resetSelection();onSelection?.(null);render();return true;}const n=normalizeRecordRef(refInput);if(!n.ok){notice=t('記録の指定が不正です。','Invalid record selection.');render();return false;}selecting=true;notice=t('記録を確認中','Checking run');const status=host?.querySelector('[data-xv2-notice]');if(status)status.textContent=notice;const checking=host?.querySelector('[data-xv2-select-run]');
  if(checking){
   // A valid selection or a failed lookup both render a fresh, enabled control.
   checking.disabled=true;
   checking.setAttribute('aria-disabled','true');
   checking.setAttribute('aria-busy','true');
   if(!ready())checking.textContent=t('確認中…','Checking…');
  }
  let result;try{result=await resolve(n.value);}catch{}if(disposed||serial!==token)return false;selecting=false;if(result?.ok!==true||!same(result.value?.ref,n.value)||result.value?.record?.id!==n.value.recordId){notice=ready()?t('新しい記録を確認できません。現在の走行選択は変更していません。','Could not verify the new record. Your current run selection is unchanged.'):t('記録を確認できません。','Could not verify the record.');render();return false;}resetSelection();ref=n.value;record=result.value.record;notice='';onSelection?.(ref);render();return true;}
 function showDialog(title,body,handler,onDismiss=()=>{},{runPicker=false}={}){closeDialog();const d=document.createElement('dialog');d.className='rfv2-dialog';d.dataset.inquiryLocalized='';d.setAttribute('aria-label',title);const heading=`<h2 tabindex="-1">${esc(title)}</h2>`,closeButton=`<button type="button" data-xv2-dialog-close>${t('閉じる','Close')}</button>`;if(runPicker){d.dataset.xv2RunPicker='';d.innerHTML=`<header class="xv2-picker-header">${heading}${closeButton}</header><div class="xv2-dialog-body">${body}</div>`;}else d.innerHTML=`${heading}<div class="xv2-dialog-body">${body}</div>${closeButton}`;selectionDialog=d;const opener=document.activeElement;host.append(d);const close=()=>{if(selectionDialog!==d)return;closeDialog();onDismiss();if(opener?.isConnected)opener.focus();};d.addEventListener('cancel',ev=>{ev.preventDefault();if(!d.querySelector('[data-xv2-commit]:disabled'))close();});d.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.hasAttribute('data-xv2-dialog-close'))close();else handler(b,close);});d.showModal();d.querySelector('h2')?.focus({preventScroll:true});return d;}
 async function chooseRun(){
  const opener=host?.querySelector('[data-xv2-select-run]');
  if(!opener||selectionDialog||opener.dataset.pickerRequest)return;
  const token=++serial,originHash=location.hash,originHost=host;
  let items=[],dialog;
  opener.dataset.pickerRequest=String(token);opener.setAttribute('aria-busy','true');
  // Open the existing modal immediately; the close/cancel action remains available
  // during the authoritative read. A late result cannot reopen a dismissed modal.
  const release=()=>{if(opener.dataset.pickerRequest===String(token)){delete opener.dataset.pickerRequest;opener.removeAttribute('aria-busy');}};
  const live=()=>!disposed&&serial===token&&host===originHost&&location.hash===originHash&&selectionDialog===dialog&&dialog?.isConnected&&dialog.open&&opener.isConnected;
  try{
   dialog=showDialog(t('走行を選ぶ','Choose a run'),`<p role="status">${t('走行記録を読み込み中…','Loading runs…')}</p>`,(b,close)=>{if(!live()||!b.hasAttribute('data-xv2-run-index'))return;const x=items[Number(b.dataset.xv2RunIndex)];if(x){close();void select(x.ref).then(()=>{if(!disposed&&screen==='index')focusRunControl();});}},release,{runPicker:true});
   let list;try{list=await readRuns?.();}catch{}
   if(!live())return;
   if(list?.ok!==true||!Array.isArray(list.items)){
    notice=t('走行記録を読み取れません。','Runs unavailable.');render();focusRunControl();return;
   }
   items=list.items.filter(x=>normalizeRecordRef(x.ref).ok&&x.record?.id===x.ref.recordId);
   const labels=items.map(x=>runCard(x.ref,x.record,{showYear:otherYear(x.record)})),counts=new Map(),totals=new Map();
   for(const label of labels)totals.set(label,(totals.get(label)||0)+1);
   const body=dialog.querySelector('.xv2-dialog-body');
   body.innerHTML=(list.partial?`<p role="status">${t('一部の記録を読み取れません。確認できた記録のみ表示します。','Some records are unavailable. Showing verified records only.')}</p>`:'')+(items.map((x,i)=>{const n=(counts.get(labels[i])||0)+1;counts.set(labels[i],n);return `<button type="button" data-xv2-run-index="${i}">${totals.get(labels[i])===1?labels[i]:runCard(x.ref,x.record,{showYear:otherYear(x.record),ordinal:t('記録 ','Record ')+n})}</button>`;}).join('')||`<p role="status">${t('選べる記録がありません。','No runs available to choose.')}</p>`);
  }finally{
   release();
   // If the URL changed before disposal, remove only this outgoing dialog.
   if(dialog&&selectionDialog===dialog&&!live())closeDialog();
  }
 }

 async function openRunFile(id,fromArticle){if(!ready()||!articleByTopic(id)||session.snapshot().busy)return;const token=++serial;const result=await session.open(ref,id,language(),{fromArticle});if(disposed||token!==serial)return;if(!result.ok){notice=t('記録を確認できません。','Could not verify the record.');render();if(fromArticle){const n=host.querySelector('[data-xv2-notice]');const section=host.querySelector('.xv2-reflection');if(n&&section)section.append(n);}restore(fromArticle?articlePosition:indexPosition);return;}noteSaved=false;topic=id;editorFromArticle=fromArticle;if(fromArticle)articleOrigin=id;screen='runfile';render();globalThis.scrollTo?.(0,0);focusPage();}
 function back(){if(session.snapshot().busy)return;++serial;if(screen==='supplement'){screen='article';render();restore(articlePosition);return;}if(screen==='runfile'){session.close();noteSaved=false;screen=editorFromArticle?'article':'index';topic=editorFromArticle?articleOrigin:null;render();restore(editorFromArticle?articlePosition:indexPosition);return;}screen='index';topic=null;articleOrigin=null;articlePosition=null;render();restore(indexPosition);}
 function click(ev){
 const link=ev.target.closest('[data-xv2-record-file]');
 if(link&&host?.contains(link)&&screen==='index'&&ready()&&!disposed&&!selecting&&!session.snapshot().busy&&!ev.defaultPrevented&&ev.button===0&&!ev.metaKey&&!ev.ctrlKey&&!ev.shiftKey&&!ev.altKey){
  const p=ref.sourceType==='MANUAL'?'record=':'source=gps-v2&record=';
  returnState={phase:'leaving',origin:location.hash,destination:link.hash,back:'#/exploration-tree?'+p+encodeURIComponent(ref.recordId),ref:{...ref},language:lang(language()),query,group,relatedOnly,runfilePanel,position:capture(link),savedOpen:host.querySelector('.xv2-saved-details')?.open===true};
 }
 const jump=ev.target.closest('[data-xv2-jump]');if(jump&&host.contains(jump)){ev.preventDefault();const target=host.querySelector('#'+jump.dataset.xv2Jump);target?.scrollIntoView({block:'start'});target?.querySelector('h2')?.focus({preventScroll:true});return;}const b=ev.target.closest('button');if(!b||!host.contains(b)||disposed||selecting||b.closest('dialog')||b.closest('[data-xv2-editor]')||session.snapshot().busy)return;
 if(b.hasAttribute('data-xv2-complete-top'))return returnToExplore();
 if(b.hasAttribute('data-xv2-complete-article')&&noteSaved&&editorFromArticle&&screen==='runfile')return back();
 if(b.hasAttribute('data-xv2-retry-notes'))return void showSaved({focus:true,reveal:true});
 if(b.hasAttribute('data-xv2-note-edit')||b.hasAttribute('data-xv2-note-delete')){const action=b.hasAttribute('data-xv2-note-edit')?'EDIT':'DELETE',note=notes[Number(b.dataset.xv2NoteEdit??b.dataset.xv2NoteDelete)],chosen=ref,stamp=serial;if(!note||!same(note.ref,chosen)||typeof changeNote!=='function')return;return showDialog(action==='EDIT'?t('メモを修正','Edit note'):t('削除の確認','Confirm deletion'),`${action==='EDIT'?`<label>${t('文章','Text')}<textarea maxlength="500" data-xv2-revise>${esc(note.text)}</textarea></label>`:`<p data-user-authored>${esc(note.text)}</p>`}<button type="button" data-xv2-commit ${action==='DELETE'?'data-xv2-delete-confirm':''}>${action==='EDIT'?t('修正を保存','Save revision'):t('このメモを削除','Delete this note')}</button>`,async(x,close)=>{if(!x.hasAttribute('data-xv2-commit')||x.disabled||stamp!==serial||!same(ref,chosen))return;const d=selectionDialog,text=d.querySelector('textarea')?.value;if(action==='EDIT'&&(!text?.trim()||text.length>500))return;d.querySelectorAll('button,textarea').forEach(e=>e.disabled=true);let out;try{out=await changeNote({ref:chosen,id:note.id,expected:note,text,action});}catch{}if(disposed||stamp!==serial||d!==selectionDialog)return;close();notice=out?.ok?t('更新しました。','Updated.'):t('更新を確認できません。保存内容を読み直してください。','Could not verify the change. Recheck saved notes.');render();});}if(b.hasAttribute('data-xv2-back'))return back();if(b.hasAttribute('data-xv2-select-run'))return void chooseRun();if(b.hasAttribute('data-xv2-clear-run')){if(screen==='runfile'){screen='index';topic=null;}return void select(null).then(()=>{if(!disposed&&screen==='index')focusRunControl();});}
 if(b.hasAttribute('data-xv2-field-scroll')&&!b.hasAttribute('data-unavailable'))return moveFieldRail(b.dataset.xv2FieldScroll);
 if(b.hasAttribute('data-xv2-reset')){query='';group='';relatedOnly=false;const q=host.querySelector('[data-xv2-search]');if(q)q.value='';renderList();revealField(true);q?.focus();return;}if(b.hasAttribute('data-xv2-related-only')){if(!ready())return;relatedOnly=!relatedOnly;renderList();revealField(true,b);return;}if(b.hasAttribute('data-xv2-field')){group=b.dataset.xv2Field;renderList();revealField(true);return;}
 if(b.dataset.xv2Topic&&articleByTopic(b.dataset.xv2Topic)){++serial;indexPosition=capture(b);articleOrigin=null;articlePosition=null;topic=b.dataset.xv2Topic;guideArticleChosen=true;screen='article';render();globalThis.scrollTo?.(0,0);focusPage();return;}
 if(b.hasAttribute('data-v2-supplement')&&screen==='article'){articlePosition=capture(b);screen='supplement';render();globalThis.scrollTo?.(0,0);focusPage();return;}
 if(b.hasAttribute('data-v2-open-runfile')&&screen==='article'){articlePosition=capture(b);return void openRunFile(topic,true);}
 if(b.hasAttribute('data-xv2-runfile-list')&&ready()){const pos=capture(b);runfilePanel=!runfilePanel;render();restore(pos);host.querySelector('[data-xv2-runfile-list]')?.focus({preventScroll:true});return;}

 }
 function input(ev){if(screen==='index'&&ev.target.matches('[data-xv2-search]')){query=ev.target.value;renderList();}}
 function toggle(ev){const d=ev.target;if(screen!=='supplement'||!d.matches?.('details[data-xv2-lesson]')||!host.contains(d))return;const panel=d.querySelector('[data-xv2-lesson-host]');if(!d.open){if(panel.dataset.mounted){disposeSupplement?.();disposeSupplement=null;delete panel.dataset.mounted;panel.replaceChildren();}return;}if(panel.dataset.mounted)return;for(const other of host.querySelectorAll('details[data-xv2-lesson]'))if(other!==d){const prev=other.querySelector('[data-xv2-lesson-host]');if(prev.dataset.mounted){disposeSupplement?.();disposeSupplement=null;delete prev.dataset.mounted;prev.replaceChildren();}other.open=false;}if(typeof mountSupplement!=='function'){panel.textContent=t('説明を表示できません。','Explanation unavailable.');return;}disposeSupplement=mountSupplement(panel,d.dataset.xv2Lesson,lang(language()));panel.dataset.mounted='true';}
 function change(ev){if(selecting)return;if(ev.target.matches('[data-xv2-runfile-topic]')&&screen==='index'&&runfilePanel&&ev.target.value){indexPosition=capture(ev.target);void openRunFile(ev.target.value,false);}}
 async function mount(node,hash='#/exploration-tree',{defaultRef=null}={}){dispose();const epoch=++mountEpoch;host=node;disposed=false;guideArticleChosen=false;guideNotes.clear();noteSaved=false;articleOrigin=null;editorFromArticle=false;articlePosition=null;indexPosition=null;group='';query='';relatedOnly=false;runfilePanel=false;const r=parseExplorationV2Route(hash);ref=null;record=null;notice='';screen=r.ok&&r.topicId?'article':'index';topic=r.ok?r.topicId:null;host.addEventListener('click',click);host.addEventListener('change',change);host.addEventListener('input',input);host.addEventListener('toggle',toggle,true);if(!r.ok)notice=t('記事または記録の指定を確認できません。','Article or record selection is invalid.');render();if(r.ok&&(r.ref||defaultRef))await select(r.ref||defaultRef);if(epoch!==mountEpoch||disposed||host!==node)return {ok:false};
 const saved=returnState;
 if(saved?.phase==='returning'){
  returnState=null;
  if(r.ok&&ready()&&screen==='index'&&same(ref,saved.ref)&&lang(language())===saved.language){
   query=saved.query;group=saved.group;relatedOnly=saved.relatedOnly;runfilePanel=saved.runfilePanel;
   const stamp=serial;await render();
   if(epoch===mountEpoch&&!disposed&&host===node&&serial===stamp&&same(ref,saved.ref)&&location.hash===hash){
    const details=host.querySelector('.xv2-saved-details');if(details)details.open=saved.savedOpen;
    restore(saved.position);
    host.querySelector('[data-xv2-record-file]')?.focus({preventScroll:true});
   }
   return {ok:r.ok};
  }
 }
 if(r.ok&&ready()&&new URLSearchParams(hash.split('?')[1]||'').get('memories')==='1'){screen='index';topic=null;runfilePanel=true;render();}return {ok:r.ok};}
 function dispose(){++serial;++mountEpoch;disposed=true;noteSaved=false;selecting=false;cleanup();session.close();if(host){host.removeEventListener('click',click);host.removeEventListener('change',change);host.removeEventListener('input',input);host.removeEventListener('toggle',toggle,true);}host=null;ref=null;record=null;}
 return {mount,dispose,onRoute,selectedRef:()=>ready()?{...ref}:null};
}
