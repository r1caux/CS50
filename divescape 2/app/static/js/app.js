// Main app entry point: initializes filters, search, and layout logic
import { bindDualRange } from './modules/slider.js';
import { attachLiveSearch } from './modules/live_search.js';
import {
  runSearch,
  bindLiveSearch,
  bindMonthButtons,
  bindSeasonButtons
} from './search.js';
import { 
  setNavHeightVar,
  setStickyGapFromFilters,
  alignNavbarSearchToCards
} from './layout.js';

// Synchronizes layout variables and search box alignment
function syncLayout() {
  setNavHeightVar();           // Update navbar height CSS variable
  setStickyGapFromFilters();   // Update sticky gap CSS variable
  alignNavbarSearchToCards();  // Align search box to results column
}

// Keep layout and search box in sync with page events
window.addEventListener('load', syncLayout);
window.addEventListener('resize', syncLayout);
document.addEventListener('DOMContentLoaded', syncLayout);
document.addEventListener('divescape:results-rendered', syncLayout);

document.addEventListener('DOMContentLoaded', () => {
  syncLayout();
  // Enable live search for region and species filter lists
  attachLiveSearch(
    document.getElementById('regionSearch'),
    document.getElementById('regions'),
  );
  attachLiveSearch(
    document.getElementById('speciesSearch'),
    document.getElementById('species'),
  );

  // Clear months filter (removes .active from month buttons)
  const btnMonths = document.getElementById("clearMonths");
  if (btnMonths) {
    btnMonths.addEventListener("click", () => {
      document.querySelectorAll(".month-btn.active")
        .forEach(btn => btn.classList.remove("active"));
      runSearch();
    });
  }

  // Clear season filter (removes .active from season buttons)
  const btnSeason = document.getElementById("clearSeason");
  if (btnSeason) {
    btnSeason.addEventListener("click", () => {
      document.querySelectorAll(".season-btn.active")
        .forEach(btn => btn.classList.remove("active"));
      runSearch();
    });
  }

  // Clear regions filter (unchecks region checkboxes)
  const btnRegions = document.getElementById("clearRegions");
  if (btnRegions) {
    btnRegions.addEventListener("click", () => {
      document.querySelectorAll(".region:checked")
        .forEach(cb => { cb.checked = false; });
      runSearch();
    });
  }

  // Clear marine life filter (unchecks species checkboxes)
  const btnMarine = document.getElementById("clearMarine");
  if (btnMarine) {
    btnMarine.addEventListener("click", () => {
      document.querySelectorAll(".species:checked")
        .forEach(cb => { cb.checked = false; });
      runSearch();
    });
  }

  // Initialize slider and filter buttons
  const tempSlider = bindDualRange(() => runSearch(tempSlider)); // Water temp slider
  bindMonthButtons(runSearch);                 // Month filter buttons
  bindSeasonButtons(runSearch);                // Season filter buttons
  bindLiveSearch(() => runSearch(tempSlider)); // Live search for filters
  const btn = document.getElementById('btnSearch');
  if (btn) btn.addEventListener('click', () => runSearch(tempSlider));
  runSearch(tempSlider); // Initial search
});

