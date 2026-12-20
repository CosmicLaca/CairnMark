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

    const placeTooltip = (info, event) => {
        const tooltip = info.querySelector(".maint-info-tooltip");
        if (!tooltip) return;
        const rect = info.getBoundingClientRect();
        const margin = 16;
        const width = Math.min(544, window.innerWidth - margin * 2);
        const anchorX = event && typeof event.clientX === "number" ? event.clientX : rect.right;
        const anchorY = event && typeof event.clientY === "number" ? event.clientY : rect.bottom;
        let left = anchorX + 14;
        if (left + width > window.innerWidth - margin) {
            left = window.innerWidth - margin - width;
        }
        if (left < margin) left = margin;
        tooltip.style.width = `${width}px`;
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${anchorY + 14}px`;
        tooltip.style.bottom = "auto";

        const tooltipRect = tooltip.getBoundingClientRect();
        const overflowBottom = tooltipRect.bottom - (window.innerHeight - margin);
        if (overflowBottom > 0 && anchorY > tooltipRect.height + 14 + margin) {
            tooltip.style.top = "auto";
            tooltip.style.bottom = `${window.innerHeight - anchorY + 14}px`;
        }
    };

    infos.forEach((info) => {
        const tooltip = info.querySelector(".maint-info-tooltip");
        if (tooltip) formatPresetTooltip(tooltip);

        info.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
        });
        info.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
        });
        info.addEventListener("mouseenter", (event) => placeTooltip(info, event));
        info.addEventListener("focus", () => placeTooltip(info));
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
