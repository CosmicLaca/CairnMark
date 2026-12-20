(() => {
    const infos = document.querySelectorAll("[data-maint-preset-info]");
    if (!infos.length) return;

    const placeTooltip = (info) => {
        const tooltip = info.querySelector(".maint-info-tooltip");
        if (!tooltip) return;
        const rect = info.getBoundingClientRect();
        const margin = 16;
        const width = Math.min(544, window.innerWidth - margin * 2);
        let left = rect.right - width;
        if (left < margin) left = margin;
        if (left + width > window.innerWidth - margin) {
            left = window.innerWidth - margin - width;
        }
        tooltip.style.width = `${width}px`;
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${rect.bottom + 10}px`;
        tooltip.style.bottom = "auto";

        const tooltipRect = tooltip.getBoundingClientRect();
        const overflowBottom = tooltipRect.bottom - (window.innerHeight - margin);
        if (overflowBottom > 0 && rect.top > tooltipRect.height + 10 + margin) {
            tooltip.style.top = "auto";
            tooltip.style.bottom = `${window.innerHeight - rect.top + 10}px`;
        }
    };

    infos.forEach((info) => {
        info.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
        });
        info.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
        });
        info.addEventListener("mouseenter", () => placeTooltip(info));
        info.addEventListener("focus", () => placeTooltip(info));
    });
})();
