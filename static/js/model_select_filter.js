(() => {
    "use strict";

    const navigationListeners = new AbortController();
    document.addEventListener("cairnmark:navigation-before", () => {
        navigationListeners.abort();
    }, { once: true });

    const SPEEDOMETER_ICON_FILES = {
        "very-fast": "speed-very-fast.svg",
        fast: "speed-fast.svg",
        average: "speed-average.svg",
        slow: "speed-slow.svg",
        "very-slow": "speed-very-slow.svg",
    };

    const createSpeedometerIcon = (tier, tooltip = "") => {
        const iconName = SPEEDOMETER_ICON_FILES[tier];
        if (!iconName) return null;
        const icon = document.createElement("span");
        icon.className = `model-speedometer model-speedometer--${tier}`;
        if (tooltip) {
            icon.dataset.tooltip = tooltip;
            icon.setAttribute("aria-label", tooltip);
        } else {
            icon.setAttribute("aria-hidden", "true");
        }
        const img = document.createElement("img");
        img.src = `/static/icons/${iconName}`;
        img.alt = "";
        img.setAttribute("aria-hidden", "true");
        img.draggable = false;
        icon.appendChild(img);
        return icon;
    };

    const createSpeedometer = (option) => {
        const tier = String(option?.dataset.speedTier || "");
        const average = Number(option?.dataset.averageTokensPerSecond);
        const medianRatio = Number(option?.dataset.medianRatio);
        const responses = Number(option?.dataset.speedResponses);
        if (
            !SPEEDOMETER_ICON_FILES[tier]
            || !Number.isFinite(average)
            || !Number.isFinite(medianRatio)
            || !Number.isFinite(responses)
        ) return null;
        return createSpeedometerIcon(
            tier,
            `${average.toFixed(2)} tokens/s · ${medianRatio.toFixed(2)}× median · ${Math.round(responses)} replies`,
        );
    };

    const createQualityBadge = (option) => {
        const score = Number(option?.dataset.qualityScore);
        const votes = Number(option?.dataset.qualityVotes);
        const level = String(option?.dataset.qualityLevel || "").trim();
        const average = Number(option?.dataset.qualityAverage);
        if (!Number.isFinite(score) || !Number.isFinite(votes) || votes < 3) return null;
        const normalized = Math.max(0, Math.min(5, score));
        const badge = document.createElement("span");
        badge.className = `model-quality-badge${level ? ` model-quality-badge--${level}` : ""}`;
        badge.style.setProperty("--quality-deg", `${(normalized / 5) * 360}deg`);
        const value = document.createElement("span");
        value.className = "model-quality-badge-value";
        value.textContent = normalized.toFixed(1);
        const avgText = Number.isFinite(average) ? average.toFixed(2) : normalized.toFixed(2);
        const levelText = level ? ` · ${level}` : "";
        const tooltip = `${normalized.toFixed(2)} weighted quality${levelText} · ${avgText} avg · ${Math.round(votes)} ratings`;
        badge.dataset.tooltip = tooltip;
        badge.setAttribute("aria-label", tooltip);
        badge.appendChild(value);
        return badge;
    };

    const createSupportIcon = (className, tooltip, iconName) => {
        const icon = document.createElement("span");
        icon.className = className;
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

    const createVisionSupportIcon = (option) => {
        if (!option || option.dataset.modelFeatureVision !== "true") return null;
        return createSupportIcon("model-feature-icon model-feature-icon--vision", "Image support", "support-image.svg");
    };

    const createVideoSupportIcon = (option) => {
        if (!option || option.dataset.modelFeatureVideo !== "true") return null;
        return createSupportIcon("model-feature-icon model-feature-icon--video", "Video support", "support-video.svg");
    };

    const createAudioSupportIcon = (option) => {
        if (!option || option.dataset.modelFeatureAudio !== "true") return null;
        return createSupportIcon("model-feature-icon model-feature-icon--audio", "Audio support", "support-audio.svg");
    };

    const createToolSupportIcon = (option) => {
        if (!option || option.dataset.modelFeatureTools !== "true") return null;
        return createSupportIcon("model-feature-icon model-feature-icon--tool", "Tool support", "support-tool.svg");
    };

    const createReasoningSupportIcon = (option) => {
        if (!option || option.dataset.modelFeatureReasoning !== "true") return null;
        return createSupportIcon("model-feature-icon model-feature-icon--reasoning", "Reasoning support", "support-reasoning.svg");
    };

    const createTranslationSupportIcon = (option) => {
        if (!option || option.dataset.modelFeatureTranslation !== "true") return null;
        return createSupportIcon("model-feature-icon model-feature-icon--translation", "Translation support", "support-translation.svg");
    };

    const createMtpSupportIcon = (option) => {
        if (!option || option.dataset.modelFeatureMtp !== "true") return null;
        const mechanism = String(option.dataset.modelSpeculativeType || "mtp").toLowerCase();
        const label = window.CairnmarkSpeculative.supportLabel(mechanism);
        return createSupportIcon(
            "model-feature-icon model-feature-icon--mtp",
            label,
            "support-mtp.svg",
        );
    };

    const createMoeIcon = (option) => {
        const count = Number(option?.dataset.moe);
        if (!Number.isFinite(count) || count <= 0) return null;
        return createSupportIcon(
            "model-moe-icon",
            `Mixture-of-Experts model (${Math.round(count)} experts)`,
            "support-moe.svg"
        );
    };

    const setOptionContent = (target, option, fallback) => {
        const label = document.createElement("span");
        label.className = "searchable-select-option-label";
        label.textContent = option ? option.textContent.trim() : fallback;
        target.replaceChildren(label);
        const vision = createVisionSupportIcon(option);
        if (vision) target.appendChild(vision);
        const video = createVideoSupportIcon(option);
        if (video) target.appendChild(video);
        const audio = createAudioSupportIcon(option);
        if (audio) target.appendChild(audio);
        const tool = createToolSupportIcon(option);
        if (tool) target.appendChild(tool);
        const reasoning = createReasoningSupportIcon(option);
        if (reasoning) target.appendChild(reasoning);
        const translation = createTranslationSupportIcon(option);
        if (translation) target.appendChild(translation);
        const mtp = createMtpSupportIcon(option);
        if (mtp) target.appendChild(mtp);
        const moe = createMoeIcon(option);
        if (moe) target.appendChild(moe);
        const speedometer = createSpeedometer(option);
        if (speedometer) target.appendChild(speedometer);
        const quality = createQualityBadge(option);
        if (quality) target.appendChild(quality);
    };

    class SearchableModelSelect {
        static instances = [];

        constructor(select) {
            this.select = select;
            this.wrapper = document.createElement("div");
            this.toggle = document.createElement("button");
            this.panel = document.createElement("div");
            this.search = document.createElement("input");
            this.list = document.createElement("div");
            this.providerFilter = "all";
            this.featureFilters = new Set();
            this.speedFilters = new Set();
            this.qualityFilters = new Set();
            this.build();
            this.bind();
            this.sync();
            this.render();
        }

        build() {
            this.select.dataset.searchableReady = "true";
            this.select.classList.add("searchable-select-source");
            this.wrapper.className = "searchable-select";

            this.toggle.type = "button";
            this.toggle.className = "searchable-select-toggle";
            this.toggle.setAttribute("aria-haspopup", "listbox");
            this.toggle.setAttribute("aria-expanded", "false");

            this.panel.className = "searchable-select-panel";
            this.panel.hidden = true;
            this.search.type = "search";
            this.search.className = "searchable-select-search";
            this.search.placeholder = "Filter model names…";
            this.search.setAttribute("aria-label", "Filter model names");
            this.list.className = "searchable-select-list";
            this.list.setAttribute("role", "listbox");

            this.panel.append(this.search, this.list);
            this.wrapper.append(this.toggle, this.panel);
            this.select.insertAdjacentElement("afterend", this.wrapper);
        }

        bind() {
            this.toggle.addEventListener("click", (event) => {
                event.stopPropagation();
                const shouldOpen = !this.wrapper.classList.contains("is-open");
                SearchableModelSelect.closeAll();
                if (shouldOpen) this.open();
            });
            this.search.addEventListener("input", () => this.render(this.search.value));
            this.search.addEventListener("click", (event) => event.stopPropagation());
            this.panel.addEventListener("click", (event) => event.stopPropagation());
            this.select.addEventListener("change", () => this.sync());
        }

        open() {
            this.wrapper.classList.add("is-open");
            this.panel.hidden = false;
            this.toggle.setAttribute("aria-expanded", "true");
            this.search.value = "";
            this.render();
            window.setTimeout(() => this.search.focus(), 0);
        }

        close() {
            this.wrapper.classList.remove("is-open");
            this.panel.hidden = true;
            this.toggle.setAttribute("aria-expanded", "false");
        }

        sync() {
            const selected = this.select.selectedOptions?.[0];
            setOptionContent(this.toggle, selected, "Select a model");
        }

        setProviderFilter(provider) {
            this.providerFilter = provider || "all";
            this.render(this.search.value);
        }

        toggleFeatureFilter(feature) {
            if (this.featureFilters.has(feature)) this.featureFilters.delete(feature);
            else this.featureFilters.add(feature);
            this.render(this.search.value);
        }

        toggleSpeedFilter(tier) {
            if (this.speedFilters.has(tier)) this.speedFilters.delete(tier);
            else this.speedFilters.add(tier);
            this.render(this.search.value);
        }

        toggleQualityFilter(tier) {
            if (this.qualityFilters.has(tier)) this.qualityFilters.delete(tier);
            else this.qualityFilters.add(tier);
            this.render(this.search.value);
        }

        render(query = "") {
            const needle = String(query).trim().toLocaleLowerCase();
            this.list.replaceChildren();
            Array.from(this.select.options).forEach((option) => {
                if (option.disabled && !option.value) return;
                const text = (option.textContent || "").trim();
                const value = option.value || "";
                if (this.providerFilter && this.providerFilter !== "all"
                    && !value.startsWith(`${this.providerFilter}::`)) {
                    return;
                }
                const hasAllFeatures = [...this.featureFilters].every(
                    (feature) => option.getAttribute(`data-model-feature-${feature}`) === "true",
                );
                if (!hasAllFeatures) return;
                const filtersBySpeed = this.speedFilters.size > 0
                    && this.speedFilters.size < Object.keys(SPEEDOMETER_ICON_FILES).length;
                if (filtersBySpeed && !this.speedFilters.has(option.dataset.speedTier || "")) {
                    return;
                }
                const qualityTiers = ["high", "mid", "low"];
                if (this.qualityFilters.size > 0) {
                    const qualityTier = option.dataset.qualityTier || "";
                    if (!qualityTier) return;
                    if (
                        this.qualityFilters.size < qualityTiers.length
                        && !this.qualityFilters.has(qualityTier)
                    ) {
                        return;
                    }
                }
                const matches = text.toLocaleLowerCase().includes(needle)
                    || value.toLocaleLowerCase().includes(needle);
                if (needle && !matches) return;

                const isDisabled = option.disabled || option.dataset.setupInvalid === "true";
                const allowUnlock = isDisabled
                    && this.select.dataset.allowSetupUnlock === "true"
                    && option.dataset.setupInvalid === "true";

                if (allowUnlock) {
                    const item = document.createElement("div");
                    item.className = "searchable-select-option is-disabled searchable-select-option--unlockable";
                    item.dataset.value = value;
                    item.classList.toggle("is-selected", value === this.select.value);
                    item.title = option.title || option.dataset.setupInvalidMessage || "Model failed to load for current llama.cpp startup preset.";
                    item.setAttribute("aria-disabled", "true");

                    const unlockBtn = document.createElement("button");
                    unlockBtn.type = "button";
                    unlockBtn.className = "searchable-select-unlock";
                    unlockBtn.title = "Unlock model for current setup";
                    unlockBtn.setAttribute("aria-label", "Unlock model for current setup");
                    const unlockIcon = document.createElement("img");
                    unlockIcon.src = "/static/icons/unlock-model.svg";
                    unlockIcon.alt = "";
                    unlockIcon.width = 16;
                    unlockIcon.height = 16;
                    unlockIcon.draggable = false;
                    unlockBtn.appendChild(unlockIcon);
                    unlockBtn.addEventListener("click", async (event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        const [provider, ...rest] = value.split("::");
                        const model = rest.join("::");
                        unlockBtn.disabled = true;
                        try {
                            const response = await fetch("/setup_models/model_invalid/clear", {
                                method: "POST",
                                headers: {"Content-Type": "application/json", "Accept": "application/json"},
                                body: JSON.stringify({ provider, model }),
                            });
                            const payload = await response.json().catch(() => ({}));
                            if (!response.ok) {
                                throw new Error(payload.error || "Could not clear model setup-invalid state");
                            }
                            option.disabled = false;
                            delete option.dataset.setupInvalid;
                            option.removeAttribute("data-setup-invalid");
                            option.title = "";
                            option.textContent = (option.dataset.modelName || option.textContent || "").replace(/\s*\[invalid for current setup\]\s*$/, "").trim();
                            this.sync();
                            this.render(this.search.value);
                        } catch (error) {
                            unlockBtn.disabled = false;
                            window.alert(error instanceof Error ? error.message : String(error));
                        }
                    });

                    setOptionContent(item, option, text);
                    item.prepend(unlockBtn);
                    this.list.appendChild(item);
                } else {
                    const item = document.createElement("button");
                    item.type = "button";
                    item.className = "searchable-select-option";
                    setOptionContent(item, option, text);
                    item.dataset.value = value;
                    const paramsMissing = this.select.dataset.allowSetupUnlock === "true"
                        && option.dataset.paramsMissing === "true"
                        && !isDisabled;
                    item.classList.toggle("is-selected", value === this.select.value);
                    item.classList.toggle("is-disabled", isDisabled);
                    item.classList.toggle("is-params-missing", paramsMissing);
                    item.disabled = isDisabled;
                    if (paramsMissing) {
                        const led = document.createElement("span");
                        led.className = "searchable-select-param-led";
                        led.title = "Model parameters not saved yet. Use Set more parameters.";
                        led.setAttribute("aria-label", "Model parameters not saved yet");
                        item.prepend(led);
                    }
                    if (isDisabled) {
                        item.title = option.title || option.dataset.setupInvalidMessage || "Model failed to load for current llama.cpp startup preset.";
                        item.setAttribute("aria-disabled", "true");
                    } else {
                        item.addEventListener("click", () => this.selectValue(value));
                    }
                    this.list.appendChild(item);
                }
            });
            if (!this.list.children.length) {
                const empty = document.createElement("div");
                empty.className = "searchable-select-empty";
                empty.textContent = "No matching models.";
                this.list.appendChild(empty);
            }
        }

        selectValue(value) {
            const option = Array.from(this.select.options).find((item) => item.value === value);
            if (option && (option.disabled || option.dataset.setupInvalid === "true")) {
                return;
            }
            this.select.value = value;
            this.select.dispatchEvent(new Event("change", {bubbles: true}));
            this.sync();
            SearchableModelSelect.closeAll();
        }

        static closeAll() {
            this.instances.forEach((instance) => instance.close());
        }

        static init() {
            document.querySelectorAll("select[data-model-filter]").forEach((select) => {
                if (select.dataset.searchableReady !== "true") {
                    this.instances.push(new SearchableModelSelect(select));
                }
            });
            if (!this._globalListenersReady) {
                document.addEventListener("click", () => this.closeAll(), {
                    signal: navigationListeners.signal,
                });
                document.addEventListener("keydown", (event) => {
                    if (event.key === "Escape") this.closeAll();
                }, { signal: navigationListeners.signal });
                this._globalListenersReady = true;
            }
            window.CairnmarkModelSelects = this.instances;
            this.initSubfilters();
            this.initProviderFilters();
        }

        static initSubfilters() {
            document.querySelectorAll("[data-model-subfilters]").forEach((container) => {
                if (container.dataset.subfiltersReady === "true") return;
                const select = document.getElementById(container.dataset.modelSubfiltersFor || "");
                const instance = this.instances.find((item) => item.select === select);
                if (!instance) return;
                container.dataset.subfiltersReady = "true";

                container.querySelectorAll("[data-model-feature-filter]").forEach((button) => {
                    button.addEventListener("click", () => {
                        instance.toggleFeatureFilter(button.dataset.modelFeatureFilter);
                        const active = instance.featureFilters.has(button.dataset.modelFeatureFilter);
                        button.classList.toggle("is-active", active);
                        button.setAttribute("aria-pressed", String(active));
                    });
                });

                container.querySelectorAll("[data-model-speed-filter]").forEach((button) => {
                    const tier = button.dataset.modelSpeedFilter;
                    const icon = createSpeedometerIcon(tier);
                    if (icon) button.appendChild(icon);
                    button.addEventListener("click", () => {
                        instance.toggleSpeedFilter(tier);
                        const active = instance.speedFilters.has(tier);
                        button.classList.toggle("is-active", active);
                        button.setAttribute("aria-pressed", String(active));
                    });
                });

                container.querySelectorAll("[data-model-quality-filter]").forEach((button) => {
                    const tier = button.dataset.modelQualityFilter;
                    button.addEventListener("click", () => {
                        instance.toggleQualityFilter(tier);
                        const active = instance.qualityFilters.has(tier);
                        button.classList.toggle("is-active", active);
                        button.setAttribute("aria-pressed", String(active));
                    });
                });
            });
        }

        static async initProviderFilters() {
            const bars = [...document.querySelectorAll("[data-model-provider-filter]")].filter((bar) => bar.dataset.providerFilterReady !== "true");
            if (!bars.length) return;
            const api = window.CairnmarkApi;
            const path = window.location.pathname || "/";
            const page = path === "/" ? "chat"
                : path.startsWith("/create_benchmark") ? "create"
                : path.startsWith("/run_benchmark") ? "run"
                : "all";
            let saved = "all";
            try {
                const response = await (api
                    ? api.request(`/model_selector/filter?page=${encodeURIComponent(page)}`)
                    : fetch(`/model_selector/filter?page=${encodeURIComponent(page)}`).then((r) => r.json()));
                saved = (response && response.provider) || "all";
            } catch (error) {
                saved = "all";
            }
            bars.forEach((bar) => {
                bar.dataset.providerFilterReady = "true";
                const group = bar.closest(".field-group") || bar.parentElement;
                const select = group
                    ? group.querySelector("select[data-model-filter]")
                    : null;
                const instance = this.instances.find((item) => item.select === select);
                const buttons = [...bar.querySelectorAll("[data-provider-filter]")];
                const apply = (provider) => {
                    if (instance) instance.setProviderFilter(provider);
                    buttons.forEach((button) => {
                        button.classList.toggle(
                            "is-active",
                            button.dataset.providerFilter === provider,
                        );
                    });
                };
                buttons.forEach((button) => {
                    button.addEventListener("click", async () => {
                        const provider = button.dataset.providerFilter;
                        apply(provider);
                        try {
                            if (api) {
                                await api.json("/model_selector/filter", {
                                    method: "POST",
                                    body: {page, provider},
                                });
                            } else {
                                await fetch("/model_selector/filter", {
                                    method: "POST",
                                    headers: {"Content-Type": "application/json"},
                                    body: JSON.stringify({page, provider}),
                                });
                            }
                        } catch (error) {
                            console.error("Could not save model selector filter:", error);
                        }
                    });
                });
                const initial = buttons.some(
                    (button) => button.dataset.providerFilter === saved,
                )
                    ? saved
                    : "all";
                apply(initial);
            });
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            () => SearchableModelSelect.init(),
            { once: true, signal: navigationListeners.signal }
        );
    } else {
        SearchableModelSelect.init();
    }
    const initModelNctxIndicators = () => {
        document.querySelectorAll("[data-model-nctx-for]").forEach((indicator) => {
            if (indicator.dataset.nctxReady === "true") return;
            const select = document.getElementById(indicator.dataset.modelNctxFor || "");
            if (!select) return;
            indicator.dataset.nctxReady = "true";
            let seq = 0;
            const update = async () => {
                const mySeq = ++seq;
                const value = select.value || "";
                const [provider, ...rest] = value.split("::");
                const model = rest.join("::");
                if (!provider || !model) {
                    indicator.textContent = "n_ctx: unknown";
                    return;
                }
                indicator.textContent = "n_ctx: ...";
                try {
                    const resp = await fetch(`/setup_models/model_params/status?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(model)}`, {
                        headers: { "Accept": "application/json" }
                    });
                    const payload = await resp.json().catch(() => ({}));
                    if (mySeq !== seq) return;
                    const nctx = Number(payload && payload.n_ctx);
                    indicator.textContent = Number.isFinite(nctx) && nctx > 0 ? `n_ctx: ${Math.trunc(nctx)}` : "n_ctx: unknown";
                } catch (error) {
                    if (mySeq !== seq) return;
                    indicator.textContent = "n_ctx: unknown";
                }
            };
            select.addEventListener("change", () => { void update(); });
            void update();
        });
    };

    const initAll = () => {
        SearchableModelSelect.init();
        initModelNctxIndicators();
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initAll, { once: true, signal: navigationListeners.signal });
    } else {
        initAll();
    }

    document.addEventListener("cairnmark:navigation-after", initAll, { signal: navigationListeners.signal });
})();
