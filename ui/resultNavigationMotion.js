import {bindSlideNavigation,disposeSlideNavigation,bindViewSwitch,disposeViewSwitch} from './navigationMotion.js';
const directionKeys=new WeakMap();
const CSS=`
/* The direction rail uses the available card width on every viewport. */
:host([data-result-theme]) .rv4-body .rv4-view-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;max-width:28rem;box-sizing:border-box;padding:4px;gap:4px;background:var(--rl-control-track);border:1px solid var(--rl-theme-control-border);border-radius:18px;}
:host([data-result-theme]) .rv4-body .rv4-view-tabs>button{width:100%;min-width:0;min-height:50px;padding-inline:4px;white-space:normal;}
@media print{:host .rv4-body .rv4-view-tabs{display:none!important;}}

@media screen and (max-width:800px){
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready]{background:var(--rl-control-track);}
 .rv4-app .rv4-mobile-tabs[data-slide-ready]{position:relative;isolation:isolate;border-radius:22px;box-shadow:var(--rl-material-track-shadow,inset 0 1px 2px #0001);}
 .rv4-app .rv4-mobile-tabs[data-slide-gesture-allowed]{touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none;}
 .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]::before{content:'';position:absolute;pointer-events:none;z-index:-1;top:0;left:0;width:var(--slide-w);height:var(--slide-h);transform:translate3d(var(--slide-x),var(--slide-y),0);box-sizing:border-box;border-radius:17px;background:var(--rl-control-choice-bg,#24566a);border:1px solid var(--rl-theme-selected-border,#64b4bb);background-image:linear-gradient(155deg,var(--rl-material-selection-glint,transparent),transparent 68%);box-shadow:var(--rl-material-selection-shadow,0 3px 8px #0002,inset 0 1px 0 #fff4);transition:transform var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1)),width var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1)),height var(--rl-nav-motion,260ms cubic-bezier(.22,.8,.28,1));}
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button{background:transparent!important;box-shadow:none!important;border-color:transparent!important;-webkit-text-fill-color:currentColor!important;}
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button:is(.active,[data-slide-preview]){color:var(--rl-theme-selected-text)!important;-webkit-text-fill-color:currentColor!important;}
 :host([data-result-theme]) .rv4-app .rv4-mobile-tabs[data-slide-ready][data-slide-indicator]>button.active{text-decoration:none;}
 .rv4-app .rv4-mobile-tabs:is([data-slide-dragging],[data-slide-initial])::before{transition:none!important;}
 @media(prefers-reduced-motion:no-preference){.rv4-app .rv4-mobile-tabs[data-slide-ready]:not([data-slide-dragging])>button:active{scale:.98;transition:scale var(--rl-motion-press,120ms ease-out);}}
 :host-context(.rl-reduce-motion) .rv4-app .rv4-mobile-tabs>button:active{scale:1!important;transition:none!important;}
 /* Swipe from the static summary only, not charts, controls or anatomy. */
 .rv4-app .rv4-hero[data-slide-body]{touch-action:pan-y pinch-zoom;}
}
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
