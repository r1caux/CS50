// live_search.js: live search for filter lists
import { norm } from './utils.js';

/**
 * Attaches live search to a filter list.
 * Filters list items based on input.
 * @param {HTMLElement} inputEl - The search input element
 * @param {HTMLElement} listEl - The list container element
 */
export function attachLiveSearch(inputEl, listEl) {
  if (!inputEl || !listEl) return;
  const rows = [...listEl.querySelectorAll('.form-check')];
  const textOf = el => norm(el.querySelector('label')?.textContent || el.textContent || '');
  // Filters list items based on search query
  const filter = () => {
    const q = norm(inputEl.value.trim());
    rows.forEach(row => {
      row.style.display = textOf(row).includes(q) ? '' : 'none';
    });
  };
  let t;
  inputEl.addEventListener('input', () => { clearTimeout(t); t = setTimeout(filter, 120); });
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { inputEl.value = ''; filter(); }
  });
  filter();
}
