"""HTTP boundary for local contact-form credential access."""

import hmac
import ipaddress
import secrets
import urllib.parse

from flask import current_app, jsonify, request, session

from models.contact_storage import (
    CONTACT_CREDENTIALS,
    ContactCredentialError,
)

CONTACT_CSRF_SESSION_KEY = "contact_csrf_token"


class ContactController:
    """Release the contact access key only to a valid local form session."""

    def __init__(self, repository=None):
        self.repository = repository or CONTACT_CREDENTIALS

    def context(self):
        """Return the same-origin submission settings for the Contact page."""
        csrf_token = session.get(CONTACT_CSRF_SESSION_KEY)
        if not csrf_token:
            csrf_token = secrets.token_urlsafe(32)
            session[CONTACT_CSRF_SESSION_KEY] = csrf_token
        return {"contact_csrf_token": csrf_token}

    def access_key(self):
        """Decrypt the Web3Forms key for one same-origin browser request."""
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
