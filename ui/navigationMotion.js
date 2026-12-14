// RunLoad navigation: progressive enhancement of existing links and result buttons.
// No data access, route generation, storage writes or automatic selection.
const bound = new WeakMap();
const states = new Map();
const objectStates = new WeakMap();
const handoffs = new Map();
const objectHandoffs = new WeakMap();
const handoffFor = key => typeof key === "object" && key !== null ? objectHandoffs : handoffs;
const HANDOFF_MS = 500;
const stateFor = key => typeof key === "object" && key !== null ? objectStates : states;
const limit = (value, lo, hi) => Math.max(lo, Math.min(hi,value));
export const GESTURE = Object.freeze({ lock: 12, ratio: 1.35, commit: 42, edge: 24 });
export function direction(dx,dy){
  if(Math.max(Math.abs(dx),Math.abs(dy))<GESTURE.lock)return 'pending';
  return Math.abs(dx)>=Math.abs(dy)*GESTURE.ratio?'horizontal':Math.abs(dy)>=Math.abs(dx)*GESTURE.ratio?'vertical':'pending';
}
export function nearestItem(items,x){
  return items.reduce((best,item)=>!best||Math.abs(item.center-x)<Math.abs(best.center-x)?item:best,null);
}
const reduceMotion=()=>document.documentElement.classList.contains('rl-reduce-motion')||window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-contrast: more)').matches;
const editingField=()=>{
  let field=document.activeElement;
  while(field?.shadowRoot?.activeElement)field=field.shadowRoot.activeElement;
  return Boolean(field?.matches?.('textarea,select,input:not([type="button"],[type="checkbox"],[type="radio"],[type="range"]),[contenteditable="true"]'));
};
const settleDuration=(from,to)=>Math.round(limit(155+Math.abs(from[0]-to[0])*.36,165,235));
const visible=el=>el.getClientRects().length>0&&!el.closest('[hidden],[inert]');
const enabled=el=>visible(el)&&!el.matches('[disabled],[aria-disabled="true"]');
const active=el=>el.matches('[aria-current="page"],[aria-pressed="true"],[aria-selected="true"]');
const keyOf=el=>el.getAttribute('href')||el.dataset.tab||el.dataset.switch||el.dataset.view||el.dataset.historyScope||el.dataset.recordSource||el.dataset.recordKind||el.id||'';
const bodyExcluded='a,button,input,select,textarea,label,summary,details,svg,canvas,[contenteditable],[role="button"],[role="slider"],[role="dialog"],[data-no-swipe]';
function blockedBody(target,area){
  if(!(target instanceof Element)||target.closest(bodyExcluded))return true;
  for(let el=target;el&&el!==area;el=el.parentElement){
    if(el.scrollWidth>el.clientWidth+2&&/auto|scroll/.test(getComputedStyle(el).overflowX))return true;
  }
  const selection=area.ownerDocument.getSelection();
  return Boolean(selection&&!selection.isCollapsed);
}
export function bindSlideNavigation(group,{selector,scopeKey='primary',allow=()=>true,body=null,scrollFeedback=false,useSurfaceElement=false}={}){
  if(!group||bound.has(group))return;
  let gesture=null, clickBlockUntil=0, current=null, pendingClick=null, resize, observer, disposed=false, settleTimer=0, labelTimer=0, scrollFrame=0, preview=null;
  const controller=new AbortController();
  let tapPointer=null;
  // The consultation workspace uses a real surface with explicit time-based
  // interpolation. Start its clock on the first timer update so opening
  // a large preview cannot consume the animation before it is painted.
  // Other navigation surfaces retain their existing CSS motion.
  const surface=useSurfaceElement?group.ownerDocument.createElement('span'):null;
  if(surface){surface.setAttribute('data-slide-surface','');surface.setAttribute('aria-hidden','true');group.prepend(surface);group.setAttribute('data-slide-element','');}
  let surfacePosition=null,surfaceTarget=null,surfaceTick=0;
  const stopSurfaceMotion=()=>{
    clearInterval(surfaceTick);
    surfaceTick=0;
    surface?.removeAttribute('data-slide-animating');
  };
  function drawSurface(v){
    surfacePosition=v;
    surface.style.width=`${v[2]}px`;surface.style.height=`${v[3]}px`;
    surface.style.transform=`translate3d(${v[0]}px,${v[1]}px,0)`;
  }
  function moveSurface(next){
    const immediate=!surfacePosition||disposed||!group.isConnected||group.hasAttribute('data-slide-dragging')||group.hasAttribute('data-slide-initial')||reduceMotion();
    const same=surfaceTarget&&next.every((v,i)=>Math.abs(v-surfaceTarget[i])<.01);
    if(same&&!immediate)return;
    const from=paintedPosition();
    stopSurfaceMotion();surfaceTarget=next;
    if(immediate||!from||next.every((v,i)=>Math.abs(v-from[i])<.01)){drawSurface(next);return;}
    const duration=settleDuration(from,next);
    surface.setAttribute('data-slide-animating','');
    const finish=()=>{stopSurfaceMotion();if(!disposed&&group.isConnected)drawSurface(next);};
    let start;
    const tick=()=>{
      if(disposed||!group.isConnected){stopSurfaceMotion();return;}
      if(reduceMotion()){finish();return;}
      const now=performance.now();
      start??=now-16;
      const t=limit((now-start)/duration,0,1);
      if(t>=1){finish();return;}
      const eased=1-Math.pow(1-t,3);
      drawSurface(from.map((v,i)=>v+(next[i]-v)*eased));
    };
    surfaceTick=setInterval(tick,16);
  }
  const buttons=()=>[...group.querySelectorAll(selector)].filter(enabled);
  function geometry(){
    const rect=group.getBoundingClientRect();
    const items=buttons().map(el=>{const r=el.getBoundingClientRect();return {el,x:r.left-rect.left,y:r.top-rect.top,w:r.width,h:r.height,center:r.left-rect.left+r.width/2};});
    items.sort((a,b)=>a.center-b.center);
    const single=items.length>1&&items.every(i=>i.w>0&&i.h>0&&Math.abs(i.y-items[0].y)<3);
    return {rect,items,single};
  }
  function setGeometry([x,y,w,h]){
    group.style.setProperty('--slide-x',`${x}px`);
    group.style.setProperty('--slide-y',`${y}px`);
    group.style.setProperty('--slide-w',`${w}px`);
    group.style.setProperty('--slide-h',`${h}px`);
  }
  function paint(item,center=item?.center){
    if(!item){group.removeAttribute('data-slide-indicator');if(surface){stopSurfaceMotion();surfacePosition=null;surfaceTarget=null;}return;}
    group.setAttribute('data-slide-indicator','');
    const position=[center-item.w/2+3,item.y+2,Math.max(0,item.w-6),Math.max(0,item.h-4)];
    setGeometry(position);
    if(surface)moveSurface(position);
  }
  function paintedPosition(){
    if(surface)return surfacePosition?.slice()??null;
    if(typeof getComputedStyle!=='function'||typeof DOMMatrixReadOnly!=='function')return null;
    const style=getComputedStyle(group,'::before');
    if(!style.transform||style.transform==='none')return null;
    const {m41,m42}=new DOMMatrixReadOnly(style.transform);
    return [m41,m42,parseFloat(style.width),parseFloat(style.height)];
  }
  function refresh({initial=false}={}){
    if(gesture||disposed)return;
    const {items,single}=geometry();
    const selected=items.filter(i=>active(i.el));
    current=selected.length===1?selected[0]:null;
    group.toggleAttribute('data-slide-ready',single);
    group.toggleAttribute('data-slide-gesture-allowed',single&&Boolean(current)&&allow());
    const memory=handoffFor(scopeKey), handoff=memory.get(scopeKey);
    if(!single||!current){memory.delete(scopeKey);clearTimeout(settleTimer);clearPreview();paint(null);return;}
    if(handoff&&performance.now()-handoff.at>HANDOFF_MS)memory.delete(scopeKey);
    else if(handoff&&keyOf(current.el)===handoff.target){memory.delete(scopeKey);clearTimeout(settleTimer);stateFor(scopeKey).set(scopeKey,keyOf(current.el));clearPreview();
      // A local selection may replace the entire shadow subtree. Carry its
      // visible starting geometry forward only when it fits the new rail.
      const p=handoff.position;
      group.style.setProperty('--slide-duration',`${handoff.duration}ms`);
      if(initial&&p&&!reduceMotion()&&p.every(Number.isFinite)&&p[0]>=0&&p[1]>=0&&p[0]+p[2]<=group.clientWidth+2&&p[1]+p[3]<=group.clientHeight+2){
        if(surface)drawSurface(p);
        else{
          group.setAttribute('data-slide-indicator','');
          group.setAttribute('data-slide-initial','');
          setGeometry(p);
          void getComputedStyle(group,'::before').transform;
          group.removeAttribute('data-slide-initial');
        }
      }
      paint(current);return;}
    else if(handoff&&!initial&&keyOf(current.el)===handoff.from&&items.some(i=>keyOf(i.el)===handoff.target))return;
    else if(handoff)memory.delete(scopeKey);
    clearPreview();
    if(initial){
      const previous=stateFor(scopeKey).get(scopeKey);const from=previous&&items.find(i=>keyOf(i.el)===previous);
      if(from&&from!==current&&!reduceMotion()){group.setAttribute('data-slide-initial','');paint(from);void group.offsetWidth;group.removeAttribute('data-slide-initial');}
    }
    stateFor(scopeKey).set(scopeKey,keyOf(current.el));
    paint(current);
  }
  function setPreview(el){if(preview===el)return;preview?.removeAttribute('data-slide-preview');preview=el;preview?.setAttribute('data-slide-preview','');}
  function clearPreview(){group.removeAttribute('data-slide-dragging');setPreview(null);}
  const settleLabels=duration=>{
    if(disposed||!scrollFeedback||reduceMotion())return;
    clearTimeout(labelTimer);
    group.setAttribute('data-slide-label-settling','');
    labelTimer=setTimeout(()=>group.removeAttribute('data-slide-label-settling'),duration+45);
  };
  function settle(item,from){
    const target=keyOf(item.el),previous=keyOf(from.el);
    if(!target||target===previous)return;
    // Read the painted geometry on commit only. The router or tab renderer
    // can replace this group during the same click.
    const position=!reduceMotion()&&group.hasAttribute('data-slide-indicator')?paintedPosition():null;
    const memory=handoffFor(scopeKey);
    const duration=settleDuration(position||[from.x],[item.x]);
    group.style.setProperty('--slide-duration',`${duration}ms`);
    settleLabels(duration);
    const next={target,from:previous,at:performance.now(),position,duration};
    memory.set(scopeKey,next);setPreview(item.el);
    paint(item);
    if(position&&!surface)void getComputedStyle(group,'::before').transform;
    clearTimeout(settleTimer);settleTimer=setTimeout(()=>{if(memory.get(scopeKey)===next)memory.delete(scopeKey);refresh();},HANDOFF_MS);
  }
  function cancel(suppress=false,restore=true){const g=gesture;gesture=null;clearPreview();if(g&&(g.locked||suppress===true))clickBlockUntil=performance.now()+350;
    if(g&&g.element.hasPointerCapture?.(g.id))try{g.element.releasePointerCapture(g.id);}catch{}
    if(restore){if(g?.locked)settleLabels(235);refresh();}}
  function start(e,source){
    if(gesture){if(e.pointerId!==gesture.id)cancel(true);return;}
    if(disposed||!e.isPrimary||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    if(source==='bar'){
      clickBlockUntil=0;
      tapPointer=null;
      if(scrollFeedback&&e.target.closest(selector)&&
        (editingField()||!allow()||!group.hasAttribute('data-slide-gesture-allowed'))){
        tapPointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
        return;
      }
    }
    if(editingField()||!allow())return;
    const memory=handoffFor(scopeKey);if(memory.has(scopeKey)){memory.delete(scopeKey);clearTimeout(settleTimer);}
    clickBlockUntil=0; // A genuinely new pointer sequence is not the suppressed click of the old drag.
    const {rect,items,single}=geometry();const activeItems=items.filter(i=>active(i.el));
    if(!single||activeItems.length!==1)return;
    const selected=activeItems[0];
    if(source==='body'&&(e.pointerType==='mouse'||e.clientX<GESTURE.edge||e.clientX>window.innerWidth-GESTURE.edge||blockedBody(e.target,body)))return;
    // A bar drag starts on a destination; no gesture from a blank margin.
    if(source==='bar'&&!items.some(i=>i.el.contains(e.target)))return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,source,rect,items,selected,locked:false,candidate:selected,element:source==='bar'?group:body};
  }
  function movedFromTap(e){
    return Math.max(Math.abs(e.clientX-tapPointer.x),Math.abs(e.clientY-tapPointer.y))>=GESTURE.lock;
  }
  function move(e){
    if(tapPointer?.id===e.pointerId){tapPointer.moved||=movedFromTap(e);return;}
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    if(editingField()||!allow()){cancel();return;}
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.locked){const d=direction(dx,dy);if(d==='vertical'){cancel(true);return;}if(d!=='horizontal')return;g.locked=true;group.setAttribute('data-slide-dragging','');try{g.element.setPointerCapture(e.pointerId);}catch{}}
    if(e.cancelable)e.preventDefault();
    if(g.source==='bar'){
      const center=limit(e.clientX-g.rect.left,g.items[0].center,g.items.at(-1).center);
      g.candidate=nearestItem(g.items,center);paint(g.candidate,center);
    }else{
      const index=g.items.indexOf(g.selected),next=limit(index+(dx<0?1:-1),0,g.items.length-1);
      g.candidate=g.items[next];const progress=limit(Math.abs(dx)/110,0,1);
      paint(g.selected,g.selected.center+(g.candidate.center-g.selected.center)*progress);
    }
    setPreview(g.candidate.el);
  }
  function finish(e){
    if(tapPointer?.id===e.pointerId){
      // A wrap can keep a full drag within one link's hit area.
      if(tapPointer.moved||movedFromTap(e))clickBlockUntil=performance.now()+350;
      tapPointer=null;
      return;
    }
    const g=gesture;if(!g||g.id!==e.pointerId)return;
    if(!g.locked){cancel(Math.max(Math.abs(e.clientX-g.x),Math.abs(e.clientY-g.y))>=GESTURE.lock);return;}
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    const within=e.clientY>=g.rect.top-32&&e.clientY<=g.rect.bottom+32;
    const commit=!editingField()&&allow()&&g.selected.el.isConnected&&active(g.selected.el)&&Math.abs(dx)>=(g.source==='body'?GESTURE.commit:GESTURE.lock)&&Math.abs(dx)>=Math.abs(dy)*GESTURE.ratio&&(g.source==='body'||within)&&g.candidate!==g.selected&&enabled(g.candidate.el);
    const target=g.candidate.el;
    cancel(false,!commit);
    if(commit){settle(g.candidate,g.selected);pendingClick=target;try{target.click();}finally{pendingClick=null;queueMicrotask(()=>refresh());}}
  }
  function click(e){
    if(pendingClick&&e.target.closest(selector)===pendingClick)return;
    if(e.isTrusted&&e.detail!==0&&performance.now()<clickBlockUntil){e.preventDefault();e.stopImmediatePropagation();clickBlockUntil=0;return;}
    const target=e.target.closest(selector);if(!target||!group.contains(target)||!enabled(target))return;
    // Existing click handler/anchor remains authoritative. This only paints.
    if(!e.defaultPrevented&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
      if(scrollFeedback&&e.isTrusted&&!group.hasAttribute('data-slide-gesture-allowed')&&!reduceMotion()){
        const pressed=target.animate([{outlineWidth:'2px',outlineStyle:'solid',outlineOffset:'-3px'},
          {outlineWidth:'0px',outlineStyle:'solid',outlineOffset:'-3px'}],{duration:210,easing:'ease-out'});
        pressed.onfinish=()=>pressed.cancel();
      }
      const item=geometry().items.find(i=>i.el===target);
      if(item&&current&&item.el!==current.el&&group.hasAttribute('data-slide-ready'))settle(item,current);
    }
    // Actual active state (not the pointer preview) owns the final indicator.
    queueMicrotask(()=>refresh());
  }
  function attach(el,source){
    const signal=controller.signal;
    el.addEventListener('pointerdown',e=>start(e,source),{signal});
    el.addEventListener('pointermove',move,{passive:false,signal});
    el.addEventListener('pointerup',finish,{signal});
    el.addEventListener('pointercancel',e=>{
      if(tapPointer?.id===e.pointerId)tapPointer=null;
      cancel(true);
    },{signal});
    // Touch starts with implicit capture on the button. Transferring it to the bar
    // bubbles a lostpointercapture from that button; only losing our own capture cancels.
    el.addEventListener('lostpointercapture',e=>{if(gesture?.id===e.pointerId&&e.target===gesture.element&&!gesture.element.hasPointerCapture?.(e.pointerId))cancel(true);},{signal});
    el.addEventListener('pointerleave',()=>{if(gesture&&!gesture.locked)cancel(true);},{signal});
    el.addEventListener('click',click,{capture:true,signal});
  }
  attach(group,'bar');
  // Native HTML link dragging can cancel a mouse pointer gesture on the rail.
  group.addEventListener('dragstart',e=>{if(group.matches('.mobile-nav')&&e.target.closest?.('a.mobile-link')||gesture&&allow())e.preventDefault();},{signal:controller.signal});
  if(body){body.setAttribute('data-slide-body','');attach(body,'body');}
  group.setAttribute('data-slide-navigation','');
  const updateClearance=()=>{
    if(!scrollFeedback||!group.parentElement?.style)return;
    const box=group.getBoundingClientRect();
    const space=box.height>0?Math.max(0,innerHeight-box.top):0;
    if(group.matches('.mobile-nav'))group.ownerDocument.documentElement.style.setProperty('--rl-rail-room',space>0?Math.ceil(space+16)+'px':'0px');
    group.parentElement.style.setProperty('--rl-nav-clearance',`${space}px`);
  };
  if(scrollFeedback){
    updateClearance();
    const update=()=>{scrollFrame=0;if(!disposed)group.toggleAttribute('data-motion-scrolled',window.scrollY>16);};
    window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(update);},{passive:true,signal:controller.signal});update();
  }
  refresh({initial:true});
  if(typeof ResizeObserver==='function'){
    resize=new ResizeObserver(()=>{if(!group.isConnected){resize.disconnect();return;}if(gesture)cancel();updateClearance();refresh();});resize.observe(group);buttons().forEach(el=>resize.observe(el));
  }
  if(typeof MutationObserver==='function'){
    observer=new MutationObserver(()=>{if(gesture)cancel(true);else refresh();});
    observer.observe(group,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-current','aria-pressed','aria-selected','aria-disabled','disabled','hidden','inert']});
  }
  const dispose=()=>{disposed=true;controller.abort();clearTimeout(settleTimer);clearTimeout(labelTimer);if(scrollFrame)cancelAnimationFrame(scrollFrame);resize?.disconnect();observer?.disconnect();cancel();group.removeAttribute('data-motion-scrolled');
    for(const attr of ['data-slide-navigation','data-slide-ready','data-slide-gesture-allowed','data-slide-indicator','data-slide-initial','data-slide-label-settling'])group.removeAttribute(attr);
    for(const prop of ['--slide-x','--slide-y','--slide-w','--slide-h','--slide-duration'])group.style.removeProperty?.(prop);
    stopSurfaceMotion();surface?.remove();group.removeAttribute('data-slide-element');
    body?.removeAttribute('data-slide-body');
  };
  bound.set(group,dispose);
  return dispose;
}
export function disposeSlideNavigation(group){bound.get(group)?.();bound.delete(group);}

