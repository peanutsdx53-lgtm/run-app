import {bindSlideNavigation,disposeSlideNavigation,bindViewSwitch,disposeViewSwitch} from './navigationMotion.js';
const directionKeys=new WeakMap();
const CSS=`
/* The two rails have separate available widths and both keep a tap fallback. */
:host .rv4-app{container:result-tabs / inline-size}
:host .rv4-app .rv4-body{container:result-direction / inline-size}
@container result-tabs (max-width:17rem){
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs{
  display:grid;grid-template-columns:minmax(0,1fr);gap:4px;
 }
}
:host .rv4-app :is(.rv4-mobile-tabs,.rv4-view-tabs)>button{text-wrap:balance}

:host([data-result-theme]) .rv4-body .rv4-view-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;max-width:28rem;box-sizing:border-box;padding:4px;gap:4px;background:var(--rl-control-track);border:1px solid var(--rl-theme-control-border);border-radius:18px;}
:host([data-result-theme]) .rv4-body .rv4-view-tabs>button{width:100%;min-width:0;min-height:50px;padding-inline:4px;white-space:normal;}

@container result-direction (max-width:15rem){
 :host([data-result-theme]) .rv4-body .rv4-view-tabs{grid-template-columns:minmax(0,1fr);border-radius:14px}
}
@media screen and (forced-colors:none) and (prefers-contrast:no-preference){
 .rv4-mobile-tabs[data-slide-navigation]{--rl-nav-motion:var(--slide-duration,235ms) cubic-bezier(.24,.87,.32,1)}
}
@media print{:host .rv4-body .rv4-view-tabs{display:none!important;}}

@media screen and (max-width:800px){
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready]{background:var(--rl-control-track);}
 .rv4-app .rv4-mobile-tabs[data-slide-ready]{position:relative;isolation:isolate;border-radius:22px;box-shadow:var(--rl-material-track-shadow,inset 0 1px 2px #0001);}
 @media (min-height:560px){
  @container result-tabs (min-width:18rem){
   :host([data-result-theme]) .rv4-app .rv4-mobile-tabs{position:sticky;top:0;z-index:15}
   :host([data-result-theme]) .rv4-app [data-pane]{scroll-margin-top:70px}
  }
 }
 .rv4-app .rv4-mobile-tabs[data-slide-gesture-allowed]{touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;}
 .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]::before{content:'';position:absolute;pointer-events:none;z-index:-1;top:0;left:0;width:var(--slide-w);height:var(--slide-h);transform:translate3d(var(--slide-x),var(--slide-y),0);box-sizing:border-box;border-radius:17px;background:var(--rl-control-choice-bg,#24566a);border:1px solid var(--rl-theme-selected-border,#64b4bb);background-image:linear-gradient(155deg,var(--rl-material-selection-glint,transparent),transparent 68%);box-shadow:var(--rl-material-selection-shadow,0 3px 8px #0002,inset 0 1px 0 #fff4);transition:transform var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1)),width var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1)),height var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1));}
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button{background:transparent!important;box-shadow:none!important;border-color:transparent!important;-webkit-text-fill-color:currentColor!important;}
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button:is(.active,[data-slide-preview]){color:var(--rl-theme-selected-text)!important;-webkit-text-fill-color:currentColor!important;}
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button.active{text-decoration:none;}
 .rv4-app .rv4-mobile-tabs:is([data-slide-dragging],[data-slide-initial])::before{transition:none!important;}
 @media(prefers-reduced-motion:no-preference) and (forced-colors:none) and (prefers-contrast:no-preference){.rv4-app .rv4-mobile-tabs[data-slide-ready]:not([data-slide-dragging])>button:active{scale:.98;transition:scale var(--rl-motion-press,120ms ease-out);}}
 :host-context(.rl-reduce-motion) .rv4-app .rv4-mobile-tabs>button:active{scale:1!important;transition:none!important;}
 /* Swipe from the static summary only, not charts, controls or anatomy. */
 .rv4-app .rv4-hero[data-slide-body]{touch-action:pan-y pinch-zoom;}
}
/* Match the mobile navigation's direct ink: iOS compositing can lose difference blending. */
 @media screen and (max-width:800px) and (forced-colors:none) and (prefers-contrast:no-preference){
  :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]{
   --rl-control-track:var(--rl-inverse-track);--rl-control-choice-bg:var(--rl-inverse-fill);--rl-theme-selected-border:var(--rl-inverse-edge);--rl-theme-selected-text:var(--rl-inverse-ink);
   --rl-view-ink:var(--rl-inverse-focus-idle);--rl-view-selected-ink:var(--rl-inverse-ink);
   --rl-view-focus:var(--rl-inverse-focus-idle);--rl-theme-focus:var(--rl-inverse-focus-idle);
   --rl-material-selection-glint:var(--rl-inverse-gloss);--rl-material-selection-shadow:var(--rl-inverse-shadow);
  }
  :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button:not(:disabled,[aria-disabled="true"]){
   --rl-rail-ink:var(--rl-inverse-focus-idle);--rl-rail-label-surface:var(--rl-inverse-track);
  }
  :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]:not([data-slide-dragging])>button:not(:disabled,[aria-disabled="true"])[aria-pressed="true"],
  :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator][data-slide-dragging]>button:not(:disabled,[aria-disabled="true"])[data-slide-preview]{
   --rl-rail-ink:var(--rl-inverse-ink);--rl-rail-label-surface:var(--rl-inverse-fill);
   --rl-theme-focus:var(--rl-inverse-focus-selected);
  }
  :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button:not(:disabled,[aria-disabled="true"]) .rv4-tab-label{
   color:var(--rl-rail-ink)!important;-webkit-text-fill-color:currentColor!important;mix-blend-mode:normal;
  }
  /* Keep the text readable where the moving selection crosses a glyph. */
  :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]:is([data-slide-dragging],[data-slide-label-settling])>button:not(:disabled,[aria-disabled="true"]) .rv4-tab-label{
   background:var(--rl-rail-label-surface);border-radius:4px;box-shadow:0 0 0 2px var(--rl-rail-label-surface);
  }
  .rv4-app .rv4-mobile-tabs[data-slide-ready]>button:active{scale:1}
 }
@media screen and (prefers-reduced-motion:no-preference) and (forced-colors:none) and (prefers-contrast:no-preference){
 :host(:not([hidden])) .rv4-hero .rv4-run-details>summary b{transition:transform var(--rl-motion-reveal,180ms ease-out)}
 :host(:not([hidden])) .rv4-hero .rv4-run-details[open]>div{animation:rl-result-reveal var(--rl-motion-reveal,180ms ease-out)}
 :host-context(.rl-reduce-motion) .rv4-hero .rv4-run-details>summary b{transition:none}
 :host-context(.rl-reduce-motion) .rv4-hero .rv4-run-details[open]>div{animation:none}
}
@keyframes rl-result-reveal{from{opacity:.76;translate:0 -3px}to{opacity:1;translate:0 0}}
@media(prefers-reduced-motion:reduce){.rv4-app .rv4-mobile-tabs[data-slide-ready]::before{transition:none!important}}
:host-context(.rl-reduce-motion) .rv4-app .rv4-mobile-tabs[data-slide-ready]::before{transition:none!important}
@media(forced-colors:active){.rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]::before{background:Canvas!important;border:2px solid Highlight!important;box-shadow:none!important}.rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button.active{outline:2px solid Highlight!important;outline-offset:-3px}}
`;
export function bindResultNavigation(root){
 const group=root.querySelector('.rv4-mobile-tabs');if(!group)return;
 if(!root.querySelector('style[data-result-navigation-motion]')){const style=document.createElement('style');style.dataset.resultNavigationMotion='';style.textContent=CSS;root.append(style);}
 const direction=root.querySelector('.rv4-view-tabs');
 if(direction){if(!directionKeys.has(root))directionKeys.set(root,{});bindViewSwitch(direction,{selector:'button[data-view]',scopeKey:directionKeys.get(root),styleRoot:root,useSurfaceElement:true});}
 bindSlideNavigation(group,{selector:'button[data-tab]',scopeKey:root,body:root.querySelector('.rv4-hero'),allow:()=>window.matchMedia('(max-width:800px)').matches&&group.isConnected&&!document.querySelector("[role=dialog][aria-modal=true]")&&!root.querySelector("[role=dialog][aria-modal=true]")});
}
export function disposeResultNavigation(root){disposeSlideNavigation(root.querySelector('.rv4-mobile-tabs'));disposeViewSwitch(root.querySelector('.rv4-view-tabs'));}
