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
   ".gait-v4 .g4-apply",
   ".environment-v4 .e4-done",
   ".rv4-page .rv4-done",
   ".cx-page .cx-apply",
   ".home-v3 .hx-save",
   ".gps-reflect [data-gps-n-save]",
   "[data-gps-consent-confirm]",
   "[data-gps-v2-backup-confirm]",
   ".inquiry-dialog [data-confirm]:not([data-delete-confirm])",
   "[data-xv2-commit]:not([data-xv2-delete-confirm])",
   ".btn.primary:not(.dashboard-edit-trigger)",
   '.record-v3 .rv-preset-actions [data-course-use]',
   '.home-v3 .hx-start-primary','.record-v3 .rv-main-button:not(.rl-record-return)',
   '.rr-page .rr-save','.record-v3 .rl-record-return','.cx-page .rl-record-return',
   '.environment-v4 .e4-commit','.s2-page .s2-save','.gps-v2 .gps-v2-primary:not([data-gps-action="discard"])',
   '.cp-app .cp-button.primary','.ax-page [data-ax-save]',
   '.xc-root .atlas-search button','.lc-root .atlas-search button',
   '.xc-root .xc-reflect-unified button[data-xc-action="note"]','.lc-root button.atlas-primary',
   '.fu-button.fu-primary','.dm-btn.dm-primary','.cj-screen [data-cj-save-insight]', '[data-v2-open-runfile]', '[data-rfv2-review]', '[data-rfv2-save]', '[data-xv2-complete-top]'
  ],
  secondary: [
   ".xv2-context-links a",
   ".xc-root [data-xc-action='record']",
   "[data-xv2-complete-article]",".xv2-context:not(.xv2-context-selected) [data-xv2-select-run]","[data-xv2-reset]","[data-xv2-retry-notes]","[data-xv2-interest-choose]","[data-rfv2-stage]","[data-rfv2-mode]","[data-xv2-note-edit]","[data-xv2-dialog-close]","[data-rfv2-close]",
   ".xc-root.atlas-index .xc-record-result",
   ".xc-root [data-xc-action='memories']",
   ".xc-root [data-xc-action='review-notes']",
   ".xc-root [data-xc-action='reveal']",
   ".xc-root [data-xc-slope-add]",
   ".xc-root [data-ba-add]",
   ".xc-root [data-xc-action='clear']",
   ".xc-root [data-xc-action='clear-region']",
   ".xc-root [data-xc-weather-reset]",
   ".lc-root [data-lc-explore]",
   ".lc-root [data-lc-reset]",
   ".lc-root [data-lc-chapter='back']",
   ".record-v3 [data-rv-add]",
   ".record-v3 [data-course-cancel-delete]",
   ".cx-page .cx-context-action",
   ".cx-page .cx-clear",
   ".cx-page .cx-selected-more",
   ".environment-v4 [data-e4-apply-return]",
   ".cj-screen [data-cj-create-intent]",
   ".cj-screen [data-interpret-resume]",
   ".cj-screen [data-interpret-pause]",
   ".gps-reflect [data-gps-n-open]",
   ".gps-reflect [data-gps-n-new]",
   ".gps-reflect [data-gps-n-close]",
   "[data-gps-consent-cancel]",
   "[data-gps-v2-backup-export]",
   "[data-gps-v2-backup-cancel]",
   "[data-gps-capacity-check]",
   "[data-gps-persist-request]",
   ".gps-v2 [data-gps-action='finish']",
   ".gps-v2 [data-gps-action='finish-confirm']",
   ".inquiry-dialog [data-unlink]",
   ".inquiry-dialog [data-clear-purpose]",
   ".inquiry-dialog [data-clear-day]",
   ".fu-doc-link",
   "[data-legal-dismiss]:not(.fu-doc-close)",
   ".btn:not(.primary):not(.dashboard-edit-trigger)",
   ".rr-page .rr-date-edit",
   ".gd-play",
   '.home-v3 .hx-start-secondary','.home-v3 .hx-reflection-latest .hx-condition-explore',
   '.home-v3 .hx-latest-fig+.hx-condition-explore','.record-v3:not(.rv-manual) .activity-knowledge-link',
   '.record-v3 .rv-course-save-actions button',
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
   ".xc-root [data-rr-choice]",
   "[data-xv2-related-only]","[data-xv2-field]","[data-xv2-run-index]","[data-rfv2-choice]", ".xv2-screen [data-choice]", ".xv2-screen [data-demo]",
   ".xc-root [data-xc-choice]",
   ".xc-root [data-xc-region]",
   ".xc-root [data-xc-interest]",
   ".xc-root [data-xc-relation-filter]",
   ".xc-root [data-xc-review]",
   ".lc-root [data-lc-set]:not(.lc-bar-row)",
   ".lc-root [data-lc-answer]",
   ".lc-root [data-lc-chapter][aria-pressed]",
   ".record-v3 [data-rv-surface-focus]",
   ".gait-v4 .g4-chip",
   ".rr-page [data-review-gait]",
   ".home-v3 [data-sleep-mode]",
   ".home-v3 [data-duration-minute]",
   ".inquiry-dialog [data-run-index]",
   ".inquiry-dialog [data-purpose-index]",
   ".gd [data-body-label-toggle]",
   '.record-v3 .rv-choice','.record-v3 .rv-gait-options button',
   '.gait-v4 .g4-choice button','.gait-v4 .g4-format',
   '.cx-page .cx-tab','.cx-page .cx-picker-option',
   '.environment-v4 .e4-flag','.rv4-page .rv4-tabs button',
   '.s2-page .s2-choice-row button','.gps-v2 .gps-v2-tabs>button',
   '.gd-tabs button','.cp-app .cp-mobile-switch button','.ra-unified .ra-tabs>button[data-ra-tab]',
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
  compact: [
   ".gps-reflect [data-gps-n-select]",
   ".rv4-page [data-rof-v4-clear]",
   ".home-v3 .hc-mini-link",
   ".home-v3 [data-condition-delete-cancel]",
   ".home-v3 [data-widget-action]",
   ".cx-page .cx-selected-chip",'.home-v3 .dashboard-edit-trigger','.home-v3 .widget-edit-actions button',
   '.xc-root .xc-writing-unified button[data-xc-writing-add]','.inquiry-note-actions :is([data-gps-open],[data-gps-edit],[data-note-select],[data-note-edit])'],
  danger: [
   ".inquiry-dialog [data-delete-confirm]",
   "[data-xv2-note-delete]","[data-xv2-delete-confirm]",
   ".gps-reflect [data-gps-n-delete]",
   ".home-v3 [data-condition-delete-start]",
   ".home-v3 [data-condition-delete-confirm]",
   ".record-v3 [data-rv-remove]",'.record-v3 [data-course-delete]','.record-v3 [data-course-confirm-delete]',
   '.ax-page [data-ax-retract]','.gps-v2 [data-gps-action="discard"]','.dm-btn.dm-danger',
   '.cj-screen [data-cj-delete-insight]','.cj-screen [data-interpret-delete]',
   '.inquiry-note-actions :is([data-gps-delete],[data-note-delete])']
 },
 history: {
  primary:['.selected-footer [data-open-record]','.selected-footer [data-annotate-record]'],
  secondary:['.hx-recent-shortcut','.hx-empty-action','.hx-empty-secondary','[data-open-reflections]'],
  choice:['.stage .hx-scope button','.stage .hx-source-controls button','.stage .segmented button','[data-record-kind]','[data-record-source]'],
  compact:['.link-button'], danger:['.hx-gps-delete']
 },
 result: {
  primary:['.rv4-actions [data-download]','.rv4-explore-action'],
  secondary:['.rv4-reflection-next>a','.rv4-posthoc-entry','[data-gps-dynamic-gate]','.rv4-actions button:not([data-download])'],
  choice:['.rv4-mobile-tabs button','.rv4-view-tabs button','.rv4-gait-selector button','[data-result-gait]'],
  compact:['.rv4-body .rv4-figure-actions button','[data-rof-correct-save]','[data-run-question-save]']
 },
 practice: {
  primary:['#save','#example'],
  secondary:['#openPlanTips','#historyClose','#reload','#discard','#guideEnd','#prev','#next'],
  choice:['#planNav','#guideNav','#historyManual','#historyGps','#tipTime','#tipFreq','#tipEffort','[data-exp]','[data-pattern]','[data-cat]','[data-guide]'],
  compact:[],danger:['#delete']
 }
});

