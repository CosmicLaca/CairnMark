(() => {
    "use strict";

    const MAX_TABS = 10;
    const EMPTY_STATE_HTML =
        '<div class="chat-empty-state" data-chat-empty>' +
        '<span class="chat-empty-mark" aria-hidden="true">◇</span>' +
        "<strong>Conversation ready</strong>" +
        "<p>Choose an active model in the setup panel, then write the first message below.</p>" +
        "</div>";

    const init = () => {
        const root = document.querySelector("[data-chat-tabs]");
        if (!root) return;
        const bar = root.querySelector("[data-chat-tab-bar]");
        const panels = root.querySelector("[data-chat-tab-panels]");
        const addButton = root.querySelector("[data-chat-tab-add]");
        if (!bar || !panels || !addButton) return;

        let tabIdCounter = 0;
        let labelCounter = panels.querySelectorAll("[data-chat-tab-panel]").length || 1;

        const tabs = () => Array.from(bar.querySelectorAll("[data-chat-tab]"));
        const activeTab = () => tabs().find((item) => item.classList.contains("is-active")) || null;
        const tabPanels = () => Array.from(panels.querySelectorAll("[data-chat-tab-panel]"));

        const activeHistory = () => {
            const panel = tabPanels().find((item) => item.classList.contains("is-active"));
            return panel ? panel.querySelector(".chat-history") : null;
        };

        const notifyActiveHistory = () => {
            if (typeof window.setActiveChatHistory === "function") {
                window.setActiveChatHistory(activeHistory());
            }
        };

        const persistActiveTab = (uuid) => {
            if (!uuid) return;
            fetch("/chat/tabs/activate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tab_uuid: uuid }),
            }).catch(() => {});
        };

        const activate = (tab, persist = true) => {
            const id = tab.dataset.chatTabIndex;
            if (persist) persistActiveTab(id);
            tabs().forEach((item) => {
                const active = item === tab;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-selected", active ? "true" : "false");
            });
            tabPanels().forEach((panel) => {
                panel.classList.toggle("is-active", panel.dataset.chatTabIndex === id);
            });
            const visibleHistory = activeHistory();
            if (visibleHistory) {
                visibleHistory.scrollTop = visibleHistory.scrollHeight;
            }
            notifyActiveHistory();
            if (typeof window.setActiveChatTokenState === "function") {
                window.setActiveChatTokenState(id);
            }
            if (typeof window.setActiveChatAttachments === "function") {
                window.setActiveChatAttachments(id);
            }
            if (typeof window.reapplyChatSearch === "function") {
                window.reapplyChatSearch();
            }
            window.dispatchEvent(new CustomEvent("cairnmark:tab-setup-changed", { detail: { tabId: id } }));
        };

        window.getActiveTabUuid = () => {
            const tab = tabs().find((item) => item.classList.contains("is-active"));
            return tab ? tab.dataset.chatTabIndex : "";
        };

        window.getActiveTabLabel = () => {
            const tab = tabs().find((item) => item.classList.contains("is-active"));
            return tab?.querySelector(".chat-tab-label")?.textContent || "";
        };

        window.setActiveTabLabel = (text) => {
            const tab = tabs().find((item) => item.classList.contains("is-active"));
            const label = tab ? tab.querySelector(".chat-tab-label") : null;
            if (!label || !text) return;
            label.textContent = String(text);
            fetch("/chat/tabs/rename", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tab_uuid: tab.dataset.chatTabIndex,
                    name: label.textContent,
                }),
            }).catch(() => {});
        };

        window.resetActiveTabLabel = () => {
            const list = tabs();
            const tab = list.find((item) => item.classList.contains("is-active"));
            const label = tab ? tab.querySelector(".chat-tab-label") : null;
            if (label) {
                label.textContent = "Chat " + (list.indexOf(tab) + 1);
            }
        };

        bar.addEventListener("dblclick", (event) => {
            const tab = event.target.closest("[data-chat-tab]");
            if (!tab) return;
            const label = tab.querySelector(".chat-tab-label");
            if (!label || tab.querySelector(".chat-tab-rename-input")) return;
            const input = document.createElement("input");
            input.type = "text";
            input.className = "chat-tab-rename-input";
            input.value = label.textContent || "";
            label.style.display = "none";
            tab.insertBefore(input, label);
            input.focus();
            input.select();

            let finished = false;
            const finish = (save) => {
                if (finished) return;
                finished = true;
                if (save) {
                    const value = input.value.trim();
                    if (value) {
                        label.textContent = value;
                        fetch("/chat/tabs/rename", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                tab_uuid: tab.dataset.chatTabIndex,
                                name: value,
                            }),
                        }).catch(() => {});
                    }
                }
                input.remove();
                label.style.display = "";
            };

            input.addEventListener("keydown", (event) => {
                event.stopPropagation();
                if (event.key === "Enter") {
                    event.preventDefault();
                    finish(true);
                } else if (event.key === "Escape") {
                    event.preventDefault();
                    finish(false);
                }
            });
            input.addEventListener("blur", () => finish(true));
        });

        const countsTooltip = document.createElement("div");
        countsTooltip.className = "chat-tab-counts-tooltip";
        countsTooltip.hidden = true;
        document.body.appendChild(countsTooltip);
        const countsCache = new Map();
        let countsHoverUuid = "";

        const hideCountsTooltip = () => {
            countsHoverUuid = "";
            countsTooltip.hidden = true;
            countsTooltip.dataset.forUuid = "";
        };

        const positionCountsTooltip = (tab) => {
            const rect = tab.getBoundingClientRect();
            const left = Math.round(rect.left + (rect.width / 2));
            const top = Math.round(rect.bottom + 8);
            countsTooltip.style.left = `${left}px`;
            countsTooltip.style.top = `${top}px`;
        };

        const showCountsTooltip = async (tab) => {
            const uuid = String(tab?.dataset?.chatTabIndex || "").trim();
            if (!uuid) return;
            countsHoverUuid = uuid;
            countsTooltip.dataset.forUuid = uuid;
            positionCountsTooltip(tab);
            countsTooltip.textContent = "Requests: … | Responses: …";
            countsTooltip.hidden = false;

            const cached = countsCache.get(uuid);
            const now = Date.now();
            if (cached && (now - cached.at) < 5000) {
                if (countsHoverUuid !== uuid) return;
                countsTooltip.textContent = `Requests: ${cached.requests} | Responses: ${cached.responses}`;
                return;
            }

            try {
                const response = await fetch(`/chat/tab_counts?tab_uuid=${encodeURIComponent(uuid)}`, {
                    headers: { "Accept": "application/json" },
                });
                const payload = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(payload.error || "Count failed");
                }
                const data = {
                    at: Date.now(),
                    requests: Number(payload.requests || 0),
                    responses: Number(payload.responses || 0),
                };
                countsCache.set(uuid, data);
                if (countsHoverUuid !== uuid) return;
                countsTooltip.textContent = `Requests: ${data.requests} | Responses: ${data.responses}`;
            } catch (_error) {
                if (countsHoverUuid !== uuid) return;
                countsTooltip.textContent = "Requests/responses: unavailable";
            }
        };

        bar.addEventListener("pointerover", (event) => {
            const tab = event.target.closest("[data-chat-tab]");
            if (!tab || !bar.contains(tab)) return;
            if (tab.querySelector(".chat-tab-rename-input")) {
                hideCountsTooltip();
                return;
            }
            const uuid = String(tab.dataset.chatTabIndex || "");
            if (countsHoverUuid === uuid && !countsTooltip.hidden) return;
            void showCountsTooltip(tab);
        });
        bar.addEventListener("pointerleave", hideCountsTooltip);
        bar.addEventListener("pointerdown", hideCountsTooltip);
        bar.addEventListener("focusin", (event) => {
            const tab = event.target.closest("[data-chat-tab]");
            if (tab) void showCountsTooltip(tab);
        });
        bar.addEventListener("focusout", (event) => {
            const tab = event.target.closest("[data-chat-tab]");
            if (tab) hideCountsTooltip();
        });

        const updateAddVisibility = () => {
            addButton.hidden = tabs().length >= MAX_TABS;
        };

                const createTab = (options = {}) => {
            const opts = (options && typeof options === "object" && !options.type) ? options : {};
            if (tabs().length >= MAX_TABS) return null;
            labelCounter += 1;
            const tabId = String(opts.tabId || (
                window.crypto && typeof window.crypto.randomUUID === "function"
                    ? window.crypto.randomUUID()
                    : String(++tabIdCounter + 1000)
            ));
            const label = String(opts.label || ("Chat " + labelCounter));

            const tab = document.createElement("div");
            tab.className = "chat-tab";
            tab.dataset.chatTab = "";
            tab.dataset.chatTabIndex = tabId;
            tab.setAttribute("role", "tab");
            tab.tabIndex = 0;
            tab.innerHTML =
                '<button type="button" class="chat-tab-settings" data-chat-tab-settings aria-label="Tab settings" title="Tab settings">⚙</button>' +
                '<span class="chat-tab-label"></span>' +
                '<button type="button" class="chat-tab-close" data-chat-tab-close aria-label="Close tab">×</button>';
            tab.querySelector(".chat-tab-label").textContent = label;
            bar.insertBefore(tab, addButton);

            const panel = document.createElement("div");
            panel.className = "chat-tab-panel";
            panel.dataset.chatTabPanel = "";
            panel.dataset.chatTabIndex = tabId;

            const history = document.createElement("div");
            history.className = "chat-history";
            history.innerHTML = EMPTY_STATE_HTML;
            panel.appendChild(history);
            panels.appendChild(panel);

            updateAddVisibility();
            if (opts.activate !== false) {
                activate(tab);
            }
            return { tab, panel, history, tabId };
        };

        window.createChatTabElement = (options = {}) => createTab(options);

        bar.addEventListener("click", (event) => {
            const settingsButton = event.target.closest("[data-chat-tab-settings]");
            if (settingsButton) {
                event.stopPropagation();
                const tab = settingsButton.closest("[data-chat-tab]");
                if (tab && typeof openTabSettings === "function") openTabSettings(tab);
                return;
            }
            const closeButton = event.target.closest("[data-chat-tab-close]");
            if (closeButton) {
                event.stopPropagation();
                const tab = closeButton.closest("[data-chat-tab]");
                if (!tab || tab.dataset.chatTabIndex === "0") return;
                const panel = panels.querySelector(
                    '[data-chat-tab-panel][data-chat-tab-index="' + tab.dataset.chatTabIndex + '"]'
                );
                const wasActive = tab.classList.contains("is-active");
                const tabUuid = tab.dataset.chatTabIndex;
                tab.remove();
                if (panel) panel.remove();
                fetch("/chat/tabs/delete", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ tab_uuid: tabUuid }),
                }).catch(() => {});
                if (wasActive) {
                    const remaining = tabs();
                    if (remaining.length) {
                        activate(remaining[Math.min(remaining.length - 1, 0)]);
                    }
                }
                updateAddVisibility();
                return;
            }
            const tab = event.target.closest("[data-chat-tab]");
            if (tab) activate(tab);
        });

        bar.addEventListener("keydown", (event) => {
            const tab = event.target.closest("[data-chat-tab]");
            if (!tab) return;
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                activate(tab);
            }
        });
        const settingsModal = document.querySelector("[data-chat-tab-settings-modal]");
        const settingsName = settingsModal?.querySelector("[data-tab-settings-name]");
        const settingsCloseButtons = settingsModal?.querySelectorAll("[data-chat-tab-settings-close]") || [];
        const settingsSave = settingsModal?.querySelector("[data-tab-settings-save]");
        const settingsEnabled = settingsModal?.querySelector("[data-tab-settings-enabled]");
        const tabSettingsState = new Map();

        const getSystemSetup = () => ({
            model: document.querySelector("[data-chat-model]")?.value || "",
            systemPrompt: document.querySelector("[data-chat-system-prompt]")?.value || "",
            temperature: document.querySelector("[data-chat-temperature]")?.value || "",
            top_p: document.querySelector("[data-chat-top-p]")?.value || "",
            top_k: document.querySelector("[data-chat-top-k]")?.value || "",
            min_p: document.querySelector("[data-chat-min-p]")?.value || "",
            seed: document.querySelector("[data-chat-seed]")?.value || "",
            history_limit: document.querySelector("[data-chat-history-limit]")?.value || "",
            seed_random: document.querySelector("[data-chat-seed-switch]")?.getAttribute("aria-checked") === "true",
            history_all: document.querySelector("[data-chat-history-switch]")?.getAttribute("aria-checked") === "true",
            weighted_history: document.querySelector("[data-chat-weighted-history]")?.getAttribute("aria-checked") === "true",
        });

        const applySetupToModal = (setup) => {
            const setVal = (sel, val) => { const el = settingsModal?.querySelector(sel); if (el) el.value = val ?? ""; };
            setVal("[data-tab-chat-model]", setup.model);
            setVal("[data-tab-chat-system-prompt]", setup.systemPrompt);
            setVal("[data-tab-chat-temperature]", setup.temperature);
            setVal("[data-tab-chat-top-p]", setup.top_p);
            setVal("[data-tab-chat-top-k]", setup.top_k);
            setVal("[data-tab-chat-min-p]", setup.min_p);
            setVal("[data-tab-chat-seed]", setup.seed);
            setVal("[data-tab-chat-history-limit]", setup.history_limit);
            settingsModal?.querySelector("[data-tab-chat-seed-switch]")?.setAttribute("aria-checked", setup.seed_random ? "true" : "false");
            settingsModal?.querySelector("[data-tab-chat-history-switch]")?.setAttribute("aria-checked", setup.history_all ? "true" : "false");
            settingsModal?.querySelector("[data-tab-chat-weighted-history]")?.setAttribute("aria-checked", setup.weighted_history ? "true" : "false");
        };

        const readModalSetup = () => ({
            model: settingsModal?.querySelector("[data-tab-chat-model]")?.value || "",
            systemPrompt: settingsModal?.querySelector("[data-tab-chat-system-prompt]")?.value || "",
            temperature: settingsModal?.querySelector("[data-tab-chat-temperature]")?.value || "",
            top_p: settingsModal?.querySelector("[data-tab-chat-top-p]")?.value || "",
            top_k: settingsModal?.querySelector("[data-tab-chat-top-k]")?.value || "",
            min_p: settingsModal?.querySelector("[data-tab-chat-min-p]")?.value || "",
            seed: settingsModal?.querySelector("[data-tab-chat-seed]")?.value || "",
            history_limit: settingsModal?.querySelector("[data-tab-chat-history-limit]")?.value || "",
            seed_random: settingsModal?.querySelector("[data-tab-chat-seed-switch]")?.getAttribute("aria-checked") === "true",
            history_all: settingsModal?.querySelector("[data-tab-chat-history-switch]")?.getAttribute("aria-checked") === "true",
            weighted_history: settingsModal?.querySelector("[data-tab-chat-weighted-history]")?.getAttribute("aria-checked") === "true",
        });

        const setGearState = (tab, enabled) => {
            const gear = tab?.querySelector("[data-chat-tab-settings]");
            if (!gear) return;
            gear.classList.toggle("is-enabled", !!enabled);
            gear.classList.toggle("is-disabled", !enabled);
            if (tab) tab.dataset.tabSetupEnabled = enabled ? "1" : "0";
        };

        const syncTabDataset = (tab, state) => {
            if (!tab) return;
            tab.dataset.tabSetupEnabled = state?.enabled ? "1" : "0";
            const setup = state?.setup || {};
            const limit = setup.history_limit ?? setup.historyLimit ?? state?.history_limit ?? state?.historyLimit;
            const allPrev = setup.history_all ?? setup.historyAll ?? state?.history_all ?? state?.historyAll;
            const weighted = setup.weighted_history ?? setup.weightedHistory ?? false;
            if (state?.enabled) {
                if (limit !== undefined && limit !== null && String(limit) !== "") {
                    tab.dataset.tabHistoryLimit = String(limit);
                } else {
                    delete tab.dataset.tabHistoryLimit;
                }
                tab.dataset.tabHistoryAll = allPrev ? "1" : "0";
                tab.dataset.tabWeightedHistory = weighted ? "1" : "0";
            } else {
                delete tab.dataset.tabHistoryLimit;
                delete tab.dataset.tabHistoryAll;
                delete tab.dataset.tabWeightedHistory;
            }
        };

        let openTabSettings = async (tab) => {
            if (!settingsModal || !tab) return;
            const tabId = tab.dataset.chatTabIndex || "";
            const label = tab.querySelector(".chat-tab-label")?.textContent?.trim() || "Chat";
            if (settingsName) settingsName.textContent = label;
            settingsModal.dataset.tabId = tabId;

            let state = tabSettingsState.get(tabId);
            if (!state) {
                try {
                    const result = await fetch(`/chat/tab_setup?tab_uuid=${encodeURIComponent(tabId)}`).then((r) => r.json());
                    if (result && typeof result === "object" && result.settings && Object.keys(result.settings).length > 0) {
                        state = { enabled: !!result.enabled, ...result.settings };
                        if (!state.setup) state.setup = result.settings.setup || getSystemSetup();
                    } else {
                        state = { enabled: false, setup: getSystemSetup(), loras: [], moreParams: {}, moreParamsUnset: false };
                    }
                } catch (_error) {
                    state = { enabled: false, setup: getSystemSetup(), loras: [], moreParams: {}, moreParamsUnset: false };
                }
                tabSettingsState.set(tabId, state);
            }

            settingsEnabled?.setAttribute("aria-checked", state.enabled ? "true" : "false");
            applySetupToModal(state.setup || getSystemSetup());
            setGearState(tab, !!state.enabled);
            syncTabDataset(tab, state);
            settingsModal.hidden = false;
        };

        const closeTabSettings = () => {
            if (!settingsModal) return;
            settingsModal.hidden = true;
            delete settingsModal.dataset.tabId;
        };

        settingsCloseButtons.forEach((btn) => btn.addEventListener("click", closeTabSettings));
        settingsModal?.addEventListener("click", (event) => {
            if (event.target === settingsModal) closeTabSettings();
        });
        settingsEnabled?.addEventListener("click", () => {
            const on = settingsEnabled.getAttribute("aria-checked") === "true";
            settingsEnabled.setAttribute("aria-checked", on ? "false" : "true");
        });
        settingsModal?.querySelector("[data-tab-chat-seed-switch]")?.addEventListener("click", (event) => {
            const btn = event.currentTarget;
            const on = btn.getAttribute("aria-checked") === "true";
            btn.setAttribute("aria-checked", on ? "false" : "true");
        });
        settingsModal?.querySelector("[data-tab-chat-history-switch]")?.addEventListener("click", (event) => {
            const btn = event.currentTarget;
            const on = btn.getAttribute("aria-checked") === "true";
            btn.setAttribute("aria-checked", on ? "false" : "true");
        });
        settingsModal?.querySelector("[data-tab-chat-weighted-history]")?.addEventListener("click", (event) => {
            const btn = event.currentTarget;
            const on = btn.getAttribute("aria-checked") === "true";
            btn.setAttribute("aria-checked", on ? "false" : "true");
        });
        const currentTabId = () => settingsModal?.dataset?.tabId || "";
        const getTabState = () => {
            const id = currentTabId();
            const state = tabSettingsState.get(id) || { enabled: false, setup: getSystemSetup(), loras: [], moreParams: {} };
            if (!state.setup) state.setup = getSystemSetup();
            if (!Array.isArray(state.loras)) state.loras = [];
            if (!state.moreParams || typeof state.moreParams !== "object") state.moreParams = {};
            tabSettingsState.set(id, state);
            return state;
        };
        const tabLoraIndicator = settingsModal?.querySelector("[data-tab-lora-saved-indicator]");
        const tabLoraModal = document.querySelector("[data-tab-lora-modal]");
        const tabLoraList = tabLoraModal?.querySelector("[data-tab-lora-list]");
        const tabLoraStatus = tabLoraModal?.querySelector("[data-tab-lora-status]");
        const tabLoraModelName = tabLoraModal?.querySelector("[data-tab-lora-model-name]");

        const modelNameFromSpec = (spec) => {
            const v = String(spec || "").trim();
            return v.includes("::") ? v.split("::").slice(1).join("::") : v;
        };

        const renderTabLoraIndicator = (loras) => {
            if (!tabLoraIndicator) return;
            tabLoraIndicator.replaceChildren();
            const items = Array.isArray(loras) ? loras : [];
            tabLoraIndicator.hidden = items.length === 0;
            if (tabLoraIndicator.hidden) {
                tabLoraIndicator.removeAttribute("title");
                tabLoraIndicator.removeAttribute("data-tooltip");
                tabLoraIndicator.removeAttribute("aria-label");
                return;
            }
            const tooltip = `Saved LoRA settings:
${items.map((item, index) => {
                const rawName = String(item?.name || item?.path || "").trim();
                const name = rawName ? rawName.split(/[\/]/).pop() : `LoRA ${item?.id ?? index}`;
                const scale = Number(item?.scale);
                return `${name}: ${item?.enabled ? "on" : "off"}, scale ${Number.isFinite(scale) ? Math.round(scale * 10) / 10 : 0}`;
            }).join("\n")}`;
            tabLoraIndicator.title = tooltip;
            tabLoraIndicator.setAttribute("aria-label", tooltip);
            tabLoraIndicator.dataset.tooltip = tooltip;
            const img = document.createElement("img");
            img.src = "/static/icons/lora.svg";
            img.alt = "";
            img.setAttribute("aria-hidden", "true");
            img.draggable = false;
            tabLoraIndicator.appendChild(img);
        };

        const loadTabLoraSettings = async () => {
            const model = settingsModal?.querySelector("[data-tab-chat-model]")?.value || "";
            const modelName = modelNameFromSpec(model);
            const state = getTabState();
            if (!modelName) { state.loras = []; renderTabLoraIndicator([]); return []; }
            try {
                const result = await fetch(`/chat/lora_settings?model=${encodeURIComponent(modelName)}`).then(r => r.json());
                const dbLoras = Array.isArray(result?.loras) ? result.loras : [];
                const local = Array.isArray(state.loras) ? state.loras : [];
                const byKey = new Map();
                local.forEach((item, localIndex) => {
                    const name = String(item?.name ?? "").trim();
                    const id = String(item?.id ?? localIndex);
                    if (name) byKey.set(`name:${name}`, item);
                    byKey.set(`id:${id}`, item);
                });
                state.loras = dbLoras.map((item, index) => {
                    const name = String(item?.name ?? "").trim();
                    const id = String(item?.id ?? index);
                    const override = (name && byKey.get(`name:${name}`)) || byKey.get(`id:${id}`);
                    return {
                        id: item?.id ?? index,
                        name: item?.name || item?.path || `LoRA ${item?.id ?? index}`,
                        scale: override ? Number(override.scale) : Number(item?.scale ?? 0),
                        enabled: override ? !!override.enabled : !!item?.enabled,
                    };
                });
                renderTabLoraIndicator(state.loras);
                return state.loras;
            } catch (_error) {
                renderTabLoraIndicator([]);
                return [];
            }
        };

        const openTabLoraModal = async () => {
            if (!tabLoraModal) return;
            const model = settingsModal?.querySelector("[data-tab-chat-model]")?.value || "";
            const modelName = modelNameFromSpec(model);
            if (tabLoraModelName) tabLoraModelName.textContent = modelName || "model";
            if (tabLoraStatus) tabLoraStatus.textContent = "";
            if (tabLoraList) tabLoraList.replaceChildren();
            const loras = await loadTabLoraSettings();
            if (!loras.length) {
                if (tabLoraStatus) tabLoraStatus.textContent = "No saved LoRA settings found for this model.";
            }
            (loras || []).forEach((item, index) => {
                const row = document.createElement("div");
                row.className = "chat-lora-row";
                const scale = Number(item.scale || 0);
                row.innerHTML = `
                  <div class="chat-lora-row-main">
                    <button type="button" class="chat-save-original-switch chat-search-switch" data-tab-lora-enabled role="switch" aria-checked="${item.enabled ? "true" : "false"}" aria-label="Enable LoRA">
                      <span class="chat-save-original-track" aria-hidden="true"><span class="chat-save-original-knob"></span></span>
                    </button>
                    <span class="chat-lora-name"></span>
                  </div>
                  <label class="chat-lora-scale-field">
                    <span class="chat-lora-scale-label">scale</span>
                    <input type="number" class="chat-lora-scale-input" data-tab-lora-scale min="0" max="10" step="0.1" value="${Number.isFinite(scale) ? scale : 0}">
                  </label>`;
                row.querySelector(".chat-lora-name").textContent = item.name || `LoRA ${index}`;
                row.dataset.loraId = String(item.id ?? index);
                row.dataset.loraName = String(item.name || "");
                const sw = row.querySelector("[data-tab-lora-enabled]");
                sw?.addEventListener("click", () => {
                    const on = sw.getAttribute("aria-checked") === "true";
                    sw.setAttribute("aria-checked", on ? "false" : "true");
                });
                tabLoraList?.appendChild(row);
            });
            tabLoraModal.hidden = false;
        };

        const closeTabLoraModal = () => { if (tabLoraModal) tabLoraModal.hidden = true; };
        tabLoraModal?.querySelectorAll("[data-tab-lora-close]").forEach((btn) => btn.addEventListener("click", closeTabLoraModal));
        tabLoraModal?.addEventListener("click", (event) => { if (event.target === tabLoraModal) closeTabLoraModal(); });
        settingsModal?.querySelector("[data-tab-lora-setup]")?.addEventListener("click", () => { void openTabLoraModal(); });
        tabLoraModal?.querySelector("[data-tab-lora-save]")?.addEventListener("click", async () => {
            const state = getTabState();
            state.loras = [...(tabLoraList?.querySelectorAll(".chat-lora-row") || [])].map((row) => ({
                id: Number(row.dataset.loraId),
                name: row.dataset.loraName || "",
                enabled: row.querySelector("[data-tab-lora-enabled]")?.getAttribute("aria-checked") === "true",
                scale: Number(row.querySelector("[data-tab-lora-scale]")?.value || 0),
            }));
            tabSettingsState.set(currentTabId(), state);
            renderTabLoraIndicator(state.loras);
            await persistTabSetup(currentTabId());
            closeTabLoraModal();
        });
        settingsModal?.querySelector("[data-tab-chat-model]")?.addEventListener("change", () => { void loadTabLoraSettings(); void refreshTabMoreParamsAvailability(); });
        const tabSavedSp = settingsModal?.querySelector("[data-tab-saved-sp]");
        const tabSpTextarea = settingsModal?.querySelector("[data-tab-chat-system-prompt]");
        const tabSaveSpModal = document.querySelector("[data-tab-save-sp-modal]");
        const tabSaveSpName = tabSaveSpModal?.querySelector("[data-tab-save-sp-name]");
        const tabLocalPrompts = new Map();

        const getTabPrompts = () => {
            const id = currentTabId();
            if (!tabLocalPrompts.has(id)) tabLocalPrompts.set(id, []);
            return tabLocalPrompts.get(id);
        };
        const refreshTabPromptSelect = () => {
            if (!tabSavedSp) return;
            const keep = tabSavedSp.value;
            tabSavedSp.innerHTML = '<option value="">— select —</option>';
            getTabPrompts().forEach((item) => {
                const opt = document.createElement("option");
                opt.value = item.name;
                opt.textContent = item.name;
                tabSavedSp.appendChild(opt);
            });
            tabSavedSp.value = keep;
        };
        tabSavedSp?.addEventListener("change", () => {
            const name = tabSavedSp.value;
            const found = getTabPrompts().find((item) => item.name === name);
            if (found && tabSpTextarea) tabSpTextarea.value = found.text;
        });
        settingsModal?.querySelector("[data-tab-save-sp-open]")?.addEventListener("click", () => {
            if (tabSaveSpName) tabSaveSpName.value = "";
            if (tabSaveSpModal) tabSaveSpModal.hidden = false;
        });
        tabSaveSpModal?.querySelectorAll("[data-tab-save-sp-close]").forEach((btn) => btn.addEventListener("click", () => { if (tabSaveSpModal) tabSaveSpModal.hidden = true; }));
        tabSaveSpModal?.addEventListener("click", (event) => { if (event.target === tabSaveSpModal) tabSaveSpModal.hidden = true; });
        tabSaveSpModal?.querySelector("[data-tab-save-sp-confirm]")?.addEventListener("click", () => {
            const name = String(tabSaveSpName?.value || "").trim();
            const text = String(tabSpTextarea?.value || "");
            if (!name) return;
            const list = getTabPrompts();
            const existing = list.find((item) => item.name === name);
            if (existing) existing.text = text; else list.push({ name, text });
            refreshTabPromptSelect();
            if (tabSavedSp) tabSavedSp.value = name;
            if (tabSaveSpModal) tabSaveSpModal.hidden = true;
        });
        settingsModal?.querySelector("[data-tab-delete-sp]")?.addEventListener("click", () => {
            const name = tabSavedSp?.value || "";
            if (!name) return;
            const list = getTabPrompts();
            const idx = list.findIndex((item) => item.name === name);
            if (idx >= 0) list.splice(idx, 1);
            refreshTabPromptSelect();
            if (tabSavedSp) tabSavedSp.value = "";
        });
        const tabMoreParamsModal = document.querySelector("[data-tab-more-params-modal]");
        const tabMoreParamsList = tabMoreParamsModal?.querySelector("[data-tab-more-params-list]");
        const tabMoreParamsStatus = tabMoreParamsModal?.querySelector("[data-tab-more-params-status]");
        const tabMoreParamsButton = settingsModal?.querySelector("[data-tab-more-params]");
        const tabMoreParamsState = settingsModal?.querySelector("[data-tab-more-params-state]");
        const tabMoreParamsLed = settingsModal?.querySelector("[data-tab-more-params-led]");
        let tabMoreParamsAvailable = false;

        const setTabMoreParamsButtonState = (available, label, tooltip) => {
            if (tabMoreParamsButton) tabMoreParamsButton.disabled = !available;
            if (tabMoreParamsLed) {
                tabMoreParamsLed.classList.toggle("more-params-cache-state--green", !!available);
                tabMoreParamsLed.classList.toggle("more-params-cache-state--red", !available);
                const tip = tooltip || (available
                    ? "Saved model parameters available."
                    : "No saved model parameters. Load them from Chat setup first.");
                tabMoreParamsLed.setAttribute("aria-label", tip);
                const tooltipEl = tabMoreParamsLed.querySelector("[data-tab-more-params-led-tooltip]");
                if (tooltipEl) tooltipEl.textContent = tip;
            }
            if (tabMoreParamsState) {
                tabMoreParamsState.hidden = !label;
                tabMoreParamsState.textContent = label || "";
            }
        };

        const fetchSavedModelParams = async () => {
            const modelSpec = settingsModal?.querySelector("[data-tab-chat-model]")?.value || "";
            const provider = modelSpec.includes("::") ? modelSpec.split("::")[0] : "";
            const modelName = modelNameFromSpec(modelSpec);
            if (!provider || !modelName) return { params: [], saved: false };
            try {
                const url = `/setup_models/model_params/status?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(modelName)}`;
                const response = await fetch(url);
                if (!response.ok) throw new Error("Could not read saved model parameters.");
                const result = await response.json();
                const raw = result && result.params && typeof result.params === "object" ? result.params : {};
                const params = Object.entries(raw).map(([key, value]) => ({ key, value }));
                return { params, saved: result?.params_saved === true, raw };
            } catch (_error) {
                return { params: [], saved: false, raw: {} };
            }
        };

        const refreshTabMoreParamsAvailability = async () => {
            const state = getTabState();
            const hasTabParams = state.moreParams && Object.keys(state.moreParams).length > 0;
            const label = hasTabParams ? "Set" : (state.moreParamsUnset ? "Unset" : "");
            setTabMoreParamsButtonState(false, label, "Checking saved model parameters…");
            const result = await fetchSavedModelParams();
            const params = Array.isArray(result?.params) ? result.params : [];
            const hasParams = result?.saved === true && params.length > 0;
            tabMoreParamsAvailable = hasParams;
            const tooltip = hasParams
                ? "Saved model parameters available."
                : "No saved model parameters. Load them from Chat setup first.";
            setTabMoreParamsButtonState(tabMoreParamsAvailable, label, tooltip);
            return result;
        };

        const isTabFilteredParam = (key, value) => {
            const name = String(key).toLowerCase();
            if (name === "samplers" || name === "stream") return true;
            if (name === "temperature" || name === "top_p" || name === "top_k" || name === "seed" || name === "min_p") return true;
            if (value === null || value === undefined) return true;
            if (typeof value === "string" && value.toLowerCase() === "none") return true;
            return false;
        };
        const labelForTabParam = (key) => String(key).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

        const closeTabMoreParams = () => { if (tabMoreParamsModal) tabMoreParamsModal.hidden = true; };
        const openTabMoreParams = async () => {
            if (!tabMoreParamsModal || !tabMoreParamsAvailable) return;
            const loading = tabMoreParamsModal.querySelector("[data-tab-more-params-loading]");
            if (loading) loading.hidden = false;
            if (tabMoreParamsStatus) tabMoreParamsStatus.textContent = "Loading parameters…";
            if (tabMoreParamsList) tabMoreParamsList.replaceChildren();
            const state = getTabState();
            const result = await fetchSavedModelParams();
            const params = Array.isArray(result?.params) ? result.params : [];
            if (loading) loading.hidden = true;
            const hasParams = result?.saved === true && params.length > 0;
            tabMoreParamsAvailable = hasParams;
            const tooltip = hasParams
                ? "Saved model parameters available."
                : "No saved model parameters. Load them from Chat setup first.";
            setTabMoreParamsButtonState(tabMoreParamsAvailable, state.moreParams && Object.keys(state.moreParams).length > 0 ? "Set" : (state.moreParamsUnset ? "Unset" : ""), tooltip);
            if (!hasParams) {
                closeTabMoreParams();
                return;
            }
            const visible = params.filter((param) => !isTabFilteredParam(param.key, param.value));
            if (!visible.length) {
                const note = document.createElement("div");
                note.className = "more-params-note";
                note.textContent = "No parameters returned by the provider.";
                tabMoreParamsList.appendChild(note);
                tabMoreParamsModal.hidden = false;
                return;
            }
            const grid = document.createElement("div");
            grid.className = "more-params-grid";
            visible.forEach((param) => {
                const key = String(param?.key || param?.name || "");
                if (!key) return;
                const wrapper = document.createElement("div");
                wrapper.className = "field-group more-params-field";
                const labelRow = document.createElement("div");
                labelRow.className = "more-params-label";
                const label = document.createElement("label");
                label.textContent = labelForTabParam(key);
                label.setAttribute("for", `tab-more-param-${key}`);
                labelRow.appendChild(label);
                wrapper.appendChild(labelRow);

                const hasTab = state.moreParams && Object.prototype.hasOwnProperty.call(state.moreParams, key);
                const saved = hasTab ? state.moreParams[key] : param?.value;

                if (typeof param.value === "boolean" || typeof saved === "boolean") {
                    const switchWrap = document.createElement("label");
                    switchWrap.className = "more-params-switch";
                    const input = document.createElement("input");
                    input.type = "checkbox";
                    input.checked = Boolean(saved);
                    input.className = "more-params-switch-input";
                    input.id = `tab-more-param-${key}`;
                    input.name = key;
                    input.dataset.tabParamKey = key;
                    input.dataset.paramType = "boolean";
                    const knob = document.createElement("span");
                    knob.className = "more-params-switch-knob";
                    switchWrap.append(input, knob);
                    wrapper.appendChild(switchWrap);
                } else {
                    const input = document.createElement("input");
                    if (typeof param.value === "number") {
                        input.type = "number";
                        input.step = Number.isInteger(param.value) ? "1" : "0.01";
                    } else {
                        input.type = "text";
                    }
                    input.id = `tab-more-param-${key}`;
                    input.dataset.tabParamKey = key;
                    input.dataset.paramType = typeof param.value === "number" ? "number" : "text";
                    input.value = saved === undefined || saved === null ? "" : String(saved);
                    wrapper.appendChild(input);
                }
                grid.appendChild(wrapper);
            });
            tabMoreParamsList.appendChild(grid);
            tabMoreParamsModal.hidden = false;
        };
        tabMoreParamsModal?.querySelectorAll("[data-tab-more-params-close]").forEach((btn) => btn.addEventListener("click", closeTabMoreParams));
        tabMoreParamsModal?.addEventListener("click", (event) => { if (event.target === tabMoreParamsModal) closeTabMoreParams(); });
        settingsModal?.querySelector("[data-tab-more-params]")?.addEventListener("click", () => { void openTabMoreParams(); });
        tabMoreParamsModal?.querySelector("[data-tab-more-params-unset]")?.addEventListener("click", () => {
            const state = getTabState();
            state.moreParams = {};
            state.moreParamsUnset = true;
            tabSettingsState.set(currentTabId(), state);
            setTabMoreParamsButtonState(tabMoreParamsAvailable, "Unset");
            closeTabMoreParams();
        });
        tabMoreParamsModal?.querySelector("[data-tab-more-params-set]")?.addEventListener("click", () => {
            const state = getTabState();
            const next = {};
            tabMoreParamsList?.querySelectorAll("[data-tab-param-key]").forEach((input) => {
                const key = input.dataset.tabParamKey || "";
                if (!key) return;
                if (input.dataset.paramType === "boolean") {
                    next[key] = !!input.checked;
                    return;
                }
                const raw = String(input.value ?? "").trim();
                if (raw === "") return;
                if (input.dataset.paramType === "number") {
                    const value = Number(raw);
                    if (Number.isFinite(value)) next[key] = value;
                    return;
                }
                next[key] = raw;
            });
            state.moreParams = next;
            state.moreParamsUnset = false;
            tabSettingsState.set(currentTabId(), state);
            setTabMoreParamsButtonState(tabMoreParamsAvailable, "Set");
            closeTabMoreParams();
        });
        const _origOpenTabSettings = openTabSettings;
        openTabSettings = async (tab) => {
            await _origOpenTabSettings(tab);
            refreshTabPromptSelect();
            void loadTabLoraSettings();
            void refreshTabMoreParamsAvailability();
        };


        const syncTabSetupStates = async () => {
            for (const tab of tabs()) {
                const id = tab.dataset.chatTabIndex || "";
                if (!id) continue;
                try {
                    const r = await fetch(`/chat/tab_setup?tab_uuid=${encodeURIComponent(id)}`);
                    if (!r.ok) continue;
                    const result = await r.json();
                    if (result && typeof result === "object") {
                        const saved = (result.settings && typeof result.settings === "object") ? result.settings : {};
                        const state = { enabled: !!result.enabled, ...saved };
                        if (!state.setup) state.setup = getSystemSetup();
                        tabSettingsState.set(id, state);
                        setGearState(tab, !!state.enabled);
                        syncTabDataset(tab, state);
                    }
                } catch (_error) {
                }
            }
        };
        void (async () => {
            await syncTabSetupStates();
            const activeId = activeTab()?.dataset?.chatTabIndex || "";
            if (activeId) window.dispatchEvent(new CustomEvent("cairnmark:tab-setup-changed", { detail: { tabId: activeId } }));
        })();

        window.CairnmarkChatTabSetup = {
            get(tabId) { return tabSettingsState.get(tabId || activeTab()?.dataset?.chatTabIndex || "") || null; },
            activeTabId() { return activeTab()?.dataset?.chatTabIndex || ""; },
            activeEnabledSetup() {
                const tabId = activeTab()?.dataset?.chatTabIndex || "";
                const state = tabSettingsState.get(tabId);
                if (!state || !state.enabled) return null;
                return state;
            },
            applyFromServer(tabId, result) {
                const id = tabId || activeTab()?.dataset?.chatTabIndex || "";
                if (!id) return;
                const tab = tabs().find((item) => item.dataset.chatTabIndex === id);
                const saved = (result?.settings && typeof result.settings === "object") ? result.settings : {};
                const state = { enabled: !!result?.enabled, ...saved };
                if (!state.setup) state.setup = getSystemSetup();
                tabSettingsState.set(id, state);
                setGearState(tab, !!state.enabled);
                syncTabDataset(tab, state);
                window.dispatchEvent(new CustomEvent("cairnmark:tab-setup-changed", { detail: { tabId: id, enabled: !!state.enabled } }));
            }
        };

        const persistTabSetup = async (tabId, { close = false } = {}) => {
            const enabled = settingsEnabled?.getAttribute("aria-checked") === "true";
            const state = getTabState();
            state.enabled = enabled;
            state.setup = readModalSetup();
            tabSettingsState.set(tabId, state);
            try {
                await fetch("/chat/tab_setup/save", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ tab_uuid: tabId, enabled, settings: state }),
                });
            } catch (_error) {
            }
            const tab = tabs().find((item) => item.dataset.chatTabIndex === tabId);
            setGearState(tab, enabled);
            syncTabDataset(tab, state);
            window.dispatchEvent(new CustomEvent("cairnmark:tab-setup-changed", { detail: { tabId, enabled } }));
            if (close) closeTabSettings();
        };

        settingsSave?.addEventListener("click", async () => {
            const tabId = settingsModal?.dataset?.tabId || "";
            await persistTabSetup(tabId, { close: true });
        });

        addButton.addEventListener("click", createTab);

        const initialTab = bar.querySelector("[data-chat-tab].is-active")
            || bar.querySelector("[data-chat-tab]");
        if (initialTab) activate(initialTab, false);
        updateAddVisibility();
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
