(() => {
    "use strict";

    const api = window.CairnmarkApi;
    const tabs = [...document.querySelectorAll("[data-category-trigger]")];
    const panels = [...document.querySelectorAll("[data-category-panel]")];
    const fileCount = document.querySelector("[data-visible-file-count]");
    const showButtons = [...document.querySelectorAll("[data-show-benchmark]")];
    const results = document.querySelector("[data-show-benchmark-results]");
    const resultsFilename = results?.querySelector("[data-show-benchmark-filename]");
    const resultCategory = results?.querySelector("[data-result-category]");
    const resultDifficulty = results?.querySelector("[data-result-difficulty]");
    const resultCount = results?.querySelector("[data-result-count]");
    const resultModel = results?.querySelector("[data-result-model]");
    const resultNotes = results?.querySelector("[data-result-notes]");
    const closeButton = results?.querySelector("[data-close-show-benchmark-results]");
    const chartTypeButtons = [...document.querySelectorAll("[data-chart-type]")];
    const chartMetricButtons = [...document.querySelectorAll("[data-chart-metric]")];
    const chartAggregationButtons = [...document.querySelectorAll("[data-chart-aggregation]")];
    const speedWeightInput = document.querySelector("[data-speed-weight]");
    const chartStatus = document.querySelector("[data-chart-status]");
    const resultsBody = document.querySelector("[data-show-benchmark-body]");
    const chartContainer = document.querySelector("[data-chart-canvas-container]");
    const chartCanvas = document.querySelector("[data-benchmark-chart]");
    const chartExportFooter = document.querySelector("[data-chart-export-footer]");
    const tableContainer = document.querySelector("[data-benchmark-table-container]");
    const tableContent = document.querySelector("[data-benchmark-table]");
    const fancyTableContainer = document.querySelector(
        "[data-benchmark-fancy-table-container]"
    );
    const chartScope = document.querySelector("[data-chart-scope]");
    const chartScopeOptions = document.querySelector("[data-chart-scope-options]");
    const answerTypeFilter = document.querySelector("[data-answer-type-filter]");
    const answerTypeButtons = [...document.querySelectorAll("[data-answer-type]")];
    const scoringMethodFilter = document.querySelector("[data-scoring-method-filter]");
    const scoringMethodOptions = document.querySelector("[data-scoring-method-options]");
    const evaluationStatusFilter = document.querySelector(
        "[data-evaluation-status-filter]"
    );
    const evaluationStatusOptions = document.querySelector(
        "[data-evaluation-status-options]"
    );
    const scoreBanding = document.querySelector("[data-score-banding]");
    const scoreBandButtons = [...document.querySelectorAll("[data-score-band]")];
    const mergedDifficultyFilter = document.querySelector("[data-merged-difficulty-filter]");
    const mergedDifficultyOptions = document.querySelector("[data-merged-difficulty-options]");
    const modelLegend = document.querySelector("[data-model-legend]");
    const modelLegendItems = document.querySelector("[data-model-legend-items]");
    const fancyTooltip = document.createElement("div");
    fancyTooltip.className = "benchmark-fancy-tooltip";
    fancyTooltip.setAttribute("role", "tooltip");
    fancyTooltip.hidden = true;
    document.body.append(fancyTooltip);
    const summaryScope = "__summary__";
    const answerTypes = Object.freeze(["exact", "numeric", "open", "code"]);
    let activeButton = null;
    let activeRequest = null;
    let activeChart = null;
    let activeChartConfig = null;
    let currentContent = null;
    let currentContentEntries = [];
    let currentCategory = "";
    let currentModelMetrics = [];
    let availableMergedDifficulties = [];
    const selectedMergedDifficulties = new Set();
    let modelColorAssignments = new Map();
    let scopeToneAssignments = new Map();
    let scopeToneCount = 1;
    let selectedChartType = "bar";
    let selectedAggregation = "average";
    let selectedScoreBand = "none";
    const selectedMetrics = new Set(["quality"]);
    const selectedScopes = new Set([summaryScope]);
    let availableAnswerTypes = new Set(answerTypes);
    const selectedAnswerTypes = new Set(answerTypes);
    let availableEvaluationStatuses = new Map();
    const selectedEvaluationStatuses = new Set();
    let availableScoringMethods = new Map();
    const selectedScoringMethods = new Set();
    const scoreBands = Object.freeze({
        none: null,
        tens: Object.freeze([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]),
        "fifteen-point": Object.freeze([0, 15, 30, 45, 60, 75, 90, 100]),
        fifths: Object.freeze([0, 20, 40, 60, 80, 100]),
        quarters: Object.freeze([0, 25, 50, 75, 100]),
        thirds: Object.freeze([0, 33, 67, 100]),
        halves: Object.freeze([0, 50, 100]),
    });

    if (!tabs.length || !panels.length || !fileCount) return;

    const applyScoreBand = (value) => {
        const numericValue = Number(value);
        if (!Number.isFinite(numericValue)) return value;
        const bands = scoreBands[selectedScoreBand];
        if (!bands) return numericValue;
        const clampedValue = Math.max(0, Math.min(100, numericValue));
        return bands.reduce((closest, candidate) => {
            const candidateDistance = Math.abs(candidate - clampedValue);
            const closestDistance = Math.abs(closest - clampedValue);
            return candidateDistance < closestDistance
                || (candidateDistance === closestDistance && candidate > closest)
                ? candidate
                : closest;
        });
    };

    const wrapHorizontalModelLabel = (label) => {
        const text = String(label ?? "");
        const maximumLineLength = 30;
        const minimumFragmentLength = 4;
        if (text.length <= maximumLineLength) return text;

        const separators = new Set(["-", "_", "."]);
        const lines = [];
        let remaining = text;
        while (remaining.length > maximumLineLength) {
            let breakIndex = -1;
            const lastPreferredSeparator = Math.min(
                maximumLineLength - 1,
                remaining.length - minimumFragmentLength - 1
            );
            for (let index = lastPreferredSeparator; index >= minimumFragmentLength - 1; index -= 1) {
                if (separators.has(remaining[index])) {
                    breakIndex = index + 1;
                    break;
                }
            }
            if (breakIndex === -1) {
                for (let index = maximumLineLength; index < remaining.length; index += 1) {
                    const trailingLength = remaining.length - index - 1;
                    if (separators.has(remaining[index]) && trailingLength >= minimumFragmentLength) {
                        breakIndex = index + 1;
                        break;
                    }
                }
            }
            if (
                breakIndex < minimumFragmentLength
                || remaining.length - breakIndex < minimumFragmentLength
            ) {
                break;
            }
            lines.push(remaining.slice(0, breakIndex));
            remaining = remaining.slice(breakIndex);
        }
        if (!lines.length) return text;
        lines.push(remaining);
        return lines;
    };

    const destroyChart = () => {
        activeChart?.destroy();
        activeChart = null;
        activeChartConfig = null;
        if (chartExportFooter) chartExportFooter.hidden = true;
        if (fancyTableContainer) fancyTableContainer.hidden = true;
        resultsBody?.classList.remove("is-horizontal-chart-layout");
        chartContainer?.classList.remove("is-horizontal-chart");
        chartCanvas?.removeAttribute("width");
        chartCanvas?.removeAttribute("height");
    };

    const updateResultContext = (button) => {
        if (resultCategory) resultCategory.textContent = button.dataset.category || "Uncategorized";
        if (resultDifficulty) resultDifficulty.textContent = button.dataset.difficulty || "Unknown";
        if (resultCount) resultCount.textContent = button.dataset.itemCount || "0";
        if (resultModel) resultModel.textContent = button.dataset.modelName || "Unknown model";
        if (resultNotes) {
            const notes = (button.dataset.notes || "").trim();
            resultNotes.textContent = notes ? `Notes: ${notes}` : "";
            resultNotes.hidden = !notes;
        }
    };

    const showChartStatus = (message, isError = false) => {
        if (chartStatus) {
            chartStatus.textContent = message;
            chartStatus.classList.toggle("is-error", isError);
            chartStatus.hidden = false;
        }
        if (chartContainer) chartContainer.hidden = true;
        if (chartExportFooter) chartExportFooter.hidden = true;
        if (tableContainer) tableContainer.hidden = true;
        if (fancyTableContainer) fancyTableContainer.hidden = true;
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

    const collectAvailableAnswerTypes = (content) => {
        const available = new Set();
        if (!Array.isArray(content)) return available;
        content.forEach((section) => {
            if (!section || typeof section !== "object") return;
            Object.values(section).forEach((topic) => {
                const items = Array.isArray(topic?.benchmarks) ? topic.benchmarks : [];
                items.forEach((item) => {
                    const answerType = String(item?.answer_type || "").trim().toLowerCase();
                    if (answerTypes.includes(answerType)) available.add(answerType);
                });
            });
        });
        return available;
    };

    const describeEvaluationStatus = (value) => {
        const key = String(value || "").trim().toLowerCase();
        if (!key) return null;
        const label = key
            .replace(/[_-]+/g, " ")
            .replace(/\b\w/g, (character) => character.toUpperCase());
        return { key, label };
    };

    const collectAvailableEvaluationStatuses = (content) => {
        const available = new Map();
        if (!Array.isArray(content)) return available;
        content.forEach((section) => {
            if (!section || typeof section !== "object") return;
            Object.values(section).forEach((topic) => {
                const items = Array.isArray(topic?.benchmarks) ? topic.benchmarks : [];
                items.forEach((item) => {
                    const answers = Array.isArray(item?.answers) ? item.answers : [];
                    answers.forEach((answer) => {
                        const status = describeEvaluationStatus(
                            answer?.evaluation_status
                        );
                        if (status) available.set(status.key, status);
                    });
                });
            });
        });
        return available;
    };

    const describeScoringMethod = (value) => {
        const raw = String(value || "").trim();
        if (!raw) return null;
        const modelBackedMethods = [
            { pattern: /^ast\s*\+\s*llm(?:\s+(.+))?$/i, key: "ast_llm", label: "AST + LLM" },
            { pattern: /^llm(?:\s+(.+))?$/i, key: "llm", label: "LLM" },
            { pattern: /^embedding(?:\s+(.+))?$/i, key: "embedding", label: "Embedding" },
            { pattern: /^zero\s+recovery(?:\s+(.+))?$/i, key: "zero_recovery", label: "Zero recovery" },
        ];
        for (const method of modelBackedMethods) {
            const match = raw.match(method.pattern);
            if (match) {
                return {
                    key: method.key,
                    label: method.label,
                    detail: String(match[1] || "").trim(),
                };
            }
        }
        if (/^ast(?:\s+python)?$/i.test(raw)) {
            return { key: "ast", label: "AST", detail: "" };
        }
        if (/^raw[_\s-]*python$/i.test(raw)) {
            return { key: "raw_python", label: "Raw Python", detail: "" };
        }
        if (/^regex$/i.test(raw)) {
            return { key: "regex", label: "Regex", detail: "" };
        }
        if (/^difflib$/i.test(raw)) {
            return { key: "difflib", label: "Difflib", detail: "" };
        }
        const key = raw.toLowerCase();
        const label = raw
            .replace(/[_-]+/g, " ")
            .replace(/\b\w/g, (character) => character.toUpperCase());
        return { key, label, detail: "" };
    };

    const collectAvailableScoringMethods = (content) => {
        const available = new Map();
        if (!Array.isArray(content)) return available;
        content.forEach((section) => {
            if (!section || typeof section !== "object") return;
            Object.values(section).forEach((topic) => {
                const items = Array.isArray(topic?.benchmarks) ? topic.benchmarks : [];
                items.forEach((item) => {
                    const answers = Array.isArray(item?.answers) ? item.answers : [];
                    answers.forEach((answer) => {
                        const method = describeScoringMethod(answer?.scoring_method);
                        if (!method) return;
                        const group = available.get(method.key) || {
                            key: method.key,
                            label: method.label,
                            details: new Set(),
                        };
                        if (method.detail) group.details.add(method.detail);
                        available.set(method.key, group);
                    });
                });
            });
        });
        return available;
    };

    const activeContentEntries = () => {
        if (Array.isArray(currentContentEntries) && currentContentEntries.length) {
            const filterActive = availableMergedDifficulties.length > 1
                && selectedMergedDifficulties.size > 0
                && selectedMergedDifficulties.size < availableMergedDifficulties.length;
            return filterActive
                ? currentContentEntries.filter((entry) => selectedMergedDifficulties.has(entry.difficulty))
                : currentContentEntries;
        }
        if (!Array.isArray(currentContent)) return [];
        return currentContent.map((section) => ({ difficulty: "", section }));
    };

    const collectModelMetrics = (content, topicFilter = null) => {
        const models = new Map();
        const entries = content === currentContent ? activeContentEntries()
            : (Array.isArray(content) ? content.map((section) => ({ difficulty: "", section })) : []);
        if (!entries.length) return [];
        entries.forEach(({ section }) => {
            if (!section || typeof section !== "object") return;
            Object.entries(section).forEach(([topicName, topic]) => {
                if (topicFilter !== null && topicName !== topicFilter) return;
                const items = Array.isArray(topic?.benchmarks) ? topic.benchmarks : [];
                items.forEach((item) => {
                    const filterActive = selectedAnswerTypes.size < availableAnswerTypes.size;
                    const answerType = String(item?.answer_type || "").trim().toLowerCase();
                    if (filterActive && !selectedAnswerTypes.has(answerType)) return;
                    const answers = Array.isArray(item?.answers) ? item.answers : [];
                    answers.forEach((answer) => {
                        if (!answer || typeof answer !== "object") return;
                        const statusFilterActive = (
                            selectedEvaluationStatuses.size
                            < availableEvaluationStatuses.size
                        );
                        const evaluationStatus = String(answer.evaluation_status || "")
                            .trim()
                            .toLowerCase();
                        if (
                            statusFilterActive
                            && !selectedEvaluationStatuses.has(evaluationStatus)
                        ) return;
                        const scoringMethodFilterActive = (
                            selectedScoringMethods.size
                            < availableScoringMethods.size
                        );
                        const scoringMethod = describeScoringMethod(
                            answer.scoring_method
                        )?.key || "";
                        if (
                            scoringMethodFilterActive
                            && !selectedScoringMethods.has(scoringMethod)
                        ) return;
                        const hasScore = typeof answer.score === "number"
                            && Number.isFinite(answer.score);
                        const hasResponseTime = typeof answer.response_time === "number"
                            && Number.isFinite(answer.response_time)
                            && answer.response_time >= 0;
                        const inputTokens = typeof answer.input_tokens === "number"
                            && Number.isFinite(answer.input_tokens)
                            ? answer.input_tokens
                            : null;
                        const outputTokens = typeof answer.output_tokens === "number"
                            && Number.isFinite(answer.output_tokens)
                            ? answer.output_tokens
                            : null;
                        const hasTokenCounts = inputTokens !== null && outputTokens !== null;
                        if (!hasScore && !hasResponseTime) return;
                        const model = typeof answer.model_name === "string" && answer.model_name.trim()
                            ? answer.model_name.trim()
                            : "Unknown model";
                        const aggregate = models.get(model) || {
                            scores: [],
                            responseTimes: [],
                            tokenSpeeds: [],
                        };
                        if (hasScore) {
                            aggregate.scores.push(Math.max(0, Math.min(100, answer.score)));
                        }
                        if (hasResponseTime) {
                            aggregate.responseTimes.push(answer.response_time);
                        }
                        if (hasTokenCounts && hasResponseTime) {
                            const divisor = answer.response_time > 0 ? answer.response_time : 1;
                            aggregate.tokenSpeeds.push((inputTokens + outputTokens) / divisor);
                        }
                        models.set(model, aggregate);
                    });
                });
            });
        });
        const summarize = (values) => {
            if (!values.length) return null;
            if (selectedAggregation === "median") {
                const ordered = [...values].sort((left, right) => left - right);
                const middle = Math.floor(ordered.length / 2);
                return ordered.length % 2
                    ? ordered[middle]
                    : (ordered[middle - 1] + ordered[middle]) / 2;
            }
            return values.reduce((total, value) => total + value, 0) / values.length;
        };
        return [...models.entries()]
            .map(([model, aggregate]) => ({
                model,
                quality: aggregate.scores.length
                    ? Math.round(summarize(aggregate.scores) * 100) / 100
                    : null,
                qualityCount: aggregate.scores.length,
                responseTime: aggregate.responseTimes.length
                    ? Math.round(summarize(aggregate.responseTimes) * 1000) / 1000
                    : null,
                timeCount: aggregate.responseTimes.length,
                tokenSpeed: aggregate.tokenSpeeds.length
                    ? Math.round(summarize(aggregate.tokenSpeeds) * 100) / 100
                    : null,
                tokenCount: aggregate.tokenSpeeds.length,
            }))
            .sort((left, right) => left.model.localeCompare(right.model));
    };

    const syncScopeButtons = () => {
        chartScopeOptions?.querySelectorAll("[data-topic-scope]").forEach((button) => {
            const active = selectedScopes.has(button.dataset.topicScope);
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
            button.disabled = active && selectedScopes.size === 1;
        });
    };

    const updateSelection = (selection, value, exclusive = false) => {
        if (exclusive) {
            selection.clear();
            selection.add(value);
            return true;
        }
        if (selection.has(value)) {
            if (selection.size === 1) return false;
            selection.delete(value);
        } else {
            selection.add(value);
        }
        return true;
    };

    const selectScope = (scope, exclusive = false) => {
        if (!updateSelection(selectedScopes, scope, exclusive)) return;
        syncScopeButtons();
        renderChart();
    };

    const renderScopeOptions = (category, topics) => {
        if (!chartScope || !chartScopeOptions) return;
        chartScopeOptions.replaceChildren();
        const scopes = [summaryScope, ...topics];
        scopeToneCount = scopes.length;
        scopeToneAssignments = new Map(scopes.map((scope, index) => [scope, index]));
        const addButton = (label, scope, summary = false) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "benchmark-chart-scope-button";
            if (summary) button.classList.add("is-summary");
            button.classList.add(`benchmark-topic-tone-${Math.min(scopeToneAssignments.get(scope) || 0, 7)}`);
            button.dataset.topicScope = scope;
            const led = document.createElement("span");
            led.className = "benchmark-scope-led";
            led.setAttribute("aria-hidden", "true");
            const text = document.createElement("span");
            text.textContent = label;
            button.append(led, text);
            button.addEventListener("click", (event) => {
                selectScope(scope, event.ctrlKey);
            });
            chartScopeOptions.append(button);
        };
        addButton(`${category || "Benchmark"} summary`, summaryScope, true);
        topics.forEach((topic) => addButton(topic, topic));
        syncScopeButtons();
        chartScope.hidden = false;
    };

    const syncAnswerTypeButtons = () => {
        answerTypeButtons.forEach((button) => {
            const available = availableAnswerTypes.has(button.dataset.answerType);
            const active = available && selectedAnswerTypes.has(button.dataset.answerType);
            button.classList.toggle("is-active", active);
            button.classList.toggle("is-unavailable", !available);
            button.setAttribute("aria-pressed", String(active));
            button.disabled = !available || (active && selectedAnswerTypes.size === 1);
            button.title = available ? "" : "Not present in this benchmark";
        });
    };

    const resetAnswerTypes = (available = answerTypes) => {
        availableAnswerTypes = new Set(available);
        selectedAnswerTypes.clear();
        availableAnswerTypes.forEach((answerType) => selectedAnswerTypes.add(answerType));
        syncAnswerTypeButtons();
    };

    const syncEvaluationStatusButtons = () => {
        evaluationStatusOptions
            ?.querySelectorAll("[data-evaluation-status]")
            .forEach((button) => {
                const active = selectedEvaluationStatuses.has(
                    button.dataset.evaluationStatus
                );
                button.classList.toggle("is-active", active);
                button.setAttribute("aria-pressed", String(active));
                button.disabled = (
                    active && selectedEvaluationStatuses.size === 1
                );
            });
    };

    const renderEvaluationStatusButtons = () => {
        if (!evaluationStatusOptions) return;
        evaluationStatusOptions.replaceChildren();
        [...availableEvaluationStatuses.values()]
            .sort((left, right) => left.label.localeCompare(right.label))
            .forEach((status) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = (
                    "benchmark-chart-scope-button "
                    + "benchmark-evaluation-status-button is-active"
                );
                button.dataset.evaluationStatus = status.key;
                button.setAttribute("aria-pressed", "true");
                button.textContent = status.label;
                button.addEventListener("click", (event) => {
                    if (!updateSelection(
                        selectedEvaluationStatuses,
                        status.key,
                        event.ctrlKey
                    )) return;
                    syncEvaluationStatusButtons();
                    renderChart();
                });
                evaluationStatusOptions.append(button);
            });
        if (evaluationStatusFilter) {
            evaluationStatusFilter.hidden = (
                availableEvaluationStatuses.size === 0
            );
        }
        syncEvaluationStatusButtons();
    };

    const resetEvaluationStatuses = (available = new Map()) => {
        availableEvaluationStatuses = new Map(available);
        selectedEvaluationStatuses.clear();
        availableEvaluationStatuses.forEach((status, key) => {
            selectedEvaluationStatuses.add(key);
        });
        renderEvaluationStatusButtons();
    };

    const syncScoringMethodButtons = () => {
        scoringMethodOptions?.querySelectorAll("[data-scoring-method]").forEach((button) => {
            const active = selectedScoringMethods.has(button.dataset.scoringMethod);
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
            button.disabled = active && selectedScoringMethods.size === 1;
        });
    };

    const renderScoringMethodButtons = () => {
        if (!scoringMethodOptions) return;
        scoringMethodOptions.replaceChildren();
        const preferredOrder = [
            "raw_python", "regex", "difflib", "ast", "llm", "ast_llm",
            "embedding", "zero_recovery",
        ];
        const orderOf = (key) => {
            const index = preferredOrder.indexOf(key);
            return index === -1 ? preferredOrder.length : index;
        };
        [...availableScoringMethods.values()]
            .sort((left, right) => (
                orderOf(left.key) - orderOf(right.key)
                || left.label.localeCompare(right.label)
            ))
            .forEach((method) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = (
                    "benchmark-chart-scope-button "
                    + "benchmark-scoring-method-button is-active"
                );
                button.dataset.scoringMethod = method.key;
                button.setAttribute("aria-pressed", "true");
                button.textContent = method.label;
                const details = [...method.details].sort();
                if (details.length) button.title = details.join("\n");
                button.addEventListener("click", (event) => {
                    if (!updateSelection(
                        selectedScoringMethods,
                        method.key,
                        event.ctrlKey
                    )) return;
                    syncScoringMethodButtons();
                    renderChart();
                });
                scoringMethodOptions.append(button);
            });
        if (scoringMethodFilter) {
            scoringMethodFilter.hidden = availableScoringMethods.size === 0;
        }
        syncScoringMethodButtons();
    };

    const resetScoringMethods = (available = new Map()) => {
        availableScoringMethods = new Map(available);
        selectedScoringMethods.clear();
        availableScoringMethods.forEach((method, key) => {
            selectedScoringMethods.add(key);
        });
        renderScoringMethodButtons();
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
            item.classList.toggle("is-winner", entry.winner === true);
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
            const copy = document.createElement("span");
            copy.className = "benchmark-model-legend-copy";
            const label = document.createElement("span");
            label.className = "benchmark-model-legend-name";
            label.textContent = entry.model;
            const average = document.createElement("strong");
            average.className = "benchmark-model-legend-average";
            average.textContent = `AVG ${formatTableNumber(entry.average)}%`;
            copy.append(label, average);
            item.append(swatches, copy);
            modelLegendItems.append(item);
        });
        modelLegend.hidden = false;
    };

    const mixWithWhite = (color, amount) => {
        const channels = color.slice(1).match(/.{2}/g).map((channel) => parseInt(channel, 16));
        const mixed = channels.map((channel) => Math.round(channel + ((255 - channel) * amount)));
        return `#${mixed.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
    };

    const createSpeedPattern = (color) => {
        const tile = document.createElement("canvas");
        tile.width = 8;
        tile.height = 8;
        const context = tile.getContext("2d");
        context.fillStyle = color;
        context.fillRect(0, 0, tile.width, tile.height);
        context.strokeStyle = "rgba(255, 255, 255, 0.48)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(-2, 8);
        context.lineTo(8, -2);
        context.moveTo(3, 10);
        context.lineTo(10, 3);
        context.stroke();
        return context.createPattern(tile, "repeat");
    };

    const horizontalGroupLayout = (chart) => {
        if (chart.config.type !== "bar" || chart.options.indexAxis !== "y") return null;
        const datasets = chart.data.datasets
            .map((dataset, datasetIndex) => ({ dataset, datasetIndex }))
            .filter(({ dataset, datasetIndex }) => (
                dataset.type !== "line" && !chart.getDatasetMeta(datasetIndex).hidden
            ));
        const modelCount = chart.data.labels.length;
        if (!datasets.length || !modelCount || !chart.chartArea) return null;
        const barThickness = Math.max(
            ...datasets.map(({ dataset }) => Number(dataset.barThickness) || 50)
        );
        const barHeight = Math.max(1, barThickness - (datasets.length > 1 ? 8 : 0));
        const groupHeight = ((datasets.length - 1) * barThickness) + barHeight;
        const groupGap = 30;
        const categoryHeight = groupHeight + groupGap;
        const contentHeight = modelCount * categoryHeight;
        const top = chart.chartArea.top + Math.max(
            0,
            (chart.chartArea.height - contentHeight) / 2
        );
        return {
            barHeight,
            barThickness,
            categoryHeight,
            contentHeight,
            datasets,
            groupGap,
            groupHeight,
            modelCount,
            top,
        };
    };

    const speedWeightMarkerPlugin = {
        id: "cairnmarkSpeedWeightMarker",
        afterDatasetsDraw(chart) {
            const marker = chart.$speedWeightMarker;
            if (!marker || !marker.visible) return;
            const weight = Math.max(0, Math.min(100, Number(marker.weight)));
            if (!Number.isFinite(weight) || weight >= 100) return;
            const ratio = weight / 100;
            const ctx = chart.ctx;
            const area = chart.chartArea;
            if (!area) return;
            chart.data.datasets.forEach((dataset, datasetIndex) => {
                if (dataset.metric !== "speed") return;
                const meta = chart.getDatasetMeta(datasetIndex);
                if (!meta || meta.hidden || meta.type !== "bar") return;
                meta.data.forEach((element) => {
                    if (!element || element.skip) return;
                    const props = element.getProps(["x", "y", "base", "width", "height"], true);
                    const horizontal = chart.options.indexAxis === "y";
                    ctx.save();
                    // Darken the weighted (counted) portion below/left of the marker.
                    ctx.fillStyle = "rgba(0, 0, 0, 0.13)";
                    if (horizontal) {
                        const x = props.base + ((props.x - props.base) * ratio);
                        const yTop = props.y - (props.height / 2);
                        const yBottom = props.y + (props.height / 2);
                        const left = Math.min(props.base, x);
                        const right = Math.max(props.base, x);
                        ctx.fillRect(left, yTop, right - left, yBottom - yTop);
                    } else {
                        const y = props.base + ((props.y - props.base) * ratio);
                        const xLeft = props.x - (props.width / 2);
                        const xRight = props.x + (props.width / 2);
                        const top = Math.min(props.base, y);
                        const bottom = Math.max(props.base, y);
                        ctx.fillRect(xLeft, top, xRight - xLeft, bottom - top);
                    }

                    // Weight marker line.
                    ctx.strokeStyle = "rgba(35, 31, 26, 0.55)";
                    ctx.lineWidth = 1;
                    ctx.setLineDash([3, 2]);
                    ctx.beginPath();
                    if (horizontal) {
                        const x = props.base + ((props.x - props.base) * ratio);
                        const yTop = props.y - (props.height / 2) + 1;
                        const yBottom = props.y + (props.height / 2) - 1;
                        ctx.moveTo(x, yTop);
                        ctx.lineTo(x, yBottom);
                    } else {
                        const y = props.base + ((props.y - props.base) * ratio);
                        const xLeft = props.x - (props.width / 2) + 1;
                        const xRight = props.x + (props.width / 2) - 1;
                        ctx.moveTo(xLeft, y);
                        ctx.lineTo(xRight, y);
                    }
                    ctx.stroke();
                    ctx.setLineDash([]);

                    // Weight value label.
                    ctx.fillStyle = "rgba(35, 31, 26, 0.72)";
                    ctx.font = "10px sans-serif";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    const label = String(weight);
                    if (horizontal) {
                        const x = props.base + ((props.x - props.base) * ratio);
                        ctx.textAlign = "left";
                        ctx.fillText(label, Math.min(x + 2, area.right - 14), props.y);
                    } else {
                        const y = props.base + ((props.y - props.base) * ratio);
                        ctx.fillText(label, props.x, Math.max(y - 7, area.top + 6));
                    }
                    ctx.restore();
                });
            });
        },
    };

    const cartesianZebraPlugin = {
        id: "cairnmarkCartesianZebra",
        beforeDraw(chart) {
            const xScale = chart.scales.x;
            const yScale = chart.scales.y;
            const area = chart.chartArea;
            if (!xScale || !yScale || !area) return;
            const horizontal = chart.options.indexAxis === "y";
            const categoryScale = horizontal ? yScale : xScale;
            const context = chart.ctx;
            context.save();
            context.fillStyle = "rgba(82, 96, 110, 0.035)";
            if (categoryScale.type === "category" && chart.data.labels.length) {
                const positions = chart.data.labels.map((_label, index) => (
                    categoryScale.getPixelForValue(index)
                ));
                positions.forEach((position, index) => {
                    if (index % 2 !== 0) return;
                    const start = index === 0
                        ? (horizontal ? categoryScale.top : area.left)
                        : (positions[index - 1] + position) / 2;
                    const end = index === positions.length - 1
                        ? (horizontal ? categoryScale.bottom : area.right)
                        : (position + positions[index + 1]) / 2;
                    if (horizontal) {
                        context.fillRect(area.left, start, area.right - area.left, end - start);
                    } else {
                        context.fillRect(start, area.top, end - start, area.bottom - area.top);
                    }
                });
            } else {
                const tickPositions = yScale.ticks
                    .map((_tick, index) => yScale.getPixelForTick(index))
                    .sort((left, right) => left - right);
                for (let index = 0; index < tickPositions.length - 1; index += 2) {
                    const start = tickPositions[index];
                    const end = tickPositions[index + 1];
                    context.fillRect(area.left, start, area.right - area.left, end - start);
                }
            }
            context.restore();
        },
    };

    const metricMarkerPlugin = {
        id: "cairnmarkMetricMarkers",
        afterDatasetsDraw(chart) {
            if (chart.config.type !== "bar") return;
            const context = chart.ctx;
            const horizontal = chart.options.indexAxis === "y";
            const nonSummaryScopeCount = new Set(
                chart.data.datasets
                    .filter((dataset) => !dataset.cairnmarkSummaryScope)
                    .map((dataset) => dataset.cairnmarkScope)
            ).size;
            chart.data.datasets.forEach((dataset, datasetIndex) => {
                if (dataset.type === "line" || dataset.cairnmarkSkipMarker) return;
                const metadata = chart.getDatasetMeta(datasetIndex);
                if (metadata.hidden) return;
                metadata.data.forEach((element, dataIndex) => {
                    if (dataset.data[dataIndex] === null) return;
                    const finalPosition = element.getProps(["x", "y"], true);
                    const x = finalPosition.x;
                    const y = horizontal ? element.y : finalPosition.y;
                    const color = dataset.cairnmarkMarkerColors?.[dataIndex] || "#64748b";
                    context.save();
                    context.fillStyle = "rgba(255, 255, 255, 0.88)";
                    context.strokeStyle = color;
                    context.lineWidth = 1.5;
                    context.beginPath();
                    if (dataset.metric === "speed") {
                        context.moveTo(x, y - 4);
                        context.lineTo(x + 4, y);
                        context.lineTo(x, y + 4);
                        context.lineTo(x - 4, y);
                        context.closePath();
                    } else {
                        context.arc(x, y, 3.5, 0, Math.PI * 2);
                    }
                    context.fill();
                    context.stroke();
                    context.restore();

                    if (!horizontal) return;
                    const value = Number(dataset.data[dataIndex]);
                    if (!Number.isFinite(value)) return;
                    const metricName = dataset.metric === "speed" ? "Speed" : "Quality";
                    const formattedValue = Number.isInteger(value)
                        ? String(value)
                        : value.toFixed(1).replace(/\.0$/, "");
                    const scopeDetail = `::${dataset.scopeLabel}::`;
                    const valueUnit = dataset.cairnmarkValueUnit || "%";
                    const valueDetail = `${formattedValue}${valueUnit}`;
                    const comparableValues = chart.data.datasets
                        .filter((candidate) => (
                            !candidate.cairnmarkSummaryScope
                            && candidate.metric === dataset.metric
                        ))
                        .map((candidate) => Number(candidate.data[dataIndex]))
                        .filter(Number.isFinite);
                    const isBestNonSummary = (
                        nonSummaryScopeCount > 1
                        && !dataset.cairnmarkSummaryScope
                        && value === Math.max(...comparableValues)
                    );
                    const labelColor = dataset.cairnmarkSummaryScope
                        ? "#2f6696"
                        : (isBestNonSummary ? "#8b1e1e" : "#24313d");
                    const { base } = element.getProps(["base"], true);
                    const inside = value >= 20;
                    const padding = 8;
                    const availableWidth = inside
                        ? Math.max(20, Math.abs(x - base) - (padding * 2))
                        : Math.max(20, chart.chartArea.right - x - (padding * 2));
                    const labelX = inside ? Math.min(base, x) + padding : x + padding;
                    const internalPadding = 4;
                    context.save();
                    context.textAlign = "left";
                    context.textBaseline = "middle";
                    context.font = '700 14px "Segoe UI", Arial, sans-serif';
                    const metricWidth = context.measureText(metricName).width;
                    context.font = '400 14px "Segoe UI", Arial, sans-serif';
                    const scopeWidth = context.measureText(scopeDetail).width;
                    context.font = '700 14px "Segoe UI", Arial, sans-serif';
                    const valueWidth = context.measureText(valueDetail).width;
                    const naturalWidth = metricWidth + scopeWidth + valueWidth;
                    const labelScale = Math.min(1, availableWidth / naturalWidth);
                    const renderedWidth = naturalWidth * labelScale;
                    context.fillStyle = "rgba(255, 255, 255, 0.6)";
                    context.fillRect(
                        labelX - internalPadding,
                        y - 11,
                        renderedWidth + (internalPadding * 2),
                        22
                    );
                    context.translate(labelX, y);
                    context.scale(labelScale, 1);
                    context.fillStyle = labelColor;
                    context.font = '700 14px "Segoe UI", Arial, sans-serif';
                    context.fillText(metricName, 0, 0);
                    context.font = '400 14px "Segoe UI", Arial, sans-serif';
                    context.fillText(scopeDetail, metricWidth, 0);
                    context.font = '700 14px "Segoe UI", Arial, sans-serif';
                    context.fillText(valueDetail, metricWidth + scopeWidth, 0);
                    context.restore();
                });
            });
        },
    };

    const horizontalBarGapPlugin = {
        id: "cairnmarkHorizontalBarGap",
        afterLayout(chart) {
            const layout = horizontalGroupLayout(chart);
            const categoryScale = chart.scales.y;
            if (!layout || !categoryScale) return;
            categoryScale.top = layout.top;
            categoryScale.bottom = layout.top + layout.contentHeight;
            categoryScale.height = layout.contentHeight;
            categoryScale._startPixel = categoryScale.top;
            categoryScale._endPixel = categoryScale.bottom;
            categoryScale._length = layout.contentHeight;
        },
        beforeDatasetsDraw(chart) {
            const layout = horizontalGroupLayout(chart);
            if (!layout) return;
            layout.datasets.forEach(({ datasetIndex }) => {
                chart.getDatasetMeta(datasetIndex).data.forEach((element) => {
                    element.height = layout.barHeight;
                });
            });
        },
    };

    const collectScopeSeries = () => [...selectedScopes]
        .sort((left, right) => (
            (scopeToneAssignments.get(left) ?? Number.MAX_SAFE_INTEGER)
            - (scopeToneAssignments.get(right) ?? Number.MAX_SAFE_INTEGER)
        ))
        .map((scope) => ({
            scope,
            label: scope === summaryScope ? `${currentCategory || "Benchmark"} summary` : scope,
            entries: collectModelMetrics(currentContent, scope === summaryScope ? null : scope),
        }))
        .filter((series) => series.entries.length);

    const scopeShadeAmount = (scope) => {
        if (scopeToneCount < 2) return 0;
        return Math.min(0.63, (scopeToneAssignments.get(scope) || 0) * 0.09);
    };

    const escapeMarkdownCell = (value) => String(value ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/([`*_])/g, "\\$1")
        .replace(/\|/g, "\\|")
        .replace(/\r?\n/g, " ");

    const formatTableNumber = (value) => {
        if (!Number.isFinite(value)) return "—";
        return Number.isInteger(value)
            ? String(value)
            : value.toFixed(2).replace(/\.0+$/, "").replace(/(\.\d*[1-9])0+$/, "$1");
    };

    const renderBenchmarkTable = ({
        scopeSeries,
        modelNames,
        qualitySelected,
        speedSelected,
        speedPercent,
        speedValueFromEntry,
        tokenSpeedMode,
        aggregationLabel,
        visible = true,
    }) => {
        if (!tableContainer || !tableContent || !window.CairnmarkMarkdown) return;
        const columns = [];
        const entriesByScope = new Map();
        scopeSeries.forEach((series) => {
            entriesByScope.set(
                series.scope,
                new Map(series.entries.map((entry) => [entry.model, entry]))
            );
            const scopeLabel = series.scope === summaryScope
                ? "Summary"
                : series.label;
            const tableAggregation = aggregationLabel === "Average"
                ? "AVG"
                : aggregationLabel;
            if (qualitySelected) {
                columns.push({
                    label: `${scopeLabel} · ${tableAggregation} Q (%)`,
                    scope: series.scope,
                    metric: "quality",
                });
            }
            if (speedSelected) {
                columns.push({
                    label: `${scopeLabel} · ${tableAggregation} speed (${tokenSpeedMode ? "t/sec" : "%"})`,
                    scope: series.scope,
                    metric: "speed",
                });
            }
        });
        const headers = ["Model", ...columns.map((column) => column.label)];
        const lines = [
            `| ${headers.map(escapeMarkdownCell).join(" | ")} |`,
            `| --- | ${columns.map(() => "---:").join(" | ")} |`,
        ];
        const tableRows = modelNames.map((model) => {
            const values = columns.map((column) => {
                const entry = entriesByScope.get(column.scope)?.get(model);
                if (!entry) return null;
                if (column.metric === "quality") {
                    const quality = Number(entry.quality);
                    return Number.isFinite(quality) ? applyScoreBand(quality) : null;
                }
                if (tokenSpeedMode) {
                    return typeof speedValueFromEntry === "function"
                        ? speedValueFromEntry(entry)
                        : (entry.tokenSpeed ?? null);
                }
                return entry.responseTime === null || entry.responseTime === undefined
                    ? null
                    : speedPercent(entry.responseTime);
            });
            return { model, values };
        });
        tableRows.forEach(({ model, values }) => {
            lines.push(
                `| ${[model, ...values.map((value) => (
                    value === null ? "—" : formatTableNumber(value)
                ))].map(escapeMarkdownCell).join(" | ")} |`
            );
        });
        tableContent.innerHTML = window.CairnmarkMarkdown.render(lines.join("\n"));
        const averagesForMetric = (metric) => tableRows.map(({ values }) => {
            const available = values.filter((value, columnIndex) => (
                columns[columnIndex].metric === metric && Number.isFinite(value)
            ));
            return available.length
                ? available.reduce((total, value) => total + value, 0) / available.length
                : null;
        });
        const qualityAverages = averagesForMetric("quality");
        const speedAverages = averagesForMetric("speed");
        const highestAverage = (averages) => {
            const available = averages.filter(Number.isFinite);
            return available.length ? Math.max(...available) : null;
        };
        const winningQualityAverage = highestAverage(qualityAverages);
        const winningSpeedAverage = highestAverage(speedAverages);
        const summaryColumnMaximums = new Map();
        columns.forEach((column, columnIndex) => {
            if (column.scope !== summaryScope) return;
            const values = tableRows
                .map((row) => row.values[columnIndex])
                .filter(Number.isFinite);
            if (values.length) {
                summaryColumnMaximums.set(columnIndex, Math.max(...values));
            }
        });
        tableContent.querySelectorAll("tbody tr").forEach((row, rowIndex) => {
            const cells = Array.from(row.cells);
            if (
                qualityAverages[rowIndex] === winningQualityAverage
                && winningQualityAverage !== null
            ) {
                cells[0]?.classList.add("benchmark-table-quality-winner");
            }
            if (
                speedAverages[rowIndex] === winningSpeedAverage
                && winningSpeedAverage !== null
            ) {
                cells[0]?.classList.add("benchmark-table-speed-winner");
            }
            const rowMetricMaximums = new Map();
            ["quality", "speed"].forEach((metric) => {
                const available = tableRows[rowIndex].values.filter(
                    (value, columnIndex) => (
                        columns[columnIndex].metric === metric
                        && Number.isFinite(value)
                    )
                );
                if (available.length) {
                    rowMetricMaximums.set(metric, Math.max(...available));
                }
            });
            tableRows[rowIndex].values.forEach((value, columnIndex) => {
                const metric = columns[columnIndex].metric;
                if (value === rowMetricMaximums.get(metric)) {
                    cells[columnIndex + 1]?.classList.add(
                        metric === "quality"
                            ? "benchmark-table-best-quality"
                            : "benchmark-table-best-speed"
                    );
                }
                if (value === summaryColumnMaximums.get(columnIndex)) {
                    cells[columnIndex + 1]?.classList.add(
                        "benchmark-table-best-summary"
                    );
                }
            });
        });
        tableContainer.hidden = !visible;
        if (visible) {
            window.requestAnimationFrame(() => {
                window.CairnmarkTableTools?.balance(tableContent);
            });
        }
    };

    const summarizeFancyValues = (values) => {
        const numeric = values.filter(Number.isFinite);
        if (!numeric.length) return null;
        if (selectedAggregation === "median") {
            const ordered = [...numeric].sort((left, right) => left - right);
            const middle = Math.floor(ordered.length / 2);
            return ordered.length % 2
                ? ordered[middle]
                : (ordered[middle - 1] + ordered[middle]) / 2;
        }
        return numeric.reduce((total, value) => total + value, 0) / numeric.length;
    };

    const fancyScoreTone = (value) => {
        if (!Number.isFinite(value)) return "empty";
        if (value >= 85) return "excellent";
        if (value >= 70) return "good";
        if (value >= 50) return "mid";
        return "poor";
    };

    const shortenFancyText = (value, limit = 150) => {
        const normalized = String(value || "").replace(/\s+/g, " ").trim();
        if (normalized.length <= limit) return normalized;
        return `${normalized.slice(0, Math.max(0, limit - 1)).trimEnd()}…`;
    };

    const positionFancyTooltip = (target, pointer = null) => {
        if (fancyTooltip.hidden) return;
        const targetBox = target.getBoundingClientRect();
        const gap = 12;
        const preferredLeft = pointer?.x ?? targetBox.left;
        const preferredTop = pointer?.y ?? targetBox.bottom;
        const tooltipBox = fancyTooltip.getBoundingClientRect();
        let left = preferredLeft + gap;
        let top = preferredTop + gap;
        if (left + tooltipBox.width > window.innerWidth - gap) {
            left = Math.max(gap, window.innerWidth - tooltipBox.width - gap);
        }
        if (top + tooltipBox.height > window.innerHeight - gap) {
            top = Math.max(gap, (pointer?.y ?? targetBox.top) - tooltipBox.height - gap);
        }
        fancyTooltip.style.left = `${Math.round(left)}px`;
        fancyTooltip.style.top = `${Math.round(top)}px`;
    };

    const showFancyTooltip = (target, pointer = null) => {
        const content = String(target?.dataset.fancyTooltip || "").trim();
        if (!content) return;
        fancyTooltip.textContent = content;
        fancyTooltip.hidden = false;
        positionFancyTooltip(target, pointer);
    };

    const hideFancyTooltip = () => {
        fancyTooltip.hidden = true;
        fancyTooltip.textContent = "";
    };

    const fancyAnswerAllowed = (item, answer) => {
        if (!answer || typeof answer !== "object") return false;
        const answerType = String(item?.answer_type || "").trim().toLowerCase();
        const answerTypeFilterActive = (
            selectedAnswerTypes.size < availableAnswerTypes.size
        );
        if (answerTypeFilterActive && !selectedAnswerTypes.has(answerType)) {
            return false;
        }
        const statusFilterActive = (
            selectedEvaluationStatuses.size < availableEvaluationStatuses.size
        );
        const status = String(answer.evaluation_status || "").trim().toLowerCase();
        if (statusFilterActive && !selectedEvaluationStatuses.has(status)) {
            return false;
        }
        const methodFilterActive = (
            selectedScoringMethods.size < availableScoringMethods.size
        );
        const method = describeScoringMethod(answer.scoring_method)?.key || "";
        if (methodFilterActive && !selectedScoringMethods.has(method)) {
            return false;
        }
        const hasScore = Number.isFinite(answer.score);
        const hasTime = Number.isFinite(answer.response_time)
            && answer.response_time >= 0;
        return hasScore || hasTime;
    };

    const collectFancyTableRows = (content, modelNames) => {
        const rows = [];
        const entries = content === currentContent ? activeContentEntries()
            : (Array.isArray(content) ? content.map((section) => ({ difficulty: "", section })) : []);
        if (!entries.length) return rows;
        const allTopics = selectedScopes.has(summaryScope);
        entries.forEach(({ section }) => {
            if (!section || typeof section !== "object") return;
            Object.entries(section).forEach(([topicName, topic]) => {
                if (!allTopics && !selectedScopes.has(topicName)) return;
                const items = Array.isArray(topic?.benchmarks) ? topic.benchmarks : [];
                items.forEach((item, itemIndex) => {
                    const grouped = new Map(modelNames.map((model) => [model, []]));
                    const answers = Array.isArray(item?.answers) ? item.answers : [];
                    answers.forEach((answer) => {
                        if (!fancyAnswerAllowed(item, answer)) return;
                        const model = String(answer.model_name || "Unknown model").trim();
                        if (!grouped.has(model)) return;
                        grouped.get(model).push(answer);
                    });
                    if (![...grouped.values()].some((answersForModel) => answersForModel.length)) {
                        return;
                    }
                    rows.push({
                        topic: topicName,
                        itemIndex,
                        request: String(item?.request || "Untitled benchmark task"),
                        answerType: String(item?.answer_type || "unknown"),
                        grouped,
                    });
                });
            });
        });
        return rows;
    };

    const addFancyExportFooter = (wrap) => {
        const footer = document.createElement("div");
        footer.className = "chat-table-export-footer benchmark-fancy-export-footer";
        footer.setAttribute("aria-label", "Export detailed benchmark table");
        const label = document.createElement("span");
        label.className = "chat-table-export-label";
        label.textContent = "Export detailed table";
        footer.append(label);
        [
            ["pdf", "PDF"],
            ["docx", "DOC"],
            ["xls", "XLS"],
            ["md", "MD"],
        ].forEach(([format, text]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "chat-table-export-btn benchmark-fancy-export-button";
            button.dataset.tableExport = format;
            button.title = `Export detailed table as ${text}`;
            button.textContent = text;
            footer.append(button);
        });
        wrap.append(footer);
    };

    const renderFancyTable = ({
        modelNames,
        qualitySelected,
        speedSelected,
        speedPercent,
        tokenSpeedMode,
        visible,
    }) => {
        if (!fancyTableContainer) return;
        fancyTableContainer.replaceChildren();
        fancyTableContainer.hidden = !visible;
        if (!visible) return;

        const rows = collectFancyTableRows(currentContent, modelNames);
        if (!rows.length) {
            const empty = document.createElement("p");
            empty.className = "benchmark-chart-status";
            empty.textContent = "No detailed results match the selected filters.";
            fancyTableContainer.append(empty);
            return;
        }

        const heading = document.createElement("div");
        heading.className = "benchmark-fancy-table-heading";
        const title = document.createElement("h3");
        title.textContent = `${currentCategory || "Benchmark"} detailed results`;
        const description = document.createElement("p");
        description.textContent = (
            `${rows.length} benchmark ${rows.length === 1 ? "task" : "tasks"} · `
            + `${modelNames.length} ${modelNames.length === 1 ? "model" : "models"} · `
            + `${selectedAggregation === "median" ? "Median" : "Average"} summary`
        );
        heading.append(title, description);

        const wrap = document.createElement("div");
        wrap.className = "markdown-table-wrap benchmark-fancy-table-wrap";
        const table = document.createElement("table");
        table.className = "benchmark-fancy-table";
        table.dataset.exportVariant = "fancy";
        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");
        const taskHeader = document.createElement("th");
        taskHeader.textContent = "Benchmark task";
        taskHeader.dataset.exportTone = "header";
        taskHeader.dataset.exportText = "Benchmark task";
        headerRow.append(taskHeader);
        modelNames.forEach((model) => {
            const header = document.createElement("th");
            header.dataset.exportTone = "header";
            header.dataset.exportText = model;
            const name = document.createElement("strong");
            name.textContent = model;
            const detail = document.createElement("span");
            detail.textContent = "Measured model";
            header.append(name, detail);
            headerRow.append(header);
        });
        thead.append(headerRow);

        const body = document.createElement("tbody");
        const modelSummaries = new Map(modelNames.map((model) => [model, []]));
        const modelWinnerSummaries = new Map(modelNames.map((model) => [model, []]));
        rows.forEach((row, rowIndex) => {
            const tableRow = document.createElement("tr");
            const task = document.createElement("th");
            task.scope = "row";
            task.dataset.exportTone = "task";
            task.dataset.exportText = (
                `${rowIndex + 1}. ${row.request}\n${row.topic} · ${row.answerType}`
            );
            task.dataset.fancyTooltip = row.request;
            task.tabIndex = 0;
            const taskNumber = document.createElement("span");
            taskNumber.className = "benchmark-fancy-task-number";
            taskNumber.textContent = (
                `${String(rowIndex + 1).padStart(2, "0")} - `
                + `${row.topic} · ${row.answerType || "unknown"}`
            );
            const taskCopy = document.createElement("span");
            taskCopy.className = "benchmark-fancy-task-copy";
            const taskName = document.createElement("strong");
            taskName.textContent = shortenFancyText(row.request, 180);
            taskCopy.append(taskName);
            task.append(taskNumber, taskCopy);
            tableRow.append(task);

            const speedWeightFactor = (qualitySelected && speedSelected)
                ? (getSpeedWeight() / 100)
                : 1;
            const rowCellData = modelNames.map((model) => {
                const answers = row.grouped.get(model) || [];
                const scores = answers.map((answer) => Number(answer.score))
                    .filter(Number.isFinite);
                const times = answers.map((answer) => Number(answer.response_time))
                    .filter((value) => Number.isFinite(value) && value >= 0);
                const quality = summarizeFancyValues(scores);
                const responseTime = summarizeFancyValues(times);
                const displayQuality = quality === null ? null : applyScoreBand(quality);
                const tokenSpeed = summarizeFancyValues(answers.map((answer) => {
                    const inputTokens = Number(answer.input_tokens);
                    const outputTokens = Number(answer.output_tokens);
                    const responseTimeValue = Number(answer.response_time);
                    if (!Number.isFinite(inputTokens) || !Number.isFinite(outputTokens)) return NaN;
                    if (!Number.isFinite(responseTimeValue) || responseTimeValue < 0) return NaN;
                    const divisor = responseTimeValue > 0 ? responseTimeValue : 1;
                    return (inputTokens + outputTokens) / divisor;
                }).filter(Number.isFinite));
                const displaySpeed = tokenSpeedMode
                    ? (tokenSpeed === null ? null : Math.round(tokenSpeed * 100) / 100)
                    : (responseTime === null ? null : speedPercent(responseTime));
                let primary = null;
                let winnerValue = null;
                const percentSpeed = responseTime === null ? null : speedPercent(responseTime);
                if (qualitySelected && speedSelected) {
                    if (Number.isFinite(displayQuality) && Number.isFinite(percentSpeed)) {
                        winnerValue = applyScoreBand(
                            ((displayQuality * 1) + (percentSpeed * speedWeightFactor))
                            / (1 + speedWeightFactor)
                        );
                    } else if (Number.isFinite(displayQuality)) {
                        winnerValue = displayQuality;
                    } else if (Number.isFinite(percentSpeed)) {
                        winnerValue = percentSpeed;
                    }
                    if (tokenSpeedMode) {
                        primary = Number.isFinite(displayQuality) ? displayQuality : displaySpeed;
                    } else {
                        primary = winnerValue;
                    }
                } else {
                    primary = qualitySelected ? displayQuality : displaySpeed;
                    winnerValue = qualitySelected ? displayQuality : percentSpeed;
                }
                if (Number.isFinite(primary)) modelSummaries.get(model).push(primary);
                if (Number.isFinite(winnerValue)) modelWinnerSummaries.get(model).push(winnerValue);
                return { answers, displayQuality, displaySpeed, primary, winnerValue, responseTime };
            });
            const rowBest = Math.max(
                ...rowCellData.map((entry) => entry.winnerValue).filter(Number.isFinite)
            );
            rowCellData.forEach((entry) => {
                const cell = document.createElement("td");
                const tone = fancyScoreTone(entry.primary);
                cell.className = `benchmark-fancy-score is-${tone}`;
                cell.dataset.exportTone = tone;
                if (Number.isFinite(entry.winnerValue) && entry.winnerValue === rowBest) {
                    cell.classList.add("is-best");
                }
                if (!entry.answers.length) {
                    cell.textContent = "—";
                    cell.dataset.exportText = "—";
                    tableRow.append(cell);
                    return;
                }
                const score = document.createElement("strong");
                score.className = "benchmark-fancy-score-value";
                const primaryUnit = (tokenSpeedMode && speedSelected && !qualitySelected) ? " t/sec" : "%";
                score.textContent = Number.isFinite(entry.primary)
                    ? `${formatTableNumber(entry.primary)}${primaryUnit}`
                    : "—";
                const answer = document.createElement("p");
                const fullAnswer = String(
                    entry.answers.find((candidate) => candidate.model_answer)
                        ?.model_answer || ""
                );
                answer.textContent = shortenFancyText(fullAnswer, 78) || "No answer text";
                if (fullAnswer.trim()) {
                    answer.dataset.fancyTooltip = fullAnswer;
                    answer.tabIndex = 0;
                }
                const meta = document.createElement("div");
                meta.className = "benchmark-fancy-cell-meta";
                if (qualitySelected && speedSelected && Number.isFinite(entry.displaySpeed)) {
                    const speed = document.createElement("span");
                    speed.textContent = tokenSpeedMode
                        ? `Speed ${formatTableNumber(entry.displaySpeed)} t/sec`
                        : `Speed ${formatTableNumber(entry.displaySpeed)}%`;
                    meta.append(speed);
                } else if (!qualitySelected && speedSelected && tokenSpeedMode && entry.responseTime !== null) {
                    const time = document.createElement("span");
                    time.textContent = `${formatTableNumber(entry.responseTime)}s`;
                    meta.append(time);
                } else if (entry.responseTime !== null) {
                    const time = document.createElement("span");
                    time.textContent = `${formatTableNumber(entry.responseTime)}s`;
                    meta.append(time);
                }
                const statuses = [...new Set(entry.answers.map((candidate) => (
                    describeEvaluationStatus(candidate.evaluation_status)?.label
                )).filter(Boolean))];
                if (statuses.length) {
                    const status = document.createElement("span");
                    status.textContent = statuses.join(", ");
                    meta.append(status);
                }
                const methods = [...new Set(entry.answers.map((candidate) => (
                    describeScoringMethod(candidate.scoring_method)?.label
                )).filter(Boolean))];
                if (methods.length) {
                    const method = document.createElement("span");
                    method.textContent = methods.join(", ");
                    meta.append(method);
                }
                const exportMeta = Array.from(meta.children).map((item) => (
                    item.textContent
                )).filter(Boolean).join(" · ");
                cell.dataset.exportText = [
                    score.textContent,
                    fullAnswer.trim() ? fullAnswer : "No answer text",
                    exportMeta,
                ].filter(Boolean).join("\n");
                cell.append(score, answer, meta);
                tableRow.append(cell);
            });
            body.append(tableRow);
        });

        const foot = document.createElement("tfoot");
        const summaryRow = document.createElement("tr");
        summaryRow.className = "benchmark-fancy-summary-row";
        const summaryLabel = document.createElement("th");
        summaryLabel.textContent = selectedAggregation === "median" ? "Median" : "Average";
        summaryLabel.dataset.exportTone = "summary";
        summaryLabel.dataset.exportText = summaryLabel.textContent;
        summaryRow.append(summaryLabel);
        const summaryValues = modelNames.map((model) => (
            summarizeFancyValues(modelSummaries.get(model))
        ));
        const summaryWinnerValues = modelNames.map((model) => (
            summarizeFancyValues(modelWinnerSummaries.get(model))
        ));
        const bestSummary = Math.max(...summaryWinnerValues.filter(Number.isFinite));
        summaryValues.forEach((value, index) => {
            const cell = document.createElement("td");
            const winnerValue = summaryWinnerValues[index];
            const winner = Number.isFinite(winnerValue) && winnerValue === bestSummary;
            cell.dataset.exportTone = winner ? "winner" : "summary";
            if (winner) cell.classList.add("is-winner");
            const score = document.createElement("strong");
            const summaryUnit = (tokenSpeedMode && speedSelected && !qualitySelected) ? " t/sec" : "%";
            score.textContent = Number.isFinite(value)
                ? `${formatTableNumber(value)}${summaryUnit}`
                : "—";
            const label = document.createElement("span");
            label.textContent = winner ? "best result" : "summary result";
            cell.dataset.exportText = `${score.textContent}\n${label.textContent}`;
            cell.append(score, label);
            summaryRow.append(cell);
        });
        thead.append(summaryRow.cloneNode(true));
        foot.append(summaryRow);
        table.append(thead, body, foot);
        wrap.append(table);
        addFancyExportFooter(wrap);
        fancyTableContainer.append(heading, wrap);
    };

    const exportDimensions = (format) => {
        const sourceWidth = Math.max(1, activeChart?.width || chartCanvas?.width || 1);
        const sourceHeight = Math.max(1, activeChart?.height || chartCanvas?.height || 1);
        if (format === "svg") return { width: sourceWidth, height: sourceHeight };
        const width = 2048;
        return {
            width,
            height: Math.max(1, Math.round(width * sourceHeight / sourceWidth)),
        };
    };

    const exportFilename = (extension) => {
        const source = (resultsFilename?.textContent || "benchmark-results")
            .replace(/\.json$/i, "")
            .replace(/[^a-z0-9._-]+/gi, "-")
            .replace(/^-+|-+$/g, "");
        return `${source || "benchmark-results"}.${extension}`;
    };

    const cloneChartData = (data) => ({
        labels: Array.isArray(data.labels) ? [...data.labels] : data.labels,
        datasets: data.datasets.map((dataset) => {
            const copy = {
                ...dataset,
                data: Array.isArray(dataset.data)
                    ? dataset.data.map((value) => (
                        value && typeof value === "object" ? { ...value } : value
                    ))
                    : dataset.data,
            };
            if (Array.isArray(dataset.cairnmarkVectorBackground)) {
                copy.backgroundColor = [...dataset.cairnmarkVectorBackground];
            }
            return copy;
        }),
    });

    const chartJpegBlob = ({ width, height }) => new Promise((resolve, reject) => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
        context.drawImage(chartCanvas, 0, 0, width, height);
        canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("JPG export failed."));
        }, "image/jpeg", 0.8);
    });

    const chartSvgBlob = ({ width, height }) => {
        if (!window.C2S || !activeChartConfig) {
            throw new Error("The SVG renderer is unavailable.");
        }
        const context = new window.C2S(width, height);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext = () => context;
        context.canvas = canvas;
        context.resetTransform = () => context.setTransform(1, 0, 0, 1, 0, 0);
        context.setLineDash = () => {};
        context.getLineDash = () => [];
        context.roundRect = function roundRect(x, y, boxWidth, boxHeight) {
            this.rect(x, y, boxWidth, boxHeight);
            return this;
        };
        const vectorStroke = context.stroke.bind(context);
        const vectorFill = context.fill.bind(context);
        context.stroke = function stroke() {
            if (this.__currentElement?.nodeName !== "path") return;
            vectorStroke();
        };
        context.fill = function fill() {
            if (this.__currentElement?.nodeName !== "path") return;
            vectorFill();
        };
        const options = {
            ...activeChartConfig.options,
            responsive: false,
            maintainAspectRatio: false,
            animation: false,
            devicePixelRatio: 1,
        };
        const previousFontFamily = window.Chart.defaults.font.family;
        let vectorChart = null;
        try {
            window.Chart.defaults.font.family = "Arial, sans-serif";
            vectorChart = new window.Chart(canvas, {
                type: activeChartConfig.type,
                data: cloneChartData(activeChartConfig.data),
                options,
                plugins: activeChartConfig.plugins,
            });
            vectorChart.resize(width, height);
            vectorChart.update("none");
            const source = context.getSerializedSvg(true);
            if (!source.includes("<text") || source.includes("<image")) {
                throw new Error("The chart could not be preserved as true vector SVG.");
            }
            return new Blob([
                '<?xml version="1.0" encoding="UTF-8"?>\n',
                source,
            ], { type: "image/svg+xml" });
        } finally {
            vectorChart?.destroy();
            window.Chart.defaults.font.family = previousFontFamily;
        }
    };

    const exportChart = async (button) => {
        if (!activeChart || !window.CairnmarkTableTools?.saveBlob) return;
        const format = button.dataset.chartExport;
        if (!new Set(["svg", "jpg"]).has(format)) return;
        const previousTitle = button.title;
        button.disabled = true;
        try {
            const dimensions = exportDimensions(format);
            const blob = format === "svg"
                ? chartSvgBlob(dimensions)
                : await chartJpegBlob(dimensions);
            const mimeType = format === "svg" ? "image/svg+xml" : "image/jpeg";
            await window.CairnmarkTableTools.saveBlob(
                blob,
                exportFilename(format),
                [{
                    description: format.toUpperCase(),
                    accept: { [mimeType]: [`.${format}`] },
                }]
            );
        } catch (error) {
            button.title = error?.message || "Chart export failed.";
            window.setTimeout(() => { button.title = previousTitle; }, 2500);
        } finally {
            button.disabled = false;
        }
    };

    const exportChartTable = async (button) => {
        const format = button.dataset.chartTableExport;
        if (!new Set(["pdf", "docx", "xls", "md"]).has(format)) return;
        const extension = { pdf: "pdf", docx: "rtf", xls: "xls", md: "md" }[format];
        const tableExportButton = tableContent?.querySelector(
            `.chat-table-export-btn[data-table-export="${format}"]`
        );
        if (!tableExportButton || !window.CairnmarkTableTools?.exportFromButton) return;
        button.disabled = true;
        try {
            await window.CairnmarkTableTools.exportFromButton(
                tableExportButton,
                exportFilename(extension)
            );
        } finally {
            button.disabled = false;
        }
    };

    const renderChart = () => {
        const qualitySelected = selectedMetrics.has("quality");
        const speedSelected = selectedMetrics.has("speed");
        const circular = selectedChartType === "doughnut";
        const radar = selectedChartType === "radar";
        const line = selectedChartType === "line";
        const horizontal = selectedChartType === "horizontal";
        const stacked = selectedChartType === "stacked";
        const mixed = selectedChartType === "mixed";
        const scatter = selectedChartType === "scatter";
        const bubble = selectedChartType === "bubble";
        const table = selectedChartType === "table";
        const fancyTable = selectedChartType === "fancy-table";
        const pointChart = scatter || bubble;
        const chartView = !table && !fancyTable;
        if (!chartView) {
            destroyChart();
        } else {
            if (activeChart && ((activeChart.options?.indexAxis || null) === "y" || horizontal)) {
                activeChart.destroy();
                activeChart = null;
            }
            if (chartExportFooter) chartExportFooter.hidden = true;
            if (fancyTableContainer) {
                fancyTableContainer.hidden = true;
                fancyTableContainer.replaceChildren();
            }
            resultsBody?.classList.remove("is-horizontal-chart-layout");
            chartContainer?.classList.remove("is-horizontal-chart");
            chartCanvas?.removeAttribute("width");
            chartCanvas?.removeAttribute("height");
        }
        if (tableContainer) tableContainer.hidden = true;
        tableContent?.replaceChildren();
        if (chartView && fancyTableContainer) {
            // already cleared above
        }
        const columnChart = selectedChartType === "bar" || horizontal || stacked || mixed;
        const chartJsType = horizontal || selectedChartType === "stacked" || mixed ? "bar" : selectedChartType;
        const scopeSeries = collectScopeSeries();
        const entriesByModel = new Map();
        scopeSeries.forEach((series) => {
            series.entries.forEach((entry) => {
                const entries = entriesByModel.get(entry.model) || [];
                entries.push(entry);
                entriesByModel.set(entry.model, entries);
            });
        });
        const metricAverage = (entries, field) => {
            const values = entries.map((entry) => entry[field]).filter((value) => value !== null);
            return values.length ? values.reduce((total, value) => total + value, 0) / values.length : -1;
        };
        const tokenSpeedMode = speedSelected && getActiveSpeedUnit() === "tokens";
        const hasSpeedData = (entry) => (
            tokenSpeedMode ? entry.tokenSpeed !== null : entry.responseTime !== null
        );
        const modelNames = [...entriesByModel.keys()]
            .filter((model) => entriesByModel.get(model).some((entry) => (
                pointChart
                    ? entry.quality !== null && hasSpeedData(entry)
                    : ((qualitySelected && entry.quality !== null)
                        || (speedSelected && hasSpeedData(entry)))
            )))
            .sort((left, right) => {
                if (qualitySelected) {
                    return metricAverage(entriesByModel.get(right), "quality")
                        - metricAverage(entriesByModel.get(left), "quality")
                        || left.localeCompare(right);
                }
                return metricAverage(entriesByModel.get(left), "responseTime")
                    - metricAverage(entriesByModel.get(right), "responseTime")
                    || left.localeCompare(right);
            });
        if (!chartCanvas || !window.Chart || !modelNames.length) {
            if (activeChart) {
                activeChart.destroy();
                activeChart = null;
                activeChartConfig = null;
            }
            showChartStatus("No data is available for the selected metric and scope.");
            return;
        }
        const responseTimes = scopeSeries
            .flatMap((series) => series.entries)
            .map((entry) => entry.responseTime)
            .filter((value) => value !== null);
        const positiveTimes = responseTimes.filter((value) => value > 0);
        const minimumPositiveTime = positiveTimes.length ? Math.min(...positiveTimes) : 1;
        const zeroTimeFloor = Math.min(1, minimumPositiveTime);
        const effectiveTime = (value) => value > 0 ? value : zeroTimeFloor;
        const fastestTime = responseTimes.length
            ? Math.min(...responseTimes.map((value) => effectiveTime(value)))
            : 1;
        const speedWeightFactor = (qualitySelected && speedSelected)
            ? (getSpeedWeight() / 100)
            : 1;
        const speedPercent = (value) => (
            applyScoreBand(Math.round((fastestTime / effectiveTime(value)) * 10000) / 100)
        );
        const tokenSpeedValues = scopeSeries
            .flatMap((series) => series.entries)
            .map((entry) => entry.tokenSpeed)
            .filter((value) => value !== null && Number.isFinite(value));
        const maxTokenSpeed = tokenSpeedValues.length ? Math.max(...tokenSpeedValues) : 0;
        const tokenAxisMax = Math.max(10, Math.ceil(maxTokenSpeed / 10) * 10);
        const tokenAxisStep = tokenAxisMax / 5;
        const speedValueFromEntry = (entry) => {
            if (!entry) return null;
            if (tokenSpeedMode) {
                return entry.tokenSpeed === null || entry.tokenSpeed === undefined
                    ? null
                    : Math.round(entry.tokenSpeed * 100) / 100;
            }
            return entry.responseTime === null || entry.responseTime === undefined
                ? null
                : speedPercent(entry.responseTime);
        };
        const displayedModelAverages = modelNames.map((model) => {
            let total = 0;
            let weightSum = 0;
            scopeSeries.forEach((series) => {
                const entry = series.entries.find((candidate) => candidate.model === model);
                if (!entry) return;
                if (qualitySelected && entry.quality !== null) {
                    total += applyScoreBand(entry.quality);
                    weightSum += 1;
                }
                if (speedSelected && entry.responseTime !== null) {
                    total += speedPercent(entry.responseTime) * speedWeightFactor;
                    weightSum += speedWeightFactor;
                }
            });
            return weightSum > 0
                ? applyScoreBand(total / weightSum)
                : null;
        });
        const availableModelAverages = displayedModelAverages.filter(Number.isFinite);
        const highestModelAverage = availableModelAverages.length
            ? Math.max(...availableModelAverages)
            : null;
        const scopeLabel = scopeSeries.map((series) => series.label).join(", ");
        const speedMetricLabel = tokenSpeedMode ? "token speed" : "relative speed";
        const metricLabel = qualitySelected && speedSelected
            ? `quality and ${speedMetricLabel}`
            : (qualitySelected ? "quality" : speedMetricLabel);
        const aggregationLabel = selectedAggregation === "median" ? "Median" : "Average";
        chartCanvas.setAttribute(
            "aria-label",
            `${aggregationLabel} benchmark ${metricLabel} by model for ${scopeLabel}`
        );
        renderFancyTable({
            modelNames,
            qualitySelected,
            speedSelected,
            speedPercent,
            tokenSpeedMode,
            visible: fancyTable,
        });
        if (fancyTable) {
            if (chartStatus) chartStatus.hidden = true;
            if (chartContainer) chartContainer.hidden = true;
            if (tableContainer) tableContainer.hidden = true;
            if (modelLegend) modelLegend.hidden = true;
            modelLegendItems?.replaceChildren();
            return;
        }
        const datasetStyle = (metric, modelColors, emphasizeSummary) => {
            const representativeColor = modelColors.find(Boolean) || "#64748b";
            const lineLike = line || (mixed && metric === "speed");
            const barLike = selectedChartType === "bar" || horizontal || stacked
                || (mixed && metric === "quality");
            const speedPatterns = metric === "speed"
                ? modelColors.map((color) => createSpeedPattern(color))
                : modelColors;
            return {
                metric,
                borderWidth: emphasizeSummary
                    ? (lineLike || radar ? 3 : 2)
                    : (lineLike || radar ? 2 : 1),
                borderColor: emphasizeSummary
                    ? "#384553"
                    : (circular
                        ? "#f8f5ed"
                        : (barLike ? modelColors : representativeColor)),
                backgroundColor: circular || barLike
                    ? speedPatterns
                    : (metric === "speed" && radar
                        ? createSpeedPattern(`${representativeColor}38`)
                        : `${representativeColor}38`),
                pointBackgroundColor: lineLike || radar ? modelColors : undefined,
                pointStyle: lineLike || radar ? (metric === "speed" ? "rectRot" : "circle") : undefined,
                pointRadius: lineLike || radar ? 4 : undefined,
                borderDash: metric === "speed" && (lineLike || radar) ? [5, 4] : undefined,
                borderRadius: barLike ? 5 : undefined,
                tension: lineLike ? 0.25 : undefined,
                cairnmarkMarkerColors: modelColors,
                cairnmarkSkipMarker: stacked,
                barThickness: horizontal ? (scopeSeries.length > 1 ? 58 : 50) : undefined,
                maxBarThickness: horizontal ? (scopeSeries.length > 1 ? 58 : 50) : undefined,
                cairnmarkVectorBackground: modelColors,
            };
        };
        const datasets = [];
        scopeSeries.forEach((series) => {
            const entries = new Map(series.entries.map((entry) => [entry.model, entry]));
            const shadeAmount = scopeShadeAmount(series.scope);
            const emphasizeSummary = series.scope === summaryScope && scopeSeries.length > 1;
            if (pointChart) {
                const points = [];
                const pointEntries = [];
                const pointColors = [];
                modelNames.forEach((model) => {
                    const entry = entries.get(model);
                    if (!entry || entry.quality === null || !hasSpeedData(entry)) return;
                    const answerCount = Math.max(
                        entry.qualityCount,
                        tokenSpeedMode ? (entry.tokenCount || 0) : entry.timeCount
                    );
                    const xValue = tokenSpeedMode
                        ? entry.tokenSpeed
                        : speedPercent(entry.responseTime);
                    if (xValue === null || xValue === undefined) return;
                    points.push({
                        x: xValue,
                        y: applyScoreBand(entry.quality),
                        r: bubble ? Math.max(5, Math.min(18, 4 + (Math.sqrt(answerCount) * 2))) : undefined,
                        model,
                    });
                    pointEntries.push(entry);
                    pointColors.push(mixWithWhite(modelColor(model, "quality"), shadeAmount));
                });
                datasets.push({
                    label: series.label,
                    data: points,
                    clip: 20,
                    backgroundColor: pointColors,
                    borderColor: emphasizeSummary ? "#384553" : pointColors,
                    borderWidth: emphasizeSummary ? 2.5 : 1.5,
                    pointRadius: scatter ? 6 : undefined,
                    pointHoverRadius: scatter ? 8 : undefined,
                    cairnmarkEntries: pointEntries,
                    cairnmarkScope: series.scope,
                    cairnmarkSummaryScope: series.scope === summaryScope,
                    scopeLabel: series.label,
                    metric: "quality-speed",
                });
                return;
            }
            const addDataset = (metric, label, values) => {
                const modelColors = modelNames.map((model) => (
                    mixWithWhite(modelColor(model, metric), shadeAmount)
                ));
                const useSpeedAxis = tokenSpeedMode && metric === "speed" && qualitySelected && speedSelected && !pointChart && !circular && !radar && !stacked;
                const axisProps = {};
                if (useSpeedAxis) {
                    if (horizontal) {
                        axisProps.xAxisID = "xSpeed";
                    } else {
                        axisProps.yAxisID = "ySpeed";
                    }
                }
                const stackedTokenBoth = tokenSpeedMode && stacked && qualitySelected && speedSelected;
                datasets.push({
                    ...datasetStyle(metric, modelColors, emphasizeSummary),
                    label: scopeSeries.length > 1 ? `${series.label} — ${label}` : label,
                    data: values,
                    cairnmarkEntries: modelNames.map((model) => entries.get(model) || null),
                    cairnmarkScope: series.scope,
                    cairnmarkSummaryScope: series.scope === summaryScope,
                    scopeLabel: series.label,
                    cairnmarkValueUnit: (tokenSpeedMode && metric === "speed" && !stackedTokenBoth) ? " t/sec" : "%",
                    type: mixed ? (metric === "speed" ? "line" : "bar") : undefined,
                    ...axisProps,
                });
            };
            if (qualitySelected) {
                addDataset(
                    "quality",
                    "Quality",
                    modelNames.map((model) => {
                        const quality = entries.get(model)?.quality;
                        return quality === null || quality === undefined
                            ? null
                            : applyScoreBand(quality);
                    })
                );
            }
            if (speedSelected) {
                addDataset(
                    "speed",
                    (tokenSpeedMode && !(stacked && qualitySelected && speedSelected)) ? "Speed (t/sec)" : "Speed",
                    modelNames.map((model) => {
                        const entry = entries.get(model);
                        if (tokenSpeedMode && stacked && qualitySelected) {
                            return entry?.responseTime == null ? null : speedPercent(entry.responseTime);
                        }
                        return speedValueFromEntry(entry);
                    })
                );
            }
        });
        renderBenchmarkTable({
            scopeSeries,
            modelNames,
            qualitySelected,
            speedSelected,
            speedPercent,
            speedValueFromEntry,
            tokenSpeedMode,
            aggregationLabel,
            visible: table,
        });
        if (table) {
            if (chartStatus) chartStatus.hidden = true;
            if (chartContainer) chartContainer.hidden = true;
            if (modelLegend) modelLegend.hidden = true;
            modelLegendItems?.replaceChildren();
            return;
        }
        const availableDisplayedAverages = displayedModelAverages.filter(Number.isFinite);
        const highestDisplayedAverage = availableDisplayedAverages.length
            ? Math.max(...availableDisplayedAverages)
            : null;
        const winningModelIndexes = new Set(
            displayedModelAverages
                .map((average, index) => (
                    Number.isFinite(average) && average === highestDisplayedAverage ? index : null
                ))
                .filter((index) => index !== null)
        );
        const isWinningModelTick = (context) => (
            winningModelIndexes.has(Number(context.tick?.value))
        );
        const modelTickOptions = {
            color(context) {
                return isWinningModelTick(context)
                    ? "#8b1e1e"
                    : window.Chart.defaults.color;
            },
            font(context) {
                return { weight: isWinningModelTick(context) ? "700" : "400" };
            },
        };
        if (chartContainer && horizontal) {
            activeChart?.destroy();
            activeChart = null;
            const horizontalBarDatasets = datasets.filter(
                (dataset) => dataset.type !== "line"
            );
            const barThickness = Math.max(
                1,
                ...horizontalBarDatasets.map((dataset) => Number(dataset.barThickness) || 50)
            );
            const barHeight = Math.max(
                1,
                barThickness - (horizontalBarDatasets.length > 1 ? 8 : 0)
            );
            const groupHeight = ((horizontalBarDatasets.length - 1) * barThickness) + barHeight;
            const groupGap = 30;
            const categoryHeight = groupHeight + groupGap;
            const horizontalCanvasHeight = (modelNames.length * categoryHeight) + 120;
            const horizontalCanvasWidth = Math.max(
                320,
                Math.floor(chartContainer.parentElement?.clientWidth || 1200)
            );
            resultsBody?.classList.add("is-horizontal-chart-layout");
            chartContainer.classList.add("is-horizontal-chart");
            chartCanvas.width = horizontalCanvasWidth;
            chartCanvas.height = horizontalCanvasHeight;
        }
        const options = {
            responsive: !horizontal,
            maintainAspectRatio: false,
            layout: { padding: 20 },
            animation: { duration: 350 },
            plugins: {
                legend: {
                    display: false,
                },
                tooltip: {
                    callbacks: {
                        label(context) {
                            const entry = context.dataset.cairnmarkEntries?.[context.dataIndex];
                            if (pointChart) {
                                const point = context.raw;
                                const count = Math.max(entry?.qualityCount || 0, entry?.timeCount || 0);
                                const size = bubble ? `, ${count} ${count === 1 ? "answer" : "answers"}` : "";
                                const speedLabel = tokenSpeedMode
                                    ? `${formatTableNumber(point.x)} t/sec`
                                    : `${point.x}% speed`;
                                return `${context.dataset.scopeLabel} — ${point.model}: ${point.y}% quality, ${speedLabel} (${entry?.responseTime ?? 0}s ${selectedAggregation}${size})`;
                            }
                            const value = circular
                                ? context.parsed
                                : (horizontal ? context.parsed.x : context.parsed.y ?? context.parsed.r);
                            const prefix = scopeSeries.length > 1
                                ? `${context.dataset.scopeLabel} — ${context.label}`
                                : context.label;
                            if (context.dataset.metric === "speed") {
                                const count = entry?.timeCount || 0;
                                const seconds = entry?.responseTime ?? 0;
                                const speedLabel = (tokenSpeedMode && !(stacked && qualitySelected && speedSelected))
                                    ? `${formatTableNumber(value)} t/sec`
                                    : `${value}% speed`;
                                return `${prefix}: ${speedLabel} (${seconds}s ${selectedAggregation}, ${count} ${count === 1 ? "answer" : "answers"})`;
                            }
                            const count = entry?.qualityCount || 0;
                            return `${prefix}: ${value}% quality (${count} scored ${count === 1 ? "answer" : "answers"})`;
                        },
                    },
                },
            },
        };
        if (pointChart) {
            options.scales = {
                x: {
                    beginAtZero: true,
                    max: tokenSpeedMode ? tokenAxisMax : 100,
                    ticks: { stepSize: tokenSpeedMode ? tokenAxisStep : 20 },
                    title: { display: true, text: tokenSpeedMode ? "Speed (tokens/sec)" : "Speed index (%)" },
                },
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { stepSize: 20 },
                    title: { display: true, text: "Quality score (%)" },
                },
            };
        } else if (horizontal) {
            options.indexAxis = "y";
            options.scales = {
                x: {
                    beginAtZero: true,
                    max: (speedSelected && tokenSpeedMode && !qualitySelected) ? tokenAxisMax : 100,
                    ticks: { stepSize: (speedSelected && tokenSpeedMode && !qualitySelected) ? tokenAxisStep : 20 },
                    title: {
                        display: true,
                        text: qualitySelected && speedSelected
                            ? (tokenSpeedMode ? "Quality score (%)" : "Percent")
                            : (qualitySelected ? "Quality score (%)" : (tokenSpeedMode ? "Speed (tokens/sec)" : "Speed index (%)")),
                    },
                },
                y: {
                    offset: true,
                    ticks: {
                        ...modelTickOptions,
                        autoSkip: false,
                        callback(value) {
                            return wrapHorizontalModelLabel(this.getLabelForValue(value));
                        },
                    },
                },
            };
            if (tokenSpeedMode && speedSelected && qualitySelected && !stacked) {
                options.scales.xSpeed = {
                    position: "top",
                    beginAtZero: true,
                    max: tokenAxisMax,
                    ticks: { stepSize: tokenAxisStep },
                    title: { display: true, text: "Speed (tokens/sec)" },
                    grid: { drawOnChartArea: false },
                };
            }
        } else if (selectedChartType === "bar" || stacked || line || mixed) {
            const speedOnlyTokenMode = tokenSpeedMode && speedSelected && !qualitySelected;
            options.scales = {
                x: {
                    stacked,
                    ticks: {
                        ...(columnChart ? modelTickOptions : {}),
                        maxRotation: 28,
                        minRotation: 0,
                    },
                },
                y: {
                    beginAtZero: true,
                    max: stacked ? undefined : (speedOnlyTokenMode ? tokenAxisMax : 100),
                    suggestedMax: speedOnlyTokenMode ? tokenAxisMax : 100,
                    stacked,
                    ticks: { stepSize: speedOnlyTokenMode ? tokenAxisStep : 20 },
                    title: {
                        display: true,
                        text: stacked
                            ? "Cumulative percent"
                            : (qualitySelected && speedSelected
                            ? (tokenSpeedMode ? "Quality score (%)" : "Percent")
                            : (qualitySelected ? "Quality score (%)" : (tokenSpeedMode ? "Speed (tokens/sec)" : "Speed index (%)"))),
                    },
                },
            };
            if (tokenSpeedMode && speedSelected && qualitySelected && !stacked) {
                options.scales.ySpeed = {
                    position: "right",
                    beginAtZero: true,
                    max: tokenAxisMax,
                    ticks: { stepSize: tokenAxisStep },
                    title: { display: true, text: "Speed (tokens/sec)" },
                    grid: { drawOnChartArea: false },
                };
            }
        } else if (radar) {
            const radarTokenOnly = tokenSpeedMode && speedSelected && !qualitySelected;
            options.scales = {
                r: {
                    beginAtZero: true,
                    max: radarTokenOnly ? tokenAxisMax : 100,
                    ticks: { stepSize: radarTokenOnly ? tokenAxisStep : 20, backdropColor: "transparent" },
                },
            };
        } else {
            options.cutout = "62%";
        }
        activeChartConfig = {
            type: chartJsType,
            data: { labels: modelNames, datasets },
            options,
            plugins: [cartesianZebraPlugin, horizontalBarGapPlugin, metricMarkerPlugin, speedWeightMarkerPlugin],
        };
        const speedWeightValue = getSpeedWeight();
        const speedWeightMarker = {
            visible: speedSelected && !pointChart && !radar && !circular && !line && !(mixed && speedSelected),
            weight: speedWeightValue,
        };
        const canUpdateInPlace = activeChart
            && activeChart.config.type === chartJsType
            && (activeChart.options?.indexAxis || null) === (options.indexAxis || null)
            && !horizontal;
        if (canUpdateInPlace) {
            activeChart.data = { labels: modelNames, datasets };
            activeChart.options = options;
            activeChart.$speedWeightMarker = speedWeightMarker;
            activeChart.update();
        } else {
            activeChart?.destroy();
            activeChart = new window.Chart(chartCanvas, activeChartConfig);
            activeChart.$speedWeightMarker = speedWeightMarker;
        }
        renderModelLegend(modelNames.map((model, index) => ({
            model,
            average: displayedModelAverages[index],
            winner: displayedModelAverages[index] === highestModelAverage,
        })));
        if (chartStatus) chartStatus.hidden = true;
        if (chartContainer) chartContainer.hidden = false;
        if (chartExportFooter) chartExportFooter.hidden = false;
    };

    const difficultyDisplayOrder = ["easy", "medium", "hard", "very hard", "expert"];

    const sortDifficulties = (values) => [...values].sort((left, right) => {
        const leftIndex = difficultyDisplayOrder.indexOf(String(left).toLowerCase());
        const rightIndex = difficultyDisplayOrder.indexOf(String(right).toLowerCase());
        if (leftIndex !== -1 || rightIndex !== -1) {
            return (leftIndex === -1 ? 999 : leftIndex) - (rightIndex === -1 ? 999 : rightIndex);
        }
        return String(left).localeCompare(String(right));
    });

    const syncMergedDifficultyButtons = () => {
        mergedDifficultyOptions?.querySelectorAll("[data-merged-difficulty]").forEach((button) => {
            const active = selectedMergedDifficulties.has(button.dataset.mergedDifficulty);
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
            button.disabled = active && selectedMergedDifficulties.size === 1;
        });
    };

    const renderMergedDifficultyButtons = () => {
        if (!mergedDifficultyOptions) return;
        mergedDifficultyOptions.replaceChildren();
        availableMergedDifficulties.forEach((difficulty) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "benchmark-chart-scope-button is-active";
            button.dataset.mergedDifficulty = difficulty;
            button.setAttribute("aria-pressed", "true");
            button.textContent = difficulty;
            button.addEventListener("click", (event) => {
                if (!updateSelection(selectedMergedDifficulties, difficulty, event.ctrlKey)) return;
                syncMergedDifficultyButtons();
                currentModelMetrics = collectModelMetrics(currentContent);
                assignModelColors(currentModelMetrics);
                renderChart();
            });
            mergedDifficultyOptions.append(button);
        });
        syncMergedDifficultyButtons();
    };

    const resetMergedDifficultyFilter = (difficulties = [], mergeMode = false) => {
        availableMergedDifficulties = sortDifficulties(
            [...new Set(difficulties.map((value) => String(value || "").trim()).filter(Boolean))]
        );
        selectedMergedDifficulties.clear();
        availableMergedDifficulties.forEach((difficulty) => selectedMergedDifficulties.add(difficulty));
        const show = mergeMode && availableMergedDifficulties.length > 1;
        if (mergedDifficultyFilter) mergedDifficultyFilter.hidden = !show;
        renderMergedDifficultyButtons();
    };

    const syncMergedDifficultyFilter = (mergeButtons) => {
        const mergeMode = mergeButtons.length > 0;
        const difficulties = [activeButton, ...mergeButtons]
            .map((button) => button?.closest("[data-benchmark-file]")?.dataset.difficulty || "");
        resetMergedDifficultyFilter(difficulties, mergeMode);
    };

    const selectedMergeButtons = () => {
        const activePanel = activeButton?.closest("[data-category-panel]") || null;
        if (!activeButton || !activePanel) return [];
        return showButtons.filter((button) => {
            if (button === activeButton) return false;
            if (button.closest("[data-category-panel]") !== activePanel) return false;
            const input = button.closest(".benchmark-file-shell")?.querySelector("[data-merge-benchmark]");
            return input?.checked === true;
        });
    };

    const loadBenchmarkResults = async (button) => {
        activeRequest?.abort();
        const requestController = new AbortController();
        activeRequest = requestController;
        currentContent = null;
        currentContentEntries = [];
        currentCategory = button.dataset.category || "Benchmark";
        currentModelMetrics = [];
        selectedScopes.clear();
        selectedScopes.add(summaryScope);
        resetAnswerTypes();
        resetEvaluationStatuses();
        resetScoringMethods();
        resetMergedDifficultyFilter([], false);
        if (chartScope) chartScope.hidden = true;
        if (answerTypeFilter) answerTypeFilter.hidden = true;
        if (scoreBanding) scoreBanding.hidden = true;
        chartScopeOptions?.replaceChildren();
        if (modelLegend) modelLegend.hidden = true;
        modelLegendItems?.replaceChildren();
        destroyChart();
        showChartStatus("Reading scored benchmark data…");
        try {
            const mergeButtons = selectedMergeButtons();
            const sourceButtons = [button, ...mergeButtons];
            const payloads = await Promise.all(sourceButtons.map((sourceButton) => (
                api.request(sourceButton.dataset.contentUrl, {
                    headers: { Accept: "application/json" },
                    signal: requestController.signal,
                })
            )));
            const mergedEntries = [];
            payloads.forEach((payload, index) => {
                const difficulty = sourceButtons[index]?.closest("[data-benchmark-file]")?.dataset.difficulty || "";
                const sections = Array.isArray(payload?.content) ? payload.content : [];
                sections.forEach((section) => {
                    mergedEntries.push({ difficulty, section });
                });
            });
            currentContentEntries = mergedEntries;
            currentContent = mergedEntries.map((entry) => entry.section);
            renderScopeOptions(currentCategory, collectTopics(currentContent));
            resetAnswerTypes(collectAvailableAnswerTypes(currentContent));
            resetEvaluationStatuses(
                collectAvailableEvaluationStatuses(currentContent)
            );
            resetScoringMethods(collectAvailableScoringMethods(currentContent));
            syncMergedDifficultyFilter(mergeButtons);
            if (answerTypeFilter) answerTypeFilter.hidden = false;
            if (scoreBanding) scoreBanding.hidden = false;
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

    let refreshBenchmarkResults = async () => {
        if (activeButton) await loadBenchmarkResults(activeButton);
    };

    const syncMergeControls = () => {
        const activePanel = activeButton?.closest("[data-category-panel]") || null;
        showButtons.forEach((button) => {
            const shell = button.closest(".benchmark-file-shell");
            if (!shell) return;
            let control = shell.querySelector("[data-merge-control]");
            if (!control) {
                control = document.createElement("label");
                control.className = "merge-benchmark-control";
                control.dataset.mergeControl = "";
                control.hidden = true;

                const input = document.createElement("input");
                input.type = "checkbox";
                input.className = "merge-benchmark-input";
                input.checked = false;
                input.dataset.mergeBenchmark = button.dataset.filename || "";
                input.setAttribute("aria-label", `Merge ${button.dataset.filename || "benchmark"}`);
                input.addEventListener("change", () => {
                    button.classList.toggle("is-merge-selected", input.checked);
                    void refreshBenchmarkResults();
                });

                const text = document.createElement("span");
                text.className = "merge-benchmark-label";
                text.textContent = "Merge";

                const track = document.createElement("span");
                track.className = "merge-benchmark-switch";
                track.setAttribute("aria-hidden", "true");

                control.append(input, text, track);
                shell.insertBefore(control, button);
            }
            const input = control.querySelector("[data-merge-benchmark]");
            const samePanel = activePanel && button.closest("[data-category-panel]") === activePanel;
            const isOther = activeButton && button !== activeButton && samePanel;
            control.hidden = !isOther;
            if (!isOther && input) {
                input.checked = false;
                button.classList.remove("is-merge-selected");
            }
        });
    };

    const closeResults = (restoreFocus = false) => {
        saveSpeedWeight();
        saveSpeedUnit();
        activeRequest?.abort();
        activeRequest = null;
        currentContent = null;
        currentContentEntries = [];
        currentCategory = "";
        currentModelMetrics = [];
        modelColorAssignments = new Map();
        scopeToneAssignments = new Map();
        scopeToneCount = 1;
        selectedScopes.clear();
        selectedScopes.add(summaryScope);
        resetAnswerTypes();
        resetEvaluationStatuses();
        resetScoringMethods();
        resetMergedDifficultyFilter([], false);
        if (chartScope) chartScope.hidden = true;
        if (answerTypeFilter) answerTypeFilter.hidden = true;
        if (scoreBanding) scoreBanding.hidden = true;
        chartScopeOptions?.replaceChildren();
        destroyChart();
        if (activeButton) {
            activeButton.classList.remove("is-active");
            activeButton.setAttribute("aria-expanded", "false");
            if (restoreFocus) activeButton.focus();
        }
        activeButton = null;
        if (results) results.hidden = true;
        syncMergeControls();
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
            if (activeButton === button && !results?.hidden) {
                closeResults(true);
                return;
            }
            showButtons.forEach((item) => {
                const active = item === button;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-expanded", String(active));
            });
            activeButton = button;
            if (results) results.hidden = false;
            if (resultsFilename) resultsFilename.textContent = button.dataset.filename;
            updateResultContext(button);
            syncMergeControls();
            loadSpeedWeight();
            loadSpeedUnit();
            results?.scrollIntoView({ behavior: "smooth", block: "start" });
            void loadBenchmarkResults(button);
        });
    });
    const requiresBothMetrics = () => ["mixed", "scatter", "bubble"].includes(selectedChartType);
    const syncAggregationButtons = () => {
        chartAggregationButtons.forEach((button) => {
            const active = button.dataset.chartAggregation === selectedAggregation;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
            button.disabled = active;
        });
    };
    const SPEED_WEIGHT_STORAGE_KEY = "cairnmark.show_benchmarks.speed_weight";

    const getSpeedWeight = () => {
        const raw = Number(speedWeightInput?.value);
        if (!Number.isFinite(raw)) return 100;
        const clamped = Math.max(0, Math.min(100, raw));
        return Math.round(clamped / 5) * 5;
    };

    const syncSpeedWeightInput = () => {
        if (!speedWeightInput) return;
        speedWeightInput.value = String(getSpeedWeight());
    };

    const saveSpeedWeight = () => {
        try {
            localStorage.setItem(SPEED_WEIGHT_STORAGE_KEY, String(getSpeedWeight()));
        } catch (_error) {
            // Ignore storage failures (private mode/quota).
        }
    };

    const loadSpeedWeight = () => {
        if (!speedWeightInput) return;
        try {
            const stored = localStorage.getItem(SPEED_WEIGHT_STORAGE_KEY);
            if (stored === null || stored === "") return;
            const value = Number(stored);
            if (!Number.isFinite(value)) return;
            speedWeightInput.value = String(Math.max(0, Math.min(100, Math.round(value / 5) * 5)));
        } catch (_error) {
            // Ignore storage failures.
        }
    };

    speedWeightInput?.addEventListener("change", () => {
        syncSpeedWeightInput();
        renderChart();
    });
    speedWeightInput?.addEventListener("input", () => {
        // Keep live typing flexible; apply on change/blur via rerender when valid step.
    });

    const speedUnitToggle = document.querySelector("[data-speed-unit-toggle]");
    const speedUnitIcon = document.querySelector("[data-speed-unit-icon]");
    const speedUnitLabel = document.querySelector("[data-speed-unit-label]");
    const SPEED_UNIT_STORAGE_KEY = "cairnmark.show_benchmarks.speed_unit";
    let speedUnit = "percent";

    const isStackedChartSelected = () => selectedChartType === "stacked";
    const getActiveSpeedUnit = () => (isStackedChartSelected() ? "percent" : speedUnit);

    const saveSpeedUnit = () => {
        try {
            localStorage.setItem(SPEED_UNIT_STORAGE_KEY, speedUnit);
        } catch (_error) {
            // Ignore storage failures (private mode/quota).
        }
    };

    const loadSpeedUnit = () => {
        try {
            const stored = localStorage.getItem(SPEED_UNIT_STORAGE_KEY);
            if (stored === "percent" || stored === "tokens") {
                speedUnit = stored;
            }
        } catch (_error) {
            // Ignore storage failures.
        }
        syncSpeedUnitToggle();
    };

    const syncSpeedUnitToggle = () => {
        if (!speedUnitToggle) return;
        const stackedMode = isStackedChartSelected();
        const tokensMode = !stackedMode && speedUnit === "tokens";
        if (speedUnitLabel) {
            speedUnitLabel.textContent = tokensMode ? "t/sec" : "Percent";
        }
        if (speedUnitIcon) {
            const nextIcon = tokensMode
                ? speedUnitIcon.dataset.iconTokens
                : speedUnitIcon.dataset.iconPercent;
            if (nextIcon) {
                speedUnitIcon.setAttribute("src", nextIcon);
            }
        }
        speedUnitToggle.dataset.speedUnit = tokensMode ? "tokens" : "percent";
        speedUnitToggle.setAttribute("aria-pressed", String(tokensMode));
        speedUnitToggle.disabled = stackedMode;
        speedUnitToggle.setAttribute(
            "aria-label",
            stackedMode
                ? "Speed display: relative percent (token/sec is unavailable for stacked charts)."
                : (tokensMode
                    ? "Speed display: tokens per second. Switch to relative percent."
                    : "Speed display: relative percent. Switch to tokens per second.")
        );
        speedUnitToggle.title = stackedMode
            ? "Stacked chart uses relative percent speed only."
            : (tokensMode
                ? "Speed display: tokens per second. Click to switch to relative %."
                : "Speed display: relative %. Click to switch to tokens per second.");
        const speedActive = selectedMetrics.has("speed");
        speedUnitToggle.classList.toggle("is-active", speedActive);
        speedUnitToggle.classList.toggle("is-disabled", stackedMode);
    };

    speedUnitToggle?.addEventListener("click", () => {
        if (isStackedChartSelected()) return;
        speedUnit = speedUnit === "percent" ? "tokens" : "percent";
        syncSpeedUnitToggle();
        if (selectedMetrics.has("speed")) {
            renderChart();
        }
    });

    loadSpeedUnit();

    const syncMetricButtons = () => {
        chartMetricButtons.forEach((button) => {
            const metric = button.dataset.chartMetric;
            const active = selectedMetrics.has(metric);
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
            button.disabled = requiresBothMetrics() || (active && selectedMetrics.size === 1);
        });
        if (speedUnitToggle) {
            speedUnitToggle.classList.toggle("is-active", selectedMetrics.has("speed"));
        }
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
    chartAggregationButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const aggregation = button.dataset.chartAggregation;
            if (!aggregation || aggregation === selectedAggregation) return;
            selectedAggregation = aggregation;
            syncAggregationButtons();
            renderChart();
        });
    });
    answerTypeButtons.forEach((button) => {
        button.addEventListener("click", (event) => {
            const answerType = button.dataset.answerType;
            if (!answerTypes.includes(answerType)) return;
            if (!availableAnswerTypes.has(answerType)) return;
            if (!updateSelection(selectedAnswerTypes, answerType, event.ctrlKey)) return;
            syncAnswerTypeButtons();
            renderChart();
        });
    });
    scoreBandButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const band = button.dataset.scoreBand;
            if (!band || !(band in scoreBands) || band === selectedScoreBand) return;
            selectedScoreBand = band;
            scoreBandButtons.forEach((item) => {
                const active = item.dataset.scoreBand === selectedScoreBand;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-pressed", String(active));
                item.disabled = active;
            });
            renderChart();
        });
    });
    chartTypeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            selectedChartType = button.dataset.chartType || "bar";
            if (requiresBothMetrics()) {
                selectedMetrics.add("quality");
                selectedMetrics.add("speed");
            }
            syncMetricButtons();
            syncSpeedUnitToggle();
            chartTypeButtons.forEach((item) => {
                const active = item === button;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-pressed", String(active));
            });
            renderChart();
        });
    });
    closeButton?.addEventListener("click", () => closeResults(true));
    results?.addEventListener("click", (event) => {
        const exportButton = event.target.closest(".chat-table-export-btn");
        if (exportButton) {
            if (exportButton.closest("[data-benchmark-fancy-table-container]")) {
                const format = exportButton.dataset.tableExport;
                const extension = {
                    pdf: "pdf", docx: "rtf", xls: "xls", md: "md",
                }[format];
                void window.CairnmarkTableTools?.exportFromButton(
                    exportButton,
                    exportFilename(extension || "txt")
                );
            } else {
                void window.CairnmarkTableTools?.exportFromButton(exportButton);
            }
        }
        const chartExportButton = event.target.closest("[data-chart-export]");
        if (chartExportButton) void exportChart(chartExportButton);
        const chartTableExportButton = event.target.closest("[data-chart-table-export]");
        if (chartTableExportButton) void exportChartTable(chartTableExportButton);
    });
    results?.addEventListener("pointerover", (event) => {
        const target = event.target.closest("[data-fancy-tooltip]");
        if (!target || !results.contains(target)) return;
        showFancyTooltip(target, { x: event.clientX, y: event.clientY });
    });
    results?.addEventListener("pointermove", (event) => {
        const target = event.target.closest("[data-fancy-tooltip]");
        if (!target || fancyTooltip.hidden) return;
        positionFancyTooltip(target, { x: event.clientX, y: event.clientY });
    });
    results?.addEventListener("pointerout", (event) => {
        const target = event.target.closest("[data-fancy-tooltip]");
        if (!target || target.contains(event.relatedTarget)) return;
        hideFancyTooltip();
    });
    results?.addEventListener("focusin", (event) => {
        const target = event.target.closest("[data-fancy-tooltip]");
        if (target) showFancyTooltip(target);
    });
    results?.addEventListener("focusout", (event) => {
        if (event.target.closest("[data-fancy-tooltip]")) hideFancyTooltip();
    });
    document.addEventListener("cairnmark:navigation-before", () => {
        saveSpeedWeight();
        saveSpeedUnit();
        activeRequest?.abort();
        destroyChart();
        fancyTooltip.remove();
    }, { once: true });
    loadSpeedWeight();
    syncAggregationButtons();
    syncMetricButtons();
    syncAnswerTypeButtons();
    syncEvaluationStatusButtons();
    activateTab(tabs[0]);
})();
