"""Validate that a contact address has a usable mail exchanger."""

import re
import time

LOCAL_PART_PATTERN = re.compile(
    r"[a-z0-9!#$%&'*+/=?^_`{|}~-]+"
    r"(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*\Z",
    re.IGNORECASE,
)
DOMAIN_PATTERN = re.compile(
    r"(?=.{1,253}\Z)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+"
    r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\Z",
    re.IGNORECASE,
)
FALLBACK_NAMESERVERS = ("1.1.1.1", "8.8.8.8")
MX_LOOKUP_TIMEOUT_SECONDS = 5.0
SYSTEM_RESOLVER_TIMEOUT_SECONDS = 2.0


class EmailDomainInvalid(ValueError):
    """The address domain is malformed or cannot receive email."""


class EmailLookupUnavailable(RuntimeError):
    """MX validation could not complete due to a resolver failure."""


class EmailDeliveryService:
    """Parse an email address and require at least one non-null MX record."""

    def __init__(self, resolver=None):
        self.resolver = resolver or self._resolve_mx

    @staticmethod
    def dependency_available():
        """Return whether MX validation support can be imported."""
        try:
            import dns.resolver
        except ImportError:
            return False
        return dns.resolver is not None

    def require_mx(self, email_address):
        """Return the normalized domain when it has a usable MX record."""
        domain = self._email_domain(email_address)
        exchanges = self.resolver(domain)
        has_usable_exchange = any(
            str(exchange).strip() not in {"", "."}
            for exchange in exchanges
        )
        if not has_usable_exchange:
            raise EmailDomainInvalid("The email domain has no usable MX record.")
        return domain

    @staticmethod
    def _email_domain(email_address):
        address = str(email_address or "").strip()
        if address.count("@") != 1:
            raise EmailDomainInvalid("Enter a valid email address.")
        local_part, domain = address.rsplit("@", 1)
        if (
            not local_part
            or len(local_part) > 64
            or not LOCAL_PART_PATTERN.fullmatch(local_part)
        ):
            raise EmailDomainInvalid("Enter a valid email address.")
        try:
            normalized_domain = domain.encode("idna").decode("ascii").casefold()
        except UnicodeError as error:
            raise EmailDomainInvalid("Enter a valid email address.") from error
        if not DOMAIN_PATTERN.fullmatch(normalized_domain):
            raise EmailDomainInvalid("Enter a valid email address.")
        return normalized_domain

    @staticmethod
    def _resolve_mx(domain):
        try:
            import dns.exception
            import dns.resolver
        except ImportError as error:
            raise EmailLookupUnavailable(
                "MX validation support is not installed."
            ) from error
        last_temporary_error = None
        deadline = time.monotonic() + MX_LOOKUP_TIMEOUT_SECONDS
        for nameservers in (None, FALLBACK_NAMESERVERS):
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                break
            resolver = dns.resolver.Resolver(configure=nameservers is None)
            if nameservers is not None:
                resolver.nameservers = list(nameservers)
            lifetime = remaining
            if nameservers is None:
                lifetime = min(
                    SYSTEM_RESOLVER_TIMEOUT_SECONDS,
                    remaining,
                )
            try:
                answers = resolver.resolve(
                    domain,
                    "MX",
                    lifetime=lifetime,
                    search=False,
                )
            except (
                dns.resolver.NXDOMAIN,
                dns.resolver.NoAnswer,
                dns.resolver.YXDOMAIN,
            ) as error:
                raise EmailDomainInvalid(
                    "The email domain has no usable MX record."
                ) from error
            except (
                dns.exception.Timeout,
                dns.resolver.LifetimeTimeout,
                dns.resolver.NoNameservers,
            ) as error:
                last_temporary_error = error
                continue
            return tuple(answer.exchange.to_text() for answer in answers)
        raise EmailLookupUnavailable(
            "The email domain could not be checked."
        ) from last_temporary_error


EMAIL_DELIVERY = EmailDeliveryService()
