"""Production settings.

The settings module, not the DEBUG environment variable, turns debug
off. If DEBUG is explicitly enabled in the environment, startup fails
instead of silently ignoring a dangerous flag.
"""

import logging
import os

from django.core.exceptions import ImproperlyConfigured

from config.settings.base import *  # noqa: F403
from config.settings.base import (
    ALLOWED_HOSTS,
    CORS_ALLOWED_ORIGINS,
    CSRF_TRUSTED_ORIGINS,
    EMAIL_HOST,
    FRONTEND_URL,
    SECRET_KEY,
)

logger = logging.getLogger(__name__)

_PLACEHOLDER_MARKERS = ("change-me", "replace-with", "placeholder")


def _require_https_origins(name: str, origins: list[str]) -> None:
    """Reject wildcards and plain HTTP. Production cookies are Secure."""
    if not origins or "*" in origins:
        raise ImproperlyConfigured(
            f"{name} must list explicit origins. Wildcards are not accepted."
        )
    for origin in origins:
        if not origin.startswith("https://"):
            raise ImproperlyConfigured(f"{name} must use https origins in production.")


if os.environ.get("DEBUG", "").strip().lower() in {"1", "true", "yes", "on"}:
    raise ImproperlyConfigured(
        "Refusing to start production settings while DEBUG is enabled."
    )

DEBUG = False

if not ALLOWED_HOSTS or "*" in ALLOWED_HOSTS:
    raise ImproperlyConfigured(
        "ALLOWED_HOSTS must list the real hostnames. Wildcards are not accepted."
    )

if not FRONTEND_URL.startswith("https://"):
    raise ImproperlyConfigured("FRONTEND_URL must be an https URL in production.")

_require_https_origins("CORS_ALLOWED_ORIGINS", CORS_ALLOWED_ORIGINS)
_require_https_origins("CSRF_TRUSTED_ORIGINS", CSRF_TRUSTED_ORIGINS)

if len(SECRET_KEY) < 50 or any(
    marker in SECRET_KEY.lower() for marker in _PLACEHOLDER_MARKERS
):
    raise ImproperlyConfigured(
        "SECRET_KEY must be a unique value of at least 50 characters."
    )

SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
# The Pages site and the API are different origins. Lax cookies are not
# sent on those credentialed fetches. Secure + SameSite=None keeps the
# session working; CSRF is still required on every mutating request.
SESSION_COOKIE_SAMESITE = "None"
CSRF_COOKIE_SAMESITE = "None"
SECURE_SSL_REDIRECT = True
SECURE_HSTS_SECONDS = 31_536_000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
# Preload is a public, hard-to-undo commitment. Leave it off until the
# domain has served HTTPS long enough to submit to the browser preload list.
SECURE_HSTS_PRELOAD = False
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
# Load balancers probe this path over HTTP. Every other path redirects.
SECURE_REDIRECT_EXEMPT = [r"^api/v1/health/$"]

if EMAIL_HOST:
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
else:
    EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
    logger.warning(
        "EMAIL_HOST is empty. Production is using the console email backend."
    )
