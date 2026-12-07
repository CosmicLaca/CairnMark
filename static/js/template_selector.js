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

    const stylesheetUrl = (filename, theme) => {
        const rootUrl = root.dataset.themeRoot || "/static/css/";
        const baseUrl = new URL(rootUrl, window.location.href);
        const prefix = theme === DEFAULT_THEME ? "" : `${theme}/`;
        return new URL(`${prefix}${filename}`, baseUrl).href;
    };

    const persistTheme = (theme) => {
        const maxAge = 60 * 60 * 24 * 365;
        document.cookie = `${COOKIE_NAME}=${encodeURIComponent(theme)}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
    };

    const applyTheme = async (requestedTheme) => {
        const theme = availableThemes.has(requestedTheme)
            ? requestedTheme
            : DEFAULT_THEME;
        const links = [...document.querySelectorAll("link[data-theme-stylesheet]")];
        root.dataset.theme = theme;
        root.dataset.themeLoading = "true";
        selector.value = theme;
        persistTheme(theme);

        const loads = links.map((link) => new Promise((resolve) => {
            const nextUrl = stylesheetUrl(link.dataset.themeStylesheet, theme);
            if (link.href === nextUrl) {
                resolve();
                return;
            }
            link.addEventListener("load", resolve, { once: true });
            link.addEventListener("error", resolve, { once: true });
            link.href = nextUrl;
        }));

        await Promise.all(loads);
        delete root.dataset.themeLoading;
        document.dispatchEvent(new CustomEvent("cairnmark:theme-change", {
            detail: { theme },
        }));
    };

    selector.addEventListener("change", () => {
        applyTheme(selector.value);
    });
})();
