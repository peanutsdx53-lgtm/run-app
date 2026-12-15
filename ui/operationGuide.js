import {initial,eligible,transition,tips,preferenceIds,dailyGuideState,motionProfile} from './guidePolicy.js?v=20261213.publication13';
export {dailyGuideState};
export const GUIDE_KEY='running-app-operation-guide-v1';
const ids=tips.map(t=>t.id);
const names={ 'home.record':['記録の入口','Start a record','ホームで「手入力で記録」を選びます。','On Home, choose the manual entry option.'], 'record.required':['基本情報','Required fields','日付・距離・時間・活動種目を入力します。追加情報は任意です。','Enter date, distance, time and activity type. Extra details are optional.'], 'record.review':['入力内容の確認','Review entry','「入力内容を確認」を選びます。修正が必要な場合は、保存前に入力画面へ戻れます。','Review the entry and edit it if necessary.'], 'review.confirm':['保存前の確認','Before saving','日付や距離、時間を確認します。内容が正しければ「走行記録を保存する」を選びます。','Review the save details and choose whether to save.'] };
Object.assign(names,{'method.manual':['手入力','Manual entry','記録方法の選択画面で「手入力で記録」を選び、走行距離や時間を入力します。','Choose manual entry, then enter the distance and time for your run.'],
 'review.jump':['保存内容','Save details','「保存前の内容を見る」を選ぶと、保存する情報の確認欄へ移動します。','Review what will be saved.'],
 'result.explore':['走行の関連記事を開く','Open related articles','結果画面で「この走行の関連記事を読む」を選びます。','Select “Read articles about this run” on the results screen.'],
 'result.file':['記録ファイル','Record file','走行の記録とメモを確認できます。','View activity records and notes.'],
 'explore.file':['記録ファイル','Record file','選んだ走行の記録を確認できます。','View the selected run record.']});
Object.assign(names,{'explore.article':['関連記事','Related articles','走行を選ぶと、関連する記事に印が付きます。「記録に関連」を押すと、該当する記事に絞り込めます。','Choose a run to mark related articles. Select “Related to run” to show only those articles.'],
 'explore.note':['探究メモ','Exploration note','走行を選んで記事を開き、「探究メモを書く」を押すと、気づきや疑問を残せます。','Choose a run, open an article and select “Write an exploration note” to save observations or questions.']});
