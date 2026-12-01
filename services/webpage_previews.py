"""Render deterministic preview images for external webpage links."""

from __future__ import annotations

import hashlib
import io
import ipaddress
import math
import re
import socket
from pathlib import Path
from urllib.parse import urlsplit

from flask import current_app
from PIL import Image


WEBPAGE_PREVIEW_RENDER_WIDTH = 1280
WEBPAGE_PREVIEW_MAX_RENDER_HEIGHT = 20000
WEBPAGE_PREVIEW_TARGET_PIXELS = 2_000_000
DEFAULT_WEBPAGE_PREVIEW_TIMEOUT_SECONDS = 5
WEBPAGE_PREVIEW_PREFIX = "webpage-preview-"
URL_PATTERN = re.compile(r"https?://[^\s<>\"']+", re.IGNORECASE)


def normalize_webpage_preview_url(value: str) -> str | None:
    """Return a normalized public HTTP(S) URL, or None when invalid."""
    url = str(value or "").strip().rstrip("`.,;:!?)]}")
    try:
        parsed = urlsplit(url)
    except ValueError:
        return None
    if parsed.scheme not in {"http", "https"} or not parsed.hostname:
        return None
    if parsed.username or parsed.password:
        return None
    return url


def webpage_preview_key(url: str) -> str:
    """Return a stable deterministic key for one webpage URL."""
    normalized = normalize_webpage_preview_url(url) or str(url or "").strip()
    return hashlib.sha256(normalized.encode("utf-8")).hexdigest()


def webpage_preview_filename(url: str) -> str:
    """Return the preview filename for one webpage URL."""
    return f"{WEBPAGE_PREVIEW_PREFIX}{webpage_preview_key(url)}.jpg"


def extract_webpage_preview_urls(content: str) -> list[str]:
    """Return unique public HTTP(S) URLs from assistant content."""
    urls = []
    seen = set()
    for match in URL_PATTERN.findall(str(content or "")):
        url = normalize_webpage_preview_url(match)
        if not url or url in seen:
            continue
        seen.add(url)
        urls.append(url)
    return urls


class WebpagePreviewService:
    """Create deterministic screenshots for public webpage links."""

    def __init__(self, preview_store, resolver=None, playwright_factory=None):
        self.preview_store = preview_store
        self.resolver = resolver or socket.getaddrinfo
        self.playwright_factory = playwright_factory

    def _validated_url(self, value: str) -> str:
        url = normalize_webpage_preview_url(value)
        if not url:
            raise ValueError("A public HTTP(S) URL is required.")
        parsed = urlsplit(url)
        addresses = self.resolver(
            parsed.hostname,
            parsed.port or (443 if parsed.scheme == "https" else 80),
            type=socket.SOCK_STREAM,
        )
        if not addresses:
            raise ValueError("The webpage host could not be resolved.")
        for address in addresses:
            host = str(address[4][0]).split("%", 1)[0]
            if not ipaddress.ip_address(host).is_global:
                raise ValueError("Local or private webpage addresses are not allowed.")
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
            self._validated_url(request.url)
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

    def ensure_preview(self, url: str, *, timeout_seconds: int = DEFAULT_WEBPAGE_PREVIEW_TIMEOUT_SECONDS):
        """Generate the preview image if missing and return its filename."""
        validated = self._validated_url(url)
        filename = webpage_preview_filename(validated)
        directory = Path(self.preview_store.directory())
        destination = directory / filename
        if destination.is_file():
            return filename

        timeout_ms = max(1, min(30, int(timeout_seconds))) * 1000
        try:
            with self._playwright() as playwright:
                browser = self._launch_browser(playwright)
                page = None
                try:
                    page = browser.new_page(
                        viewport={
                            "width": WEBPAGE_PREVIEW_RENDER_WIDTH,
                            "height": 800,
                        }
                    )
                    page.route("**/*", self._route)
                    page.set_default_timeout(timeout_ms)
                    try:
                        page.goto(validated, wait_until="load", timeout=timeout_ms)
                    except Exception:  # noqa: BLE001
                        try:
                            page.goto(
                                validated,
                                wait_until="domcontentloaded",
                                timeout=timeout_ms,
                            )
                        except Exception:  # noqa: BLE001
                            return None
                    # Give late-loading resources a bounded chance to settle.
                    try:
                        page.wait_for_load_state("networkidle", timeout=min(2500, timeout_ms))
                    except Exception:  # noqa: BLE001
                        pass
                    page.wait_for_timeout(350)

                    content_height = page.evaluate(
                        "() => Math.max("
                        "document.body ? document.body.scrollHeight : 0,"
                        "document.documentElement ? document.documentElement.scrollHeight : 0,"
                        "document.body ? document.body.offsetHeight : 0,"
                        "document.documentElement ? document.documentElement.offsetHeight : 0,"
                        "1)"
                    )
                    max_content_height = min(
                        WEBPAGE_PREVIEW_MAX_RENDER_HEIGHT,
                        WEBPAGE_PREVIEW_RENDER_WIDTH * 2,
                    )
                    content_height = max(1, min(int(content_height or 1), max_content_height))
                    page.set_viewport_size(
                        {"width": WEBPAGE_PREVIEW_RENDER_WIDTH, "height": content_height}
                    )
                    png_bytes = page.screenshot(full_page=False, type="png")

                    with Image.open(io.BytesIO(png_bytes)) as image:
                        image = image.convert("RGB")
                        src_width, src_height = image.size
                        aspect = src_width / max(src_height, 1)
                        target_height = max(1, int(round(math.sqrt(WEBPAGE_PREVIEW_TARGET_PIXELS / max(aspect, 1e-6)))))
                        target_width = max(1, int(round(target_height * aspect)))
                        if target_width * target_height > 0:
                            scale = math.sqrt(WEBPAGE_PREVIEW_TARGET_PIXELS / (target_width * target_height))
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
            current_app.logger.warning("Webpage preview could not be generated: %s", error)
            return None
