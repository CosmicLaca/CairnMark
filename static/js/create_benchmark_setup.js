(() => {
    "use strict";

    const variationModal = document.querySelector("[data-benchmark-variation-modal]");
    const variationOpen = document.querySelector("[data-benchmark-variation-open]");
    const variationSave = document.querySelector("[data-benchmark-variation-save]");
    const variationCancel = document.querySelectorAll("[data-benchmark-variation-cancel]");
    const variationSummary = document.querySelector("[data-benchmark-variation-summary]");
    const variationError = document.querySelector("[data-benchmark-variation-error]");
    const variationInputs = [
        ...document.querySelectorAll("[data-benchmark-variation-range]"),
    ];

    const collectVariationRanges = () => Object.fromEntries(
        variationInputs.map((input) => [
            input.dataset.benchmarkVariationRange,
            Number(input.value),
        ])
    );
    let variationRanges = collectVariationRanges();

    const syncVariationInputs = () => {
        variationInputs.forEach((input) => {
            input.value = String(variationRanges[input.dataset.benchmarkVariationRange]);
        });
        if (variationError) variationError.textContent = "";
    };

    const formatRangeValue = (value, integer = false) => (
        integer ? String(Math.round(value)) : String(Number(value.toFixed(4)))
    );

    const updateVariationSummary = () => {
        if (!variationSummary) return;
        const ranges = variationRanges;
        variationSummary.textContent = [
            `Ranges: Temperature ${formatRangeValue(ranges.variation_temperature_min)}–${formatRangeValue(ranges.variation_temperature_max)}`,
            `Top K ${formatRangeValue(ranges.variation_top_k_min, true)}–${formatRangeValue(ranges.variation_top_k_max, true)}`,
            `Top P ${formatRangeValue(ranges.variation_top_p_min)}–${formatRangeValue(ranges.variation_top_p_max)}`,
            `Min P ${formatRangeValue(ranges.variation_min_p_min)}–${formatRangeValue(ranges.variation_min_p_max)}`,
        ].join(", ") + ".";
    };

    const closeVariationModal = () => {
        syncVariationInputs();
        if (variationModal) variationModal.hidden = true;
    };

    const validateVariationRanges = (ranges) => {
        for (const input of variationInputs) {
            const value = ranges[input.dataset.benchmarkVariationRange];
            if (!Number.isFinite(value) || !input.checkValidity()) {
                return "Enter every range within the limits shown by its input.";
            }
        }
        for (const name of ["temperature", "top_k", "top_p", "min_p"]) {
            if (ranges[`variation_${name}_min`] > ranges[`variation_${name}_max`]) {
                return `${name.replaceAll("_", " ")} minimum cannot exceed its maximum.`;
            }
        }
        return "";
    };

    variationOpen?.addEventListener("click", () => {
        syncVariationInputs();
        variationModal.hidden = false;
        variationInputs[0]?.focus();
    });
    variationSave?.addEventListener("click", () => {
        const candidate = collectVariationRanges();
        const error = validateVariationRanges(candidate);
        if (error) {
            if (variationError) variationError.textContent = error;
            return;
        }
        variationRanges = candidate;
        updateVariationSummary();
        if (variationModal) variationModal.hidden = true;
    });
    variationCancel.forEach((button) => button.addEventListener("click", closeVariationModal));
    variationModal?.addEventListener("click", (event) => {
        if (event.target === variationModal) closeVariationModal();
    });
    variationModal?.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeVariationModal();
    });
    updateVariationSummary();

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
        extraValues: () => ({ ...variationRanges }),
    });
})();