export const COMPONENT_ROLES=Object.freeze({
 document:{
  nav:['.mobile-link','.side-link'],
  back:['[data-xv2-back]','.rv-back','.rr-back','.cx-back','.cj-back','.ax-back','.gps-v2-back','.cp-back','.gd-back','.ra-file-back','.lc-back','.xc-back','.atlas-local-back','.lc-related-back'],
  icon:['[data-xv2-field-scroll]','.hc-help','.hx-dialog-close','.hx-guide-close','.widget-drag-handle','[data-home-cal-help-close]','[data-home-cal-close]','[data-onboard-close]','.fu-doc-close','.inquiry-dialog [data-close]','[data-rof-v4-step]','[data-rv-step]','[data-rv-surface-step]','[data-flag-step]','.rv-course [data-course-close]','.hx-practice-calendar [data-home-cal-date]:not(.hc-day):not(.hc-today)'],
  calendar:['.hc-day','[data-cj-day]','.hc-today','.hx-practice-calendar .hc-day','.inquiry-dialog [data-day]'],
  recordCard:['.rv-link','.hx-reflection-row','.rv-method-card','.rv-course .rv-course-picker'],
  recordRow:['.rr-row','.hx-title-button','.rv-course .rv-library-choice'],shortcut:['.hx-shortcut'],
  articleCard:['.atlas-entry-row','.rr-link'],
  articleRow:['.xv2-item','[data-v2-supplement]','[data-xv2-lesson]','.atlas-row:not(.atlas-entry-row):not(.rr-link)','.atlas-linked-lesson','.ba-related-inline','[data-xc-connected]:not(.atlas-entry-row):not(.rr-link)','[data-lc-related]'],
  science:['.rv4-anchor','.lc-bar-row','.cx-region-hit'],
  auxiliaryLink:['.rv-manual .activity-knowledge-link','.rv-course .rv-library-manage-link button','.xv2-context-selection button'],
  featureLink:['.home-v3 .hx-condition .hx-condition-explore'],
  disclosure:['summary'],
  input:['select'],
  help:['.hx-help-toggle',':is(.rl-screen-help,.rv-screen-help,.cx-screen-help,.rr-screen-help)>summary']
 },
 history:{icon:['.round-btn'],calendar:['[data-day]'],recordCard:['.entry'],disclosure:['summary','.hx-advanced-toggle'],input:['select'],help:['summary[aria-label]']},
 result:{back:['.rv4-history-back'],science:['.rv4-region'],disclosure:['summary'],input:['select'],help:['summary[aria-label]']},
 practice:{back:['.practice-back'],calendar:['[data-day]'],disclosure:['summary'],input:['select'],help:['summary[aria-label]']}
});
function componentRoleStyles(scope){
 const groups=COMPONENT_ROLES[scope]||{},ordinary=Object.values(BUTTON_ROLES[scope]).flat(),special=Object.values(groups).flat();
 const prefix=scope==='document'?':root[data-app-theme] :is(#app,.onboard-dialog,.inquiry-dialog) ':':host ';
 const exclude=ordinary.length?':not(:is('+ordinary.join(',')+'))':'';
 let css='';
 const label='font-family:inherit!important;line-height:var(--rl-control-leading)!important;';
 const frame='box-sizing:border-box;transition:none!important;border-radius:var(--rl-control-radius)!important;border:1px solid var(--rl-theme-control-border)!important;';
 const focus='outline:3px solid var(--rl-theme-focus)!important;outline-offset:2px!important;';
 for(const [role,list] of Object.entries(groups)){
  if(!list.length)continue;
  const q=prefix+':is('+list.join(',')+')'+exclude;
  let body='--rl-component-role:'+role+';';
  if(role==='back')body+=frame+secondary+'display:inline-grid;place-items:center;min-height:44px!important;min-width:44px;'+label+'font-size:clamp(20px,1.4rem,25px)!important;line-height:1!important;font-weight:700!important;text-decoration:none!important;';
  if(role==='icon')body+=frame+secondary+'min-height:44px;'+label+'font-size:1.125rem!important;font-weight:700!important;';
  if(role==='recordCard'||role==='articleCard')body+='border-radius:var(--rl-control-radius)!important;border-width:1px!important;'+label+'font-size:var(--rl-control-font)!important;font-weight:var(--rl-control-weight)!important;color:var(--rl-theme-text)!important;-webkit-text-fill-color:currentColor!important;';
  if(role==='recordRow'||role==='articleRow')body+='border-radius:var(--rl-control-radius)!important;'+label+'font-size:var(--rl-control-font)!important;font-weight:var(--rl-control-weight)!important;';
  if(role==='shortcut')body+='border-radius:var(--rl-control-radius)!important;'+label+'font-size:var(--rl-control-small-font)!important;font-weight:var(--rl-control-weight)!important;';
  if(role==='calendar')body+='border-radius:var(--rl-control-radius)!important;'+label+'font-weight:var(--rl-control-weight)!important;';
  if(role==='auxiliaryLink')body+='box-sizing:border-box;display:inline-flex!important;align-items:center;justify-content:flex-start!important;gap:.4em;width:fit-content!important;max-width:100%;min-height:44px!important;padding:4px 0!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:var(--rl-theme-focus)!important;-webkit-text-fill-color:currentColor!important;font:inherit!important;font-size:var(--rl-control-small-font)!important;font-weight:650!important;line-height:1.45!important;text-align:start;text-decoration:none!important;white-space:normal!important;overflow-wrap:anywhere!important;';
  if(role==='featureLink')body+='box-sizing:border-box;min-height:44px!important;border-radius:var(--rl-control-radius)!important;border:1px solid var(--condition-line)!important;background:var(--condition-raised)!important;color:var(--condition-accent)!important;-webkit-text-fill-color:currentColor!important;'+label+'font-weight:700!important;text-decoration:none!important;';
  if(role==='disclosure')body+=label+'font-size:var(--rl-control-font)!important;font-weight:var(--rl-control-weight)!important;';
  if(role==='input')body+=frame+secondary+'font-size:var(--rl-control-font)!important;font-weight:400!important;'+label+'min-height:44px!important;max-width:100%;';
  if(role==='nav')body+='font-size:clamp(10px,.6875rem,14px)!important;font-weight:var(--rl-control-weight)!important;line-height:1.25!important;border-radius:var(--rl-control-radius)!important;color:var(--rl-theme-muted)!important;-webkit-text-fill-color:currentColor!important;';
  // Help keeps the existing icon size and geometry; the special style is shared.
  if(role==='help')body+=frame+'min-width:44px;min-height:44px;aspect-ratio:1;justify-items:center;align-items:center;background:var(--rl-theme-surface)!important;color:var(--rl-theme-focus)!important;-webkit-text-fill-color:currentColor!important;font-size:20px!important;font-weight:850!important;line-height:1!important;';
  css+=q+'{'+body+'}';
  if(role!=='science')css+=q+':focus-visible{'+focus+'}';
  if(['calendar','recordCard','nav'].includes(role))css+=q+':is([aria-pressed="true"],[aria-current="page"],.selected,.is-active){border-color:var(--rl-theme-selected-border)!important;}';
  if(role==='nav'){
   css+=q+':is([aria-current="page"],.is-active){'+choiceSelected+'font-weight:var(--rl-control-primary-weight)!important;text-decoration:none!important;}';
   // The important control contract owns the fill. When a measured sliding
   // indicator exists, transfer that fill to the rail, not a second link.
   const sliding=q+':is(.mobile-nav[data-slide-ready][data-slide-indicator]>.mobile-link)';
   css+='@media screen and (max-width:800px){'+sliding+'{background:transparent!important;border-color:transparent!important;box-shadow:none!important;}'+sliding+':is([aria-current="page"],.is-active,[data-slide-preview]){color:var(--rl-theme-selected-text)!important;}'+sliding+':is([aria-current="page"],.is-active){text-decoration:none!important;}}';
  }
  if(role==='help')css+=q+':is([aria-expanded="true"],details[open]>summary){'+selected+'}';
  if(role==='auxiliaryLink')css+=q+':is(:disabled,[aria-disabled="true"]){color:var(--rl-theme-disabled-text)!important;cursor:not-allowed!important;}';
  if(role==='input'||role==='icon')css+=q+':is(:disabled,[aria-disabled="true"]){'+disabled+'opacity:1!important;}';
 }
 if(scope==='document')css+=prefix+':is(.ax-back,.xc-back,.atlas-local-back,.lc-related-back)'+exclude+'{font-size:var(--rl-control-small-font)!important}'+prefix+'.xc-back svg{flex:none}';
 const links=prefix+'a[href]:not(:is('+[...ordinary,...special].join(',')+'))';
 css+=links+'{--rl-component-role:textLink;color:var(--rl-theme-focus)!important;-webkit-text-fill-color:currentColor!important;text-decoration:underline;text-underline-offset:.16em;}'+links+':focus-visible{'+focus+'}';
 return css;
}

