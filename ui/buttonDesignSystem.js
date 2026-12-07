// RunLoad role-based control design, 2026-12-07.
// Explicit selector contracts: do not style arbitrary buttons, scientific diagrams,
// scale anchors, maps, navigation, native select popups or rich record cards.
// Shared tokens inherit through open shadow roots; no remote CSS or data access.
export const BUTTON_TOKENS = `
:root{
 --rl-control-font:1rem;--rl-control-small-font:.875rem;
 --rl-control-weight:700;--rl-control-primary-weight:800;
 --rl-control-radius:12px;--rl-control-height:44px;--rl-control-primary-height:52px;
 --rl-control-leading:1.4;
}
`;
export const BUTTON_ROLES = Object.freeze({
 document: {
  primary: [
   '.home-v3 .hx-start-primary','.record-v3 .rv-main-button:not(.rl-record-return)',
   '.rr-page .rr-save','.record-v3 .rl-record-return','.cx-page .rl-record-return',
   '.environment-v4 .e4-commit','.s2-page .s2-save','.gps-v2 .gps-v2-primary:not([data-gps-action="discard"])',
   '.cp-app .cp-button.primary','.ax-page [data-ax-save]',
   '.xc-root .atlas-search button','.lc-root .atlas-search button',
   '.xc-root .xc-reflect-unified button[data-xc-action="note"]','.lc-root button.atlas-primary',
   '.fu-button.fu-primary','.dm-btn.dm-primary','.cj-screen [data-cj-save-insight]'
  ],
  secondary: [
   '.home-v3 .hx-start-secondary','.home-v3 .hx-reflection-latest .hx-condition-explore',
   '.home-v3 .hx-latest-fig+.hx-condition-explore','.record-v3 .activity-knowledge-link',
   '.record-v3 .rv-course-save-actions button','.record-v3 .rv-preset-actions [data-course-use]',
   '.cx-page .cx-transfer button','.cx-page .cx-picker-trigger',
   '.s2-page .s2-inline-btn','.cp-app .cp-button:not(.primary)',
   '.gps-v2 .gps-v2-secondary:not([data-gps-action="discard"])','.gps-v2 .gps-rof-link',
   '.ra-unified .ra-actions a','.fu-button.fu-secondary',
   '.ax-page [data-ax-retry]','.gd-reading-actions button','.gd-flag-actions button',
   '.rr-page .rr-jump-scope','.gps-v2 .activity-knowledge-link','.dm-btn:not(.dm-primary):not(.dm-danger)',
   '.xc-root .xc-keep-question','.xc-root [data-xc-action="compare"]','.xc-root [data-xc-action="past-note"]',
   '.xc-root [data-xc-action="day"]','.xc-root [data-xc-action="goal-note"]','.xc-root .xc-hill-next',
   '.gps-history-tools-content .gps-history-backup-actions button:not([data-delete])',
   '.gps-history-tools-content .gps-history-backup-actions label'
  ],
  choice: [
   '.record-v3 .rv-choice','.record-v3 .rv-gait-options button',
   '.gait-v4 .g4-choice button','.gait-v4 .g4-format',
   '.cx-page .cx-tab','.cx-page .cx-picker-option',
   '.environment-v4 .e4-flag','.rv4-page .rv4-tabs button',
   '.s2-page .s2-choice-row button','.gps-v2 .gps-v2-tabs>button',
   '.gd-tabs button','.cp-app .cp-mobile-switch button',
   '.lc-root.atlas-detail .lc-options button','.lc-root.atlas-detail .lc-answers button',
   '.xc-root .relation-interest-grid button','.xc-root .relation-legend button',
   '.xc-root .relation-review button','.cj-screen .cj-range button',
   '.xc-root [data-xc-view]','.xc-root [data-xc-extra]','.xc-root [data-angle-choice]',
   '.xc-root [data-ra-pattern]','.xc-root [data-ba-select]','.xc-root [data-rr-chapter]',
   '.xc-root [data-xc-hill-chapter][aria-pressed]'
  ],
  cardChoice: ['.xc-root.atlas-index .atlas-field-card','.lc-root.atlas-index .atlas-field-card',
   '.cp-app .cp-mode-button','.record-v3 .rv-surface-tile','.record-v3 .rv-slope-tile',
   '.environment-v4 .e4-chip','.fu-language-option'],
  compact: ['.home-v3 .dashboard-edit-trigger','.home-v3 .widget-edit-actions button',
   '.xc-root .xc-writing-unified button[data-xc-writing-add]','.inquiry-note-actions :is([data-gps-open],[data-gps-edit],[data-note-select],[data-note-edit])'],
  danger: ['.record-v3 [data-course-delete]','.record-v3 [data-course-confirm-delete]',
   '.ax-page [data-ax-retract]','.gps-v2 [data-gps-action="discard"]','.dm-btn.dm-danger',
   '.cj-screen [data-cj-delete-insight]','.cj-screen [data-interpret-delete]',
   '.inquiry-note-actions :is([data-gps-delete],[data-note-delete])']
 },
 history: {
  primary:['.selected-footer [data-open-record]','.selected-footer [data-annotate-record]'],
  secondary:['.hx-recent-shortcut','.hx-empty-action','.hx-empty-secondary'],
  choice:['.stage .hx-scope button','.stage .hx-source-controls button','.stage .segmented button'],
  compact:['.link-button'], danger:['.hx-gps-delete']
 },
 result: {
  primary:['.rv4-actions [data-download]'],
  secondary:['.rv4-reflection-next>a','.rv4-posthoc-entry','[data-gps-dynamic-gate]','.rv4-actions button:not([data-download])'],
  choice:['.rv4-mobile-tabs button','.rv4-view-tabs button','.rv4-gait-selector button','[data-result-gait]'],
  compact:['.rv4-body .rv4-figure-actions button','[data-rof-correct-save]','[data-run-question-save]']
 },
 practice: {
  primary:['#save','#example'],
  secondary:['#openPlanTips','#historyClose','#reload','#discard','#guideEnd','#prev','#next'],
  choice:['#planNav','#guideNav','#historyManual','#historyGps','#tipTime','#tipFreq','#tipEffort','[data-exp]','[data-pattern]','[data-cat]'],
  compact:[],danger:['#delete']
 }
});
const color=(bg,ink,border)=>`background:var(${bg})!important;color:var(${ink})!important;-webkit-text-fill-color:currentColor!important;border-color:var(${border})!important;`;
const primary=color('--rl-theme-action','--rl-theme-on-action','--rl-theme-action');
const secondary=color('--rl-theme-surface','--rl-theme-text','--rl-theme-control-border');
const selected=color('--rl-theme-selected','--rl-theme-selected-text','--rl-theme-selected-border');
const disabled=color('--rl-theme-disabled','--rl-theme-disabled-text','--rl-theme-control-border');
const danger=color('--rl-theme-error','--rl-theme-error-text','--rl-theme-error-border');
export function buttonRoleStyles(scope){
 const groups=BUTTON_ROLES[scope];if(!groups)throw new Error('Unknown button style scope');
 const prefix=scope==='document'?':root[data-app-theme] :is(#app,.onboard-dialog,.inquiry-dialog) ':':host ';
 let css='';
 for(const [role,list] of Object.entries(groups)){
  if(!list.length)continue;
  const q=prefix+':is('+list.join(',')+')';
  const compact=role==='choice'||role==='compact',card=role==='cardChoice';
  const type=role==='primary'?'primary':role==='danger'?'danger':'secondary';
  const height=card?'':`min-height:var(${role==='primary'?'--rl-control-primary-height':'--rl-control-height'})!important;`;
  css+=q+`{--rl-control-role:${role};box-sizing:border-box;font-family:inherit!important;font-size:var(${compact?'--rl-control-small-font':'--rl-control-font'})!important;font-weight:var(${role==='primary'?'--rl-control-primary-weight':'--rl-control-weight'})!important;line-height:var(--rl-control-leading)!important;border-radius:var(--rl-control-radius)!important;border-style:solid!important;border-width:1px!important;${height}min-width:0;max-width:100%;white-space:normal!important;overflow-wrap:break-word!important;word-break:normal!important;text-decoration:none!important;box-shadow:none!important;${type==='primary'?primary:type==='danger'?danger:secondary}}`;
  if(role==='choice'||card){
   css+=q+`:is([aria-pressed="true"],[aria-selected="true"],.is-selected,.active,.is-active,.is-on,.fu-chosen){${selected}box-shadow:inset 0 0 0 1px var(--rl-theme-selected-border)!important;font-weight:var(--rl-control-primary-weight)!important;}`;
  }
  css+=q+`:is(:disabled,[aria-disabled="true"],.e4-disabled){${disabled}box-shadow:none!important;opacity:1!important;cursor:not-allowed!important;}`;
  css+=q+`:focus-visible{outline:3px solid var(--rl-theme-focus)!important;outline-offset:2px!important;}`;
 }
 // Rich choice labels keep their own icon/description size and wrap behavior.
 if(scope==='document'){
  css+=`:root[data-app-theme] #app .cp-app .cp-mode-button>span{font-size:var(--rl-control-font)!important;font-weight:inherit!important}
  :root[data-app-theme] #app .cp-app .cp-mode-button>small{font-size:var(--rl-control-small-font)!important}
  :root[data-app-theme] #app :is(.cp-mode-button.active,.rv-surface-tile.is-selected) :is(span,small,strong,b){color:inherit!important;-webkit-text-fill-color:currentColor!important}
  :root[data-app-theme] #app .record-v3 .rv-step-slope .rv-choice{padding-inline:4px!important}
  :root[data-app-theme] #app .record-v3 .rv-gait-options button{padding-inline:4px!important}
  :root[data-app-theme] #app .home-v3 .hx-start-actions>a{min-height:var(--rl-control-primary-height)!important}
  `;
 }
 // The front/back/sole selector is a pill-shaped segmented control, not an ordinary button.
 if(scope==='result')css+=`:host .rv4-view-tabs button{border-radius:999px!important;min-height:44px!important}
 :host([data-result-theme]) .rv4-app :is(.rv4-mobile-tabs,.rv4-view-tabs) button.active{border-width:1px!important}
 :host([data-result-theme]) .rv4-app .rv4-actions [data-download]:not(:disabled){${primary}}`;
 return css;
}
export function installButtonDesign(){
 if(document.querySelector('style[data-runload-button-design]'))return;
 const style=document.createElement('style');style.dataset.runloadButtonDesign='';style.textContent=BUTTON_TOKENS+buttonRoleStyles('document');document.head.append(style);
}
