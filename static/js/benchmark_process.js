(() => {
    "use strict";

    const PROCESS_DEFINITIONS = {
        create: {
            label: "Create benchmark",
            path: "/create_benchmark",
            startSelector: "[data-create-benchmark]",
        },
        run: {
            label: "Run benchmark",
            path: "/run_benchmark",
            startSelector: "[data-run-benchmark]",
        },
        evaluate: {
            label: "Evaluate benchmark",
            path: "/evaluate_benchmark",
            startSelector: "[data-evaluate-benchmark-run]",
        },
    };
    const LOCK_MESSAGE = "Another LLM process running.";
    const LOCAL_PROVIDER_MESSAGE = "The selected provider already running on other service";
    const LOCAL_PROVIDERS = new Set(["llama.cpp", "vllm"]);
    const localReservations = new Map();
    let activeProcess = null;

    const localProvider = (modelSpec) => {
        const provider = String(modelSpec || "").split("::", 1)[0].trim().toLowerCase();
        return LOCAL_PROVIDERS.has(provider) ? provider : "";
    };

    const reserveLocalProvider = (modelSpec, owner) => {
        const provider = localProvider(modelSpec);
        const token = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            owner: String(owner || "request"),
            provider,
        };
        if (!provider) return token;
        if (localReservations.has(provider)) return null;
        localReservations.set(provider, token);
        return token;
    };

    const releaseLocalProvider = (token) => {
        if (!token?.provider) return;
        if (localReservations.get(token.provider)?.id === token.id) {
            localReservations.delete(token.provider);
        }
    };

    const currentDefinition = () => activeProcess
        ? PROCESS_DEFINITIONS[activeProcess.kind]
        : null;

    const renderHeaderLink = () => {
        const link = document.querySelector("[data-benchmark-process-link]");
        if (!link) return;
        const definition = currentDefinition();
        const visible = Boolean(
            definition && window.location.pathname !== definition.path
        );
        link.hidden = !visible;
        if (!visible) return;
        link.href = definition.path;
        const label = link.querySelector("[data-benchmark-process-label]");
        if (label) label.textContent = definition.label;
    };

    const restoreButton = (button) => {
        if (!Object.hasOwn(button.dataset, "benchmarkProcessTitle")) return;
        const original = button.dataset.benchmarkProcessTitle;
        if (original) {
            button.title = original;
        } else {
            button.removeAttribute("title");
        }
        delete button.dataset.benchmarkProcessTitle;
        button.disabled = button.dataset.benchmarkProcessDisabled === "true";
        delete button.dataset.benchmarkProcessDisabled;
    };

    const applyButtonLocks = () => {
        Object.entries(PROCESS_DEFINITIONS).forEach(([kind, definition]) => {
            document.querySelectorAll(definition.startSelector).forEach((button) => {
                const locked = Boolean(activeProcess && activeProcess.kind !== kind);
                const runningHere = Boolean(activeProcess && activeProcess.kind === kind);
                if (locked || runningHere) {
                    if (!Object.hasOwn(button.dataset, "benchmarkProcessTitle")) {
                        button.dataset.benchmarkProcessTitle = button.getAttribute("title") || "";
                        button.dataset.benchmarkProcessDisabled = String(button.disabled);
                    }
                    button.disabled = true;
                    button.title = locked ? LOCK_MESSAGE : `${definition.label} is running.`;
                } else {
                    restoreButton(button);
                }
            });
        });
    };

    const snapshot = () => activeProcess
        ? {
            kind: activeProcess.kind,
            label: currentDefinition().label,
            path: currentDefinition().path,
            status: activeProcess.status ? { ...activeProcess.status } : null,
        }
        : null;

    const notify = () => {
        renderHeaderLink();
        applyButtonLocks();
        document.dispatchEvent(new CustomEvent(
            "cairnmark:benchmark-process-change",
            { detail: { active: snapshot() } }
        ));
    };

    const coordinator = {
        start(kind, controller, status = null, modelSpec = "") {
            if (!PROCESS_DEFINITIONS[kind] || activeProcess) return false;
            const reservation = reserveLocalProvider(modelSpec, kind);
            if (!reservation) return false;
            activeProcess = { kind, controller, status, reservation };
            notify();
            return true;
        },
        update(kind, status) {
            if (!activeProcess || activeProcess.kind !== kind) return;
            activeProcess.status = { ...status };
            notify();
        },
        finish(kind) {
            if (!activeProcess || activeProcess.kind !== kind) return;
            releaseLocalProvider(activeProcess.reservation);
            activeProcess = null;
            notify();
        },
        abort(kind) {
            if (!activeProcess || activeProcess.kind !== kind) return;
            activeProcess.controller?.abort();
        },
        isActive(kind = null) {
            return Boolean(activeProcess && (!kind || activeProcess.kind === kind));
        },
        isLocalProviderBusy(modelSpec) {
            const provider = localProvider(modelSpec);
            return Boolean(provider && localReservations.has(provider));
        },
        reserveLocalProvider,
        releaseLocalProvider,
        localProviderMessage: LOCAL_PROVIDER_MESSAGE,
        current() {
            return snapshot();
        },
        sync() {
            renderHeaderLink();
            applyButtonLocks();
        },
    };

    window.CairnmarkBenchmarkProcess = coordinator;
    document.addEventListener("cairnmark:navigation-after", () => coordinator.sync());
    coordinator.sync();
})();
