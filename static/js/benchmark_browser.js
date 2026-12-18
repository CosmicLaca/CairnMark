(() => {
    "use strict";

    const api = window.CairnmarkApi;
    const processCoordinator = window.CairnmarkBenchmarkProcess;
    const BENCHMARK_ITEMS_KEY = "benchmarks";
    const tabs = [...document.querySelectorAll("[data-category-trigger]")];
    const panels = [...document.querySelectorAll("[data-category-panel]")];
    const fileCount = document.querySelector("[data-visible-file-count]");
    const viewButtons = [...document.querySelectorAll("[data-view-benchmark]")];
    const createButtons = [...document.querySelectorAll("[data-create-benchmark]")];
    const evaluateButtons = [...document.querySelectorAll("[data-evaluate-benchmark]")];
    const preview = document.querySelector("[data-benchmark-preview]");
    const previewFilename = preview?.querySelector("[data-preview-filename]");
    const previewBody = preview?.querySelector("[data-preview-body]");
    const closePreviewButton = preview?.querySelector("[data-close-preview]");
    const createSetup = document.querySelector("[data-create-benchmark-setup]");
    const createSetupFilename = createSetup?.querySelector("[data-create-benchmark-filename]");
    const createSetupBody = createSetup?.querySelector("[data-create-benchmark-body]");
    const closeCreateSetupButton = createSetup?.querySelector("[data-close-create-benchmark-setup]");
    const evaluateSetup = document.querySelector("[data-evaluate-benchmark-setup]");
    const evaluateSetupFilename = evaluateSetup?.querySelector("[data-evaluate-benchmark-filename]");
    const evaluateSetupBody = evaluateSetup?.querySelector("[data-evaluate-benchmark-body]");
    const closeEvaluateSetupButton = evaluateSetup?.querySelector("[data-close-evaluate-benchmark-setup]");
    const evaluateRunButton = document.querySelector("[data-evaluate-benchmark-run]");
    const systemPromptTextarea = document.querySelector("[data-system-prompt]");
    const systemPromptTemplate = systemPromptTextarea ? systemPromptTextarea.value : "";
    let systemPromptLast = systemPromptTemplate;
    const runButton = document.querySelector("[data-run-benchmark]");
    const runStatus = document.getElementById("run-benchmark-status");

    if (!tabs.length || !panels.length || !fileCount) {
        return;
    }

    let activeViewButton = null;
    let activeCreateButton = null;
    let activeEvaluateButton = null;
    let activeRequest = null;
    let activeRunController = null;
    let runStatusDismissed = false;
    let currentPreviewFilename = null;

    const createElement = (tagName, className, text) => {
        const element = document.createElement(tagName);
        if (className) {
            element.className = className;
        }
        if (text !== undefined) {
            element.textContent = text;
        }
        return element;
    };

    const printableValue = (value) =>
        typeof value === "string" ? value : JSON.stringify(value, null, 2);

    const META_FIELD_ORDER = [
        "answer_type",
        "accepted_answers",
        "numeric_tolerance",
        "key_points",
    ];
    const HIDDEN_META_KEYS = new Set(["request", "response", "answers", "review_status"]);
    const ANSWER_TYPE_OPTIONS = ["exact", "numeric", "open", "code"];
    const NUMERIC_TOLERANCE_OPTIONS = [null, 0, 0.001, 0.01, 0.05, 0.1, 0.5, 1];
    const REVIEW_STATUS = Object.freeze({
        recommended: "Change recommended",
        passed: "Review passed",
    });
    const REVIEW_COMPARISON_KEYS = [
        "response",
        "answer_type",
        "accepted_answers",
        "numeric_tolerance",
        "key_points",
    ];

    const comparableReviewItem = (item) => Object.fromEntries(
        REVIEW_COMPARISON_KEYS.map((key) => [
            key,
            item && Object.hasOwn(item, key) ? item[key] : null,
        ])
    );

    const reviewProposalChanged = (original, proposed) =>
        JSON.stringify(comparableReviewItem(original))
        !== JSON.stringify(comparableReviewItem(proposed));

    const syncReviewStatusLed = (led, status) => {
        const state = status === REVIEW_STATUS.passed
            ? "passed"
            : status === REVIEW_STATUS.recommended
              ? "recommended"
              : "unknown";
        const label = state === "passed"
            ? "Auto review passed"
            : state === "recommended"
              ? "Auto review recommends changes"
              : "Auto review status is not available";
        led.dataset.reviewState = state;
        led.title = label;
        led.setAttribute("aria-label", label);
    };

    const formatToleranceValue = (value) =>
        value === null || value === undefined ? "null" : String(value);

    const parseToleranceValue = (raw) => {
        if (raw === "null") return null;
        const number = Number(raw);
        return Number.isFinite(number) ? number : null;
    };

    const normalizeListValue = (value) =>
        Array.isArray(value)
            ? value.map((item) => (typeof item === "string" ? item : String(item)))
            : [];

    const hasEvaluationScore = (entry) =>
        Array.isArray(entry?.answers) &&
        entry.answers.some(
            (answer) =>
                answer &&
                typeof answer === "object" &&
                Object.prototype.hasOwnProperty.call(answer, "score")
        );

    const updateBenchmarkItem = async (filename, topicIndex, requestIndex, updates) => {
        return api.json(
            `/run_benchmark/${encodeURIComponent(filename)}/update_item`,
            {
                method: "POST",
                body: {
                    topic_index: topicIndex,
                    request_index: requestIndex,
                    updates,
                },
            }
        );
    };

    const benchmarkSections = (content) => {
        if (!Array.isArray(content)) {
            return [];
        }
        return content.flatMap((section) =>
            section && typeof section === "object"
                ? Object.entries(section)
                : []
        );
    };

    const closePreview = (restoreFocus = false) => {
        activeRequest?.abort();
        activeRequest = null;
        if (activeViewButton) {
            activeViewButton.classList.remove("is-active");
            activeViewButton.setAttribute("aria-expanded", "false");
            if (restoreFocus) {
                activeViewButton.focus();
            }
        }
        activeViewButton = null;
        if (preview) {
            preview.hidden = true;
        }
        previewBody?.replaceChildren();
    };

    const closeCreateSetup = (restoreFocus = false) => {
        if (activeCreateButton) {
            activeCreateButton.classList.remove("is-active");
            activeCreateButton.setAttribute("aria-expanded", "false");
            if (restoreFocus) {
                activeCreateButton.focus();
            }
        }
        activeCreateButton = null;
        if (createSetup) {
            createSetup.hidden = true;
        }
    };

    const closeEvaluateSetup = (restoreFocus = false) => {
        if (activeEvaluateButton) {
            activeEvaluateButton.classList.remove("is-active");
            activeEvaluateButton.setAttribute("aria-expanded", "false");
            if (restoreFocus) {
                activeEvaluateButton.focus();
            }
        }
        activeEvaluateButton = null;
        if (evaluateSetup) {
            evaluateSetup.hidden = true;
        }
    };

    const applyDifficultyFilter = (panel, selectedButton) => {
        const filter = selectedButton.dataset.difficultyFilter;
        const filterButtons = [
            ...panel.querySelectorAll("[data-difficulty-filter]"),
        ];
        const files = [...panel.querySelectorAll("[data-benchmark-file]")];

        filterButtons.forEach((button) => {
            const active = button === selectedButton;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        let visibleCount = 0;
        files.forEach((file) => {
            const visible =
                filter === "All" || file.dataset.difficulty === filter;
            file.hidden = !visible;
            visibleCount += Number(visible);
        });

        const totalCount = files.length;
        const summary = panel.querySelector("[data-category-file-summary]");
        summary.textContent =
            filter === "All"
                ? `${totalCount} ${totalCount === 1 ? "file" : "files"}`
                : `${visibleCount} of ${totalCount} files`;
        fileCount.textContent = `${visibleCount} ${
            visibleCount === 1 ? "file" : "files"
        } ready`;

        if (activeViewButton) {
            closePreview();
        }
        if (activeCreateButton) {
            closeCreateSetup();
        }
        if (activeEvaluateButton) {
            closeEvaluateSetup();
        }
    };

    const startEditResponse = (
        responseBlock,
        responseTextEl,
        editButton,
        filename,
        topicIndex,
        requestIndex,
        currentValue
    ) => {
        if (responseBlock.querySelector(".response-editor")) return;

        responseTextEl.hidden = true;
        editButton.hidden = true;

        const editor = createElement("div", "response-editor");
        const textarea = document.createElement("textarea");
        textarea.className = "response-editor-input";
        textarea.value = currentValue ?? "";
        const actions = createElement("div", "response-editor-actions");
        const saveBtn = createElement("button", "response-editor-save", "Save");
        saveBtn.type = "button";
        const cancelBtn = createElement("button", "response-editor-cancel", "Cancel");
        cancelBtn.type = "button";

        saveBtn.addEventListener("click", async () => {
            const newValue = textarea.value;
            saveBtn.disabled = true;
            try {
                await api.json(
                    `/run_benchmark/${encodeURIComponent(filename)}/update_response`,
                    {
                        method: "POST",
                        body: {
                            topic_index: topicIndex,
                            request_index: requestIndex,
                            response: newValue,
                        },
                    }
                );
                responseTextEl.textContent = printableValue(newValue);
                exitEdit();
            } catch (error) {
                window.alert(`Save failed: ${error.message || error}`);
            } finally {
                saveBtn.disabled = false;
            }
        });

        const exitEdit = () => {
            editor.remove();
            responseTextEl.hidden = false;
            editButton.hidden = false;
        };
        cancelBtn.addEventListener("click", exitEdit);

        actions.append(saveBtn, cancelBtn);
        editor.append(textarea, actions);
        responseBlock.append(editor);
        textarea.focus();
    };

    const META_FIELD_DESCRIPTIONS = {
        answer_type:
            "How the answer should be evaluated: exact, numeric, open, or code.",
        accepted_answers:
            "Alternative answers accepted as correct. One value per row.",
        numeric_tolerance:
            "Allowed relative numeric error. Use null when not applicable.",
        key_points:
            "Required points for open-answer or code evaluation. One point per row.",
    };

    const metaStatus = (container, message, isError = false) => {
        let status = container.querySelector(".benchmark-meta-status");
        if (!status) {
            status = createElement("span", "benchmark-meta-status");
            container.append(status);
        }
        status.textContent = message;
        status.classList.toggle("is-error", isError);
    };

    const cloneMetaValue = (value) => JSON.parse(JSON.stringify(value ?? null));

    const defaultMetaValue = (key, value) => {
        if (key === "answer_type") return typeof value === "string" ? value : "exact";
        if (key === "numeric_tolerance") return value === undefined ? null : value;
        if (key === "accepted_answers" || key === "key_points") return normalizeListValue(value);
        if (value === undefined) return "";
        return value;
    };

    const metaDescription = (key) =>
        META_FIELD_DESCRIPTIONS[key] || "Editable benchmark item metadata value.";

    const createMetaListEditor = (field, values, onChange) => {
        const container = createElement("div", "benchmark-meta-list-editor");
        const list = createElement("div", "benchmark-meta-list");
        list.dataset.metaList = field;

        const collectItems = () =>
            [...list.querySelectorAll("[data-meta-item-input]")].map(
                (input) => input.value
            );

        const emit = () => onChange(collectItems());

        const renderItems = (items) => {
            list.replaceChildren();
            items.forEach((itemValue, index) => {
                const itemRow = createElement("div", "benchmark-meta-list-item");
                const input = document.createElement(
                    field === "accepted_answers" ? "textarea" : "input"
                );
                if (field !== "accepted_answers") input.type = "text";
                input.className = "benchmark-meta-list-input";
                if (field === "accepted_answers") {
                    input.rows = 3;
                    input.spellcheck = false;
                }
                input.value = itemValue;
                input.placeholder =
                    field === "key_points" ? "Key point" : "Accepted answer";
                input.setAttribute("aria-label", `${field} ${index + 1}`);
                input.dataset.metaItemInput = "true";
                input.addEventListener("input", emit);

                const removeButton = createElement(
                    "button",
                    "topic-remove-button benchmark-meta-remove",
                    ""
                );
                removeButton.type = "button";
                removeButton.setAttribute("aria-label", `Delete ${field} ${index + 1}`);
                removeButton.innerHTML =
                    '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.5 1h3l.6 1.2H14v1.3h-1.1l-.7 10.2a1.4 1.4 0 0 1-1.4 1.3H5.2a1.4 1.4 0 0 1-1.4-1.3L3.1 3.5H2V2.2h3.9L6.5 1Zm-1.3 2.5.6 9.9h5.4l.6-9.9H5.2Z"/></svg>';
                removeButton.addEventListener("click", () => {
                    const nextItems = collectItems().filter(
                        (_, itemIndex) => itemIndex !== index
                    );
                    renderItems(nextItems);
                    onChange(nextItems);
                });

                itemRow.append(input, removeButton);
                list.append(itemRow);
            });
        };

        const addButton = createElement("button", "topic-add-button benchmark-meta-add", "");
        addButton.type = "button";
        addButton.innerHTML = `<span aria-hidden="true">+</span>Add ${
            field === "key_points" ? "key point" : "answer"
        }`;
        addButton.addEventListener("click", () => {
            const nextItems = [...collectItems(), ""];
            renderItems(nextItems);
            onChange(nextItems);
            const inputs = list.querySelectorAll("[data-meta-item-input]");
            inputs[inputs.length - 1]?.focus();
        });

        renderItems(values);
        container.append(list, addButton);

        return {
            element: container,
            getValue: collectItems,
            setValue: renderItems,
        };
    };

    const createMetaSelect = (field, value, options, formatter, parser, onChange) => {
        const select = document.createElement("select");
        select.className = "benchmark-meta-select";
        const values = [...options];
        const hasValue = values.some((option) => Object.is(option, value));
        if (!hasValue) values.push(value);
        values.forEach((option) => {
            const optionEl = document.createElement("option");
            optionEl.value = formatter(option);
            optionEl.textContent = formatter(option);
            optionEl.selected =
                Object.is(option, value) || formatter(option) === formatter(value);
            select.append(optionEl);
        });
        select.addEventListener("change", () => onChange(parser(select.value)));
        return {
            element: select,
            getValue: () => parser(select.value),
            setValue: (nextValue) => {
                const next = formatter(nextValue);
                if (![...select.options].some((option) => option.value === next)) {
                    const optionEl = document.createElement("option");
                    optionEl.value = next;
                    optionEl.textContent = next;
                    select.append(optionEl);
                }
                select.value = next;
            },
        };
    };

    const renderBenchmarkMeta = (item, entry, sectionIndex, entryIndex, topicName = "") => {
        const meta = createElement("div", "benchmark-meta");

        const header = createElement("div", "benchmark-meta-header");
        const heading = createElement("div", "benchmark-meta-heading");
        heading.append(createElement("span", "benchmark-meta-title", "Benchmark fields"));
        heading.append(
            createElement(
                "small",
                "benchmark-meta-subtitle",
                "Edit values, then save or reset this benchmark item."
            )
        );
        const reviewAction = createElement("div", "benchmark-meta-review");
        reviewAction.append(
            createElement("span", "benchmark-meta-review-label", "Review tools")
        );
        const reviewTools = createElement("div", "benchmark-meta-review-tools");
        const setupWheelButton = createElement(
            "button",
            "benchmark-meta-button benchmark-meta-setup-wheel"
        );
        setupWheelButton.append(
            createElement("span", "benchmark-meta-button-icon", "⚙"),
            createElement("span", "benchmark-meta-button-label", "Review setup")
        );
        setupWheelButton.type = "button";
        setupWheelButton.dataset.autoReviewSetup = "true";
        setupWheelButton.setAttribute("aria-label", "Auto review setup");
        setupWheelButton.title = "Auto review setup";
        setupWheelButton._benchmarkEntry = entry;
        setupWheelButton._reviewContext = { topic: topicName || "" };
        const autoReviewButton = createElement(
            "button",
            "benchmark-meta-button benchmark-meta-auto-review"
        );
        autoReviewButton.append(
            createElement("span", "benchmark-meta-button-icon", "◆"),
            createElement("span", "benchmark-meta-button-label", "Auto review")
        );
        autoReviewButton.type = "button";
        autoReviewButton.dataset.autoReview = "true";
        const reviewStatusLed = createElement("span", "benchmark-review-status-led");
        reviewStatusLed.setAttribute("role", "img");
        let reviewStatus = Object.values(REVIEW_STATUS).includes(entry?.review_status)
            ? entry.review_status
            : "";
        syncReviewStatusLed(reviewStatusLed, reviewStatus);
        const isEvaluated = hasEvaluationScore(entry);
        const isReviewPassed = reviewStatus === REVIEW_STATUS.passed;
        autoReviewButton.disabled = isEvaluated || isReviewPassed;
        autoReviewButton.dataset.evaluationState = isEvaluated ? "scored" : "unscored";
        if (isEvaluated) {
            autoReviewButton.title =
                "Auto review is unavailable because this benchmark item has already been evaluated.";
            autoReviewButton.setAttribute(
                "aria-label",
                "Auto review unavailable: benchmark item already evaluated"
            );
        } else if (isReviewPassed) {
            autoReviewButton.title = "Auto review is unavailable because this item already passed review.";
            autoReviewButton.setAttribute(
                "aria-label",
                "Auto review unavailable: item already passed review"
            );
        }
        reviewTools.append(setupWheelButton, autoReviewButton, reviewStatusLed);
        reviewAction.append(reviewTools);

        const actions = createElement("div", "benchmark-meta-actions");
        const resetButton = createElement("button", "benchmark-meta-button is-secondary", "Reset");
        resetButton.type = "button";
        const saveButton = createElement("button", "benchmark-meta-button is-primary", "Save");
        saveButton.type = "button";
        actions.append(resetButton, saveButton);
        header.append(heading, reviewAction, actions);
        meta.append(header);

        const keys = [
            ...META_FIELD_ORDER,
            ...Object.keys(entry).filter(
                (key) => !HIDDEN_META_KEYS.has(key) && !META_FIELD_ORDER.includes(key)
            ),
        ];

        const original = {};
        const current = {};
        const editors = {};

        keys.forEach((key) => {
            original[key] = cloneMetaValue(defaultMetaValue(key, entry[key]));
            current[key] = cloneMetaValue(original[key]);

            const row = createElement("div", "benchmark-meta-row");
            row.dataset.field = key;
            row.dataset.topicIndex = String(sectionIndex);
            row.dataset.requestIndex = String(entryIndex);

            const keyCell = createElement("div", "benchmark-meta-key-cell");
            keyCell.append(createElement("span", "benchmark-meta-key", key));
            keyCell.append(createElement("p", "benchmark-meta-description", metaDescription(key)));
            row.append(keyCell);

            const control = createElement("div", "benchmark-meta-control");
            let editor;
            if (key === "answer_type") {
                editor = createMetaSelect(
                    key,
                    current[key],
                    ANSWER_TYPE_OPTIONS,
                    (v) => String(v),
                    (v) => v,
                    (value) => {
                        current[key] = value;
                    }
                );
            } else if (key === "numeric_tolerance") {
                editor = createMetaSelect(
                    key,
                    current[key],
                    NUMERIC_TOLERANCE_OPTIONS,
                    formatToleranceValue,
                    parseToleranceValue,
                    (value) => {
                        current[key] = value;
                    }
                );
            } else if (key === "accepted_answers" || key === "key_points") {
                editor = createMetaListEditor(key, current[key], (value) => {
                    current[key] = value;
                });
            } else {
                const input = document.createElement("input");
                input.type = "text";
                input.className = "benchmark-meta-text";
                const textValue =
                    current[key] === null || current[key] === undefined
                        ? ""
                        : typeof current[key] === "string"
                          ? current[key]
                          : String(current[key]);
                input.value = textValue;
                input.addEventListener("input", () => {
                    current[key] = input.value;
                });
                editor = {
                    element: input,
                    getValue: () => input.value,
                    setValue: (nextValue) => {
                        input.value =
                            nextValue === null || nextValue === undefined
                                ? ""
                                : String(nextValue);
                    },
                };
            }

            control.append(editor.element);
            row.append(control);
            meta.append(row);
            editors[key] = editor;
        });

        const collectValues = () => {
            const updates = {};
            keys.forEach((key) => {
                const value = editors[key].getValue();
                if (key === "accepted_answers" || key === "key_points") {
                    updates[key] = normalizeListValue(value)
                        .map((entryValue) => entryValue.trim())
                        .filter((entryValue) => entryValue.length > 0);
                } else if (key === "numeric_tolerance") {
                    updates[key] = value;
                } else if (key === "answer_type") {
                    updates[key] = String(value).trim();
                } else {
                    updates[key] = value;
                }
            });
            return updates;
        };

        const applyValues = (values) => {
            if (!values || typeof values !== "object") return;
            keys.forEach((key) => {
                if (!(key in values)) return;
                const nextValue =
                    key === "accepted_answers" || key === "key_points"
                        ? normalizeListValue(values[key])
                        : cloneMetaValue(values[key]);
                current[key] = nextValue;
                editors[key].setValue(nextValue);
            });
        };

        meta._collectValues = collectValues;
        meta._applyValues = applyValues;
        meta._getCurrentItem = () => {
            const { review_status: _reviewStatus, ...item } = {
                ...entry,
                ...collectValues(),
            };
            return item;
        };
        meta._setReviewStatus = (status) => {
            reviewStatus = status;
            entry.review_status = status;
            syncReviewStatusLed(reviewStatusLed, status);
            if (!isEvaluated) {
                const passed = status === REVIEW_STATUS.passed;
                autoReviewButton.disabled = passed;
                if (passed) {
                    autoReviewButton.title =
                        "Auto review is unavailable because this item already passed review.";
                    autoReviewButton.setAttribute(
                        "aria-label",
                        "Auto review unavailable: item already passed review"
                    );
                } else {
                    autoReviewButton.removeAttribute("title");
                    autoReviewButton.removeAttribute("aria-label");
                }
            }
            meta._onReviewStatusChanged?.(status);
        };
        meta._getReviewStatus = () => reviewStatus;
        meta._persistReviewStatus = async (status) => {
            await updateBenchmarkItem(
                currentPreviewFilename,
                sectionIndex,
                entryIndex,
                { review_status: status }
            );
            meta._setReviewStatus(status);
        };
        meta._reviewContext = { filename: currentPreviewFilename || "", topic: topicName || "" };
        autoReviewButton._benchmarkMeta = meta;

        resetButton.addEventListener("click", () => {
            keys.forEach((key) => {
                current[key] = cloneMetaValue(original[key]);
                editors[key].setValue(current[key]);
            });
            if (typeof meta._resetExtras === "function") {
                meta._resetExtras();
            }
            metaStatus(actions, "Reset to original values.");
        });

        saveButton.addEventListener("click", async () => {
            saveButton.disabled = true;
            resetButton.disabled = true;
            metaStatus(actions, "Saving…");
            const updates = meta._collectValues();
            const marksReviewPassed = reviewStatus === REVIEW_STATUS.recommended;
            if (marksReviewPassed) updates.review_status = REVIEW_STATUS.passed;

            try {
                await updateBenchmarkItem(
                    currentPreviewFilename,
                    sectionIndex,
                    entryIndex,
                    updates
                );
                keys.forEach((key) => {
                    original[key] = cloneMetaValue(updates[key]);
                    current[key] = cloneMetaValue(updates[key]);
                    editors[key].setValue(current[key]);
                });
                if (typeof meta._onSaved === "function") {
                    meta._onSaved(updates);
                }
                if (marksReviewPassed) meta._setReviewStatus(REVIEW_STATUS.passed);
                metaStatus(actions, "Saved.");
            } catch (error) {
                metaStatus(actions, `Save failed: ${error.message || error}`, true);
            } finally {
                saveButton.disabled = false;
                resetButton.disabled = false;
            }
        });

        if (keys.length) {
            item.append(meta);
        }
        return meta;
    };

    const renderBenchmark = (content) => {
        const sections = benchmarkSections(content);
        const fragment = document.createDocumentFragment();

        if (!sections.length) {
            fragment.append(
                createElement(
                    "p",
                    "preview-message",
                    "This JSON file has no supported benchmark sections."
                )
            );
            previewBody.replaceChildren(fragment);
            return;
        }

        sections.forEach(([sectionName, sectionContent], sectionIndex) => {
            const items = Array.isArray(sectionContent?.[BENCHMARK_ITEMS_KEY])
                ? sectionContent[BENCHMARK_ITEMS_KEY]
                : [];
            const entries = items.map((item, index) => [
                String(index + 1),
                item && typeof item === "object" ? item : {},
            ]);
            const details = createElement("details", "benchmark-accordion");
            details.open = sectionIndex === 0;

            const summary = createElement("summary");
            const topicReviewTools = createElement(
                "div",
                "benchmark-topic-review-tools"
            );
            const topicSetupButton = createElement(
                "button",
                "benchmark-meta-button benchmark-meta-setup-wheel benchmark-topic-setup-button"
            );
            topicSetupButton.append(
                createElement("span", "benchmark-meta-button-icon", "⚙"),
                createElement("span", "benchmark-meta-button-label", "Review setup")
            );
            topicSetupButton.type = "button";
            topicSetupButton.dataset.autoReviewSetup = "true";
            topicSetupButton.setAttribute("aria-label", `Auto review setup for ${sectionName}`);
            topicSetupButton.title = "Auto review setup";
            topicSetupButton._benchmarkEntry = entries[0]?.[1] || null;
            topicSetupButton._reviewContext = { topic: sectionName };
            const topicReviewButton = createElement(
                "button",
                "benchmark-meta-button benchmark-meta-auto-review benchmark-topic-review-button"
            );
            topicReviewButton.append(
                createElement("span", "benchmark-meta-button-icon", "◆"),
                createElement("span", "benchmark-meta-button-label", "Auto review topic")
            );
            topicReviewButton.type = "button";
            topicReviewButton.dataset.autoReviewTopic = "true";
            topicReviewButton._reviewContext = { topic: sectionName };
            topicReviewTools.append(topicSetupButton, topicReviewButton);
            summary.append(
                createElement(
                    "span",
                    "accordion-index",
                    String(sectionIndex + 1).padStart(2, "0")
                ),
                createElement("strong", "accordion-title", sectionName),
                topicReviewTools,
                createElement(
                    "small",
                    "accordion-count",
                    `${entries.length} ${entries.length === 1 ? "prompt" : "prompts"}`
                ),
                createElement("span", "accordion-toggle", "+")
            );
            details.append(summary);

            const promptList = createElement("ol", "prompt-pair-list");
            const topicReviewMetas = [];
            entries.forEach(([entryKey, entry], entryIndex) => {
                const item = createElement("li", "prompt-pair");
                item.append(
                    createElement("span", "prompt-number", entryKey)
                );

                const requestBlock = createElement("div", "prompt-request");
                requestBlock.append(
                    createElement("span", "prompt-label", "Request"),
                    createElement(
                        "p",
                        null,
                        printableValue(entry?.request ?? "Request not provided")
                    )
                );

                const responseBlock = createElement("div", "prompt-response");
                const responseLabel = createElement("span", "prompt-label", "Response");
                const responseText = createElement(
                    "p",
                    null,
                    printableValue(entry?.response ?? "Response not provided")
                );
                const hasAnswers =
                    Array.isArray(entry?.answers) &&
                    entry.answers.some(
                        (answer) =>
                            answer &&
                            typeof answer === "object" &&
                            (answer.model_answer || answer.model_name)
                    );

                const editButton = createElement(
                    "button",
                    "response-edit-button" + (hasAnswers ? " is-locked" : ""),
                    "✎"
                );
                editButton.type = "button";
                if (hasAnswers) {
                    editButton.disabled = true;
                    editButton.title =
                        "Response cannot be edited because the request already has model answers.";
                } else {
                    editButton.title = "Edit response";
                    editButton.addEventListener("click", () => {
                        startEditResponse(
                            responseBlock,
                            responseText,
                            editButton,
                            currentPreviewFilename,
                            sectionIndex,
                            entryIndex,
                            entry?.response ?? ""
                        );
                    });
                }
                responseBlock.append(responseLabel, responseText, editButton);

                item.append(requestBlock, responseBlock);
                const meta = renderBenchmarkMeta(item, entry, sectionIndex, entryIndex, sectionName);
                meta._responseText = responseText;
                meta._entry = entry;
                let originalResponse = entry?.response ?? "";
                let draftResponse = originalResponse;
                meta._originalResponse = originalResponse;
                meta._setResponse = (value) => {
                    if (typeof value !== "string") return;
                    draftResponse = value;
                    responseText.textContent = printableValue(value);
                };
                meta._resetExtras = () => {
                    meta._setResponse(originalResponse);
                };
                meta._onSaved = (updates) => {
                    if (updates && typeof updates.response === "string") {
                        meta._originalResponse = updates.response;
                        originalResponse = updates.response;
                        draftResponse = updates.response;
                        entry.response = updates.response;
                    }
                };
                const baseGetCurrentItem = meta._getCurrentItem;
                meta._getCurrentItem = () => ({
                    ...(baseGetCurrentItem ? baseGetCurrentItem() : { ...entry }),
                    response: draftResponse,
                });
                const baseCollectValues = meta._collectValues;
                meta._collectValues = () => ({
                    ...(baseCollectValues ? baseCollectValues() : {}),
                    response: draftResponse,
                });
                const baseApplyValues = meta._applyValues;
                meta._applyValues = (values) => {
                    if (values && typeof values === "object" && "response" in values) {
                        meta._setResponse(values.response);
                    }
                    if (baseApplyValues) baseApplyValues(values);
                };
                if (!hasEvaluationScore(entry)) {
                    topicReviewMetas.push(meta);
                }
                promptList.append(item);
            });
            const syncTopicReviewButton = () => {
                const pendingReviewMetas = topicReviewMetas.filter(
                    (meta) => meta._getReviewStatus?.() !== REVIEW_STATUS.passed
                );
                topicReviewButton.disabled = pendingReviewMetas.length === 0;
                if (topicReviewButton.disabled) {
                    topicReviewButton.title = topicReviewMetas.length
                        ? "Every reviewable item in this topic already passed review."
                        : "No reviewable items are available in this topic.";
                } else {
                    topicReviewButton.removeAttribute("title");
                }
            };
            topicReviewMetas.forEach((meta) => {
                meta._onReviewStatusChanged = syncTopicReviewButton;
            });
            topicReviewButton._topicReviewMetas = topicReviewMetas;
            syncTopicReviewButton();
            topicSetupButton.disabled = entries.length === 0;
            details.append(promptList);
            fragment.append(details);
        });

        previewBody.replaceChildren(fragment);
    };

    const showPreview = async (button) => {
        activeRequest?.abort();
        if (activeCreateButton) {
            closeCreateSetup();
        }
        if (activeEvaluateButton) {
            closeEvaluateSetup();
        }
        viewButtons.forEach((viewButton) => {
            const active = viewButton === button;
            viewButton.classList.toggle("is-active", active);
            viewButton.setAttribute("aria-expanded", String(active));
        });
        activeViewButton = button;
        const requestController = new AbortController();
        activeRequest = requestController;
        preview.hidden = false;
        previewFilename.textContent = button.dataset.filename;
        currentPreviewFilename = button.dataset.filename;
        previewBody.replaceChildren(
            createElement("p", "preview-message is-loading", "Reading local JSON…")
        );
        preview.scrollIntoView({ behavior: "smooth", block: "start" });

        try {
            const payload = await api.request(button.dataset.contentUrl, {
                headers: { Accept: "application/json" },
                signal: requestController.signal,
            });
            renderBenchmark(payload.content);
        } catch (error) {
            if (error.name === "AbortError") {
                return;
            }
            previewBody.replaceChildren(
                createElement(
                    "p",
                    "preview-message is-error",
                    "The benchmark JSON could not be displayed."
                )
            );
        } finally {
            if (activeRequest === requestController) {
                activeRequest = null;
            }
        }
    };

    const showCreateSetup = (button) => {
        if (activeViewButton) {
            closePreview();
        }
        if (activeEvaluateButton) {
            closeEvaluateSetup();
        }
        if (activeCreateButton && activeCreateButton !== button) {
            closeCreateSetup();
        }

        createButtons.forEach((createButton) => {
            const active = createButton === button;
            createButton.classList.toggle("is-active", active);
            createButton.setAttribute("aria-expanded", String(active));
        });
        activeCreateButton = button;
        if (createSetup) {
            createSetup.hidden = false;
        }
        if (createSetupFilename) {
            createSetupFilename.textContent = button.dataset.filename || "Benchmark setup";
        }
        if (systemPromptTextarea) {
            const current = systemPromptTextarea.value;
            const canReplace =
                current === systemPromptTemplate || current === systemPromptLast;
            if (canReplace) {
                const category = button.dataset.category || "";
                const difficulty = button.dataset.difficulty || "";
                let value = systemPromptTemplate;
                value = value.replace(/\{\{category\}\}/g, category);
                value = value.replace(/\{\{difficulty_level\}\}/g, difficulty);
                systemPromptTextarea.value = value;
                systemPromptLast = value;
            }
        }
        createSetup?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const showEvaluateSetup = (button) => {
        if (activeViewButton) {
            closePreview();
        }
        if (activeCreateButton) {
            closeCreateSetup();
        }
        if (activeEvaluateButton && activeEvaluateButton !== button) {
            closeEvaluateSetup();
        }

        evaluateButtons.forEach((evaluateButton) => {
            const active = evaluateButton === button;
            evaluateButton.classList.toggle("is-active", active);
            evaluateButton.setAttribute("aria-expanded", String(active));
        });
        activeEvaluateButton = button;
        if (evaluateSetup) {
            evaluateSetup.hidden = false;
            evaluateSetup.dataset.filename = button.dataset.filename || "";
        }
        if (evaluateSetupFilename) {
            evaluateSetupFilename.textContent = button.dataset.filename || "Benchmark setup";
        }
        if (systemPromptTextarea) {
            const current = systemPromptTextarea.value;
            const canReplace =
                current === systemPromptTemplate || current === systemPromptLast;
            if (canReplace) {
                const category = button.dataset.category || "";
                const difficulty = button.dataset.difficulty || "";
                let value = systemPromptTemplate;
                value = value.replace(/\{\{category\}\}/g, category);
                value = value.replace(/\{\{difficulty_level\}\}/g, difficulty);
                systemPromptTextarea.value = value;
                systemPromptLast = value;
            }
        }
        evaluateSetup?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const setRunStatus = (message, isError, isRunning, publish = true) => {
        if (publish && processCoordinator?.isActive("run")) {
            processCoordinator.update("run", { message, isError, isRunning });
        }
        if (!runStatus || runStatusDismissed) return;
        runStatus.hidden = false;
        runStatus.classList.toggle("is-running", !!isRunning);
        if (isError) {
            runStatus.classList.remove("save-confirmation");
            runStatus.classList.add("form-errors");
        } else {
            runStatus.classList.remove("form-errors");
            runStatus.classList.add("save-confirmation");
        }
        runStatus.textContent = "";
        if (isRunning) {
            const spinner = document.createElement("span");
            spinner.className = "status-spinner";
            spinner.setAttribute("aria-hidden", "true");
            runStatus.appendChild(spinner);
        } else {
            const icon = document.createElement("span");
            icon.className = "status-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = isError ? "!" : "✓";
            runStatus.appendChild(icon);
        }
        const text = document.createElement("span");
        text.className = "status-text";
        text.textContent = message;
        runStatus.appendChild(text);
        if (
            isRunning
            && (activeRunController || processCoordinator?.isActive("run"))
        ) {
            const abortButton = document.createElement("button");
            abortButton.className = "status-abort-button";
            abortButton.type = "button";
            abortButton.textContent = "Abort";
            abortButton.addEventListener("click", () => {
                abortButton.disabled = true;
                abortButton.textContent = "Aborting...";
                if (processCoordinator?.isActive("run")) {
                    processCoordinator.abort("run");
                } else {
                    activeRunController?.abort();
                }
            }, { once: true });
            runStatus.appendChild(abortButton);
        }
    };

    const hideRunStatus = () => {
        if (!runStatus) return;
        runStatusDismissed = true;
        runStatus.hidden = true;
        runStatus.replaceChildren();
    };

    const navigationListeners = new AbortController();
    document.addEventListener("cairnmark:navigation-before", () => {
        navigationListeners.abort();
    }, { once: true });
    document.addEventListener("click", (event) => {
        if (
            !runStatus
            || runStatus.hidden
            || activeRunController
            || processCoordinator?.isActive("run")
            || runStatus.contains(event.target)
        ) {
            return;
        }
        hideRunStatus();
    }, { capture: true, signal: navigationListeners.signal });
    document.addEventListener("cairnmark:benchmark-process-change", (event) => {
        const active = event.detail?.active;
        if (active?.kind !== "run" || !active.status) return;
        runStatusDismissed = false;
        setRunStatus(
            active.status.message,
            active.status.isError,
            active.status.isRunning,
            false
        );
    }, { signal: navigationListeners.signal });

    const restoredProcess = processCoordinator?.current();
    if (restoredProcess?.kind === "run" && restoredProcess.status) {
        setRunStatus(
            restoredProcess.status.message,
            restoredProcess.status.isError,
            restoredProcess.status.isRunning,
            false
        );
    }
    processCoordinator?.sync();

    const releaseRunProcess = (controller) => {
        if (activeRunController === controller) activeRunController = null;
        processCoordinator?.finish("run");
        if (runButton && !processCoordinator?.isActive()) runButton.disabled = false;
        processCoordinator?.sync();
    };

    const runBenchmark = async () => {
        const filename = activeCreateButton?.dataset?.filename;
        if (!filename) {
            window.alert("Select a benchmark file first.");
            return;
        }
        const modelSelect = document.querySelector("#create-benchmark-model");
        const model = modelSelect?.value || "";
        if (!model) {
            window.alert("Model is required.");
            return;
        }
        if (processCoordinator && !processCoordinator.guardLocalProvider(model, true)) {
            return;
        }
        const systemPrompt = systemPromptTextarea?.value || "";
        const generationSettings =
            window.CairnmarkRunBenchmarkSetup?.requestValues?.() || {};
        try {
            await window.CairnmarkRunBenchmarkSetup?.save?.();
        } catch (_error) {
        }
        const runController = new AbortController();
        if (
            processCoordinator
            && !processCoordinator.start("run", runController, null, model)
        ) {
            processCoordinator.sync();
            return;
        }
        activeRunController = runController;
        runStatusDismissed = false;

        if (runButton) runButton.disabled = true;
        setRunStatus("Loading benchmark JSON…", false, true);

        let payload;
        try {
            payload = await api.request(
                `/run_benchmark/${encodeURIComponent(filename)}/content`,
                {
                    headers: { Accept: "application/json" },
                    signal: runController.signal,
                }
            );
        } catch (error) {
            const aborted = runController.signal.aborted || error?.name === "AbortError";
            setRunStatus(
                aborted ? "Benchmark run aborted." : `Failed to load benchmark: ${error}`,
                true,
                false
            );
            releaseRunProcess(runController);
            return;
        }

        const content = payload.content;
        if (!Array.isArray(content)) {
            setRunStatus("Unsupported benchmark JSON structure.", true, false);
            releaseRunProcess(runController);
            return;
        }
        let total = 0;
        content.forEach((section) => {
            if (section && typeof section === "object") {
                Object.values(section).forEach((value) => {
                    if (value && Array.isArray(value[BENCHMARK_ITEMS_KEY])) {
                        total += value[BENCHMARK_ITEMS_KEY].length;
                    }
                });
            }
        });

        let processed = 0;
        try {
            for (const section of content) {
                if (!section || typeof section !== "object") continue;
                for (const [subcategory, sectionContent] of Object.entries(section)) {
                    const items = Array.isArray(sectionContent?.[BENCHMARK_ITEMS_KEY])
                        ? sectionContent[BENCHMARK_ITEMS_KEY]
                        : [];
                    for (const item of items) {
                        processed += 1;
                        setRunStatus(
                            `${subcategory}: ${processed}/${total}`,
                            false,
                            true
                        );
                        const result = await api.json(
                            `/run_benchmark/${encodeURIComponent(filename)}/process_one`,
                            {
                                method: "POST",
                                signal: runController.signal,
                                body: {
                                    model,
                                    system_prompt: systemPrompt,
                                    subcategory,
                                    request: item.request,
                                    ...generationSettings,
                                },
                            }
                        );
                        if (!Array.isArray(item.answers)) {
                            item.answers = [];
                        }
                        const toTokenCount = (value) => {
                            const number = Number(value);
                            return Number.isInteger(number) && number >= 0 ? number : null;
                        };
                        item.answers.push({
                            model_name: model,
                            model_answer: result.response,
                            response_time: result.time,
                            input_tokens: toTokenCount(result.input_tokens),
                            output_tokens: toTokenCount(result.output_tokens),
                        });
                    }
                }
            }
        } catch (error) {
            const aborted = runController.signal.aborted || error?.name === "AbortError";
            setRunStatus(
                aborted ? "Benchmark run aborted." : `Run failed: ${error}`,
                true,
                false
            );
            releaseRunProcess(runController);
            return;
        }
        setRunStatus("Saving benchmark JSON…", false, true);
        try {
            const createLog = Boolean(generationSettings.create_log);
            const saveResult = await api.json(
                `/run_benchmark/${encodeURIComponent(filename)}/save_result`,
                {
                    method: "POST",
                    signal: runController.signal,
                    body: {
                        content,
                        category: activeCreateButton?.dataset?.category || "Uncategorized",
                        difficulty: activeCreateButton?.dataset?.difficulty || "Normal",
                        generation_prompt: systemPrompt,
                        system_prompt: systemPrompt,
                        model_name: model,
                        create_log: createLog,
                    },
                }
            );
            const logNote = saveResult.log_created ? " (log saved)" : "";
            setRunStatus(
                `Benchmark run complete: ${saveResult.filename || filename}${logNote}`,
                false,
                false
            );
        } catch (error) {
            const aborted = runController.signal.aborted || error?.name === "AbortError";
            setRunStatus(
                aborted ? "Benchmark run aborted." : `Save failed: ${error}`,
                true,
                false
            );
        } finally {
            releaseRunProcess(runController);
        }
    };

    const activateTab = (selectedTab, moveFocus = false) => {
        if (activeViewButton) {
            closePreview();
        }
        if (activeCreateButton) {
            closeCreateSetup();
        }
        if (activeEvaluateButton) {
            closeEvaluateSetup();
        }
        tabs.forEach((tab) => {
            const active = tab === selectedTab;
            tab.classList.toggle("is-active", active);
            tab.setAttribute("aria-selected", String(active));
            tab.tabIndex = active ? 0 : -1;
            if (active && moveFocus) {
                tab.focus();
            }
        });

        panels.forEach((panel) => {
            panel.hidden = panel.id !== selectedTab.dataset.categoryTrigger;
        });

        const activePanel = panels.find(
            (panel) => panel.id === selectedTab.dataset.categoryTrigger
        );
        const allDifficulties = activePanel.querySelector(
            '[data-difficulty-filter="All"]'
        );
        applyDifficultyFilter(activePanel, allDifficulties);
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

    viewButtons.forEach((button) => {
        button.addEventListener("click", () => {
            if (activeViewButton === button && !preview?.hidden) {
                closePreview(true);
                return;
            }
            showPreview(button);
        });
    });
    createButtons.forEach((button) => {
        button.addEventListener("click", () => {
            if (activeCreateButton === button && !createSetup?.hidden) {
                closeCreateSetup(true);
                return;
            }
            showCreateSetup(button);
        });
    });
    evaluateButtons.forEach((button) => {
        button.addEventListener("click", () => {
            if (activeEvaluateButton === button && !evaluateSetup?.hidden) {
                closeEvaluateSetup(true);
                return;
            }
            showEvaluateSetup(button);
        });
    });
    closeCreateSetupButton?.addEventListener("click", () => closeCreateSetup(true));
    closeEvaluateSetupButton?.addEventListener("click", () => closeEvaluateSetup(true));
    runButton?.addEventListener("click", () => runBenchmark());
    panels.forEach((panel) => {
        panel.querySelectorAll("[data-difficulty-filter]").forEach((button) => {
            button.addEventListener("click", () =>
                applyDifficultyFilter(panel, button)
            );
        });
    });
    closePreviewButton?.addEventListener("click", () => closePreview(true));

    const autoReviewModal = document.querySelector("[data-auto-review-modal]");
    const autoReviewModel = autoReviewModal?.querySelector("[data-auto-review-model]");
    const autoReviewSystemPrompt = autoReviewModal?.querySelector("[data-auto-review-system-prompt]");
    const autoReviewUserPrompt = autoReviewModal?.querySelector("[data-auto-review-user-prompt]");
    const autoReviewStatus = autoReviewModal?.querySelector("[data-auto-review-status]");
    const autoReviewSave = autoReviewModal?.querySelector("[data-auto-review-save]");
    const autoReviewCancel = autoReviewModal?.querySelector("[data-auto-review-cancel]");
    const autoReviewClose = autoReviewModal?.querySelector("[data-auto-review-close]");
    const autoReviewResetSystemPrompt = autoReviewModal?.querySelector("[data-auto-review-reset-system-prompt]");
    const autoReviewLoraControl = autoReviewModal?.querySelector("[data-auto-review-lora-control]");
    const autoReviewUseLora = autoReviewModal?.querySelector("[data-auto-review-use-lora]");
    const autoReviewLoraIndicator = autoReviewModal?.querySelector("[data-auto-review-lora-indicator]");
    let autoReviewLoraSettings = [];
    let autoReviewEntry = null;
    let autoReviewUserPromptTemplate = "";
    let autoReviewContext = { filename: "", topic: "" };

    const setAutoReviewStatus = (message, isError = false) => {
        if (!autoReviewStatus) return;
        autoReviewStatus.textContent = message;
        autoReviewStatus.classList.toggle("is-error", isError);
    };

    const refreshAutoReviewLoraControl = async () => {
        if (!autoReviewLoraControl) return;
        const modelSpec = String(autoReviewModel?.value || "").trim();
        const modelName = modelSpec.includes("::")
            ? modelSpec.split("::").slice(1).join("::")
            : modelSpec;
        autoReviewLoraSettings = [];
        autoReviewLoraControl.hidden = true;
        if (autoReviewLoraIndicator) {
            autoReviewLoraIndicator.replaceChildren();
            autoReviewLoraIndicator.removeAttribute("title");
            autoReviewLoraIndicator.removeAttribute("data-tooltip");
            autoReviewLoraIndicator.removeAttribute("aria-label");
        }
        if (!modelName) return;
        try {
            const result = await api.json(`/chat/lora_settings?model=${encodeURIComponent(modelName)}`);
            const loras = Array.isArray(result?.loras) ? result.loras : [];
            if (!loras.length) return;
            autoReviewLoraSettings = loras;
            const items = loras.map((item, index) => {
                const rawName = String(item?.name || item?.path || "").trim();
                const name = rawName ? rawName.split(/[\\/]/).pop() : `LoRA ${item?.id ?? index}`;
                const scale = Number(item?.scale);
                return { name, scale: Number.isFinite(scale) ? Math.round(scale * 10) / 10 : 0 };
            });
            const tooltip = `Saved LoRA settings:\n${items.map((item) => `${item.name}: scale ${item.scale}`).join("\n")}`;
            if (autoReviewLoraIndicator) {
                autoReviewLoraIndicator.title = tooltip;
                autoReviewLoraIndicator.setAttribute("aria-label", tooltip);
                const img = document.createElement("img");
                img.src = "/static/icons/lora.svg";
                img.alt = "";
                img.setAttribute("aria-hidden", "true");
                img.draggable = false;
                autoReviewLoraIndicator.replaceChildren(img);
            }
            if (autoReviewUseLora) autoReviewUseLora.setAttribute("aria-checked", "true");
            autoReviewLoraControl.hidden = false;
        } catch (_error) {
            autoReviewLoraSettings = [];
            autoReviewLoraControl.hidden = true;
        }
    };

    autoReviewUseLora?.addEventListener("click", () => {
        const on = autoReviewUseLora.getAttribute("aria-checked") === "true";
        autoReviewUseLora.setAttribute("aria-checked", on ? "false" : "true");
    });
    autoReviewModel?.addEventListener("change", () => {
        void refreshAutoReviewLoraControl();
    });

    const getAutoReviewFileMeta = (filename) => {
        const button = [...document.querySelectorAll("[data-create-benchmark]")].find(
            (item) => item.dataset.filename === filename
        );
        return {
            category: button?.dataset.category || "",
            difficulty: button?.dataset.difficulty || "",
        };
    };

    const autoReviewBenchmarkJson = () => {
        if (!autoReviewEntry || typeof autoReviewEntry !== "object") return "";
        const { request, review_status: _reviewStatus, ...reviewItem } = autoReviewEntry;
        return JSON.stringify(reviewItem, null, 2);
    };

    const renderAutoReviewUserPrompt = () => {
        if (!autoReviewUserPrompt) return;
        const template = autoReviewUserPromptTemplate || "{{benchmark_item}}";
        const requestText =
            autoReviewEntry && typeof autoReviewEntry.request === "string"
                ? autoReviewEntry.request
                : String(autoReviewEntry?.request ?? "");
        const fileMeta = getAutoReviewFileMeta(autoReviewContext.filename || currentPreviewFilename || "");
        autoReviewUserPrompt.value = template
            .replace(/\{\{\s*request\s*\}\}/g, requestText)
            .replace(/\{\{\s*benchmark_item\s*\}\}/g, autoReviewBenchmarkJson())
            .replace(/\{\{\s*category\s*\}\}/g, fileMeta.category)
            .replace(/\{\{\s*difficulty\s*\}\}/g, fileMeta.difficulty)
            .replace(/\{\{\s*topic\s*\}\}/g, autoReviewContext.topic || "");
    };

    const syncAutoReviewResetButton = (isSaved) => {
        if (!autoReviewResetSystemPrompt) return;
        autoReviewResetSystemPrompt.hidden = !isSaved;
    };

    const openAutoReviewModal = async (entry, context = {}) => {
        if (!autoReviewModal) return;
        autoReviewEntry = entry && typeof entry === "object" ? entry : null;
        autoReviewContext = {
            filename: context.filename || currentPreviewFilename || "",
            topic: context.topic || "",
        };
        setAutoReviewStatus("");
        autoReviewModal.hidden = false;
        let settings = null;
        try {
            settings = await api.json("/run_benchmark/auto_review/settings");
            if (autoReviewModel) autoReviewModel.value = settings.model || "";
            if (autoReviewSystemPrompt) {
                autoReviewSystemPrompt.value = settings.system_prompt || "";
            }
            autoReviewUserPromptTemplate = settings.user_prompt_template || "";
            syncAutoReviewResetButton(Boolean(settings.system_prompt_is_saved));
            renderAutoReviewUserPrompt();
        } catch (error) {
            setAutoReviewStatus(`Could not load settings: ${error.message || error}`, true);
        }
        await refreshAutoReviewLoraControl();
        if (autoReviewUseLora && autoReviewLoraControl && !autoReviewLoraControl.hidden) {
            autoReviewUseLora.setAttribute("aria-checked", settings?.use_lora ? "true" : "false");
        }
    };

    const closeAutoReviewModal = () => {
        if (!autoReviewModal) return;
        autoReviewModal.hidden = true;
        setAutoReviewStatus("");
    };

    const saveAutoReviewSettings = async () => {
        if (!autoReviewModal) return;
        setAutoReviewStatus("Saving…");
        try {
            const saved = await api.json("/run_benchmark/auto_review/settings/save", {
                method: "POST",
                body: {
                    model: autoReviewModel?.value || "",
                    system_prompt: autoReviewSystemPrompt?.value || "",
                    use_lora: autoReviewUseLora?.getAttribute("aria-checked") === "true",
                },
            });
            if (autoReviewModel) autoReviewModel.value = saved.model || "";
            if (autoReviewSystemPrompt) {
                autoReviewSystemPrompt.value = saved.system_prompt || "";
            }
            autoReviewUserPromptTemplate =
                saved.user_prompt_template || autoReviewUserPromptTemplate;
            syncAutoReviewResetButton(Boolean(saved.system_prompt_is_saved));
            closeAutoReviewModal();
        } catch (error) {
            setAutoReviewStatus(`Save failed: ${error.message || error}`, true);
        }
    };

    const autoReviewResultModal = document.querySelector("[data-auto-review-result-modal]");
    const autoReviewRunStatusText = autoReviewResultModal?.querySelector("[data-auto-review-run-status-text]");
    const autoReviewRunSpinner = autoReviewResultModal?.querySelector("[data-auto-review-run-spinner]");
    const autoReviewExplanation = autoReviewResultModal?.querySelector("[data-auto-review-explanation]");
    const autoReviewJson = autoReviewResultModal?.querySelector("[data-auto-review-json]");
    const autoReviewJsonEdit = autoReviewResultModal?.querySelector("[data-auto-review-json-edit]");
    const autoReviewJsonActions = autoReviewResultModal?.querySelector("[data-auto-review-json-actions]");
    const autoReviewJsonSave = autoReviewResultModal?.querySelector("[data-auto-review-json-save]");
    const autoReviewJsonCancel = autoReviewResultModal?.querySelector("[data-auto-review-json-cancel]");
    const autoReviewResultClose = autoReviewResultModal?.querySelector("[data-auto-review-result-close]");
    const autoReviewResultCancel = autoReviewResultModal?.querySelector("[data-auto-review-result-cancel]");
    const autoReviewApply = autoReviewResultModal?.querySelector("[data-auto-review-apply]");
    const autoReviewResultError = autoReviewResultModal?.querySelector("[data-auto-review-result-error]");
    const autoReviewAbort = autoReviewResultModal?.querySelector("[data-auto-review-abort]");
    const autoReviewJsonDiff = autoReviewResultModal?.querySelector("[data-auto-review-json-diff]");
    const autoReviewModelLabel = autoReviewResultModal?.querySelector("[data-auto-review-model-label]");
    const autoReviewDebugOpen = autoReviewResultModal?.querySelector("[data-auto-review-debug-open]");
    const autoReviewDebugModal = document.querySelector("[data-auto-review-debug-modal]");
    const autoReviewDebugContent = autoReviewDebugModal?.querySelector("[data-auto-review-debug-content]");
    const autoReviewDebugCloseButtons = [...document.querySelectorAll("[data-auto-review-debug-close]")];
    let activeAutoReviewMeta = null;
    let autoReviewJsonDraft = "";
    let autoReviewAbortController = null;
    let autoReviewTopicState = null;
    let autoReviewOriginalItem = null;
    let autoReviewOriginalJson = "";
    let autoReviewDebugPayload = null;
    let autoReviewRequestBody = null;
    const autoReviewRequestBodyButton = autoReviewResultModal?.querySelector("[data-auto-review-request-body]");
    const requestBodyModal = document.querySelector("[data-request-body-modal]");
    const requestBodyText = requestBodyModal?.querySelector("[data-request-body-text]");

    const isAutoReviewRunning = () => Boolean(
        autoReviewAbortController || autoReviewTopicState?.running
    );

    const setAutoReviewInteractionLock = (locked) => {
        document.body.classList.toggle("auto-review-process-running", locked);
        const sidebar = document.getElementById("sidebar");
        if (sidebar) sidebar.inert = locked;
        autoReviewResultModal?.setAttribute("aria-busy", String(locked));
        if (autoReviewResultClose) autoReviewResultClose.disabled = locked;
        if (autoReviewResultCancel) autoReviewResultCancel.disabled = locked;
    };

    const waitForTopicReviewResult = () => new Promise((resolve) => {
        window.setTimeout(resolve, 2000);
    });

    const openRequestBodyModal = (body) => {
        if (!requestBodyModal) return;
        if (requestBodyText) {
            requestBodyText.replaceChildren();
            const pre = document.createElement("pre");
            pre.className = "request-body-json-block";
            pre.textContent = typeof body === "string" ? body : JSON.stringify(body, null, 2);
            requestBodyText.appendChild(pre);
        }
        requestBodyModal.hidden = false;
    };
    const closeRequestBodyModal = () => {
        if (requestBodyModal) requestBodyModal.hidden = true;
    };
    document.querySelectorAll("[data-request-body-close]").forEach((button) => {
        button.addEventListener("click", closeRequestBodyModal);
    });
    requestBodyModal?.addEventListener("click", (event) => {
        if (event.target === requestBodyModal) closeRequestBodyModal();
    });
    autoReviewRequestBodyButton?.addEventListener("click", () => {
        if (autoReviewRequestBody) openRequestBodyModal(autoReviewRequestBody);
    });

    const setAutoReviewRunStatus = (message, running) => {
        if (autoReviewRunStatusText) autoReviewRunStatusText.textContent = message;
        if (autoReviewRunSpinner) autoReviewRunSpinner.hidden = !running;
    };

    const setAutoReviewDebug = (payload) => {
        autoReviewDebugPayload = payload || null;
        if (autoReviewDebugOpen) autoReviewDebugOpen.hidden = !autoReviewDebugPayload;
    };

    const setAutoReviewResultError = (message = "", debug = null) => {
        if (autoReviewResultError) autoReviewResultError.textContent = message;
        setAutoReviewDebug(debug);
    };

    const diffLines = (originalText, proposedText) => {
        const a = String(originalText || "").split("\n");
        const b = String(proposedText || "").split("\n");
        const n = a.length;
        const m = b.length;
        const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
        for (let i = n - 1; i >= 0; i -= 1) {
            for (let j = m - 1; j >= 0; j -= 1) {
                dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
            }
        }
        const result = [];
        let i = 0;
        let j = 0;
        while (i < n && j < m) {
            if (a[i] === b[j]) {
                result.push({ type: "same", text: b[j] });
                i += 1; j += 1;
            } else if (dp[i + 1][j] >= dp[i][j + 1]) {
                result.push({ type: "removed", text: a[i] });
                i += 1;
            } else {
                result.push({ type: "added", text: b[j] });
                j += 1;
            }
        }
        while (i < n) { result.push({ type: "removed", text: a[i] }); i += 1; }
        while (j < m) { result.push({ type: "added", text: b[j] }); j += 1; }
        return result;
    };

    const isRequestDiffLine = (text) => /^\s*"request"\s*:/.test(text || "");

    const appendDiffText = (target, text, boldRequest) => {
        const raw = String(text ?? "");
        const parts = raw.split("\\n");
        parts.forEach((part, index) => {
            if (index > 0) {
                const nl = document.createElement("span");
                nl.className = "auto-review-diff-nl";
                nl.textContent = "\\n";
                target.appendChild(nl);
                target.appendChild(document.createElement("br"));
            }
            if (!part) return;
            if (boldRequest) {
                const keyMatch = part.match(/^(\s*"request"\s*:\s*)(.*)$/);
                if (keyMatch) {
                    const key = document.createElement("strong");
                    key.className = "auto-review-diff-request";
                    key.textContent = keyMatch[1];
                    const value = document.createElement("strong");
                    value.className = "auto-review-diff-request";
                    value.textContent = keyMatch[2];
                    target.append(key, value);
                    return;
                }
                const strong = document.createElement("strong");
                strong.className = "auto-review-diff-request";
                strong.textContent = part;
                target.appendChild(strong);
                return;
            }
            target.appendChild(document.createTextNode(part));
        });
    };

    const renderAutoReviewDiff = (originalText, proposedText) => {
        if (!autoReviewJsonDiff) return;
        autoReviewJsonDiff.replaceChildren();
        const lines = diffLines(originalText, proposedText);
        let oldNo = 0;
        let newNo = 0;
        lines.forEach((line) => {
            if (line.type !== "added") oldNo += 1;
            if (line.type !== "removed") newNo += 1;
            const row = document.createElement("div");
            row.className = `auto-review-diff-line is-${line.type}`;
            const lineNo = document.createElement("span");
            lineNo.className = "auto-review-diff-lineno";
            lineNo.textContent = line.type === "removed" ? String(oldNo) : String(newNo);
            const sign = line.type === "added" ? "+" : line.type === "removed" ? "-" : " ";
            const marker = document.createElement("span");
            marker.className = "auto-review-diff-sign";
            marker.textContent = sign;
            const text = document.createElement("span");
            text.className = "auto-review-diff-text";
            appendDiffText(text, line.text, isRequestDiffLine(line.text));
            row.append(lineNo, marker, text);
            autoReviewJsonDiff.appendChild(row);
        });
    };

    const getAutoReviewProposedJson = () => {
        if (autoReviewJson && !autoReviewJson.hidden) return autoReviewJson.value;
        return autoReviewJson?.value || "";
    };

    const showAutoReviewDiffView = () => {
        if (autoReviewJson) autoReviewJson.hidden = true;
        if (autoReviewJsonDiff) autoReviewJsonDiff.hidden = false;
        autoReviewJsonActions?.setAttribute("hidden", "");
    };

    const showAutoReviewEditorView = () => {
        if (autoReviewJsonDiff) autoReviewJsonDiff.hidden = true;
        if (autoReviewJson) {
            autoReviewJson.hidden = false;
            autoReviewJson.readOnly = false;
        }
        autoReviewJsonActions?.removeAttribute("hidden");
        autoReviewJson?.focus();
    };

    const openAutoReviewResultModal = () => {
        if (!autoReviewResultModal) return;
        autoReviewResultModal.hidden = false;
    };

    const closeAutoReviewResultModal = () => {
        if (isAutoReviewRunning()) return;
        if (!autoReviewResultModal) return;
        autoReviewResultModal.hidden = true;
        activeAutoReviewMeta = null;
        autoReviewJsonDraft = "";
        autoReviewOriginalItem = null;
        autoReviewOriginalJson = "";
        autoReviewRequestBody = null;
        if (autoReviewRequestBodyButton) autoReviewRequestBodyButton.hidden = true;
        closeRequestBodyModal();
        if (autoReviewModelLabel) autoReviewModelLabel.textContent = "";
        if (autoReviewJson) {
            autoReviewJson.value = "";
            autoReviewJson.readOnly = true;
            autoReviewJson.hidden = true;
        }
        if (autoReviewJsonDiff) {
            autoReviewJsonDiff.hidden = false;
            autoReviewJsonDiff.replaceChildren();
        }
        autoReviewJsonActions?.setAttribute("hidden", "");
        setAutoReviewResultError("");
    };

    const startAutoReviewJsonEdit = () => {
        if (!autoReviewJson) return;
        autoReviewJsonDraft = autoReviewJson.value;
        showAutoReviewEditorView();
    };

    const cancelAutoReviewJsonEdit = () => {
        if (!autoReviewJson) return;
        autoReviewJson.value = autoReviewJsonDraft;
        renderAutoReviewDiff(autoReviewOriginalJson, autoReviewJson.value);
        showAutoReviewDiffView();
        setAutoReviewResultError("");
    };

    const saveAutoReviewJsonEdit = () => {
        if (!autoReviewJson) return;
        try {
            const parsed = JSON.parse(autoReviewJson.value);
            autoReviewJson.value = JSON.stringify(parsed, null, 2);
            renderAutoReviewDiff(autoReviewOriginalJson, autoReviewJson.value);
            showAutoReviewDiffView();
            setAutoReviewResultError("");
        } catch (error) {
            setAutoReviewResultError("JSON is invalid. Fix it before saving the block.");
        }
    };

    const applyAutoReviewProposal = async ({ closeModal = true } = {}) => {
        if (!activeAutoReviewMeta || !autoReviewJson) return false;
        let proposed;
        try {
            proposed = JSON.parse(autoReviewJson.value);
        } catch (error) {
            setAutoReviewResultError("JSON is invalid. Fix it before applying.");
            return false;
        }
        if (!proposed || typeof proposed !== "object" || Array.isArray(proposed)) {
            setAutoReviewResultError("Proposed JSON must be an object.");
            return false;
        }
        const status = reviewProposalChanged(autoReviewOriginalItem, proposed)
            ? REVIEW_STATUS.recommended
            : REVIEW_STATUS.passed;
        if (autoReviewApply) autoReviewApply.disabled = true;
        setAutoReviewResultError("");
        try {
            await activeAutoReviewMeta._persistReviewStatus?.(status);
            activeAutoReviewMeta._applyValues?.(proposed);
            if (closeModal) closeAutoReviewResultModal();
            return true;
        } catch (error) {
            setAutoReviewResultError(
                `Review status could not be saved: ${error.message || error}`
            );
            if (autoReviewApply) autoReviewApply.disabled = false;
            return false;
        }
    };

    const runAutoReview = async (meta, options = {}) => {
        if (!autoReviewResultModal) return;
        const reviewModel = autoReviewModel?.value || "";
        const usesSharedReservation = Object.hasOwn(options, "providerReservation");
        const providerReservation = usesSharedReservation
            ? options.providerReservation
            : processCoordinator?.acquireLocalProvider(
                reviewModel,
                "auto-review",
                true
            );
        if (processCoordinator && !providerReservation) return;
        activeAutoReviewMeta = meta;
        setAutoReviewResultError("");
        autoReviewRequestBody = null;
        if (autoReviewRequestBodyButton) autoReviewRequestBodyButton.hidden = true;
        if (autoReviewExplanation) autoReviewExplanation.textContent = "";
        if (autoReviewModelLabel) {
            autoReviewModelLabel.textContent = autoReviewModel?.value || "";
        }
        const originalItem = meta?._getCurrentItem ? meta._getCurrentItem() : {};
        autoReviewOriginalItem = JSON.parse(JSON.stringify(originalItem));
        autoReviewOriginalJson = JSON.stringify(originalItem, null, 2);
        if (autoReviewJson) {
            autoReviewJson.value = "";
            autoReviewJson.readOnly = true;
            autoReviewJson.hidden = true;
        }
        if (autoReviewJsonDiff) {
            autoReviewJsonDiff.hidden = false;
            autoReviewJsonDiff.replaceChildren();
        }
        autoReviewJsonActions?.setAttribute("hidden", "");
        if (autoReviewApply) autoReviewApply.disabled = true;
        if (autoReviewAbort) {
            autoReviewAbort.hidden = false;
            autoReviewAbort.disabled = false;
            autoReviewAbort.textContent = "Abort";
        }
        autoReviewAbortController = new AbortController();
        if (!usesSharedReservation) setAutoReviewInteractionLock(true);
        openAutoReviewResultModal();
        setAutoReviewRunStatus(options.progressMessage || "Running Auto review...", true);
        let succeeded = false;
        try {
            const item = meta?._getCurrentItem ? meta._getCurrentItem() : null;
            const context = meta?._reviewContext || {};
            const fileMeta = getAutoReviewFileMeta(context.filename || currentPreviewFilename || "");
            const result = await api.json("/run_benchmark/auto_review/run", {
                method: "POST",
                body: {
                    item,
                    filename: context.filename || currentPreviewFilename || "",
                    topic: context.topic || "",
                    category: fileMeta.category || "",
                    difficulty: fileMeta.difficulty || "",
                    use_lora:
                        autoReviewLoraControl && !autoReviewLoraControl.hidden
                            ? autoReviewUseLora?.getAttribute("aria-checked") === "true"
                            : null,
                },
                signal: autoReviewAbortController.signal,
            });
            if (autoReviewExplanation) {
                autoReviewExplanation.textContent = result.explanation || "";
            }
            const proposedItem = result && result.proposed_item;
            if (!proposedItem || typeof proposedItem !== "object" || Array.isArray(proposedItem)) {
                throw Object.assign(new Error("The review model did not return a JSON proposal."), {
                    payload: { debug: result?.debug || result || null },
                });
            }
            const proposedJson = JSON.stringify(proposedItem, null, 2);
            if (autoReviewJson) autoReviewJson.value = proposedJson;
            renderAutoReviewDiff(autoReviewOriginalJson, proposedJson);
            showAutoReviewDiffView();
            if (autoReviewModelLabel && result.model) {
                autoReviewModelLabel.textContent = result.model;
            }
            autoReviewRequestBody = result.request_body || null;
            if (autoReviewRequestBodyButton) autoReviewRequestBodyButton.hidden = !autoReviewRequestBody;
            if (options.autoApply) {
                if (autoReviewTopicState?.aborted) {
                    const abortError = new Error("Auto review aborted.");
                    abortError.name = "AbortError";
                    throw abortError;
                }
                setAutoReviewRunStatus("Applying review result...", true);
                succeeded = await applyAutoReviewProposal({ closeModal: false });
            } else {
                setAutoReviewRunStatus("Review ready. Check the proposal before applying.", false);
                if (autoReviewApply) autoReviewApply.disabled = false;
                succeeded = true;
            }
        } catch (error) {
            if (autoReviewApply) autoReviewApply.disabled = true;
            if (error?.name === "AbortError") {
                setAutoReviewRunStatus("Auto review aborted.", false);
                setAutoReviewResultError("");
            } else {
                setAutoReviewRunStatus("Auto review failed.", false);
                const debug = error?.payload?.debug || error?.debug || null;
                setAutoReviewResultError(error.message || String(error), debug);
            }
        } finally {
            autoReviewAbortController = null;
            if (!usesSharedReservation) {
                processCoordinator?.releaseLocalProvider(providerReservation);
                if (autoReviewAbort) {
                    autoReviewAbort.hidden = true;
                    autoReviewAbort.disabled = false;
                    autoReviewAbort.textContent = "Abort";
                }
                setAutoReviewInteractionLock(false);
            }
        }
        return succeeded;
    };

    const runTopicAutoReview = async (button) => {
        const metas = (Array.isArray(button?._topicReviewMetas)
            ? button._topicReviewMetas
            : []).filter(
            (meta) => meta._getReviewStatus?.() !== REVIEW_STATUS.passed
        );
        if (!metas.length || isAutoReviewRunning()) return;
        const reviewModel = autoReviewModel?.value || "";
        const providerReservation = processCoordinator?.acquireLocalProvider(
            reviewModel,
            "auto-review-topic",
            true
        );
        if (processCoordinator && !providerReservation) return;

        const topicName = button?._reviewContext?.topic || "topic";
        autoReviewTopicState = {
            aborted: false,
            running: true,
            topic: topicName,
        };
        if (autoReviewAbort) {
            autoReviewAbort.hidden = false;
            autoReviewAbort.disabled = false;
            autoReviewAbort.textContent = "Abort";
        }
        if (autoReviewApply) autoReviewApply.disabled = true;
        openAutoReviewResultModal();
        setAutoReviewInteractionLock(true);

        let completed = 0;
        let failed = 0;
        try {
            for (let index = 0; index < metas.length; index += 1) {
                if (autoReviewTopicState.aborted) break;
                const succeeded = await runAutoReview(metas[index], {
                    autoApply: true,
                    providerReservation,
                    progressMessage:
                        `Reviewing ${topicName}: ${index + 1} / ${metas.length}...`,
                });
                if (autoReviewTopicState.aborted) break;
                if (succeeded) {
                    completed += 1;
                } else {
                    failed += 1;
                }
                if (index < metas.length - 1) {
                    await waitForTopicReviewResult();
                }
            }
        } finally {
            const aborted = autoReviewTopicState.aborted;
            autoReviewTopicState.running = false;
            autoReviewAbortController = null;
            processCoordinator?.releaseLocalProvider(providerReservation);
            if (autoReviewAbort) {
                autoReviewAbort.hidden = true;
                autoReviewAbort.disabled = false;
                autoReviewAbort.textContent = "Abort";
            }
            setAutoReviewInteractionLock(false);
            if (autoReviewApply) autoReviewApply.disabled = true;
            if (aborted) {
                setAutoReviewRunStatus(
                    `Topic review aborted after ${completed} of ${metas.length} items.`,
                    false
                );
            } else {
                const failedText = failed ? ` ${failed} item(s) failed.` : "";
                setAutoReviewRunStatus(
                    `Topic review complete: ${completed} of ${metas.length} items reviewed.${failedText}`,
                    false
                );
            }
            autoReviewTopicState = null;
            if (!aborted && failed === 0) closeAutoReviewResultModal();
        }
    };

    document.addEventListener("click", (event) => {
        const topicReviewButton = event.target.closest("[data-auto-review-topic]");
        if (topicReviewButton) {
            event.preventDefault();
            event.stopPropagation();
            if (!topicReviewButton.disabled) void runTopicAutoReview(topicReviewButton);
            return;
        }

        const autoReviewButton = event.target.closest("[data-auto-review='true']");
        if (autoReviewButton) {
            event.preventDefault();
            event.stopPropagation();
            if (autoReviewButton.disabled) return;
            const meta = autoReviewButton._benchmarkMeta;
            void runAutoReview(meta);
            return;
        }

        const setupButton = event.target.closest("[data-auto-review-setup]");
        if (!setupButton) return;
        event.preventDefault();
        event.stopPropagation();
        void openAutoReviewModal(
            setupButton._benchmarkEntry || null,
            setupButton._reviewContext || {}
        );
    }, { signal: navigationListeners.signal });

    document.addEventListener("click", (event) => {
        if (!isAutoReviewRunning()) return;
        const insideDialog = Boolean(
            autoReviewResultModal
            && event.target !== autoReviewResultModal
            && autoReviewResultModal.contains(event.target)
        );
        if (insideDialog) return;
        event.preventDefault();
        event.stopImmediatePropagation();
    }, { capture: true, signal: navigationListeners.signal });
    document.addEventListener("keydown", (event) => {
        if (isAutoReviewRunning() && event.key === "Escape") {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }, { capture: true, signal: navigationListeners.signal });

    autoReviewJsonEdit?.addEventListener("click", startAutoReviewJsonEdit);
    autoReviewJsonCancel?.addEventListener("click", cancelAutoReviewJsonEdit);
    autoReviewJsonSave?.addEventListener("click", saveAutoReviewJsonEdit);
    autoReviewApply?.addEventListener("click", () => {
        void applyAutoReviewProposal();
    });
    autoReviewAbort?.addEventListener("click", () => {
        if (autoReviewAbort) {
            autoReviewAbort.disabled = true;
            autoReviewAbort.textContent = "Aborting...";
        }
        if (autoReviewTopicState) autoReviewTopicState.aborted = true;
        autoReviewAbortController?.abort();
    });
    autoReviewResultClose?.addEventListener("click", () => {
        closeAutoReviewResultModal();
    });
    autoReviewResultCancel?.addEventListener("click", () => {
        closeAutoReviewResultModal();
    });
    autoReviewResultModal?.addEventListener("click", (event) => {
        if (event.target === autoReviewResultModal && !isAutoReviewRunning()) {
            closeAutoReviewResultModal();
        }
    });

    autoReviewDebugOpen?.addEventListener("click", () => {
        if (!autoReviewDebugModal || !autoReviewDebugContent) return;
        autoReviewDebugContent.textContent = JSON.stringify(autoReviewDebugPayload || {}, null, 2);
        autoReviewDebugModal.hidden = false;
    });
    autoReviewDebugCloseButtons.forEach((button) => {
        button.addEventListener("click", () => {
            if (autoReviewDebugModal) autoReviewDebugModal.hidden = true;
        });
    });
    autoReviewDebugModal?.addEventListener("click", (event) => {
        if (event.target === autoReviewDebugModal) autoReviewDebugModal.hidden = true;
    });

    autoReviewClose?.addEventListener("click", closeAutoReviewModal);
    autoReviewCancel?.addEventListener("click", closeAutoReviewModal);
    autoReviewSave?.addEventListener("click", () => {
        void saveAutoReviewSettings();
    });
    autoReviewResetSystemPrompt?.addEventListener("click", async () => {
        setAutoReviewStatus("Resetting system prompt...");
        try {
            const result = await api.json("/run_benchmark/auto_review/settings/reset_system_prompt", {
                method: "POST",
                body: {},
            });
            if (autoReviewSystemPrompt) {
                autoReviewSystemPrompt.value = result.system_prompt || "";
            }
            syncAutoReviewResetButton(Boolean(result.system_prompt_is_saved));
            setAutoReviewStatus("System prompt reset to the external default.");
        } catch (error) {
            setAutoReviewStatus(`Reset failed: ${error.message || error}`, true);
        }
    });
    autoReviewModal?.addEventListener("click", (event) => {
        if (event.target === autoReviewModal) closeAutoReviewModal();
    });
    const autoReviewParamsModal = document.querySelector("[data-auto-review-params-modal]");
    const autoReviewParamsOpenBtn = document.querySelector("[data-auto-review-params-open]");
    const autoReviewParamsTitle = document.querySelector("[data-auto-review-params-title]");
    const autoReviewParamsLoading = document.querySelector("[data-auto-review-params-loading]");
    const autoReviewParamsContent = document.querySelector("[data-auto-review-params-content]");
    const autoReviewParamsSaveBtn = document.querySelector("[data-auto-review-params-save]");
    const autoReviewParamsResetBtn = document.querySelector("[data-auto-review-params-reset]");
    let autoReviewGenerationParams = {};

    const setAutoReviewParamsLoading = (active) => {
        if (autoReviewParamsLoading) autoReviewParamsLoading.hidden = !active;
    };
    const showAutoReviewParamsNote = (message) => {
        if (!autoReviewParamsContent) return;
        const note = document.createElement("p");
        note.className = "field-hint";
        note.textContent = message;
        autoReviewParamsContent.appendChild(note);
    };
    const isAutoReviewParamFiltered = (key, value) => {
        const name = String(key).toLowerCase();
        if (name === "samplers" || name === "stream") return true;
        if (value === null || value === undefined) return true;
        if (typeof value === "string" && value.toLowerCase() === "none") return true;
        return false;
    };
    const labelForAutoReviewParam = (key) =>
        String(key).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const createAutoReviewParamInput = (key, value) => {
        const wrapper = document.createElement("div");
        wrapper.className = "field-group more-params-field";
        const label = document.createElement("label");
        label.textContent = labelForAutoReviewParam(key);
        label.setAttribute("for", `auto-review-param-${key}`);
        wrapper.appendChild(label);
        let input;
        if (typeof value === "boolean") {
            const switchWrap = document.createElement("label");
            switchWrap.className = "more-params-switch";
            input = document.createElement("input");
            input.type = "checkbox";
            input.checked = value;
            input.className = "more-params-switch-input";
            const knob = document.createElement("span");
            knob.className = "more-params-switch-knob";
            switchWrap.append(input, knob);
            wrapper.appendChild(switchWrap);
        } else if (typeof value === "number") {
            input = document.createElement("input");
            input.type = "number";
            input.step = Number.isInteger(value) ? "1" : "0.01";
            input.value = value;
            wrapper.appendChild(input);
        } else {
            input = document.createElement("input");
            input.type = "text";
            input.value = Array.isArray(value) ? JSON.stringify(value) : (value == null ? "" : String(value));
            wrapper.appendChild(input);
        }
        input.id = `auto-review-param-${key}`;
        input.name = key;
        input.setAttribute("data-auto-review-param", key);
        return wrapper;
    };
    const renderAutoReviewParams = (params) => {
        if (!autoReviewParamsContent) return;
        autoReviewParamsContent.replaceChildren();
        const grid = document.createElement("div");
        grid.className = "more-params-grid";
        const keys = Object.keys(params || {}).filter((key) => !isAutoReviewParamFiltered(key, params[key]));
        if (!keys.length) { showAutoReviewParamsNote("No parameters available."); return; }
        keys.forEach((key) => grid.appendChild(createAutoReviewParamInput(key, params[key])));
        autoReviewParamsContent.appendChild(grid);
    };
    const collectAutoReviewParams = () => {
        const params = {};
        if (!autoReviewParamsContent) return params;
        autoReviewParamsContent.querySelectorAll("[data-auto-review-param]").forEach((input) => {
            const key = input.getAttribute("data-auto-review-param");
            if (!key) return;
            if (input.type === "checkbox") { params[key] = input.checked; return; }
            const raw = String(input.value ?? "").trim();
            if (!raw) return;
            if (input.type === "number") {
                const value = Number(raw);
                if (Number.isFinite(value)) params[key] = value;
                return;
            }
            if (raw.startsWith("[") || raw.startsWith("{")) {
                try { params[key] = JSON.parse(raw); return; } catch (_) {}
            }
            params[key] = raw;
        });
        return params;
    };
    const defaultAutoReviewParamsForNonLocal = () => ({
        temperature: 0.2, top_p: 0.9, top_k: 40, min_p: 0.05, max_tokens: 1024,
    });
    const openAutoReviewParamsModal = async () => {
        if (!autoReviewParamsModal) return;
        const modelValue = autoReviewModel?.value || "";
        const [provider, ...rest] = modelValue.split("::");
        const model = rest.join("::").trim();
        const providerName = (provider || "").trim();
        if (autoReviewParamsTitle) {
            autoReviewParamsTitle.textContent = model ? `Review generation parameters for ${model}` : "Review generation parameters";
        }
        autoReviewParamsModal.hidden = false;
        if (autoReviewParamsContent) autoReviewParamsContent.replaceChildren();
        setAutoReviewParamsLoading(true);
        try {
            const settings = await api.json("/run_benchmark/auto_review/settings");
            const saved = settings.generation_params || {};
            autoReviewGenerationParams = saved;
            const hasSaved = saved && typeof saved === "object" && Object.keys(saved).length > 0;
            if (hasSaved) {
                renderAutoReviewParams(saved);
            } else if (providerName === "llama.cpp") {
                if (!model) showAutoReviewParamsNote("Select a llama.cpp review model to load its parameters.");
                else {
                    const payload = await api.request(`/setup_models/model_params?provider=${encodeURIComponent(providerName)}&model=${encodeURIComponent(model)}`);
                    renderAutoReviewParams((payload && payload.params) || {});
                }
            } else {
                renderAutoReviewParams(defaultAutoReviewParamsForNonLocal());
            }
        } catch (error) {
            showAutoReviewParamsNote(`Failed to load parameters: ${error.message || error}`);
        } finally {
            setAutoReviewParamsLoading(false);
        }
    };
    const closeAutoReviewParamsModal = () => {
        if (autoReviewParamsModal) autoReviewParamsModal.hidden = true;
    };
    const saveAutoReviewParams = async () => {
        const params = collectAutoReviewParams();
        if (autoReviewParamsSaveBtn) autoReviewParamsSaveBtn.disabled = true;
        try {
            await api.json("/run_benchmark/auto_review/settings/save", {
                method: "POST",
                body: {
                    model: autoReviewModel?.value || "",
                    system_prompt: autoReviewSystemPrompt?.value || "",
                    generation_params: params,
                },
            });
            autoReviewGenerationParams = params;
            closeAutoReviewParamsModal();
        } catch (error) {
            window.alert(error.message || "Save failed");
        } finally {
            if (autoReviewParamsSaveBtn) autoReviewParamsSaveBtn.disabled = false;
        }
    };
    const resetAutoReviewParams = async () => {
        if (autoReviewParamsResetBtn) autoReviewParamsResetBtn.disabled = true;
        try {
            await api.json("/run_benchmark/auto_review/settings/save", {
                method: "POST",
                body: {
                    model: autoReviewModel?.value || "",
                    system_prompt: autoReviewSystemPrompt?.value || "",
                    generation_params: {},
                },
            });
            autoReviewGenerationParams = {};
            closeAutoReviewParamsModal();
        } catch (error) {
            window.alert(error.message || "Reset failed");
        } finally {
            if (autoReviewParamsResetBtn) autoReviewParamsResetBtn.disabled = false;
        }
    };
    autoReviewParamsOpenBtn?.addEventListener("click", () => { void openAutoReviewParamsModal(); });
    autoReviewParamsSaveBtn?.addEventListener("click", () => { void saveAutoReviewParams(); });
    autoReviewParamsResetBtn?.addEventListener("click", () => { void resetAutoReviewParams(); });
    document.querySelectorAll("[data-auto-review-params-close]").forEach((btn) => btn.addEventListener("click", closeAutoReviewParamsModal));
    autoReviewParamsModal?.addEventListener("click", (event) => { if (event.target === autoReviewParamsModal) closeAutoReviewParamsModal(); });

    activateTab(tabs[0]);
})();
