(() => {
    const infos = document.querySelectorAll("[data-maint-preset-info]");
    if (!infos.length && !document.querySelector("[data-maint-tabs]")) return;

    const formatPresetTooltip = (tooltip) => {
        const raw = tooltip.textContent || "";
        const lines = raw.replace(/\r\n/g, "\n").split("\n");
        const rows = [];

        lines.forEach((line) => {
            const text = line.trimEnd();
            if (!text.trim()) return;
            const trimmed = text.trim();
            const sectionMatch = trimmed.match(/^\[(.*)\]$/);
            if (sectionMatch) {
                rows.push({type: "title", text: sectionMatch[1].trim()});
                return;
            }
            const eqIndex = trimmed.indexOf("=");
            if (eqIndex > -1) {
                rows.push({
                    type: "kv",
                    key: trimmed.slice(0, eqIndex).trim(),
                    value: trimmed.slice(eqIndex + 1).trim(),
                });
                return;
            }
            rows.push({type: "text", text: trimmed});
        });

        tooltip.replaceChildren();
        rows.forEach((item, index) => {
            const row = document.createElement("div");
            row.className = "maint-tooltip-row";

            if (item.type === "title") {
                row.classList.add("maint-tooltip-row--title");
                if (index === 0) row.classList.add("maint-tooltip-row--model");
                row.textContent = item.text;
            } else if (item.type === "kv") {
                const keyEl = document.createElement("span");
                keyEl.className = "maint-tooltip-key";
                keyEl.textContent = item.key;
                const eqEl = document.createElement("span");
                eqEl.className = "maint-tooltip-eq";
                eqEl.textContent = " = ";
                const valueEl = document.createElement("span");
                valueEl.className = "maint-tooltip-value";
                valueEl.textContent = item.value;
                row.append(keyEl, eqEl, valueEl);
            } else {
                if (index === 0) row.classList.add("maint-tooltip-row--model");
                row.textContent = item.text;
            }

            tooltip.appendChild(row);
        });
    };

    const placeTooltip = (info) => {
        const tooltip = info.querySelector(".maint-info-tooltip");
        if (!tooltip) return;
        const rect = info.getBoundingClientRect();
        const margin = 16;
        const gap = 6;
        const width = Math.min(544, window.innerWidth - margin * 2);
        let left = rect.left;
        if (left + width > window.innerWidth - margin) {
            left = window.innerWidth - margin - width;
        }
        if (left < margin) left = margin;
        tooltip.style.width = `${width}px`;
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${rect.bottom + gap}px`;
        tooltip.style.bottom = "auto";

        const tooltipRect = tooltip.getBoundingClientRect();
        const overflowBottom = tooltipRect.bottom - (window.innerHeight - margin);
        if (overflowBottom > 0 && rect.top > tooltipRect.height + gap + margin) {
            tooltip.style.top = "auto";
            tooltip.style.bottom = `${window.innerHeight - rect.top + gap}px`;
        }
    };

    infos.forEach((info) => {
        const tooltip = info.querySelector(".maint-info-tooltip");
        if (tooltip) formatPresetTooltip(tooltip);
        let hideTimer = 0;
        const open = () => {
            window.clearTimeout(hideTimer);
            info.classList.remove("is-tooltip-suppressed");
            placeTooltip(info);
            info.classList.add("is-open");
        };
        const close = () => {
            window.clearTimeout(hideTimer);
            hideTimer = window.setTimeout(() => {
                info.classList.remove("is-open");
                info.classList.remove("is-tooltip-suppressed");
            }, 300);
        };
        const cancelClose = () => window.clearTimeout(hideTimer);

        info.addEventListener("click", (event) => {
            if (info.hasAttribute("data-maint-lora-open")) return;
            event.preventDefault();
            event.stopPropagation();
        });
        info.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
        });
        info.addEventListener("mouseenter", open);
        info.addEventListener("mouseleave", close);
        info.addEventListener("focus", open);
        info.addEventListener("blur", close);
        if (tooltip) {
            tooltip.addEventListener("mouseenter", cancelClose);
            tooltip.addEventListener("mouseleave", close);
        }
    });

    const featureTabs = Array.from(document.querySelectorAll("[data-maint-feature-trigger]"));
    const featurePanels = Array.from(document.querySelectorAll("[data-maint-feature-panel]"));
    if (featureTabs.length && featurePanels.length) {
        const activateFeature = (tab, focusTab = false) => {
            const targetId = tab.getAttribute("data-maint-feature-trigger");
            featureTabs.forEach((item) => {
                const active = item === tab;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-selected", active ? "true" : "false");
                item.setAttribute("tabindex", active ? "0" : "-1");
            });
            featurePanels.forEach((panel) => {
                panel.hidden = panel.id !== targetId;
            });
            if (focusTab) tab.focus();
        };
        featureTabs.forEach((tab, index) => {
            tab.addEventListener("click", () => activateFeature(tab));
            tab.addEventListener("keydown", (event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                event.preventDefault();
                const nextIndex = event.key === "ArrowRight"
                    ? (index + 1) % featureTabs.length
                    : (index - 1 + featureTabs.length) % featureTabs.length;
                activateFeature(featureTabs[nextIndex], true);
            });
        });
    }

    const tabGroups = document.querySelectorAll("[data-maint-tabs]");
    tabGroups.forEach((group) => {
        const tabs = Array.from(group.querySelectorAll("[data-maint-tab]"));
        const panels = Array.from(group.querySelectorAll("[data-maint-tab-panel]"));
        if (!tabs.length) return;

        const activate = (tab, focusTab = false) => {
            const targetId = tab.getAttribute("aria-controls");
            tabs.forEach((item) => {
                const active = item === tab;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-selected", active ? "true" : "false");
                item.setAttribute("tabindex", active ? "0" : "-1");
            });
            panels.forEach((panel) => {
                panel.hidden = panel.id !== targetId;
            });
            if (focusTab) tab.focus();
        };

        tabs.forEach((tab, index) => {
            tab.addEventListener("click", (event) => {
                if (event.target.closest("[data-maint-conversation-delete]")) return;
                activate(tab);
            });
            tab.addEventListener("keydown", (event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                event.preventDefault();
                const direction = event.key === "ArrowRight" ? 1 : -1;
                const next = (index + direction + tabs.length) % tabs.length;
                activate(tabs[next], true);
            });
        });
    });

    const refreshUrl = document.querySelector("[data-maint-refresh-url]")?.getAttribute("data-maint-refresh-url");

    const makeState = (supported, label) => {
        const span = document.createElement("span");
        span.className = `maint-state ${supported ? "maint-state--yes" : "maint-state--no"}`;
        span.title = label;
        span.setAttribute("aria-label", label);
        span.textContent = supported ? "✓" : "✕";
        return span;
    };

    const updateRowFromProfile = (row, profile) => {
        row.classList.remove("is-invalid-preset");
        row.removeAttribute("title");
        const cells = Array.from(row.children);
        const hashText = row.querySelector(".maint-hash-text");
        if (hashText) {
            const presetName = profile.preset_name || "";
            hashText.textContent = presetName || profile.hash || "";
            hashText.setAttribute("data-profile-name", presetName);
            hashText.setAttribute("data-profile-hash", profile.hash || "");
            if (presetName) {
                hashText.classList.add("is-named");
                hashText.title = `Hash: ${profile.hash || ""} (double-click to edit name)`;
            } else {
                hashText.classList.remove("is-named");
                hashText.title = "Double-click to add a friendly preset name";
            }
        }

        const hashCell = row.querySelector(".maint-hash-cell");
        const existingMax = row.querySelector(".maint-max-ctx");
        const existingSep = row.querySelector(".maint-hash-sep");
        if (profile.max_n_ctx) {
            if (existingMax) {
                existingMax.textContent = `max ctx: ${profile.max_n_ctx}`;
            } else if (hashCell) {
                const sep = document.createElement("span");
                sep.className = "maint-hash-sep";
                sep.setAttribute("aria-hidden", "true");
                sep.textContent = "|";
                const span = document.createElement("span");
                span.className = "maint-max-ctx";
                span.textContent = `max ctx: ${profile.max_n_ctx}`;
                hashCell.append(sep, span);
            }
        } else {
            existingSep?.remove();
            existingMax?.remove();
        }

        const tooltip = row.querySelector(".maint-info-tooltip");
        if (tooltip && profile.preset) {
            tooltip.textContent = profile.preset;
            formatPresetTooltip(tooltip);
        }

        if (profile.invalid) {
            row.classList.add("is-invalid-preset");
            if (profile.invalid_message) row.title = profile.invalid_message;
            const nctxCell = cells[1];
            if (nctxCell) nctxCell.textContent = "—";
            for (let i = 2; i <= 9; i += 1) {
                const cell = cells[i];
                if (!cell) continue;
                const span = document.createElement("span");
                span.className = "maint-row-muted";
                span.setAttribute("aria-label", "Unavailable");
                span.textContent = "—";
                cell.replaceChildren(span);
            }
            return;
        }

        const nctxCell = cells[1];
        if (nctxCell) {
            nctxCell.replaceChildren();
            if (profile.n_ctx !== null && profile.n_ctx !== undefined) {
                const value = document.createElement("span");
                value.className = "maint-ctx-value";
                value.textContent = String(profile.n_ctx);
                nctxCell.appendChild(value);
                if (profile.n_ctx_percent !== null && profile.n_ctx_percent !== undefined) {
                    const pct = document.createElement("span");
                    pct.className = "maint-ctx-percent";
                    pct.textContent = `/ ${profile.n_ctx_percent}%`;
                    nctxCell.appendChild(pct);
                }
            } else {
                nctxCell.textContent = "—";
            }
        }

        const features = [
            [!!profile.vision, profile.vision ? "Supported" : "Not supported"],
            [!!profile.video, profile.video ? "Supported" : "Not supported"],
            [!!profile.audio, profile.audio ? "Supported" : "Not supported"],
            [profile.tool_call !== "no", profile.tool_call !== "no" ? `${String(profile.tool_call || "no").charAt(0).toUpperCase()}${String(profile.tool_call || "no").slice(1)} tool support` : "Not supported"],
            [!!profile.reasoning, profile.reasoning ? "Supported" : "Not supported"],
            [!!profile.translation, profile.translation ? "Supported" : "Not supported"],
            [!!profile.moe, profile.moe ? `${profile.moe} experts` : "Not supported"],
            [!!profile.speculative, profile.speculative ? String(profile.speculative) : "Not supported"],
        ];
        features.forEach((entry, index) => {
            const cell = cells[index + 2];
            if (!cell) return;
            cell.replaceChildren(makeState(entry[0], entry[1]));
        });
    };

    const clearRowData = (row) => {
        const cells = Array.from(row.children);
        const nctxCell = cells[1];
        if (nctxCell) nctxCell.textContent = "—";
        for (let i = 2; i <= 9; i += 1) {
            const cell = cells[i];
            if (cell) cell.textContent = "—";
        }
    };

    const ensureRefreshStatus = (row) => {
        const hashCell = row.querySelector(".maint-hash-cell");
        if (!hashCell) return null;
        let status = hashCell.querySelector("[data-maint-refresh-status]");
        if (status) return status;
        status = document.createElement("span");
        status.className = "maint-refresh-status";
        status.setAttribute("data-maint-refresh-status", "");
        status.hidden = true;
        const spinner = document.createElement("span");
        spinner.className = "maint-spinner";
        spinner.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.setAttribute("data-maint-refresh-label", "");
        status.append(spinner, label);
        hashCell.appendChild(status);
        return status;
    };

    const setRefreshStatus = (row, text) => {
        const status = ensureRefreshStatus(row);
        if (!status) return;
        const label = status.querySelector("[data-maint-refresh-label]");
        if (label) label.textContent = text;
        status.hidden = !text;
    };

    const postJson = async (url, body) => {
        const response = await fetch(url, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(body),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.error || "Request failed.");
        }
        return payload;
    };

    const getJson = async (url) => {
        const response = await fetch(url, {headers: {"Accept": "application/json"}});
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.error || "Request failed.");
        }
        return payload;
    };

    document.querySelectorAll("[data-maint-refresh-profile]").forEach((button) => {
        button.addEventListener("click", async () => {
            const provider = button.getAttribute("data-provider") || "";
            const modelName = button.getAttribute("data-model-name") || "";
            const profileKey = button.getAttribute("data-profile-key") || "";
            const profileHash = button.getAttribute("data-profile-hash") || "";
            const deleteUrl = document.querySelector("[data-maint-delete-url]")?.getAttribute("data-maint-delete-url");
            if (!refreshUrl || !deleteUrl || !provider || !modelName || !profileKey) return;

            const confirmed = window.confirm(
                `Refresh preset profile "${profileHash}" for model "${modelName}"?\n\nThe current saved data for this active preset will be deleted and re-read from the running model.`
            );
            if (!confirmed) return;

            const row = button.closest("tr");
            if (!row) return;
            button.disabled = true;
            clearRowData(row);
            const query = `provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(modelName)}`;
            try {
                setRefreshStatus(row, "Deleting saved data...");
                await postJson(deleteUrl, {
                    provider,
                    model_name: modelName,
                    profile_key: profileKey,
                });

                setRefreshStatus(row, "Reading parameters...");
                await getJson(`/setup_models/model_params?${query}`);

                setRefreshStatus(row, "Reading model metadata...");
                await getJson(`/setup_models/model_metadata?${query}`);

                const payload = await postJson(refreshUrl, {
                    provider,
                    model_name: modelName,
                    profile_key: profileKey,
                });
                if (row && payload.profile) {
                    updateRowFromProfile(row, payload.profile);
                }
                setRefreshStatus(row, "");
            } catch (error) {
                window.alert(error.message || "Refresh failed.");
                setRefreshStatus(row, "");
            } finally {
                button.disabled = false;
            }
        });
    });

    const loraModal = document.querySelector("[data-maint-lora-modal]");
    const loraModelNameEl = document.querySelector("[data-maint-lora-model-name]");
    const loraStatusEl = document.querySelector("[data-maint-lora-status]");
    const loraStatusTextEl = document.querySelector("[data-maint-lora-status-text]");
    const loraListEl = document.querySelector("[data-maint-lora-list]");
    const loraSaveButton = document.querySelector("[data-maint-lora-save]");
    const loraReloadButton = document.querySelector("[data-maint-lora-reload]");
    let activeLoraModel = "";
    let activeLoraButton = null;

    const setLoraStatus = (message, { loading = false, error = false } = {}) => {
        if (!loraStatusEl) return;
        loraStatusEl.hidden = false;
        loraStatusEl.classList.toggle("is-error", Boolean(error));
        const spinner = loraStatusEl.querySelector(".chat-spinner");
        if (spinner) spinner.hidden = !loading;
        if (loraStatusTextEl) loraStatusTextEl.textContent = message;
        if (!loading && loraSaveButton) loraSaveButton.hidden = true;
    };

    const clearLoraStatus = () => {
        if (!loraStatusEl) return;
        loraStatusEl.hidden = true;
        loraStatusEl.classList.toggle("is-error", false);
        const spinner = loraStatusEl.querySelector(".chat-spinner");
        if (spinner) spinner.hidden = true;
        if (loraStatusTextEl) loraStatusTextEl.textContent = "";
    };

    const setLoraSaveVisible = (visible) => {
        if (loraSaveButton) loraSaveButton.hidden = !visible;
    };

    const renderLoraRows = (adapters) => {
        if (!loraListEl) return;
        loraListEl.replaceChildren();
        adapters.forEach((adapter, index) => {
            const rawPath = String(adapter.path || adapter.name || adapter.id || "").trim();
            const baseName = String(adapter.name || "").trim() || (rawPath ? rawPath.split(/[\\/]/).pop() : ("LoRA " + (index + 1)));
            const enabled = Boolean(adapter.enabled);
            const parsedScale = Number(adapter.scale);
            const scaleValue = Number.isFinite(parsedScale) ? parsedScale : (enabled ? 1 : 0);

            const row = document.createElement("div");
            row.className = "chat-lora-row";
            row.dataset.loraPath = rawPath;
            row.dataset.loraName = baseName;

            const nameWrap = document.createElement("div");
            nameWrap.className = "chat-lora-name";
            nameWrap.textContent = baseName;
            if (rawPath && rawPath !== baseName) {
                const pathEl = document.createElement("span");
                pathEl.className = "chat-lora-name-path";
                pathEl.textContent = rawPath;
                nameWrap.appendChild(pathEl);
            }

            const controls = document.createElement("div");
            controls.className = "chat-lora-controls";

            const scaleField = document.createElement("label");
            scaleField.className = "chat-lora-scale-field";
            const scaleLabel = document.createElement("span");
            scaleLabel.className = "chat-lora-scale-label";
            scaleLabel.textContent = "scale";
            const scaleInput = document.createElement("input");
            scaleInput.type = "number";
            scaleInput.className = "chat-lora-scale-input";
            scaleInput.min = "0";
            scaleInput.step = "0.1";
            scaleInput.value = enabled ? String(scaleValue) : "0";
            scaleInput.disabled = !enabled;
            scaleInput.inputMode = "decimal";
            scaleInput.dataset.chatLoraScale = String(index);
            scaleInput.setAttribute("aria-label", "Scale for " + baseName);
            scaleField.append(scaleLabel, scaleInput);

            const switchLabel = document.createElement("label");
            switchLabel.className = "chat-control-stack chat-search-switch-stack chat-lora-switch";

            const switchBtn = document.createElement("button");
            switchBtn.type = "button";
            switchBtn.className = "chat-save-original-switch chat-search-switch";
            switchBtn.dataset.chatLoraToggle = String(index);
            switchBtn.setAttribute("role", "switch");
            switchBtn.setAttribute("aria-checked", enabled ? "true" : "false");
            switchBtn.setAttribute("aria-label", "LoRA On/Off " + baseName);
            switchBtn.title = "Toggle " + baseName;
            switchBtn.innerHTML = '<span class="chat-save-original-track" aria-hidden="true"><span class="chat-save-original-knob"></span></span>';
            switchBtn.addEventListener("click", () => {
                const nextOn = switchBtn.getAttribute("aria-checked") !== "true";
                switchBtn.setAttribute("aria-checked", nextOn ? "true" : "false");
                scaleInput.disabled = !nextOn;
                scaleInput.value = nextOn ? "1" : "0";
            });

            switchLabel.appendChild(switchBtn);
            controls.append(scaleField, switchLabel);
            row.append(nameWrap, controls);
            loraListEl.appendChild(row);
        });
    };

    const collectLoraSettings = () => {
        if (!loraListEl) return [];
        return Array.from(loraListEl.querySelectorAll(".chat-lora-row")).map((row) => {
            const switchBtn = row.querySelector("[data-chat-lora-toggle]");
            const scaleInput = row.querySelector("[data-chat-lora-scale]");
            const enabled = switchBtn?.getAttribute("aria-checked") === "true";
            const scale = Number(scaleInput?.value ?? 0);
            return {
                name: String(row.dataset.loraName || "").trim(),
                path: String(row.dataset.loraPath || "").trim(),
                enabled,
                scale: Number.isFinite(scale) ? scale : (enabled ? 1 : 0),
            };
        });
    };

    const updateLoraTooltip = (button, modelName, loras) => {
        if (!button) return;
        const tooltip = button.querySelector(".maint-info-tooltip");
        if (!tooltip) return;
        const items = Array.isArray(loras) ? loras : [];
        const lines = ["[LoRA setup]", "Model = " + modelName, "", "[Adapters]"];
        items.forEach((item) => {
            const rawName = String(item?.name || item?.path || "").trim();
            const name = rawName ? rawName.split(/[\\/]/).pop() : "LoRA";
            const scale = Number(item?.scale);
            const safeScale = Number.isFinite(scale) ? Math.round(scale * 10) / 10 : 0;
            const state = item?.enabled ? "enabled" : "disabled";
            lines.push(name + " = scale " + safeScale + " (" + state + ")");
        });
        if (!items.length) lines.push("No saved LoRA data");
        tooltip.textContent = lines.join("\n");
        formatPresetTooltip(tooltip);
    };

    const loadLoraAdapters = async ({ reload = false } = {}) => {
        if (!loraModal) return;
        const modelId = activeLoraModel;
        if (loraModelNameEl) loraModelNameEl.textContent = modelId || "selected model";
        if (loraListEl) loraListEl.replaceChildren();
        setLoraSaveVisible(false);
        clearLoraStatus();
        if (!modelId) {
            setLoraStatus("No LoRA detected for selected model.", { error: false });
            return;
        }
        setLoraStatus(reload ? "Reloading LoRA adapters…" : "Checking LoRA adapters…", { loading: true });
        try {
            const params = new URLSearchParams({ model: modelId });
            if (reload) params.set("reload", "1");
            const response = await fetch("/chat/lora_adapters?" + params.toString(), {
                headers: { Accept: "application/json" },
            });
            const result = await response.json().catch(() => ({}));
            const adapters = Array.isArray(result?.loras) ? result.loras : [];
            if (!result?.detected || !adapters.length) {
                if (result?.error) {
                    setLoraStatus(String(result.error), { error: true });
                } else {
                    setLoraStatus("No LoRA detected for " + modelId + " model.", { error: false });
                }
                return;
            }
            renderLoraRows(adapters);
            clearLoraStatus();
            setLoraSaveVisible(true);
        } catch (error) {
            setLoraStatus("Could not load LoRA adapters. " + (error?.message || "Request failed."), { error: true });
        }
    };

    const openLoraModal = (modelName, button) => {
        if (!loraModal) return;
        activeLoraModel = String(modelName || "").trim();
        activeLoraButton = button || null;
        loraModal.hidden = false;
        void loadLoraAdapters({ reload: false });
    };

    const closeLoraModal = () => {
        if (loraModal) loraModal.hidden = true;
    };

    const saveLoraSettings = async () => {
        const modelId = activeLoraModel;
        if (!modelId) {
            setLoraStatus("No active model is selected.", { error: true });
            return;
        }
        const loras = collectLoraSettings();
        setLoraStatus("Saving LoRA settings…", { loading: true });
        try {
            const response = await fetch("/chat/lora_adapters/save", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify({ model: modelId, loras }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(result?.error || "Request failed (" + response.status + ")");
            }
            const savedLoras = Array.isArray(result?.loras) ? result.loras : loras;
            updateLoraTooltip(activeLoraButton, modelId, savedLoras);
            clearLoraStatus();
            setLoraSaveVisible(true);
            closeLoraModal();
        } catch (error) {
            setLoraStatus("Could not save LoRA settings. " + (error?.message || "Request failed."), { error: true });
            setLoraSaveVisible(true);
        }
    };

    document.querySelectorAll("[data-maint-lora-open]").forEach((button) => {
        button.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            button.classList.remove("is-open");
            button.classList.add("is-tooltip-suppressed");
            button.blur();
            const modelName = button.getAttribute("data-model-name") || "";
            if (!modelName) return;
            openLoraModal(modelName, button);
        });
    });
    loraReloadButton?.addEventListener("click", () => { void loadLoraAdapters({ reload: true }); });
    loraSaveButton?.addEventListener("click", () => { void saveLoraSettings(); });
    document.querySelectorAll("[data-maint-lora-close]").forEach((btn) => btn.addEventListener("click", closeLoraModal));
    loraModal?.addEventListener("click", (event) => {
        if (event.target === loraModal) closeLoraModal();
    });

    const benchPanel = document.querySelector("#maint-feature-benchmarks");
    const benchLayout = benchPanel?.querySelector("[data-maint-bench-layout]");
    const jsonEditorPanel = benchPanel?.querySelector("[data-maint-json-editor]");
    const jsonEditorTree = benchPanel?.querySelector("[data-maint-json-tree]");
    const jsonFilenameEl = benchPanel?.querySelector("[data-maint-json-filename]");
    const jsonStatusEl = benchPanel?.querySelector("[data-maint-json-status]");
    const jsonSaveButton = benchPanel?.querySelector("[data-maint-json-save]");
    let jsonEditor = null;
    let jsonEditorFilename = "";
    let jsonEditorOriginal = null;

    const setJsonStatus = (message, type = "") => {
        if (!jsonStatusEl) return;
        jsonStatusEl.textContent = message || "";
        jsonStatusEl.classList.toggle("is-error", type === "error");
        jsonStatusEl.classList.toggle("is-success", type === "success");
    };

    let jsonEditorObserver = null;
    const markArrayKeys = () => {
        if (!jsonEditorTree) return;
        jsonEditorTree.querySelectorAll(".jsoneditor-field").forEach((field) => {
            const row = field.closest("tr");
            if (!row) return;
            const isArray = Boolean(
                row.querySelector(".jsoneditor-value.jsoneditor-array")
                || row.querySelector(".jsoneditor-array")
                || row.querySelector("[title='array']")
            );
            field.classList.toggle("jsoneditor-highlight-array", isArray);
        });
    };

    const closeJsonEditor = () => {
        if (jsonEditorObserver) {
            jsonEditorObserver.disconnect();
            jsonEditorObserver = null;
        }
        if (jsonEditorTree && jsonEditorTree._maintClickHandler) {
            jsonEditorTree.removeEventListener("pointerdown", jsonEditorTree._maintClickHandler, true);
            jsonEditorTree.removeEventListener("click", jsonEditorTree._maintClickHandler, true);
            jsonEditorTree._maintClickHandler = null;
        }
        if (jsonEditorTree) jsonEditorTree.onclick = null;
        if (jsonEditor && typeof jsonEditor.destroy === "function") {
            jsonEditor.destroy();
        }
        jsonEditor = null;
        jsonEditorFilename = "";
        jsonEditorOriginal = null;
        if (jsonFilenameEl) jsonFilenameEl.textContent = "Select a benchmark file";
        setJsonStatus("");
        if (jsonEditorPanel) jsonEditorPanel.hidden = true;
        benchLayout?.classList.remove("is-editor-open");
    };

    const getAtPath = (doc, path) => {
        let cur = doc;
        for (const key of (path || [])) {
            if (cur == null) return undefined;
            cur = cur[key];
        }
        return cur;
    };

    const collectJsonEditorNodes = (node, out = []) => {
        if (!node) return out;
        out.push(node);
        const children = node.childs || node.children || [];
        for (const child of children) collectJsonEditorNodes(child, out);
        return out;
    };

    const getPathFromEditorNodeDom = (el) => {
        if (!jsonEditor || !el) return null;
        const root = jsonEditor.node || jsonEditor._node || null;
        if (!root) return null;
        const nodes = collectJsonEditorNodes(root, []);
        for (const node of nodes) {
            const dom = node.dom || {};
            const valueEl = dom.value || dom.valueLabel || null;
            const tr = dom.tr || null;
            if (valueEl === el || (tr && tr.contains(el) && valueEl && (valueEl === el || el.closest('.jsoneditor-value') === valueEl))) {
                if (typeof node.getPath === 'function') return node.getPath();
                // build path manually
                const path = [];
                let cur = node;
                while (cur && cur.parent) {
                    if (cur.field !== undefined) path.unshift(cur.field);
                    else if (cur.index !== undefined) path.unshift(cur.index);
                    cur = cur.parent;
                }
                return path;
            }
        }
        return null;
    };

    const getPathFromValueElement = (el) => {
        const byNode = getPathFromEditorNodeDom(el);
        if (byNode && Array.isArray(byNode)) return byNode;
        const path = [];
        let row = el.closest("tr");
        while (row) {
            // find field name for THIS row only (direct child td > div.field/readonly)
            let rowField = null;
            const tds = Array.from(row.children || []);
            for (const td of tds) {
                if (!td.classList || !td.classList.contains("jsoneditor-tree")) continue;
                const candidate = Array.from(td.children || []).find((child) =>
                    child.classList && (child.classList.contains("jsoneditor-field") || child.classList.contains("jsoneditor-readonly"))
                );
                if (candidate) { rowField = candidate; break; }
            }
            if (rowField) {
                const raw = (rowField.textContent || "").trim();
                if (raw !== "") path.unshift(raw);
            }

            // climb: current row -> tbody -> table.jsoneditor-tree -> td -> tr (parent row)
            const table = row.parentElement ? row.parentElement.closest("table.jsoneditor-tree") : null;
            if (!table) break;
            const containerTd = table.parentElement;
            if (!containerTd || containerTd.tagName !== "TD") break;
            const parentRow = containerTd.parentElement;
            if (!parentRow || parentRow.tagName !== "TR") break;
            // in classic jsoneditor children table is inside a td of a "children" row;
            // the actual parent node row is the previous sibling tr that is expandable
            const prev = parentRow.previousElementSibling;
            if (prev && prev.tagName === "TR") {
                row = prev;
            } else {
                // sometimes structure differs; try going further up
                row = parentRow.closest("table.jsoneditor-tree") ? (parentRow.closest("table.jsoneditor-tree").closest("tr")) : null;
            }
        }

        // normalize numeric segments where actual container is array
        if (!jsonEditor) return path;
        let doc;
        try { doc = jsonEditor.get(); } catch (_e) { return path; }
        let cur = doc;
        const normalized = [];
        for (const seg of path) {
            if (Array.isArray(cur) && /^\d+$/.test(String(seg))) {
                const idx = Number(seg);
                normalized.push(idx);
                cur = cur ? cur[idx] : undefined;
            } else {
                normalized.push(seg);
                cur = (cur && typeof cur === "object") ? cur[seg] : undefined;
            }
        }
        return normalized;
    };

    const setAtPath = (doc, path, value) => {
        if (!path || !path.length) return value;
        let cur = doc;
        for (let i = 0; i < path.length - 1; i += 1) cur = cur[path[i]];
        cur[path[path.length - 1]] = value;
        return doc;
    };

    const parseEditedValue = (text, originalValue) => {
        const trimmed = String(text ?? "").trim();
        if (trimmed === "null") return null;
        if (trimmed === "true") return true;
        if (trimmed === "false") return false;
        if (trimmed !== "" && !Number.isNaN(Number(trimmed)) && /^-?\d+(\.\d+)?$/.test(trimmed)) {
            return Number(trimmed);
        }
        // Keep as string by default; allow JSON literals for objects/arrays/numbers if user typed them.
        if ((trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("\"") && trimmed.endsWith("\""))) {
            try {
                return JSON.parse(trimmed);
            } catch (_error) {
                // fall through
            }
        }
        if (typeof originalValue === "string") return String(text ?? "");
        // For non-string originals, prefer JSON parse if possible.
        try {
            return JSON.parse(trimmed);
        } catch (_error) {
            return String(text ?? "");
        }
    };

    const valueToEditorText = (value) => {
        if (typeof value === "string") return value;
        if (value === null || value === undefined) return "null";
        if (typeof value === "object") return JSON.stringify(value, null, 2);
        return String(value);
    };

    const closeInlineEditors = () => {
        if (!jsonEditorTree) return;
        jsonEditorTree.querySelectorAll(".maint-json-inline-editor").forEach((el) => el.remove());
        jsonEditorTree.querySelectorAll(".maint-json-code-preview").forEach((el) => {
            el.style.display = "";
        });
        jsonEditorTree.querySelectorAll(".jsoneditor-value[data-maint-hidden='1']").forEach((el) => {
            const td = el.closest("td");
            const hasCodePreview = td && td.querySelector(".maint-json-code-preview");
            if (hasCodePreview) {
                // code preview is the view; keep raw value hidden
                el.style.display = "none";
            } else {
                el.style.display = "";
                delete el.dataset.maintHidden;
            }
        });
        jsonEditorTree.querySelectorAll("[data-maint-json-edit-value]").forEach((el) => {
            el.style.display = "";
        });
    };

    const isFencedCode = (value) => {
        if (typeof value !== "string") return false;
        const trimmed = value.trim();
        return trimmed.startsWith("```") && trimmed.endsWith("```") && trimmed.length >= 6;
    };

    const getCodeRenderInfo = (path, value) => {
        if (typeof value !== "string") return null;
        const trimmed = value.trim();
        if (isFencedCode(value)) {
            const match = trimmed.match(/^```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```$/);
            return {
                language: (match && match[1]) || "",
                code: match ? match[2].replace(/\n$/, "") : value,
                fenced: true,
            };
        }
        // answer_type == "code" context (e.g. response field in a code benchmark item)
        try {
            const doc = jsonEditor ? jsonEditor.get() : null;
            if (doc && Array.isArray(path) && path.length > 0) {
                const parentPath = path.slice(0, -1);
                const parent = getAtPath(doc, parentPath);
                if (parent && typeof parent === "object" && !Array.isArray(parent)) {
                    const answerType = String(parent.answer_type || "").toLowerCase();
                    const fieldName = String(path[path.length - 1] || "");
                    if (answerType === "code" && fieldName === "response") {
                        return { language: "code", code: value, fenced: false };
                    }
                }
            }
        } catch (_error) {
            // ignore
        }
        return null;
    };

    const renderCodeBlock = (valueEl, info) => {
        if (!valueEl || !info) return;
        let preview = valueEl.parentElement.querySelector(".maint-json-code-preview");
        if (!preview) {
            preview = document.createElement("pre");
            preview.className = "maint-json-code-preview";
            const code = document.createElement("code");
            preview.appendChild(code);
            valueEl.parentElement.insertBefore(preview, valueEl);
        }
        const codeEl = preview.querySelector("code");
        codeEl.textContent = info.code;
        preview.dataset.lang = info.language || "";
        valueEl.style.display = "none";
        valueEl.dataset.maintHidden = "1";
    };

    const decorateEditableValues = () => {
        if (!jsonEditorTree || !jsonEditor) return;
        let doc;
        try { doc = jsonEditor.get(); } catch (_error) { return; }
        jsonEditorTree.querySelectorAll("tr").forEach((row) => {
            const valueEl = row.querySelector(".jsoneditor-value");
            if (!valueEl) return;
            const isPrimitive = valueEl.classList.contains("jsoneditor-string")
                || valueEl.classList.contains("jsoneditor-number")
                || valueEl.classList.contains("jsoneditor-boolean")
                || valueEl.classList.contains("jsoneditor-null");
            const valueTd = valueEl.closest("td");
            if (!isPrimitive || !valueTd) return;
            if (valueTd.querySelector(".maint-json-inline-editor")) return;

            // render fenced/code answer nicely
            const path = getPathFromValueElement(valueEl);
            const value = getAtPath(doc, path);
            const codeInfo = getCodeRenderInfo(path, value);
            if (codeInfo) {
                renderCodeBlock(valueEl, codeInfo);
            } else {
                const existing = valueTd.querySelector(".maint-json-code-preview");
                if (existing) existing.remove();
                if (valueEl.dataset.maintHidden === "1" && !valueTd.querySelector(".maint-json-inline-editor")) {
                    valueEl.style.display = "";
                    delete valueEl.dataset.maintHidden;
                }
                // Render real line breaks in view mode for string values.
                if (typeof value === "string" && (value.includes("\n") || value.includes("\t"))) {
                    valueEl.style.whiteSpace = "pre-wrap";
                    valueEl.textContent = value;
                }
            }

            let btn = valueTd.querySelector("[data-maint-json-edit-value]");
            if (!btn) {
                btn = document.createElement("button");
                btn.type = "button";
                btn.className = "maint-json-edit-btn";
                btn.setAttribute("data-maint-json-edit-value", "1");
                btn.title = "Edit value";
                btn.setAttribute("aria-label", "Edit value");
                btn.textContent = "✎";
                valueTd.appendChild(btn);
            }
            btn.dataset.path = JSON.stringify(path);
        });
    };

    const beginValueEdit = (nodeOrPath, btn) => {
        if (!jsonEditor || !btn) return;
        let path = null;
        if (btn.dataset.path) {
            try { path = JSON.parse(btn.dataset.path); } catch (_e) { path = null; }
        }
        if (!path && Array.isArray(nodeOrPath)) {
            path = nodeOrPath.slice();
        } else if (!path && nodeOrPath && Array.isArray(nodeOrPath.path)) {
            path = nodeOrPath.path.slice();
        } else if (!path && nodeOrPath && typeof nodeOrPath.getPath === "function") {
            path = nodeOrPath.getPath();
        } else if (!path) {
            path = getPathFromValueElement(btn);
        }
        if (!path) return;
        const td = btn.closest("td");
        const valueEl = td ? td.querySelector(".jsoneditor-value") : null;
        if (!td || !valueEl) return;
        if (td.querySelector(".maint-json-inline-editor")) return;

        const doc = jsonEditor.get();
        const currentValue = getAtPath(doc, path);
        const originalValue = jsonEditorOriginal ? getAtPath(jsonEditorOriginal, path) : currentValue;

        closeInlineEditors();
        const codePreview = td.querySelector('.maint-json-code-preview');
        if (codePreview) codePreview.style.display = 'none';
        valueEl.style.display = "none";
        valueEl.dataset.maintHidden = "1";
        btn.style.display = "none";

        const wrap = document.createElement("div");
        wrap.className = "maint-json-inline-editor";
        wrap.dataset.path = JSON.stringify(path);

        const input = document.createElement("textarea");
        input.className = "maint-json-inline-input";
        input.value = valueToEditorText(currentValue);
        input.rows = Math.min(12, Math.max(2, input.value.split("\n").length));

        const actions = document.createElement("div");
        actions.className = "maint-json-inline-actions";

        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "maint-json-inline-btn maint-json-inline-btn--save";
        saveBtn.setAttribute("data-maint-json-save-value", "1");
        saveBtn.title = "Apply value";
        saveBtn.setAttribute("aria-label", "Apply value");
        saveBtn.textContent = "💾";

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "maint-json-inline-btn maint-json-inline-btn--reset";
        resetBtn.setAttribute("data-maint-json-reset-value", "1");
        resetBtn.title = "Revert value";
        resetBtn.setAttribute("aria-label", "Revert value");
        resetBtn.textContent = "↺";

        wrap.dataset.originalValue = JSON.stringify(originalValue === undefined ? null : originalValue);
        wrap.dataset.originalHadValue = originalValue === undefined ? "0" : "1";
        actions.append(saveBtn, resetBtn);
        wrap.append(input, actions);
        td.appendChild(wrap);
        input.focus();
        input.selectionStart = input.value.length;
        input.selectionEnd = input.value.length;
    };

    const cleanupCustomDom = () => {
        if (!jsonEditorTree) return;
        jsonEditorTree.querySelectorAll(".maint-json-inline-editor").forEach((el) => el.remove());
        jsonEditorTree.querySelectorAll(".maint-json-code-preview").forEach((el) => el.remove());
        jsonEditorTree.querySelectorAll("[data-maint-json-edit-value]").forEach((el) => el.remove());
        jsonEditorTree.querySelectorAll(".jsoneditor-value[data-maint-hidden='1']").forEach((el) => {
            el.style.display = "";
            delete el.dataset.maintHidden;
        });
    };

    const applyEditorDoc = (doc) => {
        if (typeof jsonEditor.update === 'function') {
            jsonEditor.update(doc);
        } else {
            jsonEditor.set(doc);
        }
        cleanupCustomDom();
        markArrayKeys();
        decorateEditableValues();
    };

    const saveValueEdit = (btn) => {
        const wrap = btn.closest(".maint-json-inline-editor");
        if (!wrap || !jsonEditor) return;
        try {
            const path = JSON.parse(wrap.dataset.path || "[]");
            const input = wrap.querySelector(".maint-json-inline-input");
            const doc = jsonEditor.get();
            const originalValue = getAtPath(doc, path);
            const newValue = parseEditedValue(input ? input.value : "", originalValue);
            setAtPath(doc, path, newValue);
            applyEditorDoc(doc);
            setJsonStatus("Value updated (not saved to file yet).", "success");
        } catch (error) {
            setJsonStatus("Could not apply value: " + (error.message || "unknown error"), "error");
        }
    };

    const resetValueEdit = (btn) => {
        const wrap = btn.closest(".maint-json-inline-editor");
        if (!wrap || !jsonEditor) return;
        try {
            const path = JSON.parse(wrap.dataset.path || "[]");
            const originalValue = JSON.parse(wrap.dataset.originalValue || "null");
            const doc = jsonEditor.get();
            setAtPath(doc, path, originalValue);
            applyEditorDoc(doc);
            setJsonStatus("Value reverted.", "success");
        } catch (error) {
            setJsonStatus("Could not revert value: " + (error.message || "unknown error"), "error");
        }
    };

    const openJsonEditor = async (filename) => {
        const loadUrl = benchPanel?.getAttribute("data-maint-bench-load-json-url");
        if (!loadUrl || !filename || !jsonEditorPanel || !jsonEditorTree) return;
        setJsonStatus("Loading " + filename + "...");
        jsonEditorPanel.hidden = false;
        benchLayout?.classList.add("is-editor-open");
        if (jsonFilenameEl) jsonFilenameEl.textContent = filename;
        try {
            const response = await fetch(loadUrl + "?filename=" + encodeURIComponent(filename), {
                headers: { "Accept": "application/json" },
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(result.error || "Could not load benchmark JSON.");

            if (jsonEditor && typeof jsonEditor.destroy === "function") {
                jsonEditor.destroy();
            }
            jsonEditor = null;
            jsonEditorFilename = String(result.filename || filename);

            if (typeof JSONEditor === "undefined") {
                throw new Error("JSON editor library is not loaded.");
            }

            const options = {
                mode: "view",
                mainMenuBar: false,
                navigationBar: true,
                statusBar: true,
                enableSort: false,
                enableTransform: false,
                onEditable() {
                    return false;
                },
                onEvent(node, event) {
                    if (!event || event.type !== "click") return;
                    const editBtn = event.target.closest("[data-maint-json-edit-value]");
                    if (editBtn) {
                        event.preventDefault();
                        event.stopPropagation();
                        beginValueEdit(node, editBtn);
                        return;
                    }
                    const saveBtn = event.target.closest("[data-maint-json-save-value]");
                    if (saveBtn) {
                        event.preventDefault();
                        event.stopPropagation();
                        saveValueEdit(saveBtn);
                        return;
                    }
                    const resetBtn = event.target.closest("[data-maint-json-reset-value]");
                    if (resetBtn) {
                        event.preventDefault();
                        event.stopPropagation();
                        resetValueEdit(resetBtn);
                    }
                }
            };
            jsonEditorOriginal = JSON.parse(JSON.stringify(result.content));
            jsonEditor = new JSONEditor(jsonEditorTree, options, result.content);
            markArrayKeys();
            decorateEditableValues();
            if (jsonEditorObserver) jsonEditorObserver.disconnect();
            if (jsonEditorTree && jsonEditorTree._maintClickHandler) {
                jsonEditorTree.removeEventListener("pointerdown", jsonEditorTree._maintClickHandler, true);
                jsonEditorTree.removeEventListener("click", jsonEditorTree._maintClickHandler, true);
                jsonEditorTree._maintClickHandler = null;
            }
            let decorateTimer = 0;
            jsonEditorObserver = new MutationObserver(() => {
                window.clearTimeout(decorateTimer);
                decorateTimer = window.setTimeout(() => {
                    markArrayKeys();
                    decorateEditableValues();
                }, 0);
            });
            jsonEditorObserver.observe(jsonEditorTree, { childList: true, subtree: true });
            const handleJsonEditorClick = (event) => {
                const editBtn = event.target.closest("[data-maint-json-edit-value]");
                if (editBtn) {
                    event.preventDefault();
                    event.stopPropagation();
                    beginValueEdit(null, editBtn);
                    return;
                }
                const saveBtn = event.target.closest("[data-maint-json-save-value]");
                if (saveBtn) {
                    event.preventDefault();
                    event.stopPropagation();
                    saveValueEdit(saveBtn);
                    return;
                }
                const resetBtn = event.target.closest("[data-maint-json-reset-value]");
                if (resetBtn) {
                    event.preventDefault();
                    event.stopPropagation();
                    resetValueEdit(resetBtn);
                }
            };
            jsonEditorTree._maintClickHandler = handleJsonEditorClick;
            jsonEditorTree.addEventListener("pointerdown", handleJsonEditorClick, true);
            setJsonStatus("Loaded. Edit values only, then save.", "success");
        } catch (error) {
            setJsonStatus(error.message || "Could not load benchmark JSON.", "error");
        }
    };

    jsonSaveButton?.addEventListener("click", async () => {
        const saveUrl = benchPanel?.getAttribute("data-maint-bench-save-json-url");
        if (!saveUrl || !jsonEditor || !jsonEditorFilename) return;
        setJsonStatus("Saving...");
        jsonSaveButton.disabled = true;
        try {
            const content = jsonEditor.get();
            const result = await postMaintJson(saveUrl, { filename: jsonEditorFilename, content: content });
            jsonEditorOriginal = JSON.parse(JSON.stringify(content));
            setJsonStatus("Saved " + (result.filename || jsonEditorFilename) + ".", "success");
        } catch (error) {
            setJsonStatus(error.message || "Could not save benchmark JSON.", "error");
        } finally {
            jsonSaveButton.disabled = false;
        }
    });

    benchPanel?.querySelector("[data-maint-json-reset]")?.addEventListener("click", () => {
        if (!jsonEditor || jsonEditorOriginal === null) return;
        try {
            jsonEditor.set(JSON.parse(JSON.stringify(jsonEditorOriginal)));
            markArrayKeys();
            setJsonStatus("Changes reset to last loaded/saved version.", "success");
        } catch (error) {
            setJsonStatus("Could not reset JSON editor.", "error");
        }
    });

    benchPanel?.querySelectorAll("[data-maint-bench-edit]").forEach((button) => {
        button.addEventListener("click", () => {
            const filename = button.getAttribute("data-filename") || "";
            if (!filename) return;
            void openJsonEditor(filename);
        });
    });

    benchPanel?.querySelectorAll("[data-maint-json-close]").forEach((button) => {
        button.addEventListener("click", closeJsonEditor);
    });

    const postMaintJson = async (url, payload) => {
        const response = await fetch(url, {
            method: "POST",
            headers: {"Content-Type": "application/json", "Accept": "application/json"},
            body: JSON.stringify(payload),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || "Request failed.");
        return result;
    };
    const updateBenchmarkCounts = () => {
        if (!benchPanel) return;
        let total = 0;
        benchPanel.querySelectorAll(".maint-benchmark-group").forEach((group) => {
            const count = group.querySelectorAll("[data-maint-benchmark-row]").length;
            total += count;
            const meta = group.querySelector(".maint-preset-meta");
            if (meta) meta.textContent = count + " file" + (count === 1 ? "" : "s");
            const empty = group.querySelector(".maint-empty");
            if (empty) empty.hidden = count > 0;
            const list = group.querySelector(".benchmark-file-list");
            if (list) list.hidden = count === 0;
        });
        const countEl = benchPanel.querySelector(".maint-panel-count");
        if (countEl) countEl.textContent = total + " file" + (total === 1 ? "" : "s");
    };

    benchPanel?.querySelectorAll("[data-maint-bench-delete]").forEach((button) => {
        button.addEventListener("click", async () => {
            const filename = button.getAttribute("data-filename") || "";
            const url = benchPanel.getAttribute("data-maint-bench-delete-url");
            if (!filename || !url) return;
            if (!window.confirm('Delete benchmark file "' + filename + '" permanently?\n\nThis cannot be undone.')) return;
            button.disabled = true;
            try {
                await postMaintJson(url, { filename });
                button.closest("[data-maint-benchmark-row]")?.remove();
                updateBenchmarkCounts();
            } catch (error) {
                window.alert(error.message || "Delete failed.");
                button.disabled = false;
            }
        });
    });

    benchPanel?.querySelectorAll("[data-maint-bench-remove-answers]").forEach((button) => {
        button.addEventListener("click", async () => {
            const filename = button.getAttribute("data-filename") || "";
            const url = benchPanel.getAttribute("data-maint-bench-remove-answers-url");
            if (!filename || !url) return;
            if (!window.confirm('Remove all answers from "' + filename + '"?\n\nThe file will be kept and moved to Created.')) return;
            button.disabled = true;
            try {
                await postMaintJson(url, { filename });
                window.location.reload();
            } catch (error) {
                window.alert(error.message || "Remove answers failed.");
                button.disabled = false;
            }
        });
    });

    benchPanel?.querySelectorAll("[data-maint-bench-remove-scores]").forEach((button) => {
        button.addEventListener("click", async () => {
            const filename = button.getAttribute("data-filename") || "";
            const url = benchPanel.getAttribute("data-maint-bench-remove-scores-url");
            if (!filename || !url) return;
            if (!window.confirm('Remove all scores from "' + filename + '"?\n\nAnswers will be kept and the file will move to Answered.')) return;
            button.disabled = true;
            try {
                await postMaintJson(url, { filename });
                window.location.reload();
            } catch (error) {
                window.alert(error.message || "Remove scores failed.");
                button.disabled = false;
            }
        });
    });

    const deleteUrl = document.querySelector("[data-maint-delete-url]")?.getAttribute("data-maint-delete-url");
    document.querySelectorAll("[data-maint-delete-profile]").forEach((button) => {
        button.addEventListener("click", async () => {
            const provider = button.getAttribute("data-provider") || "";
            const modelName = button.getAttribute("data-model-name") || "";
            const profileKey = button.getAttribute("data-profile-key") || "";
            const profileHash = button.getAttribute("data-profile-hash") || "";
            if (!deleteUrl || !provider || !modelName || !profileKey) return;

            const confirmed = window.confirm(
                `Delete preset profile "${profileHash}" for model "${modelName}"?\n\nThis will permanently delete this model-preset data from the local database.`
            );
            if (!confirmed) return;

            button.disabled = true;
            try {
                const response = await fetch(deleteUrl, {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({
                        provider,
                        model_name: modelName,
                        profile_key: profileKey,
                    }),
                });
                const payload = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(payload.error || "Delete failed.");
                }

                const row = button.closest("tr");
                const panel = button.closest("[data-maint-tab-panel]");
                const group = button.closest("[data-maint-tabs]");
                const family = button.closest(".maint-family");
                row?.remove();

                if (panel && !panel.querySelector("tbody tr")) {
                    const tabId = panel.getAttribute("aria-labelledby");
                    const tab = tabId ? group?.querySelector(`#${CSS.escape(tabId)}`) : null;
                    panel.remove();
                    tab?.remove();
                    const firstTab = group?.querySelector("[data-maint-tab]");
                    if (firstTab) {
                        firstTab.dispatchEvent(new MouseEvent("click", {bubbles: true}));
                    }
                }

                if (family && !family.querySelector("[data-maint-tab-panel]")) {
                    family.remove();
                }
            } catch (error) {
                window.alert(error.message || "Delete failed.");
                button.disabled = false;
            }
        });
    });

    const restorePresetName = (el, name, hash) => {
        el.textContent = name || hash;
        if (name) {
            el.classList.add("is-named");
            el.title = `Hash: ${hash} (double-click to edit name)`;
        } else {
            el.classList.remove("is-named");
            el.title = "Double-click to add a friendly preset name";
        }
    };

    const presetNameUrl = document.querySelector("[data-maint-preset-name-url]")?.getAttribute("data-maint-preset-name-url");
    document.querySelectorAll("[data-maint-preset-name]").forEach((el) => {
        el.addEventListener("dblclick", () => {
            if (el.querySelector("input")) return;
            const provider = el.getAttribute("data-provider") || "";
            const modelName = el.getAttribute("data-model-name") || "";
            const profileKey = el.getAttribute("data-profile-key") || "";
            const profileHash = el.getAttribute("data-profile-hash") || "";
            const currentName = el.getAttribute("data-profile-name") || "";
            if (!presetNameUrl || !provider || !modelName || !profileKey) return;

            const input = document.createElement("input");
            input.type = "text";
            input.className = "maint-hash-input";
            input.maxLength = 80;
            input.value = currentName;
            input.placeholder = profileHash;
            el.textContent = "";
            el.appendChild(input);
            input.focus();
            input.select();

            let done = false;
            const finish = async (save) => {
                if (done) return;
                done = true;
                const newName = input.value.trim();
                if (!save) {
                    restorePresetName(el, currentName, profileHash);
                    return;
                }
                try {
                    const payload = await postJson(presetNameUrl, {
                        provider,
                        model_name: modelName,
                        profile_key: profileKey,
                        preset_name: newName,
                    });
                    const savedName = (payload && payload.preset_name) || "";
                    el.setAttribute("data-profile-name", savedName);
                    restorePresetName(el, savedName, profileHash);
                } catch (error) {
                    window.alert(error.message || "Could not save preset name.");
                    restorePresetName(el, currentName, profileHash);
                }
            };

            input.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    input.blur();
                } else if (event.key === "Escape") {
                    event.preventDefault();
                    finish(false);
                }
            });
            input.addEventListener("blur", () => finish(true));
        });
    });

    const setupConversationEditors = () => {
        const panel = document.querySelector("#maint-feature-conversations");
        if (!panel || !window.JSONEditor) return;
        const loadSavedUrl = panel.getAttribute("data-maint-saved-chat-load-url");
        const saveSavedUrl = panel.getAttribute("data-maint-saved-chat-save-url");
        const deleteSavedUrl = panel.getAttribute("data-maint-saved-chat-delete-url");
        const loadExportedUrl = panel.getAttribute("data-maint-exported-chat-load-url");
        const saveExportedUrl = panel.getAttribute("data-maint-exported-chat-save-url");
        const deleteExportedUrl = panel.getAttribute("data-maint-exported-chat-delete-url");

        const postJson = async (url, payload) => {
            const response = await fetch(url, {
                method: "POST",
                headers: {"Content-Type": "application/json", "Accept": "application/json"},
                body: JSON.stringify(payload),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(result.error || "Request failed.");
            return result;
        };

        const setupOne = (editorWrap, kind, name) => {
            const treeEl = editorWrap.querySelector("[data-maint-conversation-json-tree]");
            const filenameEl = editorWrap.querySelector("[data-maint-conversation-json-filename]");
            const statusEl = editorWrap.querySelector("[data-maint-conversation-json-status]");
            const saveBtn = editorWrap.querySelector("[data-maint-conversation-json-save]");
            const resetBtn = editorWrap.querySelector("[data-maint-conversation-json-reset]");
            if (!treeEl) return;
            let editor = null;
            let original = null;
            let currentName = name;

            const setStatus = (message, type = "") => {
                if (!statusEl) return;
                statusEl.textContent = message || "";
                statusEl.classList.toggle("is-error", type === "error");
                statusEl.classList.toggle("is-success", type === "success");
            };

            const markArrayKeys = () => {
                treeEl.querySelectorAll(".jsoneditor-field").forEach((field) => {
                    const row = field.closest("tr");
                    if (!row) return;
                    const isArray = Boolean(row.querySelector(".jsoneditor-value.jsoneditor-array") || row.querySelector(".jsoneditor-array") || row.querySelector("[title='array']"));
                    field.classList.toggle("jsoneditor-highlight-array", isArray);
                });
            };

            const getAtPath = (doc, path) => {
                let cur = doc;
                for (const key of (path || [])) {
                    if (cur == null) return undefined;
                    cur = cur[key];
                }
                return cur;
            };

            const setAtPath = (doc, path, value) => {
                if (!Array.isArray(path) || path.length === 0) return value;
                let cur = doc;
                for (let i = 0; i < path.length - 1; i += 1) {
                    cur = cur[path[i]];
                    if (cur == null) return doc;
                }
                cur[path[path.length - 1]] = value;
                return doc;
            };

            const collectJsonEditorNodes = (node, out = []) => {
                if (!node) return out;
                out.push(node);
                const children = node.childs || node.children || [];
                for (const child of children) collectJsonEditorNodes(child, out);
                return out;
            };

            const getPathFromEditorNodeDom = (el) => {
                if (!editor || !el) return null;
                const root = editor.node || null;
                if (!root) return null;
                const nodes = collectJsonEditorNodes(root, []);
                for (const node of nodes) {
                    const dom = node.dom || {};
                    const valueEl = dom.value || dom.valueLabel || null;
                    const tr = dom.tr || null;
                    if (valueEl === el || (tr && tr.contains(el) && valueEl && (valueEl === el || el.closest('.jsoneditor-value') === valueEl))) {
                        if (typeof node.getPath === "function") return node.getPath();
                        const p = [];
                        let cur = node;
                        while (cur && cur.parent) {
                            if (cur.field !== undefined) p.unshift(cur.field);
                            else if (cur.index !== undefined) p.unshift(cur.index);
                            cur = cur.parent;
                        }
                        return p;
                    }
                }
                return null;
            };

            const getPathFromValueElement = (el) => {
                const byNode = getPathFromEditorNodeDom(el);
                if (byNode && Array.isArray(byNode)) return byNode;
                const path = [];
                let row = el.closest("tr");
                while (row) {
                    let rowField = null;
                    const tds = Array.from(row.children || []);
                    for (const td of tds) {
                        if (!td.classList || !td.classList.contains("jsoneditor-tree")) continue;
                        const candidate = Array.from(td.children || []).find((child) =>
                            child.classList && (child.classList.contains("jsoneditor-field") || child.classList.contains("jsoneditor-readonly"))
                        );
                        if (candidate) { rowField = candidate; break; }
                    }
                    if (rowField) {
                        const raw = (rowField.textContent || "").trim();
                        if (raw !== "") {
                            if (/^\d+$/.test(raw) && rowField.classList.contains("jsoneditor-readonly")) {
                                path.unshift(Number(raw));
                            } else {
                                path.unshift(raw);
                            }
                        }
                    }
                    const table = row.parentElement ? row.parentElement.closest("table.jsoneditor-tree") : null;
                    const parentTd = table ? table.closest("td.jsoneditor-tree") : null;
                    row = parentTd ? parentTd.closest("tr") : null;
                }
                return path;
            };

            const closeInlineEditors = () => {
                treeEl.querySelectorAll(".maint-json-inline-editor").forEach((el) => el.remove());
                treeEl.querySelectorAll(".maint-json-code-preview").forEach((el) => {
                    const td = el.closest("td");
                    const val = td?.querySelector(".jsoneditor-value");
                    if (val) { val.style.display = ""; delete val.dataset.maintHidden; }
                    el.remove();
                });
            };

            const getCodeRenderInfo = (path, value) => {
                if (typeof value !== "string") return null;
                const looksLikeCode = value.includes("```") || (value.includes("\n") && (value.includes("def ") || value.includes("function ") || value.includes("class ") || value.includes("<") || value.includes("{")));
                if (!looksLikeCode) return null;
                const fence = value.match(/```([\w+-]*)\n([\s\S]*?)```/);
                if (fence) return { language: fence[1] || "", code: fence[2] };
                return { language: "", code: value };
            };

            const renderCodeBlock = (valueEl, info) => {
                let preview = valueEl.parentElement.querySelector(".maint-json-code-preview");
                if (!preview) {
                    preview = document.createElement("pre");
                    preview.className = "maint-json-code-preview";
                    const code = document.createElement("code");
                    preview.appendChild(code);
                    valueEl.parentElement.insertBefore(preview, valueEl);
                }
                const codeEl = preview.querySelector("code");
                codeEl.textContent = info.code;
                preview.dataset.lang = info.language || "";
                valueEl.style.display = "none";
                valueEl.dataset.maintHidden = "1";
            };

            const decorateEditableValues = () => {
                if (!editor) return;
                let doc;
                try { doc = editor.get(); } catch (_error) { return; }
                treeEl.querySelectorAll("tr").forEach((row) => {
                    const valueEl = row.querySelector(".jsoneditor-value");
                    if (!valueEl) return;
                    const isPrimitive = valueEl.classList.contains("jsoneditor-string")
                        || valueEl.classList.contains("jsoneditor-number")
                        || valueEl.classList.contains("jsoneditor-boolean")
                        || valueEl.classList.contains("jsoneditor-null");
                    const valueTd = valueEl.closest("td");
                    if (!isPrimitive || !valueTd) return;
                    if (valueTd.querySelector(".maint-json-inline-editor")) return;

                    const path = getPathFromValueElement(valueEl);
                    const value = getAtPath(doc, path);
                    const codeInfo = getCodeRenderInfo(path, value);
                    if (codeInfo) {
                        renderCodeBlock(valueEl, codeInfo);
                    } else {
                        const existing = valueTd.querySelector(".maint-json-code-preview");
                        if (existing) existing.remove();
                        if (valueEl.dataset.maintHidden === "1" && !valueTd.querySelector(".maint-json-inline-editor")) {
                            valueEl.style.display = "";
                            delete valueEl.dataset.maintHidden;
                        }
                        if (typeof value === "string" && (value.includes("\n") || value.includes("\t"))) {
                            // Display real line breaks in tree view.
                            valueEl.style.whiteSpace = "pre-wrap";
                            valueEl.textContent = value;
                        }
                    }

                    let btn = valueTd.querySelector("[data-maint-json-edit-value]");
                    if (!btn) {
                        btn = document.createElement("button");
                        btn.type = "button";
                        btn.className = "maint-json-edit-btn";
                        btn.setAttribute("data-maint-json-edit-value", "1");
                        btn.title = "Edit value";
                        btn.setAttribute("aria-label", "Edit value");
                        btn.textContent = "✎";
                        valueTd.appendChild(btn);
                    }
                    btn.dataset.path = JSON.stringify(path);
                });
            };

            const openInlineEditor = (valueEl) => {
                if (!editor || !valueEl) return;
                const td = valueEl.closest("td");
                if (!td || td.querySelector(".maint-json-inline-editor")) return;
                const path = getPathFromValueElement(valueEl);
                let doc;
                try { doc = editor.get(); } catch (_error) { return; }
                const current = getAtPath(doc, path);
                if (current === undefined || (current !== null && typeof current === "object")) return;
                const codePreview = td.querySelector('.maint-json-code-preview');
                const rawValue = typeof current === "string" ? current : (JSON.stringify(current) ?? String(current));
                const wrap = document.createElement("div");
                wrap.className = "maint-json-inline-editor";
                wrap.innerHTML = `
                    <textarea class="maint-json-inline-input" rows="6"></textarea>
                    <div class="maint-json-inline-actions">
                        <button type="button" class="maint-json-inline-btn maint-json-inline-btn--save" data-maint-inline-save title="Save value" aria-label="Save value">💾</button>
                        <button type="button" class="maint-json-inline-btn maint-json-inline-btn--reset" data-maint-inline-reset title="Reset value" aria-label="Reset value">↺</button>
                        <button type="button" class="maint-json-inline-btn" data-maint-inline-cancel title="Cancel" aria-label="Cancel">✕</button>
                    </div>
                `;
                const textarea = wrap.querySelector("textarea");
                textarea.value = rawValue;
                textarea.rows = Math.min(24, Math.max(6, String(rawValue).split("\n").length + 1));
                valueEl.style.display = "none";
                valueEl.dataset.maintHidden = "1";
                if (codePreview) codePreview.style.display = "none";
                td.appendChild(wrap);
                textarea.focus();

                wrap.querySelector("[data-maint-inline-cancel]").addEventListener("click", () => {
                    wrap.remove();
                    if (codePreview) { codePreview.style.display = ""; }
                    else { valueEl.style.display = ""; delete valueEl.dataset.maintHidden; }
                });
                wrap.querySelector("[data-maint-inline-reset]").addEventListener("click", () => {
                    textarea.value = rawValue;
                });
                wrap.querySelector("[data-maint-inline-save]").addEventListener("click", () => {
                    let nextValue = textarea.value;
                    if (typeof current === "number") {
                        const num = Number(nextValue);
                        if (!Number.isFinite(num)) { setStatus("Invalid number value.", "error"); return; }
                        nextValue = num;
                    } else if (typeof current === "boolean") {
                        if (nextValue !== "true" && nextValue !== "false") { setStatus("Boolean value must be true or false.", "error"); return; }
                        nextValue = nextValue === "true";
                    } else if (current === null) {
                        if (nextValue !== "null") { setStatus("Null value must be null.", "error"); return; }
                        nextValue = null;
                    }
                    try {
                        const docNow = editor.get();
                        setAtPath(docNow, path, nextValue);
                        editor.set(docNow);
                        markArrayKeys();
                        decorateEditableValues();
                        setStatus("Value updated in editor. Click Save JSON to persist.", "success");
                    } catch (error) {
                        setStatus("Could not update value.", "error");
                    }
                });
            };

            let observer = null;
            const initEditor = (content) => {
                if (observer) { observer.disconnect(); observer = null; }
                if (editor && typeof editor.destroy === "function") editor.destroy();
                treeEl.innerHTML = "";
                editor = new window.JSONEditor(treeEl, {
                    mode: "tree",
                    modes: ["tree", "view"],
                    mainMenuBar: false,
                    navigationBar: false,
                    statusBar: false,
                    enableSort: false,
                    enableTransform: false,
                    onEditable() {
                        return false;
                    },
                    onChangeJSON: () => { markArrayKeys(); decorateEditableValues(); }
                });
                editor.set(content);
                original = JSON.parse(JSON.stringify(content));
                const decorateAll = () => {
                    if (observer) observer.disconnect();
                    markArrayKeys();
                    decorateEditableValues();
                    if (observer) observer.observe(treeEl, { childList: true, subtree: true });
                };
                observer = new MutationObserver(() => { decorateAll(); });
                decorateAll();
                treeEl.onclick = (event) => {
                    const editBtn = event.target.closest("[data-maint-json-edit-value]");
                    if (editBtn) {
                        event.preventDefault();
                        event.stopPropagation();
                        const row = editBtn.closest("tr");
                        const valueEl = row?.querySelector(".jsoneditor-value");
                        if (valueEl) openInlineEditor(valueEl);
                        return;
                    }
                    const valueEl = event.target.closest(".jsoneditor-value.jsoneditor-string, .jsoneditor-value.jsoneditor-number, .jsoneditor-value.jsoneditor-boolean, .jsoneditor-value.jsoneditor-null");
                    if (valueEl && treeEl.contains(valueEl)) {
                        event.preventDefault();
                        event.stopPropagation();
                        openInlineEditor(valueEl);
                    }
                };
            };

            const load = async () => {
                const url = kind === "saved" ? loadSavedUrl : loadExportedUrl;
                if (!url) return;
                setStatus("Loading...");
                try {
                    const q = kind === "saved" ? `name=${encodeURIComponent(currentName)}` : `filename=${encodeURIComponent(currentName)}`;
                    const response = await fetch(`${url}?${q}`, { headers: { "Accept": "application/json" } });
                    const result = await response.json().catch(() => ({}));
                    if (!response.ok) throw new Error(result.error || "Could not load JSON.");
                    initEditor(result.content);
                    if (filenameEl) filenameEl.textContent = currentName;
                    setStatus("");
                } catch (error) {
                    setStatus(error.message || "Could not load JSON.", "error");
                }
            };

            saveBtn?.addEventListener("click", async () => {
                if (!editor) return;
                const url = kind === "saved" ? saveSavedUrl : saveExportedUrl;
                if (!url) return;
                setStatus("Saving...");
                saveBtn.disabled = true;
                try {
                    const content = editor.get();
                    const payload = kind === "saved"
                        ? { name: currentName, content }
                        : { filename: currentName, content };
                    await postJson(url, payload);
                    original = JSON.parse(JSON.stringify(content));
                    setStatus("Saved " + currentName + ".", "success");
                } catch (error) {
                    setStatus(error.message || "Could not save JSON.", "error");
                } finally {
                    saveBtn.disabled = false;
                }
            });

            resetBtn?.addEventListener("click", () => {
                if (!editor || original === null) return;
                try {
                    editor.set(JSON.parse(JSON.stringify(original)));
                    markArrayKeys();
                    decorateEditableValues();
                    setStatus("Changes reset to last loaded/saved version.", "success");
                } catch (error) {
                    setStatus("Could not reset JSON editor.", "error");
                }
            });

            return { load, setName: (n) => { currentName = n; if (filenameEl) filenameEl.textContent = n; }, hasEditor: () => Boolean(editor) };
        };

        panel.querySelectorAll("[data-maint-conversation-editor]").forEach((wrap) => {
            const kind = wrap.getAttribute("data-maint-conversation-editor");
            const tabPanel = wrap.closest("[data-maint-tab-panel]");
            const tabId = tabPanel?.getAttribute("aria-labelledby");
            const tab = tabId ? panel.querySelector(`#${CSS.escape(tabId)}`) : null;
            const name = tab?.getAttribute("data-conversation-name") || wrap.querySelector("[data-maint-conversation-json-tree]")?.getAttribute("data-conversation-name") || "";
            const api = setupOne(wrap, kind, name);
            if (!api) return;
            wrap._maintJsonApi = api;
            // Load when tab is active/visible initially.
            if (tabPanel && !tabPanel.hidden) {
                void api.load();
            }
        });

        // Load editor when a conversation tab becomes active.
        panel.querySelectorAll("[data-maint-conversation-tab]").forEach((tab) => {
            tab.addEventListener("click", (event) => {
                if (event.target.closest("[data-maint-conversation-delete]")) return;
                const panelId = tab.getAttribute("aria-controls");
                const tabPanel = panelId ? panel.querySelector(`#${CSS.escape(panelId)}`) : null;
                const editorWrap = tabPanel?.querySelector("[data-maint-conversation-editor]");
                const api = editorWrap?._maintJsonApi;
                const name = tab.getAttribute("data-conversation-name") || "";
                if (api) {
                    api.setName(name);
                    void api.load();
                }
            });
        });

        panel.addEventListener("click", async (event) => {
            const deleteBtn = event.target.closest("[data-maint-conversation-delete]");
            if (!deleteBtn) return;
            event.preventDefault();
            event.stopPropagation();
            const kind = deleteBtn.getAttribute("data-maint-conversation-delete") || "";
            const name = deleteBtn.getAttribute("data-conversation-name") || "";
            const isSaved = kind === "saved";
            const url = isSaved ? deleteSavedUrl : deleteExportedUrl;
            if (!url || !name) return;
            const label = isSaved ? "saved chat" : "exported chat file";
            const ok = window.confirm(`Delete ${label} "${name}" permanently?\n\nThis cannot be undone.`);
            if (!ok) return;
            deleteBtn.disabled = true;
            try {
                const payload = isSaved ? { name } : { filename: name };
                await postJson(url, payload);
                const tab = deleteBtn.closest("[data-maint-tab]");
                const panelId = tab?.getAttribute("aria-controls");
                const tabPanel = panelId ? panel.querySelector(`#${CSS.escape(panelId)}`) : null;
                const tabList = tab?.parentElement;
                const wasActive = tab?.classList.contains("is-active");
                tab?.remove();
                tabPanel?.remove();
                if (tabList) {
                    const remainingTabs = [...tabList.querySelectorAll("[data-maint-tab]")];
                    if (wasActive && remainingTabs.length) {
                        remainingTabs[0].click();
                    }
                    const group = tabList.closest("[data-maint-conversation-group]");
                    const groupCount = group?.querySelector(".maint-preset-meta");
                    if (groupCount) {
                        const n = remainingTabs.length;
                        groupCount.textContent = isSaved ? `${n} chat${n === 1 ? "" : "s"}` : `${n} file${n === 1 ? "" : "s"}`;
                    }
                    if (!remainingTabs.length) {
                        const body = group?.querySelector(".maint-family-body");
                        if (body) {
                            body.innerHTML = `<p class="maint-empty">${isSaved ? "No saved chats found." : "No exported chat JSON files found in <code>Exported-chat</code>."}</p>`;
                        }
                    }
                }
                const savedCount = panel.querySelectorAll('[data-maint-conversation-tab="saved"]').length;
                const exportedCount = panel.querySelectorAll('[data-maint-conversation-tab="exported"]').length;
                const countEl = panel.querySelector(".maint-panel-count");
                if (countEl) countEl.textContent = `${savedCount} saved • ${exportedCount} exported`;
            } catch (error) {
                window.alert(error.message || "Delete failed.");
                deleteBtn.disabled = false;
            }
        });

        panel.querySelectorAll("details.maint-family[data-maint-conversation-group]").forEach((details) => {
            details.addEventListener("toggle", () => {
                if (!details.open) return;
                const activeTab = details.querySelector("[data-maint-conversation-tab].is-active") || details.querySelector("[data-maint-conversation-tab]");
                const panelId = activeTab?.getAttribute("aria-controls");
                const tabPanel = panelId ? panel.querySelector(`#${CSS.escape(panelId)}`) : null;
                const editorWrap = tabPanel?.querySelector("[data-maint-conversation-editor]");
                const api = editorWrap?._maintJsonApi;
                const name = activeTab?.getAttribute("data-conversation-name") || "";
                if (api && name && !api.hasEditor()) {
                    api.setName(name);
                    void api.load();
                }
            });
        });
    };

    setupConversationEditors();
})();