(() => {
    "use strict";

    const boundedColumnShares = (widths, maxTextLengths) => {
        const columnCount = widths.length;
        if (columnCount < 2) return widths.map(() => 100);
        const normalMinimum = 50 / columnCount;
        const shortTextMinimum = 25 / columnCount;
        const maximum = 200 / columnCount;
        const minimums = widths.map((_width, index) => (
            Number(maxTextLengths[index]) <= 4
                ? shortTextMinimum
                : normalMinimum
        ));
        const weights = widths.map((width) => Math.max(width, 1));
        const totalWeight = weights.reduce((total, weight) => total + weight, 0);
        const proportional = weights.map((weight) => 100 * weight / totalWeight);
        const widestIndex = weights.reduce(
            (widest, weight, index) => weight > weights[widest] ? index : widest,
            0
        );
        const usesShortTextRange = proportional.some((share, index) => (
            minimums[index] === shortTextMinimum && share < normalMinimum
        ));
        if (usesShortTextRange) {
            const specialShares = proportional.map((share, index) => Math.min(
                maximum,
                Math.max(minimums[index], share)
            ));
            const remainingForWidest = 100 - specialShares.reduce(
                (total, share, index) => (
                    index === widestIndex ? total : total + share
                ),
                0
            );
            if (remainingForWidest >= minimums[widestIndex]) {
                specialShares[widestIndex] = remainingForWidest;
                return specialShares;
            }
        }
        const shares = weights.map((weight, index) => Math.min(
            maximum,
            Math.max(minimums[index], 100 * weight / totalWeight)
        ));
        let difference = 100 - shares.reduce((total, share) => total + share, 0);
        while (Math.abs(difference) > 0.0001) {
            const increasing = difference > 0;
            const eligible = shares.map((_share, index) => index).filter(
                (index) => increasing
                    ? shares[index] < maximum
                    : shares[index] > minimums[index]
            );
            if (!eligible.length) break;
            const eligibleWeight = eligible.reduce(
                (total, index) => total + weights[index],
                0
            );
            let applied = 0;
            eligible.forEach((index) => {
                const requested = Math.abs(difference) * (
                    weights[index] / eligibleWeight
                );
                const capacity = increasing
                    ? maximum - shares[index]
                    : shares[index] - minimums[index];
                const adjustment = Math.min(requested, capacity);
                shares[index] += increasing ? adjustment : -adjustment;
                applied += adjustment;
            });
            if (applied <= 0.0001) break;
            difference += increasing ? -applied : applied;
        }
        return shares;
    };

    const balance = (root) => {
        root?.querySelectorAll(
            ".markdown-table-wrap table:not([data-balanced-columns])"
        ).forEach((table) => {
            const cells = Array.from(table.rows[0]?.cells || []);
            if (cells.length < 2) return;
            const widths = cells.map((cell) => cell.getBoundingClientRect().width);
            if (!widths.every((width) => width > 0)) return;
            const maxTextLengths = cells.map((_cell, columnIndex) => Math.max(
                ...Array.from(table.rows).map((row) => (
                    row.cells[columnIndex]?.textContent || ""
                ).trim().length)
            ));
            const colgroup = document.createElement("colgroup");
            boundedColumnShares(widths, maxTextLengths).forEach((share) => {
                const column = document.createElement("col");
                column.style.width = `${share.toFixed(4)}%`;
                colgroup.appendChild(column);
            });
            table.prepend(colgroup);
            table.dataset.balancedColumns = "true";
            table.classList.add("markdown-table-balanced");
        });
    };

    const extract = (table) => {
        const cellText = (cell) => (
            cell.dataset.exportText || cell.textContent || ""
        ).trim();
        const headerCells = Array.from(
            table.querySelectorAll("thead tr:first-child th")
        );
        const headers = headerCells.map(cellText);
        const aligns = headerCells.map((cell) => {
            if (cell.classList.contains("markdown-table-align-right")) return "right";
            if (cell.classList.contains("markdown-table-align-center")) return "center";
            return "left";
        });
        const bodyRows = Array.from(table.querySelectorAll("tbody tr, tfoot tr"));
        const rows = bodyRows.map((row) => (
            Array.from(row.querySelectorAll("td")).map(cellText)
        ));
        bodyRows.forEach((row, index) => {
            const rowHeader = row.querySelector("th");
            if (rowHeader) rows[index].unshift(cellText(rowHeader));
        });
        const style = table.dataset.exportVariant === "fancy" ? {
            variant: "fancy",
            header_tones: headerCells.map((cell) => cell.dataset.exportTone || "header"),
            row_tones: bodyRows.map((row) => Array.from(
                row.querySelectorAll("th, td")
            ).map((cell) => cell.dataset.exportTone || "")),
        } : null;
        return { headers, rows, aligns, style };
    };

    const toMarkdown = ({ headers, rows, aligns }) => {
        const escape = (value) => String(value || "")
            .replace(/\|/g, "\\|")
            .replace(/\n/g, " ");
        const marker = (alignment) => {
            if (alignment === "right") return "---:";
            if (alignment === "center") return ":---:";
            return "---";
        };
        const header = `| ${headers.map(escape).join(" | ")} |`;
        const separator = `| ${(aligns.length ? aligns : headers.map(() => "left"))
            .map(marker).join(" | ")} |`;
        const body = rows.map((row) => (
            `| ${headers.map((_header, index) => escape(row[index] || "")).join(" | ")} |`
        ));
        return [header, separator, ...body].join("\n");
    };

    const toJson = ({ headers, rows }) => {
        const cols = Array.isArray(headers) ? headers : [];
        const result = {};
        const dataHeaders = cols.slice(1);
        dataHeaders.forEach((header) => {
            const key = String(header || "").trim();
            if (!key) return;
            result[key] = {};
        });
        (Array.isArray(rows) ? rows : []).forEach((row) => {
            const cells = Array.isArray(row) ? row : [];
            const rowKey = String(cells[0] || "").trim();
            if (!rowKey) return;
            dataHeaders.forEach((header, index) => {
                const key = String(header || "").trim();
                if (!key) return;
                result[key][rowKey] = String(cells[index + 1] ?? "");
            });
        });
        return JSON.stringify(result, null, 2);
    };

    const saveBlob = async (blob, suggestedName, types) => {
        if (typeof window.showSaveFilePicker === "function") {
            try {
                const handle = await window.showSaveFilePicker({ suggestedName, types });
                const writable = await handle.createWritable();
                await writable.write(blob);
                await writable.close();
                return "saved";
            } catch (error) {
                if (error?.name === "AbortError") return "cancelled";
                throw error;
            }
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = suggestedName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        return "saved";
    };

    const exportFromButton = async (button, suggestedName = null) => {
        const table = button.closest(".markdown-table-wrap")?.querySelector("table");
        if (!table) return;
        const format = (button.dataset.tableExport || "").toLowerCase();
        const data = extract(table);
        const extension = { pdf: "pdf", docx: "rtf", xls: "xls", md: "md", json: "json" }[format];
        const mimeType = {
            pdf: "application/pdf",
            docx: "application/rtf",
            xls: "application/vnd.ms-excel",
            md: "text/markdown",
            json: "application/json",
        }[format];
        if (!extension || !mimeType) return;
        const oldTitle = button.title;
        button.disabled = true;
        try {
            let blob;
            if (format === "md") {
                blob = new Blob([toMarkdown(data)], { type: mimeType });
            } else if (format === "json") {
                blob = new Blob([toJson(data)], { type: mimeType });
            } else {
                const response = await fetch("/chat/export_table", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ format, ...data }),
                });
                if (!response.ok) {
                    const payload = await response.json().catch(() => ({}));
                    throw new Error(payload.error || "Export failed");
                }
                blob = await response.blob();
            }
            await saveBlob(blob, suggestedName || `table.${extension}`, [{
                description: format.toUpperCase(),
                accept: { [mimeType]: [`.${extension}`] },
            }]);
        } catch (error) {
            if (error?.name !== "AbortError") {
                button.title = "Export failed";
                window.setTimeout(() => { button.title = oldTitle; }, 1500);
            }
        } finally {
            button.disabled = false;
        }
    };

    window.CairnmarkTableTools = Object.freeze({
        balance,
        exportFromButton,
        saveBlob,
    });
})();
