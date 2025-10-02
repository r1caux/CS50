// chart_helpers.js: chart-related helpers
/**
 * Season fill colors for chart backgrounds.
 * Used to visually distinguish dry, wet, and shoulder seasons in charts.
 */
export const FILL_BY_SEASON = {
  dry:       'rgba(25,135,84,0.12)',
  wet:       'rgba(13,110,253,0.12)',
  shoulder:  'rgba(108,117,125,0.10)'
};

/**
 * Season tick colors for chart axes.
 * Used to color axis ticks based on season.
 */
export const TICK_BY_SEASON = {
  dry:      '#198754',
  wet:      '#0d6efd',
  shoulder: '#6c757d'
};

/**
 * Normalize season strings safely to one of: dry, wet, shoulder.
 */
export function normalizeSeason(s) {
  s = String(s || '').trim().toLowerCase();
  if (s.startsWith('dry')) return 'dry';
  if (s.startsWith('wet')) return 'wet';
  if (s.startsWith('sho')) return 'shoulder';
  return '';
}

/**
 * Chart.js plugin for season background coloring.
 * Draws colored backgrounds for each season segment in the chart.
 */
export function makeSeasonBackgroundPlugin(seasonsNorm, labels) {
  return {
    id: 'seasonBackground',
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      if (!chartArea) return;
      const { left, right, top, bottom } = chartArea;
      const x = scales.x;
      const n = labels.length;
      if (!n) return;
      const centers = Array.from({ length: n }, (_, i) => x.getPixelForTick(i));
      const mids = centers.slice(0, -1).map((c, i) => (c + centers[i + 1]) / 2);
      const edges = [left, ...mids, right].map(v => Math.round(v));
      ctx.save();
      for (let i = 0; i < n; i++) {
        const season = seasonsNorm[i];
        const fill = FILL_BY_SEASON[season];
        if (!fill) continue;
        const xStart = edges[i];
        const xEnd   = edges[i + 1];
        if (xEnd > xStart) {
          ctx.fillStyle = fill;
          ctx.fillRect(xStart, top, xEnd - xStart, bottom - top);
        }
      }
      ctx.restore();
    }
  };
}

/**
 * Compute smart Y axis bounds for chart.
 * Returns min and max values for the Y axis based on data.
 */
export function computeYBounds(waterArr) {
  const min = Math.min(...waterArr);
  const max = Math.max(...waterArr);
  const yMin = (min % 1 === 0) ? min - 1 : Math.floor(min);
  const yMax = (max % 1 === 0) ? max + 1 : Math.ceil(max);
  return { yMin, yMax };
}

/**
 * Chart.js plugin for drawing chart area border.
 * Adds a border around the chart area for visual clarity.
 */
export const chartAreaBorder = {
  id: 'chartAreaBorder',
  beforeDraw(chart) {
    const { ctx, chartArea: { left, top, width, height } } = chart;
    ctx.save();
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.strokeRect(left, top, width, height);
    ctx.restore();
  }
};
