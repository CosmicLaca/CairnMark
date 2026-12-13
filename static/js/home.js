(() => {
  "use strict";

  const configElement = document.querySelector("[data-home-dashboard-config]");
  if (!configElement || typeof window.Chart !== "function") {
    return;
  }

  let benchmarks;
  try {
    benchmarks = JSON.parse(configElement.textContent || "[]");
  } catch (_error) {
    return;
  }

  const dashboard = document.querySelector(".home-dashboard");
  const chartPalette = () => {
    const styles = window.getComputedStyle(dashboard);
    return {
      quality: styles.getPropertyValue("--home-quality-fill").trim(),
      qualityBorder: styles.getPropertyValue("--home-teal").trim(),
      speed: styles.getPropertyValue("--home-speed-fill").trim(),
      speedBorder: styles.getPropertyValue("--home-blue").trim(),
      text: styles.getPropertyValue("--home-chart-text").trim(),
      grid: styles.getPropertyValue("--home-chart-grid").trim(),
    };
  };

  const charts = [];
  const workspaceCanvas = document.querySelector("[data-home-workspace-chart]");
  if (workspaceCanvas) {
    const index = Number.parseInt(workspaceCanvas.dataset.homeWorkspaceChart, 10);
    const chartData = benchmarks[index] && benchmarks[index].chart;
    if (chartData) {
      const rows = chartData.labels
        .map((label, rowIndex) => ({
          label,
          quality: chartData.quality[rowIndex],
        }))
        .filter((row) => Number.isFinite(row.quality))
        .sort((left, right) => (
          right.quality - left.quality
          || left.label.localeCompare(right.label)
        ))
        .slice(0, 5);
      if (rows.length) {
        const palette = chartPalette();
        charts.push(new window.Chart(workspaceCanvas, {
          type: "bar",
          data: {
            labels: rows.map((row) => row.label),
            datasets: [{
              label: "Quality",
              data: rows.map((row) => row.quality),
              backgroundColor: palette.quality,
              borderColor: palette.qualityBorder,
              borderWidth: 1,
              borderRadius: 3,
              barThickness: 10,
              homeMetric: "quality",
            }],
          },
          options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 300 },
            plugins: {
              legend: { display: false, labels: { color: palette.text } },
              tooltip: {
                callbacks: {
                  label(context) {
                    return `Quality: ${context.parsed.x}%`;
                  },
                },
              },
            },
            scales: {
              x: {
                beginAtZero: true,
                max: 100,
                ticks: {
                  color: palette.text,
                  font: { size: 9 },
                  callback(value) {
                    return `${value}%`;
                  },
                },
                grid: { color: palette.grid },
              },
              y: {
                grid: { display: false },
                ticks: {
                  color: palette.text,
                  font: { size: 9 },
                  callback(value) {
                    const label = this.getLabelForValue(value);
                    return label.length > 24
                      ? `${label.slice(0, 22)}…`
                      : label;
                  },
                },
              },
            },
          },
        }));
      }
    }
  }

  document.querySelectorAll("[data-home-benchmark-chart]").forEach((canvas) => {
    const index = Number.parseInt(canvas.dataset.homeBenchmarkChart, 10);
    const chartData = benchmarks[index] && benchmarks[index].chart;
    if (!chartData) {
      return;
    }

    const datasets = [];
    const palette = chartPalette();
    if (chartData.quality.some((value) => value !== null)) {
      datasets.push({
        label: "Quality",
        data: chartData.quality,
        backgroundColor: palette.quality,
        borderColor: palette.qualityBorder,
        borderWidth: 1,
        homeMetric: "quality",
      });
    }
    if (chartData.speed.some((value) => value !== null)) {
      datasets.push({
        label: "Speed",
        data: chartData.speed,
        backgroundColor: palette.speed,
        borderColor: palette.speedBorder,
        borderWidth: 1,
        homeMetric: "speed",
      });
    }

    if (!datasets.length) {
      return;
    }

    charts.push(new window.Chart(canvas, {
      type: "bar",
      data: {
        labels: chartData.labels,
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: "index",
          intersect: false,
        },
        plugins: {
          legend: {
            align: "start",
            labels: {
              boxHeight: 8,
              boxWidth: 16,
              color: palette.text,
              font: { family: "sans-serif", size: 11 },
            },
          },
          tooltip: {
            callbacks: {
              label(context) {
                return `${context.dataset.label}: ${context.parsed.y}%`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              color: palette.text,
              maxRotation: 35,
              minRotation: 0,
              callback(value) {
                const label = this.getLabelForValue(value);
                return label.length > 22 ? `${label.slice(0, 20)}…` : label;
              },
            },
          },
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              color: palette.text,
              callback(value) {
                return `${value}%`;
              },
            },
            grid: { color: palette.grid },
          },
        },
      },
    }));
  });

  const themeSelector = document.querySelector('[aria-label="Interface template"]');
  themeSelector?.addEventListener("change", () => {
    window.setTimeout(() => {
      const palette = chartPalette();
      charts.forEach((chart) => {
        chart.data.datasets.forEach((dataset) => {
          const quality = dataset.homeMetric === "quality";
          dataset.backgroundColor = quality ? palette.quality : palette.speed;
          dataset.borderColor = quality
            ? palette.qualityBorder
            : palette.speedBorder;
        });
        chart.options.plugins.legend.labels.color = palette.text;
        chart.options.scales.x.ticks.color = palette.text;
        chart.options.scales.y.ticks.color = palette.text;
        if (chart.options.scales.x.grid.display !== false) {
          chart.options.scales.x.grid.color = palette.grid;
        }
        if (chart.options.scales.y.grid.display !== false) {
          chart.options.scales.y.grid.color = palette.grid;
        }
        chart.update("none");
      });
    }, 0);
  });

  document.addEventListener("cairnmark:navigation-before", () => {
    charts.forEach((chart) => chart.destroy());
  }, { once: true });
})();