const color=(bg,ink,border)=>`background:var(${bg})!important;color:var(${ink})!important;-webkit-text-fill-color:currentColor!important;border-color:var(${border})!important;`;
const primary='background:var(--rl-button-variant-glint,var(--rl-button-primary-glint,none)) var(--rl-button-variant-fill,var(--rl-button-primary-fill,var(--rl-theme-action)))!important;'+
 'color:var(--rl-button-primary-ink,var(--rl-theme-on-action))!important;-webkit-text-fill-color:currentColor!important;'+
 'border-color:var(--rl-button-variant-edge,var(--rl-button-primary-edge,var(--rl-theme-action)))!important;'+
 'box-shadow:var(--rl-button-primary-shadow,var(--rl-control-rest-shadow,none))!important;';
const quiet='background:var(--rl-button-quiet-fill,var(--rl-theme-surface))!important;color:var(--rl-theme-text)!important;'+
 '-webkit-text-fill-color:currentColor!important;border-color:var(--rl-button-quiet-edge,var(--rl-theme-control-border))!important;';
const secondary=color('--rl-theme-surface','--rl-theme-text','--rl-theme-control-border');
const selected=color('--rl-theme-selected','--rl-theme-selected-text','--rl-theme-selected-border');
const choiceSelected=color('--rl-control-choice-bg','--rl-theme-selected-text','--rl-theme-selected-border');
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
  css+=q+`{--rl-control-role:${role};box-sizing:border-box;transition:none!important;font-family:inherit!important;font-size:var(${compact?'--rl-control-small-font':'--rl-control-font'})!important;font-weight:var(${role==='primary'?'--rl-control-primary-weight':'--rl-control-weight'})!important;line-height:var(--rl-control-leading)!important;border-radius:var(--rl-control-radius)!important;border-style:solid!important;border-width:1px!important;${height}min-width:0;max-width:100%;white-space:normal!important;overflow-wrap:break-word!important;word-break:normal!important;text-wrap:balance;text-decoration:none!important;box-shadow:var(--rl-control-rest-shadow,none)!important;${type==='primary'?primary:type==='danger'?danger:card?secondary:quiet}}`;
  const textParts=' :is(span,b,strong,em):not([aria-hidden="true"],[class*="icon"],[class*="arrow"],[class*="badge"],[class*="marker"],.rv4-tab-label,.hx-rail-label)';
  css+=q+textParts+'{font-size:inherit!important;font-weight:inherit!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;}';
  css+=q+' small:not([aria-hidden="true"]){font-size:var(--rl-control-small-font)!important;color:inherit!important;-webkit-text-fill-color:currentColor!important;}';
  if(role==='choice'||card){
   css+=q+`:is([aria-pressed="true"],[aria-selected="true"],.is-selected,.active,.is-active,.is-on,.fu-chosen){${choiceSelected}box-shadow:var(--rl-control-selected-shadow,inset 0 0 0 1px var(--rl-theme-selected-border))!important;font-weight:var(--rl-control-primary-weight)!important;}`;
  }
  // Only opt-in, measured view switches share the moving fill; ordinary
  // choices and disabled controls keep their solid fallback contract.
  if(role==='choice'){
   const switchSelector=scope==='document'?':is(.cp-mobile-switch,.ra-tabs)[data-rl-view-switch]':scope==='practice'||scope==='history'?'[data-rl-view-switch]':scope==='result'?':is(.rv4-mobile-tabs,[data-rl-view-switch])':null;
   if(switchSelector){
    const sliding=q+':is('+switchSelector+'[data-slide-ready][data-slide-indicator]>button):not(:disabled,[aria-disabled="true"],.e4-disabled)';
    css+='@media screen and (max-width:800px){'+sliding+'{background:transparent!important;border-color:transparent!important;box-shadow:none!important;color:var(--rl-view-ink,var(--rl-theme-text))!important;}'+sliding+':is([aria-pressed="true"],[aria-selected="true"],.active,[data-slide-preview]){color:var(--rl-view-selected-ink,var(--rl-theme-selected-text))!important;}'+sliding+':is([aria-pressed="true"],[aria-selected="true"],.active){text-decoration:none!important;}}';
   }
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
  /* Small round chevrons, with a full 44px hit area, never cover a chip. */
  :root[data-app-theme] #app .xv2-field-controls>button[data-xv2-field-scroll]{
   display:grid!important;place-items:center;box-sizing:border-box;width:44px;min-width:44px;max-width:44px;min-height:44px!important;height:44px;padding:0!important;
   border-radius:50%!important;background:transparent!important;border:1px solid transparent!important;box-shadow:none!important;
   color:var(--rl-theme-focus)!important;-webkit-text-fill-color:currentColor!important;
  }
  :root[data-app-theme] #app .xv2-field-controls>button[data-xv2-field-scroll]:focus-visible{outline:3px solid var(--rl-theme-focus)!important;outline-offset:-3px!important}
  @media(hover:hover){:root[data-app-theme] #app .xv2-field-controls>button[data-xv2-field-scroll]:hover{background:var(--rl-theme-surface)!important}}
  /* The exploration categories are a non-wrapping chip rail, not ordinary
     multiline choice buttons. Keep this exception inside the control layer. */
  :root[data-app-theme] #app .xv2-screen[data-xv2-page=index] .xv2-fields>button[data-xv2-field]{
   max-width:none!important;min-height:44px!important;padding:.45rem .75rem!important;
   border-radius:999px!important;white-space:nowrap!important;overflow-wrap:normal!important;
   word-break:normal!important;text-wrap:nowrap!important;font-weight:700!important;
  }

