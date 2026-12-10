(() => {
    "use strict";

    const tabs = [...document.querySelectorAll("[data-category-trigger]")];
    const panels = [...document.querySelectorAll("[data-category-panel]")];
    const fileCount = document.querySelector("[data-visible-file-count]");
    const showButtons = [...document.querySelectorAll("[data-show-benchmark]")];
    const results = document.querySelector("[data-show-benchmark-results]");
    const resultsFilename = results?.querySelector("[data-show-benchmark-filename]");
    const closeButton = results?.querySelector("[data-close-show-benchmark-results]");
    let activeButton = null;

    if (!tabs.length || !panels.length || !fileCount) return;

    const closeResults = (restoreFocus = false) => {
        if (activeButton) {
            activeButton.classList.remove("is-active");
            activeButton.setAttribute("aria-expanded", "false");
            if (restoreFocus) activeButton.focus();
        }
        activeButton = null;
        if (results) results.hidden = true;
    };

    const applyDifficultyFilter = (panel, selectedButton) => {
        const filter = selectedButton.dataset.difficultyFilter;
        const filterButtons = [...panel.querySelectorAll("[data-difficulty-filter]")];
        const files = [...panel.querySelectorAll("[data-benchmark-file]")];
        filterButtons.forEach((button) => {
            const active = button === selectedButton;
            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });
        let visibleCount = 0;
        files.forEach((file) => {
            const visible = filter === "All" || file.dataset.difficulty === filter;
            file.hidden = !visible;
            visibleCount += Number(visible);
        });
        const summary = panel.querySelector("[data-category-file-summary]");
        if (summary) {
            summary.textContent = filter === "All"
                ? `${files.length} ${files.length === 1 ? "file" : "files"}`
                : `${visibleCount} of ${files.length} files`;
        }
        fileCount.textContent = `${visibleCount} ${visibleCount === 1 ? "file" : "files"} ready`;
        closeResults();
    };

    const activateTab = (tab, moveFocus = false) => {
        const targetId = tab.dataset.categoryTrigger;
        tabs.forEach((item) => {
            const active = item === tab;
            item.classList.toggle("is-active", active);
            item.setAttribute("aria-selected", String(active));
            item.tabIndex = active ? 0 : -1;
            if (active && moveFocus) item.focus();
        });
        panels.forEach((panel) => {
            panel.hidden = panel.id !== targetId;
        });
        const panel = document.getElementById(targetId);
        if (!panel) return;
        const allButton = panel.querySelector('[data-difficulty-filter="All"]');
        if (allButton) applyDifficultyFilter(panel, allButton);
    };

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateTab(tab));
        tab.addEventListener("keydown", (event) => {
            let nextIndex;
            if (event.key === "ArrowRight") {
                nextIndex = (index + 1) % tabs.length;
            } else if (event.key === "ArrowLeft") {
                nextIndex = (index - 1 + tabs.length) % tabs.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = tabs.length - 1;
            } else {
                return;
            }
            activateTab(tabs[nextIndex], true);
            event.preventDefault();
        });
    });
    panels.forEach((panel) => {
        panel.querySelectorAll("[data-difficulty-filter]").forEach((button) => {
            button.addEventListener("click", () => applyDifficultyFilter(panel, button));
        });
    });
    showButtons.forEach((button) => {
        button.setAttribute("aria-expanded", "false");
        button.addEventListener("click", () => {
            showButtons.forEach((item) => {
                const active = item === button;
                item.classList.toggle("is-active", active);
                item.setAttribute("aria-expanded", String(active));
            });
            activeButton = button;
            if (results) results.hidden = false;
            if (resultsFilename) resultsFilename.textContent = button.dataset.filename;
            results?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });
    closeButton?.addEventListener("click", () => closeResults(true));
    activateTab(tabs[0]);
})();
