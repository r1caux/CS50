// static/js/compare_ui.js
// Handles compare drawer UI and localStorage state for destination comparison
export const DivCompare = (() => {
  const STORAGE_KEY = "compareSelection"; // Key for localStorage
  const state = new Map(); // id -> name mapping for selected destinations
  let observer = null;

  // Load compare state from localStorage
  function load() {
    state.clear();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      saved.forEach(({ id, name }) => state.set(Number(id), name));
    } catch (e) {}
  }
  // Save compare state to localStorage
  function save() {
    const arr = [...state.entries()].map(([id, name]) => ({ id, name }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  // Update the compare drawer UI based on current state
  function updateDrawer() {
    const drawer = document.getElementById("compareDrawer");
    if (!drawer) return;

    const list = document.getElementById("compareList");
    const btnGo = document.getElementById("compareGo");
    const btnClear = document.getElementById("compareClear");
    const ids  = [...state.keys()];

    if (ids.length === 0) {
      drawer.classList.add("d-none");
      if (btnGo)   { btnGo.classList.add("disabled"); btnGo.href = "#"; }
      if (btnClear) btnClear.disabled = true;
      if (list) list.textContent = "";
      return;
    }

    drawer.classList.remove("d-none");

    if (list) {
      list.textContent = ids.map(id => state.get(id)).join(" • ");
    }

    if (btnGo) {
      btnGo.classList.toggle("disabled", ids.length < 2);
      btnGo.href = ids.length >= 2 ? `/compare?ids=${ids.join(",")}` : "#";
    }

    if (btnClear) {
      btnClear.disabled = false;
    }
  }

  // Set .active on paired label for Bootstrap btn-check pattern
  function forceLabelActive(el) {
    const lab = document.querySelector(`label[for="${el.id}"]`);
    if (lab) lab.classList.toggle("active", !!el.checked);
  }

  // Bind change event to compare toggles
  function bind(el) {
    if (el.dataset.compareBound) return;
    el.dataset.compareBound = "1";
    const id = Number(el.dataset.id);
    const name = el.dataset.name || `Destination ${id}`;
    el.addEventListener("change", () => {
      if (el.checked) state.set(id, name);
      else state.delete(id);
      save();
      forceLabelActive(el);
      updateDrawer();
    });
  }

  // Apply current state to all compare toggles in container
  function applyTo(container = document) {
    load();
    container.querySelectorAll(".compare-toggle").forEach(el => {
      const id = Number(el.dataset.id);
      el.checked = state.has(id);   // drives Bootstrap visuals
      forceLabelActive(el);
      bind(el);
    });
    updateDrawer();
  }

  // Observe container for re-renders and auto-apply compare toggles
  function observe(container) {
    if (observer) observer.disconnect();
    observer = new MutationObserver(() => {
      requestAnimationFrame(() => applyTo(container));
    });
    observer.observe(container, { childList: true, subtree: true });
  }

  // Clear all compare selections and update UI
  function clearAll() {
    state.clear();
    save();
    document.querySelectorAll(".compare-toggle").forEach(el => {
      el.checked = false;
      forceLabelActive(el);
    });
    updateDrawer();
  }

  // Re-sync on bfcache restore; defer so any auto-search re-render finishes first
  window.addEventListener("pageshow", () => {
    setTimeout(() => applyTo(document), 0);
  });

  // Re-sync after the app announces a full results render
  document.addEventListener("divescape:results-rendered", () => applyTo(document));

  // Clear when clicking the brand
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a.navbar-brand");
    if (a) clearAll();
  });

  // Wire up "Clear" button to existing clearAll()
  document.addEventListener("DOMContentLoaded", () => {
    const btnClear = document.getElementById("compareClear");
    if (!btnClear) return;
    btnClear.addEventListener("click", () => {
      clearAll();           // uses your existing function
    });
  });

  // Public API for compare UI
  return {
    attachCompareToggles: (container) => { applyTo(container); observe(container); },
    syncUI: () => applyTo(document),
    clear: clearAll,
  };

})();