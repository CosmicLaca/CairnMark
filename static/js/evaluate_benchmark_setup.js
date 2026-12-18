(() => {
    "use strict";

    const api = window.CairnmarkApi;
    const processCoordinator = window.CairnmarkBenchmarkProcess;
    const modelSelect = document.querySelector("#evaluate-benchmark-model");
    const quickSetup = window.CairnmarkModelQuickSetup?.init({
        modelSelect,
        loraControl: document.querySelector("[data-evaluate-lora-control]"),
        useLora: document.querySelector("[data-evaluate-use-lora]"),
        loraIndicator: document.querySelector("[data-evaluate-lora-indicator]"),
        toolControl: document.querySelector("[data-evaluate-tool-control]"),
        toolCapability: document.querySelector("[data-evaluate-tool-capability]"),
        toolScopeToggle: document.querySelector("[data-evaluate-tool-scope-toggle]"),
        toolScopeAccordion: document.querySelector("[data-evaluate-tool-scope-accordion]"),
        toolSubserviceDropdown: document.querySelector("[data-evaluate-tool-subservice-dropdown]"),
        extrasDivider: document.querySelector("[data-evaluate-extras-divider]"),
    });
    void quickSetup?.refresh?.();
    const setup = window.CairnmarkBenchmarkSetupFactory.create({
        model: "#evaluate-benchmark-model",
        fields: {
            temperature: "[data-evaluate-benchmark-temperature]",
            top_p: "[data-evaluate-benchmark-top-p]",
            top_k: "[data-evaluate-benchmark-top-k]",
            seed: "[data-evaluate-benchmark-seed]",
            min_p: "[data-evaluate-benchmark-min-p]",
        },
        textFields: {
            embedding_model: "#evaluate-benchmark-embedding-model",
            system_prompt: "#evaluate-benchmark-system-prompt",
            user_prompt: "#evaluate-benchmark-user-prompt",
        },
        includeModel: true,
        seedSwitch: "[data-evaluate-benchmark-seed-switch]",
        createLog: "[data-evaluate-benchmark-create-log]",
        saveButton: "[data-evaluate-benchmark-save-settings]",
        message: "[data-evaluate-benchmark-setup-message]",
        moreButton: "[data-evaluate-benchmark-more-params]",
        moreState: "[data-evaluate-benchmark-more-state]",
        modal: "[data-evaluate-benchmark-more-modal]",
        modalContent: "[data-evaluate-benchmark-more-content]",
        setButton: "[data-evaluate-benchmark-more-set]",
        unsetButton: "[data-evaluate-benchmark-more-unset]",
        inputIdPrefix: "evaluate-benchmark-more-param",
        inputDataAttribute: "data-evaluate-benchmark-more-param",
        saveUrl: "/evaluate_benchmark/settings",
        savedMessage: "Evaluation setup saved.",
        stateClasses: true,
        extraValues: () => ({
            use_lora: quickSetup?.getUseLora?.() === true,
            tool_scope: (quickSetup?.modelSupportsTools?.() ? (quickSetup?.selectedToolScopeKeys?.() || []) : []),
            tool_scope_saved: true,
        }),
    });

    const evaluateButton = document.querySelector("[data-evaluate-benchmark-run]");
    const evaluationPanel = document.querySelector("[data-evaluate-benchmark-setup]");
    const message = document.querySelector("[data-evaluate-benchmark-setup-message]");
    const statusEl = document.getElementById("evaluate-benchmark-status");
    let activeEvaluationController = null;
    let statusDismissed = false;

    const navigationListeners = new AbortController();
    document.addEventListener("cairnmark:navigation-before", () => {
        navigationListeners.abort();
    }, { once: true });

    const setStatus = (
        text,
        isError = false,
        isRunning = false,
        publish = true
    ) => {
        if (publish && processCoordinator?.isActive("evaluate")) {
            processCoordinator.update("evaluate", { message: text, isError, isRunning });
        }
        if (!statusEl || statusDismissed) return;
        statusEl.hidden = false;
        statusEl.classList.toggle("is-error", isError);
        statusEl.classList.toggle("is-running", isRunning);
        statusEl.replaceChildren();
        const indicator = document.createElement("span");
        if (isRunning) {
            indicator.className = "status-spinner";
        } else {
            indicator.className = isError
                ? "status-icon status-icon--error"
                : "status-icon";
            indicator.textContent = isError ? "!" : "✓";
        }
        indicator.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.className = "status-text";
        label.textContent = text;
        statusEl.append(indicator, label);
        if (
            isRunning
            && (activeEvaluationController || processCoordinator?.isActive("evaluate"))
        ) {
            const abortButton = document.createElement("button");
            abortButton.className = "status-abort-button";
            abortButton.type = "button";
            abortButton.textContent = "Abort";
            abortButton.addEventListener("click", () => {
                abortButton.disabled = true;
                abortButton.textContent = "Aborting...";
                if (processCoordinator?.isActive("evaluate")) {
                    processCoordinator.abort("evaluate");
                } else {
                    activeEvaluationController?.abort();
                }
            }, { once: true });
            statusEl.appendChild(abortButton);
        }
    };

    const hideStatus = () => {
        if (!statusEl) return;
        statusDismissed = true;
        statusEl.hidden = true;
        statusEl.replaceChildren();
    };

    document.addEventListener("click", (event) => {
        if (
            !statusEl
            || statusEl.hidden
            || activeEvaluationController
            || processCoordinator?.isActive("evaluate")
            || statusEl.contains(event.target)
        ) {
            return;
        }
        hideStatus();
    }, { capture: true, signal: navigationListeners.signal });
    document.addEventListener("cairnmark:benchmark-process-change", (event) => {
        const active = event.detail?.active;
        if (active?.kind !== "evaluate" || !active.status) return;
        statusDismissed = false;
        setStatus(
            active.status.message,
            active.status.isError,
            active.status.isRunning,
            false
        );
    }, { signal: navigationListeners.signal });

    const restoredProcess = processCoordinator?.current();
    if (restoredProcess?.kind === "evaluate" && restoredProcess.status) {
        setStatus(
            restoredProcess.status.message,
            restoredProcess.status.isError,
            restoredProcess.status.isRunning,
            false
        );
    }
    processCoordinator?.sync();

    const progressLabel = (event) => {
        const object = event.item_position && event.item_count
            ? `object ${event.item_position} / ${event.item_count}`
            : "benchmark object";
        const answer = `${event.current || 0} / ${event.total || 0}`;
        const model = event.model_name ? ` — ${event.model_name}` : "";
        const method = event.scoring_method
            ? ` — method: ${event.scoring_method}`
            : "";
        if (event.stage === "prepared" || event.stage === "preparing") {
            const processedAnswers = event.current || 0;
            const processedObjects = event.processed_item_count || 0;
            return `Preparing ${event.total} / ${processedAnswers} answers in ${event.item_count} / ${processedObjects} benchmark objects${method}…`;
        }
        if (event.stage === "scored") {
            return `Scored ${answer}, ${event.topic} ${object}${model}: ${event.score}${method}`;
        }
        if (event.stage === "failed") {
            return `Could not score ${answer}, ${event.topic} ${object}${model}${method}; continuing…`;
        }
        if (event.stage === "saving") {
            return `Saving ${event.total} processed answers and evaluation audit data…`;
        }
        return `Evaluating ${answer}, ${event.topic} ${object}${model}${method}…`;
    };

    evaluateButton?.addEventListener("click", async () => {
        statusDismissed = false;
        const selectedModel = document.querySelector(
            "#evaluate-benchmark-model"
        )?.value || "";
        if (processCoordinator && !processCoordinator.guardLocalProvider(selectedModel, true)) {
            return;
        }
        evaluateButton.disabled = true;
        const evaluationController = new AbortController();
        if (
            processCoordinator
            && !processCoordinator.start(
                "evaluate",
                evaluationController,
                null,
                selectedModel
            )
        ) {
            processCoordinator.sync();
            return;
        }
        activeEvaluationController = evaluationController;
        try {
            await setup.save();
            const filename = evaluationPanel?.dataset.filename || "";
            if (!filename) throw new Error("Select a benchmark file.");
            if (message) message.textContent = "Evaluation is running…";
            setStatus("Preparing benchmark evaluation…", false, true);
            const events = api.eventStream(
                `/evaluate_benchmark/${encodeURIComponent(filename)}/run?stream=1`,
                { method: "POST", signal: evaluationController.signal }
            );
            let result = null;
            let failure = "";
            for await (const event of events) {
                if (event.type === "progress") {
                    setStatus(progressLabel(event), event.stage === "failed", true);
                } else if (event.type === "retry") {
                    const position = `${event.current} / ${event.total}`;
                    const object = `${event.item_position} / ${event.item_count}`;
                    const attempt = `${event.attempt} / ${event.max_attempts}`;
                    const method = event.scoring_method
                        ? ` — method: ${event.scoring_method}`
                        : "";
                    setStatus(
                        `Retrying ${position}, ${event.topic} object ${object} — ${event.model_name}${method}; failed attempt ${attempt}: ${event.error}`,
                        true,
                        true
                    );
                } else if (event.type === "result") {
                    result = event;
                } else if (event.type === "error") {
                    failure = event.error || "Benchmark evaluation failed.";
                }
            }
            if (failure) throw new Error(failure);
            if (!result) throw new Error("The evaluator did not return a result.");
            if (message) {
                const errors = result.error_count
                    ? ` ${result.error_count} answer(s) could not be scored.`
                    : "";
                const deferred = result.deferred_count
                    ? ` ${result.deferred_count} answer(s) deferred for embedding evaluation.`
                    : "";
                message.textContent =
                    `Evaluation complete: ${result.scored_count} answer(s) scored.`
                    + deferred
                    + errors;
            }
            const log = result.log_filename
                ? `; log: ${result.log_filename}`
                : "";
            const deferred = result.deferred_count
                ? ` ${result.deferred_count} answer(s) deferred for embedding evaluation.`
                : "";
            setStatus(
                `Evaluation complete: ${result.scored_count} answer(s) evaluated.${deferred}${log}`,
                false,
                false
            );
        } catch (error) {
            const aborted = evaluationController.signal.aborted
                || error?.name === "AbortError";
            const detail = aborted
                ? "Benchmark evaluation aborted."
                : (error?.message || String(error));
            if (message) {
                message.textContent = aborted
                    ? detail
                    : `Evaluation failed: ${detail}`;
            }
            setStatus(detail, true, false);
        } finally {
            if (activeEvaluationController === evaluationController) {
                activeEvaluationController = null;
            }
            processCoordinator?.finish("evaluate");
            if (!processCoordinator?.isActive()) evaluateButton.disabled = false;
            processCoordinator?.sync();
        }
    });

    window.CairnmarkEvaluateBenchmarkSetup = setup;
})();
