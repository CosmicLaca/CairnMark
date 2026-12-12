(() => {
    "use strict";

    if (window.__cairnmarkUpdateBound) return;
    window.__cairnmarkUpdateBound = true;

    const readJson = async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(payload.error || `Update request failed (${response.status}).`);
        }
        return payload;
    };

    const currentButton = () => document.querySelector("[data-application-update]");

    const applyStatus = (status) => {
        const button = currentButton();
        if (!button || button.classList.contains("is-updating")) return;
        const available = status?.supported === true
            && status?.update_available === true;
        button.hidden = !available;
        button.disabled = false;
        if (available) {
            const commit = String(status.remote_commit || "").slice(0, 12);
            button.title = commit
                ? `Update CairnMark to commit ${commit}`
                : "Update CairnMark";
        } else {
            button.title = "CairnMark is up to date";
        }
    };

    const refreshStatus = async () => {
        const button = currentButton();
        const statusUrl = button?.dataset.updateStatusUrl;
        if (!statusUrl || button.classList.contains("is-updating")) return;
        try {
            const response = await fetch(statusUrl, {
                headers: { Accept: "application/json" },
                cache: "no-store",
            });
            applyStatus(await readJson(response));
        } catch (_error) {
            // A temporary network or server failure must not disrupt the workspace.
        }
    };

    const waitForRestart = async (statusUrl, button, label) => {
        const deadline = Date.now() + 900000;
        while (Date.now() < deadline) {
            await new Promise((resolve) => setTimeout(resolve, 1500));
            try {
                const response = await fetch(statusUrl, {
                    headers: { Accept: "application/json" },
                    cache: "no-store",
                });
                const status = await readJson(response);
                if (status.update_in_progress) continue;
                if (status.last_error) throw new Error(status.last_error);
                if (!status.update_available) {
                    window.location.reload();
                    return;
                }
            } catch (error) {
                if (error instanceof TypeError) continue;
                window.alert(`CairnMark update failed: ${error.message || error}`);
                if (button) {
                    button.disabled = false;
                    button.classList.remove("is-updating");
                }
                if (label) label.textContent = "Update";
                return;
            }
        }
        window.alert(
            "The update did not finish within fifteen minutes. Check instance/application-update.log."
        );
        if (button) {
            button.disabled = false;
            button.classList.remove("is-updating");
        }
        if (label) label.textContent = "Update";
    };

    document.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-application-update]");
        if (!button) return;
        const label = button.querySelector("[data-update-label]");
        const updateUrl = button.dataset.updateUrl;
        const statusUrl = button.dataset.updateStatusUrl;
        if (!updateUrl || !statusUrl) return;

        const confirmed = window.confirm(
            "Update CairnMark now? The local server will restart in a visible terminal."
        );
        if (!confirmed) return;

        button.disabled = true;
        button.classList.add("is-updating");
        if (label) label.textContent = "Updating";
        try {
            const response = await fetch(updateUrl, {
                method: "POST",
                headers: { Accept: "application/json" },
            });
            await readJson(response);
            await waitForRestart(statusUrl, button, label);
        } catch (error) {
            window.alert(`CairnMark update could not start: ${error.message || error}`);
            button.disabled = false;
            button.classList.remove("is-updating");
            if (label) label.textContent = "Update";
        }
    });

    window.setInterval(refreshStatus, 60000);
    refreshStatus();
})();
