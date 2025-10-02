// destination.js: destination detail page logic and chart rendering
import {
  monthNameShort
} from './modules/utils.js';
import {
  normalizeSeason,
  makeSeasonBackgroundPlugin,
  computeYBounds,
  chartAreaBorder,
  TICK_BY_SEASON,
  FILL_BY_SEASON
} from './modules/chart_helpers.js';


/* =========================== Page Logic ============================ */

let destChart = null; // Chart.js instance for destination graph

// Toggle between table and graph views
function setView(which) {
  const btnTable = document.getElementById('btnTable');
  const btnGraph = document.getElementById('btnGraph');
  const viewTable = document.getElementById('viewTable');
  const viewGraph = document.getElementById('viewGraph');
  if (!btnTable || !btnGraph || !viewTable || !viewGraph) return;

  if (which === 'table') {
    btnTable.classList.add('active');   btnTable.setAttribute('aria-pressed', 'true');
    btnGraph.classList.remove('active');btnGraph.setAttribute('aria-pressed', 'false');
    viewTable.classList.remove('d-none');
    viewGraph.classList.add('d-none');
  } else {
    btnGraph.classList.add('active');   btnGraph.setAttribute('aria-pressed', 'true');
    btnTable.classList.remove('active');btnTable.setAttribute('aria-pressed', 'false');
    viewGraph.classList.remove('d-none');
    viewTable.classList.add('d-none');
    if (destChart) { destChart.resize(); destChart.update('none'); }
  }
}

// Initialize destination page: wire toggles and render chart
function initDestination() {
  // Wire toggle
  const btnTable = document.getElementById('btnTable');
  const btnGraph = document.getElementById('btnGraph');
  if (btnTable) btnTable.addEventListener('click', (e) => { e.preventDefault(); setView('table'); });
  if (btnGraph) btnGraph.addEventListener('click', (e) => { e.preventDefault(); setView('graph'); });

  // Data
  const dataTag = document.getElementById('monthsData');
  let raw = [];
  try { raw = JSON.parse(dataTag?.textContent || '[]'); } catch (e) { raw = []; }

  const months = raw.map(r => r.month);
  const labels = months.map(monthNameShort);
  const waterByMonth = raw.map(r => r.water_temp);
  const water = waterByMonth.filter(v => v !== null && v !== undefined);
  const airByMonth = raw.map(r => r.air_temp);
  const air = airByMonth.filter(v => v !== null && v !== undefined);
  const seasonsNorm = raw.map(r => normalizeSeason(r.season || ''));

  if (!water.length) { setView('table'); return; }

  const mergedTemps = [...waterByMonth, ...airByMonth].filter(v => v !== null && v !== undefined);
  const { yMin, yMax } = computeYBounds(mergedTemps.length ? mergedTemps : water);


  const ctxEl = document.getElementById('destChart');
  if (!ctxEl) { setView('table'); return; }
  const ctx = ctxEl.getContext('2d');

  // Create Chart.js line chart for water/air temperature
  destChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Water °C',
        data: waterByMonth,
        spanGaps: true,
        tension: 0.3,
        pointRadius: 3
      },
      {
        label: 'Air °C',
        data: airByMonth,
        spanGaps: true,
        tension: 0.3,
        pointRadius: 3,
        borderDash: [6, 3]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: { padding: { top: 4, bottom: 2 } },
      plugins: {
        legend: { display: true, position: 'bottom' },
        tooltip: { mode: 'index', intersect: false }
      },
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: {
          grid: { display: false, drawBorder: false },
          ticks: {
            color: (ctx) => {
              const i = ctx.tick.value; // category index even when autoskipped
              return TICK_BY_SEASON[seasonsNorm[i]] || undefined;
            }
          }
        },
        y: {
          min: yMin, max: yMax,
          grid: { display: true, drawBorder: false, drawTicks: false },
          ticks: {
            autoSkip: true,
            padding: 4,
            callback: v => Number(v).toFixed(0)
          },
          afterBuildTicks(scale) {
            scale.ticks = [{ value: yMin }, { value: yMax }];
          }
        }
      }
    },
    plugins: [ chartAreaBorder, makeSeasonBackgroundPlugin(seasonsNorm, labels) ]
  });

  // Default view
  setView('graph');
}

// Run init immediately if DOM is ready; otherwise wait for DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDestination);
} else {
  initDestination();
}
