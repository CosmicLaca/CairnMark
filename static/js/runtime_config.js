(() => {
    "use strict";

    document.querySelectorAll("script[data-cairnmark-runtime]").forEach((node) => {
        try {
            const values = JSON.parse(node.textContent || "{}");
            if (!values || Array.isArray(values) || typeof values !== "object") {
                return;
            }
            Object.entries(values).forEach(([name, value]) => {
                if (/^Cairnmark[A-Za-z0-9]+$/.test(name)) {
                    window[name] = value;
                }
            });
        } catch (error) {
            window.console.error("CairnMark runtime configuration is invalid.", error);
        }
    });
})();
