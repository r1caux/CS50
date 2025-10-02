// slider.js: dual-range slider logic
import { debounce, clamp } from './utils.js';

/**
 * Initializes and binds the dual-range slider for water temperature.
 * Handles thumb movement, value display, and triggers search on change.
 */
export function bindDualRange(runSearch) {
  const wrap = document.getElementById('tempSlider');
  if (!wrap) return;

  const loInput = document.getElementById('rangeLo');
  const hiInput = document.getElementById('rangeHi');
  const fill    = wrap.querySelector('.fill');
  const labLo   = document.getElementById('labelLo');
  const labHi   = document.getElementById('labelHi');

  const MIN  = parseInt(wrap.dataset.min || loInput.min || "20", 10);
  const MAX  = parseInt(wrap.dataset.max || loInput.max || "34", 10);
  const STEP = parseInt(wrap.dataset.step || loInput.step || "1", 10);

  // Clamp value between min and max
  const clampVal = (v, a=MIN, b=MAX) => Math.min(b, Math.max(a, v));
  const pct   = v => ((v - MIN) * 100) / (MAX - MIN);

  // Ensure lo <= hi
  function normalizeOrder() {
    let lo = parseInt(loInput.value, 10);
    let hi = parseInt(hiInput.value, 10);
    if (lo > hi) [lo, hi] = [hi, lo];
    loInput.value = lo; hiInput.value = hi;
  }

  // Update fill bar and thumb labels
  function syncFillAndLabels() {
    const lo = parseInt(loInput.value, 10);
    const hi = parseInt(hiInput.value, 10);
    labLo.textContent = `${lo}°C`;
    labHi.textContent = `${hi}°C`;
    const cs = getComputedStyle(wrap);
    const thumbPx = parseFloat(cs.getPropertyValue('--slider-thumb')) || 20;
    const rangeW = loInput.clientWidth || wrap.clientWidth;
    const toPct = (v) => ((v - MIN) / (MAX - MIN));
    const loX = (thumbPx / 2) + toPct(lo) * (rangeW - thumbPx);
    const hiX = (thumbPx / 2) + toPct(hi) * (rangeW - thumbPx);
    fill.style.left  = (loX / rangeW) * 100 + '%';
    fill.style.right = (100 - (hiX / rangeW) * 100) + '%';
    const wrapW = wrap.clientWidth;
    const clampPx = (px, el) => {
      const w = el.offsetWidth || 32;
      return Math.max(w / 2, Math.min(wrapW - w / 2, px));
    };
    labLo.style.left = (clampPx(loX, labLo) / wrapW * 100) + '%';
    labHi.style.left = (clampPx(hiX, labHi) / wrapW * 100) + '%';
  }

  const listeners = { update: [], change: [] };
  const on = (evt, fn) => (listeners[evt] || []).push(fn);
  const notify = (evt) => (listeners[evt] || []).forEach(fn => fn([loInput.value, hiInput.value]));

  // Bind input/change events to both sliders
  ['input','change'].forEach(evt => {
    loInput.addEventListener(evt, () => {
      loInput.value = clampVal(parseInt(loInput.value,10));
      normalizeOrder(); syncFillAndLabels(); notify(evt === 'input' ? 'update' : 'change');
    });
    hiInput.addEventListener(evt, () => {
      hiInput.value = clampVal(parseInt(hiInput.value,10));
      normalizeOrder(); syncFillAndLabels(); notify(evt === 'input' ? 'update' : 'change');
    });
  });

  normalizeOrder(); syncFillAndLabels();

  // public object compatible with your runSearch
  const tempSlider = {
    get() { return [parseInt(loInput.value,10), parseInt(hiInput.value,10)]; },
    set([lo,hi]) {
      loInput.value = clampVal(parseInt(lo,10));
      hiInput.value = clampVal(parseInt(hi,10));
      normalizeOrder(); syncFillAndLabels(); notify('update');
    },
    on
  };

  // hook search
  const trigger = debounce(runSearch, 200);
  tempSlider.on('change', trigger);

  window.addEventListener('resize', syncFillAndLabels, { passive: true });

  return tempSlider;
}
