"""Render deterministic preview images for HTML code blocks."""

from __future__ import annotations

import hashlib
import io
import ipaddress
import math
import socket
from pathlib import Path
from urllib.parse import urlsplit

from flask import current_app
from PIL import Image


HTML_PREVIEW_RENDER_WIDTH = 1280
HTML_PREVIEW_MAX_RENDER_HEIGHT = 20000
HTML_PREVIEW_TARGET_PIXELS = 2_000_000
DEFAULT_HTML_PREVIEW_TIMEOUT_SECONDS = 5
HTML_PREVIEW_PREFIX = "html-preview-"


def html_preview_key(html: str) -> str:
    """Return a stable deterministic key for one HTML code block."""
    return hashlib.sha256(str(html or "").encode("utf-8")).hexdigest()


def html_preview_filename(html: str) -> str:
    """Return the preview filename for one HTML code block."""
    return f"{HTML_PREVIEW_PREFIX}{html_preview_key(html)}.jpg"


def extract_html_code_blocks(markdown_text: str) -> list[str]:
    """Return HTML/HTM fenced code blocks in document order."""
    import re

    blocks = []
    pattern = re.compile(r"```(\w*)\n([\s\S]*?)```")
    for match in pattern.finditer(str(markdown_text or "")):
        lang = (match.group(1) or "").strip().lower()
        if lang in {"html", "htm"}:
            blocks.append(re.sub(r"\n$", "", match.group(2)))
    return blocks


class HtmlCodePreviewService:
    """Create deterministic screenshots for HTML code blocks."""

    def __init__(self, preview_store, resolver=None, playwright_factory=None):
        self.preview_store = preview_store
        self.resolver = resolver or socket.getaddrinfo
        self.playwright_factory = playwright_factory

    def _validated_resource_url(self, value: str) -> str:
        url = str(value or "").strip()
        parsed = urlsplit(url)
        if parsed.scheme not in {"http", "https"} or not parsed.hostname:
            raise ValueError("A public HTTP(S) URL is required.")
        if parsed.username or parsed.password:
            raise ValueError("Resource URLs cannot contain credentials.")
        addresses = self.resolver(
            parsed.hostname,
            parsed.port or (443 if parsed.scheme == "https" else 80),
            type=socket.SOCK_STREAM,
        )
        if not addresses:
            raise ValueError("The resource host could not be resolved.")
        for address in addresses:
            host = str(address[4][0]).split("%", 1)[0]
            if not ipaddress.ip_address(host).is_global:
                raise ValueError("Local or private resource addresses are not allowed.")
        return url

    def _playwright(self):
        if self.playwright_factory is not None:
            return self.playwright_factory()
        from playwright.sync_api import sync_playwright

        return sync_playwright()

    def _route(self, route):
        request = route.request
        parsed = urlsplit(request.url)
        if parsed.scheme in {"data", "blob", "about"}:
            route.continue_()
            return
        if parsed.scheme not in {"http", "https"}:
            route.abort()
            return
        try:
            self._validated_resource_url(request.url)
        except (OSError, ValueError):
            route.abort()
            return
        route.continue_()

    @staticmethod
    def _launch_browser(playwright):
        last_error = None
        for options in ({}, {"channel": "chrome"}, {"channel": "msedge"}):
            try:
                return playwright.chromium.launch(headless=True, **options)
            except Exception as error:  # noqa: BLE001
                last_error = error
        raise last_error

    @staticmethod
    def _wrap_html(html: str) -> str:
        raw = str(html or "")
        lowered = raw.lower()
        if (
            "<!doctype" in lowered
            or "<html" in lowered
            or "<body" in lowered
            or "<head" in lowered
        ):
            return raw
        return (
            "<!DOCTYPE html><html><head><meta charset=\"UTF-8\">"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"
            "<style>html,body{margin:0;padding:0;}</style>"
            f"</head><body>{raw}</body></html>"
        )

    def ensure_preview(self, html: str, *, timeout_seconds: int = DEFAULT_HTML_PREVIEW_TIMEOUT_SECONDS):
        """Generate the preview image if missing and return its filename."""
        code = str(html or "")
        filename = html_preview_filename(code)
        directory = Path(self.preview_store.directory())
        destination = directory / filename
        if destination.is_file():
            return filename

        timeout_ms = max(1, min(30, int(timeout_seconds))) * 1000
        wrapped = self._wrap_html(code)
        try:
            with self._playwright() as playwright:
                browser = self._launch_browser(playwright)
                page = None
                try:
                    page = browser.new_page(
                        viewport={
                            "width": HTML_PREVIEW_RENDER_WIDTH,
                            "height": 800,
                        }
                    )
                    page.route("**/*", self._route)
                    page.set_default_timeout(timeout_ms)
                    try:
                        page.set_content(wrapped, wait_until="load", timeout=timeout_ms)
                    except Exception:  # noqa: BLE001
                        # Fall back to DOM content if external resources hang.
                        try:
                            page.set_content(
                                wrapped,
                                wait_until="domcontentloaded",
                                timeout=timeout_ms,
                            )
                        except Exception:  # noqa: BLE001
                            pass
                    page.wait_for_timeout(250)
                    content_height = page.evaluate(
                        "() => Math.max("
                        "document.body ? document.body.scrollHeight : 0,"
                        "document.documentElement ? document.documentElement.scrollHeight : 0,"
                        "document.body ? document.body.offsetHeight : 0,"
                        "document.documentElement ? document.documentElement.offsetHeight : 0,"
                        "1)"
                    )
                    content_height = max(1, min(int(content_height or 1), HTML_PREVIEW_MAX_RENDER_HEIGHT))
                    page.set_viewport_size(
                        {"width": HTML_PREVIEW_RENDER_WIDTH, "height": content_height}
                    )
                    png_bytes = page.screenshot(full_page=False, type="png")

                    with Image.open(io.BytesIO(png_bytes)) as image:
                        image = image.convert("RGB")
                        src_width, src_height = image.size
                        aspect = src_width / max(src_height, 1)
                        target_height = max(1, int(round(math.sqrt(HTML_PREVIEW_TARGET_PIXELS / max(aspect, 1e-6)))))
                        target_width = max(1, int(round(target_height * aspect)))
                        # Keep total pixels close to 2MP after rounding.
                        if target_width * target_height > 0:
                            scale = math.sqrt(HTML_PREVIEW_TARGET_PIXELS / (target_width * target_height))
                            target_width = max(1, int(round(target_width * scale)))
                            target_height = max(1, int(round(target_height * scale)))
                        if (target_width, target_height) != (src_width, src_height):
                            image = image.resize((target_width, target_height), Image.LANCZOS)
                        image.save(destination, format="JPEG", quality=88)
                    return filename
                finally:
                    if page is not None:
                        try:
                            page.close()
                        except Exception:  # noqa: BLE001
                            pass
                    browser.close()
        except Exception as error:  # noqa: BLE001
            destination.unlink(missing_ok=True)
            current_app.logger.warning("HTML code preview could not be generated: %s", error)
            return None
