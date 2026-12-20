(() => {
    "use strict";

    const numberValue = (input) => {
        const raw = String(input?.value ?? "").trim();
        if (!raw) return null;
        const value = Number(raw);
        return Number.isFinite(value) ? value : null;
    };

    const modelParts = (model) => {
        const parts = String(model?.value || "").split("::");
        return {
            provider: parts[0] || "",
            name: parts.slice(1).join("::"),
        };
    };

    const createInput = (name, value, idPrefix, dataAttribute) => {
        const group = document.createElement("div");
        group.className = "field-group more-params-field";
        const labelRow = document.createElement("div");
        labelRow.className = "more-params-label";
        const label = document.createElement("label");
        label.textContent = name
            .replaceAll("_", " ")
            .replace(/^./, (letter) => letter.toUpperCase());
        label.htmlFor = `${idPrefix}-${name}`;
        labelRow.appendChild(label);
        group.appendChild(labelRow);
        const input = document.createElement("input");
        input.id = `${idPrefix}-${name}`;
        input.setAttribute(dataAttribute, name);
        if (typeof value === "boolean") {
            const switchWrap = document.createElement("label");
            switchWrap.className = "more-params-switch";
            input.type = "checkbox";
            input.checked = value;
            input.className = "more-params-switch-input";
            const knob = document.createElement("span");
            knob.className = "more-params-switch-knob";
            switchWrap.append(input, knob);
            group.appendChild(switchWrap);
            return group;
        }
        if (typeof value === "number") {
            input.type = "number";
            input.step = "any";
            input.value = String(value);
        } else {
            input.type = "text";
            input.value = Array.isArray(value)
                ? JSON.stringify(value)
                : String(value ?? "");
        }
        group.appendChild(input);
        return group;
    };

    const create = (options) => {
        const api = window.CairnmarkApi;
        const model = document.querySelector(options.model);
        const fields = Object.fromEntries(
            Object.entries(options.fields).map(([name, selector]) => [
                name,
                document.querySelector(selector),
            ])
        );
        const textFields = Object.fromEntries(
            Object.entries(options.textFields || {}).map(([name, selector]) => [
                name,
                document.querySelector(selector),
            ])
        );
        const switchFields = Object.fromEntries(
            Object.entries(options.switchFields || {}).map(([name, selector]) => [
                name,
                document.querySelector(selector),
            ])
        );
        const seedSwitch = options.seedSwitch
            ? document.querySelector(options.seedSwitch)
            : null;
        const createLog = document.querySelector(options.createLog);
        const saveButton = document.querySelector(options.saveButton);
        const message = document.querySelector(options.message);
        const moreButton = document.querySelector(options.moreButton);
        const moreState = document.querySelector(options.moreState);
        const modal = document.querySelector(options.modal);
        const modalContent = document.querySelector(options.modalContent);
        const setButton = document.querySelector(options.setButton);
        const unsetButtons = document.querySelectorAll(options.unsetButton);
        let extraParameters = {};
        let loadedModel = "";

        const values = (forRequest = false) => {
            const result = Object.fromEntries(
                Object.entries(fields).map(([name, input]) => [
                    name,
                    numberValue(input),
                ])
            );
            if (seedSwitch) {
                const randomize = seedSwitch.getAttribute("aria-checked") === "true";
                result.randomize_seed = randomize;
                if (forRequest && randomize && fields.seed) {
                    result.seed = Math.floor(Math.random() * 4294967296);
                    fields.seed.value = String(result.seed);
                }
            }
            Object.entries(switchFields).forEach(([name, control]) => {
                result[name] = control?.getAttribute("aria-checked") === "true";
            });
            result.create_log = Boolean(createLog?.checked);
            Object.entries(textFields).forEach(([name, input]) => {
                result[name] = input?.value || "";
            });
            if (typeof options.extraValues === "function") {
                Object.assign(result, options.extraValues());
            }
            if (options.includeModel) result.model = model?.value || "";
            return result;
        };

        const updateState = () => {
            if (!moreState || moreButton?.disabled) {
                if (moreState) moreState.hidden = true;
                return;
            }
            const active = Object.keys(extraParameters).length > 0;
            moreState.textContent = active ? "SET" : "UNSET";
            if (options.stateClasses) {
                moreState.classList.toggle("more-params-state-sign--set", active);
                moreState.classList.toggle("more-params-state-sign--unset", !active);
            }
            moreState.hidden = false;
        };

        let moreButtonRequest = 0;
        const updateMoreButton = async () => {
            const selected = modelParts(model);
            const requestId = ++moreButtonRequest;
            if (loadedModel && loadedModel !== model?.value) extraParameters = {};
            const localProvider = ["llama.cpp", "vllm"].includes(selected.provider) && Boolean(selected.name);
            if (moreButton) moreButton.disabled = true;
            updateState();
            if (!localProvider) {
                return;
            }
            try {
                const payload = await api.request(
                    `/setup_models/model_params/status?provider=${encodeURIComponent(selected.provider)}`
                    + `&model=${encodeURIComponent(selected.name)}`
                );
                if (requestId !== moreButtonRequest) return;
                const params = payload && typeof payload.params === "object" && payload.params ? payload.params : {};
                const saved = Boolean(payload && payload.params_saved && Object.keys(params).length > 0);
                if (moreButton) moreButton.disabled = !saved;
                moreButton?.setAttribute("title", saved ? "" : "Read missing model parameters on the Chat page");
            } catch (_error) {
                if (requestId !== moreButtonRequest) return;
                if (moreButton) moreButton.disabled = true;
                moreButton?.setAttribute("title", "Read missing model parameters on the Chat page");
            }
            updateState();
        };

        const openMore = async () => {
            const selected = modelParts(model);
            if (!modal || !modalContent || !selected.name || moreButton?.disabled) return;
            modal.hidden = false;
            modalContent.textContent = "Loading parameters…";
            try {
                const payload = await api.request(
                    `/setup_models/model_params/status?provider=${encodeURIComponent(selected.provider)}`
                    + `&model=${encodeURIComponent(selected.name)}`
                );
                const params = payload && typeof payload.params === "object" && payload.params ? payload.params : {};
                const saved = Boolean(payload && payload.params_saved && Object.keys(params).length > 0);
                if (!saved) {
                    modalContent.textContent = "Read missing model parameters on the Chat page.";
                    if (moreButton) moreButton.disabled = true;
                    updateState();
                    return;
                }
                const ignored = new Set([
                    "temperature",
                    "top_p",
                    "top_k",
                    "seed",
                    "min_p",
                    "stream",
                    "samplers",
                ]);
                modalContent.replaceChildren();
                const grid = document.createElement("div");
                grid.className = "more-params-grid";
                Object.entries(params).forEach(([name, value]) => {
                    if (!ignored.has(name) && value !== null) {
                        grid.appendChild(
                            createInput(
                                name,
                                value,
                                options.inputIdPrefix,
                                options.inputDataAttribute
                            )
                        );
                    }
                });
                if (grid.children.length) {
                    modalContent.appendChild(grid);
                } else {
                    modalContent.textContent =
                        "No additional parameters were returned by this model.";
                }
                loadedModel = model.value;
            } catch (error) {
                modalContent.textContent = `Failed to load parameters: ${error}`;
            }
        };

        const collectExtra = () => {
            const collected = {};
            modalContent?.querySelectorAll(
                `[${options.inputDataAttribute}]`
            ).forEach((input) => {
                const name = input.getAttribute(options.inputDataAttribute);
                if (input.type === "checkbox") {
                    collected[name] = input.checked;
                    return;
                }
                const raw = input.value.trim();
                if (!raw) return;
                if (input.type === "number") {
                    const numeric = Number(raw);
                    if (Number.isFinite(numeric)) collected[name] = numeric;
                    return;
                }
                try {
                    collected[name] = JSON.parse(raw);
                } catch (_error) {
                    collected[name] = raw;
                }
            });
            return collected;
        };

        seedSwitch?.addEventListener("click", () => {
            const enabled = seedSwitch.getAttribute("aria-checked") !== "true";
            seedSwitch.setAttribute("aria-checked", String(enabled));
        });
        Object.values(switchFields).forEach((control) => {
            control?.addEventListener("click", () => {
                const enabled = control.getAttribute("aria-checked") !== "true";
                control.setAttribute("aria-checked", String(enabled));
            });
        });
        const saveSettings = async () => {
            if (saveButton) saveButton.disabled = true;
            try {
                const saved = await api.json(options.saveUrl, {
                    method: "POST",
                    body: values(),
                });
                if (message) message.textContent = options.savedMessage;
                return saved;
            } catch (error) {
                if (message) message.textContent = `Save failed: ${error}`;
                throw error;
            } finally {
                if (saveButton) saveButton.disabled = false;
            }
        };
        saveButton?.addEventListener("click", () => {
            void saveSettings().catch(() => {});
        });
        moreButton?.addEventListener("click", openMore);
        setButton?.addEventListener("click", () => {
            extraParameters = collectExtra();
            if (modal) modal.hidden = true;
            updateState();
        });
        unsetButtons.forEach((button) => button.addEventListener("click", () => {
            extraParameters = {};
            if (modal) modal.hidden = true;
            updateState();
        }));
        modal?.addEventListener("click", (event) => {
            if (event.target === modal) modal.hidden = true;
        });
        model?.addEventListener("change", updateMoreButton);
        updateMoreButton();
        return {
            save: saveSettings,
            requestValues: () => ({
                ...values(Boolean(options.randomizeForRequest)),
                model_params: extraParameters,
            }),
        };
    };

    window.CairnmarkBenchmarkSetupFactory = Object.freeze({ create });
})();
