// Layout and navbar alignment logic
// Imports the clamp utility for value bounding
import { clamp } from './modules/utils.js';

/**
 * Updates the CSS variable --nav-h to the current navbar height.
 * This ensures sticky and layout elements are offset correctly below the navbar.
 */
export function setNavHeightVar() {
  const nav = document.querySelector('nav.navbar');
  const h = nav ? Math.ceil(nav.getBoundingClientRect().height) : 56;
  document.documentElement.style.setProperty('--nav-h', h + 'px');
  return h;
}

/**
 * Updates the CSS variable --sticky-gap to the gap between the navbar and the filters panel.
 * This helps position sticky elements below the navbar and any additional gap.
 */
export function setStickyGapFromFilters() {
  const filters = document.querySelector('.filters-sticky');
  if (!filters) return;
  const navH = setNavHeightVar();
  const rectTop = Math.round(filters.getBoundingClientRect().top);
  const gap = Math.max(0, rectTop - navH);
  document.documentElement.style.setProperty('--sticky-gap', gap + 'px');
}

/**
 * Aligns the navbar search box to the results column for desktop layout.
 * Dynamically sets left/right offsets and input width for proper alignment.
 */
export function alignNavbarSearchToCards() {
  const wrap = document.querySelector('.navbar-search-abs');
  if (!wrap) return;
  const navContainer = document.querySelector('.navbar .container');
  const resultsGrid  = document.getElementById('resultsGrid');
  // Find the main results column for alignment
  const cardsCol =
    (resultsGrid && (resultsGrid.closest('.results-col') || resultsGrid.closest('.col-lg-8'))) ||
    document.querySelector('.results-col, .col-lg-8');
  const input   = document.getElementById('destSearch');
  const counter = document.getElementById('destResultCount');
  if (!navContainer || !cardsCol) return;
  // On mobile/tablet, reset alignment and show full width
  if (window.innerWidth < 992) {
    wrap.style.left = ''; wrap.style.right = ''; wrap.style.width = '';
    wrap.classList.add('ready');
    if (input)   input.style.maxWidth = '';
    return;
  }
  // Desktop: align search box to results column
  const rc = cardsCol.getBoundingClientRect();
  const nc = navContainer.getBoundingClientRect();
  const cs = getComputedStyle(cardsCol);
  const padL = parseFloat(cs.paddingLeft)  || 0;
  const padR = parseFloat(cs.paddingRight) || 0;
  const left  = Math.floor((rc.left - nc.left) + padL);
  const right = Math.ceil((nc.right - rc.right) + padR);
  wrap.style.left  = left + 'px';
  wrap.style.right = right + 'px';
  wrap.style.width = '';
  wrap.classList.add('ready');
  // Adjust input width to fit available space
  if (input && counter) {
    const gap = 8;
    const reserved = 6 * 8;
    const available = wrap.clientWidth - reserved - gap;
    input.style.maxWidth = Math.max(160, available) + 'px';
  }
}
