(() => {
  "use strict";

  const modal = document.querySelector("[data-chat-table-chart-modal]");
  if (!modal) return;
  const statusEl = modal.querySelector("[data-chat-table-chart-status]");
  const canvasWrap = modal.querySelector("[data-chat-table-chart-canvas-wrap]");
  const canvas = modal.querySelector("[data-chat-table-chart-canvas]");
  const tableWrap = modal.querySelector("[data-chat-table-chart-table-wrap]");
  const exportFooter = modal.querySelector("[data-chat-table-chart-export-footer]");
  const typeButtons = [...modal.querySelectorAll("[data-chat-chart-type]")];

  let chart = null;
  let currentType = "bar";
  let currentData = null;

  const colors = [
    "#4e79a7","#f28e2b","#59a14f","#e15759","#76b7b2","#edc949",
    "#af7aa1","#ff9da7","#9c755f","#bab0ab","#2f6fb3","#86bcb6"
  ];

  const showStatus = (text) => { if (statusEl) statusEl.textContent = text || ""; };

  const close = () => {
    modal.hidden = true;
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    destroyChart();
  };

  const open = () => {
    modal.hidden = false;
    modal.classList.add("is-open");
    document.body.classList.add("modal-open");
  };

  const destroyChart = () => {
    if (chart) { chart.destroy(); chart = null; }
  };

  const parseNumber = (value) => {
    const raw = String(value || "").trim().replace(/\u00a0/g, " ");
    if (!raw) return null;
    // Use leading numeric value when cell starts with a number (e.g. "10 (Excellent)").
    const m = raw.match(/^[-+]?\d+(?:[.,]\d+)?/);
    if (!m) return null;
    const n = Number(m[0].replace(",", "."));
    return Number.isFinite(n) ? n : null;
  };

  const extractTable = (table) => {
    const headers = [...table.querySelectorAll("thead th")].map((th) => (th.textContent || "").trim());
    const rows = [...table.querySelectorAll("tbody tr")].map((tr) => {
      const cells = [...tr.querySelectorAll("th,td")].map((td) => (td.textContent || "").trim());
      return cells;
    }).filter((row) => row.length);
    return { headers, rows };
  };

  const makeDatasets = (data) => {
    const labels = data.rows.map((r) => r[0] || "");
    const seriesHeaders = data.headers.slice(1);
    const datasets = seriesHeaders.map((name, index) => {
      const color = colors[index % colors.length];
      const values = data.rows.map((r) => parseNumber(r[index + 1]));
      return { name, color, values, labels };
    });
    return { labels, datasets };
  };

  const setActiveType = (type) => {
    currentType = type;
    typeButtons.forEach((btn) => {
      const active = btn.dataset.chatChartType === type;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  };

  const renderTableView = (fancy) => {
    destroyChart();
    canvasWrap.hidden = true;
    tableWrap.hidden = false;
    tableWrap.replaceChildren();
    if (!currentData) return;
    const table = document.createElement("table");
    table.className = fancy ? "chat-table-chart-preview-table is-fancy" : "chat-table-chart-preview-table";
    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    currentData.headers.forEach((h) => {
      const th = document.createElement("th");
      th.textContent = h;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    const tbody = document.createElement("tbody");
    currentData.rows.forEach((row) => {
      const tr = document.createElement("tr");
      currentData.headers.forEach((_, i) => {
        const td = document.createElement(i === 0 ? "th" : "td");
        td.textContent = row[i] ?? "";
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    showStatus(fancy ? "Fancy table view." : "Table view.");
  };

  const buildChartConfig = (type, data) => {
    const { labels, datasets } = makeDatasets(data);
    const numericDatasets = datasets.filter((ds) => ds.values.some((v) => v !== null));
    const useDatasets = numericDatasets.length ? numericDatasets : datasets;

    if (type === "scatter") {
      return {
        type: "scatter",
        data: {
          datasets: useDatasets.map((ds) => ({
            label: ds.name,
            data: ds.values.map((v, i) => ({ x: i + 1, y: v })).filter((p) => p.y !== null),
            backgroundColor: ds.color,
            borderColor: ds.color,
          })),
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          scales: {
            x: { type: "linear", title: { display: true, text: data.headers[0] || "Row" }, ticks: { precision: 0 } },
            y: { title: { display: true, text: "Value" } }
          }
        }
      };
    }

    if (type === "bubble") {
      return {
        type: "bubble",
        data: {
          datasets: useDatasets.map((ds) => ({
            label: ds.name,
            data: ds.values.map((v, i) => v === null ? null : ({ x: i + 1, y: v, r: 8 })).filter(Boolean),
            backgroundColor: ds.color + "99",
            borderColor: ds.color,
          })),
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          scales: {
            x: { type: "linear", title: { display: true, text: data.headers[0] || "Row" }, ticks: { precision: 0 } },
            y: { title: { display: true, text: "Value" } }
          }
        }
      };
    }

    if (type === "doughnut") {
      const first = useDatasets[0];
      const vals = (first ? first.values : labels.map(() => null)).map((v) => v ?? 0);
      return {
        type: "doughnut",
        data: {
          labels,
          datasets: [{ label: first ? first.name : "Value", data: vals, backgroundColor: labels.map((_, i) => colors[i % colors.length]) }]
        },
        options: { responsive: true, maintainAspectRatio: false }
      };
    }

    if (type === "radar") {
      return {
        type: "radar",
        data: {
          labels,
          datasets: useDatasets.map((ds) => ({
            label: ds.name,
            data: ds.values.map((v) => v ?? 0),
            backgroundColor: ds.color + "33",
            borderColor: ds.color,
            pointBackgroundColor: ds.color,
          }))
        },
        options: { responsive: true, maintainAspectRatio: false }
      };
    }

    const horizontal = type === "horizontal";
    const line = type === "line";
    return {
      type: line ? "line" : "bar",
      data: {
        labels,
        datasets: useDatasets.map((ds) => ({
          label: ds.name,
          data: ds.values.map((v) => v ?? 0),
          backgroundColor: line ? ds.color + "33" : ds.color + "cc",
          borderColor: ds.color,
          borderWidth: 2,
          fill: false,
          tension: 0.2,
        }))
      },
      options: {
        indexAxis: horizontal ? "y" : "x",
        responsive: true, maintainAspectRatio: false,
        scales: {
          x: { beginAtZero: true },
          y: { beginAtZero: true }
        }
      }
    };
  };

  const renderChart = () => {
    if (!currentData) return;
    if (currentType === "table" || currentType === "fancy-table") {
      renderTableView(currentType === "fancy-table");
      return;
    }
    tableWrap.hidden = true;
    tableWrap.replaceChildren();
    canvasWrap.hidden = false;
    destroyChart();
    if (typeof window.Chart !== "function") {
      showStatus("Chart.js is not available.");
      return;
    }
    const { datasets } = makeDatasets(currentData);
    const hasNumeric = datasets.some((ds) => ds.values.some((v) => v !== null));
    if (!hasNumeric) {
      showStatus("No numeric values found for chart. Showing table view.");
      renderTableView(false);
      setActiveType("table");
      return;
    }
    const config = buildChartConfig(currentType, currentData);
    chart = new window.Chart(canvas.getContext("2d"), config);
    showStatus("");
  };

  const exportFilename = (ext) => `table-chart.${ext}`;

  const downloadBlob = async (blob, name, mime, ext) => {
    if (window.CairnmarkTableTools?.saveBlob) {
      await window.CairnmarkTableTools.saveBlob(blob, name, [{ description: ext.toUpperCase(), accept: { [mime]: [`.${ext}`] } }]);
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  };

  const chartImageBlob = async (format) => {
    if (!chart) throw new Error("No chart to export.");
    const sourceCanvas = chart.canvas;
    const w = sourceCanvas.width || 1200;
    const h = sourceCanvas.height || 700;
    const out = document.createElement("canvas");
    out.width = w; out.height = h;
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(sourceCanvas, 0, 0, w, h);
    if (format === "svg") {
      const png = out.toDataURL("image/png");
      const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image href="${png}" width="${w}" height="${h}"/></svg>`;
      return new Blob([svg], { type: "image/svg+xml" });
    }
    const jpg = await new Promise((resolve) => out.toBlob(resolve, "image/jpeg", 0.92));
    return jpg;
  };

  const exportChartImage = async (format) => {
    const blob = await chartImageBlob(format);
    const mime = format === "svg" ? "image/svg+xml" : "image/jpeg";
    await downloadBlob(blob, exportFilename(format), mime, format);
  };

  const exportTableData = async (format) => {
    if (!currentData) return;
    const extension = { pdf: "pdf", docx: "rtf", xls: "xls", md: "md" }[format];
    const mimeType = { pdf: "application/pdf", docx: "application/rtf", xls: "application/vnd.ms-excel", md: "text/markdown" }[format];
    if (!extension) return;
    if (format === "md") {
      const headers = currentData.headers;
      const rows = currentData.rows;
      const escape = (v) => String(v || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
      const line = (cells) => `| ${cells.map(escape).join(" | ")} |`;
      const sep = `| ${headers.map(() => "---").join(" | ")} |`;
      const md = [line(headers), sep, ...rows.map((r) => line(headers.map((_, i) => r[i] || "")))].join("\n");
      await downloadBlob(new Blob([md], { type: mimeType }), `table.${extension}`, mimeType, extension);
      return;
    }
    const response = await fetch("/chat/export_table", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ format, headers: currentData.headers, rows: currentData.rows, aligns: currentData.headers.map(() => "left") }),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error || "Export failed");
    }
    const blob = await response.blob();
    await downloadBlob(blob, `table.${extension}`, mimeType, extension);
  };

  modal.addEventListener("click", async (event) => {
    const closeBtn = event.target.closest("[data-chat-table-chart-close]");
    if (closeBtn || event.target === modal) {
      close();
      return;
    }
    const typeBtn = event.target.closest("[data-chat-chart-type]");
    if (typeBtn) {
      setActiveType(typeBtn.dataset.chatChartType || "bar");
      renderChart();
      return;
    }
    const exportBtn = event.target.closest("[data-chat-table-chart-export]");
    if (exportBtn) {
      const format = exportBtn.dataset.chatTableChartExport;
      const old = exportBtn.textContent;
      exportBtn.disabled = true;
      try {
        if (format === "svg" || format === "jpg") {
          if (!chart) { showStatus("Switch to a chart view to export SVG/JPG."); return; }
          await exportChartImage(format);
        } else {
          await exportTableData(format);
        }
      } catch (error) {
        showStatus(error?.message || "Export failed.");
      } finally {
        exportBtn.disabled = false;
        exportBtn.textContent = old;
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) close();
  });

  const openForTable = (table) => {
    currentData = extractTable(table);
    if (!currentData.headers.length) {
      showStatus("No table data found.");
    }
    setActiveType("bar");
    open();
    renderChart();
  };

  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-table-chart]");
    if (!btn) return;
    const table = btn.closest(".markdown-table-wrap")?.querySelector("table");
    if (!table) return;
    event.preventDefault();
    openForTable(table);
  });

})();
