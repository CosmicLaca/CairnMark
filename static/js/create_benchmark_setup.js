(() => {
    "use strict";

    window.CairnmarkBenchmarkSetup = window.CairnmarkBenchmarkSetupFactory.create({
        model: "#model",
        fields: {
            temperature: "[data-benchmark-temperature]",
            top_p: "[data-benchmark-top-p]",
            top_k: "[data-benchmark-top-k]",
            min_p: "[data-benchmark-min-p]",
            similarity_cutoff: "[data-benchmark-similarity-cutoff]",
        },
        switchFields: {
            more_variants: "[data-benchmark-more-variants]",
        },
        createLog: "[data-benchmark-create-log]",
        saveButton: "[data-benchmark-save-settings]",
        message: "[data-benchmark-setup-message]",
        moreButton: "[data-benchmark-more-params]",
        moreState: "[data-benchmark-more-state]",
        modal: "[data-benchmark-more-modal]",
        modalContent: "[data-benchmark-more-content]",
        setButton: "[data-benchmark-more-set]",
        unsetButton: "[data-benchmark-more-unset]",
        inputIdPrefix: "benchmark-more-param",
        inputDataAttribute: "data-benchmark-more-param",
        saveUrl: "/create_benchmark/settings",
        savedMessage: "Benchmark setup saved.",
    });
})();
