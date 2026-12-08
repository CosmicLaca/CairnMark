(() => {
    "use strict";

    const listeners = new AbortController();
    document.addEventListener("cairnmark:navigation-before", () => {
        listeners.abort();
    }, { once: true });

    const stateText = (enabled) => (
        `Threat and hidden malware detection on responses: ${enabled ? "on" : "off"}`
    );

    const render = (badge, enabled) => {
        const icon = badge.querySelector("[data-threat-detection-icon]");
        if (!icon) return;
        icon.src = enabled ? icon.dataset.onSrc : icon.dataset.offSrc;
        badge.dataset.state = enabled ? "on" : "off";
        badge.setAttribute("aria-label", stateText(enabled));
        badge.hidden = false;
    };

    const update = async (badge, select) => {
        const [provider, ...modelParts] = String(select.value || "").split("::");
        const model = modelParts.join("::").trim();
        if (!provider.trim() || !model) {
            badge.hidden = true;
            return;
        }
        const query = new URLSearchParams({ provider: provider.trim(), model });
        try {
            const endpoint = `${badge.dataset.statusUrl}?${query}`;
            const payload = window.CairnmarkApi
                ? await window.CairnmarkApi.request(endpoint)
                : await fetch(endpoint).then((response) => response.json());
            render(badge, payload.threat_detection !== false);
        } catch (error) {
            badge.hidden = true;
            console.error("Could not load model threat detection state:", error);
        }
    };

    const init = () => {
        document.querySelectorAll("[data-threat-detection-badge]").forEach((badge) => {
            const select = document.getElementById(badge.dataset.modelSelect || "");
            if (!select) return;
            select.addEventListener(
                "change",
                () => update(badge, select),
                { signal: listeners.signal },
            );
            void update(badge, select);
        });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, {
            once: true,
            signal: listeners.signal,
        });
    } else {
        init();
    }
})();
