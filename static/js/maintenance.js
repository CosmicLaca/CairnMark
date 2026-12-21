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
            placeTooltip(info);
            info.classList.add("is-open");
        };
        const close = () => {
            window.clearTimeout(hideTimer);
            hideTimer = window.setTimeout(() => info.classList.remove("is-open"), 300);
        };
        const cancelClose = () => window.clearTimeout(hideTimer);

        info.addEventListener("click", (event) => {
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
            tab.addEventListener("click", () => activate(tab));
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
        const cells = Array.from(row.children);
        const hashText = row.querySelector(".maint-hash-text");
        if (hashText) hashText.textContent = profile.hash || "";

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
})();
