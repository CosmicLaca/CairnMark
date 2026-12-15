"""HTTP boundary for local contact-form credential access."""

import hmac
import ipaddress
import secrets
import sqlite3
import urllib.parse
import uuid

from flask import current_app, jsonify, request, session

from models.contact_storage import (
    CONTACT_CREDENTIALS,
    ContactCredentialError,
)
from models.contact_statistics import CONTACT_STATISTICS
from services.contact_availability import CONTACT_AVAILABILITY
from services.contact_form import CONTACT_FORM, ContactFormInvalid
from services.email_delivery import (
    EMAIL_DELIVERY,
    EmailDomainInvalid,
    EmailLookupUnavailable,
)

CONTACT_CSRF_SESSION_KEY = "contact_csrf_token"


class ContactController:
    """Release the contact access key only to a valid local form session."""

    def __init__(
        self,
        repository=None,
        statistics=None,
        availability=None,
        email_delivery=None,
        form_service=None,
    ):
        self.repository = repository or CONTACT_CREDENTIALS
        self.statistics = statistics or CONTACT_STATISTICS
        self.availability = availability or CONTACT_AVAILABILITY
        self.email_delivery = email_delivery or EMAIL_DELIVERY
        self.form_service = form_service or CONTACT_FORM

    def context(self):
        """Return the same-origin submission settings for the Contact page."""
        csrf_token = session.get(CONTACT_CSRF_SESSION_KEY)
        if not csrf_token:
            csrf_token = secrets.token_urlsafe(32)
            session[CONTACT_CSRF_SESSION_KEY] = csrf_token
        return {
            "contact_csrf_token": csrf_token,
            "contact_dependencies_available": (
                self.email_delivery.dependency_available()
            ),
        }

    def access_key(self):
        """Decrypt the Web3Forms key for one same-origin browser request."""
        authorization_error = self._authorization_error()
        if authorization_error is not None:
            return authorization_error
        if not self.availability.is_available():
            return jsonify({"error": "Contact delivery is unavailable."}), 404
        if not self.email_delivery.dependency_available():
            return jsonify(
                {
                    "error": (
                        "Install missing required Python library manually."
                    )
                }
            ), 503
        data = request.get_json(silent=True) or {}
        try:
            form_values = self.form_service.validate(data)
        except ContactFormInvalid as error:
            return jsonify({"error": str(error)}), 422
        try:
            self.email_delivery.require_mx(form_values["email"])
        except EmailDomainInvalid as error:
            return jsonify({"error": str(error)}), 422
        except EmailLookupUnavailable:
            current_app.logger.warning(
                "Contact email MX validation is temporarily unavailable; "
                "allowing the local submission"
            )
        try:
            access_key = self.repository.access_token()
        except ContactCredentialError:
            current_app.logger.exception(
                "Contact delivery configuration could not be loaded"
            )
            return jsonify(
                {"error": "Contact delivery is not configured correctly."}
            ), 503
        response = jsonify({"access_key": access_key})
        response.headers["Cache-Control"] = "no-store, max-age=0"
        response.headers["Pragma"] = "no-cache"
        return response

    def record_sent(self):
        """Record one successful browser-side delivery without storing PII."""
        authorization_error = self._authorization_error()
        if authorization_error is not None:
            return authorization_error
        data = request.get_json(silent=True) or {}
        submission_id = str(data.get("submission_id", "")).strip()
        try:
            canonical_id = str(uuid.UUID(submission_id))
        except ValueError:
            return jsonify({"error": "A valid submission ID is required."}), 400
        if canonical_id != submission_id.casefold():
            return jsonify({"error": "A valid submission ID is required."}), 400
        try:
            accepted, total = self.statistics.record_sent(canonical_id)
        except sqlite3.Error:
            current_app.logger.exception(
                "Could not record successful contact delivery"
            )
            return jsonify(
                {"error": "The local sent counter could not be updated."}
            ), 503
        if not accepted:
            return jsonify({"error": "A contact message was already sent."}), 409
        return jsonify({"success": True, "sent_count": total})

    def _authorization_error(self):
        """Return a local-request validation error or ``None``."""
        if not self._is_local_request():
            return jsonify({"error": "Contact delivery is local-only."}), 403
        if not request.is_json:
            return jsonify({"error": "A JSON form body is required."}), 415
        expected_token = str(session.get(CONTACT_CSRF_SESSION_KEY, ""))
        submitted_token = str(request.headers.get("X-CSRF-Token", ""))
        if not expected_token or not hmac.compare_digest(
            expected_token,
            submitted_token,
        ):
            return jsonify({"error": "The contact form session expired."}), 403
        return None

    @staticmethod
    def _is_local_request():
        hostname = urllib.parse.urlsplit(request.host_url).hostname
        if not hostname:
            return False
        host_is_local = hostname.casefold() == "localhost"
        if not host_is_local:
            try:
                host_is_local = ipaddress.ip_address(hostname).is_loopback
            except ValueError:
                return False
        try:
            remote_is_local = ipaddress.ip_address(
                request.remote_addr or ""
            ).is_loopback
        except ValueError:
            return False
        return host_is_local and remote_is_local


contact_controller = ContactController()
