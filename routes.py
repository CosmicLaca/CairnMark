"""Route registration for the Cairnmark prototype."""

from functools import partial

from flask import current_app, render_template, request

from config import PROJECT_ROOT

from controllers.benchmark_controller import benchmark_controller
from controllers.chat_controller import chat_controller
from controllers.contact_controller import contact_controller
from controllers.create_benchmark_controller import create_benchmark_controller
from controllers.index_controller import (
    PAGES,
    TOOL_SETUP_PATH,
    available_pages,
    index_controller,
)
from controllers.maintenance_controller import maintenance_controller
from controllers.provider_controller import provider_controller
from controllers.update_controller import update_controller
from services.application_info import APPLICATION_INFO
from services.application_updates import APPLICATION_UPDATES
from services.frontend_themes import THEMES, resolve_theme

RUN_BENCHMARK_PAGE = next(page for page in PAGES if page["endpoint"] == "run_benchmark")
CREATE_BENCHMARK_PAGE = next(
    page for page in PAGES if page["endpoint"] == "create_benchmark"
)

APPLICATION_ROUTES = (
    (
        "/maintenance/set_preset_name",
        "maintenance_set_preset_name",
        maintenance_controller.set_preset_name,
        ("POST",),
    ),
    (
        "/maintenance/delete_preset_profile",
        "maintenance_delete_preset_profile",
        maintenance_controller.delete_preset_profile,
        ("POST",),
    ),
    (
        "/maintenance/refresh_preset_profile",
        "maintenance_refresh_preset_profile",
        maintenance_controller.refresh_preset_profile,
        ("POST",),
    ),
    (
        "/maintenance/delete_benchmark_file",
        "maintenance_delete_benchmark_file",
        maintenance_controller.delete_benchmark_file,
        ("POST",),
    ),
    (
        "/maintenance/remove_benchmark_answers",
        "maintenance_remove_benchmark_answers",
        maintenance_controller.remove_benchmark_answers,
        ("POST",),
    ),
    (
        "/maintenance/remove_benchmark_scores",
        "maintenance_remove_benchmark_scores",
        maintenance_controller.remove_benchmark_scores,
        ("POST",),
    ),
    (
        "/maintenance/benchmark_json",
        "maintenance_benchmark_json",
        maintenance_controller.load_benchmark_json,
        ("GET",),
    ),
    (
        "/maintenance/save_benchmark_json",
        "maintenance_save_benchmark_json",
        maintenance_controller.save_benchmark_json,
        ("POST",),
    ),
    (
        "/contact/access-key",
        "contact_access_key",
        contact_controller.access_key,
        ("POST",),
    ),
    (
        "/contact/sent",
        "contact_record_sent",
        contact_controller.record_sent,
        ("POST",),
    ),
    (
        "/application/update/status",
        "application_update_status",
        update_controller.status,
        ("GET",),
    ),
    (
        "/application/update",
        "application_update_start",
        update_controller.start,
        ("POST",),
    ),
    (
        "/tool-setup.md",
        "tool_setup_manual",
        partial(index_controller.markdown_manual, TOOL_SETUP_PATH),
        ("GET",),
    ),
    (
        "/README.md",
        "root_readme_manual",
        partial(index_controller.markdown_manual, PROJECT_ROOT / "README.md"),
        ("GET",),
    ),
    (
        "/manual/<path:filename>",
        "manual_asset",
        index_controller.manual_asset,
        ("GET",),
    ),
    (
        "/chat/send",
        "chat_send",
        chat_controller.send,
        ("POST",),
    ),
    (
        "/chat/compact",
        "chat_compact",
        chat_controller.compact,
        ("POST",),
    ),
    (
        "/chat/lora_adapters",
        "chat_lora_adapters",
        chat_controller.lora_adapters,
        ("GET",),
    ),
    (
        "/chat/lora_adapters/save",
        "chat_lora_adapters_save",
        chat_controller.save_lora_settings,
        ("POST",),
    ),
    (
        "/chat/lora_settings",
        "chat_lora_settings",
        chat_controller.lora_settings,
        ("GET",),
    ),
    (
        "/chat/save_settings",
        "chat_save_settings",
        chat_controller.save_settings,
        ("POST",),
    ),
    (
        "/chat/save_attachment_settings",
        "chat_save_attachment_settings",
        chat_controller.save_attachment_settings,
        ("POST",),
    ),
    (
        "/chat/save_compact_settings",
        "chat_save_compact_settings",
        chat_controller.save_compact_settings,
        ("POST",),
    ),
    (
        "/chat/save_seed_settings",
        "chat_save_seed_settings",
        chat_controller.save_seed_settings,
        ("POST",),
    ),
    (
        "/chat/save_seed_switch",
        "chat_save_seed_switch",
        chat_controller.save_seed_settings,
        ("POST",),
    ),
    (
        "/chat/save_history_settings",
        "chat_save_history_settings",
        chat_controller.save_history_settings,
        ("POST",),
    ),
    (
        "/chat/save_history_switch",
        "chat_save_history_switch",
        chat_controller.save_history_settings,
        ("POST",),
    ),
    (
        "/chat/save_send_all_previous",
        "chat_save_send_all_previous",
        chat_controller.save_history_settings,
        ("POST",),
    ),
    (
        "/chat/save_randomize_seed",
        "chat_save_randomize_seed",
        chat_controller.save_seed_settings,
        ("POST",),
    ),
    (
        "/chat/tabs/create",
        "chat_tab_create",
        chat_controller.create_tab,
        ("POST",),
    ),
    (
        "/chat/tabs/activate",
        "chat_tab_activate",
        chat_controller.activate_tab,
        ("POST",),
    ),
    (
        "/chat/tabs/delete",
        "chat_tab_delete",
        chat_controller.delete_tab,
        ("POST",),
    ),
    (
        "/chat/tabs/rename",
        "chat_tab_rename",
        chat_controller.rename_tab,
        ("POST",),
    ),
    (
        "/chat/tab_setup",
        "chat_tab_setup_get",
        chat_controller.get_tab_setup,
        ("GET",),
    ),
    (
        "/chat/tab_setup/save",
        "chat_tab_setup_save",
        chat_controller.save_tab_setup,
        ("POST",),
    ),
    (
        "/chat/clear",
        "chat_clear",
        chat_controller.clear,
        ("POST",),
    ),
    (
        "/chat/abort",
        "chat_abort",
        chat_controller.abort,
        ("POST",),
    ),
    (
        "/chat/delete_last_compacted",
        "chat_delete_last_compacted",
        chat_controller.delete_last_compacted,
        ("POST",),
    ),
    (
        "/chat/delete_request",
        "chat_delete_request",
        chat_controller.delete_request,
        ("POST",),
    ),
    (
        "/chat/delete_response",
        "chat_delete_response",
        chat_controller.delete_response,
        ("POST",),
    ),
    (
        "/chat/set_default_response",
        "chat_set_default_response",
        chat_controller.set_default_response,
        ("POST",),
    ),
    (
        "/chat/set_feedback",
        "chat_set_feedback",
        chat_controller.set_feedback,
        ("POST",),
    ),
    (
        "/chat/set_model_quality",
        "chat_set_model_quality",
        chat_controller.set_model_quality,
        ("POST",),
    ),
    (
        "/chat/tag_search_settings",
        "chat_tag_search_settings",
        chat_controller.tag_search_settings,
        ("GET", "POST"),
    ),
    (
        "/chat/tag_embedding_models",
        "chat_tag_embedding_models",
        chat_controller.tag_embedding_models,
        ("GET",),
    ),
    (
        "/chat/message/<int:message_id>/tags/generate",
        "chat_generate_message_tags",
        chat_controller.generate_message_tags,
        ("POST",),
    ),
    (
        "/chat/message/<int:message_id>/tags",
        "chat_update_message_tags",
        chat_controller.update_message_tags,
        ("POST",),
    ),
    (
        "/chat/message/<int:message_id>/tags/embed",
        "chat_reembed_message_tags",
        chat_controller.reembed_message_tags,
        ("POST",),
    ),
    (
        "/chat/message/<int:message_id>/tags/delete",
        "chat_delete_message_tags",
        chat_controller.delete_message_tags,
        ("POST",),
    ),
    (
        "/chat/search",
        "chat_search",
        chat_controller.search_chat,
        ("POST",),
    ),
    (
        "/chat/mineru_available",
        "chat_mineru_available",
        chat_controller.mineru_available,
        ("GET",),
    ),
    (
        "/chat/process_document",
        "chat_process_document",
        chat_controller.process_document,
        ("POST",),
    ),
    (
        "/chat/mineru_settings",
        "chat_mineru_settings",
        chat_controller.mineru_settings_get,
        ("GET",),
    ),
    (
        "/chat/save_mineru_settings",
        "chat_save_mineru_settings",
        chat_controller.save_mineru_settings,
        ("POST",),
    ),
    (
        "/chat/preview/<path:filename>",
        "chat_preview",
        chat_controller.preview,
        ("GET",),
    ),
    (
        "/chat/generated_document/<path:filename>",
        "chat_generated_document",
        chat_controller.download_generated_document,
        ("GET",),
    ),
    (
        "/chat/generated_document_preview/<path:filename>",
        "chat_generated_document_preview",
        chat_controller.preview_generated_document,
        ("GET",),
    ),
    (
        "/chat/external_image_download",
        "chat_external_image_download",
        chat_controller.download_external_image,
        ("GET",),
    ),
    (
        "/chat/external_image_inspect",
        "chat_external_image_inspect",
        chat_controller.inspect_external_image,
        ("GET",),
    ),
    (
        "/chat/webpage_preview",
        "chat_webpage_preview",
        chat_controller.capture_webpage_preview,
        ("POST",),
    ),
    (
        "/chat/html_preview",
        "chat_html_preview",
        chat_controller.capture_html_preview,
        ("POST",),
    ),
    (
        "/chat/saved",
        "chat_saved_list",
        partial(chat_controller.saved_chat, "list"),
        ("GET",),
    ),
    (
        "/chat/save_chat",
        "chat_save_chat",
        partial(chat_controller.saved_chat, "save"),
        ("POST",),
    ),
    (
        "/chat/load_chat",
        "chat_load_chat",
        partial(chat_controller.saved_chat, "load"),
        ("POST",),
    ),
    (
        "/chat/export",
        "chat_export",
        chat_controller.export_chat,
        ("POST",),
    ),
    (
        "/chat/export_table",
        "chat_export_table",
        chat_controller.export_table,
        ("POST",),
    ),
    (
        "/chat/export_response",
        "chat_export_response",
        chat_controller.export_response,
        ("POST",),
    ),
    (
        "/chat/import",
        "chat_import",
        chat_controller.import_chat,
        ("POST",),
    ),
    (
        "/chat/replace_chat",
        "chat_replace_chat",
        partial(chat_controller.saved_chat, "replace"),
        ("POST",),
    ),
    (
        "/chat/delete_chat",
        "chat_delete_chat",
        partial(chat_controller.saved_chat, "delete"),
        ("POST",),
    ),
    (
        "/chat/saved_system_prompts",
        "chat_saved_system_prompts",
        partial(chat_controller.saved_system_prompt, "list"),
        ("GET",),
    ),
    (
        "/chat/save_system_prompt",
        "chat_save_system_prompt",
        partial(chat_controller.saved_system_prompt, "save"),
        ("POST",),
    ),
    (
        "/chat/load_system_prompt",
        "chat_load_system_prompt",
        partial(chat_controller.saved_system_prompt, "load"),
        ("POST",),
    ),
    (
        "/chat/delete_system_prompt",
        "chat_delete_system_prompt",
        partial(chat_controller.saved_system_prompt, "delete"),
        ("POST",),
    ),
    (
        "/create_benchmark/category",
        "create_benchmark_category",
        partial(create_benchmark_controller.save_category, page=CREATE_BENCHMARK_PAGE),
        ("POST",),
    ),
    (
        "/create_benchmark/model_selection",
        "create_benchmark_model_selection",
        create_benchmark_controller.save_model_selection,
        ("POST",),
    ),
    (
        "/create_benchmark/settings",
        "create_benchmark_settings",
        create_benchmark_controller.save_settings,
        ("POST",),
    ),
    (
        "/create_benchmark/topics",
        "create_benchmark_topics",
        create_benchmark_controller.saved_topics,
        ("GET",),
    ),
    (
        "/create_benchmark/generate",
        "create_benchmark_generate",
        create_benchmark_controller.generate,
        ("POST",),
    ),
    (
        "/run_benchmark/settings",
        "run_benchmark_settings",
        benchmark_controller.save_generation_settings,
        ("POST",),
    ),
    (
        "/evaluate_benchmark/settings",
        "evaluate_benchmark_settings",
        benchmark_controller.save_evaluation_settings,
        ("POST",),
    ),
    (
        "/evaluate_benchmark/<path:filename>/run",
        "evaluate_benchmark_run",
        benchmark_controller.run_llm_evaluation,
        ("POST",),
    ),
    (
        "/run_benchmark/auto_review/settings",
        "run_benchmark_auto_review_settings",
        benchmark_controller.auto_review_settings,
        ("GET",),
    ),
    (
        "/run_benchmark/auto_review/settings/save",
        "run_benchmark_auto_review_settings_save",
        benchmark_controller.save_auto_review_settings,
        ("POST",),
    ),
    (
        "/run_benchmark/auto_review/settings/reset_system_prompt",
        "run_benchmark_auto_review_settings_reset_system_prompt",
        benchmark_controller.reset_auto_review_system_prompt,
        ("POST",),
    ),
    (
        "/run_benchmark/auto_review/run",
        "run_benchmark_auto_review_run",
        benchmark_controller.run_auto_review,
        ("POST",),
    ),
    (
        "/run_benchmark/<filename>",
        "run_benchmark_select",
        partial(benchmark_controller.select, page=RUN_BENCHMARK_PAGE),
        ("GET", "POST"),
    ),
    (
        "/run_benchmark/<filename>/content",
        "benchmark_content",
        benchmark_controller.content,
        ("GET",),
    ),
    (
        "/run_benchmark/<filename>/update_response",
        "benchmark_update_response",
        benchmark_controller.update_response,
        ("POST",),
    ),
    (
        "/run_benchmark/<filename>/update_item",
        "benchmark_update_item",
        benchmark_controller.update_item,
        ("POST",),
    ),
    (
        "/run_benchmark/<filename>/process_one",
        "benchmark_process_one",
        benchmark_controller.process_one,
        ("POST",),
    ),
    (
        "/run_benchmark/<filename>/save_result",
        "benchmark_save_result",
        benchmark_controller.save_result,
        ("POST",),
    ),
    (
        "/setup_models/fetch_models",
        "fetch_provider_models",
        provider_controller.fetch_models,
        ("GET", "POST"),
    ),
    (
        "/setup_models/save_configuration",
        "save_model_configuration",
        provider_controller.save_configuration,
        ("POST",),
    ),
    (
        "/setup_models/load_configuration",
        "get_saved_model_configuration",
        provider_controller.load_configuration,
        ("GET",),
    ),
    (
        "/setup_models/model_params",
        "get_model_params",
        provider_controller.model_params,
        ("GET",),
    ),
    (
        "/setup_models/model_metadata",
        "get_model_metadata",
        provider_controller.model_metadata,
        ("GET",),
    ),
    (
        "/chat/mcp_configuration",
        "chat_mcp_configuration",
        chat_controller.mcp_configuration,
        ("GET",),
    ),
    (
        "/chat/mcp_configuration/import_opencode",
        "chat_import_opencode_mcp",
        chat_controller.import_opencode_mcp,
        ("POST",),
    ),
    (
        "/chat/mcp_configuration/server",
        "chat_save_mcp_server",
        chat_controller.save_mcp_server,
        ("POST",),
    ),
    (
        "/chat/mcp_settings",
        "chat_mcp_settings_get",
        chat_controller.mcp_settings_get,
        ("GET",),
    ),
    (
        "/chat/mcp_settings/save",
        "chat_mcp_settings_save",
        chat_controller.mcp_settings_save,
        ("POST",),
    ),
    (
        "/chat/mcp_global_state",
        "chat_mcp_global_state",
        chat_controller.mcp_global_state,
        ("GET", "POST"),
    ),
    (
        "/chat/mcp_tools/refresh",
        "chat_mcp_tools_refresh",
        chat_controller.mcp_tools_refresh,
        ("POST",),
    ),
    (
        "/chat/mcp_status",
        "chat_mcp_status",
        chat_controller.mcp_status,
        ("GET",),
    ),
    (
        "/chat/mcp_endpoint_test",
        "chat_mcp_endpoint_test",
        chat_controller.mcp_endpoint_test,
        ("POST",),
    ),
    (
        "/chat/languagetool_languages",
        "chat_languagetool_languages",
        chat_controller.languagetool_languages,
        ("GET",),
    ),
    (
        "/chat/grammar_check_document",
        "chat_grammar_check_document",
        chat_controller.grammar_check_document,
        ("POST",),
    ),
    (
        "/chat/languagetool_settings",
        "chat_languagetool_settings",
        chat_controller.languagetool_settings,
        ("GET", "POST"),
    ),
    (
        "/chat/llama_managed_tools",
        "chat_llama_managed_tools",
        chat_controller.llama_managed_tools,
        ("GET",),
    ),
    (
        "/chat/llama_managed_mcp_status",
        "chat_llama_managed_mcp_status",
        chat_controller.llama_managed_mcp_status,
        ("GET",),
    ),
    (
        "/setup_models/model_params/status",
        "get_model_params_status",
        provider_controller.model_params_status,
        ("GET",),
    ),
    (
        "/setup_models/model_params/delete",
        "delete_model_params",
        provider_controller.delete_model_params,
        ("POST",),
    ),
    (
        "/setup_models/model_invalid/clear",
        "clear_model_setup_invalid",
        provider_controller.clear_model_setup_invalid,
        ("POST",),
    ),
    (
        "/setup_models/model_params/save",
        "save_model_params",
        provider_controller.save_model_params,
        ("POST",),
    ),
    (
        "/setup_models/props_available",
        "get_props_available",
        provider_controller.props_available,
        ("GET",),
    ),
    (
        "/setup_models/ctx_mode",
        "get_ctx_mode",
        provider_controller.ctx_mode,
        ("GET",),
    ),
    (
        "/setup_models/provider_status",
        "get_provider_status",
        provider_controller.status,
        ("GET",),
    ),
    (
        "/setup_models/provider_state",
        "update_provider_state",
        provider_controller.update_state,
        ("POST",),
    ),
    (
        "/setup_models/opencode_cli_state",
        "update_opencode_cli_state",
        provider_controller.update_opencode_cli_state,
        ("POST",),
    ),
    (
        "/setup_models/provider_selection",
        "save_provider_selection",
        provider_controller.save_selection,
        ("POST",),
    ),
    (
        "/model_selector/filter",
        "get_model_selector_filter",
        provider_controller.model_selector_filter,
        ("GET",),
    ),
    (
        "/model_selector/filter",
        "save_model_selector_filter",
        provider_controller.save_model_selector_filter,
        ("POST",),
    ),
)


