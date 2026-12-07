(() => {
    "use strict";

    const COOKIE_NAME = "cairnmark_theme";
    const DEFAULT_THEME = "default";
    const root = document.documentElement;
    const selector = document.getElementById("template-selector");

    if (!selector) return;

    const availableThemes = new Set(
        [...selector.options].map((option) => option.value)
    );

    const overrideUrl = (filename, theme) => {
        const rootUrl = root.dataset.themeRoot || "/static/css/";
        const baseUrl = new URL(rootUrl, window.location.href);
        return new URL(`${theme}/${filename}`, baseUrl).href;
    };

    const persistTheme = (theme) => {
        const maxAge = 60 * 60 * 24 * 365;
        document.cookie = `${COOKIE_NAME}=${encodeURIComponent(theme)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
    };

    const applyTheme = async (requestedTheme) => {
        const theme = availableThemes.has(requestedTheme)
            ? requestedTheme
            : DEFAULT_THEME;
        const baseLinks = [
            ...document.querySelectorAll("link[data-theme-base-stylesheet]"),
        ];
        root.dataset.themeLoading = "true";
        selector.value = theme;

        const loads = baseLinks.map((baseLink) => new Promise((resolve) => {
            const filename = baseLink.dataset.themeBaseStylesheet;
            const existing = [...document.querySelectorAll(
                "link[data-theme-override-stylesheet]"
            )].find((link) => link.dataset.themeOverrideStylesheet === filename);
            if (theme === DEFAULT_THEME) {
                existing?.remove();
                resolve();
                return;
            }
            const nextUrl = overrideUrl(filename, theme);
            if (existing?.href === nextUrl) {
                resolve();
                return;
            }
            const next = document.createElement("link");
            next.rel = "stylesheet";
            next.href = nextUrl;
            next.dataset.themeOverrideStylesheet = filename;
            if (baseLink.hasAttribute("data-navigation-persist")) {
                next.setAttribute("data-navigation-persist", "");
            }
            next.addEventListener("load", () => {
                existing?.remove();
                resolve();
            }, { once: true });
            next.addEventListener("error", () => {
                next.remove();
                resolve();
            }, { once: true });
            baseLink.insertAdjacentElement("afterend", next);
        }));

        await Promise.all(loads);
        root.dataset.theme = theme;
        persistTheme(theme);
        delete root.dataset.themeLoading;
        document.dispatchEvent(new CustomEvent("cairnmark:theme-change", {
            detail: { theme },
        }));
    };

    selector.addEventListener("change", () => {
        applyTheme(selector.value);
    });
})();
