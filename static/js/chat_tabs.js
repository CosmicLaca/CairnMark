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
            // Hidden panels have no layout, so scroll only after the panel
            // becomes visible. Reading scrollHeight forces the needed layout.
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
                // Keep typing keys away from the tab bar's activation handler.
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

        const updateAddVisibility = () => {
            addButton.hidden = tabs().length >= MAX_TABS;
        };

        const createTab = () => {
            if (tabs().length >= MAX_TABS) return;
            labelCounter += 1;
            const tabId = window.crypto && typeof window.crypto.randomUUID === "function"
                ? window.crypto.randomUUID()
                : String(++tabIdCounter + 1000);
            const label = "Chat " + labelCounter;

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
            activate(tab);
        };

        bar.addEventListener("click", (event) => {
            const settingsButton = event.target.closest("[data-chat-tab-settings]");
            if (settingsButton) {
                event.stopPropagation();
                // Front-end only placeholder for per-tab settings.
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