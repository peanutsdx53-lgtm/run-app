// Home-only visual decorators. No storage, calculations, route or record changes.
const SVG_NS = "http://www.w3.org/2000/svg";
const REFLECTION_ICON = '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v18M12 8h4M12 12h4M12 16h3M3 7h3M3 12h3M3 17h3"/>';
const SHORTCUT_ICONS = {learn:'<rect x="9" y="10" width="32" height="32" rx="7" fill="currentColor" fill-opacity=".10"/><path d="M17 5v10M33 5v10M9 20h32M17 30l5 5 11-11"/><path d="M4 17v24a6 6 0 0 0 6 6h23" opacity=".45"/>',map:'<path d="m5 14 12-6 15 6 13-6v30l-13 7-15-7-12 7Z" fill="currentColor" fill-opacity=".09"/><path d="M17 8v30M32 14v31" opacity=".4"/><path d="M12 33c8 0 2-14 13-14s4 15 13 5" stroke-dasharray="2.5 3.5"/><circle cx="12" cy="33" r="3" fill="currentColor"/><circle cx="38" cy="24" r="3" fill="currentColor"/>',share:'<rect x="7" y="5" width="30" height="38" rx="5" fill="currentColor" fill-opacity=".1"/><path d="M14 14h16M14 20h12M14 26h9"/><path d="M28 34l12-8m-12 8 12 8"/><circle cx="28" cy="34" r="3" fill="currentColor"/><circle cx="40" cy="26" r="3" fill="currentColor"/><circle cx="40" cy="42" r="3" fill="currentColor"/>'};
const TRACK_ART = '<defs><linearGradient id="h9TrackInk" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#c7fff0"/><stop offset="1" stop-color="#5bbfcb"/></linearGradient></defs><g transform="rotate(-24 180 100)" fill="none" stroke="url(#h9TrackInk)"><path d="M205 -35v70a85 85 0 0 0 85 85h70" stroke-width="22" opacity=".20"/><path d="M182 -35v70a108 108 0 0 0 108 108h70" stroke-width="2" opacity=".8"/><path d="M194 -35v70a96 96 0 0 0 96 96h70" stroke-width="2" opacity=".55"/><path d="M216 -35v70a74 74 0 0 0 74 74h70" stroke-width="2" opacity=".85"/><path d="M228 -35v70a62 62 0 0 0 62 62h70" stroke-width="2" opacity=".55"/><path d="M240 -35v70a50 50 0 0 0 50 50h70" stroke-width="2" opacity=".55"/></g>';

function decorateReflection(home) {
  const icon = home.querySelector('[data-home-dashboard-id=reflection] .hx-symbol .hx-icon');
  if (icon) icon.innerHTML = REFLECTION_ICON;
  for (const preview of home.querySelectorAll('.hx-reflection-preview')) {
    preview.classList.add('h8-journal-text');
  }
}

function decorateAchievement(home) {
  for (const card of home.querySelectorAll('.hx-achievement')) {
    const progress = card.querySelector('.hx-progress');
    const medal = card.querySelector('.hx-medal');
    if (!progress || !medal) continue;
    const value = Number(progress.getAttribute('aria-valuenow'));
    const max = Number(progress.getAttribute('aria-valuemax'));
    if (!Number.isFinite(value) || !(max > 0)) continue;
    const ratio = Math.max(0, Math.min(1, value / max));
    const ring = document.createElement('div');
    ring.className = 'h8-ring';
    ring.style.setProperty('--h8-ring-pct', `${ratio * 100}%`);
    medal.before(ring);
    ring.append(medal);
    // Keep original progress semantics and text available to assistive technology.
    progress.classList.add('h8-sr-progress');
  }
}

function decorateLatest(home) {
  const metrics = home.querySelector('.hx-latest-fig');
  if (metrics) metrics.classList.add('h8-metrics');
  const hero = home.querySelector('.hx-latest');
  if (!hero) return;
  const art = document.createElementNS(SVG_NS, 'svg');
  art.setAttribute('viewBox', '0 0 260 160');
  art.setAttribute('aria-hidden', 'true');
  art.setAttribute('class', 'h9-track');
  art.innerHTML = TRACK_ART;
  hero.prepend(art);
}

function decorateShortcuts(home) {
  for (const [key, paths] of Object.entries(SHORTCUT_ICONS)) {
    const tile = home.querySelector(`.hx-shortcut-${key}`);
    const slot = tile?.querySelector('span');
    if (!slot) continue;
    slot.innerHTML = `<svg class="hx-icon" viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    tile.classList.add('h8-shortcut');
  }
  for (const tile of home.querySelectorAll('.h8-shortcut')) {
    const svg = tile.querySelector('svg');
    if (!svg) continue;
    const back = document.createElementNS(SVG_NS, 'path');
    back.setAttribute('d', 'M4 35 24 4 46 4 26 46H4Z');
    back.setAttribute('fill', 'currentColor');
    back.setAttribute('opacity', '.12');
    back.setAttribute('stroke', 'none');
    svg.prepend(back);
  }
}

function decorateTrend(home) {
  for (const list of home.querySelectorAll('.hx-run-trend-list')) list.classList.add('h8-trend');
  for (const row of home.querySelectorAll('.hx-run-trend-point')) row.classList.add('h9-chart-row');
}

function decorateEditControls(root) {
  for (const widget of root.querySelectorAll('[data-home-dashboard-id]')) {
    const icon = widget.querySelector('.h10-edit-icon');
    const svg = widget.querySelector('.dashboard-widget-content .hx-symbol svg');
    if (icon && svg) {
      const copy = svg.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      icon.append(copy);
    }
  }
  const dots = [6, 12, 18].map(y => [9, 15].map(x => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')).join('');
  for (const handle of root.querySelectorAll('.widget-drag-handle')) {
    handle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + dots + '</svg>';
  }
  for (const button of root.querySelectorAll('.widget-edit-actions [data-widget-action=up],.widget-edit-actions [data-widget-action=down]')) {
    const up = button.dataset.widgetAction === 'up';
    button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${up ? 'M12 20V4M5 11l7-7 7 7' : 'M12 4v16M5 13l7 7 7-7'}"/></svg>`;
  }
}

// Called after the existing renderer replaces the home DOM.
export function decorateHome(root) {
  const home = root.querySelector('.home-v3');
  if (!home) return;
  decorateReflection(home);
  decorateAchievement(home);
  decorateLatest(home);
  decorateShortcuts(home);
  decorateTrend(home);
  decorateEditControls(home);
}

// FLIP for successful home edits only. Preserve the rendered starting position on rapid edits.
export function captureHomeRows(root){
 return new Map([...root.querySelectorAll('.h10-edit-list>[data-home-dashboard-id]')].map(el=>[el.dataset.homeDashboardId,el.getBoundingClientRect()]));
}
export function animateHomeRows(root,before){
 if(document.documentElement.classList.contains('rl-reduce-motion')||matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-contrast: more)').matches)return;
 for(const el of root.querySelectorAll('.h10-edit-list>[data-home-dashboard-id]')){
  const old=before.get(el.dataset.homeDashboardId),now=el.getBoundingClientRect();
  if(!old||!el.animate)continue;
  const dy=old.top-now.top;if(Math.abs(dy)<1)continue;
  // Short critically damped-like settle with no overshoot or layout change.
  el.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],{duration:Math.min(260,180+Math.abs(dy)*.15),easing:'cubic-bezier(.16,.88,.28,1)'});
 }
}
