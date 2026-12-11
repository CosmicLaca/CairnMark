"""Validate Contact form values independently of browser controls."""

NAME_MAX_LENGTH = 100
EMAIL_MAX_LENGTH = 254
MESSAGE_MAX_LENGTH = 1000


class ContactFormInvalid(ValueError):
    """One or more Contact form values violate the public form contract."""


class ContactFormService:
    """Apply the same required and maximum-length rules as the browser form."""

    def validate(self, data):
        """Return normalized form values or raise ``ContactFormInvalid``."""
        if not isinstance(data, dict):
            raise ContactFormInvalid("A valid contact form is required.")
        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip()
        message = str(data.get("message", ""))
        if not name:
            raise ContactFormInvalid("Enter your full name.")
        if self._browser_length(name) > NAME_MAX_LENGTH:
            raise ContactFormInvalid("Full name must not exceed 100 characters.")
        if not email:
            raise ContactFormInvalid("Enter your email address.")
        if self._browser_length(email) > EMAIL_MAX_LENGTH:
            raise ContactFormInvalid("Email address must not exceed 254 characters.")
        if not message.strip():
            raise ContactFormInvalid("Write a message before sending.")
        if self._browser_length(message) > MESSAGE_MAX_LENGTH:
            raise ContactFormInvalid("Message must not exceed 1000 characters.")
        return {"name": name, "email": email, "message": message.strip()}

    @staticmethod
    def _browser_length(value):
        """Count UTF-16 code units, matching HTML maxlength semantics."""
        return len(value.encode("utf-16-le", errors="surrogatepass")) // 2


CONTACT_FORM = ContactFormService()