@media screen and (forced-colors:none){
 :root[data-app-theme] #app .xv2-screen[data-xv2-page=index] .xv2-fields>button[data-xv2-field][aria-pressed=true]:not(:disabled,[aria-disabled=true]){
  background:var(--rl-inverse-fill,var(--rl-control-choice-bg))!important;
  color:var(--rl-inverse-ink,var(--rl-theme-selected-text))!important;
  -webkit-text-fill-color:currentColor!important;
  border-color:var(--rl-inverse-edge,var(--rl-theme-selected-border))!important;
  outline:none!important;box-shadow:var(--rl-material-selection-shadow,none)!important;
 }
 :root[data-app-theme] #app .xv2-screen[data-xv2-page=index] .xv2-fields>button[data-xv2-field][aria-pressed=true]:focus-visible{
  outline:3px solid var(--rl-inverse-focus-selected,var(--rl-theme-focus))!important;outline-offset:-4px!important;
 }
}
@media(prefers-contrast:more){
 :root[data-app-theme] #app .xv2-screen[data-xv2-page=index] .xv2-fields>button[data-xv2-field][aria-pressed=true]{outline:2px solid currentColor!important;outline-offset:-4px!important;box-shadow:none!important}
}
  /* Course list actions: preserve explicit danger confirmation; make the
     initial delete request subordinate to applying the saved course. */
  :root[data-app-theme] #app .record-v3.rv-course .rv-preset-actions [data-course-delete]:not(:disabled,[aria-disabled="true"]){background:transparent!important;color:var(--rl-theme-error-text)!important;border-color:var(--rl-theme-error-border)!important;text-decoration:underline!important;text-underline-offset:.18em;}
  @media(forced-colors:active){:root[data-app-theme] #app .record-v3.rv-course .rv-preset-actions [data-course-delete]{border-color:ButtonText!important;}}

  `;
 }
 // Review and follow-up share a purpose across the form and saved history.
 const review=scope==='document'?'[data-open-record-review]':scope==='history'?'[data-annotate-record]':null;
 if(review)css+=prefix+review+`{
  --rl-button-variant-glint:var(--rl-button-review-glint);
  --rl-button-variant-fill:var(--rl-button-review-fill);
  --rl-button-variant-edge:var(--rl-button-review-edge);
 }`;
 // The direction selector has generous touch targets, including its tap-only fallback.
 if(scope==='result')css+=`:host .rv4-view-tabs button{border-radius:999px!important;min-height:50px!important}
 :host([data-result-theme]) .rv4-app :is(.rv4-mobile-tabs,.rv4-view-tabs) button.active{border-width:1px!important}
 :host([data-result-theme]) .rv4-app .rv4-actions [data-download]:not(:disabled){${primary}}`;
 // Important declarations in this dedicated layer outrank unlayered legacy
 // important rules, without escalating selectors on individual screens.
 // Palette changes are instantaneous, preventing mismatched ink and background
 // during selection, disabled-state and theme changes.
 return '@layer rl-control-contract{'+css+componentRoleStyles(scope)+'}';
}
export function installButtonDesign(){
 if(document.querySelector('style[data-runload-button-design]'))return;
 const style=document.createElement('style');style.dataset.runloadButtonDesign='';style.textContent=BUTTON_TOKENS+buttonRoleStyles('document');document.head.append(style);
}