def init_routes(app):
    """Register pages, shared template data, and error handlers."""
    navigation_pages = available_pages(app.config["DEV_MODE"])

    for page in navigation_pages:
        app.add_url_rule(
            page["path"],
            endpoint=page["endpoint"],
            view_func=partial(index_controller.show, page),
        )

    for path, endpoint, view_func, methods in APPLICATION_ROUTES:
        app.add_url_rule(
            path,
            endpoint=endpoint,
            view_func=view_func,
            methods=methods,
        )

    @app.context_processor
    def inject_navigation():
        """Make the launch-mode page catalog available to every template."""
        contact_available = any(
            page["endpoint"] == "contact"
            and page.get("availability_provider", lambda: True)()
            for page in navigation_pages
        )
        visible_navigation = tuple(
            page
            for page in navigation_pages
            if page["endpoint"] != "contact" or contact_available
        )
        update_status = APPLICATION_UPDATES.daily_status(
            enabled=app.config.get("UPDATE_CHECK_ENABLED", True)
        )
        application_info = APPLICATION_INFO.load(
            app.config["APPLICATION_INFO_PATH"]
        )
        active_theme = resolve_theme(request.cookies.get("cairnmark_theme"))
        return {
            "navigation": visible_navigation,
            "contact_available": contact_available,
            "dev_mode": app.config["DEV_MODE"],
            "application_update": update_status,
            "application_info": application_info,
            "active_theme": active_theme,
            "frontend_themes": THEMES,
        }

    @app.errorhandler(404)
    def not_found_error(_error):
        return render_template("404.html"), 404

    @app.errorhandler(500)
    def internal_error(error):
        current_app.logger.error(
            "Unhandled application error",
            exc_info=(type(error), error, error.__traceback__),
        )
        return render_template("500.html"), 500
