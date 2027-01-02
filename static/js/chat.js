(() => {
    "use strict";

    const api = window.CairnmarkApi;
    const processCoordinator = window.CairnmarkBenchmarkProcess;
    const reserveModelProvider = (model, owner) => {
        if (!processCoordinator) return { provider: "" };
        return processCoordinator.acquireLocalProvider(model, owner, true);
    };
    const firstHistoryEl = document.querySelector("[data-chat-history]") || document.querySelector(".chat-history");
    let activeChatHistory = firstHistoryEl;
    const createChatEmptyState = () => {
        const element = document.createElement("div");
        element.className = "chat-empty-state";
        element.dataset.chatEmpty = "";
        element.innerHTML =
            '<span class="chat-empty-mark" aria-hidden="true">◇</span>' +
            "<strong>Conversation ready</strong>" +
            "<p>Choose an active model in the setup panel, then write the first message below.</p>";
        return element;
    };

    let activeEmptyStateEl = activeChatHistory
        ? (activeChatHistory.querySelector("[data-chat-empty]") || createChatEmptyState())
        : createChatEmptyState();
    window.setActiveChatHistory = (history) => {
        if (history) activeChatHistory = history;
        activeEmptyStateEl = activeChatHistory
            ? (activeChatHistory.querySelector("[data-chat-empty]") || createChatEmptyState())
            : createChatEmptyState();
        if (typeof window.__updateChatRequestJumper === "function") {
            window.__updateChatRequestJumper();
        }
    };
    const currentTabUuid = () => (
        typeof window.getActiveTabUuid === "function"
            ? window.getActiveTabUuid()
            : ""
    );
    const inputEl = document.querySelector("[data-chat-input]");
    const sendBtn = document.querySelector("[data-chat-send]");
    const modelSelect = document.querySelector("[data-chat-model]");
    const systemPromptEl = document.querySelector("[data-chat-system-prompt]");
    const tempEl = document.querySelector("[data-chat-temperature]");
    const topPEl = document.querySelector("[data-chat-top-p]");
    const topKEl = document.querySelector("[data-chat-top-k]");
    const minPEl = document.querySelector("[data-chat-min-p]");
    const seedEl = document.querySelector("[data-chat-seed]");
    const seedSwitch = document.querySelector("[data-chat-seed-switch]");
    const historyLimitEl = document.querySelector("[data-chat-history-limit]");
    const historySwitch = document.querySelector("[data-chat-history-switch]");
    document.querySelectorAll("[data-quality-deg]").forEach((badge) => {
        const degrees = Number(badge.dataset.qualityDeg);
        if (Number.isFinite(degrees)) {
            badge.style.setProperty("--quality-deg", `${degrees}deg`);
        }
    });
    document.addEventListener("error", (event) => {
        const image = event.target.closest?.("[data-chat-preview-image]");
        if (!image) return;
        const frame = image.parentElement;
        frame?.classList.add("is-broken");
        const broken = document.createElement("span");
        broken.className = "chat-user-preview--broken";
        broken.textContent = "🔗";
        image.replaceWith(broken);
    }, true);
    document.addEventListener("click", (event) => {
        const button = event.target.closest?.("[data-chat-message-action]");
        if (!button) return;
        const action = button.dataset.chatMessageAction;
        const content = button.closest(".chat-message")?.querySelector(".chat-content");
        if (action === "copy") {
            if (content) {
                navigator.clipboard.writeText(
                    content.getAttribute("data-raw") || content.textContent
                ).catch(() => {});
            }
            button.classList.add("is-copied");
            window.setTimeout(() => button.classList.remove("is-copied"), 1500);
        } else if (action === "reuse" && content && inputEl) {
            inputEl.value = content.getAttribute("data-raw") || content.textContent;
            inputEl.focus();
        } else if (action === "delete-compacted") {
            window.deleteLastCompacted?.();
        } else if (action === "delete-request") {
            const messageEl = button.closest(".chat-message");
            const messageId = messageEl?.dataset.messageId;
            if (!messageId) return;
            button.disabled = true;
            fetch("/chat/delete_request", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({message_id: Number(messageId)}),
            })
                .then((response) => response.json().catch(() => ({})).then((payload) => ({response, payload})))
                .then(({response, payload}) => {
                    if (!response.ok || !payload.deleted) {
                        throw new Error(payload.error || "Delete failed.");
                    }
                    window.deleteChatRequestElements?.(messageId);
                    const savedChatSelect = document.querySelector("[data-chat-saved]");
                    if (savedChatSelect) savedChatSelect.value = "";
                })
                .catch((error) => {
                    window.alert(error.message || "Delete failed.");
                    button.disabled = false;
                });
        } else if (action === "branch-tab") {
            const messageEl = button.closest(".chat-message");
            if (!messageEl) return;
            const sourceHistory = messageEl.closest(".chat-history");
            const sourceTabPanel = messageEl.closest("[data-chat-tab-panel]");
            const sourceTabUuid = sourceTabPanel?.dataset.chatTabIndex || window.getActiveTabUuid?.() || "";
            if (!sourceHistory || !sourceTabUuid) return;
            button.disabled = true;
            (async () => {
                const userMessages = Array.from(sourceHistory.querySelectorAll(".chat-message--user"));
                const cutoff = userMessages.indexOf(messageEl);
                if (cutoff < 0) throw new Error("Request not found.");

                const keepIds = [];
                const cloneNodes = [];
                for (let i = 0; i <= cutoff; i += 1) {
                    const userEl = userMessages[i];
                    const userId = String(userEl.dataset.messageId || "").trim();
                    const isExcluded = userEl.classList.contains("chat-message--history-excluded-user")
                        || userEl.classList.contains("chat-message--history-excluded");
                    if (isExcluded) continue;

                    if (userId) keepIds.push(userId);
                    cloneNodes.push(userEl.cloneNode(true));

                    const assistants = userId
                        ? Array.from(sourceHistory.querySelectorAll(`.chat-message--assistant[data-parent="${CSS.escape(userId)}"]`))
                        : [];
                    let selected = null;
                    if (assistants.length) {
                        selected = assistants.find((el) => {
                            const panel = el.closest(".chat-response-tab-panel");
                            return panel ? panel.classList.contains("is-active") : true;
                        }) || assistants[0];
                    } else {
                        // Fallback: next assistant sibling block after this user in DOM order.
                        let next = userEl.nextElementSibling;
                        while (next) {
                            if (next.classList.contains("chat-message--user")) break;
                            if (next.classList.contains("chat-message--assistant")) {
                                selected = next;
                                break;
                            }
                            const nestedAssistant = next.querySelector?.(".chat-response-tab-panel.is-active .chat-message--assistant, .chat-message--assistant");
                            if (nestedAssistant) { selected = nestedAssistant; break; }
                            next = next.nextElementSibling;
                        }
                    }
                    if (selected) {
                        const selectedId = String(selected.dataset.messageId || "").trim();
                        if (selectedId) keepIds.push(selectedId);
                        cloneNodes.push(selected.cloneNode(true));
                    }
                }

                if (!keepIds.length) throw new Error("No messages to branch.");

                const payload = await api.json("/chat/tabs/branch", {
                    method: "POST",
                    body: {
                        source_tab_uuid: sourceTabUuid,
                        keep_message_ids: keepIds,
                        name: `Branch ${new Date().toLocaleTimeString()}`,
                    },
                });
                const tab = payload.tab || {};
                const tabId = String(tab.uuid || "").trim();
                if (!tabId) throw new Error("Branch tab was not created.");

                const created = window.createChatTabElement?.({ activate: false, tabId, label: tab.name || "Branch" });
                if (!created || !created.history) throw new Error("Could not create tab UI.");
                const historyEl = created.history;
                historyEl.replaceChildren();
                for (const node of cloneNodes) {
                    node.querySelectorAll(".chat-response-tabs, .chat-response-tab-bar").forEach((el) => el.remove());
                    node.classList.remove("chat-search-current", "chat-search-hidden", "chat-search-target", "chat-request-preview-active");
                    node.removeAttribute("data-message-id");
                    node.dataset.messageId = "";
                    node.querySelectorAll("[data-message-id]").forEach((el) => {
                        el.removeAttribute("data-message-id");
                        if (el.dataset) el.dataset.messageId = "";
                    });
                    node.querySelectorAll("[data-parent]").forEach((el) => {
                        el.removeAttribute("data-parent");
                        if (el.dataset) el.dataset.parent = "";
                    });
                    historyEl.appendChild(node);
                }
                if (!historyEl.children.length) {
                    const empty = document.createElement("div");
                    empty.className = "chat-empty-state";
                    empty.dataset.chatEmpty = "";
                    empty.innerHTML = '<span class="chat-empty-mark" aria-hidden="true">◇</span><strong>Conversation ready</strong><p>Choose an active model in the setup panel, then write the first message below.</p>';
                    historyEl.appendChild(empty);
                }
                historyEl.scrollTop = 0;
                window.syncChatSearchAvailability?.();
            })().catch((error) => {
                window.alert(error?.message || "Could not create branch tab.");
            }).finally(() => {
                button.disabled = false;
            });
        } else if (action === "delete-response") {
            const messageEl = button.closest(".chat-message");
            const messageId = messageEl?.dataset.messageId;
            if (!messageId) return;
            button.disabled = true;
            fetch("/chat/delete_response", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({message_id: Number(messageId)}),
            })
                .then((response) => response.json().catch(() => ({})).then((payload) => ({response, payload})))
                .then(({response, payload}) => {
                    if (!response.ok || !payload.deleted) {
                        throw new Error(payload.error || "Delete failed.");
                    }
                    window.deleteAssistantResponseElement?.(messageId);
                    const savedChatSelect = document.querySelector("[data-chat-saved]");
                    if (savedChatSelect && savedChatSelect.value) {
                        savedChatSelect.value = "";
                    }
                })
                .catch((error) => {
                    window.alert(error.message || "Delete failed.");
                    button.disabled = false;
                });
        } else if (action === "edit-request") {
            const messageEl = button.closest(".chat-message");
            if (!messageEl || messageEl.querySelector(".chat-request-edit-wrap")) return;
            const contentEl = messageEl.querySelector(".chat-content");
            if (!contentEl) return;
            const raw = contentEl.getAttribute("data-raw") || contentEl.textContent || "";
            contentEl.hidden = true;
            const wrap = document.createElement("div");
            wrap.className = "chat-request-edit-wrap";
            const ta = document.createElement("textarea");
            ta.className = "chat-request-edit-input";
            ta.value = raw;
            ta.rows = Math.min(12, Math.max(3, raw.split("\n").length));
            const actions = document.createElement("div");
            actions.className = "chat-request-edit-actions";
            const resendBtn = document.createElement("button");
            resendBtn.type = "button";
            resendBtn.className = "chat-request-edit-action";
            resendBtn.dataset.chatMessageAction = "edit-request-resend";
            resendBtn.title = "Resend";
            resendBtn.setAttribute("aria-label", "Resend");
            resendBtn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path d="M22 2 11 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M22 2 15 22 11 13 2 9z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
            const cancelBtn = document.createElement("button");
            cancelBtn.type = "button";
            cancelBtn.className = "chat-request-edit-action";
            cancelBtn.dataset.chatMessageAction = "edit-request-cancel";
            cancelBtn.title = "Cancel";
            cancelBtn.setAttribute("aria-label", "Cancel");
            cancelBtn.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
            actions.append(resendBtn, cancelBtn);
            wrap.append(ta, actions);
            contentEl.insertAdjacentElement("afterend", wrap);
            ta.focus();
            ta.setSelectionRange(ta.value.length, ta.value.length);
        } else if (action === "edit-request-cancel") {
            const messageEl = button.closest(".chat-message");
            if (!messageEl) return;
            messageEl.querySelector(".chat-request-edit-wrap")?.remove();
            const contentEl = messageEl.querySelector(".chat-content");
            if (contentEl) contentEl.hidden = false;
        } else if (action === "edit-request-resend") {
            const messageEl = button.closest(".chat-message");
            if (!messageEl) return;
            const wrap = messageEl.querySelector(".chat-request-edit-wrap");
            const ta = wrap?.querySelector(".chat-request-edit-input");
            if (!ta) return;
            const newText = ta.value;
            if (!newText.trim()) {
                window.alert("Request cannot be empty.");
                return;
            }
            button.disabled = true;
            Promise.resolve(window.handleEditResendRequest?.(messageEl, newText)).finally(() => {
                if (button.isConnected) button.disabled = false;
            });
        }
    });
    const tokenUsageEl = document.querySelector("[data-chat-token-usage]");
    const tokenUsageTextEl = tokenUsageEl?.querySelector("[data-chat-token-usage-text]") || tokenUsageEl;
    const tokenUsageSetupEl = document.querySelector("[data-chat-token-usage-setup]");
    const syncTokenUsageSetupIndicator = () => {
        if (!tokenUsageSetupEl) return;
        const activeTab = document.querySelector("[data-chat-tab].is-active");
        const enabled = activeTab?.dataset.tabSetupEnabled === "1";
        tokenUsageSetupEl.classList.toggle("is-enabled", enabled);
        tokenUsageSetupEl.classList.toggle("is-disabled", !enabled);
        const systemModel = document.querySelector("[data-chat-model]")?.value || "";
        const tabModel = activeTab?.dataset.tabSetupModel || "";
        const model = enabled ? (tabModel || systemModel) : systemModel;
        const tabName = activeTab?.querySelector(".chat-tab-label")?.textContent?.trim() || "";
        const base = enabled ? "Tab setup" : "System wide setup";
        const details = [tabName, model].filter(Boolean).join(" | ");
        const label = details ? `${base} (${details})` : base;
        tokenUsageSetupEl.title = label;
        tokenUsageSetupEl.setAttribute("aria-label", label);
    };
    const ensureTokenUsageSetupIndicator = async (force = false) => {
        const activeTab = document.querySelector("[data-chat-tab].is-active");
        const tabId = activeTab?.dataset.chatTabIndex || "";
        if (!activeTab || !tabId || !tokenUsageSetupEl) {
            syncTokenUsageSetupIndicator();
            return;
        }
        const needsFetch = force
            || activeTab.dataset.tabSetupEnabled === undefined
            || (activeTab.dataset.tabSetupEnabled === "1" && activeTab.dataset.tabSetupModel === undefined);
        if (needsFetch) {
            try {
                const result = await api.json(`/chat/tab_setup?tab_uuid=${encodeURIComponent(tabId)}`);
                if (result && typeof result === "object") {
                    activeTab.dataset.tabSetupEnabled = result.enabled ? "1" : "0";
                    const settings = (result.settings && typeof result.settings === "object") ? result.settings : {};
                    const setup = (settings.setup && typeof settings.setup === "object") ? settings.setup : settings;
                    activeTab.dataset.tabSetupModel = String(setup.model || "");
                }
            } catch (_error) {
                // ignore
            }
        }
        syncTokenUsageSetupIndicator();
    };
    syncTokenUsageSetupIndicator();
    void ensureTokenUsageSetupIndicator();
    document.querySelector("[data-chat-model]")?.addEventListener("change", () => {
        syncTokenUsageSetupIndicator();
    });
    const contextBarFillEl = document.querySelector("[data-chat-context-bar-fill]");
    let sessionCtxMode = null;
    let contextStatus = "idle";
    let compactRequestActive = false;
    let forkContextPreviewUser = null;
    let forkContextPreviewButton = null;
    let forkContextPreviewLocked = false;
    const chatContext = new window.CairnmarkChatContextState(
        window.CairnmarkChatMessageTokens
    );
    const tabTokenState = new Map();
    Object.entries(window.CairnmarkChatTabTokens || {}).forEach(
        ([uuid, tokens]) => {
            tabTokenState.set(uuid, Array.isArray(tokens) ? tokens.slice() : []);
        }
    );
    let activeTokenTabUuid = window.CairnmarkActiveChatTabUuid || "";

    const chatTagConfigEl = document.getElementById("chat-tag-config");
    let chatTagConfig = { settings: {}, embedding_models: [] };
    try {
        chatTagConfig = JSON.parse(chatTagConfigEl?.textContent || "{}") || chatTagConfig;
    } catch (error) {
        chatTagConfig = { settings: {}, embedding_models: [] };
    }
    const chatTagSettings = () => (chatTagConfig.settings || {});
    const setChatTagSettings = (settings) => { chatTagConfig.settings = settings || {}; };

    const syncHistoryExcludedStyles = (root) => {
        const scope = root || activeChatHistory || document;
        scope.querySelectorAll(".chat-message--assistant").forEach((el) => {
            const excluded = String(el.dataset.feedback ?? "1") === "0";
            el.classList.toggle("chat-message--history-excluded", excluded);
        });
        const histories = scope.classList && scope.classList.contains("chat-history")
            ? [scope]
            : Array.from(scope.querySelectorAll(".chat-history"));
        histories.forEach((history) => {
            const excludedUserIds = new Set();
            history.querySelectorAll(".chat-message--assistant").forEach((el) => {
                const panel = el.closest(".chat-response-tab-panel");
                if (panel && !panel.classList.contains("is-active")) return;
                if (String(el.dataset.feedback ?? "1") === "0") {
                    const parent = String(el.dataset.parent || "");
                    if (parent && parent !== "0") excludedUserIds.add(parent);
                }
            });
            history.querySelectorAll(".chat-message--user").forEach((el) => {
                const uid = String(el.dataset.messageId || "");
                el.classList.toggle(
                    "chat-message--history-excluded-user",
                    excludedUserIds.has(uid)
                );
            });
        });
    };

    const contextMessageData = (element) => ({
        input_tokens: Number(element.dataset.inputTokens || 0),
        output_tokens: Number(element.dataset.outputTokens || 0),
        compacted:
            element.dataset.compacted === "true"
            || element.classList.contains("chat-message--compacted"),
    });

    const contextMessagesFromDom = (
        history,
        { before = null, includeBefore = false, fromLatestCompaction = false } = {}
    ) => {
        if (!history) return [];
        const compacted = fromLatestCompaction
            ? Array.from(history.querySelectorAll(".chat-message--compacted"))
            : [];
        const boundary = compacted.length ? compacted[compacted.length - 1] : null;
        let boundaryPassed = !boundary;
        const scoped = [];
        for (const element of history.querySelectorAll(".chat-message")) {
            if (before && element === before) break;
            if (!boundaryPassed) {
                if (element !== boundary) continue;
                boundaryPassed = true;
            }
            scoped.push(element);
        }
        const excludedUserIds = new Set();
        scoped.forEach((element) => {
            if (!element.classList.contains("chat-message--assistant")) return;
            const compacted = element.classList.contains("chat-message--compacted");
            const panel = element.closest(".chat-response-tab-panel");
            if (panel && !compacted && !panel.classList.contains("is-active")) return;
            if (String(element.dataset.feedback ?? "1") !== "0") return;
            const parent = String(element.dataset.parent || "");
            if (parent && parent !== "0") excludedUserIds.add(parent);
        });
        const messages = [];
        scoped.forEach((element) => {
            const compacted = element.classList.contains("chat-message--compacted");
            const panel = element.closest(".chat-response-tab-panel");
            if (panel && !compacted && !panel.classList.contains("is-active")) return;
            const isAssistant = element.classList.contains("chat-message--assistant");
            const isUser = element.classList.contains("chat-message--user");
            if (isAssistant && String(element.dataset.feedback ?? "1") === "0") return;
            if (isUser && excludedUserIds.has(String(element.dataset.messageId || ""))) {
                return;
            }
            if (!isAssistant && !isUser) return;
            messages.push(contextMessageData(element));
        });
        if (includeBefore && before) {
            messages.push(contextMessageData(before));
        }
        return messages;
    };

    const rebuildChatContextFromDom = () => {
        const history = activeChatHistory || document.querySelector(".chat-history");
        if (!history) return;
        syncHistoryExcludedStyles(history);
        chatContext.replace(contextMessagesFromDom(history));
    };
    window.setActiveChatTokenState = (uuid) => {
        const nextUuid = String(uuid || "");
        if (!nextUuid) return;
        if (nextUuid === activeTokenTabUuid) {
            rebuildChatContextFromDom();
            tabTokenState.set(nextUuid, chatContext.messages.slice());
            if (typeof updateTokenUsage === "function") updateTokenUsage();
            return;
        }
        tabTokenState.set(activeTokenTabUuid, chatContext.messages.slice());
        activeTokenTabUuid = nextUuid;
        rebuildChatContextFromDom();
        tabTokenState.set(nextUuid, chatContext.messages.slice());
        if (typeof updateTokenUsage === "function") updateTokenUsage();
    };
    const saveBtn = document.querySelector("[data-chat-save-settings]");
    const clearBtn = document.querySelector("[data-chat-clear]");
    const compactBtn = document.querySelector("[data-chat-compact]");
    const compactSwitch = document.querySelector("[data-chat-compact-switch]");
    const compactTooltip = document.querySelector("[data-chat-compact-tooltip]");
    const compactSettingsModal = document.querySelector("[data-auto-compact-settings-modal]");
    const compactThresholdInput = document.querySelector("[data-auto-compact-threshold]");
    const compactSettingsSaveBtn = document.querySelector("[data-auto-compact-settings-save]");
    const compactSettingsCloseBtns = document.querySelectorAll("[data-auto-compact-settings-close]");
    const importBtn = document.querySelector("[data-chat-import]");
    const exportBtn = document.querySelector("[data-chat-export]");
    const savedSelect = document.querySelector("[data-chat-saved]");
    const replaceBtn = document.querySelector("[data-chat-replace]");
    const deleteBtn = document.querySelector("[data-chat-delete]");
    const chatFileAccordion = document.querySelector("[data-chat-file-accordion]");
    const chatFileList = document.querySelector("[data-chat-file-list]");
    const chatFileCount = document.querySelector("[data-chat-file-count]");
    const saveOpenBtn = document.querySelector("[data-chat-save-open]");
    const saveModal = document.querySelector("[data-save-chat-modal]");
    const saveNameInput = document.querySelector("[data-save-chat-name]");
    const saveConfirmBtn = document.querySelector("[data-save-chat-confirm]");
    const saveCloseBtns = document.querySelectorAll("[data-save-chat-close]");
    const reverseImageModal = document.querySelector("[data-reverse-image-modal]");
    const reverseImagePreview = document.querySelector("[data-reverse-image-preview]");
    const reverseImageDescription = document.querySelector(
        "[data-reverse-image-description]"
    );
    const reverseImageHint = document.querySelector("[data-reverse-image-hint]");
    const reverseImageServiceBtns = document.querySelectorAll(
        "[data-reverse-image-service]"
    );
    const reverseImageCloseBtns = document.querySelectorAll(
        "[data-reverse-image-close]"
    );
    const savedSpSelect = document.querySelector("[data-chat-saved-sp]");
    const deleteSpBtn = document.querySelector("[data-chat-delete-sp]");
    const promptModal = document.querySelector("[data-prompt-modal]");
    const promptText = document.querySelector("[data-prompt-text]");
    const promptCloseBtns = document.querySelectorAll("[data-prompt-close]");
    const requestBodyModal = document.querySelector("[data-request-body-modal]");
    const requestBodyText = document.querySelector("[data-request-body-text]");
    const requestBodyCloseBtns = document.querySelectorAll("[data-request-body-close]");
    const saveSpOpenBtn = document.querySelector("[data-chat-save-sp-open]");
    const saveSpModal = document.querySelector("[data-save-sp-modal]");
    const saveSpNameInput = document.querySelector("[data-save-sp-name]");
    const saveSpConfirmBtn = document.querySelector("[data-save-sp-confirm]");
    const saveSpCloseBtns = document.querySelectorAll("[data-save-sp-close]");
    const moreParamsBtn = document.querySelector("[data-chat-more-params]");
    const moreParamsModal = document.querySelector("[data-more-params-modal]");
    const moreParamsTitle = document.querySelector("[data-more-params-title]");
    const moreParamsMtpSign = document.querySelector("[data-more-params-mtp-sign]");
    const moreParamsMoeSign = document.querySelector("[data-more-params-moe-sign]");
    const moreParamsCapabilitySigns = document.querySelector("[data-more-params-capability-signs]");
    const moreParamsCloseBtns = document.querySelectorAll("[data-more-params-close]");
    const moreParamsSaveBtn = document.querySelector("[data-more-params-save]");
    const moreParamsLoading = document.querySelector("[data-more-params-loading]");
    const moreParamsLoadingLabel = document.querySelector("[data-more-params-loading-label]");
    const moreParamsContent = document.querySelector("[data-more-params-content]");
    const moreParamsDisabledSign = document.querySelector("[data-more-params-disabled]");
    const moreParamsStateSign = document.querySelector("[data-more-params-state]");
    const moreParamsDeleteBtn = document.querySelector("[data-more-params-delete]");
    const moreParamsSaveModelBtn = document.querySelector("[data-more-params-save-model]");
    const moreParamsCacheState = document.querySelector("[data-more-params-cache-state]");
    const moreParamsCacheTooltip = document.querySelector("[data-more-params-cache-tooltip]");
    const mineruModal = document.querySelector("[data-mineru-settings-modal]");
    const mineruEndpointInput = document.querySelector("[data-mineru-endpoint]");
    const mineruApiKeyInput = document.querySelector("[data-mineru-api-key]");
    const mineruTimeoutInput = document.querySelector("[data-mineru-timeout]");
    const mineruSaveBtn = document.querySelector("[data-mineru-settings-save]");
    const mineruCloseBtns = document.querySelectorAll("[data-mineru-settings-close]");
    const mediaUploadsEl = document.querySelector("[data-chat-media-uploads]");
    const toolCapabilityEl = document.querySelector("[data-chat-tool-capability]");
    const toolCapabilityTooltip = document.querySelector("[data-chat-tool-tooltip]");
    const toolCapabilityControl = document.querySelector(
        "[data-chat-tool-capability-control]"
    );
    const toolScopeToggle = document.querySelector("[data-chat-tool-scope-toggle]");
    const toolScopeAccordion = document.querySelector(
        "[data-chat-tool-scope-accordion]"
    );
    const toolSubserviceDropdown = document.querySelector(
        "[data-chat-tool-subservice-dropdown]"
    );
    const toolGlobalSettingsModal = document.querySelector(
        "[data-tool-global-settings-modal]"
    );
    const toolGlobalSwitch = document.querySelector("[data-tool-global-switch]");
    const toolAutomaticScopeSwitch = document.querySelector(
        "[data-tool-automatic-scope-switch]"
    );
    const toolMaxRoundsInput = document.querySelector("[data-tool-max-rounds]");
    const toolMaxTotalCallsInput = document.querySelector(
        "[data-tool-max-total-calls]"
    );
    const toolMaxFailuresInput = document.querySelector(
        "[data-tool-max-failures]"
    );
    const toolMaxResultCharsInput = document.querySelector(
        "[data-tool-max-result-chars]"
    );
    const toolUsePolicySelect = document.querySelector("[data-tool-use-policy]");
    const toolGuidanceSwitch = document.querySelector(
        "[data-tool-guidance-switch]"
    );
    const toolGuidanceTemplate = document.querySelector(
        "[data-tool-guidance-template]"
    );
    const toolWebpagePreviewSwitch = document.querySelector(
        "[data-tool-webpage-preview-switch]"
    );
    const toolWebpagePreviewTimeoutInput = document.querySelector(
        "[data-tool-webpage-preview-timeout]"
    );
    const toolGlobalSaveBtn = document.querySelector(
        "[data-tool-global-settings-save]"
    );
    const toolGlobalCloseBtns = document.querySelectorAll(
        "[data-tool-global-settings-close]"
    );
    const mcpSettingsModal = document.querySelector("[data-mcp-settings-modal]");
    const mcpServiceList = document.querySelector("[data-mcp-service-list]");
    const mcpSettingsSaveBtn = document.querySelector("[data-mcp-settings-save]");
    const mcpToolsRefreshBtn = document.querySelector("[data-mcp-tools-refresh]");
    const mcpStatusCheckBtn = document.querySelector("[data-mcp-status-check]");
    const mcpSettingsCloseBtns = document.querySelectorAll("[data-mcp-settings-close]");
    const attachmentsEl = document.querySelector("[data-chat-attachments]");
    const audioAttachmentsEl = document.querySelector("[data-chat-audio-attachments]");
    const languageToolControls = Array.from(document.querySelectorAll("[data-chat-language-tool-control]"));
    const languageToolSelect = document.querySelector("[data-chat-language-tool-select]");
    const languageToolLevelSwitch = document.querySelector("[data-chat-lt-level]");
    const languageToolSettingsOpen = document.querySelector("[data-chat-lt-settings-open]");
    const saveOriginalSwitch = document.querySelector("[data-chat-save-original]");
    const attachAudioSwitch = document.querySelector("[data-chat-attach-audio]");
    const streamResponsesSwitch = document.querySelector("[data-chat-stream-responses]");
    const promptCachingSwitch = document.querySelector("[data-chat-prompt-caching]");
    const weightedHistorySwitch = document.querySelector("[data-chat-weighted-history]");
    const threatDetectionSwitch = document.querySelector("[data-chat-threat-detection]");
    const reasoningControl = document.querySelector("[data-chat-reasoning-control]");
    const reasoningSwitch = document.querySelector("[data-chat-reasoning]");
    const reasoningEffort = document.querySelector("[data-chat-reasoning-effort]");
    const fpsControl = document.querySelector("[data-chat-video-fps-control]");
    const fpsSlider = document.querySelector("[data-chat-video-fps]");
    const fpsValue = document.querySelector("[data-chat-video-fps-value]");
    const modelNctxEl = document.querySelector("[data-chat-model-nctx]");
    const attachmentSettings = window.CairnmarkChatAttachmentSettings || {};
    if (streamResponsesSwitch && typeof attachmentSettings.stream_responses === "boolean") {
        streamResponsesSwitch.setAttribute(
            "aria-checked",
            attachmentSettings.stream_responses ? "true" : "false"
        );
    }
    if (promptCachingSwitch && typeof attachmentSettings.cache_prompt === "boolean") {
        promptCachingSwitch.setAttribute(
            "aria-checked",
            attachmentSettings.cache_prompt ? "true" : "false"
        );
    }
    if (weightedHistorySwitch && typeof attachmentSettings.weighted_history === "boolean") {
        weightedHistorySwitch.setAttribute(
            "aria-checked",
            attachmentSettings.weighted_history ? "true" : "false"
        );
    }
    const videoFpsValues = [0.1, 0.25, 0.5, 1, 2, 4, 8, 16];
    const savedVideoFpsIndex = videoFpsValues.indexOf(Number(attachmentSettings.video_fps));
    if (fpsSlider && savedVideoFpsIndex >= 0) {
        fpsSlider.value = String(savedVideoFpsIndex);
    }
    const attachmentPreferences = new window.CairnmarkChatAttachmentPreferences({
        api,
        initial: attachmentSettings,
        controls: {
            save_original_media: saveOriginalSwitch,
            attach_audio: attachAudioSwitch,
        },
        onError: (error) => {
            window.alert(`Attachment preference could not be saved: ${error}`);
        },
    });
    let moreParamsModelKey = "";
    let mineruConfigured = Boolean(window.CairnmarkMineruSettings && window.CairnmarkMineruSettings.configured);
    let mineruEndpoint = (window.CairnmarkMineruSettings && window.CairnmarkMineruSettings.endpoint) || "http://127.0.0.1:8100";
    let mineruApiKey = (window.CairnmarkMineruSettings && window.CairnmarkMineruSettings.api_key) || "";
    let mineruTimeout = Number(window.CairnmarkMineruSettings?.timeout) || 3;
    let autoCompactThreshold = Number(
        window.CairnmarkChatCompactSettings?.threshold
    ) || 75;
    let reverseImageSource = "";
    let reverseImageIsExternal = false;
    const chatLocalFiles = new Map();
    const tabAttachmentState = new Map();
    Object.entries(window.CairnmarkChatTabAttachments || {}).forEach(
        ([uuid, items]) => {
            tabAttachmentState.set(uuid, Array.isArray(items) ? items.slice() : []);
        }
    );
    let activeAttachmentTabUuid = window.CairnmarkActiveChatTabUuid || "";
    let chatFileImageHover = null;

    const categoryForFilename = (filename) => {
        const name = String(filename || "");
        if (/\.(?:avif|bmp|gif|jpe?g|png|svg|tiff?|webp)$/i.test(name)) {
            return "image";
        }
        if (/\.(?:aac|flac|m4a|mp3|ogg|opus|wav)$/i.test(name)) {
            return "audio";
        }
        if (/\.(?:avi|m4v|mkv|mov|mp4|webm)$/i.test(name)) {
            return "video";
        }
        return "document";
    };

    const localFileKey = (item) => (
        `${String(item?.kind || "preview")}::${String(item?.filename || "")}`
    );

    const localFileHref = (item) => {
        if (item.kind === "external") return item.filename;
        const encoded = String(item.filename || "")
            .split("/")
            .map(encodeURIComponent)
            .join("/");
        if (item.kind === "generated") {
            return `/chat/generated_document/${encoded}`;
        }
        return `/chat/preview/${encoded}?download=1`;
    };

    const localFilePreviewHref = (item) => {
        const encoded = String(item.filename || "")
            .split("/")
            .map(encodeURIComponent)
            .join("/");
        if (item.kind === "generated") {
            return `/chat/generated_document/${encoded}?preview=1`;
        }
        return `/chat/preview/${encoded}`;
    };

    const hideChatFileImageHover = () => {
        if (chatFileImageHover) chatFileImageHover.hidden = true;
    };

    let generatedDocumentHover = null;
    let generatedDocumentHoverTimer = null;
    const generatedDocumentPreviewRequests = new Map();
    const generatedDocumentPreviewPattern = /\.(?:csv|docx|json|md|odt|pdf|txt)$/i;

    const generatedDocumentPreviewUrl = (name) => {
        const encoded = String(name || "")
            .split("/")
            .map(encodeURIComponent)
            .join("/");
        return `/chat/generated_document_preview/${encoded}`;
    };

    const ensureGeneratedDocumentHover = () => {
        if (generatedDocumentHover) return generatedDocumentHover;
        const preview = document.createElement("div");
        preview.className = "chat-generated-document-hover";
        preview.hidden = true;
        const status = document.createElement("span");
        status.className = "chat-generated-document-hover-status";
        status.textContent = "Preparing preview…";
        const frame = document.createElement("iframe");
        frame.className = "chat-generated-document-hover-frame";
        frame.title = "Document preview";
        frame.hidden = true;
        preview.append(status, frame);
        preview.addEventListener("mouseenter", () => {
            if (generatedDocumentHoverTimer !== null) {
                window.clearTimeout(generatedDocumentHoverTimer);
                generatedDocumentHoverTimer = null;
            }
        });
        preview.addEventListener("mouseleave", () => {
            generatedDocumentHoverTimer = window.setTimeout(() => {
                preview.hidden = true;
            }, 180);
        });
        document.body.appendChild(preview);
        generatedDocumentHover = preview;
        return preview;
    };

    const positionGeneratedDocumentHover = (preview, anchor) => {
        const anchorRect = anchor.getBoundingClientRect();
        const previewRect = preview.getBoundingClientRect();
        const margin = 12;
        const gap = 8;
        let left = anchorRect.right + gap;
        if (left + previewRect.width > window.innerWidth - margin) {
            left = anchorRect.left - previewRect.width - gap;
        }
        left = Math.max(
            margin,
            Math.min(left, window.innerWidth - previewRect.width - margin)
        );
        const top = Math.max(
            margin,
            Math.min(anchorRect.top, window.innerHeight - previewRect.height - margin)
        );
        preview.style.left = `${Math.round(left)}px`;
        preview.style.top = `${Math.round(top)}px`;
    };

    const showGeneratedDocumentHover = async (link, name) => {
        if (!generatedDocumentPreviewPattern.test(name)) return;
        if (generatedDocumentHoverTimer !== null) {
            window.clearTimeout(generatedDocumentHoverTimer);
            generatedDocumentHoverTimer = null;
        }
        const preview = ensureGeneratedDocumentHover();
        const status = preview.querySelector(".chat-generated-document-hover-status");
        const frame = preview.querySelector(".chat-generated-document-hover-frame");
        const previewUrl = generatedDocumentPreviewUrl(name);
        preview.dataset.previewUrl = previewUrl;
        status.textContent = "Preparing preview…";
        status.hidden = false;
        frame.hidden = true;
        preview.hidden = false;
        window.requestAnimationFrame(() => positionGeneratedDocumentHover(preview, link));

        let request = generatedDocumentPreviewRequests.get(previewUrl);
        if (!request) {
            request = fetch(previewUrl, { method: "HEAD", cache: "no-store" })
                .then((response) => {
                    const contentType = response.headers.get("Content-Type") || "";
                    const supportedType = contentType.includes("application/pdf")
                        || contentType.includes("text/html");
                    if (!response.ok || !supportedType) {
                        throw new Error("Document preview is unavailable.");
                    }
                    return true;
                })
                .catch((error) => {
                    generatedDocumentPreviewRequests.delete(previewUrl);
                    throw error;
                });
            generatedDocumentPreviewRequests.set(previewUrl, request);
        }
        try {
            await request;
        } catch (error) {
            if (preview.dataset.previewUrl === previewUrl) preview.hidden = true;
            return;
        }
        if (preview.hidden || preview.dataset.previewUrl !== previewUrl) return;
        if (frame.src !== new URL(previewUrl, window.location.href).href) {
            frame.src = previewUrl;
        }
        status.hidden = true;
        frame.hidden = false;
        window.requestAnimationFrame(() => positionGeneratedDocumentHover(preview, link));
    };

    const hideGeneratedDocumentHover = (immediate = false) => {
        if (!generatedDocumentHover) return;
        if (generatedDocumentHoverTimer !== null) {
            window.clearTimeout(generatedDocumentHoverTimer);
        }
        if (immediate) {
            generatedDocumentHover.hidden = true;
            generatedDocumentHoverTimer = null;
            return;
        }
        generatedDocumentHoverTimer = window.setTimeout(() => {
            generatedDocumentHover.hidden = true;
        }, 180);
    };

    const bindGeneratedDocumentPreview = (link, name) => {
        if (!link || link.dataset.documentPreviewBound === "true") return;
        link.dataset.documentPreviewBound = "true";
        if (!generatedDocumentPreviewPattern.test(name)) return;
        link.addEventListener("mouseenter", () => {
            void showGeneratedDocumentHover(link, name);
        });
        link.addEventListener("mouseleave", () => hideGeneratedDocumentHover());
        link.addEventListener("focus", () => {
            void showGeneratedDocumentHover(link, name);
        });
        link.addEventListener("blur", () => hideGeneratedDocumentHover());
    };

    const showChatFileImageHover = (item, anchor) => {
        if (!chatFileImageHover) {
            chatFileImageHover = document.createElement("div");
            chatFileImageHover.className = "chat-file-image-hover";
            const image = document.createElement("img");
            image.alt = "Attachment preview";
            chatFileImageHover.appendChild(image);
            document.body.appendChild(chatFileImageHover);
        }
        const image = chatFileImageHover.querySelector("img");
        image.src = localFilePreviewHref(item);
        chatFileImageHover.hidden = false;
        const position = () => {
            const anchorRect = anchor.getBoundingClientRect();
            const previewRect = chatFileImageHover.getBoundingClientRect();
            const margin = 12;
            const fitsRight = anchorRect.right + margin + previewRect.width
                <= window.innerWidth;
            const left = fitsRight
                ? anchorRect.right + margin
                : Math.max(margin, anchorRect.left - previewRect.width - margin);
            const top = Math.max(
                margin,
                Math.min(anchorRect.top, window.innerHeight - previewRect.height - margin)
            );
            chatFileImageHover.style.left = `${Math.round(left)}px`;
            chatFileImageHover.style.top = `${Math.round(top)}px`;
        };
        image.onload = position;
        window.requestAnimationFrame(position);
    };

    const appendChatFileSection = (label, items) => {
        if (items.length === 0) return;
        const heading = document.createElement("div");
        heading.className = "chat-file-section-heading";
        heading.textContent = label;
        chatFileList.appendChild(heading);
        items.forEach((item) => {
            const row = document.createElement(item.exists ? "a" : "div");
            row.className = "chat-file-item";
            if (item.category === "image") {
                row.classList.add("chat-file-item--image");
            }
            if (item.exists) {
                row.href = localFileHref(item);
                if (item.kind === "external") {
                    row.target = "_blank";
                    row.rel = "noopener noreferrer";
                } else {
                    row.download = item.name
                        || String(item.filename).split("/").pop();
                }
                if (item.kind === "generated" && item.category === "document") {
                    row.dataset.generatedDocumentName = item.filename;
                    bindGeneratedDocumentPreview(row, item.filename);
                }
            } else {
                row.classList.add("chat-file-item--missing");
            }
            const name = document.createElement("span");
            name.className = "chat-file-name";
            name.textContent = item.name || item.filename;
            const status = document.createElement("span");
            if (item.exists) {
                status.className = "chat-file-download";
                status.setAttribute("aria-hidden", "true");
                status.textContent = item.kind === "external" ? "↗" : "⇩";
            } else {
                status.className = "chat-file-missing";
                status.textContent = "Missing";
            }
            row.append(name, status);
            if (item.exists && item.category === "image") {
                row.addEventListener("mouseenter", () => {
                    showChatFileImageHover(item, row);
                });
                row.addEventListener("mouseleave", hideChatFileImageHover);
                row.addEventListener("focus", () => {
                    showChatFileImageHover(item, row);
                });
                row.addEventListener("blur", hideChatFileImageHover);
            }
            chatFileList.appendChild(row);
        });
    };

    const renderChatLocalFiles = () => {
        if (!chatFileAccordion || !chatFileList || !chatFileCount) return;
        hideChatFileImageHover();
        hideGeneratedDocumentHover(true);
        chatFileList.replaceChildren();
        const files = [...chatLocalFiles.values()];
        appendChatFileSection(
            "Images",
            files.filter((item) => item.category === "image")
        );
        appendChatFileSection(
            "Audios",
            files.filter((item) => item.category === "audio")
        );
        appendChatFileSection(
            "Videos",
            files.filter((item) => item.category === "video")
        );
        appendChatFileSection(
            "Documents",
            files.filter((item) => item.category === "document")
        );
        appendChatFileSection(
            "External links",
            files.filter((item) => item.category === "external")
        );
        chatFileCount.textContent = String(chatLocalFiles.size);
        chatFileAccordion.hidden = chatLocalFiles.size === 0;
        if (chatLocalFiles.size === 0) chatFileAccordion.open = false;
    };

    const addChatLocalFiles = (items, render = true) => {
        (Array.isArray(items) ? items : []).forEach((item) => {
            const filename = String(item?.filename || "").trim();
            const kind = ["generated", "external"].includes(item?.kind)
                ? item.kind
                : "preview";
            if (!filename) return;
            const suppliedCategory = String(item?.category || "");
            const category = [
                "image", "audio", "video", "document", "external",
            ].includes(
                suppliedCategory
            )
                ? suppliedCategory
                : categoryForFilename(item?.name || filename);
            const normalized = {
                kind,
                filename,
                name: String(item?.name || filename.split("/").pop()),
                exists: item?.exists !== false,
                category,
            };
            chatLocalFiles.set(localFileKey(normalized), normalized);
        });
        if (render) renderChatLocalFiles();
    };

    const replaceChatLocalFiles = (items) => {
        chatLocalFiles.clear();
        addChatLocalFiles(items, false);
        renderChatLocalFiles();
    };

    replaceChatLocalFiles(window.CairnmarkChatLocalAttachments || []);

    window.setActiveChatAttachments = (uuid) => {
        const nextUuid = String(uuid || "");
        if (!nextUuid || nextUuid === activeAttachmentTabUuid) return;
        tabAttachmentState.set(
            activeAttachmentTabUuid,
            [...chatLocalFiles.values()]
        );
        activeAttachmentTabUuid = nextUuid;
        replaceChatLocalFiles(tabAttachmentState.get(nextUuid) || []);
    };

    chatFileList?.addEventListener("scroll", hideChatFileImageHover);
    chatFileAccordion?.addEventListener("toggle", () => {
        if (!chatFileAccordion.open) hideChatFileImageHover();
    });
    const mcpConfigUrl = window.CairnmarkMcpConfigUrl || "/chat/mcp_configuration";
    const mcpImportUrl = window.CairnmarkMcpImportUrl
        || "/chat/mcp_configuration/import_opencode";
    const mcpServerSaveUrl = window.CairnmarkMcpServerSaveUrl
        || "/chat/mcp_configuration/server";
    const mcpSettingsUrl = window.CairnmarkMcpSettingsUrl || "/chat/mcp_settings";
    const mcpSettingsSaveUrl = window.CairnmarkMcpSettingsSaveUrl
        || "/chat/mcp_settings/save";
    const mcpGlobalStateUrl = window.CairnmarkMcpGlobalStateUrl
        || "/chat/mcp_global_state";
    const mcpToolsRefreshUrl = window.CairnmarkMcpToolsRefreshUrl
        || "/chat/mcp_tools/refresh";
    const mcpEndpointTestUrl = window.CairnmarkMcpEndpointTestUrl
        || "/chat/mcp_endpoint_test";
    const llamaManagedToolsUrl = window.CairnmarkLlamaManagedToolsUrl
        || "/chat/llama_managed_tools";
    const llamaManagedMcpStatusUrl = window.CairnmarkLlamaManagedMcpStatusUrl
        || "/chat/llama_managed_mcp_status";
    const toolSetupUrlTemplate = window.CairnmarkToolSetupUrlTemplate
        || "/static/tool-setup-__SERVICE__.json";
    const savedMcpStates = new Map();
    const savedMcpToolSettings = new Map();
    const savedMcpSecretFields = new Set();
    const savedCustomToolStates = new Map();
    const cachedCustomTools = new Map();
    const mcpSetupDefinitions = new Map();
    const savedLlamaToolStates = new Map();
    const savedLlamaServiceStates = new Map();
    const savedLlamaServiceSettings = new Map();
    const knownLlamaTools = new Map();
    const knownLlamaToolsStorageKey = "cairnmark:llama-managed-tools";
    try {
        const cachedTools = JSON.parse(
            window.localStorage.getItem(knownLlamaToolsStorageKey) || "[]"
        );
        if (Array.isArray(cachedTools)) {
            cachedTools.forEach((tool) => {
                const definition = tool?.definition?.function;
                const toolName = String(tool?.tool || definition?.name || "").trim();
                if (toolName) knownLlamaTools.set(toolName, tool);
            });
        }
    } catch (error) {
    }
    let mcpSettingsSequence = 0;
    let mcpDefaultTimeoutMs = 10000;
    let toolCapabilityBaseLabel = "";
    let globalToolsEnabled = null;
    let enabledMcpServiceNames = [];
    let enabledMcpSubservices = {};
    const mcpServiceAvailability = new Map();
    const managedMcpServiceNames = new Set();
    const toolSubserviceUiStates = new Map();
    let globalToolSettings = {
        max_rounds: 6,
        max_total_calls: 12,
        max_consecutive_failures: 2,
        max_result_chars: 20000,
        tool_policy: "automatic",
        automatic_tool_scope: false,
        guidance_enabled: true,
        guidance_template: "",
        capture_webpage_preview: true,
        webpage_preview_timeout: 2,
    };
    let globalToolSettingsLoaded = false;
    const pendingAttachments = [];
    let folderBatchAbortController = null;
    let folderBatchActive = false;
    const folderBatchStatusEl = document.createElement("div");
    folderBatchStatusEl.className = "chat-folder-batch-status";
    folderBatchStatusEl.hidden = true;
    const folderBatchNameEl = document.createElement("span");
    folderBatchNameEl.className = "chat-folder-batch-name";
    const folderBatchAbortBtn = document.createElement("button");
    folderBatchAbortBtn.type = "button";
    folderBatchAbortBtn.className = "chat-folder-batch-abort";
    folderBatchAbortBtn.textContent = "Abort";
    folderBatchStatusEl.append(folderBatchNameEl, folderBatchAbortBtn);
    const composerMainEl = inputEl?.closest(".chat-composer-main");
    if (composerMainEl && inputEl) {
        composerMainEl.insertBefore(folderBatchStatusEl, inputEl);
    }
    const setFolderBatchStatus = (name) => {
        folderBatchNameEl.textContent = name ? `Processing: ${name}` : "";
        folderBatchStatusEl.hidden = !name;
    };
    folderBatchAbortBtn.addEventListener("click", () => {
        if (folderBatchAbortController) {
            folderBatchAbortController.abort();
        }
    });
    const renderMarkdown = window.CairnmarkMarkdown.render;
    const chatMedia = window.CairnmarkChatMedia;
    const parameterHelpUrl = window.CairnmarkParameterHelpUrl || "/static/parameters.json";
    let parameterHelp = {};
    const mcpToolHelpUrl = window.CairnmarkMcpToolHelpUrl || "/static/mcp-tools.json";
    let mcpToolHelp = {};

    const applyParameterHelp = (root = document) => {
        root.querySelectorAll("[data-parameter-help-key]").forEach((button) => {
            const key = button.getAttribute("data-parameter-help-key");
            const help = parameterHelp[key];
            if (typeof help !== "string" || !help.trim()) return;
            const tooltip = button.querySelector(".chat-info-tooltip");
            if (tooltip) tooltip.textContent = help;
            const label = button.closest(".chat-parameter-label, .more-params-label")
                ?.querySelector("label")?.textContent?.trim() || labelForParam(key);
            button.setAttribute("aria-label", `${label} help: ${help}`);
        });
    };

    const loadParameterHelp = async () => {
        try {
            const response = await fetch(parameterHelpUrl, {
                cache: "no-store",
                headers: { Accept: "application/json" },
            });
            if (!response.ok) throw new Error("Parameter help could not be loaded.");
            const payload = await response.json();
            if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
                throw new Error("Parameter help is invalid.");
            }
            parameterHelp = Object.fromEntries(
                Object.entries(payload).filter(
                    ([key, value]) => key && typeof value === "string" && value.trim()
                )
            );
            applyParameterHelp();
        } catch (error) {
        }
        return parameterHelp;
    };

    const loadMcpToolHelp = async () => {
        try {
            const response = await fetch(mcpToolHelpUrl, {
                cache: "no-store",
                headers: { Accept: "application/json" },
            });
            if (!response.ok) throw new Error("MCP tool help could not be loaded.");
            const payload = await response.json();
            if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
                throw new Error("MCP tool help is invalid.");
            }
            mcpToolHelp = Object.fromEntries(
                Object.entries(payload).filter(
                    ([key, value]) => key && typeof value === "string" && value.trim()
                )
            );
        } catch (error) {
            mcpToolHelp = {};
        }
        return mcpToolHelp;
    };

    const createMcpName = (name, displayName = name) => {
        const wrapper = document.createElement("span");
        wrapper.className = "mcp-name-with-help";
        const label = document.createElement("strong");
        label.textContent = displayName;
        if (displayName !== name) wrapper.title = name;
        wrapper.appendChild(label);
        const help = mcpToolHelp[name];
        if (typeof help !== "string" || !help.trim()) return wrapper;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "mcp-name-info";
        button.setAttribute("aria-label", `${name} help: ${help}`);
        button.textContent = "i";
        const tooltip = document.createElement("span");
        tooltip.className = "mcp-name-info-tooltip";
        tooltip.setAttribute("role", "tooltip");
        tooltip.textContent = help;
        button.appendChild(tooltip);
        wrapper.appendChild(button);
        return wrapper;
    };
    const rawSource = new WeakMap();
    let hoverPreviewEl = null;
    let hoverPreviewImg = null;
    let lastHoverPoint = null;

    const ensureHoverPreview = () => {
        if (hoverPreviewEl) return hoverPreviewEl;
        hoverPreviewEl = document.createElement("div");
        hoverPreviewEl.className = "chat-hover-preview";
        hoverPreviewEl.hidden = true;
        hoverPreviewImg = document.createElement("img");
        hoverPreviewImg.alt = "Expanded attachment preview";
        hoverPreviewImg.addEventListener("load", () => {
            if (lastHoverPoint && !hoverPreviewEl.hidden) {
                positionHoverPreview(lastHoverPoint);
            }
        });
        hoverPreviewEl.appendChild(hoverPreviewImg);
        document.body.appendChild(hoverPreviewEl);
        return hoverPreviewEl;
    };

    const positionHoverPreview = (event) => {
        if (!hoverPreviewEl || hoverPreviewEl.hidden) return;
        lastHoverPoint = { clientX: event.clientX, clientY: event.clientY };
        const pad = 12;
        const offset = 16;
        const natural = hoverPreviewImg.naturalWidth && hoverPreviewImg.naturalHeight
            ? hoverPreviewImg.naturalWidth / hoverPreviewImg.naturalHeight
            : null;
        const cardWidth = natural
            ? Math.min(300 * natural + 12, window.innerWidth - pad * 2)
            : hoverPreviewEl.offsetWidth;
        const cardHeight = natural
            ? Math.min(300, window.innerHeight - pad * 2) + 12
            : hoverPreviewEl.offsetHeight;
        let x = event.clientX + offset;
        let y = event.clientY + offset;
        if (x + cardWidth > window.innerWidth - pad) {
            x = Math.max(pad, event.clientX - cardWidth - offset);
        }
        if (y + cardHeight > window.innerHeight - pad) {
            y = Math.max(pad, window.innerHeight - cardHeight - pad);
        }
        hoverPreviewEl.style.left = `${x}px`;
        hoverPreviewEl.style.top = `${y}px`;
    };

    const showHoverPreview = (src, event) => {
        const el = ensureHoverPreview();
        if (hoverPreviewImg.getAttribute("src") !== src) {
            hoverPreviewImg.setAttribute("src", src);
        }
        el.hidden = false;
        positionHoverPreview(event);
    };

    const hideHoverPreview = () => {
        if (hoverPreviewEl) hoverPreviewEl.hidden = true;
        lastHoverPoint = null;
    };
    window.addEventListener("scroll", hideHoverPreview, true);
    document.addEventListener("cairnmark:navigation-before", () => {
        window.removeEventListener("scroll", hideHoverPreview, true);
    }, { once: true });
    document.querySelectorAll(".chat-audio-player").forEach((item) => {
        chatMedia.wire(item, "audio");
    });
    document.querySelectorAll(".chat-video-player").forEach((item) => {
        chatMedia.wire(item, "video");
    });
    document.querySelectorAll("video.chat-user-media-player").forEach((video) => {
        video.addEventListener("ended", () => { video.currentTime = 0; });
    });

    if (activeChatHistory) {
        document.addEventListener("mouseover", (event) => {
            const img = event.target && event.target.closest
                ? event.target.closest(".chat-user-preview")
                : null;
            if (img && img.tagName === "IMG") {
                showHoverPreview(img.src, event);
            }
        });
        document.addEventListener("mousemove", (event) => {
            const img = event.target && event.target.closest
                ? event.target.closest(".chat-user-preview")
                : null;
            if (img && img.tagName === "IMG") {
                positionHoverPreview(event);
            }
        });
        document.addEventListener("mouseout", (event) => {
            const img = event.target && event.target.closest
                ? event.target.closest(".chat-user-preview")
                : null;
            if (img && img.tagName === "IMG") {
                const related = event.relatedTarget && event.relatedTarget.closest
                    ? event.relatedTarget.closest(".chat-user-preview")
                    : null;
                if (!related) {
                    hideHoverPreview();
                }
            }
        });
        document.addEventListener("click", (event) => {
            const button = event.target.closest("[data-reverse-image-src]");
            if (!button || !reverseImageModal || !reverseImagePreview) return;
            reverseImageSource = button.dataset.reverseImageSrc || "";
            if (!reverseImageSource) return;
            try {
                const sourceUrl = new URL(reverseImageSource, window.location.href);
                reverseImageIsExternal = ["http:", "https:"].includes(sourceUrl.protocol)
                    && sourceUrl.origin !== window.location.origin;
            } catch (error) {
                reverseImageIsExternal = false;
            }
            if (reverseImageDescription) {
                reverseImageDescription.textContent = reverseImageIsExternal
                    ? "Choose a provider. CairnMark sends the public image URL directly to the selected reverse-image service."
                    : "Choose a provider. CairnMark opens the provider's official upload page in a new tab.";
            }
            if (reverseImageHint) {
                reverseImageHint.textContent = reverseImageIsExternal
                    ? "The selected provider receives the external image URL when its search page opens."
                    : "The image is not sent automatically. Uploading it on the opened page shares it with that third party.";
            }
            hideHoverPreview();
            reverseImagePreview.src = reverseImageSource;
            reverseImageModal.hidden = false;
        });
    }

    const closeReverseImageModal = () => {
        if (reverseImageModal) reverseImageModal.hidden = true;
        if (reverseImagePreview) reverseImagePreview.removeAttribute("src");
        reverseImageSource = "";
        reverseImageIsExternal = false;
    };

    const openReverseImageProvider = (button) => {
        const providerUrl = button.dataset.providerUrl || "";
        if (!reverseImageSource || !providerUrl) return;

        const providerUrlTemplate = button.dataset.providerUrlTemplate || "";
        const targetUrl = reverseImageIsExternal && providerUrlTemplate
            ? providerUrlTemplate.replace("{url}", encodeURIComponent(reverseImageSource))
            : providerUrl;

        const providerTab = window.open("about:blank", "_blank");
        if (!providerTab) {
            window.alert("The provider page was blocked. Allow pop-ups and try again.");
            return;
        }
        providerTab.opener = null;
        providerTab.location.replace(targetUrl);
        closeReverseImageModal();
    };

    const createUserImagePreview = (source) => {
        const frame = document.createElement("span");
        frame.className = "chat-user-preview-frame";
        const img = document.createElement("img");
        img.className = "chat-user-preview";
        img.alt = "Attached image preview";
        img.src = String(source).startsWith("data:")
            ? source
            : `/chat/preview/${encodeURIComponent(source)}`;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chat-reverse-image-button";
        button.dataset.reverseImageSrc = img.src;
        button.title = "Reverse image search";
        button.setAttribute("aria-label", "Reverse image search");
        button.textContent = "⌕";
        img.addEventListener("error", () => {
            hideHoverPreview();
            frame.classList.add("is-broken");
            const broken = document.createElement("span");
            broken.className = "chat-user-preview--broken";
            broken.textContent = "🔗";
            broken.title = "Preview image missing";
            img.replaceWith(broken);
        });
        frame.append(img, button);
        return frame;
    };

    const syncEmptyState = () => {
        if (!activeChatHistory || !activeEmptyStateEl) return;
        const hasMessages = Boolean(activeChatHistory.querySelector(".chat-message"));
        if (hasMessages) {
            activeEmptyStateEl.remove();
            return;
        }
        if (!activeEmptyStateEl.isConnected) {
            activeChatHistory.prepend(activeEmptyStateEl);
        }
        activeEmptyStateEl.hidden = false;
    };

    const externalImageDownloadUrl = "/chat/external_image_download";
    const externalImageInspectUrl = "/chat/external_image_inspect";
    const externalImageTimeoutMs = 1000;
    const externalImageInspections = new Map();

    const externalImageFilename = (url) => {
        try {
            const filename = decodeURIComponent(new URL(url).pathname.split("/").pop() || "");
            return filename.replace(/[^A-Za-z0-9._-]+/g, "_") || "external-image";
        } catch (error) {
            return "external-image";
        }
    };

    const downloadExternalImage = async (url, button, suggestedName = "") => {
        let parsedUrl = null;
        try {
            parsedUrl = new URL(url, window.location.origin);
        } catch (error) {
            parsedUrl = null;
        }
        const isLocalPreview = Boolean(
            parsedUrl
            && parsedUrl.origin === window.location.origin
            && parsedUrl.pathname.startsWith("/chat/preview/")
        );
        const endpoint = isLocalPreview
            ? `${parsedUrl.pathname}?download=1`
            : `${externalImageDownloadUrl}?url=${encodeURIComponent(url)}`;
        const filename = suggestedName || externalImageFilename(url);
        button.disabled = true;
        try {
            if (typeof window.showSaveFilePicker === "function") {
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName: filename,
                });
                const response = await fetch(endpoint, { cache: "no-store" });
                if (!response.ok) {
                    const payload = await response.json().catch(() => ({}));
                    throw new Error(payload.error || "Image download failed.");
                }
                const writable = await fileHandle.createWritable();
                await writable.write(await response.blob());
                await writable.close();
                return;
            }
            const link = document.createElement("a");
            link.href = endpoint;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            if (error?.name !== "AbortError") {
                window.alert(`Image download failed: ${error}`);
            }
        } finally {
            button.disabled = false;
        }
    };

    const sanitizeRemoteUrlsInHtml = (html) => String(html || "").replace(
        /\b((?:href|src)\s*=\s*)(["'])(.*?)\2/gi,
        (match, prefix, quote, value) => {
            const trimmed = String(value || "").trim();
            if (/^https?:\/\//i.test(trimmed)) return match;
            return `${prefix}${quote}${quote}`;
        }
    );

    let externalImageHover = null;
    let externalImageHoverTimer = null;

    const ensureExternalImageHover = () => {
        if (externalImageHover) return externalImageHover;
        const overlay = document.createElement("div");
        overlay.className = "chat-image-hover-preview";
        overlay.hidden = true;
        overlay.innerHTML = `
            <a class="chat-image-hover-link" target="_blank" rel="noopener noreferrer">
                <img class="chat-image-hover-image" alt="Large external image preview">
            </a>
            <button class="chat-image-hover-download" type="button" title="Download image" aria-label="Download image">⇩</button>
        `;
        const cancelHide = () => {
            if (externalImageHoverTimer !== null) {
                window.clearTimeout(externalImageHoverTimer);
                externalImageHoverTimer = null;
            }
        };
        overlay.addEventListener("mouseenter", cancelHide);
        overlay.addEventListener("mouseleave", () => {
            externalImageHoverTimer = window.setTimeout(() => {
                overlay.hidden = true;
            }, 160);
        });
        overlay.querySelector(".chat-image-hover-download")
            .addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                const button = event.currentTarget;
                downloadExternalImage(
                    overlay.dataset.imageUrl || "",
                    button,
                    overlay.dataset.imageFilename || ""
                );
            });
        document.body.appendChild(overlay);
        externalImageHover = overlay;
        return overlay;
    };

    const hideExternalImageHover = () => {
        if (!externalImageHover) return;
        if (externalImageHoverTimer !== null) {
            window.clearTimeout(externalImageHoverTimer);
        }
        externalImageHoverTimer = window.setTimeout(() => {
            externalImageHover.hidden = true;
        }, 160);
    };

    const positionExternalImageHover = (overlay, target) => {
        const targetRect = target.getBoundingClientRect();
        const overlayRect = overlay.getBoundingClientRect();
        const margin = 12;
        const gap = 8;
        let left = targetRect.right + gap;
        if (left + overlayRect.width > window.innerWidth - margin) {
            left = targetRect.left - overlayRect.width - gap;
        }
        left = Math.max(
            margin,
            Math.min(left, window.innerWidth - overlayRect.width - margin)
        );
        const top = Math.max(
            margin,
            Math.min(targetRect.top, window.innerHeight - overlayRect.height - margin)
        );
        overlay.style.left = `${Math.round(left)}px`;
        overlay.style.top = `${Math.round(top)}px`;
        overlay.style.visibility = "visible";
    };

    const showExternalImageHover = (preview, image, url) => {
        if (!preview.classList.contains("is-available") || !image.src) return;
        const overlay = ensureExternalImageHover();
        if (externalImageHoverTimer !== null) {
            window.clearTimeout(externalImageHoverTimer);
            externalImageHoverTimer = null;
        }
        const hoverImage = overlay.querySelector(".chat-image-hover-image");
        const hoverLink = overlay.querySelector(".chat-image-hover-link");
        overlay.dataset.imageUrl = url;
        overlay.dataset.imageFilename = preview.dataset.imageFilename || "";
        hoverLink.href = url;
        hoverImage.src = image.src;
        overlay.style.visibility = "hidden";
        overlay.hidden = false;
        window.requestAnimationFrame(() => positionExternalImageHover(overlay, image));
    };

    const hydrateAssistantImages = (root) => {
        root.querySelectorAll("[data-chat-image-preview]:not([data-image-bound])")
            .forEach((preview) => {
                preview.setAttribute("data-image-bound", "true");
                const url = preview.getAttribute("data-image-url") || "";
                const image = preview.querySelector(".chat-markdown-image");
                const download = preview.querySelector(".chat-markdown-image-download");
                const filename = preview.dataset.imageFilename || "";
                if (!url || !image || !download) return;

                let finished = false;
                let proxyStarted = false;
                const probe = new Image();
                const finish = (available, source = url) => {
                    if (finished) return;
                    window.clearTimeout(timeout);
                    if (!available) return;
                    finished = true;
                    image.src = source;
                    preview.classList.add("is-available");
                };
                const tryProxyPreview = () => {
                    if (finished || proxyStarted) return;
                    proxyStarted = true;
                    window.clearTimeout(timeout);
                    const proxyUrl = `${externalImageDownloadUrl}?preview=1&url=${
                        encodeURIComponent(url)
                    }`;
                    image.addEventListener("load", () => {
                        finish(
                            image.naturalWidth > 0 && image.naturalHeight > 0,
                            proxyUrl
                        );
                    }, { once: true });
                    image.src = proxyUrl;
                };
                const timeout = window.setTimeout(
                    tryProxyPreview,
                    externalImageTimeoutMs
                );
                probe.addEventListener(
                    "load",
                    () => finish(probe.naturalWidth > 0 && probe.naturalHeight > 0),
                    { once: true }
                );
                probe.addEventListener("error", tryProxyPreview, { once: true });
                image.addEventListener("error", () => {
                    image.removeAttribute("src");
                    preview.classList.remove("is-available");
                    hideExternalImageHover();
                });
                image.addEventListener("mouseenter", () => {
                    showExternalImageHover(preview, image, url);
                });
                image.addEventListener("mouseleave", hideExternalImageHover);
                image.closest("a")?.addEventListener("focus", () => {
                    showExternalImageHover(preview, image, url);
                });
                image.closest("a")?.addEventListener("blur", hideExternalImageHover);
                download.addEventListener("click", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    downloadExternalImage(url, download, filename);
                });
                probe.src = url;
            });
    };

    const createExternalImagePreview = (url, filename) => {
        const preview = document.createElement("span");
        preview.className = "chat-markdown-image-preview";
        preview.dataset.chatImagePreview = "";
        preview.dataset.imageUrl = url;
        preview.dataset.imageFilename = filename || "";

        const fallback = document.createElement("a");
        fallback.className = "chat-markdown-image-fallback";
        fallback.href = url;
        fallback.target = "_blank";
        fallback.rel = "noopener noreferrer";
        fallback.textContent = url;

        const imageLink = document.createElement("a");
        imageLink.className = "chat-markdown-image-link";
        imageLink.href = url;
        imageLink.target = "_blank";
        imageLink.rel = "noopener noreferrer";
        const image = document.createElement("img");
        image.className = "chat-markdown-image";
        image.alt = "External image preview";
        imageLink.appendChild(image);

        const reverse = document.createElement("button");
        reverse.className = "chat-markdown-image-reverse";
        reverse.type = "button";
        reverse.dataset.reverseImageSrc = url;
        reverse.title = "Reverse image search";
        reverse.setAttribute("aria-label", "Reverse image search");
        reverse.textContent = "⌕";

        const download = document.createElement("button");
        download.className = "chat-markdown-image-download";
        download.type = "button";
        download.title = "Download image";
        download.setAttribute("aria-label", "Download image");
        download.textContent = "⇩";

        preview.append(fallback, imageLink, reverse, download);
        return preview;
    };

    const inspectExternalImage = (url) => {
        if (!externalImageInspections.has(url)) {
            const endpoint = `${externalImageInspectUrl}?url=${encodeURIComponent(url)}`;
            externalImageInspections.set(
                url,
                fetch(endpoint, { cache: "no-store" })
                    .then((response) => response.ok ? response.json() : null)
                    .catch(() => null)
            );
        }
        return externalImageInspections.get(url);
    };

    const hydrateOpaqueAssistantImages = (root) => {
        root.querySelectorAll(
            "[data-external-image-candidate]:not([data-image-inspected])"
        ).forEach((link) => {
            link.dataset.imageInspected = "true";
            const url = link.dataset.externalImageCandidate || "";
            if (!url) return;
            inspectExternalImage(url).then((result) => {
                if (!result?.is_image || !link.isConnected) return;
                link.replaceWith(createExternalImagePreview(url, result.filename));
                hydrateAssistantImages(root);
            });
        });
    };

    const hydrateAssistantAudio = (root) => {
        root.querySelectorAll("[data-chat-audio-preview]:not([data-audio-bound])")
            .forEach((preview) => {
                preview.setAttribute("data-audio-bound", "true");
                const url = preview.getAttribute("data-audio-url") || "";
                const mount = preview.querySelector("[data-chat-audio-player]");
                if (!url || !mount || !chatMedia?.createAudio) return;

                let label = "Audio stream";
                try {
                    label = new URL(url).hostname || label;
                } catch (error) {
                }
                const player = chatMedia.createAudio(
                    url,
                    label,
                    true,
                    { preload: "none" }
                );
                player.classList.add("chat-audio-player--external");
                const audio = player.querySelector("audio");
                audio?.addEventListener("error", () => {
                    player.classList.add("is-unavailable");
                    const name = player.querySelector(".chat-attachment-name");
                    if (name) {
                        name.textContent = "Stream unavailable";
                        name.title = "Open the original stream URL instead";
                    }
                });
                mount.appendChild(player);
            });
    };

    let webpagePreviewHover = null;

    const ensureWebpagePreviewHover = () => {
        if (webpagePreviewHover) return webpagePreviewHover;
        const preview = document.createElement("div");
        preview.className = "chat-webpage-hover-preview";
        preview.hidden = true;
        const image = document.createElement("img");
        image.alt = "Webpage screenshot preview";
        preview.appendChild(image);
        document.body.appendChild(preview);
        webpagePreviewHover = preview;
        return preview;
    };

    const positionWebpagePreview = (preview, link) => {
        const linkRect = link.getBoundingClientRect();
        const previewRect = preview.getBoundingClientRect();
        const margin = 12;
        const gap = 8;
        let left = linkRect.right + gap;
        if (left + previewRect.width > window.innerWidth - margin) {
            left = linkRect.left - previewRect.width - gap;
        }
        left = Math.max(
            margin,
            Math.min(left, window.innerWidth - previewRect.width - margin)
        );
        const top = Math.max(
            margin,
            Math.min(linkRect.top, window.innerHeight - previewRect.height - margin)
        );
        preview.style.left = `${Math.round(left)}px`;
        preview.style.top = `${Math.round(top)}px`;
        preview.style.visibility = "visible";
    };

    const showWebpagePreview = (link, record, options = {}) => {
        const preview = ensureWebpagePreviewHover();
        const image = preview.querySelector("img");
        const fixedHeight = Number(options.fixedHeight);
        if (Number.isFinite(fixedHeight) && fixedHeight > 0) {
            image.style.height = `${fixedHeight}px`;
            image.style.width = "auto";
            image.style.maxHeight = `${fixedHeight}px`;
            preview.style.maxWidth = "min(1200px, calc(100vw - 24px))";
        } else {
            image.style.height = "";
            image.style.width = "";
            image.style.maxHeight = "";
            preview.style.maxWidth = "";
        }
        image.src = `/chat/preview/${encodeURIComponent(record.filename)}`;
        preview.style.visibility = "hidden";
        preview.hidden = false;
        image.onload = () => positionWebpagePreview(preview, link);
        window.requestAnimationFrame(() => positionWebpagePreview(preview, link));
    };

    const hideWebpagePreview = () => {
        if (webpagePreviewHover) webpagePreviewHover.hidden = true;
    };

    const webpagePreviewCache = new Map();
    const webpagePreviewInflight = new Map();
    let activeWebpagePreviewLink = null;

    const ensureWebpageLinkPreview = async (url) => {
        const normalized = String(url || "").trim();
        if (!normalized) throw new Error("A webpage URL is required.");
        if (webpagePreviewCache.has(normalized)) {
            return webpagePreviewCache.get(normalized);
        }
        if (webpagePreviewInflight.has(normalized)) {
            return webpagePreviewInflight.get(normalized);
        }
        const request = api.json("/chat/webpage_preview", {
            method: "POST",
            body: {
                url: normalized,
                tab_uuid: window.getActiveTabUuid?.() || "",
            },
        }).then((payload) => {
            webpagePreviewCache.set(normalized, payload);
            return payload;
        }).finally(() => {
            webpagePreviewInflight.delete(normalized);
        });
        webpagePreviewInflight.set(normalized, request);
        return request;
    };

    const isWebpagePreviewEnabled = () => (
        !globalToolSettingsLoaded
        || globalToolSettings.capture_webpage_preview !== false
    );

    document.addEventListener("mouseover", async (event) => {
        const link = event.target.closest("a[data-webpage-preview-url]");
        if (!link || link.contains(event.relatedTarget)) return;
        if (!isWebpagePreviewEnabled()) return;
        const url = link.dataset.webpagePreviewUrl || "";
        if (!url) return;
        activeWebpagePreviewLink = link;
        const shouldWait = !webpagePreviewCache.has(url);
        if (shouldWait) link.style.cursor = "progress";
        try {
            const payload = await ensureWebpageLinkPreview(url);
            if (shouldWait) link.style.cursor = "";
            if (activeWebpagePreviewLink !== link || !link.isConnected) return;
            showWebpagePreview(link, { filename: payload.filename }, { fixedHeight: 400 });
        } catch (error) {
            if (shouldWait) link.style.cursor = "";
            if (activeWebpagePreviewLink === link) {
                hideWebpagePreview();
            }
        }
    });

    document.addEventListener("mouseout", (event) => {
        const link = event.target.closest("a[data-webpage-preview-url]");
        if (!link || link.contains(event.relatedTarget)) return;
        if (activeWebpagePreviewLink === link) {
            activeWebpagePreviewLink = null;
        }
        hideWebpagePreview();
    });

    document.addEventListener("focusin", async (event) => {
        const link = event.target.closest("a[data-webpage-preview-url]");
        if (!link) return;
        if (!isWebpagePreviewEnabled()) return;
        const url = link.dataset.webpagePreviewUrl || "";
        if (!url) return;
        activeWebpagePreviewLink = link;
        const shouldWait = !webpagePreviewCache.has(url);
        if (shouldWait) link.style.cursor = "progress";
        try {
            const payload = await ensureWebpageLinkPreview(url);
            if (shouldWait) link.style.cursor = "";
            if (activeWebpagePreviewLink !== link || !link.isConnected) return;
            showWebpagePreview(link, { filename: payload.filename }, { fixedHeight: 400 });
        } catch (error) {
            if (shouldWait) link.style.cursor = "";
            if (activeWebpagePreviewLink === link) {
                hideWebpagePreview();
            }
        }
    });

    document.addEventListener("focusout", (event) => {
        const link = event.target.closest("a[data-webpage-preview-url]");
        if (!link) return;
        if (activeWebpagePreviewLink === link) {
            activeWebpagePreviewLink = null;
        }
        hideWebpagePreview();
    });

    const balanceAssistantTables = (root) => {
        window.CairnmarkTableTools.balance(root);
    };

    const hydrateAssistantMedia = (root) => {
        balanceAssistantTables(root);
        hydrateAssistantImages(root);
        hydrateOpaqueAssistantImages(root);
        hydrateAssistantAudio(root);
    };

    const paintQualityStars = (wrap, value) => {
        const rating = Math.max(
            0,
            Math.min(5, Math.round((Number(value) || 0) * 2) / 2)
        );
        wrap.querySelectorAll(".chat-quality-star").forEach((star) => {
            const index = Number(star.dataset.star);
            star.classList.toggle("is-full", rating >= index);
            star.classList.toggle(
                "is-half",
                rating >= index - 0.5 && rating < index
            );
        });
        const label = rating > 0
            ? `${rating.toFixed(1).replace(/\.0$/, "")} out of 5`
            : "Unrated";
        wrap.setAttribute("aria-label", `Model quality: ${label}`);
    };

    const createQualityStars = (message) => {
        const wrap = document.createElement("div");
        wrap.className = "chat-quality";
        wrap.dataset.chatQuality = "1";
        const stars = document.createElement("div");
        stars.className = "chat-quality-stars";
        stars.setAttribute("role", "group");
        for (let index = 1; index <= 5; index += 1) {
            const star = document.createElement("span");
            star.className = "chat-quality-star";
            star.dataset.star = String(index);
            const base = document.createElement("span");
            base.className = "chat-quality-star-base";
            base.textContent = "★";
            base.setAttribute("aria-hidden", "true");
            const fill = document.createElement("span");
            fill.className = "chat-quality-star-fill";
            fill.textContent = "★";
            fill.setAttribute("aria-hidden", "true");
            const left = document.createElement("button");
            left.type = "button";
            left.className = "chat-quality-half chat-quality-half--left";
            left.dataset.rating = String(index - 0.5);
            left.title = `Rate ${index - 0.5} out of 5`;
            left.setAttribute("aria-label", left.title);
            const right = document.createElement("button");
            right.type = "button";
            right.className = "chat-quality-half chat-quality-half--right";
            right.dataset.rating = String(index);
            right.title = `Rate ${index} out of 5`;
            right.setAttribute("aria-label", right.title);
            star.append(base, fill, left, right);
            stars.appendChild(star);
        }
        wrap.appendChild(stars);
        let storedRating = Math.max(
            0,
            Math.min(
                5,
                Math.round((Number(message.dataset.modelQuality) || 0) * 2) / 2
            )
        );
        wrap.dataset.rating = String(storedRating);
        paintQualityStars(wrap, storedRating);

        const previewRating = (event) => {
            const half = event.target.closest(".chat-quality-half");
            if (!half) return;
            paintQualityStars(wrap, Number(half.dataset.rating));
        };
        const restoreRating = () => paintQualityStars(wrap, storedRating);
        wrap.addEventListener("pointerover", previewRating);
        wrap.addEventListener("pointerleave", restoreRating);
        wrap.addEventListener("focusin", previewRating);
        wrap.addEventListener("focusout", (event) => {
            if (!wrap.contains(event.relatedTarget)) restoreRating();
        });
        stars.addEventListener("click", async (event) => {
            const half = event.target.closest(".chat-quality-half");
            if (!half) return;
            const value = Number(half.dataset.rating);
            const previous = storedRating;
            storedRating = Math.abs(previous - value) < 1e-9 ? 0 : value;
            wrap.dataset.rating = String(storedRating);
            paintQualityStars(wrap, storedRating);
            const messageId = message.dataset.messageId;
            if (!messageId) return;
            try {
                const result = await api.json("/chat/set_model_quality", {
                    method: "POST",
                    body: { message_id: messageId, rating: storedRating },
                });
                const totals = result?.totals;
                if (totals && typeof window.updateModelQualityBadges === "function") {
                    window.updateModelQualityBadges(
                        totals.model_name,
                        totals.quality_score,
                        totals.votes,
                        totals.quality_level,
                        totals.average
                    );
                }
            } catch (error) {
                storedRating = previous;
                wrap.dataset.rating = String(storedRating);
                paintQualityStars(wrap, storedRating);
            }
        });
        return wrap;
    };

    const chatTagResponseModal = document.querySelector("[data-chat-tag-response-modal]");
    const chatTagSettingsModal = document.querySelector("[data-chat-tag-settings-modal]");
    const chatTagResponseTags = document.querySelector("[data-chat-tag-response-tags]");
    const chatTagResponseStatus = document.querySelector("[data-chat-tag-response-status]");
    const chatTagSaveResponseBtn = document.querySelector("[data-chat-tag-save-response]");
    const chatTagGenerateResponseBtn = document.querySelector("[data-chat-tag-generate-response]");
    const chatTagReembedResponseBtn = document.querySelector("[data-chat-tag-reembed-response]");
    const chatTagDeleteResponseBtn = document.querySelector("[data-chat-tag-delete-response]");
    const chatTagSaveSettingsBtn = document.querySelector("[data-chat-tag-save-settings]");
    const chatTagSettingsOpenBtn = document.querySelector("[data-chat-tag-settings-open]");
    let chatTagModalMessageId = null;

    const chatTagEls = () => ({
        mode: document.querySelector("[data-chat-tag-mode]"),
        model: document.querySelector("[data-chat-tag-model]"),
        prompt: document.querySelector("[data-chat-tag-prompt]"),
        embeddingEnabled: document.querySelector("[data-chat-tag-embedding-enabled]"),
        embeddingModel: document.querySelector("[data-chat-tag-embedding-model]"),
        threshold: document.querySelector("[data-chat-tag-semantic-threshold]"),
        maxResults: document.querySelector("[data-chat-tag-semantic-max-results]"),
        normalize: document.querySelector("[data-chat-tag-normalize-embeddings]"),
    });

    const syncEmbeddingEnabledSwitch = () => {
        const els = chatTagEls();
        const hasModel = Boolean(String(els.embeddingModel?.value || "").trim());
        if (!els.embeddingEnabled) return;
        els.embeddingEnabled.disabled = !hasModel;
        els.embeddingEnabled.classList.toggle("is-disabled", !hasModel);
        if (!hasModel) els.embeddingEnabled.setAttribute("aria-checked", "false");
    };

    const syncTagModeSwitch = () => {
        const els = chatTagEls();
        const hasModel = Boolean(String(els.model?.value || "").trim());
        if (!els.mode) return;
        els.mode.disabled = !hasModel;
        els.mode.classList.toggle("is-disabled", !hasModel);
        if (!hasModel) els.mode.setAttribute("aria-checked", "false");
    };

    const fillChatTagSettingsModal = () => {
        const settings = chatTagSettings();
        const els = chatTagEls();
        if (els.model) els.model.value = settings.tag_model || "";
        if (els.mode) els.mode.setAttribute("aria-checked", (settings.tag_mode || "manual") === "auto" ? "true" : "false");
        if (els.prompt) els.prompt.value = settings.tag_prompt || "";
        if (els.embeddingModel) els.embeddingModel.value = settings.embedding_model || "";
        if (els.embeddingEnabled) els.embeddingEnabled.setAttribute("aria-checked", settings.embedding_enabled ? "true" : "false");
        if (els.threshold) els.threshold.value = settings.semantic_threshold ?? 0.35;
        if (els.maxResults) els.maxResults.value = settings.semantic_max_results ?? 20;
        if (els.normalize) els.normalize.checked = settings.normalize_embeddings !== false;
        syncTagModeSwitch();
        syncEmbeddingEnabledSwitch();
    };

    const openChatTagResponseModal = (messageId = null) => {
        if (!chatTagResponseModal) return;
        chatTagModalMessageId = messageId ? String(messageId) : null;
        if (chatTagResponseTags) {
            const msg = chatTagModalMessageId
                ? activeChatHistory?.querySelector(`.chat-message[data-message-id="${CSS.escape(chatTagModalMessageId)}"]`)
                : null;
            chatTagResponseTags.value = msg?.dataset.tags || "";
        }
        if (chatTagResponseStatus) chatTagResponseStatus.textContent = "";
        chatTagResponseModal.hidden = false;
    };
    const closeChatTagResponseModal = () => { if (chatTagResponseModal) chatTagResponseModal.hidden = true; };
    const openChatTagSettingsModal = () => {
        if (!chatTagSettingsModal) return;
        fillChatTagSettingsModal();
        if (chatTagResponseStatus) chatTagResponseStatus.textContent = "";
        chatTagSettingsModal.hidden = false;
    };
    const closeChatTagSettingsModal = () => { if (chatTagSettingsModal) chatTagSettingsModal.hidden = true; };

    document.querySelectorAll("[data-chat-tag-response-close]").forEach((btn) => btn.addEventListener("click", closeChatTagResponseModal));
    document.querySelectorAll("[data-chat-tag-settings-close]").forEach((btn) => btn.addEventListener("click", closeChatTagSettingsModal));
    chatTagResponseModal?.addEventListener("click", (event) => { if (event.target === chatTagResponseModal) closeChatTagResponseModal(); });
    chatTagSettingsModal?.addEventListener("click", (event) => { if (event.target === chatTagSettingsModal) closeChatTagSettingsModal(); });
    chatTagSettingsOpenBtn?.addEventListener("click", openChatTagSettingsModal);

    const chatTagModeSwitch = document.querySelector("[data-chat-tag-mode]");
    chatTagModeSwitch?.addEventListener("click", () => {
        if (chatTagModeSwitch.disabled) return;
        const on = chatTagModeSwitch.getAttribute("aria-checked") === "true";
        chatTagModeSwitch.setAttribute("aria-checked", on ? "false" : "true");
    });
    const chatTagEmbeddingSwitch = document.querySelector("[data-chat-tag-embedding-enabled]");
    chatTagEmbeddingSwitch?.addEventListener("click", () => {
        if (chatTagEmbeddingSwitch.disabled) return;
        const on = chatTagEmbeddingSwitch.getAttribute("aria-checked") === "true";
        chatTagEmbeddingSwitch.setAttribute("aria-checked", on ? "false" : "true");
    });
    document.querySelector("[data-chat-tag-embedding-model]")?.addEventListener("change", syncEmbeddingEnabledSwitch);
    document.querySelector("[data-chat-tag-model]")?.addEventListener("change", syncTagModeSwitch);

    const applyTagStatusToMessage = (message, status) => {
        if (!message || !status) return;
        message.dataset.tags = String(status.tags || "");
        message.dataset.tagState = String(status.state || "no_tags");
        const btn = message.querySelector("[data-chat-tag-btn]");
        if (btn) updateTagButton(btn, message);
        window.syncChatSearchAvailability?.();
    };

    const updateTagButton = (btn, message) => {
        const state = message?.dataset.tagState || "no_tags";
        const autoMode = (chatTagSettings().tag_mode || "manual") === "auto";
        btn.dataset.tagState = state;
        btn.classList.toggle("is-auto", autoMode);
        const labels = {
            no_tags: "No tags",
            tags: "Tags (no embedding)",
            tags_embedded: "Tags and embedding",
            embedding_missing: "Tags, embedding missing",
            embedding_missing_stale: "Tags, embedding stale/missing",
            generating: "Generating tags...",
            failed: "Tag generation failed",
        };
        const title = labels[state] || "Tags";
        btn.title = `${title}. Left click: generate tags. Right click: tag settings.`;
        btn.setAttribute("aria-label", btn.title);
    };

    const generateTagsForMessage = async (messageId, btn = null, manual = false) => {
        if (!messageId) return;
        const tagModel = String(chatTagSettings().tag_model || "").trim();
        if (!tagModel) {
            if (manual) window.alert("Select a tag generation model in Tag and search settings before generating tags.");
            return;
        }
        const msg = activeChatHistory?.querySelector(`.chat-message[data-message-id="${CSS.escape(String(messageId))}"]`);
        if (btn) { btn.disabled = true; btn.classList.add("is-generating"); }
        if (msg) msg.dataset.tagState = "generating";
        if (msg && btn) updateTagButton(btn, msg);
        try {
            const response = await fetch(`/chat/message/${encodeURIComponent(messageId)}/tags/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tab_uuid: currentTabUuid() }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Tag generation failed");
            if (msg) applyTagStatusToMessage(msg, data.status);
            if (chatTagModalMessageId === String(messageId) && chatTagResponseTags) {
                chatTagResponseTags.value = data.status?.tags || "";
            }
            if (chatSearchInput?.value?.trim()) window.reapplyChatSearch?.();
            if (data.warning) window.alert(data.warning);
            return data;
        } catch (error) {
            if (msg) { msg.dataset.tagState = "failed"; if (btn) updateTagButton(btn, msg); }
            if (chatTagResponseStatus) chatTagResponseStatus.textContent = error.message || "Tag generation failed";
            if (manual) window.alert(error.message || "Tag generation failed");
        } finally {
            if (btn) { btn.disabled = false; btn.classList.remove("is-generating"); }
            if (msg && btn) updateTagButton(btn, msg);
        }
    };

    const createChatTagButton = (message) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chat-tag-btn";
        btn.dataset.chatTagBtn = "1";
        btn.textContent = "#";
        updateTagButton(btn, message);
        btn.addEventListener("click", (event) => {
            event.preventDefault();
            const messageId = message.dataset.messageId;
            if (messageId) generateTagsForMessage(messageId, btn, true);
        });
        btn.addEventListener("contextmenu", (event) => {
            event.preventDefault();
            openChatTagResponseModal(message.dataset.messageId || null);
        });
        return btn;
    };

    chatTagSaveSettingsBtn?.addEventListener("click", async () => {
        const els = chatTagEls();
        const settingsStatus = document.querySelector("[data-chat-tag-settings-status]");
        const payload = {
            tag_mode: els.mode?.getAttribute("aria-checked") === "true" ? "auto" : "manual",
            tag_model: els.model?.value || "",
            tag_prompt: els.prompt?.value || "",
            embedding_enabled: els.embeddingEnabled?.getAttribute("aria-checked") === "true",
            embedding_model: els.embeddingModel?.value || "",
            semantic_threshold: Number(els.threshold?.value ?? 0.35),
            semantic_max_results: Number(els.maxResults?.value ?? 20),
            normalize_embeddings: Boolean(els.normalize?.checked),
            search_target: (() => { const body = document.querySelector("[data-chat-search-target-body]")?.getAttribute("aria-checked") === "true"; const tags = document.querySelector("[data-chat-search-target-tags]")?.getAttribute("aria-checked") === "true"; return body && tags ? "both" : body ? "body" : tags ? "tags" : "none"; })(),
            search_mode: document.querySelector("[data-chat-search-mode]")?.getAttribute("aria-checked") === "true" ? "semantic" : "exact",
            case_sensitive: document.querySelector("[data-chat-search-case]")?.getAttribute("aria-checked") === "true",
            whole_word: document.querySelector("[data-chat-search-whole]")?.getAttribute("aria-checked") === "true",
            include_user_requests: document.querySelector("[data-chat-search-user]")?.getAttribute("aria-checked") === "true",
        };
        if (!payload.tag_model) {
            payload.tag_mode = "manual";
        }
        if (!payload.embedding_model) {
            payload.embedding_enabled = false;
        }
        if (payload.search_mode === "semantic" && (!payload.embedding_enabled || !payload.embedding_model)) {
            payload.search_mode = "exact";
        }
        chatTagSaveSettingsBtn.disabled = true;
        if (settingsStatus) settingsStatus.textContent = "";
        try {
            const response = await fetch("/chat/tag_search_settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not save tag settings.");
            setChatTagSettings(data.settings || payload);
            initChatSearchControls();
            document.querySelectorAll(".chat-message--assistant").forEach((msg) => {
                const b = msg.querySelector("[data-chat-tag-btn]");
                if (b) updateTagButton(b, msg);
            });
            closeChatTagSettingsModal();
        } catch (error) {
            if (settingsStatus) settingsStatus.textContent = error.message || "Save failed";
        } finally {
            chatTagSaveSettingsBtn.disabled = false;
        }
    });

    chatTagSaveResponseBtn?.addEventListener("click", async () => {
        if (!chatTagModalMessageId) return;
        const original = chatTagSaveResponseBtn.textContent;
        chatTagSaveResponseBtn.disabled = true;
        chatTagSaveResponseBtn.classList.add("is-loading");
        chatTagSaveResponseBtn.textContent = "Saving...";
        try {
            const response = await fetch(`/chat/message/${encodeURIComponent(chatTagModalMessageId)}/tags`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tags: chatTagResponseTags?.value || "", tab_uuid: currentTabUuid() }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not save tags.");
            const msg = activeChatHistory?.querySelector(`.chat-message[data-message-id="${CSS.escape(chatTagModalMessageId)}"]`);
            if (msg) applyTagStatusToMessage(msg, data.status);
            if (data.warning) window.alert(data.warning);
            closeChatTagResponseModal();
        } catch (error) {
            if (chatTagResponseStatus) chatTagResponseStatus.textContent = error.message || "Save failed";
        } finally {
            chatTagSaveResponseBtn.disabled = false;
            chatTagSaveResponseBtn.classList.remove("is-loading");
            chatTagSaveResponseBtn.textContent = original;
        }
    });

    chatTagGenerateResponseBtn?.addEventListener("click", async () => {
        if (!chatTagModalMessageId) return;
        const tagModel = String(chatTagSettings().tag_model || "").trim();
        if (!tagModel) {
            window.alert("Select a tag generation model in Tag and search settings before generating tags.");
            return;
        }
        const original = chatTagGenerateResponseBtn.textContent;
        chatTagGenerateResponseBtn.disabled = true;
        chatTagGenerateResponseBtn.classList.add("is-loading");
        chatTagGenerateResponseBtn.textContent = "Generating...";
        if (chatTagResponseStatus) chatTagResponseStatus.textContent = "";
        try {
            const response = await fetch(`/chat/message/${encodeURIComponent(chatTagModalMessageId)}/tags/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tab_uuid: currentTabUuid(), persist: false }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Tag generation failed");
            if (chatTagResponseTags) chatTagResponseTags.value = data.tags || "";
            if (chatTagResponseStatus) chatTagResponseStatus.textContent = "Tags generated. Click Save tags to keep them.";
        } catch (error) {
            if (chatTagResponseStatus) chatTagResponseStatus.textContent = error.message || "Tag generation failed";
            window.alert(error.message || "Tag generation failed");
        } finally {
            chatTagGenerateResponseBtn.disabled = false;
            chatTagGenerateResponseBtn.classList.remove("is-loading");
            chatTagGenerateResponseBtn.textContent = original;
        }
    });

    chatTagReembedResponseBtn?.addEventListener("click", async () => {
        if (!chatTagModalMessageId) return;
        const msg = activeChatHistory?.querySelector(`.chat-message[data-message-id="${CSS.escape(String(chatTagModalMessageId))}"]`);
        const savedTags = String(msg?.dataset.tags || "").trim();
        if (!savedTags) {
            window.alert("No saved tags to embed. Save tags first.");
            return;
        }
        const settings = chatTagSettings();
        if (!settings.embedding_enabled || !String(settings.embedding_model || "").trim()) {
            window.alert("Enable embedding and select an embedding model in Tag and search settings first.");
            return;
        }
        const original = chatTagReembedResponseBtn.textContent;
        chatTagReembedResponseBtn.disabled = true;
        chatTagReembedResponseBtn.classList.add("is-loading");
        chatTagReembedResponseBtn.textContent = "Embedding...";
        if (chatTagResponseStatus) chatTagResponseStatus.textContent = "";
        try {
            const response = await fetch(`/chat/message/${encodeURIComponent(chatTagModalMessageId)}/tags/embed`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tab_uuid: currentTabUuid() }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Embedding failed");
            if (msg) applyTagStatusToMessage(msg, data.status);
            if (chatTagResponseStatus) chatTagResponseStatus.textContent = "Embedding regenerated with current settings.";
        } catch (error) {
            if (chatTagResponseStatus) chatTagResponseStatus.textContent = error.message || "Embedding failed";
            window.alert(error.message || "Embedding failed");
        } finally {
            chatTagReembedResponseBtn.disabled = false;
            chatTagReembedResponseBtn.classList.remove("is-loading");
            chatTagReembedResponseBtn.textContent = original;
        }
    });

    chatTagDeleteResponseBtn?.addEventListener("click", async () => {
        if (!chatTagModalMessageId) return;
        if (!window.confirm("Delete all saved tags and embedding for this response?")) return;
        const original = chatTagDeleteResponseBtn.textContent;
        chatTagDeleteResponseBtn.disabled = true;
        chatTagDeleteResponseBtn.textContent = "Deleting...";
        if (chatTagResponseStatus) chatTagResponseStatus.textContent = "";
        try {
            const response = await fetch(`/chat/message/${encodeURIComponent(chatTagModalMessageId)}/tags/delete`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tab_uuid: currentTabUuid() }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Delete failed");
            const msg = activeChatHistory?.querySelector(`.chat-message[data-message-id="${CSS.escape(String(chatTagModalMessageId))}"]`);
            if (msg) applyTagStatusToMessage(msg, data.status);
            if (chatTagResponseTags) chatTagResponseTags.value = "";
            if (chatTagResponseStatus) chatTagResponseStatus.textContent = "Tags and embedding deleted.";
        } catch (error) {
            if (chatTagResponseStatus) chatTagResponseStatus.textContent = error.message || "Delete failed";
            window.alert(error.message || "Delete failed");
        } finally {
            chatTagDeleteResponseBtn.disabled = false;
            chatTagDeleteResponseBtn.textContent = original;
        }
    });
    const chatSearchInput = document.querySelector("[data-chat-search-input]");
    const chatSearchSubmit = document.querySelector("[data-chat-search-submit]");
    const chatSearchTargetBody = document.querySelector("[data-chat-search-target-body]");
    const chatSearchTargetTags = document.querySelector("[data-chat-search-target-tags]");
    const getChatSearchTarget = () => {
        const body = chatSearchTargetBody?.getAttribute("aria-checked") === "true";
        const tags = chatSearchTargetTags?.getAttribute("aria-checked") === "true";
        if (body && tags) return "both";
        if (body) return "body";
        if (tags) return "tags";
        return "none";
    };
    const setChatSearchTarget = (target) => {
        const t = String(target || "tags").toLowerCase();
        const body = t === "body" || t === "both";
        const tags = t === "tags" || t === "both";
        if (chatSearchTargetBody) chatSearchTargetBody.setAttribute("aria-checked", body ? "true" : "false");
        if (chatSearchTargetTags) chatSearchTargetTags.setAttribute("aria-checked", tags ? "true" : "false");
    };
    const chatSearchMode = document.querySelector("[data-chat-search-mode]");
    const chatSearchCase = document.querySelector("[data-chat-search-case]");
    const chatSearchWhole = document.querySelector("[data-chat-search-whole]");
    const chatSearchUser = document.querySelector("[data-chat-search-user]");
    const chatSearchPrev = document.querySelector("[data-chat-search-prev]");
    const chatSearchNext = document.querySelector("[data-chat-search-next]");
    const chatSearchCount = document.querySelector("[data-chat-search-count]");
    const chatRequestPrev = document.querySelector("[data-chat-request-prev]");
    const chatRequestNext = document.querySelector("[data-chat-request-next]");
    const chatRequestCount = document.querySelector("[data-chat-request-count]");
    let chatRequestIndex = 0;
    const chatSearchNotice = document.querySelector("[data-chat-search-notice]");
    let chatSearchMatches = [];
    let chatSearchIndex = -1;
    let chatSearchTimer = null;

    let chatSearchLastParams = null;

    const clearChatSearchHighlights = () => {
        activeChatHistory?.querySelectorAll(".chat-search-mark").forEach((mark) => {
            const parent = mark.parentNode;
            if (!parent) return;
            parent.replaceChild(document.createTextNode(mark.textContent || ""), mark);
            parent.normalize();
        });
    };

    let chatSearchStopwords = new Set();
    fetch("/static/search-stopwords.txt")
        .then((r) => (r.ok ? r.text() : ""))
        .then((t) => {
            t.split(/\r?\n/).forEach((line) => {
                const w = line.trim().toLowerCase();
                if (w && !w.startsWith("#")) chatSearchStopwords.add(w);
            });
        })
        .catch(() => {});

    const chatSearchPositiveTerms = (query) => {
        const terms = [];
        const re = /([+-]?)(?:"([^"]+)"|(\S+))/g;
        let m;
        while ((m = re.exec(String(query || ""))) !== null) {
            const op = m[1] || "";
            const quoted = m[2] !== undefined;
            const term = m[2] || m[3] || "";
            if (!term || op === "-") continue;
            if (!quoted && chatSearchStopwords.has(term.toLowerCase())) continue;
            terms.push(term);
        }
        if (terms.length) return terms;
        const raw = String(query || "").trim();
        if (!raw) return [];
        const fallback = [];
        const re2 = /([+-]?)(?:"([^"]+)"|(\S+))/g;
        while ((m = re2.exec(raw)) !== null) {
            const op = m[1] || "";
            const term = m[2] || m[3] || "";
            if (term && op !== "-") fallback.push(term);
        }
        return fallback.length ? fallback : [raw];
    };

    const highlightChatSearchInElement = (root, params) => {
        if (!root || !params || params.mode !== "exact") return;
        const terms = chatSearchPositiveTerms(params.query).filter(Boolean);
        if (!terms.length) return;
        const flags = params.case_sensitive ? "g" : "gi";
        const pattern = terms.map((t) => params.whole_word ? `\b${t.replace(/[.*+?^${}()|[\]\\]/g, "\$&")}\b` : t.replace(/[.*+?^${}()|[\]\\]/g, "\$&")).join("|");
        if (!pattern) return;
        let regex;
        try { regex = new RegExp(pattern, flags); } catch (_) { return; }
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                const p = node.parentElement;
                if (!p) return NodeFilter.FILTER_REJECT;
                if (p.closest(".chat-search-mark, script, style, textarea")) return NodeFilter.FILTER_REJECT;
                regex.lastIndex = 0;
                return regex.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
            }
        });
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach((node) => {
            const text = node.nodeValue || "";
            regex.lastIndex = 0;
            let last = 0;
            let match;
            const frag = document.createDocumentFragment();
            let changed = false;
            while ((match = regex.exec(text)) !== null) {
                const start = match.index;
                const end = start + match[0].length;
                if (end <= last) { regex.lastIndex = start + 1; continue; }
                if (start > last) frag.appendChild(document.createTextNode(text.slice(last, start)));
                const mark = document.createElement("mark");
                mark.className = "chat-search-mark";
                mark.textContent = text.slice(start, end);
                frag.appendChild(mark);
                last = end;
                changed = true;
                if (match[0].length === 0) regex.lastIndex += 1;
            }
            if (!changed) return;
            if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
            node.parentNode?.replaceChild(frag, node);
        });
    };

    const applyChatSearchHighlights = (params) => {
        clearChatSearchHighlights();
        if (!params || params.mode !== "exact" || !String(params.query || "").trim()) return;
        activeChatHistory?.querySelectorAll(".chat-message:not(.chat-search-hidden)").forEach((msg) => {
            const content = msg.querySelector(".chat-content");
            if (content) highlightChatSearchInElement(content, params);
        });
    };

    let chatSearchTabSnapshot = new Map();
    let chatSearchMatchedAssistantByGroup = new Map();

    const snapshotChatSearchResponseTabs = () => {
        if (chatSearchTabSnapshot.size) return;
        activeChatHistory?.querySelectorAll(".chat-response-tabs").forEach((root) => {
            const active = root.querySelector(".chat-response-tab.is-active");
            chatSearchTabSnapshot.set(root, active?.dataset.responseTab || "0");
        });
    };

    const restoreChatSearchResponseTabs = () => {
        chatSearchTabSnapshot.forEach((tabId, root) => {
            if (!root?.isConnected) return;
            root.querySelectorAll(".chat-response-tab").forEach((t) => {
                t.classList.toggle("is-active", t.dataset.responseTab === tabId);
            });
            root.querySelectorAll(".chat-response-tab-panel").forEach((p) => {
                p.classList.toggle("is-active", p.dataset.responseTab === tabId);
            });
        });
        chatSearchTabSnapshot = new Map();
        chatSearchMatchedAssistantByGroup = new Map();
    };

    const activateChatSearchResponseTab = (tabsRoot, tabId) => {
        if (!tabsRoot || tabId == null) return;
        tabsRoot.querySelectorAll(".chat-response-tab").forEach((t) => {
            t.classList.toggle("is-active", t.dataset.responseTab === String(tabId));
        });
        tabsRoot.querySelectorAll(".chat-response-tab-panel").forEach((p) => {
            p.classList.toggle("is-active", p.dataset.responseTab === String(tabId));
        });
    };

    const clearChatSearchView = () => {
        clearChatSearchHighlights();
        activeChatHistory?.querySelectorAll(".chat-search-hidden").forEach((el) => el.classList.remove("chat-search-hidden"));
        activeChatHistory?.querySelectorAll(".chat-search-current").forEach((el) => el.classList.remove("chat-search-current"));
        restoreChatSearchResponseTabs();
    };

    const chatSearchPairElements = (msg) => {
        if (!msg) return [];
        const els = new Set([msg]);
        const role = msg.classList.contains("chat-message--user") ? "user" : "assistant";
        if (role === "user") {
            const uid = msg.dataset.messageId;
            activeChatHistory?.querySelectorAll(`.chat-message--assistant[data-parent="${CSS.escape(uid || "")}"]`).forEach((a) => els.add(a));
            let prev = msg.previousElementSibling;
            if (prev && prev.classList.contains("chat-turn-separator")) els.add(prev);
        } else {
            const parent = msg.dataset.parent;
            if (parent) {
                const u = activeChatHistory?.querySelector(`.chat-message--user[data-message-id="${CSS.escape(parent)}"]`);
                if (u) {
                    els.add(u);
                    let prev = u.previousElementSibling;
                    if (prev && prev.classList.contains("chat-turn-separator")) els.add(prev);
                    activeChatHistory?.querySelectorAll(`.chat-message--assistant[data-parent="${CSS.escape(parent)}"]`).forEach((a) => els.add(a));
                }
            }
        }
        els.forEach((el) => {
            const wrap = el.closest(".chat-response-tabs");
            if (wrap) els.add(wrap);
        });
        return Array.from(els);
    };

    const applyChatSearchResults = (matchIds) => {
        clearChatSearchView();
        snapshotChatSearchResponseTabs();
        chatSearchMatches = [];
        chatSearchIndex = -1;
        const query = (chatSearchInput?.value || "").trim();
        if (!query) {
            if (chatSearchCount) chatSearchCount.textContent = "";
            restoreChatSearchResponseTabs();
            return;
        }
        const idSet = new Set((matchIds || []).map((id) => String(id)));
        const visible = new Set();
        chatSearchMatchedAssistantByGroup = new Map();
        const groupsWithUserOnlyMatch = new Set();

        activeChatHistory?.querySelectorAll(".chat-message").forEach((msg) => {
            const mid = msg.dataset.messageId;
            if (mid && idSet.has(String(mid))) {
                chatSearchPairElements(msg).forEach((el) => visible.add(el));
                chatSearchMatches.push(msg);

                const tabsRoot = msg.closest(".chat-response-tabs");
                if (tabsRoot) {
                    if (msg.classList.contains("chat-message--assistant")) {
                        const panel = msg.closest(".chat-response-tab-panel");
                        const tabId = panel?.dataset.responseTab;
                        if (tabId != null && !chatSearchMatchedAssistantByGroup.has(tabsRoot)) {
                            chatSearchMatchedAssistantByGroup.set(tabsRoot, tabId);
                        }
                    } else if (msg.classList.contains("chat-message--user")) {
                        groupsWithUserOnlyMatch.add(tabsRoot);
                    }
                }
            }
        });
        activeChatHistory?.querySelectorAll(".chat-message--user").forEach((u) => {
            const uid = u.dataset.messageId;
            if (!uid || !idSet.has(String(uid))) return;
            const assistants = activeChatHistory.querySelectorAll(`.chat-message--assistant[data-parent="${CSS.escape(uid)}"]`);
            assistants.forEach((a) => {
                const root = a.closest(".chat-response-tabs");
                if (root) groupsWithUserOnlyMatch.add(root);
            });
        });
        groupsWithUserOnlyMatch.forEach((root) => {
            if (chatSearchMatchedAssistantByGroup.has(root)) {
                activateChatSearchResponseTab(root, chatSearchMatchedAssistantByGroup.get(root));
            } else {
                const snap = chatSearchTabSnapshot.get(root);
                if (snap != null) activateChatSearchResponseTab(root, snap);
            }
        });
        chatSearchMatchedAssistantByGroup.forEach((tabId, root) => {
            activateChatSearchResponseTab(root, tabId);
        });

        const seen = new Set();
        chatSearchMatches = chatSearchMatches.filter((m) => {
            const id = m.dataset.messageId;
            if (seen.has(id)) return false;
            seen.add(id);
            return true;
        });
        activeChatHistory?.querySelectorAll(".chat-message, .chat-turn-separator, .chat-response-tabs").forEach((el) => {
            if (!visible.has(el)) el.classList.add("chat-search-hidden");
        });
        applyChatSearchHighlights(chatSearchLastParams);
        if (chatSearchCount) chatSearchCount.textContent = chatSearchMatches.length ? `0/${chatSearchMatches.length}` : "0/0";
        if (chatSearchMatches.length) setChatSearchIndex(0);
    };

    const setChatSearchIndex = (index) => {
        if (!chatSearchMatches.length) return;
        chatSearchIndex = (index + chatSearchMatches.length) % chatSearchMatches.length;
        activeChatHistory?.querySelectorAll(".chat-search-current").forEach((el) => el.classList.remove("chat-search-current"));
        const msg = chatSearchMatches[chatSearchIndex];
        if (msg) {
            const panel = msg.closest(".chat-response-tab-panel");
            const tabsRoot = msg.closest(".chat-response-tabs");
            if (panel && tabsRoot) {
                activateChatSearchResponseTab(tabsRoot, panel.dataset.responseTab);
            } else if (msg.classList.contains("chat-message--user")) {
                const uid = msg.dataset.messageId;
                activeChatHistory?.querySelectorAll(`.chat-message--assistant[data-parent="${CSS.escape(uid || "")}"]`).forEach((a) => {
                    const root = a.closest(".chat-response-tabs");
                    if (!root) return;
                    if (chatSearchMatchedAssistantByGroup.has(root)) {
                        activateChatSearchResponseTab(root, chatSearchMatchedAssistantByGroup.get(root));
                    } else {
                        const snap = chatSearchTabSnapshot.get(root);
                        if (snap != null) activateChatSearchResponseTab(root, snap);
                    }
                });
            }
            msg.classList.add("chat-search-current");
            msg.scrollIntoView({ block: "center", behavior: "smooth" });
        }
        if (chatSearchCount) chatSearchCount.textContent = `${chatSearchIndex + 1}/${chatSearchMatches.length}`;
    };

    const getChatRequestMessages = () => activeChatHistory
        ? Array.from(activeChatHistory.querySelectorAll(".chat-message--user"))
        : [];

    const updateChatRequestJumper = (preferredIndex) => {
        const messages = getChatRequestMessages();
        const total = messages.length;
        if (!total) {
            chatRequestIndex = 0;
            if (chatRequestCount) chatRequestCount.textContent = "0";
            return;
        }
        const next = Number.isFinite(preferredIndex) ? preferredIndex : (chatRequestIndex || total);
        chatRequestIndex = Math.min(Math.max(1, next), total);
        if (chatRequestCount) chatRequestCount.textContent = String(chatRequestIndex);
    };
    window.__updateChatRequestJumper = () => updateChatRequestJumper(getChatRequestMessages().length);

    const jumpToChatRequest = (index) => {
        const messages = getChatRequestMessages();
        const total = messages.length;
        if (!total) {
            updateChatRequestJumper(0);
            return;
        }
        const next = Math.min(Math.max(1, index), total);
        chatRequestIndex = next;
        if (chatRequestCount) chatRequestCount.textContent = String(chatRequestIndex);
        const msg = messages[next - 1];
        if (msg) {
            msg.classList.remove("chat-search-hidden");
            msg.scrollIntoView({ block: "start", behavior: "smooth" });
        }
    };

    const updateChatSearchSubmitState = () => {
        if (!chatSearchSubmit) return;
        const queryEmpty = !(chatSearchInput?.value || "").trim();
        const body = chatSearchTargetBody?.getAttribute("aria-checked") === "true";
        const tags = chatSearchTargetTags?.getAttribute("aria-checked") === "true";
        const user = chatSearchUser?.getAttribute("aria-checked") === "true";
        const hasMessages = !!activeChatHistory?.querySelector(".chat-message");
        chatSearchSubmit.disabled = queryEmpty || (!body && !tags && !user) || !hasMessages;
    };

    const runChatSearch = async () => {
        const query = (chatSearchInput?.value || "").trim();
        if (!query) {
            chatSearchLastParams = null;
            if (chatSearchNotice) chatSearchNotice.textContent = "";
            applyChatSearchResults([]);
            return;
        }
        const params = {
            query,
            target: getChatSearchTarget(),
            mode: chatSearchMode?.getAttribute("aria-checked") === "true" ? "semantic" : "exact",
            case_sensitive: chatSearchCase?.getAttribute("aria-checked") === "true",
            whole_word: chatSearchWhole?.getAttribute("aria-checked") === "true",
            include_user_requests: chatSearchUser?.getAttribute("aria-checked") === "true",
            tab_uuid: currentTabUuid(),
        };
        chatSearchLastParams = params;
        try {
            const response = await fetch("/chat/search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(params),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Search failed");
            if (chatSearchNotice) chatSearchNotice.textContent = data.notice || "";
            applyChatSearchResults(data.matches || []);
        } catch (error) {
            chatSearchLastParams = null;
            clearChatSearchHighlights();
            if (chatSearchNotice) chatSearchNotice.textContent = error.message || "Search failed";
        }
    };

    let chatSearchSaveTimer = null;
    const saveChatSearchSettings = () => {
        clearTimeout(chatSearchSaveTimer);
        chatSearchSaveTimer = setTimeout(async () => {
            const payload = {
                ...chatTagSettings(),
                search_target: getChatSearchTarget(),
                search_mode: chatSearchMode?.getAttribute("aria-checked") === "true" ? "semantic" : "exact",
                case_sensitive: chatSearchCase?.getAttribute("aria-checked") === "true",
                whole_word: chatSearchWhole?.getAttribute("aria-checked") === "true",
                include_user_requests: chatSearchUser?.getAttribute("aria-checked") === "true",
            };
            try {
                const response = await fetch("/chat/tag_search_settings", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
                const data = await response.json();
                if (response.ok && data.settings) setChatTagSettings(data.settings);
            } catch (_) { }
        }, 300);
    };

    chatSearchSubmit?.addEventListener("click", () => { saveChatSearchSettings(); runChatSearch(); });
    chatSearchInput?.addEventListener("input", () => {
        updateChatSearchSubmitState();
        if (!(chatSearchInput.value || "").trim()) {
            chatSearchLastParams = null;
            if (chatSearchNotice) chatSearchNotice.textContent = "";
            applyChatSearchResults([]);
        }
    });
    [chatSearchTargetBody, chatSearchTargetTags].forEach((el) => {
        el?.addEventListener("click", () => {
            if (el.disabled) return;
            const on = el.getAttribute("aria-checked") === "true";
            el.setAttribute("aria-checked", on ? "false" : "true");
            updateChatSearchSubmitState();
        });
    });
    chatSearchMode?.addEventListener("click", () => {
        if (chatSearchMode.disabled) return;
        const isSemantic = chatSearchMode.getAttribute("aria-checked") === "true";
        const label = document.querySelector("[data-chat-search-mode-label]");
        if (!isSemantic) {
            const s = chatTagSettings();
            if (!s.embedding_enabled || !String(s.embedding_model || "").trim()) {
                window.alert("Configure an embedding model in Tag and search settings before using semantic search.");
                return;
            }
            chatSearchMode.setAttribute("aria-checked", "true");
            if (label) label.textContent = "Semantic search";
        } else {
            chatSearchMode.setAttribute("aria-checked", "false");
            if (label) label.textContent = "Exact search";
        }
    });
    [
        [chatSearchCase, null, "C. Sens.", "C. Sens."],
        [chatSearchWhole, null, "Match", "Match"],
        [chatSearchUser, document.querySelector("[data-chat-search-user-label]"), "User", "User"],
    ].forEach(([el, labelEl, onText, offText]) => {
        el?.addEventListener("click", () => {
            const on = el.getAttribute("aria-checked") === "true";
            el.setAttribute("aria-checked", on ? "false" : "true");
            if (labelEl) labelEl.textContent = on ? offText : onText;
            if (el === chatSearchUser) updateChatSearchSubmitState();
        });
    });
    chatSearchPrev?.addEventListener("click", () => setChatSearchIndex(chatSearchIndex - 1));
    chatSearchNext?.addEventListener("click", () => setChatSearchIndex(chatSearchIndex + 1));
    chatRequestPrev?.addEventListener("click", () => jumpToChatRequest((chatRequestIndex || 1) - 1));
    chatRequestNext?.addEventListener("click", () => jumpToChatRequest((chatRequestIndex || 1) + 1));
    updateChatRequestJumper(getChatRequestMessages().length);
    chatSearchInput?.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            if (event.shiftKey) setChatSearchIndex(chatSearchIndex - 1);
            else if (chatSearchMatches.length) setChatSearchIndex(chatSearchIndex + 1);
            else chatSearchSubmit?.click();
        } else if (event.key === "Escape") {
            chatSearchInput.value = "";
            if (chatSearchNotice) chatSearchNotice.textContent = "";
            applyChatSearchResults([]);
            updateChatSearchSubmitState();
        }
    });

    const syncChatSearchAvailability = () => {
        const s = chatTagSettings();
        const msgs = Array.from(activeChatHistory?.querySelectorAll(".chat-message--assistant") || []);
        const hasTags = msgs.some((m) => String(m.dataset.tags || "").trim().length > 0);
        const hasEmbeddings = msgs.some((m) => String(m.dataset.tagState || "") === "tags_embedded");
        if (chatSearchTargetTags) {
            chatSearchTargetTags.disabled = !hasTags;
            chatSearchTargetTags.classList.toggle("is-disabled", !hasTags);
            if (!hasTags) {
                chatSearchTargetTags.setAttribute("aria-checked", "false");
            } else {
                const t = String(s.search_target || "tags").toLowerCase();
                const wantTags = t === "tags" || t === "both";
                chatSearchTargetTags.setAttribute("aria-checked", wantTags ? "true" : "false");
            }
        }
        if (chatSearchMode) {
            const canSemantic = hasEmbeddings;
            chatSearchMode.disabled = !canSemantic;
            chatSearchMode.classList.toggle("is-disabled", !canSemantic);
            if (!canSemantic) {
                chatSearchMode.setAttribute("aria-checked", "false");
                const label = document.querySelector("[data-chat-search-mode-label]");
                if (label) label.textContent = "Exact search";
            } else {
                const wantSemantic = (s.search_mode || "exact") === "semantic";
                chatSearchMode.setAttribute("aria-checked", wantSemantic ? "true" : "false");
                const label = document.querySelector("[data-chat-search-mode-label]");
                if (label) label.textContent = wantSemantic ? "Semantic search" : "Exact search";
            }
        }
        updateChatSearchSubmitState();
    };
    window.syncChatSearchAvailability = syncChatSearchAvailability;
    window.reapplyChatSearch = () => { syncChatSearchAvailability(); runChatSearch(); };

    function initChatSearchControls() {
        const s = chatTagSettings();
        const setSearchSwitch = (el, labelEl, on, onText, offText) => {
            if (el) el.setAttribute("aria-checked", on ? "true" : "false");
            if (labelEl) labelEl.textContent = on ? onText : offText;
        };
        setChatSearchTarget(s.search_target || "tags");
        setSearchSwitch(chatSearchMode, document.querySelector("[data-chat-search-mode-label]"), (s.search_mode || "exact") === "semantic", "Semantic search", "Exact search");
        setSearchSwitch(chatSearchCase, null, Boolean(s.case_sensitive), "C. Sens.", "C. Sens.");
        setSearchSwitch(chatSearchWhole, null, Boolean(s.whole_word), "Match", "Match");
        setSearchSwitch(chatSearchUser, document.querySelector("[data-chat-search-user-label]"), Boolean(s.include_user_requests), "User", "User");
        syncChatSearchAvailability();
        updateChatSearchSubmitState();
    }
    initChatSearchControls();

    const saveResponseBlob = async (blob, filename, types) => {
        if (window.showSaveFilePicker) {
            try {
                const handle = await window.showSaveFilePicker({
                    suggestedName: filename,
                    types,
                });
                const writable = await handle.createWritable();
                await writable.write(blob);
                await writable.close();
                return "saved";
            } catch (error) {
                if (error?.name === "AbortError") return "cancelled";
            }
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        return "saved";
    };

    const getExportBaseName = (button) => {
        const pendingDoc = [...pendingAttachments].reverse().find(
            (attachment) => attachment && attachment.type === "document" && String(attachment.name || "").trim()
        );
        let uploadedName = String(pendingDoc?.name || "").trim();

        if (!uploadedName && button) {
            const assistantMsg = button.closest(".chat-message--assistant");
            const history = assistantMsg?.closest(".chat-history") || activeChatHistory || document;
            let userMsg = null;
            const parentId = String(assistantMsg?.dataset?.parent || "").trim();
            if (parentId) {
                userMsg = history.querySelector(`.chat-message--user[data-message-id="${CSS.escape(parentId)}"]`);
            }
            if (!userMsg) {
                const tabsRoot = assistantMsg?.closest(".chat-response-tabs");
                let prev = (tabsRoot || assistantMsg)?.previousElementSibling || null;
                while (prev && !prev.classList?.contains("chat-message--user")) {
                    prev = prev.previousElementSibling;
                }
                userMsg = prev || null;
            }
            const docIcon = userMsg?.querySelector(".chat-document-icon[data-document-name], .chat-document-icon[title]");
            uploadedName = String(docIcon?.dataset?.documentName || docIcon?.getAttribute("title") || "").trim();
        }

        if (!uploadedName) {
            uploadedName = String(activeChatHistory?.dataset?.lastUploadedDocumentName || "").trim();
        }

        const base = uploadedName || (document.querySelector("[data-chat-tab].is-active .chat-tab-label")?.textContent || "").trim() || "response";
        const withoutExt = base.replace(/\.[^.\\/:*?"<>|\s]+$/, "");
        return (withoutExt || base).replace(/[\/:*?"<>|]+/g, "_").replace(/\s+/g, " ").trim() || "response";
    };

    const exportResponseContent = async (format, content, button) => {
        const fmt = String(format || "").toLowerCase();
        const map = {
            txt: { ext: "txt", mime: "text/plain;charset=utf-8", label: "TXT" },
            md: { ext: "md", mime: "text/markdown;charset=utf-8", label: "Markdown" },
            pdf: { ext: "pdf", mime: "application/pdf", label: "PDF" },
            rtf: { ext: "rtf", mime: "application/rtf", label: "RTF" },
        };
        const spec = map[fmt];
        if (!spec) return;
        const oldTitle = button.title;
        button.disabled = true;
        try {
            let blob;
            if (fmt === "md") {
                const text = String(content || "").replace(/\r?\n/g, "\n");
                blob = new Blob([text], { type: spec.mime });
            } else {
                const response = await fetch("/chat/export_response", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ format: fmt, content: String(content || "") }),
                });
                if (!response.ok) {
                    const payload = await response.json().catch(() => ({}));
                    throw new Error(payload.error || "Export failed");
                }
                blob = await response.blob();
            }
            const safeName = getExportBaseName(button);
            await saveResponseBlob(blob, `${safeName}.${spec.ext}`, [{
                description: spec.label,
                accept: { [spec.mime]: [`.${spec.ext}`] },
            }]);
        } catch (error) {
            if (error?.name !== "AbortError") {
                button.title = "Export failed";
                window.setTimeout(() => { button.title = oldTitle; }, 1500);
            }
        } finally {
            button.disabled = false;
        }
    };

    const attachAssistantActions = (contentEl, raw) => {
        rawSource.set(contentEl, raw);
        contentEl.innerHTML = renderMarkdown(raw);
        hydrateAssistantMedia(contentEl);
        const message = contentEl.parentElement;
        if (!message || message.querySelector(".chat-message-actions")) return;

        const separator = document.createElement("hr");
        separator.className = "chat-message-actions-separator";
        const actions = document.createElement("div");
        actions.className = "chat-message-actions";
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "chat-view-toggle";
        toggleBtn.textContent = "Raw";
        toggleBtn.addEventListener("click", () => {
            const showingRaw = toggleBtn.textContent === "Rendered";
            if (showingRaw) {
                contentEl.classList.add("markdown-content");
                contentEl.innerHTML = renderMarkdown(rawSource.get(contentEl));
                hydrateAssistantMedia(contentEl);
                toggleBtn.textContent = "Raw";
            } else {
                contentEl.classList.remove("markdown-content");
                contentEl.textContent = rawSource.get(contentEl);
                toggleBtn.textContent = "Rendered";
            }
        });

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "chat-copy-button";
        copyBtn.textContent = "Copy";
        copyBtn.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(rawSource.get(contentEl));
                copyBtn.textContent = "Copied";
            } catch (error) {
                copyBtn.textContent = "Failed";
            }
            setTimeout(() => { copyBtn.textContent = "Copy"; }, 1500);
        });
        actions.append(toggleBtn, copyBtn);
        if (
            !message.classList.contains("chat-message--compacted")
            && !message.classList.contains("chat-message--error")
        ) {
            actions.appendChild(createQualityStars(message));
        }
        if (!message.classList.contains("chat-message--compacted")) {
            const feedback = Number(message.dataset.feedback ?? 1);
            message.dataset.feedback = String(feedback);
            const feedbackWrap = document.createElement("div");
            feedbackWrap.className = "chat-feedback";
            feedbackWrap.dataset.chatFeedback = "1";
            const upBtn = document.createElement("button");
            upBtn.type = "button";
            upBtn.className = `chat-feedback-btn chat-feedback-up${feedback === 1 ? " is-active" : ""}`;
            upBtn.dataset.feedback = "1";
            upBtn.title = "Use in history";
            upBtn.setAttribute("aria-label", "Use in history");
            upBtn.textContent = "👍";
            const downBtn = document.createElement("button");
            downBtn.type = "button";
            downBtn.className = `chat-feedback-btn chat-feedback-down${feedback === 0 ? " is-active" : ""}`;
            downBtn.dataset.feedback = "0";
            downBtn.title = "Exclude from history";
            downBtn.setAttribute("aria-label", "Exclude from history");
            downBtn.textContent = "👎";
            feedbackWrap.append(upBtn, downBtn);

            const exportWrap = document.createElement("div");
            exportWrap.className = "chat-response-export";
            [
                { fmt: "txt", icon: "export-txt.svg", label: "Save as TXT" },
                { fmt: "md", icon: "export-md.svg", label: "Save as Markdown" },
                { fmt: "pdf", icon: "export-pdf.svg", label: "Save as PDF" },
                { fmt: "rtf", icon: "export-rtf.svg", label: "Save as RTF" },
            ].forEach(({ fmt, icon, label }) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "chat-response-export-btn";
                btn.dataset.responseExport = fmt;
                btn.title = label;
                btn.setAttribute("aria-label", label);
                const img = document.createElement("img");
                img.src = `/static/icons/${icon}`;
                img.alt = "";
                img.draggable = false;
                img.setAttribute("aria-hidden", "true");
                btn.appendChild(img);
                btn.addEventListener("click", () => {
                    void exportResponseContent(fmt, rawSource.get(contentEl) || "", btn);
                });
                exportWrap.appendChild(btn);
            });
            const exportSep = document.createElement("span");
            exportSep.className = "chat-tag-separator chat-response-export-separator";
            exportSep.setAttribute("aria-hidden", "true");

            actions.appendChild(exportWrap);
            actions.appendChild(exportSep);
            actions.appendChild(feedbackWrap);
            if (!message.classList.contains("chat-message--error")) {
                const tagSep = document.createElement("span");
                tagSep.className = "chat-tag-separator";
                tagSep.setAttribute("aria-hidden", "true");
                actions.appendChild(tagSep);
                actions.appendChild(createChatTagButton(message));
            }
        }
        message.append(separator, actions);
    };

    const sqlTimestamp = (value) => {
        const raw = String(value || "").trim();
        const stored = raw.match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})/);
        if (stored) return `${stored[1]} ${stored[2]}`;
        return new Date().toISOString().slice(0, 19).replace("T", " ");
    };

    const appendMessageTimestamp = (message, value) => {
        const timestamp = sqlTimestamp(value);
        const time = document.createElement("time");
        time.className = "chat-message-timestamp";
        time.dateTime = `${timestamp.replace(" ", "T")}Z`;
        time.textContent = timestamp;
        message.appendChild(time);
    };

    const createUseModelButton = (provider, model) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chat-use-model-button";
        button.setAttribute("data-chat-use-model", "");
        button.setAttribute("data-provider", provider);
        button.setAttribute("data-model", model);
        button.setAttribute("aria-label", `Use this model: ${model}`);
        const icon = document.createElement("img");
        icon.src = "/static/icons/bubble-use-model.svg";
        icon.alt = "";
        icon.draggable = false;
        icon.setAttribute("aria-hidden", "true");
        const tooltip = document.createElement("span");
        tooltip.className = "chat-use-model-tooltip";
        tooltip.setAttribute("role", "tooltip");
        tooltip.textContent = "Use this model";
        button.append(icon, tooltip);
        return button;
    };

    const responseMeterTone = (percent) => {
        if (percent <= 50) return "green";
        if (percent <= 75) return "blue";
        if (percent <= 90) return "orange";
        return "red";
    };

    const createResponseMeter = (percent, tone, tooltip) => {
        const wrapper = document.createElement("span");
        wrapper.className = "chat-response-meter-wrap";
        wrapper.dataset.tooltip = tooltip;
        const meter = document.createElement("progress");
        meter.className = `chat-response-meter chat-response-meter--${tone}`;
        meter.max = 100;
        meter.value = Math.min(100, Math.max(0, Number(percent) || 0));
        meter.setAttribute("aria-label", tooltip);
        wrapper.appendChild(meter);
        return wrapper;
    };

    const createResponseMeters = (meta) => {
        const meters = document.createElement("span");
        meters.className = "chat-response-meters";
        meters.setAttribute("aria-label", "Response metrics");
        const inputTokens = Math.max(0, Number(meta?.input_tokens) || 0);
        const outputTokens = Math.max(0, Number(meta?.output_tokens) || 0);
        const usedTokens = inputTokens + outputTokens;
        const contextWindow = Math.max(
            0,
            Number(meta?.model_context_window) || 0
        );
        if (contextWindow > 0) {
            const contextPercent = Number(
                ((usedTokens / contextWindow) * 100).toFixed(2)
            );
            meters.appendChild(createResponseMeter(
                contextPercent,
                responseMeterTone(contextPercent),
                `Context used: ${contextPercent}% (${usedTokens} / ${contextWindow} tokens)`
            ));
        } else {
            meters.appendChild(createResponseMeter(
                0,
                "unknown",
                "No n_ctx information exists. Use Set more parameters to read."
            ));
        }
        const replyTps = Math.max(0, Number(meta?.reply_speed_tps) || 0);
        if (replyTps > 0) {
            let tier = String(meta?.reply_speed_tier || "");
            let fill = Number(meta?.reply_speed_fill);
            let tooltip = String(meta?.reply_speed_tooltip || "");
            if (!tier || !Number.isFinite(fill) || !tooltip) {
                const basis = String(meta?.reply_speed_basis || "");
                const ratio = Number(meta?.reply_speed_ratio) || 0;
                const refTps = Number(meta?.reply_speed_ref_tps) || 0;
                const coldStart = Boolean(meta?.reply_speed_cold_start);
                if ((basis === "model" || basis === "median") && ratio > 0 && refTps > 0) {
                    tier = ratio >= 2 ? "very-fast"
                        : ratio >= 1.3 ? "fast"
                        : ratio >= 0.77 ? "average"
                        : ratio >= 0.5 ? "slow"
                        : "very-slow";
                    fill = Math.max(0, Math.min(1, (Math.log2(ratio) + 2) / 4)) * 100;
                    const basisLabel = basis === "model"
                        ? `this model's usual (${refTps.toFixed(1)} t/s)`
                        : `median (${refTps.toFixed(1)} t/s)`;
                    tooltip = `${replyTps.toFixed(2)} t/s, ${ratio.toFixed(2)}× ${basisLabel}. ${Math.max(0, Number(meta?.output_tokens) || 0)} tokens in ${Number(meta?.time || 0)} s.`;
                    if (coldStart) tooltip += " Includes model load.";
                } else {
                    tier = "unavailable";
                    fill = 100;
                    tooltip = `${replyTps.toFixed(2)} t/s`;
                }
            }
            meters.appendChild(createResponseMeter(fill, tier, tooltip));
        }
        return meters;
    };

    const loraSettingsCache = new Map();

    const getSavedLoraSettings = async (modelId) => {
        const key = String(modelId || "").trim();
        if (!key) return [];
        if (loraSettingsCache.has(key)) return loraSettingsCache.get(key);
        try {
            const response = await fetch(`/chat/lora_settings?model=${encodeURIComponent(key)}`, {
                headers: { Accept: "application/json" },
            });
            const result = await response.json().catch(() => ({}));
            const loras = Array.isArray(result?.loras) ? result.loras : [];
            loraSettingsCache.set(key, loras);
            return loras;
        } catch (_error) {
            loraSettingsCache.set(key, []);
            return [];
        }
    };

    const loraUsageTooltip = (items) =>
        `LoRA active:\n${items.map((item) => `${item.name}: scale ${item.scale}`).join("\n")}`;

    const appendLoraUsageIcon = async (metaRow, requestBody, afterEl = null) => {
        if (!metaRow) return;
        metaRow.querySelector(".chat-lora-used-icon")?.remove();
        let body = requestBody;
        if (typeof body === "string") {
            try {
                body = JSON.parse(body);
            } catch (_error) {
                return;
            }
        }
        if (!body || typeof body !== "object") return;
        const loras = Array.isArray(body.lora) ? body.lora : [];
        const active = loras
            .map((item, index) => ({ item, index, scale: Number(item?.scale) }))
            .filter(({ scale }) => Number.isFinite(scale) && scale > 0);
        if (!active.length) return;

        let saved = [];
        const needsName = active.some(({ item }) => !String(item?.name || item?.path || "").trim());
        if (needsName) {
            saved = await getSavedLoraSettings(body.model || "");
        }
        const savedById = new Map();
        saved.forEach((item, idx) => {
            if (Number.isInteger(item?.id)) savedById.set(item.id, item);
            if (!savedById.has(idx)) savedById.set(idx, item);
        });

        const items = active.map(({ item, index }) => {
            const id = Number.isInteger(item?.id) ? item.id : index;
            const savedItem = savedById.get(id) || {};
            const rawName = String(item?.name || item?.path || savedItem?.name || savedItem?.path || "").trim();
            const name = rawName ? rawName.split(/[\\/]/).pop() : `LoRA ${id}`;
            return { name, scale: Math.round(Number(item.scale) * 10) / 10 };
        });

        const icon = document.createElement("span");
        icon.className = "chat-lora-used-icon";
        const tooltip = loraUsageTooltip(items);
        icon.setAttribute("data-tooltip", tooltip);
        icon.setAttribute("aria-label", tooltip);
        icon.title = tooltip;
        const img = document.createElement("img");
        img.src = "/static/icons/lora.svg";
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        img.draggable = false;
        icon.appendChild(img);
        if (afterEl && afterEl.parentElement === metaRow) {
            afterEl.insertAdjacentElement("afterend", icon);
        } else {
            metaRow.appendChild(icon);
        }
    };

    const decorateLoraUsageIcons = (root = document) => {
        root.querySelectorAll('[data-action="request-body"][data-request-body]').forEach((bodyIcon) => {
            const metaRow = bodyIcon.closest(".chat-meta-row") || bodyIcon.parentElement;
            void appendLoraUsageIcon(metaRow, bodyIcon.getAttribute("data-request-body") || "", bodyIcon);
        });
    };

    const requestReasoningEffort = (requestBody) => {
        if (!requestBody) return "";
        let body = requestBody;
        if (typeof body === "string") {
            try {
                body = JSON.parse(body);
            } catch (_error) {
                return "";
            }
        }
        if (!body || typeof body !== "object") return "";
        const effort = String(body.reasoning_effort || "").trim();
        const enabled = body.chat_template_kwargs?.enable_thinking === true;
        return enabled && effort && effort.toLowerCase() !== "none" ? effort : "";
    };

    const createModelSpeedometer = (tier, averageTokensPerSecond, medianRatio, responses) => {
        const speedIconFiles = {
            "very-fast": "speed-very-fast.svg",
            fast: "speed-fast.svg",
            average: "speed-average.svg",
            slow: "speed-slow.svg",
            "very-slow": "speed-very-slow.svg",
        };
        const iconName = speedIconFiles[String(tier || "")];
        const average = Number(averageTokensPerSecond);
        const ratio = Number(medianRatio);
        const replyCount = Number(responses);
        if (
            !iconName
            || !Number.isFinite(average)
            || !Number.isFinite(ratio)
            || !Number.isFinite(replyCount)
        ) return null;
        const tooltip = `${average.toFixed(2)} tokens/s · ${ratio.toFixed(2)}× median · ${Math.round(replyCount)} replies`;
        const icon = document.createElement("span");
        icon.className = `model-speedometer model-speedometer--${tier}`;
        icon.dataset.tooltip = tooltip;
        icon.setAttribute("aria-label", tooltip);
        const img = document.createElement("img");
        img.src = `/static/icons/${iconName}`;
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        img.draggable = false;
        icon.appendChild(img);
        return icon;
    };

    const createModelQualityBadge = (score, votes, level, average) => {
        const qualityScore = Number(score);
        const voteCount = Number(votes);
        if (!Number.isFinite(qualityScore) || !Number.isFinite(voteCount) || voteCount < 3) {
            return null;
        }
        const normalized = Math.max(0, Math.min(5, qualityScore));
        const badge = document.createElement("span");
        const tier = String(level || "").trim();
        badge.className = `model-quality-badge${tier ? ` model-quality-badge--${tier}` : ""}`;
        badge.style.setProperty("--quality-deg", `${(normalized / 5) * 360}deg`);
        const value = document.createElement("span");
        value.className = "model-quality-badge-value";
        value.textContent = normalized.toFixed(1);
        const avg = Number(average);
        const avgText = Number.isFinite(avg) ? avg.toFixed(2) : normalized.toFixed(2);
        const levelText = tier ? ` · ${tier}` : "";
        const tooltip = `${normalized.toFixed(2)} weighted quality${levelText} · ${avgText} avg · ${Math.round(voteCount)} ratings`;
        badge.dataset.tooltip = tooltip;
        badge.setAttribute("aria-label", tooltip);
        badge.appendChild(value);
        return badge;
    };

    window.updateModelQualityBadges = (modelName, score, votes, level, average) => {
        const key = String(modelName || "").trim();
        const plain = key.includes("::") ? key.split("::").slice(1).join("::") : key;
        document.querySelectorAll(".chat-message--assistant").forEach((message) => {
            if (message.classList.contains("chat-message--error") || message.classList.contains("chat-message--compacted")) {
                return;
            }
            const useBtn = message.querySelector(".chat-use-model-button");
            const provider = String(useBtn?.dataset.provider || "").trim();
            const model = String(useBtn?.dataset.model || "").trim();
            const messageKey = provider && model ? `${provider}::${model}` : model;
            if (messageKey !== key && model !== plain) return;
            const roleGroup = message.querySelector(".chat-role-group");
            if (!roleGroup) return;
            const existing = roleGroup.querySelector(".model-quality-badge");
            const next = createModelQualityBadge(score, votes, level, average);
            if (existing && next) {
                existing.replaceWith(next);
            } else if (existing && !next) {
                existing.remove();
            } else if (!existing && next) {
                const speedometer = roleGroup.querySelector(".model-speedometer");
                if (speedometer) speedometer.insertAdjacentElement("afterend", next);
                else {
                    const useModel = roleGroup.querySelector(".chat-use-model-button");
                    if (useModel) roleGroup.insertBefore(next, useModel);
                    else roleGroup.appendChild(next);
                }
            }
        });
    };

    const syncAssistantDeleteButtons = (scope) => {
        const root = scope || activeChatHistory || document;
        const tabRoots = Array.from(root.querySelectorAll(".chat-response-tabs"));
        if (root.classList && root.classList.contains("chat-response-tabs")) {
            tabRoots.push(root);
        }
        tabRoots.forEach((tabsRoot) => {
            const assistantMsgs = Array.from(
                tabsRoot.querySelectorAll(".chat-response-tab-panel .chat-message--assistant")
            );
            const show = assistantMsgs.length > 1;
            assistantMsgs.forEach((msg) => {
                const btn = msg.querySelector(".chat-response-delete-button");
                if (btn) btn.hidden = !show;
            });
        });
        const standalone = Array.from(root.querySelectorAll(".chat-message--assistant[data-parent]"))
            .filter((msg) => !msg.closest(".chat-response-tabs"));
        const byParent = new Map();
        standalone.forEach((msg) => {
            const parent = String(msg.dataset.parent || "0");
            if (!parent || parent === "0") {
                const btn = msg.querySelector(".chat-response-delete-button");
                if (btn) btn.hidden = true;
                return;
            }
            if (!byParent.has(parent)) byParent.set(parent, []);
            byParent.get(parent).push(msg);
        });
        byParent.forEach((msgs) => {
            const show = msgs.length > 1;
            msgs.forEach((msg) => {
                const btn = msg.querySelector(".chat-response-delete-button");
                if (btn) btn.hidden = !show;
            });
        });
        root.querySelectorAll(".chat-message--assistant:not([data-parent]), .chat-message--assistant[data-parent='0'], .chat-message--assistant[data-parent='']").forEach((msg) => {
            const btn = msg.querySelector(".chat-response-delete-button");
            if (btn) btn.hidden = true;
        });
    };
    window.syncAssistantDeleteButtons = syncAssistantDeleteButtons;

    const deleteAssistantResponseElement = (messageId) => {
        if (!activeChatHistory) return;
        const id = String(messageId);
        const msg = activeChatHistory.querySelector(`.chat-message--assistant[data-message-id="${CSS.escape(id)}"]`);
        if (!msg) return;
        const panel = msg.closest(".chat-response-tab-panel");
        const tabsRoot = msg.closest(".chat-response-tabs");

        if (panel && tabsRoot) {
            const bar = tabsRoot.querySelector(".chat-response-tab-bar");
            const panels = tabsRoot.querySelector(".chat-response-tab-panels");
            const idx = panel.dataset.responseTab;
            const tabBtn = bar?.querySelector(`.chat-response-tab[data-response-tab="${CSS.escape(String(idx))}"]`);
            panel.remove();
            if (tabBtn) tabBtn.remove();

            const remainingPanels = Array.from(panels?.querySelectorAll(".chat-response-tab-panel") || []);
            if (remainingPanels.length <= 1) {
                const remainingPanel = remainingPanels[0];
                const remainingMsg = remainingPanel?.querySelector(".chat-message--assistant");
                if (remainingMsg && tabsRoot.parentNode) {
                    tabsRoot.parentNode.insertBefore(remainingMsg, tabsRoot);
                    tabsRoot.remove();
                    // keep default response in sync
                    const userId = remainingMsg.dataset.parent || tabsRoot.dataset.userMessageId;
                    const assistantId = remainingMsg.dataset.messageId;
                    if (userId && assistantId) {
                        const userMsgEl = activeChatHistory.querySelector(`.chat-message--user[data-message-id="${CSS.escape(String(userId))}"]`);
                        if (userMsgEl) userMsgEl.dataset.defaultResponse = String(assistantId);
                        fetch("/chat/set_default_response", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ user_message_id: userId, assistant_id: assistantId }),
                        }).catch(() => {});
                    }
                } else {
                    tabsRoot.remove();
                }
            } else {
                // renumber
                remainingPanels.forEach((p, i) => {
                    p.dataset.responseTab = String(i);
                    const a = p.querySelector(".chat-message--assistant");
                    if (a) a.dataset.responseTab = String(i);
                });
                const remainingTabs = Array.from(bar?.querySelectorAll(".chat-response-tab") || []);
                remainingTabs.forEach((t, i) => {
                    t.dataset.responseTab = String(i);
                    t.textContent = `Response ${i + 1}`;
                });
                // ensure one active
                let activePanel = remainingPanels.find((p) => p.classList.contains("is-active"));
                if (!activePanel) {
                    activePanel = remainingPanels[remainingPanels.length - 1];
                    activePanel.classList.add("is-active");
                }
                const activeIdx = activePanel.dataset.responseTab;
                remainingTabs.forEach((t) => t.classList.toggle("is-active", t.dataset.responseTab === activeIdx));
                remainingPanels.forEach((p) => p.classList.toggle("is-active", p.dataset.responseTab === activeIdx));
                // update default response to active
                const activeMsg = activePanel.querySelector(".chat-message--assistant");
                const userId = tabsRoot.dataset.userMessageId || activeMsg?.dataset?.parent;
                const assistantId = activeMsg?.dataset?.messageId;
                if (userId && assistantId) {
                    const userMsgEl = activeChatHistory.querySelector(`.chat-message--user[data-message-id="${CSS.escape(String(userId))}"]`);
                    if (userMsgEl) userMsgEl.dataset.defaultResponse = String(assistantId);
                    fetch("/chat/set_default_response", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ user_message_id: userId, assistant_id: assistantId }),
                    }).catch(() => {});
                }
            }
        } else {
            msg.remove();
        }

        syncAssistantDeleteButtons();
        if (typeof rebuildChatContextFromDom === "function") {
            rebuildChatContextFromDom();
        }
        if (typeof updateTokenUsage === "function") {
            updateTokenUsage();
        }
        syncEmptyState();
        updateChatSearchSubmitState();
    };
    window.deleteAssistantResponseElement = deleteAssistantResponseElement;

    const deleteChatRequestElements = (messageId) => {
        if (!activeChatHistory) return;
        const id = String(messageId);
        const userEl = activeChatHistory.querySelector(`.chat-message--user[data-message-id="${CSS.escape(id)}"]`);
        const assistantEls = Array.from(
            activeChatHistory.querySelectorAll(`.chat-message--assistant[data-parent="${CSS.escape(id)}"]`)
        );

        const removedContainers = new Set();
        assistantEls.forEach((el) => {
            const tabs = el.closest(".chat-response-tabs");
            if (tabs) {
                if (!removedContainers.has(tabs)) {
                    removedContainers.add(tabs);
                    tabs.remove();
                }
                return;
            }
            el.remove();
        });

        if (userEl) {
            const prev = userEl.previousElementSibling;
            if (prev && prev.classList.contains("chat-turn-separator")) {
                prev.remove();
            }
            userEl.remove();
        }

        syncEmptyState();
        updateChatSearchSubmitState();
    };
    window.deleteChatRequestElements = deleteChatRequestElements;

    const appendMessage = (role, content, meta) => {
        if (!activeChatHistory) return;
        const div = document.createElement("div");
        div.className = `chat-message chat-message--${role}`;
        if (role === "user" && meta && meta.message_id) {
            div.dataset.messageId = String(meta.message_id);
        }
        if (role === "user" && meta && (meta.default_response || meta.defaultResponse)) {
            div.dataset.defaultResponse = String(meta.default_response || meta.defaultResponse || 0);
        }
        if (role === "assistant" && meta && meta.message_id) {
            div.dataset.messageId = String(meta.message_id);
        }
        if (role === "assistant" && meta && meta.parent) {
            div.dataset.parent = String(meta.parent);
        }
        if (meta && meta.compacted) {
            div.classList.add("chat-message--compacted");
        }
        if (meta && meta.is_error) {
            div.classList.add("chat-message--error");
        }
        div.dataset.inputTokens = String(Number(meta?.input_tokens || 0));
        div.dataset.outputTokens = String(Number(meta?.output_tokens || 0));
        div.dataset.compacted = meta && meta.compacted ? "true" : "false";
        if (role === "assistant") {
            div.dataset.messageId = String(meta?.message_id || "");
            div.dataset.feedback = String(meta?.feedback ?? 1);
            div.dataset.modelQuality = String(meta?.model_quality ?? 0);
            const tagStatus = meta?.tag_status || {};
            div.dataset.tags = String(meta?.tags ?? tagStatus.tags ?? "");
            div.dataset.tagState = String(meta?.tag_state ?? tagStatus.state ?? "no_tags");
        }
        const roleSpan = document.createElement("span");
        roleSpan.className = "chat-role";
        if (meta && meta.compacted) {
            roleSpan.textContent = "compacted summary";
        } else if (role === "assistant" && meta && meta.provider) {
            let label = `assistant::${meta.provider}::${meta.model}`;
            if (meta.saved_system_prompt_name) {
                label += `::${meta.saved_system_prompt_name}`;
            }
            roleSpan.textContent = label;
        } else {
            roleSpan.textContent = role;
        }
        const header = document.createElement("div");
        header.className = "chat-message-header";
        const roleGroup = document.createElement("span");
        roleGroup.className = "chat-role-group";
        roleGroup.appendChild(roleSpan);
        if (role === "assistant" && meta && meta.provider && meta.model && !meta.compacted) {
            const speedometer = createModelSpeedometer(
                meta.speed_tier,
                meta.average_tokens_per_second,
                meta.median_ratio,
                meta.responses,
            );
            if (speedometer) roleGroup.appendChild(speedometer);
            if (!meta.is_error) {
                const qualityBadge = createModelQualityBadge(
                    meta.quality_score,
                    meta.quality_votes,
                    meta.quality_level,
                    meta.quality_average,
                );
                if (qualityBadge) roleGroup.appendChild(qualityBadge);
            }
            roleGroup.appendChild(createUseModelButton(meta.provider, meta.model));
        }
        header.appendChild(roleGroup);
        if (role === "assistant" && meta?.provider && meta?.model && !meta.compacted) {
            header.appendChild(createResponseMeters(meta));
        }
        if (role !== "user") {
            appendMessageTimestamp(header, meta && meta.created_at);
        }
        if (meta && meta.compacted) {
            const topRight = document.createElement("div");
            topRight.className = "chat-compacted-topright";
            const ts = header.querySelector(".chat-message-timestamp");
            if (ts) topRight.appendChild(ts);
            const trashBtn = document.createElement("button");
            trashBtn.type = "button";
            trashBtn.className = "chat-delete-compacted-button";
            trashBtn.title = "Delete compacted summary";
            trashBtn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            trashBtn.addEventListener("click", async () => {
                try {
                    const response = await fetch("/chat/delete_last_compacted", { method: "POST" });
                    const data = await response.json();
                    if (data.deleted) {
                        div.remove();
                        const compactedIndex = chatContext.messages.findLastIndex(
                            (message) => Boolean(message && message.compacted)
                        );
                        if (compactedIndex >= 0) {
                            chatContext.messages.splice(compactedIndex, 1);
                        }
                        if (typeof updateTokenUsage === "function") updateTokenUsage();
                    } else {
                        window.alert("Delete failed");
                    }
                } catch (error) {
                    window.alert("Delete failed");
                }
            });
            topRight.appendChild(trashBtn);
            div.appendChild(topRight);
        } else if (role === "assistant") {
            const topRight = document.createElement("div");
            topRight.className = "chat-assistant-topright";
            const ts = header.querySelector(".chat-message-timestamp");
            if (ts) topRight.appendChild(ts);
            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "chat-response-delete-button";
            deleteBtn.dataset.chatMessageAction = "delete-response";
            deleteBtn.title = "Delete this response";
            deleteBtn.setAttribute("aria-label", "Delete this response");
            deleteBtn.hidden = true;
            deleteBtn.innerHTML =
                '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">' +
                '<path d="M3 6h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                '<path d="M8 6V4h8v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M7 6l1 14h8l1-14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                "</svg>";
            topRight.appendChild(deleteBtn);
            header.appendChild(topRight);
        }
        div.appendChild(header);
        if (role === "assistant" && meta) {
            const metaRow = document.createElement("span");
            metaRow.className = "chat-meta-row";
            const time = (meta.time != null) ? meta.time : 0;
            const inTok = (meta.input_tokens != null) ? meta.input_tokens : 0;
            const outTok = (meta.output_tokens != null) ? meta.output_tokens : 0;
            if (meta.time != null || meta.input_tokens || meta.output_tokens) {
                const metaSpan = document.createElement("span");
                metaSpan.className = "chat-meta";
                metaSpan.textContent = `${time} sec, ${inTok}/${outTok}`;
                metaRow.appendChild(metaSpan);
            }
            if (meta.saved_system_prompt_name) {
                const nameSpan = document.createElement("span");
                nameSpan.className = "chat-saved-prompt-name";
                nameSpan.textContent = meta.saved_system_prompt_name;
                metaRow.appendChild(nameSpan);
            }
            const promptIcon = document.createElement("span");
            promptIcon.className = "chat-prompt-icon";
            promptIcon.setAttribute("data-action", "system-prompt");
            promptIcon.setAttribute("data-system-prompt", meta.system_prompt || "");
            promptIcon.dataset.tooltip = "Show system prompt";
            promptIcon.setAttribute("aria-label", "Show system prompt");
            const promptImg = document.createElement("img");
            promptImg.src = "/static/icons/bubble-system-prompt.svg";
            promptImg.alt = "";
            promptImg.draggable = false;
            promptImg.setAttribute("aria-hidden", "true");
            promptIcon.appendChild(promptImg);
            metaRow.appendChild(promptIcon);
            if (meta.request_body) {
                const bodyIcon = document.createElement("span");
                bodyIcon.className = "chat-prompt-icon";
                bodyIcon.setAttribute("data-action", "request-body");
                bodyIcon.setAttribute("data-request-body", typeof meta.request_body === "string" ? meta.request_body : JSON.stringify(meta.request_body));
                bodyIcon.dataset.tooltip = "Show API request body";
                bodyIcon.setAttribute("aria-label", "Show API request body");
                const bodyImg = document.createElement("img");
                bodyImg.src = "/static/icons/bubble-request-body.svg";
                bodyImg.alt = "";
                bodyImg.draggable = false;
                bodyImg.setAttribute("aria-hidden", "true");
                bodyIcon.appendChild(bodyImg);
                metaRow.appendChild(bodyIcon);

                let translationMeta = meta.translation && meta.translation.source_lang_code && meta.translation.target_lang_code
                    ? meta.translation
                    : null;
                if (!translationMeta) {
                    try {
                        const bodyObj = typeof meta.request_body === "string" ? JSON.parse(meta.request_body) : meta.request_body;
                        const c0 = bodyObj?.messages?.[0]?.content?.[0];
                        if (c0 && typeof c0 === "object" && c0.source_lang_code && c0.target_lang_code) {
                            translationMeta = { source_lang_code: c0.source_lang_code, target_lang_code: c0.target_lang_code };
                        }
                    } catch (_error) {
                        translationMeta = null;
                    }
                }
                if (translationMeta) {
                    const trBadge = document.createElement("span");
                                        trBadge.className = "chat-translation-badge";
                    const trTitle = `Translation: ${translationMeta.source_lang_code} → ${translationMeta.target_lang_code}`;
                    trBadge.dataset.tooltip = trTitle;
                    trBadge.setAttribute("aria-label", trTitle);
                    const trImg = document.createElement("img");
                    trImg.src = "/static/icons/support-translation.svg";
                    trImg.alt = "";
                    trImg.draggable = false;
                    trImg.setAttribute("aria-hidden", "true");
                    trBadge.appendChild(trImg);
                    metaRow.appendChild(trBadge);
                }

                appendLoraUsageIcon(metaRow, meta.request_body, bodyIcon);
            }
            if (meta.weighted_history_used === true) {
                const weightsIcon = document.createElement("span");
                weightsIcon.className = "chat-weighted-history-icon";
                weightsIcon.dataset.tooltip = "Weighted history used";
                weightsIcon.setAttribute("aria-label", "Weighted history used");
                const weightsImg = document.createElement("img");
                weightsImg.src = "/static/icons/bubble-weighted-history.svg";
                weightsImg.alt = "";
                weightsImg.draggable = false;
                weightsImg.setAttribute("aria-hidden", "true");
                weightsIcon.appendChild(weightsImg);
                metaRow.appendChild(weightsIcon);
            }
            const reasoningEffort = requestReasoningEffort(meta.request_body);
            if (reasoningEffort) {
                const reasoningIcon = document.createElement("span");
                reasoningIcon.className = "chat-reasoning-used-icon";
                reasoningIcon.dataset.tooltip = reasoningEffort;
                reasoningIcon.setAttribute(
                    "aria-label",
                    `Reasoning effort: ${reasoningEffort}`,
                );
                const reasoningImg = document.createElement("img");
                reasoningImg.src = "/static/icons/support-reasoning.svg";
                reasoningImg.alt = "";
                reasoningImg.draggable = false;
                reasoningImg.setAttribute("aria-hidden", "true");
                reasoningIcon.appendChild(reasoningImg);
                metaRow.appendChild(reasoningIcon);
            }
            if (meta.mtp_used === true) {
                const drafted = Math.max(0, Number(meta.mtp_draft_tokens) || 0);
                const accepted = Math.max(0, Number(meta.mtp_accepted_tokens) || 0);
                const acceptance = drafted > 0
                    ? `${Math.round((accepted / drafted) * 1000) / 10}%`
                    : "0%";
                const mechanism = String(meta.speculative_type || "mtp").toLowerCase();
                const mechanismLabel = window.CairnmarkSpeculative.shortLabel(mechanism);
                const mtpDetails = `${mechanismLabel} used · Drafted: ${drafted} · Accepted: ${accepted} · Acceptance: ${acceptance}`;
                const mtpIcon = document.createElement("span");
                mtpIcon.className = "chat-mtp-used-icon";
                mtpIcon.dataset.tooltip = mtpDetails;
                mtpIcon.setAttribute("aria-label", mtpDetails);
                const mtpImg = document.createElement("img");
                mtpImg.src = "/static/icons/support-mtp.svg";
                mtpImg.alt = "";
                mtpImg.draggable = false;
                mtpImg.setAttribute("aria-hidden", "true");
                mtpIcon.appendChild(mtpImg);
                metaRow.appendChild(mtpIcon);
            }
            const usedSkills = Array.isArray(meta.used_skills)
                ? [...new Set(meta.used_skills.map(String).filter(Boolean))]
                : [];
            if (usedSkills.length > 0) {
                const skillIcon = document.createElement("span");
                skillIcon.className = "chat-used-skills-icon";
                const skillLabel = `Skills: ${usedSkills.join(", ")}`;
                skillIcon.dataset.tooltip = skillLabel;
                skillIcon.setAttribute("aria-label", skillLabel);
                const skillImg = document.createElement("img");
                skillImg.src = "/static/icons/skills-1-chip-spark-badge.svg";
                skillImg.alt = "";
                skillImg.draggable = false;
                skillImg.setAttribute("aria-hidden", "true");
                skillIcon.appendChild(skillImg);
                metaRow.appendChild(skillIcon);
            }
            const usedTools = Array.isArray(meta.used_tools)
                ? [...new Set(meta.used_tools.map(String).filter(Boolean))]
                : [];
            let requestBodyObj = meta.request_body;
            if (typeof requestBodyObj === "string") {
                try { requestBodyObj = JSON.parse(requestBodyObj); } catch (_error) { requestBodyObj = null; }
            }
            const requestTools = requestBodyObj && (requestBodyObj.tools || requestBodyObj.video_request?.tools);
            const hasToolKey = Array.isArray(requestTools)
                ? requestTools.length > 0
                : Boolean(requestTools);
            if (usedTools.length > 0 || hasToolKey) {
                const toolIcon = document.createElement("span");
                toolIcon.className = "chat-used-tools-icon";
                const label = usedTools.length > 0 ? usedTools.join(", ") : "Tool call used";
                toolIcon.setAttribute("aria-label", label);
                toolIcon.dataset.tooltip = label;
                const img = document.createElement("img");
                img.src = "/static/icons/support-tool.svg";
                img.alt = "";
                img.draggable = false;
                img.setAttribute("aria-hidden", "true");
                toolIcon.appendChild(img);
                metaRow.appendChild(toolIcon);
            }
            div.appendChild(metaRow);
        }

        const contentDiv = document.createElement("div");
        contentDiv.className =
            role === "assistant" ? "chat-content markdown-content" : "chat-content";
        if (role === "assistant") {
            div.appendChild(contentDiv);
            const generatedDocuments = Array.isArray(meta?.generated_documents)
                ? meta.generated_documents
                : [];
            if (generatedDocuments.length > 0) {
                const documents = document.createElement("div");
                documents.className = "chat-generated-documents";
                documents.setAttribute("aria-label", "Generated documents");
                generatedDocuments.forEach((item) => {
                    const name = String(item?.name || "").trim();
                    if (!name) return;
                    const link = document.createElement("a");
                    link.className = "chat-generated-document";
                    link.href = `/chat/generated_document/${name.split("/").map(encodeURIComponent).join("/")}`;
                    link.download = name.split("/").pop();
                    link.dataset.generatedDocumentName = name;
                    const label = document.createElement("span");
                    label.className = "chat-generated-document-name";
                    label.textContent = name;
                    const icon = document.createElement("span");
                    icon.className = "chat-generated-document-download";
                    icon.setAttribute("aria-hidden", "true");
                    icon.textContent = "⇩";
                    link.append(label, icon);
                    bindGeneratedDocumentPreview(link, name);
                    documents.appendChild(link);
                });
                if (documents.children.length > 0) div.appendChild(documents);
            }
            attachAssistantActions(contentDiv, content);
        } else {
            const previewImages =
                meta && Array.isArray(meta.preview_images)
                    ? meta.preview_images
                    : [];
            const showAudioIcon = Boolean(meta && meta.has_audio);
        if (showAudioIcon) {
            div.classList.add("chat-message--has-audio");
        }
            const previewMedia = (meta && Array.isArray(meta.preview_media)) ? meta.preview_media : [];
            const audioMedia = previewMedia.filter((m) => m && m.type === "audio");
            audioMedia.forEach((item) => {
                const src = item.url || (item.filename ? `/chat/preview/${encodeURIComponent(item.filename)}` : null);
                if (!src) return;
                const displayName = item.original_name || item.filename || "";
                const player = chatMedia.createAudio(src, displayName);
                div.appendChild(player);
            });
            const videoMedia = previewMedia.filter((m) => m && m.type === "video");
            const documentMedia = previewMedia.filter((m) => m && m.type === "document");
            const hasPreviews = previewImages.length > 0 || videoMedia.length > 0 || documentMedia.length > 0;
            if (hasPreviews) {
                const body = document.createElement("div");
                body.className = "chat-user-body";
                const previews = document.createElement("div");
                previews.className = "chat-user-previews";
                previewImages.forEach((src) => {
                    previews.appendChild(createUserImagePreview(src));
                });
                videoMedia.forEach((item) => {
                    const src = item.url || (item.filename ? `/chat/preview/${encodeURIComponent(item.filename)}` : null);
                    if (!src) return;
                    const wrap = document.createElement("div");
                    wrap.className = "chat-video-player chat-video-player--compact chat-video-player--thumb";
                    const video = document.createElement("video");
                    video.className = "chat-user-media-player";
                    video.src = src;
                    video.preload = "metadata";
                    video.addEventListener("ended", () => { video.currentTime = 0; });
                    wrap.appendChild(video);
                    const controls = document.createElement("div");
                    controls.className = "chat-video-controls";
                    const toggleBtn = document.createElement("button");
                    toggleBtn.type = "button";
                    toggleBtn.className = "chat-video-toggle";
                    toggleBtn.textContent = "▶";
                    toggleBtn.title = "Play";
                    controls.appendChild(toggleBtn);
                    const backBtn = document.createElement("button");
                    backBtn.type = "button";
                    backBtn.className = "chat-video-back";
                    backBtn.textContent = "⏪";
                    backBtn.title = "Rewind to beginning";
                    controls.appendChild(backBtn);
                    wrap.appendChild(controls);
                    chatMedia.wire(wrap, "video");
                    previews.appendChild(wrap);
                });
                documentMedia.forEach((item) => {
                    const name = item.original_name || item.filename || "Document";
                    const icon = document.createElement("span");
                    icon.className = "chat-document-icon";
                    icon.textContent = documentIconFor(name);
                    icon.title = name;
                    icon.dataset.documentName = name;
                    previews.appendChild(icon);
                });
                body.appendChild(previews);
                contentDiv.textContent = content;
                body.appendChild(contentDiv);
                if (showAudioIcon) {
                    const mic = document.createElement("span");
                    mic.className = "chat-user-audio-icon";
                    mic.textContent = "🎤";
                    mic.title = "Audio attachment";
                    div.appendChild(mic);
                }
                div.appendChild(body);
            } else {
                contentDiv.textContent = content;
                div.appendChild(contentDiv);
                if (showAudioIcon) {
                    const mic = document.createElement("span");
                    mic.className = "chat-user-audio-icon";
                    mic.textContent = "🎤";
                    mic.title = "Audio attachment";
                    div.appendChild(mic);
                }
            }
        }



        if (role === "user") {
            const separator = document.createElement("hr");
            separator.className = "chat-turn-separator";
            separator.setAttribute("aria-hidden", "true");
            activeChatHistory.appendChild(separator);
            updateChatSearchSubmitState();

            const topRight = document.createElement("div");
            topRight.className = "chat-user-topright";

            const timestamp = sqlTimestamp(meta && meta.created_at);
            const timeEl = document.createElement("time");
            timeEl.className = "chat-message-timestamp";
            timeEl.dateTime = `${timestamp.replace(" ", "T")}Z`;
            timeEl.textContent = timestamp;
            topRight.appendChild(timeEl);

            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "chat-user-copy-button";
            copyBtn.title = "Copy";
            copyBtn.setAttribute("aria-label", "Copy message");
            copyBtn.innerHTML =
                '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">' +
                '<rect x="9" y="9" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>' +
                '<rect x="4" y="4" width="11" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>' +
                "</svg>";
            copyBtn.addEventListener("click", () => {
                const c = div.querySelector(".chat-content");
                if (c) {
                    navigator.clipboard
                        .writeText(c.getAttribute("data-raw") || c.textContent)
                        .catch(() => {});
                }
                copyBtn.classList.add("is-copied");
                setTimeout(() => copyBtn.classList.remove("is-copied"), 1500);
            });
            topRight.appendChild(copyBtn);

            const reuseBtn = document.createElement("button");
            reuseBtn.type = "button";
            reuseBtn.className = "chat-user-reuse-button";
            reuseBtn.title = "Reuse request";
            reuseBtn.setAttribute("aria-label", "Reuse request");
            reuseBtn.innerHTML =
                '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">' +
                '<path d="M17 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M3 11V9a4 4 0 0 1 4-4h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M7 23l-4-4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M21 13v2a4 4 0 0 1-4 4H3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                "</svg>";
            reuseBtn.addEventListener("click", () => {
                const c = div.querySelector(".chat-content");
                const input =
                    document.querySelector("[data-chat-input]") ||
                    document.getElementById("chat-user-input");
                if (c && input) {
                    input.value = c.getAttribute("data-raw") || c.textContent;
                    input.focus();
                }
            });
            topRight.appendChild(reuseBtn);

            const forkBtn = document.createElement("button");
            forkBtn.type = "button";
            forkBtn.className = "chat-user-fork-button";
            forkBtn.title = "Answer again below with the current settings";
            forkBtn.setAttribute(
                "aria-label",
                "Answer again below with the current settings",
            );
            forkBtn.innerHTML =
                '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M16 21h5v-5"/>' +
                '<path d="M8 21H3v-5"/>' +
                '<path d="M12 2v8.3a4 4 0 0 1-1.172 2.872L3 21"/>' +
                '<path d="m15 15 6 6"/>' +
                "</svg>";
            topRight.appendChild(forkBtn);

            const editBtn = document.createElement("button");
            editBtn.type = "button";
            editBtn.className = "chat-user-edit-button";
            editBtn.title = "Edit request";
            editBtn.setAttribute("aria-label", "Edit request");
            editBtn.dataset.chatMessageAction = "edit-request";
            editBtn.innerHTML =
                '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">' +
                '<path d="M12 20h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                "</svg>";
            topRight.appendChild(editBtn);

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.className = "chat-user-delete-button";
            deleteBtn.title = "Delete request and answers";
            deleteBtn.setAttribute("aria-label", "Delete request and answers");
            deleteBtn.dataset.chatMessageAction = "delete-request";
            deleteBtn.innerHTML =
                '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">' +
                '<path d="M3 6h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                '<path d="M8 6V4h8v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M7 6l1 14h8l1-14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
                '<path d="M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
                "</svg>";
            topRight.appendChild(deleteBtn);

            div.appendChild(topRight);
        }
        activeChatHistory.appendChild(div);
        updateChatSearchSubmitState();
        addChatLocalFiles(meta?.local_attachments || []);
        syncEmptyState();
        activeChatHistory.scrollTop = activeChatHistory.scrollHeight;
        return div;
    };

    const _assistantMeta = (m) => ({
        provider: m.provider,
        model: m.model_name,
        time: m.response_time,
        input_tokens: m.input_tokens,
        output_tokens: m.output_tokens,
        model_context_window: m.model_context_window,
        saved_system_prompt_name: m.saved_system_prompt_name,
        system_prompt: m.system_prompt,
        preview_images: m.preview_images || [],
        has_audio: Boolean(m.has_audio),
        preview_media: m.preview_media || [],
        request_body: m.request_body,
        weighted_history_used: Boolean(m.weighted_history_used),
        used_tools: m.used_tools || [],
        used_skills: m.used_skills || [],
        mtp_used: Boolean(m.mtp_used),
        speculative_type: m.speculative_type || "",
        mtp_draft_tokens: m.mtp_draft_tokens || 0,
        mtp_accepted_tokens: m.mtp_accepted_tokens || 0,
        generated_documents: m.generated_documents || [],
        message_id: m.id,
        parent: m.parent || 0,
        default_response: m.default_response || 0,
        feedback: m.feedback ?? 1,
        model_quality: m.model_quality ?? 0,
        compacted: Boolean(m.compacted),
        is_error: Boolean(m.is_error),
        created_at: m.created_at,
        speed_tier: m.speed_tier,
        average_tokens_per_second: m.average_tokens_per_second,
        median_ratio: m.median_ratio,
        responses: m.responses,
        quality_votes: m.quality_votes,
        quality_score: m.quality_score,
        quality_level: m.quality_level,
        quality_average: m.quality_average,
        reply_speed_tps: m.reply_speed_tps,
        reply_speed_ref_tps: m.reply_speed_ref_tps,
        reply_speed_ratio: m.reply_speed_ratio,
        reply_speed_basis: m.reply_speed_basis,
        reply_speed_cold_start: m.reply_speed_cold_start,
        reply_speed_tier: m.reply_speed_tier,
        reply_speed_fill: m.reply_speed_fill,
        reply_speed_tooltip: m.reply_speed_tooltip,
        translation: m.translation || null,
        tags: m.tags || "",
        tag_status: m.tag_status || { state: m.tag_state || "no_tags", tags: m.tags || "" },
    });

    const renderHistory = (messages) => {
        if (!activeChatHistory) return;
        hideHoverPreview();
        replaceChatLocalFiles([]);
        activeChatHistory.replaceChildren(activeEmptyStateEl);
        const list = messages || [];
        const keyByMsg = new WeakMap();
        for (let i = 0; i < list.length; i++) {
            const m = list[i];
            keyByMsg.set(m, m.id != null ? `id:${m.id}` : `idx:${i}`);
        }
        const groupedByParent = new Map();
        for (const m of list) {
            if (m.role === "assistant" && (m.parent || 0)) {
                const p = m.parent || 0;
                if (!groupedByParent.has(p)) groupedByParent.set(p, []);
                groupedByParent.get(p).push(m);
            }
        }
        const consumed = new Set();
        const userElsById = new Map();
        const items = [];
        for (let idx = 0; idx < list.length; idx++) {
            const m = list[idx];
            const key = keyByMsg.get(m);
            if (consumed.has(key)) continue;
            if (m.role !== "assistant") {
                items.push({ type: m.role, msg: m });
                consumed.add(key);
                continue;
            }
            const parent = m.parent || 0;
            const group = parent ? (groupedByParent.get(parent) || []) : [];
            if (parent && group.length > 1) {
                group.forEach((gm) => consumed.add(keyByMsg.get(gm)));
                items.push({ type: "assistants", msgs: group, parent });
            } else {
                items.push({ type: "assistant", msg: m });
                consumed.add(key);
            }
        }

        let lastUserEl = null;
        for (const item of items) {
            if (item.type === "user") {
                lastUserEl = appendMessage("user", item.msg.content, _assistantMeta(item.msg));
                if (lastUserEl && lastUserEl.dataset && lastUserEl.dataset.messageId) {
                    userElsById.set(String(lastUserEl.dataset.messageId), lastUserEl);
                }
                continue;
            }
            if (item.type === "assistant") {
                appendMessage("assistant", item.msg.content, _assistantMeta(item.msg));
                continue;
            }
            if (item.type === "assistants") {
                const assistants = item.msgs || [];
                if (assistants.length === 0) continue;
                const parentId = String(item.parent || "");
                const groupUserEl = userElsById.get(parentId) || lastUserEl;
                if (assistants.length === 1) {
                    appendMessage("assistant", assistants[0].content, _assistantMeta(assistants[0]));
                    continue;
                }
                const firstEl = appendMessage("assistant", assistants[0].content, _assistantMeta(assistants[0]));
                const converted = convertAssistantToResponseTabs(
                    firstEl,
                    groupUserEl && groupUserEl.dataset ? groupUserEl.dataset.messageId : parentId
                );
                const bar = converted.bar;
                const panels = converted.panels;
                const firstRole = firstEl.querySelector(".chat-role");
                let firstModel = "";
                if (firstRole) {
                    const parts = String(firstRole.textContent || "").split("::");
                    firstModel = (parts[parts.length - 1] || "").trim();
                }
                const firstTab = bar.querySelector(".chat-response-tab");
                if (firstTab) {
                    firstTab.title = firstModel
                        ? `Used ${firstModel} model.`
                        : "Used original response model.";
                    firstTab.setAttribute("aria-label", firstTab.title);
                }
                for (let i = 1; i < assistants.length; i++) {
                    const m = assistants[i];
                    const tempContainer = document.createElement("div");
                    const prevHistory = activeChatHistory;
                    window.setActiveChatHistory(tempContainer);
                    const newEl = appendMessage("assistant", m.content, _assistantMeta(m));
                    window.setActiveChatHistory(prevHistory);
                    const newIndex = bar.querySelectorAll(".chat-response-tab").length;
                    const newPanel = document.createElement("div");
                    newPanel.className = "chat-response-tab-panel";
                    newPanel.dataset.responseTab = String(newIndex);
                    panels.appendChild(newPanel);
                    if (newEl) newPanel.appendChild(newEl);
                    const tabBtn = document.createElement("button");
                    tabBtn.type = "button";
                    tabBtn.className = "chat-response-tab";
                    tabBtn.dataset.responseTab = String(newIndex);
                    tabBtn.textContent = `Response ${newIndex + 1}`;
                    const usedModel = m.model_name || m.provider || "";
                    tabBtn.title = usedModel
                        ? `Used ${usedModel} model.`
                        : "Used response model.";
                    tabBtn.setAttribute("aria-label", tabBtn.title);
                    bar.appendChild(tabBtn);
                }
                const defaultId = groupUserEl && groupUserEl.dataset
                    ? (groupUserEl.dataset.defaultResponse || "0")
                    : "0";
                let defaultIdx = "0";
                if (defaultId && defaultId !== "0") {
                    panels.querySelectorAll(".chat-response-tab-panel").forEach((p) => {
                        const a = p.querySelector(".chat-message--assistant");
                        if (a && a.dataset.messageId === defaultId) {
                            defaultIdx = p.dataset.responseTab;
                        }
                    });
                }
                bar.querySelectorAll(".chat-response-tab").forEach((t) => {
                    t.classList.toggle("is-active", t.dataset.responseTab === defaultIdx);
                });
                panels.querySelectorAll(".chat-response-tab-panel").forEach((p) => {
                    p.classList.toggle("is-active", p.dataset.responseTab === defaultIdx);
                });
            }
        }
        activeChatHistory.querySelectorAll(
            ".chat-message--assistant .chat-content.markdown-content"
        ).forEach((contentEl) => {
            const raw = rawSource.get(contentEl);
            if (typeof raw === "string") {
                contentEl.innerHTML = renderMarkdown(raw);
                hydrateAssistantMedia(contentEl);
            }
        });
        syncEmptyState();
        if (typeof groupPersistedResponseTabs === "function") {
            groupPersistedResponseTabs();
        }
        if (typeof rebuildChatContextFromDom === "function") {
            rebuildChatContextFromDom();
        }
        syncAssistantDeleteButtons();
        window.syncChatSearchAvailability?.();
    };

    const appendAssistantPayload = (payload) => {
        const generatedDocuments = Array.isArray(payload?.generated_documents)
            ? payload.generated_documents
            : [];
        if (!payload || (!payload.response && generatedDocuments.length === 0)) {
            return false;
        }
        chatContext.add({
            input_tokens: payload.input_tokens || 0,
            output_tokens: payload.output_tokens || 0,
            compacted: false,
        });
        updateTokenUsage();
        appendMessage("assistant", payload.response, {
            provider: payload.provider,
            model: payload.model,
            time: payload.time,
            input_tokens: payload.input_tokens,
            output_tokens: payload.output_tokens,
            model_context_window: payload.model_context_window,
            saved_system_prompt_name: payload.saved_system_prompt_name,
            system_prompt: payload.system_prompt,
            request_body: payload.request_body,
            weighted_history_used: payload.weighted_history_used === true,
            used_tools: payload.used_tools || [],
            used_skills: payload.used_skills || [],
            mtp_used: payload.mtp_used === true,
            speculative_type: payload.speculative_type || "",
            mtp_draft_tokens: payload.mtp_draft_tokens || 0,
            mtp_accepted_tokens: payload.mtp_accepted_tokens || 0,
            generated_documents: generatedDocuments,
            local_attachments: payload.local_attachments || [],
            message_id: payload.message_id,
            parent: payload.parent || 0,
            is_error: Boolean(payload.is_error || payload.type === "error"),
            model_quality: payload.model_quality ?? 0,
            created_at: payload.created_at,
            speed_tier: payload.speed_tier,
            average_tokens_per_second: payload.average_tokens_per_second,
            median_ratio: payload.median_ratio,
            responses: payload.responses,
            quality_votes: payload.quality_votes,
            quality_score: payload.quality_score,
            quality_level: payload.quality_level,
            quality_average: payload.quality_average,
            reply_speed_tps: payload.reply_speed_tps,
            reply_speed_ref_tps: payload.reply_speed_ref_tps,
            reply_speed_ratio: payload.reply_speed_ratio,
            reply_speed_basis: payload.reply_speed_basis,
            reply_speed_cold_start: payload.reply_speed_cold_start,
            reply_speed_tier: payload.reply_speed_tier,
            reply_speed_fill: payload.reply_speed_fill,
            reply_speed_tooltip: payload.reply_speed_tooltip,
            tag_status: payload.tag_status,
        });
        const autoTag = (chatTagSettings().tag_mode || "manual") === "auto";
        if (autoTag && payload.message_id && !payload.is_error && !payload.type?.includes?.("error")) {
            const msg = activeChatHistory?.querySelector(`.chat-message[data-message-id="${CSS.escape(String(payload.message_id))}"]`);
            const btn = msg?.querySelector("[data-chat-tag-btn]");
            if (msg && btn) generateTagsForMessage(payload.message_id, btn);
        }
        return true;
    };

    const showLoading = (onAbort, meta = {}) => {
        if (!activeChatHistory) return null;
        const div = document.createElement("div");
        div.className = "chat-message chat-message--assistant is-loading";
        if (meta.compacted) {
            div.classList.add("chat-message--compacted");
        }
        const roleSpan = document.createElement("span");
        roleSpan.className = "chat-role";
        roleSpan.textContent = meta.compacted ? "compacted summary" : "assistant";
        const header = document.createElement("div");
        header.className = "chat-message-header";
        header.appendChild(roleSpan);
        appendMessageTimestamp(header, meta.created_at);
        div.appendChild(header);
        const spinner = document.createElement("span");
        spinner.className = "chat-spinner";
        spinner.setAttribute("aria-hidden", "true");
        const text = document.createElement("span");
        text.className = "chat-loading-text";
        text.textContent = "thinking…";
        const tokenCount = document.createElement("span");
        tokenCount.className = "chat-loading-tokens";
        tokenCount.setAttribute("data-chat-output-tokens", "");
        tokenCount.textContent = "0 chars";
        const streamContent = document.createElement("div");
        streamContent.className = "chat-content markdown-content chat-stream-content";
        streamContent.setAttribute("aria-live", "polite");
        streamContent.hidden = true;
        const abortBtn = document.createElement("button");
        abortBtn.type = "button";
        abortBtn.className = "chat-abort-button";
        abortBtn.setAttribute("data-chat-abort", "");
        abortBtn.textContent = "Abort";
        if (typeof onAbort === "function") {
            abortBtn.addEventListener("click", onAbort);
        }
        div.append(spinner, text, tokenCount);
        if (meta.streamContent) {
            div.appendChild(streamContent);
        }
        div.appendChild(abortBtn);
        activeChatHistory.appendChild(div);
        updateChatSearchSubmitState();
        activeChatHistory.scrollTop = activeChatHistory.scrollHeight;
        return {
            element: div,
            tokenCount,
            loadingText: text,
            spinner,
            streamContent: meta.streamContent ? streamContent : null,
            renderFrame: null,
            pendingMarkdown: "",
            abortBtn,
        };
    };

    const streamingMarkdown = (value) => {
        const markdown = String(value || "");
        const fences = markdown.match(/```/g) || [];
        return fences.length % 2 === 0 ? markdown : `${markdown}\n\`\`\``;
    };

    const renderStreamingBubble = (loading, markdown, { flush = false } = {}) => {
        if (!loading || !loading.streamContent) return;
        loading.pendingMarkdown = markdown;
        const render = () => {
            loading.renderFrame = null;
            loading.streamContent.innerHTML = renderMarkdown(
                streamingMarkdown(loading.pendingMarkdown)
            );
            if (flush) hydrateAssistantMedia(loading.streamContent);
            loading.streamContent.hidden = false;
            loading.element.classList.add("is-streaming");
            loading.spinner.hidden = true;
            loading.loadingText.hidden = true;
            loading.tokenCount.hidden = true;
            activeChatHistory.scrollTop = activeChatHistory.scrollHeight;
        };
        if (flush) {
            if (loading.renderFrame !== null) {
                window.cancelAnimationFrame(loading.renderFrame);
            }
            render();
        } else if (loading.renderFrame === null) {
            loading.renderFrame = window.requestAnimationFrame(render);
        }
    };

    const cancelStreamingBubble = (loading) => {
        if (loading && loading.renderFrame !== null) {
            window.cancelAnimationFrame(loading.renderFrame);
            loading.renderFrame = null;
        }
    };

    const optionalNumber = (element, converter) => {
        const raw = String(element?.value ?? "").trim();
        if (!raw) return null;
        const value = converter(raw);
        return Number.isFinite(value) ? value : null;
    };
    const setupSettings = () => ({
        model: modelSelect?.value || "",
        system_prompt: systemPromptEl?.value || "",
        temperature: optionalNumber(tempEl, Number.parseFloat),
        top_p: optionalNumber(topPEl, Number.parseFloat),
        top_k: optionalNumber(topKEl, Number.parseInt),
        min_p: optionalNumber(minPEl, Number.parseFloat),
        seed: optionalNumber(seedEl, Number.parseInt),
        history_limit: optionalNumber(historyLimitEl, Number.parseInt),
    });

    const gatherSettings = () => ({
        ...setupSettings(),
        saved_system_prompt_name: savedSpSelect?.value || "",
    });

    const selectedVideoFps = () => {
        const index = Number(fpsSlider?.value);
        return videoFpsValues[index] != null ? videoFpsValues[index] : 2;
    };

    const hasChatMessages = () => Boolean(activeChatHistory?.querySelector(".chat-message"));

    const getFolderBatchFiles = async () => {
        const folder = pendingAttachments.find((attachment) => (
            attachment && attachment.type === "folder" && Number(attachment.fileCount) > 0
        ));
        if (!folder) return [];
        const selected = Array.isArray(folder.fileNames)
            ? folder.fileNames.filter((name) => folder.selectedFileNames instanceof Set
                ? folder.selectedFileNames.has(name)
                : true)
            : [];
        if (!selected.length) return [];
        const files = [];
        if (folder.directoryHandle && typeof folder.directoryHandle.getFileHandle === "function") {
            for (const name of selected) {
                const fileHandle = await folder.directoryHandle.getFileHandle(name);
                files.push(await fileHandle.getFile());
            }
            return files;
        }
        const byName = new Map(
            (Array.isArray(folder.files) ? folder.files : []).map((file) => [String(file.name || ""), file])
        );
        for (const name of selected) {
            const file = byName.get(name);
            if (file) files.push(file);
        }
        return files;
    };

    const handleSend = async () => {
        saveTranslationLangs();
        const message = inputEl?.value?.trim() || "";
        if (!message) {
            window.alert("Enter request to the message input");
            inputEl?.focus();
            return;
        }
        if (seedSwitch && seedSwitch.getAttribute("aria-checked") === "true" && seedEl) {
            const randomSeed = Math.floor(Math.random() * 4294967296);
            seedEl.value = String(randomSeed);
        }
        const settings = gatherSettings();
        if (!settings.model) {
            window.alert("Model is required.");
            return;
        }
        if (globalToolsEnabled === null) {
            await loadToolGlobalState();
        }
        let toolsAllowed;
        if (
            globalToolsEnabled === true
            && enabledMcpServiceNames.length > 0
            && globalToolSettings.tool_policy === "ask"
        ) {
            toolsAllowed = window.confirm(
                "Allow the enabled tools for this response?"
            );
        }

        const runSingleSend = async (runOptions = {}) => {
        const batchName = runOptions.batchName || "";
        const batchProgress = runOptions.batchProgress || "";
        if (batchName) setFolderBatchStatus(batchProgress ? `${batchName} ${batchProgress}` : batchName);
        const activeBatchController = runOptions.batchAbortController || null;
        const keepPendingAttachments = Boolean(runOptions.keepPendingAttachments);

        let providerReservation = reserveModelProvider(settings.model, "chat");
        if (!providerReservation) return;
        const saveOriginalMedia = attachmentPreferences.get("save_original_media");
        const userPreviewImages = pendingAttachments
            .filter((attachment) => attachment.previewUrl && (
                attachment.type === "image"
                || (attachment.type === "video" && !saveOriginalMedia)
            ))
            .map((attachment) => attachment.previewUrl);
        const hasAudioAttachment = pendingAttachments.some(
            (attachment) => attachment.type === "audio"
        );
        const immediateMedia = saveOriginalMedia
            ? pendingAttachments
                .filter((attachment) => attachment.type === "video" || attachment.type === "audio")
                .map((attachment) => ({
                    type: attachment.type,
                    url: attachment.type === "video" ? attachment.videoUrl : attachment.audioUrl,
                    original_name: attachment.name,
                }))
            : [];
        const documentPreviewMedia = pendingAttachments
            .filter((attachment) => attachment.type === "document")
            .map((attachment) => ({
                type: "document",
                original_name: attachment.documentPayload
                    ? attachment.documentPayload.filename
                    : attachment.name,
                filename: "",
            }));
        chatContext.add({ input_tokens: 0, output_tokens: 0, compacted: false });
        const userMessageEl = appendMessage("user", message, {
            preview_images: userPreviewImages,
            has_audio: hasAudioAttachment && !saveOriginalMedia,
            save_original_media: saveOriginalMedia,
            preview_media: immediateMedia.concat(documentPreviewMedia),
        });
        updateChatRequestJumper(getChatRequestMessages().length);
        if (inputEl) inputEl.value = "";
        const controller = new AbortController();
        let aborted = false;
        const onBatchAbort = () => { aborted = true; try { controller.abort(); } catch (e) {} };
        if (activeBatchController) {
            if (activeBatchController.signal.aborted) { aborted = true; try { controller.abort(); } catch (e) {} }
            else activeBatchController.signal.addEventListener("abort", onBatchAbort, { once: true });
        }
        const streamResponseContent = Boolean(
            streamResponsesSwitch
            && streamResponsesSwitch.getAttribute("aria-checked") === "true"
        );
        const loadingEl = showLoading(() => {
            aborted = true;
            controller.abort();
            if (activeBatchController && !activeBatchController.signal.aborted) {
                try { activeBatchController.abort(); } catch (e) {}
            }
        }, { streamContent: streamResponseContent });

        const selectedGrammarLanguage = String(languageToolSelect?.value || "").trim();
        const grammarDocuments = pendingAttachments.filter(
            (attachment) => isTextDocumentAttachment(attachment)
                && attachment.documentPayload
                && typeof attachment.documentPayload.content === "string"
                && attachment.documentPayload.content.trim()
        );
        const grammarGeneratedDocuments = [];
        if (selectedGrammarLanguage && grammarDocuments.length > 0) {
            if (loadingEl && loadingEl.loadingText) {
                loadingEl.loadingText.textContent = "Grammar check…";
            }
            for (const attachment of grammarDocuments) {
                try {
                    const payload = await api.json("/chat/grammar_check_document", {
                        method: "POST",
                        body: {
                            filename: attachment.documentPayload.filename || attachment.name,
                            content: attachment.documentPayload.content,
                            language: selectedGrammarLanguage,
                            level: languageToolLevelSwitch?.getAttribute("aria-checked") === "true" ? "picky" : "default",
                            tab_uuid: window.getActiveTabUuid?.() || "",
                        },
                    });
                    attachment.documentPayload.content = (
                        payload.content || attachment.documentPayload.content
                    );
                    if (payload.generated_name) {
                        grammarGeneratedDocuments.push({ name: payload.generated_name });
                    }
                    if (Array.isArray(payload.local_attachments)) {
                        addChatLocalFiles(payload.local_attachments);
                    }
                } catch (error) {
                    if (loadingEl && loadingEl.element) loadingEl.element.remove();
                    window.alert(`Grammar check failed: ${error}`);
                    processCoordinator?.releaseLocalProvider(providerReservation);
                    providerReservation = null;
                    return;
                }
            }
            if (loadingEl && loadingEl.loadingText) {
                loadingEl.loadingText.textContent = "thinking…";
            }
        }

        const binaryDocuments = pendingAttachments.filter(
            (attachment) => attachment.type === "document" && !attachment.documentPayload
        );
        if (binaryDocuments.length > 0) {
            if (loadingEl && loadingEl.loadingText) {
                loadingEl.loadingText.textContent = "Document processing…";
            }
            for (const attachment of binaryDocuments) {
                try {
                    const payload = await api.json("/chat/process_document", {
                        method: "POST",
                        body: {
                            filename: attachment.name,
                            mime_type: attachment.mime,
                            data: attachment.data,
                            tab_uuid: window.getActiveTabUuid?.() || "",
                        },
                    });
                    const ext = String(attachment.name || "").split(".").pop().toLowerCase();
                    attachment.documentPayload = {
                        filename: attachment.name,
                        local_filename: payload.local_filename || "",
                        mime_type: attachment.mime,
                        extension: ext,
                        size: attachment.size || 0,
                        content: payload.content,
                    };
                    replaceChatLocalFiles(payload.attachments || []);
                } catch (error) {
                    if (loadingEl && loadingEl.element) loadingEl.element.remove();
                    window.alert(`Document processing failed: ${error}`);
                    processCoordinator?.releaseLocalProvider(providerReservation);
                    providerReservation = null;
                    return;
                }
            }
        }
        if (loadingEl && loadingEl.loadingText) {
            loadingEl.loadingText.textContent = "thinking…";
        }

        const requestBody = {
            message,
            ...settings,
            video_fps: selectedVideoFps(),
            stream_responses: Boolean(
                streamResponsesSwitch
                && streamResponsesSwitch.getAttribute("aria-checked") === "true"
            ),
            cache_prompt: Boolean(
                promptCachingSwitch
                && promptCachingSwitch.getAttribute("aria-checked") === "true"
            ),
            weighted_history: Boolean(
                weightedHistorySwitch
                && weightedHistorySwitch.getAttribute("aria-checked") === "true"
            ),
            threat_detection: Boolean(
                threatDetectionSwitch
                && threatDetectionSwitch.getAttribute("aria-checked") === "true"
            ),
            auto_compact: Boolean(
                compactSwitch && compactSwitch.getAttribute("aria-checked") === "true"
            ),
        };
        if (globalToolSettings.automatic_tool_scope === true) {
            requestBody.automatic_tool_scope_selection = (
                automaticToolScopeSelection()
            );
        }
        if (typeof toolsAllowed === "boolean") {
            requestBody.tools_allowed = toolsAllowed;
        }

        const binaryAttachments = pendingAttachments.filter(
            (attachment) => attachment.type !== "document"
        );
        if (binaryAttachments.length > 0) {
            requestBody.attachments = binaryAttachments.map((attachment) => ({
                type: attachment.type,
                data: attachment.data,
                mime_type: attachment.mime,
                preview_data: attachment.previewData || undefined,
                attach_audio: attachment.type === "video" ? attachmentPreferences.get("attach_audio") : undefined,
                original_name: attachment.name,
            }));
            requestBody.save_original_media = saveOriginalMedia;
        }

        const documents = pendingAttachments
            .filter((attachment) => attachment.type === "document" && attachment.documentPayload)
            .map((attachment, index) => ({
                id: `doc_${String(index + 1).padStart(3, "0")}`,
                filename: attachment.documentPayload.filename,
                mime_type: attachment.documentPayload.mime_type,
                extension: attachment.documentPayload.extension,
                size: attachment.documentPayload.size,
                content: attachment.documentPayload.content,
                local_filename: attachment.documentPayload.local_filename || "",
            }));
        if (documents.length > 0) {
            requestBody.documents = documents;
        }
        if (grammarGeneratedDocuments.length > 0) {
            requestBody.grammar_generated_documents = grammarGeneratedDocuments;
        }
        requestBody.tab_uuid = window.getActiveTabUuid?.() || "";
        if (selectedModelIsTranslation()) {
            requestBody.translation = {
                source_lang_code: translationSource?.value || "",
                target_lang_code: translationTarget?.value || "",
            };
        }

        const modelParams = collectMoreParams();
        Object.assign(modelParams, selectedReasoningParameters());
        if (Object.keys(modelParams).length > 0) {
            requestBody.model_params = modelParams;
        }

        const selectedSkills = typeof window.getSelectedChatSkills === "function" ? window.getSelectedChatSkills() : [];
        const selectedUserSkills = typeof window.getSelectedUserChatSkills === "function" ? window.getSelectedUserChatSkills() : [];
        if (Array.isArray(selectedSkills) && selectedSkills.length) {
            requestBody.selected_skills = selectedSkills.filter((name) => typeof name === "string" && name.trim());
        }
        if (Array.isArray(selectedUserSkills) && selectedUserSkills.length) {
            requestBody.selected_user_skills = selectedUserSkills.filter((name) => typeof name === "string" && name.trim());
        }
        const selectedStyleShape = typeof window.getChatStyleShape === "function" ? window.getChatStyleShape() : "None";
        const selectedStyleTone = typeof window.getChatStyleTone === "function" ? window.getChatStyleTone() : "None";
        const selectedStyleLanguage = typeof window.getChatStyleLanguage === "function" ? window.getChatStyleLanguage() : "None";
        if (typeof selectedStyleShape === "string" && selectedStyleShape.trim() && selectedStyleShape.trim() !== "None") {
            requestBody.response_shape = selectedStyleShape.trim();
        }
        if (typeof selectedStyleTone === "string" && selectedStyleTone.trim() && selectedStyleTone.trim() !== "None") {
            requestBody.response_tone = selectedStyleTone.trim();
        }
        if (typeof selectedStyleLanguage === "string" && selectedStyleLanguage.trim() && selectedStyleLanguage.trim() !== "None") {
            requestBody.response_language = selectedStyleLanguage.trim();
        }
        try {
            const response = await fetch("/chat/send?stream=1", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "text/event-stream",
                },
                body: JSON.stringify(requestBody),
                signal: controller.signal,
            });
            if (!response.ok) {
                let payload = {};
                try {
                    payload = await response.json();
                } catch (error) {
                    payload = {};
                }
                const requestError = new Error(
                    payload.error || `HTTP ${response.status}`
                );
                requestError.chatPayload = payload;
                throw requestError;
            }
            if (!response.body) {
                throw new Error("Streaming is not supported by this browser.");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";
            let accumulated = "";
            let finalPayload = null;
            let completedResponse = false;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const events = buffer.split("\n\n");
                buffer = events.pop() || "";
                for (const event of events) {
                    const lines = event.split("\n");
                    for (const line of lines) {
                        if (!line.startsWith("data:")) continue;
                        const raw = line.slice(5).trim();
                        if (!raw) continue;
                        let data;
                        try {
                            data = JSON.parse(raw);
                        } catch (error) {
                            continue;
                        }
                        if (data.type === "status") {
                            if (loadingEl && loadingEl.loadingText) {
                                loadingEl.loadingText.textContent = data.text || "thinking…";
                            }
                        } else if (data.type === "chunk") {
                            accumulated += data.text || "";
                            if (streamResponseContent) {
                                renderStreamingBubble(loadingEl, accumulated);
                            } else if (loadingEl && loadingEl.tokenCount) {
                                loadingEl.tokenCount.textContent = `${accumulated.length} chars`;
                            }
                        } else if (data.type === "done") {
                            if (streamResponseContent) {
                                renderStreamingBubble(
                                    loadingEl,
                                    accumulated,
                                    { flush: true }
                                );
                            } else if (loadingEl && loadingEl.tokenCount) {
                                loadingEl.tokenCount.textContent = `${accumulated.length} chars`;
                            }
                        } else if (data.type === "result") {
                            finalPayload = data;
                        } else if (data.type === "error") {
                            const requestError = new Error(
                                data.error || "Request failed"
                            );
                            requestError.chatPayload = data;
                            throw requestError;
                        }
                    }
                }
            }

            if (aborted) {
                cancelStreamingBubble(loadingEl);
                chatContext.removeLast();
                if (userMessageEl) userMessageEl.remove();
                if (loadingEl && loadingEl.element) loadingEl.element.remove();
                syncEmptyState();
                try {
                    await api.request("/chat/abort", { method: "POST" });
                } catch (error) {
                }
                return "aborted";
            }
            cancelStreamingBubble(loadingEl);
            if (loadingEl && loadingEl.element) loadingEl.element.remove();
            if (finalPayload && finalPayload.user_message_id && userMessageEl) {
                userMessageEl.dataset.messageId = String(finalPayload.user_message_id);
            }
            const parentUserMessageId = finalPayload?.user_message_id || userMessageEl?.dataset?.messageId || 0;
            if (finalPayload) {
                if (!finalPayload.parent && parentUserMessageId) {
                    finalPayload.parent = parentUserMessageId;
                }
                completedResponse = appendAssistantPayload(finalPayload);
            } else if (accumulated) {
                appendMessage("assistant", accumulated, { parent: parentUserMessageId || 0 });
            }
            const sentDocument = [...pendingAttachments].reverse().find((attachment) => (
                attachment && attachment.type === "document" && String(attachment.name || "").trim()
            ));
            if (activeChatHistory) {
                if (sentDocument?.name) {
                    activeChatHistory.dataset.lastUploadedDocumentName = String(sentDocument.name);
                } else {
                    delete activeChatHistory.dataset.lastUploadedDocumentName;
                }
            }
            if (!keepPendingAttachments) {
                pendingAttachments.forEach((attachment) => {
                    if (attachment.audioUrl) {
                        try { URL.revokeObjectURL(attachment.audioUrl); } catch (error) {}
                    }
                    if (attachment.videoUrl) {
                        try { URL.revokeObjectURL(attachment.videoUrl); } catch (error) {}
                    }
                });
                pendingAttachments.length = 0;
                renderAttachments();
            }
            if (completedResponse && shouldAutoCompact()) {
                processCoordinator?.releaseLocalProvider(providerReservation);
                providerReservation = null;
                await handleCompact();
            }
        } catch (error) {
            cancelStreamingBubble(loadingEl);
            if (loadingEl && loadingEl.element) loadingEl.element.remove();
            if (aborted || (error && error.name === "AbortError")) {
                chatContext.removeLast();
                if (userMessageEl) userMessageEl.remove();
                if (loadingEl && loadingEl.element) loadingEl.element.remove();
                syncEmptyState();
                try {
                    await api.request("/chat/abort", { method: "POST" });
                } catch (error) {
                }
                return "aborted";
            }
            chatContext.removeLast();
            if (userMessageEl) userMessageEl.remove();
            syncEmptyState();
            const payload = error && error.chatPayload ? error.chatPayload : null;
            if (payload && payload.malicious_response) {
                window.alert(payload.error || "Malicious response detected. The response was blocked and not saved.");
            } else {
                const errorMessage = error && error.message ? error.message : String(error);
                window.alert(`Request failed: ${errorMessage}`);
            }
            return "error";
        } finally {
            processCoordinator?.releaseLocalProvider(providerReservation);
            updateTokenUsage();
        }
        };

        const folderAttachment = pendingAttachments.find((attachment) => (
            attachment && attachment.type === "folder" && Number(attachment.fileCount) > 0
        ));
        const folderBatchFiles = await getFolderBatchFiles();
        if (folderAttachment && folderBatchFiles.length === 0) {
            window.alert("No file selected on folder box.");
            return;
        }
        if (folderBatchFiles.length > 0) {
            if (folderBatchActive) return;
            folderBatchActive = true;
            folderBatchAbortController = new AbortController();
            if (inputEl) inputEl.value = "";
            try {
                const total = folderBatchFiles.length;
                for (let index = 0; index < folderBatchFiles.length; index += 1) {
                    if (folderBatchAbortController.signal.aborted) break;
                    const file = folderBatchFiles[index];
                    const docAttachment = await processSelectedFile(file, "document");
                    if (!docAttachment) continue;
                    pendingAttachments.length = 0;
                    pendingAttachments.push(docAttachment);
                    const sizeKb = Number(file.size);
                    const sizeLabel = Number.isFinite(sizeKb) && sizeKb >= 0
                        ? ` ${(sizeKb / 1024).toFixed(1)} kB`
                        : "";
                    const result = await runSingleSend({
                        batchName: `${file.name || "file"}${sizeLabel}`,
                        batchProgress: `${index + 1}/${total}`,
                        batchAbortController: folderBatchAbortController,
                        keepPendingAttachments: true,
                    });
                    if (result === "aborted" || result === "error") break;
                }
            } catch (error) {
                window.alert(`Folder batch failed: ${error}`);
            } finally {
                pendingAttachments.length = 0;
                renderAttachments();
                setFolderBatchStatus("");
                folderBatchAbortController = null;
                folderBatchActive = false;
            }
            return;
        }

        await runSingleSend();
    };

     const getActiveAssistantForUser = (userMessageEl) => {
         let assistantEl = userMessageEl ? userMessageEl.nextElementSibling : null;
         let tabsRoot = null;
         if (assistantEl && assistantEl.classList && assistantEl.classList.contains("chat-response-tabs")) {
             tabsRoot = assistantEl;
         } else {
             while (assistantEl && !(assistantEl.classList && assistantEl.classList.contains("chat-message--assistant"))) {
                 assistantEl = assistantEl.nextElementSibling;
                 if (assistantEl && assistantEl.classList && assistantEl.classList.contains("chat-message--user")) {
                     assistantEl = null;
                     break;
                 }
             }
             if (assistantEl) tabsRoot = assistantEl.closest(".chat-response-tabs");
         }
         if (tabsRoot) {
             const activePanel = tabsRoot.querySelector(".chat-response-tab-panel.is-active") || tabsRoot.querySelector(".chat-response-tab-panel");
             return activePanel ? activePanel.querySelector(".chat-message--assistant") : null;
         }
         return (assistantEl && assistantEl.classList && assistantEl.classList.contains("chat-message--assistant")) ? assistantEl : null;
     };

     const replaceAssistantMessageElement = (oldEl, payload) => {
         if (!oldEl || !payload) return null;
         const generatedDocuments = Array.isArray(payload.generated_documents) ? payload.generated_documents : [];
         const tempContainer = document.createElement("div");
         const prevHistory = activeChatHistory;
         window.setActiveChatHistory(tempContainer);
         const newEl = appendMessage("assistant", payload.response || "", {
             provider: payload.provider,
             model: payload.model,
             time: payload.time,
             input_tokens: payload.input_tokens,
             output_tokens: payload.output_tokens,
             model_context_window: payload.model_context_window,
             saved_system_prompt_name: payload.saved_system_prompt_name,
             system_prompt: payload.system_prompt,
             request_body: payload.request_body,
             weighted_history_used: payload.weighted_history_used === true,
             used_tools: payload.used_tools || [],
            used_skills: payload.used_skills || [],
             mtp_used: payload.mtp_used === true,
             speculative_type: payload.speculative_type || "",
             mtp_draft_tokens: payload.mtp_draft_tokens || 0,
             mtp_accepted_tokens: payload.mtp_accepted_tokens || 0,
             generated_documents: generatedDocuments,
             local_attachments: payload.local_attachments || [],
             message_id: payload.message_id,
             parent: payload.parent || oldEl.dataset.parent || 0,
             is_error: Boolean(payload.is_error || payload.type === "error"),
             model_quality: payload.model_quality ?? 0,
             created_at: payload.created_at,
             speed_tier: payload.speed_tier,
             average_tokens_per_second: payload.average_tokens_per_second,
             median_ratio: payload.median_ratio,
             responses: payload.responses,
             quality_votes: payload.quality_votes,
             quality_score: payload.quality_score,
             quality_level: payload.quality_level,
             quality_average: payload.quality_average,
             reply_speed_tps: payload.reply_speed_tps,
             reply_speed_ref_tps: payload.reply_speed_ref_tps,
             reply_speed_ratio: payload.reply_speed_ratio,
             reply_speed_basis: payload.reply_speed_basis,
             reply_speed_cold_start: payload.reply_speed_cold_start,
             reply_speed_tier: payload.reply_speed_tier,
             reply_speed_fill: payload.reply_speed_fill,
             reply_speed_tooltip: payload.reply_speed_tooltip,
             tag_status: payload.tag_status,
             feedback: payload.feedback ?? oldEl.dataset.feedback ?? 1,
             default_response: 0,
         });
         window.setActiveChatHistory(prevHistory);
         if (!newEl) return null;
         // preserve identity/parent/response-tab association
         if (oldEl.dataset.parent) newEl.dataset.parent = oldEl.dataset.parent;
         if (oldEl.dataset.responseTab) newEl.dataset.responseTab = oldEl.dataset.responseTab;
         if (oldEl.dataset.messageId) newEl.dataset.messageId = oldEl.dataset.messageId;
         oldEl.replaceWith(newEl);
         return newEl;
     };

     const handleEditResendRequest = async (userMessageEl, newText) => {
         const contentEl = userMessageEl ? userMessageEl.querySelector(".chat-content") : null;
         const originalText = contentEl ? (contentEl.getAttribute("data-raw") || contentEl.textContent || "") : "";
         const messageId = userMessageEl?.dataset?.messageId;
         if (!messageId) {
             window.alert("Cannot edit this message.");
             return;
         }
         const targetAssistantEl = getActiveAssistantForUser(userMessageEl);
         if (!targetAssistantEl || !targetAssistantEl.dataset.messageId) {
             window.alert("No response to update for this request.");
             return;
         }

         const settings = gatherSettings();
         if (!settings.model) {
             window.alert("Model is required.");
             return;
         }
         if (globalToolsEnabled === null) {
             await loadToolGlobalState();
         }
         let toolsAllowed;
         if (
             globalToolsEnabled === true
             && enabledMcpServiceNames.length > 0
             && globalToolSettings.tool_policy === "ask"
         ) {
             toolsAllowed = window.confirm("Allow the enabled tools for this response?");
         }

         const providerReservation = reserveModelProvider(settings.model, "chat-edit-resend");
         if (!providerReservation) return;

         // persist edited request text first (restore on failure)
         try {
             const updateResp = await fetch("/chat/update_message", {
                 method: "POST",
                 headers: { "Content-Type": "application/json" },
                 body: JSON.stringify({ message_id: Number(messageId), content: newText }),
             });
             const updatePayload = await updateResp.json().catch(() => ({}));
             if (!updateResp.ok || !updatePayload.updated) {
                 throw new Error(updatePayload.error || "Could not update request.");
             }
         } catch (error) {
             processCoordinator?.releaseLocalProvider(providerReservation);
             window.alert(`Request update failed: ${error.message || error}`);
             return;
         }

         // update UI to show edited text while sending
         if (contentEl) {
             contentEl.textContent = newText;
             contentEl.setAttribute("data-raw", newText);
             contentEl.hidden = false;
         }
         userMessageEl.querySelector(".chat-request-edit-wrap")?.remove();

         const { modal, history: modalHistory, close: closeModal } = openForkModal("Resending edited request…");
         const prevHistory = activeChatHistory;
         window.setActiveChatHistory(modalHistory);

         const controller = new AbortController();
         let aborted = false;
         const streamResponseContent = Boolean(
             streamResponsesSwitch
             && streamResponsesSwitch.getAttribute("aria-checked") === "true"
         );
         const loadingEl = showLoading(() => {
             aborted = true;
             controller.abort();
         }, { streamContent: streamResponseContent });

         const requestBody = {
             message: newText,
             ...settings,
             video_fps: selectedVideoFps(),
             stream_responses: streamResponseContent,
             cache_prompt: Boolean(
                 promptCachingSwitch
                 && promptCachingSwitch.getAttribute("aria-checked") === "true"
             ),
             weighted_history: Boolean(
                 weightedHistorySwitch
                 && weightedHistorySwitch.getAttribute("aria-checked") === "true"
             ),
             threat_detection: Boolean(
                 threatDetectionSwitch
                 && threatDetectionSwitch.getAttribute("aria-checked") === "true"
             ),
             auto_compact: Boolean(
                 compactSwitch && compactSwitch.getAttribute("aria-checked") === "true"
             ),
         };
         if (globalToolSettings.automatic_tool_scope === true) {
             requestBody.automatic_tool_scope_selection = automaticToolScopeSelection();
         }
         if (typeof toolsAllowed === "boolean") {
             requestBody.tools_allowed = toolsAllowed;
         }
         requestBody.parent_user_id = Number(messageId);
         requestBody.tab_uuid = window.getActiveTabUuid?.() || "";
         if (selectedModelIsTranslation()) {
             requestBody.translation = {
                 source_lang_code: translationSource?.value || "",
                 target_lang_code: translationTarget?.value || "",
             };
         }
         const modelParams = collectMoreParams();
         Object.assign(modelParams, selectedReasoningParameters());
         if (Object.keys(modelParams).length > 0) {
             requestBody.model_params = modelParams;
         }

         const restoreOriginal = async () => {
             try {
                 await fetch("/chat/update_message", {
                     method: "POST",
                     headers: { "Content-Type": "application/json" },
                     body: JSON.stringify({ message_id: Number(messageId), content: originalText }),
                 });
             } catch (error) {}
             if (contentEl) {
                 contentEl.textContent = originalText;
                 contentEl.setAttribute("data-raw", originalText);
                 contentEl.hidden = false;
             }
             userMessageEl.querySelector(".chat-request-edit-wrap")?.remove();
         };

         try {
             const bodyEl = targetAssistantEl.querySelector("[data-request-body]") || targetAssistantEl.querySelector("[data-action='request-body']");
             const rawBody = bodyEl ? (bodyEl.getAttribute("data-request-body") || "") : "";
             if (rawBody) {
                 const parsed = JSON.parse(rawBody);
                 if (parsed && typeof parsed === "object") {
                     const keep = { ...parsed };
                     // keep attachments/images/audio from original request body when present
                     ["images", "audio", "model"].forEach((k) => { if (keep[k] !== undefined) requestBody[k] = requestBody[k] ?? keep[k]; });
                 }
             }
         } catch (error) {}

         let finalPayload = null;
         let accumulated = "";
         const selectedSkills = typeof window.getSelectedChatSkills === "function" ? window.getSelectedChatSkills() : [];
        const selectedUserSkills = typeof window.getSelectedUserChatSkills === "function" ? window.getSelectedUserChatSkills() : [];
        if (Array.isArray(selectedSkills) && selectedSkills.length) {
            requestBody.selected_skills = selectedSkills.filter((name) => typeof name === "string" && name.trim());
        }
        if (Array.isArray(selectedUserSkills) && selectedUserSkills.length) {
            requestBody.selected_user_skills = selectedUserSkills.filter((name) => typeof name === "string" && name.trim());
        }
        const selectedStyleShape = typeof window.getChatStyleShape === "function" ? window.getChatStyleShape() : "None";
        const selectedStyleTone = typeof window.getChatStyleTone === "function" ? window.getChatStyleTone() : "None";
        const selectedStyleLanguage = typeof window.getChatStyleLanguage === "function" ? window.getChatStyleLanguage() : "None";
        if (typeof selectedStyleShape === "string" && selectedStyleShape.trim() && selectedStyleShape.trim() !== "None") {
            requestBody.response_shape = selectedStyleShape.trim();
        }
        if (typeof selectedStyleTone === "string" && selectedStyleTone.trim() && selectedStyleTone.trim() !== "None") {
            requestBody.response_tone = selectedStyleTone.trim();
        }
        if (typeof selectedStyleLanguage === "string" && selectedStyleLanguage.trim() && selectedStyleLanguage.trim() !== "None") {
            requestBody.response_language = selectedStyleLanguage.trim();
        }
        try {
             const response = await fetch("/chat/send?stream=1", {
                 method: "POST",
                 headers: { "Content-Type": "application/json", "Accept": "text/event-stream" },
                 body: JSON.stringify(requestBody),
                 signal: controller.signal,
             });
             if (!response.ok) {
                 const err = await response.json().catch(() => ({}));
                 throw new Error(err.error || "Request failed");
             }
             const reader = response.body.getReader();
             const decoder = new TextDecoder();
             let buffer = "";
             while (true) {
                 const { done, value } = await reader.read();
                 if (done) break;
                 buffer += decoder.decode(value, { stream: true });
                 const lines = buffer.split("\n");
                 buffer = lines.pop() || "";
                 for (const line of lines) {
                     if (!line.startsWith("data:")) continue;
                     const raw = line.slice(5).trim();
                     if (!raw) continue;
                     let data;
                     try { data = JSON.parse(raw); } catch (error) { continue; }
                     if (data.type === "status") {
                         if (loadingEl && loadingEl.loadingText) loadingEl.loadingText.textContent = data.text || "thinking…";
                     } else if (data.type === "chunk") {
                         accumulated += data.text || "";
                         if (streamResponseContent) {
                             renderStreamingBubble(loadingEl, accumulated);
                         } else if (loadingEl && loadingEl.tokenCount) {
                             loadingEl.tokenCount.textContent = `${accumulated.length} chars`;
                         }
                     } else if (data.type === "done") {
                         if (streamResponseContent) {
                             renderStreamingBubble(loadingEl, accumulated, { flush: true });
                         } else if (loadingEl && loadingEl.tokenCount) {
                             loadingEl.tokenCount.textContent = `${accumulated.length} chars`;
                         }
                     } else if (data.type === "result") {
                         finalPayload = data;
                     } else if (data.type === "error") {
                         throw new Error(data.error || "Request failed");
                     }
                 }
             }
         } catch (error) {
             cancelStreamingBubble(loadingEl);
             if (loadingEl && loadingEl.element) loadingEl.element.remove();
             closeModal();
             window.setActiveChatHistory(prevHistory);
             processCoordinator?.releaseLocalProvider(providerReservation);
             if (aborted || (error && error.name === "AbortError")) {
                 await restoreOriginal();
                 return;
             }
             await restoreOriginal();
             window.alert(`Request failed: ${error && error.message ? error.message : error}`);
             return;
         }

         cancelStreamingBubble(loadingEl);
         if (loadingEl && loadingEl.element) loadingEl.element.remove();
         closeModal();
         window.setActiveChatHistory(prevHistory);
         processCoordinator?.releaseLocalProvider(providerReservation);

         if (!finalPayload) {
             if (accumulated) {
                 // no structured payload; cannot safely replace DB metadata
                 await restoreOriginal();
                 window.alert("No structured response received.");
             } else {
                 await restoreOriginal();
                 window.alert("No response received.");
             }
             return;
         }

         const newAssistantId = finalPayload.message_id;
         const targetId = Number(targetAssistantEl.dataset.messageId);
         if (newAssistantId && targetId && Number(newAssistantId) !== targetId) {
             try {
                 const replaceResp = await fetch("/chat/replace_response", {
                     method: "POST",
                     headers: { "Content-Type": "application/json" },
                     body: JSON.stringify({ target_id: targetId, source_id: Number(newAssistantId) }),
                 });
                 const replacePayload = await replaceResp.json().catch(() => ({}));
                 if (!replaceResp.ok || !replacePayload.replaced) {
                     throw new Error(replacePayload.error || "Could not update saved response.");
                 }
             } catch (error) {
                 // keep UI consistent by restoring request; the extra response exists in DB
                 await restoreOriginal();
                 window.alert(`Response save failed: ${error.message || error}`);
                 return;
             }
             finalPayload.message_id = targetId;
             finalPayload.parent = finalPayload.parent || Number(messageId);
         }

         // update DOM: replace active assistant bubble content
         const currentTarget = getActiveAssistantForUser(userMessageEl) || targetAssistantEl;
         replaceAssistantMessageElement(currentTarget, finalPayload);

         const savedChatSelect = document.querySelector("[data-chat-saved]");
         if (savedChatSelect) savedChatSelect.value = "";

         if (typeof rebuildChatContextFromDom === "function") {
             rebuildChatContextFromDom();
         }
         if (typeof updateTokenUsage === "function") {
             updateTokenUsage();
         }
         syncAssistantDeleteButtons();
         syncEmptyState();
     };
     window.handleEditResendRequest = handleEditResendRequest;

     const handleForkResponse = async (userMessageEl) => {
         const contentEl = userMessageEl ? userMessageEl.querySelector(".chat-content") : null;
         const prompt = contentEl
             ? (contentEl.getAttribute("data-raw") || contentEl.textContent || "")
             : "";
         if (!prompt.trim()) {
             window.alert("No request to answer again.");
             return;
         }
         const settings = gatherSettings();
         if (!settings.model) {
             window.alert("Model is required.");
             return;
         }
         if (globalToolsEnabled === null) {
             await loadToolGlobalState();
         }
         let toolsAllowed;
         if (
             globalToolsEnabled === true
             && enabledMcpServiceNames.length > 0
             && globalToolSettings.tool_policy === "ask"
         ) {
             toolsAllowed = window.confirm("Allow the enabled tools for this response?");
         }

         let assistantEl = userMessageEl.nextElementSibling;
         let tabsRoot = null;
         const parentUserId = userMessageEl.dataset.messageId;
         if (assistantEl && assistantEl.classList && assistantEl.classList.contains("chat-response-tabs")) {
             tabsRoot = assistantEl;
         } else {
             while (assistantEl && !(assistantEl.classList && assistantEl.classList.contains("chat-message--assistant"))) {
                 assistantEl = assistantEl.nextElementSibling;
             }
             if (assistantEl) {
                 tabsRoot = assistantEl.closest(".chat-response-tabs");
             }
         }
         if (tabsRoot && !tabsRoot.dataset.userMessageId && parentUserId) {
             tabsRoot.dataset.userMessageId = parentUserId;
         }
         if (!tabsRoot && !assistantEl) {
             window.alert("No response to attach the new answer to.");
             return;
         }
         let bar = tabsRoot ? tabsRoot.querySelector(".chat-response-tab-bar") : null;
         let panels = tabsRoot ? tabsRoot.querySelector(".chat-response-tab-panels") : null;
         let originalAssistantEl = assistantEl;
         if (tabsRoot) {
             const firstPanel = tabsRoot.querySelector(".chat-response-tab-panel");
             if (firstPanel) {
                 const found = firstPanel.querySelector(".chat-message--assistant");
                 if (found) originalAssistantEl = found;
             }
         }
         const tabCount = bar ? bar.querySelectorAll(".chat-response-tab").length : 0;
         if (tabCount >= 10) {
             window.alert("Maximum of 10 responses reached.");
             return;
         }
         const providerReservation = reserveModelProvider(settings.model, "chat-fork");
         if (!providerReservation) return;

         const { modal, history: modalHistory, close: closeModal } = openForkModal();
         const prevHistory = activeChatHistory;
         window.setActiveChatHistory(modalHistory);

         const controller = new AbortController();
         let aborted = false;
         const streamResponseContent = Boolean(
             streamResponsesSwitch
             && streamResponsesSwitch.getAttribute("aria-checked") === "true"
         );
         const loadingEl = showLoading(() => {
             aborted = true;
             controller.abort();
         }, { streamContent: streamResponseContent });

         const requestBody = {
             message: prompt,
             ...settings,
             video_fps: selectedVideoFps(),
             stream_responses: streamResponseContent,
             cache_prompt: Boolean(
                 promptCachingSwitch
                 && promptCachingSwitch.getAttribute("aria-checked") === "true"
             ),
             weighted_history: Boolean(
                 weightedHistorySwitch
                 && weightedHistorySwitch.getAttribute("aria-checked") === "true"
             ),
             threat_detection: Boolean(
                 threatDetectionSwitch
                 && threatDetectionSwitch.getAttribute("aria-checked") === "true"
             ),
             auto_compact: Boolean(
                 compactSwitch && compactSwitch.getAttribute("aria-checked") === "true"
             ),
         };
         if (globalToolSettings.automatic_tool_scope === true) {
             requestBody.automatic_tool_scope_selection = automaticToolScopeSelection();
         }
         if (typeof toolsAllowed === "boolean") {
             requestBody.tools_allowed = toolsAllowed;
         }
         if (parentUserId) requestBody.parent_user_id = parentUserId;
         requestBody.tab_uuid = window.getActiveTabUuid?.() || "";
        if (selectedModelIsTranslation()) {
            requestBody.translation = {
                source_lang_code: translationSource?.value || "",
                target_lang_code: translationTarget?.value || "",
            };
        }
         const modelParams = collectMoreParams();
         Object.assign(modelParams, selectedReasoningParameters());
         if (Object.keys(modelParams).length > 0) {
             requestBody.model_params = modelParams;
         }
         try {
             const bodyEl = originalAssistantEl
                 ? originalAssistantEl.querySelector("[data-request-body]")
                 : null;
             const rawBody = bodyEl ? bodyEl.getAttribute("data-request-body") : "";
             if (rawBody) {
                 const parsed = JSON.parse(rawBody);
                 const attachments = Array.isArray(parsed && parsed.attachments)
                     ? parsed.attachments
                     : [];
                 if (attachments.length > 0) {
                     const selectedOption = modelSelect
                         && modelSelect.selectedOptions
                         && modelSelect.selectedOptions[0];
                     const supportsVision = Boolean(
                         selectedOption
                         && selectedOption.dataset
                         && selectedOption.dataset.modelFeatureVision === "true"
                     );
                     const supportsAudio = Boolean(
                         selectedOption
                         && selectedOption.dataset
                         && selectedOption.dataset.modelFeatureAudio === "true"
                     );
                     const supportsVideo = Boolean(
                         selectedOption
                         && selectedOption.dataset
                         && selectedOption.dataset.modelFeatureVideo === "true"
                     );
                     const supported = attachments.filter((attachment) => {
                         const type = String(
                             attachment && attachment.type ? attachment.type : ""
                         ).toLowerCase();
                         if (type === "image") return supportsVision;
                         if (type === "audio") return supportsAudio;
                         if (type === "video") return supportsVideo;
                         return true;
                     });
                     if (supported.length > 0) {
                         requestBody.attachments = supported;
                         requestBody.save_original_media = false;
                     }
                 }
             }
         } catch (error) {
         }

         let finalPayload = null;
         let accumulated = "";
         const selectedSkills = typeof window.getSelectedChatSkills === "function" ? window.getSelectedChatSkills() : [];
        const selectedUserSkills = typeof window.getSelectedUserChatSkills === "function" ? window.getSelectedUserChatSkills() : [];
        if (Array.isArray(selectedSkills) && selectedSkills.length) {
            requestBody.selected_skills = selectedSkills.filter((name) => typeof name === "string" && name.trim());
        }
        if (Array.isArray(selectedUserSkills) && selectedUserSkills.length) {
            requestBody.selected_user_skills = selectedUserSkills.filter((name) => typeof name === "string" && name.trim());
        }
        const selectedStyleShape = typeof window.getChatStyleShape === "function" ? window.getChatStyleShape() : "None";
        const selectedStyleTone = typeof window.getChatStyleTone === "function" ? window.getChatStyleTone() : "None";
        const selectedStyleLanguage = typeof window.getChatStyleLanguage === "function" ? window.getChatStyleLanguage() : "None";
        if (typeof selectedStyleShape === "string" && selectedStyleShape.trim() && selectedStyleShape.trim() !== "None") {
            requestBody.response_shape = selectedStyleShape.trim();
        }
        if (typeof selectedStyleTone === "string" && selectedStyleTone.trim() && selectedStyleTone.trim() !== "None") {
            requestBody.response_tone = selectedStyleTone.trim();
        }
        if (typeof selectedStyleLanguage === "string" && selectedStyleLanguage.trim() && selectedStyleLanguage.trim() !== "None") {
            requestBody.response_language = selectedStyleLanguage.trim();
        }
        try {
             const response = await fetch("/chat/send?stream=1", {
                 method: "POST",
                 headers: {
                     "Content-Type": "application/json",
                     Accept: "text/event-stream",
                 },
                 body: JSON.stringify(requestBody),
                 signal: controller.signal,
             });
             if (!response.ok) {
                 let payload = {};
                 try { payload = await response.json(); } catch (error) { payload = {}; }
                 const requestError = new Error(payload.error || `HTTP ${response.status}`);
                 requestError.chatPayload = payload;
                 throw requestError;
             }
             if (!response.body) {
                 throw new Error("Streaming is not supported by this browser.");
             }
             const reader = response.body.getReader();
             const decoder = new TextDecoder();
             let buffer = "";
             while (true) {
                 const { done, value } = await reader.read();
                 if (done) break;
                 buffer += decoder.decode(value, { stream: true });
                 const events = buffer.split("\n\n");
                 buffer = events.pop() || "";
                 for (const event of events) {
                     const lines = event.split("\n");
                     for (const line of lines) {
                         if (!line.startsWith("data:")) continue;
                         const raw = line.slice(5).trim();
                         if (!raw) continue;
                         let data;
                         try { data = JSON.parse(raw); } catch (error) { continue; }
                         if (data.type === "status") {
                             if (loadingEl && loadingEl.loadingText) {
                                 loadingEl.loadingText.textContent = data.text || "thinking…";
                             }
                         } else if (data.type === "chunk") {
                             accumulated += data.text || "";
                             if (streamResponseContent) {
                                 renderStreamingBubble(loadingEl, accumulated);
                             } else if (loadingEl && loadingEl.tokenCount) {
                                 loadingEl.tokenCount.textContent = `${accumulated.length} chars`;
                             }
                         } else if (data.type === "done") {
                             if (streamResponseContent) {
                                 renderStreamingBubble(loadingEl, accumulated, { flush: true });
                             } else if (loadingEl && loadingEl.tokenCount) {
                                 loadingEl.tokenCount.textContent = `${accumulated.length} chars`;
                             }
                         } else if (data.type === "result") {
                             finalPayload = data;
                         } else if (data.type === "error") {
                             const requestError = new Error(data.error || "Request failed");
                             requestError.chatPayload = data;
                             throw requestError;
                         }
                     }
                 }
             }
         } catch (error) {
             cancelStreamingBubble(loadingEl);
             if (loadingEl && loadingEl.element) loadingEl.element.remove();
             closeModal();
             window.setActiveChatHistory(prevHistory);
             if (!(error && error.name === "AbortError")) {
                 const payload = error && error.chatPayload ? error.chatPayload : null;
                 if (payload && payload.malicious_response) {
                     window.alert(payload.error || "Malicious response detected. The response was blocked and not saved.");
                 } else {
                     const errorMessage = error && error.message ? error.message : String(error);
                     window.alert(`Request failed: ${errorMessage}`);
                 }
             }
             return;
         } finally {
             processCoordinator?.releaseLocalProvider(providerReservation);
         }

         cancelStreamingBubble(loadingEl);
         if (loadingEl && loadingEl.element) loadingEl.element.remove();
         closeModal();

         if (!tabsRoot) {
             const converted = convertAssistantToResponseTabs(assistantEl, parentUserId);
             tabsRoot = converted.tabsRoot;
             bar = converted.bar;
             panels = converted.panels;
         }

         const tempContainer = document.createElement("div");
         window.setActiveChatHistory(tempContainer);
         let newAssistantEl = null;
         if (finalPayload) {
             const generatedDocuments = Array.isArray(finalPayload.generated_documents)
                 ? finalPayload.generated_documents : [];
             if (finalPayload.response || generatedDocuments.length > 0) {
                 chatContext.add({
                     input_tokens: finalPayload.input_tokens || 0,
                     output_tokens: finalPayload.output_tokens || 0,
                     compacted: false,
                 });
                 updateTokenUsage();
                 newAssistantEl = appendMessage("assistant", finalPayload.response, {
                     provider: finalPayload.provider,
                     model: finalPayload.model,
                     time: finalPayload.time,
                     input_tokens: finalPayload.input_tokens,
                     output_tokens: finalPayload.output_tokens,
                     model_context_window: finalPayload.model_context_window,
                     saved_system_prompt_name: finalPayload.saved_system_prompt_name,
                     system_prompt: finalPayload.system_prompt,
                     request_body: finalPayload.request_body,
                     weighted_history_used: finalPayload.weighted_history_used === true,
                     used_tools: finalPayload.used_tools || [],
                     used_skills: finalPayload.used_skills || [],
                     mtp_used: finalPayload.mtp_used === true,
                     speculative_type: finalPayload.speculative_type || "",
                     mtp_draft_tokens: finalPayload.mtp_draft_tokens || 0,
                     mtp_accepted_tokens: finalPayload.mtp_accepted_tokens || 0,
                     generated_documents: generatedDocuments,
                     local_attachments: finalPayload.local_attachments || [],
                     message_id: finalPayload.message_id,
                     parent: finalPayload.parent || parentUserId || 0,
                     is_error: Boolean(finalPayload.is_error || finalPayload.type === "error"),
                     model_quality: finalPayload.model_quality ?? 0,
                     created_at: finalPayload.created_at,
                     speed_tier: finalPayload.speed_tier,
                     average_tokens_per_second: finalPayload.average_tokens_per_second,
                     median_ratio: finalPayload.median_ratio,
                     responses: finalPayload.responses,
                     quality_votes: finalPayload.quality_votes,
                     quality_score: finalPayload.quality_score,
                     quality_level: finalPayload.quality_level,
                     quality_average: finalPayload.quality_average,
                     reply_speed_tps: finalPayload.reply_speed_tps,
                     reply_speed_ref_tps: finalPayload.reply_speed_ref_tps,
                     reply_speed_ratio: finalPayload.reply_speed_ratio,
                     reply_speed_basis: finalPayload.reply_speed_basis,
                     reply_speed_cold_start: finalPayload.reply_speed_cold_start,
                     reply_speed_tier: finalPayload.reply_speed_tier,
                     reply_speed_fill: finalPayload.reply_speed_fill,
                     reply_speed_tooltip: finalPayload.reply_speed_tooltip,
                 });
             }
         } else if (accumulated) {
             newAssistantEl = appendMessage("assistant", accumulated, { parent: parentUserId || 0 });
         }
         window.setActiveChatHistory(prevHistory);

         if (!newAssistantEl) {
             window.alert("No response received.");
             return;
         }

         const newIndex = bar.querySelectorAll(".chat-response-tab").length;
         const newPanel = document.createElement("div");
         newPanel.className = "chat-response-tab-panel";
         newPanel.dataset.responseTab = String(newIndex);
         panels.appendChild(newPanel);
         newPanel.appendChild(newAssistantEl);

         const tabBtn = document.createElement("button");
         tabBtn.type = "button";
         tabBtn.className = "chat-response-tab";
         tabBtn.dataset.responseTab = String(newIndex);
         tabBtn.textContent = `Response ${newIndex + 1}`;
         const usedModel = (finalPayload && (finalPayload.model || finalPayload.provider)) || settings.model;
         tabBtn.title = `Used ${usedModel} model.`;
         tabBtn.setAttribute("aria-label", tabBtn.title);
         bar.appendChild(tabBtn);

         bar.querySelectorAll(".chat-response-tab").forEach((t) => {
             t.classList.toggle("is-active", t === tabBtn);
         });
         panels.querySelectorAll(".chat-response-tab-panel").forEach((p) => {
             p.classList.toggle("is-active", p === newPanel);
         });
         syncAssistantDeleteButtons(tabsRoot || activeChatHistory);
     };

     const convertAssistantToResponseTabs = (assistantEl, userMessageId) => {
         const parent = assistantEl.parentNode;
         const tabsRoot = document.createElement("div");
         tabsRoot.className = "chat-response-tabs";
         if (userMessageId) tabsRoot.dataset.userMessageId = String(userMessageId);
         const bar = document.createElement("div");
         bar.className = "chat-response-tab-bar";
         const panels = document.createElement("div");
         panels.className = "chat-response-tab-panels";
         const panel0 = document.createElement("div");
         panel0.className = "chat-response-tab-panel is-active";
         panel0.dataset.responseTab = "0";
         panels.appendChild(panel0);
         const tab0 = document.createElement("button");
         tab0.type = "button";
         tab0.className = "chat-response-tab is-active";
         tab0.dataset.responseTab = "0";
         tab0.textContent = "Response 1";
         const _origRole = assistantEl.querySelector(".chat-role");
         let _origModel = "";
         if (_origRole) {
             const _parts = String(_origRole.textContent || "").split("::");
             _origModel = (_parts[_parts.length - 1] || "").trim();
         }
         tab0.title = _origModel ? `Used ${_origModel} model.` : "Used original response model.";
         tab0.setAttribute("aria-label", tab0.title);
         bar.appendChild(tab0);
         tabsRoot.appendChild(bar);
         tabsRoot.appendChild(panels);
         if (parent) parent.insertBefore(tabsRoot, assistantEl);
         panel0.appendChild(assistantEl);
         assistantEl.dataset.responseTab = "0";
         bar.addEventListener("click", (event) => {
             const btn = event.target.closest(".chat-response-tab");
             if (!btn) return;
             const idx = btn.dataset.responseTab;
             bar.querySelectorAll(".chat-response-tab").forEach((t) => {
                 t.classList.toggle("is-active", t === btn);
             });
             panels.querySelectorAll(".chat-response-tab-panel").forEach((p) => {
                 p.classList.toggle("is-active", p.dataset.responseTab === idx);
             });
             const userId = tabsRoot.dataset.userMessageId;
             const panel = panels.querySelector(
                 `.chat-response-tab-panel[data-response-tab="${idx}"]`
             );
             const assistantMsgEl = panel
                 ? panel.querySelector(".chat-message--assistant")
                 : null;
             const assistantId = assistantMsgEl && assistantMsgEl.dataset.messageId;
             if (userId && assistantId) {
                 const userMsgEl = document.querySelector(
                     `.chat-message--user[data-message-id="${userId}"]`
                 );
                 if (userMsgEl) {
                     userMsgEl.dataset.defaultResponse = String(assistantId);
                 }
                 fetch("/chat/set_default_response", {
                     method: "POST",
                     headers: { "Content-Type": "application/json" },
                     body: JSON.stringify({
                         user_message_id: userId,
                         assistant_id: assistantId,
                     }),
                 }).catch(() => {});
             }
             if (typeof rebuildChatContextFromDom === "function") {
                 rebuildChatContextFromDom();
                 updateTokenUsage();
             }
         });
         return { tabsRoot, bar, panels };
     };

     const openForkModal = (title = "Answering again…") => {
         const modal = document.createElement("div");
         modal.className = "chat-fork-modal";
         modal.innerHTML =
             '<div class="chat-fork-modal__backdrop"></div>' +
             '<div class="chat-fork-modal__panel">' +
             '  <header class="chat-fork-modal__header">' +
             `    <span>${title}</span>` +
             '    <button type="button" class="chat-fork-modal__close" aria-label="Close">×</button>' +
             "  </header>" +
             '  <div class="chat-history chat-fork-modal__history"></div>' +
             "</div>";
         document.body.appendChild(modal);
         const closeBtn = modal.querySelector(".chat-fork-modal__close");
         const history = modal.querySelector(".chat-history");
         const close = () => { modal.remove(); };
         closeBtn.addEventListener("click", close);
         modal.querySelector(".chat-fork-modal__backdrop").addEventListener("click", close);
         return { modal, history, close };
     };

    const handleSave = async () => {
        const settings = setupSettings();
        if (saveBtn) saveBtn.disabled = true;
        try {
            await api.json("/chat/save_settings", {
                method: "POST",
                body: settings,
            });
            window.alert("Settings saved.");
        } catch (error) {
            window.alert(`Save failed: ${error}`);
        } finally {
            if (saveBtn) saveBtn.disabled = false;
        }
    };

    const handleClear = async () => {
        if (!hasChatMessages()) {
            window.alert("No chat to clear...");
            return;
        }
        try {
            await api.json("/chat/clear", { method: "POST", body: { tab_uuid: currentTabUuid() } });
            if (activeChatHistory) {
                activeChatHistory.replaceChildren(activeEmptyStateEl);
                syncEmptyState();
            }
            if (typeof window.resetActiveTabLabel === "function") {
                window.resetActiveTabLabel();
            }
            if (typeof window.getActiveTabUuid === "function") {
                const label = document.querySelector(
                    "[data-chat-tab].is-active .chat-tab-label"
                );
                fetch("/chat/tabs/rename", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        tab_uuid: window.getActiveTabUuid(),
                        name: label ? label.textContent : "",
                    }),
                }).catch(() => {});
            }
            if (savedSelect) savedSelect.value = "";
            replaceChatLocalFiles([]);
            chatContext.clear();
            updateTokenUsage();
            window.syncChatSearchAvailability?.();
            updateChatRequestJumper(0);
            updateChatRequestJumper(0);
        } catch (error) {
            window.alert(`Clear failed: ${error}`);
        }
    };

    const handleExportChat = async () => {
        const name = savedSelect?.value?.trim() || "";
        if (!name && !hasChatMessages()) {
            window.alert("No chat to export.");
            return;
        }
        if (exportBtn) exportBtn.disabled = true;
        try {
            const payload = await api.json("/chat/export", {
                method: "POST",
                body: { name, tab_uuid: currentTabUuid() },
            });
            window.alert(`Chat exported: ${payload.filename}`);
        } catch (error) {
            window.alert(`Export chat failed: ${error}`);
        } finally {
            if (exportBtn) exportBtn.disabled = false;
        }
    };

    const applyImportedHistory = (messages, attachments, tabSetup) => {
        renderHistory(messages);
        replaceChatLocalFiles(attachments || []);
        if (typeof rebuildChatContextFromDom === "function") {
            rebuildChatContextFromDom();
        }
        if (savedSelect) savedSelect.value = "";
        const tabId = currentTabUuid();
        if (tabSetup && tabId && window.CairnmarkChatTabSetup?.applyFromServer) {
            window.CairnmarkChatTabSetup.applyFromServer(tabId, tabSetup);
        }
        updateTokenUsage();
        updateChatRequestJumper(getChatRequestMessages().length);
    };

    const handleImportChat = () => {
        const picker = document.createElement("input");
        picker.type = "file";
        picker.accept = ".json,application/json";
        picker.addEventListener("change", async () => {
            const file = picker.files && picker.files[0];
            if (!file) return;
            if (importBtn) importBtn.disabled = true;
            try {
                let documentPayload;
                try {
                    documentPayload = JSON.parse(await file.text());
                } catch (error) {
                    throw new Error("Invalid JSON file.");
                }
                const payload = await api.json("/chat/import", {
                    method: "POST",
                    body: { document: documentPayload, tab_uuid: currentTabUuid() },
                });
                applyImportedHistory(
                    payload.messages || [],
                    payload.attachments || [],
                    payload.tab_setup || null
                );
            } catch (error) {
                window.alert(`Import chat failed: ${error}`);
            } finally {
                if (importBtn) importBtn.disabled = false;
            }
        }, { once: true });
        picker.click();
    };

    const openSaveModal = () => {
        if (!hasChatMessages()) {
            window.alert("No chat to be saved...");
            return;
        }
        if (saveModal) {
            saveModal.hidden = false;
            if (saveNameInput) {
                saveNameInput.value = window.getActiveTabLabel?.() || "";
                saveNameInput.focus();
                saveNameInput.select();
            }
        }
    };

    const closeSaveModal = () => {
        if (saveModal) saveModal.hidden = true;
    };

    const handleSaveChat = async () => {
        const name = saveNameInput?.value?.trim() || "";
        if (!name) {
            window.alert("Chat name is required.");
            return;
        }
        try {
            await api.json("/chat/save_chat", {
                method: "POST",
                body: { name, tab_uuid: currentTabUuid() },
            });
            await refreshSavedChats(name);
            closeSaveModal();
        } catch (error) {
            window.alert(`Save chat failed: ${error}`);
        }
    };

    const refreshSavedChats = async (selectName) => {
        if (!savedSelect) return;
        try {
            const payload = await api.request("/chat/saved");
            const names = payload.names || [];
            savedSelect.replaceChildren();
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "— select a saved chat —";
            savedSelect.appendChild(placeholder);
            names.forEach((n) => {
                const opt = document.createElement("option");
                opt.value = n;
                opt.textContent = n;
                if (selectName && n === selectName) opt.selected = true;
                savedSelect.appendChild(opt);
            });
        } catch (error) {
            console.error("Failed to load saved chats:", error);
        }
    };

    const handleLoadChat = async () => {
        const name = savedSelect?.value || "";
        if (!name) return;
        try {
            const payload = await api.json("/chat/load_chat", {
                method: "POST",
                body: { name, tab_uuid: currentTabUuid() },
            });
            const messages = payload.messages || [];
            renderHistory(messages);
            if (typeof window.setActiveTabLabel === "function") {
                window.setActiveTabLabel(name);
            }
            replaceChatLocalFiles(payload.attachments || []);
            if (typeof rebuildChatContextFromDom === "function") {
                rebuildChatContextFromDom();
            }
            const tabId = currentTabUuid();
            if (payload.tab_setup && tabId && window.CairnmarkChatTabSetup?.applyFromServer) {
                window.CairnmarkChatTabSetup.applyFromServer(tabId, payload.tab_setup);
            }
            updateTokenUsage();
            updateChatRequestJumper(getChatRequestMessages().length);
        } catch (error) {
            window.alert(`Load chat failed: ${error}`);
        }
    };

    const handleDeleteChat = async () => {
        const name = savedSelect?.value || "";
        if (!name) {
            window.alert("Select a saved chat to delete.");
            return;
        }
        if (!window.confirm(`Delete saved chat "${name}"?`)) return;
        try {
            await api.json("/chat/delete_chat", {
                method: "POST",
                body: { name },
            });
            await refreshSavedChats("");
            if (activeChatHistory) {
                activeChatHistory.replaceChildren(activeEmptyStateEl);
                syncEmptyState();
            }
            replaceChatLocalFiles([]);
            if (!hasChatMessages()) {
                chatContext.clear();
                updateTokenUsage();
            }
            window.syncChatSearchAvailability?.();
        } catch (error) {
            window.alert(`Delete chat failed: ${error}`);
        }
    };

    const handleReplaceChat = async () => {
        const name = savedSelect?.value || "";
        if (!name) {
            window.alert("Select a saved chat to replace.");
            return;
        }
        if (replaceBtn) replaceBtn.disabled = true;
        try {
            await api.json("/chat/replace_chat", {
                method: "POST",
                body: { name },
            });
            await refreshSavedChats(name);
        } catch (error) {
            window.alert(`Replace chat failed: ${error}`);
        } finally {
            if (replaceBtn) replaceBtn.disabled = false;
        }
    };

    const refreshSavedSystemPrompts = async (selectName) => {
        if (!savedSpSelect) return;
        try {
            const payload = await api.request("/chat/saved_system_prompts");
            const names = payload.names || [];
            savedSpSelect.replaceChildren();
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = "— select —";
            savedSpSelect.appendChild(placeholder);
            names.forEach((n) => {
                const opt = document.createElement("option");
                opt.value = n;
                opt.textContent = n;
                if (selectName && n === selectName) opt.selected = true;
                savedSpSelect.appendChild(opt);
            });
        } catch (error) {
            console.error("Failed to load saved system prompts:", error);
        }
    };

    const handleLoadSystemPrompt = async () => {
        const name = savedSpSelect?.value || "";
        if (!name) return;
        try {
            const payload = await api.json("/chat/load_system_prompt", {
                method: "POST",
                body: { name },
            });
            if (systemPromptEl) systemPromptEl.value = payload.content || "";
        } catch (error) {
            window.alert(`Load failed: ${error}`);
        }
    };

    const handleDeleteSystemPrompt = async () => {
        const name = savedSpSelect?.value || "";
        if (!name) {
            window.alert("Select a saved system prompt to delete.");
            return;
        }
        if (!window.confirm(`Delete saved system prompt "${name}"?`)) return;
        try {
            await api.json("/chat/delete_system_prompt", {
                method: "POST",
                body: { name },
            });
            await refreshSavedSystemPrompts("");
        } catch (error) {
            window.alert(`Delete failed: ${error}`);
        }
    };

    const openPromptModal = (text) => {
        if (promptModal) {
            promptModal.hidden = false;
            if (promptText) {
                promptText.innerHTML = renderMarkdown(text || "");
            }
        }
    };
    const closePromptModal = () => {
        if (promptModal) promptModal.hidden = true;
    };

    const appendRequestBodyInlineCode = (container, text) => {
        const pattern = /`([^`\r\n]+)`/g;
        let offset = 0;
        let match;
        while ((match = pattern.exec(text)) !== null) {
            container.appendChild(document.createTextNode(
                text.slice(offset, match.index)
            ));
            const code = document.createElement("code");
            code.className = "request-body-inline-code";
            code.textContent = match[1];
            container.appendChild(code);
            offset = pattern.lastIndex;
        }
        container.appendChild(document.createTextNode(text.slice(offset)));
    };

    const appendRequestBodyString = (container, value) => {
        const normalized = String(value).replace(/\r\n|\r/g, "\n");
        const pattern = /```([^`\r\n]*)\n([\s\S]*?)```/g;
        let offset = 0;
        let match;
        while ((match = pattern.exec(normalized)) !== null) {
            appendRequestBodyInlineCode(
                container,
                normalized.slice(offset, match.index)
            );
            const block = document.createElement("span");
            block.className = "request-body-code-block";
            const language = match[1].trim();
            if (language) {
                const label = document.createElement("span");
                label.className = "request-body-code-language";
                label.textContent = language;
                block.appendChild(label);
            }
            const code = document.createElement("code");
            code.textContent = match[2].replace(/\n$/, "");
            block.appendChild(code);
            container.appendChild(block);
            offset = pattern.lastIndex;
        }
        appendRequestBodyInlineCode(container, normalized.slice(offset));
    };

    const appendRequestBodyJsonValue = (container, value, depth = 0) => {
        const indent = (level) => "  ".repeat(level);
        if (typeof value === "string") {
            container.appendChild(document.createTextNode('"'));
            appendRequestBodyString(container, value);
            container.appendChild(document.createTextNode('"'));
            return;
        }
        if (Array.isArray(value)) {
            if (!value.length) {
                container.appendChild(document.createTextNode("[]"));
                return;
            }
            container.appendChild(document.createTextNode("[\n"));
            value.forEach((item, index) => {
                container.appendChild(document.createTextNode(indent(depth + 1)));
                appendRequestBodyJsonValue(container, item, depth + 1);
                container.appendChild(document.createTextNode(
                    `${index < value.length - 1 ? "," : ""}\n`
                ));
            });
            container.appendChild(document.createTextNode(`${indent(depth)}]`));
            return;
        }
        if (value && typeof value === "object") {
            const entries = Object.entries(value);
            if (!entries.length) {
                container.appendChild(document.createTextNode("{}"));
                return;
            }
            container.appendChild(document.createTextNode("{\n"));
            entries.forEach(([key, item], index) => {
                container.appendChild(document.createTextNode(
                    `${indent(depth + 1)}${JSON.stringify(key)}: `
                ));
                appendRequestBodyJsonValue(container, item, depth + 1);
                container.appendChild(document.createTextNode(
                    `${index < entries.length - 1 ? "," : ""}\n`
                ));
            });
            container.appendChild(document.createTextNode(`${indent(depth)}}`));
            return;
        }
        const serialized = JSON.stringify(value);
        container.appendChild(document.createTextNode(
            serialized === undefined ? String(value ?? "") : serialized
        ));
    };

    const appendRequestBodyJson = (container, value, title = "") => {
        const section = document.createElement("section");
        section.className = "request-body-json-section";
        if (title) {
            const heading = document.createElement("h3");
            heading.className = "request-body-json-title";
            heading.textContent = title;
            section.appendChild(heading);
        }
        const pre = document.createElement("pre");
        pre.className = "request-body-json-block";
        appendRequestBodyJsonValue(pre, value);
        section.appendChild(pre);
        container.appendChild(section);
    };

    const openRequestBodyModal = (body) => {
        if (requestBodyModal) {
            requestBodyModal.hidden = false;
            if (requestBodyText) {
                requestBodyText.replaceChildren();
                if (body && typeof body === 'object' && !Array.isArray(body) && (body.video_request || body.audio_request)) {
                    if (body.video_request) {
                        appendRequestBodyJson(
                            requestBodyText,
                            body.video_request,
                            "Video request"
                        );
                    }
                    if (body.audio_request) {
                        appendRequestBodyJson(
                            requestBodyText,
                            body.audio_request,
                            "Audio request"
                        );
                    }
                } else {
                    appendRequestBodyJson(requestBodyText, body);
                }
            }
        }
    };
    const closeRequestBodyModal = () => {
        if (requestBodyModal) requestBodyModal.hidden = true;
    };

    const openSaveSpModal = () => {
        if (saveSpModal) {
            saveSpModal.hidden = false;
            if (saveSpNameInput) {
                saveSpNameInput.value = "";
                saveSpNameInput.focus();
            }
        }
    };

    const closeSaveSpModal = () => {
        if (saveSpModal) saveSpModal.hidden = true;
    };

    const labelForParam = (key) => {
        return String(key)
            .replace(/_/g, " ")
            .replace(/^./, (c) => c.toUpperCase());
    };

    const isFilteredParam = (key, value) => {
        const name = String(key).toLowerCase();
        if (name === "samplers" || name === "stream") return true;
        if (name === "temperature" || name === "top_p" || name === "top_k" || name === "seed" || name === "min_p") return true;
        if (value === null || value === undefined) return true;
        if (typeof value === "string" && value.toLowerCase() === "none") return true;
        return false;
    };

    const createParameterInfo = (key, labelText) => {
        const help = parameterHelp[key] || "No description is available for this parameter.";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chat-info more-params-info";
        button.setAttribute("data-parameter-help-key", key);
        button.setAttribute("aria-label", `${labelText} help: ${help}`);
        const badge = document.createElement("span");
        badge.setAttribute("aria-hidden", "true");
        badge.textContent = "i";
        const tooltip = document.createElement("span");
        tooltip.className = "chat-info-tooltip";
        tooltip.setAttribute("role", "tooltip");
        tooltip.textContent = help;
        button.append(badge, tooltip);
        return button;
    };

    const createParamInput = (key, value) => {
        const wrapper = document.createElement("div");
        wrapper.className = "field-group more-params-field";

        const labelText = labelForParam(key);
        const labelRow = document.createElement("div");
        labelRow.className = "more-params-label";
        const label = document.createElement("label");
        label.textContent = labelText;
        label.setAttribute("for", `more-param-${key}`);
        labelRow.append(label, createParameterInfo(key, labelText));
        wrapper.appendChild(labelRow);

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
            switchWrap.appendChild(input);
            switchWrap.appendChild(knob);
            wrapper.appendChild(switchWrap);
            input.id = `more-param-${key}`;
            input.name = key;
            input.setAttribute("data-more-param", key);
            return wrapper;
        } else if (typeof value === "number") {
            input = document.createElement("input");
            input.type = "number";
            input.step = Number.isInteger(value) ? "1" : "0.01";
            input.value = value;
        } else if (Array.isArray(value)) {
            input = document.createElement("input");
            input.type = "text";
            input.value = JSON.stringify(value);
        } else {
            input = document.createElement("input");
            input.type = "text";
            input.value = value == null ? "" : String(value);
        }
        input.id = `more-param-${key}`;
        input.name = key;
        input.setAttribute("data-more-param", key);
        wrapper.appendChild(input);
        return wrapper;
    };

    const setMoreParamsLoading = (active, label) => {
        if (moreParamsLoadingLabel && label) {
            moreParamsLoadingLabel.textContent = label;
        }
        if (!moreParamsLoading) return;
        moreParamsLoading.hidden = !active;
    };

    const setMoreParamsDeleteVisible = (visible) => {
        if (moreParamsDeleteBtn) moreParamsDeleteBtn.hidden = !visible;
        if (moreParamsSaveModelBtn) moreParamsSaveModelBtn.hidden = !visible;
    };

    const showMoreParamsNote = (message) => {
        if (!moreParamsContent) return;
        const note = document.createElement("p");
        note.className = "field-hint";
        note.textContent = message;
        moreParamsContent.appendChild(note);
    };

    const renderMoreParamsCapabilitySigns = (modalities, capabilities, languages) => {
        if (!moreParamsCapabilitySigns) return;
        moreParamsCapabilitySigns.replaceChildren();
        const items = [];
        if (modalities && modalities.vision === true) {
            items.push({ icon: "support-image.svg", label: "Image support" });
        }
        if (modalities && modalities.video === true) {
            items.push({ icon: "support-video.svg", label: "Video support" });
        }
        if (modalities && modalities.audio === true) {
            items.push({ icon: "support-audio.svg", label: "Audio support" });
        }
        if (capabilities && capabilities.supports_tool_calls === true) {
            items.push({ icon: "support-tool.svg", label: "Tool support" });
        }
        if (capabilities && capabilities.supports_reasoning_effort === true) {
            items.push({ icon: "support-reasoning.svg", label: "Reasoning support" });
        }
        const languageCount = languages && typeof languages === "object"
            ? Object.keys(languages).length
            : 0;
        if (languageCount > 0) {
            items.push({
                icon: "support-translation.svg",
                label: `Translation support (${languageCount} languages)`,
            });
        }
        items.forEach((item) => {
            const badge = document.createElement("span");
            badge.className = "more-params-capability-sign";
            badge.dataset.tooltip = item.label;
            badge.setAttribute("aria-label", item.label);
            const img = document.createElement("img");
            img.src = `/static/icons/${item.icon}`;
            img.alt = "";
            img.draggable = false;
            img.setAttribute("aria-hidden", "true");
            badge.appendChild(img);
            moreParamsCapabilitySigns.appendChild(badge);
        });
    };

    const renderMoreParamsMoeSign = (moeCount) => {
        if (!moreParamsMoeSign) return;
        const count = Number(moeCount);
        const isMoe = Number.isFinite(count) && count > 0;
        moreParamsMoeSign.hidden = !isMoe;
        if (isMoe) {
            const label = `Mixture-of-Experts model (${count} experts)`;
            moreParamsMoeSign.title = label;
            moreParamsMoeSign.setAttribute("aria-label", label);
        }
    };

    const renderMoreParamsMtpSign = (supported, speculativeType = "mtp") => {
        if (!moreParamsMtpSign) return;
        moreParamsMtpSign.hidden = supported !== true;
        if (supported === true) {
            const mechanism = String(speculativeType || "mtp").toLowerCase();
            const label = window.CairnmarkSpeculative.supportLabel(mechanism);
            moreParamsMtpSign.title = label;
            moreParamsMtpSign.dataset.tooltip = label;
            moreParamsMtpSign.setAttribute("aria-label", label);
        }
    };

    const updateSelectedModelCapabilities = (provider, model, caps = {}) => {
        if (!modelSelect) return;
        const modelValue = `${provider}::${model}`;
        const option = Array.from(modelSelect.options).find((item) => item.value === modelValue);
        if (!option) return;
        const modalities = caps.modalities && typeof caps.modalities === "object" ? caps.modalities : null;
        const templateCaps = caps.chat_template_caps && typeof caps.chat_template_caps === "object" ? caps.chat_template_caps : null;
        if (modalities) {
            option.dataset.modelFeatureVision = modalities.vision ? "true" : "false";
            option.dataset.modelFeatureVideo = modalities.video ? "true" : "false";
            option.dataset.modelFeatureAudio = modalities.audio ? "true" : "false";
        }
        if (templateCaps) {
            option.dataset.modelFeatureTools = templateCaps.supports_tool_calls ? "true" : "false";
            option.dataset.modelFeatureReasoning = templateCaps.supports_reasoning_effort ? "true" : "false";
        }
        if (caps.languages && typeof caps.languages === "object") {
            option.dataset.modelFeatureTranslation = Object.keys(caps.languages).length > 0 ? "true" : "false";
        }
        if (Object.prototype.hasOwnProperty.call(caps, "mtp")) {
            const supported = caps.mtp === true;
            option.dataset.modelFeatureMtp = supported ? "true" : "false";
            option.dataset.modelSpeculativeType = supported ? String(caps.speculative_type || "mtp") : "";
        }
        if (Object.prototype.hasOwnProperty.call(caps, "moe")) {
            const moe = Number(caps.moe);
            if (Number.isFinite(moe) && moe > 0) {
                option.dataset.modelFeatureMoe = "true";
                option.dataset.moe = String(Math.round(moe));
            } else {
                option.dataset.modelFeatureMoe = "false";
                delete option.dataset.moe;
            }
        }
        const instances = Array.isArray(window.CairnmarkModelSelects) ? window.CairnmarkModelSelects : [];
        instances.filter((instance) => instance.select === modelSelect).forEach((instance) => {
            instance.sync();
            instance.render(instance.search?.value || "");
        });
    };

    const renderMoreParams = (params) => {
        if (!moreParamsContent) return;
        const grid = document.createElement("div");
        grid.className = "more-params-grid";
        const keys = Object.keys(params).filter((key) => !isFilteredParam(key, params[key]));
        if (keys.length === 0) {
            showMoreParamsNote("No parameters returned by the provider.");
            updateMoreParamsSign();
            return;
        }
        keys.forEach((key) => {
            grid.appendChild(createParamInput(key, params[key]));
        });
        moreParamsContent.appendChild(grid);
        updateMoreParamsSign();
    };
    const collectMoreParams = () => {
        const params = {};
        if (!moreParamsContent) return params;
        moreParamsContent.querySelectorAll("[data-more-param]").forEach((input) => {
            const key = input.getAttribute("data-more-param");
            if (!key) return;
            if (input.type === "checkbox") {
                params[key] = input.checked;
                return;
            }
            const raw = String(input.value ?? "").trim();
            if (!raw) return;
            if (input.type === "number") {
                const value = Number(raw);
                if (Number.isFinite(value)) {
                    if ((key === "max_tokens" || key === "n_predict") && value <= 0) {
                        return;
                    }
                    params[key] = value;
                }
                return;
            }
            if (raw.startsWith("[") || raw.startsWith("{")) {
                try {
                    params[key] = JSON.parse(raw);
                    return;
                } catch (error) {
                }
            }
            params[key] = raw;
        });
        return params;
    };
    const updateMoreParamsSign = () => {
        if (!moreParamsStateSign) return;
        if (!moreParamsBtn || moreParamsBtn.disabled) {
            moreParamsStateSign.hidden = true;
            return;
        }
        const active = Object.keys(collectMoreParams()).length > 0;
        moreParamsStateSign.textContent = active ? "SET" : "UNSET";
        moreParamsStateSign.classList.toggle("more-params-state-sign--set", active);
        moreParamsStateSign.classList.toggle("more-params-state-sign--unset", !active);
        moreParamsStateSign.hidden = false;
    };

    const updateParameterCacheState = (state, mode) => {
        if (!moreParamsCacheState || !moreParamsCacheTooltip) return;
        const colors = {
            missing_params: "red",
            missing_ctx: "red",
            complete: "green",
        };
        const color = colors[state];
        moreParamsCacheState.classList.remove(
            "more-params-cache-state--red",
            "more-params-cache-state--orange",
            "more-params-cache-state--green"
        );
        if (!color) {
            moreParamsCacheState.hidden = true;
            moreParamsCacheState.removeAttribute("aria-label");
            return;
        }
        const tooltip = state === "missing_params"
            ? "No saved parameter and ctx data."
            : state === "missing_ctx"
                ? `No n_ctx saved for current startup preset${mode ? ` (${mode})` : ""}. Use Set more parameters to read.`
                : "Parameters and n_ctx value exist for the current startup preset.";
        moreParamsCacheState.classList.add(`more-params-cache-state--${color}`);
        moreParamsCacheTooltip.textContent = tooltip;
        moreParamsCacheState.setAttribute("aria-label", tooltip);
        moreParamsCacheState.hidden = false;
    };
    const chatTagParamsModal = document.querySelector("[data-chat-tag-params-modal]");
    const chatTagParamsOpenBtn = document.querySelector("[data-chat-tag-params-open]");
    const chatTagParamsTitle = document.querySelector("[data-chat-tag-params-title]");
    const chatTagParamsLoading = document.querySelector("[data-chat-tag-params-loading]");
    const chatTagParamsContent = document.querySelector("[data-chat-tag-params-content]");
    const chatTagParamsSaveBtn = document.querySelector("[data-chat-tag-params-save]");
    const chatTagParamsResetBtn = document.querySelector("[data-chat-tag-params-reset]");

    const setChatTagParamsLoading = (active) => { if (chatTagParamsLoading) chatTagParamsLoading.hidden = !active; };
    const showChatTagParamsNote = (message) => {
        if (!chatTagParamsContent) return;
        const note = document.createElement("p");
        note.className = "field-hint";
        note.textContent = message;
        chatTagParamsContent.appendChild(note);
    };
    const isTagParamFiltered = (key, value) => {
        const name = String(key).toLowerCase();
        if (name === "samplers" || name === "stream") return true;
        if (value === null || value === undefined) return true;
        if (typeof value === "string" && value.toLowerCase() === "none") return true;
        return false;
    };
    const createTagParamInput = (key, value) => {
        const wrapper = document.createElement("div");
        wrapper.className = "field-group more-params-field";
        const labelText = labelForParam(key);
        const labelRow = document.createElement("div");
        labelRow.className = "more-params-label";
        const label = document.createElement("label");
        label.textContent = labelText;
        label.setAttribute("for", `tag-param-${key}`);
        labelRow.append(label, createParameterInfo(key, labelText));
        wrapper.appendChild(labelRow);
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
            switchWrap.appendChild(input);
            switchWrap.appendChild(knob);
            wrapper.appendChild(switchWrap);
        } else if (typeof value === "number") {
            input = document.createElement("input");
            input.type = "number";
            input.step = Number.isInteger(value) ? "1" : "0.01";
            input.value = value;
            wrapper.appendChild(input);
        } else if (Array.isArray(value)) {
            input = document.createElement("input");
            input.type = "text";
            input.value = JSON.stringify(value);
            wrapper.appendChild(input);
        } else {
            input = document.createElement("input");
            input.type = "text";
            input.value = value == null ? "" : String(value);
            wrapper.appendChild(input);
        }
        input.id = `tag-param-${key}`;
        input.name = key;
        input.setAttribute("data-chat-tag-param", key);
        return wrapper;
    };
    const renderChatTagParams = (params) => {
        if (!chatTagParamsContent) return;
        chatTagParamsContent.replaceChildren();
        const grid = document.createElement("div");
        grid.className = "more-params-grid";
        const keys = Object.keys(params || {}).filter((key) => !isTagParamFiltered(key, params[key]));
        if (!keys.length) { showChatTagParamsNote("No parameters available."); return; }
        keys.forEach((key) => grid.appendChild(createTagParamInput(key, params[key])));
        chatTagParamsContent.appendChild(grid);
    };
    const collectChatTagParams = () => {
        const params = {};
        if (!chatTagParamsContent) return params;
        chatTagParamsContent.querySelectorAll("[data-chat-tag-param]").forEach((input) => {
            const key = input.getAttribute("data-chat-tag-param");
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

    const defaultTagParamsForNonLocal = () => ({
        temperature: 0.2, top_p: 0.9, top_k: 40, min_p: 0.05, max_tokens: 256,
    });
    const openChatTagParamsModal = async () => {
        if (!chatTagParamsModal) return;
        const tagModelValue = document.querySelector("[data-chat-tag-model]")?.value || "";
        const [provider, ...rest] = tagModelValue.split("::");
        const model = rest.join("::").trim();
        const providerName = (provider || "").trim();
        if (chatTagParamsTitle) {
            chatTagParamsTitle.textContent = model ? `Tag generation parameters for ${model}` : "Tag generation parameters";
        }
        chatTagParamsModal.hidden = false;
        if (chatTagParamsContent) chatTagParamsContent.replaceChildren();
        setChatTagParamsLoading(true);
        const saved = chatTagSettings().tag_generation_params;
        const hasSaved = saved && typeof saved === "object" && Object.keys(saved).length > 0;
        if (hasSaved) { renderChatTagParams(saved); setChatTagParamsLoading(false); return; }
        try {
            if (providerName === "llama.cpp") {
                if (!model) showChatTagParamsNote("Select a llama.cpp tag model to load its parameters.");
                else {
                    const payload = await api.request(`/setup_models/model_params?provider=${encodeURIComponent(providerName)}&model=${encodeURIComponent(model)}`);
                    renderChatTagParams((payload && payload.params) || {});
                }
            } else {
                renderChatTagParams(defaultTagParamsForNonLocal());
            }
        } catch (error) {
            showChatTagParamsNote(`Failed to load parameters: ${error}`);
        } finally {
            setChatTagParamsLoading(false);
        }
    };
    const closeChatTagParamsModal = () => { if (chatTagParamsModal) chatTagParamsModal.hidden = true; };
    const saveChatTagParams = async () => {
        const params = collectChatTagParams();
        if (chatTagParamsSaveBtn) chatTagParamsSaveBtn.disabled = true;
        try {
            const response = await fetch("/chat/tag_search_settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...chatTagSettings(), tag_generation_params: params }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not save tag generation parameters.");
            setChatTagSettings(data.settings || { ...chatTagSettings(), tag_generation_params: params });
            closeChatTagParamsModal();
        } catch (error) { window.alert(error.message || "Save failed"); }
        finally { if (chatTagParamsSaveBtn) chatTagParamsSaveBtn.disabled = false; }
    };
    const resetChatTagParams = async () => {
        if (chatTagParamsResetBtn) chatTagParamsResetBtn.disabled = true;
        try {
            const response = await fetch("/chat/tag_search_settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...chatTagSettings(), tag_generation_params: {} }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not reset tag generation parameters.");
            setChatTagSettings(data.settings || { ...chatTagSettings(), tag_generation_params: {} });
            closeChatTagParamsModal();
        } catch (error) { window.alert(error.message || "Reset failed"); }
        finally { if (chatTagParamsResetBtn) chatTagParamsResetBtn.disabled = false; }
    };
    chatTagParamsOpenBtn?.addEventListener("click", openChatTagParamsModal);
    chatTagParamsSaveBtn?.addEventListener("click", saveChatTagParams);
    chatTagParamsResetBtn?.addEventListener("click", resetChatTagParams);
    document.querySelectorAll("[data-chat-tag-params-close]").forEach((btn) => btn.addEventListener("click", closeChatTagParamsModal));
    chatTagParamsModal?.addEventListener("click", (event) => { if (event.target === chatTagParamsModal) closeChatTagParamsModal(); });

    const markModelOptionParamsSaved = (provider, model) => {
        if (!provider || !model) return;
        const value = `${provider}::${model}`;
        document.querySelectorAll("select[data-model-filter]").forEach((select) => {
            Array.from(select.options).forEach((option) => {
                if (option.value !== value) return;
                option.dataset.paramsMissing = "false";
                option.removeAttribute("data-params-missing");
            });
        });
        (window.CairnmarkModelSelects || []).forEach((instance) => {
            if (!instance) return;
            if (typeof instance.render === "function") instance.render(instance.search?.value || "");
            if (typeof instance.sync === "function") instance.sync();
        });
    };

    const markModelOptionSetupInvalid = (provider, model, message) => {
        if (!provider || !model) return;
        const value = `${provider}::${model}`;
        document.querySelectorAll("select[data-model-filter]").forEach((select) => {
            Array.from(select.options).forEach((option) => {
                if (option.value !== value) return;
                option.disabled = true;
                option.dataset.setupInvalid = "true";
                option.title = message || "Model failed to load for current llama.cpp startup preset.";
                if (!/\[invalid for current setup\]\s*$/.test(option.textContent || "")) {
                    option.textContent = `${(option.textContent || option.dataset.modelName || model).trim()} [invalid for current setup]`;
                }
            });
        });
        (window.CairnmarkModelSelects || []).forEach((instance) => {
            if (!instance) return;
            if (typeof instance.render === "function") instance.render(instance.search?.value || "");
            if (typeof instance.sync === "function") instance.sync();
        });
    };

    const loadMoreParams = async (provider, model) => {
        if (moreParamsContent) moreParamsContent.replaceChildren();
        setMoreParamsDeleteVisible(false);
        setMoreParamsLoading(true, "Loading parameters…");
        try {
            const payload = await api.request(
                `/setup_models/model_params?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(model)}`
            );
            renderMoreParams((payload && payload.params) || {});
            renderMoreParamsCapabilitySigns(payload?.modalities, payload?.chat_template_caps, payload?.languages);
            updateSelectedModelCapabilities(provider, model, payload || {});
            const hasSavedMetadata = payload && payload.source === "database"
                && Object.prototype.hasOwnProperty.call(payload, "moe")
                && Object.prototype.hasOwnProperty.call(payload, "mtp");
            if (hasSavedMetadata) {
                renderMoreParamsMoeSign(payload.moe || 0);
                renderMoreParamsMtpSign(payload.mtp === true, payload.speculative_type);
            } else {
                setMoreParamsLoading(true, "Getting metadata...");
                try {
                    const metadata = await api.request(
                        `/setup_models/model_metadata?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(model)}`
                    );
                    renderMoreParamsMoeSign(metadata && metadata.moe);
                    renderMoreParamsMtpSign(
                        metadata && metadata.mtp === true,
                        metadata && metadata.speculative_type,
                    );
                    updateSelectedModelCapabilities(provider, model, {
                        ...(payload || {}),
                        ...(metadata || {}),
                    });
                } catch (metadataError) {
                    renderMoreParamsMoeSign((payload && payload.moe) || 0);
                    renderMoreParamsMtpSign(
                        payload && payload.mtp === true,
                        payload && payload.speculative_type,
                    );
                    updateSelectedModelCapabilities(provider, model, payload || {});
                }
            }
            setMoreParamsLoading(false);
            setMoreParamsDeleteVisible(true);
            moreParamsModelKey = `${provider}::${model}`;
            await refreshSavedModelState(provider, model);
            const hasParams = payload && payload.params && typeof payload.params === "object" && Object.keys(payload.params).length > 0;
            if (hasParams) {
                markModelOptionParamsSaved(provider, model);
            }
        } catch (error) {
            setMoreParamsLoading(false);
            setMoreParamsDeleteVisible(false);
            renderMoreParamsCapabilitySigns(null, null, null);
            renderMoreParamsMoeSign(0);
            renderMoreParamsMtpSign(false);
            showMoreParamsNote(`Failed to load parameters: ${error}`);
            updateMoreParamsSign();
            if (provider === "llama.cpp") {
                markModelOptionSetupInvalid(provider, model, String(error || ""));
            }
        }
    };
    const DOCUMENT_UPLOAD_ICON = {
        key: "document",
        icon: "support-document.svg",
        label: "Upload document",
        shortLabel: "File",
        accept: ".txt,.md,.doc,.rtf,.docx",
        attachmentType: "document",
    };
    const FOLDER_UPLOAD_ICON = {
        key: "folder",
        icon: "support-folder-loop.svg",
        label: "Upload folder",
        shortLabel: "Folder",
        attachmentType: "folder",
    };
    const MEDIA_UPLOAD_ICONS = [
        { key: "vision", icon: "support-image.svg", label: "Upload image", shortLabel: "Image", accept: "image/*", attachmentType: "image" },
        { key: "video", icon: "support-video.svg", label: "Upload video", shortLabel: "Video", accept: ".mp4,video/mp4", attachmentType: "video" },
        { key: "audio", icon: "support-audio.svg", label: "Upload audio", shortLabel: "Audio", accept: ".mp3,.wav,audio/mpeg,audio/wav", attachmentType: "audio" },
    ];

    const createMediaUploadButton = (item) => {
        const control = document.createElement("span");
        control.className = "chat-control-stack";
        const shortLabel = document.createElement("span");
        shortLabel.className = "chat-control-label";
        shortLabel.setAttribute("aria-hidden", "true");
        shortLabel.textContent = item.shortLabel;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chat-media-icon";
        button.title = item.label;
        button.setAttribute("aria-label", item.label);
        button.disabled = false;
        const glyph = document.createElement("span");
        glyph.className = "chat-media-glyph";
        glyph.setAttribute("aria-hidden", "true");
        if (item.icon) {
            const img = document.createElement("img");
            img.src = `/static/icons/${item.icon}`;
            img.alt = "";
            img.draggable = false;
            glyph.appendChild(img);
        } else {
            glyph.textContent = item.glyph || "";
        }
        const tooltip = document.createElement("span");
        tooltip.className = "chat-media-tooltip";
        tooltip.setAttribute("role", "tooltip");
        tooltip.textContent = item.label;
        button.append(glyph, tooltip);
        button.addEventListener("click", () => {
            if (item.key === "folder") {
                openFolderPicker();
                return;
            }
            openFilePicker(item);
        });
        if (item.key === "document" || item.key === "folder") {
            button.addEventListener("contextmenu", (event) => {
                event.preventDefault();
                openMineruSettings();
            });
        }
        control.append(shortLabel, button);
        return control;
    };

    const renderMediaUploads = (modalities) => {
        if (!mediaUploadsEl) return;
        mediaUploadsEl.replaceChildren();
        mediaUploadsEl.appendChild(createMediaUploadButton(DOCUMENT_UPLOAD_ICON));
        mediaUploadsEl.appendChild(createMediaUploadButton(FOLDER_UPLOAD_ICON));
        const active = MEDIA_UPLOAD_ICONS.filter(
            (item) => modalities && modalities[item.key] === true
        );
        active.forEach((item) => {
            mediaUploadsEl.appendChild(createMediaUploadButton(item));
        });
        mediaUploadsEl.hidden = false;
    };

    const renderToolCapability = (capabilities) => {
        if (!toolCapabilityEl) return;
        if (toolCapabilityControl) toolCapabilityControl.hidden = true;
        toolCapabilityEl.hidden = true;
        toolCapabilityEl.classList.remove(
            "chat-tool-capability--full",
            "chat-tool-capability--partial",
            "chat-tool-capability--inactive"
        );
        toolCapabilityEl.removeAttribute("aria-label");
        toolCapabilityEl.removeAttribute("title");

        if (!capabilities || capabilities.supports_tool_calls !== true) return;
        let state;
        let label;
        if (capabilities.supports_tools === true) {
            state = "full";
            label = "Full tool support";
        } else if (capabilities.supports_tools === false) {
            state = "partial";
            label = "Partial tool support";
        } else {
            return;
        }

        toolCapabilityBaseLabel = label;
        toolCapabilityEl.classList.add(`chat-tool-capability--${state}`);
        updateToolCapabilityStatus();
        toolCapabilityEl.hidden = false;
        if (toolCapabilityControl) toolCapabilityControl.hidden = false;
    };

    const renderReasoningCapability = (capabilities, provider) => {
        if (!reasoningControl || !reasoningSwitch || !reasoningEffort) return;
        reasoningControl.hidden = true;
        reasoningSwitch.setAttribute("aria-checked", "false");
        reasoningEffort.hidden = true;
        reasoningEffort.replaceChildren();

        if (provider !== "llama.cpp"
            || !capabilities
            || capabilities.supports_reasoning_effort !== true) {
            return;
        }

        const levels = Array.isArray(capabilities.reasoning_effort_levels)
            ? [...new Set(capabilities.reasoning_effort_levels
                .map((level) => String(level || "").trim())
                .filter((level) => level && level.toLowerCase() !== "none"))]
            : [];
        levels.forEach((level) => {
            const option = document.createElement("option");
            option.value = level;
            option.textContent = level;
            reasoningEffort.appendChild(option);
        });
        reasoningControl.hidden = false;
    };

    const selectedReasoningParameters = () => {
        if (!reasoningControl || reasoningControl.hidden || !reasoningSwitch) {
            return {};
        }
        const enabled = reasoningSwitch.getAttribute("aria-checked") === "true";
        if (!enabled) {
            return {reasoning_effort: "none", enable_thinking: false};
        }
        const selectedEffort = reasoningEffort && !reasoningEffort.hidden
            ? String(reasoningEffort.value || "").trim()
            : "";
        return {
            ...(selectedEffort ? {reasoning_effort: selectedEffort} : {}),
            enable_thinking: true,
        };
    };

    const subserviceDisplayName = (serviceName, subserviceName) => {
        const providerFreeName = String(subserviceName).split("::").at(-1);
        const prefix = `${serviceName}_`;
        return providerFreeName.startsWith(prefix)
            ? providerFreeName.slice(prefix.length)
            : providerFreeName;
    };

    const enabledToolDisplayEntries = () => {
        const uniqueServices = new Map();
        enabledMcpServiceNames.forEach((serviceName) => {
            const parts = String(serviceName).split("::").filter(Boolean);
            const displayName = (parts.at(-1) || "").trim();
            const key = displayName.toLocaleLowerCase();
            if (!displayName) return;
            if (!uniqueServices.has(key)) {
                uniqueServices.set(key, {
                    displayName,
                    subservices: new Map(),
                    available: false,
                    managed: false,
                });
            }
            const entry = uniqueServices.get(key);
            const managed = managedMcpServiceNames.has(serviceName);
            entry.managed = entry.managed || managed;
            entry.available = entry.available || (
                managed || mcpServiceAvailability.get(serviceName) !== false
            );
            const subservices = Array.isArray(enabledMcpSubservices[serviceName])
                ? enabledMcpSubservices[serviceName]
                : [];
            subservices.forEach((subserviceName) => {
                const subservice = subserviceDisplayName(
                    displayName,
                    subserviceName
                ).trim();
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
        if (!toolScopeAccordion || !toolSubserviceDropdown) return;
        toolScopeAccordion.querySelectorAll(".chat-tool-scope-name")
            .forEach((button) => button.setAttribute("aria-expanded", "false"));
        toolSubserviceDropdown.replaceChildren();
        toolSubserviceDropdown.hidden = true;
    };

    const subserviceUiStateKey = (serviceName, subserviceName) => (
        `${serviceName}\u0000${subserviceName}`.toLocaleLowerCase()
    );

    const subserviceIsEnabled = (serviceName, subserviceName) => (
        toolSubserviceUiStates.get(
            subserviceUiStateKey(serviceName, subserviceName)
        ) !== false
    );

    const updateMainServiceLed = (
        button,
        serviceName,
        subservices,
        available = true
    ) => {
        button.classList.toggle(
            "has-enabled-subservices",
            available
                && subservices.some((name) => subserviceIsEnabled(serviceName, name))
        );
    };

    const automaticToolScopeSelection = (includeOffline = true) => (
        enabledToolDisplayEntries().flatMap((entry) => (
            (entry.available || includeOffline ? entry.subservices : [])
                .filter((name) => subserviceIsEnabled(entry.displayName, name))
                .map((name) => ({
                    service: entry.displayName,
                    tool: name,
                }))
        ))
    );

    const updateToolCapabilityPresentation = () => {
        if (!toolCapabilityEl || !toolCapabilityBaseLabel) return;
        const hasEnabledServices = enabledMcpServiceNames.length > 0;
        const quickScopeHasTools = (
            globalToolSettings.automatic_tool_scope !== true
            || automaticToolScopeSelection(false).length > 0
        );
        let status;
        if (!hasEnabledServices || globalToolsEnabled === null) {
            status = "All tools disabled";
        } else if (globalToolsEnabled !== true || !quickScopeHasTools) {
            status = "Disabled";
        } else {
            status = enabledMcpServiceNames.join(", ");
        }
        const label = `${toolCapabilityBaseLabel} · ${status}`;
        toolCapabilityEl.classList.toggle(
            "chat-tool-capability--inactive",
            globalToolsEnabled !== true
                || !hasEnabledServices
                || !quickScopeHasTools
        );
        toolCapabilityEl.setAttribute("aria-label", label);
        if (toolCapabilityTooltip) toolCapabilityTooltip.textContent = label;
    };

    const toggleToolSubservices = (button, serviceName, subservices) => {
        if (!toolSubserviceDropdown) return;
        const opening = button.getAttribute("aria-expanded") !== "true";
        closeToolSubserviceDropdown();
        if (!opening || !subservices.length) return;
        const itemLedUpdates = [];
        let selectAllControl = null;
        const updateSelectAllControl = () => {
            if (!selectAllControl) return;
            const allEnabled = subservices.every((name) => (
                subserviceIsEnabled(serviceName, name)
            ));
            selectAllControl.setAttribute(
                "aria-checked",
                allEnabled ? "true" : "false"
            );
        };
        if (subservices.length > 4) {
            selectAllControl = document.createElement("button");
            selectAllControl.type = "button";
            selectAllControl.className = "chat-tool-subservice-select-all";
            selectAllControl.setAttribute("role", "switch");
            selectAllControl.setAttribute(
                "aria-label",
                "Select or deselect all sub-tools"
            );
            const selectAllLabel = document.createElement("span");
            selectAllLabel.textContent = "All sub-tools";
            const selectAllSwitch = document.createElement("span");
            selectAllSwitch.className = "chat-tool-subservice-select-all-switch";
            selectAllSwitch.setAttribute("aria-hidden", "true");
            selectAllControl.append(selectAllLabel, selectAllSwitch);
            selectAllControl.addEventListener("click", () => {
                const enableAll = (
                    selectAllControl.getAttribute("aria-checked") !== "true"
                );
                subservices.forEach((name) => {
                    toolSubserviceUiStates.set(
                        subserviceUiStateKey(serviceName, name),
                        enableAll
                    );
                });
                itemLedUpdates.forEach((updateLed) => updateLed());
                updateSelectAllControl();
                updateMainServiceLed(button, serviceName, subservices);
                updateToolCapabilityPresentation();
            });
            updateSelectAllControl();
            toolSubserviceDropdown.appendChild(selectAllControl);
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
                updateToolCapabilityPresentation();
            });
            toolSubserviceDropdown.appendChild(item);
        });
        const controlRect = toolCapabilityControl.getBoundingClientRect();
        const buttonRect = button.getBoundingClientRect();
        toolSubserviceDropdown.style.setProperty(
            "--chat-tool-subservice-left",
            `${buttonRect.left - controlRect.left}px`
        );
        toolSubserviceDropdown.style.setProperty(
            "--chat-tool-subservice-top",
            `${buttonRect.bottom - controlRect.top}px`
        );
        button.setAttribute("aria-expanded", "true");
        toolSubserviceDropdown.hidden = false;
    };

    const setToolScopeExpanded = (expanded) => {
        if (!toolCapabilityControl || !toolScopeToggle || !toolScopeAccordion) {
            return;
        }
        const allowed = globalToolSettings.automatic_tool_scope === true;
        const nextExpanded = allowed && expanded;
        toolCapabilityControl.classList.toggle("is-expanded", nextExpanded);
        toolScopeToggle.setAttribute(
            "aria-expanded",
            nextExpanded ? "true" : "false"
        );
        toolScopeToggle.setAttribute(
            "aria-label",
            nextExpanded ? "Hide enabled tools" : "Show enabled tools"
        );
        toolScopeAccordion.setAttribute(
            "aria-hidden",
            nextExpanded ? "false" : "true"
        );
        if (!nextExpanded) closeToolSubserviceDropdown();
    };

    const updateToolScopeControl = () => {
        if (!toolScopeToggle || !toolScopeAccordion) return;
        const automaticScope = globalToolSettings.automatic_tool_scope === true;
        toolScopeToggle.hidden = !automaticScope;
        closeToolSubserviceDropdown();
        toolScopeAccordion.replaceChildren();
        enabledToolDisplayEntries().forEach((entry) => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "chat-tool-scope-name";
            item.textContent = entry.displayName;
            item.classList.toggle("is-offline", !entry.available);
            item.classList.toggle("is-managed", entry.managed);
            updateMainServiceLed(
                item,
                entry.displayName,
                entry.subservices,
                entry.available
            );
            item.setAttribute("aria-expanded", "false");
            item.disabled = !entry.available || entry.subservices.length === 0;
            if (!entry.available) {
                item.title = "Service endpoint is offline";
            } else if (entry.managed) {
                item.title = "Service starts automatically when needed";
            }
            item.addEventListener("click", () => {
                toggleToolSubservices(
                    item,
                    entry.displayName,
                    entry.subservices
                );
            });
            toolScopeAccordion.appendChild(item);
        });
        if (!automaticScope) setToolScopeExpanded(false);
    };

    const updateToolCapabilityStatus = () => {
        updateToolCapabilityPresentation();
        updateToolScopeControl();
    };

    const applyToolGlobalState = (payload) => {
        globalToolsEnabled = typeof payload?.enabled === "boolean"
            ? payload.enabled
            : null;
        enabledMcpServiceNames = Array.isArray(payload?.enabled_services)
            ? [...new Set(payload.enabled_services.map(String).filter(Boolean))]
            : [];
        enabledMcpSubservices = (
            payload?.enabled_subservices
            && typeof payload.enabled_subservices === "object"
            && !Array.isArray(payload.enabled_subservices)
        ) ? payload.enabled_subservices : {};
        mcpServiceAvailability.clear();
        const availability = (
            payload?.service_availability
            && typeof payload.service_availability === "object"
            && !Array.isArray(payload.service_availability)
        ) ? payload.service_availability : {};
        Object.entries(availability).forEach(([serviceName, online]) => {
            mcpServiceAvailability.set(serviceName, online === true);
        });
        managedMcpServiceNames.clear();
        const managedServices = Array.isArray(payload?.managed_services)
            ? payload.managed_services
            : [];
        managedServices.forEach((serviceName) => {
            managedMcpServiceNames.add(String(serviceName));
        });
        toolSubserviceUiStates.clear();
        if (Array.isArray(payload?.automatic_tool_scope_selection)) {
            const selected = new Set(
                payload.automatic_tool_scope_selection.map((item) => (
                    subserviceUiStateKey(item?.service || "", item?.tool || "")
                ))
            );
            enabledToolDisplayEntries().forEach((entry) => {
                entry.subservices.forEach((name) => {
                    const key = subserviceUiStateKey(entry.displayName, name);
                    toolSubserviceUiStates.set(key, selected.has(key));
                });
            });
        }
        const settings = payload?.settings && typeof payload.settings === "object"
            ? payload.settings
            : {};
        globalToolSettings = {...globalToolSettings, ...settings};
        globalToolSettingsLoaded = true;
        setMcpSwitch(toolGlobalSwitch, globalToolsEnabled === true);
        setMcpSwitch(
            toolAutomaticScopeSwitch,
            globalToolSettings.automatic_tool_scope === true
        );
        setMcpSwitch(toolGuidanceSwitch, globalToolSettings.guidance_enabled === true);
        setMcpSwitch(
            toolWebpagePreviewSwitch,
            globalToolSettings.capture_webpage_preview === true
        );
        if (toolMaxRoundsInput) {
            toolMaxRoundsInput.value = String(globalToolSettings.max_rounds);
        }
        if (toolMaxTotalCallsInput) {
            toolMaxTotalCallsInput.value = String(globalToolSettings.max_total_calls);
        }
        if (toolMaxFailuresInput) {
            toolMaxFailuresInput.value = String(
                globalToolSettings.max_consecutive_failures
            );
        }
        if (toolMaxResultCharsInput) {
            toolMaxResultCharsInput.value = String(
                globalToolSettings.max_result_chars
            );
        }
        if (toolUsePolicySelect) {
            toolUsePolicySelect.value = globalToolSettings.tool_policy;
        }
        if (toolGuidanceTemplate) {
            toolGuidanceTemplate.value = globalToolSettings.guidance_template;
        }
        if (toolWebpagePreviewTimeoutInput) {
            toolWebpagePreviewTimeoutInput.value = String(
                globalToolSettings.webpage_preview_timeout
            );
            toolWebpagePreviewTimeoutInput.disabled = (
                globalToolSettings.capture_webpage_preview !== true
            );
        }
        updateToolCapabilityStatus();
        updateToolScopeControl();
    };

    const loadToolGlobalState = async () => {
        try {
            applyToolGlobalState(await api.request(mcpGlobalStateUrl));
        } catch (error) {
            applyToolGlobalState({enabled: null, enabled_services: []});
        }
    };

    const openToolGlobalSettings = async () => {
        if (!toolGlobalSettingsModal) return;
        await loadToolGlobalState();
        toolGlobalSettingsModal.hidden = false;
    };

    const closeToolGlobalSettings = () => {
        if (toolGlobalSettingsModal) toolGlobalSettingsModal.hidden = true;
    };

    const saveToolGlobalSettings = async () => {
        if (!toolGlobalSaveBtn || !toolGlobalSwitch) return;
        toolGlobalSaveBtn.disabled = true;
        try {
            const settings = {
                max_rounds: Number.parseInt(toolMaxRoundsInput?.value || "", 10),
                max_total_calls: Number.parseInt(
                    toolMaxTotalCallsInput?.value || "",
                    10
                ),
                max_consecutive_failures: Number.parseInt(
                    toolMaxFailuresInput?.value || "",
                    10
                ),
                max_result_chars: Number.parseInt(
                    toolMaxResultCharsInput?.value || "",
                    10
                ),
                tool_policy: toolUsePolicySelect?.value || "automatic",
                automatic_tool_scope: toolAutomaticScopeSwitch?.getAttribute(
                    "aria-checked"
                ) === "true",
                guidance_enabled: toolGuidanceSwitch?.getAttribute("aria-checked") === "true",
                guidance_template: toolGuidanceTemplate?.value || "",
                capture_webpage_preview: toolWebpagePreviewSwitch?.getAttribute(
                    "aria-checked"
                ) === "true",
                webpage_preview_timeout: Number.parseInt(
                    toolWebpagePreviewTimeoutInput?.value || "",
                    10
                ),
            };
            const payload = await api.json(mcpGlobalStateUrl, {
                method: "POST",
                body: {
                    enabled: toolGlobalSwitch.getAttribute("aria-checked") === "true",
                    settings,
                },
            });
            applyToolGlobalState(payload);
            closeToolGlobalSettings();
        } catch (error) {
            window.alert(`Tool status could not be saved: ${error}`);
        } finally {
            toolGlobalSaveBtn.disabled = false;
        }
    };

    const setMcpSwitch = (control, checked) => {
        if (!control) return;
        control.setAttribute("aria-checked", checked ? "true" : "false");
    };

    const customMcpToolKey = (serviceName, toolName) => (
        `${serviceName}::${toolName}`
    );

    const hydrateMcpSettings = (payload) => {
        savedMcpStates.clear();
        savedMcpToolSettings.clear();
        savedMcpSecretFields.clear();
        savedCustomToolStates.clear();
        cachedCustomTools.clear();
        savedLlamaToolStates.clear();
        savedLlamaServiceStates.clear();
        savedLlamaServiceSettings.clear();
        const records = Array.isArray(payload && payload.records)
            ? payload.records
            : [];
        records.forEach((record) => {
            if (!record || typeof record !== "object") return;
            const settings = record.settings && typeof record.settings === "object"
                ? record.settings
                : {};
            const secretFields = Array.isArray(record.secret_fields_saved)
                ? record.secret_fields_saved
                : (record.password_saved === true ? ["password"] : []);
            secretFields.forEach((fieldName) => {
                savedMcpSecretFields.add(
                    `${record.source}::${record.service}::${fieldName}`
                );
            });
            if (record.source === "external") {
                savedMcpStates.set(record.service, record.enabled === true);
                savedMcpToolSettings.set(record.service, settings);
            } else if (record.source === "external_tool" && record.tool) {
                savedCustomToolStates.set(
                    customMcpToolKey(record.service, record.tool),
                    record.enabled === true
                );
            } else if (record.source === "llama_service") {
                savedLlamaServiceStates.set(record.service, record.enabled === true);
                savedLlamaServiceSettings.set(record.service, settings);
            } else if (record.source === "llama_tool" && record.tool) {
                savedLlamaToolStates.set(record.tool, record.enabled === true);
            }
        });
        const customTools = Array.isArray(payload && payload.custom_tools)
            ? payload.custom_tools
            : [];
        customTools.forEach((tool) => {
            if (!tool || typeof tool !== "object" || !tool.service || !tool.tool) return;
            if (!cachedCustomTools.has(tool.service)) {
                cachedCustomTools.set(tool.service, []);
            }
            cachedCustomTools.get(tool.service).push(tool);
        });
    };

    const createMcpProviderAccordion = (key, label) => {
        const section = document.createElement("section");
        section.className = "mcp-provider-group";
        section.setAttribute("data-mcp-provider-group", key);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "mcp-provider-group-toggle";
        button.setAttribute("aria-expanded", "false");
        const title = document.createElement("strong");
        title.textContent = label;
        const hint = document.createElement("span");
        hint.textContent = "Services and setup";
        const status = document.createElement("span");
        status.className = "mcp-provider-group-status";
        status.hidden = true;
        const marker = document.createElement("span");
        marker.className = "mcp-provider-group-marker";
        marker.setAttribute("aria-hidden", "true");
        marker.textContent = "▼";
        button.append(title, hint, status, marker);

        const content = document.createElement("div");
        content.className = "mcp-provider-group-content";
        content.hidden = true;
        button.addEventListener("click", () => {
            const opening = button.getAttribute("aria-expanded") !== "true";
            mcpServiceList.querySelectorAll("[data-mcp-provider-group]").forEach(
                (group) => {
                    const toggle = group.querySelector(".mcp-provider-group-toggle");
                    const body = group.querySelector(".mcp-provider-group-content");
                    toggle?.setAttribute("aria-expanded", "false");
                    if (body) body.hidden = true;
                }
            );
            button.setAttribute("aria-expanded", opening ? "true" : "false");
            content.hidden = !opening;
        });
        section.append(button, content);
        return {
            section,
            content,
            setStatus(value, tone = "") {
                const label = String(value || "").trim();
                status.textContent = label;
                status.hidden = !label;
                status.classList.toggle(
                    "mcp-provider-group-status--offline",
                    tone === "offline"
                );
            },
        };
    };

    const createCustomMcpToolRow = (serviceName, cachedTool) => {
        const toolName = String(cachedTool.tool || "").trim();
        const definition = cachedTool.definition && typeof cachedTool.definition === "object"
            ? cachedTool.definition
            : {};
        const row = document.createElement("div");
        row.className = "llama-managed-tool-row custom-mcp-tool-row";
        const identity = document.createElement("div");
        identity.className = "llama-managed-tool-identity";
        const name = document.createElement("strong");
        name.textContent = toolName;
        const description = document.createElement("span");
        description.textContent = definition.description || "No description available.";
        identity.append(name, description);

        const toolSwitch = document.createElement("button");
        toolSwitch.type = "button";
        toolSwitch.className = "chat-toggle-switch llama-managed-tool-switch";
        toolSwitch.setAttribute("data-custom-mcp-tool-switch", toolName);
        toolSwitch.setAttribute("data-custom-mcp-service", serviceName);
        toolSwitch.setAttribute("role", "switch");
        toolSwitch.setAttribute("aria-label", `Enable ${toolName}`);
        const stateKey = customMcpToolKey(serviceName, toolName);
        setMcpSwitch(toolSwitch, Boolean(savedCustomToolStates.get(stateKey)));
        const track = document.createElement("span");
        track.className = "chat-toggle-switch-track";
        track.setAttribute("aria-hidden", "true");
        const knob = document.createElement("span");
        knob.className = "chat-toggle-switch-knob";
        track.appendChild(knob);
        toolSwitch.appendChild(track);
        toolSwitch.addEventListener("click", () => {
            if (toolSwitch.disabled) return;
            const enabled = toolSwitch.getAttribute("aria-checked") !== "true";
            setMcpSwitch(toolSwitch, enabled);
            savedCustomToolStates.set(stateKey, enabled);
        });
        row.append(identity, toolSwitch);
        return row;
    };

    const applyCustomMcpServiceState = (row, online) => {
        const serviceSwitch = row.querySelector("[data-mcp-service-switch]");
        const serviceName = serviceSwitch?.getAttribute("data-mcp-service-switch");
        const serviceEnabled = Boolean(savedMcpStates.get(serviceName));
        const dependencyStartCommand = String(
            savedMcpToolSettings.get(serviceName)?.dependency_start_command || ""
        ).trim();
        row.setAttribute("data-mcp-service-online", online ? "true" : "false");
        if (serviceSwitch) {
            serviceSwitch.disabled = !online && !dependencyStartCommand;
            setMcpSwitch(serviceSwitch, serviceEnabled);
        }
        row.querySelectorAll("[data-custom-mcp-tool-switch]").forEach((toolSwitch) => {
            const toolName = toolSwitch.getAttribute("data-custom-mcp-tool-switch");
            toolSwitch.setAttribute(
                "data-custom-tool-available",
                online ? "true" : "false"
            );
            toolSwitch.disabled = !online || !serviceEnabled;
            setMcpSwitch(
                toolSwitch,
                Boolean(savedCustomToolStates.get(
                    customMcpToolKey(serviceName, toolName)
                ))
            );
        });
    };

    const createMcpServiceRow = (name, details) => {
        const serviceTools = cachedCustomTools.get(name) || [];
        const savedSettings = savedMcpToolSettings.get(name) || {};
        const settings = {
            command: details.command || "",
            args: Array.isArray(details.args) ? details.args : [],
            timeout_ms: details.timeout_ms,
            ...savedSettings,
        };
        const timeout = Number(settings.timeout_ms);
        settings.timeout_ms = Number.isInteger(timeout) && timeout > 0
            ? timeout
            : mcpDefaultTimeoutMs;
        savedMcpToolSettings.set(name, settings);
        const source = details && details.source;
        const row = document.createElement("div");
        row.className = "mcp-service-row mcp-service-row--checking";
        row.classList.add(
            source === "opencode"
                ? "mcp-service-row--opencode"
                : "mcp-service-row--custom"
        );
        row.setAttribute("data-mcp-service-row", name);

        const identity = document.createElement("div");
        identity.className = "mcp-service-identity";
        const marker = document.createElement("span");
        marker.className = "mcp-service-marker";
        marker.setAttribute("aria-hidden", "true");
        marker.textContent = "◆";
        const serviceName = createMcpName(name);
        const sourceBadge = document.createElement("span");
        sourceBadge.className = "mcp-source-badge mcp-source-badge--custom";
        sourceBadge.textContent = source === "opencode" ? "OpenCode" : "Custom";
        sourceBadge.title = source === "opencode"
            ? "Imported from OpenCode"
            : "Custom MCP service";
        const toolCount = document.createElement("span");
        toolCount.className = "mcp-service-tool-count";
        toolCount.textContent = `${serviceTools.length} ${
            serviceTools.length === 1 ? "tool" : "tools"
        }`;
        identity.append(marker, serviceName, sourceBadge, toolCount);

        const controls = document.createElement("div");
        controls.className = "mcp-service-controls";
        const statusLabel = document.createElement("span");
        statusLabel.className = "mcp-service-status";
        statusLabel.setAttribute("data-mcp-service-status", "");
        statusLabel.textContent = "Checking…";
        const switchWrap = document.createElement("span");
        switchWrap.className = "mcp-service-switch-wrap";
        const serviceSwitch = document.createElement("button");
        serviceSwitch.type = "button";
        serviceSwitch.className = "chat-toggle-switch mcp-service-switch";
        serviceSwitch.setAttribute("data-mcp-service-switch", name);
        serviceSwitch.setAttribute("role", "switch");
        serviceSwitch.setAttribute("aria-label", `Enable ${name}`);
        setMcpSwitch(serviceSwitch, false);
        serviceSwitch.disabled = true;
        const track = document.createElement("span");
        track.className = "chat-toggle-switch-track";
        track.setAttribute("aria-hidden", "true");
        const knob = document.createElement("span");
        knob.className = "chat-toggle-switch-knob";
        track.appendChild(knob);
        serviceSwitch.appendChild(track);
        serviceSwitch.addEventListener("click", () => {
            if (serviceSwitch.disabled) return;
            const enabled = serviceSwitch.getAttribute("aria-checked") !== "true";
            setMcpSwitch(serviceSwitch, enabled);
            savedMcpStates.set(name, enabled);
            applyCustomMcpServiceState(row, true);
        });
        const offlineTooltip = document.createElement("span");
        offlineTooltip.className = "mcp-service-offline-tooltip";
        offlineTooltip.setAttribute("role", "tooltip");
        offlineTooltip.textContent = "Server offline";
        offlineTooltip.hidden = true;
        switchWrap.append(serviceSwitch, offlineTooltip);

        const setupIcon = document.createElement("button");
        setupIcon.type = "button";
        setupIcon.className = "mcp-service-setup-icon";
        setupIcon.setAttribute("aria-label", `Set up ${name}`);
        setupIcon.setAttribute("aria-expanded", "false");
        setupIcon.textContent = "⚙";
        const spinner = document.createElement("span");
        spinner.className = "mcp-service-spinner";
        spinner.setAttribute("aria-label", `Checking ${name}`);
        spinner.setAttribute("role", "status");
        spinner.textContent = "↻";
        const toolList = document.createElement("div");
        toolList.className = "llama-managed-service-tools custom-mcp-service-tools";
        toolList.hidden = true;
        serviceTools.forEach((tool) => {
            toolList.appendChild(createCustomMcpToolRow(name, tool));
        });
        const expandButton = document.createElement("button");
        expandButton.type = "button";
        expandButton.className = "llama-managed-expand custom-mcp-expand";
        expandButton.setAttribute("aria-label", `Show tools for ${name}`);
        expandButton.setAttribute("aria-expanded", "false");
        expandButton.textContent = "▼";
        expandButton.disabled = serviceTools.length === 0;
        if (expandButton.disabled) {
            expandButton.title = "Refresh to discover tools";
        }
        expandButton.addEventListener("click", () => {
            toggleLlamaAccordion(expandButton, toolList);
        });
        controls.append(statusLabel, switchWrap, setupIcon, spinner, expandButton);
        row.append(identity, controls, toolList);
        setupIcon.addEventListener("click", () => {
            toggleMcpToolSetup(name, details, row, setupIcon);
        });
        return row;
    };

    const showSavedDisabledMcpService = (row) => {
        row.classList.remove(
            "mcp-service-row--checking",
            "mcp-service-row--offline",
            "mcp-service-row--online"
        );
        const status = row.querySelector("[data-mcp-service-status]");
        if (status) status.textContent = "Disabled";
        const spinner = row.querySelector(".mcp-service-spinner");
        if (spinner) spinner.hidden = true;
        const offlineTooltip = row.querySelector(
            ".mcp-service-offline-tooltip"
        );
        if (offlineTooltip) offlineTooltip.hidden = true;
        applyCustomMcpServiceState(row, true);
        row.setAttribute("data-mcp-service-online", "unchecked");
    };

    const testMcpSetupAccess = async (
        name,
        source,
        accessKey,
        button,
        result
    ) => {
        const accordion = button.closest(
            "[data-mcp-tool-setup], [data-llama-managed-defaults]"
        );
        if (!accordion || !accessKey) return;
        const initialSettings = source === "llama_service"
            ? (savedLlamaServiceSettings.get(name) || {})
            : (savedMcpToolSettings.get(name) || {});
        let settings;
        try {
            settings = readMcpAccordionSettings(accordion, initialSettings);
        } catch (error) {
            result.textContent = String(error.message || error);
            result.className = "mcp-endpoint-test-result mcp-endpoint-test-result--offline";
            return;
        }
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        result.textContent = "Testing…";
        result.className = "mcp-endpoint-test-result";
        try {
            const response = await api.json(mcpEndpointTestUrl, {
                method: "POST",
                body: {
                    source,
                    service: name,
                    access_key: accessKey,
                    settings,
                },
            });
            const online = Boolean(response && response.online);
            result.textContent = online ? "Online" : "Offline";
            result.className = `mcp-endpoint-test-result mcp-endpoint-test-result--${
                online ? "online" : "offline"
            }`;
            if (source === "llama_service") {
                const service = accordion.closest("[data-llama-managed-service]");
                const status = service?.querySelector(
                    "[data-llama-managed-service-status]"
                );
                if (status) status.textContent = online ? "Online" : "Offline";
                if (service) applyLlamaServiceOnlineState(service, online);
            }
        } catch (error) {
            result.textContent = "Test failed";
            result.className = "mcp-endpoint-test-result mcp-endpoint-test-result--offline";
        } finally {
            button.disabled = false;
            button.setAttribute("aria-busy", "false");
        }
    };

    const createMcpToolField = (
        name,
        key,
        definition,
        savedValues,
        source = "external"
    ) => {
        const field = document.createElement("div");
        field.className = "field-group mcp-tool-field";
        const inputId = `mcp-tool-${name}-${key}`;
        if (String(definition.type || "").toLowerCase() === "button") {
            field.classList.add("mcp-tool-field--button");
            const button = document.createElement("button");
            button.type = "button";
            button.className = "modal-cancel-button mcp-endpoint-test-button";
            button.textContent = definition.name || "Test access";
            button.setAttribute("data-mcp-endpoint-test", key);
            const result = document.createElement("span");
            result.className = "mcp-endpoint-test-result";
            result.setAttribute("role", "status");
            result.setAttribute("aria-live", "polite");
            button.addEventListener("click", () => {
                testMcpSetupAccess(
                    name,
                    source,
                    String(definition.access_key || ""),
                    button,
                    result
                );
            });
            field.append(button, result);
            return field;
        }
        const label = document.createElement("label");
        label.textContent = definition.name || key;
        const hasSavedValue = Object.prototype.hasOwnProperty.call(savedValues, key);
        const hasDefaultValue = Object.prototype.hasOwnProperty.call(definition, "default");
        const initialValue = hasSavedValue
            ? savedValues[key]
            : (hasDefaultValue ? definition.default : undefined);
        const fieldType = String(definition.type || "").toLowerCase();
        if (
            definition.type === "list"
            && definition.multiple === true
            && Array.isArray(definition.values)
        ) {
            field.classList.add("mcp-tool-field--multiple");
            label.id = `${inputId}-label`;
            const selectedValues = new Set(
                (Array.isArray(initialValue) ? initialValue : [initialValue])
                    .filter((value) => value !== undefined && value !== null && value !== "")
                    .map(String)
            );
            const options = document.createElement("div");
            options.id = inputId;
            options.className = "mcp-tool-multi-list";
            options.setAttribute("role", "group");
            options.setAttribute("aria-labelledby", label.id);
            options.setAttribute("data-mcp-multiple-setting", key);
            definition.values.forEach((value, index) => {
                const structured = value && typeof value === "object";
                const optionValue = String(
                    structured ? (value.value ?? "") : value
                );
                const optionLabel = String(
                    structured ? (value.label ?? value.value ?? "") : value
                );
                const option = document.createElement("label");
                option.className = "mcp-tool-multi-option";
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.value = optionValue;
                checkbox.id = `${inputId}-${index}`;
                checkbox.checked = selectedValues.has(optionValue);
                const text = document.createElement("span");
                text.textContent = optionLabel;
                option.append(checkbox, text);
                options.appendChild(option);
            });
            field.append(label, options);
            return field;
        }
        label.setAttribute("for", inputId);
        let input;
        if (fieldType === "list" && Array.isArray(definition.values)) {
            input = document.createElement("select");
            definition.values.forEach((value) => {
                const option = document.createElement("option");
                const structured = value && typeof value === "object";
                option.value = String(structured ? (value.value ?? "") : value);
                option.textContent = String(
                    structured ? (value.label ?? value.value ?? "") : value
                );
                input.appendChild(option);
            });
        } else {
            input = document.createElement("input");
            input.type = definition.type === "integer"
                ? "number"
                : (definition.type === "password" ? "password" : "text");
            if (fieldType === "boolean") input.type = "checkbox";
            if (fieldType === "integer") input.step = "1";
            if (fieldType === "boolean") {
                field.classList.add("mcp-tool-field--boolean");
                input.setAttribute("role", "switch");
                input.checked = initialValue === true
                    || String(initialValue).toLowerCase() === "true";
            }
        }
        input.id = inputId;
        input.setAttribute("data-mcp-tool-setting", key);
        if (
            fieldType !== "boolean"
            && initialValue !== undefined
            && initialValue !== null
        ) {
            input.value = String(initialValue);
        }
        if (
            definition.type === "password"
            && savedMcpSecretFields.has(`${source}::${name}::${key}`)
        ) input.placeholder = "Saved password";
        input.required = definition.required === true;
        if (input instanceof HTMLSelectElement) {
            const selectShell = document.createElement("div");
            selectShell.className = "select-shell mcp-tool-select-shell";
            selectShell.appendChild(input);
            field.append(label, selectShell);
        } else {
            field.append(label, input);
        }
        return field;
    };

    const createMcpConnectionField = (name, key, labelText, type, value) => {
        const field = document.createElement("div");
        field.className = `field-group mcp-connection-field mcp-connection-field--${key}`;
        const inputId = `mcp-connection-${name}-${key}`;
        const label = document.createElement("label");
        label.setAttribute("for", inputId);
        label.textContent = labelText;
        const input = document.createElement("input");
        input.id = inputId;
        input.type = type;
        input.setAttribute("data-mcp-connection-setting", key);
        if (type === "number") {
            input.min = "1";
            input.step = "1";
            if (key === "timeout_ms") {
                input.value = String(mcpDefaultTimeoutMs);
            }
        }
        if (value !== undefined && value !== null) input.value = String(value);
        field.append(label, input);
        return field;
    };

    const renderMcpToolSetup = (name, details, accordion, definitions) => {
        const savedValues = savedMcpToolSettings.get(name) || {};
        accordion.replaceChildren();
        const connectionHeading = document.createElement("div");
        connectionHeading.className = "mcp-tool-setup-heading";
        const connectionTitle = document.createElement("strong");
        connectionTitle.textContent = "Connection settings";
        const connectionHint = document.createElement("span");
        connectionHint.textContent = "Private server launch configuration";
        connectionHeading.append(connectionTitle, connectionHint);

        const connectionGrid = document.createElement("div");
        connectionGrid.className = "mcp-connection-grid";
        const savedCommand = savedValues.command !== undefined
            ? savedValues.command
            : details.command;
        const savedArgs = savedValues.args !== undefined
            ? savedValues.args
            : (Array.isArray(details.args) ? details.args : []);
        const savedTimeout = savedValues.timeout_ms !== undefined
            ? savedValues.timeout_ms
            : details.timeout_ms;
        connectionGrid.append(
            createMcpConnectionField(
                name,
                "command",
                "Command",
                "text",
                savedCommand
            ),
            createMcpConnectionField(
                name,
                "args",
                "Args (JSON array)",
                "text",
                JSON.stringify(Array.isArray(savedArgs) ? savedArgs : [])
            ),
            createMcpConnectionField(
                name,
                "timeout_ms",
                "Timeout (ms)",
                "number",
                savedTimeout
            )
        );

        const separator = document.createElement("div");
        separator.className = "mcp-tool-setup-separator";

        accordion.append(connectionHeading, connectionGrid);
        const setupEntries = Object.entries(definitions).filter(
            ([, definition]) => definition && typeof definition === "object"
        );
        if (!setupEntries.length) return;

        const heading = document.createElement("div");
        heading.className = "mcp-tool-setup-heading";
        const title = document.createElement("strong");
        title.textContent = `${name} setup`;
        const hint = document.createElement("span");
        hint.textContent = "Service-specific settings";
        heading.append(title, hint);

        const grid = document.createElement("div");
        grid.className = "mcp-tool-setup-grid";
        setupEntries.forEach(([key, definition]) => {
            if (!definition || typeof definition !== "object") return;
            grid.appendChild(createMcpToolField(
                name,
                key,
                definition,
                savedValues,
                "external"
            ));
        });

        accordion.append(separator, heading, grid);
    };

    const loadMcpSetupDefinitions = async (name) => {
        if (mcpSetupDefinitions.has(name)) {
            return mcpSetupDefinitions.get(name);
        }
        let definitions = {};
        let cacheDefinitions = false;
        try {
            const setupUrl = toolSetupUrlTemplate.replace(
                "__SERVICE__",
                encodeURIComponent(String(name).trim().toLowerCase())
            );
            const payload = await api.request(setupUrl);
            if (payload && typeof payload === "object" && !Array.isArray(payload)) {
                definitions = payload;
                cacheDefinitions = true;
            }
        } catch (error) {
            if (name !== "default") {
                definitions = await loadMcpSetupDefinitions("default");
            } else {
            }
        }
        if (cacheDefinitions) mcpSetupDefinitions.set(name, definitions);
        return definitions;
    };

    const toggleMcpToolSetup = async (name, details, row, setupButton) => {
        let accordion = row.querySelector("[data-mcp-tool-setup]");
        if (accordion) {
            const willOpen = accordion.hidden;
            accordion.hidden = !willOpen;
            setupButton.setAttribute("aria-expanded", willOpen ? "true" : "false");
            return;
        }

        accordion = document.createElement("div");
        accordion.className = "mcp-tool-setup";
        accordion.setAttribute("data-mcp-tool-setup", name);
        const loading = document.createElement("p");
        loading.className = "mcp-tool-setup-loading";
        loading.textContent = "Reading tool setup…";
        accordion.appendChild(loading);
        row.appendChild(accordion);
        setupButton.setAttribute("aria-expanded", "true");
        const definitions = await loadMcpSetupDefinitions(name);
        renderMcpToolSetup(name, details, accordion, definitions);
    };

    const closeMcpSettings = () => {
        mcpSettingsSequence += 1;
        if (mcpSettingsModal) mcpSettingsModal.hidden = true;
    };

    const setMcpSaveBusy = (busy) => {
        if (!mcpSettingsSaveBtn) return;
        const idleIcon = mcpSettingsSaveBtn.querySelector(".mcp-save-idle-icon");
        const spinner = mcpSettingsSaveBtn.querySelector(".mcp-save-spinner");
        const label = mcpSettingsSaveBtn.querySelector("[data-mcp-save-label]");
        if (idleIcon) idleIcon.hidden = busy;
        if (spinner) spinner.hidden = !busy;
        if (label) label.textContent = busy ? "Saving…" : "Save";
        mcpSettingsSaveBtn.classList.toggle("mcp-save-button--busy", busy);
        mcpSettingsSaveBtn.setAttribute("aria-busy", busy ? "true" : "false");
        if (busy) mcpSettingsSaveBtn.disabled = true;
    };

    const setMcpRefreshBusy = (busy) => {
        if (!mcpToolsRefreshBtn) return;
        const idleIcon = mcpToolsRefreshBtn.querySelector(".mcp-refresh-idle-icon");
        const spinner = mcpToolsRefreshBtn.querySelector(".mcp-refresh-spinner");
        const label = mcpToolsRefreshBtn.querySelector("[data-mcp-refresh-label]");
        if (idleIcon) idleIcon.hidden = busy;
        if (spinner) spinner.hidden = !busy;
        if (label) label.textContent = busy ? "Refreshing…" : "Refresh";
        mcpToolsRefreshBtn.setAttribute("aria-busy", busy ? "true" : "false");
        mcpToolsRefreshBtn.disabled = busy;
    };

    const setMcpStatusCheckBusy = (busy) => {
        if (!mcpStatusCheckBtn) return;
        const idleIcon = mcpStatusCheckBtn.querySelector(
            ".mcp-status-check-idle-icon"
        );
        const spinner = mcpStatusCheckBtn.querySelector(
            ".mcp-status-check-spinner"
        );
        const label = mcpStatusCheckBtn.querySelector(
            "[data-mcp-status-check-label]"
        );
        if (idleIcon) idleIcon.hidden = busy;
        if (spinner) spinner.hidden = !busy;
        if (label) label.textContent = busy ? "Checking…" : "Status check";
        mcpStatusCheckBtn.setAttribute("aria-busy", busy ? "true" : "false");
        mcpStatusCheckBtn.disabled = busy;
    };

    const checkMcpService = async (name, row, requestSequence) => {
        const serviceSwitch = row.querySelector("[data-mcp-service-switch]");
        const statusLabel = row.querySelector("[data-mcp-service-status]");
        const spinner = row.querySelector(".mcp-service-spinner");
        const offlineTooltip = row.querySelector(".mcp-service-offline-tooltip");
        try {
            const definitions = await loadMcpSetupDefinitions(name);
            const endpointDefinition = definitions.endpoint;
            const savedSettings = savedMcpToolSettings.get(name) || {};
            if (
                endpointDefinition
                && typeof endpointDefinition === "object"
                && savedSettings.endpoint === undefined
                && Object.prototype.hasOwnProperty.call(endpointDefinition, "default")
            ) {
                savedSettings.endpoint = endpointDefinition.default;
                savedMcpToolSettings.set(name, savedSettings);
            }
            const startDefinition = definitions.dependency_start_command;
            if (
                startDefinition
                && typeof startDefinition === "object"
                && savedSettings.dependency_start_command === undefined
                && Object.prototype.hasOwnProperty.call(startDefinition, "default")
            ) {
                savedSettings.dependency_start_command = startDefinition.default;
                savedMcpToolSettings.set(name, savedSettings);
            }
            const query = new URLSearchParams({name});
            if (savedSettings.endpoint) {
                query.set("endpoint", String(savedSettings.endpoint));
            }
            if (savedSettings.timeout_ms) {
                query.set("timeout_ms", String(savedSettings.timeout_ms));
            }
            const status = await api.request(
                `/chat/mcp_status?${query.toString()}`
            );
            if (requestSequence !== mcpSettingsSequence) return;
            const online = Boolean(status && status.online);
            row.classList.toggle("mcp-service-row--offline", !online);
            row.classList.toggle("mcp-service-row--online", online);
            if (statusLabel) statusLabel.textContent = online ? "Online" : "Offline";
            if (offlineTooltip) offlineTooltip.hidden = online;
            applyCustomMcpServiceState(row, online);
        } catch (error) {
            if (requestSequence !== mcpSettingsSequence) return;
            row.classList.add("mcp-service-row--offline");
            if (statusLabel) statusLabel.textContent = "Offline";
            if (offlineTooltip) offlineTooltip.hidden = false;
            applyCustomMcpServiceState(row, false);
        } finally {
            if (requestSequence === mcpSettingsSequence) {
                row.classList.remove("mcp-service-row--checking");
                if (spinner) spinner.hidden = true;
            }
        }
    };

    const createMcpEmptyField = (
        key,
        labelText,
        type = "text",
        required = false
    ) => {
        const field = document.createElement("div");
        field.className = `field-group mcp-empty-field mcp-empty-field--${key}`;
        const inputId = `mcp-empty-${key}`;
        const label = document.createElement("label");
        label.setAttribute("for", inputId);
        label.textContent = labelText;
        const input = document.createElement("input");
        input.id = inputId;
        input.type = type;
        input.required = required;
        input.setAttribute("data-mcp-custom-setting", key);
        if (key === "name") {
            input.pattern = "[A-Za-z0-9_.-]+";
            input.title = "Use letters, numbers, dots, underscores, or hyphens.";
        }
        if (type === "number") {
            input.min = "1";
            input.step = "1";
        }
        field.append(label, input);
        return field;
    };

    const llamaToolDefinition = (tool) => {
        const definition = tool && tool.definition;
        return definition && definition.function && typeof definition.function === "object"
            ? definition.function
            : {};
    };

    const llamaToolName = (tool) => {
        const definition = llamaToolDefinition(tool);
        return String((tool && tool.tool) || definition.name || "").trim();
    };

    const llamaToolDisplayName = (serviceName, toolName) => {
        const prefix = `${serviceName}_`;
        return toolName.startsWith(prefix) && toolName.length > prefix.length
            ? toolName.slice(prefix.length)
            : toolName;
    };

    const llamaToolServiceName = (tool) => {
        const definition = llamaToolDefinition(tool);
        const explicitName = [
            tool && tool.mcp_server,
            tool && tool.mcp_service,
            tool && tool.server,
            tool && tool.service,
            definition.mcp_server,
            definition.mcp_service,
        ].find((value) => typeof value === "string" && value.trim());
        if (explicitName) return explicitName.trim();
        const toolName = llamaToolName(tool);
        const separator = toolName.indexOf("_");
        return separator > 0 ? toolName.slice(0, separator) : toolName;
    };

    const llamaServiceSetupUrl = (serviceName) => toolSetupUrlTemplate.replace(
        "__SERVICE__",
        encodeURIComponent(serviceName)
    );

    const groupLlamaManagedTools = (entries) => {
        const groups = new Map();
        entries.forEach((entry) => {
            const serviceName = llamaToolServiceName(entry.tool);
            if (!groups.has(serviceName)) groups.set(serviceName, []);
            groups.get(serviceName).push(entry);
        });
        return groups;
    };

    const persistKnownLlamaTools = () => {
        try {
            window.localStorage.setItem(
                knownLlamaToolsStorageKey,
                JSON.stringify(Array.from(knownLlamaTools.values()))
            );
        } catch (error) {
        }
    };

    const toggleLlamaAccordion = (button, content) => {
        const willOpen = content.hidden;
        content.hidden = !willOpen;
        button.setAttribute("aria-expanded", willOpen ? "true" : "false");
    };

    const llamaServiceEndpoint = (serviceName, definitions) => {
        const saved = savedLlamaServiceSettings.get(serviceName) || {};
        const endpointDefinition = definitions && definitions.endpoint;
        return String(
            saved.endpoint
            || (endpointDefinition && endpointDefinition.default)
            || ""
        ).trim();
    };

    const mcpEndpointTestDefinition = (definitions) => {
        const testDefinition = definitions && definitions.test;
        if (
            !testDefinition
            || typeof testDefinition !== "object"
            || String(testDefinition.type || "").toLowerCase() !== "button"
        ) return null;
        const accessKey = String(testDefinition.access_key || "").trim();
        return accessKey && definitions[accessKey] ? testDefinition : null;
    };

    const checkLlamaManagedService = async (serviceName, definitions) => {
        const testDefinition = mcpEndpointTestDefinition(definitions);
        if (!testDefinition) return {online: true, status_code: null};
        const settings = {
            ...(savedLlamaServiceSettings.get(serviceName) || {}),
            [testDefinition.access_key]: llamaServiceEndpoint(
                serviceName,
                definitions
            ),
            timeout_ms: 3000,
        };
        return api.json(mcpEndpointTestUrl, {
            method: "POST",
            body: {
                source: "llama_service",
                service: serviceName,
                access_key: testDefinition.access_key,
                settings,
            },
        });
    };

    const applyLlamaServiceOnlineState = (service, online) => {
        service.classList.toggle("llama-managed-service--offline", !online);
        service.setAttribute("data-llama-service-online", online ? "true" : "false");
        const serviceSwitch = service.querySelector(
            "[data-llama-managed-service-switch]"
        );
        const serviceEnabled = Boolean(savedLlamaServiceStates.get(
            service.getAttribute("data-llama-managed-service")
        ));
        if (serviceSwitch) {
            serviceSwitch.disabled = !online;
            setMcpSwitch(serviceSwitch, online && serviceEnabled);
        }
        service.querySelectorAll("[data-llama-managed-tool-switch]").forEach(
            (toolSwitch) => {
                const row = toolSwitch.closest(".llama-managed-tool-row");
                const removed = row?.classList.contains(
                    "llama-managed-tool-row--removed"
                );
                const available = online && !removed;
                toolSwitch.setAttribute(
                    "data-llama-tool-available",
                    available ? "true" : "false"
                );
                toolSwitch.disabled = !available || !serviceEnabled;
                const toolName = toolSwitch.getAttribute(
                    "data-llama-managed-tool-switch"
                );
                setMcpSwitch(
                    toolSwitch,
                    available && Boolean(savedLlamaToolStates.get(toolName))
                );
            }
        );
    };

    const updateLlamaServiceAvailability = async (
        serviceName,
        service,
        definitions,
        providerOnline,
        servicePresent,
        providerName
    ) => {
        const status = service.querySelector("[data-llama-managed-service-status]");
        let online = false;
        if (!providerOnline) {
            status.textContent = `${providerName} offline`;
        } else if (!servicePresent) {
            status.textContent = "Service removed";
        } else {
            status.textContent = "Checking API…";
            try {
                const result = await checkLlamaManagedService(serviceName, definitions);
                online = Boolean(result && result.online);
                status.textContent = online ? "Online" : "Offline";
            } catch (error) {
                status.textContent = "Offline";
            }
        }
        applyLlamaServiceOnlineState(service, online);
        return online;
    };

    const renderLlamaServiceDefaults = (
        serviceName,
        accordion,
        definitions
    ) => {
        const supportedDefinitions = Object.entries(definitions || {}).filter(
            ([, fieldDefinition]) => fieldDefinition && typeof fieldDefinition === "object"
        );
        const savedValues = savedLlamaServiceSettings.get(serviceName) || {};
        accordion.replaceChildren();

        const heading = document.createElement("div");
        heading.className = "llama-managed-defaults-heading";
        const title = document.createElement("strong");
        title.textContent = `${serviceName} defaults`;
        const managedBadge = document.createElement("span");
        const providerName = accordion.closest("[data-mcp-provider]")
            ?.getAttribute("data-mcp-provider") || "provider";
        managedBadge.textContent = `Managed by ${providerName}`;
        heading.append(title, managedBadge);

        const hint = document.createElement("p");
        hint.className = "field-hint llama-managed-defaults-hint";
        hint.textContent = supportedDefinitions.length
            ? "Shared defaults are used only by tools that support each argument. Model-provided values take priority."
            : "No configurable defaults are defined for this MCP service.";

        const grid = document.createElement("div");
        grid.className = "mcp-tool-setup-grid llama-managed-defaults-grid";
        supportedDefinitions.forEach(([key, fieldDefinition]) => {
            grid.appendChild(createMcpToolField(
                serviceName,
                key,
                fieldDefinition,
                savedValues,
                "llama_service"
            ));
        });

        accordion.append(heading, hint, grid);
    };

    const toggleLlamaServiceDefaults = (
        serviceName,
        service,
        setupButton,
        definitions
    ) => {
        let accordion = service.querySelector("[data-llama-managed-defaults]");
        if (accordion) {
            toggleLlamaAccordion(setupButton, accordion);
            return;
        }
        accordion = document.createElement("div");
        accordion.className = "llama-managed-defaults";
        accordion.setAttribute("data-llama-managed-defaults", serviceName);
        const toolList = service.querySelector(".llama-managed-service-tools");
        service.insertBefore(accordion, toolList);
        setupButton.setAttribute("aria-expanded", "true");
        renderLlamaServiceDefaults(
            serviceName,
            accordion,
            definitions
        );
    };

    const createLlamaManagedToolRow = (serviceName, entry, providerOnline) => {
        const tool = entry.tool;
        const removed = Boolean(entry.removed);
        const toolName = llamaToolName(tool);
        const definition = llamaToolDefinition(tool);
        const row = document.createElement("div");
        row.className = "llama-managed-tool-row";
        row.classList.toggle("llama-managed-tool-row--removed", removed);

        const identity = document.createElement("div");
        identity.className = "llama-managed-tool-identity";
        const name = createMcpName(
            toolName,
            llamaToolDisplayName(serviceName, toolName)
        );
        const description = document.createElement("span");
        description.textContent = removed
            ? "This previously discovered tool is no longer available."
            : definition.description || "No description available.";
        identity.append(name, description);

        const toolSwitch = document.createElement("button");
        toolSwitch.type = "button";
        toolSwitch.className = "chat-toggle-switch llama-managed-tool-switch";
        toolSwitch.setAttribute("data-llama-managed-tool-switch", toolName);
        toolSwitch.setAttribute("role", "switch");
        toolSwitch.setAttribute("aria-label", `Enable ${toolName}`);
        toolSwitch.disabled = removed || !providerOnline;
        setMcpSwitch(
            toolSwitch,
            !toolSwitch.disabled && Boolean(savedLlamaToolStates.get(toolName))
        );
        const track = document.createElement("span");
        track.className = "chat-toggle-switch-track";
        track.setAttribute("aria-hidden", "true");
        const knob = document.createElement("span");
        knob.className = "chat-toggle-switch-knob";
        track.appendChild(knob);
        toolSwitch.appendChild(track);
        toolSwitch.addEventListener("click", () => {
            const enabled = toolSwitch.getAttribute("aria-checked") !== "true";
            setMcpSwitch(
                toolSwitch,
                enabled
            );
            savedLlamaToolStates.set(toolName, enabled);
        });
        row.append(identity, toolSwitch);
        return row;
    };

    const createLlamaManagedService = async (
        serviceName,
        entries,
        providerOnline,
        providerName,
        checkAvailability
    ) => {
        const servicePresent = entries.some((entry) => !entry.removed);
        const service = document.createElement("section");
        service.className = "llama-managed-service";
        service.setAttribute("data-llama-managed-service", serviceName);
        service.setAttribute("data-llama-provider-online", providerOnline ? "true" : "false");
        service.setAttribute("data-llama-service-present", servicePresent ? "true" : "false");
        service.setAttribute("data-mcp-provider", providerName);

        const header = document.createElement("div");
        header.className = "llama-managed-service-heading";
        const identity = document.createElement("div");
        const name = createMcpName(serviceName);
        const sourceBadge = document.createElement("span");
        sourceBadge.className = "mcp-source-badge mcp-source-badge--llama";
        sourceBadge.textContent = providerName;
        sourceBadge.title = `Tools supplied by the active ${providerName} provider`;
        const count = document.createElement("span");
        const activeCount = entries.filter((entry) => !entry.removed).length;
        const removedCount = entries.length - activeCount;
        count.textContent = `${activeCount} ${activeCount === 1 ? "tool" : "tools"}`;
        if (removedCount) count.textContent += ` · ${removedCount} removed`;
        identity.append(name, sourceBadge, count);

        const controls = document.createElement("div");
        controls.className = "llama-managed-service-controls";
        const status = document.createElement("span");
        status.className = "llama-managed-service-status";
        status.setAttribute("data-llama-managed-service-status", "");
        status.textContent = checkAvailability ? "Checking API…" : "Disabled";
        controls.appendChild(status);

        const serviceSwitch = document.createElement("button");
        serviceSwitch.type = "button";
        serviceSwitch.className = "chat-toggle-switch llama-managed-service-switch";
        serviceSwitch.setAttribute("data-llama-managed-service-switch", serviceName);
        serviceSwitch.setAttribute("role", "switch");
        serviceSwitch.setAttribute("aria-label", `Enable all ${serviceName} tools`);
        setMcpSwitch(
            serviceSwitch,
            Boolean(savedLlamaServiceStates.get(serviceName))
        );
        const serviceTrack = document.createElement("span");
        serviceTrack.className = "chat-toggle-switch-track";
        serviceTrack.setAttribute("aria-hidden", "true");
        const serviceKnob = document.createElement("span");
        serviceKnob.className = "chat-toggle-switch-knob";
        serviceTrack.appendChild(serviceKnob);
        serviceSwitch.appendChild(serviceTrack);
        serviceSwitch.addEventListener("click", () => {
            if (serviceSwitch.disabled) return;
            const enabled = serviceSwitch.getAttribute("aria-checked") !== "true";
            setMcpSwitch(serviceSwitch, enabled);
            savedLlamaServiceStates.set(serviceName, enabled);
            service.querySelectorAll("[data-llama-managed-tool-switch]").forEach(
                (toolSwitch) => {
                    const available = toolSwitch.getAttribute(
                        "data-llama-tool-available"
                    ) === "true";
                    toolSwitch.disabled = !available || !enabled;
                }
            );
        });
        controls.appendChild(serviceSwitch);

        let definitions = {};
        try {
            definitions = await api.request(llamaServiceSetupUrl(serviceName));
            const savedSettings = savedLlamaServiceSettings.get(serviceName) || {};
            Object.entries(definitions).forEach(([key, definition]) => {
                if (
                    definition
                    && typeof definition === "object"
                    && Object.prototype.hasOwnProperty.call(definition, "default")
                    && !Object.prototype.hasOwnProperty.call(savedSettings, key)
                ) {
                    savedSettings[key] = definition.default;
                }
            });
            savedLlamaServiceSettings.set(serviceName, savedSettings);
            const setupButton = document.createElement("button");
            setupButton.type = "button";
            setupButton.className = "mcp-service-setup-icon llama-managed-setup-icon";
            setupButton.setAttribute("aria-label", `Set shared defaults for ${serviceName}`);
            setupButton.setAttribute("aria-expanded", "false");
            setupButton.title = `Configure ${serviceName}`;
            setupButton.textContent = "⚙";
            setupButton.addEventListener("click", () => {
                toggleLlamaServiceDefaults(
                    serviceName,
                    service,
                    setupButton,
                    definitions
                );
            });
            controls.appendChild(setupButton);
        } catch (error) {
        }

        const toolList = document.createElement("div");
        toolList.className = "llama-managed-service-tools";
        toolList.hidden = true;
        entries.forEach((entry) => {
            toolList.appendChild(createLlamaManagedToolRow(
                serviceName,
                entry,
                providerOnline
            ));
        });
        const expandButton = document.createElement("button");
        expandButton.type = "button";
        expandButton.className = "llama-managed-expand";
        expandButton.setAttribute("aria-label", `Show tools for ${serviceName}`);
        expandButton.setAttribute("aria-expanded", "false");
        expandButton.textContent = "▼";
        expandButton.addEventListener("click", () => {
            toggleLlamaAccordion(expandButton, toolList);
        });
        controls.appendChild(expandButton);
        header.append(identity, controls);
        service.append(header, toolList);
        if (checkAvailability) {
            await updateLlamaServiceAvailability(
                serviceName,
                service,
                definitions,
                providerOnline,
                servicePresent,
                providerName
            );
        } else {
            service.setAttribute("data-llama-service-online", "unchecked");
            serviceSwitch.disabled = !servicePresent;
            setMcpSwitch(serviceSwitch, false);
            service.querySelectorAll("[data-llama-managed-tool-switch]").forEach(
                (toolSwitch) => {
                    const removed = toolSwitch.closest(".llama-managed-tool-row")
                        ?.classList.contains("llama-managed-tool-row--removed");
                    toolSwitch.setAttribute(
                        "data-llama-tool-available",
                        removed ? "false" : "true"
                    );
                    toolSwitch.disabled = true;
                }
            );
        }
        return service;
    };

    const renderLlamaManagedTools = async (
        requestSequence,
        target,
        providerGroup
    ) => {
        const provider = "llama.cpp";

        const loading = document.createElement("p");
        loading.className = "mcp-settings-loading llama-managed-loading";
        loading.textContent = `Checking ${provider} managed services…`;
        target.appendChild(loading);

        try {
            const payload = await api.request(llamaManagedToolsUrl);
            if (requestSequence !== mcpSettingsSequence) return 0;
            const providerOnline = Boolean(payload && payload.online);
            const tools = Array.isArray(payload && payload.tools)
                ? payload.tools.filter(
                    (tool) => tool && tool.type === "mcp" && llamaToolName(tool)
                )
                : [];
            providerGroup?.setStatus(
                providerOnline && tools.length ? "" : "Offline",
                "offline"
            );
            const currentNames = new Set(tools.map(llamaToolName));
            tools.forEach((tool) => knownLlamaTools.set(llamaToolName(tool), tool));
            if (providerOnline) persistKnownLlamaTools();
            const entries = tools.map((tool) => ({tool, removed: false}));
            knownLlamaTools.forEach((tool, toolName) => {
                if (providerOnline && !currentNames.has(toolName)) {
                    entries.push({tool, removed: true});
                } else if (!providerOnline && !currentNames.has(toolName)) {
                    entries.push({tool, removed: false});
                }
            });
            const groups = groupLlamaManagedTools(entries);
            if (!groups.size) {
                const notice = document.createElement("div");
                notice.className = "llama-managed-status-row";
                const title = document.createElement("strong");
                title.textContent = `${provider} managed services`;
                const status = document.createElement("span");
                status.textContent = !payload.configured
                    ? "Not configured"
                    : providerOnline ? "No tools" : "Server offline";
                notice.append(title, status);
                loading.replaceWith(notice);
                return 0;
            }
            const services = await Promise.all(
                Array.from(groups, ([serviceName, serviceEntries]) => (
                    createLlamaManagedService(
                        serviceName,
                        serviceEntries,
                        providerOnline,
                        provider,
                        Boolean(savedLlamaServiceStates.get(serviceName))
                    )
                ))
            );
            if (requestSequence !== mcpSettingsSequence) return 0;
            loading.replaceWith(...services);
            return providerOnline ? tools.length : 0;
        } catch (error) {
            if (requestSequence !== mcpSettingsSequence) return 0;
            providerGroup?.setStatus("Offline", "offline");
            const notice = document.createElement("div");
            notice.className = "llama-managed-status-row";
            const title = document.createElement("strong");
            title.textContent = `${provider} managed services`;
            const status = document.createElement("span");
            status.textContent = "Check failed";
            notice.append(title, status);
            loading.replaceWith(notice);
            return 0;
        }
    };

    const renderMcpImportPanel = (config, requestSequence, target) => {
        if (!config || !config.opencode_import_available) return;
        const importPanel = document.createElement("section");
        importPanel.className = "mcp-import-panel";
        const importCopy = document.createElement("div");
        const importTitle = document.createElement("strong");
        importTitle.textContent = "OpenCode MCP settings found";
        const importHint = document.createElement("span");
        const names = Array.isArray(config.opencode_server_names)
            ? config.opencode_server_names.join(", ")
            : "";
        importHint.textContent = names
            ? `Available: ${names}`
            : "Import the available local MCP servers.";
        importCopy.append(importTitle, importHint);
        const importButton = document.createElement("button");
        importButton.type = "button";
        importButton.className = "modal-save-button mcp-import-button";
        importButton.textContent = "Import from OpenCode";
        importButton.addEventListener("click", async () => {
            importButton.disabled = true;
            try {
                await api.json(mcpImportUrl, {method: "POST"});
                if (requestSequence === mcpSettingsSequence) {
                    await openMcpSettings();
                }
            } catch (error) {
                importHint.textContent = String(error);
                importPanel.classList.add("mcp-import-panel--error");
                importButton.disabled = false;
            }
        });
        importPanel.append(importCopy, importButton);
        target.appendChild(importPanel);
    };

    const renderMcpCustomForm = (definitions, requestSequence, target) => {
        const form = document.createElement("section");
        form.className = "mcp-custom-server";
        const heading = document.createElement("div");
        heading.className = "mcp-custom-server-heading";
        const title = document.createElement("strong");
        title.textContent = "Add new custom MCP service";
        const hint = document.createElement("span");
        hint.textContent = "Saved privately to services/custom_mcp.json.";
        heading.append(title, hint);
        const grid = document.createElement("div");
        grid.className = "mcp-custom-server-grid";
        grid.append(
            createMcpEmptyField("name", "Name", "text", true),
            createMcpEmptyField("timeout_ms", "Timeout (ms)", "number"),
            createMcpEmptyField("command", "Command", "text", true),
            createMcpEmptyField("args", "Args (JSON array)", "text", true)
        );

        const setup = document.createElement("div");
        setup.className = "mcp-custom-tool-setup";
        setup.setAttribute("data-mcp-custom-tool-setup", "default");
        const setupHeading = document.createElement("div");
        setupHeading.className = "mcp-tool-setup-heading";
        const setupTitle = document.createElement("strong");
        setupTitle.textContent = "Default setup";
        const setupHint = document.createElement("span");
        setupHint.textContent = "Service-specific settings";
        setupHeading.append(setupTitle, setupHint);
        const setupGrid = document.createElement("div");
        setupGrid.className = "mcp-tool-setup-grid";
        setup.append(setupHeading, setupGrid);

        let setupRequestSequence = 0;
        const renderCustomSetup = (
            schemaName,
            displayName,
            setupDefinitions,
            savedValues = {}
        ) => {
            setup.setAttribute("data-mcp-custom-tool-setup", schemaName);
            setupTitle.textContent = schemaName === "default"
                ? "Default setup"
                : `${displayName} setup`;
            setupGrid.replaceChildren();
            Object.entries(setupDefinitions || {}).forEach(
                ([key, definition]) => {
                    if (!definition || typeof definition !== "object") return;
                    const field = createMcpToolField(
                        schemaName,
                        key,
                        definition,
                        savedValues,
                        "external"
                    );
                    const testButton = field.querySelector(
                        "[data-mcp-endpoint-test]"
                    );
                    if (testButton) {
                        testButton.disabled = true;
                        testButton.title = (
                            "Save the service before testing access."
                        );
                    }
                    setupGrid.appendChild(field);
                }
            );
        };
        renderCustomSetup("default", "default", definitions);

        const refreshCustomSetup = async () => {
            const nameInput = form.querySelector(
                '[data-mcp-custom-setting="name"]'
            );
            const displayName = nameInput?.value?.trim() || "";
            const schemaName = displayName.toLowerCase() || "default";
            if (
                setup.getAttribute("data-mcp-custom-tool-setup")
                === schemaName
            ) return;

            const savedValues = readMcpAccordionSettings(setup, {});
            const currentSequence = ++setupRequestSequence;
            setupHint.textContent = "Reading service-specific settings…";
            const setupDefinitions = await loadMcpSetupDefinitions(schemaName);
            if (currentSequence !== setupRequestSequence) return;
            const usesDefault = schemaName !== "default"
                && setupDefinitions === definitions;
            renderCustomSetup(
                schemaName,
                usesDefault ? "default" : displayName,
                setupDefinitions,
                savedValues
            );
            setupTitle.textContent = usesDefault
                ? "Default setup"
                : `${displayName} setup`;
            setupHint.textContent = "Service-specific settings";
        };
        form.refreshCustomSetup = refreshCustomSetup;
        grid.querySelector('[data-mcp-custom-setting="name"]')
            ?.addEventListener("change", () => {
                refreshCustomSetup().catch((error) => {
                    setupHint.textContent = `Could not read setup: ${error}`;
                });
            });

        const addButton = document.createElement("button");
        addButton.type = "button";
        addButton.className = "modal-save-button mcp-add-tool-button";
        addButton.textContent = "Add tool";
        addButton.addEventListener("click", async () => {
            addButton.disabled = true;
            addButton.textContent = "Checking…";
            try {
                await refreshCustomSetup();
                const saved = await saveFirstCustomMcpService(form, true);
                if (!saved) return;
                if (requestSequence !== mcpSettingsSequence) return;
                savedMcpStates.set(saved.name, false);
                savedMcpToolSettings.set(saved.name, saved.settings);
                const row = createMcpServiceRow(saved.name, saved.server);
                row.classList.remove(
                    "mcp-service-row--checking",
                    "mcp-service-row--offline"
                );
                row.classList.add("mcp-service-row--online");
                const status = row.querySelector("[data-mcp-service-status]");
                if (status) status.textContent = "Online";
                const spinner = row.querySelector(".mcp-service-spinner");
                if (spinner) spinner.hidden = true;
                const offlineTooltip = row.querySelector(
                    ".mcp-service-offline-tooltip"
                );
                if (offlineTooltip) offlineTooltip.hidden = true;
                applyCustomMcpServiceState(row, true);
                form.before(row);
                form.remove();
                renderMcpCustomForm(definitions, requestSequence, target);
            } catch (error) {
                window.alert(String(error));
            } finally {
                if (addButton.isConnected) {
                    addButton.disabled = false;
                    addButton.textContent = "Add tool";
                }
            }
        });
        form.append(heading, grid, setup, addButton);
        target.appendChild(form);
    };

    const openMcpSettings = async () => {
        if (!mcpSettingsModal || !mcpServiceList) return;
        const requestSequence = ++mcpSettingsSequence;
        mcpSettingsModal.hidden = false;
        mcpServiceList.replaceChildren();
        setMcpSaveBusy(false);
        setMcpRefreshBusy(false);
        setMcpStatusCheckBusy(false);
        if (mcpSettingsSaveBtn) mcpSettingsSaveBtn.disabled = true;
        if (mcpStatusCheckBtn) mcpStatusCheckBtn.disabled = true;
        const loading = document.createElement("p");
        loading.className = "mcp-settings-loading";
        loading.textContent = "Reading MCP services…";
        mcpServiceList.appendChild(loading);
        try {
            const [config, persistedSettings] = await Promise.all([
                api.request(mcpConfigUrl),
                api.request(mcpSettingsUrl),
                loadMcpToolHelp(),
            ]);
            if (requestSequence !== mcpSettingsSequence) return;
            const configuredTimeout = Number(config?.default_timeout_ms);
            mcpDefaultTimeoutMs = Number.isInteger(configuredTimeout)
                && configuredTimeout > 0
                ? configuredTimeout
                : 10000;
            hydrateMcpSettings(persistedSettings);
            const servers = config && config.mcpServers;
            const names = servers && typeof servers === "object"
                ? Object.keys(servers)
                : [];
            mcpServiceList.replaceChildren();
            const groups = {
                opencode: createMcpProviderAccordion("opencode", "OpenCode"),
                custom: createMcpProviderAccordion("custom", "Custom"),
                llama: createMcpProviderAccordion("llama", "llama.cpp"),
            };
            mcpServiceList.append(
                groups.opencode.section,
                groups.custom.section,
                groups.llama.section
            );
            const managedTools = renderLlamaManagedTools(
                requestSequence,
                groups.llama.content,
                groups.llama
            );
            renderMcpImportPanel(
                config || {},
                requestSequence,
                groups.opencode.content
            );
            const checks = names.map((name) => {
                const row = createMcpServiceRow(name, servers[name]);
                const target = servers[name]?.source === "opencode"
                    ? groups.opencode.content
                    : groups.custom.content;
                target.appendChild(row);
                if (!savedMcpStates.get(name)) {
                    showSavedDisabledMcpService(row);
                    return Promise.resolve();
                }
                return checkMcpService(name, row, requestSequence);
            });
            await Promise.all([...checks, managedTools]);
            const defaultSetupDefinitions = await loadMcpSetupDefinitions("default");
            if (requestSequence !== mcpSettingsSequence) return;
            renderMcpCustomForm(
                defaultSetupDefinitions,
                requestSequence,
                groups.custom.content
            );
            if (
                requestSequence === mcpSettingsSequence
                && mcpSettingsSaveBtn
            ) {
                mcpSettingsSaveBtn.disabled = false;
            }
            if (
                requestSequence === mcpSettingsSequence
                && mcpStatusCheckBtn
            ) {
                mcpStatusCheckBtn.disabled = false;
            }
        } catch (error) {
            if (requestSequence !== mcpSettingsSequence) return;
            loading.textContent = `Could not read MCP settings: ${error}`;
            mcpServiceList.replaceChildren(loading);
        }
    };

    const readMcpAccordionSettings = (accordion, initialSettings) => {
        const settings = {...initialSettings};
        accordion?.querySelectorAll("[data-mcp-multiple-setting]").forEach(
            (group) => {
                const key = group.getAttribute("data-mcp-multiple-setting");
                if (!key) return;
                settings[key] = Array.from(
                    group.querySelectorAll('input[type="checkbox"]:checked')
                ).map((input) => input.value);
            }
        );
        accordion?.querySelectorAll("[data-mcp-tool-setting]").forEach((input) => {
            const key = input.getAttribute("data-mcp-tool-setting");
            if (!key) return;
            settings[key] = input.type === "checkbox"
                ? input.checked
                : (input.type === "number" && input.value !== ""
                    ? Number.parseInt(input.value, 10)
                    : input.value);
        });
        accordion?.querySelectorAll("[data-mcp-connection-setting]").forEach((input) => {
            const key = input.getAttribute("data-mcp-connection-setting");
            if (!key) return;
            if (key === "args") {
                let args;
                try {
                    args = JSON.parse(input.value || "");
                } catch (error) {
                    args = null;
                }
                if (!Array.isArray(args) || args.some((value) => typeof value !== "string")) {
                    throw new Error("Args must be a JSON array of strings.");
                }
                settings.args = args;
            } else if (input.type === "number") {
                const value = input.value.trim();
                const parsed = value === "" ? null : Number(value);
                if (parsed !== null && (!Number.isInteger(parsed) || parsed < 1)) {
                    throw new Error("Timeout must be a positive integer.");
                }
                settings[key] = parsed;
            } else {
                settings[key] = input.value.trim();
            }
        });
        return settings;
    };

    const saveFirstCustomMcpService = async (
        customForm = null,
        requireEntry = false
    ) => {
        const form = customForm
            || mcpServiceList?.querySelector(".mcp-custom-server");
        if (!form) return;
        if (typeof form.refreshCustomSetup === "function") {
            await form.refreshCustomSetup();
        }
        if (requireEntry) {
            const invalidInput = Array.from(
                form.querySelectorAll("input, select")
            ).find((input) => !input.checkValidity());
            if (invalidInput) {
                invalidInput.reportValidity();
                return null;
            }
        }
        const value = (key) => form.querySelector(
            `[data-mcp-custom-setting="${key}"]`
        )?.value?.trim() || "";
        const fields = {
            name: value("name"),
            command: value("command"),
            args: value("args"),
            timeout: value("timeout_ms"),
        };
        if (!Object.values(fields).some(Boolean)) return;
        let args;
        try {
            args = JSON.parse(fields.args);
        } catch (error) {
            args = null;
        }
        if (!Array.isArray(args) || args.some((item) => typeof item !== "string")) {
            throw new Error("Args must be a JSON array of strings.");
        }
        const timeout = fields.timeout === "" ? null : Number(fields.timeout);
        if (timeout !== null && (!Number.isInteger(timeout) || timeout < 1)) {
            throw new Error("Timeout must be a positive integer.");
        }
        const settings = readMcpAccordionSettings(
            form.querySelector("[data-mcp-custom-tool-setup]"),
            {}
        );
        const response = await api.json(mcpServerSaveUrl, {
            method: "POST",
            body: {
                name: fields.name,
                command: fields.command,
                args,
                timeout_ms: timeout,
                settings,
            },
        });
        return {
            name: fields.name,
            server: response.server,
            availability: response.availability,
            settings,
        };
    };

    const collectMcpSettingsRecords = () => {
        const records = [];
        mcpServiceList?.querySelectorAll("[data-mcp-service-row]").forEach((row) => {
            const serviceSwitch = row.querySelector("[data-mcp-service-switch]");
            const name = serviceSwitch?.getAttribute("data-mcp-service-switch");
            if (!name) return;
            const settings = readMcpAccordionSettings(
                row.querySelector("[data-mcp-tool-setup]"),
                savedMcpToolSettings.get(name) || {}
            );
            savedMcpStates.set(name, serviceSwitch.getAttribute("aria-checked") === "true");
            savedMcpToolSettings.set(name, settings);
            records.push({
                source: "external",
                service: name,
                tool: "",
                enabled: savedMcpStates.get(name),
                settings,
            });
            row.querySelectorAll("[data-custom-mcp-tool-switch]").forEach(
                (toolSwitch) => {
                    if (
                        toolSwitch.getAttribute("data-custom-tool-available")
                        !== "true"
                    ) return;
                    const toolName = toolSwitch.getAttribute(
                        "data-custom-mcp-tool-switch"
                    );
                    if (!toolName) return;
                    const stateKey = customMcpToolKey(name, toolName);
                    const enabled = Boolean(savedCustomToolStates.get(stateKey));
                    savedCustomToolStates.set(stateKey, enabled);
                    records.push({
                        source: "external_tool",
                        service: name,
                        tool: toolName,
                        enabled,
                        settings: {},
                    });
                }
            );
        });

        mcpServiceList?.querySelectorAll("[data-llama-managed-service]").forEach(
            (service) => {
                const serviceName = service.getAttribute("data-llama-managed-service");
                const servicePresent = service.getAttribute("data-llama-service-present") === "true";
                if (
                    !serviceName
                    || !servicePresent
                ) return;
                const settings = readMcpAccordionSettings(
                    service.querySelector("[data-llama-managed-defaults]"),
                    savedLlamaServiceSettings.get(serviceName) || {}
                );
                savedLlamaServiceSettings.set(serviceName, settings);
                records.push({
                    source: "llama_service",
                    service: serviceName,
                    tool: "",
                    enabled: service.querySelector(
                        "[data-llama-managed-service-switch]"
                    )?.getAttribute("aria-checked") === "true",
                    settings,
                });
                service.querySelectorAll("[data-llama-managed-tool-switch]").forEach(
                    (toolSwitch) => {
                        if (
                            toolSwitch.getAttribute("data-llama-tool-available")
                            !== "true"
                        ) return;
                        const toolName = toolSwitch.getAttribute(
                            "data-llama-managed-tool-switch"
                        );
                        if (!toolName) return;
                        const enabled = Boolean(savedLlamaToolStates.get(toolName));
                        savedLlamaToolStates.set(toolName, enabled);
                        records.push({
                            source: "llama_tool",
                            service: serviceName,
                            tool: toolName,
                            enabled,
                            settings: {},
                        });
                    }
                );
            }
        );
        return records;
    };

    const saveMcpSettings = async () => {
        if (!mcpSettingsSaveBtn) return;
        setMcpSaveBusy(true);
        try {
            await saveFirstCustomMcpService();
            const records = collectMcpSettingsRecords();
            await api.json(mcpSettingsSaveUrl, {
                method: "POST",
                body: {records},
            });
            await loadToolGlobalState();
            closeMcpSettings();
        } catch (error) {
            window.alert(`MCP settings could not be saved: ${error}`);
            setMcpSaveBusy(false);
            mcpSettingsSaveBtn.disabled = false;
        }
    };

    const refreshMcpTools = async () => {
        if (!mcpToolsRefreshBtn) return;
        setMcpRefreshBusy(true);
        try {
            await api.json(mcpToolsRefreshUrl, {method: "POST"});
            await openMcpSettings();
        } catch (error) {
            window.alert(`MCP tools could not be refreshed: ${error}`);
            setMcpRefreshBusy(false);
        }
    };

    const syncMcpStatusCheckSettings = () => {
        mcpServiceList?.querySelectorAll("[data-mcp-service-row]").forEach((row) => {
            const name = row.getAttribute("data-mcp-service-row");
            if (!name) return;
            const settings = readMcpAccordionSettings(
                row.querySelector("[data-mcp-tool-setup]"),
                savedMcpToolSettings.get(name) || {}
            );
            savedMcpToolSettings.set(name, settings);
        });
        mcpServiceList?.querySelectorAll("[data-llama-managed-service]").forEach(
            (service) => {
                const name = service.getAttribute("data-llama-managed-service");
                if (!name) return;
                const settings = readMcpAccordionSettings(
                    service.querySelector("[data-llama-managed-defaults]"),
                    savedLlamaServiceSettings.get(name) || {}
                );
                savedLlamaServiceSettings.set(name, settings);
            }
        );
    };

    const checkAllMcpStatuses = async () => {
        if (!mcpStatusCheckBtn || !mcpServiceList) return;
        const requestSequence = ++mcpSettingsSequence;
        setMcpStatusCheckBusy(true);
        try {
            syncMcpStatusCheckSettings();
            const customChecks = Array.from(
                mcpServiceList.querySelectorAll("[data-mcp-service-row]")
            ).map((row) => {
                const name = row.getAttribute("data-mcp-service-row");
                if (!name) return Promise.resolve();
                row.classList.add("mcp-service-row--checking");
                row.querySelector(".mcp-service-spinner")?.removeAttribute("hidden");
                const status = row.querySelector("[data-mcp-service-status]");
                if (status) status.textContent = "Checking…";
                return checkMcpService(name, row, requestSequence);
            });
            const managedChecks = Array.from(
                mcpServiceList.querySelectorAll("[data-llama-managed-service]")
            ).map(async (service) => {
                const serviceName = service.getAttribute(
                    "data-llama-managed-service"
                );
                if (!serviceName) return;
                const definitions = await loadMcpSetupDefinitions(serviceName);
                await updateLlamaServiceAvailability(
                    serviceName,
                    service,
                    definitions,
                    service.getAttribute("data-llama-provider-online") === "true",
                    service.getAttribute("data-llama-service-present") === "true",
                    service.getAttribute("data-mcp-provider") || "provider"
                );
            });
            await Promise.all([...customChecks, ...managedChecks]);
        } catch (error) {
            window.alert(`MCP status check failed: ${error}`);
        } finally {
            if (requestSequence === mcpSettingsSequence) {
                setMcpStatusCheckBusy(false);
            }
        }
    };

    let mediaUploadsSeq = 0;

    const refreshSavedModelState = async (provider, model) => {
        const requestSeq = ++mediaUploadsSeq;
        renderMediaUploads(null);
        renderToolCapability(null);
        renderReasoningCapability(null, provider);
        chatContext.setMaxTokens(null);
        sessionCtxMode = null;
        contextStatus = provider === "llama.cpp" ? "checking" : "unavailable";
        updateParameterCacheState(null);
        if (modelNctxEl) {
            modelNctxEl.textContent = "";
        }
        const isLocal = provider === "llama.cpp" || provider === "vllm";
        if (!model) {
            threatDetectionSwitch?.setAttribute("aria-checked", "true");
            updateTokenUsage();
            return;
        }
        try {
            const payload = await api.request(
                `/setup_models/model_params/status?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(model)}`
            );
            if (requestSeq !== mediaUploadsSeq) return;
            renderMediaUploads(payload && payload.modalities);
            renderToolCapability(payload && payload.chat_template_caps);
            renderReasoningCapability(
                payload && payload.chat_template_caps,
                provider
            );
            threatDetectionSwitch?.setAttribute(
                "aria-checked",
                payload?.threat_detection === false ? "false" : "true"
            );
            const resolvedMode = (payload && payload.ctx_mode) || null;
            const displayMode = (payload && payload.ctx_profile_display) || resolvedMode;
            const profileName = typeof payload?.ctx_profile_name === "string" ? payload.ctx_profile_name.trim() : "";
            chatContext.setMaxTokens(payload && payload.n_ctx);
            sessionCtxMode = resolvedMode;
            contextStatus = payload && payload.n_ctx != null ? "available" : "missing";
            if (provider === "llama.cpp") {
                updateParameterCacheState(payload && payload.state, resolvedMode);
            }
            if (modelNctxEl) {
                modelNctxEl.replaceChildren();
                if (payload && payload.n_ctx != null && resolvedMode) {
                    const maxCtx = Number(payload.max_n_ctx);
                    const ctxLabel = Number.isFinite(maxCtx) && maxCtx > 0
                        ? `| N ctx: ${payload.n_ctx} / ${Math.trunc(maxCtx)} | ${displayMode} `
                        : `| N ctx: ${payload.n_ctx} | ${displayMode} `;
                    modelNctxEl.append(document.createTextNode(ctxLabel));
                    const presetText = typeof payload.ctx_profile_preset === "string"
                        ? payload.ctx_profile_preset.trim()
                        : "";
                    if (profileName && resolvedMode && displayMode !== resolvedMode) {
                        modelNctxEl.title = `Hash: ${resolvedMode}`;
                    } else {
                        modelNctxEl.removeAttribute("title");
                    }
                    const showHash = profileName && resolvedMode && displayMode !== resolvedMode;
                    if (presetText || showHash) {
                        const info = document.createElement("span");
                        info.className = "chat-info chat-model-nctx-info";
                        info.tabIndex = 0;
                        info.setAttribute("role", "button");
                        info.setAttribute("aria-label", "Startup preset details");
                        info.addEventListener("click", (event) => {
                            event.preventDefault();
                            event.stopPropagation();
                        });
                        const icon = document.createElement("span");
                        icon.setAttribute("aria-hidden", "true");
                        icon.textContent = "i";
                        const tooltip = document.createElement("span");
                        tooltip.className = "chat-info-tooltip chat-model-nctx-tooltip";
                        tooltip.setAttribute("role", "tooltip");
                        const tooltipParts = [];
                        if (showHash) tooltipParts.push(`Hash: ${resolvedMode}`);
                        if (presetText) tooltipParts.push(presetText);
                        tooltip.textContent = tooltipParts.join("\n\n");
                        info.append(icon, tooltip);
                        modelNctxEl.append(info);
                    }
                }
            }
            updateTokenUsage();
        } catch (error) {
            if (requestSeq !== mediaUploadsSeq) return;
            renderMediaUploads(null);
            renderToolCapability(null);
            renderReasoningCapability(null, provider);
            threatDetectionSwitch?.setAttribute("aria-checked", "true");
            chatContext.setMaxTokens(null);
            contextStatus = "unavailable";
            updateParameterCacheState(provider === "llama.cpp" ? "missing_params" : null);
            if (modelNctxEl) {
                modelNctxEl.textContent = "";
            }
            updateTokenUsage();
        }
    };

    const documentIconFor = (name) => {
        const lower = String(name || "").toLowerCase();
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png")) return "📷";
        if (lower.endsWith(".pdf")) return "📕";
        if (lower.endsWith(".doc") || lower.endsWith(".docx")) return "📘";
        if (lower.endsWith(".ppt") || lower.endsWith(".pptx")) return "📙";
        if (lower.endsWith(".xls") || lower.endsWith(".xlsx")) return "📗";
        if (lower.endsWith(".json")) return "📋";
        if (lower.endsWith(".csv") || lower.endsWith(".tsv")) return "📊";
        if (lower.endsWith(".html") || lower.endsWith(".mhtml") || lower.endsWith(".htm")) return "🌐";
        if (lower.endsWith(".md")) return "📝";
        if (lower.endsWith(".txt")) return "📄";
        return "📄";
    };

    const mimeForName = (name, fallback) => {
        const lower = String(name || "").toLowerCase();
        if (lower.endsWith(".txt")) return "text/plain";
        if (lower.endsWith(".md")) return "text/markdown";
        if (lower.endsWith(".doc")) return "application/msword";
        if (lower.endsWith(".rtf")) return "application/rtf";
        if (lower.endsWith(".docx")) return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        if (lower.endsWith(".mp4")) return "video/mp4";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        if (lower.endsWith(".wav")) return "audio/wav";
        return fallback || "application/octet-stream";
    };

    const readFileAsDataURL = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(reader.error || new Error("File read failed"));
        reader.readAsDataURL(file);
    });

    const readFileAsText = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(reader.error || new Error("File read failed"));
        reader.readAsText(file);
    });

    const processImageFile = (file) => new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            try {
                const maxPixels = 1.2 * 1000 * 1000;
                const pixels = img.width * img.height;
                let width = img.width;
                let height = img.height;
                if (pixels > maxPixels) {
                    const scale = Math.sqrt(maxPixels / pixels);
                    width = Math.max(1, Math.round(img.width * scale));
                    height = Math.max(1, Math.round(img.height * scale));
                }
                if (width === img.width && height === img.height) {
                    readFileAsDataURL(file).then((dataUrl) => {
                        const parts = dataUrl.split(",");
                        resolve({ data: parts[1] || "", mime: file.type || mimeForName(file.name, "image/png") });
                    }).catch(reject);
                    return;
                }
                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);
                const mime = "image/jpeg";
                const dataUrl = canvas.toDataURL(mime, 0.9);
                resolve({ data: dataUrl.split(",")[1] || "", mime });
            } catch (error) {
                reject(error);
            } finally {
                URL.revokeObjectURL(url);
            }
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("Image load failed"));
        };
        img.src = url;
    });

    const processVideoFile = (file) => new Promise((resolve) => {
        const url = URL.createObjectURL(file);
        const video = document.createElement("video");
        video.preload = "metadata";
        video.muted = true;
        video.playsInline = true;
        const cleanup = () => URL.revokeObjectURL(url);
        video.onloadedmetadata = () => {
            const middle = (video.duration && Number.isFinite(video.duration))
                ? video.duration / 2
                : 0;
            const onSeeked = () => {
                try {
                    const canvas = document.createElement("canvas");
                    const width = video.videoWidth || 320;
                    const height = video.videoHeight || 180;
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(video, 0, 0, width, height);
                    resolve(canvas.toDataURL("image/jpeg", 0.7));
                } catch (error) {
                    resolve(null);
                } finally {
                    cleanup();
                }
            };
            video.onseeked = onSeeked;
            try {
                video.currentTime = middle;
            } catch (error) {
                onSeeked();
            }
        };
        video.onerror = () => {
            cleanup();
            resolve(null);
        };
        video.src = url;
    });

    const processSelectedFile = async (file, attachmentType) => {
        if (!file) return null;
        if (attachmentType === "document") {
            const ext = String(file.name || "").split(".").pop().toLowerCase();
            const textExtensions = new Set([
                "txt", "md", "json", "csv", "tsv", "html", "htm", "xml", "rtf",
            ]);
            const isText = textExtensions.has(ext)
                || String(file.type || "").startsWith("text/")
                || file.type === "application/json";

            const compatibleExtensions = new Set([
                "pdf", "jpg", "jpeg", "png", "doc", "docx", "ppt", "pptx",
                "xls", "xlsx", "rtf", "odt", "ods", "odp", "epub", "html",
                "htm", "mhtml", "ofd", "csv", "tsv",
            ]);
            if (!isText && !compatibleExtensions.has(ext)) {
                window.alert("This file type is not supported.");
                return null;
            }

            if (isText) {
                const content = await readFileAsText(file);
                const mime = file.type || mimeForName(file.name, "text/plain");
                return {
                    type: "document",
                    name: file.name,
                    mime,
                    data: null,
                    size: file.size,
                    previewUrl: null,
                    audioUrl: null,
                    videoUrl: null,
                    previewData: null,
                    needsMineru: false,
                    documentPayload: {
                        filename: file.name,
                        mime_type: mime,
                        extension: ext,
                        size: file.size,
                        content,
                    },
                };
            }
            const dataUrl = await readFileAsDataURL(file);
            const parts = dataUrl.split(",");
            const mime = file.type || mimeForName(file.name);
            return {
                type: "document",
                name: file.name,
                mime,
                data: parts[1] || "",
                size: file.size,
                previewUrl: null,
                audioUrl: null,
                videoUrl: null,
                previewData: null,
                needsMineru: true,
                documentPayload: null,
            };
        }
        if (attachmentType === "image") {
            const processed = await processImageFile(file);
            return {
                type: "image",
                name: file.name,
                mime: processed.mime,
                data: processed.data,
                previewUrl: processed.mime.startsWith("image/")
                    ? `data:${processed.mime};base64,${processed.data}`
                    : null,
                audioUrl: null,
                videoUrl: null,
                previewData: null,
            };
        }
        if (attachmentType === "video") {
            const dataUrl = await readFileAsDataURL(file);
            const parts = dataUrl.split(",");
            const mime = file.type || mimeForName(file.name);
            const previewDataUrl = await processVideoFile(file);
            const previewBase64 = previewDataUrl
                ? previewDataUrl.split(",")[1] || null
                : null;
            return {
                type: "video",
                name: file.name,
                mime,
                data: parts[1] || "",
                previewUrl: previewDataUrl,
                audioUrl: null,
                videoUrl: URL.createObjectURL(file),
                previewData: previewBase64,
            };
        }
        if (attachmentType === "audio") {
            const dataUrl = await readFileAsDataURL(file);
            const parts = dataUrl.split(",");
            const mime = file.type || mimeForName(file.name);
            return {
                type: "audio",
                name: file.name,
                mime,
                data: parts[1] || "",
                previewUrl: null,
                audioUrl: URL.createObjectURL(file),
                videoUrl: null,
                previewData: null,
            };
        }
        const dataUrl = await readFileAsDataURL(file);
        const parts = dataUrl.split(",");
        const mime = file.type || mimeForName(file.name);
        return {
            type: attachmentType,
            name: file.name,
            mime,
            data: parts[1] || "",
            size: file.size,
            previewUrl: null,
            audioUrl: null,
            videoUrl: null,
            previewData: null,
        };
    };

    const isTextDocumentAttachment = (attachment) => {
        if (!attachment || attachment.type !== "document") return false;
        const name = String(attachment.name || "").toLowerCase();
        return name.endsWith(".txt") || name.endsWith(".md");
    };

    let languageToolLanguagesRequest = 0;

    const setLanguageToolControlsHidden = (hidden) => {
        languageToolControls.forEach((control) => {
            control.hidden = hidden;
        });
    };

    const resetLanguageToolSelect = () => {
        if (!languageToolSelect) return;
        const previousValue = languageToolSelect.value;
        languageToolSelect.replaceChildren();
        [
            { value: "", label: "None" },
            { value: "auto", label: "Auto" },
        ].forEach((item) => {
            const option = document.createElement("option");
            option.value = item.value;
            option.textContent = item.label;
            languageToolSelect.appendChild(option);
        });
        languageToolSelect.value = previousValue === "auto" ? "auto" : "";
        return previousValue;
    };

    const refreshLanguageToolControl = async () => {
        if (!languageToolSelect || languageToolControls.length === 0) return;
        const hasTextDocument = pendingAttachments.some(isTextDocumentAttachment);
        const requestId = ++languageToolLanguagesRequest;
        if (!hasTextDocument) {
            setLanguageToolControlsHidden(true);
            resetLanguageToolSelect();
            return;
        }
        try {
            const response = await api.json("/chat/languagetool_languages");
            if (requestId !== languageToolLanguagesRequest) return;
            if (!pendingAttachments.some(isTextDocumentAttachment)) {
                setLanguageToolControlsHidden(true);
                resetLanguageToolSelect();
                return;
            }
            const languages = Array.isArray(response && response.languages)
                ? response.languages
                : [];
            if (!response || !response.online || languages.length === 0) {
                setLanguageToolControlsHidden(true);
                resetLanguageToolSelect();
                return;
            }
            const previousValue = languageToolSelect.value;
            resetLanguageToolSelect();
            languages.forEach((language) => {
                const code = String((language && language.code) || "").trim();
                if (!code) return;
                const option = document.createElement("option");
                option.value = code;
                const name = String((language && language.name) || code).trim();
                option.textContent = name === code ? code : `${name} (${code})`;
                languageToolSelect.appendChild(option);
            });
            if (
                previousValue
                && Array.from(languageToolSelect.options).some(
                    (option) => option.value === previousValue
                )
            ) {
                languageToolSelect.value = previousValue;
            } else {
                languageToolSelect.value = "";
            }
            setLanguageToolControlsHidden(false);
        } catch (error) {
            if (requestId !== languageToolLanguagesRequest) return;
            setLanguageToolControlsHidden(true);
            resetLanguageToolSelect();
        }
    };


    const ltSettingsModal = document.querySelector("[data-lt-settings-modal]");
    const ltSettingsSaveBtn = document.querySelector("[data-lt-settings-save]");
    const ltSettingsCloseBtns = Array.from(document.querySelectorAll("[data-lt-settings-close]"));
    const ltDictsBrowseBtn = document.querySelector("[data-lt-dicts-browse]");
    const ltDictsFileInput = document.querySelector("[data-lt-dicts-file]");
    const ltSettingInputs = Array.from(document.querySelectorAll("[data-lt-setting]"));
    const ltMotherTongue = document.querySelector('[data-lt-setting="mother_tongue"]');

    const ltDefaultSettings = () => ({
        endpoint_url: "http://127.0.0.1:8081/v2",
        username: "",
        access_token: "",
        mother_tongue: "",
        preferred_variants: "",
        enabled_rules: "",
        disabled_rules: "",
        enabled_categories: "",
        disabled_categories: "TYPOS",
        enabled_only: "",
        dicts: "",
        level: "default",
    });

    let ltSettingsCache = ltDefaultSettings();

    const setLtLevelSwitch = (level) => {
        if (!languageToolLevelSwitch) return;
        languageToolLevelSwitch.setAttribute(
            "aria-checked",
            level === "picky" ? "true" : "false"
        );
    };

    const fillLtSettingsModal = (settings) => {
        const merged = { ...ltDefaultSettings(), ...(settings || {}) };
        ltSettingInputs.forEach((input) => {
            const key = input.getAttribute("data-lt-setting");
            if (!key) return;
            if (input.multiple) {
                const selected = new Set(String(merged[key] || "").split(",").map((v) => v.trim()).filter(Boolean));
                Array.from(input.options).forEach((option) => {
                    option.selected = selected.has(option.value);
                });
            } else {
                input.value = merged[key] ?? "";
            }
        });
        setLtLevelSwitch(merged.level);
    };

    const readLtSettingsModal = () => {
        const settings = { ...ltDefaultSettings() };
        ltSettingInputs.forEach((input) => {
            const key = input.getAttribute("data-lt-setting");
            if (!key) return;
            if (input.multiple) {
                settings[key] = Array.from(input.selectedOptions).map((o) => o.value).filter(Boolean).join(",");
            } else {
                settings[key] = input.value.trim();
            }
        });
        settings.level = languageToolLevelSwitch?.getAttribute("aria-checked") === "true"
            ? "picky"
            : "default";
        return settings;
    };

    const syncLtMotherTongueOptions = () => {
        if (!languageToolSelect) return;
        const options = Array.from(languageToolSelect.options)
            .map((option) => ({ value: option.value, label: option.textContent || option.value }))
            .filter((option) => option.value && option.value !== "auto");

        if (ltMotherTongue) {
            const current = ltMotherTongue.value || ltSettingsCache.mother_tongue || "";
            ltMotherTongue.replaceChildren();
            const none = document.createElement("option");
            none.value = "";
            none.textContent = "(none)";
            ltMotherTongue.appendChild(none);
            options.forEach((optionData) => {
                const option = document.createElement("option");
                option.value = optionData.value;
                option.textContent = optionData.label;
                ltMotherTongue.appendChild(option);
            });
            ltMotherTongue.value = options.some((option) => option.value === current) ? current : "";
        }

        const preferred = document.querySelector('[data-lt-setting="preferred_variants"]');
        if (preferred && preferred.multiple) {
            const currentSelected = Array.from(preferred.selectedOptions).map((o) => o.value).filter(Boolean);
            const saved = String(ltSettingsCache.preferred_variants || "").split(",").map((v) => v.trim()).filter(Boolean);
            const selected = new Set(currentSelected.length > 0 ? currentSelected : saved);
            preferred.replaceChildren();
            options.forEach((optionData) => {
                const option = document.createElement("option");
                option.value = optionData.value;
                option.textContent = optionData.label;
                option.selected = selected.has(optionData.value);
                preferred.appendChild(option);
            });
        }
    };

    const loadLtSettings = async () => {
        try {
            const response = await api.json("/chat/languagetool_settings");
            ltSettingsCache = { ...ltDefaultSettings(), ...(response || {}) };
        } catch (error) {
            ltSettingsCache = ltDefaultSettings();
        }
        fillLtSettingsModal(ltSettingsCache);
        return ltSettingsCache;
    };

    const saveLtSettings = async () => {
        const settings = readLtSettingsModal();
        if (!String(settings.endpoint_url || "").trim()) {
            throw new Error("Endpoint URL is required.");
        }
        const response = await api.json("/chat/languagetool_settings", {
            method: "POST",
            body: settings,
        });
        ltSettingsCache = { ...ltDefaultSettings(), ...(response || settings) };
        fillLtSettingsModal(ltSettingsCache);
        return ltSettingsCache;
    };

    const openLtSettingsModal = async () => {
        if (!ltSettingsModal) return;
        await loadLtSettings();
        if (languageToolSelect && languageToolSelect.options.length <= 2) {
            try {
                const response = await api.json("/chat/languagetool_languages");
                const languages = Array.isArray(response && response.languages) ? response.languages : [];
                if (response && response.online && languages.length > 0) {
                    const previousValue = languageToolSelect.value;
                    resetLanguageToolSelect();
                    languages.forEach((language) => {
                        const code = String((language && language.code) || "").trim();
                        if (!code) return;
                        const option = document.createElement("option");
                        option.value = code;
                        const name = String((language && language.name) || code).trim();
                        option.textContent = name === code ? code : `${name} (${code})`;
                        languageToolSelect.appendChild(option);
                    });
                    if (previousValue && Array.from(languageToolSelect.options).some((o) => o.value === previousValue)) {
                        languageToolSelect.value = previousValue;
                    }
                }
            } catch (error) {
                // Leave default options when endpoint is unavailable.
            }
        }
        syncLtMotherTongueOptions();
        fillLtSettingsModal(ltSettingsCache);
        ltSettingsModal.hidden = false;
    };

    const closeLtSettingsModal = () => {
        if (ltSettingsModal) ltSettingsModal.hidden = true;
    };

    languageToolLevelSwitch?.addEventListener("click", () => {
        const checked = languageToolLevelSwitch.getAttribute("aria-checked") === "true";
        const level = checked ? "default" : "picky";
        languageToolLevelSwitch.setAttribute("aria-checked", level === "picky" ? "true" : "false");
        ltSettingsCache = { ...ltSettingsCache, level };
        void api.json("/chat/languagetool_settings", {
            method: "POST",
            body: { ...ltSettingsCache, level },
        }).then((saved) => {
            ltSettingsCache = { ...ltDefaultSettings(), ...(saved || ltSettingsCache) };
            setLtLevelSwitch(ltSettingsCache.level);
        }).catch(() => {
            // Keep UI state; next save/load can retry.
        });
    });

    languageToolSettingsOpen?.addEventListener("click", () => {
        void openLtSettingsModal();
    });
    ltSettingsCloseBtns.forEach((button) => {
        button.addEventListener("click", closeLtSettingsModal);
    });
    ltSettingsModal?.addEventListener("click", (event) => {
        if (event.target === ltSettingsModal) closeLtSettingsModal();
    });
    ltSettingsSaveBtn?.addEventListener("click", () => {
        void saveLtSettings().then(closeLtSettingsModal).catch((error) => {
            window.alert(`Could not save LanguageTool settings: ${error}`);
        });
    });
    ltDictsBrowseBtn?.addEventListener("click", () => {
        ltDictsFileInput?.click();
    });
    ltDictsFileInput?.addEventListener("change", () => {
        const file = ltDictsFileInput.files && ltDictsFileInput.files[0];
        const dictsInput = document.querySelector('[data-lt-setting="dicts"]');
        if (file && dictsInput) {
            // Browser file inputs do not expose absolute paths; store the selected filename.
            dictsInput.value = file.name;
        }
        ltDictsFileInput.value = "";
    });

    void loadLtSettings();
    const renderAttachments = () => {
        if (attachmentsEl) attachmentsEl.replaceChildren();
        if (audioAttachmentsEl) audioAttachmentsEl.replaceChildren();
        const hasOriginalMedia = pendingAttachments.some(
            (attachment) => attachment.type === "video" || attachment.type === "audio"
        );
        const hasVideo = pendingAttachments.some(
            (attachment) => attachment.type === "video"
        );
        if (saveOriginalSwitch) {
            saveOriginalSwitch.hidden = !hasOriginalMedia;
        }
        if (attachAudioSwitch) {
            attachAudioSwitch.hidden = !hasVideo;
        }
        if (fpsControl) {
            fpsControl.hidden = !hasVideo;
        }
        void refreshLanguageToolControl();
        if (pendingAttachments.length === 0) {
            if (attachmentsEl) attachmentsEl.hidden = true;
            if (audioAttachmentsEl) audioAttachmentsEl.hidden = true;
            return;
        }

        pendingAttachments.forEach((attachment, index) => {
            const removeAttachment = () => {
                if (attachment.audioUrl) {
                    try { URL.revokeObjectURL(attachment.audioUrl); } catch (error) {}
                }
                if (attachment.videoUrl) {
                    try { URL.revokeObjectURL(attachment.videoUrl); } catch (error) {}
                }
                pendingAttachments.splice(index, 1);
                if (attachment.type === "document" && activeChatHistory) {
                    const hasRemainingDocument = pendingAttachments.some((item) => item && item.type === "document" && item.name);
                    if (!hasRemainingDocument) {
                        delete activeChatHistory.dataset.lastUploadedDocumentName;
                    } else {
                        const lastDoc = [...pendingAttachments].reverse().find((item) => item && item.type === "document" && item.name);
                        if (lastDoc?.name) {
                            activeChatHistory.dataset.lastUploadedDocumentName = String(lastDoc.name);
                        }
                    }
                }
                renderAttachments();
            };

            if (attachment.type === "document") {
                const item = document.createElement("div");
                item.className = "chat-attachment";
                item.setAttribute("data-chat-attachment", attachment.type);

                const icon = document.createElement("span");
                icon.className = "chat-attachment-document-icon";
                icon.textContent = documentIconFor(attachment.name);
                item.appendChild(icon);

                const name = document.createElement("span");
                name.className = "chat-attachment-name";
                name.textContent = attachment.name;
                name.title = attachment.name;
                item.appendChild(name);

                const sizeKb = Number(attachment.size);
                if (Number.isFinite(sizeKb) && sizeKb >= 0) {
                    const sizeEl = document.createElement("span");
                    sizeEl.className = "chat-attachment-size";
                    sizeEl.textContent = `${(sizeKb / 1024).toFixed(1)} kB`;
                    item.appendChild(sizeEl);
                }

                if (attachment.needsMineru) {
                    const badge = document.createElement("span");
                    badge.className = "chat-attachment-mineru-badge";
                    badge.textContent = "MinerU";
                    item.appendChild(badge);
                }

                const removeBtn = document.createElement("button");
                removeBtn.type = "button";
                removeBtn.className = "chat-attachment-remove";
                removeBtn.textContent = "×";
                removeBtn.title = "Remove attachment";
                removeBtn.addEventListener("click", removeAttachment);
                item.appendChild(removeBtn);
                attachmentsEl.appendChild(item);
                return;
            } else if (attachment.type === "folder") {
                const item = document.createElement("div");
                item.className = "chat-attachment chat-folder-attachment";
                item.setAttribute("data-chat-attachment", "folder");

                const icon = document.createElement("img");
                icon.className = "chat-attachment-folder-icon";
                icon.src = "/static/icons/support-folder-loop.svg";
                icon.alt = "";
                icon.setAttribute("aria-hidden", "true");
                icon.draggable = false;
                item.appendChild(icon);

                const name = document.createElement("span");
                name.className = "chat-attachment-name";
                const count = Number(attachment.fileCount) || 0;
                const suffix = count === 1 ? "file" : "files";
                const fileNames = Array.isArray(attachment.fileNames) ? attachment.fileNames : [];
                const updateFolderLabel = () => {
                    const selectedCount = attachment.selectedFileNames instanceof Set
                        ? fileNames.filter((fileName) => attachment.selectedFileNames.has(fileName)).length
                        : (Number(attachment.fileCount) || 0);
                    const total = Number(attachment.fileCount) || 0;
                    const suffix = total === 1 ? "file" : "files";
                    const nextLabel = `${attachment.name} (${total} ${suffix} / ${selectedCount} selected)`;
                    name.textContent = nextLabel;
                    name.title = nextLabel;
                };
                updateFolderLabel();
                item.appendChild(name);
                if (fileNames.length > 0) {
                    if (!(attachment.selectedFileNames instanceof Set)) {
                        attachment.selectedFileNames = new Set(fileNames);
                    } else {
                        const valid = new Set(fileNames);
                        attachment.selectedFileNames = new Set(
                            [...attachment.selectedFileNames].filter((name) => valid.has(name))
                        );
                    }

                    const toggle = document.createElement("button");
                    toggle.type = "button";
                    toggle.className = "chat-folder-files-toggle";
                    toggle.setAttribute("aria-expanded", "false");
                    toggle.setAttribute("aria-label", "Show supported files");
                    toggle.title = "Show supported files";
                    toggle.innerHTML = '<span aria-hidden="true">▴</span>';

                    const panel = document.createElement("div");
                    panel.className = "chat-folder-files-panel";
                    panel.hidden = true;

                    const panelTitle = document.createElement("div");
                    panelTitle.className = "chat-folder-files-title";
                    panelTitle.textContent = "Supported files";
                    panel.appendChild(panelTitle);

                    const list = document.createElement("ul");
                    list.className = "chat-folder-files-list";
                    const itemUpdates = [];
                    let selectAllControl = null;

                    const updateSelectAllControl = () => {
                        if (!selectAllControl) return;
                        const allEnabled = fileNames.every((name) => attachment.selectedFileNames.has(name));
                        selectAllControl.setAttribute("aria-checked", allEnabled ? "true" : "false");
                    };

                    if (fileNames.length > 3) {
                        selectAllControl = document.createElement("button");
                        selectAllControl.type = "button";
                        selectAllControl.className = "chat-folder-files-select-all";
                        selectAllControl.setAttribute("role", "switch");
                        selectAllControl.setAttribute("aria-label", "Select or deselect all files");
                        const selectAllLabel = document.createElement("span");
                        selectAllLabel.textContent = "All files";
                        const selectAllSwitch = document.createElement("span");
                        selectAllSwitch.className = "chat-folder-files-select-all-switch";
                        selectAllSwitch.setAttribute("aria-hidden", "true");
                        selectAllControl.append(selectAllLabel, selectAllSwitch);
                        selectAllControl.addEventListener("click", () => {
                            const enableAll = selectAllControl.getAttribute("aria-checked") !== "true";
                            attachment.selectedFileNames = new Set(enableAll ? fileNames : []);
                            itemUpdates.forEach((update) => update());
                            updateSelectAllControl();
                            updateFolderLabel();
                        });
                        updateSelectAllControl();
                        list.appendChild(selectAllControl);
                    }

                    fileNames.forEach((fileName) => {
                        const li = document.createElement("li");
                        li.className = "chat-folder-files-item";
                        const button = document.createElement("button");
                        button.type = "button";
                        button.className = "chat-folder-file-name";
                        button.textContent = fileName;
                        button.title = fileName;
                        const update = () => {
                            const enabled = attachment.selectedFileNames.has(fileName);
                            button.classList.toggle("is-enabled", enabled);
                            button.setAttribute("aria-pressed", enabled ? "true" : "false");
                        };
                        itemUpdates.push(update);
                        update();
                        button.addEventListener("click", () => {
                            if (attachment.selectedFileNames.has(fileName)) {
                                attachment.selectedFileNames.delete(fileName);
                            } else {
                                attachment.selectedFileNames.add(fileName);
                            }
                            update();
                            updateSelectAllControl();
                            updateFolderLabel();
                        });
                        li.appendChild(button);
                        list.appendChild(li);
                    });
                    panel.appendChild(list);

                    toggle.addEventListener("click", () => {
                        const expanded = toggle.getAttribute("aria-expanded") === "true";
                        toggle.setAttribute("aria-expanded", String(!expanded));
                        toggle.setAttribute("aria-label", expanded ? "Show supported files" : "Hide supported files");
                        toggle.title = expanded ? "Show supported files" : "Hide supported files";
                        panel.hidden = expanded;
                        item.classList.toggle("is-expanded", !expanded);
                    });

                    item.append(toggle, panel);
                }

                const removeBtn = document.createElement("button");
                removeBtn.type = "button";
                removeBtn.className = "chat-attachment-remove";
                removeBtn.textContent = "×";
                removeBtn.title = "Remove attachment";
                removeBtn.addEventListener("click", removeAttachment);
                item.appendChild(removeBtn);
                attachmentsEl.appendChild(item);
                return;
            } else if (attachment.type === "audio") {
                if (!audioAttachmentsEl) return;
                const item = chatMedia.createAudio(
                    attachment.audioUrl,
                    attachment.name,
                    false
                );
                item.setAttribute("data-chat-attachment", "audio");

                const removeBtn = document.createElement("button");
                removeBtn.type = "button";
                removeBtn.className = "chat-attachment-remove";
                removeBtn.textContent = "×";
                removeBtn.title = "Remove attachment";
                removeBtn.addEventListener("click", removeAttachment);
                item.appendChild(removeBtn);

                audioAttachmentsEl.appendChild(item);
                return;
            }

            if (!attachmentsEl) return;
            const item = document.createElement("div");
            item.className = "chat-attachment";
            item.setAttribute("data-chat-attachment", attachment.type);
            if (attachment.type === "image" && attachment.previewUrl) {
                const img = document.createElement("img");
                img.className = "chat-attachment-preview";
                img.src = attachment.previewUrl;
                img.alt = attachment.name;
                item.appendChild(img);
            } else if (attachment.type === "video" && attachment.videoUrl) {
                item.className = "chat-attachment chat-attachment--video";
                const videoWrap = document.createElement("div");
                videoWrap.className = "chat-video-wrap";
                const video = document.createElement("video");
                video.className = "chat-attachment-video";
                video.src = attachment.videoUrl;
                video.height = 130;
                video.controls = false;
                video.preload = "metadata";
                videoWrap.appendChild(video);

                const controls = document.createElement("div");
                controls.className = "chat-video-controls";
                const toggleBtn = document.createElement("button");
                toggleBtn.type = "button";
                toggleBtn.className = "chat-video-toggle";
                toggleBtn.textContent = "▶";
                toggleBtn.title = "Play";
                controls.appendChild(toggleBtn);
                const backBtn = document.createElement("button");
                backBtn.type = "button";
                backBtn.className = "chat-video-back";
                backBtn.textContent = "⏪";
                backBtn.title = "Rewind to beginning";
                controls.appendChild(backBtn);
                videoWrap.appendChild(controls);
                chatMedia.wire(videoWrap, "video");
                item.appendChild(videoWrap);
            } else {
                const name = document.createElement("span");
                name.className = "chat-attachment-name";
                name.textContent = attachment.name;
                name.title = attachment.name;
                item.appendChild(name);
            }
            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "chat-attachment-remove";
            removeBtn.textContent = "×";
            removeBtn.title = "Remove attachment";
            removeBtn.addEventListener("click", removeAttachment);
            item.appendChild(removeBtn);
            attachmentsEl.appendChild(item);
        });

        if (attachmentsEl) {
            attachmentsEl.hidden = attachmentsEl.children.length === 0;
        }
        if (audioAttachmentsEl) {
            audioAttachmentsEl.hidden = audioAttachmentsEl.children.length === 0;
        }
    };

    const DOCUMENT_ACCEPT_ALL = ".pdf,.jpg,.jpeg,.png,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.rtf,.odt,.ods,.odp,.epub,.html,.mhtml,.ofd,.csv,.tsv,.txt,.md,.json";
    const DOCUMENT_ACCEPT_TEXT_ONLY = ".txt,.md,.json";

    const resolveDocumentAccept = async () => {
        if (!mineruConfigured) {
            return DOCUMENT_ACCEPT_TEXT_ONLY;
        }
        const checkingEl = document.createElement("div");
        checkingEl.className = "chat-checking-attachment";
        checkingEl.innerHTML = '<span class="chat-spinner" aria-hidden="true"></span><span>Checking attachment…</span>';
        const container = mediaUploadsEl || document.querySelector(".chat-media-row");
        if (container) {
            container.appendChild(checkingEl);
            container.hidden = false;
        }
        try {
            const payload = await api.request("/chat/mineru_available");
            return payload && payload.available ? DOCUMENT_ACCEPT_ALL : DOCUMENT_ACCEPT_TEXT_ONLY;
        } catch (error) {
            return DOCUMENT_ACCEPT_TEXT_ONLY;
        } finally {
            if (checkingEl && checkingEl.parentNode) {
                checkingEl.parentNode.removeChild(checkingEl);
            }
            if (attachmentsEl && attachmentsEl.children.length === 0) {
                attachmentsEl.hidden = true;
            }
        }
    };

    const openFilePicker = async (icon) => {
        const input = document.createElement("input");
        input.type = "file";
        let accept = icon.accept;
        if (icon.attachmentType === "document") {
            accept = await resolveDocumentAccept();
        }
        input.accept = accept;
        input.className = "chat-file-input";
        document.body.appendChild(input);
        input.addEventListener("change", async () => {
            const file = input.files && input.files[0];
            try {
                if (file) {
                    const attachment = await processSelectedFile(file, icon.attachmentType);
                    if (attachment) {
                        pendingAttachments.push(attachment);
                        if (attachment.type === "document" && attachment.name && activeChatHistory) {
                            activeChatHistory.dataset.lastUploadedDocumentName = String(attachment.name);
                        }
                        renderAttachments();
                    }
                }
            } catch (error) {
                window.alert(`File could not be attached: ${error}`);
            } finally {
                input.remove();
            }
        });
        input.click();
    };

    const listSupportedFilesInDirectory = async (handle, allowed) => {
        const names = [];
        for await (const [name, entry] of handle.entries()) {
            if (!entry || entry.kind !== "file") continue;
            const lower = String(name || "").toLowerCase();
            const dot = lower.lastIndexOf(".");
            const ext = dot >= 0 ? lower.slice(dot) : "";
            if (ext && allowed.has(ext)) names.push(name);
        }
        names.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
        return names;
    };

    const openFolderPicker = async () => {
        const accept = await resolveDocumentAccept();
        const allowed = new Set(
            accept.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean)
        );

        if (typeof window.showDirectoryPicker === "function") {
            try {
                const handle = await window.showDirectoryPicker({ mode: "read" });
                const fileNames = await listSupportedFilesInDirectory(handle, allowed);
                if (!fileNames.length) {
                    window.alert("No supported files on the selected path");
                    return;
                }
                pendingAttachments.push({
                    type: "folder",
                    name: handle.name || "Folder",
                    fileCount: fileNames.length,
                    fileNames,
                    files: [],
                    accept,
                    directoryHandle: handle,
                });
                renderAttachments();
            } catch (error) {
                if (error && error.name === "AbortError") return;
                window.alert(`Folder could not be selected: ${error}`);
            }
            return;
        }

        const input = document.createElement("input");
        input.type = "file";
        input.webkitdirectory = true;
        input.multiple = true;
        input.accept = accept;
        input.className = "chat-file-input";
        document.body.appendChild(input);
        input.addEventListener("change", () => {
            try {
                const files = Array.from(input.files || []);
                const supported = files.filter((file) => {
                    const relative = String(file.webkitRelativePath || "");
                    const parts = relative.split("/").filter(Boolean);
                    if (parts.length !== 2) return false;
                    const name = String(file.name || "").toLowerCase();
                    const dot = name.lastIndexOf(".");
                    const ext = dot >= 0 ? name.slice(dot) : "";
                    return ext && allowed.has(ext);
                });
                if (!supported.length) {
                    window.alert("No supported files on the selected path");
                    return;
                }
                const first = supported[0];
                const relative = String(first.webkitRelativePath || "");
                const folderName = relative.includes("/")
                    ? relative.split("/")[0]
                    : (first.name || "Folder");
                const fileNames = supported
                    .map((file) => String(file.name || ""))
                    .filter(Boolean)
                    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
                pendingAttachments.push({
                    type: "folder",
                    name: folderName,
                    fileCount: supported.length,
                    fileNames,
                    files: supported,
                    accept,
                });
                renderAttachments();
            } finally {
                input.remove();
            }
        });
        input.click();
    };

    const openMoreParamsModal = async () => {
        if (!moreParamsModal) return;
        void loadParameterHelp();
        const selectedOption = modelSelect && modelSelect.selectedOptions && modelSelect.selectedOptions[0];
        const modelName = (selectedOption && (selectedOption.textContent || "").trim()) || (modelSelect && modelSelect.value) || "";
        if (moreParamsTitle) {
            moreParamsTitle.textContent = modelName
                ? `Additional model parameters for ${modelName}`
                : "Additional model parameters";
        }

        const modelValue = modelSelect?.value || "";
        const parts = modelValue.split("::");
        const provider = (parts[0] || "").trim();
        const model = parts.slice(1).join("::").trim() || modelName;

        const isLocal = provider === "llama.cpp" || provider === "vllm";
        if (!isLocal) {
            moreParamsModal.hidden = false;
            resetMoreParamsModal();
            showMoreParamsNote("Additional parameters are only available for local providers (llama.cpp, vLLM).");
            return;
        }
        if (moreParamsModelKey === modelValue && moreParamsContent && moreParamsContent.children.length > 0) {
            setMoreParamsLoading(false);
            moreParamsModal.hidden = false;
            return;
        }

        moreParamsModal.hidden = false;
        resetMoreParamsModal();
        setMoreParamsLoading(true, "Loading parameters…");
        await new Promise((resolve) => setTimeout(resolve, 0));
        await loadMoreParams(provider, model);
    };

    const closeMoreParamsModal = () => {
        if (moreParamsModal) moreParamsModal.hidden = true;
    };

    const resetMoreParamsModal = () => {
        if (moreParamsContent) moreParamsContent.replaceChildren();
        setMoreParamsLoading(false);
        setMoreParamsDeleteVisible(false);
        moreParamsModelKey = "";
        renderMoreParamsCapabilitySigns(null, null, null);
        renderMoreParamsMoeSign(0);
        renderMoreParamsMtpSign(false);
        updateMoreParamsSign();
    };

    const handleDeleteMoreParams = async () => {
        const modelValue = modelSelect?.value || "";
        const parts = modelValue.split("::");
        const provider = (parts[0] || "").trim();
        const model = parts.slice(1).join("::").trim();
        if (!provider || !model) return;

        if (moreParamsDeleteBtn) moreParamsDeleteBtn.disabled = true;
        try {
            await api.json("/setup_models/model_params/delete", {
                method: "POST",
                body: { provider, model },
            });
        } catch (error) {
            window.alert(`Delete failed: ${error}`);
            if (moreParamsDeleteBtn) moreParamsDeleteBtn.disabled = false;
            return;
        }
        await loadMoreParams(provider, model);
        if (moreParamsDeleteBtn) moreParamsDeleteBtn.disabled = false;
    };

    const handleSaveMoreParamsModel = async () => {
        const modelValue = modelSelect?.value || "";
        const parts = modelValue.split("::");
        const provider = (parts[0] || "").trim();
        const model = parts.slice(1).join("::").trim();
        if (!provider || !model) return;

        const params = collectMoreParams();
        if (moreParamsSaveModelBtn) moreParamsSaveModelBtn.disabled = true;
        try {
            await api.json("/setup_models/model_params/save", {
                method: "POST",
                body: { provider, model, params },
            });
            await refreshSavedModelState(provider, model);
            markModelOptionParamsSaved(provider, model);
            window.alert("Model parameters saved.");
        } catch (error) {
            window.alert(`Save failed: ${error}`);
        } finally {
            if (moreParamsSaveModelBtn) moreParamsSaveModelBtn.disabled = false;
        }
    };

    const openMineruSettings = () => {
        if (mineruModal) {
            mineruModal.hidden = false;
            if (mineruEndpointInput) mineruEndpointInput.value = mineruEndpoint;
            if (mineruApiKeyInput) mineruApiKeyInput.value = mineruApiKey;
            if (mineruTimeoutInput) mineruTimeoutInput.value = String(mineruTimeout);
        }
    };
    const closeMineruSettings = () => {
        if (mineruModal) mineruModal.hidden = true;
    };
    const saveMineruSettings = async () => {
        const endpoint = mineruEndpointInput?.value?.trim() || "";
        const api_key = mineruApiKeyInput?.value?.trim() || "";
        const timeout = Number(mineruTimeoutInput?.value);
        if (!endpoint) {
            window.alert("MinerU endpoint is required.");
            return;
        }
        if (!Number.isInteger(timeout) || timeout < 1 || timeout > 30) {
            window.alert("MinerU timeout must be an integer from 1 to 30.");
            return;
        }
        if (mineruSaveBtn) mineruSaveBtn.disabled = true;
        try {
            const payload = await api.json("/chat/save_mineru_settings", {
                method: "POST",
                body: { endpoint, api_key, timeout },
            });
            mineruEndpoint = payload.endpoint || endpoint;
            mineruApiKey = payload.api_key || api_key;
            mineruTimeout = Number(payload.timeout) || timeout;
            mineruConfigured = true;
            window.CairnmarkMineruSettings = {
                endpoint: mineruEndpoint,
                api_key: mineruApiKey,
                timeout: mineruTimeout,
                configured: true,
            };
            closeMineruSettings();
        } catch (error) {
            window.alert(`Save failed: ${error}`);
        } finally {
            if (mineruSaveBtn) mineruSaveBtn.disabled = false;
        }
    };

    const handleSaveSystemPrompt = async () => {
        const name = saveSpNameInput?.value?.trim() || "";
        if (!name) {
            window.alert("Name is required.");
            return;
        }
        const content = systemPromptEl?.value || "";
        try {
            await api.json("/chat/save_system_prompt", {
                method: "POST",
                body: { name, content },
            });
            await refreshSavedSystemPrompts(name);
            closeSaveSpModal();
        } catch (error) {
            window.alert(`Save failed: ${error}`);
        }
    };
    document.querySelectorAll(
        ".chat-history .chat-message--assistant .chat-content"
    ).forEach((el) => {
        attachAssistantActions(el, el.dataset.raw || el.textContent);
    });

    const updateFpsValue = () => {
        if (!fpsSlider || !fpsValue) return;
        const index = Number(fpsSlider.value) || 0;
        const value = videoFpsValues[index] != null ? videoFpsValues[index] : videoFpsValues[0];
        fpsValue.textContent = String(value);
        fpsSlider.title = `Set FPS: ${value}`;
    };
    fpsSlider?.addEventListener("input", updateFpsValue);
    updateFpsValue();

    seedSwitch?.addEventListener("click", () => {
        if (!seedSwitch) return;
        const next = seedSwitch.getAttribute("aria-checked") !== "true";
        seedSwitch.setAttribute("aria-checked", next ? "true" : "false");
        if (api) {
            api.json("/chat/save_attachment_settings", {
                method: "POST",
                body: { randomize_seed: next },
            }).catch((error) => {
                console.error("Failed to save seed switch:", error);
            });
        }
    });

    let globalHistoryLimitValue = historyLimitEl ? historyLimitEl.value : "";
    const syncHistoryInputState = () => {
        if (!historyLimitEl) return;
        const tabSetup = window.CairnmarkChatTabSetup?.activeEnabledSetup?.();
        const activeTabEl = document.querySelector(".chat-tab.is-active");
        const tabEnabled = !!(tabSetup?.enabled) || activeTabEl?.dataset?.tabSetupEnabled === "1";
        const setup = tabSetup?.setup || {};
        const tabAll = setup.history_all ?? setup.historyAll ?? tabSetup?.history_all ?? tabSetup?.historyAll ?? (activeTabEl?.dataset?.tabHistoryAll === "1");
        const tabLimit = setup.history_limit ?? setup.historyLimit ?? tabSetup?.history_limit ?? tabSetup?.historyLimit ?? activeTabEl?.dataset?.tabHistoryLimit;
        if (tabEnabled) {
            if (historyLimitEl.dataset.globalHistoryValue === undefined) {
                historyLimitEl.dataset.globalHistoryValue = historyLimitEl.value;
            }
            if (historySwitch?.dataset.globalHistoryChecked === undefined && historySwitch) {
                historySwitch.dataset.globalHistoryChecked = historySwitch.getAttribute("aria-checked") || "false";
            }
            if (tabAll) {
                historyLimitEl.disabled = true;
                if (historySwitch) {
                    historySwitch.setAttribute("aria-checked", "true");
                    historySwitch.dataset.tabControlled = "true";
                    historySwitch.setAttribute("aria-disabled", "true");
                    historySwitch.style.pointerEvents = "none";
                    historySwitch.style.opacity = "0.55";
                }
            } else {
                if (tabLimit !== undefined && tabLimit !== null && String(tabLimit) !== "") {
                    historyLimitEl.value = String(tabLimit);
                }
                historyLimitEl.disabled = true;
                if (historySwitch) {
                    historySwitch.setAttribute("aria-checked", "false");
                    historySwitch.dataset.tabControlled = "true";
                    historySwitch.setAttribute("aria-disabled", "true");
                    historySwitch.style.pointerEvents = "none";
                    historySwitch.style.opacity = "0.55";
                }
            }
            return;
        }
        if (historyLimitEl.dataset.globalHistoryValue !== undefined) {
            historyLimitEl.value = historyLimitEl.dataset.globalHistoryValue;
            delete historyLimitEl.dataset.globalHistoryValue;
        }
        if (historySwitch) {
            if (historySwitch.dataset.globalHistoryChecked !== undefined) {
                historySwitch.setAttribute("aria-checked", historySwitch.dataset.globalHistoryChecked);
                delete historySwitch.dataset.globalHistoryChecked;
            }
            delete historySwitch.dataset.tabControlled;
            historySwitch.removeAttribute("aria-disabled");
            historySwitch.style.pointerEvents = "";
            historySwitch.style.opacity = "";
        }
        const allPrevious = Boolean(
            historySwitch && historySwitch.getAttribute("aria-checked") === "true"
        );
        historyLimitEl.disabled = allPrevious;
    };

    const syncWeightedHistoryState = () => {
        if (!weightedHistorySwitch) return;
        const tabSetup = window.CairnmarkChatTabSetup?.activeEnabledSetup?.();
        const activeTabEl = document.querySelector(".chat-tab.is-active");
        const tabEnabled = !!(tabSetup?.enabled)
            || activeTabEl?.dataset?.tabSetupEnabled === "1";
        const setup = tabSetup?.setup || {};
        const tabWeighted = setup.weighted_history
            ?? setup.weightedHistory
            ?? (activeTabEl?.dataset?.tabWeightedHistory === "1");
        if (tabEnabled) {
            if (weightedHistorySwitch.dataset.globalWeightedChecked === undefined) {
                weightedHistorySwitch.dataset.globalWeightedChecked =
                    weightedHistorySwitch.getAttribute("aria-checked") || "false";
            }
            weightedHistorySwitch.setAttribute(
                "aria-checked",
                tabWeighted ? "true" : "false"
            );
            weightedHistorySwitch.disabled = true;
            return;
        }
        if (weightedHistorySwitch.dataset.globalWeightedChecked !== undefined) {
            weightedHistorySwitch.setAttribute(
                "aria-checked",
                weightedHistorySwitch.dataset.globalWeightedChecked
            );
            delete weightedHistorySwitch.dataset.globalWeightedChecked;
        }
        weightedHistorySwitch.disabled = false;
    };

    const contextSelection = () => {
        const tabSetup = window.CairnmarkChatTabSetup?.activeEnabledSetup?.();
        const activeTabEl = document.querySelector(".chat-tab.is-active");
        const tabEnabled = !!(tabSetup?.enabled) || activeTabEl?.dataset?.tabSetupEnabled === "1";
        const setup = tabSetup?.setup || {};
        const tabAll = setup.history_all ?? setup.historyAll ?? tabSetup?.history_all ?? tabSetup?.historyAll ?? (activeTabEl?.dataset?.tabHistoryAll === "1");
        const tabLimit = setup.history_limit ?? setup.historyLimit ?? tabSetup?.history_limit ?? tabSetup?.historyLimit ?? activeTabEl?.dataset?.tabHistoryLimit;
        if (tabEnabled) {
            if (tabAll) {
                return { allPrevious: true, historyLimit: String(tabLimit ?? "") };
            }
            if (tabLimit !== undefined && tabLimit !== null && String(tabLimit) !== "") {
                return { allPrevious: false, historyLimit: String(tabLimit) };
            }
        }
        return {
            allPrevious: Boolean(
                historySwitch && historySwitch.getAttribute("aria-checked") === "true"
            ),
            historyLimit: historyLimitEl ? historyLimitEl.value : "",
        };
    };

    const shouldAutoCompact = () => {
        const enabled = Boolean(
            compactSwitch && compactSwitch.getAttribute("aria-checked") === "true"
        );
        return chatContext.shouldAutoCompact(
            contextSelection(),
            enabled,
            compactRequestActive,
            autoCompactThreshold
        );
    };

    const updateAutoCompactTooltip = () => {
        const label = `Auto compact from ${autoCompactThreshold}%`;
        compactSwitch?.setAttribute("aria-label", label);
        compactSwitch?.setAttribute("title", label);
        if (compactTooltip) compactTooltip.textContent = label;
    };

    const openAutoCompactSettings = () => {
        if (!compactSettingsModal) return;
        if (compactThresholdInput) {
            compactThresholdInput.value = String(autoCompactThreshold);
        }
        compactSettingsModal.hidden = false;
        compactThresholdInput?.focus();
    };

    const closeAutoCompactSettings = () => {
        if (compactSettingsModal) compactSettingsModal.hidden = true;
    };

    const saveAutoCompactSettings = async () => {
        const threshold = Number(compactThresholdInput?.value);
        if (!Number.isInteger(threshold) || threshold < 5 || threshold > 100) {
            window.alert("Auto compact threshold must be an integer from 5 to 100.");
            return;
        }
        if (compactSettingsSaveBtn) compactSettingsSaveBtn.disabled = true;
        try {
            const payload = await api.json("/chat/save_compact_settings", {
                method: "POST",
                body: { threshold },
            });
            autoCompactThreshold = Number(payload.threshold) || threshold;
            window.CairnmarkChatCompactSettings = {
                ...(window.CairnmarkChatCompactSettings || {}),
                threshold: autoCompactThreshold,
            };
            updateAutoCompactTooltip();
            closeAutoCompactSettings();
        } catch (error) {
            window.alert(`Auto compact settings could not be saved: ${error}`);
        } finally {
            if (compactSettingsSaveBtn) compactSettingsSaveBtn.disabled = false;
        }
    };

    const updateCompactButtonVisibility = () => {
        if (!compactBtn) return;
        compactBtn.disabled = compactRequestActive
            || !chatContext.canCompact(contextSelection());
    };

    window.addEventListener("cairnmark:tab-setup-changed", () => {
        syncHistoryInputState();
        syncWeightedHistoryState();
        if (typeof updateTokenUsage === "function") updateTokenUsage();
        updateCompactButtonVisibility();
        void refreshEffectiveModelState();
        updateChatRequestJumper();
        void ensureTokenUsageSetupIndicator(true);
    });
    document.addEventListener("click", (event) => {
        if (event.target?.closest?.(".chat-tab")) {
            setTimeout(() => {
                syncHistoryInputState();
                syncWeightedHistoryState();
                if (typeof updateTokenUsage === "function") updateTokenUsage();
                updateCompactButtonVisibility();
                void refreshEffectiveModelState();
                updateChatRequestJumper(getChatRequestMessages().length);
            }, 0);
        }
    });

    const updateTokenUsage = () => {
        if (!tokenUsageEl) return;
        if (forkContextPreviewUser && !forkContextPreviewUser.isConnected) {
            forkContextPreviewUser = null;
            forkContextPreviewButton = null;
        }
        if (forkContextPreviewUser && !forkContextPreviewLocked) {
            const previewPanel = forkContextPreviewUser.closest("[data-chat-tab-panel]");
            if (previewPanel && !previewPanel.classList.contains("is-active")) {
                forkContextPreviewUser = null;
                forkContextPreviewButton = null;
            }
        }
        const normalUsage = chatContext.usage(contextSelection());
        let usage = normalUsage;
        if (forkContextPreviewUser) {
            const preview = new window.CairnmarkChatContextState(
                contextMessagesFromDom(
                    forkContextPreviewUser.closest(".chat-history")
                        || activeChatHistory,
                    {
                        before: forkContextPreviewUser,
                        includeBefore: true,
                        fromLatestCompaction: true,
                    }
                )
            );
            preview.setMaxTokens(chatContext.maxTokens);
            usage = preview.usage({
                ...contextSelection(),
                keepCurrent: true,
            });
        }
        if (usage.max) {
            const { used, max, percent } = usage;
            tokenUsageTextEl.textContent = `${used} / ${max} (${percent}%)`;
            tokenUsageEl.classList.remove(
                "chat-token-usage--ok",
                "chat-token-usage--warn",
                "chat-token-usage--over",
                "chat-token-usage--loading"
            );
            if (contextBarFillEl) {
                contextBarFillEl.classList.remove(
                    "chat-context-bar-fill--ok",
                    "chat-context-bar-fill--warn",
                    "chat-context-bar-fill--over",
                    "chat-context-bar-fill--loading"
                );
            }
            if (percent <= 75) {
                tokenUsageEl.classList.add("chat-token-usage--ok");
                if (contextBarFillEl) contextBarFillEl.classList.add("chat-context-bar-fill--ok");
            } else if (percent <= 95) {
                tokenUsageEl.classList.add("chat-token-usage--warn");
                if (contextBarFillEl) contextBarFillEl.classList.add("chat-context-bar-fill--warn");
            } else {
                tokenUsageEl.classList.add("chat-token-usage--over");
                if (contextBarFillEl) contextBarFillEl.classList.add("chat-context-bar-fill--over");
            }
            if (contextBarFillEl) {
                contextBarFillEl.style.width = `${Math.min(100, Math.max(0, percent))}%`;
            }
        } else {
            if (contextStatus === "checking") {
                tokenUsageTextEl.textContent = "Checking saved n_ctx data...";
            } else if (contextStatus === "missing") {
                tokenUsageTextEl.textContent = sessionCtxMode
                    ? `No n_ctx information for current startup preset (${sessionCtxMode}). Use Set more parameters.`
                    : "No n_ctx information exists. Use Set more parameters to read.";
            } else {
                tokenUsageTextEl.textContent = "Context size unavailable for this model.";
            }
            tokenUsageEl.classList.remove(
                "chat-token-usage--ok",
                "chat-token-usage--warn",
                "chat-token-usage--over",
                "chat-token-usage--loading"
            );
            if (contextStatus === "checking") {
                tokenUsageEl.classList.add("chat-token-usage--loading");
            } else if (contextStatus === "missing") {
                tokenUsageEl.classList.add("chat-token-usage--warn");
            }
            if (contextBarFillEl) {
                contextBarFillEl.style.width = contextStatus === "checking" ? "100%" : "0%";
                contextBarFillEl.classList.remove(
                    "chat-context-bar-fill--ok",
                    "chat-context-bar-fill--warn",
                    "chat-context-bar-fill--over",
                    "chat-context-bar-fill--loading"
                );
                if (contextStatus === "checking") {
                    contextBarFillEl.classList.add("chat-context-bar-fill--loading");
                } else if (contextStatus === "missing") {
                    contextBarFillEl.classList.add("chat-context-bar-fill--warn");
                }
            }
        }
        const normalOverLimit = Boolean(normalUsage.max) && normalUsage.percent > 95;
        if (sendBtn) {
            sendBtn.disabled = normalOverLimit;
            sendBtn.title = normalOverLimit
                ? "The context window not enough to send new message"
                : "";
        }
        updateCompactButtonVisibility();
    };

    window.deleteLastCompacted = async () => {
        try {
            const response = await fetch("/chat/delete_last_compacted", { method: "POST" });
            const data = await response.json();
            if (data.deleted) {
                const last = document.querySelector(".chat-message--compacted:last-of-type");
                if (last) last.remove();
                const idx = chatContext.messages.findLastIndex((m) => m && m.compacted);
                if (idx >= 0) chatContext.messages.splice(idx, 1);
                updateTokenUsage();
            } else {
                window.alert("Delete failed");
            }
        } catch (error) {
            window.alert("Delete failed");
        }
    };
    if (historySwitch) {
        const savedHistoryState =
            (window.CairnmarkChatAttachmentSettings &&
                window.CairnmarkChatAttachmentSettings.send_all_previous) ||
            (window.CairnmarkHistorySettings &&
                window.CairnmarkHistorySettings.send_all_previous);
        if (savedHistoryState) {
            historySwitch.setAttribute("aria-checked", "true");
        } else {
            historySwitch.setAttribute(
                "aria-checked",
                historySwitch.getAttribute("aria-checked") || "false"
            );
        }
        syncHistoryInputState();
        updateTokenUsage();
    }

    historyLimitEl?.addEventListener("input", updateTokenUsage);

    historySwitch?.addEventListener("click", () => {
        if (!historySwitch) return;
        const next = historySwitch.getAttribute("aria-checked") !== "true";
        historySwitch.setAttribute("aria-checked", next ? "true" : "false");
        syncHistoryInputState();
        updateTokenUsage();
        if (api) {
            api.json("/chat/save_attachment_settings", {
                method: "POST",
                body: { send_all_previous: next },
            }).catch((error) => {
                console.error("Failed to save history switch:", error);
            });
        }
    });
    updateTokenUsage();
    const handleCompact = async () => {
        if (!compactBtn || compactRequestActive) return;
        const model = modelSelect?.value || "";
        if (!model) {
            window.alert("Model is required.");
            return;
        }
        const providerReservation = reserveModelProvider(model, "chat-compact");
        if (!providerReservation) return;
        compactRequestActive = true;
        compactBtn.disabled = true;

        const controller = new AbortController();
        let aborted = false;
        const streamResponseContent = Boolean(
            streamResponsesSwitch
            && streamResponsesSwitch.getAttribute("aria-checked") === "true"
        );
        const loadingEl = showLoading(() => {
            aborted = true;
            controller.abort();
        }, { compacted: true, streamContent: streamResponseContent });

        const requestBody = {
            model,
            history_limit: optionalNumber(historyLimitEl, Number.parseInt),
            send_all_previous: Boolean(
                historySwitch && historySwitch.getAttribute("aria-checked") === "true"
            ),
        };

        try {
            const response = await fetch("/chat/compact?stream=1", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "text/event-stream",
                },
                body: JSON.stringify(requestBody),
                signal: controller.signal,
            });
            if (!response.ok) {
                let payload = {};
                try { payload = await response.json(); } catch (error) {}
                throw new Error(payload.error || `HTTP ${response.status}`);
            }
            if (!response.body) throw new Error("Streaming is not supported by this browser.");

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = "";
            let accumulated = "";
            let finalPayload = null;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const events = buffer.split("\n\n");
                buffer = events.pop() || "";
                for (const event of events) {
                    const lines = event.split("\n");
                    for (const line of lines) {
                        if (!line.startsWith("data:")) continue;
                        const raw = line.slice(5).trim();
                        if (!raw) continue;
                        let data;
                        try { data = JSON.parse(raw); } catch (error) { continue; }
                        if (data.type === "status") {
                            if (loadingEl && loadingEl.loadingText) loadingEl.loadingText.textContent = data.text || "thinking…";
                        } else if (data.type === "chunk") {
                            accumulated += data.text || "";
                            if (streamResponseContent) {
                                renderStreamingBubble(loadingEl, accumulated);
                            } else if (loadingEl && loadingEl.tokenCount) {
                                loadingEl.tokenCount.textContent = `${accumulated.length} chars`;
                            }
                        } else if (data.type === "done") {
                            if (streamResponseContent) {
                                renderStreamingBubble(
                                    loadingEl,
                                    accumulated,
                                    { flush: true }
                                );
                            } else if (loadingEl && loadingEl.tokenCount) {
                                loadingEl.tokenCount.textContent = `${accumulated.length} chars`;
                            }
                        } else if (data.type === "result") {
                            finalPayload = data;
                        } else if (data.type === "error") {
                            throw new Error(data.error || "Request failed");
                        }
                    }
                }
            }

            if (aborted) {
                cancelStreamingBubble(loadingEl);
                if (loadingEl && loadingEl.element) loadingEl.element.remove();
                syncEmptyState();
                try { await api.request("/chat/abort", { method: "POST" }); } catch (error) {}
                return;
            }
            cancelStreamingBubble(loadingEl);
            if (loadingEl && loadingEl.element) loadingEl.element.remove();
            if (finalPayload) {
                chatContext.add({
                    input_tokens: finalPayload.input_tokens || 0,
                    output_tokens: finalPayload.output_tokens || 0,
                    compacted: true,
                });
                appendMessage("assistant", finalPayload.response || "", {
                    provider: finalPayload.provider,
                    model: finalPayload.model,
                    time: finalPayload.time,
                    input_tokens: finalPayload.input_tokens,
                    output_tokens: finalPayload.output_tokens,
                    system_prompt: finalPayload.system_prompt,
                    request_body: finalPayload.request_body,
                    message_id: finalPayload.message_id,
                    compacted: true,
                });
                updateTokenUsage();
            } else if (accumulated) {
                appendMessage("assistant", accumulated, { compacted: true });
            }
        } catch (error) {
            cancelStreamingBubble(loadingEl);
            if (loadingEl && loadingEl.element) loadingEl.element.remove();
            if (aborted || (error && error.name === "AbortError")) {
                if (loadingEl && loadingEl.element) loadingEl.element.remove();
                syncEmptyState();
                try { await api.request("/chat/abort", { method: "POST" }); } catch (error2) {}
                return;
            }
            window.alert(`Compact failed: ${error}`);
        } finally {
            processCoordinator?.releaseLocalProvider(providerReservation);
            compactRequestActive = false;
            if (compactBtn) compactBtn.disabled = false;
            updateTokenUsage();
        }
    };

    compactBtn?.addEventListener("click", handleCompact);
    toolCapabilityEl?.addEventListener("click", openMcpSettings);
    toolCapabilityEl?.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        void openToolGlobalSettings();
    });
    toolGlobalSwitch?.addEventListener("click", () => {
        setMcpSwitch(
            toolGlobalSwitch,
            toolGlobalSwitch.getAttribute("aria-checked") !== "true"
        );
    });
    toolGuidanceSwitch?.addEventListener("click", () => {
        setMcpSwitch(
            toolGuidanceSwitch,
            toolGuidanceSwitch.getAttribute("aria-checked") !== "true"
        );
    });
    toolWebpagePreviewSwitch?.addEventListener("click", () => {
        const enabled = toolWebpagePreviewSwitch.getAttribute("aria-checked") !== "true";
        setMcpSwitch(toolWebpagePreviewSwitch, enabled);
        if (toolWebpagePreviewTimeoutInput) {
            toolWebpagePreviewTimeoutInput.disabled = !enabled;
        }
    });
    toolGlobalCloseBtns.forEach((button) => {
        button.addEventListener("click", closeToolGlobalSettings);
    });
    toolGlobalSaveBtn?.addEventListener("click", saveToolGlobalSettings);
    toolGlobalSettingsModal?.addEventListener("click", (event) => {
        if (event.target === toolGlobalSettingsModal) closeToolGlobalSettings();
    });
    mcpSettingsCloseBtns.forEach((button) => {
        button.addEventListener("click", closeMcpSettings);
    });
    mcpSettingsSaveBtn?.addEventListener("click", saveMcpSettings);
    mcpToolsRefreshBtn?.addEventListener("click", refreshMcpTools);
    mcpStatusCheckBtn?.addEventListener("click", checkAllMcpStatuses);
    mcpSettingsModal?.addEventListener("click", (event) => {
        if (event.target === mcpSettingsModal) closeMcpSettings();
    });
    compactSwitch?.addEventListener("click", () => {
        const next = compactSwitch.getAttribute("aria-checked") !== "true";
        compactSwitch.setAttribute("aria-checked", next ? "true" : "false");
    });
    compactSwitch?.addEventListener("contextmenu", (event) => {
        event.preventDefault();
        openAutoCompactSettings();
    });
    compactSettingsCloseBtns.forEach((btn) => {
        btn.addEventListener("click", closeAutoCompactSettings);
    });
    compactSettingsSaveBtn?.addEventListener("click", saveAutoCompactSettings);
    compactSettingsModal?.addEventListener("click", (event) => {
        if (event.target === compactSettingsModal) closeAutoCompactSettings();
    });
    updateAutoCompactTooltip();
    streamResponsesSwitch?.addEventListener("click", () => {
        const next = streamResponsesSwitch.getAttribute("aria-checked") !== "true";
        streamResponsesSwitch.setAttribute("aria-checked", next ? "true" : "false");
    });
    promptCachingSwitch?.addEventListener("click", () => {
        const next = promptCachingSwitch.getAttribute("aria-checked") !== "true";
        promptCachingSwitch.setAttribute("aria-checked", next ? "true" : "false");
    });
    weightedHistorySwitch?.addEventListener("click", () => {
        const next = weightedHistorySwitch.getAttribute("aria-checked") !== "true";
        weightedHistorySwitch.setAttribute("aria-checked", next ? "true" : "false");
    });
    threatDetectionSwitch?.addEventListener("click", () => {
        const next = threatDetectionSwitch.getAttribute("aria-checked") !== "true";
        threatDetectionSwitch.setAttribute("aria-checked", next ? "true" : "false");
    });
    reasoningSwitch?.addEventListener("click", () => {
        const next = reasoningSwitch.getAttribute("aria-checked") !== "true";
        reasoningSwitch.setAttribute("aria-checked", next ? "true" : "false");
        if (reasoningEffort) {
            reasoningEffort.hidden = !next || reasoningEffort.options.length === 0;
        }
    });
    updateTokenUsage();
    sendBtn?.addEventListener("click", handleSend);
    saveBtn?.addEventListener("click", handleSave);
    clearBtn?.addEventListener("click", handleClear);
    importBtn?.addEventListener("click", handleImportChat);
    exportBtn?.addEventListener("click", handleExportChat);
    saveOpenBtn?.addEventListener("click", openSaveModal);
    saveConfirmBtn?.addEventListener("click", handleSaveChat);
    saveCloseBtns.forEach((b) => b.addEventListener("click", closeSaveModal));
    reverseImageCloseBtns.forEach((button) => {
        button.addEventListener("click", closeReverseImageModal);
    });
    reverseImageServiceBtns.forEach((button) => {
        button.addEventListener("click", () => openReverseImageProvider(button));
    });
    reverseImageModal?.addEventListener("click", (event) => {
        if (event.target === reverseImageModal) closeReverseImageModal();
    });
    savedSelect?.addEventListener("change", handleLoadChat);
    replaceBtn?.addEventListener("click", handleReplaceChat);
    deleteBtn?.addEventListener("click", handleDeleteChat);
    savedSpSelect?.addEventListener("change", handleLoadSystemPrompt);
    deleteSpBtn?.addEventListener("click", handleDeleteSystemPrompt);
    saveSpOpenBtn?.addEventListener("click", openSaveSpModal);
    saveSpConfirmBtn?.addEventListener("click", handleSaveSystemPrompt);
    saveSpCloseBtns.forEach((b) => b.addEventListener("click", closeSaveSpModal));
    const effectiveModelSelection = () => {
        const tabSetup = window.CairnmarkChatTabSetup?.activeEnabledSetup?.();
        const setup = tabSetup?.setup || {};
        const tabModel = String(setup.model || "").trim();
        if (tabSetup && tabModel) return tabModel;
        return String(modelSelect?.value || "").trim();
    };

    const refreshEffectiveModelState = async () => {
        const effectiveValue = effectiveModelSelection();
        const parts = effectiveValue.split("::");
        const provider = (parts[0] || "").trim();
        const model = parts.slice(1).join("::").trim();
        await refreshSavedModelState(provider, model);
    };

    const updateMoreParamsButtonState = async () => {
        resetMoreParamsModal();

        const globalValue = modelSelect?.value || "";
        const globalParts = globalValue.split("::");
        const globalProvider = (globalParts[0] || "").trim();
        const globalModel = globalParts.slice(1).join("::").trim();

        await refreshEffectiveModelState();

        const isLocal = globalProvider === "llama.cpp" || globalProvider === "vllm";
        if (!isLocal || !globalModel) {
            if (moreParamsBtn) moreParamsBtn.disabled = true;
            if (moreParamsDisabledSign) moreParamsDisabledSign.hidden = false;
            updateMoreParamsSign();
            return;
        }
        if (moreParamsBtn) moreParamsBtn.disabled = false;
        if (moreParamsDisabledSign) moreParamsDisabledSign.hidden = true;
        updateMoreParamsSign();
    };

    moreParamsBtn?.addEventListener("click", openMoreParamsModal);
    moreParamsDeleteBtn?.addEventListener("click", handleDeleteMoreParams);
    moreParamsSaveModelBtn?.addEventListener("click", handleSaveMoreParamsModel);
    mineruCloseBtns.forEach((btn) => btn.addEventListener("click", closeMineruSettings));
    mineruSaveBtn?.addEventListener("click", saveMineruSettings);
    mineruModal?.addEventListener("click", (event) => {
        if (event.target === mineruModal) closeMineruSettings();
    });
    moreParamsCloseBtns.forEach((b) => b.addEventListener("click", () => {
        resetMoreParamsModal();
        closeMoreParamsModal();
    }));
    moreParamsSaveBtn?.addEventListener("click", closeMoreParamsModal);
    moreParamsModal?.addEventListener("click", (event) => {
        if (event.target === moreParamsModal) {
            resetMoreParamsModal();
            closeMoreParamsModal();
        }
    });
    const updateForkButtonTooltips = () => {
        const selectedOption = modelSelect && modelSelect.selectedOptions && modelSelect.selectedOptions[0];
        const modelName = (
            (selectedOption && selectedOption.dataset && selectedOption.dataset.modelName) ||
            (selectedOption && (selectedOption.textContent || "").trim()) ||
            (modelSelect && modelSelect.value) ||
            ""
        ).trim();
        const tooltip = modelName
            ? `Answer again below with ${modelName} and the current settings`
            : "Answer again below with the current settings";
        document.querySelectorAll(".chat-user-fork-button").forEach((btn) => {
            btn.title = tooltip;
            btn.setAttribute("aria-label", tooltip);
        });
    };

    const previewForkContext = (userMessageEl, button) => {
        if (!userMessageEl) return;
        forkContextPreviewUser = userMessageEl;
        forkContextPreviewButton = button || null;
        updateTokenUsage();
    };

    const clearForkContextPreview = (button = null) => {
        if (forkContextPreviewLocked) return;
        if (button && forkContextPreviewButton && forkContextPreviewButton !== button) {
            return;
        }
        forkContextPreviewUser = null;
        forkContextPreviewButton = null;
        updateTokenUsage();
    };

    const releaseForkContextPreview = (button) => {
        if (button && forkContextPreviewButton !== button) return;
        forkContextPreviewLocked = false;
        if (button && button.isConnected && button.matches(":hover")) return;
        const hovered = document.querySelector(".chat-user-fork-button:hover");
        if (hovered) {
            const userMessageEl = hovered.closest(".chat-message--user");
            if (userMessageEl) {
                previewForkContext(userMessageEl, hovered);
                return;
            }
        }
        clearForkContextPreview();
    };

    document.addEventListener("mouseover", (event) => {
        if (forkContextPreviewLocked || !(event.target instanceof Element)) return;
        const button = event.target.closest(".chat-user-fork-button");
        if (!button || button.contains(event.relatedTarget)) return;
        const userMessageEl = button.closest(".chat-message--user");
        if (userMessageEl) previewForkContext(userMessageEl, button);
    });

    document.addEventListener("mouseout", (event) => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest(".chat-user-fork-button");
        if (!button || button.contains(event.relatedTarget)) return;
        clearForkContextPreview(button);
    });

    const translationPanel = document.querySelector("[data-chat-translation-panel]");
    const translationSource = document.querySelector("[data-chat-translation-source]");
    const translationTarget = document.querySelector("[data-chat-translation-target]");
    const translationSwapBtn = document.querySelector("[data-chat-translation-swap]");
    const translationLangCache = new Map();
    const TRANSLATION_LANGS_STORAGE_KEY = "cairnmark.chat.translationLangs";

    const readSavedTranslationLangs = () => {
        try {
            const raw = localStorage.getItem(TRANSLATION_LANGS_STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : null;
            return (parsed && typeof parsed === "object") ? parsed : {};
        } catch (_error) {
            return {};
        }
    };

    const saveTranslationLangs = () => {
        if (!selectedModelIsTranslation()) return;
        try {
            localStorage.setItem(TRANSLATION_LANGS_STORAGE_KEY, JSON.stringify({
                source_lang_code: translationSource?.value || "",
                target_lang_code: translationTarget?.value || "",
            }));
        } catch (_error) {
            // Ignore storage errors.
        }
    };

    const getSelectedModelInfo = () => {
        const modelValue = modelSelect?.value || "";
        const parts = modelValue.split("::");
        const provider = (parts[0] || "").trim();
        const model = parts.slice(1).join("::").trim() || ((modelSelect?.selectedOptions?.[0]?.textContent || "").trim());
        return { provider, model, modelValue };
    };

    const selectedModelIsTranslation = () => {
        const opt = modelSelect?.selectedOptions?.[0];
        return opt?.dataset?.modelFeatureTranslation === "true";
    };

    const populateTranslationSelect = (select, languages, preferredCodes) => {
        if (!select) return;
        const current = select.value;
        select.replaceChildren();
        const entries = Object.entries(languages || {}).sort((a, b) => {
            const an = String(a[1] || a[0]).toLocaleLowerCase();
            const bn = String(b[1] || b[0]).toLocaleLowerCase();
            if (an !== bn) return an.localeCompare(bn);
            return String(a[0]).localeCompare(String(b[0]));
        });
        entries.forEach(([code, name]) => {
            const option = document.createElement("option");
            option.value = code;
            const label = String(name || code).trim();
            option.textContent = label === code ? code : `${label} (${code})`;
            select.appendChild(option);
        });
        const preferred = [current, ...(preferredCodes || [])].filter(Boolean);
        const found = preferred.find((code) => entries.some(([value]) => value === code));
        if (found) select.value = found;
    };

    const syncTranslationPanel = async () => {
        if (!translationPanel) return;
        const isTranslation = selectedModelIsTranslation();
        translationPanel.hidden = !isTranslation;
        if (!isTranslation) return;
        const { provider, model, modelValue } = getSelectedModelInfo();
        if (!provider || !model) return;
        let languages = translationLangCache.get(modelValue);
        if (!languages) {
            try {
                const payload = await api.request(
                    `/setup_models/model_params?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(model)}`
                );
                languages = (payload && payload.languages && typeof payload.languages === "object")
                    ? payload.languages
                    : {};
                translationLangCache.set(modelValue, languages);
            } catch (error) {
                languages = {};
            }
        }
        const savedLangs = readSavedTranslationLangs();
        populateTranslationSelect(translationSource, languages, [savedLangs.source_lang_code, "en", "en-US", "en-GB"]);
        populateTranslationSelect(translationTarget, languages, [savedLangs.target_lang_code, "de-DE", "de", "en"]);
    };

    translationSwapBtn?.addEventListener("click", () => {
        if (!translationSource || !translationTarget) return;
        const sourceValue = translationSource.value;
        translationSource.value = translationTarget.value;
        translationTarget.value = sourceValue;
    });

    modelSelect?.addEventListener("change", () => { void syncTranslationPanel(); });
    void syncTranslationPanel();

    modelSelect?.addEventListener("change", updateForkButtonTooltips);
    modelSelect?.addEventListener("change", updateMoreParamsButtonState);
    saveSpNameInput?.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            handleSaveSystemPrompt();
        }
    });

    inputEl?.addEventListener("keydown", (event) => {
        if (event.key === "ArrowUp") {
            if ((inputEl.value || "").length > 0) {
                return;
            }
            const scope = activeChatHistory || document;
            const userContents = scope.querySelectorAll(".chat-message--user .chat-content");
            const lastUserContent = userContents.length
                ? userContents[userContents.length - 1]
                : null;
            if (lastUserContent) {
                event.preventDefault();
                inputEl.value =
                    lastUserContent.getAttribute("data-raw") ||
                    lastUserContent.textContent ||
                    "";
                inputEl.focus();
                const cursor = inputEl.value.length;
                inputEl.setSelectionRange(cursor, cursor);
            }
            return;
        }
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        }
    });

    const clearSavedSystemPrompt = () => {
        if (savedSpSelect && savedSpSelect.value !== "") {
            savedSpSelect.value = "";
            savedSpSelect.dispatchEvent(new Event("change", { bubbles: true }));
        }
    };
    systemPromptEl?.addEventListener("input", clearSavedSystemPrompt);
    systemPromptEl?.addEventListener("change", clearSavedSystemPrompt);
    document.addEventListener("click", (event) => {
        const useModelButton = event.target.closest("[data-chat-use-model]");
        if (useModelButton) {
            const provider = useModelButton.getAttribute("data-provider")?.trim() || "";
            const model = useModelButton.getAttribute("data-model")?.trim() || "";
            const optionValue = `${provider}::${model}`;
            const option = [...(modelSelect?.options || [])].find(
                (item) => item.value.trim() === optionValue
            );
            if (!option) {
                window.alert(`The selected model ${model} not available on the model selector list`);
                return;
            }
            modelSelect.value = option.value;
            modelSelect.dispatchEvent(new Event("change", { bubbles: true }));
            return;
        }
        const icon = event.target.closest(".chat-prompt-icon");
        if (!icon) return;
        if (icon.getAttribute("data-action") === "request-body") {
            const raw = icon.getAttribute("data-request-body") || "";
            let body = {};
            try {
                body = raw ? JSON.parse(raw) : {};
            } catch (error) {
                body = { raw: raw };
            }
            openRequestBodyModal(body);
            return;
        }
        openPromptModal(icon.getAttribute("data-system-prompt") || "");
    });
    promptCloseBtns.forEach((b) => b.addEventListener("click", closePromptModal));
    promptModal?.addEventListener("click", (event) => {
        if (event.target === promptModal) closePromptModal();
    });
    requestBodyCloseBtns.forEach((b) => b.addEventListener("click", closeRequestBodyModal));
    requestBodyModal?.addEventListener("click", (event) => {
        if (event.target === requestBodyModal) closeRequestBodyModal();
    });

    const savedModel = modelSelect?.dataset?.savedModel?.trim();
    let modelStateInitialized = false;
    if (savedModel && modelSelect) {
        const option = [...modelSelect.options].find((o) => o.value.trim() === savedModel);
        if (option) {
            modelSelect.value = savedModel;
            modelSelect.dispatchEvent(new Event("change", { bubbles: true }));
            modelStateInitialized = true;
        }
    }
    void loadParameterHelp();
    void loadToolGlobalState();
    renderMediaUploads(null);
    document.querySelectorAll("[data-generated-document-name]").forEach((link) => {
        bindGeneratedDocumentPreview(
            link,
            link.dataset.generatedDocumentName || ""
        );
    });
    toolScopeToggle?.addEventListener("click", () => {
        setToolScopeExpanded(
            toolScopeToggle.getAttribute("aria-expanded") !== "true"
        );
    });
    document.addEventListener("click", (event) => {
        if (!toolSubserviceDropdown || toolSubserviceDropdown.hidden) return;
        const target = event.target;
        if (!(target instanceof Element)) return;
        if (
            toolSubserviceDropdown.contains(target)
            || target.closest(".chat-tool-scope-name")
        ) {
            return;
        }
        closeToolSubserviceDropdown();
    });
    toolAutomaticScopeSwitch?.addEventListener("click", () => {
        setMcpSwitch(
            toolAutomaticScopeSwitch,
            toolAutomaticScopeSwitch.getAttribute("aria-checked") !== "true"
        );
    });
    if (!modelStateInitialized) setTimeout(updateMoreParamsButtonState, 0);
    updateForkButtonTooltips();

    document.addEventListener("click", (event) => {
        const forkBtn = event.target && event.target.closest
            ? event.target.closest(".chat-user-fork-button")
            : null;
        if (!forkBtn) return;
        const userMessageEl = forkBtn.closest(".chat-message--user");
        if (!userMessageEl) return;
        forkContextPreviewLocked = true;
        previewForkContext(userMessageEl, forkBtn);
        Promise.resolve(handleForkResponse(userMessageEl)).finally(() => {
            releaseForkContextPreview(forkBtn);
        });
    });

    const groupPersistedResponseTabs = () => {
        document.querySelectorAll(".chat-history").forEach((history) => {
            const assistants = Array.from(history.querySelectorAll(".chat-message--assistant"));
            const groups = new Map();
            for (const el of assistants) {
                if (el.closest(".chat-response-tabs")) continue;
                const parent = parseInt(el.dataset.parent || "0", 10) || 0;
                if (!parent) continue;
                if (!groups.has(parent)) groups.set(parent, []);
                groups.get(parent).push(el);
            }
            for (const [, els] of groups) {
                if (els.length < 2) continue;
                const first = els[0];
                const prevUserBeforeMove =
                    first.previousElementSibling
                    && first.previousElementSibling.classList.contains("chat-message--user")
                        ? first.previousElementSibling
                        : null;
                const userEl = document.querySelector(
                    `.chat-message--user[data-message-id="${first.dataset.parent || ""}"]`
                ) || prevUserBeforeMove;
                const userId = userEl && userEl.dataset ? userEl.dataset.messageId : "";
                const converted = convertAssistantToResponseTabs(first, userId);
                const bar = converted.bar;
                const panels = converted.panels;
                const tabsRoot = converted.tabsRoot;
                if (userId && !tabsRoot.dataset.userMessageId) {
                    tabsRoot.dataset.userMessageId = String(userId);
                }
                const firstRole = first.querySelector(".chat-role");
                let firstModel = "";
                if (firstRole) {
                    const parts = String(firstRole.textContent || "").split("::");
                    firstModel = (parts[parts.length - 1] || "").trim();
                }
                const firstTab = bar.querySelector(".chat-response-tab");
                if (firstTab) {
                    firstTab.title = firstModel
                        ? `Used ${firstModel} model.`
                        : firstTab.title;
                    firstTab.setAttribute("aria-label", firstTab.title);
                }
                for (let i = 1; i < els.length; i++) {
                    const el = els[i];
                    const newIndex = bar.querySelectorAll(".chat-response-tab").length;
                    const newPanel = document.createElement("div");
                    newPanel.className = "chat-response-tab-panel";
                    newPanel.dataset.responseTab = String(newIndex);
                    panels.appendChild(newPanel);
                    newPanel.appendChild(el);
                    const tabBtn = document.createElement("button");
                    tabBtn.type = "button";
                    tabBtn.className = "chat-response-tab";
                    tabBtn.dataset.responseTab = String(newIndex);
                    tabBtn.textContent = `Response ${newIndex + 1}`;
                    const roleEl = el.querySelector(".chat-role");
                    let model = "";
                    if (roleEl) {
                        const parts = String(roleEl.textContent || "").split("::");
                        model = (parts[parts.length - 1] || "").trim();
                    }
                    tabBtn.title = model ? `Used ${model} model.` : "Used response model.";
                    tabBtn.setAttribute("aria-label", tabBtn.title);
                    bar.appendChild(tabBtn);
                }
                const defaultId = userEl && userEl.dataset
                    ? (userEl.dataset.defaultResponse || "0")
                    : "0";
                let defaultIdx = "0";
                if (defaultId && defaultId !== "0") {
                    panels.querySelectorAll(".chat-response-tab-panel").forEach((p) => {
                        const a = p.querySelector(".chat-message--assistant");
                        if (a && a.dataset.messageId === defaultId) {
                            defaultIdx = p.dataset.responseTab;
                        }
                    });
                }
                bar.querySelectorAll(".chat-response-tab").forEach((t) => {
                    t.classList.toggle("is-active", t.dataset.responseTab === defaultIdx);
                });
                panels.querySelectorAll(".chat-response-tab-panel").forEach((p) => {
                    p.classList.toggle("is-active", p.dataset.responseTab === defaultIdx);
                });
            }
        });
    };
    groupPersistedResponseTabs();
    syncAssistantDeleteButtons();
    if (typeof rebuildChatContextFromDom === "function") {
        rebuildChatContextFromDom();
        updateTokenUsage();
    }

    window.addEventListener("message", (event) => {
        const data = event.data || {};
        if (!data || data.type !== "cairnmark-code-preview-height") return;
        document.querySelectorAll(".chat-code-block-preview iframe").forEach((frame) => {
            if (frame.contentWindow === event.source) {
                const isFull = frame.dataset.fullDoc !== "false";
                const minH = isFull ? 120 : 400;
                const maxH = 1000;
                const reported = Number(data.height);
                if (Number.isFinite(reported) && reported > 0) {
                    const h = Math.max(minH, Math.min(maxH, Math.ceil(reported + 20)));
                    frame.style.height = `${h}px`;
                }
                frame.style.minHeight = `${minH}px`;
            }
        });
    });

    let codeExtensionMapPromise = null;
    const getCodeExtensionMap = () => {
        if (!codeExtensionMapPromise) {
            codeExtensionMapPromise = fetch("/static/code_extensions.json", { cache: "force-cache" })
                .then((response) => (response.ok ? response.json() : {}))
                .catch(() => ({}));
        }
        return codeExtensionMapPromise;
    };

    const saveCodeBlockText = async (code, lang) => {
        const normalized = String(lang || "text").toLowerCase().trim() || "text";
        const extMap = await getCodeExtensionMap();
        const rawExt = String(extMap[normalized] || "txt").trim() || "txt";
        const specialFilenames = new Set(["Dockerfile", "Makefile"]);
        const treatAsFilename = specialFilenames.has(rawExt)
            || (!rawExt.includes(".") && /^[A-Z]/.test(rawExt) && rawExt === rawExt[0].toUpperCase() + rawExt.slice(1) && !/^[a-z0-9]+$/.test(rawExt) && !/^[A-Z0-9]+$/.test(rawExt));
        const ext = treatAsFilename ? "txt" : rawExt.replace(/^\.+/, "");
        const suggestedName = treatAsFilename ? rawExt : `code.${ext}`;
        const pickerTypes = treatAsFilename
            ? [{ description: `${normalized} source`, accept: { "text/plain": [".txt"] } }]
            : [{ description: `${normalized} source`, accept: { "text/plain": [`.${ext}`] } }];
        const blob = new Blob([code], { type: "text/plain;charset=utf-8" });

        if (typeof window.showSaveFilePicker === "function") {
            try {
                const handle = await window.showSaveFilePicker({
                    suggestedName,
                    types: pickerTypes,
                });
                const writable = await handle.createWritable();
                await writable.write(blob);
                await writable.close();
                return "saved";
            } catch (error) {
                if (error?.name === "AbortError") return "cancelled";
                throw error;
            }
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = suggestedName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        return "saved";
    };

    const stripLeakedThinkTags = (value) => String(value || "")
        .replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, "")
        .replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi, "")
        .trim();

    const extractSvgSources = (value) => {
        let text = stripLeakedThinkTags(String(value || ""));
        text = text.replace(/^```[a-zA-Z0-9_-]*\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
        const matches = [];
        const re = /<svg\b[\s\S]*?<\/svg>/gi;
        let match;
        while ((match = re.exec(text)) !== null) {
            matches.push(match[0].trim());
        }
        if (matches.length > 0) return matches;
        return text ? [text] : [""];
    };

    const repairSvgSource = (value) => extractSvgSources(value).join("\n\n");

    const htmlCodePreviewCache = new Map();
    const htmlCodePreviewInflight = new Map();

    const htmlCodePreviewKey = (messageId, blockIndex) => `${messageId}:${blockIndex}`;

    const ensureHtmlCodePreview = async (button) => {
        const block = button.closest(".chat-code-block");
        const message = button.closest(".chat-message--assistant");
        const messageId = Number.parseInt(message?.dataset.messageId || "", 10);
        const blockIndex = Number.parseInt(
            button.dataset.htmlPreviewIndex ?? block?.dataset.htmlPreviewIndex ?? "",
            10
        );
        if (!Number.isInteger(messageId) || !Number.isInteger(blockIndex) || blockIndex < 0) {
            throw new Error("HTML preview target not found.");
        }
        const cacheKey = htmlCodePreviewKey(messageId, blockIndex);
        if (htmlCodePreviewCache.has(cacheKey)) {
            return htmlCodePreviewCache.get(cacheKey);
        }
        if (htmlCodePreviewInflight.has(cacheKey)) {
            return htmlCodePreviewInflight.get(cacheKey);
        }
        const request = api.json("/chat/html_preview", {
            method: "POST",
            body: {
                message_id: messageId,
                block_index: blockIndex,
                tab_uuid: window.getActiveTabUuid?.() || "",
            },
        }).then((payload) => {
            htmlCodePreviewCache.set(cacheKey, payload);
            return payload;
        }).finally(() => {
            htmlCodePreviewInflight.delete(cacheKey);
        });
        htmlCodePreviewInflight.set(cacheKey, request);
        return request;
    };

    const saveHtmlCodePreview = async (payload) => {
        const filename = payload?.filename || "html-preview.jpg";
        const downloadUrl = payload?.download_url || `/chat/preview/${encodeURIComponent(filename)}?download=1`;
        if (typeof window.showSaveFilePicker === "function") {
            try {
                const handle = await window.showSaveFilePicker({
                    suggestedName: filename,
                    types: [{
                        description: "JPEG image",
                        accept: { "image/jpeg": [".jpg", ".jpeg"] },
                    }],
                });
                const response = await fetch(downloadUrl, { cache: "no-store" });
                if (!response.ok) {
                    throw new Error("Image download failed.");
                }
                const writable = await handle.createWritable();
                await writable.write(await response.blob());
                await writable.close();
                return "saved";
            } catch (error) {
                if (error?.name === "AbortError") return "cancelled";
                throw error;
            }
        }
        const link = document.createElement("a");
        link.href = downloadUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        return "saved";
    };

    const showHtmlPreviewSpinner = (button) => {
        if (!button || button.querySelector(".chat-spinner")) return;
        if (!button.dataset.previewOriginal) {
            button.dataset.previewOriginal = button.innerHTML;
        }
        button.innerHTML = '<span class="chat-spinner" aria-hidden="true"></span>';
        button.disabled = true;
    };

    const hideHtmlPreviewSpinner = (button) => {
        if (!button) return;
        if (button.dataset.previewOriginal) {
            button.innerHTML = button.dataset.previewOriginal;
            delete button.dataset.previewOriginal;
        }
        button.disabled = false;
    };

    const isHtmlPreviewCached = (button) => {
        const block = button.closest(".chat-code-block");
        const message = button.closest(".chat-message--assistant");
        const messageId = Number.parseInt(message?.dataset.messageId || "", 10);
        const blockIndex = Number.parseInt(
            button.dataset.htmlPreviewIndex ?? block?.dataset.htmlPreviewIndex ?? "",
            10
        );
        if (!Number.isInteger(messageId) || !Number.isInteger(blockIndex)) return false;
        return htmlCodePreviewCache.has(htmlCodePreviewKey(messageId, blockIndex));
    };

    let activeHtmlPreviewButton = null;

    document.addEventListener("mouseover", async (event) => {
        const button = event.target.closest(".chat-code-block-html-preview");
        if (!button || button.contains(event.relatedTarget)) return;
        activeHtmlPreviewButton = button;
        const shouldSpin = !isHtmlPreviewCached(button);
        if (shouldSpin) showHtmlPreviewSpinner(button);
        try {
            const payload = await ensureHtmlCodePreview(button);
            if (shouldSpin) hideHtmlPreviewSpinner(button);
            if (activeHtmlPreviewButton !== button || !button.isConnected) return;
            showWebpagePreview(button, { filename: payload.filename }, { fixedHeight: 400 });
        } catch (error) {
            if (shouldSpin) hideHtmlPreviewSpinner(button);
            if (activeHtmlPreviewButton === button) {
                hideWebpagePreview();
            }
        }
    });

    document.addEventListener("mouseout", (event) => {
        const button = event.target.closest(".chat-code-block-html-preview");
        if (!button || button.contains(event.relatedTarget)) return;
        if (activeHtmlPreviewButton === button) {
            activeHtmlPreviewButton = null;
        }
        hideWebpagePreview();
    });

    document.addEventListener("focusin", async (event) => {
        const button = event.target.closest(".chat-code-block-html-preview");
        if (!button) return;
        activeHtmlPreviewButton = button;
        const shouldSpin = !isHtmlPreviewCached(button);
        if (shouldSpin) showHtmlPreviewSpinner(button);
        try {
            const payload = await ensureHtmlCodePreview(button);
            if (shouldSpin) hideHtmlPreviewSpinner(button);
            if (activeHtmlPreviewButton !== button || !button.isConnected) return;
            showWebpagePreview(button, { filename: payload.filename }, { fixedHeight: 400 });
        } catch (error) {
            if (shouldSpin) hideHtmlPreviewSpinner(button);
            if (activeHtmlPreviewButton === button) {
                hideWebpagePreview();
            }
        }
    });

    document.addEventListener("focusout", (event) => {
        const button = event.target.closest(".chat-code-block-html-preview");
        if (!button) return;
        if (activeHtmlPreviewButton === button) {
            activeHtmlPreviewButton = null;
        }
        hideWebpagePreview();
    });

    document.addEventListener("click", async (event) => {
        const feedbackBtn = event.target.closest(".chat-feedback-btn");
        if (feedbackBtn && !feedbackBtn.dataset.feedbackBound) {
            const msg = feedbackBtn.closest(".chat-message--assistant");
            if (!msg) return;
            const value = Number(feedbackBtn.dataset.feedback || 0) ? 1 : 0;
            msg.dataset.feedback = String(value);
            msg.querySelectorAll(".chat-feedback-btn").forEach((btn) => {
                btn.classList.toggle(
                    "is-active",
                    String(btn.dataset.feedback) === String(value)
                );
            });
            if (typeof rebuildChatContextFromDom === "function") {
                rebuildChatContextFromDom();
                updateTokenUsage();
            }
            const messageId = msg.dataset.messageId;
            if (messageId) {
                try {
                    await api.json("/chat/set_feedback", {
                        method: "POST",
                        body: { message_id: messageId, feedback: value },
                    });
                } catch (error) {
                }
            }
            return;
        }
        const showBtn = event.target.closest(".chat-code-block-show");
        if (showBtn) {
            const block = showBtn.closest(".chat-code-block");
            if (!block) return;
            const pre = block.querySelector("pre");
            const preview = block.querySelector(".chat-code-block-preview");
            const codeEl = block.querySelector("code");
            if (!pre || !preview || !codeEl) return;
            const accordionBtn = block.querySelector(".chat-code-block-accordion");
            const isSvg = block.dataset.svgPreview === "true";
            const showingCode = showBtn.textContent === "Code";
            if (showingCode) {
                preview.hidden = true;
                pre.hidden = false;
                showBtn.textContent = "Show";
                showBtn.classList.remove("is-active");
                showBtn.setAttribute("aria-label", isSvg ? "Show rendered SVG" : "Show rendered HTML");
                if (accordionBtn) accordionBtn.disabled = false;
                return;
            }
            if (!preview.dataset.rendered) {
                const raw = codeEl.textContent || "";
                if (isSvg) {
                    const svgSources = extractSvgSources(raw);
                    preview.innerHTML = "";
                    const container = document.createElement("div");
                    container.className = svgSources.length > 1
                        ? "chat-code-block-svg-gallery"
                        : "chat-code-block-svg-single";
                    svgSources.forEach((svgSource, index) => {
                        const img = document.createElement("img");
                        img.className = "chat-code-block-svg-image";
                        img.alt = svgSources.length > 1 ? `Rendered SVG preview ${index + 1}` : "Rendered SVG preview";
                        const sizeMatchH = svgSource.match(/\bheight\s*=\s*["']([0-9.]+)/i);
                        const vb = svgSource.match(/\bviewBox\s*=\s*["']\s*[0-9.\-]+\s+[0-9.\-]+\s+([0-9.]+)\s+([0-9.]+)/i);
                        const intrinsicH = sizeMatchH ? Number(sizeMatchH[1]) : (vb ? Number(vb[2]) : 0);
                        let displayH = 200;
                        if (intrinsicH > 0) {
                            displayH = Math.min(400, Math.max(200, intrinsicH));
                        }
                        img.style.height = `${displayH}px`;
                        img.style.minHeight = `${displayH}px`;
                        img.style.maxHeight = `${displayH}px`;
                        img.style.width = "auto";
                        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgSource || raw)}`;
                        container.appendChild(img);
                    });
                    preview.appendChild(container);
                    preview.dataset.rendered = "true";
                } else {
                    const htmlSource = sanitizeRemoteUrlsInHtml(
                        stripLeakedThinkTags(raw)
                            .replace(/^```[a-zA-Z0-9_-]*\s*\n?/i, "")
                            .replace(/\n?```\s*$/i, "")
                            .trim() || raw
                    );
                    const isFull =
                        /<!doctype/i.test(htmlSource)
                        || /<html[\s>]/i.test(htmlSource)
                        || /<body[\s>]/i.test(htmlSource)
                        || /<head[\s>]/i.test(htmlSource);
                const frame = document.createElement("iframe");
                frame.setAttribute("sandbox", "allow-scripts");
                frame.setAttribute("loading", "lazy");
                frame.setAttribute("title", "HTML preview");
                frame.dataset.fullDoc = isFull ? "true" : "false";
                frame.style.minHeight = isFull ? "120px" : "400px";
                const resizeScript =
                    `<script>function __cmReport(){var h=Math.max(document.body?document.body.scrollHeight:0,document.documentElement?document.documentElement.scrollHeight:0,120);parent.postMessage({type:'cairnmark-code-preview-height',height:h},'*');}` +
                    `window.addEventListener('load',__cmReport);setTimeout(__cmReport,50);setTimeout(__cmReport,250);setTimeout(__cmReport,1000);setTimeout(__cmReport,2000);` +
                    `if(window.ResizeObserver){new ResizeObserver(__cmReport).observe(document.body||document.documentElement);}<\/script>`;
                let srcdoc;
                if (isFull) {
                    srcdoc = htmlSource;
                    if (/<head[\s>]/i.test(srcdoc)) {
                        srcdoc = srcdoc.replace(/<head([\s>])/i, '<head$1<base target="_blank">');
                    } else if (/<html[\s>]/i.test(srcdoc)) {
                        srcdoc = srcdoc.replace(/<html([\s>])/i, '<html$1<head><base target="_blank"></head>');
                    }
                    if (/<\/body>/i.test(srcdoc)) {
                        srcdoc = srcdoc.replace(/<\/body>/i, `${resizeScript}</body>`);
                    } else if (/<\/html>/i.test(srcdoc)) {
                        srcdoc = srcdoc.replace(/<\/html>/i, `${resizeScript}</html>`);
                    } else {
                        srcdoc += resizeScript;
                    }
                } else {
                    srcdoc =
                        `<!DOCTYPE html><html><head><meta charset="UTF-8"><base target="_blank">` +
                        `<style>html,body{margin:0;padding:0;}</style>` +
                        `</head><body>${htmlSource}${resizeScript}</body></html>`;
                }
                frame.srcdoc = srcdoc;
                preview.innerHTML = "";
                preview.appendChild(frame);
                preview.dataset.rendered = "true";
                }
            }
            preview.hidden = false;
            pre.hidden = true;
            showBtn.textContent = "Code";
            showBtn.classList.add("is-active");
            showBtn.setAttribute("aria-label", "Show code");
            if (accordionBtn) accordionBtn.disabled = true;
            return;
        }

        const openBtn = event.target.closest(".chat-code-block-open");
        if (openBtn) {
            const block = openBtn.closest(".chat-code-block");
            const codeEl = block ? block.querySelector("code") : null;
            if (!codeEl) return;
            const html = sanitizeRemoteUrlsInHtml(codeEl.textContent || "");
            const blob = new Blob([html], { type: "text/html;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            window.open(url, "_blank", "noopener");
            setTimeout(() => URL.revokeObjectURL(url), 60000);
            return;
        }

        const htmlPreviewBtn = event.target.closest(".chat-code-block-html-preview");
        if (htmlPreviewBtn) {
            const shouldSpin = !isHtmlPreviewCached(htmlPreviewBtn);
            const originalContent = htmlPreviewBtn.dataset.previewOriginal || htmlPreviewBtn.innerHTML;
            if (shouldSpin) showHtmlPreviewSpinner(htmlPreviewBtn);
            try {
                const payload = await ensureHtmlCodePreview(htmlPreviewBtn);
                if (shouldSpin) hideHtmlPreviewSpinner(htmlPreviewBtn);
                const result = await saveHtmlCodePreview(payload);
                if (result === "cancelled") {
                    return;
                }
            } catch (error) {
                if (shouldSpin) hideHtmlPreviewSpinner(htmlPreviewBtn);
                htmlPreviewBtn.textContent = "Failed";
                setTimeout(() => {
                    htmlPreviewBtn.innerHTML = originalContent;
                }, 1500);
            }
            return;
        }

        const accordionBtn = event.target.closest(".chat-code-block-accordion");
        if (accordionBtn) {
            const block = accordionBtn.closest(".chat-code-block");
            if (!block || accordionBtn.disabled) return;
            const collapsed = block.classList.toggle("is-collapsed");
            accordionBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
            accordionBtn.setAttribute("aria-label", collapsed ? "Expand code" : "Collapse code");
            accordionBtn.title = collapsed ? "Expand code" : "Collapse code";
            return;
        }

        const saveBtn = event.target.closest(".chat-code-block-save");
        if (saveBtn) {
            const block = saveBtn.closest(".chat-code-block");
            const codeEl = block ? block.querySelector("code") : null;
            if (!codeEl) return;
            const text = codeEl.textContent || "";
            const lang = block ? (block.dataset.codeLang || "text") : "text";
            const oldLabel = saveBtn.textContent;
            try {
                const result = await saveCodeBlockText(text, lang);
                if (result === "cancelled") {
                    return;
                }
                saveBtn.textContent = "Saved";
                saveBtn.classList.add("is-saved");
            } catch (error) {
                saveBtn.textContent = "Failed";
            }
            setTimeout(() => {
                saveBtn.textContent = oldLabel || "Save";
                saveBtn.classList.remove("is-saved");
            }, 1500);
            return;
        }

        const tableExportBtn = event.target.closest(".chat-table-export-btn");
        if (tableExportBtn) {
            await window.CairnmarkTableTools.exportFromButton(tableExportBtn);
            return;
        }

        const copyBtn = event.target.closest(".chat-code-block-copy");
        if (!copyBtn) return;
        const block = copyBtn.closest(".chat-code-block");
        const codeEl = block ? block.querySelector("code") : null;
        if (!codeEl) return;
        const text = codeEl.textContent || "";
        try {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = "Copied";
            copyBtn.classList.add("is-copied");
        } catch (error) {
            copyBtn.textContent = "Failed";
        }
        setTimeout(() => {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("is-copied");
        }, 1500);
    });
    const loraSetupButton = document.querySelector("[data-chat-lora-setup]");
    const loraModal = document.querySelector("[data-chat-lora-modal]");
    const loraModelNameEl = document.querySelector("[data-chat-lora-model-name]");
    const loraStatusEl = document.querySelector("[data-chat-lora-status]");
    const loraStatusTextEl = document.querySelector("[data-chat-lora-status-text]");
    const loraListEl = document.querySelector("[data-chat-lora-list]");
    const loraSaveButton = document.querySelector("[data-chat-lora-save]");
    const loraReloadButton = document.querySelector("[data-chat-lora-reload]");
    const chatModelSelect = document.querySelector("[data-chat-model]");

    const getSelectedChatModel = () => {
        const option = chatModelSelect?.selectedOptions?.[0];
        if (!option) return { provider: "", model: "", label: "" };
        const raw = String(option.value || "");
        const parts = raw.split("::");
        const provider = parts.length > 1 ? parts[0] : "";
        const model = parts.length > 1 ? parts.slice(1).join("::") : raw;
        const label = String(option.dataset.modelName || option.textContent || model || "").trim();
        return { provider, model, label };
    };

    const setLoraStatus = (message, { loading = false, error = false } = {}) => {
        if (!loraStatusEl) return;
        loraStatusEl.hidden = false;
        loraStatusEl.classList.toggle("is-error", Boolean(error));
        const spinner = loraStatusEl.querySelector(".chat-spinner");
        if (spinner) spinner.hidden = !loading;
        if (loraStatusTextEl) loraStatusTextEl.textContent = message;
        if (!loading) setLoraSaveVisible(false);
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
            const baseName = String(adapter.name || "").trim() || (rawPath ? rawPath.split(/[\\/]/).pop() : `LoRA ${index + 1}`);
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
            scaleInput.setAttribute("aria-label", `Scale for ${baseName}`);
            scaleField.append(scaleLabel, scaleInput);

            const switchLabel = document.createElement("label");
            switchLabel.className = "chat-control-stack chat-search-switch-stack chat-lora-switch";

            const switchBtn = document.createElement("button");
            switchBtn.type = "button";
            switchBtn.className = "chat-save-original-switch chat-search-switch";
            switchBtn.dataset.chatLoraToggle = String(index);
            switchBtn.setAttribute("role", "switch");
            switchBtn.setAttribute("aria-checked", enabled ? "true" : "false");
            switchBtn.setAttribute("aria-label", `LoRA On/Off ${baseName}`);
            switchBtn.title = `Toggle ${baseName}`;
            switchBtn.innerHTML =
                '<span class="chat-save-original-track" aria-hidden="true">' +
                '<span class="chat-save-original-knob"></span></span>';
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

    const refreshLoraSavedIndicator = async () => {
        const indicator = document.querySelector("[data-chat-lora-saved-indicator]");
        if (!indicator) return;
        const selected = getSelectedChatModel();
        const modelId = selected.model || selected.label;
        indicator.hidden = true;
        indicator.replaceChildren();
        indicator.removeAttribute("data-tooltip");
        indicator.removeAttribute("title");
        if (!modelId) return;
        try {
            const response = await fetch(`/chat/lora_settings?model=${encodeURIComponent(modelId)}`, {
                headers: { Accept: "application/json" },
            });
            const result = await response.json().catch(() => ({}));
            const loras = Array.isArray(result?.loras) ? result.loras : [];
            if (!loras.length) return;
            const items = loras.map((item, index) => {
                const rawName = String(item?.name || item?.path || "").trim();
                const name = rawName ? rawName.split(/[\\/]/).pop() : `LoRA ${item?.id ?? index}`;
                const scale = Number(item?.scale);
                return { name, scale: Number.isFinite(scale) ? Math.round(scale * 10) / 10 : 0 };
            });
            const tooltip = `Saved LoRA settings:\n${items.map((item) => `${item.name}: scale ${item.scale}`).join("\n")}`;
            indicator.setAttribute("data-tooltip", tooltip);
            indicator.setAttribute("aria-label", tooltip);
            indicator.title = tooltip;
            const img = document.createElement("img");
            img.src = "/static/icons/lora.svg";
            img.alt = "";
            img.setAttribute("aria-hidden", "true");
            img.draggable = false;
            indicator.appendChild(img);
            indicator.hidden = false;
        } catch (_error) {
        }
    };

    const loadLoraAdapters = async ({ reload = false } = {}) => {
        if (!loraModal) return;
        const selected = getSelectedChatModel();
        const modelId = selected.model || selected.label;
        if (loraModelNameEl) loraModelNameEl.textContent = selected.label || modelId || "selected model";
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
            const response = await fetch(`/chat/lora_adapters?${params.toString()}`, {
                headers: { Accept: "application/json" },
            });
            const result = await response.json().catch(() => ({}));
            const adapters = Array.isArray(result?.loras) ? result.loras : [];

            if (!result?.detected || !adapters.length) {
                if (result?.error) {
                    setLoraStatus(String(result.error), { error: true });
                } else {
                    setLoraStatus(`No LoRA detected for ${modelId} model.`, { error: false });
                }
                return;
            }

            renderLoraRows(adapters);
            clearLoraStatus();
            setLoraSaveVisible(true);
        } catch (error) {
            setLoraStatus(`Could not load LoRA adapters. ${error?.message || "Request failed."}`, { error: true });
        }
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

    const saveLoraSettings = async () => {
        const selected = getSelectedChatModel();
        const modelId = selected.model || selected.label;
        if (!modelId) {
            setLoraStatus("No active model is selected.", { error: true });
            return;
        }
        const loras = collectLoraSettings();
        setLoraStatus("Saving LoRA settings…", { loading: true });
        try {
            const response = await fetch("/chat/lora_adapters/save", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
                body: JSON.stringify({ model: modelId, loras }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(result?.error || `Request failed (${response.status})`);
            }
            loraSettingsCache.delete(modelId);
            clearLoraStatus();
            setLoraSaveVisible(true);
            closeLoraModal();
            void refreshLoraSavedIndicator();
        } catch (error) {
            setLoraStatus(`Could not save LoRA settings. ${error?.message || "Request failed."}`, { error: true });
            setLoraSaveVisible(true);
        }
    };

    const openLoraModal = () => {
        if (!loraModal) return;
        loraModal.hidden = false;
        void loadLoraAdapters({ reload: false });
    };

    const closeLoraModal = () => {
        if (loraModal) loraModal.hidden = true;
    };

    loraSetupButton?.addEventListener("click", openLoraModal);
    loraReloadButton?.addEventListener("click", () => { void loadLoraAdapters({ reload: true }); });
    loraSaveButton?.addEventListener("click", () => { void saveLoraSettings(); });
    document.querySelectorAll("[data-chat-lora-close]").forEach((btn) => btn.addEventListener("click", closeLoraModal));
    loraModal?.addEventListener("click", (event) => {
        if (event.target === loraModal) closeLoraModal();
    });
    chatModelSelect?.addEventListener("change", () => { void refreshLoraSavedIndicator(); });
    void refreshLoraSavedIndicator();

    decorateLoraUsageIcons(document);
    document.querySelectorAll(".chat-history").forEach((history) => {
        history.scrollTop = history.scrollHeight;
    });
})();
