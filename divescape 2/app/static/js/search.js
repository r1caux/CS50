// search.js: main search logic and filter bindings
import {
  monthNameShort,
  debounce,
  parseCsvInts,
  parseCsvFloats,
  parseCsvStrings
} from './modules/utils.js';
import {
  TICK_BY_SEASON,
  normalizeSeason,
  makeSeasonBackgroundPlugin,
  computeYBounds,
  chartAreaBorder
} from './modules/chart_helpers.js';
import { DivCompare } from './modules/compare_ui.js';

/**
 * Returns selected months as an array of numbers.
 */
export function getSelectedMonths() {
  return Array.from(document.querySelectorAll('.month-btn.active'))
              .map(btn => parseInt(btn.dataset.month, 10));
}

/**
 * Returns selected seasons as an array of strings.
 */
export function getSelectedSeasons() {
  return Array.from(document.querySelectorAll('.season-btn.active'))
              .map(btn => btn.dataset.season);
}

/**
 * Sets the result count in the UI.
 */
export function setResultCount(n) {
  const el = document.getElementById('destResultCount');
  if (el) el.textContent = `${n} result${n === 1 ? '' : 's'}`;
}

/**
 * Binds month buttons for live search.
 */
export function bindMonthButtons(runSearch) {
  const trigger = debounce(runSearch, 200);
  document.querySelectorAll('.month-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      trigger();
    });
  });
}

/**
 * Binds season buttons for live search.
 */
export function bindSeasonButtons(runSearch) {
  const trigger = debounce(runSearch, 200);
  document.querySelectorAll('.season-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      trigger();
    });
  });
}

/**
 * Main search function: fetches and renders results.
 * Handles all filter parameters and updates the results grid.
 */
export async function runSearch(tempSlider) {
  // Determine water temperature filter range
  let tmin, tmax;
  if (!tempSlider) {
    tmin = 20;
    tmax = 34;
  } else {
    [tmin, tmax] = tempSlider.get().map(v => Math.round(v));
  }
  // Gather all filter selections from UI
  const months  = getSelectedMonths();
  const seasons = getSelectedSeasons();
  const regions = Array.from(document.querySelectorAll('.region:checked')).map(cb => cb.value);
  const species = Array.from(document.querySelectorAll('.species:checked')).map(cb => cb.value);
  const marineMode = document.querySelector('input[name="marineMode"]:checked')?.value || 'or';
  const q = document.getElementById('destSearch')?.value?.trim() || '';

  // Build query parameters for search API
  const params = new URLSearchParams();
  for (const m of months) params.append('months', m);
  for (const s of seasons) params.append('seasons', s);
  params.set('tmin', tmin);
  params.set('tmax', tmax);
  for (const r of regions) params.append('regions', r);
  for (const sp of species) params.append('species', sp);
  if (species.length > 0) params.set('marine_mode', marineMode);
  if (q) params.set('q', q);

  // Show loading indicator in results grid
  const results = document.getElementById('resultsGrid');
  results.innerHTML = '<div class="text-muted">Loading…</div>';
  try {
    // Fetch filtered destination data from server
    const res = await fetch('/search?' + params.toString());
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    setResultCount(data.length); // Update result count in UI
    results.innerHTML = '';
    if (!data.length) {
      // No results found
      results.innerHTML = '<p class="text-muted">No destinations match your filters.</p>';
      return;
    }
    // Create cards and charts in a single pass (no deferred/batch rendering)
    data.forEach((row) => {
      // Parse CSV fields for chart data
      const monthsArr = parseCsvInts(row.months_csv);
      const waterArr  = parseCsvFloats(row.water_csv);
      const seasons   = parseCsvStrings(row.season_csv);
      const seasonsNorm = seasons.map(normalizeSeason);
      const labels = monthsArr.map(monthNameShort);
      const { yMin, yMax } = computeYBounds(waterArr);
      
      // Create card element
      const col = document.createElement('div');
      col.className = 'result-item';
      const canvasId = `chart_${row.id}_${Math.random().toString(36).slice(2,8)}`;
      const href = `/destination/${row.id}`;
      col.innerHTML = `
        <a href="${href}" class="card-link-wrapper text-reset text-decoration-none">
          <div class="card h-100 shadow-sm">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-center mb-2">
                <h5 class="card-title mb-0">${row.name}</h5>
                <div class="btn-group btn-group-sm" role="group">
                  <input type="checkbox" class="btn-check compare-toggle"
                        data-id="${row.id}" data-name="${row.name}" id="cmp-${row.id}" autocomplete="off">
                  <label class="btn btn-outline-secondary mb-0" for="cmp-${row.id}">Compare</label>
                </div>
              </div>
              <p class="card-text"><small class="text-muted">${row.region ?? ''}</small></p>
              <div class="mb-3">
                <canvas id="${canvasId}" height="90"></canvas>
              </div>
            </div>
          </div>
        </a>
      `;
      results.appendChild(col);

      // Create chart immediately if we have matching data
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      if (monthsArr.length && waterArr.length && monthsArr.length === waterArr.length) {
        const ctx = canvas.getContext('2d');
        new Chart(ctx, {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: 'Water °C',
              data: waterArr,
              tension: 0.3,
              pointRadius: 2
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            layout: { padding: { top: 4, bottom: 2 } },
            plugins: { legend: { display: false } },
            scales: {
              x: {
                grid: { display: false, drawBorder: false },
                ticks: {
                  color: (ctx) => {
                    const i = ctx.tick.value;
                    return TICK_BY_SEASON[seasonsNorm[i]] || undefined;
                  }
                }
              },
              y: {
                min: yMin,
                max: yMax,
                grid: { display: true, drawBorder: false, drawTicks: false },
                ticks: {
                  autoSkip: false,
                  padding: 8,
                  callback: v => v
                },
                afterBuildTicks(scale) {
                  scale.ticks = [{ value: yMin }, { value: yMax }];
                }
              }
            }
          },
          plugins: [ chartAreaBorder, makeSeasonBackgroundPlugin(seasonsNorm, labels) ]
        });
      } else {
        // No temperature data available
        const ctx = canvas.getContext('2d');
        ctx.font = '12px system-ui';
        ctx.fillStyle = '#6c757d';
        ctx.fillText('No temperature data for selected months', 8, 20);
      }
    });
    
    // Attach compare toggles to new results
    DivCompare.attachCompareToggles(results);
    // Sync compare UI and trigger layout update
    requestAnimationFrame(() => {
      DivCompare.syncUI();
      setTimeout(() => DivCompare.syncUI(), 0);
      document.dispatchEvent(new CustomEvent('divescape:results-rendered'));
    });
  } catch (err) {
    // Handle fetch or render errors
    console.error('Search failed', err);
    results.innerHTML = `<div class="alert alert-danger">Search failed: ${String(err)}`;
    setResultCount(0);
    // alignNavbarSearchToCards(); // layout.js handles this
  }
}

/**
 * Binds live search events for all filters.
 */
export function bindLiveSearch(runSearch) {
  const trigger = debounce(runSearch, 200);
  document.querySelectorAll('.month,.region,.species').forEach(el => {
    el.addEventListener('change', trigger);
  });
  // Add marine mode (AND/OR) radio buttons to live search
  document.querySelectorAll('input[name="marineMode"]').forEach(el => {
    el.addEventListener('change', trigger);
  });
  const destSearch = document.getElementById('destSearch');
  if (destSearch) {
    destSearch.addEventListener('input', trigger);
    destSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { destSearch.value = ''; trigger(); }
    });
  }
  document.querySelectorAll('#tmin,#tmax').forEach(el => {
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') runSearch(); });
  });
}
