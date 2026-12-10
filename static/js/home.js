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

  const charts = [];
  document.querySelectorAll("[data-home-benchmark-chart]").forEach((canvas) => {
    const index = Number.parseInt(canvas.dataset.homeBenchmarkChart, 10);
    const chartData = benchmarks[index] && benchmarks[index].chart;
    if (!chartData) {
      return;
    }

    const datasets = [];
    if (chartData.quality.some((value) => value !== null)) {
      datasets.push({
        label: "Quality",
        data: chartData.quality,
        backgroundColor: "rgba(106, 145, 46, 0.78)",
        borderColor: "rgb(82, 116, 34)",
        borderWidth: 1,
      });
    }
    if (chartData.speed.some((value) => value !== null)) {
      datasets.push({
        label: "Speed",
        data: chartData.speed,
        backgroundColor: "rgba(50, 124, 120, 0.68)",
        borderColor: "rgb(36, 98, 95)",
        borderWidth: 1,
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
              color: "#52605c",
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
              color: "#52605c",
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
              color: "#52605c",
              callback(value) {
                return `${value}%`;
              },
            },
            grid: { color: "rgba(82, 96, 92, 0.12)" },
          },
        },
      },
    }));
  });

  document.addEventListener("cairnmark:navigation-before", () => {
    charts.forEach((chart) => chart.destroy());
  }, { once: true });
})();
