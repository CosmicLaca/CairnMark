(() => {
    "use strict";

    const api = window.CairnmarkApi;
    const processCoordinator = window.CairnmarkBenchmarkProcess;
    const templatesEl = document.getElementById("prompt-templates");
    let templates = { system: "", user: "" };
    try {
        templates = JSON.parse(templatesEl?.textContent || "{}");
    } catch (error) {
        templates = { system: "", user: "" };
    }

    const createButton = document.querySelector("[data-create-benchmark]");
    const categorySelect = document.querySelector("[data-category-select]");
    const modelSelect = document.querySelector("#model");
    const newCategoryInput = document.querySelector("#new-category");
    const systemPromptTextarea = document.querySelector("[data-system-prompt]");
    const userPromptTextarea = document.querySelector("[data-request-response-details]");
    const desiredAnswerTypeInputs = [
        ...document.querySelectorAll("[data-desired-answer-type]"),
    ];
    const desiredKeyPointsControl = document.querySelector("[data-desired-key-points-control]");
    const desiredKeyPointsSwitch = document.querySelector("[data-desired-key-points]");
    const statusEl = document.getElementById("create-benchmark-status");
    const createLoraControl = document.querySelector("[data-create-lora-control]");
    const createUseLora = document.querySelector("[data-create-use-lora]");
    const createLoraIndicator = document.querySelector("[data-create-lora-indicator]");
    const createToolControl = document.querySelector("[data-create-tool-control]");
    const createToolCapability = document.querySelector("[data-create-tool-capability]");
    const createToolScopeToggle = document.querySelector("[data-create-tool-scope-toggle]");
    const createToolScopeAccordion = document.querySelector("[data-create-tool-scope-accordion]");
    const createToolSubserviceDropdown = document.querySelector("[data-create-tool-subservice-dropdown]");
    const createExtrasDivider = document.querySelector("[data-create-extras-divider]");
    let activeGenerationController = null;
    let statusDismissed = false;
    let topicLoadSequence = 0;
    let createLoraSettings = [];
    let createToolEntries = [];
    let createSelectedToolKeys = new Set();
    try {
        const raw = createToolControl?.dataset?.savedToolScope || "[]";
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
            createSelectedToolKeys = new Set(parsed.map((v) => String(v)));
        }
    } catch (_error) {
        createSelectedToolKeys = new Set();
    }

    const refreshCreateLoraControl = async () => {
        if (!createLoraControl) return;
        const modelSpec = String(modelSelect?.value || "").trim();
        const modelName = modelSpec.includes("::")
            ? modelSpec.split("::").slice(1).join("::")
            : modelSpec;
        createLoraSettings = [];
        createLoraControl.hidden = true;
        if (createLoraIndicator) {
            createLoraIndicator.replaceChildren();
            createLoraIndicator.removeAttribute("title");
            createLoraIndicator.removeAttribute("aria-label");
        }
        if (!modelName) return;
        try {
            const result = await api.json(`/chat/lora_settings?model=${encodeURIComponent(modelName)}`);
            const loras = Array.isArray(result?.loras) ? result.loras : [];
            if (!loras.length) return;
            createLoraSettings = loras;
            const items = loras.map((item, index) => {
                const rawName = String(item?.name || item?.path || "").trim();
                const name = rawName ? rawName.split(/[\\/]/).pop() : `LoRA ${item?.id ?? index}`;
                const scale = Number(item?.scale);
                return { name, scale: Number.isFinite(scale) ? Math.round(scale * 10) / 10 : 0 };
            });
            const tooltip = `Saved LoRA settings:\n${items.map((item) => `${item.name}: scale ${item.scale}`).join("\n")}`;
            if (createLoraIndicator) {
                createLoraIndicator.title = tooltip;
                createLoraIndicator.setAttribute("aria-label", tooltip);
                const img = document.createElement("img");
                img.src = "/static/icons/lora.svg";
                img.alt = "";
                img.setAttribute("aria-hidden", "true");
                img.draggable = false;
                createLoraIndicator.replaceChildren(img);
            }
            createLoraControl.hidden = false;
        } catch (_error) {
            createLoraSettings = [];
            createLoraControl.hidden = true;
        }
        updateCreateToolDivider();
    };

    createUseLora?.addEventListener("click", () => {
        const on = createUseLora.getAttribute("aria-checked") === "true";
        createUseLora.setAttribute("aria-checked", on ? "false" : "true");
    });

    const modelSupportsTools = () => {
        const opt = modelSelect?.selectedOptions?.[0];
        return opt?.dataset?.modelFeatureTools === "true";
    };

    let enabledMcpServiceNames = [];
    let enabledMcpSubservices = {};
    let mcpServiceAvailability = new Map();
    let managedMcpServiceNames = new Set();
    let toolSubserviceUiStates = new Map();
    let globalToolsEnabled = null;

    const subserviceDisplayName = (serviceName, toolName) => {
        const name = String(toolName || "").trim();
        const prefix = `${String(serviceName || "").trim()}__`;
        return name.startsWith(prefix) ? name.slice(prefix.length) : name;
    };
    const subserviceUiStateKey = (serviceName, subserviceName) => (
        `${serviceName}\u0000${subserviceName}`.toLocaleLowerCase()
    );
    const subserviceIsEnabled = (serviceName, subserviceName) => (
        toolSubserviceUiStates.get(subserviceUiStateKey(serviceName, subserviceName)) !== false
    );
    const selectedToolScope = () => (
        enabledToolDisplayEntries().flatMap((entry) => (
            entry.subservices
                .filter((name) => subserviceIsEnabled(entry.displayName, name))
                .map((name) => ({ service: entry.displayName, tool: name }))
        ))
    );
    const selectedToolScopeKeys = () => selectedToolScope().map((item) => `${item.service}::${item.tool}`);

    const updateCreateToolDivider = () => {
        if (!createExtrasDivider) return;
        const loraVisible = !!(createLoraControl && !createLoraControl.hidden);
        const toolVisible = !!(createToolControl && !createToolControl.hidden);
        createExtrasDivider.hidden = !(loraVisible && toolVisible);
    };

    const enabledToolDisplayEntries = () => {
        const uniqueServices = new Map();
        enabledMcpServiceNames.forEach((serviceName) => {
            const parts = String(serviceName).split("::").filter(Boolean);
            const displayName = (parts.at(-1) || "").trim();
            const key = displayName.toLocaleLowerCase();
            if (!displayName) return;
            if (!uniqueServices.has(key)) {
                uniqueServices.set(key, { displayName, subservices: new Map(), available: false, managed: false });
            }
            const entry = uniqueServices.get(key);
            const managed = managedMcpServiceNames.has(serviceName);
            entry.managed = entry.managed || managed;
            entry.available = entry.available || (managed || mcpServiceAvailability.get(serviceName) !== false);
            const subservices = Array.isArray(enabledMcpSubservices[serviceName]) ? enabledMcpSubservices[serviceName] : [];
            subservices.forEach((subserviceName) => {
                const subservice = subserviceDisplayName(displayName, subserviceName).trim();
                const subserviceKey = subservice.toLocaleLowerCase();
                if (subservice && !entry.subservices.has(subserviceKey)) {
                    entry.subservices.set(subserviceKey, subservice);
                }
            });
        });
        return [...uniqueServices.values()].map((entry) => ({
            displayName: entry.displayName,
            subservices: [...entry.subservices.values()],
            available: entry.available,
            managed: entry.managed,
        }));
    };

    const closeToolSubserviceDropdown = () => {
        if (!createToolScopeAccordion || !createToolSubserviceDropdown) return;
        createToolScopeAccordion.querySelectorAll(".chat-tool-scope-name")
            .forEach((button) => button.setAttribute("aria-expanded", "false"));
        createToolSubserviceDropdown.replaceChildren();
        createToolSubserviceDropdown.hidden = true;
    };

    const updateMainServiceLed = (button, serviceName, subservices, available = true) => {
        button.classList.toggle(
            "has-enabled-subservices",
            available && subservices.some((name) => subserviceIsEnabled(serviceName, name))
        );
    };

    const toggleToolSubservices = (button, serviceName, subservices) => {
        if (!createToolSubserviceDropdown) return;
        const opening = button.getAttribute("aria-expanded") !== "true";
        closeToolSubserviceDropdown();
        if (!opening || !subservices.length) return;
        const itemLedUpdates = [];
        let selectAllControl = null;
        const updateSelectAllControl = () => {
            if (!selectAllControl) return;
            const allEnabled = subservices.every((name) => subserviceIsEnabled(serviceName, name));
            selectAllControl.setAttribute("aria-checked", allEnabled ? "true" : "false");
        };
        if (subservices.length > 4) {
            selectAllControl = document.createElement("button");
            selectAllControl.type = "button";
            selectAllControl.className = "chat-tool-subservice-select-all";
            selectAllControl.setAttribute("role", "switch");
            selectAllControl.setAttribute("aria-label", "Select or deselect all sub-tools");
            const selectAllLabel = document.createElement("span");
            selectAllLabel.textContent = "All sub-tools";
            const selectAllSwitch = document.createElement("span");
            selectAllSwitch.className = "chat-tool-subservice-select-all-switch";
            selectAllSwitch.setAttribute("aria-hidden", "true");
            selectAllControl.append(selectAllLabel, selectAllSwitch);
            selectAllControl.addEventListener("click", () => {
                const enableAll = selectAllControl.getAttribute("aria-checked") !== "true";
                subservices.forEach((name) => {
                    toolSubserviceUiStates.set(subserviceUiStateKey(serviceName, name), enableAll);
                });
                itemLedUpdates.forEach((updateLed) => updateLed());
                updateSelectAllControl();
                updateMainServiceLed(button, serviceName, subservices);
            });
            updateSelectAllControl();
            createToolSubserviceDropdown.appendChild(selectAllControl);
        }
        subservices.forEach((name) => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "chat-tool-subservice-name";
            item.textContent = name;
            const updateLed = () => {
                const enabled = subserviceIsEnabled(serviceName, name);
                item.classList.toggle("is-enabled", enabled);
                item.setAttribute("aria-pressed", enabled ? "true" : "false");
            };
            itemLedUpdates.push(updateLed);
            updateLed();
            item.addEventListener("click", () => {
                toolSubserviceUiStates.set(
                    subserviceUiStateKey(serviceName, name),
                    !subserviceIsEnabled(serviceName, name)
                );
                updateLed();
                updateSelectAllControl();
                updateMainServiceLed(button, serviceName, subservices);
            });
            createToolSubserviceDropdown.appendChild(item);
        });
        const controlRect = (createToolControl || button).getBoundingClientRect();
        const buttonRect = button.getBoundingClientRect();
        createToolSubserviceDropdown.style.setProperty(
            "--chat-tool-subservice-left",
            `${buttonRect.left - controlRect.left}px`
        );
        createToolSubserviceDropdown.style.setProperty(
            "--chat-tool-subservice-top",
            `${buttonRect.bottom - controlRect.top}px`
        );
        button.setAttribute("aria-expanded", "true");
        createToolSubserviceDropdown.hidden = false;
    };

    const renderCreateToolScope = () => {
        if (!createToolScopeAccordion) return;
        createToolScopeAccordion.replaceChildren();
        closeToolSubserviceDropdown();
        const entries = enabledToolDisplayEntries();
        if (!entries.length) return;
        entries.forEach((entry) => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "chat-tool-scope-name";
            item.textContent = entry.displayName;
            item.title = entry.displayName;
            item.setAttribute("aria-expanded", "false");
            updateMainServiceLed(item, entry.displayName, entry.subservices, entry.available);
            item.addEventListener("click", () => {
                toggleToolSubservices(item, entry.displayName, entry.subservices);
            });
            createToolScopeAccordion.appendChild(item);
        });
    };

    const applyToolGlobalState = (payload) => {
        globalToolsEnabled = payload?.enabled === true;
        enabledMcpServiceNames = Array.isArray(payload?.enabled_services)
            ? [...new Set(payload.enabled_services.map(String).filter(Boolean))]
            : [];
        enabledMcpSubservices = (payload?.enabled_subservices && typeof payload.enabled_subservices === "object" && !Array.isArray(payload.enabled_subservices))
            ? payload.enabled_subservices : {};
        mcpServiceAvailability.clear();
        const availability = (payload?.service_availability && typeof payload.service_availability === "object" && !Array.isArray(payload.service_availability))
            ? payload.service_availability : {};
        Object.entries(availability).forEach(([serviceName, online]) => {
            mcpServiceAvailability.set(serviceName, online === true);
        });
        managedMcpServiceNames.clear();
        (Array.isArray(payload?.managed_services) ? payload.managed_services : []).forEach((serviceName) => {
            managedMcpServiceNames.add(String(serviceName));
        });
        toolSubserviceUiStates.clear();
        const saved = new Set([...createSelectedToolKeys].map(String));
        const hasSaved = createToolControl?.dataset?.toolScopeSaved === "true";
        enabledToolDisplayEntries().forEach((entry) => {
            entry.subservices.forEach((name) => {
                const key = subserviceUiStateKey(entry.displayName, name);
                const scopeKey = `${entry.displayName}::${name}`;
                toolSubserviceUiStates.set(key, hasSaved ? saved.has(scopeKey) : false);
            });
        });
        renderCreateToolScope();
    };

    const loadCreateToolEntries = async () => {
        try {
            const result = await api.json("/chat/mcp_global_state");
            applyToolGlobalState(result || {});
        } catch (_error) {
            enabledMcpServiceNames = [];
            enabledMcpSubservices = {};
            renderCreateToolScope();
        }
    };

    const refreshCreateToolControl = async () => {
        if (!createToolControl) return;
        const supported = modelSupportsTools();
        if (!supported) {
            createToolControl.hidden = true;
            if (createToolScopeToggle) createToolScopeToggle.hidden = true;
            if (createToolScopeAccordion) {
                createToolScopeAccordion.innerHTML = "";
                createToolScopeAccordion.setAttribute("aria-hidden", "true");
            }
            if (createToolScopeToggle) createToolScopeToggle.setAttribute("aria-expanded", "false");
            createToolControl.classList.remove("is-expanded");
            closeToolSubserviceDropdown();
            updateCreateToolDivider();
            return;
        }
        await loadCreateToolEntries();
        const hasTools = globalToolsEnabled === true && enabledToolDisplayEntries().length > 0;
        createToolControl.hidden = !hasTools;
        if (createToolScopeToggle) createToolScopeToggle.hidden = !hasTools;
        if (!hasTools) {
            createToolControl.classList.remove("is-expanded");
            closeToolSubserviceDropdown();
        }
        updateCreateToolDivider();
    };

    createToolCapability?.addEventListener("click", () => {
        createToolScopeToggle?.click();
    });
    createToolScopeToggle?.addEventListener("click", () => {
        if (!createToolScopeAccordion || !createToolScopeToggle || !createToolControl) return;
        const expanded = createToolScopeToggle.getAttribute("aria-expanded") === "true";
        createToolScopeToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
        createToolScopeAccordion.setAttribute("aria-hidden", expanded ? "true" : "false");
        createToolControl.classList.toggle("is-expanded", !expanded);
        if (expanded) closeToolSubserviceDropdown();
    });
    document.addEventListener("click", (event) => {
        if (!createToolSubserviceDropdown || createToolSubserviceDropdown.hidden) return;
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (createToolSubserviceDropdown.contains(target) || target.closest(".chat-tool-scope-name")) {
            return;
        }
        closeToolSubserviceDropdown();
    });

    modelSelect?.addEventListener("change", () => {
        void refreshCreateLoraControl();
        void refreshCreateToolControl();
    });

    const getSelectedDifficulty = () => {
        const checked = document.querySelector('input[name="difficulty"]:checked');
        return checked ? checked.value : "Normal";
    };

    const selectedAnswerTypes = () => desiredAnswerTypeInputs
        .filter((input) => input.checked)
        .map((input) => input.value);

    const keyPointsAllowed = () => (
        selectedAnswerTypes().includes("open")
        && desiredKeyPointsSwitch?.getAttribute("aria-checked") === "true"
    );

    const keyPointsInstruction = (allowed) => allowed
        ? "For an open answer, detailed long-form content may use and populate the `key_points` list when useful, but it is optional. Code answers should use functional `key_points`."
        : "Do not create detailed long-form open responses. For open answers, set `key_points` to an empty list. Code answers should still use functional `key_points`.";

    const syncDesiredKeyPoints = () => {
        const openSelected = selectedAnswerTypes().includes("open");
        if (desiredKeyPointsSwitch) {
            desiredKeyPointsSwitch.disabled = !openSelected;
            if (!openSelected) desiredKeyPointsSwitch.setAttribute("aria-checked", "false");
        }
        desiredKeyPointsControl?.classList.toggle("is-unavailable", !openSelected);
    };

    const syncDesiredAnswerTypes = () => {
        const selectedInputs = desiredAnswerTypeInputs.filter((input) => input.checked);
        const lastSelectionMustRemain = selectedInputs.length === 1;
        desiredAnswerTypeInputs.forEach((input) => {
            input.disabled = lastSelectionMustRemain && input.checked;
        });
        syncDesiredKeyPoints();
    };

    desiredAnswerTypeInputs.forEach((input) => {
        input.addEventListener("change", syncDesiredAnswerTypes);
    });
    desiredKeyPointsSwitch?.addEventListener("click", () => {
        if (desiredKeyPointsSwitch.disabled) return;
        const enabled = desiredKeyPointsSwitch.getAttribute("aria-checked") === "true";
        desiredKeyPointsSwitch.setAttribute("aria-checked", String(!enabled));
    });
    syncDesiredAnswerTypes();

    const getFilledTopics = () => {
        const rows = document.querySelectorAll("[data-topic-row]");
        const topics = [];
        rows.forEach((row) => {
            const nameInput = row.querySelector("[data-topic-name]");
            const pairsInput = row.querySelector("[data-topic-pairs]");
            const name = nameInput?.value?.trim() || "";
            const pairsRaw = pairsInput?.value?.trim() || "";
            if (name) {
                topics.push({ name, pairs: pairsRaw });
            }
        });
        return topics;
    };

    const validate = () => {
        const errors = [];

        let categoryName = categorySelect?.value || "";
        if (categoryName === "__new__") {
            if (!newCategoryInput?.value?.trim()) {
                errors.push("Category is required.");
            }
        } else if (!categoryName || categoryName === "") {
            errors.push("Category is required.");
        }

        if (!modelSelect || !modelSelect.value) {
            errors.push("Model is required.");
        }

        if (selectedAnswerTypes().length === 0) {
            errors.push("Select at least one desired answer type.");
        }

        const topics = getFilledTopics();
        if (topics.length === 0) {
            errors.push("At least one main topic is required.");
        }

        topics.forEach((topic) => {
            if (topic.pairs !== "") {
                const value = Number(topic.pairs);
                if (!Number.isInteger(value) || value < 1 || value > 100) {
                    errors.push(
                        `Request-response pairs for "${topic.name}" must be between 1 and 100.`
                    );
                }
            }
        });

        return { valid: errors.length === 0, errors, topics };
    };

    const resolveCategoryName = () => {
        const value = categorySelect?.value || "";
        if (value === "__new__") {
            return newCategoryInput?.value?.trim() || "";
        }
        return value;
    };

    const loadSavedTopics = async () => {
        const sequence = ++topicLoadSequence;
        const category = categorySelect?.value || "";
        if (!category || category === "__new__") {
            window.CairnmarkBenchmarkTopics?.reset();
            return;
        }
        try {
            const payload = await api.request(
                `/create_benchmark/topics?category=${encodeURIComponent(category)}`
            );
            if (
                sequence === topicLoadSequence
                && categorySelect?.value === category
            ) {
                if (payload?.saved) {
                    window.CairnmarkBenchmarkTopics?.replace(payload.topics);
                } else {
                    window.CairnmarkBenchmarkTopics?.reset();
                }
            }
        } catch (_error) {
            if (
                sequence === topicLoadSequence
                && categorySelect?.value === category
            ) {
                window.CairnmarkBenchmarkTopics?.reset();
            }
        }
    };

    const setStatus = (message, isError, isRunning, publish = true) => {
        if (publish && processCoordinator?.isActive("create")) {
            processCoordinator.update("create", { message, isError, isRunning });
        }
        if (!statusEl || statusDismissed) return;
        statusEl.hidden = false;
        statusEl.classList.toggle("is-running", !!isRunning);
        statusEl.classList.toggle("is-error", !!isError);
        statusEl.classList.add("save-confirmation");
        statusEl.classList.remove("form-errors");
        statusEl.textContent = "";
        if (isRunning) {
            const spinner = document.createElement("span");
            spinner.className = "status-spinner";
            spinner.setAttribute("aria-hidden", "true");
            statusEl.appendChild(spinner);
        } else {
            const icon = document.createElement("span");
            icon.className = isError
                ? "status-icon status-icon--error"
                : "status-icon";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = isError ? "!" : "✓";
            statusEl.appendChild(icon);
        }
        const text = document.createElement("span");
        text.className = "status-text";
        text.textContent = message;
        statusEl.appendChild(text);
        if (
            isRunning
            && (activeGenerationController || processCoordinator?.isActive("create"))
        ) {
            const abortButton = document.createElement("button");
            abortButton.className = "status-abort-button";
            abortButton.type = "button";
            abortButton.textContent = "Abort";
            abortButton.addEventListener("click", () => {
                abortButton.disabled = true;
                abortButton.textContent = "Aborting...";
                if (processCoordinator?.isActive("create")) {
                    processCoordinator.abort("create");
                } else {
                    activeGenerationController?.abort();
                }
            }, { once: true });
            statusEl.appendChild(abortButton);
        }
    };

    const abortableDelay = (milliseconds, signal) => new Promise((resolve, reject) => {
        const timeout = window.setTimeout(resolve, milliseconds);
        signal.addEventListener("abort", () => {
            window.clearTimeout(timeout);
            reject(new DOMException("Generation aborted.", "AbortError"));
        }, { once: true });
    });

    const hideStatus = () => {
        if (!statusEl) return;
        statusDismissed = true;
        statusEl.hidden = true;
        statusEl.textContent = "";
    };

    const navigationListeners = new AbortController();
    document.addEventListener("cairnmark:navigation-before", () => {
        navigationListeners.abort();
    }, { once: true });
    document.addEventListener("click", (event) => {
        if (
            !statusEl
            || statusEl.hidden
            || activeGenerationController
            || processCoordinator?.isActive("create")
            || statusEl.contains(event.target)
        ) {
            return;
        }
        hideStatus();
    }, { capture: true, signal: navigationListeners.signal });
    document.addEventListener("cairnmark:benchmark-process-change", (event) => {
        const active = event.detail?.active;
        if (active?.kind !== "create" || !active.status) return;
        statusDismissed = false;
        setStatus(
            active.status.message,
            active.status.isError,
            active.status.isRunning,
            false
        );
    }, { signal: navigationListeners.signal });

    const restoredProcess = processCoordinator?.current();
    if (restoredProcess?.kind === "create" && restoredProcess.status) {
        setStatus(
            restoredProcess.status.message,
            restoredProcess.status.isError,
            restoredProcess.status.isRunning,
            false
        );
    }
    processCoordinator?.sync();

    const disablePromptInputs = (disabled) => {
        if (systemPromptTextarea) systemPromptTextarea.disabled = disabled;
        if (userPromptTextarea) userPromptTextarea.disabled = disabled;
    };

    const resetPromptInputs = () => {
        if (systemPromptTextarea) systemPromptTextarea.value = "";
        if (userPromptTextarea) userPromptTextarea.value = "";
        disablePromptInputs(false);
    };

    const handleCreate = async () => {
        if (modelSelect?.value) {
            try {
                await api.json("/create_benchmark/model_selection", {
                    method: "POST",
                    body: { model: modelSelect.value },
                });
            } catch (error) {
                window.alert(`Model selection could not be saved: ${error}`);
            }
        }

        const { valid, errors, topics } = validate();
        if (!valid) {
            window.alert(errors.join("\n"));
            return;
        }

        const categoryName = resolveCategoryName();
        const difficulty = getSelectedDifficulty();
        const firstTopic = topics[0].name;
        const desiredAnswerTypes = selectedAnswerTypes();
        const allowKeyPoints = keyPointsAllowed();
        const selectedModel = modelSelect?.value || "";
        if (processCoordinator?.isLocalProviderBusy(selectedModel)) {
            window.alert(processCoordinator.localProviderMessage);
            return;
        }

        if (systemPromptTextarea) {
            systemPromptTextarea.value = templates.system || "";
        }
        if (userPromptTextarea) {
            let userPrompt = templates.user || "";
            userPrompt = userPrompt.replace(/\{\{category\}\}/g, categoryName);
            userPrompt = userPrompt.replace(/\{\{difficulty_level\}\}/g, difficulty);
            userPrompt = userPrompt.replace(/\{\{user_topics\}\}/g, firstTopic);
            userPrompt = userPrompt.replace(
                /\{\{desired_answer_types\}\}/g,
                desiredAnswerTypes.join(" and ")
            );
            userPrompt = userPrompt.replace(
                /\{\{desired_key_points\}\}/g,
                keyPointsInstruction(allowKeyPoints)
            );
            userPrompt = userPrompt.replace(/\{\{previous_question\}\}/g, "");
            userPromptTextarea.value = userPrompt;
        }
        disablePromptInputs(true);
        if (createButton) createButton.disabled = true;
        const generationController = new AbortController();
        if (
            processCoordinator
            && !processCoordinator.start(
                "create",
                generationController,
                null,
                selectedModel
            )
        ) {
            disablePromptInputs(false);
            processCoordinator.sync();
            return;
        }
        activeGenerationController = generationController;
        statusDismissed = false;
        const partialResult = {
            filename: "",
            logFilename: "",
            completedPairs: 0,
        };
        const progressMessage = (state) => {
            const pairs = Number.isFinite(state.pairs) ? state.pairs : 0;
            const expected = Number.isFinite(state.expected) ? state.expected : null;
            const count = expected === null ? `${pairs}` : `${pairs} / ${expected}`;
            const answerType = state.answer_type
                ? ` — answer type: ${state.answer_type}`
                : "";
            return `Model is running, please wait... ${state.topic} ${count}${answerType}`;
        };

        try {
            setStatus("Validating configuration...", false, true);
            await abortableDelay(150, generationController.signal);

            setStatus("Checking model server status...", false, true);
            await abortableDelay(150, generationController.signal);

            setStatus(
                `Model is running, please wait... Preparing the ${categoryName} benchmark`,
                false,
                true
            );

            const events = api.eventStream("/create_benchmark/generate?stream=1", {
                method: "POST",
                signal: generationController.signal,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    category: categorySelect?.value || "",
                    new_category: newCategoryInput?.value?.trim() || "",
                    difficulty: difficulty,
                    model: modelSelect?.value || "",
                    system_prompt: systemPromptTextarea?.value || "",
                    user_prompt: userPromptTextarea?.value || "",
                    user_prompt_template: templates.user || "",
                    topics: topics,
                    desired_answer_types: desiredAnswerTypes,
                    allow_key_points: allowKeyPoints,
                    use_lora: createUseLora?.getAttribute("aria-checked") === "true",
                    tool_scope: (modelSupportsTools() ? selectedToolScopeKeys() : []),
                    ...(window.CairnmarkBenchmarkSetup?.requestValues?.() || {}),
                }),
            });
            let result = null;
            let failure = "";

            for await (const message of events) {
                if (message.type === "started") {
                    partialResult.filename = message.filename || "";
                    partialResult.logFilename = message.log_filename || "";
                } else if (message.type === "processing") {
                    setStatus(progressMessage({
                        ...message,
                        pairs: Math.max(0, (message.pair || 1) - 1),
                    }), false, true);
                } else if (message.type === "progress") {
                    partialResult.completedPairs += 1;
                    setStatus(progressMessage(message), false, true);
                } else if (message.type === "retry") {
                    const attempt = message.attempt || 1;
                    const maximum = message.max_attempts || 4;
                    const pair = message.pair || 1;
                    const expected = message.expected || "?";
                    const detail = message.error || "Invalid model response.";
                    const action = attempt < maximum
                        ? " Retrying..."
                        : message.will_continue
                            ? " Discarding this candidate and continuing..."
                            : " Aborting...";
                    const answerType = message.answer_type
                        ? ` Answer type: ${message.answer_type}.`
                        : "";
                    const similarity = Number.isFinite(message.similarity_cutoff)
                        ? ` Similarity cutoff: ${message.similarity_cutoff}${
                            Number.isFinite(message.question_similarity)
                                ? `; matched similarity: ${message.question_similarity}`
                                : ""
                        }.`
                        : "";
                    setStatus(
                        `${detail}${answerType}${similarity} ${message.topic} pair ${pair} / ${expected}, failed attempt ${attempt} / ${maximum}.${action}`,
                        true,
                        attempt < maximum
                    );
                } else if (message.type === "candidate_discarded") {
                    const pair = message.pair || 1;
                    const expected = message.expected || "?";
                    const detail = message.error || "Invalid model response.";
                    setStatus(
                        `${detail} Discarded after ${message.attempts || 4} attempts. `
                        + `Generating a replacement for ${message.topic} pair ${pair} / ${expected}; `
                        + "the discarded candidate does not count toward the requested total.",
                        false,
                        true
                    );
                } else if (message.type === "similarity_fallback") {
                    const pair = message.pair || 1;
                    const expected = message.expected || "?";
                    const selectedSimilarity = Number.isFinite(
                        message.selected_similarity
                    ) ? message.selected_similarity : "?";
                    const cutoff = Number.isFinite(message.similarity_cutoff)
                        ? message.similarity_cutoff
                        : "?";
                    setStatus(
                        `Similarity remained above ${cutoff} after three attempts. `
                        + `Using the least-similar valid candidate (${selectedSimilarity}) `
                        + `for ${message.topic} pair ${pair} / ${expected} and continuing.`,
                        false,
                        true
                    );
                } else if (message.type === "result") {
                    result = message;
                } else if (message.type === "error") {
                    failure = message.error || "Request failed";
                }
            }

            if (failure) throw new Error(failure);
            if (!result) throw new Error("The model did not return a benchmark.");

            const filename = result.filename || "";
            const characters = result.characters || 0;
            setStatus(
                `Benchmark JSON is ready: ${filename} (${characters.toLocaleString()} characters generated)${result.log_filename ? `; log: ${result.log_filename}` : ""}`,
                false,
                false
            );
            resetPromptInputs();
        } catch (error) {
            if (generationController.signal.aborted || error?.name === "AbortError") {
                const saved = partialResult.completedPairs > 0
                    ? ` Saved ${partialResult.completedPairs} completed pair(s) to ${partialResult.filename}${
                        partialResult.logFilename
                            ? `; log: ${partialResult.logFilename}`
                            : ""
                    }.`
                    : "";
                setStatus(`Generation aborted.${saved}`, true, false);
                disablePromptInputs(false);
                return;
            }
            const message = error && error.message
                ? error.message
                : `Request failed: ${error}`;
            const saved = partialResult.completedPairs > 0
                ? ` ${partialResult.completedPairs} completed pair(s) remain saved in ${partialResult.filename}.`
                : "";
            setStatus(`${message}${saved}`, true, false);
            window.alert(message);
            disablePromptInputs(false);
        } finally {
            if (activeGenerationController === generationController) {
                activeGenerationController = null;
            }
            processCoordinator?.finish("create");
            if (createButton && !processCoordinator?.isActive()) {
                createButton.disabled = false;
            }
            processCoordinator?.sync();
        }
    };

    if (createButton) {
        createButton.addEventListener("click", handleCreate);
    }
    categorySelect?.addEventListener("change", loadSavedTopics);
    loadSavedTopics();
    void refreshCreateLoraControl();
    void refreshCreateToolControl();
})();
