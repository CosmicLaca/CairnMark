(() => {
    "use strict";

    const CONFIGS = [
        {
            control: '[data-chat-skill-control="app"]',
            listKey: "CairnmarkChatSkills",
            getter: "getSelectedChatSkills",
            allLabel: "All skills",
        },
        {
            control: '[data-chat-skill-control="user"]',
            listKey: "CairnmarkChatUserSkills",
            getter: "getSelectedUserChatSkills",
            allLabel: "All user skills",
        },
    ];

    const controllers = [];

    const initControl = (config) => {
        const control = document.querySelector(config.control);
        const toggle = control?.querySelector("[data-chat-skill-toggle]");
        const dropdown = control?.querySelector("[data-chat-skill-dropdown]");
        if (!control || !toggle || !dropdown) return null;

        const rawSkills = Array.isArray(window[config.listKey]) ? window[config.listKey] : [];
        const skills = rawSkills
            .map((item) => {
                if (typeof item === "string") {
                    const name = item.trim();
                    return name ? { name, description: "" } : null;
                }
                if (!item || typeof item !== "object") return null;
                const name = String(item.name || "").trim();
                if (!name) return null;
                const description = String(item.description || "").trim();
                return { name, description };
            })
            .filter(Boolean);
        const enabled = new Set();

        const syncToggleState = () => {
            const count = enabled.size;
            const labelBase = toggle.dataset.baseLabel || "Skills";
            const label = count ? `${labelBase} (${count} selected)` : labelBase;
            toggle.title = label;
            toggle.setAttribute("aria-label", label);
            const icon = control.querySelector("[data-chat-skill-icon]");
            if (icon) {
                icon.classList.toggle("chat-tool-capability--inactive", count === 0);
                icon.classList.toggle("chat-skill-icon--active", count > 0);
            }
            control.classList.toggle("has-selected-skills", count > 0);
        };

        const syncAllSwitch = () => {
            const allOn = skills.length > 0 && enabled.size === skills.length;
            const allBtn = dropdown.querySelector("[data-skill-select-all]");
            if (!allBtn) return;
            allBtn.setAttribute("aria-checked", allOn ? "true" : "false");
        };

        const open = () => {
            controllers.forEach((item) => {
                if (item !== api) item.close();
            });
            control.classList.add("is-expanded");
            toggle.setAttribute("aria-expanded", "true");
            dropdown.hidden = false;
        };

        const close = () => {
            control.classList.remove("is-expanded");
            toggle.setAttribute("aria-expanded", "false");
            dropdown.hidden = true;
        };
        const api = { close };

        const render = () => {
            dropdown.replaceChildren();

            const allBtn = document.createElement("button");
            allBtn.type = "button";
            allBtn.className = "chat-tool-subservice-select-all";
            allBtn.dataset.skillSelectAll = "";
            allBtn.setAttribute("role", "switch");
            allBtn.setAttribute("aria-checked", "false");
            allBtn.innerHTML = `<span>${config.allLabel}</span><span class="chat-tool-subservice-select-all-switch" aria-hidden="true"></span>`;
            allBtn.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                const allOn = enabled.size === skills.length;
                enabled.clear();
                if (!allOn) {
                    skills.forEach((skill) => enabled.add(skill.name));
                }
                render();
                open();
            });
            dropdown.appendChild(allBtn);

            skills.forEach((skill) => {
                const name = skill.name;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "chat-tool-subservice-name";
                btn.dataset.skillName = name;
                btn.textContent = name;
                btn.title = skill.description || name;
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

        window[config.getter] = () => Array.from(enabled);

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

        render();
        close();
        return api;
    };

    const init = () => {
        CONFIGS.forEach((config) => {
            const api = initControl(config);
            if (api) controllers.push(api);
        });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
