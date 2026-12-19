(() => {
    "use strict";

    const api = window.CairnmarkApi;
    const init = (config) => {
        const modelSelect = config.modelSelect;
        const createLoraControl = config.loraControl;
        const createUseLora = config.useLora;
        const createLoraIndicator = config.loraIndicator;
        const createToolControl = config.toolControl;
        const createToolCapability = config.toolCapability;
        const createToolScopeToggle = config.toolScopeToggle;
        const createToolScopeAccordion = config.toolScopeAccordion;
        const createToolSubserviceDropdown = config.toolSubserviceDropdown;
        const createExtrasDivider = config.extrasDivider;
        if (!modelSelect) return { selectedToolScopeKeys: () => [], refresh: async () => {}, modelSupportsTools: () => false, getUseLora: () => false };

        let createLoraSettings = [];
        let createSelectedToolKeys = new Set();
        try {
            const raw = createToolControl?.dataset?.savedToolScope || "[]";
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) createSelectedToolKeys = new Set(parsed.map((v) => String(v)));
        } catch (_error) {
            createSelectedToolKeys = new Set();
        }

        const updateCreateToolDivider = () => {
            if (!createExtrasDivider) return;
            const loraVisible = !!(createLoraControl && !createLoraControl.hidden);
            const toolVisible = !!(createToolControl && !createToolControl.hidden);
            createExtrasDivider.hidden = !(loraVisible && toolVisible);
        };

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
            if (!modelName) { updateCreateToolDivider(); return; }
            try {
                const result = await api.json(`/chat/lora_settings?model=${encodeURIComponent(modelName)}`);
                const loras = Array.isArray(result?.loras) ? result.loras : [];
                if (!loras.length) { updateCreateToolDivider(); return; }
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
        const selectedToolScope = () => (
            enabledToolDisplayEntries().flatMap((entry) => (
                entry.subservices
                    .filter((name) => subserviceIsEnabled(entry.displayName, name))
                    .map((name) => ({ service: entry.displayName, tool: name }))
            ))
        );
        const selectedToolScopeKeys = () => selectedToolScope().map((item) => `${item.service}::${item.tool}`);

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
            createToolSubserviceDropdown.style.setProperty("--chat-tool-subservice-left", `${buttonRect.left - controlRect.left}px`);
            createToolSubserviceDropdown.style.setProperty("--chat-tool-subservice-top", `${buttonRect.bottom - controlRect.top}px`);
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
            if (createToolSubserviceDropdown.contains(target) || target.closest(".chat-tool-scope-name")) return;
            closeToolSubserviceDropdown();
        });

        modelSelect?.addEventListener("change", () => {
            void refreshCreateLoraControl();
            void refreshCreateToolControl();
        });

        const refresh = async () => {
            await refreshCreateLoraControl();
            await refreshCreateToolControl();
        };

        return {
            refresh,
            selectedToolScopeKeys,
            modelSupportsTools,
            getUseLora: () => createUseLora?.getAttribute("aria-checked") === "true",
            setToolScopeSaved: (saved) => { if (createToolControl) createToolControl.dataset.toolScopeSaved = saved ? "true" : "false"; },
        };
    };

    window.CairnmarkModelQuickSetup = { init };
})();