Object.assign(names,{
 'review.rest':['休養日の保存','Save a rest day','手入力で「休養」を選び、日付を確認します。「入力内容を確認」に進み、「休養日を保存する」を選びます。','Choose Rest in manual entry, check the date, then review the entry and save the rest day.'],
 'course.return':['コース条件を反映','Apply course conditions','コース名や坂道、路面を確認し、「条件を反映して記録に戻る」を選びます。今回の走行に条件が反映されます。','Check the course name, slope and surface. Select “Apply Conditions & Return” to use these details for this run.'],
 'rof.return':['疲労感の画面から戻る','Return from fatigue','疲労感を確認したら「記録に戻る」を選びます。','After reviewing fatigue, use the return button to go back to your entry.'],
 'compare.return':['歩数・走り方から戻る','Return from stride details','歩数や走り方を確認したら「記録に戻る」を選びます。','Check your step count and stride details, then return to your entry.'],
 'reflection.return':['身体・用品の画面から戻る','Return from body and gear','身体や用品の情報を確認したら「記録に戻る」を選びます。','Check the body and gear details, then return to your entry.'],
 'environment.return':['環境の画面から戻る','Return from environment','走ったときの環境を確認したら「記録に戻る」を選びます。','Check the conditions during your run, then return to your entry.'],
 'explore.review':['メモの保存内容を確認','Review a note','メモを入力して「保存内容を確認」を選びます。保存する前に、選んだ走行とメモの内容を確認できます。','Enter a note and select “Review before saving”. Check the selected run and your note before saving.'],
 'history.result':['履歴から結果を開く','Open results from history','履歴で見たい走行を選び、「結果を開く」を押します。','In History, select a run and choose “Open results”.'],
 'explore.complete':['メモの保存後に戻る','Return after saving a note','「探究トップへ戻る」で記事一覧に戻れます。記事からメモを開いた場合は「記事に戻る」も選べます。','Use “Back to Explore” for the list. If you started from an article, you can also select “Back to article”.'],
 'home.result':['ホームから結果を開く','Open results from Home','ホームに表示された走行の日付を確認し、「保存した走行の結果を見る」を選びます。','Check the run date on Home, then open the saved run’s results.'],
 'report.article':['記録ファイルから記事を開く','Open articles from a record file','記録ファイルで「記事を読んでメモを残す」を選びます。記事を読むだけでも構いません。','Select “Read an article and add a note” in the record file. Adding a note is optional.']
});
const valid=x=>x&&x.version===1&&typeof x.enabled==='boolean'&&x.history&&typeof x.history==='object'&&!Array.isArray(x.history)&&Object.entries(x.history).every(([id,h])=>preferenceIds.includes(id)&&h&&Number.isInteger(h.count)&&h.count>=0&&h.count<=2&&typeof h.used==='boolean'&&typeof h.dismissed==='boolean');
export function createOperationGuide({app,storage,context}){
 const noop={afterRender(){},used(){},stop(){},quiet(){}};
 // Without observation/scheduling we cannot guarantee that a cue stays on its target.
 if(typeof MutationObserver!=='function'||typeof requestAnimationFrame!=='function')return noop;
 let raw, fault=false, state=initial(), route='', active=null, anchor=null, pending=false, overlay=null, visibleTimer=null, finishTimer=null, scrollTimer=null, scrolling=false, resultEngaged=false, visitedResults=new Set(),pendingExplore=null,articleEngaged=false,articleKey=null,wakeTimer=null,lastHash='', userScrollUntil=0, observer=null, observedRoot=null;
 let runtimeFault=false, optionalEngaged=false,homeEngaged=false,reportEngaged=false,historyEngaged=false,completedHints=new Set(),arrowAnimation=null,visitScreen=null,geometryFrame=null;
 const optionalRoutes=new Set(['record-course','record-rof','record-compare','record-reflection','record-environment']);
 const media=(query,fallback)=>{try{const m=typeof matchMedia==='function'?matchMedia(query):null;return typeof m?.addEventListener==='function'||typeof m?.addListener==='function'?m:{matches:fallback};}catch{return {matches:fallback};}};
 const motion=media('(prefers-reduced-motion: reduce)',true),forced=media('(forced-colors: active)',false),ordinaryContrast=media('(prefers-contrast: no-preference)',false);
 const safe=fn=>(...args)=>{if(runtimeFault)return;try{return fn(...args)}catch{runtimeFault=true;stop();}};
 const guardMedia=m=>{try{if(typeof m?.addEventListener==='function')m.addEventListener('change',safe(()=>{stop();afterRender();}));else if(typeof m?.addListener==='function')m.addListener(safe(()=>{stop();afterRender();}));}catch{/* Missing media monitoring: current settings are still read per cue. */}};
 function read(){try{const r=storage.getItem(GUIDE_KEY),v=r===null?null:JSON.parse(r);if(v!==null&&!valid(v))throw Error('invalid');raw=r;state={...state,enabled:v?.enabled??true,history:v?.history??{}};fault=false;return true;}catch{fault=true;return false;}}
 read();
 function persist(next){try{if(fault||storage.getItem(GUIDE_KEY)!==raw)throw Error('conflict');const v=JSON.stringify({version:1,enabled:next.enabled,history:next.history});storage.setItem(GUIDE_KEY,v);if(storage.getItem(GUIDE_KEY)!==v)throw Error('write');raw=v;state=next;return true;}catch{fault=true;return false;}}
 function stop(){if(geometryFrame!==null){try{cancelAnimationFrame?.(geometryFrame)}catch{}geometryFrame=null;}if(wakeTimer!==null)clearTimeout(wakeTimer);wakeTimer=null;if(visibleTimer!==null)clearTimeout(visibleTimer);if(finishTimer!==null)clearTimeout(finishTimer);visibleTimer=finishTimer=null;const old=overlay;overlay=null;active=anchor=null;try{arrowAnimation?.cancel()}catch{}arrowAnimation=null;try{old?.getAnimations?.({subtree:true})?.forEach(a=>{try{a.cancel()}catch{}});}catch{}finally{old?.remove();}}
 function helpOpen(){return !!app.querySelector('#home-screen-guide:not([hidden]),.rv-screen-help[open],.rr-screen-help[open],.rl-screen-help[open],.xv2-saved-details[open]')||!!app.querySelector('#activity-result')?.shadowRoot?.querySelector('.rv4-header-help[open],.rv4-export-menu[open],.rv4-region-evidence[open]');}
 function rect(e,hitOwner=e){if(!e||!e.isConnected||e.closest('[hidden],[inert]')||e.disabled||e.getAttribute('aria-disabled')==='true')return null;const r=e.getBoundingClientRect(),v=window.visualViewport,nav=app.querySelector('.mobile-nav');const l=v?.offsetLeft||0,t=v?.offsetTop||0,right=l+(v?.width||innerWidth),bottom=Math.min(t+(v?.height||innerHeight),nav&&getComputedStyle(nav).position==='fixed'&&nav.getBoundingClientRect().height?nav.getBoundingClientRect().top:innerHeight);const css=getComputedStyle(e);if(css.visibility==='hidden'||css.display==='none'||r.width<=0||r.height<=0||r.left<l||r.right>right||r.top<t||((r.bottom>bottom)&&!(e.matches('.rv-manual .rv-primary')&&bottom-r.top>=Math.min(140,r.height*.35))))return null;const x=r.left+r.width/2,y=Math.min(r.top+r.height/2,bottom-3),hit=document.elementFromPoint?.(x,y);const root=e.getRootNode();if(hit===root.host&&typeof root.elementFromPoint==='function'){const inside=root.elementFromPoint(x,y);if(inside&&inside!==hitOwner&&!hitOwner.contains(inside))return null;}else if(hit&&hit!==hitOwner&&!hitOwner.contains(hit)&&hit!==root.host)return null;return r;}
 const recordKey=href=>{try{const p=new URLSearchParams(String(href||'').split('?')[1]||'');const id=p.get('gps')||p.get('record');return id?(p.has('gps')||p.get('source')==='gps-v2'?'GPS_V2':'MANUAL')+':'+id:null;}catch{return null;}};
 function targets(){const report=new URLSearchParams(location.hash.split('?')[1]||'').get('report')==='1';const root=report?null:app.querySelector('#activity-result')?.shadowRoot;const save=app.querySelector('[data-manual-run-save]');const complete=[...app.querySelectorAll('.xv2-save-complete :is([data-xv2-complete-top],[data-xv2-complete-article])')];const savedNotes=app.querySelector('.xv2-screen[data-xv2-page="runfile"] [data-xv2-saved] .xv2-saved-details');return {
 'home.manual-entry':app.querySelector('.hx-start-primary[href="#/record"]'),'method.manual':app.querySelector('.rv-method-manual[href="#/record"]'),'record.required':app.querySelector('.rv-manual .rv-primary'),'record.review':app.querySelector('[data-open-record-review]'),'review.jump':rect(save)?null:app.querySelector('[data-review-jump-scope]'),'review.confirm':save,'review.rest':app.querySelector('.rr-page[data-review-source="manual"] [data-rest-day-save]'),'result.explore':root?.querySelector('[data-result-knowledge="explore"]'),
 'explore.article':[...app.querySelectorAll('.xv2-screen[data-xv2-page="index"][data-og-article-chosen="false"] [data-xv2-topic]')].find(e=>e.querySelector('[data-relation-state="pending"]')&&rect(e)), 'explore.note':app.querySelector('.xv2-screen[data-xv2-page="article"][data-og-note-complete="false"] .xv2-reflection [data-v2-open-runfile]'),
 'explore.review':app.querySelector('.xv2-screen[data-xv2-page="runfile"] .rfv2-editor:not(:has([role="note"],[data-rfv2-status]:not(:empty))) [data-rfv2-review]:not(:disabled)'),
 'history.result':app.querySelector('#activity-history')?.shadowRoot?.querySelector('[data-history-detail] [data-open-record]'),
 'course.return':app.querySelector('[data-rv-apply]'),'rof.return':app.querySelector('.rv4-done.rl-record-return'),'compare.return':app.querySelector('[data-g4-apply]'),'reflection.return':app.querySelector('[data-apply]'),'environment.return':app.querySelector('[data-e4-done]'),
 'explore.complete':complete.length===1&&savedNotes&&!savedNotes.open?complete[0]:null,'home.result':app.querySelector('.hx-latest a.hx-condition-explore[href^="#/result?record="]'),'report.article':report?app.querySelector('#activity-result [data-unified-reflection] [data-og-report-article]'):null};}
 function updateNoticeOpen(){const e=document.getElementById('app-update-notice');if(!e||e.hidden)return false;const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0;}
 function snapshot(){const c=context(),t=targets(),focus=app.querySelector('#activity-result')?.shadowRoot?.activeElement||app.querySelector('#activity-history')?.shadowRoot?.activeElement||document.activeElement;return {...c,optionalEngaged,homeEngaged,reportEngaged,completedHints:[...completedHints],historyReady:historyEngaged&&!!t['history.result'],noteReviewReady:!!c.exploreRecordKey&&!!t['explore.review'],exploreComplete:!!t['explore.complete'],resultEngaged,resultVisited:visitedResults.has(recordKey(t['result.explore']?.getAttribute('href'))),articleChoiceNeeded:!!t['explore.article']&&!!c.exploreRecordKey,noteGuideReady:articleEngaged&&!!t['explore.note']&&!!c.exploreRecordKey,error:c.error||!!app.querySelector('.rv-manual [data-og-input-state="invalid"]'),now:Date.now(),storageFault:!!c.storageFault||fault||runtimeFault,background:document.hidden,visibleAnchors:Object.keys(t).filter(k=>rect(t[k])),modal:c.blocked||!!document.querySelector('dialog[open],.fu-doc-backdrop,[data-home-overlay],[data-gps-overlay],.install-backdrop')||scrolling||updateNoticeOpen(),keyboard:!!focus?.matches('input,textarea,select,[contenteditable=true]'),targets:t};}
 const blocked=c=>c.modal||c.blocked||c.editing||c.error||c.saving||c.background||c.storageFault||helpOpen()||c.keyboard||!state.enabled;
 const ns='http://www.w3.org/2000/svg';function svgEl(tag,attrs){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;}
 function show(t,c){
  const target=c.targets[t.anchor],r=rect(target);if(!r)return false;
  const p=motionProfile(t),kind=t.pattern,reduced=motion.matches||forced.matches||document.documentElement.classList.contains('rl-reduce-motion')||typeof Element.prototype.animate!=='function'||typeof Element.prototype.getAnimations!=='function';
  const direction=kind==='E'||kind==='J';
  const arrow=direction?Array.from(target.querySelectorAll('span[aria-hidden="true"]')).find(e=>/^[›→↓]$/.test(e.textContent.trim())&&rect(e,target)):null;
  if(direction&&!arrow)return false;
  if(direction&&reduced){if(t.level===3)completedHints.add(t.id);return false;}
  const fg=getComputedStyle(target).color.match(/[\d.]+/g)?.map(Number);const lightInk=fg?.length>=3?(.2126*fg[0]+.7152*fg[1]+.0722*fg[2])>160:document.documentElement.getAttribute('data-app-theme')!=='light';
  // D2/D3: role-aware optical accents only on existing eligible targets.
  // In forced colors, enhanced contrast, or reduced motion use the C9 fallback.
  const role=({'home.record':'warm','method.manual':'warm','record.review':'review','review.confirm':'save','review.rest':'save','record.required':'warm','review.jump':'save','result.explore':'explore','explore.article':'explore','explore.note':'note','explore.review':'review','history.result':'result'})[t.id];
  const enhanced=!!role&&!reduced&&ordinaryContrast.matches;
  const optics=enhanced?({warm:lightInk?['#ffd2a2','#fff8dd','#8fddda']:['#a65a38','#fff5d9','#287b86'],review:lightInk?['#c5b3f5','#fff6e9','#a6e4f5']:['#6651a5','#fff5e9','#28769c'],save:lightInk?['#a1e9c6','#f5ffdf','#8dd8f4']:['#247b67','#f5ffdf','#2f729a'],explore:lightInk?['#a8e2bf','#f1ffd7','#9bd6eb']:['#326e50','#edfbd0','#286d80'],note:lightInk?['#f5d7a3','#fff5d7','#a7d9cd']:['#896529','#fff5d7','#356f68'],result:lightInk?['#a9ccef','#e7f5ff','#a4e5dd']:['#345e91','#e7f5ff','#277a77']})[role]:null;
  const color=forced.matches?'Highlight':optics?optics[0]:lightInk?'#b7edff':'#126bc8',hot=optics?optics[2]:lightInk?'#f0fcff':'#0b5fbd';
  const w=r.width,h=r.height,radius=Math.max(3,Math.min(w/2,h/2,parseFloat(getComputedStyle(target).borderTopLeftRadius)||10));
  const v=window.visualViewport,nav=app.querySelector('.mobile-nav'),bottom=Math.min((v?.offsetTop||0)+(v?.height||innerHeight),nav&&getComputedStyle(nav).position==='fixed'&&nav.getBoundingClientRect().height?nav.getBoundingClientRect().top:innerHeight);
  // External halo only for the card, within the safe viewport and never over adjacent controls.
  let pad=kind==='AI'?Math.max(0,Math.min(7,r.left-(v?.offsetLeft||0),(v?.offsetLeft||0)+(v?.width||innerWidth)-r.right,r.top-(v?.offsetTop||0))):0;
  if(pad&&[...app.querySelectorAll('button,a[href],input,select,textarea,summary')].some(el=>{if(target.contains(el)||el.contains(target))return false;const q=el.getBoundingClientRect();return q.width>0&&q.height>0&&q.left<r.right+pad&&q.right>r.left-pad&&q.top<r.bottom+pad&&q.bottom>r.top-pad;}))pad=0;
  const clipBottom=Math.max(0,r.bottom+pad-bottom),svg=svgEl('svg',{class:'og-motion-layer',viewBox:`${-pad} ${-pad} ${w+2*pad} ${h+2*pad}`,'aria-hidden':'true',focusable:'false','data-og-mode':kind,'data-og-id':t.id,'data-og-priority':t.level,'data-og-cycle':p.duration});
  svg.style.cssText=`position:fixed;left:${r.left-pad}px;top:${r.top-pad}px;width:${w+2*pad}px;height:${h+2*pad}px;pointer-events:none;z-index:35;overflow:hidden;display:block;clip-path:inset(0px 0px ${clipBottom}px 0px);`;
  const base={x:2,y:2,width:Math.max(0,w-4),height:Math.max(0,h-4),rx:Math.max(0,radius-2)};
  const defs=svgEl('defs',{});svg.append(defs);const clip=svgEl('clipPath',{id:'og-c9-clip'});clip.append(svgEl('rect',{x:0,y:0,width:w,height:h,rx:radius}));defs.append(clip);
  const animate=(e,frames,duration,delay=0)=>e.animate(frames,{duration,delay,iterations:1,fill:'none'});
  const phase=(tag)=>{const g=svgEl('g',{'data-og-phase':tag,opacity:0});svg.append(g);return g;};
  if(!direction)svg.append(svgEl('rect',{...base,fill:'none',stroke:color,'stroke-width':reduced?3:p.strong?2:1.5,opacity:reduced?.9:.72}));
  if(!reduced&&kind==='CB'){
   const g=phase('C'),grad=svgEl('linearGradient',{id:'og-c9-beam',x1:'0%',x2:'100%'}),mask=svgEl('mask',{id:'og-c9-ink',maskUnits:'userSpaceOnUse',x:0,y:0,width:w,height:h}),fade=svgEl('linearGradient',{id:'og-c9-fade',x1:'0%',x2:'0%',y1:'0%',y2:'100%'});
   // K: a multi-hue beam restricted to the top/bottom 6 px of the surface.
   // Center label and controls are never washed out by the new optical layer.
   const safeEdge=Math.min(12,600/Math.max(1,h));
   for(const [o,alpha]of (optics?[[0,1],[safeEdge,0],[100-safeEdge,0],[100,1]]:[[0,1],[23,.24],[77,.24],[100,1]]))fade.append(svgEl('stop',{offset:o+'%','stop-color':'white','stop-opacity':alpha}));
   mask.append(svgEl('rect',{x:0,y:0,width:w,height:h,fill:'url(#og-c9-fade)'}));
   const power=p.strong?.9:.65;
   for(const [o,alpha,ink]of (optics?[[0,0,optics[0]],[22,power*.64,optics[0]],[43,power,optics[2]],[49,power,optics[1]],[53,power,optics[1]],[62,power*.78,optics[2]],[84,power*.45,optics[0]],[100,0,optics[2]]]:[[0,0,color],[50,p.strong?.85:.56,color],[100,0,color]]))grad.append(svgEl('stop',{offset:o+'%','stop-color':ink,'stop-opacity':alpha}));defs.append(grad,fade,mask);
   const clipGroup=svgEl('g',{'clip-path':'url(#og-c9-clip)',mask:'url(#og-c9-ink)'}),bw=w*(p.strong?.55:.4),beam=svgEl('rect',{x:0,y:0,width:bw,height:h,fill:'url(#og-c9-beam)'});clipGroup.append(beam);g.append(clipGroup);
   // Q: a bounded faceted sweep at the manual-entry edges. N/R/T-inspired
   // exploration surfaces keep the central text band clear. These are adapted
   // edge treatments, not the original unrestricted mockups.
   const effect=optics?({'method.manual':'Q','result.explore':'N','explore.article':'R','explore.note':'T'})[t.id]:null;
   if(effect==='Q'){
    beam.setAttribute('opacity','.5');
    for(const [offset,ink] of [[0,optics[1]],[bw*.32,optics[2]]]){
     const facet=svgEl('path',{d:`M ${offset} 0 h ${bw*(offset?.08:.2)} l ${-h*.3} ${h} h ${-bw*(offset?.08:.2)} Z`,fill:ink,opacity:.65});clipGroup.append(facet);
     animate(facet,[{transform:`translateX(${-bw}px)`},{transform:`translateX(${w+h*.3}px)`}],p.first);
    }
   }else if(effect==='N'||effect==='R'||effect==='T'){
    beam.setAttribute('opacity','0');
    const wash=svgEl('radialGradient',{id:'og-d23-wash'});
    for(const [o,a,ink] of [[0,.82,optics[1]],[26,.78,optics[1]],[47,.66,optics[2]],[76,.32,optics[0]],[100,0,optics[0]]])wash.append(svgEl('stop',{offset:o+'%','stop-color':ink,'stop-opacity':a}));defs.append(wash);
    const light=svgEl('ellipse',{cx:effect==='R'?0:w*.65,cy:h*.5,rx:effect==='T'?w*.8:w*.62,ry:Math.max(h,h*.7),fill:'url(#og-d23-wash)'});clipGroup.append(light);
    animate(light,effect==='R'?[{opacity:0,transform:`scaleX(.2)`},{opacity:.85,offset:.55,transform:'scaleX(1.5)'},{opacity:0,transform:'scaleX(2)'}]:effect==='T'?[{opacity:0},{opacity:.8,offset:.5},{opacity:0}]:[{opacity:0,transform:`translateX(${w*.3}px)`},{opacity:.85,offset:.5,transform:`translateX(${-w*.35}px)`},{opacity:0,transform:`translateX(${-w*.65}px)`}],p.first);
   }
   animate(g,[{opacity:1},{opacity:1}],p.first);animate(beam,[{transform:`translateX(${-bw}px)`},{transform:`translateX(${w}px)`}],p.first);
   const trace=phase('B'),line=svgEl('rect',{...base,fill:'none',stroke:hot,'stroke-width':p.strong?4.5:2.8,'stroke-linecap':'round',pathLength:100,'stroke-dasharray':p.strong?'40 60':'29 71'});trace.append(line);
   // L: one perimeter only, with role-specific chromatic gradients.
   if(optics){const spectral=svgEl('linearGradient',{id:'og-d1-trace',x1:'0%',y1:'0%',x2:'100%',y2:'100%'});for(const [o,ink]of [[0,optics[0]],[50,optics[1]],[100,optics[2]]])spectral.append(svgEl('stop',{offset:o+'%','stop-color':ink}));defs.append(spectral);line.setAttribute('stroke','url(#og-d1-trace)');svg.setAttribute('data-og-optics',effect?effect+'L':'KL');}
   if(p.strong)line.style.filter=`drop-shadow(0 0 2px ${color})`;
   animate(trace,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{opacity:0}],p.second,p.secondStart);animate(line,[{strokeDashoffset:0},{strokeDashoffset:-100}],p.second,p.secondStart);
  }else if(!reduced&&kind==='AI'){
   const g=phase('A');for(const [n,o]of [[8,.23],[5,.48],[2,.94]])g.append(svgEl('rect',{...base,fill:'none',stroke:n===2&&optics?optics[1]:color,'stroke-width':n,opacity:o}));g.style.filter=`drop-shadow(0 0 3px ${color})`;
   animate(g,[{opacity:0},{opacity:1,offset:.5},{opacity:0}],p.first);
   const scan=phase('I'),clipGroup=svgEl('g',{'clip-path':'url(#og-c9-clip)'}),grad=svgEl('linearGradient',{id:'og-c9-edge',x1:'0%',x2:'100%'});for(const [o,alpha,ink]of (optics?[[0,0,optics[0]],[24,.74,optics[0]],[50,1,optics[1]],[72,.94,optics[2]],[100,0,optics[2]]]:[[0,0,hot],[50,1,hot],[100,0,hot]]))grad.append(svgEl('stop',{offset:o+'%','stop-color':ink,'stop-opacity':alpha}));defs.append(grad);scan.append(clipGroup);if(optics)svg.setAttribute('data-og-optics','AO');
   for(const [y,reverse]of [[1,false],[h-5,true]]){const bw=w*.45,e=svgEl('rect',{x:0,y,width:bw,height:4,rx:2,fill:'url(#og-c9-edge)'});clipGroup.append(e);animate(e,[{transform:`translateX(${reverse?w:-bw}px)`},{transform:`translateX(${reverse?-bw:w}px)`}],p.second,p.secondStart);}
   // S candidate: a narrow texture travels with the existing I edge scan.
   // No additional phase, no decoration over inputs or data, no geometry change.
   if(optics&&t.id==='record.required'&&w>=120&&h>=48){
    const bw=w*.45,edgeMask=svgEl('clipPath',{id:'og-d4c-texture'});
    for(const y of [1,h-5])edgeMask.append(svgEl('rect',{x:2,y,width:w-4,height:4,rx:2}));
    defs.append(edgeMask);const texture=svgEl('g',{'clip-path':'url(#og-d4c-texture)'});clipGroup.append(texture);
    for(const [y,reverse]of [[1,false],[h-5,true]]){
     const strip=svgEl('g',{'data-og-texture':'S',opacity:.8});
     for(let i=0;i<7;i++){const x=bw*(i+.5)/7;strip.append(svgEl('path',{d:`M ${x-2} ${y+4} l 4 -4`,stroke:optics[i%2?2:1],'stroke-width':1.4,'stroke-linecap':'round',opacity:.35+.55*(1-Math.abs(i-3)/3)}));}
     texture.append(strip);animate(strip,[{transform:`translateX(${reverse?w:-bw}px)`},{transform:`translateX(${reverse?-bw:w}px)`}],p.second,p.secondStart);
    }
    svg.setAttribute('data-og-optics','AOS');
   }
   animate(scan,[{opacity:1},{opacity:1}],p.second,p.secondStart);
  }else if(!reduced&&direction){
   const ar=arrow.getBoundingClientRect(),cx=ar.left-r.left+ar.width/2,cy=ar.top-r.top+ar.height/2,down=arrow.textContent.trim()==='↓';
   if(kind==='E'){
    // V candidate: replace only the already-present right-arrow glyph for a
    // single draw. Keep the label, target geometry, direction, and E fallback.
    const returnArrow=optionalRoutes.has(t.route)&&arrow.textContent.trim()==='→';
    if(returnArrow&&ordinaryContrast.matches&&ar.width>=12&&ar.height>=12){
     const half=Math.min(7,ar.width*.36,ar.height*.36),head=Math.min(4,half*.7),g=phase('E');
     const line=svgEl('path',{d:`M ${cx-half} ${cy} H ${cx+half} M ${cx+half-head} ${cy-head} L ${cx+half} ${cy} ${cx+half-head} ${cy+head}`,fill:'none',stroke:getComputedStyle(arrow).color,'stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round',pathLength:100,'stroke-dasharray':100,'stroke-dashoffset':100});g.append(line);
     svg.setAttribute('data-og-optics','V');
     // Restore native arrow before the phase finishes; stop() cancels both.
     arrowAnimation=arrow.animate([{opacity:0},{opacity:0,offset:.82},{opacity:1}],{duration:p.first,iterations:1,fill:'none'});
     animate(line,[{strokeDashoffset:100,opacity:1},{strokeDashoffset:0,opacity:1,offset:.48},{strokeDashoffset:0,opacity:1,offset:.82},{strokeDashoffset:0,opacity:0}],p.first);
     animate(g,[{opacity:1},{opacity:1}],p.first);
    }else{arrowAnimation=arrow.animate([{transform:'translateX(0)'},{transform:down?'translateY(4px)':'translateX(4px)',offset:.5},{transform:'translateX(0)'}],{duration:p.first,iterations:1});}
   }
   else{const g=phase('J');arrowAnimation=arrow.animate([{opacity:0},{opacity:0}],{duration:p.first,iterations:1,fill:'none'});const count=optics&&t.level===2?2:3,width=Math.min(6,ar.width/3,ar.height/3),height=Math.min(6,ar.height/3,ar.width/3);if(optics)svg.setAttribute('data-og-optics','P');for(let i=0;i<count;i++){const x=(i-(count-1)/2)*width,chevron=svgEl('path',{d:`M ${cx+x-width*.45} ${cy-height} l ${width*.85} ${height} l ${-width*.85} ${height}`,fill:'none',stroke:optics?optics[i===0?0:2]:lightInk?'#eaf8ff':'#126bc8','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round',opacity:.25});if(down)chevron.setAttribute('transform',`rotate(90 ${cx} ${cy})`);g.append(chevron);animate(chevron,[{opacity:.25},{opacity:1,offset:.5},{opacity:.25}],900,i*180);}animate(g,[{opacity:1},{opacity:1}],p.first);}
  }
  document.body.append(svg);overlay=svg;active=t;anchor=target;
  // Recheck the anchor before each painted frame, including layout changes without a scroll event.
  // No record reads, storage writes or new animation allocation in this lightweight geometry check.
  const shownHash=location.hash;
  const stableBox=(a,b)=>Math.abs(a.left-b.left)<=1&&Math.abs(a.top-b.top)<=1&&Math.abs(a.width-b.width)<=1&&Math.abs(a.height-b.height)<=1;
  const geometryCheck=safe(()=>{geometryFrame=null;if(active!==t||anchor!==target||overlay!==svg)return;if(location.hash!==shownHash){stop();return;}const next=target.getBoundingClientRect();if(!target.isConnected||!stableBox(next,r)){stop();scrolling=true;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{scrolling=false;afterRender();},180);return;}geometryFrame=requestAnimationFrame(geometryCheck);});
  geometryFrame=requestAnimationFrame(geometryCheck);
  // Revalidate throughout every cycle, not only its first frame; no data writes.
  const validate=safe(()=>{visibleTimer=null;const d=snapshot(),nr=rect(anchor);if(active!==t||anchor!==d.targets[t.anchor]||!nr||Math.abs(nr.left-r.left)>1||Math.abs(nr.top-r.top)>1||Math.abs(nr.width-r.width)>1||Math.abs(nr.height-r.height)>1||!t.when(d)||!read()||blocked(d)||state.history[t.id]?.dismissed){stop();afterRender();return;}visibleTimer=setTimeout(validate,300);});visibleTimer=setTimeout(validate,300);
  if(!reduced){finishTimer=setTimeout(safe(()=>{if(t.level===3)completedHints.add(t.id);stop();afterRender();}),p.duration);}else wake(30000);
  return true;
 }
 function wake(ms){if(wakeTimer!==null)clearTimeout(wakeTimer);wakeTimer=setTimeout(safe(()=>{wakeTimer=null;afterRender();}),Math.max(50,ms));}

 function settings(c){const details=app.querySelector('[data-settings-item="guide"]');if(!details||details.querySelector('.og-settings'))return;const box=document.createElement('div');box.className='og-settings';box.dataset.onboardLocalized='';box.innerHTML=`<label class="og-setting-row"><span><strong>${c.english?'Automatic operation hints':'操作ガイド'}</strong><small>${c.english?'Show hints when relevant. Manual help remains available.':'必要な場面で自動案内します。手動のヘルプは引き続き使えます。'}</small></span><input type="checkbox" aria-label="${c.english?'Automatic operation hints':'操作ガイド'}" ${state.enabled&&!fault?'checked':''} ${fault?'disabled':''}></label><button type="button" class="og-reset" ${fault?'disabled':''}>${c.english?'Reset hint preferences':'ガイド個別設定をリセット'}</button><p role="status" class="og-setting-status">${fault?(c.english?'Guide settings cannot be read.':'ガイド設定を確認できません。'):''}</p>`;
 (details.querySelector('.s2-item-content')||details).append(box);const input=box.querySelector('input'),status=box.querySelector('[role=status]');
 const motion=app.querySelector('[data-settings-motion]')?.closest('.s2-choice-row');
 if(motion){
  const jump=document.createElement('button');
  jump.type='button';jump.className='s2-inline-btn og-jump';jump.dataset.onboardLocalized='';
  jump.textContent=c.english?'Operation hint settings ›':'操作ガイドの設定へ ›';
  jump.addEventListener('click',()=>{
   if(!details.open)details.querySelector('summary')?.click();
   const target=input.disabled?list:input;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'center',behavior:'instant'});
  });
  motion.after(jump);
 }
 const error=()=>{status.textContent=c.english?'Could not save guide settings. Reload and try again.':'ガイド設定を保存できません。再読み込みして確認してください。';input.checked=state.enabled;stop();};input.addEventListener('change',()=>{if(!persist(transition(state,{type:'toggle',enabled:input.checked})))error();else if(!state.enabled)stop();});box.querySelector('button').addEventListener('click',()=>{if(!persist(transition(state,{type:'reset'})))error();else {visitedResults.clear();status.textContent=c.english?'Hint preferences reset. Your records are unchanged.':'ガイド設定をリセットしました。走行記録は変更していません。';}});const list=document.createElement('button');list.type='button';list.className='og-manual-open';list.textContent=c.english?'View operation guides':'操作ガイド一覧';box.insertBefore(list,box.querySelector('.og-reset'));list.addEventListener('click',()=>openLibrary(list,c));}
 function openLibrary(control,c){
  if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
  stop();
  const t=(ja,en)=>c.english?en:ja;
  const node=(tag,cls,text='')=>{
   const el=document.createElement(tag);
   el.className=cls;
   el.textContent=text;
   if(tag==='button')el.type='button';
   return el;
  };
  const dialog=node('dialog','og-detail-dialog'),header=node('header','og-library-head');
  const title=node('h2','og-library-title',t('操作ガイド一覧','Operation guides'));
  const close=node('button','og-detail-close',t('閉じる','Close'));
  const body=node('div','og-library-scroll'),status=node('p','og-library-status');
  dialog.dataset.onboardLocalized='';
  status.setAttribute('role','status');
  dialog.append(header,body);
  // Keep the original buttons, including their identity and scroll position.
  const topics=node('div','og-library-topics');
  const groups=[
   [t('記録と保存','Recording and saving'),id=>/^(home\.record|method\.|record\.|review\.)/.test(id)],
   [t('追加情報の入力','Optional details'),id=>id.endsWith('.return')],
   [t('結果・記事・メモ','Results, articles and notes'),()=>true]
  ];
  const sections=groups.map(([label])=>{
   const section=node('section','og-library-group');
   section.append(node('h3','og-group-title',label));
   topics.append(section);
   return section;
  });
  for(const id of ids){
   const label=names[id][c.english?1:0],button=node('button','og-topic',label);
   button.addEventListener('click',()=>detail(id,button));
   sections[groups.findIndex(([,matches])=>matches(id))].append(button);
  }
  function list(button,offset=0){
   dialog.setAttribute('aria-label',title.textContent);
   header.replaceChildren(title,close);
   body.replaceChildren(topics);
   body.scrollTop=offset;
   if(button){
    button.focus({preventScroll:true});
    const box=button.getBoundingClientRect(),view=body.getBoundingClientRect();
    if(box.top<view.top||box.bottom>view.bottom)button.scrollIntoView({block:'nearest'});
   }
  }
  function detail(id,button){
   const offset=body.scrollTop;
   const back=node('button','og-topic-back',t('一覧に戻る','All guides'));
   const heading=node('h2','og-library-title',button.textContent);
   const text=node('p','og-instruction',names[id][c.english?3:2]);
   const article=node('article','og-guide-copy'),options=node('div','og-guide-options');
   const toggle=node('button','og-dismiss');
   const refresh=()=>{
    const disabled=!!state.history[id]?.dismissed;
    toggle.textContent=disabled?t('この自動案内を再許可','Allow automatic hint again'):t('この自動案内を停止','Disable this automatic hint');
    toggle.disabled=fault;
   };
   refresh();
   status.textContent='';
   toggle.addEventListener('click',()=>{
    if(persist(transition(state,{type:state.history[id]?.dismissed?'allow':'dismiss',id}))){
     status.textContent=t('案内設定を更新しました。','Guide preference updated.');
    }else{
     stop();status.textContent=t('保存できません。自動案内を停止しました。','Could not save. Automatic hints stopped.');
    }
    refresh();
    status.scrollIntoView({block:'nearest'});
   });
   back.addEventListener('click',()=>list(button,offset));
   dialog.setAttribute('aria-label',heading.textContent);
   header.replaceChildren(back,close);
   article.append(heading,text);
   options.append(toggle,status);
   body.replaceChildren(article,options);
   body.scrollTop=0;
   heading.tabIndex=-1;
   heading.focus({preventScroll:true});
  }
  list();app.append(dialog);
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{
   dialog.remove();
   if(control.isConnected)control.focus({preventScroll:true});
  },{once:true});
  try{dialog.showModal();close.focus({preventScroll:true});}catch{dialog.remove();}
 }
 // Final optional profile screen only, independent of legal consent and profile values.
 function initialChoice(c){const form=app.querySelector('[data-onboard-profile-footer]')&&app.querySelector('.fu-profile-form');if(!form||form.querySelector('.og-initial-choice'))return;
  const row=document.createElement('div');row.className='og-initial-choice';row.dataset.onboardLocalized='';const label=document.createElement('label'),text=document.createElement('span'),input=document.createElement('input'),status=document.createElement('p');text.textContent=c.english?'Automatic operation hints':'操作ガイドを表示';input.type='checkbox';input.checked=state.enabled&&!fault;input.disabled=fault;input.dataset.ogInitial='';label.append(text,input);status.setAttribute('role','status');status.textContent=fault?(c.english?'Guide settings unavailable.':'ガイド設定を確認できません。'):'';row.append(label,status);form.append(row);
  input.addEventListener('change',()=>{if(!persist(transition(state,{type:'toggle',enabled:input.checked}))){input.checked=state.enabled&&!fault;input.disabled=fault;status.textContent=c.english?'Could not save. Automatic hints stopped.':'保存できません。自動案内を停止しました。';}else status.textContent='';});
 }
 function watch(){const root=app.querySelector('#activity-result')?.shadowRoot||app.querySelector('#activity-history')?.shadowRoot||app.querySelector('#inquiry-root')||app.querySelector('#activity-result');if(root===observedRoot)return;observer?.disconnect();observedRoot=root;if(root){observer=new MutationObserver(()=>afterRender());observer.observe(root,{childList:true,subtree:true});}}
 function sync(){
  // Skip costly target/geometry reads while the picker owns the interaction.
  if(route==='exploration-tree'&&lastHash===location.hash&&app.querySelector('[data-xv2-select-run][aria-busy="true"],dialog.rfv2-dialog[open]')){stop();return;}
  const c0=context();
  // A new hash can precede replacement of the outgoing DOM during an async read.
  if(c0.renderedHash!==location.hash){stop();return;}
  if(route!==c0.route||lastHash!==location.hash){stop();route=c0.route;lastHash=location.hash;completedHints.clear();optionalEngaged=homeEngaged=reportEngaged=historyEngaged=false;visitScreen=null;resultEngaged=false;articleEngaged=false;articleKey=null;userScrollUntil=0;if(route!=='exploration-tree'&&route!=='result')pendingExplore=null;state=transition(state,{type:'visit'});}watch();
  if(route==='exploration-tree'&&pendingExplore&&c0.exploreRecordKey===pendingExplore){if(visitedResults.size>=500)visitedResults.clear();visitedResults.add(pendingExplore);pendingExplore=null;}
  const currentArticle=app.querySelector('.xv2-screen[data-xv2-page="article"] [data-v2-article]')?.dataset.v2Article||null;
  const key=currentArticle?`${c0.exploreRecordKey||''}:${currentArticle}`:null;
  const screen=app.querySelector('.xv2-screen')?.dataset.xv2Page||null;if(screen!==visitScreen){completedHints.delete('explore.complete');visitScreen=screen;}
  if(key!==articleKey){articleKey=key;articleEngaged=false;userScrollUntil=0;}
  if(fault){stop();if(c0.route==='settings'){read();settings(c0);}return;}
  if(!read()){stop();return;}const c=snapshot();
  if(c.blocked){stop();initialChoice(c);return;}if(c.route==='settings'){stop();settings(c);return;}
  if(blocked(c)||(route==='exploration-tree'&&app.querySelector('[data-xv2-select-run][aria-busy="true"]'))){stop();return;}
  const t=eligible(c,state);
  if(active){if(active!==t||anchor!==c.targets[active.anchor]||!rect(anchor)){stop();}else{if(!finishTimer)wake(30000);return;}}
  if(t){show(t,c);}
  else if(c.route==='home')wake(30000); // local date rollover without background polling
 }
 // App calls this on actual navigation/validation/save; no historical suppression.
 const used=safe(id=>{if(active?.id===id)stop();afterRender();});
 const safeSync=safe(sync);
 function afterRender(){if(runtimeFault||pending)return;pending=true;try{requestAnimationFrame(()=>{pending=false;safeSync();});}catch{pending=false;runtimeFault=true;stop();}}
 function quiet(){stop();}
 app.addEventListener('toggle',e=>{if(e.target.open)stop();else afterRender();},true);
 app.addEventListener('pointerdown',()=>{userScrollUntil=Date.now()+2500;stop();},true);
 window.addEventListener('wheel',()=>{userScrollUntil=Date.now()+1000;stop();},{passive:true});
 window.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','End','Home',' '].includes(e.key)){userScrollUntil=Date.now()+1000;stop();}},{capture:true});
 const engage=e=>{const path=e.composedPath(),inMain=path.some(x=>x instanceof Element&&x.matches('.main-content')),control=path.some(x=>x instanceof Element&&x.matches('button,input,select,textarea,summary,a[href]'));
  if(!inMain||path.some(x=>x instanceof Element&&x.matches('dialog,[data-home-overlay],.rl-screen-help,.rv-screen-help,.rr-screen-help')))return;
  if(optionalRoutes.has(route)&&control)optionalEngaged=true;
  if(route==='home'&&path.some(x=>x instanceof Element&&x.matches('.hx-latest'))&&!path.some(x=>x instanceof Element&&x.matches('a[href]')))homeEngaged=true;
  if(route==='result'&&path.some(x=>x instanceof Element&&x.matches('[data-unified-reflection]'))&&!path.some(x=>x instanceof Element&&x.matches('a[href]')))reportEngaged=true;
  if(route==='history'&&path.some(x=>x instanceof Element&&x.matches('[data-select-id]')))historyEngaged=true;
  if(route==='history'&&path.some(x=>x instanceof Element&&x.matches('[data-detail-back]')))historyEngaged=false;
 };
 app.addEventListener('input',e=>{engage(e);afterRender();},true);app.addEventListener('change',e=>{engage(e);afterRender();},true);
 app.addEventListener('click',e=>{engage(e);const path=e.composedPath();
  // Keyboard activation may have no preceding pointerdown. Retire the article
  // guide before the async run picker transfers focus. Keep normal rechecks.
  if(route==='exploration-tree'&&path.some(x=>x instanceof Element&&x.hasAttribute('data-xv2-select-run')))stop();
  const target=path.find(x=>x instanceof Element&&x.matches('[data-result-knowledge="explore"]'));if(route==='result'&&target&&!e.defaultPrevented&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey)pendingExplore=recordKey(target.getAttribute('href'));if(route==='result'&&!target&&path.some(x=>x instanceof Element&&x.id==='activity-result'))resultEngaged=true;if(route==='exploration-tree'&&articleKey&&path.some(x=>x instanceof Element&&x.matches('.xv2-article')))articleEngaged=true;afterRender();},true);
 const onGeometry=e=>{stop();if(e?.type==='scroll'&&Date.now()<userScrollUntil){if(route==='result')resultEngaged=true;if(route==='exploration-tree'&&articleKey)articleEngaged=true;}scrolling=true;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{scrolling=false;afterRender();},180);};
 window.addEventListener('scroll',onGeometry,{passive:true});app.addEventListener('scroll',onGeometry,{capture:true,passive:true});window.addEventListener('resize',onGeometry,{passive:true});window.visualViewport?.addEventListener?.('resize',onGeometry,{passive:true});window.visualViewport?.addEventListener?.('scroll',onGeometry,{passive:true});
 window.addEventListener('storage',e=>{if(e.key!==GUIDE_KEY&&e.key!==null)return;stop();read();for(const dialog of app.querySelectorAll('.og-detail-dialog[open]'))dialog.close();for(const input of app.querySelectorAll('.og-setting-row input,[data-og-initial]')){input.checked=state.enabled&&!fault;input.disabled=fault;}afterRender();},{passive:true});
 window.addEventListener('focus',afterRender);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else afterRender();});
 // pwa.js appends/removes its notification directly under body. Observe only that scope.
 try{const noticeObserver=new MutationObserver(safe(records=>{if(records.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&n.id==='app-update-notice'))){if(updateNoticeOpen())stop();else afterRender();}}));
 noticeObserver.observe(document.body,{childList:true});}catch{runtimeFault=true;stop();return noop;}
 guardMedia(motion);guardMedia(forced);guardMedia(ordinaryContrast);
 app.addEventListener('focusout',()=>afterRender());app.addEventListener('focusin',e=>{if(e.target.matches?.('input,textarea,select,[contenteditable=true]'))stop();});
 return {afterRender,used,stop,quiet};
}
