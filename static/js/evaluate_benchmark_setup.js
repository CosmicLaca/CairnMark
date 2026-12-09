(() => {
    "use strict";

    const api = window.CairnmarkApi;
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
    });

    const evaluateButton = document.querySelector("[data-evaluate-benchmark-run]");
    const evaluationPanel = document.querySelector("[data-evaluate-benchmark-setup]");
    const message = document.querySelector("[data-evaluate-benchmark-setup-message]");
    const statusEl = document.getElementById("evaluate-benchmark-status");

    const setStatus = (text, isError = false, isRunning = false) => {
        if (!statusEl) return;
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
    };

    const progressLabel = (event) => {
        const object = event.item_position && event.item_count
            ? `object ${event.item_position} / ${event.item_count}`
            : "benchmark object";
        const answer = `${event.current || 0} / ${event.total || 0}`;
        const model = event.model_name ? ` — ${event.model_name}` : "";
        if (event.stage === "prepared") {
            return `Preparing ${event.total} answers in ${event.item_count} benchmark objects…`;
        }
        if (event.stage === "scored") {
            return `Scored ${answer}, ${event.topic} ${object}${model}: ${event.score}`;
        }
        if (event.stage === "failed") {
            return `Could not score ${answer}, ${event.topic} ${object}${model}; continuing…`;
        }
        if (event.stage === "saving") {
            return `Saving ${event.total} processed answers and evaluation audit data…`;
        }
        return `Evaluating ${answer}, ${event.topic} ${object}${model}…`;
    };

    const scoreSummary = (counts) => Object.entries(counts || {})
        .sort(([left], [right]) => Number(right) - Number(left))
        .map(([score, count]) => `${count} × ${score}`)
        .join(", ");

    evaluateButton?.addEventListener("click", async () => {
        evaluateButton.disabled = true;
        try {
            await setup.save();
            const filename = evaluationPanel?.dataset.filename || "";
            if (!filename) throw new Error("Select a benchmark file.");
            if (message) message.textContent = "Evaluation is running…";
            setStatus("Preparing benchmark evaluation…", false, true);
            const events = api.eventStream(
                `/evaluate_benchmark/${encodeURIComponent(filename)}/run?stream=1`,
                { method: "POST" }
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
                    setStatus(
                        `Retrying ${position}, ${event.topic} object ${object} — ${event.model_name}; failed attempt ${attempt}: ${event.error}`,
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
                message.textContent =
                    `Evaluation complete: ${result.scored_count} answer(s) scored.`
                    + errors;
            }
            const log = result.log_filename
                ? `; log: ${result.log_filename}`
                : "";
            const scores = scoreSummary(result.score_counts);
            const branches = `${result.deterministic_count || 0} Python, ${result.llm_count || 0} LLM`;
            setStatus(
                `Evaluation complete: ${result.scored_count} evaluated (${branches}); ${scores || "no scores"}; ${result.skipped_count} already scored, ${result.error_count} errors${log}.`,
                false,
                false
            );
        } catch (error) {
            if (message) message.textContent = `Evaluation failed: ${error}`;
            setStatus(error?.message || String(error), true, false);
        } finally {
            evaluateButton.disabled = false;
        }
    });

    window.CairnmarkEvaluateBenchmarkSetup = setup;
})();