// Deliberate opt-in only. Reuses the original action of view-switch controls;
// only explicit, exclusive filter and anatomy-direction rails are added;
// never bind inputs, article chapters, save/share actions or anatomy graphics.
const SECONDARY_STYLE=`
 [data-slide-element]>[data-slide-surface]{display:none;}
@media screen and (forced-colors:none) and (prefers-contrast:no-preference){
 [data-rl-view-switch][data-slide-navigation]{--rl-nav-motion:var(--slide-duration,235ms) cubic-bezier(.24,.87,.32,1)}
}
@media screen and (max-width:800px){
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]{position:relative;isolation:isolate;border-radius:18px;padding:3px;gap:4px;background:var(--rl-view-track,var(--rl-control-track));border:1px solid var(--rl-view-line,var(--rl-theme-control-border));box-shadow:var(--rl-material-track-shadow,inset 0 1px 2px #0001);}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-gesture-allowed]{touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]::before,:is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-element][data-slide-ready][data-slide-indicator]>[data-slide-surface]{content:'';position:absolute;pointer-events:none;z-index:-1;top:0;left:0;width:var(--slide-w);height:var(--slide-h);transform:translate3d(var(--slide-x),var(--slide-y),0);border-radius:13px;box-sizing:border-box;background:var(--rl-view-selection,var(--rl-control-choice-bg));border:1px solid var(--rl-view-selected-line,var(--rl-theme-selected-border));background-image:linear-gradient(155deg,var(--rl-material-selection-glint,transparent),transparent 68%);box-shadow:var(--rl-material-selection-shadow,0 3px 8px #0002,inset 0 1px 0 #fff4);transition:transform var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1)),width var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1)),height var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1));}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-element]::before{content:none!important;display:none!important;}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-element][data-slide-ready][data-slide-indicator]>[data-slide-surface]{display:block;transition:none!important;}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]>button{min-height:44px;background:transparent!important;box-shadow:none!important;border-color:transparent!important;color:var(--rl-view-ink,var(--rl-theme-text))!important;border-radius:12px;}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]>button:is([aria-pressed=true],[data-slide-preview]){color:var(--rl-view-selected-ink,var(--rl-theme-selected-text))!important;}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]>button[aria-pressed=true]{font-weight:800;text-decoration:none;}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]>button:focus-visible{outline:2px solid var(--rl-view-focus,var(--rl-theme-focus));outline-offset:-3px;}
 :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch]):is([data-slide-dragging],[data-slide-initial])::before,:is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch]):is([data-slide-dragging],[data-slide-initial])>[data-slide-surface]{transition:none!important;}
 @media(prefers-reduced-motion:no-preference) and (forced-colors:none) and (prefers-contrast:no-preference){:is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready]:not([data-slide-dragging])>button:active{scale:.98;transition:scale var(--rl-motion-press,120ms ease-out);}}
 :host-context(.rl-reduce-motion) [data-rl-view-switch]>button:active,:root.rl-reduce-motion [data-rl-view-switch]>button:active{scale:1!important;transition:none!important;}
}
@media(prefers-reduced-motion:reduce){:is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])::before,:is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])>[data-slide-surface]{transition:none!important;}}
 :root.rl-reduce-motion :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])::before,:root.rl-reduce-motion :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])>[data-slide-surface],:host-context(.rl-reduce-motion) :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])::before,:host-context(.rl-reduce-motion) :is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])>[data-slide-surface]{transition:none!important;}
@media(forced-colors:active){:is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]::before,:is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]>[data-slide-surface]{background:Canvas!important;border:2px solid Highlight!important;box-shadow:none!important;}:is(#app .cp-app [data-rl-view-switch],[data-rl-view-switch])[data-slide-ready][data-slide-indicator]>button[aria-pressed=true]{outline:2px solid Highlight!important;outline-offset:-3px;}}
`;
export function bindViewSwitch(group,{selector=':scope > button',scopeKey=group,allow=()=>true,styleRoot=group?.getRootNode(),useSurfaceElement=group?.matches('.cp-mobile-switch')}={}){
  if(!group||!styleRoot)return;
  const target=styleRoot.nodeType===9?styleRoot.head:styleRoot;
  if(!target.querySelector('style[data-rl-view-switch-style]')){
    const style=group.ownerDocument.createElement('style');style.dataset.rlViewSwitchStyle='';
    style.textContent=SECONDARY_STYLE;target.append(style);
  }
  group.setAttribute('data-rl-view-switch','');
  // Pass a simple selector to closest(); direct-child scope is enforced by the call site.
  const query=selector===':scope > button'?'button':selector;
  return bindSlideNavigation(group,{selector:query,scopeKey,useSurfaceElement,allow:()=>group.isConnected&&window.matchMedia('(max-width:800px)').matches&&!group.closest('[hidden],[inert]')&&!document.querySelector('dialog[open],[role=dialog][aria-modal=true],[data-gps-consent-overlay]')&&!group.getRootNode().querySelector('dialog[open],[role=dialog][aria-modal=true]')&&allow()});
}
export function disposeViewSwitch(group){disposeSlideNavigation(group);group?.removeAttribute('data-rl-view-switch');}

// Only plain browsing routes receive an entrance cue. No delay, no layout
// transform, no duplicate view, no effect on form, GPS or restoration routes.
const BROWSE_ROUTES=new Set(['#/home','#/history','#/exploration-tree']);
export function markRouteArrival(app,previous,destination){
  if(previous===destination||!BROWSE_ROUTES.has(previous)||!BROWSE_ROUTES.has(destination)||reduceMotion()||app.querySelector('[role=dialog][aria-modal=true],dialog[open],[data-gps-consent-overlay]'))return false;
  const main=app.querySelector('.main-frame>.main-content');if(!main)return false;
  main.setAttribute('data-motion-arrival','');return true;
}
