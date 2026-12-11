"""Application persistence initialization."""


def init_storage(app):
    """Normalize database paths and initialize every eager schema."""
    from models.average_speed import STORE as average_speed_store
    from models.auto_review_settings import STORE as auto_review_store
    from models.benchmark_metadata import STORE as benchmark_store
    from models.application_info import STORE as application_info_store
    from models.chat_settings import SETTINGS_STORE
    from models.chat_storage import CHAT_STORE
    from models.contact_storage import STORE as contact_store
    from models.contact_statistics import STORE as contact_statistics_store
    from models.create_benchmark_settings import STORE as creator_settings_store
    from models.evaluate_benchmark_settings import STORE as evaluator_settings_store
    from models.mcp_settings import STORE as mcp_settings_store
    from models.media_storage import MEDIA_STORE
    from models.model_quality import STORE as model_quality_store
    from models.model_storage import STORE as model_store
    from models.parameter_storage import STORE as parameter_store
    from models.run_benchmark_settings import STORE as runner_settings_store
    from models.update_storage import STORE as update_store

    average_speed_store.configure(app)
    auto_review_store.configure(app)
    benchmark_store.configure(app)
    application_info_store.configure(app)
    model_store.configure(app)
    model_quality_store.configure(app)
    SETTINGS_STORE.configure(app)
    CHAT_STORE.configure(app)
    contact_store.configure(app, create=False)
    contact_statistics_store.configure(app)
    creator_settings_store.configure(app)
    evaluator_settings_store.configure(app)
    MEDIA_STORE.configure(app)
    mcp_settings_store.configure(app)
    parameter_store.configure(app, create=False)
    runner_settings_store.configure(app)
    update_store.configure(app)
