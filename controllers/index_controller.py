"""Controller for the application's declarative page catalog."""

from pathlib import Path

import markdown
from flask import abort, current_app, render_template, send_from_directory
from markupsafe import Markup

from controllers.benchmark_controller import benchmark_controller
from controllers.chat_controller import chat_controller
from controllers.contact_controller import contact_controller
from controllers.create_benchmark_controller import create_benchmark_controller
from controllers.maintenance_controller import maintenance_controller
from controllers.provider_controller import provider_controller
from services.contact_availability import CONTACT_AVAILABILITY
from services.home_dashboard import HOME_DASHBOARD

PROJECT_ROOT = Path(__file__).resolve().parents[1]
README_PATH = PROJECT_ROOT / "README.md"
LICENSE_PATH = PROJECT_ROOT / "LICENSE"
TOOL_SETUP_PATH = PROJECT_ROOT / "manual" / "tool-setup.md"
MARKDOWN_EXTENSIONS = ("fenced_code", "tables", "sane_lists")


def render_markdown_document(path):
    """Load one repository-owned Markdown document as trusted HTML."""
    try:
        markdown_text = path.read_text(encoding="utf-8")
    except OSError:
        current_app.logger.exception("Could not read %s", path)
        return Markup("<p>This manual page is currently unavailable.</p>")


    return Markup(
        markdown.markdown(
            markdown_text,
            extensions=MARKDOWN_EXTENSIONS,
        )
    )


def get_manual_context():
    """Build the repository manual context."""
    return {"document_html": render_markdown_document(README_PATH)}


def get_about_context():
    """Build the license context required by the About page."""
    return {"document_html": render_markdown_document(LICENSE_PATH)}


PAGES = (
    {
        "endpoint": "index",
        "path": "/",
        "title": "Home",
        "icon": "⌂",
        "template": "index.html",
        "context_provider": HOME_DASHBOARD.context,
    },
    {
        "endpoint": "chat",
        "path": "/chat",
        "title": "Chat",
        "icon": "▱",
        "template": "chat.html",
        "context_provider": chat_controller.context,
    },
    {
        "endpoint": "create_benchmark",
        "path": "/create_benchmark",
        "title": "Create benchmark JSON",
        "icon": "◇",
        "template": "create_benchmark.html",
        "context_provider": create_benchmark_controller.context,
    },
    {
        "endpoint": "run_benchmark",
        "path": "/run_benchmark",
        "title": "Run benchmark",
        "icon": "▶",
        "template": "run_benchmark.html",
        "context_provider": benchmark_controller.selection_context,
    },
    {
        "endpoint": "evaluate_benchmark",
        "path": "/evaluate_benchmark",
        "title": "Evaluate benchmark",
        "icon": "◎",
        "template": "evaluate_benchmark.html",
        "context_provider": benchmark_controller.evaluate_context,
    },
    {
        "endpoint": "show_benchmarks",
        "path": "/show_benchmarks",
        "title": "Show benchmarks",
        "icon": "▥",
        "template": "show_benchmarks.html",
        "context_provider": benchmark_controller.show_results_context,
    },
    {
        "endpoint": "setup_models",
        "path": "/setup_models",
        "title": "Setup models",
        "icon": "⎔",
        "template": "setup_models.html",
        "context_provider": provider_controller.setup_context,
    },
    {
        "endpoint": "maintenance",
        "path": "/maintenance",
        "title": "Maintenance",
        "icon": "⚙",
        "template": "maintenance.html",
        "context_provider": maintenance_controller.context,
        "dev_only": True,
    },
    {
        "endpoint": "manual",
        "path": "/manual",
        "title": "Manual",
        "icon": "▤",
        "template": "about.html",
        "context_provider": get_manual_context,
    },
    {
        "endpoint": "about",
        "path": "/about",
        "title": "About",
        "icon": "ⓘ",
        "template": "about.html",
        "context_provider": get_about_context,
    },
    {
        "endpoint": "contact",
        "path": "/contact",
        "title": "Contact",
        "icon": "✉",
        "template": "contact.html",
        "context_provider": contact_controller.context,
        "availability_provider": CONTACT_AVAILABILITY.is_available,
    },
)

MANUAL_PAGE = next(page for page in PAGES if page["endpoint"] == "manual")


def available_pages(dev_mode):
    """Return the page catalog available in the current launch mode."""
    if dev_mode:
        return PAGES
    return tuple(page for page in PAGES if not page.get("dev_only"))


class IndexController:
    """Render one of the pages declared in :data:`PAGES`."""

    def show(self, page):
        """Render a page-specific template or the shared placeholder."""
        availability_provider = page.get("availability_provider")
        if availability_provider and not availability_provider():
            abort(404)
        template = page.get("template", "placeholder.html")
        context = {"page": page}
        context_provider = page.get("context_provider")
        if context_provider:
            context.update(context_provider())
        return render_template(template, **context)

    def manual_asset(self, filename):
        """Render a manual page or serve one of its local assets."""
        manual_directory = Path(current_app.config["MANUAL_DIRECTORY"]).resolve()
        document = (manual_directory / filename).resolve()
        if (
            document.suffix.casefold() == ".md"
            and document.is_relative_to(manual_directory)
            and document.is_file()
        ):
            return self.markdown_manual(document)
        return send_from_directory(
            manual_directory,
            filename,
        )

    @staticmethod
    def markdown_manual(path=TOOL_SETUP_PATH):
        """Render one explicitly routed repository manual document."""
        title = path.stem.replace("-", " ").title()
        return render_template(
            "manual.html",
            page=MANUAL_PAGE,
            manual_html=render_markdown_document(path),
            manual_title=title,
        )


index_controller = IndexController()
