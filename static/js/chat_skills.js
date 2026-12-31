(() => {
    "use strict";

    const SKILLS = Array.isArray(window.CairnmarkChatSkills)
        ? window.CairnmarkChatSkills.map((name) => String(name || "").trim()).filter(Boolean)
        : [];

    const init = () => {
        const control = document.querySelector("[data-chat-skill-control]");
        const toggle = control?.querySelector("[data-chat-skill-toggle]");
        const dropdown = control?.querySelector("[data-chat-skill-dropdown]");
        if (!control || !toggle || !dropdown) return;

        const enabled = new Set();

        const syncAllSwitch = () => {
            const allOn = SKILLS.length > 0 && enabled.size === SKILLS.length;
            const allBtn = dropdown.querySelector("[data-skill-select-all]");
            if (!allBtn) return;
            allBtn.setAttribute("aria-checked", allOn ? "true" : "false");
        };

        const render = () => {
            dropdown.replaceChildren();

            const allBtn = document.createElement("button");
            allBtn.type = "button";
            allBtn.className = "chat-tool-subservice-select-all";
            allBtn.dataset.skillSelectAll = "";
            allBtn.setAttribute("role", "switch");
            allBtn.setAttribute("aria-checked", "false");
            allBtn.innerHTML = '<span>All skills</span><span class="chat-tool-subservice-select-all-switch" aria-hidden="true"></span>';
            allBtn.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                const allOn = enabled.size === SKILLS.length;
                enabled.clear();
                if (!allOn) {
                    SKILLS.forEach((name) => enabled.add(name));
                }
                render();
                open();
            });
            dropdown.appendChild(allBtn);

            SKILLS.forEach((name) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "chat-tool-subservice-name";
                btn.dataset.skillName = name;
                btn.textContent = name;
                btn.classList.toggle("is-enabled", enabled.has(name));
                btn.addEventListener("click", (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    if (enabled.has(name)) enabled.delete(name);
                    else enabled.add(name);
                    btn.classList.toggle("is-enabled", enabled.has(name));
                    syncAllSwitch();
                    syncToggleState();
                });
                dropdown.appendChild(btn);
            });

            syncAllSwitch();
            syncToggleState();
        };

        const syncToggleState = () => {
            const count = enabled.size;
            const label = count ? `Skills (${count} selected)` : "Skills";
            toggle.title = label;
            toggle.setAttribute("aria-label", label);
            const icon = control.querySelector("[data-chat-skill-icon]");
            if (icon) {
                icon.classList.toggle("chat-tool-capability--inactive", count === 0);
                icon.classList.toggle("chat-skill-icon--active", count > 0);
            }
            control.classList.toggle("has-selected-skills", count > 0);
        };

        const open = () => {
            control.classList.add("is-expanded");
            toggle.setAttribute("aria-expanded", "true");
            dropdown.hidden = false;
        };

        const close = () => {
            control.classList.remove("is-expanded");
            toggle.setAttribute("aria-expanded", "false");
            dropdown.hidden = true;
        };

        toggle.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (dropdown.hidden) open();
            else close();
        });

        document.addEventListener("click", (event) => {
            if (control.contains(event.target)) return;
            close();
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") close();
        });

        window.getSelectedChatSkills = () => Array.from(enabled);

        render();
        close();
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
