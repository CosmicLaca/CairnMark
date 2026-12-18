(() => {
    "use strict";

    window.CairnmarkRunBenchmarkSetup = window.CairnmarkBenchmarkSetupFactory.create({
        model: "#create-benchmark-model",
        fields: {
            temperature: "[data-run-benchmark-temperature]",
            top_p: "[data-run-benchmark-top-p]",
            top_k: "[data-run-benchmark-top-k]",
            seed: "[data-run-benchmark-seed]",
            min_p: "[data-run-benchmark-min-p]",
        },
        seedSwitch: "[data-run-benchmark-seed-switch]",
        createLog: "[data-run-benchmark-create-log]",
        saveButton: "[data-run-benchmark-save-settings]",
        message: "[data-run-benchmark-setup-message]",
        moreButton: "[data-run-benchmark-more-params]",
        moreState: "[data-run-benchmark-more-state]",
        modal: "[data-run-benchmark-more-modal]",
        modalContent: "[data-run-benchmark-more-content]",
        setButton: "[data-run-benchmark-more-set]",
        unsetButton: "[data-run-benchmark-more-unset]",
        inputIdPrefix: "run-benchmark-more-param",
        inputDataAttribute: "data-run-benchmark-more-param",
        saveUrl: "/run_benchmark/settings",
        savedMessage: "Benchmark setup saved.",
        stateClasses: true,
        randomizeForRequest: true,
        includeModel: true,
    });
})();
