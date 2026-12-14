(() => {
    "use strict";

    const labels = Object.freeze({
        mtp: "MTP",
        dflash: "DFlash",
        dflash2: "DFlash2",
        eagle3: "EAGLE-3",
        dspark: "DSpark",
        lilicorr: "LiliCorr",
        "ngram-simple": "N-gram Simple",
        "ngram-map-k": "N-gram Map K",
        "ngram-map-k4v": "N-gram Map K4V",
        "ngram-mod": "N-gram Mod",
        "ngram-cache": "N-gram Cache",
    });

    const normalize = (value) => String(value || "mtp").trim().toLowerCase();
    const shortLabel = (value) => labels[normalize(value)] || "Speculative decoding";

    window.CairnmarkSpeculative = Object.freeze({
        shortLabel,
        supportLabel: (value) => `${shortLabel(value)} speculative decoding`,
    });
})();
