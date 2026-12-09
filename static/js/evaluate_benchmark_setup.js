(() => {
    "use strict";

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
    evaluateButton?.addEventListener("click", async () => {
        evaluateButton.disabled = true;
        try {
            await setup.save();
        } catch (_error) {
            return;
        } finally {
            evaluateButton.disabled = false;
        }
    });

    window.CairnmarkEvaluateBenchmarkSetup = setup;
})();
