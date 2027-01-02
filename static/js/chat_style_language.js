(() => {
    "use strict";

    const OPTIONS = {
        shape: [
            "None",
            "Table",
            "Charts",
            "Steps",
            "Bullet list",
            "Checklist",
            "Short answer",
            "Summary first, then details",
            "Headed sections",
            "Comparison table",
            "Pros and cons",
            "Q&A",
            "FAQ",
            "Timeline",
            "Outline",
            "Email",
            "Report",
            "Decision matrix",
            "Flow diagram (SVG)",
            "JSON"
        ],
        tone: [
            "None",
            "Business",
            "Friendly",
            "Technical",
            "Formal",
            "Casual",
            "Neutral",
            "Concise",
            "Detailed",
            "Plain language",
            "Beginner-friendly",
            "Expert",
            "Academic",
            "Article writer",
            "Journalistic",
            "Instructional",
            "Persuasive",
            "Diplomatic",
            "Critical reviewer",
            "Storytelling",
            "Social"
        ],
        language: [
            "None",
            "English",
            "Spanish",
            "French",
            "German",
            "Italian",
            "Portuguese",
            "Dutch",
            "Polish",
            "Russian",
            "Ukrainian",
            "Czech",
            "Slovak",
            "Hungarian",
            "Romanian",
            "Bulgarian",
            "Greek",
            "Turkish",
            "Arabic",
            "Hebrew",
            "Hindi",
            "Bengali",
            "Urdu",
            "Chinese",
            "Japanese",
            "Korean",
            "Vietnamese",
            "Thai",
            "Indonesian",
            "Malay",
            "Swedish",
            "Norwegian",
            "Danish",
            "Finnish",
            "Estonian",
            "Latvian",
            "Lithuanian"
        ]
    };

    const normalize = (value) => String(value || "").trim().toLowerCase();

    const initSelect = (root) => {
        const key = root.dataset.styleSelect || "";
        const input = root.querySelector("[data-style-select-input]");
        const list = root.querySelector("[data-style-select-list]");
        const options = Array.isArray(OPTIONS[key]) ? OPTIONS[key].slice() : [];
        if (!input || !list) return;

        let selected = "None";
        let activeIndex = -1;

        const filteredOptions = () => {
            const query = normalize(input.value);
            if (!query || query === normalize(selected)) return options;
            return options.filter((option) => normalize(option).includes(query));
        };

        const closeList = () => {
            list.hidden = true;
            activeIndex = -1;
        };

        const openList = () => {
            render();
            list.hidden = false;
        };

        const setSelected = (value) => {
            selected = options.includes(value) ? value : "None";
            input.value = selected;
            root.dataset.selectedValue = selected;
            closeList();
        };

        const render = () => {
            const items = filteredOptions();
            list.replaceChildren();
            if (!items.length) {
                const empty = document.createElement("div");
                empty.className = "chat-style-select-option";
                empty.textContent = "No matches";
                empty.setAttribute("aria-disabled", "true");
                list.appendChild(empty);
                return;
            }
            items.forEach((option, index) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "chat-style-select-option";
                button.dataset.value = option;
                button.textContent = option;
                button.classList.toggle("is-selected", option === selected);
                button.classList.toggle("is-active", index === activeIndex);
                button.addEventListener("mousedown", (event) => {
                    event.preventDefault();
                    setSelected(option);
                });
                list.appendChild(button);
            });
        };

        input.value = selected;
        root.dataset.selectedValue = selected;

        input.addEventListener("focus", () => {
            openList();
        });

        input.addEventListener("click", () => {
            openList();
        });

        input.addEventListener("input", () => {
            activeIndex = -1;
            openList();
        });

        input.addEventListener("keydown", (event) => {
            const items = filteredOptions();
            if (event.key === "ArrowDown") {
                event.preventDefault();
                if (list.hidden) openList();
                if (!items.length) return;
                activeIndex = Math.min(items.length - 1, activeIndex + 1);
                render();
            } else if (event.key === "ArrowUp") {
                event.preventDefault();
                if (list.hidden) openList();
                if (!items.length) return;
                activeIndex = Math.max(0, activeIndex - 1);
                render();
            } else if (event.key === "Enter") {
                if (!list.hidden && activeIndex >= 0 && items[activeIndex]) {
                    event.preventDefault();
                    setSelected(items[activeIndex]);
                }
            } else if (event.key === "Escape") {
                closeList();
                input.value = selected;
            }
        });

        input.addEventListener("blur", () => {
            window.setTimeout(() => {
                if (!root.contains(document.activeElement)) {
                    const typed = input.value.trim();
                    if (options.includes(typed)) {
                        setSelected(typed);
                        return;
                    }
                    input.value = selected;
                    closeList();
                }
            }, 0);
        });

        root.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeList();
        });
    };

    const init = () => {
        document.querySelectorAll("[data-style-select]").forEach(initSelect);
        document.addEventListener("click", (event) => {
            document.querySelectorAll("[data-style-select]").forEach((root) => {
                if (root.contains(event.target)) return;
                const list = root.querySelector("[data-style-select-list]");
                const input = root.querySelector("[data-style-select-input]");
                if (list) list.hidden = true;
                if (input) {
                    const selected = root.dataset.selectedValue || "None";
                    if (document.activeElement !== input) input.value = selected;
                }
            });
        });

        const getSelected = (key) => {
            const root = document.querySelector(`[data-style-select="${key}"]`);
            const value = String((root && root.dataset.selectedValue) || "None").trim();
            return value || "None";
        };

        window.getChatStyleLanguage = () => getSelected("language");
        window.getChatStyleShape = () => getSelected("shape");
        window.getChatStyleTone = () => getSelected("tone");
        window.getChatStyleSettings = () => ({
            shape: getSelected("shape"),
            tone: getSelected("tone"),
            language: getSelected("language"),
        });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
