/* global Chart, ids */

// Small helper for DOM selection
const $ = (sel, root = document) => root.querySelector(sel);

(() => {
  // Exit if no valid ids array
  if (!Array.isArray(ids) || !ids.length) return;

  // Month names and color palette for chart lines
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const palette = ["#3b82f6","#ef4444","#10b981","#f59e0b","#8b5cf6"];

  let chart = null;
  let details = [];
  const hiddenDestIds = new Set(); // Tracks which destinations are hidden in chart

  // Fetch destination detail from API
  async function getDetail(id) {
    const res = await fetch(`/api/destinations/${id}`, { headers: { "Accept": "application/json" } });
    if (!res.ok) throw new Error(`Detail ${id} ${res.status}`);
    return res.json();
  }

  // Build datasets for Chart.js from destination details
  function buildDatasets(dests) {
    const datasets = [];
    dests.forEach((d, i) => {
      const color = palette[i % palette.length];
      const m = d.preview?.months || [];
      const water = d.preview?.water || [];
      const air   = d.preview?.air   || [];

      // Water (solid line)
      datasets.push({
        label: `${d.name} — water`,
        seriesType: "water",
        destId: d.id,
        data: m.map((mm, idx) => ({ x: mm, y: water[idx] })),
        borderColor: color,
        backgroundColor: color,
        fill: false,
        tension: 0.25,
        pointRadius: 2,
        pointHoverRadius: 4
      });

      // Air (dashed line), only if present
      if (air && air.length) {
        datasets.push({
          label: `${d.name} — air`,
          seriesType: "air",
          destId: d.id,
          data: m.map((mm, idx) => ({ x: mm, y: air[idx] })),
          borderColor: color,
          backgroundColor: color,
          borderDash: [6, 4],
          fill: false,
          tension: 0.25,
          pointRadius: 2,
          pointHoverRadius: 4
        });
      }
    });
    return datasets;
  }

  // Render the comparison chart
  function renderChart() {
    const ctx = $("#cmpChart");
    if (!ctx) return;

    if (chart) {
      chart.destroy();
      chart = null;
    }

    const ds = buildDatasets(details);
    chart = new Chart(ctx, {
      type: "line",
      data: { datasets: ds },
      options: {
        parsing: false,
        animation: false,
        interaction: { mode: "nearest", axis: "x", intersect: false },
        scales: {
          x: {
            type: "linear",
            min: 1,
            max: 12,
            ticks: {
              stepSize: 1,
              callback: (val) => monthNames[val - 1] || val
            }
          },
          y: { title: { display: true, text: "Temperature °C" } }
        },
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              // One legend item per destination (group datasets by destId)
              generateLabels(chart) {
                const ds = chart.data.datasets || [];
                const byDest = new Map();

                ds.forEach((d, i) => {
                  if (!byDest.has(d.destId)) {
                    byDest.set(d.destId, {
                      text: (d.label || "").replace(" — water", "").replace(" — air", ""),
                      fillStyle: d.borderColor,
                      strokeStyle: d.borderColor,
                      lineWidth: 3,
                      hidden: hiddenDestIds.has(d.destId),
                      // datasetIndex is required so Chart.js draws a swatch
                      datasetIndex: i,
                      // custom for onClick
                      _destId: d.destId
                    });
                  }
                });

                return Array.from(byDest.values());
              }
            },
            onClick(e, legendItem, legend) {
              const destId = legendItem._destId;
              if (hiddenDestIds.has(destId)) {
                hiddenDestIds.delete(destId);
              } else {
                hiddenDestIds.add(destId);
              }
              applySeriesVisibility();
            }
          },
          tooltip: {
            callbacks: {
              // Title: month name
              title: (items) => {
                const m = items?.[0]?.parsed?.x;
                const idx = Math.max(1, Math.min(12, Math.round(m || 1)));
                return monthNames[idx - 1];
              },
              // Label: "<Destination> (water/air): <value>°C"
              label: (ctx) => {
                const name = (ctx.dataset.label || "").replace(" — water","").replace(" — air","");
                const kind = ctx.dataset.seriesType === "air" ? "air" : "water";
                const v = ctx.parsed.y;
                const val = Number.isFinite(v) ? (Math.round(v * 10) / 10).toFixed(1) : v;
                return `${name} (${kind}): ${val}°C`;
              }
            }
          }
        }
      }
    });

    applySeriesVisibility(); // enforce current toggles
  }

  // Show/hide series based on legend and toggles
  function applySeriesVisibility() {
    if (!chart) return;

    const showWater = $("#toggle-water")?.checked ?? true;
    const showAir   = $("#toggle-air")?.checked ?? true;

    chart.data.datasets.forEach(ds => {
      const destHidden = hiddenDestIds.has(ds.destId);
      const typeHidden = (ds.seriesType === "water" && !showWater) ||
                         (ds.seriesType === "air"   && !showAir);

      ds.hidden = destHidden || typeHidden;
    });

    chart.update();
  }

  // Wire up toggles for water/air series
  function wireToggles(haveAir) {
    const toggleWater = $("#toggle-water");
    const toggleAir   = $("#toggle-air");

    // If no air data across all selections, disable Air toggle
    if (!haveAir && toggleAir) {
      toggleAir.checked = false;
      toggleAir.disabled = true;
      const lbl = document.querySelector('label[for="toggle-air"]');
      if (lbl) lbl.classList.add("disabled");
    }

    if (toggleWater) toggleWater.addEventListener("change", applySeriesVisibility);
    if (toggleAir)   toggleAir.addEventListener("change", applySeriesVisibility);
  }

  // Render the comparison table below the chart
  function renderOtherComparisonsTable() {
    const tbody = document.getElementById("cmpTableBody");
    if (!tbody) return;

    // Tiny HTML escaper (since we set innerHTML below)
    const esc = (s) =>
      String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    // Extract a human-friendly name out of an item (string or object)
    const speciesName = (item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        return (
          item.name ??
          item.common_name ??
          item.title ??
          item.species ??
          item.value ??
          ""
        );
      }
      return "";
    };

    // Build a comma-separated list; truncate after 3 with ellipsis
    const toList = (arr, max = 3) => {
      const names = (Array.isArray(arr) ? arr : []).map(speciesName).filter(Boolean);
      if (!names.length) return "";
      const unique = Array.from(new Set(names)); // de-dup just in case
      const shown = unique.slice(0, max).join(", ");
      return unique.length > max ? `${shown}…` : shown;
    };

    const rows = details.map((d) => {
      const speciesArr = d?.meta?.species || [];
      const fullList   = (Array.isArray(speciesArr) ? speciesArr : []).map(speciesName).filter(Boolean);
      const listShort  = toList(speciesArr);
      const speciesCnt = d?.meta?.species_count ?? fullList.length;

      return `
        <tr>
          <td><a href="/destination/${d.id}" class="text-decoration-none">${esc(d.name)}</a></td>
          <td>${esc(d.region ?? "")}</td>
          <td class="text-center">${d?.meta?.sites_count ?? 0}</td>
          <td class="text-center">${speciesCnt}</td>
          <td title="${esc(fullList.join(", "))}">${esc(listShort)}</td>
        </tr>
      `;
    }).join("");

    tbody.innerHTML = rows;
  }

  // Init: load all details then render chart and table
  (async () => {
    details = (await Promise.all(ids.map(id => getDetail(id).catch(() => null)))).filter(Boolean);

    const haveAir = details.some(d => d.preview && Array.isArray(d.preview.air) && d.preview.air.length);
    wireToggles(haveAir);

    renderChart();
    renderOtherComparisonsTable();
  })();
})();
