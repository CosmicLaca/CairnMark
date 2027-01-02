(() => {
    "use strict";

    const escapeHtml = (value) => String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    const highlightCode = (code, language) => {
        const lang = String(language || "").toLowerCase();
        const src = String(code);
        if (!lang) return escapeHtml(src);
        const esc = escapeHtml;
        const span = (cls, text) => `<span class="tok-${cls}">${esc(text)}</span>`;
        const rules = [];
        const add = (type, re) => rules.push({ type, re });
        const commonKw = "if|else|for|while|return|function|const|let|var|class|import|from|export|default|async|await|try|catch|finally|throw|new|this|true|false|null|undefined|in|of|switch|case|break|continue|do|typeof|instanceof|void|yield|delete";
        const pyKw = "if|elif|else|for|while|return|def|class|import|from|as|async|await|try|except|finally|raise|with|pass|lambda|True|False|None|in|is|not|and|or|break|continue|yield|global|nonlocal|assert|del|match|case";
        const sqlKw = "select|from|where|insert|into|values|update|set|delete|create|table|alter|drop|join|left|right|inner|outer|on|group|by|order|having|limit|offset|and|or|not|null|as|distinct|case|when|then|else|end|union|all|exists|like|in|is|between|primary|key|foreign|references|index|default";
        if (["javascript", "js", "typescript", "ts", "jsx", "tsx"].includes(lang)) {
            add("comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y);
            add("string", /`(?:\\[\s\S]|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y);
            add("keyword", new RegExp(`\\b(?:${commonKw}|interface|type|enum|implements|extends|public|private|protected|readonly|static)\\b`, "y"));
            add("number", /\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/y);
        } else if (["python", "py"].includes(lang)) {
            add("comment", /#[^\n]*/y);
            add("string", /"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y);
            add("keyword", new RegExp(`\\b(?:${pyKw})\\b`, "y"));
            add("number", /\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/y);
        } else if (["css", "scss", "less"].includes(lang)) {
            add("comment", /\/\*[\s\S]*?\*\//y);
            add("string", /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y);
            add("atrule", /@[a-zA-Z-]+/y);
            add("color", /#[0-9a-fA-F]{3,8}\b/y);
            add("number", /\b\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|s|ms|deg|fr)?\b/y);
            add("keyword", /\b(?:!important|inherit|initial|unset|none|auto|block|inline|flex|grid|absolute|relative|fixed|sticky|solid|dashed|dotted|ease|ease-in|ease-out|ease-in-out|linear)\b/y);
            add("property", /[a-zA-Z-]+(?=\s*:)/y);
            add("selector", /[.#][a-zA-Z_][\w-]*/y);
        } else if (["html", "xml", "svg", "markup"].includes(lang)) {
            add("comment", /<!--[\s\S]*?-->/y);
            add("tag", /<\/?[a-zA-Z][\w:-]*|\/?>/y);
            add("attr", /[a-zA-Z_:][\w:.-]*(?==)/y);
            add("string", /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y);
        } else if (["json"].includes(lang)) {
            add("key", /"(?:\\.|[^"\\])*"(?=\s*:)/y);
            add("string", /"(?:\\.|[^"\\])*"/y);
            add("keyword", /\b(?:true|false|null)\b/y);
            add("number", /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/y);
        } else if (["bash", "sh", "shell", "zsh"].includes(lang)) {
            add("comment", /#[^\n]*/y);
            add("string", /"(?:\\.|[^"\\])*"|'[^']*'/y);
            add("keyword", /\b(?:if|then|else|elif|fi|for|do|done|while|in|case|esac|function|return|export|local|echo|cd|set|unset)\b/y);
            add("number", /\b\d+\b/y);
        } else if (["sql"].includes(lang)) {
            add("comment", /--[^\n]*|\/\*[\s\S]*?\*\//y);
            add("string", /'(?:''|[^'])*'|"(?:\\.|[^"\\])*"/y);
            add("keyword", new RegExp(`\\b(?:${sqlKw})\\b`, "iy"));
            add("number", /\b\d+(?:\.\d+)?\b/y);
        } else {
            add("comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*/y);
            add("string", /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\[\s\S]|[^`])*`/y);
            add("keyword", new RegExp(`\\b(?:${commonKw})\\b`, "y"));
            add("number", /\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/y);
        }
        if (!rules.length) return esc(src);
        let out = "";
        let i = 0;
        while (i < src.length) {
            let matched = false;
            for (let r = 0; r < rules.length; r++) {
                const rule = rules[r];
                rule.re.lastIndex = i;
                const m = rule.re.exec(src);
                if (m && m.index === i) {
                    out += span(rule.type, m[0]);
                    i += m[0].length || 1;
                    matched = true;
                    break;
                }
            }
            if (!matched) {
                out += esc(src[i]);
                i += 1;
            }
        }
        return out;
    };

    const IMAGE_PATH_PATTERN = /\.(?:avif|bmp|gif|jpe?g|png|svg|webp)$/i;
    const AUDIO_PATH_PATTERN = /\.(?:aac|flac|m4a|mp3|oga|ogg|opus|wav)$/i;
    const AUDIO_LABEL_PATTERN = /^\s*(?:(?:direct\s+)?(?:audio\s+)?stream|audio|listen|play|radio)(?:\s+url)?\s*$/i;
    const AUDIO_CONTEXT_PATTERN = /\b(?:(?:direct\s+)?(?:audio\s+)?stream|listen)(?:\s+url)?\s*[:=-]?\s*$/i;

    const videoEmbed = (url) => {
        const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
        if (["youtube.com", "m.youtube.com", "music.youtube.com"].includes(hostname)) {
            const parts = url.pathname.split("/").filter(Boolean);
            const videoId = url.searchParams.get("v")
                || (["embed", "shorts", "live"].includes(parts[0]) ? parts[1] : "");
            if (/^[A-Za-z0-9_-]{11}$/.test(videoId || "")) {
                return {
                    provider: "YouTube",
                    url: `https://www.youtube-nocookie.com/embed/${videoId}`,
                };
            }
        }
        if (hostname === "youtu.be") {
            const videoId = url.pathname.split("/").filter(Boolean)[0] || "";
            if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
                return {
                    provider: "YouTube",
                    url: `https://www.youtube-nocookie.com/embed/${videoId}`,
                };
            }
        }
        if (["vimeo.com", "player.vimeo.com"].includes(hostname)) {
            const videoId = url.pathname.split("/").filter(Boolean)
                .reverse()
                .find((part) => /^\d+$/.test(part));
            if (videoId) {
                return {
                    provider: "Vimeo",
                    url: `https://player.vimeo.com/video/${videoId}`,
                };
            }
        }
        return null;
    };

    const splitLinkSuffix = (value) => {
        let href = String(value);
        let suffix = "";
        const entitySuffix = href.match(/(?:&(?:quot|gt|lt|#39);)+$/);
        if (entitySuffix) {
            suffix = entitySuffix[0];
            href = href.slice(0, -entitySuffix[0].length);
        }
        while (/[.,!?;:\]}]$/.test(href)) {
            suffix = href.slice(-1) + suffix;
            href = href.slice(0, -1);
        }
        while (href.endsWith(")")) {
            const openCount = (href.match(/\(/g) || []).length;
            const closeCount = (href.match(/\)/g) || []).length;
            if (closeCount <= openCount) break;
            suffix = `)${suffix}`;
            href = href.slice(0, -1);
        }
        return { href, suffix };
    };

    const isRemoteHttpUrl = (url) => {
        if (!url || !["http:", "https:"].includes(url.protocol)) return false;
        const host = String(url.hostname || "").toLowerCase();
        if (!host) return false;
        if (host === "localhost" || host === "127.0.0.1" || host === "::1" || host === "0.0.0.0") return false;
        if (host.endsWith(".local")) return false;
        if (/^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)) return false;
        try {
            if (url.origin === window.location.origin) return false;
        } catch (_error) {
        }
        return true;
    };

    const safeLink = (
        label,
        href,
        {
            previewImage = false,
            previewAudio = false,
            embeddedVideos = null,
        } = {}
    ) => {
        try {
            const decodedHref = String(href)
                .replace(/&amp;/g, "&")
                .replace(/&quot;/g, "\"")
                .replace(/&#39;/g, "'");
            const localRelative = isLocalRelativeRef(decodedHref);
            const url = new URL(decodedHref, window.location.origin);
            if (!["http:", "https:", "mailto:"].includes(url.protocol)) {
                return label;
            }
            if (localRelative) {
                if (previewImage && IMAGE_PATH_PATTERN.test(url.pathname)) {
                    return localImagePlaceholder(label);
                }
                return label;
            }
            const remoteHttp = isRemoteHttpUrl(url);
            if (
                previewImage
                && remoteHttp
                && IMAGE_PATH_PATTERN.test(url.pathname)
            ) {
                const safeUrl = escapeHtml(url.href);
                return `<span class="chat-markdown-image-preview" data-chat-image-preview data-image-url="${safeUrl}">`
                    + `<a class="chat-markdown-image-fallback" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${safeUrl}</a>`
                    + `<a class="chat-markdown-image-link" href="${safeUrl}" target="_blank" rel="noopener noreferrer">`
                    + `<img class="chat-markdown-image" alt="External image preview"></a>`
                    + `<button class="chat-markdown-image-reverse" type="button" data-reverse-image-src="${safeUrl}" title="Reverse image search" aria-label="Reverse image search">⌕</button>`
                    + `<button class="chat-markdown-image-download" type="button" title="Download image" aria-label="Download image">⇩</button>`
                    + `</span>`;
            }
            const safeUrl = escapeHtml(url.href);
            const embed = remoteHttp ? videoEmbed(url) : null;
            if (embed) {
                if (embeddedVideos?.has(embed.url)) {
                    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
                }
                embeddedVideos?.add(embed.url);
                const safeEmbedUrl = escapeHtml(embed.url);
                return `<span class="chat-markdown-video-preview">`
                    + `<a class="chat-markdown-video-source" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`
                    + `<span class="chat-markdown-video-frame">`
                    + `<iframe src="${safeEmbedUrl}" title="Embedded ${embed.provider} video" loading="lazy" `
                    + `referrerpolicy="strict-origin-when-cross-origin" `
                    + `allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
                    + `</span></span>`;
            }
            if (
                remoteHttp
                && (
                    previewAudio
                    || AUDIO_PATH_PATTERN.test(url.pathname)
                    || AUDIO_LABEL_PATTERN.test(String(label).replace(/<[^>]*>/g, ""))
                )
            ) {
                return `<span class="chat-markdown-audio-preview" data-chat-audio-preview data-audio-url="${safeUrl}">`
                    + `<a class="chat-markdown-audio-source" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`
                    + `<span class="chat-markdown-audio-player" data-chat-audio-player></span>`
                    + `</span>`;
            }
            const previewAttribute = remoteHttp
                && !IMAGE_PATH_PATTERN.test(url.pathname)
                ? ` data-webpage-preview-url="${safeUrl}"`
                : "";
            const imageInspectAttribute = remoteHttp
                && !IMAGE_PATH_PATTERN.test(url.pathname)
                ? ` data-external-image-candidate="${safeUrl}"`
                : "";
            return `<a href="${safeUrl}"${previewAttribute}${imageInspectAttribute} target="_blank" rel="noopener noreferrer">${label}</a>`;
        } catch (error) {
            return label;
        }
    };

    const renderInline = (
        value,
        { audioHint = false, embeddedVideos = null } = {}
    ) => {
        const protectedParts = [];
        const protect = (html) => {
            const index = protectedParts.length;
            protectedParts.push(html);
            return `@@INLINE${index}@@`;
        };
        let rendered = String(value)
            .replace(/\\([\\`*_])/g, (_match, character) => protect(character))
            .replace(/`([^`]+)`/g, (_match, code) => {
                if (/^https?:\/\/\S+$/i.test(code)) {
                    return protect(safeLink(`<code>${code}</code>`, code, {
                        previewImage: true,
                        embeddedVideos,
                    }));
                }
                return protect(`<code>${code}</code>`);
            })
            .replace(/!?\[([^\]]+)\]\(([^)]+)\)/g, (_match, label, href) => (
                protect(safeLink(label, href, {
                    previewImage: true,
                    previewAudio: audioHint,
                    embeddedVideos,
                }))
            ))
            .replace(/&lt;br\s*\/?&gt;/gi, () => protect("<br>"))
            .replace(/\bhttps?:\/\/[^\s<]+/g, (match, offset, input) => {
                let { href, suffix } = splitLinkSuffix(match);
                const prefix = input.slice(Math.max(0, offset - 48), offset);
                for (const marker of ["**", "__", "*", "_"]) {
                    if (prefix.endsWith(marker) && href.endsWith(marker)) {
                        href = href.slice(0, -marker.length);
                        suffix = marker + suffix;
                        break;
                    }
                }
                const previewAudio = audioHint || AUDIO_CONTEXT_PATTERN.test(prefix);
                return protect(`${safeLink(href, href, {
                    previewImage: true,
                    previewAudio,
                    embeddedVideos,
                })}${suffix}`);
            })
            .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
            .replace(/__([^_]+)__/g, "<strong>$1</strong>")
            .replace(/\*([^*]+)\*/g, "<em>$1</em>")
            .replace(/_([^_]+)_/g, "<em>$1</em>");
        return rendered.replace(/@@INLINE(\d+)@@/g, (_match, index) => (
            protectedParts[Number(index)]
        ));
    };

    const splitTableRow = (value) => {
        let row = String(value).trim();
        if (row.startsWith("|")) row = row.slice(1);
        let trailingBackslashes = 0;
        for (let index = row.length - 2; index >= 0 && row[index] === "\\"; index -= 1) {
            trailingBackslashes += 1;
        }
        if (row.endsWith("|") && trailingBackslashes % 2 === 0) {
            row = row.slice(0, -1);
        }

        const cells = [];
        let cell = "";
        let escaped = false;
        for (const character of row) {
            if (character === "|" && !escaped) {
                cells.push(cell.trim());
                cell = "";
                continue;
            }
            if (character === "\\" && !escaped) {
                escaped = true;
                cell += character;
                continue;
            }
            cell += character;
            escaped = false;
        }
        cells.push(cell.trim());
        return cells.map((item) => item.replace(/\\\|/g, "|"));
    };

    const TABLE_SEPARATOR_PATTERN = /^:?-{3,}:?$/;

    const normalizeTableSeparatorCell = (value) => {
        const cell = String(value).trim();
        if (TABLE_SEPARATOR_PATTERN.test(cell)) return cell;
        const repaired = cell.replace(/^[*_]+|[*_]+$/g, "");
        return TABLE_SEPARATOR_PATTERN.test(repaired) ? repaired : cell;
    };

    const tableAlignments = (value) => {
        const cells = splitTableRow(value).map(normalizeTableSeparatorCell);
        if (!cells.length || !cells.every((cell) => TABLE_SEPARATOR_PATTERN.test(cell))) {
            return null;
        }
        return cells.map((cell) => {
            if (cell.startsWith(":") && cell.endsWith(":")) return "center";
            if (cell.endsWith(":")) return "right";
            return "left";
        });
    };

    const tableCell = (
        tag,
        value,
        alignment,
        { audioHint = false, embeddedVideos = null } = {}
    ) => {
        const className = alignment === "left"
            ? ""
            : ` class="markdown-table-align-${alignment}"`;
        return `<${tag}${className}>${renderInline(value, {
            audioHint,
            embeddedVideos,
        })}</${tag}>`;
    };

    const renderQuoteLines = (lines, embeddedVideos) => {
        const output = [];
        let paragraph = [];
        const flushParagraph = () => {
            if (!paragraph.length) return;
            output.push(`<p>${paragraph.join("<br>")}</p>`);
            paragraph = [];
        };
        lines.forEach((line) => {
            if (/^@@CODEBLOCK\d+@@$/.test(line.trim())) {
                flushParagraph();
                output.push(line.trim());
                return;
            }
            const heading = line.match(/^(#{1,6})\s+(.*)$/);
            if (heading) {
                flushParagraph();
                const level = heading[1].length;
                output.push(`<h${level}>${renderInline(heading[2], {
                    embeddedVideos,
                })}</h${level}>`);
                return;
            }
            if (!line.trim()) {
                flushParagraph();
                return;
            }
            paragraph.push(renderInline(line, { embeddedVideos }));
        });
        flushParagraph();
        return output.join("\n");
    };

    const stripLeakedThinkTags = (value) => String(value || "")
        .replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, "")
        .replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi, "");

    const isLocalRelativeRef = (value) => {
        const ref = String(value || "").trim();
        if (!ref) return false;
        if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(ref)) return false;
        if (ref.startsWith("//") || ref.startsWith("#")) return false;
        return /^(?:\.{1,2}[\\/]|[^\\/]+[\\/])|^(?:\.{1,2}$)/.test(ref) || ref.startsWith(".") || (!ref.startsWith("/") && !ref.includes("://"));
    };

    const decodeEscapedAttr = (value) => String(value || "")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");

    const parseDimensionAttr = (attrs, name, fallback = 30) => {
        const match = String(attrs || "").match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s]+))`, "i"));
        const raw = decodeEscapedAttr(match ? (match[1] ?? match[2] ?? match[3] ?? "") : "").trim();
        if (!raw) return fallback;
        const num = Number.parseFloat(raw);
        if (!Number.isFinite(num) || num <= 0) return fallback;
        return Math.max(16, Math.round(num));
    };

    const localImagePlaceholder = (altText, attrs = "") => {
        const label = String(altText || "Local image").trim() || "Local image";
        const safeLabel = escapeHtml(label);
        const width = parseDimensionAttr(attrs, "width", 30);
        const height = parseDimensionAttr(attrs, "height", 30);
        return `<span class="chat-local-image-placeholder" style="width:${width}px;height:${height}px;" title="${safeLabel} (local path unavailable in chat)" aria-label="${safeLabel} (local path unavailable in chat)">`
            + `<svg viewBox="0 0 24 24" width="${Math.max(14, Math.min(width, height) - 6)}" height="${Math.max(14, Math.min(width, height) - 6)}" aria-hidden="true" focusable="false">`
            + `<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>`
            + `<circle cx="8.5" cy="9" r="1.2" fill="currentColor"/>`
            + `<path d="M6 17l4-4 2.2 2.2L15 12l3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
            + `<path d="M7 7l10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`
            + `</svg>`
            + `</span>`;
    };

    const replaceEscapedLocalHtml = (html) => {
        let out = String(html || "");
        const protectedBlocks = [];
        const protectBlock = (match) => {
            const index = protectedBlocks.length;
            protectedBlocks.push(match);
            return `@@LOCALHTML${index}@@`;
        };
        out = out.replace(/<pre\b[\s\S]*?<\/pre>/gi, protectBlock);
        out = out.replace(/<code\b[\s\S]*?<\/code>/gi, protectBlock);

        // Escaped local <img ...> tags
        out = out.replace(/&lt;img\b([^&]*(?:&(?!gt;)[^&]*)*)&gt;/gi, (match, attrs) => {
            const srcMatch = String(attrs).match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))/i);
            const src = decodeEscapedAttr(srcMatch ? (srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? "") : "");
            if (!isLocalRelativeRef(src)) return match;
            const altMatch = String(attrs).match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))/i);
            const alt = decodeEscapedAttr(altMatch ? (altMatch[1] ?? altMatch[2] ?? altMatch[3] ?? "") : "");
            return localImagePlaceholder(alt, attrs);
        });

        // Escaped local <a ...>...</a> tags: keep inner content only
        out = out.replace(/&lt;a\b([^&]*(?:&(?!gt;)[^&]*)*)&gt;([\s\S]*?)&lt;\/a&gt;/gi, (match, attrs, inner) => {
            const hrefMatch = String(attrs).match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))/i);
            const href = decodeEscapedAttr(hrefMatch ? (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? "") : "");
            if (!isLocalRelativeRef(href)) return match;
            return inner;
        });

        // Allow safe inline formatting tags that were escaped.
        out = out.replace(/&lt;(sub|ins)&gt;([\s\S]*?)&lt;\/\1&gt;/gi, "<$1>$2</$1>");

        return out.replace(/@@LOCALHTML(\d+)@@/g, (_match, index) => protectedBlocks[Number(index)] || "");
    };

    const render = (text) => {
        if (!text) return "";
        const codeBlocks = [];
        const embeddedVideos = new Set();
        let htmlBlockIndex = 0;
        let working = stripLeakedThinkTags(String(text));
        const detectRenderableCodeLang = (lang, raw) => {
            const normalized = String(lang || "").trim().toLowerCase();
            if (["svg", "html", "htm"].includes(normalized)) return normalized;
            if (normalized && !["xml", "markup", "text", "plain", "plaintext"].includes(normalized)) return normalized;
            const trimmed = String(raw || "").trim();
            const lower = trimmed.toLowerCase();
            const svgMatches = trimmed.match(/<svg\b[\s\S]*?<\/svg>/gi) || [];
            if (svgMatches.length > 0 || (lower.startsWith("<svg") && lower.includes("</svg>"))) return "svg";
            if (lower.startsWith("<!doctype html") || lower.startsWith("<html") || /<html\b[\s\S]*<\/html>/i.test(trimmed)) return "html";
            return normalized;
        };

        working = working.replace(/(```(svg|html|htm)\s*\n)\s*```(?:svg|html|htm|xml)?\s*\n/gi, "$1");
        working = working.replace(
            /```(\w*)\n([\s\S]*?)```/g,
            (_match, language, code) => {
                const index = codeBlocks.length;
                const lang = String(language || "").trim();
                let raw = stripLeakedThinkTags(String(code)).replace(/\n$/, "").trimEnd();
                const normalizedLangEarly = detectRenderableCodeLang(lang, raw);
                if (["svg", "html", "htm"].includes(normalizedLangEarly)) {
                    raw = raw.trim();
                    raw = raw.replace(/^```[a-zA-Z0-9_-]*\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
                    if (normalizedLangEarly === "svg") {
                        const svgMatches = raw.match(/<svg\b[\s\S]*?<\/svg>/gi) || [];
                        if (svgMatches.length === 1) {
                            raw = svgMatches[0].trim();
                        } else if (svgMatches.length === 0) {
                            const lower = raw.toLowerCase();
                            const start = lower.indexOf("<svg");
                            const end = lower.lastIndexOf("</svg>");
                            if (start !== -1 && end !== -1 && end >= start) {
                                raw = raw.slice(start, end + "</svg>".length).trim();
                            }
                        }
                    }
                }
                const highlighted = highlightCode(raw, lang);
                const normalizedLang = normalizedLangEarly;
                const isHtml = ["html", "htm"].includes(normalizedLang);
                const isSvg = normalizedLang === "svg";
                const langLabel = lang
                    ? `<span class="chat-code-block-lang">${escapeHtml(lang)}</span>`
                    : `<span class="chat-code-block-lang">code</span>`;
                const htmlPreviewIndex = isHtml ? htmlBlockIndex : -1;
                if (isHtml) htmlBlockIndex += 1;
                const showLabel = isHtml ? "Show rendered HTML" : "Show rendered SVG";
                const showBtn = (isHtml || isSvg)
                    ? `<button type="button" class="chat-code-block-show" aria-label="${showLabel}">Show</button>`
                    : "";
                const saveBtn = `<button type="button" class="chat-code-block-save" aria-label="Save code">Save</button>`;
                const openBtn = isHtml
                    ? `<button type="button" class="chat-code-block-open" aria-label="Open HTML in new tab" title="Open in new tab">🌐</button>`
                    : "";
                const previewBtn = isHtml
                    ? `<button type="button" class="chat-code-block-html-preview" aria-label="Preview HTML" title="Preview HTML" data-html-preview-index="${htmlPreviewIndex}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg></button>`
                    : "";
                const accordionBtn =
                    `<button type="button" class="chat-code-block-accordion" aria-label="Expand code" aria-expanded="false" title="Expand code">` +
                    `<span class="chat-code-block-accordion-icon" aria-hidden="true">▼</span>` +
                    `</button>`;
                const blockAttrs = ` data-code-lang="${escapeHtml(normalizedLang || "text")}"`
                    + (isHtml ? ` data-html-preview-index="${htmlPreviewIndex}"` : "")
                    + (isSvg ? ` data-svg-preview="true"` : "");
                codeBlocks.push(
                    `<div class="chat-code-block is-collapsed"${blockAttrs}>`
                    + `<div class="chat-code-block-bar">`
                    + langLabel
                    + `<div class="chat-code-block-actions">`
                    + showBtn
                    + saveBtn
                    + `<button type="button" class="chat-code-block-copy" aria-label="Copy code">Copy</button>`
                    + openBtn
                    + previewBtn
                    + accordionBtn
                    + `</div>`
                    + `</div>`
                    + `<pre><code class="lang-${escapeHtml(lang)}">${highlighted}</code></pre>`
                    + ((isHtml || isSvg) ? `<div class="chat-code-block-preview" hidden></div>` : "")
                    + `</div>`
                );
                return `@@CODEBLOCK${index}@@`;
            }
        );
        working = escapeHtml(working);

        const output = [];
        let paragraph = [];
        let listType = null;
        const flushParagraph = () => {
            if (paragraph.length) {
                output.push(`<p>${paragraph.join("<br>")}</p>`);
                paragraph = [];
            }
        };
        const closeList = () => {
            if (listType) output.push(`</${listType}>`);
            listType = null;
        };
        const openList = (type) => {
            if (listType === type) return;
            closeList();
            output.push(`<${type}>`);
            listType = type;
        };

        const lines = working.split("\n");
        for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
            const line = lines[lineIndex];
            if (/^@@CODEBLOCK\d+@@$/.test(line.trim())) {
                flushParagraph();
                closeList();
                output.push(line.trim());
                continue;
            }
            if (/^-{3,}$/.test(line.trim())) {
                flushParagraph();
                closeList();
                output.push("<hr class=\"chat-markdown-hr\">");
                continue;
            }
            const heading = line.match(/^(#{1,6})\s+(.*)$/);
            if (heading) {
                flushParagraph();
                closeList();
                const level = heading[1].length;
                output.push(`<h${level}>${renderInline(heading[2], {
                    embeddedVideos,
                })}</h${level}>`);
                continue;
            }
            const alignments = line.includes("|") && lineIndex + 1 < lines.length
                ? tableAlignments(lines[lineIndex + 1])
                : null;
            const headerCells = alignments ? splitTableRow(line) : [];
            if (alignments && headerCells.length === alignments.length) {
                flushParagraph();
                closeList();
                const header = headerCells.map((cell, index) => (
                    tableCell("th", cell, alignments[index], { embeddedVideos })
                )).join("");
                const rows = [];
                lineIndex += 2;
                while (lineIndex < lines.length && lines[lineIndex].includes("|")) {
                    const cells = splitTableRow(lines[lineIndex]);
                    const normalized = alignments.map((_alignment, index) => cells[index] || "");
                    rows.push(`<tr>${normalized.map((cell, index) => (
                        tableCell("td", cell, alignments[index], {
                            audioHint: /\b(?:audio|listen|radio|stream)\b/i.test(
                                headerCells[index] || ""
                            ),
                            embeddedVideos,
                        })
                    )).join("")}</tr>`);
                    lineIndex += 1;
                }
                lineIndex -= 1;
                const tableExportIcons = {
                    pdf: '<svg viewBox="0 0 30 18" width="30" height="18" aria-hidden="true"><text x="15" y="13" text-anchor="middle" font-size="12" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="currentColor">PDF</text></svg>',
                    docx: '<svg viewBox="0 0 34 18" width="34" height="18" aria-hidden="true"><text x="17" y="13" text-anchor="middle" font-size="12" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="currentColor">DOC</text></svg>',
                    xls: '<svg viewBox="0 0 30 18" width="30" height="18" aria-hidden="true"><text x="15" y="13" text-anchor="middle" font-size="12" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="currentColor">XLS</text></svg>',
                    md: '<svg viewBox="0 0 26 18" width="26" height="18" aria-hidden="true"><text x="13" y="13" text-anchor="middle" font-size="12" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="currentColor">MD</text></svg>',
                    json: '<svg viewBox="0 0 40 18" width="40" height="18" aria-hidden="true"><text x="20" y="13" text-anchor="middle" font-size="12" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="currentColor">JSON</text></svg>',
                };
                const tableChartIcon = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M7 16V9"/><path d="M12 16V5"/><path d="M17 16v-7"/></svg>';
                const tableExportFooter = (
                    `<div class="chat-table-export-footer" aria-label="Export table">`
                    + `<span class="chat-table-export-label">Export</span>`
                    + `<button type="button" class="chat-table-chart-btn" data-table-chart title="Show chart" aria-label="Show chart">${tableChartIcon}</button>`
                    + `<button type="button" class="chat-table-export-btn" data-table-export="pdf" title="Export as PDF" aria-label="Export table as PDF">${tableExportIcons.pdf}</button>`
                    + `<button type="button" class="chat-table-export-btn" data-table-export="docx" title="Export as Word" aria-label="Export table as Word document">${tableExportIcons.docx}</button>`
                    + `<button type="button" class="chat-table-export-btn" data-table-export="xls" title="Export as Excel" aria-label="Export table as Excel">${tableExportIcons.xls}</button>`
                    + `<button type="button" class="chat-table-export-btn" data-table-export="md" title="Export as Markdown" aria-label="Export table as Markdown">${tableExportIcons.md}</button>`
                    + `<button type="button" class="chat-table-export-btn" data-table-export="json" title="Export as JSON" aria-label="Export table as JSON">${tableExportIcons.json}</button>`
                    + `</div>`
                );
                output.push(
                    `<div class="markdown-table-wrap"><table><thead><tr>${header}</tr></thead>`
                    + `<tbody>${rows.join("")}</tbody></table>${tableExportFooter}</div>`
                );
                continue;
            }
            const unorderedItem = line.match(/^[-*+]\s+(.*)$/);
            if (unorderedItem) {
                flushParagraph();
                openList("ul");
                output.push(`<li>${renderInline(unorderedItem[1], {
                    embeddedVideos,
                })}</li>`);
                continue;
            }
            const orderedItem = line.match(/^\d+\.\s+(.*)$/);
            if (orderedItem) {
                flushParagraph();
                openList("ol");
                output.push(`<li>${renderInline(orderedItem[1], {
                    embeddedVideos,
                })}</li>`);
                continue;
            }
            if (!line.trim()) {
                flushParagraph();
                closeList();
                continue;
            }
            const quote = line.match(/^&gt;\s?(.*)$/);
            if (quote) {
                flushParagraph();
                closeList();
                const quoteLines = [quote[1]];
                while (lineIndex + 1 < lines.length) {
                    const nextQuote = lines[lineIndex + 1].match(/^&gt;\s?(.*)$/);
                    if (!nextQuote) break;
                    quoteLines.push(nextQuote[1]);
                    lineIndex += 1;
                }
                output.push(`<blockquote>${renderQuoteLines(
                    quoteLines,
                    embeddedVideos
                )}</blockquote>`);
                continue;
            }
            closeList();
            paragraph.push(renderInline(line, { embeddedVideos }));
        }
        flushParagraph();
        closeList();
        return replaceEscapedLocalHtml(output.join("\n")).replace(
            /@@CODEBLOCK(\d+)@@/g,
            (_match, index) => codeBlocks[Number(index)] || ""
        );
    };

    window.CairnmarkMarkdown = Object.freeze({ render });
})();
