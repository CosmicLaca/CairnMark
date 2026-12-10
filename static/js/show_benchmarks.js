(() => {
    "use strict";

    const api = window.CairnmarkApi;
    const tabs = [...document.querySelectorAll("[data-category-trigger]")];
    const panels = [...document.querySelectorAll("[data-category-panel]")];
    const fileCount = document.querySelector("[data-visible-file-count]");
    const showButtons = [...document.querySelectorAll("[data-show-benchmark]")];
    const results = document.querySelector("[data-show-benchmark-results]");
    const resultsFilename = results?.querySelector("[data-show-benchmark-filename]");
    const closeButton = results?.querySelector("[data-close-show-benchmark-results]");
    const chartTypeButtons = [...document.querySelectorAll("[data-chart-type]")];
    const chartMetricButtons = [...document.querySelectorAll("[data-chart-metric]")];
    const chartStatus = document.querySelector("[data-chart-status]");
    const chartContainer = document.querySelector("[data-chart-canvas-container]");
    const chartCanvas = document.querySelector("[data-benchmark-chart]");
    const chartScope = document.querySelector("[data-chart-scope]");
    const chartScopeOptions = document.querySelector("[data-chart-scope-options]");
    const modelLegend = document.querySelector("[data-model-legend]");
    const modelLegendItems = document.querySelector("[data-model-legend-items]");
    let activeButton = null;
    let activeRequest = null;
    let activeChart = null;
    let currentContent = null;
    let currentCategory = "";
    let currentModelMetrics = [];
    let modelColorAssignments = new Map();
    let selectedChartType = "bar";
    const selectedMetrics = new Set(["quality"]);
    let selectedTopic = null;

    if (!tabs.length || !panels.length || !fileCount) return;

    const destroyChart = () => {
        activeChart?.destroy();
        activeChart = null;
    };

    const showChartStatus = (message, isError = false) => {
        if (chartStatus) {
            chartStatus.textContent = message;
            chartStatus.classList.toggle("is-error", isError);
            chartStatus.hidden = false;
        }
        if (chartContainer) chartContainer.hidden = true;
        if (modelLegend) modelLegend.hidden = true;
        modelLegendItems?.replaceChildren();
    };

    const collectTopics = (content) => {
        const topics = [];
        const seen = new Set();
        if (!Array.isArray(content)) return topics;
        content.forEach((section) => {
            if (!section || typeof section !== "object") return;
            Object.keys(section).forEach((topic) => {
                if (seen.has(topic)) return;
                seen.add(topic);
                topics.push(topic);
            });
        });
        return topics;
    };

    const collectModelMetrics = (content, topicFilter = null) => {
        const models = new Map();
        if (!Array.isArray(content)) return [];
        content.forEach((section) => {
            if (!section || typeof section !== "object") return;
            Object.entries(section).forEach(([topicName, topic]) => {
                if (topicFilter !== null && topicName !== topicFilter) return;
                const items = Array.isArray(topic?.benchmarks) ? topic.benchmarks : [];
                items.forEach((item) => {
                    const answers = Array.isArray(item?.answers) ? item.answers : [];
                    answers.forEach((answer) => {
                        if (!answer || typeof answer !== "object") return;
                        const hasScore = typeof answer.score === "number"
                            && Number.isFinite(answer.score);
                        const hasResponseTime = typeof answer.response_time === "number"
                            && Number.isFinite(answer.response_time)
                            && answer.response_time >= 0;
                        if (!hasScore && !hasResponseTime) return;
                        const model = typeof answer.model_name === "string" && answer.model_name.trim()
                            ? answer.model_name.trim()
                            : "Unknown model";
                        const aggregate = models.get(model) || {
                            scoreSum: 0,
                            scoreCount: 0,
                            timeSum: 0,
                            timeCount: 0,
                        };
                        if (hasScore) {
                            aggregate.scoreSum += Math.max(0, Math.min(100, answer.score));
                            aggregate.scoreCount += 1;
                        }
                        if (hasResponseTime) {
                            aggregate.timeSum += answer.response_time;
                            aggregate.timeCount += 1;
                        }
                        models.set(model, aggregate);
                    });
                });
            });
        });
        return [...models.entries()]
            .map(([model, aggregate]) => ({
                model,
                quality: aggregate.scoreCount
                    ? Math.round((aggregate.scoreSum / aggregate.scoreCount) * 100) / 100
                    : null,
                qualityCount: aggregate.scoreCount,
                responseTime: aggregate.timeCount
                    ? Math.round((aggregate.timeSum / aggregate.timeCount) * 1000) / 1000
                    : null,
                timeCount: aggregate.timeCount,
            }))
            .sort((left, right) => left.model.localeCompare(right.model));
    };

    const selectScope = (topic) => {
        selectedTopic = topic;
        chartScopeOptions?.querySelectorAll("[data-topic-scope]").forEach((button) => {
            const buttonTopic = button.dataset.topicScope || null;
            const active = buttonTopic === selectedTopic;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });
        currentModelMetrics = collectModelMetrics(currentContent, selectedTopic);
        if (!currentModelMetrics.length) {
            const scopeName = selectedTopic || currentCategory || "selected scope";
            showChartStatus(`No numeric scores are available for ${scopeName}.`);
            destroyChart();
            return;
        }
        renderChart();
    };

    const renderScopeOptions = (category, topics) => {
        if (!chartScope || !chartScopeOptions) return;
        chartScopeOptions.replaceChildren();
        const addButton = (label, topic, summary = false) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "benchmark-chart-scope-button";
            if (summary) button.classList.add("is-summary");
            button.dataset.topicScope = topic || "";
            button.textContent = label;
            button.setAttribute("aria-pressed", String(topic === selectedTopic));
            button.classList.toggle("is-active", topic === selectedTopic);
            button.addEventListener("click", () => selectScope(topic));
            chartScopeOptions.append(button);
        };
        addButton(`${category || "Benchmark"} summary`, null, true);
        topics.forEach((topic) => addButton(topic, topic));
        chartScope.hidden = false;
    };

    const qualityPalette = [
        "#3da995", "#527de5", "#e39a43", "#8d68cf", "#d65f72", "#4b9fc6",
        "#78a942", "#c46b3b", "#64748b", "#b45da7", "#2f8d77", "#8f7a39",
    ];
    const speedPalette = [
        "#83d2c3", "#8fa9ee", "#efc27e", "#b59be1", "#e497a4", "#8cc5df",
        "#acd17e", "#dda07d", "#9aa6b6", "#d395c9", "#79bba9", "#b9a76f",
    ];

    const assignModelColors = (entries) => {
        modelColorAssignments = new Map(
            [...entries]
                .sort((left, right) => left.model.localeCompare(right.model))
                .map((entry, index) => [entry.model, index % qualityPalette.length])
        );
    };

    const modelColorIndex = (model) => modelColorAssignments.get(model) ?? 0;

    const modelColor = (model, metric) => {
        const index = modelColorIndex(model);
        return metric === "quality" ? qualityPalette[index] : speedPalette[index];
    };

    const renderModelLegend = (entries) => {
        if (!modelLegend || !modelLegendItems) return;
        modelLegendItems.replaceChildren();
        entries.forEach((entry) => {
            const item = document.createElement("span");
            item.className = "benchmark-model-legend-item";
            item.classList.add(`benchmark-model-color-${modelColorIndex(entry.model)}`);
            const swatches = document.createElement("span");
            swatches.className = "benchmark-model-legend-swatches";
            if (selectedMetrics.has("quality")) {
                const swatch = document.createElement("span");
                swatch.className = "benchmark-model-legend-swatch is-quality";
                swatches.append(swatch);
            }
            if (selectedMetrics.has("speed")) {
                const swatch = document.createElement("span");
                swatch.className = "benchmark-model-legend-swatch is-speed";
                swatches.append(swatch);
            }
            const label = document.createElement("span");
            label.textContent = entry.model;
            item.append(swatches, label);
            modelLegendItems.append(item);
        });
        modelLegend.hidden = false;
    };

    const renderChart = () => {
        destroyChart();
        const qualitySelected = selectedMetrics.has("quality");
        const speedSelected = selectedMetrics.has("speed");
        const plottedMetrics = currentModelMetrics
            .filter((entry) => (
                (qualitySelected && entry.quality !== null)
                || (speedSelected && entry.responseTime !== null)
            ))
            .sort((left, right) => {
                if (qualitySelected) {
                    return (right.quality ?? -1) - (left.quality ?? -1)
                        || left.model.localeCompare(right.model);
                }
                return (right.responseTime ?? -1) - (left.responseTime ?? -1)
                    || left.model.localeCompare(right.model);
            });
        if (!chartCanvas || !window.Chart || !plottedMetrics.length) {
            showChartStatus("No data is available for the selected metric and scope.");
            return;
        }
        const labels = plottedMetrics.map((entry) => entry.model);
        const qualityColors = plottedMetrics.map((entry) => modelColor(entry.model, "quality"));
        const speedColors = plottedMetrics.map((entry) => modelColor(entry.model, "speed"));
        const circular = selectedChartType === "doughnut";
        const radar = selectedChartType === "radar";
        const line = selectedChartType === "line";
        const maximumTime = Math.max(
            0,
            ...plottedMetrics
                .map((entry) => entry.responseTime)
                .filter((value) => value !== null)
        );
        const scopeLabel = selectedTopic || `${currentCategory || "Benchmark"} summary`;
        const metricLabel = qualitySelected && speedSelected
            ? "quality and relative response time"
            : (qualitySelected ? "quality" : "relative response time");
        chartCanvas.setAttribute(
            "aria-label",
            `Average benchmark ${metricLabel} by model for ${scopeLabel}`
        );
        const datasetStyle = (metric, color, translucentColor) => {
            const modelColors = metric === "quality" ? qualityColors : speedColors;
            return {
            metric,
            borderWidth: line || radar ? 2 : 1,
            borderColor: circular
                ? "#f8f5ed"
                : (selectedChartType === "bar" ? modelColors : color),
            backgroundColor: circular || selectedChartType === "bar"
                ? modelColors
                : translucentColor,
            pointBackgroundColor: line || radar ? modelColors : undefined,
            pointRadius: line ? 4 : undefined,
            borderRadius: selectedChartType === "bar" ? 5 : undefined,
            tension: line ? 0.25 : undefined,
            };
        };
        const datasets = [];
        if (qualitySelected) {
            datasets.push({
                ...datasetStyle("quality", "#3da995", "rgba(61, 169, 149, 0.22)"),
                label: "Quality",
                data: plottedMetrics.map((entry) => entry.quality),
            });
        }
        if (speedSelected) {
            datasets.push({
                ...datasetStyle("speed", "#527de5", "rgba(82, 125, 229, 0.20)"),
                label: "Response time",
                data: plottedMetrics.map((entry) => (
                    entry.responseTime === null
                        ? null
                        : (maximumTime === 0
                            ? 0
                            : Math.round((entry.responseTime / maximumTime) * 10000) / 100)
                )),
            });
        }
        const options = {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 350 },
            plugins: {
                legend: {
                    display: circular || datasets.length > 1,
                    position: "bottom",
                    labels: { usePointStyle: true, boxWidth: 10, padding: 16 },
                },
                tooltip: {
                    callbacks: {
                        label(context) {
                            const value = circular ? context.parsed : context.parsed.y ?? context.parsed.r;
                            const entry = plottedMetrics[context.dataIndex];
                            if (context.dataset.metric === "speed") {
                                const count = entry?.timeCount || 0;
                                const seconds = entry?.responseTime ?? 0;
                                return `${context.label}: ${value}% of maximum (${seconds}s average, ${count} ${count === 1 ? "answer" : "answers"})`;
                            }
                            const count = entry?.qualityCount || 0;
                            return `${context.label}: ${value}% quality (${count} scored ${count === 1 ? "answer" : "answers"})`;
                        },
                    },
                },
            },
        };
        if (selectedChartType === "bar" || selectedChartType === "line") {
            options.scales = {
                x: { ticks: { maxRotation: 28, minRotation: 0 } },
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { stepSize: 20 },
                    title: {
                        display: true,
                        text: qualitySelected && speedSelected
                            ? "Percent"
                            : (qualitySelected ? "Quality score (%)" : "Response time (% of maximum)"),
                    },
                },
            };
        } else if (radar) {
            options.scales = {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { stepSize: 20, backdropColor: "transparent" },
                },
            };
        } else {
            options.cutout = "62%";
        }
        activeChart = new window.Chart(chartCanvas, {
            type: selectedChartType,
            data: { labels, datasets },
            options,
        });
        renderModelLegend(plottedMetrics);
        if (chartStatus) chartStatus.hidden = true;
        if (chartContainer) chartContainer.hidden = false;
    };

    const loadBenchmarkResults = async (button) => {
        activeRequest?.abort();
        const requestController = new AbortController();
        activeRequest = requestController;
        currentContent = null;
        currentCategory = button.dataset.category || "Benchmark";
        currentModelMetrics = [];
        selectedTopic = null;
        if (chartScope) chartScope.hidden = true;
        chartScopeOptions?.replaceChildren();
        if (modelLegend) modelLegend.hidden = true;
        modelLegendItems?.replaceChildren();
        destroyChart();
        showChartStatus("Reading scored benchmark data…");
        try {
            const payload = await api.request(button.dataset.contentUrl, {
                headers: { Accept: "application/json" },
                signal: requestController.signal,
            });
            currentContent = payload.content;
            renderScopeOptions(currentCategory, collectTopics(currentContent));
            currentModelMetrics = collectModelMetrics(currentContent);
            assignModelColors(currentModelMetrics);
            if (!currentModelMetrics.length) {
                showChartStatus("This benchmark has no score or response-time data available for charting.");
                return;
            }
            renderChart();
        } catch (error) {
            if (error?.name === "AbortError") return;
            showChartStatus("The scored benchmark data could not be displayed.", true);
        } finally {
            if (activeRequest === requestController) activeRequest = null;
        }
    };

    const closeResults = (restoreFocus = false) => {
        activeRequest?.abort();
        activeRequest = null;
        currentContent = null;
        currentCategory = "";
        currentModelMetrics = [];
        modelColorAssignments = new Map();
        selectedTopic = null;
        if (chartScope) chartScope.hidden = true;
        chartScopeOptions?.replaceChildren();
        destroyChart();
        if (activeButton) {
            activeButton.classList.remove("is-active");
            activeButton.setAttribute("aria-expanded", "false");
            if (restoreFocus) activeButton.focus();
        }
        activeButton = null;
        if (results) results.hidden = true;
    };

    const applyDifficultyFilter = (panel, selectedButton) => {
        const filter = selectedButton.dataset.difficultyFilter;
        const filterButtons = [...panel.querySelectorAll("[data-difficulty-filter]")];
        const files = [...panel.querySelectorAll("[data-benchmark-file]")];
        filterButtons.forEach((button) => {
            const active = button === selectedButton;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });
        let visibleCount = 0;
        files.forEach((file) => {
            const visible = filter === "All" || file.dataset.difficulty === filter;
            file.hidden = !visible;
            visibleCount += Number(visible);
        });
        const summary = panel.querySelector("[data-category-file-summary]");
        if (summary) {
            summary.textContent = filter === "All"
                ? `${files.length} ${files.length === 1 ? "file" : "files"}`
                : `${visibleCount} of ${files.length} files`;
        }
        fileCount.textContent = `${visibleCount} ${visibleCount === 1 ? "file" : "files"} ready`;
        closeResults();
    };

    const activateTab = (tab, moveFocus = false) => {
        const targetId = tab.dataset.categoryTrigger;
        tabs.forEach((item) => {
            const active = item === tab;
            item.classList.toggle("is-active", active);
            item.setAttribute("aria-selected", String(active));
            item.tabIndex = active ? 0 : -1;
            if (active && moveFocus) item.focus();
        });
        panels.forEach((panel) => {
            panel.hidden = panel.id !== targetId;
        });
        const panel = document.getElementById(targetId);
        if (!panel) return;
        const allButton = panel.querySelector('[data-difficulty-filter="All"]');
        if (allButton) applyDifficultyFilter(panel, allButton);
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateTab(tab));
        tab.addEventListener("keydown", (event) => {
            let nextIndex;
            if (event.key === "ArrowRight") {
                nextIndex = (index + 1) % tabs.length;
            } else if (event.key === "ArrowLeft") {
                nextIndex = (index - 1 + tabs.length) % tabs.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = tabs.length - 1;
            } else {
                return;
            }
            activateTab(tabs[nextIndex], true);
            event.preventDefault();
        });
    });
    panels.forEach((panel) => {
        panel.querySelectorAll("[data-difficulty-filter]").forEach((button) => {
            button.addEventListener("click", () => applyDifficultyFilter(panel, button));
        });
    });
    showButtons.forEach((button) => {
        button.setAttribute("aria-expanded", "false");
        button.addEventListener("click", () => {
            showButtons.forEach((item) => {
                const active = item === button;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-expanded", String(active));
            });
            activeButton = button;
            if (results) results.hidden = false;
            if (resultsFilename) resultsFilename.textContent = button.dataset.filename;
            results?.scrollIntoView({ behavior: "smooth", block: "start" });
            void loadBenchmarkResults(button);
        });
    });
    const syncMetricButtons = () => {
        chartMetricButtons.forEach((button) => {
            const metric = button.dataset.chartMetric;
            const active = selectedMetrics.has(metric);
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
            button.disabled = active && selectedMetrics.size === 1;
        });
    };
    chartMetricButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const metric = button.dataset.chartMetric;
            if (!metric) return;
            if (selectedMetrics.has(metric)) {
                if (selectedMetrics.size === 1) return;
                selectedMetrics.delete(metric);
            } else {
                selectedMetrics.add(metric);
            }
            syncMetricButtons();
            renderChart();
        });
    });
    chartTypeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            selectedChartType = button.dataset.chartType || "bar";
            chartTypeButtons.forEach((item) => {
                const active = item === button;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-pressed", String(active));
            });
            renderChart();
        });
    });
    closeButton?.addEventListener("click", () => closeResults(true));
    document.addEventListener("cairnmark:navigation-before", () => {
        activeRequest?.abort();
        destroyChart();
    }, { once: true });
    syncMetricButtons();
    activateTab(tabs[0]);
})();
