"""Determine whether the one-time Contact form may be used."""

from models.contact_statistics import CONTACT_STATISTICS
from models.model_storage import MODEL_CONFIGURATIONS


class ContactAvailabilityService:
    """Coordinate model discovery and one-time contact delivery state."""

    def __init__(self, models=None, statistics=None):
        self.models = models or MODEL_CONFIGURATIONS
        self.statistics = statistics or CONTACT_STATISTICS

    def is_available(self):
        """Return whether Contact should be visible and routable."""
        return (
            self.models.discovered_count() > 0
            and not self.statistics.has_sent()
        )


CONTACT_AVAILABILITY = ContactAvailabilityService()
